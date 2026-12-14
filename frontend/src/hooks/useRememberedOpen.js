import { useCallback, useState } from 'react';

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

// Open/closed state for a <details> guide that stays the way the user last left it.
// Spread the result onto the element: <details {...useRememberedOpen('key')}>.
export function useRememberedOpen(key, openByDefault = true) {
  const [open, setOpen] = useState(() => {
    const saved = read(key);
    return saved === null ? openByDefault : saved === 'open';
  });

  const onToggle = useCallback(
    (event) => {
      const next = event.currentTarget.open;
      setOpen(next);
      try {
        localStorage.setItem(key, next ? 'open' : 'closed');
      } catch {
        // Storage can be unavailable (private mode); the guide still works for this visit.
      }
    },
    [key],
  );

  return { open, onToggle };
}
