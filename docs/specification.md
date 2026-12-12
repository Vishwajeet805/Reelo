# Product and Technical Specification

## Product goal

Detect the active Instagram Reel and, when playback finishes while auto-scroll is enabled, move to the next Reel using Instagram's own visible **Navigate to next Reel** button.

## User experience

- A minimal infinity control is fixed near the top-right corner of Instagram.
- The control follows Instagram's semantic light/dark interface palette and updates when the theme changes.
- The control is subtle at rest and becomes visible on hover or keyboard focus.
- Clicking the control toggles auto-scroll on or off.
- Auto-scroll is off after each page load.
- A 100 ms delay is applied after playback completion before navigation.

## Theme mapping

Reelo reads Instagram's `--ig-primary-background` CSS custom property to detect the theme, then uses `--ig-primary-icon`, `--ig-stroke`, and `--ig-highlight-background` for the foreground, border, and hover surface. These tokens may be exposed as comma-separated RGB triplets, so Reelo converts them to CSS rgb() colours instead of guessing from the operating system theme.

| UI role | Light mode | Dark mode |
| --- | --- | --- |
| Control background | `#FFFFFF` | `#0C1014` |
| Infinity mark | `#262626` | `#F5F5F5` |
| Border | `#DBDBDB` | `#555555` |
| Hover background | `#EFEFEF` | `#262626` |

A mutation observer watches Instagram's document theme attributes so the control can update without a page reload.

## Architecture

- `video-detector.js`: tracks candidate video elements and identifies the active Reel.
- `playback.js`: monitors playback and reports completion once for the active video.
- `navigation.js`: finds Instagram's visible `[aria-label="Navigate to next Reel"][role="button"]` control, clicks it, and verifies that the active Reel changes.
- `content.js`: initializes the detector, playback monitor, floating control, theme detection, and navigation timing.

Classic scripts share `globalThis.Reelo` because Manifest V3 content scripts are loaded as classic scripts in the declared order.

## Event flow

1. The detector identifies the active video.
2. When auto-scroll is enabled, the playback monitor attaches to that video.
3. Playback completion is detected.
4. Reelo waits 100 ms and rechecks that auto-scroll is enabled, the same video is active, and the source has not changed.
5. The navigator clicks Instagram's visible Next Reel control.
6. Reelo verifies whether the active video or source changed.

## Privacy and permissions

The manifest declares no extension permissions. Reelo does not use a remote backend, account credentials, analytics, or telemetry. Its content script runs only on `https://www.instagram.com/*`.

## Limitations

- Detection depends on Instagram's current DOM, video behavior, accessible control labels, and theme tokens.
- Instagram can change its interface without notice.
- Auto-scroll state is held in memory and resets after a page reload.
