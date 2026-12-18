export const DEMO_VENDOR_DIRECTORY = [
  { id: 'vendor-everest', name: 'Everest Community Pharmacy', email: 'partners@everestpharmacy.example', location: 'Kathmandu' },
  { id: 'vendor-pokhara', name: 'Pokhara Family Medical', email: 'contact@pokharafamily.example', location: 'Pokhara' },
  { id: 'vendor-biratnagar', name: 'Biratnagar Wellness Pharmacy', email: 'partners@biratwellness.example', location: 'Biratnagar' },
];

export function getDemoVendor(identifier = '') {
  const email = String(identifier).trim().toLowerCase();
  return DEMO_VENDOR_DIRECTORY.find((vendor) => vendor.email === email)
    || DEMO_VENDOR_DIRECTORY.find((vendor) => email.includes(vendor.id.replace('vendor-', '')))
    || DEMO_VENDOR_DIRECTORY[0];
}
