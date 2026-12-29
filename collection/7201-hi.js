window.pixelBatch("7201-hi",[
function(){
const puppet_shadow_performer_hi = (() => {
  // 影絵棒を操る黒衣の影絵師　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeMap = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.55) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated high-resolution material ramps (7-9 tones per material)
  const ROBE = R("#110f1c", "#1a172b", "#242038", "#302a49", "#3f375e", "#504775", "#655b8d", "#8075ab");
  const ROBE_EDGE_D = rgb("#0d0b16");
  const ROBE_EDGE_L = rgb("#47406a");
  const SKIN = R("#8e4e44", "#b06a5a", "#cc8570", "#e3a288", "#f2bc9e", "#fbd3ba", "#ffe8d6");
  const SKIN_EDGE_D = rgb("#562826");
  const SKIN_EDGE_L = rgb("#9d5d4e");
  const OBI = R("#380c17", "#5c1422", "#821f2d", "#aa2d37", "#ce4143", "#e85d53", "#f7836c", "#ffc89e");
  const OBI_GOLD = R("#7a4a16", "#b87a24", "#e6b446", "#ffe48c");
  const BAMBOO = R("#3b2610", "#583a18", "#795220", "#9e6e2b", "#c38f3a", "#e2b254", "#f5d47d", "#fff0b6");
  const BAMBOO_EDGE_D = rgb("#2b1908");
  const BAMBOO_EDGE_L = rgb("#7e5825");
  const BIRD_FAR = R("#3a0b16", "#58111e", "#781826", "#9a242c", "#be3632", "#dc4f3b", "#f2734a");
  const BIRD_NEAR = R("#4d0d1a", "#721422", "#981f2a", "#be2d30", "#dc4035", "#f25b3e", "#ff824d", "#ffae68", "#ffdf96", "#fff6cc");
  const BIRD_EDGE_D = rgb("#300712");
  const BIRD_EDGE_L = rgb("#882824");
  const GLOW_W = rgb("#fff9e8");
  const GLOW_Y = rgb("#ffe384");
  const GLOW_A = rgb("#ffb65c");

  // Precompute subtle silk/cotton weave pattern
  const weaveBuf = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const warp = ((x + y) & 3) === 0 ? 0.035 : ((x - y) & 3) === 0 ? -0.025 : 0;
      const grain = (hash2(x, y) - 0.5) * 0.04;
      const fold = (sNoise(x * 0.09, y * 0.09) - 0.5) * 0.06;
      weaveBuf[y * N + x] = warp + grain + fold;
    }
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(8, Math.floor(lo)); hi = Math.min(N - 9, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(8, Math.ceil(xs[i]));
        const x1 = Math.min(N - 9, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rr = Math.max(rx, ry) + 1;
    const x0 = Math.max(8, Math.floor(cx - rr)), x1 = Math.min(N - 9, Math.ceil(cx + rr));
    const y0 = Math.max(8, Math.floor(cy - rr)), y1 = Math.min(N - 9, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      const rr = typeof r === "function" ? r(t) : r;
      if (rr <= 0.6) {
        const c = typeof fn === "function" ? fn(Math.round(mx), Math.round(my), t, 0) : fn;
        px(mx, my, c);
      } else {
        const ir = Math.ceil(rr);
        for (let k = -ir; k <= ir; k++) {
          const u = k / rr;
          if (Math.abs(u) > 1.05) continue;
          const xx = mx + nx * k, yy = my + ny * k;
          const c = typeof fn === "function" ? fn(xx, yy, t, u) : fn;
          if (c) px(xx, yy, c);
        }
      }
    }
  }

  // Layer helper with selective directional outline (softer top-left, firmer bottom-right)
  function part(draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) {
          main[i] = temp[i];
          edgeMap[i] = 0;
          continue;
        }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          // Lit side (pixel is above or left of shape): softer outline
          const lit = (nD || nR) && !nU && !nL;
          main[i] = lit ? edgeLight : edgeDark;
          edgeMap[i] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Bamboo stick with realistic nodes and cylindrical shading
  function drawBamboo(x0, y0, x1, y1, nodes) {
    part(() => {
      seg(x0, y0, x1, y1, 2.0, (x, y, t, u) => {
        const nodeDist = Math.min(...nodes.map(n => Math.abs(t - n)));
        let lum = 0.58 - u * 0.34 + t * 0.14 + (hash2(Math.round(x), Math.round(y)) - 0.5) * 0.05;
        if (nodeDist < 0.022) lum = 0.22;
        else if (nodeDist < 0.044) lum += 0.22;
        if (u > -0.45 && u < -0.15) lum += 0.16;
        return pick(BAMBOO, lum, Math.round(x), Math.round(y), 0.45);
      });
      // Lash binding cord at tip attaching to puppet
      oval(x1, y1, 2.6, 2.2, (x, y, u, v) => pick(OBI, 0.52 - v * 0.35 - u * 0.2, x, y, 0.3));
      px(x1 - 1, y1 - 1, BAMBOO[7]);
    }, BAMBOO_EDGE_D, BAMBOO_EDGE_L);
  }

  // Delicate translucent parchment texture for the shadow puppet bird
  function puppetShade(ramp, l, x, y, cx, cy, shineX) {
    const tex = (sNoise(x * 0.16, y * 0.16) - 0.5) * 0.10 + (hash2(x, y) - 0.5) * 0.04;
    const sweep = Math.exp(-Math.pow((x - shineX + (y - cy) * 0.55) / 7.5, 2)) * 0.30;
    return pick(ramp, l + tex + sweep, x, y, 0.5);
  }

  function drawBird(cx, cy, flapL, flapR, tailWave, shineT) {
    const shineX = cx - 42 + shineT * 92;

    // Far tail streamers (twin sinuous phoenix ribbons with scalloped edge)
    part(() => {
      const t1 = [
        [cx - 12, cy + 2],
        [cx - 28, cy + 2 + tailWave * 0.5],
        [cx - 42, cy + 8 + tailWave * 0.9],
        [cx - 47, cy + 14 + tailWave],
        [cx - 34, cy + 13 + tailWave * 0.7],
        [cx - 20, cy + 8 + tailWave * 0.3],
        [cx - 10, cy + 7]
      ];
      poly(t1, (x, y) => {
        const d = (cx - x) / 40;
        return puppetShade(BIRD_FAR, 0.42 + d * 0.35 + (cy + 14 - y) * 0.015, x, y, cx, cy, shineX);
      });
      // Delicate golden vein along tail
      seg(cx - 13, cy + 5, cx - 41, cy + 11 + tailWave * 0.85, 0.5, (x, y, t) => t > 0.6 ? BIRD_NEAR[8] : BIRD_NEAR[7]);

      const t2 = [
        [cx - 11, cy + 6],
        [cx - 27, cy + 12 + tailWave * 0.65],
        [cx - 39, cy + 21 + tailWave * 1.1],
        [cx - 30, cy + 22 + tailWave * 0.9],
        [cx - 19, cy + 14 + tailWave * 0.5],
        [cx - 9, cy + 10]
      ];
      poly(t2, (x, y) => {
        const d = (cx - x) / 36;
        return puppetShade(BIRD_FAR, 0.30 + d * 0.28 + (cy + 22 - y) * 0.012, x, y, cx, cy, shineX);
      });
      seg(cx - 12, cy + 9, cx - 33, cy + 19 + tailWave * 0.95, 0.5, BIRD_NEAR[6]);
      // Cutout filigree eye on upper tail plume
      oval(cx - 30, cy + 8 + tailWave * 0.6, 2.2, 1.3, GLOW_A, 0.3);
      px(cx - 30, cy + 8 + tailWave * 0.6, GLOW_W);
    }, BIRD_EDGE_D, BIRD_EDGE_L);

    // Far wing rising gracefully behind neck
    part(() => {
      const tipY = cy - 18 + flapL * 0.92;
      const midY = cy - 9 + flapL * 0.55;
      poly([
        [cx + 1, cy - 2],
        [cx - 7, midY - 4],
        [cx - 13, tipY - 2],
        [cx - 24, tipY + 4],
        [cx - 16, tipY + 7],
        [cx - 21, midY + 5],
        [cx - 10, cy + 4]
      ], (x, y) => {
        const l = 0.40 + (cy + 6 - y) / 30 * 0.45;
        return puppetShade(BIRD_FAR, l, x, y, cx, cy, shineX);
      });
      // Feather ribs
      seg(cx - 2, cy - 1, cx - 18, tipY + 3, 0.5, BIRD_NEAR[7]);
      seg(cx - 4, cy + 1, cx - 16, midY + 4, 0.5, BIRD_NEAR[6]);
    }, BIRD_EDGE_D, BIRD_EDGE_L);

    // Main bird body, arched neck, head crest, sharp beak & openwork carvings
    part(() => {
      // Plump silhouette body
      oval(cx - 2, cy + 4, 15.5, 8.6, (x, y, u, v) => {
        const backGlow = (1 - Math.hypot(u * 0.85, v * 0.85)) * 0.32;
        return puppetShade(BIRD_NEAR, 0.42 + backGlow - v * 0.24 - u * 0.08, x, y, cx, cy, shineX);
      }, -0.14);
      // Graceful curved neck
      poly([
        [cx + 8, cy],
        [cx + 16, cy - 7],
        [cx + 26, cy - 10],
        [cx + 30, cy - 5],
        [cx + 21, cy + 2],
        [cx + 11, cy + 8]
      ], (x, y) => {
        const l = 0.56 + (cy + 6 - y) * 0.025;
        return puppetShade(BIRD_NEAR, l, x, y, cx, cy, shineX);
      });
      // Sculpted head & crest plumes
      oval(cx + 28, cy - 8, 7.6, 6.2, (x, y, u, v) => {
        return puppetShade(BIRD_NEAR, 0.62 - v * 0.28 - u * 0.14, x, y, cx, cy, shineX);
      }, 0.1);
      // Flowing twin crest feathers
      poly([[cx + 23, cy - 12], [cx + 14, cy - 19], [cx + 19, cy - 12], [cx + 12, cy - 15], [cx + 20, cy - 9]],
        (x, y) => puppetShade(BIRD_NEAR, 0.68 + (cy - 10 - y) * 0.02, x, y, cx, cy, shineX));
      // Sharp luminous beak
      poly([[cx + 34, cy - 9], [cx + 46, cy - 6], [cx + 34, cy - 3]],
        (x, y) => pick(BIRD_NEAR, 0.68 + (x - cx - 34) / 14 * 0.28 - (y - cy + 9) * 0.04, x, y, 0.25));
      // Chest rim light
      seg(cx + 8, cy + 7, cx + 18, cy + 2, 0.7, BIRD_NEAR[8]);

      // Intricate traditional shadow-puppet openwork cutouts (golden lantern light showing through)
      oval(cx + 28, cy - 8, 2.3, 2.0, (x, y, u, v) => Math.hypot(u, v) < 0.55 ? GLOW_W : GLOW_Y);
      // Teardrop chest scroll cutout
      oval(cx + 3, cy + 5, 3.6, 2.0, GLOW_A, -0.35);
      oval(cx + 3, cy + 5, 2.3, 1.1, GLOW_W, -0.35);
      oval(cx - 5, cy + 3, 2.6, 1.5, GLOW_Y, 0.2);
      px(cx - 5, cy + 3, GLOW_W);
      px(cx - 10, cy + 5, GLOW_Y);
      px(cx + 16, cy - 2, GLOW_Y);
      px(cx + 20, cy - 4, GLOW_Y);
      // Rivet pivot pin where bamboo stick joins bird body
      oval(cx + 2, cy + 1, 2.1, 2.1, (x, y, u, v) => Math.hypot(u, v) < 0.45 ? GLOW_W : BAMBOO[5]);
    }, BIRD_EDGE_D, BIRD_EDGE_L);

    // Near dramatic 3-tiered scalloped wing
    part(() => {
      const tipY = cy - 17 + flapR;
      const midY = cy - 8 + flapR * 0.58;
      const loY = cy + 3 + flapR * 0.28;
      poly([
        [cx + 6, cy - 1],
        [cx - 3, midY - 4],
        [cx - 18, tipY - 3],
        [cx - 34, tipY + 1],
        [cx - 26, tipY + 6],
        [cx - 37, tipY + 10],
        [cx - 24, midY + 4],
        [cx - 29, loY + 4],
        [cx - 14, loY + 5],
        [cx - 2, cy + 5],
        [cx + 8, cy + 3]
      ], (x, y) => {
        const lift = clamp((cy + 6 - y) / 28, 0, 1);
        const span = clamp((cx + 6 - x) / 42, 0, 1);
        const featherRib = Math.sin((y - cy + (x - cx) * 0.35) * 0.95) * 0.09;
        return puppetShade(BIRD_NEAR, 0.30 + lift * 0.42 + span * 0.16 + featherRib, x, y, cx, cy, shineX);
      });
      // Luminous carved leading edge & scalloped feather vanes
      seg(cx + 5, cy - 1, cx - 30, tipY + 1, 0.8, (x, y, t) => t > 0.5 ? GLOW_W : BIRD_NEAR[8]);
      seg(cx + 2, cy + 1, cx - 32, tipY + 9, 0.5, BIRD_NEAR[8]);
      seg(cx, cy + 3, cx - 25, loY + 3, 0.5, BIRD_NEAR[7]);
      // Wing shadow-cutout feathers
      for (let i = 0; i < 3; i++) {
        const fx = cx - 9 - i * 7;
        const fy = cy - 4 + flapR * (0.28 + i * 0.16) + i * 2;
        oval(fx, fy, 2.2 - i * 0.3, 1.0, GLOW_Y, -0.32);
      }
      // Joint pivot pin
      oval(cx - 2, cy + 1, 1.8, 1.8, GLOW_W);
    }, BIRD_EDGE_D, BIRD_EDGE_L);
  }

  function sparkle(x, y, r, core, halo) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) >= r - 1 ? halo : core;
      if (x + k >= 8 && x + k <= N - 9) main[y * N + (x + k)] = c;
      if (y + k >= 8 && y + k <= N - 9) main[(y + k) * N + x] = c;
    }
    if (r >= 4) {
      for (const [dx, dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]) main[(y + dy) * N + (x + dx)] = core;
    }
  }

  function render(f) {
    const ph = f / PERIOD * Math.PI * 2;
    const bodyBob = Math.round(Math.sin(ph * 2) * 1.6);
    const armL = Math.round(Math.sin(ph * 2) * 5.2);
    const armR = Math.round(-Math.sin(ph * 2) * 5.2);
    const birdX = 81 + Math.round(Math.sin(ph) * 2.5);
    const birdY = 42 + Math.round(Math.sin(ph * 2 - 0.5) * 3.0);
    const flapL = Math.sin(ph * 2) * 9.0;
    const flapR = -Math.sin(ph * 2 - 0.35) * 10.2;
    const tailWave = Math.sin(ph * 2 - 1.0) * 4.5;
    const shineT = f / PERIOD;

    const cx = 82;
    const footY = 144;
    const handLX = 45, handLY = 98 + bodyBob + armL;
    const handRX = 119, handRY = 96 + bodyBob + armR;
    const stickLX = birdX - 24, stickLY = birdY - 3 + flapL * 0.62;
    const stickRX = birdX + 3, stickRY = birdY + 3 + flapR * 0.14;

    // 1. Two slender bamboo control rods
    drawBamboo(handLX, handLY, stickLX, stickLY, [0.28, 0.56, 0.80]);
    drawBamboo(handRX, handRY, stickRX, stickRY, [0.26, 0.54, 0.78]);

    // 2. Backlit red shadow-puppet bird soaring overhead
    drawBird(birdX, birdY, flapL, flapR, tailWave, shineT);

    // 3. Performer tabi shoes & pleated hakama trousers
    part(() => {
      // Tabi/sandals grounded at bottom
      oval(cx - 15, footY, 9.8, 4.4, (x, y, u, v) => {
        const l = 0.25 - v * 0.25 - u * 0.12 + weaveBuf[y * N + x];
        return pick(ROBE, l, x, y, 0.45);
      });
      oval(cx + 15, footY, 9.8, 4.4, (x, y, u, v) => {
        const l = 0.22 - v * 0.25 - u * 0.14 + weaveBuf[y * N + x];
        return pick(ROBE, l, x, y, 0.45);
      });
      // Toe highlights
      seg(cx - 21, footY - 2, cx - 12, footY - 3, 0.6, ROBE[5]);
      seg(cx + 10, footY - 2, cx + 19, footY - 3, 0.6, ROBE[4]);
      // Wide flowing hakama with 5 sculpted pleats & ambient occlusion valleys
      const hTop = 112 + bodyBob;
      poly([
        [cx - 20, hTop],
        [cx + 20, hTop],
        [cx + 27 + Math.sin(ph) * 1.2, 141],
        [cx + 5, 142],
        [cx, 132],
        [cx - 5, 142],
        [cx - 27 + Math.sin(ph) * 1.2, 141]
      ], (x, y) => {
        const t = (y - hTop) / (142 - hTop);
        const u = (x - cx) / (20 + t * 7);
        // Sculpted crisp box pleats fanning downward
        const pleatPos = u * 2.55;
        const distP = Math.abs(pleatPos - Math.round(pleatPos));
        const pleatShade = distP < 0.16 ? -0.26 : distP < 0.34 ? 0.12 : 0.0;
        const lum = 0.42 - u * 0.18 - t * 0.18 + pleatShade + weaveBuf[y * N + x];
        return pick(ROBE, lum, x, y, 0.55);
      });
      // Bottom stitched hem
      seg(cx - 25, 139, cx - 6, 140, 0.5, ROBE[1]);
      seg(cx + 6, 140, cx + 25, 139, 0.5, ROBE[1]);
    }, ROBE_EDGE_D, ROBE_EDGE_L);

    // 4. Torso kimono jacket & woven crimson-gold obi sash
    part(() => {
      const topY = 92 + bodyBob;
      const botY = 116 + bodyBob;
      poly([
        [cx - 20, topY],
        [cx + 20, topY],
        [cx + 22, botY],
        [cx - 22, botY]
      ], (x, y) => {
        const u = (x - cx) / 22;
        const v = (y - topY) / (botY - topY);
        const lum = 0.46 - u * 0.24 - v * 0.16 + weaveBuf[y * N + x] * 1.2;
        return pick(ROBE, lum, x, y, 0.55);
      });
      // Crisscrossing dark silk lapels catching soft key light
      seg(cx - 10, topY, cx + 4, topY + 13, 2.2, (x, y, t, u) => pick(ROBE, 0.62 - u * 0.28 + weaveBuf[Math.round(y) * N + Math.round(x)], Math.round(x), Math.round(y), 0.3));
      seg(cx + 10, topY, cx - 1, topY + 11, 2.0, (x, y, t, u) => pick(ROBE, 0.46 - u * 0.24, Math.round(x), Math.round(y), 0.3));
      // Crimson obi sash with woven gold diamond motif
      const obiTop = 107 + bodyBob, obiBot = 114 + bodyBob;
      for (let y = obiTop; y <= obiBot; y++) {
        for (let x = cx - 21; x <= cx + 21; x++) {
          const u = (x - cx) / 21;
          const v = (y - obiTop) / (obiBot - obiTop);
          const dia = (Math.abs((x - cx) % 8 - 4) + Math.abs(y - (obiTop + 3.5)));
          if (dia === 3 && Math.abs(y - (obiTop + 3.5)) <= 2.5) {
            px(x, y, pick(OBI_GOLD, 0.68 - u * 0.22 - v * 0.18, x, y, 0.3));
          } else {
            const weave = ((x + y) & 1) === 0 ? 0.04 : -0.03;
            px(x, y, pick(OBI, 0.62 - u * 0.28 - Math.abs(v - 0.35) * 0.32 + weave, x, y, 0.45));
          }
        }
      }
      // Obi-jime cord & front clasp knot
      seg(cx - 20, obiTop + 3, cx + 20, obiTop + 3, 0.5, OBI[6]);
      oval(cx, obiTop + 3.5, 5.2, 2.8, (x, y, u, v) => pick(OBI, 0.72 - v * 0.35 - u * 0.18, x, y, 0.35));
      px(cx - 1, obiTop + 2.5, OBI[7]);
    }, ROBE_EDGE_D, ROBE_EDGE_L);

    // 5. Left and right wide sleeves & hands gripping bamboo rods
    part(() => {
      // Left sleeve drape
      poly([
        [cx - 18, 93 + bodyBob],
        [handLX + 5, handLY - 5],
        [handLX + 4, handLY + 8],
        [cx - 24, 114 + bodyBob + Math.round(armL * 0.45)]
      ], (x, y) => {
        const l = 0.52 - (y - 90) / 36 * 0.24 + (x - handLX) / 48 * 0.12 + weaveBuf[y * N + x];
        const crease = Math.sin((x + y) * 0.22) * 0.06;
        return pick(ROBE, l + crease, x, y, 0.5);
      });
      // Cuff inner shadow trim
      seg(handLX + 4, handLY - 5, handLX + 4, handLY + 8, 1.0, ROBE[0]);
      // Left hand
      oval(handLX, handLY, 5.6, 5.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(SKIN, 0.18 + 0.80 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z), x, y, 0.4);
      });
      // Knuckle crease wrapping bamboo stick
      seg(handLX - 2, handLY - 1, handLX + 2, handLY + 1, 0.6, SKIN[1]);

      // Right sleeve drape
      poly([
        [cx + 18, 93 + bodyBob],
        [handRX - 5, handRY - 5],
        [handRX - 4, handRY + 8],
        [cx + 24, 114 + bodyBob + Math.round(armR * 0.45)]
      ], (x, y) => {
        const l = 0.36 - (y - 90) / 36 * 0.22 - (x - cx) / 50 * 0.12 + weaveBuf[y * N + x];
        const crease = Math.sin((x - y) * 0.22) * 0.06;
        return pick(ROBE, l + crease, x, y, 0.5);
      });
      seg(handRX - 4, handRY - 5, handRX - 4, handRY + 8, 1.0, ROBE[0]);
      // Right hand
      oval(handRX, handRY, 5.6, 5.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(SKIN, 0.16 + 0.78 * Math.max(0, -0.48 * u - 0.52 * v + 0.70 * z), x, y, 0.4);
      });
      seg(handRX - 2, handRY + 1, handRX + 2, handRY - 1, 0.6, SKIN[1]);
    }, ROBE_EDGE_D, ROBE_EDGE_L);

    // 6. Kuroko hood (zukin), fluttering tail tie, & attentive face looking upward
    const headY = 79 + bodyBob;
    part(() => {
      // Fluttering cloth tail at side of hood
      const tailSway = Math.sin(ph) * 2.2;
      poly([
        [cx + 12, headY - 6],
        [cx + 25, headY + 2 + tailSway],
        [cx + 23, headY + 12 + tailSway],
        [cx + 14, headY + 8]
      ], (x, y) => pick(ROBE, 0.34 - (y - headY) * 0.02 + weaveBuf[y * N + x], x, y, 0.45));
      // Rounded cloth hood
      oval(cx, headY, 19.2, 16.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const key = Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
        // Subtle crimson lantern bounce glow along top rim of hood
        const bounce = v < -0.58 ? 0.14 * (-0.58 - v) : 0;
        const idx = clamp(Math.floor((0.12 + 0.78 * key + bounce + weaveBuf[y * N + x]) * ROBE.length), 0, ROBE.length - 1);
        return ROBE[idx];
      });
      // Soft cloth wrap seam across brow
      seg(cx - 15, headY - 3, cx + 15, headY - 3, 0.7, ROBE[6]);
      seg(cx - 16, headY - 1, cx + 16, headY - 1, 0.6, ROBE[1]);
      // Face opening oval
      oval(cx, headY + 3.5, 12.6, 8.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        let l = 0.28 + 0.68 * Math.max(0, -0.35 * u - 0.45 * v + 0.72 * z);
        if (v < -0.62) l -= 0.18; // AO shadow from hood brow
        return pick(SKIN, l, x, y, 0.4);
      });
      // Soft rosy cheek blush
      oval(cx - 8.5, headY + 6.5, 2.8, 1.8, (x, y, u, v) => Math.hypot(u, v) < 0.7 ? OBI[7] : SKIN[4]);
      oval(cx + 8.5, headY + 6.5, 2.8, 1.8, (x, y, u, v) => Math.hypot(u, v) < 0.7 ? OBI[7] : SKIN[4]);
      // Expressive eyes looking up at the red bird, with natural blink
      const blink = f >= 30 && f <= 32;
      for (const ex of [cx - 5.5, cx + 5.5]) {
        if (blink) {
          seg(ex - 2.6, headY + 4.5, ex + 2.6, headY + 4.5, 0.8, ROBE_EDGE_D);
        } else {
          oval(ex, headY + 3.5, 2.6, 3.0, ROBE_EDGE_D);
          oval(ex, headY + 3.2, 1.9, 2.2, rgb("#2e2038"));
          px(ex - 1, headY + 2, GLOW_W);
          px(ex, headY + 1, GLOW_Y);
          // Warm crimson glint reflection in lower eye
          px(ex + 1, headY + 5, OBI[6]);
        }
      }
      // Subtle nose dot & serene small smile
      px(cx, headY + 5.8, SKIN[1]);
      seg(cx - 2.2, headY + 8.0, cx + 2.2, headY + 8.0, 0.5, SKIN_EDGE_L);
    }, ROBE_EDGE_D, ROBE_EDGE_L);

    // 7. Gentle floating lantern light motes near the bird (no dark outline)
    const t1 = (f + 4) % PERIOD;
    if (t1 < 10) sparkle(birdX + 41, birdY - 14, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][t1], GLOW_W, GLOW_Y);
    const t2 = (f + 24) % PERIOD;
    if (t2 < 10) sparkle(birdX - 38, birdY - 12, [0, 1, 3, 4, 3, 2, 1, 1, 0, 0][t2], GLOW_W, GLOW_A);
    const t3 = (f + 38) % PERIOD;
    if (t3 < 8) sparkle(birdX + 12, birdY - 24, [0, 1, 2, 3, 2, 1, 0, 0][t3], GLOW_W, GLOW_Y);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return puppet_shadow_performer_hi;
},
function(){
const pomegranate_blossom_bud_hi = (() => {
  // 朱色の花びらが開くザクロの花　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // Precomputed noise buffers so per-frame pixel rendering stays super fast
  const nBuf24 = new Float32Array(N * N);
  const nBuf35 = new Float32Array(N * N);
  const hBuf = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      nBuf24[i] = (sNoise(x * 0.24, y * 0.24) - 0.5);
      nBuf35[i] = (sNoise(x * 0.35, y * 0.12) - 0.5);
      hBuf[i] = hash2(x, y);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated rich botanical color ramps
  const BARK = R("#26120e", "#3d1e16", "#582c1f", "#733e2b", "#8f5439", "#ab6e4c", "#c88d65");
  const BARK_D = rgb("#1f0e0a"), BARK_L = rgb("#6c3e2c");
  const LEAF = R("#0e2715", "#163b1d", "#225226", "#316b2d", "#448636", "#5ba340", "#7ac04f", "#a3d96c", "#cfe991");
  const LEAF_D = rgb("#0d2213"), LEAF_L = rgb("#3a6e2e");
  const CALYX = R("#3e0a12", "#611218", "#881e20", "#b02d24", "#d64228", "#ee6034", "#ff884c", "#ffb570", "#ffe0a4");
  const CALYX_D = rgb("#360810"), CALYX_L = rgb("#9d3020");
  const PETAL = R("#480a18", "#6d1222", "#961c26", "#c02b2a", "#df4030", "#f35f3c", "#ff8654", "#ffae78", "#ffd4a8");
  const PETAL_D = rgb("#480c1a"), PETAL_L = rgb("#b8352e");
  const GOLD = R("#7a3908", "#a85710", "#d47d16", "#f2a624", "#ffce42", "#ffe67c", "#fff8c8");
  const STAMEN_W = rgb("#fffbe4");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(8, Math.floor(lo)); hi = Math.min(N - 9, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(8, Math.ceil(xs[i]));
        const x1 = Math.min(N - 9, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rr = Math.max(rx, ry) + 1;
    const x0 = Math.max(8, Math.floor(cx - rr)), x1 = Math.min(N - 9, Math.ceil(cx + rr));
    const y0 = Math.max(8, Math.floor(cy - rr)), y1 = Math.min(N - 9, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      const rr = typeof r === "function" ? r(t) : r;
      if (rr <= 0.6) {
        const c = typeof fn === "function" ? fn(Math.round(mx), Math.round(my), t, 0) : fn;
        px(mx, my, c);
      } else {
        const ir = Math.ceil(rr);
        for (let k = -ir; k <= ir; k++) {
          const u = k / rr;
          if (Math.abs(u) > 1.05) continue;
          const xx = mx + nx * k, yy = my + ny * k;
          const c = typeof fn === "function" ? fn(xx, yy, t, u) : fn;
          if (c) px(xx, yy, c);
        }
      }
    }
  }
  function part(draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          main[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Fast convex/span polygon filler for leaves & petals (avoids per-scanline array sorting)
  function fastPoly(pts, fn) {
    let lo = N, hi = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const y = pts[i][1]; if (y < lo) lo = y; if (y > hi) hi = y; }
    lo = Math.max(8, Math.floor(lo)); hi = Math.min(N - 9, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const s = y + 0.01;
      let a0 = N, a1 = -1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= s) !== (by <= s)) {
          const ix = ax + (s - ay) * (bx - ax) / (by - ay);
          if (ix < a0) a0 = ix;
          if (ix > a1) a1 = ix;
        }
      }
      if (a1 < a0) continue;
      const x0 = Math.max(8, Math.ceil(a0)), x1 = Math.min(N - 9, Math.floor(a1));
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // Cache static vermilion bud sprite once at init (translated vertically by bob)
  const budBaseY = 80;
  const budBuf = new Uint32Array(N * N);
  let udx0 = N, udy0 = N, udx1 = 0, udy1 = 0;
  {
    const saved = cur;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    const bx = 41, by = budBaseY;
    oval(bx, by + 2, 18.0, 19.6, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const key = Math.max(0, -0.48 * u - 0.54 * v + 0.69 * z);
      const dimple = nBuf24[(y | 0) * N + (x | 0)] * 0.08;
      const rim = z < 0.28 && u > 0.2 ? 0.14 : 0;
      return pick(CALYX, 0.14 + 0.80 * key + dimple + rim, x, y, 0.5);
    });
    const lobeSpecs = [[-11, -13, -6, -24, -1, -14], [-4, -15, 0, -27, 4, -15], [1, -14, 7, -24, 11, -13]];
    for (let i = 0; i < lobeSpecs.length; i++) {
      const s = lobeSpecs[i];
      poly([[bx + s[0], by + s[1]], [bx + s[2], by + s[3]], [bx + s[4], by + s[5]]], (x, y) => {
        return pick(CALYX, 0.68 - i * 0.14 - (y - (by - 27)) * 0.015, x, y, 0.35);
      });
    }
    oval(bx - 7, by - 5, 4.6, 6.8, (x, y, u, v) => Math.hypot(u, v) < 0.55 ? STAMEN_W : CALYX[8], -0.32);
    oval(bx - 10, by + 4, 1.8, 2.5, CALYX[7], -0.15);
    udx0 = Math.max(1, bx0 - 1); udy0 = Math.max(1, by0 - 1);
    udx1 = Math.min(N - 2, bx1 + 1); udy1 = Math.min(N - 2, by1 + 1);
    for (let y = udy0; y <= udy1; y++) {
      for (let x = udx0; x <= udx1; x++) {
        const i = y * N + x;
        if (temp[i]) { budBuf[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) budBuf[i] = (nD || nR) && !nU && !nL ? CALYX_L : CALYX_D;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = saved;
  }

  // Glossy narrow pomegranate leaf with crisp central midrib & delicate lateral veins
  function drawLeaf(bx, by, len, wid, ang, sway, shadeShift = 0) {
    const a = ang + sway;
    const ca = Math.cos(a), sa = Math.sin(a);
    const nx = -sa, ny = ca;
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * wid;
      pts.push([bx + ca * len * t + nx * w, by + sa * len * t + ny * w]);
    }
    for (let i = 10; i >= 0; i--) {
      const t = i / 10;
      const w = -Math.sin(Math.pow(t, 0.72) * Math.PI) * wid;
      pts.push([bx + ca * len * t + nx * w, by + sa * len * t + ny * w]);
    }
    part(() => {
      fastPoly(pts, (x, y) => {
        const dx = x - bx, dy = y - by;
        const along = clamp((dx * ca + dy * sa) / len, 0, 1);
        const across = clamp((dx * nx + dy * ny) / (wid || 1), -1, 1);
        // Waxy leaf sheen + side-vein herringbone relief
        const veinFreq = Math.sin((along * 11 - Math.abs(across) * 2.1) * Math.PI);
        const sideVein = Math.abs(across) > 0.12 && veinFreq > 0.86 ? 0.10 : veinFreq < -0.82 ? -0.06 : 0;
        const gD = (across + 0.36) / 0.34;
        const glossy = gD > -2.2 && gD < 2.2 ? Math.exp(-gD * gD) * 0.22 : 0;
        const midShadow = Math.abs(across) < 0.08 ? -0.08 : 0;
        const lum = 0.28 + shadeShift + (across < 0 ? 0.16 : -0.06) + (1 - Math.abs(across)) * 0.20 + along * 0.16 + sideVein + glossy + midShadow;
        return pick(LEAF, lum, x, y, 0.45);
      });
      // Crisp bright central vein
      seg(bx + ca * 3, by + sa * 3, bx + ca * (len - 5), by + sa * (len - 5), (t) => 0.9 * (1 - t * 0.5),
        (x, y, t) => t < 0.25 ? LEAF[5] : LEAF[8]);
    }, LEAF_D, LEAF_L);
  }

  // Crinkled silk pomegranate petal with radiating micro-folds & wavy curled margins
  function drawPetal(cx, cy, ang, len, wid, bright, seed) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const base = Math.sin(Math.pow(t, 0.65) * Math.PI) * wid;
      const ruffle = t > 0.42 ? Math.sin(t * 20 + seed) * 2.6 * (t - 0.3) : 0;
      pts.push([cx + ca * len * t + nx * (base + ruffle), cy + sa * len * t + ny * (base + ruffle)]);
    }
    for (let i = 12; i >= 0; i--) {
      const t = i / 12;
      const base = -Math.sin(Math.pow(t, 0.65) * Math.PI) * wid;
      const ruffle = t > 0.42 ? Math.cos(t * 18 + seed * 1.3) * 2.4 * (t - 0.3) : 0;
      pts.push([cx + ca * len * t + nx * (base + ruffle), cy + sa * len * t + ny * (base + ruffle)]);
    }
    part(() => {
      fastPoly(pts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const t = clamp((dx * ca + dy * sa) / len, 0, 1);
        const s = clamp((dx * nx + dy * ny) / (wid || 1), -1.2, 1.2);
        // Characteristic crepe-paper crinkles of pomegranate petals
        const crinkle = Math.sin(s * 7.2 + t * 2.5 + seed) * 0.14 + Math.cos(s * 14.5 - t * 3.8 + seed) * 0.06;
        const silkGrain = nBuf24[(y | 0) * N + (x | 0)] * 0.07;
        const innerThroat = t < 0.24 ? -0.22 * (1 - t / 0.24) : 0;
        const lipRim = t > 0.84 ? 0.16 * ((t - 0.84) / 0.16) : 0;
        const lum = bright + t * 0.34 - s * s * 0.12 + crinkle + silkGrain + innerThroat + lipRim;
        return pick(PETAL, lum, x, y, 0.52);
      });
      // Delicate radial crease shadow & highlight ribs
      for (const off of [-0.52, -0.18, 0.22, 0.55]) {
        const x0 = cx + ca * 7 + nx * off * wid * 0.35;
        const y0 = cy + sa * 7 + ny * off * wid * 0.35;
        const x1 = cx + ca * (len - 6) + nx * off * wid * 0.85;
        const y1 = cy + sa * (len - 6) + ny * off * wid * 0.85;
        seg(x0, y0, x1, y1, 0.5, off > 0 ? PETAL[2] : PETAL[7]);
      }
    }, PETAL_D, PETAL_L);
  }

  function sparkle(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) >= r - 1 ? GOLD[4] : STAMEN_W;
      if (x + k >= 8 && x + k <= N - 9) main[y * N + (x + k)] = c;
      if (y + k >= 8 && y + k <= N - 9) main[(y + k) * N + x] = c;
    }
  }

  // Precompute static textured woody branch once at init
  const branchBuf = new Uint32Array(N * N);
  {
    const saved = cur;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    const pts = [[20, 138], [58, 116], [98, 107], [129, 115]];
    for (let i = 0; i < pts.length - 1; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], (t) => 4.8 - i * 0.7 - t * 0.5, (x, y, t, u) => {
        const ix = clamp(Math.round(x), 0, N - 1), iy = clamp(Math.round(y), 0, N - 1);
        const fissure = nBuf35[iy * N + ix] * 0.24;
        const speck = hBuf[iy * N + ix] > 0.90 ? -0.14 : 0;
        return pick(BARK, 0.52 - u * 0.38 + fissure + speck, ix, iy, 0.45);
      });
    }
    oval(58, 116, 4.5, 3.6, (x, y, u, v) => pick(BARK, 0.45 - v * 0.3 - u * 0.2, x, y, 0.4));
    seg(87, 108, 92, 84, (t) => 3.5 - t * 0.3, (x, y, t, u) => pick(CALYX, 0.46 - u * 0.32, Math.round(x), Math.round(y), 0.4));
    seg(50, 119, 41, 96, 2.8, (x, y, t, u) => pick(CALYX, 0.46 - u * 0.32, Math.round(x), Math.round(y), 0.4));
    seg(22, 134, 57, 113, 0.6, BARK[6]);
    seg(59, 112, 97, 103, 0.6, BARK[6]);
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (temp[i]) { branchBuf[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) branchBuf[i] = (nD || nR) && !nU && !nL ? BARK_L : BARK_D;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = saved;
  }

  function render(f) {
    const ph = f / PERIOD * Math.PI * 2;
    const swayA = Math.sin(ph) * 0.085;
    const swayB = Math.sin(ph - 1.1) * 0.105;
    const bloomOpen = 1 + Math.sin(ph * 2) * 0.025;
    const bob = Math.sin(ph) * 2.2;

    // 1. Rear slender glossy leaves fanning behind branch
    drawLeaf(62, 108, 52, 11.2, -2.55, swayA, -0.06);
    drawLeaf(68, 96, 48, 10.6, -2.02, swayB, 0.0);
    drawLeaf(96, 104, 48, 10.4, -0.34, -swayA, -0.04);
    drawLeaf(93, 115, 44, 10.0, 0.42, swayB * 0.85, -0.08);
    drawLeaf(52, 118, 42, 9.6, 2.38, -swayB, -0.08);

    // 2. Blit precomputed textured woody pomegranate branch
    for (let i = 0; i < N * N; i++) if (branchBuf[i]) main[i] = branchBuf[i];

    // 3. Blit cached glossy plump vermilion round bud on left
    const budShift = Math.round(bob * 0.65);
    for (let y = udy0; y <= udy1; y++) {
      const ty = y + budShift;
      if (ty < 8 || ty > N - 9) continue;
      const sRow = y * N, dRow = ty * N;
      for (let x = udx0; x <= udx1; x++) {
        const c = budBuf[sRow + x];
        if (c) main[dRow + x] = c;
      }
    }

    // 4. Open pomegranate blossom: fleshy flared urn calyx base
    const fx = 95 + Math.sin(ph) * 1.8;
    const fy = 62 + bob * 0.85;
    part(() => {
      poly([
        [fx - 22, fy + 10],
        [fx + 22, fy + 10],
        [fx + 14, fy + 38],
        [fx - 14, fy + 38]
      ], (x, y) => {
        const u = (x - fx) / 22;
        const v = (y - (fy + 10)) / 28;
        const wax = nBuf24[(y | 0) * N + (x | 0)] * 0.08;
        return pick(CALYX, 0.64 - u * 0.34 - v * 0.18 + wax, x, y, 0.45);
      });
      oval(fx, fy + 36, 13.0, 7.2, (x, y, u, v) => pick(CALYX, 0.50 - u * 0.3 - v * 0.25, x, y, 0.4));
      // Thick pointed spreading calyx teeth
      poly([[fx - 23, fy + 8], [fx - 36, fy + 18], [fx - 16, fy + 19]], (x, y) => pick(CALYX, 0.66 - (y - fy) * 0.015, x, y, 0.35));
      poly([[fx + 23, fy + 8], [fx + 37, fy + 16], [fx + 16, fy + 19]], (x, y) => pick(CALYX, 0.40 - (y - fy) * 0.015, x, y, 0.35));
      // Glossy reflection stripe on calyx tube
      seg(fx - 12, fy + 16, fx - 7, fy + 32, 1.5, (x, y, t) => t < 0.5 ? CALYX[8] : CALYX[7]);
    }, CALYX_D, CALYX_L);

    // 5. Layered crinkled petals (rear row then foreground cupped petals)
    drawPetal(fx, fy - 1, -Math.PI * 0.52 + swayA * 0.5, 40 * bloomOpen, 20.5, 0.24, 0.4);
    drawPetal(fx, fy - 1, -Math.PI * 0.87 + swayB * 0.42, 39 * bloomOpen, 18.8, 0.38, 1.9);
    drawPetal(fx, fy - 1, -Math.PI * 0.16 - swayA * 0.42, 39 * bloomOpen, 19.2, 0.20, 3.2);
    drawPetal(fx, fy + 2, Math.PI * 0.92 + swayB * 0.4, 37 * bloomOpen, 18.2, 0.44, 2.3);
    drawPetal(fx, fy + 2, Math.PI * 0.08 - swayB * 0.36, 37 * bloomOpen, 18.0, 0.28, 4.6);
    drawPetal(fx, fy + 4, Math.PI * 0.52 + swayA * 0.32, 30 * bloomOpen, 19.5, 0.35, 5.4);

    // 6. Radiant golden heart & dense delicate arching stamens
    part(() => {
      oval(fx, fy - 1, 15.8, 12.2, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        return pick(GOLD, 0.88 - d * 0.52, x, y, 0.45);
      });
      const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2 + 0.15;
        const rad = 10.5 + (i % 3) * 2.8;
        const sx = fx + Math.cos(a) * rad;
        const sy = fy - 1 + Math.sin(a) * rad * 0.78;
        seg(fx + Math.cos(a) * 2, fy - 1 + Math.sin(a) * 1.5, sx, sy, 0.65, (x, y, t) => t > 0.7 ? GOLD[5] : GOLD[2]);
        oval(sx, sy, 1.8, 1.4, ((i + Math.floor(f / 5)) % 4 === 0) ? STAMEN_W : GOLD[5]);
      }
      oval(fx, fy - 1, 5.6, 4.4, (x, y, u, v) => pick(GOLD, 0.76 + pulse * 0.20 - Math.hypot(u, v) * 0.35, x, y, 0.3));
      oval(fx - 1, fy - 2, 2.2, 1.6, STAMEN_W);
    }, CALYX_D, GOLD[1]);

    // 7. Foreground glossy leaves overlapping branch edge
    drawLeaf(72, 118, 37, 9.2, 0.74, swayA * 1.05, 0.04);
    drawLeaf(114, 108, 32, 8.2, 0.90, -swayB, 0.02);

    // 8. Floating golden pollen motes & soft twinkle on the blossom center
    for (let m = 0; m < 2; m++) {
      const gt = (f + m * 22 + 3) % PERIOD;
      if (gt < 22) {
        const ly = fy - 12 - gt * 1.25;
        const lx = fx + Math.sin(gt * 0.35 + m * 2.1) * 7 + (m === 0 ? 5 : -8);
        if (ly >= 10) {
          oval(lx, ly, gt < 14 ? 1.3 : 0.9, gt < 14 ? 1.3 : 0.9, gt < 12 ? STAMEN_W : GOLD[5]);
        }
      }
    }
    const tw = (f + 26) % PERIOD;
    if (tw < 10) sparkle(fx - 2, fy - 2, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][tw]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pomegranate_blossom_bud_hi;
},
function(){
const pelican_throat_pouch_hi = (() => {
  // ぷっくり膨らむ喉袋　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated high-resolution material ramps
  const FEATH = R("#645c6e", "#82798a", "#a299a6", "#c2b9c0", "#dcd4d2", "#eee7df", "#f7f3ea", "#fffdf5");
  const FEATH_D = rgb("#463d52"), FEATH_L = rgb("#8c8196");
  const BEAK = R("#551b10", "#7c2916", "#a83d1b", "#cc5620", "#e67328", "#f79538", "#ffb856", "#ffd97e", "#fff2b6");
  const BEAK_D = rgb("#46140c"), BEAK_L = rgb("#9d401c");
  const NAIL = R("#601418", "#901f22", "#be322b", "#e3503f", "#ff846e");
  const POUCH = R("#7a4444", "#9a5d54", "#b87966", "#d2967a", "#e6b492", "#f4ceaa", "#fbe4c4", "#fff5de", "#fffcf0");
  const POUCH_D = rgb("#5d2f30"), POUCH_L = rgb("#a9705f");
  const WATER = R("#4280a4", "#6ab2d2", "#a2def0", "#e6fbff");
  const IRIS = R("#b87c18", "#f2bc38", "#ffe47a");
  const EYE_K = rgb("#1e1624"), WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(8, Math.floor(lo)); hi = Math.min(N - 9, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(8, Math.ceil(xs[i]));
        const x1 = Math.min(N - 9, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rr = Math.max(rx, ry) + 1;
    const x0 = Math.max(8, Math.floor(cx - rr)), x1 = Math.min(N - 9, Math.ceil(cx + rr));
    const y0 = Math.max(8, Math.floor(cy - rr)), y1 = Math.min(N - 9, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      const rr = typeof r === "function" ? r(t) : r;
      if (rr <= 0.6) {
        const c = typeof fn === "function" ? fn(Math.round(mx), Math.round(my), t, 0) : fn;
        px(mx, my, c);
      } else {
        const ir = Math.ceil(rr);
        for (let k = -ir; k <= ir; k++) {
          const u = k / rr;
          if (Math.abs(u) > 1.05) continue;
          const xx = mx + nx * k, yy = my + ny * k;
          const c = typeof fn === "function" ? fn(xx, yy, t, u) : fn;
          if (c) px(xx, yy, c);
        }
      }
    }
  }
  function part(draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          main[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f / PERIOD * Math.PI * 2;
    const swell = Math.pow(0.5 - 0.5 * Math.cos(ph), 0.9);
    const wobble = Math.sin(ph * 3) * (3.0 * swell);
    const headBob = Math.round(swell * -2.8);
    const pouchDrop = 34 + swell * 28; // expands from 34px to 62px deep
    const pouchLeft = 46 - swell * 3.5;
    const pouchRight = 136;
    const topY = 66 + headBob;

    // 1. Expansive elastic cream-peach throat pouch
    part(() => {
      const pts = [[pouchLeft, topY + 4], [pouchRight, topY + 2]];
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const x = pouchRight - t * (pouchRight - pouchLeft);
        const arch = Math.sin(Math.pow(t, 0.85) * Math.PI);
        const slosh = Math.sin(t * Math.PI * 2 - ph * 2) * (3.6 * swell);
        const y = topY + 4 + arch * pouchDrop + t * (8.5 + swell * 3.6) + slosh;
        pts.push([x, y]);
      }
      poly(pts, (x, y) => {
        const u = clamp((x - pouchLeft) / (pouchRight - pouchLeft), 0, 1);
        const tInv = 1 - u;
        const botEst = topY + 4 + Math.sin(Math.pow(tInv, 0.85) * Math.PI) * pouchDrop + tInv * (8.5 + swell * 3.6);
        const v = clamp((y - topY) / Math.max(18, botEst - topY), 0, 1);
        // Subtle vertical tension pleats (deeper when relaxed, taut when full)
        const pleats = Math.sin(u * 26 + Math.sin(ph) * 0.45) * (0.14 * (1 - swell * 0.62));
        // Translucent warm backlight glow inside the water-filled belly
        const waterPool = Math.exp(-Math.pow((u - 0.50) / 0.34, 2) - Math.pow((v - 0.50) / 0.25, 2)) * (0.22 + 0.14 * swell);
        // Subtle micro-skin grain & faint translucent veining
        const skinGrain = (sNoise(x * 0.2, y * 0.2) - 0.5) * 0.06;
        const vein = Math.abs(Math.sin(u * 14 + sNoise(x * 0.08, y * 0.08) * 3.2)) < 0.045 && v > 0.22 && v < 0.84 ? -0.09 : 0;
        const bottomShadow = v > 0.72 ? -(v - 0.72) * 0.85 : 0;
        const chinAO = v < 0.14 ? -(0.14 - v) * 0.75 : 0;
        const lum = 0.72 - v * 0.48 + pleats + waterPool + skinGrain + vein + bottomShadow + chinAO;
        return pick(POUCH, lum, x, y, 0.52);
      });
      // Delicate tension fold creases along upper pouch
      for (let i = 1; i <= 5; i++) {
        const fx = pouchLeft + 14 + i * 13.5;
        const u = (fx - pouchLeft) / (pouchRight - pouchLeft);
        const depth = Math.sin(Math.pow(1 - u, 0.85) * Math.PI) * pouchDrop;
        seg(fx, topY + 10, fx - 4.0, topY + 9 + depth * 0.62, 0.5, (x, y, t) =>
          t > 0.7 ? POUCH[4] : (swell > 0.55 ? POUCH[4] : POUCH[3]));
      }
      // Glossy wet-skin highlight oval shifting with slosh
      const gx = 90 + wobble * 0.6;
      const gy = topY + 14 + pouchDrop * 0.42;
      oval(gx, gy, 10 + swell * 5, 3.2 + swell * 1.2, (x, y, u, v) =>
        Math.hypot(u, v) < 0.5 ? POUCH[7] : POUCH[6], -0.06);
      // Lower orange mandible rim framing the pouch mouth
      seg(50, topY + 2, 136, topY + 2, 2.2, (x, y, t, u) => pick(BEAK, 0.66 - u * 0.34, Math.round(x), Math.round(y), 0.35));
      seg(52, topY + 0.5, 135, topY + 0.5, 0.6, BEAK[7]);
    }, POUCH_D, POUCH_L);

    // 2. Fluffy white-cream head & neck bust
    const hx = 41, hy = 50 + headBob;
    part(() => {
      // Sculpted neck column with subtle feather layering
      poly([
        [20, 114],
        [21, 58 + headBob],
        [52, 54 + headBob],
        [56, 116]
      ], (x, y) => {
        const u = (x - 20) / 36;
        const v = (y - (54 + headBob)) / 62;
        const barb = Math.sin(y * 0.55 + u * 5.0) * 0.08 + (sNoise(x * 0.25, y * 0.25) - 0.5) * 0.07;
        return pick(FEATH, 0.76 - u * 0.34 - v * 0.22 + barb, x, y, 0.45);
      });
      // Soft rounded fluffy neck bottom tufts blending naturally down
      poly([[20, 111], [27, 121], [35, 114], [44, 122], [53, 114], [56, 106]], (x, y) =>
        pick(FEATH, 0.36 + (122 - y) * 0.025 + (sNoise(x * 0.3, y * 0.3) - 0.5) * 0.07, x, y, 0.4));
      seg(24, 106, 36, 116, 0.8, FEATH[5]);
      seg(38, 104, 49, 114, 0.8, FEATH[4]);
      // Round crown & cheek feathers
      oval(hx, hy, 21.8, 20.4, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const key = Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z);
        const fluff = (sNoise(x * 0.28, y * 0.28) - 0.5) * 0.09;
        return pick(FEATH, 0.24 + 0.74 * key + fluff, x, y, 0.45);
      });
      // Wispy crest feathers behind crown
      poly([[26, hy - 8], [16, hy - 14], [24, hy - 1]], (x, y) => pick(FEATH, 0.68 - (y - (hy - 14)) * 0.025, x, y, 0.35));
      poly([[24, hy - 2], [15, hy - 3], [24, hy + 5]], (x, y) => pick(FEATH, 0.52, x, y, 0.35));
      poly([[23, hy + 5], [17, hy + 8], [25, hy + 11]], (x, y) => pick(FEATH, 0.42, x, y, 0.35));
      // Lit crown highlight
      oval(hx - 4, hy - 10, 7.6, 4.0, (x, y, u, v) => Math.hypot(u, v) < 0.6 ? FEATH[7] : FEATH[6], -0.2);
      // Warm peach skin ring surrounding the eye
      oval(hx + 3.8, hy - 2.5, 8.2, 7.6, (x, y, u, v) => pick(POUCH, 0.68 - v * 0.26 - u * 0.14, x, y, 0.35));
      // Golden iris eye with crisp specular dot & natural blink
      const blink = f >= 18 && f <= 21;
      if (blink) {
        seg(hx - 1.5, hy - 2, hx + 9.5, hy - 2, 1.0, EYE_K);
      } else {
        oval(hx + 4.4, hy - 2.5, 5.4, 5.4, (x, y, u, v) => pick(IRIS, 0.66 - v * 0.35 - u * 0.22, x, y, 0.3));
        oval(hx + 4.6, hy - 2.5, 3.0, 3.0, EYE_K);
        oval(hx + 3.4, hy - 3.8, 1.3, 1.3, WHT);
        px(hx + 6.0, hy - 1.2, IRIS[2]);
      }
    }, FEATH_D, FEATH_L);

    // 3. Long vivid orange upper bill with ridged culmen & crimson hooked nail
    part(() => {
      const bTop = 47 + headBob;
      poly([
        [56, bTop],
        [136, bTop + 4],
        [141, bTop + 14],
        [136, bTop + 20],
        [56, bTop + 20]
      ], (x, y) => {
        const v = clamp((y - bTop) / 20, 0, 1);
        const u = clamp((x - 56) / 85, 0, 1);
        const stria = Math.sin(y * 1.15) * 0.045 + (sNoise(x * 0.14, y * 0.35) - 0.5) * 0.07;
        const ridge = v < 0.24 ? 0.18 : 0;
        return pick(BEAK, 0.86 - v * 0.68 - u * 0.06 + ridge + stria, x, y, 0.45);
      });
      // Hooked glossy crimson maxillary nail tip
      poly([
        [131, bTop + 4],
        [142, bTop + 7],
        [146, bTop + 19],
        [138, bTop + 23],
        [133, bTop + 16]
      ], (x, y) => {
        const v = (y - (bTop + 4)) / 19;
        return pick(NAIL, 0.82 - v * 0.68 + (x > 139 ? -0.14 : 0.08), x, y, 0.35);
      });
      // Upper ridge specular highlight band & nostril slit
      seg(60, bTop + 4.5, 129, bTop + 7.5, 1.0, (x, y, t) => t > 0.7 ? BEAK[7] : BEAK[8]);
      seg(64, bTop + 9.5, 73, bTop + 10.0, 0.8, BEAK[1]);
      // Bill closure seam groove
      seg(58, bTop + 15.5, 134, bTop + 16.0, 0.8, BEAK[1]);
      // Smooth sliding glint traveling along the bill ridge
      const sx = 62 + ((f * 3.1) % 72);
      if (sx < 130) {
        oval(sx, bTop + 3.5 + (sx - 56) * 0.04, 5.2, 1.4, (x, y, u) => Math.abs(u) < 0.45 ? WHT : BEAK[8]);
      }
      // Nail tip gloss dot
      oval(140, bTop + 10, 1.6, 2.2, rgb("#ffc4ba"), 0.25);
    }, BEAK_D, BEAK_L);

    // 4. Shimmering water droplet slipping from hooked tip as pouch compresses
    const d1 = (f - 26 + PERIOD) % PERIOD;
    if (d1 < 16) {
      const dy = 74 + headBob + d1 * d1 * 0.26;
      const dx = 141;
      if (dy <= 148) {
        part(() => {
          oval(dx, dy, 2.4, 3.6, (x, y, u, v) => pick(WATER, 0.65 - v * 0.32 - u * 0.25, x, y, 0.3));
          px(dx - 1, dy - 1, WHT);
        }, rgb("#2a5a78"), WATER[2]);
      }
    }
    const d2 = (f - 36 + PERIOD) % PERIOD;
    if (d2 < 12) {
      const dy = 76 + headBob + d2 * d2 * 0.28;
      if (dy <= 146) {
        oval(134, dy, 1.6, 2.2, WATER[2]);
        px(134, dy - 1, WHT);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pelican_throat_pouch_hi;
},
function(){
const an_butter_brioche_hi = (() => {
  // 厚切りバターを挟むあんバターパン　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // Precompute noise buffers once at init for fast per-frame rendering
  const nCrust = new Float32Array(N * N);
  const nCrumb = new Float32Array(N * N);
  const nAzuki = new Float32Array(N * N);
  const nMottle = new Float32Array(N * N);
  const hBuf = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      nCrust[i] = (sNoise(x * 0.16, y * 0.16) - 0.5);
      nCrumb[i] = sNoise(x * 0.42, y * 0.42);
      nAzuki[i] = (sNoise(x * 0.18, y * 0.22) - 0.5);
      nMottle[i] = (sNoise(x * 0.11 + 2.1, y * 0.11 - 1.3) - 0.5);
      hBuf[i] = hash2(x, y);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.55) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated rich bakery palettes (8-10 tones each)
  const CRUST = R("#3e180b", "#5c2510", "#7c3716", "#9d4c1c", "#be6422", "#d87f2b", "#ec9e38", "#f7be50", "#ffe082", "#fff5c8");
  const CRUST_D = rgb("#321308"), CRUST_L = rgb("#8a431b");
  const CRUMB = R("#8e6238", "#b28452", "#cfa46d", "#e5c38b", "#f3dda8", "#faecc4", "#fff6db");
  const AZUKI = R("#1e0914", "#341120", "#4d1b2c", "#682838", "#843844", "#a14c52", "#be6767", "#da8b86", "#f4bab2");
  const AZUKI_D = rgb("#210a16"), AZUKI_L = rgb("#6c2e38");
  const BUTTER = R("#8a540c", "#b07314", "#d29620", "#e9b832", "#f6d24e", "#ffe678", "#fff3a6", "#fffbe0", "#ffffff");
  const BUTTER_D = rgb("#6b3f0c"), BUTTER_L = rgb("#ba8628");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(8, Math.floor(lo)); hi = Math.min(N - 9, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(8, Math.ceil(xs[i]));
        const x1 = Math.min(N - 9, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rr = Math.max(rx, ry) + 1;
    const x0 = Math.max(8, Math.floor(cx - rr)), x1 = Math.min(N - 9, Math.ceil(cx + rr));
    const y0 = Math.max(8, Math.floor(cy - rr)), y1 = Math.min(N - 9, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      const rr = typeof r === "function" ? r(t) : r;
      if (rr <= 0.6) {
        const c = typeof fn === "function" ? fn(Math.round(mx), Math.round(my), t, 0) : fn;
        px(mx, my, c);
      } else {
        const ir = Math.ceil(rr);
        for (let k = -ir; k <= ir; k++) {
          const u = k / rr;
          if (Math.abs(u) > 1.05) continue;
          const xx = mx + nx * k, yy = my + ny * k;
          const c = typeof fn === "function" ? fn(xx, yy, t, u) : fn;
          if (c) px(xx, yy, c);
        }
      }
    }
  }
  function part(draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          main[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Whole azuki bean offsets across the generous paste layer
  const beans = [
    [-42, 4, 7.6, 5.2, -0.25], [-26, 9, 8.2, 5.5, 0.12], [-8, 12, 8.6, 5.6, -0.08],
    [12, 11, 8.4, 5.6, 0.22], [30, 8, 8.0, 5.2, -0.18], [44, 3, 7.2, 4.8, 0.28],
    [-35, -3, 7.8, 5.0, 0.18], [-16, 1, 8.2, 5.4, -0.15], [2, 2, 7.8, 5.2, 0.20],
    [22, 0, 8.0, 5.2, -0.10], [37, -3, 7.2, 4.6, 0.15], [-47, 0, 6.4, 4.2, -0.3],
    [-20, 12, 6.8, 4.6, 0.05], [20, 12, 6.6, 4.4, -0.2]
  ];

  // Precompute static upper brioche dome buffer once at init (translated vertically by topY)
  const domeOffY = 46;
  const domeBuf = new Uint32Array(N * N);
  let dx0 = N, dy0 = N, dx1 = 0, dy1 = 0;
  {
    const saved = cur;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    const cx = 82, topY = domeOffY;
    poly([
      [cx - 58, topY + 14],
      [cx + 56, topY + 5],
      [cx + 58, topY + 15],
      [cx - 54, topY + 26]
    ], (x, y) => {
      const pore = nCrumb[(y | 0) * N + (x | 0)] > 0.72 ? -0.22 : 0;
      return pick(CRUMB, 0.74 - (x - cx + 58) / 145 * 0.26 + pore, x, y, 0.4);
    });
    const rdx = 59.0, rdy = 43.0;
    const y0 = Math.max(8, Math.floor(topY + 10 - rdy));
    const y1 = Math.min(N - 9, Math.ceil(topY + 20));
    const x0 = Math.max(8, Math.floor(cx - rdx));
    const x1 = Math.min(N - 9, Math.ceil(cx + rdx));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rdx;
        const v = (y - (topY + 10)) / rdy;
        if (v > 0.24 - u * 0.14) continue;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const key = Math.max(0, -0.36 * u - 0.54 * v + 0.76 * z);
        const ni = y * N + x;
        const mottle = nMottle[ni] * 0.14;
        const blister = hBuf[ni] > 0.96 && z < 0.85 ? -0.14 : 0;
        const eggGloss = Math.exp(-Math.pow((u + 0.30) / 0.30, 2) - Math.pow((v + 0.48) / 0.16, 2)) * 0.24;
        const edgeSear = d2 > 0.82 ? -0.18 * ((d2 - 0.82) / 0.18) : 0;
        px(x, y, pick(CRUST, 0.08 + 0.84 * key + mottle + blister + eggGloss + edgeSear, x, y, 0.55));
      }
    }
    seg(cx - 33, topY - 16, cx - 12, topY - 25, 2.2, (x, y, t, u) => Math.abs(u) < 0.45 ? CRUST[9] : CRUST[8]);
    oval(cx - 38, topY - 10, 3.0, 2.2, CRUST[8], -0.45);
    oval(cx + 6, topY - 24, 3.4, 1.5, CRUST[8], 0.15);
    oval(cx + 28, topY - 9, 2.8, 1.8, CRUST[2], 0.3);
    oval(cx + 35, topY - 2, 2.2, 1.6, CRUST[1]);
    oval(cx + 19, topY - 15, 2.0, 1.4, CRUST[3]);
    dx0 = Math.max(1, bx0 - 1); dy0 = Math.max(1, by0 - 1);
    dx1 = Math.min(N - 2, bx1 + 1); dy1 = Math.min(N - 2, by1 + 1);
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * N + x;
        if (temp[i]) { domeBuf[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) domeBuf[i] = (nD || nR) && !nU && !nL ? CRUST_L : CRUST_D;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = saved;
  }

  function sparkle(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) >= r - 1 ? BUTTER[6] : BUTTER[8];
      if (x + k >= 8 && x + k <= N - 9) main[y * N + (x + k)] = c;
      if (y + k >= 8 && y + k <= N - 9) main[(y + k) * N + x] = c;
    }
  }

  function render(f) {
    const ph = f / PERIOD * Math.PI * 2;
    const bounce = Math.sin(ph * 2);
    const lift = Math.max(0, bounce) * 7.2;
    const squash = bounce < 0 ? Math.abs(bounce) : 0;
    const cx = 82;
    const baseY = 113 - lift * 0.65;
    const rx = 61 + squash * 3.4;
    const gapLift = lift * 0.78;

    // 1. Bottom half of freshly baked golden brioche bun
    part(() => {
      oval(cx, baseY, rx, 26.5 - squash * 1.4, (x, y, u, v) => {
        if (v < -0.16) return 0;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const key = Math.max(0, -0.38 * u - 0.34 * v + 0.68 * z);
        const ni = (y | 0) * N + (x | 0);
        const crustTex = nCrust[ni] * 0.12 + (hBuf[ni] - 0.5) * 0.04;
        const rimDark = v > 0.78 ? -0.18 * ((v - 0.78) / 0.22) : 0;
        return pick(CRUST, 0.08 + 0.78 * key + crustTex + rimDark, x, y, 0.55);
      });
      // Exposed airy golden-ivory crumb face with authentic bread pores
      oval(cx, baseY - 2.5, rx - 3, 18.2, (x, y, u, v) => {
        const ni = (y | 0) * N + (x | 0);
        const pore = nCrumb[ni];
        const deepCell = pore > 0.74 && hBuf[ni] > 0.45 ? -0.30 : pore < 0.24 ? 0.10 : 0;
        const edgeToast = Math.hypot(u, v) > 0.85 ? -0.22 * ((Math.hypot(u, v) - 0.85) / 0.15) : 0;
        return pick(CRUMB, 0.76 - v * 0.24 - Math.abs(u) * 0.16 + deepCell + edgeToast, x, y, 0.45);
      });
      // Subtle glossy bottom bake line
      seg(cx - 42, baseY + 14, cx + 22, baseY + 18, 0.8, CRUST[1]);
    }, CRUST_D, CRUST_L);

    // 2. Generous glossy azuki bean paste (anko) layer with individual plump beans
    const beanY = baseY - 12 - gapLift * 0.25;
    part(() => {
      oval(cx, beanY, 54.5, 18.2, (x, y, u, v) => {
        const lump = nAzuki[(y | 0) * N + (x | 0)] * 0.26;
        const glaze = Math.exp(-Math.pow((v + 0.2) / 0.35, 2)) * 0.14;
        return pick(AZUKI, 0.48 - v * 0.36 - u * 0.10 + lump + glaze, x, y, 0.52);
      });
      // Plump whole glossy red beans poking out of the paste
      for (let i = 0; i < beans.length; i++) {
        const [ox, oy, brx, bry, rot] = beans[i];
        const bx = cx + ox, by = beanY + oy;
        oval(bx, by, brx, bry, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const key = Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
          return pick(AZUKI, 0.16 + 0.78 * key + (hBuf[(y | 0) * N + (x | 0)] - 0.5) * 0.05, x, y, 0.4);
        }, rot);
        // Glossy syrupy bean highlight dot
        const twinkle = (i + Math.floor(f / 8)) % 4 !== 0;
        if (twinkle) {
          oval(bx - brx * 0.28, by - bry * 0.34, 1.8, 1.0, AZUKI[8], rot);
        }
      }
      // Subtle warm melted-butter sheen pooling beneath the slab
      seg(cx - 18, beanY + 5, cx + 18, beanY + 3, 1.2, (x, y, t, u) => u < 0 ? BUTTER[3] : BUTTER[1]);
    }, AZUKI_D, AZUKI_L);

    // 3. Thick beveled square slab of creamy cold butter
    const by = beanY - 12 - gapLift * 0.45;
    const sx = cx - 28 + ((f * 2.6) % 82);
    part(() => {
      // Top creamy face
      poly([
        [cx - 24, by - 7],
        [cx + 15, by - 16],
        [cx + 44, by - 5],
        [cx + 5, by + 7]
      ], (x, y) => {
        const t = (x - (cx - 24)) / 68;
        const knife = Math.sin((x + y * 0.7) * 0.65) * 0.032;
        const sweep = Math.exp(-Math.pow((x + (y - by) * 0.3 - sx) / 4.2, 2)) * 0.22;
        return pick(BUTTER, 0.74 - t * 0.20 + knife + sweep, x, y, 0.4);
      });
      // Left-front thick cut face
      poly([
        [cx - 24, by - 7],
        [cx + 5, by + 7],
        [cx + 5, by + 26],
        [cx - 24, by + 12]
      ], (x, y) => {
        const v = (y - (by - 7)) / 33;
        const micro = nCrust[(y | 0) * N + (x | 0)] * 0.05;
        const sweep = Math.exp(-Math.pow((x + (y - by) * 0.28 - sx) / 4.2, 2)) * 0.20;
        return pick(BUTTER, 0.68 - v * 0.32 + micro + sweep, x, y, 0.4);
      });
      // Right shadowed side face
      poly([
        [cx + 5, by + 7],
        [cx + 44, by - 5],
        [cx + 44, by + 12],
        [cx + 5, by + 26]
      ], (x, y) => {
        const v = (y - (by - 5)) / 31;
        const u = (x - (cx + 5)) / 39;
        return pick(BUTTER, 0.40 - v * 0.22 - u * 0.14, x, y, 0.4);
      });
      // Sharp shimmering front beveled edges catching light
      seg(cx - 24, by - 7, cx + 5, by + 7, 1.0, BUTTER[7]);
      seg(cx + 5, by + 7, cx + 5, by + 25, 1.0, BUTTER[7]);
      seg(cx + 5, by + 7, cx + 43, by - 5, 0.8, BUTTER[6]);
      oval(cx + 5, by + 7, 2.2, 2.2, BUTTER[8]);
    }, BUTTER_D, BUTTER_L);

    // 4. Blit precomputed plump golden brioche upper dome
    const topY = beanY - 29 - gapLift;
    const shiftY = Math.round(topY - domeOffY);
    for (let y = dy0; y <= dy1; y++) {
      const ty = y + shiftY;
      if (ty < 8 || ty > N - 9) continue;
      const sRow = y * N, dRow = ty * N;
      for (let x = dx0; x <= dx1; x++) {
        const c = domeBuf[sRow + x];
        if (c) main[dRow + x] = c;
      }
    }

    // 5. Crisp star glints on the beveled butter corner & brioche gloss
    const tw1 = (f - 6 + PERIOD) % PERIOD;
    if (tw1 < 10) sparkle(cx + 5, by + 7, [0, 2, 4, 6, 5, 3, 2, 1, 0, 0][tw1]);
    const tw2 = (f - 30 + PERIOD) % PERIOD;
    if (tw2 < 8) sparkle(cx - 28, topY - 21, [0, 2, 3, 4, 2, 1, 0, 0][tw2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return an_butter_brioche_hi;
},
function(){
const smart_door_peephole_cam_hi = (() => {
  // 玄関扉用の小型ドアモニター機　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated high-resolution metal, glass & LCD palettes
  const ALU = R("#222a3b", "#313b52", "#44506a", "#5c6a84", "#7685a0", "#93a2bc", "#b2c0d6", "#cfdbed", "#e7eff9", "#f7fbff");
  const ALU_D = rgb("#171d2c"), ALU_L = rgb("#56647c");
  const BARREL = R("#141a28", "#232c40", "#354058", "#4d5b76", "#6a7a98", "#8fa0bc", "#b9c8df", "#e4edf8");
  const GLASS = R("#081224", "#0e2240", "#163862", "#205486", "#3078b4", "#4ea0d8", "#8ad2f4", "#c8f0ff", "#ffffff");
  const LCD = R("#061020", "#0b1e3a", "#113058", "#1a4a7c", "#266aa6", "#3f98d4", "#78ccf4", "#c8f8ff");
  const LED = R("#103620", "#1b5f32", "#28984c", "#40d46c", "#9effb2", "#e8ffec");
  const WHT = rgb("#ffffff");

  // Pre-rendered static aluminum chassis, brushed faceplate, camera barrel, screws & speaker grille
  const staticBuf = new Uint32Array(N * N);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rrect(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(r - i, i - (w - 1 - r), 0);
      const dy = Math.max(r - j, j - (h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + 0.5) {
        const c = typeof fn === "function" ? fn(x + i, y + j, i, j) : fn;
        if (c) px(x + i, y + j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const rr = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function part(dst, draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          dst[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Build static brushed aluminum hardware once at init time
  const px0 = 18, py0 = 31, pw = 122, ph = 99;
  const sx = 72, sy = 46, sw = 56, sh = 58;
  const lx = 44, ly = 67;

  part(staticBuf, () => {
    // 3/4 rear housing depth block + wall mount flange
    rrect(px0 + 7, py0 - 2, pw, ph + 5, 11, (x, y, i, j) => {
      if (j < 6) return pick(ALU, 0.36 - i / pw * 0.14, x, y, 0.35);
      if (i > pw - 10) return pick(ALU, 0.10 + (pw - i) * 0.012, x, y, 0.35);
      return ALU[1];
    });
    // Subtle mounting side vents on right depth wall
    for (let k = 0; k < 4; k++) {
      for (let xx = px0 + pw + 2; xx <= px0 + pw + 5; xx++) {
        staticBuf[(py0 + 24 + k * 14) * N + xx] = ALU_D;
      }
    }
    // Lower mounting bracket plate
    rrect(px0 + 16, py0 + ph + 2, pw - 20, 4, 2, ALU[0]);
  }, ALU_D, ALU_L);

  part(staticBuf, () => {
    // Front anodized brushed aluminum faceplate
    rrect(px0, py0, pw, ph, 11, (x, y, i, j) => {
      const brush = (hash2(0, y) - 0.5) * 0.075 + (hash2(x >> 2, y) - 0.5) * 0.03;
      const diag = 0.88 - (i / pw) * 0.32 - (j / ph) * 0.30;
      let lum = diag + brush;
      // Outer machined chamfer highlight & recessed shadow edge
      if (j <= 2 || i <= 2) lum += 0.18;
      if (j >= ph - 3 || i >= pw - 3) lum -= 0.24;
      return pick(ALU, lum, x, y, 0.42);
    });
    // Precision corner Phillips screws with recessed halo
    for (const [cx, cy] of [[px0 + 8, py0 + 8], [px0 + pw - 9, py0 + 8], [px0 + 8, py0 + ph - 9], [px0 + pw - 9, py0 + ph - 9]]) {
      oval(cx, cy, 3.6, 3.6, (x, y, u, v) => pick(BARREL, 0.42 - u * 0.32 - v * 0.32, x, y, 0.3));
      for (let k = -2; k <= 2; k++) {
        staticBuf[cy * N + (cx + k)] = BARREL[0];
        staticBuf[(cy + k) * N + cx] = BARREL[0];
      }
      staticBuf[(cy - 2) * N + (cx - 2)] = ALU[9];
    }
    // Crisp recessed speaker / microphone grille slits below camera lens
    for (let k = 0; k < 5; k++) {
      const gy = py0 + 67 + k * 5;
      rrect(px0 + 10, gy, 32, 2, 1, BARREL[0]);
      rrect(px0 + 10, gy + 2, 32, 1, 0, ALU[8]);
    }
  }, ALU_D, ALU_L);

  // Machined silver camera barrel (static base, subtle animated glint added per frame)
  part(staticBuf, () => {
    // Soft cast shadow on faceplate behind protruding lens
    oval(lx + 4, ly + 4, 23.0, 23.0, ALU[1]);
    // Outer chamfered knurled silver bezel
    oval(lx, ly, 22.8, 22.8, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      const ang = Math.atan2(v, u);
      const knurl = d > 0.88 ? Math.sin(ang * 28) * 0.08 : 0;
      const ring = d > 0.72 && d < 0.78 ? -0.22 : 0;
      const lum = 0.50 - u * 0.46 - v * 0.46 + knurl + ring;
      return pick(BARREL, lum, x, y, 0.42);
    });
    // Inner matte black stepped baffle rings
    oval(lx, ly, 16.4, 16.4, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      const step = d > 0.78 ? 0.16 : d > 0.58 && d < 0.66 ? 0.10 : 0;
      return pick(BARREL, 0.14 + u * 0.18 + v * 0.18 + step, x, y, 0.3);
    });
    // Coated deep-sapphire convex glass lens
    oval(lx, ly, 12.2, 12.2, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d < 0.28) return GLASS[0];
      if (d < 0.42) return GLASS[1];
      return pick(GLASS, 0.20 + (1 - d) * 0.40 - u * 0.30 - v * 0.30, x, y, 0.35);
    });
    // Small curved secondary cyan-violet reflection inside bottom-right glass
    oval(lx + 5, ly + 5, 2.2, 1.5, GLASS[5]);
    // Recessed IR proximity sensor above lens
    oval(lx, ly - 29, 4.8, 4.8, (x, y, u, v) => pick(BARREL, 0.28 + u * 0.2 + v * 0.2, x, y, 0.25));
    oval(lx, ly - 29, 3.0, 3.0, GLASS[1]);
    staticBuf[(ly - 30) * N + (lx - 1)] = GLASS[6];
  }, ALU_D, ALU_L);

  // Recessed monitor bezel frame & tactile call button base
  part(staticBuf, () => {
    rrect(sx - 3, sy - 3, sw + 6, sh + 6, 5, (x, y, i, j) => {
      if (j < 2 || i < 2) return BARREL[0];
      if (j > sh + 3 || i > sw + 3) return ALU[7];
      return BARREL[2];
    });
  }, ALU_D, ALU_L);

  // Tactile call / talk button on bottom-right
  part(staticBuf, () => {
    rrect(94, 110, 32, 14, 5, (x, y, i, j) => {
      let lum = 0.68 - j / 14 * 0.36 - i / 32 * 0.14;
      if (j <= 1) lum += 0.22;
      if (j >= 12) lum -= 0.25;
      return pick(ALU, lum, x, y, 0.35);
    });
    // Crisp tiny blue bell glyph centered on button
    const bx = 110, by = 117;
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) <= (j >= 1 ? 2 : 1) || (j === -2 && i === 0)) {
          staticBuf[(by + j) * N + (bx + i)] = LCD[5];
        }
      }
    }
    staticBuf[(by + 3) * N + bx] = LCD[6];
  }, ALU_D, ALU_L);

  // Precompute base static LCD graphic (doorway frame + visitor silhouette + grid)
  const lcdBase = new Uint32Array(sw * sh);
  for (let j = 0; j < sh; j++) {
    for (let i = 0; i < sw; i++) {
      let col = LCD[1];
      if (i % 12 === 0 || j % 12 === 0) col = LCD[0];
      // Doorway frame outline
      if (i >= 12 && i <= 43 && j >= 9 && j <= 50) {
        if (i === 12 || i === 43 || j === 9 || j === 50) col = LCD[2];
      }
      // Subtle visitor head & shoulders silhouette
      const hd = Math.hypot((i - 28) / 7.5, (j - 22) / 7.8);
      if (hd <= 1.0) col = LCD[2];
      if (j >= 31 && j <= 47 && Math.abs(i - 28) <= 10.5 + (j - 31) * 0.16) col = LCD[2];
      // Crisp targeting corner brackets
      const br = (i >= 4 && i <= 9 && (j === 4 || j === 53)) || (i >= 46 && i <= 51 && (j === 4 || j === 53)) ||
                 (j >= 4 && j <= 9 && (i === 4 || i === 51)) || (j >= 48 && j <= 53 && (i === 4 || i === 51));
      if (br) col = LCD[4];
      // Diagonal glass reflection strip
      const refD = i + j;
      if (refD >= 6 && refD <= 18 && ((refD & 3) === 0 || refD <= 12)) col = LCD[3];
      lcdBase[j * sw + i] = col;
    }
  }

  function render(f) {
    main.set(staticBuf);
    const ph = f / PERIOD * Math.PI * 2;
    const scanPos = ((f + 10) % 24) / 24;
    const scanY = Math.floor(scanPos * sh);
    const ledGlow = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Live LCD display with sweeping blue scanline & phosphor trail
    for (let j = 0; j < sh; j++) {
      const rowOff = (sy + j) * N + sx;
      const dy = j - scanY;
      for (let i = 0; i < sw; i++) {
        let col = lcdBase[j * sw + i];
        if (dy === 0) col = LCD[7];
        else if (dy === -1) col = LCD[6];
        else if (dy === -2 || dy === -3) col = LCD[5];
        else if (dy >= -7 && dy <= -4 && col === LCD[1]) col = LCD[3];
        else if (dy >= -11 && dy <= -8 && col === LCD[1] && ((i + j) & 1) === 0) col = LCD[2];
        // Tiny pulsing status dot in upper-right corner of monitor
        if (j >= 5 && j <= 7 && i >= 44 && i <= 49) {
          col = ledGlow > 0.55 ? LED[4] : LED[2];
        }
        main[rowOff + i] = col;
      }
    }

    // 2. Subtle animated glint across convex glass camera lens
    const rx = Math.round(lx - 4.8 + Math.sin(ph) * 2.0);
    const ry = Math.round(ly - 4.8);
    main[ry * N + rx] = WHT;
    main[ry * N + (rx + 1)] = GLASS[7];
    main[(ry - 1) * N + (rx + 1)] = GLASS[7];
    main[(ry + 1) * N + (rx - 1)] = GLASS[6];

    // 3. Pulsing emerald green standby LED bezel & jewel lamp
    const ex = 80, ey = 117;
    for (let j = -6; j <= 6; j++) {
      for (let i = -6; i <= 6; i++) {
        const d = Math.hypot(i, j);
        if (d > 5.8) continue;
        if (d > 4.2) {
          main[(ey + j) * N + (ex + i)] = i + j < 0 ? BARREL[1] : ALU[7];
        } else {
          let l = 0.25 + ledGlow * 0.65 - (d / 4.2) * 0.38;
          if (i <= -1 && j <= -1) l += 0.22;
          main[(ey + j) * N + (ex + i)] = pick(LED, l, ex + i, ey + j, 0.35);
        }
      }
    }
    if (ledGlow > 0.62) {
      main[(ey - 1) * N + (ex - 1)] = WHT;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_door_peephole_cam_hi;
},
function(){
const mountain_funicular_car_hi = (() => {
  // 斜めに傾いた赤い急坂ケーブル車　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated rich industrial & alpine transit palettes
  const STEEL = R("#221e2b", "#332e3f", "#484256", "#615b72", "#7e7992", "#9f9bb2", "#c4c2d4", "#e6e6f0");
  const WOOD = R("#2a1813", "#42271d", "#5c3726", "#7a4a31", "#986040");
  const RED = R("#3e0b16", "#5e1220", "#821a26", "#a8242c", "#ca3331", "#e44a3d", "#f66c51", "#ff9672", "#ffc4a2");
  const RED_D = rgb("#340a14"), RED_L = rgb("#882428");
  const CREAM = R("#7e736d", "#9f9389", "#bfb5a8", "#dad1c2", "#eee7d8", "#f9f5ea", "#fffef8");
  const GOLD = R("#6e4210", "#9c6318", "#c88922", "#ebae36", "#ffd45c", "#ffeba0", "#fffbe0");
  const PANE = R("#112136", "#1b3656", "#275178", "#3b729e", "#5b9ac2", "#8bc4e2", "#c4eaf8", "#f0fcff");
  const IRON = R("#161420", "#262434", "#3b394e", "#56546e", "#767692", "#a2a3bc");
  const IRON_D = rgb("#14121d"), IRON_L = rgb("#4c4962");
  const WHT = rgb("#fffbe4");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) {
        const c = typeof fn === "function" ? fn(xx, yy, xx - x0, yy - y0) : fn;
        if (c) px(xx, yy, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(8, Math.floor(lo)); hi = Math.min(N - 9, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(8, Math.ceil(xs[i]));
        const x1 = Math.min(N - 9, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const rr = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      const ir = Math.ceil(r);
      if (r <= 0.6) {
        const c = typeof fn === "function" ? fn(Math.round(mx), Math.round(my), t, 0) : fn;
        px(mx, my, c);
      } else {
        for (let k = -ir; k <= ir; k++) {
          const u = k / r;
          if (Math.abs(u) > 1.05) continue;
          const xx = mx + nx * k, yy = my + ny * k;
          const c = typeof fn === "function" ? fn(xx, yy, t, u) : fn;
          if (c) px(xx, yy, c);
        }
      }
    }
  }
  function part(dst, draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          dst[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Cache static steep steel incline track, creosote sleepers & haul cable
  const trackBuf = new Uint32Array(N * N);
  part(trackBuf, () => {
    // Timber sleepers with weathered wood grain
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const sx = 21 + t * 119;
      const sy = 134 - t * 83;
      seg(sx - 3, sy + 2, sx + 9, sy + 12, 2.2, (x, y, tt, u) => {
        const grain = (hash2(Math.round(x), Math.round(y)) - 0.5) * 0.14;
        return pick(WOOD, (i % 2 === 0 ? 0.62 : 0.46) - u * 0.28 + grain, Math.round(x), Math.round(y), 0.35);
      });
    }
    // Steel incline I-beam girder with rivets
    seg(19, 138, 141, 52, 4.2, (x, y, t, u) => {
      if (u < -0.58) return STEEL[7];
      if (u < -0.15) return STEEL[5];
      if (u < 0.25) return STEEL[2];
      return pick(STEEL, 0.22 - u * 0.15, Math.round(x), Math.round(y), 0.35);
    });
    // Rivet highlights along web
    for (let i = 1; i < 16; i++) {
      const t = i / 16;
      const rx = 20 + t * 120, ry = 138 - t * 85;
      trackBuf[Math.round(ry) * N + Math.round(rx)] = STEEL[6];
    }
    // Upper rail contact gleaming lip
    seg(19, 133, 141, 47, 1.0, STEEL[7]);
    // Parallel steel traction haul cable
    seg(21, 129, 141, 44, 0.8, (x, y, t) => ((Math.floor(t * 48) & 1) === 0 ? STEEL[6] : STEEL[4]));
  }, IRON_D, IRON_L);

  function sparkle(x, y, r, core, halo) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) >= r - 1 ? halo : core;
      if (x + k >= 8 && x + k <= N - 9) main[y * N + (x + k)] = c;
      if (y + k >= 8 && y + k <= N - 9) main[(y + k) * N + x] = c;
    }
  }

  function render(f) {
    main.set(trackBuf);
    const ph = f / PERIOD * Math.PI * 2;
    const travel = Math.sin(ph) * 8.4;
    const ux = 119 / Math.hypot(119, 83);
    const uy = -83 / Math.hypot(119, 83);
    const cx = Math.round(80 + ux * travel);
    const cy = Math.round(82 + uy * travel);
    const glintPos = (f % 36) / 36;
    const spokeAng = travel * 0.45;

    // 1. Slanted steel undercarriage wedge bogie & flanged rolling wheels
    part(main, () => {
      poly([
        [cx - 42, cy + 28],
        [cx + 43, cy - 28],
        [cx + 46, cy - 12],
        [cx - 38, cy + 41]
      ], (x, y) => {
        const truss = Math.abs(Math.sin((x + y * 0.7) * 0.35)) < 0.14 ? 0.14 : 0;
        const lum = (y > cy + 6 ? 0.18 : 0.32) + truss;
        return pick(IRON, lum, x, y, 0.35);
      });
      // Twin flanged steel wheels resting on rail
      for (const [wx, wy] of [[cx - 24, cy + 34], [cx + 29, cy - 3]]) {
        oval(wx, wy, 9.2, 9.2, (x, y, u, v) => {
          const d = Math.hypot(u, v);
          if (d > 0.78) return pick(IRON, 0.25 - u * 0.16 - v * 0.18, x, y, 0.3);
          if (d > 0.56) return pick(IRON, 0.55 - u * 0.24 - v * 0.28, x, y, 0.3);
          return IRON[1];
        });
        // Rotating hub spokes
        for (let s = 0; s < 4; s++) {
          const a = spokeAng + s * Math.PI * 0.5;
          seg(wx, wy, wx + Math.cos(a) * 5.2, wy + Math.sin(a) * 5.2, 0.6, IRON[5]);
        }
        oval(wx, wy, 2.0, 2.0, IRON[4]);
      }
    }, IRON_D, IRON_L);

    // 2. Three stepped red funicular compartments matching the alpine slope
    const tiers = [
      { x: cx - 44, y: cy - 6,  w: 32, h: 42 },
      { x: cx - 15, y: cy - 25, w: 32, h: 42 },
      { x: cx + 14, y: cy - 44, w: 32, h: 42 }
    ];
    part(main, () => {
      for (let idx = 0; idx < tiers.length; idx++) {
        const t = tiers[idx];
        // Lower painted crimson body panel with subtle brushed sheen & rivets
        rect(t.x, t.y + 20, t.w, t.h - 19, (x, y, i, j) => {
          const tex = (sNoise(x * 0.25, y * 0.25) - 0.5) * 0.05;
          const l = 0.74 - j / 24 * 0.44 + (idx === 2 && i > 22 ? -0.14 : 0) + (i < 3 ? 0.10 : 0) + tex;
          return pick(RED, l, x, y, 0.45);
        });
        // Recessed vertical panel seam & gold waist stripe
        rect(t.x, t.y + 20, t.w, 4, (x, y, i, j) => pick(CREAM, j === 0 ? 0.90 : j === 3 ? 0.42 : 0.72, x, y, 0.3));
        rect(t.x, t.y + 24, t.w, 2, (x, y, i, j) => j === 0 ? GOLD[4] : GOLD[2]);
        // Small crisp rivet dots under gold band
        for (let i = 4; i < t.w - 2; i += 6) {
          main[(t.y + 27) * N + (t.x + i)] = RED[1];
          main[(t.y + 39) * N + (t.x + i)] = RED[1];
        }
        // Upper sash surround pillars
        rect(t.x, t.y, t.w, 20, (x, y, i, j) => {
          const l = i < 4 ? 0.72 : i > t.w - 5 ? 0.32 : 0.52 - j * 0.008;
          return pick(RED, l, x, y, 0.4);
        });
        // Rounded dark frame inside pillar holding large panoramic glass pane
        rect(t.x + 4, t.y + 2, t.w - 8, 16, (x, y, i, j) => {
          if (i === 0 || j === 0 || i === t.w - 9 || j === 15) return IRON[1];
          // Sky reflection + subtle warm passenger seat back silhouette
          let l = 0.56 - j / 16 * 0.38;
          if (j >= 10 && i >= 3 && i <= t.w - 12 && (i % 7 < 4)) l -= 0.14;
          // Diagonal sky highlight & animated traveling glint
          if (i + j <= 10) l += 0.24;
          const gp = glintPos * 108 - 16;
          const gd = Math.abs((x - (cx - 44)) + j * 0.55 - gp);
          if (gd < 2.2) return PANE[7];
          if (gd < 4.5) l += 0.26;
          return pick(PANE, l, x, y, 0.35);
        });
        // Thin brass pane sash mullion across upper third
        rect(t.x + 5, t.y + 6, t.w - 10, 1, GOLD[3]);
        // Cream curved overhanging roof with subtle drip gutter
        rect(t.x - 2, t.y - 7, t.w + 4, 7, (x, y, i, j) => {
          let l = j < 2 ? 0.90 : j < 4 ? 0.68 : j < 6 ? 0.44 : 0.26;
          if (i < 2 || i > t.w + 1) l -= 0.18;
          return pick(CREAM, l, x, y, 0.35);
        });
        // Soften top roof corners
        main[(t.y - 7) * N + (t.x - 2)] = 0;
        main[(t.y - 7) * N + (t.x + t.w + 1)] = 0;
        // Central compartment sliding door seam & gold grab handles
        if (idx === 1) {
          seg(t.x + 16, t.y + 2, t.x + 16, t.y + 40, 0.8, RED[0]);
          rect(t.x + 12, t.y + 26, 2, 6, GOLD[4]);
          rect(t.x + 18, t.y + 26, 2, 6, GOLD[3]);
        }
        // Brass car number badge on lower left car
        if (idx === 0) {
          rect(t.x + 10, t.y + 29, 12, 7, (x, y, i, j) => (i === 0 || j === 0 || i === 11 || j === 6) ? GOLD[1] : GOLD[4]);
          rect(t.x + 14, t.y + 31, 4, 3, RED[1]);
        }
      }
      // Roof ventilation cowling on middle tier
      rect(tiers[1].x + 7, tiers[1].y - 12, 18, 5, (x, y, i, j) => pick(CREAM, j < 2 ? 0.88 : 0.48, x, y, 0.3));
      rect(tiers[1].x + 9, tiers[1].y - 9, 14, 2, IRON[1]);
      // Front/rear cast iron bumpers
      rect(tiers[0].x - 5, tiers[0].y + 32, 5, 8, (x, y, i, j) => pick(IRON, 0.55 - j * 0.05, x, y, 0.3));
      rect(tiers[2].x + tiers[2].w, tiers[2].y + 32, 5, 8, (x, y, i, j) => pick(IRON, 0.45 - j * 0.05, x, y, 0.3));
      // Warm glowing round brass headlight on upper leading end
      const lx = tiers[2].x + tiers[2].w - 1;
      const ly = tiers[2].y + 27;
      oval(lx, ly, 5.2, 5.2, (x, y, u, v) => pick(GOLD, Math.hypot(u, v) > 0.72 ? 0.35 : 0.85 - Math.hypot(u, v) * 0.4, x, y, 0.3));
      oval(lx, ly, 2.6, 2.6, WHT);
    }, RED_D, RED_L);

    // 3. Soft glints at headlight & roof/pane sweep
    const tw1 = (f + 6) % PERIOD;
    if (tw1 < 10) sparkle(tiers[2].x + tiers[2].w + 1, tiers[2].y + 27, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][tw1], WHT, GOLD[4]);
    const tw2 = (f + 30) % PERIOD;
    if (tw2 < 8) sparkle(tiers[1].x + 8, tiers[1].y - 7, [0, 2, 3, 4, 2, 1, 0, 0][tw2], PANE[7], PANE[5]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mountain_funicular_car_hi;
},
function(){
const airport_windsock_pole_hi = (() => {
  // 風向きを示す赤白縞の吹き流し柱　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated aviation hardware & ripstop fabric palettes
  const POLE = R("#384158", "#505b74", "#6e7a94", "#8e9ab4", "#aeb9cf", "#cfd8e8", "#e8eef7", "#f8fbff");
  const POLE_D = rgb("#283044"), POLE_L = rgb("#64708a");
  const CONC = R("#383644", "#4d4b5c", "#666578", "#828196", "#9f9eb0", "#bcbbc9", "#d4d4de");
  const CONC_D = rgb("#282632"), CONC_L = rgb("#6d6c80");
  const RED = R("#460d19", "#6a1422", "#901e29", "#b62a30", "#d43a38", "#ea5448", "#f77a63", "#ffa98e", "#ffd2bf");
  const RED_D = rgb("#3a0b15"), RED_L = rgb("#9d2c2e");
  const WHT = R("#6d748a", "#8a92a8", "#a9b0c4", "#c7cddc", "#dfe4ef", "#f0f3f9", "#ffffff");
  const WHT_D = rgb("#4e566c"), WHT_L = rgb("#8d96ad");
  const LAMP = R("#a84214", "#e07222", "#ffaa42", "#ffe680", "#fffbe4");
  const WIND_A = rgb("#8ecfe8"), WIND_B = rgb("#dcf6ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) {
        const c = typeof fn === "function" ? fn(xx, yy, xx - x0, yy - y0) : fn;
        if (c) px(xx, yy, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const rr = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      const ir = Math.ceil(r);
      if (r <= 0.6) {
        const c = typeof fn === "function" ? fn(Math.round(mx), Math.round(my), t, 0) : fn;
        px(mx, my, c);
      } else {
        for (let k = -ir; k <= ir; k++) {
          const u = k / r;
          if (Math.abs(u) > 1.05) continue;
          const xx = mx + nx * k, yy = my + ny * k;
          const c = typeof fn === "function" ? fn(xx, yy, t, u) : fn;
          if (c) px(xx, yy, c);
        }
      }
    }
  }
  function part(dst, draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          dst[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pre-rendered static mast, concrete foundation & steel swivel frame
  const poleX = 34;
  const staticBuf = new Uint32Array(N * N);

  part(staticBuf, () => {
    // Weathered aggregate concrete plinth base
    rect(19, 134, 34, 13, (x, y, i, j) => {
      const speck = (hash2(x, y) - 0.5) * 0.16;
      const topLip = j <= 2 ? 0.24 : j >= 10 ? -0.22 : 0;
      const side = i < 4 ? 0.10 : i > 28 ? -0.20 : 0;
      return pick(CONC, 0.54 + topLip + side + speck, x, y, 0.45);
    });
    // Steel anchor bolts & washers
    for (const bx of [23, 47]) {
      rect(bx, 135, 3, 2, POLE[1]);
      staticBuf[135 * N + bx] = POLE[7];
    }
    // Flanged base collar & gussets
    rect(26, 122, 20, 12, (x, y, i, j) => {
      const lum = 0.80 - Math.abs(i - 6) / 14 * 0.55 - j * 0.015;
      return pick(POLE, lum, x, y, 0.4);
    });
    // Tall slender white painted steel mast with cylindrical shading & aviation marker band
    rect(poleX - 3, 30, 10, 93, (x, y, i, j) => {
      const u = i / 9;
      if (j >= 62 && j <= 69) {
        return pick(RED, 0.78 - u * 0.58 + (u < 0.22 ? 0.14 : 0), x, y, 0.35);
      }
      if (j >= 56 && j <= 61) {
        return pick(WHT, 0.90 - u * 0.52, x, y, 0.3);
      }
      const joint = (j === 30 || j === 61) ? -0.22 : 0;
      return pick(POLE, 0.86 - u * 0.58 + (u < 0.22 ? 0.12 : 0) + joint, x, y, 0.38);
    });
    // Top swivel collar cap
    rect(poleX - 5, 27, 14, 5, (x, y, i, j) => pick(POLE, j < 2 ? 0.88 : 0.48 - i * 0.03, x, y, 0.35));
    // Support frame yoke & rigid wire struts connecting mast to mouth hoop
    seg(poleX + 5, 34, 53, 30, 1.3, POLE[5]);
    seg(poleX + 5, 46, 51, 46, 1.3, POLE[4]);
    seg(poleX + 5, 58, 53, 62, 1.3, POLE[2]);
    // Steel swivel hoop ring
    oval(53, 46, 5.2, 19.6, (x, y, u, v) => {
      if (Math.hypot(u, v) < 0.65) return 0;
      return pick(POLE, 0.62 - u * 0.25 - v * 0.28, x, y, 0.35);
    });
    // Dark inner hoop mouth interior
    oval(53, 46, 3.4, 16.4, RED[0]);
  }, POLE_D, POLE_L);

  function render(f) {
    main.set(staticBuf);
    const ph = f / PERIOD * Math.PI * 2;

    // 1. Pulsing aviation obstruction beacon atop the mast
    const lampPulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const lx = poleX + 1, ly = 23;
    part(main, () => {
      oval(lx, ly, 3.6, 3.8, (x, y, u, v) => pick(LAMP, 0.52 + lampPulse * 0.38 - Math.hypot(u, v) * 0.35, x, y, 0.3));
      main[(ly - 1) * N + (lx - 1)] = LAMP[4];
    }, POLE_D, LAMP[2]);
    if (lampPulse > 0.72) {
      for (let k = 1; k <= 4; k++) {
        const c = k <= 2 ? LAMP[4] : LAMP[3];
        main[ly * N + (lx - 4 - k)] = c;
        main[ly * N + (lx + 4 + k)] = c;
        main[(ly - 4 - k) * N + lx] = c;
      }
    }

    // 2. Five-band red & white ripstop nylon windsock fluttering in strong wind
    const sockX0 = 53;
    const sockLen = 92; // x: 53..145
    part(main, () => {
      for (let i = 0; i <= sockLen; i++) {
        const t = i / sockLen;
        const x = sockX0 + i;
        // Expanding sinusoidal wave travel toward narrow open trailing tip
        const amp = 2.4 + t * 14.0;
        const droop = t * t * 7.2;
        const wave = Math.sin(t * 5.4 - ph * 3.0) * amp;
        const ripple = Math.sin(t * 12.2 - ph * 6.0) * (0.9 + t * 3.4);
        const cy = 46 + droop + wave + ripple;
        const puff = Math.sin(t * 7.2 - ph * 3.0) * (1.4 + t * 1.2);
        const halfH = Math.max(6.2, 20.4 - t * 13.0 + puff);
        const band = Math.min(4, Math.floor(t * 5));
        const isRed = (band % 2 === 0);
        const ramp = isRed ? RED : WHT;
        const bandFrac = t * 5 - Math.floor(t * 5);
        const isSeam = band > 0 && bandFrac < 0.055;
        const slopeShade = Math.cos(t * 5.4 - ph * 3.0) * 0.16 * t;
        const y0 = Math.max(8, Math.floor(cy - halfH));
        const y1 = Math.min(N - 9, Math.ceil(cy + halfH));

        for (let y = y0; y <= y1; y++) {
          const v = (y - (cy - halfH)) / Math.max(1, halfH * 2);
          // Ripstop grid weave texture + cylindrical nylon highlight
          const ripstop = ((x & 3) === 0 || (y & 3) === 0) ? 0.045 : 0;
          const sheen = Math.exp(-Math.pow((v - 0.24) / 0.16, 2)) * 0.18;
          let lum = 0.86 - v * 0.72 + sheen + slopeShade + ripstop;
          if (isSeam) lum -= 0.28;
          // Slight reinforced mouth cuff hem & metal eyelet dots
          if (i < 3) {
            if (y % 7 === 0) px(x, y, POLE[6]);
            else px(x, y, POLE[2]);
            continue;
          }
          // Subtle stitched hem at trailing tip
          if (i > sockLen - 3) lum -= 0.12;
          px(x, y, pick(ramp, lum, x, y, 0.48));
        }
      }
      // Deep shaded throat opening visible inside front mouth ellipse
      oval(sockX0, 46, 3.0, 15.8, RED[0]);
      // Crisp bright metal hoop lip overlapping mouth edge
      for (let y = 28; y <= 64; y++) {
        if (Math.abs(y - 46) >= 16.2) px(sockX0, y, POLE[6]);
      }
    }, RED_D, WHT_L);

    // 3. Crisp brisk airflow streaks streaming past the fluttering tail
    for (let k = 0; k < 3; k++) {
      const wf = (f + k * 16) % PERIOD;
      if (wf < 20) {
        const t = wf / 20;
        const sx = 114 + Math.round(t * 28);
        const sy = 20 + k * 29 + Math.round(Math.sin(t * Math.PI * 2 + k) * 3.0);
        const len = 10 + Math.round(Math.sin(t * Math.PI) * 8);
        for (let j = 0; j < len; j++) {
          const xx = sx + j;
          if (xx >= 8 && xx <= N - 10) {
            main[sy * N + xx] = j < len - 4 ? WIND_B : WIND_A;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return airport_windsock_pole_hi;
},
function(){
const kite_reel_spool_play_hi = (() => {
  // 糸を巻き取る木製凧糸巻き　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.48) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated warm hardwood, braided crimson cord & brass palettes
  const WOOD = R("#30180d", "#4a2716", "#68391f", "#884e2a", "#a86839", "#c7854b", "#e1a566", "#f2c688", "#fce3ad");
  const WOOD_D = rgb("#2b150b"), WOOD_L = rgb("#7e4c2a");
  const CORD = R("#3e0a15", "#601120", "#861b29", "#ac2630", "#cc3637", "#e44c44", "#f6705c", "#ff9e86", "#ffd2c2");
  const CORD_D = rgb("#320811"), CORD_L = rgb("#9d2c2e");
  const BRASS = R("#5a3b18", "#8f6224", "#c49034", "#ebbd4e", "#ffe280", "#fff7c8");
  const WHT = rgb("#fffbe4");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(8, Math.floor(lo)); hi = Math.min(N - 9, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(8, Math.ceil(xs[i]));
        const x1 = Math.min(N - 9, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const rr = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      const ir = Math.ceil(r);
      if (r <= 0.6) {
        const c = typeof fn === "function" ? fn(Math.round(mx), Math.round(my), t, 0) : fn;
        px(mx, my, c);
      } else {
        for (let k = -ir; k <= ir; k++) {
          const u = k / r;
          if (Math.abs(u) > 1.05) continue;
          const xx = mx + nx * k, yy = my + ny * k;
          const c = typeof fn === "function" ? fn(xx, yy, t, u) : fn;
          if (c) px(xx, yy, c);
        }
      }
    }
  }
  function part(draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          main[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function hexPts(cx, cy, r, ang) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = ang + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r * 0.96, cy + Math.sin(a) * r]);
    }
    return pts;
  }

  // Precompute wood grain noise & hash tables once at init so per-frame render stays fast (<1.1ms)
  const grainLUT = new Float32Array(256 * 256);
  const fiberLUT = new Float32Array(256 * 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const lx = x - 128, ly = y - 128;
      grainLUT[y * 256 + x] = Math.sin(ly * 0.34 + sNoise(lx * 0.08, ly * 0.08) * 3.8) * 0.085;
      fiberLUT[y * 256 + x] = (hash2(lx, Math.round(ly * 0.35)) - 0.5) * 0.04;
    }
  }

  // Organic wood grain pattern rotating cleanly with the wooden reel face
  function woodShade(x, y, cx, cy, cs, sn, baseLum) {
    const dx = x - cx, dy = y - cy;
    const lx = Math.max(-128, Math.min(127, Math.round(dx * cs - dy * sn))) + 128;
    const ly = Math.max(-128, Math.min(127, Math.round(dx * sn + dy * cs))) + 128;
    const idx = ly * 256 + lx;
    return pick(WOOD, baseLum + grainLUT[idx] + fiberLUT[idx], x, y, 0.45);
  }

  function render(f) {
    const ph = f / PERIOD * Math.PI * 2;
    const rot = ph;
    const cs = Math.cos(-rot), sn = Math.sin(-rot);
    const fx = 67, fy = 91;
    const bx = 89, by = 69;
    const R_HEX = 47.0;

    // 1. Rear hexagonal hardwood flange
    part(() => {
      const backOuter = hexPts(bx, by, R_HEX, rot);
      poly(backOuter, (x, y) => {
        const l = 0.24 + (by + R_HEX - y) / (R_HEX * 2) * 0.34 + (bx + R_HEX - x) / (R_HEX * 2) * 0.18;
        return woodShade(x, y, bx, by, cs, sn, l);
      });
      for (let i = 0; i < 6; i++) {
        const a = backOuter[i], b = backOuter[(i + 1) % 6];
        seg(a[0], a[1], b[0], b[1], 1.1, (a[1] + b[1]) * 0.5 < by ? WOOD[5] : WOOD[1]);
      }
    }, WOOD_D, WOOD_L);

    // 2. Thick cylindrical spool of glossy wound crimson kite cord
    part(() => {
      poly([
        [fx - 25, fy - 29],
        [bx - 25, by - 29],
        [bx + 29, by + 26],
        [fx + 29, fy + 26]
      ], (x, y) => {
        const u = (x - fx) * 0.71 + (y - fy) * 0.70;
        const v = -(x - fx) * 0.70 + (y - fy) * 0.71;
        // Helical wrapped twine coils visibly winding with rotation
        const strand = Math.sin((u + f * 1.15) * 0.85);
        const ridge = strand * 0.16;
        const twist = Math.sin((v * 0.9 - u * 0.5)) * 0.04;
        const curve = 0.74 - (v + 38) / 76 * 0.58;
        return pick(CORD, curve + ridge + twist, x, y, 0.45);
      });
      // Glossy cylindrical highlight band along top curve of coiled cord
      seg(fx - 17, fy - 20, bx - 17, by - 20, 3.0, (x, y, t, u) => Math.abs(u) < 0.45 ? CORD[8] : CORD[6]);
    }, CORD_D, CORD_L);

    // 3. Taut bright crimson string angling cleanly up-right to swivel ring
    const twang = Math.sin(ph * 4) * 1.2;
    const tipX = 143, tipY = 23 + twang;
    part(() => {
      seg(bx + 15, by - 22, tipX, tipY, 0.9, (x, y, t) => {
        const gt = (f % 16) / 16;
        return Math.abs(t - gt) < 0.08 ? CORD[8] : (t > 0.65 ? CORD[6] : CORD[5]);
      });
      // Brass swivel loop & grommet at kite-line end
      oval(tipX, tipY, 4.2, 4.2, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.48) return 0;
        return pick(BRASS, 0.68 - u * 0.28 - v * 0.28, x, y, 0.3);
      });
      px(tipX - 2, tipY - 2, WHT);
    }, CORD_D, BRASS[3]);

    // 4. Front hexagonal hardwood flange with 6 beveled cutouts revealing wound cord
    part(() => {
      const outer = hexPts(fx, fy, R_HEX, rot);
      poly(outer, (x, y) => {
        const l = 0.36 + (fy + R_HEX - y) / (R_HEX * 2) * 0.38 + (fx + R_HEX - x) / (R_HEX * 2) * 0.18;
        return woodShade(x, y, fx, fy, cs, sn, l);
      });
      // 6 crisp sector cutouts showing scrolling red kite cord inside
      for (let i = 0; i < 6; i++) {
        const a0 = rot + i * Math.PI / 3 + 0.155;
        const a1 = rot + (i + 1) * Math.PI / 3 - 0.155;
        const rIn = 14.5, rOut = 33.2;
        const wPts = [
          [fx + Math.cos(a0) * rIn * 0.96, fy + Math.sin(a0) * rIn],
          [fx + Math.cos(a0) * rOut * 0.96, fy + Math.sin(a0) * rOut],
          [fx + Math.cos(a1) * rOut * 0.96, fy + Math.sin(a1) * rOut],
          [fx + Math.cos(a1) * rIn * 0.96, fy + Math.sin(a1) * rIn]
        ];
        poly(wPts, (x, y) => {
          const coil = Math.sin(((x - fx) * 0.70 + (y - fy) * 0.70 + f * 1.4) * 0.85) * 0.18;
          const lum = 0.56 - (y - fy) / 52 * 0.32 + coil;
          return pick(CORD, lum, x, y, 0.45);
        });
        // Dark beveled inner cutout lip framing each opening
        seg(wPts[0][0], wPts[0][1], wPts[1][0], wPts[1][1], 0.6, WOOD[0]);
        seg(wPts[1][0], wPts[1][1], wPts[2][0], wPts[2][1], 0.6, WOOD[1]);
        seg(wPts[2][0], wPts[2][1], wPts[3][0], wPts[3][1], 0.6, WOOD[0]);
        seg(wPts[3][0], wPts[3][1], wPts[0][0], wPts[0][1], 0.6, WOOD[0]);
      }
      // Chamfered outer rim edge highlights
      for (let i = 0; i < 6; i++) {
        const a = outer[i], b = outer[(i + 1) % 6];
        seg(a[0], a[1], b[0], b[1], 1.2, (a[1] + b[1]) * 0.5 < fy ? WOOD[7] : WOOD[2]);
      }
      // Turned center wooden hub boss & domed brass axle pin
      oval(fx, fy, 12.8, 12.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return woodShade(x, y, fx, fy, cs, sn, 0.24 + 0.62 * Math.max(0, -0.4 * u - 0.5 * v + 0.72 * z));
      });
      oval(fx, fy, 5.6, 5.6, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(BRASS, 0.16 + 0.80 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, 0.3);
      });
      oval(fx - 1.6, fy - 1.6, 1.4, 1.2, WHT);
    }, WOOD_D, WOOD_L);

    // 5. Rotating crank handle & glossy lacquered red grip knob
    const hAng = rot + 0.30;
    const hx = fx + Math.cos(hAng) * 33.5;
    const hy = fy + Math.sin(hAng) * 33.5;
    part(() => {
      // Turned brass/wood collar shaft
      seg(hx, hy, hx - 9.5, hy + 9.5, 2.8, (x, y, t, u) => pick(WOOD, 0.60 - u * 0.34, Math.round(x), Math.round(y), 0.35));
      // Glossy red knob ball
      oval(hx - 10, hy + 10, 9.2, 9.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const key = Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
        return pick(CORD, 0.14 + 0.82 * key, x, y, 0.42);
      });
      oval(hx - 13, hy + 6.5, 2.6, 1.8, WHT);
    }, CORD_D, CORD_L);

    // 6. Subtle tension glint twinkling at the brass swivel ring
    const tw = (f + 12) % PERIOD;
    if (tw < 8) {
      const r = [0, 2, 4, 3, 2, 1, 0, 0][tw];
      const sx = Math.round(tipX), sy = Math.round(tipY);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) >= r - 1 ? BRASS[4] : WHT;
        if (sx + k >= 8 && sx + k <= N - 9) main[sy * N + (sx + k)] = c;
        if (sy + k >= 8 && sy + k <= N - 9) main[(sy + k) * N + sx] = c;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kite_reel_spool_play_hi;
},
function(){
const fig_milk_smoothie_jar_hi = (() => {
  // 果肉がマーブルのイチジクミルク　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sNoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // Precompute marble warp noise LUT for fast per-frame rendering
  const nWarpLut = new Float32Array(N * N);
  for (let y = 66; y <= 136; y++) {
    const t = (y - 73) / 63;
    for (let x = 43; x <= 111; x++) {
      const u = (x - 77) / 34;
      nWarpLut[y * N + x] = (sNoise(u * 2.4 + 1.2, t * 4.5) - 0.5) * 0.55;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.48) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated glass, milk, jammy fig puree, straw & skin palettes
  const GLASS = R("#38516e", "#587696", "#7e9fba", "#aac7dc", "#cfe5f2", "#eaf6fc", "#ffffff");
  const GLASS_D = rgb("#2b3e58"), GLASS_L = rgb("#6986a4");
  const MILK = R("#9f90a2", "#bfb2be", "#dad0d5", "#ede6e6", "#f7f3ef", "#fffefb");
  const FIG = R("#2f0b1e", "#4e1330", "#711c43", "#962853", "#ba3a63", "#d85576", "#ec7c92", "#f9aeb8", "#ffd8dc");
  const FIG_D = rgb("#2a091b"), FIG_L = rgb("#7e2849");
  const PEEL = R("#2a162c", "#482647", "#693b5d", "#8b5672");
  const SEED = R("#d4a44a", "#f4d478", "#fff5c8");
  const STRAW = R("#580e1c", "#841826", "#b22430", "#d8383c", "#f25b54", "#ff9080", "#ffdcd4");
  const STRAW_D = rgb("#480b18"), STRAW_L = rgb("#a63038");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) {
        const c = typeof fn === "function" ? fn(xx, yy, xx - x0, yy - y0) : fn;
        if (c) px(xx, yy, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(8, Math.floor(lo)); hi = Math.min(N - 9, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(8, Math.ceil(xs[i]));
        const x1 = Math.min(N - 9, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const rr = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      const ir = Math.ceil(r);
      if (r <= 0.6) {
        const c = typeof fn === "function" ? fn(Math.round(mx), Math.round(my), t, 0) : fn;
        px(mx, my, c);
      } else {
        for (let k = -ir; k <= ir; k++) {
          const u = k / r;
          if (Math.abs(u) > 1.05) continue;
          const xx = mx + nx * k, yy = my + ny * k;
          const c = typeof fn === "function" ? fn(xx, yy, t, u) : fn;
          if (c) px(xx, yy, c);
        }
      }
    }
  }
  function part(draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          main[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Suspended crunchy fig achenes/seeds visible through the marbled jam
  const jarSeeds = [
    [-22, 118], [-9, 126], [8, 122], [22, 116], [-15, 96], [15, 92], [1, 130],
    [-25, 108], [26, 125], [-4, 112], [19, 105], [-18, 86], [7, 84], [-1, 99]
  ];

  function sparkle(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) >= r - 1 ? FIG[8] : WHT;
      if (x + k >= 8 && x + k <= N - 9) main[y * N + (x + k)] = c;
      if (y + k >= 8 && y + k <= N - 9) main[(y + k) * N + x] = c;
    }
  }

  function render(f) {
    const ph = f / PERIOD * Math.PI * 2;
    const cx = 77;
    const slosh = Math.sin(ph * 2) * 3.8;
    const gleamX = cx - 34 + (f / PERIOD) * 70;

    // 1. Glossy candy-red straw rising cleanly up-right from jar mouth
    const topX = 117 + Math.sin(ph * 2) * 1.4;
    const topY = 18;
    part(() => {
      seg(cx + 8, 70, topX, topY, 4.6, (x, y, t, u) => {
        const stripe = Math.floor((t * 14 + u * 0.45)) % 2 === 0;
        let l = 0.62 - u * 0.34;
        if (stripe) l += 0.14;
        if (u > -0.55 && u < -0.25) l += 0.18;
        return pick(STRAW, l, Math.round(x), Math.round(y), 0.35);
      });
      oval(topX + 1.5, topY + 2, 5.2, 3.0, STRAW[0]);
      seg(cx + 6, 68, topX - 2, topY + 2, 0.8, STRAW[6]);
    }, STRAW_D, STRAW_L);

    // 2. Clear wide-mouth mason jar body & swirling marbled fig-milk smoothie
    part(() => {
      // Rounded glass base silhouette
      oval(cx, 131, 38.5, 13.0, (x, y, u, v) => pick(GLASS, 0.56 - Math.abs(u) * 0.25 - v * 0.2, x, y, 0.35));
      // Straight heavy glass walls
      rect(cx - 39, 68, 79, 64, (x, y, i, j) => {
        const u = (x - cx) / 39;
        return Math.abs(u) > 0.88 ? GLASS[4] : GLASS[2];
      });
      // Tapered jar shoulders
      poly([
        [cx - 39, 68],
        [cx + 39, 68],
        [cx + 32, 53],
        [cx - 32, 53]
      ], (x, y) => Math.abs(x - cx) > 31 ? GLASS[4] : GLASS[2]);

      // Swirling marbled fig & creamy milk interior
      const surfBase = 73;
      const sinPh = Math.sin(ph);
      const cosPh = Math.cos(ph);
      const waveOff = sinPh * 0.5;
      const waveOffB = cosPh * 0.35;
      for (let y = surfBase - 7; y <= 136; y++) {
        const t = (y - surfBase) / 63;
        const row = y * N;
        for (let x = cx - 34; x <= cx + 34; x++) {
          const u = (x - cx) / 34;
          if (y > 128 && u * u + ((y - 128) / 9.2) * ((y - 128) / 9.2) > 1.0) continue;
          const surfY = surfBase + Math.sin(u * 2.5 + ph * 2) * slosh * 0.7;
          if (y < surfY) continue;
          const nWarp = nWarpLut[row + x];
          const waveA = Math.sin(u * 2.7 + t * 7.4 + waveOff + nWarp) * 0.34;
          const waveB = Math.cos(u * 3.2 - t * 6.0 + waveOffB + nWarp) * 0.24;
          const marble = waveA + waveB;
          const isFig = (t > 0.62 + waveA * 0.25) || (t > 0.20 && t < 0.58 && marble > 0.04) || (t > 0.34 && t < 0.48 && u > -0.15);
          const isBlush = !isFig && marble > -0.16 && t > 0.12;
          const dxG = (x - gleamX) / 5.5;
          const sheen = t > 0.2 && t < 0.9 && dxG > -2.5 && dxG < 2.5 ? Math.exp(-dxG * dxG) * 0.28 : 0;

          if (isFig) {
            const lum = 0.68 - t * 0.32 - Math.abs(u) * 0.20 + (u < -0.25 && u > -0.72 ? 0.16 : 0) + sheen;
            px(x, y, pick(FIG, lum, x, y, 0.5));
          } else if (isBlush) {
            px(x, y, pick(FIG, 0.84 - Math.abs(u) * 0.12 + sheen * 0.5, x, y, 0.45));
          } else {
            const lum = 0.92 - Math.abs(u) * 0.26 - t * 0.20 + sheen * 0.3;
            px(x, y, pick(MILK, lum, x, y, 0.42));
          }
        }
      }

      // Golden crunchy fig seeds dotted inside the translucent jam bands
      for (const [ox, oy] of jarSeeds) {
        oval(cx + ox, oy, 1.4, 1.0, oy % 2 === 0 ? SEED[2] : SEED[1]);
        main[(oy + 1) * N + (cx + ox)] = SEED[0];
      }

      // Gently undulating milk-and-fig meniscus top surface
      oval(cx, surfBase + slosh * 0.36, 33.8, 7.6, (x, y, u, v) => {
        if (Math.hypot(u + 0.18, v - 0.1) < 0.40) return pick(FIG, 0.72 - v * 0.2, x, y, 0.35);
        return pick(MILK, 0.92 - v * 0.24 - Math.abs(u) * 0.16, x, y, 0.38);
      });
      // Softly refracted red straw seen entering the liquid
      seg(cx + 8, 71, cx + 2, 81, 3.2, STRAW[5]);

      // Heavy chamfered glass base catching faint plum refraction
      oval(cx, 136, 36.2, 8.2, (x, y, u, v) => {
        if (v > 0.15) return GLASS[0];
        if (Math.abs(u) < 0.5) return GLASS[5];
        return pick(GLASS, 0.55 - Math.abs(u) * 0.22, x, y, 0.3);
      });
      // Crisp vertical studio reflections on clear curved glass
      rect(cx - 32, 74, 4, 52, (x, y, i, j) => (j > 46 || j < 4) ? GLASS[4] : GLASS[6]);
      rect(cx - 25, 78, 2, 34, GLASS[5]);
      rect(cx + 28, 76, 3, 46, GLASS[4]);

      // Thick threaded mason-jar glass screw mouth collar
      rect(cx - 34, 45, 69, 13, (x, y, i, j) => {
        const u = i / 68;
        const thread = (j === 4 || j === 9) ? -0.26 : (j === 3 || j === 8) ? 0.18 : 0;
        const l = 0.74 - Math.abs(u - 0.24) * 0.62 + thread;
        return pick(GLASS, l, x, y, 0.35);
      });
      oval(cx, 47, 35.0, 7.6, (x, y, u, v) => Math.abs(v) > 0.45 ? GLASS[5] : GLASS[2]);
      oval(cx, 47, 28.5, 4.8, GLASS[0]);
    }, GLASS_D, GLASS_L);

    // 3. Cute fresh half-cut fig slice garnished on left rim
    const fx = 46, fy = 53 + Math.sin(ph) * 1.1;
    part(() => {
      oval(fx, fy, 17.5, 15.0, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.78) return pick(PEEL, 0.72 - v * 0.42 - u * 0.18, x, y, 0.4);
        if (d > 0.63) return pick(MILK, 0.88 - d * 0.18, x, y, 0.3);
        const radial = Math.sin(Math.atan2(v, u) * 14) * 0.06;
        return pick(FIG, 0.88 - d * 0.56 + radial, x, y, 0.42);
      });
      // Tiny golden-white seeds embedded in the cut fig flesh
      const figSeeds = [[-5, -3], [2, -4], [6, 1], [3, 5], [-3, 5], [-7, 2], [0, 0], [5, -2], [-2, -6]];
      for (const [ox, oy] of figSeeds) {
        px(fx + ox, fy + oy, SEED[2]);
        px(fx + ox + 1, fy + oy + 1, SEED[0]);
      }
      oval(fx - 5, fy - 7, 2.2, 1.3, GLASS[5]);
    }, FIG_D, PEEL[2]);

    // 4. Re-draw foreground straw segment exiting smoothly above jar opening
    seg(cx + 8, 51, cx + 15, 40, 4.2, (x, y, t, u) => {
      const stripe = Math.floor(t * 2.2) % 2 === 0;
      return pick(STRAW, 0.64 - u * 0.30 + (stripe ? 0.14 : 0), Math.round(x), Math.round(y), 0.35);
    });

    // 5. Crisp sparkling light glints on the fruit glass
    const t1 = (f + 4) % PERIOD;
    if (t1 < 10) sparkle(cx - 29, 89, [0, 2, 4, 5, 4, 2, 1, 0, 0, 0][t1]);
    const t2 = (f + 26) % PERIOD;
    if (t2 < 8) sparkle(cx + 22, 118, [0, 2, 3, 4, 2, 1, 0, 0][t2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fig_milk_smoothie_jar_hi;
},
function(){
const lotus_pond_morning_mist_hi = (() => {
  // 朝霧の蓮池に咲く桃色の大輪　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated serene dawn pond palettes
  const STONE = R("#1a2422", "#283a34", "#3b5446", "#537258", "#6f926b", "#92b082");
  const RIM_D = rgb("#121b19"), RIM_L = rgb("#526c56");
  const WATER = R("#0e2034", "#152f48", "#1d4160", "#275675", "#35708f", "#4d8da8", "#79b2c6", "#c6dde6", "#f2d6de");
  const PAD = R("#0e2a1e", "#17422a", "#225c35", "#32783e", "#489548", "#65b355", "#8bce68", "#bce88b");
  const LOTUS = R("#541232", "#7e204b", "#a93464", "#cf5281", "#e8789e", "#f7a2be", "#ffc9da", "#ffedf2");
  const GOLD = R("#94580c", "#c68116", "#eab026", "#ffd654", "#fff4a4");
  const MIST = R("#b8cedc", "#cfe0ea", "#e4eff6", "#f4fafd", "#ffffff");
  const WHT = rgb("#ffffff");

  // Rounded-rectangle vignette pond mask
  const X0 = 17, X1 = 146, Y0 = 21, Y1 = 142, RAD = 22;
  const insideMask = new Uint8Array(N * N);
  const edgeDist = new Float32Array(N * N);
  for (let y = Y0 - 1; y <= Y1 + 1; y++) {
    for (let x = X0 - 1; x <= X1 + 1; x++) {
      const dx = Math.max(X0 + RAD - x, x - (X1 - RAD), 0);
      const dy = Math.max(Y0 + RAD - y, y - (Y1 - RAD), 0);
      const outside = Math.hypot(dx, dy) - RAD;
      if (outside <= 0 && x >= X0 && x <= X1 && y >= Y0 && y <= Y1) {
        insideMask[y * N + x] = 1;
        const boxEdge = Math.min(x - X0, X1 - x, y - Y0, Y1 - y);
        const cornerEdge = (dx > 0 && dy > 0) ? (RAD - Math.hypot(dx, dy)) : 99;
        edgeDist[y * N + x] = Math.min(boxEdge, cornerEdge);
      }
    }
  }

  // Pre-rendered mossy stone vignette outline and border
  const frameBuf = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (insideMask[i]) {
        const d = edgeDist[i];
        if (d < 4.2) {
          const moss = (sNoise(x * 0.25, y * 0.25) - 0.5) * 0.26;
          const lit = (y < 76 ? 0.62 : 0.26) - (d / 4.2) * 0.14 + moss;
          frameBuf[i] = pick(STONE, lit, x, y, 0.45);
        }
      } else if (insideMask[i - 1] || insideMask[i + 1] || insideMask[i - N] || insideMask[i + N]) {
        frameBuf[i] = y < 74 ? RIM_L : RIM_D;
      }
    }
  }

  function cpx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const i = y * N + x;
    if (edgeDist[i] < 4.0) return;
    main[i] = c;
  }

  // Pre-rendered lotus pad & lotus blossom stamps for ultra-fast crisp animation (<0.5ms/frm)
  function bakePad(cx, cy, rx, ry, notchAng) {
    const x0 = Math.max(X0, Math.floor(cx - rx - 3));
    const x1 = Math.min(X1, Math.ceil(cx + rx + 3));
    const y0 = Math.max(Y0, Math.floor(cy - ry - 3));
    const y1 = Math.min(Y1, Math.ceil(cy + ry + 5));
    const xs = [], ys = [], cols = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const su = (x - cx) / rx, sv = (y - (cy + 3.2)) / ry;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) {
          if (su * su + sv * sv <= 1.0) { xs.push(x); ys.push(y); cols.push(WATER[0]); }
          continue;
        }
        let ang = Math.atan2(v, u) - notchAng;
        while (ang > Math.PI) ang -= Math.PI * 2;
        while (ang < -Math.PI) ang += Math.PI * 2;
        if (Math.abs(ang) < 0.27) continue;
        if (d2 > 0.88) { xs.push(x); ys.push(y); cols.push(pick(PAD, v < 0 ? 0.82 : 0.14, x, y, 0.35)); continue; }
        const veinWave = Math.abs(Math.sin(ang * 5.5 + Math.sin(Math.sqrt(d2) * 3.0) * 0.2));
        const isVein = veinWave < 0.075 && d2 < 0.78 && d2 > 0.03;
        const cup = 0.56 - v * 0.28 - Math.sqrt(d2) * 0.18 + (sNoise(x * 0.2, y * 0.2) - 0.5) * 0.08;
        xs.push(x); ys.push(y); cols.push(isVein ? PAD[6] : pick(PAD, cup, x, y, 0.45));
      }
    }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      xs.push(Math.round(cx + dx)); ys.push(Math.round(cy + dy));
      cols.push(Math.abs(dx) + Math.abs(dy) === 0 ? PAD[7] : PAD[5]);
    }
    return { xs: Int16Array.from(xs), ys: Int16Array.from(ys), cols: Uint32Array.from(cols) };
  }

  function bakeLotus(cx, cy, scale) {
    const tmp = new Uint32Array(N * N);
    const layers = [
      { n: 8, r: 23.5 * scale, w: 9.8 * scale, base: 0.18, tip: 0.62, off: 0.2 },
      { n: 7, r: 18.0 * scale, w: 8.4 * scale, base: 0.28, tip: 0.82, off: 0.62 },
      { n: 5, r: 12.0 * scale, w: 6.4 * scale, base: 0.40, tip: 0.96, off: 0.12 }
    ];
    for (const ly of layers) {
      for (let i = 0; i < ly.n; i++) {
        const a = ly.off + i / ly.n * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const steps = Math.max(12, Math.ceil(ly.r * 1.4));
        for (let s = 0; s <= steps; s++) {
          const k = s / steps;
          const mx = cx + ca * ly.r * k;
          const my = cy + sa * ly.r * 0.68 * k;
          const hw = Math.sin(Math.pow(k, 0.72) * Math.PI) * ly.w * 0.56;
          const iw = Math.ceil(hw);
          for (let q = -iw; q <= iw; q++) {
            const side = q / (hw || 1);
            const xx = Math.round(mx - sa * q);
            const yy = Math.round(my + ca * q * 0.68);
            if (xx >= X0 && xx <= X1 && yy >= Y0 && yy <= Y1) {
              const lum = ly.base + k * (ly.tip - ly.base) - side * side * 0.14 + (Math.abs(side) < 0.15 ? 0.06 : 0);
              tmp[yy * N + xx] = pick(LOTUS, lum, xx, yy, 0.4);
            }
          }
        }
      }
    }
    const gr = Math.max(3, Math.round(5.4 * scale));
    for (let dy = -gr; dy <= gr; dy++) {
      for (let dx = -gr; dx <= gr; dx++) {
        const d = Math.hypot(dx, dy) / gr;
        if (d <= 1.0) {
          const xx = Math.round(cx + dx), yy = Math.round(cy + dy * 0.85);
          tmp[yy * N + xx] = pick(GOLD, 0.82 - d * 0.42 - dy / (gr * 2.5), xx, yy, 0.35);
        }
      }
    }
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      const xx = Math.round(cx + Math.cos(a) * (gr + 1.4));
      const yy = Math.round(cy + Math.sin(a) * (gr * 0.75 + 1.1));
      tmp[yy * N + xx] = GOLD[4];
    }
    tmp[Math.round(cy) * N + Math.round(cx)] = GOLD[4];
    const xs = [], ys = [], cols = [];
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      const c = tmp[y * N + x];
      if (c) { xs.push(x); ys.push(y); cols.push(c); }
    }
    return { xs: Int16Array.from(xs), ys: Int16Array.from(ys), cols: Uint32Array.from(cols) };
  }

  function blitStamp(st, bob) {
    const dy = Math.round(bob);
    const len = st.xs.length;
    for (let k = 0; k < len; k++) {
      cpx(st.xs[k], st.ys[k] + dy, st.cols[k]);
    }
  }

  const pads = [
    [bakePad(43, 52, 27.5, 18.2, 0.8), 1],
    [bakePad(116, 52, 25.5, 17.0, 2.4), 0],
    [bakePad(43, 118, 29.0, 19.6, -0.7), 0],
    [bakePad(116, 115, 28.5, 18.8, -2.1), 1],
    [bakePad(79, 94, 31.0, 20.6, 1.4), 0],
    [bakePad(82, 41, 23.0, 15.6, 2.8), 1],
    [bakePad(26, 86, 18.0, 14.0, 0.2), 1],
    [bakePad(135, 84, 19.0, 14.0, 3.0), 0]
  ];
  const lotuses = [
    [bakeLotus(118, 48, 0.78), 1],
    [bakeLotus(114, 111, 0.82), 0],
    [bakeLotus(68, 82, 1.18), 0]
  ];

  // Stippled feathery dawn mist band (alpha strictly 0 or 255 via Bayer threshold)
  function mistRibbon(xStart, yBase, w, h, f) {
    for (let i = 0; i < w; i++) {
      const t = i / w;
      const arch = Math.sin(t * Math.PI);
      const halfH = arch * h * 0.5 + Math.sin(i * 0.22 + f * 0.16) * 2.2 * arch;
      if (halfH <= 0.6) continue;
      const x = Math.round(xStart + i);
      const ih = Math.ceil(halfH);
      for (let j = -ih; j <= ih; j++) {
        const y = Math.round(yBase + j);
        const density = arch * (1 - Math.abs(j) / (halfH + 0.5));
        // Bayer stipple threshold gives soft misty veil with strictly binary alpha
        const thr = (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
        if (density > thr * 0.92 + 0.16) {
          cpx(x, y, pick(MIST, 0.42 + density * 0.62 - (j / (halfH + 1)) * 0.18, x, y, 0.35));
        }
      }
    }
  }

  function dew(x, y, f, phase) {
    const t = (f + phase) % PERIOD;
    cpx(x, y, MIST[4]);
    cpx(x + 1, y + 1, WATER[5]);
    cpx(x - 1, y + 1, PAD[6]);
    if (t < 10) {
      const r = [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][t];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) >= r - 1 ? MIST[2] : WHT;
        cpx(x + k, y, c);
        cpx(x, y + k, c);
      }
    }
  }

  function render(f) {
    main.set(frameBuf);
    const ph = f / PERIOD * Math.PI * 2;
    const bob1 = Math.sin(ph) * 1.6;
    const bob2 = Math.sin(ph + 1.8) * 1.6;

    // 1. Serene dawn pond water gradient & gentle rose-gold horizon ripples
    for (let y = Y0 + 4; y <= Y1 - 4; y++) {
      const t = (y - Y0) / (Y1 - Y0);
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        const i = y * N + x;
        if (edgeDist[i] < 4.0) continue;
        const rip = Math.sin(y * 0.45 + x * 0.08 + ph);
        let col = pick(WATER, 0.46 - t * 0.40 + rip * 0.04, x, y, 0.45);
        if (rip > 0.72 && ((x + Math.floor(f * 0.6)) % 25) < 9) {
          col = t < 0.35 ? WATER[8] : WATER[6];
        }
        main[i] = col;
      }
    }

    // 2. Blit pre-rendered lush veined lotus pads
    for (const [st, isB] of pads) blitStamp(st, isB ? bob2 : bob1);

    // 3. Distant drifting morning mist veil
    const m1 = 10 + ((f * 2.4) % 150) - 24;
    mistRibbon(m1, 48, 58, 12, f);
    mistRibbon(m1 - 102, 60, 50, 10, f);

    // 4. Blit pre-rendered layered pink lotus blossoms
    for (const [st, isB] of lotuses) blitStamp(st, isB ? bob2 : bob1);

    // 5. Foreground drifting morning mist veil
    const m2 = 148 - (((f + 16) * 2.0) % 174);
    mistRibbon(m2, 108, 64, 12, f);
    mistRibbon(m2 + 94, 38, 46, 10, f);

    // 6. Crisp glistening dawn dewdrops resting on pads
    dew(41, 116, f, 4);
    dew(94, 98, f, 20);
    dew(43, 52, f, 34);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lotus_pond_morning_mist_hi;
}
]);
