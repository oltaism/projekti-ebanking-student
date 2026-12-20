import Icon from '../../shared/components/Icon.jsx';

export default function EmptyState({ icon = 'info', title, text, children }) {
  return (
    <div className="m-empty">
      <span className="m-empty-icon">
        <Icon name={icon} size={28} />
      </span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}
