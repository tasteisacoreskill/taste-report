# Taste Report

Like Spotify Wrapped but for everything you've saved on resale sites.

Live site: https://tastereport.pages.dev

<p>
  <img src="screenshots/dream-closet.png" width="200" alt="The Dream Closet slide: what every saved piece would cost">
  <img src="screenshots/closet-era.png" width="200" alt="The Closet Era slide: the decade your saves come from">
  <img src="screenshots/palette.png" width="200" alt="The Palette slide: the colors you saved most">
  <img src="screenshots/shopper-club.png" width="200" alt="The Shopper Club slide: your shopping personality">
</p>

## What it does

I've shopped exclusively secondhand since 2018, and I have hundreds of hearts on resale sites I almost never go back to look at. Most people don't. Taste Report turns those saves into a year-end recap you can swipe through and share.

- Pulls your saves from TheRealReal, Poshmark, ThredUp, eBay, Vestiaire Collective and Locker. You click a bookmark while you're on each site.
- Builds up to 12 slides: what your dream closet would cost, the decade your taste comes from, your top looks, colors and fabrics, your best steal, the pieces that sold before you could buy them, and what you ended up buying.
- Sorts you into a shopper club, one of six shopping personalities.
- Makes a share card sized for Instagram Stories.
- Compares closets with a friend. Send an invite link and you both get a style twin score.

## Privacy

- Everything stays in your browser. There's no account, server or database.
- The bookmark never reads passwords, addresses or payment details.
- Shared links leave out item links, user IDs and Locker photos, so nobody can trace a report back to your accounts.

## How it's built

I built this with Claude Code as my engineering partner. I set the product direction, the design and the privacy rules, and I tested every version on my own saves. Claude wrote most of the code.

- Plain HTML, CSS and JavaScript, with no framework.
- One Python script (`build.py`) assembles the pages from `src/` and writes a strict security policy for the host.
- Cloudflare Pages hosts the site.
- Google Apps Script (`apps-script/`, optional) keeps anonymous counts of which slides get seen and shared, plus a suggestion box. It never receives saves, brands or names.
- Shared links carry their own data. A friend's invite or a saved report lives inside the link, so nothing gets stored anywhere.

## How it's tested

`tests/snapshot.py` opens the site in a headless browser with the same security policy as the live site, then screenshots every slide on a phone and on a desktop. It runs the sample report plus 8 made-up reports built to break things: almost no data, very long brand names, broken photos, mostly purchases and more.

`tests/check.py` compares those screenshots, and each slide's HTML, against the last version. Every change gets checked slide by slide before it ships.

## Product choices

- A bookmark, not a browser extension or a login. Nothing to install and no passwords to hand over.
- Every slide fits on a phone screen without scrolling, like a Story.
- Short copy. One idea per slide and no jargon.

## Run it yourself

```
python3 build.py
```

The built site goes in `dist/`. To run the screenshot tests, install Playwright and Pillow, then read the notes at the top of `tests/snapshot.py`.

## Status

Live, and I keep updating it. Next up: ongoing shopping picks based on your saves.

Made by Alexandra. Find me on TikTok and Substack at [@tasteisacoreskill](https://tasteisacoreskill.substack.com/).
