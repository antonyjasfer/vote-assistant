# Contributing to VOTE Assistant

Thank you for your interest in contributing! Here's how to get started.

## Development Setup

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/vote-assistant.git
cd vote-assistant

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Start development server
npm run dev

# Run tests
npm run test

# Run linter
npm run lint
```

## Code Standards

- **JSDoc** on all public methods, classes, and modules
- **PropTypes** on all React components
- **Constants** — no magic numbers (use `src/constants/index.js`)
- **ESLint** — zero warnings, zero errors
- **Tests** — all new features must include tests
- **Accessibility** — WCAG 2.1 AA compliance required

## Architecture

```
src/
├── components/    # React UI components
├── engine/        # Core election simulation logic
├── services/      # External service integrations (Gemini, Firebase)
├── constants/     # All configuration and data
├── hooks/         # Custom React hooks
└── utils/         # Pure utility functions
```

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes with tests
3. Run `npm run lint && npm run test`
4. Submit a PR with a clear description
5. Ensure all CI checks pass
