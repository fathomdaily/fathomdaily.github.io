// Renders the cover art as JPEGs. Needs Playwright + Chromium. Run: node tools/covers.js [name]
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');
const W=+process.env.W||2400,H=W*5/8;
const common=`precision highp float;uniform vec2 R;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
#define S smoothstep
const float px=1./${H}.;
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float stars(vec2 p,float k,float th){vec2 g=p*k,i=floor(g);float r=h(i);vec2 c=vec2(h(i+3.),h(i+9.))*.7+.15;return r>th?S(.11,.0,length(fract(g)-c))*(r-th)/(1.-th):0.;}
`;
const art={
tambora:`const vec3 C=vec3(.50,0.,0.);
float sm(float a,float b,float k){float x=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,x)-k*x*(1.-x);}
float n3(vec3 q){return (n(q.xy+q.z*1.7)+n(q.yz+q.x*1.3+5.)+n(q.zx+q.y*1.9+9.))/3.;}
vec3 loc(vec3 q){q-=C+vec3(0.,.10,0.);float a=.085;q.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xy;return q;}
vec2 unroll(vec3 q){float s=length(vec2(length(q.xz),1.30-q.y)),f=atan(q.x,q.z)*.33;return s*vec2(sin(f),cos(f));}
float ridge(vec2 w){vec2 g=vec2(w.x+w.y,w.x-w.y)*.7071/.098;g=abs(fract(g)-.5);return max(S(.33,.47,g.x),S(.33,.47,g.y));}
float jag(float a){return 1.045+.050*(n(vec2(a*2.6+9.,1.))-.5)+.045*(n(vec2(a*8.+30.,4.))-.5);}
float cone(vec3 q){float r=length(q.xz),a=atan(q.x,q.z),R0=.455*(1.-q.y/1.30);
 float lap=.011*S(-.55,-.50,a+q.y*.55);
 float d=(r-R0-lap)*.944-.013*ridge(unroll(q))-.003*n3(q*60.);
 d=max(d,-((r-R0+.030)*.944));return max(d,(q.y-jag(a))*.7);}
float pool(vec2 q){float a=atan(q.y,q.x-.5);float e=length((q-vec2(.50,.02))*vec2(1.,1.05))-.70-.05*sin(a*3.+1.)-.035*sin(a*7.);
 e=sm(e,length((q-vec2(-.42,.16))*vec2(.62,1.25))-.40,.22);e=sm(e,length(q-vec2(-1.02,.33))-.085,.10);e=sm(e,length(q-vec2(.04,.60))-.085,.12);return e+.018*(n(q*7.)-.5);}
float cream(vec3 p){vec3 v=p-C-vec3(0.,.02,0.);float bump=.075*(n3(v*5.)-.5)+.016*(n3(v*15.)-.5)+.0016*(n3(v*70.)-.5);
 float s=(length(v*vec3(1.,2.05,1.))-.60)*.60-bump;
 vec2 w=vec2(pool(p.xz)*.85,p.y-.010);float d=length(max(w,0.))+min(max(w.x,w.y),0.)-.032;
 float rip=.004*sin(length(p.xz-C.xz)*26.)*S(1.25,.6,length(p.xz-C.xz));return sm(s,d-rip,.16);}
const vec3 B=vec3(-.50,.033,.22);
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float hull(vec3 q){float t=q.x/.095;float w=.024*sqrt(max(0.,1.-t*t*.92));float top=.030+.016*t*t;return max(max(abs(q.z)-w*S(-.02,.03,q.y)-.002,q.y-top),abs(q.x)-.095)*.6;}
float masts(vec3 q){float d=length(q.xz-vec2(-.040,0.))-.0022;d=min(d,length(q.xz-vec2(.030,0.))-.0022);d=max(d,q.y-.175);
 vec2 e=q.xy-vec2(.085,.040);float t=clamp(dot(e,vec2(.86,.5)),0.,.055);return min(d,length(vec3(e-vec2(.86,.5)*t,q.z))-.0016);}
float sails(vec3 q){float d=9.;for(int i=0;i<2;i++){float x=i==0?-.040:.030,k=i==0?1.:.92;
  for(int j=0;j<2;j++){float y=j==0?.074:.128,w=(j==0?.031:.024)*k,h1=(j==0?.026:.022)*k;vec3 v=q-vec3(x+.004,y,.004);v.z-=.010*(1.-pow(abs(v.y/h1),2.));d=min(d,bx(v,vec3(w,h1,.0012))-.0012);}}
 return d*.75;}
vec3 bl(vec3 p){vec3 q=p-B;float a=.42;q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;a=.05;q.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xy;return q/.86;}
// x: distance, y: what it is (1 cone, 2 cream, 3 hull, 4 sail)
vec2 map(vec3 p){vec3 q=loc(p);vec2 r=vec2(cone(q),1.);float c=cream(p);if(c<r.x)r=vec2(c,2.);
 vec3 b=bl(p);float bb=length(b-vec3(0.,.08,0.))-.16;if(bb>.05){if(bb*.84<r.x)r=vec2(bb*.84,3.);}else{float h1=min(hull(b),masts(b))*.84,s=sails(b)*.84;if(h1<r.x)r=vec2(h1,3.);if(s<r.x)r=vec2(s,4.);}return r;}
vec3 nor(vec3 p,float e){vec2 k=vec2(1.,-1.);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
float shd(vec3 o,vec3 d){float t=.02,s=1.;for(int i=0;i<34;i++){float m=map(o+d*t).x;s=min(s,11.*m/t);t+=clamp(m,.012,.12);if(s<.01||t>2.4)break;}return clamp(s,0.,1.);}
vec3 tipw(){float a=-.085;vec3 q=vec3(0.,1.05,0.);q.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xy;return q+C+vec3(0.,.10,0.);}
vec3 shade(vec3 p,vec3 rd,float id,bool full){
 vec3 N=nor(p,id>2.5?.0008:.0016),L=normalize(vec3(-.75,.80,.62)),T=tipw(),g=T+vec3(0.,.03,0.)-p;float gl=length(g);g/=gl;
 float sh=full?shd(p+N*.006,L):1.,df=max(dot(N,L),0.)*sh,rim=pow(1.-max(dot(N,-rd),0.),3.),ao=clamp(map(p+N*.07).x/.07,0.,1.)*.65+.35;
 float sky=.5+.5*N.y;vec3 al;vec3 H=normalize(L-rd);float sp=pow(max(dot(N,H),0.),40.)*sh,wr;vec3 c;
 if(id<1.5){vec3 q=loc(p);vec2 w=unroll(q);float r=ridge(w),t=fbm(w*22.),u=n(w*150.);float inr=S(-.012,-.022,length(q.xz)-.455*(1.-q.y/1.30))*step(.6,q.y);
  al=mix(vec3(.50,.235,.075),vec3(.86,.52,.20),r*.65+.35*t);al*=.72+.38*u;al=mix(al,vec3(.30,.115,.035),S(.52,.80,fbm(w*6.+3.))*.55);
  float ch=S(.80,1.08,q.y+.10*(t-.5));al=mix(al,vec3(.050,.022,.016),ch*.93);
  c=al*(vec3(1.,.90,.76)*df*1.75+vec3(.10,.16,.24)*sky*ao*.75)+vec3(1.,.8,.55)*sp*.12*(1.-ch);
  c+=al*vec3(1.,.95,.9)*max(-N.y*.6+.4,0.)*.30*exp(-q.y*4.);
  float ed=jag(atan(q.x,q.z))-q.y;c+=vec3(1.,.27,.04)*(S(.060,.0,ed)*1.5+S(.20,.0,ed)*S(.42,.62,fbm(vec2(atan(q.x,q.z)*4.,q.y*20.)))*.9);c+=vec3(1.,.55,.18)*S(.018,.0,ed)*.9;
  c=mix(c,vec3(1.8,.62,.12)*(.6+.7*t),inr);c+=vec3(.35,.50,.70)*rim*.16;
 }else if(id<2.5){float d=length(p.xz-C.xz);float t=n3(p*34.);al=mix(vec3(1.,.84,.66),vec3(1.,.90,.75),t);wr=max((dot(N,L)+.35)/1.35,0.)*mix(sh,1.,.12);
  c=al*(vec3(1.,.93,.84)*wr*1.22+vec3(.15,.20,.30)*sky*ao*.80)+vec3(.9,.95,1.)*sp*.30;c+=al*vec3(.60,.22,.14)*pow(1.-abs(dot(N,L)),3.)*.10;
  c+=vec3(.55,.70,1.)*rim*.14;c+=al*vec3(1.,.45,.15)*.10*max(dot(N,g),0.)/(gl*gl+.2);
 }else if(id<3.5){al=vec3(.16,.075,.040);c=al*(vec3(1.,.9,.8)*df*1.7+vec3(.2,.26,.36)*sky);}
 else{al=vec3(.98,.90,.76);c=al*(vec3(1.,.92,.8)*max(abs(dot(N,L)),.25)*mix(sh,1.,.3)*1.15+vec3(.12,.17,.25));}
 return c;}
vec3 bg(vec2 s){vec3 c=mix(vec3(.030,.082,.098),vec3(.007,.017,.026),S(.05,1.0,length(s-vec2(.30,.10))));return c*(.80+.38*fbm(s*2.2+4.));}
vec2 hit(vec3 o,vec3 d,int k){float t=.0;vec2 m;for(int i=0;i<150;i++){if(i>=k)break;m=map(o+d*t);if(m.x<.0006*(1.+t)||t>6.)break;t+=m.x*.78;}return t>6.||m.x>.01?vec2(-1.):vec2(t,m.y);}
vec3 pic(vec2 p){float free=1.;
 vec3 ro=vec3(-.02,.98,3.55),ta=vec3(-.02,.625,0.),f=normalize(ta-ro),rt=normalize(cross(f,vec3(0.,1.,0.))),up=cross(rt,f);float F=1.84;
 vec3 rd=normalize(p.x*rt+p.y*up+F*f);vec3 c=bg(p);
 vec3 T=tipw()-ro;vec2 tp=vec2(dot(T,rt),dot(T,up))/dot(T,f)*F;
 float tf=rd.y<-.001?-ro.y/rd.y:-1.;vec2 m=hit(ro,rd,150);
 if(m.x>0.&&(tf<0.||m.x<tf)){free=0.;c=shade(ro+rd*m.x,rd,m.y,true);}
 else if(tf>0.){vec3 q=ro+rd*tf;float far=S(5.4,3.2,tf);vec3 fl=vec3(.014,.040,.048)*(.75+.5*fbm(q.xz*3.));
  vec3 L=normalize(vec3(-.75,.80,.62));float s=shd(q+vec3(0.,.004,0.),L);float pd=max(pool(q.xz),0.);
  fl*=mix(.25,1.,s);fl+=vec3(.10,.085,.075)*exp(-pd*9.)*.55;
  vec3 r2=reflect(rd,normalize(vec3(.012*(n(q.xz*40.)-.5),1.,.012*(n(q.zx*40.)-.5))));vec2 k=hit(q+vec3(0.,.004,0.),r2,70);
  if(k.x>0.)fl+=shade(q+r2*k.x,r2,k.y,false)*.13*exp(-k.x*1.1);c=mix(c,fl,far);}
 // heat above the tip
 vec2 v=p-tp;float d=length(v*vec2(1.15,1.));c+=vec3(1.,.32,.07)*exp(-d*11.)*.42*(.6+.8*fbm(p*8.));c+=vec3(1.,.60,.24)*exp(-d*38.)*.75;
 // the thread of smoke, warm at the tip and cold at the end
 float y=max(p.y-tp.y,0.),top=.5-tp.y;float t=clamp(y/top,0.,1.);
 float X=tp.x-.012*t+.050*pow(t,.8)*sin(t*8.5+.2)-.055*t*t,X2=tp.x-.012*(t+.01)+.050*pow(t+.01,.8)*sin((t+.01)*8.5+.2)-.055*(t+.01)*(t+.01);
 float sl=(X2-X)/(.01*top),wd=abs(p.x-X)/sqrt(1.+sl*sl);float on=step(tp.y,p.y);
 vec3 sc=mix(vec3(1.,.62,.28),vec3(.74,.88,1.),S(.05,.6,t));c+=sc*S(.0020+.0016*t+px,.0004,wd)*.80*on;c+=sc*exp(-wd*(70.-35.*t))*.13*on*S(0.,.06,t);
 // the first flakes
 for(int i=0;i<3;i++){float k=float(i),z=9.+k*5.;vec2 g=p*z+vec2(k*3.7,k*1.3),id=floor(g);float r=h(id+k*17.);vec2 o=vec2(h(id+3.),h(id+8.))*.6+.2;if(r>.88)c+=free*vec3(.75,.88,1.)*S(.058-.010*k,.0,length(fract(g)-o))*(.60-.12*k)*S(-.22,.05,p.y+.12*(r-.9));}
 c*=1.-.24*dot(p*vec2(.62,1.),p);c=c/(1.+.16*c);return pow(clamp(c,0.,1.),vec3(.80));}
void main(){vec3 c=vec3(0.);for(int i=0;i<2;i++)for(int j=0;j<2;j++)c+=pic((gl_FragCoord.xy+vec2(float(i),float(j))*.5-.25-.5*R)/R.y);
 gl_FragColor=vec4(c*.25+(h(gl_FragCoord.xy)-.5)*.022,1);}`,
wolbachia:`float lobe(float a,float c,float w,float k){return exp(-pow(abs((a-c)/w),k));}
float cap(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t)-mix(ra,rb,t);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;
 vec3 c=mix(vec3(.030,.040,.070),vec3(.006,.007,.014),S(.05,.95,length(p-vec2(.20,.10))));c*=.7+.6*fbm(p*2.6+4.);
 vec2 sp=vec2(-.565,-.330),bo=vec2(.205,.095);float an=-.30;vec2 q=p-bo;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;
 // the string, from the spark up to the body
 vec2 tl=bo+mat2(cos(an),sin(an),-sin(an),cos(an))*vec2(0.,-.115);float t=clamp((p.x-sp.x)/(tl.x-sp.x),0.,1.);float sy=mix(sp.y,tl.y,t)-.115*4.*t*(1.-t)*.55;
 float sl=(tl.y-sp.y)/(tl.x-sp.x)-.253*(1.-2.*t);float ds=abs(p.y-sy)/sqrt(1.+sl*sl);float on=step(sp.x,p.x)*step(p.x,tl.x);
 c+=mix(vec3(1.,.50,.18),vec3(.42,.46,.60),S(.0,.55,t))*S(.0016+px,.0007,ds)*on*.95;
 // wings
 vec2 m=vec2(abs(q.x),q.y);float r=length(m-vec2(.0,.010)),a=atan(m.y-.010,m.x);
 float ms=S(.10,.22,r);float fore=.050+.385*(a>.66?lobe(a,.66,.50,2.5):lobe(a,.66,.86,2.3))*(1.-.055*lobe(a,.34,.17,2.));fore+=.0042*cos(a*44.)*ms*S(.95,.70,a);
 float hind=.050+.262*lobe(a,-.62,.82,3.0)+.0062*cos(a*32.)*ms;
 float df=r-fore,dh=r-hind;float inF=S(px*1.5,-px*1.5,df),inH=S(px*1.5,-px*1.5,dh);
 float vein=pow(abs(sin(a*11.+.6*sin(r*9.))),26.);float scale=fbm(vec2(a*60.,r*70.))*.6+fbm(vec2(a*14.,r*160.))*.5;
 for(int k=0;k<2;k++){float d=k==0?dh:df,in1=k==0?inH:inF;float R0=k==0?hind:fore;
  vec3 w=mix(vec3(.040,.022,.032),vec3(.175,.098,.092),scale);w*=.65+.7*S(.0,.30,r);w=mix(w,w*.40,vein*.7);
  vec2 s1=k==0?vec2(.146,-.100):vec2(.196,.116);vec2 z=m-s1;float th=k==0?-.6:.62;z=mat2(cos(th),-sin(th),sin(th),cos(th))*z;
  float e=length(z/(k==0?vec2(.047,.042):vec2(.058,.031)));e+=.20*(fbm(m*42.)-.5)+.10*(fbm(m*160.)-.5);
  vec3 ir=mix(vec3(.10,.22,1.),vec3(.42,.16,.95),S(-.2,.3,q.x+q.y*.6));
  w+=ir*exp(-max(e-1.,0.)*1.55)*(.35+.85*scale)*S(.86,1.08,e)*.80;
  w=mix(w,mix(vec3(.96,.93,.88),vec3(.70,.78,1.),S(.35,1.,e))*(.50+.62*scale)*mix(1.,.72,vein),S(1.08,.80,e));
  if(k==1){float e2=length((m-vec2(.312,.222))/vec2(.021,.015));w+=ir*exp(-max(e2-1.,0.)*1.5)*.6*S(.8,1.1,e2);w=mix(w,vec3(.90,.93,1.),S(1.15,.85,e2));}
  float ed=S(.030,.0,-d);w=mix(w,vec3(.020,.014,.024),ed*.6);float f=fract(a*(k==0?5.41:7.32)/1.);w+=vec3(.60,.66,.85)*S(.10,.02,abs(f-.5))*S(.007,.002,abs(d+.016))*.55*S(.17,.23,r);
  w+=vec3(.16,.24,.60)*S(.0045,.0,-d)*S(.08,.2,r);
  c=mix(c,c*.35,S(.030,-.01,d)*(1.-in1)*(k==1?inH:0.));c=mix(c,w,in1);}
 // body and antennae
 float b=cap(q,vec2(0.,.062),vec2(0.,-.115),.0135,.0065);b=min(b,length(q-vec2(0.,.080))-.0125);
 vec2 g=vec2(abs(q.x),q.y);vec2 gt=vec2(.060,.192);float u=clamp((g.y-.088)/(gt.y-.088),0.,1.);float ax=.004+.056*u*u;float ad=abs(g.x-ax)/sqrt(1.+pow(1.08*u,2.))+step(gt.y,g.y)+step(g.y,.088);
 c=mix(c,vec3(.24,.22,.30),S(.0016+px,.0006,ad));c=mix(c,vec3(.34,.30,.36),S(.0055,.0035,length((g-gt)*vec2(1.,.8))));
 vec3 bc=mix(vec3(.10,.07,.09),vec3(.030,.020,.030),S(-.012,.012,q.x))*(.7+.7*fbm(q*vec2(90.,160.)));c=mix(c,bc,S(px,-px,b));
 // the one holding it
 vec2 v=p-sp;float dv=length(v);float rod=cap(v,vec2(-.0065,-.0035),vec2(.0065,.0035),.0062,.0062);
 c+=vec3(1.,.36,.08)*(exp(-dv*34.)*.75+exp(-dv*9.)*.17);c=mix(c,vec3(1.,.80,.46),S(px*1.5,-.002,rod));
 c*=1.-.25*dot(p*vec2(.6,1.),p);c+=(h(gl_FragCoord.xy)-.5)*.030;gl_FragColor=vec4(pow(max(c,0.),vec3(.92)),1);}`,
kuru:`float cap(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t)-mix(ra,rb,t);}
float sm(float a,float b,float k){float q=max(k-abs(a-b),0.)/k;return min(a,b)-q*q*k*.25;}
float head(vec2 p){float d=(length((p-vec2(.065,.135))/vec2(.300,.262))-1.)*.262;d=sm(d,cap(p,vec2(-.085,.080),vec2(-.090,-.110),.140,.112),.06);
 d=sm(d,cap(p,vec2(-.196,.092),vec2(-.200,.088),.030,.030),.03);d=sm(d,cap(p,vec2(-.205,.050),vec2(-.268,-.030),.014,.021),.030);d=sm(d,length(p-vec2(-.240,-.040))-.020,.02);
 d=sm(d,cap(p,vec2(-.200,-.088),vec2(-.219,-.092),.022,.0165),.012);d=sm(d,cap(p,vec2(-.195,-.128),vec2(-.211,-.128),.022,.0165),.012);
 d=sm(d,length(p-vec2(-.168,-.190))-.046,.030);d=sm(d,cap(p,vec2(-.150,-.185),vec2(.090,-.090),.048,.090),.03);
 d=sm(d,cap(p,vec2(.100,-.090),vec2(.130,-.520),.135,.150),.05);d=sm(d,(length((p-vec2(.150,-.640))/vec2(.62,.200))-1.)*.200,.12);return d;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;p=p*1.0-vec2(-.01,-.045);float hd=head(p);
 vec2 o=vec2(.085,.165);float ds=length((p-o)*vec2(.92,1.02));
 vec3 c=mix(vec3(.012,.026,.032),vec3(.004,.006,.010),S(.05,.95,length(p-vec2(.05,.05))));c*=.75+.5*fbm(p*3.+2.);c+=vec3(.75,.07,.02)*exp(-ds*5.)*.22;
 float inn=S(.002,-.002,hd);c*=mix(1.,.30,inn);
 const float w=.0212;vec3 add=vec3(0.);float acc=0.;
 for(int k=-3;k<=3;k++){float i=floor(p.x/w)+float(k);float x0=(i+.5)*w;float r1=h(vec2(i+90.,3.));
  float dl=length((vec2(x0,p.y)-o)*vec2(.92,1.02))+.13*(fbm(vec2(x0*6.,p.y*6.)+3.)-.5);float sick=S(.125,.085,dl);
  float ph=p.y*15.+i*.42;float q=p.y*21.+floor(r1*3.)*.33;float tri=(abs(fract(q)-.5)*4.-1.)*.0150;
  float x=x0+mix(sin(ph)*.0050,tri,sick);float sl=mix(cos(ph)*.075,1.26,sick);float d=abs(p.x-x)/sqrt(1.+sl*sl);
  float fade=S(.004,-.004,hd);if(fade<=0.)continue;float th=mix(.0040,.0043,sick);float a=S(th+px,th-px*1.5,d);if(a<=0.&&sick<=0.)continue;
  float ho=S(.60,.66,fbm(p*17.+21.)+.23*S(.13,.01,ds))*S(.19,.13,dl);
  float n1=sqrt(max(0.,1.-d*d/th/th));float lit=.40+.60*S(.35,-.30,p.x+.35*(p.y-.1))+.9*S(-.050,.0,hd)*S(.15,-.25,p.x);
  vec3 well=mix(vec3(.16,.34,.35),vec3(.98,.95,.82),n1)*lit*(.74+.26*cos(ph))*(.75+.5*n(vec2(p.y*150.,i)))*mix(.10,1.,fade);
  vec3 ill=mix(vec3(.72,.06,.02),mix(vec3(1.,.34,.10),vec3(1.,.86,.50),S(.10,.01,ds)),n1)*(.9+.35*n(vec2(p.y*120.,i+4.)))*mix(.12,1.,fade);
  c=mix(c,mix(well,ill,sick),a);acc+=exp(-d*90.)*sick*fade;}
 c+=vec3(.95,.90,.74)*S(.0030,.0006,abs(hd))*.50*S(.55,-.15,p.x); c+=vec3(1.,.20,.04)*min(acc,1.5)*.13;c+=vec3(1.,.42,.15)*0.;
 c*=1.-.22*dot(p*vec2(.65,.8),p);c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.88)),1);}`,
oklo:`void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float gy=.075+.010*(fbm(vec2(p.x*2.6,1.))-.5);
 vec3 sky=mix(vec3(.040,.034,.052),vec3(.007,.008,.018),S(gy,.40,p.y));sky+=vec3(.50,.17,.06)*exp(-max(p.y-gy,0.)*20.)*.30;sky+=vec3(.9,.93,1.)*(stars(p,45.,.95)+stars(p+5.,95.,.96)*.7)*S(.10,.24,p.y);
 float tx=.30;vec2 v=p-vec2(tx,0.);float y=(p.y-gy)/.165;float wob=(fbm(vec2(p.x*16.,p.y*12.))-.5);float yy=clamp(y,0.,1.);float rad=.046*sqrt(1.+pow((yy-.72)/.52,2.));
 float dn=S(rad+.006,rad-.006,abs(v.x+wob*.012*yy))*S(0.,.05,y)*S(1.10,.90,y+.10*wob);dn*=.34+.55*pow(clamp(abs(v.x)/rad,0.,1.),2.)+.45*(fbm(vec2(p.x*24.+wob*3.,p.y*16.))-.35);
 vec2 q=v-vec2(.040,gy+.205);float pl=S(.135,.0,length((q-vec2(.4*q.y,0.))*vec2(.80,1.25))+.16*(fbm(p*11.+9.)-.42))*S(.84,1.14,y);dn=max(dn,pl*(.30+.8*fbm(p*17.+4.)));
 sky=mix(sky,mix(vec3(.45,.70,.90),vec3(1.,.90,.78),S(0.,.9,y)),clamp(dn,0.,.92));
 // quiet rock
 float z=gy-p.y;float f=z+.030*sin(p.x*2.3+.6)+.035*(fbm(p*vec2(2.,4.))-.5);float lay=floor(f*26.);float lr=h(vec2(lay,2.));
 vec3 rock=mix(vec3(.095,.032,.020),vec3(.260,.092,.042),lr)*(.55+.70*fbm(vec2(p.x*8.,f*110.)))*(.75+.45*fbm(p*60.));rock*=mix(1.25,.45,S(0.,.6,z));rock*=1.-.35*S(.10,.0,fract(f*26.));
 // one ember, still warm
 vec2 co=vec2(-.34,-.225),e=p-co;float L=length(e*vec2(.62,1.));float edge=.118+.016*(fbm(p*7.+2.)-.5);float ex=max(L-edge,0.);
 rock+=rock*vec3(.3,1.6,3.4)*exp(-ex*9.)*1.5+vec3(.01,.13,.36)*exp(-ex*13.)*.75;
 float g=fbm(e*18.+fbm(e*9.)*2.5),fl=1.-abs(2.*fbm(e*6.+fbm(e*12.))-1.);float mu=sqrt(max(0.,1.-L*L/edge/edge));vec3 em=mix(vec3(.02,.20,.70),vec3(.42,.86,1.),S(.25,.72,g));em+=vec3(.45,.45,.35)*pow(fl,9.);em*=.50+.65*pow(mu,.45);
 rock=mix(rock,em,S(.004,-.004,L-edge));
 vec3 c=mix(sky,rock,S(px,-px,p.y-gy));
 // the steam's one way out
 float t=clamp((p.y-(-.165))/(gy+.165),0.,1.);float cx=mix(-.215,tx,t*t*(3.-2.*t))+.020*(fbm(vec2(p.y*14.,3.))-.5)*sin(t*3.1416);float sl=(tx+.215)*6.*t*(1.-t)/(gy+.165);float dl=abs(p.x-cx)/sqrt(1.+sl*sl);float on=step(-.165,p.y)*step(p.y,gy);
 c+=(vec3(.70,.92,1.)*S(.0017,.0004,dl)*mix(1.,.65,t)+vec3(.05,.35,.75)*exp(-dl*75.)*.28)*on;
 c*=1.-.22*dot(p*vec2(.6,1.),p); c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.88)),1);}`,
'clever-hans':`float cap(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t)-mix(ra,rb,t);}
float man(vec2 p){float d=cap(p,vec2(.0,-.100),vec2(.012,.012),.026,.030);
 d=min(d,cap(p,vec2(-.006,-.185),vec2(-.004,-.09),.013,.018));d=min(d,cap(p,vec2(.020,-.185),vec2(.010,-.09),.013,.018));
 d=min(d,cap(p,vec2(.018,.030),vec2(.024,.050),.012,.011));d=min(d,length((p-vec2(.028,.068))*vec2(1.12,1.))-.0225);
 d=min(d,cap(p,vec2(.000,.083),vec2(.060,.076),.0032,.0032));d=min(d,cap(p,vec2(.024,.088),vec2(.026,.112),.0205,.0195));
 d=min(d,cap(p,vec2(-.014,.010),vec2(-.036,-.045),.012,.010));d=min(d,cap(p,vec2(-.036,-.045),vec2(-.010,-.072),.010,.009));return d;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*1.02;
 // chestnut coat, hairs flowing round the eye
 vec2 q=p-vec2(0.,-.01);float r=length(q*vec2(.62,1.));float a=atan(q.y,q.x*.62);
 float flow=fbm(vec2(a*34.+fbm(p*4.)*5.,r*7.));float fine=fbm(vec2(a*120.+fbm(p*9.)*7.,r*15.));
 vec3 c=mix(vec3(.030,.010,.008),vec3(.52,.185,.065),pow(flow*.62+fine*.52,1.7)*1.35);c*=.10+.55*S(.62,.10,length(p-vec2(-.10,.16)));
 // lids: two arcs
 float ux=q.x/.56;float up=.262*pow(max(0.,1.-ux*ux),.62)+.030*ux;float lo=-.205*pow(max(0.,1.-ux*ux),.78)+.030*ux;
 float open=min(up-q.y,q.y-lo);open=abs(ux)<1.?open:-length(q-vec2(.56,.03)*sign(ux));
 float rim=S(-.055,-.004,open);c*=1.-.80*rim;
 float fold=abs(q.y-(.345*pow(max(0.,1.-ux*ux*.72),.6)+.02*ux));c*=1.-.55*S(.030,.0,fold)*S(1.12,.8,abs(ux));c+=vec3(.25,.12,.05)*S(.03,.0,abs(fold-.032))*S(1.1,.7,abs(ux))*.5;
 float fold2=abs(q.y+.268*pow(max(0.,1.-ux*ux*.75),.7)-.02*ux);c*=1.-.40*S(.022,.0,fold2)*S(1.1,.7,abs(ux));
 // the eyeball
 vec2 g=q-vec2(0.,.012);float ir=length(g*vec2(.80,1.));float ia=atan(g.y,g.x*.80);
 float fib=fbm(vec2(ia*18.,ir*7.))*.55+fbm(vec2(ia*52.,ir*3.))*.55;float pz=fbm(g*17.+fbm(g*9.)*2.6),pf=1.-abs(2.*fbm(g*6.+fbm(g*12.))-1.);
 vec3 iris=mix(vec3(.25,.060,.012),vec3(.88,.42,.10),S(.30,.76,pz*.35+fib*.68));iris+=vec3(.4,.25,.08)*pow(pf,10.)*.5;iris*=mix(.12,1.10,S(.355,.215,ir));iris*=.72+.6*fib;
 iris=mix(iris,vec3(.060,.022,.014),S(.315,.350,ir));
 vec2 pq=g*vec2(.74,1.12);float pd=max(length(pq*vec2(1.,1.))-.176,0.);float pe=pow(pow(abs(g.x)/.262,2.6)+pow(abs(g.y)/.168,2.6),1./2.6);
 iris+=vec3(1.,.55,.18)*S(1.35,1.0,pe)*.30;
 // in the pupil: a courtyard, and a man leaning in
 vec2 m=g;m.y+=.05*m.x*m.x*4.;vec3 yard=mix(vec3(1.,.86,.56),vec3(.30,.075,.040),S(-.05,.17,m.y+.35*m.x*m.x));yard=mix(yard,vec3(.30,.13,.065),S(-.078,-.086,m.y+.6*m.x*m.x));
 yard*=mix(1.,.10,S(.55,1.0,pe));
 vec2 mp=(m-vec2(-.018,-.002))*1.32;mp.x-=.30*max(mp.y+.10,0.)*max(mp.y+.10,0.)*3.2;float mm=man(mp);yard=mix(yard,vec3(.035,.014,.012),S(px*1.5,-px*1.5,mm));
 vec2 shd=(m-vec2(-.005,-.150))*vec2(1.,5.);yard*=1.-.5*S(.08,.02,length(shd));
 vec3 eye=mix(iris,yard,S(1.01,.985,pe));
 eye*=mix(.20,1.,S(.0,.085,up-q.y));eye*=mix(.55,1.,S(0.,.03,q.y-lo));
 // window light
 vec2 hl=g-vec2(-.215,.118);eye+=vec3(1.,.95,.85)*S(.030,.016,length(hl*vec2(.75,1.)))*.85;eye+=vec3(.9,.8,.7)*S(.014,.004,length(g-vec2(.235,-.105)))*.35;
 eye+=vec3(.95,.70,.5)*S(.010,.0,abs(q.y-lo-.010))*.35*S(1.,.5,abs(ux));
 c=mix(c,eye,S(-px,px*2.,open));
 c*=1.-.42*dot(p*vec2(.62,1.),p);c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.88)),1);}`,
eel:`void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec2 q=p*vec2(.74,.95)-vec2(-.030,.012);float r=length(q),a=atan(q.y,q.x);
 float tw=a+2.6*log(r+.02);vec3 c=mix(vec3(.012,.052,.076),vec3(.002,.006,.013),S(.0,.70,r));
 float arm=fbm(vec2(cos(tw)*2.2+3.,sin(tw)*2.2+r*3.));c+=vec3(.03,.11,.14)*S(.38,.85,arm)*exp(-r*2.6);
 c+=vec3(.55,.85,.85)*exp(-r*15.)*1.1+vec3(.20,.50,.55)*exp(-r*5.5)*.55;
 // drifting eggs and larvae, thick as stars
 vec2 sw=vec2(log(r+.03)*6.,tw*2.2);c+=vec3(.75,.95,.95)*(stars(p,42.,.90)*.8+stars(p+3.,85.,.92)*.7+stars(p+9.,150.,.90)*.4)*(.15+.7*arm)*.8;
 // one eel, wound three times round the dark
 const float B=.135;const float HD=-2.55;vec3 body=vec3(0.);float cov=0.,sh=0.;
 for(int k=0;k<5;k++){float ph=a-HD+6.28318*float(k);if(k==0&&a<HD+0.)continue;
  float Rr=.455*exp(-B*ph);if(ph>23.)continue;float wob=0.;
  float taper=exp(-ph*.150);float w=.064*taper*S(23.,14.,ph);float hd=clamp(ph/.42,0.,1.);w*=mix(.40,1.,sqrt(1.-(1.-hd)*(1.-hd)));if(ph<.03)w*=sqrt(max(ph,0.)/.03);
  float d=r-Rr-wob;float u=d/max(w,.0005);
  sh=max(sh,S(2.1,.7,abs((d+w*.55)/max(w,.001)))*.85);
  float fin=S(1.42,1.36,u)*step(.8,u)*S(1.5,3.,ph)*.45;float ribs=.55+.45*sin(ph*150.);c=mix(c,vec3(.10,.24,.27)*ribs,fin*.75);
  float m=S(1.+.0018/max(w,.002),1.-.0018/max(w,.002),abs(u));if(m<=0.)continue;
  float n1=sqrt(max(0.,1.-u*u));float sc=fbm(vec2(ph*26.*taper+u*2.,u*5.))*.6+n(vec2(ph*170.,u*16.))*.4;
  vec3 back=vec3(.025,.075,.095)*(.6+1.1*sc),belly=mix(vec3(.30,.48,.50),vec3(.74,.84,.78),S(.30,.72,sc));
  vec3 b=mix(belly,back,S(-.42,.18,u+.10*(sc-.5)));b*=.16+.86*n1;float sk=abs(fract(ph*34.*taper+u*2.)-.5)+abs(fract(u*4.)-.5);b*=.80+.34*S(.25,.65,sk);b*=.70+.55*S(-.9,.9,sin(a*1.+.9));
  b+=vec3(.55,.85,.90)*pow(max(0.,1.-abs(u-.52)*3.6),3.)*.55*(.5+sc);b+=vec3(.9,1.,1.)*pow(max(0.,1.-abs(u+.55)*4.),2.)*.16;
  b+=vec3(1.,.72,.32)*S(.10,.0,abs(u+.12))*.10;
  b*=mix(1.25,.75,S(0.,16.,ph));b=mix(b,vec3(.6,.85,.85),S(13.,22.,ph)*.6);
  float gx=ph*.455;b*=1.-.65*S(.010,.0,abs(gx-.185-.02*u*u))*S(.75,.25,abs(u+.2));b*=1.-.75*S(.0035,.0008,abs(d+.35*w+.02*gx))*S(.125,.10,gx);
  body=mix(body,b,m);cov=max(cov,m);}
 c*=1.-sh*.55;c=mix(c,body,cov);
 vec2 E=vec2(cos(HD+.155),sin(HD+.155))*(.455*exp(-B*.155)+.012);float ed=length(q-E);c+=vec3(1.,.70,.25)*exp(-ed*60.)*.30;c=mix(c,vec3(1.,.74,.26)*(.75+.5*n((q-E)*300.)),S(.0175+px,.0175-px,ed));c=mix(c,vec3(.004,.008,.014),S(.0108+px,.0108-px,ed));c+=vec3(1.)*S(.0035,.001,length(q-E-vec2(-.003,.0045)));
 c*=1.-.30*dot(p*vec2(.62,.9),p); c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.88)),1);}`,
stone:`void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float sf=.335;vec3 c;
 vec3 sky=mix(vec3(1.,.66,.36),vec3(.62,.20,.20),S(sf,.52,p.y));sky*=.93+.14*fbm(p*vec2(3.,22.));sky+=vec3(1.,.8,.5)*exp(-length((p-vec2(.0,sf))*vec2(.8,3.))*5.)*.6;
 float z=sf-p.y;vec3 sea=mix(vec3(.03,.24,.27),vec3(.003,.014,.026),S(0.,.55,z+.25*abs(p.x)));
 float ray=fbm(vec2(p.x/(z+.75)*8.,2.3));sea+=vec3(.20,.42,.36)*S(.42,.85,ray)*exp(-z*4.5)*.5;
 vec2 o=vec2(0.,-.255),v=p-o;float d=length(v),a=atan(v.y,v.x);
 float rr=.505+.010*(fbm(v*7.+3.)-.5)+.006*(fbm(v*30.)-.5);float hr=.092+.012*(fbm(v*24.+1.)-.5);
 // old limestone: pits, seams and chisel rings
 float base=fbm(v*5.+fbm(v*9.)*1.6);float pit=S(.55,.72,fbm(v*24.+7.));float fine=fbm(v*90.);float crack=pow(1.-abs(2.*fbm(v*6.+fbm(v*13.)*.8+4.)-1.),16.);
 float ring=fbm(vec2(d*46.,a*1.5));float dome=sqrt(max(0.,1.-pow(d/rr,6.)));
 float bump=base*.9+ring*.35+fine*.25;vec2 e=vec2(.004,.006);float b2=fbm((v+e)*5.+fbm((v+e)*9.)*1.6)*.9+fbm((v+e)*90.)*.25+fbm(vec2(length(v+e)*46.,atan(v.y+e.y,v.x+e.x)*1.5))*.35;
 vec3 st=mix(vec3(.62,.44,.26),vec3(1.,.88,.62),S(.25,.70,base));st*=.70+.55*fine;st*=clamp(1.+(bump-b2)*5.,.35,1.9);st*=1.-.62*pit;st*=1.-.75*min(crack,1.);
 st*=mix(.25,1.,dome);st*=1.-.65*S(hr+.05,hr,d);
 float light=S(-.62,.30,p.y+.22*sin(p.x*2.+1.));st*=mix(.10,1.55,light*light);st=mix(st,st*vec3(.20,.62,.72),S(.22,-.42,p.y)*.88);
 float ca=1.-abs(2.*fbm(vec2(p.x*9.,p.y*13.)+fbm(p*8.)*1.4)-1.);st+=vec3(1.,.95,.65)*pow(ca,12.)*S(-.25,.25,p.y)*.75;
 sea+=vec3(.55,.55,.30)*exp(-max(d-rr,0.)*16.)*.35*S(-.3,.25,p.y);
 sea=mix(sea,st,S(px*2.,-px*2.,d-rr)*S(-px*2.,px*2.,d-hr));
 sea+=vec3(1.,.70,.35)*exp(-z*26.)*.55*(.4+.9*fbm(vec2(p.x*16.,z*60.)))*exp(-p.x*p.x*3.);
 float wv=sf+.0016*sin(p.x*60.)+.001*sin(p.x*133.);c=p.y>wv?sky:sea;c+=vec3(1.,.9,.7)*S(.0030,.0,abs(p.y-wv))*.7;
 vec2 b=(p-vec2(0.,wv))*1.25;float x=b.x/.085;float top=.007+.016*x*x*x*x;top+=.012*pow(abs(x),12.);float bot=-.008+.043*pow(abs(x),5.);
 float hull=step(abs(x),1.)*S(-px,px,b.y-bot)*S(px,-px,b.y-top);
 float man=min(seg(b,vec2(.003,.008),vec2(.004,.034))-.0044-.0016*S(.012,.034,b.y),length((b-vec2(.0048,.0478))*vec2(1.12,1.))-.0062);
 man=min(man,seg(b,vec2(.004,.036),vec2(.020,.027))-.0022);man=min(man,seg(b,vec2(.004,.033),vec2(.017,.040))-.0022);man=min(man,seg(b,vec2(.013,.066),vec2(.027,-.020))-.0013);
 c=mix(c,vec3(.05,.025,.03),max(hull,S(px,-px,man)));
 c*=1.-.30*dot(p*vec2(.75,.8),p); c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.88)),1);}`,
sun:`float wy(float x){float t=(x+.50)/1.02;return mix(.165,-.062,t)-.30*t*(1.-t);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec3 c=vec3(.010,.009,.016);
 c+=vec3(.9,.93,1.)*(stars(p,45.,.95)+stars(p+5.,95.,.96)*.7);
 c+=vec3(.07,.03,.06)*S(.45,.8,fbm(p*2.2+9.));
 vec2 o=vec2(-1.13,.02),v=p-o;float d=length(v),r=.66,a=atan(v.y,v.x);
 float st=fbm(vec2(a*9.,d*2.5));c+=vec3(1.,.34,.07)*exp(-max(d-r,0.)*9.)*(.35+.75*st);c+=vec3(1.,.6,.25)*exp(-max(d-r,0.)*45.)*.8;
 float mu=sqrt(max(0.,1.-d*d/r/r));vec2 s=v*(1.+.35*(1.-mu));
 float g=fbm(s*20.+fbm(s*9.)*2.5),f=1.-abs(2.*fbm(s*5.+fbm(s*11.))-1.);
 vec3 sun=mix(vec3(.80,.17,.02),vec3(1.,.66,.18),S(.25,.72,g));sun+=vec3(.5,.35,.12)*pow(f,9.);sun*=.55+.6*pow(mu,.45);
 vec2 sp=v-vec2(.47,.19);float sd=length(sp*vec2(1.7,1.))+.020*(fbm(sp*70.)-.5);sun*=mix(.10,1.,S(.018,.040,sd));
 vec2 s2=v-vec2(.50,.125);sd=length(s2*vec2(1.8,1.))+.016*(fbm(s2*80.)-.5);sun*=mix(.12,1.,S(.009,.024,sd));
 c=mix(c,sun,S(px*2.,-px*2.,d-r));
 // Earth: small, alone
 vec2 eo=vec2(.52,-.15),e=p-eo;float ed=length(e),er=.034;
 c+=vec3(.18,.42,.85)*exp(-max(ed-er,0.)*75.)*.55;
 vec3 N=vec3(e/er,sqrt(max(0.,1.-ed*ed/er/er)));float li=clamp(dot(N,normalize(vec3(-.85,.2,.5))),0.,1.);
 float ld=S(.50,.56,fbm(e*42.+6.)),cl=S(.50,.72,fbm(e*vec2(50.,95.)+1.));
 vec3 ea=mix(vec3(.05,.20,.50),vec3(.22,.34,.16),ld);ea=mix(ea,vec3(.95),cl*.85);ea=ea*(li*1.5+.02)+vec3(.2,.5,1.)*pow(1.-N.z,3.)*li;
 c=mix(c,ea,S(px,-px,ed-er));
 // the pole, and the wire
 vec3 wood=vec3(.93,.80,.62);float po=seg(p,eo+vec2(0,er-.002),vec2(.52,-.056))-.0014;
 po=min(po,seg(p,vec2(.506,-.066),vec2(.534,-.066))-.0011);po=min(po,seg(p,vec2(.510,-.077),vec2(.530,-.077))-.0009);c=mix(c,wood,S(px,-px,po));
 float x=clamp(p.x,-.50,.52);float sl=(wy(x+.002)-wy(x-.002))/.004;float wd=abs(p.y-wy(x))/sqrt(1.+sl*sl)+max(abs(p.x-x)-.0005,0.);
 float heat=S(.45,-.5,p.x);vec3 wc=mix(vec3(.75,.72,.70),vec3(1.,.72,.35),heat);
 c+=wc*S(.0014,.0003,wd)*mix(.55,.9,heat);
 c+=MORSE*(vec3(1.,.90,.66)*S(.0032,.0012,wd));c+=vec3(1.,.5,.18)*exp(-wd*70.)*.20*S(-.36,-.2,p.x)*S(.25,.06,p.x);
 c*=1.-.22*dot(p*vec2(.6,1.),p);c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.9)),1);}`,
antikythera:`float gear(vec2 v,float r,float k,float dep){float a=atan(v.y,v.x)*k/6.28318;return length(v)-r+dep*S(.12,.38,abs(fract(a)-.5));}
float wheel(vec2 v,float r,float k,float n_,float rot){float d=length(v);float g=gear(v,r,k,r*.075);float rim=max(g,r*.76-d);float hub=d-r*.24;float a=mod(atan(v.y,v.x)+rot,6.28318/n_)-3.14159/n_;float sp=max(abs(d*sin(a))-r*.062,d-r*.8);return min(min(rim,hub),sp);}
float dv(vec2 p){float d=min(length(p-vec2(0.,.052))-.0165,seg(p,vec2(0.,.030),vec2(.001,.004))-.0155);
 d=min(d,seg(p,vec2(-.007,.0),vec2(-.016,-.036))-.0072);d=min(d,seg(p,vec2(-.016,-.036),vec2(-.030,-.058))-.0062);d=min(d,seg(p,vec2(.008,.0),vec2(.012,-.040))-.0072);d=min(d,seg(p,vec2(.012,-.040),vec2(.006,-.068))-.0062);
 d=min(d,seg(p,vec2(-.012,.030),vec2(-.036,.020))-.0055);d=min(d,seg(p,vec2(-.036,.020),vec2(-.058,.036))-.0046);d=min(d,seg(p,vec2(.012,.030),vec2(.028,.012))-.0055);d=min(d,seg(p,vec2(.028,.012),vec2(.022,-.010))-.0046);
 d=min(d,seg(p,vec2(-.034,-.061),vec2(-.026,-.058))-.0066);d=min(d,seg(p,vec2(.0,-.072),vec2(.010,-.071))-.0066);return d;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec2 o=vec2(-.56,.0),v=p-o;float d=length(v);
 vec2 dir=v/max(d,.001);float ray=fbm(dir*3.4+vec2(3.,d*.5))*.65+fbm(dir*13.+d)*.5;
 vec3 deep=mix(vec3(.006,.045,.052),vec3(.002,.010,.016),S(.4,1.15,d));vec3 c=deep*(.7+.6*fbm(p*3.+3.));
 float R0=.66;c+=vec3(1.,.55,.18)*exp(-max(d-R0,0.)*8.)*S(.25,.95,ray)*.80;
 // the light behind the wheels
 float pl=fbm(v*7.+fbm(v*5.)*2.);vec3 L=mix(vec3(1.,.40,.08),vec3(1.,.93,.66),S(.60,.0,d+.24*(pl-.5)));L*=.70+.65*pl;
 float g0=wheel(v,R0,120.,5.,.63);c=mix(c,L,S(px,-px,d-R0*.90));
 for(int i=0;i<2;i++){float g=i==0?g0:wheel(v,.170,48.,5.,.1);float fi=float(i);c*=1.-.45*S(.020,.0,g)*S(px,px*3.,g);
  float pat=fbm(p*11.+fi*3.);float f2=fbm(p*70.+fi);vec3 br=mix(vec3(.085,.050,.024),vec3(.030,.120,.105),S(.42,.62,pat));br=mix(br,vec3(.26,.125,.045),S(.55,.75,fbm(p*23.+fi*7.))*.6);br*=.45+.95*f2;
  br+=vec3(1.,.62,.22)*S(-.0050,.0,g)*.55;c=mix(c,br,S(px,-px,g));}
 float hub=length(v);c=mix(c,vec3(1.,.90,.62),S(.0165+px,.0165-px,hub));c+=vec3(1.,.65,.25)*exp(-hub*26.)*.45;
 // bloom through the gaps, and drifting silt
 c+=vec3(1.,.58,.20)*exp(-d*5.)*.16;c+=vec3(1.,.85,.6)*(stars(p,38.,.955)+stars(p+5.,80.,.965)*.7)*exp(-d*1.4)*.8;
 // sea floor
 float fl=-.9+.035*fbm(vec2(p.x*3.,2.))+.030*fbm(vec2(p.x*14.,5.))+.05*S(.2,.8,abs(p.x-.1));c=mix(c,vec3(.004,.020,.026)+vec3(.5,.25,.08)*S(.014,.0,fl-p.y)*exp(-abs(p.x-.13)*3.)*.8,S(px,-px,p.y-fl));
 // the diver, and his line to the surface
 vec2 dp=vec2(.500,-.090);vec2 k=(p-dp)*.92;c+=vec3(.20,.42,.38)*exp(-length(k)*7.)*.42;float D=dv(k);float lx=.012*sin(p.y*5.)-.010*k.y;float ln=max(abs(k.x-lx+.0)-.0011,.064-k.y);
 c=mix(c,vec3(.002,.010,.014),max(S(px,-px,D),S(px,-px,ln)));c+=vec3(1.,.62,.28)*S(px*3.,0.,abs(D+.0012))*S(.0,-.02,k.x)*.75;
 for(int i=0;i<9;i++){float fi=float(i);vec2 b=dp+vec2(.030+.016*sin(fi*2.3),.085+fi*.037+.01*sin(fi*5.));float bd=abs(length(p-b)-.0030-.0045*h(vec2(fi,2.)));c+=vec3(.75,.85,.75)*S(.0018,.0004,bd)*.65;}
 c*=1.-.28*dot(p*vec2(.65,.9),p); c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.88)),1);}`,
'contagious-cancer':`float cap(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t)-mix(ra,rb,t);}
float sm(float a,float b,float k){float q=max(k-abs(a-b),0.)/k;return min(a,b)-q*q*k*.25;}
float dog(vec2 p){
 float d=cap(p,vec2(-.075,-.125),vec2(.020,.030),.083,.060);          // back to chest
 d=sm(d,cap(p,vec2(.025,.035),vec2(.040,.150),.052,.037),.05);         // neck
 d=sm(d,cap(p,vec2(.043,.172),vec2(.066,.170),.041,.034),.03);         // skull
 d=sm(d,cap(p,vec2(.080,.163),vec2(.137,.150),.023,.0135),.022);       // muzzle
 d=sm(d,cap(p,vec2(.050,-.020),vec2(.060,-.205),.031,.0125),.035);     // front leg
 d=sm(d,cap(p,vec2(.062,-.212),vec2(.082,-.2145),.0115,.009),.012);
 d=sm(d,cap(p,vec2(-.070,-.155),vec2(-.030,-.150),.066,.045),.02);     // haunch
 d=sm(d,cap(p,vec2(-.060,-.208),vec2(.012,-.2125),.0155,.011),.02);    // hind foot
 d=sm(d,cap(p,vec2(-.120,-.185),vec2(-.205,-.200),.020,.013),.03);     // tail
 d=sm(d,cap(p,vec2(-.205,-.200),vec2(-.262,-.165),.013,.005),.02);
 d=sm(d,cap(p,vec2(.024,.190),vec2(.008,.248),.021,.0035),.012);       // ear
 d=sm(d,cap(p,vec2(.050,.198),vec2(.046,.246),.017,.0035),.010);
 d=min(d,cap(p,vec2(.018,-.130),vec2(.022,-.186),.034,.034));           // close the gap between the legs
 return d;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec2 q=(p-vec2(.03,-.012))*1.12;float d=dog(q);
 float wob=(fbm(q*5.+2.)-.5);float f=d+wob*.055*S(.02,.35,d);
 vec3 deep=vec3(.115,.012,.030),hot=vec3(.80,.115,.085);
 vec3 c=mix(hot,deep,S(-.02,.62,d));c*=.88+.26*fbm(p*4.+7.);
 // each ring is another host
 float u=pow(max(f,0.)/.0235,.90);float i=floor(u),fr=fract(u);float aa=fwd;
 float w=mix(.17,.07,S(0.,22.,i));float line=S(w+aa,w-aa,abs(fr-.5));
 float gap=S(.30,.40,n(q/max(length(q),.001)*2.6+vec2(i*7.3,i*3.1)));
 line*=mix(1.,gap,S(1.,8.,i))*step(.0,f);
 vec3 lc=mix(vec3(1.,.90,.74),vec3(.95,.36,.24),S(0.,17.,i));
 c=mix(c,lc,line*mix(1.,.40,S(0.,24.,i)));
 vec3 body=vec3(1.,.925,.80)*(.95+.08*fbm(q*30.));
 c=mix(c,body,S(px,-px,d));
 c*=1.-.32*dot(p*vec2(.7,1.),p);c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.93)),1);}`.replace('fwd','.045'),
'desert-sea':`vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=g+.15+.7*vec2(h(i+g),h(i+g+17.))-f;float d=length(o);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float wl=.205,hz=-.175;vec2 bo=vec2(.085,wl);vec3 c;
 vec2 so=p-vec2(.06,.075);float sd=length(so),sr=.345;vec2 dd=so/max(sd,.001);
 vec3 sky=mix(vec3(.30,.060,.040),vec3(.016,.007,.018),S(.0,.72,length((p-vec2(.06,-.05))*vec2(.72,1.))));
 float cl=fbm(vec2(p.x*2.2+fbm(p*3.)*1.2,p.y*11.));sky*=.62+.75*cl;sky+=vec3(1.,.40,.12)*exp(-max(sd-sr,0.)*9.)*.42*(.55+.8*fbm(dd*4.+vec2(sd*2.,1.)));
 vec2 hs=so+vec2(.006*sin(p.y*90.+fbm(p*8.)*6.),0.)*S(.12,-.2,p.y);float hd=length(hs);float g1=fbm(hs*13.+fbm(hs*7.)*2.4),g2=1.-abs(2.*fbm(hs*5.+fbm(hs*10.))-1.);
 vec3 su=mix(vec3(1.,.42,.10),vec3(1.,.90,.56),S(.28,.72,g1+.25*(p.y+.1)));su+=vec3(.5,.3,.12)*pow(g2,9.);su*=.62+.52*sqrt(max(0.,1.-hd*hd/sr/sr));
 float bars=S(.52,.70,fbm(vec2(p.x*1.6+4.,p.y*24.)))*S(.16,-.16,p.y);su=mix(su,vec3(.62,.13,.08),bars*.85);
 sky=mix(sky,su,S(px*2.,-px*2.,hd-sr));
 // old islands, now mountains
 float m1=hz+.150*pow(max(0.,1.-abs(p.x-.62)/.40),1.3)+.020*fbm(vec2(p.x*14.,1.))+.10*pow(max(0.,1.-abs(p.x+.78)/.32),1.4)-.006;
 float m2=hz+.085*pow(max(0.,1.-abs(p.x-.30)/.34),1.2)+.055*pow(max(0.,1.-abs(p.x+.52)/.30),1.2)+.014*fbm(vec2(p.x*22.,4.))-.006;
 sky=mix(sky,vec3(.105,.026,.030),S(px,-px,p.y-m1));sky=mix(sky,vec3(.045,.012,.020),S(px,-px,p.y-m2));
 // salt floor
 float z=max(hz-p.y,.0008);vec2 g=vec2(p.x/z*.20,.20/z);
 vec3 salt=mix(vec3(.99,.80,.66),vec3(.97,.90,.83),S(0.,.2,z));
 vec2 vo=vor(g*2.6+30.);float fade=S(.012,.10,z);float cr=S(.10,.02,vo.y-.02*fbm(g*9.));
 salt*=.93+.12*fbm(g*3.);salt=mix(salt,vec3(.71,.42,.38),cr*.75*fade);salt+=vec3(.06)*S(.10,.18,vo.y)*S(.26,.18,vo.y)*fade;
 vec2 an=vec2(.030,-.340);salt*=mix(vec3(.080,.028,.030),vec3(.78,.42,.27),S(.60,.0,abs(p.x-.06)-.10*z));salt*=.62+.55*fbm(g*7.+3.);salt+=vec3(1.,.50,.16)*cr*fade*0.;salt+=vec3(1.,.62,.28)*exp(-z*28.)*S(.5,.0,abs(p.x-.06))*.6;
 vec2 sh=(p-an-vec2(.085,-.006))*vec2(1.,5.2);salt*=mix(vec3(.62,.50,.55),vec3(1.),S(.080,.125,length(sh)));
 c=p.y>hz?sky:salt;
 // the surface that is no longer there
 float wx=wl+.0022*sin(p.x*70.)+.0014*sin(p.x*41.+1.);float br=S(.16,.24,fract(p.x*17.))*S(1.,.93,fract(p.x*17.));
 c=mix(c,vec3(1.,.97,.90),S(.0021,.0008,abs(p.y-wx))*br*.8*step(.0,abs(p.x-bo.x)-.100));
 c=mix(c,vec3(1.,.96,.88),0.);
 // boat with a lateen sail
 vec2 b=p-bo;vec3 ink=vec3(.060,.012,.025);float x=b.x/.098;
 float top=.012+.022*x*x*x*x,bot=-.026+.042*pow(abs(x),4.);
 float hull=step(abs(x),1.)*S(-px,px,b.y-bot)*S(px,-px,b.y-top);
 float mast=seg(b,vec2(-.008,.0),vec2(-.004,.150))-.0020;mast=min(mast,seg(b,vec2(-.080,.050),vec2(.074,.196))-.0019);
 vec2 A=vec2(-.080,.050),B=vec2(.074,.196),C=vec2(.066,.030);
 vec2 e0=B-A,e1=C-B,e2=A-C;float s0=(e0.x*(b.y-A.y)-e0.y*(b.x-A.x))/length(e0),s1=(e1.x*(b.y-B.y)-e1.y*(b.x-B.x))/length(e1)-.012*(1.-pow((b.y-.113)/.083,2.)),s2=(e2.x*(b.y-C.y)-e2.y*(b.x-C.x))/length(e2)+.006;
 float tri=max(max(s0,s1),s2);
 c=mix(c,vec3(.23,.045,.045)*(.70+.7*fbm(b*vec2(40.,14.))),S(px,-px,tri));
 c=mix(c,ink,max(hull,S(px,-px,mast)));
 // the anchor line, all the way down
 vec2 st=bo+vec2(-.072,-.004);float ty=clamp((st.y-p.y)/(st.y-an.y-.070),0.,1.);float lx=mix(st.x,an.x,ty)-.010*sin(ty*3.14159);
 float ro=max(abs(p.x-lx)-.0013,max(p.y-st.y,an.y+.070-p.y));c=mix(c,ink,S(px,-px,ro));
 vec2 k=p-an;float ak=min(seg(k,vec2(0,-.004),vec2(0,.058))-.0036,seg(k,vec2(-.022,.043),vec2(.022,.043))-.0030);
 ak=min(ak,abs(length(k-vec2(0,.066))-.0078)-.0020);
 float ar=abs(length(k-vec2(0,.034))-.040)-.0034;ar=max(ar,k.y-.022);ak=min(ak,ar);
 ak=min(ak,min(seg(k,vec2(-.0385,.024),vec2(-.027,.012)),seg(k,vec2(.0385,.024),vec2(.027,.012)))-.0032);
 c=mix(c,ink,S(px,-px,ak));
 c*=1.-.20*dot(p*vec2(.7,1.),p);c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(c,1);}`};
