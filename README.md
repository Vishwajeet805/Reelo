# Reelo
Auto scroll for Instagram Reels on the web. **Current: Phase 2 (auto scroll).**

Tech: Manifest V3, vanilla JavaScript, IntersectionObserver, MutationObserver.

## Install
1. Open `chrome://extensions` and enable Developer mode.
2. Click Load unpacked and select this folder.
3. Open or refresh https://www.instagram.com/reels/. Click the "Reelo: Auto Scroll OFF" button at the bottom left to turn it on. It is off after every page load.

## Troubleshooting
- "Could not move on": Reelo found no way to scroll; the Reel keeps looping. Toggle it off and on to retry.
- No button: refresh the tab (needed after every extension reload) and check the URL starts with `/reels` or `/reel`.
- Logs: DevTools console, enable the "Verbose" level, filter `[Reelo]`.

## Development
- `node --test tests/select.test.js`
- `python3 tests/browser_test.py` (needs Playwright with Chromium)
- `python3 tests/autoscroll_test.py` (also needs ffmpeg)
