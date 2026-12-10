"""Make the fake test reports in tests/fixtures/*.json.

    python3 tests/fixtures/make_fixtures.py

Every save here is invented. Photo addresses contain FIXTURE (snapshot.py serves a
generated placeholder) or FIXBROKEN (snapshot.py answers 404), so no test ever
loads a real listing photo.
"""
import json
import random
from pathlib import Path

HERE = Path(__file__).resolve().parent

BRANDS = ['Herve Leger', 'St. John', 'Chanel', 'Jimmy Choo', 'Missoni', 'Oleg Cassini', 'Escada', 'Coach',
          'Ralph Lauren', 'Max Mara', 'Prada', 'Gucci', 'Tory Burch', 'Manolo Blahnik', 'Marvin Richards',
          'Diane von Furstenberg', 'Halston', 'Ann Taylor', 'Vince', 'Frye']
LONG_BRANDS = ['Maison Martin Margiela Artisanal Couture Collection', 'Comme des Garcons Homme Plus Archive',
               'Yves Saint Laurent Rive Gauche Haute Couture Atelier Paris']
COLORS = ['black', 'ivory', 'red', 'navy', 'camel', 'burgundy', 'emerald green', 'leopard', 'pink', 'white',
          'chocolate brown', 'silver', 'light blue', 'plum', 'olive']
FABRICS = ['leather', 'silk', 'cashmere', 'suede', 'wool', 'velvet', 'tweed', 'satin', 'sequin', 'denim',
           'shearling', 'lace', 'mohair', 'linen']
ITEMS = ['knee-high boots', 'pumps', 'loafers', 'ballet flats', 'shoulder bag', 'tote bag', 'clutch',
         'bandage dress', 'slip dress', 'blazer', 'trench coat', 'cardigan', 'turtleneck sweater',
         'pleated skirt', 'wide leg pants', 'blouse', 'tank top', 'mules', 'evening gown', 'fur coat']
DETAILS = ['', '', 'gold hardware', 'fringe', 'cropped', 'monogram', 'beaded', 'fox fur trim', 'mini',
           'quilted', 'vintage', 'pearl buttons', 'belted']
ERAS = ['', '', '', 'vintage 70s', 'vintage 80s', '90s', 'Y2K', '60s mod']

SITES = {
    'eBay': ('https://www.ebay.com/itm/{n}', 'https://i.ebayimg.com/images/g/{m}-{n}/s-l500.jpg'),
    'TheRealReal': ('https://www.therealreal.com/products/fixture-{n}', 'https://product-images.therealreal.com/{m}-{n}.jpg'),
    'Poshmark': ('https://poshmark.com/listing/fixture-{n}', 'https://di2ponv0v5otw.cloudfront.net/posts/{m}-{n}.jpg'),
    'ThredUp': ('https://www.thredup.com/product/women/fixture/{n}', 'https://cf-assets-thredup.thredup.com/assets/{m}-{n}/xlarge.jpg'),
    'Vestiaire': ('https://www.vestiairecollective.com/fixture-{n}.shtml', 'https://images.vestiairecollective.com/images/{m}-{n}.jpg'),
    'Locker': ('https://www.wantlocker.com/items/fixture-{n}', 'https://storage.googleapis.com/locker-images/{m}-{n}'),
}


def items(rng, site, count, photos='ok', prices=(15, 900), brands=BRANDS, long_titles=False, sold_rate=0.05,
          plain=False, start=0):
    url_t, img_t = SITES[site]
    marker = {'ok': 'FIXTURE', 'broken': 'FIXBROKEN'}.get(photos)
    out = []
    for i in range(count):
        n = 100000 + start + i
        if plain:
            title = rng.choice(['Top', 'Shoes', 'Bag', 'Dress', 'Jacket'])
            brand = ''
        else:
            brand = rng.choice(brands)
            parts = [rng.choice(ERAS), brand, rng.choice(COLORS), rng.choice(FABRICS), rng.choice(ITEMS), rng.choice(DETAILS)]
            title = ' '.join(p for p in parts if p)
            if long_titles:
                title = (title + ' Size Small Excellent Condition Rare Collectible Runway Piece With Original Tags And Dust Bag ') * 3
        lo, hi = prices
        price = '' if prices == (0, 0) else '$%.2f' % rng.uniform(lo, hi)
        it = {'title': title.strip()[:300], 'price': price, 'url': url_t.format(n=n),
              'date': '2026-%02d-%02d' % (rng.randint(1, 11), rng.randint(1, 28))}
        if brand and site in ('TheRealReal', 'Vestiaire'):
            it['brand'] = brand
        if marker:
            it['image'] = img_t.format(m=marker, n=n)
        if rng.random() < sold_rate:
            it['sold'] = True
        out.append(it)
    return out


def sync(source, its, kind='saves'):
    return {'app': 'tastereport', 'version': 7, 'source': source, 'kind': kind,
            'syncedAt': '2026-11-29T18:00:00.000Z', 'items': its}


def fixture(name, syncs):
    data = {'tastereport.syncs.v1': syncs, 'tastereport.nameAsked': '1'}
    (HERE / f'{name}.json').write_text(json.dumps(data, indent=1) + '\n')


def main():
    r = random.Random(2026)
    fixture('tiny-ebay', [sync('eBay', items(r, 'eBay', 12))])
    fixture('bare-minimum', [sync('Poshmark', items(r, 'Poshmark', 3, photos=None, prices=(0, 0), plain=True))])
    fixture('no-photos', [sync('ThredUp', items(r, 'ThredUp', 45, photos=None))])
    fixture('broken-photos', [
        sync('eBay', items(r, 'eBay', 40, photos='broken')),
        sync('TheRealReal', items(r, 'TheRealReal', 30, photos='broken', start=1000)),
        sync('Poshmark', items(r, 'Poshmark', 20, photos='broken', start=2000)),
        sync('eBay', items(r, 'eBay', 4, photos='broken', prices=(20, 60), start=3000), kind='purchases')])
    fixture('long-names', [
        sync('Vestiaire', items(r, 'Vestiaire', 25, brands=LONG_BRANDS, long_titles=True, prices=(5000, 250000))),
        sync('eBay', items(r, 'eBay', 15, brands=LONG_BRANDS, long_titles=True, start=1000)),
        sync('eBay', items(r, 'eBay', 6, brands=LONG_BRANDS, long_titles=True, prices=(100, 4000), start=2000), kind='purchases')])
    fixture('mostly-purchases', [
        sync('eBay', items(r, 'eBay', 8)),
        sync('eBay', items(r, 'eBay', 40, prices=(10, 120), start=1000), kind='purchases')])
    fixture('mostly-locker', [
        sync('Locker', items(r, 'Locker', 120)),
        sync('eBay', items(r, 'eBay', 10, start=1000))])
    fixture('full-mix', [
        sync('eBay', items(r, 'eBay', 140, sold_rate=0.12)),
        sync('TheRealReal', items(r, 'TheRealReal', 90, prices=(80, 6000), start=1000)),
        sync('Vestiaire', items(r, 'Vestiaire', 40, prices=(60, 3000), start=2000)),
        sync('Poshmark', items(r, 'Poshmark', 60, prices=(10, 300), start=3000)),
        sync('ThredUp', items(r, 'ThredUp', 50, prices=(8, 150), start=4000)),
        sync('Locker', items(r, 'Locker', 30, start=5000)),
        sync('eBay', items(r, 'eBay', 12, prices=(15, 200), start=6000), kind='purchases')])
    print('wrote', len(list(HERE.glob('*.json'))), 'fixtures')


if __name__ == '__main__':
    main()
