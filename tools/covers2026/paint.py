# stone-money and solar-storm, painted with numbers
import numpy as np,sys
from PIL import Image,ImageFilter,ImageDraw
W,H=2400,1500;y,x=np.mgrid[0:H,0:W].astype(np.float32)
bl=lambda a,s:np.asarray(Image.fromarray((a.clip(0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(s)),dtype=np.float32)/255
def noise(seed,s,oct=4,ax=1.,ay=1.):
    r=np.random.default_rng(seed);o=np.zeros((H,W),np.float32);amp=1;t=0
    for k in range(oct):
        w,h=max(2,int(W/s*ax*2**k)),max(2,int(H/s*ay*2**k));o+=amp*np.asarray(Image.fromarray(r.random((h+3,w+3),dtype=np.float32)).resize((W,H),Image.BICUBIC));t+=amp;amp*=.5
    return o/t
mix=lambda a,b,t:a+(b-a)*t[...,None]
C=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],np.float32)/255
def stone():  # looking straight down through clear water
    wx=(noise(1,260)-.5)*70;wy=(noise(2,260)-.5)*70;deep=noise(3,900,3)
    im=mix(np.ones((H,W,3),np.float32)*C('17b3bd'),C('5fd9cf'),np.clip((deep-.35)*2.4,0,1))
    X,Y=x+wx*.45-1100,y+wy*.45-830;r=np.hypot(X,Y*1.02)+(noise(5,120)-.5)*34;ring=np.clip((520-r)/16,0,1)*np.clip((r-128)/14,0,1)
    sh=np.clip((560-np.hypot(X-46,Y-60))/60,0,1)*np.clip((np.hypot(X-46,Y-60)-90)/60,0,1);im=mix(im,C('0a7d8d'),sh*.55)
    tex=noise(6,60,5);st=mix(np.ones((H,W,3),np.float32)*C('cfeedd'),C('7fcdc0'),np.clip((tex-.42)*4,0,1));st=mix(st,C('f4fbe9'),np.clip(1-np.abs(r-505)/26,0,1)*.7+np.clip(1-np.abs(r-140)/22,0,1)*.6);im=mix(im,st,ring*.80)
    a=noise(11,170,2);b=noise(12,170,2);w=(np.exp(-(np.abs(a-.5)/.012)**1.0)+np.exp(-(np.abs(b-.5)/.012)**1.0));w=np.maximum(w,.55*np.exp(-np.abs(noise(13,110,2)-.5)/.011));im+=(bl(w*.8,2.2)*.26)[...,None]*np.array([1,1,.94])
    p=Image.fromarray((im.clip(0,1)*255).astype('uint8'));s=Image.new('L',(W,H),0);d=ImageDraw.Draw(s)
    def boat(d,cx,cy,L,B,f,ang=-.5):
        c,sn=np.cos(ang),np.sin(ang);q=[(t,B*(1-abs(t/L)**2.3)) for t in np.linspace(-L,L,50)];q+=[(t,-w_) for t,w_ in q[::-1]];d.polygon([(cx+t*c-w_*sn,cy+t*sn+w_*c) for t,w_ in q],fill=f)
    boat(d,1690+70,560+120,150,29,150);p.paste(Image.new('RGB',(W,H),(6,88,102)),(0,0),s.filter(ImageFilter.GaussianBlur(13)));d=ImageDraw.Draw(p)
    c,sn=np.cos(-.5),np.sin(-.5);R=lambda t,w_:(1690+(t*c-w_*sn)*1.45,560+(t*sn+w_*c)*1.45)
    d.line([R(-30,0),R(-30,62)],fill=(96,44,26),width=6);d.line([R(34,0),R(34,62)],fill=(96,44,26),width=6);d.line([R(-66,64),R(66,64)],fill=(238,200,140),width=12);boat(d,1690,560,150,25,(226,62,40));boat(d,1690,560,124,14,(120,24,20));d.ellipse([1676,546,1704,574],fill=(255,226,160));p.save('stone-money.png')
