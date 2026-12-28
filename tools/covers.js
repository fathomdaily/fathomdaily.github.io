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
otzi:`float D,Q;void e(vec2 p,vec2 a,vec2 b){vec2 g=b-a,w=p-a;vec2 r=w-g*clamp(dot(w,g)/dot(g,g),0.,1.);D=min(D,dot(r,r));bool c1=p.y>=a.y,c2=p.y<b.y,c3=g.x*w.y>g.y*w.x;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))Q=-Q;}
float sg(vec2 p,vec2 a,vec2 b,out float t){vec2 d=b-a;t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t);}
float vn(vec2 p,vec2 a,vec2 b,float w){float t;float d=sg(p,a,b,t);return exp(-pow(d/(w*(1.15-t)),2.))*(1.-.55*t);}
float ridge(vec2 p){float a=abs(n(p)-.5);return a;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec2 O=vec2(.0,.015);
 vec2 w=p+.0045*vec2(fbm(p*5.),fbm(p*5.+7.));
 float an=-.42,sc=.375;vec2 q=w-O;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q/sc+vec2(0.,.40);
 q+=.030*(vec2(n(q*5.),n(q*5.+5.))-.5)+.007*(vec2(n(q*26.),n(q*26.+5.))-.5);
 D=1e3;Q=1.;e(q,vec2(0.0000,0.0000),vec2(0.0289,-0.0090));e(q,vec2(0.0289,-0.0090),vec2(0.0589,-0.0274));e(q,vec2(0.0589,-0.0274),vec2(0.0900,-0.0550));e(q,vec2(0.0900,-0.0550),vec2(0.1293,-0.0507));e(q,vec2(0.1293,-0.0507),vec2(0.1727,-0.0573));e(q,vec2(0.1727,-0.0573),vec2(0.2200,-0.0750));e(q,vec2(0.2200,-0.0750),vec2(0.2589,-0.0938));e(q,vec2(0.2589,-0.0938),vec2(0.3056,-0.1254));e(q,vec2(0.3056,-0.1254),vec2(0.3600,-0.1700));e(q,vec2(0.3600,-0.1700),vec2(0.3627,-0.1294));e(q,vec2(0.3627,-0.1294),vec2(0.3710,-0.0961));e(q,vec2(0.3710,-0.0961),vec2(0.3850,-0.0700));e(q,vec2(0.3850,-0.0700),vec2(0.4368,-0.0502));e(q,vec2(0.4368,-0.0502),vec2(0.5018,-0.0419));e(q,vec2(0.5018,-0.0419),vec2(0.5800,-0.0450));e(q,vec2(0.5800,-0.0450),vec2(0.5329,-0.0079));e(q,vec2(0.5329,-0.0079),vec2(0.4962,0.0221));e(q,vec2(0.4962,0.0221),vec2(0.4700,0.0450));e(q,vec2(0.4700,0.0450),vec2(0.4663,0.0715));e(q,vec2(0.4663,0.0715),vec2(0.4680,0.0948));e(q,vec2(0.4680,0.0948),vec2(0.4750,0.1150));e(q,vec2(0.4750,0.1150),vec2(0.4208,0.1375));e(q,vec2(0.4208,0.1375),vec2(0.3774,0.1542));e(q,vec2(0.3774,0.1542),vec2(0.3450,0.1650));e(q,vec2(0.3450,0.1650),vec2(0.3752,0.1896));e(q,vec2(0.3752,0.1896),vec2(0.4169,0.2096));e(q,vec2(0.4169,0.2096),vec2(0.4700,0.2250));e(q,vec2(0.4700,0.2250),vec2(0.5020,0.2214));e(q,vec2(0.5020,0.2214),vec2(0.5454,0.2147));e(q,vec2(0.5454,0.2147),vec2(0.6000,0.2050));e(q,vec2(0.6000,0.2050),vec2(0.6075,0.2434));e(q,vec2(0.6075,0.2434),vec2(0.6259,0.2801));e(q,vec2(0.6259,0.2801),vec2(0.6550,0.3150));e(q,vec2(0.6550,0.3150),vec2(0.7041,0.3386));e(q,vec2(0.7041,0.3386),vec2(0.7724,0.3619));e(q,vec2(0.7724,0.3619),vec2(0.8600,0.3850));e(q,vec2(0.8600,0.3850),vec2(0.7873,0.4039));e(q,vec2(0.7873,0.4039),vec2(0.7307,0.4239));e(q,vec2(0.7307,0.4239),vec2(0.6900,0.4450));e(q,vec2(0.6900,0.4450),vec2(0.6829,0.4828));e(q,vec2(0.6829,0.4828),vec2(0.6862,0.5228));e(q,vec2(0.6862,0.5228),vec2(0.7000,0.5650));e(q,vec2(0.7000,0.5650),vec2(0.6347,0.5476));e(q,vec2(0.6347,0.5476),vec2(0.5830,0.5343));e(q,vec2(0.5830,0.5343),vec2(0.5450,0.5250));e(q,vec2(0.5450,0.5250),vec2(0.4845,0.5271));e(q,vec2(0.4845,0.5271),vec2(0.4361,0.5338));e(q,vec2(0.4361,0.5338),vec2(0.4000,0.5450));e(q,vec2(0.4000,0.5450),vec2(0.3172,0.5037));e(q,vec2(0.3172,0.5037),vec2(0.2522,0.4704));e(q,vec2(0.2522,0.4704),vec2(0.2050,0.4450));e(q,vec2(0.2050,0.4450),vec2(0.2006,0.4883));e(q,vec2(0.2006,0.4883),vec2(0.2073,0.5400));e(q,vec2(0.2073,0.5400),vec2(0.2250,0.6000));e(q,vec2(0.2250,0.6000),vec2(0.2631,0.6091));e(q,vec2(0.2631,0.6091),vec2(0.3114,0.6274));e(q,vec2(0.3114,0.6274),vec2(0.3700,0.6550));e(q,vec2(0.3700,0.6550),vec2(0.3269,0.6732));e(q,vec2(0.3269,0.6732),vec2(0.2919,0.6998));e(q,vec2(0.2919,0.6998),vec2(0.2650,0.7350));e(q,vec2(0.2650,0.7350),vec2(0.2655,0.7684));e(q,vec2(0.2655,0.7684),vec2(0.2721,0.8118));e(q,vec2(0.2721,0.8118),vec2(0.2850,0.8650));e(q,vec2(0.2850,0.8650),vec2(0.2333,0.8468));e(q,vec2(0.2333,0.8468),vec2(0.1867,0.8401));e(q,vec2(0.1867,0.8401),vec2(0.1450,0.8450));e(q,vec2(0.1450,0.8450),vec2(0.0936,0.9041));e(q,vec2(0.0936,0.9041),vec2(0.0453,0.9891));e(q,vec2(0.0453,0.9891),vec2(0.0000,1.1000));e(q,vec2(0.0000,1.1000),vec2(-0.0441,0.9962));e(q,vec2(-0.0441,0.9962),vec2(-0.0910,0.9168));e(q,vec2(-0.0910,0.9168),vec2(-0.1406,0.8619));e(q,vec2(-0.1406,0.8619),vec2(-0.1813,0.8574));e(q,vec2(-0.1813,0.8574),vec2(-0.2266,0.8642));e(q,vec2(-0.2266,0.8642),vec2(-0.2764,0.8823));e(q,vec2(-0.2764,0.8823),vec2(-0.2640,0.8278));e(q,vec2(-0.2640,0.8278),vec2(-0.2575,0.7836));e(q,vec2(-0.2575,0.7836),vec2(-0.2571,0.7497));e(q,vec2(-0.2571,0.7497),vec2(-0.2833,0.7138));e(q,vec2(-0.2833,0.7138),vec2(-0.3173,0.6866));e(q,vec2(-0.3173,0.6866),vec2(-0.3589,0.6681));e(q,vec2(-0.3589,0.6681),vec2(-0.3024,0.6400));e(q,vec2(-0.3024,0.6400),vec2(-0.2555,0.6213));e(q,vec2(-0.2555,0.6213),vec2(-0.2182,0.6120));e(q,vec2(-0.2182,0.6120),vec2(-0.2009,0.5503));e(q,vec2(-0.2009,0.5503),vec2(-0.1944,0.4976));e(q,vec2(-0.1944,0.4976),vec2(-0.1988,0.4539));e(q,vec2(-0.1988,0.4539),vec2(-0.2448,0.4794));e(q,vec2(-0.2448,0.4794),vec2(-0.3078,0.5134));e(q,vec2(-0.3078,0.5134),vec2(-0.3880,0.5559));e(q,vec2(-0.3880,0.5559),vec2(-0.4232,0.5444));e(q,vec2(-0.4232,0.5444),vec2(-0.4701,0.5376));e(q,vec2(-0.4701,0.5376),vec2(-0.5287,0.5355));e(q,vec2(-0.5287,0.5355),vec2(-0.5656,0.5448));e(q,vec2(-0.5656,0.5448),vec2(-0.6157,0.5584));e(q,vec2(-0.6157,0.5584),vec2(-0.6790,0.5763));e(q,vec2(-0.6790,0.5763),vec2(-0.6651,0.5331));e(q,vec2(-0.6651,0.5331),vec2(-0.6619,0.4923));e(q,vec2(-0.6619,0.4923),vec2(-0.6693,0.4539));e(q,vec2(-0.6693,0.4539),vec2(-0.7087,0.4322));e(q,vec2(-0.7087,0.4322),vec2(-0.7637,0.4118));e(q,vec2(-0.7637,0.4118),vec2(-0.8342,0.3927));e(q,vec2(-0.8342,0.3927),vec2(-0.7491,0.3690));e(q,vec2(-0.7491,0.3690),vec2(-0.6829,0.3452));e(q,vec2(-0.6829,0.3452),vec2(-0.6353,0.3213));e(q,vec2(-0.6353,0.3213),vec2(-0.6067,0.2856));e(q,vec2(-0.6067,0.2856),vec2(-0.5889,0.2482));e(q,vec2(-0.5889,0.2482),vec2(-0.5820,0.2091));e(q,vec2(-0.5820,0.2091),vec2(-0.5290,0.2189));e(q,vec2(-0.5290,0.2189),vec2(-0.4870,0.2257));e(q,vec2(-0.4870,0.2257),vec2(-0.4559,0.2295));e(q,vec2(-0.4559,0.2295),vec2(-0.4043,0.2137));e(q,vec2(-0.4043,0.2137),vec2(-0.3639,0.1933));e(q,vec2(-0.3639,0.1933),vec2(-0.3346,0.1683));e(q,vec2(-0.3346,0.1683),vec2(-0.3661,0.1571));e(q,vec2(-0.3661,0.1571),vec2(-0.4081,0.1401));e(q,vec2(-0.4081,0.1401),vec2(-0.4607,0.1173));e(q,vec2(-0.4607,0.1173),vec2(-0.4537,0.0968));e(q,vec2(-0.4537,0.0968),vec2(-0.4521,0.0730));e(q,vec2(-0.4521,0.0730),vec2(-0.4559,0.0459));e(q,vec2(-0.4559,0.0459),vec2(-0.4813,0.0225));e(q,vec2(-0.4813,0.0225),vec2(-0.5168,-0.0081));e(q,vec2(-0.5168,-0.0081),vec2(-0.5626,-0.0459));e(q,vec2(-0.5626,-0.0459),vec2(-0.4869,-0.0431));e(q,vec2(-0.4869,-0.0431),vec2(-0.4239,-0.0516));e(q,vec2(-0.4239,-0.0516),vec2(-0.3735,-0.0714));e(q,vec2(-0.3735,-0.0714),vec2(-0.3598,-0.0979));e(q,vec2(-0.3598,-0.0979),vec2(-0.3517,-0.1319));e(q,vec2(-0.3517,-0.1319),vec2(-0.3492,-0.1734));e(q,vec2(-0.3492,-0.1734),vec2(-0.2965,-0.1283));e(q,vec2(-0.2965,-0.1283),vec2(-0.2512,-0.0960));e(q,vec2(-0.2512,-0.0960),vec2(-0.2134,-0.0765));e(q,vec2(-0.2134,-0.0765),vec2(-0.1676,-0.0590));e(q,vec2(-0.1676,-0.0590),vec2(-0.1256,-0.0522));e(q,vec2(-0.1256,-0.0522),vec2(-0.0873,-0.0561));e(q,vec2(-0.0873,-0.0561),vec2(-0.0572,-0.0282));e(q,vec2(-0.0572,-0.0282),vec2(-0.0281,-0.0095));e(q,vec2(-0.0281,-0.0095),vec2(0.0000,0.0000));float sd=Q*sqrt(D);float v=0.;v=max(v,vn(q,vec2(0.,0.),vec2(0,1.04),0.0085));v=max(v,.62*vn(q,vec2(0.0000,0.3120),vec2(0.1626,0.4974),.0040));v=max(v,.62*vn(q,vec2(0.0000,0.3120),vec2(-0.1626,0.4974),.0040));v=max(v,.62*vn(q,vec2(0.0000,0.4576),vec2(0.1367,0.6134),.0040));v=max(v,.62*vn(q,vec2(0.0000,0.4576),vec2(-0.1367,0.6134),.0040));v=max(v,.62*vn(q,vec2(0.0000,0.5928),vec2(0.1126,0.7212),.0040));v=max(v,.62*vn(q,vec2(0.0000,0.5928),vec2(-0.1126,0.7212),.0040));v=max(v,.62*vn(q,vec2(0.0000,0.7176),vec2(0.0904,0.8206),.0040));v=max(v,.62*vn(q,vec2(0.0000,0.7176),vec2(-0.0904,0.8206),.0040));v=max(v,.62*vn(q,vec2(0.0000,0.8320),vec2(0.0700,0.9118),.0040));v=max(v,.62*vn(q,vec2(0.0000,0.8320),vec2(-0.0700,0.9118),.0040));v=max(v,vn(q,vec2(0.,0.),vec2(0.8,0.375),0.0077));v=max(v,.62*vn(q,vec2(0.2400,0.1125),vec2(0.4484,0.0522),.0040));v=max(v,.62*vn(q,vec2(0.2400,0.1125),vec2(0.3270,0.3113),.0040));v=max(v,.62*vn(q,vec2(0.3520,0.1650),vec2(0.5284,0.1140),.0040));v=max(v,.62*vn(q,vec2(0.3520,0.1650),vec2(0.4256,0.3332),.0040));v=max(v,.62*vn(q,vec2(0.4560,0.2137),vec2(0.6026,0.1713),.0040));v=max(v,.62*vn(q,vec2(0.4560,0.2137),vec2(0.5172,0.3535),.0040));v=max(v,.62*vn(q,vec2(0.5520,0.2587),vec2(0.6711,0.2243),.0040));v=max(v,.62*vn(q,vec2(0.5520,0.2587),vec2(0.6017,0.3723),.0040));v=max(v,.62*vn(q,vec2(0.6400,0.3000),vec2(0.7339,0.2728),.0040));v=max(v,.62*vn(q,vec2(0.6400,0.3000),vec2(0.6792,0.3895),.0040));v=max(v,vn(q,vec2(0.,0.),vec2(-0.776,0.382),0.0077));v=max(v,.62*vn(q,vec2(-0.2328,0.1146),vec2(-0.3146,0.3118),.0040));v=max(v,.62*vn(q,vec2(-0.2328,0.1146),vec2(-0.4390,0.0592),.0040));v=max(v,.62*vn(q,vec2(-0.3414,0.1681),vec2(-0.4107,0.3351),.0040));v=max(v,.62*vn(q,vec2(-0.3414,0.1681),vec2(-0.5160,0.1212),.0040));v=max(v,.62*vn(q,vec2(-0.4423,0.2177),vec2(-0.5000,0.3567),.0040));v=max(v,.62*vn(q,vec2(-0.4423,0.2177),vec2(-0.5876,0.1787),.0040));v=max(v,.62*vn(q,vec2(-0.5354,0.2636),vec2(-0.5824,0.3766),.0040));v=max(v,.62*vn(q,vec2(-0.5354,0.2636),vec2(-0.6536,0.2318),.0040));v=max(v,.62*vn(q,vec2(-0.6208,0.3056),vec2(-0.6579,0.3949),.0040));v=max(v,.62*vn(q,vec2(-0.6208,0.3056),vec2(-0.7142,0.2805),.0040));v=max(v,vn(q,vec2(0.,0.),vec2(0.53,-0.05),0.0060));v=max(v,.62*vn(q,vec2(0.1590,-0.0150),vec2(0.2624,-0.1245),.0040));v=max(v,.62*vn(q,vec2(0.1590,-0.0150),vec2(0.2811,0.0732),.0040));v=max(v,.62*vn(q,vec2(0.2332,-0.0220),vec2(0.3228,-0.1169),.0040));v=max(v,.62*vn(q,vec2(0.2332,-0.0220),vec2(0.3390,0.0544),.0040));v=max(v,.62*vn(q,vec2(0.3021,-0.0285),vec2(0.3789,-0.1098),.0040));v=max(v,.62*vn(q,vec2(0.3021,-0.0285),vec2(0.3927,0.0370),.0040));v=max(v,.62*vn(q,vec2(0.3657,-0.0345),vec2(0.4306,-0.1033),.0040));v=max(v,.62*vn(q,vec2(0.3657,-0.0345),vec2(0.4423,0.0209),.0040));v=max(v,.62*vn(q,vec2(0.4240,-0.0400),vec2(0.4781,-0.0973),.0040));v=max(v,.62*vn(q,vec2(0.4240,-0.0400),vec2(0.4878,0.0061),.0040));v=max(v,vn(q,vec2(0.,0.),vec2(-0.514,-0.051),0.0060));v=max(v,.62*vn(q,vec2(-0.1542,-0.0153),vec2(-0.2743,0.0706),.0040));v=max(v,.62*vn(q,vec2(-0.1542,-0.0153),vec2(-0.2550,-0.1231),.0040));v=max(v,.62*vn(q,vec2(-0.2262,-0.0224),vec2(-0.3303,0.0521),.0040));v=max(v,.62*vn(q,vec2(-0.2262,-0.0224),vec2(-0.3137,-0.1160),.0040));v=max(v,.62*vn(q,vec2(-0.2930,-0.0291),vec2(-0.3824,0.0349),.0040));v=max(v,.62*vn(q,vec2(-0.2930,-0.0291),vec2(-0.3681,-0.1094),.0040));v=max(v,.62*vn(q,vec2(-0.3547,-0.0352),vec2(-0.4305,0.0191),.0040));v=max(v,.62*vn(q,vec2(-0.3547,-0.0352),vec2(-0.4183,-0.1033),.0040));v=max(v,.62*vn(q,vec2(-0.4112,-0.0408),vec2(-0.4745,0.0045),.0040));v=max(v,.62*vn(q,vec2(-0.4112,-0.0408),vec2(-0.4644,-0.0977),.0040));
 float st;vec2 b0=vec2(0.,0.);float sm=min(sg(q,b0,vec2(-.035,-.20),st),sg(q,vec2(-.035,-.20),vec2(-.02,-.42),st));
 float px=1.6/(R.y*sc);float leaf=S(px,-px*2.,sd);float stem=S(.0105,.0105-px*2.,sm);
 float L=length(p-O);float glow=exp(-L*L*9.);
 // the ice: clear and black, a little light held in it
 float f=fbm(p*2.2+3.),f2=fbm(p*vec2(3.,7.)+11.);
 vec3 c=mix(vec3(.006,.016,.024),vec3(.074,.190,.228),exp(-L*L*3.6)*(.45+.9*f));c+=vec3(.12,.25,.29)*exp(-L*L*9.)*.30;c*=.72+.55*f2;
 // old cracks
 for(int i=0;i<4;i++){float k=float(i);float a=.35+k*1.17;vec2 u=vec2(cos(a),sin(a));float m=dot(p,u)-(h(vec2(k,3.))-.5)*.95+.10*(fbm(p*1.7+k*9.)-.5)+.012*(n(p*22.+k)-.5);float al=dot(p,vec2(-u.y,u.x));float on=S(.42,.62,n(vec2(al*2.2+k*5.,k)));c+=vec3(.55,.82,.86)*on*(exp(-abs(m)*900.)*.26+exp(-max(m,0.)*24.)*step(0.,m)*.085*(.3+n(p*38.+k)))*(.25+glow);}
 // breath, trapped
 float B=0.;for(int j=0;j<4;j++){float k=17.+float(j)*13.;vec2 u=mat2(.97,.24,-.24,.97)*p*vec2(1.6,.42)*k+float(j)*7.;vec2 id=floor(u);vec2 r=vec2(h(id),h(id+3.3));float ok=step(.90,h(id+9.1));float d=length(fract(u)-.2-.6*r);float rr=.05+.13*h(id+5.);B+=ok*(S(rr,rr*.72,d)*S(rr*.35,rr*.95,d)*.55+S(rr*.35,0.,length(fract(u)-.2-.6*r-rr*vec2(-.35,.4)))*.8)*(1.-.17*float(j));}
 vec3 bub=vec3(.62,.88,.90)*B*(.02+.12*glow);
 // the leaf, lit from behind
 float tr=.50+.50*exp(-pow(length(q-vec2(.0,.30)),2.)*2.6);float bl=fbm(q*7.),fi=n(q*70.);
 vec3 g=mix(vec3(.022,.082,.026),vec3(.155,.330,.060),tr*(.50+.62*bl));g*=.90+.18*fi;
 float net=1.;{vec2 u=q*30.;vec2 id=floor(u);float d1=9.,d2=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 o=vec2(float(a),float(b));float d=length(fract(u)-o-vec2(h(id+o),h(id+o+4.)));if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}net=S(.10,.0,d2-d1);}
 g+=vec3(.10,.17,.045)*net*(.18+tr*.42);g=mix(g,vec3(.50,.62,.24),v*.62);g=mix(g,vec3(.26,.21,.05),S(.60,.80,fbm(q*4.+20.))*.45);
 float em=length((q-vec2(.05,.27)+.045*(vec2(n(q*17.),n(q*17.+3.))-.5))*vec2(1.,1.25));float bk=(1.-.35*v)*(.80+.35*bl);g+=(vec3(1.,.27,.045)*exp(-em*em*95.)*.86+vec3(1.,.62,.26)*exp(-em*em*620.)*.52+vec3(.62,.22,.035)*exp(-em*em*15.)*.46)*bk;
 g*=.70+.42*S(0.,.10,-sd);
 c+=vec3(.16,.30,.14)*exp(-max(sd,0.)*9.)*.10*(1.-leaf);
 c=mix(c,vec3(.34,.42,.12)*(.7+.3*tr),stem*(1.-leaf));c=mix(c,g,leaf);
 // frost creeping over it
 float fr=S(.56,.80,fbm(p*6.5+31.))*S(-.17,.0,sd)*leaf;c=mix(c,vec3(.44,.64,.64),fr*.42);
 c+=bub*(1.-.45*leaf);
 c*=1.-.62*S(.35,1.05,length(p*vec2(.86,1.05)));c+=(h(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.90)),1);}`,
