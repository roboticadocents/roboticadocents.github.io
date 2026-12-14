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

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/pdf'
OUT.mkdir(parents=True, exist_ok=True)
WEB = ROOT / '_assets/activitats/kits'
WEB.mkdir(parents=True, exist_ok=True)
ASSETS = ROOT / '_assets/activitats/spike'

activities = json.loads((ROOT / 'sim/spike-activities.json').read_text(encoding='utf-8'))['activities']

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
            'Predicció / proposta',
            'Resultat i entorn (paper / simulador / robot)',
            'Dificultat i canvi provat',
            'Dubte pendent',
        ]
        if self.compact:
            labels[1] = 'Resultat i entorn'
        if self.draw_program:
            c.drawString(0, self.height - 12, 'Dibuixa ací el programa o els blocs que afegeixes')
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
        c.drawString(34, 19, 'Robòtica per a docents · SPIKE Prime')
        c.drawRightString(A4[0] - 34, 19, f'{label} · {doc.page + page_offset}')
        c.restoreState()
    return draw


def document(file, story, label, page_offset=0):
    doc = SimpleDocTemplate(
        str(file), pagesize=A4, rightMargin=34, leftMargin=34,
        topMargin=28, bottomMargin=42, title=label, author='Robòtica per a docents'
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
            para(f'ACTIVITAT {index} · PAPER / SIMULADOR / ROBOT', 'small'),
            para(a['title'], 'title'),
            para(a['objective']),
            para('Nom: ______________________________  Data: ______________', 'small'),
            labelled('En paper.', 'Prediu o completa els blocs abans de comprovar. Les lectures donades són les dades de la prova.'),
            labelled('Al simulador.', 'Obri SPIKE Prime, tria aquesta activitat i l’exercici. Carrega el programa inicial, prova’l i canvia una sola dada.'),
            labelled('Amb el robot.', 'Connecta el Hub SPIKE Prime a l’app SPIKE. ' + a['robot']),
            para('Mesura i justifica els ajustos: els valors del simulador són aproximats. Els muntatges complexos requereixen comprovació física amb la guia.', 'small'),
        ]
        # Ajustem l'alçada màxima del diagrama 1 quan la descripció del robot és llarga.
        story += exercise(a['exercises'][0], 1, maxheight=225 if a['slug'] == 'sp-classificador-colors' else 165)
        story += [
            PageBreak(),
            para(a['title'], 'title'),
            para('Continua amb els mateixos passos: predir, comprovar, explicar i revisar.', 'small'),
        ]
        both_draw = sum(1 for ex in a['exercises'][1:] if ex.get('drawProgram')) >= 2
        any_draw = any(ex.get('drawProgram') for ex in a['exercises'][1:])
        ex_h = 120 if both_draw else (145 if any_draw or a['slug'] == 'sp-classificador-colors' else 170)
        story += exercise(a['exercises'][1], 2, maxheight=ex_h, compact=both_draw)
        story += exercise(a['exercises'][2], 3, maxheight=ex_h, compact=both_draw)
        story += [Spacer(1, 2), para('Tancament: explica una solució, un error revisat i un canvi que provaries en un altre entorn.', 'small')]

        file = OUT / f'{a["slug"]}.pdf'
        document(file, story, f'Fitxa {index}')
        pages = len(PdfReader(file).pages)
        assert pages == 2, f'{file}: ha de tindre dues pàgines (en té {pages})'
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
        if index > 1:
            story.append(PageBreak())
        story += [
            para(f'SOLUCIONARI DOCENT · ACTIVITAT {index}', 'small'),
            para(a['title'], 'title'),
            para('Els blocs mostren una solució possible. Accepteu alternatives que complisquen la consigna i estiguen justificades.', 'small'),
        ]
        sol_h = 185 if a['slug'] == 'sp-classificador-colors' else 132
        for i, ex in enumerate(a['exercises'], 1):
            img = diagram(ex, True, maxheight=sol_h)
            ans = para(ex['answer'])
            story.append(para(f'{i}. {ex["title"]}', 'h'))
            if img.drawWidth <= 190 and img.drawHeight > 125:
                col1 = max(130, img.drawWidth + 14)
                col2 = 527 - col1
                tbl = Table([[img, ans]], colWidths=[col1, col2], hAlign='LEFT')
                tbl.setStyle(TableStyle([
                    ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                    ('LEFTPADDING', (0, 0), (-1, -1), 0),
                    ('RIGHTPADDING', (0, 0), (-1, -1), 0),
                    ('TOPPADDING', (0, 0), (-1, -1), 0),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 2),
                ]))
                story.append(tbl)
            else:
                story += [img, ans]
        story += [
            Spacer(1, 6),
            para('Criteri compartit: 1 punt pel resultat o proposta vàlida i 1 punt per la traça o justificació, en cada exercici. Al robot valoreu els ports, les lectures i els ajustos; no una coincidència física exacta amb el model.', 'small'),
        ]

    key = OUT / 'sp-solucions-tres-entorns.pdf'
    document(key, story, 'Solucionari SPIKE')
    key_pages = len(PdfReader(key).pages)
    assert key_pages == len(activities), f'El solucionari ha de tindre {len(activities)} pàgines (en té {key_pages})'
    shutil.copyfile(key, WEB / key.name)
    print(f'{len(activities)} fitxes de 2 pàgines, recull de {len(activities) * 2} pàgines i solucionari de {len(activities)} pàgines generats.')


if __name__ == '__main__':
    main()
