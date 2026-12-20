export const RETURN_WINDOW_DAYS = 14;
export const COMMERCE_STORAGE_KEY = 'sanjeevani_commerce_v1';

export const RETURN_REASONS = [
  'Damaged product',
  'Wrong product received',
  'Missing item',
  'Incorrect quantity',
  'Product quality issue',
  'Other',
];

export const RETURN_STATUS_TRANSITIONS = {
  Requested: ['Under Review', 'Approved', 'Rejected'],
  'Under Review': ['Approved', 'Rejected'],
  Approved: ['Return in Progress', 'Refund Processing'],
  'Return in Progress': ['Item Received'],
  'Item Received': ['Refund Processing'],
  'Refund Processing': ['Refunded'],
  Refunded: ['Closed'],
  Rejected: [],
  Closed: [],
};

const REFUND_DEDUCTION_STATUSES = new Set(['Refund Processing', 'Refunded', 'Closed']);
const RESERVED_PAYOUT_STATUSES = new Set(['Requested', 'Under Review', 'Approved', 'Processing']);

export function isRentalOrder(order, item) {
  const orderType = `${order?.groupType || ''} ${order?.type || ''} ${order?.purchaseType || ''}`.toLowerCase();
  const itemType = `${item?.type || ''} ${item?.productType || ''} ${item?.wishlistType || ''}`.toLowerCase();
  return orderType.includes('rental') || orderType.includes('security deposit')
    || item?.isRental === true || itemType.includes('rental') || itemType.includes('security deposit');
}

