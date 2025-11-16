
// Classe Boid : comportement d'un poisson/agent pour le flocking
// Contient les forces de base (alignement, cohésion, séparation),
// l'évitement d'obstacles, le wander et la gestion des bordures.
class Boid {
  static debug = false;
  constructor(x, y, image) {

    this.pos = createVector(x, y);

    this.vel = p5.Vector.random2D();
    this.vel.setMag(random(2, 4));
    this.acc = createVector();
    this.maxForce = 0.2;
    this.maxSpeed = 5;
    this.r = 6;

    // si le boid est une image
    if (image !== undefined) {
      this.image = image;

      // largeur image
      const li = this.image.width;
      // hauteur image
      const hi = this.image.height;
      // on remet les valeurs à l'échelle par rapport au rayon
      // du véhicule
      const ratio = li / hi;
      // la largeur de l'image sera égale à r
      this.imageL = this.r;
      // la hauteur de l'image sera égale à r/ratio
      this.imageH = this.r / ratio;
    }

    // Paramètres comportementaux par défaut
    this.perceptionRadius = 25;
    this.alignWeight = 1.5;
    this.cohesionWeight = 1;
    this.separationWeight = 2;
    this.boundariesWeight = 10;

    // Paramètres comportement confinement
    this.boundariesX = 0;
    this.boundariesY = 0
    this.boundariesWidth = width;
    this.boundariesHeight = height;
    this.boundariesDistance = 25;

    // Paramètres  comportement Wander
    // pour comportement wander
    this.distanceCercle = 150;
    this.wanderRadius = 50;
    this.wanderTheta = 0;
    this.displaceRange = 0.1;

    // Obstacle avoidance parameters
    // Paramètres d'évitement d'obstacles
    this.avoidanceRadius = 80;
    this.obstacleWeight = 5;

    // Snapper properties
    this.snapper = null;
    this.dangerRadius = 150;
    this.baseSpeed = this.maxSpeed;
  }

  setSnapper(snapper) {
    this.snapper = snapper;
  }

  // Equivalent de "applyBehaviors" dans le code des autres exemples
  // flock signifie "se rassembler" en anglais
  flock(boids, obstacles = []) {
    // Always apply obstacle avoidance first (safety priority)
    let avoidance = this.avoidObstacle(obstacles);
    avoidance.mult(this.obstacleWeight);
    this.applyForce(avoidance);

    // Then apply other behaviors
    let alignment = this.align(boids);
    let cohesion = this.cohesion(boids);
    let separation = this.separation(boids);
    let boundaries = this.boundaries(this.boundariesX, this.boundariesY, this.boundariesWidth, this.boundariesHeight, this.boundariesDistance);

    alignment.mult(this.alignWeight);
    cohesion.mult(this.cohesionWeight);
    separation.mult(this.separationWeight);
    boundaries.mult(this.boundariesWeight);

    this.applyForce(alignment);
    this.applyForce(cohesion);
    this.applyForce(separation);
    this.applyForce(boundaries);
  }

  align(boids) {
    let perceptionRadius = this.perceptionRadius;

    let steering = createVector();
    let total = 0;
    for (let other of boids) {
      let d = dist(this.pos.x, this.pos.y, other.pos.x, other.pos.y);
      if (other != this && d < perceptionRadius) {
        steering.add(other.vel);
        total++;
      }
    }
    if (total > 0) {
      steering.div(total);
      steering.setMag(this.maxSpeed);
      steering.sub(this.vel);
      steering.limit(this.maxForce);
    }
    return steering;
  }


  separation(boids) {
    let perceptionRadius = this.perceptionRadius;

    let steering = createVector();
    let total = 0;

    for (let other of boids) {
      let d = dist(this.pos.x, this.pos.y, other.pos.x, other.pos.y);
      if (other != this && d < perceptionRadius) {
        let diff = p5.Vector.sub(this.pos, other.pos);
        diff.div(d * d);
        steering.add(diff);
        total++;
      }
    }
    if (total > 0) {
      steering.div(total);
      steering.setMag(this.maxSpeed);
      steering.sub(this.vel);
      steering.limit(this.maxForce);
    }
    return steering;
  }

  cohesion(boids) {
    let perceptionRadius = 2 * this.perceptionRadius;

    let steering = createVector();
    let total = 0;

    for (let other of boids) {
      let d = dist(this.pos.x, this.pos.y, other.pos.x, other.pos.y);
      if (other != this && d < perceptionRadius) {
        steering.add(other.pos);
        total++;
      }
    }
    if (total > 0) {
      steering.div(total);

      steering.sub(this.pos);
      steering.setMag(this.maxSpeed);
      steering.sub(this.vel);
      steering.limit(this.maxForce);
    }
    return steering;
  }

