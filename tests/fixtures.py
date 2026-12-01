"""Test medyasını üretir: dört yerel fotoğraf ve işaret sesli ses dosyaları.
Kullanım: python tests/fixtures.py   (çıktılar test-results/ altına yazılır)"""
from pathlib import Path
import shutil, wave, math, struct

root = Path(__file__).resolve().parent.parent / 'test-results'
root.mkdir(exist_ok=True)

# Fotoğraflar: Windows ile gelen duvar kâğıtları. Başka sistemde bu yolları değiştirin.
for i, src in enumerate(['C:/Windows/Web/Screen/img100.jpg', 'C:/Windows/Web/Screen/img103.jpg',
                         'C:/Windows/Web/Screen/img105.jpg', 'C:/Windows/Web/Screen/img104.jpg']):
    shutil.copy(src, root / f'photo{i + 1}.jpg')

RATE = 24000


def sync_track(name, seconds, marks):
    """Hafif bir zemin tonu ve belirtilen anlarda 0,2 saniyelik güçlü işaret sesi (880 Hz)."""
    with wave.open(str(root / name), 'wb') as out:
        out.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        for sec in range(seconds):
            block = []
            for j in range(RATE):
                t = sec + j / RATE
                tone = .035 * math.sin(2 * math.pi * 220 * t)
                if any(m <= t < m + .2 for m in marks):
                    tone += .5 * math.sin(2 * math.pi * 880 * t)
                block.append(struct.pack('<h', int(tone * 32767)))
            out.writeframes(b''.join(block))


def music_loop(name, seconds):
    """Döngüye uygun kısa müzik: tam periyotla biten iki ton."""
    with wave.open(str(root / name), 'wb') as out:
        out.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        frames = [struct.pack('<h', int((.12 * math.sin(2 * math.pi * 330 * i / RATE) + .08 * math.sin(2 * math.pi * 440 * i / RATE)) * 32767))
                  for i in range(RATE * seconds)]
        out.writeframes(b''.join(frames))


sync_track('sync-10s.wav', 10, [.1, 5.0, 9.5])
sync_track('sync-120s.wav', 120, [.1, 30.1, 70.1, 119.1])
sync_track('sync-240s.wav', 240, [.1, 60.0, 120.0, 180.0, 239.0])
music_loop('music-loop.wav', 3)
print('Dört fotoğraf, 10/120/240 saniyelik işaretli anlatım ve döngülü müzik hazır.')
