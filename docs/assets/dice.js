/* The die: worn terracotta like the ones dug up at Mohenjo-daro, where 1 sits opposite 2, 3 opposite 4 and 5 opposite 6.
   Drawn live with WebGL. Where that is missing, the plain CSS die stays in place. */
(()=>{
const FRAG=`precision highp float;
uniform vec2 S;uniform float K,T,Y,W,M;uniform mat3 R;uniform vec4 D[9];
const vec3 L=vec3(-.46,.76,.46);
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+9.)*.15+n(p*9.1)*.08;}
// distance to the nearest drilled pit; o is 1 on the face with the single pit
float pit(vec3 p,out float o){vec3 a=abs(p);vec2 u;float f,t;o=0.;
 if(a.z>a.x&&a.z>a.y){u=p.xy;t=a.z;f=p.z>0.?1.:2.;}else if(a.x>a.y){u=p.zy;t=a.x;f=p.x>0.?3.:4.;}else{u=p.xz;t=a.y;f=p.y>0.?5.:6.;}
 vec2 q=abs(u);float d=9.,g=length(u*(u.x+u.y>0.?1.:-1.)-.235),c=length(q-.235);
 if(f<1.5){d=length(u);o=1.;}else if(f<2.5)d=g;else if(f<3.5)d=min(g,length(u));else if(f<4.5)d=c;else if(f<5.5)d=min(c,length(u));else d=length(vec2(q.x-.205,min(abs(q.y-.265),q.y)));
 return length(vec2(d,t-.525))-(o>.5?.155:.088);}
float map(vec3 w){vec3 p=(w-vec3(0,Y,0))*R;vec3 q=abs(p)-.405;float b=length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.095;
 if(b>.12)return b-.04;
 b+=.022*(n(p*4.)-.5)+.075*smoothstep(.6,.86,n(p*3.1+5.2))*smoothstep(.55,.72,length(p));
 float o,c=pit(p,o);return max(b,-c)+.0;}
vec3 nor(vec3 p){vec2 e=vec2(1,-1)*.004;return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float nd,nt;
float hit(vec3 o,vec3 d,float far){vec3 c=o-vec3(0,Y,0);float b=dot(c,d),q=b*b-dot(c,c)+.80;nd=9.;if(q<0.)return -1.;q=sqrt(q);float t=max(-b-q,.0);far=min(far,-b+q);if(far<0.)return -1.;
 for(int i=0;i<54;i++){float s=map(o+d*t);if(s<.002)return t;if(s<nd){nd=s;nt=t;}t+=s*.8;if(t>far)break;}return -1.;}
vec3 clay(vec3 w,vec3 rd){vec3 N=nor(w),p=(w-vec3(0,Y,0))*R;float o,c=pit(p,o),f=fb(p*3.4),g=n(p*34.);
 vec3 k=mix(vec3(.40,.135,.06),vec3(.76,.335,.165),smoothstep(.25,.75,f));
 k=mix(k,vec3(.30,.13,.08),.6*smoothstep(.56,.74,fb(p*2.2+11.)));            // soot from the kiln
 k=mix(k,vec3(.80,.60,.42),.5*smoothstep(.57,.72,fb(p*5.+21.)));            // pale salts from the ground
 k*=.84+.3*g;
 float e=smoothstep(.60,.76,length(p));k=mix(k,vec3(.88,.50,.29),.36*e);     // edges rubbed smooth
 float in_=smoothstep(.022,-.0,c);k*=1.-.62*in_;if(o>.5)k=mix(k,vec3(1.,.29,.10)*(.8+.35*g),smoothstep(.016,.004,c));
 N=normalize(N+.16*(vec3(n(p*21.),n(p*21.+7.),n(p*21.+13.))-.5));
 float l=max(dot(N,L),0.),s=1.;vec3 q=w+N*.03;for(int i=0;i<9;i++){float m=map(q);s=min(s,.35+m*9.);q+=L*max(m,.03);}l*=clamp(s,0.,1.);
 vec3 r=k*(l*vec3(1.6,1.34,1.04)+(.5+.5*N.y)*vec3(.22,.30,.33)+max(-N.y,0.)*vec3(.03,.13,.14));
 return r+vec3(1,.8,.6)*.07*pow(max(dot(reflect(rd,N),L),0.),18.);}
float wave(vec2 p){float r=length(p),h=.0075*sin(r*15.-T*2.4)*exp(-r*.9)*smoothstep(.3,.8,r);
 if(W>0.){float f=W*2.3,x=r-f;h+=.085*sin(x*13.)*exp(-x*x*5.)*exp(-W*1.5);x=r-f*.55;h+=.05*sin(x*15.)*exp(-x*x*8.)*exp(-W*1.7);}return h;}
void main(){vec2 u=(gl_FragCoord.xy-vec2(.5*S.x,79.*K/84.))/K;float a=.46,c=cos(a),s=sin(a);
 mat3 V=mat3(1,0,0, 0,c,-s, 0,s,c);vec3 ro=V*vec3(0,0,8.),rd=V*normalize(vec3(u,-8.));ro.y+=.12;
 vec3 bg=vec3(.0235,.2039,.2353),col=bg;float al=0.;
 float tw=-ro.y/rd.y,t=hit(ro,rd,20.),ed=nd,et=nt;vec3 w=ro+rd*tw;
 if(t>0.&&t<tw){col=pow(clay(ro+rd*t,rd),vec3(.4545));al=1.;}
 else{float r=length(w.xz*vec2(1.,.92));al=smoothstep(M,M*.52,r)*smoothstep(0.,.13,gl_FragCoord.y/S.y);
  if(al>0.){vec2 e=vec2(.02,0);vec3 N=normalize(vec3(wave(w.xz-e)-wave(w.xz+e),.04,wave(w.xz-e.yx)-wave(w.xz+e.yx)));
   col=bg*(1.+.10*(1.-r*.5));
   if(t>0.)col=mix(col,pow(clay(ro+rd*t,rd),vec3(.4545)),.30*exp(-(t-tw)*1.6));
   vec3 q=reflect(rd,N);float m=hit(w+vec3(0,.01,0),q,3.);if(m>0.)col=mix(col,pow(clay(w+q*m,q),vec3(.4545)),.34);
   float g=N.x*-.55+N.z*.75;col+=vec3(.42,.72,.72)*clamp(g,0.,1.)*.85-vec3(.02,.08,.09)*clamp(-g*2.,0.,1.);
   col+=vec3(1.,.86,.66)*.9*pow(max(dot(q,normalize(vec3(-.5,.62,-.62))),0.),90.);}}
 if(t<0.&&ed*K<1.3&&et<tw){float v=1.-ed*K/1.3;col=mix(col,pow(clay(ro+rd*et,rd),vec3(.4545)),v);al=max(al,v);} // soft outline
 for(int i=0;i<9;i++){vec3 o=ro-D[i].xyz;float b=dot(o,rd),q=b*b-dot(o,o)+D[i].w*D[i].w;if(D[i].w>0.&&q>0.){float z=sqrt(q)/D[i].w;col=mix(col,mix(vec3(.45,.72,.72),vec3(.95,1.,.98),pow(z,3.)),.85);al=max(al,.9);}}
 gl_FragColor=vec4(col*al,al);}`;
const quat=(x,y,z,a)=>{const s=Math.sin(a/2)/Math.hypot(x,y,z);return[x*s,y*s,z*s,Math.cos(a/2)]};
const mul=([a,b,c,d],[x,y,z,w])=>[d*x+a*w+b*z-c*y,d*y-a*z+b*w+c*x,d*z+a*y-b*x+c*w,d*w-a*x-b*y-c*z];
const slerp=(a,b,t)=>{let d=a.reduce((s,v,i)=>s+v*b[i],0);if(d<0){b=b.map(v=>-v);d=-d}if(d>.9995)return b;const o=Math.acos(d);return a.map((v,i)=>(v*Math.sin((1-t)*o)+b[i]*Math.sin(t*o))/Math.sin(o))};
const mat=([x,y,z,w])=>[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)];
const P=Math.PI,yaw=quat(0,1,0,.62);
// each one brings a different face to the front
const REST=[[0,1,0,0],[0,1,0,P],[0,1,0,-P/2],[0,1,0,P/2],[1,0,0,P/2],[1,0,0,-P/2]].map(q=>mul(yaw,quat(...q)));
const still=matchMedia('(prefers-reduced-motion:reduce)');
const hush=document.documentElement.classList; // while a cover is rising, the die rests
const build=stage=>{
  const cv=document.createElement('canvas'),gl=cv.getContext('webgl',{premultipliedAlpha:true,antialias:false,failIfMajorPerformanceCaveat:true});if(!gl)return;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
  const U=k=>gl.getUniformLocation(pr,k),at={S:U('S'),K:U('K'),T:U('T'),Y:U('Y'),W:U('W'),M:U('M'),R:U('R'),D:U('D')};
  stage.append(cv);stage.classList.add('live');
  const water=stage.closest('.water');let dpr,w,hh,last=0,slow=0;
  const size=d=>{dpr=d;w=cv.width=Math.round(cv.clientWidth*d);hh=cv.height=Math.round(cv.clientHeight*d);gl.viewport(0,0,w,hh)};size(Math.min(2,Math.max(1.5,devicePixelRatio||1)));
  let rest=REST[0],roll=null,lift=0,on=false,raf=0,odd=false;const drops=new Float32Array(36);
  const link=stage.closest('a'),T0=performance.now();
  const FLY=.86,WET=.30; // seconds in the air; height at which the die meets the water
  const draw=now=>{const t=(now-T0)/1000;let y=.33+.035*Math.sin(t*1.5),q=mul(quat(1,0,.4,.05*Math.sin(t*1.1)),rest),wet=0;drops.fill(0);
    lift+=((link.matches(':hover,:focus-visible')&&!roll?1:0)-lift)*.12;y+=.10*lift;q=mul(quat(.5,1,0,-.22*lift),q);
    if(roll){const s=(now-roll.t)/1000,f=Math.min(s/1.25,1),e=1-Math.pow(1-f,2.4);
      q=mul(quat(...roll.axis,roll.spin*(1-e)),slerp(roll.from,roll.to,e));
      if(s<FLY){const k=s/FLY;y=.33+(WET-.33)*k+3.3*k*(1-k)*.98}
      else{wet=s-FLY;y=.33-.52*Math.exp(-wet*3.4)*Math.sin(wet*8.5);
        for(let i=0;i<9;i++){const d=roll.drops[i],v=d[2]*wet-3.9*wet*wet;if(v>-.02&&wet>0)drops.set([Math.cos(d[0])*(.5+d[1]*wet),v,Math.sin(d[0])*(.5+d[1]*wet),d[3]],i*4)}}
      if(s>1.1)y-=2.1*Math.pow(Math.min(1,(s-1.1)/.6),2); // and down it goes
      if(s>4){rest=roll.to;roll=null}}
    gl.uniform2f(at.S,w,hh);gl.uniform1f(at.K,dpr*84);gl.uniform1f(at.T,t);gl.uniform1f(at.Y,y);gl.uniform1f(at.W,wet);gl.uniform1f(at.M,Math.min(165,water.clientWidth/2-2)/84);gl.uniformMatrix3fv(at.R,false,mat(q));gl.uniform4fv(at.D,drops);gl.drawArrays(gl.TRIANGLES,0,3)};
  // at rest it runs at half speed, and it stops when it is off the screen
  const loop=now=>{raf=0;if(!on){last=0;return}
    // a slow phone gets a smaller picture
    if(last&&dpr>1){slow=now-last>26?slow+1:Math.max(0,slow-1);if(slow>7){size(dpr*.7);slow=0}}last=now;odd=!odd;if((roll||odd)&&!hush.contains('rising'))draw(now);raf=requestAnimationFrame(loop)};
  new IntersectionObserver(([e])=>{on=e.isIntersecting&&!still.matches;if(on&&!raf)raf=requestAnimationFrame(loop)}).observe(stage);
  draw(T0);
  cv.addEventListener('webglcontextlost',()=>{on=false;cv.remove();stage.classList.remove('live');delete stage.toss});
  stage.toss=()=>{const R=Math.random;roll={t:performance.now(),from:roll?roll.to:rest,to:REST[Math.floor(R()*6)],axis:[-1,.35+R()*.5,(R()-.5)*.9],spin:P*4,drops:Array.from({length:9},(_,i)=>[i*.7+R()*.5,.5+R()*.9,1.0+R()*1.1,.012+R()*.02])};return 1250};
  // back from a story: the die is afloat again
  addEventListener('pageshow',e=>{if(e.persisted&&roll){rest=roll.to;roll=null}});
};
// nothing is prepared until the reader is close to the die
const near=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){near.unobserve(e.target);build(e.target)}}),{rootMargin:'500px'});
document.querySelectorAll('.stage').forEach(x=>near.observe(x));
})();
