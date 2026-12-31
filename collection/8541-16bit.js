window.pixelBatch("8541-16bit",[
function(){
const terr_salt_evaporation_pans_16bit = (() => {
  // 塩田の段床　12fps・48コマ
  const N = 76, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const CX = 34, CY = 32, HW = 31, HH = 18;
  const EARTH = ["#5c3420", "#82502c", "#ac7640", "#d4a060", "#eec688"];
  const PANS = [
    ["#123c78", "#1a5aa4", "#2a80cc", "#5cb0ec"],
    ["#b8627c", "#e0869a", "#f6aab4", "#ffd4d8"],
    ["#b8c0dc", "#dce4f4", "#f4f8ff", "#ffffff"],
    ["#d07890", "#f49cac", "#ffc0c6", "#ffe6e6"],
    ["#c4cce4", "#e4ecf8", "#f8fbff", "#ffffff"],
    ["#1c6a94", "#2c94bc", "#50bcdc", "#a0e4f4"]
  ];
  // 土の側面
  part(() => poly([[CX - HW, CY], [CX, CY + HH], [CX, CY + HH + 12], [CX - HW, CY + 12]], ["#82502c", "#9a6436"]));
  part(() => poly([[CX, CY + HH], [CX + HW, CY], [CX + HW, CY + 12], [CX, CY + HH + 12]], ["#5c3420", "#724426"]));
  for (let i = 0; i < 16; i++) {
    const x = 6 + (i * 23) % 56, y = CY + HH - Math.round(Math.abs(x - CX) * HH / HW) + 3 + (i * 5) % 7;
    rect(x, y, 2, 1, i % 2 ? "#d4a060" : "#4a2818");
  }
  path([[CX - HW + 1, CY + 6], [CX, CY + HH + 6], [CX + HW - 1, CY + 6]], "#4a2818");
  // 上面の池
  part(() => area(CX - HW, CY - HH, CX + HW, CY + HH, (x, y) => {
    const a = (x - CX) / HW, b = (y - CY) / HH;
    if (Math.abs(a) + Math.abs(b) > 1.01) return null;
    const u = (a + b + 1) / 2, v = (b - a + 1) / 2;
    const iu = Math.min(2, Math.floor(u * 3)), iv = Math.min(1, Math.floor(v * 2));
    const fu = u * 3 - iu, fv = v * 2 - iv;
    const eu = Math.min(fu, 1 - fu) / 3, ev = Math.min(fv, 1 - fv) / 2;
    const e = Math.min(eu, ev);
    if (e < 0.022) return EARTH[b < -0.2 ? 4 : 3];
    if (e < 0.042) return EARTH[2];
    const id = iv * 3 + iu, pal = PANS[id];
    if (fu < 0.2 || fv < 0.15) return pal[0];
    const wave = ((x + y * 2 + Math.round(Math.sin(x * 0.35 + id) * 2) - f * 0.5) % 12 + 12) % 12;
    if (wave < 1.6) return pal[3];
    if (fu > 0.82 || fv > 0.82) return "#ffffff";
    return pal[wave > 8 ? 1 : 2];
  }));
  // 塩の山
  const heap = (x, y, r) => {
    part(() => {
      poly([[x - r, y], [x, y - r - 2], [x + 1, y - r - 2], [x + r + 1, y]], ["#aab4d8", "#d0daf0", "#eef4ff", "#ffffff"]);
      ell(x, y, r, 2, ["#aab4d8", "#c4cee8", "#eef4ff"]);
    }, "#59608c");
    path([[x - 1, y - r], [x - r + 2, y - 1]], "#ffffff");
  };
  heap(39, 25, 5);
  heap(30, 40, 5);
  heap(46, 33, 3);
  // 塩かき棒
  part(() => line(9, 20, 22, 32, "#c57a3c", 2));
  part(() => poly([[20, 33], [25, 29], [27, 32], [22, 36]], EARTH));
  twinkle(f, 0, 41, 18);
  twinkle(f, 16, 31, 34);
  twinkle(f, 32, 52, 29, "#9adcff");
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return terr_salt_evaporation_pans_16bit;
},
function(){
const bg_submarine_kelp_ruin_16bit = (() => {
  // 海底神殿の陽光　12fps・48コマ
  const N = 72, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const SEA = ["#06283a", "#0a3c4c", "#0e5460", "#147072", "#1e9088", "#34ac9a", "#64ccb0"];
  const MARB = ["#33646a", "#55888a", "#82b0aa", "#aed4c8", "#d8f2e4"];
  const inside = (x, y) => {
    const ex = x - clamp(x, 12, 56), ey = y - clamp(y, 13, 54);
    return x >= 5 && x <= 63 && y >= 6 && y <= 61 && ex * ex + ey * ey <= 52;
  };
  const clip = (fn) => (x, y) => inside(x, y) ? fn(x, y) : null;
  part(() => area(5, 6, 63, 61, clip((x, y) => {
    let l = clamp(Math.floor((58 - y) / 9 + ((x + y) % 2 ? 0.3 : 0)), 0, 5);
    // 揺れる光の帯
    const s = x + y * 0.55 + Math.sin(f / 48 * TAU + y * 0.06) * 2.5;
    for (const [c, w] of [[20, 3], [36, 5], [57, 2.5], [72, 3]]) {
      const d = Math.abs(s - c);
      if (d < w && y < 52) l += d < w * 0.4 && y < 34 ? 2 : 1;
    }
    return SEA[clamp(l, 0, 6)];
  })));
  // 水面
  area(5, 6, 63, 11, clip((x, y) => {
    const h = 8 + Math.round(Math.sin(x * 0.4 + f / 24 * TAU) * 1.3);
    return y <= h ? (y === h ? "#d8fff0" : "#8ae4c8") : null;
  }));
  // 神殿の柱
  const column = (x, top, w, broken) => {
    area(x - 3, top - 4, x + w + 3, 52, clip((xx, yy) => {
      const cap0 = !broken && yy >= top - 4 && yy < top, baseY = yy >= 48 && yy <= 52;
      if (cap0 || baseY) return (xx >= x - 2 && xx <= x + w + 1) ? MARB[yy === top - 4 || yy === 48 ? 4 : xx < x + 2 ? 3 : 1] : null;
      const jag = broken ? ((xx - x) * 7 % 5) : 0;
      if (xx < x || xx >= x + w || yy < top + jag || yy > 48) return null;
      const u = (xx - x) / w;
      if ((xx - x) % 3 === 2) return MARB[u < 0.5 ? 1 : 0];
      return MARB[u < 0.2 ? 3 : u < 0.45 ? 4 : u < 0.7 ? 2 : 1];
    }));
  };
  part(() => { column(10, 20, 9, false); column(30, 31, 8, true); column(49, 17, 9, false); }, "#0a2430");
  part(() => poly([[6, 12], [22, 11], [23, 16], [7, 17]], MARB), "#0a2430");
  path([[9, 15], [13, 13], [17, 15], [20, 13]], "#55888a");
  for (const q of [[11, 22], [13, 25], [12, 29], [55, 36], [56, 40], [54, 19], [50, 47], [32, 34], [21, 12]]) { rect(q[0], q[1], 3, 2, "#2e8c4c"); px(q[0] + 1, q[1], "#8ad06a"); }
  // 砂地
  part(() => area(5, 49, 63, 61, clip((x, y) => {
    const h = 52 + Math.round(Math.sin(x * 0.17) * 2);
    if (y < h) return null;
    if (y === h) return "#e8dca0";
    return (x * 7 + y * 13) % 17 === 0 ? "#d8cc90" : y < h + 4 ? "#a8a474" : "#6e7a5c";
  })), "#0a2430");
  part(() => { poly([[36, 57], [39, 52], [47, 53], [49, 58]], MARB); ell(27, 58, 4, 2.4, MARB); }, "#0a2430");
  // 海藻
  part(() => { for (const [x, h, ph] of [[7, 30, 0], [25, 18, 2], [46, 14, 4], [61, 34, 1]]) {
    area(x - 7, 56 - h, x + 7, 58, clip((xx, yy) => {
      const k = (58 - yy) / h;
      if (k > 1 || k < 0) return null;
      const mid = x + Math.sin(k * 5 + ph - f / 48 * TAU) * 2.6 * k;
      const wd = 1 + ((yy + Math.round(ph * 3)) % 6 < 3 ? 1.4 : 0.2) * (1 - k * 0.5);
      if (Math.abs(xx - mid) > wd) return null;
      return xx < mid ? "#86c83c" : xx > mid + 0.6 ? "#1c5e2c" : "#4a9834";
    }));
  } }, "#0c301c");
  // 青い小魚の群れ
  [[0, 24, 1], [9, 30, 1], [15, 22, 1], [30, 42, -1], [37, 45, -1]].forEach(([o, y, d], i) => {
    const t = (f / 48 * 56 + o + (d < 0 ? 12 : 0)) % 56;
    const x = Math.round(d > 0 ? 6 + t : 62 - t), yy = y + Math.round(sn(f, 24, i * 1.7));
    area(x - 5, yy - 3, x + 5, yy + 3, clip((xx, py) => {
      const u = (xx - x) * d, v = py - yy;
      if (u * u / 10 + v * v / 3.4 <= 1) return u > 1 && v === 0 ? "#06182c" : v < 0 ? "#7cdcff" : v > 0 ? "#e0f8ff" : "#2c9cec";
      if (u <= -3 && u >= -5 && Math.abs(v) <= -u - 2) return "#1c6cc8";
      return null;
    }));
  });
  // 泡
  for (let k = 0; k < 4; k++) {
    const t = (f + k * 12) % 48, x = [23, 43, 40, 59][k] + Math.round(sn(t, 16, k)), y = 50 - t * 0.85;
    if (inside(x, y)) { px(x, y, "#e8fffa"); px(x + 1, y, "#8ae4c8"); px(x, y - 1, "#8ae4c8"); }
  }
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return bg_submarine_kelp_ruin_16bit;
},
function(){
const sport_boxing_headgear_16bit = (() => {
  // ボクシングのヘッドギア　12fps・48コマ
  const N = 76, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const BL = ["#0c1a5c", "#14309a", "#1e4cce", "#3474f0", "#5ca0ff", "#b4dcff"];
  const WH = ["#a4aed4", "#d4dcf2", "#ffffff"];
  const hop = Math.round(Math.abs(sn(f, 48)) * 2.6);
  oy = 1 - hop;
  // あご紐
  part(() => path([[20, 51], [25, 59], [34, 61], [43, 59], [48, 51]], "#2a2438", 2));
  // 本体
  part(() => {
    ell(34, 30, 27, 25, BL);
    poly([[8, 30], [60, 30], [56, 50], [46, 57], [22, 57], [12, 50]], ["#14309a", "#1e4cce", "#3474f0"]);
  });
  // 顔の開口部
  part(() => area(18, 24, 50, 56, (x, y) => {
    const u = (x - 34) / 13.5, v = (y - 38) / (y < 38 ? 11 : 17);
    if (Math.pow(Math.abs(u), 2.6) + Math.pow(Math.abs(v), 2.6) > 1) return null;
    return y < 30 ? "#1c1430" : Math.abs(u) > 0.7 ? "#241a3c" : "#33264e";
  }), "#0c1a5c");
  // 額パッド
  part(() => poly([[15, 16], [23, 11], [45, 11], [53, 16], [53, 27], [45, 25], [34, 26], [23, 25], [15, 27]], BL));
  path([[24, 13], [43, 13]], "#b4dcff"); path([[17, 17], [21, 14]], "#b4dcff");
  part(() => poly([[25, 16], [43, 16], [43, 22], [25, 22]], WH), "#0c1a5c");
  poly([[34, 16], [37, 19], [34, 22], [31, 19]], "#e8303c"); px(33, 18, "#ff9a86");
  // 頬と顎
  for (const s of [-1, 1]) {
    const x = 34 + s * 17;
    part(() => cap(x + s * 1, 36, x - s * 4, 50, 7, 5.5, BL));
    ell(x + s * 3, 31, 4.2, 4.2, ["#14309a", "#1e4cce", "#3474f0", "#5ca0ff"]);
    ell(x + s * 3, 31, 1.8, 1.8, "#0c1a5c");
    for (let i = 0; i < 4; i++) rect(x - s * (1 + i) - (i > 1 ? s : 0), 40 + i * 3, 1, 2, "#b4dcff");
  }
  part(() => poly([[24, 52], [30, 50], [38, 50], [44, 52], [41, 58], [27, 58]], BL));
  path([[29, 52], [39, 52]], "#5ca0ff");
  part(() => rect(30, 59, 8, 4, ["#8e97b4", "#c3cbe0", "#f4f7ff"]));
  // 頭頂の紐と縫い目
  for (let x = 14; x <= 54; x += 4) px(x, 28 - (x > 22 && x < 46 ? 1 : 0), "#b4dcff");
  part(() => ell(34, 7, 8, 2.6, BL));
  path([[30, 6], [38, 8]], "#d4dcf2"); path([[30, 8], [38, 6]], "#d4dcf2");
  sheen(((f % 48) * 2.8) - 22, 4, [BL], 0.8);
  oy = 0;
  // 着地の影
  const w = 16 - hop * 2;
  for (let x = 34 - w; x <= 34 + w; x += 2) dot(x, 66, "#9c98bc");
  twinkle(f, 30, 52, 12 - hop);
  twinkle(f, 6, 14, 22 - hop, "#9adcff");
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sport_boxing_headgear_16bit;
},
function(){
const cloth_conical_non_la_16bit = (() => {
  // 円錐笠ノンラー　12fps・48コマ
  const N = 76, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const LEAF = ["#9a6c24", "#c4943a", "#e2b852", "#f5d676", "#ffeca4", "#fff8d4"];
  const RED = ["#8c0c20", "#c81830", "#f03c44", "#ff7a6c"];
  const tilt = sn(f, 48), ax = 34 + tilt * 2.6, ay = 8 + Math.abs(tilt) * 0.6;
  const rimY = (x) => {
    const u = clamp((x - 34) / 31, -1, 1);
    return 38 + Math.sqrt(1 - u * u) * 9 + u * tilt * 2.6;
  };
  const sw = sn(f, 24);
  // 奥の紐
  part(() => path([[21, 43], [20 + sw, 52], [27, 59], [34, 61]], RED[1], 2));
  part(() => path([[47, 43], [48 + sw, 52], [41, 59], [34, 61]], RED[1], 2));
  // 笠の裏側
  part(() => area(3, 30, 65, 52, (x, y) => {
    const u = (x - 34) / 31;
    if (Math.abs(u) > 1) return null;
    const lo = rimY(x), hi = 38 + u * tilt * 2.6 - Math.sqrt(1 - u * u) * 3;
    if (y > lo || y < hi) return null;
    const a = Math.atan2((y - 37) * 3, x - 34);
    return Math.abs(Math.sin(a * 10)) < 0.25 ? "#5c3c18" : y > lo - 2 ? "#a87c34" : "#7c5422";
  }));
  // 笠の表
  part(() => area(3, 5, 65, 50, (x, y) => {
    const u = (x - 34) / 31;
    if (Math.abs(u) > 1) return null;
    const bottom = rimY(x) - 4, side = 38 + u * tilt * 2.6;
    const t = (y - ay) / Math.max(1, side - ay);
    const half = 31 * t;
    const mid = ax + (34 - ax) * t;
    if (y < ay || y > bottom) return null;
    if (y < side && (x < mid - half - 0.6 || x > mid + half + 0.6)) return null;
    const a = (x - ax) / Math.max(2, y - ay);
    let l = a < -1 ? 3 : a < -0.45 ? 4 : a < 0.15 ? 3 : a < 0.9 ? 2 : 1;
    const ring = Math.sqrt((x - ax) * (x - ax) * 0.18 + (y - ay) * (y - ay));
    if (ring % 5 < 1 && ring > 4) l--;
    else if (Math.floor(Math.atan2(x - ax, y - ay + 1) * 13 + 40) % 2) l += (ring % 5 > 3 ? 1 : 0);
    if (Math.abs(((Math.atan2(x - ax, y - ay + 1) * 7) % 1 + 1) % 1 - 0.5) > 0.43 && ring > 7) l--;
    if (y > bottom - 2) l = 1;
    return LEAF[clamp(l, 0, 5)];
  }));
  part(() => ell(ax, ay + 1, 2.4, 2, LEAF));
  path([[ax - 3, ay + 5], [ax - 12, ay + 17]], "#fff8d4");
  // 赤い顎紐とリボン
  part(() => path([[33, 46], [33, 49]], RED[1], 2));
  part(() => {
    poly([[34, 58], [25, 54], [23 + sw, 61], [30, 62]], RED);
    poly([[34, 58], [43, 54], [45 + sw, 61], [38, 62]], RED);
  });
  part(() => { poly([[32, 60], [35, 60], [33 + sw * 3, 66], [28 + sw * 3, 65]], RED); poly([[34, 60], [37, 60], [41 + sw * 3, 64], [36 + sw * 3, 66]], RED); });
  part(() => ell(34.5, 59, 3, 2.8, RED));
  px(33, 58, "#ffc0b0"); px(27, 56, "#ff7a6c"); px(40, 56, "#ff7a6c");
  // そよ風
  for (let k = 0; k < 2; k++) {
    const t = (f + k * 24) % 48;
    if (t > 24) continue;
    const x = 50 + t * 0.4, y = 12 + k * 6;
    for (let i = 0; i < 6; i++) dot(x + i, y - (i > 3 ? 1 : 0), i < 2 ? "#a4e4f8" : "#48b4ec");
  }
  twinkle(f, 14, 22, 27);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return cloth_conical_non_la_16bit;
},
function(){
const drink_japanese_yuzu_shochu_pot_16bit = (() => {
  // 黒ぢょかの焼酎　12fps・48コマ
  const N = 76, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const BLK = ["#0e0a12", "#1c1622", "#302838", "#4c4258", "#7a7090", "#c8c0dc"];
  const POR = ["#9498b4", "#c4c8dc", "#e6e9f4", "#ffffff"];
  const RAT = ["#7a4a1c", "#a87030", "#d29c4c", "#f0c878"];
  const YUZ = ["#a86c08", "#d89c10", "#f8c81c", "#ffe458", "#fff6a8"];
  // 敷板
  part(() => poly([[7, 55], [58, 55], [64, 60], [3, 60]], ["#8a3c20", "#a85030", "#c46c40"]));
  part(() => rect(3, 60, 62, 3, "#6a2c18"));
  // 持ち手
  part(() => { path([[14, 37], [13, 26], [18, 18], [26, 15], [33, 17], [39, 24], [40, 36]], "#a87030", 3); });
  path([[15, 25], [19, 19], [26, 16], [32, 18]], "#f0c878");
  for (const q of [[20, 17], [24, 15], [28, 15], [32, 17]]) rect(q[0], q[1], 1, 3, "#7a4a1c");
  // 注ぎ口
  part(() => cap(43, 43, 56, 31, 4.5, 2.2, BLK));
  // 胴（平たい黒ぢょか）
  part(() => ell(27, 46, 22, 12, BLK));
  part(() => rect(17, 56, 21, 3, BLK));
  path([[6, 47], [13, 50], [27, 52], [41, 50], [48, 47]], "#7a7090");
  path([[11, 41], [15, 37], [21, 36]], "#c8c0dc"); px(10, 43, "#c8c0dc");
  // 蓋
  part(() => ell(27, 35, 11, 3.4, BLK));
  part(() => ell(27, 31, 3.4, 2.6, BLK));
  px(25, 30, "#c8c0dc"); path([[19, 34], [23, 33]], "#c8c0dc");
  part(() => rect(12, 35, 4, 4, RAT)); part(() => rect(38, 34, 4, 4, RAT));
  // 胴の白い印
  for (const q of [[27, 43], [23, 46], [31, 46], [27, 49]]) ell(q[0], q[1], 1.6, 1.6, "#e6e0f4");
  px(27, 46, "#ffd43c");
  // お猪口
  part(() => poly([[44, 49], [63, 49], [60, 58], [47, 58]], cyl(44, 64, POR)));
  part(() => ell(53.5, 49, 9.5, 2.8, POR));
  ell(53.5, 49, 7.4, 1.6, "#b8e4f0"); rect(50, 49, 4, 1, "#ffffff");
  path([[47, 53], [60, 53]], "#2c54b4"); path([[48, 55], [59, 55]], "#5c84dc");
  part(() => rect(49, 58, 10, 2, POR));
  // 柚子
  part(() => ell(10, 55, 6, 5.5, YUZ));
  for (const q of [[9, 56], [12, 54], [11, 58], [7, 54]]) px(q[0], q[1], "#d89c10");
  part(() => { poly([[10, 50], [15, 46], [18, 49], [13, 51]], ["#1f6a2c", "#349a3a", "#62c24c"]); rect(9, 48, 2, 3, "#6a4a1c"); });
  // 湯気
  const wisp = (x, y, h, ph, per) => {
    for (let k = 0; k < h; k++) {
      const flow = ((k - f * 0.5 + ph * 7) % per + per) % per;
      if (flow > per * 0.68) continue;
      const sx = Math.round(x + Math.sin(k * 0.45 - f / 48 * TAU * 2 + ph) * 1.8);
      dot(sx, y - k, "#c8c4e4");
      if (k < h - 3 && flow < per * 0.45) dot(sx + 1, y - k, "#f4f2ff");
    }
  };
  wisp(29, 25, 18, 0, 12);
  wisp(57, 27, 17, 2, 12);
  wisp(52, 45, 9, 1, 8);
  twinkle(f, 12, 13, 41);
  twinkle(f, 34, 58, 51, "#9adcff");
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return drink_japanese_yuzu_shochu_pot_16bit;
},
function(){
const toy_wooden_hammer_ball_bench_16bit = (() => {
  // 玉落とし台　12fps・48コマ
  const N = 76, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const WOOD = ["#7a4420", "#a86530", "#d08e48", "#ecb76a", "#fbd999"];
  const RED = ["#7a0a18", "#b41828", "#e83038", "#ff6a58", "#ffc0a8"];
  const BLU = ["#10307c", "#1c50bc", "#2c7cec", "#6cb4ff", "#d0ecff"];
  const YEL = ["#9a5a08", "#d0900c", "#f8c41c", "#ffe256", "#fff8b8"];
  f = (f + 8) % 48;
  const ball = (x, y, ramp) => { part(() => ell(x, y, 6, 6, ramp)); px(Math.round(x) - 3, Math.round(y) - 3, W); px(Math.round(x) - 2, Math.round(y) - 3, W); };
  // 内側の背板
  part(() => rect(9, 37, 46, 21, ["#4a2410", "#5c3018", "#6e3c1e"]));
  // 天板
  part(() => poly([[6, 32], [55, 32], [59, 38], [2, 38]], ["#d08e48", "#ecb76a", "#fbd999"]));
  for (const x of [14, 29, 44]) part(() => ell(x, 35, 6.5, 2.2, "#3a1c0c"), "#7a4420");
  // 打たれた玉の高さ
  const hopPath = f >= 36;
  let rx = 44, ry = 30, front = true;
  if (f >= 14 && f < 20) { ry = 30 + (f - 13) * 2.6; front = false; }
  else if (f >= 20 && f < 24) { ry = 45 + (f - 19) * 1.7; front = false; }
  else if (f >= 24 && f < 36) { rx = 44 + (f - 23) * 1.15; ry = 52 + (f > 27 ? (f - 27) * 0.35 : 0); front = false; }
  else if (hopPath) {
    const u = (f - 35) / 13;
    rx = 58 + (44 - 58) * u; ry = 55 + (30 - 55) * u - Math.sin(u * Math.PI) * 14;
  }
  // 台に乗る玉
  ball(14, 30, BLU);
  ball(29, 30, YEL);
  if (front && !hopPath) ball(rx, ry, RED);
  // 天板の手前の縁（穴に沈む玉を隠す）
  if (!front && ry < 40) { ball(rx, ry, RED); part(() => rect(36, 36, 17, 3, ["#d08e48", "#ecb76a", "#fbd999"]), null); }
  part(() => rect(2, 38, 58, 6, ["#a86530", "#c07c3c", "#d89850"]));
  path([[3, 39], [58, 39]], "#fbd999");
  path([[8, 41], [18, 41]], "#a86530"); path([[33, 42], [46, 42]], "#a86530");
  // 下の坂道と脚
  part(() => poly([[9, 50], [55, 57], [55, 61], [9, 54]], WOOD));
  path([[10, 50], [54, 57]], "#fbd999");
  if (!front && ry >= 40) ball(rx, ry, RED);
  part(() => { rect(3, 44, 7, 17, WOOD); });
  part(() => { rect(52, 44, 7, 9, WOOD); });
  part(() => rect(2, 60, 58, 3, WOOD));
  for (const x of [4, 53]) { ell(x + 2, 47, 1.6, 1.6, "#e83038"); px(x + 1, 46, "#ffc0a8"); }
  if (hopPath) ball(rx, ry, RED);
  // 木ハンマー
  let ang;
  if (f < 9) ang = 205 + (f / 9) * 55;
  else if (f < 14) ang = 260 - ((f - 8) / 6) * 58;
  else if (f < 18) ang = 202;
  else ang = 202 + Math.min(1, (f - 18) / 14) * 3;
  if (f >= 14 && f < 18) ang = 202 + (f - 14) * 1.5;
  const a = ang * Math.PI / 180;
  const hx = 62 + Math.cos(a) * 17, hy = 28 + Math.sin(a) * 17;
  part(() => cap(63, 29, hx, hy, 1.8, 1.8, WOOD));
  const nx = -Math.sin(a), ny = Math.cos(a);
  part(() => cap(hx - nx * 5, hy - ny * 5, hx + nx * 5, hy + ny * 5, 4.4, 4.4, WOOD));
  part(() => cap(hx - nx * 1.2, hy - ny * 1.2, hx + nx * 1.2, hy + ny * 1.2, 4.4, 4.4, RED), "#7a4420");
  // こんと叩く衝撃
  if (f >= 13 && f < 18) {
    const r = f - 12;
    for (const [dx, dy] of [[-1, -0.5], [-0.8, -1.3], [-1.3, 0.3], [0.4, -1.6]]) {
      dot(44 + dx * (7 + r), 26 + dy * (6 + r), "#ffc02c");
      dot(44 + dx * (8 + r), 26 + dy * (7 + r), "#ffe680");
    }
  }
  twinkle(f, 30, 11, 25);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return toy_wooden_hammer_ball_bench_16bit;
},
function(){
const deco_brass_dragonfly_hook_16bit = (() => {
  // 真鍮のトンボ飾り　12fps・48コマ
  const N = 72, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const BR = ["#5c340a", "#8c5a14", "#c08a24", "#eabc44", "#ffe280", "#fff8c8"];
  const flap = Math.round(sn(f, 24) * 1.6);
  const wing = (s, x0, y0, x1, y1, r) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    part(() => area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = ((x - x0) * ux + (y - y0) * uy) / L, n = -(x - x0) * uy + (y - y0) * ux;
      if (t < 0 || t > 1) return null;
      const half = r * Math.pow(Math.sin(Math.PI * Math.min(0.97, 0.06 + t * 0.9)), 0.55);
      if (Math.abs(n) > half) return null;
      if (Math.abs(n) > half - 1.35 || t > 0.96) return BR[n * s < 0 ? 4 : 2];
      if (Math.abs(n) < 0.6) return BR[3];
      if (((Math.round(t * L - Math.abs(n) * 0.8)) % 5 + 5) % 5 === 0) return BR[2];
      return n * s < 0 ? "#e8fbf4" : "#b8e4dc";
    }), "#4a2808");
  };
  wing(1, 33, 22, 4, 14 - flap, 6.8);
  wing(-1, 35, 22, 64, 14 - flap, 6.8);
  wing(1, 33, 27, 8, 37 + flap, 6);
  wing(-1, 35, 27, 60, 37 + flap, 6);
  // 尾と丸まるフック
  part(() => {
    const curl = [[34, 49], [34, 54], [36, 58], [40, 60], [45, 59], [48, 55], [47, 51], [44, 50]];
    for (let i = 1; i < curl.length; i++) cap(curl[i - 1][0], curl[i - 1][1], curl[i][0], curl[i][1], 2.4, 2.4, BR);
    ell(43, 51, 2.8, 2.8, BR);
  });
  for (let i = 0; i < 5; i++) {
    const y = 49 - i * 4.4;
    part(() => ell(34, y, 2.6 + i * 0.35, 3, BR), "#5c340a");
  }
  // 胸と頭
  part(() => ell(34, 23, 6, 8, BR));
  part(() => ell(34, 12, 6.5, 5, BR));
  for (const s of [-1, 1]) {
    part(() => ell(34 + s * 6, 10, 4, 4, ["#063c34", "#0c6a54", "#18a078", "#58d8a8", "#d8fff0"]));
    px(34 + s * 6 - 1, 8, W);
    path([[34 + s * 2, 7], [34 + s * 4, 3], [34 + s * 7, 2]], "#c08a24");
  }
  path([[32, 15], [34, 16], [36, 15]], "#5c340a");
  // 取り付けの鋲
  part(() => ell(34, 23, 2.6, 2.6, ["#5b627e", "#8e97b4", "#c3cbe0", "#f4f7ff"]), "#5c340a");
  path([[33, 24], [35, 22]], "#4a5272");
  sheen(((f % 48) * 2.8) - 22, 4, [BR, ["#b8e4dc", "#d0f0ea", "#ffffff"]], 0.8);
  twinkle(f, 8, 12, 14);
  twinkle(f, 24, 56, 15);
  twinkle(f, 40, 47, 54);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return deco_brass_dragonfly_hook_16bit;
},
function(){
const mat_stibnite_silver_blades_16bit = (() => {
  // 輝安鉱の剣結晶　12fps・48コマ
  const N = 76, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const SIL = ["#232a40", "#404a66", "#66728e", "#939fb8", "#c4cede", "#eef4fc"];
  const ROCK = ["#1e161c", "#342830", "#4e3e44", "#6c5a5c", "#907c76"];
  const blade = (bx, by, ang, len, w) => {
    const a = ang * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a), nx = -uy, ny = ux;
    const P = (t, n) => [bx + ux * t + nx * n, by + uy * t + ny * n];
    part(() => {
      poly([P(0, -w), P(len - 6, -w), P(len, -0.5), P(len - 3, 0), P(0, 0)], SIL[ang > 30 ? 3 : 4]);
      poly([P(0, 0), P(len - 3, 0), P(len, 0), P(len - 8, w), P(0, w)], SIL[ang < -30 ? 2 : 1]);
    }, "#141828");
    const e0 = P(2, -w + 1), e1 = P(len - 6, -w + 1), m0 = P(2, 0), m1 = P(len - 3, 0);
    line(m0[0], m0[1], m1[0], m1[1], SIL[5]);
    line(e0[0], e0[1], e1[0], e1[1], SIL[ang > 30 ? 4 : 5]);
    const s0 = P(len * 0.2, w * 0.55), s1 = P(len * 0.62, w * 0.55);
    line(s0[0], s0[1], s1[0], s1[1], SIL[2]);
  };
  blade(20, 50, -62, 21, 3);
  blade(48, 50, 64, 20, 3);
  blade(27, 49, -34, 38, 3.6);
  blade(43, 49, 33, 40, 3.6);
  blade(35, 49, 2, 46, 4.4);
  blade(26, 51, -52, 26, 3);
  blade(44, 51, 50, 25, 3);
  blade(31, 52, -16, 30, 3.6);
  blade(40, 52, 18, 27, 3.4);
  // 母岩
  part(() => poly([[7, 58], [11, 49], [18, 51], [23, 45], [30, 50], [37, 47], [44, 51], [52, 46], [57, 52], [62, 55], [58, 62], [12, 63]], ROCK[2]));
  poly([[11, 49], [18, 51], [16, 57], [8, 58]], ROCK[4]);
  poly([[23, 45], [30, 50], [27, 57], [18, 51]], ROCK[3]);
  poly([[37, 47], [44, 51], [40, 56], [31, 51]], ROCK[3]);
  poly([[52, 46], [57, 52], [51, 56], [45, 51]], ROCK[4]);
  poly([[16, 57], [27, 57], [31, 62], [13, 62]], ROCK[1]);
  poly([[40, 56], [51, 56], [57, 61], [38, 62]], ROCK[1]);
  poly([[58, 53], [61, 55], [58, 61], [55, 57]], ROCK[0]);
  for (const q of [[20, 55], [34, 58], [47, 59], [54, 54], [13, 54], [29, 54]]) { px(q[0], q[1], "#c4cede"); px(q[0] + 1, q[1], "#939fb8"); }
  // 根元の小結晶
  part(() => { poly([[13, 55], [15, 45], [18, 49], [18, 55]], SIL[3]); poly([[50, 57], [56, 47], [56, 53], [54, 57]], SIL[2]); poly([[32, 58], [34, 50], [37, 53], [36, 59]], SIL[4]); }, "#141828");
  // 走り抜ける光の帯
  const pos = ((f % 48) * 2.7) - 16;
  sheen(pos, 3, [SIL], 0.9);
  sheen(pos + 1, 1, [SIL], 0.9);
  twinkle(f, 4, 36, 5);
  twinkle(f, 20, 13, 23, "#9adcff");
  twinkle(f, 36, 56, 22);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return mat_stibnite_silver_blades_16bit;
},
function(){
const inst_chinese_guqin_seven_16bit = (() => {
  // 漆黒の古琴　12fps・48コマ
  const N = 76, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const LAC = ["#0c0812", "#18121e", "#281e30", "#44364e", "#6c5a78"];
  const top = (x) => {
    let t = 50 - x / 2;
    // 腰のくびれ
    if (x >= 46 && x <= 50) t += 2.2;
    if (x >= 17 && x <= 23) t += 1.8;
    if (x > 59) t += (x - 59) * 0.8;
    if (x < 8) t += (8 - x) * 0.9;
    return t;
  };
  const bot = (x) => {
    let b = 69 - x / 2;
    if (x >= 46 && x <= 50) b -= 2.2;
    if (x >= 17 && x <= 23) b -= 1.8;
    if (x < 8) b -= (8 - x) * 0.9;
    if (x > 59) b -= (x - 59) * 0.8;
    return b;
  };
  // 側板の厚み
  part(() => area(3, 8, 64, 68, (x, y) => (x >= 4 && x <= 63 && y >= top(x) + 4 && y <= bot(x) + 4) ? (y > bot(x) + 2 ? "#3a1c24" : "#5a2c30") : null));
  // 漆の面
  part(() => area(3, 8, 64, 68, (x, y) => {
    if (x < 4 || x > 63 || y < top(x) || y > bot(x)) return null;
    const d = y - top(x), e = bot(x) - y;
    if (d < 1) return LAC[4];
    if (e < 1.5) return LAC[1];
    return LAC[((x + Math.floor(y * 2)) % 23 < 4) ? 3 : 2];
  }));
  // 岳山と龍齦
  part(() => poly([[55, top(55) + 1], [58, top(58) + 1], [58, bot(58) - 1], [55, bot(55) - 1]], ["#7a4420", "#a86530", "#d08e48"]));
  part(() => poly([[8, top(8) + 1], [10, top(10) + 1], [10, bot(10) - 1], [8, bot(8) - 1]], ["#7a4420", "#a86530", "#d08e48"]));
  // 七本の弦（一本ずつ震える）
  const act = Math.floor(f / 6) % 7, ph = f % 6;
  for (let k = 0; k < 7; k++) {
    const offy = 4 + k * 2;
    const col = k === act ? "#ffe680" : k % 2 ? "#6c5a78" : "#a89cbc";
    for (let x = 9; x <= 56; x++) {
      let y = Math.floor(50 - x / 2 + offy);
      if (k === act) {
        const amp = [1.5, 1.3, 1.1, 0.9, 0.6, 0.3][ph] * Math.sin((x - 9) / 47 * Math.PI);
        const v = Math.round(amp * (ph % 2 ? -1 : 1));
        if (v) px(x, y - v, "#c8922c");
        y += v;
      }
      px(x, y, col);
    }
  }
  // 十三の螺鈿の徽
  const lit = Math.floor(f / 3) % 13;
  for (let i = 0; i < 13; i++) {
    const x = 13 + Math.round(i * 3.4), y = Math.floor(50 - x / 2) + 2 + (x >= 46 && x <= 50 ? 1 : 0) + (x >= 17 && x <= 23 ? 1 : 0);
    const big = i === 6;
    px(x, y, "#ffffff"); px(x + 1, y, i === lit ? "#ffffff" : "#a8e8e0");
    if (big || i === lit) { px(x, y - 1, "#d8fff8"); px(x + 1, y - 1, "#f4c8f0"); }
  }
  // 尾の房飾り
  const sw = Math.round(sn(f, 24) * 2);
  part(() => { path([[9, 56], [9 + Math.round(sw / 2), 61]], "#d8242a", 2); ell(9.5 + sw / 2, 61, 2.4, 2, ["#8c0c20", "#d8242a", "#ff7a6c"]); });
  part(() => { poly([[8 + sw / 2, 62], [12 + sw / 2, 62], [13 + sw, 67], [6 + sw, 67]], ["#8c0c20", "#c81830", "#f03c44"]); });
  path([[9 + sw, 64], [8 + sw, 66]], "#ff7a6c");
  // 爪弾く音の粒
  for (let k = 0; k < 2; k++) {
    const t = (f + k * 24) % 48;
    if (t > 30) continue;
    const x = 12 + k * 10 + Math.round(sn(t, 20) * 2), y = 28 - t * 0.4 - k * 3;
    const c = k ? "#7a5cd8" : "#3c8ae4";
    dot(x, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x + 1, y - 1, c);
    for (let j = 2; j <= 5; j++) dot(x + 2, y - j, c);
    dot(x + 3, y - 4, c);
  }
  twinkle(f, 14, 57, 27);
  twinkle(f, 38, 35, 33, "#a8fff0");
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return inst_chinese_guqin_seven_16bit;
},
function(){
const daily_copper_tamagoyaki_pan_16bit = (() => {
  // 赤銅の玉子焼き鍋　12fps・48コマ
  const N = 72, OUT = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = "#251728", W = "#fffefd";
  const main = new Array(N * N), post = new Array(N * N), rgb = {};
  const LO = OUT + 1, HI = N - 2 - OUT, TAU = Math.PI * 2;
  let g = main, ox = 0, oy = 0;
  const PAD = (N - 68) >> 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sn(f, p, ph) { return Math.sin(f / p * TAU + (ph || 0)); }
  function px(x, y, c) {
    x = Math.round(x) + ox + PAD; y = Math.round(y) + oy + PAD;
    if (c && x >= LO && y >= LO && x <= HI && y <= HI) g[y * N + x] = c;
  }
  // paint: 単色 / 暗→明の色列 / 座標関数
  function ink(p, t, x, y) {
    if (typeof p === "string") return p;
    if (typeof p === "function") return p(x, y);
    return p[clamp(Math.floor(t * p.length), 0, p.length - 1)];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, ink(p, 1 - (i / w * 0.45 + j / h * 0.55), x + i, y + j));
  }
  // 左上光の球面陰影つき楕円
  function ell(cx, cy, rx, ry, p, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.5 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.62 * Math.sqrt(1 - d);
      return ink(p, (l + 0.4) / 1.35, x, y);
    });
  }
  function poly(q, p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const s of q) { a = Math.min(a, s[0]); b = Math.min(b, s[1]); c = Math.max(c, s[0]); d = Math.max(d, s[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0] + 0.01, yi = q[i][1] - 0.02, xj = q[j][0] + 0.01, yj = q[j][1] - 0.02;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return ink(p, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
      if (ex * ex + ey * ey > w * w) return null;
      return ink(p, ((-0.55 * ex - 0.83 * ey) / w + 1) / 2, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(q, c, w) {
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 円柱の横方向陰影
  function cyl(x0, x1, ramp) {
    return (x) => ink(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)) * 0.999, x, 0);
  }
  // 部品を別の層に描き、下の絵との境目に輪郭を引いて重ねる
  function part(fn, edge) {
    const prev = g, t = new Array(N * N), o = edge === undefined ? K : edge;
    g = t; fn(); g = prev;
    for (let i = 0; i < N * N; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = o;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  // 斜めの光沢帯。指定した色列の上だけ明るくする
  function sheen(pos, w, ramps, slope) {
    const k = slope === undefined ? 0.6 : slope;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const d = x + y * k - pos;
        if (d < 0 || d >= w) continue;
        const i = y * N + x;
        for (const r of ramps) {
          const j = r.indexOf(g[i]);
          if (j >= 0) { g[i] = r[Math.min(r.length - 1, j + 2)]; break; }
        }
      }
    }
  }
  // 輪郭の外に重ねるきらめき
  function dot(x, y, c) {
    x = Math.round(x) + PAD; y = Math.round(y) + PAD;
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post[y * N + x] = c;
  }
  function twinkle(f, at, x, y, c, period) {
    const P = period || 48, t = ((f - at) % P + P) % P;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][t];
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffd93d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function flush() {
    for (let n = 0; n < OUT; n++) {
      const src = main.slice();
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = K;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (post[i]) continue;
      if (!main[i] && (post[i - 1] || post[i + 1] || post[i - N] || post[i + N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) {
      const c = post[i] || main[i];
      if (!c) { screen[i] = 0; continue; }
      let v = rgb[c];
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = rgb[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      }
      screen[i] = v;
    }
    ctx.putImageData(image, 0, 0);
  }

  function art(f) {
  const CU = ["#5c1e10", "#8c3418", "#c05424", "#e87a38", "#ffaa62", "#ffdcb0"];
  const TIN = ["#59607e", "#7e86a4", "#a8b0c8", "#ccd4e6", "#eef2fc", "#ffffff"];
  const WOOD = ["#8a5a2c", "#b88448", "#dcae6c", "#f4d294", "#fff0c4"];
  // 柄の金具
  part(() => cap(42, 33, 49, 26, 2.8, 2.4, CU));
  // 側面
  part(() => poly([[4, 40], [30, 54], [30, 63], [4, 49]], CU[2]));
  part(() => poly([[30, 54], [55, 39], [55, 48], [30, 63]], CU[1]));
  path([[5, 42], [30, 56]], CU[4]); path([[31, 56], [54, 41]], CU[3]);
  path([[6, 46], [28, 58]], CU[3]); path([[6, 47], [28, 59]], CU[1]);
  path([[30, 55], [30, 62]], CU[4]);
  // 縁と内側
  part(() => poly([[4, 40], [29, 25], [55, 39], [30, 54]], CU[4]));
  path([[5, 40], [29, 26], [54, 39]], CU[5]);
  part(() => poly([[8, 40], [29, 28], [51, 39], [30, 51]], TIN[3]), CU[1]);
  poly([[8, 40], [29, 28], [29, 33], [12, 43]], TIN[1]);
  poly([[29, 28], [51, 39], [47, 42], [29, 33]], TIN[2]);
  poly([[12, 43], [29, 33], [47, 42], [30, 50]], TIN[3]);
  path([[12, 43], [29, 33], [47, 42]], TIN[0]);
  path([[16, 43], [27, 37]], TIN[5]); path([[19, 44], [24, 41]], TIN[4]);
  path([[31, 48], [42, 42]], TIN[4]);
  // 鋲
  for (const q of [[43, 37], [47, 40]]) { ell(q[0], q[1], 1.5, 1.5, TIN[4]); px(q[0], q[1] + 1, TIN[0]); }
  // 白木の柄
  part(() => cap(48, 27, 61, 11, 3.6, 4.4, WOOD));
  path([[51, 25], [60, 14]], "#b88448"); path([[49, 24], [56, 15]], "#fff0c4");
  part(() => cap(48, 27, 50, 25, 4.2, 4.2, CU));
  px(59, 10, "#8a5a2c"); px(60, 10, "#5c3418"); px(59, 11, "#5c3418");
  // 通り抜ける温かな光沢
  const pos = ((f % 48) * 2.8) - 2;
  sheen(pos, 4, [CU, TIN, WOOD], 0.7);
  // 余熱の湯気
  for (let k = 0; k < 3; k++) {
    const t = (f + k * 16) % 48;
    if (t > 30) continue;
    const x = 16 + k * 9, y = 30 - t * 0.5;
    for (let i = 0; i < 6; i++) {
      const sx = x + Math.round(Math.sin((y - i) * 0.55 + k) * 1.4);
      dot(sx, y - i, i < 3 ? "#f4f2ff" : "#c8c4e4");
    }
  }
  twinkle(f, 10, 9, 39);
  twinkle(f, 26, 54, 39, "#ffc08a");
  twinkle(f, 42, 30, 61);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_copper_tamagoyaki_pan_16bit;
}
]);
