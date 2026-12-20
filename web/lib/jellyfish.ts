/**
 * The LangProtect jellyfish, drawn entirely in code on a 2D canvas.
 *
 * It stays in one place and feels alive through several motions, each on its own clock,
 * so the whole never reads as one loop:
 *  - light travels down every tentacle towards the head, in a double beat
 *  - the head glows like a heartbeat as each beat arrives, with a small squeeze of the bell
 *  - the tentacles sway and ripple (two waves that travel from the bell to the tips)
 *  - the bell breathes and the oral arms sway slowly
 *  - specks of plankton drift past, so it reads as gliding through water
 *
 * The bell sits at the bottom and the tentacles rise to the top edge, as in the Figma design.
 * Everything is drawn with additive blending, so overlapping parts glow like living light.
 */

type Tentacle = {
  angle: number; // position around the rim
  depth: number; // 0 = back, 1 = front
  length: number; // as a fraction of the distance from rim to top
  fan: number; // how far it drifts sideways towards the tip
  phase1: number;
  phase2: number;
  phase3: number;
  amp: number;
  width: number;
  delay: number; // pulse arrival offset, in seconds
};

type Arm = { x: number; length: number; phase: number; width: number; side: number };

type Speck = { x: number; y: number; z: number; r: number; tw: number; drift: number };

export type JellyOptions = {
  /** Where the bell's centre sits, as a fraction of the canvas width. */
  centerX?: number;
  /** Where the bottom of the bell sits, as a fraction of the canvas height. */
  bellBottom?: number;
  /** Bell radius cap, in CSS pixels. */
  maxRadius?: number;
  /** Draw a single still frame (reduced motion). */
  still?: boolean;
};

const TAU = Math.PI * 2;

// Timing, in seconds. Each motion has its own period so they drift in and out of step.
const BEAT_PERIOD = 3.4; // one double beat of light
const TRAVEL = 2.25; // time for the first beat to travel from the tips to the head
const SECOND_BEAT = 0.34; // gap between the two beats
const BREATH = 7.4; // bell breathing
const ARM_SWAY = 6.6; // oral arms
const WAVE_FAST = 3.6; // tentacle ripple
const WAVE_SLOW = 10.7; // tentacle sway

