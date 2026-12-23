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
 c*=1.-.22*dot(p*vec2(.6,1.),p);c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(pow(max(c,0.),vec3(.9)),1);}`};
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
