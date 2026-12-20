import Icon from '../../shared/components/Icon.jsx';

export default function EmptyState({ icon = 'info', title, text, children }) {
  return (
    <div className="d-empty">
      <span className="d-empty-icon">
        <Icon name={icon} size={26} />
      </span>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}
