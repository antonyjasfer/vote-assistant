# 🗳️ VOTE — Election Process Education Assistant

> **PromptWars Challenge 2** — An AI-powered, interactive platform that simplifies the Indian election process for every citizen, from first-time voters to seasoned participants.

[![Built with Gemini](https://img.shields.io/badge/Built%20with-Google%20Gemini%202.0%20Flash-4285F4?logo=google&logoColor=white)](https://ai.google.dev)
[![Deploy on Cloud Run](https://img.shields.io/badge/Deploy-Google%20Cloud%20Run-4285F4?logo=google-cloud&logoColor=white)](https://cloud.google.com/run)
[![Firebase](https://img.shields.io/badge/Analytics-Firebase-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com)
[![Tests](https://img.shields.io/badge/Tests-203%20passed-00D68F)](.)
[![WCAG](https://img.shields.io/badge/Accessibility-WCAG%202.1%20AA-a78bfa)](.)

---

## 🎯 Problem Statement

> *Create an assistant that helps users understand the election process, timelines, and steps in an interactive and easy-to-follow way.*

VOTE solves this by providing:
- **7-phase interactive timeline** covering the complete election lifecycle
- **AI-powered Q&A** using Google Gemini for instant, context-aware answers
- **Section 49A walkthrough** — what to do if someone impersonates your vote
- **cVIGIL violation reporter** — learn how to report election violations
- **Text-to-speech** — for users who prefer listening over reading
- **Gamified quiz** with 33 questions, timer, streaks, and difficulty levels
- **Voter readiness checklist** with progress tracking and persistence
- **Google Calendar integration** for election reminders
- **Google Maps embed** for polling station discovery

---

## 🏗️ Architecture

```
VOTE Assistant
├── Frontend (React + Vite)
│   ├── ElectionEngine (State Machine — 7-phase lifecycle)
│   ├── 12 React Components (memoized, accessible)
│   ├── 3 Custom Hooks
│   ├── Design System (CSS Custom Properties + Glassmorphism)
│   └── 203 Unit + Component Tests (Vitest)
│
├── AI Integration
│   ├── Google Gemini 2.0 Flash (context-aware prompting)
│   ├── Mock/Demo Mode (runs without API keys)
│   └── Section 49A & cVIGIL specialized knowledge
│
├── Google Cloud Services
│   ├── Cloud Run (Docker + Nginx deployment)
│   ├── Firebase Analytics + Performance Monitoring
│   ├── Firebase Remote Config
│   ├── Google Calendar API (URL-based, no OAuth)
│   └── Google Maps Embed API
│
└── Quality & Security
    ├── Content Security Policy (CSP)
    ├── Input sanitization (XSS prevention)
    ├── Rate limiting
    ├── WCAG 2.1 AA accessibility
    └── ESLint strict configuration
```

---

## 🔑 Key Features

### 1. 📋 7-Phase Election Timeline
Navigate the complete Indian election process — from Pre-Election preparation through Post-Election governance — with detailed activities, required documents, and voter action items for each phase.

### 2. 🤖 AI Election Guide (Google Gemini)
Context-aware AI chatbot powered by **Gemini 2.0 Flash** that:
- Understands your current phase and progress
- Answers election questions in simple language
- Explains complex procedures like Section 49A (Tender Ballots)
- Guides to official ECI resources
- Works in demo mode without API keys for evaluation

### 3. ⚖️ Section 49A Interactive Guide
A dedicated 7-step walkthrough for handling **voter impersonation** — one of the most under-documented election procedures. Covers the entire legal process from discovery through FIR filing, with specific form references (Form 49AA) and IPC sections.

### 4. 🛡️ cVIGIL Violation Reporter
Interactive education module for ECI's **cVIGIL app** — teaches citizens about 6 types of reportable violations (bribery, intimidation, MCC violations, booth capturing, impersonation, misinformation) with severity levels, legal references, and step-by-step reporting instructions.

### 5. 🔊 Text-to-Speech (Voice)
Addresses the competition's example of *"a voice-calling agent that explains elections to users who don't like reading"* — uses the Web Speech API with adjustable speed (0.75×–1.5×) and pause/resume controls.

### 6. 🧠 Election Quiz (33 Questions)
Gamified knowledge test with:
- Easy, medium, and hard difficulty levels
- 15-second timer per question
- Streak tracking and scoring
- Detailed explanations with legal citations
- Phase-aligned questions

### 7. ✅ Voter Readiness Checklist
12-item checklist across 4 categories (Registration, Documents, Research, Polling Day) with localStorage persistence and visual progress tracking.

### 8. 📅 Google Calendar Reminders
One-click "Add to Google Calendar" for registration deadlines, polling day, and results day — no OAuth required.

### 9. ⌨️ Keyboard Shortcuts
Full keyboard navigation for power users (Arrow keys, `/` for AI Guide, `?` for shortcuts panel).

---

## 🛠️ Google Services Integration

| Service | Usage | Integration Type |
|---------|-------|-----------------|
| **Gemini 2.0 Flash** | AI-powered election Q&A with context injection | `@google/generative-ai` SDK |
| **Firebase Analytics** | Event tracking (phase views, quiz answers, checklist) | Dynamic import, GA4 + Firebase dual dispatch |
| **Firebase Performance** | Web Vitals and custom trace monitoring | `firebase/performance` |
| **Firebase Remote Config** | Feature flags (quiz, AI, calendar toggles) | `firebase/remote-config` |
| **Google Cloud Run** | Production deployment (Docker + Nginx) | `Dockerfile`, `cloudbuild.yaml`, `app.yaml` |
| **Google Calendar** | Election reminder creation (no OAuth) | URL-based event creation |
| **Google Maps** | Polling station location discovery | Embed API iframe |

---

## 🚀 Quick Start

```bash
# Clone and install
git clone <repository-url>
cd vote-assistant
npm install

# Run in demo mode (no API keys needed!)
npm run dev

# Run tests (203 tests)
npm run test

# Lint check
npm run lint

# Production build
npm run build
```

### Environment Variables (Optional)

```bash
cp .env.example .env
# Fill in your keys — all are optional, app works without them
```

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_GEMINI_API_KEY` | No | Google Gemini API key ([Get one](https://aistudio.google.com)) |
| `VITE_FIREBASE_*` | No | Firebase project configuration |
| `VITE_GA_MEASUREMENT_ID` | No | Google Analytics 4 measurement ID |
| `VITE_GOOGLE_MAPS_EMBED_KEY` | No | Google Maps Embed API key |

---

## 🐳 Deploy to Google Cloud Run

```bash
# Build and deploy
gcloud builds submit --config cloudbuild.yaml

# Or manually:
docker build -t vote-assistant .
docker run -p 8080:8080 vote-assistant

# Cloud Run deployment
gcloud run deploy vote-assistant \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated
```

---

## 📊 Test Coverage

```
 Test Files  7 passed (7)
      Tests  203 passed (203)
   Duration  ~15s

 Coverage Areas:
 ├── ElectionEngine (67 tests) — State machine, lifecycle, quiz, checklist
 ├── GeminiService (19 tests) — AI integration, mock mode, prompt building
 ├── FirebaseService (25 tests) — Analytics, performance, remote config
 ├── Sanitizers (16 tests) — XSS prevention, input validation
 ├── Formatters (27 tests) — Number, date, percentage formatting
 ├── UI Components (22 tests) — Timeline, ProcessSteps, Quiz, Checklist
 └── New Components (27 tests) — Section49A, cVIGIL, TTS, Keyboard
```

---

## 🔒 Security

- **Content Security Policy (CSP)** — Strict CSP headers in `index.html` and `nginx.conf`
- **Input Sanitization** — HTML stripping, XSS character removal, length limits
- **Rate Limiting** — 2-second minimum between AI requests
- **Security Headers** — X-Content-Type-Options, X-Frame-Options, HSTS, Referrer-Policy
- **No Stack Traces** — Error boundary catches crashes without exposing internals

---

## ♿ Accessibility (WCAG 2.1 AA)

- Skip-to-content link
- Semantic HTML5 landmarks (`<header>`, `<main>`, `<nav>`, `<footer>`)
- ARIA roles, labels, and live regions throughout
- Keyboard navigation with arrow keys and shortcuts
- Minimum 44px touch targets
- Screen reader optimized
- Text-to-speech for non-readers
- Color contrast ratio ≥ 4.5:1

---

## 📂 Project Structure

```
vote-assistant/
├── src/
│   ├── engine/
│   │   └── ElectionEngine.js      # State machine (7 phases, quiz, checklist)
│   ├── services/
│   │   ├── GeminiService.js       # Google Gemini AI integration
│   │   ├── FirebaseService.js     # Firebase Analytics/Performance/RemoteConfig
│   │   ├── AnalyticsService.js    # Unified GA4 + Firebase analytics
│   │   └── CalendarService.js     # Google Calendar URL builder
│   ├── components/
│   │   ├── ElectionTimeline.jsx   # 7-phase interactive timeline
│   │   ├── ProcessSteps.jsx       # Phase detail view
│   │   ├── AiGuide.jsx            # Gemini AI chatbot
│   │   ├── QuizGame.jsx           # Gamified election quiz
│   │   ├── VoterChecklist.jsx     # Readiness checklist
│   │   ├── Section49AGuide.jsx    # Impersonation protection guide
│   │   ├── CvigilReporter.jsx     # Violation reporting education
│   │   ├── TextToSpeech.jsx       # Voice accessibility
│   │   ├── KeyboardShortcuts.jsx  # Keyboard navigation
│   │   ├── GoogleMapsEmbed.jsx    # Polling station map
│   │   ├── CalendarReminder.jsx   # Google Calendar integration
│   │   ├── LanguageSelector.jsx   # Multi-language toggle
│   │   └── ErrorBoundary.jsx      # Crash recovery
│   ├── hooks/
│   │   ├── useElectionPhase.js    # Phase state management
│   │   └── useLocalStorage.js     # Persistent storage
│   ├── utils/
│   │   ├── sanitizers.js          # XSS prevention
│   │   └── formatters.js          # Number/date formatting
│   ├── constants/
│   │   └── index.js               # All constants, phases, quiz data
│   ├── App.jsx                    # Main orchestrator
│   └── index.css                  # Design system + all styles
├── Dockerfile                     # Multi-stage Docker build
├── nginx.conf                     # Production Nginx (port 8080)
├── cloudbuild.yaml                # Google Cloud Build pipeline
├── app.yaml                       # App Engine config
└── package.json                   # Dependencies and scripts
```

---

## 🌟 Vibe Coding Strategy

This project was built using **intent-driven, AI-assisted development** (vibe coding):

1. **Architecture-first** — Defined the state machine, service layer, and component tree before writing code
2. **Google-native** — Every integration uses Google's official SDK or API (Gemini, Firebase, Calendar, Maps, Cloud Run)
3. **Test-driven quality** — 203 automated tests ensure reliability
4. **Accessibility-first** — WCAG 2.1 AA compliance baked into every component
5. **Security-by-design** — CSP, sanitization, and rate limiting from day one

---

*Built for PromptWars Challenge 2 — Election Process Education*
*Non-partisan · For educational purposes only · Data sourced from ECI*
