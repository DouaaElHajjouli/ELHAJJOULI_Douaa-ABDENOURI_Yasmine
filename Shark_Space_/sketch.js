// Simulation de flocking / écosystème : boids, requin, snapper, venom
// Ce fichier orchestre la création des agents, la boucle de dessin
// et les interactions (collision, évitement, UI). Inspiré du flocking.
// Tableau principal des agents (boids)
const flock = [];
let fishImage;
let requinImage;
let snapperImage;
let venomImage;
let venom;
let gameOverAudio;
let isGameOver = false;
let isGameStarted = false;

let labelNbBoids;

let target;
let requin;
let snapper;
let obstacles = [];
let showObstacles = true;

// Space design elements
let stars = [];
let nebulae = [];

function preload() {
  // Chargement des ressources (images et son) avant setup
  fishImage = loadImage('assets/niceFishtransparent.png');
  requinImage = loadImage('assets/Shark.png');
  snapperImage = loadImage('assets/Snapper.png');
  // venom (poisoned fish) - if asset not found, code will fallback to drawing a circle
  venomImage = loadImage('assets/venom.png', () => {}, () => {});
  // audio for game over (fallback to HTML Audio). The file path should exist at assets/audio/obst.wav
  try { gameOverAudio = new Audio('assets/audio/obst.wav'); } catch(e) { gameOverAudio = null; }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  // Initialisation visuelle : fond spatial (étoiles, nébuleuses)
  initializeStars(100);
  initializeNebulae();

  // Sliders pour ajuster les poids des comportements de flocking
  const posYSliderDeDepart = 10;
  creerUnSlider("Poids alignment", flock, 0, 2, 1.5, 0.1, 10, posYSliderDeDepart, "alignWeight");
  creerUnSlider("Poids cohesion", flock, 0, 2, 1, 0.1, 10, posYSliderDeDepart+30, "cohesionWeight");
  creerUnSlider("Poids séparation", flock, 0, 15, 3, 0.1, 10, posYSliderDeDepart+60,"separationWeight");
  creerUnSlider("Poids boundaries", flock, 0, 15, 10, 1, 10, posYSliderDeDepart+90,"boundariesWeight");
  
  creerUnSlider("Rayon des boids", flock, 4, 40, 6, 1, 10, posYSliderDeDepart+120,"r");
  creerUnSlider("Perception radius", flock, 15, 100, 30, 1, 10, posYSliderDeDepart+150,"perceptionRadius");

  creerUnSlider("Poids obstacle avoidance", flock, 0, 20, 8, 0.5, 10, posYSliderDeDepart+180,"obstacleWeight");
  creerUnSlider("Obstacle avoidance radius", flock, 20, 200, 100, 5, 10, posYSliderDeDepart+210,"avoidanceRadius");

  // Création initiale des boids (poissons)
  for (let i = 0; i < 200; i++) {
    const b = new Boid(random(width), random(height), fishImage);
    b.r = random(8, 40);
    flock.push(b);
  }

  // Créer un label avec le nombre de boids présents à l'écran
   labelNbBoids = createP("Nombre de boids : " + flock.length);
  // couleur blanche
  labelNbBoids.style('color', 'white');
  labelNbBoids.position(10, posYSliderDeDepart+240);

  // `target` est utilisé pour afficher une zone-visuelle (suivi souris)
  target = createVector(mouseX, mouseY);
  target.r = 50;

  // requin prédateur
  requin = new Boid(width/2, height/2, requinImage);
  requin.r = 40;
  requin.maxSpeed = 7;
  requin.maxForce = 0.5;

  // Snapper et Venom sont créés via raccourcis clavier (S et V)
  snapper = null;
  venom = null;

  // Création d'obstacles statiques/mobiles dans l'espace de simulation
  createObstacles(5); // Create 5 initial obstacles
  
  // Create sliders for Snapper and Shark control (like in 1-Seek example)
  createSnapperAndSharkSliders();

  // Si la partie n'est pas démarrée, on stoppe la boucle de dessin
  if (!isGameStarted) {
    try { noLoop(); } catch(e) {}
  }
}

function creerUnSlider(label, tabVehicules, min, max, val, step, posX, posY, propriete) {
  let slider = createSlider(min, max, val, step);
  
  let labelP = createP(label);
  labelP.position(posX, posY);
  labelP.style('color', 'white');

  slider.position(posX + 150, posY + 17);

  let valueSpan = createSpan(slider.value());
  valueSpan.position(posX + 300, posY+17);
  valueSpan.style('color', 'white');
  valueSpan.html(slider.value());

  slider.input(() => {
    valueSpan.html(slider.value());
    tabVehicules.forEach(vehicle => {
      vehicle[propriete] = slider.value();
    });
  });

  return slider;
}

