// Short feedback message shown at the top of the screen.

import Icon from '../../shared/components/Icon.jsx';

export default function Toast({ toast, onClose, closeLabel }) {
  if (!toast) return null;
  const icon = toast.type === 'error' ? 'alert' : toast.type === 'info' ? 'info' : 'checkCircle';
  return (
    <div className={`m-toast m-toast--${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'} key={toast.id}>
      <Icon name={icon} size={20} />
      <p>{toast.message}</p>
      <button type="button" onClick={onClose} aria-label={closeLabel}>
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
