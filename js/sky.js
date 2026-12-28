/**
 * Interactive Celestial Sky Canvas:
 * - Multi-depth twinkling starfield & shooting stars
 * - Click-to-launch fireworks (standard bursts + heart-shaped bursts)
 * - Golden stardust pointer trail
 * - Larger floating 2027 Wish Lanterns
 * - Random romantic starlight vignettes: Scooty Ride, Amusement Park, Hand Holding
 */
(function () {
  "use strict";

  window.NewYearKeepsake = window.NewYearKeepsake || {};

  const canvas = document.getElementById("sky-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let prefersReducedMotion = reducedMotionQuery.matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let celebrationActive = false;
  let celebrationCooldown = 0;
  let shootingStarCooldown = 4.5;

  // Random romantic sky vignettes
  const VIGNETTE_TYPES = ["scooty", "park", "hands"];
  let activeVignette = null;
  let vignetteCooldown = 3.2;
  let lastVignetteType = "";

  const stars = [];
  const particles = [];
  const shootingStars = [];
  const lanterns = [];

  const PALETTE = [
    "#f7dfa8",
    "#e7be72",
    "#f2b7ad",
    "#fff4da",
    "#b8cbff",
  ];

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function resize() {
    if (!canvas || !ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStarfield();
  }

  function buildStarfield() {
    stars.length = 0;
    const count = Math.min(180, Math.max(75, Math.floor((width * height) / 9500)));
    for (let i = 0; i < count; i += 1) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: rand(0.5, 1.85),
        alpha: rand(0.25, 0.9),
        speed: rand(0.6, 2.2),
        phase: rand(0, Math.PI * 2),
        tint: Math.random() > 0.8 ? "#f5dfb2" : "#e7edff",
      });
    }
  }

  function spawnSparkBurst(x, y, style = "burst") {
    if (prefersReducedMotion) return;

    const audio = window.NewYearKeepsake.Audio;
    if (audio) audio.playFireworkSparkle();

    if (style === "heart") {
      const count = 64;
      const scale = Math.min(width, height) * 0.0085;
      for (let i = 0; i < count; i += 1) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );
        const speedJitter = rand(0.88, 1.12);
        particles.push({
          x,
          y,
          vx: hx * scale * 0.34 * speedJitter,
          vy: hy * scale * 0.34 * speedJitter,
          life: 1,
          decay: rand(0.011, 0.016),
          size: rand(1.7, 3.1),
          color: i % 3 === 0 ? "#f7dfa8" : "#f29d98",
          gravity: 0.025,
          drag: 0.97,
        });
      }
      return;
    }

    const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    const secondary = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    const count = 52;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + rand(-0.08, 0.08);
      const speed = rand(1.6, 6.2);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: rand(0.012, 0.022),
        size: rand(1.4, 2.8),
        color: i % 2 === 0 ? color : secondary,
        gravity: 0.055,
        drag: 0.968,
      });
    }
  }

  function spawnStardust(x, y) {
    if (prefersReducedMotion || particles.length > 420) return;
    particles.push({
      x: x + rand(-4, 4),
      y: y + rand(-4, 4),
      vx: rand(-0.35, 0.35),
      vy: rand(-0.6, 0.25),
      life: 0.85,
      decay: 0.028,
      size: rand(0.9, 1.9),
      color: "#f5dfb2",
      gravity: 0.008,
      drag: 0.98,
    });
  }

  function spawnShootingStar() {
    if (prefersReducedMotion) return;
    shootingStars.push({
      x: rand(width * 0.15, width * 0.85),
      y: rand(20, height * 0.32),
      vx: rand(6, 10) * (Math.random() > 0.5 ? 1 : -1),
      vy: rand(2.5, 4.5),
      life: 1,
    });
  }

  function spawnLantern(label = "") {
    if (!width || !height) return;
    lanterns.push({
      x: rand(width * 0.12, width * 0.88),
      y: height + 36,
      vy: rand(0.45, 0.82),
      swayPhase: rand(0, Math.PI * 2),
      swayAmp: rand(0.25, 0.58),
      // Larger warm glowing lanterns
      scale: rand(1.08, 1.44),
      label: label ? label.slice(0, 32) : "",
      alpha: 0.95,
    });
    if (lanterns.length > 18) {
      lanterns.shift();
    }
  }

  /* ------------------------------------------------------------------------
     Random Romantic Vignettes (Scooty Ride, Amusement Park, Hand Holding)
     ------------------------------------------------------------------------ */

  function triggerScene(sceneType) {
    if (prefersReducedMotion || !width || !height) return;
    const type = VIGNETTE_TYPES.includes(sceneType)
      ? sceneType
      : VIGNETTE_TYPES[Math.floor(Math.random() * VIGNETTE_TYPES.length)];
    lastVignetteType = type;

    const side = Math.random() > 0.5 ? 1 : -1;
    activeVignette = {
      type,
      elapsed: 0,
      duration: type === "hands" ? 7.5 : 9.2,
      side,
      xAnchor: side > 0 ? width * 0.88 : width * 0.12,
      yAnchor: type === "hands" ? height * 0.42 : height - 56,
      sparkTick: 0,
    };
  }

  function triggerRandomScene() {
    const choices = VIGNETTE_TYPES.filter((t) => t !== lastVignetteType);
    const pick = choices[Math.floor(Math.random() * choices.length)] || VIGNETTE_TYPES[0];
    triggerScene(pick);
  }

  function drawScootyVignette(v, sec) {
    const progress = v.elapsed / v.duration;
    const fade = Math.sin(Math.min(1, progress) * Math.PI);
    const x = -110 + (width + 220) * progress;
    const bounce = Math.sin(sec * 8) * 1.4;
    const y = height - 48 + bounce;

    // Gentle stardust behind exhaust
    if (Math.random() > 0.45) {
      spawnStardust(x - 42, y - 8);
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = Math.max(0, Math.min(0.82, fade * 0.92));

    // Headlight glow beam
    const beam = ctx.createLinearGradient(28, -28, 165, -8);
    beam.addColorStop(0, "rgba(247, 223, 168, 0.34)");
    beam.addColorStop(1, "rgba(247, 223, 168, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(28, -32);
    ctx.lineTo(165, -48);
    ctx.lineTo(165, 2);
    ctx.lineTo(28, -22);
    ctx.closePath();
    ctx.fill();

    // Two rotating spoked wheels
    const wheelAngle = progress * Math.PI * 26;
    [-25, 26].forEach((wx) => {
      ctx.strokeStyle = "#f5dfb2";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(wx, -10, 10, 0, Math.PI * 2);
      ctx.stroke();

      for (let s = 0; s < 4; s += 1) {
        const a = wheelAngle + (s * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(wx - Math.cos(a) * 8, -10 - Math.sin(a) * 8);
        ctx.lineTo(wx + Math.cos(a) * 8, -10 + Math.sin(a) * 8);
        ctx.stroke();
      }
    });

    // Scooty curved frame & front shield
    ctx.strokeStyle = "#e7be72";
    ctx.fillStyle = "rgba(231, 190, 114, 0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-34, -14);
    ctx.quadraticCurveTo(-24, -27, -4, -25);
    ctx.lineTo(12, -20);
    ctx.lineTo(18, -42);
    ctx.lineTo(26, -42);
    ctx.quadraticCurveTo(32, -24, 29, -12);
    ctx.lineTo(-34, -14);
    ctx.fill();
    ctx.stroke();

    // Headlight dome
    ctx.fillStyle = "#fff6db";
    ctx.beginPath();
    ctx.arc(27, -33, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Boy steering in front
    ctx.fillStyle = "#f5dfb2";
    ctx.beginPath();
    ctx.arc(7, -53, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f5dfb2";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(6, -46);
    ctx.quadraticCurveTo(8, -32, 3, -24);
    ctx.moveTo(7, -42);
    ctx.lineTo(19, -42); // Arm to handlebar
    ctx.stroke();

    // Girl sitting behind holding on + wind-swept hair/scarf
    ctx.fillStyle = "#f2b7ad";
    ctx.beginPath();
    ctx.arc(-11, -50, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f2b7ad";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-11, -44);
    ctx.quadraticCurveTo(-13, -31, -15, -24);
    ctx.moveTo(-10, -40);
    ctx.lineTo(5, -35); // Arm holding him
    ctx.stroke();

    // Flowing hair & scarf ribbon in the night wind
    const wave = Math.sin(sec * 10) * 3.5;
    ctx.strokeStyle = "rgba(242, 183, 173, 0.85)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-15, -51);
    ctx.quadraticCurveTo(-26, -53 + wave, -38, -46 - wave * 0.5);
    ctx.moveTo(-14, -44);
    ctx.quadraticCurveTo(-28, -42 - wave, -42, -37 + wave * 0.4);
    ctx.stroke();

    ctx.restore();
  }

  function drawParkVignette(v, sec) {
    const progress = v.elapsed / v.duration;
    const fade = Math.sin(Math.min(1, progress) * Math.PI);
    const x = v.xAnchor;
    const y = height - 24;

    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = Math.max(0, Math.min(0.75, fade * 0.88));

    // Curved coaster silhouette & twinkling bulbs
    ctx.strokeStyle = "rgba(243, 213, 155, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-115, 0);
    ctx.bezierCurveTo(-80, -72, -35, -18, 0, -55);
    ctx.bezierCurveTo(35, -88, 78, -22, 115, 0);
    ctx.stroke();

    for (let b = -100; b <= 100; b += 25) {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(sec * 4 + b));
      ctx.fillStyle = b % 50 === 0 ? `rgba(242, 183, 173, ${tw})` : `rgba(247, 223, 168, ${tw})`;
      ctx.beginPath();
      ctx.arc(b, -Math.abs(Math.sin(b * 0.03)) * 55 - 8, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ferris Wheel Support Legs
    const wheelY = -74;
    const r = 46;
    ctx.strokeStyle = "rgba(231, 190, 114, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(0, wheelY);
    ctx.lineTo(26, 0);
    ctx.stroke();

    // Rotating Ferris Wheel Rim & Spokes
    const rot = sec * 0.45;
    ctx.beginPath();
    ctx.arc(0, wheelY, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#f5dfb2";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, wheelY, r * 0.65, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(243, 213, 155, 0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();

    const cabins = 10;
    for (let i = 0; i < cabins; i += 1) {
      const a = rot + (Math.PI * 2 * i) / cabins;
      const cx = Math.cos(a) * r;
      const cy = wheelY + Math.sin(a) * r;

      ctx.strokeStyle = "rgba(243, 213, 155, 0.38)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, wheelY);
      ctx.lineTo(cx, cy);
      ctx.stroke();

      // Cabin gondola (highlighted couple cabin on i === 0)
      const isCoupleCabin = i === 0;
      ctx.fillStyle = isCoupleCabin ? "#f29d98" : "#f5dfb2";
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(cx - 5, cy, 10, 9, 2.5);
      } else {
        ctx.rect(cx - 5, cy, 10, 9);
      }
      ctx.fill();

      if (isCoupleCabin && Math.random() > 0.84) {
        spawnStardust(x + cx, y + cy);
      }
    }

    ctx.restore();
  }

  function drawHandsVignette(v, sec) {
    const progress = v.elapsed / v.duration;
    const fade = Math.sin(Math.min(1, progress) * Math.PI);
    const claspEase = Math.min(1, progress / 0.42);
    const eased = 1 - Math.pow(1 - claspEase, 3);
    const separation = (1 - eased) * 58;

    const cx = width * (v.side > 0 ? 0.88 : 0.12);
    const cy = Math.max(170, Math.min(height * 0.44, 340));

    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = Math.max(0, Math.min(0.88, fade * 0.96));

    // Soft rose-gold heartbeat halo once hands clasp
    if (claspEase >= 0.85) {
      const pulse = 1 + 0.14 * Math.sin(sec * 5);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 48 * pulse);
      glow.addColorStop(0, "rgba(242, 167, 158, 0.52)");
      glow.addColorStop(0.5, "rgba(245, 223, 178, 0.2)");
      glow.addColorStop(1, "rgba(245, 223, 178, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 48 * pulse, 0, Math.PI * 2);
      ctx.fill();

      if (Math.random() > 0.65) {
        spawnStardust(cx + rand(-12, 12), cy + rand(-10, 6));
      }
    }

    // Left arm & delicate hand (Her hand - Rose silk)
    ctx.strokeStyle = "#f2b7ad";
    ctx.fillStyle = "rgba(242, 183, 173, 0.3)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-76 - separation, 14);
    ctx.quadraticCurveTo(-36 - separation, 10, -8 - separation * 0.5, 2);
    // Fingers curving gently
    ctx.quadraticCurveTo(4 - separation * 0.4, -5, 9 - separation * 0.4, 3);
    ctx.quadraticCurveTo(2 - separation * 0.4, 10, -10 - separation * 0.5, 9);
    ctx.stroke();

    // Right arm & hand (His hand - Champagne gold)
    ctx.strokeStyle = "#f7dfa8";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(76 + separation, -10);
    ctx.quadraticCurveTo(36 + separation, -8, 8 + separation * 0.5, -1);
    // Fingers cradling hers
    ctx.quadraticCurveTo(-5 + separation * 0.4, -6, -9 + separation * 0.4, 2);
    ctx.quadraticCurveTo(-2 + separation * 0.4, 10, 10 + separation * 0.5, 7);
    ctx.stroke();

    // Tiny floating heart above clasped hands
    if (claspEase >= 0.85) {
      const hy = -22 - Math.sin(sec * 3) * 3;
      ctx.fillStyle = "#f29d98";
      ctx.beginPath();
      ctx.moveTo(0, hy + 5);
      ctx.bezierCurveTo(-9, hy - 2, -6, hy - 10, 0, hy - 4);
      ctx.bezierCurveTo(6, hy - 10, 9, hy - 2, 0, hy + 5);
      ctx.fill();
    }

    ctx.restore();
  }

  function setCelebrationMode(enabled) {
    celebrationActive = Boolean(enabled);
    if (celebrationActive) {
      spawnSparkBurst(width * 0.35, height * 0.3, "burst");
      window.setTimeout(() => spawnSparkBurst(width * 0.65, height * 0.26, "heart"), 260);
      window.setTimeout(() => spawnSparkBurst(width * 0.5, height * 0.22, "burst"), 520);
    }
  }

  function drawFrame(timestamp) {
    if (!ctx) return;
    const dt = lastTime ? Math.min(0.05, (timestamp - lastTime) / 1000) : 0.016;
    lastTime = timestamp;

    ctx.clearRect(0, 0, width, height);

    // 1. Stars
    const sec = timestamp * 0.001;
    for (let i = 0; i < stars.length; i += 1) {
      const s = stars[i];
      const twinkle = prefersReducedMotion
        ? s.alpha
        : s.alpha * (0.65 + 0.35 * Math.sin(sec * s.speed + s.phase));
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 2. Shooting stars
    if (!prefersReducedMotion) {
      shootingStarCooldown -= dt;
      if (shootingStarCooldown <= 0) {
        spawnShootingStar();
        shootingStarCooldown = rand(6, 12);
      }
    }
    for (let i = shootingStars.length - 1; i >= 0; i -= 1) {
      const st = shootingStars[i];
      st.x += st.vx;
      st.y += st.vy;
      st.life -= 0.025;
      if (st.life <= 0) {
        shootingStars.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = st.life;
      const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 6, st.y - st.vy * 6);
      grad.addColorStop(0, "#fff5db");
      grad.addColorStop(1, "rgba(245, 223, 178, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.vx * 6, st.y - st.vy * 6);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Random Romantic Sky Vignettes (Scooty Ride, Amusement Park, Hand Holding)
    if (!prefersReducedMotion && !document.body.classList.contains("is-sealed")) {
      if (!activeVignette) {
        vignetteCooldown -= dt;
        if (vignetteCooldown <= 0) {
          triggerRandomScene();
          vignetteCooldown = rand(7.5, 12.5);
        }
      } else {
        activeVignette.elapsed += dt;
        if (activeVignette.elapsed >= activeVignette.duration) {
          activeVignette = null;
        } else if (activeVignette.type === "scooty") {
          drawScootyVignette(activeVignette, sec);
        } else if (activeVignette.type === "park") {
          drawParkVignette(activeVignette, sec);
        } else if (activeVignette.type === "hands") {
          drawHandsVignette(activeVignette, sec);
        }
      }
    }

    // 4. Larger Wish Lanterns
    for (let i = lanterns.length - 1; i >= 0; i -= 1) {
      const l = lanterns[i];
      if (!prefersReducedMotion) {
        l.y -= l.vy;
        l.x += Math.sin(sec * 0.9 + l.swayPhase) * l.swayAmp;
      }
      if (l.y < -100) {
        lanterns.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.scale(l.scale, l.scale);
      const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 48);
      glow.addColorStop(0, "rgba(255, 224, 150, 0.88)");
      glow.addColorStop(0.45, "rgba(232, 155, 74, 0.36)");
      glow.addColorStop(1, "rgba(232, 155, 74, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();

      // Larger Paper Lantern Body
      ctx.fillStyle = "rgba(247, 198, 114, 0.94)";
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(-11, -16, 22, 28, 5);
      } else {
        ctx.rect(-11, -16, 22, 28);
      }
      ctx.fill();

      // Warm rim & inner flame glow
      ctx.strokeStyle = "rgba(255, 240, 200, 0.55)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#fff8e1";
      ctx.beginPath();
      ctx.arc(0, 5, 4.2, 0, Math.PI * 2);
      ctx.fill();

      if (l.label) {
        ctx.font = '500 10.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = "rgba(248, 243, 234, 0.82)";
        ctx.textAlign = "center";
        ctx.fillText(l.label, 0, 28);
      }
      ctx.restore();
    }

    // 5. Celebration auto-fireworks
    if (celebrationActive && !prefersReducedMotion) {
      celebrationCooldown -= dt;
      if (celebrationCooldown <= 0) {
        const style = Math.random() > 0.74 ? "heart" : "burst";
        spawnSparkBurst(rand(width * 0.16, width * 0.84), rand(height * 0.14, height * 0.48), style);
        celebrationCooldown = rand(0.95, 1.9);
      }
    }

    // 6. Firework & stardust particles
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  function startLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (prefersReducedMotion) {
      drawFrame(performance.now());
      return;
    }
    rafId = window.requestAnimationFrame(drawFrame);
  }

  function init() {
    if (!canvas || !ctx) return;
    resize();
    startLoop();

    window.addEventListener("resize", resize);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        lastTime = 0;
        startLoop();
      }
    });

    if (typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", (event) => {
        prefersReducedMotion = event.matches;
        particles.length = 0;
        activeVignette = null;
        startLoop();
      });
    }

    // Click anywhere in open sky (not on UI cards or interactive controls) to launch firework
    document.addEventListener("click", (event) => {
      const interactive = event.target.closest(
        "button, a, input, textarea, select, label, dialog, .countdown-card, .constellation-stage, .memory-card, .flip-card, .arcade-shell, .wish-panel, .capsule-panel, .envelope-wrapper, .entrance-card, .site-header"
      );
      if (!interactive && !document.body.classList.contains("is-sealed")) {
        const style = Math.random() > 0.78 ? "heart" : "burst";
        spawnSparkBurst(event.clientX, event.clientY, style);
      }
    });

    let lastDust = 0;
    document.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse") return;
        const now = performance.now();
        if (now - lastDust < 38) return;
        lastDust = now;
        spawnStardust(event.clientX, event.clientY);
      },
      { passive: true }
    );
  }

  function triggerMeteorShower() {
    if (prefersReducedMotion) return;
    for (let i = 0; i < 8; i += 1) {
      window.setTimeout(() => {
        spawnShootingStar();
        if (i % 2 === 0) {
          spawnSparkBurst(rand(width * 0.2, width * 0.8), rand(height * 0.15, height * 0.48), "heart");
        }
      }, i * 190);
    }
  }

  window.NewYearKeepsake.Sky = {
    init,
    launchFirework: spawnSparkBurst,
    spawnLantern,
    setCelebrationMode,
    triggerMeteorShower,
    triggerScene,
    getActiveVignette: () => (activeVignette ? activeVignette.type : null),
  };
})();
