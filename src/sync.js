(async () => {
  const VERSION = 7;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const host = location.hostname;
  const clean = s => (s || '').replace(/\s+/g, ' ').trim();
  const abs = h => { try { return new URL(h, location.href).href.split('?')[0]; } catch (e) { return h; } };
  const SITE = '__SITE__';
  const imgUrl = img => {
    if (!img) return '';
    const cands = [img.getAttribute('data-imgurl'), img.getAttribute('data-src'), (img.getAttribute('srcset') || '').split(',').pop().trim().split(' ')[0], img.currentSrc, img.getAttribute('src')];
    for (const c of cands) { if (c && /^https?:|^\/\//.test(c) && !/\.gif|\.svg|s_1x2|placeholder|data:/i.test(c)) return new URL(c, location.href).href; }
    return '';
  };
  const cardImg = (el, steps = 7) => { let c = el; for (let i = 0; i < steps && c; i++) { const im = c.querySelector && c.querySelector('img'); if (im && imgUrl(im)) return imgUrl(im); c = c.parentElement; } return ''; };

  const ui = (() => {
    let box = document.getElementById('__ww_box');
    if (box) box.remove();
    const PN = '#3B1478', ICE = '#E9E4F5', JADE = '#8EA4FF';
    const el = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    const old = document.getElementById('__ww_shade'); if (old) old.remove();
    const shade = el('div', 'position:fixed;inset:0;z-index:2147483646;background:rgba(12,6,22,.5)'); shade.id = '__ww_shade';
    document.body.appendChild(shade);
    box = el('div', 'position:fixed;z-index:2147483647;top:50%;left:50%;transform:translate(-50%,-50%);width:min(420px,calc(100vw - 32px));background:' + PN + ';color:#fff;border-radius:0;box-shadow:0 24px 70px rgba(0,0,0,.45);font:15px/1.5 -apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif;padding:26px 26px 22px;text-align:left;box-sizing:border-box');
    box.id = '__ww_box';
    const head = el('div', 'display:flex;align-items:center;gap:10px;margin-bottom:12px');
    const dot = el('span', 'width:10px;height:10px;background:' + JADE + ';flex:0 0 10px');
    head.append(dot, el('span', 'font-weight:800;font-size:12px;letter-spacing:.2em;text-transform:uppercase', 'Taste Report sync'));
    const big = el('div', 'font-weight:800;font-size:34px;line-height:1.1;margin-bottom:6px;font-variant-numeric:tabular-nums', '');
    const msg = el('div', 'color:' + ICE, 'Starting…'); msg.id = '__ww_msg';
    const track = el('div', 'position:relative;height:6px;background:rgba(255,255,255,.18);overflow:hidden;margin-top:14px');
    const bar = el('div', 'position:absolute;top:0;bottom:0;left:0;width:35%;background:' + JADE);
    track.append(bar);
    const btns = el('div', 'margin-top:14px;display:none;gap:8px;flex-wrap:wrap'); btns.id = '__ww_btns';
    const x = el('button', 'position:absolute;top:10px;right:12px;border:0;background:none;font-size:20px;line-height:1;cursor:pointer;color:rgba(255,255,255,.7)', '×'); x.setAttribute('aria-label', 'Close');
    box.append(head, big, msg, track, btns, x);
    document.body.appendChild(box);
    x.onclick = () => { box.remove(); shade.remove(); };
    const still = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let anims = [];
    const play = () => { if (still || !bar.animate) return; anims = [bar.animate([{ transform: 'translateX(-110%)' }, { transform: 'translateX(300%)' }], { duration: 1300, iterations: Infinity, easing: 'ease-in-out' }), dot.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: .35, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 1100, iterations: Infinity })]; };
    play();
    const stop = ok => { anims.forEach(a => a.cancel()); anims = []; bar.style.width = '100%'; bar.style.transform = 'none'; bar.style.background = ok ? JADE : '#F3EFE8'; dot.style.background = ok ? JADE : '#F3EFE8'; if (!ok) track.style.display = 'none'; };
    return { box, btns, msg: t => { msg.textContent = t; }, count: n => { big.textContent = n ? Number(n).toLocaleString() + (n === 1 ? ' piece' : ' pieces') : ''; }, done: () => stop(true), fail: t => { stop(false); big.textContent = ''; msg.style.color = '#fff'; msg.textContent = t; } };
  })();

  async function scrollAll(countFn, maxRounds = 40) {
    let prev = -1, still = 0;
    for (let i = 0; i < maxRounds; i++) {
      window.scrollTo(0, document.body.scrollHeight);
      await sleep(1200);
      const n = countFn();
      ui.count(n); ui.msg('Scrolling to load all your saves. Keep this tab open.');
      if (n === prev) { if (++still >= 3) break; } else still = 0;
      prev = n;
    }
    window.scrollTo(0, 0);
  }

  const readers = {
    async therealreal() {
      if (!/obsession/i.test(location.pathname)) throw new Error('Open your Obsessions page (therealreal.com/obsessions) and click again.');
      const skip = new Set(["EDITORS' PICK", 'SOLD', 'See Similar']);
      const pics = () => {
        const seen = new Set(), list = [];
        document.querySelectorAll('a[href*="/products/"]').forEach(a => { const h = abs(a.getAttribute('href')); const im = a.querySelector('img'); if (!im || seen.has(h)) return; seen.add(h); list.push({ alt: clean(im.alt), image: imgUrl(im), url: h }); });
        return list;
      };
      const attach = items => { const pl = pics(); items.forEach(it => { const k = pl.findIndex(p => !p.used && p.alt === it.name); if (k >= 0) { pl[k].used = true; it.image = pl[k].image; it.url = pl[k].url; } }); return items; };
      const parse = () => {
        const main = document.querySelector('main') || document.body;
        const L = main.innerText.split('\n').map(clean).filter(Boolean).filter(s => !skip.has(s));
        const out = [];
        for (let i = 0; i < L.length - 2; i++) {
          if (L[i] === 'ADD TO BAG' || L[i] === 'Add to My Waitlist') {
            let price = '';
            for (let j = i + 3; j < Math.min(L.length, i + 14); j++) {
              if (L[j] === 'ADD TO BAG' || L[j] === 'Add to My Waitlist') break;
              if (/^\$[\d,]+(\.\d\d)?$/.test(L[j])) price = L[j];
            }
            out.push({ brand: L[i + 1], name: L[i + 2], title: L[i + 1] + ' ' + L[i + 2], price, sold: L[i] === 'Add to My Waitlist' });
          }
        }
        return attach(out);
      };
      const all = [];
      for (let p = 0; p < 30; p++) {
        const page = parse();
        all.push(...page);
        ui.count(all.length); ui.msg('Reading page ' + (p + 1) + '. Keep this tab open.');
        const nx = document.querySelector('[aria-label="Pagination"] [aria-label="Next page"]');
        if (!nx || nx.getAttribute('aria-disabled') === 'true') break;
        const before = page.map(x => x.title).join();
        nx.click();
        let moved = false;
        for (let k = 0; k < 25; k++) { await sleep(800); const t = parse(); if (t.length && t.map(x => x.title).join() !== before) { moved = true; break; } }
        if (!moved) break;
      }
      return all;
    },

    async poshmark() {
      if (!/\/likes/.test(location.pathname)) throw new Error('Open your Likes page (poshmark.com/likes) and click again.');
      await scrollAll(() => document.querySelectorAll('a[href*="/listing/"]').length);
      const seen = new Set(), out = [];
      document.querySelectorAll('a[href*="/listing/"]').forEach(a => {
        const url = abs(a.getAttribute('href'));
        if (seen.has(url)) return;
        let card = a; for (let i = 0; i < 6 && card && !/\$\d/.test(card.innerText || ''); i++) card = card.parentElement;
        const slug = url.split('/listing/')[1] || '';
        const img = a.querySelector('img') || (card && card.querySelector('img'));
        const alt = clean(img && img.alt);
        const title = clean(a.innerText) || alt || slug.replace(/-[0-9a-f]{24}$/, '').replace(/-/g, ' ');
        if (!title || /^(SOLD|NOT FOR SALE)$/.test(title)) {
          const t2 = (alt && !/^(SOLD|NOT FOR SALE)$/.test(alt)) ? alt : slug.replace(/-[0-9a-f]{24}$/, '').replace(/-/g, ' ');
          if (!t2) return;
          seen.add(url); out.push({ title: t2, price: card ? ((card.innerText.match(/\$[\d,]+/) || [''])[0]) : '', url, sold: true, image: cardImg(a) });
          return;
        }
        seen.add(url);
        const ct = card ? card.innerText : '';
        out.push({ title, price: (ct.match(/\$[\d,]+/) || [''])[0], url, sold: /SOLD|NOT FOR SALE/.test(ct), image: cardImg(a) });
      });
      return out;
    },

    async thredup() {
      if (!/favorites|saved/.test(location.pathname)) throw new Error('Open your Favorites page (thredup.com/saved/favorites) and click again.');
      if (/Log in or sign up to permanently save/i.test(document.body.innerText) && !document.querySelector('a[href*="/product/"]')) throw new Error('You look logged out of ThredUp. Log in, open Favorites and click again.');
      await scrollAll(() => document.querySelectorAll('a[href*="/product/"]').length);
      const seen = new Set(), out = [];
      document.querySelectorAll('a[href*="/product/"]').forEach(a => {
        const url = abs(a.getAttribute('href'));
        if (seen.has(url)) return; seen.add(url);
        let card = a; for (let i = 0; i < 6 && card && !/\$\d/.test(card.innerText || ''); i++) card = card.parentElement;
        const parts = (card ? card.innerText : a.innerText).split('\n').map(clean).filter(Boolean);
        const vp = parts.find(s => /^View Product:/.test(s));
        const title = vp ? vp.replace(/^View Product:\s*/, '') : (parts.find(s => s.length > 3 && !/^Image|Add to cart|Sold|Notify/.test(s)) || '');
        const i = vp ? parts.indexOf(vp) : -1;
        const brand = i >= 0 ? parts[i + 1] : '';
        out.push({ title, brand, price: (parts.join(' ').match(/\$[\d,]+(\.\d\d)?/) || [''])[0], url, sold: parts.includes('Sold'), image: cardImg(a) });
      });
      return out;
    },

    async ebay() {
      if (!/watchlist/.test(location.pathname)) throw new Error('Open your Watchlist (ebay.com/mye/myebay/watchlist) and click again.');
      const map = new Map();
      const grab = d => { let n = 0; d.querySelectorAll('a[href*="/itm/"]').forEach(a => {
        const id = (a.href.match(/itm\/(?:[^\/]+\/)?(\d{9,})/) || [])[1];
        const t = clean(a.innerText.replace('WATCHED ITEM REMINDER', '').replace(/New notific.*/s, ''));
        if (id && t.length > 8 && !/^(Buy It Now|Make Best Offer|See all|View relisted item)/.test(t) && !map.has(id)) {
          let card = a; for (let i = 0; i < 6 && card && !/\$\d/.test(card.innerText || ''); i++) card = card.parentElement;
          map.set(id, { title: t, price: card ? ((card.innerText.match(/\$[\d,]+(\.\d\d)?/) || [''])[0]) : '', url: 'https://www.ebay.com/itm/' + id, image: cardImg(a) });
          n++;
        } }); return n; };
      let zeros = 0;
      for (let p = 1; p <= 150; p++) {
        ui.count(map.size); ui.msg('Reading watchlist page ' + p + '. Big lists take a minute.');
        const h = await (await fetch('/mye/myebay/watchlist?page=' + p, { credentials: 'include' })).text();
        const n = grab(new DOMParser().parseFromString(h, 'text/html'));
        // past the last real page eBay trickles in one or two extra items, so stop when a page adds almost nothing
        if (n < 3) { if (++zeros >= 2) break; } else zeros = 0;
      }
      return [...map.values()];
    },

    async vestiairecollective() {
      if (!/favorites/.test(location.pathname)) throw new Error('Open your Favorites (the heart icon at the top of Vestiaire) and click again.');
      for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await sleep(250); }
      await sleep(1200); window.scrollTo(0, 0);
      const seen = new Set(), out = [];
      document.querySelectorAll('a[href*=".shtml"]').forEach(a => {
        const url = abs(a.getAttribute('href'));
        const l = clean(a.getAttribute('aria-label') || '');
        if (seen.has(url) || !l) return; seen.add(url);
        const parts = l.split(',').map(clean);
        const pr = (l.match(/Price:\s*\$([\d,\.]+)/) || l.match(/Original price:\s*\$([\d,\.]+)/) || [])[1];
        out.push({ brand: parts[0], title: parts[0] + ' ' + (parts[1] || '') + (/vintage/i.test(l) ? ' vintage' : ''), price: pr ? '$' + pr : '', url, image: cardImg(a) });
      });
      return out;
    },

    async wantlocker() {
      const cap = [];
      const of = window.fetch;
      window.fetch = async function (...a) { const r = await of.apply(this, a); try { r.clone().text().then(t => { if (/"products"/.test(t)) cap.push(t); }); } catch (e) {} return r; };
      const ox = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function () { this.addEventListener('load', () => { const t = this.responseText || ''; if (/"products"/.test(t)) cap.push(t); }); return ox.apply(this, arguments); };
      const btn = n => [...document.querySelectorAll('button')].find(b => clean(b.innerText) === n);
      if (btn('Collections') && btn('Wants')) { window.scrollTo(0, 0); btn('Collections').click(); await sleep(1800); btn('Wants').click(); await sleep(2200); }
      await scrollAll(() => document.querySelectorAll('img').length);
      const byId = new Map();
      cap.forEach(t => { try { (JSON.parse(t).data.products || []).forEach(p => byId.set(p.id, p)); } catch (e) {} });
      window.fetch = of; XMLHttpRequest.prototype.open = ox;
      const altImg = new Map(); document.querySelectorAll('img').forEach(im => { const a = clean(im.alt); if (a.length > 3 && !altImg.has(a) && imgUrl(im)) altImg.set(a, imgUrl(im)); });
      if (byId.size) {
        return [...byId.values()].map(p => ({
          image: altImg.get(clean(p.title)) || (p.mediaId && p.userId ? 'https://storage.googleapis.com/locker-images/' + p.userId + '%2F' + p.mediaId + '.webp' : ''),
          title: clean(p.title).replace(/\s*\|\s*eBay$/i, ''),
          price: p.priceAmount ? (p.priceCurrencySymbol || '$') + p.priceAmount : '',
          currency: p.priceCurrencyCode || '',
          url: p.url || p.canonicalUrl || '',
          date: p.createdAt || '',
          collectionId: p.collectionId || '',
          savedFrom: /ebay\.com/i.test(p.merchantDomain || p.url || '') ? 'ebay' : (p.merchantDomain || '')
        }));
      }
      const seen = new Set(), out = [];
      document.querySelectorAll('img').forEach(img => {
        const alt = clean(img.alt);
        if (alt.length < 4 || /payback eligible|Locker Logo|icon$|^Chat$|Invite collaborators/i.test(alt) || seen.has(alt)) return;
        let el = img, collection = '', url = '';
        for (let i = 0; i < 8 && el; i++) {
          el = el.parentElement;
          if (!el) break;
          if (!url) { const l = el.querySelector('a[href*="/products/"], a[href*="/product/"]'); if (l) url = abs(l.getAttribute('href')); }
          const c = el.querySelector('a[href*="/collections/"]'); if (c) { collection = clean(c.innerText); break; }
        }
        seen.add(alt);
        out.push({ title: alt.replace(/\s*\|\s*eBay$/i, ''), collection, url, savedFrom: /\|\s*eBay$/i.test(alt) ? 'ebay' : '', image: imgUrl(img) });
      });
      return out;
    }
  };

  // Purchase readers: run on order history pages. They read item names, prices and dates only, never addresses or payment details.
  const parseUS = t => { const m = String(t || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? m[3] + '-' + m[1].padStart(2, '0') + '-' + m[2].padStart(2, '0') : ''; };
  const parseMon = t => { const m = String(t || '').match(/([A-Z][a-z]{2})[a-z]* (\d{1,2}),? (\d{4})/); if (!m) return ''; const mo = 'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(m[1]) / 3 + 1; return mo > 0 ? m[3] + '-' + String(mo).padStart(2, '0') + '-' + m[2].padStart(2, '0') : ''; };
  const buyers = {
    ebay: {
      page: /\/mye\/myebay\/purchase/,
      async read() {
        const out = [], seen = new Set();
        for (let pg = 1; pg <= 10; pg++) {
          ui.msg('Reading eBay purchases… page ' + pg);
          const h = await (await fetch('/mye/myebay/purchase?filter=year_filter:CURRENT_YEAR&page=' + pg, { credentials: 'include' })).text();
          const d = new DOMParser().parseFromString(h, 'text/html');
          let added = 0;
          d.querySelectorAll('.m-ph-card').forEach(c => {
            const tx = clean(c.textContent);
            if (/cancel/i.test(tx) && !/delivered|shipped/i.test(tx)) return;
            const date = parseMon((tx.match(/Order date:\s*([A-Z][a-z]{2} \d{1,2}, \d{4})/) || [])[1]);
            const links = [...c.querySelectorAll('a[href*="/itm/"]')];
            const ids = [...new Set(links.map(a => (a.getAttribute('href').match(/itm\/(\d+)/) || [])[1]).filter(Boolean))];
            ids.forEach(id => {
              if (seen.has(id)) return; seen.add(id);
              const a = links.find(x => x.getAttribute('href').includes(id) && clean(x.textContent));
              let box = a, price = '';
              for (let i = 0; i < 6 && box && !price; i++) { box = box.parentElement; const m = box && clean(box.textContent).match(/US \$([\d,]+\.\d\d)/); if (m) price = '$' + m[1]; }
              out.push({ title: clean(a ? a.textContent : ''), price, date, url: 'https://www.ebay.com/itm/' + id, image: a ? cardImg(a) : '' });
              added++;
            });
          });
          if (!added) break;
        }
        return out;
      }
    },
    therealreal: {
      page: /\/account\/purchases/,
      async read() {
        ui.msg('Reading TheRealReal purchases…');
        const firstOrder = () => (document.body.innerText.match(/Order #R\d+/) || [''])[0];
        const pager = label => [...document.querySelectorAll('nav button')].find(b => b.getAttribute('aria-label') === label);
        const altCount = () => [...document.querySelectorAll('main img')].filter(im => clean(im.alt)).length;
        const settle = async () => { let last = -1; for (let i = 0; i < 24; i++) { const n = altCount(); if (n > 0 && n === last) return; last = n; await sleep(350); } };
        const waitTurn = async before => { for (let i = 0; i < 40 && firstOrder() === before; i++) await sleep(250); await settle(); };
        for (let i = 0; i < 20 && !/Order #/.test(document.body.innerText); i++) await sleep(500);
        await settle();
        for (let i = 0; i < 30; i++) { const prev = pager('Previous page'); if (!prev || prev.disabled) break; const b = firstOrder(); prev.click(); await waitTurn(b); }
        const out = [], seen = new Set();
        for (let pg = 1; pg <= 40; pg++) {
          ui.msg('Reading TheRealReal purchases… page ' + pg);
          const cards = [...document.querySelectorAll('main *')].filter(e => /Order #R\d+/.test(e.textContent) && e.querySelector('img') && ![...e.children].some(ch => /Order #R\d+/.test(ch.textContent) && ch.querySelector('img')));
          cards.forEach(c => {
            const tx = c.innerText;
            if (/Canceled|Cancelled/.test(tx)) return;
            const date = parseUS(tx), order = (tx.match(/Order #(R\d+)/) || [])[1] || '';
            const imgs = [...c.querySelectorAll('img')].filter(im => clean(im.alt));
            imgs.forEach((im, k) => { const id = order + '|' + k + '|' + clean(im.alt); if (seen.has(id)) return; seen.add(id); out.push({ title: clean(im.alt), price: '', date, image: imgUrl(im) }); });
          });
          const next = pager('Next page');
          if (!next || next.disabled) break;
          const b = firstOrder(); next.click(); await waitTurn(b);
          if (firstOrder() === b) break;
        }
        return out;
      }
    },
    poshmark: {
      page: /\/order\/purchases/,
      async read() {
        ui.msg('Reading Poshmark purchases…');
        await scrollAll(() => document.querySelectorAll('[data-test="sale-order-item"], a[href^="/order/purchases/"]').length, 25);
        const out = [], seen = new Set();
        document.querySelectorAll('a[href^="/order/purchases/"]').forEach(a => {
          const id = (a.getAttribute('href').split('/').pop() || '').slice(0, 24);
          if (seen.has(id)) return; seen.add(id);
          const card = a.closest('[data-test]') || a.parentElement;
          const tx = card ? card.innerText : a.innerText;
          if (/Cancell?ed/i.test(tx)) return;
          const t = a.querySelector('.order-item__content__title'), pr = a.querySelector('.order-item__content__price');
          const ts = /^[0-9a-f]{24}$/.test(id) ? parseInt(id.slice(0, 8), 16) * 1000 : 0;
          out.push({ title: clean(t ? t.textContent : (a.querySelector('img') || {}).alt), price: clean(pr ? pr.textContent : (tx.match(/\$[\d,.]+/) || [''])[0]), date: ts ? new Date(ts).toISOString().slice(0, 10) : '', url: abs(a.getAttribute('href')), image: cardImg(a, 3) });
        });
        return out.filter(x => x.title);
      }
    },
    thredup: {
      page: /\/my\/orders/,
      async read() {
        ui.msg('Reading ThredUp orders… pick a year at the top first if you only see recent ones.');
        await scrollAll(() => document.querySelectorAll('a[href*="/product/"]').length, 15);
        const stop = [...document.querySelectorAll('h1,h2,h3,h4,div,span')].find(e => e.children.length === 0 && /^(Most Popular|You may also like|Recommended)/i.test(clean(e.textContent)));
        const out = [], seen = new Set();
        document.querySelectorAll('a[href*="/product/"]').forEach(a => {
          if (stop && (stop.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
          const url = abs(a.getAttribute('href')); if (seen.has(url)) return; seen.add(url);
          let card = a; for (let i = 0; i < 8 && card && !/(\d{1,2}\/\d{1,2}\/\d{4})|([A-Z][a-z]{2}[a-z]* \d{1,2},? \d{4})/.test(card.innerText || ''); i++) card = card.parentElement;
          const tx = card ? card.innerText : '';
          if (/Cancell?ed/i.test(tx)) return;
          const im = a.querySelector('img');
          out.push({ title: clean((im && im.alt) || a.innerText).replace(/^View Product:\s*/i, ''), price: (clean(a.parentElement ? a.parentElement.innerText : '').match(/\$[\d,.]+/) || [''])[0], date: parseUS(tx) || parseMon(tx), url, image: cardImg(a, 3) });
        });
        return out.filter(x => x.title);
      }
    },
    vestiairecollective: {
      page: /orders-sales|my-account\/orders/,
      async read() {
        ui.msg('Reading Vestiaire orders…');
        await scrollAll(() => document.querySelectorAll('main a[href*=".shtml"], main img').length, 15);
        const out = [], seen = new Set();
        document.querySelectorAll('main a[href*=".shtml"]').forEach(a => {
          const url = abs(a.getAttribute('href')); if (seen.has(url) || /my-account/.test(url)) return; seen.add(url);
          let card = a; for (let i = 0; i < 8 && card && !/\$[\d,.]+/.test(card.innerText || ''); i++) card = card.parentElement;
          const tx = card ? card.innerText : '';
          if (/Cancell?ed|Refunded/i.test(tx)) return;
          const im = a.querySelector('img') || (card && card.querySelector('img'));
          const dm = tx.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
          out.push({ title: clean(a.getAttribute('aria-label') || a.innerText || (im && im.alt)), price: (tx.match(/\$[\d,.]+/) || [''])[0], date: parseMon(tx) || (dm ? parseUS(dm[0]) : ''), url, image: im ? imgUrl(im) : '' });
        });
        return out.filter(x => x.title);
      }
    }
  };
  const buyKey = Object.keys(buyers).find(k => host.includes(k) && buyers[k].page.test(location.pathname));
  // Locker and Vestiaire put each person's ID in their saved-items URL, so a shared link can't go straight there. Jump there instead.
  const jumpTo = (href, what) => { ui.msg('Taking you to your ' + what + '. When it loads, click the bookmark again.'); setTimeout(() => { location.href = href; }, 900); return true; };
  const needJump = () => {
    if (host.includes('wantlocker') && !/^\/users\//.test(location.pathname)) {
      const me = document.querySelector('header a[href^="/users/"], nav a[href^="/users/"]') || [...document.querySelectorAll('a[href^="/users/"]')].find(a => a.querySelector('img') && a.getBoundingClientRect().top < 120);
      if (me) return jumpTo(abs(me.getAttribute('href')), 'Locker Wants');
      ui.fail('Log in to Locker, then tap your profile photo at the top and click the bookmark again.'); return true;
    }
    if (host.includes('vestiairecollective') && !buyKey && !/favorites/.test(location.pathname)) {
      const fav = document.querySelector('a[href*="/favorites/"]');
      if (fav) return jumpTo(abs(fav.getAttribute('href')), 'Vestiaire Favorites');
      ui.fail('Log in to Vestiaire, then click the heart at the top and click the bookmark again.'); return true;
    }
    return false;
  };

  const key = Object.keys(readers).find(k => host.includes(k));
  if (key && needJump()) return;
  if (!key) {
    ui.fail('Open one of your saved lists below, then click the bookmark again on that page.');
    const L = [['TheRealReal', 'https://www.therealreal.com/obsessions'], ['eBay', 'https://www.ebay.com/mye/myebay/watchlist'], ['Poshmark', 'https://poshmark.com/likes'], ['ThredUp', 'https://www.thredup.com/saved/favorites'], ['Vestiaire', 'https://us.vestiairecollective.com/'], ['Locker', 'https://www.wantlocker.com/']];
    ui.btns.style.display = 'flex';
    L.forEach(([n, u]) => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = n; a.style.cssText = 'padding:8px 12px;background:#fff;color:#3B1478;font-weight:700;font-size:13px;text-decoration:none'; ui.btns.appendChild(a); });
    return;
  }
  ui.msg('Reading your saves on ' + ({ therealreal: 'TheRealReal', poshmark: 'Poshmark', thredup: 'ThredUp', ebay: 'eBay', wantlocker: 'Locker', vestiairecollective: 'Vestiaire' }[key] || 'this site') + '…');
  const source = { therealreal: 'TheRealReal', poshmark: 'Poshmark', thredup: 'ThredUp', ebay: 'eBay', wantlocker: 'Locker', vestiairecollective: 'Vestiaire' }[key];

  const ORDER = [['therealreal', 'TheRealReal', 'https://www.therealreal.com/obsessions'], ['ebay', 'eBay', 'https://www.ebay.com/mye/myebay/watchlist'], ['poshmark', 'Poshmark', 'https://poshmark.com/likes'], ['thredup', 'ThredUp', 'https://www.thredup.com/saved/favorites'], ['vestiairecollective', 'Vestiaire', 'https://us.vestiairecollective.com/'], ['wantlocker', 'Locker', 'https://www.wantlocker.com/']];
  const nextSite = () => { const i = ORDER.findIndex(o => o[0] === key); return ORDER[(i + 1) % ORDER.length]; };
  const kind = buyKey ? 'purchases' : 'saves';
  // Open the report now, while the click still counts, so the pop-up isn't blocked and the saves go in without another click.
  const origin = new URL(SITE).origin;
  const openPop = () => { const pw = Math.min(460, screen.availWidth - 40), ph = Math.min(880, screen.availHeight - 60), px = Math.max(0, (window.screenX || 0) + (window.outerWidth || pw) - pw - 24), py = Math.max(0, (window.screenY || 0) + 40); try { return window.open(SITE + '/report.html#incoming', 'tastereport', 'popup=yes,width=' + pw + ',height=' + ph + ',left=' + px + ',top=' + py); } catch (e) { return null; } };
  let pop = openPop();
  let items;
  try { items = buyKey ? await buyers[buyKey].read() : await readers[key](); }
  catch (e) { try { if (pop) pop.close(); } catch (err) {} ui.fail(e.message); return; }

  const data = { app: 'tastereport', version: VERSION, kind, source, syncedAt: new Date().toISOString(), count: items.length, items };
  const json = JSON.stringify(data);
  if (!items.length) { try { if (pop) pop.close(); } catch (err) {} ui.fail('No ' + (kind === 'purchases' ? 'purchases' : 'saved items') + ' showed up on this page. Make sure you’re logged in and the list has loaded, then click again.'); return; }
  ui.done(); ui.count(items.length);
  ui.msg('Adding them to your report…');
  const btns = ui.btns;
  const mk = (label, fn, primary) => { const b = document.createElement('button'); b.textContent = label; b.style.cssText = (primary ? 'flex:1 1 100%;padding:14px 12px;font-weight:800;background:#8EA4FF;color:#150B22;border:0;letter-spacing:.08em;text-transform:uppercase;' : 'flex:1;padding:9px 10px;font-weight:600;background:transparent;color:#fff;border:1px solid rgba(255,255,255,.5);') + 'border-radius:0;cursor:pointer;font-size:14px;font-family:inherit'; b.onclick = fn; btns.appendChild(b); return b; };
  let left = null, nextName = '';
  window.addEventListener('message', e => { if (e.origin === origin && e.data && e.data.type === 'tr-got' && typeof e.data.left === 'number') { left = e.data.left; nextName = String(e.data.next || '').replace(/[^A-Za-z ]/g, '').slice(0, 20); } });
  const btnCss = 'flex:1 1 100%;display:block;text-align:center;padding:14px 12px;background:#fff;color:#3B1478;font-weight:800;font-size:14px;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;font-family:inherit;border:0;border-radius:0;cursor:pointer';
  const ghostCss = 'flex:1;padding:10px 10px;font-weight:700;background:transparent;color:#fff;border:1px solid rgba(255,255,255,.55);border-radius:0;cursor:pointer;font-size:14px;font-family:inherit';
  const doneBtn = () => mk('Done for now', () => { ui.box.remove(); const sh = document.getElementById('__ww_shade'); if (sh) sh.remove(); }, false);
  const listWord = n => kind === 'purchases' ? (n === 1 ? ' purchase list' : ' purchase lists') : (n === 1 ? ' saved list' : ' saved lists');
  const waitGot = async () => { for (let i = 0; i < 10 && left === null; i++) await sleep(150); };
  const showNext = async () => {
    btns.innerHTML = ''; btns.style.display = 'flex';
    await waitGot();
    if (left === 0) {
      ui.msg(kind === 'purchases' ? 'That’s every purchase list. Your report is ready in the small window.' : 'That’s every saved list. Your report is ready in the small window.');
      const b = document.createElement('button'); b.textContent = 'See my report'; b.style.cssText = btnCss; b.onclick = () => { try { pop.focus(); } catch (e) {} }; btns.appendChild(b); doneBtn(); return;
    }
    if (left !== null && nextName && pop && !pop.closed) {
      ui.msg('Added to your report. ' + left + listWord(left) + ' to go.');
      const go = document.createElement('button'); go.textContent = 'Sync next site: ' + nextName + ' →'; go.style.cssText = btnCss;
      go.onclick = () => { ui.msg('Taking you to ' + nextName + '. When it loads, click Sync Taste Report in your bookmarks bar again.'); try { pop.postMessage({ type: 'tr-next', from: key, kind }, origin); } catch (e) {} };
      const sk = document.createElement('button'); sk.textContent = 'Skip ' + nextName; sk.style.cssText = ghostCss;
      sk.onclick = async () => { const was = nextName; left = null; try { pop.postMessage({ type: 'tr-skip', source: was, from: key, kind }, origin); } catch (e) {} await showNext(); if (left !== null) ui.msg('Skipped ' + was + '. ' + (left ? left + listWord(left) + ' to go.' : '')); };
      btns.appendChild(go); btns.appendChild(sk); doneBtn(); return;
    }
    ui.msg('Added to your report. It’s open in the small window.');
    if (kind === 'purchases') { doneBtn(); return; }
    const [, name, url] = nextSite(); const a = document.createElement('a'); a.href = url; a.textContent = 'Next site: ' + name + ' →'; a.style.cssText = btnCss; btns.appendChild(a); doneBtn();
  };
  const send = w => new Promise(res => {
    if (!w || w.closed) return res(false);
    let sent = false, iv;
    const finish = ok => { clearInterval(iv); window.removeEventListener('message', onMsg); res(ok); };
    const onMsg = e => { if (e.origin !== origin || !e.data || e.data.type !== 'tr-ready' || sent) return; sent = true; try { w.postMessage({ type: 'tr-sync', data }, origin); finish(true); } catch (err) { finish(false); } };
    window.addEventListener('message', onMsg);
    iv = setInterval(() => { if (w.closed) return finish(false); try { w.postMessage({ type: 'tr-ping' }, origin); } catch (e) {} }, 400);
    setTimeout(() => { if (!sent) finish(false); }, 15000);
  });
  const added = () => { showNext(); };
  if (await send(pop)) { added(); try { pop.focus(); } catch (e) {} }
  else {
    ui.msg('Click below to add them to your report.');
    btns.style.display = 'flex';
    mk('Open my Taste Report', async () => {
      pop = openPop();
      if (!pop) { ui.msg('Your browser blocked the pop-up. Allow pop-ups for this site, or click Copy and paste it on the Taste Report site.'); return; }
      if (await send(pop)) added(); else ui.msg('The report didn’t answer. Click Copy and paste it on the Taste Report site.');
    }, true);
    const copyBtn = mk('Copy', async () => {
      try { await navigator.clipboard.writeText(json); copyBtn.textContent = 'Copied'; }
      catch (e) { const ta = document.createElement('textarea'); ta.value = json; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); copyBtn.textContent = 'Copied'; }
    }, false);
  }
  window.__tastereport_last = data;
})();
