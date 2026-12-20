import { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useAuth } from '../../context/authStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { useAccount } from '../../context/accountStore.js';
import { getDemoVendor } from '../../data/prescriptionVendors.js';
import { getWorkspaceVendorOrderSeedRows } from '../../data/vendorOrderSeeds.js';
import { canReviewOrderItem } from '../../utils/orderFlow.js';
import vendorWorkspacePhoto from '../../assets/images/auth/vendor-register.jpg';
import VendorAdvertisingPage from './VendorAdvertisingPage.jsx';
import AdminAdvertisingPage from './AdminAdvertisingPage.jsx';

const STORAGE_PREFIX = 'sanjeevani_workspace_';

const SEED = {
  vendorProducts: [
    { id: 'VP-1042', name: 'Cetirizine 10mg Tablets', category: 'Allergy care', price: 110, stock: 86, status: 'Active' },
    { id: 'VP-1038', name: 'Digital Thermometer', category: 'Health devices', price: 420, stock: 12, status: 'Active' },
    { id: 'VP-1031', name: 'Vitamin C 500mg', category: 'Wellness', price: 350, stock: 7, status: 'Low stock' },
    { id: 'VP-1024', name: 'Sterile Gauze Dressing', category: 'First aid', price: 95, stock: 0, status: 'Out of stock' },
    { id: 'VP-1017', name: 'ORS Sachets', category: 'Everyday care', price: 35, stock: 124, status: 'Active' },
  ],
  vendorOrders: [
    { id: 'ORD-2841', name: 'Order · 3 items', customer: 'Maya Shrestha', amount: 1280, date: 'Today, 10:42 AM', status: 'Needs fulfilment' },
    { id: 'ORD-2838', name: 'Order · 1 item', customer: 'Rohan Karki', amount: 420, date: 'Today, 9:18 AM', status: 'Preparing' },
    { id: 'ORD-2829', name: 'Order · 2 items', customer: 'Anisha Rai', amount: 690, date: 'Yesterday', status: 'Ready for pickup' },
    { id: 'ORD-2816', name: 'Order · 4 items', customer: 'Suman Gurung', amount: 2150, date: 'Yesterday', status: 'Completed' },
  ],
  vendorRentals: [
    { id: 'REN-0724', name: 'Wheelchair · 7 days', customer: 'Kiran Thapa', amount: 2450, date: 'Starts 18 Dec', status: 'Request received' },
    { id: 'REN-0721', name: 'Oxygen concentrator · 3 days', customer: 'Nima Lama', amount: 5100, date: 'Starts 17 Dec', status: 'Confirmed' },
    { id: 'REN-0716', name: 'Hospital bed · 14 days', customer: 'Asha K.C.', amount: 12600, date: 'Return due 20 Dec', status: 'On rent' },
  ],
  vendorPromotions: [
    { id: 'PR-204', name: 'Everyday wellness picks', type: 'Product offer', reach: '128 views', status: 'Active' },
    { id: 'PR-198', name: 'Winter care essentials', type: 'Store collection', reach: '84 views', status: 'Scheduled' },
  ],
  vendorReviews: [
    { id: 'RV-552', name: '“Quick delivery and careful packing.”', customer: 'S. Poudel', date: '12 Dec 2026', status: 'Needs reply' },
    { id: 'RV-549', name: '“The item matched the description.”', customer: 'B. Joshi', date: '10 Dec 2026', status: 'Replied' },
    { id: 'RV-541', name: '“Helpful order updates.”', customer: 'P. Rai', date: '08 Dec 2026', status: 'Needs reply' },
  ],
  adminCustomers: [
    { id: 'CUS-8024', name: 'Maya Shrestha', email: 'maya.s@example.com', location: 'Kathmandu', orders: 12, status: 'Active' },
    { id: 'CUS-8023', name: 'Rohan Karki', email: 'rohan.k@example.com', location: 'Lalitpur', orders: 7, status: 'Active' },
    { id: 'CUS-8022', name: 'Anisha Rai', email: 'anisha.r@example.com', location: 'Pokhara', orders: 4, status: 'Active' },
    { id: 'CUS-8019', name: 'Suman Gurung', email: 'suman.g@example.com', location: 'Bhaktapur', orders: 2, status: 'Review needed' },
  ],
  adminVendors: [
    { id: 'VEN-302', name: 'Everest Community Pharmacy', type: 'Licensed pharmacy', location: 'Kathmandu', joined: '10 Dec 2026', status: 'Verified' },
    { id: 'VEN-301', name: 'Lalitpur Mobility Care', type: 'Equipment supplier', location: 'Lalitpur', joined: '09 Dec 2026', status: 'Review needed' },
    { id: 'VEN-298', name: 'Pokhara Family Medical', type: 'Licensed pharmacy', location: 'Pokhara', joined: '06 Dec 2026', status: 'Verified' },
  ],
  adminOrders: [
    { id: 'ORD-2841', name: 'Medicine order · 3 items', customer: 'Maya Shrestha', vendor: 'Everest Community Pharmacy', amount: 1280, status: 'Processing' },
    { id: 'ORD-2840', name: 'Wellness order · 2 items', customer: 'Kiran Thapa', vendor: 'Pokhara Family Medical', amount: 860, status: 'Dispatched' },
    { id: 'ORD-2838', name: 'Device order · 1 item', customer: 'Rohan Karki', vendor: 'Everest Community Pharmacy', amount: 420, status: 'Delivered' },
  ],
  adminRentals: [
    { id: 'REN-0724', name: 'Wheelchair · 7 days', customer: 'Kiran Thapa', vendor: 'Lalitpur Mobility Care', amount: 2450, status: 'Requested' },
    { id: 'REN-0721', name: 'Oxygen concentrator · 3 days', customer: 'Nima Lama', vendor: 'Everest Medical Supply', amount: 5100, status: 'Active' },
  ],
  adminPayments: [
    { id: 'PAY-6217', name: 'Order payment · ORD-2841', party: 'Maya Shrestha', amount: 1280, method: 'Khalti', status: 'Settled' },
    { id: 'PAY-6216', name: 'Order payment · ORD-2840', party: 'Kiran Thapa', amount: 860, method: 'Khalti', status: 'Processing' },
    { id: 'PAY-6212', name: 'Rental deposit · REN-0721', party: 'Nima Lama', amount: 5000, method: 'Khalti', status: 'Refundable deposit' },
  ],
  adminAds: [
    { id: 'AD-117', name: 'Winter wellness awareness', placement: 'Medicine listings', reach: '3,420 impressions', status: 'Active' },
    { id: 'AD-114', name: 'Verified pharmacy spotlight', placement: 'Marketplace home', reach: '2,180 impressions', status: 'In review' },
  ],
  adminReports: [
    { id: 'REP-082', name: 'Vendor listing concern', submittedBy: 'Customer · CUS-8024', date: 'Today', status: 'Open' },
    { id: 'REP-079', name: 'Delivery update request', submittedBy: 'Customer · CUS-7998', date: 'Yesterday', status: 'Resolved' },
  ],
};

