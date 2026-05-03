/**
 * @fileoverview LanguageSelector component — Dropdown for switching
 * the application language.
 *
 * @module components/LanguageSelector
 */

import { memo, useCallback } from 'react';
import PropTypes from 'prop-types';
import { SUPPORTED_LANGUAGES } from '../constants/index.js';

/**
 * Language selection dropdown.
 * Displays supported languages with native names.
 *
 * @param {Object} props
 * @param {string} props.currentLang - Current language code
 * @param {Function} props.onLanguageChange - Handler for language change
 */
function LanguageSelector({ currentLang, onLanguageChange }) {
  const handleChange = useCallback(
    (e) => {
      const newLang = e.target.value;
      if (newLang !== currentLang) {
        onLanguageChange(newLang);
      }
    },
    [currentLang, onLanguageChange]
  );

  return (
    <nav className="lang-selector" aria-label="Language selector">
      <label htmlFor="language-select" className="sr-only">
        Select language
      </label>
      <select
        id="language-select"
        className="lang-selector__trigger"
        value={currentLang}
        onChange={handleChange}
        aria-label="Select application language"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            🌐 {lang.nativeName}
          </option>
        ))}
      </select>
    </nav>
  );
}

LanguageSelector.propTypes = {
  /** Current ISO language code */
  currentLang: PropTypes.string.isRequired,
  /** Callback fired when language is changed; receives new language code */
  onLanguageChange: PropTypes.func.isRequired,
};

const MemoizedLanguageSelector = memo(LanguageSelector);
MemoizedLanguageSelector.displayName = 'LanguageSelector';
export default MemoizedLanguageSelector;
