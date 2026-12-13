---
title: "Cap a on gira el motor?"
description: "Predir la posició final d’un motor angular i distingir el sentit horari, el camí més curt i la velocitat. Una activitat en paper, al simulador i amb SPIKE Prime."
robot: spike
topic: "Algorismes"
cycle_label: "Segon cicle"
duration: "35–45 min"
order: 1
---

<!-- Generat per _scripts/generate-spike-activities.js des de sim/spike-activities.json. -->

## 🎯 Què aprendrem?

Predir la posició final d’un motor angular i distingir el sentit horari, el camí més curt i la velocitat.

És **una mateixa activitat amb tres entorns**, amb tres exercicis compartits. Es pot començar en qualsevol entorn; no és obligatori repetir-los tots. La resposta s’ha de justificar amb una predicció, una traça o una observació.

## 🧰 Materials i preparació

- [Fitxa de l’alumnat (PDF, 2 pàgines A4)](_assets/activitats/kits/sp-angles-i-sentits.pdf).
- [Recull de les 8 activitats (PDF, 16 pàgines A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionari separat del professorat (PDF, 8 pàgines A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Paper:** llapis, goma i fitxa. No cal robot ni dispositiu; les lectures donades són dades de la prova.
- **Simulador:** navegador amb el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=sp-angles-i-sentits&exercise=1). Cada enllaç carrega les peces inicials i l’escenari de l’exercici.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub carregat, app SPIKE i connexió USB o Bluetooth.

### Preparació amb el robot

Si cal, segueix [Primeres passes amb SPIKE Prime](../../tutorial/sp-primeres-passes/index.html). Connecta el hub, comprova els ports abans d’executar i mantén accessible el botó central del hub per aturar el programa.

Connecteu un motor angular al port A i recolzeu-lo estable sobre la taula amb una marca visible a l’eix (o una biga curta). Executeu cada prova a velocitat moderada i compareu el gir real amb la predicció.

Els valors del paper i del simulador són casos controlats. Al robot físic, mesureu els angles i distàncies reals (superfície, bateria i fricció influeixen en el moviment) i justifiqueu cada ajust.

## 👣 Desenvolupament pas a pas

### 1. Quarts de volta seguits

El motor ix de 0°. A quin angle s’atura després de girar 90° i després 180° en sentit horari?

![Programa inicial de l’exercici 1; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-angles-i-sentits-1-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-angles-i-sentits&exercise=1) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-angles-i-sentits-1.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria el **Banc de proves**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

### 2. El camí més curt cap a 270°

El programa gira en sentit horari des de 0° fins a 270°. Canvia només el sentit perquè hi arribe pel camí més curt.

![Programa inicial de l’exercici 2; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-angles-i-sentits-2-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-angles-i-sentits&exercise=2) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-angles-i-sentits-2.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria el **Banc de proves**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

### 3. Velocitat no és angle

Canvia la velocitat de 30% a 60% mantenint el gir de 180°. Canvia l’angle final o només la durada?

![Programa inicial de l’exercici 3; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-angles-i-sentits-3-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-angles-i-sentits&exercise=3) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-angles-i-sentits-3.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria el **Banc de proves**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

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

Connexió amb la situació d’aprenentatge [Una benvinguda amb moviment](../../situacio/sp-benvinguda/index.html). Les fitxes són pràctica de blocs i raonament; es poden incorporar a aquesta situació quan tinga sentit.

Els blocs corresponen als blocs de paraules de l’app LEGO Education SPIKE. [Recursos oficials de SPIKE Prime](https://education.lego.com/en-us/product-resources/spike-prime/downloads/technical-specifications/).