const DEMO_SEED = {
  ...SEED,
  vendorProducts: [
    { id: 'VP-1042', name: 'Cetirizine 10 mg tablets', category: 'Allergy care', price: 110, stock: 86, status: 'Active', sku: 'MED-1042', brand: 'Generic', updated: '12 Dec 2026' },
    { id: 'VP-1038', name: 'Digital thermometer', category: 'Health devices', price: 420, stock: 12, status: 'Active', sku: 'DEV-1038', brand: 'CareSense', updated: '11 Dec 2026' },
    { id: 'VP-1031', name: 'Vitamin C 500 mg tablets', category: 'Nutrition & supplements', price: 350, stock: 7, status: 'Low stock', sku: 'SUP-1031', brand: 'DailyWell', updated: '10 Dec 2026' },
    { id: 'VP-1024', name: 'Sterile gauze dressing, 10 cm', category: 'First aid', price: 95, stock: 0, status: 'Out of stock', sku: 'FAD-1024', brand: 'CareBasics', updated: '08 Dec 2026' },
    { id: 'VP-1017', name: 'ORS sachets, 20.5 g', category: 'Everyday care', price: 35, stock: 124, status: 'Active', sku: 'MED-1017', brand: 'Generic', updated: '07 Dec 2026' },
  ],
  adminProducts: [
    { id: 'PL-9102', name: 'Cetirizine 10 mg tablets', vendor: 'Everest Community Pharmacy', category: 'Allergy care', price: 110, stock: 86, status: 'Active', sku: 'MED-1042', brand: 'Generic', listed: '12 Dec 2026' },
    { id: 'PL-9098', name: 'Digital thermometer', vendor: 'Lalitpur Mobility Care', category: 'Health devices', price: 420, stock: 12, status: 'Active', sku: 'DEV-1038', brand: 'CareSense', listed: '11 Dec 2026' },
    { id: 'PL-9091', name: 'Vitamin C 500 mg tablets', vendor: 'Pokhara Family Medical', category: 'Nutrition & supplements', price: 350, stock: 7, status: 'Review needed', sku: 'SUP-1031', brand: 'DailyWell', listed: '10 Dec 2026' },
    { id: 'PL-9084', name: 'Sterile gauze dressing, 10 cm', vendor: 'Janakpur Care Supplies', category: 'First aid', price: 95, stock: 0, status: 'Out of stock', sku: 'FAD-1024', brand: 'CareBasics', listed: '08 Dec 2026' },
    { id: 'PL-9077', name: 'ORS sachets, 20.5 g', vendor: 'Biratnagar Wellness Pharmacy', category: 'Everyday care', price: 35, stock: 124, status: 'Active', sku: 'MED-1017', brand: 'Generic', listed: '07 Dec 2026' },
  ],
  vendorOrders: getWorkspaceVendorOrderSeedRows(),
  vendorRentals: [
    { id: 'REN-0724', name: 'Foldable wheelchair, 7 days', customer: 'Kiran Thapa', amount: 2450, securityDeposit: 8000, date: '18-25 Dec 2026', status: 'Request received', pickupArea: 'Kupondole, Lalitpur' },
    { id: 'REN-0721', name: 'Oxygen concentrator, 3 days', customer: 'Nima Lama', amount: 5100, securityDeposit: 15000, date: '17-20 Dec 2026', status: 'Confirmed', pickupArea: 'Maharajgunj, Kathmandu' },
    { id: 'REN-0716', name: 'Adjustable hospital bed, 14 days', customer: 'Asha K.C.', amount: 12600, securityDeposit: 25000, date: '06-20 Dec 2026', status: 'On rent', pickupArea: 'Bharatpur, Chitwan' },
    { id: 'REN-0712', name: 'Walking frame, 10 days', customer: 'Bikash Shahi', amount: 1800, securityDeposit: 4000, date: '16-26 Dec 2026', status: 'Request received', pickupArea: 'Dharan, Sunsari' },
    { id: 'REN-0708', name: 'Portable suction unit, 5 days', customer: 'Sabina Maharjan', amount: 4250, securityDeposit: 12000, date: '15-20 Dec 2026', status: 'Confirmed', pickupArea: 'Patan, Lalitpur' },
  ],
  vendorPromotions: [
    { id: 'PR-204', name: 'Everyday wellness picks', type: 'Product collection', reach: '1,284 views', status: 'Active', starts: '01 Dec 2026', ends: '31 Dec 2026' },
    { id: 'PR-198', name: 'Winter care essentials', type: 'Store collection', reach: '842 views', status: 'Scheduled', starts: '18 Dec 2026', ends: '05 Jan 2027' },
    { id: 'PR-193', name: 'First-aid cabinet basics', type: 'Product offer', reach: '2,106 views', status: 'Active', starts: '05 Dec 2026', ends: '20 Dec 2026' },
    { id: 'PR-187', name: 'Home monitoring devices', type: 'Featured collection', reach: '1,572 views', status: 'Paused', starts: '20 Nov 2026', ends: '15 Dec 2026' },
    { id: 'PR-181', name: 'Daily nutrition essentials', type: 'Store collection', reach: '694 views', status: 'Draft', starts: '22 Dec 2026', ends: '10 Jan 2027' },
  ],
  vendorReviews: [
    { id: 'RV-552', name: 'Order arrived on time and the items were packed carefully.', customer: 'Sanjay Poudel', date: '12 Dec 2026', status: 'Needs reply', product: 'Everyday care bundle', orderId: 'ORD-2798', rating: 5 },
    { id: 'RV-549', name: 'The thermometer matched the listing and was easy to collect.', customer: 'Binita Joshi', date: '10 Dec 2026', status: 'Replied', product: 'Digital thermometer', orderId: 'ORD-2786', rating: 4, reply: 'Thanks for sharing this, Binita. We are glad collection was straightforward and the listing matched your expectations.' },
    { id: 'RV-541', name: 'I received a clear update when my order was ready.', customer: 'Prabin Rai', date: '08 Dec 2026', status: 'Needs reply', product: 'First-aid supplies', orderId: 'ORD-2761', rating: 5 },
    { id: 'RV-536', name: 'One item was missing from the package; support resolved it.', customer: 'Nisha Tamang', date: '06 Dec 2026', status: 'Replied', product: 'Wellness order', orderId: 'ORD-2744', rating: 3, reply: 'We are sorry the order arrived incomplete, Nisha. Thank you for letting us resolve the missing item with you.' },
    { id: 'RV-529', name: 'Good selection and helpful order tracking.', customer: 'Amit Shrestha', date: '03 Dec 2026', status: 'Needs reply', product: 'Everyday care items', orderId: 'ORD-2718', rating: 4 },
  ],
  adminCustomers: [
    { id: 'CUS-8024', name: 'Maya Shrestha', email: 'maya.shrestha@example.com', phone: '+977 980-110-2481', location: 'Kathmandu', orders: 12, joined: '18 Sep 2026', lastOrder: '14 Dec 2026', status: 'Active' },
    { id: 'CUS-8023', name: 'Rohan Karki', email: 'rohan.karki@example.com', phone: '+977 981-204-6630', location: 'Lalitpur', orders: 7, joined: '02 Oct 2026', lastOrder: '14 Dec 2026', status: 'Active' },
    { id: 'CUS-8022', name: 'Anisha Rai', email: 'anisha.rai@example.com', phone: '+977 984-337-1902', location: 'Pokhara', orders: 4, joined: '21 Oct 2026', lastOrder: '13 Dec 2026', status: 'Active' },
    { id: 'CUS-8019', name: 'Suman Gurung', email: 'suman.gurung@example.com', phone: '+977 986-751-4038', location: 'Bhaktapur', orders: 2, joined: '11 Nov 2026', lastOrder: '05 Dec 2026', status: 'Review needed' },
    { id: 'CUS-8014', name: 'Pratiksha K.C.', email: 'pratiksha.kc@example.com', phone: '+977 980-663-5721', location: 'Chitwan', orders: 9, joined: '09 Aug 2026', lastOrder: '12 Dec 2026', status: 'Active' },
  ],
  adminVendors: [
    { id: 'VEN-302', name: 'Everest Community Pharmacy', type: 'Licensed pharmacy', location: 'Kathmandu', email: 'partners@everestpharmacy.example', phone: '+977 1-591-2480', licenseNumber: 'DEMO-DDA-2048', panNumber: 'DEMO-PAN-60400001', joined: '10 Dec 2026', verifiedOn: '12 Dec 2026', status: 'Verified' },
    { id: 'VEN-301', name: 'Lalitpur Mobility Care', type: 'Equipment supplier', location: 'Lalitpur', email: 'hello@mobilitycare.example', phone: '+977 1-552-1864', licenseNumber: 'DEMO-SUP-0187', panNumber: 'DEMO-PAN-60400002', joined: '09 Dec 2026', documents: '2 files submitted', status: 'Review needed' },
    { id: 'VEN-298', name: 'Pokhara Family Medical', type: 'Licensed pharmacy', location: 'Pokhara', email: 'contact@pokharafamily.example', phone: '+977 61-532-810', licenseNumber: 'DEMO-DDA-1935', panNumber: 'DEMO-PAN-60400003', joined: '06 Dec 2026', verifiedOn: '08 Dec 2026', status: 'Verified' },
    { id: 'VEN-294', name: 'Janakpur Care Supplies', type: 'Equipment supplier', location: 'Janakpur', email: 'team@janakpurcare.example', phone: '+977 41-590-317', licenseNumber: 'DEMO-SUP-0241', panNumber: 'DEMO-PAN-60400004', joined: '04 Dec 2026', documents: '3 files submitted', status: 'Review needed' },
    { id: 'VEN-289', name: 'Biratnagar Wellness Pharmacy', type: 'Licensed pharmacy', location: 'Biratnagar', email: 'partners@biratwellness.example', phone: '+977 21-574-206', licenseNumber: 'DEMO-DDA-1882', panNumber: 'DEMO-PAN-60400005', joined: '29 Nov 2026', verifiedOn: '02 Dec 2026', status: 'Verified' },
  ],
  adminVerifications: [
    { id: 'APP-318', name: 'Janakpur Care Supplies', type: 'Equipment supplier', location: 'Janakpur', email: 'team@janakpurcare.example', phone: '+977 41-590-317', licenseNumber: 'DEMO-SUP-0318', panNumber: 'DEMO-PAN-60400318', joined: '14 Dec 2026', documents: '3 files submitted', status: 'Review needed' },
    { id: 'APP-316', name: 'Birgunj Family Pharmacy', type: 'Licensed pharmacy', location: 'Birgunj', email: 'partners@birgunjfamily.example', phone: '+977 51-590-248', licenseNumber: 'DEMO-DDA-2216', panNumber: 'DEMO-PAN-60400316', joined: '13 Dec 2026', documents: '4 files submitted', status: 'Review needed' },
    { id: 'APP-313', name: 'Dharan Mobility Services', type: 'Equipment supplier', location: 'Dharan', email: 'hello@dharanmobility.example', phone: '+977 25-590-612', licenseNumber: 'DEMO-SUP-0313', panNumber: 'DEMO-PAN-60400313', joined: '12 Dec 2026', documents: '2 files submitted', status: 'Review needed' },
    { id: 'APP-309', name: 'Butwal Community Pharmacy', type: 'Licensed pharmacy', location: 'Butwal', email: 'team@butwalcommunity.example', phone: '+977 71-590-482', licenseNumber: 'DEMO-DDA-2209', panNumber: 'DEMO-PAN-60400309', joined: '11 Dec 2026', documents: '4 files submitted', status: 'Review needed' },
    { id: 'APP-304', name: 'Nepal Homecare Equipment', type: 'Equipment supplier', location: 'Kathmandu', email: 'support@nepalhomecare.example', phone: '+977 1-590-704', licenseNumber: 'DEMO-SUP-0304', panNumber: 'DEMO-PAN-60400304', joined: '10 Dec 2026', documents: '3 files submitted', status: 'Review needed' },
  ],
  adminOrders: [
    { id: 'ORD-2841', name: 'Cetirizine, Vitamin C, ORS (3 items)', customer: 'Maya Shrestha', vendor: 'Everest Community Pharmacy', amount: 1280, payment: 'Khalti', placed: '14 Dec 2026, 10:42 AM', deliveryArea: 'Lazimpat, Kathmandu', status: 'Processing' },
    { id: 'ORD-2840', name: 'Nutrition and wellness products (2 items)', customer: 'Kiran Thapa', vendor: 'Pokhara Family Medical', amount: 860, payment: 'Khalti', placed: '14 Dec 2026, 9:56 AM', deliveryArea: 'Lakeside, Pokhara', status: 'Dispatched' },
    { id: 'ORD-2838', name: 'Digital thermometer (1 item)', customer: 'Rohan Karki', vendor: 'Everest Community Pharmacy', amount: 420, payment: 'Khalti', placed: '13 Dec 2026, 5:22 PM', deliveryArea: 'Jawalakhel, Lalitpur', status: 'Delivered' },
    { id: 'ORD-2832', name: 'First-aid supplies (4 items)', customer: 'Anisha Rai', vendor: 'Biratnagar Wellness Pharmacy', amount: 1740, payment: 'Khalti', placed: '13 Dec 2026, 1:08 PM', deliveryArea: 'New Road, Kathmandu', status: 'Processing' },
    { id: 'ORD-2827', name: 'Home monitoring device (1 item)', customer: 'Suman Gurung', vendor: 'Lalitpur Mobility Care', amount: 3250, payment: 'Khalti', placed: '12 Dec 2026, 11:31 AM', deliveryArea: 'Suryabinayak, Bhaktapur', status: 'Dispatched' },
  ],
  adminRentals: [
    { id: 'REN-0724', name: 'Foldable wheelchair, 7 days', customer: 'Kiran Thapa', vendor: 'Lalitpur Mobility Care', amount: 2450, securityDeposit: 8000, schedule: '18-25 Dec 2026', location: 'Kupondole, Lalitpur', status: 'Requested' },
    { id: 'REN-0721', name: 'Oxygen concentrator, 3 days', customer: 'Nima Lama', vendor: 'Everest Community Pharmacy', amount: 5100, securityDeposit: 15000, schedule: '17-20 Dec 2026', location: 'Maharajgunj, Kathmandu', status: 'Active' },
    { id: 'REN-0716', name: 'Adjustable hospital bed, 14 days', customer: 'Asha K.C.', vendor: 'Pokhara Family Medical', amount: 12600, securityDeposit: 25000, schedule: '06-20 Dec 2026', location: 'Bharatpur, Chitwan', status: 'Active' },
    { id: 'REN-0712', name: 'Walking frame, 10 days', customer: 'Bikash Shahi', vendor: 'Janakpur Care Supplies', amount: 1800, securityDeposit: 4000, schedule: '16-26 Dec 2026', location: 'Dharan, Sunsari', status: 'Requested' },
    { id: 'REN-0708', name: 'Portable suction unit, 5 days', customer: 'Sabina Maharjan', vendor: 'Lalitpur Mobility Care', amount: 4250, securityDeposit: 12000, schedule: '15-20 Dec 2026', location: 'Patan, Lalitpur', status: 'Completed' },
  ],
  adminPayments: [
    { id: 'PAY-6217', name: 'Order payment ORD-2841', party: 'Maya Shrestha', amount: 1280, method: 'Khalti', transactionRef: 'KHL-DEMO-6217', createdAt: '14 Dec 2026, 10:43 AM', relatedOrder: 'ORD-2841', status: 'Settled' },
    { id: 'PAY-6216', name: 'Order payment ORD-2840', party: 'Kiran Thapa', amount: 860, method: 'Khalti', transactionRef: 'KHL-DEMO-6216', createdAt: '14 Dec 2026, 9:57 AM', relatedOrder: 'ORD-2840', status: 'Processing' },
    { id: 'PAY-6212', name: 'Rental security deposit REN-0721', party: 'Nima Lama', amount: 15000, method: 'Khalti', transactionRef: 'KHL-DEMO-6212', createdAt: '13 Dec 2026, 3:14 PM', relatedOrder: 'REN-0721', status: 'Refundable deposit' },
    { id: 'PAY-6209', name: 'Order payment ORD-2838', party: 'Rohan Karki', amount: 420, method: 'Khalti', transactionRef: 'KHL-DEMO-6209', createdAt: '13 Dec 2026, 5:23 PM', relatedOrder: 'ORD-2838', status: 'Settled' },
    { id: 'PAY-6204', name: 'Rental security deposit REN-0716', party: 'Asha K.C.', amount: 25000, method: 'Khalti', transactionRef: 'KHL-DEMO-6204', createdAt: '06 Dec 2026, 8:10 AM', relatedOrder: 'REN-0716', status: 'Refundable deposit' },
  ],
  adminAds: [
    { id: 'AD-117', name: 'Winter wellness essentials', placement: 'Medicine listings', reach: '12,420 impressions', budget: 18000, sponsor: 'Everest Community Pharmacy', starts: '01 Dec 2026', ends: '31 Dec 2026', status: 'Active' },
    { id: 'AD-114', name: 'Verified pharmacy spotlight', placement: 'Marketplace home', reach: '8,180 impressions', budget: 24000, sponsor: 'Pokhara Family Medical', starts: '10 Dec 2026', ends: '24 Dec 2026', status: 'In review' },
    { id: 'AD-109', name: 'Home monitoring devices', placement: 'Health Devices', reach: '5,760 impressions', budget: 12000, sponsor: 'Lalitpur Mobility Care', starts: '05 Dec 2026', ends: '20 Dec 2026', status: 'Active' },
    { id: 'AD-105', name: 'Everyday first-aid collection', placement: 'Category page', reach: '2,340 impressions', budget: 9000, sponsor: 'Biratnagar Wellness Pharmacy', starts: '18 Dec 2026', ends: '05 Jan 2027', status: 'Scheduled' },
    { id: 'AD-101', name: 'Care equipment guide', placement: 'Rental listings', reach: '6,920 impressions', budget: 15000, sponsor: 'Janakpur Care Supplies', starts: '20 Nov 2026', ends: '15 Dec 2026', status: 'Paused' },
  ],
  adminReports: [
    { id: 'REP-082', name: 'Product listing information needs review', submittedBy: 'Maya Shrestha (CUS-8024)', date: '14 Dec 2026, 11:18 AM', relatedId: 'VP-1038', details: 'Customer reports a mismatch between the product listing and package description.', status: 'Open' },
    { id: 'REP-079', name: 'Order delivery status query', submittedBy: 'Kiran Thapa (CUS-7998)', date: '13 Dec 2026, 4:08 PM', relatedId: 'ORD-2816', details: 'Customer asked for clarification on a completed order status.', status: 'Resolved' },
    { id: 'REP-076', name: 'Partner profile document is unclear', submittedBy: 'Admin review queue', date: '12 Dec 2026, 9:40 AM', relatedId: 'VEN-301', details: 'The uploaded business document needs a clearer copy before verification.', status: 'Needs follow-up' },
    { id: 'REP-072', name: 'Campaign placement review', submittedBy: 'Platform moderation', date: '11 Dec 2026, 2:16 PM', relatedId: 'AD-114', details: 'Review the campaign artwork and its selected marketplace placement.', status: 'Under review' },
    { id: 'REP-068', name: 'Refund status follow-up', submittedBy: 'Anisha Rai (CUS-8022)', date: '10 Dec 2026, 10:32 AM', relatedId: 'PAY-6197', details: 'Customer requested an update on a rental deposit refund timeline.', status: 'Open' },
  ],
};

