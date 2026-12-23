/*
 * AccountContext.jsx — Customer Account State (Profile, Addresses, Orders, Rentals,
 * Wishlist, Subscription, Notifications, Security) persisted in localStorage.
 */
import { useState, useEffect, useCallback } from 'react';
import { AccountContext } from './accountStore.js';
import { useAuth } from './authStore.js';
import { findDemoVendor } from '../data/prescriptionVendors.js';
import { canCancelOrder, updateOrderItemReview, updateOrderItemVendorReply } from '../utils/orderFlow.js';
import { readConfiguredCommissionRate } from '../utils/commerceRules.js';
import { awardReviewPoints } from '../utils/rewardsStore.js';

const ACCOUNT_STORAGE_KEY = 'sanjeevani_account_v1';
const DEMO_VERIFICATION_MIGRATION_KEY = 'sanjeevani_demo_verification_v1';
const DEMO_ORDER_DELIVERED_MIGRATION_KEY = 'sanjeevani_demo_order_delivered_v1';
const DEMO_ORDER_SHIPPED_MIGRATION_KEY = 'sanjeevani_demo_order_shipped_v1';
const DEMO_ORDER_SHIPPED_ID = 'ORD-2026-8390';

const DEFAULT_ACCOUNT_DATA = {
  profile: {
    fullName: 'Ajeet Thapa',
    email: 'ajeet.thapa@email.com',
    phone: '+977 9841234567',
    dob: '15 Apr 1998',
    gender: 'Male',
    emailVerified: true,
    phoneVerified: false,
    avatar: { type: 'preset', id: 'avatar-1', url: '' },
  },
  addresses: [
    {
      id: 'addr-1',
      label: 'Home',
      recipientName: 'Ajeet Thapa',
      phone: '+977 9841234567',
      city: 'Kathmandu',
      street: 'New Baneshwor, Ward 10, Near Everest Bank',
      note: 'Call upon arrival',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Office',
      recipientName: 'Ajeet Thapa',
      phone: '+977 9841234567',
      city: 'Lalitpur',
      street: 'Pulchowk, Ward 3, Opposite Labim Mall',
      note: 'Leave at reception desk',
      isDefault: false,
    },
  ],
  orders: [
    {
      id: 'ORD-2026-8412',
      date: 'Dec 06, 2026',
      status: 'Delivered',
      paymentMethod: 'Khalti Digital Wallet',
      transactionId: 'KH-9928410',
      subtotal: 1090,
      deliveryFee: 150,
      discount: 0,
      total: 1240,
      deliveryAddress: 'New Baneshwor, Ward 10, Kathmandu',
      recipientName: 'Ajeet Thapa',
      deliveryPhone: '+977 9841234567',
      deliveryInstructions: 'Call upon arrival',
      billingName: 'Ajeet Thapa',
      billingPhone: '+977 9841234567',
      billingAddress: 'New Baneshwor, Ward 10, Kathmandu',
      expectedDeliveryDate: null,
      actualDeliveryDate: 'Dec 07, 2026 · 11:00 AM',
      trackingNumber: null,
      deliveryPartner: null,
      paymentStatus: 'Paid',
      paymentDate: 'Dec 06, 2026 · 10:14 AM',
      timeline: [
        { key: 'placed', date: 'Dec 06, 2026', time: '10:12 AM', description: 'Your order was placed successfully.' },
        { key: 'confirmed', date: 'Dec 06, 2026', time: '10:14 AM', description: 'Payment was confirmed and the order was accepted.' },
        { key: 'processing', date: 'Dec 06, 2026', time: '11:05 AM', description: 'The items were prepared for dispatch.' },
        { key: 'packed', date: 'Dec 06, 2026', time: '02:20 PM', description: 'The items were packed for delivery.' },
        { key: 'shipped', date: 'Dec 07, 2026', time: '08:30 AM', description: 'The order was handed over for delivery.' },
        { key: 'out-for-delivery', date: 'Dec 07, 2026', time: '10:10 AM', description: 'The order was out for delivery.' },
        { key: 'delivered', date: 'Dec 07, 2026', time: '11:00 AM', description: 'The order was delivered to the recipient.' },
      ],
      items: [
        {
          id: 'nutri-1',
          name: 'Centrum Adult Daily Multivitamin with Zinc & Vitamin D3',
          qty: 1,
          price: 720,
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80',
        },
        {
          id: 'med-3',
          name: 'Himalaya Liv.52 DS Liver Care Tablets',
          qty: 1,
          price: 370,
          image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=300&auto=format&fit=crop&q=80',
          status: 'Processing',
          expectedDeliveryDate: 'Dec 12, 2026',
          timeline: [
            { key: 'placed', date: 'Dec 06, 2026', time: '10:12 AM', description: 'Your order was placed successfully.' },
            { key: 'confirmed', date: 'Dec 06, 2026', time: '10:14 AM', description: 'Payment was confirmed and the order was accepted.' },
            { key: 'processing', date: 'Dec 06, 2026', time: '11:05 AM', description: 'The vendor is preparing your order.' },
          ],
        },
      ],
    },
    {
      id: DEMO_ORDER_SHIPPED_ID,
      date: 'Dec 07, 2026',
      status: 'In Transit',
      paymentMethod: 'Khalti Digital Wallet',
      transactionId: 'KH-9927104',
      subtotal: 680,
      deliveryFee: 150,
      discount: 0,
      total: 830,
      deliveryAddress: 'New Baneshwor, Ward 10, Kathmandu',
      recipientName: 'Ajeet Thapa',
      deliveryPhone: '+977 9841234567',
      deliveryInstructions: 'Call upon arrival',
      billingName: 'Ajeet Thapa',
      billingPhone: '+977 9841234567',
      billingAddress: 'New Baneshwor, Ward 10, Kathmandu',
      expectedDeliveryDate: 'Dec 12, 2026',
      actualDeliveryDate: null,
      trackingNumber: null,
      deliveryPartner: null,
      paymentStatus: 'Paid',
      paymentDate: 'Dec 07, 2026 · 09:42 AM',
      timeline: [
        { key: 'placed', date: 'Dec 07, 2026', time: '09:40 AM', description: 'Your order was placed successfully.' },
        { key: 'confirmed', date: 'Dec 07, 2026', time: '09:42 AM', description: 'Payment was confirmed and the order was accepted.' },
        { key: 'processing', date: 'Dec 07, 2026', time: '11:15 AM', description: 'The vendor is preparing your order.' },
        { key: 'packed', date: 'Dec 07, 2026', time: '02:20 PM', description: 'The order was packed and prepared for dispatch.' },
        { key: 'shipped', date: 'Dec 08, 2026', time: '08:30 AM', description: 'The order was handed over for delivery.' },
      ],
      items: [
        {
          id: 'med-2',
          name: 'Cetaphil Gentle Skin Hydrating Cleanser',
          qty: 1,
          price: 680,
          image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=300&auto=format&fit=crop&q=80',
        },
      ],
    },
    {
      id: 'ORD-2026-8105',
      date: 'Nov 22, 2026',
      status: 'Delivered',
      paymentMethod: 'Khalti Digital Wallet',
      transactionId: 'KH-9844120',
      subtotal: 1950,
      deliveryFee: 150,
      discount: 0,
      total: 2100,
      deliveryAddress: 'Pulchowk, Ward 3, Lalitpur',
      recipientName: 'Ajeet Thapa',
      deliveryPhone: '+977 9841234567',
      deliveryInstructions: 'Leave at reception desk',
      billingName: 'Ajeet Thapa',
      billingPhone: '+977 9841234567',
      billingAddress: 'Pulchowk, Ward 3, Lalitpur',
      expectedDeliveryDate: null,
      actualDeliveryDate: 'Nov 23, 2026 · 03:15 PM',
      trackingNumber: null,
      deliveryPartner: null,
      paymentStatus: 'Paid',
      paymentDate: 'Nov 22, 2026 · 02:27 PM',
      timeline: [
        { key: 'placed', date: 'Nov 22, 2026', time: '02:25 PM', description: 'Your order was placed successfully.' },
        { key: 'confirmed', date: 'Nov 22, 2026', time: '02:27 PM', description: 'Payment was confirmed and the order was accepted.' },
        { key: 'processing', date: 'Nov 22, 2026', time: '03:10 PM', description: 'The items were prepared for dispatch.' },
        { key: 'packed', date: 'Nov 22, 2026', time: '05:05 PM', description: 'The items were packed for delivery.' },
        { key: 'shipped', date: 'Nov 23, 2026', time: '09:00 AM', description: 'The order was handed over for delivery.' },
        { key: 'out-for-delivery', date: 'Nov 23, 2026', time: '01:30 PM', description: 'The order was out for delivery.' },
        { key: 'delivered', date: 'Nov 23, 2026', time: '03:15 PM', description: 'The order was delivered to the recipient.' },
      ],
      items: [
        {
          id: 'deal-1',
          name: 'Accu-Chek Active Blood Glucose Monitor Kit',
          qty: 1,
          price: 1950,
          image: 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?w=300&auto=format&fit=crop&q=80',
          review: null,
        },
      ],
    },
  ],
  rentals: [
    {
      id: 'RNT-2026-412',
      equipmentId: 'eq-2',
      equipmentName: '5L Medical Oxygen Concentrator (Low-Noise)',
      vendor: 'MedCare Rentals Kathmandu',
      vendorEmail: 'rentals@medcare.example',
      startDate: 'Dec 10, 2026',
      endDate: 'Dec 20, 2026',
      durationDays: 10,
      ratePerDay: 450,
      weeklyRate: 2700,
      monthlyRate: 9500,
      rentalCost: 4500,
      refundableDeposit: 5000,
      depositStatus: 'Held (100% Refundable)',
      paymentMethod: 'Khalti Digital Wallet',
      paymentStatus: 'Paid',
      status: 'Active',
      returnTracking: 'Expected return by Dec 20, 2026',
      deliveryOption: 'Delivery',
      deliveryAddress: 'New Baneshwor, Ward 10, Kathmandu',
      image: 'https://images.unsplash.com/photo-1584362917165-526a968579e8?w=300&auto=format&fit=crop&q=80',
      timeline: [
        { label: 'Booking confirmed', date: 'Dec 09, 2026' },
        { label: 'Equipment delivered', date: 'Dec 10, 2026' },
        { label: 'Rental active', date: 'Dec 10, 2026' },
      ],
    },
    {
      id: 'RNT-2026-388',
      equipmentId: 'eq-1',
      equipmentName: 'Foldable Lightweight Aluminum Wheelchair',
      vendor: 'Lalitpur Mobility Aid Center',
      vendorEmail: 'rentals@mobilitycare.example',
      startDate: 'Nov 05, 2026',
      endDate: 'Nov 15, 2026',
      durationDays: 10,
      ratePerDay: 220,
      rentalCost: 2200,
      refundableDeposit: 3000,
      depositStatus: 'Refunded via Khalti',
      paymentMethod: 'Khalti Digital Wallet',
      paymentStatus: 'Paid',
      status: 'Completed',
      actualReturnDate: 'Nov 15, 2026',
      returnTracking: 'Picked up and inspected on Nov 15, 2026',
      image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=300&auto=format&fit=crop&q=80',
      timeline: [
        { label: 'Booking confirmed', date: 'Nov 04, 2026' },
        { label: 'Equipment delivered', date: 'Nov 05, 2026' },
        { label: 'Return requested', date: 'Nov 14, 2026' },
        { label: 'Equipment returned', date: 'Nov 15, 2026' },
        { label: 'Deposit refunded via Khalti', date: 'Nov 16, 2026' },
      ],
    },
  ],
  wishlist: [
    {
      id: 'nutri-2',
      name: 'Organic India Immunity Turmeric & Curcumin Formula',
      brand: 'Organic India',
      price: 495,
      mrp: 550,
      unit: 'Bottle of 60 vegicaps',
      image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&auto=format&fit=crop&q=80',
    },
    {
      id: 'deal-2',
      name: 'Omron Digital Blood Pressure Monitor HEM-7120',
      brand: 'Omron',
      price: 3200,
      mrp: 4000,
      unit: '1 Monitor with Arm Cuff',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=300&auto=format&fit=crop&q=80',
    },
  ],
  subscription: {
    planName: 'Sanjeevani Plus Care',
    status: 'Active',
    billingCycle: 'Annual',
    priceNpr: 999,
    renewalDate: 'Nov 14, 2027',
    paymentMethod: 'Khalti Auto-Pay',
    benefits: [
      'Free express delivery on orders above Rs. 500',
      '5% extra cashback via Khalti on OTC medicines',
      'Priority verification on equipment rental deposits',
    ],
  },
  notifications: {
    orderUpdates: true,
    rentalReminders: true,
    refillAlerts: true,
    promoOffers: false,
    smsAlerts: true,
    emailDigest: true,
  },
};

