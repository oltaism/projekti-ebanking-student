// Donut chart made only with CSS (conic-gradient) + a legend list.

import { categoryInfo } from '../../shared/data/categories.js';
import { formatMoney } from '../../shared/utils/money.js';

export default function DonutChart({ items, t, language, centerLabel, centerValue, limit = 6 }) {
  // Show the largest categories and group the rest into "Other".
  const visible = items.slice(0, limit);
  const rest = items.slice(limit);
  if (rest.length > 0) {
    visible.push({
      category: 'other',
      amountCents: rest.reduce((sum, item) => sum + item.amountCents, 0),
      percent: Math.round(rest.reduce((sum, item) => sum + item.percent, 0) * 10) / 10,
    });
  }

  // Build the conic-gradient: each category gets a slice proportional to its percent.
  let start = 0;
  const stops = visible.map((item) => {
    const color = item.category === 'other' ? '#9aa8b5' : categoryInfo(item.category).color;
    const end = start + item.percent;
    const stop = `${color} ${start}% ${end}%`;
    start = end;
    return stop;
  });
  const background = stops.length > 0 ? `conic-gradient(${stops.join(', ')})` : 'var(--line)';

  return (
    <div className="d-donut-wrap">
      <div className="d-donut" style={{ background }} role="img" aria-label={visible.map((item) => `${item.category === 'other' ? t('common.other') : t(`categories.${item.category}`)} ${item.percent}%`).join(', ')}>
        <div className="d-donut-hole">
          <small>{centerLabel}</small>
          <strong className="amount">{centerValue}</strong>
        </div>
      </div>
      <ul className="d-legend">
        {visible.map((item) => (
          <li key={item.category}>
            <i style={{ background: item.category === 'other' ? '#9aa8b5' : categoryInfo(item.category).color }} aria-hidden="true" />
            <span>{item.category === 'other' ? t('common.other') : t(`categories.${item.category}`)}</span>
            <strong className="amount">{formatMoney(item.amountCents, language)}</strong>
            <small>{item.percent}%</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
