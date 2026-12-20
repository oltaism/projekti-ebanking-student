// Accessible modal dialog for the desktop portal.

import { useEffect } from 'react';
import Icon from '../../shared/components/Icon.jsx';

export default function Modal({ open, title, onClose, closeLabel = 'Close', children, footer, size = 'md', role = 'dialog' }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="d-modal-overlay" onMouseDown={onClose}>
      <section
        className={`d-modal d-modal--${size}`}
        role={role}
        aria-modal="true"
        aria-labelledby="d-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="d-modal-header">
          <h2 id="d-modal-title">{title}</h2>
          <button type="button" className="d-icon-btn" onClick={onClose} aria-label={closeLabel}>
            <Icon name="close" size={18} />
          </button>
        </header>
        <div className="d-modal-body">{children}</div>
        {footer && <footer className="d-modal-footer">{footer}</footer>}
      </section>
    </div>
  );
}
