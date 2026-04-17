/*

To-Do List for Fighting Game
- x Project Setup
- x Move Characters with Event Listeners
- Attacks
- Health Bar Interface
- Game Timers and Game Over

*/

// Create Canvas and make it 2d
const canvas = document.querySelector("canvas");
const c = canvas.getContext("2d"); //set 2d or 3d (demensions in game)
// Create Canvas width and height
canvas.width = 1024; // 16 x 9 ratio
canvas.height = 576;

c.imageSmoothingEnabled = false;

function fitCanvasToWindow() {
  const innerW = window.innerWidth;
  const innerH = window.innerHeight;
  const cw = canvas.width;
  const ch = canvas.height;
  const scale = Math.min(innerW / cw, innerH / ch);
  canvas.style.width = `${cw * scale}px`;
  canvas.style.height = `${ch * scale}px`;
}

fitCanvasToWindow();
window.addEventListener("resize", fitCanvasToWindow);

c.fillRect(0, 0, canvas.width, canvas.height);

// global gravity varibale
const gravity = 0.7;

const gameArrows = [];

// Player Sprite
const player = new Fighter({
  position: {
    x: 0,
    y: 0,
  },
  velocity: {
    x: 0,
    y: 0,
  },
  offset: {
    x: 0,
    y: 0,
  },
  imageSrc: "img/samuraiMack/diddy.png",
  framesMax: 8,
  scale: 2.5,
  offset: {
    x: 215,
    y: 157,
  },
  sprites: {
    idle: {
      imageSrc: "./img/samuraiMack/Idle.png",
      framesMax: 8,
    },
    run: {
      imageSrc: "./img/samuraiMack/Run.png",
      framesMax: 8,
    },
    jump: {
      imageSrc: "./img/samuraiMack/Jump.png",
      framesMax: 2,
    },
    fall: {
      imageSrc: "./img/samuraiMack/Fall.png",
      framesMax: 2,
    },
    attack1: {
      imageSrc: "./img/samuraiMack/Attack1.png",
      framesMax: 6,
    },
    takeHit: {
      imageSrc: "./img/samuraiMack/Take Hit - white silhouette.png",
      framesMax: 4,
    },
    death: {
      imageSrc: "./img/samuraiMack/Death.png",
      framesMax: 6,
    },
  },
  attackBox: {
    offset: { x: 126, y: 64 },
    width: 62,
    height: 22,
    facingRef: 1,
  },
  bowAttackWhenAir: true,
});

// Enemy Sprite
const enemy = new Fighter({
  position: {
    x: 400,
    y: 100,
  },
  velocity: {
    x: 0,
    y: 0,
  },
  color: "blue",
  offset: {
    x: -50,
    y: 0,
  },
  imageSrc: "img/kenji/Epstein-Idle.png",
  framesMax: 4,
  scale: 2.5,
  offset: {
    x: 215,
    y: 167,
  },
  sprites: {
    idle: {
      imageSrc: "img/kenji/Epstein-Idle.png",
      framesMax: 4,
    },
    run: {
      imageSrc: "img/kenji/Epstein-Run.png",
      framesMax: 8,
    },
    jump: {
      imageSrc: "img/kenji/Epstein-Jump.png",
      framesMax: 2,
    },
    fall: {
      imageSrc: "img/kenji/Epstein-Fall.png",
      framesMax: 2,
    },
    attack1: {
      imageSrc: "./img/kenji/Attack1.png",
      framesMax: 4,
    },
    takeHit: {
      imageSrc: "./img/kenji/Take Hit.png",
      framesMax: 3,
    },
    death: {
      imageSrc: "img/kenji/Epstein-Death.png",
      framesMax: 7,
    },
  },
  attackBox: {
    offset: { x: -88, y: 64 },
    width: 62,
    height: 22,
    facingRef: -1,
  },
  bowAttackWhenAir: true,
  attackFramesHold: 14,
});

enemy.facing = -1;

console.log(player);
console.log(enemy);

