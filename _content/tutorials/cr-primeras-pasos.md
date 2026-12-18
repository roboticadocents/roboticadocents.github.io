---
title: 'Primeros pasos: puesta en marcha de Codey Rocky con mBlock 5'
description: Preparar Codey Rocky, conectarlo por USB, distinguir En vivo y Carga y comprobar un primer programa autónomo con los botones.
robot: codey-rocky
level: Iniciación
duration: 35 min
order: 1
image: _assets/tutorials/cr-primeres-passes.webp
---

## 🎯 ¿Qué vamos a aprender?

Prepararemos Codey y cargaremos dos respuestas: **A muestra una cara propia y B muestra «Hola»**. La comprobación final será pulsar los botones después de desconectar el cable USB.

- Conectar Codey a mBlock y verificar la comunicación.
- Distinguir En vivo y Carga con una prueba en el robot.
- Cargar y revisar una respuesta propia a los botones A y B.

La secuencia adapta el manual oficial Code for Fun with Codey Rocky y las instrucciones de conexión de Makeblock. En el taller utilizaremos **ordenador, cable USB y modo Carga**. La tableta y el Bluetooth tienen un procedimiento distinto, enlazado al final.

![](../../_assets/tutorials/cr-primeres-passes.webp)

## 🧰 Materiales y preparación

