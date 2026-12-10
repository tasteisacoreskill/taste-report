"""Screenshot every screen of the built site, so two builds can be compared.

    python tests/snapshot.py OUT_DIR [--record] [--fixture NAME] [--dist DIR]

Serves dist/ in place of https://tastereport.pages.dev with the same
Content-Security-Policy as production. Everything else the page asks for
(product photos, fonts) is replayed from snapshots/cache so runs are
repeatable. Use --record once to fill the cache from the internet.

--fixture loads a made-up report from tests/fixtures/NAME.json instead of
the built-in sample. --dist serves another build folder (default: dist/).

Writes one PNG per screen plus errors.txt (console errors, page errors,
slides that scroll) and dom.html (the rendered slides) to OUT_DIR.
"""
import hashlib
import io
import json
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'
CACHE = ROOT / 'snapshots' / 'cache'
SITE = 'https://tastereport.pages.dev'
FIXED_TIME = '2026-11-30T12:00:00-05:00'
VIEWPORTS = {
    'phone': dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                  is_mobile=True, has_touch=True),
    'desktop': dict(viewport={'width': 1280, 'height': 800}, device_scale_factor=1),
}
PAGES = {'/': 'index.html', '/index.html': 'index.html', '/report.html': 'report.html',
         '/sync.js': 'sync.js', '/og.png': 'og.png'}


def placeholder(url):
    """A flat 300x400 PNG whose gray tone comes from the URL, so it is the same every run."""
    from PIL import Image
    shade = 90 + int(hashlib.sha1(url.encode()).hexdigest()[:2], 16) % 120
    buf = io.BytesIO()
    Image.new('RGB', (300, 400), (shade, shade, shade)).save(buf, 'PNG')
    return buf.getvalue()


def csp_for(path):
    headers = (DIST / '_headers').read_text()
    block = headers.split(path + '\n', 1)[1].split('\n\n')[0]
    return re.search(r'Content-Security-Policy: (.*)', block).group(1)


def make_router(record, misses):
    CACHE.mkdir(parents=True, exist_ok=True)

    def route(r):
        url = r.request.url
        if url.startswith(SITE):
            path = url[len(SITE):].split('#')[0].split('?')[0] or '/'
            name = PAGES.get(path)
            if not name:
                return r.fulfill(status=404, body='')
            body = (DIST / name).read_bytes()
            ctype = {'.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png'}[Path(name).suffix]
            headers = {'content-type': ctype}
            if name == 'index.html':
                headers['content-security-policy'] = csp_for('/')
            elif name == 'report.html':
                headers['content-security-policy'] = csp_for('/report.html')
            return r.fulfill(status=200, body=body, headers=headers)
        # Never reach the real stats sheet or suggestion box from a test run.
        if r.request.method != 'GET' or 'script.google' in url:
            return r.abort()
        # Photos in the fake test reports: a generated placeholder, or a 404.
        if 'FIXBROKEN' in url:
            return r.fulfill(status=404, body='')
        if 'FIXTURE' in url:
            return r.fulfill(status=200, body=placeholder(url), headers={'content-type': 'image/png'})
        key = hashlib.sha1(url.encode()).hexdigest()
        body_file, meta_file = CACHE / key, CACHE / (key + '.json')
        if not meta_file.exists() and record:
            try:
                resp = r.fetch(timeout=20000)
                body_file.write_bytes(resp.body())
                meta_file.write_text(json.dumps({
                    'url': url, 'status': resp.status,
                    'type': resp.headers.get('content-type', ''),
                    'acao': resp.headers.get('access-control-allow-origin', '')}))
            except Exception as e:  # offline or blocked host: remember the miss
                misses.append(f'{url} ({e.__class__.__name__})')
                return r.abort()
        if not meta_file.exists():
            misses.append(url)
            return r.abort()
        meta = json.loads(meta_file.read_text())
        # Replay the host's real CORS answer, so hosts that block copying photos still block it.
        headers = {'content-type': meta['type']}
        if meta.get('acao'):
            headers['access-control-allow-origin'] = meta['acao']
        return r.fulfill(status=meta['status'], body=body_file.read_bytes(), headers=headers)

    return route


