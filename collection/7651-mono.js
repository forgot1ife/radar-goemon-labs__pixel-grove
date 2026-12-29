window.pixelBatch("7651-mono",[
function(){
const smart_sleep_sunrise_lamp_mono = (() => {
  // 朝日のように明るくなる目覚まし光灯　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const cyl = (cx, half, lo, hi) => x => {
    const u = clamp(((x - cx) / half + 1) / 2) * 2 - 1;
    return lo + (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.35));
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;

  // ドーム内の輪郭（下端 y=106）
  const dome = (x, y, k) => {
    const u = (x - 78) / (46 - k), v = (y - 88) / (58 - k);
    return y <= 106 - k && (y >= 88 ? Math.abs(x - 78) <= 46 - k : u * u + v * v <= 1);
  };

  function base() {
    // 木の丸土台
    shape(20, 98, 136, 134, (x, y) => {
      const u = (x - 78) / 57, a = (y - 106) / 9, b = (y - 122) / 11;
      return u * u + a * a <= 1 || u * u + b * b <= 1 || (y >= 106 && y <= 122 && Math.abs(u) <= 1);
    }, (x, y) => {
      const u = (x - 78) / 57, top = u * u + ((y - 106) / 9) ** 2 <= 1;
      const w = y + Math.round(Math.sin(x * 0.09) * 2.2 + Math.sin(x * 0.23 + y * 0.3));
      if (top) {
        const ring = Math.sqrt(u * u + ((y - 106) / 9) ** 2);
        return Math.floor(ring * 26) % 5 === 0 ? 0.3 : 0.82 - u * 0.18;
      }
      const l = cyl(78, 57, 0.12, 0.72)(x);
      return w % 5 === 0 ? l * 0.3 : l;
    }, 2);
    path(bez([22, 108], [78, 126], [134, 108], 24), "W", 1.6);
    ell(78, 106, 50, 6, "K", 0);
  }

  function art(t) {
    const L = 0.5 - 0.5 * Math.cos(TAU * (t + 16) / P);
    bake("base", base);
    // 放射する朝の光
    if (L > 0.3) {
      const k = (L - 0.3) / 0.7;
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (1.04 + i * 0.115);
        const r0 = 55 + (i % 2) * 2 + (t % 8) * 0.3, len = (i % 2 ? 6 : 11) * k;
        const cx = 78, cy = 86;
        seg(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 1.14,
          cx + Math.cos(a) * (r0 + len), cy + Math.sin(a) * (r0 + len) * 1.14, "K", i % 2 ? 2 : 3);
      }
    }
    // 艶やかな白ドーム。内側の光が下から満ちていく
    const sunY = 108 - 30 * L;
    shape(30, 28, 126, 107, (x, y) => dome(x, y, 0), (x, y) => {
      const d = Math.hypot((x - 78) * 0.85, y - sunY);
      const rim = !dome(x, y, 7);
      if (rim) return x < 66 ? 0.94 : clamp(0.62 + L * 0.3 - (x - 78) * 0.006);
      return clamp(0.2 + L * 0.44 + (0.3 + L * 0.55) * Math.max(0, 1 - d / (26 + 46 * L)));
    }, 3);
    // 昇る太陽
    const r = 11 + 8 * L;
    shape(78 - r, sunY - r, 78 + r, Math.min(101, sunY + r),
      (x, y) => y <= 101 && Math.hypot(x - 78, y - sunY) <= r && dome(x, y, 7),
      (x, y) => clamp(0.45 + L * 0.75 - Math.hypot(x - 74, y - sunY + 4) / 60), 1.5);
    // 朝焼けの横雲
    for (const [x, y, w] of [[52, 92, 13], [102, 84, 11], [88, 99, 15]]) {
      const dx = Math.round(Math.sin(TAU * t / P + y) * 3);
      seg(x + dx - w / 2, y, x + dx + w / 2, y, L > 0.5 ? "K" : "W", 2);
    }
    seg(41, 102, 115, 102, "K", 2);
    // ガラスの映り込み
    path(bez([41, 86], [40, 48], [66, 36], 20), "K", 6);
    path(bez([41, 86], [40, 48], [66, 36], 20), "W", 3.2);
    seg(72, 35, 76, 34, "W", 3, 1.5);
    path(bez([115, 74], [116, 88], [113, 98], 8), "W", 2, 1);
    // 土台の操作ダイヤル
    ell(112, 122, 6, 4.5, "W", 2);
    seg(112, 122, 112 + Math.cos(-2 + L * 3) * 4, 122 + Math.sin(-2 + L * 3) * 3, "K", 2);
    for (let i = 0; i < 4; i++) dot(52 + i * 6, 124, L * 4 > i ? "W" : "K"), dot(53 + i * 6, 124, L * 4 > i ? "W" : "K");
    twinkle(t, P, 22, 55, 50, 7, 12);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_sleep_sunrise_lamp_mono;
},
function(){
const stamp_perforation_gauge_mono = (() => {
  // 切手の目打ちを測る透明な目盛り定規　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const hatch = (gap, sx, sy, w) => (x, y) => ((((x * sx + y * sy) % gap) + gap) % gap < (w || 1) ? "K" : "W");

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;

  // 斜めに走る光の帯の中心
  const sweep = t => -40 + t * 260 / P;
  const lit = (x, y, t) => Math.abs(x + y * 0.55 - sweep(t)) < 15;

  function stamp() {
    const x0 = 88, y0 = 78;
    shape(x0, y0, x0 + 48, y0 + 54, (x, y) => {
      const u = x - x0, v = y - y0;
      if (u < 0 || v < 0 || u > 48 || v > 54) return false;
      // 縁の目打ち
      const cu = ((u + 4) % 8) - 4, cv = ((v + 3) % 9) - 4;
      if ((v < 3 || v > 51) && cu * cu + Math.min(v, 54 - v) ** 2 < 9) return false;
      if ((u < 3 || u > 45) && cv * cv + Math.min(u, 48 - u) ** 2 < 9) return false;
      return true;
    }, "W", 2);
    rr(x0 + 6, y0 + 6, 37, 43, 1, (x, y) => ((x + y) % 4 === 0 ? 0.05 : 0.22), 1);
    // 切手の花
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5;
      ell(x0 + 24 + Math.cos(a) * 9, y0 + 24 + Math.sin(a) * 9, 8, 6, ball(x0 + 24, y0 + 22, 20, 20, 0.55, 1.15), 1.5, a);
    }
    ell(x0 + 24, y0 + 24, 4.5, 4.5, "K", 0);
    for (const [a, b] of [[-1, -1], [2, 0], [0, 2]]) rr(x0 + 24 + a, y0 + 24 + b, 2, 2, 0, "W", 0);
    path(bez([x0 + 24, y0 + 36], [x0 + 23, y0 + 42], [x0 + 26, y0 + 46], 6), "W", 2);
    ell(x0 + 17, y0 + 42, 6, 2.5, "W", 0, 0.5);
    ell(x0 + 32, y0 + 41, 6, 2.5, "W", 0, -0.5);
  }

  const ROWS = [[28, 5, 1.2, 130], [39, 6.5, 1.8, 130], [52, 8, 2.3, 130], [66, 10, 2.9, 130],
    [83, 7.5, 2.1, 80], [98, 9, 2.6, 80], [114, 11, 3.3, 80]];
  const blob = (x, y, r, v) => { for (const [a, b] of disc(r)) dot(x + a, y + b, v); };

  function plate() {
    // 透明プレートの厚み
    poly([[20, 18], [134, 18], [142, 26], [142, 128], [134, 136], [20, 136], [12, 128], [12, 26]], hatch(3, 1, -1), 2);
    // 表面
    poly([[18, 16], [130, 16], [136, 22], [136, 122], [130, 128], [18, 128], [12, 122], [12, 22]], (x, y) => {
      const d = (x + y * 0.55) % 71;
      return d < 9 ? 0.5 : d < 12 ? 0.82 : 0.93;
    }, 2);
    // 目盛り
    for (let i = 0; i <= 25; i++) {
      const y = 24 + i * 4;
      seg(14, y, i % 5 ? 19 : 24, y, "K", i % 5 ? 1 : 2);
    }
    // 段階的に並ぶ黒点列
    ROWS.forEach(([y, gap, r, end], n) => {
      for (let x = 31; x <= end; x += gap) blob(Math.round(x), y, r, "K");
      if (n < 6) for (let x = 31; x <= end; x += 3) dot(x, y + [6, 6, 7, 8, 7, 8][n], "K");
    });
  }

  function art(t) {
    bake("plate", plate);
    // 光が通る部分は白く抜け、点が大きく際立つ
    const c0 = sweep(t);
    for (let y = 19; y < 126; y++) {
      const m = Math.round(c0 - y * 0.55);
      for (let x = Math.max(25, m - 14); x <= Math.min(133, m + 14); x++) dot(x, y, "W");
    }
    for (const [y, gap, r, end] of ROWS) {
      for (let x = 31; x <= end; x += gap) {
        if (!lit(x, y, t)) continue;
        const X = Math.round(x);
        blob(X, y, r + 2.2, "K"); blob(X, y, r + 1.2, "W"); blob(X, y, r + 0.2, "K");
      }
    }
    // 光の帯の縁
    const c = sweep(t);
    for (let y = 19; y < 126; y++) {
      for (const [e, w] of [[-15, 2], [15, 1]]) {
        const x = Math.round(c + e - y * 0.55);
        if (x > 16 && x < 133) for (let k = 0; k < w; k++) dot(x + k, y, (y & 1) ? "K" : "W");
      }
    }
    // 目盛り
    for (let i = 0; i <= 25; i++) {
      const y = 24 + i * 4;
      seg(14, y, i % 5 ? 19 : 24, y, "K", i % 5 ? 1 : 2);
    }
    // 段階的に並ぶ黒点列
    const rows = [[28, 5, 1.2, 130], [39, 6.5, 1.8, 130], [52, 8, 2.3, 130], [66, 10, 2.9, 130],
      [83, 7.5, 2.1, 80], [98, 9, 2.6, 80], [114, 11, 3.3, 80]];
    rows.forEach(([y, gap, r, end], n) => {
      for (let x = 31; x <= end; x += gap) {
        const on = lit(x, y, t);
        if (on) { ell(x, y, r + 2.2, r + 2.2, "K", 0); ell(x, y, r + 1, r + 1, "W", 0); }
        ell(x, y, on ? r + 0.2 : r, on ? r + 0.2 : r, "K", 0);
      }
      if (n < 6) for (let x = 31; x <= end; x += 3) dot(x, y + [6, 6, 7, 8, 7, 8, 0][n], "K");
    });
    bake("stamp", stamp);
    // 角の艶
    path([[16, 30], [16, 23], [20, 19], [34, 19]], "W", 2);
    const gx = Math.round(c - 34 * 0.55);
    if (gx > 20 && gx < 128) sparkle(gx, 21, 8);
    twinkle(t, P, 34, 128, 88, 7, 11);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stamp_perforation_gauge_mono;
},
function(){
const globe_bar_cabinet_mono = (() => {
  // 古地図の地球儀が開く隠し酒棚家具　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const cyl = (cx, half, lo, hi) => x => {
    const u = clamp(((x - cx) / half + 1) / 2) * 2 - 1;
    return lo + (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.35));
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;
  const CX = 78, EQ = 80, RX = 50, RY = 40;

  // 古地図の大陸
  const LAND = [
    [-30, -22, 14, 9], [-22, -12, 8, 10], [-36, -28, 9, 5], [14, -26, 17, 8], [26, -16, 10, 9], [4, -15, 6, 4],
    [-20, 13, 9, 14], [-28, 6, 8, 6], [18, 16, 13, 8], [30, 24, 6, 6], [40, -6, 5, 9], [-44, 2, 5, 7]
  ];
  function mapTone(x, y, oy) {
    const u = x - CX, v = y - EQ - oy;
    const l = ball(CX - 4, EQ + oy - 2, RX + 6, RY + 8, 0.4, 1.15)(x, y);
    const wob = Math.sin(x * 0.55) * 0.18 + Math.sin(y * 0.7 + x * 0.3) * 0.16;
    let coast = 9;
    for (const [a, b, rx, ry] of LAND) coast = Math.min(coast, Math.hypot((u - a) / rx, (v - b) / ry) + wob);
    if (coast < 0.82) return l * 0.55;
    if (coast < 1.05) return "K";
    const k = Math.sqrt(Math.max(0.05, 1 - (v / RY) ** 2));
    const mer = Math.asin(clamp((u / (RX * k) + 1) / 2) * 2 - 1) / (Math.PI / 6);
    if (Math.abs(mer - Math.round(mer)) < 0.045 / k && (y & 1)) return "K";
    if (Math.abs((v + 40) % 19 - 9) < 0.6 && (x & 1)) return "K";
    return l;
  }

  // 地図の濃淡は一度だけ計算する
  const map = [];
  function mapAt(x, y, oy) {
    const k = (y - oy) * S + x;
    return map[k] !== undefined ? map[k] : (map[k] = mapTone(x, y - oy, 0));
  }

  function legs() {
    for (const [x0, x1, s] of [[46, 30, -1], [110, 126, 1], [78, 78, 0]]) {
      const y0 = s ? 108 : 116;
      path(bez([x0, y0], [x0 + s * 18, y0 + 8], [x1 - s * 4, 136], 14), "K", 11);
      path(bez([x0, y0], [x0 + s * 18, y0 + 8], [x1 - s * 4, 136], 14), 0.42, 7);
      path(bez([x0 - 2, y0], [x0 + s * 17 - 2, y0 + 8], [x1 - s * 4 - 2, 135], 14), "W", 1.6);
      ell(x1 - s * 4 + (s ? s * 2 : 0), 135, 5.5, 4, ball(x1 - s * 4, 134, 7, 6, 0.1, 1.1), 2);
      ell(x1 - s * 2, 141, 8, 3.5, ball(x1 - s * 4, 139, 10, 6, 0.05, 1), 2);
    }
    ell(78, 119, 12, 5, ball(72, 116, 14, 8, 0.1, 1.05), 2);
  }

  function bottle(x, top, w, liquid) {
    poly([[x - 3, top + 8], [x + 3, top + 8], [x + 3, top + 17], [x + w, top + 23], [x + w, 92], [x - w, 92], [x - w, top + 23], [x - 3, top + 17]],
      (px, py) => (px - x === -w + 2 || px - x === -w + 3 ? "W" : py > top + 27 ? cyl(x, w, 0.05, liquid)(px) : 0.78), 2);
    rr(x - 3, top + 2, 7, 6, 1, 0.55, 2);
    if (w > 7) rr(x - w + 2, top + 32, w * 2 - 3, 9, 1, "W", 1), seg(x - 3, top + 36, x + 3, top + 36, "K", 1.6);
  }

  function goblet(x, y) {
    poly([[x - 7, y], [x + 7, y], [x + 5, y + 8], [x + 1, y + 11], [x + 1, y + 17], [x + 6, y + 19], [x - 6, y + 19], [x - 1, y + 17], [x - 1, y + 11], [x - 5, y + 8]],
      (px, py) => (px === x - 4 ? "W" : py > y + 3 && py < y + 9 ? 0.2 : 0.9), 2);
  }

  function art(t) {
    const c = clamp(1.6 * (0.5 - 0.5 * Math.cos(TAU * (t + 20) / P)) - 0.25);
    const o = c * c * (3 - 2 * c), lift = Math.round(30 * o);
    bake("legs", legs);
    // 上半球（ふた）
    const ly = -lift;
    bake("lid", () => shape(CX - RX, EQ - RY, CX + RX, EQ, (x, y) => ((x - CX) / RX) ** 2 + ((y - EQ) / RY) ** 2 <= 1,
      (x, y) => mapAt(x, y, 0), 3), 0, ly);
    if (lift > 3) {
      const h = Math.min(11, lift * 0.4);
      ell(CX, EQ + ly, RX, h, 0.5, 2);
      ell(CX, EQ + ly + 1, RX - 5, Math.max(1, h - 3), (x, y) => ((x - y) % 6 === 0 ? 0.55 : 0.12), 1.5);
      path([[CX - 34, EQ + ly - 1], [CX - 36, EQ - 4]], "K", 4);
      path([[CX + 34, EQ + ly - 1], [CX + 36, EQ - 4]], "K", 4);
    }
    // 開いた内側
    if (lift > 3) {
      ell(CX, EQ, RX - 1, 11, "K", 2);
      ell(CX, EQ - 2, RX - 8, 7, 0.2, 0);
      const up = Math.round((1 - o) * 26);
      bottle(58, 47 + up, 9, 0.5);
      bottle(78, 53 + up, 7, 0.8);
      goblet(100, 66 + up);
      goblet(113, 70 + up);
    }
    // 下半球
    const rim = lift > 3 ? 11 : 1;
    shape(CX - RX, EQ - 2, CX + RX, EQ + RY, (x, y) => ((x - CX) / RX) ** 2 + ((y - EQ) / RY) ** 2 <= 1 &&
      y >= EQ + rim * Math.sqrt(Math.max(0, 1 - ((x - CX) / (RX - 1)) ** 2)) * (rim > 1 ? 1 : 0),
    (x, y) => mapAt(x, y, 0), 3);
    // 赤道の金帯と留め具
    const band = bez([CX - RX, EQ], [CX, EQ + rim * 2 + 4], [CX + RX, EQ], 28);
    path(band, "K", 8);
    path(band, "W", 4);
    for (let i = 3; i < 28; i += 4) dot(band[i][0], band[i][1], "K"), dot(band[i][0] + 1, band[i][1], "K");
    const ky = EQ + rim + 4;
    ell(CX, ky, 5.5, 5.5, ball(CX - 2, ky - 2, 8, 8, 0.2, 1.2), 2);
    rr(CX - 1, ky - 1, 3, 4, 0, "K", 0);
    if (lift > 3) path(bez([CX - RX + 6, EQ], [CX, EQ - 15], [CX + RX - 6, EQ], 20), "W", 1);
    twinkle(t, P, 20, 52, 74, 7, 10);
    twinkle(t, P, 27, 103, 70, 6, 10);
    twinkle(t, P, 2, 56, 56, 6, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return globe_bar_cabinet_mono;
},
function(){
const soldering_rework_station_mono = (() => {
  // 温度計と小手台が一体化したはんだ制御器　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const cyl = (cx, half, lo, hi) => x => {
    const u = clamp(((x - cx) / half + 1) / 2) * 2 - 1;
    return lo + (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.35));
  };
  const grad = (x0, y0, x1, y1, a, b) => (x, y) => {
    const dx = x1 - x0, dy = y1 - y0;
    return a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1));
  };
  const hatch = (gap, sx, sy, w) => (x, y) => ((((x * sx + y * sy) % gap) + gap) % gap < (w || 1) ? "K" : "W");

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  function wisp(x, y, h, t, P, ph, w) {
    const p = [];
    const u = ((t / P + ph) % 1 + 1) % 1;
    const top = y - h * Math.min(1, u * 1.6 + 0.12), bot = y - h * Math.max(0, u * 1.6 - 0.6);
    for (let v = bot; v >= top - 0.01; v -= 2) p.push([x + Math.sin((y - v) * 0.22 - t * TAU * 2 / P + ph * 7) * 3.2, v]);
    if (p.length > 2) tube(p, w || 2.4, "W", 1.5);
  }
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;

  function station() {
    // 制御ユニット（上面・正面・側面）
    poly([[14, 84], [24, 74], [90, 74], [80, 84]], grad(14, 74, 90, 84, 0.98, 0.7), 2);
    poly([[80, 84], [90, 74], [90, 122], [80, 132]], hatch(3, 1, 1, 2), 2);
    rr(14, 84, 67, 49, 3, grad(14, 84, 80, 132, 0.62, 0.2), 2);
    seg(17, 87, 76, 87, "W", 1.4);
    seg(17, 87, 17, 127, "W", 1.4);
    for (const [x, y] of [[19, 92], [76, 92], [19, 127], [76, 127]]) ell(x, y, 1.6, 1.6, "W", 1);
    rr(20, 134, 10, 4, 1, "K", 1);
    rr(66, 134, 10, 4, 1, "K", 1);
    // 温度ダイヤル
    ell(36, 108, 17, 17, "W", 2);
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (0.75 + i * 0.15);
      seg(36 + Math.cos(a) * 13, 108 + Math.sin(a) * 13, 36 + Math.cos(a) * 16, 108 + Math.sin(a) * 16, "K", i % 5 ? 1.2 : 2);
    }
    ell(36, 108, 9, 9, ball(33, 105, 12, 12, 0.02, 0.75), 2);
    // 通気スリット
    for (let i = 0; i < 4; i++) seg(60 + i * 5, 118, 60 + i * 5, 126, "K", 2.4);
    // こて台
    poly([[94, 122], [102, 114], [144, 114], [137, 122]], 0.85, 2);
    rr(94, 122, 44, 11, 2, cyl(116, 24, 0.1, 0.6), 2);
    poly([[137, 122], [144, 114], [144, 124], [137, 132]], 0.15, 2);
    ell(110, 118, 8, 3, hatch(2, 1, 1), 1.5);
    path([[118, 116], [113, 98], [106, 88]], "K", 6);
    path([[118, 116], [113, 98], [106, 88]], 0.8, 2.4);
  }

  // こての軸に沿った座標
  const A = [70, 34], U = [0.66, 0.751];
  const at = (d, s) => [A[0] + U[0] * d - U[1] * (s || 0), A[1] + U[1] * d + U[0] * (s || 0)];

  function coil(front) {
    for (let i = 0; i < 6; i++) {
      const d = 52 + i * 6.5, r = 13.5 - i * 0.5;
      const p = [];
      for (let k = 0; k <= 16; k++) {
        const a = (front ? 0 : Math.PI) + k / 16 * Math.PI;
        p.push(at(d + Math.sin(a) * 4.5, Math.cos(a) * r));
      }
      tube(p, 2.6, front ? (x, y) => (x + y < 190 + i * 8 ? "W" : 0.55) : 0.3, 1.5);
    }
  }

  function iron() {
    tube([at(0), at(9)], 2.6, "W", 1.5);
    tube([at(8), at(16)], 5.5, grad(72, 46, 86, 40, 0.95, 0.35), 2);
    tube([at(17), at(45)], 6.4, (x, y) => ((x * U[0] + y * U[1]) % 7 < 2 ? 0.25 : 0.82), 2);
    tube([at(46), at(50)], 13, 0.9, 2);
    tube([at(53), at(86)], 11, (x, y) => {
      const s = (y - A[1]) * U[0] - (x - A[0]) * U[1], d = (x - A[0]) * U[0] + (y - A[1]) * U[1];
      if (s > 1.5 && s < 3.5) return "W";
      return d > 58 && d < 74 && (d | 0) % 4 < 2 ? "K" : 0.22;
    }, 2);
  }

  function art(t) {
    // コード
    const sway = Math.sin(TAU * t / P) * 1.5;
    const cord = bez([at(88)[0], at(88)[1]], [146 + sway, 130], [118, 140], 18);
    path(cord, "K", 5);
    path(cord.slice(0, -1), 0.6, 1.4);
    bake("station", station);
    bake("coilBack", () => coil(false));
    bake("iron", iron);
    bake("coilFront", () => coil(true));
    // ダイヤル指針と温度ランプ
    const heat = 0.5 - 0.5 * Math.cos(TAU * t / P);
    const a = -2.5 + heat * 1.9;
    seg(36, 108, 36 + Math.cos(a) * 7, 108 + Math.sin(a) * 7, "W", 2.6);
    ell(36, 108, 2.2, 2.2, t % 12 < 8 ? "W" : "K", 1);
    rr(56, 92, 22, 18, 2, "K", 2);
    for (let i = 0; i < 5; i++) {
      const h = 3 + i * 2, on = heat * 5.4 > i;
      rr(59 + i * 4, 107 - h, 3, h, 0, on ? "W" : 0.25, 0);
    }
    // 熱をおびた小手先
    const g2 = 2.4 + 1.6 * Math.sin(TAU * t / 12);
    ell(70, 34, 2.8 + g2 * 0.4, 2.8 + g2 * 0.4, "W", 2);
    for (let i = 0; i < 7; i++) {
      const b = Math.PI * (0.62 + i * 0.2);
      seg(70 + Math.cos(b) * 9, 34 + Math.sin(b) * 9, 70 + Math.cos(b) * (10 + g2 * 1.4), 34 + Math.sin(b) * (10 + g2 * 1.4), "K", 1.6);
    }
    wisp(64, 25, 17, t, P / 2, 0, 2.4);
    wisp(76, 23, 17, t, P / 2, 0.45, 2.4);
    twinkle(t, P, 18, 70, 34, 7, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return soldering_rework_station_mono;
},
function(){
const cartesian_barometer_u_mono = (() => {
  // U字管の液面差で圧力を測るマノメータ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const cyl = (cx, half, lo, hi) => x => {
    const u = clamp(((x - cx) / half + 1) / 2) * 2 - 1;
    return lo + (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.35));
  };
  const grad = (x0, y0, x1, y1, a, b) => (x, y) => {
    const dx = x1 - x0, dy = y1 - y0;
    return a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1));
  };
  const hatch = (gap, sx, sy, w) => (x, y) => ((((x * sx + y * sy) % gap) + gap) % gap < (w || 1) ? "K" : "W");

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;

  const wood = (lo, hi) => (x, y) => {
    const v = x + Math.sin(y * 0.07) * 3 + Math.sin(y * 0.19 + x * 0.2) * 1.3;
    const l = grad(30, 14, 126, 140, hi, lo)(x, y);
    return ((v % 9) + 9) % 9 < 1.2 ? l * 0.45 : l;
  };

  function stand() {
    poly([[24, 128], [34, 120], [122, 120], [132, 128]], wood(0.5, 0.9), 2);
    rr(24, 128, 109, 13, 3, wood(0.1, 0.5), 2);
    seg(27, 131, 129, 131, "W", 1.4);
    poly([[113, 16], [119, 22], [119, 122], [113, 122]], hatch(3, 1, 1, 2), 2);
    rr(34, 12, 80, 111, 6, wood(0.72, 1.05), 2);
    rr(39, 17, 70, 101, 4, wood(0.85, 1.1), 1);
    // 中央の目盛り板
    rr(66, 24, 24, 66, 2, "W", 2);
    for (let i = 0; i <= 15; i++) {
      const y = 27 + i * 4;
      seg(68, y, i % 5 ? 72 : 76, y, "K", i % 5 ? 1 : 2);
      seg(i % 5 ? 84 : 80, y, 87, y, "K", i % 5 ? 1 : 2);
    }
    for (const [x, y] of [[43, 20], [105, 20], [43, 114], [105, 114]]) {
      ell(x, y, 2.6, 2.6, ball(x - 1, y - 1, 3.5, 3.5, 0.2, 1.2), 1.5);
      seg(x - 1, y + 1, x + 1, y - 1, "K", 1);
    }
  }

  // U字の中心線
  const U = (() => {
    const p = [[55, 22]];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI - i / 24 * Math.PI;
      p.push([78 + Math.cos(a) * 23, 94 + Math.sin(a) * 19]);
    }
    p.push([101, 22]);
    return p;
  })();

  function clips() {
    for (const x of [55, 101]) {
      for (const y of [34, 88]) {
        rr(x - 11, y - 3, 23, 7, 2, cyl(x, 12, 0.15, 1), 2);
        dot(x - 8, y, "K"); dot(x + 8, y, "K");
      }
      ell(x, 21, 10, 3.5, "W", 2);
      ell(x, 21, 6, 1.5, "K", 0);
    }
  }

  function art(t) {
    const d = Math.round(20 * Math.sin(TAU * t / P));
    const L = 58 + d, R = 58 - d;
    bake("stand", stand);
    tube(U, 16, "W", 2);
    // 液柱
    tube(U, 11, (x, y) => {
      const top = x < 78 ? L : R;
      if (y < top) return null;
      const c = y < 94 ? (x < 78 ? 55 : 101) : null;
      if (c !== null) return x === c - 3 || x === c - 2 ? "W" : x > c + 1 ? 0 : 0.14;
      return 0.08;
    }, 0);
    for (const [x, h] of [[55, L], [101, R]]) {
      ell(x, h, 5.2, 2.4, "K", 0);
      ell(x, h - 0.5, 3.8, 1.1, 0.7, 0);
      // ガラスの艶
      seg(x - 4, 26, x - 4, h - 5, 0.7, 1);
    }
    path(bez([62, 100], [70, 110], [84, 109], 8), "W", 1.6);
    // 泡
    const by = 108 - ((t * 2) % 24);
    if (by > Math.max(L, 80)) ell(56, by, 1.6, 1.6, "W", 0);
    bake("clips", clips);
    // 液面を指す目印
    poly([[37, L - 4], [45, L], [37, L + 4]], "W", 2);
    poly([[119, R - 4], [111, R], [119, R + 4]], "W", 2);
    seg(66, L, 72, L, "K", 3);
    seg(83, R, 89, R, "K", 3);
    twinkle(t, P, 6, 96, 44, 6, 10);
    twinkle(t, P, 30, 50, 62, 6, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cartesian_barometer_u_mono;
},
function(){
const pottery_banding_wheel_mono = (() => {
  // 手で回して絵付けする重い鉄製の卓上ろくろ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const cyl = (cx, half, lo, hi) => x => {
    const u = clamp(((x - cx) / half + 1) / 2) * 2 - 1;
    return lo + (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.35));
  };
  const grad = (x0, y0, x1, y1, a, b) => (x, y) => {
    const dx = x1 - x0, dy = y1 - y0;
    return a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1));
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;
  const CX = 78, CY = 62, RX = 62, RY = 27;

  const metal = (x, y) => {
    const u = ((x - CX) / RX + 1) / 2;
    return 0.16 + 0.55 * Math.max(0, Math.cos((u - 0.28) * 4.2)) + 0.25 * Math.max(0, Math.cos((u - 0.82) * 11));
  };

  function stand() {
    // 鋳鉄の台座
    shape(24, 100, 132, 144, (x, y) => ((x - CX) / 50) ** 2 + ((y - 118) / 17) ** 2 <= 1 ||
      ((x - CX) / 50) ** 2 + ((y - 126) / 17) ** 2 <= 1 || (y >= 118 && y <= 126 && Math.abs(x - CX) <= 50),
    cyl(CX, 52, 0.04, 0.5), 2);
    ell(CX, 118, 50, 17, grad(30, 104, 126, 134, 0.62, 0.14), 1);
    path(bez([31, 116], [44, 100], [84, 101], 16), "W", 1.6);
    ell(CX, 116, 30, 9.5, 0.12, 1);
    // 支柱
    shape(58, 80, 98, 118, (x, y) => Math.abs(x - CX) <= 15 + Math.max(0, y - 104) * 0.5 + Math.max(0, 92 - y) * 0.4 &&
      y <= 115 + 4 * Math.sqrt(Math.max(0, 1 - ((x - CX) / 20) ** 2)), cyl(CX, 20, 0.04, 0.72), 2);
    path(bez([62, 99], [78, 106], [94, 99], 10), "K", 2.4);
    path(bez([63, 102], [78, 108], [93, 102], 10), "W", 1);
    for (const x of [46, 110]) ell(x, 126, 3.2, 2.2, ball(x - 1, 125, 4, 3, 0.2, 1.1), 1.5);
  }

  // 回転しても変わらない天板の地肌
  function disk() {
    shape(CX - RX - 1, CY, CX + RX + 1, CY + RY + 11, (x, y) => ((x - CX) / RX) ** 2 + ((y - CY - 10) / RY) ** 2 <= 1 ||
      (y >= CY && y <= CY + 10 && Math.abs(x - CX) <= RX), metal, 2);
    // 天板
    ell(CX, CY, RX, RY, (x, y) => {
      const dx = (x - CX) / RX, dy = (y - CY) / RY, r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      const shine = Math.pow(Math.abs(Math.cos(a + 0.65)), 6);
      for (const ring of [0.3, 0.53, 0.76]) {
        if (Math.abs(r - ring) < 0.02) return "K";
        if (Math.abs(r - ring - 0.045) < 0.018) return "W";
      }
      if (r > 0.91) return 0.45 + shine * 0.7;
      return 0.66 + shine * 0.5 - dx * 0.12;
    }, 2);
  }

  function art(t) {
    bake("stand", stand);
    bake("disk", disk);
    const rot = TAU * t / P;
    // 側面の刻み
    for (let i = 0; i < 36; i++) {
      const a = rot + i * TAU / 36, s = Math.sin(a);
      if (s < 0.12) continue;
      const x = CX + Math.cos(a) * RX, y = CY + s * RY;
      seg(x, y + 3, x, y + (i % 6 ? 6 : 9), "K", i % 6 ? 1.2 : 2.4);
    }
    // 回転が分かる目盛りと印
    const at = (a, r) => [CX + Math.cos(a) * RX * r, CY + Math.sin(a) * RY * r];
    for (let i = 0; i < 12; i++) {
      const a = rot + i * TAU / 12, p = at(a, 0.8), q = at(a, i % 3 ? 0.87 : 0.9);
      seg(p[0], p[1], q[0], q[1], "K", i % 3 ? 1.2 : 2.4);
    }
    const m = at(rot + 0.3, 0.645);
    ell(m[0], m[1], 6, 3.4, "K", 1);
    ell(m[0] - 1, m[1] - 1, 2, 1, "W", 0);
    for (const [off, r] of [[2.6, 0.42], [2.9, 0.42], [4.4, 0.65]]) {
      const p = at(rot + off, r);
      ell(p[0], p[1], 2.8, 1.7, "K", 0);
    }
    // 中心軸
    ell(CX, CY - 1, 9, 4.5, grad(70, 58, 86, 66, 1, 0.1), 2);
    ell(CX, CY - 4, 4.5, 2.4, "W", 1.5);
    // 回転の勢い線
    for (const [base, r] of [[3.5, 1.1], [0.35, 1.1]]) {
      const a0 = base + Math.sin(rot * 2) * 0.12;
      const p = [];
      for (let i = 0; i <= 10; i++) p.push(at(a0 + i * 0.055, r));
      path(p, "K", 2);
      path(p.slice(4).map(q => [q[0], q[1] - 6]), "K", 1.2);
    }
    twinkle(t, P, 8, 42, 50, 8, 11);
    twinkle(t, P, 32, 108, 76, 6, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pottery_banding_wheel_mono;
},
function(){
const toy_wooden_coffee_maker_mono = (() => {
  // 木の豆とカップが揃うままごと珈琲玩具　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const cyl = (cx, half, lo, hi) => x => {
    const u = clamp(((x - cx) / half + 1) / 2) * 2 - 1;
    return lo + (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.35));
  };
  const grad = (x0, y0, x1, y1, a, b) => (x, y) => {
    const dx = x1 - x0, dy = y1 - y0;
    return a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1));
  };
  const hatch = (gap, sx, sy, w) => (x, y) => ((((x * sx + y * sy) % gap) + gap) % gap < (w || 1) ? "K" : "W");

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  function wisp(x, y, h, t, P, ph, w) {
    const p = [];
    const u = ((t / P + ph) % 1 + 1) % 1;
    const top = y - h * Math.min(1, u * 1.6 + 0.12), bot = y - h * Math.max(0, u * 1.6 - 0.6);
    for (let v = bot; v >= top - 0.01; v -= 2) p.push([x + Math.sin((y - v) * 0.22 - t * TAU * 2 / P + ph * 7) * 3.2, v]);
    if (p.length > 2) tube(p, w || 2.4, "W", 1.5);
  }
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;

  const wood = (lo, hi) => (x, y) => {
    const v = y + Math.sin(x * 0.11) * 2.2 + Math.sin(x * 0.27 + y * 0.2);
    const l = grad(10, 10, 140, 140, hi, lo)(x, y);
    return ((v % 6) + 6) % 6 < 1 ? l * 0.45 : l;
  };

  function machine() {
    // 本体
    poly([[100, 32], [110, 26], [110, 118], [100, 126]], hatch(3, 1, 1, 2), 2);
    rr(22, 32, 79, 95, 4, grad(22, 32, 101, 126, 0.78, 0.36), 2);
    seg(26, 36, 96, 36, "W", 1.4);
    seg(26, 36, 26, 120, "W", 1.6);
    // くぼんだ抽出口
    rr(34, 72, 55, 52, 6, (x, y) => (y < 78 || x < 39 ? 0.08 : 0.3), 2);
    // 天板（白木）
    poly([[16, 22], [28, 13], [118, 13], [108, 22]], wood(0.8, 1.1), 2);
    poly([[108, 22], [118, 13], [118, 24], [108, 34]], 0.3, 2);
    rr(16, 22, 93, 13, 3, wood(0.45, 0.95), 2);
    // 飾りボタン
    for (const [x, l] of [[34, 0.1], [88, 0.6]]) {
      ell(x, 50, 6, 6, ball(x - 2, 48, 8, 8, l, l + 0.7), 2);
      dot(x - 2, 48, "W"); dot(x - 3, 48, "W"); dot(x - 2, 47, "W");
    }
    // 注ぎ口
    rr(49, 68, 25, 11, 2, cyl(61, 13, 0.2, 1.05), 2);
    rr(56, 80, 11, 7, 1, cyl(61, 6, 0.1, 0.9), 2);
    // 台
    poly([[13, 126], [23, 120], [116, 120], [110, 126]], wood(0.75, 1.05), 2);
    poly([[110, 126], [116, 120], [116, 132], [110, 140]], 0.22, 2);
    rr(13, 126, 98, 15, 3, wood(0.3, 0.85), 2);
    // 右の吊り棒
    seg(110, 46, 134, 46, "K", 7);
    seg(111, 45, 132, 45, 0.75, 2.4);
  }

  function cup() {
    path([[76, 100], [85, 100], [86, 108], [76, 113]], "K", 8);
    path([[76, 100], [84, 101], [84, 108], [76, 112]], 0.4, 3);
    poly([[45, 94], [78, 94], [75, 119], [70, 123], [53, 123], [48, 119]], (x, y) => (x > 50 && x < 54 ? "W" : cyl(61, 18, 0.05, 0.62)(x)), 2);
    ell(61.5, 94, 16.5, 4.5, "W", 2);
    ell(61.5, 95, 12, 2.4, 0.12, 0);
    ell(62, 110, 5, 5, "W", 1.5);
    ell(62, 110, 1.8, 3.6, "K", 0, 0.6);
  }

  function bean(x, y, a) {
    ell(x, y, 9, 6.5, ball(x - 3, y - 3, 12, 10, 0.02, 0.8), 2, a);
    const c = Math.cos(a), s = Math.sin(a);
    path([[x - c * 7, y - s * 7], [x - s * 1.6, y + c * 1.6], [x + s * 1.6, y - c * 1.6], [x + c * 7, y + s * 7]], "W", 1.3);
  }

  function art(t) {
    bake("machine", machine);
    bake("cup", cup);
    // カチリと回るつまみ
    const step = Math.floor(t / 8), sub = t % 8;
    const a = -Math.PI / 2 + (step + (sub < 3 ? sub / 3 : 1)) * TAU / 6;
    ell(61, 53, 15, 15, wood(0.55, 1.1), 2);
    ell(61, 53, 10, 10, ball(58, 50, 13, 13, 0.45, 1.15), 1.5);
    seg(61, 53, 61 + Math.cos(a) * 12, 53 + Math.sin(a) * 12, "K", 5);
    seg(61 + Math.cos(a) * 3, 53 + Math.sin(a) * 3, 61 + Math.cos(a) * 9, 53 + Math.sin(a) * 9, "W", 1.6);
    if (sub >= 2 && sub < 5) for (const b of [-2.55, -0.6]) seg(61 + Math.cos(b) * 19, 53 + Math.sin(b) * 17, 61 + Math.cos(b) * 24, 53 + Math.sin(b) * 21, "K", 2);
    // しずく
    const d = t % 16;
    if (d < 9) {
      const y = 88 + d * d * 0.09;
      ell(61, y, 2, 2.6, "W", 1.5);
    }
    // 揺れる水滴マーク
    const sw = Math.sin(TAU * t / 24) * 0.3;
    const px = 125, py = 48, qx = px + Math.sin(sw) * 22, qy = py + Math.cos(sw) * 22;
    seg(px, py, qx, qy, "K", 2);
    const R = 13;
    shape(qx - R - 2, qy - 4, qx + R + 2, qy + 36, (x, y) => {
      const dx = x - qx, dy = y - qy;
      const u = dx * Math.cos(sw) - dy * Math.sin(sw), v = dx * Math.sin(sw) + dy * Math.cos(sw);
      if (v < 0) return false;
      if (v < 18) return Math.abs(u) <= v * 0.66 + 0.6;
      return u * u + (v - 18) ** 2 <= R * R;
    }, ball(qx - 3, qy + 16, 17, 22, 0.25, 1.1), 2);
    ell(qx - 4 + Math.sin(sw) * 16, qy + 17, 2.4, 4, "W", 0, 0.4);
    ell(px, py, 3, 3, "W", 2);
    bean(123, 133, -0.4);
    bean(135, 122, 1.1);
    bean(119, 118, 0.3);
    wisp(56, 93, 6, t, P / 2, 0, 1.6);
    wisp(68, 93, 6, t, P / 2, 0.5, 1.6);
    twinkle(t, P, 16, 88, 48, 6, 10);
    twinkle(t, P, 36, 34, 48, 5, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_wooden_coffee_maker_mono;
},
function(){
const nordic_walking_poles_mono = (() => {
  // 軽快に地面を突く二本のトレッキング杖　1bit 12fps 24コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 24;

  // hand = 握り位置, tip = 先端
  function pole(hx, hy, tx, ty, far, sway) {
    const L = Math.hypot(tx - hx, ty - hy), ux = (tx - hx) / L, uy = (ty - hy) / L;
    const at = (d, s) => [hx + ux * d - uy * (s || 0), hy + uy * d + ux * (s || 0)];
    const side = (x, y) => (x - hx) * -uy + (y - hy) * ux;
    const along = (x, y) => (x - hx) * ux + (y - hy) * uy;
    // 銀と青の軽量シャフト
    tube([at(22), at(L - 8)], far ? 4.6 : 5.4, (x, y) => {
      const s = side(x, y), d = along(x, y);
      if (s > 0.6) return "W";
      const blue = (d > 34 && d < 58) || (d > 84 && d < 90);
      if (blue) return far ? 0.18 : 0.3;
      return s < -1.2 ? 0.45 : far ? 0.75 : 0.92;
    }, 2);
    for (const d of [34, 58, 84]) tube([at(d), at(d + 1)], 7.6, "W", 1.5);
    // バスケットと黒い先ゴム
    tube([at(L - 14, -8), at(L - 14, 8)], 3.4, "W", 2);
    tube([at(L - 9), at(L - 3)], 7, 0.45, 2);
    tube([at(L - 3), at(L)], 8.5, (x, y) => (side(x, y) > 2 ? "W" : "K"), 1);
    // グリップ
    tube([at(-1), at(23)], 10.5, (x, y) => {
      const s = side(x, y), d = along(x, y);
      if (s > 2.2 && s < 4) return "W";
      return d > 8 && (d | 0) % 4 === 0 ? 0.55 : 0.08;
    }, 2);
    tube([at(-3), at(0)], 12, ball(hx - 3, hy - 5, 10, 9, 0.35, 1.2), 2);
    // 手首ストラップ
    const a = at(3, -3), b = [hx - 24 + sway, hy + 12], c = at(20, -4);
    const strap = bez(a, [hx - 22 + sway, hy - 6], b, 10).concat(bez(b, [hx - 22 + sway, hy + 30], c, 10));
    path(strap, "K", 6.6);
    path(strap, far ? 0.45 : 0.72, 3);
    for (let i = 2; i < strap.length - 1; i += 3) dot(strap[i][0], strap[i][1], "K");
  }

  function art(t) {
    const ph = TAU * t / P;
    // 地面
    for (let i = 0; i < 9; i++) {
      const x = ((i * 14 - t * 7 / 12) % 126 + 126) % 126 + 12;
      seg(x, 142, x + 7, 142, "K", 1.6);
    }
    seg(16, 136, 140, 136, "K", 1.6);
    [[111, ph + Math.PI, true], [60, ph, false]].forEach(([cx, p, far]) => {
      // 接地中は後ろへ蹴り、戻りは持ち上げて前へ
      const swing = Math.cos(p), up = Math.max(0, -Math.sin(p));
      const tx = cx - 4 + swing * 14, ty = (far ? 131 : 137) - up * 13;
      const hx = cx + 6 + swing * 6, hy = (far ? 18 : 22) + Math.abs(Math.sin(p)) * -3;
      pole(hx, hy, tx, ty, far, Math.sin(p - 0.9) * 3);
      if (Math.sin(p) > 0 && swing > 0.55) {
        for (const [dx, dy] of [[9, -5], [12, -1], [-10, -4]]) seg(tx + dx * 0.7, ty + dy * 0.7, tx + dx * 1.15, ty + dy * 1.15, "K", 1.8);
      }
    });
    twinkle(t, P, 2, 77, 24, 6, 9);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nordic_walking_poles_mono;
},
function(){
const corduroy_baker_pants_mono = (() => {
  // 大きな四角ポケットの茶色コーデュロイ褲　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;
  const OUTLINE = [[44, 20], [112, 20], [119, 46], [128, 92], [134, 139], [91, 142], [83, 92], [78, 70], [73, 92], [65, 142], [22, 139], [28, 92], [37, 46]];

  const cloth = [];
  function body() {
    poly(OUTLINE, "W", 3);
    for (let i = 0; i < N; i++) if (g[i] === 2) cloth.push(i);
  }

  // 畝のある生地。sheen は光沢の高さ
  function cord(x, y, sheen, lift) {
    const leg = x < 78 ? -1 : 1;
    const lean = Math.round(leg * Math.max(0, y - 46) * -0.13);
    const u = ((x + lean) % 6 + 6) % 6;
    if (u === 0) return "K";
    const gl = Math.max(0, 1 - Math.abs(y + (x - 78) * 0.25 - sheen) / 17);
    const edge = x < 78 ? (x - 26) / 52 : (x - 78) / 54;
    const base = (u === 2 ? 0.66 : u === 1 || u === 3 ? 0.4 : 0.16) + lift - Math.max(0, edge - 0.6) * 0.7;
    return base + gl * gl * 0.55;
  }

  function pocket(x, y, tilt, sheen) {
    const q = [[x, y], [x + 29, y + tilt], [x + 29 + tilt, y + 34 + tilt], [x + 15 + tilt, y + 38 + tilt], [x + tilt, y + 34]];
    poly(q.map(p => [p[0] + 2, p[1] + 3]), 0.05, 0);
    poly(q, (px, py) => cord(px, py, sheen, 0.14), 2);
    poly([[x, y], [x + 29, y + tilt], [x + 29, y + tilt + 9], [x + 15, y + 13], [x, y + 9]], (px, py) => cord(px, py, sheen, 0.24), 2);
    // ステッチ
    const inner = [[x + 3, y + 12], [x + 3 + tilt, y + 31], [x + 15 + tilt, y + 35], [x + 26 + tilt, y + 31 + tilt], [x + 26, y + 12 + tilt]];
    for (let i = 0; i < inner.length - 1; i++) {
      const [a, b] = [inner[i], inner[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
      for (let k = 0; k < n; k++) if (k % 4 < 2) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, "W");
    }
    ell(x + 15, y + 7 + tilt / 2, 2.8, 2.8, "W", 1.5);
  }

  function art(t) {
    const sheen = 82 - 62 * Math.cos(TAU * t / P);
    bake("body", body);
    for (const i of cloth) {
      const x = i % S, y = (i / S) | 0;
      g[i] = ink(cord(x, y, sheen, 0.09), x, y);
    }
    // 縫い目
    path(bez([78, 34], [79, 52], [78, 70], 8), "K", 2);
    path(bez([70, 34], [70, 56], [78, 63], 10), "K", 1.4);
    path(bez([47, 33], [50, 46], [38, 52], 10), "K", 2.4);
    path(bez([109, 33], [106, 46], [118, 52], 10), "K", 2.4);
    pocket(37, 68, 0, sheen);
    pocket(90, 68, 0, sheen);
    // 腰ベルト
    poly([[43, 16], [113, 16], [115, 33], [41, 33]], (x, y) => (y < 19 || y > 30 ? "K" : cord(x * 1, y, sheen, 0.2)), 2);
    for (const x of [52, 98]) rr(x, 14, 6, 22, 1, (px, py) => (px === x + 1 ? "W" : 0.4), 2);
    ell(78, 25, 5, 5, ball(76, 23, 7, 7, 0.3, 1.3), 2);
    dot(77, 25, "K"); dot(79, 25, "K");
    // 裾の折り返し
    poly([[22, 130], [66, 133], [65, 142], [22, 139]], (x, y) => cord(x, y, sheen, 0.22), 2);
    poly([[90, 133], [134, 130], [134, 139], [91, 142]], (x, y) => cord(x, y, sheen, 0.22), 2);
    twinkle(t, P, 6, 108, 24, 6, 11);
    twinkle(t, P, 28, 46, 74, 6, 11);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return corduroy_baker_pants_mono;
},
function(){
const pomegranate_ruby_juice_mono = (() => {
  // 真っ赤な実が煌めく搾りたてザクロ杯　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;
  const CX = 66;
  const half = y => 37 - (y - 36) * 0.075;

  function glassBack() {
    shape(26, 36, 106, 138, (x, y) => (y >= 36 && y <= 130 && Math.abs(x - CX) <= half(y)) ||
      ((x - CX) / half(130)) ** 2 + ((y - 130) / 8) ** 2 <= 1, (x, y) => (x < CX - half(y) + 5 ? 0.82 : "W"), 3);
    ell(CX, 36, 37, 8, 0.93, 2);
  }

  function fruit() {
    ell(120, 112, 24, 23, ball(114, 104, 30, 30, 0.02, 0.82), 2);
    poly([[128, 91], [130, 80], [134, 87], [139, 81], [139, 92], [136, 96]], 0.55, 2);
    // 切り口
    ell(116, 120, 22, 20, 0.95, 2, -0.3);
    ell(116, 120, 18, 16, 0.86, 1.5, -0.3);
    const seeds = [[108, 111], [117, 109], [125, 112], [104, 119], [113, 118], [122, 120], [130, 120], [108, 127], [117, 128], [126, 128]];
    for (const [x, y] of seeds) {
      ell(x, y, 3.6, 4.1, ball(x - 1, y - 1.5, 5, 5, 0, 0.45), 1, 0.3);
      dot(x - 1, y - 2, "W"); dot(x, y - 2, "W"); dot(x - 1, y - 1, "W");
    }
    path(bez([99, 122], [106, 115], [113, 123], 8).concat(bez([113, 123], [124, 116], [133, 114], 8)), "K", 1.2);
  }

  function aril(x, y, r) {
    ell(x, y, r, r + 1, ball(x - 2, y - 2, r + 3, r + 3, 0.12, 1.05), 1.5);
    dot(x - 2, y - 2, "W"); dot(x - 1, y - 2, "W"); dot(x - 2, y - 1, "W");
  }

  function art(t) {
    const ph = TAU * t / P;
    bake("back", glassBack);
    const surf = x => 57 + Math.sin(x * 0.1 + ph * 2) * 2.6 + (x - CX) * 0.05 * Math.sin(ph);
    // ルビー色の果汁
    shape(30, 46, 102, 132, (x, y) => y >= surf(x) && ((y <= 126 && Math.abs(x - CX) <= half(y) - 4) || ((x - CX) / (half(126) - 4)) ** 2 + ((y - 126) / 8) ** 2 <= 1),
      (x, y) => {
        const u = (x - CX) / half(y);
        if (y < surf(x) + 2) return "W";
        if (u > -0.74 && u < -0.6) return 0.55;
        return 0.06 + Math.max(0, 1 - Math.hypot(u + 0.25, (y - 82) / 44)) * 0.3 + Math.max(0, u - 0.62) * 0.7;
      }, 2);
    // 液面
    const top = [];
    for (let x = 34; x <= 98; x += 4) top.push([x, surf(x) - 3]);
    path(top, "K", 2);
    // ストロー
    const sx = Math.round(Math.sin(ph) * 2);
    const stripe = (x, y) => (((x + y * 2) % 14 + 14) % 14 < 6 ? 0.1 : "W");
    tube([[96 + sx, 14], [116 + sx, 13]], 8, stripe, 2);
    tube([[70 - sx, 112], [96 + sx, 14]], 8, (x, y) => (y > surf(x) ? ((y % 12) < 5 ? 0.35 : 0.78) : stripe(x, y)), 2);
    // 沈む赤い粒
    for (const [x, y, r] of [[48, 122, 5], [60, 125, 6], [73, 123, 5], [85, 120, 4], [54, 113, 4], [67, 115, 4], [79, 111, 3.4]]) aril(x, y, r);
    // 立ちのぼる粒
    for (const [x, off, sp] of [[46, 0, 1], [88, 20, 1], [57, 34, 1]]) {
      const u = ((t + off) % 48) / 48;
      const y = 106 - u * 40 * sp;
      ell(x + Math.sin(u * TAU * 2) * 2, y, 2, 2, "W", 1);
    }
    // グラスの艶と厚み
    path([[36, 44], [39, 118]], "W", 3.2);
    path([[43, 48], [44, 68]], "W", 1.4);
    path(bez([95, 100], [94, 122], [82, 130], 8), "W", 1.6);
    path(bez([29, 36], [CX, 52], [103, 36], 24), "K", 2);
    path(bez([31, 37], [CX, 48], [101, 37], 24), "W", 1);
    path(bez([39, 131], [CX, 141], [93, 131], 14), "K", 1.6);
    bake("fruit", fruit);
    twinkle(t, P, 4, 40, 62, 8, 12);
    twinkle(t, P, 22, 62, 122, 6, 10);
    twinkle(t, P, 34, 108, 100, 6, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pomegranate_ruby_juice_mono;
}
]);
