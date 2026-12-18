---
title: "Del paso al control de los motores"
description: "Distinguir una orden de paso o giro de una orden de motor con potencia y tiempo, y explicar cuándo se detiene el movimiento. Una actividad en papel, en el simulador y con Codey Rocky."
robot: codey-rocky
topic: "Algoritmos"
cycle_label: "Segundo ciclo"
duration: "35–45 min"
order: 9
---

<!-- Traducción de la actividad generada en la rama principal. -->

## 🎯 ¿Qué vamos a aprender?

Distinguir una orden de paso o giro de una orden de motor con potencia y tiempo, y explicar cuándo se detiene el movimiento.

Es **una misma actividad con tres entornos**, con tres ejercicios compartidos. Se puede empezar en cualquier entorno; no es obligatorio repetirlos todos. La respuesta debe justificarse con una predicción, una traza o una observación.

## 🧰 Materiales y preparación

- [Ficha del alumnado (PDF, 4 páginas A4)](_assets/activitats/kits/cr-moviment-discret-continu.pdf).
- [Recopilación de las 9 actividades (PDF, 36 páginas A4)](_assets/activitats/kits/cr-fitxes-tres-entorns.pdf).
- [Solucionario separado del profesorado (PDF, 27 páginas A4)](_assets/activitats/kits/cr-solucions-tres-entorns.pdf).
- **Papel:** lápiz, goma y ficha. No hace falta robot ni dispositivo; las lecturas dadas son datos de la prueba.
- **Simulador:** navegador con el [simulador de Codey Rocky](/sim/index.html?robot=codey-rocky&activity=cr-movimiento-discreto-continuo&exercise=1). Cada enlace carga las piezas iniciales y el escenario del ejercicio.
- **Robot:** Codey Rocky, mBlock, cable o conexión disponible, y los materiales de la prueba. Los JSON son del simulador: en el robot se reconstruyen las mismas piezas en mBlock.

### Preparación con el robot

Si es necesario, sigue [Primeros pasos con Codey](../../tutorial/cr-primeras-pasos/index.html). Añade Codey a mBlock, conéctalo y usa el modo Carga para las pilas de inicio.

Preparad una zona libre de la mesa o del suelo y marcad el inicio. Comenzad a potencia baja. Programad también C con deja de mover y probadlo antes del movimiento continuo; en el ejercicio 2, B también detiene. Reiniciad la posición y la orientación antes de cada ensayo. Medid con regla o transportador y realizad tres pruebas con la misma configuración.

En las pruebas de movimiento, mantén accesible el interruptor. El botón C solo detiene los motores si le has programado este comando.

Los valores de papel son ejemplos controlados. En el robot, anotad las lecturas reales y justificad los ajustes. Una potencia y duración no garantizan una distancia o un ángulo exactos; no se piden equivalencias en casillas.

## 👣 Desarrollo paso a paso

### 1. ¿Un segundo o dos?

Pulsa A. El robot avanza al 20 % durante 1 s. Vuelve al mismo punto de partida, cambia solo la duración a 2 s y repite. Predice en qué ensayo llegará más lejos y cuándo se detendrá. Después cambia solo la potencia y registra qué ocurre.

![Programa inicial del ejercicio 1; las piezas corresponden al simulador.](_assets/activitats/codey/cr-moviment-discret-continu-1-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=codey-rocky&activity=cr-movimiento-discreto-continuo&exercise=1) · [Descarga el proyecto inicial](_assets/activitats/codey/projectes/cr-movimiento-discreto-continuo-1.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** ejecuta los eventos A en este orden;  compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estas piezas en mBlock y haz la misma prueba; registra las lecturas reales antes de ajustar el programa.

### 2. ¿Qué hacen los motores durante la espera?

Pulsa A y observa el movimiento mientras espera 1 s y cuando muestra FIN. ¿Se ha detenido? Pulsa B para detenerlo. Corrige la secuencia de A para que se detenga tras la espera y conserve el mensaje FIN.

![Programa inicial del ejercicio 2; las piezas corresponden al simulador.](_assets/activitats/codey/cr-moviment-discret-continu-2-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=codey-rocky&activity=cr-movimiento-discreto-continuo&exercise=2) · [Descarga el proyecto inicial](_assets/activitats/codey/projectes/cr-movimiento-discreto-continuo-2.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** ejecuta los eventos A en este orden;  compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estas piezas en mBlock y haz la misma prueba; registra las lecturas reales antes de ajustar el programa.

### 3. Un giro que hay que medir

Pulsa A. El robot gira a la izquierda al 20 % durante 0,5 s. Recupera la orientación inicial y prueba con 1 s. ¿Qué giro es mayor? ¿Podemos dar por hecho que mide 90°? Elige y calibra una duración que se acerque a un cuarto de vuelta.

![Programa inicial del ejercicio 3; las piezas corresponden al simulador.](_assets/activitats/codey/cr-moviment-discret-continu-3-inici.svg)

[Abre este ejercicio en el simulador](/sim/index.html?robot=codey-rocky&activity=cr-movimiento-discreto-continuo&exercise=3) · [Descarga el proyecto inicial](_assets/activitats/codey/projectes/cr-movimiento-discreto-continuo-3.json)

**En papel:** escribe la predicción o dibuja las piezas que faltan antes de comprobar.

**En el simulador:** ejecuta los eventos A en este orden;  compara con la consigna y cambia un solo dato.

**Con el robot:** reconstruye estas piezas en mBlock y haz la misma prueba; registra las lecturas reales antes de ajustar el programa.

## ✅ Evidencias de aprendizaje

- Predice o propone una solución antes de probarla.
- Explica qué pieza, lectura o condición determina el resultado.
- Compara lo que esperaba con lo que observa y justifica un cambio.

### Registro compartido

Para cada ejercicio: **entorno, predicción, resultado, dificultad, cambio probado y duda pendiente**. En el robot añadid las lecturas medidas. El criterio es el mismo en los tres entornos; la traza en papel, el programa y la observación son evidencias alternativas.

## ♿ Variantes e inclusión

Se puede responder oralmente, señalando o dibujando las piezas. En pareja, alternad quien predice y quien comprueba. Para apoyar, resolved una comparación antes de mirar la pila entera. Para ampliar, cambiad una entrada y explicad si se conserva el resultado.

## 🔗 Transferencia y referentes

Conexión con la situación de aprendizaje [reparto](../../situacion/cr-reparto/index.html). Las fichas son práctica de piezas y razonamiento; pueden incorporarse a esta situación cuando tenga sentido.

Las piezas corresponden al subconjunto de Codey de mBlock. [Casos oficiales de Codey Rocky](https://support.makeblock.com/hc/en-us/sections/360001829193-Codey-Rocky).