  seek(target) {
    // Calcule la force de poursuite vers la position `target`.
    const desiredSpeed = p5.Vector.sub(target, this.pos);
    desiredSpeed.setMag(this.maxSpeed);
    const force = p5.Vector.sub(desiredSpeed, this.vel);
    force.limit(this.maxForce);
    return force;
  }
  flee(target) {
    // Force opposée à `seek` pour fuir une position donnée.
    return this.seek(target).mult(-1);
  }

  fleeWithTargetRadius(target) {
    // Si l'agent est à l'intérieur d'un rayon de danger autour de `target`,
    // applique une force de répulsion visible en mode debug.
    const d = this.pos.dist(target.pos);
    const dangerRadius = target.r + 10;

    if (d < dangerRadius) {
      if (Boid.debug) {
        push();
        stroke('red');
        strokeWeight(2);
        circle(target.pos.x, target.pos.y, dangerRadius * 2);
        pop();
      }

      const fleeForce = this.flee(target.pos);
      fleeForce.mult(100);
      this.applyForce(fleeForce);
    }
  }

  avoidObstacle(obstacles) {
    // Advanced obstacle avoidance behavior
    // obstacles is an array of obstacle objects with: pos (vector), r (radius)
    
    if (!obstacles || obstacles.length === 0) {
      return createVector(0, 0);
    }

    let steeringForce = createVector(0, 0);

    // Check ahead based on velocity direction
    let ahead = this.vel.copy();
    ahead.normalize();
    ahead.mult(this.avoidanceRadius);
    let aheadPos = p5.Vector.add(this.pos, ahead);

    let closestObstacle = null;
    let closestDistance = Infinity;

    // Find the closest obstacle in the path ahead
    for (let obstacle of obstacles) {
      // Distance from ahead position to obstacle
      const dFromAhead = p5.Vector.dist(aheadPos, obstacle.pos);
      // Distance from current position to obstacle
      const dFromCurrent = p5.Vector.dist(this.pos, obstacle.pos);
      
      const buffer = obstacle.r + 30; // Safety margin

      // If obstacle is in the path and close enough to avoid
      if (dFromAhead < buffer && dFromCurrent < this.avoidanceRadius + obstacle.r) {
        if (dFromCurrent < closestDistance) {
          closestDistance = dFromCurrent;
          closestObstacle = obstacle;
        }
      }
    }

    // If an obstacle is detected in the path, calculate escape force
    if (closestObstacle) {
      // Calculate vector pointing away from obstacle
      let escape = p5.Vector.sub(this.pos, closestObstacle.pos);
      escape.normalize();
      
      // Scale by how close we are
      const distance = p5.Vector.dist(this.pos, closestObstacle.pos);
      const buffer = closestObstacle.r + 30;
      let magnitude = map(distance, buffer, this.avoidanceRadius + closestObstacle.r, this.maxSpeed, 0);
      escape.mult(magnitude);
      
      escape.sub(this.vel);
      escape.limit(this.maxForce);
      
      // Visualisation d'aide au debug : zone d'évitement et point "ahead"
      if (Boid.debug) {
        push();
        stroke('orange');
        strokeWeight(2);
        circle(closestObstacle.pos.x, closestObstacle.pos.y, buffer * 2);
        line(this.pos.x, this.pos.y, closestObstacle.pos.x, closestObstacle.pos.y);
        fill('yellow');
        circle(aheadPos.x, aheadPos.y, 5);
        pop();
      }
      
      return escape;
    }

    return createVector(0, 0);
  }

  // Detect collision with a Venom object (poisoned fish).
  // Retourne vrai si une collision avec un objet `Venom` est détectée.
  checkCollisionWithVenom(venom) {
    if (!venom || !venom.pos) return false;
    // Use radii for collision: this.r (Boid) + venom.r
    const d = p5.Vector.dist(this.pos, venom.pos);
    const collisionDistance = (this.r || 6) + (venom.r || 10);
    return d <= collisionDistance;
  }

