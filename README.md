# Reelo
Auto scroll for Instagram Reels on the web. **Current: Phase 1 (detection only, no scrolling).**

Tech: Manifest V3, vanilla JavaScript, IntersectionObserver, MutationObserver.

## Install
1. Open `chrome://extensions` and enable Developer mode.
2. Click Load unpacked and select this folder.
3. Open or refresh https://www.instagram.com/reels/. A badge reads "Reelo: active video".

## Troubleshooting
- No badge: refresh the tab (needed after every extension reload) and check the URL starts with `/reels` or `/reel`.
- Logs: DevTools console, enable the "Verbose" level, filter `[Reelo]`.

## Development
- `node --test tests/select.test.js`
- `python3 tests/browser_test.py` (needs Playwright with Chromium)
