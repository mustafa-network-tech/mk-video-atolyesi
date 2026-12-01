"""Görünüm/film/4K testleri için üç örnek fotoğraf üretir (test-results/ altına):
  nature.jpg   - gerçek bir ağaç/su sahnesi (Windows ile gelen göl manzarası; yaprak ve su ayrıntısı)
  lowlight.jpg - aynı sahnenin düşük ışıklı, gürültülü sürümü
  portrait.jpg - SENTETİK portre: ten, saç telleri, ince ayrıntı. Gerçek portre fotoğrafı değildir;
                 gerçek bir portreyle denemek için bu dosyayı kendi fotoğrafınızla değiştirin.
Kullanım: python tests/fixtures2.py"""
from pathlib import Path
import random, math
from PIL import Image, ImageDraw, ImageFilter, ImageChops

root = Path(__file__).resolve().parent.parent / 'test-results'
root.mkdir(exist_ok=True)

# 1) Doğa
src = Image.open('C:/Windows/Web/Wallpaper/ThemeB/img29.jpg').convert('RGB') if Path('C:/Windows/Web/Wallpaper/ThemeB/img29.jpg').exists() else Image.open('C:/Windows/Web/Wallpaper/ThemeC/img29.jpg').convert('RGB')
src.save(root / 'nature.jpg', quality=92)

# 2) Düşük ışık: ~3 stop karart, mavi ton, yüksek ISO benzeri gürültü
dark = src.point(lambda v: int((v / 255.0) ** 1.0 * 255 * 0.22))
r, g, b = dark.split()
dark = Image.merge('RGB', (r.point(lambda v: int(v * .85)), g.point(lambda v: int(v * .95)), b.point(lambda v: min(255, int(v * 1.15)))))
noise = Image.effect_noise(dark.size, 14).convert('RGB')
dark = ImageChops.add(dark, noise, scale=1, offset=-128)
dark.save(root / 'lowlight.jpg', quality=90)

# 3) Sentetik portre (dikey 2400 x 3600)
W, H = 2400, 3600
rnd = random.Random(5)
img = Image.new('RGB', (W, H))
d = ImageDraw.Draw(img)
for y in range(H):
    t = y / H
    d.line([(0, y), (W, y)], fill=(int(104 - 40 * t), int(110 - 42 * t), int(120 - 44 * t)))
d.ellipse([200, 2650, 2200, 4400], fill=(38, 46, 62))                         # omuz
d.rectangle([980, 2200, 1420, 2750], fill=(186, 136, 108))                    # boyun
face = Image.new('RGB', (W, H), (0, 0, 0)); fd = ImageDraw.Draw(face)
fd.ellipse([700, 760, 1700, 2360], fill=(226, 176, 146))                      # yüz
shade = Image.radial_gradient('L').resize((W, H)).point(lambda v: int(v * .55))
mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).ellipse([700, 760, 1700, 2360], fill=255)
dark_skin = Image.new('RGB', (W, H), (176, 120, 96))
face = Image.composite(Image.composite(dark_skin, face, shade), face, mask)
img.paste(face, (0, 0), mask)
d = ImageDraw.Draw(img)
d.ellipse([690, 640, 1710, 1500], fill=(52, 36, 28))                          # saç
for k in range(2600):                                                           # ince saç telleri
    x = rnd.randint(660, 1740); y = rnd.randint(620, 1500)
    ang = rnd.uniform(-.5, .5) + math.pi / 2
    ln = rnd.randint(40, 160)
    c = rnd.choice([(36, 24, 18), (74, 52, 38), (92, 66, 48), (28, 18, 14)])
    d.line([(x, y), (x + math.cos(ang) * ln * .3, y + math.sin(ang) * ln)], fill=c, width=2)
d.ellipse([940, 1380, 1100, 1450], fill=(246, 244, 240)); d.ellipse([1300, 1380, 1460, 1450], fill=(246, 244, 240))   # gözler
d.ellipse([1000, 1380, 1050, 1450], fill=(58, 40, 30)); d.ellipse([1360, 1380, 1410, 1450], fill=(58, 40, 30))
d.line([(900, 1320), (1120, 1305)], fill=(60, 42, 32), width=14); d.line([(1280, 1305), (1500, 1320)], fill=(60, 42, 32), width=14)  # kaşlar
d.polygon([(1200, 1480), (1150, 1760), (1250, 1760)], fill=(206, 152, 124))   # burun
d.ellipse([1070, 1900, 1330, 1990], fill=(190, 104, 104))                     # dudak
img = img.filter(ImageFilter.GaussianBlur(1.2))
img = ImageChops.add(img, Image.effect_noise((W, H), 7).convert('RGB'), scale=1, offset=-128)
img.save(root / 'portrait.jpg', quality=92)
print('nature.jpg, lowlight.jpg, portrait.jpg hazır:', [p.stat().st_size // 1024 for p in (root / 'nature.jpg', root / 'lowlight.jpg', root / 'portrait.jpg')], 'KB')
