import PropTypes from 'prop-types';

import CityMotif from './CityMotif.jsx';
import './PageHeader.css';

// Large title + optional eyebrow, lead and actions, used at the top of every app page. The
// Boston map behind it, with the flyover's route, carries the homepage onto every page.
export default function PageHeader({ eyebrow, title, lead, actions, focus }) {
  return (
    <header className="page-header">
      <CityMotif className="page-header__map" focus={focus} />
      <div className="page-header__text">
        <p className="eyebrow page-header__kicker">{eyebrow || 'Back of House'}</p>
        <h1 className="page-header__title">{title}</h1>
        {lead && <p className="page-header__lead">{lead}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
      <span className="page-header__rule" aria-hidden="true" />
    </header>
  );
}

PageHeader.propTypes = {
  eyebrow: PropTypes.string,
  title: PropTypes.string.isRequired,
  lead: PropTypes.string,
  actions: PropTypes.node,
  // A neighborhood to light up on the header map.
  focus: PropTypes.string,
};
