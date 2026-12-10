# Taste Report

Instructions for Claude Code (or any coding agent) working on this project. Read this whole file before changing anything. If `CLAUDE.local.md` exists, read it too. It holds the owner's private deploy and account notes and is never committed.

## What it is

Taste Report is "Wrapped, but for secondhand shopping". People sync their saved items and purchases from eBay, TheRealReal, Vestiaire, Poshmark, ThredUp and Locker, and get a swipeable story of slides about their taste. It's free, has no accounts, and keeps all data in the visitor's own browser.

- Made by Alexandra (TikTok "Taste Is a Core Skill", @tasteisacoreskill. Substack tasteisacoreskill.substack.com).
- Live site: https://tastereport.pages.dev (Cloudflare Pages, free plan).
- Audience: TikTok viewers on phones. Making a report needs a desktop browser. Phones can view reports.

## Building

```
python3 build.py          # writes dist/: index.html, report.html, sync.js, _headers, og.png
```

Plain Python 3, no packages needed. Edit the files in `src/` directly. `dist/` is build output and isn't committed.

- Joins each page with its parts: `{{include FILE}}` pulls in a file, `{{json FILE}}` pulls in `sample.json` as a value.
- Replaces `__SITE__`, `__SITE_HOST__`, `__SUGGEST_URL__` and `__STAT_URL__`, and fails if any marker is left unfilled.
- The suggestion box and stats URL comes from `local-settings.json` (`{"suggest_url": "..."}`), which isn't committed. Without it the site builds with both turned off.
- Writes a strict Content-Security-Policy in `dist/_headers`. Inline scripts are allowed by **sha256 hash**, which build.py recomputes, so always rebuild after editing any inline script. Report `connect-src` allows the Apps Script hosts, fonts and the image hosts (eBay, Cloudfront, ThredUp, Vestiaire, Google storage, Locker, TheRealReal, Poshmark, 1stDibs, Shopify).

## Checking a change

Every visible change gets compared slide by slide against the last version.

```
python3 build.py
python tests/check.py snapshots/now --against snapshots/<last version>
```

`check.py` runs `tests/snapshot.py` on the built-in sample and on the made-up reports in `tests/fixtures/` (thin, broken photos, long names, mostly purchases and more), at phone and desktop size, with the production CSP and cached photos. It reports any screenshot that changed, any slide whose HTML changed, new console errors and slides taller than the screen. A cleanup should show "no differences". A fix should change only the slides it meant to. Needs Playwright and Pillow.

## Files

| File | What it is |
|---|---|
| `src/tokens.css` | Brand colors (cobalt, periwinkle, paper white, closet red, plum noir and the six slide colors) and the two font stacks. Both pages include it. Use these names in new styles |
| `src/home.html` | Home page: hero, step 1 (drag the bookmark, with a CSS animation), step 2 (site rows for saved lists and purchases with check marks and Skip), FAQ, phone notice |
| `src/sync.js` | The "Sync Taste Report" bookmark (VERSION 7). Reads each site's saved items or orders, opens the report as a pop-up and sends data with postMessage (tr-ping, tr-ready, tr-sync, tr-got, tr-skip, tr-next). Shows "Sync next site: X", "Skip X" and "Done for now" |
| `src/report/page.html` | Report page markup and include markers |
| `src/report/report.css` / `report.js` | All report styles and the report script (one closure). The deck is one function per slide (`coverSlide` through `shareSlide`), listed in order in `render`. Each returns its finished slide or null. `withMasthead` adds the top bar using the slide's `id`, which also names it in the anonymous view counts |
| `src/report/sample.json` | The built-in sample report (real saves from Nov 2026, shown as @tasteisacoreskill). Photos and numbers are frozen. If you change slide logic, the sample won't update by itself. Holds no Locker photos and no listing links |
| `src/report/vendor/qr.js` | QR codes |
| `apps-script/suggestions.gs` | Google Apps Script behind the suggestion box and anonymous stats. The summary email address is a Script property (`SUMMARY_TO`), not in the code |
| `src/og.html` / `src/og.png` | Link preview image |
| `tests/` | `snapshot.py`, `check.py` and `fixtures/` (see Checking a change) |

