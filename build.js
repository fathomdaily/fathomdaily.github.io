// Turns content/*.md into a static site in docs/. No dependencies. Run: node build.js
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const SITE={name:'Fathom',url:'https://fathomdaily.github.io/',line:'One surprising subject a day, all the way down.',facts:'Say this, then walk away'};
const root=__dirname,out=path.join(root,'docs');
const LOGO=fs.readFileSync(path.join(root,'assets/logo/inline.svg'),'utf8');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const curl=s=>s.replace(/(^|[\s(\[*])"/g,'$1“').replace(/"/g,'”').replace(/(^|[\s(\[])'/g,'$1‘').replace(/'/g,'’');
// The signature word of a story (`word:` in its header) is set in the orange of the logo wherever it appears. Only one story's word is lit at a time.
let lit=null;
const plain=f=>{const l=lit;lit=null;const r=f();lit=l;return r};
const light=h=>lit?h.split(/(<[^>]+>)/).map(x=>x[0]==='<'?x:x.replace(lit,'<em class="key">$&</em>')).join(''):h;
const inline=s=>light(curl(s).split(/(\[[^\]]+\]\([^)\s]+\))/).map(p=>{const m=p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);const t=x=>esc(x).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>');return m&&/^https?:/.test(m[2])?`<a href="${esc(m[2])}">${t(m[1])}</a>`:t(p)}).join(''));
const date=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});

function quiz(lines){
  const qs=[];let q;
  for(const l of lines){const v=l.slice(2);
    if(l.startsWith('? '))qs.push(q={t:v,o:[],why:''});
    else if(q&&/^[-+] /.test(l))q.o.push({t:v,ok:l[0]==='+'});
    else if(q&&l.startsWith('> '))q.why=v;
    else if(l.trim())throw Error('Quiz line not understood: '+l)}
  for(const q of qs)if(q.o.filter(o=>o.ok).length!==1)throw Error('Quiz question needs exactly one + answer: '+q.t);
  return `<section class="quiz"><h2 id="quiz">Did it sink in?</h2>${qs.map(q=>`<fieldset><legend>${inline(q.t)}</legend>${q.o.map(o=>`<button type="button" data-ok="${o.ok?1:0}">${plain(()=>inline(o.t))}</button>`).join('')}<p class="why" role="status" data-why="${esc(curl(q.why))}"></p></fieldset>`).join('')}</section>`;
}
// the hands-on pieces defined in assets/play.js
const PLAY=[...fs.readFileSync(path.join(root,'assets/play.js'),'utf8').matchAll(/^([a-z]+)\(el\)\{/gm)].map(m=>m[1]);
const heads=md=>[...md.matchAll(/^## (.+)$/gm)].map((m,i)=>[m[1]==='Quiz'?'quiz':'s'+(i+1),m[1]==='Quiz'?'Did it sink in?':name(m[1])]).filter(h=>h[1]!=='Sources');
// where the story itself ends, a button to send it to somebody
const PASS='<p class="pass"><button type="button" data-pass>Send this to somebody</button> <span role="status"></span></p>';
function body(md){
  return md.split(/^## /m).map((sec,i)=>{
    let h='';if(i){const n=sec.indexOf('\n');h=sec.slice(0,n).trim();sec=sec.slice(n+1)}
    if(h==='Quiz')return quiz(sec.split('\n'));
    const html=sec.trim().split(/\n\s*\n/).map(b=>{
      const im=b.match(/^!\[([^\]]*)\]\((\S+?)(?: "(.*)")?\)$/);
      if(im)return `<figure><img src="assets/${esc(im[2])}" alt="${esc(im[1])}" loading="lazy">${im[3]?`<figcaption>${plain(()=>inline(im[3]))}</figcaption>`:''}</figure>`;
      const play=b.match(/^:::([a-z]+)$/);
      if(play){if(!PLAY.includes(play[1]))throw Error('No toy called '+play[1]);return `<div class="play" data-play="${play[1]}"></div>`}
      const big=b.match(/^!! (.+?) \| (.+)$/);
      if(big)return `<p class="big"><b>${inline(big[1])}</b> <span>${inline(big[2])}</span></p>`;
      const myth=/get wrong$/.test(h)&&b.match(/^\*\*(.+?)\*\*\s*([\s\S]+)$/);
      if(myth)return `<details class="myth"><summary><span>${inline(myth[1])}</span></summary><p>${inline(myth[2])}</p></details>`;
      if(b.startsWith('### '))return `<h3>${inline(b.slice(4))}</h3>`;
      if(b.startsWith('> '))return `<blockquote>${inline(b.replace(/^> ?/gm,''))}</blockquote>`;
      if(b.startsWith('- ')){const list=()=>`<ul>${b.split(/\n(?=- )/).map(x=>`<li>${inline(x.slice(2))}</li>`).join('')}</ul>`;return h==='Sources'?plain(list):list()}
      return b?`<p>${inline(b)}</p>`:'';
    }).join('\n');
    const cls=h==='Sources'?'sources':/^Facts/.test(h)?'facts':h==='Timeline'?'timeline':'';
    if(cls==='timeline')return `<section class="timeline"><h2 id="s${i}">Timeline</h2>${html.replace(/<li>(<strong>.*?<\/strong>)(.*?)<\/li>/g,'<li>$1<span>$2</span></li>')}</section>`;
    return h?`<section class="${cls}"><h2 id="s${i}">${inline(name(h))}</h2>${html}</section>`:`<div class="open">${html}</div>`;
  }).join('\n').replace(/<section class="[^"]*"><h2 id="s\d+">(?:What people get wrong|Timeline|Say this)/,x=>PASS+x);
}
// Minutes for the story alone: not the quiz, the timeline, the sources or the addresses inside links.
const reading=t=>Math.max(1,Math.round(t.split(/\n## (?:What people get wrong|Timeline|Facts|Quiz|Sources)/)[0].replace(/\]\([^)]*\)/g,'').split(/\s+/).length/220));
const name=h=>h==='Facts'?SITE.facts:h;
const arts=fs.readdirSync(path.join(root,'content')).filter(f=>f.endsWith('.md')).map(f=>{
  const m=fs.readFileSync(path.join(root,'content',f),'utf8').replace(/\r/g,'').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if(!m)throw Error(f+': missing the --- header');
  const a=Object.fromEntries(m[1].split('\n').map(l=>{const i=l.indexOf(':');return[l.slice(0,i).trim(),l.slice(i+1).trim()]}));
  for(const k of['title','dek','field','date','cover'])if(!a[k])throw Error(`${f}: missing "${k}"`);
  if(!fs.existsSync(path.join(root,'assets/covers',a.cover)))throw Error(`${f}: cover not found: ${a.cover}`);
  a.url=f.replace('.md','.html');a.mins=reading(m[2]);lit=a.word?new RegExp(`(?<![\\p{L}\\p{N}])(?:${a.word})(?![\\p{L}\\p{N}])`,'giu'):null;a.html=body(m[2]);a.top=inline(a.title);a.lead=inline(a.dek);lit=null;a.heads=heads(m[2]);return a;
}).sort((a,b)=>b.date.localeCompare(a.date)||(b.order||0)-(a.order||0));

// How far down the well each story sits, from 0 to 1: every step is narrower than the last, however many there are.
const down=i=>+(.2+.8*i/Math.max(1,arts.length-1)).toFixed(4),BOTTOM=1.3;
const surprise=(cls,self)=>{const u=arts.filter(a=>a!==self).map(a=>a.url);return u.length?`<a class="${cls}" href="${u[0]}" data-surprise="${u.join(' ')}">Surprise me</a>`:''};
// Surprise me is a die, numbered like those of the Indus Valley: 1 faces 2, 3 faces 4, 5 faces 6.
const PIPS={1:[[50,50]],2:[[28,28],[72,72]],3:[[26,26],[50,50],[74,74]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[26,26],[74,26],[50,50],[26,74],[74,74]],6:[[28,24],[72,24],[28,50],[72,50],[28,76],[72,76]]};
const face=(n,side)=>`<i class="${side}"><svg viewBox="0 0 100 100">${PIPS[n].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${n===1?15:9.5}"/>`).join('')}</svg></i>`;
const DIE=`<span class="stage" aria-hidden="true"><span class="ring"></span><span class="ring"></span><span class="bob"><span class="die">${face(1,'front')}${face(2,'back')}${face(3,'right')}${face(4,'left')}${face(5,'up')}${face(6,'down')}</span></span></span>`;
const MINI='<svg class="mini" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.6 2.3L12 2 17.8 2.4C20.600 2.6 21.600 3.7 21.700 6.200L22 12.400 21.600 18C21.400 20.500 20.300 21.600 18 21.700L14.500 22 13.600 21.300 12.400 22 6 21.700C3.500 21.500 2.500 20.400 2.300 18L2 11.500 2.800 10.700 2.200 9.600 2.400 5.800C2.500 3.500 3.600 2.400 5.600 2.300Z" fill="#b5532f"/><path d="M5.600 2.300L12 2 17.800 2.400C20.600 2.600 21.600 3.700 21.700 6.200C20 4.600 9 4 5 5.500 3.500 8 3.600 16 4 20.300 2.700 19.500 2.400 18.600 2.300 18L2 11.500 2.800 10.700 2.200 9.600 2.400 5.800C2.500 3.500 3.600 2.400 5.600 2.300Z" fill="#d98a5c"/><g fill="#54200f"><circle cx="7.600" cy="7.700" r="2"/><circle cx="16.400" cy="7.600" r="2"/><circle cx="7.700" cy="16.400" r="2"/><circle cx="16.500" cy="16.500" r="2"/></g><circle cx="12" cy="12" r="2.200" fill="#ff6a3d"/></svg>';
const pool=self=>`<div class="water">${surprise('roll',self).replace('Surprise me</a>',`${DIE}<b>Surprise me</b></a>`)}</div>`;
// comments.json holds the public Firebase settings. Without it, notes stay private to each reader.
const talk=fs.existsSync(path.join(root,'comments.json'))?JSON.parse(fs.readFileSync(path.join(root,'comments.json'),'utf8')):null;
const ver=crypto.createHash('sha1').update(['style.css','site.js','dice.js','about.js','play.js','notes.js','auth.js'].map(f=>fs.readFileSync(path.join(root,'assets',f),'utf8')).join('')).digest('hex').slice(0,8);
const page=(title,desc,main,cls,depth,self)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="claude:search" content="Illustrated online magazine of long-read essays, one surprising subject at a time. The home page descends like an Indian stepwell in sandstone and clay; open an essay to read it, take a short quiz, or press Surprise me."><meta name="description" content="${esc(desc)}"><meta property="og:type" content="${cls==='read'?'article':'website'}"><meta property="og:site_name" content="${SITE.name}"><meta property="og:image" content="${SITE.url}${self?.cover?`assets/covers/share/${self.cover}`:'assets/share.jpg'}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">${cls==='lost'?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${SITE.url}${self?self.url:''}"><meta property="og:url" content="${SITE.url}${self?self.url:''}">`}<meta name="theme-color" content="#f7e6cb"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><link rel="icon" href="assets/icon.svg"><link rel="apple-touch-icon" href="assets/touch.png"><link rel="stylesheet" href="assets/style.css?v=${ver}"></head><body class="${cls}"><a class="skip" href="#main">Skip to content</a><header class="top"><a class="logo" href="index.html">${LOGO}</a>${cls==='read'?`<span class="now" aria-hidden="true">${inline(self.title)}</span><button class="count" type="button" hidden></button>`:''}<nav class="ends" aria-label="Main">${cls==='read'?'':`<a class="nav about-link" href="about.html"${cls==='about'?' aria-current="page"':''}>About</a>`}${surprise('nav',self).replace('Surprise me</a>',MINI+'<span>Surprise me</span></a>')}</nav>${cls==='read'?'<i class="bar"></i>':''}</header><main id="main">${main}</main><footer style="--i:${depth}">${pool(self)}<p class="line">${SITE.line}</p><p class="line foot"><a href="about.html">About Fathom</a></p></footer><script type="application/json" id="stories">${JSON.stringify(Object.fromEntries(arts.map(a=>[a.url,[curl(a.title),`assets/covers/${small(a)}`]]))).replace(/</g,'\\u003c')}</script><script src="assets/dice.js?v=${ver}"></script><script src="assets/site.js?v=${ver}"></script>${cls==='read'?`<div class="tip" hidden><button type="button">Highlight</button><button type="button">${talk?'Comment':'Add a note'}</button></div>${talk?`<script>window.FATHOM=${JSON.stringify(talk).replace(/</g,'\\u003c')}</script>`:''}<script src="assets/play.js?v=${ver}"></script><script src="assets/notes.js?v=${ver}"></script>`:''}</body></html>`;
const PLAYS='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.500 4l9.500 6-9.500 6z"/></svg>';
// on the cards the line also says how long the recording is
const meta=(a,ear)=>`<p class="meta"><b>${esc(a.field)}</b> <time datetime="${a.date}">${date(a.date)}</time> <span>${a.mins} min read</span>${ear&&a.listen&&sound(a)?` <a class="ear" href="${sound(a)}" data-listen="${esc(curl(a.title))}" data-cover="assets/covers/${small(a)}" data-story="${a.url}" aria-label="Play ${esc(curl(a.title))}, ${esc(a.listen)} minutes"><i>${PLAYS}</i>${esc(a.listen)} mins</a>`:''}</p>`;
// a recording at assets/audio/<story>.mp3 gives the story a Listen button; "listen: 14" in its header is the length in minutes
const sound=a=>{const f='assets/audio/'+a.url.replace(/\.html$/,'.mp3'),p=path.join(root,f);return a.sound??=fs.existsSync(p)?`${f}?v=${crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0,8)}`:''};
const listen=a=>{const f=sound(a);if(!f)return'';if(!a.listen)throw Error(`${a.url}: add "listen: minutes" to the header`);
  return `<p class="listen"><a href="${f}" data-listen="${esc(curl(a.title))}" data-cover="assets/covers/${small(a)}"><i><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.500 4l9.500 6-9.500 6z"/></svg></i>Listen <span>${esc(String(a.listen))} min</span></a></p>`};
const small=a=>fs.existsSync(path.join(root,'assets/covers/small',a.cover))?'small/'+a.cover:a.cover;
const card=(a,h='h2',late)=>`<div class="card-in"><div class="pic"><img src="assets/covers/${small(a)}" alt=""${late?' loading="lazy"':''}${a.focus?` style="object-position:${esc(a.focus)}"`:''}></div><div class="txt">${meta(a,true)}<${h}><a class="to" href="${a.url}">${inline(a.title)}</a></${h}><p class="dek">${inline(a.dek)}</p></div></div>`;
// The rim of the well: one quotation a day, from quotes.json. Only add quotations with a source you have checked.
const quotes=JSON.parse(fs.readFileSync(path.join(root,'quotes.json'),'utf8'));
const rim=()=>`<section class="rim" aria-label="Quote of the day"><h1 class="pitch">${SITE.line} <span>Read it, or listen to it.</span></h1><figure><blockquote>${esc(quotes[0].q)}</blockquote><p class="orig" hidden><span></span><em></em></p><figcaption><span class="who-said"><b>${esc(quotes[0].by)}</b>, <i>${esc(quotes[0].note)}</i></span><button type="button">Another one</button></figcaption></figure><script>(()=>{const Q=${JSON.stringify(quotes).replace(/</g,'\\u003c')},r=document.currentScript.parentNode,$=s=>r.querySelector(s),d=new Date();let i=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)%Q.length;const f=()=>{$('blockquote').textContent=Q[i].q;$('b').textContent=Q[i].by;$('i').textContent=Q[i].note;const o=$('.orig');o.hidden=!Q[i].orig;if(Q[i].orig){$('.orig span').textContent='Original in '+Q[i].language+' (English translation above)';const e=$('.orig em');e.lang=Q[i].lang;e.textContent=Q[i].orig}};f();$('button').addEventListener('click',()=>{i=(i+1)%Q.length;f();const b=$('blockquote');if(b.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)b.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'})})})()</script></section>`;
const step=(a,i)=>`<article class="step" style="--i:${down(i)}">${card(a,'h2',i>1)}</article>`;

fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);fs.cpSync(path.join(root,'assets'),path.join(out,'assets'),{recursive:true});
fs.writeFileSync(path.join(out,'.nojekyll'),'');
fs.writeFileSync(path.join(out,'index.html'),page(`${SITE.name}: ${SITE.line}`,SITE.line,`${rim()}${arts.map(step).join('')}`,'home',BOTTOM));
// GitHub Pages shows 404.html for any address that does not exist, at any depth, so its links start from the top of the site.
fs.writeFileSync(path.join(out,'404.html'),page(`Nothing down here | ${SITE.name}`,SITE.line,`<div class="lost"><h1>Nothing down here</h1><p>You have gone deeper than we have. This page does not exist, or it has moved.</p><a href="index.html">Climb back to the top</a></div>`,'lost',.45).replace('<head>','<head><base href="/">').replace('href="#main"','href="404.html#main"'));
// The About page: its words are in about.md ({latest} becomes the three newest stories), one drawing per heading, in this order. The page sinks one fathom at a time.
const art=(box,label,inner)=>`<svg viewBox="0 0 ${box}" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${inner}</svg>`;
const HUG=art('640 300','A sailor in a small boat with arms stretched wide. The distance between the fingertips is one fathom.','<g class="tape" stroke="#ff6a3d" stroke-width="3"><path class="t0" d="M40 24H600"/><path class="t1" d="M40 14V34"/><path class="t2" d="M600 14V34"/></g><circle cx="320" cy="64" r="23" fill="#06343c"/><g fill="#06343c"><path class="arm a1" d="M284 95C220 96 130 94 40 100C130 110 210 117 284 122Z"/><path class="arm a2" d="M356 95C420 96 510 94 600 100C510 110 430 117 356 122Z"/><path d="M280 95H360L374 121L364 250H276L266 121Z"/></g><path d="M150 226H490C478 268 452 300 420 300H220C188 300 162 268 150 226Z" fill="#9c4125"/>')+'<div class="span" hidden><label>How tall are you?<input type="range" min="110" max="205" value="170"></label><p role="status">Stretch out your arms. You are about as wide as you are tall, and that is one fathom.</p></div>';
const DRAW=[
 `<div class="fan">${[arts[1],arts[2],arts[0]].map(a=>`<a href="${a.url}" aria-label="${esc(curl(a.title))}"><img src="assets/covers/${small(a)}" alt=""></a>`).join('')}</div>`,
 `<p class="word"><a class="key" href="eel.html" data-words="${esc(JSON.stringify(arts.filter(a=>a.word).map(a=>[a.word.split('|')[0],a.url])))}">leptocephalus</a></p>`,
 art('260 230','','<path d="M36 230C36 196 56 180 84 176H176C204 180 224 196 224 230Z" fill="#dfad72"/><circle cx="130" cy="104" r="84" fill="#e8c18b"/><circle cx="130" cy="104" r="55" fill="#dfad72"/><circle cx="130" cy="104" r="44" fill="#06343c"/><g class="peek" fill="#f7e6cb"><ellipse cx="116" cy="108" rx="6" ry="8"/><ellipse cx="144" cy="108" rx="6" ry="8"/></g><g class="air" fill="none" stroke="#bfe0dc" stroke-width="3"><circle cx="222" cy="120" r="9"/><circle cx="236" cy="120" r="5"/><circle cx="214" cy="120" r="6"/></g><path d="M104 88A32 32 0 0 1 124 72" stroke="#f7e6cb" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M62 178H198" stroke="#9c4125" stroke-width="8" stroke-linecap="round"/>'),
 art('300 230','','<rect x="112" y="16" width="76" height="62" rx="10" fill="#f7e6cb"/><g class="eyes" fill="#06343c"><circle cx="136" cy="46" r="6"/><circle cx="164" cy="46" r="6"/></g><path d="M96 92H204L192 230H108Z" fill="#f7e6cb"/><path class="ghost" d="M20 98H78M222 98H280" stroke="#ff6a3d" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/><g class="lent" stroke="#ff6a3d" stroke-width="15" stroke-linecap="round" fill="none"><path d="M104 104C66 100 40 116 18 84"/><path d="M196 104C234 100 260 116 282 84"/></g><g class="glad" stroke="#06343c" stroke-width="5" stroke-linecap="round" fill="none"><path d="M128 48q8-10 16 0M156 48q8-10 16 0M140 60q10 9 20 0"/></g>'),
 art('300 230','','<g class="bite"><path d="M214 0V96C214 134 162 134 162 100L176 112" stroke="#ff6a3d" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M196 124C170 92 104 92 66 134L26 104C34 128 34 146 26 170L66 146C104 186 170 184 196 150L180 138Z" fill="#f7e6cb"/><circle cx="158" cy="128" r="6" fill="#06343c"/></g>'),
 art('420 150','','<path d="M-3000 0H84V44H132V88H180V132H240V88H288V44H336V0H3420V152H-3000Z" fill="#e8c18b"/><circle class="end" cx="210" cy="112" r="17" fill="#ff6a3d"/>')];
const [top,...stops]=fs.readFileSync(path.join(root,'about.md'),'utf8').replace(/\r/g,'').replace('{latest}',arts.slice(0,3).map(a=>`[${a.title.replace(/([^.?!])$/,'$1.')}](${a.url})`).join(' ')).trim().split(/^## /m).map(b=>b.trim().split(/\n+/));
const paras=ps=>ps.map(p=>`<p>${inline(p).replace(/\[([^\]]+)\]\(([a-z0-9-]+\.html)\)/g,'<a href="$2">$1</a>')}</p>`).join('');
const about=`<section class="hug"><h1>${inline(top[0].slice(2))}</h1>${paras(top.slice(1))}${HUG}</section><div class="dive">`+stops.map(([h,...ps],i)=>`<section class="stop${i===stops.length-1?' last':''}"><div class="draw">${DRAW[i]||''}</div><p class="mark">${i+1} fathom${i?'s':''}</p><div class="tell"><h2>${inline(h)}</h2>${paras(ps)}${i===3?'<button type="button" class="lend" hidden>Lend it yours</button>':''}</div></section>`).join('')+'</div><script src="assets/about.js?v='+ver+'" defer></script>';
fs.writeFileSync(path.join(out,'about.html'),page(`About | ${SITE.name}`,'A fathom began as a hug. Come down and see what is at the bottom.',about,'about',.45,{url:'about.html'}));
fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[`<url><loc>${SITE.url}</loc></url>`,`<url><loc>${SITE.url}about.html</loc></url>`,...arts.map(a=>`<url><loc>${SITE.url}${a.url}</loc></url>`)].join('')}</urlset>\n`);
fs.writeFileSync(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${SITE.url}sitemap.xml\n`);
// "Go deeper" offers the next two stories down, and starts again from the top after the last one.
arts.forEach((a,n)=>{const more=[1,2].map(k=>arts[(n+k)%arts.length]).filter((b,k,l)=>b!==a&&l.indexOf(b)===k);
  fs.writeFileSync(path.join(out,a.url),page(`${a.title} | ${SITE.name}`,a.dek,`<article class="essay"><div class="head"><div class="say">${meta(a)}<h1>${a.top}</h1><p class="dek">${a.lead}</p>${listen(a)}</div><figure class="sleeve"><button class="art" type="button" aria-label="See the cover art full size"><img src="assets/covers/${small(a)}" alt=""></button>${a.credit?`<figcaption>${inline(a.credit)}</figcaption>`:''}</figure></div><dialog class="full" aria-label="Cover art"><img src="assets/covers/${a.cover}" alt="" loading="lazy"><button type="button">Close</button></dialog><div class="well"><nav class="rail" aria-label="In this story"><div class="rope"><i class="bob-w"></i>${a.heads.map(h=>`<a href="#${h[0]}">${inline(h[1])}</a>`).join('')}<p class="deep"></p></div></nav><div class="prose">${a.html}</div><aside class="margin" aria-label="Notes and comments"><div class="hint"><b>Know something we missed?</b><p>${talk?'Select any line to highlight it, or start a conversation about it.':'Select any line to highlight it, or pin a note beside it.'}</p></div></aside></div></article>${more.length?`<aside class="more" style="--i:.45"><h2>Go deeper</h2><div class="pair">${more.map(b=>`<article>${card(b,'h3',1)}</article>`).join('')}</div></aside>`:''}`,'read',1,a))});
console.log(`Built ${arts.length} articles into docs/`);
