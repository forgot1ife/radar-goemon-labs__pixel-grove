window.pixelBatch("8531-16bit",[
function(){
const food_japanese_hiyayakko_tofu_16bit = (() => {
  // 冷奴の小鉢　12fps・48コマ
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
  const AI = ["#111a48", "#1b2a6c", "#2a4296", "#3f62bc", "#6f94dc"];
  const BON = ["#b8737a", "#d99a94", "#f2bcaa", "#ffd9c4", "#fff0e0"];
  // 藍の角皿
  part(() => poly([[4, 46], [34, 61], [34, 65], [4, 50]], ["#111a48", "#1b2a6c"]));
  part(() => poly([[34, 61], [64, 46], [64, 50], [34, 65]], ["#0c1234", "#111a48"]));
  part(() => poly([[34, 31], [64, 46], [34, 61], [4, 46]], AI));
  poly([[34, 34], [58, 46], [34, 58], [10, 46]], "#1b2a6c");
  poly([[34, 36], [56, 47], [34, 58], [12, 47]], "#2a4296");
  path([[5, 46], [34, 32], [63, 46]], "#6f94dc");
  for (const q of [[11, 46], [57, 46], [20, 51], [48, 51], [34, 58]]) { px(q[0], q[1], "#c9dcff"); px(q[0] - 1, q[1], "#6f94dc"); px(q[0] + 1, q[1], "#6f94dc"); }
  // 豆腐
  part(() => {
    poly([[17, 30], [34, 39], [34, 54], [17, 45]], ["#d8d3c4", "#e9e5d8"]);
    poly([[34, 39], [52, 30], [52, 45], [34, 54]], ["#bcb8b4", "#d4d0cc"]);
    poly([[34, 21], [52, 30], [34, 39], [17, 30]], ["#f8f5ea", "#fffefa"]);
  });
  path([[17, 30], [34, 39], [52, 30]], "#ffffff");
  path([[34, 39], [34, 53]], "#fffefa");
  px(22, 37, "#c4bfae"); px(27, 46, "#c4bfae"); px(45, 41, "#a8a4a4");
  // 醤油のたれ
  poly([[36, 34], [45, 30], [50, 31], [45, 36], [39, 37]], "#8a3a12");
  path([[45, 34], [45, 41]], "#8a3a12", 2); path([[49, 32], [49, 36]], "#6a2a0c", 2);
  ell(46, 43, 1.6, 1.8, "#8a3a12"); px(45, 42, "#ffb060"); px(42, 32, "#e08838");
  // おろし生姜
  part(() => { ell(25, 29, 5, 3, ["#a87a20", "#d6aa3c", "#f2d266", "#ffeb9a"]); ell(25, 26, 3, 2.5, ["#d6aa3c", "#f2d266", "#ffeb9a", "#fff8c8"]); }, "#7a5416");
  px(24, 29, "#fff8c8"); px(28, 28, "#a87a20");
  // 青ねぎ
  for (const n of [[38, 29], [44, 27], [34, 34], [29, 33], [42, 24]]) {
    part(() => ell(n[0], n[1], 2.6, 2.2, ["#1f6a2c", "#349a3a", "#62c24c", "#a6e86c"]), "#14481e");
    px(n[0], n[1], "#d8f8a8");
  }
  // 鰹節（涼風にゆれる）
  const flake = (x, y, h, ph, lean) => {
    const sw = sn(f, 24, ph) * 2.4;
    part(() => poly([[x - 3, y], [x - 5 + lean + sw * 0.5, y - h * 0.6], [x - 1 + lean + sw, y - h], [x + 1 + lean + sw, y - h * 0.65], [x + 5 + lean + sw, y - h * 0.8], [x + 4, y - 2], [x + 2, y + 1]], BON), "#7a3a3c");
    path([[x, y - 1], [x + Math.round(lean * 0.6 + sw * 0.5), y - Math.round(h * 0.55)]], "#b8737a");
  };
  flake(29, 26, 12, 0.0, -4);
  flake(40, 25, 13, 1.8, 4);
  flake(34, 27, 17, 0.9, 0);
  // 涼風
  for (let k = 0; k < 2; k++) {
    const t = (f + k * 24) % 48;
    if (t > 26) continue;
    const x = 5 + t * 0.6, y = 14 + k * 8;
    for (let i = 0; i < 7; i++) dot(x + i, y + Math.round(Math.sin(i * 0.9) * 1), i < 2 || i > 4 ? "#7ccef0" : "#d4f4ff");
  }
  twinkle(f, 10, 55, 24, "#9adcff");
  twinkle(f, 32, 22, 31);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return food_japanese_hiyayakko_tofu_16bit;
},
function(){
const med_spinal_board_16bit = (() => {
  // 全身固定板　12fps・48コマ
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

  const ORG = ["#8c3208", "#c2500c", "#ee7414", "#ff9a2a", "#ffc25e"];
  const BLUE = ["#183a80", "#2660b8", "#3c8ae4", "#7cbcff"];
  const ang = 0.6, ca = Math.cos(ang), sa = Math.sin(ang), CX = 32.5, CY = 34;
  const P = (u, v) => [CX + v * ca + u * sa, CY + v * sa - u * ca];
  const uv = (x, y) => [(x - CX) * sa - (y - CY) * ca, (x - CX) * ca + (y - CY) * sa];
  const shape = (ou, ov) => (x, y) => {
    let [u, v] = uv(x - ou, y - ov);
    const hu = 31, hv = 12.5 - Math.max(0, -u - 12) * 0.12;
    const cu = Math.max(0, Math.abs(u) - (hu - 7)), cv = Math.max(0, Math.abs(v) - (hv - 7));
    if (Math.abs(u) > hu || Math.abs(v) > hv || cu * cu + cv * cv > 50) return null;
    return [u, v, hv];
  };
  // 動かない板・持ち手穴・枕は初回だけ描いて使い回す
  function board() {
  // 厚み
  part(() => area(0, 0, 67, 67, (x, y) => shape(2, 2)(x, y) ? "#8c3208" : null));
  part(() => area(0, 0, 67, 67, (x, y) => {
    const r = shape(0, 0)(x, y);
    if (!r) return null;
    const [u, v, hv] = r;
    const inner = shape(0, 0);
    if (!inner(x - 2, y) || !inner(x, y - 2)) return ORG[4];
    if (!inner(x + 2, y) || !inner(x, y + 2)) return ORG[2];
    return ORG[3];
  }));
  // 持ち手の穴
  for (const u of [20, 4.5, -10.5, -25]) {
    for (const s of [-1, 1]) {
      const a = P(u + 3, s * 8.6), b = P(u - 3, s * 8.6);
      cap(a[0], a[1], b[0], b[1], 2, 2, K);
      const c = P(u + 3, s * 8.6 - 2), d = P(u - 3, s * 8.6 - 2);
      line(c[0], c[1], d[0], d[1], "#ffc25e");
    }
  }
  // 頭部の固定枕
  for (const s of [-1, 1]) {
    const a = P(26, s * 5), b = P(20, s * 5);
    part(() => cap(a[0], a[1], b[0], b[1], 3.6, 3.6, BLUE));
    const h = P(24, s * 5 - 1); px(h[0], h[1], "#c8e6ff");
  }
  const st = P(25.5, 0), sb = P(19.5, 0);
  line(st[0], st[1], sb[0], sb[1], "#c2500c");
  }
  let base = null;

  function art(f) {
  if (!base) { board(); base = main.slice(); }
  else for (let i = 0; i < N * N; i++) main[i] = base[i];
  // 黒い固定ベルトと留め具
  const t = f % 24;
  const gap = t < 8 ? 0 : t < 12 ? (t - 7) * 0.6 : t < 18 ? 2.6 : t < 20 ? 0.8 : 0;
  [12, -3, -18].forEach((u, i) => {
    part(() => poly([P(u + 1.8, -13.5), P(u + 1.8, 13.5), P(u - 1.8, 13.5), P(u - 1.8, -13.5)], ["#141018", "#2a2432", "#453c52"]));
    const a = P(u + 1, -11), b = P(u + 1, 11);
    line(a[0], a[1], b[0], b[1], "#5e5470");
    const g2 = i === 1 ? gap : 0;
    for (const s of [-1, 1]) {
      const c = s < 0 ? -0.2 - g2 : 2.8 + g2;
      part(() => poly([P(u + 3, c - 3), P(u + 3, c), P(u - 3, c), P(u - 3, c - 3)], ["#5b627e", "#8e97b4", "#c3cbe0", "#f4f7ff"]));
    }
  });
  sheen(((f % 48) * 2.6) - 14, 4, [ORG, BLUE], 1);
  const k = P(-3, 1);
  twinkle(f, 19, k[0], k[1], "#ffffff", 24);
  const e = P(28, -6);
  twinkle(f, 34, e[0], e[1]);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return med_spinal_board_16bit;
},
function(){
const body_crab_eyestalk_16bit = (() => {
  // カニの眼柄　12fps・48コマ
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
  const SHELL = ["#7a160c", "#ac2a12", "#dc4a1c", "#f7712c", "#ffa254", "#ffd08a"];
  const s = sn(f, 48);
  const lL = 20 + Math.round(s * 6), lR = 20 - Math.round(s * 6);
  const look = Math.round(sn(f, 24, 0.5) * 1.6);
  // 眼柄
  const stalk = (bx, len, lean) => {
    const tx = bx + lean, ty = 45 - len;
    part(() => cap(bx, 49, tx, ty, 3.8, 2.8, SHELL));
    path([[bx - 2, 44], [bx + 1, 44]], "#7a160c");
    part(() => ell(tx, ty + 4, 5, 2.6, SHELL));
    part(() => ell(tx, ty - 3, 8, 8, ["#0c0610", "#181020", "#2a1e38", "#463660"]));
    ell(tx - 3 + look, ty - 6, 2.4, 2.4, W);
    rect(tx + 2 + look, ty - 1, 2, 2, "#d8ccf4");
    px(tx - 4, ty + 2, "#6a548c"); px(tx - 3, ty + 3, "#6a548c"); px(tx - 2, ty + 3, "#6a548c");
  };
  stalk(23, lL, -5 + Math.round(sn(f, 48, 1.6)));
  stalk(45, lR, 5 + Math.round(sn(f, 48, 1.6)));
  // 甲羅の縁
  part(() => poly([[3, 53], [7, 45], [11, 47], [14, 42], [19, 45], [27, 43], [34, 45], [41, 43], [49, 45], [54, 42], [57, 47], [61, 45], [65, 53], [59, 60], [48, 63], [20, 63], [9, 60]], SHELL));
  path([[8, 48], [13, 46], [19, 48], [27, 46], [34, 48], [41, 46], [49, 48], [55, 46], [60, 49]], "#ffa254");
  path([[9, 59], [20, 61], [48, 61], [59, 59]], "#ac2a12");
  for (const q of [[13, 51], [18, 57], [52, 50], [56, 55], [28, 49], [42, 49], [34, 59]]) { ell(q[0], q[1], 1.4, 1.2, "#ffd08a"); px(q[0] + 1, q[1] + 1, "#ac2a12"); }
  // 口元と頬
  const open = f % 24 < 12 ? 0 : 1;
  path([[29, 52], [31, 54 + open], [34, 53], [37, 54 + open], [39, 52]], K, 1);
  rect(32, 55 + open, 4, 1, "#7a160c");
  ell(22, 53, 3, 1.6, "#ff8a8a"); ell(46, 53, 3, 1.6, "#ff8a8a");
  // ぶくぶく
  for (let k = 0; k < 3; k++) {
    const t = (f + k * 16) % 48;
    if (t > 30) continue;
    const x = 34 + Math.round(sn(t, 12, k) * 1.5) + (k - 1) * 3, y = 40 - t * 0.55;
    for (const q of [[0, -1], [-1, 0], [1, 0], [0, 1]]) dot(x + q[0], y + q[1], "#7cc8f0");
    dot(x, y, "#e8faff");
  }
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return body_crab_eyestalk_16bit;
},
function(){
const play_arcade_ticket_ribbon_16bit = (() => {
  // 赤い抽選券　12fps・48コマ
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
  const RED = ["#8c0c24", "#c0182e", "#e8303c", "#ff5c54", "#ff9a86"];
  const MAC = ["#1c1a4e", "#2c2c80", "#4044b0", "#6a70de", "#a4acff"];
  const YEL = ["#b06a10", "#e8a41c", "#ffd43c", "#fff29a"];
  const w = sn(f, 24);
  const pts = [[34, 20], [34, 27], [53 + w, 34 - w], [17 - w, 45 + w], [50 + w, 52 - w * 0.5], [20, 59]];
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  // 筐体
  part(() => poly([[13, 5], [55, 5], [61, 10], [61, 22], [7, 22], [7, 10]], MAC));
  path([[13, 6], [54, 6]], "#a4acff"); rect(10, 9, 48, 2, "#2c2c80");
  for (let i = 0; i < 5; i++) {
    const on = (i + Math.floor(f / 4)) % 3 === 0;
    part(() => ell(16 + i * 9, 12, 2, 2, on ? "#fff29a" : "#e8a41c"));
  }
  part(() => rect(19, 16, 30, 5, "#0e0a24"), "#a4acff");
  // 券の帯（下の折りほど手前）
  const shift = (f * 0.5) % 12;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = lens[i + 1] - lens[i];
    const dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L;
    part(() => area(5, 19, 63, 66, (x, y) => {
      const t = (x - a[0]) * dx + (y - a[1]) * dy, n = -(x - a[0]) * dy + (y - a[1]) * dx;
      const hw = i === 0 ? 8 : 6.6;
      if (t < 0 || t > L || Math.abs(n) > hw) {
        const e = t < 0 ? a : b;
        if (i === 0 || Math.hypot(x - e[0], y - e[1]) > hw * 0.8 || y < 20) return null;
      }
      const s = ((lens[i] + t - shift) % 12 + 12) % 12;
      const dark = i % 2 ? 1 : 0;
      if (s < 1.2 && Math.floor(n + 20) % 2 === 0) return "#ffd9d0";
      const sx = Math.abs(s - 6.5), sy = Math.abs(n);
      if (sx + sy <= 2.6 || (sx < 0.8 && sy < 3.8) || (sy < 0.8 && sx < 3.8)) return YEL[sx + sy < 1.2 ? 3 : 2];
      if (Math.abs(n) > hw - 1.6) return n * dx < 0 ? RED[1] : RED[4 - dark * 2];
      return RED[3 - dark];
    }));
  }
  // 出口の下唇
  part(() => rect(17, 20, 34, 3, MAC));
  twinkle(f, 2, 56, 30);
  twinkle(f, 18, 13, 37);
  twinkle(f, 34, 57, 59);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return play_arcade_ticket_ribbon_16bit;
},
function(){
const appl_bread_proofer_box_16bit = (() => {
  // パン発酵器　12fps・48コマ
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
  const WH = ["#9aa0bc", "#bfc6da", "#dfe4f0", "#f2f5fc", "#ffffff"];
  const DOUGH = ["#c4894a", "#e2ae68", "#f6d190", "#ffe9b8", "#fff7dc"];
  const grow = (1 - Math.cos(f / 48 * TAU)) / 2;
  part(() => { rect(11, 59, 7, 4, "#5b5874"); rect(47, 59, 7, 4, "#5b5874"); });
  part(() => poly([[7, 12], [15, 5], [61, 5], [53, 12]], ["#dfe4f0", "#f2f5fc", "#ffffff"]));
  part(() => poly([[53, 12], [61, 5], [61, 53], [53, 60]], ["#8a90ac", "#aab0c8", "#c4cade"]));
  part(() => rect(7, 12, 47, 48, ["#dfe4f0", "#eef1f9", "#f6f8fd", "#ffffff"]));
  for (let i = 0; i < 4; i++) path([[56 + i, 34 - i], [56 + i, 44 - i]], "#6a708c"), i++;
  // 窓
  part(() => rect(11, 15, 39, 32, ["#8e97b4", "#c3cbe0", "#f4f7ff"]));
  const glow = sn(f, 24) > 0;
  part(() => rect(14, 18, 33, 26, (x, y) => {
    const d = Math.hypot((x - 30) / 20, (y - 22) / 24);
    return d < 0.38 ? (glow ? "#d88a3c" : "#c4782e") : d < 0.68 ? "#9a5424" : d < 0.95 ? "#723a1e" : "#50261a";
  }));
  rect(22, 19, 17, 2, glow ? "#fff29a" : "#ffd45c");
  // 天板
  part(() => { rect(15, 39, 31, 2, "#c3cbe0"); rect(15, 41, 31, 1, "#8e97b4"); });
  // 膨らむ生地
  const r = 4.6 + grow * 3.6;
  for (const x of [22, 39]) {
    part(() => area(x - 10, 38 - r * 2, x + 10, 38, (xx, yy) => {
      const rx = r * 0.95 + 1.6, ry = r * 1.55;
      const u = (xx - x) / rx, v = (yy - 38) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return ink(DOUGH, (0.5 - u * 0.45 - v * 0.6 - d * 0.25) * 0.95, xx, yy);
    }), "#7a4420");
    px(x - 3, 38 - Math.round(r), W); px(x - 2, 37 - Math.round(r), W);
    px(x + 2, 36, "#c4894a"); px(x - 1, 34, "#e2ae68");
  }
  path([[15, 20], [20, 20]], "#ffe9c0"); path([[15, 21], [15, 29]], "#ffe9c0"); path([[42, 22], [45, 25]], "#d8965c");
  // 操作部
  rect(8, 49, 45, 1, "#bfc6da");
  part(() => rect(11, 52, 17, 5, "#242a48"));
  const dg = "#7cf0b0";
  rect(13, 53, 3, 3, dg); px(14, 54, "#242a48"); rect(18, 53, 1, 3, dg); rect(21, 53, 3, 1, dg); rect(23, 54, 1, 2, dg); rect(25, 53, 1, 1, dg);
  const lamp = Math.floor(f / 6) % 4;
  part(() => ell(34, 54, 2.6, 2.6, lamp < 2 ? ["#e87a10", "#ffb42c", "#ffe27a", "#fffbe0"] : ["#8a4a18", "#b86818", "#e89028", "#ffc25e"]));
  if (lamp < 2) { dot(34, 50, "#ffd43c"); dot(31, 51, "#ffd43c"); dot(37, 51, "#ffd43c"); }
  part(() => ell(45, 54, 3.6, 3.6, WH));
  path([[45, 52], [45, 54]], "#e8404c");
  twinkle(f, 24, 45, 18, "#ffe27a");
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return appl_bread_proofer_box_16bit;
},
function(){
const stat_brass_seal_chop_box_16bit = (() => {
  // 漆塗りの印箱　12fps・48コマ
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
  const LAC = ["#0e0810", "#1e121e", "#33202e", "#523648", "#8a6478"];
  const IVO = ["#a8906a", "#ceb68a", "#ecdcb4", "#fbf2d6", "#ffffff"];
  const BRASS = ["#7d4a12", "#b77a1c", "#e6ac30", "#ffd85c", "#fff3a8"];
  const VER = ["#7a0a14", "#a81420", "#d8242a", "#f4483a", "#ff8a6a"];
  const w = Math.round(sn(f, 24) * 1.2);
  // 開いた蓋
  part(() => poly([[12 + w, 8 - w], [58 + w, 8 - w], [59, 34], [9, 34]], LAC));
  part(() => poly([[15 + w, 11 - w], [55 + w, 11 - w], [55, 31], [13, 31]], ["#6a1018", "#841822", "#a0242c"]));
  path([[16 + w, 12 - w], [54 + w, 12 - w]], "#c84048");
  // 蒔絵の紋
  const mx = 34 + Math.round(w / 2);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU - Math.PI / 2;
    ell(mx + Math.cos(a) * 5, 21 + Math.sin(a) * 5, 2.8, 2.8, BRASS);
  }
  ell(mx, 21, 2.2, 2.2, "#7d4a12"); px(mx, 21, "#fff3a8");
  for (const q of [[20, 26], [22, 24], [47, 17], [49, 15], [45, 25], [19, 16]]) { px(q[0], q[1], "#e6ac30"); px(q[0] + 1, q[1], "#ffd85c"); }
  part(() => { rect(17, 33, 6, 4, BRASS); rect(45, 33, 6, 4, BRASS); });
  // 箱本体
  part(() => poly([[9, 36], [59, 36], [65, 53], [3, 53]], LAC));
  part(() => poly([[12, 39], [56, 39], [60, 50], [8, 50]], ["#5a0e18", "#741420", "#8c1c28"]));
  path([[13, 40], [55, 40]], "#3a0810");
  // 印鑑
  part(() => cap(15, 45, 29, 45, 4, 4, IVO));
  part(() => ell(31, 45, 2.6, 4, VER));
  path([[31, 43], [31, 46]], "#ffd0c0"); px(30, 44, "#ffd0c0");
  path([[16, 43], [27, 43]], "#ffffff");
  rect(20, 42, 1, 7, "#ceb68a");
  // 朱肉
  part(() => ell(46, 45, 10, 6, BRASS));
  part(() => ell(46, 44, 7.5, 4, VER), "#7d4a12");
  const hx = 42 + Math.round((sn(f, 48) + 1) * 3);
  rect(hx, 42, 3, 1, "#ffc4b0"); px(hx - 1, 43, "#ff8a6a"); px(hx + 1, 41, "#ffffff");
  // 前板
  part(() => poly([[3, 53], [65, 53], [63, 62], [5, 62]], LAC));
  path([[5, 54], [62, 54]], "#8a6478");
  path([[7, 60], [61, 60]], "#b77a1c");
  part(() => rect(29, 52, 10, 7, BRASS));
  px(34, 55, K); px(34, 56, K); px(33, 55, K);
  for (const x of [8, 57]) { rect(x, 56, 4, 2, "#e6ac30"); px(x + 1, 56, "#fff3a8"); }
  sheen(((f % 48) * 2.4) - 12, 3, [LAC]);
  twinkle(f, 8, 50, 41);
  twinkle(f, 30, 45 + w, 14);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return stat_brass_seal_chop_box_16bit;
},
function(){
const furn_stained_glass_banker_lamp_16bit = (() => {
  // バンカーズ灯　12fps・48コマ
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
  const GR = ["#06402c", "#0a6440", "#0e8c54", "#1cb46c", "#54dc94", "#baffd4"];
  const BR = ["#6a3c0c", "#9a641a", "#cc942a", "#f2c650", "#fff0a0"];
  const sw = sn(f, 24), flick = sn(f, 48) > -0.2;
  // 支柱と腕
  part(() => { cap(34, 55, 34, 26, 2.6, 2.6, cyl(31, 37, BR)); });
  part(() => ell(34, 46, 4.5, 2, BR));
  // 台座
  part(() => ell(34, 59, 21, 4.5, BR));
  part(() => ell(34, 56, 15, 3.5, BR));
  part(() => ell(34, 53, 6, 2.5, BR));
  path([[18, 58], [30, 56]], "#fff0a0");
  // 灯りのこぼれ
  part(() => ell(34, 33, 24, 4.5, flick ? ["#e8a02c", "#ffd45c", "#fff29a", "#fffbe0"] : ["#d08a20", "#f0b840", "#ffe27a", "#fff4b8"]), "#9a641a");
  // 笠
  part(() => area(3, 8, 65, 32, (x, y) => {
    const u = (x - 34) / 30.5;
    if (Math.abs(u) > 1) return null;
    const top = 9 + Math.pow(Math.abs(u), 3.2) * 11, bot = 31 - Math.pow(Math.abs(u), 6) * 3;
    if (y < top || y > bot) return null;
    const t = (y - top) / Math.max(1, bot - top);
    let l = t < 0.12 ? 3 : t < 0.3 ? 4 : t < 0.55 ? 3 : t < 0.8 ? 2 : 1;
    if (u > 0.6) l--;
    if (u < -0.8) l--;
    return GR[clamp(l, 0, 5)];
  }));
  // 硝子を区切る真鍮の筋
  for (const x of [18, 34, 50]) {
    const u = (x - 34) / 30.5, t = Math.round(9 + Math.pow(Math.abs(u), 3.2) * 11);
    path([[x, t + 1], [x, 29]], "#06402c"); path([[x + 1, t + 1], [x + 1, 29]], "#54dc94");
  }
  path([[10, 18], [15, 14], [21, 12]], "#baffd4"); rect(24, 12, 4, 1, "#ffffff"); px(10, 20, "#baffd4");
  path([[38, 13], [46, 13]], "#baffd4");
  part(() => poly([[4, 28], [64, 28], [62, 32], [6, 32]], BR));
  path([[6, 29], [61, 29]], "#fff0a0");
  part(() => ell(34, 8, 4, 2.4, BR));
  part(() => { ell(5, 24, 2, 3.4, BR); ell(63, 24, 2, 3.4, BR); });
  // 引き鎖
  for (let i = 0; i < 8; i++) {
    const x = 46 + Math.round(sw * i * 0.55), y = 33 + i * 2;
    px(x, y, K); px(x + 1, y, i % 2 ? "#ffd85c" : "#cc942a"); px(x + 2, y, K);
    px(x + 1, y + 1, "#9a641a"); px(x, y + 1, K); px(x + 2, y + 1, K);
  }
  part(() => ell(47 + Math.round(sw * 4.4), 50, 2.4, 2.8, BR));
  // 光の粒
  for (let k = 0; k < 4; k++) {
    const t = (f + k * 12) % 48;
    if (t > 20) continue;
    const x = [14, 22, 56, 9][k], y = 39 + t * 0.4;
    dot(x, y, "#ffd43c"); if (t < 12) dot(x, y - 1, "#fff29a");
  }
  sheen(((f % 48) * 2.6) - 12, 3, [BR]);
  twinkle(f, 14, 14, 15, "#baffd4");
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return furn_stained_glass_banker_lamp_16bit;
},
function(){
const dev_polaroid_printer_dock_16bit = (() => {
  // 携帯プリンター　12fps・48コマ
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
  const AQUA = ["#3f7e9c", "#62a8c4", "#90cfe4", "#bce8f4", "#e4faff"];
  const WH = ["#a4aac4", "#c8cee2", "#e8ecf7", "#f8faff", "#ffffff"];
  const t = (f + 18) % 48;
  const rise = t < 30 ? (1 - Math.cos(t / 30 * Math.PI)) / 2 : t < 38 ? 1 : (1 + Math.cos((t - 38) / 10 * Math.PI)) / 2;
  const top = Math.round(35 - rise * 31);
  // 奥の天面
  part(() => poly([[16, 34], [52, 34], [61, 43], [7, 43]], WH));
  rect(17, 37, 34, 3, "#4a4668"); rect(18, 37, 32, 1, "#2a2444");
  // 写真カード
  part(() => area(20, 3, 48, 38, (x, y) => {
    if (x < 20 || x > 47 || y < top || y > 38) return null;
    const lx = x - 20, ly = y - top;
    if (lx < 3 || lx > 24 || ly < 3 || ly > 23) return lx > 24 ? "#dcd8e8" : "#fffefd";
    const m1 = 19 - Math.max(0, 9 - Math.abs(lx - 10)), m2 = 20 - Math.max(0, 8 - Math.abs(lx - 19));
    if (ly >= 19) return (lx + ly) % 5 === 0 ? "#8ad45c" : "#48a84c";
    if (ly >= m1) return ly < m1 + 3 && m1 < 14 ? "#f4f8ff" : lx < 10 ? "#6a7cc0" : "#4c5a9a";
    if (ly >= m2) return lx < 19 ? "#8a9ad4" : "#6a7cc0";
    if (Math.hypot(lx - 20, ly - 7) < 2.6) return "#ffd43c";
    if (ly === 7 && lx > 6 && lx < 11 || ly === 6 && lx > 7 && lx < 10) return "#ffffff";
    return ly < 8 ? "#5cb4f4" : ly < 13 ? "#8cd0fc" : "#c4ecff";
  }));
  // 本体前面
  part(() => area(7, 43, 61, 62, (x, y) => {
    const ex = x - clamp(x, 14, 54), ey = y - clamp(y, 43, 55);
    if (ex * ex + ey * ey > 52) return null;
    if (y < 45) return "#ffffff";
    if (y < 50) return x > 52 ? "#c8cee2" : "#f8faff";
    const l = x < 12 ? 3 : x > 55 ? 1 : 2;
    return AQUA[y > 59 ? l - 1 : l];
  }));
  path([[7, 50], [61, 50]], "#3f7e9c"); path([[8, 51], [60, 51]], "#e4faff");
  part(() => ell(34, 56, 6, 4.5, WH), "#3f7e9c");
  part(() => ell(34, 56, 3, 2.4, ["#1c2450", "#34488c", "#5c7cd0"]));
  px(33, 55, "#ffffff");
  const on = Math.floor(f / 4) % 3 !== 2;
  part(() => ell(15, 55, 2.2, 2.2, on ? ["#14a04c", "#3ce070", "#a4ffb8"] : ["#155c3c", "#228a54", "#34a866"]));
  if (on) { dot(15, 51, "#54e884"); }
  for (let i = 0; i < 3; i++) { rect(46 + i * 4, 54, 2, 5, "#3f7e9c"); rect(46 + i * 4, 59, 2, 1, "#e4faff"); }
  part(() => { rect(12, 62, 7, 2, "#3f5a78"); rect(49, 62, 7, 2, "#3f5a78"); });
  twinkle(f, 28, 50, 10);
  twinkle(f, 36, 16, 18, "#9adcff");
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return dev_polaroid_printer_dock_16bit;
},
function(){
const street_milk_churn_stand_16bit = (() => {
  // 牛乳缶の集荷台　12fps・48コマ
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
  const TIN = ["#4a5272", "#737e9e", "#a4aec8", "#d4dcee", "#ffffff"];
  const WOOD = ["#8a6444", "#b48c62", "#dab886", "#f2dbac", "#fff2d0"];
  const GR = ["#2a6a34", "#46983c", "#74c24a", "#b4e66c"];
  // 朝日
  const ray = sn(f, 48) > 0;
  dot(7, 7, "#ffd43c");
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i * i + j * j <= 10) dot(9 + i, 10 + j, i + j < -1 ? "#fff6b0" : i + j > 2 ? "#ffb02c" : "#ffd43c");
  for (const q of [[9, 4], [15, 10], [9, 16], [14, 5], [14, 15]]) if (ray || q[0] === 9 || q[1] === 10) dot(q[0], q[1], "#ffc02c");
  // 脚と筋交い
  part(() => { path([[14, 49], [52, 59]], "#b48c62", 2); path([[52, 49], [14, 59]], "#8a6444", 2); });
  part(() => { rect(10, 47, 6, 15, WOOD); rect(52, 47, 6, 15, WOOD); });
  rect(11, 48, 1, 13, "#fff2d0"); rect(53, 48, 1, 13, "#fff2d0");
  // 台
  part(() => poly([[10, 40], [58, 40], [64, 45], [4, 45]], ["#dab886", "#f2dbac", "#fff2d0"]));
  part(() => rect(4, 45, 61, 6, ["#b48c62", "#cca470", "#dab886"]));
  path([[5, 45], [63, 45]], "#fff2d0"); path([[5, 48], [63, 48]], "#8a6444");
  for (const x of [8, 26, 43, 60]) { px(x, 47, "#4a3424"); px(x, 50, "#4a3424"); }
  // 牛乳缶
  const can = (x) => {
    part(() => { ell(x, 41, 10, 3, cyl(x - 10, x + 10, TIN)); rect(x - 10, 27, 21, 15, cyl(x - 10, x + 10, TIN)); });
    part(() => poly([[x - 10, 27], [x - 5, 20], [x + 6, 20], [x + 11, 27]], cyl(x - 10, x + 10, TIN)));
    part(() => rect(x - 5, 16, 11, 5, cyl(x - 5, x + 6, TIN)));
    part(() => ell(x, 15, 7.5, 2.6, TIN));
    part(() => ell(x, 12, 3, 2, TIN));
    path([[x - 10, 29], [x + 10, 29]], "#4a5272"); path([[x - 9, 30], [x + 8, 30]], "#d4dcee");
    path([[x - 10, 38], [x + 10, 38]], "#4a5272"); path([[x - 9, 39], [x + 8, 39]], "#d4dcee");
    part(() => { path([[x - 8, 22], [x - 11, 23], [x - 11, 28]], "#a4aec8", 2); });
    rect(x - 6, 31, 2, 6, "#ffffff");
  };
  can(22); can(46);
  part(() => rect(41, 32, 9, 5, "#f8f0dc"), "#4a5272");
  rect(43, 33, 5, 1, "#3c5ab0"); rect(43, 35, 4, 1, "#8a6444");
  sheen(((f % 48) * 2.8) - 16, 4, [TIN]);
  // 草むら
  for (const g0 of [[6, 0], [30, 2], [61, 4]]) {
    const s = Math.round(sn(f, 24, g0[1]) * 1.4), x = g0[0];
    part(() => { poly([[x - 4, 63], [x - 3 + s, 56], [x - 1, 60], [x + s, 54], [x + 2, 60], [x + 4 + s, 57], [x + 4, 63]], GR); });
  }
  px(33, 61, "#ffffff"); px(34, 60, "#ffd43c");
  twinkle(f, 12, 18, 25);
  twinkle(f, 30, 49, 14);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return street_milk_churn_stand_16bit;
},
function(){
const sci_double_cone_uphill_16bit = (() => {
  // 二重円錐の坂登り　12fps・48コマ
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
  const WOOD = ["#6a3218", "#99502a", "#c57a3c", "#e6a860", "#f9d08c"];
  const RED = ["#6c0818", "#a41024", "#d82030", "#f84a44", "#ff8e7a"];
  const t = 0.15 + (1 - Math.cos(f / 48 * TAU)) / 2 * 0.67;
  // 奥と手前のレール（右が高く広い）
  const back = (u) => [6 + 53 * u, 40 - 26 * u], front = (u) => [8 + 53 * u, 52 - 6 * u];
  part(() => poly([[4, 55], [63, 55], [62, 63], [5, 63]], ["#47406a", "#635c8a", "#8a84b0"]));
  path([[6, 56], [61, 56]], "#aaa4d0");
  const post2 = (x, y) => part(() => { rect(x - 2, y, 5, 60 - y, cyl(x - 2, x + 3, WOOD)); ell(x, 59, 3.5, 1.6, WOOD); });
  const rail = (fn) => {
    const a = fn(0), b = fn(1);
    part(() => cap(a[0], a[1], b[0], b[1], 2.2, 2.2, WOOD));
    line(a[0] + 1, a[1] - 2, b[0] - 1, b[1] - 2, "#f9d08c");
    part(() => ell(b[0], b[1], 3, 3, WOOD));
  };
  post2(59, 15); post2(7, 41);
  rail(back);
  post2(61, 47); post2(9, 53);
  rail(front);
  // 二重円錐
  const B = back(t), F = front(t);
  const cx = Math.round((B[0] + F[0]) / 2), cy = Math.round((B[1] + F[1]) / 2) - 3;
  const hh = 15, top = cy - hh, bot = cy + hh;
  const R = 11, phase = t * 22;
  part(() => area(cx - 12, top, cx + 12, bot, (x, y) => {
    const v = (y - cy) / hh, half = R * Math.max(0, 1 - Math.abs(v)) + 0.8;
    const dx = x - cx;
    if (Math.abs(v) > 1 || Math.abs(dx) > half) return null;
    const u = dx / half, th = Math.asin(clamp(u, -1, 1)) - phase;
    const stripe = ((th % (TAU / 4)) + TAU / 4) % (TAU / 4) < 0.34;
    let l = u < -0.55 ? 3 : u < -0.15 ? 4 : u < 0.35 ? 3 : u < 0.7 ? 2 : 1;
    if (v > 0.08) l--;
    if (stripe && Math.abs(v) < 0.8) return ["#a8660c", "#d8921c", "#f8bc2c", "#ffdc50", "#fff4a0"][clamp(l, 0, 4)];
    return RED[clamp(l, 0, 4)];
  }));
  path([[cx - 9, cy], [cx + 9, cy]], "#6c0818");
  path([[cx - 7, cy - 1], [cx - 2, cy - 1]], "#ffd0c0");
  part(() => ell(cx, top, 1.8, 1.8, ["#8e97b4", "#c3cbe0", "#ffffff"]));
  part(() => ell(cx, bot, 1.8, 1.8, ["#8e97b4", "#c3cbe0", "#ffffff"]));
  // 転がりの軌跡と上り矢印
  const up = f < 24;
  if (f % 24 > 3 && f % 24 < 20) {
    for (let i = 0; i < 3; i++) {
      const d = up ? -1 : 1;
      if (cx + d * (14 + i * 2) < 6 || cx + d * (14 + i * 2) > 62) continue;
      dot(cx + d * (13 + i * 2), cy + 3 - d * i * 1 + (i - 1) * 3, "#ffc02c");
      dot(cx + d * (14 + i * 2), cy + 3 - d * i * 1 + (i - 1) * 3, "#ffe680");
    }
  }
  for (let k = 0; k < 3; k++) {
    const x = 12 + k * 9 + Math.floor(f / 4) % 3, y = 17 - k * 4;
    dot(x, y, "#48b4ec"); dot(x + 1, y - 1, "#48b4ec"); dot(x + 2, y - 1, "#9adcff");
  }
  twinkle(f, 22, 57, 8);
}

  return function(frame = 0) {
    main.fill(null); post.fill(null); g = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sci_double_cone_uphill_16bit;
}
]);
