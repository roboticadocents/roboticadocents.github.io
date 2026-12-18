---
title: "Velocidad, distancia y frenado"
description: "Controlar la velocidad y la parada de mecanismos motorizados con el sensor de distancia. Una actividad en papel, en el simulador y con SPIKE Prime."
robot: spike
topic: "Algoritmos"
cycle_label: "Tercer ciclo"
duration: "45 min"
order: 6
---

<!-- Traducción de la actividad generada en la rama principal. -->

## 🎯 ¿Qué vamos a aprender?

Controlar la velocidad y parada de mecanismos motorizados con el sensor de distancia.

Es **una misma actividad con tres entornos**, con tres ejercicios compartidos. Se puede empezar en cualquier entorno; no es obligatorio repetirlos todos. La respuesta debe justificarse con una predicción, una traza o una observación.

## 🧰 Materiales y preparación

- [Ficha del alumnado (PDF, 4 páginas A4)](_assets/activitats/kits/sp-sinia-i-carreto.pdf).
- [Recopilación de las 8 actividades (PDF, 32 páginas A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionario separado del profesorado (PDF, 24 páginas A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Papel:** lápiz, goma y ficha. No hace falta robot ni dispositivo; las lecturas dadas son datos de la prueba.
- **Simulador:** navegador con el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=sp-sinia-i-carreto&exercise=1). Cada enlace carga las piezas iniciales y el escenario del ejercicio.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub cargado, app SPIKE y conexión USB o Bluetooth. Montajes asociados: [Sínea de seis cabinas](https://roboticadocents.github.io/es/sim/montajes-spike/index.html#sinia), [Base motriz SPIKE Prime](https://roboticadocents.github.io/es/sim/montajes-spike/index.html#carreto).

### Preparación con el robot

Si es necesario, sigue [Primeros pasos con SPIKE Prime](../../tutorial/sp-primeras-pasos/index.html). Conecta el hub, comprueba los puertos antes de ejecutarlo y mantén accesible el botón central del hub para detener el programa.

Trabaje primero con la noria (motor F, sensor D) y después con la base motriz (motores C y D, sensor F). Mida la distancia real de frenado con el soporte de obstáculo delante del sensor.

Los valores del papel y del simulador son casos controlados. En el robot físico, medid los ángulos y distancias reales (superficie, batería y fricción influyen en el movimiento) y justificad cada ajuste.

## 👣 Desarrollo paso a paso

### 1. Frena antes en la noria

Hay un visitante a 20 cm de la noria, pero sigue al 100%. Cambia el umbral de 15 cm a 25 cm para que reduzca la velocidad al 20%.

![Programa inicial del ejercicio 1; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-sinia-i-carreto-1-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-sinia-i-carreto&exercise=1) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-sinia-i-carreto-1.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige montaje **Sínia de seis cabinas**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

### 2. Parada con mayor margen en la base motriz

Ajusta el umbral del sensor F para que la base motriz se detenga más lejos del obstáculo (a menos de 25 cm) y encienda la luz verde al parar.

![Programa inicial del ejercicio 2; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-sinia-i-carreto-2-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-sinia-i-carreto&exercise=2) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-sinia-i-carreto-2.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige montaje **Base motriz SPIKE Prime**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

### 3. Frena y retrocede

Completa el programa para que, después de detenerse ante el obstáculo, espere 1 segundo y retroceda durante 1,5 segundos invirtiendo el sentido de los motores C y D.

![Programa inicial del ejercicio 3; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-sinia-i-carreto-3-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-sinia-i-carreto&exercise=3) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-sinia-i-carreto-3.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige montaje **Base motriz SPIKE Prime**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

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

Conexión con la situación de aprendizaje [Misión de robótica cooperativa](../../situacion/sp-laberinto-marte/index.html). Las fichas son práctica de bloques y razonamiento; pueden incorporarse a esta situación cuando tenga sentido.

Los bloques corresponden a los bloques de texto de la app LEGO Education SPIKE. [Recursos oficiales de SPIKE Prime](https://education.lego.com/en-us/product-resources/spike-prime/downloads/technical-specifications/).
