# Builds the logo files: a stepwell cut from the earth, plus the name in Jost. Needs fonttools + brotli.
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
H=os.path.dirname(os.path.abspath(__file__));R=H+'/../assets/'
f=instantiateVariableFont(TTFont(R+'fonts/jost.woff2'),{'wght':500});g=f.getGlyphSet();cm=f.getBestCmap()
HOT='#ff6a3d';DEEP='#06343c'
MARK='M2 12H18V31H28V50H38V71H62V50H72V31H82V12H98V90H2Z'
dot=f'<circle cx="50" cy="58.5" r="8" fill="{HOT}"/>'
# name: cap height sized so the baseline sits on the bottom of the block
s=98/112*100/f['head'].unitsPerEm*1.06
pen=SVGPathPen(g,ntos=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.'));x=128
for ch in 'fathom':
    gl=g[cm[ord(ch)]];gl.draw(TransformPen(pen,(s,0,0,-s,x,90)));x+=gl.width*s-1.6
def svg(vb,b):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="Fathom">{b}</svg>'
word=lambda c:svg(f'2 4 {x-2:.0f} 88',f'<path fill="{c}" d="{MARK}{pen.getCommands()}"/>{dot}')
mark=lambda c:svg('0 1 100 100',f'<path fill="{c}" d="{MARK}"/>{dot}')
# tab icon: fewer, bigger steps so it survives at 16px
icon=svg('0 0 32 32',f'<rect width="32" height="32" rx="6" fill="{DEEP}"/><path fill="#fff" d="M4 6H9V13H12V22H20V13H23V6H28V27H4Z"/><circle cx="16" cy="16.500" r="3.200" fill="{HOT}"/>')
app=svg('0 0 160 160',f'<rect width="160" height="160" rx="35" fill="{DEEP}"/><g transform="translate(30 29)"><path fill="#fff" d="{MARK}"/>{dot}</g>')
for n,v in {'logo/fathom-dark.svg':word(DEEP),'logo/fathom-light.svg':word('#fff'),'logo/mark-dark.svg':mark(DEEP),'logo/mark-light.svg':mark('#fff'),'logo/app-icon.svg':app,'logo/inline.svg':word('currentColor'),'icon.svg':icon}.items():
    open(R+n,'w').write(v)
