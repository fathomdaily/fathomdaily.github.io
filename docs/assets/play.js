// The hands-on piece inside each story. In a content file, a line such as  :::strait  places one.
const small=()=>matchMedia('(max-width:600px)').matches;
const NS='http://www.w3.org/2000/svg';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const svg=(vb,html,label)=>{const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',vb);s.setAttribute('role','img');s.setAttribute('aria-label',label);s.innerHTML=html;return s};
const shell=(el,title,hint,art)=>{const h=document.createElement('p');h.className='play-t';h.textContent=title;const p=document.createElement('p');p.className='play-h';p.textContent=hint;const c=document.createElement('div');c.className='play-c';const o=document.createElement('p');o.className='play-o';o.setAttribute('role','status');el.append(h,p,art,c,o);return{c,o}};
const button=(c,t,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',()=>f(b));c.append(b);return b};
const slider=(c,label,min,max,val,step,f)=>{const l=document.createElement('label');l.textContent=label;const i=document.createElement('input');i.type='range';Object.assign(i,{min,max,step,value:val});i.addEventListener('input',()=>f(+i.value));l.append(i);c.append(l);return i};
const tween=(from,to,ms,f,done)=>{if(calm){f(to);done&&done();return()=>{}}let id,t0;const go=t=>{t0??=t;const k=Math.min(1,(t-t0)/ms);f(from+(to-from)*k);k<1?id=requestAnimationFrame(go):done&&done()};id=requestAnimationFrame(go);return()=>cancelAnimationFrame(id)};
const n=x=>Math.round(x).toLocaleString('en-GB');

const PLAY={
noon(el){
  const P=(a,r)=>[400+r*Math.sin(a),330-r*Math.cos(a)],N=['VI','VII','VIII','IX','X','XI','XII','I','II','III','IV','V','VI'];let d='<rect width="800" height="380" fill="#04202a"/><path d="M90 330A310 310 0 0 1 710 330Z" fill="#f7e6cb"/><path d="M160 330A240 240 0 0 1 640 330" fill="none" stroke="#0a3a44" stroke-width="2"/>';
  for(let h=-6;h<=6;h+=.25){const a=h*Math.PI/12,f=h%1===0,[x,y]=P(a,240),[X,Y]=P(a,f?210:h%.5===0?226:232);d+=`<path d="M${x} ${y}L${X} ${Y}" stroke="#0a3a44" stroke-width="${f?4:2}"/>`;if(f&&Math.abs(h)<6){const[u,v]=P(a,274);d+=`<text x="${u}" y="${v+10}" text-anchor="middle" font-size="28" font-weight="500" fill="#0a3a44">${N[h+6]}</text>`}}
  const s=svg('0 0 800 380',d+'<path class="sh" d="M390 330L400 112L410 330Z" fill="#0a3a44"/><circle cx="400" cy="330" r="15" fill="#ff6a3d"/>','A sundial seen from above. Its shadow slips slowly back from twelve as the years go by');
  const {c,o}=shell(el,'Noon, if nobody waits','It is noon by the clock. Move the years along, and see what the sundial says.',s),sh=s.querySelector('.sh'),b=document.createElement('p');b.className='play-n';b.textContent='A rough guess, from how the Earth has slowed since Babylon. It may well do something else.';o.after(b);
  slider(c,'Year',2027,4000,2027,1,y=>{const m=(32.5*((y-1820)/100)**2-139)/60,k=Math.round(Math.max(0,m)),t=720-k,q=`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;sh.setAttribute('transform',`rotate(${-Math.max(0,m)/4} 400 330)`);
    o.textContent=`In ${y}, the clock says 12:00 and the sundial says ${q}. `+(k<1?'Nobody can tell.':k<5?'You could blame the sundial.':k<20?'Your train still leaves by the clock.':k<50?'The mornings have begun to seem dark.':k<75?'About an hour. This is where somebody has to do something.':k<170?'Lunch is really a late breakfast.':'Worse, by now, than the far west of China today.')});
},
dolls(el){
  const who=['the fisherman','the fisherman’s sister','the lady next door','a trader','the trader’s cousin','a man on the radio','the newspaper'],col=['#f7e6cb','#ffb27a','#ff6a3d','#c04a22','#8f3a1c','#2a7f86','#1d6068','#144a52'],word=x=>x[0].toUpperCase()+x.slice(1);
  const say=['You can see it from here. This would be a good time to move.','He saw it, and he has told you. You can look him in the eye.','She didn’t see it. But you could go and ask him.','Three people now, and only one of them was there.','The trader isn’t sure whether it was a jaguar or a large dog.','He has never been to that river.','By now it’s two jaguars.','It must be true. It’s in the newspaper.'];
  const s=svg('0 0 800 340','<rect width="800" height="340" fill="#04202a"/><g class="set"></g>','Boxes inside boxes, one for each person who passed the story on, with a jaguar’s eyes in the smallest'),set=s.querySelector('.set');
  const {c,o}=shell(el,'How far away is the jaguar?','Pass the story on, and watch it go one box deeper each time. Then lay it flat.',s),out=document.createElement('p');out.className='play-s';o.before(out);let k=0,flat=false;
  const eyes=(x,y,r)=>`<g fill="#ff6a3d"><ellipse cx="${x-r*1.5}" cy="${y}" rx="${r}" ry="${r*.72}"/><ellipse cx="${x+r*1.5}" cy="${y}" rx="${r}" ry="${r*.72}"/></g><g fill="#04202a"><ellipse cx="${x-r*1.5}" cy="${y}" rx="${r*.24}" ry="${r*.62}"/><ellipse cx="${x+r*1.5}" cy="${y}" rx="${r*.24}" ry="${r*.62}"/></g>`;
  const draw=()=>{let h='';
    if(flat){const w=(740-k*12)/(k+1);for(let i=0;i<=k;i++)h+=`<rect x="${30+i*(w+12)}" y="100" width="${w}" height="140" fill="${i?col[i]:'#0b3a42'}"/>`;h+=eyes(30+w/2,170,Math.min(26,w*.17))}
    else{for(let i=k;i>=1;i--){const q=(k-i)*18;h+=`<rect x="${30+q*2.1}" y="${20+q}" width="${740-q*4.2}" height="${300-2*q}" fill="${col[i]}"/>`}const q=k*18;h+=`<rect x="${30+q*2.1}" y="${20+q}" width="${740-q*4.2}" height="${300-2*q}" fill="#0b3a42"/>`+eyes(400,170,54-k*6.4)}
    set.innerHTML=h;
    out.textContent=!k?'There is a jaguar by the river.':flat?'There is a jaguar by the river. '+who.slice(0,k).map((x,i)=>i?`${word(who[i-1])} told ${i===1?'his sister':x}.`:`${word(x)} saw it.`).join(' ')+` ${word(who[k-1])} told you.`:word(who.slice(0,k).reverse().map((x,i)=>`${x} ${i?'said':'says'} that `).join('')+'there is a jaguar by the river.');
    o.textContent=flat&&k?'The same news, laid side by side. Every sentence stands on its own, and you can see who was there.':say[k];on.disabled=k===who.length;fl.disabled=!k;fl.setAttribute('aria-pressed',flat);fl.textContent=flat?'Put it back in the boxes':'Lay it flat'};
  const on=button(c,'Pass it on',()=>{k=Math.min(who.length,k+1);draw()}),fl=button(c,'Lay it flat',()=>{flat=!flat;draw()});button(c,'Start again',()=>{k=0;flat=false;draw()});draw();
},
digits(el){
  const W=800,H=330,B0=286,bw=64,X=d=>50+(d-1)*79,law=[1,2,3,4,5,6,7,8,9].map(d=>Math.log10(1+1/d)),SC=430,cap=.60;
  const his='1927.48 27902.31 86241.90 72117.46 81321.75 97473.96 93249.11 89658.17 87776.89 92105.83 79949.16 87602.93 96879.27 91806.47 84991.67 90831.83 93766.67 88338.72 94639.49 83709.28 96412.21 88432.86 71552.16'.split(' '),two=Array.from({length:100},(_,i)=>String(2n**BigInt(i+1)));
  const s=svg(`0 0 ${W} ${H}`,`<rect width="${W}" height="${H}" fill="#04202a"/>${law.map((p,i)=>`<rect class="b" x="${X(i+1)}" y="${B0}" width="${bw}" height="0" fill="#ff6a3d"/><path d="M${X(i+1)-6} ${B0-p*SC}h${bw+12}" stroke="#f7e6cb" stroke-width="5"/><text x="${X(i+1)+bw/2}" y="${H-10}" text-anchor="middle" font-family="Jost,sans-serif" font-size="30" font-weight="500" fill="#f7e6cb">${i+1}</text>`).join('')}`,'Nine bars, one for each first digit from 1 to 9, with a pale line showing where Benford’s law expects each one to reach');
  const {c,o}=shell(el,'Make up some numbers','Invent amounts of money, as innocently as you can. The orange bars count your first digits. The pale lines are where honest numbers usually end up.',s),bars=[...s.querySelectorAll('.b')];let mine=[],stop=()=>{};
  const show=l=>{const k=Array(9).fill(0);l.forEach(x=>k[+x[0]-1]++);const from=bars.map(b=>+b.getAttribute('height')),to=k.map(v=>Math.min(cap,l.length?v/l.length:0)*SC);stop();stop=tween(0,1,450,t=>bars.forEach((b,i)=>{const h=from[i]+(to[i]-from[i])*t;b.setAttribute('height',h);b.setAttribute('y',B0-h)}));return k};
  const form=document.createElement('form'),l=document.createElement('label'),i=document.createElement('input');form.className='say';form.noValidate=true;l.textContent='An amount';Object.assign(i,{type:'text',inputMode:'decimal',autocomplete:'off',maxLength:14,placeholder:'such as 4120.75'});l.append(i);form.append(l);const add=document.createElement('button');add.type='submit';add.textContent='Add it';form.append(add);c.append(form);
  form.addEventListener('submit',e=>{e.preventDefault();const v=i.value.replace(/[^0-9]/g,'').replace(/^0+/,'');if(!v){o.textContent='That one needs a digit from 1 to 9 in it.';i.focus();return}mine.push(v);i.value='';i.focus();const k=show(mine),t=mine.length,hi=k.slice(4).reduce((a,b)=>a+b,0);
    o.textContent=t<10?`${t} so far. Keep going to ten.`:`${t} numbers. ${k[0]||'None'} of them ${k[0]===1?'begins':'begin'} with a 1, and about ${Math.round(t*.301)} would be usual. ${hi} ${hi===1?'begins':'begin'} with 5 or more, and about ${Math.round(t*.301)} would be usual. `+(k[0]<t*.2?'You were a little shy of the ones. Nearly everyone is.':hi>t*.45?'You like a big number.':'Not bad at all. Ten is a small sample, though. Try for thirty.')});
  button(c,'His 23 cheques',()=>{show(his);o.textContent='Arizona, October 1992. Twenty-one of the twenty-three begin with a 7, an 8 or a 9. The tallest bars should be on the left.'});
  button(c,'Keep doubling',()=>{const k=show(two);o.textContent=`2, 4, 8, 16, and so on, a hundred times. Nobody chose these, and ${k[0]} of them begin with a 1. They sit on the lines almost exactly.`});
  button(c,'Start again',()=>{mine=[];show([]);o.textContent='Nothing yet. Try ten of them.'});
  o.textContent='Nothing yet. Try ten of them.';
},
pulsar(el){
  const L=[['The first one',.7477,'Once every 1.337 seconds. This is what was in the scruff.'],['Vela',11.19,'Eleven times a second. It’s about eleven thousand years old, which is young.'],['The Crab',29.6,'Thirty times a second. A few people can see this one flash.'],['Recycled',641.93,'642 times a second. It has stopped being a tick and become a note, a little above D sharp.'],['The fastest',716.36,'716 times a second, somewhere between F and F sharp. Its equator moves at about a quarter of the speed of light.']];
  const s=svg('0 0 800 320','<rect width="800" height="320" fill="#04202a"/><g fill="#d9efec" opacity=".55"><circle cx="70" cy="60" r="2"/><circle cx="190" cy="250" r="1.6"/><circle cx="140" cy="150" r="1.4"/><circle cx="640" cy="50" r="2"/><circle cx="730" cy="240" r="1.8"/><circle cx="560" cy="280" r="1.5"/><circle cx="260" cy="40" r="1.4"/><circle cx="690" cy="140" r="1.4"/></g><circle class="fan" cx="400" cy="160" r="150" fill="#ff6a3d" opacity="0"/><g transform="translate(400 160)"><g class="beam"><path d="M0 0L-26 -190H26Z" fill="#ffb27a" opacity=".8"/><path d="M0 0L-26 190H26Z" fill="#ffb27a" opacity=".32"/></g><circle r="30" fill="#f7e6cb"/><circle r="30" fill="#8fc7c4" opacity=".35"/></g>','A small pale star with a beam of light coming out of each end, turning like a lighthouse');
  const {c,o}=shell(el,'Listen to a dead star','These are real speeds, played as clicks. Turn the sound on, but not too far up.',s),beam=s.querySelector('.beam'),fan=s.querySelector('.fan');let ac,src,id,off,on=-1,turn=24;beam.setAttribute('transform','rotate(24)');
  const quiet=()=>{clearTimeout(off);cancelAnimationFrame(id);if(src){try{src.stop()}catch{}src=null}fan.setAttribute('opacity',0);beam.setAttribute('opacity',1);bs.forEach(b=>b.setAttribute('aria-pressed',false));on=-1};
  const go=k=>{const again=on===k;quiet();if(again){o.textContent='Quiet. It’s still turning, of course.';return}
    const [,hz,t]=L[k];on=k;bs[k].setAttribute('aria-pressed',true);o.textContent=t;
    try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();const sr=ac.sampleRate,m=Math.max(1,Math.round(hz)),n=Math.round(m*sr/hz),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0),w=Math.min(.012,.16/hz);
      for(let j=0;j<n;j++){const x=(j/n*m)%1/hz;d[j]=hz>100?Math.exp(-x/w)-w*hz*(1-Math.exp(-1/(hz*w))):Math.exp(-x/w)*Math.sin(2*Math.PI*190*x)}
      const g=ac.createGain();g.gain.setValueAtTime(0,ac.currentTime);g.gain.linearRampToValueAtTime(hz>100?.10:.5,ac.currentTime+.03);src=ac.createBufferSource();src.buffer=b;src.loop=true;src.connect(g).connect(ac.destination);src.start()}catch{o.textContent=t+' (This browser can’t play the sound.)'}
    if(hz<2&&!calm){let t0;const f=q=>{t0??=q;turn=(q-t0)/1000*hz*360;beam.setAttribute('transform',`rotate(${turn})`);id=requestAnimationFrame(f)};id=requestAnimationFrame(f)}else if(hz>2){beam.setAttribute('opacity',.25);fan.setAttribute('opacity',.35)}
    off=setTimeout(quiet,hz<2?16000:7000)};
  const bs=L.map(([t],k)=>{const b=button(c,t,()=>go(k));b.setAttribute('aria-pressed',false);return b});
  const p=document.createElement('p');p.className='play-n';p.textContent='The beam is only drawn turning for the first one. The rest go too fast to draw. Press again to stop.';el.append(p);o.textContent='Five pulsars, from a slow tick to a high note.';
  document.addEventListener('visibilitychange',()=>document.hidden&&quiet());
},
climb(el){
  const S=small(),X=a=>90+(a-1000)/2300*620,Y=a=>300-(a-1000)/2300*230,tree=(a,d,c)=>`<path d="M${X(a)+d} ${Y(a)+4}l-11 0 11-38 11 38Z" fill="${c}"/>`,leaf=(a,d)=>`<circle cx="${X(a)+d}" cy="${Y(a)-18}" r="13" fill="#8bb04a"/><path d="M${X(a)+d} ${Y(a)+3}V${Y(a)-16}" stroke="#5c2614" stroke-width="4"/>`;
  const s=svg('0 0 800 340',`<rect width="800" height="340" fill="#1c7f86"/><circle cx="150" cy="66" r="26" fill="#ffd58a"/><g>${[1010,1090,1180,1270].map(a=>leaf(a,0)).join('')}${[1420,1540,1660,1790,1920,2050,2180,2300,2400].map(a=>tree(a,0,'#0a3a44')).join('')}</g><path d="M0 340V306L${X(1000)} ${Y(1000)}L${X(3210)} ${Y(3210)}L748 96L800 128V340Z" fill="#742811"/><path d="M${X(2720)} ${Y(2720)}L${X(3210)} ${Y(3210)}L748 96L800 128V152L742 122L${X(3110)} ${Y(3110)+36}L${X(2900)} ${Y(2900)+18}Z" fill="#f7e6cb"/><g class="me"><circle r="17" fill="#ff6a3d" opacity=".3"/><circle r="9" fill="#ff6a3d" stroke="#f7e6cb" stroke-width="3"/></g><text class="al" x="${S?24:28}" y="${S?160:140}" font-family="Jost,sans-serif" font-size="${S?40:26}" font-weight="500" fill="#f7e6cb"></text>`,'A mountainside from a leafy valley up to a snowy pass, with an orange dot for Ötzi');
  const {c,o}=shell(el,'Walk his last two days','Drag through the hours before he died. The pollen inside him says where he was.',s),K=[[33,2500],[27,2350],[12,1200],[9,1200],[4,2300],[1.5,2900],[0,3210]];
  const at=h=>{for(let i=0;i<K.length-1;i++){const[a,x]=K[i],[b,y]=K[i+1];if(h<=a&&h>=b){const k=(a-h)/(a-b);return x+(y-x)*k*k*(3-2*k)}}return 3210};let i,stop=()=>{};
  const draw=h=>{const a=at(h);s.querySelector('.me').setAttribute('transform',`translate(${X(a)} ${Y(a)-12})`);s.querySelector('.al').textContent=`about ${n(a/100)*100} m`};
  const say=h=>{const t=Math.round(h);o.textContent=h<.5?'The pass. This is as far as he goes.':`${t} ${t===1?'hour':'hours'} to go. `+(h>24?'Pine and spruce pollen: he is high up, close to the last trees.':h>13?'The mix is changing. He is on his way down.':h>8?'Hop-hornbeam. It grows low and flowers in late spring. He is in the valley.':h>2.4?'Pine and spruce again. He has turned round, and he is climbing.':'The trees are behind him. Dried ibex, deer and wheat: his last meal, and a good one.')};
  i=slider(c,'Closer to the end',0,33,0,.5,v=>{stop();draw(33-v);say(33-v)});
  button(c,'Walk it',()=>{stop();stop=tween(0,33,7000,v=>{i.value=v;draw(33-v);say(33-v)})});
  const note=document.createElement('p');note.className='play-n';note.textContent='Heights and hours are rough. The pollen is much surer of the order than of the clock.';el.append(note);draw(33);say(33);
},
alarm(el){
  const N=26,s=svg('0 0 800 320','<rect width="800" height="320" fill="#04202a"/><g class="dots"></g><rect class="on" x="0" y="0" width="800" height="0" fill="#ff6a3d" opacity=".13"/><path class="line" stroke="#ff6a3d" stroke-width="4" stroke-dasharray="14 9"/>','Bright flashes on a dark screen, with a line across it. Any flash above the line sounds the alarm'),q=x=>s.querySelector(x);
  const {c,o}=shell(el,'Set the alarm yourself','Every dot is a flash seen from space. The higher it is, the brighter. Anything above the line sounds the alarm. Four of them are real missiles.',s);let d=[],line=5,shown=false;
  const Y=b=>300-b*28,R=(a,b)=>a+Math.random()*(b-a);
  const draw=()=>{q('.line').setAttribute('d',`M0 ${Y(line)}H800`);q('.on').setAttribute('height',Y(line));q('.dots').innerHTML=d.map(f=>{const hot=f.b>line,x=f.x.toFixed(0),y=Y(f.b).toFixed(0);return shown&&f.real?`<path d="M${x} ${y-15}L${+x+11} ${+y+10}H${x-11}Z" fill="#ff6a3d" stroke="#f7e6cb" stroke-width="2.500"/>`:`<circle cx="${x}" cy="${y}" r="${hot?8:6}" fill="${shown?'#ffd58a':'#f7e6cb'}" opacity="${hot?1:.5}"/>`}).join('')};
  const say=()=>{const up=d.filter(f=>f.b>line),miss=d.filter(f=>f.real&&f.b<=line).length,wrong=up.filter(f=>!f.real).length;
    o.textContent=!shown?`The alarm sounds ${up.length} ${up.length===1?'time':'times'}. How many of those are real? You have a few minutes.`:`${wrong} false ${wrong===1?'alarm':'alarms'}, and ${miss} real ${miss===1?'missile':'missiles'} missed. `+(!wrong&&miss?'You will never start a war by mistake. You will only lose one.':wrong&&!miss?'You missed nothing. You also went to war with the sunshine.':'Now try to bring both numbers down to nothing.')};
  const sl=slider(c,'Where the alarm sounds',1,10,5,.1,v=>{line=v;draw();say()});
  const b=button(c,'Show me the truth',()=>{shown=!shown;b.textContent=shown?'Hide it again':'Show me the truth';draw();say()});
  const deal=()=>{shown=false;b.textContent='Show me the truth';d=Array.from({length:N},(_,i)=>({x:34+i*732/(N-1),b:Math.pow(Math.random(),1.5)*6.8+.4,real:false}));const t=[...d.keys()].sort(()=>Math.random()-.5);[R(3.6,4.8),R(5,6.4),R(6.5,8),R(8,9.6)].forEach((b,i)=>Object.assign(d[t[i]],{b,real:true}));d[t[4]].b=R(6.8,7.8);d[t[5]].b=R(5.2,6.6);draw();say()};
  button(c,'Another night',deal);deal();
},
veil(el){
  const rows=Array.from({length:24},(_,i)=>`<rect class="v" x="235" y="${20+i*12.5}" width="330" height="12.500" shape-rendering="crispEdges" fill="#f3e6c4" opacity="0"/>`).join('');
  const s=svg('0 0 800 340',`<rect width="800" height="340" fill="#0a3a44"/><circle cx="-34" cy="170" r="120" fill="#ffb35c"/><g class="rays" stroke="#ffb35c" stroke-width="5" stroke-linecap="round">${[-2,-1,0,1,2].map(k=>`<path d="M118 ${170+k*52}H${k===0?226:Math.abs(k)===1?236:276}"/>`).join('')}</g><defs><clipPath id="gl"><circle cx="400" cy="170" r="150"/></clipPath></defs><circle cx="400" cy="170" r="150" fill="#1c7f86"/><g clip-path="url(#gl)"><g fill="#7a9a5a"><path d="M300 60C340 30 420 40 440 70S400 130 370 120 280 100 300 60Z"/><path d="M420 150C470 140 500 180 480 230S430 280 415 240 390 160 420 150Z"/><path d="M262 190C290 180 320 200 312 240S270 250 255 225Z"/><path d="M480 70C520 70 560 110 540 130S480 110 480 70Z"/></g><g class="ash" fill="#2a1610" opacity="0"></g>${rows}</g><path d="M250 170H550" stroke="#fff" stroke-opacity=".5" stroke-width="1.500" stroke-dasharray="4 7"/><path class="mt" d="M-17 12L-5 -11L5 -11L17 12Z" fill="#ff6a3d" stroke="#2a0d04" stroke-width="2"/><g font-family="Jost,sans-serif" font-weight="500" fill="#fff" text-anchor="end"><text class="mo" x="776" y="52" font-size="${small()?36:26}"></text><text class="te" x="776" y="${small()?100:88}" font-size="${small()?36:26}" fill="#ffc3a8"></text></g>`,'The Earth beside the Sun, with a veil spreading from a volcano');
  const {c,o}=shell(el,'Cancel summer yourself','Choose what your volcano throws up, and where it stands. Then set it off.',s),q=x=>s.querySelector(x),v=[...s.querySelectorAll('.v')];let gas=false,trop=true,stop=()=>{};
  q('.ash').innerHTML=Array.from({length:70},(_,i)=>{const a=i*2.4,r=9*Math.sqrt(i);return`<circle cx="${(r*Math.cos(a)).toFixed(1)}" cy="${(r*.7*Math.sin(a)).toFixed(1)}" r="4"/>`}).join('');
  const Y=()=>trop?170:62,X=()=>trop?456:420;
  const draw=m=>{const up=gas?(1-Math.exp(-m/2.5))*Math.exp(-m/13)*1.45:0,w=.05+.95*(1-Math.exp(-m/4));
    v.forEach((x,i)=>{const la=(i-11.5)/12;x.setAttribute('opacity',(up*.62*(trop?Math.exp(-Math.pow(la/(w*1.25),2)):Math.exp(-Math.pow((la+.72)/(.1+w*.42),2)))).toFixed(3))});
    q('.ash').setAttribute('opacity',m>0?Math.max(0,1-m/1.6)*.9:0);q('.ash').setAttribute('transform',`translate(${X()} ${Y()}) scale(${.4+Math.min(m,1.6)*.6})`);
    q('.rays').setAttribute('opacity',(1-up*.65).toFixed(2));q('.mo').textContent=m>0?`Month ${Math.round(m)}`:'';const t=up*(trop?.6:.25);q('.te').textContent=m>0?(t<.05?'No change':`−${t.toFixed(1)} °C`):''};
  const set=()=>{stop();q('.mt').setAttribute('transform',`translate(${X()} ${Y()})`);draw(0);bs.forEach(([b,f])=>b.setAttribute('aria-pressed',f()));o.textContent=`${gas?'Mostly sulphur':'Mostly ash'}, ${trop?'on the equator':'in the far north'}. What will it do to next summer?`};
  const bs=[['Ash',()=>!gas,()=>gas=false],['Sulphur',()=>gas,()=>gas=true],['Equator',()=>trop,()=>trop=true],['Far north',()=>!trop,()=>trop=false]].map(([t,on,f])=>[button(c,t,()=>{f();set()}),on]);
  button(c,'Erupt',()=>{stop();o.textContent='There it goes…';stop=tween(0,36,calm?0:5200,draw,()=>{o.textContent=!gas?'A terrible week for the neighbours, and then the ash fell down. Next summer went ahead as planned.':trop?'The veil spread to both poles and hung there for more than a year. Next summer is cancelled. This one is Tambora.':'The north shivered. The south never noticed. For the whole planet, you need the equator.';if(calm)draw(gas?8:1)})}).style.background='#f3e6c4';
  const note=document.createElement('p');note.className='play-n';note.textContent='Simplified. The figure is a rough change in the world’s average.';el.append(note);set();
},
tipping(el){
  const S=small(),C=S?10:20,Rw=100/C,G=S?38:40,W=C*G+20,H=Rw*G*1.12+20;
  const order=Array.from({length:100},(_,i)=>i).sort((a,b)=>(a*61+17)%101-(b*61+17)%101),rank=[];order.forEach((x,i)=>rank[x]=i);
  const s=svg(`0 0 ${W} ${H}`,`<rect width="${W}" height="${H}" fill="#0a3a44"/>`+Array.from({length:100},(_,i)=>`<g transform="translate(${10+G*(i%C+.5)} ${10+G*1.12*((i/C|0)+.5)}) rotate(${(i*37)%50-25})"><ellipse rx="10" ry="15.500" fill="#e8dcc0"/><circle class="w" r="5.500" fill="#ff5a2a"/></g>`).join(''),'A hundred mosquito eggs, some carrying the bacterium');
  const {c,o}=shell(el,'Find the tipping point','Choose how many of a hundred mosquitoes carry the bacterium. Then let them breed.',s),w=[...s.querySelectorAll('.w')];let p=.1,id=0;
  const cost=.2,show=()=>w.forEach((x,i)=>x.setAttribute('opacity',rank[i]<Math.round(p*100)?1:0));
  const say=()=>o.textContent=`${Math.round(p*100)} in 100 carry it. Will it spread?`;
  const i=slider(c,'Carriers released',1,60,10,1,v=>{clearTimeout(id);id=0;p=v/100;show();say()});
  button(c,'Let them breed',()=>{if(id)return;p=i.value/100;show();const from=+i.value;let g=0;
    if(from===20){o.textContent='Exactly on the line. The cost and the advantage cancel out, and nothing moves. Nudge it by one.';return}
    const step=()=>{p=p*(1-cost)/(1-cost*p-p*(1-p));g++;show();const k=Math.round(p*100);
      if(k>0&&k<100){o.textContent=`Generation ${g}: ${k} in 100.`;id=setTimeout(step,calm?120:260)}
      else{id=0;o.textContent=k?`Everyone, after ${g} generations. You released ${from}, and the bacterium did the rest.`:`Gone, after ${g} generations. ${from} in 100 was not enough. Try a few more.`}};
    id=setTimeout(step,300)});
  const note=document.createElement('p');note.className='play-n';note.textContent='Simplified: carriers lay a fifth fewer eggs, and every mismatched mating fails.';el.append(note);show();say();
},
strait(el){
  const S=small();
  const floor='M0 330V104C70 112 130 104 168 96H206C240 150 262 262 330 268H455C480 262 488 176 512 170C536 176 544 292 580 300H700C742 292 752 150 800 62V330Z';
  const s=svg('0 0 800 330',`<rect width="800" height="330" fill="#f6b27a"/><circle cx="640" cy="44" r="24" fill="#fff0d2"/><rect class="lake" x="188" width="612" height="330" fill="#1c7f86"/><path fill="#fff6ea" d="M318 268H458V260H318ZM566 300H712V291H566Z" class="salt"/><path d="${floor}" fill="#742811"/><path d="M0 72H189V96H168C130 104 70 112 0 104Z" fill="#1c7f86"/><rect class="gate" x="168" y="50" width="38" height="50" fill="#742811"/><path class="fall" d="M172 82H204C232 104 246 200 268 256" stroke="#bfe9e6" stroke-width="9" fill="none" opacity="0"/><g font-family="Jost,sans-serif" font-size="${S?32:17}" font-weight="500" fill="#2a1610"><text x="${S?10:14}" y="50">Atlantic</text><text x="150" y="38">Gibraltar</text><text x="${S?370:470}" y="38">Mediterranean</text></g>`,'Cross-section of the Mediterranean basin beside the Atlantic');
  const {c,o}=shell(el,'Close the door yourself','Drag through the years after the Atlantic is cut off.',s);
  const lake=s.querySelector('.lake'),salt=s.querySelector('.salt'),gate=s.querySelector('.gate'),fall=s.querySelector('.fall');let y=0,stop=()=>{};
  const draw=v=>{y=v;const d=v*.65;lake.setAttribute('y',72+d*.105);salt.setAttribute('opacity',Math.min(1,Math.max(0,(d-700)/900)));gate.setAttribute('opacity',v>0?1:0)};
  const say=()=>{const d=y*.65;o.textContent=y===0?'The door is open. The Atlantic replaces whatever the sun takes.':`After ${n(y)} years the sea is about ${n(d)} metres lower. `+(d<250?'The shallow coasts are already dry land.':d<900?'The Nile and the Rhône have begun to cut down towards the new shore.':d<1500?'One sea has become two, and the water left behind is turning to brine.':'Salt is settling out, and bitter lakes shine in the deepest hollows.')};
  const i=slider(c,'Years since the door closed',0,3000,0,10,v=>{stop();fall.setAttribute('opacity',0);draw(v);say()});
  button(c,'Let the Atlantic in',()=>{if(!y)return;stop();const from=y;fall.setAttribute('opacity',1);o.textContent='The Atlantic breaks through…';stop=tween(0,1,2600,k=>{draw(from*(1-k*k));i.value=y;if(k>0)gate.setAttribute('opacity',0)},()=>{fall.setAttribute('opacity',0);draw(0);i.value=0;o.textContent='Full again. The real flood may have done most of this in a few months to two years.'})});
  const note=document.createElement('p');note.className='play-n';note.textContent='A simple sum: 65 centimetres lost each year. The real sea was messier.';el.append(note);draw(0);say();
},
heavens(el){
  const ticks=Array.from({length:72},(_,i)=>`<path d="M0 -${i%6?139:131}V-146" stroke="#e9c98f" stroke-width="${i%6?1:2.4}" transform="rotate(${i*5})"/>`).join('');
  const teeth=Array.from({length:64},(_,i)=>`<path d="M-7 -152L0 -166L7 -152Z" fill="#8a5a2b" transform="rotate(${i*5.625})"/>`).join('');
  const s=svg('-290 -175 580 350',`<g class="rim">${teeth}</g><circle r="153" fill="#0d3a3f" stroke="#8a5a2b" stroke-width="7"/>${ticks}<circle r="108" fill="none" stroke="#e9c98f55"/><g class="sun"><path d="M0 0V-118" stroke="#ffb35c" stroke-width="4"/><circle cy="-118" r="12" fill="#ffb35c"/></g><g class="moon"><path d="M0 0V-86" stroke="#e8eeea" stroke-width="4"/><circle cy="-86" r="10" fill="#e8eeea"/></g><circle r="25" fill="#101c1e" stroke="#e9c98f" stroke-width="2"/><path class="phase" fill="#f4f1e2"/>`,'Bronze dial with a Sun hand, a Moon hand and a moon-phase ball');
  const {c,o}=shell(el,'Turn the handle','One full turn of the main wheel is one year. Watch the Moon hand hurry and dawdle.',s);
  const q=x=>s.querySelector(x);let stop=()=>{},on=false;
  const draw=d=>{const a=2*Math.PI*d/27.5546,sun=360*d/365.24,moon=360*d/27.3217+6.29*Math.sin(a),v=Math.cos(a),e=((moon-sun)%360+360)%360,r=22,k=Math.cos(e*Math.PI/180);
    q('.sun').setAttribute('transform',`rotate(${sun})`);q('.moon').setAttribute('transform',`rotate(${moon})`);q('.rim').setAttribute('transform',`rotate(${sun})`);
    const w=e<180?1:0;q('.phase').setAttribute('d',`M0 ${-r}A${r} ${r} 0 0 ${w} 0 ${r}A${Math.abs(k)*r} ${r} 0 0 ${(k>0)===(w===1)?0:1} 0 ${-r}Z`);
    const p=e<14||e>346?'New moon':e<76?'Crescent, growing':e<104?'First quarter':e<166?'Nearly full':e<194?'Full moon':e<256?'Shrinking':e<284?'Last quarter':'Crescent, fading';
    if(!on)o.textContent=`Day ${n(d)}. ${p}. The Moon is ${v>.3?'near Earth, and hurrying':v<-.3?'far from Earth, and dawdling':'at its average speed'}. It has circled the zodiac ${(d/27.3217).toFixed(1)} times.`};
  const i=slider(c,'The handle',0,365,0,1,v=>{stop();on=false;b.textContent='Turn it for me';draw(v)});
  const b=button(c,'Turn it for me',()=>{if(on){stop();on=false;b.textContent='Turn it for me';draw(+i.value);return}const f=+i.value>=365?0:+i.value;on=true;b.textContent='Stop';o.textContent='Turning…';stop=tween(f,365,(365-f)*55,v=>{i.value=v;draw(v)},()=>{on=false;b.textContent='Turn it for me';draw(365)})});
  draw(0);
},
jump(el){
  const N=10,S=small(),s=svg(S?'0 0 400 224':'0 0 800 150',Array.from({length:N},(_,i)=>`<g transform="translate(${44+(S?i%5:i)*78.5} ${S?42+(i/5|0)*112:72})">${(S?i%5:i)?`<path d="M-52 0H-29" stroke="#f3c9a2" stroke-width="4"/>`:''}<circle r="26" fill="#f3c9a2"/><circle class="cell" r="0" fill="#c8261c"/><text y="54" text-anchor="middle" font-family="Jost,sans-serif" font-size="16" font-weight="500" fill="#fff3e0">${i?'Host '+(i+1):'First dog'}</text></g>`).join(''),'A chain of ten animals');
  const {c,o}=shell(el,'Can this cancer travel?','Give the tumour its two gifts, then let it try to jump from host to host.',s);
  const cells=[...s.querySelectorAll('.cell')],g=[false,false];let busy=false;
  ['Hosts are close relatives','Tumour hides its identity card'].forEach((t,k)=>{const l=document.createElement('label');l.className='tick';const x=document.createElement('input');x.type='checkbox';x.addEventListener('change',()=>{g[k]=x.checked});l.append(x,t);c.append(l)});
  const reset=()=>cells.forEach((x,i)=>x.setAttribute('r',i?0:17));reset();
  button(c,'Let it try',()=>{if(busy)return;busy=true;reset();const chance=[0,.5,.97][g[0]+g[1]];let i=1;o.textContent='Jumping…';
    const next=()=>{if(i<N&&Math.random()<chance){const x=cells[i];tween(0,17,calm?0:260,v=>x.setAttribute('r',v),()=>{i++;next()})}else{busy=false;o.textContent=i===1?'Rejected at the first jump. The new body saw a stranger and destroyed it. This is what normally happens.':i===N?'It reached every host. The first dog is long gone, and its cells are still travelling.':`It reached ${i} hosts, then one body recognised it. The line ends there.`+(chance<.9?' One gift is not enough for long.':'')}};next()});
  o.textContent='Try it first with no gifts at all.';
  const note=document.createElement('p');note.className='play-n';note.textContent='A toy, not a forecast. The odds here are made up to show the idea.';el.append(note);
},
costumes(el){
  const S=[['Glass leaf','Drifting in the open ocean, flat and transparent. Naturalists filed it as a separate species.','<path d="M190 100C300 40 480 40 610 100C480 160 300 160 190 100Z" fill="#d9f0ea" opacity=".62"/><path d="M190 100H610" stroke="#8cb9b4" stroke-width="2"/><circle cx="212" cy="97" r="4" fill="#0b2025"/>'],
  ['Glass thread','Reaching the coast, thin as a noodle and still see-through. You can read print through it.','<path d="M200 110C280 70 350 140 430 102S560 84 610 104" stroke="#d9f0ea" stroke-width="11" stroke-linecap="round" fill="none" opacity=".75"/><circle cx="203" cy="107" r="3.500" fill="#0b2025"/>'],
  ['Yellow eel','Living in a river or pond for years, sometimes decades. No eggs, no milt. This is the one Aristotle opened.','<path d="M170 112C260 40 350 170 450 104S590 76 650 108" stroke="#a98a35" stroke-width="30" stroke-linecap="round" fill="none"/><path d="M172 119C262 50 350 178 450 112S590 84 648 113" stroke="#e2c868" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="174" cy="104" r="4" fill="#140d05"/>'],
  ['Silver eel','Dressed for the deep: dark back, silver belly, bigger eyes. It stops eating and swims for the Sargasso.','<path d="M160 112C260 34 350 176 460 102S610 74 670 108" stroke="#26373f" stroke-width="34" stroke-linecap="round" fill="none"/><path d="M162 121C262 46 350 186 460 112S610 84 668 114" stroke="#dfe8e8" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="165" cy="103" r="8" fill="#f5e3a1"/><circle cx="165" cy="103" r="5" fill="#0b0f12"/>']];
  const s=svg('0 0 800 200','<rect width="800" height="200" fill="#0a3a44"/><g></g>','An eel at the chosen stage of its life');
  const {c,o}=shell(el,'One fish, four costumes','Step through the bodies one eel wears. Not drawn to scale.',s),g=s.querySelector('g'),bs=[];
  S.forEach(([t,d,a],i)=>bs.push(button(c,t,()=>{g.innerHTML=a;o.textContent=d;bs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))})));bs[0].click();
},
belief(el){
  const N=12,S=small(),[W,H,B,X,Y]=S?[400,400,212,200,306]:[800,320,94,400,212],P=Array.from({length:N},(_,i)=>`<g class="who" tabindex="0" role="button" aria-label="Islander ${i+1}" transform="translate(${S?38+i%6*65:70+i*60} ${S?62+(i/6|0)*98:64})"><rect x="-26" y="-36" width="52" height="84" fill="transparent"/><circle cy="-14" r="11"/><path d="M-15 30C-15 -7 15 -7 15 30Z"/></g>`).join('');
  const s=svg(`0 0 ${W} ${H}`,`<rect width="${W}" height="${B}" fill="#f0c48f"/><rect y="${B}" width="${W}" height="${H-B}" fill="#0c4650"/><g class="stone"><circle cx="${X}" cy="${Y}" r="74" fill="#e3d1ab"/><circle cx="${X}" cy="${Y}" r="17" fill="#0c4650"/></g><circle cx="${X}" cy="${Y}" r="74" fill="none" stroke="#e3d1ab" stroke-width="2" stroke-dasharray="5 6"/>${P}`,'Twelve islanders above a stone on the seabed');
  s.setAttribute('role','group');
  const {c,o}=shell(el,'Make a fortune vanish','Tap an islander to make them forget the stone. Tap again to remind them.',s),w=[...s.querySelectorAll('.who')],stone=s.querySelector('.stone');
  const draw=()=>{const k=w.filter(x=>!x.classList.contains('off')).length;stone.setAttribute('opacity',(k/N)**1.3);w.forEach(x=>x.setAttribute('aria-pressed',x.classList.contains('off')));
    o.textContent=k===N?'Everyone agrees. The family is rich.':k>8?`${k} of 12 still believe. The family can still spend it.`:k>4?`${k} of 12 believe. Now there are arguments.`:k?`Only ${k} of 12 believe. Try buying something with that.`:'Nobody remembers. The stone has not moved an inch, and it is worth nothing.'};
  w.forEach(x=>{const f=()=>{x.classList.toggle('off');draw()};x.addEventListener('click',f);x.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}})});
  button(c,'Everyone forgets',()=>{w.forEach(x=>x.classList.add('off'));draw()});button(c,'Everyone remembers',()=>{w.forEach(x=>x.classList.remove('off'));draw()});draw();
},
storm(el){
  const s=svg('0 0 800 200','<rect width="800" height="200" fill="#0d0a14"/><circle cx="-30" cy="100" r="110" fill="#ff9a3d"/><circle cx="-30" cy="100" r="124" fill="none" stroke="#ff9a3d" stroke-opacity=".3" stroke-width="12"/><path d="M96 100H716" stroke="#ffffff30" stroke-dasharray="3 8"/><g class="cloud" opacity="0"><path d="M-34 -58C22 -40 22 40 -34 58C-8 24 -8 -24 -34 -58Z" fill="#ff6a3d"/><path d="M-60 -44C-18 -30 -18 30 -60 44C-40 18 -40 -18 -60 -44Z" fill="#ffb35c" opacity=".7"/></g><circle class="aura" cx="730" cy="100" r="24" fill="none" stroke="#6ff2b4" stroke-width="7" opacity="0"/><circle cx="730" cy="100" r="14" fill="#4c8fd6"/>','The Sun on the left, Earth on the right');
  const {c,o}=shell(el,'Throw a storm at Earth','Choose how fast the cloud leaves the Sun, then launch it.',s),cl=s.querySelector('.cloud'),au=s.querySelector('.aura');let v=800,stop=()=>{};
  const h=()=>150e6/v/3600,t=()=>h()<48?`${h().toFixed(0)} hours`:`${(h()/24).toFixed(1)} days`;
  const say=()=>{o.textContent=`${n(v)} km every second. It would reach Earth in about ${t()}. `+(v>=2200?'This is Carrington territory: the 1859 storm took under 18 hours.':v>=1200?'Fast. Grid operators would be making phone calls.':'A fairly ordinary eruption.')};
  slider(c,'Speed',400,2600,800,50,x=>{v=x;stop();cl.setAttribute('opacity',0);au.setAttribute('opacity',0);say()});
  button(c,'Launch',()=>{stop();au.setAttribute('opacity',0);cl.setAttribute('opacity',1);stop=tween(110,712,h()*42,x=>cl.setAttribute('transform',`translate(${x} 100) scale(${.5+x/900})`),()=>{cl.setAttribute('opacity',0);au.setAttribute('opacity',1);o.textContent=`Impact after ${t()}. The flash of light had arrived long before, in about eight minutes.`})});say();
},
fold(el){
  const S=small(),C=S?6:12,Rw=S?7:5,N=C*Rw,G=62,W=C*G+16,H=Rw*G+16;
  const good='M-14 -17C16 -12 16 -5 0 -1S-16 11 14 17',bad='M-15 -17L15 -10L-15 -2L15 7L-15 16';
  const s=svg(`0 0 ${W} ${H}`,`<rect width="${W}" height="${H}" fill="#0a3a44"/>`+Array.from({length:N},(_,i)=>`<g class="pr" tabindex="0" role="button" aria-label="Protein ${i+1}" transform="translate(${8+G*(i%C+.5)} ${8+G*(i/C|0)+G/2})" style="cursor:pointer"><rect x="-31" y="-31" width="62" height="62" fill="transparent"/><path d="${good}" fill="none" stroke="#b9e0d6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`).join(''),'A sheet of folded proteins');
  s.setAttribute('role','group');
  const {c,o}=shell(el,'Bend one the wrong way','Tap any protein to misfold it. Then keep your hands off.',s),g=[...s.querySelectorAll('.pr')];let sick=new Set(),safe=false,id=0;
  const paint=i=>{const p=g[i].lastChild,b=sick.has(i);p.setAttribute('d',b?bad:good);p.setAttribute('stroke',b?'#ff6a3d':safe?'#ffd08a':'#b9e0d6')};
  const reset=()=>{clearTimeout(id);id=0;sick=new Set();g.forEach((_,i)=>paint(i));o.textContent=safe?`All ${N} now carry the Fore mutation. Try to bend one.`:`${N} healthy proteins, all folded the same way.`};
  const near=i=>{const x=i%C,y=i/C|0;return[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<C&&b>=0&&b<Rw).map(([a,b])=>b*C+a)};
  const step=()=>{const want=Math.min(N,sick.size*2),edge=()=>[...new Set([...sick].flatMap(near))].filter(i=>!sick.has(i));
    while(sick.size<want){const e=edge();const i=e[Math.random()*e.length|0];sick.add(i);paint(i)}
    if(sick.size<N){o.textContent=`${sick.size} bent. Each one is teaching the next.`;id=setTimeout(step,calm?500:750)}else{id=0;o.textContent=`All ${N}. You touched only one. Nothing was added, and no gene was copied.`}};
  const bend=i=>{if(id||sick.has(i))return;if(safe){o.textContent='It springs back. One changed link in the chain, and the shape will not take.';if(!calm)g[i].lastChild.animate([{transform:'skewX(0)'},{transform:'skewX(28deg)'},{transform:'skewX(-12deg)'},{transform:'skewX(0)'}],420);return}
    sick.add(i);paint(i);o.textContent='One bent protein. It touches its neighbour…';id=setTimeout(step,900)};
  g.forEach((x,i)=>{x.addEventListener('click',()=>bend(i));x.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();bend(i)}})});
  const l=document.createElement('label');l.className='tick';const x=document.createElement('input');x.type='checkbox';x.addEventListener('change',()=>{safe=x.checked;reset()});l.append(x,'Give them the survivors’ mutation');c.append(l);
  button(c,'Start again',reset);reset();
},
reactor(el){
  const share=t=>{const a=.0072*2**(t/.704),b=.9928*2**(t/4.468);return a/(a+b)*100};
  const s=svg('0 0 800 280','<rect width="800" height="84" fill="#17283f"/><rect y="84" width="800" height="196" fill="#7d3519"/><path d="M0 130C200 112 420 150 800 122V166C420 194 200 156 0 174Z" fill="#6a2a13"/><path d="M0 226C240 208 500 246 800 220V280H0Z" fill="#54200f"/><g class="steam" opacity="0" fill="#e9f1ee"><circle cx="400" cy="62" r="20"/><circle cx="378" cy="40" r="24"/><circle cx="420" cy="30" r="28"/></g><path class="water" d="M330 84H470L446 160H354Z" fill="#2f9fb0" opacity="0"/><ellipse class="halo" cx="400" cy="196" rx="190" ry="58" fill="#49b4ff" opacity="0"/><ellipse cx="400" cy="196" rx="130" ry="32" fill="#2a1610"/><ellipse class="core" cx="400" cy="196" rx="130" ry="32" fill="#bfeaff" opacity="0"/>','A seam of uranium ore under the ground');
  const {c,o}=shell(el,'Switch on the ground','Turn back time until the uranium is rich enough, then let the water in.',s),q=k=>s.querySelector('.'+k),set=(k,v)=>q(k).setAttribute('opacity',v);let t=0,stop=()=>{};
  const off=()=>{stop();stop=()=>{};for(const k of['steam','water','halo','core'])set(k,0)};
  const say=()=>{const p=share(t);o.textContent=(t?`${t.toFixed(1)} billion years ago`:'Today')+`: ${p.toFixed(1)}% uranium-235. `+(p<3?'Too weak. Water would just make it wet.':t>2.35?'Rich enough. But the air has almost no oxygen yet, so nothing has gathered the ore.':'Rich enough. That is close to the fuel in a modern power station.')};
  slider(c,'Billions of years ago',0,2.6,0,.1,v=>{t=v;off();say()});
  button(c,'Let the water in',()=>{off();if(share(t)<3||t>2.35){stop=tween(0,1,900,v=>set('water',v),()=>{o.textContent=share(t)<3?'Wet rock. Nothing happens, and nothing ever will. Go further back.':'Nothing here to switch on. Without oxygen, the uranium never collected in one place. Come forward a little.'});return}
    let k=0;const cycle=()=>{o.textContent=k?'Cool again. The water creeps back…':'Water seeps in and slows the neutrons…';stop=tween(0,1,900,v=>set('water',v),()=>{o.textContent='On. The rock is splitting atoms.';stop=tween(0,1,1100,v=>{set('core',v);set('halo',v*.45)},()=>{o.textContent='Too hot. The water boils away, and the reaction stops by itself.';stop=tween(1,0,1500,v=>{set('water',v);set('core',v);set('halo',v*.45);set('steam',Math.sin(v*Math.PI)*.85)},()=>{if(++k<3)cycle();else o.textContent='About 30 minutes on, two and a half hours off. Now repeat for a few hundred thousand years.'})})})};cycle()});
  say();const note=document.createElement('p');note.className='play-n';note.textContent='Simplified: 3% is a round figure for what ordinary water needs.';el.append(note);
},
hoof(el){
  const s=svg('0 0 800 300','<rect width="800" height="300" fill="#f0c48f"/><rect y="248" width="800" height="52" fill="#9b4024"/><rect x="60" y="40" width="240" height="120" fill="#2a1610"/><path class="sum" fill="none" stroke="#f6e6cb" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g class="man" fill="#742811"><path d="M506 252L512 150H548L554 252H534L530 186L526 252Z"/><g class="lean"><path d="M508 156C506 118 512 96 530 94C548 96 554 118 552 156Z"/><circle cx="530" cy="72" r="19"/><path d="M500 60H560V55H547V28H513V55H500Z"/></g></g>','A man beside a blackboard, watching your hoof');
  const {c,o}=shell(el,'You are the horse','You cannot read the sum. It is scribble to you. Tap your hoof, watch the man, and stop when it feels right.',s),top=s.querySelector('.lean'),sum=s.querySelector('.sum');let a,k,blind=false,won=0,tries=0,over=false,last=0;
  top.style.transformBox='view-box';top.style.transformOrigin='530px 154px';if(!calm)top.style.transition='transform .22s';
  const lean=d=>{top.style.transform=`rotate(${d}deg)`};
  const pose=()=>lean(over||!k&&!blind?-10:blind?-13:k<a?-15-4*k/a:k===a?-2:-9);
  const fresh=()=>{do a=3+(Math.random()*8|0);while(a===last);last=a;k=0;over=false;const r=(a,b)=>(a+Math.random()*(b-a)).toFixed(0);sum.setAttribute('d',[92,130,168,206,244].map(x=>`M${x} ${r(76,92)}Q${x+ +r(4,30)} ${r(66,90)} ${x+ +r(2,22)} ${r(96,108)}T${x+ +r(0,24)} ${r(116,130)}`).join(''));pose();b1.textContent='Tap hoof';o.textContent=(tries?`${won} right out of ${tries}. `:'')+'New question. The man leans in.'};
  const b1=button(c,'Tap hoof',()=>{if(over)return fresh();k++;pose();o.textContent=`${k} ${k===1?'tap':'taps'}.`;if(k>=14)end()});
  const end=()=>{if(over)return;if(!k){o.textContent='Tap at least once. You are a horse with a reputation.';return}over=true;tries++;const ok=k===a;if(ok)won++;b1.textContent='Next question';
    o.textContent=(ok?`Correct! The answer was ${a}. `:`Wrong. You said ${k}, and it was ${a}. `)+(blind?(ok?'Pure luck. He gave you nothing.':'He did not know either, so his body had nothing to tell you.'):ok?'You did no sums. You saw his head come up.':'Watch his head, not the board.')+` ${won} right out of ${tries}.`};
  button(c,'Stop',end);
  const l=document.createElement('label');l.className='tick';const x=document.createElement('input');x.type='checkbox';x.addEventListener('change',()=>{blind=x.checked;won=tries=0;fresh()});l.append(x,'He doesn’t know the answer');c.append(l);fresh();
}};
document.querySelectorAll('[data-play]').forEach(el=>PLAY[el.dataset.play](el));
