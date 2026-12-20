// Progress indicator for step-by-step mobile workflows.

export default function Stepper({ steps, current, label }) {
  return (
    <div className="m-stepper">
      <p className="m-stepper-label">{label}</p>
      <ol aria-label={label}>
        {steps.map((step, index) => (
          <li
            key={step}
            className={index < current ? 'is-done' : index === current ? 'is-current' : ''}
            aria-current={index === current ? 'step' : undefined}
          >
            <span className="visually-hidden">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
