# Shark Escape — README

Résumé
------
"Shark Escape" est une petite simulation interactive construite avec p5.js. Elle met en scène un banc de poissons (boids), un requin prédateur, des obstacles, un Snapper (agent spécial) et un objet dangereux (Venom). Le projet illustre des comportements d'intelligence artificielle simples : flocking (alignement, cohésion, séparation), évitement d'obstacles, wander, seek/flee et collisions.

Fonctionnalités principales
---------------------------
- Boids (poissons) : comportements de flocking (alignement, cohésion, séparation).
- Requin : errance (wander), évitement d'obstacles prioritaire, poursuite de la proie la plus proche.
- Snapper : agent spécial qui peut chasser le requin si proche, sinon se comporte en proie/errant.
- Venom : petit objet mobile qui provoque la fin de la partie si le requin le touche.
- Obstacles mobiles : cercles qui se déplacent et rebondissent sur les bords.
- UI : overlay de démarrage, overlay Game Over, sliders pour ajuster plusieurs paramètres en temps réel.

Comment exécuter
----------------
1. Ouvrez `c:\Users\HP\Downloads\Shark\Shark_Space\index.html` dans un navigateur moderne (Chrome/Edge/Firefox) par l'extension HTTP Live Server .
2. Cliquez sur "Start Game" pour lancer la boucle p5 .


Contrôles
---------
- D : bascule le mode `debug` (affiche des aides visuelles pour l'évitement et le wander).
- R : randomise la taille des boids.
- O : afficher / masquer les obstacles.
- + / = : ajouter un obstacle.
- - : retirer un obstacle.
- S : créer un `Snapper` (si absent).
- V : créer un `Venom` (si absent).
- Glisser la souris (mouse drag) : créer un boid à la position de la souris.

Paramètres réglables (sliders)
------------------------------
Les sliders apparaissent en jeu et contrôlent :
- Poids alignment / cohesion / séparation
- Rayons d'interaction (`perceptionRadius`, `avoidanceRadius`)
- Poids d'évitement d'obstacles
- Taille des boids
- Paramètres du Snapper et du Requin (vitesse max, force max, rayon de menace)

Structure du code
------------------
Fichiers clés et responsabilités :
- `index.html` : page d'accueil / inclusion des scripts p5 et du projet.
- `sketch.js` : point d'entrée p5, `preload()`, `setup()`, `draw()`, gestion générale (obstacles, UI, interactions clavier/souris).
- `boids.js` : définition de la classe `Boid` et ses comportements : `align()`, `cohesion()`, `separation()`, `seek()`, `flee()`, `avoidObstacle()`, `wander()`, `boundaries()`, utilitaires.
- `snapper.js` : classe `Snapper` (comportements spécifiques, évitement, chasse éventuelle du requin).
- `venom.js` : classe `Venom` (objet mobile dangereux, update + show + respawn).
- `snapperControls.js` : création des sliders permettant d'ajuster Snapper et Requin en temps réel.
- `gameOverUI.js` : fonction `displayGameOver()` pour afficher l'overlay Game Over et le bouton Retry.
- `libraries/` : contient `p5.min.js` et `p5.sound.min.js`.
- `assets/` : images et sons (ex : `assets/niceFishtransparent.png`, `assets/Shark.png`, `assets/audio/obst.wav`).

Explication des comportements 
-----------------------------
- Alignement (`Boid.align`) : calcule la moyenne des vecteurs vitesses des voisins et cherche à s'aligner.
- Cohésion (`Boid.cohesion`) : cherche le centre local des voisins et génère une force pour s'en approcher.
- Séparation (`Boid.separation`) : force répulsive pondérée par la distance pour éviter les collisions.
- Seek/Flee (`seek`, `flee`) : poursuite ou fuite par différence entre vitesse désirée et vitesse actuelle.
- Wander (`Boid.wander`) : force aléatoire douce; implémentée via un point mobile sur un cercle devant l'agent.
- Obstacle avoidance (`avoidObstacle`) : détection d'obstacles "ahead" et calcul d'une force d'évitement prioritaire.
- Boundaries (`boundaries`) : force corrective pour rester dans une zone rectangulaire.
- Collision Venom : test de distance entre `requin` et `Venom` qui déclenche `handleGameOver()`.

Bonnes pratiques
----------------
1. Grille spatiale / Quadtree : remplacer la recherche naïve O(n^2) pour voisins par une structure de partition spatiale pour améliorer les performances pour beaucoup de boids (>200).
2. Cacher le fond statique : dessiner les nébuleuses/étoiles sur un `createGraphics()` (buffer) si elles sont statiques, puis afficher l'image, pour diminuer le coût par frame.
3. Limiter le nombre initial de boids sur des appareils lents (ex. 100 au lieu de 200).
4. Proposer un mode "low detail" qui réduit le nombre d'étoiles / la fréquence d'appels DOM / le `strokeWeight` pour augmenter les FPS.
5. Eviter d'appeler des fonctions coûteuses dans des boucles très serrées (ex. `image.width` devrait être utilisé après `preload()` — déjà respecté).

Licence et attribution
----------------------
Le projet s'inspire des travaux de Daniel Shiffman (The Coding Train) sur le flocking et du dépôt MiageIA2Rabat_2025_2026 Réalisé par M. Michel Buffa. Il implémente plusieurs comportements de boids : Alignement (moyenne des vitesses des voisins), Cohésion (rapprochement du centre local), Séparation (éviter collisions), Seek/Flee (poursuite/fuite), Wander (mouvement aléatoire), AvoidObstacle (éviter obstacles), Boundaries (rester dans la zone), et Collision Venom (détection requin/Venom pour déclencher handleGameOver()). 
