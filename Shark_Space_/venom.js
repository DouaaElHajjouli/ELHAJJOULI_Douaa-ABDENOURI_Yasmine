// Venom : petit poisson empoisonné se déplaçant de manière aléatoire
// Utilisé pour provoquer une collision (Game Over) avec le requin.
class Venom {
  constructor(x, y, image) {
    this.pos = createVector(x, y);
    this.image = image;
    this.r = 24;
    this.vel = p5.Vector.random2D().mult(random(0.5, 2));
    this.maxSpeed = 2.5;
    this.jitter = 0.4;

    if (this.image) {
      const li = this.image.width;
      const hi = this.image.height;
      const ratio = li / hi;
      this.imgW = this.r * 2;
      this.imgH = (this.r * 2) / ratio;
    }
  }

  // Dessine l'objet Venom ; image si disponible sinon un cercle rouge
  show() {
    if (this.image) {
      imageMode(CENTER);
      image(this.image, this.pos.x, this.pos.y, this.imgW, this.imgH);
    } else {
      push();
      fill(180, 20, 20);
      noStroke();
      circle(this.pos.x, this.pos.y, this.r * 2);
      pop();
    }
  }

  // Mouvement aléatoire léger et wrap autour des bords de l'écran
  update() {
    const jitter = p5.Vector.random2D().mult(this.jitter);
    this.vel.add(jitter);
    this.vel.limit(this.maxSpeed);
    this.pos.add(this.vel);

    if (this.pos.x > width + this.r) this.pos.x = -this.r;
    if (this.pos.x < -this.r) this.pos.x = width + this.r;
    if (this.pos.y > height + this.r) this.pos.y = -this.r;
    if (this.pos.y < -this.r) this.pos.y = height + this.r;
  }

  // Replace Venom at a random position à l'intérieur de l'écran
  respawn(edges = {margin:50}){
    this.pos.x = random(edges.margin, width - edges.margin);
    this.pos.y = random(edges.margin, height - edges.margin);
  }
}
