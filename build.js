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
    const cls=h==='Sources'?'sources':/^Facts/.test(h)?'facts':'';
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
// The bottom of the well: a sun on dark water. The whole scene is the Surprise me link.
const SCENE=(()=>{const H=380,walls=[[0,'#041f27'],[1,'#07303a'],[2,'#0d4149']].reverse().map(([k,f])=>{
    const w=[330,250,170,90].map(v=>v+k*62),y=[-10,120+k*22,215+k*18,300+k*12];
    const side=m=>`M${m(-400)} -10H${m(w[3])}V${y[1]}H${m(w[2])}V${y[2]}H${m(w[1])}V${y[3]}H${m(w[0])}V${H}H${m(-400)}Z`;
    return `<path fill="${f}" d="${side(v=>v)}${side(v=>1200-v)}"/>`}).join('');
  const bars=[104,88,97,70,82,58,60,40,26].map((w,i)=>{const y=H+7+i*13+i*i*.55,x=600+[0,5,-7,8,-4,9,-8,5,-6,7,-3,2][i];
    return `<rect x="${x-w}" y="${y.toFixed(1)}" width="${w*2}" height="${(7.5-i*.32).toFixed(1)}" rx="3" opacity="${(1-i*.07).toFixed(2)}" style="--d:${-(i*.73).toFixed(2)}s"/>`}).join('');
  const stars=[[470,70,2],[545,36,1.4],[640,92,1.6],[705,48,2.2],[585,130,1.2],[752,112,1.4],[498,150,1.3],[668,168,1.2],[430,28,1.4],[792,26,1.6]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return `<svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0a2b3a"/><stop offset=".5" stop-color="#5b3b4a"/><stop offset=".82" stop-color="#c9603f"/><stop offset="1" stop-color="#f6a45c"/></linearGradient><linearGradient id="sea" x2="0" y2="1"><stop stop-color="#7a4a3f"/><stop offset=".1" stop-color="#2a4a50"/><stop offset=".45" stop-color="#06343c"/><stop offset="1" stop-color="#021a20"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffd08a" stop-opacity=".85"/><stop offset=".4" stop-color="#ff8a4a" stop-opacity=".4"/><stop offset="1" stop-color="#ff6a3d" stop-opacity="0"/></radialGradient><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#ffd48c"/><stop offset=".75" stop-color="#ff6a3d"/></linearGradient><clipPath id="air"><rect y="-10" width="1200" height="${H+10}"/></clipPath><clipPath id="deep"><rect y="${H}" width="1200" height="400"/></clipPath></defs>
<rect y="-10" width="1200" height="${H+10}" fill="url(#sky)"/><g fill="#ffe9c9">${stars}</g><g clip-path="url(#air)"><g class="sun"><circle cx="600" cy="342" r="290" fill="url(#glow)"/><circle cx="600" cy="342" r="98" fill="url(#sun)"/></g></g>${walls}<rect y="${H}" width="1200" height="400" fill="url(#sea)"/><g clip-path="url(#deep)"><g class="rings" fill="none" stroke="#ffc08a" stroke-width="2">${[0,1,2].map(i=>`<ellipse cx="600" cy="${H+6}" rx="420" ry="86" style="--n:${i}"/>`).join('')}</g><g class="glint" fill="#ff8a4f">${bars}</g></g></svg>`})();
const pool=self=>{const l=surprise('pool',self);return l.replace('Surprise me</a>',`${SCENE}<span><b>Surprise me</b><small>Dive into a story you didn’t choose</small></span></a>`)};
const page=(title,desc,main,cls,depth,self)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="claude:search" content="Illustrated online magazine of long-read essays, one surprising subject at a time, in the manner of Aeon. The home page descends like an Indian stepwell in sandstone and clay; open an essay to read it, take a short quiz, or press Surprise me."><meta name="description" content="${esc(desc)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><link rel="icon" href="assets/icon.svg"><link rel="stylesheet" href="assets/style.css"></head><body class="${cls}"><a class="skip" href="#main">Skip to content</a><header class="top"><a class="logo" href="index.html">${LOGO}</a>${surprise('nav',self)}</header><main id="main">${main}</main><footer style="--i:${depth}">${pool(self)}<p class="line">${SITE.line}</p></footer><script src="assets/site.js"></script></body></html>`;
const meta=a=>`<p class="meta"><b>${esc(a.field)}</b> <time datetime="${a.date}">${date(a.date)}</time> <span>${a.mins} min read</span></p>`;
const card=(a,h='h2')=>`<a href="${a.url}"><div class="pic"><img src="assets/covers/${a.cover}" alt=""></div><div class="txt">${meta(a)}<${h}>${inline(a.title)}</${h}><p class="dek">${inline(a.dek)}</p></div></a>`;
const step=(a,i)=>`<article class="step" style="--i:${Math.min(i,DEPTHS)}">${card(a)}</article>`;

fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);fs.cpSync(path.join(root,'assets'),path.join(out,'assets'),{recursive:true});
fs.writeFileSync(path.join(out,'.nojekyll'),'');
fs.writeFileSync(path.join(out,'index.html'),page(`${SITE.name}: ${SITE.line}`,SITE.line,`<h1 class="vh">${SITE.name}</h1>${arts.map(step).join('')}`,'home',Math.min(arts.length,DEPTHS+1)));
arts.forEach(a=>{const more=arts.filter(b=>b!==a).slice(0,2);
  fs.writeFileSync(path.join(out,a.url),page(`${a.title} | ${SITE.name}`,a.dek,`<article class="essay"><div class="hero"><img src="assets/covers/${a.cover}" alt=""></div><div class="head">${meta(a)}<h1>${inline(a.title)}</h1><p class="dek">${inline(a.dek)}</p>${a.credit?`<p class="credit">${inline(a.credit)}</p>`:''}</div><div class="prose">${a.html}</div></article>${more.length?`<aside class="more" style="--i:1"><h2>Go deeper</h2><div class="pair">${more.map(b=>`<article>${card(b,'h3')}</article>`).join('')}</div></aside>`:''}`,'read',2,a))});
console.log(`Built ${arts.length} articles into docs/`);
