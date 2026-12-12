# Reelo

<p align="center">
  <img src="icons/reelo-128.png" width="88" alt="Reelo monochrome infinity icon">
</p>

<h1 align="center">Reelo</h1>
<p align="center"><strong>A quieter way to keep watching Instagram Reels.</strong></p>
<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-0.2.1-111111">
  <img alt="Chrome Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-111111">
  <img alt="Theme" src="https://img.shields.io/badge/theme-Instagram%20adaptive-111111">
</p>

Reelo is a lightweight Chrome extension that detects when the current Instagram Reel finishes and activates Instagram's own **Next Reel** control. A small infinity button in the top-right corner lets you turn auto-scroll on or off.

## ✨ Features

- Detects the active Reel and monitors playback completion.
- Uses Instagram's visible **Navigate to next Reel** button instead of simulated scrolling.
- Minimal infinity control with Instagram-matched light and dark themes.
- Reads Instagram's `--ig-primary-background`, `--ig-primary-icon`, `--ig-stroke`, and `--ig-highlight-background` tokens for theme and exact control colours.
- Auto-scroll starts **off** after each page load.
- No account sign-in, analytics, tracking, or external data transmission.

## 🎨 Interface colours

| UI role | Light mode | Dark mode |
| --- | --- | --- |
| Control background | `#FFFFFF` | `#0C1014` |
| Infinity mark | `#262626` | `#F5F5F5` |
| Border | `#DBDBDB` | `#555555` |
| Hover background | `#EFEFEF` | `#262626` |

The floating control is subtle at rest and fully visible on hover or keyboard focus. The Chrome toolbar icon uses a high-contrast white infinity mark on a near-black rounded-square tile.

## 📦 Install (developer mode)

1. Clone the repository:
   ```bash
   git clone https://github.com/Vishwajeet805/Reelo.git
   ```
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the cloned `Reelo` folder.
5. Open [Instagram Reels](https://www.instagram.com/reels/) or refresh the tab.
6. Click the Reelo infinity control in the top-right corner to enable auto-scroll.

To update, pull the latest changes from Git and click **Reload** on the Reelo card in `chrome://extensions`. Refresh Instagram afterwards.

## 🎛️ How it works

1. The content script identifies the active Reel video.
2. The playback monitor detects the end of playback.
3. Reelo waits 100 ms, then locates Instagram's visible Next Reel button.
4. It clicks that control and checks whether the active Reel changed.

The toggle is local runtime state and resets to off when the page is reloaded.

## 🧰 Development

Requirements: Node.js 20+, Python 3.10+, Playwright with Chromium, and FFmpeg.

```bash
node --test tests/*.test.js
python tests/browser_test.py
python tests/autoscroll_test.py
```

The same checks run in GitHub Actions on pushes and pull requests.

## 🐛 Troubleshooting

- **Control not visible:** Confirm the URL is an Instagram `/reel` or `/reels` page, then refresh.
- **Wrong theme:** Refresh Instagram once; if it persists, report the computed `--ig-primary-background` value.
- **Reel does not advance:** Confirm auto-scroll is enabled and Instagram's Next Reel control is present.
- **After updating:** Click **Reload** in `chrome://extensions`, then refresh Instagram.
- **Debug logs:** Open DevTools Console, enable Verbose messages, and filter for `[Reelo]`.

Instagram may change its DOM or theme tokens. Compatibility should be re-tested after major Instagram UI changes.

## 🗺️ Roadmap

See [docs/roadmap.md](docs/roadmap.md).

## 🤝 Contributing

Bug reports, focused improvements, and documentation fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## 🔐 Privacy

Reelo runs as a content script on Instagram pages. It does not request account credentials, send browsing data to a server, or include analytics. See [SECURITY.md](SECURITY.md).

## 📄 License

No open-source license has been selected yet. Until a license is added, all rights are reserved by the repository owner.
