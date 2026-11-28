// Formatting helpers. Money, percentages and times, in one place, so every view prints
// a price the same way and the numbers line up in a column.

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
});

/** "$1,049.00" — a price as a shopper reads it. */
export function usd(value) {
  return money.format(value);
}

/** "57%" — a discount, rounded, never a bare float on screen. */
export function pct(value) {
  return `${Math.round(value)}%`;
}

/** "12:27 UTC" on the day it was read, or the date once that day has passed. */
export function checkedAt(iso, now = new Date()) {
  const when = new Date(iso);
  if (Number.isNaN(when.getTime())) return 'unknown';
  const sameDay = when.toISOString().slice(0, 10) === now.toISOString().slice(0, 10);
  const time = when.toISOString().slice(11, 16);
  if (sameDay) return `${time} UTC today`;
  return `${when.toISOString().slice(0, 10)} ${time} UTC`;
}

/** The store's own hostname, for a link that shows where it goes before it is clicked. */
export function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** "23" and not "23.0" — a dollar figure with cents only when it has them. */
export function usdShort(value) {
  return Number.isInteger(value) ? `$${value.toLocaleString('en-US')}` : usd(value);
}
