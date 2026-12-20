// Page 5 – Transaction history: search, filters, sorting, pagination and CSV export.

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import TransactionsTable from '../components/TransactionsTable.jsx';
import TransactionModal from '../components/TransactionModal.jsx';
import Pagination from '../components/Pagination.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { categoryNames } from '../../shared/data/categories.js';
import { defaultFilters, filterTransactions, paginate } from '../../shared/services/transactionFilters.js';
import { calculateTotals } from '../../shared/services/analytics.js';
import { transactionName, accountName } from '../../shared/utils/display.js';
import { formatMoney } from '../../shared/utils/money.js';
import { toCsv, downloadCsv } from '../../shared/utils/csv.js';

const PAGE_SIZE = 10;

export default function TransactionsPage({ state, t, language, notify, query }) {
  const [filters, setFilters] = useState({ ...defaultFilters, search: query.q || '', accountId: query.account || 'all' });
  const [page, setPage] = useState(1);
  const [selectedTx, setSelectedTx] = useState(null);

  const getName = (tx) => transactionName(tx, t);
  const filtered = filterTransactions(state.transactions, filters, getName);
  const { pageItems, totalPages, currentPage } = paginate(filtered, page, PAGE_SIZE);
  const totals = calculateTotals(filtered);

  function update(name, value) {
    setFilters({ ...filters, [name]: value });
    setPage(1); // a new filter always starts at the first page
  }

  function exportCsv() {
    const headers = [t('tx.date'), t('tx.transaction'), t('tx.description'), t('tx.category'), t('tx.account'), t('tx.type'), t('tx.amount') + ' (EUR)', t('tx.reference')];
    const rows = filtered.map((tx) => [
      tx.date.replace('T', ' ').slice(0, 16),
      getName(tx),
      tx.description,
      t(`categories.${tx.category}`),
      accountName(state.accounts.find((account) => account.id === tx.accountId), t),
      t(`tx.types.${tx.type}`),
      ((tx.type === 'income' ? 1 : -1) * tx.amountCents / 100).toFixed(2),
      tx.reference,
    ]);
    downloadCsv(`teb-transactions-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(headers, rows));
    notify(t('tx.exported', { count: filtered.length }));
  }

  return (
    <div className="d-page">
      <Panel id="d-tx-filters" title={t('tx.filters')} className="d-filters-panel">
        <form className="d-filters" onSubmit={(event) => event.preventDefault()} role="search">
          <div className="d-field d-field--search">
            <label htmlFor="d-f-search">{t('tx.search')}</label>
            <div className="d-input-icon">
              <Icon name="search" size={16} />
              <input id="d-f-search" type="search" placeholder={t('tx.searchPlaceholder')} value={filters.search} onChange={(event) => update('search', event.target.value)} />
            </div>
          </div>
          <div className="d-field">
            <label htmlFor="d-f-type">{t('tx.type')}</label>
            <select id="d-f-type" value={filters.type} onChange={(event) => update('type', event.target.value)}>
              {['all', 'income', 'expense'].map((option) => (
                <option key={option} value={option}>{t(`tx.types.${option}`)}</option>
              ))}
            </select>
          </div>
          <div className="d-field">
            <label htmlFor="d-f-category">{t('tx.category')}</label>
            <select id="d-f-category" value={filters.category} onChange={(event) => update('category', event.target.value)}>
              <option value="all">{t('tx.allCategories')}</option>
              {categoryNames.map((name) => (
                <option key={name} value={name}>{t(`categories.${name}`)}</option>
              ))}
            </select>
          </div>
          <div className="d-field">
            <label htmlFor="d-f-account">{t('tx.account')}</label>
            <select id="d-f-account" value={filters.accountId} onChange={(event) => update('accountId', event.target.value)}>
              <option value="all">{t('tx.allAccounts')}</option>
              {state.accounts.map((account) => (
                <option key={account.id} value={account.id}>{accountName(account, t)}</option>
              ))}
            </select>
          </div>
          <div className="d-field">
            <label htmlFor="d-f-from">{t('tx.dateFrom')}</label>
            <input id="d-f-from" type="date" value={filters.dateFrom} max={filters.dateTo || undefined} onChange={(event) => update('dateFrom', event.target.value)} />
          </div>
          <div className="d-field">
            <label htmlFor="d-f-to">{t('tx.dateTo')}</label>
            <input id="d-f-to" type="date" value={filters.dateTo} min={filters.dateFrom || undefined} onChange={(event) => update('dateTo', event.target.value)} />
          </div>
          <div className="d-field">
            <label htmlFor="d-f-sort">{t('tx.sortBy')}</label>
            <select id="d-f-sort" value={filters.sortBy} onChange={(event) => update('sortBy', event.target.value)}>
              {['date-desc', 'date-asc', 'amount-desc', 'amount-asc'].map((option) => (
                <option key={option} value={option}>{t(`tx.sort.${option}`)}</option>
              ))}
            </select>
          </div>
          <div className="d-filters-actions">
            <button type="button" className="d-btn d-btn--ghost" onClick={() => { setFilters(defaultFilters); setPage(1); }}>
              {t('tx.clearFilters')}
            </button>
          </div>
        </form>
      </Panel>

      <div className="d-summary-strip" aria-live="polite">
        <span><small>{t('tx.results')}</small><strong>{filtered.length}</strong></span>
        <span><small>{t('common.income')}</small><strong className="amount income">{formatMoney(totals.incomeCents, language)}</strong></span>
        <span><small>{t('common.expenses')}</small><strong className="amount">{formatMoney(totals.expenseCents, language)}</strong></span>
        <span><small>{t('analytics.net')}</small><strong className="amount">{formatMoney(totals.savingsCents, language)}</strong></span>
      </div>

      <Panel
        id="d-tx-table"
        title={t('tx.title')}
        subtitle={t('tx.pageInfo', { page: currentPage, total: totalPages })}
        actions={
          <button type="button" className="d-btn d-btn--soft d-btn--sm" onClick={exportCsv} disabled={filtered.length === 0}>
            <Icon name="download" size={16} /> {t('tx.exportCsv')}
          </button>
        }
      >
        {filtered.length === 0 ? (
          <EmptyState icon="search" title={t('tx.emptyTitle')} text={t('tx.emptyText')}>
            <button type="button" className="d-btn d-btn--ghost" onClick={() => setFilters(defaultFilters)}>{t('tx.clearFilters')}</button>
          </EmptyState>
        ) : (
          <>
            <TransactionsTable
              transactions={pageItems}
              accounts={state.accounts}
              t={t}
              language={language}
              onSelect={setSelectedTx}
              caption={t('tx.title')}
              sortBy={filters.sortBy}
              onSort={(value) => update('sortBy', value)}
            />
            <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} t={t} />
          </>
        )}
      </Panel>

      <TransactionModal tx={selectedTx} accounts={state.accounts} t={t} language={language} onClose={() => setSelectedTx(null)} />
    </div>
  );
}
