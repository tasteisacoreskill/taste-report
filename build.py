"""Build the Taste Report site into dist/.

    python3 build.py [https://tastereport.pages.dev]

The site address is baked into the sync bookmark so it knows where to send saves.

Source lives in src/:
  src/home.html          home page (bookmark, site list, FAQ)
  src/sync.js            the "Sync Taste Report" bookmark
  src/report/page.html   report page markup. {{include FILE}} pulls in a file from
                         src/report/, {{json FILE}} pulls in a JSON file as a value.
"""
import base64
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
DIST = ROOT / 'dist'

# The Google Apps Script web app behind the suggestion box and anonymous stats. It lives in
# local-settings.json, which git leaves out, so copies of this code don't send to the owner's sheet.
# Without it the site still builds, with the suggestion box and stats turned off.
try:
    SUGGEST_URL = json.loads((ROOT / 'local-settings.json').read_text()).get('suggest_url', '')
except FileNotFoundError:
    SUGGEST_URL = ''
    print('note: no local-settings.json, so the suggestion box and stats are off in this build')


def read(path):
    return Path(path).read_text(encoding='utf-8')


def without_final_newline(text):
    return text[:-1] if text.endswith('\n') else text


def assemble(path):
    """Replace {{include FILE}} and {{json FILE}} markers, recursively, relative to path's folder."""
    base = path.parent

    def include(m):
        return assemble(base / m.group(1))

    def as_json(m):
        data = without_final_newline(read(base / m.group(1)))
        json.loads(data)  # fail the build on broken JSON
        return data.replace('</', '<\\/')  # keep "</script>" inside data from closing the script tag

    text = re.sub(r'\{\{json ([^}]+)\}\}', as_json, read(path))
    text = re.sub(r'\{\{include ([^}]+)\}\}', lambda m: without_final_newline(include(m)), text)
    return text


# Security headers for Cloudflare Pages. Inline scripts are allowed only by exact hash.
def hashes(html):
    out = []
    for attrs, body in re.findall(r'<script([^>]*)>(.*?)</script>', html, re.S):
        if 'type="text/plain"' in attrs:
            continue
        out.append("'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'")
    return ' '.join(out)


def csp(html, form_action="'none'", connect_extra=''):
    return ("default-src 'none'; script-src " + hashes(html) + " https://static.cloudflareinsights.com; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; "
            "img-src https: data:; connect-src https://cloudflareinsights.com" + (' ' + connect_extra if connect_extra else '')
            + "; base-uri 'none'; form-action " + form_action + "; frame-ancestors 'none'")


COMMON_HEADERS = ("  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  X-Frame-Options: DENY\n"
                  "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()\n"
                  "  Strict-Transport-Security: max-age=31536000; includeSubDomains\n"
                  "  Cross-Origin-Opener-Policy: unsafe-none\n")
APPS_SCRIPT_HOSTS = 'https://script.google.com https://script.googleusercontent.com'
# Photo hosts the report may load from, plus fonts. Keep in step with the sites sync.js reads.
REPORT_CONNECT = (APPS_SCRIPT_HOSTS + " 'self' https://fonts.googleapis.com https://fonts.gstatic.com "
                  + ' '.join(f'https://*.{d} https://{d}' for d in (
                      'ebayimg.com', 'ebay.com', 'ebaystatic.com', 'cloudfront.net', 'thredup.com',
                      'vestiairecollective.com', 'googleapis.com', 'googleusercontent.com', 'wantlocker.com',
                      'therealreal.com', 'poshmark.com', '1stdibs.com', 'shopify.com', 'shopifycdn.com')))


def build(site):
    site = site.rstrip('/')
    u = urlparse(site)
    host = u.netloc + (u.path if u.path not in ('', '/') else '')

    sync = read(SRC / 'sync.js').replace('__SITE__', site)
    bookmark = '\n'.join(line.strip() for line in sync.split('\n') if line.strip())
    assert '</script' not in bookmark.lower()

    index = (assemble(SRC / 'home.html').replace('__BMSRC__', bookmark).replace('__SITE__', site)
             .replace('__SUGGEST_URL__', SUGGEST_URL).replace('__SITE_HOST__', host))
    report = assemble(SRC / 'report' / 'page.html').replace('__SITE_HOST__', host).replace('__STAT_URL__', SUGGEST_URL)
    leftover = re.findall(r'\{\{(?:include|json) [^}]+\}\}|__[A-Z_]+__', index + report)
    assert not leftover, f'unfilled markers: {sorted(set(leftover))}'

    DIST.mkdir(exist_ok=True)
    (DIST / 'index.html').write_text(index, encoding='utf-8')
    (DIST / 'report.html').write_text(report, encoding='utf-8')
    (DIST / 'sync.js').write_text(sync, encoding='utf-8')
    shutil.copy(SRC / 'og.png', DIST / 'og.png')

    hdr = ''
    for paths, html, form_action, connect in (
            (['/', '/index.html'], index, 'https://tasteisacoreskill.substack.com', APPS_SCRIPT_HOSTS if SUGGEST_URL else ''),
            (['/report.html', '/report'], report, "'none'", REPORT_CONNECT if SUGGEST_URL else '')):
        for path in paths:
            hdr += path + '\n' + COMMON_HEADERS + '  Content-Security-Policy: ' + csp(html, form_action, connect) + '\n\n'
    hdr += '/sync.js\n  X-Content-Type-Options: nosniff\n  Content-Type: text/plain; charset=utf-8\n'
    (DIST / '_headers').write_text(hdr, encoding='utf-8')
    print('built dist/ for', site)


if __name__ == '__main__':
    build(sys.argv[1] if len(sys.argv) > 1 else 'https://tastereport.pages.dev')
