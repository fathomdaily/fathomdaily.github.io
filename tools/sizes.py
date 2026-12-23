# Makes the smaller copies of every cover: small/ for the pages, share/ for link previews.
# Run after adding a cover: python3 tools/sizes.py (needs Pillow)
from PIL import Image
from pathlib import Path
d = Path(__file__).parent.parent / 'assets/covers'
for sub in ('small', 'share'):
    (d / sub).mkdir(exist_ok=True)
for f in sorted(d.glob('*.jpg')):
    im = Image.open(f).convert('RGB')
    im.resize((1400, round(1400 * im.height / im.width)), Image.LANCZOS).save(d / 'small' / f.name, quality=82, optimize=True, progressive=True)
    h = round(im.width * 630 / 1200)
    y = (im.height - h) // 2
    im.crop((0, y, im.width, y + h)).resize((1200, 630), Image.LANCZOS).save(d / 'share' / f.name, quality=82, optimize=True)
