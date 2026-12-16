import PropTypes from 'prop-types';

import { PASSWORD_RULES } from '../passwordRules.js';
import './PasswordChecklist.css';

// Ticks off each password rule as it is met.
export default function PasswordChecklist({ id, password }) {
  return (
    <ul id={id} className="password-checklist" aria-label="Password needs">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        return (
          <li
            key={rule.id}
            className={met ? 'password-checklist__item is-met' : 'password-checklist__item'}
          >
            <span className="password-checklist__mark" aria-hidden="true">
              {met ? '✓' : ''}
            </span>
            {rule.label}
            <span className="visually-hidden">{met ? ', done' : ', not yet'}</span>
          </li>
        );
      })}
    </ul>
  );
}

PasswordChecklist.propTypes = {
  // Used by the password input's aria-describedby.
  id: PropTypes.string.isRequired,
  password: PropTypes.string.isRequired,
};
