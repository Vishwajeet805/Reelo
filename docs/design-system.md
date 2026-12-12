# Reelo interface colour system

Reelo follows Instagram's interface neutrals, not its marketing/logo gradient.

| Token | Light | Dark |
| --- | --- | --- |
| Primary background | `#FFFFFF` | `#0C1014` |
| Primary icon / mark | `#262626` | `#F5F5F5` |
| Stroke / border | `#DBDBDB` | `#555555` |
| Hover surface | `#EFEFEF` | `#262626` |

## Theme detection

Read `--ig-primary-background` from the computed style of `document.documentElement`. Instagram may expose tokens as raw RGB triplets rather than CSS `rgb()` functions. Use that background token to classify the theme, then read `--ig-primary-icon`, `--ig-stroke`, and `--ig-highlight-background` to render the matching foreground, border, and hover colours. Convert comma-separated triplets to CSS `rgb(...)` values. Use Instagram's theme classes and computed document background only as fallbacks.

The Chrome toolbar icon is a separate, fixed high-contrast asset: a white infinity mark on a near-black rounded-square tile. It must remain legible in both Chrome toolbar themes. The floating page control adapts dynamically to Instagram's active theme.

## Maintenance

Instagram can change private CSS variables without notice. Keep theme detection isolated in `src/content/content.js` and cover both RGB-triplet values in the browser harness.