function createObstacles(count) {
  obstacles = [];
  for (let i = 0; i < count; i++) {
    const obstacle = {
      pos: createVector(random(width * 0.1, width * 0.9), random(height * 0.1, height * 0.9)),
      r: random(30, 80),
      vel: p5.Vector.random2D().mult(random(0.5, 2))
    };
    obstacles.push(obstacle);
  }
}

function displayObstacles() {
  if (!showObstacles) return;
  
  for (let obstacle of obstacles) {
    push();
    // Dark blue obstacles (was gray)
    fill(10, 30, 120, 200);
    stroke(20, 60, 180);
    strokeWeight(2);
    circle(obstacle.pos.x, obstacle.pos.y, obstacle.r * 2);
    pop();
  }
}

function updateObstacles() {
  for (let obstacle of obstacles) {
    // Move obstacles
    obstacle.pos.add(obstacle.vel);
    
    // Bounce off walls
    if (obstacle.pos.x - obstacle.r < 0 || obstacle.pos.x + obstacle.r > width) {
      obstacle.vel.x *= -1;
      obstacle.pos.x = constrain(obstacle.pos.x, obstacle.r, width - obstacle.r);
    }
    if (obstacle.pos.y - obstacle.r < 0 || obstacle.pos.y + obstacle.r > height) {
      obstacle.vel.y *= -1;
      obstacle.pos.y = constrain(obstacle.pos.y, obstacle.r, height - obstacle.r);
    }
  }
}

function draw() {
  // Dessin du fond spatial (nébuleuses + étoiles)
  drawSpace();

  // Met à jour l'affichage du nombre de boids
  labelNbBoids.html("Nombre de boids : " + flock.length);

  // `target` suit la souris pour affichage informatif
  target.x = mouseX;
  target.y = mouseY;
  // Affiche la cible visible (zone informelle pour l'utilisateur)
  push();
  fill("lightblue");
  noStroke();
  ellipse(target.x, target.y, target.r, target.r);
  pop();

  // Display and update obstacles
  displayObstacles();
  updateObstacles();

  // Mise à jour et dessin du Snapper (s'il existe)
  if (snapper) {
    snapper.applyBehaviors(null, obstacles); // Pass obstacles for avoidance
    snapper.update();
    snapper.draw();
  }

  // Mise à jour et dessin du Venom; test de collision avec le requin
  if (venom) {
    // venom moves randomly
    if (typeof venom.update === 'function') venom.update();
    venom.show();
    if (!isGameOver && requin.checkCollisionWithVenom && requin.checkCollisionWithVenom(venom)) {
      // Trigger Game Over
      handleGameOver();
    }
  }

  for (let boid of flock) {
    // Comportement de flocking complet et évitement d'obstacles
    boid.flock(flock, obstacles);

    // Le boid réagit au requin (repulsion si proche)
    boid.fleeWithTargetRadius(requin);

    boid.update();
    boid.show();
  }

  // Requin : wander + évitement prioritaire d'obstacles + quête de proies
  let wanderForce = requin.wander();
  wanderForce.mult(0.5);
  requin.applyForce(wanderForce);

  // Shark obstacle avoidance with higher priority
  let sharkAvoidance = requin.avoidObstacle(obstacles);
  sharkAvoidance.mult(8);  // High priority for shark safety
  requin.applyForce(sharkAvoidance);

  // Visualisation du rayon d'action du Snapper (si présent)
  if (snapper) {
    push();
    noFill();
    stroke("lime");
    strokeWeight(1);
    ellipse(snapper.pos.x, snapper.pos.y, snapper.threatRadius * 2, snapper.threatRadius * 2);
    pop();
  }

  // Cherche le poisson le plus proche du requin et, si visible,
  // applique une force de poursuite.
  let seekForce;
  let rayonDeDetection = 100;
  // Cercle de détection du requin (visualisation)
  push();
  noFill();
  stroke("yellow");
  strokeWeight(1);
  ellipse(requin.pos.x, requin.pos.y, rayonDeDetection*2, rayonDeDetection*2);
  pop();

  let closest = requin.getVehiculeLePlusProche(flock);

  if (closest) {
    // distance entre le requin et le poisson le plus proche
    let d = p5.Vector.dist(requin.pos, closest.pos);
    if(d < rayonDeDetection) {
      // Check if fish is not behind an obstacle
      let canSee = true;
      for (let obstacle of obstacles) {
        let distToObstacle = p5.Vector.dist(requin.pos, obstacle.pos);
        let distBetweenBodies = p5.Vector.dist(closest.pos, obstacle.pos);
        // If obstacle is between shark and fish, don't seek
        if (distToObstacle < 100 && distBetweenBodies < 100) {
          canSee = false;
          break;
        }
      }
      
      if (canSee) {
        // Le requin cherche la proie visible et applique une force de poursuite
        seekForce = requin.seek(closest.pos);
        seekForce.mult(5);
        requin.applyForce(seekForce);
      }
    }
    if (d < 5) {
      // on mange !!!!
      // on retire le poisson du tableau flock
      let index = flock.indexOf(closest);
      flock.splice(index, 1);
    }
  }
  
  requin.edges();
  requin.update();
  requin.show();
}

