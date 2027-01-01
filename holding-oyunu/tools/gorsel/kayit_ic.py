"""assets/ic altındaki oda ve sprite görsellerinden src/ui/sim/roomArt.ts dosyasını üretir."""
import glob, os
from PIL import Image, ImageChops
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
def rows(pattern, path):
    out = ''
    for f in sorted(glob.glob(f'{R}/assets/ic/{pattern}')):
        b = os.path.basename(f)
        out += f"  '{b[:-5]}': require('../../../assets/ic/{path}{b}'),\n"
    return out
o = "import type { ImageProps } from 'expo-image';\n\ntype Src = ImageProps['source'];\n\n/** tools/gorsel/kayit_ic.py üretir. Oda adı: sektör-m0..3 (mağaza), sektör-u0..2 (üretim); '-on' ekli olanlar ön katmandır. */\n"
o += 'export const ROOM_ART: Record<string, Src | undefined> = {\n' + rows('*.webp', '') + '};\n\nexport const SPRITE_ART: Record<string, Src | undefined> = {\n' + rows('sprite/*.webp', 'sprite/') + '};\n'
o += '\n/** Odanın üst ve alt sınırı (0..1): çevredeki boşluk ekranda kırpılır */\nexport const ROOM_CROP: Record<string, [number, number] | undefined> = {\n'
for f in sorted(glob.glob(f'{R}/assets/ic/*.webp')):
    if f.endswith('-on.webp'): continue
    im = Image.open(f).convert('RGB')
    box = ImageChops.difference(im, Image.new('RGB', im.size, '#0F4442')).convert('L').point(lambda v: 255 if v > 26 else 0).getbbox()
    o += f"  '{os.path.basename(f)[:-5]}': [{max(0, box[1] / im.height - .015):.3f}, {min(1, box[3] / im.height + .015):.3f}],\n"
o += '};\n'
open(R + '/src/ui/sim/roomArt.ts', 'w').write(o)
