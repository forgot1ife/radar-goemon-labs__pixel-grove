window.pixelBatch("8991-hi",[
function(){
const daily_umbrella_red_hi = (() => {
  // 赤いビニール傘　12fps・36コマ
  const N = 164;
  const LOOP = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_RED = packHex("#3d0b1a");
  const K_WOOD = packHex("#2e1816");
  const K_DROP = packHex("#306094");
  const RED = makeRamp(["#540c1e", "#7d1428", "#ab1d2c", "#d62e38", "#f2504c", "#ff8070", "#ffb8ad", "#ffe8e4"]);
  const UNDER = makeRamp(["#2d0814", "#4d1020", "#6e1828", "#912332"]);
  const SHAFT = makeRamp(["#2e3345", "#51586e", "#7e859c", "#b8c0d4", "#edf2fa"]);
  const HANDLE = makeRamp(["#4f2718", "#783f22", "#a65e30", "#d4884d", "#f5be7d", "#ffe3ad"]);
  const DROP = makeRamp(["#2f7ac4", "#66bef5", "#b8ecff", "#f0fcff", "#ffffff"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, L2 = len * len;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= (w + 0.35) * (w + 0.35)) {
          const p = (ex * (-dy) + ey * dx) / (len * (w || 1));
          putL(x, y, fn(x, y, t, p));
        }
      }
    }
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.068;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const pivX = 82, pivY = 82;
    const tx = (x, y) => pivX + (x - pivX) * ct - (y - pivY) * st;
    const ty = (x, y) => pivY + (x - pivX) * st + (y - pivY) * ct;

    // Brushed steel shaft, tip ferrule & curved varnished wooden J-handle
    cap(tx(82, 58), ty(82, 58), tx(82, 128), ty(82, 128), 3.3, 3.3, (x, y, t, p) => pick(SHAFT, clamp(0.56 - p * 0.42, 0, 1), x, y, 0.14));
    for (let i = 0; i <= 26; i++) {
      const a = Math.PI * (i / 26);
      const hx = 94 + Math.cos(Math.PI - a) * 12.0;
      const hy = 128 + Math.sin(a) * 12.5;
      ell(tx(hx, hy), ty(hx, hy), 4.9, 4.9, (x, y, nx, ny) => {
        const grain = Math.sin(a * 8 + nx * 2) * 0.05;
        return pick(HANDLE, clamp(0.62 - nx * 0.35 - ny * 0.3 + grain, 0, 1), x, y, 0.18);
      });
    }
    ell(tx(106, 126), ty(106, 126), 4.9, 4.9, (x, y, nx, ny) => pick(HANDLE, clamp(0.72 - nx * 0.3 - ny * 0.25, 0, 1), x, y, 0.1));
    // Metallic top spike ferrule
    cap(tx(82, 34), ty(82, 34), tx(82, 19), ty(82, 19), 4.2, 2.4, (x, y, t, p) => pick(SHAFT, clamp(0.68 - p * 0.38, 0, 1), x, y, 0.12));
    commit(K_WOOD);

    // Glossy translucent red vinyl canopy dome (4 scalloped panels)
    for (let y = 30; y <= 94; y++) {
      for (let x = 20; x <= 144; x++) {
        const lx = x - 82, ly = y - 82;
        const dome = (lx * lx) / 3650 + (ly * ly) / 2450;
        if (dome > 1.0) continue;
        const pCoord = clamp((lx + 60) / 120, 0, 1) * 4.0;
        const scallop = Math.abs(Math.sin(pCoord * Math.PI)) * 7.5;
        const botEdge = 75 + scallop - (lx * lx) / 560;
        if (y > botEdge + 7.2) continue;
        const rx = tx(x, y), ry = ty(x, y);
        if (y > botEdge) {
          // Deep shaded underside interior of canopy
          const uRib = Math.abs(Math.sin(pCoord * Math.PI)) < 0.08 ? -0.18 : 0;
          putL(rx, ry, pick(UNDER, clamp(0.55 - (lx / 60) * 0.32 + uRib, 0, 1), x, y, 0.22));
        } else {
          const pIdx = Math.floor(pCoord);
          const pFrac = pCoord - pIdx;
          const rib = (pFrac < 0.045 || pFrac > 0.955) ? -0.28 : 0;
          const vinylPuff = Math.sin(pFrac * Math.PI) * 0.12;
          const shine = Math.exp(-Math.pow((lx + 26) / 18, 2) - Math.pow((ly + 24) / 22, 2)) * 0.32;
          const rimHighlight = (Math.abs(y - botEdge) < 1.8 && pIdx <= 2) ? 0.14 : 0;
          const val = clamp(0.56 - (lx / 60) * 0.26 - (ly + 45) / 86 * 0.24 + rib + vinylPuff + shine + rimHighlight, 0, 1);
          putL(rx, ry, pick(RED, val, x, y, 0.24));
        }
      }
    }
    // Curved vinyl panel seam ribs radiating from top collar
    for (const rxOff of [-30, 0, 30]) {
      for (let t = 0; t <= 40; t++) {
        const u = t / 40;
        const wx = 82 + rxOff * Math.pow(u, 0.85) * 2.0;
        const wy = 33 + u * 43;
        if (Math.abs(wx - 82) < 59) putL(tx(wx, wy), ty(wx, wy), K_RED);
      }
    }
    // Crisp curved specular vinyl reflection ribbons on upper-left panel
    for (let t = 0; t <= 16; t++) {
      const u = t / 16;
      const sx = 56 - u * 16;
      const sy = 42 + u * 20;
      ell(tx(sx, sy), ty(sx, sy), 2.8 - u * 0.8, 1.8, () => u < 0.55 ? RED[7] : RED[6]);
    }
    // Center brass/steel rosette collar ring
    ell(tx(82, 34), ty(82, 34), 6.2, 3.0, (x, y, nx, ny) => pick(SHAFT, clamp(0.66 - nx * 0.32, 0, 1), x, y, 0.1));
    commit(K_RED);

    // Rolling white/icy glossy water droplets detaching & falling
    const drops = [
      { bx: 50, by: 52, ex: 26, ey: 80, phase: 0.0 },
      { bx: 108, by: 48, ex: 136, ey: 78, phase: 0.34 },
      { bx: 68, by: 44, ex: 57, ey: 77, phase: 0.67 }
    ];
    for (const d of drops) {
      const life = ((f / LOOP) + d.phase) % 1;
      if (life < 0.6) {
        const s = life / 0.6;
        const dx = d.bx + (d.ex - d.bx) * s;
        const dy = d.by + (d.ey - d.by) * s * s;
        ell(tx(dx, dy), ty(dx, dy), 4.2, 4.8, (px, py, nx, ny) => pick(DROP, clamp(0.68 - nx * 0.3 - ny * 0.36, 0, 1), px, py, 0.12));
        putL(tx(dx - 1.5, dy - 1.8), ty(dx - 1.5, dy - 1.8), DROP[4]);
      } else {
        const s = (life - 0.6) / 0.4;
        const dx = d.ex;
        const dy = d.ey + s * 62;
        if (dy < 144) {
          ell(dx, dy, 3.0, 5.2, (px, py, nx, ny) => pick(DROP, clamp(0.72 - ny * 0.32 - nx * 0.2, 0, 1), px, py, 0.1));
          putL(dx - 1, dy - 2, DROP[4]);
        }
      }
    }
    commit(K_DROP);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_umbrella_red_hi;
},
function(){
const daily_lint_roller_hi = (() => {
  // コロコロクリーナー　12fps・36コマ
  const N = 164;
  const LOOP = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_BODY = packHex("#1c243b");
  const K_SPARK = packHex("#855a14");
  const WHITE = makeRamp(["#6d7f9c", "#95a8c4", "#bccce0", "#dde7f3", "#f2f6fc", "#ffffff"]);
  const CHROME = makeRamp(["#303a4f", "#566680", "#8597b0", "#b8cae0", "#e6f0fa", "#ffffff"]);
  const BLUE = makeRamp(["#112a64", "#1b4394", "#2864c4", "#408be8", "#6fb8ff", "#a9dbff", "#e0f4ff"]);
  const CORE = makeRamp(["#5c3d28", "#8f623d", "#bf8d5c", "#e6be8c"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, L2 = len * len;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= (w + 0.35) * (w + 0.35)) {
          const p = (ex * (-dy) + ey * dx) / (len * (w || 1));
          putL(x, y, fn(x, y, t, p));
        }
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    const gold = packHex("#ffe366"), white = packHex("#ffffff");
    for (let k = -ri; k <= ri; k++) {
      putL(cx + k, cy, Math.abs(k) > ri * 0.5 ? gold : white);
      putL(cx, cy + k, Math.abs(k) > ri * 0.5 ? gold : white);
    }
    putL(cx - 1, cy - 1, white); putL(cx + 1, cy - 1, white);
    putL(cx - 1, cy + 1, white); putL(cx + 1, cy + 1, white);
    commit(K_SPARK);
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const ox = Math.round(Math.sin(ph) * 2.5);
    const oy = Math.round(Math.cos(ph * 2) * 1.4);

    // Chrome curved steel rod connecting handle to roller axle
    cap(66 + ox, 94 + oy, 79 + ox, 77 + oy, 4.6, 4.6, (x, y, t, p) => pick(CHROME, clamp(0.65 - p * 0.42, 0, 1), x, y, 0.14));
    cap(79 + ox, 77 + oy, 95 + ox, 71 + oy, 4.6, 4.6, (x, y, t, p) => pick(CHROME, clamp(0.7 - p * 0.42, 0, 1), x, y, 0.14));
    commit(K_BODY);

    // Molded ergonomic white grip handle with hang eyelet & blue trim collar
    cap(32 + ox, 131 + oy, 68 + ox, 93 + oy, 11.2, 9.2, (x, y, t, p) => {
      const grip = (t > 0.22 && t < 0.72 && Math.sin(t * 36) > 0.65) ? -0.14 : 0;
      const spec = (p < -0.25 && p > -0.68) ? 0.16 : 0;
      return pick(WHITE, clamp(0.64 - p * 0.42 + grip + spec, 0, 1), x, y, 0.2);
    });
    // Sky-blue grip collar ring near metal arm
    cap(63 + ox, 98 + oy, 68 + ox, 93 + oy, 9.6, 9.4, (x, y, t, p) => pick(BLUE, clamp(0.66 - p * 0.4, 0, 1), x, y, 0.12));
    // Hanging eyelet hole on butt end
    ell(30 + ox, 133 + oy, 4.0, 4.0, () => K_BODY);
    ell(54 + ox, 108 + oy, 4.2, 3.0, (x, y, nx, ny) => pick(BLUE, clamp(0.72 - ny * 0.3, 0, 1), x, y, 0));
    commit(K_BODY);

    // Spinning blue diagonal adhesive tape cylinder
    const x0 = 67 + ox, y0 = 33 + oy;
    const x1 = 117 + ox, y1 = 83 + oy;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const R = 26.2;
    const spin = (f / LOOP) * Math.PI * 4;

    for (let y = 10; y <= 122; y++) {
      for (let x = 35; x <= 150; x++) {
        const px = x - x0, py = y - y0;
        const s = px * ux + py * uy;
        const w = px * vx + py * vy;
        if (s >= 0 && s <= len + 1.0 && Math.abs(w) <= R) {
          const nw = w / R;
          const z = Math.sqrt(Math.max(0, 1 - nw * nw));
          const ang = Math.asin(nw) + spin;
          // Diagonal perforated peel seams marching around the roller
          const seam = Math.abs(Math.sin(ang + s * 0.085)) < 0.075;
          const paperGrain = Math.sin(ang * 2.0) * 0.055;
          const spec = Math.exp(-Math.pow((nw - 0.32) * 3.8, 2)) * 0.24;
          const light = clamp(0.48 + nw * 0.34 + z * 0.2 + paperGrain + spec, 0, 1);
          putL(x, y, seam ? BLUE[0] : pick(BLUE, light, x, y, 0.22));
        } else if (s < 0 && s >= -10.5) {
          const dCap = (s / 10.5) * (s / 10.5) + (w / R) * (w / R);
          if (dCap <= 1.0) {
            const z = Math.sqrt(Math.max(0, 1 - (w / R) * (w / R)));
            putL(x, y, pick(BLUE, clamp(0.56 + (w / R) * 0.3 + z * 0.16, 0, 1), x, y, 0.2));
          }
        }
      }
    }

    // Front end cap exposing spiral tape roll layers & cardboard inner core
    for (let y = Math.floor(y1 - 30); y <= Math.ceil(y1 + 30); y++) {
      for (let x = Math.floor(x1 - 30); x <= Math.ceil(x1 + 30); x++) {
        const px = x - x1, py = y - y1;
        const s = px * ux + py * uy;
        const w = px * vx + py * vy;
        const d = (s / 12.0) * (s / 12.0) + (w / R) * (w / R);
        if (d <= 1.0) {
          if (d < 0.24) putL(x, y, K_BODY);
          else if (d < 0.48) putL(x, y, pick(CORE, clamp(0.64 - w / 36, 0, 1), x, y, 0.16));
          else {
            const ring = Math.sin(Math.sqrt(d) * 32) > 0.6 ? -0.14 : 0;
            putL(x, y, pick(BLUE, clamp(0.46 - s / 26 - w / 42 + ring, 0, 1), x, y, 0.18));
          }
        }
      }
    }

    // Chrome axle hub button cap
    ell(x1, y1, 5.2, 5.2, (x, y, nx, ny) => pick(CHROME, clamp(0.76 - nx * 0.35 - ny * 0.35, 0, 1), x, y, 0.12));
    putL(x1 - 2, y1 - 2, packHex("#ffffff"));
    commit(K_BODY);

    // Twinkling cleanliness sparkle stars
    const t1 = (f + 4) % LOOP;
    if (t1 < 12) drawSparkle(136, 28, [0, 2, 4, 7, 8, 7, 5, 4, 3, 2, 1, 0][t1]);
    const t2 = (f + 18) % LOOP;
    if (t2 < 11) drawSparkle(38, 42, [0, 2, 4, 6, 7, 6, 4, 3, 2, 1, 0][t2]);
    const t3 = (f + 29) % LOOP;
    if (t3 < 10) drawSparkle(138, 72, [0, 2, 3, 5, 6, 5, 4, 2, 1, 0][t3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_lint_roller_hi;
},
function(){
const daily_dish_soap_hi = (() => {
  // 食器用洗剤　12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_BODY = packHex("#143b28");
  const K_BUB = packHex("#4882a6");
  const SOAP = makeRamp(["#0f472c", "#1b733e", "#2ca34e", "#4fd064", "#84ea7e", "#befaa2", "#e8ffcf"]);
  const GLASS = makeRamp(["#69c996", "#a4e8be", "#d4fce2", "#f2fff6"]);
  const WHITE = makeRamp(["#6d7e99", "#9cb0c9", "#c8d6e8", "#e8f0f9", "#ffffff"]);
  const DROP_ICON = makeRamp(["#b0f2cd", "#d6ffea", "#ffffff"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, L2 = len * len;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= (w + 0.35) * (w + 0.35)) {
          const p = (ex * (-dy) + ey * dx) / (len * (w || 1));
          putL(x, y, fn(x, y, t, p));
        }
      }
    }
  }

  function drawRainbowBubble(bx, by, r, phase) {
    if (r < 2.8) return;
    ell(bx, by, r, r, (x, y, nx, ny) => {
      const d = Math.hypot(nx, ny);
      if (d < 0.72) return packHex(phase > 0.5 ? "#eafaff" : "#f7f0ff");
      if (nx > 0.14 && ny > 0.1) return packHex("#ffaae0");
      if (nx < -0.18 && ny > -0.05) return packHex("#7de8ff");
      if (nx > 0.15 && ny < 0) return packHex("#ffe894");
      return packHex("#d4ffe8");
    });
    // Crisp curved specular arc
    ell(bx - r * 0.36, by - r * 0.36, r * 0.25, r * 0.18, () => packHex("#ffffff"));
    putL(bx + r * 0.35, by + r * 0.36, packHex("#ffffff"));
    commit(K_BUB);
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const cx = 78;
    const pumpDip = (f === 22 || f === 23) ? 3 : ((f === 21 || f === 24) ? 1 : 0);

    // Translucent bright emerald green dish soap bottle
    for (let y = 58; y <= 145; y++) {
      const t = (y - 58) / 87;
      let hw;
      if (t < 0.24) hw = 16.5 + Math.sin(t / 0.24 * Math.PI * 0.5) * 21.0;
      else if (t < 0.54) hw = 37.5 - Math.sin(((t - 0.24) / 0.30) * Math.PI) * 3.5;
      else if (t < 0.90) hw = 37.5 + ((t - 0.54) / 0.36) * 2.2;
      else hw = 39.7 - ((t - 0.90) / 0.10) * 6.0;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const bOff = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 5.8);
        if (y > 140 && y > 140 + bOff) continue;
        const meniscus = 74 + Math.sin(nx * 3.2 + ph * 2) * 2.2;
        if (y < meniscus) {
          const spec = (nx > -0.76 && nx < -0.52) ? 0.24 : 0;
          putL(x, y, pick(GLASS, clamp(0.66 - nx * 0.34 + spec, 0, 1), x, y, 0.2));
        } else {
          // Glowing backlit translucent liquid core + dark refracted wall rims
          const coreGlow = (1 - Math.abs(nx) * 0.85) * (0.36 + (y - 74) / 72 * 0.22);
          const rimDark = Math.abs(nx) > 0.84 ? -0.25 : 0;
          const baseGlass = y > 134 ? 0.14 : 0;
          const l = clamp(0.32 + coreGlow + rimDark + baseGlass - nx * 0.16, 0, 1);
          putL(x, y, pick(SOAP, l, x, y, 0.24));
        }
      }
    }

    // Crisp glossy liquid meniscus rim highlight
    for (let x = cx - 34; x <= cx + 34; x++) {
      const nx = (x - cx) / 34;
      const my = Math.round(74 + Math.sin(nx * 3.2 + ph * 2) * 2.2);
      putL(x, my, SOAP[6]);
      putL(x, my + 1, SOAP[5]);
    }

    // Glossy left bottle wall vertical refraction highlight strip
    for (let y = 66; y <= 135; y++) {
      putL(cx - 28, y, GLASS[2]);
      putL(cx - 27, y, GLASS[3]);
      if (y > 76 && y < 126) putL(cx - 26, y, GLASS[3]);
      putL(cx + 28, y, SOAP[4]);
    }

    // Clean embossed water-drop icon (no text)
    const dyC = 109;
    for (let y = dyC - 13; y <= dyC + 14; y++) {
      const dy = y - dyC;
      const hw = dy < 0 ? Math.max(1.2, 10.2 * (1 + dy / 14.5)) : 10.2 * Math.sqrt(Math.max(0, 1 - (dy / 14.0) * (dy / 14.0)));
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / (hw || 1);
        putL(x, y, pick(DROP_ICON, clamp(0.72 - nx * 0.28 - dy * 0.03, 0, 1), x, y, 0.12));
      }
    }
    ell(cx - 4, dyC + 4, 2.5, 3.6, () => packHex("#ffffff"));

    // Tiny micro air bubbles rising slowly through the soap liquid
    for (let i = 0; i < 6; i++) {
      const by = 134 - ((f * 1.15 + i * 11) % 54);
      const bx = cx + Math.sin(ph + i * 1.9) * 19;
      if (by > 79 && by < 135) ell(bx, by, 1.8, 1.8, () => SOAP[6]);
    }
    commit(K_BODY);

    // Ribbed pearl-white pump screw collar, plunger neck & curved spout
    for (let y = 44; y <= 60; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) {
        const nx = (x - cx) / 16;
        const rib = (x % 4 === 0) ? -0.14 : (x % 4 === 1 ? 0.08 : 0);
        putL(x, y, pick(WHITE, clamp(0.72 - nx * 0.34 + rib, 0, 1), x, y, 0.14));
      }
    }
    for (let y = 29 + pumpDip; y <= 44; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        const nx = (x - cx) / 7;
        putL(x, y, pick(WHITE, clamp(0.72 - nx * 0.34, 0, 1), x, y, 0.12));
      }
    }
    cap(cx - 10, 24 + pumpDip, cx + 28, 28 + pumpDip, 7.6, 4.8, (x, y, t, p) => pick(WHITE, clamp(0.84 - t * 0.16 - p * 0.34, 0, 1), x, y, 0.14));
    cap(cx + 28, 28 + pumpDip, cx + 35, 36 + pumpDip, 4.4, 3.0, (x, y, t, p) => pick(WHITE, clamp(0.66 - p * 0.3, 0, 1), x, y, 0.12));
    commit(K_BODY);

    // Floating iridescent soap bubbles popping around the bottle
    const bubbles = [
      { bx: 30, by0: 98, phase: 0.0, rMax: 10.6 },
      { bx: 128, by0: 82, phase: 0.25, rMax: 12.2 },
      { bx: 38, by0: 54, phase: 0.50, rMax: 8.8 },
      { bx: 126, by0: 124, phase: 0.72, rMax: 9.2 }
    ];
    for (const b of bubbles) {
      const life = ((f / LOOP) + b.phase) % 1;
      const y = b.by0 - life * 34;
      const x = b.bx + Math.sin(life * Math.PI * 2 + b.phase * 6) * 5.2;
      if (life < 0.82 && y > 18) {
        const r = b.rMax * (0.55 + Math.sin((life / 0.82) * Math.PI) * 0.45);
        drawRainbowBubble(x, y, r, b.phase);
      } else {
        const d = Math.round(b.rMax * 0.75 + (life - 0.82) * 20);
        putL(x - d, y, packHex("#7de8ff")); putL(x + d, y, packHex("#ffa8e0"));
        putL(x, y - d, packHex("#ffffff")); putL(x, y + d, packHex("#ffe888"));
        putL(x - d * 0.6, y - d * 0.6, packHex("#ffffff"));
        putL(x + d * 0.6, y + d * 0.6, packHex("#ffe888"));
        commit(K_BUB);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_dish_soap_hi;
},
function(){
const daily_trash_can_hi = (() => {
  // ペダル式ゴミ箱　12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_BODY = packHex("#1f2536");
  const K_SPARK = packHex("#6b7c96");
  const STEEL = makeRamp(["#2f374a", "#4d5b73", "#70829c", "#98abc4", "#c2d2e3", "#e2ecf6", "#ffffff"]);
  const DARK = makeRamp(["#191d2b", "#2d3447", "#485269", "#69758e"]);
  const BAG = makeRamp(["#6996bc", "#9ac4e2", "#cde7f7", "#f0f9ff"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function renderFrame(f) {
    let open;
    if (f < 8) open = 0;
    else if (f < 14) open = Math.sin(((f - 8) / 6) * Math.PI * 0.5);
    else if (f < 20) open = 1 + Math.sin(((f - 14) / 6) * Math.PI) * 0.06;
    else if (f < 30) open = 1;
    else if (f < 37) open = 1 - Math.pow((f - 30) / 7, 2);
    else open = 0;

    const cx = 82;
    const rx = 38.0;
    const bodyTop = 76;
    const bodyBot = 135;

    // Raised dome lid tilted up behind opening showing stainless interior & hinge
    if (open > 0.14) {
      const lidCY = bodyTop - 13 - Math.round(open * 30);
      const lidRY = 11.0 + open * 11.5;
      // Back brushed hinge neck connecting body rim to raised lid
      for (let y = lidCY + Math.floor(lidRY * 0.6); y <= bodyTop - 3; y++) {
        for (let x = cx - 7; x <= cx + 7; x++) {
          putL(x, y, pick(DARK, clamp(0.45 - (x - cx) * 0.04, 0, 1), x, y, 0.12));
        }
      }
      ell(cx, lidCY, rx + 2.0, lidRY, (x, y, nx, ny) => {
        const d = Math.hypot(nx, ny);
        if (d > 0.84) return pick(STEEL, clamp(0.84 - nx * 0.24 - ny * 0.18, 0, 1), x, y, 0.14);
        const rimStep = d > 0.72 ? -0.16 : 0;
        const sheen = (nx > -0.58 && nx < -0.22) ? 0.30 : (nx > 0.28 && nx < 0.44 ? 0.14 : 0);
        const brush = (hash2(x >> 2, y) - 0.5) * 0.045;
        return pick(STEEL, clamp(0.28 - ny * 0.22 - nx * 0.14 + sheen + rimStep + brush, 0, 1), x, y, 0.2);
      });
      // Soft top highlight lip on raised steel lid
      for (let x = cx - 22; x <= cx + 8; x++) {
        const nx = (x - cx) / (rx + 2.0);
        const py = Math.round(lidCY - lidRY * Math.sqrt(Math.max(0, 1 - nx * nx)));
        putL(x, py + 1, STEEL[6]);
      }
      commit(K_BODY);
    }

    // Round brushed stainless steel cylinder body
    for (let y = bodyTop; y <= bodyBot; y++) {
      const t = (y - bodyTop) / (bodyBot - bodyTop);
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1) continue;
        const bOff = Math.round(Math.sqrt(1 - nx * nx) * 10.5);
        if (y > bodyBot - 9 && y > bodyBot - 9 + bOff) continue;
        if (y >= bodyBot - 11 + Math.round(bOff * 0.65)) {
          putL(x, y, pick(DARK, clamp(0.45 - nx * 0.25, 0, 1), x, y, 0.16));
        } else {
          const brush = (hash2(x >> 3, y) - 0.5) * 0.06;
          const specL = Math.exp(-Math.pow((nx + 0.45) * 4.4, 2)) * 0.36;
          const specR = Math.exp(-Math.pow((nx - 0.40) * 5.2, 2)) * 0.18;
          const midShade = Math.exp(-Math.pow((nx + 0.06) * 3.0, 2)) * -0.14;
          const base = clamp(0.48 - nx * 0.22 - t * 0.08 + specL + specR + midShade + brush, 0, 1);
          putL(x, y, pick(STEEL, base, x, y, 0.22));
        }
      }
    }
    // Crisp brushed upper steel rim lip
    for (let x = cx - rx + 2; x <= cx + rx - 2; x++) {
      const nx = (x - cx) / rx;
      const off = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 10.2);
      putL(x, bodyTop + 1 + off, pick(STEEL, clamp(0.76 - nx * 0.24, 0, 1), x, bodyTop + off, 0.1));
      putL(x, bodyTop + 2 + off, pick(STEEL, clamp(0.62 - nx * 0.22, 0, 1), x, bodyTop + off + 1, 0.1));
    }
    commit(K_BODY);

    // Recessed pedal housing & gleaming foot tread plate pressing down
    const pDrop = Math.round(open * 5.0);
    for (let y = 132 + pDrop; y <= 141 + pDrop; y++) {
      for (let x = cx - 17; x <= cx + 17; x++) {
        const edge = x === cx - 17 || x === cx + 17;
        if (y <= 134 + pDrop && !edge) {
          putL(x, y, pick(STEEL, clamp(0.86 - (x - cx) * 0.012, 0, 1), x, y, 0.1));
        } else {
          putL(x, y, pick(DARK, clamp(0.44 - (x - cx) * 0.008, 0, 1), x, y, 0.12));
        }
      }
    }
    for (let x = cx - 13; x <= cx + 13; x += 4) putL(x, 134 + pDrop, DARK[1]);
    commit(K_BODY);

    // Open rim cavity & neatly folded sky-blue trash bag liner edge
    ell(cx, bodyTop, rx, 11.4, (x, y, nx, ny) => {
      const d = nx * nx + ny * ny;
      if (d < 0.72) return pick(makeRamp(["#10121f", "#181d30", "#222940"]), clamp(0.35 + ny * 0.3, 0, 1), x, y, 0.12);
      return pick(STEEL, clamp(0.66 - nx * 0.26 - ny * 0.22, 0, 1), x, y, 0.14);
    });
    for (let x = cx - 34; x <= cx + 34; x++) {
      const nx = (x - cx) / 34;
      const crinkle = Math.sin(nx * 14) * 1.1;
      const lipY = bodyTop + 2 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 10.2 + crinkle);
      for (let dy = 0; dy < 4; dy++) {
        putL(x, lipY + dy, pick(BAG, clamp(0.76 - nx * 0.22 - dy * 0.16, 0, 1), x, lipY + dy, 0.14));
      }
    }
    commit(K_BODY);

    // Closed brushed dome lid resting smoothly on rim
    if (open <= 0.14) {
      for (let y = 52; y <= bodyTop + 2; y++) {
        const dy = bodyTop - y;
        const hw = (rx + 1.4) * Math.sqrt(Math.max(0, 1 - (dy / 22.8) * (dy / 22.8)));
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const nx = (x - cx) / (hw || 1);
          const bOff = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 10.0);
          if (y > bodyTop - 9 && y > bodyTop - 9 + bOff) continue;
          const spec = Math.exp(-Math.pow((nx + 0.42) * 3.8, 2)) * 0.36;
          const brush = (hash2(x >> 2, y) - 0.5) * 0.04;
          putL(x, y, pick(STEEL, clamp(0.56 - nx * 0.28 + (22 - dy) * 0.008 + spec + brush, 0, 1), x, y, 0.2));
        }
      }
      ell(cx - 15, 61, 7.6, 3.2, () => STEEL[6]);
      commit(K_BODY);
    }

    // Crisp pop-open glint accent lines
    if (f >= 13 && f <= 18) {
      const k = f - 13;
      const sx = cx + 43 + k * 2, sy = 32 - k * 2;
      for (let r = -5; r <= 5; r++) {
        putL(sx + r, sy, Math.abs(r) < 2 ? packHex("#ffffff") : packHex("#ffe896"));
        putL(sx, sy + r, Math.abs(r) < 2 ? packHex("#ffffff") : packHex("#ffe896"));
      }
      commit(K_SPARK);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_trash_can_hi;
},
function(){
const daily_tissue_pack_hi = (() => {
  // ポケットティッシュ　12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_PACK = packHex("#1c3a5c");
  const K_PAPER = packHex("#546885");
  const VINYL = makeRamp(["#1f5185", "#3576b5", "#569ede", "#82c2f0", "#b2dff9", "#e0f6ff", "#ffffff"]);
  const PAPER = makeRamp(["#9fb1cc", "#c3d2e6", "#dfe9f5", "#f2f6fc", "#ffffff"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          putL(x, y, fn(x, y));
        }
      }
    }
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const cx = 82;

    // Pillowy light-blue vinyl pocket tissue pouch with crimped serrated flaps
    for (let y = 82; y <= 141; y++) {
      const t = (y - 82) / 59;
      const bulge = Math.sin(t * Math.PI) * 5.8;
      const hw = 53.0 + bulge * 0.45;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        if (Math.abs(nx) > 0.94 && (y < 88 || y > 135)) continue;
        if (Math.abs(nx) > 0.87) {
          // Serrated heat-sealed cellophane side crimp
          const ridge = ((y % 4) < 2) ? 0.14 : -0.14;
          putL(x, y, pick(VINYL, clamp(0.46 + ridge - (nx > 0 ? 0.1 : 0), 0, 1), x, y, 0.12));
          continue;
        }
        const puff = Math.cos(nx * Math.PI * 0.48) * 0.24;
        const diag = ((x + y * 1.15) - (146 + Math.sin(ph) * 7.5));
        const crinkle = (diag > 0 && diag < 7.5 && t > 0.1 && t < 0.88) ? 0.28 : 0;
        const val = clamp(0.56 - nx * 0.22 - t * 0.22 + puff + crinkle, 0, 1);
        putL(x, y, pick(VINYL, val, x, y, 0.22));
      }
    }

    // Cute polka-dot & diamond vinyl motifs (no text)
    ell(cx - 25, 108, 5.4, 5.4, () => packHex("#ffffff"));
    ell(cx + 28, 117, 4.8, 4.8, () => packHex("#ffe88a"));
    ell(cx - 12, 127, 4.2, 4.2, () => packHex("#ccf8eb"));
    ell(cx + 15, 103, 3.8, 3.8, () => packHex("#ffffff"));
    // Glossy cellophane top highlight
    ell(cx - 24, 96, 9.5, 3.4, () => VINYL[6]);

    // Recessed dark center dispensing slot opening
    for (let x = cx - 42; x <= cx + 42; x++) {
      putL(x, 82, VINYL[5]);
      putL(x, 83, VINYL[4]);
      if (Math.abs(x - cx) < 28) {
        putL(x, 84, packHex("#163559"));
        putL(x, 85, packHex("#163559"));
        putL(x, 86, packHex("#163559"));
      }
    }
    commit(K_PACK);

    // Back swaying folded tissue wing
    const swB = Math.sin(ph) * 11.0;
    const swBM = Math.sin(ph - 0.75) * 6.0;
    const backWing = [
      [cx - 21, 88],
      [cx - 32 + swBM * 0.75, 53],
      [cx - 14 + swB, 22],
      [cx + 14 + swB, 42],
      [cx + 13, 88]
    ];
    poly(backWing, (x, y) => {
      const fold = (x - (cx - 2 + swB * 0.35)) / 30;
      return pick(PAPER, clamp(0.56 - fold * 0.25 + (88 - y) * 0.004, 0, 1), x, y, 0.2);
    });
    commit(K_PAPER);

    // Front softly fluttering white tissue sheet with crisp diagonal fold crease
    const swF = Math.sin(ph + 0.32) * 12.5;
    const swFM = Math.sin(ph - 0.4) * 5.2;
    const frontWing = [
      [cx - 15, 88],
      [cx - 18 + swFM, 58],
      [cx + 5 + swF, 26],
      [cx + 36 + swF, 44],
      [cx + 22 + swFM, 70],
      [cx + 17, 88]
    ];
    poly(frontWing, (x, y) => {
      const dist = (y - 26) / 62;
      const crease = Math.abs((x - cx - swFM * 0.7) + (y - 58) * 0.32) < 2.8 ? -0.26 : 0;
      const softRip = Math.sin((y - 26) * 0.14 - ph) * 0.04;
      return pick(PAPER, clamp(0.86 - dist * 0.22 - (x - cx) * 0.006 + crease + softRip, 0, 1), x, y, 0.18);
    });
    commit(K_PAPER);

    // Curled translucent front plastic pouch slit lip overlapping tissue base
    for (let x = cx - 32; x <= cx + 32; x++) {
      const nx = (x - cx) / 32;
      const yEdge = 90 + Math.round(Math.cos(nx * Math.PI * 0.5) * 3.5);
      if (Math.abs(nx) < 0.85) {
        putL(x, yEdge, VINYL[5]);
        putL(x, yEdge + 1, pick(VINYL, clamp(0.76 - nx * 0.22, 0, 1), x, yEdge + 1, 0.1));
        putL(x, yEdge + 2, pick(VINYL, clamp(0.62 - nx * 0.22, 0, 1), x, yEdge + 2, 0.1));
      }
    }
    commit(K_PACK);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_tissue_pack_hi;
},
function(){
const daily_keychain_house_hi = (() => {
  // 家のキーホルダー　12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_METAL = packHex("#1f2536");
  const K_HOUSE = packHex("#3d161b");
  const K_SPARK = packHex("#855c18");
  const SILVER = makeRamp(["#384357", "#5c6d87", "#8699b3", "#b4c6dc", "#dee8f5", "#ffffff"]);
  const BRASS = makeRamp(["#59340e", "#8f5818", "#c28222", "#e8b43c", "#ffdb6e", "#fff4b8"]);
  const ROOF = makeRamp(["#4d101f", "#7e1828", "#b22833", "#e04444", "#ff7a6a", "#ffc0b2"]);
  const WALL = makeRamp(["#8f7760", "#b89f82", "#dbc6a6", "#f2e5cb", "#fffbf0"]);
  const DOOR = makeRamp(["#3e1e16", "#66341e", "#94542d", "#c27c44"]);
  const BRICK = makeRamp(["#5c221e", "#8c3c30", "#bd5c46", "#e08468"]);
  const WIN = makeRamp(["#b0781a", "#e8b42c", "#ffe064", "#fffad0"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function drawKey(pivX, pivY, ang, ramp, bladeLen, teeth, toothDir) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (lx, ly) => [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];
    // Shaft blade with milled longitudinal keyway groove
    for (let ly = 18; ly <= bladeLen; ly += 0.5) {
      for (let lx = -5.2; lx <= 5.2; lx += 0.5) {
        const [wx, wy] = rot(lx, ly);
        const groove = Math.abs(lx) < 1.1 ? -0.3 : 0;
        const tip = ly > bladeLen - 5 && Math.abs(lx) > (bladeLen - ly) * 1.1;
        if (tip) continue;
        putL(wx, wy, pick(ramp, clamp(0.62 - lx * 0.08 + groove, 0, 1), Math.round(wx), Math.round(wy), 0.14));
      }
    }
    // Cut key teeth
    for (const t of teeth) {
      for (let off = 4.5; off <= 4.5 + t.w; off += 0.5) {
        const lx = off * toothDir;
        for (let ly = t.y; ly <= t.y + t.h; ly += 0.5) {
          const [wx, wy] = rot(lx, ly);
          putL(wx, wy, pick(ramp, clamp(0.56 - (off - 4.5) * 0.04, 0, 1), Math.round(wx), Math.round(wy), 0.12));
        }
      }
    }
    // Rounded key bow head with punched ring hole
    for (let ly = -2; ly <= 22; ly += 0.5) {
      for (let lx = -14; lx <= 14; lx += 0.5) {
        const d = (lx * lx) / 172 + ((ly - 10) * (ly - 10)) / 145;
        const hole = (lx * lx) + ((ly - 9) * (ly - 9));
        if (d <= 1.0 && hole > 24.0) {
          const [wx, wy] = rot(lx, ly);
          const rim = d > 0.85 ? -0.14 : 0;
          putL(wx, wy, pick(ramp, clamp(0.68 - lx * 0.025 - (ly - 10) * 0.02 + rim, 0, 1), Math.round(wx), Math.round(wy), 0.16));
        }
      }
    }
    commit(K_METAL);
  }

  function drawHouseCharm(pivX, pivY, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (lx, ly) => [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];
    // Golden hanging eyelet ring
    for (let ly = -5; ly <= 5; ly += 0.5) {
      for (let lx = -5; lx <= 5; lx += 0.5) {
        const r = Math.hypot(lx, ly);
        if (r <= 5.0 && r >= 2.0) {
          const [wx, wy] = rot(lx, ly);
          putL(wx, wy, pick(BRASS, clamp(0.76 - lx * 0.08 - ly * 0.08, 0, 1), Math.round(wx), Math.round(wy), 0));
        }
      }
    }
    // Cream plaster house body walls
    for (let ly = 29; ly <= 67; ly += 0.5) {
      for (let lx = -21; lx <= 21; lx += 0.5) {
        const [wx, wy] = rot(lx, ly);
        const ix = Math.round(wx), iy = Math.round(wy);
        if (ly >= 46 && lx >= -8 && lx <= 4) {
          // Paneled wooden front door
          const frame = lx === -8 || lx === 4 || ly < 47.2;
          const plank = Math.abs(lx + 2) < 0.8;
          if (Math.hypot(lx - 1.5, ly - 57) <= 1.8) {
            putL(wx, wy, BRASS[5]);
          } else {
            putL(wx, wy, frame ? DOOR[0] : pick(DOOR, clamp(0.62 - lx * 0.04 + (plank ? -0.14 : 0), 0, 1), ix, iy, 0.14));
          }
        } else if (ly >= 41 && ly <= 54 && lx >= 9 && lx <= 18) {
          // Warm glowing paned glass frame
          if (Math.abs(lx - 13.5) < 0.9 || Math.abs(ly - 47.5) < 0.9 || lx < 9.8 || lx > 17.2 || ly < 41.8 || ly > 53.2) {
            putL(wx, wy, DOOR[2]);
          } else {
            putL(wx, wy, pick(WIN, clamp(0.78 - (lx - 9) * 0.03 - (ly - 41) * 0.04, 0, 1), ix, iy, 0.1));
          }
        } else {
          // Subtle stucco wall texture + eave cast shadow
          const stucco = (hash2(Math.round(lx * 0.8), Math.round(ly * 0.8)) - 0.5) * 0.05;
          const eaveAO = ly < 34 ? -0.18 * (1 - (ly - 29) / 5) : 0;
          putL(wx, wy, pick(WALL, clamp(0.74 - lx * 0.015 - (ly - 29) * 0.008 + stucco + eaveAO, 0, 1), ix, iy, 0.2));
        }
      }
    }
    // Brick chimney poking above right roof slope
    for (let ly = 8; ly <= 24; ly += 0.5) {
      for (let lx = 9; lx <= 17; lx += 0.5) {
        const [wx, wy] = rot(lx, ly);
        const mortar = (Math.floor(ly) % 4 === 0) || ((Math.floor(lx + (Math.floor(ly / 4) & 1) * 2)) % 4 === 0);
        putL(wx, wy, mortar ? WALL[2] : pick(BRICK, clamp(0.68 - (lx - 9) * 0.06, 0, 1), Math.round(wx), Math.round(wy), 0.12));
      }
    }
    // Red terracotta scalloped shingle gable roof
    for (let ly = 5; ly <= 34; ly += 0.5) {
      const hw = 4.5 + (ly - 5) * 1.1;
      for (let lx = -hw; lx <= hw; lx += 0.5) {
        const [wx, wy] = rot(lx, ly);
        const row = Math.floor((ly - 5) / 5.5);
        const localY = ((ly - 5) % 5.5) / 5.5;
        const tileX = ((lx + (row & 1) * 3.0) % 6.0 + 6.0) % 6.0;
        const seam = localY > 0.82 || tileX < 0.7 ? -0.18 : 0;
        putL(wx, wy, pick(ROOF, clamp(0.68 - lx * 0.012 - (ly - 5) * 0.008 + seam, 0, 1), Math.round(wx), Math.round(wy), 0.2));
      }
    }
    commit(K_HOUSE);
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const cx = 82, ringY = 40;

    // Split polished silver steel keyring with helical gap seam
    for (let y = ringY - 21; y <= ringY + 21; y++) {
      for (let x = cx - 21; x <= cx + 21; x++) {
        const dx = x - cx, dy = y - ringY;
        const r = Math.hypot(dx, dy);
        if (r >= 11.4 && r <= 19.6) {
          const seam = Math.abs(r - 15.5) < 0.9 ? -0.28 : 0;
          const spec = (dx < -4 && dy < -4) ? 0.22 : 0;
          putL(x, y, pick(SILVER, clamp(0.62 - dx * 0.014 - dy * 0.014 + seam + spec, 0, 1), x, y, 0.18));
        }
      }
    }
    commit(K_METAL);

    const aSilver = 0.55 + Math.sin(ph - 0.5) * 0.068;
    const aBrass = -0.49 + Math.sin(ph + 1.0) * 0.075;
    const aHouse = 0.03 + Math.sin(ph + 0.12) * 0.056;

    // Left silver key
    drawKey(cx - 12, ringY + 16, aSilver, SILVER, 68, [
      { y: 40, w: 7.5, h: 4.5 },
      { y: 49, w: 10.0, h: 4.5 },
      { y: 58, w: 6.0, h: 4.5 }
    ], -1);
    // Right brass key
    drawKey(cx + 13, ringY + 16, aBrass, BRASS, 72, [
      { y: 42, w: 7.5, h: 4.5 },
      { y: 52, w: 7.5, h: 4.5 },
      { y: 61, w: 10.0, h: 4.5 }
    ], 1);
    // Center cute red-roofed wooden house charm
    drawHouseCharm(cx, ringY + 18, aHouse);

    // Metallic sparkle glints
    const t1 = (f + 4) % LOOP;
    if (t1 < 10) {
      const r = [0, 2, 4, 7, 6, 4, 3, 2, 1, 0][t1];
      if (r >= 2) {
        for (let k = -r; k <= r; k++) {
          putL(132 + k, 102, Math.abs(k) < r * 0.5 ? packHex("#ffffff") : packHex("#ffe366"));
          putL(132, 102 + k, Math.abs(k) < r * 0.5 ? packHex("#ffffff") : packHex("#ffe366"));
        }
        commit(K_SPARK);
      }
    }
    const t2 = (f + 26) % LOOP;
    if (t2 < 10) {
      const r = [0, 2, 4, 6, 6, 4, 2, 1, 0, 0][t2];
      if (r >= 2) {
        for (let k = -r; k <= r; k++) {
          putL(30 + k, 96, Math.abs(k) < r * 0.5 ? packHex("#ffffff") : packHex("#a8dfff"));
          putL(30, 96 + k, Math.abs(k) < r * 0.5 ? packHex("#ffffff") : packHex("#a8dfff"));
        }
        commit(packHex("#4a6b8e"));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_keychain_house_hi;
},
function(){
const daily_slippers_pair_hi = (() => {
  // ルームスリッパ　12fps・36コマ
  const N = 164;
  const LOOP = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_EDGE = packHex("#301c1a");
  const K_SPARK = packHex("#8c6220");
  const SOLE = makeRamp(["#2e1a16", "#4a2a1f", "#6b3e2c", "#8c573c"]);
  const INSOLE = makeRamp(["#8c6c4f", "#b08e6c", "#d4b48f", "#ebd2b0", "#faeacc"]);
  const PLAID = makeRamp(["#734e35", "#997050", "#be946e", "#dcc098", "#f0dec0", "#fbf0da"]);
  const CHECK_D = makeRamp(["#4d2f20", "#6b432e", "#875a3f"]);
  const CHECK_R = makeRamp(["#803028", "#b0473a", "#d96654", "#f08d7b"]);
  const FLEECE = makeRamp(["#a69580", "#cbbba4", "#e8dac6", "#f7efe2", "#fffcf5"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function drawSlipper(hx, hy, tx, ty, toeLift, tint) {
    const dx = tx - hx, dy = ty - hy;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const cx = (hx + tx) * 0.5, cy = (hy + ty) * 0.5;
    const lift = Math.round(toeLift);

    // Thick stitched suede outer sole
    for (let y = Math.floor(cy - 44); y <= Math.ceil(cy + 44); y++) {
      for (let x = Math.floor(cx - 58); x <= Math.ceil(cx + 58); x++) {
        const px = x - cx, py = y - cy;
        const u = px * ux + py * uy, v = px * vx + py * vy;
        const hw = len * 0.52;
        const hh = 18.2 + (u / hw) * 2.8;
        if ((u / hw) * (u / hw) + (v / hh) * (v / hh) <= 1.0) {
          const stitch = ((Math.round(u + v) % 5) === 0 && (u / hw) ** 2 + (v / hh) ** 2 > 0.85) ? 0.14 : 0;
          putL(x, y + 7, pick(SOLE, clamp(0.45 - (u / hw) * 0.16 - (v / hh) * 0.22 + tint + stitch, 0, 1), x, y, 0.18));
        }
      }
    }

    // Soft quilted padded beige insole
    for (let y = Math.floor(cy - 44); y <= Math.ceil(cy + 44); y++) {
      for (let x = Math.floor(cx - 58); x <= Math.ceil(cx + 58); x++) {
        const px = x - cx, py = y - cy;
        const u = px * ux + py * uy, v = px * vx + py * vy;
        const hw = len * 0.50;
        const hh = 17.0 + (u / hw) * 2.5;
        if ((u / hw) * (u / hw) + (v / hh) * (v / hh) <= 1.0) {
          const toeB = u > 0 ? Math.round((u / hw) * lift) : 0;
          const recess = (u < 6 && u > -28 && Math.abs(v) < 12.0) ? -0.15 : 0;
          const quilt = ((Math.floor((x + y) / 7) ^ Math.floor((x - y) / 7)) & 1) ? 0.05 : -0.05;
          const seam = (Math.abs((u + v) % 7) < 0.6 || Math.abs((u - v) % 7) < 0.6) ? -0.08 : 0;
          putL(x, y - toeB, pick(INSOLE, clamp(0.66 - (v / hh) * 0.2 + recess + quilt + seam + tint, 0, 1), x, y, 0.2));
        }
      }
    }

    // Domed woven tartan plaid fabric upper vamp + fluffy sherpa fleece trim cuff
    for (let y = Math.floor(cy - 50); y <= Math.ceil(cy + 36); y++) {
      for (let x = Math.floor(cx - 58); x <= Math.ceil(cx + 58); x++) {
        const px = x - cx, py = y - cy;
        const u = px * ux + py * uy, v = px * vx + py * vy;
        const hw = len * 0.50;
        const hh = 17.8 + (u / hw) * 2.6;
        if (u < -4.0) continue;
        if ((u / hw) * (u / hw) + (v / hh) * (v / hh) <= 1.0) {
          const dome = Math.sqrt(Math.max(0, 1 - (v / hh) * (v / hh))) * 10.6;
          const archY = y - Math.round(dome * 0.56) - lift;
          if (u < 3.4) {
            // Plump bubbly sherpa fleece cuff trim
            ell(x, archY, 3.2, 3.2, (px2, py2, ex, ey) => {
              const curl = (hash2(px2 >> 1, py2 >> 1) - 0.5) * 0.14;
              return pick(FLEECE, clamp(0.76 - ey * 0.24 - ex * 0.14 + curl, 0, 1), px2, py2, 0.16);
            });
          } else {
            // Authentic woven twill plaid tartan (beige + terracotta red + espresso brown)
            const gu = ((Math.round(u) % 12) + 12) % 12;
            const gv = ((Math.round(v) % 12) + 12) % 12;
            const twill = ((Math.round(u + v)) & 1) ? 0.045 : -0.045;
            const light = clamp(0.68 - (v / hh) * 0.26 - (u / hw) * 0.14 + twill + tint, 0, 1);
            if (gu === 5 || gu === 6 || gv === 5 || gv === 6) {
              putL(x, archY, pick(CHECK_R, light, x, archY, 0.18));
            } else if (gu === 0 || gu === 1 || gv === 0 || gv === 1) {
              putL(x, archY, pick(CHECK_D, light, x, archY, 0.16));
            } else {
              putL(x, archY, pick(PLAID, light, x, archY, 0.22));
            }
          }
        }
      }
    }

    // Soft highlight puff along the rounded vamp crown
    ell(tx - ux * 16, ty - uy * 16 - 7 - lift, 5.6, 2.5, () => PLAID[5]);
    commit(K_EDGE);
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const lLift = Math.max(0, Math.sin(ph)) * 5.0;
    const rLift = Math.max(0, Math.sin(ph + Math.PI)) * 5.0;

    drawSlipper(42, 48, 134, 67, rLift, -0.05);
    drawSlipper(26, 94, 118, 114, lLift, 0.05);

    if (lLift > 3.6) {
      const sx = 132, sy = 90;
      for (let k = -4; k <= 4; k++) {
        putL(sx + k, sy, Math.abs(k) < 2 ? packHex("#fff8d6") : packHex("#ffe078"));
        putL(sx, sy + k, Math.abs(k) < 2 ? packHex("#fff8d6") : packHex("#ffe078"));
      }
      commit(K_SPARK);
    } else if (rLift > 3.6) {
      const sx = 144, sy = 42;
      for (let k = -4; k <= 4; k++) {
        putL(sx + k, sy, Math.abs(k) < 2 ? packHex("#fff8d6") : packHex("#ffe078"));
        putL(sx, sy + k, Math.abs(k) < 2 ? packHex("#fff8d6") : packHex("#ffe078"));
      }
      commit(K_SPARK);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_slippers_pair_hi;
},
function(){
const daily_water_bottle_hi = (() => {
  // マイボトル水筒　12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_BODY = packHex("#1c2e45");
  const K_GLINT = packHex("#3a79a6");
  const SKY = makeRamp(["#224d6e", "#387299", "#5599bf", "#7abde0", "#a6daf2", "#d6f2fc", "#f7fdff"]);
  const SILVER = makeRamp(["#384457", "#5c6d87", "#889ab5", "#b6c7dc", "#e2edf7", "#ffffff"]);
  const DROP = makeRamp(["#175c8c", "#359ad6", "#78d2f8", "#ccf4ff", "#ffffff"]);
  const BASE = makeRamp(["#1d2636", "#313e54", "#4b5d78"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function drawGlint(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    const white = packHex("#ffffff"), ice = packHex("#9de6ff");
    for (let k = -ri; k <= ri; k++) {
      putL(cx + k, cy, Math.abs(k) > ri * 0.55 ? ice : white);
      putL(cx, cy + k, Math.abs(k) > ri * 0.55 ? ice : white);
    }
    putL(cx - 1, cy - 1, white); putL(cx + 1, cy - 1, white);
    putL(cx - 1, cy + 1, white); putL(cx + 1, cy + 1, white);
    commit(K_GLINT);
  }

  function renderFrame(f) {
    const cx = 78;
    const sweep = (f / LOOP) * 260 - 70;

    // Curved brushed stainless carry loop attached to the cap
    for (let a = -Math.PI * 0.48; a <= Math.PI * 0.54; a += 0.06) {
      const lx = cx + 21 + Math.cos(a) * 16.0;
      const ly = 30 + Math.sin(a) * 12.2;
      ell(lx, ly, 4.4, 4.4, (x, y, nx, ny) => pick(SILVER, clamp(0.72 - nx * 0.3 - ny * 0.3, 0, 1), x, y, 0.14));
    }
    commit(K_BODY);

    // Slim matte powder-coated sky-blue insulated stainless cylinder
    for (let y = 48; y <= 145; y++) {
      const t = (y - 48) / 97;
      let hw = 29.0;
      if (t < 0.16) hw = 19.6 + Math.sin(t / 0.16 * Math.PI * 0.5) * 9.4;
      else if (t > 0.92) hw = 29.0 - ((t - 0.92) / 0.08) * 3.4;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const bOff = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 6.0);
        if (y > 139 && y > 139 + bOff) continue;
        if (y >= 136 + Math.round(bOff * 0.38)) {
          putL(x, y, pick(BASE, clamp(0.58 - nx * 0.32, 0, 1), x, y, 0.16));
        } else {
          const matteGrain = (hash2(x, y) - 0.5) * 0.04;
          const matteBand = Math.exp(-Math.pow((nx + 0.36) * 3.2, 2)) * 0.18;
          const bounce = nx > 0.66 ? (nx - 0.66) * 0.36 : 0;
          const diag = (x + y * 0.6) - (cx + sweep);
          if (diag > 0 && diag < 11.5 && y > 52 && y < 135) {
            putL(x, y, diag > 2.8 && diag < 7.2 ? SKY[6] : SKY[5]);
          } else {
            putL(x, y, pick(SKY, clamp(0.56 - nx * 0.34 - t * 0.14 + matteBand + bounce + matteGrain, 0, 1), x, y, 0.24));
          }
        }
      }
    }

    // Crisp embossed water droplet icon on center (no text)
    const dropY = 98;
    for (let y = dropY - 14; y <= dropY + 14; y++) {
      const dy = y - dropY;
      const hw = dy < 0 ? Math.max(1.2, 10.6 * (1 + dy / 15.0)) : 10.6 * Math.sqrt(Math.max(0, 1 - (dy / 14.5) * (dy / 14.5)));
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / (hw || 1);
        putL(x, y, pick(DROP, clamp(0.68 - nx * 0.32 - dy * 0.03, 0, 1), x, y, 0.14));
      }
    }
    ell(cx - 4, dropY + 4, 2.4, 3.6, () => DROP[4]);

    // Polished silver neck collar ring
    for (let x = cx - 21; x <= cx + 21; x++) {
      const nx = (x - cx) / 21;
      const ly = 48 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 4.2);
      putL(x, ly, pick(SILVER, clamp(0.76 - nx * 0.3, 0, 1), x, ly, 0.1));
      putL(x, ly + 1, pick(SILVER, clamp(0.56 - nx * 0.3, 0, 1), x, ly + 1, 0.1));
    }
    commit(K_BODY);

    // Knurled brushed silver stainless screw cap
    for (let y = 18; y <= 48; y++) {
      const t = (y - 18) / 30;
      const hw = y === 18 ? 16.0 : (y <= 21 ? 18.6 : 20.2);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const knurl = (y >= 26 && y <= 43 && (x % 4 === 0)) ? -0.12 : ((y >= 26 && y <= 43 && (x % 4 === 1)) ? 0.08 : 0);
        const diag = (x + y * 0.6) - (cx + sweep);
        if (diag > 0 && diag < 9.5) {
          putL(x, y, SILVER[5]);
        } else {
          putL(x, y, pick(SILVER, clamp(0.62 - nx * 0.34 - t * 0.1 + knurl, 0, 1), x, y, 0.18));
        }
      }
    }
    ell(cx - 7, 22, 5.4, 2.0, () => SILVER[5]);
    commit(K_BODY);

    // Alternating cool sky glints
    const t1 = (f + 6) % LOOP;
    if (t1 < 12) drawGlint(42, 62, [0, 2, 4, 7, 8, 7, 5, 4, 3, 2, 1, 0][t1]);
    const t2 = (f + 28) % LOOP;
    if (t2 < 12) drawGlint(114, 92, [0, 2, 4, 6, 7, 6, 4, 3, 2, 1, 0, 0][t2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_water_bottle_hi;
},
function(){
const daily_alarm_clock_blue_hi = (() => {
  // 青い目覚まし時計　12fps・24コマ
  const N = 164;
  const LOOP = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_BODY = packHex("#162344");
  const K_RING = packHex("#8c5e12");
  const BLUE = makeRamp(["#11234d", "#1c3c7a", "#2c5ca8", "#4382d4", "#70b0f2", "#b8dcff", "#e8f5ff"]);
  const SILVER = makeRamp(["#384357", "#5c6d87", "#889ab5", "#b6c7dc", "#e2edf7", "#ffffff"]);
  const FACE = makeRamp(["#aeb6cc", "#d1d8e8", "#ebeef7", "#f8faff", "#ffffff"]);
  const BRASS = makeRamp(["#734710", "#b87e1e", "#ebc042", "#fff098"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, L2 = len * len;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= (w + 0.35) * (w + 0.35)) {
          const p = (ex * (-dy) + ey * dx) / (len * (w || 1));
          putL(x, y, fn(x, y, t, p));
        }
      }
    }
  }

  function drawBell(bx, by, side) {
    const ang = side * 0.44;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -16; dy <= 11; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const rx = dx * ca - dy * sa;
        const ry = dx * sa + dy * ca;
        if (ry <= 5.6 && (rx * rx) / 380 + (ry * ry) / 260 <= 1.0) {
          const sp = Math.hypot(rx + 6, ry + 7) < 5.0 ? 0.28 : 0;
          const rim = ry > 3.6 ? -0.18 : 0;
          putL(bx + dx, by + dy, pick(SILVER, clamp(0.66 - rx * 0.02 - ry * 0.028 + sp + rim, 0, 1), bx + dx, by + dy, 0.2));
        }
      }
    }
    ell(bx + side * -5, by - 7, 4.4, 2.2, () => SILVER[5]);
    commit(K_BODY);
  }

  function renderFrame(f) {
    const ring = f < 16;
    const jitter = ring ? (f % 2 === 0 ? -2.5 : 2.5) : 0;
    const hop = ring ? (f % 4 === 0 ? -3 : 0) : 0;
    const hammer = ring ? (f % 2 === 0 ? -7 : 7) : 0;
    const cx = 82, cy = 89 + hop;

    // Angled chrome feet
    cap(cx - 24, 126 + hop, cx - 37, 141 + hop, 5.4, 6.6, (x, y, t, p) => pick(SILVER, clamp(0.66 - p * 0.35, 0, 1), x, y, 0.14));
    cap(cx + 24, 126 + hop, cx + 37, 141 + hop, 5.4, 6.6, (x, y, t, p) => pick(SILVER, clamp(0.54 - p * 0.35, 0, 1), x, y, 0.14));
    commit(K_BODY);

    // Top arched silver carry handle & twin bell mounting posts
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.06) {
      const hx = cx + Math.cos(a) * 34;
      const hy = 46 + hop + Math.sin(a) * 23;
      ell(hx, hy, 3.6, 3.6, (x, y, nx, ny) => pick(SILVER, clamp(0.74 - ny * 0.3, 0, 1), x, y, 0.12));
    }
    cap(cx - 21, 58 + hop, cx - 34, 42 + hop, 3.8, 3.8, (x, y, t, p) => pick(SILVER, clamp(0.66 - p * 0.32, 0, 1), x, y, 0.12));
    cap(cx + 21, 58 + hop, cx + 34, 42 + hop, 3.8, 3.8, (x, y, t, p) => pick(SILVER, clamp(0.56 - p * 0.32, 0, 1), x, y, 0.12));
    commit(K_BODY);

    // Twin vibrating chrome bells
    drawBell(cx - 33 + jitter, 39 + hop, -1);
    drawBell(cx + 33 - jitter, 39 + hop, 1);

    // Oscillating chrome bell hammer striker
    cap(cx, 52 + hop, cx + hammer, 33 + hop, 2.8, 2.8, (x, y, t, p) => pick(SILVER, clamp(0.7 - p * 0.3, 0, 1), x, y, 0.1));
    ell(cx + hammer, 32 + hop, 5.8, 5.2, (x, y, nx, ny) => pick(SILVER, clamp(0.78 - nx * 0.3 - ny * 0.3, 0, 1), x, y, 0.14));
    commit(K_BODY);

    // Crisp ringing golden sound-wave burst arcs
    if (ring && (f % 4 < 2)) {
      for (const side of [-1, 1]) {
        const ax = cx + side * 59, ay = 34 + hop;
        for (let k = -9; k <= 9; k++) {
          const arcX = ax + side * Math.round(Math.cos(k * 0.16) * 4);
          putL(arcX, ay + k, Math.abs(k) < 4 ? packHex("#ffffff") : packHex("#ffe868"));
          putL(arcX + side, ay + k, packHex("#ffe868"));
        }
      }
      commit(K_RING);
    }

    // Glossy cobalt-blue enameled case + chrome bezel + crisp analog clock dial (no text)
    ell(cx, cy, 46.5, 45.8, (x, y, nx, ny) => {
      const spec = Math.exp(-Math.pow((nx + 0.42) * 3.0, 2) - Math.pow((ny + 0.44) * 3.0, 2)) * 0.28;
      return pick(BLUE, clamp(0.58 - nx * 0.34 - ny * 0.34 + spec, 0, 1), x, y, 0.22);
    });
    ell(cx, cy, 37.8, 37.2, (x, y, nx, ny) => {
      const d = Math.hypot(nx, ny);
      const bevel = d > 0.88 ? -0.16 : 0.12;
      return pick(SILVER, clamp(0.64 - nx * 0.36 - ny * 0.36 + bevel, 0, 1), x, y, 0.18);
    });
    ell(cx, cy, 31.4, 30.8, (x, y, nx, ny) => {
      const d = Math.hypot(nx, ny);
      const dish = d > 0.86 ? -0.22 * ((d - 0.86) / 0.14) : 0;
      return pick(FACE, clamp(0.82 - nx * 0.16 - ny * 0.16 + dish, 0, 1), x, y, 0.14);
    });

    // 12 crisp geometric hour tick markers (no numerals)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
      const major = (i % 3) === 0;
      const x0 = cx + Math.cos(a) * (major ? 22.0 : 25.0);
      const y0 = cy + Math.sin(a) * (major ? 22.0 : 25.0);
      const x1 = cx + Math.cos(a) * 27.6;
      const y1 = cy + Math.sin(a) * 27.6;
      cap(x0, y0, x1, y1, major ? 1.8 : 1.0, major ? 1.8 : 1.0, () => major ? K_BODY : SILVER[1]);
    }

    // Hour, minute & slender coral-red alarm hand + brass center cap pin
    const hAng = -Math.PI * 0.5 - Math.PI / 6;
    const mAng = -Math.PI * 0.5 + (f / LOOP) * Math.PI * 2 * 0.08 + 0.35;
    cap(cx, cy, cx + Math.cos(hAng) * 15.5, cy + Math.sin(hAng) * 15.5, 2.5, 2.0, () => K_BODY);
    cap(cx, cy, cx + Math.cos(mAng) * 22.8, cy + Math.sin(mAng) * 22.8, 2.0, 1.5, () => K_BODY);
    cap(cx, cy, cx + Math.cos(2.35) * 19.6, cy + Math.sin(2.35) * 19.6, 1.2, 0.9, () => packHex("#e03c42"));
    ell(cx, cy, 4.2, 4.2, (x, y, nx, ny) => pick(BRASS, clamp(0.72 - nx * 0.32 - ny * 0.32, 0, 1), x, y, 0.1));
    putL(cx - 1, cy - 1, BRASS[3]);
    commit(K_BODY);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_alarm_clock_blue_hi;
},
function(){
const daily_bath_duck_hi = (() => {
  // お風呂のアヒル　12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_DUCK = packHex("#3d2218");
  const K_WATER = packHex("#1b4c73");
  const K_FOAM = packHex("#6c8eb3");
  const K_BUB = packHex("#4882ab");
  const DUCK = makeRamp(["#8c4a12", "#bd6d14", "#e09a1a", "#f7c428", "#ffe04d", "#fff288", "#ffffc7"]);
  const WING = makeRamp(["#7a3f10", "#ad6012", "#d48a18", "#f0b624", "#ffda52", "#fff29a"]);
  const BILL = makeRamp(["#7a2210", "#b23c12", "#e06418", "#f78e28", "#ffb859"]);
  const WATER = makeRamp(["#1a5c8a", "#2b82b8", "#4caae0", "#82d4f5", "#c4f1ff", "#eefcff"]);
  const FOAM = makeRamp(["#a8cbe6", "#cfe6f7", "#ebf6fd", "#ffffff"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const bob = Math.sin(ph) * 4.8;
    const rock = Math.sin(ph - 0.5) * 0.088;
    const cr = Math.cos(rock), sr = Math.sin(rock);
    const pivX = 82, pivY = 92 + bob;
    const rx = (lx, ly) => pivX + lx * cr - ly * sr;
    const ry = (lx, ly) => pivY + lx * sr + ly * cr;

    // Back fluffy white bath foam mounds
    for (let i = 0; i < 7; i++) {
      const fx = 34 + i * 16.0;
      const fy = 112 + Math.sin(ph + i * 1.15) * 3.0;
      ell(fx, fy, 13.5, 9.2, (x, y, nx, ny) => pick(FOAM, clamp(0.74 - ny * 0.36 - nx * 0.12, 0, 1), x, y, 0.18));
    }
    commit(K_FOAM);

    // Glossy classic yellow rubber duck body, wing, head & smiling bill via crisp inverse rotation
    for (let y = Math.floor(pivY - 72); y <= Math.ceil(pivY + 38); y++) {
      const dy = y - pivY;
      for (let x = Math.floor(pivX - 60); x <= Math.ceil(pivX + 58); x++) {
        const dx = x - pivX;
        const lx = dx * cr + dy * sr;
        const ly = -dx * sr + dy * cr;
        // Body & upturned tail
        const bodyD = ((lx + 5) * (lx + 5)) / 1840 + ((ly - 5) * (ly - 5)) / 810;
        const tailD = (lx < -18 && ly < 10)
          ? (((lx + 40) * (lx + 40)) / 240 + ((ly + 5 + (lx + 40) * 0.45) * (ly + 5 + (lx + 40) * 0.45)) / 210)
          : 9.0;
        let hit = false;
        if (bodyD <= 1.0 || tailD <= 1.0) {
          const sheen = Math.exp(-Math.pow((lx + 24) / 14, 2) - Math.pow((ly + 11) / 10, 2)) * 0.22;
          const bellyAO = ly > 16 ? -0.18 * ((ly - 16) / 18) : 0;
          putL(x, y, pick(DUCK, clamp(0.62 - (lx / 54) * 0.24 - (ly / 34) * 0.32 + sheen + bellyAO, 0, 1), x, y, 0.22));
          hit = true;
        }
        // Sculpted side wing ridge with glossy bevel highlight & lower shadow
        const wx0 = lx + 5, wy0 = ly - 12;
        const wd = (wx0 * wx0) / 560 + (wy0 * wy0) / 245;
        if (wd <= 1.0 && (wx0 < 0 || Math.abs(wy0) < 13.5 - wx0 * 0.38)) {
          const bevel = wd > 0.78 ? -0.22 : (wy0 < -5 ? 0.14 : 0);
          putL(x, y, pick(WING, clamp(0.66 - wx0 * 0.01 - wy0 * 0.02 + bevel, 0, 1), x, y, 0.2));
          hit = true;
        }
        // Cute smooth round head with tiny top duck tuft
        const hx = lx - 24, hy = ly + 41;
        const headD = (hx * hx) / 685 + (hy * hy) / 620;
        const tuftD = ((hx + 5) * (hx + 5)) / 78 + ((hy + 24) * (hy + 24)) / 58;
        if (headD <= 1.0 || tuftD <= 1.0) {
          const sp = Math.exp(-Math.pow((hx + 10) / 9, 2) - Math.pow((hy + 12) / 7, 2)) * 0.24;
          putL(x, y, pick(DUCK, clamp(0.66 - (hx / 28) * 0.26 - (hy / 26) * 0.3 + sp, 0, 1), x, y, 0.22));
          hit = true;
        }
        if (hit) continue;
      }
    }
    // Glossy rubber highlight oval on crown & soft rosy blush cheek
    ell(rx(14, -55), ry(14, -55), 8.2, 4.2, () => DUCK[6]);
    ell(rx(26, -31), ry(26, -31), 5.6, 3.3, () => packHex("#ff9678"));

    // Cute glossy dark eye with twin bright specular catchlights (periodic blink)
    const blink = f >= 28 && f <= 30;
    if (blink) {
      for (let k = -4; k <= 4; k++) {
        putL(rx(31 + k, -43), ry(31 + k, -43), K_DUCK);
        putL(rx(31 + k, -42), ry(31 + k, -42), K_DUCK);
      }
    } else {
      ell(rx(31, -43), ry(31, -43), 5.0, 5.2, () => K_DUCK);
      ell(rx(29, -45), ry(29, -45), 1.8, 1.8, () => packHex("#ffffff"));
      putL(rx(32, -41), ry(32, -41), packHex("#ffffff"));
    }
    commit(K_DUCK);

    // Smiling plump orange rubber duck bill via inverse rotation
    for (let y = Math.floor(pivY - 46); y <= Math.ceil(pivY - 12); y++) {
      const dy = y - pivY;
      for (let x = Math.floor(pivX + 36); x <= Math.ceil(pivX + 70); x++) {
        const dx = x - pivX;
        const lx = dx * cr + dy * sr;
        const ly = -dx * sr + dy * cr;
        const bx = lx - 51, by = ly + 31;
        if ((bx * bx) / 210 + (by * by) / 68 <= 1.0) {
          const smile = (Math.abs(by - 1.8) < 1.1 && bx > -2 && bx < 10) ? -0.38 : 0;
          const topHL = by < -3 && bx < 4 ? 0.16 : 0;
          putL(x, y, pick(BILL, clamp(0.68 - bx * 0.025 - by * 0.04 + smile + topHL, 0, 1), x, y, 0.16));
        }
      }
    }
    ell(rx(49, -34), ry(49, -34), 3.2, 1.4, () => BILL[4]);
    commit(K_DUCK);

    // Rippling crystal sky-blue bathwater pool foreground
    for (let y = 112; y <= 143; y++) {
      const t = (y - 112) / 31;
      const hw = 61.5 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.14) * 0.9, 2)));
      for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
        const nx = (x - 82) / (hw || 1);
        const wave = Math.sin(nx * 5.2 - ph * 2) * 1.9;
        if (y < 115.2 + wave) continue;
        const crest = Math.abs(y - (115.6 + wave)) < 1.5 ? 0.24 : 0;
        const sheen = Math.sin(nx * 4.5 + ph) * 0.08;
        putL(x, y, pick(WATER, clamp(0.64 - t * 0.42 - Math.abs(nx) * 0.16 + sheen + crest, 0, 1), x, y, 0.22));
      }
    }
    // Foreground clustered white foam mounds overlapping duck belly
    const frontFoam = [
      { x: 31, y: 120, r: 10.2 },
      { x: 58, y: 122, r: 11.8 },
      { x: 89, y: 122, r: 10.8 },
      { x: 121, y: 120, r: 11.2 }
    ];
    for (let i = 0; i < frontFoam.length; i++) {
      const fp = frontFoam[i];
      const fy = fp.y + Math.sin(ph + i * 1.6) * 2.2;
      ell(fp.x, fy, fp.r, fp.r * 0.68, (x, y, nx, ny) => pick(FOAM, clamp(0.76 - ny * 0.36 - nx * 0.1, 0, 1), x, y, 0.16));
    }
    commit(K_WATER);

    // Floating iridescent soap bubbles rising cheerfully around the duck
    const bubs = [
      { bx: 26, by0: 98, phase: 0.0, rMax: 8.2 },
      { bx: 140, by0: 76, phase: 0.22, rMax: 7.4 },
      { bx: 136, by0: 106, phase: 0.56, rMax: 6.2 }
    ];
    for (const b of bubs) {
      const life = ((f / LOOP) + b.phase) % 1;
      const by = b.by0 - life * 50;
      const bx = b.bx + Math.sin(life * Math.PI * 2 + b.phase * 5) * 4.5;
      if (life < 0.84 && by >= 18) {
        const r = b.rMax * (0.58 + Math.sin((life / 0.84) * Math.PI) * 0.42);
        ell(bx, by, r, r, (x, y, nx, ny) => {
          if (Math.hypot(nx, ny) < 0.7) return packHex("#eefaff");
          return packHex(nx > 0 ? "#ffbae8" : "#8cecff");
        });
        ell(bx - r * 0.34, by - r * 0.34, r * 0.24, r * 0.18, () => packHex("#ffffff"));
        commit(K_BUB);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_bath_duck_hi;
}
]);
