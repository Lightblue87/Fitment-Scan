# Erzeugt PWA- und iOS-Icons aus dem freigegebenen App-Icon.
# Aufruf: python3 -I scripts/generate-icons.py assets/brand/fitmentscan-icon.webp public/icons
import sys
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
# Bounding box of the dark rounded square
gray = im.convert('L').point(lambda v: 255 if v < 200 else 0)
bbox = gray.getbbox()
icon = im.crop(bbox)
w, h = icon.size
side = max(w, h)
sq = Image.new('RGBA', (side, side), (255, 255, 255, 255))
sq.paste(icon, ((side - w) // 2, (side - h) // 2))
BG = (12, 14, 20, 255)
# 'any' variant: white corners -> transparent
anyv = sq.copy()
for c in [(0, 0), (side - 1, 0), (0, side - 1), (side - 1, side - 1)]:
    ImageDraw.floodfill(anyv, c, (0, 0, 0, 0), thresh=225)
# full-bleed variant: white corners -> background colour
from PIL import ImageFilter
BG = (13, 16, 22, 255)
mask = Image.new('L', (side, side), 0)
ImageDraw.Draw(mask).rounded_rectangle((14, 14, side - 15, side - 15), radius=300, fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(8))
full = Image.composite(sq, Image.new('RGBA', (side, side), BG), mask).convert('RGB')
def save(img, size, name):
    img.resize((size, size), Image.LANCZOS).save(f'{out}/{name}', optimize=True)
save(anyv, 192, 'icon-192.png')
save(anyv, 512, 'icon-512.png')
save(anyv, 32, 'favicon-32.png')
save(full, 180, 'apple-touch-icon.png')
# maskable: content scaled to 72 % so brackets stay inside the 80 % safe zone
canvas = Image.new('RGB', (512, 512), BG[:3])
inner = full.resize((int(512 * 0.72),) * 2, Image.LANCZOS)
off = (512 - inner.size[0]) // 2
canvas.paste(inner, (off, off))
canvas.save(f'{out}/icon-maskable-512.png', optimize=True)
print('bbox', bbox)
