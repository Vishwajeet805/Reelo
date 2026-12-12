# Development rules
- Inspect before editing; one phase at a time; never silently remove features.
- Vanilla JS, no dependencies or build step in the extension; one responsibility per module.
- Event-driven, no polling. Every listener and observer must be removable.
- Minimum permissions, no remote code, no private APIs, no data transmission.
- Run all tests each phase; label simulated vs live Instagram results; never invent results.
- Deliver each phase as a `git diff` patch validated against its base commit.
- Update README, specification and roadmap with the change that affects them.