function mouseDragged() {
  const b = new Boid(mouseX, mouseY, fishImage);
  
  b.r = random(8, 40);

  flock.push(b);
}

// Space design functions
function initializeStars(count) {
  stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: random(width),
      y: random(height),
      size: random(1, 3),
      brightness: random(100, 255)
    });
  }
}

function initializeNebulae() {
  nebulae = [
    {
      x: width / 4,
      y: height / 3,
      w: 300,
      h: 250,
      r: 100,
      g: 50,
      b: 150,
      alpha: 20
    },
    {
      x: 3 * width / 4,
      y: 2 * height / 3,
      w: 350,
      h: 280,
      r: 150,
      g: 50,
      b: 100,
      alpha: 15
    }
  ];
}

function drawSpace() {
  // Dessine le fond spatial : couleur de base, nébuleuses puis étoiles
  background(10, 10, 30);

  // Draw nebulae first (background layer)
  drawNebulae();

  // Draw stars
  drawStars();
}

function drawStars() {
  for (let star of stars) {
    fill(star.brightness);
    noStroke();
    ellipse(star.x, star.y, star.size);
  }
}

function drawNebulae() {
  // Nébuleuses avec transparence
  for (let nebula of nebulae) {
    fill(nebula.r, nebula.g, nebula.b, nebula.alpha);
    noStroke();
    ellipse(nebula.x, nebula.y, nebula.w, nebula.h);
  }
}

function keyPressed() {
 if (key === 'd') {
    Boid.debug = !Boid.debug;
  } else if (key === 'r') {
    // Randomise la taille des boids
    flock.forEach(b => {
      b.r = random(8, 40);
    });
  } else if (key === 'o' || key === 'O') {
    // Toggle obstacle visibility
    showObstacles = !showObstacles;
  } else if (key === '+' || key === '=') {
    // Add more obstacles
    createObstacles(obstacles.length + 1);
  } else if (key === '-') {
    // Remove obstacles
    if (obstacles.length > 0) {
      createObstacles(max(0, obstacles.length - 1));
    }
  }

  // Create Snapper once on 'S'
  if ((key === 's' || key === 'S') && !snapper) {
    snapper = new Snapper(width/4, height/4, snapperImage);
    snapper.setShark(requin);
    if (requin && typeof requin.setSnapper === 'function') requin.setSnapper(snapper);
  }

  // Create Venom once on 'V' (moves randomly)
  if ((key === 'v' || key === 'V') && !venom) {
    venom = new Venom(random(100, width-100), random(100, height-100), venomImage);
  }
}

// Handle Game Over: stop the sketch and show the overlay.
function handleGameOver() {
  // Marque l'état de Game Over, stoppe la boucle et affiche l'overlay
  if (isGameOver) return;
  isGameOver = true;
  noLoop();

  try { if (gameOverAudio && typeof gameOverAudio.play === 'function') gameOverAudio.play(); } catch(e){}

  // Score simple : nombre de boids restants
  const score = flock.length;
  const boidsRemaining = flock.length;

  displayGameOver(score, boidsRemaining, () => {
    try { location.reload(); } catch(e) { loop(); }
  }, gameOverAudio);
}

// Called by the Start button in index.html overlay
function startGame() {
  // Cache l'overlay de démarrage et reprend la boucle de dessin
  try {
    const overlay = document.getElementById('gameStartOverlay');
    if (overlay) overlay.style.display = 'none';
  } catch (e) {}
  isGameStarted = true;
  try { loop(); } catch(e) {}
}