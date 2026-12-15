# Simulador de SPIKE Prime

Accés a `/sim/?robot=spike`. El banc de proves s’obri amb el bloc d’inici. El selector ofereix cinc projectes amb programa inicial i guies de muntatge: entrenament d’astronautes, comporta espacial, sínia, base motriu i guardià del magatzem.

## Banc de proves

Les vistes 2D i 3D comparteixen l’estat del programa. Els projectes i el banc de proves carreguen models LDraw i enllacen a les guies de muntatge. La base motriu es mou per un corredor recte. Les escenes 3D comparteixen el visor Three.js amb OrbitControls. El visor requereix WebGL 2 i permet girar, desplaçar i apropar la càmera. El lliscador de distància funciona en ambdues vistes. En 2D, també es pot arrossegar l’objecte.

El motor es connecta al port A per defecte i admet qualsevol port de l’A a l’F. El sensor de color es pot assignar a qualsevol port de l’A a l’F. El sensor de força és al B i el de distància al D. Els controls del hub permeten provar la matriu, el so, els botons i la inclinació.

La velocitat del motor és aproximada. El model converteix el 100% en 180°/s i simula el gir de l’eix sense càrrega, inèrcia ni engranatges. La distància de l’objecte es pot ajustar entre 5 i 200 cm. Amb el sensor lliure, la simulació mostra «Sense objecte» i usa el màxim del rang per a les comparacions de distància.

## Edició i execució

Afig blocs al programa amb l’editor. «Executa» reinicia el motor a 0° i comença el programa. «Atura» manté la posició actual. «Pas a pas» completa el bloc actiu i permet seguir les lectures. Una espera de sensor fa una comprovació a cada pas. El selector global de ritme ajusta la velocitat de la simulació.

El programa i les entrades de cada projecte es desen al navegador. Pots exportar-los des de «Guarda o obri un projecte» com a JSON del simulador i reobrir-los des del mateix menú. La posició del motor torna a 0° en obrir un projecte. El simulador admet els fitxers JSON de la versió anterior i els obri sobre el banc de proves. Si el navegador tenia un programa anterior, el menú ofereix una còpia per descarregar.

Les guies de muntatge continuen disponibles a `/sim/muntatges-spike/` i la guia de la barrera a `/sim/muntatge-barrera/`.

## Implementació i comprovacions

- `sim/spike-engine.js` calcula el moviment, les condicions i els bucles, i valida els blocs importats.
- `sim/spike.js` gestiona l’editor, la vista 2D i els projectes.
- `sim/scene-view.js` gestiona el visor Three.js i la càmera.
- `sim/spike-models.js` carrega els muntatges LDraw i vincula els grups mòbils a la simulació. La sínia carrega el seu propi muntatge des de `sim/wheel-view.js`.
- `_templates/components/spike-workspace.js` defineix el banc de proves i els controls.

La revisió de correspondència entre muntatges, guies, ports, exemples i blocs d’esdeveniment està en [SPIKE-REVISION-3-4.md](SPIKE-REVISION-3-4.md). La validació peça per peça dels manuals i la prova física continuen pendents quan no es disposa de la font completa o del kit.

Regenera el lloc amb `node _scripts/build.js` i executa les comprovacions amb `node _scripts/test.js`.

## Exemples del banc de proves

Al banc, «Exemples del banc de proves» ofereix nou programes editables. Inclouen botons del hub i sensor de força, moviment discret i continu del motor, i lectures de distància i color. Trieu-ne un, llegiu la indicació i premeu «Carrega el programa»; després executeu-lo i canvieu-ne una dada. Carregar-ne un demana confirmació si hi ha un programa a l'editor; abans de substituir-lo es conserva el borrador del banc. Els exemples són models aproximats i s'han de reconstruir en l'app SPIKE per usar-los amb el kit físic.

L'editor natiu de SPIKE ja permet múltiples piles independents amb aquests esdeveniments: inici del programa, botó del hub, color del sensor, inclinació, condició que passa de falsa a certa i recepció de missatge. També inclou «emet missatge» i «emet missatge i espera». Les piles s'executen cooperativament en paral·lel. El simulador representa la inclinació amb un selector, no amb una lectura física del Hub. La forma i les opcions s'han de contrastar amb la versió de l'app SPIKE Prime instal·lada al curs.

Les entrades de color, inclinació i botons disparen en el canvi d'estat corresponent, no contínuament mentre es manté el valor. «Emet missatge i espera» reprén la pila emissora després que acaben totes les piles receptores iniciades per aquell missatge. Cada pila i el nombre total de blocs queden subjectes als límits de l'editor.