// "HELLO" in Morse, laid along the wire
let u=0,parts=[];for(const l of['....','.','.-..','.-..','---']){for(const ch of l){const w=ch==='.'?1:3;parts.push([u,u+w]);u+=w+1}u+=2}
const k=.0105,x0=-.27;
art.sun=art.sun.replace('MORSE','('+parts.map(([a,b])=>`step(${(x0+a*k).toFixed(4)},p.x)*step(p.x,${(x0+b*k).toFixed(4)})`).join('+')+')');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 await Promise.all(Object.keys(art).filter(k=>!process.argv[2]||k===process.argv[2]).map(async name=>{
  const pg=await b.newPage();const url=await pg.evaluate(([src,W,H])=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('webgl',{preserveDrawingBuffer:true});
   const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[g.FRAGMENT_SHADER,src]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(P,o)}
   g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(g.getAttribLocation(P,'a'),2,g.FLOAT,false,0,0);
   g.viewport(0,0,W,H);g.uniform2f(g.getUniformLocation(P,'R'),W,H);g.drawArrays(g.TRIANGLES,0,3);return c.toDataURL('image/jpeg',.88)},[common+art[name],W,H]);
  fs.writeFileSync(path.join(__dirname,'../assets/covers',name+'.jpg'),Buffer.from(url.split(',')[1],'base64'));console.log(name)}));
 await b.close()})().catch(e=>{console.error(e);process.exit(1)});
