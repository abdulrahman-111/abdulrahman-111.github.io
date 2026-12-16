"""Run from the repository root with Python fontTools, DejaVu Sans Bold and the site's sharp installation."""
from pathlib import Path
import re
import subprocess
import textwrap
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

font = TTFont('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
glyphs = font.getGlyphSet()
mapping = font.getBestCmap()


def label(value, x, y, size, color, limit=1050):
    chars = [glyphs[mapping[ord(char)]] for char in value]
    scale = min(size / font['head'].unitsPerEm, limit / sum(g.width for g in chars))
    paths = []
    offset = 0
    for glyph in chars:
        pen = SVGPathPen(glyphs)
        glyph.draw(pen)
        paths.append(f'<path transform="translate({offset})" d="{pen.getCommands()}"/>')
        offset += glyph.width
    return f'<g transform="translate({x} {y}) scale({scale} {-scale})" fill="{color}">' + ''.join(paths) + '</g>'


def card(slug, area, title, detail):
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">',
           '<rect width="1200" height="630" fill="#0a192f"/>',
           '<path d="M0 495H1200V630H0Z" fill="#112240"/>',
           label(area.upper(), 70, 100, 28, '#64ffda'),
           label(detail, 70, 578, 34, '#ccd6f6')]
    lines = ['Abdelrahman','Gomaa Hassaan'] if slug == 'social-card' else textwrap.wrap(title, 19, break_long_words=False, break_on_hyphens=False)
    for index, line in enumerate(lines):
        svg.append(label(line, 65, 323 + (index - (len(lines)-1)/2)*102, 88, '#ccd6f6', 842))
    for index, color in enumerate(['#8892b0', '#ccd6f6', '#64ffda']):
        y = 358 - 66*index
        svg.append(f'<path d="M930 {y}l92 -49 92 49 -92 49Z" fill="#112240" stroke="{color}" stroke-width="4"/>')
    svg.append('</svg>')
    source = ''.join(svg)
    if slug == 'social-card':
        Path('public/social-card.svg').write_text(source+'\n')
    subprocess.run(['node','-e',"""const sharp=require('sharp');
        sharp(require('fs').readFileSync(0)).webp({lossless:true}).toFile(process.argv[1]).catch(e=>{console.error(e);process.exit(1)})""",
        f'public/{slug}.webp'], input=source.encode(), check=True)


name = 'Abdelrahman Gomaa Hassaan'
card('social-card', 'Engineering portfolio', name, 'DevOps Engineer & AI Researcher')
Path('public/social').mkdir(exist_ok=True)
for path in sorted(Path('src/content/projects').glob('*.mdx')):
    frontmatter = path.read_text().split('---')[1]
    title, domain = [re.search('^'+key+': (.+)$',frontmatter,re.M)[1] for key in ('title','domain')]
    card('social/'+path.stem,domain,title,name)
