---
title: "Programa una comporta espacial automatitzada"
description: "Combinar els sensors de força, distància i color amb senyals lluminoses i sonores per automatitzar el pas segur d’una comporta. Adaptació del recurs «Compuertas espaciales» d’Escola 4.0 (Generalitat Valenciana, CC BY-SA 4.0). Una activitat en paper, al simulador i amb SPIKE Prime."
robot: spike
topic: "Algorismes"
cycle_label: "Tercer cicle"
duration: "45–50 min"
order: 8
---

<!-- Generat per _scripts/generate-spike-activities.js des de sim/spike-activities.json. -->

## 🎯 Què aprendrem?

Combinar els sensors de força, distància i color amb senyals lluminoses i sonores per automatitzar el pas segur d’una comporta. Adaptació del recurs «Compuertas espaciales» d’Escola 4.0 (Generalitat Valenciana, CC BY-SA 4.0).

És **una mateixa activitat amb tres entorns**, amb tres exercicis compartits. Es pot començar en qualsevol entorn; no és obligatori repetir-los tots. La resposta s’ha de justificar amb una predicció, una traça o una observació.

## 🧰 Materials i preparació

- [Fitxa de l’alumnat (PDF, 2 pàgines A4)](_assets/activitats/kits/sp-comportes-espacials.pdf).
- [Recull de les 8 activitats (PDF, 16 pàgines A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionari separat del professorat (PDF, 8 pàgines A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Paper:** llapis, goma i fitxa. No cal robot ni dispositiu; les lectures donades són dades de la prova.
- **Simulador:** navegador amb el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=sp-comportes-espacials&exercise=1). Cada enllaç carrega les peces inicials i l’escenari de l’exercici.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub carregat, app SPIKE i connexió USB o Bluetooth. Muntatges associats: [Comporta espacial](../../sim/muntatges-spike/index.html#comporta-espacial).

### Preparació amb el robot

Si cal, segueix [Primeres passes amb SPIKE Prime](../../tutorial/sp-primeres-passes/index.html). Connecta el hub, comprova els ports abans d’executar i mantén accessible el botó central del hub per aturar el programa.

Munteu la comporta espacial amb dos motors (ports A i F), sensor de força al port B, sensor de color al port C i sensor de distància al port D (recurs adaptat d’Escola 4.0, Generalitat Valenciana, CC BY-SA 4.0). Configura A + F com a motors de moviment. Amb els braços desacoblats, comprova que un moviment cap avant fa girar A en sentit antihorari i F en sentit horari abans d’acoblar la fulla en posició tancada.

Els valors del paper i del simulador són casos controlats. Al robot físic, mesureu els angles i distàncies reals (superfície, bateria i fricció influeixen en el moviment) i justifiqueu cada ajust.

## 👣 Desenvolupament pas a pas

### 1. Obertura amb sensor de força B

Programa l’obertura de la comporta quan es prem el sensor de força B: llum verda, fletxa amunt a la matriu, nota 67, obertura de 90° amb la parella A + F, pausa de 2 s, nota 60 i tancament a 0°.

![Programa inicial de l’exercici 1; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-comportes-espacials-1-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-comportes-espacials&exercise=1) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-comportes-espacials-1.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria muntatge **Comporta espacial**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

### 2. Obertura automàtica per distància D < 10 cm

El sensor de distància D activa la comporta massa lluny i amb el comparador equivocat. Corregeix la condició perquè òbriga només quan l’objecte siga a menys de 10 cm.

![Programa inicial de l’exercici 2; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-comportes-espacials-2-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-comportes-espacials&exercise=2) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-comportes-espacials-2.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria muntatge **Comporta espacial**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

### 3. Control d’accés amb sensor de color C

Completa el programa: si el sensor C detecta verd, obri 90°, espera 2 segons i tanca; si detecta roig, mantín la comporta tancada, encén la llum roja i fes un avís acústic.

![Programa inicial de l’exercici 3; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-comportes-espacials-3-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-comportes-espacials&exercise=3) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-comportes-espacials-3.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria muntatge **Comporta espacial**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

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

Connexió amb la situació d’aprenentatge [condicions compostes](../../situacio/sp-condicions-compostes/index.html). Les fitxes són pràctica de blocs i raonament; es poden incorporar a aquesta situació quan tinga sentit.

Els blocs corresponen als blocs de paraules de l’app LEGO Education SPIKE. [Recursos oficials de SPIKE Prime](https://education.lego.com/en-us/product-resources/spike-prime/downloads/technical-specifications/).
