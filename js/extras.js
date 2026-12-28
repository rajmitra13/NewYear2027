/**
 * Interactive Experiences Module:
 * 1. Champagne Clink & Toast Ritual
 * 2. Midnight Arcade:
 *    - Sparkler Light-Painter Studio (paint glowing trails + auto-draw heart/2027 + save PNG)
 *    - 2026 Couple Vibe Check Quiz (deals fresh unseen questions every Play Again!)
 *    - 2027 Date Night Spinner Wheel (12 activities)
 * 3. Sealed 2027 Time Capsule (lock note until Dec 31, 2027 + save receipt)
 * 4. Secret Meteor Shower Easter Egg (3-tap header logo or type "love")
 */
(function () {
  "use strict";

  const NS = window.NewYearKeepsake || {};
  const siteData = NS.SITE_DATA || {};

  const TOAST_KEY = "keepsake_toasts_2027_v1";
  const CAPSULE_KEY = "keepsake_capsule_2027_v1";

  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage errors
    }
  }

  /* ------------------------------------------------------------------------
     1. Champagne Clink & Toast Ritual
     ------------------------------------------------------------------------ */
  function initToastRitual() {
    const clinkBtn = document.getElementById("clink-btn");
    const flutesEl = document.getElementById("flutes-anim");
    const stripEl = document.getElementById("toast-ritual-strip");
    const countBadge = document.getElementById("toast-count-badge");
    const quoteEl = document.getElementById("toast-quote");
    if (!clinkBtn) return;

    const toasts = Array.isArray(siteData.toasts) && siteData.toasts.length
      ? siteData.toasts
      : ["To a bright, unforgettable 2027 together."];

    let count = Number(readStorage(TOAST_KEY, 0)) || 0;
    if (count > 0) {
      stripEl.hidden = false;
      countBadge.textContent = `Toasts Tonight: ${count}`;
      quoteEl.textContent = toasts[(count - 1) % toasts.length];
    }

    clinkBtn.addEventListener("click", () => {
      count += 1;
      writeStorage(TOAST_KEY, count);
      stripEl.hidden = false;
      countBadge.textContent = `Toasts Tonight: ${count}`;
      quoteEl.textContent = toasts[(count - 1) % toasts.length];

      flutesEl.classList.remove("is-clinking");
      void flutesEl.offsetWidth;
      flutesEl.classList.add("is-clinking");
      window.setTimeout(() => flutesEl.classList.remove("is-clinking"), 450);

      if (NS.Audio) NS.Audio.playClinkSound();
      if (NS.Sky) {
        const rect = clinkBtn.getBoundingClientRect();
        NS.Sky.launchFirework(rect.left + rect.width / 2, Math.max(90, rect.top - 40), "burst");
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Midnight Arcade Tabs
     ------------------------------------------------------------------------ */
  function initArcadeTabs() {
    const tabs = document.querySelectorAll(".arcade-tab");
    const panels = document.querySelectorAll(".arcade-panel");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const targetId = tab.getAttribute("aria-controls");
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        panels.forEach((panel) => {
          panel.hidden = panel.id !== targetId;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     2A. Sparkler Light-Painter Studio
     ------------------------------------------------------------------------ */
  function initSparklerCanvas() {
    const canvas = document.getElementById("sparkler-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const hint = document.getElementById("sparkler-hint");

    let activeColor = "gold";
    let prismHue = 38;
    let painting = false;
    let lastPt = null;
    const sparks = [];
    const strokes = [];
    const pendingAutoTimers = [];

    function clearAutoTimers() {
      while (pendingAutoTimers.length) {
        window.clearTimeout(pendingAutoTimers.pop());
      }
    }

    function scheduleAutoSegment(delayMs, fn) {
      const id = window.setTimeout(fn, delayMs);
      pendingAutoTimers.push(id);
    }

    function animateSparklerPolylines(polylines, colorResolver, segs = 8, msPerStep = 16) {
      let stepDelay = 0;
      polylines.forEach((pts) => {
        for (let i = 1; i < pts.length; i += 1) {
          const p1 = { x: pts[i - 1][0], y: pts[i - 1][1] };
          const p2 = { x: pts[i][0], y: pts[i][1] };
          for (let s = 0; s < segs; s += 1) {
            const a = {
              x: p1.x + ((p2.x - p1.x) * s) / segs,
              y: p1.y + ((p2.y - p1.y) * s) / segs,
            };
            const b = {
              x: p1.x + ((p2.x - p1.x) * (s + 1)) / segs,
              y: p1.y + ((p2.y - p1.y) * (s + 1)) / segs,
            };
            stepDelay += msPerStep;
            scheduleAutoSegment(stepDelay, () => {
              const col = typeof colorResolver === "function" ? colorResolver() : colorResolver;
              addSegment(a, b, col);
            });
          }
        }
      });
    }

    // Normalized [0..w, 0..1] multi-stroke glyphs for sparkler name lettering
    const SPARKLER_GLYPHS = {
      B: {
        w: 0.58,
        strokes: [
          [[0.06, 0.02], [0.06, 0.98]],
          [[0.06, 0.02], [0.36, 0.02], [0.50, 0.12], [0.50, 0.32], [0.36, 0.46], [0.06, 0.46]],
          [[0.06, 0.46], [0.40, 0.46], [0.56, 0.60], [0.56, 0.84], [0.40, 0.98], [0.06, 0.98]],
        ],
      },
      u: {
        w: 0.52,
        strokes: [
          [[0.06, 0.38], [0.06, 0.78], [0.14, 0.94], [0.28, 0.98], [0.42, 0.90], [0.46, 0.72]],
          [[0.46, 0.38], [0.46, 0.98]],
        ],
      },
      n: {
        w: 0.52,
        strokes: [
          [[0.06, 0.38], [0.06, 0.98]],
          [[0.06, 0.56], [0.16, 0.40], [0.30, 0.38], [0.42, 0.46], [0.46, 0.64], [0.46, 0.98]],
        ],
      },
      o: {
        w: 0.52,
        strokes: [
          [[0.26, 0.38], [0.42, 0.44], [0.48, 0.68], [0.42, 0.92], [0.26, 0.98], [0.10, 0.92], [0.04, 0.68], [0.10, 0.44], [0.26, 0.38]],
        ],
      },
      K: {
        w: 0.58,
        strokes: [
          [[0.06, 0.02], [0.06, 0.98]],
          [[0.52, 0.04], [0.08, 0.54]],
          [[0.20, 0.41], [0.54, 0.98]],
        ],
      },
      a: {
        w: 0.52,
        strokes: [
          [[0.45, 0.50], [0.32, 0.39], [0.15, 0.42], [0.05, 0.60], [0.06, 0.82], [0.18, 0.96], [0.35, 0.96], [0.45, 0.82]],
          [[0.46, 0.38], [0.46, 0.96], [0.52, 0.98]],
        ],
      },
      l: {
        w: 0.22,
        strokes: [
          [[0.10, 0.02], [0.10, 0.90], [0.15, 0.98], [0.20, 0.98]],
        ],
      },
    };

    function buildTextPolylines(text, centerX, topY, height, letterGap) {
      const spaceW = height * 0.36;
      let totalW = 0;
      const chars = text.split("");
      chars.forEach((ch, idx) => {
        if (ch === " ") {
          totalW += spaceW;
        } else {
          const g = SPARKLER_GLYPHS[ch];
          if (g) totalW += g.w * height;
          if (idx < chars.length - 1 && chars[idx + 1] !== " ") {
            totalW += letterGap;
          }
        }
      });

      const polylines = [];
      let cursorX = centerX - totalW / 2;
      chars.forEach((ch, idx) => {
        if (ch === " ") {
          cursorX += spaceW;
          return;
        }
        const g = SPARKLER_GLYPHS[ch];
        if (!g) return;
        g.strokes.forEach((strokePts) => {
          polylines.push(strokePts.map(([nx, ny]) => [cursorX + nx * height, topY + ny * height]));
        });
        cursorX += g.w * height;
        if (idx < chars.length - 1 && chars[idx + 1] !== " ") {
          cursorX += letterGap;
        }
      });
      return polylines;
    }

    const COLORS = {
      gold: "#f7dfa8",
      rose: "#f2a79e",
      starlight: "#b9d4ff",
    };

    function getStrokeColor() {
      if (activeColor === "prism") {
        prismHue = (prismHue + 6) % 360;
        return `hsl(${prismHue}, 88%, 74%)`;
      }
      return COLORS[activeColor] || COLORS.gold;
    }

    function toCanvasPoint(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height,
      };
    }

    function addSegment(p1, p2, color) {
      if (hint) hint.hidden = true;
      strokes.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, color });
      for (let i = 0; i < 4; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.8 + Math.random() * 2.8;
        sparks.push({
          x: p2.x,
          y: p2.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color,
        });
      }
    }

    function drawBackground(targetCtx, w, h) {
      const grad = targetCtx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.45, w * 0.7);
      grad.addColorStop(0, "#121830");
      grad.addColorStop(1, "#060811");
      targetCtx.fillStyle = grad;
      targetCtx.fillRect(0, 0, w, h);
    }

    function renderSparkler() {
      drawBackground(ctx, canvas.width, canvas.height);

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 0; i < strokes.length; i += 1) {
        const s = strokes[i];
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 16;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#fffdf6";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      }
      ctx.restore();

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.08;
        sp.life -= 0.035;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      window.requestAnimationFrame(renderSparkler);
    }
    window.requestAnimationFrame(renderSparkler);

    canvas.addEventListener("pointerdown", (e) => {
      painting = true;
      if (typeof canvas.setPointerCapture === "function") {
        canvas.setPointerCapture(e.pointerId);
      }
      lastPt = toCanvasPoint(e.clientX, e.clientY);
      addSegment(lastPt, { x: lastPt.x + 0.5, y: lastPt.y + 0.5 }, getStrokeColor());
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!painting || !lastPt) return;
      const next = toCanvasPoint(e.clientX, e.clientY);
      addSegment(lastPt, next, getStrokeColor());
      lastPt = next;
    });

    canvas.addEventListener("pointerup", () => {
      painting = false;
      lastPt = null;
    });

    document.querySelectorAll(".swatch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeColor = btn.dataset.color || "gold";
        document.querySelectorAll(".swatch-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      });
    });

    document.getElementById("sparkler-clear-btn").addEventListener("click", () => {
      clearAutoTimers();
      strokes.length = 0;
      sparks.length = 0;
      if (hint) hint.hidden = false;
    });

    document.getElementById("sparkler-heart-btn").addEventListener("click", () => {
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 - 12;
      let prev = null;
      const steps = 64;
      for (let i = 0; i <= steps; i += 1) {
        const t = (Math.PI * 2 * i) / steps;
        const px = cx + 8.2 * 16 * Math.pow(Math.sin(t), 3);
        const py = cy - 7.5 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const pt = { x: px, y: py };
        if (prev) {
          const fromPt = prev;
          scheduleAutoSegment(i * 14, () => addSegment(fromPt, pt, "#f2a79e"));
        }
        prev = pt;
      }
    });

    document.getElementById("sparkler-2027-btn").addEventListener("click", () => {
      const glyphs = [
        [[210, 145], [250, 115], [295, 130], [285, 175], [215, 250], [305, 250]],
        [[375, 120], [425, 120], [440, 185], [425, 250], [375, 250], [360, 185], [375, 120]],
        [[495, 145], [535, 115], [580, 130], [570, 175], [500, 250], [590, 250]],
        [[640, 125], [730, 125], [670, 250]],
      ];
      animateSparklerPolylines(glyphs, "#f7dfa8", 8, 16);
    });

    const nameBtn = document.getElementById("sparkler-name-btn");
    if (nameBtn) {
      nameBtn.addEventListener("click", () => {
        const namePolylines = buildTextPolylines("Buno Koala", canvas.width / 2, 136, 126, 20);
        animateSparklerPolylines(namePolylines, () => getStrokeColor(), 4, 9);
      });
    }

    document.getElementById("sparkler-save-btn").addEventListener("click", () => {
      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = canvas.width + 28;
      exportCanvas.height = canvas.height + 76;
      const ectx = exportCanvas.getContext("2d");
      ectx.fillStyle = "#f6efe2";
      ectx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
      ectx.drawImage(canvas, 14, 14, canvas.width, canvas.height);
      ectx.fillStyle = "#2b201a";
      ectx.font = 'italic 600 22px "Cormorant Garamond", Georgia, serif';
      ectx.textAlign = "center";
      ectx.fillText(`2026 → 2027 • Painted Under Midnight Stars for ${siteData.girlfriendName || "My Love"}`, exportCanvas.width / 2, exportCanvas.height - 22);

      const link = document.createElement("a");
      link.download = "midnight-sparkler-2027.png";
      link.href = exportCanvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      link.remove();
    });
  }

  /* ------------------------------------------------------------------------
     2B. 2026 Couple Vibe Check Quiz (Fresh Questions on Every Replay!)
     ------------------------------------------------------------------------ */
  function shuffleIndices(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function initCoupleQuiz() {
    const stage = document.getElementById("quiz-stage");
    const quizData = siteData.quiz;
    if (!stage || !quizData || !Array.isArray(quizData.questions) || !quizData.questions.length) return;

    const allQuestions = quizData.questions;
    const perRound = Math.min(allQuestions.length, Number(quizData.questionsPerRound) || 4);

    let roundNumber = 0;
    let currentIdx = 0;
    let lastRoundSet = new Set();
    let unseenPool = allQuestions.map((_, i) => i);
    let roundQuestions = [];

    function dealFreshRound() {
      roundNumber += 1;
      currentIdx = 0;

      // Reset unseen pool once fewer than `perRound` unseen questions remain,
      // while keeping out the immediately previous round so questions always change!
      if (unseenPool.length < perRound) {
        const fresh = allQuestions.map((_, i) => i).filter((i) => !lastRoundSet.has(i));
        unseenPool = fresh.length >= perRound ? fresh : allQuestions.map((_, i) => i);
      }

      if (roundNumber > 1) {
        unseenPool = shuffleIndices(unseenPool);
      }

      const chosenIndices = unseenPool.splice(0, perRound);
      lastRoundSet = new Set(chosenIndices);
      roundQuestions = chosenIndices.map((idx) => allQuestions[idx]);
    }

    function renderQuestion() {
      stage.replaceChildren();
      const total = roundQuestions.length;

      if (currentIdx >= total) {
        const result = document.createElement("div");
        result.className = "quiz-result-card";

        const badge = document.createElement("span");
        badge.className = "mono-tag";
        badge.textContent = `Round ${roundNumber} Complete ✨`;

        const heading = document.createElement("h3");
        heading.textContent = quizData.finalTitle;

        const msg = document.createElement("p");
        msg.textContent = quizData.finalMessage;

        const replayBtn = document.createElement("button");
        replayBtn.type = "button";
        replayBtn.className = "btn-secondary";
        replayBtn.textContent = "Play Again With New Questions ↻";
        replayBtn.addEventListener("click", () => {
          dealFreshRound();
          renderQuestion();
        });

        result.append(badge, heading, msg, replayBtn);
        stage.appendChild(result);

        if (NS.Sky) NS.Sky.launchFirework(window.innerWidth / 2, window.innerHeight * 0.35, "heart");
        if (NS.Audio) NS.Audio.playFanfare();
        return;
      }

      const q = roundQuestions[currentIdx];
      const progressRow = document.createElement("div");
      progressRow.className = "quiz-progress-row";

      const counter = document.createElement("span");
      counter.className = "mono-tag";
      counter.textContent = `Round ${roundNumber} • Question ${currentIdx + 1} of ${total}`;
      progressRow.appendChild(counter);

      const track = document.createElement("div");
      track.className = "quiz-progress-track";
      const fill = document.createElement("div");
      fill.className = "quiz-progress-fill";
      fill.style.width = `${((currentIdx + 1) / total) * 100}%`;
      track.appendChild(fill);

      const prompt = document.createElement("h3");
      prompt.className = "quiz-question";
      prompt.textContent = q.prompt;

      const optsWrap = document.createElement("div");
      optsWrap.className = "quiz-options";

      const reactionBox = document.createElement("div");
      reactionBox.className = "quiz-reaction";
      reactionBox.hidden = true;

      const reactionText = document.createElement("p");
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "btn-primary btn-sm";
      nextBtn.textContent = currentIdx + 1 < total ? "Next Question →" : "See Our Result ✨";
      nextBtn.addEventListener("click", () => {
        currentIdx += 1;
        renderQuestion();
      });

      reactionBox.append(reactionText, nextBtn);

      q.options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-option-btn";
        btn.textContent = opt.label;

        btn.addEventListener("click", () => {
          optsWrap.querySelectorAll(".quiz-option-btn").forEach((b) => b.classList.remove("is-selected"));
          btn.classList.add("is-selected");
          reactionText.textContent = opt.reaction;
          reactionBox.hidden = false;
          if (NS.Audio) NS.Audio.playLetterChord();
        });

        optsWrap.appendChild(btn);
      });

      stage.append(progressRow, track, prompt, optsWrap, reactionBox);
    }

    dealFreshRound();
    renderQuestion();
  }

  /* ------------------------------------------------------------------------
     2C. 2027 Date Night Spinner Wheel (12 Activities)
     ------------------------------------------------------------------------ */
  function initDateWheel() {
    const canvas = document.getElementById("wheel-canvas");
    const spinBtn = document.getElementById("spin-wheel-btn");
    const resultBox = document.getElementById("wheel-result-box");
    const winnerText = document.getElementById("wheel-winner-text");
    const slices = Array.isArray(siteData.wheelOptions) && siteData.wheelOptions.length
      ? siteData.wheelOptions
      : ["Watch Party Sync", "Dinner Delivery Swap", "Video-Call Cook Off", "Plan Next Reunion"];

    if (!canvas || !spinBtn) return;
    const ctx = canvas.getContext("2d");

    let angle = 0;
    let spinning = false;
    const sliceColors = ["#1a2240", "#2d2133", "#182738", "#35262c"];

    function drawWheel() {
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = cx - 10;
      const arc = (Math.PI * 2) / slices.length;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < slices.length; i += 1) {
        const start = angle + i * arc;
        const end = start + arc;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, start, end);
        ctx.closePath();
        ctx.fillStyle = sliceColors[i % sliceColors.length];
        ctx.fill();
        ctx.strokeStyle = "rgba(243, 213, 155, 0.45)";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(start + arc / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "#f8f3ea";
        ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(slices[i], radius - 14, 4, radius - 48);
        ctx.restore();
      }

      // Outer rim
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "#e7be72";
      ctx.lineWidth = 4;
      ctx.stroke();

      // Center medallion
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fillStyle = "#f5dfb2";
      ctx.fill();
      ctx.fillStyle = "#161006";
      ctx.font = '700 14px "Cormorant Garamond", serif';
      ctx.textAlign = "center";
      ctx.fillText("27", cx, cy + 5);
    }

    drawWheel();

    spinBtn.addEventListener("click", () => {
      if (spinning) return;
      spinning = true;
      spinBtn.disabled = true;
      resultBox.hidden = true;

      const arc = (Math.PI * 2) / slices.length;
      const startAngle = angle;
      const extraSpins = Math.PI * 2 * (5 + Math.random() * 3);
      const duration = 3600;
      const startTime = performance.now();
      let lastSlice = Math.floor(angle / arc);

      function step(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 4);
        angle = startAngle + extraSpins * eased;
        drawWheel();

        const currentSlice = Math.floor(angle / arc);
        if (currentSlice !== lastSlice) {
          lastSlice = currentSlice;
          if (NS.Audio) NS.Audio.playWheelTick();
        }

        if (t < 1) {
          window.requestAnimationFrame(step);
          return;
        }

        const normalized = ((-Math.PI / 2 - angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const winIndex = Math.floor(normalized / arc) % slices.length;
        const winner = slices[winIndex];

        winnerText.textContent = winner;
        resultBox.hidden = false;
        spinning = false;
        spinBtn.disabled = false;

        if (NS.Sky) {
          const r = canvas.getBoundingClientRect();
          NS.Sky.launchFirework(r.left + r.width / 2, r.top + 30, "heart");
        }
        if (NS.Audio) NS.Audio.playFanfare();
      }

      window.requestAnimationFrame(step);
    });
  }

  /* ------------------------------------------------------------------------
     3. Sealed 2027 Time Capsule
     ------------------------------------------------------------------------ */
  function initTimeCapsule() {
    const form = document.getElementById("capsule-form");
    const input = document.getElementById("capsule-input");
    const moodSelect = document.getElementById("capsule-mood");
    const composer = document.getElementById("capsule-composer");
    const sealedView = document.getElementById("capsule-sealed-view");
    const metaEl = document.getElementById("capsule-sealed-meta");
    const peekBox = document.getElementById("capsule-peek-box");
    const peekText = document.getElementById("capsule-peek-text");
    const peekBtn = document.getElementById("capsule-peek-btn");
    const downloadBtn = document.getElementById("capsule-download-btn");
    const resetBtn = document.getElementById("capsule-reset-btn");

    if (!form) return;

    let saved = readStorage(CAPSULE_KEY, null);

    function renderCapsule() {
      if (saved && saved.message) {
        composer.hidden = true;
        sealedView.hidden = false;
        metaEl.textContent = `Sealed on ${saved.sealedAt} • Mood: ${saved.mood}`;
        peekBox.hidden = true;
        peekBtn.textContent = "Peek Early";
      } else {
        composer.hidden = false;
        sealedView.hidden = true;
      }
    }

    renderCapsule();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const message = input.value.trim();
      if (!message) return;

      saved = {
        message,
        mood: moodSelect.value,
        sealedAt: new Date().toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
      };
      writeStorage(CAPSULE_KEY, saved);
      input.value = "";
      renderCapsule();

      if (NS.Sky) NS.Sky.launchFirework(window.innerWidth / 2, window.innerHeight * 0.4, "heart");
      if (NS.Audio) NS.Audio.playSealChime();
    });

    peekBtn.addEventListener("click", () => {
      if (!saved) return;
      const showing = !peekBox.hidden;
      peekBox.hidden = showing;
      peekText.textContent = `"${saved.message}"`;
      peekBtn.textContent = showing ? "Peek Early" : "Hide Message";
    });

    downloadBtn.addEventListener("click", () => {
      if (!saved) return;
      const text = [
        "============================================",
        "  2027 MIDNIGHT KEEPSAKE — SEALED CAPSULE",
        "============================================",
        `For: ${siteData.girlfriendName || "My Love"}`,
        `Sealed on: ${saved.sealedAt}`,
        `Mood: ${saved.mood}`,
        "Scheduled Unlock: December 31, 2027",
        "",
        "Message:",
        saved.message,
        "",
      ].join("\n");

      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "time-capsule-open-dec-2027.txt";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    resetBtn.addEventListener("click", () => {
      saved = null;
      writeStorage(CAPSULE_KEY, null);
      renderCapsule();
    });
  }

  /* ------------------------------------------------------------------------
     5. Secret Meteor Shower Easter Egg
     ------------------------------------------------------------------------ */
  function initSecretEasterEgg() {
    const brandBtn = document.getElementById("brand-secret-btn");
    const banner = document.getElementById("secret-banner");
    const titleEl = document.getElementById("secret-title");
    const msgEl = document.getElementById("secret-message");
    const closeBtn = document.getElementById("secret-close-btn");

    if (!banner) return;

    function triggerSecret() {
      const secret = siteData.secretEasterEgg || {};
      titleEl.textContent = secret.title || "You Found the Secret Starlight Shower";
      msgEl.textContent = secret.message || "You are deeply loved.";
      banner.hidden = false;

      if (NS.Sky && typeof NS.Sky.triggerMeteorShower === "function") {
        NS.Sky.triggerMeteorShower();
      }
      if (NS.Audio) NS.Audio.playFanfare();
    }

    if (brandBtn) {
      let taps = 0;
      let tapTimer = null;
      brandBtn.addEventListener("click", () => {
        taps += 1;
        if (tapTimer) clearTimeout(tapTimer);
        tapTimer = window.setTimeout(() => {
          taps = 0;
        }, 1200);
        if (taps >= 3) {
          taps = 0;
          triggerSecret();
        }
      });
    }

    let typed = "";
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key.length === 1) {
        typed = (typed + e.key.toLowerCase()).slice(-4);
        if (typed === "love") {
          typed = "";
          triggerSecret();
        }
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        banner.hidden = true;
      });
    }
  }

  /* ------------------------------------------------------------------------
     Boot Extras
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initToastRitual();
    initArcadeTabs();
    initSparklerCanvas();
    initCoupleQuiz();
    initDateWheel();
    initTimeCapsule();
    initSecretEasterEgg();
  });
})();
