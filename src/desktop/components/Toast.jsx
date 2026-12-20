// Desktop toast notification (bottom-right corner).

import Icon from '../../shared/components/Icon.jsx';

export default function Toast({ toast, onClose, closeLabel }) {
  if (!toast) return null;
  const icon = toast.type === 'error' ? 'alert' : toast.type === 'info' ? 'info' : 'checkCircle';
  return (
    <div key={toast.id} className={`d-toast d-toast--${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}>
      <Icon name={icon} size={20} />
      <p>{toast.message}</p>
      <button type="button" onClick={onClose} aria-label={closeLabel}>
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
