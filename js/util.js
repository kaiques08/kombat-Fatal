function drawPixelTempleBackground(ctx, w, h) {
  const px = 8;
  const floorY = h - 95;

  const block = (x, y, bw, bh, color) => {
    const sx = Math.floor(x / px) * px;
    const sy = Math.floor(y / px) * px;
    ctx.fillStyle = color;
    ctx.fillRect(sx, sy, Math.ceil(bw / px) * px, Math.ceil(bh / px) * px);
  };

  for (let y = 0; y < floorY; y += px) {
    const t = y / floorY;
    const r = Math.floor(35 + (120 - 35) * t);
    const g = Math.floor(28 + (95 - 28) * t);
    const b = Math.floor(55 + (70 - 55) * t);
    block(0, y, w, px, `rgb(${r},${g},${b})`);
  }

  block(760, 60, 48, 48, "#e8c86a");
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) {
        block(784 + dx * px, 84 + dy * px, px, px, "#f5e6a8");
      }
    }
  }

  block(0, floorY, w, h - floorY, "#3d3429");
  for (let x = 0; x < w; x += px * 3) {
    block(x, floorY, px * 2, px * 2, "#2a231c");
  }

  const pillarW = 5 * px;
  const pillarH = floorY - 140;
  const pillarY = 140;
  const colors = ["#6b5a45", "#5a4a3a", "#4a3d30"];
  for (let i = 0; i < 5; i++) {
    const x = 64 + i * 200;
    block(x, pillarY, pillarW, pillarH, colors[i % 3]);
    block(x - px, pillarY - px * 2, pillarW + px * 2, px * 2, "#7d6b52");
    block(x - px * 2, pillarY - px * 4, pillarW + px * 4, px * 2, "#8f7d62");
  }

  block(180, 100, w - 360, px * 2, "#5c4d3e");
  block(200, 72, w - 400, px * 4, "#4a3f35");
  ctx.fillStyle = "#3d3328";
  ctx.beginPath();
  ctx.moveTo(w / 2, 56);
  ctx.lineTo(160, 132);
  ctx.lineTo(w - 160, 132);
  ctx.closePath();
  ctx.fill();

  block(260, 132, w - 520, floorY - 132 - 40, "#3a3228");
  for (let gx = 280; gx < w - 280; gx += px * 4) {
    block(gx, 200, px, floorY - 200 - 48, "#2d2620");
  }

  block(0, floorY - px * 6, w, px * 6, "#4d4236");
  for (let sx = 0; sx < w; sx += px * 8) {
    block(sx, floorY - px * 2, px * 4, px * 2, "#3a3228");
  }
}

function rectangularCollisionArrow({ arrow, fighter }) {
  const pad = 4;
  return (
    arrow.x + arrow.w + pad >= fighter.position.x &&
    arrow.x - pad <= fighter.position.x + fighter.width &&
    arrow.y + arrow.h + pad >= fighter.position.y &&
    arrow.y - pad <= fighter.position.y + fighter.height
  );
}

function drawMeleeAttackVisual(ctx, fighter) {
  if (!fighter.isAttacking || fighter.isRangedAttack || fighter.dead) {
    return;
  }
  const x = fighter.attckBox.position.x;
  const y = fighter.attckBox.position.y;
  const w = fighter.attckBox.width;
  const h = fighter.attckBox.height;
  ctx.save();
  ctx.globalAlpha = 0.38;
  ctx.fillStyle =
    fighter.color === "blue"
      ? "rgba(96, 165, 250, 0.75)"
      : "rgba(248, 113, 113, 0.75)";
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 4, y + 3, Math.max(0, w - 12), 2);
  ctx.restore();
}

