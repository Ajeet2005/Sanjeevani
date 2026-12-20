export const DEMO_VENDOR_ORDER_SEEDS = [
  { id: 'ORD-2841', name: 'Cetirizine, Vitamin C, ORS (3 items)', customer: 'Maya Shrestha', amount: 1280, date: '14 Dec 2026, 10:42 AM', status: 'Needs fulfilment', paymentMethod: 'Khalti', deliveryArea: 'Lazimpat, Kathmandu', paymentStatus: 'Paid', commissionRate: 10, vendorId: 'vendor-everest' },
  { id: 'ORD-2838', name: 'Digital thermometer (1 item)', customer: 'Rohan Karki', amount: 420, date: '14 Dec 2026, 9:18 AM', status: 'Preparing', paymentMethod: 'Khalti', deliveryArea: 'Jawalakhel, Lalitpur', paymentStatus: 'Paid', commissionRate: 10, vendorId: 'vendor-everest' },
  { id: 'ORD-2829', name: 'Vitamin C and ORS (2 items)', customer: 'Anisha Rai', amount: 690, date: '13 Dec 2026, 4:36 PM', status: 'Ready for pickup', paymentMethod: 'Khalti', deliveryArea: 'New Road, Pokhara', paymentStatus: 'Paid', commissionRate: 10, vendorId: 'vendor-everest' },
  { id: 'ORD-2816', name: 'First-aid supplies (4 items)', customer: 'Suman Gurung', amount: 2150, date: '13 Dec 2026, 11:05 AM', status: 'Completed', paymentMethod: 'Khalti', deliveryArea: 'Suryabinayak, Bhaktapur', paymentStatus: 'Paid', commissionRate: 10, vendorId: 'vendor-everest' },
  { id: 'ORD-2809', name: 'Everyday care bundle (3 items)', customer: 'Pratiksha K.C.', amount: 860, date: '12 Dec 2026, 2:24 PM', status: 'Preparing', paymentMethod: 'Khalti', deliveryArea: 'Baneshwor, Kathmandu', paymentStatus: 'Paid', commissionRate: 10, vendorId: 'vendor-everest' },
];

export const VENDOR_ORDERS_STORAGE_KEY = 'sanjeevani_workspace_demo_v2_vendor_vendorOrders';

export function getWorkspaceVendorOrderSeedRows() {
  return DEMO_VENDOR_ORDER_SEEDS.map((row) => Object.fromEntries(
    Object.entries(row).filter(([key]) => !['paymentStatus', 'commissionRate', 'vendorId'].includes(key)),
  ));
}

export function readDemoVendorOrderRows(vendorId, storage = globalThis.localStorage) {
  try {
    const vendorSpecificRows = storage?.getItem(`sanjeevani_workspace_demo_v2_vendor_${vendorId}_vendorOrders`);
    if (vendorSpecificRows) {
      const parsed = JSON.parse(vendorSpecificRows);
      if (Array.isArray(parsed)) return parsed.map((row) => ({
        ...row,
        vendorId: row.vendorId || vendorId,
        paymentStatus: row.paymentStatus || 'Paid',
        commissionRate: row.commissionRate ?? 10,
      }));
    }
    const saved = storage?.getItem(VENDOR_ORDERS_STORAGE_KEY);
    if (saved) {
      const rows = JSON.parse(saved);
      if (Array.isArray(rows)) {
        return rows
          .map((row) => ({
            ...row,
            vendorId: row.vendorId || 'vendor-everest',
            paymentStatus: row.paymentStatus || 'Paid',
            commissionRate: row.commissionRate ?? 10,
          }))
          .filter((row) => row.vendorId === vendorId);
      }
    }
  } catch {
    return DEMO_VENDOR_ORDER_SEEDS.filter((row) => row.vendorId === vendorId);
  }
  return DEMO_VENDOR_ORDER_SEEDS.filter((row) => row.vendorId === vendorId);
}
