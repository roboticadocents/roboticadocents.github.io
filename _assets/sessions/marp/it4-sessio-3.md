---
marp: true
theme: robotica-taller
size: 16:9
paginate: true
title: "SPIKE Prime · Del hub als mecanismes · Sessió 3"
footer: "Robòtica per a docents · Itinerari 4 · Sessió 3 · SPIKE Prime"
---

<!-- _class: cover -->

## SPIKE Prime

**Del hub als mecanismes**

Itinerari 4 · Sessió 3

Prediem, programem i comprovem en paper, al simulador i amb el kit.

<!-- Guió del formador: Una única sessió de dues hores, inclosa la transició i la posada en comú. Ajusteu les proves al ritme del grup. La comprovació automatitzada dels exercicis no substitueix la prova física dels muntatges. -->

---

## Repàs: què hem aprés amb Codey Rocky?

- Un **esdeveniment** inicia una seqüència.
- Podem controlar el moviment i esperar una lectura.
- Una **condició** tria una resposta segons el sensor.

Hui construirem mecanismes amb peces i els connectarem al hub.

---

## El recorregut de hui

| Temps orientatiu | Treball |
| :--- | :--- |
| 15 min | Repàs, diferències i components |
| 20 min | Connexió i senyals del hub |
| 30 min | Motor: angles, sentit i velocitat |
| 25 min | Sensor de distància i condició |
| 20 min | Entrenament d'astronautes i aplicació |
| 10 min | Posada en comú i tancament |

Adaptem el ritme i triem les proves segons el grup.

---

## Què canvia respecte dels altres robots?

| Ja hem treballat | Amb SPIKE Prime |
| :--- | :--- |
| Tale-Bot i Coding Set: passos i girs en recorreguts | Construïm mecanismes i decidim quins components connectem |
| Codey Rocky: un robot mòbil amb sensors integrats | Un hub amb ports per a motors i sensors intercanviables |
| Seqüències, bucles i condicions | Reutilitzem les idees per controlar motors i mecanismes |

**La novetat:** el disseny físic també forma part de la solució.

---

<!-- _class: lead -->

## 1 · Coneixem el kit

Què aporta construir el mecanisme que després programarem?

---

## Les peces tenen funcions diferents

- **Hub:** executa el programa; té ports, botons, llums i matriu.
- **Motor:** transforma una ordre en moviment de rotació.
- **Sensors:** aporten lectures, com distància, color o pressió.
- **Peces de construcció:** transmeten el moviment i sostenen el mecanisme.

El port triat al programa ha de coincidir amb el de la connexió.

---

## Preparem la primera prova

1. Encén el hub i obri l'app LEGO Education SPIKE.
2. Crea un projecte de blocs de paraules i connecta el hub seguint l'app.
3. Comprova que el hub respon a un senyal senzill.
4. Per al motor, connecta'l al **port A** i subjecta'l amb una marca visible a l'eix.

Al simulador: obri el **banc de proves** de SPIKE Prime.

<!-- Guió del formador: La connexió pot variar segons el dispositiu i l'app. Seguiu les indicacions vigents de l'app. Els JSON del simulador no són projectes de l'app LEGO: cal reconstruir-hi els blocs. No cal un muntatge complex per a aquesta prova. -->

---

<!-- _class: lead -->

## 2 · Senyals i esdeveniments

Com sabem què inicia una resposta?

---

## Repte 1 · El hub respon

**Objectiu:** distingir l'inici del programa de la pulsació d'un botó.

Programa un senyal a l'inici i un altre en prémer un botó.

1. Prediu què passa si no prems res.
2. Executa i prem el botó.
3. Canvia el senyal i explica què l'ha activat.

Prova guiada al banc de proves o amb el hub.

---

<!-- _class: lead -->

## 3 · Fem girar un motor

Una ordre indica quant gira; una altra, com de ràpid.

---

## Angle, sentit i velocitat

- **90°** són un quart de volta; **360°**, una volta completa.
- El **sentit** determina cap a on gira l'eix.
- La **velocitat** afecta el temps del moviment, no l'angle ordenat.
- Una posició absoluta i un gir relatiu no són la mateixa ordre.

