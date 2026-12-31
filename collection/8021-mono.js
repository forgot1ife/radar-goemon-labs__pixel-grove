window.pixelBatch("8021-mono",[
function(){
const ui_camp_tent_rest_mono = (() => {
  // 焚き火と三角テントの野営回復UI　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, t, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      return ink(t, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  function badge() {
    // 二重の金縁
    ell(78, 78, 66, 66, G(0.85, -0.2), 3);
    ell(78, 78, 60, 60, "K", 0);
    ell(78, 78, 58, 58, (x, y) => clamp(0.25 + ((x - 40) + (y - 40)) / 130), 0);
    ell(78, 78, 54, 54, "K", 0);
    for (let i = 0; i < 16; i++) {
      const t = i * Math.PI / 8;
      ell(78 + Math.cos(t) * 62.5, 78 + Math.sin(t) * 62.5, 2, 2, "W", 1);
    }
    // 夜空と地面
    ell(78, 78, 52, 52, (x, y) => (y > 104 ? clamp(0.45 + (y - 104) / 50) : clamp(1.02 - Math.max(0, y - 50) / 110)), 0);
    area(26, 100, 130, 130, (x, y) => (Math.hypot(x - 78, y - 78) <= 52 && Math.abs(y - 105 - Math.sin(x * 0.09) * 2) < 1.2 ? 2 : 0), 0);
    for (let i = 0; i < 22; i++) {
      const x = 36 + (i * 37) % 86, y = 34 + (i * 23) % 50;
      if (Math.hypot(x - 78, y - 78) < 49) dot(x, y, 2);
    }
    // 三日月
    ell(45, 57, 7, 7, "W", 0);
    ell(49, 55, 6, 6, "K", 0);
    // テント
    poly([[62, 58], [85, 112], [30, 112]], (x, y) => clamp((y - 80) / 200), 3);
    poly([[62, 58], [85, 112], [96, 104]], 0.55, 2);
    poly([[62, 74], [73, 112], [51, 112]], "K", 0);
    poly([[62, 74], [62, 112], [51, 112]], 0.62, 1);
    path([[62, 58], [62, 74]], "K", 1);
    seg(62, 58, 62, 49, "W", 2);
    poly([[63, 48], [74, 52], [63, 56]], "W", 1);
    for (const [x0, x1] of [[34, 27], [82, 92]]) seg(x0, 106, x1, 115, "W", 1);
    // 薪
    cap(84, 118, 116, 126, 4, 4, G(0.7, -0.1), 2);
    cap(116, 118, 84, 126, 4, 4, G(0.6, -0.2), 2);
    for (let x = 80; x <= 122; x += 10) ell(x, 130, 4, 2, 0.4, 2);
  }
  function flame(cx, base, w, h, a, ph, tone, line) {
    const l = [], r = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const half = w * Math.sin(Math.min(1, t * 0.82 + 0.18) * Math.PI) * (1 - t * 0.25);
      const lean = Math.sin(a * 4 + ph + t * 4.5) * t * 5;
      l.push([cx - half + lean, base - h * t]);
      r.push([cx + half + lean, base - h * t]);
    }
    poly(l.concat(r.reverse()), tone, line);
  }
  function scene(f, a) {
    bake("badge", badge);
    const h = Math.sin(a * 6) * 3;
    flame(92, 120, 8, 25 + Math.sin(a * 4 + 2) * 5, a, 2, 0.15, 3);
    flame(108, 120, 8, 22 + Math.sin(a * 6 + 4) * 4, a, 4, 0.3, 3);
    flame(100, 122, 13, 38 + h, a, 0, "W", 3);
    flame(100, 122, 8, 25 + h, a, 1.2, 0.45, 0);
    flame(100, 122, 4, 13, a, 2.4, "W", 0);
    // 火の粉
    for (let i = 0; i < 5; i++) {
      const s = (f + i * 10) % 24;
      const x = 100 + Math.sin(s * 0.4 + i * 2) * 8 + (i - 2) * 3, y = 92 - s * 1.2;
      dot(x, y, 2);
      if (s < 12) { dot(x + 1, y, 2); dot(x, y - 1, 2); }
    }
    // 浮かぶ回復の十字
    const lift = Math.round(Math.sin(a * 2) * 4), cy = 49 + lift, cx = 100;
    const cross = [[cx - 5, cy - 16], [cx + 5, cy - 16], [cx + 5, cy - 6], [cx + 15, cy - 6], [cx + 15, cy + 4], [cx + 5, cy + 4], [cx + 5, cy + 14], [cx - 5, cy + 14], [cx - 5, cy + 4], [cx - 15, cy + 4], [cx - 15, cy - 6], [cx - 5, cy - 6]];
    path(cross.concat([cross[0]]), "K", 7);
    path(cross.concat([cross[0]]), "W", 3);
    poly(cross, (x, y) => ((x - cx) + (y - cy) < -6 ? "W" : ink(0.22, x, y) === 1 ? "K" : "W"), 0);
    for (let i = 0; i < 3; i++) {
      const s = (f + i * 16) % 48;
      const x = 76 + i * 22 + (i === 1 ? 12 : 0), y = 74 - s * 0.8;
      if (s < 30) { seg(x - 3, y, x + 3, y, "W", 2); seg(x, y - 3, x, y + 3, "W", 2); }
    }
    twinkle(f, 8, 58, 44, 5);
    twinkle(f, 26, 124, 76, 4);
    twinkle(f, 40, 40, 88, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_camp_tent_rest_mono;
},
function(){
const aerial_freight_gondola_mono = (() => {
  // 山へ丸太を運ぶ黄色い貨物索道かご　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, t, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      return ink(t, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  const cableY = x => 34 - (x - 78) * 0.13;
  function log(x0, x1, y) {
    rr(x0, y - 9, x1 - x0, 19, 3, (x, py) => clamp(0.18 + (py - y) / 16 + (hash(x >> 2, py) > 0.78 ? 0.45 : 0)), 2);
    ell(x0, y, 6, 9, "W", 2);
    ell(x0, y, 4, 6, "K", 0);
    ell(x0, y, 3, 5, "W", 0);
    ell(x0, y, 1, 2, "K", 0);
  }
  function load() {
    // 丸太と木箱
    log(34, 92, 89);
    log(42, 98, 107);
    log(30, 80, 108);
    rr(96, 82, 32, 34, 1, G(0.45, -0.1), 2);
    rr(100, 86, 24, 26, 0, 0.25, 1);
    seg(100, 86, 123, 111, "K", 4);
    seg(100, 86, 123, 111, "W", 1);
    for (const [x, y] of [[98, 84], [125, 84], [98, 113], [125, 113]]) dot(x, y, 1);
    // かごの鉄枠
    for (const x of [25, 129]) {
      seg(78 + (x < 78 ? -8 : 8), 66, x, 90, "K", 7);
      seg(78 + (x < 78 ? -8 : 8), 66, x, 90, "W", 3);
      rr(x - 4, 88, 9, 40, 2, G(0.45, -0.3), 2);
    }
    // 床と注意縞の板
    rr(19, 116, 119, 22, 3, "W", 3);
    area(23, 122, 133, 132, (x, y) => ((x + y) % 16 < 8 ? 1 : 2), 0);
    seg(21, 120, 135, 120, "K", 2);
    seg(21, 134, 135, 134, "K", 2);
    seg(21, 135, 135, 135, 0.4, 2);
    for (let x = 27; x < 134; x += 17) { ell(x, 118, 1, 1, "K", 0); }
    for (const x of [37, 119]) rr(x - 7, 139, 15, 6, 2, 0.8, 2);
  }
  function wheel(cx, rot) {
    const cy = cableY(cx) - 9;
    ell(cx, cy, 13, 13, G(0.85, 0.25), 2);
    ell(cx, cy, 8, 8, "W", 1);
    for (let i = 0; i < 4; i++) {
      const t = rot + i * Math.PI / 2;
      seg(cx, cy, cx + Math.cos(t) * 8, cy + Math.sin(t) * 8, "K", 2);
    }
    ell(cx, cy, 3, 3, "K", 0);
    dot(cx - 1, cy - 1, 2);
  }
  function scene(f, a) {
    const sw = Math.sin(a) * 3.5;
    const shear = y => Math.round(sw * (y - 30) / 100);
    // 鋼索
    seg(13, cableY(13), 143, cableY(143), "K", 6);
    for (let x = 14; x < 143; x++) if ((x - f + 96) % 8 < 4) dot(x, cableY(x) - 1, 2);
    const rot = f / 48 * Math.PI * 8;
    wheel(56, rot);
    wheel(100, rot);
    // 滑車をつなぐ梁と吊り腕
    cap(56, cableY(56) - 9, 100, cableY(100) - 9, 3, 3, G(0.8, 0), 2);
    const bx = 78 + shear(66);
    seg(78, 20, bx, 64, "K", 11);
    seg(78, 22, bx, 62, "W", 5);
    seg(79, 23, bx + 1, 61, 0.45, 2);
    ell(78, 21, 5, 5, "W", 2);
    ell(78, 21, 2, 2, "K", 0);
    rr(bx - 11, 61, 23, 11, 4, G(0.8, -0.1), 2);
    bake("load", load, 0, 0, shear);
    twinkle(f, 6, 44, 28, 4);
    twinkle(f, 20, 27 + shear(94), 94, 5);
    twinkle(f, 34, 110 + shear(86), 86, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aerial_freight_gondola_mono;
},
function(){
const wooden_rail_water_tower_mono = (() => {
  // 木の櫓に乗る樽型の鉄道給水タンク塔　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function rr(x0, y0, w, h, r, t, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const ex = x - clamp(x, x0 + r, x1 - r), ey = y - clamp(y, y0 + r, y1 - r);
      if (ex * ex + ey * ey > r * r + r * 0.6) return 0;
      return ink(t, x, y, clamp(1 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55)));
    }, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, t, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      return ink(t, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  // 左寄りにハイライトがある円柱の陰影
  const cyl = (cx, r, dark, light) => x => dark + (light - dark) * Math.max(0, Math.cos((clamp((x - cx) / r, -1, 1) + 0.4) * 1.25));
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  const wood = (x, y) => clamp(0.3 + (hash(x, y >> 3) > 0.75 ? 0.4 : 0));
  function beam(x0, y0, x1, y1, w) {
    cap(x0, y0, x1, y1, w, w, G(0.75, 0.05), 2);
    path([[x0 - 1, y0 + 2], [x1 - 1, y1 - 2]], "W", 1);
  }
  function tower() {
    // 地面と敷石
    ell(70, 139, 52, 5, 0.5, 2);
    for (const x of [28, 56, 84, 110]) rr(x - 9, 133, 19, 8, 3, G(0.6, -0.1), 2);
    // 奥の脚と筋交い
    beam(46, 82, 40, 130, 3);
    beam(90, 82, 96, 130, 3);
    for (const [p, q] of [[[30, 98], [102, 128]], [[106, 98], [34, 128]]]) {
      seg(p[0], p[1], q[0], q[1], "K", 6);
      seg(p[0], p[1], q[0], q[1], 0.25, 2);
    }
    beam(24, 114, 112, 114, 3);
    beam(36, 82, 22, 135, 5);
    beam(100, 82, 114, 135, 5);
    for (const [x, y] of [[29, 114], [107, 114]]) ell(x, y, 2, 2, "W", 1);
    // 床板
    rr(20, 80, 97, 10, 2, wood, 2);
    seg(22, 82, 114, 82, "W", 1);
    for (let x = 30; x < 112; x += 12) seg(x, 83, x, 88, "K", 1);
    // 木樽タンク
    poly([[30, 36], [106, 36], [109, 58], [106, 79], [30, 79], [27, 58]], (x, y) => {
      let d = cyl(68, 40, 0.82, 0.08)(x) + (hash(x, y >> 2) > 0.86 ? 0.22 : 0);
      const u = (x - 68) / 40;
      const seam = Math.round(Math.asin(clamp(u, -1, 1)) * 40) % 9;
      return seam === 0 ? "K" : clamp(d);
    }, 3);
    for (const y of [45, 68]) {
      path(bez([28, y], [48, y + 5], [88, y + 5], [108, y], 24), "K", 6);
      path(bez([29, y - 1], [48, y + 4], [88, y + 4], [107, y - 1], 24), "W", 1);
      for (let x = 40; x < 100; x += 18) dot(x, y + 4, 2);
    }
    // 円錐屋根
    const roof = [[68, 17]].concat(bez([116, 39], [96, 48], [40, 48], [20, 39], 20));
    poly(roof, (x, y) => {
      const t = (x - 68) / (y - 15);
      const row = (y - 14) % 7;
      if (row === 0 || ((Math.round(t * 9 + 40) % 3 === 0) && row < 3)) return "K";
      return clamp(0.12 + (t + 0.6) * 0.34);
    }, 3);
    path([[66, 20], [38, 35]], "W", 2);
    seg(68, 17, 68, 13, "K", 4);
    ell(68, 13, 3, 3, "W", 2);
  }
  function pipe() {
    const p = [[106, 66], [124, 66], [130, 70], [132, 80], [132, 92]];
    path(p, "K", 13);
    path(p, 0.45, 7);
    path([[108, 64], [124, 64], [129, 69], [130, 80], [130, 90]], "W", 2);
    rr(125, 90, 15, 7, 2, G(0.8, 0), 2);
    rr(104, 60, 7, 14, 2, G(0.8, 0), 2);
    seg(121, 58, 121, 52, "K", 3);
    ell(121, 52, 7, 3, G(0.6, -0.2), 2);
  }
  function drop(x, y, s) {
    poly([[x, y - s * 2.2], [x + s, y], [x - s, y]], "W", 2);
    ell(x, y + 1, s, s, "W", 2);
    poly([[x, y - s * 2 + 1], [x + s - 0.5, y], [x - s + 0.5, y]], "W", 0);
    dot(x + 1, y + 1, 1);
    dot(x + 1, y + 2, 1);
  }
  function scene(f, a) {
    bake("tower", tower);
    bake("pipe", pipe);
    const s = f % 24;
    // 水たまりと波紋
    ell(131, 137, 12, 5, (x, y) => (y > 137 ? 0.55 : 0.15), 2);
    if (s < 7) drop(132, 99 + s * 0.35, 1.5 + s * 0.4);
    else if (s < 17) {
      const t = s - 7;
      drop(132, 102 + t * t * 0.34, 4);
    } else {
      const t = s - 17;
      const rx = 3 + t * 1.6;
      const p = [];
      for (let i = 0; i <= 20; i++) p.push([132 + Math.cos(i / 20 * Math.PI * 2) * rx, 137 + Math.sin(i / 20 * Math.PI * 2) * rx * 0.34]);
      path(p, "W", 1);
      if (t < 5) for (const d of [-1, 1]) ell(132 + d * (4 + t * 2), 131 - Math.sin(t / 5 * Math.PI) * 5, 1, 1, "W", 2);
    }
    if (s >= 9 && s < 18) spark(137, 102 + (s - 7) * (s - 7) * 0.34 - 6, 2);
    twinkle(f, 4, 52, 28, 5);
    twinkle(f, 22, 46, 56, 4);
    twinkle(f, 38, 68, 13, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_rail_water_tower_mono;
},
function(){
const alchemist_censer_flail_mono = (() => {
  // 香炉の鎖玉が紫煙を纏う錬金鎖武器　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, t, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      return ink(t, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  function handle() {
    // 革巻きの柄
    cap(30, 122, 56, 56, 8, 7, G(0.9, 0.25), 3);
    for (let i = 0; i < 8; i++) {
      const x = 33 + i * 2.75, y = 114 - i * 7;
      seg(x - 7, y - 4, x + 7, y + 1, "K", 3);
      seg(x - 6, y - 6, x + 6, y - 1, "W", 1);
    }
    // 真鍮の口金
    for (const [x, y] of [[32, 117], [55, 58]]) cap(x - 9, y - 4, x + 9, y + 4, 4, 4, G(0.6, -0.25), 2);
    ell(59, 49, 7, 7, G(0.75, -0.2), 2);
    ell(61, 44, 4, 4, "W", 2);
    ell(61, 44, 1, 1, "K", 0);
    // 紫水晶の柄頭
    const g0 = [[28, 119], [40, 124], [40, 135], [30, 143], [18, 138], [16, 127]];
    poly(g0, 0.7, 3);
    poly([g0[0], g0[1], [30, 130]], 0.35, 1);
    poly([g0[0], [30, 130], g0[5]], "W", 1);
    poly([g0[5], [30, 130], g0[4]], 0.5, 1);
    poly([g0[1], g0[2], [30, 130]], 0.9, 1);
    seg(20, 128, 26, 123, "W", 2);
  }
  function censer(cx, cy, tilt, f) {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    // 吊り環と蓋の宝珠
    const top = P(0, -28);
    ell(top[0], top[1], 4, 4, "W", 2);
    ell(top[0], top[1], 1, 1, "K", 0);
    // 台座
    poly([P(-9, 21), P(9, 21), P(15, 32), P(-15, 32)], G(0.8, -0.1), 3);
    ell(cx, cy, 27, 25, G(0.85, -0.25), 3);
    // 蓋のふくらみ
    poly([P(-20, -16), P(-10, -23), P(0, -25), P(10, -23), P(20, -16)], G(0.7, -0.2), 2);
    // 透かし穴
    for (const [u, v, rx, ry] of [[-17, -9, 3, 5], [-6, -12, 4, 6], [7, -12, 4, 6], [18, -9, 3, 5], [-13, 12, 4, 5], [0, 14, 4, 6], [13, 12, 4, 5]]) {
      const p = P(u, v);
      ell(p[0], p[1], rx, ry, "K", 0, tilt);
      const q = P(u, v + 1);
      const glow = Math.sin(f * Math.PI / 12 + u);
      if (glow > 0) ell(q[0], q[1], rx - 2, ry - 3, (x, y) => ((x + y) % 2 ? "W" : "K"), 0, tilt);
      dot(p[0] + rx - 1, p[1] + ry - 1, 2);
    }
    // 胴の帯
    const band = [];
    for (let i = 0; i <= 14; i++) {
      const u = -26 + i * 52 / 14;
      band.push(P(u, 1 + Math.sqrt(Math.max(0, 1 - u * u / 729)) * 3));
    }
    path(band, "K", 7);
    path(band, "W", 3);
    for (let i = 1; i < 14; i += 2) dot(band[i][0], band[i][1], 1);
    path([P(-20, -6), P(-17, -15), P(-9, -20)], "W", 2);
  }
  function scene(f, a) {
    const th = Math.sin(a) * 0.3;
    const AX = 66, AY = 44;
    // 弧を描いて揺れる香炉
    const lx = 36, ly = 46;
    const cx = AX + lx * Math.cos(th) - ly * Math.sin(th) + 6;
    const cy = AY + lx * Math.sin(th) + ly * Math.cos(th);
    const ring = [cx - Math.sin(-th) * 0 + Math.sin(th) * 28, cy - Math.cos(th) * 28];
    // 紫煙（網点の煙玉）
    const puffs = [];
    for (let i = 0; i < 8; i++) {
      const s = (f + i * 6) % 48, t = s / 48;
      puffs.push({ t, x: cx + 4 + Math.sin(t * 7 + i * 1.3) * 8 + t * 6, y: cy - 24 - t * (cy - 36), r: 3 + Math.sin(t * Math.PI) * 6 });
    }
    puffs.sort((p, q) => q.t - p.t);
    for (const p of puffs) {
      ell(p.x, p.y, p.r, p.r * 0.85, (x, y, l) => clamp(0.72 - l * 0.75), 2);
      if (p.r > 5) path([[p.x - p.r * 0.5, p.y], [p.x - p.r * 0.2, p.y - p.r * 0.5], [p.x + p.r * 0.3, p.y - p.r * 0.4]], "W", 1);
    }
    // 鎖
    const mid = [(AX + ring[0]) / 2 - Math.sin(a) * 3, (AY + ring[1]) / 2 + 6];
    const links = bez([AX - 4, AY], [mid[0], mid[1] - 14], [ring[0] - 2, mid[1] - 6], ring, 7);
    links.forEach((p, i) => {
      const q = links[Math.min(links.length - 1, i + 1)], o = links[Math.max(0, i - 1)];
      const t = Math.atan2(q[1] - o[1], q[0] - o[0]);
      const wide = i % 2 === 0;
      ell(p[0], p[1], 5, wide ? 4 : 2, "W", 2, t);
      if (wide) ell(p[0], p[1], 2, 1, "K", 0, t);
    });
    bake("handle", handle);
    censer(cx, cy, th * 0.7, f);
    twinkle(f, 6, 23, 125, 5);
    twinkle(f, 22, cx - 14, cy - 8, 6);
    twinkle(f, 38, 56, 46, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return alchemist_censer_flail_mono;
},
function(){
const bluebell_woodland_arch_mono = (() => {
  // 青紫の釣鐘花が連なり垂れる森の青花　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const M = new Uint8Array(N), IX = new Int32Array(N), VL = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点密度(0..1) / それらを返す関数
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < t ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける。line が "in" なら描画済みの内側だけ
  function area(x0, y0, x1, y1, fn, line = 2) {
    const clip = line === "in", lw = clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        IX[n] = i; VL[n++] = c; M[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = IX[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !M[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IX[k]] = VL[k]; M[IX[k]] = 0; }
  }
  function poly(p, t, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1;
    const xs = [];
    area(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const e of xs) if (x < e) hit = !hit;
      return hit ? ink(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55))) : 0;
    }, line);
  }
  function ell(cx, cy, rx, ry, t, line, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function seg(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = w > 1 ? disc(w / 2) : disc(0);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (const q of o) dot(x + q[0], y + q[1], ink(t, x + q[0], y + q[1], 0.5));
    }
  }
  function path(p, t = "K", w = 1, edge = 0) {
    if (edge) for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "K", w + edge * 2);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  const G = (dark, light) => (x, y, l) => dark + (light - dark) * l;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  function beads(list, edge = 1.6) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + edge)) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  const store = {};
  // 静止部分は一度だけ描き、(dx, dy) と行ごとの横ずれを付けて貼る
  function bake(key, fn, dx = 0, dy = 0, shear) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (shear ? shear(y) : 0), y + dy, L.c[k]);
    }
  }

  // 根元から伸びる細長い葉
  function leaf(tipx, tipy, cx, cy, w, tone, bx, sway) {
    const tx = tipx + sway, ty = tipy + Math.abs(sway) * 0.3;
    const l = bez([bx - w * 0.5, 134], [cx - w, cy], [(cx + tx) / 2 - w * 0.6, cy - 8], [tx, ty], 14);
    const r = bez([tx, ty], [(cx + tx) / 2 + w * 0.3, cy + 2], [cx + w, cy + 6], [bx + w * 0.5, 134], 14);
    poly(l.concat(r), tone, 2);
    path(bez([bx, 132], [cx, cy + 3], [(cx + tx) / 2, cy - 4], [tx, ty], 14).slice(1, 13), "K", 1);
    path(l.slice(2, 10).map(p => [p[0] + 2, p[1] + 1]), "W", 1);
  }
  function mound() {
    ell(52, 136, 40, 9, (x, y) => 0.5 + (hash(x, y) > 0.7 ? 0.3 : 0), 2);
    for (const [x, r] of [[22, 4], [76, 5], [86, 3]]) ell(x, 139, r, r * 0.7, G(0.55, -0.2), 2);
    for (let i = 0; i < 14; i++) {
      const x = 22 + i * 4.8;
      path([[x - 2, 130 + (i % 3) * 2], [x, 136 + (i % 3)], [x + 2, 129 + (i % 2) * 3]], "W", 1, 1);
    }
  }
  function bell(x, y, s, swing) {
    const c = Math.cos(swing), n = Math.sin(swing);
    const P = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s];
    path([P(0, -3), P(0, 3)], "K", 2);
    const shape = bez(P(-4, 4), P(-11, 6), P(-8, 17), P(-13, 23), 10)
      .concat([P(-8, 21), P(-4, 27), P(0, 22), P(4, 27), P(8, 21)], bez(P(13, 23), P(8, 17), P(11, 6), P(4, 4), 10));
    poly(shape, (px, py) => {
      const u = ((px - x) * c + (py - y) * n) / s, v = (-(px - x) * n + (py - y) * c) / s;
      return clamp(0.52 + u / 17 - (v < 8 ? 0.1 : 0) + (v > 18 ? 0.14 : 0));
    }, 2);
    path([P(-5, 8), P(-7, 14), P(-9, 20)], "W", 2);
    for (const u of [-3, 4]) path([P(u * 0.6, 8), P(u, 15), P(u * 1.1, 21)], "K", 1);
    const k = P(0, 4);
    ell(k[0], k[1], 4 * s, 3 * s, 0.85, 1, swing);
    const t = P(0, 25);
    ell(t[0], t[1], 2, 2, "W", 1);
  }
  function scene(f, a) {
    const w = Math.sin(a * 2), w2 = Math.sin(a * 2 - 1);
    leaf(17, 58, 24, 86, 9, 0.62, 44, w * 2);
    leaf(62, 40, 46, 82, 8, 0.45, 54, w2 * 2);
    leaf(19, 100, 28, 104, 8, 0.25, 44, w * 1.5);
    leaf(98, 92, 76, 96, 8, 0.55, 62, w2 * 1.8);
    bake("mound", mound);
    // しなるアーチ状の茎
    const stem = bez([48, 134], [30, 40 + w * 2], [72 + w * 3, -2], [130 + w * 2, 50 + w * 4], 40);
    path(stem, "K", 8);
    path(stem, 0.2, 4);
    path(stem.map(p => [p[0] - 1, p[1] - 1]), "W", 1);
    // 六つの釣鐘花
    [[13, 0.76, 22], [19, 0.84, 34], [25, 0.9, 20], [30, 0.94, 39], [35, 0.86, 23], [40, 0.76, 24]].forEach(([i, s, drop], k) => {
      const p = stem[i];
      const sw = Math.sin(a * 2 - 0.9 - k * 0.6) * 0.2;
      const bx = p[0] + (k === 5 ? 0 : 1) - Math.sin(sw) * drop * 0.5, by = p[1] + drop * 0.55 + (k % 2) * 9;
      path(bez(p, [p[0] + 4, p[1] - 1], [bx + 2, by - 10], [bx, by - 2], 10), "K", 4);
      path(bez(p, [p[0] + 4, p[1] - 1], [bx + 2, by - 10], [bx, by - 2], 10), "W", 1);
      bell(bx, by, s, sw);
    });
    leaf(70, 108, 58, 108, 7, 0.1, 54, w * 1.2);
    // そよ風の花粉
    const list = [];
    for (let i = 0; i < 5; i++) {
      const s = (f + i * 10) % 48;
      list.push([134 - s * 1.3 - i * 3, 108 + Math.sin(s * 0.25 + i) * 6 + i * 4, s < 36 ? 2.2 : 1.6]);
    }
    beads(list, 1.2);
    twinkle(f, 10, 28, 36, 5);
    twinkle(f, 32, 122, 112, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bluebell_woodland_arch_mono;
},
function(){
const mon_terracotta_pot_imp_mono = (() => {
  // 素焼き鉢を兜に被る双葉の土小鬼　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    const h = f % 24;
    const up = h < 16 ? Math.round(10 * Math.sin(Math.PI * h / 16)) : 0;
    const sq = h >= 17 && h < 23 ? 3 : h === 16 || h === 23 ? 1 : 0;
    const y = sq - up;
    shadow(78, 137, 42 - up, 6);
    // 足
    ell(60 - sq, 132 - up, 12, 7, sph(60, 130 - up, 12, 7, 0.45, 1), 2);
    ell(96 + sq, 132 - up, 12, 7, sph(96, 130 - up, 12, 7, 0.45, 1), 2);
    // 土の体
    const flap = Math.round(5 * Math.sin(f * TAU / 24 + 0.6));
    cap(52 - sq, 106 + y, 33 - sq, 111 + y - flap, 8, 6, sph(40, 106 + y - flap, 16, 12, 0.5, 1));
    cap(104 + sq, 106 + y, 123 + sq, 111 + y - flap, 8, 6, sph(112, 106 + y - flap, 16, 12, 0.5, 1));
    ell(78, 108 + y, 33 + sq, 24 - sq / 2, sph(78, 104 + y, 36, 30, 0.5, 1), 3);
    for (let i = 0; i < 26; i++) {
      const x = 52 + (i * 23) % 53, yy = 108 + (i * 7) % 20 + y;
      dot(x, yy, 2); if (i % 3 === 0) { dot(x + 1, yy, 2); dot(x, yy + 1, 2); }
    }
    // 鉢の下の暗がりと光る目
    ell(78, 92 + y, 34, 13, 1, 0);
    const blink = f === 33 || f === 34;
    for (const x of [63, 93]) {
      if (blink) seg(x - 5, 96 + y, x + 5, 96 + y, 0, 2);
      else {
        ell(x, 96 + y, 6, 6.5, 0, 0);
        ell(x + 1, 97 + y, 2.5, 3, 1, 0);
        dot(x - 1, 94 + y, 2); dot(x, 94 + y, 2);
      }
    }
    path(bez([70, 107 + y], [78, 113 + y], [86, 107 + y]), 0, 2);
    // 素焼き鉢
    const terra = cylX(34, 122, 0.04, 0.82);
    poly([[55, 42 + y], [101, 42 + y], [117, 79 + y], [39, 79 + y]], terra, 3);
    ell(78, 42 + y, 23, 5, lin(55, 38 + y, 101, 46 + y, 0, 0.45), 2);
    ell(78, 42 + y, 9, 2, 1, 0);
    poly([[36, 78 + y], [120, 78 + y], [123, 84 + y], [118, 91 + y], [38, 91 + y], [33, 84 + y]], terra, 3);
    seg(37, 80 + y, 119, 80 + y, 0, 2);
    seg(40, 89 + y, 116, 89 + y, 1, 2);
    // ひび
    const crack = [[93, 43 + y], [89, 51 + y], [97, 57 + y], [91, 66 + y], [95, 72 + y], [93, 78 + y]];
    path(crack.map(q => [q[0] + 2, q[1]]), 0, 2);
    path(crack, 1, 2);
    path([[97, 57 + y], [104, 61 + y], [106, 66 + y]], 1, 2);
    path([[55, 50 + y], [49, 64 + y]], 0, 3);
    path([[47, 68 + y], [46, 71 + y]], 0, 3);
    for (let i = 0; i < 18; i++) dot(48 + (i * 29) % 60, 52 + (i * 13) % 24 + y, i % 2 ? 1 : 2);
    // 双葉
    const s = Math.round(3 * Math.sin(f * TAU / 24 - 1));
    const tx = 78 + s, ty = 28 + y;
    path(bez([78, 41 + y], [75, 34 + y], [tx, ty]), 0.5, 5, 2);
    poly([[tx, ty], [tx - 8, ty - 10], [tx - 21, ty - 10 + s], [tx - 25, ty - 3 + s], [tx - 15, ty + 4], [tx - 6, ty + 3]], lin(tx - 20, ty - 10, tx - 5, ty + 5, 0.05, 0.6), 2);
    poly([[tx + 1, ty], [tx + 8, ty - 12], [tx + 23, ty - 12 - s], [tx + 26, ty - 6 - s], [tx + 17, ty + 2], [tx + 7, ty + 3]], lin(tx + 6, ty - 12, tx + 20, ty + 3, 0.15, 0.75), 2);
    path(bez([tx - 3, ty], [tx - 11, ty - 3], [tx - 20, ty - 4 + s]), 1, 1);
    path(bez([tx + 4, ty - 1], [tx + 12, ty - 6], [tx + 21, ty - 7 - s]), 0, 1);
    // 着地の土煙
    if (h >= 16 && h < 22) {
      const k = h - 16, r = k < 3 ? 4 : 2;
      beads([[35 - k * 2, 134 - k, r], [27 - k * 2, 136 - k, r - 1], [121 + k * 2, 134 - k, r], [129 + k * 2, 136 - k, r - 1]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_terracotta_pot_imp_mono;
},
function(){
const char_lighthouse_painter_mono = (() => {
  // 赤ペンキ缶を抱えて灯台を塗る塗装職人　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    const sway = Math.sin(f * TAU / 24);
    const bob = Math.round(1.5 * Math.abs(sway)), x = Math.round(2 * sway);
    shadow(74, 139, 44, 5);
    // 脚と靴
    poly([[56, 100], [76, 100], [72, 130], [57, 130]], cylX(54, 78, 0, 0.5), 2);
    poly([[78, 100], [98, 100], [99, 130], [83, 130]], cylX(76, 102, 0, 0.5), 2);
    ell(61, 133, 13, 7, sph(59, 130, 13, 8, 0.4, 1), 2);
    ell(94, 133, 13, 7, sph(92, 130, 13, 8, 0.4, 1), 2);
    seg(52, 130, 60, 129, 0, 2); seg(86, 130, 94, 129, 0, 2);
    // 胴（つなぎ）
    const by = bob;
    poly([[58 + x, 72 + by], [96 + x, 72 + by], [102, 108], [53, 108]], cylX(50, 106, 0, 0.45), 2);
    seg(66 + x, 74 + by, 67 + x, 90 + by, 1, 2); seg(88 + x, 74 + by, 87 + x, 90 + by, 1, 2);
    rrect(64 + x, 87 + by, 27, 17, 3, 0.08, 1);
    seg(66 + x, 90 + by, 88 + x, 90 + by, 1, 1);
    ell(67 + x, 82 + by, 2, 2, 1, 0); ell(87 + x, 82 + by, 2, 2, 1, 0);
    // ペンキ汚れ
    for (const [px, py, r] of [[72, 98, 3.5], [78, 101, 1.5], [62, 116, 3], [92, 122, 2], [66, 122, 1], [94, 100, 2]]) ell(px, py, r, r * 0.8, 0.8, 0);
    // 頭
    const hx = 76 + x, hy = 48 + by;
    ell(hx - 24, hy + 5, 5, 7, 0.1, 2);
    ell(hx + 24, hy + 5, 5, 7, 0.1, 2);
    ell(hx, hy + 2, 24, 23, sph(hx - 4, hy - 4, 34, 34, 0, 0.35), 2);
    // 髪
    poly([[hx - 25, hy - 6], [hx - 19, hy - 9], [hx - 15, hy - 4], [hx - 8, hy - 10], [hx, hy - 6], [hx + 7, hy - 11], [hx + 15, hy - 5], [hx + 24, hy - 8], [hx + 26, hy + 6], [hx + 20, hy - 1], [hx + 18, hy - 12], [hx - 19, hy - 12], [hx - 21, hy + 4], [hx - 25, hy + 8]], 1, 1);
    // バンダナ
    group(() => {
      poly([[hx - 26, hy - 7], [hx - 24, hy - 19], [hx - 13, hy - 27], [hx + 4, hy - 29], [hx + 18, hy - 24], [hx + 26, hy - 13], [hx + 27, hy - 7], [hx, hy - 13]], sph(hx - 6, hy - 22, 36, 24, 0.55, 1), 0);
      poly([[hx + 23, hy - 15], [hx + 36, hy - 21 + Math.round(sway * 2)], [hx + 34, hy - 10], [hx + 38, hy - 2 + Math.round(sway * 2)], [hx + 27, hy - 9]], 0.75, 0);
    });
    path(bez([hx - 26, hy - 8], [hx, hy - 16], [hx + 26, hy - 8]), 0, 1);
    for (const [dx, dy] of [[-16, -18], [-6, -23], [6, -20], [15, -17], [-2, -16], [-18, -12], [31, -12]]) { ell(hx + dx, hy + dy, 1.3, 1.3, 0, 0); }
    // 顔
    const blink = f === 20 || f === 21;
    for (const ex of [hx - 10, hx + 10]) {
      path(bez([ex - 5, hy - 2], [ex, hy - 6], [ex + 4, hy - 3]), 1, 1);
      if (blink) path(bez([ex - 4, hy + 5], [ex, hy + 2], [ex + 4, hy + 5]), 1, 2);
      else { ell(ex, hy + 5, 3.2, 4.5, 1, 0); dot(ex - 1, hy + 3, 2); dot(ex - 2, hy + 3, 2); dot(ex - 1, hy + 4, 2); }
    }
    path([[hx, hy + 8], [hx + 2, hy + 11], [hx - 1, hy + 11]], 1, 1);
    poly([[hx - 9, hy + 14], [hx + 9, hy + 14], [hx + 5, hy + 21], [hx - 5, hy + 21]], 1, 1);
    seg(hx - 6, hy + 15, hx + 6, hy + 15, 0, 2);
    ell(hx, hy + 20, 4, 1.5, 0.4, 0);
    for (const ex of [hx - 18, hx + 18]) for (let i = 0; i < 3; i++) seg(ex + i * 3 - 3, hy + 12, ex + i * 3 - 5, hy + 15, 1, 1);
    // 左腕とペンキ缶
    cap(60 + x, 78 + by, 40, 92 + by, 7, 6, cylX(34, 66, 0, 0.4), 2);
    path(bez([20, 104 + by], [32, 80 + by], [44, 104 + by]), 0.5, 2, 1);
    poly([[18, 103 + by], [46, 103 + by], [44, 128 + by], [20, 128 + by]], cylX(16, 48, 0.3, 1), 2);
    rrect(20, 111 + by, 25, 10, 1, cylX(16, 48, 0, 0.35), 1);
    ell(32, 116 + by, 4, 3, 0.75, 0);
    ell(32, 103 + by, 14, 4, 0.1, 2);
    ell(32, 103 + by, 10, 2.5, 0.85, 0);
    poly([[36, 104 + by], [41, 104 + by], [40, 110 + by], [38, 114 + by], [37, 108 + by]], 0.85, 1);
    ell(40, 95 + by, 6, 6, 0.08, 2);
    // 右腕と刷毛
    const swing = Math.sin(f * TAU / 12), bx = 120 + Math.round(9 * swing);
    const gx = 112 + Math.round(5 * swing), gy = 66 + by;
    cap(94 + x, 80 + by, gx, gy + 6, 7, 6, cylX(90, 124, 0, 0.45), 2);
    cap(gx, gy, bx - 2, 44, 3, 3, 0.45, 2);
    const tilt = Math.round(3 * swing);
    poly([[bx - 9, 40 - tilt], [bx + 8, 40 + tilt], [bx + 7, 47 + tilt], [bx - 10, 47 - tilt]], cylX(bx - 10, bx + 8, 0, 0.6), 2);
    poly([[bx - 10, 27 - tilt], [bx + 10, 27 + tilt], [bx + 8, 40 + tilt], [bx - 9, 40 - tilt]], 0.85, 2);
    for (let i = -6; i <= 6; i += 4) seg(bx + i, 29 + (i * tilt) / 10, bx + i, 37 + (i * tilt) / 10, 0.15, 1);
    ell(gx, gy + 1, 6.5, 6.5, 0.08, 2);
    seg(gx - 2, gy - 1, gx + 4, gy - 1, 1, 1); seg(gx - 2, gy + 3, gx + 4, gy + 3, 1, 1);
    // 飛びはねる雫
    const k = f % 12;
    if (k < 7) {
      const dir = f % 24 < 12 ? 1 : -1;
      beads([[bx + dir * (12 + k), 28 + k * k * 0.4, 1], [bx + dir * (9 + k * 0.6), 21 + k * k * 0.3, 0.7]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_lighthouse_painter_mono;
},
function(){
const glassblower_jacks_tongs_mono = (() => {
  // 吹きガラスの首を括る銀の成形挟み　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    const open = 0.5 - 0.5 * Math.cos(f * TAU / 48 * 2);
    const gap = 5 + 12 * open;
    // 軸は左下から右上へ。(a, b) は軸方向と直交方向
    const P = (a, b) => [30 + a * 0.707 + b * 0.707, 126 - a * 0.707 + b * 0.707];
    const metal = side => (x, y) => {
      const u = (x + y - 156) * 0.707 - side * (8 + (gap - 8) * clamp((x - y + 96) * 0.707 / 140));
      return u < -3 ? 0.1 : u < 0 ? 0 : u < 2 ? 0.45 : u < 4 ? 0.9 : 0.25;
    };
    for (const s of [-1, 1]) {
      const a = P(30, s * 11), b = P(72, s * (9 + (gap - 9) * 0.45)), c = P(136, s * gap);
      group(() => {
        cap(a[0], a[1], b[0], b[1], 5, 5.5, 0, 0);
        cap(b[0], b[1], c[0], c[1], 6, 3.2, 0, 0);
      }, 3);
      cap(a[0], a[1], b[0], b[1], 5, 5.5, metal(s), 0);
      cap(b[0], b[1], c[0], c[1], 6, 3.2, metal(s), 0);
      path([[b[0] - s * 1.5, b[1] - s * 1.5], [c[0], c[1]]], 0.7, 1);
      // 真鍮の帯
      for (const t of [66, 78]) {
        const off = s * (9 + (gap - 9) * 0.45 * (t - 30) / 42);
        const p = P(t, off - 8), q = P(t, off + 8);
        seg(p[0], p[1], q[0], q[1], 0.45, 6, 2);
        seg(p[0] - 1, p[1] - 1, P(t, off)[0] - 1, P(t, off)[1] - 1, 0, 2);
      }
      // 赤熱する刃先
      const h = P(118, s * (9 + (gap - 9) * 0.85));
      cap(h[0], h[1], c[0], c[1], 4.2, 2.6, lin(h[0], h[1], c[0], c[1], 0.2, 0.85), 1);
    }
    // U字のばね柄
    const u = bez(P(32, -11), P(-6, -19), P(-4, 0), 10).concat(bez(P(-4, 0), P(-6, 19), P(32, 11), 10));
    path(u, 0.3, 11, 3);
    path(u.map(q => [q[0] - 2, q[1] - 2]), 0, 3);
    path(u.map(q => [q[0] + 2, q[1] + 2]), 0.85, 3);
    for (const a of [14, 19, 24]) for (const s of [-1, 1]) {
      const p = P(a, s * 7), q = P(a, s * 16);
      seg(p[0], p[1], q[0], q[1], 1, 2);
    }
    // 熱のゆらぎと光
    const tip = P(136, 0);
    if (open < 0.6) {
      for (let i = 0; i < 3; i++) {
        const k = (f + i * 8) % 24;
        beads([[tip[0] - 4 + i * 8 + Math.sin((f + i * 5) * TAU / 12) * 2, tip[1] + 2 - k * 0.3 - i * 2, k < 14 ? 1 : 0.5]], 1);
      }
    }
    twinkle(f, 2, tip[0] + 2, tip[1] - 6, 7);
    twinkle(f, 26, tip[0] - 14, tip[1] - 8, 5);
    twinkle(f, 14, 58, 90, 4);
    twinkle(f, 38, 30, 108, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glassblower_jacks_tongs_mono;
},
function(){
const web_split_diff_view_mono = (() => {
  // 左右の差分を帯で示す比較画面UI　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    bake("win", () => {
      rrect(15, 25, 127, 112, 8, 1, 2);
      rrect(14, 20, 126, 112, 8, 0, 3);
      poly([[14, 28], [17, 22], [22, 20], [132, 20], [137, 22], [139, 28], [139, 36], [14, 36]], 0.22, 0);
      seg(14, 37, 139, 37, 1, 2);
      ell(23, 28, 3.5, 3.5, 0.9, 1); ell(34, 28, 3.5, 3.5, 0.45, 1); ell(45, 28, 3.5, 3.5, 0, 1);
      rrect(62, 24, 68, 9, 4, 0, 1);
      seg(68, 28, 100, 28, 0.5, 2);
    });
    const bx = Math.round(2.4 * Math.sin(f * TAU / 24)), cx = 77 + bx;
    const lit = Math.floor(f / 8) % 6;
    const rows = [42, 57, 72, 87, 102, 117];
    rows.forEach((y, i) => {
      const change = i !== 1 && i !== 4;
      for (const side of [0, 1]) {
        const x0 = side ? cx + 6 : 19, x1 = side ? 135 : cx - 6, w = x1 - x0 + 1;
        const on = change && lit === i;
        if (change) {
          // 左は斜線、右は点描で色帯を表す
          rrect(x0, y, w, 11, 2, side ? (x, yy) => ((x + (yy % 4 < 2 ? 0 : 2)) % 4 === 0 && yy % 2 === 0 ? 1 : 0) : hat(5, 1, 1, 2), 1);
          rrect(x0 + 2, y + 1, 10, 9, 2, 0, 1);
          seg(x0 + 4, y + 5, x0 + 10, y + 5, 1, 1);
          if (side) seg(x0 + 7, y + 2, x0 + 7, y + 8, 1, 1);
          rrect(x0 + 14, y + 2, [30, 0, 38, 24, 0, 34][i] + (side ? 4 : 0), 7, 2, 0, 0);
          seg(x0 + 17, y + 5, x0 + 10 + [30, 0, 38, 24, 0, 34][i] + (side ? 4 : 0), y + 5, 1, 3);
          if (on) {
            const k = f % 8;
            rrect(x0 - 1, y - 1, w + 2, 13, 3, (x, yy) => (Math.abs(x - yy - (x0 - y - 8 + k * 9)) < 6 ? 0 : null), "in");
            path([[x0, y - 1], [x1, y - 1]], 1, 1); path([[x0, y + 11], [x1, y + 11]], 1, 1);
          }
        } else {
          seg(x0 + 5, y + 5, x0 + 7, y + 5, 0.5, 3);
          seg(x0 + 15, y + 5, x0 + (i === 1 ? 38 : 30), y + 5, 0.6, 3);
          seg(x0 + (i === 1 ? 43 : 35), y + 5, x0 + 48, y + 5, 0.6, 3);
        }
      }
    });
    // 中央の仕切りとつまみ
    rrect(cx - 3, 39, 7, 92, 2, cylX(cx - 4, cx + 4, 0.2, 1), 1);
    const ky = 80 + Math.round(2 * Math.sin(f * TAU / 24 - 1.2));
    ell(cx, ky, 12, 12, sph(cx - 2, ky - 2, 15, 15, 0, 0.55), 3);
    ell(cx, ky, 8, 8, 1, 0);
    poly([[cx - 7, ky], [cx - 2, ky - 4.5], [cx - 2, ky + 4.5]], 0, 0);
    poly([[cx + 7, ky], [cx + 2, ky - 4.5], [cx + 2, ky + 4.5]], 0, 0);
    twinkle(f, 12, 126, 46, 4);
    twinkle(f, 36, 28, 122, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return web_split_diff_view_mono;
},
function(){
const animal_pink_fairy_armadillo_mono = (() => {
  // 淡紅の甲羅と白毛のヒメアルマジロ　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    const dig = Math.sin(f * TAU / 8), nose = [0, 1, 2, 1, 0, -1][f % 6];
    const br = Math.round(Math.sin(f * TAU / 24));
    // 砂地
    bake("sand", () => {
      ell(78, 122, 62, 13, lin(30, 112, 110, 136, 0.12, 0.6), 2);
      for (let i = 0; i < 170; i++) {
        const a = hash(i, 3) * TAU, r = Math.sqrt(hash(i, 9));
        const x = 78 + Math.cos(a) * r * 59, y = 122 + Math.sin(a) * r * 11;
        dot(x, y, i % 3 ? 1 : 2);
      }
    });
    // しっぽと奥の足
    bake("rear", () => {
    const br = 0;
    cap(32, 98, 16, 110 + br, 6, 3, 0.35, 2);
    ell(56, 116, 8, 6, 0.4, 2); ell(100, 115, 7, 6, 0.4, 2);
    }, 0, br);
    // 白い毛の体（ぎざぎざの毛並み）
    bake("body", () => {
    const br = 0;
    const fur = [];
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * TAU, r = i % 2 ? 1 : 1.11;
      fur.push([66 + Math.cos(a) * 42 * r, 91 + br + Math.sin(a) * 24 * r]);
    }
    poly(fur, lin(58, 82, 76, 118, 0, 0.3), 2);
    for (let i = 0; i < 46; i++) {
      const x = 28 + (i * 37) % 74, y = 93 + (i * 11) % 19 + br;
      path([[x, y], [x - 2, y + 3], [x - 2, y + 5]], 1, 1);
    }
    // 背甲
    const shell = [[25, 93], [28, 74], [40, 60], [58, 52], [76, 52], [90, 59], [100, 72], [102, 86], [90, 82], [76, 86], [62, 83], [48, 88], [36, 85]].map(q => [q[0], q[1] + br]);
    poly(shell, sph(56, 66 + br, 56, 40, 0.06, 0.66), 3);
    for (let i = 0; i < 6; i++) {
      const x = 36 + i * 11;
      const band = bez([x + 4, 62 - (i > 0 && i < 5 ? 8 : 0) + br], [x - 6, 70 + br], [x - 3, 84 + br]);
      path(band, 1, 2);
      path(band.map(q => [q[0] + 2, q[1] + 1]), 0, 1);
      for (let k = 3; k < 11; k += 3) ell(band[k][0] + 6, band[k][1], 1.2, 1.2, 0, "in");
    }
    }, 0, br);
    // 顔
    const hx = 108, hy = 90 + br;
    cap(hx - 2, hy - 13, hx + 2, hy - 24, 6, 3, 0.45, 2);
    ell(hx - 3, hy, 17, 16, sph(hx - 7, hy - 6, 22, 22, 0, 0.45), 2);
    poly([[hx + 8, hy - 8], [hx + 28 + nose, hy + 4 - nose], [hx + 28 + nose, hy + 9 - nose], [hx + 6, hy + 13]], lin(hx, hy - 6, hx + 4, hy + 14, 0, 0.4), 2);
    poly([[hx - 8, hy - 15], [hx + 8, hy - 11], [hx + 18, hy - 2], [hx + 4, hy - 4], [hx - 10, hy - 8]], 0.4, 1);
    ell(hx + 29 + nose, hy + 6 - nose, 3.5, 3.5, 0.85, 1);
    dot(hx + 28 + nose, hy + 4 - nose, 2);
    ell(hx + 4, hy + 1, 3.5, 4, 1, 0); dot(hx + 3, hy - 1, 2); dot(hx + 2, hy - 1, 2); dot(hx + 3, hy, 2);
    seg(hx + 14, hy + 10, hx + 23, hy + 8, 1, 1);
    for (const d of [-2, 2, 6]) seg(hx + 14, hy + 5 + d / 2, hx + 26, hy + 9 + d + nose, 0.5, 1);
    // 前足と爪
    for (const [x, ph] of [[92, 1], [44, -1]]) {
      const dx = Math.round(3 * dig * ph), dy = Math.round(2 * Math.max(0, dig * ph));
      ell(x + dx, 113 - dy, 9, 8, sph(x + dx - 2, 110 - dy, 11, 10, 0, 0.45), 2);
      for (let i = 0; i < 3; i++) path([[x + dx - 3 + i * 5, 118 - dy], [x + dx - 1 + i * 5, 125 - dy]], 0, 2, 1);
    }
    // 掻き上げる砂
    const list = [];
    for (let i = 0; i < 6; i++) {
      const k = (f + i * 2) % 12;
      if (k < 8) list.push([106 + k * (2 + i * 0.5) + i, 126 - k * (3.4 - i * 0.3) + k * k * 0.36, i % 2 ? 1.5 : 0.8]);
    }
    beads(list, 1);
    twinkle(f, 10, 44, 60, 5);
    twinkle(f, 34, 88, 62, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_pink_fairy_armadillo_mono;
}
]);
