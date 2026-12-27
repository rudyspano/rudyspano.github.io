/* Maquette de fin d'ippon. Réutilise les poses, le rig et le peintre de index.html.
   Aucune donnée partagée avec Unity n'est modifiée pendant cette revue. */
(() => {
  "use strict";
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const p = clamp(value); return p * p * (3 - 2 * p); };
  const lerp = (a, b, p) => a + (b - a) * p;
  const PASS_SPEED = 1.5;
  const passStart = (82 - 44 + 10) / 60 + 0.065;
  const passEnd = passStart + (2.65 - passStart) / PASS_SPEED;
  const turnEnd = passEnd + 0.36;
  const returnStart = turnEnd + 1.60;
  const returnSeconds = 0.30 + 2.20 + 0.40;
  const duration = returnStart + returnSeconds + 0.35;
  const state = { time: 0, playing: true, speed: 1, loop: true, mirrored: false,
    last: null, zoom: true, ready: false };
  const names = { men: "Men", kote: "Kote", do: "Dō" };
  const notes = {
    men: "Men · dépassement sur sa droite · pivot vers sa gauche · zanshin. Traversée ×1,5, caméra sur le frappeur.",
    kote: "Kote · dépassement sur sa gauche · pivot vers sa droite · zanshin. Traversée ×1,5, caméra sur le frappeur.",
    do: "Coupe traversante au dō · sortie en diagonale, lame basse · retour en garde après le pivot."
  };

  document.title = "Kendo — Ippon & zanshin";
  document.body.classList.add("ippon-review");
  const style = document.createElement("style");
  style.textContent = `
    .ippon-review { background:#101713; color:#f8eedb; }
    .ippon-review #app { position:static; transform:none; width:100%; height:100%;
      display:grid; grid-template-rows:auto minmax(0,1fr) auto; overflow:auto; }
    .ippon-review #main { height:auto; min-height:0; background:#101713; padding:0 24px; }
    .ippon-review #panel,.ippon-review #quickControls { display:none; }
    .ippon-review #stage { overflow:hidden; background:#241e13; border:1px solid #88794d50;
      border-radius:4px; min-height:200px; }
    .ippon-head { display:flex; align-items:center; justify-content:space-between;
      gap:20px; padding:20px 24px 16px; }
    .ippon-kicker { color:#c8ab6a; font-size:10px; letter-spacing:.2em; text-transform:uppercase; }
    .ippon-head h1 { font-family:Georgia,serif; font-weight:400; font-size:28px; letter-spacing:-.03em; margin:4px 0 0; }
    .ippon-tabs { display:flex; gap:5px; }
    .ippon-review button { min-height:42px; border:1px solid #64736665; background:#1b271f;
      color:#e4e6d9; padding:9px 18px; border-radius:4px; font-size:13px; }
    .ippon-review button:hover { background:#304232; }
    .ippon-review button[aria-pressed=true] { background:#d3b777; color:#151a13; border-color:#d3b777; }
    .ippon-review button:focus-visible,.ippon-review input:focus-visible { outline:2px solid #f3d48b; outline-offset:3px; }
    .ippon-badge { position:absolute; top:18px; left:20px; font-size:10px; letter-spacing:.16em;
      color:#f0dfb8; background:#121a13cc; padding:8px 10px; border-left:2px solid #d3b777; pointer-events:none; }
    .ippon-word { position:absolute; right:24px; top:18px; text-align:right; pointer-events:none;
      font:italic 600 clamp(24px,4vw,44px) Georgia,serif; letter-spacing:.12em; color:#fff1cf;
      text-shadow:0 3px 20px #000; }
    .ippon-caption { position:absolute; left:20px; bottom:16px; font-size:11px; color:#ffedc5;
      text-shadow:0 1px 5px #000; pointer-events:none; }
    .ippon-bottom { padding:16px 24px 18px; }
    .ippon-phases { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px; }
    .ippon-review .ippon-phases button { flex:1; min-width:88px; min-height:32px; padding:6px; font-size:11px;
      border:0; border-top:2px solid #344237; border-radius:0; color:#94a391; background:transparent; }
    .ippon-review .ippon-phases button[aria-current=true] { border-color:#d3b777; color:#f6dfad; }
    .ippon-transport { display:flex; align-items:center; gap:8px; }
    .ippon-transport input[type=range] { flex:1; min-width:60px; accent-color:#d3b777; }
    .ippon-time { font-size:11px; font-variant-numeric:tabular-nums; color:#abb7a6; width:64px; text-align:center; }
    .ippon-options { display:flex; align-items:center; flex-wrap:wrap; gap:10px 20px; margin-top:12px; }
    .ippon-options label { display:flex; align-items:center; gap:6px; font-size:11px; color:#b0bba9; }
    .ippon-options input { accent-color:#d3b777; }
    .ippon-note { font-size:11px; line-height:1.5; color:#a0ae99; margin:12px 0 0; }
    .ippon-note a { color:#d3b777; }
    .ippon-loading { position:absolute; inset:0; display:grid; place-items:center; background:#172018; color:#d3b777; }
    @media (max-width:600px) and (orientation:portrait) {
      .ippon-review #app { grid-template-rows:auto auto 1fr; }
      .ippon-review #main { padding:0 12px; }
      .ippon-review #stage { aspect-ratio:16/10; }
      .ippon-head { align-items:flex-start; flex-direction:column; gap:14px; padding:20px 12px 14px; }
      .ippon-head h1 { font-size:27px; }
      .ippon-tabs { width:100%; } .ippon-tabs button { flex:1; }
      .ippon-bottom { padding:12px; } .ippon-transport { flex-wrap:wrap; }
      .ippon-badge { top:10px; left:12px; padding:6px; font-size:8px; }
      .ippon-word { right:12px; top:12px; } .ippon-caption { left:12px; bottom:10px; font-size:9px; }
    }
    @media (max-height:520px) and (orientation:landscape) {
      .ippon-head { padding:8px 14px; } .ippon-head h1 { font-size:20px; margin:0; }
      .ippon-kicker { font-size:8px; } .ippon-review #main { padding:0 14px; }
      .ippon-review button { min-height:32px; padding:5px 13px; }
      .ippon-bottom { padding:6px 14px; } .ippon-phases { margin-bottom:5px; }
      .ippon-options { margin-top:6px; } .ippon-note { display:none; }
      .ippon-review #stage { min-height:130px; }
    }
  `;
  document.head.appendChild(style);
  const app = document.getElementById("app");
  const header = document.createElement("header");
  header.className = "ippon-head";
  header.innerHTML = `<div><div class="ippon-kicker">Kendo Game · étude du mouvement</div>
    <h1>Ippon & zanshin</h1></div><nav class="ippon-tabs" aria-label="Technique">
    ${Object.entries(names).map(([id, name]) => `<button data-technique="${id}" aria-pressed="false">${name}</button>`).join("")}</nav>`;
  app.prepend(header);
  const bottom = document.createElement("footer");
  bottom.className = "ippon-bottom";
  bottom.innerHTML = `<nav class="ippon-phases" aria-label="Étapes de la séquence">
    <button data-time="0">01 · Frappe</button><button data-time="0.95">02 · Dépassement</button>
    <button data-time="${passEnd}">03 · Pivot</button><button data-time="${turnEnd + 0.1}">04 · Zanshin</button>
    <button data-time="${returnStart + 0.8}">05 · Retour dos tourné</button><button data-time="${returnStart + 2.75}">06 · En place</button></nav>
    <div class="ippon-transport"><button id="ipponPlay" aria-label="Mettre en pause">Pause</button>
    <button id="ipponReplay">Rejouer</button><input id="ipponSeek" aria-label="Position dans l’animation" type="range" min="0" max="${duration}" step="0.01" value="0">
    <span class="ippon-time" id="ipponTime"></span><button id="ipponSpeed" aria-pressed="false">Ralenti ×0,35</button></div>
    <div class="ippon-options"><label><input id="ipponZoom" type="checkbox" checked>Zoom sur le frappeur</label>
    <label><input id="ipponLoop" type="checkbox" checked>Boucle</label>
    <label><input id="ipponMirror" type="checkbox">Sens inversé</label></div>
    <p class="ippon-note"><span id="ipponNote"></span> <a href="index.html">Maquette complète ↗</a></p>`;
  app.appendChild(bottom);
  const stage = document.getElementById("stage");
  stage.insertAdjacentHTML("beforeend", `<div class="ippon-badge">MAQUETTE ANIMÉE · 02</div>
    <div class="ippon-word" id="ipponWord"></div><div class="ippon-caption" id="ipponCaption"></div>
    <div class="ippon-loading" id="ipponLoading">Chargement du dojo…</div>`);
  const $ = id => document.getElementById(id);
  Object.assign(viewState, { viewMode: "jeu", showJoints: false, showArmour: true, isPlaying: false });
  Object.assign(sceneState, { sequence: "attack", attackerFacesRight: true, offsetX: 0 });
  if (!names[sceneState.attackId]) sceneState.attackId = "men";

  function localPose(pose) {
    const result = { ...pose };
    for (const key of ["rootX", "gripX", "rightAnkleX", "leftAnkleX"]) result[key] -= pose.rootX;
    return result;
  }

  // Les pieds se posent dans le monde. Le pied suiveur repart seulement une fois
  // l'avant posé ; le bassin continue, sans faire glisser les deux pieds ensemble.
  function steps(distance, stepLength) {
    const cycle = distance / stepLength;
    const n = Math.floor(cycle), p = cycle - n;
    const lead = clamp(p / 0.6), follow = clamp((p - 0.6) / 0.4);
    return { right: (n + smooth(lead)) * stepLength - distance,
      left: (n + smooth(follow)) * stepLength - distance,
      rightLift: Math.sin(Math.PI * lead) * 7,
      leftLift: Math.sin(Math.PI * follow) * 5 };
  }

  function sample(time) {
    const attack = currentAttack();
    const impact = (attack.impactFrame - 44) / 60;
    const release = impact + 10 / 60;
    // Court arrêt à l'impact, puis reprise : l'élan reste continu après la coupe.
    const frame = time <= impact ? 44 + time * 60
      : attack.impactFrame + Math.max(0, time - impact - 0.065) * 60;
    const writtenFrame = Math.min(attack.impactFrame + 10, frame);
    const written = interpolatePose(writtenFrame, attack.keyframeList);
    const releasePose = interpolatePose(attack.impactFrame + 10, attack.keyframeList);
    const base = localPose(releasePose);
    const endX = MOTODACHI_BASE_X + 155;
    const distance = endX - releasePose.rootX;
    const pass = clamp((time - passStart) / (passEnd - passStart));
    const travelled = distance * (1 - Math.pow(1 - pass, 1.65));
    const gait = steps(travelled, distance / 6);
    const pose = time < release + 0.065 ? localPose(written) : { ...base };
    const settle = smooth((pass - 0.82) / 0.18);
    const bodyRise = smooth(pass / 0.25);
    if (time >= release + 0.065) {
      pose.rootY = lerp(base.rootY, 90.5, bodyRise) - Math.sin(Math.PI * (travelled / (distance / 6) % 1)) * 1.3 * (1 - settle);
      pose.rightAnkleX = lerp(base.rightAnkleX, 17, settle) + gait.right;
      pose.leftAnkleX = lerp(base.leftAnkleX, -11, settle) + gait.left;
      pose.rightAnkleY = 6 + gait.rightLift * (1 - settle);
      pose.leftAnkleY = 9.2 + gait.leftLift * (1 - settle);
      pose.torsoLeanDegrees = lerp(base.torsoLeanDegrees, 5, bodyRise);
      pose.headTiltDegrees = 0;
      // Men conserve les bras hauts ; kote projette le centre ; dō finit bas.
      const finish = sceneState.attackId === "men" ? { x:33, y:138, angle:42 }
        : sceneState.attackId === "kote" ? { x:38, y:105, angle:12 }
        : { x:24, y:92, angle:-20 };
      const arms = smooth(pass / 0.42);
      pose.gripX = lerp(base.gripX, finish.x, arms);
      pose.gripY = lerp(base.gripY, finish.y, arms);
      pose.shinaiDegrees = lerp(base.shinaiDegrees, finish.angle, arms);
      // Abaisser le bassin sur les grands appuis pour conserver la longueur
      // réelle des jambes ; la résolution IK seule étirerait le tibia.
      const legRig = solveSkeleton(pose);
      let hipLimit = pose.rootY;
      const reach = (THIGH_LENGTH + SHIN_LENGTH) * 0.995;
      for (const side of ["left", "right"]) {
        const hip = legRig[side + "Hip"], ankle = legRig[side + "Foot"].ankle;
        const vertical = Math.sqrt(Math.max(0, reach * reach - Math.pow(hip.x - ankle.x, 2)));
        hipLimit = Math.min(hipLimit, ankle.y + vertical - (hip.y - pose.rootY));
      }
      pose.gripY -= pose.rootY - hipLimit;
      pose.rootY = hipLimit;
    }
    const turn = smooth((time - passEnd) / (turnEnd - passEnd));
    const guard = localPose(attack.keyframeList[0].pose);
    const guardBlend = smooth((time - passEnd - 0.10) / 0.60);
    if (time >= passEnd) {
      Object.assign(pose, blendPoses(pose, guard, guardBlend));
      // La pointe reprend la ligne du partenaire resté derrière.
      pose.shinaiDegrees = lerp(pose.shinaiDegrees, 15, guardBlend);
    }
    // Droite/gauche se lisent depuis le kendoka : sa droite vient au premier
    // plan, sa gauche passe derrière le partenaire. Le pivot prend le sens
    // opposé et ramène la trajectoire vers lui, au lieu du même miroir 2D.
    const exitSide = sceneState.attackId === "kote" ? -1 : 1;
    let root = time < release + 0.065 ? written.rootX : releasePose.rootX + travelled;
    let lateral = (written.lateralOffset || 0) * (1 - bodyRise)
      + exitSide * (48 - 24 * turn) * bodyRise;
    const returning = time >= returnStart;
    const homeProgress = smooth((time - returnStart) / returnSeconds);
    const walk = smooth((time - returnStart - 0.30) / 2.20);
    const arrival = smooth((time - returnStart - 0.30 - 2.20) / 0.40);
    let facing = turn < 0.5 ? 1 : -1;
    let ghostWeight = Math.min(turn, 1 - turn);
    if (returning) {
      root = lerp(endX, attack.keyframeList[0].pose.rootX, walk);
      lateral *= 1 - walk;
      const walkingPose = { ...guard, gripX:25, gripY:87, shinaiDegrees:8 };
      Object.assign(pose, blendPoses(pose, walkingPose, smooth((time - returnStart) / 0.45)));
      Object.assign(pose, blendPoses(pose, guard, arrival));
      const gait = Math.sin(Math.PI * walk) * Math.sin(endX * walk / 16);
      pose.rightAnkleX += gait * 8; pose.leftAnkleX -= gait * 8;
      pose.rightAnkleY += Math.max(0, gait) * 3; pose.leftAnkleY += Math.max(0, -gait) * 3;
      facing = arrival < 0.5 ? -1 : 1;
      ghostWeight = Math.min(arrival, 1 - arrival);
    }
    const closeUp = state.zoom ? smooth((time - passEnd + 0.15) / 0.85) : 0;
    const floorFraction = lerp(0.94, 1.30, closeUp * (1 - homeProgress));
    const zoomProgress = state.zoom ? smooth((time - impact) / (turnEnd - impact)) : 0;
    // Compenser la profondeur pour un même gros plan après Men et Kote.
    const actorDepthScale = 1 + lateral * LATERAL_SCALE_PER_CM;
    const wantedZoom = (1 + zoomProgress * 1.10) / lerp(1, actorDepthScale, closeUp);
    const rig = solveSkeleton(pose);
    const highest = Math.max(rig.shinaiTip.y, rig.headCenter.y + HEAD_RADIUS_VERTICAL)
      * (1 + lateral * LATERAL_SCALE_PER_CM) - lateral * LATERAL_DROP_PER_CM;
    // Garder de l'air au-dessus du shinai : le zoom peut continuer dès que les
    // mains redescendent pendant le pivot, sans couper la pointe du Men.
    const zoomLimit = 325 * (floorFraction - 0.08) / (highest + 8);
    return { pose, root, frame: writtenFrame, impact, turn, ghostWeight, returning, arrival, exitSide, floorFraction,
      zoom: lerp(1, Math.min(wantedZoom, Math.max(1, zoomLimit)), 1 - homeProgress), focus: lerp(180, root - 12, smooth((time - impact) / 0.95) * (1 - homeProgress)),
      lateral, passStart, passEnd, turnEnd,
      phase: returning ? arrival > 0 ? 5 : 4 : time < release + 0.065 ? 0 : time < passEnd ? 1 : time < turnEnd ? 2 : 3,
      facing };
  }

  function paintActor(pose, actor, ghostWeight = 0) {
    const skeleton = solveSkeleton(pose);
    const draw = (facesRight, opacity) => {
      context.save(); context.globalAlpha = opacity;
      const placed = { ...actor, facesRight,
        lateral:(actor.lateral || 0) * (actor.facesRight === facesRight ? 1 : -1),
        armOverMendare:armPassesOverMendare(skeleton, facesRight ? "right" : "left") };
      drawActor(placed, skeleton); context.restore();
    };
    if (ghostWeight > 0.001) draw(!actor.facesRight, ghostWeight);
    draw(actor.facesRight, 1 - ghostWeight);
    if (ghostWeight > 0.005) {
      context.save(); context.strokeStyle = `rgba(224,240,255,${ghostWeight * 0.56})`;
      const scale = 1 + (actor.lateral || 0) * (actor.facesRight ? 1 : -1) * LATERAL_SCALE_PER_CM;
      const drop = (actor.lateral || 0) * (actor.facesRight ? 1 : -1) * LATERAL_DROP_PER_CM;
      for (let rank = 0; rank < 3; rank++) {
        context.lineWidth = (3.5 - rank * 0.6) * scale; context.beginPath();
        for (let i = 0; i <= 8; i++) {
          const across = (i - 4) / 4;
          const x = actor.originX + across * (49 - rank * 4) * scale;
          const y = (72 + rank * 29 + Math.cos(across * Math.PI * 0.5) * 9) * scale - drop;
          if (i) context.lineTo(x,y); else context.moveTo(x,y);
        }
        context.stroke();
      }
      context.restore();
    }
    return skeleton;
  }

  function render() {
    if (!state.ready) return;
    const s = sample(state.time);
    viewState.currentFrame = s.frame;
    const width = canvas.width, height = canvas.height;
    const baseScale = Math.min(height / 325, width / 650);
    camera.scale = baseScale * s.zoom;
    camera.originX = width * 0.5 - s.focus * camera.scale;
    camera.originY = height * s.floorFraction;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = "#211c12";
    context.fillRect(0, 0, width, height);
    // Décor et sol reçoivent le même mouvement de caméra que les personnages.
    // Pas de plancher qui glisse indépendamment pendant le zoom.
    const backgroundScale = height / stageImage.height * s.zoom;
    const backgroundWidth = stageImage.width * backgroundScale;
    const backgroundX = width / 2 - backgroundWidth / 2 - (s.focus - 180) * camera.scale;
    const backgroundY = height * (s.floorFraction - 0.94 * s.zoom);
    context.save();
    if (state.mirrored) { context.translate(width, 0); context.scale(-1, 1); }
    for (let i = -1; i <= 1; i++) {
      context.save();
      const x = backgroundX + i * backgroundWidth;
      context.translate(x + (i ? backgroundWidth : 0), backgroundY);
      if (i) context.scale(-1, 1);
      context.drawImage(stageImage, 0, 0, backgroundWidth, height * s.zoom);
      context.restore();
    }
    context.fillStyle = "#07110c25";
    context.fillRect(0, 0, width, height);
    context.transform(camera.scale, 0, 0, -camera.scale, camera.originX, camera.originY);
    context.lineCap = "round"; context.lineJoin = "round";
    const defender = buildDefenderPose(Math.min(150, 44 + state.time * 60));
    // Le receveur se réoriente vers le frappeur après son passage.
    const defenderTurn = smooth((state.time - (passEnd - 0.20)) / 0.36);
    const defenderLocal = localPose(defender);
    if (s.returning) Object.assign(defenderLocal, blendPoses(defenderLocal, localPose(currentAttack().keyframeList[0].pose), smooth((state.time - returnStart) / 0.45)));
    const defenderFacing = s.returning ? s.arrival < 0.5 : defenderTurn >= 0.5;
    const defenderGhost = s.returning ? Math.min(s.arrival, 1 - s.arrival) : Math.min(defenderTurn, 1 - defenderTurn);
    const paintDefender = () => paintActor(defenderLocal, { originX:MOTODACHI_BASE_X - defender.rootX,
      facesRight:defenderFacing }, defenderGhost);
    const actor = { originX:s.root, facesRight:s.facing > 0, lateral:s.lateral * s.facing,
      bladeFlex:state.time < 1 ? bladeFlexAmount(s.frame) : 0 };
    // Même butée au contact que dans la maquette de référence.
    const target = toWorld({ originX:MOTODACHI_BASE_X, facesRight:false }, currentAttack().targetLocal(solveSkeleton(buildDefenderPose(s.frame))));
    if (state.time < s.impact + 0.15 && !currentAttack().cutsThrough) {
      clampBladeOnMen(s.pose, target.x - s.root, target.y);
    }
    // Le Kote contourne au fond : le partenaire doit réellement l'occulter.
    // Men et Dō contournent au premier plan et restent dessinés par-dessus.
    if (s.lateral >= 0) paintDefender();
    const skeleton = paintActor(s.pose, actor, s.ghostWeight);
    if (s.lateral < 0) paintDefender();
    if (state.time < s.impact + 0.3) {
      drawImpactEffects(s.frame, toWorld(actor, skeleton.rightFoot.ball), target, null);
    }
    context.restore();
    context.setTransform(1,0,0,1,0,0);
    // Le raccord de boucle se fait dans le noir, sans téléportation visible.
    const fade = state.loop && state.playing ? Math.max(clamp((state.time - duration + 0.45) / 0.45), 1 - clamp(state.time / 0.18)) : 0;
    if (fade > 0) { context.fillStyle = `rgba(16,23,19,${fade})`; context.fillRect(0,0,width,height); }
    $("ipponWord").textContent = state.time >= s.impact && state.time < 1.65 ? "IPPON" : s.phase === 3 && state.time < duration - 0.5 ? "ZANSHIN" : "";
    $("ipponCaption").textContent = ["La coupe", s.exitSide > 0 ? "Dépasser sur sa droite · ×1,5" : "Dépasser sur sa gauche · ×1,5",
      s.exitSide > 0 ? "Pivoter vers sa gauche" : "Pivoter vers sa droite", "Zanshin · présence maintenue", "Revenir à sa place · dos à l’adversaire", "Arrêt puis demi-tour · retour en garde"][s.phase];
    $("ipponTime").textContent = state.time.toFixed(1) + " / " + duration.toFixed(1).replace(".", ",") + " s";
    $("ipponSeek").value = state.time;
    document.querySelectorAll("[data-time]").forEach((button, i) => button.setAttribute("aria-current", String(i === s.phase)));
  }

  function updateControls() {
    $("ipponPlay").textContent = state.playing ? "Pause" : "Lecture";
    $("ipponPlay").setAttribute("aria-label", state.playing ? "Mettre en pause" : "Lire l’animation");
    $("ipponSpeed").setAttribute("aria-pressed", String(state.speed !== 1));
    $("ipponNote").textContent = notes[sceneState.attackId];
    document.querySelectorAll("[data-technique]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.technique === sceneState.attackId)));
  }
  function seek(time) { state.time = Math.max(0, Math.min(duration, time)); render(); }
  function select(id) {
    sceneState.attackId = id;
    state.time = 0; state.playing = true; state.last = null;
    history.replaceState(null, "", `?preview=ippon&attack=${id}&v=zanshin-3`);
    updateControls(); render();
  }
  document.querySelectorAll("[data-technique]").forEach(button => button.addEventListener("click", () => select(button.dataset.technique)));
  document.querySelectorAll("[data-time]").forEach(button => button.addEventListener("click", () => {
    state.playing = false; seek(Number(button.dataset.time)); updateControls();
  }));
  $("ipponPlay").onclick = () => { if (state.time >= duration) seek(0); state.playing = !state.playing; updateControls(); };
  $("ipponReplay").onclick = () => { seek(0); state.playing = true; updateControls(); };
  $("ipponSeek").oninput = event => { state.playing = false; seek(Number(event.target.value)); updateControls(); };
  $("ipponSpeed").onclick = () => { state.speed = state.speed === 1 ? 0.35 : 1; updateControls(); };
  $("ipponZoom").onchange = event => { state.zoom = event.target.checked; render(); };
  $("ipponLoop").onchange = event => { state.loop = event.target.checked; render(); };
  $("ipponMirror").onchange = event => { state.mirrored = event.target.checked; render(); };
  // Les raccourcis de la maquette complète ne pilotent pas cette chronologie.
  window.addEventListener("keydown", event => {
    if (event.target instanceof HTMLInputElement) return;
    if ([" ", "ArrowLeft", "ArrowRight", "Enter", "Backspace"].includes(event.key)) {
      event.preventDefault(); event.stopImmediatePropagation();
      if (event.key === " ") $("ipponPlay").click();
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        state.playing = false; seek(state.time + (event.key === "ArrowLeft" ? -1 : 1) / 60); updateControls();
      }
      if (event.key === "Enter") $("ipponReplay").click();
    }
  }, true);
  document.addEventListener("visibilitychange", () => { state.last = null; });
  window.ipponPreview = { render, seek, sample, state, duration,
    tick(timestamp) {
      const delta = state.last === null ? 0 : Math.min(0.1, (timestamp - state.last) / 1000);
      state.last = timestamp;
      if (state.ready && state.playing) {
        state.time += delta * state.speed;
        if (state.time >= duration) {
          if (state.loop) state.time %= duration;
          else { state.time = duration; state.playing = false; updateControls(); }
        }
      }
      render();
    }
  };
  // Ne pas faire partir l'animation avant les vignettes, même sur téléphone lent.
  Promise.all([stageImage, ...Object.values(pieceImages)].map(image => image.decode())).then(() => {
    state.ready = true; $("ipponLoading").remove(); resizeCanvas(); render();
  }).catch(() => { $("ipponLoading").textContent = "Le dojo n’a pas pu être chargé. Recharge la page."; });
  updateControls();
})();