// Keys
const keys = {
  a: {
    pressed: false,
  },
  d: {
    pressed: false,
  },
  ArrowRight: {
    pressed: false,
  },
  ArrowLeft: {
    pressed: false,
  },
};

let dragonLaserEffect = null;

function updateHealthBarFor(victim) {
  if (victim === enemy) {
    document.querySelector("#enemyHealth").style.width = enemy.health + "%";
  } else {
    document.querySelector("#playerHealth").style.width = player.health + "%";
  }
}

function startDragonLaserEffect(target, attacker) {
  dragonLaserEffect = {
    frame: 0,
    target,
    fromLeft: attacker.position.x < target.position.x + target.width * 0.45,
    bonusDealt: false,
  };
}

function dealDamageFrom(attacker, victim, amount) {
  victim.takeHit(amount);
  updateHealthBarFor(victim);
  if (victim.dead) {
    attacker.hitStreak = 0;
    return;
  }
  attacker.hitStreak++;
  if (attacker.hitStreak >= 3) {
    startDragonLaserEffect(victim, attacker);
    attacker.hitStreak = 0;
  }
}

function getArrowVelocity(fighter) {
  let dx = 0;
  let dy = 0;
  const sp = 13;
  if (fighter === player) {
    if (keys.d.pressed && player.lastKey === "d") dx = 1;
    else if (keys.a.pressed && player.lastKey === "a") dx = -1;
    if (dx === 0 && player.velocity.y < -1) dy = -1;
    else if (dx === 0 && player.velocity.y > 1) dy = 1;
  } else {
    if (keys.ArrowRight.pressed && enemy.lastKey === "ArrowRight") dx = 1;
    else if (keys.ArrowLeft.pressed && enemy.lastKey === "ArrowLeft") dx = -1;
    if (dx === 0 && enemy.velocity.y < -1) dy = -1;
    else if (dx === 0 && enemy.velocity.y > 1) dy = 1;
  }
  if (dx === 0 && dy === 0) {
    dx = fighter.facing;
  }
  const len = Math.hypot(dx, dy) || 1;
  return { vx: (dx / len) * sp, vy: (dy / len) * sp };
}

function tryApplyStomp(attacker, victim) {
  if (!checkStompCollision(attacker, victim)) return false;
  if (attacker.stompCooldown > 0) return false;
  dealDamageFrom(attacker, victim, 9);
  attacker.stompCooldown = 28;
  attacker.velocity.y = -4;
  return true;
}

function trySpawnAirArrows() {
  if (
    player.isAttacking &&
    player.isRangedAttack &&
    !player.arrowSpawned &&
    player.framesCurrent === 4
  ) {
    const v = getArrowVelocity(player);
    const cx = player.position.x + player.width / 2;
    const cy = player.position.y + player.height / 3;
    gameArrows.push({
      x: cx + v.vx * 0.45 - 8,
      y: cy + v.vy * 0.45 - 8,
      vx: v.vx,
      vy: v.vy,
      w: 16,
      h: 16,
      fromPlayer: true,
    });
    player.arrowSpawned = true;
  }
  if (
    enemy.isAttacking &&
    enemy.isRangedAttack &&
    !enemy.arrowSpawned &&
    enemy.framesCurrent === 2
  ) {
    const v = getArrowVelocity(enemy);
    const cx = enemy.position.x + enemy.width / 2;
    const cy = enemy.position.y + enemy.height / 3;
    gameArrows.push({
      x: cx + v.vx * 0.45 - 8,
      y: cy + v.vy * 0.45 - 8,
      vx: v.vx,
      vy: v.vy,
      w: 16,
      h: 16,
      fromPlayer: false,
    });
    enemy.arrowSpawned = true;
  }
}

decreaseTimer();

