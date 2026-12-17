# Reelo

<p align="center">
  <img src="icons/reelo-128.png" width="88" alt="Reelo infinity logo">
</p>

<h1 align="center">Reelo</h1>
<p align="center"><strong>A minimal auto-scroll companion for Instagram Reels.</strong><br>Let the next Reel play without reaching for the scroll wheel.</p>

<p align="center">
  <img alt="Version 0.2.1" src="https://img.shields.io/badge/version-0.2.1-171717?style=flat-square">
  <img alt="Chrome Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-171717?style=flat-square">
  <img alt="Vanilla JavaScript" src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=111111">
  <img alt="License not selected" src="https://img.shields.io/badge/license-not%20selected-lightgrey?style=flat-square">
</p>

Reelo is a lightweight Chrome extension that detects when the currently active Instagram Reel finishes and clicks Instagram's own **Next Reel** control. Enable or disable it with a discreet infinity button in the top-right corner.

It is designed to do one thing well: make hands-free Reel-to-Reel playback feel natural while staying visually close to Instagram's interface.

## ✨ Features

- **Automatic Reel detection** — identifies the active video using on-screen visibility, playback state, and proximity to the viewport centre.
- **Native Instagram navigation** — activates the visible `Navigate to next Reel` control instead of relying on simulated scrolling or generated CSS classes.
- **Light and dark theme matching** — reads Instagram's theme tokens and adapts the floating control to the current interface.
- **Minimal infinity control** — low-opacity when idle, clearly visible on hover or keyboard focus.
- **Safe default** — auto-scroll is off after every page load; you choose when to enable it.
- **Small footprint** — vanilla JavaScript and Chrome Manifest V3; no framework or runtime dependency.
- **Privacy-minded** — no account credentials, analytics, tracking, or intentional transmission of browsing data.

## 🎨 Interface and theme

Reelo follows Instagram's own colour tokens wherever they are available, rather than forcing a separate palette on top of the page.

| UI role | Light theme fallback | Dark theme fallback |
| --- | --- | --- |
| Control background | `#FFFFFF` | `#0C1014` |
| Infinity mark | `#262626` | `#F5F5F5` |
| Border | `#DBDBDB` | `#555555` |
| Hover background | `#EFEFEF` | `#262626` |

The Chrome toolbar artwork uses a white infinity mark on a near-black tile for contrast at small icon sizes.

## 🚀 Installation

### Install from source (Chrome)

1. Clone the repository:
   ```bash
   git clone https://github.com/Vishwajeet805/Reelo.git
   cd Reelo
   ```
2. Visit `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the cloned `Reelo` folder (the folder containing `manifest.json`).
4. Open [Instagram Reels](https://www.instagram.com/reels/) and refresh if the tab was already open.
5. Click the infinity control in the top-right corner to enable auto-scroll.

To update, pull the latest changes, click **Reload** on the Reelo card in `chrome://extensions`, and refresh Instagram.

## ⚙️ How it works

1. **Video detection** — watches the page for video and layout changes. A candidate must be at least 60% visible; playback state and viewport position help select the active Reel.
2. **Playback monitoring** — watches the active video for completion, including end events and near-end playback updates. It prevents duplicate navigation for the same play-through.
3. **Short delay** — waits 100 ms after completion before attempting navigation.
4. **Native navigation** — finds the visible element with the accessible label `Navigate to next Reel` and clicks it.
5. **Verification** — checks whether the active video or its media source changed. A failed transition is logged rather than silently treated as successful.

```text
Instagram page
     │
     ▼
VideoDetector ── selects active Reel
     │
     ▼
PlaybackMonitor ── detects completion
     │
     ▼
100 ms delay
     │
     ▼
Navigator ── clicks Instagram's Next Reel control
     │
     ▼
Verify that the Reel changed
```

The floating toggle controls whether playback monitoring is attached to the active video. Its state is runtime-only and resets to **off** when the page reloads.

## 🧱 Project structure

```text
Reelo/
├── icons/                      # Chrome extension icon sizes
├── src/
│   └── content/
│       ├── video-detector.js   # Finds the active Reel video
│       ├── playback.js         # Detects playback completion
│       ├── navigation.js       # Clicks and verifies Next Reel
│       └── content.js          # UI, toggle, theme, orchestration
├── tests/                      # Unit and browser test harnesses
├── docs/
│   └── roadmap.md
├── .github/workflows/
│   └── ci.yml                  # GitHub Actions validation
├── manifest.json
├── CONTRIBUTING.md
├── SECURITY.md
└── README.md
```

## 🛠️ Development and tests

### Requirements

- Google Chrome
- Node.js 20+
- Python 3.10+
- Playwright with Chromium for browser-harness tests
- FFmpeg for the auto-scroll test

There is no build or bundling step: load the project directory directly in Chrome.

```bash
# JavaScript unit tests
node --test tests/*.test.js

# Browser harness
python tests/browser_test.py

# Auto-scroll test (when the test file is present)
python tests/autoscroll_test.py
```

GitHub Actions validates the Manifest V3 JSON, runs JavaScript tests, installs browser-test dependencies, and runs the browser harness. The auto-scroll test step is conditional in CI so a branch without that test file can still be validated.

For a real integration check, load the extension in Chrome and test on Instagram itself. A simulated browser test cannot guarantee compatibility with Instagram's live interface.

## 🐛 Troubleshooting

| Problem | What to check |
| --- | --- |
| Infinity control is missing | Make sure the page URL is an Instagram `/reel` or `/reels` route, then refresh the tab. |
| Auto-scroll does not start | Click the control to enable it; the default state is off. |
| The next Reel does not open | Check that Instagram's visible **Navigate to next Reel** control is present. |
| Control colours look incorrect | Refresh Instagram so Reelo can read the current theme tokens. |
| Changes are not reflected | Click **Reload** on Reelo in `chrome://extensions`, then refresh Instagram. |
| Need diagnostic output | Open DevTools → Console, enable Verbose messages, and filter for `[Reelo]`. |

Instagram can change its DOM, accessibility labels, playback behavior, or theme tokens at any time. Those changes may require a compatibility update.

## 🗺️ Roadmap

Planned areas include a settings experience with optional persisted preferences, improved keyboard accessibility, additional resilience against Instagram interface changes, and release-readiness work such as screenshots and release notes.

See **[docs/roadmap.md](docs/roadmap.md)**. Roadmap items are plans, not release guarantees.

## 🤝 Contributing

Contributions, bug reports, and focused improvements are welcome.

1. Check existing issues before starting work.
2. Keep pull requests focused and explain the behavior being changed.
3. Run the relevant automated tests.
4. Test real Instagram behavior when changing the integration.
5. Update documentation when user-facing behavior changes.

Read **[CONTRIBUTING.md](CONTRIBUTING.md)** before opening a pull request.

## 🔐 Privacy and security

Reelo is intended to run locally as a content script on Instagram pages. It does not ask for Instagram credentials and the current implementation does not include analytics or a remote data-collection service.

For security concerns, follow **[SECURITY.md](SECURITY.md)** rather than posting exploitable details in a public issue.

## 📄 License

An open-source license has not yet been selected for this repository. Until a license file is added, the project remains all rights reserved; please do not assume that reuse, redistribution, or modification is permitted.

---

<p align="center">Made with care for a smoother Reels experience. ∞</p>
