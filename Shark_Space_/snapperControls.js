// Création des commandes (sliders) pour Snapper et Shark
// Les sliders modifient dynamiquement les propriétés des agents existants.
let snapperVitesseMaxSlider, snapperForceMaxSlider;
let sharkVitesseMaxSlider, sharkForceMaxSlider, sharkDangerRadiusSlider;

function createSnapperAndSharkSliders() {
  // Positionnement des contrôles Snapper (droite)
  const snapperPosX = width - 450;
  const snapperPosYStart = height - 120;

  snapperVitesseMaxSlider = createSlider(1, 8, 4, 0.1);
  snapperVitesseMaxSlider.position(snapperPosX + 200, snapperPosYStart + 8);
  snapperVitesseMaxSlider.size(100);

  const labelSnapperVitesse = createDiv('Snapper Vitesse Max:');
  labelSnapperVitesse.position(snapperPosX, snapperPosYStart);
  labelSnapperVitesse.style('color', 'lime');
  labelSnapperVitesse.style('font-weight', 'bold');
  labelSnapperVitesse.style('font-size', '12px');

  const valueSnapperVitesse = createSpan(snapperVitesseMaxSlider.value().toFixed(2));
  valueSnapperVitesse.position(snapperPosX + 310, snapperPosYStart + 8);
  valueSnapperVitesse.style('color', 'lime');
  valueSnapperVitesse.style('font-size', '12px');

  snapperVitesseMaxSlider.input(() => {
    valueSnapperVitesse.html(snapperVitesseMaxSlider.value().toFixed(2));
    if (snapper) snapper.maxSpeed = snapperVitesseMaxSlider.value();
  });

  snapperForceMaxSlider = createSlider(0, 0.5, 0.15, 0.02);
  snapperForceMaxSlider.position(snapperPosX + 200, snapperPosYStart + 38);
  snapperForceMaxSlider.size(100);

  const labelSnapperForce = createDiv('Snapper Force Max:');
  labelSnapperForce.position(snapperPosX, snapperPosYStart + 30);
  labelSnapperForce.style('color', 'lime');
  labelSnapperForce.style('font-weight', 'bold');
  labelSnapperForce.style('font-size', '12px');

  const valueSnapperForce = createSpan(snapperForceMaxSlider.value().toFixed(3));
  valueSnapperForce.position(snapperPosX + 310, snapperPosYStart + 38);
  valueSnapperForce.style('color', 'lime');
  valueSnapperForce.style('font-size', '12px');

  snapperForceMaxSlider.input(() => {
    valueSnapperForce.html(snapperForceMaxSlider.value().toFixed(3));
    if (snapper) snapper.maxForce = snapperForceMaxSlider.value();
  });

  const snapperThreatRadiusSlider = createSlider(50, 400, 200, 10);
  snapperThreatRadiusSlider.position(snapperPosX + 200, snapperPosYStart + 68);
  snapperThreatRadiusSlider.size(100);

  const labelSnapperThreat = createDiv('Snapper Chase Radius:');
  labelSnapperThreat.position(snapperPosX, snapperPosYStart + 60);
  labelSnapperThreat.style('color', 'lime');
  labelSnapperThreat.style('font-weight', 'bold');
  labelSnapperThreat.style('font-size', '12px');

  const valueSnapperThreat = createSpan(snapperThreatRadiusSlider.value().toFixed(0));
  valueSnapperThreat.position(snapperPosX + 310, snapperPosYStart + 68);
  valueSnapperThreat.style('color', 'lime');
  valueSnapperThreat.style('font-size', '12px');

  snapperThreatRadiusSlider.input(() => {
    valueSnapperThreat.html(snapperThreatRadiusSlider.value().toFixed(0));
    if (snapper) snapper.threatRadius = snapperThreatRadiusSlider.value();
  });

  // Contrôles du requin (gauche)
  const sharkPosX = 10;
  const sharkPosYStart = height - 120;

  sharkVitesseMaxSlider = createSlider(1, 12, 7, 0.1);
  sharkVitesseMaxSlider.position(sharkPosX + 200, sharkPosYStart + 8);
  sharkVitesseMaxSlider.size(100);

  const labelSharkVitesse = createDiv('Shark Vitesse Max:');
  labelSharkVitesse.position(sharkPosX, sharkPosYStart);
  labelSharkVitesse.style('color', 'cyan');
  labelSharkVitesse.style('font-weight', 'bold');
  labelSharkVitesse.style('font-size', '12px');

  const valueSharkVitesse = createSpan(sharkVitesseMaxSlider.value().toFixed(2));
  valueSharkVitesse.position(sharkPosX + 310, sharkPosYStart + 8);
  valueSharkVitesse.style('color', 'cyan');
  valueSharkVitesse.style('font-size', '12px');

  sharkVitesseMaxSlider.input(() => {
    valueSharkVitesse.html(sharkVitesseMaxSlider.value().toFixed(2));
    if (requin) requin.maxSpeed = sharkVitesseMaxSlider.value();
  });

  sharkForceMaxSlider = createSlider(0, 1, 0.5, 0.05);
  sharkForceMaxSlider.position(sharkPosX + 200, sharkPosYStart + 38);
  sharkForceMaxSlider.size(100);

  const labelSharkForce = createDiv('Shark Force Max:');
  labelSharkForce.position(sharkPosX, sharkPosYStart + 30);
  labelSharkForce.style('color', 'cyan');
  labelSharkForce.style('font-weight', 'bold');
  labelSharkForce.style('font-size', '12px');

  const valueSharkForce = createSpan(sharkForceMaxSlider.value().toFixed(3));
  valueSharkForce.position(sharkPosX + 310, sharkPosYStart + 38);
  valueSharkForce.style('color', 'cyan');
  valueSharkForce.style('font-size', '12px');

  sharkForceMaxSlider.input(() => {
    valueSharkForce.html(sharkForceMaxSlider.value().toFixed(3));
    if (requin) requin.maxForce = sharkForceMaxSlider.value();
  });

  sharkDangerRadiusSlider = createSlider(50, 400, 150, 10);
  sharkDangerRadiusSlider.position(sharkPosX + 200, sharkPosYStart + 68);
  sharkDangerRadiusSlider.size(100);

  const labelSharkDanger = createDiv('Shark Danger Radius:');
  labelSharkDanger.position(sharkPosX, sharkPosYStart + 60);
  labelSharkDanger.style('color', 'cyan');
  labelSharkDanger.style('font-weight', 'bold');
  labelSharkDanger.style('font-size', '12px');

  const valueSharkDanger = createSpan(sharkDangerRadiusSlider.value().toFixed(0));
  valueSharkDanger.position(sharkPosX + 310, sharkPosYStart + 68);
  valueSharkDanger.style('color', 'cyan');
  valueSharkDanger.style('font-size', '12px');

  sharkDangerRadiusSlider.input(() => {
    valueSharkDanger.html(sharkDangerRadiusSlider.value().toFixed(0));
    if (requin) requin.dangerRadius = sharkDangerRadiusSlider.value();
  });
}
