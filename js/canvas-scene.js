/**
 * 60fps Canvas Layer for "Trường Sinh Tu Đạo"
 * Renders:
 * - Organic swirling spiritual Qi particles flowing from the edges into the cultivator's dantian
 * - Soft breathing (Thổ Nạp) radiance at the dantian (50% W, 58% H)
 * - Floating Khí Linh ("Mặc Ngọc") jade ring orb orbiting softly beside the shoulder (68% W, 38% H)
 * - Calm Điều Tức ripples & Breakthrough / Ascension lightning VFX
 */
(function (global) {
  'use strict';

  const TSTD = (global.TSTD = global.TSTD || {});

  const PALETTES = {
    mortal: {
      primary: [95, 208, 170],
      secondary: [216, 194, 138],
      orb: [110, 240, 196]
    },
    spirit: {
      primary: [108, 194, 245],
      secondary: [204, 228, 250],
      orb: [140, 226, 255]
    },
    immortal: {
      primary: [240, 200, 105],
      secondary: [255, 240, 196],
      orb: [255, 227, 143]
    },
    chaos: {
      primary: [199, 146, 255],
      secondary: [245, 210, 132],
      orb: [226, 184, 255]
    }
  };

  class CultivatorCanvas {
    constructor(canvas, container, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.container = container;
      this.callbacks = callbacks || {};

      this.tierId = 'mortal';
      this.width = 360;
      this.height = 640;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.particles = [];
      this.ripples = [];
      this.bolts = [];
      this.orbTrail = [];
      this.orbPos = { x: 0, y: 0, r: 16 };
      this.orbAlertUntil = 0;
      this.flashAlpha = 0;

      this.initParticles(58);
      this.bindEvents();
      this.resize();
      this.running = true;
      this.lastFrame = performance.now();
      this.loop(this.lastFrame);
    }

    setTier(tierId) {
      this.tierId = PALETTES[tierId] ? tierId : 'mortal';
    }

    initParticles(count) {
      this.particles = [];
      for (let i = 0; i < count; i++) {
        this.particles.push(this.spawnParticle(true));
      }
    }

    spawnParticle(randomProgress = false) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.24 + Math.random() * 0.42; // normalized fraction of max dim
      return {
        angle,
        dist: randomProgress ? dist * Math.random() : dist,
        maxDist: dist,
        angularSpeed: (0.28 + Math.random() * 0.45) * (Math.random() < 0.5 ? 1 : -1),
        radialSpeed: 0.045 + Math.random() * 0.065,
        size: 1.2 + Math.random() * 2.4,
        useSecondary: Math.random() < 0.34,
        phase: Math.random() * Math.PI * 2
      };
    }

    resize() {
      const rect = this.container.getBoundingClientRect();
      this.width = Math.max(200, Math.floor(rect.width));
      this.height = Math.max(260, Math.floor(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    getDantian() {
      return {
        x: this.width * 0.5,
        y: this.height * 0.58
      };
    }

    triggerBreathRipple() {
      const d = this.getDantian();
      this.ripples.push({ x: d.x, y: d.y, r: 10, maxR: Math.min(this.width, this.height) * 0.46, alpha: 0.72, speed: 155 });
      for (let i = 0; i < 16; i++) {
        const p = this.spawnParticle(false);
        p.radialSpeed *= 2.1;
        p.size *= 1.25;
        this.particles.push(p);
      }
      if (this.particles.length > 96) {
        this.particles.splice(0, this.particles.length - 72);
      }
    }

    triggerBreakthroughVFX(ascended) {
      const d = this.getDantian();
      this.flashAlpha = ascended ? 0.55 : 0.32;
      this.ripples.push({ x: d.x, y: d.y, r: 8, maxR: Math.max(this.width, this.height) * 0.7, alpha: 0.95, speed: 240 });
      this.ripples.push({ x: d.x, y: d.y, r: 4, maxR: Math.max(this.width, this.height) * 0.55, alpha: 0.75, speed: 170 });

      const boltCount = ascended ? 4 : 2;
      for (let i = 0; i < boltCount; i++) {
        this.spawnBolt(d.x + (Math.random() - 0.5) * 90, d.y - 30);
      }
    }

    pulseSpiritOrb() {
      this.orbAlertUntil = performance.now() + 4500;
    }

    spawnBolt(targetX, targetY) {
      const points = [];
      let cx = targetX + (Math.random() - 0.5) * 140;
      let cy = 0;
      const steps = 9;
      points.push({ x: cx, y: cy });
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        cx = cx + (targetX - cx) * (0.35 + t * 0.5) + (Math.random() - 0.5) * 38 * (1 - t * 0.6);
        cy = targetY * t;
        points.push({ x: cx, y: cy });
      }
      this.bolts.push({ points, alpha: 0.95 });
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resize());
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => this.resize());
        ro.observe(this.container);
      }

      this.canvas.addEventListener('pointerdown', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Hit-test Khí Linh orb first (generous touch radius for mobile thumbs)
        const dxOrb = x - this.orbPos.x;
        const dyOrb = y - this.orbPos.y;
        if (Math.hypot(dxOrb, dyOrb) <= 36) {
          if (this.callbacks.onSpiritTap) this.callbacks.onSpiritTap();
          return;
        }

        // Otherwise gentle tap on cultivator triggers Điều Tức Tĩnh Tâm
        if (this.callbacks.onMeditateTap) {
          this.callbacks.onMeditateTap(x, y);
        }
      });
    }

    loop(now) {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      this.update(dt, now);
      this.draw(now);
      requestAnimationFrame((t) => this.loop(t));
    }

    update(dt, now) {
      const d = this.getDantian();
      const scaleDim = Math.max(this.width, this.height);

      // Update swirling Qi particles
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        p.angle += p.angularSpeed * dt;
        p.dist -= p.radialSpeed * dt;
        if (p.dist <= 0.015) {
          this.particles[i] = this.spawnParticle(false);
        }
      }

      // Update Khí Linh floating orbit near right shoulder
      const tSec = now / 1000;
      const baseOrbX = this.width * 0.68;
      const baseOrbY = this.height * 0.37;
      this.orbPos.x = baseOrbX + Math.sin(tSec * 1.15) * 9;
      this.orbPos.y = baseOrbY + Math.cos(tSec * 1.65) * 11;

      this.orbTrail.push({ x: this.orbPos.x, y: this.orbPos.y });
      if (this.orbTrail.length > 18) this.orbTrail.shift();

      // Update ripples
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.r += r.speed * dt;
        r.alpha -= 0.72 * dt;
        if (r.alpha <= 0 || r.r >= r.maxR) this.ripples.splice(i, 1);
      }

      // Update lightning bolts
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        this.bolts[i].alpha -= 1.8 * dt;
        if (this.bolts[i].alpha <= 0) this.bolts.splice(i, 1);
      }

      if (this.flashAlpha > 0) {
        this.flashAlpha = Math.max(0, this.flashAlpha - 1.1 * dt);
      }

      // Keep scaleDim referenced cleanly
      void d;
      void scaleDim;
    }

    draw(now) {
      const ctx = this.ctx;
      const pal = PALETTES[this.tierId] || PALETTES.mortal;
      const [pr, pg, pb] = pal.primary;
      const [sr, sg, sb] = pal.secondary;
      const [or, og, ob] = pal.orb;

      ctx.clearRect(0, 0, this.width, this.height);

      const d = this.getDantian();
      const tSec = now / 1000;
      // 6-second calm Thổ Nạp breath wave (0..1)
      const breath = 0.5 + 0.5 * Math.sin((tSec * Math.PI * 2) / 6);

      // 1. Soft breathing aura at Dantian
      const coreRadius = 24 + breath * 18;
      const grad = ctx.createRadialGradient(d.x, d.y, 1, d.x, d.y, coreRadius * 2.4);
      grad.addColorStop(0, `rgba(${sr}, ${sg}, ${sb}, ${0.52 + breath * 0.25})`);
      grad.addColorStop(0.35, `rgba(${pr}, ${pg}, ${pb}, ${0.24 + breath * 0.14})`);
      grad.addColorStop(1, `rgba(${pr}, ${pg}, ${pb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(d.x, d.y, coreRadius * 2.4, 0, Math.PI * 2);
      ctx.fill();

      // 2. Swirling Qi particles moving inward
      const scaleDim = Math.max(this.width, this.height);
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const radiusPx = p.dist * scaleDim;
        const x = d.x + Math.cos(p.angle) * radiusPx * 0.92;
        const y = d.y + Math.sin(p.angle) * radiusPx * 0.78;

        const fadeIn = Math.min(1, (p.maxDist - p.dist) / 0.08);
        const fadeOut = Math.min(1, p.dist / 0.07);
        const alpha = fadeIn * fadeOut * (0.45 + 0.35 * Math.sin(tSec * 2 + p.phase));

        const col = p.useSecondary ? `${sr}, ${sg}, ${sb}` : `${pr}, ${pg}, ${pb}`;

        // Tiny directional tail curving inward
        const tailAngle = p.angle - p.angularSpeed * 0.14;
        const tailDist = (p.dist + p.radialSpeed * 0.14) * scaleDim;
        const tx = d.x + Math.cos(tailAngle) * tailDist * 0.92;
        const ty = d.y + Math.sin(tailAngle) * tailDist * 0.78;

        ctx.strokeStyle = `rgba(${col}, ${alpha * 0.55})`;
        ctx.lineWidth = p.size * 0.75;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(x, y);
        ctx.stroke();

        ctx.fillStyle = `rgba(${col}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Ripples (Điều Tức / Breakthrough)
      for (const r of this.ripples) {
        ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, ${Math.max(0, r.alpha)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 4. Floating Khí Linh ("Mặc Ngọc") jade ring orb + wispy trail
      if (this.orbTrail.length > 2) {
        for (let i = 1; i < this.orbTrail.length; i++) {
          const frac = i / this.orbTrail.length;
          ctx.strokeStyle = `rgba(${or}, ${og}, ${ob}, ${frac * 0.35})`;
          ctx.lineWidth = frac * 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(this.orbTrail[i - 1].x, this.orbTrail[i - 1].y);
          ctx.lineTo(this.orbTrail[i].x, this.orbTrail[i].y);
          ctx.stroke();
        }
      }

      const alertBoost = now < this.orbAlertUntil ? 0.35 * (0.5 + 0.5 * Math.sin(tSec * 9)) : 0;
      const orbGlowR = 26 + breath * 6 + alertBoost * 16;
      const orbGrad = ctx.createRadialGradient(
        this.orbPos.x,
        this.orbPos.y,
        2,
        this.orbPos.x,
        this.orbPos.y,
        orbGlowR
      );
      orbGrad.addColorStop(0, `rgba(255, 255, 245, ${0.85 + alertBoost})`);
      orbGrad.addColorStop(0.35, `rgba(${or}, ${og}, ${ob}, 0.55)`);
      orbGrad.addColorStop(1, `rgba(${or}, ${og}, ${ob}, 0)`);
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(this.orbPos.x, this.orbPos.y, orbGlowR, 0, Math.PI * 2);
      ctx.fill();

      // Ancient jade bi-disc (Ngọc Bội) ring shape
      ctx.strokeStyle = `rgba(${or}, ${og}, ${ob}, 0.95)`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(this.orbPos.x, this.orbPos.y, 8.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 252, 235, 0.85)`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(this.orbPos.x, this.orbPos.y, 4.2, 0, Math.PI * 2);
      ctx.stroke();

      // 5. Breakthrough Lightning Bolts
      for (const b of this.bolts) {
        ctx.strokeStyle = `rgba(255, 246, 210, ${b.alpha})`;
        ctx.lineWidth = 2.2;
        ctx.shadowColor = `rgba(${pr}, ${pg}, ${pb}, 0.9)`;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        b.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      if (this.flashAlpha > 0) {
        ctx.fillStyle = `rgba(${sr}, ${sg}, ${sb}, ${this.flashAlpha * 0.45})`;
        ctx.fillRect(0, 0, this.width, this.height);
      }
    }
  }

  TSTD.CultivatorCanvas = CultivatorCanvas;
})(window);