const PAGE_CONFIG = {
  vendor: {
    products: { title: 'Products', subtitle: 'Manage the products listed by your store.', dataKey: 'vendorProducts', columns: ['Product', 'Category', 'Price', 'Stock', 'Status'], addLabel: 'Add product', type: 'products' },
    orders: { title: 'Orders', subtitle: 'Review and fulfil customer purchase orders.', dataKey: 'vendorOrders', columns: ['Order', 'Customer', 'Amount', 'Placed', 'Status'], type: 'orders' },
    rentals: { title: 'Rental Management', subtitle: 'Manage equipment requests, active bookings and returns.', dataKey: 'vendorRentals', columns: ['Rental / booking', 'Customer / listing', 'Booking value / daily rate', 'Schedule / availability', 'Status'], addLabel: 'Add equipment listing', type: 'rentals' },
    inventory: { title: 'Inventory', subtitle: 'Keep stock availability accurate across your listings.', dataKey: 'vendorProducts', columns: ['Product', 'Category', 'Price', 'Stock', 'Status'], addLabel: 'Receive stock', type: 'inventory' },
    promotions: { title: 'Promotions', subtitle: 'Create and track store collections and product offers.', dataKey: 'vendorPromotions', columns: ['Promotion', 'Type', 'Reach', 'Status'], addLabel: 'Create promotion', type: 'promotions' },
    reviews: { title: 'Reviews', subtitle: 'Read customer feedback and manage store replies.', dataKey: 'vendorReviews', columns: ['Review', 'Customer', 'Date', 'Status'], type: 'reviews' },
    analytics: { title: 'Analytics', subtitle: 'Track store revenue, order velocity, and category performance.', type: 'analytics' },
  },
  admin: {
    customers: { title: 'Customer Management', subtitle: 'Review customer accounts and marketplace activity.', dataKey: 'adminCustomers', columns: ['Customer', 'Contact', 'Location', 'Orders', 'Status'], type: 'customers' },
    vendors: { title: 'Vendor Management', subtitle: 'Monitor verified partner accounts and their status.', dataKey: 'adminVendors', columns: ['Business', 'Business type', 'Location', 'Joined', 'Status'], type: 'vendors' },
    'vendor-verification': { title: 'Vendor Verification', subtitle: 'Review business applications and verification documents.', dataKey: 'adminVerifications', columns: ['Business', 'Business type', 'Location', 'Submitted', 'Status'], type: 'verification' },
    products: { title: 'Product Management', subtitle: 'Review marketplace listings and catalog status.', dataKey: 'adminProducts', columns: ['Product', 'Vendor', 'Category', 'Price', 'Stock', 'Status'], type: 'products' },
    orders: { title: 'Order Management', subtitle: 'Monitor purchase orders across the marketplace.', dataKey: 'adminOrders', columns: ['Order', 'Customer', 'Vendor', 'Amount', 'Status'], type: 'orders' },
    rentals: { title: 'Rental Management', subtitle: 'Monitor equipment bookings and refundable deposits.', dataKey: 'adminRentals', columns: ['Booking', 'Customer', 'Vendor', 'Amount', 'Status'], type: 'rentals' },
    payments: { title: 'Payment Management', subtitle: 'Review Khalti order payments and refundable rental deposits.', dataKey: 'adminPayments', columns: ['Payment', 'Account', 'Amount', 'Method', 'Status'], type: 'payments' },
    advertisements: { title: 'Advertisement Management', subtitle: 'Review campaign placements and delivery metrics.', dataKey: 'adminAds', columns: ['Campaign', 'Placement', 'Reach', 'Status'], addLabel: 'Create campaign', type: 'ads' },
    reports: { title: 'Reviews & Reports', subtitle: 'Triage reports and marketplace feedback.', dataKey: 'adminReports', columns: ['Report', 'Submitted by', 'Received', 'Status'], type: 'reports' },
    analytics: { title: 'Platform Analytics', subtitle: 'Monitor marketplace volume, traffic sources, and partner growth.', type: 'analytics' },
  },
};

const ADMIN_HEROES = {
  dashboard: {
    image: 'dashboard-analytics.webp',
    eyebrow: 'PLATFORM OVERVIEW',
    title: 'Control Centre',
    subtitle: 'A clear view of marketplace activity, partner trust, and day-to-day operations.',
  },
  customers: {
    image: 'customers.webp',
    eyebrow: 'CUSTOMER EXPERIENCE',
    title: 'Customer Management',
    subtitle: 'Understand account activity and keep every marketplace interaction in view.',
  },
  vendors: {
    image: 'vendors.webp',
    eyebrow: 'PARTNER NETWORK',
    title: 'Vendor Management',
    subtitle: 'Build a dependable healthcare marketplace with trusted pharmacy and supplier partners.',
  },
  'vendor-verification': {
    image: 'verification.webp',
    eyebrow: 'TRUST & COMPLIANCE',
    title: 'Vendor Verification',
    subtitle: 'Review partner credentials and uphold a reliable standard across the platform.',
  },
  products: {
    image: 'products.webp',
    eyebrow: 'MARKETPLACE CATALOG',
    title: 'Product Management',
    subtitle: 'Keep healthcare listings clear, accurate, and ready for customers to discover.',
  },
  orders: {
    image: 'orders.webp',
    eyebrow: 'ORDER OPERATIONS',
    title: 'Order Management',
    subtitle: 'Follow purchases across pharmacy partners and keep fulfilment moving smoothly.',
  },
  rentals: {
    image: 'rentals.webp',
    eyebrow: 'EQUIPMENT RENTALS',
    title: 'Rental Management',
    subtitle: 'Oversee equipment bookings, schedules, and refundable deposits in one place.',
  },
  payments: {
    image: 'payments.webp',
    eyebrow: 'PAYMENT OPERATIONS',
    title: 'Payment Management',
    subtitle: 'Review Khalti transactions and keep order payments and rental deposits in view.',
  },
  advertisements: {
    image: 'campaigns.webp',
    eyebrow: 'MARKETPLACE GROWTH',
    title: 'Campaign Management',
    subtitle: 'Coordinate placements and understand how marketplace campaigns are performing.',
  },
  reports: {
    image: 'customers.webp',
    eyebrow: 'TRUST & RESOLUTION',
    title: 'Reviews & Reports',
    subtitle: 'Review submitted concerns and keep platform standards clear and consistent.',
  },
  analytics: {
    image: 'dashboard-analytics.webp',
    eyebrow: 'PLATFORM INSIGHTS',
    title: 'Platform Analytics',
    subtitle: 'See marketplace trends, partner growth, and operational performance together.',
  },
};

const RECORD_VISUALS = {
  products: { image: 'products.webp', label: 'CATALOG LISTING' },
  inventory: { image: 'products.webp', label: 'INVENTORY ITEM' },
  orders: { image: 'orders.webp', label: 'ORDER OPERATIONS' },
  rentals: { image: 'rentals.webp', label: 'EQUIPMENT RENTAL' },
  promotions: { image: 'campaigns.webp', label: 'STORE PROMOTION' },
  reviews: { image: 'customers.webp', label: 'CUSTOMER FEEDBACK' },
  customers: { image: 'customers.webp', label: 'CUSTOMER ACCOUNT' },
  vendors: { image: 'vendors.webp', label: 'VENDOR PARTNER' },
  verification: { image: 'verification.webp', label: 'BUSINESS VERIFICATION' },
  payments: { image: 'payments.webp', label: 'PAYMENT RECORD' },
  ads: { image: 'campaigns.webp', label: 'CAMPAIGN' },
  reports: { image: 'customers.webp', label: 'MARKETPLACE REPORT' },
};

const ADMIN_PROFILE_COPY = {
  profile: 'Keep your administrator details accurate and your contact information current.',
  'profile/access': 'Review assigned permissions and understand the scope of your platform access.',
  'settings/notifications': 'Choose which platform events and operational updates reach you.',
  'settings/appearance': 'Set workspace language and display preferences for comfortable daily use.',
  'settings/security': 'Protect platform access with strong credentials and verification controls.',
  'settings/sessions': 'Review recent sign-ins and manage active devices securely.',
};