- Codey con la batería cargada; Rocky será necesario cuando trabajemos el movimiento.
- Ordenador con [mBlock 5 de escritorio](https://mblock.cc/pages/downloads). Alternativamente, [mBlock web](https://ide.mblock.cc/), con conexión serie directa si el entorno la permite o con mLink.
- Cable micro-USB **de datos**: un cable que solo carga no permite transferir el programa.
- Una superficie estable para la primera prueba, sin movimiento.

Antes del taller, comprobad la conexión en los ordenadores que se utilizarán. Anotad la versión de mBlock y si trabajáis con la aplicación de escritorio o con el navegador, para poder repetir el procedimiento.

## 🧩 Funciones y controles

- **Codey** es el controlador: contiene la matriz LED 16 × 8, los botones A, B y C, el altavoz y varios sensores. Puede funcionar separado de Rocky.
- **Rocky** es el chasis con motores y orugas y sensor infrarrojo/de color; necesita Codey para ejecutar los comandos.

| Modo de mBlock | Cómo funciona | ¿Qué ocurre al desconectar? |
| :--- | :--- | :--- |
| En vivo / Live | Las órdenes se ejecutan con la conexión activa | El programa necesita mantener la conexión
| Carga / Upload | Transferimos el programa a Codey | El programa cargado puede funcionar de forma autónoma |

**Guardar el proyecto y cargarlo son acciones diferentes.** Guardar conserva el archivo para editarlo; cargar transfiere el programa al robot. Cada cambio que queramos probar en el robot en modo Carga requiere una nueva carga.

## 👣 Paso a paso

### 1. Identificad y preparad las dos partes

Localizad el encendido, el conector micro-USB y los botones A y B de Codey. Para la prueba de pantalla podéis dejar Codey separado de Rocky. Cuando trabajéis los motores, colocadlo en su posición sobre el chasis y comprobad que queda bien asentado.

No confundáis una cara preprogramada con una comprobación de conexión: el robot podría estar ejecutando un programa anterior. Nuestra prueba debe mostrar una respuesta que acabamos de programar.

![Interfaz real del manual: dispositivo y conexión a la izquierda, categorías de piezas en el centro y programa a la derecha.](../../_assets/tutorials/codey-manual/mblock-interficie.png)

*Makeblock · Manual oficial, p. 2 (p. 4 del PDF). Captura de una edición anterior de mBlock; el aspecto puede variar.*

### 2. Conectad Codey al ordenador

1. Conectad el cable micro-USB a Codey y al ordenador; encended Codey.
2. Abrid mBlock 5. En **Dispositivos / Devices**, añadid **Codey**.
3. Pulsad **Conecta / Connect** y seleccionad el puerto correspondiente, si se solicita.
4. Comprobad que mBlock confirma la conexión antes de continuar.

![Diálogo de conexión manual, con puerto COM3 y botón de Conexión.](../../_assets/tutorials/codey-manual/mblock-connexio.png)

*Makeblock · Manual oficial, p. 3 (p. 5 del PDF), edición anterior de mBlock. COM3 es solo el ejemplo del manual: elegid el puerto de vuestro equipo.*

**Si utilizáis mBlock web:** añadid igualmente Codey y abrid Conecta. La guía oficial ofrece conexión serie directa o **Switch to mLink**; en este segundo caso, mLink debe estar instalado y activo. Seguid la opción disponible en vuestro entorno y autorizad el dispositivo cuando el navegador lo solicite. No es necesario cambiar a Bluetooth para realizar esta práctica.

[Instrucciones oficiales de conexión, con capturas](https://support.makeblock.com/hc/en-us/articles/1500008637961-Program-Codey-Rocky-with-mBlock-5).

### 3. Comprobad si es necesario actualizar el firmware

El firmware es el software interno de Codey. Si mBlock avisa de que existe una actualización, hacedla **por USB**, esperad a que termine y comprobad de nuevo la conexión. Mantened el cable conectado durante el proceso. No es una acción que sea necesario repetir para cada ejercicio.

[Procedimiento oficial de actualización](https://support.makeblock.com/hc/en-us/articles/4402733426327-Update-the-Firmware-of-Codey-Rocky).

### 4. Preparad el programa en modo Carga

Seleccionad **Carga / Upload** en el dispositivo Codey. Cread dos pilas separadas con los bloques de eventos y de pantalla:

- **Cuando se pulsa el botón A → muestra una imagen:** dibujad vuestra cara en la cuadrícula de 16 × 8.
- **Cuando se pulsa el botón B → muestra «Hola».**

Las piezas deben estar encajadas bajo el evento correspondiente. Buscadlas en las categorías del dispositivo Codey; las piezas de los personajes del escenario controlan otro elemento.

Guardad el proyecto con un nombre reconocible. Esta es nuestra variante del ejemplo inicial de Makeblock, que asocia el botón A con una respuesta sonora.

### 5. Cargad y comprobad sin cable

![Control de carga del manual: Device connected, Upload to device y Disconnect.](../../_assets/tutorials/codey-manual/mblock-carrega.png)

*Makeblock · Manual oficial, p. 4 (p. 6 del PDF), edición anterior de mBlock. “Upload to device” es el control para transferir el programa al robot.*

1. Pulsad **Carga / Upload** y esperad la confirmación.
2. Con Codey todavía conectado, pulsad A y luego B. Comprobad las dos respuestas.
3. Desconectad el USB manteniendo Codey encendido. Volved a pulsar A y B.
4. Cambiad la cara o el mensaje, volved a conectar y cargad de nuevo. Comprobad que aparece el cambio.

**Resultado esperado:** los botones muestran las dos respuestas también sin cable. Si aparece la versión anterior, revisad si habéis cargado el cambio o si solo habéis guardado el proyecto.

Para comparar los modos, volved a conectar Codey, seleccionad **En vivo / Live** y ejecutad una pieza de pantalla haciendo clic en ella. Observad la respuesta con la conexión activa. Luego volved a **Carga** y transferid las dos pilas de botones para recuperar el programa autónomo. Explicad qué modo necesita mantener la conexión.

### 6. Pasad de la pantalla al movimiento

Montad Codey sobre Rocky y preparad primero **C → deja de mover**. C es programable: no es una detención de los motores por defecto. Probad la detención antes del movimiento continuo.

Con una potencia baja y una zona libre, comparad estas dos secuencias:

- **Avanza durante 1 s:** la pieza incorpora la duración y detiene los motores al terminar.
- **Mueve adelante → espera 1 s → deja de mover:** el movimiento continúa durante la espera; la detención es una orden explícita.

«Espera» retrasa la siguiente pieza; no apaga los motores. Potencia y tiempo no garantizan una casilla ni un ángulo exacto. Para practicarlo en papel, simulador o robot, seguid [Del paso al control de los motores](../../actividad/cr-movimiento-discreto-continuo/index.html).

## 🧪 Comprobación y resolución de problemas

| ¿Qué observamos? | ¿Qué comprobamos primero? |
| :--- | :--- |
| Codey se enciende pero mBlock no detecta | Cable de datos, puerto USB, alimentación y dispositivo Codey seleccionado |
| El navegador no conecta | Opción serie directa o mLink, permisos y conexión indicada por mBlock |
| A o B no muestran la respuesta | Modo Carga, piezas encajadas, botón elegido y confirmación de la transferencia |
| Solo funciona con el cable conectado | Si se estaba trabajando En vivo; seleccionad Carga y transferid el programa |
| Aparece una respuesta antigua | Si se ha cargado el último cambio en el robot |
| Existe un aviso de firmware o falla la transferencia | Seguid el procedimiento oficial por USB; registrad el mensaje exacto |

Si el problema persiste, consultad las [preguntas frecuentes oficiales](https://support.makeblock.com/hc/en-us/articles/1500004266501-FAQs-on-Codey-Rocky). Para solicitar ayuda, anotad sistema operativo, versión de mBlock, tipo de conexión, mensaje y última prueba hecha.

**Evidencia de la práctica:** explicad la diferencia entre guardar y cargar, mostrad las dos respuestas sin USB e indicad qué habéis comprobado si ha fallado algún paso.

## 🛡️ Uso y seguridad

Realizad la conexión y la actualización con el robot quieto. Mantened el cable fuera de las orugas. Para las primeras pruebas de movimiento, usad una zona libre en el suelo y mantened accesible el encendido. Desconectad cogiendo el conector.

## 🔗 Fuentes y límites

- [Manual oficial: Code for Fun with Codey Rocky](https://support.makeblock.com/hc/en-us/article_attachments/13133887873047), introducción, conexión e inicio rápido. La interfaz ilustrada corresponde a una edición anterior de mBlock.
- [Guía oficial para empezar](https://support.makeblock.com/hc/en-us/articles/12990942477847-A-Beginner-s-Guide-to-Codey-Rocky): componentes y acceso a la documentación.
- [Programar Codey Rocky con mBlock 5](https://support.makeblock.com/hc/en-us/articles/1500008637961-Program-Codey-Rocky-with-mBlock-5): conexión de escritorio/web, modos Live/Upload y ayuda de bloques.
- [Actualizar el firmware](https://support.makeblock.com/hc/en-us/articles/4402733426327-Update-the-Firmware-of-Codey-Rocky) y [preguntas frecuentes](https://support.makeblock.com/hc/en-us/articles/1500004266501-FAQs-on-Codey-Rocky).
- [Programar con la app móvil](https://support.makeblock.com/hc/en-us/articles/12545207420055-Program-Codey-Rocky-with-the-mBlock-App): itinerario alternativo para tabletas y teléfonos.
- [Referencia oficial del movimiento](https://makeblock-micropython-api.readthedocs.io/en/latest/codey%26rocky/rocky/motion.html): duración, mantenimiento del movimiento y paro.

Los nombres de botones y el aspecto pueden variar según la versión, el idioma y el sistema. Las capturas de la documentación oficial son una orientación: seguid la variante correspondiente a vuestro entorno. El simulador del proyecto permite practicar piezas y razonamiento; la conexión, carga y actualización se realizan con mBlock y el robot real.