// Infinite loop to start animation
function animate() {
  window.requestAnimationFrame(animate);
  c.fillStyle = "black";
  c.fillRect(0, 0, canvas.width, canvas.height);
  drawPixelTempleBackground(c, canvas.width, canvas.height);

  player.velocity.x = 0;
  enemy.velocity.x = 0;

  if (keys.a.pressed && player.lastKey === "a") {
    player.velocity.x = -5;
    player.facing = -1;
  } else if (keys.d.pressed && player.lastKey === "d") {
    player.velocity.x = 5;
    player.facing = 1;
  }

  if (keys.ArrowLeft.pressed && enemy.lastKey === "ArrowLeft") {
    enemy.velocity.x = -5;
    enemy.facing = -1;
  } else if (keys.ArrowRight.pressed && enemy.lastKey === "ArrowRight") {
    enemy.velocity.x = 5;
    enemy.facing = 1;
  }

  player.update();
  enemy.update();

  drawMeleeAttackVisual(c, player);
  drawMeleeAttackVisual(c, enemy);

  if (!tryApplyStomp(player, enemy)) {
    tryApplyStomp(enemy, player);
  }

  for (let i = gameArrows.length - 1; i >= 0; i--) {
    const ar = gameArrows[i];
    ar.x += ar.vx;
    ar.y += ar.vy;
    drawGameArrow(c, ar);
    if (
      ar.x < -100 ||
      ar.x > canvas.width + 100 ||
      ar.y < -100 ||
      ar.y > canvas.height + 100
    ) {
      gameArrows.splice(i, 1);
      continue;
    }
    if (
      ar.fromPlayer &&
      !enemy.dead &&
      !enemy.isDodging &&
      rectangularCollisionArrow({ arrow: ar, fighter: enemy })
    ) {
      dealDamageFrom(player, enemy, 14);
      gameArrows.splice(i, 1);
    } else if (
      !ar.fromPlayer &&
      !player.dead &&
      !player.isDodging &&
      rectangularCollisionArrow({ arrow: ar, fighter: player })
    ) {
      dealDamageFrom(enemy, player, 14);
      gameArrows.splice(i, 1);
    }
  }

  trySpawnAirArrows();

  if (!player.isDodging) {
    if (keys.a.pressed && player.lastKey === "a") {
      player.switchSprite("run");
    } else if (keys.d.pressed && player.lastKey === "d") {
      player.switchSprite("run");
    } else {
      player.switchSprite("idle");
    }

    if (player.velocity.y < 0) {
      player.switchSprite("jump");
    } else if (player.velocity.y > 0) {
      player.switchSprite("fall");
    }
  } else {
    player.switchSprite("run");
  }

  if (!enemy.isDodging) {
    if (keys.ArrowLeft.pressed && enemy.lastKey === "ArrowLeft") {
      enemy.switchSprite("run");
    } else if (keys.ArrowRight.pressed && enemy.lastKey === "ArrowRight") {
      enemy.switchSprite("run");
    } else {
      enemy.switchSprite("idle");
    }

    if (enemy.velocity.y < 0) {
      enemy.switchSprite("jump");
    } else if (enemy.velocity.y > 0) {
      enemy.switchSprite("fall");
    }
  } else {
    enemy.switchSprite("run");
  }

  /* Detect Collision */

  if (
    rectangularCollision({ rectangle1: player, rectangle2: enemy }) &&
    player.isAttacking &&
    !player.isRangedAttack &&
    !enemy.isDodging &&
    player.framesCurrent === 4
  ) {
    const dmg = 7 + player.comboCount * 8;
    dealDamageFrom(player, enemy, dmg);
    player.comboRenewTimer = 52;
    player.isAttacking = false;
  }

  if (
    player.isAttacking &&
    !player.isRangedAttack &&
    player.framesCurrent === 4
  ) {
    player.isAttacking = false;
  }

  if (
    player.isAttacking &&
    player.isRangedAttack &&
    player.framesCurrent === player.sprites.attack1.framesMax - 1
  ) {
    player.isAttacking = false;
    player.isRangedAttack = false;
  }

  if (
    rectangularCollision({ rectangle1: enemy, rectangle2: player }) &&
    enemy.isAttacking &&
    !enemy.isRangedAttack &&
    !player.isDodging
  ) {
    const dmg = 7 + enemy.comboCount * 8;
    dealDamageFrom(enemy, player, dmg);
    enemy.comboRenewTimer = 52;
    enemy.isAttacking = false;
  }

  if (enemy.isAttacking && !enemy.isRangedAttack && enemy.framesCurrent === 2) {
    enemy.isAttacking = false;
  }

  if (
    enemy.isAttacking &&
    enemy.isRangedAttack &&
    enemy.framesCurrent === enemy.sprites.attack1.framesMax - 1
  ) {
    enemy.isAttacking = false;
    enemy.isRangedAttack = false;
  }

  if (dragonLaserEffect) {
    const fx = dragonLaserEffect;
    if (!fx.target || fx.target.dead) {
      dragonLaserEffect = null;
    } else {
      if (fx.frame === 44 && !fx.bonusDealt) {
        fx.target.takeHit(18);
        fx.bonusDealt = true;
        updateHealthBarFor(fx.target);
      }
      drawDragonLaserScene(c, canvas.width, canvas.height, fx);
      fx.frame++;
      if (fx.frame > 105) {
        dragonLaserEffect = null;
      }
    }
  }

  if (enemy.health <= 0 || player.health <= 0) {
    determineWinner({ player, enemy });
  }
}

