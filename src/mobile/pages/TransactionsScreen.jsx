// Screen 5 – Transaction history with search, filters and sorting.

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import TransactionItem from '../components/TransactionItem.jsx';
import TransactionDetails from '../components/TransactionDetails.jsx';
import BottomSheet from '../components/BottomSheet.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { categoryNames } from '../../shared/data/categories.js';
import { defaultFilters, filterTransactions } from '../../shared/services/transactionFilters.js';
import { transactionName, accountName } from '../../shared/utils/display.js';
import { formatDate, relativeDayKey } from '../../shared/utils/dates.js';

const typeOptions = ['all', 'income', 'expense'];

export default function TransactionsScreen({ state, t, language, goBack, query }) {
  const [filters, setFilters] = useState({ ...defaultFilters, accountId: query.account || 'all' });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);

  const list = filterTransactions(state.transactions, filters, (tx) => transactionName(tx, t));

  // Group the (already sorted) list by day for date sorting; otherwise one group.
  const groups = [];
  const isDateSort = filters.sortBy.startsWith('date');
  for (const tx of list) {
    const key = isDateSort ? relativeDayKey(tx.date) : 'all';
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.key === key) lastGroup.items.push(tx);
    else groups.push({ key, items: [tx] });
  }

  function groupTitle(key, firstTx) {
    if (key === 'all') return t('tx.sortedResults');
    if (key === 'today') return t('common.today');
    if (key === 'yesterday') return t('common.yesterday');
    return formatDate(firstTx.date, language, { weekday: 'long', day: 'numeric', month: 'long' });
  }

  function updateFilter(name, value) {
    setFilters({ ...filters, [name]: value });
  }

  // Number of active advanced filters (shown as a badge on the filter button).
  const activeCount = ['category', 'accountId'].filter((name) => filters[name] !== 'all').length +
    (filters.dateFrom ? 1 : 0) + (filters.dateTo ? 1 : 0) + (filters.sortBy !== 'date-desc' ? 1 : 0);

  return (
    <div className="m-screen">
      <ScreenHeader title={t('tx.title')} onBack={() => goBack('accounts')} backLabel={t('common.back')} />

      <div className="m-search-row">
        <label className="m-search" htmlFor="m-tx-search">
          <Icon name="search" size={18} />
          <span className="visually-hidden">{t('tx.search')}</span>
          <input
            id="m-tx-search"
            type="search"
            placeholder={t('tx.searchPlaceholder')}
            value={filters.search}
            onChange={(event) => updateFilter('search', event.target.value)}
          />
        </label>
        <button type="button" className="m-icon-btn m-filter-btn" onClick={() => setSheetOpen(true)} aria-label={t('tx.filters')}>
          <Icon name="filter" size={20} />
          {activeCount > 0 && <span className="m-badge">{activeCount}</span>}
        </button>
      </div>

      <div className="m-segmented" role="radiogroup" aria-label={t('tx.type')}>
        {typeOptions.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={filters.type === option}
            className={filters.type === option ? 'is-active' : ''}
            onClick={() => updateFilter('type', option)}
          >
            {t(`tx.types.${option}`)}
          </button>
        ))}
      </div>

      <p className="m-result-count" aria-live="polite">
        {t('tx.resultCount', { count: list.length })}
      </p>

      {list.length === 0 ? (
        <EmptyState icon="search" title={t('tx.emptyTitle')} text={t('tx.emptyText')}>
          <button type="button" className="m-btn m-btn--soft m-btn--sm" onClick={() => setFilters(defaultFilters)}>
            {t('tx.clearFilters')}
          </button>
        </EmptyState>
      ) : (
        groups.map((group) => (
          <section key={group.key} className="m-tx-group">
            <h2>{groupTitle(group.key, group.items[0])}</h2>
            <ul className="m-tx-list m-panel">
              {group.items.map((tx) => (
                <TransactionItem key={tx.id} tx={tx} t={t} language={language} onSelect={setSelectedTx} showDate={!isDateSort} />
              ))}
            </ul>
          </section>
        ))
      )}

      <BottomSheet open={sheetOpen} title={t('tx.filters')} onClose={() => setSheetOpen(false)} closeLabel={t('common.close')}>
        <form className="m-form" onSubmit={(event) => { event.preventDefault(); setSheetOpen(false); }}>
          <div className="m-field">
            <label htmlFor="m-f-category">{t('tx.category')}</label>
            <select id="m-f-category" value={filters.category} onChange={(event) => updateFilter('category', event.target.value)}>
              <option value="all">{t('tx.allCategories')}</option>
              {categoryNames.map((name) => (
                <option key={name} value={name}>{t(`categories.${name}`)}</option>
              ))}
            </select>
          </div>
          <div className="m-field">
            <label htmlFor="m-f-account">{t('tx.account')}</label>
            <select id="m-f-account" value={filters.accountId} onChange={(event) => updateFilter('accountId', event.target.value)}>
              <option value="all">{t('tx.allAccounts')}</option>
              {state.accounts.map((account) => (
                <option key={account.id} value={account.id}>{accountName(account, t)}</option>
              ))}
            </select>
          </div>
          <div className="m-field-row">
            <div className="m-field">
              <label htmlFor="m-f-from">{t('tx.dateFrom')}</label>
              <input id="m-f-from" type="date" value={filters.dateFrom} max={filters.dateTo || undefined} onChange={(event) => updateFilter('dateFrom', event.target.value)} />
            </div>
            <div className="m-field">
              <label htmlFor="m-f-to">{t('tx.dateTo')}</label>
              <input id="m-f-to" type="date" value={filters.dateTo} min={filters.dateFrom || undefined} onChange={(event) => updateFilter('dateTo', event.target.value)} />
            </div>
          </div>
          <fieldset className="m-fieldset">
            <legend>{t('tx.sortBy')}</legend>
            {['date-desc', 'date-asc', 'amount-desc', 'amount-asc'].map((option) => (
              <label key={option} className="m-radio">
                <input type="radio" name="m-sort" value={option} checked={filters.sortBy === option} onChange={() => updateFilter('sortBy', option)} />
                <span>{t(`tx.sort.${option}`)}</span>
              </label>
            ))}
          </fieldset>
          <div className="m-sheet-actions">
            <button type="button" className="m-btn m-btn--ghost" onClick={() => setFilters({ ...defaultFilters, search: filters.search })}>
              {t('tx.clearFilters')}
            </button>
            <button type="submit" className="m-btn m-btn--primary">
              {t('tx.applyFilters')}
            </button>
          </div>
        </form>
      </BottomSheet>

      <BottomSheet open={Boolean(selectedTx)} title={t('tx.details')} onClose={() => setSelectedTx(null)} closeLabel={t('common.close')}>
        {selectedTx && <TransactionDetails tx={selectedTx} accounts={state.accounts} t={t} language={language} />}
      </BottomSheet>
    </div>
  );
}
