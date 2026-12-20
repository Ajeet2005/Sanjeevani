function normalizeText(value) {
  return String(value || '').toLocaleLowerCase().trim();
}

function words(value) {
  return normalizeText(value).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

function differsByAtMostOneCharacter(first, second) {
  if (Math.abs(first.length - second.length) > 1) return false;
  let firstIndex = 0;
  let secondIndex = 0;
  let differences = 0;

  while (firstIndex < first.length && secondIndex < second.length) {
    if (first[firstIndex] === second[secondIndex]) {
      firstIndex += 1;
      secondIndex += 1;
      continue;
    }
    differences += 1;
    if (differences > 1) return false;
    if (first.length > second.length) firstIndex += 1;
    else if (second.length > first.length) secondIndex += 1;
    else {
      firstIndex += 1;
      secondIndex += 1;
    }
  }

  if (firstIndex < first.length || secondIndex < second.length) differences += 1;
  return differences <= 1;
}

function fieldMatchScore(value, term) {
  const normalized = normalizeText(value);
  if (!normalized) return 0;
  if (normalized === term) return 3;
  if (normalized.includes(term)) return 2;
  if (term.length < 5) return 0;
  return words(normalized).some((word) => differsByAtMostOneCharacter(word, term)) ? 1 : 0;
}

function getProductSearchScore(product, query) {
  const terms = words(query);
  if (!terms.length) return 0;

  const fields = [
    [product.name, 12],
    [product.brand, 9],
    [product.categoryLabel || product.category, 7],
    [product.vendorName || product.vendor, 5],
    [product.genericName, 4],
    [product.tags, 2],
    [product.summary || product.description, 1],
  ];

  let score = 0;
  for (const term of terms) {
    let bestMatch = 0;
    for (const [value, weight] of fields) {
      const candidates = Array.isArray(value) ? value : [value];
      for (const candidate of candidates) {
        bestMatch = Math.max(bestMatch, fieldMatchScore(candidate, term) * weight);
      }
    }
    if (!bestMatch) return 0;
    score += bestMatch;
  }
  return score;
}

function hasInventory(product) {
  const quantity = product.availableUnits ?? product.stock;
  if (quantity !== undefined && quantity !== null && quantity !== '') {
    return Number(quantity) > 0;
  }
  return !/out of stock|unavailable/i.test(String(product.availability || product.status || ''));
}

function matchesFacet(value, selected) {
  return !selected || normalizeText(value) === normalizeText(selected);
}

function getDateValue(product) {
  const value = product.createdAt || product.created || product.dateAdded || product.publishedAt;
  const timestamp = value ? new Date(value).getTime() : 0;
  return Number.isFinite(timestamp) ? timestamp : 0;
}

export function searchProducts(products, query = '', filters = {}, sortBy = 'relevance') {
  const minPrice = filters.minPrice === '' || filters.minPrice == null ? 0 : Number(filters.minPrice);
  const maxPrice = filters.maxPrice === '' || filters.maxPrice == null ? Infinity : Number(filters.maxPrice);
  const minRating = Number(filters.minRating || 0);
  const normalizedQuery = String(query || '').trim();

  const matches = (products || []).map((product, index) => ({
    product,
    index,
    score: normalizedQuery ? getProductSearchScore(product, normalizedQuery) : 0,
  })).filter(({ product, score }) => {
    const price = Number(product.price);
    const rating = Number(product.rating || 0);
    const category = product.categoryLabel || product.category;
    return (!normalizedQuery || score > 0)
      && matchesFacet(category, filters.category)
      && matchesFacet(product.brand, filters.brand)
      && matchesFacet(product.vendorName || product.vendor, filters.vendor)
      && Number.isFinite(price)
      && price >= (Number.isFinite(minPrice) ? minPrice : 0)
      && price <= (Number.isFinite(maxPrice) ? maxPrice : Infinity)
      && (!filters.inStockOnly || hasInventory(product))
      && (!minRating || rating >= minRating);
  });

  const comparators = {
    'price-low': (first, second) => Number(first.product.price) - Number(second.product.price),
    'price-high': (first, second) => Number(second.product.price) - Number(first.product.price),
    'newest': (first, second) => getDateValue(second.product) - getDateValue(first.product) || first.index - second.index,
    'highest-rated': (first, second) => Number(second.product.rating || 0) - Number(first.product.rating || 0),
    'relevance': (first, second) => second.score - first.score || Number(second.product.rating || 0) - Number(first.product.rating || 0),
  };

  return matches.sort(comparators[sortBy] || comparators.relevance).map(({ product }) => product);
}

export function getProductSuggestions(products, query, limit = 5) {
  const trimmedQuery = String(query || '').trim();
  if (trimmedQuery.length < 2) return [];
  return searchProducts(products, trimmedQuery, {}, 'relevance').slice(0, limit);
}

export function isProductAvailable(product) {
  return hasInventory(product);
}