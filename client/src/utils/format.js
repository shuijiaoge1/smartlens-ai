/**
 * Format price in yuan
 */
export function formatPrice(price, currency = '¥') {
  if (price == null || isNaN(price)) return '--';
  return `${currency}${Number(price).toFixed(2)}`;
}

/**
 * Format sales volume
 */
export function formatSales(volume) {
  if (!volume) return '';
  if (volume >= 10000) return `${(volume / 10000).toFixed(1)}万`;
  if (volume >= 1000) return `${(volume / 1000).toFixed(1)}千`;
  return String(volume);
}

/**
 * Calculate discount percentage
 */
export function calcDiscount(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round((1 - price / originalPrice) * 100);
}

/**
 * Calculate effective price (after coupon)
 */
export function calcEffectivePrice(price, couponAmount = 0) {
  return Math.max(0, Number(price || 0) - Number(couponAmount || 0));
}

/**
 * Format date string
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return `${m}/${day}`;
}

/**
 * Debounce
 */
export function debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * Truncate text
 */
export function truncate(text, maxLen = 50) {
  if (!text || text.length <= maxLen) return text || '';
  return text.slice(0, maxLen) + '...';
}
