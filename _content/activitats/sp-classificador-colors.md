---
title: "El guardián del almacén de piezas"
description: "Combinar sensores, un motor y un gráfico de barras para gestionar el inventario de un almacén. Actividad en papel, en simulador y con SPIKE Prime."
robot: spike
topic: "Descomposición"
cycle_label: "Tercer ciclo"
duration: "45 min"
order: 7
---

<!-- Traducción de la actividad generada en la rama principal. -->

## 🎯 ¿Qué vamos a aprender?

Combinar el sensor de color, el sensor de fuerza, el giro de un motor y un gráfico de barras para llevar el inventario automatizado de un almacén. Adaptación del recurso "El guardián del almacén de piezas" de Escuela 4.0 (Generalitat Valenciana, CC BY-SA 4.0).

Es **una misma actividad con tres entornos**, con tres ejercicios compartidos. Se puede empezar en cualquier entorno; no es obligatorio repetirlos todos. La respuesta debe justificarse con una predicción, una traza o una observación.

## 🧰 Materiales y preparación

- [Ficha del alumnado (PDF, 4 páginas A4)](_assets/activitats/kits/sp-classificador-colors.pdf).
- [Recopilación de las 8 actividades (PDF, 32 páginas A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionario separado del profesorado (PDF, 24 páginas A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Papel:** lápiz, goma y ficha. No hace falta robot ni dispositivo; las lecturas dadas son datos de la prueba.
- **Simulador:** navegador con el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=sp-classificador-colors&exercise=1). Cada enlace carga las piezas iniciales y el escenario del ejercicio.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub cargado, app SPIKE y conexión USB o Bluetooth. Montajes asociados: [El guardián del almacén de piezas](https://roboticadocents.github.io/es/sim/montajes-spike/index.html#classificador).

### Preparación con el robot

Si es necesario, sigue [Primeros pasos con SPIKE Prime](../../tutorial/sp-primeras-pasos/index.html). Conecta el hub, comprueba los puertos antes de ejecutarlo y mantén accesible el botón central del hub para detener el programa.

Montad el guardián del almacén con el motor en la base (puerto E), el sensor de color en la cabeza (puerto A) y el sensor de fuerza delante (puerto B) (recurso adaptado de Escuela 4.0, Generalitat Valenciana, CC BY-SA 4.0).

Los valores del papel y del simulador son casos controlados. En el robot físico, medid los ángulos y distancias reales (superficie, batería y fricción influyen en el movimiento) y justificad cada ajuste.

## 👣 Desarrollo paso a paso

### 1. Reconoce y cuenta piezas (verde y rojo)

Presenta una pieza roja en el sensor A. Predice qué barra aumenta, qué señal muestra y hacia dónde gira el motor E. Compruébalo y explica cuándo vuelve a 0°.

![Programa inicial del ejercicio 1; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-classificador-colors-1-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-classificador-colors&exercise=1) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-classificador-colors-1.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige montaje **El guardián del almacén de piezas**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

### 2. Vacía el inventario con el botón B

El programa cuenta dos piezas verdes y una roja. Completa el bloque que detecta el sensor de fuerza B para que borre el gráfico de barras y encienda la luz azul.

![Programa inicial del ejercicio 2; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-classificador-colors-2-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-classificador-colors&exercise=2) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-classificador-colors-2.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige montaje **El guardián del almacén de piezas**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

### 3. Amplía el almacén con piezas azules

Amplía el «si no» para que una pieza azul en el sensor A sume 1 en la barra azul, encienda el hub en azul y gire el motor E hasta 180° antes de volver a 0°.

![Programa inicial del ejercicio 3; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-classificador-colors-3-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-classificador-colors&exercise=3) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-classificador-colors-3.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige montaje **El guardián del almacén de piezas**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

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

Conexión con la situación de aprendizaje [Sensores y logística en maqueta](../../situacion/sp-sensores-logistica/index.html). Las fichas son práctica de bloques y razonamiento; pueden incorporarse a esta situación cuando tenga sentido.

Los bloques corresponden a los bloques de texto de la app LEGO Education SPIKE. [Recursos oficiales de SPIKE Prime](https://education.lego.com/en-us/product-resources/spike-prime/downloads/technical-specifications/).