def solar():  # telegraph poles under the wrong kind of sky
    sky=mix(np.ones((H,W,3),np.float32)*C('2b0a4a'),C('ff4f8b'),np.clip((y/H-.25)/.62,0,1)**1.7);u=x/W
    for k,(col,base,amp,h,s) in enumerate((('38f2a0',.60,.10,.52,21),('b6ff5a',.70,.07,.34,22),('ff7ad1',.42,.09,.42,23),('38f2a0',.46,.12,.44,24))):
        path=base+amp*np.sin(u*6.0+k*1.9)+.05*np.sin(u*15+k);n=noise(s,46,3,1,.0008);v=path-y/H;c=np.where(v>0,np.exp(-v/h*3.0),np.exp(v*70));sky=1-(1-sky.clip(0,1))*(1-(c*np.clip(n*1.9-.38,0,1.2)*(.78 if k!=2 else .5)).clip(0,1)[...,None]*C(col))
    r=np.random.default_rng(5);p=Image.fromarray((sky.clip(0,1)*255).astype('uint8'));S=2;q=Image.new('L',(W*S,H*S),0);d=ImageDraw.Draw(q);hill=[(i*S,int((1330+26*np.sin(i/420)+14*np.sin(i/150+1))*S)) for i in range(0,W+1,8)];d.polygon(hill+[(W*S,H*S),(0,H*S)],fill=255)
    P=[(260,1.0),(1015,.60),(1465,.385),(1742,.255),(1918,.17),(2032,.115)];top=lambda X,k:(X,1345-1080*k)
    for X,k in P:
        a,b=top(X,k);w=17*k;d.polygon([(int((a-w)*S),int(1360*S)),(int((a-w*.7)*S),int(b*S)),(int((a+w*.7)*S),int(b*S)),(int((a+w)*S),int(1360*S))],fill=255)
        for z in(80,190):
            d.line([(int((a-170*k)*S),int((b+z*k)*S)),(int((a+170*k)*S),int((b+z*k)*S))],fill=255,width=max(2,int(20*k*S)))
            for o in(-150,-80,80,150):d.rectangle([int((a+o*k-9*k)*S),int((b+z*k-36*k)*S),int((a+o*k+9*k)*S),int((b+z*k)*S)],fill=255)
    PP=[(-1010,1.66)]+P
    for (X,k),(X2,k2) in zip(PP,PP[1:]):
        for z in(44,154):
            for o in(-150,-80,80,150):
                A=(X+o*k,1345-1080*k+z*k);B=(X2+o*k2,1345-1080*k2+z*k2);pts=[]
                for i in range(41):
                    t=i/40;pts.append((int((A[0]+(B[0]-A[0])*t)*S),int((A[1]+(B[1]-A[1])*t+4*t*(1-t)*110*(k+k2)/2)*S)))
                d.line(pts,fill=255,width=max(2,int(5.5*k2*S)))
    p.paste(Image.new('RGB',(W,H),(18,4,32)),(0,0),q.resize((W,H),Image.LANCZOS));p.save('solar-storm.png')
def soft(a):
    for ax in(0,1):
        for _ in range(2):a=(np.roll(a,1,ax)+2*a+np.roll(a,-1,ax))/4
    a[:3]=a[3];a[-3:]=a[-4];a[:,:3]=a[:,3:4];a[:,-3:]=a[:,-4:-3]
    return a
def light(h,ax,ay,k):
    gy,gx=np.gradient(h);n=1/np.sqrt(1+(gx*k)**2+(gy*k)**2);return (n*(ax*-gx*k+ay*-gy*k+1)/np.sqrt(1+ax*ax+ay*ay))
def poly(P,s=2):
    q=Image.new('L',(W*s,H*s),0);ImageDraw.Draw(q).polygon([(a*s,b*s) for a,b in P],fill=255);return np.asarray(q.resize((W,H),Image.LANCZOS),dtype=np.float32)/255
