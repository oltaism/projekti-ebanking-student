// Page 12 – Account statements per month (table, print and CSV download).

import { useState } from 'react';
import Icon from '../../shared/components/Icon.jsx';
import Panel from '../components/Panel.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatMoney } from '../../shared/utils/money.js';
import { formatDate, lastMonthKeys, monthKey, monthLongLabel } from '../../shared/utils/dates.js';
import { groupIban } from '../../shared/utils/format.js';
import { accountName, transactionName } from '../../shared/utils/display.js';
import { toCsv, downloadCsv } from '../../shared/utils/csv.js';

/**
 * Calculates the statement of one account for one month.
 * The closing balance is found by "undoing" every later transaction
 * from the current balance; the opening balance by undoing the month itself.
 */
function buildStatement(account, transactions, key) {
  const signed = (tx) => (tx.type === 'income' ? tx.amountCents : -tx.amountCents);
  const accountTx = transactions.filter((tx) => tx.accountId === account.id);
  const later = accountTx.filter((tx) => monthKey(tx.date) > key);
  const inMonth = accountTx.filter((tx) => monthKey(tx.date) === key).sort((a, b) => a.date.localeCompare(b.date));

  const closing = account.balanceCents - later.reduce((sum, tx) => sum + signed(tx), 0);
  const opening = closing - inMonth.reduce((sum, tx) => sum + signed(tx), 0);

  // Running balance after each transaction (a loop with an accumulator).
  let running = opening;
  const rows = inMonth.map((tx) => {
    running += signed(tx);
    return { tx, balance: running };
  });

  const credits = inMonth.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amountCents, 0);
  const debits = inMonth.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amountCents, 0);
  return { opening, closing, credits, debits, rows };
}

export default function StatementsPage({ state, t, language, notify, query }) {
  const monthKeys = lastMonthKeys(6).reverse();
  const [accountId, setAccountId] = useState(state.accounts.some((item) => item.id === query.account) ? query.account : state.accounts[0].id);
  const [selectedMonth, setSelectedMonth] = useState(monthKeys[0]);

  const account = state.accounts.find((item) => item.id === accountId);
  const statement = buildStatement(account, state.transactions, selectedMonth);
  const money = (cents) => formatMoney(cents, language);

  function exportCsv() {
    const headers = [t('tx.date'), t('tx.transaction'), t('tx.description'), t('tx.reference'), t('statements.debit'), t('statements.credit'), t('statements.balance')];
    const rows = statement.rows.map(({ tx, balance }) => [
      tx.date.slice(0, 10),
      transactionName(tx, t),
      tx.description,
      tx.reference,
      tx.type === 'expense' ? (tx.amountCents / 100).toFixed(2) : '',
      tx.type === 'income' ? (tx.amountCents / 100).toFixed(2) : '',
      (balance / 100).toFixed(2),
    ]);
    downloadCsv(`teb-statement-${account.type}-${selectedMonth}.csv`, toCsv(headers, rows));
    notify(t('statements.downloaded'));
  }

  return (
    <div className="d-page">
      <Panel id="d-st-options" title={t('statements.title')} subtitle={t('statements.intro')}>
        <form className="d-filters d-filters--compact" onSubmit={(event) => event.preventDefault()}>
          <div className="d-field">
            <label htmlFor="d-st-account">{t('tx.account')}</label>
            <select id="d-st-account" value={accountId} onChange={(event) => setAccountId(event.target.value)}>
              {state.accounts.map((item) => (
                <option key={item.id} value={item.id}>{accountName(item, t)}</option>
              ))}
            </select>
          </div>
          <div className="d-field">
            <label htmlFor="d-st-month">{t('analytics.month')}</label>
            <select id="d-st-month" value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)}>
              {monthKeys.map((key) => (
                <option key={key} value={key}>{monthLongLabel(key, language)}</option>
              ))}
            </select>
          </div>
          <div className="d-filters-actions">
            <button type="button" className="d-btn d-btn--ghost" onClick={() => window.print()}>
              <Icon name="printer" size={16} /> {t('statements.print')}
            </button>
            <button type="button" className="d-btn d-btn--primary" onClick={exportCsv}>
              <Icon name="download" size={16} /> {t('statements.downloadCsv')}
            </button>
          </div>
        </form>
      </Panel>

      <article className="d-statement d-panel" aria-labelledby="d-statement-title">
        <header className="d-statement-head">
          <div className="d-brand">
            <img src="/images/logo.svg" alt="" width="34" height="34" />
            <span><strong>TEB Bank</strong><small>{t('statements.document')}</small></span>
          </div>
          <div className="d-statement-meta">
            <h2 id="d-statement-title">{t('statements.statementFor', { month: monthLongLabel(selectedMonth, language) })}</h2>
            <p>{state.user.firstName} {state.user.lastName} · {accountName(account, t)}</p>
            <p className="mono">{groupIban(account.iban)}</p>
          </div>
        </header>

        <dl className="d-statement-summary">
          <div><dt>{t('statements.opening')}</dt><dd className="amount">{money(statement.opening)}</dd></div>
          <div><dt>{t('statements.credits')}</dt><dd className="amount income">+{money(statement.credits)}</dd></div>
          <div><dt>{t('statements.debits')}</dt><dd className="amount">−{money(statement.debits)}</dd></div>
          <div><dt>{t('statements.closing')}</dt><dd className="amount"><strong>{money(statement.closing)}</strong></dd></div>
        </dl>

        {statement.rows.length === 0 ? (
          <EmptyState icon="file" title={t('statements.emptyTitle')} text={t('statements.emptyText')} />
        ) : (
          <div className="d-table-wrap">
            <table className="d-table d-table--statement">
              <caption className="visually-hidden">{t('statements.statementFor', { month: monthLongLabel(selectedMonth, language) })}</caption>
              <thead>
                <tr>
                  <th scope="col">{t('tx.date')}</th>
                  <th scope="col">{t('tx.transaction')}</th>
                  <th scope="col">{t('tx.reference')}</th>
                  <th scope="col" className="is-num">{t('statements.debit')}</th>
                  <th scope="col" className="is-num">{t('statements.credit')}</th>
                  <th scope="col" className="is-num">{t('statements.balance')}</th>
                </tr>
              </thead>
              <tbody>
                <tr className="d-row-muted">
                  <td colSpan={5}>{t('statements.opening')}</td>
                  <td className="is-num amount">{money(statement.opening)}</td>
                </tr>
                {statement.rows.map(({ tx, balance }) => (
                  <tr key={tx.id}>
                    <td className="d-nowrap">{formatDate(tx.date, language)}</td>
                    <td>{transactionName(tx, t)}{tx.description && <small className="d-cell-sub">{tx.description}</small>}</td>
                    <td className="mono d-small">{tx.reference}</td>
                    <td className="is-num amount">{tx.type === 'expense' ? money(tx.amountCents) : ''}</td>
                    <td className="is-num amount income">{tx.type === 'income' ? money(tx.amountCents) : ''}</td>
                    <td className="is-num amount">{money(balance)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={5}>{t('statements.closing')}</th>
                  <td className="is-num amount"><strong>{money(statement.closing)}</strong></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        <p className="d-muted d-small d-statement-note">{t('statements.note')}</p>
      </article>
    </div>
  );
}
