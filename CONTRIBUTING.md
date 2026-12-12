# Contributing to Reelo

Thanks for taking the time to contribute! Small, focused changes are easiest to review.

## Before you start

- Check existing issues and pull requests to avoid duplicate work.
- For a significant behavior or UI change, open an issue first to discuss the approach.
- Keep changes scoped. Avoid unrelated refactors in a bug-fix pull request.

## Local setup

1. Fork and clone the repository.
2. Open the project folder in your editor.
3. Load the folder in Chrome using `chrome://extensions` → **Developer mode** → **Load unpacked**.
4. Open Instagram Reels and test the change in a real browser when relevant.

## Run checks

```bash
node --test tests/*.test.js
python tests/browser_test.py
python tests/autoscroll_test.py
```

Browser tests require Playwright with Chromium. The auto-scroll test also requires FFmpeg.

## Pull request checklist

- [ ] The change has a clear, focused purpose.
- [ ] Existing behavior is preserved unless the change intentionally modifies it.
- [ ] Relevant automated tests pass.
- [ ] Real Instagram behavior was tested when the change affects Instagram integration.
- [ ] Documentation is updated when user-facing behavior changes.
- [ ] No credentials, personal data, analytics, or unrelated generated files are included.

Describe the problem, the solution, and how you tested it. Include screenshots or a short recording for visible UI changes where useful.

## Code style

- Prefer readable vanilla JavaScript and small functions.
- Avoid adding dependencies unless there is a clear need.
- Do not rely on Instagram's generated CSS class names when a stable accessible attribute is available.
- Never claim live Instagram compatibility based only on simulated tests.
