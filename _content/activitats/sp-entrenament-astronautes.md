---
title: "Entrenament d’astronautes"
description: "Programar velocitats progressives i avisos sonors en una centrifugadora espacial (adaptació d’Escola 4.0, Generalitat Valenciana, CC BY-SA 4.0) i comprovar com influeix el radi de gir. Una activitat en paper, al simulador i amb SPIKE Prime."
robot: spike
topic: "Patrons"
cycle_label: "Segon cicle"
duration: "45 min"
order: 5
---

<!-- Generat per _scripts/generate-spike-activities.js des de sim/spike-activities.json. -->

## 🎯 Què aprendrem?

Programar velocitats progressives i avisos sonors en una centrifugadora espacial (adaptació d’Escola 4.0, Generalitat Valenciana, CC BY-SA 4.0) i comprovar com influeix el radi de gir.

És **una mateixa activitat amb tres entorns**, amb tres exercicis compartits. Es pot començar en qualsevol entorn; no és obligatori repetir-los tots. La resposta s’ha de justificar amb una predicció, una traça o una observació.

## 🧰 Materials i preparació

- [Fitxa de l’alumnat (PDF, 2 pàgines A4)](_assets/activitats/kits/sp-entrenament-astronautes.pdf).
- [Recull de les 8 activitats (PDF, 16 pàgines A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionari separat del professorat (PDF, 8 pàgines A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Paper:** llapis, goma i fitxa. No cal robot ni dispositiu; les lectures donades són dades de la prova.
- **Simulador:** navegador amb el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=sp-entrenament-astronautes&exercise=1). Cada enllaç carrega les peces inicials i l’escenari de l’exercici.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub carregat, app SPIKE i connexió USB o Bluetooth. Muntatges associats: [Entrenament d’astronautes](../../sim/muntatges-spike/index.html#entrenament-astronautes).

### Preparació amb el robot

Si cal, segueix [Primeres passes amb SPIKE Prime](../../tutorial/sp-primeres-passes/index.html). Connecta el hub, comprova els ports abans d’executar i mantén accessible el botó central del hub per aturar el programa.

Munteu la centrifugadora d’Escola 4.0 amb les quatre rodes de base, el marc 11×15, el hub al centre, el motor angular gran al port D i el braç doble amb la càpsula de l’astronauta. Al tercer exercici, desplaceu la càpsula cap al centre del braç per comparar la força centrífuga.

Els valors del paper i del simulador són casos controlats. Al robot físic, mesureu els angles i distàncies reals (superfície, bateria i fricció influeixen en el moviment) i justifiqueu cada ajust.

## 👣 Desenvolupament pas a pas

### 1. Prova la centrifugadora a velocitat lenta

La centrifugadora gira massa ràpid (75 %). Canvia la velocitat al 20 % perquè gire suau a velocitat «Baixa» (Repte 1 d’Escola 4.0).

![Programa inicial de l’exercici 1; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-entrenament-astronautes-1-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-entrenament-astronautes&exercise=1) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-entrenament-astronautes-1.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria muntatge **Entrenament d’astronautes**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

### 2. Tres velocitats progressives

La seqüència només arriba a velocitat mitjana (50 %). Afegeix la tercera fase a velocitat alta (75 %) durant 2 rotacions (Repte 2 d’Escola 4.0).

![Programa inicial de l’exercici 2; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-entrenament-astronautes-2-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-entrenament-astronautes&exercise=2) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-entrenament-astronautes-2.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria muntatge **Entrenament d’astronautes**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

### 3. Avisos sonors i distància de la càpsula

Insereix una nota abans de cada canvi de velocitat (60, 67 i 72 durant 0,2 s) i prova-ho amb la càpsula «Prop del centre» (7 cm). Compara la força G amb els 14 cm de l’extrem (Reptes 3 i 4).

![Programa inicial de l’exercici 3; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-entrenament-astronautes-3-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-entrenament-astronautes&exercise=3) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-entrenament-astronautes-3.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria muntatge **Entrenament d’astronautes**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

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
