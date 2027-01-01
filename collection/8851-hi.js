window.pixelBatch("8851-hi",[
function(){
const char_astronaut_suit_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.24));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((14 + (c & 255) * 0.14) | 0, (14 + ((c >> 8) & 255) * 0.15) | 0, (24 + ((c >> 16) & 255) * 0.22) | 0);
  }

  const R = {
    su: ramp(["#566484", "#8898b6", "#bac7da", "#e0e8f2", "#ffffff"], 10),
    gr: ramp(["#283044", "#4d5770", "#7c88a2", "#aeb9ce"], 8),
    vs: ramp(["#502908", "#9a5514", "#de8e1c", "#f9c638", "#fff09c"], 10)
  };
  const C = {
    rdM: hex("#d4363c"), rdL: hex("#ff7d70"), blM: hex("#265ab0"), blL: hex("#66a6f0"),
    gnL: hex("#46e486"), vsW: hex("#fffdf0"), starW: hex("#ffffff"), starB: hex("#a0dbff"), starY: hex("#fff09c")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texSuit(x, y) { return (noise(x * 0.22, y * 0.22) - 0.5) * 0.08 + (((y % 7) === 0) ? -0.02 : 0); }
  function ell(cx, cy, rx, ry, r, texFn, d = 0.22) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn, d = 0.2) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.65;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function poly(pts, r, texFn, d = 0.22) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = 0.98 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52);
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - N * 2 - 1] || layer[i - N - 2])) main[i] = mix(main[i], 0xff16182c, 0.26);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const fx0 = Math.round(Math.sin(ph) * 2.8);
    const fy = Math.round(Math.sin(ph) * 6.8);
    const drift = Math.sin(ph - 0.8) * 4.2;
    const wave = Math.sin(ph * 2) * 0.45;
    const ledOn = (f % 16) < 8;

    // 1. Bulky PLSS life-support backpack + radio antenna peeking behind
    part(() => {
      const bx = 40 + fx0, by = 52 + fy;
      poly([[bx, by], [bx + 35, by], [bx + 33, by + 54], [bx - 4, by + 51]], R.su, texSuit);
      rect(bx + 3, by + 9, 14, 5, C.rdM);
      rect(bx + 3, by + 20, 12, 5, R.gr[3]);
      for (let y = 0; y < 5; y += 2) seg(bx + 4, by + 21 + y, bx + 14, by + 21 + y, R.gr[0], 1);
      // Tall antenna
      seg(bx + 5, by, bx + 2, by - 28, R.gr[5], 2);
      ell(bx + 2, by - 30, 3.6, 3.6, ledOn ? C.rdL : C.rdM);
      if (ledOn) px(bx + 1, by - 31, C.vsW);
    });

    // 2. Weightlessly drifting bent legs & heavy moon boots
    part(() => {
      const lx = 61 + fx0, ly = 105 + fy;
      cap(lx + 2, ly, lx - 11, ly + 19 + drift, 9.6, 8.4, R.su, texSuit);
      ell(lx - 14, ly + 26 + drift, 11.4, 7.6, R.gr, null);
      rect(lx - 24, ly + 28 + Math.round(drift), 19, 5, R.gr[0]);
      // Front leg bent higher
      cap(lx + 26, ly - 2, lx + 33, ly + 17 - drift * 0.7, 10.0, 8.6, R.su, texSuit);
      ell(lx + 35, ly + 24 - drift * 0.7, 11.6, 7.6, R.gr, null);
      rect(lx + 25, ly + 26 - Math.round(drift * 0.7), 19, 5, R.gr[0]);
      // Red knee bands & boot bellows ridges
      rect(lx - 13, ly + 11 + Math.round(drift * 0.5), 11, 5, C.rdM);
      rect(lx + 23, ly + 9 - Math.round(drift * 0.4), 11, 5, C.rdM);
      seg(lx - 20, ly + 24 + Math.round(drift), lx - 8, ly + 24 + Math.round(drift), R.gr[6], 1);
      seg(lx + 29, ly + 22 - Math.round(drift * 0.7), lx + 41, ly + 22 - Math.round(drift * 0.7), R.gr[6], 1);
    });

    // 3. Left drifting arm
    part(() => {
      cap(56 + fx0, 80 + fy, 40 + fx0, 98 + fy + Math.round(drift * 0.4), 8.4, 7.0, R.su, texSuit);
      ell(38 + fx0, 101 + fy + Math.round(drift * 0.4), 7.6, 6.6, R.gr, null);
      px(36 + fx0, 98 + fy + Math.round(drift * 0.4), R.gr[7]);
    });

    // 4. Chunky padded EVA torso & chest telemetry control unit
    part(() => {
      ell(77 + fx0, 92 + fy, 26.2, 22.4, R.su, texSuit);
      ell(77 + fx0, 73 + fy, 20.0, 6.2, R.gr, null);
      rect(54 + fx0, 84 + fy, 12, 5, C.blM);
      rect(91 + fx0, 84 + fy, 10, 5, C.rdM);
      // Chest module
      rect(66 + fx0, 82 + fy, 24, 19, R.su[4]);
      rect(68 + fx0, 84 + fy, 20, 15, R.gr[0]);
      // Blinking telemetry LEDs
      rect(71 + fx0, 87 + fy, 5, 5, ledOn ? C.gnL : C.blL);
      rect(78 + fx0, 87 + fy, 5, 5, ledOn ? C.rdL : R.vs[8]);
      rect(71 + fx0, 94 + fy, 13, 3, C.blL);
      // Waist belt ring
      rect(56 + fx0, 103 + fy, 42, 5, R.gr[3]);
      seg(57 + fx0, 103 + fy, 97 + fx0, 103 + fy, R.gr[7], 1);
    });

    // 5. Raised waving gloved arm
    part(() => {
      const hx = Math.round(122 + fx0 + Math.sin(wave) * 8.0);
      const hy = Math.round(59 + fy - Math.cos(wave) * 3.5);
      cap(96 + fx0, 80 + fy, 112 + fx0, 73 + fy, 8.6, 7.2, R.su, texSuit);
      cap(112 + fx0, 73 + fy, hx, hy, 7.6, 6.8, R.su, texSuit);
      rect(107 + fx0, 68 + fy, 10, 5, C.rdM);
      ell(hx, hy - 2, 8.4, 8.0, R.gr, null);
      seg(hx - 4, hy - 8, hx - 5, hy - 4, R.gr[7], 2);
      seg(hx + 3, hy - 8, hx + 4, hy - 4, R.gr[7], 2);
    });

    // 6. Big EVA helmet with glossy reflective GOLD dome visor
    part(() => {
      const hx = 80 + fx0, hy = 50 + fy;
      ell(hx, hy, 30.4, 28.4, R.su, texSuit);
      ell(hx - 7, hy - 21, 12.2, 4.8, R.su[9]);
      ell(hx + 5, hy + 2, 23.0, 19.2, R.gr, null);
      // Rich metallic gold reflective dome visor
      ell(hx + 5, hy + 2, 20.0, 16.4, R.vs, null, 0.16);
      // Diagonal moving sunlight horizon reflection sweep
      const gl = (f % 48) / 48;
      const sx = hx - 4 + Math.sin(gl * Math.PI * 2) * 3.5;
      seg(sx - 5, hy - 7, sx + 3, hy - 9, C.vsW, 3);
      seg(sx - 7, hy - 2, sx + 5, hy - 6, C.vsW, 3);
      seg(sx - 5, hy + 2, sx + 3, hy, R.vs[8], 2);
      // Distant cyan planet reflection dot inside visor
      ell(hx + 14, hy + 7, 3.2, 2.2, C.starB);
      px(hx + 13, hy + 6, C.vsW);
      // Side earphone pods
      ell(hx - 26, hy + 2, 5.0, 8.2, R.gr, null);
    });

    // 7. Twinkling crisp drifting space stars
    const stars = [
      { x: 25, y: 27, off: 0, col: C.starY },
      { x: 136, y: 108, off: 16, col: C.starB },
      { x: 27, y: 129, off: 32, col: C.starW }
    ];
    for (const s of stars) {
      const t = (f + s.off) % 36;
      if (t < 10) {
        const rad = [0, 2, 4, 5, 4, 2, 1, 0, 0, 0][t];
        if (rad > 0) {
          const e = R.gr[1];
          fx[s.y * N + s.x] = C.starW;
          for (let k = 1; k <= rad; k++) {
            const c = k === rad ? s.col : C.starW;
            fx[s.y * N + s.x - k] = c; fx[s.y * N + s.x + k] = c;
            fx[(s.y - k) * N + s.x] = c; fx[(s.y + k) * N + s.x] = c;
          }
          fx[s.y * N + s.x - rad - 1] = e; fx[s.y * N + s.x + rad + 1] = e;
          fx[(s.y - rad - 1) * N + s.x] = e; fx[(s.y + rad + 1) * N + s.x] = e;
        }
      }
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_astronaut_suit_hi;
},
function(){
const char_soccer_player_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.24));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((14 + (c & 255) * 0.14) | 0, (12 + ((c >> 8) & 255) * 0.14) | 0, (24 + ((c >> 16) & 255) * 0.20) | 0);
  }

  const R = {
    bl: ramp(["#12245a", "#1e48a4", "#3678e4", "#70b0ff", "#b8dcff"], 9),
    wh: ramp(["#8290ac", "#bcc8dc", "#e2e8f2", "#ffffff"], 8),
    sk: ramp(["#bc7660", "#df9e82", "#f6c4a4", "#ffe4ce"], 8),
    hr: ramp(["#1e121c", "#3e262c", "#6c4444", "#986a62"], 8),
    cl: ramp(["#1e1c30", "#c64018", "#f4782e", "#ffb266"], 8)
  };
  const C = {
    blush: hex("#f28884"), ballD: hex("#1f2232"), ballM: hex("#4c5472"),
    eyeD: hex("#1f1422"), eyeW: hex("#ffffff"), mouth: hex("#ac3448"),
    puff: hex("#eef4ff"), puffO: hex("#8a98b6")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texJersey(x, y) { return ((x & 1) !== (y & 1) ? 0.02 : -0.02) + (noise(x * 0.22, y * 0.22) - 0.5) * 0.06; }
  function ell(cx, cy, rx, ry, r, texFn, d = 0.22) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn, d = 0.2) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.65;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function poly(pts, r, texFn, d = 0.22) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = 0.98 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52);
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - N * 2 - 1] || layer[i - N - 2])) main[i] = mix(main[i], 0xff161428, 0.25);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const u = (f % 24) / 24;
    const arc = 4 * u * (1 - u);
    const kick = u < 0.24 ? Math.sin(u / 0.24 * Math.PI) : 0;
    const bob = Math.round(-Math.sin(u * Math.PI) * 4.8);
    const spin = f * Math.PI * 2 / 24;

    // 1. Dynamic balance arms spread out
    part(() => {
      cap(52, 81 + bob, 33, 70 + bob - kick * 5, 6.6, 5.6, R.sk, null);
      cap(52, 81 + bob, 44, 75 + bob, 8.0, 7.2, R.bl, texJersey);
      ell(30, 68 + bob - kick * 5, 5.8, 5.6, R.sk, null);
      cap(92, 81 + bob, 113, 76 + bob + kick * 5, 6.6, 5.6, R.sk, null);
      cap(92, 81 + bob, 99, 78 + bob, 8.0, 7.2, R.bl, texJersey);
      ell(115, 74 + bob + kick * 5, 5.8, 5.6, R.sk, null);
    });

    // 2. Planted left leg + knee-lifting kicking right leg & orange cleats
    part(() => {
      cap(61, 108 + bob, 54, 130, 7.2, 6.0, R.sk, null);
      cap(56, 120, 54, 132, 6.8, 6.0, R.bl, texJersey);
      rect(49, 122, 12, 3, R.wh[7]);
      ell(52, 137, 12.2, 6.6, R.cl, null);
      for (const sx of [44, 51, 58]) rect(sx, 141, 3, 2, R.wh[7]);
      // Kicking right leg arcing up to meet ball
      const kx = 96 + kick * 7, ky = 118 + bob - kick * 16;
      cap(82, 106 + bob, 89, 115 + bob - kick * 7, 7.4, 6.4, R.sk, null);
      cap(89, 115 + bob - kick * 7, kx, ky, 6.8, 6.0, R.bl, texJersey);
      rect(Math.round(kx - 5), Math.round(ky - 7), 12, 3, R.wh[7]);
      ell(kx + 4, ky + 3, 12.2, 6.6, R.cl, null);
      for (const sx of [-3, 4, 10]) rect(Math.round(kx + sx), Math.round(ky + 7), 3, 2, R.wh[7]);
    });

    // 3. Striped blue-and-white jersey & sporty shorts
    part(() => {
      poly([[52, 101 + bob], [92, 101 + bob], [99, 115 + bob], [73, 112 + bob], [47, 115 + bob]], R.wh, texJersey);
      seg(52, 101 + bob, 49, 114 + bob, R.bl[4], 3);
      seg(92, 101 + bob, 96, 114 + bob, R.bl[4], 3);
      poly([[49, 75 + bob], [94, 75 + bob], [92, 103 + bob], [52, 103 + bob]], R.bl, texJersey);
      for (const sx of [58, 72, 85]) rect(sx, 75 + bob, 6, 28, R.wh[7]);
      // V collar & subtle chest badge
      rect(63, 75 + bob, 18, 4, R.wh[7]);
      rect(66, 77 + bob, 12, 2, R.bl[4]);
      rect(71, 84 + bob, 6, 11, R.bl[0]);
      rect(72, 85 + bob, 4, 9, R.bl[1]);
    });

    // 4. Head, energetic wink/smile & spiky dark hair with sweatband
    part(() => {
      ell(72, 52 + bob, 24.0, 22.0, R.sk, null, 0.14);
      ell(53, 57 + bob, 4.8, 2.6, C.blush);
      ell(87, 57 + bob, 4.8, 2.6, C.blush);
      // Left eye
      ell(62, 49 + bob, 4.4, 5.4, C.eyeD);
      rect(60, 46 + bob, 2, 3, C.eyeW);
      // Right eye winks playfully on kick beat!
      if (kick > 0.42) {
        seg(78, 48 + bob, 84, 51 + bob, C.eyeD, 2);
        seg(78, 53 + bob, 84, 51 + bob, C.eyeD, 2);
      } else {
        ell(81, 49 + bob, 4.4, 5.4, C.eyeD);
        rect(79, 46 + bob, 2, 3, C.eyeW);
      }
      // Big joyful grin
      ell(72, 62 + bob, 6.4, 4.4, C.mouth);
      rect(67, 59 + bob, 10, 2, C.eyeW);
      px(72, 54 + bob, R.sk[1]);
      // Spiky dark hair
      poly([
        [45, 48 + bob], [40, 33 + bob], [51, 31 + bob], [49, 17 + bob],
        [63, 24 + bob], [72, 14 + bob], [82, 24 + bob], [94, 18 + bob],
        [96, 31 + bob], [106, 36 + bob], [99, 48 + bob], [96, 38 + bob],
        [52, 38 + bob]
      ], R.hr, null, 0.22);
      seg(58, 24 + bob, 80, 22 + bob, R.hr[7], 2);
      // Sporty blue-white sweatband
      rect(49, 34 + bob, 46, 7, R.bl[5]);
      rect(49, 36 + bob, 46, 2, R.wh[7]);
    });

    // 5. Spinning black-and-white soccer ball juggling in parabola
    part(() => {
      const bx = 125, by = Math.round(104 - arc * 46);
      ell(bx, by, 16.0, 16.0, R.wh, null, 0.14);
      const ox0 = Math.round(Math.cos(spin) * 2.6);
      const oy0 = Math.round(Math.sin(spin) * 2.6);
      ell(bx + ox0, by + oy0, 5.2, 4.6, C.ballD);
      for (let k = 0; k < 5; k++) {
        const ang = spin + k * Math.PI * 2 / 5 + 0.3;
        const px0 = bx + Math.cos(ang) * 12.2;
        const py0 = by + Math.sin(ang) * 12.2;
        seg(bx + ox0, by + oy0, px0, py0, C.ballM, 2);
        ell(px0, py0, 3.2, 3.2, C.ballD);
      }
      ell(bx - 6, by - 7, 3.2, 2.2, R.wh[7]);
    });

    // 6. Crisp contact bounce puff when cleat taps ball
    if (u < 0.28) {
      const px0 = 120, py0 = 117;
      const sp = Math.round(u * 38);
      for (const sx of [px0 - sp, px0 + 10 + sp]) {
        if (sx > 8 && sx < N - 8) {
          fx[py0 * N + sx] = C.puff; fx[py0 * N + sx + 1] = C.puff;
          fx[(py0 + 1) * N + sx] = C.puffO; fx[(py0 + 1) * N + sx + 1] = C.puffO;
        }
      }
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_soccer_player_hi;
},
function(){
const mon_green_slime_king_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.2));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((10 + (c & 255) * 0.14) | 0, (22 + ((c >> 8) & 255) * 0.18) | 0, (16 + ((c >> 16) & 255) * 0.16) | 0);
  }

  const R = {
    sl: ramp(["#09382a", "#116646", "#22a460", "#4dd87e", "#9affae", "#eaffec"], 12),
    lf: ramp(["#184e1c", "#348a2c", "#6ec93e", "#b8f26a", "#f2ffaa"], 9),
    st: ramp(["#2c4a1d", "#5b8a32", "#94c454"], 6)
  };
  const C = {
    eyeD: hex("#121e1a"), eyeG: hex("#1d5e48"), eyeW: hex("#ffffff"),
    blush: hex("#ff90a0"), slW: hex("#f4fff6"), bub: hex("#9effbd"), bubO: hex("#26985e"),
    mouth: hex("#112e22"), spk: hex("#eaffaa")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        const l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        const l = 0.30 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.65;
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.18));
      }
    }
  }
  function poly(pts, r) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          const l = 0.96 - ((x - x0) / w * 0.36 + (y - y0) / h * 0.54);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.18));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const t = f / 36;
    let sx = 1, sy = 1, lift = 0, leafTilt = 0;
    if (t < 0.18) {
      const k = Math.sin(t / 0.18 * Math.PI * 0.5);
      sx = 1 + k * 0.18; sy = 1 - k * 0.22; leafTilt = -k * 6.0;
    } else if (t < 0.42) {
      const u = (t - 0.18) / 0.24;
      sx = 1.18 - u * 0.34; sy = 0.78 + u * 0.40;
      lift = Math.sin(u * Math.PI * 0.5) * 32;
      leafTilt = u * 5.0;
    } else if (t < 0.68) {
      const u = (t - 0.42) / 0.26;
      sx = 0.84 + Math.sin(u * Math.PI) * 0.18;
      sy = 1.18 - Math.sin(u * Math.PI) * 0.18;
      lift = 32 - Math.pow(u, 1.8) * 32;
      leafTilt = Math.cos(u * Math.PI) * 5.2;
    } else {
      const u = (t - 0.68) / 0.32;
      const damp = Math.exp(-u * 3.8) * Math.sin(u * Math.PI * 3.0);
      sx = 1 + damp * 0.20; sy = 1 - damp * 0.20;
      leafTilt = damp * 7.0;
    }

    const cx = 82;
    const base = Math.round(140 - lift);
    const rx = 47.0 * sx;
    const ry = 39.0 * sy;
    const cy = base - ry * 0.72;
    const blink = f >= 16 && f <= 18;

    // 1. Translucent emerald teardrop slime body with caustic bounce & internal bubbles
    part(() => {
      const topY = Math.floor(cy - ry - 6);
      for (let y = topY; y <= Math.ceil(base + 1); y++) {
        const ny = (y - (cy - ry)) / (base - (cy - ry) || 1);
        if (ny < 0 || ny > 1) continue;
        const widthCurve = Math.sin(Math.pow(ny, 0.62) * Math.PI * 0.80) * (0.46 + 0.62 * ny);
        const halfW = rx * Math.max(0.08, widthCurve);
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
          const u = (x - cx) / (halfW || 1);
          const edge = Math.sqrt(Math.max(0, 1 - u * u));
          let l = 0.24 + (-0.36 * u - 0.44 * (ny - 0.45) + 0.56 * edge) * 0.72;
          // Translucent subsurface caustic glow inside lower belly
          if (ny > 0.62 && ny < 0.92 && Math.abs(u) < 0.76) {
            l += Math.sin((ny - 0.62) / 0.30 * Math.PI) * (0.76 - Math.abs(u)) * 0.62;
          }
          // Subtle inner rim thickness dark edge
          if (edge < 0.22) l -= (0.22 - edge) * 1.4;
          if (ny > 0.92) l = 0.14;
          px(x, y, shade(R.sl, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.18));
        }
      }
      // Wet glossy specular sheen highlight on upper-left curve
      ell(cx - rx * 0.35, cy - ry * 0.18, 10.6 * sx, 5.2 * sy, C.slW);
      ell(cx - rx * 0.52, cy + ry * 0.12, 4.4 * sx, 4.2 * sy, R.sl[10]);
      // Subtle translucent back rim arc
      seg(cx + rx * 0.58, cy - ry * 0.08, cx + rx * 0.68, cy + ry * 0.36, R.sl[8], 2);

      // Drifting translucent internal gel bubbles
      for (const [bx, off, br] of [[-17, 0, 4.2], [19, 12, 5.2], [4, 24, 3.4], [-9, 18, 2.8]]) {
        const bt = ((f + off) % 36) / 36;
        const bx0 = cx + bx * sx;
        const by0 = base - 12 - bt * ry * 1.1;
        ell(bx0, by0, br + 1, br + 1, C.bubO);
        ell(bx0, by0, br, br, C.bub);
        px(Math.round(bx0 - br * 0.4), Math.round(by0 - br * 0.4), C.slW);
      }

      // Adorable sparkling slime eyes & rosy cheeks
      const ey = Math.round(cy + ry * 0.25);
      const exOff = Math.round(16.8 * sx);
      for (const side of [-1, 1]) {
        const ex = cx + side * exOff;
        if (blink) {
          seg(ex - 6, ey, ex + 6, ey, C.eyeD, 3);
        } else {
          ell(ex, ey, 6.4, 8.2, C.eyeD);
          ell(ex, ey + 3, 4.4, 3.4, C.eyeG);
          rect(ex - 3, ey - 5, 4, 4, C.eyeW);
          px(ex + 2, ey + 3, R.sl[10]);
        }
      }
      ell(cx - exOff - 9, ey + 8, 5.6, 3.2, C.blush);
      ell(cx + exOff + 9, ey + 8, 5.6, 3.2, C.blush);
      seg(cx - 8, ey + 9, cx + 8, ey + 9, C.mouth, 2);
      px(cx - 10, ey + 7, C.mouth); px(cx + 10, ey + 7, C.mouth);
    });

    // 2. Bouncing twin-leaf forest sprout growing on crown
    part(() => {
      const tx = cx, ty = Math.round(cy - ry + 4);
      cap(tx, ty + 5, tx + leafTilt * 0.5, ty - 16, 3.6, 3.0, R.st);
      // Left veined sprouting leaf
      poly([
        [tx + leafTilt * 0.4, ty - 14],
        [tx - 19 + leafTilt * 0.8, ty - 25],
        [tx - 29 + leafTilt, ty - 18],
        [tx - 17 + leafTilt * 0.7, ty - 8]
      ], R.lf);
      seg(tx + leafTilt * 0.4, ty - 14, tx - 23 + leafTilt, ty - 19, R.lf[8], 2);
      seg(tx - 12 + leafTilt * 0.7, ty - 12, tx - 21 + leafTilt, ty - 17, R.lf[1], 1);
      // Right smaller sprouting leaf
      poly([
        [tx + leafTilt * 0.4, ty - 14],
        [tx + 17 + leafTilt * 0.7, ty - 28],
        [tx + 28 + leafTilt, ty - 22],
        [tx + 16 + leafTilt * 0.6, ty - 9]
      ], R.lf);
      seg(tx + leafTilt * 0.4, ty - 14, tx + 23 + leafTilt, ty - 22, R.lf[8], 2);
    });

    // 3. Cute shiny jump sparkles at apex
    if (lift > 22) {
      for (const [sx0, sy0] of [[28, 56], [134, 48]]) {
        fx[sy0 * N + sx0] = C.slW;
        for (let k = 1; k <= 4; k++) {
          const c = k > 2 ? C.spk : C.slW;
          fx[sy0 * N + sx0 - k] = c; fx[sy0 * N + sx0 + k] = c;
          fx[(sy0 - k) * N + sx0] = c; fx[(sy0 + k) * N + sx0] = c;
        }
      }
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mon_green_slime_king_hi;
},
function(){
const mon_fire_imp_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.22));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((20 + (c & 255) * 0.16) | 0, (10 + ((c >> 8) & 255) * 0.12) | 0, (18 + ((c >> 16) & 255) * 0.18) | 0);
  }

  const R = {
    rd: ramp(["#48101c", "#861b26", "#c63230", "#ee6042", "#ffa87a"], 10),
    wg: ramp(["#1e0e22", "#461d3e", "#76305a", "#ad4c78"], 8),
    hn: ramp(["#5a3c1c", "#a47438", "#e2b25e", "#fff2a8"], 8)
  };
  const C = {
    ink: hex("#24101c"), eyeA: hex("#ffc82c"), eyeW: hex("#fff8c0"), fng: hex("#fff8ee"),
    flR: hex("#c42614"), flO: hex("#f66816"), flY: hex("#ffcc2c"), flW: hex("#fffab4")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        const l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.22));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        const l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.66;
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
      }
    }
  }
  function poly(pts, r) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          const l = 0.96 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.22));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 36;
    const hover = Math.round(Math.sin(ph) * 6.5);
    const flap = Math.sin(ph * 3) * 14.5;
    const tw = Math.sin(ph * 2) * 6.5;
    const cx = 75, cy = 78 + hover;

    // 1. Spiky veined bat wings flapping behind
    part(() => {
      for (const s of [-1, 1]) {
        const sx = cx + s * 18, sy = cy + 6;
        poly([
          [sx, sy],
          [cx + s * 49, sy - 20 + flap],
          [cx + s * 58, sy - 5 + flap * 0.7],
          [cx + s * 47, sy + 2 + flap * 0.45],
          [cx + s * 40, sy + 16 + flap * 0.25],
          [cx + s * 20, sy + 16]
        ], R.wg);
        seg(sx, sy, cx + s * 49, sy - 20 + flap, R.wg[7], 3);
        seg(sx, sy, cx + s * 47, sy + 2 + flap * 0.45, R.wg[0], 2);
        seg(sx, sy, cx + s * 40, sy + 16 + flap * 0.25, R.wg[0], 2);
      }
    });

    // 2. S-curving devil tail tipped with dancing flame
    let tipX = 128, tipY = 82 + hover;
    part(() => {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        pts.push([87 + t * 44, 108 + hover - Math.sin(t * Math.PI * 1.4) * 21 + tw * t * 0.6]);
      }
      for (let i = 1; i < pts.length; i++) {
        cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 5.2 - i * 0.22, 4.9 - i * 0.22, R.rd);
      }
      tipX = Math.round(pts[12][0]);
      tipY = Math.round(pts[12][1]);
      poly([[tipX - 5, tipY + 2], [tipX + 5, tipY + 2], [tipX, tipY - 9]], R.rd[1]);
    });

    // 3. Tucked dangling imp legs & clawed feet
    part(() => {
      cap(cx - 10, cy + 28, cx - 16, cy + 44, 6.4, 5.2, R.rd);
      cap(cx + 10, cy + 28, cx + 16, cy + 44, 6.4, 5.2, R.rd);
      ell(cx - 18, cy + 46, 7.0, 4.6, R.rd);
      ell(cx + 18, cy + 46, 7.0, 4.6, R.rd);
    });

    // 4. Compact imp torso, warm belly patch & playful clawed arms
    part(() => {
      ell(cx, cy + 21, 19.2, 17.6, R.rd);
      ell(cx, cy + 23, 11.4, 11.4, [R.rd[5], R.rd[7], R.rd[9]]);
      cap(cx - 16, cy + 14, cx - 30, cy + 25, 5.6, 4.6, R.rd);
      ell(cx - 32, cy + 26, 5.8, 5.2, R.rd);
      cap(cx + 16, cy + 14, cx + 30, cy + 23, 5.6, 4.6, R.rd);
      ell(cx + 32, cy + 24, 5.8, 5.2, R.rd);
      seg(cx - 36, cy + 23, cx - 39, cy + 21, C.fng, 2);
      seg(cx + 36, cy + 21, cx + 39, cy + 19, C.fng, 2);
    });

    // 5. Big expressive imp head, pointed ears, curved ringed horns & sly fang grin
    part(() => {
      poly([[cx - 22, cy - 7], [cx - 42, cy - 16], [cx - 27, cy + 4]], R.rd);
      poly([[cx + 22, cy - 7], [cx + 42, cy - 16], [cx + 27, cy + 4]], R.rd);
      // Curved ivory-gold horns with subtle growth rings
      cap(cx - 16, cy - 23, cx - 25, cy - 42, 6.2, 2.2, R.hn);
      cap(cx + 16, cy - 23, cx + 25, cy - 42, 6.2, 2.2, R.hn);
      seg(cx - 20, cy - 29, cx - 14, cy - 30, R.hn[1], 1);
      seg(cx + 20, cy - 29, cx + 14, cy - 30, R.hn[1], 1);
      ell(cx, cy - 7, 26.6, 22.4, R.rd);
      ell(cx - 9, cy - 19, 8.8, 4.6, R.rd[9]);
      // Glowing mischievous slanted amber eyes
      poly([[cx - 17, cy - 11], [cx - 5, cy - 7], [cx - 7, cy - 2], [cx - 16, cy - 4]], C.ink);
      poly([[cx - 15, cy - 9], [cx - 7, cy - 6], [cx - 8, cy - 3], [cx - 14, cy - 5]], C.eyeA);
      rect(cx - 12, cy - 8, 3, 2, C.eyeW);
      poly([[cx + 5, cy - 7], [cx + 17, cy - 11], [cx + 16, cy - 4], [cx + 7, cy - 2]], C.ink);
      poly([[cx + 7, cy - 6], [cx + 15, cy - 9], [cx + 14, cy - 5], [cx + 8, cy - 3]], C.eyeA);
      rect(cx + 9, cy - 8, 3, 2, C.eyeW);
      seg(cx - 18, cy - 14, cx - 5, cy - 9, R.rd[0], 3);
      seg(cx + 5, cy - 9, cx + 18, cy - 14, R.rd[0], 3);
      // Cheeky fang grin
      seg(cx - 10, cy + 2, cx + 10, cy + 2, C.ink, 4);
      rect(cx - 8, cy, 4, 5, C.fng);
      rect(cx + 4, cy, 4, 5, C.fng);
    });

    // 6. Curling S-shaped multi-tongue tail flame seamlessly seated on spear tip
    const fht = 28 + Math.round(Math.sin(ph * 6) * 5.0);
    const fmask = [];
    for (let j = 0; j < fht; j++) {
      const k = j / fht;
      const bulb = Math.sin(Math.pow(k, 0.55) * Math.PI);
      const rw = Math.max(1.2, bulb * 11.4 * (1 - k * 0.45));
      const sx = tipX + Math.round(Math.sin(ph * 4 + k * 4.2) * (2.2 + k * 6.0));
      const sy = tipY + 1 - j;
      for (let i = -Math.ceil(rw); i <= Math.ceil(rw); i++) {
        const d = Math.abs(i) / (rw || 1);
        const col = (d < 0.34 && k < 0.50) ? C.flW : (d < 0.62 && k < 0.72) ? C.flY : (d < 0.86) ? C.flO : C.flR;
        if (sy > 8 && sx + i > 8 && sx + i < N - 9) {
          fx[sy * N + sx + i] = col;
          fmask.push([sx + i, sy]);
        }
      }
    }
    for (const [fx0, fy0] of fmask) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = fx0 + dx, ny = fy0 + dy;
        if (nx > 7 && ny > 7 && nx < N - 8 && ny < N - 8 && !fx[ny * N + nx]) fx[ny * N + nx] = C.ink;
      }
    }
    for (let k = 0; k < 2; k++) {
      const em = ((f + k * 9) % 18) / 18;
      const ex = Math.round(tipX + Math.sin(em * Math.PI * 2 + k * 2) * 7.2);
      const ey = Math.round(tipY - 26 - em * 20);
      if (ey > 9 && ex > 9 && ex < N - 10) {
        rect(ex, ey, 2, 2, em < 0.5 ? C.flW : C.flY);
      }
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mon_fire_imp_hi;
},
function(){
const mon_ice_golem_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.2));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((12 + (c & 255) * 0.14) | 0, (18 + ((c >> 8) & 255) * 0.16) | 0, (30 + ((c >> 16) & 255) * 0.24) | 0);
  }

  const R = {
    ic: ramp(["#153058", "#255896", "#4694d4", "#82cff6", "#ccf4ff", "#ffffff"], 11),
    cr: ramp(["#0f1e5c", "#1b4cc6", "#4aa6ff", "#c4f8ff", "#ffffff"], 9)
  };
  const C = {
    ink: hex("#141e34"), eye: hex("#ccfbff"), frW: hex("#ffffff"), frC: hex("#9ae8ff")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texIce(x, y) { return (noise(x * 0.18, y * 0.18) - 0.5) * 0.14; }
  function poly(pts, r, texFn, fixedL) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = fixedL !== undefined ? fixedL : (0.98 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.52));
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }
  function crystal(x, y, r, bright) {
    x = Math.round(x); y = Math.round(y);
    if (x < 10 || y < 10 || x > N - 11 || y > N - 11) return;
    fx[y * N + x] = C.frW;
    for (let k = 1; k <= r; k++) {
      const col = bright && k < r ? C.frW : C.frC;
      const e = R.ic[2];
      fx[y * N + x - k] = col; fx[y * N + x + k] = col;
      fx[(y - k) * N + x] = col; fx[(y + k) * N + x] = col;
      if (k === r) {
        fx[y * N + x - k - 1] = e; fx[y * N + x + k + 1] = e;
        fx[(y - k - 1) * N + x] = e; fx[(y + k + 1) * N + x] = e;
      }
    }
    if (r >= 3) {
      fx[(y - 2) * N + x - 2] = R.ic[4]; fx[(y - 2) * N + x + 2] = R.ic[4];
      fx[(y + 2) * N + x - 2] = R.ic[4]; fx[(y + 2) * N + x + 2] = R.ic[4];
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const heave = Math.round(Math.sin(ph) * 4.5);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Heavy faceted glacial legs & blocky toes
    part(() => {
      poly([[55, 110 + heave * 0.4], [75, 110 + heave * 0.4], [73, 138], [48, 138]], R.ic, texIce);
      poly([[55, 110 + heave * 0.4], [64, 112 + heave * 0.4], [58, 137], [48, 138]], R.ic, texIce, 0.72);
      seg(57, 112, 52, 135, R.ic[10], 2);
      poly([[89, 110 + heave * 0.4], [109, 110 + heave * 0.4], [116, 138], [91, 138]], R.ic, texIce);
      seg(93, 112, 94, 135, R.ic[9], 2);
      rect(46, 134, 28, 7, R.ic[4]); seg(46, 134, 62, 134, R.ic[10], 2);
      rect(91, 134, 28, 7, R.ic[4]); seg(91, 134, 107, 134, R.ic[10], 2);
    });

    // 2. Massive crystalline torso with glowing pulsing sapphire chest mana-core
    part(() => {
      poly([[62, 96 + heave], [102, 96 + heave], [109, 114 + heave * 0.5], [55, 114 + heave * 0.5]], R.ic, texIce);
      poly([
        [41, 60 + heave], [59, 46 + heave], [105, 46 + heave], [123, 60 + heave],
        [112, 101 + heave], [52, 101 + heave]
      ], R.ic, texIce);
      // Facet planes + crisp white bevels
      poly([[44, 60 + heave], [61, 48 + heave], [80, 58 + heave], [58, 82 + heave]], R.ic, texIce, 0.80);
      poly([[104, 48 + heave], [120, 60 + heave], [109, 98 + heave], [95, 76 + heave]], R.ic, texIce, 0.25);
      seg(47, 62 + heave, 61, 50 + heave, R.ic[10], 2);
      seg(59, 82 + heave, 54, 98 + heave, R.ic[0], 2);
      // Refraction crack lines
      seg(52, 70 + heave, 64, 78 + heave, R.ic[0], 1);
      seg(104, 72 + heave, 114, 66 + heave, R.ic[1], 1);
      // Glowing sapphire mana-core diamond
      const cx = 82, cy = 73 + heave;
      poly([[cx, cy - 18], [cx + 16, cy], [cx, cy + 18], [cx - 16, cy]], C.ink);
      poly([[cx, cy - 14], [cx + 12, cy], [cx, cy + 14], [cx - 12, cy]], pulse > 0.55 ? [R.cr[4], R.cr[6], R.cr[8]] : R.cr);
      poly([[cx, cy - 13], [cx - 11, cy], [cx, cy - 1]], R.cr[7], null);
      seg(cx, cy - 12, cx, cy + 10, R.ic[10], 2);
      rect(cx - 4, cy - 4, 4, 4, R.ic[10]);
    });

    // 3. Towering crystal-spike shoulders & chunky angular gauntlet fists
    part(() => {
      // Left shoulder cluster & heavy fist
      poly([
        [18, 59 + heave], [25, 32 + heave], [41, 41 + heave], [48, 24 + heave],
        [55, 55 + heave], [36, 75 + heave]
      ], R.ic, texIce);
      seg(27, 36 + heave, 27, 60 + heave, R.ic[10], 2);
      seg(47, 28 + heave, 43, 52 + heave, R.ic[9], 2);
      poly([[18, 73 + heave], [43, 73 + heave], [46, 110 + heave], [23, 114 + heave], [16, 93 + heave]], R.ic, texIce);
      seg(20, 77 + heave, 39, 77 + heave, R.ic[10], 2);
      seg(27, 106 + heave, 27, 112 + heave, C.ink, 2);
      seg(34, 106 + heave, 34, 112 + heave, C.ink, 2);
      // Right shoulder cluster & heavy fist
      poly([
        [116, 24 + heave], [123, 41 + heave], [139, 32 + heave], [146, 59 + heave],
        [128, 75 + heave], [109, 55 + heave]
      ], R.ic, texIce);
      seg(137, 36 + heave, 138, 60 + heave, R.ic[10], 2);
      seg(116, 28 + heave, 119, 52 + heave, R.ic[9], 2);
      poly([[121, 73 + heave], [146, 73 + heave], [148, 93 + heave], [141, 114 + heave], [118, 110 + heave]], R.ic, texIce);
      seg(123, 77 + heave, 142, 77 + heave, R.ic[10], 2);
      seg(130, 106 + heave, 130, 112 + heave, C.ink, 2);
      seg(137, 106 + heave, 137, 112 + heave, C.ink, 2);
    });

    // 4. Chiseled crystalline head with crown shards & glowing frost visor eyes
    part(() => {
      const hy = Math.round(heave * 0.7);
      poly([
        [62, 30 + hy], [68, 18 + hy], [82, 23 + hy], [96, 18 + hy],
        [102, 30 + hy], [100, 53 + hy], [82, 57 + hy], [64, 53 + hy]
      ], R.ic, texIce);
      seg(69, 21 + hy, 80, 25 + hy, R.ic[10], 2);
      seg(64, 31 + hy, 66, 48 + hy, R.ic[9], 2);
      rect(66, 36 + hy, 32, 10, C.ink);
      poly([[68, 38 + hy], [79, 41 + hy], [78, 44 + hy], [69, 43 + hy]], pulse > 0.5 ? R.ic[10] : C.eye);
      poly([[85, 41 + hy], [96, 38 + hy], [95, 43 + hy], [86, 44 + hy]], pulse > 0.5 ? R.ic[10] : C.eye);
      seg(73, 52 + hy, 91, 52 + hy, R.ic[0], 2);
    });

    // 5. Orbiting sparkling crystalline frost flakes
    const flakes = [
      { cx: 24, cy: 26, off: 0, r: 5 },
      { cx: 140, cy: 22, off: 16, r: 5 },
      { cx: 18, cy: 120, off: 32, r: 3 },
      { cx: 142, cy: 124, off: 24, r: 4 }
    ];
    for (const fl of flakes) {
      const t = (f + fl.off) % 48;
      const sx = fl.cx + Math.round(Math.sin(t * Math.PI * 2 / 48) * 4.5);
      const sy = fl.cy + Math.round(Math.cos(t * Math.PI * 2 / 48) * 4.5);
      if (t % 24 < 16) crystal(sx, sy, t % 24 < 8 ? fl.r : 2, pulse > 0.55);
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mon_ice_golem_hi;
},
function(){
const mon_shadow_bat_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.24));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((12 + (c & 255) * 0.12) | 0, (7 + ((c >> 8) & 255) * 0.10) | 0, (20 + ((c >> 16) & 255) * 0.18) | 0);
  }

  const R = {
    fur: ramp(["#170d26", "#2f1b4c", "#503178", "#7c56ab", "#aa82d6"], 10),
    wg:  ramp(["#120a1f", "#26153c", "#44286a", "#6e46a0", "#9c70ca"], 9)
  };
  const C = {
    earI: hex("#6e2b54"), earL: hex("#b04e82"),
    eyeM: hex("#de223a"), eyeL: hex("#ff5e6c"), eyeH: hex("#ffe0e4"),
    fng: hex("#fff8f4"), mth: hex("#280c20"), clw: hex("#c6bcd8")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texFur(x, y) { return (noise(x * 0.52, y * 0.22) - 0.5) * 0.14; }
  function ell(cx, cy, rx, ry, r, texFn) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.22));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        const l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.66;
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
      }
    }
  }
  function poly(pts, r, texFn) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = 0.96 - ((x - x0) / w * 0.42 + (y - y0) / h * 0.52);
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.22));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 24;
    const flap = Math.sin(ph);
    const bodyY = Math.round(86 - flap * 9.5);
    const cx = 82;

    // 1. Wide jagged scalloped cave-bat wings flapping boldly
    part(() => {
      for (const s of [-1, 1]) {
        const sx = cx + s * 20, sy = bodyY - 4;
        const elbowX = cx + s * 40, elbowY = bodyY - 20 - flap * 18;
        const tipX = cx + s * (66 + Math.round(Math.cos(ph) * 2.5)), tipY = bodyY - 26 - flap * 26;
        const m1x = cx + s * 62, m1y = bodyY + 2 - flap * 19 + Math.sin(ph - 0.5) * 2.5;
        const m2x = cx + s * 49, m2y = bodyY + 16 - flap * 13 + Math.sin(ph - 0.9) * 2.2;
        const m3x = cx + s * 31, m3y = bodyY + 20 - flap * 6;
        poly([
          [sx, sy], [elbowX, elbowY], [tipX, tipY],
          [m1x - s * 4, m1y - 2], [m1x, m1y + 11],
          [m2x, m2y + 2], [m2x - s * 2, m2y + 13],
          [m3x, m3y + 2], [cx + s * 18, bodyY + 18]
        ], R.wg, (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.08);
        // Strong curved bone arm & finger membrane ribs
        cap(sx, sy, elbowX, elbowY, 4.6, 4.0, R.fur);
        cap(elbowX, elbowY, tipX, tipY, 3.8, 2.0, R.fur);
        seg(elbowX, elbowY, m1x, m1y + 9, R.wg[8], 2);
        seg(elbowX, elbowY, m2x - s * 2, m2y + 11, R.wg[7], 2);
        seg(elbowX, elbowY, m3x, m3y, R.wg[0], 2);
        // Little wing wrist claw
        poly([[elbowX - 2, elbowY], [elbowX + 2, elbowY], [elbowX, elbowY - 6]], C.clw);
      }
    });

    // 2. Dangling bat claws
    part(() => {
      cap(cx - 9, bodyY + 22, cx - 12, bodyY + 34, 3.4, 2.4, R.fur);
      cap(cx + 9, bodyY + 22, cx + 12, bodyY + 34, 3.4, 2.4, R.fur);
      for (const ox of [-14, -9, 9, 14]) rect(cx + ox - 1, bodyY + 35, 2, 3, C.clw);
    });

    // 3. Fluffy round shadow-bat body, tall pointed ears, ruby eyes & fangs
    part(() => {
      const earTw = Math.round(flap * 3.0);
      // Tall pointed ears with magenta inner hollow
      poly([[cx - 22, bodyY - 13], [cx - 30, bodyY - 46 + earTw], [cx - 7, bodyY - 24]], R.fur, texFur);
      poly([[cx - 20, bodyY - 18], [cx - 25, bodyY - 38 + earTw], [cx - 11, bodyY - 24]], C.earI);
      seg(cx - 20, bodyY - 24, cx - 23, bodyY - 34 + earTw, C.earL, 2);

      poly([[cx + 22, bodyY - 13], [cx + 30, bodyY - 46 + earTw], [cx + 7, bodyY - 24]], R.fur, texFur);
      poly([[cx + 20, bodyY - 18], [cx + 25, bodyY - 38 + earTw], [cx + 11, bodyY - 24]], C.earI);
      seg(cx + 20, bodyY - 24, cx + 23, bodyY - 34 + earTw, C.earL, 2);

      ell(cx, bodyY, 27.6, 25.8, R.fur, texFur);
      ell(cx - 22, bodyY + 7, 6.8, 5.6, R.fur, texFur);
      ell(cx + 22, bodyY + 7, 6.8, 5.6, R.fur, texFur);
      ell(cx - 7, bodyY - 16, 10.2, 4.8, R.fur[9]);
      // Chest fur ruff tuft
      poly([[cx - 12, bodyY + 12], [cx, bodyY + 28], [cx + 12, bodyY + 12]], R.fur[6]);

      // Fierce glowing ruby-red eyes
      const glow = flap > 0.55;
      for (const s of [-1, 1]) {
        const ex = cx + s * 11.5, ey = bodyY - 4;
        poly([
          [ex - 7, ey - (s < 0 ? 5 : 0)], [ex + 7, ey - (s > 0 ? 5 : 0)],
          [ex + 5, ey + 5], [ex - 5, ey + 5]
        ], C.eyeM);
        rect(ex - 2, ey - 1, 5, 4, glow ? C.eyeH : C.eyeL);
        px(ex - (s < 0 ? 0 : 2), ey - 2, C.eyeH);
      }

      // Snout dot & open shrieking mouth with sharp ivory fangs
      ell(cx, bodyY + 2, 2.8, 1.8, C.earL);
      rect(cx - 9, bodyY + 7, 18, 9, C.mth);
      poly([[cx - 7, bodyY + 7], [cx - 3, bodyY + 7], [cx - 5, bodyY + 13]], C.fng);
      poly([[cx + 3, bodyY + 7], [cx + 7, bodyY + 7], [cx + 5, bodyY + 13]], C.fng);
    });

    // Eye flare sparkle at peak wingbeat
    if (flap > 0.72) {
      for (const s of [-1, 1]) {
        const sx = cx + s * 11, sy = bodyY - 4;
        if (sx > 10 && sx < N - 11 && sy > 10 && sy < N - 11) {
          fx[sy * N + sx - 6] = C.eyeL; fx[sy * N + sx - 5] = C.eyeH;
          fx[sy * N + sx + 5] = C.eyeH; fx[sy * N + sx + 6] = C.eyeL;
        }
      }
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mon_shadow_bat_hi;
},
function(){
const mon_mushroom_walker_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.22));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((20 + (c & 255) * 0.16) | 0, (10 + ((c >> 8) & 255) * 0.12) | 0, (18 + ((c >> 16) & 255) * 0.16) | 0);
  }

  const R = {
    cp:  ramp(["#520e1e", "#941c2c", "#d23036", "#f25c4c", "#ff9e8a"], 10),
    dot: ramp(["#beb4c8", "#e8e2f0", "#ffffff"], 7),
    st:  ramp(["#8c7a6e", "#bfb09e", "#e6d8c8", "#fff9f0"], 9),
    ft:  ramp(["#381c12", "#6c3922", "#a25f3a", "#cf8c60"], 8)
  };
  const C = {
    glD: hex("#7c5658"), glM: hex("#b68b85"), glL: hex("#e4c0b4"),
    eyeD: hex("#22121e"), eyeW: hex("#ffffff"), blush: hex("#f49298"), mouth: hex("#28141e")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texStem(x, y) { return Math.sin(x * 0.35 + noise(x * 0.12, y * 0.12) * 2.0) * 0.05; }
  function texCap(x, y) { return (noise(x * 0.24, y * 0.24) - 0.5) * 0.08; }
  function ell(cx, cy, rx, ry, r, texFn) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        const l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.65;
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - N * 2 - 1] || layer[i - N - 2])) main[i] = mix(main[i], 0xff22101c, 0.25);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 32;
    const stepL = Math.max(0, Math.sin(ph)) * 9.0;
    const stepR = Math.max(0, -Math.sin(ph)) * 9.0;
    const bob = Math.round(Math.abs(Math.sin(ph)) * -6.0);
    const wobble = Math.sin(ph) * 5.2;
    const armSw = Math.sin(ph) * 7.6;
    const blink = f >= 20 && f <= 22;

    // 1. Stubby walking brown feet (toko-toko toddle)
    part(() => {
      cap(65, 118 + bob, 58, 132 - stepL, 7.2, 6.2, R.st);
      ell(56, 137 - stepL, 12.2, 7.4, R.ft);
      seg(48, 133 - stepL, 62, 133 - stepL, R.ft[7], 1);
      cap(99, 118 + bob, 106, 132 - stepR, 7.2, 6.2, R.st);
      ell(108, 137 - stepR, 12.2, 7.4, R.ft);
      seg(100, 133 - stepR, 114, 133 - stepR, R.ft[7], 1);
    });

    // 2. Plump fibrous creamy stem body + swinging stubby arms + cute face
    part(() => {
      cap(52, 99 + bob, 35, 106 + bob + armSw, 7.0, 6.0, R.st);
      cap(112, 99 + bob, 129, 106 + bob - armSw, 7.0, 6.0, R.st);
      ell(82, 106 + bob, 31.8, 25.0, R.st, texStem);
      ell(82, 85 + bob, 27.6, 7.6, R.st[0]);
      const fx0 = Math.round(wobble * 0.45);
      ell(58 + fx0, 106 + bob, 6.2, 3.4, C.blush);
      ell(106 + fx0, 106 + bob, 6.2, 3.4, C.blush);
      for (const ex of [68 + fx0, 95 + fx0]) {
        if (blink) {
          seg(ex - 5, 99 + bob, ex + 5, 99 + bob, C.eyeD, 2);
        } else {
          ell(ex, 99 + bob, 5.6, 7.6, C.eyeD);
          rect(ex - 3, 94 + bob, 3, 4, C.eyeW);
          px(ex + 2, 102 + bob, R.st[8]);
        }
      }
      seg(77 + fx0, 111 + bob, 87 + fx0, 111 + bob, C.mouth, 2);
      px(75 + fx0, 109 + bob, C.mouth); px(89 + fx0, 109 + bob, C.mouth);
    });

    // 3. Giant glossy crimson polka-dot cap with radial pleated gill underside
    part(() => {
      const cx = Math.round(82 + wobble * 0.65);
      const cy = Math.round(74 + bob);
      const rx = 57.5, ry = 41.5;
      // Pleated cream-rose gill underside
      ell(cx, cy + 5, rx - 2.6, 17.0, C.glL);
      ell(cx, cy + 5, rx - 9.4, 12.2, C.glM);
      for (let i = -11; i <= 11; i++) {
        seg(cx + i * 2.8, cy + 2, cx + i * 4.5, cy + 15.5, C.glD, 1);
      }
      // Glossy red dome cap
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + 10); y++) {
        const ny = (y - (cy - ry)) / (ry + 10);
        const w = rx * Math.sin(Math.pow(Math.min(1, ny * 0.92), 0.70) * Math.PI * 0.82);
        for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
          const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
          if (y > cy + 5 - (1 - u * u) * 1.0 - Math.abs(u) * 3.4) continue;
          let l = 0.22 + (-0.42 * u - 0.56 * v + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - v * v * 0.7))) * 0.76;
          l += texCap(x, y);
          px(x, y, shade(R.cp, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
        }
      }
      // Bright glossy curve sheen
      ell(cx - 23, cy - 25, 9.6, 4.6, R.cp[9]);
      // Sculpted creamy polka dots curving across dome
      ell(cx - 2, cy - 23, 12.2, 8.6, R.dot);
      ell(cx - 33, cy - 11, 9.8, 7.8, R.dot);
      ell(cx + 31, cy - 14, 10.8, 8.2, R.dot);
      ell(cx - 17, cy - 4, 6.2, 4.8, R.dot);
      ell(cx + 16, cy - 2, 6.6, 4.8, R.dot);
    });
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0); layer.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mon_mushroom_walker_hi;
},
function(){
const mon_stone_gargoyle_mini_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.24));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((14 + (c & 255) * 0.14) | 0, (14 + ((c >> 8) & 255) * 0.14) | 0, (22 + ((c >> 16) & 255) * 0.18) | 0);
  }

  const R = {
    st: ramp(["#222434", "#3d4256", "#626880", "#8d94ae", "#bcc3d8", "#e8ecf6"], 11),
    ms: ramp(["#1e4226", "#3d7238", "#6ca652", "#9ed478"], 8)
  };
  const C = {
    ink: hex("#181626"), eyeM: hex("#dc2034"), eyeL: hex("#ff5e68"), eyeH: hex("#fff2f2")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texStone(x, y) {
    const sp = hash(x, y);
    return (noise(x * 0.26, y * 0.26) - 0.5) * 0.14 + (sp > 0.94 ? 0.08 : sp < 0.06 ? -0.09 : 0);
  }
  function ell(cx, cy, rx, ry, r, texFn) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.22));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.66;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.22));
      }
    }
  }
  function poly(pts, r, texFn) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = 0.96 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52);
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.22));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const wake = f >= 12 && f <= 36 ? Math.sin((f - 12) / 24 * Math.PI) : 0;
    const spread = Math.round(wake * 10.5);
    const flare = f >= 18 && f <= 30 ? Math.sin((f - 18) / 12 * Math.PI) : 0;
    const cx = 82;

    // 1. Chiseled granite plinth pedestal with cracks & lush moss patches
    part(() => {
      poly([[34, 110], [130, 110], [125, 119], [39, 119]], R.st, texStone);
      seg(37, 112, 123, 112, R.st[9], 2);
      poly([[44, 119], [120, 119], [120, 136], [44, 136]], R.st, texStone);
      seg(45, 120, 45, 134, R.st[8], 2);
      seg(118, 120, 118, 134, R.st[0], 2);
      // Weathered cracks
      seg(63, 121, 68, 131, R.st[0], 2);
      seg(68, 130, 76, 134, R.st[0], 1);
      // Lush green moss clinging to crevices
      poly([[44, 112], [56, 112], [54, 122], [44, 120]], R.ms, texStone);
      poly([[108, 131], [120, 131], [120, 138], [105, 138]], R.ms, texStone);
      // Base slab
      poly([[35, 134], [129, 134], [134, 143], [30, 143]], R.st, texStone);
      seg(37, 136, 125, 136, R.st[7], 2);
    });

    // 2. Jagged stone bat wings slowly flaring wider
    part(() => {
      for (const s of [-1, 1]) {
        const sx = cx + s * 16, sy = 73;
        const tipX = cx + s * (46 + spread), tipY = 33 - Math.round(wake * 4);
        poly([
          [sx, sy],
          [cx + s * (38 + spread * 0.7), 44],
          [tipX, tipY],
          [cx + s * (51 + spread), 63],
          [cx + s * (42 + spread * 0.6), 73],
          [cx + s * (37 + spread * 0.5), 87],
          [cx + s * 21, 91]
        ], R.st, texStone);
        seg(sx, sy, tipX, tipY, s < 0 ? R.st[9] : R.st[7], 2);
        seg(cx + s * (38 + spread * 0.7), 44, cx + s * (42 + spread * 0.6), 73, R.st[0], 2);
        if (s < 0) poly([[cx - 34 - spread * 0.4, 51], [cx - 28 - spread * 0.4, 51], [cx - 29 - spread * 0.4, 56], [cx - 35 - spread * 0.4, 55]], R.ms);
      }
    });

    // 3. Curled stone tail resting on plinth
    part(() => {
      cap(cx + 18, 101, cx + 38, 108, 5.2, 3.6, R.st, texStone);
      poly([[cx + 35, 103], [cx + 47, 103], [cx + 42, 112]], R.st, texStone);
    });

    // 4. Perched clawed feet gripping plinth lip
    part(() => {
      ell(cx - 14, 108, 9.8, 7.0, R.st, texStone);
      ell(cx + 14, 108, 9.8, 7.0, R.st, texStone);
      for (const gx of [-21, -14, -7, 7, 14, 21]) rect(cx + gx - 1, 111, 2, 4, R.st[0]);
    });

    // 5. Stocky gargoyle torso & crossed folded arms
    part(() => {
      ell(cx, 87, 23.0, 20.6, R.st, texStone);
      cap(cx - 24, 75, cx + 10, 89, 7.8, 6.8, R.st, texStone);
      cap(cx + 24, 75, cx - 10, 87, 7.8, 6.8, R.st, texStone);
      seg(cx - 12, 85, cx + 12, 85, R.st[0], 2);
      px(cx - 14, 82, R.st[9]); px(cx + 12, 78, R.st[8]);
    });

    // 6. Stern horned gargoyle head with blazing awakening red eyes
    part(() => {
      poly([[cx - 21, 47], [cx - 35, 37], [cx - 23, 59]], R.st, texStone);
      poly([[cx + 21, 47], [cx + 35, 37], [cx + 23, 59]], R.st, texStone);
      cap(cx - 14, 35, cx - 21, 19, 6.2, 2.4, R.st, texStone);
      cap(cx + 14, 35, cx + 21, 19, 6.2, 2.4, R.st, texStone);
      ell(cx, 52, 24.8, 20.6, R.st, texStone);
      ell(cx - 7, 37, 9.2, 4.2, R.st[9]);
      seg(cx - 10, 63, cx + 10, 63, R.st[0], 2);
      rect(cx - 8, 64, 3, 3, R.st[8]); rect(cx + 5, 64, 3, 3, R.st[8]);
      // Heavy brow shadow & blazing glowing eyes
      rect(cx - 16, 44, 32, 12, C.ink);
      seg(cx - 19, 42, cx - 4, 47, R.st[0], 2);
      seg(cx + 4, 47, cx + 19, 42, R.st[0], 2);
      const colMain = flare > 0.3 ? C.eyeL : C.eyeM;
      const colDot = flare > 0.2 ? C.eyeH : C.eyeL;
      rect(cx - 14, 48, 9, 5, colMain);
      rect(cx + 5, 48, 9, 5, colMain);
      rect(cx - 10, 49, 3, 2, colDot);
      rect(cx + 8, 49, 3, 2, colDot);
    });

    // 7. Blazing star glints & gentle continuous drifting ancient dust motes
    const ph = f * Math.PI * 2 / 48;
    const dustColor = R.ms[2];
    for (const [bx, by, off] of [[32, 62, 0], [134, 54, 16], [52, 128, 32]]) {
      const t = ((f + off) % 48) / 48;
      const mx = Math.round(bx + Math.sin(t * Math.PI * 2 + off) * 5.0);
      const my = Math.round(by - t * 18.0);
      if (mx > 10 && mx < N - 10 && my > 10 && my < N - 10 && !main[my * N + mx]) {
        fx[my * N + mx] = t < 0.5 ? R.st[9] : dustColor;
        fx[my * N + mx + 1] = C.ink;
      }
    }
    if (flare > 0.35) {
      const r = flare > 0.8 ? 6 : 4;
      for (const s of [-1, 1]) {
        const sx = cx + s * 9, sy = 50;
        fx[sy * N + sx] = C.eyeH;
        for (let k = 1; k <= r; k++) {
          const c = k === r ? C.eyeL : C.eyeH;
          fx[sy * N + sx - k] = c; fx[sy * N + sx + k] = c;
          fx[(sy - k) * N + sx] = c; fx[(sy + k) * N + sx] = c;
        }
      }
    } else if (Math.sin(ph * 2) > 0.65) {
      fx[50 * N + cx - 9] = C.eyeH;
      fx[50 * N + cx + 9] = C.eyeH;
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mon_stone_gargoyle_mini_hi;
},
function(){
const mon_baby_dragon_red_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.22));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((20 + (c & 255) * 0.16) | 0, (10 + ((c >> 8) & 255) * 0.12) | 0, (16 + ((c >> 16) & 255) * 0.16) | 0);
  }

  const R = {
    rd: ramp(["#4a0e1e", "#881928", "#cc2d36", "#f05c4a", "#ff9e7c"], 11),
    bl: ramp(["#824e1c", "#c68834", "#f5c258", "#fff0a8"], 8),
    wg: ramp(["#863d12", "#cf7b24", "#f8be44", "#ffe896"], 8),
    hn: ramp(["#6e563e", "#b89c78", "#eee0c2", "#fffaf0"], 8)
  };
  const C = {
    ink: hex("#26101c"), eyeD: hex("#1a1824"), eyeG: hex("#288260"), eyeL: hex("#58c698"), eyeW: hex("#ffffff"),
    flR: hex("#d42a18"), flO: hex("#ff801c"), flY: hex("#ffe456"), flW: hex("#fffee0")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texScale(x, y) {
    const row = Math.floor(y / 5.5);
    const u = ((x / 6.2 + (row & 1) * 0.5) % 1 + 1) % 1 - 0.5;
    const v = ((y / 5.5) % 1 + 1) % 1;
    return u * u * 3.4 + v * v > 0.92 ? -0.10 : 0.03;
  }
  function ell(cx, cy, rx, ry, r, texFn) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.66;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
      }
    }
  }
  function poly(pts, r, texFn) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = 0.96 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52);
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const flap = Math.sin(ph * 4) * 11.5;
    const breath = Math.round(Math.sin(ph * 2) * 2.0);
    const tailSw = Math.sin(ph * 2) * 6.4;
    const puff = f >= 14 && f <= 34;
    const puffU = puff ? (f - 14) / 20 : 0;
    const blink = f >= 40 && f <= 42;

    // 1. Flapping golden-membrane baby dragon wing with red bone ribs
    part(() => {
      const wx = 66, wy = 78 + breath;
      poly([
        [wx, wy], [30, 48 + flap], [20, 68 + flap * 0.6],
        [32, 74 + flap * 0.5], [37, 92 + flap * 0.25], [61, 96]
      ], R.wg);
      cap(wx, wy, 30, 48 + flap, 5.2, 3.6, R.rd);
      seg(30, 48 + flap, 20, 68 + flap * 0.6, R.rd[3], 3);
      seg(wx - 9, wy - 9 + flap * 0.5, 37, 90 + flap * 0.25, R.rd[1], 2);
      seg(wx - 2, wy + 5, 42, 81 + flap * 0.3, R.wg[0], 2);
    });

    // 2. Plump curling scaled red tail with ivory spine ridges
    part(() => {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        pts.push([71 - t * 46, 120 - Math.sin(t * 1.9) * 18 + tailSw * t]);
      }
      for (let i = 1; i < pts.length; i++) {
        cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 11.4 - i * 0.62, 10.7 - i * 0.62, R.rd, texScale);
      }
      for (const idx of [3, 6, 9]) {
        const sx = pts[idx][0], sy = pts[idx][1] - 9;
        poly([[sx - 5, sy + 5], [sx + 5, sy + 5], [sx, sy - 7]], R.hn);
      }
    });

    // 3. Seated chunky haunch leg & claws
    part(() => {
      ell(66, 119, 17.6, 14.4, R.rd, texScale);
      ell(69, 134, 12.2, 6.6, R.rd);
      for (const cx of [64, 71, 78]) rect(cx, 136, 3, 4, R.hn[7]);
    });

    // 4. Rounded dragon torso with ribbed cream-gold belly plates
    part(() => {
      ell(82, 105 + breath, 22.0, 24.4, R.rd, texScale);
      ell(94, 108 + breath, 12.4, 18.8, R.bl);
      for (const ry of [98, 107, 116]) seg(84, ry + breath, 103, ry + breath, R.bl[0], 2);
      // Little forearms & claws
      cap(94, 92 + breath, 110, 101 + breath, 6.4, 5.2, R.rd);
      rect(113, 100 + breath, 3, 3, R.hn[7]); rect(111, 104 + breath, 3, 3, R.hn[7]);
      ell(99, 134, 11.8, 6.6, R.rd);
      for (const cx of [98, 105, 110]) rect(cx, 136, 3, 4, R.hn[7]);
    });

    // 5. Big adorable horned red dragon head & snout
    part(() => {
      const hy = Math.round(breath * 0.8);
      poly([[66, 58 + hy], [56, 51 + hy], [66, 67 + hy]], R.hn);
      poly([[64, 71 + hy], [54, 69 + hy], [66, 78 + hy]], R.hn);
      cap(76, 42 + hy, 64, 21 + hy, 6.6, 2.4, R.hn);
      cap(92, 39 + hy, 96, 19 + hy, 5.8, 2.2, R.hn);
      ell(87, 60 + hy, 26.2, 22.0, R.rd, texScale);
      ell(109, 65 + hy, 18.0, 12.2, R.rd, texScale);
      ell(112, 60 + hy, 12.0, 8.6, R.rd, texScale);
      ell(78, 44 + hy, 9.8, 4.6, R.rd[10]);
      ell(118, 59 + hy, 2.8, 2.2, R.rd[0]);
      ell(107, 75 + hy, 14.0, 4.2, R.bl[4]);
      if (puff && puffU < 0.55) {
        ell(118, 70 + hy, 7.6, 5.2, C.flO);
        ell(118, 70 + hy, 4.2, 2.8, C.flY);
      } else {
        seg(104, 70 + hy, 122, 67 + hy, C.ink, 2);
        rect(112, 69 + hy, 3, 3, R.hn[7]);
      }
      // Large sparkling emerald dragon eye
      if (!blink) {
        ell(96, 56 + hy, 7.8, 8.8, C.eyeD);
        ell(97, 57 + hy, 5.2, 6.6, C.eyeG);
        ell(97, 58 + hy, 3.6, 3.2, C.eyeL);
        ell(96, 56 + hy, 2.8, 3.4, C.eyeD);
        rect(93, 51 + hy, 4, 4, C.eyeW);
        px(99, 60 + hy, C.eyeW);
      } else {
        seg(89, 58 + hy, 103, 58 + hy, C.eyeD, 3);
      }
    });

    // 6. Adorable tiny fire puffs & floating embers popped from snout
    if (puff) {
      for (const [off, yo, sz] of [[0, -2, 7], [0.22, -12, 5], [0.42, 4, 5]]) {
        const u = puffU - off;
        if (u <= 0 || u >= 0.72) continue;
        const k = u / 0.72;
        const ex = Math.round(126 + k * 24);
        const ey = Math.round(68 + breath + yo - k * 16 + Math.sin(k * 6) * 2.8);
        const r = Math.max(2, Math.round(sz * (1 - k * 0.45)));
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= r * r && ex + dx < N - 8 && ey + dy > 8) {
            fx[(ey + dy) * N + (ex + dx)] = d <= r * r * 0.18 ? C.flW : d <= r * r * 0.45 ? C.flY : k < 0.5 ? C.flO : C.flR;
          }
        }
      }
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mon_baby_dragon_red_hi;
},
function(){
const mon_bone_warrior_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.22));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((18 + (c & 255) * 0.14) | 0, (12 + ((c >> 8) & 255) * 0.12) | 0, (20 + ((c >> 16) & 255) * 0.18) | 0);
  }

  const R = {
    bn: ramp(["#5a4f4a", "#94877c", "#cac0b2", "#eee6da", "#fffdf7"], 10),
    sh: ramp(["#2e1a14", "#5c3424", "#944e2e", "#ca7642", "#e8a268"], 9),
    st: ramp(["#2f394e", "#60708a", "#9eb0c8", "#dce6f4", "#ffffff"], 9),
    cl: ramp(["#4e101e", "#8e202e", "#c63e4a", "#ee6a68"], 8)
  };
  const C = {
    ink: hex("#1e1220"), eyeC: hex("#6ef0ff"), eyeW: hex("#e8ffff"), gl: hex("#fff4b0")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texBone(x, y) { return (noise(x * 0.34, y * 0.34) - 0.5) * 0.10; }
  function texRust(x, y) { return (noise(x * 0.25, y * 0.25) - 0.5) * 0.18 + (hash(x, y) > 0.9 ? 0.08 : 0); }
  function ell(cx, cy, rx, ry, r, texFn) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.65;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
      }
    }
  }
  function poly(pts, r, texFn) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = 0.96 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52);
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, 0.2));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const clatter = (f >= 6 && f <= 16) ? ((f % 4 < 2) ? 4.5 : 0) : (f >= 30 && f <= 36 ? ((f % 2 === 0) ? 4.5 : 0) : 0);
    const rattle = clatter ? (f % 2 === 0 ? -2 : 2) : 0;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.8);
    const swordLift = Math.sin(ph) * 0.25;
    const cx = 82;

    // 1. Jointed femur/tibia skeleton legs & bony feet
    part(() => {
      cap(cx - 12, 105 + bob, cx - 16, 122, 4.6, 4.2, R.bn, texBone);
      ell(cx - 16, 122, 5.6, 4.6, R.bn, texBone);
      cap(cx - 16, 122, cx - 19, 136, 4.2, 3.8, R.bn, texBone);
      ell(cx - 21, 138, 9.8, 4.6, R.bn, texBone);

      cap(cx + 12, 105 + bob, cx + 19, 122, 4.6, 4.2, R.bn, texBone);
      ell(cx + 19, 122, 5.6, 4.6, R.bn, texBone);
      cap(cx + 19, 122, cx + 21, 136, 4.2, 3.8, R.bn, texBone);
      ell(cx + 23, 138, 9.8, 4.6, R.bn, texBone);
    });

    // 2. Spine, tattered crimson loincloth, pelvis & hollow ribcage
    part(() => {
      rect(cx - 5, 72 + bob, 10, 35, R.bn[4]);
      for (const ry of [78, 87, 96]) rect(cx - 5, ry + bob, 10, 2, R.bn[1]);
      poly([[cx - 16, 101 + bob], [cx + 16, 101 + bob], [cx + 19, 117 + bob], [cx + 7, 110 + bob], [cx - 2, 119 + bob], [cx - 19, 112 + bob]], R.cl);
      ell(cx, 103 + bob, 17.8, 7.0, R.bn, texBone);
      rect(cx - 9, 102 + bob, 4, 3, C.ink); rect(cx + 5, 102 + bob, 4, 3, C.ink);
      // Hollow dark chest cavity with curved ribs
      ell(cx, 84 + bob, 19.2, 14.4, C.ink);
      rect(cx - 3, 73 + bob, 6, 23, R.bn[8]);
      for (const ry of [75, 82, 89]) {
        cap(cx - 19, ry + bob, cx + 19, ry + bob, 3.5, 3.5, R.bn, texBone);
        seg(cx - 14, ry + 3 + bob, cx - 5, ry + 3 + bob, C.ink, 2);
        seg(cx + 5, ry + 3 + bob, cx + 14, ry + 3 + bob, C.ink, 2);
      }
      cap(cx - 23, 70 + bob, cx + 23, 70 + bob, 4.2, 4.2, R.bn, texBone);
    });

    // 3. Right bony arm wielding chipped steel shortsword
    part(() => {
      const shX = cx + 23, shY = 72 + bob;
      const hx = 117, hy = Math.round(82 + bob - swordLift * 12);
      ell(shX, shY, 5.8, 5.6, R.bn, texBone);
      cap(shX, shY, hx, hy, 4.2, 3.8, R.bn, texBone);
      ell(hx, hy, 5.8, 5.4, R.bn, texBone);
      const ang = -0.35 + swordLift * 0.6;
      const dx = Math.sin(ang + 0.3), dy = -Math.cos(ang + 0.3);
      const pv = -dy, qv = dx;
      cap(hx - dx * 9, hy - dy * 9, hx + dx * 7, hy + dy * 7, 3.2, 3.0, R.sh);
      ell(hx - dx * 12, hy - dy * 12, 4.4, 4.4, R.st);
      cap(hx + dx * 7 - pv * 10.5, hy + dy * 7 - qv * 10.5, hx + dx * 7 + pv * 10.5, hy + dy * 7 + qv * 10.5, 3.4, 3.4, R.st);
      const b0x = hx + dx * 11, b0y = hy + dy * 11;
      const tipX = hx + dx * 52, tipY = hy + dy * 52;
      poly([
        [b0x - pv * 5.6, b0y - qv * 5.6],
        [b0x + pv * 5.6, b0y + qv * 5.6],
        [tipX - dx * 8 + pv * 4.2, tipY - dy * 8 + qv * 4.2],
        [tipX, tipY],
        [tipX - dx * 8 - pv * 4.2, tipY - dy * 8 - qv * 4.2]
      ], R.st);
      seg(b0x - pv * 1.1, b0y - qv * 1.1, tipX - dx * 4, tipY - dy * 4, R.st[8], 2);
      rect(Math.round(b0x + dx * 21 + pv * 4), Math.round(b0y + dy * 21 + qv * 4), 4, 4, C.ink);
    });

    // 4. Expressive rattling skull with hinged jawbone
    part(() => {
      const sx = cx + rattle, sy = 44 + bob;
      const jy = sy + 18 + clatter;
      poly([[sx - 14, jy - 5], [sx + 14, jy - 5], [sx + 12, jy + 7], [sx - 12, jy + 7]], R.bn, texBone);
      for (const tx of [-9, -3, 3]) {
        rect(sx + tx, jy - 5, 5, 5, R.bn[9]);
        rect(sx + tx + 5, jy - 3, 2, 4, C.ink);
      }
      ell(sx, sy, 24.8, 20.6, R.bn, texBone);
      poly([[sx - 19, sy + 5], [sx + 19, sy + 5], [sx + 14, sy + 19], [sx - 14, sy + 19]], R.bn, texBone);
      for (const tx of [-9, -3, 3]) {
        rect(sx + tx, sy + 14, 5, 5, R.bn[9]);
        rect(sx + tx + 5, sy + 14, 2, 4, C.ink);
      }
      ell(sx - 7, sy - 11, 9.2, 4.4, R.bn[9]);
      seg(sx + 7, sy - 16, sx + 12, sy - 7, R.bn[0], 2);
      seg(sx + 12, sy - 7, sx + 7, sy - 2, R.bn[0], 1);
      // Hollow eye sockets with eerie faint cyan soul glints
      ell(sx - 9, sy + 2, 6.8, 7.2, C.ink);
      ell(sx + 9, sy + 2, 6.8, 7.2, C.ink);
      rect(sx - 10, sy + 1, 3, 3, clatter ? C.eyeW : C.eyeC);
      rect(sx + 8, sy + 1, 3, 3, clatter ? C.eyeW : C.eyeC);
      poly([[sx, sy + 7], [sx + 4, sy + 12], [sx - 4, sy + 12]], C.ink);
    });

    // 5. Left bony arm + rusty wooden-iron round buckler shield
    part(() => {
      cap(cx - 23, 72 + bob, 51, 96 + bob, 4.2, 3.8, R.bn, texBone);
      const sx = 47, sy = 101 + bob;
      ell(sx, sy, 20.2, 21.6, R.st, texRust);
      ell(sx, sy, 15.0, 16.2, R.sh, texRust);
      seg(sx - 7, sy - 12, sx - 7, sy + 12, R.sh[0], 2);
      seg(sx + 7, sy - 12, sx + 7, sy + 12, R.sh[0], 2);
      rect(sx - 11, sy - 4, 7, 5, R.sh[8]);
      rect(sx + 4, sy + 5, 7, 4, R.sh[8]);
      ell(sx, sy, 6.2, 6.2, R.st);
      px(sx - 2, sy - 2, R.st[8]);
    });

    // Metallic blade glint
    const gt = (f + 4) % 48;
    if (gt < 10) {
      const rad = [0, 2, 4, 5, 5, 3, 2, 1, 0, 0][gt];
      const gx = 131, gy = 33;
      if (rad > 0) {
        fx[gy * N + gx] = R.st[8];
        for (let k = 1; k <= rad; k++) {
          const c = k === rad ? C.gl : R.st[8];
          fx[gy * N + gx - k] = c; fx[gy * N + gx + k] = c;
          fx[(gy - k) * N + gx] = c; fx[(gy + k) * N + gx] = c;
        }
        fx[gy * N + gx - rad - 1] = C.ink; fx[gy * N + gx + rad + 1] = C.ink;
        fx[(gy - rad - 1) * N + gx] = C.ink; fx[(gy + rad + 1) * N + gx] = C.ink;
      }
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mon_bone_warrior_hi;
}
]);
