# Reelo

A minimal Chrome extension that automatically advances Instagram Reels by clicking Instagram's own **Next Reel** control.

**Current release:** 0.2.0 · Phase 2 (auto-scroll)

## Features

- Detects when the active Reel finishes playing.
- Advances using Instagram's visible Next Reel button.
- Small floating infinity control in the top-right corner.
- Subtle by default; hover or keyboard focus reveals the control.
- Auto-scroll is off by default on each page load.

## Install locally

1. Open `chrome://extensions` and enable **Developer mode**.
2. Select **Load unpacked** and choose this repository folder.
3. Open or refresh https://www.instagram.com/reels/.
4. Click the Reelo infinity mark in the top-right corner to turn auto-scroll on or off.

## Troubleshooting

- If the Reel does not advance, refresh Instagram after reloading the extension.
- Check the URL starts with `/reels` or `/reel`.
- Open DevTools Console, enable **Verbose**, and filter for `[Reelo]`.

## Development checks

```bash
node --test tests/select.test.js
python3 tests/browser_test.py
python3 tests/autoscroll_test.py
```

The browser tests require Playwright with Chromium; the auto-scroll test also requires ffmpeg.
