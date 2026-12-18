export const ORDER_TIMELINE_STEPS = [
  { key: 'placed', label: 'Order Placed' },
  { key: 'confirmed', label: 'Order Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'packed', label: 'Packed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'out-for-delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export const ORDER_PROGRESS_STEPS = [
  { key: 'placed', label: 'Ordered', eventKey: 'placed' },
  { key: 'processing', label: 'Processing', eventKey: 'processing' },
  { key: 'shipped', label: 'Shipped', eventKey: 'shipped' },
  { key: 'delivered', label: 'Delivered', eventKey: 'delivered' },
];

export const CANCELLATION_REASONS = [
  'No longer needed',
  'Ordered by mistake',
  'Delivery taking too long',
  'Other',
];

export const ORDER_STATUS_BADGES = {
  Processing: 'border-amber-200 bg-amber-50 text-amber-800',
  Confirmed: 'border-blue-200 bg-blue-50 text-[var(--color-primary)]',
  'In Transit': 'border-blue-200 bg-blue-50 text-[var(--color-primary)]',
  Delivered: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Cancelled: 'border-red-200 bg-red-50 text-red-700',
};

const CANCELLABLE_STATUSES = new Set([
  'Processing',
  'Confirmed',
  'Packed',
  'In Transit',
  'Out for Delivery',
  'Awaiting Payment',
  'Pending Verification',
  'Payment Failed',
]);

export function getOrderItemStatus(order, item) {
  return item?.status || order?.status || 'Processing';
}

export function getOrderItemProgress(order, item) {
  const status = getOrderItemStatus(order, item);
  return {
    ...order,
    status,
    timeline: item?.timeline?.length ? item.timeline : order?.timeline,
    expectedDeliveryDate: item?.expectedDeliveryDate ?? order?.expectedDeliveryDate,
    actualDeliveryDate: item?.actualDeliveryDate ?? (status === 'Delivered' ? order?.actualDeliveryDate : null),
    cancelledFromStatus: item?.cancelledFromStatus ?? order?.cancelledFromStatus,
    cancelReason: item?.cancelReason ?? order?.cancelReason,
    refundAmount: item?.refundAmount ?? order?.refundAmount,
    refundStatus: item?.refundStatus ?? order?.refundStatus,
    selectedItemId: item?.id,
    selectedItemName: item?.name,
  };
}

export function isOrderFullyDelivered(order) {
  if (!order) return false;
  if (!order.items?.length) return order.status === 'Delivered';
  return order.items.every((item) => getOrderItemStatus(order, item) === 'Delivered');
}

export function canCancelOrder(order, item) {
  const status = item ? getOrderItemStatus(order, item) : order?.status;
  return Boolean(status && CANCELLABLE_STATUSES.has(status));
}

export function getOrderTimelineIndex(order) {
  if (!order) return -1;
  const status = order.status === 'Cancelled' ? order.cancelledFromStatus : order.status;
  const indexes = {
    Processing: 2,
    Confirmed: 1,
    'In Transit': 4,
    Delivered: 6,
  };
  return indexes[status] ?? 0;
}

export function getOrderProgressIndex(order) {
  if (!order) return -1;
  const status = order.status === 'Cancelled' ? order.cancelledFromStatus : order.status;
  const indexes = {
    Processing: 1,
    Confirmed: 1,
    'In Transit': 2,
    Delivered: 3,
  };
  return indexes[status] ?? 0;
}

export function getOrderContactDetails(order, account) {
  const profile = account?.profile || {};
  const addresses = account?.addresses || [];
  const addressStart = order?.deliveryAddress?.split(',')[0]?.trim().toLowerCase();
  const savedAddress = addresses.find((address) =>
    addressStart && address.street?.split(',')[0]?.trim().toLowerCase() === addressStart
  );
  const deliveryAddress = order?.deliveryAddress || savedAddress?.street || '';

  return {
    recipientName: order?.recipientName || savedAddress?.recipientName || profile.fullName || 'Not provided',
    recipientPhone: order?.deliveryPhone || savedAddress?.phone || profile.phone || 'Not provided',
    deliveryAddress: deliveryAddress || 'Not provided',
    deliveryInstructions: order?.deliveryInstructions || savedAddress?.note || '',
    billingName: order?.billingName || profile.fullName || 'Not provided',
    billingPhone: order?.billingPhone || profile.phone || 'Not provided',
    billingAddress: order?.billingAddress || deliveryAddress || 'Not provided',
    billingSameAsDelivery: !order?.billingAddress || order.billingAddress === deliveryAddress,
  };
}

export function getOrderDeliveryDate(order) {
  if (order?.status === 'Delivered' && order.actualDeliveryDate) {
    return { label: 'Delivered on', value: order.actualDeliveryDate };
  }
  if (order?.expectedDeliveryDate) {
    return { label: 'Estimated delivery', value: order.expectedDeliveryDate };
  }
  return { label: 'Delivery date', value: 'Not available' };
}

export function getTimelineEvent(order, key) {
  return order?.timeline?.find((event) => event.key === key);
}

export function formatNpr(amount) {
  const value = Number(amount);
  return `Rs. ${Number.isFinite(value) ? value.toLocaleString('en-IN') : '0'}`;
}
