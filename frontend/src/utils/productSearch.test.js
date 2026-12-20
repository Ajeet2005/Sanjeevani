import test from 'node:test';
import assert from 'node:assert/strict';
import { getProductSuggestions, searchProducts } from './productSearch.js';

const products = [
  { id: 'a', name: 'Centrum Adult Multivitamin', brand: 'Centrum', category: 'nutrition', categoryLabel: 'Supplements', vendorName: 'Everest Pharmacy', price: 720, rating: 4.8, stock: 5, createdAt: '2026-12-01' },
  { id: 'b', name: 'Vitamin C 500mg Tablets', brand: 'DailyWell', category: 'wellness', categoryLabel: 'Wellness', vendorName: 'Pokhara Medical', price: 350, rating: 4.4, stock: 0, createdAt: '2026-12-10' },
  { id: 'c', name: 'Foldable Wheelchair', brand: 'CareMove', category: 'equipment', categoryLabel: 'Mobility aids', vendorName: 'Lalitpur Mobility Care', price: 9000, rating: 4.9, stock: 2, createdAt: '2026-11-15' },
];

test('search matches names, brands, categories, and vendor names case-insensitively', () => {
  assert.deepEqual(searchProducts(products, ' CENTRUM ').map(({ id }) => id), ['a']);
  assert.deepEqual(searchProducts(products, 'wellness').map(({ id }) => id), ['b']);
  assert.deepEqual(searchProducts(products, 'pokhara').map(({ id }) => id), ['b']);
  assert.deepEqual(searchProducts(products, 'wheel').map(({ id }) => id), ['c']);
});

test('partial and close spelling queries find relevant products without unrelated matches', () => {
  assert.deepEqual(searchProducts(products, 'multivit').map(({ id }) => id), ['a']);
  assert.deepEqual(searchProducts(products, 'multivitamn').map(({ id }) => id), ['a']);
  assert.deepEqual(searchProducts(products, 'completely unrelated').map(({ id }) => id), []);
});

test('search filters compose with category, brand, vendor, price, availability, rating and sort', () => {
  const results = searchProducts(products, '', {
    category: 'Supplements',
    brand: 'Centrum',
    vendor: 'Everest Pharmacy',
    minPrice: '500',
    maxPrice: '800',
    minRating: '4.5',
    inStockOnly: true,
  }, 'price-high');
  assert.deepEqual(results.map(({ id }) => id), ['a']);
  assert.deepEqual(searchProducts(products, '', { inStockOnly: true }, 'highest-rated').map(({ id }) => id), ['c', 'a']);
  assert.deepEqual(searchProducts(products, '', {}, 'price-low').map(({ id }) => id), ['b', 'a', 'c']);
  assert.deepEqual(searchProducts(products, '', {}, 'newest').map(({ id }) => id), ['b', 'a', 'c']);
  assert.deepEqual(searchProducts(products, '', {}).length, products.length);
});

test('suggestions are limited, relevance ordered, and absent for short queries', () => {
  assert.deepEqual(getProductSuggestions(products, 'ce', 1).map(({ id }) => id), ['a']);
  assert.deepEqual(getProductSuggestions(products, 'c'), []);
});