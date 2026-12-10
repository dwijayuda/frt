"""Build a local annotated comparison from supplied references and actual browser captures."""

from argparse import ArgumentParser
from base64 import b64encode
from hashlib import sha256
from html import escape
from io import BytesIO
from pathlib import Path

from PIL import Image


BOARDS = [
    (1, 'Perspective, relationships, journal and phone', (0, .065, 1, .94),
     [('journal', None), ('relationships-phone', None), ('what-if', None)],
     'Correspondence with differences',
     'The ruled journal, portrait scope controls and stacked phone view follow the board. The comparison cards use actual executed counts and existing town plates. The sample episode vignettes, quotes and invented progress meters are absent.'),
    (2, 'Riverside pathing and occlusion', (0, .057, .74, .75),
     [('bridge-detail', None), ('desktop', (0, .125, .72, .56))],
     'Stage behavior verified',
     'The bridge crop catches a walking resident behind the near rail. Canonical routes, staging and masks place moving residents above and behind the appropriate layers. The board overlays are authoring guides. The browser crop does not establish coverage of every physical journey.'),
    (3, 'Walking and seated activities', (.379, .11, 1, .55),
     [('bridge-detail', None), ('desktop', (.025, .27, .72, .56))],
     'Core motion visible · expression breadth differs',
     'The delivered artwork has a four-frame walk cycle and drawn seated or standing activity poses. Captures show living poses at actual locations. The eight-example emotion grid exceeds the present game’s visible expression vocabulary.'),
    (4, 'Core resident cast', (0, .12, 1, .92),
     [('directory', (0, .08, 1, .75)), ('perspective', None)],
     'Canonical cast verified',
     'The directory uses the installed names and appearances for all 32 residents, including the canonical wheelchair user and hijab-wearing residents. The roster preserves the game’s authored ages, identities and art versions where the boards differ.'),
    (5, 'Primary Riverside composition', (0, 0, 1, .59),
     [('desktop', (0, 0, 1, .633)), ('phone', (0, 0, 1, .53))],
     'Primary hierarchy matches · art density differs',
     'Brand, labels, time controls, panorama, right-hand resident card and the timeline occupy the same visual hierarchy. The canonical plate and authorized residents give the live view fewer figures and a different building pose than the concept.'),
    (6, 'Alternate Riverside and lower study panels', (0, 0, 1, .98),
     [('desktop', (0, 0, 1, .633)), ('relationships-network', None), ('what-if', None)],
     'Alternate cues represented on separate pages',
     'Playback stays with the map and the timeline follows the panorama. Resident, relationship and what-if studies open independently. The concept’s three lower samples together would compete for room with playable records.'),
    (7, 'Hill Campus and portrait network', (0, .044, 1, .995),
     [('campus', (0, 0, 1, .755)), ('relationships-network', None)],
     'Campus and evidence network verified',
     'The Campus plate, landings and labels retain their canonical geometry. The portrait network uses neutral authorized record links. Sample closeness colors would imply a relationship strength beyond that evidence.'),
    (8, 'Dusk and lantern palette', (0, .046, .79, .44),
     [('night', (0, .1, .72, .68))],
     'Lighting cue only',
     'Riverside night uses cooler shadows with warm practical lights on the existing painting. This is a palette comparison. Night Market and Old Town are future locations in the reference register.'),
    (9, 'Directional record boundary and comparisons', (.287, .526, .852, .99),
     [('relationships-direction', None), ('relationships-reverse', None), ('relationships-cutoff', None)],
     'Direction and cutoff verified',
     'Jun’s and Teo’s records appear in different named scopes, with a visible cutoff band. The scope switch clears old pixels and semantic text. The interface shows the cutoff above the ledger instead of drawing future entries beyond a line.'),
    (10, 'Selected resident, event ribbon and compact phone', (0, 0, 1, .565),
     [('desktop', (0, 0, 1, .633)), ('phone', (0, 0, 1, .53))],
     'Alternative navigation · selected scene cues retained',
     'The selected name marker, portrait, activity and daily event ribbon are live. The accepted wide layout uses the R5 top bar and compact icon navigation. The board’s sidebar and staged conversation bubbles represent a different composition.'),
]


def crop(path, box):
    with Image.open(path) as image:
        actual = image.size
        if box is not None:
            image = image.crop(tuple(round(value * actual[i % 2]) for i, value in enumerate(box)))
        image.thumbnail((800, 610), Image.Resampling.LANCZOS)
        result = BytesIO()
        image.convert('RGB').save(result, 'JPEG', quality=87, optimize=True)
        return 'data:image/jpeg;base64,' + b64encode(result.getvalue()).decode('ascii'), actual


def figure(path, box, label):
    data, _ = crop(path, box)
    return f'<figure><img src="{data}" alt="{escape(label)}"><figcaption>{escape(label)}</figcaption></figure>'


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--references', required=True, type=Path, help='Directory containing the ten image-N.png attachments')
    parser.add_argument('--evidence', required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path)
    parser.add_argument('--browser', default='chromium')
    args = parser.parse_args()
    source = (args.evidence / 'build-source.txt').read_text().split()[0]
    sections = []
    for number, title, reference_box, captures, status, observation in BOARDS:
        reference = args.references / f'image-{number}.png'
        with Image.open(reference) as picture:
            dims = f'{picture.width} × {picture.height}'
        art = figure(reference, reference_box, f'R{number} supplied PNG, applicable region')
        paired = ''.join(figure(args.evidence / f'{args.browser}-{name}.png', box, 'Playable capture · ' + name.replace('-', ' '))
                         for name, box in captures)
        digest = sha256(reference.read_bytes()).hexdigest()
        sections.append(f'<section id="r{number}"><h2>R{number} · {escape(title)}</h2>'
                        f'<p><strong>{escape(status)}</strong></p><p>{escape(observation)}</p>'
                        f'<div class="pair"><div>{art}</div><div>{paired}</div></div>'
                        f'<p class="source">Attachment {dims} · SHA-256 <code>{digest}</code></p></section>')
    css = ('body{margin:0 auto;padding:24px;max-width:1400px;color:#30261b;background:#fffaf0;font:16px/1.5 system-ui,sans-serif}'
           'h1,h2{font-family:Georgia,serif}h1{font-size:2rem}section{margin:2rem 0;padding:1rem;border:1px solid #b99f79;border-radius:12px}'
           '.pair{display:grid;grid-template-columns:1fr 1fr;gap:1rem}.pair>div{min-width:0}figure{margin:0 0 1rem}'
           'img{display:block;max-width:100%;height:auto;border-radius:7px}figcaption,.source{font-size:.85rem}.source{overflow-wrap:anywhere}'
           'a{color:#35551e}@media(max-width:690px){.pair{grid-template-columns:1fr}body{padding:12px}}')
    links = ' · '.join(f'<a href="#r{n}">R{n}</a>' for n in range(1, 11))
    body = ('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>Living Town watercolor board review</title><style>{css}</style><h1>Living Town watercolor board review</h1>'
            f'<p>Candidate <code>{escape(source)}</code> · {escape(args.browser.title())} captures. '
            'The supplied PNGs are visual counterparts of the planning register’s WebP files. Each attachment hash is listed below. '
            'This review compares applicable regions and records differences for maintainer acceptance.</p>'
            f'<nav aria-label="Reference boards">{links}</nav>{"".join(sections)}</html>')
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(body, encoding='utf-8')


if __name__ == '__main__':
    main()
