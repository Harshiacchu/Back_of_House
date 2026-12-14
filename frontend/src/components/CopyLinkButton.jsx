import PropTypes from 'prop-types';
import { useState } from 'react';

import './ShareButton.css';

// Copies this page's address, so a report can be sent as a link that opens the live version.
export default function CopyLinkButton({ label = 'Copy link', className = 'btn btn--secondary' }) {
  const [status, setStatus] = useState({ message: '', error: false });

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus({ message: 'Link copied', error: false });
    } catch {
      setStatus({ message: `Copy this link: ${window.location.href}`, error: true });
    }
  }

  return (
    <span className="share-button">
      <button type="button" className={className} onClick={handleClick}>
        <span aria-hidden="true">🔗</span> {label}
      </button>
      <span
        className={`share-button__status${status.error ? ' share-button__status--error' : ''}`}
        role="status"
      >
        {status.message}
      </span>
    </span>
  );
}

CopyLinkButton.propTypes = {
  label: PropTypes.string,
  className: PropTypes.string,
};
