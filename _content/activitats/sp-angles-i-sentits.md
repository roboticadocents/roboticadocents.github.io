---
title: "¿Hacia dónde gira el motor?"
description: "Predir la posición final de un motor angular y distinguir el sentido horario, el camino más corto y la velocidad. Una actividad en papel, en el simulador y con SPIKE Prime."
robot: spike
topic: "Algoritmos"
cycle_label: "Segundo ciclo"
duration: "35–45 min"
order: 1
---

<!-- Traducción de la actividad generada en la rama principal. -->

## 🎯 ¿Qué vamos a aprender?

Predecir la posición final de un motor angular y distinguir el sentido horario, el camino más corto y la velocidad.

Es **una misma actividad con tres entornos**, con tres ejercicios compartidos. Se puede empezar en cualquier entorno; no es obligatorio repetirlos todos. La respuesta debe justificarse con una predicción, una traza o una observación.

## 🧰 Materiales y preparación

- [Ficha del alumnado (PDF, 4 páginas A4)](_assets/activitats/kits/sp-angles-i-sentits.pdf).
- [Recopilación de las 8 actividades (PDF, 32 páginas A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionario separado del profesorado (PDF, 24 páginas A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Papel:** lápiz, goma y ficha. No hace falta robot ni dispositivo; las lecturas dadas son datos de la prueba.
- **Simulador:** navegador con el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=sp-angles-i-sentits&exercise=1). Cada enlace carga las piezas iniciales y el escenario del ejercicio.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub cargado, app SPIKE y conexión USB o Bluetooth.

### Preparación con el robot

Si es necesario, sigue [Primeros pasos con SPIKE Prime](../../tutorial/sp-primeras-pasos/index.html). Conecta el hub, comprueba los puertos antes de ejecutarlo y mantén accesible el botón central del hub para detener el programa.

Conectad un motor angular al puerto A y apóyalo estable sobre la mesa con una marca visible en el eje (o una viga corta). Ejecutad cada prueba a velocidad moderada y comparad el giro real con la predicción.

Los valores del papel y del simulador son casos controlados. En el robot físico, medid los ángulos y distancias reales (superficie, batería y fricción influyen en el movimiento) y justificad cada ajuste.

## 👣 Desarrollo paso a paso

### 1. Cuartos de vuelta seguidos

El motor sale de 0°. ¿A qué ángulo se detiene después de girar 90° y después 180° en sentido horario?

![Programa inicial del ejercicio 1; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-angles-i-sentits-1-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-angles-i-sentits&exercise=1) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-angles-i-sentits-1.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige el **Banco de pruebas**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

### 2. El camino más corto hacia 270°

El programa gira en sentido horario desde 0° hasta 270°. Cambia solo el sentido para que llegue por el camino más corto.

![Programa inicial del ejercicio 2; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-angles-i-sentits-2-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-angles-i-sentits&exercise=2) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-angles-i-sentits-2.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige el **Banco de pruebas**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

### 3. Velocidad no es ángulo

Cambia la velocidad de 30% a 60% manteniendo el giro de 180°. ¿Cambia el ángulo final o solo la duración?

![Programa inicial del ejercicio 3; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-angles-i-sentits-3-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-angles-i-sentits&exercise=3) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-angles-i-sentits-3.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige el **Banco de pruebas**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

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
