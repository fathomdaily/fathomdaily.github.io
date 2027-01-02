// The About page: a sailor you can stretch, a lead on a line, a word that keeps changing, and a machine that would like a hug.
(()=>{
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)');
// Your own fathom. A navy fathom is six feet, 183 cm, and most people are about as wide as they are tall.
const hug=$('.hug'),span=$('.span'),inp=span.querySelector('input'),say=span.querySelector('p');span.hidden=false;hug.classList.add('try');
const feet=c=>{const i=Math.round(c/2.54);return `${Math.floor(i/12)} ft ${i%12}`};
inp.addEventListener('input',()=>{const h=+inp.value,w=560*h/183,k=(w/2-36)/244,a=320-w/2,b=320+w/2,d=h-183;
  $('.a1').setAttribute('transform',`translate(${284*(1-k)}) scale(${k} 1)`);$('.a2').setAttribute('transform',`translate(${356*(1-k)}) scale(${k} 1)`);
  $('.t0').setAttribute('d',`M${a} 24H${b}`);$('.t1').setAttribute('d',`M${a} 14V34`);$('.t2').setAttribute('d',`M${b} 14V34`);
  say.textContent=`Your fathom is about ${(h/100).toFixed(2)} m, or ${feet(h)}. `+(Math.abs(d)<2?'So was the navy’s. They would have used you as a ruler.':d<0?`The navy’s was ${-d} cm longer. Your hugs are ${d<-45?'small, and probably excellent':'fine'}.`:`That’s ${d} cm more hug than the navy had.`)});
// The lead follows the reader down. On a phone the line runs down the side, and stops above the last step.
const dive=$('.dive'),stops=[...dive.querySelectorAll('.stop')],end=dive.querySelector('.end'),cord=document.createElement('i'),lead=document.createElement('i');cord.className='cord';lead.className='plumb';dive.append(cord,lead);dive.classList.add('on');
const marks=[...dive.querySelectorAll('.mark')];let max=0,at=0,to=0,raf=0,ys=[];
const measure=()=>{const t=dive.getBoundingClientRect().top,r=(innerWidth>760?end:stops[5]).getBoundingClientRect();max=innerWidth>760?r.top+r.height/2-t:r.top-t-14;ys=marks.map(m=>{const b=m.getBoundingClientRect();return b.top+b.height/2-t})};
const draw=()=>{raf=0;at=calm.matches?to:at+(to-at)*.16;if(Math.abs(to-at)<.5)at=to;cord.style.transform=`scaleY(${at/100})`;lead.style.transform=`translate3d(0,${at}px,0)`;marks.forEach((m,i)=>m.classList.toggle('hit',at>=Math.min(ys[i],max)-6));dive.classList.toggle('down',innerWidth>760&&at>=max-1);if(at!==to)raf=requestAnimationFrame(draw)};
const look=()=>{to=Math.max(0,Math.min(max,innerHeight*.56-dive.getBoundingClientRect().top));if(!raf)raf=requestAnimationFrame(draw)};
const again=()=>{measure();look()};addEventListener('scroll',look,{passive:true});addEventListener('resize',again);addEventListener('load',again);new ResizeObserver(again).observe(dive);again();
// The rare word of every story, one after another, while it is on the screen
const word=$('.word a'),W=JSON.parse(word.dataset.words).filter(w=>w[0]!==word.textContent);let n=-1,seen=false,hold=false;
new IntersectionObserver(([e])=>{seen=e.isIntersecting}).observe(word);for(const[a,b]of[['pointerenter',true],['pointerleave',false],['focus',true],['blur',false]])word.addEventListener(a,()=>{hold=b});
if(!calm.matches)setInterval(()=>{if(!seen||hold||document.hidden)return;n=(n+1)%W.length;word.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-14px)'}],{duration:220,easing:'ease-in',fill:'forwards'}).onfinish=()=>{word.textContent=W[n][0];word.href=W[n][1];word.getAnimations().forEach(x=>x.cancel());word.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})}},2600);
// Lend the machine your arms
const lend=$('.lend'),bot=lend.closest('.stop');let t;lend.hidden=false;
lend.addEventListener('click',()=>{clearTimeout(t);bot.classList.add('hugged');lend.textContent='It won’t let go';t=setTimeout(()=>{bot.classList.remove('hugged');lend.textContent='Lend it yours again'},3200)});
})();