function parseDeliveryDate(order, item) {
  const timelineDate = [...(item?.timeline || []), ...(order?.timeline || [])]
    .find((entry) => entry.key === 'delivered')?.date;
  const value = item?.actualDeliveryDate || order?.actualDeliveryDate || timelineDate;
  if (!value) return null;
  const normalized = String(value).match(/[A-Za-z]{3}\s+\d{1,2},\s+\d{4}/)?.[0] || value;
  const timestamp = new Date(normalized).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function getItemPaidAmount(order, item) {
  const rawQuantity = Number(item?.qty || 1);
  const quantity = Number.isFinite(rawQuantity) ? Math.max(1, rawQuantity) : 1;
  const rawPrice = Number(item?.price || 0);
  const rawItemGross = (Number.isFinite(rawPrice) ? Math.max(0, rawPrice) : 0) * quantity;
  const itemGross = Number.isFinite(rawItemGross) ? Math.max(0, rawItemGross) : 0;
  const orderItems = order?.items || [];
  const subtotal = orderItems.reduce((sum, entry) => {
    const entryPrice = Number(entry.price || 0);
    const entryQuantity = Number(entry.qty || 1);
    const amount = entryPrice * entryQuantity;
    return sum + (Number.isFinite(amount) ? Math.max(0, amount) : 0);
  }, 0);
  const discount = Math.min(Math.max(0, Number(order?.discount || 0)), subtotal);
  const allocatedDiscount = subtotal ? discount * (itemGross / subtotal) : 0;
  const requestedPaidAmount = Number(item?.paidAmount ?? Math.max(0, itemGross - allocatedDiscount));
  const paidAmount = Number.isFinite(requestedPaidAmount) ? Math.min(itemGross, Math.max(0, requestedPaidAmount)) : 0;
  const orderTotal = Number(order?.total);
  return Number(Math.max(0, Math.min(paidAmount, Number.isFinite(orderTotal) && order?.total != null ? orderTotal : paidAmount)).toFixed(2));
}

export function getReturnEligibility(order, item, options = {}) {
  if (!order || !item?.id) return { eligible: false, reason: 'Order item details are unavailable.' };
  if (isRentalOrder(order, item)) return { eligible: false, reason: 'Equipment rentals and refundable security deposits use a separate return workflow.' };
  if (order.status === 'Cancelled' || item.status === 'Cancelled') return { eligible: false, reason: 'Cancelled items cannot be returned.' };
  const refundStatus = String(item.refundStatus || order.refundStatus || '').toLowerCase();
  if (item.refunded === true || Number(item.refundedAmount || 0) > 0 || refundStatus === 'refunded') {
    return { eligible: false, reason: 'This item already has a refund record and cannot be requested again.' };
  }
  if (order.paymentStatus !== 'Paid') return { eligible: false, reason: 'Only paid orders can be considered for a return.' };
  if ((item.status || order.status) !== 'Delivered') return { eligible: false, reason: 'Only delivered items can be considered for a return.' };

  const product = options.product || {};
  if (item.returnable === false || item.nonReturnable || item.restrictedReturn
    || item.requiresPrescription || item.prescriptionRequired
    || product.requiresPrescription || product.prescriptionRequired
    || product.returnable === false || product.nonReturnable) {
    return { eligible: false, reason: 'This healthcare item is restricted from returns under the demo policy.' };
  }

  const requests = options.priorRequests || [];
  const priorRequest = requests.find((request) => request.orderId === order.id
    && request.itemId === item.id
    && request.status !== 'Rejected');
  if (priorRequest) return { eligible: false, reason: 'A return request already exists for this item.' };

  const deliveryTimestamp = parseDeliveryDate(order, item);
  if (deliveryTimestamp === null) return { eligible: false, reason: 'The delivery date could not be verified.' };
  const now = options.now ?? Date.now();
  const daysSinceDelivery = (Number(now) - deliveryTimestamp) / 86400000;
  const returnWindowDays = Number(options.returnWindowDays ?? order.returnWindowDays ?? RETURN_WINDOW_DAYS);
  if (daysSinceDelivery < 0 || daysSinceDelivery > returnWindowDays) {
    return { eligible: false, reason: `Return requests must be submitted within ${returnWindowDays} days of delivery.` };
  }
  return { eligible: true, reason: '', daysRemaining: Math.max(0, Math.ceil(returnWindowDays - daysSinceDelivery)) };
}

export function createReturnRequestRecord(input, existingRequests = [], options = {}) {
  const { order, item, product, customerId, customerName, reason, explanation = '', quantity, evidence = [] } = input || {};
  const eligibility = getReturnEligibility(order, item, {
    ...options,
    product,
    priorRequests: existingRequests,
  });
  if (!eligibility.eligible) return { request: null, error: eligibility.reason };
  if (!customerId) return { request: null, error: 'Sign in as a customer to request a return.' };
  if (!RETURN_REASONS.includes(reason)) return { request: null, error: 'Choose a return reason.' };
  const requestedQuantity = Number(quantity);
  const purchasedQuantity = Number(item.qty || 1);
  if (!Number.isInteger(requestedQuantity) || requestedQuantity < 1 || requestedQuantity > purchasedQuantity) {
    return { request: null, error: 'Return quantity must be between one and the purchased quantity.' };
  }
  const note = String(explanation || '').trim();
  if (note.length > 1000) return { request: null, error: 'The explanation must be 1,000 characters or fewer.' };

  const unitPrice = Math.max(0, Number(item.price || 0));
  const paidUnitPrice = getItemPaidAmount(order, item) / purchasedQuantity;
  const refundAmount = Number((paidUnitPrice * requestedQuantity).toFixed(2));
  const createdAt = options.now ? new Date(Number(options.now)).toISOString() : new Date().toISOString();
  const request = {
    id: options.id || `RET-${Date.now().toString(36).toUpperCase()}`,
    orderId: order.id,
    itemId: item.id,
    itemName: item.name,
    customerId: String(customerId).toLowerCase(),
    customerName: customerName || 'Customer',
    vendorId: item.vendorId || product?.vendorId || order.vendorId || 'vendor-everest',
    vendorName: item.vendorName || product?.vendorName || order.vendorName || 'Marketplace partner',
    quantity: requestedQuantity,
    unitPrice,
    requestedAmount: refundAmount,
    refundAmount,
    originalItemAmount: Number((unitPrice * requestedQuantity).toFixed(2)),
    paymentReference: order.transactionId || order.id,
    reason,
    explanation: note,
    evidence: evidence.map((file) => ({ name: file.name, type: file.type, size: Number(file.size || 0), dataUrl: file.dataUrl || '' })),
    status: 'Requested',
    escalated: false,
    adminRemark: '',
    createdAt,
    updatedAt: createdAt,
    history: [{ status: 'Requested', remark: 'Return request submitted by customer.', actor: customerName || 'Customer', at: createdAt }],
  };
  return { request, error: '' };
}

export function transitionReturnRequest(request, nextStatus, remark = '', actor = 'Workspace') {
  const allowed = request?.status === 'Rejected' && actor === 'Admin' && request.escalated
    ? ['Under Review']
    : RETURN_STATUS_TRANSITIONS[request?.status] || [];
  const note = String(remark || '').trim();
  if (!allowed.includes(nextStatus)) return { request, updated: false, error: `Cannot move a ${request?.status || 'unknown'} request to ${nextStatus}.` };
  if (nextStatus === 'Rejected' && !note) return { request, updated: false, error: 'A rejection reason is required.' };
  const at = new Date().toISOString();
  return {
    request: {
      ...request,
      status: nextStatus,
      updatedAt: at,
      decisionRemark: note || request.decisionRemark || '',
      adminRemark: actor === 'Admin' ? note : request.adminRemark,
      history: [...(request.history || []), { status: nextStatus, remark: note, actor, at }],
    },
    updated: true,
    error: '',
  };
}

export function calculateVendorEarnings({
  orders = [],
  vendorId,
  returnRequests = [],
  payoutRequests = [],
  commissionRate = 10,
  workspaceOrders = [],
} = {}) {
  const transactions = [];
  const seenOrderIds = new Set();
  const rateFallback = Number.isFinite(Number(commissionRate)) ? Number(commissionRate) : 10;

  for (const order of orders) {
    const matchingItems = (order.items || []).filter((item) => (item.vendorId || order.vendorId) === vendorId);
    if (!matchingItems.length) continue;
    seenOrderIds.add(order.id);
    if (isRentalOrder(order)) continue;
    for (const item of matchingItems) {
      if (isRentalOrder(order, item)) continue;
      const status = item.status || order.status;
      if (order.status === 'Cancelled' || status === 'Cancelled' || order.paymentStatus !== 'Paid') continue;
      const amount = getItemPaidAmount(order, item);
      const delivered = status === 'Delivered' || status === 'Completed';
      const appliedRate = Number(item.commissionRate ?? order.commissionRate ?? rateFallback);
      transactions.push({
        orderId: order.id,
        itemId: item.id,
        amount,
        delivered,
        commissionRate: Number.isFinite(appliedRate) ? appliedRate : rateFallback,
      });
    }
  }

  for (const order of workspaceOrders) {
    if (!order?.id || seenOrderIds.has(order.id) || (order.vendorId && order.vendorId !== vendorId)) continue;
    if (order.status === 'Cancelled' || ['Failed', 'Cancelled', 'Unpaid'].includes(order.paymentStatus)) continue;
    const amount = Math.max(0, Number(order.amount || 0));
    if (!amount) continue;
    const appliedRate = Number(order.commissionRate ?? rateFallback);
    transactions.push({
      orderId: order.id,
      itemId: null,
      amount,
      delivered: ['Completed', 'Delivered'].includes(order.status),
      commissionRate: Number.isFinite(appliedRate) ? appliedRate : rateFallback,
    });
  }

  const totalSales = transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const completedTransactions = transactions.filter((transaction) => transaction.delivered);
  const grossRevenue = completedTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const pendingEarnings = transactions.filter((transaction) => !transaction.delivered).reduce((sum, transaction) => sum + transaction.amount, 0);
  const commission = completedTransactions.reduce((sum, transaction) => sum + transaction.amount * transaction.commissionRate / 100, 0);
  const refundDeductions = returnRequests
    .filter((request) => request.vendorId === vendorId && REFUND_DEDUCTION_STATUSES.has(request.status))
    .reduce((sum, request) => sum + Math.min(Number(request.refundAmount || request.requestedAmount || 0), Number(request.requestedAmount || 0)), 0);
  const netEarnings = Math.max(0, grossRevenue - commission - refundDeductions);
  const vendorPayouts = payoutRequests.filter((request) => request.vendorId === vendorId);
  const totalPaidOut = vendorPayouts.filter((request) => request.status === 'Completed').reduce((sum, request) => sum + Number(request.amount || 0), 0);
  const reservedPayouts = vendorPayouts.filter((request) => RESERVED_PAYOUT_STATUSES.has(request.status)).reduce((sum, request) => sum + Number(request.amount || 0), 0);

  return {
    totalSales,
    grossRevenue,
    commission,
    refundDeductions,
    pendingEarnings,
    netEarnings,
    totalPaidOut,
    reservedPayouts,
    availableBalance: Math.max(0, netEarnings - totalPaidOut - reservedPayouts),
  };
}

export function createPayoutRequestRecord({ vendorId, vendorName, amount, method, destinationLabel = '', availableBalance, id, now = Date.now() }) {
  const requestedAmount = Number(amount);
  if (!vendorId) return { request: null, error: 'Only an authenticated vendor can request a payout.' };
  if (!Number.isFinite(requestedAmount) || requestedAmount <= 0) return { request: null, error: 'Enter a payout amount greater than zero.' };
  if (requestedAmount > Number(availableBalance || 0)) return { request: null, error: 'The request cannot exceed your available balance.' };
  if (method !== 'Khalti demo settlement') return { request: null, error: 'Choose the Khalti demo settlement method.' };
  if (String(destinationLabel).trim().length > 60) return { request: null, error: 'The demo wallet label must be 60 characters or fewer.' };
  const createdAt = new Date(Number(now)).toISOString();
  return {
    request: {
      id: id || `PAY-${Number(now).toString(36).toUpperCase()}`,
      vendorId,
      vendorName: vendorName || 'Vendor',
      amount: Number(requestedAmount.toFixed(2)),
      method,
      destinationLabel: String(destinationLabel).trim(),
      status: 'Requested',
      createdAt,
      updatedAt: createdAt,
      reason: '',
      history: [{ status: 'Requested', remark: 'Demo payout request submitted.', actor: vendorName || 'Vendor', at: createdAt }],
    },
    error: '',
  };
}

export function readConfiguredCommissionRate(storage = globalThis.localStorage) {
  try {
    const saved = storage?.getItem(COMMERCE_STORAGE_KEY);
    const rate = Number(saved ? JSON.parse(saved)?.commissionRate : 10);
    return Number.isFinite(rate) && rate >= 0 && rate <= 30 ? rate : 10;
  } catch {
    return 10;
  }
}

export function transitionPayoutRequest(request, nextStatus, reason = '', actor = 'Admin') {
  const transitions = {
    Requested: ['Under Review', 'Approved', 'Rejected'],
    'Under Review': ['Approved', 'Rejected'],
    Approved: ['Processing', 'Rejected'],
    Processing: ['Completed'],
    Rejected: [],
    Completed: [],
  };
  const note = String(reason || '').trim();
  if (!(transitions[request?.status] || []).includes(nextStatus)) {
    return { request, updated: false, error: `Cannot move a ${request?.status || 'unknown'} payout to ${nextStatus}.` };
  }
  if (nextStatus === 'Rejected' && !note) return { request, updated: false, error: 'A rejection reason is required.' };
  const at = new Date().toISOString();
  return {
    request: {
      ...request,
      status: nextStatus,
      updatedAt: at,
      reason: nextStatus === 'Rejected' ? note : request.reason,
      history: [...(request.history || []), { status: nextStatus, remark: note, actor, at }],
    },
    updated: true,
    error: '',
  };
}