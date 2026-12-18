import { useCallback, useEffect, useMemo, useState } from 'react';
import { PrescriptionContext } from './prescriptionStore.js';
const STORAGE_KEY = 'sanjeevani_prescription_workflow_v1';

function loadRecords() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function PrescriptionProvider({ children }) {
  const [prescriptions, setPrescriptions] = useState(loadRecords);
  const [documentSessions, setDocumentSessions] = useState({});

  useEffect(() => {
    try {
      // Only document metadata and mock references are persisted. File bytes stay in memory.
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prescriptions));
    } catch {
      // Keep the current session functional if browser storage is unavailable.
    }
  }, [prescriptions]);

  const createTasks = useCallback(({ order, customer, items, documents, notes = '' }) => {
    const now = new Date().toISOString();
    const created = items.map((item) => {
      const associated = documents.filter((document) => document.associatedProductIds.includes(item.id));
      const prescriptionId = `RX-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
      return {
        id: prescriptionId,
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        orderId: order.id,
        orderGroupId: order.id,
        vendorId: item.vendorId,
        vendorName: item.vendorName,
        productId: item.id,
        productName: item.name,
        brand: item.brand || '',
        strength: item.strength || item.unit || '',
        dosageForm: item.dosageForm || 'Not specified',
        composition: item.composition || item.genericName || item.name,
        quantity: Number(item.quantity || 1),
        unitPrice: Number(item.price || 0),
        submittedAt: now,
        status: 'Pending Verification',
        notes,
        remarks: '',
        reviewerId: '',
        reviewedAt: '',
        documents: associated.map(({ id, name, type, size, associatedProductIds }) => ({ id, name, type, size, associatedProductIds })),
        history: [{ status: 'Submitted', actor: customer.name, date: now, note: 'Prescription document submitted for pharmacy review.' }, { status: 'Pending Verification', actor: 'Sanjeevani marketplace', date: now, note: 'Waiting for authorised pharmacy staff.' }],
      };
    });
    setPrescriptions((current) => [...created, ...current]);
    setDocumentSessions((current) => ({
      ...current,
      ...Object.fromEntries(documents.map((document) => [document.id, { url: document.url, file: document.file }])) ,
    }));
    return created;
  }, []);

  const reviewPrescription = useCallback((id, status, { reviewer, remarks }) => {
    const reviewedAt = new Date().toISOString();
    setPrescriptions((current) => current.map((record) => record.id !== id ? record : {
      ...record,
      status,
      remarks,
      reviewerId: reviewer,
      reviewedAt,
      history: [...record.history, { status, actor: reviewer, date: reviewedAt, note: remarks }],
    }));
  }, []);

  const reuploadPrescription = useCallback((id, document, customerName) => {
    const submittedAt = new Date().toISOString();
    setPrescriptions((current) => current.map((record) => record.id !== id ? record : {
      ...record,
      status: 'Pending Verification',
      submittedAt,
      remarks: '',
      reviewerId: '',
      reviewedAt: '',
      documents: [{ id: document.id, name: document.name, type: document.type, size: document.size, associatedProductIds: [record.productId] }],
      history: [...record.history, { status: 'Submitted', actor: customerName, date: submittedAt, note: 'Replacement prescription document uploaded.' }, { status: 'Pending Verification', actor: 'Sanjeevani marketplace', date: submittedAt, note: 'Waiting for authorised pharmacy staff.' }],
    }));
    setDocumentSessions((current) => ({ ...current, [document.id]: { url: document.url, file: document.file } }));
  }, []);

  const markItemRemoved = useCallback((productId, actor = 'Customer') => {
    const date = new Date().toISOString();
    setPrescriptions((current) => current.map((record) => record.productId !== productId || ['Approved', 'Item Removed'].includes(record.status) ? record : {
      ...record,
      status: 'Item Removed',
      remarks: 'Customer removed this item from the unpaid order group.',
      history: [...record.history, { status: 'Item Removed', actor, date, note: 'Item removed from the unpaid order group.' }],
    }));
  }, []);

  const contextValue = useMemo(() => ({
    prescriptions,
    documentSessions,
    createTasks,
    reviewPrescription,
    reuploadPrescription,
    markItemRemoved,
  }), [prescriptions, documentSessions, createTasks, reviewPrescription, reuploadPrescription, markItemRemoved]);

  return <PrescriptionContext.Provider value={contextValue}>{children}</PrescriptionContext.Provider>;
}

