import { useEffect } from 'react';

export function useClickOutside(ref, onOutside, active = true) {
  useEffect(() => {
    if (!active) return undefined;
    function handle(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        onOutside();
      }
    }
    function handleKey(event) {
      if (event.key === 'Escape') onOutside();
    }
    document.addEventListener('mousedown', handle);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handle);
      document.removeEventListener('keydown', handleKey);
    };
  }, [ref, onOutside, active]);
}
