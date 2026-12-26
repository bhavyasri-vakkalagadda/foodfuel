export const DELIVERY_FEE = 40;

const USD_TO_INR_MENU_FACTOR = 22;

export const parsePrice = (price) => {
  if (typeof price === 'number') return Number.isNaN(price) ? 0 : price;
  const raw = String(price || '').trim();
  const val = parseFloat(raw.replace(/[^0-9.]/g, ''));
  if (Number.isNaN(val)) return 0;
  // Convert any legacy USD strings (e.g. from older Firestore records) to INR menu pricing
  if (raw.includes('$')) {
    return Math.round((val * USD_TO_INR_MENU_FACTOR) / 10) * 10;
  }
  return val;
};

export const formatPrice = (price) => {
  const num = parsePrice(price);
  return Number.isInteger(num) ? `₹${num}` : `₹${num.toFixed(2)}`;
};

export const formatMoney = (amount) => {
  const num = Number(amount) || 0;
  return `₹${num.toFixed(2)}`;
};
