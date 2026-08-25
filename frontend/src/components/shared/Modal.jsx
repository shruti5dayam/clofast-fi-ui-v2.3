import { useEffect } from 'react';
import { CloseIcon } from './icons.jsx';

export default function Modal({ title, subtitle, onClose, children, footer, width = 480 }) {
  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="fi-modal-overlay" role="presentation" onMouseDown={onClose}>
      <div
        className="fi-modal"
        style={{ maxWidth: width }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="fi-modal__header">
          <div>
            <h2 className="fi-modal__title">{title}</h2>
            {subtitle ? <p className="fi-modal__subtitle">{subtitle}</p> : null}
          </div>
          <button type="button" className="fi-icon-btn" onClick={onClose} aria-label="Close dialog">
            <CloseIcon />
          </button>
        </div>
        <div className="fi-modal__body">{children}</div>
        {footer ? <div className="fi-modal__footer">{footer}</div> : null}
      </div>
    </div>
  );
}