function rand(seed: number) {
  // Small deterministic generator, so the jellyfish looks the same on every visit.
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Heartbeat glow from beats that arrived dt seconds ago: quick rise, slow fade. */
function beatShape(dt: number) {
  if (dt < 0) return 0;
  return (1 - Math.exp(-dt / 0.045)) * Math.exp(-dt / 0.45);
}

export class Jellyfish {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private tentacles: Tentacle[] = [];
  private arms: Arm[] = [];
  private specks: Speck[] = [];
  private opts: Required<JellyOptions>;
  private pts: Float32Array = new Float32Array(0);
  private segs = 90;
  private lastT = 0;

  constructor(private canvas: HTMLCanvasElement, opts: JellyOptions = {}) {
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("2D canvas is not available");
    this.ctx = ctx;
    this.opts = { centerX: 0.5, bellBottom: 0.9, maxRadius: 190, still: false, ...opts };
  }

  setOptions(opts: JellyOptions) {
    this.opts = { ...this.opts, ...opts };
  }

  resize(width: number, height: number) {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = width;
    this.h = height;
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.build();
  }

  private build() {
    const r = rand(7);
    const small = this.w < 520;
    const count = small ? 20 : 30;
    this.segs = small ? 70 : 96;
    this.tentacles = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU + (r() - 0.5) * 0.18;
      const depth = (Math.sin(angle) + 1) / 2;
      this.tentacles.push({
        angle,
        depth,
        length: 0.78 + r() * 0.42,
        fan: (r() - 0.5) * 0.9,
        phase1: r() * TAU,
        phase2: r() * TAU,
        phase3: r() * TAU,
        amp: 0.7 + r() * 0.6,
        width: 0.75 + r() * 0.7,
        delay: (r() - 0.5) * 0.22,
      });
    }
    this.pts = new Float32Array((this.segs + 1) * 2);

    this.arms = [];
    const armCount = 4;
    for (let i = 0; i < armCount; i++) {
      const x = (i / (armCount - 1) - 0.5) * 0.5;
      this.arms.push({ x, length: 0.4 + r() * 0.16, phase: r() * TAU, width: 0.9 + r() * 0.35, side: i < 2 ? -1 : 1 });
    }

    this.specks = [];
    const speckCount = Math.round((this.w * this.h) / (small ? 9000 : 7000));
    for (let i = 0; i < speckCount; i++) {
      const z = 0.3 + r() * 0.7;
      this.specks.push({ x: r() * this.w, y: r() * this.h, z, r: 0.5 + z * 1.1, tw: r() * TAU, drift: r() * TAU });
    }
  }

  /** Geometry that depends on the canvas size. */
  private layout() {
    const { w, h } = this;
    const R = Math.min(this.opts.maxRadius, w * 0.34, h * 0.17);
    const domeH = R * 0.82;
    const cx = w * this.opts.centerX;
    const bottom = h * this.opts.bellBottom;
    const rimY = bottom - domeH;
    const rimE = R * 0.15; // how open the rim ellipse looks
    const top = -h * 0.04; // tentacles run a little past the top edge
    return { R, domeH, cx, rimY, rimE, top, reach: rimY - top };
  }

  /** Time of the latest arrivals and the heartbeat strength at time t. */
  private heartbeat(t: number) {
    const cycle = Math.floor((t - TRAVEL) / BEAT_PERIOD);
    let g = 0;
    for (let c = cycle - 1; c <= cycle; c++) {
      const arrive = c * BEAT_PERIOD + TRAVEL;
      g += beatShape(t - arrive) * 1.0 + beatShape(t - arrive - SECOND_BEAT) * 0.78;
    }
    return Math.min(g, 1.25);
  }

  /** Fill this.pts with the tentacle's centre line at time t. Returns the tip's y. */
  private tentaclePoints(tc: Tentacle, t: number, L: ReturnType<Jellyfish["layout"]>, squeeze: number) {
    const { R, cx, rimY, rimE, reach } = L;
    const baseX = cx + Math.cos(tc.angle) * R * 0.9 * squeeze;
    const baseY = rimY + Math.sin(tc.angle) * rimE;
    const len = reach * tc.length;
    const lambda1 = Math.max(this.h * 0.42, 260);
    const lambda2 = Math.max(this.h * 0.17, 110);
    const sway = Math.sin((TAU * t) / WAVE_SLOW + tc.phase3);
    for (let i = 0; i <= this.segs; i++) {
      const s = i / this.segs;
      const y = baseY - s * len;
      const ampS = R * 0.13 * tc.amp * Math.pow(0.12 + s, 1.25);
      const wave =
        Math.sin((TAU * s * len) / lambda1 - (TAU * t) / WAVE_FAST + tc.phase1) +
        0.45 * Math.sin((TAU * s * len) / lambda2 - (TAU * t) / (WAVE_FAST * 0.62) + tc.phase2);
      const spread = (baseX - cx) * 0.32 * Math.pow(s, 1.3) + tc.fan * R * 0.9 * Math.pow(s, 1.6);
      const drift = sway * R * 0.35 * Math.pow(s, 1.8);
      this.pts[i * 2] = baseX + spread + ampS * wave + drift;
      this.pts[i * 2 + 1] = y;
    }
    return baseY - len;
  }

  render(timeSeconds: number) {
    const ctx = this.ctx;
    const t = this.opts.still ? TRAVEL + 0.08 : timeSeconds;
    const dt = Math.min(0.05, Math.max(0, t - this.lastT));
    this.lastT = t;
    const L = this.layout();
    const { R, domeH, cx, rimY, rimE } = L;

    const g = this.heartbeat(t);
    const breath = Math.sin((TAU * t) / BREATH);
    const squeezeX = 1 + 0.028 * breath - 0.05 * g;
    const squeezeY = 1 - 0.018 * breath + 0.035 * g;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // A slow, slight tilt, as if a current nudges it. It never travels.
    const tilt = this.opts.still ? 0 : 0.022 * Math.sin((TAU * t) / 13.3) + 0.01 * Math.sin((TAU * t) / 5.9);
    const pivotY = rimY + domeH * 0.5;
    ctx.translate(cx, pivotY);
    ctx.rotate(tilt);
    ctx.translate(-cx, -pivotY);

    // --- Halo around the head ---
    const haloR = R * (2.7 + 0.25 * g);
    const halo = ctx.createRadialGradient(cx, rimY + domeH * 0.45, 0, cx, rimY + domeH * 0.45, haloR);
    halo.addColorStop(0, `rgba(122, 96, 255, ${0.2 + 0.22 * g})`);
    halo.addColorStop(0.45, `rgba(90, 64, 230, ${0.08 + 0.08 * g})`);
    halo.addColorStop(1, "rgba(60, 40, 200, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(cx - haloR, rimY + domeH * 0.45 - haloR, haloR * 2, haloR * 2);

    // --- Drifting plankton, so the water seems to flow past ---
    // Batched into three brightness groups, so it costs three fills a frame.
    const speckPaths = [new Path2D(), new Path2D(), new Path2D()];
    for (const p of this.specks) {
      if (!this.opts.still) {
        p.y -= dt * (6 + 14 * p.z);
        p.x += Math.sin(t * 0.3 + p.drift) * dt * 3 * p.z;
        if (p.y < -4) {
          p.y = this.h + 4;
          p.x = Math.random() * this.w;
        }
      }
      const level = (p.z * (0.7 + 0.3 * Math.sin(t * 1.3 + p.tw))) * 3;
      const path = speckPaths[Math.min(2, Math.floor(level))];
      path.moveTo(p.x + p.r, p.y);
      path.arc(p.x, p.y, p.r, 0, TAU);
    }
    speckPaths.forEach((path, i) => {
      ctx.fillStyle = `rgba(200, 190, 255, ${0.1 + i * 0.13})`;
      ctx.fill(path);
    });

    // --- Tentacles ---
    // A shared vertical gradient: bright near the bell, fading towards the tips.
    const glowGrad = ctx.createLinearGradient(0, rimY, 0, L.top);
    glowGrad.addColorStop(0, "rgba(130, 104, 255, 0.16)");
    glowGrad.addColorStop(0.5, "rgba(110, 86, 240, 0.07)");
    glowGrad.addColorStop(1, "rgba(100, 80, 230, 0.02)");
    const coreGrad = ctx.createLinearGradient(0, rimY, 0, L.top);
    coreGrad.addColorStop(0, "rgba(226, 214, 255, 0.85)");
    coreGrad.addColorStop(0.35, "rgba(190, 172, 255, 0.5)");
    coreGrad.addColorStop(1, "rgba(160, 140, 255, 0.14)");

    // Lines are gathered into a few shared paths (back/front, thin/thick) and stroked together.
    const n = this.segs;
    const lines = [new Path2D(), new Path2D(), new Path2D(), new Path2D()]; // [depth*2 + thick]
    // Pulse segments: [beat][closeness to the pulse centre][depth]
    const pulses = [0, 1].map(() => [0, 1].map(() => [new Path2D(), new Path2D()]));
    const addRange = (path: Path2D, from: number, to: number) => {
      const a = Math.max(0, Math.floor(from));
      const b = Math.min(n, Math.ceil(to));
      if (b - a < 1) return;
      path.moveTo(this.pts[a * 2], this.pts[a * 2 + 1]);
      for (let i = a + 1; i <= b; i++) path.lineTo(this.pts[i * 2], this.pts[i * 2 + 1]);
    };
    for (const tc of this.tentacles) {
      this.tentaclePoints(tc, t, L, squeezeX);
      const front = tc.depth > 0.5 ? 1 : 0;
      addRange(lines[front * 2 + (tc.width > 1.1 ? 1 : 0)], 0, n);

      // Light travelling down this tentacle: two beats, the second a little softer.
      for (let beat = 0; beat < 2; beat++) {
        const start = beat * SECOND_BEAT + tc.delay;
        const local = (((t - start) % BEAT_PERIOD) + BEAT_PERIOD) % BEAT_PERIOD;
        if (local > TRAVEL) continue;
        const u = local / TRAVEL;
        // Starts slowly at the tip and speeds up as it nears the head.
        const pos = (1 - Math.pow(u, 1.7)) * n;
        const half = n * (beat === 0 ? 0.085 : 0.065);
        addRange(pulses[beat][1][front], pos - half * 0.45, pos + half * 0.45);
        addRange(pulses[beat][0][front], pos - half, pos - half * 0.4);
        addRange(pulses[beat][0][front], pos + half * 0.4, pos + half);
      }
    }
    for (let front = 0; front < 2; front++) {
      ctx.globalAlpha = front ? 1 : 0.5;
      for (let thick = 0; thick < 2; thick++) {
        const path = lines[front * 2 + thick];
        const wk = thick ? 1.4 : 0.9;
        ctx.strokeStyle = glowGrad;
        ctx.lineWidth = 6 * wk;
        ctx.stroke(path);
        ctx.strokeStyle = coreGrad;
        ctx.lineWidth = 0.95 * wk;
        ctx.stroke(path);
      }
    }
    for (let beat = 0; beat < 2; beat++) {
      for (let close = 0; close < 2; close++) {
        for (let front = 0; front < 2; front++) {
          const path = pulses[beat][close][front];
          ctx.globalAlpha = (beat ? 0.72 : 1) * (close ? 1 : 0.4) * (front ? 1 : 0.55);
          ctx.strokeStyle = "rgba(150, 120, 255, 0.22)";
          ctx.lineWidth = 11;
          ctx.stroke(path);
          ctx.strokeStyle = "rgba(236, 206, 255, 0.55)";
          ctx.lineWidth = 3.4;
          ctx.stroke(path);
          ctx.strokeStyle = "rgba(255, 246, 255, 0.95)";
          ctx.lineWidth = 1.4;
          ctx.stroke(path);
        }
      }
    }
    ctx.globalAlpha = 1;

    // --- Oral arms: frilled ribbons that sway slowly ---
    for (const arm of this.arms) {
      const len = L.reach * arm.length;
      const baseX = cx + arm.x * R * squeezeX;
      const steps = 64;
      const left: number[] = [];
      const right: number[] = [];
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const y = rimY + domeH * 0.3 - s * (len + domeH * 0.3);
        const swayA = Math.sin((TAU * t) / ARM_SWAY + arm.phase + s * 2.2) * R * 0.22 * Math.pow(s, 1.2);
        const curl = arm.side * R * 0.18 * Math.sin(s * Math.PI * 0.9);
        const x = baseX + swayA + curl;
        const width = R * 0.12 * arm.width * Math.pow(1 - s, 0.75) * Math.min(1, s * 8 + 0.15) * (0.75 + 0.25 * Math.sin(s * 9 + arm.phase));
        const frill = R * 0.035 * Math.sin(s * 46 + t * 1.6 + arm.phase) * (1 - s);
        left.push(x - width - frill, y);
        right.push(x + width + frill * 0.6, y);
      }
      ctx.beginPath();
      ctx.moveTo(left[0], left[1]);
      for (let i = 2; i < left.length; i += 2) ctx.lineTo(left[i], left[i + 1]);
      for (let i = right.length - 2; i >= 0; i -= 2) ctx.lineTo(right[i], right[i + 1]);
      ctx.closePath();
      const armGrad = ctx.createLinearGradient(0, rimY, 0, rimY - len);
      armGrad.addColorStop(0, `rgba(176, 140, 255, ${0.22 + 0.12 * g})`);
      armGrad.addColorStop(0.6, "rgba(140, 110, 255, 0.1)");
      armGrad.addColorStop(1, "rgba(120, 96, 255, 0)");
      ctx.fillStyle = armGrad;
      ctx.fill();
      const edgeGrad = ctx.createLinearGradient(0, rimY, 0, rimY - len);
      edgeGrad.addColorStop(0, "rgba(232, 214, 255, 0.6)");
      edgeGrad.addColorStop(1, "rgba(200, 180, 255, 0)");
      ctx.strokeStyle = edgeGrad;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // --- The bell (head) ---
    ctx.save();
    ctx.translate(cx, rimY);
    ctx.scale(squeezeX, squeezeY);

    // The rim is scalloped and slightly narrower than the widest part of the dome.
    const rimPts: [number, number][] = [];
    const rimN = 72;
    for (let i = 0; i <= rimN; i++) {
      const a = Math.PI + (i / rimN) * Math.PI; // back half of the rim, left to right
      const sc = 1 + 0.025 * Math.sin(a * 16 + t * 1.4);
      rimPts.push([Math.cos(a) * R * 0.94 * sc, Math.sin(a) * rimE * sc]);
    }
    const dome = new Path2D();
    dome.moveTo(-R * 0.94, 0);
    dome.bezierCurveTo(-R * 1.06, domeH * 0.5, -R * 0.62, domeH * 1.02, 0, domeH);
    dome.bezierCurveTo(R * 0.62, domeH * 1.02, R * 1.06, domeH * 0.5, R * 0.94, 0);
    for (let i = rimN; i >= 0; i--) dome.lineTo(rimPts[i][0], rimPts[i][1]);
    dome.closePath();

    // Translucent body: a bright core that fades to clear towards the edges.
    const body = ctx.createRadialGradient(0, domeH * 0.55, R * 0.02, 0, domeH * 0.4, R * 1.1);
    body.addColorStop(0, `rgba(255, 220, 255, ${0.36 + 0.4 * g})`);
    body.addColorStop(0.28, `rgba(214, 168, 255, ${0.22 + 0.18 * g})`);
    body.addColorStop(0.65, "rgba(130, 100, 255, 0.1)");
    body.addColorStop(1, "rgba(100, 76, 240, 0.03)");
    ctx.fillStyle = body;
    ctx.fill(dome);

    ctx.save();
    ctx.clip(dome);
    // Edge light (brighter where the dome curves away, like light through jelly).
    ctx.lineWidth = R * 0.22;
    ctx.strokeStyle = `rgba(150, 122, 255, ${0.1 + 0.08 * g})`;
    ctx.stroke(dome);
    ctx.lineWidth = R * 0.07;
    ctx.strokeStyle = `rgba(200, 176, 255, ${0.12 + 0.1 * g})`;
    ctx.stroke(dome);
    // Faint canals running from the rim to the centre of the dome.
    ctx.lineWidth = 0.8;
    for (let i = 1; i < 12; i++) {
      const x = -R * 0.94 + (R * 1.88 * i) / 12;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x * 1.05, domeH * 0.45, x * 0.55, domeH * 0.85, x * 0.08, domeH * 0.98);
      ctx.strokeStyle = `rgba(230, 214, 255, ${0.035 + 0.04 * g})`;
      ctx.stroke();
    }
    // The four glowing lobes inside the head: they flare with each heartbeat.
    const lobes: [number, number, number][] = [
      [-0.34, 0.45, 0.26],
      [0.34, 0.45, 0.26],
      [-0.1, 0.62, 0.22],
      [0.1, 0.62, 0.22],
    ];
    for (const [lx, ly, lr] of lobes) {
      const gx = lx * R;
      const gy = ly * domeH;
      const gr = lr * R * (1 + 0.18 * g);
      const lobe = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      lobe.addColorStop(0, `rgba(255, 200, 246, ${0.3 + 0.55 * g})`);
      lobe.addColorStop(0.55, `rgba(222, 150, 255, ${0.1 + 0.2 * g})`);
      lobe.addColorStop(1, "rgba(180, 120, 255, 0)");
      ctx.fillStyle = lobe;
      ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
    }
    ctx.restore();

    // Outline: a soft glow, then a fine bright line.
    ctx.lineWidth = 6;
    ctx.strokeStyle = `rgba(150, 120, 255, ${0.1 + 0.1 * g})`;
    ctx.stroke(dome);
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = `rgba(236, 222, 255, ${0.38 + 0.35 * g})`;
    ctx.stroke(dome);

    // Front half of the rim, a little brighter than the back.
    ctx.beginPath();
    for (let i = 0; i <= rimN; i++) {
      const a = (i / rimN) * Math.PI;
      const sc = 1 + 0.025 * Math.sin(a * 16 + t * 1.4);
      const x = Math.cos(a) * R * 0.94 * sc;
      const y = Math.sin(a) * rimE * sc;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = `rgba(236, 222, 255, ${0.22 + 0.25 * g})`;
    ctx.stroke();
    ctx.restore();

    ctx.globalCompositeOperation = "source-over";
  }
}
