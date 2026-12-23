"""assets altındaki görsellerden sceneArt.ts ve art kaydını üretir."""
import os,glob
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
S=['gida','tekstil','mobilya','elektronik','otomotiv','kozmetik','tarim','yapi']
o="import type { ImageProps } from 'expo-image';\n\nimport type { SectorId } from '@/game/types';\n\ntype Src = ImageProps['source'];\n\n/** Sektör → aşama → [hareketli, sabit]. Görseller tools/gorsel altındaki Blender betikleriyle üretilir. */\nexport const SCENES: Record<SectorId, [Src, Src][]> = {\n"
eksik=[]
for s in S:
    o+=f'  {s}: [\n'
    for i in range(6):
        if not os.path.exists(f'{R}/assets/sahne/{s}-{i}.webp'): eksik.append(f'{s}-{i}')
        o+=f"    [require('../../assets/sahne/{s}-{i}.webp'), require('../../assets/sahne/{s}-{i}-sabit.webp')],\n"
    o+='  ],\n'
open(R+'/src/ui/sceneArt.ts','w').write(o+'};\n')
a="import type { ImageProps } from 'expo-image';\n\ntype Src = ImageProps['source'];\n\n/** Ad → [hareketli, sabit]; tek kareliklerde ikisi aynıdır */\nexport const ART: Record<string, [Src, Src]> = {\n"
for d in ('olay','varlik'):
    for f in sorted(glob.glob(f'{R}/assets/{d}/*.webp')):
        b=os.path.basename(f)[:-5]
        if b.endswith('-sabit'): continue
        p=f"require('../../assets/{d}/{b}.webp')"; q=f"require('../../assets/{d}/{b}-sabit.webp')" if os.path.exists(f'{R}/assets/{d}/{b}-sabit.webp') else p
        a+=f"  '{b}': [{p}, {q}],\n"
open(R+'/src/ui/artFiles.ts','w').write(a+'};\n'); print('eksik sahne:',eksik)
