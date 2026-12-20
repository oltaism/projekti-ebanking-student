// Confirmation dialog built on top of Modal.

import Modal from './Modal.jsx';

export default function ConfirmModal({ open, title, message, confirmLabel, cancelLabel, danger, onConfirm, onCancel }) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      closeLabel={cancelLabel}
      size="sm"
      role="alertdialog"
      footer={
        <>
          <button type="button" className="d-btn d-btn--ghost" onClick={onCancel} autoFocus>
            {cancelLabel}
          </button>
          <button type="button" className={`d-btn ${danger ? 'd-btn--danger' : 'd-btn--primary'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="d-modal-text">{message}</p>
    </Modal>
  );
}
