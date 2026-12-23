// Renders the cover art as JPEGs. Needs Playwright + Chromium. Run: node tools/covers.js [name]
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');
const W=2400,H=1500;
const common=`precision highp float;uniform vec2 R;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
#define S smoothstep
const float px=1./1500.;
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float stars(vec2 p,float k,float th){vec2 g=p*k,i=floor(g);float r=h(i);vec2 c=vec2(h(i+3.),h(i+9.))*.7+.15;return r>th?S(.11,.0,length(fract(g)-c))*(r-th)/(1.-th):0.;}
`;
const art={
kuru:`void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec2 o=vec2(.16,-.02);
 vec3 c=mix(vec3(.012,.075,.090),vec3(.004,.030,.042),S(.1,.9,length(p)));c*=.85+.3*fbm(p*3.);
 float w=.036;float acc=0.;vec3 col=vec3(0);
 float core=length((p-o)*vec2(1.,.86));c+=vec3(.55,.06,.02)*exp(-core*4.2)*.55;
 for(int k=-2;k<=2;k++){
  float i=floor(p.x/w)+float(k);float x0=(i+.5)*w;float r1=h(vec2(i,3.));
  float ds=length((vec2(x0,p.y)-o)*vec2(1.,.86))+.10*(fbm(vec2(x0*5.,p.y*5.)+3.)-.5);
  float sick=S(.40,.30,ds);float ph=p.y*13.+i*.55;
  float smoothw=sin(ph)*.0095;
  float q=p.y*17.+floor(r1*3.)*.33;float tri=(abs(fract(q)-.5)*4.-1.)*.021;
  float x=x0+mix(smoothw,tri,sick);float slope=mix(cos(ph)*.12,1.43,sick);
  float d=abs(p.x-x)/sqrt(1.+slope*slope);
  float th=mix(.0052,.0062,sick);
  float hole=S(.47,.40,fbm(vec2(p.x*13.,p.y*13.)+21.)+.30*S(.02,.30,core));
  float a=S(th+px,th-px,d)*(1.-hole*S(.26,.10,core));
  float round_=sqrt(max(0.,1.-d*d/th/th));
  vec3 well=mix(vec3(.30,.55,.55),vec3(.80,.90,.82),round_)*(.62+.38*cos(ph));
  vec3 ill=mix(vec3(.62,.09,.04),vec3(1.,.50,.22),round_)*(.80+.45*S(.33,.05,ds));
  vec3 cc=mix(well,ill,sick);c=mix(c,vec3(.002,.015,.02),S(.016,.0,d)*.45*(1.-a));c=mix(c,cc,a);}
 c*=1.-.45*dot(p*vec2(.7,1.),p);c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.90)),1);}`,
oklo:`void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float gy=-.135+.012*(fbm(vec2(p.x*3.,1.))-.5)+.05*S(.35,.9,abs(p.x));
 vec3 sky=mix(vec3(.10,.17,.27),vec3(.012,.020,.050),S(gy,.45,p.y));sky+=vec3(.42,.22,.16)*exp(-max(p.y-gy,0.)*9.)*.55;
 sky+=vec3(.9,.95,1.)*(stars(p,50.,.93)+stars(p+7.,95.,.95)*.8)*S(-.05,.15,p.y);
 float band=exp(-pow((p.y-.22-p.x*.38)*4.2,2.));sky+=vec3(.20,.22,.32)*band*fbm(p*4.+2.)*.8;
 // steam in the outline of a cooling tower
 float y=(p.y-gy)/.42;float wob=(fbm(vec2(p.x*7.,p.y*6.-1.))-.5);
 float rad=.112*sqrt(1.+pow((y-.72)/.52,2.));float yy=clamp(y,0.,1.);
 float edge=S(rad+.012,rad-.012,abs(p.x+wob*.020*yy));float shell_=pow(clamp(abs(p.x)/rad,0.,1.),2.2);
 float st=fbm(vec2(p.x*10.+wob*3.,p.y*8.));float body=edge*S(0.,.03,y)*S(1.10,.90,y+.10*wob);
 float dens=body*(.34+.42*shell_+.50*(st-.35));
 vec2 q=p-vec2(.06,gy+.50);float pl=S(.30,.02,length((q+vec2(-.10*(p.y-gy-.42)*3.,0.))*vec2(1.,1.35))+.30*(fbm(p*6.+9.)-.42))*S(.84,1.12,y);
 dens=max(dens,pl*(.35+.8*fbm(p*9.+4.))*.95);
 vec3 stc=mix(vec3(.42,.72,.92),vec3(.93,.90,.88),S(0.,.85,y));sky=mix(sky,stc,clamp(dens,0.,.92));
 // rock, layer on layer
 float z=gy-p.y;float f=z+.030*sin(p.x*2.6+.6)+.016*(fbm(p*vec2(4.,9.))-.5)+.03*p.x;
 float lay=floor(f*34.);float lr=h(vec2(lay,2.));vec3 rock=mix(vec3(.36,.13,.075),vec3(.70,.33,.17),lr);
 rock*=.70+.50*fbm(vec2(p.x*7.,f*85.));rock*=.92+.16*fbm(p*70.);rock*=mix(1.05,.42,S(0.,.36,z));
 rock*=1.-.35*S(.10,.0,abs(fract(f*34.)-.0));
 // the reactor: a lens of light
 vec2 e=(p-vec2(0.,-.315));float L=length(e*vec2(.34,1.9));float ln=L+.035*(fbm(p*14.)-.5);
 vec3 blue=vec3(.12,.55,1.);rock+=blue*exp(-max(ln-.05,0.)*17.)*.95;
 rock=mix(rock,mix(vec3(.75,.95,1.),vec3(.15,.60,1.),S(.0,.10,ln))*(.75+.5*fbm(vec2(p.x*22.,p.y*60.))),S(.105,.085,ln));
 // cracks carrying the steam up
 float cr=0.;for(int i=0;i<5;i++){float k=float(i)-2.;float cx=k*.046*(1.-.45*z/.18)+.030*(fbm(vec2(p.y*16.,k*3.+5.))-.5)*2.;float cw=.0012+.0016*n(vec2(p.y*40.,k));cr+=S(cw,.0002,abs(p.x-cx))*step(z,.165)*.8+S(.016,.0,abs(p.x-cx))*step(z,.165)*.18;}
 rock+=vec3(.20,.62,1.)*min(cr,1.)*.9;
 vec3 c=mix(sky,rock,S(px,-px,p.y-gy));
 c*=1.-.28*dot(p*vec2(.7,1.),p);c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.88)),1);}`,
'clever-hans':`float cap(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t)-mix(ra,rb,t);}
float man(vec2 p){float d=cap(p,vec2(.0,-.100),vec2(.012,.012),.026,.030);
 d=min(d,cap(p,vec2(-.006,-.185),vec2(-.004,-.09),.013,.018));d=min(d,cap(p,vec2(.020,-.185),vec2(.010,-.09),.013,.018));
 d=min(d,cap(p,vec2(.018,.030),vec2(.024,.050),.012,.011));d=min(d,length((p-vec2(.028,.068))*vec2(1.12,1.))-.0225);
 d=min(d,cap(p,vec2(.000,.083),vec2(.060,.076),.0032,.0032));d=min(d,cap(p,vec2(.024,.088),vec2(.026,.112),.0205,.0195));
 d=min(d,cap(p,vec2(-.014,.010),vec2(-.036,-.045),.012,.010));d=min(d,cap(p,vec2(-.036,-.045),vec2(-.010,-.072),.010,.009));return d;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;
 // chestnut coat, hairs flowing round the eye
 vec2 q=p-vec2(0.,-.01);float r=length(q*vec2(.62,1.));float a=atan(q.y,q.x*.62);
 float flow=fbm(vec2(a*34.+fbm(p*4.)*5.,r*7.));float fine=fbm(vec2(a*120.+fbm(p*9.)*7.,r*15.));
 vec3 c=mix(vec3(.20,.070,.030),vec3(.64,.29,.12),flow*.65+fine*.5-.05);c*=.55+.75*S(.95,.25,length(p-vec2(-.18,.24)));
 // lids: two arcs
 float ux=q.x/.56;float up=.262*pow(max(0.,1.-ux*ux),.62)+.030*ux;float lo=-.205*pow(max(0.,1.-ux*ux),.78)+.030*ux;
 float open=min(up-q.y,q.y-lo);open=abs(ux)<1.?open:-length(q-vec2(.56,.03)*sign(ux));
 float rim=S(-.055,-.004,open);c*=1.-.80*rim;
 float fold=abs(q.y-(.345*pow(max(0.,1.-ux*ux*.72),.6)+.02*ux));c*=1.-.55*S(.030,.0,fold)*S(1.12,.8,abs(ux));c+=vec3(.25,.12,.05)*S(.03,.0,abs(fold-.032))*S(1.1,.7,abs(ux))*.5;
 float fold2=abs(q.y+.268*pow(max(0.,1.-ux*ux*.75),.7)-.02*ux);c*=1.-.40*S(.022,.0,fold2)*S(1.1,.7,abs(ux));
 // the eyeball
 vec2 g=q-vec2(0.,.012);float ir=length(g*vec2(.80,1.));float ia=atan(g.y,g.x*.80);
 float fib=fbm(vec2(ia*16.,ir*9.))*.6+fbm(vec2(ia*48.,ir*4.))*.5;
 vec3 iris=mix(vec3(.13,.040,.012),vec3(.86,.42,.10),fib*S(.36,.18,ir)+.10);iris*=mix(.35,1.1,S(.36,.24,ir));
 iris=mix(iris,vec3(.060,.022,.014),S(.315,.350,ir));
 vec2 pq=g*vec2(.74,1.12);float pd=max(length(pq*vec2(1.,1.))-.176,0.);float pe=pow(pow(abs(g.x)/.262,2.6)+pow(abs(g.y)/.168,2.6),1./2.6);
 iris+=vec3(1.,.55,.18)*S(1.30,1.0,pe)*.16;
 // in the pupil: a courtyard, and a man leaning in
 vec2 m=g;m.y+=.05*m.x*m.x*4.;vec3 yard=mix(vec3(.98,.80,.50),vec3(.52,.20,.09),S(-.05,.17,m.y+.35*m.x*m.x));yard=mix(yard,vec3(.30,.13,.065),S(-.078,-.086,m.y+.6*m.x*m.x));
 yard*=mix(1.,.10,S(.55,1.0,pe));
 vec2 mp=(m-vec2(-.018,-.002))*1.32;mp.x-=.30*max(mp.y+.10,0.)*max(mp.y+.10,0.)*3.2;float mm=man(mp);yard=mix(yard,vec3(.035,.014,.012),S(px*1.5,-px*1.5,mm));
 vec2 shd=(m-vec2(-.005,-.150))*vec2(1.,5.);yard*=1.-.5*S(.08,.02,length(shd));
 vec3 eye=mix(iris,yard,S(1.01,.985,pe));
 eye*=mix(.20,1.,S(.0,.085,up-q.y));eye*=mix(.55,1.,S(0.,.03,q.y-lo));
 // window light
 vec2 hl=g-vec2(-.215,.118);eye+=vec3(1.,.95,.85)*S(.030,.016,length(hl*vec2(.75,1.)))*.85;eye+=vec3(.9,.8,.7)*S(.014,.004,length(g-vec2(.235,-.105)))*.35;
 eye+=vec3(.95,.70,.5)*S(.010,.0,abs(q.y-lo-.010))*.35*S(1.,.5,abs(ux));
 c=mix(c,eye,S(-px,px*2.,open));
 // lashes
 float la=0.;for(int i=0;i<26;i++){float t=float(i)/25.;float lx=mix(-.40,.47,t);float u=lx/.56;float ly=.262*pow(max(0.,1.-u*u),.62)+.030*u+q.y*0.;float j=h(vec2(float(i),4.));
  vec2 b0=vec2(lx,ly-.004),b1=b0+vec2(.030*u+.014*(j-.5),.052+.016*j),b2=b0+vec2(.115*u+.020*(j-.5),.078+.030*j);vec2 pr=b0;
  for(int k=1;k<=6;k++){float tt=float(k)/6.;vec2 cu=mix(mix(b0,b1,tt),mix(b1,b2,tt),tt);float wd=mix(.0036,.0008,tt);la=max(la,S(wd,wd*.25,seg(q,pr,cu)));pr=cu;}}
 c=mix(c,vec3(.045,.018,.012),la*.92);
 c*=1.-.42*dot(p*vec2(.62,1.),p);c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.88)),1);}`,
eel:`void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec3 c;
 float hz=.13;vec2 m=vec2(0,.315);float d=length(p-m);
 // sky
 vec3 sky=mix(vec3(.055,.105,.15),vec3(.012,.022,.045),S(hz,.5,p.y));
 sky+=vec3(.30,.42,.46)*exp(-d*7.)*.55+vec3(.1,.15,.17)*exp(-abs(p.y-hz)*22.)*(.4+.6*exp(-p.x*p.x*5.));
 sky*=.86+.28*fbm(p*vec2(3,11)+4.);
 sky+=vec3(.8,.9,1.)*(stars(p,60.,.93)+stars(p+3.,110.,.97))*S(.12,.35,d);
 float mr=.092;vec3 moon=vec3(.96,.94,.85)*(.62+.5*S(.28,.62,fbm((p-m)*17.+2.5)))*(.82+.18*sqrt(max(0.,1.-d*d/mr/mr)));
 sky=mix(sky,moon,S(mr+px,mr-px,d));
 // sea
 float z=hz-p.y;vec3 sea=mix(vec3(.030,.085,.105),vec3(.002,.006,.012),S(0.,.52,z));
 sea+=vec3(.12,.25,.27)*exp(-z*10.)*exp(-p.x*p.x*9.)*.8;
 float rip=fbm(vec2(p.x*9.,z*150./(1.+z*5.)));sea*=.7+.6*mix(rip,.5,S(.0,.35,z));
 // reflection that becomes an eel
 float len=.555,t=clamp(z/len,0.,1.);float amp=.118*S(.02,.24,z);float ph=(z-.05)*15.5;
 float cx=amp*sin(ph);float sl=amp*15.5*cos(ph);float nx=(p.x-cx)/sqrt(1.+sl*sl);
 float w=mix(.088,.0255,S(0.,.2,z));w*=t>.90?sqrt(max(0.,1.-pow((t-.90)/.10,2.))):1.;
 float solid=S(.10,.25,z);float br=n(vec2(p.x*5.+3.,z*190./(1.+z*2.)))+.35*n(vec2(p.x*22.,z*330.));
 float ww=w*mix(.35+1.1*br,1.,solid);
 float body=S(px*1.6,-px*1.6,abs(nx)-ww);
 body*=mix(S(.42,.75,br+.12),1.,solid)*step(z,len);
 float u=nx/max(w,.001);
 vec3 silver=vec3(.93,.94,.87);
 float lit=mix(1.,.16+.95*S(-.75,.35,u)*(1.-.45*S(.5,1.,u)),solid);
 lit*=mix(1.,.86+.25*n(vec2(u*9.,z*420.)),solid);
 vec3 eb=silver*lit;eb=mix(eb,vec3(.05,.10,.13),solid*S(-.18,-.6,u)*.88*S(.985,.86,t));
 eb*=mix(1.,.62,S(.3,1.,t));
 // fin
 float fin=solid*S(.30,.42,z)*S(.90,.72,t);float fw=w+.011;float fm=S(px*2.,-px*2.,abs(nx)-fw)*fin;
 sea+=silver*exp(-max(abs(nx)-w,0.)*34.)*.10*(1.-t*.6);
 sea=mix(sea,vec3(.17,.26,.27)*(.7+.5*n(vec2(z*260.,1.))),fm*.75);
 sea=mix(sea,eb,body*S(0.,.004,z));
 // eye
 float ez=len*.938;float ea=.118,eph=(ez-.05)*15.5;vec2 e=vec2(ea*sin(eph)+.002,hz-ez);float ed=length(p-e);
 sea=mix(sea,vec3(.95,.80,.42),S(.0082+px,.0082-px,ed));sea=mix(sea,vec3(.01),S(.0050+px,.0050-px,ed));
 // drifting larvae, nearly invisible
 vec2 g=p*13.;vec2 gi=floor(g);float r=h(gi+5.);vec2 q=fract(g)-.5-(vec2(h(gi+21.),h(gi+37.))-.5)*.56;q*=1.+1.3*h(gi+51.);float an=r*40.;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;
 float leaf=S(.03,-.01,abs(q.y)-.045*(1.-pow(min(abs(q.x)/.2,1.),2.)))*step(abs(q.x),.2);
 sea+=vec3(.35,.55,.52)*leaf*step(.80,r)*.17*h(gi+61.)*1.5*S(.1,.3,z)*(1.-body);
 c=p.y>hz?sky:sea;
 c*=1.-.35*dot(p*vec2(.8,1.),p);c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.88)),1);}`,
stone:`void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec3 c;
 float hz=.07;vec2 o=vec2(0,hz);vec2 v=p-o;float an=atan(v.y,v.x);float d=length(v);
 float rr=.40+.0035*sin(an*4.+1.)+.012*(fbm(v*9.+3.)-.5);
 vec3 sky=mix(vec3(.98,.71,.49),vec3(.80,.36,.33),S(hz,.52,p.y));
 sky=mix(sky,vec3(1.,.83,.62),exp(-(p.y-hz)*13.)*.7);sky*=.965+.07*fbm(p*vec2(2.,15.));
 // the part of the stone nobody can see
 float dash=S(.46,.40,abs(fract(an/6.28318*110.)-.5)*1.);
 sky=mix(sky,vec3(1.,.95,.86),S(.0017,.0004,abs(d-.40))*dash*.85);
 float z=hz-p.y;vec3 sea=mix(vec3(.035,.30,.33),vec3(.008,.045,.085),S(0.,.52,z));
 sea*=.9+.2*fbm(p*vec2(3.,9.));
 float ray=fbm(vec2((p.x)/(z+.55)*9.,1.7));sea+=vec3(.12,.30,.27)*S(.45,.8,ray)*exp(-z*4.5)*.7;
 vec3 st=vec3(.93,.83,.65)*(.70+.45*fbm(v*6.+2.));
 st*=1.-.30*S(.52,.70,fbm(v*46.));st*=.80+.40*fbm(v*vec2(70.,95.));st*=.85+.3*fbm(vec2(d*50.,an*3.));
 float bev=S(rr-.035,rr,d);st*=1.-.55*bev;
 float hr=.082+.012*(fbm(v*30.+1.)-.5);st*=1.-.5*S(hr+.03,hr,d);
 float ca=1.-abs(2.*fbm(v*11.+fbm(v*7.))-1.);st+=vec3(.5,.6,.45)*pow(ca,14.)*exp(-z*5.)*.5;
 st=mix(st,st*vec3(.28,.62,.66),S(0.,.38,z)*.9);st*=mix(1.12,.42,S(0.,.42,z));
 float ston=S(px*1.5,-px*1.5,d-rr)*S(-px*1.5,px*1.5,d-hr);
 sea+=vec3(.12,.25,.22)*exp(-max(d-rr,0.)*13.)*.35*exp(-z*2.);
 sea=mix(sea,st,ston);
 c=p.y>hz?sky:sea;c+=vec3(1.,.93,.8)*S(.0022,.0,abs(p.y-hz))*.55;
 // canoe, paddler
 vec2 b=p-o;float x=b.x/.085;float top=.007+.016*x*x*x*x;top+=.012*pow(abs(x),12.);float bot=-.008+.043*pow(abs(x),5.);
 float hull=step(abs(x),1.)*S(-px,px,b.y-bot)*S(px,-px,b.y-top);
 float man=min(seg(b,vec2(.003,.008),vec2(.004,.034))-.0044-.0016*S(.012,.034,b.y),length((b-vec2(.0048,.0478))*vec2(1.12,1.))-.0062);
 man=min(man,seg(b,vec2(.004,.036),vec2(.020,.027))-.0022);man=min(man,seg(b,vec2(.004,.033),vec2(.017,.040))-.0022);
 man=min(man,seg(b,vec2(.013,.066),vec2(.027,-.020))-.0013);
 c=mix(c,vec3(.09,.05,.085),max(hull,S(px,-px,man)));
 c*=1.-.28*dot(p*vec2(.8,1.),p);c+=(h(gl_FragCoord.xy)-.5)*.04;gl_FragColor=vec4(c,1);}`,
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
antikythera:`float gear(vec2 v,float r,float k,float dep){float a=atan(v.y,v.x)*k/6.28318;return length(v)-r+dep*abs(fract(a)-.5)*2.;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec2 o=vec2(0,.075),v=p-o;float d=length(v),a=atan(v.y,v.x);float hz=-.335;
 vec3 c=mix(vec3(.030,.085,.090),vec3(.006,.018,.030),S(hz,.5,p.y));
 c+=vec3(.8,.9,.9)*(stars(p,55.,.95)+stars(p+4.,100.,.97)*.7)*S(.45,.75,d);
 float r=.315,e=max(d-r+.012,0.);vec2 dir=v/max(d,.001);
 float ray=fbm(dir*3.2+vec2(d*.8,3.))*.7+fbm(dir*11.+d*1.5)*.45;
 c+=vec3(1.,.72,.38)*exp(-e*(7.+9.*S(.75,.35,ray)))*(.25+1.0*ray)*.95;c+=vec3(1.,.93,.75)*exp(-e*62.)*1.15;
 float t=r*6.28318/64.;float g=gear(v,r+.004,64.,.026);
 // bronze face, barely lit
 float pat=fbm(v*9.+2.);vec3 br=mix(vec3(.040,.075,.070),vec3(.075,.165,.145),S(.4,.72,pat))*(.55+.55*fbm(v*60.));
 br=mix(br,vec3(.22,.125,.055),S(.60,.74,fbm(v*14.+8.))*.55);
 float ln=0.;
 #define L(x) S(.0022,.0006,abs(x))
 ln+=L(d-.272)*.8+L(d-.262)*.4;
 vec2 q=v-vec2(-.085,.050);ln+=L(gear(q,.128,40.,.013));ln+=L(length(q)-.030)+L(length(q)-.104)*.4;
 q=v-vec2(.098,-.006);ln+=L(gear(q,.082,26.,.013));ln+=L(length(q)-.020);
 q=v-vec2(.013,-.142);ln+=L(gear(q,.080,26.,.013));ln+=L(length(q)-.018);ln+=L(length(q)-.058)*.4;
 float tick=step(abs(fract(a/6.28318*223.)-.5),.13)*S(.281,.283,d)*S(.291,.289,d);
 br+=vec3(.80,.58,.30)*(min(ln,1.)*.62+tick*.35);
 br+=vec3(1.,.65,.3)*S(.05,.0,-g)*.05;
 c=mix(c,br,S(px,-px,g));
 // the diamond ring
 vec2 dp=o+r*vec2(cos(.72),sin(.72));float dd=length(p-dp);c+=vec3(1.,.95,.82)*(exp(-dd*42.)*1.8+exp(-dd*11.)*.30);
 // sea
 if(p.y<hz){float z=hz-p.y;vec3 s=mix(vec3(.030,.080,.085),vec3(.004,.014,.022),S(0.,.17,z));float w=.05+z*.75;float rp=n(vec2(p.x*7.+2.,z*210./(1.+z*5.)))+.4*n(vec2(p.x*30.,z*420.));
  s+=vec3(1.,.72,.40)*S(.62,1.1,rp)*exp(-p.x*p.x/(w*w*3.))*(.9-z*3.);s+=vec3(.9,.6,.3)*exp(-z*130.)*.35*exp(-p.x*p.x*4.);c=s;}
 c*=1.-.30*dot(p*vec2(.7,1.),p);c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.88)),1);}`,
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
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float wl=.285,hz=-.175;vec2 bo=vec2(.27,wl);vec3 c;
 vec3 sky=mix(vec3(1.,.80,.60),vec3(.90,.46,.33),S(hz,wl,p.y));
 sky=mix(sky,vec3(.40,.20,.27),S(wl-.02,.52,p.y)*.55);
 vec2 so=p-vec2(-.36,-.045);float sd=length(so);sky+=vec3(1.,.72,.42)*exp(-sd*5.)*.32;sky=mix(sky,vec3(1.,.95,.84),S(.088+px,.088-px,sd));
 // old islands, now mountains
 float m1=hz+.150*pow(max(0.,1.-abs(p.x-.62)/.40),1.3)+.020*fbm(vec2(p.x*14.,1.))+.10*pow(max(0.,1.-abs(p.x+.78)/.32),1.4)-.006;
 float m2=hz+.085*pow(max(0.,1.-abs(p.x-.30)/.34),1.2)+.055*pow(max(0.,1.-abs(p.x+.52)/.30),1.2)+.014*fbm(vec2(p.x*22.,4.))-.006;
 sky=mix(sky,vec3(.83,.45,.37),S(px,-px,p.y-m1));sky=mix(sky,vec3(.68,.31,.31),S(px,-px,p.y-m2));
 // salt floor
 float z=max(hz-p.y,.0008);vec2 g=vec2(p.x/z*.20,.20/z);
 vec3 salt=mix(vec3(.99,.80,.66),vec3(.97,.90,.83),S(0.,.2,z));
 vec2 vo=vor(g*2.6+30.);float fade=S(.012,.10,z);float cr=S(.10,.02,vo.y-.02*fbm(g*9.));
 salt*=.93+.12*fbm(g*3.);salt=mix(salt,vec3(.71,.42,.38),cr*.75*fade);salt+=vec3(.06)*S(.10,.18,vo.y)*S(.26,.18,vo.y)*fade;
 vec2 an=vec2(.215,-.345);
 vec2 sh=(p-an-vec2(.085,-.006))*vec2(1.,5.2);salt*=mix(vec3(.62,.50,.55),vec3(1.),S(.080,.125,length(sh)));
 c=p.y>hz?sky:salt;
 // the surface that is no longer there
 float wx=wl+.0022*sin(p.x*70.)+.0014*sin(p.x*41.+1.);float br=S(.16,.24,fract(p.x*17.))*S(1.,.93,fract(p.x*17.));
 c=mix(c,vec3(1.,.96,.88),S(.0024,.0010,abs(p.y-wx))*br*.95*step(.0,abs(p.x-bo.x)-.100));
 c=mix(c,vec3(1.,.96,.88),S(.0020,.0008,abs(p.y-wx+.016))*S(.55,.6,fract(p.x*9.+.3))*.5);
 // boat with a lateen sail
 vec2 b=p-bo;vec3 ink=vec3(.17,.065,.075);float x=b.x/.098;
 float top=.012+.022*x*x*x*x,bot=-.026+.042*pow(abs(x),4.);
 float hull=step(abs(x),1.)*S(-px,px,b.y-bot)*S(px,-px,b.y-top);
 float mast=seg(b,vec2(-.008,.0),vec2(-.004,.150))-.0020;mast=min(mast,seg(b,vec2(-.080,.050),vec2(.074,.196))-.0019);
 vec2 A=vec2(-.080,.050),B=vec2(.074,.196),C=vec2(.066,.030);
 vec2 e0=B-A,e1=C-B,e2=A-C;float s0=(e0.x*(b.y-A.y)-e0.y*(b.x-A.x))/length(e0),s1=(e1.x*(b.y-B.y)-e1.y*(b.x-B.x))/length(e1)-.012*(1.-pow((b.y-.113)/.083,2.)),s2=(e2.x*(b.y-C.y)-e2.y*(b.x-C.x))/length(e2)+.006;
 float tri=max(max(s0,s1),s2);
 c=mix(c,vec3(1.,.95,.86)*(.90+.12*fbm(b*vec2(40.,14.))),S(px,-px,tri));
 c=mix(c,ink,max(hull,S(px,-px,mast)));
 // the anchor line, all the way down
 vec2 st=bo+vec2(-.072,-.004);float ty=clamp((st.y-p.y)/(st.y-an.y-.070),0.,1.);float lx=mix(st.x,an.x,ty)-.010*sin(ty*3.14159);
 float ro=max(abs(p.x-lx)-.0013,max(p.y-st.y,an.y+.070-p.y));c=mix(c,ink,S(px,-px,ro));
 vec2 k=p-an;float ak=min(seg(k,vec2(0,-.004),vec2(0,.058))-.0036,seg(k,vec2(-.022,.043),vec2(.022,.043))-.0030);
 ak=min(ak,abs(length(k-vec2(0,.066))-.0078)-.0020);
 float ar=abs(length(k-vec2(0,.034))-.040)-.0034;ar=max(ar,k.y-.022);ak=min(ak,ar);
 ak=min(ak,min(seg(k,vec2(-.0385,.024),vec2(-.027,.012)),seg(k,vec2(.0385,.024),vec2(.027,.012)))-.0032);
 c=mix(c,ink,S(px,-px,ak));
 c*=1.-.20*dot(p*vec2(.7,1.),p);c*=.975+.05*fbm(p*vec2(6.,40.));c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(c,1);}`};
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
