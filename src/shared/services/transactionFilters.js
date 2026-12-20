// Searching, filtering and sorting transactions (used by both applications).

export const defaultFilters = {
  search: '',
  type: 'all', // 'all' | 'income' | 'expense'
  category: 'all',
  accountId: 'all',
  dateFrom: '',
  dateTo: '',
  sortBy: 'date-desc', // 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'
};

/**
 * Returns a new filtered + sorted array. `getName` converts a transaction to
 * its visible (translated) name so that searching works in both languages.
 */
export function filterTransactions(transactions, filters, getName = (tx) => tx.name) {
  const search = filters.search.trim().toLowerCase();

  const result = transactions.filter((tx) => {
    if (search) {
      const text = `${getName(tx)} ${tx.description} ${tx.reference}`.toLowerCase();
      if (!text.includes(search)) return false;
    }
    if (filters.type !== 'all' && tx.type !== filters.type) return false;
    if (filters.category !== 'all' && tx.category !== filters.category) return false;
    if (filters.accountId !== 'all' && tx.accountId !== filters.accountId) return false;
    const day = tx.date.slice(0, 10);
    if (filters.dateFrom && day < filters.dateFrom) return false;
    if (filters.dateTo && day > filters.dateTo) return false;
    return true;
  });

  // Copy before sorting, so the original array is never changed.
  return [...result].sort((a, b) => {
    switch (filters.sortBy) {
      case 'date-asc':
        return a.date.localeCompare(b.date);
      case 'amount-desc':
        return b.amountCents - a.amountCents;
      case 'amount-asc':
        return a.amountCents - b.amountCents;
      default:
        return b.date.localeCompare(a.date);
    }
  });
}

/** Splits an array into pages. */
export function paginate(items, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * pageSize;
  return { pageItems: items.slice(start, start + pageSize), totalPages, currentPage };
}
