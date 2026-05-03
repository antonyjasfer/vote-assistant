# Changelog

All notable changes to the VOTE Election Process Education Assistant will be documented in this file.

This project follows [Semantic Versioning](https://semver.org/).

## [2.1.0] - 2026-05-03

### Improved

- **Code Quality**: Extracted inline utility functions (`formatMessage`, `loadNextQuestion`) outside component scope to prevent re-creation on each render
- **Code Quality**: Added `displayName` to all 10 memoized components for better React DevTools debugging
- **Code Quality**: Replaced all inline styles with CSS utility classes (`.glass-card__footnote`, `.calendar-reminder__buttons`, `.sr-only`)
- **Code Quality**: Removed unnecessary `useMemo` identity wrappers in `App.jsx` (anti-pattern)
- **Code Quality**: Moved `OPTION_LABELS` constant array outside `QuizGame` component scope
- **Code Quality**: All functions properly memoized with `useCallback` (including `loadNextQuestion`)
- **Accessibility**: Extracted `.sr-only` utility class to global CSS design system
- **Maintainability**: Added this CHANGELOG for version tracking

## [2.0.0] - 2026-05-02

### Added

- Section 49A Interactive Guide — 7-step walkthrough for voter impersonation protection
- cVIGIL Violation Reporter — education module for ECI's violation reporting app
- Text-to-Speech accessibility — Web Speech API with adjustable speed
- Keyboard Shortcuts — global keyboard navigation with help overlay
- 33 quiz questions (up from 20) with difficulty levels
- Google Calendar integration for election reminders
- Google Maps embed for polling station discovery
- Firebase Remote Config for feature flags
- Firebase Performance Monitoring with custom traces

### Improved

- Comprehensive test suite (203 tests across 7 files)
- Dual analytics dispatch (GA4 + Firebase)
- WCAG 2.1 AA compliance across all components
- Input sanitization and XSS prevention
- Content Security Policy headers
- Rate limiting on AI requests

## [1.0.0] - 2026-04-24

### Added

- Initial release of VOTE Election Process Education Assistant
- 7-phase election timeline with ElectionEngine state machine
- AI-powered Q&A using Google Gemini 2.0 Flash
- 20 election quiz questions with timer
- 12-item voter readiness checklist
- Google Cloud Run deployment configuration
- Firebase Analytics integration
- ESLint strict configuration
- Vitest test suite