const DEFAULT_ORDERS_BY_ID = new Map(DEFAULT_ACCOUNT_DATA.orders.map((order) => [order.id, order]));

function hydrateSeededOrders(orders = []) {
  return orders.map((order) => {
    const defaults = DEFAULT_ORDERS_BY_ID.get(order.id);
    if (!defaults) {
      const commissionRate = order.commissionRate ?? 10;
      return {
        ...order,
        commissionRate,
        items: (order.items || []).map((item) => ({ ...item, commissionRate: item.commissionRate ?? commissionRate })),
      };
    }

    return {
      ...defaults,
      ...order,
      commissionRate: order.commissionRate ?? defaults.commissionRate ?? 10,
      discount: order.discount ?? defaults.discount,
      recipientName: order.recipientName ?? defaults.recipientName,
      deliveryPhone: order.deliveryPhone ?? defaults.deliveryPhone,
      deliveryInstructions: order.deliveryInstructions ?? defaults.deliveryInstructions,
      billingName: order.billingName ?? defaults.billingName,
      billingPhone: order.billingPhone ?? defaults.billingPhone,
      billingAddress: order.billingAddress ?? defaults.billingAddress,
      expectedDeliveryDate: order.expectedDeliveryDate ?? defaults.expectedDeliveryDate,
      actualDeliveryDate: order.actualDeliveryDate ?? defaults.actualDeliveryDate,
      trackingNumber: order.trackingNumber ?? defaults.trackingNumber,
      deliveryPartner: order.deliveryPartner ?? defaults.deliveryPartner,
      paymentStatus: order.paymentStatus ?? defaults.paymentStatus,
      paymentDate: order.paymentDate ?? defaults.paymentDate,
      timeline: order.timeline?.length ? order.timeline : defaults.timeline,
      items: order.items?.length
        ? order.items.map((item) => {
            const defaultItem = defaults.items.find((seededItem) => seededItem.id === item.id);
            if (!defaultItem) return { ...item, commissionRate: item.commissionRate ?? order.commissionRate ?? 10 };
            return {
              ...defaultItem,
              ...item,
              commissionRate: item.commissionRate ?? defaultItem.commissionRate ?? order.commissionRate ?? defaults.commissionRate ?? 10,
              status: item.status ?? defaultItem.status,
              timeline: item.timeline?.length ? item.timeline : defaultItem.timeline,
            };
          })
        : defaults.items,
    };
  });
}

