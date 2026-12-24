document.querySelectorAll('.quiz fieldset').forEach(f=>{
  const b=[...f.querySelectorAll('button')],w=f.querySelector('.why');
  b.forEach(x=>x.addEventListener('click',()=>{
    if(f.dataset.done)return;f.dataset.done=1;
    const ok=x.dataset.ok==='1';
    b.forEach(y=>{y.setAttribute('aria-disabled','true');if(y.dataset.ok==='1')y.classList.add('right')});
    if(!ok)x.classList.add('wrong');
    w.textContent=(ok?'Correct. ':'Not quite. ')+w.dataset.why;
  }));
});
// Surprise me: roll the die, then open a random article (never the one being read)
document.querySelectorAll('[data-surprise]').forEach(a=>{
  let rolling=false;
  addEventListener('pageshow',()=>{rolling=false});
  a.addEventListener('click',e=>{
    const u=a.dataset.surprise.split(' ');
    a.href=u[Math.floor(Math.random()*u.length)];
    const die=a.querySelector('.die'),mini=a.querySelector('.mini');
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate)return;
    e.preventDefault();
    if(rolling)return;
    rolling=true;
    const go=()=>{location.href=a.href};
    const toss=a.querySelector('.stage')?.toss;
    if(toss)setTimeout(go,toss());
    else if(die){
      // land on a random face
      const [x,y]=[[0,0],[0,180],[0,-90],[0,90],[-90,0],[90,0]][Math.floor(Math.random()*6)];
      die.animate([
        {transform:getComputedStyle(die).transform,easing:'cubic-bezier(.2,.7,.4,1)'},
        {transform:'translateY(-62px) rotateX(300deg) rotateY(250deg) rotateZ(120deg)',offset:.38,easing:'cubic-bezier(.5,0,.9,.6)'},
        {transform:`translateY(8px) rotateX(${x+694}deg) rotateY(${y+684}deg) rotateZ(360deg)`,offset:.76,easing:'ease-out'},
        {transform:`translateY(-12px) rotateX(${x+694}deg) rotateY(${y+684}deg) rotateZ(360deg)`,offset:.88,easing:'ease-in'},
        {transform:`rotateX(${x+694}deg) rotateY(${y+684}deg) rotateZ(360deg)`}
      ],{duration:1150});
      a.querySelectorAll('.ring').forEach((r,i)=>r.animate([{transform:'scale(.5)',opacity:0},{opacity:.9,offset:.3},{transform:'scale(1.5)',opacity:0}],{duration:620,delay:800+i*110}));
      setTimeout(go,1300);
    }else{
      if(mini)mini.animate([{transform:'none'},{transform:'translateY(-6px) rotate(270deg)',offset:.5},{transform:'rotate(540deg)'}],{duration:480,easing:'ease-in-out'});
      setTimeout(go,480);
    }
  });
});
