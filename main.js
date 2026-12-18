/* ==========================================================================
   D — interactive monogram
   Zero dependencies. One loop drives every live value.

   01. Helpers & DOM
   02. DustField — drifting embers behind the letter
   03. AmbientAudio — optional synthesised drone + pulse chimes
   04. Motion, pointer & interaction
   05. Intro / replay choreography
   06. Boot
   ========================================================================== */

(() => {
  "use strict";

  /* 01. Helpers & DOM ----------------------------------------------------- */
  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const TAU = Math.PI * 2;

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  let reduced = motionQuery.matches;

  const ORBIT_RX = 560;
  const ORBIT_RY = 207;
  const SLAT_COUNT = 9;
  const SLAT_TRAVEL = 1660;
  const SHEEN_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

  const dom = {
    app: $("#app"),
    stage: $("#stage"),
    tilt: $("#stageTilt"),
    depth: $("#dDepth"),
    echoWarm: $("#echoWarm"),
    echoCool: $("#echoCool"),
    chrome: $("#chrome"),
    spot: $("#spot"),
    sheenBurst: $("#sheenBurst"),
    slats: $$(".slat-in"),
    dots: {
      aBack: $('[data-dot="a-back"]'),
      aFront: $('[data-dot="a-front"]'),
      bBack: $('[data-dot="b-back"]'),
      bFront: $('[data-dot="b-front"]'),
    },
    dustCanvas: $("#dust"),
    shockLayer: $("#shockLayer"),
    soundToggle: $("#soundToggle"),
    soundState: $("#soundState"),
    replayBtn: $("#replayBtn"),
    cursor: $("#cursor"),
    cursorRing: $("#cursorRing"),
    cursorDot: $("#cursorDot"),
  };

  const pointer = {
    x: 0,
    y: 0,
    active: false,
    down: false,
    type: "mouse",
  };

  const motion = {
    t: 0,
    sx: 0,
    sy: 0,
    vx: 0,
    vy: 0,
    pulse: 0,
    pulseCount: 0,
    orbitAngle: -0.62,
    introExtra: 1,
    live: false,
    introRunning: false,
    stageW: 600,
  };

  const cursor = {
    enabled: false,
    shown: false,
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    ringX: window.innerWidth / 2,
    ringY: window.innerHeight / 2,
    dotX: window.innerWidth / 2,
    dotY: window.innerHeight / 2,
  };

  let rafId = 0;
  let running = false;
  let lastTime = 0;

  /* 02. DustField ---------------------------------------------------------- */
  class DustField {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.parts = [];
      this.resize();
    }

    make() {
      const roll = Math.random();
      return {
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        z: 0.3 + Math.random() * 0.7,
        r: 0.4 + Math.random() * 1.15,
        base: 0.1 + Math.random() * 0.3,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        phase: Math.random() * TAU,
        tw: 0.35 + Math.random() * 1.0,
        kind: roll < 0.16 ? 1 : roll < 0.24 ? 2 : 0,
      };
    }

    resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = w;
      this.h = h;
      this.canvas.width = Math.max(1, Math.round(w * dpr));
      this.canvas.height = Math.max(1, Math.round(h * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const wanted = clamp(Math.round((w * h) / 24000), 22, 58);
      while (this.parts.length < wanted) this.parts.push(this.make());
      if (this.parts.length > wanted) this.parts.length = wanted;
      for (const p of this.parts) {
        p.x = Math.random() * w;
        p.y = Math.random() * h;
      }
    }

    burst(x, y, strength = 1) {
      const reach = 300;
      for (const p of this.parts) {
        const dx = p.x - x;
        const dy = p.y - y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < reach) {
          const force = (1 - dist / reach) * strength * 250;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }
    }

    update(dt, t, sx, sy, animate = true) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      ctx.globalCompositeOperation = "lighter";

      for (const p of this.parts) {
        if (animate) {
          p.x += (p.vx + Math.sin(t * 0.22 + p.phase) * 3.2) * dt;
          p.y += (p.vy - (1.8 + p.z * 4.5)) * dt;
          const damp = Math.exp(-dt * 1.05);
          p.vx *= damp;
          p.vy *= damp;

          const margin = 24;
          if (p.x < -margin) p.x += this.w + margin * 2;
          else if (p.x > this.w + margin) p.x -= this.w + margin * 2;
          if (p.y < -margin) p.y += this.h + margin * 2;
          else if (p.y > this.h + margin) p.y -= this.h + margin * 2;
        }

        const depth = p.z;
        const x = p.x - sx * 34 * depth + Math.sin(t * 0.19 + p.phase) * 8 * depth;
        const y = p.y - sy * 22 * depth + Math.cos(t * 0.16 + p.phase) * 6 * depth;
        const twinkle = animate ? 0.62 + 0.38 * Math.sin(t * p.tw + p.phase) : 1;
        const alpha = clamp(p.base * twinkle, 0, 1);
        const col = p.kind === 1 ? "255,126,64" : p.kind === 2 ? "122,190,255" : "244,236,224";
        const r = p.r * (0.65 + 0.55 * depth);

        if (depth > 0.55) {
          ctx.fillStyle = `rgba(${col},${(alpha * 0.16).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, r * 3.6, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(${col},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
    }
  }

  /* 03. AmbientAudio ------------------------------------------------------- */
  const PENTATONIC = [0, 2, 4, 7, 9]; // D major pentatonic offsets from D5
  const D5 = 587.33;

  class AmbientAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.on = false;
    }

    async enable() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        if (!this.ctx) this.build(new AC());
        if (this.ctx.state === "suspended") await this.ctx.resume();
        this.on = true;
        const now = this.ctx.currentTime;
        const gain = this.master.gain;
        gain.cancelScheduledValues(now);
        gain.setValueAtTime(Math.max(0.0001, gain.value), now);
        gain.linearRampToValueAtTime(0.6, now + 0.9);
        this.chime([0, 7, 12], 0.05, 0.032, 2.2);
        return true;
      } catch (err) {
        console.warn("D: audio unavailable", err);
        return false;
      }
    }

    disable() {
      this.on = false;
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const gain = this.master.gain;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(Math.max(0.0001, gain.value), now);
      gain.linearRampToValueAtTime(0, now + 0.35);
    }

    suspend() {
      if (this.ctx && this.on && this.ctx.state === "running") this.ctx.suspend();
    }

    resume() {
      if (this.ctx && this.on && this.ctx.state === "suspended") this.ctx.resume();
    }

    build(ctx) {
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 16;
      comp.ratio.value = 3;
      comp.attack.value = 0.06;
      comp.release.value = 0.5;

      master.connect(comp);
      comp.connect(ctx.destination);
      this.master = master;

      // Low, slowly breathing drone (D)
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = "lowpass";
      droneFilter.frequency.value = 270;
      droneFilter.Q.value = 0.7;

      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.22;
      droneFilter.connect(droneGain);
      droneGain.connect(master);

      const voices = [
        [73.42, "sine", 0.55],
        [110.0, "triangle", 0.12],
        [146.83, "sine", 0.1],
        [220.0, "sine", 0.04],
      ];
      for (const [freq, type, level] of voices) {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.value = level;
        osc.connect(g);
        g.connect(droneFilter);
        osc.start();
      }

      const filterLfo = ctx.createOscillator();
      filterLfo.frequency.value = 0.055;
      const filterLfoGain = ctx.createGain();
      filterLfoGain.gain.value = 90;
      filterLfo.connect(filterLfoGain);
      filterLfoGain.connect(droneFilter.frequency);
      filterLfo.start();

      // Filtered air
      const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < data.length; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = 760;
      band.Q.value = 0.55;
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.055;
      noise.connect(band);
      band.connect(noiseGain);
      noiseGain.connect(master);
      noise.start();

      // Glassy upper shimmer with a slow tremolo
      const shimmerGain = ctx.createGain();
      shimmerGain.gain.value = 0.011;
      shimmerGain.connect(master);
      for (const freq of [D5, 880.0 * 0.998]) {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;
        osc.connect(shimmerGain);
        osc.start();
      }
      const trem = ctx.createOscillator();
      trem.frequency.value = 0.085;
      const tremGain = ctx.createGain();
      tremGain.gain.value = 0.007;
      trem.connect(tremGain);
      tremGain.connect(shimmerGain.gain);
      trem.start();
    }

    chime(offsets, delay, level, decay = 1.8) {
      if (!this.ctx || !this.on) return;
      const ctx = this.ctx;
      const now = ctx.currentTime + delay;
      offsets.forEach((semi, i) => {
        const freq = D5 * Math.pow(2, semi / 12);
        const start = now + i * 0.06;
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;

        const partial = ctx.createOscillator();
        partial.type = "sine";
        partial.frequency.value = freq * 2.004;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(level * (1 - i * 0.16), start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, start + decay);

        const pg = ctx.createGain();
        pg.gain.value = 0.22;

        osc.connect(g);
        partial.connect(pg);
        pg.connect(g);
        g.connect(this.master);

        osc.start(start);
        partial.start(start);
        osc.stop(start + decay + 0.08);
        partial.stop(start + decay + 0.08);
      });
    }

    pulse(strength = 1) {
      if (!this.ctx || !this.on) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      // Sub thump — the letter's "heartbeat"
      const sub = ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime(118, now);
      sub.frequency.exponentialRampToValueAtTime(43, now + 0.38);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(0.3 * strength, now + 0.016);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
      sub.connect(sg);
      sg.connect(this.master);
      sub.start(now);
      sub.stop(now + 0.68);

      // Glassy answer, stepping through the pentatonic set
      const n = motion.pulseCount;
      const a = PENTATONIC[n % PENTATONIC.length] + 12;
      const b = PENTATONIC[(n + 2) % PENTATONIC.length] + 12;
      const c = a + 12;
      this.chime([a, b, c], 0.02, 0.05 * strength, 2.1);
    }
  }

  /* 04. Motion, pointer & interaction -------------------------------------- */
  const dust = new DustField(dom.dustCanvas);
  const audio = new AmbientAudio();

  let introAnims = [];
  let introTimers = [];

  const later = (fn, ms) => {
    const id = window.setTimeout(fn, ms);
    introTimers.push(id);
    return id;
  };

  const clearIntroTimers = () => {
    for (const id of introTimers) window.clearTimeout(id);
    introTimers = [];
  };

  const cancelIntroAnims = () => {
    for (const anim of introAnims) {
      try {
        anim.cancel();
      } catch (_) {
        /* already finished */
      }
    }
    introAnims = [];
  };

  function resetSlats() {
    dom.slats.forEach((slat, i) => {
      slat.style.transform = `translateY(${i % 2 === 0 ? -SLAT_TRAVEL : SLAT_TRAVEL}px)`;
    });
  }

  function measure() {
    const rect = dom.stage.getBoundingClientRect();
    if (rect.width > 0) motion.stageW = rect.width;
  }

  function updateDots(angle) {
    const place = (frontEl, backEl, a) => {
      const x = Math.cos(a) * ORBIT_RX;
      const y = Math.sin(a) * ORBIT_RY;
      const isFront = y >= 0;
      frontEl.setAttribute("cx", x.toFixed(2));
      frontEl.setAttribute("cy", y.toFixed(2));
      frontEl.setAttribute("opacity", isFront ? "1" : "0");
      backEl.setAttribute("cx", x.toFixed(2));
      backEl.setAttribute("cy", y.toFixed(2));
      backEl.setAttribute("opacity", isFront ? "0" : "1");
    };
    place(dom.dots.aFront, dom.dots.aBack, angle);
    place(dom.dots.bFront, dom.dots.bBack, angle + Math.PI);
  }

  function spawnShockwave(x, y, strength = 1) {
    if (dom.shockLayer.childElementCount > 6) {
      dom.shockLayer.firstElementChild.remove();
    }
    const wave = document.createElement("div");
    wave.className = "shockwave";
    wave.style.left = `${x}px`;
    wave.style.top = `${y}px`;
    wave.style.setProperty("--shock", strength.toFixed(2));

    const core = document.createElement("span");
    core.className = "shockwave__core";
    const ring = document.createElement("span");
    ring.className = "shockwave__ring";
    const echo = document.createElement("span");
    echo.className = "shockwave__ring shockwave__ring--echo";

    wave.append(core, ring, echo);
    dom.shockLayer.append(wave);
    window.setTimeout(() => wave.remove(), 1700);
  }

  function playSheenBurst(duration = 1150) {
    if (!dom.sheenBurst || reduced) return;
    const anim = dom.sheenBurst.animate(
      [
        { transform: "translateX(-1080px)", opacity: 0 },
        { transform: "translateX(-420px)", opacity: 1, offset: 0.2 },
        { transform: "translateX(2100px)", opacity: 0.9, offset: 0.7 },
        { transform: "translateX(2880px)", opacity: 0 },
      ],
      { duration, easing: "cubic-bezier(0.25, 0.5, 0.25, 1)" }
    );
    anim.onfinish = () => {
      try {
        anim.cancel();
      } catch (_) {
        /* noop */
      }
    };
  }

  function triggerPulse(x, y, strength = 1, opts = {}) {
    const { wave = true, sound = true, sheen = true, dustBurst = true } = opts;
    if (reduced) {
      motion.pulse = Math.max(motion.pulse, 0.55 * strength);
      return;
    }
    motion.pulse = clamp(Math.max(motion.pulse, 0.3) + 0.82 * strength, 0, 1.15);
    if (wave) spawnShockwave(x, y, strength);
    if (sheen) playSheenBurst(1150);
    if (dustBurst && strength > 0.5) dust.burst(x, y, strength);
    if (sound) {
      motion.pulseCount += 1;
      audio.pulse(strength);
    }
  }

  function updateMotion(dt) {
    const t = motion.t;

    if (!reduced) {
      // Under-damped spring: a little overshoot makes the sculpture feel physical
      const stiffness = 92;
      const damping = 16.5;
      motion.vx += ((pointer.x - motion.sx) * stiffness - motion.vx * damping) * dt;
      motion.vy += ((pointer.y - motion.sy) * stiffness - motion.vy * damping) * dt;
      motion.sx = clamp(motion.sx + motion.vx * dt, -1.25, 1.25);
      motion.sy = clamp(motion.sy + motion.vy * dt, -1.25, 1.25);

      motion.pulse *= Math.exp(-dt * 3.15);
      if (motion.pulse < 0.001) motion.pulse = 0;
      motion.introExtra = motion.live ? motion.introExtra * Math.exp(-dt * 2.3) : 1;
      motion.orbitAngle += dt * (0.16 + motion.sx * 0.03);
    } else {
      motion.sx = 0;
      motion.sy = 0;
      motion.vx = 0;
      motion.vy = 0;
      motion.pulse *= Math.exp(-dt * 3.5);
      if (motion.pulse < 0.001) motion.pulse = 0;
      motion.introExtra = 0;
      dom.echoWarm.style.opacity = "0";
      dom.echoCool.style.opacity = "0";
    }

    const { sx, sy, pulse, introExtra: extra } = motion;

    // Letter tilt & float
    const bob = reduced ? 0 : Math.sin(t * 0.72) * 5.5 + Math.sin(t * 0.31 + 1.2) * 2.6;
    const rotX = reduced ? 0 : -sy * 7.0 + Math.sin(t * 0.37) * 0.5;
    const rotY = reduced ? 0 : sx * 10.0 + Math.cos(t * 0.29) * 0.6;
    const moveX = reduced ? 0 : -sx * 9;
    const moveY = reduced ? 0 : -sy * 6 + bob;
    const scale = 1 + pulse * 0.023 + (reduced ? 0 : extra * 0.042);
    dom.tilt.style.transform =
      `translate3d(${moveX.toFixed(2)}px, ${moveY.toFixed(2)}px, 0) ` +
      `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

    // Eclipse
    const range = motion.stageW * 0.034;
    const idleOx = reduced ? 0 : Math.sin(t * 0.33) * 2.2;
    const idleOy = reduced ? 0 : Math.cos(t * 0.27) * 1.8;
    const orbS = 1 + (reduced ? 0 : Math.sin(t * 0.85) * 0.015) + pulse * 0.11 - extra * 0.045;
    const bloom = (reduced ? 0.3 : 0.3 + Math.sin(t * 0.8) * 0.045) + pulse * 0.28 - extra * 0.12;
    dom.stage.style.setProperty("--orb-x", `${(sx * range + idleOx).toFixed(2)}px`);
    dom.stage.style.setProperty("--orb-y", `${(sy * range * 0.82 + idleOy).toFixed(2)}px`);
    dom.stage.style.setProperty("--orb-s", orbS.toFixed(4));
    dom.stage.style.setProperty("--bloom", clamp(bloom, 0.06, 0.85).toFixed(3));

    // Orbits
    root.style.setProperty("--orbit-x", `${(-sx * 15).toFixed(2)}px`);
    root.style.setProperty("--orbit-y", `${(-sy * 9).toFixed(2)}px`);
    if (!reduced) updateDots(motion.orbitAngle);

    // Liquid chrome lighting
    if (!reduced) {
      const gx = Math.sin(t * 0.21) * 150 + sx * 130;
      const gy = Math.cos(t * 0.17) * 70 + sy * 80;
      const grot = Math.sin(t * 0.14) * 10 + sx * 10;
      dom.chrome.setAttribute(
        "gradientTransform",
        `translate(${gx.toFixed(1)} ${gy.toFixed(1)}) rotate(${grot.toFixed(2)} 775 750)`
      );
      dom.spot.setAttribute("cx", (880 + sx * 470 + Math.sin(t * 0.26) * 65).toFixed(1));
      dom.spot.setAttribute("cy", (700 + sy * 380 + Math.cos(t * 0.22) * 50).toFixed(1));
    }

    // Extrusion direction + chromatic echoes
    const depX = reduced ? 0 : -sx * 10 + pulse * 4;
    const depY = reduced ? 0 : sy * 7 + pulse * 3;
    dom.depth.setAttribute("transform", `translate(${depX.toFixed(2)} ${depY.toFixed(2)})`);

    if (!reduced) {
      const speed = Math.hypot(motion.vx, motion.vy);
      const amp = clamp(speed * 2.7 + pulse * 11, 0, 19);
      let dx;
      let dy;
      if (speed > 0.06) {
        dx = motion.vx / speed;
        dy = motion.vy / speed;
      } else {
        dx = 0.84;
        dy = -0.54;
      }
      const ex = dx * amp;
      const ey = dy * amp;
      dom.echoWarm.setAttribute("transform", `translate(${ex.toFixed(2)} ${ey.toFixed(2)})`);
      dom.echoCool.setAttribute("transform", `translate(${(-ex * 0.65).toFixed(2)} ${(-ey * 0.65).toFixed(2)})`);
      const echoOpacity = clamp(speed * 0.11 + pulse * 0.4, 0, 0.64);
      dom.echoWarm.style.opacity = echoOpacity.toFixed(3);
      dom.echoCool.style.opacity = (echoOpacity * 0.72).toFixed(3);
    }
  }

  function updateCursor(dt) {
    if (!cursor.enabled) return;
    const ringEase = 1 - Math.exp(-dt * 17);
    const dotEase = 1 - Math.exp(-dt * 38);
    cursor.ringX += (cursor.x - cursor.ringX) * ringEase;
    cursor.ringY += (cursor.y - cursor.ringY) * ringEase;
    cursor.dotX += (cursor.x - cursor.dotX) * dotEase;
    cursor.dotY += (cursor.y - cursor.dotY) * dotEase;
    dom.cursorRing.style.transform = `translate3d(${cursor.ringX.toFixed(2)}px, ${cursor.ringY.toFixed(2)}px, 0)`;
    dom.cursorDot.style.transform = `translate3d(${cursor.dotX.toFixed(2)}px, ${cursor.dotY.toFixed(2)}px, 0)`;
  }

  function frame(now) {
    if (!running) return;
    rafId = window.requestAnimationFrame(frame);
    const raw = (now - lastTime) / 1000;
    lastTime = now;
    const dt = clamp(Number.isFinite(raw) ? raw : 0.016, 0.001, 0.05);
    motion.t += dt;

    updateMotion(dt);
    if (!reduced) dust.update(dt, motion.t, motion.sx, motion.sy, true);
    updateCursor(dt);
  }

  function startLoop() {
    if (running) return;
    running = true;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(frame);
  }

  function stopLoop() {
    running = false;
    window.cancelAnimationFrame(rafId);
  }

  /* 05. Intro / replay choreography ---------------------------------------- */
  function lockIn() {
    if (!motion.introRunning) return;
    motion.introRunning = false;
    motion.live = true;
    cancelIntroAnims();
    root.classList.add("is-live");
    resetSlats();
    triggerPulse(window.innerWidth * 0.5, window.innerHeight * 0.5, 0.36, {
      wave: false,
      sound: false,
      dustBurst: false,
      sheen: false,
    });
    playSheenBurst(1350);
    if (audio.on) audio.chime([0, 2, 4, 7], 0.02, 0.03, 2.4);
  }

  function finishInstant() {
    clearIntroTimers();
    cancelIntroAnims();
    motion.introRunning = false;
    motion.live = true;
    motion.introExtra = 0;
    motion.pulse = 0;
    resetSlats();
    updateDots(motion.orbitAngle);
    root.classList.add("is-ambient", "is-live");
  }

  function playIntro({ isReplay = false } = {}) {
    clearIntroTimers();
    cancelIntroAnims();
    resetSlats();

    motion.introRunning = true;
    motion.live = false;
    motion.introExtra = 1;
    motion.pulse = 0;
    motion.sx = 0;
    motion.sy = 0;
    motion.vx = 0;
    motion.vy = 0;

    root.classList.remove("is-live", "is-ambient");
    if (reduced) {
      later(finishInstant, 30);
      return;
    }

    const enterDelay = isReplay ? 280 : 80;
    later(() => {
      root.classList.add("is-ambient");

      later(() => {
        const stagger = 62;
        const duration = 1280;
        dom.slats.forEach((slat, i) => {
          const from = i % 2 === 0 ? -SLAT_TRAVEL : SLAT_TRAVEL;
          const anim = slat.animate(
            [
              { transform: `translateY(${from}px)` },
              { transform: "translateY(0px)" },
            ],
            {
              duration,
              delay: i * stagger,
              easing: SHEEN_EASE,
              fill: "both",
            }
          );
          introAnims.push(anim);
        });

        const total = (SLAT_COUNT - 1) * stagger + duration;
        later(lockIn, total - 130);
      }, 180);
    }, enterDelay);
  }

  function replay() {
    if (reduced) {
      finishInstant();
      return;
    }
    clearIntroTimers();
    cancelIntroAnims();
    resetSlats();
    motion.introRunning = false;
    motion.live = false;
    motion.introExtra = 1;
    motion.pulse = 0;
    root.classList.add("is-resetting");
    root.classList.remove("is-live", "is-ambient");

    later(() => {
      root.classList.remove("is-resetting");
      playIntro({ isReplay: true });
    }, 340);
  }

  async function toggleSound() {
    if (dom.soundToggle.dataset.busy === "1") return;
    dom.soundToggle.dataset.busy = "1";
    let isOn;
    if (audio.on) {
      audio.disable();
      isOn = false;
    } else {
      isOn = await audio.enable();
    }
    delete dom.soundToggle.dataset.busy;
    dom.soundToggle.setAttribute("aria-pressed", String(isOn));
    dom.soundState.textContent = audio.ctx || isOn ? (isOn ? "on" : "off") : "n/a";
  }

  function normalizePointer(clientX, clientY) {
    return {
      x: clamp((clientX / window.innerWidth) * 2 - 1, -1.15, 1.15),
      y: clamp((clientY / window.innerHeight) * 2 - 1, -1.15, 1.15),
    };
  }

  /* 06. Boot ---------------------------------------------------------------- */
  function bindEvents() {
    cursor.enabled = finePointerQuery.matches;
    if (cursor.enabled) {
      cursor.x = cursor.ringX = cursor.dotX = window.innerWidth / 2;
      cursor.y = cursor.ringY = cursor.dotY = window.innerHeight / 2;
      dom.cursor.classList.add("is-hidden");
    }

    window.addEventListener(
      "pointermove",
      (e) => {
        pointer.type = e.pointerType || "mouse";
        const n = normalizePointer(e.clientX, e.clientY);

        if (pointer.type === "mouse") {
          pointer.x = n.x;
          pointer.y = n.y;
          pointer.active = true;
          if (cursor.enabled) {
            cursor.x = e.clientX;
            cursor.y = e.clientY;
            if (!cursor.shown) {
              cursor.shown = true;
              cursor.ringX = e.clientX;
              cursor.ringY = e.clientY;
              cursor.dotX = e.clientX;
              cursor.dotY = e.clientY;
              dom.cursor.classList.remove("is-hidden");
            }
          }
        } else if (pointer.down) {
          pointer.x = n.x;
          pointer.y = n.y;
          pointer.active = true;
        }
      },
      { passive: true }
    );

    dom.app.addEventListener(
      "pointerdown",
      (e) => {
        if (e.target.closest && e.target.closest("button, a")) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        pointer.down = true;
        pointer.type = e.pointerType || "mouse";

        if (pointer.type !== "mouse") {
          const n = normalizePointer(e.clientX, e.clientY);
          pointer.x = n.x;
          pointer.y = n.y;
          pointer.active = true;
        } else if (cursor.enabled) {
          dom.cursor.classList.add("is-down");
        }

        triggerPulse(e.clientX, e.clientY, pointer.type === "mouse" ? 1 : 0.9);
      },
      { passive: true }
    );

    const releasePointer = (e) => {
      pointer.down = false;
      if (cursor.enabled) dom.cursor.classList.remove("is-down");
      if (e && e.pointerType && e.pointerType !== "mouse") {
        pointer.x = 0;
        pointer.y = 0;
        pointer.active = false;
      }
    };
    window.addEventListener("pointerup", releasePointer, { passive: true });
    window.addEventListener("pointercancel", releasePointer, { passive: true });

    const leaveDocument = () => {
      if (pointer.down) return;
      pointer.x = 0;
      pointer.y = 0;
      pointer.active = false;
      if (cursor.enabled) {
        cursor.shown = false;
        dom.cursor.classList.add("is-hidden");
        dom.cursor.classList.remove("is-hover");
      }
    };
    document.addEventListener("pointerleave", leaveDocument);
    document.documentElement.addEventListener("mouseleave", leaveDocument);

    document.addEventListener("pointerover", (e) => {
      if (!cursor.enabled) return;
      const interactive = e.target.closest && e.target.closest("button, a");
      dom.cursor.classList.toggle("is-hover", !!interactive);
    });

    window.addEventListener("blur", () => {
      pointer.down = false;
      pointer.x = 0;
      pointer.y = 0;
      pointer.active = false;
      dom.cursor.classList.remove("is-down", "is-hover");
    });

    dom.soundToggle.addEventListener("click", (e) => {
      // Pointer clicks release focus so Space keeps pulsing the letter; keyboard
      // activation (detail === 0) keeps focus on the button.
      if (e.detail > 0) dom.soundToggle.blur();
      toggleSound();
    });
    dom.replayBtn.addEventListener("click", (e) => {
      if (e.detail > 0) dom.replayBtn.blur();
      replay();
    });

    window.addEventListener("keydown", (e) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target;
      const onControl = target && target.closest && target.closest("button, a, input, textarea, select");

      if (e.code === "Space") {
        if (onControl) return;
        e.preventDefault();
        triggerPulse(window.innerWidth / 2, window.innerHeight * 0.49, 1);
      } else if (e.key === "r" || e.key === "R") {
        if (onControl) return;
        replay();
      } else if (e.key === "m" || e.key === "M") {
        toggleSound();
      }
    });

    let resizeRaf = 0;
    window.addEventListener(
      "resize",
      () => {
        if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
        resizeRaf = window.requestAnimationFrame(() => {
          resizeRaf = 0;
          measure();
          dust.resize();
          if (reduced) dust.update(0, 0, 0, 0, false);
        });
      },
      { passive: true }
    );

    finePointerQuery.addEventListener("change", (e) => {
      cursor.enabled = e.matches;
      if (!cursor.enabled) dom.cursor.classList.add("is-hidden");
    });

    motionQuery.addEventListener("change", (e) => {
      reduced = e.matches;
      if (reduced) {
        finishInstant();
        updateMotion(0);
        dust.update(0, 0, 0, 0, false);
      } else {
        root.classList.remove("is-live", "is-ambient");
        replay();
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        root.classList.add("is-paused");
        stopLoop();
        audio.suspend();
      } else {
        root.classList.remove("is-paused");
        startLoop();
        audio.resume();
      }
    });
  }

  async function boot() {
    bindEvents();
    measure();
    updateDots(motion.orbitAngle);
    startLoop();

    // Reduced motion: show the composed frame immediately, no font wait needed.
    if (reduced) {
      finishInstant();
      dust.update(0.016, 0, 0, 0, false);
      return;
    }

    // The letter is a vector path, so first paint never waits on fonts.
    // Waiting briefly for the interface face avoids a swap during the reveal.
    try {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => window.setTimeout(resolve, 520)),
        ]);
      }
    } catch (_) {
      /* proceed with fallback metrics */
    }

    if (reduced) {
      finishInstant();
      dust.update(0.016, 0, 0, 0, false);
    } else {
      playIntro();
    }
  }

  boot();
})();
