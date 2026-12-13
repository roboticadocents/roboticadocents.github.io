---
title: "Quan respon el sensor?"
description: "Relacionar una lectura dels sensors de distància, força i color amb una condició i una resposta del motor. Una activitat en paper, al simulador i amb SPIKE Prime."
robot: spike
topic: "Abstracció"
cycle_label: "Segon cicle"
duration: "40–45 min"
order: 3
---

<!-- Generat per _scripts/generate-spike-activities.js des de sim/spike-activities.json. -->

## 🎯 Què aprendrem?

Relacionar una lectura dels sensors de distància, força i color amb una condició i una resposta del motor.

És **una mateixa activitat amb tres entorns**, amb tres exercicis compartits. Es pot començar en qualsevol entorn; no és obligatori repetir-los tots. La resposta s’ha de justificar amb una predicció, una traça o una observació.

## 🧰 Materials i preparació

- [Fitxa de l’alumnat (PDF, 2 pàgines A4)](_assets/activitats/kits/sp-sensors-i-llindars.pdf).
- [Recull de les 8 activitats (PDF, 16 pàgines A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionari separat del professorat (PDF, 8 pàgines A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Paper:** llapis, goma i fitxa. No cal robot ni dispositiu; les lectures donades són dades de la prova.
- **Simulador:** navegador amb el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=sp-sensors-i-llindars&exercise=1). Cada enllaç carrega les peces inicials i l’escenari de l’exercici.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub carregat, app SPIKE i connexió USB o Bluetooth.

### Preparació amb el robot

Si cal, segueix [Primeres passes amb SPIKE Prime](../../tutorial/sp-primeres-passes/index.html). Connecta el hub, comprova els ports abans d’executar i mantén accessible el botó central del hub per aturar el programa.

Connecteu el motor al port A, el sensor de força al B, el sensor de color al C i el de distància al D. Comproveu primer les lectures en directe a l’app SPIKE abans de provar els programes.

Els valors del paper i del simulador són casos controlats. Al robot físic, mesureu els angles i distàncies reals (superfície, bateria i fricció influeixen en el moviment) i justifiqueu cada ajust.

## 👣 Desenvolupament pas a pas

### 1. On queda el braç a 25 cm?

Hi ha un objecte a 25 cm del sensor D. A quin angle quedarà el motor A en executar aquest programa?

![Programa inicial de l’exercici 1; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-sensors-i-llindars-1-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-sensors-i-llindars&exercise=1) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-sensors-i-llindars-1.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria el **Banc de proves**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

### 2. Polsador amb el sensor de força

Completa el programa perquè el motor A gire a 90° en prémer el sensor de força B i torne a 0° quan s’allibere.

![Programa inicial de l’exercici 2; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-sensors-i-llindars-2-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-sensors-i-llindars&exercise=2) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-sensors-i-llindars-2.json)

**En paper:** escriu la predicció o dibuixa les peces que falten abans de comprovar.

**Al simulador:** tria el **Banc de proves**, comprova els ports i prem Executa; compara amb la consigna i canvia una sola dada.

**Amb el robot:** reconstrueix aquests blocs a l’app SPIKE i fes la mateixa prova; anota les lectures reals abans d’ajustar el programa.

### 3. Pas només amb targeta verda

Completa la decisió perquè, si el sensor C detecta verd, el motor vaja a 90° amb llum verda; si no, torne a 0° amb llum roja.

![Programa inicial de l’exercici 3; les peces corresponen als blocs de SPIKE Prime.](_assets/activitats/spike/sp-sensors-i-llindars-3-inici.svg)

[Obri aquest exercici al simulador](/sim/index.html?robot=spike&activity=sp-sensors-i-llindars&exercise=3) · [Descarrega el projecte inicial](_assets/activitats/spike/projectes/sp-sensors-i-llindars-3.json)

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

Connexió amb la situació d’aprenentatge [Sensors i logística en maqueta](../../situacio/sp-sensors-logistica/index.html). Les fitxes són pràctica de blocs i raonament; es poden incorporar a aquesta situació quan tinga sentit.

Els blocs corresponen als blocs de paraules de l’app LEGO Education SPIKE. [Recursos oficials de SPIKE Prime](https://education.lego.com/en-us/product-resources/spike-prime/downloads/technical-specifications/).
