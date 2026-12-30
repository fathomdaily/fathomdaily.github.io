"""Makes the animated drawings in assets/photos: prion.svg (Kuru), oklo-breathing.svg (Oklo) and oko-glint.svg (the false alarm of 1983)."""
from math import sin, cos, pi, hypot
import random
OUT = 'assets/photos/'
CALM = '@media(prefers-reduced-motion:reduce){*{animation:none!important}}'

# --- Kuru: one chain of beads, two ways to fold it
def even(f, n, m=1500):
    p = [f(i / m) for i in range(m + 1)]; d = [0]
    for a, b in zip(p, p[1:]): d.append(d[-1] + hypot(b[0] - a[0], b[1] - a[1]))
    out, j = [], 0
    for i in range(n):
        t = d[-1] * i / (n - 1)
        while j < m and d[j] < t: j += 1
        out.append(p[j])
    return out
N = 104
T = 4.25 * 2 * pi  # turns of the loose coil
coil = even(lambda t: (118 * cos(t * T), -150 + 300 * t + 46 * sin(t * T)), N)
depth = [sin(i / (N - 1) * T) for i in range(N)]  # the far side of each loop is drawn darker
def pleat(t):
    L, r, k = 250, 31, 5; run, bend = L, pi * r; d = t * (6 * run + k * bend)
    row = min(int(d // (run + bend)), k); d -= row * (run + bend); way = 1 if row % 2 == 0 else -1; y = -155 + 62 * row
    if d <= run: return (way * (-L / 2 + d), y)
    a = (d - run) / r; return (way * (L / 2 + r * sin(a)), y + r - r * cos(a))
flat = even(pleat, N)
R = random.Random(4)
beads, keys = [], []
for i, ((ax, ay), (bx, by)) in enumerate(zip(coil, flat)):
    s = 30 + 22 * i / N; e = s + 13
    keys.append(f'@keyframes b{i}{{0%,{s:.1f}%{{transform:translate({ax:.0f}px,{ay:.0f}px);fill:#f7e6cb}}{e:.1f}%,100%{{transform:translate({bx:.0f}px,{by:.0f}px);fill:#ff6a3d}}}}')
    beads.append(f'<circle r="14" style="transform:translate({ax:.0f}px,{ay:.0f}px);fill:#f7e6cb;animation:b{i} 10s ease-in-out infinite"/>')
bad = ''.join(f'<circle r="14" cx="{x:.0f}" cy="{y:.0f}"/>' for x, y in flat)
open(OUT + 'prion.svg', 'w').write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560"><style>
.bad{{animation:come 10s ease-in-out infinite}}.good{{animation:stay 10s linear infinite}}
@keyframes come{{0%,8%{{transform:translate(300px,280px)}}26%,48%{{transform:translate(516px,280px)}}66%,100%{{transform:translate(300px,280px)}}}}
@keyframes stay{{0%{{opacity:0}}5%,93%{{opacity:1}}99%,100%{{opacity:0}}}}
{''.join(keys)}{CALM}</style><rect width="1200" height="560" fill="#06343c"/>
<g class="bad" fill="#ff6a3d" style="transform:translate(300px,280px)">{bad}</g>
<g transform="translate(830 280)"><g class="good" fill="#f7e6cb">{''.join(beads)}</g></g></svg>''')

# --- Oklo: water in, glow, steam out, dark, again
def band(y, a, k, ph):
    return ' '.join(f'{x},{y + a * sin(x / k + ph) + a * .4 * sin(x / k * 2.3 + ph):.0f}' for x in range(0, 1201, 30))
layers = ''.join(f'<polygon points="{band(y, a, k, p)} 1200,680 0,680" fill="{c}"/>' for y, a, k, p, c in
                 [(96, 9, 190, 0, '#c98650'), (176, 14, 230, 1, '#b56a3a'), (262, 12, 170, 2, '#9c4f2b'), (356, 16, 250, 3, '#7d3a20'), (560, 14, 210, 5, '#5c2614')])
CR = ['M250 92L268 170 244 236 300 306 330 372 430 410', 'M610 92L588 168 622 232 596 300 606 372', 'M968 92L940 166 962 246 902 304 872 366 780 408']
cracks = ''.join(f'<path d="{d}"/>' for d in CR)
grains = ''.join(f'<ellipse cx="{600 + 235 * r * cos(a):.0f}" cy="{430 + 66 * r * sin(a):.0f}" rx="{R.uniform(8, 20):.0f}" ry="{R.uniform(5, 10):.0f}"/>' for r, a in [(R.random() ** .5 * .9, R.random() * 2 * pi) for _ in range(46)])
puffs = ''
for i in range(12):
    x = [262, 605, 952][i % 3]; dl = i * .22
    puffs += f'<circle class="puff" cx="{x}" cy="86" r="{R.randint(17, 30)}" style="animation-delay:{dl:.2f}s;--x:{R.randint(-46, 46)}px"/>'
open(OUT + 'oklo-breathing.svg', 'w').write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -70 1200 700"><defs><radialGradient id="h"><stop offset="0" stop-color="#ffd58a"/><stop offset=".35" stop-color="#ff7a3d"/><stop offset=".7" stop-color="#ff5a2a" stop-opacity=".45"/><stop offset="1" stop-color="#ff5a2a" stop-opacity="0"/></radialGradient></defs><style>
.water path{{stroke-dasharray:480;stroke-dashoffset:480;animation:seep 12s linear infinite}}
@keyframes seep{{0%{{stroke-dashoffset:480;opacity:1}}30%,44%{{stroke-dashoffset:0;opacity:1}}54%,100%{{stroke-dashoffset:0;opacity:0}}}}
.pool{{opacity:0;animation:pool 12s linear infinite}}@keyframes pool{{0%,24%{{opacity:0}}36%,42%{{opacity:.75}}54%,100%{{opacity:0}}}}
.heat{{opacity:.9;transform-origin:600px 430px;animation:heat 12s ease-in-out infinite}}@keyframes heat{{0%,34%{{opacity:.08;transform:scale(.8)}}50%{{opacity:1;transform:scale(1.05)}}62%{{opacity:.95;transform:scale(1)}}84%,100%{{opacity:.08;transform:scale(.8)}}}}
.puff{{opacity:0;animation:puff 12s ease-out infinite}}@keyframes puff{{0%,46%{{opacity:0;transform:translate(0,20px) scale(.3)}}52%{{opacity:.85}}70%,100%{{opacity:0;transform:translate(var(--x),-128px) scale(1.9)}}}}
{CALM}</style><rect y="-70" width="1200" height="710" fill="#06343c"/><g fill="#f7e6cb">{puffs}</g>{layers}
<g fill="none" stroke="#3d170c" stroke-width="15" stroke-linejoin="round" stroke-linecap="round">{cracks}</g>
<ellipse cx="600" cy="430" rx="262" ry="84" fill="#2a100a"/><g fill="#5c2614">{grains}</g>
<ellipse class="pool" cx="600" cy="430" rx="246" ry="72" fill="#2f8f96"/>
<g class="water" fill="none" stroke="#7fd0cf" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">{cracks}</g>
<ellipse class="heat" cx="600" cy="430" rx="440" ry="190" fill="url(#h)"/></svg>''')

# --- 1983: how sunlight on a cloud looked like a missile
random.seed(83)
sky = ''.join(f'<circle cx="{random.randint(10, 1190)}" cy="{random.randint(8, 300)}" r="{random.choice([1, 1.4, 2])}"/>' for _ in range(60))
open(OUT + 'oko-glint.svg', 'w').write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560"><defs><radialGradient id="s"><stop offset="0" stop-color="#ffd58a"/><stop offset=".3" stop-color="#ffb35c"/><stop offset="1" stop-color="#ff7a3d" stop-opacity="0"/></radialGradient><radialGradient id="f"><stop offset="0" stop-color="#fff6df"/><stop offset=".4" stop-color="#ffb35c" stop-opacity=".8"/><stop offset="1" stop-color="#ff7a3d" stop-opacity="0"/></radialGradient></defs><style>
.ray{{fill:none;stroke:#ffb35c;stroke-width:6;stroke-linecap:round;stroke-dasharray:640;stroke-dashoffset:640;animation:a 9s linear infinite}}.two{{stroke:#fff0cf;animation-name:b}}
@keyframes a{{0%,6%{{stroke-dashoffset:640;opacity:1}}26%,80%{{stroke-dashoffset:0;opacity:1}}90%,100%{{stroke-dashoffset:0;opacity:0}}}}
@keyframes b{{0%,30%{{stroke-dashoffset:640;opacity:1}}48%,80%{{stroke-dashoffset:0;opacity:1}}90%,100%{{stroke-dashoffset:0;opacity:0}}}}
.flash{{transform-origin:640px 292px;animation:f 9s ease-in-out infinite}}@keyframes f{{0%,25%{{opacity:0;transform:scale(.3)}}31%{{opacity:1;transform:scale(1.15)}}40%,80%{{opacity:.95;transform:scale(1)}}90%,100%{{opacity:0;transform:scale(.6)}}}}
.ghost{{animation:g 9s linear infinite}}@keyframes g{{0%,50%{{opacity:0}}56%,80%{{opacity:1}}90%,100%{{opacity:0}}}}
{CALM.replace('*{animation:none!important}', '.ray{animation:none;stroke-dashoffset:0}.flash,.ghost{animation:none}')}</style><rect width="1200" height="560" fill="#04202a"/><g fill="#f7e6cb" opacity=".55">{sky}</g>
<circle cx="70" cy="200" r="190" fill="url(#s)"/><circle cx="70" cy="200" r="46" fill="#ffd58a"/>
<circle cx="470" cy="1130" r="860" fill="#0d5560"/><circle cx="470" cy="1130" r="842" fill="#1c7f86"/>
<path class="ray" d="M124 209L628 291"/><path class="ray two" d="M650 289L1012 134"/>
<circle class="flash" cx="640" cy="292" r="74" fill="url(#f)"/><g fill="#f7e6cb"><ellipse cx="640" cy="304" rx="56" ry="11"/><ellipse cx="620" cy="297" rx="24" ry="11"/><ellipse cx="655" cy="295" rx="28" ry="13"/></g>
<g transform="translate(1050 116) rotate(-23)"><rect x="-86" y="-15" width="58" height="30" fill="#3aa0a6"/><rect x="28" y="-15" width="58" height="30" fill="#3aa0a6"/><rect x="-28" y="-22" width="56" height="44" rx="5" fill="#f7e6cb"/><path d="M-14 22H14L20 40H-20Z" fill="#d9b98a"/></g>
<g class="ghost"><g transform="translate(1050 218)"><rect x="-66" y="-2" width="132" height="116" rx="12" fill="#f7e6cb"/><path d="M0 16C13 30 14 48 12 70H-12C-14 48 -13 30 0 16Z" fill="#d5381b"/><path d="M-12 54L-25 76H-12ZM12 54L25 76H12Z" fill="#d5381b"/><path d="M-8 76H8L0 100Z" fill="#ff9a4d"/></g></g></svg>''')

# --- Otzi: embers wrapped in fresh leaves, in a pot of birch bark
random.seed(53)
def lf(x, y, r, k, c):
    return f'<g transform="translate({x} {y}) rotate({r}) scale({k})"><path d="M0 60C-16 44 -44 52 -72 40C-60 28 -74 14 -92 4C-70 0 -66 -16 -70 -36C-52 -24 -40 -28 -34 -40C-30 -62 -14 -72 0 -100C14 -72 30 -62 34 -40C40 -28 52 -24 70 -36C66 -16 70 0 92 4C74 14 60 28 72 40C44 52 16 44 0 60Z" fill="{c}"/><path d="M0 84V-78M0 52L-66 6M0 52L66 6M0 52L-46 38M0 52L46 38" fill="none" stroke="#c9d98a" stroke-width="4" stroke-linecap="round" opacity=".65"/></g>'
back = ''.join(lf(*a) for a in [(470, 236, -38, 1.15, '#3f6b2a'), (730, 236, 36, 1.15, '#3f6b2a'), (600, 196, 4, 1.25, '#4b7d2f')])
front = ''.join(lf(*a) for a in [(462, 372, -70, 1.05, '#5f9438'), (738, 372, 68, 1.05, '#5f9438'), (540, 424, -160, .95, '#4b7d2f'), (664, 424, 158, .95, '#4b7d2f')])
coals = ''.join(f'<path class="coal" style="animation-delay:{-i * .7:.1f}s" d="M{x - r} {y}L{x - r * .4:.0f} {y - r * .8:.0f}L{x + r * .6:.0f} {y - r * .7:.0f}L{x + r} {y + r * .2:.0f}L{x + r * .3:.0f} {y + r * .8:.0f}L{x - r * .6:.0f} {y + r * .7:.0f}Z"/>' for i, (x, y, r) in enumerate([(560, 330, 34), (622, 316, 38), (598, 366, 36), (656, 356, 30), (536, 372, 26)]))
marks = ''.join(f'<path d="M{x} {y}h{random.randint(14, 44)}"/>' for x, y in [(random.choice([random.randint(352, 392), random.randint(766, 800)]), random.randint(210, 470)) for _ in range(26)])
open(OUT + 'otzi-ember.svg', 'w').write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560"><defs><radialGradient id="g"><stop offset="0" stop-color="#ffb35c"/><stop offset=".4" stop-color="#ff6a3d" stop-opacity=".6"/><stop offset="1" stop-color="#ff6a3d" stop-opacity="0"/></radialGradient></defs><style>
.coal{{fill:#ff6a3d;animation:c 5s ease-in-out infinite}}@keyframes c{{0%,100%{{fill:#8f2d14}}50%{{fill:#ffa552}}}}
.glow{{animation:o 5s ease-in-out infinite}}@keyframes o{{0%,100%{{opacity:.4}}50%{{opacity:.95}}}}
{CALM}</style><rect width="1200" height="560" fill="#06343c"/>
<path d="M340 180H860L836 500H364Z" fill="#8a5a34"/><path d="M404 196H796L778 484H422Z" fill="#2a100a"/>
{back}<ellipse class="glow" cx="600" cy="340" rx="200" ry="130" fill="url(#g)"/>{coals}{front}
<path d="M340 180H410L428 500H364Z" fill="#f7e6cb"/><path d="M860 180H790L772 500H836Z" fill="#f7e6cb"/><path d="M364 478H836L834 512H366Z" fill="#d9b98a"/>
<clipPath id="k"><path d="M340 180H410L428 478H364ZM860 180H790L772 478H836Z"/></clipPath><g clip-path="url(#k)" stroke="#5c2614" stroke-width="4" stroke-linecap="round" opacity=".55">{marks}</g><g stroke="#8a5a34" stroke-width="5" stroke-linecap="round">{''.join(f'<path d="M{x} 484l14 22"/>' for x in range(384, 820, 34))}</g></svg>''')

# A match that nearly goes out: xibipíío
open(OUT + 'match.svg', 'w').write('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560"><defs><radialGradient id="g"><stop offset="0" stop-color="#ffb35c" stop-opacity=".75"/><stop offset=".3" stop-color="#ff7a3d" stop-opacity=".30"/><stop offset="1" stop-color="#ff6a3d" stop-opacity="0"/></radialGradient><linearGradient id="f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2a7f86"/><stop offset=".22" stop-color="#ff6a3d"/><stop offset=".6" stop-color="#ffb35c"/><stop offset="1" stop-color="#ffe9c4"/></linearGradient></defs><style>
.a{transform-box:fill-box;transform-origin:50% 100%;animation:a 9s ease-in-out infinite}.b{animation:b 9s ease-in-out infinite}
@keyframes a{0%,100%{transform:scale(1) rotate(0)}18%{transform:scale(.96,1.05) rotate(2deg)}34%{transform:scale(.8,.72) rotate(-3deg)}48%{transform:scale(.34,.20)}58%{transform:scale(.24,.13)}70%{transform:scale(.6,.55) rotate(3deg)}84%{transform:scale(1.03,1.06) rotate(-1deg)}}
@keyframes b{0%,100%{opacity:1}18%{opacity:.95}34%{opacity:.6}48%{opacity:.16}58%{opacity:.09}70%{opacity:.5}84%{opacity:1}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><rect width="1200" height="560" fill="#04202a"/><circle class="b" cx="600" cy="225" r="330" fill="url(#g)"/>
<path d="M592 330L608 330L622 560H586Z" fill="#c98f55"/><path d="M600 330L608 330L622 560H606Z" fill="#8a5a34"/><path d="M591 326C590 350 592 380 594 402L611 402C611 376 611 350 609 326Z" fill="#2a100a"/>
<g class="a"><path d="M600 78C622 140 662 190 662 262C662 312 634 344 600 344C566 344 538 312 538 262C538 206 584 168 600 78Z" fill="url(#f)"/><path d="M601 188C612 226 630 250 630 284C630 312 616 328 600 328C584 328 571 312 571 286C571 254 594 232 601 188Z" fill="#fff3d9" opacity=".8"/></g><path d="M589 340C585 312 591 298 600 298C609 298 615 312 611 340Z" fill="#3a140c"/></svg>''')
