// Money helpers.
// All amounts inside the application are stored as INTEGER CENTS
// (e.g. 12.50 EUR -> 1250) so that additions and subtractions never
// produce floating-point errors such as 0.1 + 0.2 = 0.30000000000000004.

export const CURRENCY = 'EUR';

const SQ_SUPPORTED = Intl.NumberFormat.supportedLocalesOf(['sq']).length > 0;
// Albanian uses a space as thousands separator and a comma for decimals
// ("1 234,50 €"). French formatting is identical, so it is used as a fallback
// when the browser has no Albanian locale data.
const LOCALES = { sq: SQ_SUPPORTED ? 'sq-AL' : 'fr-FR', en: 'en-IE' };

/** Formats integer cents as a currency string, e.g. 125050 -> "€1,250.50". */
export function formatMoney(cents, language = 'sq', options = {}) {
  const value = (Number(cents) || 0) / 100;
  const formatter = new Intl.NumberFormat(LOCALES[language] || LOCALES.en, {
    style: 'currency',
    currency: CURRENCY,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options,
  });
  return formatter.format(value);
}

/** Formats a signed amount for a transaction: "+€10.00" or "−€10.00". */
export function formatSignedMoney(cents, type, language = 'sq') {
  const sign = type === 'income' ? '+' : '−';
  return sign + formatMoney(Math.abs(cents), language);
}

/**
 * Converts the text a user typed into an amount field into integer cents.
 * Accepts "12", "12.5", "12,50" and "1 250,00". Returns NaN for invalid input.
 */
export function parseAmountToCents(input) {
  if (input === null || input === undefined) return NaN;
  let text = String(input).trim().replace(/\s/g, '');
  if (text === '') return NaN;

  // If both separators are present, the last one is the decimal separator.
  const lastComma = text.lastIndexOf(',');
  const lastDot = text.lastIndexOf('.');
  if (lastComma > -1 && lastDot > -1) {
    if (lastComma > lastDot) {
      text = text.replace(/\./g, '').replace(',', '.');
    } else {
      text = text.replace(/,/g, '');
    }
  } else {
    text = text.replace(',', '.');
  }

  if (!/^\d+(\.\d{1,2})?$/.test(text)) return NaN;

  const [whole, fraction = ''] = text.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

/** Sums the amountCents property of an array of objects. */
export function sumCents(items) {
  return items.reduce((total, item) => total + item.amountCents, 0);
}

/** Converts cents to the text placed in an amount input: 5840 -> "58,40" (sq) or "58.40" (en). */
export function centsToInput(cents, language = 'sq') {
  const text = (cents / 100).toFixed(2);
  return language === 'sq' ? text.replace('.', ',') : text;
}
