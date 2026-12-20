// Formatting helpers for fictional account and card identifiers.

/** Shows only the last 4 characters: "XK05 1212 ... 4821" -> "•••• 4821". */
export function maskIdentifier(identifier) {
  const clean = String(identifier).replace(/\s/g, '');
  return '•••• ' + clean.slice(-4);
}

/** Groups an IBAN-like string into blocks of four characters. */
export function groupIban(identifier) {
  return String(identifier)
    .replace(/\s/g, '')
    .replace(/(.{4})/g, '$1 ')
    .trim();
}

/** Masked card number, e.g. "•••• •••• •••• 4582". */
export function maskCardNumber(last4) {
  return `•••• •••• •••• ${last4}`;
}

/** Initials from a full name: "Arta Berisha" -> "AB". */
export function initials(fullName) {
  return String(fullName)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

/** Simple string interpolation: fill("Hello {name}", {name: "Arta"}). */
export function fill(template, params = {}) {
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    params[key] !== undefined ? String(params[key]) : match
  );
}
