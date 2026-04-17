/* This file holds the Classes for the Game */

/* global canvas */

// Sprite Class - is any game image (static object or character)
class Sprite {
  constructor({
    position,
    imageSrc,
    scale = 1,
    framesMax = 1,
    offset = { x: 0, y: 0 },
  }) {
    this.position = position;
    this.height = 150;
    this.width = 50;
    this.image = new Image(); // Creates new Image within JS Property
    this.image.src = imageSrc; // Sets Img src to the image being passed in
    this.scale = scale; // How much image should scale
    this.framesMax = framesMax; // Handle Frames and background images
    this.framesCurrent = 0;
    this.framesElapsed = 0;
    this.framesHold = 5; // This will change speed of frames
    this.offset = offset;
  }

  //Draw
  draw() {
    c.drawImage(
      this.image,
      // Croping Shop Image
      this.framesCurrent * (this.image.width / this.framesMax),
      0,
      this.image.width / this.framesMax,
      this.image.height,
      // Placing image
      this.position.x - this.offset.x,
      this.position.y - this.offset.y,
      // Scaling Image
      (this.image.width / this.framesMax) * this.scale,
      this.image.height * this.scale
    );
  }

  animateFrames() {
    this.framesElapsed++; // for every frame iteration it increases
    if (this.framesElapsed % this.framesHold === 0) {
      if (this.framesCurrent < this.framesMax - 1) {
        this.framesCurrent++;
      } else {
        this.framesCurrent = 0;
      }
    }
  }

  // Call update when I want things to start moving or updating postion
  update() {
    this.draw();
    this.animateFrames();
    // this.framesElapsed++; // for every frame iteration it increases
    // if (this.framesElapsed % this.framesHold === 0) {
    //   if (this.framesCurrent < this.framesMax - 1) {
    //     this.framesCurrent++;
    //   } else {
    //     this.framesCurrent = 0;
    //   }
    // }
  }
}

// Fighter Class - fighter object (extends Sprite class to use some of those methods)
class Fighter extends Sprite {
  constructor({
    position,
    velocity,
    color = "red",
    imageSrc,
    scale = 1,
    framesMax = 1,
    offset = { x: 0, Y: 0 },
    sprites,
    attackBox = { offset: {}, width: undefined, height: undefined, facingRef: 1 },
    bowAttackWhenAir = false,
    attackFramesHold = 5,
  }) {
    super({
      position,
      imageSrc,
      scale,
      framesMax,
      offset,
    });
    // this.position = position;
    this.velocity = velocity;
    this.width = 50;
    this.height = 150;
    this.lastKey;
    this.attckBox = {
      position: {
        x: this.position.x,
        y: this.position.y,
      },
      offset: attackBox.offset,
      width: attackBox.width,
      height: attackBox.height,
    };
    this.attackBoxFacingRef = attackBox.facingRef ?? 1;
    this.color = color;
    this.isAttacking;
    this.health = 100;
    //   Moved Frames
    this.framesCurrent = 0;
    this.framesElapsed = 0;
    this.framesHold = 5; // This will change speed of frames
    this.attackFramesHold = attackFramesHold;
    this.bowAttackWhenAir = bowAttackWhenAir;
    this.isRangedAttack = false;
    this.arrowSpawned = false;
    this.facing = 1;
    this.jumpMax = 3;
    this.jumpsLeft = 3;
    this.comboCount = 1;
    this.comboRenewTimer = 0;
    this.isDodging = false;
    this.dodgeFramesLeft = 0;
    this.dodgeCooldown = 0;
    this.dodgeSpeed = 9;
    this.stompCooldown = 0;
    this.hitStreak = 0;
    this.sprites = sprites; // holds all sprites for fighter
    this.dead = false;

    // loop through sprites object
    for (const sprite in sprites) {
      sprites[sprite].image = new Image();
      sprites[sprite].image.src = sprites[sprite].imageSrc;
    }
    console.log(this.sprites);
  }

  isOnGround() {
    return this.position.y + this.height >= canvas.height - 95;
  }

  syncAttackBoxPosition() {
    const ox = this.attckBox.offset.x;
    const oy = this.attckBox.offset.y;
    const w = this.attckBox.width;
    if (this.facing === this.attackBoxFacingRef) {
      this.attckBox.position.x = this.position.x + ox;
    } else {
      this.attckBox.position.x = this.position.x - ox - w + this.width;
    }
    this.attckBox.position.y = this.position.y + oy;
  }

  draw() {
    super.draw();
    if (this.bowAttackWhenAir && this.isAttacking && this.isRangedAttack) {
      this.drawBowOverlay();
    }
  }

  drawBowOverlay() {
    const sx = this.position.x - 35;
    const sy = this.position.y + 40;
    c.strokeStyle = "#6b4a2a";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(sx, sy + 18, 22, 0.6, Math.PI - 0.6);
    c.stroke();
    c.strokeStyle = "#8b7355";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(sx - 16, sy + 18);
    c.lineTo(sx + 16, sy + 18);
    c.stroke();
  }