## Report slides (current order)

1. Cover (Taste Report 2026, photo collage of up to 6 sites, never Locker photos)
2. The Dream Closet (receipt of the priciest saves, total, price range)
3. Your Year as a Crossword (blank cells with a Reveal button, brand clues)
4. Your Closet Era (birth year of the closet, decade bars, deep red #A3122B)
5. Your Top Aesthetics
6. Your Palette
7. Your Style Vocabulary
8. Highs and Lows (the steal, the dream, the one that got away)
9. What You Actually Bought (purchases receipt)
10. Your Shopper Club (Loyalists, Archivists, Shoe Closet, Dreamers, Steal Hunters, Scouts, each with its own color)
11. Your Taste Report (share card. A "Share or save your card" button opens a bottom-sheet menu with themes, name, Save image, link, invite and send to phone)

Thin reports swap a few slides: no crossword (fewer than 4 answers) shows The Brand Race instead. No palette shows Trend Check. No steal or dream piece shows The Ones That Got Away, and only if something sold. Reports with too little for a slide skip it.

Each slide has a masthead: "TASTE REPORT 2026" plus the slide name.
Removed on purpose: Biggest Saving Spree slide, the top Save button (people screenshot instead), birth year question.

## Data and privacy (do not weaken)

- Saves live only in the visitor's browser (localStorage keys start with `tastereport.`: syncs.v1, name, nameAsked, theme, match, saved.v1, skip, skipBuy, tipOff).
- The bookmark never reads addresses or payment details.
- Saved report links (`#r=`) are deflate-raw plus base64url. `shareSafe()` in report.js strips URLs, user IDs and every Locker photo before packing, so nobody can work backwards to a person's accounts. Keep it that way.
- Never show the owner's Locker username anywhere, in code, tests, comments or commits. Show `@tasteisacoreskill` instead.
- No personal emails, account IDs or private URLs in committed files. They belong in `CLAUDE.local.md` or `local-settings.json`.
- Anonymous stats: `track()` sends only an event name and slide name to the Apps Script (Stats and Totals tabs). Never brands, saves or names.

## Known limits

- Photo hosts that block copying (CORS): Locker (storage.googleapis.com), Poshmark and ThredUp Cloudfront hosts, tup-images ThredUp, TheRealReal. That's why in-page image saving was dropped. Allowed: i.ebayimg.com, images.vestiairecollective.com, cf-assets-thredup.thredup.com.
- Vestiaire photos may refuse to load on other sites (they return 403 in headless tests). Check on a real phone.
- Making a report needs a computer. On phones, the "Make your own" panel only says so and offers "Send the link to my computer".

## Design rules

- Magazine look. Palette: black, paper white #F3EFE8, cobalt #1D2BD6, periwinkle #8EA4FF. Closet Era uses deep red #A3122B. Each club has its own color.
- No gradients, starbursts, curly or italic fonts, pastels, browns or "elementary school" colors. Nothing that looks AI-made.
- Concise copy, fewer screens, tidy alignment. Everything should fit a phone screen without scrolling.
- **Before building a new design, show lettered mockup options (A, B, C) and let the owner pick.**

## Writing rules (all copy, commit messages and notes)

- No em dashes. No semicolons.
- Avoid AI-sounding phrases: "no x, no y, just z", "and honestly", "that distinction matters", "here's the thing no one talks about".
- Go easy on: realm, ecosystem, seamlessly, quietly, crucially, vibrant, vital, pivotal, fundamentally, truly, genuinely, actually, delve, harness, leverage, earn, anchor, frame, illuminate, land, wrestle with.
- Don't say "Spotify" in share copy. The current line: "Wrapped, but for your secondhand saves."

## Working rules

- Don't send emails, post, publish or deploy. The owner uploads the site and does any sign-in or approval steps.
- Never buy, bid, offer, like or watch anything on the shopping sites.
- Don't spoof browser user agents or get around site blocks.
- No buttons that open the email app.
- When something can't be tested on a real iPhone, say so.
