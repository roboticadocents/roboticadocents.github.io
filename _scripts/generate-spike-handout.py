#!/usr/bin/env python3
"""Genera la guia i la fitxa A4 de SPIKE Prime. Requereix reportlab."""
from pathlib import Path

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate, Spacer
from xml.sax.saxutils import escape

root = Path(__file__).resolve().parents[1]
fonts = root / '_assets/sessions/marp/fonts'
for name, file in [('Sora', 'Sora-Bold.ttf'), ('Jakarta', 'PlusJakartaSans.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(fonts / file)))

title = ParagraphStyle('Títol', fontName='Sora', fontSize=24, leading=30, spaceAfter=10)
heading = ParagraphStyle('Apartat', fontName='Sora', fontSize=12, leading=16, spaceBefore=12, spaceAfter=4)
body = ParagraphStyle('Cos', fontName='Jakarta', fontSize=11, leading=16, spaceAfter=7)


def p(text, style=body):
    return Paragraph(escape(text), style)


story = [
    p('SPIKE Prime · Barrera automàtica', title),
    p('Una barrera de taula amb hub fix. El motor angular mou el braç i el sensor mesura la distància a un objecte. Els valors del simulador són aproximats; comprova el muntatge i les connexions amb el material físic.'),
    p('Preparem el muntatge', heading),
    p('Connecta el motor angular al port A i el sensor de distància al D. Fixa el hub i el suport sobre una base ampla. Orienta el sensor cap a l’objecte i deixa lliure el recorregut del braç.'),
    p('Pren la posició horitzontal com a referència de barrera tancada. Prova un moviment curt i lent. Anota els angles del motor amb el braç horitzontal i vertical i comprova el sentit de gir.'),
    p('Prepara el banc de proves', heading),
    p('Obri el simulador de SPIKE Prime i selecciona «Banc de proves» al menú de muntatge. Si hi ha blocs a l’editor, pots desar-los amb «Descarrega el projecte» abans de prémer «Programa nou».'),
    p('Selecciona el port A a la lectura del motor i comprova que el visor indica «Distància D». Enganxa els blocs davall de «quan s’inicia el programa». «Executa» torna el rotor a 0° i engega la seqüència.'),
    p('Munta el programa amb blocs', heading),
    p('A «Motors», fixa la velocitat del motor A al 35 % i usa «ves pel camí més curt a la posició» per indicar l’angle. Observa el valor a la lectura del motor. El rotor a 0° representa la barrera tancada i a 90°, oberta.'),
    p('A «Control», usa «espera» per fer una pausa i «espera fins que» per esperar una lectura. Per a la lectura, encaixa el bloc de «Sensors» que diu «D · està més prop de … cm?» i ajusta la comparació i el llindar.'),
    p('Marca «Objecte» i ajusta el control de distància. Si desmarques la casella, el visor indica «Sense objecte» i el simulador usa 200 cm per a les comparacions.'),
    p('Al robot físic, refés el programa en l’app SPIKE amb els angles que has mesurat. Mesura les distàncies des de la cara del sensor i comprova què indica l’app quan retires la capsa.'),
    Paragraph('<link href="https://roboticadocents.github.io/sim/?robot=spike"><u>Simulador</u></link> · <link href="https://roboticadocents.github.io/sim/muntatge-barrera/#barrera"><u>Guia de muntatge</u></link>', body),
    PageBreak(),
    p('Fitxa · Tres proves amb la barrera', title),
    p('Nom ___________________________________ Data __________________'),
    p('Prediu el resultat en paper i comprova’l al banc de proves o amb el robot. Per a cada prova al banc, prem «Programa nou» i fixa la velocitat del motor A al 35 %.'),
]

for title_text, prompt in [
    ('1. Obrir i tornar', 'Mou A a 90°, espera 1 s i torna A a 0°. Prediu l’angle final. Canvia només l’angle d’obertura a 45° i comprova què canvia durant el recorregut i al final.'),
    ('2. Esperar una lectura', 'Espera fins que D estiga més prop de 30 cm i mou A a 90°. Executa sense objecte i després prova 40, 30 i 20 cm en aquest ordre. En quin moment arriba el rotor a 90°?'),
    ('3. Triar quan tancar', 'Espera fins que D estiga més prop de 30 cm i mou A a 90°. Espera fins que D estiga més lluny de 40 cm i torna A a 0°. Situa l’objecte a 20 cm i espera que el rotor arribe a 90° abans de provar 35, 40 i 60 cm. Torna a executar a 20 cm i retira l’objecte quan el rotor arribe a 90°. Per a què servixen els dos llindars?'),
]:
    story.extend([p(title_text, heading), p(prompt), p('Predicció __________________________________________________________'),
                  p('Resultat i canvi provat ________________________________________________')])

story.extend([Spacer(1, 7), p('Aplicació a l’aula', heading),
              p('On seria útil una barrera així? Proposa dos casos per comprovar que respon com esperes.'),
              p('___________________________________________________________________'),
              p('___________________________________________________________________')])


def page_number(canvas, doc):
    canvas.setFont('Jakarta', 8)
    canvas.drawRightString(A4[0] - 36, 22, f'SPIKE Prime · {doc.page}')


pdf = root / 'output/pdf/spike-prime-barrera-handout-bn.pdf'
SimpleDocTemplate(str(pdf), pagesize=A4, title='SPIKE Prime · Guia i fitxa de la barrera',
                  leftMargin=36, rightMargin=36, topMargin=32, bottomMargin=34).build(
                      story, onFirstPage=page_number, onLaterPages=page_number)
