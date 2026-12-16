import { Link, NavLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth.js';
import { useTheme } from '../hooks/useTheme.js';
import './NavBar.css';

const LINKS = [
  { to: '/restaurants', label: 'Kitchen Reports' },
  { to: '/insights', label: 'Insights' },
  { to: '/visits', label: 'Visit Log' },
  { to: '/polls', label: 'Group Picks' },
  { to: '/spots', label: 'My Spots' },
];

export default function NavBar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <nav className="navbar__inner" aria-label="Main">
        <Link to="/" className="navbar__brand">
          Back of House
        </Link>
        <ul className="navbar__links">
          {LINKS.map(({ to, label }) => (
            <li key={to}>
              <NavLink to={to} className="navbar__link" data-tour={`nav-${to}`}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="navbar__account">
          <button
            type="button"
            className="navbar__theme"
            data-tour="theme"
            aria-label="Dark mode"
            aria-pressed={dark}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={toggleTheme}
          >
            {dark ? (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                <circle cx="12" cy="12" r="4.5" fill="currentColor" />
                <path
                  d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                <path
                  d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z"
                  fill="currentColor"
                />
              </svg>
            )}
          </button>
          {user ? (
            <>
              <span className="navbar__user">{user.displayName}</span>
              <button
                type="button"
                className="navbar__action navbar__action--quiet"
                onClick={handleLogout}
              >
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login" className="navbar__action">
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

// Takes no props.
NavBar.propTypes = {};
