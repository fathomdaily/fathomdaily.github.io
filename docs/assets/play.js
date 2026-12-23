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
}};
document.querySelectorAll('[data-play]').forEach(el=>PLAY[el.dataset.play](el));
