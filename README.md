# contrast — WCAG colour contrast checker

Check the contrast between your text and your background: the ratio, AA and AAA verdicts, and the closest colour that passes.

Live page: **https://shakra000.github.io/shakra-web-contrast/**

**بالعربي:** صفحة تفحص التباين بين لون النص ولون الخلفية: تعطيك النسبة، وتقول لك إذا الصفحة مقروءة حسب معايير WCAG AA و AAA، وبتقترح أقرب لون نص تاني يمرّ الاختبار — بلا رفع وبلا حساب.

Live page: **https://shakra000.github.io/shakra-web-contrast/**

A contrast checker you can keep open in a tab. Pick the colour of your text and the colour behind it; you get the contrast ratio, which WCAG levels the pairing passes, a live preview of the two colours at three text sizes, and the closest colour to yours that reaches AA, so a page that looks fine on a bright monitor is still readable on a phone in daylight.

## What it checks

| Level | Needs | For |
| --- | --- | --- |
| AA · body text | 4.5:1 | paragraphs, labels, anything people read |
| AA · large text | 3:1 | 24px (18pt), or 19px (14pt) bold |
| AAA · body text | 7:1 | the stricter level, long reading, small screens |
| AAA · large text | 4.5:1 | headings at the strict level |
| Icons and borders | 3:1 | anything that carries meaning |

## How to use it

1. Open the page and type or pick the two colours. Hex only: `#1b2635` and `#fff` both work.
2. Read the ratio and the five verdicts.
3. If it fails, press **Use it** on the suggested colour and check the preview again.

The ratio is the WCAG 2.1 formula over relative luminance. Everything runs in the browser: no account, no network calls, nothing about your page leaves the tab.

## The suggested colour

The fix walks your text colour towards black or white, whichever is closer to the background, and stops at the first step that reaches 4.5:1. Rounding a colour to six hex digits can move the ratio by a hundredth, so the rounded colour is checked again and only offered if it still passes.

## Tests

```bash
node tests/contrast.test.cjs
```

19 checks: hex parsing (three and six digits, missing `#`, uppercase, junk input), black on white at 21:1, a colour on itself at 1:1, the known `#767676` / `#777777` boundary against white, the WCAG thresholds, the suggested colour passing after rounding in both directions, and the case where no colour can pass on a mid grey background.

## Files

- `docs/index.html`, `docs/styles.css`, `docs/app.js` — the page
- `docs/contrast.js` — the maths: parsing, relative luminance, ratio, verdicts, the suggested colour (plain script, also loads in Node)
- `tests/contrast.test.cjs` — the tests
- `docs/logo.png` — the Shakra mark

## Licence

MIT. Copyright (c) 2026 Majida Shakra.