const PROFILE_LINKS = {
  vendor: [
    ['Personal Information', '/vendor/profile'],
    ['Store Profile', '/vendor/profile/store'],
    ['Business Verification', '/vendor/profile/verification'],
    ['Notifications', '/vendor/settings/notifications'],
    ['Language & Appearance', '/vendor/settings/appearance'],
    ['Password & Security', '/vendor/settings/security'],
    ['Login Activity & Sessions', '/vendor/settings/sessions'],
  ],
  admin: [
    ['Personal Information', '/admin/profile'],
    ['Admin Role & Access', '/admin/profile/access'],
    ['Notifications', '/admin/settings/notifications'],
    ['Language & Appearance', '/admin/settings/appearance'],
    ['Password & Security', '/admin/settings/security'],
    ['Login Activity & Sessions', '/admin/settings/sessions'],
  ],
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function readStored(key, fallback) {
  try {
    const stored = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

const REQUIRED_ROW_FIELDS = {
  products: ['id', 'name', 'category', 'price', 'stock', 'status'],
  inventory: ['id', 'name', 'category', 'price', 'stock', 'status'],
  orders: ['id', 'name', 'customer', 'amount', 'status'],
  rentals: ['id', 'name', 'customer', 'amount', 'status'],
  promotions: ['id', 'name', 'type', 'reach', 'status'],
  reviews: ['id', 'name', 'customer', 'date', 'status', 'product', 'rating'],
  customers: ['id', 'name', 'email', 'location', 'orders', 'status'],
  vendors: ['id', 'name', 'type', 'location', 'joined', 'status'],
  verification: ['id', 'name', 'type', 'location', 'joined', 'status'],
  payments: ['id', 'name', 'party', 'amount', 'method', 'status'],
  ads: ['id', 'name', 'placement', 'reach', 'status'],
  reports: ['id', 'name', 'submittedBy', 'date', 'status'],
};

function readWorkspaceRows(key, fallback, type) {
  const rows = readStored(key, null);
  if (!Array.isArray(rows)) return fallback;
  const requiredFields = REQUIRED_ROW_FIELDS[type] || ['id', 'status'];
  return rows.every((row) => row && requiredFields.every((field) => row[field] !== undefined)) ? rows : fallback;
}

function saveStored(key, value) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    /* browser storage can be disabled */
  }
}

function WorkspacePage({ workspace, page }) {
  const { searchTerm: globalSearch = '' } = useOutletContext() || {};
  if (workspace === 'vendor' && page === 'promotions') return <VendorAdvertisingPage />;
  if (workspace === 'admin' && page === 'advertisements') return <AdminAdvertisingPage />;
  if (page === 'dashboard') return <Dashboard workspace={workspace} />;
  if (page === 'profile' || page.startsWith('profile/') || page.startsWith('settings/')) {
    return <ProfileSettings workspace={workspace} page={page} />;
  }
  const config = PAGE_CONFIG[workspace][page];
  return config ? <OperationsPage key={`${workspace}-${page}`} workspace={workspace} page={page} config={config} globalSearch={globalSearch} /> : <NotFoundWorkspace workspace={workspace} />;
}

function AdminHeroBanner({ page, title, subtitle, image, eyebrow }) {
  const content = ADMIN_HEROES[page] || {};
  const imageName = image || content.image || 'profile-settings.webp';

  return (
    <section className="relative isolate overflow-hidden rounded-[24px] border border-[#1A56DB]/40 bg-[#0C3C9C] shadow-[0_10px_30px_rgba(12,60,156,0.22)]">
      <img
        src={`/images/admin/${imageName}`}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-[68%_center] saturate-[1.12]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0C3C9C]/98 via-[#1454C8]/90 to-[#1A56DB]/35" />
      <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d="M0 0h720C590 42 474 61 353 120 225 182 126 222 0 240V0Z" fill="white" fillOpacity=".08" />
        <path d="M0 180c178-49 302-32 466 2 163 34 279-31 442-31 196 0 326 47 532-5v94H0v-60Z" fill="#0C3C9C" fillOpacity=".24" />
        <path d="M0 207c183-54 306-27 472 9 172 37 302-34 463-31 187 3 321 46 505-8v63H0v-33Z" fill="#1454C8" fillOpacity=".38" />
        <path d="M0 229c175-44 293-21 457 5 179 29 309-27 470-23 187 4 319 34 513-10v39H0v-11Z" fill="#1A56DB" fillOpacity=".62" />
      </svg>
      <div className="relative flex min-h-[174px] items-center px-5 py-6 sm:min-h-[198px] sm:px-9 sm:py-8 lg:px-11">
        <div className="max-w-[620px]">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-blue-100 sm:text-[11px]">
            {eyebrow || content.eyebrow || 'ACCOUNT & SECURITY'}
          </p>
          <h1 className="mt-2 font-[var(--font-heading)] text-[25px] font-extrabold leading-tight tracking-[-0.035em] text-white sm:text-[34px]">
            {title || content.title}
          </h1>
          <p className="mt-2 max-w-[550px] text-[13px] leading-relaxed text-blue-50 sm:text-[15px]">
            {subtitle || content.subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}

function VendorHeroBanner({ title, subtitle, eyebrow = 'BUSINESS WORKSPACE' }) {
  return (
    <section className="relative isolate overflow-hidden rounded-[24px] border border-[#1A56DB]/40 bg-[#0C3C9C] shadow-[0_10px_30px_rgba(12,60,156,0.2)]">
      <img src={vendorWorkspacePhoto} alt="Medical equipment available through a healthcare supplier" className="absolute inset-0 h-full w-full object-cover object-[70%_center]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0C3C9C]/98 via-[#1454C8]/92 to-[#1A56DB]/30" />
      <div aria-hidden="true" className="absolute -right-16 -top-28 h-80 w-80 rounded-full border-[34px] border-white/10" />
      <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d="M0 188c220-52 335-25 512 4 175 29 284-37 464-31 169 6 296 46 464-2v81H0v-52Z" fill="#1454C8" fillOpacity=".42" />
        <path d="M0 218c186-38 341-20 500 3 177 25 302-24 463-21 190 3 315 33 477-8v48H0v-22Z" fill="#1A56DB" fillOpacity=".58" />
      </svg>
      <div className="relative flex min-h-[150px] items-center px-5 py-6 sm:min-h-[170px] sm:px-8">
        <div className="max-w-[620px]">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-blue-100">{eyebrow}</p>
          <h1 className="mt-2 font-[var(--font-heading)] text-[25px] font-extrabold leading-tight tracking-[-0.035em] text-white sm:text-[32px]">{title}</h1>
          <p className="mt-2 max-w-[550px] text-[13px] leading-relaxed text-blue-50 sm:text-sm">{subtitle}</p>
        </div>
      </div>
    </section>
  );
}

function RecordDetailsCard({ row, type, formatPrice }) {
  const visual = RECORD_VISUALS[type] || RECORD_VISUALS.products;
  const details = Object.entries(row).filter(([field]) => !['id', 'name', 'status', 'reviewOrderId', 'reviewItemId'].includes(field));
  const status = String(row.status || 'Unknown');
  const statusTone = /active|verified|completed|settled|replied|delivered|on rent/i.test(status)
    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20'
    : /suspend|reject|out of stock|flagged/i.test(status)
      ? 'bg-rose-50 text-rose-700 ring-rose-600/15 dark:bg-rose-400/10 dark:text-rose-300 dark:ring-rose-400/20'
      : /review|request|fulfilment|processing|preparing|open|low stock|scheduled/i.test(status)
        ? 'bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20'
        : 'bg-blue-50 text-blue-700 ring-blue-600/15 dark:bg-blue-400/10 dark:text-blue-300 dark:ring-blue-400/20';

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:px-5">
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1A56DB]">{visual.label}</p>
          <h3 className="mt-1 break-words text-sm font-extrabold text-slate-900 dark:text-white">
            {row.name || row.id}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{row.id}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${statusTone}`}>
          {status}
        </span>
      </div>
      {details.length > 0 && (
        <dl className="grid gap-x-5 gap-y-3 bg-slate-50/80 px-4 py-4 dark:bg-slate-800/40 sm:grid-cols-2 sm:px-5">
          {details.map(([field, value]) => (
            <div key={field} className="min-w-0">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {field.replace(/([A-Z])/g, ' $1')}
              </dt>
              <dd className="mt-1 break-words text-xs font-semibold text-slate-700 dark:text-slate-200">
                {['amount', 'price', 'securityDeposit', 'budget'].includes(field) && typeof value === 'number'
                  ? formatPrice(value)
                  : typeof value === 'object' && value !== null
                    ? JSON.stringify(value)
                    : String(value ?? '—')}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

function Dashboard({ workspace }) {
  const { formatPrice } = useCurrency();
  const vendor = workspace === 'vendor';

  const kpis = vendor
    ? [
        {
          id: 'rev',
          label: 'Total Revenue',
          value: formatPrice(184650),
          delta: '+12.5%',
          positive: true,
          color: '#EA580C',
          badgeBg: 'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300',
          spark: [18, 22, 20, 29, 31, 28, 36, 39, 43, 40, 46, 52],
          icon: 'currency',
        },
        {
          id: 'users',
          label: 'Active Customers',
          value: '2,847',
          delta: '+8.2%',
          positive: true,
          color: '#0D9488',
          badgeBg: 'bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300',
          spark: [20, 24, 23, 27, 26, 33, 31, 38, 37, 44, 41, 48],
          icon: 'users',
        },
        {
          id: 'orders',
          label: 'Total Orders',
          value: '1,432',
          delta: '-3.1%',
          positive: false,
          color: '#1E40AF',
          badgeBg: 'bg-blue-50 text-[#1A56DB] dark:bg-blue-500/15 dark:text-blue-300',
          spark: [34, 38, 42, 36, 31, 29, 32, 28, 30, 26, 29, 31],
          icon: 'cart',
        },
        {
          id: 'views',
          label: 'Store Views',
          value: '28.4K',
          delta: '+24.7%',
          positive: true,
          color: '#D97706',
          badgeBg: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
          spark: [12, 15, 18, 21, 25, 29, 33, 37, 42, 46, 51, 58],
          icon: 'eye',
        },
      ]
    : [
        {
          id: 'vol',
          label: 'Marketplace Volume',
          value: formatPrice(4286500),
          delta: '+14.2%',
          positive: true,
          color: '#EA580C',
          badgeBg: 'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300',
          spark: [22, 26, 25, 33, 36, 34, 41, 45, 49, 47, 54, 60],
          icon: 'currency',
        },
        {
          id: 'cust',
          label: 'Active Accounts',
          value: '12,840',
          delta: '+8.8%',
          positive: true,
          color: '#0D9488',
          badgeBg: 'bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300',
          spark: [20, 23, 27, 29, 31, 34, 38, 39, 43, 46, 48, 53],
          icon: 'users',
        },
        {
          id: 'ord',
          label: 'Platform Orders',
          value: '8,420',
          delta: '+6.4%',
          positive: true,
          color: '#1E40AF',
          badgeBg: 'bg-blue-50 text-[#1A56DB] dark:bg-blue-500/15 dark:text-blue-300',
          spark: [28, 31, 30, 35, 37, 36, 40, 42, 41, 45, 47, 51],
          icon: 'cart',
        },
        {
          id: 'rev',
          label: 'Pending Reviews',
          value: '9',
          delta: '3 urgent',
          positive: false,
          color: '#D97706',
          badgeBg: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
          spark: [18, 22, 19, 25, 21, 17, 20, 16, 14, 15, 11, 9],
          icon: 'eye',
        },
      ];

  const queueItems = vendor
    ? [
        ['Orders to prepare', '8 orders', '/vendor/orders', 'bg-blue-500'],
        ['Rental requests', '3 requests', '/vendor/rentals', 'bg-teal-500'],
        ['Stock alerts', '7 products', '/vendor/inventory', 'bg-amber-500'],
      ]
    : [
        ['Vendor verification', '5 applications', '/admin/vendor-verification', 'bg-blue-500'],
        ['Reports to review', '2 reports', '/admin/reports', 'bg-amber-500'],
        ['Payments processing', '4 payments', '/admin/payments', 'bg-teal-500'],
      ];

  const quickLinks = vendor
    ? [
        ['Add product', '/vendor/products'],
        ['Review orders', '/vendor/orders'],
        ['Update inventory', '/vendor/inventory'],
      ]
    : [
        ['Review vendors', '/admin/vendor-verification'],
        ['View payments', '/admin/payments'],
        ['Open reports', '/admin/reports'],
      ];

  return (
    <div className="space-y-6 animate-[workspace-in_.28s_ease-out]">
      {vendor ? <VendorHeroBanner title="Store Overview" subtitle="Track orders, inventory, and business performance from one workspace." eyebrow="BUSINESS PERFORMANCE" /> : <AdminHeroBanner page="dashboard" />}

      {/* Top 4 KPI Sparkline Cards */}
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {kpis.map((item) => (
          <article
            key={item.id}
            className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{item.label}</p>
                <p className="mt-2 font-[var(--font-heading)] text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-[26px]">
                  {item.value}
                </p>
              </div>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.badgeBg}`}>
                <KpiIcon name={item.icon} />
              </span>
            </div>

            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold">
              <span className={item.positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                {item.positive ? '↗' : '↘'} {item.delta}
              </span>
              <span className="font-normal text-slate-400 dark:text-slate-500">vs last month</span>
            </p>

            <div className="mt-3 h-10 w-full">
              <Sparkline data={item.spark} color={item.color} id={`spark-${workspace}-${item.id}`} />
            </div>
          </article>
        ))}
      </div>

      {/* Main Analytics Grid: Overview Area Chart + Traffic Sources & Monthly Goals */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.95fr)]">
        <InteractiveOverviewChart admin={!vendor} />

        <div className="space-y-5">
          <TrafficDonutCard admin={!vendor} />
          <MonthlyGoalsCard admin={!vendor} />
        </div>
      </div>

      {/* Operational Queue + Recent Activity Table */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
        <DashboardTable workspace={workspace} />

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-[var(--font-heading)] text-base font-bold text-slate-900 dark:text-white">
                {vendor ? 'Operational Queue' : 'Review Queue'}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Priority items requiring attention</p>
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              {vendor ? '12 open' : '9 pending'}
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {queueItems.map(([label, amount, path, dotColor]) => (
              <Link
                to={path}
                key={label}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 transition hover:border-blue-200 hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-blue-500/40 dark:hover:bg-slate-800"
              >
                <span className="flex items-center gap-2.5 text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                  <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
                  {label}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {amount} <span className="ml-1 text-slate-400">→</span>
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Quick Actions
            </p>
            <div className="flex flex-wrap gap-2">
              {quickLinks.map(([label, path]) => (
                <Link
                  key={label}
                  to={path}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/60 hover:text-[#1A56DB] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500/50"
                >
                  + {label}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function KpiIcon({ name }) {
  const props = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: 'h-5 w-5',
    'aria-hidden': true,
  };
  if (name === 'currency') {
    return (
      <svg {...props}>
        <path d="M12 3v18" />
        <path d="M16.5 7.5a4 4 0 0 0-4-2.5H10a3.5 3.5 0 0 0 0 7h4a3.5 3.5 0 0 1 0 7h-3.5a4 4 0 0 1-4-2.5" />
      </svg>
    );
  }
  if (name === 'users') {
    return (
      <svg {...props}>
        <circle cx="9.5" cy="8.5" r="3" />
        <path d="M3.5 19c.7-2.8 3-4.5 6-4.5s5.3 1.7 6 4.5" />
        <circle cx="17" cy="9.5" r="2.2" />
        <path d="M17.5 14.5c1.6.4 2.8 1.6 3.2 3.5" />
      </svg>
    );
  }
  if (name === 'cart') {
    return (
      <svg {...props}>
        <circle cx="9" cy="19.5" r="1.4" />
        <circle cx="17.5" cy="19.5" r="1.4" />
        <path d="M3 4.5h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.4-1.1l1.5-6.3H6.4" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M2.5 12s3.8-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.8 6.5-9.5 6.5S2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </svg>
  );
}

function Sparkline({ data, color, id }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 220;
  const height = 40;
  const coords = data.map((val, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - 4 - ((val - min) / range) * (height - 10),
  }));
  const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${id})`} />
      <path d={linePath} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InteractiveOverviewChart({ admin }) {
  const { formatPrice } = useCurrency();
  const [activeTab, setActiveTab] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const series = admin
    ? [
        {
          label: 'Volume',
          color: '#EA580C',
          isMoney: true,
          data: [1850000, 2140000, 1980000, 2650000, 2940000, 2760000, 3290000, 3520000, 3890000, 3710000, 4050000, 4286500],
        },
        {
          label: 'Orders',
          color: '#0D9488',
          isMoney: false,
          data: [410, 480, 460, 590, 640, 610, 720, 790, 840, 810, 890, 960],
        },
        {
          label: 'Vendors',
          color: '#1A56DB',
          isMoney: false,
          data: [92, 104, 112, 121, 129, 138, 146, 154, 163, 170, 178, 186],
        },
      ]
    : [
        {
          label: 'Revenue',
          color: '#EA580C',
          isMoney: true,
          data: [78000, 92000, 84000, 118000, 132000, 121000, 145000, 154000, 168000, 161000, 174000, 184650],
        },
        {
          label: 'Orders',
          color: '#0D9488',
          isMoney: false,
          data: [64, 78, 72, 95, 108, 102, 118, 126, 134, 129, 141, 152],
        },
        {
          label: 'Profit',
          color: '#1A56DB',
          isMoney: true,
          data: [21000, 25000, 22500, 32000, 36500, 33000, 40200, 43500, 47100, 45200, 49800, 53400],
        },
      ];

  const current = series[activeTab];
  const maxVal = Math.max(...current.data) * 1.12;
  const chartW = 660;
  const chartH = 220;
  const padX = 22;
  const padTop = 18;
  const padBottom = 18;

  const pts = current.data.map((val, i) => ({
    x: padX + (i / (current.data.length - 1)) * (chartW - padX * 2),
    y: chartH - padBottom - (val / maxVal) * (chartH - padTop - padBottom),
    val,
    month: MONTHS[i],
  }));

  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${chartH - padBottom} L ${pts[0].x.toFixed(1)} ${chartH - padBottom} Z`;

  const formatMetric = (v) => (current.isMoney ? formatPrice(Math.round(v)) : v.toLocaleString());

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-[var(--font-heading)] text-base font-bold text-slate-900 dark:text-white">Overview</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Monthly performance for the current year</p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200/80 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800" role="tablist" aria-label="Overview metric">
          {series.map((tab, idx) => (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={activeTab === idx}
              onClick={() => {
                setActiveTab(idx);
                setHoveredIdx(null);
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                activeTab === idx
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        {/* Y Axis */}
        <div className="hidden h-[220px] flex-col justify-between pb-4 pt-2 text-right text-[11px] font-medium text-slate-400 dark:text-slate-500 sm:flex">
          <span>{formatMetric(maxVal)}</span>
          <span>{formatMetric(maxVal * 0.66)}</span>
          <span>{formatMetric(maxVal * 0.33)}</span>
          <span>{current.isMoney ? formatPrice(0) : '0'}</span>
        </div>

        {/* SVG Chart */}
        <div className="relative flex-1">
          <div className="relative h-[220px]">
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-4 pt-4">
              {[0, 1, 2, 3].map((line) => (
                <div key={line} className="border-t border-dashed border-slate-100 dark:border-slate-800" />
              ))}
            </div>

            <svg viewBox={`0 0 ${chartW} ${chartH}`} preserveAspectRatio="none" className="relative h-full w-full overflow-visible" role="img" aria-label={`Monthly ${current.label} chart`}>
              <defs>
                <linearGradient id={`overview-fill-${admin ? 'admin' : 'vendor'}-${activeTab}`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor={current.color} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={current.color} stopOpacity="0.01" />
                </linearGradient>
              </defs>

              <path d={areaD} fill={`url(#overview-fill-${admin ? 'admin' : 'vendor'}-${activeTab})`} />
              <path d={lineD} fill="none" stroke={current.color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

              {hoveredIdx !== null && (
                <line
                  x1={pts[hoveredIdx].x}
                  x2={pts[hoveredIdx].x}
                  y1={padTop}
                  y2={chartH - padBottom}
                  stroke={current.color}
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                  opacity="0.55"
                />
              )}

              {pts.map((p, idx) => {
                const active = hoveredIdx === idx;
                return (
                  <g key={p.month}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={active ? 5.5 : 3}
                      fill={active ? current.color : '#ffffff'}
                      stroke={current.color}
                      strokeWidth={active ? 2.5 : 2}
                      className="transition-all duration-150"
                    />
                    <rect
                      x={p.x - 24}
                      y={0}
                      width="48"
                      height={chartH}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onFocus={() => setHoveredIdx(idx)}
                      tabIndex={0}
                      aria-label={`${p.month}: ${formatMetric(p.val)}`}
                    />
                  </g>
                );
              })}
            </svg>

            {hoveredIdx !== null && (
              <div
                className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-800"
                style={{ left: `${(pts[hoveredIdx].x / chartW) * 100}%` }}
              >
                <p className="font-bold text-slate-900 dark:text-white">{pts[hoveredIdx].month}</p>
                <p className="font-semibold" style={{ color: current.color }}>
                  {formatMetric(pts[hoveredIdx].val)}
                </p>
              </div>
            )}
          </div>

          <div className="mt-1 flex justify-between px-2 text-[11px] font-medium text-slate-400 dark:text-slate-500">
            {MONTHS.map((m, idx) => (
              <span
                key={m}
                className={hoveredIdx === idx ? 'font-bold text-slate-800 dark:text-white' : ''}
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TrafficDonutCard({ admin }) {
  const [hovered, setHovered] = useState(null);
  const channels = admin
    ? [
        { name: 'Direct', pct: 35, visits: '99.4K', color: '#EA580C' },
        { name: 'Organic Search', pct: 28, visits: '79.5K', color: '#0D9488' },
        { name: 'Pharmacy Referrals', pct: 22, visits: '62.5K', color: '#0F4C5C' },
        { name: 'Social & Campaigns', pct: 15, visits: '42.6K', color: '#F59E0B' },
      ]
    : [
        { name: 'Direct', pct: 35, visits: '9.9K', color: '#EA580C' },
        { name: 'Organic', pct: 28, visits: '8.0K', color: '#0D9488' },
        { name: 'Referral', pct: 22, visits: '6.2K', color: '#0F4C5C' },
        { name: 'Social', pct: 15, visits: '4.3K', color: '#F59E0B' },
      ];

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <h3 className="font-[var(--font-heading)] text-base font-bold text-slate-900 dark:text-white">Traffic Sources</h3>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Where your visitors come from</p>

      <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative h-32 w-32 shrink-0">
          <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90" role="img" aria-label="Traffic sources breakdown">
            {channels.map((seg, idx) => {
              const dash = (seg.pct / 100) * circumference;
              const offset = -cumulative;
              cumulative += dash;
              const isActive = hovered === idx;
              return (
                <circle
                  key={seg.name}
                  cx="55"
                  cy="55"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isActive ? 17 : 14}
                  strokeDasharray={`${dash - 2.5} ${circumference}`}
                  strokeDashoffset={offset}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setHovered(idx)}
                  onMouseLeave={() => setHovered(null)}
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-[var(--font-heading)] text-lg font-extrabold text-slate-900 dark:text-white">
              {hovered !== null ? channels[hovered].visits : admin ? '284K' : '28.4K'}
            </span>
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              {hovered !== null ? `${channels[hovered].pct}%` : 'Visits'}
            </span>
          </div>
        </div>

        <ul className="w-full flex-1 space-y-2.5">
          {channels.map((seg, idx) => (
            <li
              key={seg.name}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              className={`flex cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-xs transition ${
                hovered === idx ? 'bg-slate-50 dark:bg-slate-800' : ''
              }`}
            >
              <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                {seg.name}
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{seg.pct}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function MonthlyGoalsCard({ admin }) {
  const { formatPrice } = useCurrency();
  const goals = admin
    ? [
        { label: 'Monthly Volume', pct: 86, current: formatPrice(4286500), target: `Target: ${formatPrice(5000000)}`, color: '#EA580C' },
        { label: 'New Customers', pct: 85, current: '847', target: 'Target: 1,000', color: '#0D9488' },
        { label: 'Vendor Onboarding', pct: 76, current: '186', target: 'Target: 245', color: '#0F4C5C' },
      ]
    : [
        { label: 'Monthly Revenue', pct: 88, current: formatPrice(184650), target: `Target: ${formatPrice(210000)}`, color: '#EA580C' },
        { label: 'New Customers', pct: 85, current: '847', target: 'Target: 1,000', color: '#0D9488' },
        { label: 'Fulfilment Rate', pct: 92, current: '92%', target: 'Target: 95%', color: '#0F4C5C' },
      ];

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <h3 className="font-[var(--font-heading)] text-base font-bold text-slate-900 dark:text-white">Monthly Goals</h3>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Track progress toward targets</p>

      <div className="mt-5 space-y-4">
        {goals.map((goal) => (
          <div key={goal.label}>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800 dark:text-slate-200">{goal.label}</span>
              <span className="font-bold text-slate-600 dark:text-slate-300">{goal.pct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${goal.pct}%`, backgroundColor: goal.color }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-slate-400 dark:text-slate-500">
              <span>{goal.current}</span>
              <span>{goal.target}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function DashboardTable({ workspace }) {
  const { formatPrice } = useCurrency();
  const rows = workspace === 'vendor' ? DEMO_SEED.vendorOrders.slice(0, 4) : DEMO_SEED.adminVendors;
  const columns = workspace === 'vendor' ? ['Order', 'Customer', 'Amount', 'Status'] : ['Vendor', 'Type', 'Location', 'Status'];

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
        <div>
          <h3 className="font-[var(--font-heading)] text-base font-bold text-slate-900 dark:text-white">
            {workspace === 'vendor' ? 'Recent Orders' : 'Recent Vendor Applications'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Latest activity across your workspace</p>
        </div>
        <Link
          to={workspace === 'vendor' ? '/vendor/orders' : '/admin/vendor-verification'}
          className="text-xs font-bold text-[#1A56DB] hover:underline dark:text-blue-400"
        >
          View all →
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-[13px]">
          <thead className={`text-[11px] uppercase tracking-wider ${workspace === 'admin' ? 'bg-blue-50/90 text-blue-800 dark:bg-blue-950/50 dark:text-blue-200' : 'bg-slate-50/90 text-slate-500 dark:bg-slate-800/70 dark:text-slate-400'}`}>
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-5 py-3.5 font-bold">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((row) => (
              <tr key={row.id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">
                  {workspace === 'vendor' ? row.id : row.name}
                </td>
                <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                  {workspace === 'vendor' ? row.customer : row.type}
                </td>
                <td className="px-5 py-3.5 font-medium text-slate-700 dark:text-slate-300">
                  {workspace === 'vendor' ? formatPrice(row.amount) : row.location}
                </td>
                <td className="px-5 py-3.5">
                  <StatusPill status={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function OperationsPage({ workspace, page, config, globalSearch }) {
  const { formatPrice } = useCurrency();
  const { user } = useAuth();
  const { account, updateOrder, replyToProductReview } = useAccount();
  const currentVendor = workspace === 'vendor' ? getDemoVendor(user?.identifier) : null;
  const currentVendorId = currentVendor?.id;
  const legacyKey = `demo_v2_${workspace}_${config.dataKey || config.type}`;
  const key = workspace === 'vendor' && config.dataKey === 'vendorProducts' && currentVendor.id !== 'vendor-everest'
    ? `demo_v2_vendor_${currentVendor.id}_vendorProducts`
    : legacyKey;
  const [rows, setRows] = useState(() => readWorkspaceRows(key, config.dataKey ? DEMO_SEED[config.dataKey] || [] : [], config.type));
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All status');
  const [pageIndex, setPageIndex] = useState(0);
  const [modal, setModal] = useState(null);
  const [newProductRx, setNewProductRx] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [feedback, setFeedback] = useState('');

  const visibleRows = useMemo(() => {
    if (workspace === 'vendor' && config.type === 'reviews') {
      const purchasedReviews = (account.orders || []).flatMap((order) => order.items
        .filter((item) => item.review && canReviewOrderItem(order, item) && (item.vendorId || order.vendorId) === currentVendorId)
        .map((item) => ({
          id: `${order.id}-${item.id}`,
          reviewOrderId: order.id,
          reviewItemId: item.id,
          name: item.review.comment,
          customer: order.recipientName || account.profile?.fullName || 'Customer',
          product: item.name,
          orderId: order.id,
          date: item.review.date || order.date,
          rating: item.review.rating,
          reply: item.review.reply || '',
          status: item.review.reply ? 'Replied' : 'Needs reply',
        })));
      const purchasedIds = new Set(purchasedReviews.map((review) => review.id));
      return [...purchasedReviews, ...rows.filter((row) => !purchasedIds.has(row.id))];
    }
    if (workspace !== 'vendor' || config.type !== 'orders') return rows;
    const workflowOrders = (account.orders || [])
      .filter((order) => order.vendorId === currentVendorId && order.status !== 'Cancelled')
      .map((order) => ({
        ...order,
        name: `${order.items.length} item${order.items.length === 1 ? '' : 's'} · ${order.groupType || 'Purchase'}`,
        customer: order.recipientName || account.profile?.fullName || 'Customer',
        amount: order.total,
        date: order.date,
        status: order.paymentStatus === 'Paid' ? (order.status === 'Awaiting Payment' ? 'Needs fulfilment' : order.status) : order.status,
        deliveryArea: order.deliveryAddress,
        paymentMethod: order.paymentMethod,
      }));
    const workflowIds = new Set(workflowOrders.map((order) => order.id));
    return [...workflowOrders, ...rows.filter((row) => !workflowIds.has(row.id))];
  }, [workspace, config.type, rows, account.orders, account.profile?.fullName, currentVendorId]);

  useEffect(() => {
    saveStored(key, rows);
  }, [key, rows]);

  const filteredRows = useMemo(
    () =>
      visibleRows.filter((row) => {
        const text = Object.values(row).join(' ').toLowerCase();
        const matchesText = `${query} ${globalSearch}`
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .every((word) => text.includes(word.toLowerCase()));
        return matchesText && (statusFilter === 'All status' || row.status === statusFilter);
      }),
    [visibleRows, query, globalSearch, statusFilter],
  );

  const pageSize = 5;
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const pageRows = filteredRows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);
  const statusOptions = [...new Set(visibleRows.map((row) => row.status).filter(Boolean))];

  const handleAction = (row) => {
    setPendingAction(null);
    if (workspace === 'admin') {
      setModal({ title: 'Record details', row });
      return;
    }
    if (config.type === 'verification' || config.type === 'vendors') {
      setModal({ title: 'Review business verification', row });
      return;
    }
    setModal({ title: 'Record details', row });
  };

  const updateStatus = (row, status, actionLabel) => {
    setRows((current) => current.map((item) => (item.id === row.id ? { ...item, status } : item)));
    if (workspace === 'vendor' && config.type === 'orders' && account.orders?.some((order) => order.id === row.id)) {
      updateOrder(row.id, { status });
    }
    if (workspace === 'admin' && config.type === 'verification') {
      const vendorKey = 'demo_v2_admin_adminVendors';
      const vendors = readStored(vendorKey, DEMO_SEED.adminVendors);
      const reviewedVendor = { ...row, status, reviewedOn: new Date().toISOString().slice(0, 10) };
      const vendorExists = vendors.some((vendor) => vendor.id === row.id);
      saveStored(vendorKey, vendorExists
        ? vendors.map((vendor) => (vendor.id === row.id ? { ...vendor, ...reviewedVendor } : vendor))
        : [...vendors, reviewedVendor]);
    }
    setModal(null);
    setPendingAction(null);
    setFeedback(actionLabel ? `${actionLabel}: ${row.id} is now ${status}.` : `${row.id} updated to ${status}.`);
    window.setTimeout(() => setFeedback(''), 3200);
  };

  const saveRecordDetails = (event, row) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (config.type === 'products' || config.type === 'inventory') {
      const stock = Number(form.get('stock') || 0);
      const requestedStatus = String(form.get('status') || row.status);
      const status = stock === 0 ? 'Out of stock' : stock < 10 ? 'Low stock' : requestedStatus;
      const prescriptionRequired = form.get('prescriptionRequired') === null ? Boolean(row.prescriptionRequired) : form.get('prescriptionRequired') === 'true';
      setRows((current) =>
        current.map((item) => (item.id === row.id ? { ...item, price: Number(form.get('price') || 0), stock, status, prescriptionRequired, strength: String(form.get('strength') ?? row.strength ?? ''), dosageForm: String(form.get('dosageForm') ?? row.dosageForm ?? ''), composition: String(form.get('composition') ?? row.composition ?? '') } : item)),
      );
      setFeedback(`${row.name} inventory saved.`);
    } else {
      const reply = String(form.get('reply') || '').trim();
      if (workspace === 'vendor' && config.type === 'reviews' && row.reviewOrderId) {
        if (!replyToProductReview(row.reviewOrderId, row.reviewItemId, currentVendorId, reply)) {
          setFeedback('This review is not available for your store to reply to.');
          return;
        }
      }
      setRows((current) => current.map((item) => (item.id === row.id ? { ...item, reply, status: 'Replied' } : item)));
      setFeedback(config.type === 'reviews' ? 'Store reply saved.' : 'Reply saved.');
    }
    setModal(null);
    window.setTimeout(() => setFeedback(''), 3200);
  };

  const actions = workspace === 'vendor' && config.type === 'orders' && modal?.row?.paymentStatus !== 'Paid' && account.orders?.some((order) => order.id === modal.row.id)
    ? []
    : getRowActions(workspace, config.type, modal?.row);
  const modalVisual = RECORD_VISUALS[config.type] || RECORD_VISUALS.products;

  const addRecord = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const label = String(form.get('name') || '').trim();
    if (config.type === 'inventory') {
      const productId = String(form.get('productId') || '');
      const received = Number(form.get('quantity') || 0);
      const product = rows.find((item) => item.id === productId);
      if (!product || received < 1) return;
      const stock = Number(product.stock || 0) + received;
      setRows((current) => current.map((item) => item.id === productId ? { ...item, stock, status: stock < 10 ? 'Low stock' : 'Active', lastStockReceived: new Date().toLocaleDateString(), lastStockQuantity: received, lastStockNote: String(form.get('reason') || 'Stock receipt') } : item));
      setModal(null);
      setFeedback(`${received} units received for ${product.name}.`);
      window.setTimeout(() => setFeedback(''), 3200);
      return;
    }
    if (!label) return;
    const nextRow =
      config.type === 'products'
        ? {
            id: `VP-${Date.now().toString().slice(-5)}`,
            name: label,
            category: String(form.get('category') || 'General care'),
            price: Number(form.get('price') || 0),
            stock: Number(form.get('stock') || 0),
            brand: String(form.get('brand') || '—'),
            sku: String(form.get('sku') || `SKU-${Date.now().toString().slice(-6)}`),
            prescriptionRequired: String(form.get('prescriptionRequired') || 'false') === 'true',
            strength: String(form.get('strength') || ''),
            dosageForm: String(form.get('dosageForm') || ''),
            composition: String(form.get('composition') || ''),
            vendorId: currentVendor.id,
            vendorName: currentVendor.name,
            vendorLocation: currentVendor.location,
            batchNumber: String(form.get('batchNumber') || 'Not recorded'),
            expiryDate: String(form.get('expiryDate') || 'Not recorded'),
            status: Number(form.get('stock') || 0) === 0 ? 'Out of stock' : Number(form.get('stock') || 0) < 10 ? 'Low stock' : 'Active',
          }
        : config.type === 'rentals'
          ? {
              id: `RL-${Date.now().toString().slice(-5)}`,
              name: label,
              customer: 'Equipment listing',
              amount: Number(form.get('dailyRate') || 0),
              date: `${Number(form.get('units') || 1)} available · ${Number(form.get('minimumDays') || 1)} day minimum`,
              category: String(form.get('category') || 'Medical equipment'),
              securityDeposit: Number(form.get('deposit') || 0),
              pickupArea: String(form.get('pickupArea') || 'Store pickup'),
              condition: String(form.get('condition') || 'Good'),
              recordKind: 'Rental listing · daily rate',
              status: 'Draft',
            }
        : {
            id: `NEW-${Date.now().toString().slice(-5)}`,
            name: label,
            type: String(form.get('category') || 'Store collection'),
            discount: Number(form.get('discount') || 0),
            starts: String(form.get('starts') || 'Not scheduled'),
            ends: String(form.get('ends') || 'Not scheduled'),
            reach: '0 views',
            placement: String(form.get('category') || 'Store'),
            status: 'Draft',
          };
    setRows((current) => [nextRow, ...current]);
    setModal(null);
    setNewProductRx(false);
    setFeedback(config.type === 'rentals' ? 'Equipment rental listing saved as a draft.' : config.type === 'products' ? 'Product listing created.' : 'Promotion saved as a draft.');
    window.setTimeout(() => setFeedback(''), 3200);
  };

  const exportCsv = () => {
    const fields = config.columns;
    const lines = [
      fields.join(','),
      ...filteredRows.map((row) => fields.map((column) => JSON.stringify(valueFor(column, row, formatPrice))).join(',')),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${config.title.toLowerCase().replaceAll(' ', '-')}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    setFeedback('CSV exported.');
    window.setTimeout(() => setFeedback(''), 3200);
  };

  if (config.type === 'analytics') return <AnalyticsPage workspace={workspace} page={page} title={config.title} subtitle={config.subtitle} />;

  return (
    <div className="space-y-5 animate-[workspace-in_.24s_ease-out]">
      {workspace === 'admin' ? <AdminHeroBanner page={page} /> : <VendorHeroBanner title={config.title} subtitle={config.subtitle} eyebrow="BUSINESS OPERATIONS" />}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={exportCsv} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-[#1A56DB] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">↓ Export CSV</button>
        {config.addLabel && <button type="button" onClick={() => { setNewProductRx(false); setModal({ title: config.addLabel }); }} className="rounded-xl bg-[#1A56DB] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700">+ {config.addLabel}</button>}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <MiniStat label="Total Records" value={rows.length} caption="Active in workspace" accent="text-[#1A56DB]" />
        <MiniStat
          label="Visible Results"
          value={filteredRows.length}
          caption={statusFilter === 'All status' ? 'Across all statuses' : `Filtered: ${statusFilter}`}
          accent="text-teal-600"
        />
        <MiniStat label="Status" value="Synced" caption="Up to date" accent="text-orange-600" />
      </div>

      {feedback && (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
          {feedback}
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h3 className="font-[var(--font-heading)] text-base font-bold text-slate-900 dark:text-white">
              {config.title} Register
            </h3>
            <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">Filter and update records</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="relative">
              <span className="sr-only">Search records</span>
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPageIndex(0);
                }}
                placeholder="Search records..."
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-xs text-slate-700 outline-none focus:border-blue-400 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:w-52"
              />
            </label>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPageIndex(0);
              }}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option>All status</option>
              {statusOptions.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead className={`text-[11px] uppercase tracking-wider ${workspace === 'admin' ? 'bg-blue-50/90 text-blue-800 dark:bg-blue-950/50 dark:text-blue-200' : 'bg-slate-50/90 text-slate-500 dark:bg-slate-800/70 dark:text-slate-400'}`}>
              <tr>
                {config.columns.map((column) => (
                  <th key={column} className="px-5 py-3.5 font-bold">
                    {column}
                  </th>
                ))}
                <th className="px-5 py-3.5 text-right font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {pageRows.map((row) => (
                <tr key={row.id} className="transition hover:bg-blue-50/30 dark:hover:bg-slate-800/40">
                  {config.columns.map((column, index) => (
                    <td
                      key={column}
                      className={`px-5 py-4 ${index === 0 ? 'font-bold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}
                    >
                      {column === 'Status' ? <StatusPill status={row.status} /> : valueFor(column, row, formatPrice)}
                    </td>
                  ))}
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleAction(row)}
                      className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/60 hover:text-[#1A56DB] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!pageRows.length && (
            <div className="px-6 py-14 text-center">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-lg text-[#1A56DB] dark:bg-blue-500/15 dark:text-blue-300">
                ⌕
              </span>
              <h3 className="mt-3 text-sm font-bold text-slate-800 dark:text-white">No matching records</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Try a different search or status filter.</p>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 px-5 py-3.5 dark:border-slate-800 sm:flex-row">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {filteredRows.length
              ? `${pageIndex * pageSize + 1}–${Math.min((pageIndex + 1) * pageSize, filteredRows.length)} of ${filteredRows.length} records`
              : '0 records'}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pageIndex === 0}
              onClick={() => setPageIndex((current) => Math.max(0, current - 1))}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
            >
              Previous
            </button>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Page {pageIndex + 1} of {pageCount}
            </span>
            <button
              type="button"
              disabled={pageIndex >= pageCount - 1}
              onClick={() => setPageIndex((current) => Math.min(pageCount - 1, current + 1))}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {modal && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModal(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="workspace-modal-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div
              className="relative isolate flex min-h-[120px] items-start justify-between gap-3 overflow-hidden rounded-t-2xl bg-[#1A56DB] px-5 py-5 text-white sm:px-6"
            >
              <img
                src={`/images/admin/${modalVisual.image}`}
                alt=""
                aria-hidden="true"
                className="absolute inset-y-0 right-0 h-full w-[68%] object-cover object-[85%_center] opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1555D9] via-[#1555D9]/90 to-[#1555D9]/15" />
              <div className="relative z-10 max-w-[82%]">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-blue-100">{modalVisual.label}</p>
                <h2
                  id="workspace-modal-title"
                  className="mt-1 text-base font-extrabold text-white"
                >
                  {modal.title}
                </h2>
                <p className="mt-1 text-xs text-blue-50">
                  {modal.row
                    ? workspace === 'admin' ? 'Review the record and choose an available platform action.' : 'Review details, make changes, or update status.'
                    : config.type === 'products' ? 'Create a complete product listing for your store.'
                      : config.type === 'rentals' ? 'List medical equipment in your rental catalogue.'
                        : config.type === 'inventory' ? 'Record incoming stock against a product.'
                          : config.type === 'promotions' ? 'Create a promotion for your store catalogue.'
                            : 'Enter the details for this record.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Close dialog"
                className="relative z-10 rounded-lg p-1.5 text-white/90 hover:bg-white/15"
              >
                ×
              </button>
            </div>

            {modal.row ? workspace === 'admin' ? (
              <div className="px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                <RecordDetailsCard row={modal.row} type={config.type} formatPrice={formatPrice} />
                <section className="mt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Available actions</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {actions.map(([label, status]) => (
                      <button
                        key={`${label}-${status}`}
                        type="button"
                        onClick={() => {
                          if (requiresAdminConfirmation(label)) setPendingAction({ label, status });
                          else updateStatus(modal.row, status, label);
                        }}
                        className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                          requiresAdminConfirmation(label)
                            ? 'border border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/40'
                            : 'bg-[#1A56DB] text-white hover:bg-blue-700'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {pendingAction && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/70 dark:bg-amber-950/30" role="alert">
                      <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                        Confirm “{pendingAction.label}” for {modal.row.name || modal.row.id}?
                      </p>
                      <div className="mt-3 flex justify-end gap-2">
                        <button type="button" onClick={() => setPendingAction(null)} className="rounded-lg border border-amber-300 px-3 py-1.5 text-xs font-bold text-amber-900 dark:border-amber-800 dark:text-amber-200">
                          Cancel
                        </button>
                        <button type="button" onClick={() => updateStatus(modal.row, pendingAction.status, pendingAction.label)} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700">
                          Confirm action
                        </button>
                      </div>
                    </div>
                  )}
                </section>
                <div className="mt-4 flex justify-end">
                  <button type="button" onClick={() => setModal(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div className="px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                <RecordDetailsCard row={modal.row} type={config.type} formatPrice={formatPrice} />

                {config.type === 'reviews' && (
                  <section className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Customer review</p>
                      <span className="text-sm font-extrabold tracking-wide text-amber-500" aria-label={`${modal.row.rating} out of 5 stars`}>{'★'.repeat(Number(modal.row.rating || 0))}{'☆'.repeat(Math.max(0, 5 - Number(modal.row.rating || 0)))}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">“{modal.row.name}”</p>
                    <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">{modal.row.product} · Order {modal.row.orderId} · {modal.row.date}</p>
                    {modal.row.reply && <p className="mt-3 rounded-lg bg-white/80 p-3 text-xs text-slate-600 dark:bg-slate-900/70 dark:text-slate-300"><strong>Store reply:</strong> {modal.row.reply}</p>}
                  </section>
                )}

                {['products', 'inventory'].includes(config.type) ? (
                  <form onSubmit={(event) => saveRecordDetails(event, modal.row)} className="mt-4 grid gap-3 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Price (NPR)
                      <input
                        name="price"
                        type="number"
                        min="0"
                        defaultValue={modal.row.price}
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </label>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Available stock
                      <input
                        name="stock"
                        type="number"
                        min="0"
                        defaultValue={modal.row.stock}
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </label>
                    {config.type === 'products' && (
                      <div className="space-y-3 sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Prescription requirement
                          <select name="prescriptionRequired" defaultValue={modal.row.prescriptionRequired ? 'true' : 'false'} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"><option value="false">No prescription required</option><option value="true">Prescription required (Rx)</option></select>
                        </label>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Strength
                            <input name="strength" defaultValue={modal.row.strength || ''} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                          </label>
                          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Dosage form
                            <input name="dosageForm" defaultValue={modal.row.dosageForm || ''} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                          </label>
                        </div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Composition
                          <textarea name="composition" defaultValue={modal.row.composition || ''} rows="2" className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                        </label>
                      </div>
                    )}
                    <div className="flex justify-end gap-2 sm:col-span-2">
                      <button
                        type="button"
                        onClick={() => setModal(null)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="rounded-lg bg-[#1A56DB] px-3.5 py-2 text-xs font-bold text-white">
                        Save inventory
                      </button>
                    </div>
                  </form>
                ) : config.type === 'reviews' ? (
                  <form onSubmit={(event) => saveRecordDetails(event, modal.row)} className="mt-4">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Reply to customer
                      <textarea
                        name="reply"
                        required
                        defaultValue={modal.row.reply || ''}
                        rows="3"
                        className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        placeholder="Write a helpful store response"
                      />
                    </label>
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setModal(null)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="rounded-lg bg-[#1A56DB] px-3.5 py-2 text-xs font-bold text-white">
                        Save reply
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setModal(null)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                    {actions.map(([label, status], index) => (
                      <button
                        type="button"
                        key={status}
                        onClick={() => updateStatus(modal.row, status)}
                        className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
                          index === actions.length - 1
                            ? 'bg-[#1A56DB] text-white hover:bg-blue-700'
                            : 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={addRecord} className="space-y-3 px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                {config.type === 'inventory' ? (
                  <>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Product
                      <select name="productId" required className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                        {rows.map((product) => <option key={product.id} value={product.id}>{product.name} · {product.stock} in stock</option>)}
                      </select>
                    </label>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Units received
                      <input name="quantity" type="number" min="1" required autoFocus className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="e.g. 24" />
                    </label>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Stock note
                      <input name="reason" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="Supplier delivery or stock count" />
                    </label>
                  </>
                ) : (
                  <>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Name
                  <input
                    name="name"
                    required
                    autoFocus
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    placeholder={config.type === 'products' ? 'e.g. Digital thermometer' : config.type === 'rentals' ? 'e.g. Foldable wheelchair' : 'Campaign or offer name'}
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {config.type === 'products' || config.type === 'rentals' ? 'Category' : 'Promotion type'}
                  <input
                    name="category"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    placeholder={config.type === 'products' ? 'Health devices' : config.type === 'rentals' ? 'Mobility equipment' : 'Store collection'}
                  />
                </label>
                {config.type === 'products' && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Brand / manufacturer
                      <input name="brand" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="Manufacturer" />
                    </label>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">SKU
                      <input name="sku" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="Optional stock code" />
                    </label>
                  </div>
                )}
                {config.type === 'products' && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Price (NPR)
                      <input
                        name="price"
                        type="number"
                        min="0"
                        required
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </label>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Available stock
                      <input
                        name="stock"
                        type="number"
                        min="0"
                        required
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </label>
                  </div>
                )}
                {config.type === 'products' && (
                  <>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Prescription requirement
                      <select name="prescriptionRequired" value={newProductRx ? 'true' : 'false'} onChange={(event) => setNewProductRx(event.target.value === 'true')} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"><option value="false">No prescription required</option><option value="true">Prescription required (Rx)</option></select>
                    </label>
                    {newProductRx && (
                      <>
                        <div className="grid grid-cols-2 gap-3">
                          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Strength
                            <input name="strength" required className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="e.g. 500 mg" />
                          </label>
                          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Dosage form
                            <input name="dosageForm" required className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="e.g. Tablet" />
                          </label>
                        </div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Composition
                          <textarea name="composition" required rows="2" className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="Composition as listed by the manufacturer" />
                        </label>
                        <p className="rounded-lg bg-blue-50 px-3 py-2 text-[11px] text-blue-800 dark:bg-blue-950/40 dark:text-blue-200">The customer checkout will require a prescription and pharmacy review before payment.</p>
                      </>
                    )}
                  </>
                )}
                {config.type === 'rentals' && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Daily rental rate (NPR)
                        <input name="dailyRate" type="number" min="1" required className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                      </label>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Refundable deposit (NPR)
                        <input name="deposit" type="number" min="0" required className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                      </label>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Units available
                        <input name="units" type="number" min="1" required defaultValue="1" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                      </label>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Minimum rental (days)
                        <input name="minimumDays" type="number" min="1" required defaultValue="1" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                      </label>
                    </div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Pickup area
                      <input name="pickupArea" required className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="e.g. Kupondole, Lalitpur" />
                    </label>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Equipment condition
                      <select name="condition" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"><option>New</option><option>Excellent</option><option>Good</option><option>Refurbished</option></select>
                    </label>
                    <p className="rounded-lg bg-blue-50 px-3 py-2 text-[11px] text-blue-800 dark:bg-blue-950/40 dark:text-blue-200">Equipment rentals remain in the rental workflow. Deposits are 100% refundable and are not part of purchase orders.</p>
                  </>
                )}
                {config.type === 'promotions' && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Discount (%)
                      <input name="discount" type="number" min="0" max="100" defaultValue="0" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                    </label>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Starts
                      <input name="starts" type="date" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                    </label>
                    <label className="col-span-2 text-xs font-semibold text-slate-700 dark:text-slate-300">Ends
                      <input name="ends" type="date" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                    </label>
                  </div>
                )}
                  </>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="rounded-lg bg-[#1A56DB] px-4 py-2 text-xs font-bold text-white">
                    {config.type === 'inventory' ? 'Receive stock' : config.type === 'rentals' ? 'Save listing' : config.type === 'products' ? 'Create product' : 'Save promotion'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function getRowActions(workspace, type, row) {
  if (type === 'verification') return [['Reject application', 'Rejected'], ['Approve vendor', 'Verified']];
  if (type === 'vendors') {
    if (workspace === 'admin') {
      return row?.status === 'Verified'
        ? [['Flag for review', 'Review needed'], ['Suspend vendor', 'Suspended']]
        : [['Reject application', 'Rejected'], ['Verify vendor', 'Verified']];
    }
    return row?.status === 'Verified' ? [['Suspend vendor', 'Suspended'], ['Open profile', 'Verified']] : [['Reject', 'Rejected'], ['Verify', 'Verified']];
  }
  if (workspace === 'admin' && type === 'products') {
    return [['Flag listing for review', 'Review needed'], ['Approve listing', 'Active']];
  }
  if (type === 'orders')
    return workspace === 'vendor'
      ? [['Mark preparing', 'Preparing'], ['Ready for pickup', 'Ready for pickup'], ['Complete order', 'Completed']]
      : [['Mark processing', 'Processing'], ['Dispatched', 'Dispatched'], ['Delivered', 'Delivered']];
  if (type === 'rentals')
    return workspace === 'vendor' && row?.recordKind === 'Rental listing · daily rate'
      ? [['Activate listing', 'Active'], ['Pause listing', 'Paused']]
      : workspace === 'vendor'
      ? [['Confirm request', 'Confirmed'], ['Mark on rent', 'On rent'], ['Complete return', 'Completed']]
      : [['Approve booking', 'Approved'], ['Mark active', 'Active'], ['Complete return', 'Completed']];
  if (type === 'customers')
    return row?.status === 'Active' ? [['Flag for review', 'Review needed'], ['Suspend account', 'Suspended']] : [['Restore account', 'Active'], ['Flag for review', 'Review needed']];
  if (type === 'payments') return [['Mark processing', 'Processing'], ['Settle payment', 'Settled'], ['Record refund', 'Refund issued']];
  if (type === 'ads') return [['Pause campaign', 'Paused'], ['Send for review', 'In review'], ['Activate campaign', 'Active']];
  if (type === 'reports') return [['Needs follow-up', 'Needs follow-up'], ['Resolve report', 'Resolved']];
  if (type === 'reviews') return [['Flag review', 'Flagged'], ['Close review', 'Closed']];
  return [['Mark in review', 'Review needed'], ['Complete', 'Completed']];
}

function requiresAdminConfirmation(actionLabel) {
  return /reject|suspend|refund|flag/i.test(actionLabel);
}

function valueFor(column, row, formatPrice) {
  const map = {
    Product: row.name,
    Business: row.name,
    Vendor: row.vendor || row.name,
    Customer: row.customer || row.name,
    'Customer / listing': row.customer || row.name,
    Order: row.id,
    Booking: row.name,
    'Rental / booking': row.name,
    Promotion: row.name,
    Campaign: row.name,
    Review: row.name,
    Report: row.name,
    Payment: row.name,
    Category: row.category,
    'Business type': row.type,
    Type: row.type,
    Placement: row.placement,
    Reach: row.reach,
    Price: formatPrice(row.price || 0),
    Amount: formatPrice(row.amount || 0),
    'Booking value': formatPrice(row.amount || 0),
    'Booking value / daily rate': row.recordKind === 'Rental listing · daily rate' ? `${formatPrice(row.amount || 0)} / day` : formatPrice(row.amount || 0),
    Stock: row.stock,
    Location: row.location,
    Joined: row.joined,
    Submitted: row.joined,
    Placed: row.date,
    Schedule: row.date,
    'Schedule / availability': row.date,
    Contact: row.email || row.phone,
    Orders: row.orders,
    'Submitted by': row.submittedBy,
    Received: row.date,
    Date: row.date,
    Account: row.party,
    Method: row.method,
  };
  return map[column] ?? row[column.toLowerCase()] ?? '—';
}

function ProfileSettings({ workspace, page }) {
  const { user } = useAuth();
  const activePath = `/${workspace}/${page}`;
  const isNotifications = page.endsWith('notifications');
  const isAppearance = page.endsWith('appearance');
  const isSecurity = page.endsWith('security');
  const isSessions = page.endsWith('sessions');
  const isStore = page === 'profile/store';
  const isVerification = page === 'profile/verification';
  const isAccess = page === 'profile/access';

  const title = isNotifications
    ? 'Notification preferences'
    : isAppearance
      ? 'Language & appearance'
      : isSecurity
        ? 'Password & security'
        : isSessions
          ? 'Login activity & sessions'
          : isStore
            ? 'Store profile'
            : isVerification
              ? 'Business verification'
              : isAccess
                ? 'Admin role & access'
                : 'Personal information';

  const dataKey = `${workspace}_profile_${page.replaceAll('/', '_')}`;
  const defaults =
    workspace === 'vendor'
      ? {
          name: user?.name || 'Store Manager',
          email: user?.identifier || 'store@example.com',
          phone: '+977 9800000000',
          business: 'Everest Community Pharmacy',
          address: 'New Baneshwor, Kathmandu',
          description: 'Community pharmacy serving families across Kathmandu.',
          license: 'DDA-2048-NP',
          pan: '604000000',
          language: 'English',
        }
      : {
          name: user?.name || 'Platform Administrator',
          email: user?.identifier || 'admin@sanjeevani.np',
          phone: '+977 9800000001',
          department: 'Marketplace Operations',
          role: 'Platform Administrator',
          access: 'Vendor verification, marketplace operations, reports',
          language: 'English',
        };

  const [values, setValues] = useState(() => readStored(dataKey, defaults));
  const [saved, setSaved] = useState(false);
  const [toggles, setToggles] = useState(() =>
    readStored(`${dataKey}_toggles`, {
      orders: true,
      rentals: true,
      inventory: true,
      reviews: true,
      security: true,
      platform: true,
      payments: true,
      reports: true,
    }),
  );
  const [sessions, setSessions] = useState(() =>
    readStored(`${dataKey}_sessions`, [
      ['This device', 'Windows · Chrome · Kathmandu', 'Current session'],
      ['Previous session', 'Android · Chrome · Lalitpur', '11 Dec 2026 · 8:42 PM'],
    ]),
  );
  const [twoFactor, setTwoFactor] = useState(() => readStored(`${dataKey}_two_factor`, false));
  const [message, setMessage] = useState('');

  const change = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };

  const save = (event) => {
    event.preventDefault();
    saveStored(dataKey, values);
    setSaved(true);
    setMessage('Changes saved.');
    window.setTimeout(() => setMessage(''), 3200);
  };

  const uploadFile = (event, key, imageOnly = false) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (file.size > 1500000) {
      setMessage('Choose a file smaller than 1.5 MB.');
      return;
    }
    if (imageOnly && !file.type.startsWith('image/')) {
      setMessage('Choose an image file.');
      return;
    }
    const persistFile = (fileValue) => {
      const next = { ...values, [key]: fileValue };
      if (isVerification) next.verificationStatus = 'Resubmission submitted';
      setValues(next);
      saveStored(dataKey, next);
      setSaved(true);
      setMessage(`${file.name} uploaded.`);
    };
    if (imageOnly) {
      const reader = new FileReader();
      reader.onload = () => persistFile(String(reader.result));
      reader.readAsDataURL(file);
    } else {
      persistFile({ name: file.name, type: file.type, size: file.size });
    }
  };

  return (
    <div className="space-y-5 animate-[workspace-in_.24s_ease-out]">
      {workspace === 'admin' ? <AdminHeroBanner
        page={page}
        image="profile-settings.webp"
        eyebrow="ACCOUNT & SECURITY"
        title={title}
        subtitle={ADMIN_PROFILE_COPY[page] || 'Manage your administrator profile and platform security preferences.'}
      /> : <VendorHeroBanner title="Profile & settings" eyebrow="ACCOUNT WORKSPACE" subtitle="Manage your business profile, store information, and account preferences." />}

      <div className="grid items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav
          aria-label="Profile settings"
          className="rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <p className="px-3 pb-2 pt-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {workspace === 'vendor' ? 'Account & preferences' : 'Account & security'}
          </p>
          {PROFILE_LINKS[workspace].map(([label, to]) => (
            <Link
              key={to}
              to={to}
              className={`mb-1 block rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                activePath === to
                  ? 'bg-blue-50 text-[#1A56DB] dark:bg-blue-500/15 dark:text-blue-300'
                  : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h3 className="font-[var(--font-heading)] text-base font-extrabold text-slate-900 dark:text-white">{title}</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {isAccess ? 'Role permissions and administrative access level.' : 'Keep your account details accurate and up to date.'}
              </p>
            </div>
          </div>

          {isNotifications ? (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {(workspace === 'vendor'
                ? [
                    ['orders', 'New order alerts', 'Receive updates when customers place an order.'],
                    ['rentals', 'Rental requests', 'Get notified of booking requests and return dates.'],
                    ['inventory', 'Inventory alerts', 'See low-stock and out-of-stock reminders.'],
                    ['reviews', 'Customer reviews', 'Know when customers leave store feedback.'],
                  ]
                : [
                    ['platform', 'Platform activity', 'Updates about significant platform changes.'],
                    ['payments', 'Payment alerts', 'Notifications about payment processing and settlements.'],
                    ['reports', 'Reports and system notifications', 'Review submitted reports and system events.'],
                  ]
              ).map(([key, label, text]) => (
                <ToggleRow
                  key={key}
                  label={label}
                  description={text}
                  checked={toggles[key]}
                  onChange={(checked) => {
                    const next = { ...toggles, [key]: checked };
                    setToggles(next);
                    saveStored(`${dataKey}_toggles`, next);
                  }}
                />
              ))}
            </div>
          ) : isAppearance ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Language
                <select
                  value={values.language || 'English'}
                  onChange={(event) => change('language', event.target.value)}
                  className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option>English</option>
                  <option>नेपाली</option>
                </select>
              </label>
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Interface density</p>
                <div className="mt-2 flex gap-2">
                  {['Comfortable', 'Compact'].map((mode) => (
                    <button
                      type="button"
                      key={mode}
                      onClick={() => change('density', mode)}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                        values.density === mode || (!values.density && mode === 'Comfortable')
                          ? 'border-blue-300 bg-blue-50 text-[#1A56DB] dark:border-blue-500/50 dark:bg-blue-500/15 dark:text-blue-300'
                          : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
              <button type="button" onClick={save} className="w-fit rounded-lg bg-[#1A56DB] px-4 py-2.5 text-xs font-bold text-white">
                Save preferences
              </button>
            </div>
          ) : isSecurity ? (
            <div className="mt-5 max-w-xl">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  if (data.get('newPassword') !== data.get('confirmPassword')) {
                    setMessage('The new passwords do not match.');
                    return;
                  }
                  saveStored(`${dataKey}_password_changed`, new Date().toISOString());
                  setMessage('Password updated successfully.');
                  window.setTimeout(() => setMessage(''), 3200);
                }}
                className="space-y-4"
              >
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Current password
                  <input
                    name="currentPassword"
                    type="password"
                    required
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  New password
                  <input
                    name="newPassword"
                    type="password"
                    minLength="8"
                    required
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Confirm new password
                  <input
                    name="confirmPassword"
                    type="password"
                    minLength="8"
                    required
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={twoFactor}
                    onChange={(event) => {
                      setTwoFactor(event.target.checked);
                      saveStored(`${dataKey}_two_factor`, event.target.checked);
                    }}
                    className="accent-[#1A56DB]"
                  />
                  Enable two-factor authentication
                </label>
                <button type="submit" className="rounded-lg bg-[#1A56DB] px-4 py-2.5 text-xs font-bold text-white">
                  Update security settings
                </button>
              </form>
            </div>
          ) : isSessions ? (
            <div className="mt-4 space-y-3">
              {sessions.map(([name, device, status]) => (
                <div
                  key={name}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-white">{name}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{device}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{status}</p>
                  </div>
                  {status !== 'Current session' && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = sessions.filter((session) => session[0] !== name);
                        setSessions(next);
                        saveStored(`${dataKey}_sessions`, next);
                        setMessage('Session ended.');
                      }}
                      className="w-fit rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      End session
                    </button>
                  )}
                </div>
              ))}
              {sessions.length === 1 && (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  No other active sessions.
                </p>
              )}
            </div>
          ) : isAccess ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                ['Assigned role', 'Platform Administrator'],
                ['Account status', 'Active'],
                ['Permission group', 'Marketplace operations'],
                ['Administrative access', 'Full operational access'],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/60">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
                  <p className="mt-2 text-xs font-semibold text-slate-800 dark:text-white">{value}</p>
                </div>
              ))}
            </div>
          ) : isVerification ? (
            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/40">
                <div>
                  <p className="text-xs font-bold text-amber-900 dark:text-amber-200">Business documents</p>
                  <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
                    Upload replacement documents to update your verification record.
                  </p>
                </div>
                <StatusPill status={values.verificationStatus || 'Review needed'} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ['Pharmacy / supplier licence', 'licenseDocument'],
                  ['PAN / VAT document', 'panDocument'],
                ].map(([label, key]) => (
                  <div key={key} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
                    <p className="mt-2 truncate text-xs font-semibold text-slate-800 dark:text-white">
                      {values[key]?.name || 'No document uploaded'}
                    </p>
                    <label className="mt-3 inline-flex cursor-pointer text-xs font-bold text-[#1A56DB] dark:text-blue-400">
                      {values[key] ? 'Replace document ↑' : 'Upload document ↑'}
                      <input type="file" accept=".pdf,image/*" onChange={(event) => uploadFile(event, key)} className="sr-only" />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={save} className="mt-5">
              <div className="mb-5 flex items-center gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
                <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-blue-100 text-base font-extrabold text-[#1A56DB] dark:bg-blue-500/20 dark:text-blue-300">
                  {values.profilePhoto ? (
                    <img src={values.profilePhoto} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    (values.name || 'S')
                      .split(' ')
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join('')
                  )}
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-white">Profile photo</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Upload a JPG or PNG photo (max 1.5 MB).</p>
                </div>
                <label className="ml-auto cursor-pointer text-xs font-bold text-[#1A56DB] dark:text-blue-400">
                  Change
                  <input type="file" accept="image/*" onChange={(event) => uploadFile(event, 'profilePhoto', true)} className="sr-only" />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {(isStore
                  ? [
                      ['business', 'Store name'],
                      ['address', 'Business address'],
                      ['license', 'Licence number'],
                      ['pan', 'PAN / VAT number'],
                    ]
                  : workspace === 'admin'
                    ? [
                        ['name', 'Full name'],
                        ['email', 'Official email'],
                        ['phone', 'Contact number'],
                        ['department', 'Department'],
                      ]
                    : [
                        ['name', 'Full name'],
                        ['email', 'Email address'],
                        ['phone', 'Contact number'],
                      ]
                ).map(([key, label]) => (
                  <label key={key} className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {label}
                    <input
                      value={values[key] || ''}
                      onChange={(event) => change(key, event.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </label>
                ))}
              </div>

              {isStore && (
                <>
                  <label className="mt-4 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Store description
                    <textarea
                      value={values.description || ''}
                      onChange={(event) => change('description', event.target.value)}
                      rows="3"
                      className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-xs outline-none focus:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </label>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                      <p className="text-xs font-bold text-slate-800 dark:text-white">Store logo</p>
                      {values.storeLogo && (
                        <img src={values.storeLogo} alt="Store logo preview" className="mt-2 h-16 w-16 rounded-lg border border-slate-100 object-cover" />
                      )}
                      <label className="mt-3 inline-flex cursor-pointer text-xs font-bold text-[#1A56DB] dark:text-blue-400">
                        {values.storeLogo ? 'Replace logo' : 'Upload logo'}
                        <input type="file" accept="image/*" onChange={(event) => uploadFile(event, 'storeLogo', true)} className="sr-only" />
                      </label>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                      <p className="text-xs font-bold text-slate-800 dark:text-white">Store image</p>
                      {values.storeImage && (
                        <img src={values.storeImage} alt="Store preview" className="mt-2 h-16 w-24 rounded-lg border border-slate-100 object-cover" />
                      )}
                      <label className="mt-3 inline-flex cursor-pointer text-xs font-bold text-[#1A56DB] dark:text-blue-400">
                        {values.storeImage ? 'Replace image' : 'Upload store image'}
                        <input type="file" accept="image/*" onChange={(event) => uploadFile(event, 'storeImage', true)} className="sr-only" />
                      </label>
                    </div>
                  </div>
                </>
              )}

              <div className="mt-5 flex items-center gap-3">
                <button type="submit" disabled={saved} className="rounded-lg bg-[#1A56DB] px-4 py-2.5 text-xs font-bold text-white disabled:bg-emerald-600">
                  {saved ? 'Saved' : 'Save changes'}
                </button>
                {saved && <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Saved.</span>}
              </div>
            </form>
          )}

          {message && (
            <p role="status" className="mt-4 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
              {message}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-xs font-semibold text-slate-800 dark:text-white">{label}</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-[#1A56DB]' : 'bg-slate-300 dark:bg-slate-700'}`}
      >
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${checked ? 'left-6' : 'left-1'}`} />
      </button>
    </div>
  );
}

function AnalyticsPage({ workspace, page, title, subtitle }) {
  const { formatPrice } = useCurrency();
  const vendor = workspace === 'vendor';
  const cards = vendor
    ? [
        ['Average Order Value', formatPrice(1240), '+5.2%'],
        ['Repeat Customers', '38%', '+3.1%'],
        ['Top Category', 'Wellness', '42% share'],
        ['Stock Turn', '4.2×', 'Healthy'],
      ]
    : [
        ['Orders Processed', '8,420', '+9.4%'],
        ['Rental Bookings', '612', '+6.1%'],
        ['Payment Success', '98.4%', 'Khalti'],
        ['Vendor Growth', '+11.2%', 'This month'],
      ];

  return (
    <div className="space-y-6 animate-[workspace-in_.24s_ease-out]">
      {vendor ? <VendorHeroBanner title={title} subtitle={subtitle} eyebrow="STORE INSIGHTS" /> : <AdminHeroBanner page={page} />}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, caption]) => (
          <MiniStat key={label} label={label} value={value} caption={caption} />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.95fr)]">
        <InteractiveOverviewChart admin={!vendor} />
        <div className="space-y-5">
          <TrafficDonutCard admin={!vendor} />
          <MonthlyGoalsCard admin={!vendor} />
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value, caption, accent = 'text-slate-900 dark:text-white' }) {
  const palette = label.toLowerCase().includes('visible')
    ? { stroke: '#0F9F95', fill: '#CCFBF1' }
    : label.toLowerCase().includes('status')
      ? { stroke: '#F97316', fill: '#FFEDD5' }
      : { stroke: '#1A56DB', fill: '#DBEAFE' };

  return (
    <article className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p>
          <p className={`mt-2 font-[var(--font-heading)] text-2xl font-extrabold ${accent}`}>{value}</p>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{caption}</p>
        </div>
        <svg viewBox="0 0 112 48" className="mt-1 h-12 w-24 shrink-0 sm:w-28" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`stat-fill-${label.replace(/\W/g, '').toLowerCase()}`} x1="56" y1="5" x2="56" y2="48" gradientUnits="userSpaceOnUse">
              <stop stopColor={palette.fill} stopOpacity=".9" />
              <stop offset="1" stopColor={palette.fill} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M2 39C12 37 14 29 24 31S39 34 47 25 61 28 70 19 85 23 93 12 103 15 110 6V48H2V39Z" fill={`url(#stat-fill-${label.replace(/\W/g, '').toLowerCase()})`} />
          <path d="M2 39C12 37 14 29 24 31S39 34 47 25 61 28 70 19 85 23 93 12 103 15 110 6" stroke={palette.stroke} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="110" cy="6" r="3" fill={palette.stroke} stroke="white" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="mt-4 flex h-1.5 gap-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" aria-hidden="true">
        {[34, 52, 42, 67, 59, 82, 72, 100].map((height, index) => (
          <span key={height} className="h-full flex-1 rounded-full" style={{ backgroundColor: palette.stroke, opacity: 0.2 + index * 0.1 }} />
        ))}
      </div>
    </article>
  );
}

function StatusPill({ status = 'Unknown' }) {
  const tone = /approved|verified|active|completed|delivered|settled|replied|ready|on rent/i.test(status)
    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
    : /reject|out of stock|closed/i.test(status)
      ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
      : /low stock|pending|review|request|processing|preparing|open|scheduled|refundable/i.test(status)
        ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${tone}`}>
      <i className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function NotFoundWorkspace({ workspace }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">Workspace page not found</h2>
      <Link to={`/${workspace}/dashboard`} className="mt-3 inline-block text-sm font-bold text-[#1A56DB] dark:text-blue-400">
        Return to dashboard
      </Link>
    </div>
  );
}

export default WorkspacePage;
