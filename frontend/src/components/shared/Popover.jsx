import { useRef } from 'react';
import { useClickOutside } from '../../hooks/useClickOutside.js';

export default function Popover({ open, onClose, anchorClassName = '', align = 'left', width = 280, children }) {
  const ref = useRef(null);
  useClickOutside(ref, onClose, open);

  if (!open) return null;

  return (
    <div
      ref={ref}
      className={`fi-popover fi-popover--${align} ${anchorClassName}`}
      style={{ width }}
      role="dialog"
    >
      {children}
    </div>
  );
}
