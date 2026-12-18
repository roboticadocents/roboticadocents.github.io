---
title: "Entrenamiento de astronautas"
description: "Programar velocidades progresivas y avisos sonoros en una centrifugadora espacial (adaptación de Escola 4.0, Generalitat Valenciana, CC BY-SA 4.0) y comprobar cómo influye el radio de giro. Una actividad en papel, en el simulador y con SPIKE Prime."
robot: spike
topic: "Patrones"
cycle_label: "Segundo ciclo"
duration: "45 min"
order: 5
---

<!-- Traducción de la actividad generada en la rama principal. -->

## 🎯 ¿Qué vamos a aprender?

Programar velocidades progresivas y avisos sonoros en una centrifugadora espacial (adaptación de Escola 4.0, Generalitat Valenciana, CC BY-SA 4.0) y comprobar cómo influye el radio de giro.

Es **una misma actividad con tres entornos**, con tres ejercicios compartidos. Se puede empezar en cualquier entorno; no es obligatorio repetirlos todos. La respuesta debe justificarse con una predicción, una traza o una observación.

## 🧰 Materiales y preparación

- [Ficha del alumnado (PDF, 4 páginas A4)](_assets/activitats/kits/sp-entrenament-astronautes.pdf).
- [Recopilación de las 8 actividades (PDF, 32 páginas A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionario separado del profesorado (PDF, 24 páginas A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Papel:** lápiz, goma y ficha. No hace falta robot ni dispositivo; las lecturas dadas son datos de la prueba.
- **Simulador:** navegador con el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=sp-entrenament-astronautes&exercise=1). Cada enlace carga las piezas iniciales y el escenario del ejercicio.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub cargado, app SPIKE y conexión USB o Bluetooth. Montajes asociados: [Entrenamiento de astronautas](https://roboticadocents.github.io/es/sim/montajes-spike/index.html#entrenament-astronautes).

### Preparación con el robot

Si es necesario, sigue [Primeros pasos con SPIKE Prime](../../tutorial/sp-primeras-pasos/index.html). Conecta el hub, comprueba los puertos antes de ejecutarlo y mantén accesible el botón central del hub para detener el programa.

Para la prueba física, consulte la guía original de Escuela 4.0 y monte el modelo con el motor en el puerto D. La correspondencia con el montaje del simulador todavía no está validada pieza por pieza.

Los valores del papel y del simulador son casos controlados. En el robot físico, medid los ángulos y distancias reales (superficie, batería y fricción influyen en el movimiento) y justificad cada ajuste.

## 👣 Desarrollo paso a paso

### 1. Prueba la centrifugadora a velocidad lenta

La centrifugadora gira demasiado rápido (75%). Cambia la velocidad al 20% para que gire suave a velocidad «Baja» (Reto 1 de Escuela 4.0).

![Programa inicial del ejercicio 1; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-entrenament-astronautes-1-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-entrenament-astronautes&exercise=1) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-entrenament-astronautes-1.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige montaje **Entrenamiento de astronautas**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

### 2. Tres velocidades progresivas

La secuencia solo alcanza velocidad media (50 %). Añade la tercera fase a velocidad alta (75%) durante 2 rotaciones (Reto 2 de Escuela 4.0).

![Programa inicial del ejercicio 2; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-entrenament-astronautes-2-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-entrenament-astronautes&exercise=2) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-entrenament-astronautes-2.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige montaje **Entrenamiento de astronautas**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

### 3. Avisos sonoros y distancia de la cápsula

Inserta una nota antes de cada cambio de velocidad (60, 67 y 72 durante 0,2 s). En el simulador, prueba la cápsula cerca del centro y en el extremo. Compara el recorrido y el indicador G (retos 3 y 4).

![Programa inicial del ejercicio 3; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-entrenament-astronautes-3-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-entrenament-astronautes&exercise=3) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-entrenament-astronautes-3.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige montaje **Entrenamiento de astronautas**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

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

Conexión con la situación de aprendizaje [Una bienvenida con movimiento](../../situacion/sp-bienvenida/index.html). Las fichas son práctica de bloques y razonamiento; pueden incorporarse a esta situación cuando tenga sentido.

Los bloques corresponden a los bloques de texto de la app LEGO Education SPIKE. [Recursos oficiales de SPIKE Prime](https://education.lego.com/en-us/product-resources/spike-prime/downloads/technical-specifications/).
