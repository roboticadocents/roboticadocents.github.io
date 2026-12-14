#!/usr/bin/env python3
"""Quadern SPIKE: guia i activitats dels cinc projectes del simulador."""
from pathlib import Path
import json
import importlib.util
from io import BytesIO
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether, PageBreak
from reportlab.lib.styles import ParagraphStyle
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
FONTS = ROOT / '_assets/sessions/marp/fonts'
for name, filename in [('Jakarta', 'PlusJakartaSans.ttf'), ('JakartaBold', 'PlusJakartaSans-Bold.ttf'), ('Sora', 'Sora-Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(FONTS / filename)))
W,H = A4
BASE='https://roboticadocents.github.io'
activities=json.loads((ROOT/'sim/spike-activities.json').read_text(encoding='utf-8'))['activities']
projects=[
    ('centrifuge','Entrenament d’astronautes','Motor D. En el simulador, mou la càpsula entre l’extrem i el centre.','entrenament-astronautes'),
    ('airlock','Comporta espacial','Motors A i F; força B, color C i distància D.','comporta-espacial'),
    ('wheel','Sínia de sis cabines','Motor F i sensor de distància D.','sinia'),
    ('cart','Base motriu','Motors C i D i sensor de distància F.','carreto'),
    ('sorter','El guardià del magatzem','Motor E, sensor de color A i sensor de força B.','classificador'),
]

def selected(key):
    return [(a,i,ex) for a in activities for i,ex in enumerate(a['exercises'],1) if ex.get('project') == key]
assert [len(selected(key)) for key,*_ in projects] == [3,3,1,2,3]

# Comparteix els programes i el tractament per a impressió amb les fitxes SPIKE.
spec=importlib.util.spec_from_file_location('spike_pdf_assets', ROOT/'_scripts/generate-spike-pdfs.py')
assets=importlib.util.module_from_spec(spec)
spec.loader.exec_module(assets)

def ex_by_id(ex_id):
    return next(ex for activity in activities for ex in activity['exercises'] if ex['id']==ex_id)

out=ROOT/'output/pdf/sessio-3-handout-spike-bn.pdf'
cover_buffer=BytesIO()
c=canvas.Canvas(cover_buffer,pagesize=A4)
c.setTitle('SPIKE Prime · Guia i activitats dels projectes')

def text(s,y,font='Jakarta',size=10,leading=14,x=36,width=W-72):
    c.setFont(font,size)
    for line in simpleSplit(s,font,size,width):
        c.drawString(x,y,line)
        y-=leading
    return y

def heading(s,y):
    y=text(s,y,'Sora',11,16)
    c.setLineWidth(.5)
    c.line(36,y+10,W-36,y+10)
    return y-5

def link(s,url,y):
    c.setFont('Jakarta',9)
    c.drawString(36,y,s)
    c.linkURL(url,(36,y-2,36+pdfmetrics.stringWidth(s,'Jakarta',9),y+11),relative=0)
    c.line(36,y-2,36+pdfmetrics.stringWidth(s,'Jakarta',9),y-2)
    return y-17

def lines(y,n=2):
    c.setStrokeGray(.58)
    for _ in range(n):
        c.line(36,y,W-36,y)
        y-=19
    c.setStrokeGray(0)
    return y

def footer(page):
    c.setFont('Jakarta',8)
    c.drawString(36,20,'Robòtica per a docents · SPIKE Prime · Itinerari 4')
    c.drawRightString(W-36,20,str(page))

def example(ex_id,y,maxheight=120):
    image=assets.diagram(ex_by_id(ex_id),maxheight=maxheight,monochrome=True)
    image.drawOn(c,36,y-image.drawHeight)
    return y-image.drawHeight-20

style_body=ParagraphStyle('fitxa-body',fontName='Jakarta',fontSize=9.8,leading=13.2,spaceAfter=4)
style_heading=ParagraphStyle('fitxa-heading',fontName='Sora',fontSize=11,leading=15,spaceBefore=5,spaceAfter=4)
style_title=ParagraphStyle('fitxa-title',fontName='Sora',fontSize=16,leading=21,spaceBefore=8,spaceAfter=5)
style_small=ParagraphStyle('fitxa-small',fontName='Jakarta',fontSize=8.5,leading=11,spaceAfter=4)

def p(value,style=style_body):
    return Paragraph(escape(value),style)

def activity_page_footer(cnv,doc):
    cnv.saveState()
    cnv.setFont('Jakarta',8)
    cnv.drawString(36,20,'Robòtica per a docents · SPIKE Prime · Itinerari 4')
    cnv.drawRightString(W-36,20,str(doc.page+2))
    cnv.restoreState()

story=[]
goals={
 'centrifuge':('Relacionar velocitat, temps i radi del moviment.', 'Observa la velocitat del motor D i les rotacions de cada fase.'),
 'airlock':('Automatitzar una obertura a partir de lectures.', 'Observa la condició del sensor, els motors A + F i l’espera abans de tancar.'),
 'wheel':('Modificar la velocitat en detectar un objecte.', 'Observa la comparació de distància D i les velocitats de cada branca.'),
 'cart':('Aturar i invertir el moviment segons la distància.', 'Observa els motors C i D, l’espera del sensor F i els blocs d’aturada.'),
 'sorter':('Respondre a colors i registrar peces.', 'Observa les condicions del sensor A, les barres i les posicions del motor E.'),
}
first_steps={
 'centrifuge':'Abans: observa el motor D a baixa velocitat i identifica quan s’atura.',
 'airlock':'Abans: identifica els motors A i F i prova la lectura del sensor de força B.',
 'wheel':'Abans: observa la velocitat amb l’objecte lluny i després acosta’l al sensor D.',
 'cart':'Abans: identifica els motors C i D i observa la lectura del sensor F.',
 'sorter':'Abans: mostra una peça verda i una roja al sensor A i observa la resposta.',
}
for key,title,ports,guide in projects:
    matches=selected(key)
    activity=matches[0][0]
    url=BASE+'/sim/muntatges-spike/#'+guide
    intro=[p(title,style_title),p(ports,style_body),
           p('Objectiu: '+goals[key][0]+' Fixa’t: '+goals[key][1]+' '+first_steps[key],style_body),
           Paragraph('Al simulador, carrega l’exemple per a la prova inicial; després tria «'+escape(activity['title'])+'». '
                     '<link href="'+url+'"><u>Guia del muntatge</u></link>.',style_small)]
    for pos,(a,i,ex) in enumerate(matches):
        diagram=assets.diagram(ex,maxheight=400 if ex['id']=='sp-classificador-colors-1' else 210,monochrome=True)
        url=BASE+f'/sim/?robot=spike&amp;activity={a["slug"]}&amp;exercise={i}'
        exercise=[p(f'{i} · {ex["title"]}',style_heading),p(ex['prompt']),diagram,Spacer(1,3),
                  Paragraph('<link href="'+url+'"><u>Obri l’exercici al simulador</u></link>',style_small),
                  assets.Response(False,compact=True),Spacer(1,7)]
        story.append(KeepTogether((intro if pos==0 else [])+exercise))

activities_buffer=BytesIO()
SimpleDocTemplate(activities_buffer,pagesize=A4,leftMargin=34,rightMargin=34,topMargin=28,bottomMargin=42,title='SPIKE Prime · Activitats').build(story,onFirstPage=activity_page_footer,onLaterPages=activity_page_footer)
pages=PdfReader(BytesIO(activities_buffer.getvalue())).pages
page_index={}
for key,title,_,_ in projects:
    found=[i+3 for i,page in enumerate(pages) if title in page.extract_text()]
    if not found:
        raise ValueError(f'No es troba el projecte {title} al quadern')
    page_index[key]=found[0]

y=H-38
y=text('SPIKE Prime · Guia i activitats',y,'Sora',18,24)
y=text('Nom __________________________________________    Data __________________',y)-10
y=heading('Coneixem el kit',y)
y=text('El hub executa programes; té ports, botons, matriu i llum. Els motors fan girar un eix; els sensors aporten lectures de distància, color o pressió. Les peces sostenen el mecanisme i transmeten moviment.',y)-7
y=text('Amb Tale-Bot i Coding Set ordenàvem passos; amb Codey Rocky programàvem un robot mòbil. Amb SPIKE construïm mecanismes i decidim quins motors i sensors connectem.',y)-8
y=heading('Primera connexió i prova del hub',y)
y=text('1. Encén el hub amb el botó central. Obri l’app LEGO Education SPIKE i crea un projecte de blocs de paraules.',y)-3
y=text('2. Amb un cable USB de dades compatible, connecta el hub al dispositiu. En l’app, obri la icona del hub i seguix les indicacions de connexió i actualització si apareixen.',y)-3
y=text('3. Encaixa l’inici amb una ordre de llum o matriu. Executa el programa i comprova que el hub respon. Canvia el senyal i torna a executar-lo.',y)-6
y=text('Exemple: el bloc superior inicia la seqüència; els blocs següents s’executen en ordre.',y)-3
y=example('sp-llums-so-i-botons-1',y,125)
y=text('Si uses Bluetooth, activa’l al dispositiu i al hub i tria el hub en l’app. La connexió disponible depén del dispositiu i de la versió de l’app.',y)-4
y=link('Suport oficial LEGO Education · connexió i posada en marxa', 'https://education.lego.com/en-us/product-resources/spike-prime/troubleshooting/bluetooth-connectivity/',y)
assert y>35,y
footer(1)
c.showPage()

y=H-38
y=text('Motors, sensors i decisions',y,'Sora',16,22)
y=heading('Controla el motor',y)
y=text('Connecta el motor al port A i selecciona A als blocs. Subjecta’l i marca l’eix. Una volta són 360° i un quart de volta 90°. El sentit indica cap a on gira i la velocitat indica com de ràpid.',y)-5
y=text('En aquest programa el motor gira 90° i després 180° en el mateix sentit. Prediu la posició final i comprova-la.',y)-3
y=example('sp-angles-i-sentits-1',y,135)
y=heading('Fes que una lectura determine la resposta',y)
y=text('Connecta el sensor de distància a D. «Més prop de 30 cm?» és una condició: a 20 cm és certa; a 30 cm és falsa. «Espera fins que» espera la lectura; un «si» comprova la condició en arribar-hi.',y)-5
y=text('En paper prediu amb els blocs. Al simulador carrega l’activitat i l’exercici indicats. Amb el kit, reconstrueix els blocs en l’app i mesura les lectures: els JSON del simulador no són fitxers de l’app SPIKE.',y)-5
y=heading('Practica al banc de proves',y)
y=text('Al simulador, tria «Banc de proves» i un dels exemples de hub, motor o sensors. Carrega el programa, prediu el resultat, executa’l i canvia un valor abans de passar als projectes.',y)-5
y=heading('Troba la pràctica al quadern',y)
y=text(f"Astronautes: p. {page_index['centrifuge']} · Comporta: p. {page_index['airlock']} · Sínia: p. {page_index['wheel']} · Base motriu: p. {page_index['cart']} · Guardià: p. {page_index['sorter']}",y)-4
y=text('Possible recorregut del taller: prova el hub, gira un motor, comprova una condició amb el sensor i tria un projecte. Continua després amb els altres reptes segons el nivell i el temps.',y)-4
y=text('Els valors del simulador són aproximats. La correspondència física dels muntatges i les guies encara s’ha de comprovar.',y)-4
y=link('Simulador: roboticadocents.github.io/sim/?robot=spike',BASE+'/sim/?robot=spike',y)
y=link('Guies: roboticadocents.github.io/sim/muntatges-spike/',BASE+'/sim/muntatges-spike/',y)
assert y>35,y
footer(2)
c.showPage()
c.save()

writer=PdfWriter()
writer.append(PdfReader(BytesIO(cover_buffer.getvalue())))
writer.append(PdfReader(BytesIO(activities_buffer.getvalue())))
with out.open('wb') as file:
    writer.write(file)

# Solucions breus només dels projectes que formen part del quadern.
keyfile=ROOT/'output/pdf/sessio-3-solucions-spike.pdf'
style=ParagraphStyle('body',fontName='Jakarta',fontSize=9.4,leading=13,spaceAfter=5)
title_style=ParagraphStyle('title',fontName='Sora',fontSize=14,leading=18,spaceBefore=9,spaceAfter=6)
story=[Paragraph('SPIKE Prime · Solucionari dels cinc projectes',title_style),
       Paragraph('Les respostes corresponen als exercicis del quadern. Accepteu altres solucions justificades. Les dades del simulador són aproximacions.',style)]
for key,title,_,_ in projects:
    story.append(Paragraph(escape(title),title_style))
    for a,i,ex in selected(key):
        story.append(KeepTogether([Paragraph('<b>'+escape(str(i)+' · '+ex['title'])+'</b>',style),Paragraph(escape(ex['answer']),style)]))
    story.append(Spacer(1,3))
SimpleDocTemplate(str(keyfile),pagesize=A4,leftMargin=36,rightMargin=36,topMargin=35,bottomMargin=35,title='SPIKE Prime · Solucionari').build(story)
print(f'{out}\n{keyfile}')
