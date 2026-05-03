/**
 * @fileoverview GoogleMapsEmbed component — Embeds Google Maps for
 * polling station location display with lazy loading and accessibility.
 *
 * @module components/GoogleMapsEmbed
 */

import { memo } from 'react';
import PropTypes from 'prop-types';

/**
 * Google Maps embed component for displaying polling station locations.
 * Uses CSP-secured iframe with lazy loading for performance.
 *
 * @param {Object} props
 * @param {string} [props.query] - Search query for the map
 * @param {string} [props.title] - Accessible title for the iframe
 */
function GoogleMapsEmbed({ query, title }) {
  const mapQuery = query || 'Election Commission of India, New Delhi';
  const mapTitle = title || 'Polling station location map';

  // Construct embed URL
  const apiKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_MAPS_EMBED_KEY) || '';
  const hasApiKey = apiKey && apiKey !== 'your_maps_embed_key_here';

  const mapUrl = hasApiKey
    ? `https://www.google.com/maps/embed/v1/search?key=${apiKey}&q=${encodeURIComponent(mapQuery)}`
    : `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;

  return (
    <section className="glass-card" aria-labelledby="maps-heading">
      <div className="glass-card__header">
        <span className="glass-card__icon" aria-hidden="true">📍</span>
        <h2 className="glass-card__title" id="maps-heading">Find Polling Station</h2>
      </div>

      <div className="maps-embed">
        <iframe
          className="maps-embed__iframe"
          src={mapUrl}
          title={mapTitle}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          aria-label={mapTitle}
          id="google-maps-embed"
        />
      </div>

      <p className="glass-card__footnote">
        📞 ECI Helpline: <strong>1950</strong> | Find your booth: <a href="https://voters.eci.gov.in" target="_blank" rel="noopener noreferrer" aria-label="Visit voters.eci.gov.in (opens in new tab)">voters.eci.gov.in</a>
      </p>
    </section>
  );
}

GoogleMapsEmbed.propTypes = {
  /** Search query for Google Maps (e.g., 'Polling Stations near Anna Nagar, Chennai') */
  query: PropTypes.string,
  /** Accessible title for the iframe element */
  title: PropTypes.string,
};

const MemoizedGoogleMapsEmbed = memo(GoogleMapsEmbed);
MemoizedGoogleMapsEmbed.displayName = 'GoogleMapsEmbed';
export default MemoizedGoogleMapsEmbed;
