import { useCallback, useEffect, useMemo, useState } from 'react';
import { CommerceContext } from './commerceStore.js';
import { useAuth } from './authStore.js';
import { useAccount } from './accountStore.js';
import { getDemoVendor } from '../data/prescriptionVendors.js';
import { readDemoVendorOrderRows } from '../data/vendorOrderSeeds.js';
import { getProductById } from '../data/productCatalog.js';
import {
  calculateVendorEarnings,
  COMMERCE_STORAGE_KEY,
  createPayoutRequestRecord,
  createReturnRequestRecord,
  transitionPayoutRequest,
  transitionReturnRequest,
} from '../utils/commerceRules.js';

function readCommerceState() {
  try {
    const stored = JSON.parse(localStorage.getItem(COMMERCE_STORAGE_KEY) || '{}');
    const rate = Number(stored.commissionRate ?? 10);
    return {
      returnRequests: Array.isArray(stored.returnRequests) ? stored.returnRequests : [],
      payoutRequests: Array.isArray(stored.payoutRequests) ? stored.payoutRequests : [],
      commissionRate: Number.isFinite(rate) && rate >= 0 && rate <= 30 ? rate : 10,
      returnWindowDays: Number.isInteger(Number(stored.returnWindowDays)) && Number(stored.returnWindowDays) >= 1 && Number(stored.returnWindowDays) <= 60
        ? Number(stored.returnWindowDays)
        : 14,
    };
  } catch {
    return { returnRequests: [], payoutRequests: [], commissionRate: 10, returnWindowDays: 14 };
  }
}

function withProductVendors(orders = []) {
  return orders.map((order) => ({
    ...order,
    items: (order.items || []).map((item) => {
      const product = getProductById(item.id);
      return {
        ...item,
        vendorId: item.vendorId || product?.vendorId || order.vendorId,
        vendorName: item.vendorName || product?.vendorName || order.vendorName,
        requiresPrescription: item.requiresPrescription ?? product?.requiresPrescription ?? product?.prescriptionRequired,
        returnable: item.returnable ?? product?.returnable,
      };
    }),
  }));
}

