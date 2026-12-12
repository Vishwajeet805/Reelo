# Product and Technical Specification

## Product goal

Detect the active Instagram Reel and, when playback finishes while auto-scroll is enabled, move to the next Reel using Instagram's own visible **Navigate to next Reel** button.

## User experience

- A minimal infinity control is fixed near the top-right corner of the Instagram page.
- The control is intentionally subtle at rest and becomes visible on hover or keyboard focus.
- Clicking the control toggles auto-scroll on or off.
- Auto-scroll is off after each page load; the preference is not persisted.
- A short delay is applied after playback completion before navigation.

## Architecture

- `video-detector.js`: tracks candidate video elements and identifies the active Reel.
- `playback.js`: monitors playback and reports completion once for the active video.
- `navigation.js`: finds Instagram's visible `[aria-label="Navigate to next Reel"][role="button"]` control, clicks it, and verifies that the active Reel changes.
- `content.js`: initializes the detector, playback monitor, floating control, and navigation timing.

Classic scripts share `globalThis.Reelo` because Manifest V3 content scripts are loaded as classic scripts in the declared order.

## Event flow

1. The detector identifies the active video on an Instagram Reel page.
2. When auto-scroll is enabled, the playback monitor attaches to that video.
3. Playback completion is detected.
4. Reelo waits 100 ms and rechecks that auto-scroll is still enabled, the same video is active, and the source has not changed.
5. The navigator clicks Instagram's visible Next Reel control.
6. Reelo verifies whether the active video or source changed.

If navigation cannot be verified, Reelo reports the failure in the control's accessible label/title and logs diagnostic information.

## Privacy and permissions

The manifest currently declares no extension permissions. Reelo does not use a remote backend, account credentials, analytics, or telemetry. Its content script runs only on `https://www.instagram.com/*`.

## Limitations

- Detection depends on Instagram's current DOM, video behavior, and accessible control labels.
- Instagram can change its interface without notice; compatibility needs re-testing after such changes.
- Auto-scroll state is held in memory and resets after a page reload.
