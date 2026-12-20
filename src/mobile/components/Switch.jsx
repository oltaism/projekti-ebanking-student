// Toggle switch built from a real checkbox (keyboard accessible).

export default function Switch({ id, label, description, checked, onChange, disabled, icon }) {
  return (
    <label className={`m-switch-row ${disabled ? 'is-disabled' : ''}`} htmlFor={id}>
      {icon}
      <span className="m-switch-text">
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
      <input
        id={id}
        type="checkbox"
        role="switch"
        className="m-switch"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}
