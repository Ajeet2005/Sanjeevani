const EXCLUDED_AVAILABILITY_STATUSES = new Set([
  'Cancelled',
  'Rejected',
  'Returned',
  'Completed',
]);

const DAY_MS = 24 * 60 * 60 * 1000;

function parseDateInput(value) {
  if (!value) return null;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T12:00:00`)
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function getRentalDuration(startDate, endDate) {
  const start = parseDateInput(startDate);
  const end = parseDateInput(endDate);
  if (!start || !end || end <= start) return 0;
  return Math.round((end.getTime() - start.getTime()) / DAY_MS);
}

function getBundlePrice(days, dailyRate, weeklyRate, monthlyRate) {
  const dailyTotal = dailyRate * days;
  const weeklyTotal = weeklyRate
    ? Math.floor(days / 7) * weeklyRate + (days % 7) * dailyRate
    : dailyTotal;
  const remainingAfterMonths = days % 30;
  const monthlyTotal = monthlyRate
    ? Math.floor(days / 30) * monthlyRate +
      Math.floor(remainingAfterMonths / 7) * (weeklyRate || dailyRate * 7) +
      (remainingAfterMonths % 7) * dailyRate
    : dailyTotal;

  return Math.min(dailyTotal, weeklyTotal, monthlyTotal);
}

export function calculateRentalQuote(item, startDate, endDate, deliveryFee = 0) {
  const days = getRentalDuration(startDate, endDate);
  const minimumDays = Number(item?.minRentalDays) || 1;
  const valid = days >= minimumDays;
  const rentalFee = valid
    ? getBundlePrice(
        days,
        Number(item.ratePerDay) || 0,
        Number(item.weeklyRate) || 0,
        Number(item.monthlyRate) || 0,
      )
    : 0;
  const deposit = Number(item?.refundableDeposit) || 0;
  const delivery = Number(deliveryFee) || 0;

  return {
    days,
    minimumDays,
    valid,
    rentalFee,
    deposit,
    deliveryFee: delivery,
    total: rentalFee + deposit + delivery,
  };
}

export function isEquipmentAvailable(item, rentals, startDate, endDate, ignoreRentalId = '') {
  const start = parseDateInput(startDate);
  const end = parseDateInput(endDate);
  if (!item || !start || !end || end <= start) return false;

  const occupiedUnits = rentals.filter((rental) => {
    if (
      rental.id === ignoreRentalId ||
      rental.equipmentId !== item.id ||
      EXCLUDED_AVAILABILITY_STATUSES.has(rental.status)
    ) {
      return false;
    }

    const rentalStart = parseDateInput(rental.startDate);
    const rentalEnd = parseDateInput(rental.endDate);
    return rentalStart && rentalEnd && start < rentalEnd && end > rentalStart;
  }).length;

  return occupiedUnits < Math.max(1, Number(item.availableUnits) || 1);
}

export function toDateInput(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function formatRentalDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return 'Not set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-NP', options).format(date);
}

export function getActiveRentalStatuses() {
  return ['Active', 'Extension Requested', 'Return Requested', 'Return Scheduled', 'Return Due', 'Inspection Pending'];
}

export function getRentalHistoryStatuses() {
  return ['Returned', 'Completed', 'Cancelled', 'Rejected', 'Expired'];
}
