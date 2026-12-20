export const ENGAGEMENT_STORAGE_KEY = 'sanjeevani_product_engagement_v1';

export const DELIVERY_TIME_SLOTS = [
  'Morning · 9:00 AM–12:00 PM',
  'Afternoon · 12:00 PM–3:00 PM',
  'Evening · 3:00 PM–6:00 PM',
];

const RESTRICTED_QUESTION_PATTERN = /\b(diagnos\w*|symptom\w*|treat\w*|dosage|dose|what should i take|recommend\w* (?:a )?(?:medicine|medication))\b/i;

export function canAskProductQuestion(user) {
  return Boolean(user?.identifier);
}

function makeId(prefix, now = Date.now(), random = Math.random()) {
  return `${prefix}-${Number(now).toString(36)}-${random.toString(36).slice(2, 8)}`;
}

export function readEngagementState(storage) {
  try {
    const targetStorage = storage || globalThis.localStorage;
    const saved = targetStorage?.getItem(ENGAGEMENT_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : {};
    return {
      productQuestions: Array.isArray(parsed.productQuestions) ? parsed.productQuestions : [],
      deliveryRequests: Array.isArray(parsed.deliveryRequests) ? parsed.deliveryRequests : [],
    };
  } catch {
    return { productQuestions: [], deliveryRequests: [] };
  }
}

export function createProductQuestion(input, existingQuestions = [], options = {}) {
  const questionText = String(input?.question || '').trim();
  if (!input?.productId || !input?.vendorId) return { question: null, error: 'Product or vendor details are unavailable.' };
  if (!input?.customerId) return { question: null, error: 'Sign in as a customer to ask a product question.' };
  if (questionText.length < 5) return { question: null, error: 'Enter a question with at least five characters.' };
  if (questionText.length > 500) return { question: null, error: 'Questions must be 500 characters or fewer.' };
  if (RESTRICTED_QUESTION_PATTERN.test(questionText)) {
    return { question: null, error: 'This section is for product listing and order questions. Ask a licensed professional for personal healthcare guidance.' };
  }

  const now = options.now ?? Date.now();
  const createdAt = new Date(now).toISOString();
  const question = {
    id: options.id || makeId('question', now, options.random),
    productId: input.productId,
    productName: input.productName || 'Product',
    vendorId: input.vendorId,
    vendorName: input.vendorName || 'Sanjeevani partner vendor',
    customerId: String(input.customerId).toLowerCase(),
    customerName: input.customerName || 'Customer',
    question: questionText,
    answer: '',
    status: 'Awaiting answer',
    createdAt,
    updatedAt: createdAt,
  };

  if (existingQuestions.some((entry) => entry.productId === question.productId
    && entry.customerId === question.customerId
    && String(entry.question || '').toLowerCase() === questionText.toLowerCase()
    && entry.status === 'Awaiting answer')) {
    return { question: null, error: 'You already have this question awaiting an answer.' };
  }

  return { question, error: '' };
}

export function answerProductQuestion(question, vendorId, answerText, options = {}) {
  const answer = String(answerText || '').trim();
  if (!question) return { question, updated: false, error: 'This product question was not found.' };
  if (!vendorId || question.vendorId !== vendorId) return { question, updated: false, error: 'This question belongs to another vendor.' };
  if (question.status !== 'Awaiting answer') return { question, updated: false, error: 'This question has already been answered.' };
  if (answer.length < 2) return { question, updated: false, error: 'Enter an answer with at least two characters.' };
  if (answer.length > 1000) return { question, updated: false, error: 'Answers must be 1,000 characters or fewer.' };
  if (RESTRICTED_QUESTION_PATTERN.test(answer)) {
    return { question, updated: false, error: 'Keep answers to product listing and order information.' };
  }

  const at = new Date(options.now ?? Date.now()).toISOString();
  return {
    question: { ...question, answer, status: 'Answered', answeredAt: at, updatedAt: at },
    updated: true,
    error: '',
  };
}

function isValidFutureDate(value, now) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
  const [year, month, day] = value.split('-').map(Number);
  const selected = new Date(year, month - 1, day);
  if (selected.getFullYear() !== year || selected.getMonth() !== month - 1 || selected.getDate() !== day) return false;
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return selected > today;
}

