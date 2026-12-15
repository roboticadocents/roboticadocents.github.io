# Revisió dels muntatges SPIKE i el banc de proves

Estat de treball: 15 de desembre de 2026. Aquesta pàgina separa les comprovacions digitals de les que encara requereixen muntar el kit físic.

## 3. Correspondència entre guia, model i simulador

| Projecte | Model LDraw / guia 3D | Programa i ports configurats | Comprovació que falta per tancar la correspondència |
|---|---|---|---|
| Entrenament d’astronautes | `centrifuge.ldr`; passos específics del braç i la càpsula | Motor D; tres velocitats i càpsula a dues distàncies del centre | Comparar peça per peça i pas per pas amb el PDF original, després muntar i comprovar que el braç gira lliurement i la càpsula es manté subjecta. |
| Comporta espacial | `airlock.ldr`; submuntatge de la porta | Motors A i F; sensor de força B, color C i distància D | Verificar al recurs original si la porta és corredissa o articulada. El simulador actual anima una rotació de la porta; no es pot declarar fidel fins a contrastar-ho amb la guia completa. |
| Sínia | `sinia-spike.mpd`; base, disc i sis cabines | Motor F i sensor de distància D; transmissió 1:9 al model | Comparar cada pas i la llista de peces amb l’original, provar que les sis cabines pengen lliurement i confirmar la relació de transmissió al model físic. |
| Base motriu | `cart.ldr` més l’obstacle independent | Motors C i D; sensor de distància F | Revisar si la guia vinculada cobreix totes les peces del model actual, especialment el suport de l’obstacle, i validar el sentit de marxa i la frenada amb el muntatge. |
| Classificador | `sorter.ldr` i `sorter-guardian.ldr`, amb paleta separada | Motor E; color A i força B | Comparar la paleta, els contenidors i cada port amb la guia original; provar la classificació amb peces físiques. |

Les comprovacions automàtiques actuals validen referències LDraw, peces requerides, geometria, col·lisions detectables, passos generats i alguns ports. Aquestes proves no demostren que cada pas o cada peça coincidisca amb el PDF original ni substitueixen una construcció física. Cal conservar aquesta distinció en les fitxes i en la web.

Ordre de tancament recomanat

1. Entrenament d’astronautes, perquè és el projecte actiu de la sessió i ja fixa el motor D i les posicions de la càpsula.
2. Comporta espacial, resolent abans la discrepància entre moviment corredís descrit i porta rotativa simulada.
3. Base motriu, comprovant la guia completa i l’obstacle independent.
4. Classificador i sínia, amb inventari de peces i prova de cada mecanisme.

Per a cada projecte, registrar la font original, el recompte de peces, els ports, les fotografies dels passos difícils, el comportament esperat i el resultat d’una prova física. Si no hi ha el kit o el manual complet, l’estat queda com a «validació física pendent».

## 4. Banc de proves

El banc disposa ara de nou exemples editables. Cobrixen botons del hub, força B, distància D, color C, moviment angular a posicions, moviment continu i avisos de llum/so. Les proves de `_scripts/tests/test-spike-simulation.js` verifiquen els nou exemples.

Els exemples s’han de mantindre com a bastides curtes i independents. Abans d’afegir-ne més, comprovar que cada programa il·lustra una idea diferent, funciona amb els ports del model banc i té una instrucció de prova que es puga completar tant al simulador com al kit.

## Esdeveniments SPIKE coberts per l’editor

La guia oficial de LEGO de transició de blocs d’icones a blocs de paraules, junt amb la documentació docent de LEGO sobre esdeveniments, identifica aquests casos

- «quan s’inicia el programa».
- «quan es prem el botó esquerre o dret del Hub».
- «quan el color és», amb selector de port i color.
- «quan s’inclina», amb selector de direcció.
- «quan una condició passa de falsa a certa».
- «quan rebo [missatge]».
- «emet [missatge]» i «emet [missatge] i espera».

Els blocs ja estan implementats a l’editor natiu i l’executor manté piles cooperatives independents. Les condicions només es disparen en la transició de falsa a certa, els missatges activen tots els receptors coincidents i «emet i espera» reprén la pila emissora quan acaben els receptors. Els projectes antics d’una sola pila continuen carregant-se com abans. La inclinació és una entrada manual del simulador i no una lectura de giroscopi físic.

Les referències són [LEGO Education SPIKE App, *Transitioning from Icon to Word Blocks*](https://static.prod01.ue1.p.pcomm.net/legoedu/content/LEGO%20Education%20SPIKE%20App_Icon%20to%20Word%20Block%20Crosswalk.pdf), pàgina 1, [LEGO SPIKE Prime Tips & Tricks](https://education.lego.com/en-gb/product-resources/spike-prime/teacher-resources/tips-tricks/) i el [curs oficial LEGO de fonaments de computació física](https://assets.education.lego.com/v3/assets/blt293eea581807678a/blt528a8297f22fefe9/632f469b40abbe169f6ceaaf/Foundation_of_Physical_Computing_Course.pdf), pàgina 149. L’app del curs és la referència final per a l’aparença exacta dels menús.

## Resultat de la revisió

- El banc conserva nou exemples, amb proves automàtiques per als seus programes i les seues entrades.
- Els esdeveniments implementats són inici, botons, color, inclinació, condició i missatges. L’executor prova piles concurrents, flancs d’entrada, més d’un receptor, espera de missatges i compatibilitat amb programes antics.
- L’editor natiu es prova al navegador per creació i restauració de les sis piles d’esdeveniment. La validació estàtica i la càrrega de totes sis escenes 3D també han passat.
- La correspondència peça a peça amb els manuals originals i la prova dels muntatges físics continuen pendents. Fins aleshores, les guies pròpies s’han de considerar adaptacions documentades, no una rèplica certificada dels manuals.

Per tancar la correspondència dels muntatges, el pas següent és obtenir i confrontar cada manual original pàgina per pàgina. Després cal provar els ports, l’orientació dels motors, el recorregut sense col·lisions i els passos amb el kit físic. Si qualsevol peça, pas o moviment no coincideix, s’ha d’actualitzar conjuntament el LDraw, la guia, el simulador i les activitats abans de marcar el projecte com a validat.
