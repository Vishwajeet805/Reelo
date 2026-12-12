# Roadmap

This roadmap reflects the current repository state. Completed items describe implemented behavior; future ideas are not promises or release commitments.

## Current status

- [x] Active Reel detection
- [x] Playback completion monitoring
- [x] Advance by clicking Instagram's own visible Next Reel control
- [x] Minimal top-right floating toggle and infinity branding
- [x] Automated JavaScript, browser-harness, and auto-scroll checks in CI
- [x] Initial installation and troubleshooting documentation

## Next priorities

1. **Settings experience** — evaluate a popup/options page and persisted preferences.
2. **Accessibility and interaction** — keyboard shortcut, clearer accessible state, and optional hover-related controls.
3. **Compatibility hardening** — improve resilience to Instagram DOM and playback changes.
4. **Release readiness** — choose an open-source license, add release notes, screenshots, and versioning guidance.

## Product principles

- Keep the interface minimal and unobtrusive.
- Prefer Instagram's own user-facing controls over brittle scroll simulations.
- Do not collect credentials, analytics, or browsing history.
- Keep automated tests separate from real-world Instagram compatibility checks.

## Known limitations

- Reelo depends on Instagram's current page structure and accessible Next Reel control.
- The toggle is runtime-only and resets to off after a page reload.
- Compatibility can change when Instagram updates its interface.