petrov:`float f3(vec3 q,float k){return (fbm(q.xy*k+q.z*k*.7)+fbm(q.yz*k+9.+q.x*k*.6)+fbm(q.zx*k+21.+q.y*k*.5))/3.;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec2 E=vec2(.0,-.105);float er=.345;float ba=1.5708;vec2 bd=vec2(cos(ba),sin(ba));vec2 B=E+bd*er;
 vec2 q=p-E;float r=length(q)/er;float a=acos(clamp(dot(q/max(length(q),1e-4),bd),-1.,1.));
 vec3 c=vec3(.0012,.0030,.0058);c+=vec3(.86,.93,1.)*stars(p+3.,34.,.965)*.55*S(1.0,1.10,r)*S(.05,.45,length(p-B));c+=vec3(.86,.93,1.)*stars(p+9.,71.,.972)*.30*S(1.0,1.10,r)*S(.05,.45,length(p-B));
 // the night side: just enough to know that somebody lives there
 if(r<1.){float z=sqrt(max(0.,1.-r*r));vec3 N=vec3(q/er,z);float cb=cos(5.2),sb=sin(5.2);vec3 M=vec3(cb*N.x+sb*N.z,N.y*.94-.34*N.z*cb,-sb*N.x+cb*N.z);
  float l=f3(M+3.1,1.7)+.14*(f3(M+1.7,6.)-.5);float land=S(.500,.508,l);vec3 g=mix(vec3(.0025,.0065,.0110),vec3(.0065,.0095,.0110),land);
  float dens=S(.47,.66,f3(M+9.,3.6));for(int i=0;i<3;i++){float k=118.+74.*float(i);vec2 u=vec2(atan(M.x,M.z),asin(clamp(M.y,-1.,1.)))*k;vec2 id=floor(u);float s=S(.40,.0,length(fract(u)-.5-(vec2(h(id),h(id+5.))-.5)*.6))*S(1.-.42*dens,1.,h(id+float(i)*7.));g+=vec3(1.,.63,.28)*s*land*dens*pow(z,.55)*(1.25-.22*float(i));}
  g+=vec3(1.,.58,.25)*land*dens*dens*.012*z;
  float tw=exp(-a*a*2.6);g+=vec3(.95,.42,.14)*exp(-(1.-r)*46.)*tw*.55+vec3(.10,.30,.42)*exp(-(1.-r)*17.)*tw*.16;c=g;}
 // the thin air, lit from behind
 float e=(r-1.)*er;float arc=.075+1.35*exp(-a*a*1.25)+.42*exp(-a*.80);float line=exp(-pow((e-.0012)/.0016,2.));float air=S(-.0008,.0006,e)*exp(-max(e,0.)/.0082);float hi=S(-.0008,.0006,e)*exp(-max(e,0.)/.030);
 vec3 warm=mix(vec3(.16,.42,.62),vec3(1.,.72,.42),exp(-a*a*3.2));
 c+=warm*line*arc*1.0+mix(vec3(.05,.20,.34),vec3(.75,.38,.18),exp(-a*a*7.))*air*arc*.62+vec3(.04,.13,.20)*hi*arc*.30;
 // one light on the edge
 vec2 d=p-B;float L=length(d);float out_=S(-.012,.010,e);c+=vec3(1.,.93,.80)*(.000105/(L*L+.000036))*mix(.55,1.,out_);c+=vec3(1.,.66,.34)*(.42*exp(-L*19.)+.050*exp(-L*5.))*mix(.22,1.,out_);
 for(int i=0;i<5;i++){float k=float(i)-2.;float b=k*.30;vec2 v=vec2(sin(b),cos(b));float t=dot(d,v),x=abs(dot(d,vec2(v.y,-v.x)));float ln=.215-.010*k*k;float u=clamp(t/ln,0.,1.);float w=mix(.00150,.00050,u);float m=S(.004,.03,t)*pow(max(0.,1.-t/ln),1.25);c+=mix(vec3(1.,.66,.36),vec3(1.,.94,.84),u)*(exp(-pow(x/w,2.))*1.25+exp(-x*170.)*.055)*m;}
 
 c=1.-exp(-c*1.75);c*=1.-.22*pow(length(p*vec2(.60,.95)),2.4);c+=(h(gl_FragCoord.xy)-.5)*.012;gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.88)),1);}`,
