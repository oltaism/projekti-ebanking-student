// Page 11 – Financial analytics calculated dynamically from the transactions.

import { useState } from 'react';
import Panel from '../components/Panel.jsx';
import StatCard from '../components/StatCard.jsx';
import CanvasChart from '../components/CanvasChart.jsx';
import DonutChart from '../components/DonutChart.jsx';
import { categoryInfo } from '../../shared/data/categories.js';
import { formatMoney } from '../../shared/utils/money.js';
import { monthLabel, monthLongLabel, monthKey } from '../../shared/utils/dates.js';
import { monthlyTrend, calculateTotals, spendingByCategory, averageMonthlySavings, savingsRate } from '../../shared/services/analytics.js';

const periods = [3, 6, 12];

export default function AnalyticsPage({ state, t, language }) {
  const [months, setMonths] = useState(6);

  const trend = monthlyTrend(state.transactions, months);
  const periodKeys = new Set(trend.map((item) => item.key));
  const periodTx = state.transactions.filter((tx) => periodKeys.has(monthKey(tx.date)));
  const totals = calculateTotals(periodTx);
  const categories = spendingByCategory(periodTx);
  const largest = categories[0];
  const money = (cents) => formatMoney(cents, language);
  const shortMoney = (cents) => formatMoney(cents, language, { maximumFractionDigits: 0, minimumFractionDigits: 0 });
  const labels = trend.map((item) => monthLabel(item.key, language));

  return (
    <div className="d-page">
      <div className="d-toolbar">
        <p className="d-muted">{t('analytics.intro')}</p>
        <div className="d-segmented" role="radiogroup" aria-label={t('analytics.period')}>
          {periods.map((value) => (
            <button key={value} type="button" role="radio" aria-checked={months === value} className={months === value ? 'is-active' : ''} onClick={() => setMonths(value)}>
              {t('analytics.months', { count: value })}
            </button>
          ))}
        </div>
      </div>

      <div className="d-stats-grid">
        <StatCard label={t('analytics.totalIncome')} value={money(totals.incomeCents)} icon="arrowDownLeft" tone="success" />
        <StatCard label={t('analytics.totalExpenses')} value={money(totals.expenseCents)} icon="arrowUpRight" tone="danger" />
        <StatCard label={t('analytics.netSavings')} value={money(totals.savingsCents)} icon="star" tone="brand" hint={t('analytics.savingsRate', { percent: savingsRate(totals) })} />
        <StatCard label={t('analytics.avgMonthlySavings')} value={money(averageMonthlySavings(trend))} icon="chart" tone="info" />
        <StatCard
          label={t('analytics.largestCategory')}
          value={largest ? t(`categories.${largest.category}`) : '—'}
          icon={largest ? categoryInfo(largest.category).icon : 'pie'}
          tone="warning"
          hint={largest ? `${money(largest.amountCents)} · ${largest.percent}%` : ''}
        />
      </div>

      <div className="d-two-col d-two-col--wide-left d-two-col--equal">
        <Panel id="d-an-io" title={t('dashboard.incomeVsExpenses')} subtitle={t('analytics.months', { count: months })}>
          <CanvasChart
            type="bar"
            labels={labels}
            series={[
              { name: t('common.income'), color: '#12977c', values: trend.map((item) => item.incomeCents) },
              { name: t('common.expenses'), color: '#e0a100', values: trend.map((item) => item.expenseCents) },
            ]}
            formatValue={shortMoney}
            ariaLabel={t('dashboard.incomeVsExpenses')}
            theme={state.preferences.theme}
          />
        </Panel>
        <Panel id="d-an-cat" title={t('dashboard.spendingByCategory')}>
          <DonutChart items={categories} t={t} language={language} centerLabel={t('common.expenses')} centerValue={shortMoney(totals.expenseCents)} />
        </Panel>
      </div>

      <div className="d-two-col d-two-col--wide-left d-two-col--equal">
        <Panel id="d-an-trend" title={t('analytics.monthlyTrend')} subtitle={t('analytics.monthlyTrendText')}>
          <CanvasChart
            type="line"
            labels={labels}
            series={[{ name: t('analytics.net'), color: '#2a63c9', values: trend.map((item) => item.savingsCents) }]}
            formatValue={shortMoney}
            ariaLabel={t('analytics.monthlyTrend')}
            height={230}
            theme={state.preferences.theme}
          />
        </Panel>
        <Panel id="d-an-cat-table" title={t('analytics.categoryBreakdown')}>
          <ul className="d-bar-list">
            {categories.map((item) => (
              <li key={item.category}>
                <div>
                  <span>{t(`categories.${item.category}`)}</span>
                  <strong className="amount">{money(item.amountCents)}</strong>
                </div>
                <span className="d-bar-track">
                  <span style={{ width: `${item.percent}%`, background: categoryInfo(item.category).color }} />
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel id="d-an-table" title={t('analytics.monthlyTable')}>
        <div className="d-table-wrap">
          <table className="d-table">
            <caption className="visually-hidden">{t('analytics.monthlyTable')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('analytics.month')}</th>
                <th scope="col" className="is-num">{t('common.income')}</th>
                <th scope="col" className="is-num">{t('common.expenses')}</th>
                <th scope="col" className="is-num">{t('analytics.net')}</th>
                <th scope="col" className="is-num">{t('analytics.rate')}</th>
              </tr>
            </thead>
            <tbody>
              {[...trend].reverse().map((item) => (
                <tr key={item.key}>
                  <th scope="row">{monthLongLabel(item.key, language)}</th>
                  <td className="is-num amount income">{money(item.incomeCents)}</td>
                  <td className="is-num amount">{money(item.expenseCents)}</td>
                  <td className={`is-num amount ${item.savingsCents < 0 ? 'negative' : ''}`}>{money(item.savingsCents)}</td>
                  <td className="is-num">{savingsRate(item)}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">{t('common.total')}</th>
                <td className="is-num amount income">{money(totals.incomeCents)}</td>
                <td className="is-num amount">{money(totals.expenseCents)}</td>
                <td className="is-num amount">{money(totals.savingsCents)}</td>
                <td className="is-num">{savingsRate(totals)}%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>
    </div>
  );
}
