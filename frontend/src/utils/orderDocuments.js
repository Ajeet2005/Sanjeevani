import { jsPDF } from 'jspdf';
import { formatNpr, getOrderItemStatus } from './orderFlow.js';

function drawDocumentHeader(document, invoiceNumber, isPartial) {
  document.setFillColor(26, 86, 219);
  document.rect(0, 0, 210, 38, 'F');
  document.setTextColor(255, 255, 255);
  document.setFont('helvetica', 'bold');
  document.setFontSize(20);
  document.text('Sanjeevani', 15, 17);
  document.setFont('helvetica', 'normal');
  document.setFontSize(9);
  document.text('Healthcare marketplace · Nepal', 15, 24);
  document.setFont('helvetica', 'bold');
  document.setFontSize(13);
  document.text(isPartial ? 'Partial invoice' : 'Invoice', 195, 16, { align: 'right' });
  document.setFont('helvetica', 'normal');
  document.setFontSize(9);
  document.text(invoiceNumber, 195, 24, { align: 'right' });
  document.setTextColor(31, 41, 55);
}

function drawSectionLabel(document, text, y) {
  document.setFont('helvetica', 'bold');
  document.setFontSize(10);
  document.setTextColor(26, 86, 219);
  document.text(text.toUpperCase(), 15, y);
  document.setDrawColor(219, 234, 254);
  document.line(15, y + 2, 195, y + 2);
  document.setTextColor(31, 41, 55);
}

function drawItemTableHeader(document, y) {
  document.setFont('helvetica', 'bold');
  document.setFontSize(8);
  document.text('Product', 15, y);
  document.text('Qty', 130, y, { align: 'right' });
  document.text('Unit price', 160, y, { align: 'right' });
  document.text('Amount', 195, y, { align: 'right' });
  document.setDrawColor(203, 213, 225);
  document.line(15, y + 2, 195, y + 2);
}

function addPageIfNeeded(document, y, reserve, invoiceNumber, isPartial) {
  if (y + reserve <= 280) return y;
  document.addPage();
  drawDocumentHeader(document, invoiceNumber, isPartial);
  return 50;
}

export function getOrderInvoiceBreakdown(order, items = order?.items || []) {
  const isPartial = items.length < (order?.items?.length || 0);
  if (!isPartial) {
    return {
      isPartial: false,
      subtotal: Number(order?.subtotal) || 0,
      deliveryFee: Number(order?.deliveryFee) || 0,
      discount: Number(order?.discount) || 0,
      total: Number(order?.total) || 0,
    };
  }

  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  const orderSubtotal = Number(order?.subtotal) || 0;
  const allocation = orderSubtotal > 0 ? subtotal / orderSubtotal : 0;
  const deliveryFee = Math.round((Number(order?.deliveryFee) || 0) * allocation);
  const discount = Math.round((Number(order?.discount) || 0) * allocation);

  return {
    isPartial: true,
    subtotal,
    deliveryFee,
    discount,
    total: subtotal + deliveryFee - discount,
  };
}

export function createOrderDocument(order, customer, items = order?.items || []) {
  if (!order || !Array.isArray(order.items)) {
    throw new Error('A valid order is required to create this invoice.');
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('At least one delivered order item is required to create this invoice.');
  }
  if (items.some((item) => getOrderItemStatus(order, item) !== 'Delivered')) {
    throw new Error('Invoices can only be created for delivered items.');
  }

  const breakdown = getOrderInvoiceBreakdown(order, items);
  const itemSuffix = breakdown.isPartial ? `-${items.map((item) => item.id).join('-')}` : '';
  const invoiceNumber = `INV-${order.id.replace(/^ORD-/, '')}${itemSuffix}`;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  drawDocumentHeader(doc, invoiceNumber, breakdown.isPartial);

  let y = 50;
  drawSectionLabel(doc, 'Order and customer', y);
  y += 9;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Order ID: ${order.id}`, 15, y);
  doc.text(`Date: ${order.date}`, 110, y);
  y += 6;
  doc.text(`Customer: ${customer?.fullName || 'Customer'}`, 15, y);
  doc.text(`Phone: ${customer?.phone || 'Not provided'}`, 110, y);
  y += 6;
  const addressLines = doc.splitTextToSize(`Delivery address: ${order.deliveryAddress || 'Not provided'}`, 175);
  doc.text(addressLines, 15, y);
  y += Math.max(addressLines.length * 4.5, 6) + 6;

  drawSectionLabel(doc, 'Items', y);
  y += 8;
  drawItemTableHeader(doc, y);
  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  if (breakdown.isPartial) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Delivered items only · Shared charges allocated by item value.', 15, y);
    y += 6;
  }

  items.forEach((item) => {
    const pageCount = doc.getNumberOfPages();
    y = addPageIfNeeded(doc, y, 14, invoiceNumber, breakdown.isPartial);
    if (doc.getNumberOfPages() > pageCount) {
      drawSectionLabel(doc, 'Items', y);
      y += 8;
      drawItemTableHeader(doc, y);
      y += 8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
    }

    const nameLines = doc.splitTextToSize(item.name || 'Order item', 105);
    doc.text(nameLines, 15, y);
    doc.text(String(item.qty), 130, y, { align: 'right' });
    doc.text(formatNpr(item.price), 160, y, { align: 'right' });
    doc.text(formatNpr(item.price * item.qty), 195, y, { align: 'right' });
    y += Math.max(nameLines.length * 4, 5) + 4;
    doc.setDrawColor(226, 232, 240);
    doc.line(15, y - 1, 195, y - 1);
  });

  y = addPageIfNeeded(doc, y, 55, invoiceNumber, breakdown.isPartial) + 4;
  doc.setFontSize(9);
  doc.text('Subtotal', 145, y, { align: 'right' });
  doc.text(formatNpr(breakdown.subtotal), 195, y, { align: 'right' });
  y += 6;
  doc.text('Delivery fee', 145, y, { align: 'right' });
  doc.text(formatNpr(breakdown.deliveryFee), 195, y, { align: 'right' });
  y += 6;
  doc.text('Discount', 145, y, { align: 'right' });
  doc.text(breakdown.discount ? `-${formatNpr(breakdown.discount)}` : formatNpr(0), 195, y, { align: 'right' });
  y += 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(26, 86, 219);
  doc.text('Total paid', 145, y, { align: 'right' });
  doc.text(formatNpr(breakdown.total), 195, y, { align: 'right' });
  doc.setTextColor(31, 41, 55);

  y += 11;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Payment method: ${order.paymentMethod || 'Not available'}`, 15, y);
  doc.text(`Payment status: ${order.paymentStatus || 'Not available'}`, 110, y);
  y += 6;
  doc.text(`Transaction ID: ${order.transactionId || 'Not available'}`, 15, y);
  doc.text(`Payment date: ${order.paymentDate || order.date}`, 110, y);

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Generated by Sanjeevani. Keep this invoice for your records.', 15, 285);
  return doc;
}

export function downloadOrderDocument(order, customer, items = order?.items || []) {
  const document = createOrderDocument(order, customer, items);
  const breakdown = getOrderInvoiceBreakdown(order, items);
  const itemSuffix = breakdown.isPartial ? `-${items.map((item) => item.id).join('-')}` : '';
  const fileName = `Invoice-${order.id}${itemSuffix}.pdf`;
  document.save(fileName);
  return fileName;
}
