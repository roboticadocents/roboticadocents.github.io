---
title: "Encuentra y corrige el error"
description: "Localizar errores de puerto, comparación o temporización en un programa SPIKE y justificar la corrección. Una actividad en papel, en el simulador y con SPIKE Prime."
robot: spike
topic: "Algoritmos"
cycle_label: "Tercer ciclo"
duration: "40–45 min"
order: 4
---

<!-- Traducción de la actividad generada en la rama principal. -->

## 🎯 ¿Qué vamos a aprender?

Localizar errores de porte, comparación o temporización en un programa SPIKE y justificar la corrección.

Es **una misma actividad con tres entornos**, con tres ejercicios compartidos. Se puede empezar en cualquier entorno; no es obligatorio repetirlos todos. La respuesta debe justificarse con una predicción, una traza o una observación.

## 🧰 Materiales y preparación

- [Ficha del alumnado (PDF, 4 páginas A4)](_assets/activitats/kits/sp-depura-el-mecanisme.pdf).
- [Recopilación de las 8 actividades (PDF, 32 páginas A4)](_assets/activitats/kits/sp-fitxes-tres-entorns.pdf).
- [Solucionario separado del profesorado (PDF, 24 páginas A4)](_assets/activitats/kits/sp-solucions-tres-entorns.pdf).
- **Papel:** lápiz, goma y ficha. No hace falta robot ni dispositivo; las lecturas dadas son datos de la prueba.
- **Simulador:** navegador con el [simulador de SPIKE Prime](/sim/index.html?robot=spike&activity=sp-depura-el-mecanisme&exercise=1). Cada enlace carga las piezas iniciales y el escenario del ejercicio.
- **Robot:** kit LEGO Education SPIKE Prime 45678, hub cargado, app SPIKE y conexión USB o Bluetooth.

### Preparación con el robot

Si es necesario, sigue [Primeros pasos con SPIKE Prime](../../tutorial/sp-primeras-pasos/index.html). Conecta el hub, comprueba los puertos antes de ejecutarlo y mantén accesible el botón central del hub para detener el programa.

Conectad el motor al puerto A y el sensor de distancia al puerto D. Antes de corregir un error, ejecute el programa tal y como viene y anote exactamente qué falla.

Los valores del papel y del simulador son casos controlados. En el robot físico, medid los ángulos y distancias reales (superficie, batería y fricción influyen en el movimiento) y justificad cada ajuste.

## 👣 Desarrollo paso a paso

### 1. El motor no se mueve

El motor físico está conectado al puerto A, pero el programa no le hace girar hasta 90°. ¿Qué bloque falla y cómo lo corriges?

![Programa inicial del ejercicio 1; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-depura-el-mecanisme-1-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-depura-el-mecanisme&exercise=1) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-depura-el-mecanisme-1.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige el **Banco de pruebas**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

### 2. La barrera se abre cuando no toca

Con el objeto a 20 cm la barrera debería abrirse a 90 °, pero se queda a 0 °. Corrige la condición.

![Programa inicial del ejercicio 2; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-depura-el-mecanisme-2-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-depura-el-mecanisme&exercise=2) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-depura-el-mecanisme-2.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** elige el **Banco de pruebas**, comprueba los puertos y pulsa Ejecuta; compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estos bloques en la app SPIKE y haz la misma prueba; anota las lecturas reales antes de ajustar el programa.

### 3. Se cierra antes de tiempo

La barrera debía quedar abierta 2 segundos antes de volver a 0° y repetir el ciclo 2 veces. Añade la espera que falta y corrige las repeticiones.

![Programa inicial del ejercicio 3; las piezas corresponden a los bloques de SPIKE Prime.](_assets/activitats/spike/sp-depura-el-mecanisme-3-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=spike&activity=sp-depura-el-mecanisme&exercise=3) · [Descarga el proyecto inicial](_assets/activitats/spike/projectes/sp-depura-el-mecanisme-3.json)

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

Conexión con la situación de aprendizaje [Depurar rutas y mecanismos](../../situacion/sp-debug-rutas/index.html). Las fichas son práctica de bloques y razonamiento; pueden incorporarse a esta situación cuando tenga sentido.

Los bloques corresponden a los bloques de texto de la app LEGO Education SPIKE. [Recursos oficiales de SPIKE Prime](https://education.lego.com/en-us/product-resources/spike-prime/downloads/technical-specifications/).
