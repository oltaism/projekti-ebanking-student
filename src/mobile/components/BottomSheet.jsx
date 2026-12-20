// Mobile bottom sheet (slides up from the bottom). Closes with Escape,
// the close button or a tap on the dark overlay.

import { useEffect } from 'react';
import Icon from '../../shared/components/Icon.jsx';

export default function BottomSheet({ open, title, onClose, closeLabel = 'Close', children }) {
  useEffect(() => {
    if (!open) return undefined;
    function handleKey(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden'; // stop the page behind from scrolling
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="m-sheet-overlay" onClick={onClose}>
      <section
        className="m-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="m-sheet-handle" aria-hidden="true" />
        <header className="m-sheet-header">
          <h2>{title}</h2>
          <button type="button" className="m-icon-btn" onClick={onClose} aria-label={closeLabel} autoFocus>
            <Icon name="close" size={20} />
          </button>
        </header>
        <div className="m-sheet-body">{children}</div>
      </section>
    </div>
  );
}
