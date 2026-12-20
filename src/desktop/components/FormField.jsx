// Desktop form field: label, control, hint and error message.

export default function FormField({ id, label, error, hint, children, className = '' }) {
  return (
    <div className={`d-field ${error ? 'has-error' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p className="d-field-hint">{hint}</p>}
      {error && (
        <p className="d-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
