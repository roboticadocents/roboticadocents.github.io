#!/usr/bin/env python3
"""Fitxes imprimibles i solucionari docent de SPIKE Prime amb blocs natius.
Font única: sim/spike-activities.json.
Dependències: reportlab, pypdf, PIL, inkscape (o cairosvg).
Renderitzeu abans els SVG amb: node _scripts/render-spike-activity-blocks.js
"""
from pathlib import Path
from io import BytesIO
from html import escape
import json, os, re, shutil, subprocess, tempfile
from xml.etree import ElementTree as ET
from PIL import Image as PillowImage, ImageOps
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Image, Flowable, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from pypdf import PdfReader, PdfWriter

try:
    import cairosvg
except ImportError:
    cairosvg = None

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'output/pdf'
OUT.mkdir(parents=True, exist_ok=True)
WEB = ROOT / '_assets/activitats/kits'
WEB.mkdir(parents=True, exist_ok=True)
ASSETS = ROOT / '_assets/activitats/spike'

activities = json.loads((ROOT / '_scripts/imprimibles-es/spike-activities.json').read_text(encoding='utf-8'))['activities']

fonts = ROOT / '_assets/sessions/marp/fonts'
for name, file in [('Jakarta', 'PlusJakartaSans.ttf'), ('JakartaBold', 'PlusJakartaSans-Bold.ttf'), ('Sora', 'Sora-Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(fonts / file)))
pdfmetrics.registerFontFamily('Jakarta', normal='Jakarta', bold='JakartaBold')

styles = {
    'title': ParagraphStyle('title', fontName='Sora', fontSize=19, leading=24, textColor=HexColor('#111111'), spaceAfter=8),
    'h': ParagraphStyle('h', fontName='Sora', fontSize=11, leading=15, textColor=HexColor('#111111'), spaceBefore=8, spaceAfter=4),
    'body': ParagraphStyle('body', fontName='Jakarta', fontSize=9.3, leading=13.5, spaceAfter=5, textColor=HexColor('#111111')),
    'small': ParagraphStyle('small', fontName='Jakarta', fontSize=8, leading=11, spaceAfter=4, textColor=HexColor('#444444')),
}


def para(value, style='body'):
    return Paragraph(escape(value), styles[style])


def labelled(label, value):
    return Paragraph('<b>' + escape(label) + '</b> ' + escape(value), styles['body'])


class Response(Flowable):
    def __init__(self, draw_program=False, width=527, compact=False):
        super().__init__()
        self.width = width
        self.draw_program = draw_program
        self.compact = compact
        self.pitch = 18 if compact else 21
        self.columns = 2 if compact and width >= 500 else 1
        self.height = 28 + (4 // self.columns - 1) * self.pitch + (92 if draw_program else 0)

    def draw(self):
        c = self.canv
        c.setStrokeColor(HexColor('#b0b0b0'))
        c.setFillColor(HexColor('#444444'))
        c.setFont('Jakarta', 8)
        labels = [
            'Predicción / propuesta',
            'Resultado y entorno (papel / simulador / robot)',
            'Dificultad y cambio probado',
            'Duda pendiente',
        ]
        if self.compact:
            labels[1] = 'Resultado y entorno'
        if self.draw_program:
            c.drawString(0, self.height - 12, 'Dibuja aquí el programa o los bloques que añades')
            c.rect(0, self.height - 92 if self.compact else 102, self.width, 74 if self.compact else 63)
        for i, label in enumerate(labels):
            row, column = divmod(i, self.columns)
            y = 18 + (4 // self.columns - 1 - row) * self.pitch
            start = column * self.width / self.columns
            end = (column + 1) * self.width / self.columns - (12 if column + 1 < self.columns else 0)
            c.drawString(start, y, label)
            line_y = y - (10 if self.compact else 12)
            c.line(start, line_y, end, line_y)


def print_blocks(raw):
    """Converteix els blocs Scratch 3 de SPIKE a contorns grisos de baixa tinta."""
    root = ET.fromstring(raw)
    ns = '{http://www.w3.org/2000/svg}'
    for el in root.iter():
        if el.get('id') in ('sb3-dropdownArrow', 'sb3-loopArrow'):
            for shape in el.iter():
                if shape.tag == ns + 'path':
                    shape.set('fill', '#111111')
        classes = el.get('class', '').split()
        if el.tag == ns + 'path' and 'sb3-' in classes:
            el.set('fill', '#f2f2f2')
            el.set('stroke', '#555555')
            el.set('stroke-width', '1.3')
        elif el.tag == ns + 'rect' and 'sb3-input-dropdown' in classes:
            el.set('fill', '#ffffff')
            el.set('stroke', '#555555')
        elif el.tag == ns + 'polygon' and 'sb3-dropdown-arrow' in classes:
            el.set('fill', '#111111')
        elif el.tag == ns + 'text' and 'sb3-label' in classes:
            style = el.get('style', '')
            style = re.sub(r'fill\s*:[^;]*;?', '', style)
            el.set('style', style.rstrip(';') + ';fill:#111111')
    return ET.tostring(root)


def svg_to_png(svg_bytes, dpi=180):
    if cairosvg is not None:
        return cairosvg.svg2png(bytestring=svg_bytes, scale=2)
    with tempfile.TemporaryDirectory() as tmp:
        svg_path = Path(tmp) / 'block.svg'
        png_path = Path(tmp) / 'block.png'
        svg_path.write_bytes(svg_bytes)
        env = os.environ.copy()
        env['XDG_CONFIG_HOME'] = tmp
        subprocess.run(
            ['inkscape', '--export-type=png', f'--export-dpi={dpi}', f'--export-filename={png_path}', str(svg_path)],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env=env
        )
        return png_path.read_bytes()


def diagram(ex, solution=False, maxheight=175, monochrome=False):
    file = ASSETS / f"{ex['id']}-{'solucio' if solution else 'inici'}.svg"
    raw = file.read_bytes()
    view = re.search(rb'viewBox="([^"]+)"', raw).group(1).split()
    w, h = float(view[2]), float(view[3])
    scale = min(0.75, 527 / w, maxheight / h)
    png = svg_to_png(print_blocks(raw) if monochrome else raw)
    if monochrome:
        grayscale = BytesIO()
        ImageOps.grayscale(PillowImage.open(BytesIO(png))).save(grayscale, format='PNG')
        png = grayscale.getvalue()
    image = Image(BytesIO(png), width=w * scale, height=h * scale)
    image.hAlign = 'LEFT'
    return image


def footer(label, page_offset=0):
    def draw(c, doc):
        c.saveState()
        c.setStrokeColor(HexColor('#b0b0b0'))
        c.line(34, 31, A4[0] - 34, 31)
        c.setFont('Jakarta', 8)
        c.setFillColor(HexColor('#444444'))
        c.drawString(34, 19, 'Robótica para docentes · SPIKE Prime')
        c.drawRightString(A4[0] - 34, 19, f'{label} · {doc.page + page_offset}')
        c.restoreState()
    return draw


def document(file, story, label, page_offset=0):
    doc = SimpleDocTemplate(
        str(file), pagesize=A4, rightMargin=34, leftMargin=34,
        topMargin=28, bottomMargin=42, title=label, author='Robótica para docentes'
    )
    doc.build(story, onFirstPage=footer(label, page_offset), onLaterPages=footer(label, page_offset))


def exercise(ex, i, maxheight=175, compact=False):
    return [
        para(f'{i}. {ex["title"]}', 'h'),
        para(ex['prompt']),
        diagram(ex, maxheight=maxheight, monochrome=True),
        Spacer(1, 5),
        Response(ex.get('drawProgram', False), compact=compact),
    ]


def main():
    files = []
    for index, a in enumerate(activities, 1):
        story = [
            para(f'ACTIVIDAD {index} · PAPEL / SIMULADOR / ROBOT', 'small'),
            para(a['title'], 'title'),
            para(a['objective']),
            para('Nombre: ____________________________  Fecha: ____________', 'small'),
            labelled('En papel.', 'Predice o completa los bloques antes de comprobar. Las lecturas indicadas son los datos de la prueba.'),
            labelled('En el simulador.', 'Abre SPIKE Prime y elige esta actividad y el ejercicio. Carga el programa inicial, pruébalo y cambia un solo dato.'),
            labelled('Con el robot.', 'Conecta el hub SPIKE Prime a la aplicación SPIKE. ' + a['robot']),
            para('Mide y justifica los ajustes: los valores del simulador son aproximados. Los montajes complejos requieren comprobación física con la guía.', 'small'),
        ]
        # Una pàgina per repte evita reduir excessivament els diagrames llargs.
        for number, ex in enumerate(a['exercises'], 1):
            story += [PageBreak(), para(a['title'], 'title')]
            story += exercise(ex, number, maxheight=430, compact=True)

        file = OUT / f'{a["slug"]}.pdf'
        document(file, story, f'Ficha {index}')
        pages = len(PdfReader(file).pages)
        assert pages >= 4, f'{file}: falten pàgines (en té {pages})'
        files.append(file)
        shutil.copyfile(file, WEB / file.name)

    writer = PdfWriter()
    for file in files:
        writer.append(file)
    combined = OUT / 'sp-fitxes-tres-entorns.pdf'
    with combined.open('wb') as f:
        writer.write(f)
    shutil.copyfile(combined, WEB / combined.name)

    story = []
    for index, a in enumerate(activities, 1):
        for i, ex in enumerate(a['exercises'], 1):
            if story:
                story.append(PageBreak())
            story += [
                para(f'SOLUCIONARIO DOCENTE · ACTIVIDAD {index}', 'small'),
                para(a['title'], 'title'),
                para(f'{i}. {ex["title"]}', 'h'),
                diagram(ex, True, maxheight=430),
                Spacer(1, 6),
                para(ex['answer']),
            ]

    key = OUT / 'sp-solucions-tres-entorns.pdf'
    document(key, story, 'Solucionario SPIKE')
    key_pages = len(PdfReader(key).pages)
    assert key_pages >= sum(len(a['exercises']) for a in activities), 'Falten pàgines al solucionari'
    shutil.copyfile(key, WEB / key.name)
    print(f'{len(activities)} fichas y solucionario generados; páginas verificadas en los PDF.')


if __name__ == '__main__':
    main()
