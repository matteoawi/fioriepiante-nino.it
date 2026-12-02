# 1.3.8 — 2 December 2026

TikTok starts 100ms after the document is ready, without waiting for window.load
or an idle callback. Skeleton, retry and explicit loading for data saver/2G
remain. This scheduler change is specific to Nino.

Three new semi-realistic kiosk illustrations preserve full 3:2 compositions
on desktop and mobile, rounded cards, addresses and existing Maps URLs.
Source PNGs, exact prompts and responsive WebPs are saved in the repository:
[asset manifest](../design/locations/README.md).

The footer's “Torna su” link is removed; the separate floating control remains.
Public version and a compact, initially closed footer changelog are updated.

`scripts/check-release-138.mjs` deliberately holds an image request open:
TikTok must start with `document.readyState === 'interactive'` and no scroll,
before window.load can occur. The previous scheduler fails this condition.
Four widths (1440, 768, 390, 320) verify all three distinct assets, their aspect
ratios, map links, footer and absence of overflow. Images are decoded before
screenshots. Syntax checks pass.

To run, serve this repository and set `PLAYWRIGHT_MODULE` to a local Playwright
module path. `NINO_CHECK_URL` and `NINO_CHECK_OUTPUT` are optional.

GitHub Pages publication from this repository's root:

```powershell
git fetch origin main
git merge origin/main --no-edit --no-stat
node --check assets/tiktok.js
git push origin HEAD:main
```
