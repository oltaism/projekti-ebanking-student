// Generic dropdown: a trigger button and a floating panel.
// Closes on Escape or when the user clicks outside of it.

import { useEffect, useRef, useState } from 'react';

export default function Dropdown({ id, buttonLabel, buttonContent, buttonClassName = '', panelClassName = '', children }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null); // only READS the DOM to detect outside clicks

  useEffect(() => {
    if (!open) return undefined;
    function handlePointer(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) setOpen(false);
    }
    function handleKey(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="d-dropdown" ref={wrapperRef}>
      <button
        type="button"
        className={buttonClassName}
        aria-label={buttonLabel}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {buttonContent}
      </button>
      {open && (
        <div id={id} className={`d-dropdown-panel ${panelClassName}`}>
          {/* children can be a function that receives the close() helper */}
          {typeof children === 'function' ? children(close) : children}
        </div>
      )}
    </div>
  );
}