animate(); // Start the Animation

window.addEventListener("keydown", (event) => {
  if (!player.dead) {
    switch (event.key) {
      // ASDW Keys
      case "d":
        keys.d.pressed = true;
        player.lastKey = "d";
        break;

      case "a":
        keys.a.pressed = true;
        player.lastKey = "a";
        break;

      case "w":
        if (event.repeat) break;
        if (player.jumpsLeft > 0) {
          player.velocity.y -= 11;
          player.jumpsLeft--;
        }
        player.lastKey = "w";
        break;
      case "s":
        if (event.repeat) break;
        if (player.jumpsLeft > 0) {
          player.velocity.y -= 11;
          player.jumpsLeft--;
        }
        player.lastKey = "s";
        break;
      case "Shift":
        if (event.repeat) break;
        player.tryDodge();
        break;
      // case " ":
      //   if (event.key === " " && !player.isAttacking) {
      //     player.attack();
      //   }
    }
  }

  if (!enemy.dead) {
    switch (event.key) {
      // Arrow keys
      case "ArrowRight":
        keys.ArrowRight.pressed = true;
        enemy.lastKey = "ArrowRight";
        break;

      case "ArrowLeft":
        keys.ArrowLeft.pressed = true;
        enemy.lastKey = "ArrowLeft";
        break;

      case "ArrowUp":
        if (event.repeat) break;
        if (enemy.jumpsLeft > 0) {
          enemy.velocity.y -= 11;
          enemy.jumpsLeft--;
        }
        break;
      case "Control":
        if (event.repeat) break;
        enemy.tryDodge();
        break;
      case "ArrowDown":
        //enemy.velocity.y = -10;
        //enemy.isAttacking = true;
        if (event.key === "ArrowDown" && !enemy.isAttacking && !enemy.isDodging) {
          enemy.attack();
        }
        enemy.lastKey = "ArrowRight";
        break;
    }
  }

  console.log(event.key);
});

window.addEventListener("keyup", (event) => {
  if (!player.dead) {
    switch (event.key) {
      case "d":
        keys.d.pressed = false;
        break;

      case "a":
        //player.velocity.x = 0;
        keys.a.pressed = false;
        break;
      // Attack Keys
      case " ":
        if (
          event.key === " " &&
          !player.isAttacking &&
          !player.isDodging
        ) {
          player.attack();
        }
      // case " ":
      //   player.attack();
      //   break;
    }
  }

  if (!enemy.dead) {
    switch (event.key) {
      case "ArrowRight":
        keys.ArrowRight.pressed = false;
        enemy.lastKey = "ArrowRight";
        break;

      case "ArrowLeft":
        keys.ArrowLeft.pressed = false;
        enemy.lastKey = "ArrowLeft";
        break;
      case "ArrowDown":
        //enemy.velocity.y = -10;
        enemy.isAttacking = false;
        break;
    }
  }
  console.log(event.key);
});