export function getAvailableDeliveryDates(now = new Date(), days = 7) {
  const firstDay = new Date(now);
  firstDay.setHours(0, 0, 0, 0);
  return Array.from({ length: Math.max(0, days) }, (_, index) => {
    const date = new Date(firstDay);
    date.setDate(firstDay.getDate() + index + 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  });
}

export function createDeliveryScheduleRequest(input, existingRequests = [], options = {}) {
  if (!input?.orderId || !input?.vendorId) return { request: null, error: 'Order or vendor details are unavailable.' };
  if (!input?.customerId) return { request: null, error: 'Sign in as a customer to request a delivery time.' };
  const now = options.now ?? Date.now();
  if (!isValidFutureDate(input.requestedDate, now)) return { request: null, error: 'Choose an available future delivery date.' };
  if (!DELIVERY_TIME_SLOTS.includes(input.timeSlot)) return { request: null, error: 'Choose an available delivery time slot.' };
  if (existingRequests.some((entry) => entry.orderId === input.orderId && ['Requested', 'Approved'].includes(entry.status))) {
    return { request: null, error: 'A delivery scheduling request is already active for this order.' };
  }

  const createdAt = new Date(now).toISOString();
  const request = {
    id: options.id || makeId('delivery', now, options.random),
    orderId: input.orderId,
    customerId: String(input.customerId).toLowerCase(),
    customerName: input.customerName || 'Customer',
    vendorId: input.vendorId,
    vendorName: input.vendorName || 'Sanjeevani partner vendor',
    requestedDate: input.requestedDate,
    timeSlot: input.timeSlot,
    status: 'Requested',
    reason: '',
    createdAt,
    updatedAt: createdAt,
    history: [{ status: 'Requested', actor: input.customerName || 'Customer', at: createdAt }],
  };
  return { request, error: '' };
}

export function transitionDeliveryScheduleRequest(request, nextStatus, vendorId, reason = '', options = {}) {
  if (!request) return { request, updated: false, error: 'The delivery request was not found.' };
  if (request.vendorId !== vendorId) return { request, updated: false, error: 'This delivery request belongs to another vendor.' };
  if (request.status !== 'Requested' || !['Approved', 'Declined'].includes(nextStatus)) {
    return { request, updated: false, error: `A ${request.status} request cannot be changed to ${nextStatus}.` };
  }
  const note = String(reason || '').trim();
  if (nextStatus === 'Declined' && !note) return { request, updated: false, error: 'Add a reason before declining the request.' };
  const at = new Date(options.now ?? Date.now()).toISOString();
  return {
    request: {
      ...request,
      status: nextStatus,
      reason: note,
      updatedAt: at,
      history: [...(request.history || []), { status: nextStatus, actor: request.vendorName, reason: note, at }],
    },
    updated: true,
    error: '',
  };
}

export function buildWishlistSharePath(items = []) {
  const snapshot = items.slice(0, 50).map((item) => ({
    id: String(item.id || ''),
    name: String(item.name || 'Saved product').slice(0, 180),
    brand: String(item.brand || '').slice(0, 100),
    image: /^(https?:\/\/|\/)/i.test(String(item.image || '')) ? String(item.image).slice(0, 2048) : '',
    price: Number(item.price || 0),
    mrp: Number(item.mrp || 0),
    unit: String(item.unit || '').slice(0, 100),
    wishlistType: item.wishlistType === 'rental' ? 'rental' : 'product',
    ratePerDay: Number(item.ratePerDay || 0),
    refundableDeposit: Number(item.refundableDeposit || 0),
  })).filter((item) => item.id);
  const params = new URLSearchParams({ items: JSON.stringify(snapshot) });
  return `/wishlist/shared?${params.toString()}`;
}

export function parseSharedWishlist(value) {
  try {
    const parsed = JSON.parse(String(value || ''));
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 50)
      .filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string')
      .map((item) => ({
        id: item.id.slice(0, 180),
        name: item.name.slice(0, 180),
        brand: typeof item.brand === 'string' ? item.brand.slice(0, 100) : '',
        image: typeof item.image === 'string' && /^(https?:\/\/|\/)/i.test(item.image) ? item.image.slice(0, 2048) : '',
        price: Number.isFinite(Number(item.price)) ? Math.max(0, Number(item.price)) : 0,
        mrp: Number.isFinite(Number(item.mrp)) ? Math.max(0, Number(item.mrp)) : 0,
        unit: typeof item.unit === 'string' ? item.unit.slice(0, 100) : '',
        wishlistType: item.wishlistType === 'rental' ? 'rental' : 'product',
        ratePerDay: Number.isFinite(Number(item.ratePerDay)) ? Math.max(0, Number(item.ratePerDay)) : 0,
        refundableDeposit: Number.isFinite(Number(item.refundableDeposit)) ? Math.max(0, Number(item.refundableDeposit)) : 0,
      }));
  } catch {
    return [];
  }
}