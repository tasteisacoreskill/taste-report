(() => {
  const YEAR = 2026;
  const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  // Sample: real saves synced Nov 2026, shown as @tasteisacoreskill
  const SAMPLE = {{json sample.json}};

  // ---------- engine: turn syncs into a profile ----------
  const BR = [["Herve Leger","herv[eé] l[eé]ger|herve ledger|herveleger"],["Ralph Lauren","ralph lauren"],["Missoni","missoni"],["Isabel Marant","isabel marant"],["Tamara Mellon","tamara mellon|tara mellon"],["Versace","versace"],["Maison Margiela","margiela"],["Ferragamo","ferragamo"],["Aquazzura","aquazzura"],["Tod's","\\btod'?s\\b|tod’s"],["St. John","st\\.? ?john"],["Emilio Pucci","pucci"],["Chanel","chanel"],["Gucci","gucci"],["Prada","prada"],["Fendi","fendi"],["Bottega Veneta","bottega|bottego"],["Louis Vuitton","louis vuitton"],["Hermès","herm[eè]s"],["Marvin Richards","marvin richard"],["Oleg Cassini","cassini"],["Evans Furs","evan'?s furs|evans fur|evan’s"],["Connie A. Lee","connie a\\.? lee"],["Cache","\\bcach[eé]\\b"],["Toga Pulla","toga"],["Nili Lotan","nili lotan"],["Golden Goose","golden goose"],["Manolo Blahnik","manolo|blahnik"],["Jimmy Choo","jimmy choo"],["Christian Louboutin","louboutin"],["Stuart Weitzman","weitzman"],["Alexander Wang","alexander wang"],["Moncler","moncler"],["Helmut Lang","helmut lang"],["Vince Camuto","vince camuto"],["Vince","\\bvince\\b"],["Valentino","valentino"],["Giuseppe Zanotti","zanotti"],["Givenchy","givenchy"],["Balenciaga","balenciaga"],["Dior","\\bdior\\b"],["Tory Burch","tory burch"],["Theory","\\btheory\\b"],["Nicole Miller","nicole miller"],["Dolce & Gabbana","dolce"],["Sandro","\\bsandro\\b"],["Armani","armani"],["Escada","escada"],["Spinelli Kilcollin","spinelli"],["Madhappy","madhappy"],["MOTHER","mother doozy|mother denim|^mother\\b"],["UGG","\\bugg\\b"],["Roberto Cavalli","cavalli"],["John Galliano","galliano"],["Ganni","ganni"],["Rag & Bone","rag ?& ?bone"],["IRO","\\biro\\b"],["Retrofête","retrof"],["Ramy Brook","ramy brook"],["Burberry","burberry"],["Celine","c[eé]line"],["Saint Laurent","saint laurent|\\bysl\\b|yves saint"],["Miu Miu","miu miu"],["Loewe","loewe"],["Max Mara","max ?mara"],["Chloé","chlo[eé]"],["Maje","\\bmaje\\b"],["Tibi","\\btibi\\b"],["Liz Claiborne","liz claiborne"],["Gap","\\bgap\\b"],["Khaite","khaite"],["Cartier","cartier"],["Coach","\\bcoach\\b"],["Juicy Couture","juicy"],["Reformation","reformation"],["Citizens of Humanity","citizens of humanity"]].map(([b, r]) => [b, new RegExp(r, 'i')]);
  const ALIAS = { 'hervé by hervé léger': 'Herve Leger', 'm missoni': 'Missoni', 'étoile isabel marant': 'Isabel Marant', 'irina shayk x tamara mellon': 'Tamara Mellon', 'gianni versace': 'Versace', 'ralph lauren collection': 'Ralph Lauren', 'giorgio armani': 'Armani', 'salvatore ferragamo': 'Ferragamo', 'see by chloé': 'Chloé', 'maison martin margiela': 'Maison Margiela', "tod's for ferrari": "Tod's", 'burberry prorsum': 'Burberry', 'burberry brit': 'Burberry', 'vince.': 'Vince', 'mother': 'MOTHER', 'yves saint laurent': 'Saint Laurent', 'iro': 'IRO' };
  const brandOf = it => { if (it.brand) { const k = it.brand.toLowerCase().trim(); if (ALIAS[k]) return ALIAS[k]; const m = BR.find(([, r]) => r.test(it.brand)); return m ? m[0] : it.brand.trim(); } const m = BR.find(([, r]) => r.test(it.title || '')); return m ? m[0] : ''; };
  // [name, counts when, unless, photo must also match]
  const AES = [
    ['Bandage dresses', /bandage|bodycon|herve/, /\b(shoes?|heels?|pumps?|boots?|sandals?|bags?|belt)\b/, /\b(dress|gown|minidress)\b/],
    ['Suede and leather boots', /(suede|leather).*\bboot|\bboot.*(suede|leather)/, /\bboot ?cut\b|\bbootleg\b/, /\b(boots?|booties?|bootie)\b/, /knee|thigh|\btall\b|\bheel(s|ed)?\b|stiletto/, /hik(e|ing)|sneakers?|trainers?|snow|\brain\b|work boots?|combat/],
    ['Silk and sequin evening tops', /(silk|sequin|beaded).*\b(top|blouse|cami|camisole|tank)\b/, /\b(dress|gown|skirt|pants|trousers|shoes?|heels?|boots?|bags?)\b/, /\b(top|blouse|cami|camisole|tank)\b/],
    ['Cashmere knits', /cashmere.*\b(sweater|cardigan|knit|pullover|turtleneck)|\b(sweater|cardigan|turtleneck).*cashmere/, /\b(scarf|coat|jacket|socks|gloves|hat|beanie)\b/, /\b(sweater|cardigan|knit|pullover|turtleneck)\b/],
    ['Fur-trimmed outerwear', /(fox|mink|rabbit|shearling|fur).*\b(coat|jacket)|\b(coat|jacket).*(fox|mink|fur)/, /\b(boots?|shoes?|bags?|hat|gloves)\b/, /\b(coat|jacket)\b/],
    ['Statement heels', /\bpumps?\b|d'?orsay|slingbacks?|\bheels?\b|\bheeled\b|stiletto/, /\b(boots?|booties?|bootie|sneakers?)\b/, /\bpumps?\b|d'?orsay|slingbacks?|\bheels?\b|\bheeled\b|stiletto/],
    ['Loafers and flats', /\bloafers?\b|\bballet flats?\b|\bballerinas?\b|\bflats\b|\bmoccasins?\b|\bmary ?janes?\b/, /\b(sandals?|sneakers?|boots?|booties?|heels?|heeled|pumps?|platforms?|flatforms?|wedges?|slides?|flip ?flops?|thongs?)\b/, /\bloafers?\b|\bballet flats?\b|\bballerinas?\b|\bflats\b|\bmoccasins?\b|\bmary ?janes?\b/],
    ['Leather pants', /leather.*\b(pants|trousers?)\b/, /\b(boots?|shoes?|bags?)\b/, /\b(pants|trousers?)\b/],
    ['Denim', /\bjeans\b|\bdenim\b/, /\b(boots?|shoes?|heels?|bags?)\b/, /\bjeans\b|\bdenim\b/],
    ['Designer bags', /\b(bags?|handbags?|purses?|clutch|tote|satchel|crossbody|hobo|baguette|pochette|minaudiere|wristlet|birkin|kelly bag|flap bag|shoulder bag)\b/, /\b(sweaters?|cardigans?|jackets?|coats?|blazers?|dress|dresses|shirts?|blouses?|skirts?|pants|jeans|vests?|knit|boots?|booties?|shoes?|heels?|pumps?|sandals?|loafers?|flats|sneakers?|scarf|belt|dust ?bags?)\b/, /\b(bags?|handbags?|purses?|clutch|tote|satchel|crossbody|hobo|baguette|pochette|minaudiere|wristlet|birkin)\b/]
  ];
  const aesOf = (t, b) => AES.filter(([n, r, no]) => (r.test(t) && !no.test(t)) || (n === 'Bandage dresses' && b === 'Herve Leger' && /\bdress/.test(t))).map(a => a[0]);
  function aesPhotos(withImg) {
    const used = new Set(), out = {};
    AES.forEach(([n, r, no, pic, prefer, avoid]) => {
      const low = x => (x.title || '').toLowerCase();
      const ok = x => !used.has(x.image) && aesOf(low(x), x.b).includes(n) && pic.test(low(x));
      // Some looks have a best kind of photo (knee-high or heeled boots, not hiking boots)
      const it = (prefer && withImg.find(x => ok(x) && prefer.test(low(x)) && !avoid.test(low(x)))) || (avoid && withImg.find(x => ok(x) && !avoid.test(low(x)))) || withImg.find(ok);
      if (it) { used.add(it.image); out[n] = it.image; }
    });
    return out;
  }
  const SHOE = /boot|pump|heel|loafer|flat|sneaker|sandal|espadrille|wedge|mule|slingback|d'orsay/i;
  const DEC = [[1965, /\b(19)?60'?s\b/i, '60s'], [1975, /\b(19)?70'?s\b/i, '70s'], [1985, /\b(19)?80'?s\b/i, '80s'], [1995, /\b(19)?90'?s\b/i, '90s'], [2003, /\by2k\b|\b2000'?s\b|\b00s\b/i, 'Y2K']];
  const BRAND_ERA = { 'Marvin Richards': 1985, 'Oleg Cassini': 1975, 'Evans Furs': 1975, 'Connie A. Lee': 1985, 'St. John': 1995, 'Escada': 1988, 'Herve Leger': 1996, 'Liz Claiborne': 1992, 'Cache': 2000, 'Juicy Couture': 2004, 'John Galliano': 2002, 'Roberto Cavalli': 2003 };
  const priceOf = s => { const n = parseFloat(String(s || '').replace(/[^0-9.]/g, '')); return isFinite(n) ? n : 0; };
  const norm = s => (s || '').toLowerCase().replace(/\|\s*ebay.*$/, '').replace(/[^a-z0-9]/g, '').slice(0, 28);

  // What kind of piece something is, for "you save X, you buy Y"
  const CATS = [['dresses', /dress|gown/], ['coats and jackets', /coat|jacket|blazer|trench|parka|bomber|cape|shearling/], ['sweaters', /sweater|cardigan|cashmere|knit|turtleneck|pullover|jumper/],
    ['shoes', SHOE], ['bags', /\bbag|tote|clutch|purse|wallet|satchel|crossbody|hobo/], ['jewelry', /\bring\b|necklace|bracelet|earring|pendant|brooch|bangle/], ['jeans and pants', /jean|pant|trouser|legging|denim/],
    ['skirts', /skirt/], ['tops', /\btop\b|blouse|shirt|\btee\b|cami|shell|tank|bodysuit/]];
  const catOf = t => { t = String(t || '').toLowerCase(); const c = CATS.find(([, r]) => r.test(t)); return c ? c[0] : ''; };
  const topCat = list => { const m = {}; list.forEach(x => { const c = catOf(x.title); if (c) m[c] = (m[c] || 0) + 1; }); const r = Object.entries(m).sort((a, b) => b[1] - a[1])[0]; return r ? { name: r[0], share: r[1] / Math.max(list.length, 1) } : null; };
  function buyStats(buySyncs, saved, savedTotal, dream, avgSave) {
    const list = [];
    buySyncs.forEach(s => s.items.forEach(it => { if (it.date && it.date.startsWith(String(YEAR))) list.push({ ...it, site: s.source, p: priceOf(it.price), b: brandOf(it) }); }));
    if (!list.length) return null;
    const pricedB = list.filter(x => x.p > 0), spent = pricedB.reduce((a, x) => a + x.p, 0);
    const months = Array(12).fill(0); list.forEach(x => months[+x.date.slice(5, 7) - 1]++);
    const mi = months.indexOf(Math.max(...months));
    const hi = pricedB.length ? [...pricedB].sort((a, b) => b.p - a.p)[0] : [...list].sort((a, b) => b.date.localeCompare(a.date))[0];
    const bBrands = {}; list.forEach(x => { if (x.b) bBrands[x.b] = (bBrands[x.b] || 0) + 1; });
    return {
      n: list.length, spent: Math.round(spent * 100) / 100, pricedN: pricedB.length,
      sites: [...new Set(list.map(x => x.site))],
      ratio: Math.round(savedTotal / list.length), dream, avgSave: Math.round(avgSave), avgBuy: pricedB.length ? Math.round(spent / pricedB.length) : 0,
      catSave: topCat(saved), catBuy: topCat(list), topBuyBrand: (Object.entries(bBrands).sort((a, b) => b[1] - a[1])[0] || [])[0] || '',
      month: list.length > 1 ? mi : -1, monthN: months[mi],
      highlight: hi ? { t: hi.title, p: hi.p, site: hi.site, date: hi.date, image: hi.image || '' } : null,
      photos: list.filter(x => x.image).slice(0, 4).map(x => x.image),
      lines: [...list].sort((a, b) => a.date.localeCompare(b.date)).map(x => [x.title, x.p, x.date, x.site]), who: 'YOU'
    };
  }
  // Extra facts, all from listing titles and prices
  const COLORS = [['black', '#151215', /\bblack|\bnoir\b|\bjet\b/], ['ivory and white', '#f3ede1', /\bwhite|ivory|cream|ecru|off-white/], ['gray', '#8c8a90', /\bgr[ae]y\b|charcoal|heather/],
    ['camel and beige', '#c9a27a', /camel|beige|\btan\b|nude|taupe|sand\b|khaki/], ['brown', '#6b4428', /brown|chocolate|cognac|espresso|mocha|chestnut/], ['red', '#a3172f', /\bred\b|burgundy|wine|oxblood|crimson|maroon/],
    ['pink', '#e78fb3', /\bpink|blush|fuchsia|rose\b|magenta/], ['purple', '#7a4fa3', /purple|lilac|lavender|plum|violet|aubergine/], ['blue', '#24427a', /\bblue|navy|cobalt|teal|turquoise/],
    ['green', '#3f6b4a', /green|olive|emerald|sage|forest|mint/], ['gold', '#c9a227', /\bgold/], ['silver', '#b9bdc4', /silver|metallic|chrome|pewter/], ['animal print', '#a0703a', /leopard|animal print|zebra|snake|python|croc|cheetah|tiger/]];
  const FABRICS = [['cashmere', /cashmere/], ['silk', /\bsilk/], ['leather', /leather/], ['suede', /suede/], ['fur and shearling', /\bfur\b|shearling|mink|fox|rabbit|sable|chinchilla|faux fur/],
    ['wool', /\bwool|merino|tweed|boucle|bouclé/], ['satin', /satin/], ['sequins', /sequin|beaded|embellish/], ['lace', /\blace\b/], ['velvet', /velvet/], ['denim', /denim|\bjeans?\b/], ['linen', /linen/]];
  const WORDS = ['vintage', 'midi', 'mini', 'maxi', 'cropped', 'oversized', 'fitted', 'pleated', 'ruched', 'wrap', 'slip', 'knee-high', 'pointed', 'strappy', 'fringe', 'quilted', 'ribbed', 'sheer', 'backless', 'halter',
    'strapless', 'high-rise', 'wide-leg', 'platform', 'kitten', 'slingback', 'mock neck', 'turtleneck', 'cable', 'trench', 'bomber', 'moto', 'bandage', 'bodycon', 'tweed', 'monogram', 'logo', 'embroidered', 'tassel', 'buckle', 'chain', 'bow', 'cowl', 'asymmetric', 'tiered', 'puff sleeve'];
  const BANDS = [['Under $50', 0, 50], ['$50 to $200', 50, 200], ['$200 to $1,000', 200, 1000], ['Over $1,000', 1000, Infinity]];
  function extras(items, priced, ranked, total, dream) {
    const count = (list, fn) => { const m = {}; items.forEach(it => { const t = (it.title || '').toLowerCase(); const k = fn(t); if (k) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
    const pal = count(items, t => (COLORS.find(([, , r]) => r.test(t)) || [])[0]);
    const colored = pal.reduce((a, x) => a + x[1], 0);
    const fab = count(items, t => (FABRICS.find(([, r]) => r.test(t)) || [])[0]);
    const words = WORDS.map(w => [w, items.filter(it => new RegExp('\\b' + w.replace('-', '[- ]?') + '\\b', 'i').test(it.title || '')).length]).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const bands = BANDS.map(([n, lo, hi]) => [n, priced.filter(x => x.p >= lo && x.p < hi).length]);
    const top = ranked[0] ? ranked[0][0] : '';
    const topPricey = priced.filter(x => x.b === top).sort((a, b) => b.p - a.p)[0];
    const shoeBrands = {}; items.forEach(x => { if (x.b && SHOE.test(x.title || '')) shoeBrands[x.b] = (shoeBrands[x.b] || 0) + 1; });
    const sb = Object.entries(shoeBrands).sort((a, b) => b[1] - a[1])[0];
    const siteTop = {}; items.forEach(x => { siteTop[x.site] = (siteTop[x.site] || 0) + 1; });
    const st = Object.entries(siteTop).sort((a, b) => b[1] - a[1])[0];
    const now = new Date(); const weeks = Math.max(1, (Math.min(now, new Date(YEAR, 11, 31)) - new Date(YEAR, 0, 1)) / 6048e5);
    const brandFacts = {};
    ranked.slice(0, 10).forEach(([b]) => {
      const its = items.filter(it => it.b === b), n = its.length; if (!n) return;
      const tally = fn => { const m = {}; its.forEach(it => { const k = fn((it.title || '').toLowerCase()); if (k) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((x, y) => y[1] - x[1])[0] || null; };
      const cat = tally(catOf), fabr = tally(t => (FABRICS.find(([, r]) => r.test(t)) || [])[0]), col = tally(t => (COLORS.find(([, , r]) => r.test(t)) || [])[0]);
      const ps = its.filter(it => it.p > 0).map(it => it.p), top = ps.length ? Math.max(...ps) : 0, nSites = new Set(its.map(it => it.site)).size;
      brandFacts[b] = { cat: cat && cat[1] >= 2 && cat[1] / n >= .5 ? cat[0] : '', fab: fabr && fabr[1] >= 2 ? fabr[0] : '', col: col && col[1] >= 2 ? col[0] : '', top, sites: nSites };
    });
    return {
      brandFacts,
      palette: colored >= 5 ? pal.slice(0, 6).map(([n, v]) => [n, v, (COLORS.find(c => c[0] === n) || [])[1]]) : [], colored,
      fabrics: fab.slice(0, 5), words, bands, pricedN: priced.length,
      receipt: [...priced].sort((a, b) => b.p - a.p).slice(0, 3).map(x => [x.title, x.p]),
      topPricey: topPricey ? [topPricey.title, topPricey.p] : null,
      gonePricey: (g => g ? [g.title, g.p, g.image || ''] : null)(priced.filter(x => x.sold).sort((a, b) => b.p - a.p)[0]),
      shoeBrand: sb && sb[1] >= 3 ? sb : null,
      topSite: st ? [st[0], Math.round(100 * st[1] / Math.max(total, 1))] : null,
      brandPics: Object.fromEntries(ranked.slice(0, 10).map(([b]) => { const it = items.find(x => x.b === b && x.image); return [b, it ? it.image : '']; }).filter(x => x[1])),
      trends: TRENDS.map(([n, src, hex, re]) => [n, src, hex, items.filter(x => re.test((x.title || '').toLowerCase())).length]),
      types: count(items, t => catOf(t)).slice(0, 5), perWeek: Math.round(total / weeks), top6: ranked.length ? Math.round(100 * ranked.slice(0, 6).reduce((a, x) => a + x[1], 0) / Math.max(total, 1)) : 0
    };
  }
  function build(syncs) {
    const buySyncs = syncs.filter(s => s.kind === 'purchases');
    syncs = syncs.filter(s => s.kind !== 'purchases');
    const order = ['eBay', 'TheRealReal', 'Vestiaire', 'Poshmark', 'ThredUp', 'Locker'];
    const items = [], seenUrl = new Map(), ebayIds = new Map(), keys = new Map();
    let dupes = 0; const sites = {};
    [...syncs].sort((a, b) => order.indexOf(a.source) - order.indexOf(b.source)).forEach(s => {
      sites[s.source] = 0;
      s.items.forEach(it => {
        if (s.source === 'Locker' && it.date && !it.date.startsWith(String(YEAR))) return;
        const id = (String(it.url || '').match(/ebay\.com\/itm\/(\d+)/) || [])[1];
        const k = norm(it.title);
        const prev = (id && ebayIds.get(id)) || (it.url && seenUrl.get(it.url)) || (s.source === 'Locker' && keys.get(k));
        if (prev) { dupes++; if (it.date && !prev.date) prev.date = it.date; return; }
        const rec = { ...it, site: s.source, b: brandOf(it), p: priceOf(it.price) };
        if (id) ebayIds.set(id, rec); if (it.url) seenUrl.set(it.url, rec); keys.set(k, rec);
        sites[s.source]++;
        items.push(rec);
      });
    });
    const inc = (o, k, v = 1) => { o[k] = (o[k] || 0) + v; };
    const brands = {}, aes = {}, decs = {}, months = Array(12).fill(0), days = {};
    const datedBy = new Set();
    let unbranded = 0, vintage = 0, shoes = 0, yearSum = 0, yearN = 0, dream = 0, sold = 0, soldOf = 0, dated = false;
    const priced = [];
    items.forEach(it => {
      const t = (it.title || '').toLowerCase();
      if (it.b) inc(brands, it.b); else unbranded++;
      if (/vintage|\bvtg\b|retro/.test(t)) vintage++;
      if (SHOE.test(t)) shoes++;
      aesOf(t, it.b).forEach(n => inc(aes, n));
      let yr = 0; for (const [y, r, label] of DEC) if (r.test(t)) { yr = y; inc(decs, label); break; }
      if (!yr && BRAND_ERA[it.b]) { yr = BRAND_ERA[it.b]; inc(decs, yr >= 2000 ? 'Y2K' : String(yr).slice(2, 3) + '0s'); }
      if (yr) { yearSum += yr; yearN++; }
      if (it.date && it.date.startsWith(String(YEAR))) { dated = true; datedBy.add(it.site); months[+it.date.slice(5, 7) - 1]++; inc(days, it.date.slice(0, 10)); }
      else if (it.firstSeen && it.firstSeen.startsWith(String(YEAR))) { dated = true; datedBy.add(it.site); months[+it.firstSeen.slice(5, 7) - 1]++; }
      if (it.currency && it.currency !== 'USD') return;
      if (it.p > 0) { dream += it.p; priced.push(it); }
      if (it.sold !== undefined) { soldOf++; if (it.sold) sold++; }
    });
    const total = items.length;
    const withImg = items.filter(x => x.image);
    const cover = [];
    const coverImg = withImg.filter(x => !/locker/i.test(x.site || '') && !/wantlocker\.com|locker-images/i.test(x.image || ''));
    Object.keys(sites).forEach(site => { const it = coverImg.find(x => x.site === site && x.b) || coverImg.find(x => x.site === site); if (it) cover.push([site, it.image]); });
    for (const it of coverImg) { if (cover.length >= 6) break; if (!cover.find(c => c[1] === it.image)) cover.push([it.site, it.image]); }
    const ranked = Object.entries(brands).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const dear = [...priced].sort((a, b) => b.p - a.p)[0];
    const steal = [...priced].filter(x => x.b && !x.sold && x.p >= 20).sort((a, b) => a.p - b.p)[0];
    const topDay = Object.entries(days).sort((a, b) => b[1] - a[1])[0] || null;
    const topShare = ranked.length ? ranked[0][1] / total : 0;
    const arch = (unbranded + vintage) / Math.max(total, 1);
    const shoeShare = shoes / Math.max(total, 1);
    const avg = priced.length ? dream / priced.length : 0;
    const scores = [
      ['The Loyalists', topShare / 0.10, Math.round(topShare * 100) + '% of everything you saved is ' + (ranked[0] ? ranked[0][0] : '') + '.'],
      ['The Archivists', arch / 0.25, Math.round(arch * 100) + '% of your saves are vintage-tagged or unlabeled finds.'],
      ['The Shoe Closet', shoeShare / 0.30, Math.round(shoeShare * 100) + '% of your saves are shoes.'],
      ['The Dreamers', avg / 600, 'Your average saved piece costs $' + Math.round(avg).toLocaleString() + '.'],
      ['The Steal Hunters', avg ? 120 / avg : 0, 'Your average saved piece costs just $' + Math.round(avg).toLocaleString() + '.'],
      ['The Scouts', (Object.values(sites).filter(Boolean).length / 5) * (ranked.length / Math.max(total, 1)) / 0.12, 'You saved from ' + Object.values(sites).filter(Boolean).length + ' sites and ' + ranked.length + ' different labels.']
    ].sort((a, b) => b[1] - a[1]);
    const role = { 'The Loyalists': 'Loyalist', 'The Archivists': 'Archivist', 'The Shoe Closet': 'Shoe Collector', 'The Dreamers': 'Dreamer', 'The Steal Hunters': 'Steal Hunter', 'The Scouts': 'Scout' };
    const bought = buyStats(buySyncs, items, total, dream, avg);
    const extra = extras(items, priced, ranked, total, dream);
    return {
      who: 'You', sample: false, bought, extra, total, sites: Object.entries(sites).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), dupes,
      months: dated ? months : null, monthsSource: [...datedBy].join(', ').replace(/, ([^,]*)$/, ' and $1'), topDay,
      brands: ranked.slice(0, 10), brandCount: ranked.length,
      dream: Math.round(dream), dreamPiece: dear ? { t: dear.title, p: dear.p, site: dear.site } : null,
      steal: steal ? { t: steal.title, p: steal.p, site: steal.site } : null,
      closetYear: yearN ? Math.round(yearSum / yearN) : null,
      decades: Object.entries(decs).sort((a, b) => b[1] - a[1]),
      aesthetics: Object.entries(aes).sort((a, b) => b[1] - a[1]).slice(0, 5),
      shoes, unbranded, vintage, gotAway: sold, gotAwayOf: soldOf,
      club: { name: scores[0][0], role: role[scores[1][0]], receipt: scores[0][2] + ' ' + scores[1][2] },
      photos: {
        cover: cover.slice(0, 6),
        top: ranked.length ? withImg.filter(x => x.b === ranked[0][0]).slice(0, 4).map(x => x.image) : [],
        steal: steal && steal.image || '', dream: dear && dear.image || '',
        gone: withImg.filter(x => x.sold).slice(0, 3).map(x => x.image),
        aes: aesPhotos(withImg),
        shoes: (withImg.find(x => SHOE.test(x.title || '')) || {}).image || ''
      }
    };
  }

  // ---------- slides ----------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"'`]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]));
  // Input validation: everything that arrives from a sync, a paste, a file, a friend code or storage goes through clean()
  const SOURCES = ['TheRealReal', 'Poshmark', 'ThredUp', 'eBay', 'Locker', 'Vestiaire'];
  const SITE_RE = /^https:\/\/([a-z0-9-]+\.)*(therealreal|poshmark|thredup|ebay|vestiairecollective|wantlocker)\.com$/;
  const MAX_ITEMS = 5000;
  const str = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
  const safeUrl = v => { try { const u = new URL(String(v)); return u.protocol === 'https:' ? u.href.slice(0, 600) : ''; } catch (e) { return ''; } };
  const safePrice = v => typeof v === 'number' && isFinite(v) && v >= 0 && v < 1e7 ? v : (typeof v === 'string' && /^[$€£]?\s?[\d.,]{1,12}$/.test(v.trim()) ? v.trim() : '');
  const safeDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v) && !isNaN(Date.parse(v)) ? v.slice(0, 30) : '';
  // When a site is synced again within 14 days, saves that weren't there last time get that sync's date.
  const GAP_DAYS = 14;
  const itemKey = it => it.url || ('t:' + String(it.title).toLowerCase());
  function stamp(o) {
    if (o.kind === 'purchases') return o;
    const prev = syncs.find(s => s.source === o.source && s.kind !== 'purchases');
    const now = o.syncedAt || new Date().toISOString();
    if (!prev) { o.items.forEach(it => { it.firstSeen = ''; }); return o; }
    const seen = new Map(prev.items.map(it => [itemKey(it), it.firstSeen || '']));
    const gap = (Date.parse(now) - Date.parse(prev.syncedAt || 0)) / 864e5;
    o.items.forEach(it => { const k = itemKey(it); it.firstSeen = seen.has(k) ? seen.get(k) : (gap >= 0 && gap <= GAP_DAYS ? now.slice(0, 10) : ''); });
    return o;
  }
  function clean(o) {
    if (!o || typeof o !== 'object' || !/^(tastereport|wishwatch)$/.test(o.app) || !Array.isArray(o.items)) return null;
    const source = SOURCES.find(x => x.toLowerCase() === String(o.source || '').toLowerCase());
    if (!source) return null;
    const items = o.items.slice(0, MAX_ITEMS).filter(it => it && typeof it === 'object').map(it => ({
      title: str(it.title, 300), brand: str(it.brand, 80), price: safePrice(it.price), currency: str(it.currency, 3).toUpperCase().replace(/[^A-Z]/g, ''),
      url: safeUrl(it.url), image: safeUrl(it.image), date: safeDate(it.date), firstSeen: safeDate(it.firstSeen), sold: it.sold === true,
      collection: str(it.collection, 120), collectionId: str(it.collectionId, 80), savedFrom: str(it.savedFrom, 20)
    })).filter(it => it.title);
    return { app: 'tastereport', version: Number(o.version) || 0, kind: o.kind === 'purchases' ? 'purchases' : 'saves', source, syncedAt: safeDate(o.syncedAt), count: items.length, items };
  }
  const img = (u, alt, cls) => (u = safeUrl(u)) ? '<img' + (cls ? ' class="' + esc(cls) + '"' : '') + ' src="' + esc(u) + '" alt="' + esc(alt || '') + '" loading="lazy" referrerpolicy="no-referrer">' : '';
  document.addEventListener('error', e => { if (e.target && e.target.tagName === 'IMG') e.target.style.visibility = 'hidden'; }, true);
  const money = n => '$' + Math.round(n).toLocaleString();
  const decName = d => d === 'Y2K' ? 'Y2K' : 'the ' + esc(d);
  let P = SAMPLE, idx = 0, slides = [];


  // Adds a quiet line of extra detail to cards, and the new slides, without crowding
  const cents = n => '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // A thermal-paper receipt: header, column labels, item lines, totals, barcode, footer
  function rcpt(o) {
    const now = new Date();
    const day = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase();
    const no = String(Math.abs([...(o.seed || 'tr')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7))).slice(0, 6).padStart(6, '0');
    const who = (o.who || 'YOU').toUpperCase();
    const photos = (o.photos || []).slice(0, 3);
    return '<div class="rx-wrap">' + photos.map((u, i) => '<div class="rx-ph rx-ph' + i + '">' + img(u, '') + '</div>').join('') +
      '<div class="rx' + (o.fit ? ' fit' : '') + (o.stain ? ' stain' : '') + '" aria-label="' + esc(o.label) + '"><div class="rx-paper">' +
      '<div class="rx-brand">TASTE<br>REPORT</div>' +
      '<div class="rx-l">' + esc(o.dept) + ' FOR ' + esc(who) + '</div><div class="rx-l">' + day + '</div>' +
      '<div class="rx-rule"></div><div class="rx-row rx-head"><span>QTY</span><span>ITEM</span><span>AMT</span></div><div class="rx-rule"></div>' +
      o.rows.map(([t, v], i) => '<div class="rx-row"><span>' + String(i + 1).padStart(2, '0') + '</span><span>' + esc(String(t).toUpperCase()) + '</span><span>' + v + '</span></div>').join('') +
      '<div class="rx-rule"></div>' + o.totals.map(([k, v]) => '<div class="rx-tot"><span>' + k + ':</span><span>' + v + '</span></div>').join('') +
      (o.compact ? '' : '<div class="rx-rule"></div><div class="rx-l">CARD #: **** **** **** ' + YEAR + '</div><div class="rx-l">AUTH CODE: ' + no + '</div><div class="rx-l">CARDHOLDER: ' + esc(who) + '</div>') +
      '<div class="rx-end">' + esc(o.note) + '<br>THANK YOU! SEE YOU SOON</div>' + (o.compact ? '' : '<div class="rx-bar" aria-hidden="true"></div>') + '</div></div></div>';
  }
  function orderReceipt(B) {
    if (!B.lines || !B.lines.length) return '';
    const d = x => new Date(x + 'T12:00:00').toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' });
    const SHOWN = B.lines.length <= 5 ? 5 : 4, extra = B.lines.length - SHOWN;
    return rcpt({ label: 'Receipt of your ' + B.lines.length + ' purchases this year', dept: 'ORDER #' + YEAR, who: B.who, seed: B.lines.map(x => x[0]).join(), fit: true, compact: true, stain: true, photos: B.photos,
      rows: B.lines.slice(0, SHOWN).map(([t, v]) => [t, v ? cents(v).replace('$', '') : '']).concat(extra > 0 ? [['AND ' + extra + ' MORE', '']] : []),
      totals: [['ITEMS', String(B.n)], ...(B.pricedN < B.n && B.spent ? [['PRICED ITEMS', String(B.pricedN)]] : []), ['TOTAL', B.spent ? cents(B.spent) : '']],
      note: '1-800-GOOD-TASTE' });
  }
  const fact = t => '<p class="fact">' + t + '</p>';
  const keyOf = name => { const up = String(name).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); const all = up.replace(/[^A-Z]/g, ''); if (all.length <= 12) return all; const parts = up.split(/[^A-Z]+/).filter(Boolean); return parts.reduce((m, w) => w.length >= m.length ? w : m, '') || all.slice(0, 12); };
  function crossword(list) {
    const words = list.map((e, r) => Array.isArray(e) ? { w: keyOf(e[0]), b: e[0], n: e[1], r, clue: '' } : { ...e, r }).filter(x => x.w && x.w.length >= 3 && x.w.length <= 13);
    const seen = new Set(); const uniq = words.filter(x => !seen.has(x.w) && seen.add(x.w));
    const grid = new Map(), K = (x, y) => x + ',' + y, placed = [];
    const put = (o, x, y, dx) => { for (let i = 0; i < o.w.length; i++) { const k = K(x + (dx ? i : 0), y + (dx ? 0 : i)); const c = grid.get(k) || { ch: o.w[i], dirs: '' }; c.dirs += dx ? 'a' : 'd'; grid.set(k, c); } placed.push({ ...o, x, y, dx }); };
    const fits = (w, x, y, dx) => {
      const dy = dx ? 0 : 1; dx = dx ? 1 : 0;
      if (grid.has(K(x - dx, y - dy)) || grid.has(K(x + dx * w.length, y + dy * w.length))) return -1;
      let cross = 0;
      for (let i = 0; i < w.length; i++) {
        const cx = x + dx * i, cy = y + dy * i, c = grid.get(K(cx, cy));
        if (c) { if (c.ch !== w[i] || c.dirs.includes(dx ? 'a' : 'd')) return -1; cross++; }
        else if (grid.has(K(cx + dy, cy + dx)) || grid.has(K(cx - dy, cy - dx))) return -1;
      }
      return cross;
    };
    const bounds = extra => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; [...grid.keys(), ...extra].forEach(k => { const [x, y] = k.split(',').map(Number); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }); return [a, b, c, d]; };
    const order = [...uniq].sort((a, b) => b.w.length - a.w.length);
    if (!order.length) return null;
    put(order[0], 0, 0, true);
    let pending = order.slice(1);
    for (let pass = 0; pass < 5 && pending.length; pass++) {
      const left = [];
      pending.forEach(o => {
        let best = null;
        grid.forEach((c, k) => {
          if (c.dirs.length > 1) return;
          const [cx, cy] = k.split(',').map(Number), across = c.dirs === 'd';
          for (let i = 0; i < o.w.length; i++) {
            if (o.w[i] !== c.ch) continue;
            const x = across ? cx - i : cx, y = across ? cy : cy - i;
            if (fits(o.w, x, y, across) < 1) continue;
            const cells = []; for (let j = 0; j < o.w.length; j++) cells.push(K(x + (across ? j : 0), y + (across ? 0 : j)));
            const [a, b, c2, d] = bounds(cells), wdt = c2 - a + 1, hgt = d - b + 1;
            if (wdt > 15 || hgt > 15) continue;
            const crosses = fits(o.w, x, y, across);
            const score = wdt * hgt + Math.abs(wdt - hgt) * 3 - crosses * 14;
            if (!best || score < best.score) best = { x, y, across, score };
          }
        });
        if (best) put(o, best.x, best.y, best.across); else left.push(o);
      });
      pending = left;
    }
    const [x0, y0, x1, y1] = bounds([]);
    const starts = placed.map(p => ({ ...p, x: p.x - x0, y: p.y - y0 })).sort((a, b) => a.y - b.y || a.x - b.x);
    const nums = new Map(); let n = 0; starts.forEach(p => { const k = K(p.x, p.y); if (!nums.has(k)) nums.set(k, ++n); p.num = nums.get(k); });
    const cells = new Map(); grid.forEach((c, k) => { const [x, y] = k.split(',').map(Number); cells.set(K(x - x0, y - y0), c.ch); });
    return { cols: x1 - x0 + 1, rows: y1 - y0 + 1, cells, nums, words: starts.sort((a, b) => a.num - b.num || (a.dx ? -1 : 1)), dropped: pending };
  }
  // A real crossword: answers come from the year, cells start blank, Reveal fills them in
  function crosswordSlide(p) {
    const X = p.extra || {}, E = [], used = new Set();
    const add = (word, clue) => { const w = String(word || '').toUpperCase().normalize('NFD').replace(/[^A-Z]/g, ''); if (w.length < 3 || w.length > 13 || used.has(w)) return; used.add(w); E.push({ w, clue }); };
    const BRAND_CLUES = {"herve leger": "The bandage dress that built an era", "jimmy choo": "London-born stilettos for every red carpet", "chanel": "Quilted bags, two Cs and a lot of tweed", "st john": "The knit suit of power lunches", "louis vuitton": "Monogram trunks turned It bags", "oleg cassini": "Jackie Kennedy’s official dressmaker", "manolo blahnik": "Carrie Bradshaw’s true love", "burberry": "Trench coats and a famous check", "ralph lauren": "Polo ponies and old money summers", "armani": "Milan’s master of the soft suit", "giorgio armani": "Milan’s master of the soft suit", "gucci": "Horsebits, double Gs and drama", "prada": "Black nylon turned luxury", "miu miu": "Prada’s little sister", "fendi": "Home of the Baguette bag", "dior": "The New Look, then the Saddle bag", "christian dior": "The New Look, then the Saddle bag", "saint laurent": "Le Smoking and a famous monogram", "yves saint laurent": "Le Smoking and a famous monogram", "ysl": "Le Smoking and a famous monogram", "celine": "Minimalism with a cult following", "bottega veneta": "Woven leather, no logo needed", "hermes": "Home of the Birkin waitlist", "valentino": "A red so famous it has his name", "versace": "Medusa heads and Miami glamour", "gianni versace": "Medusa heads and Miami glamour", "dolce gabbana": "Sicilian lace and leopard", "givenchy": "Audrey’s little black dress", "balenciaga": "Motorcycle bags and big shoulders", "alexander mcqueen": "Skull scarves and savage beauty", "vivienne westwood": "The queen of punk", "moschino": "Fashion with a sense of humor", "roberto cavalli": "Animal print royalty", "diane von furstenberg": "The wrap dress, since 1974", "calvin klein": "90s minimalism in a slip dress", "donna karan": "Seven easy pieces for New York women", "dkny": "Donna Karan’s downtown side", "marc jacobs": "Grunge’s first runway", "tom ford": "Velvet suits and Gucci’s sexiest decade", "christian louboutin": "The red sole", "stuart weitzman": "The over-the-knee boot", "salvatore ferragamo": "Vara bows and Hollywood shoes", "ferragamo": "Vara bows and Hollywood shoes", "tory burch": "Reva flats and a gold medallion", "coach": "New York leather since 1941", "kate spade": "The 90s nylon tote everyone wanted", "michael kors": "Jet set glamour", "missoni": "Zigzag knits from Italy", "emilio pucci": "Psychedelic silk prints", "pucci": "Psychedelic silk prints", "halston": "Studio 54’s favorite designer", "bob mackie": "Cher’s sequin architect", "escada": "80s power dressing", "emanuel ungaro": "Ruffles, drapes and fearless color", "ungaro": "Ruffles, drapes and fearless color", "mugler": "Sci-fi silhouettes and corsets", "thierry mugler": "Sci-fi silhouettes and corsets", "jean paul gaultier": "Cone bras and sailor stripes", "comme des garcons": "Rei Kawakubo’s avant-garde", "issey miyake": "Pleats, pleats and more pleats", "yohji yamamoto": "Black, in every shade", "maison margiela": "Tabi boots and blank white labels", "dries van noten": "Prints that look like paintings", "loewe": "Puzzle bags and Spanish leather", "chloe": "Boho with a Paddington padlock", "isabel marant": "Parisian cool and wedge sneakers", "zimmermann": "Aussie florals", "the row": "Quiet luxury before it had a name", "khaite": "New York’s new minimalism", "jacquemus": "Tiny bags from the south of France", "ganni": "Copenhagen in a big collar", "reformation": "Vintage-inspired and cool-girl approved", "levis": "The original 501", "frye": "Harness boots since 1863", "dr martens": "Air-cushioned rebellion", "ugg": "Y2K’s comfiest boot", "juicy couture": "The velour tracksuit of the 2000s", "betsey johnson": "Pink, punk and petticoats", "anna sui": "Rock and roll boho with roses", "moncler": "Puffer royalty", "max mara": "The camel coat to end all coats", "loro piana": "The softest cashmere money buys", "brunello cucinelli": "Cashmere from a tiny Italian village", "akris": "Swiss precision tailoring", "oscar de la renta": "Ballgowns for first ladies", "carolina herrera": "Crisp white shirts and evening glamour", "badgley mischka": "Red carpet beading", "marchesa": "Couture for awards season", "norma kamali": "The sleeping bag coat", "alaia": "The king of cling", "azzedine alaia": "The king of cling", "pierre cardin": "Space age mod", "courreges": "Go-go boots and space age white", "lanvin": "The oldest couture house in Paris", "proenza schouler": "The PS1 satchel", "alexander wang": "Model off-duty", "rag bone": "British tailoring meets NYC denim", "vince": "Cashmere basics for every day", "j crew": "Preppy since the catalog days", "free people": "Boho festival staple", "sezane": "Parisian wardrobe staples", "cartier": "The Love bracelet", "tiffany co": "The little blue box", "tiffany": "The little blue box", "van cleef arpels": "The four-leaf clover", "david yurman": "The cable bracelet", "bulgari": "Serpenti coils and Roman gold", "bvlgari": "Serpenti coils and Roman gold", "rolex": "The crown on your wrist", "spinelli kilcollin": "Stacked rings that link together", "marvin richards": "Shearling coats for chic winters", "lili ann": "Tailored suits from postwar San Francisco", "eileen fisher": "Easy linen layers", "theory": "Workwear that fits", "sergio rossi": "Italian heels with sculpted lines", "gianvito rossi": "The pump, perfected", "aquazzura": "Fringe sandals with tassels", "amina muaddi": "Martini glass heels", "roger vivier": "The buckle flat", "tods": "The driving loafer", "mulberry": "The Alexa satchel", "longchamp": "The Le Pliage tote", "goyard": "Hand-painted chevrons", "mcm": "Cognac monogram backpacks", "judith leiber": "Crystal clutches shaped like anything", "fiorucci": "Disco-era denim and cherubs", "bebe": "Y2K going-out tops", "guess": "90s denim ads", "nicole miller": "Novelty print silks", "ellen tracy": "Career dressing classic", "vera wang": "The wedding dress name", "jil sander": "Minimalism, made in Germany", "helmut lang": "90s minimalism with an edge", "rick owens": "Dark drapes and big boots", "acne studios": "Swedish denim and pink shopping bags", "stella mccartney": "Luxury without the leather", "paco rabanne": "Chainmail dresses", "rabanne": "Chainmail dresses", "emporio armani": "Armani’s younger side", "kenzo": "Tigers, flowers and Paris by way of Tokyo", "etro": "Paisley everything", "marni": "Prints that refuse to match", "sonia rykiel": "Striped knits from the Left Bank", "agnes b": "The snap cardigan", "a p c": "Raw denim, Paris edition", "apc": "Raw denim, Paris edition", "see by chloe": "Chloé’s little sister", "alice olivia": "Embroidered denim and party dresses", "ulla johnson": "Boho prints with a downtown edge", "self portrait": "Lace dresses for every wedding guest", "staud": "The bucket bag with the bow", "cult gaia": "The bamboo Ark bag", "nanushka": "Vegan leather from Budapest", "sandro": "Parisian tweed jackets", "maje": "Parisian minis and frills", "allsaints": "Biker jackets in buttery leather", "mackage": "Sleek leather-trimmed parkas", "canada goose": "The parka built for the Arctic", "patagonia": "Fleece for the outdoors set", "barbour": "Waxed jackets for country weekends", "aritzia": "The Super Puff", "wilfred": "Aritzia’s soft romantic side", "madewell": "Jeans and a transport tote", "everlane": "Radical transparency basics", "mother": "Denim with a sense of humor", "citizens of humanity": "Jeans with a cult fit", "frame": "Le Skinny and French cool", "paige": "Denim that fits like a glove", "7 for all mankind": "The 2000s designer jean", "true religion": "The horseshoe pocket jeans", "ed hardy": "Rhinestone tattoo tees", "abercrombie fitch": "Moose logos and mall memories", "golden goose": "Sneakers that come pre-scuffed", "veja": "French sneakers with a V", "new balance": "Dad sneakers, cool again", "nike": "Just do it", "adidas": "Three stripes since forever", "converse": "The Chuck Taylor", "vans": "Off the Wall", "birkenstock": "Cork footbeds, now high fashion", "hunter": "The rain boot of music festivals", "sam edelman": "Everyday heels and loafers", "steve madden": "The 90s platform king", "rothys": "Washable flats", "mejuri": "Everyday gold", "monica vinader": "Fine jewelry for stacking", "kendra scott": "Stone drop earrings", "pandora": "Charm bracelets", "swarovski": "Crystal everything", "polene": "Sculpted leather bags from Paris", "telfar": "The shopping bag everyone wants", "strathberry": "The bar on the bag", "mansur gavriel": "The bucket bag that started it", "rebecca minkoff": "The Mini MAC", "marc by marc jacobs": "Marc’s cheeky diffusion line", "furla": "Italian bags in candy colors", "anya hindmarch": "Bags with eyes and stickers", "jw anderson": "Chain bags and clever shapes", "simone rocha": "Pearls, tulle and bows", "molly goddard": "Tulle in every color", "toteme": "Scandi minimalism with a scarf coat", "nili lotan": "Easy New York tailoring", "ann taylor": "The office staple", "banana republic": "Safari beginnings, office today", "lauren ralph lauren": "Ralph’s easy everyday line", "brooks brothers": "Oxford shirts since 1818", "talbots": "Classic preppy separates", "vera bradley": "Quilted paisley totes", "lilly pulitzer": "Palm Beach prints", "gunne sax": "Prairie lace dresses", "laura ashley": "English florals and smocking", "lanz": "Flannel nightgowns from Salzburg", "jessica mcclintock": "Prom dresses of the 80s", "liz claiborne": "80s working woman wardrobe", "esprit": "Bold 80s color blocking", "benetton": "The colors of the world", "members only": "The 80s jacket with the strap", "sasson": "Ooh la la, 70s jeans", "gloria vanderbilt": "The first designer jean", "jordache": "Disco-era designer denim", "bonnie cashin": "Leather-trimmed coats and Coach bags", "geoffrey beene": "Sculptural American couture", "bill blass": "Uptown American glamour", "adolfo": "The knit suit for society ladies", "arnold scaasi": "Ballgowns for first ladies", "pauline trigere": "Capes and couture coats", "sant angelo": "Ethnic-inspired 70s glamour", "zandra rhodes": "Pink hair and printed chiffon", "ossie clark": "Swinging London chiffon", "biba": "London’s 60s boutique", "mary quant": "The miniskirt", "rudi gernreich": "Space-age swimwear", "stephen sprouse": "Graffiti on everything", "patrick kelly": "Buttons and bows", "todd oldham": "90s prints and cheek", "isaac mizrahi": "Colorful 90s fun", "cynthia rowley": "Flirty New York dresses", "blumarine": "Y2K roses and rhinestones", "dsquared": "Low-rise jeans with a wink", "iceberg": "Cartoons on knitwear", "krizia": "Animal motifs on knits", "romeo gigli": "Cocoon coats and draping", "gianfranco ferre": "The architect of the white shirt", "byblos": "Bright 80s Italian sportswear", "genny": "Italian luxury ready-to-wear", "laura biagiotti": "The queen of cashmere", "marina rinaldi": "Max Mara’s tailoring, all sizes", "trussardi": "The greyhound logo", "charles jourdan": "Surreal shoe ads", "maud frizon": "Cone heels from Paris", "walter steiger": "Sculptural heels", "robert clergerie": "Platform loafers from Romans", "stephane kelian": "Woven leather shoes", "rene caovilla": "Snake-coil crystal sandals", "casadei": "The blade heel", "le silla": "Sky-high Italian boots", "paris texas": "Croc-print boots everywhere", "rupert sanderson": "Elegant English heels", "charlotte olympia": "Kitty flats and island platforms", "sophia webster": "Butterfly-wing heels", "loeffler randall": "Bows on everything", "nicholas kirkwood": "Pearl-heeled pumps", "tibi": "New York’s cool-girl tailoring", "a l c": "New York wardrobe staples", "equipment": "The silk shirt", "joie": "California-cool basics", "parker": "Sequin party dresses", "retrofete": "Sequins for every party", "for love lemons": "Lace and lingerie-inspired", "realisation par": "The silk slip skirt", "rouje": "French girl in a dress", "house of cb": "Corset dresses", "rixo": "Vintage-inspired silk prints", "faithfull the brand": "Holiday dresses"};
    const FALLBACK = ['A label you keep circling back to', 'Your secret weapon label', 'A name worth knowing', 'The label that keeps showing up', 'Your quiet favorite', 'In your saves more than once'];
    const clueOf = (b, i) => { const k = String(b).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[&.-]/g, ' ').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim(); const f = (X.brandFacts || {})[b] || {};
      const mine = f.cat ? 'Your go-to for ' + f.cat : f.fab ? 'Where your ' + f.fab + ' comes from' : f.col ? 'The label behind your ' + f.col + ' pieces' : f.top >= 300 ? 'Home of a ' + money(f.top) + ' save' : f.sites >= 2 ? 'Saved on ' + f.sites + ' different sites' : '';
      return BRAND_CLUES[k] || BRAND_CLUES[k.replace(/^the /, '')] || mine || FALLBACK[i % FALLBACK.length]; };
    (p.brands || []).slice(0, 10).forEach(([b, n], i) => { const k = keyOf(b); if (used.has(k)) return; used.add(k); E.push({ w: k, clue: i === 0 ? 'Your most-saved label, ' + n + ' saves' : clueOf(b, i) }); });
    const single = s => /^[a-z]+$/i.test(String(s).trim()) ? s : '';
    (X.fabrics || []).slice(0, 3).forEach(([f, n], i) => add(single(f), ['The fabric you save the most', 'A fabric you can’t resist', 'Another fabric on repeat'][i]));
    (X.palette || []).slice(0, 3).forEach(([c, n], i) => add(String(c).split(' ')[0] === 'animal' ? '' : String(c).split(' ')[0], (i === 0 ? 'The color you saved most' : 'Color number ' + (i + 1) + ' in your saves')));
    (X.words || []).slice(0, 4).forEach(([w, n], i) => add(single(w), ['A word all over your saves', 'Your favorite listing word', 'A word you keep clicking on', 'Seen in listing after listing'][i]));
    const era = { '90s': 'NINETIES', '80s': 'EIGHTIES', '70s': 'SEVENTIES', '60s': 'SIXTIES' }[(p.decades && p.decades[0] || [])[0]];
    if (era) add(era, 'The decade your closet era lives in');
    if (p.club) add(p.club.name.replace(/^The /, ''), 'Your shopper club');
    if (p.sites && p.sites[0]) add(p.sites[0][0], 'Where you saved the most');
    if (p.aesthetics && p.aesthetics[0]) add(String(p.aesthetics[0][0]).split(' ').pop(), 'The last word of your top aesthetic');
    const xw = crossword(E); if (!xw || xw.words.length < 4) return null;
    const size = Math.max(14, Math.min(24, Math.floor(330 / Math.max(xw.cols, xw.rows))));
    let g = '';
    for (let y = 0; y < xw.rows; y++) for (let x = 0; x < xw.cols; x++) { const k = x + ',' + y, ch = xw.cells.get(k);
      g += ch ? '<div class="xw-on">' + (xw.nums.has(k) ? '<sup>' + xw.nums.get(k) + '</sup>' : '') + '<span>' + ch + '</span></div>' : '<div class="xw-off"></div>'; }
    const list = dir => xw.words.filter(w => !!w.dx === dir).map(w => '<li><b>' + w.num + '</b> ' + esc(w.clue || ('Label you saved ' + w.n + ' times')) + ' <i>(' + w.w.length + ')</i></li>').join('');
    return { bg: '#fbfaf7', fg: 'var(--ink)', cls: 'xwslide', hold: true, html: '<div class="kicker">Your year, as a crossword</div>' +
      '<div class="xw" id="xwGrid" role="img" aria-label="Crossword built from your year. Answers: ' + esc(xw.words.map(w => w.w).join(', ')) + '" style="--cell:min(' + size + 'px, calc((100vw - 56px) / ' + xw.cols + '), calc((100svh - 440px) / ' + xw.rows + '));grid-template-columns:repeat(' + xw.cols + ',var(--cell));grid-auto-rows:var(--cell);font-size:' + Math.round(size * .55) + 'px">' + g + '</div>' +
      '<div class="xw-cl"><div><div class="xw-h">Across</div><ol>' + list(true) + '</ol></div><div><div class="xw-h">Down</div><ol>' + list(false) + '</ol></div></div>' +
      '<div class="row"><button class="btn" id="xwReveal">Reveal answers</button></div>' };
  }
  // 2026's official trend colors (Pantone Color of the Year, WGSN x Coloro Color of the Year and key colors). Hex values are close matches for display.
  // 2026 trend colors: Pantone's Color of the Year plus the Pinterest Palette 2026
  const TRENDS = [
    ['Cloud Dancer', 'Pantone', '#f0eee9', /\b(white|ivory|cream|ecru|off-white|winter white|bone)\b/],
    ['Persimmon', 'Pinterest', '#FF5C34', /\b(orange|tangerine|coral|rust|burnt orange|persimmon|paprika)\b/],
    ['Wasabi', 'Pinterest', '#E9F056', /\b(chartreuse|lime|acid green|neon yellow|wasabi|citron)\b/],
    ['Plum Noir', 'Pinterest', '#351E28', /\b(plum|burgundy|oxblood|wine|aubergine|maroon|bordeaux)\b/],
    ['Jade', 'Pinterest', '#AEB8A0', /\b(jade|sage|moss|celadon|olive)\b/],
    ['Cool Blue', 'Pinterest', '#D7EFFF', /\b(light blue|powder blue|baby blue|sky blue|pale blue|ice blue|icy blue)\b/]];
  function trendBlock(p) {
    const T = (p.extra || {}).trends; if (!T) return '';
    const hits = T.filter(t => t[3] > 0); if (!hits.length) return '';
    const top = [...hits].sort((a, b) => b[3] - a[3])[0];
    return '<div class="tblock"><div class="tb-h">' + YEAR + ' trend check: on trend in <b>' + top[0] + '</b>, ' + hits.length + ' of ' + T.length + '</div><ul class="tchips">' +
      T.map(t => '<li class="' + (t[3] ? 'hit' : 'miss') + '"><i style="background:' + t[2] + '"></i>' + t[0] + '<em>' + (t[3] ? t[3] : '–') + '</em></li>').join('') + '</ul>' +
      '<p class="tb-src">Pantone named Cloud Dancer its ' + YEAR + ' Color of the Year. The rest are Pinterest’s ' + YEAR + ' Palette. Taste Report isn’t affiliated with Pantone or Pinterest.</p></div>';
  }
  // ---------- v15 share card: one drawing used for both the slide and the Story image ----------
  const THEMES = {
    ice: { name: 'Ice blue', bg: '#D7EFFF', card: '#341A5E', accent: '#A8D5BA', text: '#f7f3ea', muted: '#c9bddb', box: 'rgba(168,213,186,.16)', heart: '#E4002B', ink: '#111111' },
    royal: { name: 'Royal', bg: '#E9F056', card: '#1F45C8', accent: '#E9F056', text: '#ffffff', muted: '#c9d4f6', box: 'rgba(233,240,86,.16)', heart: '#E4002B', ink: '#111111' },
    pink: { name: 'Pink', bg: '#F7CFDF', card: '#C8102E', accent: '#F7CFDF', text: '#fff7f8', muted: '#f6c9d4', box: 'rgba(247,207,223,.18)', heart: '#E4002B', ink: '#111111' }
  };
  let THEME = 'ice'; try { const t = localStorage.getItem('tastereport.theme'); if (THEMES[t]) THEME = t; } catch (e) {}
  const SAVVY = ['', 'Loyal', 'Curious', 'Savvy', 'Very savvy', 'Super savvy', 'Savviest'];
  const cap1 = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
  function shareData(p) {
    if (p.D) return p.D;
    const X = p.extra || {};
    const types = (X.types && X.types.length) ? { h: 'Top 5 things saved', rows: X.types.slice(0, 5).map(([n, v]) => [cap1(n), v]) } : { h: 'Top 5 aesthetics', rows: (p.aesthetics || []).slice(0, 5) };
    const n = Math.min(6, (p.sites || []).length);
    return { title: (p.sample ? p.who + '’s ' : NAME ? NAME + '’s ' : '') + 'Taste Report ' + YEAR, total: p.total, brands: (p.brands || []).slice(0, 5), types, savvy: n, era: p.closetYear || '', club: p.club ? p.club.name : '', aes: p.aesthetics && p.aesthetics[0] ? p.aesthetics[0][0] : '', dream: p.dream || 0, top: p.brands && p.brands[0] ? p.brands[0][0] : '' };
  }
  async function drawShare(cv, p) {
    try { await Promise.all(['700 20px "Zilla Slab"', '800 22px "Bricolage Grotesque"', '700 14px "Archivo"', '800 12px "Archivo"', '500 13px "Archivo"'].map(f => document.fonts.load(f))); } catch (e) {}
    const T = THEMES[THEME], D = shareData(p), x = cv.getContext('2d'), k = 1080 / 405;
    cv.width = 1080; cv.height = 1920; x.setTransform(k, 0, 0, k, 0, 0);
    const font = (w, s, f) => { x.font = w + ' ' + s + 'px ' + (f || '"Archivo", sans-serif'); };
    const fitText = (t, w, s, max, f) => { t = String(t); let z = s; do { font(w, z, f); } while (x.measureText(t).width > max && --z > 7); return z; };
    const wrap = (t, max) => { const out = []; let line = ''; String(t).split(' ').forEach(wd => { const tr = line ? line + ' ' + wd : wd; if (x.measureText(tr).width > max && line) { out.push(line); line = wd; } else line = tr; }); if (line) out.push(line); return out; };
    const rr = (X0, Y0, W, H, R) => { x.beginPath(); x.moveTo(X0 + R, Y0); x.arcTo(X0 + W, Y0, X0 + W, Y0 + H, R); x.arcTo(X0 + W, Y0 + H, X0, Y0 + H, R); x.arcTo(X0, Y0 + H, X0, Y0, R); x.arcTo(X0, Y0, X0 + W, Y0, R); x.closePath(); };
    const heart = (cx, cy, s, col) => { x.save(); x.translate(cx, cy); x.scale(s / 32, s / 32); x.fillStyle = col; x.fill(new Path2D('M16 29S0 19.4 0 8.8C0 3.6 4 0 8.6 0c3.2 0 5.8 1.8 7.4 4.3C17.6 1.8 20.2 0 23.4 0 28 0 32 3.6 32 8.8 32 19.4 16 29 16 29z')); x.restore(); };
    // background: I heart [their top brand]
    x.fillStyle = T.bg; x.fillRect(0, 0, 405, 720);
    const brandUp = D.top.toUpperCase(); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    for (let r = 0; r < 10; r++) for (let c = 0; c < 3; c++) {
      const cx = 67.5 + c * 135, cy = 34 + r * 72;
      x.fillStyle = T.ink; font('700', 21, '"Zilla Slab", "American Typewriter", serif'); x.fillText('I', cx - 12, cy); heart(cx - 3, cy - 16, 19, T.heart);
      fitText(brandUp, '700', 15, 124, '"Zilla Slab", "American Typewriter", serif'); x.fillStyle = T.ink; x.fillText(brandUp, cx, cy + 18);
    }
    x.textAlign = 'left';
    // card content, measured first, then drawn
    const L = 42, CW = 321, colW = 152, c2 = L + colW + 17;
    const layout = draw => {
      let y = 0; const put = f => { if (draw) f(); };
      y += 26; put(() => { x.fillStyle = T.accent; fitText(D.title.toUpperCase(), '800', 12, CW); x.letterSpacing = '1.6px'; x.fillText(D.title.toUpperCase(), L, Y0 + y); x.letterSpacing = '0px'; });
      font('500', 13); const sub = wrap('A year in secondhand shopping, from ' + D.total.toLocaleString() + ' saved pieces', CW);
      sub.forEach(l => { y += 17; put(() => { x.fillStyle = T.text; font('500', 13); x.fillText(l, L, Y0 + y); }); });
      y += 22; const yh = y;
      put(() => { x.fillStyle = T.muted; font('800', 10); x.letterSpacing = '1.4px'; x.fillText('TOP 5 BRANDS', L, Y0 + yh); x.fillText(D.types.h.toUpperCase(), c2, Y0 + yh); x.letterSpacing = '0px'; });
      const rowsN = Math.max(D.brands.length, D.types.rows.length);
      for (let i = 0; i < rowsN; i++) {
        y += i === 0 ? 22 : 19; const yy = y;
        put(() => { [[D.brands[i], L], [D.types.rows[i], c2]].forEach(([row, X0]) => { if (!row) return; const big = i === 0;
          x.fillStyle = T.muted; font('500', big ? 14 : 13); x.textAlign = 'right'; x.fillText(String(row[1]), X0 + colW, Y0 + yy); const nw = x.measureText(String(row[1])).width; x.textAlign = 'left';
          x.fillStyle = T.text; fitText(row[0], big ? '800' : '700', big ? 16 : 13.5, colW - nw - 8, big ? '"Bricolage Grotesque", sans-serif' : undefined); x.fillText(row[0], X0, Y0 + yy); }); });
      }
      y += 14; const r1 = y; put(() => { x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(L, Y0 + r1, CW, 1); });
      y += 12; const sb = y;
      put(() => { x.fillStyle = T.box; rr(L, Y0 + sb, CW, 70, 12); x.fill();
        x.fillStyle = T.accent; font('800', 22, '"Bricolage Grotesque", sans-serif'); const lab = SAVVY[D.savvy] || 'Savvy'; x.fillText(lab, L + 12, Y0 + sb + 28); const lw = x.measureText(lab).width;
        for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(L + 12 + lw + 18 + i * 17, Y0 + sb + 20, 6.5, 0, 7); if (i < D.savvy) { x.fillStyle = T.accent; x.fill(); } else { x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 1.5; x.stroke(); } }
        x.fillStyle = T.muted; font('500', 10.5); wrap('Savvy shopper rating: shops ' + D.savvy + ' of 6 platforms. The more places you hunt, the savvier you are.', CW - 24).slice(0, 2).forEach((l, i) => x.fillText(l, L + 12, Y0 + sb + 46 + i * 13)); });
      y += 70;
      const tile = (X0, yy, h, v, hint, vs) => { x.fillStyle = T.muted; font('800', 10); x.letterSpacing = '1.4px'; x.fillText(h.toUpperCase(), X0, Y0 + yy); x.letterSpacing = '0px';
        x.fillStyle = T.text; fitText(v, '800', vs || 22, colW, '"Bricolage Grotesque", sans-serif'); x.fillText(v, X0, Y0 + yy + 25);
        if (hint) { x.fillStyle = T.muted; font('500', 10.5); x.fillText(hint, X0, Y0 + yy + 41); } };
      y += 26; const t1 = y; put(() => { tile(L, t1, 'Closet era', String(D.era), 'the average era of the saves'); tile(c2, t1, 'Shopper club', D.club, 'the shopping personality'); });
      y += 66; const t2 = y; put(() => { tile(L, t2, 'Top aesthetic', D.aes, '', 18); tile(c2, t2, 'Dream closet', money(D.dream), 'if every save were bought'); });
      y += 52; const r2 = y; put(() => { x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(L, Y0 + r2, CW, 1); });
      y += 22; const ft = y; put(() => { x.fillStyle = T.accent; font('800', 11); x.letterSpacing = '1.3px'; x.fillText('GET YOURS FREE AT __SITE_HOST__'.toUpperCase(), L, Y0 + ft); x.letterSpacing = '0px'; });
      y += 16; const wm = y; put(() => { x.fillStyle = T.muted; font('500', 8.5); x.globalAlpha = .85; x.fillText('The Taste Report, brought to you by @tasteisacoreskill', L, Y0 + wm); x.globalAlpha = 1; });
      return y + 16;
    };
    let Y0 = 0; const H = layout(false); Y0 = Math.round((720 - H) / 2);
    x.save(); x.shadowColor = 'rgba(0,0,0,.28)'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = T.card; rr(22, Y0, 361, H, 18); x.fill(); x.restore();
    layout(true);
    return cv;
  }
  async function shareBlob() { const cv = document.createElement('canvas'); await drawShare(cv, P); return await new Promise(r => cv.toBlob(r, 'image/png')); }
  function shareSlideHtml(p) {
    return '<canvas id="shareCv" class="sharecv" role="img" aria-label="Your Taste Report summary card, the same image that gets shared"></canvas>' +
      '<button class="sb main openmenu" id="menuBtn" aria-expanded="false"><b>Share or save your card</b></button><button class="sheetback" id="sheetBack" tabindex="-1" aria-label="Close menu"></button>' +
      '<div class="sheet2" role="dialog" aria-label="Share or save your card"><div class="sheethead"><b>Share or save</b><button id="sheetClose">Done</button></div><div class="themes" role="group" aria-label="Card colors">' + Object.entries(THEMES).map(([k, t]) => '<button class="th' + (k === THEME ? ' on' : '') + '" data-theme="' + k + '" aria-pressed="' + (k === THEME) + '"><i style="background:' + t.bg + '"></i><i style="background:' + t.card + '"></i>' + t.name + '</button>').join('') + '</div>' +
      (p.sample || p.cardOnly ? '' : '<p class="namerow">' + (NAME ? 'Name on your card: <b>' + esc(NAME) + '</b>' : 'No name on your card yet.') + ' <button id="editName">' + (NAME ? 'Edit name' : 'Add your name') + '</button></p>') +
      '<button class="sb main" id="storyBtn"><b>Share to your Story</b><span>Opens Instagram with this image ready to post</span></button>' +
      '<div class="sb2"><button class="sb" id="copyLink"><b>Copy link for your Story</b><span>Paste it into Instagram’s link sticker</span></button><button class="sb" id="saveImg"><b>Save image</b><span>Saves it to your photos</span></button></div>' +
      (p.sample || p.cardOnly ? '' : '<button class="sb" id="emailBtn"><b>Save a link to my report</b><span>Opens your report on any device. Anyone with this link can see your report.</span></button>') +
      '<button class="sb" id="inviteBtn"><b>Invite a friend to compare styles</b><span>Sends them a link. When they make theirs, you’ll both get a style twin score.</span></button>' +
      (p.cardOnly ? '' : '<button class="sb tophone" id="phoneBtn"><b>Send to my phone</b><span>Scan a code with your phone camera to open this card there, ready for Instagram</span></button>' +
      '<div class="qrbox" id="qrBox" hidden><canvas id="qrCv" aria-label="QR code that opens your card on your phone"></canvas><div><b>Scan with your phone camera</b><p>Your card opens on your phone, ready to share. Nothing is uploaded. The card lives inside the link itself.</p><button class="btn ghost" id="qrClose">Done</button></div></div>') +
      '<p class="msg" id="shareMsg" role="status"></p></div>';
  }
  // ---------- v15: Send to my phone. The card rides in the link after #, which browsers never send to a server ----------
  const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
  function cardCode(p) { const D = shareData(p); return b64u(JSON.stringify({ v: 1, n: NAME, y: YEAR, t: D.total, b: D.brands, h: D.types.h, r: D.types.rows, s: D.savvy, e: D.era, c: D.club, a: D.aes, d: D.dream, th: THEME })); }
  function phoneURL(p) { return 'https://__SITE_HOST__/report#card=' + cardCode(p); }
  function cardFromHash() {
    const m = String(location.hash).match(/^#card=([A-Za-z0-9_-]{10,3000})$/); if (!m) return null;
    let f; try { f = JSON.parse(unb64u(m[1])); } catch (e) { return null; }
    if (!f || f.v !== 1) return null;
    const num = (v, hi) => Math.max(0, Math.min(hi, Math.round(Number(v) || 0)));
    const rows = a => (Array.isArray(a) ? a : []).slice(0, 5).filter(Array.isArray).map(x => [str(x[0], 40), num(x[1], 1e5)]).filter(x => x[0]);
    const D = { total: num(f.t, 1e6), brands: rows(f.b), types: { h: str(f.h, 30) || 'Top 5 aesthetics', rows: rows(f.r) }, savvy: num(f.s, 6), era: num(f.e, YEAR) > 1800 ? num(f.e, YEAR) : '', club: str(f.c, 40), aes: str(f.a, 40), dream: num(f.d, 1e9) };
    D.top = D.brands[0] ? D.brands[0][0] : ''; if (!D.top) return null;
    NAME = cleanName(f.n); if (THEMES[f.th]) THEME = f.th;
    D.title = (NAME ? NAME + '’s ' : '') + 'Taste Report ' + YEAR;
    return { cardOnly: true, D, total: D.total, brands: D.brands, aesthetics: D.aes ? [[D.aes, 0]] : [], closetYear: D.era, club: { name: D.club }, dream: D.dream, sites: [] };
  }
  function drawQR(cv, text) {
    const q = qrcode(0, 'L'); q.addData(text); q.make();
    const n = q.getModuleCount(), m = 4, px = Math.max(4, Math.floor(560 / (n + 2 * m)));
    cv.width = cv.height = px * (n + 2 * m); const x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#111';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect((c + m) * px, (r + m) * px, px, px);
  }
  function paintCardOnly(p) {
    slides = [{ bg: THEMES[THEME].bg, cls: 'shareslide phonecard', hold: true, html: '<p class="phonehead">Here’s your card. Post it from your phone.</p>' + shareSlideHtml(p) + '<p class="small phonefoot"><a href="/report">Make your own Taste Report</a></p>' }];
    document.getElementById('slides').innerHTML = slides.map((x, i) => '<section class="slide ' + x.cls + '" data-i="' + i + '" style="background:' + x.bg + '">' + x.html + '</section>').join('');
    document.getElementById('bars').innerHTML = '<i><b></b></i>';
    wire(); show(0);
  }
  function wireShare() {
    wireMatch(); wireEmail();
    const cv = document.getElementById('shareCv'); if (!cv) return;
    drawShare(cv, P);
    const sl = cv.closest('.slide');
    document.querySelectorAll('.themes .th').forEach(b => b.onclick = e => {
      e.stopPropagation(); THEME = b.dataset.theme; try { localStorage.setItem('tastereport.theme', THEME); } catch (err) {}
      document.querySelectorAll('.themes .th').forEach(o => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b); });
      if (sl) sl.style.background = THEMES[THEME].bg; drawShare(cv, P);
      const qc = document.getElementById('qrCv'); if (qc && !document.getElementById('qrBox').hidden) drawQR(qc, phoneURL(P));
    });
    const en = document.getElementById('editName');
    if (en) en.onclick = e => {
      e.stopPropagation();
      const g = document.getElementById('nameGate'), gi = document.getElementById('gateName'); if (!g || !gi) return;
      g.hidden = false; clearTimeout(timer); gi.value = NAME; setTimeout(() => gi.focus(), 50);
      const done = keep => { if (keep) { NAME = cleanName(gi.value); try { localStorage.setItem('tastereport.name', NAME); localStorage.setItem('tastereport.nameAsked', '1'); } catch (err) {} }
        g.hidden = true; const last = slides.length - 1; render(P); show(last); };
      document.getElementById('gateGo').onclick = ev => { ev.stopPropagation(); done(true); };
      document.getElementById('gateSkip').onclick = ev => { ev.stopPropagation(); done(false); };
      gi.onkeydown = ev => { if (ev.key === 'Enter') done(true); };
    };
    const inv = document.getElementById('inviteBtn');
    if (inv) inv.onclick = async e => {
      e.stopPropagation();
      const t = 'It’s Wrapped, but for secondhand shopping. Make your free Taste Report and see how our closets match: ' + matchLink(P);
      if (navigator.share) { try { await navigator.share({ text: t }); setMsg('shareMsg', 'Invite sent. When they make theirs, they’ll see your match and can send it back.'); return; } catch (err) { if (err && err.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(t); setMsg('shareMsg', 'Invite copied. Paste it in a text to your friend.'); } catch (err) { setMsg('shareMsg', 'Copy was blocked by the browser.'); }
    };
    const pb = document.getElementById('phoneBtn'), box = document.getElementById('qrBox');
    if (pb && box) {
      pb.onclick = e => { e.stopPropagation(); box.hidden = false; drawQR(document.getElementById('qrCv'), phoneURL(P)); };
      document.getElementById('qrClose').onclick = e => { e.stopPropagation(); box.hidden = true; };
    }
  }
  // ---------- v15: building animation while saves arrive ----------
  let bTimer = null;
  function building(mode, src, n, kind) {
    const b = document.getElementById('building'); if (!b) return;
    clearTimeout(bTimer); b.hidden = false; b.classList.remove('done');
    const h = b.querySelector('.b-h'), ul = b.querySelector('.b-steps'), sub = b.querySelector('.b-sub');
    if (mode === 'wait') {
      h.textContent = 'Reading your saves'; sub.textContent = 'They land here on their own in a moment. Big lists take a minute.'; ul.innerHTML = '';
      bTimer = setTimeout(() => { h.textContent = 'Still waiting'; sub.textContent = 'Check the other window. If the sync box says Open my Taste Report, click it.'; b.classList.add('done'); b.querySelector('.b-close').hidden = false; }, 120000);
      return;
    }
    const steps = kind === 'purchases' ? ['Adding ' + n + ' purchases from ' + src, 'Totting up what you spent', 'Comparing what you saved vs bought', 'Printing your receipt']
      : ['Reading ' + n + ' saves from ' + src, 'Counting your brands', 'Dating your closet era', 'Picking your shopper club', 'Setting up your share card'];
    h.textContent = 'Building your Taste Report'; sub.textContent = ''; b.querySelector('.b-close').hidden = true;
    ul.innerHTML = steps.map((t, i) => '<li style="animation-delay:' + (RM ? 0 : i * 420) + 'ms">' + esc(t) + '</li>').join('');
    bTimer = setTimeout(() => { b.classList.add('done'); setTimeout(() => b.classList.add('fade'), 250); setTimeout(() => { b.hidden = true; b.classList.remove('fade'); }, 650); }, RM ? 900 : steps.length * 420 + 900);
  }
  // ---------- v23: Closet match. A friend's summary rides in a link (#match=), never on a server ----------
  const MATCH_NAMES = [[90, 'Closet clones'], [70, 'Style twins'], [50, 'Borrow-worthy'], [30, 'Opposites attract'], [0, 'Never sharing a closet']];
  const CLUB_SHORT = { 'The Loyalists': 'Loyalist', 'The Archivists': 'Archivist', 'The Shoe Closet': 'Shoe Collector', 'The Dreamers': 'Dreamer', 'The Steal Hunters': 'Steal Hunter', 'The Scouts': 'Scout' };
  const b64uM = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  // Version 2 links are plain text, about 40% shorter than version 1 (base64 JSON), which still opens.
  // 2~name~closet year~club~total~looks~brand-count.brand-count  Club and looks are numbers when they're on our lists.
  // Only letters, digits, - . _ ~ and %, so texting apps keep the whole link clickable.
  const enc2 = s => encodeURIComponent(String(s)).replace(/[!'()*~_.-]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()).replace(/%20/g, '_');
  const dec2 = s => decodeURIComponent(String(s).replace(/_/g, ' '));
  const idxOr = (list, n) => { const i = list.findIndex(x => x[0] === n); return i >= 0 ? String(i) : enc2(n); };
  const fromIdx = (list, v) => /^\d+$/.test(v) ? ((list[+v] || [])[0] || '') : dec2(v);
  function matchCode(p) {
    return ['2', enc2(NAME), p.closetYear || 0, idxOr(CLUBS, p.club ? p.club.name : ''), p.total || 0,
      (p.aesthetics || []).slice(0, 5).map(x => idxOr(AES, x[0])).join('.'), (p.brands || []).slice(0, 10).map(([n, c]) => enc2(n) + '-' + (c || 0)).join('.')].join('~');
  }
  function matchFields(raw) {
    if (raw.startsWith('2~')) {
      const f = raw.split('~'); if (f.length !== 7) return null;
      return { v: 1, n: dec2(f[1]), y: f[2], c: fromIdx(CLUBS, f[3]), t: f[4], a: f[5] ? f[5].split('.').map(x => fromIdx(AES, x)) : [], b: f[6] ? f[6].split('.').map(x => { const i = x.lastIndexOf('-'); return [dec2(x.slice(0, i)), x.slice(i + 1)]; }) : [] };
    }
    return JSON.parse(decodeURIComponent(escape(atob(raw.replace(/-/g, '+').replace(/_/g, '/')))));
  }
  function matchLink(p) { return 'https://__SITE_HOST__/#match=' + matchCode(p); }
  function readMatch(raw) {
    raw = String(raw || ''); if (!/^[A-Za-z0-9_.~%-]{10,3000}$/.test(raw)) return null;
    let f; try { f = matchFields(raw); } catch (e) { return null; }
    if (!f || f.v !== 1 || !Array.isArray(f.b)) return null;
    const y = Number(f.y);
    const b = f.b.slice(0, 10).filter(Array.isArray).map(x => [str(x[0], 60), Math.max(0, Math.min(1e5, Math.round(Number(x[1]) || 0)))]).filter(x => x[0]);
    if (!b.length) return null;
    return { n: cleanName(f.n), b, a: (Array.isArray(f.a) ? f.a : []).slice(0, 5).map(x => str(x, 60)).filter(Boolean), y: y > 1800 && y <= YEAR ? y : 0, c: str(f.c, 40), t: Math.max(0, Math.min(1e6, Number(f.t) || 0)) };
  }
  function storedMatch() {
    let raw = ''; const h = String(location.hash).match(/^#match=([A-Za-z0-9_.~%-]{10,3000})$/);
    if (h && readMatch(h[1])) { raw = h[1]; try { localStorage.setItem('tastereport.match', raw); } catch (e) {} try { history.replaceState(null, '', location.pathname); } catch (e) {} }
    if (!raw) { try { raw = localStorage.getItem('tastereport.match') || ''; } catch (e) {} }
    return readMatch(raw);
  }
  function matchOf(p, f) {
    const key = s => String(s).toLowerCase();
    const mine = new Map(p.brands.slice(0, 10).map(b => [key(b[0]), b])), theirs = new Map(f.b.map(b => [key(b[0]), b]));
    const both = [...mine.keys()].filter(k => theirs.has(k)).sort((a, b) => (theirs.get(b)[1] + mine.get(b)[1]) - (theirs.get(a)[1] + mine.get(a)[1]));
    const myA = (p.aesthetics || []).map(x => x[0]); const aBoth = myA.filter(a => f.a.includes(a));
    const era = f.y && p.closetYear ? Math.max(0, 1 - Math.abs(f.y - p.closetYear) / 30) : 0;
    const score = Math.min(100, Math.round(100 * (Math.min(both.length, 10) / 10 * 0.6 + Math.min(aBoth.length, 5) / 5 * 0.3 + era * 0.1)));
    const label = MATCH_NAMES.find(([lo]) => score >= lo)[1];
    return { score, label, name: f.n || 'your friend', both: both.map(k => mine.get(k)[0]), onlyMe: [...mine.keys()].filter(k => !theirs.has(k)).map(k => mine.get(k)[0]), onlyThem: [...theirs.keys()].filter(k => !mine.has(k)).map(k => theirs.get(k)[0]),
      fight: both[0] ? mine.get(both[0])[0] : '', eras: [p.closetYear, f.y], clubs: [CLUB_SHORT[p.club && p.club.name] || '', CLUB_SHORT[f.c] || ''], look: aBoth[0] || '' };
  }
  let MATCH = null;
  function matchSlide(p, f) {
    const M = MATCH = matchOf(p, f), list = a => a.slice(0, 4).map(esc).join('<br>') || '<i>none</i>';
    const tile = (k, v, pink) => '<div class="mt' + (pink ? ' pink' : '') + '"><div class="k">' + k + '</div><b>' + esc(v || 'Not yet') + '</b></div>';
    return { bg: '#D7EFFF', cls: 'matchslide', hold: true, html: '<div class="mcard"><div class="kicker">Your closet match</div><div class="mwho">You + ' + esc(M.name) + '</div>' +
      '<div class="mscore"><span class="big">' + M.score + '%</span><span class="mlabel">' + esc(M.label) + '</span></div><div class="msub">style twin score</div>' +
      '<div class="venn" role="img" aria-label="Brands you share and brands only one of you saves"><i class="c1"></i><i class="c2"></i><div class="v1">' + list(M.onlyMe) + '</div><div class="v2">' + list(M.both) + '</div><div class="v3">' + list(M.onlyThem) + '</div><span class="l1">You</span><span class="l2">Both</span><span class="l3">' + esc(M.name) + '</span></div>' +
      '<div class="mtiles">' + tile('You’d fight over', M.fight, true) + tile('Closet eras', (M.eras[0] || '?') + ' vs ' + (M.eras[1] || '?')) + tile('Clubs', M.clubs.filter(Boolean).join(' + ')) + tile('Shared look', M.look) + '</div></div>' +
      '<div class="mbtns"><button class="sb main" id="matchStory"><b>Share our match to your Story</b><span>Makes an image of your match</span></button><button class="sb" id="matchBack"><b>Send our match back to ' + esc(M.name) + '</b><span>So they can see it too</span></button></div><p class="msg" id="matchMsg" role="status"></p><p class="mclear"><button id="matchClear">Remove this match</button></p>' };
  }
  async function drawMatch(cv, M) {
    try { await Promise.all(['700 20px "Zilla Slab"', '800 22px "Bricolage Grotesque"', '800 12px "Archivo"', '700 14px "Archivo"'].map(f => document.fonts.load(f))); } catch (e) {}
    const x = cv.getContext('2d'), k = 1080 / 405; cv.width = 1080; cv.height = 1920; x.setTransform(k, 0, 0, k, 0, 0);
    const font = (w, s, f) => { x.font = w + ' ' + s + 'px ' + (f || '"Archivo", sans-serif'); };
    const fit = (t, w, s, max, f) => { let z = s; do { font(w, z, f); } while (x.measureText(String(t)).width > max && --z > 7); };
    const heart = (cx, cy, s) => { x.save(); x.translate(cx, cy); x.scale(s / 32, s / 32); x.fillStyle = '#E4002B'; x.fill(new Path2D('M16 29S0 19.4 0 8.8C0 3.6 4 0 8.6 0c3.2 0 5.8 1.8 7.4 4.3C17.6 1.8 20.2 0 23.4 0 28 0 32 3.6 32 8.8 32 19.4 16 29 16 29z')); x.restore(); };
    const rr = (X, Y, W, H, R) => { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); };
    x.fillStyle = '#F7CFDF'; x.fillRect(0, 0, 405, 720);
    const word = String(M.fight || (P.brands[0] || [''])[0]).toUpperCase(); x.textAlign = 'center';
    for (let r = 0; r < 10; r++) for (let c = 0; c < 3; c++) { const cx = 67.5 + c * 135, cy = 34 + r * 72; x.fillStyle = '#111'; font('700', 21, '"Zilla Slab", serif'); x.fillText('I', cx - 12, cy); heart(cx - 3, cy - 16, 19); fit(word, '700', 15, 124, '"Zilla Slab", serif'); x.fillText(word, cx, cy + 18); }
    x.textAlign = 'left'; const L = 42, W = 321, Y0 = 170, H = 380;
    x.save(); x.shadowColor = 'rgba(0,0,0,.28)'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = '#C8102E'; rr(22, Y0, 361, H, 18); x.fill(); x.restore();
    let y = Y0 + 34; x.fillStyle = '#F7CFDF'; fit(((NAME || 'Me') + ' × ' + M.name).toUpperCase(), '800', 12, W); x.letterSpacing = '1.6px'; x.fillText(((NAME || 'Me') + ' × ' + M.name).toUpperCase(), L, y); x.letterSpacing = '0px';
    y += 70; x.fillStyle = '#fff7f8'; font('800', 72, '"Bricolage Grotesque", sans-serif'); x.fillText(M.score + '%', L - 3, y);
    y += 30; font('800', 24, '"Bricolage Grotesque", sans-serif'); x.fillText(M.label.toLowerCase(), L, y);
    y += 20; x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(L, y, W, 1);
    y += 24; x.fillStyle = '#F7CFDF'; font('800', 10); x.letterSpacing = '1.4px'; x.fillText('BRANDS WE BOTH LOVE', L, y); x.letterSpacing = '0px';
    y += 20; x.fillStyle = '#fff7f8'; const both = M.both.slice(0, 4).join(' · ') || 'None yet. Opposites attract.'; fit(both, '700', 14, W); x.fillText(both, L, y);
    y += 34; [['WE’D FIGHT OVER', M.fight || 'Nothing'], ['CLOSET ERAS', (M.eras[0] || '?') + ' vs ' + (M.eras[1] || '?')]].forEach(([h, v], i) => { const X = L + i * 165; x.fillStyle = '#F7CFDF'; font('800', 10); x.letterSpacing = '1.4px'; x.fillText(h, X, y); x.letterSpacing = '0px'; x.fillStyle = '#fff7f8'; fit(v, '800', 16, 150); x.fillText(v, X, y + 20); });
    y += 52; x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(L, y, W, 1);
    y += 24; x.fillStyle = '#F7CFDF'; font('800', 11); x.letterSpacing = '1.3px'; x.fillText('COMPARE YOURS AT __SITE_HOST__'.toUpperCase(), L, y); x.letterSpacing = '0px';
    y += 18; x.fillStyle = 'rgba(255,247,248,.8)'; font('500', 8.5); x.fillText('The Taste Report, brought to you by @tasteisacoreskill', L, y);
    return cv;
  }
  function wireMatch() {
    const st = document.getElementById('matchStory'); if (!st || !MATCH) return;
    const FILE = 'taste-report-match.png';
    st.onclick = async e => {
      e.stopPropagation(); setMsg('matchMsg', 'Making your match image…');
      const cv = document.createElement('canvas'); await drawMatch(cv, MATCH); const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
      const file = new File([blob], FILE, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); setMsg('matchMsg', 'Pick Instagram, then Story.'); return; } catch (err) { if (err && err.name === 'AbortError') { setMsg('matchMsg', ''); return; } } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = FILE; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      setMsg('matchMsg', 'Image saved. Add it to your Story from your photos.');
    };
    document.getElementById('matchBack').onclick = async e => {
      e.stopPropagation(); const t = 'Our closets, compared. Here’s our Taste Report match: ' + matchLink(P);
      if (navigator.share) { try { await navigator.share({ text: t }); setMsg('matchMsg', 'Sent.'); return; } catch (err) { if (err && err.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(t); setMsg('matchMsg', 'Link copied. Paste it in a text to ' + MATCH.name + '.'); } catch (err) { setMsg('matchMsg', 'Copy was blocked by the browser.'); }
    };
    document.getElementById('matchClear').onclick = e => { e.stopPropagation(); try { localStorage.removeItem('tastereport.match'); } catch (err) {} MATCH = null; render(P); show(slides.length - 1); };
  }
  // ---------- v24: email my report to myself. The whole report rides in the link after #r=, never on a server ----------
  const IMG_HOSTS = /^https:\/\/([a-z0-9-]+\.)*(ebayimg\.com|ebay\.com|ebaystatic\.com|cloudfront\.net|thredup\.com|vestiairecollective\.com|googleapis\.com|googleusercontent\.com|wantlocker\.com|therealreal\.com|poshmark\.com|1stdibs\.com|shopify\.com|shopifycdn\.com)(\/|$)/i;
  function scrub(x, d) {
    if (d > 7) return null;
    if (typeof x === 'number') return Number.isFinite(x) ? Math.max(-1e9, Math.min(1e9, x)) : 0;
    if (typeof x === 'boolean' || x === null) return x;
    if (typeof x === 'string') {
      if (/^[a-z][a-z0-9+.-]*:/i.test(x)) return IMG_HOSTS.test(x) && !/["'<>\s`]/.test(x) ? x.slice(0, 500) : '';
      return x.replace(/[<>"`\u0000-\u001f\u007f]/g, '').slice(0, 300);
    }
    if (Array.isArray(x)) return x.slice(0, 80).map(y => scrub(y, d + 1));
    if (typeof x === 'object') { const o = {}; Object.keys(x).slice(0, 80).forEach(k => { if (/^[\w .,&'\-À-ɏ]{1,60}$/.test(k) && !/^(__proto__|constructor|prototype)$/.test(k)) o[k] = scrub(x[k], d + 1); }); return o; }
    return null;
  }
  // What goes into a saved report link: the report only. No account IDs, item links or tracking.
  // Locker photo addresses carry the person's Locker account ID, so they're dropped.
  const PRIVATE_URL = /^https:\/\/(storage\.googleapis\.com\/locker-images\/|([a-z0-9-]+\.)*wantlocker\.com\/)|\/users?\//i;
  function shareSafe(x) {
    if (typeof x === 'string') return /^[a-z][a-z0-9+.-]*:/i.test(x) ? (PRIVATE_URL.test(x) ? '' : x.split(/[?#]/)[0]) : x;
    if (Array.isArray(x)) return x.map(shareSafe);
    if (x && typeof x === 'object') { const o = {}; Object.keys(x).forEach(k => { if (!/^(u|url|href|link|who|userId|user|username)$/i.test(k)) o[k] = shareSafe(x[k]); }); return o; }
    return x;
  }
  async function packReport(p) {
    const json = JSON.stringify({ v: 1, n: NAME, p: shareSafe(p) });
    const buf = new Uint8Array(await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
    let s = ''; for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function unpackReport(raw) {
    if (!/^[A-Za-z0-9_-]{20,20000}$/.test(raw)) return null;
    try {
      const bin = atob(raw.replace(/-/g, '+').replace(/_/g, '/')), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(); let txt = '', dec = new TextDecoder();
      for (;;) { const { done, value } = await reader.read(); if (done) break; txt += dec.decode(value, { stream: true }); if (txt.length > 300000) return null; }
      const f = JSON.parse(txt); if (!f || f.v !== 1 || !f.p || typeof f.p !== 'object') return null;
      const p = scrub(f.p, 0); if (!Array.isArray(p.brands) || !p.brands.length || typeof p.total !== 'number') return null;
      p.sample = false; p.cardOnly = false; p.restored = true; p.who = 'You';
      return { p, n: cleanName(f.n) };
    } catch (e) { return null; }
  }
  function hasSavedReport() { try { return !!localStorage.getItem('tastereport.saved.v1'); } catch (e) { return false; } }
  async function restoreReport() {
    let raw = ''; const h = String(location.hash).match(/^#r=([A-Za-z0-9_-]+)$/);
    if (h) { raw = h[1]; try { history.replaceState(null, '', location.pathname); } catch (e) {} }
    else { try { raw = localStorage.getItem('tastereport.saved.v1') || ''; } catch (e) {} }
    const r = await unpackReport(raw); if (!r) return null;
    try { localStorage.setItem('tastereport.saved.v1', raw); } catch (e) {}
    if (r.n && !NAME) { NAME = r.n; try { localStorage.setItem('tastereport.name', NAME); localStorage.setItem('tastereport.nameAsked', '1'); } catch (e) {} }
    return r.p;
  }
  async function reportLink(p) { return 'https://__SITE_HOST__/report#r=' + await packReport(p); }
  function wireEmail() {
    const eb = document.getElementById('emailBtn'); if (!eb) return;
    eb.onclick = async e => {
      e.stopPropagation();
      const link = await reportLink(P);
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: 'My Taste Report ' + YEAR, text: 'My Taste Report. Open this link to see it again.', url: link }); setMsg('shareMsg', 'Saved. Open that link anytime to see your report. Anyone with the link can see it too.'); return; } catch (err) { if (err && err.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(link); setMsg('shareMsg', 'Link copied. Paste it into a note or message to yourself. Anyone with the link can see your report.'); } catch (err) { setMsg('shareMsg', 'Copy was blocked by the browser.'); }
    };
  }
  // Optional name for the summary card and Story image. Stays in this browser.
  const cleanName = v => String(v || '').replace(/[\u0000-\u001f<>"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
  let NAME = ''; try { NAME = cleanName(localStorage.getItem('tastereport.name')); } catch (e) {}
  const cardTitle = () => (NAME ? NAME + '’s ' : '') + 'Taste Report ' + YEAR;
  const siteList = p => { const n = (p.sites || []).map(x => x[0]); return n.length > 3 ? n.slice(0, 3).join(', ') + ' and ' + (n.length - 3) + ' more' : n.join(', ').replace(/, ([^,]*)$/, ' and $1'); };
{{include vendor/qr.js}}
  // ---------- shopper clubs and closet eras ----------
  const CLUBS = [['The Loyalists', '#A3122B', 'One label has your whole heart. You know what you like and you keep going back.', 'Loyalist'],
    ['The Archivists', '#1D2BD6', 'You shop like a curator. You find the piece nobody else saw.', 'Archivist'],
    ['The Shoe Closet', '#7A1E5C', 'Outfits come and go. Shoes are forever, and your saves prove it.', 'Shoe Collector'],
    ['The Dreamers', '#5B3FB8', 'Your watchlist is a vision board for the life you’re building.', 'Dreamer'],
    ['The Steal Hunters', '#13603F', 'Full price? Never heard of it. You find the good stuff for less.', 'Steal Hunter'],
    ['The Scouts', '#0E6470', 'Every site, every label. You’re always first to find it.', 'Scout']];
  const YOU_LINE = { 'The Loyalists': 'That’s you. One label, total devotion.', 'The Archivists': 'That’s you. The rare piece, found first.', 'The Shoe Closet': 'That’s you. The shoes come first, the outfit second.', 'The Dreamers': 'That’s you. Saving now for the life you’re building.', 'The Steal Hunters': 'That’s you. Nobody finds it cheaper.', 'The Scouts': 'That’s you. Everywhere, always first.' };
  const DEC_ORDER = ['40s', '50s', '60s', '70s', '80s', '90s', 'Y2K', '2010s'];
  const decOfYear = y => y < 1950 ? '40s' : y < 1960 ? '50s' : y < 1970 ? '60s' : y < 1980 ? '70s' : y < 1990 ? '80s' : y < 2000 ? '90s' : y < 2010 ? 'Y2K' : '2010s';
  const cap = t => String(t).charAt(0).toUpperCase() + String(t).slice(1);

  // ---------- v33: anonymous counts (which slides get seen, saved and shared). Never sends saves, brands or names ----------
  const STAT_URL = '__STAT_URL__', statSent = new Set();
  function track(ev, slide, once) {
    try {
      if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(STAT_URL) || !navigator.sendBeacon) return;
      const k = ev + '|' + (slide || ''); if (once && statSent.has(k)) return; statSent.add(k);
      navigator.sendBeacon(STAT_URL, new URLSearchParams({ stat: ev, slide: slide || '' }));
    } catch (e) {}
  }
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest ? e.target.closest('#storyBtn,#saveImg,#copyLink,#inviteBtn,#emailBtn') : null; if (!b) return;
    track({ storyBtn: 'story', saveImg: 'saveimg', copyLink: 'link', inviteBtn: 'invite', emailBtn: 'savelink' }[b.id], 'share');
  }, true);

  // ---------- the deck ----------
  // The report is the slides below, in this order. Each slide function returns a slide, or null
  // when the report has nothing to show there. A slide is { id, bg, fg, cls, html } plus flags:
  // hold (don't advance on its own), receipt (paper texture), inkBars (dark progress bars on a
  // light slide) and race (animate the bar chart). id names the slide in the masthead and in the
  // anonymous view counts.
  const SLIDE_NAMES = { dream: 'The Dream Closet', crossword: 'Your Year as a Crossword', race: 'The Brand Race', trend: 'Trend Check', gotaway: 'The Ones That Got Away', era: 'Your Closet Era', aesthetics: 'Your Top Aesthetics', palette: 'Your Palette', vocab: 'Your Style Vocabulary', highs: 'Highs and Lows', bought: 'What You Actually Bought', club: 'Your Shopper Club', share: 'Your Taste Report', match: 'Your Closet Match' };
  // Background, text color and classes for the slides that don't have their own magazine layout.
  const LOOKS = {
    cherry: ['#C8102E', 'var(--paper)', 'dark c-cherry'], plumnoir: ['#341A5E', 'var(--paper)', 'dark c-plumnoir'], royal: ['#1F45C8', 'var(--paper)', 'dark c-royal'],
    coolblue: ['#D7EFFF', '#341A5E', 'light c-coolblue'], jade: ['#A8D5BA', '#341A5E', 'light c-jade'], pink: ['#F7CFDF', '#341A5E', 'light c-pink'] };
  const slide = (id, look, html, more) => { const [bg, fg, cls] = LOOKS[look]; return { id, bg, fg, html, ...more, cls: ((more && more.cls ? more.cls + ' ' : '') + cls) }; };
  const sidOf = x => (x && x.id) || 'other';

  function coverSlide(p) {
    const tag = p.sample ? '<span class="tag">Sample: ' + esc(p.who) + '</span>' : '';
    const ph = p.photos || {};
    // Up to six cover photos, never from Locker. Four or five look uneven, so those show three.
    const okU = u => u && !/wantlocker|locker-images/i.test(u);
    const siteOf = u => /ebayimg|ebaystatic/.test(u) ? 'eBay' : /vestiaire/.test(u) ? 'Vestiaire' : /thredup/.test(u) ? 'ThredUp' : /therealreal/.test(u) ? 'TheRealReal' : /poshmark/.test(u) ? 'Poshmark' : '';
    const c = (ph.cover || []).filter(x => !/locker/i.test(x[0] || '') && okU(x[1]));
    [...(ph.top || []), ...Object.values(ph.aes || {}), ph.steal, ph.shoes, ...(ph.gone || [])].forEach(u => { if (c.length < 6 && okU(u) && siteOf(u) && !c.some(x => x[1] === u)) c.push([siteOf(u), u]); });
    ph.cover = c.length === 4 || c.length === 5 ? c.slice(0, 3) : c;
    return slide('cover', 'cherry', tag + '<div class="big cover-t">Taste Report<br>' + YEAR + '</div><div class="kicker">' + (p.sample ? esc(p.who) + '’s year' : NAME ? esc(NAME) + '’s year' : 'Your year') + ' in secondhand shopping</div>' +
      (ph.cover.length ? '<div class="collage">' + ph.cover.slice(0, 6).map(([site, u]) => '<div class="cwrap">' + img(u, 'Saved on ' + site) + '<span class="site-chip">' + esc(site) + '</span></div>').join('') + '</div>' : '<p class="p">Built from every piece you hearted, watched and obsessed over.</p>') +
      '<div class="spacer"></div><div class="row"><button class="btn" data-go="1">Start</button><button class="btn ghost" data-panel="1">' + (p.sample ? 'Make mine' : 'Add more sites') + '</button></div><p class="small">Tap the right side to go forward, the left to go back.</p>');
  }

  function dreamSlide(p) {
    const X = p.extra || {};
    let more = '';
    if (p.dream) {
      const days = Math.round(p.dream / 365), lattes = Math.round(p.dream / 6.5);
      const receipt = X.receipt && X.receipt.length ? rcpt({ label: 'Your three priciest saves and the total', dept: 'DREAM TAB', who: p.sample ? p.who : 'YOU', seed: 'dream' + p.dream, rows: X.receipt.map(([t, v]) => [t, cents(v).replace('$', '')]), totals: [['ITEM COUNT', p.total.toLocaleString()], ['TOTAL', cents(p.dream)]], note: 'ESTIMATE ONLY. NOTHING CHARGED.', compact: true, fit: true }) : '';
      let strip = '';
      if (X.bands && X.pricedN >= 10) { const mx = Math.max(...X.bands.map(b => b[1]), 1);
        strip = '<div class="pstrip" aria-label="Your saves by price"><div class="ps-h">Your price range</div><div class="ps-bars">' + X.bands.map(([n, v]) => '<div><i style="height:' + Math.max(6, Math.round(44 * v / mx)) + 'px"></i><b>' + v + '</b><span>' + n.replace('Under ', '<').replace('Over ', '>').replace(' to ', '–') + '</span></div>').join('') + '</div></div>'; }
      more = receipt + strip + fact('That’s ' + money(days) + ' a day, every day of ' + YEAR + '. Or about ' + lattes.toLocaleString() + ' iced lattes.');
    }
    return slide('dream', 'plumnoir', '<div class="kicker">The dream closet</div><p class="p">If you bought every piece you saved, it would cost</p><div class="big" style="font-size:clamp(54px,17vw,84px)">' + money(p.dream) + '</div><p class="p">Not that anyone’s counting.</p>' + more, { receipt: true });
  }

  // The crossword needs at least four answers. Without it, the brand race fills the spot.
  function crosswordOrRace(p) {
    const xw = crosswordSlide(p);
    if (xw) return { id: 'crossword', ...xw, inkBars: true };
    if (!p.brands.length) return null;
    const X = p.extra || {}, mx = p.brands[0][1];
    return slide('race', 'royal', '<div class="kicker">The brand race</div><h2 class="h">Who came out <em>on top</em></h2><div class="race">' + p.brands.slice(0, 6).map(([b, n]) => '<div class="r"><span><span>' + esc(b) + '</span><span>' + n + '</span></span><i><b data-w="' + (100 * n / mx).toFixed(1) + '"></b></i></div>').join('') + '</div>' +
      (X.top6 ? fact(p.brandCount + ' labels in all. Your top 6 make up ' + X.top6 + '% of your saves.') : ''), { race: true });
  }

  function eraSlide(p) {
    if (!p.closetYear) return null;
    if (!p.decades || !p.decades.length) {
      return slide('era', 'coolblue', '<div class="kicker">Your closet era</div><p class="p">Going by the eras of everything you saved, your closet was born in</p><div class="big">' + p.closetYear + '</div><p class="p">' + (p.decades.length ? 'Mostly ' + decName(p.decades[0][0]) + (p.decades[1] ? ', with a soft spot for ' + decName(p.decades[1][0]) : '') + '.' : '') + '</p><!--eras--><div class="cmpbox"><label class="small" for="by">Compare with your birth year (stays on this page)</label><div class="row"><input id="by" inputmode="numeric" maxlength="4" placeholder="1997" style="width:110px"><button class="btn ghost" id="cmp">Compare</button></div><p class="p reveal" id="cmpOut"></p></div>', { hold: true });
    }
    const y = p.closetYear, dec = DEC_ORDER.filter(d => p.decades.some(x => x[0] === d)).map(d => [d, p.decades.find(x => x[0] === d)[1]]), mx = Math.max(...dec.map(d => d[1]));
    const top = p.decades[0], born = decOfYear(y);
    const line = 'Your closet was born in ' + y + '. Mostly ' + decName(top[0]) + (p.decades[1] ? ', with a soft spot for ' + decName(p.decades[1][0]) : '') + '.';
    return { id: 'era', bg: '#F3EFE8', fg: '#111111', cls: 'mag mag-era', inkBars: true, html: '<div class="kicker" hidden>Your closet era</div>' +
      '<div class="mg-k2">Your closet era</div><div class="mg-year">' + y + '</div><p class="mg-dek">' + line + '</p>' +
      '<div class="mg-chart" style="grid-template-columns:repeat(' + dec.length + ',1fr)">' + dec.map(d => '<div class="' + (d[0] === top[0] ? 'top' : '') + '">' + (d[0] === born ? '<em>Your closet’s birthday</em>' : '') + '<b>' + d[1] + '</b><i style="height:' + Math.max(3, Math.round(100 * d[1] / mx)) + '%"></i><span>' + d[0] + '</span></div>').join('') + '</div>' +
      '<div class="mg-stats2"><div><b>' + Math.max(0, YEAR - y) + '</b><span>How old your closet turns this year</span></div><div><b>' + top[1] + '</b><span>Saves from ' + decName(top[0]) + ', your biggest decade</span></div></div>' };
  }

  function aestheticsSlide(p) {
    if (!p.aesthetics.length) return null;
    const ph = p.photos || {};
    return slide('aesthetics', 'pink', '<div class="kicker">Your top aesthetics</div><h2 class="h">The looks you <em>kept coming back to</em></h2><ul class="list">' + p.aesthetics.map(([n, v], i) => '<li class="aes">' + (ph.aes && ph.aes[n] ? img(ph.aes[n], n) : '<span class="ph"></span>') + '<span class="t">' + (i + 1) + '. ' + esc(n) + '</span><span class="v">' + v + '</span></li>').join('') + '</ul>');
  }

  // The palette slide carries the trend check. Without a palette, the trend check gets its own slide.
  function paletteSlide(p) {
    const X = p.extra || {};
    if (X.palette && X.palette.length) {
      return slide('palette', 'plumnoir', '<div class="kicker">Your palette</div><h2 class="h">Your ' + YEAR + ' was <em>' + Math.round(100 * X.palette[0][1] / X.colored) + '% ' + esc(X.palette[0][0]) + '</em>.</h2><div class="swatches">' + X.palette.map(([n, v, hex]) => '<div style="flex:' + v + '"><i style="background:' + hex + '"></i><span>' + esc(n) + '</span><b>' + Math.round(100 * v / X.colored) + '%</b></div>').join('') + '</div>' + trendBlock(p));
    }
    const blk = trendBlock(p); if (!blk) return null;
    return slide('trend', 'coolblue', '<div class="kicker">Trend check, ' + YEAR + '</div><h2 class="h">Your colors vs <em>' + YEAR + '</em></h2>' + blk, { cls: 'trendslide' });
  }

  function vocabSlide(p) {
    const X = p.extra || {}, fab = (X.fabrics || []).filter(f => f && f[1] > 0).slice(0, 5), words = X.words || [];
    if (fab.length) {
      const top = fab[0], mx = top[1], sec = fab[1], w8 = words.length >= 3 ? words.slice(0, 8) : [];
      const dek = top[1].toLocaleString() + (top[1] === 1 ? ' piece.' : ' pieces.') + (sec ? ' ' + cap(sec[0]) + (sec[1] >= top[1] * .45 ? ' is a close second.' : ' comes next.') : '');
      return { id: 'vocab', bg: '#1D2BD6', fg: '#F3EFE8', cls: 'mag mag-vocab', html: '<div class="kicker" hidden>Your style vocabulary</div>' +
        '<h2>You’re a ' + esc(top[0]) + ' girl.</h2><p class="mg-dek">' + esc(dek) + '</p>' +
        '<div class="mg-lab">What it’s made of</div><div class="mg-graph">' + fab.map((f, i) => '<div><span>' + esc(f[0]) + '</span><i><u style="width:' + Math.max(3, Math.round(100 * f[1] / mx)) + '%' + (i === 0 ? ';background:#8EA4FF' : '') + '"></u></i><b>' + f[1].toLocaleString() + '</b></div>').join('') + '</div>' +
        (w8.length ? '<div class="mg-lab">Inside this issue: your top words</div><div class="mg-words">' + w8.map((w, i) => '<div><i>' + String(i + 1).padStart(2, '0') + '</i><b>' + esc(w[0]) + '</b></div>').join('') + '</div>' : '') };
    }
    if (words.length >= 3) {
      return slide('vocab', 'jade', '<div class="kicker">Your style vocabulary</div><h2 class="h">The words in <em>everything</em> you saved</h2><div class="words">' + words.map(([w, v], i) => '<span style="font-size:' + Math.round(40 - i * 3.2) + 'px">' + esc(w) + '</span>').join('') + '</div>' + fact('“' + esc(words[0][0]) + '” showed up ' + words[0][1].toLocaleString() + ' times.'));
    }
    return null;
  }

  // Highs and lows carries the one that got away. Without a steal or a dream piece, that gets its own slide.
  function highsSlide(p) {
    const X = p.extra || {}, ph = p.photos || {};
    const piece = (k, it, pic) => '<div class="card"><div class="withpic">' + (pic ? img(pic, it.t, 'pic') : '<span></span>') + '<div><div class="k">' + k + '</div><div class="v">' + money(it.p) + '</div><div class="brandline">' + esc(it.t) + '</div><div class="small">' + esc(it.site) + '</div></div></div></div>';
    const gonePct = () => Math.round(100 * p.gotAway / p.gotAwayOf), sold = p.gotAwayOf > 0 && p.gotAway > 0;
    if (p.steal || p.dreamPiece) {
      const gone = sold && X.gonePricey, gp = gone && gone[2];
      const card = gone ? '<div class="card"><div class="withpic">' + (gp ? img(gp, gone[0], 'pic') : '<span></span>') + '<div><div class="k">The one that got away</div><div class="v">' + money(gone[1]) + '</div><div class="brandline">' + esc(gone[0]) + '</div><div class="small">Sold to someone else</div></div></div></div>' : '';
      return slide('highs', 'plumnoir', '<div class="kicker">Highs and lows</div>' + (card ? '<h2 class="h">The steal, the dream and <em>the one that got away</em></h2>' : '<h2 class="h">Your best steal and your <em>biggest dream</em></h2>') + (sold ? '' : '<div class="spacer"></div>') +
        (p.steal ? piece('Best steal', p.steal, ph.steal) : '') + (p.dreamPiece ? piece('Biggest dream', p.dreamPiece, ph.dream) : '') + card +
        (sold ? fact(p.gotAway.toLocaleString() + ' pieces you hearted sold this year. That’s ' + gonePct() + '% of the saves where the site shows it.') : ''), sold ? { cls: 'stack3' } : undefined);
    }
    if (!sold) return null;
    return slide('gotaway', 'coolblue', '<div class="kicker">The ones that got away</div><div class="big">' + p.gotAway.toLocaleString() + '</div><p class="p">pieces you hearted sold to someone else.</p><p class="p">Not every site shows when a piece sells. Of the ' + p.gotAwayOf.toLocaleString() + ' saves where it does, ' + gonePct() + '% are gone.</p><p class="small">Vintage waits for no one.</p>' + (ph.gone && ph.gone.length ? '<div class="spacer"></div><div class="strip">' + ph.gone.slice(0, 3).map(u => img(u, 'Sold before you bought it')).join('') + '</div>' : '') +
      (X.gonePricey ? fact('The priciest one that got away: ' + esc(X.gonePricey[0]) + ', ' + money(X.gonePricey[1]) + '.') : ''));
  }

  function boughtSlide(p) {
    const B = p.bought; if (!B) return null;
    return slide('bought', 'coolblue', '<div class="kicker">What you actually bought</div><div class="big">' + B.n + '</div><p class="p">' + (B.n === 1 ? 'piece' : 'pieces') + ' bought this year' + (B.spent ? ', for ' + money(B.spent) + (B.pricedN < B.n ? ' on the ones with prices' : '') : '') + '.</p>' + (B.month >= 0 && B.monthN > 1 ? '<p class="p">Your biggest buying month was ' + MONTH_NAMES[B.month] + ', with ' + B.monthN + ' pieces.</p>' : '') + orderReceipt(B) + '<p class="small">From your ' + esc(B.sites.join(' and ')) + ' order history.<span class="rx-hint"> Scroll the receipt to see all ' + B.lines.length + '.</span></p>',
      { receipt: true, hold: B.lines && B.lines.length > 5 });
  }

  function clubSlide(p) {
    const X = p.extra || {}, pct = n => Math.round(100 * n) + '%';
    const total = Math.max(1, p.total || 0), nSites = (p.sites || []).length, labels = p.brandCount || (p.brands || []).length;
    const me = CLUBS.find(c => c[0] === p.club.name) || CLUBS[1], st = CLUBS.find(c => c[3] === p.club.role && c[0] !== me[0]);
    const avg = X.pricedN ? (p.dream || 0) / X.pricedN : 0;
    const key = { 'The Loyalists': [pct(((p.brands || [])[0] || [0, 0])[1] / total), 'One label'], 'The Archivists': [pct(((p.vintage || 0) + (p.unbranded || 0)) / total), 'Vintage finds'], 'The Shoe Closet': [pct((p.shoes || 0) / total), 'Shoes'], 'The Dreamers': [money(avg), 'Average save'], 'The Steal Hunters': [money(avg), 'Average save'], 'The Scouts': [String(nSites), 'Sites'] }[me[0]];
    const stats = me[0] === 'The Scouts' ? [key, [String(labels), 'Labels'], [total.toLocaleString(), 'Pieces']] : [key, [String(labels), 'Labels'], [String(nSites), 'Sites']];
    const rows = CLUBS.map(c => '<div class="mg-r' + (c === me ? ' me' : '') + '"><b style="color:' + c[1] + '">' + esc(c[0].replace(/^The /, '')) + '</b>' + (c === me ? '<em style="background:' + c[1] + ';color:#fff">You</em>' : c === st ? '<em style="border:1.5px solid ' + c[1] + ';color:' + c[1] + '">Your streak</em>' : '') + '<span>' + esc(c === me ? YOU_LINE[c[0]] : c[2]) + '</span></div>').join('');
    return { id: 'club', bg: '#ffffff', fg: '#111111', cls: 'mag mag-club', inkBars: true, html: '<div class="kicker">Your shopper club</div>' +
      '<div class="mg-card"><div class="mg-top"><span>Taste Report Club</span><span>Member ' + YEAR + '</span></div>' + (st ? '<div class="mg-stamp" style="border-color:' + st[1] + ';color:' + st[1] + '">' + esc(st[3]) + '<br>streak</div>' : '') +
      '<h2 style="color:' + me[1] + '">' + esc(me[0]).replace(' ', '<br>') + '</h2><p class="mg-d">' + esc(me[2]) + '</p>' +
      '<div class="mg-stats">' + stats.map(x => '<div><b style="color:' + me[1] + '">' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>').join('') + '</div></div>' +
      '<div class="mg-lab">All six clubs</div><div class="mg-roster">' + rows + '</div>' };
  }

  // A friend's style match, when one is stored in this browser. Never on the sample or a shared card.
  function closetMatchSlide(p) {
    if (p.sample || p.cardOnly || !p.brands.length) return null;
    const f = storedMatch(); return f ? { id: 'match', ...matchSlide(p, f) } : null;
  }

  function shareSlide(p) {
    if (p.brands[0]) return { id: 'share', bg: THEMES[THEME].bg, cls: 'shareslide', hold: true, html: shareSlideHtml(p) };
    // No labels to show: a plain summary card.
    const top3 = p.brands.slice(0, 3).map(b => b[0]);
    return slide('share', 'coolblue', '<div class="card sumcard" style="background:var(--ink);color:var(--paper)"><div class="k" id="cardTitle" style="color:var(--jade)">' + esc(cardTitle()) + '</div><p class="sum-intro">' + 'A year in secondhand shopping, read from the ' + p.total.toLocaleString() + ' pieces saved on ' + esc(siteList(p)) + '.</p>' +
      '<div class="two"><div><div class="k">Most-saved brands</div><div class="brandline">' + top3.map(esc).join('<br>') + '</div></div><div><div class="k">Pieces saved</div><div class="v">' + p.total.toLocaleString() + '</div><div class="hint">hearted, watched and wishlisted</div></div></div>' +
      '<div class="two"><div><div class="k">Closet era</div><div class="v">' + (p.closetYear || 'Unknown') + '</div><div class="hint">the average era of the saves</div></div><div><div class="k">Shopper club</div><div class="brandline">' + esc(p.club.name) + '</div><div class="hint">the shopping personality</div></div></div>' +
      '<div class="two"><div><div class="k">Top aesthetic</div><div class="brandline">' + esc(p.aesthetics[0] ? p.aesthetics[0][0] : '') + '</div><div class="hint">the look saved most</div></div><div><div class="k">Dream closet</div><div class="brandline">' + money(p.dream) + '</div><div class="hint">if every save were bought</div></div></div>' +
      '<div class="sum-foot">Get yours free at __SITE_HOST__</div></div><div class="spacer"></div><div class="share"><button class="btn" id="storyBtn" style="background:var(--ink);color:var(--paper)">Share to your Story</button><div class="row"><button class="btn ghost" id="saveImg" style="color:var(--ink);border-color:var(--ink)">Save image</button><button class="btn ghost" id="copyLink" style="color:var(--ink);border-color:var(--ink)">Copy link</button><button class="btn ghost" id="copyText" style="color:var(--ink);border-color:var(--ink)">Copy text</button><button class="btn ghost" id="copyCode" style="color:var(--ink);border-color:var(--ink)">Copy Closet Party code</button></div></div><p class="msg" id="shareMsg" role="status"></p><p class="small">On Instagram, add a link sticker to __SITE_HOST__ so friends can make theirs.</p>',
      { hold: true });
  }

  // Every slide opens with the masthead: TASTE REPORT 2026 on the left, the slide name on the right.
  function withMasthead(x, p) {
    const right = x.id === 'cover' ? (p.sample ? p.who : NAME ? NAME : '') : (SLIDE_NAMES[x.id] || '');
    x.html = '<div class="mg-head"><span>Taste Report ' + YEAR + '</span>' + (right ? '<span>' + esc(right) + '</span>' : '') + '</div>' + x.html;
    const foot = x.id !== 'share' && x.id !== 'match';
    if (foot) x.html += '<div class="mg-foot">Get yours at tasteisacoreskill.substack.com</div>';
    x.cls = (x.cls + ' has-head' + (x.id === 'cover' ? ' head-cover' : '') + (foot ? ' has-foot' : '')).trim();
    return x;
  }

  function render(p) {
    if (p.cardOnly) { paintCardOnly(p); return; }
    const s = [coverSlide(p), dreamSlide(p), crosswordOrRace(p), eraSlide(p), aestheticsSlide(p), paletteSlide(p), vocabSlide(p),
      highsSlide(p), boughtSlide(p), clubSlide(p), closetMatchSlide(p), shareSlide(p)].filter(Boolean).map(x => withMasthead(x, p));
    track(p.sample ? 'sample' : p.cardOnly ? 'card' : 'open', '', true);
    slides = s;
    document.getElementById('slides').innerHTML = s.map((x, i) => '<section class="slide' + (x.cls ? ' ' + x.cls : '') + (x.receipt ? ' print' : '') + '" data-i="' + i + '" style="background:' + x.bg + (x.fg ? ';color:' + x.fg : '') + '">' + x.html + '</section>').join('');
    document.getElementById('bars').innerHTML = s.map(() => '<i><b></b></i>').join('');
    wire();
    show(0);
  }

  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = null, paused = false;
  const DUR = 6500;
  function countUp(root) {
    if (RM) return;
    root.querySelectorAll('.big').forEach(el => {
      const txt = el.textContent, m = txt.match(/^(\$?)([\d,]+)(%?)$/); if (!m || /^\d{4}$/.test(txt)) return;
      const end = +m[2].replace(/,/g, ''); if (!end || end < 10) return;
      const t0 = performance.now(), d = 1100; el.dataset.final = txt; delete el.dataset.stop;
      const step = t => { if (el.dataset.stop) { el.textContent = txt; return; } const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = m[1] + Math.round(end * e).toLocaleString() + m[3]; if (k < 1) requestAnimationFrame(step); else el.textContent = txt; };
      requestAnimationFrame(step);
    });
  }
  function arm() {
    clearTimeout(timer);
    const bar = document.querySelectorAll('#bars i')[idx];
    document.querySelectorAll('#bars i b').forEach(b => { b.style.transition = 'none'; });
    if (!bar) return;
    const b = bar.querySelector('b'); const rp = document.querySelector('.slide.on .rx-paper'); const tall = rp && rp.scrollHeight > rp.clientHeight + 4;
    const hold = (slides[idx] && slides[idx].hold) || tall, last = idx >= slides.length - 1;
    const panelOpen = document.getElementById('panel').classList.contains('on');
    if (paused || hold || last || panelOpen) { b.style.width = '100%'; return; }
    b.style.width = '0'; void b.offsetWidth; b.style.transition = 'width ' + DUR + 'ms linear'; b.style.width = '100%';
    timer = setTimeout(() => show(idx + 1), DUR);
  }
  function show(i) {
    idx = Math.max(0, Math.min(slides.length - 1, i));
    document.querySelectorAll('.slide').forEach(el => el.classList.toggle('on', +el.dataset.i === idx));
    document.querySelectorAll('#bars i').forEach((el, j) => el.classList.toggle('done', j <= idx));
    { const bb = document.getElementById('bars'); if (bb) bb.classList.toggle('ink', !!(slides[idx] && slides[idx].inkBars)); }
    track('view', sidOf(slides[idx]), true); if (idx === slides.length - 1) track('finish', '', true);
    if (slides[idx] && slides[idx].race) setTimeout(() => document.querySelectorAll('.slide.on .race b').forEach(b => { b.style.width = b.dataset.w + '%'; }), 120);
    else document.querySelectorAll('.race b').forEach(b => { b.style.width = '0'; });
    document.querySelectorAll('#bars i').forEach((el, j) => { const b = el.querySelector('b'); if (j < idx) { b.style.transition = 'none'; b.style.width = '100%'; } else if (j > idx) { b.style.transition = 'none'; b.style.width = '0'; } });
    const on = document.querySelector('.slide.on'); if (on) { countUp(on); const rp = on.querySelector('.rx-paper'); on.classList.toggle('tallrx', !!(rp && rp.scrollHeight > rp.clientHeight + 4)); if (rp && rp.scrollHeight > rp.clientHeight + 4) { rp.parentElement.classList.add('long'); rp.parentElement.tabIndex = 0; } }
    arm();
  }
  const pb = document.getElementById('pauseBtn');
  if (pb) pb.onclick = e => { e.stopPropagation(); paused = !paused; pb.textContent = paused ? 'Play' : 'Pause'; pb.setAttribute('aria-pressed', paused); arm(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else arm(); });

  function code(p) { return 'WW1.' + btoa(unescape(encodeURIComponent(JSON.stringify({ b: p.brands.slice(0, 10), a: p.aesthetics.map(x => x[0]), y: p.closetYear, c: p.club.name, t: p.total })))); }
  function decode(s) {
    s = String(s).trim(); if (s.length > 4000) throw new Error('That code is too long.');
    const m = s.match(/^WW1\.([A-Za-z0-9+/=]+)$/); if (!m) throw new Error('That isn’t a Closet Party code. It starts with WW1.');
    let f; try { f = JSON.parse(decodeURIComponent(escape(atob(m[1])))); } catch (e) { throw new Error('That code didn’t work.'); }
    if (!f || typeof f !== 'object') throw new Error('That code didn’t work.');
    const y = Number(f.y);
    return { b: (Array.isArray(f.b) ? f.b : []).slice(0, 10).filter(x => Array.isArray(x)).map(x => [str(x[0], 80), Math.max(0, Math.min(1e5, Number(x[1]) || 0))]).filter(x => x[0]),
      a: (Array.isArray(f.a) ? f.a : []).slice(0, 10).map(x => str(x, 60)).filter(Boolean), y: y > 1800 && y <= YEAR ? y : 0, c: str(f.c, 60), t: Math.max(0, Number(f.t) || 0) };
  }

  function wire() {
    wireShare();
    const xr = document.getElementById('xwReveal');
    if (xr) xr.onclick = e => { e.stopPropagation(); const g = document.getElementById('xwGrid'); const on = g.classList.toggle('revealed'); xr.textContent = on ? 'Hide answers' : 'Reveal answers'; };
    const ni = document.getElementById('nameIn');
    if (ni) { ni.addEventListener('click', e => e.stopPropagation()); ni.addEventListener('input', () => { NAME = cleanName(ni.value); try { localStorage.setItem('tastereport.name', NAME); } catch (e) {} const t = document.getElementById('cardTitle'); if (t) t.textContent = cardTitle(); }); }
    document.querySelectorAll('[data-go]').forEach(b => b.onclick = e => { e.stopPropagation(); show(+b.dataset.go); });
    document.querySelectorAll('[data-panel]').forEach(b => b.onclick = e => { e.stopPropagation(); openPanel(); });
    document.querySelectorAll('.shareslide').forEach(sl => { const mb = sl.querySelector('#menuBtn'); if (!mb) return;
      const setOpen = o => { sl.classList.toggle('menu-open', o); mb.setAttribute('aria-expanded', o); if (o) { const f = sl.querySelector('#sheetClose'); if (f) f.focus(); } else mb.focus(); };
      mb.onclick = e => { e.stopPropagation(); setOpen(true); };
      [sl.querySelector('#sheetClose'), sl.querySelector('#sheetBack')].forEach(x => { if (x) x.onclick = e => { e.stopPropagation(); setOpen(false); }; });
      sl.querySelector('.sheet2').addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } }); });
    const cmp = document.getElementById('cmp');
    if (cmp) cmp.onclick = e => {
      e.stopPropagation();
      const by = parseInt(document.getElementById('by').value, 10), out = document.getElementById('cmpOut');
      if (!(by > 1920 && by <= YEAR)) { out.textContent = 'Enter a four-digit year.'; return; }
      const d = by - P.closetYear;
      out.textContent = d > 0 ? 'Your closet is ' + d + ' years older than you. An old soul with a good eye.' : d < 0 ? 'Your closet is ' + (-d) + ' years younger than you. Your taste is trending.' : 'You and your closet were born the same year.';
    };
    // Instagram Story image: 1080x1920, key content kept inside the Story safe zone
    async function storyBlob() { return await shareBlob(); }
    const FILE = 'taste-report-' + YEAR + '.png';
    const download = blob => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = FILE; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); };
    const sb = document.getElementById('storyBtn');
    if (sb) sb.onclick = async e => {
      e.stopPropagation(); setMsg('shareMsg', 'Making your Story image…');
      const blob = await storyBlob(); const file = new File([blob], FILE, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file] }); setMsg('shareMsg', 'Pick Instagram, then Story.'); }
        catch (err) { setMsg('shareMsg', err && err.name === 'AbortError' ? '' : 'Sharing was blocked. Use Save image instead.'); }
      } else { download(blob); setMsg('shareMsg', 'Image saved. Open Instagram, start a Story and pick it from your photos.'); }
    };
    const si = document.getElementById('saveImg');
    if (si) si.onclick = async e => { e.stopPropagation(); const blob = await storyBlob(); const file = new File([blob], FILE, { type: 'image/png' });
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file] }); setMsg('shareMsg', 'Saved. It’s in your photos, sized for Stories.'); }
        catch (err) { if (err && err.name === 'AbortError') setMsg('shareMsg', 'Tap Save Image in the menu to put it in your photos.'); else { download(blob); setMsg('shareMsg', 'Saved as ' + FILE + '. It’s sized for Stories.'); } }
      } else { download(blob); setMsg('shareMsg', 'Saved as ' + FILE + '. It’s sized for Stories.'); } };
    const cl = document.getElementById('copyLink');
    if (cl) cl.onclick = async e => { e.stopPropagation(); try { await navigator.clipboard.writeText('https://__SITE_HOST__'); setMsg('shareMsg', 'Link copied. In Instagram, add a Link sticker to your Story and paste it.'); } catch (err) { setMsg('shareMsg', 'Copy was blocked by the browser.'); } };
    const ct = document.getElementById('copyText');
    if (ct) ct.onclick = async e => { e.stopPropagation(); const t = 'My Taste Report ' + YEAR + ': ' + P.total.toLocaleString() + ' pieces saved. Top brands: ' + P.brands.slice(0, 3).map(b => b[0]).join(', ') + '. Closet era: ' + P.closetYear + '. Club: ' + P.club.name + '. Dream closet: ' + money(P.dream) + '.'; try { await navigator.clipboard.writeText(t); setMsg('shareMsg', 'Copied.'); } catch (err) { setMsg('shareMsg', 'Copy was blocked by the browser.'); } };
    const cc = document.getElementById('copyCode');
    if (cc) cc.onclick = async e => { e.stopPropagation(); try { await navigator.clipboard.writeText(code(P)); setMsg('shareMsg', 'Code copied. Send it to a friend.'); } catch (err) { setMsg('shareMsg', 'Copy was blocked by the browser.'); } };
    const party = document.getElementById('party');
    if (party) party.onclick = e => {
      e.stopPropagation();
      const out = document.getElementById('partyOut');
      try {
        const f = decode(document.getElementById('friend').value);
        const mine = new Map(P.brands.map(b => [b[0], b[1]])), theirs = new Map(f.b.map(b => [b[0], b[1]]));
        const shared = [...mine.keys()].filter(k => theirs.has(k));
        const aShared = P.aesthetics.map(x => x[0]).filter(a => f.a.includes(a));
        const score = Math.round(100 * (shared.length / 10 * 0.6 + aShared.length / 5 * 0.3 + (f.y && P.closetYear ? Math.max(0, 1 - Math.abs(f.y - P.closetYear) / 30) * 0.1 : 0)));
        const fight = shared.sort((a, b) => (mine.get(b) + theirs.get(b)) - (mine.get(a) + theirs.get(a)))[0];
        out.innerHTML = '<div class="big" style="font-size:64px">' + score + '%</div><p>Style twin score.</p>' + (shared.length ? '<p>You both love ' + shared.slice(0, 4).map(esc).join(', ') + '.</p>' : '<p>No brands in common. Opposites attract.</p>') + (fight ? '<p>You’d fight over: <strong>' + esc(fight) + '</strong>.</p>' : '') + (f.c ? '<p>Their club: ' + esc(f.c) + '.</p>' : '');
      } catch (err) { out.textContent = err.message || 'That code didn’t work.'; }
    };
  }

  function setMsg(id, t) { const el = document.getElementById(id); if (el) el.textContent = t; }

  document.getElementById('next').onclick = e => { e.stopPropagation(); show(idx + 1); };
  document.getElementById('stage').addEventListener('click', e => {
    if (e.target.closest('.namegate, details, summary')) return;
    if (e.target.closest('button, input, textarea, a, label, .panel, .rx.long')) return;
    const r = e.currentTarget.getBoundingClientRect();
    show(e.clientX - r.left < r.width * 0.33 ? idx - 1 : idx + 1);
  });
  document.getElementById('prev').onclick = e => { e.stopPropagation(); show(idx - 1); };
  document.addEventListener('keydown', e => { if (document.getElementById('panel').classList.contains('on') || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); show(idx + 1); } if (e.key === 'ArrowLeft') show(idx - 1); });

  // ---------- data panel ----------
  let syncs = [];
  try { const s = JSON.parse(localStorage.getItem('tastereport.syncs.v1') || '[]'); if (Array.isArray(s)) syncs = s.slice(0, 24).map(clean).filter(Boolean); } catch (e) {}
  const save = () => { try { localStorage.setItem('tastereport.syncs.v1', JSON.stringify(syncs)); } catch (e) {} };
  const sameSync = (a, b) => a.source === b.source && (a.kind === 'purchases') === (b.kind === 'purchases');
  const listSynced = () => setMsg('synced', syncs.length ? 'Added: ' + syncs.map(s => s.source + (s.kind === 'purchases' ? ' purchases' : '') + ' (' + s.items.length + ')').join(', ') : 'Nothing added yet.');
  const PHONE = matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)');
  function openPanel() { clearTimeout(timer); document.getElementById('panel').classList.add('on'); listSynced(); (PHONE.matches ? document.getElementById('panSend') : document.getElementById('paste')).focus(); }
  const panSend = document.getElementById('panSend');
  if (panSend) panSend.onclick = async e => { e.stopPropagation(); const url = 'https://__SITE_HOST__', how = document.getElementById('panHow');
    if (navigator.share) { try { await navigator.share({ title: 'Taste Report', text: 'Make my Taste Report on my computer', url }); how.textContent = 'Sent. Open it on your computer when you’re ready.'; return; } catch (err) { if (err && err.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); how.textContent = 'Link copied. Paste it into a note or message to yourself.'; } catch (err) { how.textContent = 'On your laptop, type __SITE_HOST__'; } };
  document.getElementById('close').onclick = () => { document.getElementById('panel').classList.remove('on'); arm(); };
  document.getElementById('add').onclick = () => {
    const t = document.getElementById('paste').value.trim();
    try {
      if (t.length > 5e6) throw new Error('That paste is too big.');
      let o = clean(JSON.parse(t));
      if (!o) throw new Error('That doesn’t look like Taste Report sync data.');
      o = stamp(o);
      syncs = syncs.filter(s => !sameSync(s, o)); syncs.push(o); save();
      document.getElementById('paste').value = ''; setMsg('msg', 'Added ' + o.items.length + ' from ' + o.source + '.'); listSynced();
    } catch (e) { setMsg('msg', e instanceof SyntaxError ? 'That paste is incomplete. Copy it again from the sync box.' : e.message); }
  };
  document.getElementById('build').onclick = () => {
    if (!syncs.some(s => s.kind !== 'purchases')) { setMsg('msg', 'Add at least one saved list first.'); return; }
    P = build(syncs); document.getElementById('panel').classList.remove('on'); render(P); askName(true);
  };
  function askName(force) {
    let asked = false; try { asked = !!localStorage.getItem('tastereport.nameAsked'); } catch (e) {}
    if (!force && (NAME || asked)) return;
    const g = document.getElementById('nameGate'), gi = document.getElementById('gateName');
    g.hidden = false; clearTimeout(timer); gi.value = NAME; setTimeout(() => gi.focus(), 50);
    const done = keep => { if (keep) { NAME = cleanName(gi.value); try { localStorage.setItem('tastereport.name', NAME); } catch (e) {} }
      try { localStorage.setItem('tastereport.nameAsked', '1'); } catch (e) {} g.hidden = true; render(P); };
    document.getElementById('gateGo').onclick = e => { e.stopPropagation(); done(true); };
    document.getElementById('gateSkip').onclick = e => { e.stopPropagation(); done(false); };
    gi.onkeydown = e => { if (e.key === 'Enter') done(true); };
  }

  function receive(o) {
    o = clean(o); if (!o) return; o = stamp(o);
    syncs = syncs.filter(s => !sameSync(s, o)); syncs.push(o); save();
    const what = o.kind === 'purchases' ? ' purchases' : ' saves';
    building('build', o.source, o.items.length, o.kind);
    if (syncs.some(s => s.kind !== 'purchases')) { P = build(syncs); render(P); askName(); }
    setMsg('msg', 'Added ' + o.items.length + what + ' from ' + o.source + '.');
    const t = document.getElementById('toast'); if (t) { t.textContent = 'Added ' + o.items.length + what + ' from ' + o.source + '.' + (syncs.some(s => s.kind !== 'purchases') ? ' Sync another site to add it.' : ' Now sync a saved list so you have something to compare.'); t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 5000); }
  }
  const LISTS = [['TheRealReal', 'https://www.therealreal.com/obsessions', 'therealreal'], ['eBay', 'https://www.ebay.com/mye/myebay/watchlist', 'ebay'], ['Poshmark', 'https://poshmark.com/likes', 'poshmark'], ['ThredUp', 'https://www.thredup.com/saved/favorites', 'thredup'], ['Vestiaire', 'https://us.vestiairecollective.com/', 'vestiairecollective'], ['Locker', 'https://www.wantlocker.com/', 'wantlocker']];
  const BUYS = [['eBay', 'https://www.ebay.com/mye/myebay/purchase', 'ebay'], ['TheRealReal', 'https://www.therealreal.com/account/purchases', 'therealreal'], ['Poshmark', 'https://poshmark.com/order/purchases', 'poshmark'], ['ThredUp', 'https://www.thredup.com/my/orders?filter=' + new Date().getFullYear(), 'thredup'], ['Vestiaire', 'https://us.vestiairecollective.com/my-account/orders-sales/?section=1', 'vestiairecollective']];
  const skipKey = kind => kind === 'purchases' ? 'tastereport.skipBuy' : 'tastereport.skip';
  function missingLists(fromKey, kind) {
    let skip = []; try { skip = JSON.parse(localStorage.getItem(skipKey(kind)) || '[]'); } catch (e) {}
    if (!Array.isArray(skip)) skip = [];
    const buy = kind === 'purchases', L = buy ? BUYS : LISTS;
    const have = new Set(syncs.filter(s => (s.kind === 'purchases') === buy).map(s => s.source));
    const i = L.findIndex(l => l[2] === fromKey), order = i < 0 ? L : L.slice(i + 1).concat(L.slice(0, i + 1));
    return order.filter(l => !have.has(l[0]) && !skip.includes(l[0]));
  }
  window.addEventListener('message', e => {
    const d = e.data || {};
    if (d.type === 'tr-ping' && e.source) { try { e.source.postMessage({ type: 'tr-ready' }, e.origin); } catch (err) {} }
    const keyOfSrc = src => (LISTS.find(l => l[0] === src) || [])[2] || '';
    const kindOf = k => k === 'purchases' ? 'purchases' : 'saves';
    const replyGot = (fromKey, kind) => { if (!e.source) return; const m = missingLists(fromKey, kind); try { e.source.postMessage({ type: 'tr-got', kind, left: m.length, next: m.length ? m[0][0] : '' }, e.origin); } catch (err) {} };
    if (d.type === 'tr-sync' && (SITE_RE.test(e.origin) || e.origin === location.origin)) { receive(d.data); replyGot(keyOfSrc(d.data && d.data.source), kindOf(d.data && d.data.kind)); }
    if (d.type === 'tr-skip' && SITE_RE.test(e.origin) && e.source === window.opener && LISTS.some(l => l[0] === d.source)) {
      const kind = kindOf(d.kind), sk = skipKey(kind), L = kind === 'purchases' ? BUYS : LISTS;
      let skip = []; try { skip = JSON.parse(localStorage.getItem(sk) || '[]'); } catch (err) {}
      if (!Array.isArray(skip)) skip = [];
      if (!skip.includes(d.source)) skip.push(d.source);
      try { localStorage.setItem(sk, JSON.stringify(skip.filter(x => L.some(l => l[0] === x)))); } catch (err) {}
      replyGot(String(d.from || ''), kind);
    }
    if (d.type === 'tr-next' && SITE_RE.test(e.origin) && e.source === window.opener) { const m = missingLists(String(d.from || ''), kindOf(d.kind)); if (m.length) { try { window.opener.location.href = m[0][1]; } catch (err) {} } }
  });
  if (window.opener) { try { window.opener.postMessage({ type: 'tr-ready' }, '*'); } catch (e) {} }
  document.getElementById('resetBtn').onclick = () => { syncs = []; save(); try { localStorage.removeItem('tastereport.saved.v1'); } catch (e) {} P = SAMPLE; render(P); document.getElementById('panel').classList.remove('on'); };
  if (syncs.some(s => s.kind !== 'purchases')) { try { P = build(syncs); } catch (e) { P = SAMPLE; } }
  { const cp = cardFromHash(); if (cp) P = cp; }
  if (location.hash === '#incoming' && window.opener) building('wait');
  { const bc = document.querySelector('#building .b-close'); if (bc) bc.onclick = e => { e.stopPropagation(); document.getElementById('building').hidden = true; }; }
  if (/^#r=/.test(location.hash) || (!syncs.some(s => s.kind !== 'purchases') && hasSavedReport())) restoreReport().then(p => { if (p) P = p; try { render(P); } catch (e) { try { localStorage.removeItem('tastereport.saved.v1'); } catch (err) {} P = SAMPLE; render(P); } }); else render(P);
  window.__wrapped = { build, sample: SAMPLE, phoneURL: () => phoneURL(P), matchLink: () => matchLink(P), reportLink: () => reportLink(P) };
})();
