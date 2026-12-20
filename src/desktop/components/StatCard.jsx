// Summary card for a single financial figure.

import Icon from '../../shared/components/Icon.jsx';

export default function StatCard({ label, value, icon, tone = 'brand', hint, onClick }) {
  const content = (
    <>
      <span className={`d-stat-icon d-stat-icon--${tone}`}>
        <Icon name={icon} size={20} />
      </span>
      <span className="d-stat-text">
        <small>{label}</small>
        <strong className="amount">{value}</strong>
        {hint && <span className="d-stat-hint">{hint}</span>}
      </span>
    </>
  );
  return onClick ? (
    <button type="button" className="d-stat d-stat--clickable" onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className="d-stat">{content}</div>
  );
}