Fixeu una marca inicial i observeu el motor abans de canviar res.

---

## Repte 2 · Dos girs seguits

**Objectiu:** predir la posició final d'una seqüència de moviments.

El motor ix de 0°. Gira **90°** i després **180°**, en el mateix sentit.

- On s'atura? Dibuixa la marca abans de provar.
- Executa el programa i compara el resultat.
- Canvia la velocitat: canvia l'angle final?

Prova guiada al banc de proves o amb el motor.

---

## Comprovem la predicció

90° + 180° = **270°**: tres quarts de volta des de l'inici.

Amb les mateixes ordres, canviar la velocitat modifica el temps, no els graus programats. En el muntatge físic, marqueu l'eix i comproveu-lo.

<!-- Guió del formador: El simulador aproxima el moviment i no modela càrrega ni inèrcia. Una transmissió d'engranatges pot fer que l'eix de sortida no gire igual que el motor. -->

---

<!-- _class: lead -->

## 4 · Escoltem els sensors

Quan ha de reaccionar el programa?

---

## Repte 3 · Detectem un objecte

**Objectiu:** relacionar una lectura, un llindar i una resposta.

Amb el sensor de distància al **port D**, espera fins que detecte un objecte a menys de **30 cm** i activa un senyal.

Prova 40 cm, 30 cm i 20 cm. En quin cas respon? Què passa si canvies el llindar?

Prova guiada al banc de proves o amb el sensor.

<!-- Guió del formador: La comparació és estricta: 30 no és menor que 30. Al robot, mesureu des de la cara del sensor i contrasteu les lectures; poden variar. En el simulador seleccioneu objecte i ajusteu-ne la distància. -->

---

## La comparació importa

| Lectura | És menor que 30 cm? |
| :--- | :--- |
| 40 cm | No |
| 30 cm | No |
| 20 cm | Sí |

Una espera fins que es complisca la condició no equival a comprovar-la una sola vegada.

---

<!-- _class: lead -->

## 5 · Del motor al mecanisme

Com podem convertir un gir en una experiència d'aprenentatge?

---

## Aplicació · Entrenament d'astronautes

**Objectiu:** relacionar velocitat, temps i moviment circular.

1. Al simulador, obri **Entrenament d'astronautes**.
2. Observa la seqüència de tres velocitats i prediu quin tram tarda menys.
3. Comprova-ho i mou la càpsula cap al centre. Què canvia en el recorregut?
4. Proposa una pregunta investigable per a l'aula.

Quadern: **Entrenament d’astronautes**, pàgina 3.

<!-- Guió del formador: El model 3D i la guia encara necessiten validació peça per peça i amb el muntatge físic. No els presenteu com a correspondència perfecta. La velocitat angular i el radi permeten discutir velocitat lineal, sense prendre la representació de força G com una mesura experimental. -->

---

## Una activitat, tres entorns

| Paper | Simulador | Kit físic |
| :--- | :--- | :--- |
| Prediu i representa | Executa i canvia una entrada | Reconstrueix el programa i mesura |
| Explica què esperes | Compara amb la predicció | Ajusta i explica les diferències |

Els projectes JSON són del simulador. Per al kit, reproduïm els blocs en l'app SPIKE.

---

## Dissenyem una transferència a l'aula

- Quin problema o situació volem plantejar?
- Què farà l'alumnat i què haurà d'explicar?
- Quines dues proves mostraran si la solució funciona?
- Com adaptarem el repte al nivell i als materials disponibles?

Registra una solució, un error revisat i un dubte pendent.

---

## Per continuar

- [Simulador SPIKE Prime](https://roboticadocents.github.io/sim/?robot=spike)
- [Activitats de SPIKE Prime](https://roboticadocents.github.io/robot/spike/)
- [Guies dels muntatges](https://roboticadocents.github.io/sim/muntatges-spike/)
- Quadern complet i solucionari docent a la pàgina de materials presencials.

Trieu les activitats segons el nivell. Compareu els resultats i anoteu els canvis provats.