def otzi():  # snow, somebody's footprints, and what he dropped
    h=noise(31,900,3)*150+noise(32,120,4)*20+noise(33,8,2)*1.6
    path=lambda t:(2520-1700*t,-60+1180*t-150*np.sin(t*3.1));t=0;i=0;dent=0
    while t<.80:
        cx,cy=path(t);ex,ey=path(t+.01);a=np.arctan2(ey-cy,ex-cx);s=1 if i%2 else -1;cx-=np.sin(a)*44*s;cy+=np.cos(a)*44*s;c,sn=np.cos(a+.10*s),np.sin(a+.10*s);u=((x-cx)*c+(y-cy)*sn)/86;v=(-(x-cx)*sn+(y-cy)*c)/(37+7*np.clip(u,-1,1)-6*np.exp(-((u+.15)/.3)**2));e=np.abs(u)**2.6+np.abs(v)**2.4;h-=46/(1+np.exp(np.clip((e-1)*7,-50,50)));h+=7*np.exp(-((np.sqrt(e)-1.22)/.16)**2);dent=dent+1/(1+np.exp(np.clip((e-.9)*7,-50,50)));t+=.098;i+=1
    h=soft(h);l=light(h,-1.5,-.95,.62);im=mix(np.ones((H,W,3),np.float32)*C('8fb4dc'),C('ffffff'),np.clip((l-.18)/.50,0,1));im=mix(im,C('fff3df'),np.clip((l-.72)/.3,0,1)*.6);im=mix(im,C('7ba3d2'),np.clip(dent,0,1)*.50)
    half=[(0,-1.0),(.09,-.70),(.24,-.76),(.19,-.40),(.40,-.52),(.44,-.42),(.80,-.50),(.72,-.30),(.95,-.16),(.60,.06),(.62,.20),(.26,.18),(.05,.26)];L=half+[(-a,b) for a,b in half[::-1]];A=.75;ca,sa=np.cos(A),np.sin(A);S=205;ox,oy=690,1010;T=lambda a,b:(ox+(a*ca-b*sa)*S,oy+(a*sa+b*ca)*S)
    def cur(P):
        o=[]
        for (a,b),(c,d) in zip(P,P[1:]+P[:1]):
            m=((a+c)/2*.94,(b+d)/2*.94+.0);o+=[((1-t)**2*a+2*t*(1-t)*m[0]+t*t*c,(1-t)**2*b+2*t*(1-t)*m[1]+t*t*d) for t in np.linspace(0,1,8,endpoint=False)]
        return o
    Q=[T(a,b) for a,b in cur(L)];m=poly(Q);sh=poly([(a+20,b+15) for a,b in Q]);im=mix(im,C('5d86bd'),bl(sh,7)*.75)
    V=Image.new('L',(W,H),0);d=ImageDraw.Draw(V)
    for e in((0,-.92),(.72,-.44),(-.72,-.44),(.80,-.14),(-.80,-.14)):
        d.line([T(0,.24),T(*e)],fill=255,width=5)
        for k in(.35,.55,.75):
            for s_ in(-1,1):
                px,py=e[0]*k,.24+(e[1]-.24)*k;g=np.arctan2(e[1]-.24,e[0])+.6*s_;z=.24*(1.05-k);d.line([T(px,py),T(px+np.cos(g)*z,py+np.sin(g)*z)],fill=170,width=3)
    v=bl(np.asarray(V,dtype=np.float32)/255,1.0);lf=mix(np.ones((H,W,3),np.float32)*C('3f9a2f'),C('86c93c'),np.clip((noise(41,240,3)-.36)*3,0,1));lf=mix(lf,C('d4ec8b'),v*.8);im=mix(im,lf,m)
    st=Image.new('L',(W,H),0);ImageDraw.Draw(st).line([T(0,.24),T(.03,.5),T(.10,.82)],fill=255,width=9,joint='curve');z=np.asarray(st,dtype=np.float32)/255;im=mix(im,C('a43b2a'),z)
    Image.fromarray((im.clip(0,1)*255).astype('uint8')).save('otzi.png')
def oklo():  # rock, two billion years of it, and a socket
    f=(noise(51,700,3)-.5)*330+(noise(52,150,3)-.5)*44+(x-1200)*.10;z=(y+f)/H;r=np.random.default_rng(6);cols=['f2c6a0','e79a74','f6dcc0','d9714e','eeb48f','c65a3f','f7e3cf','e2a184','b84a38','f0c9ac','d98a63','f8e7d6','cf6a4c','edb793','a84334','e8a986'];im=np.ones((H,W,3),np.float32)*C(cols[0]);e=-.25;hh=np.zeros((H,W),np.float32);k=0
    while e<1.35:
        g=np.clip((z-e)*170,0,1);im=mix(im,C(cols[k%len(cols)]),g);hh+=g*(r.random()-.5)*16;e+=r.uniform(.018,.105);k+=1
    hh+=noise(53,46,5,.5,1.8)*20+noise(54,7,2)*2.6;l=light(soft(hh),-.8,-1.2,.55);im*=(.40+.86*np.clip(l,0,1.1))[...,None]
    def rr(cx,cy,w,h_,q):d_=np.hypot(np.maximum(np.abs(x-cx)-w+q,0),np.maximum(np.abs(y-cy)-h_+q,0))-q;return d_
    X,Y=1560,720;d=rr(X,Y,152,152,26);im*=(1-.62*bl(np.clip(.5-rr(X+26,Y+34,152,152,26),0,1),16))[...,None];im*=(1-.5*np.clip(1-np.abs(d)/9,0,1))[...,None]
    pl=np.clip(.5-d,0,1);sh=.955+.045*np.clip(-d/10,0,1);sh=sh-.10*np.clip(1+d/9,0,1)*np.clip((x-X+y-Y)/200,0,1);im=mix(im,C('fffaf0')*1.0,pl);im*=(1-pl*(1-sh))[...,None]
    d2=np.hypot(x-X,y-Y)-104;w=np.clip(.5-d2,0,1);im=mix(im,C('ece4d4'),w);im*=(1-.45*np.clip(1-np.abs(d2)/5,0,1))[...,None];im*=(1-.30*w*np.clip((-(x-X)-(y-Y))/150,0,1))[...,None]
    for q in(-46,46):g=np.clip(17.5-np.hypot(x-X-q,y-Y),0,1);im=mix(im,C('2a1512'),g)
    for q in(-1,1):g=np.clip(.5-rr(X,Y+q*92,13,15,4),0,1);im=mix(im,C('b98a4a'),g)
    Image.fromarray((im.clip(0,1)*255).astype('uint8')).save('oklo.png')
for k in sys.argv[1:] or('stone','solar'):dict(stone=stone,solar=solar,otzi=otzi,oklo=oklo)[k]()
