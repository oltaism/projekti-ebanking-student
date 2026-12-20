// Simple unique identifier helpers for simulated records.

export function createId(prefix = 'id') {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

/** Human readable reference number shown on receipts, e.g. "LB-2612-48291". */
export function createReference() {
  const date = new Date();
  const yy = String(date.getFullYear()).slice(2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const random = Math.floor(10000 + Math.random() * 90000);
  return `LB-${yy}${mm}-${random}`;
}