def run(out, record=False, fixture=None):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    log, misses, dom = [], [], []
    seed = None
    if fixture:
        seed = json.loads((ROOT / 'tests' / 'fixtures' / f'{fixture}.json').read_text())

    with sync_playwright() as p:
        browser = p.chromium.launch()
        for vp_name, vp in VIEWPORTS.items():
            ctx = browser.new_context(reduced_motion='reduce', **vp)
            ctx.clock.set_fixed_time(FIXED_TIME)
            ctx.route('**/*', make_router(record, misses))
            if seed is not None:
                ctx.add_init_script(
                    'try{for(const[k,v]of Object.entries(%s))localStorage.setItem(k,v)}catch(e){}'
                    % json.dumps({k: json.dumps(v) if not isinstance(v, str) else v for k, v in seed.items()}))
            page = ctx.new_page()
            # "Failed to load resource" console lines are covered by requestfailed below.
            page.on('console', lambda m, v=vp_name: log.append(f'[{v}] console {m.type}: {m.text}')
                    if m.type in ('error', 'warning') and 'Failed to load resource' not in m.text else None)
            page.on('requestfailed', lambda r, v=vp_name: log.append(
                f'[{v}] request failed ({r.failure}): {r.url[:120]}'))
            page.on('response', lambda r, v=vp_name: log.append(
                f'[{v}] HTTP {r.status}: {r.url[:120]}') if r.status >= 400 else None)
            page.on('pageerror', lambda e, v=vp_name: log.append(f'[{v}] page error: {e}'))

            if not fixture:
                page.goto(SITE + '/')
                page.wait_for_timeout(1200)
                page.screenshot(path=out / f'{vp_name}-00-home.png', full_page=True)

            page.goto(SITE + '/report.html')
            page.wait_for_timeout(2000)
            page.evaluate("()=>{const b=document.getElementById('pauseBtn');if(b)b.click()}")
            count = page.eval_on_selector_all('.slide', 'e=>e.length')
            for i in range(count):
                page.wait_for_timeout(1200)
                # The share card is drawn on a canvas a moment later. Wait until it has paint.
                page.wait_for_function("""()=>{const c=document.querySelector('.slide.on canvas');
                    if(!c)return true; if(!c.width)return false;
                    try{return c.getContext('2d').getImageData(c.width>>1,c.height>>1,1,1).data[3]>0}
                    catch(e){return true}}""", timeout=15000)
                page.wait_for_timeout(200)
                # A slide is too tall when something a person can see reaches past its bottom edge.
                # Hidden menus waiting below the slide and text inside scrolling boxes don't count.
                info = page.evaluate("""()=>{const s=document.querySelector('.slide.on');
                    if(!s)return['NO ACTIVE SLIDE',false,''];
                    const h=s.querySelector('.mg-head'), limit=s.getBoundingClientRect().bottom+2;
                    const over=[...s.querySelectorAll('*')].some(e=>{
                      if(getComputedStyle(e).visibility!=='visible')return false;
                      const r=e.getBoundingClientRect(); if(!r.width||!r.height)return false;
                      let bottom=r.bottom;
                      for(let a=e.parentElement;a&&a!==s;a=a.parentElement)
                        if(getComputedStyle(a).overflowY!=='visible')bottom=Math.min(bottom,a.getBoundingClientRect().bottom);
                      return bottom>limit});
                    return[h?h.innerText.replace(/\\n/g,' | '):'(no masthead)', over, s.outerHTML]}""")
                head, scrolls, html = info
                slug = re.sub(r'[^a-z0-9]+', '-', head.split('|')[-1].strip().lower()).strip('-') or 'cover'
                page.screenshot(path=out / f'{vp_name}-{i + 1:02d}-{slug}.png')
                dom.append(f'<!-- {vp_name} slide {i + 1}: {head} -->\n{html}\n')
                if scrolls:
                    log.append(f'[{vp_name}] slide {i + 1} ({head}) is taller than the screen')
                if i < count - 1:
                    page.keyboard.press('ArrowRight')

            if page.query_selector('#menuBtn'):
                page.click('#menuBtn')
                page.wait_for_timeout(900)
                page.screenshot(path=out / f'{vp_name}-{count + 1:02d}-share-menu.png')
            ctx.close()
        browser.close()

    (out / 'dom.html').write_text('\n'.join(dom))
    if misses:
        log.append(f'{len(set(misses))} outside requests not in cache (blocked in this run):')
        log += sorted(set(misses))
    log = sorted(set(log))  # requests finish in any order, so sort for stable comparisons
    (out / 'errors.txt').write_text('\n'.join(log) + '\n')
    print(f'{len(list(out.glob("*.png")))} screenshots in {out}')
    print('\n'.join(log[:15]) or 'no errors')


if __name__ == '__main__':
    args = sys.argv[1:]
    if not args or args[0].startswith('-'):
        sys.exit(__doc__)
    fx = args[args.index('--fixture') + 1] if '--fixture' in args else None
    if '--dist' in args:
        DIST = Path(args[args.index('--dist') + 1]).resolve()
    run(args[0], record='--record' in args, fixture=fx)
