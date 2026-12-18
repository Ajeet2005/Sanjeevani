/*
 * promoEngine.js — Centralized Sanjeevani Promotion & Promo Code Engine
 * Enforces expiry dates, usage limits, minimum purchase, vendor/category scope,
 * single-code non-stacking, Sanjeevani Plus gating, and deposit/delivery exclusions.
 */
import { FEATURED_OFFERS, PROMO_CODES } from '../data/offersData.js';
import { getAllCatalogProducts } from '../data/productCatalog.js';
import { RENTAL_EQUIPMENT } from '../data/equipment.js';

export function isOfferExpired(validUntil) {
  if (!validUntil) return false;
  const expiry = new Date(`${validUntil}T23:59:59`);
  return Number.isFinite(expiry.getTime()) && expiry.getTime() < Date.now();
}

export function isPromoUsageExhausted(promo) {
  return Boolean(promo?.usageLimit && promo?.usedCount >= promo.usageLimit);
}

export function isPremiumSubscriber(subscription) {
  const status = String(subscription?.status || '').toLowerCase();
  return status === 'active' || status === 'trialing';
}

export function formatValidDate(isoDate) {
  if (!isoDate) return 'Limited time';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (!Number.isFinite(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function isItemEligibleForOffer(item, offer) {
  if (!item || !offer) return false;
  if (offer.scope === 'vendor' && offer.vendorId) {
    if ((item.vendorId || 'vendor-everest') !== offer.vendorId) return false;
  }

  const cats = offer.eligibleCategories || ['All'];
  if (cats.includes('All')) return true;

  const haystack = `${item.category || ''} ${item.categoryLabel || ''} ${item.subCategory || ''} ${item.type || ''}`.toLowerCase();
  return cats.some((cat) => haystack.includes(cat.toLowerCase()));
}

export function getEligibleProductsForOffer(offer) {
  const catalogItems = [
    ...getAllCatalogProducts(),
    ...RENTAL_EQUIPMENT.map((eq) => ({
      ...eq,
      category: 'Equipment',
      categoryLabel: eq.category || 'Equipment',
      price: eq.ratePerDay || eq.weeklyRate || 0,
      mrp: eq.ratePerDay ? Math.round(eq.ratePerDay * 1.2) : 0,
      isEquipment: true,
    })),
  ];

  return catalogItems.filter((item) => isItemEligibleForOffer(item, offer));
}

export function getApplicableOffersForProduct(product) {
  if (!product) return { campaigns: [], promoCodes: [] };

  const campaigns = FEATURED_OFFERS.filter(
    (offer) => !offer.isExpired && !isOfferExpired(offer.validUntil) && isItemEligibleForOffer(product, offer),
  );

  const promoCodes = PROMO_CODES.filter(
    (promo) => !isOfferExpired(promo.validUntil) && !isPromoUsageExhausted(promo) && isItemEligibleForOffer(product, promo),
  );

  return { campaigns, promoCodes };
}

export function validateAndCalculatePromo({
  code,
  items = [],
  deliveryFee = 0,
  isPremium = false,
  formatPrice = (n) => `Rs. ${Number(n || 0).toLocaleString()}`,
  rewardCoupons = [],
}) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, error: 'Please enter a promo code.' };
  }

  const promo = PROMO_CODES.find((entry) => entry.code === normalized)
    || rewardCoupons.find((entry) => entry.code === normalized && !entry.used);
  if (!promo) {
    return { valid: false, error: 'Invalid promo code. Check the Offers page for active codes.' };
  }

  if (isOfferExpired(promo.validUntil)) {
    return {
      valid: false,
      error: `${promo.code} expired on ${formatValidDate(promo.validUntil)} and can no longer be applied.`,
    };
  }

  if (isPromoUsageExhausted(promo)) {
    return { valid: false, error: `${promo.code} has reached its maximum redemption limit.` };
  }

  if (promo.premiumOnly && !isPremium) {
    return {
      valid: false,
      error: `${promo.code} is exclusive to Sanjeevani Plus subscribers. Upgrade to Plus to unlock it.`,
    };
  }

  const eligibleItems = items.filter((item) => isItemEligibleForOffer(item, promo));
  if (!eligibleItems.length) {
    return {
      valid: false,
      error:
        promo.scope === 'vendor'
          ? `${promo.code} applies only to items from ${promo.vendorName}.`
          : `${promo.code} is not eligible for the items currently in your order.`,
    };
  }

  // Note: refundable rental deposits are never included in item subtotal for discounts.
  const eligibleSubtotal = eligibleItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0,
  );

  if (promo.minPurchase && eligibleSubtotal < promo.minPurchase) {
    const shortfall = promo.minPurchase - eligibleSubtotal;
    return {
      valid: false,
      error: `Add ${formatPrice(shortfall)} more in eligible items to meet the ${formatPrice(promo.minPurchase)} minimum for ${promo.code}.`,
    };
  }

  let discountAmount = 0;
  let deliveryWaiver = 0;

  if (promo.type === 'free_delivery') {
    if (deliveryFee <= 0) {
      return {
        valid: false,
        error: 'Standard delivery is already free for your order. Try another promo code like HEALTH15 or KHALTI10.',
      };
    }
    deliveryWaiver = Math.min(deliveryFee, promo.value);
  } else if (promo.type === 'percent') {
    const rawDiscount = Math.round((eligibleSubtotal * promo.value) / 100);
    discountAmount = promo.maxDiscount ? Math.min(rawDiscount, promo.maxDiscount) : rawDiscount;
    discountAmount = Math.min(eligibleSubtotal, discountAmount);
  } else if (promo.type === 'flat') {
    discountAmount = Math.min(eligibleSubtotal, promo.value);
  }

  return {
    valid: true,
    promo: {
      ...promo,
      label: promo.description,
    },
    eligibleItemIds: eligibleItems.map((item) => item.id),
    discountAmount,
    deliveryWaiver,
    error: '',
  };
}
