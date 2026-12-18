---
title: "Programa una compuerta espacial automatizada"
description: "Combinar los sensores de fuerza, distancia y color con señales luminosas y sonoras para automatizar el paso seguro de una compuerta. Adaptación del recurso Compuertas espaciales de Escuela 4.0 (Generalitat Valenciana, CC BY-SA 4.0). Una actividad en papel, en el simulador y con SPIKE Prime."
robot: spike
topic: "Algoritmos"
cycle_label: "Tercer ciclo"
duration: "45–50 min"
order: 8
---

<!-- Traducción de la actividad generada en la rama principal. -->

## 🎯 ¿Qué vamos a aprender?

Combinar los sensores de fuerza, distancia y color con señales luminosas y sonoras para automatizar el paso seguro de una compuerta. Adaptación del recurso Compuertas espaciales de Escuela 4.0 (Generalitat Valenciana, CC BY-SA 4.0).

Es **una misma actividad con tres entornos**, con tres ejercicios compartidos. Se puede empezar en cualquier entorno; no es obligatorio repetirlos todos. La respuesta debe justificarse con una predicción, una traza o una observación.

## 🧰 Materiales y preparación

- [Ficha del alumnado (PDF, 4 páginas A4)](_assets/activitats/kits/sp-comportes-espacials.pdf).
- [Recopilación de las 8 actividades (PDF, 32 páginas A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionario separado del profesorado (PDF, 24 páginas A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Papel:** lápiz, goma y ficha. No hace falta robot ni dispositivo; las lecturas dadas son datos de la prueba.
- **Simulador:** navegador con el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=sp-comportes-espacials&exercise=1). Cada enlace carga las piezas iniciales y el escenario del ejercicio.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub cargado, app SPIKE y conexión USB o Bluetooth. Montajes asociados: [Comporta espacial](https://roboticadocents.github.io/es/sim/montajes-spike/index.html#comporta-espacial).

### Preparación con el robot

Si es necesario, sigue [Primeros pasos con SPIKE Prime](../../tutorial/sp-primeras-pasos/index.html). Conecta el hub, comprueba los puertos antes de ejecutarlo y mantén accesible el botón central del hub para detener el programa.

Montad la compuerta espacial con dos motores (puertos A y F), sensor de fuerza en el puerto B, sensor de color en el puerto C y sensor de distancia en el puerto D (recurso adaptado de Escuela 4.0, Generalitat Valenciana, CC BY-SA 4.0). Configura A+F como motores de movimiento. Con los brazos desacoplados, comprueba que un movimiento hacia delante hace girar A en sentido antihorario y F en sentido horario antes de ensamblar la hoja en posición cerrada.

Los valores del papel y del simulador son casos controlados. En el robot físico, medid los ángulos y distancias reales (superficie, batería y fricción influyen en el movimiento) y justificad cada ajuste.

## 👣 Desarrollo paso a paso

### 1. Apertura con sensor de fuerza B

Programa la apertura de la compuerta cuando se pulsa el sensor de fuerza B: luz verde, flecha arriba en la matriz, nota 67, apertura de 90° con la pareja A+F, pausa de 2 s, nota 60 y cierre a 0°.

![Programa inicial del ejercicio 1; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-comportes-espacials-1-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-comportes-espacials&exercise=1) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-comportes-espacials-1.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**Al simulador:** elige montaje **Comporta espacial**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

### 2. Apertura automática por distancia D < 10 cm

El sensor de distancia D activa la comporta demasiado lejos y con el comparador equivocado. Corrige la condición para que abra solo cuando el objeto esté a menos de 10 cm.

![Programa inicial del ejercicio 2; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-comportes-espacials-2-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-comportes-espacials&exercise=2) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-comportes-espacials-2.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**Al simulador:** elige montaje **Comporta espacial**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

### 3. Control de acceso con sensor de color C

Completa el programa: si el sensor C detecta verde, abre 90°, espera 2 segundos y cierra; si detecta rojo, mantén la compuerta cerrada, enciende la luz roja y haz un aviso acústico.

![Programa inicial del ejercicio 3; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-comportes-espacials-3-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-comportes-espacials&exercise=3) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-comportes-espacials-3.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**Al simulador:** elige montaje **Comporta espacial**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

## ✅ Evidencias de aprendizaje

- Predice o propone una solución antes de probarla.
- Explica qué pieza, lectura o condición determina el resultado.
- Compara lo que esperaba con lo que observa y justifica un cambio.

### Registro compartido

Para cada ejercicio: **entorno, predicción, resultado, dificultad, cambio probado y duda pendiente**. En el robot añadid los puertos y las lecturas medidas. El criterio es el mismo en los tres entornos; la traza en papel, el programa y la observación son evidencias alternativas.

## ♿ Variantes e inclusión

Se puede responder oralmente, señalando o dibujando las piezas. En pareja, alternad quien predice y quien comprueba. Para apoyar, resolved una comparación o un movimiento aislado antes de probar toda la secuencia. Para ampliar, cambiad un umbral o un puerto y explicad qué se debe ajustar.

## 🔗 Transferencia y referentes

Conexión con la situación de aprendizaje [condiciones compuestas](../../situacion/sp-condiciones-compuestas/index.html). Las fichas son práctica de bloques y razonamiento; pueden incorporarse a esta situación cuando tenga sentido.

Los bloques corresponden a los bloques de texto de la app LEGO Education SPIKE. [Recursos oficiales de SPIKE Prime](https://education.lego.com/en-us/product-resources/spike-prime/downloads/technical-specifications/).
