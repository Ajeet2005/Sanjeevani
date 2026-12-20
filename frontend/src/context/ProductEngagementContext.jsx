import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from './authStore.js';
import { useAccount } from './accountStore.js';
import { ProductEngagementContext } from './productEngagementStore.js';
import { getProductById } from '../data/productCatalog.js';
import { findDemoVendor, DEMO_VENDOR_DIRECTORY } from '../data/prescriptionVendors.js';
import {
  answerProductQuestion as answerQuestionRecord,
  canAskProductQuestion,
  createDeliveryScheduleRequest,
  createProductQuestion,
  ENGAGEMENT_STORAGE_KEY,
  readEngagementState,
  transitionDeliveryScheduleRequest,
} from '../utils/engagementStore.js';

function getOrderVendorId(order) {
  if (!order) return '';
  const vendorIds = [...new Set((order.items || []).map((item) => (
    item.vendorId || getProductById(item.id)?.vendorId || order.vendorId
  )).filter(Boolean))];
  if (vendorIds.length === 1) return vendorIds[0];
  return vendorIds.length === 0 ? order.vendorId || '' : '';
}

function getScheduleEligibility(order, activeRequests) {
  if (!order) return { eligible: false, reason: 'Order details are unavailable.', vendor: null };
  const vendorId = getOrderVendorId(order);
  const vendor = DEMO_VENDOR_DIRECTORY.find((entry) => entry.id === vendorId);
  if (!vendorId || !vendor) return { eligible: false, reason: 'The supplying store could not be identified for this order.', vendor: null };
  if (!vendor.supportsDeliveryScheduling) return { eligible: false, reason: 'This store does not currently offer delivery scheduling.', vendor };
  if (order.paymentStatus !== 'Paid') return { eligible: false, reason: 'Scheduling requests are available after payment is confirmed.', vendor };
  if (!['Processing', 'Confirmed', 'Packed'].includes(order.status)) {
    return { eligible: false, reason: 'Delivery scheduling is available before an order is dispatched.', vendor };
  }
  if (activeRequests.some((request) => request.orderId === order.id && ['Requested', 'Approved'].includes(request.status))) {
    return { eligible: false, reason: 'A scheduling request is already active for this order.', vendor };
  }
  return { eligible: true, reason: '', vendor };
}

export function ProductEngagementProvider({ children }) {
  const { user } = useAuth();
  const { account, updateOrder } = useAccount();
  const [state, setState] = useState(readEngagementState);
  const vendor = user?.role === 'vendor' ? findDemoVendor(user.identifier) : null;

  useEffect(() => {
    try {
      localStorage.setItem(ENGAGEMENT_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Keep the current demo workflows available if browser storage is disabled.
    }
  }, [state]);

  const submitProductQuestion = useCallback((product, questionText) => {
    if (!canAskProductQuestion(user)) return { ok: false, error: 'Sign in to ask a product question.' };
    const result = createProductQuestion({
      productId: product?.id,
      productName: product?.name,
      vendorId: product?.vendorId,
      vendorName: product?.vendorName,
      customerId: user.identifier,
      customerName: user.name || account.profile?.fullName,
      question: questionText,
    }, state.productQuestions);
    if (!result.question) return { ok: false, error: result.error };
    setState((current) => ({ ...current, productQuestions: [result.question, ...current.productQuestions] }));
    return { ok: true, question: result.question };
  }, [account.profile?.fullName, state.productQuestions, user]);

  const answerProductQuestion = useCallback((questionId, answerText) => {
    if (user?.role !== 'vendor' || !vendor) return { ok: false, error: 'Sign in with a vendor account to answer product questions.' };
    const question = state.productQuestions.find((entry) => entry.id === questionId);
    const result = answerQuestionRecord(question, vendor.id, answerText);
    if (!result.updated) return { ok: false, error: result.error };
    setState((current) => ({
      ...current,
      productQuestions: current.productQuestions.map((entry) => entry.id === questionId ? result.question : entry),
    }));
    return { ok: true, question: result.question };
  }, [state.productQuestions, user, vendor]);

  const canScheduleDelivery = useCallback((order) => getScheduleEligibility(order, state.deliveryRequests), [state.deliveryRequests]);

  const requestDeliverySchedule = useCallback(({ orderId, requestedDate, timeSlot }) => {
    if (user?.role !== 'customer') return { ok: false, error: 'Sign in as a customer to request a delivery time.' };
    const order = account.orders.find((entry) => entry.id === orderId);
    const eligibility = getScheduleEligibility(order, state.deliveryRequests);
    if (!eligibility.eligible) return { ok: false, error: eligibility.reason };
    const result = createDeliveryScheduleRequest({
      orderId: order.id,
      customerId: user.identifier,
      customerName: user.name || account.profile?.fullName,
      vendorId: eligibility.vendor.id,
      vendorName: eligibility.vendor.name,
      requestedDate,
      timeSlot,
    }, state.deliveryRequests);
    if (!result.request) return { ok: false, error: result.error };
    setState((current) => ({ ...current, deliveryRequests: [result.request, ...current.deliveryRequests] }));
    return { ok: true, request: result.request };
  }, [account.orders, account.profile?.fullName, state.deliveryRequests, user]);

  const reviewDeliverySchedule = useCallback((requestId, nextStatus, reason = '') => {
    if (user?.role !== 'vendor' || !vendor) return { ok: false, error: 'Only the supplying vendor can review this request.' };
    const request = state.deliveryRequests.find((entry) => entry.id === requestId);
    const result = transitionDeliveryScheduleRequest(request, nextStatus, vendor.id, reason);
    if (!result.updated) return { ok: false, error: result.error };
    setState((current) => ({
      ...current,
      deliveryRequests: current.deliveryRequests.map((entry) => entry.id === requestId ? result.request : entry),
    }));
    const order = account.orders.find((entry) => entry.id === request.orderId);
    if (order) {
      updateOrder(order.id, {
        deliverySchedule: {
          requestedDate: request.requestedDate,
          timeSlot: request.timeSlot,
          status: nextStatus,
          reason: result.request.reason,
          updatedAt: result.request.updatedAt,
        },
        ...(nextStatus === 'Approved' ? { expectedDeliveryDate: request.requestedDate } : {}),
      });
    }
    return { ok: true, request: result.request };
  }, [account.orders, state.deliveryRequests, updateOrder, user, vendor]);

  const value = useMemo(() => ({
    productQuestions: state.productQuestions,
    deliveryRequests: state.deliveryRequests,
    submitProductQuestion,
    answerProductQuestion,
    canScheduleDelivery,
    requestDeliverySchedule,
    reviewDeliverySchedule,
  }), [state, submitProductQuestion, answerProductQuestion, canScheduleDelivery, requestDeliverySchedule, reviewDeliverySchedule]);

  return <ProductEngagementContext.Provider value={value}>{children}</ProductEngagementContext.Provider>;
}