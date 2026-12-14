---
title: "Velocitat, distància i frenada"
description: "Controlar la velocitat i la parada de mecanismes motoritzats amb el sensor de distància. Una activitat en paper, al simulador i amb SPIKE Prime."
robot: spike
topic: "Algorismes"
cycle_label: "Tercer cicle"
duration: "45 min"
order: 6
---

<!-- Generat per _scripts/generate-spike-activities.js des de sim/spike-activities.json. -->

## 🎯 Què aprendrem?

Controlar la velocitat i la parada de mecanismes motoritzats amb el sensor de distància.

És **una mateixa activitat amb tres entorns**, amb tres exercicis compartits. Es pot començar en qualsevol entorn; no és obligatori repetir-los tots. La resposta s’ha de justificar amb una predicció, una traça o una observació.

## 🧰 Materials i preparació

- [Fitxa de l’alumnat (PDF, 2 pàgines A4)](_assets/activitats/kits/sp-sinia-i-carreto.pdf).
- [Recull de les 8 activitats (PDF, 16 pàgines A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionari separat del professorat (PDF, 8 pàgines A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Paper:** llapis, goma i fitxa. No cal robot ni dispositiu; les lectures donades són dades de la prova.
- **Simulador:** navegador amb el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=sp-sinia-i-carreto&exercise=1). Cada enllaç carrega les peces inicials i l’escenari de l’exercici.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub carregat, app SPIKE i connexió USB o Bluetooth. Muntatges associats: [Sínia de sis cabines](../../sim/muntatges-spike/index.html#sinia), [Carretó de repartiment](../../sim/muntatges-spike/index.html#carreto).

### Preparació amb el robot

Si cal, segueix [Primeres passes amb SPIKE Prime](../../tutorial/sp-primeres-passes/index.html). Connecta el hub, comprova els ports abans d’executar i mantén accessible el botó central del hub per aturar el programa.

Treballeu primer amb la sínia (motor F, sensor D) i després amb el carretó (motors E i A, sensor B). Mesureu la distància real de frenada amb una capsa o paret de cartó davant del sensor.

Els valors del paper i del simulador són casos controlats. Al robot físic, mesureu els angles i distàncies reals (superfície, bateria i fricció influeixen en el moviment) i justifiqueu cada ajust.

## 👣 Desenvolupament pas a pas

### 1. Frena abans a la sínia

Hi ha un visitant a 20 cm de la sínia, però continua al 100%. Canvia el llindar de 15 cm a 25 cm perquè reduïsca la velocitat al 20%.

![Programa inicial de l’exercici 1; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-sinia-i-carreto-1-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-sinia-i-carreto&exercise=1) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-sinia-i-carreto-1.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria muntatge **Sínia de sis cabines**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

### 2. Parada amb més marge al carretó

Ajusta el llindar del sensor B perquè el carretó s’ature més lluny de la barrera (a menys de 25 cm) i encenga la llum verda en parar.

![Programa inicial de l’exercici 2; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-sinia-i-carreto-2-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-sinia-i-carreto&exercise=2) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-sinia-i-carreto-2.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria muntatge **Carretó de repartiment**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

### 3. Descarrega i retrocedeix

Completa el programa perquè, després d’aturar-se davant la zona de descàrrega, espere 1 segon i retrocedisca durant 1,5 segons invertint el sentit dels motors E i A.

![Programa inicial de l’exercici 3; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-sinia-i-carreto-3-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-sinia-i-carreto&exercise=3) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-sinia-i-carreto-3.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria muntatge **Carretó de repartiment**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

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

Connexió amb la situació d’aprenentatge [Missió de robòtica cooperativa](../../situacio/sp-laberint-mart/index.html). Les fitxes són pràctica de blocs i raonament; es poden incorporar a aquesta situació quan tinga sentit.

Els blocs corresponen als blocs de paraules de l’app LEGO Education SPIKE. [Recursos oficials de SPIKE Prime](https://education.lego.com/en-us/product-resources/spike-prime/downloads/technical-specifications/).
