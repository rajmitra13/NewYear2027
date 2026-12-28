/**
 * Core Controller for the 2026 -> 2027 Midnight Keepsake
 * Handles entrance ritual, live countdown, constellation map, 35mm memory reel,
 * lightbox theatre, flip cards, wish lanterns, letter, and creator studio.
 */
(function () {
  "use strict";

  const NS = window.NewYearKeepsake || {};
  const siteData = NS.SITE_DATA;
  const memories = Array.isArray(NS.MEMORIES) ? NS.MEMORIES : [];

  const WISHES_KEY = "keepsake_wishes_2027_v1";

  let activeFilter = "all";
  let activeStarId = "S14";
  let currentDialogList = memories.slice();
  let currentDialogIndex = 0;
  let lastFocusedTrigger = null;
  let isMidnightMode = false;
  let countdownInterval = null;

  // Track suggested repo paths for Creator Studio exports
  const studioExportPaths = new Map();

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */

  function formatText(template) {
    return String(template || "")
      .replace(/\{name\}/g, siteData.girlfriendName || "My Love")
      .replace(/\{yourName\}/g, siteData.yourName || "Yours Always");
  }

  function loadJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function createSvgIcon(type) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.5");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("film-placeholder-icon");

    if (type === "video") {
      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", "3");
      rect.setAttribute("y", "6");
      rect.setAttribute("width", "13");
      rect.setAttribute("height", "12");
      rect.setAttribute("rx", "2");
      const poly = document.createElementNS("http://www.w3.org/2000/svg", "path");
      poly.setAttribute("d", "m16 10 5-3v10l-5-3z");
      svg.append(rect, poly);
    } else {
      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", "3");
      rect.setAttribute("y", "5");
      rect.setAttribute("width", "18");
      rect.setAttribute("height", "14");
      rect.setAttribute("rx", "2");
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", "8.5");
      circle.setAttribute("cy", "10.5");
      circle.setAttribute("r", "1.5");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "m21 15-5-5-7 7");
      svg.append(rect, circle, path);
    }
    return svg;
  }

  function buildPlaceholderFrame(mem, inDialog = false) {
    const wrap = document.createElement("div");
    wrap.className = "film-placeholder";

    const icon = createSvgIcon(mem.type);
    const label = document.createElement("span");
    label.className = "film-placeholder-label";
    label.textContent = mem.type === "video" ? "35mm Video Reel Ready" : "35mm Photo Frame Ready";

    const sub = document.createElement("span");
    sub.className = "film-placeholder-sub";
    sub.textContent = mem.placeholderPrompt || (mem.type === "video" ? "Ready for media/videos/" : "Ready for media/photos/");

    if (inDialog) {
      wrap.style.width = "100%";
      wrap.style.minHeight = "300px";
      wrap.style.borderRadius = "12px";
    }

    wrap.append(icon, label, sub);
    return wrap;
  }

  /* ------------------------------------------------------------------------
     Personalization & Orbit Counter
     ------------------------------------------------------------------------ */

  function applySiteCopy() {
    document.getElementById("seal-title").textContent = formatText(siteData.hero.sealTitle);
    document.getElementById("seal-subtitle").textContent = formatText(siteData.hero.sealSubtitle);
    document.getElementById("seal-btn-label").textContent = formatText(siteData.hero.sealButton);

    document.getElementById("hero-eyebrow").textContent = formatText(siteData.hero.eyebrow);
    document.getElementById("hero-subtitle").textContent = formatText(siteData.hero.subtitle);
    updateHeroHeadline();

    // Letter content
    document.getElementById("letter-date").textContent = formatText(siteData.letter.dateLabel);
    document.getElementById("letter-salutation").textContent = formatText(siteData.letter.salutation);
    document.getElementById("letter-closing").textContent = formatText(siteData.letter.closing);
    document.getElementById("letter-signature").textContent = formatText(siteData.letter.signature);

    const letterBody = document.getElementById("letter-body");
    letterBody.replaceChildren();
    siteData.letter.paragraphs.forEach((pText) => {
      const p = document.createElement("p");
      p.textContent = formatText(pText);
      letterBody.appendChild(p);
    });

    // Optional Relationship Orbit Counter & Next Reunion Countdown
    const orbitEl = document.getElementById("orbit-counter");
    if (siteData.relationshipStartDate) {
      const start = new Date(`${siteData.relationshipStartDate}T00:00:00`);
      if (!Number.isNaN(start.getTime())) {
        const diffDays = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000));
        orbitEl.textContent = `${diffDays.toLocaleString()} Days in Our Orbit`;
        orbitEl.hidden = false;
      } else {
        orbitEl.hidden = true;
      }
    } else {
      orbitEl.hidden = true;
    }

    const reunionEl = document.getElementById("reunion-counter");
    if (reunionEl) {
      if (siteData.nextReunionDate) {
        const targetReunion = new Date(`${siteData.nextReunionDate}T00:00:00`);
        if (!Number.isNaN(targetReunion.getTime())) {
          const daysLeft = Math.ceil((targetReunion.getTime() - Date.now()) / 86400000);
          reunionEl.textContent =
            daysLeft > 0
              ? `${daysLeft.toLocaleString()} Days Until Our Next Hug`
              : "Reunion Day Is Here ♥";
          reunionEl.hidden = false;
        } else {
          reunionEl.hidden = true;
        }
      } else {
        reunionEl.hidden = true;
      }
    }
  }

  function updateHeroHeadline() {
    const headlineEl = document.getElementById("hero-headline");
    headlineEl.textContent = isMidnightMode
      ? formatText(siteData.hero.headlineMidnight)
      : formatText(siteData.hero.headlineBefore);
  }

  /* ------------------------------------------------------------------------
     Act 0: Entrance Gate & Audio Toggle
     ------------------------------------------------------------------------ */

  function initEntranceAndHeader() {
    const gate = document.getElementById("entrance-gate");
    const sealBtn = document.getElementById("break-seal-btn");
    const soundBtn = document.getElementById("sound-toggle-btn");
    const soundLabel = document.getElementById("sound-label");
    const midnightToggleBtn = document.getElementById("midnight-toggle-btn");
    const previewMidnightBtn = document.getElementById("preview-midnight-btn");
    const launchHeartBtn = document.getElementById("launch-heart-btn");

    document.body.classList.add("is-sealed");

    sealBtn.addEventListener("click", () => {
      gate.classList.add("is-opened");
      document.body.classList.remove("is-sealed");

      if (NS.Audio) NS.Audio.playSealChime();
      if (NS.Sky) {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight * 0.42;
        NS.Sky.launchFirework(cx, cy, "burst");
        window.setTimeout(() => NS.Sky.launchFirework(cx - 120, cy - 40, "heart"), 220);
        window.setTimeout(() => NS.Sky.launchFirework(cx + 120, cy - 40, "burst"), 420);
      }

      window.setTimeout(() => {
        gate.setAttribute("hidden", "");
        previewMidnightBtn.focus({ preventScroll: true });
      }, 800);
    });

    soundBtn.addEventListener("click", () => {
      if (!NS.Audio) return;
      const next = !NS.Audio.isEnabled();
      NS.Audio.setAmbient(next);
      soundBtn.setAttribute("aria-pressed", String(next));
      soundLabel.textContent = next ? "Chimes: On" : "Chimes: Off";
      const iconEl = document.getElementById("sound-icon");
      if (iconEl) iconEl.classList.toggle("is-spinning", next);
    });

    const trackSelect = document.getElementById("sound-track-select");
    if (trackSelect) {
      trackSelect.addEventListener("change", () => {
        if (!NS.Audio) return;
        NS.Audio.setTrack(trackSelect.value);
        if (!NS.Audio.isEnabled()) {
          NS.Audio.setAmbient(true);
          soundBtn.setAttribute("aria-pressed", "true");
          soundLabel.textContent = "Chimes: On";
          const iconEl = document.getElementById("sound-icon");
          if (iconEl) iconEl.classList.add("is-spinning");
        }
      });
    }

    function syncMidnightControls() {
      midnightToggleBtn.setAttribute("aria-pressed", String(isMidnightMode));
      previewMidnightBtn.querySelector("span").textContent = isMidnightMode
        ? "Back to Countdown"
        : "Preview Midnight Toast";
      updateHeroHeadline();
    }

    function toggleMidnight(forceState) {
      isMidnightMode = typeof forceState === "boolean" ? forceState : !isMidnightMode;
      syncMidnightControls();
      if (NS.Sky) NS.Sky.setCelebrationMode(isMidnightMode);
      if (isMidnightMode && NS.Audio) NS.Audio.playSealChime();
      renderCountdownTick();
    }

    midnightToggleBtn.addEventListener("click", () => toggleMidnight());
    previewMidnightBtn.addEventListener("click", () => toggleMidnight());

    launchHeartBtn.addEventListener("click", () => {
      if (NS.Sky) {
        const x = window.innerWidth * (0.28 + Math.random() * 0.44);
        const y = window.innerHeight * (0.2 + Math.random() * 0.25);
        NS.Sky.launchFirework(x, y, "heart");
      }
    });
  }

  /* ------------------------------------------------------------------------
     Act I: Live Countdown to 2027
     ------------------------------------------------------------------------ */

  function resolveTargetDate() {
    const now = new Date();
    if (siteData.targetMidnight && siteData.targetMidnight !== "auto") {
      const custom = new Date(siteData.targetMidnight);
      if (!Number.isNaN(custom.getTime())) return custom;
    }
    // If opened on January 1st of the new year, celebrate all day!
    if (now.getMonth() === 0 && now.getDate() === 1) {
      return new Date(now.getFullYear(), 0, 1, 0, 0, 0);
    }
    return new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
  }

  function renderCountdownTick() {
    const target = resolveTargetDate();
    const now = new Date();
    const diff = target.getTime() - now.getTime();
    const badge = document.getElementById("countdown-badge");

    if (isMidnightMode || diff <= 0) {
      document.getElementById("cd-days").textContent = "00";
      document.getElementById("cd-hours").textContent = "00";
      document.getElementById("cd-minutes").textContent = "00";
      document.getElementById("cd-seconds").textContent = "00";
      badge.textContent = `Midnight Celebration • Welcome ${target.getFullYear()}`;
      if (diff <= 0 && !isMidnightMode) {
        isMidnightMode = true;
        document.getElementById("midnight-toggle-btn").setAttribute("aria-pressed", "true");
        updateHeroHeadline();
        if (NS.Sky) NS.Sky.setCelebrationMode(true);
      }
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    document.getElementById("cd-days").textContent = String(days).padStart(2, "0");
    document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cd-minutes").textContent = String(minutes).padStart(2, "0");
    document.getElementById("cd-seconds").textContent = String(seconds).padStart(2, "0");
    badge.textContent = `Counting down to Jan 1, ${target.getFullYear()} • 00:00`;
  }

  function initCountdown() {
    renderCountdownTick();
    if (countdownInterval) clearInterval(countdownInterval);
    countdownInterval = window.setInterval(renderCountdownTick, 1000);
  }

  /* ------------------------------------------------------------------------
     Act II: Interactive 27-Star Kissing Constellation (Separate from Reel)
     ------------------------------------------------------------------------ */

  const constellation = NS.CONSTELLATION || null;
  let traceTimers = [];

  function starToDialogItem(star) {
    const starNum = star.id.replace("S", "");
    const groupLabel =
      star.group === "center"
        ? "Shared Center Star"
        : star.group === "her"
          ? "Her Silhouette (13 Stars)"
          : "His Silhouette (13 Stars)";

    return {
      id: star.id,
      frameCode: `STAR ${starNum} / 27`,
      chapterLabel: "27-Star Constellation",
      date: star.date || `Star ${starNum} of 27`,
      location: groupLabel,
      title: star.name,
      caption: "",
      type: star.type || "image",
      src: star.src || "",
      poster: star.poster || "",
      placeholderPrompt:
        star.placeholderPrompt ||
        `Drop a photo or video in media/constellation/ and set src on ${star.id}.`,
    };
  }

  function openConstellationDialogById(starId, triggerEl) {
    const stars = constellation && Array.isArray(constellation.stars) ? constellation.stars : [];
    const idx = stars.findIndex((s) => s.id === starId);
    if (idx === -1) return;

    currentDialogList = stars.map(starToDialogItem);
    currentDialogIndex = idx;
    lastFocusedTrigger = triggerEl || document.activeElement;
    renderDialogSlide();

    if (typeof memoryDialog.showModal === "function" && !memoryDialog.open) {
      memoryDialog.showModal();
    }
  }

  function selectStar(starId) {
    const stars = constellation && Array.isArray(constellation.stars) ? constellation.stars : [];
    const star = stars.find((s) => s.id === starId);
    if (!star) return;
    activeStarId = star.id;

    document.querySelectorAll(".star-node").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.id === star.id);
    });

    document.querySelectorAll(".constellation-line").forEach((line) => {
      const lit = line.dataset.from === star.id || line.dataset.to === star.id;
      line.classList.toggle("is-lit", lit);
    });

    const starNum = star.id.replace("S", "");
    const groupLabel =
      star.group === "center"
        ? "Shared Center Star"
        : star.group === "her"
          ? "Her Silhouette (13 Stars)"
          : "His Silhouette (13 Stars)";
    const hasMedia = Boolean(star.src && star.src.trim());
    const mediaTag = star.type === "video" ? "Video Slot" : "Photo Slot";

    document.getElementById("inspector-frame").textContent = `STAR ${starNum} / 27`;
    document.getElementById("inspector-date").textContent = groupLabel;
    document.getElementById("inspector-title").textContent = star.name;
    document.getElementById("inspector-caption").textContent = star.meaning;
    document.getElementById("inspector-location").textContent = hasMedia
      ? `${mediaTag} Loaded • Click star to open`
      : `${mediaTag} Ready • Click star to reveal`;

    const openBtn = document.getElementById("inspector-open-btn");
    openBtn.hidden = false;
    openBtn.textContent = "Open Star Moment →";
    openBtn.onclick = () => openConstellationDialogById(star.id, openBtn);
  }

  function renderConstellation() {
    const svg = document.getElementById("constellation-svg");
    const nodesContainer = document.getElementById("star-nodes");
    svg.replaceChildren();
    nodesContainer.replaceChildren();

    const stars = constellation && Array.isArray(constellation.stars) ? constellation.stars : [];
    const edges = constellation && Array.isArray(constellation.edges) ? constellation.edges : [];
    const starMap = new Map(stars.map((s) => [s.id, s]));

    edges.forEach(([fromId, toId]) => {
      const a = starMap.get(fromId);
      const b = starMap.get(toId);
      if (!a || !b) return;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", String(a.x));
      line.setAttribute("y1", String(a.y));
      line.setAttribute("x2", String(b.x));
      line.setAttribute("y2", String(b.y));
      line.classList.add("constellation-line");
      line.dataset.from = fromId;
      line.dataset.to = toId;
      svg.appendChild(line);
    });

    stars.forEach((star) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "star-node";
      if (star.group === "center") btn.classList.add("is-center");
      if (star.src && star.src.trim()) btn.classList.add("is-memory");
      btn.dataset.id = star.id;
      btn.style.left = `${star.x}%`;
      btn.style.top = `${star.y}%`;
      btn.style.setProperty("--star-scale", String(star.size || 1));
      btn.setAttribute("aria-label", `${star.id}: ${star.name} — click to open moment`);

      const core = document.createElement("span");
      core.className = "star-core";
      core.setAttribute("aria-hidden", "true");

      const label = document.createElement("span");
      label.className = "star-label";
      label.textContent = star.group === "center" ? "★ Alpha Kiss (14/27)" : star.name;

      btn.append(core, label);

      btn.addEventListener("mouseenter", () => selectStar(star.id));
      btn.addEventListener("focus", () => selectStar(star.id));
      btn.addEventListener("click", () => {
        selectStar(star.id);
        openConstellationDialogById(star.id, btn);
      });

      nodesContainer.appendChild(btn);
    });

    selectStar(stars.some((s) => s.id === activeStarId) ? activeStarId : (stars[0] && stars[0].id));

    const traceBtn = document.getElementById("trace-constellation-btn");
    if (traceBtn) {
      traceBtn.onclick = () => {
        traceTimers.forEach((id) => clearTimeout(id));
        traceTimers = [];

        const herSeq = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S12", "S11", "S10", "S09", "S08", "S13"];
        const hisSeq = ["S17", "S16", "S15", "S19", "S20", "S21", "S22", "S18", "S26", "S25", "S24", "S23", "S27"];

        document.querySelectorAll(".constellation-line").forEach((l) => l.classList.add("is-lit"));
        nodesContainer.querySelectorAll(".star-node").forEach((n) => n.classList.remove("is-traced"));

        herSeq.forEach((id, idx) => {
          traceTimers.push(
            window.setTimeout(() => {
              const herBtn = nodesContainer.querySelector(`[data-id="${id}"]`);
              const hisBtn = nodesContainer.querySelector(`[data-id="${hisSeq[idx]}"]`);
              if (herBtn) {
                herBtn.classList.add("is-traced");
                traceTimers.push(window.setTimeout(() => herBtn.classList.remove("is-traced"), 720));
              }
              if (hisBtn) {
                hisBtn.classList.add("is-traced");
                traceTimers.push(window.setTimeout(() => hisBtn.classList.remove("is-traced"), 720));
              }
            }, idx * 85)
          );
        });

        traceTimers.push(
          window.setTimeout(() => {
            selectStar("S14");
            const centerBtn = nodesContainer.querySelector('[data-id="S14"]');
            if (centerBtn && NS.Sky) {
              const r = centerBtn.getBoundingClientRect();
              NS.Sky.launchFirework(r.left + r.width / 2, r.top, "heart");
            }
            if (NS.Audio) NS.Audio.playSealChime();
          }, herSeq.length * 85 + 120)
        );
      };
    }
  }

  /* ------------------------------------------------------------------------
     Act III: 35mm Memory Reel & Video Theatre
     ------------------------------------------------------------------------ */

  function getFilteredMemories() {
    if (activeFilter === "all") return memories;
    if (activeFilter === "image" || activeFilter === "video") {
      return memories.filter((m) => m.type === activeFilter);
    }
    return memories.filter((m) => m.chapter === activeFilter);
  }

  function updateArchiveStatusPill() {
    const pill = document.getElementById("archive-status-pill");
    if (!pill) return;
    const total = memories.length;
    const filled = memories.filter((m) => Boolean(m.src && m.src.trim())).length;
    const reels = memories.filter((m) => m.type === "video" && m.src && m.src.trim()).length;
    const photos = memories.filter((m) => m.type === "image" && m.src && m.src.trim()).length;

    if (filled === 0) {
      pill.textContent = `${total} Keepsake Frames Ready • Waiting for your photos & videos in media/`;
    } else if (filled < total) {
      pill.textContent = `${filled} of ${total} Memory Frames Loaded • Photos & Videos Ready`;
    } else {
      pill.textContent = `${total} Memory Reel Frames Loaded (${reels} Occasion Reels + ${photos} Photos) ✨`;
    }
  }

  function createMemoryMediaPreview(mem) {
    const frame = document.createElement("div");
    frame.className = "memory-frame";

    const badges = document.createElement("div");
    badges.className = "frame-badges";

    const codePill = document.createElement("span");
    codePill.className = "frame-type-pill";
    codePill.textContent = mem.frameCode;

    const kindPill = document.createElement("span");
    kindPill.className = "frame-type-pill";
    kindPill.textContent = mem.type === "video" ? "VIDEO" : "PHOTO";

    badges.append(codePill, kindPill);
    frame.appendChild(badges);

    const hasMedia = Boolean(mem.src && mem.src.trim());
    if (!hasMedia) {
      frame.appendChild(buildPlaceholderFrame(mem, false));
      return frame;
    }

    if (mem.type === "video") {
      const video = document.createElement("video");
      video.src = mem.src;
      if (mem.poster) video.poster = mem.poster;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = mem.poster ? "none" : "metadata";

      const playBadge = document.createElement("span");
      playBadge.className = "video-play-badge";
      playBadge.setAttribute("aria-hidden", "true");
      playBadge.textContent = "▶";

      video.addEventListener("error", () => {
        video.remove();
        playBadge.remove();
        frame.appendChild(buildPlaceholderFrame({
          ...mem,
          placeholderPrompt: `Video not found at ${mem.src}`,
        }));
      });

      frame.append(video, playBadge);
      frame.dataset.hasVideo = "true";
      return frame;
    }

    const img = document.createElement("img");
    img.src = mem.src;
    img.alt = mem.title;
    img.loading = "lazy";
    img.decoding = "async";

    img.addEventListener("error", () => {
      img.remove();
      frame.appendChild(buildPlaceholderFrame({
        ...mem,
        placeholderPrompt: `Photo not found at ${mem.src}`,
      }));
    });

    frame.appendChild(img);
    return frame;
  }

  function renderMemoryGrid() {
    updateArchiveStatusPill();
    const grid = document.getElementById("memory-grid");
    grid.replaceChildren();

    const list = getFilteredMemories();
    currentDialogList = list;

    list.forEach((mem) => {
      const card = document.createElement("article");
      card.className = "memory-card";

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "memory-trigger";

      const frame = createMemoryMediaPreview(mem);

      const body = document.createElement("div");
      body.className = "memory-body";

      const meta = document.createElement("div");
      meta.className = "memory-meta";

      const dateSpan = document.createElement("span");
      dateSpan.textContent = mem.date;

      const chapSpan = document.createElement("span");
      chapSpan.textContent = mem.chapterLabel || mem.chapter;

      meta.append(dateSpan, chapSpan);

      const title = document.createElement("h3");
      title.className = "memory-title";
      title.textContent = mem.title;

      body.append(meta, title);
      trigger.append(frame, body);

      // Gentle muted preview on hover/focus for video clips
      if (frame.dataset.hasVideo === "true") {
        const video = frame.querySelector("video");
        trigger.addEventListener("mouseenter", () => {
          if (video) video.play().catch(() => {});
        });
        trigger.addEventListener("mouseleave", () => {
          if (video) {
            video.pause();
            video.currentTime = 0;
          }
        });
      }

      trigger.addEventListener("click", () => openMemoryDialogById(mem.id, trigger));

      card.appendChild(trigger);
      grid.appendChild(card);
    });
  }

  function initFilterBar() {
    const chips = document.querySelectorAll(".filter-chip");
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        activeFilter = chip.dataset.filter || "all";
        chips.forEach((c) => c.classList.toggle("is-active", c === chip));
        renderMemoryGrid();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Lightbox Theatre <dialog>
     ------------------------------------------------------------------------ */

  const memoryDialog = document.getElementById("memory-dialog");
  const dialogStage = document.getElementById("dialog-media-stage");

  function clearDialogMedia() {
    const vid = dialogStage.querySelector("video");
    if (vid) {
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
    }
    dialogStage.replaceChildren();
  }

  function renderDialogSlide() {
    clearDialogMedia();
    const mem = currentDialogList[currentDialogIndex];
    if (!mem) return;

    document.getElementById("dialog-frame-code").textContent = mem.frameCode;
    document.getElementById("dialog-chapter").textContent = mem.chapterLabel || mem.chapter;
    document.getElementById("dialog-date-loc").textContent = `${mem.date} • ${mem.location}`;
    document.getElementById("dialog-title").textContent = mem.title;
    const captionEl = document.getElementById("dialog-caption");
    captionEl.textContent = "";
    captionEl.hidden = true;
    document.getElementById("dialog-counter").textContent = `${currentDialogIndex + 1} / ${currentDialogList.length}`;

    const hasMedia = Boolean(mem.src && mem.src.trim());
    if (!hasMedia) {
      dialogStage.appendChild(buildPlaceholderFrame(mem, true));
      return;
    }

    if (mem.type === "video") {
      const video = document.createElement("video");
      video.src = mem.src;
      if (mem.poster) video.poster = mem.poster;
      video.controls = true;
      video.playsInline = true;
      video.autoplay = true;
      video.addEventListener("error", () => {
        clearDialogMedia();
        dialogStage.appendChild(
          buildPlaceholderFrame(
            { ...mem, placeholderPrompt: `Could not load video: ${mem.src}` },
            true
          )
        );
      });
      dialogStage.appendChild(video);
    } else {
      const img = document.createElement("img");
      img.src = mem.src;
      img.alt = mem.title;
      img.addEventListener("error", () => {
        clearDialogMedia();
        dialogStage.appendChild(
          buildPlaceholderFrame(
            { ...mem, placeholderPrompt: `Could not load photo: ${mem.src}` },
            true
          )
        );
      });
      dialogStage.appendChild(img);
    }
  }

  function openMemoryDialogById(memId, triggerEl) {
    const filtered = getFilteredMemories();
    let idx = filtered.findIndex((m) => m.id === memId);
    if (idx === -1) {
      currentDialogList = memories.slice();
      idx = currentDialogList.findIndex((m) => m.id === memId);
    } else {
      currentDialogList = filtered;
    }
    if (idx === -1) return;

    currentDialogIndex = idx;
    lastFocusedTrigger = triggerEl || document.activeElement;
    renderDialogSlide();

    if (typeof memoryDialog.showModal === "function" && !memoryDialog.open) {
      memoryDialog.showModal();
    }
  }

  function initMemoryDialog() {
    const closeBtn = document.getElementById("dialog-close-btn");
    const prevBtn = document.getElementById("dialog-prev-btn");
    const nextBtn = document.getElementById("dialog-next-btn");

    function stepSlide(delta) {
      if (!currentDialogList.length) return;
      currentDialogIndex =
        (currentDialogIndex + delta + currentDialogList.length) % currentDialogList.length;
      renderDialogSlide();
    }

    prevBtn.addEventListener("click", () => stepSlide(-1));
    nextBtn.addEventListener("click", () => stepSlide(1));
    closeBtn.addEventListener("click", () => memoryDialog.close());

    // Backdrop click light-dismiss
    memoryDialog.addEventListener("click", (event) => {
      if (event.target === memoryDialog) {
        memoryDialog.close();
      }
    });

    memoryDialog.addEventListener("close", () => {
      clearDialogMedia();
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
        lastFocusedTrigger.focus({ preventScroll: true });
      }
    });

    document.addEventListener("keydown", (event) => {
      if (!memoryDialog.open) return;
      if (event.key === "ArrowLeft") stepSlide(-1);
      if (event.key === "ArrowRight") stepSlide(1);
    });
  }

  /* ------------------------------------------------------------------------
     Act V: Flip Keepsake Cards
     ------------------------------------------------------------------------ */

  function renderReasonsDeck() {
    const calcPill = document.getElementById("reasons-calc-pill");
    if (calcPill) {
      calcPill.textContent =
        (siteData.reasonsMeta && siteData.reasonsMeta.badge) ||
        `${siteData.reasons.length} Keepsake Cards`;
    }
    const grid = document.getElementById("reasons-grid");
    grid.replaceChildren();

    const cardButtons = [];
    siteData.reasons.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flip-card";
      btn.setAttribute("aria-pressed", "false");

      const inner = document.createElement("div");
      inner.className = "flip-card-inner";

      // Front face
      const front = document.createElement("div");
      front.className = "flip-face flip-front";

      const frontTag = document.createElement("span");
      frontTag.className = "mono-tag";
      frontTag.textContent = item.tag;

      const frontTitle = document.createElement("h3");
      frontTitle.className = "flip-front-title";
      frontTitle.textContent = item.frontTitle;

      const hint = document.createElement("span");
      hint.className = "flip-hint";
      hint.textContent = "Tap to turn card ↻";

      front.append(frontTag, frontTitle, hint);

      // Back face
      const back = document.createElement("div");
      back.className = "flip-face flip-back";

      const backTag = document.createElement("span");
      backTag.className = "mono-tag";
      backTag.textContent = item.tag;

      const backText = document.createElement("p");
      backText.className = "flip-back-text";
      backText.textContent = item.backText;

      const backHint = document.createElement("span");
      backHint.className = "flip-hint";
      backHint.textContent = "♥ Always true";

      back.append(backTag, backText, backHint);

      inner.append(front, back);
      btn.appendChild(inner);

      btn.addEventListener("click", () => {
        const flipped = btn.classList.toggle("is-flipped");
        btn.setAttribute("aria-pressed", String(flipped));
      });

      grid.appendChild(btn);
      cardButtons.push(btn);
    });

    document.getElementById("shuffle-reason-btn").onclick = () => {
      if (!cardButtons.length) return;
      cardButtons.forEach((b) => b.classList.remove("is-highlighted"));
      const unflipped = cardButtons.filter((b) => !b.classList.contains("is-flipped"));
      const pool = unflipped.length ? unflipped : cardButtons;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      chosen.classList.add("is-flipped", "is-highlighted");
      chosen.setAttribute("aria-pressed", "true");
      chosen.scrollIntoView({ behavior: "smooth", block: "nearest" });
      if (NS.Sky) {
        const rect = chosen.getBoundingClientRect();
        NS.Sky.launchFirework(rect.left + rect.width / 2, rect.top + 30, "burst");
      }
    };

    document.getElementById("flip-all-btn").onclick = () => {
      const anyUnflipped = cardButtons.some((b) => !b.classList.contains("is-flipped"));
      cardButtons.forEach((b) => {
        b.classList.toggle("is-flipped", anyUnflipped);
        b.setAttribute("aria-pressed", String(anyUnflipped));
      });
    };
  }

  /* ------------------------------------------------------------------------
     Act VI: Wish Lanterns
     ------------------------------------------------------------------------ */

  function initWishes() {
    const wishForm = document.getElementById("wish-form");
    const wishInput = document.getElementById("wish-input");
    const wishListEl = document.getElementById("wish-list");
    const clearBtn = document.getElementById("clear-wishes-btn");

    let wishes = loadJson(WISHES_KEY, []);
    if (!Array.isArray(wishes)) wishes = [];

    function renderWishes() {
      wishListEl.replaceChildren();
      clearBtn.hidden = wishes.length === 0;

      if (!wishes.length) {
        const empty = document.createElement("li");
        empty.className = "wish-empty";
        empty.textContent = "No wishes released yet — send the first lantern into tonight's sky.";
        wishListEl.appendChild(empty);
        return;
      }

      wishes.forEach((text) => {
        const li = document.createElement("li");
        li.className = "wish-pill";
        li.textContent = `✦ ${text}`;
        wishListEl.appendChild(li);
      });
    }

    renderWishes();

    // Gently float up to 5 saved wishes on load
    if (NS.Sky && wishes.length) {
      wishes.slice(0, 5).forEach((text, i) => {
        window.setTimeout(() => NS.Sky.spawnLantern(text), 1100 + i * 1600);
      });
    }

    wishForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const val = wishInput.value.trim();
      if (!val) return;
      wishes.unshift(val);
      wishes = wishes.slice(0, 20);
      saveJson(WISHES_KEY, wishes);
      wishInput.value = "";
      renderWishes();

      if (NS.Sky) {
        NS.Sky.spawnLantern(val);
        NS.Sky.launchFirework(window.innerWidth * 0.5, window.innerHeight * 0.35, "burst");
      }
      if (NS.Audio) NS.Audio.playLetterChord();
    });

    clearBtn.addEventListener("click", () => {
      wishes = [];
      saveJson(WISHES_KEY, wishes);
      renderWishes();
    });
  }

  /* ------------------------------------------------------------------------
     Act VII: Wax-Sealed Midnight Letter
     ------------------------------------------------------------------------ */

  function initEnvelope() {
    const wrapper = document.getElementById("envelope-wrapper");
    const paper = document.getElementById("letter-paper");
    const toggleBtn = document.getElementById("envelope-toggle-btn");
    const btnText = document.getElementById("envelope-btn-text");

    toggleBtn.addEventListener("click", () => {
      const opening = !wrapper.classList.contains("is-open");
      wrapper.classList.toggle("is-open", opening);
      toggleBtn.setAttribute("aria-expanded", String(opening));
      paper.setAttribute("aria-hidden", String(!opening));
      btnText.textContent = opening ? "Fold Midnight Letter" : "Open Midnight Letter";

      if (opening && NS.Audio) {
        NS.Audio.playLetterChord();
      }
      if (opening && NS.Sky) {
        const rect = wrapper.getBoundingClientRect();
        NS.Sky.launchFirework(rect.left + rect.width / 2, Math.max(120, rect.top), "heart");
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Observer
     ------------------------------------------------------------------------ */

  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Creator Studio Dialog (Media Preview & Config Exporter)
     ------------------------------------------------------------------------ */

  function downloadTextFile(filename, content) {
    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function initCreatorStudio() {
    const studioDialog = document.getElementById("studio-dialog");
    const openBtn = document.getElementById("open-studio-btn");
    const closeBtn = document.getElementById("studio-close-btn");
    const gfInput = document.getElementById("studio-gf-name");
    const yourInput = document.getElementById("studio-your-name");
    const dateInput = document.getElementById("studio-start-date");
    const reunionInput = document.getElementById("studio-reunion-date");
    const applyNamesBtn = document.getElementById("studio-apply-names-btn");
    const downloadSiteBtn = document.getElementById("studio-download-site-btn");
    const downloadMemoriesBtn = document.getElementById("studio-download-memories-btn");
    const downloadConstellationBtn = document.getElementById("studio-download-constellation-btn");
    const addFrameBtn = document.getElementById("studio-add-frame-btn");
    const tabReelBtn = document.getElementById("studio-tab-reel");
    const tabStarsBtn = document.getElementById("studio-tab-stars");
    const collectionHint = document.getElementById("studio-collection-hint");
    const slotList = document.getElementById("studio-slot-list");

    let studioMode = "reel";

    function renderStudioSlots() {
      slotList.replaceChildren();
      const stars = constellation && Array.isArray(constellation.stars) ? constellation.stars : [];
      const items = studioMode === "stars" ? stars : memories;

      items.forEach((item) => {
        const keyPrefix = studioMode === "stars" ? "star:" : "mem:";
        const exportKey = `${keyPrefix}${item.id}`;

        const row = document.createElement("div");
        row.className = "studio-slot-row";

        const info = document.createElement("div");
        info.className = "studio-slot-info";

        const title = document.createElement("span");
        title.className = "studio-slot-title";
        title.textContent =
          studioMode === "stars" ? `${item.id} — ${item.name}` : `${item.frameCode} — ${item.title}`;

        const fileStatus = document.createElement("span");
        fileStatus.className = "studio-slot-file";
        const currentExport = studioExportPaths.get(exportKey) || item.src;
        fileStatus.textContent = currentExport ? currentExport : "No media attached yet";

        info.append(title, fileStatus);

        const uploadLabel = document.createElement("label");
        uploadLabel.className = "studio-upload-label";
        uploadLabel.textContent = "Choose Photo/Video";

        const fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.accept = "image/*,video/*";

        fileInput.addEventListener("change", () => {
          const file = fileInput.files && fileInput.files[0];
          if (!file) return;
          const isVid = file.type.startsWith("video/");
          item.type = isVid ? "video" : "image";
          item.src = URL.createObjectURL(file);

          const folder =
            studioMode === "stars"
              ? "media/constellation"
              : isVid
                ? "media/videos"
                : "media/photos";
          const suggested = `${folder}/${file.name}`;
          studioExportPaths.set(exportKey, suggested);
          fileStatus.textContent = `Previewing → ${suggested}`;

          if (studioMode === "stars") {
            renderConstellation();
          } else {
            renderMemoryGrid();
          }
        });

        uploadLabel.appendChild(fileInput);
        row.append(info, uploadLabel);
        slotList.appendChild(row);
      });
    }

    function syncStudioMode(nextMode) {
      studioMode = nextMode;
      const isStars = studioMode === "stars";
      tabReelBtn.classList.toggle("is-active", !isStars);
      tabReelBtn.setAttribute("aria-selected", String(!isStars));
      tabStarsBtn.classList.toggle("is-active", isStars);
      tabStarsBtn.setAttribute("aria-selected", String(isStars));

      addFrameBtn.hidden = isStars;
      downloadMemoriesBtn.hidden = isStars;
      downloadConstellationBtn.hidden = !isStars;

      collectionHint.textContent = isStars
        ? "Attach any photo or video to each of your 27 Constellation Stars (saved in media/constellation/). These only pop up when clicking each star dot."
        : "Attach photos or videos to your Memory Reel (and add extra frames anytime). Copy files into media/photos/ or media/videos/, then download memories.js.";

      renderStudioSlots();
    }

    function populateStudio() {
      gfInput.value = siteData.girlfriendName || "";
      yourInput.value = siteData.yourName || "";
      dateInput.value = siteData.relationshipStartDate || "";
      if (reunionInput) reunionInput.value = siteData.nextReunionDate || "";
      syncStudioMode(studioMode);
    }

    tabReelBtn.addEventListener("click", () => syncStudioMode("reel"));
    tabStarsBtn.addEventListener("click", () => syncStudioMode("stars"));

    addFrameBtn.addEventListener("click", () => {
      const nextNum = memories.length + 1;
      const padded = String(nextNum).padStart(2, "0");
      memories.push({
        id: `mem-${padded}`,
        frameCode: `EXP ${padded}`,
        type: "image",
        src: "",
        poster: "",
        chapter: "milestones",
        chapterLabel: "Milestones",
        date: "2026 / 2027",
        location: "Our Memory Reel",
        title: `Memory Frame ${padded}`,
        caption: "A brand-new frame added to our Memory Reel — ready for a photo or video.",
        placeholderPrompt: "Drop a photo in media/photos/ or video in media/videos/.",
      });
      renderMemoryGrid();
      renderStudioSlots();
    });

    function openStudio() {
      populateStudio();
      if (typeof studioDialog.showModal === "function" && !studioDialog.open) {
        studioDialog.showModal();
      }
    }

    openBtn.addEventListener("click", openStudio);
    closeBtn.addEventListener("click", () => studioDialog.close());

    studioDialog.addEventListener("click", (event) => {
      if (event.target === studioDialog) studioDialog.close();
    });

    document.addEventListener("keydown", (event) => {
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (event.shiftKey && event.key.toLowerCase() === "e" && tag !== "INPUT" && tag !== "TEXTAREA") {
        openStudio();
      }
    });

    applyNamesBtn.addEventListener("click", () => {
      siteData.girlfriendName = gfInput.value.trim() || "My Love";
      siteData.yourName = yourInput.value.trim() || "Yours Always";
      siteData.relationshipStartDate = dateInput.value || "";
      if (reunionInput) siteData.nextReunionDate = reunionInput.value || "";
      applySiteCopy();
    });

    downloadSiteBtn.addEventListener("click", () => {
      siteData.girlfriendName = gfInput.value.trim() || siteData.girlfriendName;
      siteData.yourName = yourInput.value.trim() || siteData.yourName;
      siteData.relationshipStartDate = dateInput.value || "";
      if (reunionInput) siteData.nextReunionDate = reunionInput.value || "";
      applySiteCopy();

      const out = [
        "window.NewYearKeepsake = window.NewYearKeepsake || {};",
        `window.NewYearKeepsake.SITE_DATA = ${JSON.stringify(siteData, null, 2)};`,
        "",
      ].join("\n");
      downloadTextFile("site-data.js", out);
    });

    downloadMemoriesBtn.addEventListener("click", () => {
      const exportList = memories.map((mem) => {
        const exportSrc =
          studioExportPaths.get(`mem:${mem.id}`) ||
          (mem.src && !mem.src.startsWith("blob:") ? mem.src : "");
        return {
          ...mem,
          src: exportSrc,
        };
      });
      const out = [
        "window.NewYearKeepsake = window.NewYearKeepsake || {};",
        `window.NewYearKeepsake.MEMORIES = ${JSON.stringify(exportList, null, 2)};`,
        "",
      ].join("\n");
      downloadTextFile("memories.js", out);
    });

    downloadConstellationBtn.addEventListener("click", () => {
      if (!constellation) return;
      const exportStars = constellation.stars.map((star) => {
        const exportSrc =
          studioExportPaths.get(`star:${star.id}`) ||
          (star.src && !star.src.startsWith("blob:") ? star.src : "");
        return {
          ...star,
          src: exportSrc,
        };
      });
      const out = [
        "window.NewYearKeepsake = window.NewYearKeepsake || {};",
        `window.NewYearKeepsake.CONSTELLATION = ${JSON.stringify(
          { ...constellation, stars: exportStars },
          null,
          2
        )};`,
        "",
      ].join("\n");
      downloadTextFile("constellation.js", out);
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  document.addEventListener("DOMContentLoaded", () => {
    if (NS.Sky) NS.Sky.init();
    applySiteCopy();
    initEntranceAndHeader();
    initCountdown();
    renderConstellation();
    initFilterBar();
    renderMemoryGrid();
    initMemoryDialog();
    renderReasonsDeck();
    initWishes();
    initEnvelope();
    initScrollReveal();
    initCreatorStudio();
  });
})();
