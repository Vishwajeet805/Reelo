# Reelo interface colour system

Reelo follows Instagram's interface neutrals, not its marketing/logo gradient.

| Token | Light | Dark |
| --- | --- | --- |
| Primary background | `#FFFFFF` | `#0C1014` |
| Primary text / mark | `#000000` | `#F5F5F5` |
| Separator / border | `#DBDBDB` | `#363636` |
| Hover surface | `#EFEFEF` | `#262626` |

## Theme detection

Read `--ig-primary-background` from the computed style of `document.documentElement`. Instagram may expose it as a raw RGB triplet (`12, 16, 20`) rather than a CSS `rgb()` function. Parse the three channels and classify the theme by luminance. Use Instagram's theme classes and computed document background only as fallbacks.

The Chrome toolbar icon is a separate, fixed high-contrast asset: a white infinity mark on a near-black rounded-square tile. It must remain legible in both Chrome toolbar themes. The floating page control adapts dynamically to Instagram's active theme.

## Maintenance

Instagram can change private CSS variables without notice. Keep theme detection isolated in `src/content/content.js` and cover both RGB-triplet values in the browser harness.
