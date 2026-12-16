import PropTypes from 'prop-types';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { ThemeContext } from './ThemeContext.js';

const STORAGE_KEY = 'theme';
const THEMES = ['light', 'dark'];
const systemQuery = () => window.matchMedia('(prefers-color-scheme: dark)');

function readStored() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return THEMES.includes(stored) ? stored : null;
  } catch {
    return null;
  }
}

// Light or dark. A small script in index.html applies the theme before the first paint, so
// pages never flash white; this provider keeps it in step afterwards. Until someone picks a
// theme, it follows the system setting, live.
export default function ThemeProvider({ children }) {
  const [chosen, setChosen] = useState(readStored);
  const [system, setSystem] = useState(() => (systemQuery().matches ? 'dark' : 'light'));
  const theme = chosen ?? system;

  useEffect(() => {
    const query = systemQuery();
    const onChange = (event) => setSystem(event.matches ? 'dark' : 'light');
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setChosen(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private browsing can refuse storage; the choice still holds for this visit.
    }
  }, [theme]);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

ThemeProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
