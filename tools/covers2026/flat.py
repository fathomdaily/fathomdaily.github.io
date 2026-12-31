# Printed and handmade covers, one look each: python3 flat.py [name ...]  -> name.svg, then shot.js makes the png
import math,random,sys
W,H=2400,1500
def out(n,body,defs=''):open(n+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs>{defs}</defs>{body}</svg>')
def leap():  # sixty seconds, and one more
    ex=(1407,750);b=f'<rect width="{W}" height="{H}" fill="#ffc81f"/>'
    for r in range(6):
        for c in range(10):
            x=267+c*207.3;y=232+r*207.3;dx,dy=x-ex[0],y-ex[1];d=math.hypot(dx,dy);push=88*math.exp(-(d/300)**2);k=push/max(d,1);x+=dx*k;y+=dy*k
            s=1-.24*math.exp(-(d/215)**2);a=math.degrees(math.atan2(dy,dx));b+=f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{78*s:.1f}" ry="78" transform="rotate({a:.1f} {x:.1f} {y:.1f})" fill="#17130f"/>'
    out('leap-second',b+f'<circle cx="{ex[0]}" cy="{ex[1]}" r="78" fill="#f0371f"/>')
def piraha():  # a canoe leaving the picture
    r=random.Random(3);b=f'<rect width="{W}" height="{H}" fill="#9fd9bf"/>';tip=(2050,560);ang=math.radians(-9)
    ux,uy=math.cos(ang),math.sin(ang);nx,ny=-uy,ux
    for s in(-1,1):
        for i in range(30):  # feathers of the wake
            st=30+i*88;ac=12+st*.27;L=90+st*.30;w=6+min(30,st*.021);p=[]
            for j in range(25):
                t=j/24;al=-st-(t-.35)*L;a2=s*(ac+(t-.35)*L*.80+7*math.sin(t*5+i));p.append((tip[0]+ux*al+nx*a2,tip[1]+uy*al+ny*a2,w*math.sin(math.pi*t)**.7/2))
            b+='<path d="M'+'L'.join(f'{x+nx*q:.0f} {y+ny*q:.0f}' for x,y,q in p)+'L'+'L'.join(f'{x-nx*q:.0f} {y-ny*q:.0f}' for x,y,q in p[::-1])+'Z" fill="#fdf8ea"/>'
    g='<path d="M-40 0C60 -62 210 -92 420 -96L1100 -96V96H420C210 92 60 62 -40 0Z" fill="#7b2d1c"/><path d="M34 0C120 -44 240 -66 430 -70L1100 -70V70H430C240 66 120 44 34 0Z" fill="#4a160e"/><rect x="292" y="-78" width="40" height="156" fill="#a8452c"/>'
    b+=f'<g transform="translate({tip[0]} {tip[1]}) rotate(-9)">{g}</g>';out('piraha',b)
def wolb():  # ninety-nine ladies and a gentleman
    r=random.Random(8);b=f'<rect width="{W}" height="{H}" fill="#f4ead2"/>'
    fem=['#d9512c','#e8842c','#c93b4a','#eda63a','#b8412f','#e06a4f'];n=0;male=61
    for row in range(8):
        k=13 if row%2==0 else 12
        for c in range(k):
            x=1200+(c-(k-1)/2)*174;y=122+row*179.5;m=n==male;n+=1;f='#1d3fd6' if m else r.choice(fem);e='#0b1450' if m else '#4a1d1a';w='#ffffff' if m else '#f9dfae';o=r.uniform(-5,5);sx=r.uniform(.94,1.06)
            wing=f'<path d="M4 -14C22 -62 62 -84 80 -70C90 -56 74 -18 50 -4C34 2 14 0 4 -4Z" fill="{f}"/><path d="M4 -2C26 -2 54 4 60 26C62 50 40 64 26 52C14 42 6 22 4 8Z" fill="{f}"/><path d="M80 -70C90 -56 74 -18 50 -4C62 -24 72 -48 68 -72C74 -74 78 -73 80 -70Z" fill="{e}"/><path d="M60 26C62 50 40 64 26 52C42 54 52 42 52 18C57 20 59 22 60 26Z" fill="{e}"/><ellipse cx="46" cy="-38" rx="{13 if m else 8}" ry="{9 if m else 5}" transform="rotate(-38 46 -38)" fill="{w}"/><circle cx="36" cy="26" r="{10 if m else 5}" fill="{w}"/>'
            body=f'<path d="M0 -28C6 -20 6 20 0 44C-6 20 -6 -20 0 -28Z" fill="{e}"/><path d="M-1 -26C-6 -44 -14 -54 -22 -58M1 -26C6 -44 14 -54 22 -58" stroke="{e}" stroke-width="2.6" fill="none"/>'
            one=f'{wing}<g transform="scale(-1 1)">{wing}</g>{body}';sh=one
            import re as _r
            sh=_r.sub(r'(fill|stroke)="#[0-9a-f]{6}"',r'\1="#b9a67c"',one)
            b+=f'<g transform="translate({x+7:.0f} {y+11:.0f}) rotate({o:.1f}) scale({sx:.2f} 1)" opacity=".55">{sh}</g><g transform="translate({x:.0f} {y:.0f}) rotate({o:.1f}) scale({sx:.2f} 1)">{one}<circle cy="-8" r="5" fill="#e9e4d8" stroke="#6b655c" stroke-width="1.5"/></g>'
    out('wolbachia',b);print('butterflies',n)
def kuru():  # knitting, with one stitch gone wrong
    r=random.Random(5);b=f'<rect width="{W}" height="{H}" fill="#3f7fa8"/>';cx,cy=1546,640;dx,dy=66,50
    for j in range(-1,33):
        for i in range(-1,39):
            x=i*dx;y=j*dy;d=math.hypot((x-cx)/1.0,(y-cy)/.9);k=math.exp(-(d/215)**2.2);bad=k>.965
            rot=k*150*(1 if (i+j)%2 else -1)+k*60*math.sin(i*2.1+j*1.7);ox=k*26*math.sin(j*1.9+i);oy=k*22*math.cos(i*2.3-j)
            t=max(0,min(1,(k-.10)/.8));A=(166,212,236);B=(232,52,60);C=tuple(round(A[q]+(B[q]-A[q])*t) for q in range(3));u=r.uniform(-7,7);C=tuple(max(0,min(255,round(v+u))) for v in C);D=tuple(round(v*.66) for v in C);E_=tuple(min(255,round(v+(255-v)*.38)) for v in C)
            h=lambda c:'#%02x%02x%02x'%c
            leg=f'<path d="M0 30C-10 24 -38 -10 -34 -30C-30 -42 -14 -38 -8 -24C-2 -8 2 10 0 30Z" fill="{h(C)}" stroke="{h(D)}" stroke-width="3"/><path d="M-27 -26C-26 -10 -14 8 -5 18M-19 -30C-18 -14 -9 2 -3 12" stroke="{h(E_)}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".75"/><path d="M-30 -14C-22 4 -12 16 -4 24" stroke="{h(D)}" stroke-width="2" fill="none" opacity=".6"/>'
            b+=f'<g transform="translate({x+ox:.1f} {y+oy:.1f}) rotate({rot:.1f})">{leg}<g transform="scale(-1 1)">{leg}</g></g>'
    out('kuru',b)
def eel():  # half a heart
    P=[]
    def bz(a,b_,c,d,n=70):
        for i in range(n):
            t=i/n;P.append(tuple((1-t)**3*a[q]+3*(1-t)**2*t*b_[q]+3*(1-t)*t*t*c[q]+t**3*d[q] for q in(0,1)))
    bz((1172,520),(1150,250),(890,120),(700,230));bz((700,230),(480,360),(500,690),(730,930));bz((730,930),(900,1105),(1090,1200),(1186,1400));P.append((1186,1400))
    n=len(P);L=[];R_=[];fin=[]
    for i,(x,y) in enumerate(P):
        a=P[max(0,i-1)];c=P[min(n-1,i+1)];tx,ty=c[0]-a[0],c[1]-a[1];l=math.hypot(tx,ty);tx/=l;ty/=l;t=i/(n-1);w=62*(min(1,.45+.55*(t/.035)**.5) if t<.035 else 1)*(1 if t<.55 else max(.0,1-((t-.55)/.45)**1.7));L.append((x+ty*w,y-tx*w));R_.append((x-ty*w,y+tx*w));f=w+(30*math.sin(math.pi*min(1,(t-.16)/.84))**.8 if t>.16 else 0);fin.append((x-ty*f,y+tx*f));
        if i==9:eye=(x-ty*22,y+tx*22)
        if i==15:g=(x,y,tx,ty)
    pt=lambda q:'L'.join(f'{x:.1f} {y:.1f}' for x,y in q);b=f'<rect width="{W}" height="{H}" fill="#ffb3c1"/>'
    b+=f'<path d="M{pt(P[30:])}L{pt(fin[30:][::-1])}Z" fill="#5a1130"/><path d="M{pt(L)}L{pt(R_[::-1])}Z" fill="#8f1740"/>'
    inner=[(x*.35+a*.65,y*.35+c*.65) for (x,y),(a,c) in zip(P,L)];b+=f'<path d="M{pt(L[10:-6])}L{pt(inner[10:-6][::-1])}Z" fill="#e8506e"/>'
    x,y,tx,ty=g;b+=f'<path d="M{x+ty*30:.0f} {y-tx*30:.0f}Q{x+tx*26:.0f} {y+ty*26:.0f} {x-ty*24:.0f} {y+tx*24:.0f}" stroke="#5a1130" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="{eye[0]:.0f}" cy="{eye[1]:.0f}" r="13" fill="#fff4e6"/><circle cx="{eye[0]+2:.0f}" cy="{eye[1]:.0f}" r="6.500" fill="#2a0716"/>';out('eel',b)
def hans():  # homework
    d='<filter id="c" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 4.300" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="s"/><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="9" result="w"/><feDisplacementMap in="s" in2="w" scale="12"/></filter><filter id="b"><feGaussianBlur stdDeviation="38"/></filter>'
    s='fill="none" stroke="#f6f3e6" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"'
    b=f'<rect width="{W}" height="{H}" fill="#2f6b4f"/><g filter="url(#b)" fill="none" stroke="#e9f3e6" stroke-linecap="round" opacity=".10"><path d="M200 300C700 180 1200 420 1900 260" stroke-width="150"/><path d="M300 1200C900 1330 1500 1080 2200 1240" stroke-width="170"/><path d="M1500 640C1750 560 2000 700 2250 620" stroke-width="110"/></g><g filter="url(#c)"><g {s}><path d="M322 604C372 540 486 548 486 640C486 706 426 730 384 732C450 730 510 768 506 846C500 944 372 960 314 884"/><path d="M640 752H836M738 654V850"/><path d="M1056 736C968 700 976 560 1066 556C1158 554 1166 690 1066 738C946 790 960 944 1070 946C1186 946 1190 794 1056 736Z"/><path d="M1290 704H1480M1290 806H1480"/></g>'
    hoof='M1712 990C1640 880 1626 700 1690 594C1752 500 1950 490 2020 588C2092 694 2078 876 2010 990L1934 962C1980 860 1990 740 1944 662C1906 604 1802 606 1766 664C1722 742 1738 862 1788 962Z'
    b+=f'<path d="{hoof}" fill="#f6f3e6"/></g><g fill="#2f6b4f">'+''.join(f'<ellipse cx="{x}" cy="{y}" rx="8" ry="15" transform="rotate({a} {x} {y})"/>' for x,y,a in((1690,850,-6),(1682,750,4),(1706,656,24),(2016,656,-24),(2038,750,-4),(2032,850,6)))+'</g>';out('clever-hans',b,d)
F=dict(leap=leap,piraha=piraha,wolb=wolb,kuru=kuru,eel=eel,hans=hans)
for k in sys.argv[1:] or F:F[k]()
