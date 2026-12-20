/*
 * OrderDetailsPage.jsx — Standalone order details (/orders/:orderId)
 */
import { useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { usePrescriptions } from '../../context/prescriptionStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { useMessaging } from '../../context/messagingStore.js';
import { useCommerce } from '../../context/commerceStore.js';
import { useAuth } from '../../context/authStore.js';
import { getProductById } from '../../data/productCatalog.js';
import { getReturnEligibility } from '../../utils/commerceRules.js';
import { useProductEngagement } from '../../context/productEngagementStore.js';
import { DELIVERY_TIME_SLOTS, getAvailableDeliveryDates } from '../../utils/engagementStore.js';
import { copyToClipboard } from '../../utils/clipboard.js';
import CancelOrderDialog from '../../components/account/CancelOrderDialog.jsx';
import InvoiceDownloadAction from '../../components/account/InvoiceDownloadAction.jsx';
import OrderProgressSummary from '../../components/account/OrderProgressSummary.jsx';
import SanjeevaniLogo from '../../components/common/SanjeevaniLogo.jsx';
import orderDetailsBannerImg from '../../assets/images/account/orders-banner.svg';
import orderItemsDeliveryImg from '../../assets/images/account/order-items-delivery.svg';
import { downloadOrderDocument } from '../../utils/orderDocuments.js';
import {
  ORDER_STATUS_BADGES,
  canCancelOrder,
  canRequestCancellationSupport,
  getOrderContactDetails,
  getOrderDeliveryDate,
  getOrderItemProgress,
  getOrderItemStatus,
  isOrderFullyDelivered,
} from '../../utils/orderFlow.js';

const ORDER_DETAIL_TABS = [
  { id: 'items', label: 'Order Items' },
  { id: 'delivery', label: 'Delivery & Billing' },
  { id: 'payment', label: 'Payment Details' },
];

const ORDER_PROGRESS_NOTICES = {
  Processing: {
    title: 'This item is being prepared.',
    message: 'We will share updates as it moves through each step.',
  },
  Confirmed: {
    title: 'This item is confirmed.',
    message: 'Preparation updates will appear here as your order progresses.',
  },
  Packed: {
    title: 'This item is packed and ready for dispatch.',
    message: 'The next update will appear when it is handed over for delivery.',
  },
  'In Transit': {
    title: 'This item is on its way.',
    message: 'Follow the progress above for the latest delivery update.',
  },
  'Out for Delivery': {
    title: 'This item is out for delivery.',
    message: 'Please keep your phone nearby for delivery updates.',
  },
  Delivered: {
    title: 'This item has been delivered successfully!',
    message: 'Thank you for shopping with Sanjeevani.',
  },
  Cancelled: {
    title: 'This item has been cancelled.',
    message: 'Cancellation and refund details are shown below.',
  },
};

function DetailSection({ title, children, className = '', compact = false }) {
  return (
    <section className={`rounded-2xl border border-gray-100 bg-white shadow-xs ${compact ? 'p-3 sm:p-4' : 'p-4 sm:p-5'} ${className}`}>
      {title && <h2 className="mb-3 font-[var(--font-heading)] text-sm font-extrabold text-gray-900">{title}</h2>}
      {children}
    </section>
  );
}

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { account, cancelOrder, updateOrder, removeOrderItem } = useAccount();
  const { prescriptions, markItemRemoved } = usePrescriptions();
  const { formatPrice } = useCurrency();
  const { createSupportConversation, startVendorConversation } = useMessaging();
  const { returnRequests, returnWindowDays } = useCommerce();
  const { deliveryRequests, canScheduleDelivery, requestDeliverySchedule } = useProductEngagement();
  const { user, isAuthenticated } = useAuth();
  const order = account.orders.find((item) => item.id === orderId);
  const scheduleEligibility = canScheduleDelivery(order);
  const latestScheduleRequest = deliveryRequests.find((request) => request.orderId === order?.id);
  const activeScheduleRequest = deliveryRequests.find((request) => request.orderId === order?.id && ['Requested', 'Approved'].includes(request.status));
  const scheduleDisplay = activeScheduleRequest || latestScheduleRequest;
  const availableDeliveryDates = getAvailableDeliveryDates();
  const selectedItem = order?.items.find((item) => item.id === searchParams.get('item')) || order?.items[0];
  const selectedOrder = order && getOrderItemProgress(order, selectedItem);
  const selectedProduct = selectedItem ? getProductById(selectedItem.id) : null;
  const selectedVendorId = selectedItem?.vendorId || selectedProduct?.vendorId || order?.vendorId;
  const selectedVendorName = selectedItem?.vendorName || selectedProduct?.vendorName || order?.vendorName || 'Sanjeevani partner pharmacy';
  const selectedVendorLocation = selectedItem?.vendorLocation || selectedProduct?.vendorLocation || order?.vendorLocation;
  const selectedReturnRequest = returnRequests.find((request) => request.orderId === order?.id
    && request.itemId === selectedItem?.id
    && request.customerId === String(user?.identifier || '').toLowerCase());
  const selectedReturnEligibility = getReturnEligibility(order, selectedItem, { product: selectedProduct, priorRequests: returnRequests, returnWindowDays });
  const [activeTab, setActiveTab] = useState('items');
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [documentNotice, setDocumentNotice] = useState('');
  const [scheduleDate, setScheduleDate] = useState(() => getAvailableDeliveryDates()[0] || '');
  const [scheduleTimeSlot, setScheduleTimeSlot] = useState(DELIVERY_TIME_SLOTS[0]);
  const [scheduleNotice, setScheduleNotice] = useState('');
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const tabRefs = useRef([]);
  const progressRef = useRef(null);
  const itemTouchStartX = useRef(null);

  const handleCopyReference = async (label, value) => {
    const copied = await copyToClipboard(value);
    setDocumentNotice(copied ? `${label} copied to clipboard.` : `Could not copy the ${label.toLowerCase()}.`);
  };

  const handleScheduleRequest = (event) => {
    event.preventDefault();
    const result = requestDeliverySchedule({ orderId: order.id, requestedDate: scheduleDate, timeSlot: scheduleTimeSlot });
    setScheduleNotice(result.ok ? 'Your preferred delivery time was sent to the vendor for review.' : result.error);
  };

  if (!order) {
    return (
      <section className="rounded-2xl border border-gray-100 bg-white p-8 text-center">
        <h1 className="font-[var(--font-heading)] text-lg font-extrabold text-gray-900">Order not found</h1>
        <p className="mt-1 text-sm text-gray-500">This order may have been removed from your account.</p>
        <Link to="/account/orders" className="mt-4 inline-flex rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white">
          Back to My Orders
        </Link>
      </section>
    );
  }

  const contactDetails = getOrderContactDetails(order, account);
  const deliveryDate = getOrderDeliveryDate(selectedOrder);
  const isSelectedItemDelivered = Boolean(selectedItem && getOrderItemStatus(order, selectedItem) === 'Delivered');
  const selectedItemIndex = Math.max(0, order.items.findIndex((item) => item.id === selectedItem?.id));
  const cancellableItems = order.items.filter((item) => canCancelOrder(order, item));
  const supportRequestItems = order.items.filter((item) => canRequestCancellationSupport(order, item));
  const selectedPrescription = prescriptions.find((record) => record.orderGroupId === order.id && record.productId === selectedItem?.id);
  const orderPrescriptionRecords = prescriptions.filter((record) => record.orderGroupId === order.id && order.items.some((item) => item.id === record.productId));
  const canPayOrder = ['Awaiting Payment', 'Failed', 'Payment Failed'].includes(order.paymentStatus)
    && (order.groupType !== 'Prescription required' || (orderPrescriptionRecords.length > 0 && orderPrescriptionRecords.every((record) => ['Approved', 'Item Removed'].includes(record.status))))
    && order.items.length > 0;
  const progressNotice = ORDER_PROGRESS_NOTICES[selectedOrder.status] || {
    title: 'Your order progress has been updated.',
    message: 'Check the progress section above for the latest details.',
  };

  const handleChangeSelectedItem = (index) => {
    const item = order.items[index];
    if (!item) return;
    setSearchParams({ item: item.id }, { replace: true });
  };

  const handleItemCarouselKeyDown = (event) => {
    if (event.key === 'ArrowLeft' && selectedItemIndex > 0) {
      event.preventDefault();
      handleChangeSelectedItem(selectedItemIndex - 1);
    } else if (event.key === 'ArrowRight' && selectedItemIndex < order.items.length - 1) {
      event.preventDefault();
      handleChangeSelectedItem(selectedItemIndex + 1);
    }
  };

  const handleItemCarouselTouchEnd = (event) => {
    const endX = event.changedTouches[0]?.clientX;
    if (itemTouchStartX.current === null || typeof endX !== 'number') return;

    const distance = endX - itemTouchStartX.current;
    itemTouchStartX.current = null;
    if (Math.abs(distance) >= 40) {
      handleChangeSelectedItem(selectedItemIndex + (distance < 0 ? 1 : -1));
    }
  };

  const handleTabKeyDown = (event, currentIndex) => {
    const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!direction && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const nextIndex = event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? ORDER_DETAIL_TABS.length - 1
        : (currentIndex + direction + ORDER_DETAIL_TABS.length) % ORDER_DETAIL_TABS.length;
    setActiveTab(ORDER_DETAIL_TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  const handleDownloadInvoice = () => {
    if (!selectedItem || !isSelectedItemDelivered) return;
    try {
      const invoiceItems = isOrderFullyDelivered(order) ? order.items : [selectedItem];
      const fileName = downloadOrderDocument(order, {
        fullName: contactDetails.billingName,
        phone: contactDetails.billingPhone,
      }, invoiceItems);
      setDocumentNotice(`${fileName} downloaded.`);
    } catch (error) {
      console.error('Could not generate the order invoice.', error);
      setDocumentNotice('The invoice could not be generated. Please try again.');
    }
  };

  const simulatePayment = (result) => {
    if (result === 'success') {
      updateOrder(order.id, { paymentStatus: 'Paid', paymentMethod: 'Khalti Digital Wallet', paymentDate: new Date().toLocaleString('en-NP'), transactionId: `KHL-DEMO-${Date.now().toString().slice(-8)}`, status: 'Processing' });
      setDocumentNotice('Khalti demo payment succeeded. This order is now awaiting vendor fulfilment.');
    } else if (result === 'failure') {
      updateOrder(order.id, { paymentStatus: 'Failed', status: 'Payment Failed', lastPaymentAttempt: new Date().toISOString() });
      setDocumentNotice('Payment failed. Your order remains saved and you can retry from My Orders.');
    }
    setPaymentDialogOpen(false);
  };

  const removeRejectedItem = () => {
    if (!selectedPrescription || selectedPrescription.status !== 'Rejected' || order.paymentStatus === 'Paid') return;
    removeOrderItem(order.id, selectedItem.id);
    markItemRemoved(selectedItem.id, account.profile.fullName);
    const remainingTasks = orderPrescriptionRecords.filter((record) => record.productId !== selectedItem.id);
    if (remainingTasks.length && remainingTasks.every((record) => record.status === 'Approved' || record.status === 'Item Removed')) {
      updateOrder(order.id, { paymentStatus: 'Awaiting Payment', status: 'Awaiting Payment', prescriptionStatus: 'Approved' });
    }
    setDocumentNotice(`${selectedItem.name} was removed from this unpaid order. Its total has been recalculated.`);
  };

  const handleCancel = (reason, itemIds) => {
    const requestedIds = new Set(itemIds);
    const itemsToCancel = order.items.filter(
      (item) => requestedIds.has(item.id) && canCancelOrder(order, item)
    );
    if (itemsToCancel.length === 0) return;

    itemsToCancel.forEach((item) => cancelOrder(order.id, reason, item.id));
    setSearchParams({ item: itemsToCancel[0].id }, { replace: true });
    setCancelDialogOpen(false);
    setDocumentNotice(
      itemsToCancel.length === 1
        ? `Cancellation requested for ${itemsToCancel[0].name}.`
        : `Cancellation requested for ${itemsToCancel.length} items.`
    );
  };

  const handleCancellationSupportRequest = () => {
    const itemSummary = supportRequestItems.map((item) => `${item.name} (${getOrderItemStatus(order, item)})`).join(', ');
    const conversationId = createSupportConversation({
      category: 'Order or delivery',
      relatedReference: order.id,
      firstMessage: `I would like help requesting cancellation for ${itemSummary || `order ${order.id}`}. The shipment has already been dispatched, so I understand this request needs support review.`,
    });
    if (conversationId) navigate(`/account/support/${encodeURIComponent(conversationId)}`);
  };

  const handleSellerChat = () => {
    if (!selectedItem || !selectedVendorId) {
      setDocumentNotice('Seller chat is not available for this item yet.');
      return;
    }
    const conversationId = startVendorConversation({
      ...selectedProduct,
      id: selectedItem.id,
      name: selectedItem.name,
      image: selectedItem.image || selectedProduct?.image,
      vendorId: selectedVendorId,
      vendorName: selectedVendorName,
    });
    if (conversationId) navigate(`/account/messages/${encodeURIComponent(conversationId)}`);
    else setDocumentNotice('Seller chat is available to signed-in customer accounts.');
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <Link to="/account/orders" className="inline-flex items-center gap-2 text-xs font-bold text-[var(--color-primary)] hover:underline">
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m15 18-6-6 6-6M9 12h12" />
        </svg>
        Back to My Orders
      </Link>

      <section
        className="relative min-h-[190px] overflow-hidden rounded-3xl border border-[#1A56DB]/35 bg-[#0C3C9C] shadow-sm sm:min-h-[205px]"
        aria-labelledby="order-details-heading"
      >
        <img src={orderDetailsBannerImg} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-[80%_center]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C3C9C]/98 via-[#1454C8]/88 to-[#1A56DB]/20" aria-hidden="true" />
        <span className={`absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold ${ORDER_STATUS_BADGES[selectedOrder.status] || 'border-blue-200 bg-blue-50 text-[var(--color-primary)]'}`}>
          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
          {selectedOrder.status}
        </span>
        <div className="relative z-10 flex min-h-[190px] flex-wrap items-center gap-5 px-5 py-5 sm:min-h-[205px] sm:px-8">
          <div className="min-w-0">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-blue-100">Order details</p>
            <h1 id="order-details-heading" className="mt-1 break-all font-[var(--font-heading)] text-xl font-extrabold text-white sm:text-2xl">
              Order #{order.id}
            </h1>
            <button type="button" onClick={() => handleCopyReference('Order ID', order.id)} className="mt-1 rounded-md border border-white/40 px-2.5 py-1 text-[10px] font-bold text-white transition hover:bg-white/15">Copy order ID</button>
            <p className="mt-1 text-[11px] text-blue-50 sm:text-xs">
              Placed {order.date} · {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
            </p>
            <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-xl border border-white/80 bg-white/80 px-3 py-2 shadow-xs backdrop-blur-sm">
              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-[#EAF1FF] text-[var(--color-primary)]" aria-hidden="true">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 21s7.5-4.5 7.5-11.25a7.5 7.5 0 10-15 0C4.5 16.5 12 21 12 21z" />
                  <circle cx="12" cy="9.75" r="2.25" strokeWidth={1.8} />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-gray-500">{deliveryDate.label}</span>
                <span className="block truncate text-[11px] font-extrabold text-gray-800">{deliveryDate.value}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {documentNotice && (
        <p role="status" aria-live="polite" className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-900">
          {documentNotice}
        </p>
      )}

      <div ref={progressRef} tabIndex={-1} aria-live="polite">
        <OrderProgressSummary
          order={selectedOrder}
          itemId={selectedItem?.id}
          backTo={`/orders/${encodeURIComponent(order.id)}${selectedItem ? `?item=${encodeURIComponent(selectedItem.id)}` : ''}`}
        />
      </div>

      {order.groupType === 'Prescription required' && selectedPrescription && <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs"><div><p className="font-bold text-amber-900">Prescription · {selectedPrescription.status} · {selectedItem.name}</p>{selectedPrescription.remarks && <p className="mt-1 text-amber-800">{selectedPrescription.remarks}</p>}</div><div className="flex gap-2"><Link to="/account/prescriptions" className="rounded-lg border border-amber-300 bg-white px-3 py-2 font-bold text-amber-900">Track prescription</Link>{selectedPrescription.status === 'Rejected' && order.paymentStatus !== 'Paid' && <button type="button" onClick={removeRejectedItem} className="rounded-lg bg-rose-600 px-3 py-2 font-bold text-white">Remove item</button>}</div></section>}

      <div className="flex min-h-[82px] items-center gap-4 rounded-2xl border border-[#C7D9FC] bg-gradient-to-r from-[#E8F0FF] via-[#F1F6FF] to-[#E3EDFF] px-4 py-4 shadow-sm sm:min-h-[92px] sm:px-6" role="status" aria-live="polite">
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-sm sm:h-11 sm:w-11" aria-hidden="true">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" strokeWidth="2" />
            <path strokeLinecap="round" strokeWidth="2" d="M12 11v5m0-8h.01" />
          </svg>
        </span>
        <div className="min-w-0 flex-1 py-0.5">
          <p className="text-sm font-extrabold leading-5 text-[#0C2D7F] sm:text-base sm:leading-6">{progressNotice.title}</p>
          <p className="mt-1 text-xs leading-5 text-[#42516C] sm:text-[13px]">{progressNotice.message}</p>
        </div>
        <svg className={`h-10 w-10 flex-shrink-0 sm:h-12 sm:w-12 ${selectedOrder.status === 'Delivered' ? 'text-[var(--color-primary)]' : 'text-blue-300'}`} fill="none" stroke="currentColor" viewBox="0 0 40 40" aria-hidden="true">
          {selectedOrder.status === 'Delivered' ? (
            <>
              <path strokeLinecap="round" strokeWidth="2" d="M11 7v5m-2.5-2.5h5m13 13v5m-2.5-2.5h5" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m18 13 1.5 3.5L23 18l-3.5 1.5L18 23l-1.5-3.5L13 18l3.5-1.5L18 13Z" />
              <circle cx="29" cy="10" r="1.5" fill="currentColor" />
            </>
          ) : selectedOrder.status === 'Cancelled' ? (
            <path strokeLinecap="round" strokeWidth="2.5" d="m12 12 16 16m0-16L12 28" />
          ) : (
            <>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 14h17l5 5v8H7zM24 14V9h-5m-7 18a3 3 0 106 0m8 0a3 3 0 106 0" />
              <path strokeLinecap="round" strokeWidth="2" d="M11 10h5m-5 3h4" />
            </>
          )}
        </svg>
      </div>

      {selectedOrder.status === 'Cancelled' && (
        <div className="rounded-xl border border-red-100 bg-red-50/80 px-4 py-3 text-xs text-red-800">
          <p className="font-bold">Cancellation details</p>
          {selectedOrder.cancelReason && <p className="mt-1">Reason: {selectedOrder.cancelReason}</p>}
          {selectedOrder.refundAmount > 0 && (
            <p className="mt-1">Refund due: {formatPrice(selectedOrder.refundAmount)} · {selectedOrder.refundStatus || 'Pending review'}</p>
          )}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-xs">
        <div className="border-b border-blue-100 bg-[#F4F8FF] p-2.5 sm:px-4">
          <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Order detail sections">
            {ORDER_DETAIL_TABS.map((tab, index) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(element) => { tabRefs.current[index] = element; }}
                  id={`order-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`order-panel-${tab.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`flex-shrink-0 rounded-xl px-3.5 py-2.5 text-[11px] font-bold transition-colors sm:px-4 sm:text-xs ${
                    isActive
                      ? 'bg-[var(--color-primary)] text-white shadow-sm'
                      : 'text-gray-600 hover:bg-white hover:text-[var(--color-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          id="order-panel-items"
          role="tabpanel"
          aria-labelledby="order-tab-items"
          hidden={activeTab !== 'items'}
          tabIndex={0}
          className="grid gap-3 p-3 sm:p-4 lg:grid-cols-[minmax(230px,0.82fr)_minmax(0,1.68fr)]"
        >
          <aside className="relative flex min-h-[170px] flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-[#0C2D7F] via-[#1245B8] to-[#1A56DB] p-3 text-white shadow-xs sm:p-4 lg:row-span-2">
            <span className="absolute -right-10 -top-12 h-36 w-36 rounded-full border border-white/10" aria-hidden="true" />
            <span className="absolute -right-2 top-6 h-24 w-24 rounded-full border border-white/10" aria-hidden="true" />
            <div className="relative z-10 max-w-[250px]">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-blue-100">Order items</p>
              <h2 className="mt-1.5 font-[var(--font-heading)] text-lg font-extrabold leading-tight sm:text-[22px]">
                Your order, clearly listed
              </h2>
              <p className="mt-2 text-[10px] leading-4 text-blue-100 sm:text-xs">
                Review each product, quantity, and price together in one place.
              </p>
            </div>
            <img src={orderItemsDeliveryImg} alt="" aria-hidden="true" className="relative z-10 mt-auto h-20 w-full object-contain sm:h-24" />
          </aside>

          <DetailSection title={null} compact>
            <div
              role="group"
              aria-roledescription="carousel"
              aria-label={`Product ${selectedItemIndex + 1} of ${order.items.length}: ${selectedItem?.name || 'Ordered product'}`}
              aria-live="polite"
              tabIndex={0}
              onKeyDown={handleItemCarouselKeyDown}
              onTouchStart={(event) => {
                itemTouchStartX.current = event.changedTouches[0]?.clientX ?? null;
              }}
              onTouchEnd={handleItemCarouselTouchEnd}
              onTouchCancel={() => {
                itemTouchStartX.current = null;
              }}
              className="min-w-0 touch-pan-y"
            >
              <div className="min-w-0">
                <header className="mb-3 flex min-h-8 items-center justify-between gap-2">
                  <h2 className="min-w-0 font-[var(--font-heading)] text-[13px] font-extrabold leading-[18px] text-[#0C2D7F] sm:text-sm">
                    Items in Your Order <span className="text-gray-400">· {order.items.length}</span>
                  </h2>
                  <label className="group relative flex w-[112px] min-w-0 flex-shrink-0 items-center rounded-full border border-blue-100 bg-white text-[9px] font-bold text-[#0C2D7F] shadow-xs focus-within:ring-2 focus-within:ring-blue-100 sm:w-[150px] sm:text-[10px]">
                    <span className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center truncate pr-5" aria-hidden="true">
                      Order #{order.id}
                    </span>
                    <svg className="pointer-events-none absolute right-1.5 h-3.5 w-3.5 text-[var(--color-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m7 10 5 5 5-5" />
                    </svg>
                    <select
                      value={selectedItem?.id || ''}
                      aria-label={`Choose a product in order ${order.id}`}
                      onChange={(event) => {
                        const nextIndex = order.items.findIndex((item) => item.id === event.target.value);
                        handleChangeSelectedItem(nextIndex);
                      }}
                      className="relative z-10 h-8 w-full cursor-pointer appearance-none rounded-full bg-transparent pl-2.5 pr-6 text-transparent outline-none focus:text-transparent"
                    >
                      {order.items.map((item, index) => (
                        <option key={item.id} value={item.id} className="text-gray-900">
                          Item {index + 1}: {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </header>

                <div className="flex min-h-[76px] min-w-0 items-center gap-2 rounded-xl border border-blue-50 bg-[#F8FAFF] px-2 py-2 sm:gap-3 sm:px-3">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-blue-50 bg-white p-1 sm:h-11 sm:w-11">
                    {selectedItem?.image ? (
                      <img src={selectedItem.image} alt="" className="max-h-full max-w-full object-contain" />
                    ) : (
                      <svg className="h-5 w-5 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="m4.5 7.8 7.5 4.4 7.5-4.4M12 12.2V21" />
                      </svg>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    {selectedItem ? (
                      <>
                        <Link
                          to={`/product/${selectedItem.id}`}
                          className="line-clamp-2 text-xs font-extrabold leading-snug text-[#10234A] hover:text-[var(--color-primary)] sm:text-sm"
                        >
                          {selectedItem.name}
                        </Link>
                        <p className="mt-0.5 text-[9px] text-gray-500 sm:text-[10px]">
                          {selectedProduct?.unit || selectedItem.unit || 'Product'}{selectedProduct?.categoryLabel ? ` · ${selectedProduct.categoryLabel}` : ''}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1">
                          <span className="rounded-full border border-blue-100 bg-blue-50 px-1.5 py-0.5 text-[8px] font-semibold text-blue-800 sm:text-[9px]">Qty: {selectedItem.qty}</span>
                          <span className={`rounded-full px-1.5 py-0.5 text-[8px] font-semibold sm:text-[9px] ${order.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                            {order.paymentStatus || 'Payment status pending'}
                          </span>
                          {order.items.length > 1 && (
                            <span className="text-[8px] font-semibold text-slate-500 sm:text-[9px]">
                              {selectedItemIndex + 1} out of {order.items.length} items
                            </span>
                          )}
                        </div>
                      </>
                    ) : (
                      <p className="text-[10px] text-gray-500">Product details are unavailable.</p>
                    )}
                  </div>
                  <div className="flex flex-shrink-0 flex-col items-center gap-2">
                    <span className="whitespace-nowrap pl-1 text-[10px] font-extrabold tabular-nums text-[#0C2D7F] sm:text-[13px]">
                      {selectedItem ? formatPrice(selectedItem.price * selectedItem.qty) : '—'}
                    </span>
                    {order.items.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        {selectedItemIndex > 0 && (
                          <button
                            type="button"
                            onClick={() => handleChangeSelectedItem(selectedItemIndex - 1)}
                            aria-label="Previous product"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-white text-[#1A56DB] transition hover:bg-blue-50"
                          >
                            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="m15 18-6-6 6-6" />
                            </svg>
                          </button>
                        )}
                        {selectedItemIndex < order.items.length - 1 && (
                          <button
                            type="button"
                            onClick={() => handleChangeSelectedItem(selectedItemIndex + 1)}
                            aria-label="Next product"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-white text-[#1A56DB] transition hover:bg-blue-50"
                          >
                            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="m9 18 6-6-6-6" />
                            </svg>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <section className="mt-3 rounded-xl border border-slate-200 border-l-4 border-l-[#1A56DB] bg-white p-3 sm:p-4" aria-label={`Seller details for ${selectedItem?.name || 'ordered item'}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-start gap-2">
                      <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[#EAF1FF] text-[#1A56DB]" aria-hidden="true">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 10.5 12 4l9 6.5v9a.75.75 0 0 1-.75.75h-16.5A.75.75 0 0 1 3 19.5v-9Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M8 20.25v-6h8v6M7.5 9.75h.01m4.49 0h.01m4.49 0h.01" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">Sold by</p>
                        <p className="mt-0.5 truncate text-xs font-extrabold text-slate-900 sm:text-sm">{selectedVendorName}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[9px]">
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="m5 12 4 4L19 6" />
                            </svg>
                            Verified Partner
                          </span>
                          {selectedVendorLocation && <span className="text-slate-500">· {selectedVendorLocation}</span>}
                        </div>
                        <p className="mt-1.5 text-[9px] text-slate-600 sm:text-[10px]">
                          <span className="font-semibold text-slate-700">{deliveryDate.label}:</span> {deliveryDate.value}
                        </p>
                      </div>
                    </div>
                    <button type="button" onClick={handleSellerChat} className="inline-flex min-h-8 flex-shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#1A56DB] px-3 py-1.5 text-[9px] font-bold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 sm:text-[10px]">
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M7.5 19.5 3 21l1.5-4.5a8.25 8.25 0 1 1 3 3Z" />
                      </svg>
                      Chat with Seller
                    </button>
                  </div>
                </section>

                {isAuthenticated && user?.role === 'customer' && (selectedReturnEligibility.eligible || selectedReturnRequest) && (order.items.length === 1 || selectedReturnRequest) && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-2.5">
                    {selectedReturnRequest && <p className="text-[9px] leading-4 text-slate-600">Return request: {selectedReturnRequest.status}</p>}
                    <Link to={`/account/returns?order=${encodeURIComponent(order.id)}&item=${encodeURIComponent(selectedItem.id)}`} className="text-[9px] font-extrabold text-[#1A56DB] hover:underline">
                      {selectedReturnRequest ? 'Track return' : 'Request a return'}
                    </Link>
                  </div>
                )}

              </div>
            </div>
          </DetailSection>

          {(cancellableItems.length > 0 || supportRequestItems.length > 0) && (
            <section className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-gradient-to-r from-[#F5F8FF] to-white px-3 py-2 lg:col-start-2" aria-label="Order cancellation">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-white text-[#1A56DB] shadow-sm" aria-hidden="true">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8v4l2.5 2.5M21 12a9 9 0 11-18 0 9 9 0 0118 0Z" /></svg>
                </span>
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h3 className="text-xs font-extrabold text-[#10234A]">{cancellableItems.length ? 'Need to cancel this order?' : 'Need help with this shipment?'}</h3>
                  <p className="text-[10px] leading-4 text-gray-500">
                    {cancellableItems.length
                      ? 'Only items not yet dispatched are eligible for cancellation.'
                      : 'Dispatched items are not eligible for direct cancellation.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-shrink-0 flex-wrap gap-2">
                {cancellableItems.length > 0 && <button type="button" onClick={() => setCancelDialogOpen(true)} className="inline-flex min-h-8 items-center justify-center rounded-lg bg-red-600 px-3 py-1.5 text-[10px] font-bold text-white transition hover:bg-red-700">Cancel Order</button>}
                {supportRequestItems.length > 0 && <button type="button" onClick={handleCancellationSupportRequest} className="inline-flex min-h-8 items-center justify-center rounded-lg border border-[#1A56DB] bg-white px-3 py-1.5 text-[10px] font-bold text-[#1A56DB] transition hover:bg-blue-50">Request cancellation support</button>}
              </div>
            </section>
          )}
        </div>

        <div
          id="order-panel-delivery"
          role="tabpanel"
          aria-labelledby="order-tab-delivery"
          hidden={activeTab !== 'delivery'}
          tabIndex={0}
          className="space-y-4 p-4 sm:p-6"
        >
          {/* Unified Split Layout Matching Reference Image 2 */}
          <div className="grid overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-xs lg:grid-cols-[minmax(240px,0.82fr)_minmax(0,1.68fr)]">
            {/* Left Blue Visual Panel (Text & subtext from existing Image 1) */}
            <section className="relative flex min-h-[250px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1A56DB] via-[#1D4ED8] to-[#0F3894] p-6 text-white sm:min-h-[285px] lg:[clip-path:polygon(0_0,89%_0,100%_100%,0_100%)]">
              <span className="absolute -right-10 -top-12 h-36 w-36 rounded-full border border-white/10" aria-hidden="true" />
              <span className="absolute -right-2 top-6 h-24 w-24 rounded-full border border-white/10" aria-hidden="true" />
              <div className="relative z-10 max-w-[235px]">
                <h2 className="font-[var(--font-heading)] text-xl font-extrabold leading-tight sm:text-2xl">
                  Your Health, On Its Way
                </h2>
                <p className="mt-2.5 text-xs leading-5 text-blue-100 sm:text-[13px]">
                  Stay updated with your order journey, delivery progress, and payment details.
                </p>
              </div>
              <svg className="pointer-events-none mt-4 h-[135px] w-full max-w-[220px] self-end" fill="none" viewBox="0 0 220 155" aria-hidden="true">
                <path d="M18 124c28 2 38-18 68-18 22 0 30 16 54 13 15-2 25-10 37-22" stroke="#D8E6FF" strokeDasharray="4 7" strokeLinecap="round" strokeWidth="2.5" />
                <circle cx="18" cy="124" r="5" fill="#D8E6FF" />
                <ellipse cx="88" cy="136" rx="48" ry="8" fill="#0B3186" fillOpacity=".3" />
                <path d="m47 78 39-17 47 11-40 20-46-14Z" fill="#F8FBFF" />
                <path d="M47 78v43l46 17V92L47 78Z" fill="#D6E5FF" />
                <path d="M93 92v46l40-21V72l-40 20Z" fill="#AFCBFF" />
                <path d="m47 78 39-17 47 11-40 20-46-14Z" stroke="#FFFFFF" strokeOpacity=".9" strokeWidth="1.5" />
                <path d="M86 61v20m7 11v16m-8-8h16" stroke="#1A56DB" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
                <path d="M170 20c-12 0-22 10-22 22 0 17 22 39 22 39s22-22 22-39c0-12-10-22-22-22Z" fill="#DCE9FF" />
                <circle cx="170" cy="42" r="8" fill="#1A56DB" />
                <path d="M31 28v12m-6-6h12m143 78v10m-5-5h10" stroke="#B9D2FF" strokeLinecap="round" strokeOpacity=".75" strokeWidth="2" />
              </svg>
            </section>

            {/* Right Unified Info Card with Vertical Divider & Stacked Fields (Matching Image 2) */}
            <div className="grid divide-y divide-blue-100/80 bg-white p-5 sm:p-6 md:grid-cols-2 md:divide-x md:divide-y-0">
              {/* Delivery Information */}
              <div className="pb-5 md:pb-0 md:pr-6">
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF1FF] text-[var(--color-primary)]" aria-hidden="true">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.149-.504 1.149-1.125v-5.432c0-.396-.216-.764-.564-.95l-4.333-2.167a1.5 1.5 0 00-.67-.158H7.5" />
                    </svg>
                  </span>
                  <h3 className="font-[var(--font-heading)] text-sm font-extrabold text-gray-900">
                    Delivery Information
                  </h3>
                </div>

                <dl className="space-y-3.5 text-xs">
                  <div>
                    <dt className="text-[11px] font-medium text-gray-400">Recipient</dt>
                    <dd className="mt-0.5 font-bold text-gray-900">{contactDetails.recipientName}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-gray-400">Phone number</dt>
                    <dd className="mt-0.5 font-bold text-gray-900">{contactDetails.recipientPhone}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-gray-400">Delivery address</dt>
                    <dd className="mt-0.5 font-bold leading-relaxed text-gray-900">{contactDetails.deliveryAddress}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-gray-400">Delivery instructions</dt>
                    <dd className="mt-0.5 font-bold text-gray-900">
                      {contactDetails.deliveryInstructions || 'No delivery instructions provided'}
                    </dd>
                  </div>
                  {(order.trackingNumber || order.trackingReference) && (
                    <div>
                      <dt className="text-[11px] font-medium text-gray-400">Tracking reference</dt>
                      <dd className="mt-0.5 flex flex-wrap items-center gap-2 font-bold text-gray-900">
                        <span>{order.trackingNumber || order.trackingReference}</span>
                        <button type="button" onClick={() => handleCopyReference('Tracking reference', order.trackingNumber || order.trackingReference)} className="rounded border border-blue-100 px-2 py-1 text-[10px] font-bold text-[#1A56DB] hover:bg-blue-50">Copy</button>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Billing Information */}
              <div className="pt-5 md:pl-6 md:pt-0">
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF1FF] text-[var(--color-primary)]" aria-hidden="true">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                    </svg>
                  </span>
                  <h3 className="font-[var(--font-heading)] text-sm font-extrabold text-gray-900">
                    Billing Information
                  </h3>
                </div>

                <dl className="space-y-3.5 text-xs">
                  <div>
                    <dt className="text-[11px] font-medium text-gray-400">Billing name</dt>
                    <dd className="mt-0.5 font-bold text-gray-900">{contactDetails.billingName}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-gray-400">Billing address</dt>
                    <dd className="mt-0.5 font-bold leading-relaxed text-gray-900">{contactDetails.billingAddress}</dd>
                    {contactDetails.billingSameAsDelivery && (
                      <p className="mt-1 text-[10px] text-gray-400">Billing address is the same as the delivery address.</p>
                    )}
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-gray-400">Contact information</dt>
                    <dd className="mt-0.5 font-bold leading-relaxed text-gray-900">
                      {contactDetails.billingPhone} · {account.profile.email || 'Email not provided'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {isAuthenticated && user?.role === 'customer' && scheduleEligibility.vendor?.supportsDeliveryScheduling && (
            <section className="rounded-2xl border border-blue-100 bg-[#F7FAFF] p-4 sm:p-5" aria-labelledby="delivery-schedule-heading">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 id="delivery-schedule-heading" className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Request a delivery date and time</h3>
                  <p className="mt-1 text-[11px] leading-5 text-slate-600">{scheduleEligibility.vendor.name} supports scheduled delivery. Your preference must be approved before it is added to this order.</p>
                </div>
                {scheduleDisplay && <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${scheduleDisplay.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : scheduleDisplay.status === 'Declined' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'}`}>{scheduleDisplay.status}</span>}
              </div>
              {scheduleDisplay && (
                <p className="mt-3 rounded-lg bg-white px-3 py-2 text-xs text-slate-700">
                  Requested: {scheduleDisplay.requestedDate || scheduleDisplay.date} · {scheduleDisplay.timeSlot}
                  {scheduleDisplay.reason && <span className="mt-1 block text-slate-500">Vendor note: {scheduleDisplay.reason}</span>}
                </p>
              )}
              {scheduleEligibility.eligible ? (
                <form onSubmit={handleScheduleRequest} className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                  <label className="text-[11px] font-bold text-slate-700">Available delivery date
                    <select required value={scheduleDate} onChange={(event) => setScheduleDate(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs">
                      {availableDeliveryDates.map((date) => <option key={date} value={date}>{new Date(`${date}T12:00:00`).toLocaleDateString('en-NP', { weekday: 'short', day: 'numeric', month: 'short' })}</option>)}
                    </select>
                  </label>
                  <label className="text-[11px] font-bold text-slate-700">Available time slot
                    <select required value={scheduleTimeSlot} onChange={(event) => setScheduleTimeSlot(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs">
                      {DELIVERY_TIME_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                    </select>
                  </label>
                  <button type="submit" className="min-h-10 rounded-lg bg-[#1A56DB] px-4 text-xs font-bold text-white transition hover:bg-blue-700">Send request</button>
                </form>
              ) : !activeScheduleRequest && <p className="mt-3 text-[11px] font-semibold text-slate-500">{scheduleEligibility.reason}</p>}
              {scheduleNotice && <p role="status" className="mt-3 text-[11px] font-semibold text-blue-800">{scheduleNotice}</p>}
            </section>
          )}

          <div className="relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-[#F4F8FF] via-white to-[#F1F5FF] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <svg className="pointer-events-none absolute right-24 top-1/2 hidden h-24 w-24 -translate-y-1/2 text-blue-100/70 sm:block" fill="none" stroke="currentColor" viewBox="0 0 64 64" aria-hidden="true">
              <path strokeLinecap="round" strokeWidth="2" d="M12 35v-5a20 20 0 0140 0v5M16 35h5v12h-5a4 4 0 01-4-4v-4a4 4 0 014-4zm32 0h-5v12h5a4 4 0 004-4v-4a4 4 0 00-4-4zM43 50c-3 3-7 4-13 4" />
              <path strokeLinecap="round" strokeWidth="2" d="M26 30h12m-6-6v12" />
            </svg>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white text-[var(--color-primary)] shadow-xs" aria-hidden="true">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3.75 13.5v-1.125a8.25 8.25 0 0116.5 0V13.5M5.25 13.5h1.5a1.5 1.5 0 011.5 1.5v3a1.5 1.5 0 01-1.5 1.5h-1.5a1.5 1.5 0 01-1.5-1.5v-3a1.5 1.5 0 011.5-1.5zm13.5 0h-1.5a1.5 1.5 0 00-1.5 1.5v3a1.5 1.5 0 001.5 1.5h1.5a1.5 1.5 0 001.5-1.5v-3a1.5 1.5 0 00-1.5-1.5zM15.75 19.5c-.75.75-1.875 1.125-3.75 1.125" />
                </svg>
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-gray-900">Need help with this order?</h2>
                <p className="mt-1 text-xs text-gray-500">Our support team can help with delivery or order questions.</p>
              </div>
            </div>
            <a
              href={`mailto:support@sanjeevani.com.np?subject=${encodeURIComponent(`Help with order ${order.id}`)}`}
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-blue-200 bg-white px-5 py-2 text-xs font-bold text-[var(--color-primary)] hover:bg-blue-50"
            >
              Contact Us
            </a>
          </div>

        </div>

        <div
          id="order-panel-payment"
          role="tabpanel"
          aria-labelledby="order-tab-payment"
          hidden={activeTab !== 'payment'}
          tabIndex={0}
          className="p-4 sm:p-6"
        >
          <div className="relative mx-auto max-w-[520px] pt-4">
            <span className="absolute left-1/2 top-0 z-30 flex h-9 w-9 -translate-x-1/2 rotate-12 items-center justify-center rounded-full border border-blue-100 bg-white text-2xl shadow-md" aria-hidden="true">
              📌
            </span>
            <article
              className="relative isolate mx-auto w-full max-w-[440px] overflow-visible bg-[#FCFDFF] px-6 pb-7 pt-8 text-[#17233C] shadow-[0_10px_30px_rgba(12,45,127,0.13)] sm:px-8"
              style={{
                backgroundImage: 'radial-gradient(ellipse at 14% 25%, rgba(210, 221, 240, 0.28), transparent 29%), radial-gradient(ellipse at 83% 63%, rgba(220, 229, 244, 0.30), transparent 32%), repeating-linear-gradient(168deg, rgba(174, 190, 219, 0.025) 0px, transparent 2px, transparent 15px), linear-gradient(135deg, #FFFFFF 0%, #F8FAFE 48%, #FFFFFF 100%)',
                clipPath: 'polygon(0.5% 1%, 4% 0, 7% 0.8%, 11% 0.2%, 15% 1%, 20% 0.2%, 24% 0.8%, 29% 0, 34% 0.8%, 40% 0.2%, 45% 1%, 50% 0.3%, 55% 0.9%, 60% 0.1%, 65% 0.8%, 70% 0, 75% 0.9%, 80% 0.2%, 85% 1%, 90% 0.2%, 95% 0.8%, 100% 1%, 99.4% 6%, 100% 10%, 99.3% 15%, 100% 20%, 99.4% 25%, 100% 30%, 99.3% 35%, 100% 40%, 99.4% 45%, 100% 50%, 99.3% 55%, 100% 60%, 99.4% 65%, 100% 70%, 99.3% 75%, 100% 80%, 99.4% 85%, 100% 90%, 99.4% 95%, 100% 99%, 96% 100%, 92% 99.2%, 88% 100%, 84% 99.2%, 80% 100%, 76% 99.3%, 72% 100%, 68% 99.2%, 64% 100%, 60% 99.2%, 56% 100%, 52% 99.2%, 48% 100%, 44% 99.2%, 40% 100%, 36% 99.2%, 32% 100%, 28% 99.2%, 24% 100%, 20% 99.2%, 16% 100%, 12% 99.2%, 8% 100%, 4% 99.2%, 0 100%, 0.5% 95%, 0 90%, 0.6% 85%, 0 80%, 0.5% 75%, 0 70%, 0.6% 65%, 0 60%, 0.5% 55%, 0 50%, 0.6% 45%, 0 40%, 0.5% 35%, 0 30%, 0.6% 25%, 0 20%, 0.5% 15%, 0 10%, 0.7% 5%)',
                filter: 'drop-shadow(0 10px 24px rgba(12, 45, 127, 0.18))',
              }}
            >
              <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full" viewBox="0 0 440 404" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <filter id="receipt-paper-wrinkles" x="-4%" y="-4%" width="108%" height="108%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.014 0.024" numOctaves="3" seed="12" />
                    <feColorMatrix type="saturate" values="0" />
                  </filter>
                  <filter id="receipt-fold-soften">
                    <feGaussianBlur stdDeviation="7" />
                  </filter>
                </defs>
                <rect width="440" height="404" fill="#8294AE" filter="url(#receipt-paper-wrinkles)" opacity=".13" />
                <path d="m-20 102 126 36 83-42 96 53 182-47M-20 267l96-39 99 54 103-45 184 57" fill="none" stroke="#91A3BC" strokeLinecap="round" strokeWidth="17" opacity=".12" filter="url(#receipt-fold-soften)" />
                <path d="m-10 91 120 38 86-42 96 52 162-43M-10 279l92-38 99 51 102-44 157 51" fill="none" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="8" opacity=".42" filter="url(#receipt-fold-soften)" />
              </svg>
              <svg className="pointer-events-none absolute left-[56%] top-0 z-20 h-8 w-36 -translate-x-1/2" viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden="true">
                <path d="m2 5 27 2 25-5 30 5 25-3 27 4 22-4-2 23-25-2-26 7-27-5-25 7-51-7Z" fill="#8DB7EF" fillOpacity=".86" />
                <path d="m5 7 24 2 25-5 30 5 25-3 27 4 19-4" fill="none" stroke="#D9E7FB" strokeWidth="1.2" strokeOpacity=".7" />
              </svg>
              <svg className="pointer-events-none absolute inset-x-0 top-0 z-10 h-2.5 w-full" viewBox="0 0 360 10" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 0L6 8L12 0L18 8L24 0L30 8L36 0L42 8L48 0L54 8L60 0L66 8L72 0L78 8L84 0L90 8L96 0L102 8L108 0L114 8L120 0L126 8L132 0L138 8L144 0L150 8L156 0L162 8L168 0L174 8L180 0L186 8L192 0L198 8L204 0L210 8L216 0L222 8L228 0L234 8L240 0L246 8L252 0L258 8L264 0L270 8L276 0L282 8L288 0L294 8L300 0L306 8L312 0L318 8L324 0L330 8L336 0L342 8L348 0L354 8L360 0H0Z" fill="#FFFFFF" />
              </svg>

              <header className="relative z-10 flex items-start justify-between gap-3 border-b border-dashed border-blue-200 pb-4">
                <SanjeevaniLogo className="h-8 w-auto shrink-0" />
                <div className="pt-0.5 text-right font-mono text-[9px] leading-4 text-gray-600">
                  <p>Receipt No. {order.id.replace(/^ORD-/, 'RCP-')}</p>
                  <p>{order.date}</p>
                </div>
              </header>

              <h2 className="relative z-10 py-4 text-center font-[var(--font-heading)] text-base font-extrabold uppercase tracking-wide text-[#0C2D7F]">
                Payment Receipt
              </h2>

              <div className="relative z-10 border-t border-dashed border-blue-300 pt-4 font-mono text-xs">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-gray-700">
                    <span>Payment Method</span>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <span className="font-semibold text-gray-900">
                        {/khalti|wallet/i.test(order.paymentMethod || '') ? 'Digital Wallet' : order.paymentMethod || 'Not available'}
                      </span>
                      {canPayOrder && <button type="button" onClick={() => setPaymentDialogOpen(true)} className="rounded-lg bg-[#5C2D91] px-3 py-1.5 font-sans text-[10px] font-extrabold text-white">{['Failed', 'Payment Failed'].includes(order.paymentStatus) ? 'Retry Khalti' : 'Pay with Khalti'}</button>}
                    </div>
                  </div>
                  {order.transactionId && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-gray-700">
                      <span>Transaction reference</span>
                      <button type="button" onClick={() => handleCopyReference('Transaction reference', order.transactionId)} className="font-semibold text-[#1A56DB] hover:underline">{order.transactionId} · Copy</button>
                    </div>
                  )}
                  <div className="flex justify-between gap-3 text-gray-700">
                    <span>Subtotal</span>
                    <span className="font-semibold tabular-nums text-gray-900">{formatPrice(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-gray-700">
                    <span>Delivery Charges</span>
                    <span className="font-semibold tabular-nums text-gray-900">{formatPrice(order.deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-gray-700">
                    <span>Discount</span>
                    <span className="font-semibold tabular-nums text-gray-900">
                      {order.discount ? `−${formatPrice(order.discount)}` : formatPrice(0)}
                    </span>
                  </div>
                </div>

                <div className="relative mt-4 px-3.5 py-3">
                  <svg className="pointer-events-none absolute -inset-x-2 top-1/2 h-12 w-[calc(100%+1rem)] -translate-y-1/2 overflow-visible text-[#1A56DB]" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M18 31C24 10 104 8 195 12C291 16 373 17 382 29C391 42 323 48 231 48C141 48 33 51 18 38C15 35 15 33 18 31Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
                    <path d="M22 30C37 14 112 13 199 15C291 18 366 20 377 31C385 41 319 45 228 45C129 45 41 48 22 37" fill="none" stroke="currentColor" strokeLinecap="round" strokeOpacity=".52" strokeWidth="1" />
                  </svg>
                  <div className="relative flex items-center justify-between gap-3 font-sans text-sm font-extrabold text-[#10234A]">
                    <span>{order.paymentStatus === 'Paid' ? 'Total Paid' : 'Order Total'}</span>
                    <span className="font-[var(--font-heading)] text-base font-black tabular-nums text-[#0C2D7F]">{formatPrice(order.total)}</span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 mt-5 flex items-end justify-between gap-3">
                <p className="font-[var(--font-body)] text-xs italic leading-5 text-[#1A56DB]">
                  Thank you for shopping<br />with Sanjeevani!
                </p>
                <svg className="mb-0.5 h-7 w-7 -rotate-6 text-[var(--color-primary)]" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <path d="M16 27S4 19.7 4 11.6C4 5.8 11.1 3.8 16 9.1c4.9-5.3 12-3.3 12 2.5C28 19.7 16 27 16 27Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                  <path d="M17 25.5S6.2 18.6 6.2 11.8c0-3.6 3.3-5.8 6.3-3.8" stroke="currentColor" strokeLinecap="round" strokeWidth="1" />
                </svg>
              </div>

              <svg className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-2.5 w-full" viewBox="0 0 360 10" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 10L6 2L12 10L18 2L24 10L30 2L36 10L42 2L48 10L54 2L60 10L66 2L72 10L78 2L84 10L90 2L96 10L102 2L108 10L114 2L120 10L126 2L132 10L138 2L144 10L150 2L156 10L162 2L168 10L174 2L180 10L186 2L192 10L198 2L204 10L210 2L216 10L222 2L228 10L234 2L240 10L246 2L252 10L258 2L264 10L270 2L276 10L282 2L288 10L294 2L300 10L306 2L312 10L318 2L324 10L330 2L336 10L342 2L348 10L354 2L360 10H0Z" fill="#FFFFFF" />
              </svg>
            </article>

            <div className="mx-auto mt-5 flex max-w-[440px] justify-center">
              <InvoiceDownloadAction
                available={isSelectedItemDelivered}
                onClick={handleDownloadInvoice}
                unavailableMessage="Available after this product has been delivered."
                wrapperClassName="inline-block flex-shrink-0"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold"
                availableClassName="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-600)]"
                disabledClassName="cursor-not-allowed bg-gray-100 text-gray-400"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0-4-4m4 4V4" />
                </svg>
                Download Invoice
              </InvoiceDownloadAction>
            </div>
          </div>
        </div>
      </div>

      {cancelDialogOpen && cancellableItems.length > 0 && (
        <CancelOrderDialog
          order={order}
          items={order.items}
          onClose={() => setCancelDialogOpen(false)}
          onConfirm={handleCancel}
        />
      )}

      {paymentDialogOpen && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/55 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPaymentDialogOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="order-khalti-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"><div className="flex items-center gap-3"><span className="rounded-lg bg-[#5C2D91] px-2.5 py-1.5 text-xs font-extrabold text-white">Khalti</span><div><h2 id="order-khalti-title" className="text-sm font-extrabold text-slate-900">Pay order {order.id}</h2><p className="mt-0.5 text-xs text-slate-500">{formatPrice(order.total)} · demo payment only</p></div></div><p className="mt-4 rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-900">Choose a simulated payment result. The order is fulfilled only after successful payment.</p><div className="mt-4 grid gap-2"><button type="button" onClick={() => simulatePayment('success')} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white">Simulate successful payment</button><button type="button" onClick={() => simulatePayment('failure')} className="rounded-xl border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700">Simulate payment failure</button><button type="button" onClick={() => setPaymentDialogOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600">Cancel and pay later</button></div></section></div>}
    </div>
  );
}
