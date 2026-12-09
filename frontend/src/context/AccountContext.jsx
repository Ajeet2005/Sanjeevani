/*
 * AccountContext.jsx — Customer Account State (Profile, Addresses, Orders, Rentals,
 * Wishlist, Subscription, Notifications, Security) persisted in localStorage.
 */
import { useState, useEffect, useCallback } from 'react';
import { AccountContext } from './accountStore.js';
import { useAuth } from './authStore.js';

const ACCOUNT_STORAGE_KEY = 'sanjeevani_account_v1';
const DEMO_VERIFICATION_MIGRATION_KEY = 'sanjeevani_demo_verification_v1';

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
      status: 'In Transit',
      paymentMethod: 'Khalti Digital Wallet',
      transactionId: 'KH-9928410',
      subtotal: 1090,
      deliveryFee: 150,
      total: 1240,
      deliveryAddress: 'New Baneshwor, Ward 10, Kathmandu',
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
        },
      ],
    },
    {
      id: 'ORD-2026-8390',
      date: 'Dec 07, 2026',
      status: 'Processing',
      paymentMethod: 'Khalti Digital Wallet',
      transactionId: 'KH-9927104',
      subtotal: 680,
      deliveryFee: 150,
      total: 830,
      deliveryAddress: 'New Baneshwor, Ward 10, Kathmandu',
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
      total: 2100,
      deliveryAddress: 'Pulchowk, Ward 3, Lalitpur',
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
      equipmentName: '5L Medical Oxygen Concentrator (Low-Noise)',
      vendor: 'MedCare Rentals Kathmandu',
      startDate: 'Dec 02, 2026',
      endDate: 'Dec 12, 2026',
      durationDays: 10,
      ratePerDay: 450,
      rentalCost: 4500,
      refundableDeposit: 5000,
      depositStatus: 'Held (100% Refundable)',
      paymentMethod: 'Khalti Digital Wallet',
      status: 'Active',
      returnTracking: 'Scheduled pickup on Dec 12, 2026 (10:00 AM – 2:00 PM)',
      image: 'https://images.unsplash.com/photo-1584362917165-526a968579e8?w=300&auto=format&fit=crop&q=80',
    },
    {
      id: 'RNT-2026-388',
      equipmentName: 'Foldable Lightweight Aluminum Wheelchair',
      vendor: 'Lalitpur Mobility Aid Center',
      startDate: 'Nov 05, 2026',
      endDate: 'Nov 15, 2026',
      durationDays: 10,
      ratePerDay: 220,
      rentalCost: 2200,
      refundableDeposit: 3000,
      depositStatus: 'Refunded via Khalti',
      paymentMethod: 'Khalti Digital Wallet',
      status: 'Returned',
      returnTracking: 'Picked up & inspected on Nov 15, 2026 · Deposit cleared',
      image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=300&auto=format&fit=crop&q=80',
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

export function AccountProvider({ children }) {
  const { user, login, logout } = useAuth();

  const [account, setAccount] = useState(() => {
    try {
      const saved = localStorage.getItem(ACCOUNT_STORAGE_KEY);
      if (saved) {
        const savedAccount = JSON.parse(saved);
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
            return {
              ...savedAccount,
              profile: { ...savedProfile, phoneVerified: false },
            };
          }
        }

        return savedAccount;
      }
    } catch {
      // Ignore storage parse error
    }
    return DEFAULT_ACCOUNT_DATA;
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

  const cancelOrder = useCallback((orderId) => {
    setAccount((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) =>
        ord.id === orderId && (ord.status === 'Processing' || ord.status === 'Confirmed')
          ? { ...ord, status: 'Cancelled' }
          : ord
      ),
    }));
  }, []);

  const submitProductReview = useCallback((orderId, itemId, rating, comment) => {
    setAccount((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              items: ord.items.map((item) =>
                item.id === itemId
                  ? { ...item, review: { rating, comment, date: 'Just now' } }
                  : item
              ),
            }
          : ord
      ),
    }));
  }, []);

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
        cancelOrder,
        submitProductReview,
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