  wander() {
    // Wander : calcul d'une petite force de déviation aléatoire
    // 1) point devant l'agent qui sert de centre pour le cercle de wander
    const centre = this.vel.copy();
    centre.setMag(this.distanceCercle);
    centre.add(this.pos);

    // 2) point sur le cercle selon l'angle courant
    const wanderAngle = this.vel.heading() + this.wanderTheta;
    const pointSurCercle = createVector(this.wanderRadius * cos(wanderAngle), this.wanderRadius * sin(wanderAngle));
    pointSurCercle.add(centre);

    // Visualisation utile en mode debug
    if (Boid.debug) {
      push();
      fill('red');
      circle(centre.x, centre.y, 8);
      noFill();
      stroke('white');
      circle(centre.x, centre.y, this.wanderRadius * 2);
      line(this.pos.x, this.pos.y, centre.x, centre.y);
      fill('lightGreen');
      circle(pointSurCercle.x, pointSurCercle.y, 8);
      line(this.pos.x, this.pos.y, pointSurCercle.x, pointSurCercle.y);
      pop();
    }

    // 3) force résultante pour produire le mouvement erratique
    const desired = p5.Vector.sub(pointSurCercle, this.pos);
    const force = p5.Vector.sub(desired, this.vel);
    force.setMag(this.maxForce);

    // Déplacement aléatoire progressif de l'angle
    this.wanderTheta += random(-this.displaceRange, this.displaceRange);

    return force;
  }

  // Permet de rester dans les limites d'une zone rectangulaire.
  // Lorsque le véhicule s'approche d'un bord vertical ou horizontal
  // on calcule la vitesse désirée dans la direction "réfléchie" par
  // rapport au bord (comme au billard).
  // Par exemple, si le véhicule s'approche du bord gauche à moins de 
  // 25 pixels (valeur par défaut de la variable d),
  // on calcule la vitesse désirée en gardant le x du vecteur vitesse
  // et en mettant son y positif. x vaut maxSpeed et y vaut avant une valeur
  // négative (puisque le véhicule va vers la gauche), on lui donne un y positif
  // ça c'est pour la direction à prendre (vitesse désirée). Une fois la direction
  // calculée on lui donne une norme égale à maxSpeed, puis on calcule la force
  // normalement : force = vitesseDesiree - vitesseActuelle
  // paramètres = un rectangle (bx, by, bw, bh) et une distance d
  boundaries(bx, by, bw, bh, d) {
    // Maintient l'agent à l'intérieur d'un rectangle (bx,by,bw,bh).
    // Lorsqu'il s'approche à moins de d du bord, on calcule une
    // vitesse désirée qui le ramène vers l'intérieur.
    let desired = null;

    const left = bx + d;
    const right = bx + bw - d;
    const top = by + d;
    const bottom = by + bh - d;

    if (this.pos.x < left) desired = createVector(this.maxSpeed, this.vel.y);
    else if (this.pos.x > right) desired = createVector(-this.maxSpeed, this.vel.y);

    if (this.pos.y < top) desired = createVector(this.vel.x, this.maxSpeed);
    else if (this.pos.y > bottom) desired = createVector(this.vel.x, -this.maxSpeed);

    if (desired !== null) {
      desired.setMag(this.maxSpeed);
      const force = p5.Vector.sub(desired, this.vel);
      force.limit(this.maxForce);
      return force;
    }

    if (Boid.debug) {
      push();
      noFill();
      stroke('white');
      rect(bx, by, bw, bh);
      stroke('red');
      rect(bx + d, by + d, bw - 2 * d, bh - 2 * d);
      pop();
    }

    return createVector(0, 0);
  }

  getVehiculeLePlusProche(vehicules) {
    let plusPetiteDistance = Infinity;
    let vehiculeLePlusProche;

    vehicules.forEach(v => {
      if (v != this) {
        // Je calcule la distance entre le vaisseau et le vehicule
        const distance = this.pos.dist(v.pos);
        if (distance < plusPetiteDistance) {
          plusPetiteDistance = distance;
          vehiculeLePlusProche = v;
        }
      }
    });

    return vehiculeLePlusProche;
  }


  applyForce(force) {
    this.acc.add(force);
  }

  update() {
    this.pos.add(this.vel);
    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    this.acc.mult(0);
  }

  show() {
    if (this.image !== undefined) {
      imageMode(CENTER);

      // On regarde la direction dans laquelle le boid va :
      push();
      translate(this.pos.x, this.pos.y);

      // J'ai rajouté PI car l'image était à l'envers
      rotate(this.vel.heading() + Math.PI);
      
      image(this.image, 0, 0, this.r, this.r);

      pop();

      return;
    } else {
      strokeWeight(this.r);
      stroke(255);
      point(this.pos.x, this.pos.y);
    }
  }

  edges() {
    if (this.pos.x > width) {
      this.pos.x = 0;
    } else if (this.pos.x < 0) {
      this.pos.x = width;
    }
    if (this.pos.y > height) {
      this.pos.y = 0;
    } else if (this.pos.y < 0) {
      this.pos.y = height;
    }
  }

}
