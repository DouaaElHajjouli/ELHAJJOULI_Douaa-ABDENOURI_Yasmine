// Classe Snapper : agent chassant le requin (ou se comportant comme proie)
// Gère la poursuite, la fuite et l'évitement d'obstacles.
class Snapper {
  constructor(x, y, image) {
    this.pos = createVector(x, y);
    this.vel = createVector(0, 0);
    this.acc = createVector(0, 0);
    this.maxSpeed = 6;
    this.maxForce = 0.25;

    // Image et dimensions adaptées
    if (image !== undefined) {
      this.image = image;
      const li = this.image.width;
      const hi = this.image.height;
      const ratio = li / hi;
      const r = 120;
      this.imageL = r;
      this.imageH = r / ratio;
    }

    // Comportements et paramètres
    this.target = null;
    this.perceptionRadius = 200;
    this.shark = null;
    this.threatRadius = 200;

    // Évitement d'obstacles
    this.avoidanceRadius = 100;
    this.obstacleWeight = 5;
  }

  setTarget(target) { this.target = target; }
  setShark(shark) { this.shark = shark; }

  // Calcul d'une force de poursuite vers `target`
  seek(target) {
    const desired = p5.Vector.sub(target, this.pos);
    desired.setMag(this.maxSpeed);
    const force = p5.Vector.sub(desired, this.vel);
    force.limit(this.maxForce);
    return force;
  }

  // Force de fuite (opposée à seek)
  flee(target) { return this.seek(target).mult(-1); }

  avoidObstacle(obstacles) {
    if (!obstacles || obstacles.length === 0) return createVector(0, 0);

    const ahead = this.vel.copy().normalize().mult(this.avoidanceRadius);
    const aheadPos = p5.Vector.add(this.pos, ahead);

    let closestObstacle = null;
    let closestDistance = Infinity;

    for (let obstacle of obstacles) {
      const dFromAhead = p5.Vector.dist(aheadPos, obstacle.pos);
      const dFromCurrent = p5.Vector.dist(this.pos, obstacle.pos);
      const buffer = obstacle.r + 30;
      if (dFromAhead < buffer && dFromCurrent < this.avoidanceRadius + obstacle.r) {
        if (dFromCurrent < closestDistance) {
          closestDistance = dFromCurrent;
          closestObstacle = obstacle;
        }
      }
    }

    if (closestObstacle) {
      let escape = p5.Vector.sub(this.pos, closestObstacle.pos);
      escape.normalize();
      const distance = p5.Vector.dist(this.pos, closestObstacle.pos);
      const buffer = closestObstacle.r + 30;
      const magnitude = map(distance, buffer, this.avoidanceRadius + closestObstacle.r, this.maxSpeed, 0);
      escape.mult(magnitude);
      escape.sub(this.vel);
      escape.limit(this.maxForce);
      return escape;
    }

    return createVector(0, 0);
  }

  // Applique les comportements principaux : évitement prioritaire,
  // puis chasse du requin si proche, sinon poursuite ou errance.
  applyBehaviors(target, obstacles = []) {
    let avoidance = this.avoidObstacle(obstacles);
    avoidance.mult(this.obstacleWeight);
    this.applyForce(avoidance);

    if (this.shark) {
      const distToShark = p5.Vector.dist(this.pos, this.shark.pos);
      if (distToShark < this.threatRadius) {
        const seekForce = this.seek(this.shark.pos);
        seekForce.mult(1.5);
        this.applyForce(seekForce);
        return;
      }
    }

    if (target) this.applyForce(this.seek(target));
    else {
      const randomForce = p5.Vector.random2D().mult(0.1);
      this.applyForce(randomForce);
    }
  }

  applyForce(force) { this.acc.add(force); }

  update() {
    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    this.pos.add(this.vel);
    this.acc.mult(0);
    this.edges();
  }

  draw() {
    if (this.image) {
      imageMode(CENTER);
      push();
      translate(this.pos.x, this.pos.y);
      rotate(this.vel.heading() + Math.PI);
      image(this.image, 0, 0, this.imageL, this.imageH);
      pop();
    }
  }

  edges() {
    if (this.pos.x > width) this.pos.x = 0;
    else if (this.pos.x < 0) this.pos.x = width;
    if (this.pos.y > height) this.pos.y = 0;
    else if (this.pos.y < 0) this.pos.y = height;
  }
}
