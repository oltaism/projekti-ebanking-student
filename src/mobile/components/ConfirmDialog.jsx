// Centered confirmation dialog used before important actions (logout, delete, freeze...).

import { useEffect } from 'react';

export default function ConfirmDialog({ open, title, message, confirmLabel, cancelLabel, danger, onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => event.key === 'Escape' && onCancel();
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="m-dialog-overlay" onClick={onCancel}>
      <div
        className="m-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="m-dialog-title"
        aria-describedby="m-dialog-message"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="m-dialog-title">{title}</h2>
        <p id="m-dialog-message">{message}</p>
        <div className="m-dialog-actions">
          <button type="button" className="m-btn m-btn--ghost" onClick={onCancel} autoFocus>
            {cancelLabel}
          </button>
          <button type="button" className={`m-btn ${danger ? 'm-btn--danger' : 'm-btn--primary'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
