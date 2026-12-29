window.pixelBatch("7281-16bit",[
function(){
const dried_indigo_seed_pod_16bit = (() => {
  // 藍の種が詰まった乾いた小房束 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#221324",
    p0: "#2e1633", p1: "#4f2348", p2: "#783558", p3: "#a34d66", p4: "#c97480",
    v0: "#3e2752", v1: "#644375", v2: "#916b9e",
    s0: "#473020", s1: "#704d30", s2: "#a17247", s3: "#cca06e",
    t0: "#593b24", t1: "#8f653c", t2: "#c79b65", t3: "#ebd09c",
    sd0: "#0f1024", sd1: "#22294d", sd2: "#45558a", sd3: "#c9ddff",
    w: "#ffffff", gl: "#f5dcff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);
  const POD = [C.p0, C.p1, C.p2, C.p3, C.p4];
  const STEM = [C.s0, C.s1, C.s2, C.s3];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function sparkle(x, y, r) {
    if (r < 1) return;
    const ri = Math.round(r);
    part(() => {
      for (let i = -ri; i <= ri; i++) {
        px(x + i, y, i === 0 ? C.w : C.gl);
        px(x, y + i, i === 0 ? C.w : C.gl);
      }
    }, C.K, 1);
  }

  function drawSeedPod(x, y, rx, ry, violet, peekSeed) {
    if (peekSeed) {
      // Cracked husk rim revealing glossy black-indigo seed bead inside!
      ell(x, y, rx + 0.5, ry + 0.4, violet ? C.v0 : C.p1);
      ell(x + 0.3, y - 0.1, rx * 0.72, ry * 0.72, (px_, py_) => {
        if (px_ <= x && py_ <= y - 0.2) return C.sd3;
        if (py_ < y + 0.5) return C.sd2;
        return C.sd0;
      });
      px(x - 0.3, y - 0.6, C.w);
      return;
    }
    ell(x, y, rx, ry, (px_, py_) => {
      const u = (px_ - x) / (rx || 1);
      const v = (py_ - y) / (ry || 1);
      const lit = 0.32 + 0.68 * (-0.45 * u - 0.55 * v + 0.55);
      if (violet) {
        if (lit > 0.72) return C.v2;
        if (lit > 0.44) return C.v1;
        return C.v0;
      }
      return POD[Math.max(0, Math.min(POD.length - 1, Math.floor(lit * POD.length)))];
    });
  }

  function spikeCurve(sp, u, sway) {
    // Anchor at bundle tie waist (x=34, y=45)
    const bx = sp.bx, by = sp.by;
    const tx = sp.tx + sway * (u * u);
    const ty = sp.ty + Math.abs(sway) * 0.25 * (u * u);
    const mx = (bx + tx) * 0.5 + sp.bend;
    const my = (by + ty) * 0.5;
    const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
    return [a * bx + b * mx + c * tx, a * by + b * my + c * ty];
  }

  function scene(t) {
    const ph = t * Math.PI * 2 / LOOP;

    // 5 arching dried indigo spikes fanned with clear air gaps between tips!
    const spikes = [
      { bx: 30, by: 45, tx: 13, ty: 19, bend: -5, n: 9,  back: true,  w: 1.7, ph: 0.0,  amp: 2.0, seedAt: 6 },
      { bx: 38, by: 45, tx: 55, ty: 20, bend: 5,  n: 9,  back: true,  w: 1.7, ph: 1.3,  amp: 2.1, seedAt: 5 },
      { bx: 32, by: 45, tx: 23, ty: 12, bend: -3, n: 10, back: false, w: 1.75, ph: 0.6, amp: 2.3, seedAt: 8 },
      { bx: 36, by: 45, tx: 45, ty: 13, bend: 3,  n: 10, back: false, w: 1.75, ph: 1.9, amp: 2.2, seedAt: 7 },
      { bx: 34, by: 45, tx: 34, ty: 8,  bend: 0,  n: 11, back: false, w: 1.9, ph: 2.5,  amp: 2.5, seedAt: 9 }
    ];

    // 1. Lower gathered dry stem ends flaring down below twine tie
    part(() => {
      const ends = [
        [30, 45, 25, 59],
        [32, 45, 30, 60],
        [34, 45, 34, 60],
        [36, 45, 38, 60],
        [38, 45, 43, 58]
      ];
      for (const [x0, y0, x1, y1] of ends) {
        line(x0, y0, x1, y1, C.s2, 2.2);
        line(x0 + 0.5, y0, x1 + 0.5, y1, C.s0, 1);
      }
      // Slight angled cut ends
      px(25, 59, C.s3); px(30, 60, C.s3); px(34, 60, C.s3); px(38, 60, C.s3); px(43, 58, C.s3);
    }, C.K, 1);

    // 2. Small crisp dried papery leaves/bracts splayed around the tie waist
    part(() => {
      const swayL = Math.sin(ph + 0.5) * 0.9;
      const swayR = Math.sin(ph + 1.8) * 0.9;
      poly([[29, 43], [16, 38 + swayL], [19, 34 + swayL], [27, 40]], (x, y) => (y < 38 ? C.s3 : C.s1));
      poly([[39, 43], [52, 37 + swayR], [49, 33 + swayR], [41, 40]], (x, y) => (y < 37 ? C.s2 : C.s0));
      poly([[29, 46], [20, 50], [21, 46], [28, 43]], C.p1);
      poly([[39, 46], [48, 50], [47, 46], [40, 43]], C.p0);
    }, C.K, 1);

    // 3. Draw back spikes then foreground spikes with tightly packed seed pods!
    for (const pass of [true, false]) {
      for (let si = 0; si < spikes.length; si++) {
        const sp = spikes[si];
        if (sp.back !== pass) continue;
        const sway = Math.sin(ph + sp.ph) * sp.amp;
        part(() => {
          // Slender dry stem core along spike curve
          let prev = spikeCurve(sp, 0, sway);
          for (let step = 1; step <= 18; step++) {
            const p = spikeCurve(sp, step / 18, sway);
            line(prev[0], prev[1], p[0], p[1], step < 7 ? STEM[2] : STEM[1], step < 6 ? 1.8 : 1.3);
            prev = p;
          }
          // Dense cluster of overlapping small purple-brown indigo seed pods (びっしり付いた実)
          for (let i = 0; i < sp.n; i++) {
            const u = 0.24 + (i / (sp.n - 1)) * 0.74;
            const [cx, cy] = spikeCurve(sp, u, sway);
            const [nx, ny] = spikeCurve(sp, Math.min(1, u + 0.04), sway);
            const dx = nx - cx, dy = ny - cy;
            const len = Math.hypot(dx, dy) || 1;
            const px_ = -dy / len, py_ = dx / len;
            const taper = 1 - Math.abs(u - 0.62) * 0.65;
            const rx = sp.w * (0.9 + taper * 0.48);
            const ry = sp.w * (0.85 + taper * 0.42);
            // Left and right pods hugging the stem alternately
            drawSeedPod(cx - px_ * (2.1 * taper + 0.8), cy - py_ * (2.1 * taper + 0.8), rx, ry, (i + si) % 3 === 0, false);
            drawSeedPod(cx + px_ * (2.1 * taper + 0.8), cy + py_ * (2.1 * taper + 0.8), rx, ry, (i + si + 1) % 3 === 0, false);
            // Center pod crowning the dense spike — one cracks open to show a glossy black seed!
            const peek = (i === sp.seedAt);
            drawSeedPod(cx, cy, rx * 1.05, ry * 0.95, i % 4 === 0, peek);
          }
          // Crown tip pod
          const [tx, ty] = spikeCurve(sp, 1.0, sway);
          drawSeedPod(tx, ty - 0.5, 1.7, 2.0, false, false);
        }, C.K, 1);
      }
    }

    // 4. Clean rustic hemp twine wrap & neat small hanging tails
    part(() => {
      for (let i = 0; i < 3; i++) {
        rect(27, 43 + i * 2, 14, 2, (x, y) => {
          const twist = ((x + i) % 3 === 0);
          if (y === 43 + i * 2 && x < 36) return twist ? C.t3 : C.t2;
          return twist ? C.t1 : C.t0;
        });
      }
      // Crisp tiny center knot + two neat slender hanging twine cords
      ell(34, 46, 2.3, 1.9, (x, y) => (y < 46 ? C.t3 : C.t1));
      line(33, 47, 30, 53, C.t2, 1.2);
      line(35, 47, 38, 52, C.t1, 1.2);
      px(30, 53, C.t3);
      px(38, 52, C.t2);
    }, C.K, 1);

    // 5. Glinting sparkles right on the peeking black indigo seed grains!
    const sparkDefs = [
      { si: 4, u: 0.24 + (9 / 10) * 0.74, p: 4 },
      { si: 2, u: 0.24 + (8 / 9) * 0.74,  p: 20 },
      { si: 3, u: 0.24 + (7 / 9) * 0.74,  p: 35 }
    ];
    for (const d of sparkDefs) {
      const a = (t - d.p + LOOP) % LOOP;
      if (a < 10) {
        const sp = spikes[d.si];
        const sway = Math.sin(ph + sp.ph) * sp.amp;
        const [sx, sy] = spikeCurve(sp, d.u, sway);
        sparkle(sx, sy, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][a]);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dried_indigo_seed_pod_16bit;
},
function(){
const acupressure_hand_roller_16bit = (() => {
  // 手のひらをほぐす突起ローラー 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#1b192b",
    b0: "#103263", b1: "#1d589c", b2: "#3085d1", b3: "#5cb3f2", b4: "#a3dcff", b5: "#e6f7ff",
    m0: "#3e485c", m1: "#6c7991", m2: "#a4b1c7", m3: "#d7e1f0", m4: "#ffffff",
    w0: "#4f2a18", w1: "#7d4524", w2: "#b06a3a", w3: "#da9b5f", w4: "#f5cb92",
    a0: "#24304a", a1: "#4e6285",
    g: "#9ce0ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);
  const BLUE = [C.b0, C.b1, C.b2, C.b3, C.b4, C.b5];
  const METAL = [C.m0, C.m1, C.m2, C.m3, C.m4];
  const WOOD = [C.w0, C.w1, C.w2, C.w3, C.w4];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - u * dx, ey = y - y0 - u * dy;
        const r = r0 + (r1 - r0) * u;
        if (ex * ex + ey * ey > r * r) continue;
        // Signed lateral offset from axis
        const side = (-(y1 - y0) * ex + (x1 - x0) * ey) / (Math.sqrt(L) * (r || 1));
        px(x, y, fn(x, y, u, side));
      }
    }
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(t) {
    // Diagonal orientation: wooden handle bottom-left (14,53) -> ferrule (29,39) -> roller hub (42,26)
    const cx = 42.5, cy = 25.5;
    // Constant-speed continuous rotation! Two clean full turns across 48 frames (every 24 frames = 1 turn)
    const spin = (t / LOOP) * Math.PI * 4;
    // Roller wheel axis perpendicular to handle (-45 deg), so wheel rolls along handle direction!
    const ax = 0.7071, ay = 0.7071;   // roller cylinder length axis (parallel to side face? actually wheel faces NW-SE!)
    const tx = 0.7071, ty = -0.7071; // handle axis pointing toward roller

    // 1. Back half of silver Y-fork yoke arm behind roller
    part(() => {
      cap(29, 39, 33, 30, 2.3, 2.1, (x, y, u, s) => {
        if (s < -0.2) return METAL[2];
        if (s > 0.35) return METAL[0];
        return METAL[1];
      });
      cap(33, 30, cx - ax * 10, cy - ay * 10, 2.1, 2.4, (x, y, u, s) => (s < 0 ? METAL[1] : METAL[0]));
    }, C.K, 1);

    // 2. Back outer nubs protruding around roller silhouette (rotating smoothly!)
    const nubCols = 4; // 4 rows along roller cylinder width
    const nubRings = 10; // 10 rounded acupressure nubs around circumference
    const wheelR = 11.4;
    const widthHalf = 7.2;

    const allNubs = [];
    for (let r = 0; r < nubRings; r++) {
      const ang = spin + (r * Math.PI * 2) / nubRings;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let c = 0; c < nubCols; c++) {
        const wOff = ((c + 0.5) / nubCols - 0.5) * 2 * widthHalf;
        // Local 3D position on cylinder surface; camera looks toward (-ax*0.18, +0.35, ...)
        // Wheel spins around axis (ax, ay) so radial vectors lie in plane of (tx, ty) and z-out!
        const rad = wheelR + 1.8;
        const wx = cx + ax * wOff + tx * (ca * rad * 0.92);
        const wy = cy + ay * wOff + ty * (ca * rad * 0.92) + sa * rad * 0.12;
        // Depth toward viewer: front-facing when sa > 0 (plus slight top tilt)
        const depth = sa + (ca * -0.18);
        allNubs.push({ x: wx, y: wy, wOff, ca, sa, depth, c, r });
      }
    }

    // Wait: make it read cleanly as a chunky medical ring/roller wheel in 3/4 side-front view!
    // In 3/4 side view, wheel circle is prominent facing upper-right/lower-left:
    // Let's position wheel center at (42, 24), axis perpendicular to diagonal handle so circular ring & nubs show unmistakably!
    const drawNub = (x, y, rad, ca, sa, depth) => {
      ell(x, y, rad, rad, (px_, py_) => {
        const lx = (px_ - x) / rad, ly = (py_ - y) / rad;
        // Light from top-left (-0.5, -0.6)
        const lit = 0.25 + 0.72 * (-0.45 * lx - 0.55 * ly + 0.55 * Math.max(0, depth * 0.5 + 0.45));
        return BLUE[Math.max(0, Math.min(BLUE.length - 1, Math.floor(lit * BLUE.length)))];
      });
      if (depth > 0.25 && rad > 1.8) px(x - 0.5, y - 0.6, BLUE[5]);
    };

    // Draw far rim nubs first (behind wheel face)
    part(() => {
      for (let r = 0; r < nubRings; r++) {
        const ang = spin + (r * Math.PI * 2) / nubRings;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const x = cx + ca * (wheelR + 2.0);
        const y = cy + sa * (wheelR + 2.0);
        // Back-side offset showing thick roller depth
        drawNub(x + 3.2, y - 2.2, 2.5, ca, sa, -0.2);
      }
      // Thick blue back rim barrel
      ell(cx + 2.8, cy - 2.0, wheelR, wheelR, (x, y) => {
        const u = (x - (cx + 2.8)) / wheelR, v = (y - (cy - 2.0)) / wheelR;
        const lit = 0.35 + (-0.4 * u - 0.5 * v) * 0.45;
        return BLUE[Math.max(0, Math.min(3, Math.floor(lit * 4)))];
      });
    }, C.K, 1);

    // Main front rotating blue medical massage wheel with inner spokes & outer acupressure nubs!
    part(() => {
      // 10 crisp rounded acupressure nubs protruding around the wheel rim
      for (let r = 0; r < nubRings; r++) {
        const ang = spin + (r * Math.PI * 2) / nubRings;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        // Outer nubs slightly staggered highlight based on angle relative to top-left light
        const x = cx + ca * (wheelR + 2.2);
        const y = cy + sa * (wheelR + 2.2);
        const rimLit = -0.5 * ca - 0.6 * sa;
        ell(x, y, 2.8, 2.8, (px_, py_) => {
          const lx = (px_ - x) / 2.8, ly = (py_ - y) / 2.8;
          const lit = 0.42 + rimLit * 0.25 + (-0.4 * lx - 0.5 * ly) * 0.35;
          return BLUE[Math.max(0, Math.min(BLUE.length - 1, Math.floor(lit * BLUE.length)))];
        });
        if (rimLit > 0.15) px(x - 0.6, y - 0.7, BLUE[5]);
      }

      // Main cylindrical blue massage ring body
      ell(cx, cy, wheelR, wheelR, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const u = dx / wheelR, v = dy / wheelR;
        const lit = 0.48 + (-0.45 * u - 0.55 * v) * 0.48;
        // Recessed concentric ring channel for rich medical-tool molded detail
        if (dist > 6.8 && dist < 8.4) {
          return BLUE[Math.max(0, Math.min(3, Math.floor((lit - 0.25) * BLUE.length)))];
        }
        return BLUE[Math.max(0, Math.min(BLUE.length - 1, Math.floor(lit * BLUE.length)))];
      });

      // Rotating inner surface dots / raised rounded nubs around the side face!
      for (let r = 0; r < nubRings; r++) {
        const ang = spin + (r * Math.PI * 2) / nubRings;
        const rx = cx + Math.cos(ang) * 9.8;
        const ry = cy + Math.sin(ang) * 9.8;
        ell(rx, ry, 1.35, 1.35, (px_, py_) => (py_ < ry ? BLUE[5] : BLUE[1]));
      }
      // Rotating spoke grooves so constant-speed rotation is unmistakable at a glance!
      for (let s = 0; s < 5; s++) {
        const ang = spin + (s * Math.PI * 2) / 5;
        const x1 = cx + Math.cos(ang) * 3.8, y1 = cy + Math.sin(ang) * 3.8;
        const x2 = cx + Math.cos(ang) * 6.8, y2 = cy + Math.sin(ang) * 6.8;
        cap(x1, y1, x2, y2, 0.9, 0.9, () => C.b1);
        px(cx + Math.cos(ang + 0.16) * 5.2, cy + Math.sin(ang + 0.16) * 5.2, BLUE[4]);
      }

      // Glossy fixed curved highlight arc on upper-left quadrant of roller body
      for (let i = 0; i < 6; i++) {
        const ha = -2.45 + i * 0.16;
        px(cx + Math.cos(ha) * 10.6, cy + Math.sin(ha) * 10.6, BLUE[5]);
      }
      // Center hub ring
      ell(cx, cy, 3.6, 3.6, (x, y) => {
        const dy = y - cy;
        return dy < -1 ? METAL[3] : dy > 1 ? METAL[0] : METAL[1];
      });
    }, C.K, 1);

    // 3. Front silver metal yoke fork bracket & gleaming axle rivet cap
    part(() => {
      // Lower curved fork arm curving up to center hub
      cap(28, 40, 39, 34, 2.5, 2.3, (x, y, u, s) => {
        if (s < -0.25) return METAL[4];
        if (s > 0.3) return METAL[0];
        return METAL[2];
      });
      cap(39, 34, cx, cy, 2.3, 2.6, (x, y, u, s) => {
        if (s < -0.25) return METAL[3];
        if (s > 0.3) return METAL[0];
        return METAL[2];
      });
      // Center axle pin rivet cap
      ell(cx, cy, 2.6, 2.6, (x, y) => {
        const dx = x - cx, dy = y - cy;
        if (dx < 0 && dy < 0) return METAL[4];
        if (dx > 0.8 || dy > 0.8) return METAL[0];
        return METAL[2];
      });
      px(cx - 0.8, cy - 0.8, METAL[4]);
      // Ferrule metal collar joining fork to wooden handle
      cap(25.5, 42.5, 30.0, 38.0, 4.1, 3.6, (x, y, u, s) => {
        if (s < -0.4) return METAL[4];
        if (s < 0.0) return METAL[3];
        if (s < 0.45) return METAL[1];
        return METAL[0];
      });
    }, C.K, 1);

    // 4. Warm ergonomic turned beechwood handle with subtle grain & rounded pommel
    part(() => {
      cap(12.5, 55.5, 25.5, 42.5, 4.7, 3.6, (x, y, u, s) => {
        // Tapered waist curve for cute real-world wooden grip feel
        const grain = Math.sin((s * 5.2 + u * 2.0)) > 0.72 ? -0.14 : 0;
        const lit = 0.56 - s * 0.48 + grain;
        return WOOD[Math.max(0, Math.min(WOOD.length - 1, Math.floor(lit * WOOD.length)))];
      });
      // Rounded pommel bulge at base of wooden handle
      ell(11.8, 56.2, 4.9, 4.9, (x, y) => {
        const u = (x - 11.8) / 4.9, v = (y - 56.2) / 4.9;
        const lit = 0.55 + (-0.45 * u - 0.55 * v) * 0.45;
        return WOOD[Math.max(0, Math.min(WOOD.length - 1, Math.floor(lit * WOOD.length)))];
      });
      // Tiny wrist-cord eyelet dot near end of wooden handle
      ell(11.2, 56.8, 1.4, 1.4, C.w0);
      px(10.8, 56.2, C.K);
    }, C.K, 1);

    // 5. Crisp rotating motion accent ticks hugging outside the spinning roller rim
    const tickBase = (t / LOOP) * Math.PI * 2;
    for (const off of [0.3, Math.PI + 0.3]) {
      const a0 = tickBase + off;
      for (let k = 0; k < 4; k++) {
        const ak = a0 + k * 0.14;
        const rx = cx + Math.cos(ak) * 18.2;
        const ry = cy + Math.sin(ak) * 18.2;
        if (rx > 4 && rx < N - 5 && ry > 4 && ry < N - 5) {
          px(rx, ry, k === 3 ? C.m4 : C.g);
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return acupressure_hand_roller_16bit;
},
function(){
const star_anise_branch_pod_16bit = (() => {
  // 八角形の実が成るトウシキミの枝 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#201424",
    g0: "#0d2922", g1: "#194d34", g2: "#2a7545", g3: "#48a358", g4: "#7fd177", g5: "#ccf5ba",
    t0: "#382016", t1: "#5e3623", t2: "#8a5436", t3: "#b87c52",
    r0: "#3b1412", r1: "#69251b", r2: "#993c26", r3: "#c96234", r4: "#eb9052", r5: "#ffc98c",
    s0: "#260f10", s1: "#5e2418", s2: "#a84e27", s3: "#f09c59", s4: "#fff1cf",
    w: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);
  const LEAF = [C.g0, C.g1, C.g2, C.g3, C.g4, C.g5];
  const POD = [C.r0, C.r1, C.r2, C.r3, C.r4, C.r5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawLeaf(ox, oy, ang, len, wid, sheenAt) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      const R = len + 4;
      for (let y = Math.floor(oy - R); y <= Math.ceil(oy + R); y++) {
        for (let x = Math.floor(ox - R); x <= Math.ceil(ox + R); x++) {
          const lx = (x - ox) * ca + (y - oy) * sa;
          const ly = -(x - ox) * sa + (y - oy) * ca;
          if (lx < 0 || lx > len) continue;
          const u = lx / len;
          // Smooth pointed elliptical evergreen leaf shape
          const halfW = wid * Math.sin(Math.pow(u, 0.85) * Math.PI);
          if (Math.abs(ly) > halfW) continue;
          // Central raised midrib vein
          if (Math.abs(ly) < 0.7 && u > 0.08 && u < 0.90) {
            px(x, y, u < 0.55 ? C.g4 : C.g3);
            continue;
          }
          // Glossy side shading + animated diagonal sheen band!
          const side = ly < 0 ? 1 : -1;
          let tone = (side > 0 ? 3.1 : 1.7) + (1 - Math.abs(u - 0.35)) * 0.9;
          if (Math.abs(ly) > halfW - 1.1) tone -= 1.0;
          if (Math.abs(u - sheenAt) < 0.10 && side > 0) tone += 1.6;
          else if (Math.abs(u - sheenAt) < 0.18 && side > 0) tone += 0.8;
          px(x, y, LEAF[Math.max(0, Math.min(LEAF.length - 1, Math.floor(tone)))]);
        }
      }
      // Subtle glossy highlight pinpoint along upper leaf blade
      px(ox + ca * len * 0.38 - sa * wid * 0.35, oy + sa * len * 0.38 + ca * wid * 0.35, C.g5);
    }, C.K, 1);
  }

  function drawStarAnise(cx, cy, outerR, rot, showSeeds, sparklePhase) {
    part(() => {
      // 8 distinct aromatic boat-shaped carpels radiating cleanly in star shape
      for (let k = 0; k < 8; k++) {
        const a = rot + k * Math.PI / 4;
        const ca = Math.cos(a), sa = Math.sin(a);
        const R = outerR + 2;
        for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
          for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
            const lx = (x - cx) * ca + (y - cy) * sa;
            const ly = -(x - cx) * sa + (y - cy) * ca;
            if (lx < 1.2 || lx > outerR) continue;
            const u = (lx - 1.2) / (outerR - 1.2);
            const halfW = (outerR * 0.28) * Math.sin(Math.pow(u, 0.72) * Math.PI);
            if (Math.abs(ly) > halfW) continue;

            // Hollow boat crevice in middle of each carpel exposing seed!
            const inPocket = u > 0.22 && u < 0.78 && Math.abs(ly) < halfW * 0.56;
            if (inPocket) {
              // Glossy mahogany seed nestled inside pod hollow!
              const hasSeed = showSeeds && (k === 1 || k === 2 || k === 4 || k === 6 || k === 7);
              if (hasSeed && u > 0.30 && u < 0.68 && Math.abs(ly) < halfW * 0.44) {
                const su = (u - 0.49) / 0.19;
                const lit = 0.5 - su * 0.4 - (ly / (halfW || 1)) * 0.35;
                px(x, y, lit > 0.70 ? C.s3 : lit > 0.36 ? C.s2 : C.s1);
                if (su < -0.15 && Math.abs(ly) < 0.9 && sparklePhase && (k === 1 || k === 4)) {
                  px(x, y, C.s4);
                }
              } else {
                px(x, y, C.s0);
              }
              continue;
            }
            // Raised cinnamon-red-brown carpel rims catching warm top-left light!
            const normX = ca * 0.4 + (-sa) * (ly / (halfW || 1));
            const normY = sa * 0.4 + (ca) * (ly / (halfW || 1));
            const lit = 0.50 + (-0.45 * normX - 0.55 * normY) * 0.42 + (u > 0.8 ? 0.1 : 0);
            px(x, y, POD[Math.max(0, Math.min(POD.length - 1, Math.floor(lit * POD.length)))]);
          }
        }
      }
      // Central fused woody hub of the star anise pod
      ell(cx, cy, outerR * 0.27, outerR * 0.27, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d < outerR * 0.12) return C.r0;
        return y < cy ? C.r3 : C.r1;
      });
    }, C.K, 1);
  }

  function sparkle(x, y, r) {
    if (r < 1) return;
    const ri = Math.round(r);
    part(() => {
      for (let i = -ri; i <= ri; i++) {
        px(x + i, y, i === 0 ? C.w : C.s4);
        px(x, y + i, i === 0 ? C.w : C.s4);
      }
    }, C.K, 1);
  }

  function scene(t) {
    const a = t * Math.PI * 2 / LOOP;
    // Gentle breeze sway pivoting softly from the upper-left twig base
    const sway = Math.sin(a) * 1.6;
    const rotSway = Math.sin(a) * 0.045;
    const sheenPos = ((t % 32) / 32) * 1.4 - 0.2;

    // 1. Back glossy deep-green leaves radiating from woody branch
    drawLeaf(24, 24, -2.55 + rotSway, 19, 6.8, sheenPos);       // upper-left
    drawLeaf(31, 21, -1.18 + rotSway, 19, 6.6, sheenPos - 0.3); // top-right
    drawLeaf(40, 29, -0.35 + rotSway, 20, 6.8, sheenPos - 0.5); // right-mid
    drawLeaf(22, 34, 2.38 + rotSway * 1.1, 18, 6.4, sheenPos);  // bottom-left
    drawLeaf(37, 45, 0.92 + rotSway * 1.2, 16, 5.8, sheenPos);  // lower-right

    // 2. Curved woody twig stem anchoring leaves & pods
    part(() => {
      line(10, 12, 23, 24, C.t1, 3.0);
      line(23, 24, 34 + sway * 0.4, 32, C.t2, 2.6);
      line(34 + sway * 0.4, 32, 46 + sway * 0.7, 36, C.t1, 2.2);
      // Twig top-left bark highlight
      line(11, 11, 23, 23, C.t3, 1);
      line(24, 23, 34 + sway * 0.4, 31, C.t3, 1);
      // Tiny short stems holding the pods
      line(34 + sway * 0.4, 32, 32 + sway, 40, C.t1, 2.2);
      line(42 + sway * 0.6, 33, 49 + sway * 0.9, 25, C.t1, 2.0);
    }, C.K, 1);

    // 3. Secondary smaller star anise pod perched right-upper
    drawStarAnise(48.5 + sway * 0.9, 24.5 + Math.cos(a) * 0.6, 10.5, 0.42 + rotSway, true, false);

    // 4. Hero foreground 8-pointed star anise pod (八角) with peeking glossy seeds!
    drawStarAnise(32 + sway, 41.5 + Math.cos(a) * 0.8, 15.8, 0.14 + rotSway, true, true);

    // 5. Tiny crisp sparkles flickering on the glossy peeking seeds & leaves!
    const s1 = (t - 8 + LOOP) % LOOP;
    if (s1 < 9) {
      const sx = 32 + sway + Math.cos(0.14 + Math.PI / 4) * 7.8;
      const sy = 41.5 + Math.cos(a) * 0.8 + Math.sin(0.14 + Math.PI / 4) * 7.8;
      sparkle(sx, sy, [0, 1, 2, 2, 3, 2, 1, 0, 0][s1]);
    }
    const s2 = (t - 28 + LOOP) % LOOP;
    if (s2 < 9) {
      sparkle(32 + sway - 7.5, 41.5 + Math.cos(a) * 0.8 - 1.2, [0, 1, 2, 2, 1, 0, 0, 0, 0][s2]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return star_anise_branch_pod_16bit;
},
function(){
const wireless_tally_light_16bit = (() => {
  // カメラ上の赤緑タリーランプ機器 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#161522",
    b0: "#141624", b1: "#24283d", b2: "#373e59", b3: "#515a7d", b4: "#7884ab",
    m0: "#282e3d", m1: "#495369", m2: "#738099", m3: "#a9b6cc", m4: "#e3ebf5",
    w: "#ffffff",
    sw: "#c9d4e8",
    bl: "#47a3ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgbCol(r, g, b) {
    r = Math.max(0, Math.min(255, Math.round(r)));
    g = Math.max(0, Math.min(255, Math.round(g)));
    b = Math.max(0, Math.min(255, Math.round(b)));
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function mixRGB(a, b, u) {
    return rgbCol(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
  }
  function mixArr(a, b, u) {
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function smooth(x) {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }

  function lampBlend(t) {
    // 0 = vivid Red (ON AIR), 1 = vivid Green (STANDBY) — holds each clearly with silky crossfade!
    if (t < 14) return 0;
    if (t < 24) return smooth((t - 14) / 10);
    if (t < 38) return 1;
    return 1 - smooth((t - 38) / 10);
  }

  function scene(t) {
    const u = lampBlend(t);
    // Vivid broadcast red -> emerald green interpolated ramp (plus crisp warm white core)
    const rim = mixArr([148, 22, 42], [18, 122, 72], u);
    const mid = mixArr([236, 48, 56], [42, 206, 108], u);
    const hi  = mixArr([255, 118, 102], [122, 245, 162], u);
    const core = mixArr([255, 222, 204], [224, 255, 232], u);
    const bounce = mixRGB([80, 26, 40], [24, 82, 56], u);
    const glowOutline = mixRGB([255, 160, 145], [160, 255, 196], u);
    const glowDark = mixRGB([165, 38, 52], [30, 142, 78], u);

    // 1. Short wireless RF antenna stub rising from top-back of cube
    part(() => {
      rect(39, 9, 4, 11, (x, y) => {
        if (x === 39) return C.b3;
        if (x === 42) return C.b0;
        return y < 12 ? C.b2 : C.b1;
      });
      ell(41, 9, 2.2, 1.5, C.b2);
      px(40, 8, C.b4);
      // Base metal collar
      rect(38, 17, 6, 3, (x, y) => (x === 39 ? C.m3 : x === 42 ? C.m0 : C.m1));
    }, C.K, 1);

    // 2. Bottom camera hot-shoe mount (stem + knurled locking thumbwheel + flared metal footplate)
    part(() => {
      // Wide flat hot-shoe metal footplate at bottom
      poly([[22, 54], [46, 54], [49, 57], [46, 59], [22, 59], [19, 57]], (x, y) => {
        if (y === 54) return C.m4;
        if (y === 55) return C.m3;
        if (y >= 58) return C.m0;
        return x < 34 ? C.m2 : C.m1;
      });
      // Gold/silver hot-shoe contact rim dots
      px(26, 57, C.m4); px(34, 57, C.m4); px(42, 57, C.m4);
      // Narrow neck stem
      rect(29, 49, 10, 6, (x, y) => (x < 32 ? C.m3 : x > 36 ? C.m0 : C.m1));
      // Chunky knurled locking thumbwheel ring!
      rect(23, 47, 22, 5, (x, y) => {
        const knurl = ((x % 3) === 0);
        if (y === 47) return knurl ? C.m4 : C.m2;
        if (y === 51) return C.m0;
        return knurl ? C.m1 : C.m3;
      });
      // Top mounting collar under cube
      rect(28, 44, 12, 3, (x, y) => (x < 32 ? C.b3 : C.b1));
    }, C.K, 1);

    // 3. Matte-black broadcast cube body (3/4 front + right side + top bevel!)
    part(() => {
      // Top recessed surface (tilted trapezoid)
      poly([[16, 20], [28, 15], [52, 15], [46, 20]], (x, y) => {
        if (y === 15) return C.b4;
        if (y === 16) return C.b3;
        return x < 34 ? C.b3 : C.b2;
      });
      // Tiny silver broadcast badge/label plate on top
      poly([[26, 17], [43, 17], [41, 19], [24, 19]], (x, y) => (x % 4 === 0 ? C.b2 : C.m2));

      // Right side face (depth panel with vents, switch, USB slit, status blue LED!)
      poly([[46, 20], [52, 15], [52, 39], [46, 45]], (x, y) => {
        if (x === 46) return C.b2;
        return y > 36 ? C.b0 : C.b1;
      });
      // Vent louver slits
      for (const vy of [22, 25, 28]) {
        line(48, vy, 51, vy - 2, C.K);
        line(48, vy + 1, 51, vy - 1, C.b2);
      }
      // Small side power switch & tiny wireless pairing blue LED
      rect(48, 32, 3, 4, C.b0);
      px(49, 33, C.m3);
      px(49, 35, C.m1);
      px(49, 38, (t % 24) < 12 ? C.bl : C.m2);

      // Front housing face frame
      rect(16, 20, 30, 25, (x, y) => {
        if (y === 20) return C.b4;
        if (x === 16) return C.b3;
        if (y === 44 || x === 45) return C.b0;
        // Subtle glow bounce around inner lamp bezel!
        if (x >= 18 && x <= 43 && y >= 22 && y <= 41) return bounce;
        return x < 32 ? C.b2 : C.b1;
      });
      // Tiny corner chassis hex screws
      px(17, 21, C.m3); px(44, 21, C.m2);
      px(17, 43, C.m2); px(44, 43, C.m1);
    }, C.K, 1);

    // 4. Prominent glowing frosted lamp diffuser panel (smooth red -> green!)
    const lx0 = 20, ly0 = 24, lw = 22, lh = 16;
    const lcx = lx0 + lw * 0.5, lcy = ly0 + lh * 0.5;
    rect(lx0, ly0, lw, lh, (x, y) => {
      // Rounded corners dark bezel trim
      const corner = (x === lx0 || x === lx0 + lw - 1) && (y === ly0 || y === ly0 + lh - 1);
      if (corner) return bounce;
      const dx = (x - lcx) / (lw * 0.5);
      const dy = (y - lcy) / (lh * 0.5);
      const dist = Math.sqrt(dx * dx + dy * dy);
      // Slight gentle shimmer breathing while holding color
      const breath = Math.sin(t * Math.PI * 2 / 24) * 0.05;
      // Frosted inner pixel-grid diffuser feel
      const diff = (((x + y) & 1) === 0 ? 0.04 : -0.02);
      const val = Math.max(0, Math.min(1, 1 - dist * 0.78 + breath + diff));
      if (val > 0.80) return rgbCol(core[0], core[1], core[2]);
      if (val > 0.56) return rgbCol(hi[0], hi[1], hi[2]);
      if (val > 0.30) return rgbCol(mid[0], mid[1], mid[2]);
      return rgbCol(rim[0], rim[1], rim[2]);
    });
    // Crisp white specular sheen highlight bar near upper-left of frosted glass lens
    rect(22, 26, 7, 2, C.w);
    px(22, 28, mixRGB(core, [255, 255, 255], 0.6));
    px(23, 28, C.w);

    // Subtle tiny radiating glow rays pulsing cleanly outside the bezel
    const pulse = (t % 12) < 8;
    const rays = [
      [11, 29], [10, 32], [11, 35],
      [56, 27], [57, 30], [56, 33]
    ];
    for (let i = 0; i < rays.length; i++) {
      const [rx, ry] = rays[i];
      const on = pulse || i === 1 || i === 4;
      if (!on) continue;
      const sgn = rx < 30 ? -1 : 1;
      px(rx, ry, glowOutline);
      px(rx + sgn, ry, glowDark);
    }

    // Tiny subtle RF signal arc beside the antenna
    const rfStep = Math.floor(t / 12) % 2;
    px(46, 8, rfStep === 0 ? C.bl : C.m3);
    px(47, 7, rfStep === 0 ? C.bl : C.m2);
    px(48, 9, rfStep === 0 ? C.m4 : C.bl);
    if (rfStep === 1) {
      px(49, 6, C.bl);
      px(50, 8, C.bl);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wireless_tally_light_16bit;
},
function(){
const sand_pendulum_trace_16bit = (() => {
  // 砂に模様を描く振り子遊び 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#241626",
    w0: "#3d2015", w1: "#693921", w2: "#995a33", w3: "#c9854f", w4: "#ebba82",
    b0: "#4d2f0d", b1: "#8a5a15", b2: "#c78e22", b3: "#f0c248", b4: "#fff09c",
    s0: "#997d56", s1: "#bd9f73", s2: "#d9c298", s3: "#f2e2be", s4: "#fff9e8",
    c0: "#5e4628", c1: "#b8904a",
    g: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);
  const WOOD = [C.w0, C.w1, C.w2, C.w3, C.w4];
  const BRASS = [C.b0, C.b1, C.b2, C.b3, C.b4];
  const SAND = [C.s0, C.s1, C.s2, C.s3, C.s4];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - u * dx, ey = y - y0 - u * dy;
        const r = r0 + (r1 - r0) * u;
        if (ex * ex + ey * ey > r * r) continue;
        const side = (-(y1 - y0) * ex + (x1 - x0) * ey) / (Math.sqrt(L) * (r || 1));
        px(x, y, fn(x, y, u, side));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function sparkle(x, y, r) {
    if (r < 1) return;
    const ri = Math.round(r);
    part(() => {
      for (let i = -ri; i <= ri; i++) {
        px(x + i, y, i === 0 ? C.g : C.b4);
        px(x, y + i, i === 0 ? C.g : C.b4);
      }
    }, C.s0, 1);
  }

  function scene(t) {
    const a = t * Math.PI * 2 / LOOP;
    const apexX = 34, apexY = 14;

    // 1. Rear wooden tripod leg behind the pendulum
    part(() => {
      cap(apexX, apexY, 34, 43, 1.7, 2.0, (x, y, u, s) => (s < 0 ? WOOD[1] : WOOD[0]));
    }, C.K, 1);

    // 2. Round low wooden sand tray with geometric rose sand-trace ridges!
    const tcx = 34, tcy = 48.0, trx = 22.0, try_ = 8.4;
    part(() => {
      // Thick dark walnut tray rim outer wall
      ell(tcx, tcy + 3.2, trx + 1.4, try_ + 0.6, (x, y) => {
        const u = (x - tcx) / (trx + 1.4);
        return u < -0.35 ? WOOD[2] : u > 0.35 ? WOOD[0] : WOOD[1];
      });
      // Top bevel rim of tray
      ell(tcx, tcy, trx + 1.2, try_ + 0.5, (x, y) => {
        const u = (x - tcx) / (trx + 1.2), v = (y - tcy) / (try_ + 0.5);
        return (-0.4 * u - 0.5 * v) > 0.2 ? WOOD[3] : WOOD[1];
      });
      // Fine ivory-cream sand bed inside tray
      ell(tcx, tcy + 0.2, trx - 1.2, try_ - 1.4, (x, y) => {
        const u = (x - tcx) / (trx - 1.2), v = (y - tcy) / (try_ - 1.4);
        const r = Math.hypot(u, v);
        const lit = 0.72 - u * 0.14 - v * 0.14 + (r > 0.85 ? -0.18 : 0);
        return SAND[Math.max(1, Math.min(3, Math.floor(lit * 4)))];
      });
      // Geometric Lissajous / 4-petal rose sand-trace grooves carved into the sand bed!
      for (let i = 0; i < 160; i++) {
        const th = (i / 160) * Math.PI * 2;
        const radMod = 0.54 + 0.30 * Math.cos(th * 4);
        const sx = tcx + Math.cos(th) * (trx - 3.6) * radMod;
        const sy = tcy + 0.2 + Math.sin(th) * (try_ - 2.3) * radMod;
        px(sx, sy, C.s0);
        px(sx, sy + 0.9, C.s4);
      }
      // Second inner concentric rose loop for rich geometric depth
      for (let i = 0; i < 96; i++) {
        const th = (i / 96) * Math.PI * 2;
        const radMod = 0.30 + 0.14 * Math.sin(th * 4);
        const sx = tcx + Math.cos(th) * (trx - 3.6) * radMod;
        const sy = tcy + 0.2 + Math.sin(th) * (try_ - 2.3) * radMod;
        px(sx, sy, C.s1);
        px(sx, sy + 0.8, C.s4);
      }
      // Outer crisp ring groove
      for (let i = 0; i < 120; i++) {
        const th = (i / 120) * Math.PI * 2;
        const sx = tcx + Math.cos(th) * (trx - 4.0);
        const sy = tcy + 0.2 + Math.sin(th) * (try_ - 2.4);
        px(sx, sy, C.s1);
      }
    }, C.K, 1);

    // 3. Swinging brass conical pendulum cup orbiting cleanly in front-center view!
    const swingX = Math.sin(a) * 8.5;
    const swingY = -Math.cos(a) * 2.4;
    const cx = apexX + swingX;
    const cy = 33.0 + swingY;

    // Falling vertical delicate stream of sand grains right below cone tip onto the tray!
    const tipX = Math.round(cx), tipY = Math.round(cy + 8.5);
    const landX = Math.round(tcx + swingX * 1.15);
    const landY = Math.round(tcy + 0.2 + swingY * 1.1);
    for (let y = tipY; y <= landY; y++) {
      if ((y + t) % 2 === 0) px(cx, y, y < tipY + 4 ? C.s4 : C.s3);
    }
    // Tiny landing sand mound dot tracing cleanly
    px(landX, landY, C.s4);
    px(landX - 1, landY, C.s0);

    // Thin brass chain/cord connecting apex hook to cup rim
    line(apexX, apexY + 2, cx - 4, cy - 3, C.c1);
    line(apexX, apexY + 2, cx + 4, cy - 3, C.c0);
    // Subtle dark pixel break every few steps for fine chain glint
    for (let k = 1; k < 5; k++) {
      const u = k / 5;
      px(apexX + (cx - 4 - apexX) * u, apexY + 2 + (cy - 5 - apexY) * u, k % 2 ? C.b3 : C.c0);
    }

    // Gleaming inverted conical brass pendulum cup
    part(() => {
      // Cone body tapering down to precision nozzle tip
      for (let y = Math.floor(cy - 3); y <= Math.ceil(cy + 8); y++) {
        const u = (y - (cy - 3)) / 11; // 0 top rim -> 1 nozzle tip
        const halfW = (1 - u) * 6.0 + 0.8;
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
          const s = (x - cx) / (halfW || 1);
          const lit = 0.56 - s * 0.45 + (Math.abs(u - 0.35) < 0.06 ? -0.18 : 0);
          px(x, y, BRASS[Math.max(0, Math.min(BRASS.length - 1, Math.floor(lit * BRASS.length)))]);
        }
      }
      // Open cup top ellipse filled with golden sand peeking inside!
      ell(cx, cy - 3.2, 6.2, 2.3, (x, y) => {
        const d = Math.hypot((x - cx) / 6.2, (y - (cy - 3.2)) / 2.3);
        if (d > 0.72) return y < cy - 3.2 ? C.b4 : C.b1;
        return x < cx ? C.s3 : C.s1;
      });
      // Specular metallic glint streak down left side of brass cone
      line(cx - 2.6, cy - 1, cx - 0.6, cy + 5, C.b4);
    }, C.K, 1);

    // 4. Front-left and front-right wooden tripod legs meeting at ornate brass apex collar!
    part(() => {
      // Left leg angled down to outside edge of base
      cap(apexX - 1, apexY + 1, 11, 53.5, 2.0, 2.5, (x, y, u, s) => {
        if (s < -0.25) return WOOD[4];
        if (s < 0.20) return WOOD[2];
        return WOOD[0];
      });
      // Right leg angled down symmetrically
      cap(apexX + 1, apexY + 1, 57, 53.5, 2.0, 2.5, (x, y, u, s) => {
        if (s < -0.25) return WOOD[3];
        if (s < 0.20) return WOOD[2];
        return WOOD[0];
      });
      // Small rounded wooden feet pads grounding the tripod cleanly
      ell(11, 54.0, 2.6, 1.7, WOOD[1]);
      ell(57, 54.0, 2.6, 1.7, WOOD[0]);
      // Ornate brass tripod apex collar & suspension ring
      ell(apexX, apexY, 4.4, 3.4, (x, y) => {
        const u = (x - apexX) / 4.4, v = (y - apexY) / 3.4;
        const lit = 0.55 + (-0.4 * u - 0.5 * v) * 0.45;
        return BRASS[Math.max(0, Math.min(BRASS.length - 1, Math.floor(lit * BRASS.length)))];
      });
      ell(apexX, apexY - 3.4, 2.0, 1.9, (x, y) => (y < apexY - 3.8 ? C.b4 : C.b2));
    }, C.K, 1);

    // 5. Glistening sparkles twinkling along the carved geometric sand ridges!
    const sp = [
      { ph: 2,  x: 22, y: 47 },
      { ph: 16, x: 46, y: 48 },
      { ph: 28, x: 34, y: 53 },
      { ph: 39, x: 27, y: 44 }
    ];
    for (const s of sp) {
      const age = (t - s.ph + LOOP) % LOOP;
      if (age < 10) sparkle(s.x, s.y, [0, 1, 2, 2, 1, 0, 0, 0, 0, 0][age]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sand_pendulum_trace_16bit;
},
function(){
const forest_log_skidder_16bit = (() => {
  // 丸太を運ぶ黄色い林業作業重機 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#1e1724",
    y0: "#78440e", y1: "#b36d15", y2: "#e09f1f", y3: "#f7cd3b", y4: "#fff085",
    t0: "#14141f", t1: "#26293b", t2: "#3f445c", t3: "#5d6482",
    m0: "#202636", m1: "#374157", m2: "#576580", m3: "#8292ad",
    g0: "#264e70", g1: "#529ac7", g2: "#a3d9f7", g3: "#ebf7ff",
    w0: "#402214", w1: "#6b3b22", w2: "#995a33", w3: "#c4814e",
    e0: "#bd9160", e1: "#e0be8d", e2: "#f7e0b8",
    s0: "#788396", s1: "#b4bfd1", s2: "#e8eef7",
    r0: "#ff702e", r1: "#ffe054"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);
  const YEL = [C.y0, C.y1, C.y2, C.y3, C.y4];
  const WOOD = [C.w0, C.w1, C.w2, C.w3];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawTire(cx, cy, r, rot) {
    part(() => {
      // Chunky rotating off-road block lugs around outer rim
      const lugs = 10;
      for (let i = 0; i < lugs; i++) {
        const a = rot + (i * Math.PI * 2) / lugs;
        const lx = cx + Math.cos(a) * (r + 0.6);
        const ly = cy + Math.sin(a) * (r + 0.6);
        ell(lx, ly, 1.8, 1.8, (x, y) => (y < cy ? C.t2 : C.t0));
      }
      // Heavy rubber tire sidewall
      ell(cx, cy, r, r, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        const u = (x - cx) / r, v = (y - cy) / r;
        if (d > r - 1.6) return (-0.4 * u - 0.5 * v) > 0.15 ? C.t3 : C.t0;
        if (d > r - 3.6) return v < -0.1 ? C.t2 : C.t1;
        return C.t0;
      });
      // Deep yellow heavy-duty wheel rim & rotating lug bolts
      const hubR = r * 0.48;
      ell(cx, cy, hubR, hubR, (x, y) => {
        const dy = y - cy;
        return dy < -1 ? YEL[3] : dy > 1.2 ? YEL[0] : YEL[2];
      });
      ell(cx, cy, 1.8, 1.8, C.m1);
      for (let b = 0; b < 4; b++) {
        const ba = rot + b * Math.PI * 0.5;
        px(cx + Math.cos(ba) * (hubR - 1.4), cy + Math.sin(ba) * (hubR - 1.4), C.m0);
      }
    }, C.K, 1);
  }

  function drawSmoke(x, y, r) {
    if (r < 0.9) return;
    part(() => {
      ell(x, y, r * 1.15, r * 0.95, (px_, py_) => {
        if (py_ < y - r * 0.15) return C.s2;
        if (py_ > y + r * 0.3) return C.s0;
        return C.s1;
      });
    }, C.m0, 1);
  }

  function scene(t) {
    const a = t * Math.PI * 2 / LOOP;
    // Steady engine chug + counterclockwise tire rotation (driving left!)
    const chug = (t % 6 < 3) ? 0 : -1;
    const rot = -(t / LOOP) * Math.PI * 4;
    const logSway = Math.sin(a * 2) * 1.3;

    // 1. Exhaust smoke puffs drifting up & back from vertical exhaust stack!
    const puffs = [
      { ph: 0,  r: 2.3 },
      { ph: 16, r: 2.7 },
      { ph: 32, r: 2.1 }
    ];
    for (const p of puffs) {
      const u = ((t - p.ph + LOOP) % LOOP) / LOOP;
      if (u < 0.85) {
        const k = u / 0.85;
        const sx = 17 + k * 14 + Math.sin(k * Math.PI * 2) * 0.8;
        const sy = 20 - k * 11;
        const r = p.r * Math.sin(k * Math.PI) * 1.15;
        drawSmoke(sx, sy, r);
      }
    }

    // 2. Carried bundle of 2 chunky timber logs swinging slightly in rear grapple!
    part(() => {
      const by = 40 + logSway;
      // Back log slightly higher
      poly([[40, by - 4], [58, by + 2], [58, by + 9], [40, by + 3]], (x, y) => {
        const d = (y - (by - 4 + (x - 40) * 0.33));
        return d < 2 ? WOOD[2] : d > 5 ? WOOD[0] : WOOD[1];
      });
      ell(58, by + 5.5, 3.0, 3.8, (x, y) => {
        const d = Math.hypot((x - 58) / 3, (y - (by + 5.5)) / 3.8);
        return d > 0.72 ? C.w1 : d > 0.38 ? C.e1 : C.e0;
      });
      // Main lower foreground timber log
      poly([[42, by + 2], [60, by + 7], [60, by + 15], [42, by + 10]], (x, y) => {
        const d = (y - (by + 2 + (x - 42) * 0.28));
        if (d < 2) return WOOD[3];
        if (d > 6) return WOOD[0];
        return ((x + Math.floor(y)) % 5 === 0) ? WOOD[0] : WOOD[2];
      });
      // Cut growth-ring end face on rear-facing log
      ell(60, by + 11, 3.2, 4.1, (x, y) => {
        const d = Math.hypot((x - 60) / 3.2, (y - (by + 11)) / 4.1);
        if (d > 0.78) return C.w0;
        if (d > 0.48) return C.e2;
        if (d > 0.28) return C.e1;
        return C.e0;
      });
      px(59, by + 10, C.e2);
    }, C.K, 1);

    // 3. Heavy rear hydraulic grapple boom arm & curved claw holding the logs!
    part(() => {
      const by = 40 + logSway;
      // Dark steel main boom arching out over rear axle
      line(34, 34 + chug, 47, 29 + chug * 0.5, C.m1, 4.2);
      line(34, 33 + chug, 47, 28 + chug * 0.5, C.m3, 1.3);
      line(47, 29 + chug * 0.5, 51, by + 2, C.m1, 3.4);
      // Hydraulic cylinder piston
      line(39, 39 + chug, 46, 31 + chug * 0.5, C.m3, 1.6);
      // Pivot joint bolts
      ell(47, 29 + chug * 0.5, 2.2, 2.2, C.y2);
      px(47, 29 + chug * 0.5, C.m0);
      // Curved pincer grapple claws hugging the timber logs
      line(51, by + 1, 46, by + 6, C.y2, 2.2);
      line(46, by + 6, 48, by + 11, C.y1, 2.0);
      line(51, by + 1, 56, by + 5, C.y2, 2.2);
      line(56, by + 5, 54, by + 11, C.y0, 2.0);
    }, C.K, 1);

    // 4. Lower steel articulated frame chassis & protective front dozer blade
    part(() => {
      // Steel chassis backbone connecting front & rear halves
      rect(11, 37 + chug, 33, 6, (x, y) => (y === 37 + chug ? C.m2 : y > 41 + chug ? C.m0 : C.m1));
      // Front angled steel dozer/log-push blade bumper
      poly([[7, 36 + chug], [11, 35 + chug], [11, 44 + chug], [6, 43 + chug]], (x, y) => {
        if (x === 7) return C.y3;
        return y > 41 + chug ? C.y0 : C.y2;
      });
    }, C.K, 1);

    // 5. Bold yellow armored engine hood + open steel ROPS forestry cab!
    part(() => {
      // Vertical black exhaust stack pipe sticking up ahead of cab
      rect(16, 20 + chug, 3, 12, (x, y) => (x === 16 ? C.m2 : C.m0));
      px(17, 20 + chug, C.m3);

      // Sloped yellow front engine hood
      poly([[11, 30 + chug], [24, 29 + chug], [24, 39 + chug], [10, 39 + chug]], (x, y) => {
        if (y <= 31 + chug) return YEL[4];
        if (y >= 37 + chug) return YEL[1];
        return x < 18 ? YEL[3] : YEL[2];
      });
      // Dark radiator engine louver vents on hood side
      for (let vx = 14; vx <= 21; vx += 2) {
        rect(vx, 32 + chug, 1, 5, C.m0);
      }
      // Small bright headlight dot on front nose
      rect(10, 33 + chug, 2, 2, C.r1);

      // Cab floor & yellow lower door frame
      rect(23, 30 + chug, 16, 9, (x, y) => (y === 30 + chug ? YEL[3] : y > 37 + chug ? YEL[0] : YEL[2]));
      // Tinted blue-glass cab windshield interior
      rect(25, 22 + chug, 11, 9, (x, y) => {
        if (x + y < 53 + chug) return C.g2;
        if (x < 30) return C.g1;
        return C.g0;
      });
      px(26, 23 + chug, C.g3); px(27, 23 + chug, C.g3); px(26, 24 + chug, C.g3);
      // Dark interior seat & steering column silhouettes
      rect(31, 26 + chug, 3, 5, C.m0);
      line(26, 30 + chug, 28, 27 + chug, C.m0);

      // Heavy yellow ROPS roof canopy & protective steel roll-cage pillars
      rect(22, 19 + chug, 17, 3, (x, y) => (y === 19 + chug ? YEL[4] : YEL[2]));
      rect(23, 21 + chug, 2, 10, C.m1);
      rect(36, 21 + chug, 2, 10, C.m1);
      // Amber rotating work beacon on cab roof!
      const blink = (t % 16) < 8;
      rect(28, 17 + chug, 3, 2, blink ? C.r1 : C.r0);
      px(29, 17 + chug, blink ? C.s2 : C.r1);

      // Yellow curved wheel fenders
      poly([[11, 38 + chug], [24, 38 + chug], [26, 42 + chug], [10, 42 + chug]], YEL[1]);
      poly([[33, 36 + chug], [46, 36 + chug], [48, 40 + chug], [32, 40 + chug]], YEL[1]);
    }, C.K, 1);

    // 6. Two massive chunky lugged off-road block tires (front & rear)!
    drawTire(18, 48.5, 8.2, rot);
    drawTire(40, 48.5, 8.2, rot + 0.35);

    // Subtle ground contact shadow ticks under heavy tires
    for (let x = 13; x <= 23; x++) if (x % 2 === 0) px(x, 58, C.t1);
    for (let x = 35; x <= 45; x++) if (x % 2 === 0) px(x, 58, C.t1);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return forest_log_skidder_16bit;
},
function(){
const snow_depth_measure_pole_16bit = (() => {
  // 雪の深さを測る赤白の積雪標柱 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#201a2e",
    r0: "#7a1426", r1: "#b32032", r2: "#e33b42", r3: "#ff726b",
    w0: "#9bb3cc", w1: "#c7dbef", w2: "#ebf4fc", w3: "#ffffff",
    m0: "#242c42", m1: "#495775", m2: "#7d8eab", m3: "#cbd8e8",
    s0: "#7da2c7", s1: "#b5d4f0", s2: "#e0f0fc", s3: "#ffffff",
    t0: "#2b4f3a", t1: "#4d8258",
    f0: "#82b4d9", f1: "#dcf2ff", f2: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function flake(x, y, big) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi > N - 7 || yi < 6 || yi > N - 7) return;
    part(() => {
      px(xi, yi, C.f2);
      if (big) {
        px(xi - 1, yi, C.f1); px(xi + 1, yi, C.f1);
        px(xi, yi - 1, C.f1); px(xi, yi + 1, C.f1);
      }
    }, C.f0, 1);
  }

  function scene(t) {
    // 1. Rear side of plump rounded snowdrift mound behind pole
    part(() => {
      ell(34, 53.5, 22, 6.2, (x, y) => {
        const u = (x - 34) / 22;
        return u > 0.3 ? C.s0 : C.s1;
      });
    }, C.K, 1);

    // 2. Small metal measurement vane / crossbar plate mounted near top-right of pole!
    part(() => {
      rect(39, 17, 10, 5, (x, y) => {
        if (y === 17) return C.w3;
        if (y === 21) return C.w0;
        return C.w2;
      });
      // Tiny red marker triangle pointing left to the graduation scale!
      poly([[40, 19.5], [44, 17.5], [44, 21.5]], C.r2);
      // Tiny cap of settled snow resting on top of marker plate!
      rect(39, 15, 9, 2, (x, y) => (y === 15 ? C.s3 : C.s2));
      px(48, 16, C.s2);
    }, C.K, 1);

    // 3. Tall alternating red-and-white snow depth measurement pole (積雪標柱)!
    part(() => {
      const px0 = 29, pw = 10; // x = 29..38
      const bands = 7;
      const bandH = 6;
      const topY = 12;
      for (let b = 0; b < bands; b++) {
        const isRed = (b % 2 === 0);
        const y0 = topY + b * bandH;
        rect(px0, y0, pw, bandH, (x, y) => {
          const u = x - px0;
          if (isRed) {
            if (u <= 2) return C.r3;
            if (u <= 5) return C.r2;
            if (u <= 7) return C.r1;
            return C.r0;
          } else {
            if (u <= 2) return C.w3;
            if (u <= 5) return C.w2;
            if (u <= 7) return C.w1;
            return C.w0;
          }
        });
        // Crisp horizontal graduation tick marks!
        const tickCol = isRed ? C.w3 : C.m0;
        // Major tick at band boundary (left side)
        rect(px0, y0, 4, 1, tickCol);
        // Minor half-band tick
        rect(px0, y0 + 3, 2, 1, tickCol);
      }

      // Dark metal conical weather cap on top of pole
      rect(27, 10, 14, 3, (x, y) => (x < 33 ? C.m2 : x > 37 ? C.m0 : C.m1));
      poly([[29, 10], [34, 7], [39, 10]], (x, y) => (x < 34 ? C.m2 : C.m0));
      // Little fluffy cap of freshly fallen snow perched neatly on top of the pole finial!
      ell(33.5, 8.2, 4.8, 2.1, (x, y) => (y < 7.8 ? C.s3 : C.s2));
      px(37, 9, C.s1);
    }, C.K, 1);

    // 4. Deep soft foreground snowdrift mound piled high around the pole's base!
    part(() => {
      for (let y = 44; y <= 59; y++) {
        for (let x = 11; x <= 57; x++) {
          const dx = (x - 34) / 23.0;
          const humpL = Math.exp(-((x - 24) ** 2) / 140) * 6.5;
          const humpC = Math.exp(-((x - 34) ** 2) / 90) * 8.2;
          const humpR = Math.exp(-((x - 45) ** 2) / 130) * 5.6;
          const topProfile = 54.0 - Math.max(humpL, humpC, humpR);
          const botProfile = 57.2 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 2.2;
          if (y < topProfile || y > botProfile) continue;
          const depth = (y - topProfile) / Math.max(1, botProfile - topProfile);
          // Cool curved ice-blue shadow around lower drift & right slope
          if (depth > 0.72 || (x > 42 && depth > 0.45)) px(x, y, C.s0);
          else if (depth > 0.36 || x > 38) px(x, y, C.s1);
          else if (depth < 0.16 && x < 41) px(x, y, C.s3);
          else px(x, y, C.s2);
        }
      }
      // Subtle curved snow rim shadow right where pole sinks into the drift!
      ell(34, 49.5, 6.2, 1.5, C.s0);
      // Tiny frost-tipped winter grass twigs peeking at far left & right snow edge
      px(14, 52, C.t1); px(13, 50, C.t0); px(15, 51, C.t1);
      px(53, 53, C.t1); px(54, 51, C.t0);
    }, C.K, 1);

    // 5. Gently fluttering falling snow particles decorating the marked pole!
    const flakes = [
      { x0: 15, ph: 0,  sw: 3.0, big: true  },
      { x0: 23, ph: 11, sw: 2.2, big: false },
      { x0: 44, ph: 6,  sw: 2.8, big: true  },
      { x0: 53, ph: 18, sw: 2.5, big: false },
      { x0: 19, ph: 26, sw: 2.0, big: false },
      { x0: 49, ph: 33, sw: 3.0, big: true  },
      { x0: 26, ph: 40, sw: 2.4, big: false },
      { x0: 38, ph: 22, sw: 1.8, big: false }
    ];
    for (const f of flakes) {
      const u = ((t + f.ph) % LOOP) / LOOP;
      const fx = f.x0 + Math.sin(u * Math.PI * 2 + f.ph) * f.sw;
      const fy = 8 + u * 44;
      if (fy > 7 && fy < 54) flake(fx, fy, f.big);
    }

    // Subtle crisp snow sparkle glint on snowdrift crest
    const sp = t % 24;
    if (sp < 6) {
      px(25, 49, C.s3);
      if (sp >= 1 && sp <= 4) {
        px(24, 49, C.s2); px(26, 49, C.s2);
        px(25, 48, C.s2); px(25, 50, C.s2);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return snow_depth_measure_pole_16bit;
},
function(){
const paper_fastener_brads_16bit = (() => {
  // 割りピンが詰まった小さな丸缶 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#221826",
    m0: "#3e475e", m1: "#6b7891", m2: "#a0aec4", m3: "#d2ddec", m4: "#f5f9ff",
    n0: "#243b5e", n1: "#3a5c8c", n2: "#608abf",
    g0: "#59350b", g1: "#965d14", g2: "#d19324", g3: "#f5c749", g4: "#fff2a3",
    c0: "#90b7cf", c1: "#c7e5f2", c2: "#effaff", w: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);
  const METAL = [C.m0, C.m1, C.m2, C.m3, C.m4];
  const GOLD = [C.g0, C.g1, C.g2, C.g3, C.g4];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - u * dx, ey = y - y0 - u * dy;
        const r = r0 + (r1 - r0) * u;
        if (ex * ex + ey * ey > r * r) continue;
        const side = (-(y1 - y0) * ex + (x1 - x0) * ey) / (Math.sqrt(L) * (r || 1));
        px(x, y, fn(x, y, u, side));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function smooth(x) {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }
  function spreadAt(t, shift) {
    const p = (t + shift) % LOOP;
    if (p < 8) return 0;
    if (p < 14) return smooth((p - 8) / 6);
    if (p < 28) return 1;
    if (p < 36) return 1 - smooth((p - 28) / 8);
    return 0;
  }

  function drawBrad(hx, hy, spread, len, scale) {
    // Split prongs (二股の脚) swinging wide left & right!
    const ang = 0.08 + spread * 0.92; // 0.08 rad closed -> ~57 deg wide open!
    const lx = hx - Math.sin(ang) * len;
    const ly = hy + Math.cos(ang) * len;
    const rx = hx + Math.sin(ang) * len;
    const ry = hy + Math.cos(ang) * len;

    part(() => {
      // Left prong leg
      cap(hx - 0.8 * scale, hy + 2.5 * scale, lx, ly, 1.55 * scale, 1.35 * scale, (x, y, u, s) => {
        if (s < -0.2) return GOLD[4];
        if (s > 0.3) return GOLD[0];
        return GOLD[2];
      });
      // Right prong leg
      cap(hx + 0.8 * scale, hy + 2.5 * scale, rx, ry, 1.55 * scale, 1.35 * scale, (x, y, u, s) => {
        if (s < -0.2) return GOLD[3];
        if (s > 0.35) return GOLD[0];
        return GOLD[1];
      });
    }, C.K, 1);

    // Shiny plump dome-shaped round brass head!
    part(() => {
      const hr = 4.5 * scale;
      ell(hx, hy, hr, hr * 0.88, (x, y) => {
        const u = (x - hx) / hr, v = (y - hy) / (hr * 0.88);
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = 0.18 + 0.82 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
        return GOLD[Math.max(0, Math.min(GOLD.length - 1, Math.floor(lit * GOLD.length)))];
      });
      px(hx - hr * 0.36, hy - hr * 0.35, C.w);
      px(hx - hr * 0.18, hy - hr * 0.38, GOLD[4]);
    }, C.K, 1);
  }

  function sparkle(x, y, r) {
    if (r < 1) return;
    const ri = Math.round(r);
    part(() => {
      for (let i = -ri; i <= ri; i++) {
        px(x + i, y, i === 0 ? C.w : C.g4);
        px(x, y + i, i === 0 ? C.w : C.g4);
      }
    }, C.K, 1);
  }

  function scene(t) {
    // 1. Round vintage tin can with clear plastic lid view showing packed brass brads!
    const tcx = 22.5, tcy = 23.0, trx = 14.8, try_ = 10.2;
    part(() => {
      // Lower cylindrical body side of the silver tin can
      for (let y = Math.round(tcy); y <= Math.round(tcy + 13); y++) {
        const botFactor = (y - tcy) / 13;
        for (let x = Math.round(tcx - trx); x <= Math.round(tcx + trx); x++) {
          const u = (x - tcx) / trx;
          if (Math.abs(u) > 1) continue;
          const localBot = tcy + 12.0 + Math.sqrt(Math.max(0, 1 - u * u)) * try_ * 0.72;
          if (y > localBot) continue;
          // Decorative navy-blue horizontal label band wrapped around tin body
          const inBand = y >= tcy + 6 && y <= tcy + 13 && y < localBot - 2.0;
          if (inBand) {
            if (u < -0.45) px(x, y, C.n2);
            else if (u < 0.25) px(x, y, C.n1);
            else px(x, y, C.n0);
          } else {
            // Cylindrical brushed silver tin shading
            const lit = 0.60 - Math.abs(u + 0.35) * 0.45 + (botFactor > 0.85 ? -0.18 : 0);
            px(x, y, METAL[Math.max(0, Math.min(METAL.length - 1, Math.floor(lit * METAL.length)))]);
          }
        }
      }
      // Rolled silver rim of lid overhanging the tin wall
      ell(tcx, tcy + 1.6, trx + 0.6, try_ + 0.5, (x, y) => {
        const u = (x - tcx) / (trx + 0.6);
        return u < -0.3 ? METAL[3] : u > 0.4 ? METAL[0] : METAL[1];
      });
      // Top bevel face of silver lid
      ell(tcx, tcy - 0.5, trx + 0.4, try_ + 0.2, (x, y) => {
        const u = (x - tcx) / (trx + 0.4), v = (y - (tcy - 0.5)) / (try_ + 0.2);
        const lit = 0.65 + (-0.4 * u - 0.5 * v) * 0.35;
        return METAL[Math.max(1, Math.min(METAL.length - 1, Math.floor(lit * METAL.length)))];
      });
      // Inner recessed circular clear lid frame
      ell(tcx, tcy - 0.6, trx - 3.3, try_ - 2.3, C.m0);
      ell(tcx, tcy - 0.3, trx - 3.8, try_ - 2.7, C.c0);
      // Dozens of gleaming tiny packed golden brass brads peeking through clear lid!
      const packed = [
        [-6, -3], [-1, -4], [4, -3], [7, -1],
        [-8, 1], [-3, 0], [1, -1], [5, 2],
        [-5, 4], [0, 3], [4, 4], [-2, 1]
      ];
      for (const [bx, by] of packed) {
        ell(tcx + bx, tcy - 0.2 + by, 2.2, 1.7, (x, y) => {
          const d = Math.hypot((x - (tcx + bx)) / 2.2, (y - (tcy - 0.2 + by)) / 1.7);
          if (d > 0.78) return GOLD[0];
          return y < tcy - 0.2 + by ? GOLD[3] : GOLD[1];
        });
        px(tcx + bx - 0.6, tcy - 0.8 + by, GOLD[4]);
      }
      // Diagonal translucent-style crisp white glass glare streaks over the lid view!
      line(tcx - 6, tcy - 4, tcx + 1, tcy + 5, C.w);
      line(tcx - 5, tcy - 4, tcx + 2, tcy + 5, C.c2);
      line(tcx + 3, tcy - 4, tcx + 7, tcy + 1, C.c2);
    }, C.K, 1);

    // 2. Two prominent golden brass paper fastener brads spaced cleanly so open prongs never collide!
    const sp1 = spreadAt(t, 0);
    const sp2 = spreadAt(t, 16);
    drawBrad(34, 43, sp1, 13.0, 0.94);
    drawBrad(52, 26, sp2, 12.5, 0.90);

    // 3. Tiny metallic glints when prongs pop wide open!
    if (sp1 > 0.85 && (t % 24) >= 14 && (t % 24) <= 22) {
      sparkle(30, 39, (t % 24) === 18 ? 3 : 2);
    }
    const gl = (t - 28 + LOOP) % LOOP;
    if (gl < 8) sparkle(18, 18, [0, 1, 2, 2, 1, 0, 0, 0][gl]);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_fastener_brads_16bit;
},
function(){
const wooden_jar_opener_wrench_16bit = (() => {
  // 固い瓶蓋を開ける木製オープナー 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#241624",
    w0: "#4f2915", w1: "#7d4523", w2: "#b06a37", w3: "#de9a5b", w4: "#f5ca8e", w5: "#ffeaba",
    m0: "#374154", m1: "#68768f", m2: "#a0aec4", m3: "#d7e1f0", m4: "#ffffff",
    b0: "#633e10", b1: "#b5791e", b2: "#f0c248",
    arc0: "#c99660", arc1: "#fff0cf"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);
  const WOOD = [C.w0, C.w1, C.w2, C.w3, C.w4, C.w5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    main[y * N + x] = c;
  }

  function sampleOpener(lx, ly) {
    // Defined in clean unrotated local coords:
    // Pivot (0,0) = inside the V-groove notch;
    // Handle extends toward -lx (left), V-groove opens toward +lx (right)!
    // Wooden head block: lx in [-6..+19], ly in [-13..+13] (tapered rounded triangle/paddle)
    // Handle extends left: lx in [-31..-5], ly in [-4.8..+4.8] with rounded pommel at (-28, 0)

    // 1. Check rounded hanging eyelet hole near handle end
    const dHole = Math.hypot(lx + 27.5, ly);
    if (dHole < 1.9) return 0; // transparent eyelet!
    if (dHole < 2.8) return C.w0;

    // 2. Check V-groove cutout opening toward +lx (right!)
    // Notch apex at lx = -1.5, ly = 0; opens outward to ly = +-10.0 at lx = +19
    const vHalf = (lx + 1.5) * 0.49;
    const inV = lx > -1.5 && Math.abs(ly) < vHalf;
    if (inV) return 0;

    // 3. Determine wooden silhouette: rounded triangular head + smooth ergonomic handle
    let inHead = false;
    if (lx >= -8 && lx <= 18.5) {
      // Head widens from 6.5 at lx=-8 up to 14.5 at lx=+14 then rounds smoothly at jaw tips
      const u = (lx + 8) / 26.5;
      const halfH = 6.2 + Math.pow(u, 0.72) * 9.5;
      // Round off outer corners cleanly
      const tipRound = lx > 15.5 ? (lx - 15.5) * 1.4 : 0;
      if (Math.abs(ly) <= halfH - tipRound) inHead = true;
    }
    let inHandle = false;
    if (lx >= -32 && lx <= -4) {
      // Slight gentle waist & flared rounded pommel at end
      const waist = lx < -23 ? 5.6 - ((Math.abs(lx + 27.5)) ** 2) * 0.14 : 4.2 + Math.max(0, (lx + 14) * 0.18);
      if (lx < -27.5) {
        if (Math.hypot(lx + 27.5, ly) <= 5.5) inHandle = true;
      } else if (Math.abs(ly) <= waist) {
        inHandle = true;
      }
    }
    if (!inHead && !inHandle) return 0;

    // 4. Embedded serrated stainless-steel toothed blade lining the UPPER inner wall of the V-groove!
    if (lx > -1.2 && lx < 17.5 && ly <= 0) {
      const wallY = -vHalf;
      const distFromWall = wallY - ly; // >= 0 inside wood
      // Crisp serrated metallic saw teeth protruding into the V-groove wall!
      const tooth = ((lx * 0.95) % 2.6 < 1.3) ? 1.15 : -0.35;
      if (distFromWall < 3.4 + tooth) {
        if (distFromWall < 1.3) return ((Math.floor(lx) % 2) === 0) ? C.m4 : C.m3;
        if (distFromWall < 2.3) return C.m2;
        return C.m0;
      }
    }
    // Lower inner V-groove metallic strip (non-toothed smooth counter-jaw steel!)
    if (lx > -0.5 && lx < 17.0 && ly > 0) {
      const wallY = vHalf;
      const distFromWall = ly - wallY;
      if (distFromWall < 1.7) {
        return distFromWall < 0.9 ? C.m3 : C.m0;
      }
    }

    // 5. Tiny brass mounting rivets holding the embedded steel blades!
    if (Math.hypot(lx - 4.5, ly + 6.8) < 1.45 || Math.hypot(lx - 11.8, ly + 10.2) < 1.45) {
      return ly < -6 ? C.b2 : C.b0;
    }
    if (Math.hypot(lx - 6.0, ly - 6.6) < 1.35 || Math.hypot(lx - 12.2, ly - 9.8) < 1.35) {
      return C.b1;
    }

    // 6. Warm oiled woodgrain shading with crisp chamfered top-left light!
    const grain = Math.sin(ly * 1.45 + Math.sin(lx * 0.22) * 0.9) > 0.58 ? -0.8 : 0;
    // Chamfer shadow along bottom edge + bright highlight along upper edge
    let lit = 3.2 - ly * 0.16 + (lx > 0 ? 0.25 : 0) + grain;
    if (inHandle && ly < -2.6) lit += 0.9;
    if (inHandle && ly > 2.6) lit -= 1.2;
    if (inHead && ly < -8.0 && lx < 13) lit += 1.0;
    if (inHead && ly > 8.0) lit -= 1.1;
    if (lx > 15.8) lit -= 0.7;

    return WOOD[Math.max(0, Math.min(WOOD.length - 1, Math.floor(lit)))];
  }

  function scene(t) {
    temp.fill(0);
    mask.fill(0);
    const ph = t * Math.PI * 2 / LOOP;
    // Base -40 deg diagonal orientation + rocking torque tilt (+/- 10 deg) twisting back and forth!
    const baseAng = -0.68;
    const tilt = Math.sin(ph) * 0.17;
    const ang = baseAng + tilt;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Anchor pivot near center-right (cx=38, cy=31) so V-groove rotates naturally like turning a jar lid!
    const cx = 37.5, cy = 31.0;

    // Inverse-map every pixel for crisp integer gapless rotation
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const c = sampleOpener(lx, ly);
        if (c) {
          temp[y * N + x] = c;
          mask[y * N + x] = 1;
        }
      }
    }

    // Crisp outer dark ink contour around rotated opener (including crisp inner V-groove & eyelet!)
    for (let y = 4; y <= N - 5; y++) {
      for (let x = 4; x <= N - 5; x++) {
        const i = y * N + x;
        if (mask[i]) {
          main[i] = temp[i];
          continue;
        }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          main[i] = C.K;
        }
      }
    }

    // Subtle crisp torque twist motion arc ticks pulsing at peak turning effort!
    const effort = Math.abs(Math.cos(ph)); // flashes smoothly as wrench pivots strongly
    const dir = Math.cos(ph) >= 0 ? 1 : -1;
    if (effort > 0.35) {
      // Curved arc ticks outside upper-left head and bottom-right pommel swing
      const arcs = [
        { acx: 38, acy: 30, r: 22.5, a0: -2.05, a1: -1.55 },
        { acx: 38, acy: 30, r: 28.0, a0: 2.35,  a1: 2.75 }
      ];
      for (const a of arcs) {
        for (let i = 0; i < 6; i++) {
          const th = a.a0 + (a.a1 - a.a0) * (i / 5);
          const tx = a.acx + Math.cos(th) * a.r;
          const ty = a.acy + Math.sin(th) * a.r;
          if (tx > 5 && tx < N - 6 && ty > 5 && ty < N - 6) {
            const lead = (dir > 0 ? i >= 3 : i <= 2);
            px(tx, ty, lead ? C.arc1 : C.arc0);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_jar_opener_wrench_16bit;
},
function(){
const offline_cache_cloud_ui_16bit = (() => {
  // オフライン保存の雲チェックUI 12fps・48コマ
  const N = 68;
  const LOOP = 48;
  const PAL = {
    K: "#193354",
    c0: "#4792cf", c1: "#6fb9e8", c2: "#9ed7f7", c3: "#cceeff", c4: "#f2fbff",
    w: "#ffffff",
    G: "#0e2b22",
    g0: "#10452d", g1: "#1a6e43", g2: "#2a9659", g3: "#48bd74", g4: "#84e39e",
    m: "#d9ffe5"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function toCol(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = toCol(PAL[k]);
  const CLOUD = [C.c0, C.c1, C.c2, C.c3, C.c4];
  const GREEN = [C.g0, C.g1, C.g2, C.g3, C.g4];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = C.K, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(x, y, r) {
    if (r < 1) return;
    const ri = Math.round(r);
    part(() => {
      for (let i = -ri; i <= ri; i++) {
        px(x + i, y, i === 0 ? C.w : C.c4);
        px(x, y + i, i === 0 ? C.w : C.c4);
      }
    }, C.K, 1);
  }

  function scene(t) {
    mask.fill(0);
    // Smooth subtle floating hover (tiny gentle 1px lift)
    const bob = Math.round(Math.sin(t * Math.PI * 2 / LOOP) * 0.7);
    const cyOff = bob;

    // 1. Plump rounded sky-blue cloud mask (4 harmonious overlapping puffs + flat base shelf)
    const puffs = [
      { cx: 18, cy: 36 + cyOff, r: 9.8 },
      { cx: 29, cy: 25 + cyOff, r: 12.6 },
      { cx: 43, cy: 29 + cyOff, r: 10.6 },
      { cx: 50, cy: 36 + cyOff, r: 9.2 }
    ];
    for (let y = 8; y <= 50; y++) {
      for (let x = 6; x <= 61; x++) {
        let inside = false;
        for (const p of puffs) {
          if ((x - p.cx) ** 2 + (y - p.cy) ** 2 <= p.r * p.r) { inside = true; break; }
        }
        // Flat plump cloud base shelf connecting outer bottom lobes
        if (!inside && x >= 17 && x <= 51 && y >= 33 + cyOff && y <= 45 + cyOff) inside = true;
        if (inside) mask[y * N + x] = 1;
      }
    }

    // Traveling soft white rim sheen sweeping continuously along the cloud's outer edge!
    const sweepU = t / LOOP;
    const sweepCenter = 7 + sweepU * 54; // x sweeps smoothly from left edge (7) -> right edge (61)
    const sweepActive = true;

    // Render crisp cloud outline + multi-stop soft blue shading + traveling rim gloss!
    for (let y = 7; y <= 51; y++) {
      for (let x = 5; x <= 62; x++) {
        const i = y * N + x;
        if (!mask[i]) {
          // 4-neighbor outer crisp dark-blue outline (1px)
          if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
            main[i] = C.K;
          }
          continue;
        }
        // Distance inside rim check (up to 3px)
        const rim1 = !mask[i - 1] || !mask[i + 1] || !mask[i - N] || !mask[i + N];
        const rim2 = !mask[i - 2] || !mask[i + 2] || !mask[i - N * 2] || !mask[i + N * 2];
        const rim3 = !mask[i - 3] || !mask[i + 3] || !mask[i - N * 3] || !mask[i + N * 3];

        // Vertical plump dome shading (cool sky-blue shelf shadow underneath, bright sky-blue crown!)
        const vy = (y - (13 + cyOff)) / 32;
        let tone = 3.2 - vy * 2.3;
        if (!mask[i + N] || !mask[i + N * 2] || !mask[i + N * 3]) tone = 0.2;
        else if (y > 41 + cyOff) tone -= 0.8;
        if (rim1 && y < 38 + cyOff) tone = 4.0;
        else if (rim2 && y < 30 + cyOff) tone = 3.6;

        let col = CLOUD[Math.max(0, Math.min(CLOUD.length - 1, Math.floor(tone)))];

        // Soft glossy white sheen smoothly gliding along the upper cloud contour edge!
        if (sweepActive && (rim1 || rim2 || rim3) && y < 40 + cyOff) {
          const dist = Math.abs(x - sweepCenter);
          if (dist < 4.0) col = C.w;
          else if (dist < 7.5 && (rim1 || rim2)) col = C.c4;
        }

        // Fixed gentle subtle top-left puff highlight
        if (!sweepActive && rim2 && x >= 22 && x <= 29 && y <= 17 + cyOff) col = C.w;
        main[i] = col;
      }
    }

    // Crisp subtle curved interior puff highlight arc for plump 16-bit depth
    for (let i = 0; i < 6; i++) {
      const a = -2.45 + i * 0.22;
      px(29 + Math.cos(a) * 9.0, 25 + cyOff + Math.sin(a) * 9.0, C.c4);
    }
    for (let i = 0; i < 4; i++) {
      const a = -2.2 + i * 0.24;
      px(18 + Math.cos(a) * 6.5, 36 + cyOff + Math.sin(a) * 6.5, C.c4);
    }

    // 2. Deep emerald-green circular checkmark badge nestled at bottom-right!
    const bx = 48, by = 45 + cyOff, br = 11.2;
    part(() => {
      // Dark emerald ring + rich radial-lit green disc
      ell(bx, by, br, br, (x, y) => {
        const u = (x - bx) / br, v = (y - by) / br;
        const d2 = u * u + v * v;
        if (d2 > 0.80) return v < 0 ? GREEN[2] : GREEN[0];
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const lit = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
        return GREEN[Math.max(0, Math.min(GREEN.length - 1, Math.floor(lit * GREEN.length)))];
      });
      // Soft upper-left curved rim highlight on green badge
      for (let i = 0; i < 5; i++) {
        const a = -2.35 + i * 0.22;
        px(bx + Math.cos(a) * 8.6, by + Math.sin(a) * 8.6, GREEN[4]);
      }
      // Bold crisp white checkmark (✓) centered cleanly inside green circle!
      // Soft dark forest shadow underneath checkmark so it pops effortlessly
      line(bx - 4.8, by + 1.0, bx - 1.2, by + 4.7, C.g0, 3.0);
      line(bx - 1.2, by + 4.7, bx + 5.2, by - 2.6, C.g0, 3.0);
      // Crisp pure white foreground checkmark
      line(bx - 5.0, by - 0.2, bx - 1.3, by + 3.6, C.w, 2.7);
      line(bx - 1.3, by + 3.6, bx + 5.0, by - 3.6, C.w, 2.7);
      px(bx - 1.3, by + 4.5, C.m);
      px(bx + 5.2, by - 2.7, C.m);
    }, C.G, 1);

    // 3. Tiny crisp synchronized twinkle star riding the end of the cloud rim sheen!
    const sp = (t - 18 + LOOP) % LOOP;
    if (sp < 8) sparkle(29, 13 + cyOff, [0, 1, 2, 3, 2, 1, 0, 0][sp]);
    const sp2 = (t - 34 + LOOP) % LOOP;
    if (sp2 < 7) sparkle(55, 39 + cyOff, [0, 1, 2, 2, 1, 0, 0][sp2]);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return offline_cache_cloud_ui_16bit;
}
]);