  animateFrames() {
    const inAttack =
      this.image === this.sprites.attack1.image && this.isAttacking;
    const hold = inAttack ? this.attackFramesHold : this.framesHold;
    this.framesElapsed++;
    if (this.framesElapsed % hold === 0) {
      if (this.framesCurrent < this.framesMax - 1) {
        this.framesCurrent++;
      } else {
        this.framesCurrent = 0;
      }
    }
  }

  // Call update when I want things to start moving or updating postion
  update() {
    if (this.dodgeCooldown > 0) {
      this.dodgeCooldown--;
    }
    if (this.comboRenewTimer > 0) {
      this.comboRenewTimer--;
    }
    if (this.stompCooldown > 0) {
      this.stompCooldown--;
    }

    // Draw and Animate frames
    this.draw();
    if (!this.dead) {
      this.animateFrames();
    }

    if (this.isDodging) {
      this.position.x += this.facing * this.dodgeSpeed;
      this.dodgeFramesLeft--;
      if (this.dodgeFramesLeft <= 0) {
        this.isDodging = false;
        this.dodgeCooldown = 42;
      }
    }

    this.position.y += this.velocity.y;
    if (!this.isDodging) {
      this.position.x += this.velocity.x;
    }

    // Handle Gravity
    if (this.position.y + this.height + this.velocity.y >= canvas.height - 95) {
      this.velocity.y = 0;
      this.position.y = 331.0999;
      this.jumpsLeft = this.jumpMax;
    } else {
      this.velocity.y += gravity;
    }

    if (this.position.x < 0) {
      this.position.x = 0;
    }
    if (this.position.x + this.width > canvas.width) {
      this.position.x = canvas.width - this.width;
    }

    this.syncAttackBoxPosition();

    // console.log(this.position.y);
  }

  tryDodge() {
    if (this.dead || this.isDodging || this.dodgeCooldown > 0) {
      return false;
    }
    this.isAttacking = false;
    this.isRangedAttack = false;
    this.isDodging = true;
    this.dodgeFramesLeft = 16;
    this.image = this.sprites.run.image;
    this.framesMax = this.sprites.run.framesMax;
    this.framesCurrent = 0;
    return true;
  }

  attack() {
    if (this.isDodging) {
      return;
    }
    if (this.bowAttackWhenAir && !this.isOnGround()) {
      this.isRangedAttack = true;
    } else {
      this.isRangedAttack = false;
    }
    if (this.comboRenewTimer > 0) {
      this.comboCount = Math.min(this.comboCount + 1, 3);
    } else {
      this.comboCount = 1;
    }
    this.arrowSpawned = false;
    this.switchSprite("attack1");
    this.isAttacking = true;
  }

  takeHit(amt) {
    if (this.isDodging) {
      return;
    }
    this.hitStreak = 0;
    this.comboRenewTimer = 0;
    this.comboCount = 1;
    // this.switchSprite("takeHit");
    //this.health -= 20;
    this.health -= amt;

    if (this.health <= 0) {
      this.switchSprite("death");
    } else {
      this.switchSprite("takeHit");
    }
  }

  // Responsible for switching between different sprites
  switchSprite(sprite) {
    // Handle if dead
    if (this.image === this.sprites.death.image) {
      if (this.framesCurrent === this.sprites.death.framesMax - 1)
        this.dead = true;
      return;
    }
    //Overriding all other animations with the attack animation
    if (
      this.image === this.sprites.attack1.image &&
      this.framesCurrent < this.sprites.attack1.framesMax - 1
    )
      return;
    if (
      this.image === this.sprites.takeHit.image &&
      this.framesCurrent < this.sprites.takeHit.framesMax - 1
    )
      // Override when fighter gets hit
      return;
    switch (sprite) {
      case "idle":
        // Allows it to siwtch over to this sprite just onceW
        if (this.image !== this.sprites.idle.image) {
          this.image = this.sprites.idle.image;
          this.framesMax = this.sprites.idle.framesMax;
          this.framesCurrent = 0;
        }
        break;
      case "run":
        if (this.image !== this.sprites.run.image) {
          this.image = this.sprites.run.image;
          this.framesMax = this.sprites.run.framesMax;
          this.framesCurrent = 0;
        }
        break;
      case "jump":
        if (this.image !== this.sprites.jump.image) {
          this.image = this.sprites.jump.image;
          this.framesMax = this.sprites.jump.framesMax;
          this.framesCurrent = 0;
        }
        break;
      case "fall":
        if (this.image !== this.sprites.fall.image) {
          this.image = this.sprites.fall.image;
          this.framesMax = this.sprites.fall.framesMax;
          this.framesCurrent = 0;
        }
        break;
      case "attack1":
        if (this.image !== this.sprites.attack1.image) {
          this.image = this.sprites.attack1.image;
          this.framesMax = this.sprites.attack1.framesMax;
          this.framesCurrent = 0;
        }
        break;
      case "takeHit":
        if (this.image !== this.sprites.takeHit.image) {
          this.image = this.sprites.takeHit.image;
          this.framesMax = this.sprites.takeHit.framesMax;
          this.framesCurrent = 0;
        }
        break;
      case "death":
        if (this.image !== this.sprites.death.image) {
          this.image = this.sprites.death.image;
          this.framesMax = this.sprites.death.framesMax;
          this.framesCurrent = 0;
        }
        break;
    }
  }
}
