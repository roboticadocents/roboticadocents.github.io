---
title: "El guardià del magatzem de peces"
description: "Combinar el sensor de color, el sensor de força, el gir d’un motor i un gràfic de barres per portar l’inventari automatitzat d’un magatzem. Adaptació del recurs «El guardián del almacén de piezas» d’Escola 4.0 (Generalitat Valenciana, CC BY-SA 4.0). Una activitat en paper, al simulador i amb SPIKE Prime."
robot: spike
topic: "Descomposició"
cycle_label: "Tercer cicle"
duration: "45 min"
order: 7
---

<!-- Generat per _scripts/generate-spike-activities.js des de sim/spike-activities.json. -->

## 🎯 Què aprendrem?

Combinar el sensor de color, el sensor de força, el gir d’un motor i un gràfic de barres per portar l’inventari automatitzat d’un magatzem. Adaptació del recurs «El guardián del almacén de piezas» d’Escola 4.0 (Generalitat Valenciana, CC BY-SA 4.0).

És **una mateixa activitat amb tres entorns**, amb tres exercicis compartits. Es pot començar en qualsevol entorn; no és obligatori repetir-los tots. La resposta s’ha de justificar amb una predicció, una traça o una observació.

## 🧰 Materials i preparació

- [Fitxa de l’alumnat (PDF, 2 pàgines A4)](_assets/activitats/kits/sp-classificador-colors.pdf).
- [Recull de les 8 activitats (PDF, 16 pàgines A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionari separat del professorat (PDF, 8 pàgines A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Paper:** llapis, goma i fitxa. No cal robot ni dispositiu; les lectures donades són dades de la prova.
- **Simulador:** navegador amb el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=sp-classificador-colors&exercise=1). Cada enllaç carrega les peces inicials i l’escenari de l’exercici.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub carregat, app SPIKE i connexió USB o Bluetooth. Muntatges associats: [El guardià del magatzem de peces](../../sim/muntatges-spike/index.html#classificador).

### Preparació amb el robot

Si cal, segueix [Primeres passes amb SPIKE Prime](../../tutorial/sp-primeres-passes/index.html). Connecta el hub, comprova els ports abans d’executar i mantén accessible el botó central del hub per aturar el programa.

Munteu el guardià del magatzem amb el motor a la base (port E), el sensor de color al cap (port A) i el sensor de força davant (port B) (recurs adaptat d’Escola 4.0, Generalitat Valenciana, CC BY-SA 4.0).

Els valors del paper i del simulador són casos controlats. Al robot físic, mesureu els angles i distàncies reals (superfície, bateria i fricció influeixen en el moviment) i justifiqueu cada ajust.

## 👣 Desenvolupament pas a pas

### 1. Reconeix i compta peces (verd i roig)

Presenta una peça roja al sensor A: observa com augmenta la barra roja del gràfic, mostra la fletxa dreta i gira el motor E cap al contenidor dret (270°) abans de tornar a 0°.

![Programa inicial de l’exercici 1; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-classificador-colors-1-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-classificador-colors&exercise=1) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-classificador-colors-1.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria muntatge **El guardià del magatzem de peces**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

### 2. Buida l’inventari amb el botó B

El programa compta primer dues peces verdes i una roja. Canvia la condició perquè, si es prem el sensor de força B, s’esborre el gràfic de barres i s’encenga la llum blava.

![Programa inicial de l’exercici 2; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-classificador-colors-2-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-classificador-colors&exercise=2) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-classificador-colors-2.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria muntatge **El guardià del magatzem de peces**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

### 3. Amplia el magatzem amb peces blaves

Amplia el «si no» perquè una peça blava al sensor A sume 1 a la barra blava, encenga el hub en blau i gire el motor E fins a 180° abans de tornar a 0°.

![Programa inicial de l’exercici 3; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-classificador-colors-3-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-classificador-colors&exercise=3) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-classificador-colors-3.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria muntatge **El guardià del magatzem de peces**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

## ✅ Evidències d’aprenentatge

- Prediu o proposa una solució abans de provar-la.
- Explica quina peça, lectura o condició determina el resultat.
- Compara el que esperava amb el que observa i justifica un canvi.

### Registre compartit

Per a cada exercici: **entorn, predicció, resultat, dificultat, canvi provat i dubte pendent**. Al robot afegiu els ports i les lectures mesurades. El criteri és el mateix als tres entorns; la traça en paper, el programa i l’observació són evidències alternatives.

## ♿ Variants i inclusió

Es pot respondre oralment, assenyalant o dibuixant les peces. En parella, alterneu qui prediu i qui comprova. Per donar suport, resolgueu una comparació o un moviment aïllat abans de provar tota la seqüència. Per ampliar, canvieu un llindar o un port i expliqueu què cal ajustar.

## 🔗 Transferència i referents

Connexió amb la situació d’aprenentatge [Sensors i logística en maqueta](../../situacio/sp-sensors-logistica/index.html). Les fitxes són pràctica de blocs i raonament; es poden incorporar a aquesta situació quan tinga sentit.

Els blocs corresponen als blocs de paraules de l’app LEGO Education SPIKE. [Recursos oficials de SPIKE Prime](https://education.lego.com/en-us/product-resources/spike-prime/downloads/technical-specifications/).