export function CommerceProvider({ children }) {
  const { user } = useAuth();
  const { account } = useAccount();
  const [state, setState] = useState(readCommerceState);
  const vendor = user?.role === 'vendor' ? getDemoVendor(user.identifier) : null;

  useEffect(() => {
    try {
      localStorage.setItem(COMMERCE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Keep the current workflow available if browser storage is disabled.
    }
  }, [state]);

  const getVendorEarnings = useCallback((vendorId = vendor?.id) => {
    if (!vendorId) return calculateVendorEarnings();
    return calculateVendorEarnings({
      orders: withProductVendors(account.orders || []),
      vendorId,
      returnRequests: state.returnRequests,
      payoutRequests: state.payoutRequests,
      commissionRate: state.commissionRate,
      workspaceOrders: readDemoVendorOrderRows(vendorId),
    });
  }, [account.orders, state, vendor?.id]);

  const createReturnRequest = useCallback((input) => {
    if (user?.role !== 'customer') return { ok: false, error: 'Sign in as a customer to request a return.' };
    const order = account.orders.find((entry) => entry.id === input?.order?.id);
    const item = order?.items?.find((entry) => entry.id === input?.item?.id);
    if (!order || !item) return { ok: false, error: 'Choose an item from one of your saved orders.' };
    const product = getProductById(item.id);
    const created = createReturnRequestRecord({
      ...input,
      order,
      item: { ...item, vendorId: item.vendorId || product?.vendorId, vendorName: item.vendorName || product?.vendorName },
      product,
      customerId: user.identifier,
      customerName: user.name || account.profile?.fullName,
    }, state.returnRequests, { returnWindowDays: state.returnWindowDays });
    if (!created.request) return { ok: false, error: created.error };
    setState((current) => ({ ...current, returnRequests: [created.request, ...current.returnRequests] }));
    return { ok: true, request: created.request };
  }, [account.orders, account.profile?.fullName, state.returnRequests, state.returnWindowDays, user]);

  const updateReturnRequest = useCallback((requestId, nextStatus, remark = '') => {
    if (!['vendor', 'admin'].includes(user?.role)) return { ok: false, error: 'Only a vendor or Admin can review return requests.' };
    const request = state.returnRequests.find((item) => item.id === requestId);
    if (!request) return { ok: false, error: 'Return request was not found.' };
    const actor = user.role === 'admin' ? 'Admin' : 'Vendor';
    if (user.role === 'vendor' && request.vendorId !== vendor?.id) return { ok: false, error: 'This return request belongs to another vendor.' };
    const result = transitionReturnRequest(request, nextStatus, remark, actor);
    if (!result.updated) return { ok: false, error: result.error };
    setState((current) => ({
      ...current,
      returnRequests: current.returnRequests.map((item) => item.id === requestId ? result.request : item),
    }));
    return { ok: true, request: result.request };
  }, [state.returnRequests, user, vendor?.id]);

  const escalateReturnRequest = useCallback((requestId) => {
    if (user?.role !== 'customer') return { ok: false, error: 'Only the customer can escalate this request.' };
    const request = state.returnRequests.find((item) => item.id === requestId);
    if (!request || request.customerId !== String(user.identifier || '').toLowerCase()) return { ok: false, error: 'Return request was not found.' };
    if (request.escalated) return { ok: false, error: 'This request has already been escalated.' };
    const at = new Date().toISOString();
    const updated = {
      ...request,
      escalated: true,
      updatedAt: at,
      history: [...(request.history || []), { status: request.status, remark: 'Customer escalated this request for Admin review.', actor: user.name || 'Customer', at }],
    };
    setState((current) => ({
      ...current,
      returnRequests: current.returnRequests.map((item) => item.id === requestId ? updated : item),
    }));
    return { ok: true, request: updated };
  }, [state.returnRequests, user]);

  const requestPayout = useCallback(({ amount, method, destinationLabel }) => {
    if (user?.role !== 'vendor' || !vendor) return { ok: false, error: 'Only an authenticated vendor can request a payout.' };
    const earnings = getVendorEarnings(vendor.id);
    const created = createPayoutRequestRecord({
      vendorId: vendor.id,
      vendorName: vendor.name,
      amount,
      method,
      destinationLabel,
      availableBalance: earnings.availableBalance,
    });
    if (!created.request) return { ok: false, error: created.error };
    setState((current) => ({ ...current, payoutRequests: [created.request, ...current.payoutRequests] }));
    return { ok: true, request: created.request };
  }, [getVendorEarnings, user?.role, vendor]);

  const reviewPayoutRequest = useCallback((requestId, nextStatus, reason = '') => {
    if (user?.role !== 'admin') return { ok: false, error: 'Only an Admin can review payout requests.' };
    const request = state.payoutRequests.find((item) => item.id === requestId);
    if (!request) return { ok: false, error: 'Payout request was not found.' };
    if (['Approved', 'Processing', 'Completed'].includes(nextStatus)) {
      const earnings = getVendorEarnings(request.vendorId);
      const requestIsReserved = ['Requested', 'Under Review', 'Approved', 'Processing'].includes(request.status);
      const otherReserved = Math.max(0, earnings.reservedPayouts - (requestIsReserved ? Number(request.amount || 0) : 0));
      const remainingSettlementCapacity = earnings.netEarnings - earnings.totalPaidOut - otherReserved;
      if (Number(request.amount || 0) > remainingSettlementCapacity) {
        return { ok: false, error: 'Current refund deductions leave insufficient settled earnings for this payout.' };
      }
    }
    const result = transitionPayoutRequest(request, nextStatus, reason, 'Admin');
    if (!result.updated) return { ok: false, error: result.error };
    setState((current) => ({
      ...current,
      payoutRequests: current.payoutRequests.map((item) => item.id === requestId ? result.request : item),
    }));
    return { ok: true, request: result.request };
  }, [getVendorEarnings, state.payoutRequests, user?.role]);

  const setCommissionRate = useCallback((nextRate) => {
    if (user?.role !== 'admin') return { ok: false, error: 'Only an Admin can configure commission.' };
    const rate = Number(nextRate);
    if (!Number.isFinite(rate) || rate < 0 || rate > 30) return { ok: false, error: 'Commission must be between 0% and 30%.' };
    setState((current) => ({ ...current, commissionRate: rate }));
    return { ok: true };
  }, [user?.role]);

  const setReturnWindowDays = useCallback((nextDays) => {
    if (user?.role !== 'admin') return { ok: false, error: 'Only an Admin can configure the return window.' };
    const days = Number(nextDays);
    if (!Number.isInteger(days) || days < 1 || days > 60) return { ok: false, error: 'The return window must be between 1 and 60 days.' };
    setState((current) => ({ ...current, returnWindowDays: days }));
    return { ok: true };
  }, [user?.role]);

  const value = useMemo(() => ({
    ...state,
    vendorId: vendor?.id || null,
    returnWindowDays: state.returnWindowDays,
    returnRequests: state.returnRequests,
    payoutRequests: state.payoutRequests,
    getVendorEarnings,
    createReturnRequest,
    updateReturnRequest,
    escalateReturnRequest,
    requestPayout,
    reviewPayoutRequest,
    setCommissionRate,
    setReturnWindowDays,
  }), [state, vendor?.id, getVendorEarnings, createReturnRequest, updateReturnRequest, escalateReturnRequest, requestPayout, reviewPayoutRequest, setCommissionRate, setReturnWindowDays]);

  return <CommerceContext.Provider value={value}>{children}</CommerceContext.Provider>;
}