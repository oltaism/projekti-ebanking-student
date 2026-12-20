// White content panel with a heading and an optional action area.

export default function Panel({ title, subtitle, actions, className = '', children, headingLevel = 2, id }) {
  const Heading = `h${headingLevel}`;
  return (
    <section className={`d-panel ${className}`} aria-labelledby={title ? id : undefined}>
      {(title || actions) && (
        <header className="d-panel-header">
          <div>
            {title && <Heading id={id}>{title}</Heading>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {actions && <div className="d-panel-actions">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
