/*
 * CheckoutPage.jsx — Order Review & Checkout (/checkout)
 * Supports direct "Buy Now" item state from ProductDetailPage as well as Cart checkout.
 * Includes:
 * - Delivery Address (Nepal cities/streets)
 * - Order Items summary with quantity stepper
 * - Invoice & Contact Info with inline Edit/Save
 * - Apply Promo Code (SANJEEVANI10, KHALTI10, HEALTH50)
 * - Standard Rs. 150 Delivery Fee, Total, and "All taxes included"
 * - Khalti "Proceed to Pay" button (static until backend payment integration)
 */
import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';
import { useAuth } from '../../context/authStore.js';
import { useAccount } from '../../context/accountStore.js';
import { usePrescriptions } from '../../context/prescriptionStore.js';
import { isPremiumSubscriber, validateAndCalculatePromo } from '../../utils/promoEngine.js';
import { markRewardCouponUsed, readRewards } from '../../utils/rewardsStore.js';

const STANDARD_DELIVERY_FEE = 150;
const FREE_DELIVERY_THRESHOLD = 1000;

const NEPAL_CITIES = [
  'Kathmandu',
  'Lalitpur',
  'Bhaktapur',
  'Pokhara',
  'Chitwan',
  'Biratnagar',
  'Butwal',
  'Birgunj',
];

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80';

