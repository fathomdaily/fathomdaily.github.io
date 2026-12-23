// Turns content/*.md into a static site in docs/. No dependencies. Run: node build.js
const fs=require('fs'),path=require('path');
const SITE={name:'Fathom',line:'One surprising subject a day, all the way down.'};
const root=__dirname,out=path.join(root,'docs');
const LOGO=fs.readFileSync(path.join(root,'assets/logo/inline.svg'),'utf8');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const curl=s=>s.replace(/(^|[\s(\[*])"/g,'$1“').replace(/"/g,'”').replace(/(^|[\s(\[])'/g,'$1‘').replace(/'/g,'’');
const inline=s=>curl(s).split(/(\[[^\]]+\]\([^)\s]+\))/).map(p=>{const m=p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);const t=x=>esc(x).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>');return m&&/^https?:/.test(m[2])?`<a href="${esc(m[2])}">${t(m[1])}</a>`:t(p)}).join('');
const date=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});

function quiz(lines){
  const qs=[];let q;
  for(const l of lines){const v=l.slice(2);
    if(l.startsWith('? '))qs.push(q={t:v,o:[],why:''});
    else if(q&&/^[-+] /.test(l))q.o.push({t:v,ok:l[0]==='+'});
    else if(q&&l.startsWith('> '))q.why=v;
    else if(l.trim())throw Error('Quiz line not understood: '+l)}
  for(const q of qs)if(q.o.filter(o=>o.ok).length!==1)throw Error('Quiz question needs exactly one + answer: '+q.t);
  return `<section class="quiz"><h2>Did it sink in?</h2>${qs.map(q=>`<fieldset><legend>${inline(q.t)}</legend>${q.o.map(o=>`<button type="button" data-ok="${o.ok?1:0}">${inline(o.t)}</button>`).join('')}<p class="why" role="status" data-why="${esc(curl(q.why))}"></p></fieldset>`).join('')}</section>`;
}
function body(md){
  return md.split(/^## /m).map((sec,i)=>{
    let h='';if(i){const n=sec.indexOf('\n');h=sec.slice(0,n).trim();sec=sec.slice(n+1)}
    if(h==='Quiz')return quiz(sec.split('\n'));
    const html=sec.trim().split(/\n\s*\n/).map(b=>{
      const im=b.match(/^!\[([^\]]*)\]\((\S+?)(?: "(.*)")?\)$/);
      if(im)return `<figure><img src="assets/${esc(im[2])}" alt="${esc(im[1])}" loading="lazy">${im[3]?`<figcaption>${inline(im[3])}</figcaption>`:''}</figure>`;
      if(b.startsWith('### '))return `<h3>${inline(b.slice(4))}</h3>`;
      if(b.startsWith('> '))return `<blockquote>${inline(b.replace(/^> ?/gm,''))}</blockquote>`;
      if(b.startsWith('- '))return `<ul>${b.split(/\n(?=- )/).map(x=>`<li>${inline(x.slice(2))}</li>`).join('')}</ul>`;
      return b?`<p>${inline(b)}</p>`:'';
    }).join('\n');
    const cls=h==='Sources'?'sources':/^Facts/.test(h)?'facts':h==='Timeline'?'timeline':'';
    if(cls==='timeline')return `<section class="timeline"><h2>Timeline</h2>${html.replace(/<li>(<strong>.*?<\/strong>)(.*?)<\/li>/g,'<li>$1<span>$2</span></li>')}</section>`;
    return h?`<section class="${cls}"><h2>${inline(h)}</h2>${html}</section>`:`<div class="open">${html}</div>`;
  }).join('\n');
}
const arts=fs.readdirSync(path.join(root,'content')).filter(f=>f.endsWith('.md')).map(f=>{
  const m=fs.readFileSync(path.join(root,'content',f),'utf8').replace(/\r/g,'').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if(!m)throw Error(f+': missing the --- header');
  const a=Object.fromEntries(m[1].split('\n').map(l=>{const i=l.indexOf(':');return[l.slice(0,i).trim(),l.slice(i+1).trim()]}));
  for(const k of['title','dek','field','date','cover'])if(!a[k])throw Error(`${f}: missing "${k}"`);
  if(!fs.existsSync(path.join(root,'assets/covers',a.cover)))throw Error(`${f}: cover not found: ${a.cover}`);
  a.url=f.replace('.md','.html');a.mins=Math.max(1,Math.round(m[2].split(/\s+/).length/220));a.html=body(m[2]);return a;
}).sort((a,b)=>b.date.localeCompare(a.date));

