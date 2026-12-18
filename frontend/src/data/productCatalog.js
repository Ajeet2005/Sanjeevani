/*
 * productCatalog.js — Unified non-rental product lookup for /product/:id
 * Aggregates Medicines, Nutrition & Supplements, and Deals of the Day
 * with gallery thumbnails, description, usage instructions, side effects, and reviews.
 */
import { MEDICINES, MEDICINE_CATEGORIES, WELLNESS_ESSENTIALS } from './medicines.js';
import { NUTRITION_PRODUCTS, NUTRITION_SUBCATEGORIES } from './nutritionProducts.js';
import { DEALS_OF_THE_DAY } from './deals.js';

const GALLERY_POOL = [
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&auto=format&fit=crop&q=80',
];

export const DEMO_PHARMACIES = [
  { id: 'vendor-everest', name: 'Everest Community Pharmacy', location: 'Kathmandu', email: 'partners@everestpharmacy.example' },
  { id: 'vendor-pokhara', name: 'Pokhara Family Medical', location: 'Pokhara', email: 'contact@pokharafamily.example' },
  { id: 'vendor-biratnagar', name: 'Biratnagar Wellness Pharmacy', location: 'Biratnagar', email: 'partners@biratwellness.example' },
];

function pharmacyForProduct(product, index = 0) {
  const numericId = Number(String(product.id).match(/\d+/)?.[0] || index);
  return DEMO_PHARMACIES[numericId % DEMO_PHARMACIES.length];
}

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
  const vendor = pharmacyForProduct(m);
  return {
    ...m,
    prescriptionRequired: Boolean(m.prescriptionRequired ?? m.requiresPrescription),
    requiresPrescription: Boolean(m.prescriptionRequired ?? m.requiresPrescription),
    vendorId: m.vendorId || vendor.id,
    vendorName: m.vendorName || vendor.name,
    vendorLocation: m.vendorLocation || vendor.location,
    strength: m.strength || m.unit || '',
    dosageForm: m.dosageForm || (m.unit?.toLowerCase().includes('capsule') ? 'Capsule' : m.unit?.toLowerCase().includes('syrup') ? 'Oral liquid' : 'Tablet'),
    composition: m.composition || m.genericName || m.name,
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
  const vendor = pharmacyForProduct(n);
  return {
    ...n,
    prescriptionRequired: false,
    requiresPrescription: false,
    vendorId: n.vendorId || vendor.id,
    vendorName: n.vendorName || vendor.name,
    vendorLocation: n.vendorLocation || vendor.location,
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

function normalizeWellnessProduct(product) {
  const vendor = pharmacyForProduct(product);
  return {
    ...product,
    prescriptionRequired: false,
    requiresPrescription: false,
    vendorId: product.vendorId || vendor.id,
    vendorName: product.vendorName || vendor.name,
    vendorLocation: product.vendorLocation || vendor.location,
    source: 'wellness',
    parentLabel: 'Wellness Essentials',
    parentPath: '/nutrition',
    categoryLabel: product.category || 'Wellness Essentials',
    summary: product.description || `${product.name} by ${product.brand}. Quality-assured wellness and home-care essentials.`,
    gallery: buildGallery(product.image),
    descriptionText: product.description || `${product.name} by ${product.brand}, supplied in ${product.unit} packaging from authorized distributors.`,
    usageText: `Use according to the manufacturer's instructions on the packaging (${product.unit}). Store as directed on the label.`,
    sideEffectsText: 'Review the product label and manufacturer information before use. Follow any handling and storage instructions included with the product.',
  };
}

function normalizeDeal(d) {
  const vendor = pharmacyForProduct(d);
  return {
    ...d,
    prescriptionRequired: Boolean(d.prescriptionRequired ?? d.requiresPrescription),
    requiresPrescription: Boolean(d.prescriptionRequired ?? d.requiresPrescription),
    vendorId: d.vendorId || vendor.id,
    vendorName: d.vendorName || vendor.name,
    vendorLocation: d.vendorLocation || vendor.location,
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

const BASE_CATALOG_PRODUCTS = [
  ...MEDICINES.map(normalizeMedicine),
  ...WELLNESS_ESSENTIALS.map(normalizeWellnessProduct),
  ...NUTRITION_PRODUCTS.map(normalizeNutrition),
  ...DEALS_OF_THE_DAY.map(normalizeDeal),
];

export function getVendorCreatedProducts() {
  if (typeof window === 'undefined') return [];
  const products = [];
  try {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (!key?.startsWith('sanjeevani_workspace_') || !key.endsWith('_vendorProducts')) continue;
      const rows = JSON.parse(window.localStorage.getItem(key) || '[]');
      if (!Array.isArray(rows)) continue;
      rows.filter((row) => row?.id?.startsWith('VP-') && row.status === 'Active').forEach((row) => {
        const pharmacy = DEMO_PHARMACIES.find((vendor) => vendor.id === row.vendorId) || DEMO_PHARMACIES[0];
        products.push({
          ...row,
          source: 'vendor',
          prescriptionRequired: Boolean(row.prescriptionRequired),
          requiresPrescription: Boolean(row.prescriptionRequired),
          vendorId: row.vendorId || pharmacy.id,
          vendorName: row.vendorName || pharmacy.name,
          vendorLocation: row.vendorLocation || pharmacy.location,
          unit: row.unit || 'Per pack',
          image: row.image || GALLERY_POOL[0],
          rating: 0,
          reviewsCount: 0,
          parentLabel: 'Medicines',
          parentPath: '/medicines',
          categoryLabel: row.category || 'Medicines',
          gallery: buildGallery(row.image || GALLERY_POOL[0]),
          summary: `${row.name} supplied by ${row.vendorName || pharmacy.name}.`,
          descriptionText: row.description || `${row.name} from ${row.brand || pharmacy.name}.`,
          usageText: 'Follow the product label and any required pharmacy instructions.',
          sideEffectsText: 'Review product packaging and seek guidance from authorised pharmacy staff when needed.',
        });
      });
    }
  } catch {
    return products;
  }
  return products;
}

export function getAllCatalogProducts() {
  const vendorProducts = getVendorCreatedProducts();
  const vendorProductIds = new Set(vendorProducts.map((product) => product.id));
  return [...BASE_CATALOG_PRODUCTS.filter((product) => !vendorProductIds.has(product.id)), ...vendorProducts];
}

export const ALL_CATALOG_PRODUCTS = BASE_CATALOG_PRODUCTS;

export function getProductById(id) {
  return getAllCatalogProducts().find((item) => item.id === id) || null;
}

export function getRelatedProducts(product, limit = 4) {
  if (!product) return [];
  const others = getAllCatalogProducts().filter((item) => item.id !== product.id);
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
