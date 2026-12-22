"""python app2.py ship|rollback <commit>: copy the repo's c3d hair + gn3d to the TV's phone copy (static)"""
import sys,os,shutil,hashlib,urllib.request,datetime
A=r'C:\stacks\lavi-game-night\public\app2'; H=os.path.dirname(os.path.abspath(__file__)); BF=os.path.join(H,'before-app2'); LOCK=r'C:\Users\Jen\game-night\_work\tv-grade\TV_SHIP_LOCK.txt'
T=['creBeatriceCurls','nimxxShort','upLongWavyBangs','whiteBun','zepBratzCurls','zepBratzCurlsS','zepWavyBangsS']
F=[f'c3d/char/hair/{t}.webp' for t in T]+[f'c3d/char/hair/{t}.glb' for t in T]+[f'c3d/char/hair/lite/{t}.glb' for t in T]+['c3d/char/hair/hair.json','c3d/games/gn3d.js']+sys.argv[3:]
P=lambda r,f: os.path.join(r,*f.split('/')); md=lambda b: hashlib.md5(b).hexdigest()
if os.path.exists(LOCK): sys.exit('LOCKED '+open(LOCK).read())
N={}
if sys.argv[1]=='ship':
    for f in F: N[f]=urllib.request.urlopen(f'https://raw.githubusercontent.com/jenn0217-byte/game-night/{sys.argv[2]}/{f}',timeout=60).read()
open(LOCK,'w').write('character look app2 '+str(datetime.datetime.now()))
try:
    for f in F:
        if sys.argv[1]=='ship':
            if os.path.exists(P(A,f)) and not os.path.exists(P(BF,f)): os.makedirs(os.path.dirname(P(BF,f)),exist_ok=True); shutil.copyfile(P(A,f),P(BF,f))
            open(P(A,f)+'.tmp','wb').write(N[f]); os.replace(P(A,f)+'.tmp',P(A,f))
        elif os.path.exists(P(BF,f)): shutil.copyfile(P(BF,f),P(A,f))
finally: os.remove(LOCK)
print('done',len(F),'health',urllib.request.urlopen('http://127.0.0.1:8094/health',timeout=20).status,'gn3d',md(urllib.request.urlopen('http://127.0.0.1:8094/app2/c3d/games/gn3d.js',timeout=20).read()))