const DEPTHS=4; // the well stops narrowing after this many steps
const surprise=(cls,self)=>{const u=arts.filter(a=>a!==self).map(a=>a.url);return u.length?`<a class="${cls}" href="${u[0]}" data-surprise="${u.join(' ')}">Surprise me</a>`:''};
// Surprise me is a die, numbered like those of the Indus Valley: 1 faces 2, 3 faces 4, 5 faces 6.
const PIPS={1:[[50,50]],2:[[28,28],[72,72]],3:[[26,26],[50,50],[74,74]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[26,26],[74,26],[50,50],[26,74],[74,74]],6:[[28,24],[72,24],[28,50],[72,50],[28,76],[72,76]]};
const face=(n,side)=>`<i class="${side}"><svg viewBox="0 0 100 100">${PIPS[n].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${n===1?15:9.5}"/>`).join('')}</svg></i>`;
const DIE=`<span class="stage" aria-hidden="true"><span class="ring"></span><span class="ring"></span><span class="bob"><span class="die">${face(1,'front')}${face(2,'back')}${face(3,'right')}${face(4,'left')}${face(5,'up')}${face(6,'down')}</span></span></span>`;
const MINI='<svg class="mini" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4.5" fill="#9c4125"/><g fill="#f7e6cb"><circle cx="7.5" cy="7.5" r="1.9"/><circle cx="16.500" cy="7.5" r="1.9"/><circle cx="7.5" cy="16.500" r="1.9"/><circle cx="16.500" cy="16.500" r="1.9"/></g><circle cx="12" cy="12" r="2.100" fill="#ff6a3d"/></svg>';
const pool=self=>`<div class="water">${surprise('roll',self).replace('Surprise me</a>',`${DIE}<b>Surprise me</b></a>`)}</div>`;
const page=(title,desc,main,cls,depth,self)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="claude:search" content="Illustrated online magazine of long-read essays, one surprising subject at a time, in the manner of Aeon. The home page descends like an Indian stepwell in sandstone and clay; open an essay to read it, take a short quiz, or press Surprise me."><meta name="description" content="${esc(desc)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><link rel="icon" href="assets/icon.svg"><link rel="stylesheet" href="assets/style.css"></head><body class="${cls}"><a class="skip" href="#main">Skip to content</a><header class="top"><a class="logo" href="index.html">${LOGO}</a>${surprise('nav',self).replace('Surprise me</a>',MINI+'Surprise me</a>')}</header><main id="main">${main}</main><footer style="--i:${depth}">${pool(self)}<p class="line">${SITE.line}</p></footer><script src="assets/site.js"></script></body></html>`;
const meta=a=>`<p class="meta"><b>${esc(a.field)}</b> <time datetime="${a.date}">${date(a.date)}</time> <span>${a.mins} min read</span></p>`;
const card=(a,h='h2')=>`<a href="${a.url}"><div class="pic"><img src="assets/covers/${a.cover}" alt=""></div><div class="txt">${meta(a)}<${h}>${inline(a.title)}</${h}><p class="dek">${inline(a.dek)}</p></div></a>`;
const step=(a,i)=>`<article class="step" style="--i:${Math.min(i,DEPTHS)}">${card(a)}</article>`;

fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);fs.cpSync(path.join(root,'assets'),path.join(out,'assets'),{recursive:true});
fs.writeFileSync(path.join(out,'.nojekyll'),'');
fs.writeFileSync(path.join(out,'index.html'),page(`${SITE.name}: ${SITE.line}`,SITE.line,`<h1 class="vh">${SITE.name}</h1>${arts.map(step).join('')}`,'home',Math.min(arts.length,DEPTHS+1)));
arts.forEach(a=>{const more=arts.filter(b=>b!==a).slice(0,2);
  fs.writeFileSync(path.join(out,a.url),page(`${a.title} | ${SITE.name}`,a.dek,`<article class="essay"><div class="hero"><img src="assets/covers/${a.cover}" alt=""></div><div class="head">${meta(a)}<h1>${inline(a.title)}</h1><p class="dek">${inline(a.dek)}</p>${a.credit?`<p class="credit">${inline(a.credit)}</p>`:''}</div><div class="prose">${a.html}</div></article>${more.length?`<aside class="more" style="--i:1"><h2>Go deeper</h2><div class="pair">${more.map(b=>`<article>${card(b,'h3')}</article>`).join('')}</div></aside>`:''}`,'read',2,a))});
console.log(`Built ${arts.length} articles into docs/`);
