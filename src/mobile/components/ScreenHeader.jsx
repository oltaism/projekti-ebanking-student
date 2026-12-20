// Sticky top bar with an optional back button and action buttons.

import Icon from '../../shared/components/Icon.jsx';

export default function ScreenHeader({ title, onBack, backLabel, children }) {
  return (
    <header className="m-screen-header">
      {onBack ? (
        <button type="button" className="m-icon-btn" onClick={onBack} aria-label={backLabel}>
          <Icon name="chevronLeft" size={22} />
        </button>
      ) : (
        <span className="m-header-spacer" />
      )}
      <h1>{title}</h1>
      <div className="m-header-actions">{children || <span className="m-header-spacer" />}</div>
    </header>
  );
}