export function AccountProvider({ children }) {
  const { user, login, logout } = useAuth();

  const [account, setAccount] = useState(() => {
    try {
      const saved = localStorage.getItem(ACCOUNT_STORAGE_KEY);
      if (saved) {
        let savedAccount = JSON.parse(saved);
        savedAccount = {
          ...savedAccount,
          orders: hydrateSeededOrders(savedAccount.orders),
          rentals: Array.isArray(savedAccount.rentals)
            ? savedAccount.rentals
            : DEFAULT_ACCOUNT_DATA.rentals,
        };
        const savedProfile = savedAccount.profile;
        const isSeededAjeetProfile =
          savedProfile?.fullName === 'Ajeet Thapa' &&
          savedProfile?.email === 'ajeet.thapa@email.com' &&
          savedProfile?.phone === '+977 9841234567';

        if (
          isSeededAjeetProfile &&
          localStorage.getItem(DEMO_VERIFICATION_MIGRATION_KEY) !== 'complete'
        ) {
          try {
            localStorage.setItem(DEMO_VERIFICATION_MIGRATION_KEY, 'complete');
          } catch (error) {
            console.warn('Could not save the demo verification migration marker.', error);
          }
          if (savedProfile.phoneVerified) {
            savedAccount = {
              ...savedAccount,
              profile: { ...savedProfile, phoneVerified: false },
            };
          }
        }

        if (localStorage.getItem(DEMO_ORDER_DELIVERED_MIGRATION_KEY) !== 'complete') {
          const seededInTransitOrder = savedAccount.orders?.some(
            (order) => order.id === 'ORD-2026-8412' && order.status === 'In Transit'
          );
          if (seededInTransitOrder) {
            savedAccount = {
              ...savedAccount,
              orders: savedAccount.orders.map((order) =>
                order.id === 'ORD-2026-8412' && order.status === 'In Transit'
                  ? { ...order, status: 'Delivered' }
                  : order
              ),
            };
          }
          try {
            localStorage.setItem(DEMO_ORDER_DELIVERED_MIGRATION_KEY, 'complete');
          } catch (error) {
            console.warn('Could not save the demo order migration marker.', error);
          }
        }

        if (localStorage.getItem(DEMO_ORDER_SHIPPED_MIGRATION_KEY) !== 'complete') {
          const shippedOrderDefaults = DEFAULT_ORDERS_BY_ID.get(DEMO_ORDER_SHIPPED_ID);
          const seededProcessingOrder = savedAccount.orders?.some(
            (order) => order.id === DEMO_ORDER_SHIPPED_ID && order.status === 'Processing'
          );
          if (shippedOrderDefaults && seededProcessingOrder) {
            savedAccount = {
              ...savedAccount,
              orders: savedAccount.orders.map((order) => {
                if (order.id !== DEMO_ORDER_SHIPPED_ID || order.status !== 'Processing') return order;

                const timeline = order.timeline || [];
                const shippedEvents = shippedOrderDefaults.timeline.filter(
                  (event) => event.key === 'packed' || event.key === 'shipped'
                );
                return {
                  ...order,
                  status: 'In Transit',
                  timeline: [
                    ...timeline,
                    ...shippedEvents.filter((event) => !timeline.some((existing) => existing.key === event.key)),
                  ],
                };
              }),
            };
          }
          try {
            localStorage.setItem(DEMO_ORDER_SHIPPED_MIGRATION_KEY, 'complete');
          } catch (error) {
            console.warn('Could not save the shipped demo order migration marker.', error);
          }
        }

        return savedAccount;
      }
    } catch {
      // Ignore storage parse error
    }
    return { ...DEFAULT_ACCOUNT_DATA, orders: hydrateSeededOrders(DEFAULT_ACCOUNT_DATA.orders) };
  });

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(account));
    } catch {
      // Ignore storage write error
    }
  }, [account]);

  const updateProfile = useCallback(
    (updates) => {
      setAccount((prev) => {
        const nextProfile = {
          ...prev.profile,
          ...updates,
          emailVerified:
            updates.email && updates.email !== prev.profile.email ? false : prev.profile.emailVerified,
          phoneVerified:
            updates.phone && updates.phone !== prev.profile.phone ? false : prev.profile.phoneVerified,
        };
        return { ...prev, profile: nextProfile };
      });
      if (user && updates.fullName) {
        login({ ...user, name: updates.fullName, identifier: updates.email || user.identifier });
      }
    },
    [user, login]
  );

  const verifyContact = useCallback((field) => {
    setAccount((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...(field === 'email' ? { emailVerified: true } : { phoneVerified: true }),
      },
    }));
  }, []);

  const addAddress = useCallback((addr) => {
    const newId = `addr-${Date.now()}`;
    setAccount((prev) => {
      const base = addr.isDefault
        ? prev.addresses.map((a) => ({ ...a, isDefault: false }))
        : prev.addresses;
      const shouldDefault = addr.isDefault || base.length === 0;
      return {
        ...prev,
        addresses: [...base, { ...addr, id: newId, isDefault: shouldDefault }],
      };
    });
  }, []);

  const updateAddress = useCallback((id, updates) => {
    setAccount((prev) => {
      const mapped = prev.addresses.map((a) => {
        if (a.id === id) return { ...a, ...updates };
        return updates.isDefault ? { ...a, isDefault: false } : a;
      });
      return { ...prev, addresses: mapped };
    });
  }, []);

  const deleteAddress = useCallback((id) => {
    setAccount((prev) => {
      const remaining = prev.addresses.filter((a) => a.id !== id);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return { ...prev, addresses: remaining };
    });
  }, []);

  const setDefaultAddress = useCallback((id) => {
    setAccount((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
    }));
  }, []);

  const createOrder = useCallback((order) => {
    const commissionRate = readConfiguredCommissionRate();
    const createdOrder = {
      ...order,
      commissionRate,
      items: (order.items || []).map((item) => ({ ...item, commissionRate: item.commissionRate ?? commissionRate })),
    };
    setAccount((previous) => ({ ...previous, orders: [createdOrder, ...previous.orders] }));
    return createdOrder;
  }, []);

  const updateOrder = useCallback((orderId, updates) => {
    setAccount((previous) => ({
      ...previous,
      orders: previous.orders.map((order) => order.id === orderId ? { ...order, ...updates } : order),
    }));
  }, []);

  const removeOrderItem = useCallback((orderId, itemId) => {
    setAccount((previous) => ({
      ...previous,
      orders: previous.orders.map((order) => {
        if (order.id !== orderId || order.paymentStatus === 'Paid') return order;
        const items = order.items.filter((item) => item.id !== itemId);
        const subtotal = items.reduce((total, item) => total + Number(item.price || 0) * Number(item.qty || 1), 0);
        const deliveryFee = items.length ? (subtotal >= 1000 ? 0 : 150) : 0;
        return {
          ...order,
          items,
          subtotal,
          deliveryFee,
          total: subtotal + deliveryFee,
          status: items.length ? order.status : 'Cancelled',
          paymentStatus: items.length ? order.paymentStatus : 'Cancelled',
        };
      }),
    }));
  }, []);

  const cancelOrder = useCallback((orderId, reason, itemId) => {
    setAccount((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) => {
        if (ord.id !== orderId) return ord;

        if (itemId) {
          return {
            ...ord,
            items: ord.items.map((item) => {
              if (item.id !== itemId || !canCancelOrder(ord, item)) return item;
              const cancelledAt = new Date();
              const paymentPaid = ord.paymentStatus === 'Paid';
              return {
                ...item,
                status: 'Cancelled',
                cancelledFromStatus: item.status || ord.status,
                cancelReason: reason,
                cancelledAt: cancelledAt.toISOString(),
                refundAmount: paymentPaid ? item.price * item.qty : 0,
                refundStatus: paymentPaid ? 'Pending review' : 'Not applicable',
              };
            }),
          };
        }

        if (!canCancelOrder(ord)) return ord;
        return {
          ...ord,
          status: 'Cancelled',
          cancelledFromStatus: ord.status,
          cancelReason: reason,
          cancelledAt: new Date().toISOString(),
          refundAmount: ord.paymentStatus === 'Paid' ? ord.total : 0,
          refundStatus: ord.paymentStatus === 'Paid' ? 'Pending review' : 'Not applicable',
        };
      }),
    }));
  }, []);

  const submitProductReview = useCallback((orderId, itemId, rating, comment, images = []) => {
    if (user?.role !== 'customer') return false;
    const existingReview = account.orders
      .find((order) => order.id === orderId)?.items?.find((item) => item.id === itemId)?.review;
    const review = { rating, comment, images, date: new Date().toISOString() };
    const result = updateOrderItemReview(account.orders, orderId, itemId, review);
    if (!result.updated) return false;
    setAccount((prev) => ({
      ...prev,
      orders: updateOrderItemReview(prev.orders, orderId, itemId, review).orders,
    }));
    if (!existingReview) awardReviewPoints(user.identifier, `product:${orderId}:${itemId}`);
    return true;
  }, [account.orders, user]);

  const replyToProductReview = useCallback((orderId, itemId, vendorId, reply) => {
    const authenticatedVendor = user?.role === 'vendor' ? findDemoVendor(user.identifier) : null;
    if (!authenticatedVendor || authenticatedVendor.id !== vendorId) return false;
    const result = updateOrderItemVendorReply(account.orders, orderId, itemId, vendorId, reply);
    if (!result.updated) return false;
    setAccount((prev) => ({
      ...prev,
      orders: updateOrderItemVendorReply(prev.orders, orderId, itemId, vendorId, reply).orders,
    }));
    return true;
  }, [account.orders, user]);

  const createRental = useCallback((rental) => {
    const id = `RNT-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;
    const createdRental = {
      ...rental,
      id,
      status: 'Confirmed',
      paymentStatus: 'Paid',
      paymentMethod: 'Khalti Digital Wallet',
      depositStatus: 'Held (100% Refundable)',
      timeline: [
        { label: 'Booking requested', date: new Date().toISOString() },
        { label: 'Payment confirmed via Khalti', date: new Date().toISOString() },
        { label: 'Booking confirmed', date: new Date().toISOString() },
      ],
    };
    setAccount((previous) => ({
      ...previous,
      rentals: [createdRental, ...(previous.rentals || [])],
    }));
    return createdRental;
  }, []);

  const updateRental = useCallback((rentalId, updates) => {
    setAccount((previous) => ({
      ...previous,
      rentals: (previous.rentals || []).map((rental) =>
        rental.id === rentalId ? { ...rental, ...updates } : rental
      ),
    }));
  }, []);

  const submitRentalReview = useCallback((rentalId, rating, comment) => {
    if (user?.role !== 'customer') return false;
    const rental = (account.rentals || []).find((item) => item.id === rentalId);
    if (!rental || !['Completed', 'Returned'].includes(rental.status) || rental.review) return false;
    setAccount((previous) => ({
      ...previous,
      rentals: (previous.rentals || []).map((rental) =>
        rental.id === rentalId && ['Completed', 'Returned'].includes(rental.status) && !rental.review
          ? { ...rental, review: { rating, comment, date: new Date().toISOString() } }
          : rental
      ),
    }));
    awardReviewPoints(user.identifier, `rental:${rentalId}`);
    return true;
  }, [account.rentals, user]);

  const toggleWishlist = useCallback((product) => {
    setAccount((prev) => {
      const exists = prev.wishlist.some((w) => w.id === product.id);
      return {
        ...prev,
        wishlist: exists
          ? prev.wishlist.filter((w) => w.id !== product.id)
          : [product, ...prev.wishlist],
      };
    });
  }, []);

  const removeFromWishlist = useCallback((productId) => {
    setAccount((prev) => ({
      ...prev,
      wishlist: prev.wishlist.filter((w) => w.id !== productId),
    }));
  }, []);

  const updateSubscriptionStatus = useCallback((nextStatus) => {
    setAccount((prev) => ({
      ...prev,
      subscription: { ...prev.subscription, status: nextStatus },
    }));
  }, []);

  const updateNotifications = useCallback((key, value) => {
    setAccount((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, [key]: value },
    }));
  }, []);

  const requestAccountDeletion = useCallback(() => {
    try {
      localStorage.removeItem(ACCOUNT_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    setAccount(DEFAULT_ACCOUNT_DATA);
    logout();
  }, [logout]);

  return (
    <AccountContext.Provider
      value={{
        account,
        updateProfile,
        verifyContact,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        createOrder,
        updateOrder,
        removeOrderItem,
        cancelOrder,
        submitProductReview,
        replyToProductReview,
        createRental,
        updateRental,
        submitRentalReview,
        toggleWishlist,
        removeFromWishlist,
        updateSubscriptionStatus,
        updateNotifications,
        requestAccountDeletion,
      }}
    >
      {children}
    </AccountContext.Provider>
  );
}
