# Specification
## Product
Detect the active Reel, and move to the next one when it ends. Controls: toggle, pause, delay, hover pause, shortcuts, saved settings. No private APIs, credentials, analytics or data transmission.

## Modules
- `video-detector.js`: tracks videos, picks the active one, calls `onChange(next, previous)`.
- `content.js`: single initialisation, Reel-page gate, on/off button, delay (1000 ms) and logs.
- `playback.js`: disables looping while enabled and reports one finish per play-through (`ended`, with a loop-wrap fallback).
- `navigation.js`: scrolls to the next video (or one page), verifies, retries once only if nothing moved.

Classic scripts share `globalThis.Reelo` because manifest content scripts cannot be ES modules.

## Event flow
DOM mutation / intersection / scroll / resize / media event -> 100 ms throttle -> sync videos -> measure -> select -> `onChange` only on change.

Finish -> delay -> recheck (same video and source, not paused) -> scroll -> verify. Disabling, changing video or replaying cancels the delay. On failure the video loops again.

## Selection strategy
Only on `/reel(s)` paths in a visible tab. Visible share >= 0.6, then playing, then most visible, then nearest centre. The current video is held unless a challenger is better by 0.1, is nearer the centre, or is playing when it is not.

## State
Runtime only: tracked set and active video. Auto Scroll on/off is held in memory and resets on reload. No stored settings yet.

## Limitations
Depends on Instagram using `<video>` elements. `/username/reel/...` URLs are not matched. A Reel already ended when revisited advances only after it plays again. Any Instagram DOM change needs live re-checking.