function drawGameArrow(ctx, arrow) {
  const len = Math.hypot(arrow.vx, arrow.vy) || 1;
  const nx = arrow.vx / len;
  const ny = arrow.vy / len;
  const cx = arrow.x + arrow.w / 2;
  const cy = arrow.y + arrow.h / 2;
  const shaft = 22;
  const perpX = -ny;
  const perpY = nx;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = "#8b7355";
  ctx.fillRect(-shaft / 2, -2, shaft, 4);
  ctx.fillStyle = "#c9a227";
  ctx.beginPath();
  ctx.moveTo(nx * 12 + perpX * 3, ny * 12 + perpY * 3);
  ctx.lineTo(nx * 12 - perpX * 3, ny * 12 - perpY * 3);
  ctx.lineTo(nx * 22, ny * 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e8dcc8";
  ctx.fillRect(-shaft / 2 + 4, -1, 6, 2);
  ctx.restore();
}

function checkStompCollision(stomper, victim) {
  if (stomper.dead || victim.dead) return false;
  if (stomper.isDodging || victim.isDodging) return false;
  if (stomper.velocity.y < -2) return false;
  const pad = 6;
  const hx =
    stomper.position.x + stomper.width > victim.position.x + pad &&
    stomper.position.x + pad < victim.position.x + victim.width;
  if (!hx) return false;
  const feet = stomper.position.y + stomper.height;
  const vTop = victim.position.y;
  const band = 52;
  if (feet < vTop - 4 || feet > vTop + band) return false;
  if (stomper.position.y > vTop + 40) return false;
  return true;
}

function rectangularCollision({ rectangle1, rectangle2 }) {
  return (
    rectangle1.attckBox.position.x + rectangle1.attckBox.width >=
      rectangle2.position.x &&
    rectangle1.attckBox.position.x <=
      rectangle2.position.x + rectangle2.width &&
    rectangle1.attckBox.position.y + rectangle1.attckBox.height >=
      rectangle2.position.y &&
    rectangle1.attckBox.position.y <= rectangle2.position.y + rectangle2.height
  );
}

function drawDragonLaserScene(ctx, canvasW, _canvasH, fx) {
  if (!fx || !fx.target || fx.target.dead) return;
  const t = fx.target;
  const faceX = t.position.x + t.width / 2;
  const faceY = t.position.y + 28;
  const f = fx.frame;
  const fromLeft = fx.fromLeft;
  const headY = 64;
  const headWorldX = fromLeft ? 8 : canvasW - 160;
  const mouthWorldX = fromLeft ? headWorldX + 155 : headWorldX - 5;
  const mouthWorldY = headY + 62;
  const appear = Math.min(1, f / 14);

  ctx.save();
  ctx.globalAlpha = 0.92 * appear;
  ctx.translate(headWorldX, headY);

  if (!fromLeft) {
    ctx.translate(152, 0);
    ctx.scale(-1, 1);
  }

  ctx.fillStyle = "#1a5c3a";
  ctx.beginPath();
  ctx.moveTo(0, 70);
  ctx.lineTo(20, 20);
  ctx.lineTo(70, 8);
  ctx.lineTo(130, 35);
  ctx.lineTo(145, 70);
  ctx.lineTo(120, 95);
  ctx.lineTo(55, 100);
  ctx.lineTo(10, 88);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#2d8f5a";
  ctx.beginPath();
  ctx.moveTo(25, 45);
  ctx.lineTo(95, 32);
  ctx.lineTo(118, 62);
  ctx.lineTo(75, 78);
  ctx.lineTo(28, 72);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc(88, 48, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(90, 46, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#7f1d1d";
  ctx.beginPath();
  ctx.moveTo(130, 62);
  ctx.lineTo(168, 58);
  ctx.lineTo(172, 72);
  ctx.lineTo(132, 78);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  if (f > 16) {
    const laserT = Math.min(1, (f - 16) / 26);
    const ex = mouthWorldX + (faceX - mouthWorldX) * laserT;
    const ey = mouthWorldY + (faceY - mouthWorldY) * laserT;

    ctx.save();
    ctx.globalAlpha = appear;
    ctx.strokeStyle = "rgba(250, 204, 21, 0.35)";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(mouthWorldX, mouthWorldY);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = "#fef9c3";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(mouthWorldX, mouthWorldY);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mouthWorldX, mouthWorldY);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    if (laserT >= 0.98) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
      ctx.beginPath();
      ctx.arc(faceX, faceY, 18 + Math.sin(f * 0.4) * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(251, 191, 36, 0.6)";
      ctx.beginPath();
      ctx.arc(faceX, faceY, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

//Determine Winner
function determineWinner({ player, enemy }) {
  document.querySelector("#displayText").style.display = "flex";
  if (player.health === enemy.health) {
    console.log("Tie");
    document.querySelector("#displayText").innerHTML = "Tie";
  } else if (player.health > enemy.health) {
    console.log("Player 1 Wins");
    document.querySelector("#displayText").innerHTML = "Player 1 Wins!";
  } else if (player.health < enemy.health) {
    console.log("Player 2 Wins!");
    document.querySelector("#displayText").innerHTML = "Player 2 Wins!";
  }
}

// Timer Function
let timer = 60;
function decreaseTimer() {
  //Infinite loop but stops after certain amount of time
  if (timer > 0) {
    setTimeout(decreaseTimer, 1000);
    console.log(timer);
    timer--;
    document.querySelector("#timer").innerHTML = timer;
  }

  if (timer === 0) {
    determineWinner({ player, enemy });
  }
}