export default function CheckoutPage() {
  const location = useLocation();
  const { cartItems, updateQuantity, removeManyFromCart } = useCart();
  const { formatPrice } = useCurrency();
  const { user } = useAuth();
  const { createOrder, subscription } = useAccount();
  const { createTasks } = usePrescriptions();
  const isPlusMember = isPremiumSubscriber(subscription);
  const rewardCoupons = useMemo(
    () => readRewards(user?.identifier).coupons.filter((coupon) => !coupon.used),
    [user?.identifier],
  );

  const initialBuyNow = location.state?.buyNowItem || null;
  const [buyNowItem, setBuyNowItem] = useState(initialBuyNow);

  const checkoutItemIds = location.state?.cartItemIds;
  const checkoutCartItems = useMemo(() => Array.isArray(checkoutItemIds)
    ? cartItems.filter((item) => checkoutItemIds.includes(item.id))
    : cartItems, [cartItems, checkoutItemIds]);
  const items = useMemo(() => buyNowItem ? [buyNowItem] : checkoutCartItems, [buyNowItem, checkoutCartItems]);

  // Delivery Address state (static saved view by default with Edit toggle)
  const [editingAddress, setEditingAddress] = useState(false);
  const [address, setAddress] = useState({
    fullName: user?.name || 'Aarav Sharma',
    phone: '+977 9841000000',
    city: 'Kathmandu',
    street: 'Baneshwor, Ward 10, Near Everest Bank',
    note: '',
  });

  // Invoice & Contact Info state with inline Edit toggle
  const [editingContact, setEditingContact] = useState(false);
  const [contactInfo, setContactInfo] = useState({
    name: user?.name || 'Aarav Sharma',
    phone: '+977 9841000000',
    email: user?.identifier?.includes('@') ? user.identifier : 'customer@sanjeevani.com.np',
  });

  // Promo code state
  const [promoInput, setPromoInput] = useState(location.state?.appliedPromo?.code || '');
  const [appliedPromo, setAppliedPromo] = useState(location.state?.appliedPromo || null);
  const [promoError, setPromoError] = useState('');
  const [prescriptionDocuments, setPrescriptionDocuments] = useState([]);
  const [prescriptionNotes, setPrescriptionNotes] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState('');

  const baseDeliveryFee = useMemo(() => {
    const groups = new Map();
    items.forEach((item) => {
      const prescriptionRequired = Boolean(item.prescriptionRequired ?? item.requiresPrescription);
      const vendorId = item.vendorId || 'vendor-everest';
      const key = `${vendorId}:${prescriptionRequired ? 'prescription' : 'standard'}`;
      if (!groups.has(key)) groups.set(key, 0);
      groups.set(key, groups.get(key) + Number(item.price || 0) * Number(item.quantity || 1));
    });
    return [...groups.values()].reduce(
      (sum, groupSubtotal) => sum + (groupSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE),
      0,
    );
  }, [items]);

  const promoEvaluation = useMemo(() => {
    if (!appliedPromo?.code) return null;
    return validateAndCalculatePromo({
      code: appliedPromo.code,
      items,
      deliveryFee: baseDeliveryFee,
      isPremium: isPlusMember,
      formatPrice,
      rewardCoupons,
    });
  }, [appliedPromo, items, baseDeliveryFee, isPlusMember, formatPrice, rewardCoupons]);

  const activePromoResult = promoEvaluation?.valid ? promoEvaluation : null;

  const orderGroups = useMemo(() => {
    const groups = new Map();
    items.forEach((item) => {
      const prescriptionRequired = Boolean(item.prescriptionRequired ?? item.requiresPrescription);
      const vendorId = item.vendorId || 'vendor-everest';
      const vendorName = item.vendorName || 'Everest Community Pharmacy';
      const key = `${vendorId}:${prescriptionRequired ? 'prescription' : 'standard'}`;
      if (!groups.has(key)) groups.set(key, { key, vendorId, vendorName, prescriptionRequired, items: [] });
      groups.get(key).items.push(item);
    });

    const rawGroups = [...groups.values()].map((group) => {
      const groupSubtotal = group.items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);
      const groupDeliveryFee = groupSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
      return { ...group, subtotal: groupSubtotal, deliveryFee: groupDeliveryFee };
    });

    const eligibleSet = new Set(activePromoResult?.eligibleItemIds || []);
    const totalEligibleSubtotal = rawGroups.reduce(
      (sum, g) => sum + g.items.filter((i) => eligibleSet.has(i.id)).reduce((s, i) => s + Number(i.price || 0) * Number(i.quantity || 1), 0),
      0,
    );

    let remainingDiscount = activePromoResult?.discountAmount || 0;
    let remainingDeliveryWaiver = activePromoResult?.deliveryWaiver || 0;

    return rawGroups.map((group, idx) => {
      const groupEligibleSubtotal = group.items
        .filter((i) => eligibleSet.has(i.id))
        .reduce((s, i) => s + Number(i.price || 0) * Number(i.quantity || 1), 0);

      let groupDiscount = 0;
      if (remainingDiscount > 0 && totalEligibleSubtotal > 0 && groupEligibleSubtotal > 0) {
        groupDiscount =
          idx === rawGroups.length - 1
            ? Math.min(groupEligibleSubtotal, remainingDiscount)
            : Math.min(groupEligibleSubtotal, Math.round((activePromoResult.discountAmount * groupEligibleSubtotal) / totalEligibleSubtotal));
        remainingDiscount = Math.max(0, remainingDiscount - groupDiscount);
      }

      let deliveryFee = group.deliveryFee;
      if (remainingDeliveryWaiver > 0 && deliveryFee > 0) {
        const waived = Math.min(deliveryFee, remainingDeliveryWaiver);
        deliveryFee -= waived;
        remainingDeliveryWaiver -= waived;
      }

      return { ...group, discount: groupDiscount, deliveryFee };
    });
  }, [items, activePromoResult]);
  const standardGroups = orderGroups.filter((group) => !group.prescriptionRequired);
  const prescriptionGroups = orderGroups.filter((group) => group.prescriptionRequired);
  const prescriptionItems = prescriptionGroups.flatMap((group) => group.items);
  const associatedProductIds = new Set(prescriptionDocuments.flatMap((document) => document.associatedProductIds));
  const prescriptionItemsReady = prescriptionItems.every((item) => associatedProductIds.has(item.id));

  const handleQtyChange = (itemId, nextQty) => {
    const safeQty = Math.max(1, Math.min(20, nextQty));
    if (buyNowItem && buyNowItem.id === itemId) {
      setBuyNowItem((prev) => ({ ...prev, quantity: safeQty }));
    } else {
      updateQuantity(itemId, safeQty);
    }
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const result = validateAndCalculatePromo({
      code: promoInput,
      items,
      deliveryFee: baseDeliveryFee,
      isPremium: isPlusMember,
      formatPrice,
      rewardCoupons,
    });
    if (!result.valid) {
      setPromoError(result.error);
      return;
    }
    setAppliedPromo(result.promo);
    setPromoInput(result.promo.code);
    setPromoError('');
  };

  const subtotal = orderGroups.reduce((sum, group) => sum + group.subtotal, 0);
  const discountAmount = orderGroups.reduce((sum, group) => sum + group.discount, 0);
  const deliveryFee = orderGroups.reduce((sum, group) => sum + group.deliveryFee, 0);
  const total = orderGroups.reduce((sum, group) => sum + Math.max(0, group.subtotal - group.discount + group.deliveryFee), 0);

  const addPrescriptionFiles = (files) => {
    setUploadError('');
    const acceptedFiles = Array.from(files || []);
    const invalidType = acceptedFiles.find((file) => !['image/jpeg', 'image/png', 'application/pdf'].includes(file.type));
    const oversized = acceptedFiles.find((file) => file.size > 10 * 1024 * 1024);
    if (invalidType) { setUploadError(`${invalidType.name} is not a supported file. Choose JPG, PNG, or PDF.`); return; }
    if (oversized) { setUploadError(`${oversized.name} is larger than the 10 MB limit.`); return; }
    setUploading(true);
    window.setTimeout(() => {
      setPrescriptionDocuments((current) => [...current, ...acceptedFiles.map((file) => ({
        id: `DOC-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        name: file.name,
        type: file.type,
        size: file.size,
        url: URL.createObjectURL(file),
        associatedProductIds: [],
      }))]);
      setUploading(false);
    }, 450);
  };

  const handlePlaceOrderGroups = () => {
    if (prescriptionItems.length > 0 && !prescriptionItemsReady) {
      setCheckoutNotice('Upload a prescription and associate it with every prescription-required medicine before continuing.');
      return;
    }
    const readyRxGroups = prescriptionItemsReady ? prescriptionGroups : [];
    const submittedGroups = [...standardGroups, ...readyRxGroups];
    if (!submittedGroups.length) {
      setCheckoutNotice('Upload a prescription for each prescription-required medicine to submit its order group.');
      return;
    }
    const now = new Date();
    const createdOrderIds = [];
    const processedProductIds = [];
    submittedGroups.forEach((group, index) => {
      const groupId = `ORD-${now.getFullYear()}-${Date.now().toString().slice(-5)}${index}`;
      const groupItems = group.items.map((item) => ({
        id: item.id,
        name: item.name,
        brand: item.brand || group.vendorName,
        qty: Number(item.quantity || 1),
        price: Number(item.price || 0),
        image: item.image,
        vendorId: group.vendorId,
        vendorName: group.vendorName,
        prescriptionRequired: group.prescriptionRequired,
        strength: item.strength || item.unit || '',
        dosageForm: item.dosageForm || 'Not specified',
        composition: item.composition || item.genericName || item.name,
        status: group.prescriptionRequired ? 'Pending Verification' : 'Awaiting Payment',
      }));
      const groupTotal = Math.max(0, group.subtotal - group.discount + group.deliveryFee);
      const order = {
        id: groupId,
        groupType: group.prescriptionRequired ? 'Prescription required' : 'Standard purchase',
        vendorId: group.vendorId,
        vendorName: group.vendorName,
        date: now.toLocaleString('en-NP'),
        status: group.prescriptionRequired ? 'Pending Verification' : 'Awaiting Payment',
        paymentMethod: 'Khalti Digital Wallet',
        paymentStatus: group.prescriptionRequired ? 'Awaiting Verification' : 'Awaiting Payment',
        prescriptionStatus: group.prescriptionRequired ? 'Pending Verification' : '',
        subtotal: group.subtotal,
        deliveryFee: group.deliveryFee,
        discount: group.discount,
        total: groupTotal,
        deliveryAddress: `${address.street}, ${address.city}`,
        recipientName: address.fullName,
        deliveryPhone: address.phone,
        billingName: contactInfo.name,
        billingPhone: contactInfo.phone,
        billingAddress: `${address.street}, ${address.city}`,
        items: groupItems,
      };
      createOrder(order);
      createdOrderIds.push(groupId);
      processedProductIds.push(...group.items.map((item) => item.id));
      if (group.prescriptionRequired) {
        const groupDocuments = prescriptionDocuments.filter((document) => group.items.some((item) => document.associatedProductIds.includes(item.id)));
        createTasks({ order, customer: { id: user?.identifier || contactInfo.email, name: contactInfo.name, email: user?.identifier || contactInfo.email }, items: group.items, documents: groupDocuments, notes: prescriptionNotes });
      }
    });
    if (activePromoResult?.promo?.source === 'rewards') {
      markRewardCouponUsed(user?.identifier, activePromoResult.promo.code);
    }
    if (!buyNowItem) removeManyFromCart(processedProductIds);
    setCheckoutNotice('Your order has been submitted. You can follow its progress in My Orders.');
    if (prescriptionItemsReady) setPrescriptionDocuments([]);
    if (typeof window !== 'undefined') window.sessionStorage.setItem('sanjeevani_recent_order_ids', JSON.stringify(createdOrderIds));
  };

  if (items.length === 0) {
    return (
      <div className="bg-[var(--color-gray-50)] min-h-screen py-14 px-4">
        <div className="max-w-xl mx-auto bg-white rounded-3xl border border-gray-100 shadow-xs p-8 sm:p-10 text-center">
          <h1 className="text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
            Your Checkout is Empty
          </h1>
          <p className="text-sm text-gray-500 mt-2 mb-6">
            Select a medicine or wellness product and click Buy Now or add items to your cart to proceed.
          </p>
          <Link
            to="/medicines"
            className="inline-flex items-center px-6 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl transition-colors"
          >
            Browse Medicines
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-gray-50)] min-h-screen py-6 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-6">
          <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-2" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-[var(--color-primary)]">Home</Link>
            <span>›</span>
            <span className="text-gray-800 font-semibold">Checkout</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 font-[var(--font-heading)]">
            Review &amp; Checkout
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Confirm your delivery details, invoice contact, and order summary before payment.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ─── Left Column: Delivery Address & Order Items ─── */}
          <div className="lg:col-span-7 space-y-6">
            {/* Delivery Address Card (Static saved view with top-right Edit toggle) */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900 font-[var(--font-heading)]">
                  Delivery Address
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingAddress((prev) => !prev)}
                  className="text-xs font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  {editingAddress ? 'Save' : 'Edit'}
                </button>
              </div>

              {editingAddress ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="chk-addr-name" className="block text-xs font-semibold text-gray-700 mb-1">
                        Recipient Full Name
                      </label>
                      <input
                        id="chk-addr-name"
                        type="text"
                        value={address.fullName}
                        onChange={(e) => setAddress((p) => ({ ...p, fullName: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="chk-addr-phone" className="block text-xs font-semibold text-gray-700 mb-1">
                        Mobile Number
                      </label>
                      <input
                        id="chk-addr-phone"
                        type="tel"
                        value={address.phone}
                        onChange={(e) => setAddress((p) => ({ ...p, phone: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="chk-addr-city" className="block text-xs font-semibold text-gray-700 mb-1">
                        City / District
                      </label>
                      <select
                        id="chk-addr-city"
                        value={address.city}
                        onChange={(e) => setAddress((p) => ({ ...p, city: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                      >
                        {NEPAL_CITIES.map((city) => (
                          <option key={city} value={city}>{city}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="chk-addr-street" className="block text-xs font-semibold text-gray-700 mb-1">
                        Street / Ward / Landmark
                      </label>
                      <input
                        id="chk-addr-street"
                        type="text"
                        value={address.street}
                        onChange={(e) => setAddress((p) => ({ ...p, street: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-3.5">
                    <label htmlFor="chk-addr-note" className="block text-xs font-semibold text-gray-700 mb-1">
                      Delivery Instructions (Optional)
                    </label>
                    <input
                      id="chk-addr-note"
                      type="text"
                      value={address.note}
                      onChange={(e) => setAddress((p) => ({ ...p, note: e.target.value }))}
                      placeholder="E.g., Call on arrival, leave with reception"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-1.5 text-xs sm:text-sm text-gray-600">
                  <p className="font-bold text-gray-900">
                    {address.fullName} <span className="font-normal text-gray-500 ml-1">· {address.phone}</span>
                  </p>
                  <p>
                    {address.street}, {address.city}
                  </p>
                  {address.note && (
                    <p className="text-xs text-gray-500 italic">Note: {address.note}</p>
                  )}
                </div>
              )}
            </section>

            {/* Payment Method Card (Khalti only) */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900 font-[var(--font-heading)] mb-3.5">
                Payment Method
              </h2>
              <div className="flex items-center justify-between p-3.5 rounded-xl border-2 border-[var(--color-primary)] bg-blue-50/40">
                <div className="flex items-center gap-3">
                  <div className="px-2.5 py-1 rounded-md bg-[#5C2D91] text-white text-xs font-extrabold tracking-tight">
                    Khalti
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-gray-900">
                      Khalti Digital Wallet
                    </p>
                    <p className="text-[11px] text-gray-500">
                      Pay securely via Khalti wallet or linked bank
                    </p>
                  </div>
                </div>
                <span className="w-5 h-5 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              </div>
            </section>

            {/* Order Items Card */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900 font-[var(--font-heading)] mb-4">
                Order Items ({items.reduce((s, i) => s + Number(i.quantity || 1), 0)})
              </h2>

              <div className="divide-y divide-gray-100">
                {items.map((item) => (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-100 p-1.5 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      <img
                        src={item.image || FALLBACK_IMG}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = FALLBACK_IMG;
                        }}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {item.brand || 'Sanjeevani Partner'} {item.unit ? `· ${item.unit}` : ''}
                      </p>
                      <p className="text-xs font-bold text-[var(--color-primary)] mt-1">
                        {formatPrice(item.price)} each
                      </p>
                    </div>

                    {/* Quantity Stepper */}
                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      <div className="inline-flex items-center border border-gray-200 rounded-lg bg-white overflow-hidden">
                        <button
                          type="button"
                          onClick={() => handleQtyChange(item.id, Number(item.quantity || 1) - 1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-50 font-bold text-xs cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-gray-900 select-none">
                          {item.quantity || 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQtyChange(item.id, Number(item.quantity || 1) + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-50 font-bold text-xs cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs sm:text-sm font-extrabold text-gray-900">
                        {formatPrice(Number(item.price || 0) * Number(item.quantity || 1))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {prescriptionItems.length > 0 && (
              <section className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs sm:p-6" aria-labelledby="prescription-upload-heading">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-lg text-amber-900" aria-hidden="true">℞</span>
                  <div><h2 id="prescription-upload-heading" className="font-[var(--font-heading)] text-base font-extrabold text-gray-900">Prescription documents</h2><p className="mt-1 text-xs leading-5 text-gray-600">Attach a valid document and select the medicine or medicines it covers. Each supplying pharmacy reviews only its own items.</p></div>
                </div>
                <label
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => { event.preventDefault(); addPrescriptionFiles(event.dataTransfer.files); }}
                  className="mt-4 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/60 px-4 py-5 text-center transition hover:border-blue-400"
                >
                  <span className="text-sm font-bold text-[#1A56DB]">Drop prescription files here or browse</span>
                  <span className="mt-1 text-[11px] text-gray-500">JPG, JPEG, PNG, or PDF · up to 10 MB per file</span>
                  <input type="file" multiple accept="image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf" className="sr-only" onChange={(event) => { addPrescriptionFiles(event.target.files); event.target.value = ''; }} />
                </label>
                {uploading && <p role="status" className="mt-3 text-xs font-semibold text-blue-700">Adding document…</p>}
                {uploadError && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{uploadError}</p>}
                {prescriptionDocuments.map((document) => (
                  <div key={document.id} className="mt-3 rounded-xl border border-gray-200 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0"><p className="truncate text-xs font-bold text-gray-800">{document.name}</p><p className="text-[10px] text-gray-500">{(document.size / (1024 * 1024)).toFixed(2)} MB · Upload complete</p></div>
                      <button type="button" onClick={() => { URL.revokeObjectURL(document.url); setPrescriptionDocuments((current) => current.filter((file) => file.id !== document.id)); }} className="text-xs font-bold text-red-600 hover:underline">Remove</button>
                    </div>
                    {document.type === 'application/pdf' ? <iframe title={`Preview ${document.name}`} src={document.url} className="mt-3 h-44 w-full rounded-lg border border-gray-100" /> : <img src={document.url} alt={`Preview of ${document.name}`} className="mt-3 max-h-48 max-w-full rounded-lg border border-gray-100 object-contain" />}
                    <fieldset className="mt-3"><legend className="text-[11px] font-bold text-gray-700">Associate this document with</legend><div className="mt-2 space-y-2">{prescriptionItems.map((item) => <label key={item.id} className="flex items-start gap-2 text-xs text-gray-700"><input type="checkbox" checked={document.associatedProductIds.includes(item.id)} onChange={(event) => setPrescriptionDocuments((current) => current.map((file) => file.id !== document.id ? file : { ...file, associatedProductIds: event.target.checked ? [...file.associatedProductIds, item.id] : file.associatedProductIds.filter((id) => id !== item.id) }))} className="mt-0.5 accent-[#1A56DB]" /><span>{item.name} <span className="text-gray-400">· {item.vendorName}</span></span></label>)}</div></fieldset>
                  </div>
                ))}
                {prescriptionDocuments.length > 0 && <label className="mt-3 block text-xs font-semibold text-gray-700">Optional note for the pharmacy<textarea value={prescriptionNotes} onChange={(event) => setPrescriptionNotes(event.target.value)} rows="2" maxLength="500" className="mt-1.5 w-full rounded-xl border border-gray-200 p-3 text-sm" placeholder="Add a note about this document" /></label>}
                <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-900">Prescription orders remain unpaid until authorised pharmacy staff review and approve every included medicine. Each medicine must be associated with at least one document.</p>
                <p className="mt-2 text-[10px] text-gray-400">Demo privacy: document files stay in this browser session and are never written to localStorage.</p>
              </section>
            )}
          </div>

          {/* ─── Right Column: Invoice & Contact, Promo Code, Totals, Proceed to Pay ─── */}
          <div className="lg:col-span-5 space-y-5">
            {/* Invoice and Contact Info Card */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm sm:text-base font-extrabold text-gray-900 font-[var(--font-heading)]">
                  Invoice &amp; Contact Info
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingContact((prev) => !prev)}
                  className="text-xs font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  {editingContact ? 'Save' : 'Edit'}
                </button>
              </div>

              {editingContact ? (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="chk-inv-name" className="block text-[11px] font-semibold text-gray-600 mb-1">
                      Billing / Invoice Name
                    </label>
                    <input
                      id="chk-inv-name"
                      type="text"
                      value={contactInfo.name}
                      onChange={(e) => setContactInfo((p) => ({ ...p, name: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-inv-phone" className="block text-[11px] font-semibold text-gray-600 mb-1">
                      Contact Number
                    </label>
                    <input
                      id="chk-inv-phone"
                      type="tel"
                      value={contactInfo.phone}
                      onChange={(e) => setContactInfo((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-inv-email" className="block text-[11px] font-semibold text-gray-600 mb-1">
                      Invoice Email
                    </label>
                    <input
                      id="chk-inv-email"
                      type="email"
                      value={contactInfo.email}
                      onChange={(e) => setContactInfo((p) => ({ ...p, email: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5 text-xs text-gray-600">
                  <p className="font-bold text-gray-900 text-sm">{contactInfo.name}</p>
                  <p>{contactInfo.phone}</p>
                  <p>{contactInfo.email}</p>
                </div>
              )}
            </section>

            {/* Apply Promo Code + Receipt-Style Order Summary Card */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
              {/* Coupon Card Matching Reference */}
              <div className="relative rounded-2xl border-2 border-dashed border-blue-300 bg-gradient-to-br from-blue-50/80 via-sky-50/40 to-white p-4 sm:p-5">
                {/* Scissors icon on top-right dashed border */}
                <span
                  aria-hidden="true"
                  className="absolute -top-3.5 right-4 bg-white px-1.5 text-[var(--color-primary)]"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <circle cx="6" cy="6" r="3" strokeWidth={2} />
                    <circle cx="6" cy="18" r="3" strokeWidth={2} />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 4L8.12 15.88M14.47 14.48L20 20M8.12 8.12L12 12" />
                  </svg>
                </span>

                {/* Tag Icon + Title + Subtitle */}
                <div className="flex items-center gap-3 mb-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[var(--color-primary)] text-white flex items-center justify-center shadow-xs -rotate-12 flex-shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-sm sm:text-base font-extrabold text-gray-900 font-[var(--font-heading)] leading-tight">
                        Apply Promo Code
                      </h2>
                      <Link to="/offers" className="text-[11px] font-bold text-[var(--color-primary)] hover:underline">
                        View Offers →
                      </Link>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      One promo code per order · excludes deposits
                    </p>
                  </div>
                </div>

                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      if (promoError) setPromoError('');
                    }}
                    placeholder="ENTER CODE (E.G. HEALTH15)"
                    aria-label="Promo code"
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-blue-200/80 bg-white text-xs text-gray-900 placeholder:text-gray-400 focus:border-[var(--color-primary)] focus:outline-none uppercase"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer flex-shrink-0"
                  >
                    Apply
                  </button>
                </form>

                {promoError && (
                  <p className="text-[11px] text-red-600 font-medium mt-2" role="alert">
                    {promoError}
                  </p>
                )}

                {appliedPromo && promoEvaluation && !promoEvaluation.valid && (
                  <div className="mt-2.5 flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs text-amber-900" role="alert">
                    <span>{promoEvaluation.error}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setPromoInput('');
                      }}
                      className="font-bold text-amber-800 hover:underline cursor-pointer ml-2 shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {activePromoResult && (
                  <div className="mt-2.5 flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs text-emerald-800">
                    <span>
                      <strong>{activePromoResult.promo.code}</strong> applied ({activePromoResult.promo.label})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setPromoInput('');
                      }}
                      className="font-bold text-emerald-700 hover:underline cursor-pointer ml-2"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Printed Receipt / Bill Breakdown */}
              <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50/60 p-4 sm:p-5 relative overflow-hidden">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">
                  <span>Sanjeevani Pharmacy Bill</span>
                  <span>NPR / Tax Incl.</span>
                </div>

                <div className="space-y-2.5 text-xs sm:text-sm">
                  <div className="flex items-center justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-semibold font-mono tabular-nums text-gray-900">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  {discountAmount > 0 && activePromoResult && (
                    <div className="flex items-center justify-between text-emerald-600">
                      <span>Promo Discount ({activePromoResult.promo.code})</span>
                      <span className="font-bold font-mono tabular-nums">
                        − {formatPrice(discountAmount)}
                      </span>
                    </div>
                  )}

                  {activePromoResult?.deliveryWaiver > 0 && (
                    <div className="flex items-center justify-between text-emerald-600">
                      <span>Free Delivery ({activePromoResult.promo.code})</span>
                      <span className="font-bold font-mono tabular-nums">
                        − {formatPrice(activePromoResult.deliveryWaiver)}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-gray-600">
                    <span>Delivery Fee (Standard)</span>
                    <span className="font-semibold font-mono tabular-nums text-gray-900">
                      {deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}
                    </span>
                  </div>
                </div>

                {/* Perforated Receipt Cut Line with Side Notches */}
                <div className="relative my-4 flex items-center" aria-hidden="true">
                  <span className="-ml-7 w-4 h-4 rounded-full bg-white border border-gray-200 flex-shrink-0" />
                  <div className="w-full border-t-2 border-dashed border-gray-300" />
                  <span className="-mr-7 w-4 h-4 rounded-full bg-white border border-gray-200 flex-shrink-0" />
                </div>

                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-base font-extrabold text-gray-900 font-[var(--font-heading)]">
                      Total
                    </span>
                    <p className="text-[11px] text-gray-500">All taxes included</p>
                  </div>
                  <span className="text-xl sm:text-2xl font-black font-mono tabular-nums text-gray-900">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              {/* Proceed to Pay */}
              {checkoutNotice && (
                <div role="status" aria-live="polite" className="mt-4 rounded-xl border border-blue-100 bg-blue-50 px-3.5 py-3 text-xs leading-5 text-blue-900">
                  <p>{checkoutNotice}</p>
                  <div className="mt-2 flex flex-wrap gap-3 font-bold"><Link to="/account/orders" className="text-[#1A56DB] hover:underline">View orders</Link>{prescriptionGroups.length > 0 && <Link to="/account/prescriptions" className="text-[#1A56DB] hover:underline">Track prescriptions</Link>}</div>
                </div>
              )}
              <button
                type="button"
                onClick={handlePlaceOrderGroups}
                disabled={prescriptionItems.length > 0 && !prescriptionItemsReady}
                className="w-full mt-5 py-3.5 px-6 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] disabled:cursor-not-allowed disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-sm transition-colors flex items-center justify-center cursor-pointer"
              >
                Proceed with Checkout
              </button>
              <p className="mt-2 text-center text-[10px] leading-4 text-gray-500">Prescription medicines are reviewed by the supplying pharmacy before payment becomes available.</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
