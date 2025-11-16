// Affiche une superposition Game Over avec score et bouton Retry.
// Paramètres :
// - score: nombre à afficher
// - length: exemple d'information supplémentaire (nombre de boids)
// - onRetry: fonction appelée quand l'utilisateur clique Retry
// - gameOverSound: objet audio optionnel (lecture tentée si fourni)
function displayGameOver(score, length, onRetry, gameOverSound) {
  // Lecture audio si possible
  if (gameOverSound && typeof gameOverSound.play === 'function') {
    try { gameOverSound.currentTime = 0; } catch(e){}
    try { gameOverSound.play(); } catch(e){}
  }

  // Dessin de l'overlay : arrière-plan sombre puis halo centré
  push();
  noStroke();
  fill(0, 0, 0, 180);
  rect(0, 0, width, height);

  for (let i = 0; i < 6; i++) {
    const a = map(i, 0, 5, 60, 0);
    fill(180, 40, 60, a);
    ellipse(width / 2, height / 2 - 40, 400 + i * 60, 200 + i * 60);
  }

  textAlign(CENTER, CENTER);
  fill(255, 220, 220);
  textSize(48);
  text('GAME OVER', width / 2, height / 2 - 50);

  textSize(20);
  fill(230);
  text('Score: ' + nf(score, 1, 0), width / 2, height / 2 + 30);
  text('Boids remaining: ' + nf(length, 1, 0), width / 2, height / 2 + 60);

  pop();

  // Bouton Retry créé via p5 DOM ; le caller peut le supprimer après usage
  const retryBtn = createButton('Retry');
  retryBtn.style('font-size', '18px');
  retryBtn.style('padding', '10px 18px');
  retryBtn.position(width / 2 - 40, height / 2 + 100);
  retryBtn.mousePressed(() => {
    retryBtn.remove();
    if (typeof onRetry === 'function') onRetry();
  });

  return retryBtn;
}
