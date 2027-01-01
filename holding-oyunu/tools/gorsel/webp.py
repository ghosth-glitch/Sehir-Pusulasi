"""Kareleri hareketli WebP + sabit WebP'ye çevirir; bitmiş ve değişmemiş olanı atlar."""
import sys,os,glob
from PIL import Image
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets')
K=os.environ.get('KARE_KOK','.')
def yap(d,out,n,q,ms,still):
    fs=sorted(glob.glob(d+'/*.png'))
    if len(fs)<n: return
    p=f'{out}/{os.path.basename(d).replace("mentor_mutlu","mentor-mutlu")}.webp'
    os.makedirs(out,exist_ok=True)
    if os.path.exists(p) and os.path.getmtime(p)>os.path.getmtime(fs[-1]): return
    im=[Image.open(f) for f in fs]; g=p+'.yarim'
    if n==1: im[0].save(g,'WEBP',quality=88,method=6)
    else: im[0].save(g,'WEBP',save_all=True,append_images=im[1:],duration=ms,loop=0,quality=q,method=4,minimize_size=False,allow_mixed=False,alpha_quality=80)
    os.replace(g,p)  # yarım dosya hiç görünmesin
    if still: im[min(8,n-1)].save(p.replace('.webp','-sabit.webp'),quality=80,method=6)
    print(os.path.basename(p),os.path.getsize(p)//1024,'KB',flush=True)
q=int(sys.argv[1]) if len(sys.argv)>1 else 55
for d in sorted(glob.glob(K+'/KARE/*')): yap(d,A+'/sahne',30,q,83,True)
for d in sorted(glob.glob(K+'/KARE_OLAY/*')):
    b=os.path.basename(d); n=1 if b.startswith(('varlik','yasam')) else 30 if b.startswith('mentor') else 24
    yap(d,A+'/'+('varlik' if n==1 else 'olay'),n,60,83,n>1)
