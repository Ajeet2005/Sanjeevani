/*
 * productCatalog.js — Unified non-rental product lookup for /product/:id
 * Aggregates Medicines, Nutrition & Supplements, and Deals of the Day
 * with gallery thumbnails, description, usage instructions, side effects, and reviews.
 */
import { MEDICINES, MEDICINE_CATEGORIES } from './medicines.js';
import { NUTRITION_PRODUCTS, NUTRITION_SUBCATEGORIES } from './nutritionProducts.js';
import { DEALS_OF_THE_DAY } from './deals.js';

const GALLERY_POOL = [
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&auto=format&fit=crop&q=80',
];

function buildGallery(primaryImage) {
  const unique = [primaryImage, ...GALLERY_POOL].filter(Boolean);
  return [...new Set(unique)].slice(0, 4);
}

function getMedicineCategoryLabel(catId) {
  return MEDICINE_CATEGORIES.find((c) => c.id === catId)?.label || 'Medicines';
}

function getNutritionCategoryLabel(catId) {
  return NUTRITION_SUBCATEGORIES.find((c) => c.id === catId)?.label || 'Supplements';
}

function normalizeMedicine(m) {
  return {
    ...m,
    source: 'medicines',
    parentLabel: 'Medicines',
    parentPath: '/medicines',
    categoryLabel: getMedicineCategoryLabel(m.category),
    summary:
      m.description ||
      `${m.genericName || m.name} by ${m.brand}. Dispensed by DDA-licensed partner pharmacies across Nepal.`,
    gallery: buildGallery(m.image),
    descriptionText:
      m.description ||
      `${m.name} (${m.genericName || m.brand}) is supplied in ${m.unit} packaging from verified Nepali and international pharmaceutical partners. Every batch is quality-checked for proper storage and authenticity prior to dispatch.`,
    usageText: m.requiresPrescription
      ? `Follow the exact dosage, timing, and duration specified on your valid prescription and product packaging (${m.unit}). Store in a cool, dry place away from direct sunlight and out of reach of children.`
      : `Use strictly as directed on the product label (${m.unit}). Check the expiry date before use and store in a cool, dry place away from moisture and heat.`,
    sideEffectsText: m.requiresPrescription
      ? 'Check the manufacturer leaflet inside the pack for known precautions and drug interactions. If you notice any unexpected reaction or discomfort, discontinue use and contact a licensed pharmacist or healthcare provider.'
      : 'Generally well tolerated when used as directed on the label. Avoid exceeding the recommended daily serving and check ingredient labels if you have known sensitivities.',
  };
}

function normalizeNutrition(n) {
  return {
    ...n,
    requiresPrescription: false,
    source: 'nutrition',
    parentLabel: 'Supplements',
    parentPath: '/nutrition',
    categoryLabel: getNutritionCategoryLabel(n.category),
    summary:
      n.description ||
      `${n.name} by ${n.brand}. Quality-assured daily nutrition and wellness support.`,
    gallery: buildGallery(n.image),
    descriptionText:
      n.description ||
      `${n.name} from ${n.brand} comes in a ${n.unit} pack. Sourced from authorized distributors in Nepal with batch-tracked freshness and sealed packaging.`,
    usageText: `Take according to the serving instructions printed on the ${n.brand} label (${n.unit}). Keep the container tightly closed in a cool, dry place away from direct sunlight.`,
    sideEffectsText:
      'Review the nutritional panel and allergen information on the label before use. Do not exceed the suggested daily intake; consult a qualified healthcare professional if pregnant, nursing, or taking other supplements.',
  };
}

function normalizeDeal(d) {
  return {
    ...d,
    price: d.dealPrice,
    mrp: d.originalPrice,
    rating: d.rating || 4.8,
    reviewsCount: d.reviewsCount || 215,
    deliveryTime: 'Express Delivery',
    source: 'deals',
    parentLabel: 'Offers & Deals',
    parentPath: '/medicines',
    categoryLabel: d.category || 'Featured',
    summary: `${d.name} by ${d.brand} (${d.unit}). Limited-time flash deal from verified Sanjeevani partners.`,
    gallery: buildGallery(d.image),
    descriptionText: `${d.name} by ${d.brand} (${d.unit}) is sourced directly from authorized healthcare distributors. Packaged and verified for quality before delivery.`,
    usageText: `Follow the manufacturer's instructions included inside the box (${d.unit}). Keep away from excessive heat or humidity.`,
    sideEffectsText:
      'Inspect seals and packaging upon delivery. Refer to the enclosed product manual or label for safety precautions and storage guidelines.',
  };
}

export const ALL_CATALOG_PRODUCTS = [
  ...MEDICINES.map(normalizeMedicine),
  ...NUTRITION_PRODUCTS.map(normalizeNutrition),
  ...DEALS_OF_THE_DAY.map(normalizeDeal),
];

export function getProductById(id) {
  return ALL_CATALOG_PRODUCTS.find((item) => item.id === id) || null;
}

export function getRelatedProducts(product, limit = 4) {
  if (!product) return [];
  const others = ALL_CATALOG_PRODUCTS.filter((item) => item.id !== product.id);
  const sameCategory = others.filter(
    (item) => item.source === product.source && item.category === product.category
  );
  const sameSource = others.filter(
    (item) => item.source === product.source && item.category !== product.category
  );
  const remaining = others.filter((item) => item.source !== product.source);
  return [...sameCategory, ...sameSource, ...remaining].slice(0, limit);
}

export function getProductReviews(product) {
  const brandName = product?.brand || 'Sanjeevani Partner';
  return [
    {
      id: 'rev-1',
      author: 'Suman Shrestha',
      location: 'Kathmandu',
      rating: 5,
      date: '2 weeks ago',
      comment: `Genuine ${brandName} packaging with intact seal and long expiry date. Delivered on time.`,
    },
    {
      id: 'rev-2',
      author: 'Prativa Gurung',
      location: 'Pokhara',
      rating: 5,
      date: '1 month ago',
      comment: 'Clean packaging and accurate pricing. Paid easily with Khalti.',
    },
    {
      id: 'rev-3',
      author: 'Bibek Adhikari',
      location: 'Lalitpur',
      rating: 4,
      date: '1 month ago',
      comment: 'Good quality product and helpful pharmacy verification.',
    },
  ];
}
