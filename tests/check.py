"""Screenshot the sample and every test report, then compare against an earlier run.

    python tests/check.py OUT_DIR [--dist DIR] [--against EARLIER_OUT_DIR] [--only NAME,NAME]

Each report goes in OUT_DIR/<name>/ (see snapshot.py). With --against, prints
every screenshot and slide whose rendered HTML changed. Exit code 1 when
anything differs.
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PY = sys.executable


def names():
    return ['sample'] + sorted(p.stem for p in (ROOT / 'tests' / 'fixtures').glob('*.json'))


def shoot(out, dist, only, workers=4):
    from concurrent.futures import ThreadPoolExecutor

    def one(name):
        cmd = [PY, str(ROOT / 'tests' / 'snapshot.py'), str(out / name)]
        if name != 'sample':
            cmd += ['--fixture', name]
        if dist:
            cmd += ['--dist', dist]
        return name, subprocess.run(cmd, capture_output=True, text=True)

    todo = [n for n in names() if not only or n in only]
    with ThreadPoolExecutor(workers) as pool:  # each report runs in its own browser
        for name, res in pool.map(one, todo):
            first = (res.stdout.strip().splitlines() or [res.stderr.strip()[-300:]])[0]
            print(f'{name:18} {first}', flush=True)
            if res.returncode:
                print(res.stderr[-2000:])


def split_dom(text):
    parts = {}
    for chunk in text.split('<!-- ')[1:]:
        head, _, body = chunk.partition(' -->\n')
        parts[head] = body
    return parts


def compare(a, b):
    from PIL import Image, ImageChops
    diffs = []
    for d in sorted(p for p in a.iterdir() if p.is_dir()):
        e = b / d.name
        if not e.exists():
            diffs.append(f'{d.name}: missing in {b}')
            continue
        ours, theirs = sorted(x.name for x in d.glob('*.png')), sorted(x.name for x in e.glob('*.png'))
        if ours != theirs:
            diffs.append(f'{d.name}: different screens: only new {sorted(set(ours) - set(theirs))}, only old {sorted(set(theirs) - set(ours))}')
        for f in sorted(set(ours) & set(theirs)):
            x, y = Image.open(d / f).convert('RGB'), Image.open(e / f).convert('RGB')
            if x.size != y.size:
                diffs.append(f'{d.name}/{f}: size {x.size} vs {y.size}')
                continue
            diff = ImageChops.difference(x, y)
            box = diff.getbbox()
            if box:
                # Noise rule: a fading scrollbar can move a few pixels by a few shades between
                # identical runs. Flag any strong pixel change, or more than 100 changed pixels.
                strong = max(m for _, m in diff.getextrema()) > 40
                changed = sum(1 for p in diff.crop(box).getdata() if max(p) > 0)
                if strong or changed > 100:
                    diffs.append(f'{d.name}/{f}: pixels differ in {box} ({changed} pixels)')
        dn, do = split_dom((d / 'dom.html').read_text()), split_dom((e / 'dom.html').read_text())
        for k in sorted(set(dn) | set(do)):
            if dn.get(k) != do.get(k):
                diffs.append(f'{d.name}: slide HTML differs: {k}')
        en, eo = (d / 'errors.txt').read_text(), (e / 'errors.txt').read_text()
        if en != eo:
            diffs.append(f'{d.name}: errors.txt differs')
    print('\n'.join(diffs) or 'no differences')
    return not diffs


if __name__ == '__main__':
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    opt = lambda k: args[args.index(k) + 1] if k in args else None
    out = Path(args[0])
    only = set(opt('--only').split(',')) if opt('--only') else None
    shoot(out, opt('--dist'), only)
    if opt('--against') and not compare(out, Path(opt('--against'))):
        sys.exit(1)