tambora:`float sm(float a,float b,float k){float x=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,x)-k*x*(1.-x);}
float cp(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t)-mix(ra,rb,t);}
float fin(vec2 p,vec2 a,vec2 b,vec2 c,vec2 d,float r){float m=cp(p,a,b,r*1.12,r*1.02);m=sm(m,cp(p,b,c,r*1.04,r*.93),.006);return sm(m,cp(p,c,d,r*.95,r*.74),.006);}
// an open hand, wrist at the origin, about one unit tall
float hand(vec2 p){
 float palm=cp(p,vec2(-.095,.20),vec2(-.120,.405),.090,.085);palm=sm(palm,cp(p,vec2(.075,.18),vec2(.125,.375),.095,.075),.05);palm=sm(palm,cp(p,vec2(.0,.16),vec2(.0,.41),.12,.09),.05);
 float f=fin(p,vec2(-.150,.42),vec2(-.205,.610),vec2(-.232,.725),vec2(-.245,.815),.047);
 f=min(f,fin(p,vec2(-.045,.45),vec2(-.058,.670),vec2(-.060,.800),vec2(-.056,.900),.050));
 f=min(f,fin(p,vec2(.060,.43),vec2(.098,.635),vec2(.120,.755),vec2(.134,.845),.047));
 f=min(f,fin(p,vec2(.150,.38),vec2(.228,.530),vec2(.268,.615),vec2(.298,.685),.040));
 float t=fin(p,vec2(-.110,.17),vec2(-.255,.310),vec2(-.345,.420),vec2(-.392,.515),.056);
 return sm(sm(palm,f,.035),t,.075);}
float bil(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*abs(2.*n(p)-1.);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
const vec2 V=vec2(.250,-.336);const vec2 O=vec2(.215,.120);
float cx(float y){float t=clamp((y-V.y)/.27,0.,1.);return mix(V.x,O.x+.010,S(0.,1.,t))+.005*sin(t*7.)*(1.-t);}
float tpz(vec2 p){return S(.16,.36,length(p-vec2(.225,.07)))*step(0.,p.y);}
float smoke(vec2 p){vec2 w=vec2(fbm(p*9.+2.),fbm(p*9.+7.))-.5,w2=vec2(fbm(p*30.+1.),fbm(p*30.+5.))-.5;
 float lo=S(.05,-.20,p.y),tp=S(.15,.36,length(p-vec2(.225,.07)));vec2 q=p+w*(.019+.026*lo+.026*tp)+w2*(.011+.010*lo+.014*tp);
 float d=hand((q-vec2(O.x+.010,-.092))/.527)*.527;
 float t=clamp((q.y-V.y)/.25,0.,1.);float pl=max(abs(q.x-cx(q.y))-mix(.0075,.054,pow(t,1.35)),max(V.y-.003-p.y,q.y+.03));return sm(d,pl,.032);}
float leak(vec2 dir){float s=0.,ws=0.;vec2 nn=vec2(-dir.y,dir.x);for(int j=0;j<3;j++){vec2 e=normalize(dir+nn*(float(j)-1.)*.055);for(int i=0;i<9;i++){float t=.42+.095*float(i),wt=1.;vec2 q=O+e*.209*t;float hd=min(hand((q-vec2(O.x+.010,-.092))/.527)*.527,max(abs(q.x-.232)-.045,q.y+.03));s+=wt*S(-.002,.010,hd);ws+=wt;}}return S(.18,1.,s/ws);}
float bank(float x){return -.431+.092*S(.15,-.85,x)+.016*S(.45,.85,x)+.010*(fbm(vec2(x*5.,3.))-.5)+.005*(n(vec2(x*60.,1.))-.5);}
float tree(vec2 p){float d=9.;TREE return d;}
// dead wheat: x is ink, y is the ear
vec2 wheat(vec2 p,float k,float sd,float hh){vec2 o=vec2(0.);float i0=floor(p.x*k);for(int j=-3;j<=3;j++){float i=i0+float(j);float a=h(vec2(i,sd)),b=h(vec2(i,sd+7.)),e=h(vec2(i,sd+13.));if(e<.22)continue;
  float x0=(i+a)/k,y0=bank(x0)-.012,H=hh*(.30+.80*b*b+.25*a)*(.45+1.1*n(vec2(x0*7.,sd))),B=(.003+.017*e*e)*(h(vec2(i,sd+19.))<.10?-1.:1.);B*=min(1.,H/.050);float u=(p.y-y0)/H;
  float cu=clamp(u,0.,1.),xs=x0+B*cu*cu*cu;float sl=3.*B*cu*cu/H;float w=abs(p.x-xs)/sqrt(1.+sl*sl)+max(abs(u-cu)-.0,0.)*H;o.x=max(o.x,S(.0011+px*.6,.0004,w));
  vec2 t0=vec2(x0+B,y0+H),t1=t0+vec2(sign(B)*(.0025+.004*e),.003-.004*e),t2=t1+vec2(sign(B)*(.003+.003*b),-.006-.007*b);float he=min(seg(p,t0,t1)-.0007,seg(p,t1,t2)-.0017);o.y=max(o.y,S(px,-px,he));}return o;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float hz=-.385;
 // early morning: cool above, warm along the horizon
 vec2 w=vec2(fbm(p*vec2(1.3,2.4)+1.),fbm(p*vec2(1.3,2.4)+8.));float cl=fbm(p*vec2(1.4,3.8)+w*1.7+2.),cf=fbm(p*vec2(3.6,9.)+w*2.5+5.);
 vec2 v=p-O;float d=length(v),r=.209,ot=max(d-r,0.);float near=exp(-pow((p.x-O.x)/.85,2.));
 float y0=(p.y-hz)/.885;vec3 c=mix(vec3(.980,.790,.580),vec3(.745,.735,.690),S(.0,.40,y0));c=mix(c,vec3(.400,.500,.575),S(.25,1.10,y0));c=mix(c,vec3(.560,.600,.610),(1.-near)*.45*S(.5,.0,y0));
 float cd=S(.48,.80,fbm(p*vec2(1.0,3.0)+w*1.3+20.));vec3 cc=mix(vec3(.460,.505,.540),vec3(.790,.640,.510),S(.55,.02,y0)*near);
 c*=.84+.30*S(.22,.78,cl)+.12*(cf-.5);c=mix(c,cc,cd*.60);
 // the Sun, low and golden behind thin cloud
 vec2 dir=v/max(d,.001);float lk=leak(dir),fine=.72+.56*fbm(dir*17.+3.);float beam=lk*fine*S(-.01,.16,d-r)*exp(-ot*2.0)*mix(1.,.62,S(.0,.5,v.y));
 c*=mix(1.,mix(.80,1.03,lk),S(.0,.10,ot)*exp(-ot*.9));c+=vec3(1.,.74,.40)*beam*.33;c+=vec3(1.,.72,.38)*lk*S(.05,-.30,v.y)*exp(-ot*1.2)*.10;
 vec3 gold=vec3(1.,.70,.33);c+=gold*exp(-ot*3.4)*.25*(.45+.9*cl);c+=vec3(1.,.80,.46)*exp(-ot*16.)*.17;
 vec3 sun=mix(vec3(1.26,1.02,.55),vec3(1.34,1.24,.92),S(r,.04,d));
 float veil=S(.42,.78,fbm(p*vec2(1.9,10.)+w*2.4+11.));sun=mix(sun,vec3(1.06,.84,.52),veil*.42*S(.04,-.20,v.y));
 c=mix(c,sun,S(.010,-.010,d-r));
 // far hills in the haze
 for(int i=0;i<2;i++){float k=float(i);float hl=hz+.012+(.085-.030*k)*pow(abs(fbm(vec2(p.x*(1.7+k*1.1)+k*9.+2.,k*3.))),1.5)*(1.-.75*exp(-pow((p.x-V.x)/.20,2.)));
  float m=S(.004,-.004,p.y-hl);c=mix(c,mix(mix(vec3(.560,.590,.600),vec3(.800,.665,.530),near),mix(vec3(.420,.465,.490),vec3(.620,.530,.450),near),k),m*.70*S(hz-.01,hl,p.y));}
 // the sea, catching the light
 if(p.y<hz){float dy=hz-p.y;float rp=fbm(vec2(p.x*20./(1.+dy*12.),dy*210./(1.+dy*8.)));vec3 sea=mix(mix(vec3(.560,.600,.610),vec3(.800,.680,.540),near*.8),vec3(.270,.350,.400),S(0.,.105,dy));sea*=.80+.42*rp;
  float path=exp(-pow(abs(p.x-O.x)/(.17+dy*.9),2.));sea+=vec3(1.,.74,.38)*path*S(.44,.70,rp)*.50;sea+=vec3(1.,.74,.40)*lk*S(.40,.72,rp)*.42*exp(-ot*.8);c=sea;}
 // the hand of smoke, the grey of ash
 float h0=smoke(p);float m=S(.004+.010*tpz(p),-.006-.016*tpz(p),h0);
 vec2 b=p*15.+vec2(0.,1.);b+=.9*vec2(fbm(p*7.),fbm(p*7.+4.));
 float b0=bil(b),bx=bil(b+vec2(.10,0.)),by=bil(b+vec2(0.,.10));vec2 gr=vec2(bx-b0,by-b0)*4.2;float in0=S(0.,-.045,h0);
 float lit=clamp(.44+dot(gr,normalize(vec2(-.4,.85)))*.85+(1.-in0)*.18,0.,1.3);
 vec3 k=mix(vec3(.175,.178,.180),vec3(.530,.525,.515),lit*(.50+.75*b0));
 float back=S(r+.10,r-.12,d);k+=vec3(1.,.72,.36)*exp(min(h0,0.)*85.)*(.06+.94*back)*.36;k*=.90;k+=vec3(.55,.33,.13)*back*S(.62,.20,b0)*S(-.022,-.002,h0)*.22;
 float up=p.y-V.y;float fu=S(.215,-.01,up+.07*(fbm(p*13.)-.5)),cr=S(.34,.74,1.-b0+.25*fu);
 k=mix(k,mix(vec3(.360,.120,.085),vec3(.900,.230,.065),cr),fu*(.30+.62*cr));k+=vec3(.90,.36,.08)*S(.050,.0,up)*(.20+.55*cr);
 c+=vec3(.60,.16,.05)*exp(-length((p-V-vec2(0.,.02))*vec2(1.1,.85))*19.)*.30*step(hz,p.y);
 if(p.y>hz)c=mix(c,k,m*S(-.004,.005,up)*.97);
 // the mountain
 float ax=abs(p.x-V.x);float prof=V.y+.002-.72*max(ax-.008,0.)/(1.+ax*4.6)+.0040*(fbm(vec2(p.x*150.,2.))-.5);float mt=S(px,-px,p.y-prof)*step(hz,p.y);
 float rk=fbm(vec2((p.x-V.x)/(V.y-p.y+.02)*2.4,p.y*50.));vec3 mc=mix(vec3(.225,.195,.180),vec3(.380,.330,.290),rk);mc=mix(mc,vec3(.660,.560,.460),S(.040,.0,p.y-hz)*.45);mc+=vec3(.75,.18,.04)*S(.008,.0,prof-p.y)*exp(-ax*60.)*.8;c=mix(c,mc,mt);
 // one thin line of lava, down to the water
 {float dn=clamp((V.y-p.y)/(V.y-hz),0.,1.),lx=V.x-.026*dn-.006*sin(dn*7.)*dn+.0022*(n(vec2(dn*13.,4.))-.5),wd=abs(p.x-lx);float on=step(hz-.0005,p.y)*step(p.y,V.y+.001);
  c=mix(c,mix(vec3(1.,.62,.20),vec3(.93,.23,.05),dn),S(.0021,.0008,wd)*on);c+=vec3(.70,.16,.03)*exp(-wd*230.)*.35*on*mt;
  if(p.y<hz)c+=vec3(.95,.27,.06)*exp(-abs(p.x-lx)*150.)*exp(-(hz-p.y)*42.)*(.25+.9*fbm(vec2(p.x*50.,p.y*260.)));}
 // haze on the water
 c=mix(c,mix(vec3(.690,.700,.690),vec3(.930,.780,.600),near),exp(-abs(p.y-hz-.002)*34.)*(.06+.40*fbm(vec2(p.x*2.6,p.y*13.)+4.)));
 // one ship, far off
 vec2 q=(p-vec2(-.120,hz+.001))/.021;float hl=max(abs(q.x)-1.+.35*(.32-q.y),max(q.y-.32-.10*q.x*q.x,-q.y));
 float ms=min(max(abs(q.x+.30)-.045,q.y-1.75),max(abs(q.x-.32)-.045,q.y-1.60));ms=max(ms,-q.y);
 float sl=9.;for(int i=0;i<2;i++){float x=i==0?-.30:.32;vec2 z=q-vec2(x+.05,.78);sl=min(sl,max(abs(z.x)-.27+.05*z.y,abs(z.y)-.26));z=q-vec2(x+.05,1.32);sl=min(sl,max(abs(z.x)-.21+.05*z.y,abs(z.y)-.20));}
 c=mix(c,sl<min(hl,ms)?vec3(.560,.500,.430):vec3(.300,.270,.250),S(px*44.,-px*44.,min(min(hl,ms),sl))*.80);
 // the near bank: a dead field, a bare tree
 float bk=bank(p.x);c=mix(c,mix(vec3(.640,.600,.540),vec3(1.,.820,.560),lk),exp(-abs(p.y-bk-.014)*24.)*.62*fbm(p*vec2(4.,18.)+31.));
 float tr=tree(p);vec3 ink=vec3(.150,.125,.105);c=mix(c,ink+.060*S(-.40,.2,p.y),S(px,-px,tr)*.97);
 vec2 w1=wheat(p,135.,3.,.060);c=mix(c,vec3(.480,.400,.290),w1.x*.8);c=mix(c,mix(vec3(.500,.410,.280),vec3(.800,.610,.340),lk),w1.y*.9);
 float gd=S(px*2.,-px*2.,p.y-bk);
 if(gd>0.){float dp=max(bk-p.y,0.),z=1./(dp*7.+.22);vec2 g=vec2(p.x*27.,p.y*60.+p.x*5.)+.8*vec2(fbm(p*22.),fbm(p*22.+6.));
  float q0=bil(g),q1=bil(g+vec2(-.10,.16)),cl1=fbm(p*vec2(120.,190.)),cl2=n(p*vec2(300.,420.)),big=fbm(p*vec2(5.,15.)+12.),und=fbm(p*vec2(3.4,20.)+3.);
  float sl=clamp(.26+(q0-q1)*2.1+q0*.42+(cl1-.5)*.75+(und-.5)*.75,0.,1.3);
  float row=(p.x-1.50)/(dp+1.)*18.+.62*(fbm(p*vec2(8.,20.))-.5)+.34*(fbm(p*vec2(38.,70.)+4.)-.5),fr=fract(row),rg=.5-.5*cos(fr*6.283),side=-sin(fr*6.283);
  float wk=.55+.60*fbm(p*vec2(6.,17.)+40.);sl=clamp(sl*.86+(rg*.30-side*.13)*wk-.02,0.,1.3);
  vec3 so=mix(vec3(.115,.082,.058),vec3(.560,.415,.265),sl);so=mix(so,vec3(.480,.385,.240),S(.52,.74,big)*.40);so*=.82+.36*cl2;so*=(.74+.38*S(.05,.34,q0))*mix(1.,mix(1.,.44+.66*S(.0,.50,rg),wk),S(.0,.022,dp));
  float sun1=lk*exp(-max(ot-.30,0.)*.55)*S(.30,.62,fbm(vec2(atan(v.x,-v.y)*3.2,4.))+.12);so*=mix(.72,1.75,sun1);so+=vec3(.46,.29,.11)*sun1*S(.40,.95,sl)*.75;
  so+=vec3(1.,.70,.36)*S(.012,.0,dp)*(.10+.42*sun1);so*=mix(1.08,.68,S(.0,.12,dp));
  // stubble left standing along the rows
  {float r0=floor(row),st=0.;for(int a=-1;a<=1;a++)for(int b1=0;b1<4;b1++){float ri=r0+float(a),dj=floor(dp/.010)+float(b1);float e1=h(vec2(ri,dj)),e2=h(vec2(ri+40.,dj));if(e1<.42)continue;float dq=(dj+.15+.7*e2)*.010,x1=1.50+(ri+.5+.55*(fract(e1*7.)-.5))*(dq+1.)/18.,y1=bank(x1)-dq,l1=(.007+.011*e2)*(1.+dq*4.);
   st=max(st,S(.0013+dq*.004,.0003,seg(p,vec2(x1,y1),vec2(x1+(e2-.35)*.007,y1+l1)))*(.55+.45*e1));}
   so=mix(so,mix(vec3(.430,.340,.215),vec3(.860,.660,.380),sun1),st*.85);}
  // the tree's shadow, falling towards us
  float sx=-.575-(dp)*1.25+.012*(fbm(vec2(dp*60.,1.))-.5);so*=1.-.45*S(.016,.004,abs(p.x-sx))*S(.075,.0,dp);
  c=mix(c,so,gd);}
 vec2 w2=wheat(p+vec2(.004,.012),92.,21.,.082);c=mix(c,vec3(.235,.190,.140),w2.x);c=mix(c,mix(vec3(.310,.245,.165),vec3(.620,.450,.235),lk),w2.y);
 c*=.94-.26*dot(p*vec2(.60,1.),p);float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.88);
 c+=(h(gl_FragCoord.xy)-.5)*.026;gl_FragColor=vec4(pow(max(c,0.),vec3(.88)),1);}`,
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
// The bare tree on the Tambora cover: grown branch by branch, always the same way
{let s=1720;const q=()=>(s=s*16807%2147483647)/2147483647,out=[],f=x=>x.toFixed(4);
 const grow=(x,y,a,l,w,k)=>{let px=x,py=y;for(let i=0;i<4;i++){a+=(q()-.5)*(k?.75:.42)-a*.05;const nx=px+Math.sin(a)*l/4,ny=py+Math.cos(a)*l/4,w1=Math.max(.0006,w*(1-i*.11));out.push(`d=min(d,seg(p,vec2(${f(px)},${f(py)}),vec2(${f(nx)},${f(ny)}))-${w1.toFixed(5)});`);px=nx;py=ny;
   if(k<5&&i>0&&i<3&&q()<(k?.40:.55))grow(px,py,a+(q()<.5?-1:1)*(.6+q()*.7),l*(.38+q()*.35),w1*.45,k+1)}
  if(k<5){const t=.22+q()*.4,z=q()<.5?-1:1;grow(px,py,a-t*z,l*(.62+q()*.22),w*.62,k+1);if(q()<.8)grow(px,py,a+t*z*(.9+q()*.8),l*(.42+q()*.3),w*.46,k+1)}};
 grow(-.575,-.392,.12,.17,.0115,0);art.tambora=art.tambora.replace('TREE','if(p.x<-.12&&p.y>-.43){'+out.join('')+'}')}
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 await Promise.all(Object.keys(art).filter(k=>!process.argv[2]||k===process.argv[2]).map(async name=>{
  const pg=await b.newPage();const url=await pg.evaluate(([src,W,H])=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('webgl',{preserveDrawingBuffer:true});
   const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[g.FRAGMENT_SHADER,src]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(P,o)}
   g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(g.getAttribLocation(P,'a'),2,g.FLOAT,false,0,0);
   g.viewport(0,0,W,H);g.uniform2f(g.getUniformLocation(P,'R'),W,H);g.drawArrays(g.TRIANGLES,0,3);return c.toDataURL('image/jpeg',.88)},[common+art[name],W,H]);
  fs.writeFileSync(path.join(__dirname,'../assets/covers',name+'.jpg'),Buffer.from(url.split(',')[1],'base64'));console.log(name)}));
 await b.close()})().catch(e=>{console.error(e);process.exit(1)});
