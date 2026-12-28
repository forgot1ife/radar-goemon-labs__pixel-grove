window.pixelBatch("6351-mono",[
function(){
const frost_petal_swirl_mono = (() => {
  // 氷の花びらの旋回光　1-bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  // 先細りできる丸端の棒
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }];
  }
  function U(...l) {
    return [Math.min(...l.map(a => a[0])), Math.min(...l.map(a => a[1])), Math.max(...l.map(a => a[2])), Math.max(...l.map(a => a[3])),
      (x, y) => l.some(a => x >= a[0] - 1 && x <= a[2] + 1 && y >= a[1] - 1 && y <= a[3] + 1 && a[4](x, y))];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.28));
    F(P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), "W", 1.5);
    for (let i = -r; i <= r; i++) { px(x + i, y, "W"); px(x, y + i, "W"); }
  }

  // 雪の結晶
  function flake(x, y, r, rot) {
    for (let pass = 0; pass < 2; pass++) {
      for (let k = 0; k < 6; k++) {
        const a = rot + k * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
        const ex = x + c * r, ey = y + s * r, mx = x + c * r * 0.6, my = y + s * r * 0.6;
        const t = pass ? "W" : "K", w = pass ? 2 : 5;
        ln(x, y, ex, ey, t, w);
        for (const d of [-0.8, 0.8]) ln(mx, my, mx + Math.cos(a + d) * r * 0.38, my + Math.sin(a + d) * r * 0.38, t, pass ? 1 : 4);
      }
    }
    F(E(x, y, 2.4, 2.4), "W", 1);
  }
  // 尖った氷片
  function shard(x, y, len, wid, a, dark) {
    const c = Math.cos(a), s = Math.sin(a);
    const tip = [x + c * len, y + s * len], tail = [x - c * len, y - s * len];
    const l = [x - s * wid, y + c * wid], r = [x + s * wid, y - c * wid];
    F(P([tip, l, tail, r]), "W", 2);
    F(P([tip, l, tail]), dark, 0);
    ln(tail[0], tail[1], tip[0], tip[1], "K", 1);
  }
  function scene(f, p) {
    const rot = f / 48 * Math.PI * 2 / 3;
    for (let k = 0; k < 3; k++) {
      const base = rot + k * Math.PI * 2 / 3;
      const pt = i => {
        const r = 17 + i * 3.4, a = base + i * 0.2;
        return [78 + Math.cos(a) * r, 78 + Math.sin(a) * r];
      };
      const seg = [];
      for (let i = 0; i < 11; i++) {
        const a = pt(i), b = pt(i + 1);
        seg.push(C(a[0], a[1], b[0], b[1], 1.5 + i * 0.45, 1.95 + i * 0.45));
      }
      F(U(...seg), (x, y) => clamp((Math.hypot(x - 78, y - 78) - 22) / 62) * 0.85, 2);
      const spine = [];
      for (let i = 1; i < 11; i++) spine.push(pt(i));
      path(spine, "W", 2);
      for (const [i, len] of [[3, 7], [6, 9], [9, 8]]) {
        const q = pt(i), a = base + i * 0.2;
        const r = 9 + i * 0.4;
        shard(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, len, len * 0.45, a + 1.15, i === 6 ? 0.5 : 0.25);
      }
      const e = pt(12);
      flake(e[0], e[1], 10, -p / 2 * 1 + k * 0.4 + (f / 48) * (Math.PI / 3 - Math.PI) + p);
    }
    const t = (f % 24) / 24;
    flake(78, 78, 11 + Math.round(Math.sin(p * 2) * 1.5), rot / 2);
    const flash = f % 24 < 12 ? Math.sin((f % 24) / 12 * Math.PI) : 0;
    spark(78, 78, 3 + 17 * flash);
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + 0.3, r = 26 + ((t + k * 0.17) % 1) * 36;
      const x = 78 + Math.cos(a - rot) * r, y = 78 + Math.sin(a - rot) * r;
      spark(x, y, 2 + 2 * Math.sin(((t + k * 0.17) % 1) * Math.PI));
    }
  }

  const FRAMES = 48;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_petal_swirl_mono;
},
function(){
const vintage_sidecar_van_mono = (() => {
  // 小さな三輪配達バン　1-bit 12fps 24コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  function R(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return [x, y, x1, y1, (X, Y) => {
      if (X < x || X > x1 || Y < y || Y > y1) return false;
      const dx = Math.max(x + r - X, X - x1 + r, 0), dy = Math.max(y + r - Y, Y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.8;
    }];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, t = "K", w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  function at(dx, dy, fn) {
    const a = OX, b = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = a; OY = b;
  }
  // 左上光源の球面網点
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - 1.3 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }

  function wheel(x, y, r, a) {
    F(E(x, y, r, r), "K", 2);
    F(E(x, y, r - 4, r - 4), "W", 0);
    F(E(x, y, r - 6, r - 6), sph(x, y, r - 6, r - 6, 0.1, 0.8), 0);
    for (let k = 0; k < 4; k++) {
      const b = a + k * Math.PI / 2;
      ln(x, y, x + Math.cos(b) * (r - 6), y + Math.sin(b) * (r - 6), "K", 2);
    }
    F(E(x, y, 3, 3), "W", 1.5);
    arc(x, y, r - 2, r - 2, 3.6, 4.6, "W", 1);
  }
  function scene(f, p) {
    const bob = Math.round(Math.sin(p * 2) * 1.6);
    // 排気の輪
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 12) % 24) / 24;
      const x = 27 - t * 13, y = 112 - t * 26, r = 3 + t * 5;
      F(E(x, y, r, r * 0.85), "W", 1.6);
      if (t < 0.75) F(E(x + 0.5, y + 0.5, r * 0.42, r * 0.36), 0.5, 1);
    }
    // 地面
    for (let k = 0; k < 5; k++) {
      const x = 134 - ((f * 5 + k * 26) % 120);
      ln(x, 134, x + 9, 134, "K", 2);
    }
    at(0, bob, () => {
      // 荷台
      F(R(28, 42, 68, 66, 5), "W", 2.5);
      F(R(30, 44, 64, 9, 3), 0.16, 0);
      ln(30, 53, 93, 53, "K", 1);
      F(R(29, 79, 67, 28), (x, y) => clamp((y - 79) / 40) * 0.35 + 0.42, 0);
      ln(29, 79, 95, 79, "K", 2);
      ln(29, 82, 95, 82, "W", 2);
      // 荷台の扉と印
      path([[35, 57], [35, 101], [62, 101]], "K", 1);
      path([[36, 57], [89, 57], [89, 101]], "K", 1);
      F(E(62, 67, 9, 9), "W", 1.5);
      F(P([[62, 60], [68, 66], [62, 74], [56, 66]]), 0.55, 1);
      ln(62, 62, 62, 73, "W", 1);
      for (const x of [33, 91]) for (const y of [47, 104]) px(x, y, "K");
      // 屋根の荷物
      F(R(40, 31, 22, 11, 2), hat(5, 1, 1), 2);
      ln(51, 31, 51, 41, "K", 3);
      F(R(66, 34, 17, 8, 1), 0.3, 2);
      // 運転席
      F(P([[97, 55], [115, 55], [124, 62], [130, 79], [136, 84], [137, 107], [97, 107]]), "W", 2.5);
      F(P([[102, 61], [114, 61], [120, 66], [125, 80], [102, 80]]), lin(102, 61, 124, 80, 0.75, 0.3), 2);
      ln(105, 77, 115, 63, "W", 3);
      ln(111, 78, 120, 68, "W", 1);
      F(R(98, 87, 38, 20), (x, y) => clamp((y - 87) / 30) * 0.3 + 0.42, 0);
      ln(98, 87, 136, 87, "K", 2);
      ln(100, 57, 100, 106, "K", 1);
      F(R(103, 91, 7, 3, 1), "W", 1);
      F(E(134, 96, 4.5, 5), "W", 2);
      px(132, 94, "K");
      F(R(132, 105, 9, 6, 2), "W", 2);
    });
    // 泥よけと車輪
    at(0, bob, () => {
      arc(48, 116, 20, 20, 3.25, 6.17, "K", 5);
      arc(119, 118, 17, 18, 3.35, 6.0, "K", 5);
    });
    wheel(48, 117, 16, f / 24 * Math.PI);
    wheel(119, 119, 14, f / 24 * Math.PI + 0.4);
  }

  const FRAMES = 24;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_sidecar_van_mono;
},
function(){
const quest_compass_ribbon_mono = (() => {
  // 頭上のクエスト方位帯　1-bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  function R(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return [x, y, x1, y1, (X, Y) => {
      if (X < x || X > x1 || Y < y || Y > y1) return false;
      const dx = Math.max(x + r - X, X - x1 + r, 0), dy = Math.max(y + r - Y, Y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.8;
    }];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.28));
    F(P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), "W", 1.5);
    for (let i = -r; i <= r; i++) { px(x + i, y, "W"); px(x, y + i, "W"); }
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }

  const GLYPH = {
    N: ["#...#", "##..#", "#.#.#", "#..##", "#...#"],
    E: ["#####", "#....", "####.", "#....", "#####"],
    W: ["#...#", "#...#", "#.#.#", "##.##", "#...#"],
    S: [".####", "#....", ".###.", "....#", "####."]
  };
  function glyph(ch, x, y) {
    GLYPH[ch].forEach((row, j) => {
      for (let i = 0; i < 5; i++) if (row[i] === "#") F(R(x + i * 2, y + j * 2, 2, 2), "W", 0);
    });
  }
  function scene(f, p) {
    const mx = Math.round(78 + 44 * Math.sin(p));
    const near = Math.max(0, 1 - Math.abs(mx - 78) / 24);
    // 帯の両端の房
    for (const s of [-1, 1]) {
      const x = 78 + s * 58;
      F(P([[x - s * 8, 66], [x + s * 9, 66], [x + s * 3, 82], [x + s * 9, 98], [x - s * 8, 98]]), hat(4, 1, s, 2), 2);
    }
    F(R(18, 62, 120, 40, 12), "W", 2.5);
    F(R(21, 65, 114, 34, 9), lin(0, 65, 0, 99, 0.25, 0.55), 1);
    F(R(24, 68, 108, 28, 7), (x, y) => (y < 71 ? 0.75 : 0.9), 1.5);
    for (let x = 30; x <= 126; x += 6) {
      const big = (x - 30) % 24 === 0;
      ln(x, big ? 85 : 89, x, 93, "W", big ? 2 : 1);
    }
    glyph("W", 29, 72);
    glyph("N", 73, 72);
    glyph("E", 117, 72);
    // 中央の基準くさび
    F(P([[71, 54], [85, 54], [78, 63]]), "W", 2);
    F(P([[71, 111], [85, 111], [78, 102]]), "W", 2);
    // 金の菱形標
    const h = 23 + Math.round(near * 4);
    F(P([[mx, 82 - h], [mx + 17, 82], [mx, 82 + h], [mx - 17, 82]]), "W", 3);
    F(P([[mx, 82 - h], [mx + 17, 82], [mx, 82]]), 0.3, 0);
    F(P([[mx + 17, 82], [mx, 82 + h], [mx, 82]]), 0.65, 0);
    F(P([[mx - 17, 82], [mx, 82 + h], [mx, 82]]), 0.3, 0);
    F(P([[mx, 72], [mx + 8, 82], [mx, 92], [mx - 8, 82]]), "W", 1.5);
    F(P([[mx, 72], [mx + 8, 82], [mx, 92]]), 0.45, 0);
    // 中央で大きく光る星
    if (near > 0.05) {
      spark(78, 33, 5 + 16 * near);
      spark(52, 44, 8 * near);
      spark(105, 40, 7 * near);
      for (let k = 0; k < 6; k++) {
        const a = Math.PI + k * Math.PI / 5, r0 = 16 + near * 7;
        if (near > 0.5) ln(78 + Math.cos(a) * r0, 33 + Math.sin(a) * r0 * 0.9, 78 + Math.cos(a) * (r0 + 5), 33 + Math.sin(a) * (r0 + 5) * 0.9, "K", 2);
      }
    } else spark(78, 36, 6);
    for (let k = 0; k < 5; k++) {
      const x = 30 + k * 24, t = (f + k * 10) % 24;
      spark(x, 125 + (k % 2) * 6, t < 12 ? 2 + 4 * Math.sin(t / 12 * Math.PI) : 2);
    }
  }

  const FRAMES = 48;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quest_compass_ribbon_mono;
},
function(){
const stone_mill_bakery_mono = (() => {
  // 石臼粉ひき小屋のパン店　1-bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  function R(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return [x, y, x1, y1, (X, Y) => {
      if (X < x || X > x1 || Y < y || Y > y1) return false;
      const dx = Math.max(x + r - X, X - x1 + r, 0), dy = Math.max(y + r - Y, Y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.8;
    }];
  }
  // 先細りできる丸端の棒
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }];
  }
  function U(...l) {
    return [Math.min(...l.map(a => a[0])), Math.min(...l.map(a => a[1])), Math.max(...l.map(a => a[2])), Math.max(...l.map(a => a[3])),
      (x, y) => l.some(a => x >= a[0] - 1 && x <= a[2] + 1 && y >= a[1] - 1 && y <= a[3] + 1 && a[4](x, y))];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 左上光源の球面網点
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - 1.3 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }

  function stones(x, y) {
    const row = Math.floor(y / 10), o = (row % 2) * 8;
    if (mod(y, 10) === 0 || mod(x + o, 16) === 0) return "K";
    if (mod(y, 10) === 1 || mod(x + o, 16) === 1) return "W";
    const k = mod(Math.floor((x + o) / 16) * 7 + row * 5, 4);
    return [0.06, 0.2, 0.34, 0.14][k] + (mod(y, 10) > 7 ? 0.25 : 0);
  }
  function tiles(x, y) {
    const row = Math.floor(y / 8), o = (row % 2) * 5;
    const u = mod(x + o, 10), v = mod(y, 8);
    if (v === 7 || (v === 6 && (u < 2 || u > 7)) || (u === 0 && v > 2)) return "K";
    return v < 2 ? 0.25 : 0.55 + (x > 68 ? 0.18 : 0);
  }
  function scene(f, p) {
    // 煙
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const x = 95 + Math.sin(t * 5) * 4 + t * 14, y = 33 - t * 17, r = 4 + t * 6;
      F(U(E(x, y, r, r * 0.85), E(x + r * 0.7, y + 2, r * 0.6, r * 0.55)), sph(x, y, r, r, 0, 0.45), 1.6);
    }
    F(R(88, 38, 16, 34), stones, 2);
    F(R(85, 34, 22, 7, 1), 0.35, 2);
    // 壁
    F(R(27, 76, 84, 60), stones, 2.5);
    ln(27, 77, 110, 77, "K", 4);
    // 屋根
    F(P([[18, 80], [66, 30], [72, 30], [120, 80]]), tiles, 2.5);
    path([[20, 79], [67, 32], [71, 32], [118, 79]], "W", 3);
    path([[18, 82], [66, 33]], "K", 1);
    // 丸窓
    F(E(69, 60, 10, 10), "W", 2.5);
    F(E(69, 60, 7, 7), "K", 0);
    F(E(69, 60, 6, 6), 0.1, 0);
    ln(69, 53, 69, 67, "K", 2);
    ln(62, 60, 76, 60, "K", 2);
    // 灯る窓
    const lit = 0.5 + 0.5 * Math.sin(p * 2);
    F(R(34, 90, 22, 22, 2), "K", 2);
    F(R(37, 93, 16, 16), (x, y) => clamp((Math.hypot(x - 45, y - 101) - 5 - lit * 3) / 10) * 0.6, 0);
    ln(45, 93, 45, 108, "K", 2);
    ln(37, 101, 52, 101, "K", 2);
    F(R(32, 112, 26, 5, 1), "W", 1.5);
    for (const x of [38, 46, 53]) F(E(x, 111, 3, 2), 0.3, 1);
    if (lit > 0.35) for (const d of [[31, 92, 28, 89], [31, 101, 27, 101], [59, 92, 61, 89]]) ln(d[0], d[1], d[2], d[3], "K", 2);
    // 扉
    F(U(E(76, 109, 12, 12), R(64, 109, 25, 27)), hat(6, 1, 0, 1, 0.7), 2.5);
    F(E(76, 108, 6, 6), "W", 1.5);
    ln(76, 102, 76, 114, "K", 1);
    F(E(83, 120, 2, 2), "W", 1);
    F(R(60, 136, 33, 6, 1), 0.15, 1.5);
    // パンの看板
    ln(54, 80, 54, 84, "K", 2);
    // 水車
    const cx = 116, cy = 112, a0 = f / 48 * Math.PI / 2;
    for (let k = 0; k < 8; k++) {
      const a = a0 + k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      F(C(cx + c * 21, cy + s * 21, cx + c * 28, cy + s * 28, 3.5), 0.35, 1.6);
    }
    F(E(cx, cy, 23, 23), "K", 1);
    F(E(cx, cy, 21, 21), 0.3, 0);
    F(E(cx, cy, 17, 17), "K", 0);
    F(E(cx, cy, 15, 15), 0.82, 0);
    for (let k = 0; k < 8; k++) {
      const a = a0 + k * Math.PI / 4;
      ln(cx, cy, cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, "K", 4);
      ln(cx, cy, cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, "W", 2);
    }
    F(E(cx, cy, 5, 5), "W", 2);
    F(E(cx, cy, 2, 2), "K", 0);
    // 水しぶき
    F(P([[96, 136], [112, 134], [134, 135], [144, 139], [132, 143], [104, 143]]), hat(5, 0, 1, 1), 1.5);
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 24) / 24;
      F(E(128 + t * 14 - k, 133 - Math.sin(t * Math.PI) * (8 + k * 2), 1.6, 2), "W", 1.2);
    }
  }

  const FRAMES = 48;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_mill_bakery_mono;
},
function(){
const crystal_buckler_shield_mono = (() => {
  // 蒼水晶の小円盾バックラー　1-bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  // 先細りできる丸端の棒
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, t = "K", w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.28));
    F(P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), "W", 1.5);
    for (let i = -r; i <= r; i++) { px(x + i, y, "W"); px(x, y + i, "W"); }
  }
  // 左上光源の球面網点
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - 1.3 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  // 動かない部分は一度だけ描いて使い回す
  const layers = {};
  function bake(key, fn) {
    if (!layers[key]) {
      const keep = g.slice();
      g.fill(0);
      fn();
      layers[key] = g.slice();
      g.set(keep);
    }
    const l = layers[key];
    for (let i = 0; i < N; i++) if (l[i]) g[i] = l[i];
  }

  const cx = 78, cy = 79;
  const hex = (r, k) => [cx + Math.cos(k * Math.PI / 3 - Math.PI / 2) * r, cy + Math.sin(k * Math.PI / 3 - Math.PI / 2) * r];
  const ring = r => [0, 1, 2, 3, 4, 5].map(k => hex(r, k));
  function shield() {
    F(E(cx, cy, 61, 61), "W", 3);
    F(E(cx, cy, 58, 58), (x, y) => {
      const a = Math.atan2(y - cy, x - cx);
      return clamp(0.34 + 0.34 * Math.cos(a - 0.9) + 0.22 * Math.sin(a * 4 + 1));
    }, 0);
    F(E(cx, cy, 49, 49), "W", 2);
    F(E(cx, cy, 45, 45), "K", 0);
    F(E(cx, cy, 43, 43), sph(cx, cy, 46, 46, 0.3, 0.92), 0);
    arc(cx, cy, 39, 39, 3.3, 4.5, "W", 2);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + Math.PI / 8;
      const x = Math.round(cx + Math.cos(a) * 53.5), y = Math.round(cy + Math.sin(a) * 53.5);
      F(E(x, y, 3.4, 3.4), sph(x, y, 4, 4, 0, 0.9), 1.6);
    }
    // 銀の爪と六角水晶
    for (let k = 0; k < 6; k++) {
      const a = hex(30, k), b = hex(43, k);
      F(C(a[0], a[1], b[0], b[1], 4.5, 2), "W", 2);
      ln(a[0], a[1], b[0], b[1], 0.5, 1);
    }
    F(P(ring(32)), "W", 3);
    F(P(ring(28)), "K", 0);
    const tone = [0.18, 0.55, 0.82, 0.68, 0.34, 0.04];
    for (let k = 0; k < 6; k++) F(P([hex(27, k), hex(27, k + 1), hex(13, k + 1), hex(13, k)]), tone[k], 0);
    for (let k = 0; k < 6; k++) {
      const a = hex(27, k), b = hex(13, k);
      ln(a[0], a[1], b[0], b[1], "W", 1);
    }
    F(P(ring(13)), lin(cx - 10, cy - 12, cx + 10, cy + 12, 0.02, 0.5), 1);
    path([hex(10, 4), hex(10, 5), hex(10, 0)], "W", 2);
  }
  function scene(f, p) {
    bake("shield", shield);
    // 表面を横切る魔法の膜
    const s = -70 + (f % 48) * 4.6;
    F(E(cx, cy, 60, 60), (x, y) => {
      const d = (x - cx) + (y - cy) * 0.7 - s;
      if (d > 0 && d < 9) return (x + y) % 2 && d > 6 ? null : "W";
      if (d >= -2 && d <= 0) return "K";
      if (d > 12 && d < 16) return "W";
      return null;
    }, 0);
    spark(104, 45, f % 24 < 14 ? 11 * Math.sin((f % 24) / 14 * Math.PI) : 0);
    spark(50, 110, 8 * Math.max(0, Math.sin(p * 2 + 3)));
    spark(70, 64, 6 * Math.max(0, Math.sin(p * 2)));
  }

  const FRAMES = 48;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_buckler_shield_mono;
},
function(){
const blooming_magnolia_twig_mono = (() => {
  // ふっくら白木蓮の枝　1-bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  // 先細りできる丸端の棒
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }];
  }
  function U(...l) {
    return [Math.min(...l.map(a => a[0])), Math.min(...l.map(a => a[1])), Math.max(...l.map(a => a[2])), Math.max(...l.map(a => a[3])),
      (x, y) => l.some(a => x >= a[0] - 1 && x <= a[2] + 1 && y >= a[1] - 1 && y <= a[3] + 1 && a[4](x, y))];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.28));
    F(P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), "W", 1.5);
    for (let i = -r; i <= r; i++) { px(x + i, y, "W"); px(x, y + i, "W"); }
  }
  function at(dx, dy, fn) {
    const a = OX, b = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = a; OY = b;
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 動かない部分は一度だけ描いて使い回す
  const layers = {};
  function bake(key, fn) {
    if (!layers[key]) {
      const keep = g.slice();
      g.fill(0);
      fn();
      layers[key] = g.slice();
      g.set(keep);
    }
    const l = layers[key];
    for (let i = 0; i < N; i++) if (l[i]) g[i] = l[i];
  }

  // 根元(x,y)から角度aへ伸びる花弁
  function petal(x, y, a, len, wid, dark) {
    const c = Math.cos(a), s = Math.sin(a), pts = [];
    const prof = [[0, 0.22], [0.25, 0.72], [0.52, 1], [0.78, 0.86], [0.93, 0.5], [1.02, 0]];
    for (const [t, w] of prof) pts.push([x + c * len * t - s * wid * w, y + s * len * t + c * wid * w]);
    for (let i = prof.length - 2; i >= 0; i--) {
      const [t, w] = prof[i];
      pts.push([x + c * len * t + s * wid * w, y + s * len * t - c * wid * w]);
    }
    F(P(pts), (X, Y) => {
      const d = ((X - x) * c + (Y - y) * s) / len;
      return clamp(dark * (1.5 - d * 2.3)) + (d < 0.6 && (X - x) * s - (Y - y) * c < -wid * 0.45 ? 0.18 : 0);
    }, 2);
    ln(x + c * len * 0.12, y + s * len * 0.12, x + c * len * 0.55, y + s * len * 0.55, 0.6, 1);
  }
  function bud(x, y, a, s) {
    petal(x, y, a, 27 * s, 11 * s, 0.15);
    petal(x, y, a - 0.22, 20 * s, 6 * s, 0.4);
    petal(x, y, a + 0.26, 18 * s, 5.5 * s, 0.55);
    F(E(x, y + 1, 6 * s, 5 * s), 0.75, 2);
  }
  function branch() {
    const bark = (x, y) => ((x * 3 + y * 5) % 17 < 3 ? "W" : 0.82);
    F(U(C(20, 140, 48, 116, 8, 6.5), C(48, 116, 70, 100, 6.5, 5), C(70, 100, 90, 82, 5, 4)), bark, 2);
    F(U(C(50, 114, 42, 92, 4.5, 3.4), C(42, 92, 44, 78, 3.4, 2.6)), bark, 2);
    F(U(C(70, 101, 96, 104, 3.6, 2.6), C(96, 104, 122, 104, 2.6, 2.2)), bark, 2);
    path([[24, 135], [48, 113], [68, 99], [86, 83]], "W", 2);
  }
  function scene(f, p) {
    const sw = Math.sin(p) * 2.4, sw2 = Math.sin(p - 1) * 1.8;
    bake("branch", branch);
    at(sw2 * 0.6, 0, () => bud(44, 76, -1.75, 1.15));
    at(sw2, 0, () => bud(124, 104, -0.7, 0.85));
    // 小さな葉
    petal(64, 104, 0.75, 21, 7, 0.75);
    at(sw, Math.sin(p * 2) * 0.8, () => {
      const x = 92, y = 76;
      petal(x, y, -2.95, 40, 15, 0.45);
      petal(x, y, -0.15, 40, 15, 0.45);
      petal(x, y, -2.2, 47, 17, 0.3);
      petal(x, y, -0.88, 46, 17, 0.3);
      petal(x, y, -1.55, 51, 16, 0.55);
      petal(x, y, -2.55, 30, 13, 0.3);
      petal(x, y, -0.5, 30, 13, 0.3);
      petal(x, y + 2, -1.9, 32, 14, 0.2);
      petal(x, y + 2, -1.18, 33, 13, 0.2);
      for (let k = -2; k <= 2; k++) {
        ln(x + k * 2, y - 4, x + k * 5, y - 14 + Math.abs(k) * 2, "K", 1);
        F(E(x + k * 5, y - 15 + Math.abs(k) * 2, 1.8, 2.2), 0.4, 1);
      }
      F(E(x, y + 3, 9, 6), hat(4, 1, 1, 2), 2);
    });
    // 香りの光粒
    const motes = [[24, 52, 0], [134, 44, 0.3], [126, 120, 0.55], [22, 98, 0.75], [62, 24, 0.15], [138, 78, 0.85]];
    for (const [x, y, d] of motes) {
      const t = (f / 48 + d) % 1;
      spark(x + Math.sin(t * 6.28) * 3, y - t * 10, 6 * Math.sin(t * Math.PI));
    }
  }

  const FRAMES = 48;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blooming_magnolia_twig_mono;
},
function(){
const wooden_mallet_chisel_mono = (() => {
  // 木彫りの丸槌とのみ　1-bit 12fps 24コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  function R(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return [x, y, x1, y1, (X, Y) => {
      if (X < x || X > x1 || Y < y || Y > y1) return false;
      const dx = Math.max(x + r - X, X - x1 + r, 0), dy = Math.max(y + r - Y, Y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.8;
    }];
  }
  // 先細りできる丸端の棒
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, t = "K", w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.28));
    F(P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), "W", 1.5);
    for (let i = -r; i <= r; i++) { px(x + i, y, "W"); px(x, y + i, "W"); }
  }
  function at(dx, dy, fn) {
    const a = OX, b = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = a; OY = b;
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 動かない部分は一度だけ描いて使い回す
  const layers = {};
  function bake(key, fn) {
    if (!layers[key]) {
      const keep = g.slice();
      g.fill(0);
      fn();
      layers[key] = g.slice();
      g.set(keep);
    }
    const l = layers[key];
    for (let i = 0; i < N; i++) if (l[i]) g[i] = l[i];
  }

  function block() {
    F(P([[14, 118], [96, 118], [108, 126], [26, 126]]), (x, y) => (mod(y * 3 + Math.round(Math.sin(x / 9) * 4), 11) < 2 ? 0.7 : 0.08), 2);
    F(R(26, 126, 83, 17), (x, y) => (mod(y + Math.round(Math.sin(x / 13) * 3), 6) === 0 ? "K" : 0.34), 2);
    F(P([[14, 118], [26, 126], [26, 142], [14, 134]]), 0.68, 2);
    for (const r of [6, 3.5, 1]) arc(20, 130, r * 0.6, r, 0, 6.29, "K", 1);
    F(E(84, 134, 4, 2.4), 0.75, 1);
  }
  function scene(f) {
    // 0..11 振り上げ、12で打撃、以降は反動で戻る
    const lift = f < 10 ? Math.sin(f / 10 * Math.PI / 2) : f < 12 ? 1 - (f - 9) / 3 : f < 20 ? 0 : (f - 20) / 14;
    const tap = f >= 12 && f < 15 ? 2 : 0;
    bake("block", block);
    at(tap * 0.5, tap, () => {
      // のみ: 刃先(34,121)から柄の頭(72,70)へ
      F(P([[29, 116], [44, 126], [56, 109], [46, 102]]), lin(34, 108, 52, 118, 0, 0.6), 2);
      ln(33, 117, 49, 104, "W", 2);
      ln(30, 117, 43, 126, "K", 2);
      F(C(50, 106, 56, 98, 6, 5), (x, y) => (mod(x * 4 + y * 3, 12) < 4 ? "K" : 0.2), 2);
      F(C(56, 98, 65, 86, 7.5, 8.5), (x, y) => clamp(((x - 60) * 0.8 + (y - 92) * 0.6) / 14 + 0.45) * 0.8, 2);
      ln(56, 94, 62, 85, "W", 2);
      F(C(63, 88, 67, 82, 10), 0.6, 2);
      F(E(68, 81, 11, 6, 0.64), "W", 2);
      F(E(68, 81, 6, 3, 0.64), 0.3, 1);
    });
    // 槌: 手元(124,75)を支点に回す
    const a = -2.85 + lift * 0.43;
    const hx = 124, hy = 75;
    const c = Math.cos(a), s = Math.sin(a);
    const q = (u, v) => [Math.round(hx + c * u - s * v), Math.round(hy + s * u + c * v)];
    const h0 = q(-8, 0), h1 = q(40, 0);
    F(C(h0[0], h0[1], h1[0], h1[1], 7, 5.5), (x, y) => clamp(((x - hx) * -s + (y - hy) * c) / 12 + 0.45) * 0.75, 2.5);
    const g0 = q(-5, 0), g1 = q(7, 0);
    F(C(g0[0], g0[1], g1[0], g1[1], 7.2), (x, y) => (mod(x + y * 2, 6) < 2 ? "K" : 0.25), 1);
    const corners = [[40, -20], [52, -23], [64, -20], [66, 0], [64, 21], [52, 23], [40, 21], [37, 0]].map(p => q(p[0], p[1]));
    F(P(corners), (x, y) => {
      const u = (x - hx) * c + (y - hy) * s, v = -(x - hx) * s + (y - hy) * c;
      const shade = clamp((u - 40) / 24);
      return mod(Math.round(v + Math.sin(u / 4) * 2), 9) === 0 ? 0.85 : 0.06 + shade * 0.6;
    }, 3);
    for (const u of [45, 59]) { const a0 = q(u, -21), a1 = q(u, 21); ln(a0[0], a0[1], a1[0], a1[1], "K", 3); }
    const cap = [[42, 21], [52, 24], [62, 21], [52, 17]].map(p => q(p[0], p[1]));
    F(P(cap), "W", 2);
    const cm = q(52, 20);
    F(E(cm[0], cm[1], 7, 3, a), 0.35, 1);
    // 打撃の火花と木くず
    if (f >= 12 && f < 17) {
      spark(50, 77, 12 - (f - 12));
      ln(46, 62, 37, 55, "K", 3);
      ln(52, 48, 47, 38, "K", 3);
    }
    const t = (f - 12 + 24) % 24;
    if (t < 14) {
      const chips = [[-1.6, -4.6, 0], [-0.7, -5.8, 1], [-2.3, -3.2, 2], [1.6, -3.4, 3]];
      for (const [vx, vy, k] of chips) {
        const x = 33 + vx * 0.6 * t, y = 115 + vy * t + t * t * 0.34;
        if (y > 125) continue;
        const r = t * 0.5 + k;
        F(P([[x + Math.cos(r) * 5, y + Math.sin(r) * 5], [x + Math.cos(r + 2.2) * 4, y + Math.sin(r + 2.2) * 4], [x + Math.cos(r + 4) * 3, y + Math.sin(r + 4) * 3]]), k % 2 ? 0.25 : "W", 1.6);
      }
    }
  }

  const FRAMES = 24;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_mallet_chisel_mono;
},
function(){
const acorn_cap_goblin_mono = (() => {
  // どんぐり帽子の小妖精　1-bit 12fps 24コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  function R(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return [x, y, x1, y1, (X, Y) => {
      if (X < x || X > x1 || Y < y || Y > y1) return false;
      const dx = Math.max(x + r - X, X - x1 + r, 0), dy = Math.max(y + r - Y, Y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.8;
    }];
  }
  // 先細りできる丸端の棒
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }];
  }
  function U(...l) {
    return [Math.min(...l.map(a => a[0])), Math.min(...l.map(a => a[1])), Math.max(...l.map(a => a[2])), Math.max(...l.map(a => a[3])),
      (x, y) => l.some(a => x >= a[0] - 1 && x <= a[2] + 1 && y >= a[1] - 1 && y <= a[3] + 1 && a[4](x, y))];
  }
  function I(a, b) {
    return [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, t = "K", w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.28));
    F(P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), "W", 1.5);
    for (let i = -r; i <= r; i++) { px(x + i, y, "W"); px(x, y + i, "W"); }
  }
  function at(dx, dy, fn) {
    const a = OX, b = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = a; OY = b;
  }
  // 左上光源の球面網点
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - 1.3 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }

  // うろこ状の殻斗
  function scales(x, y) {
    const row = Math.floor(y / 7), o = (row % 2) * 5;
    const u = mod(x + o, 10) - 5, v = mod(y, 7);
    const edge = 6 - u * u * 0.16;
    const shade = clamp(((x - 58) + (y - 40) * 0.8) / 70);
    if (v >= edge - 0.8 && v <= edge + 0.8) return "K";
    if (v < 2 && Math.abs(u) < 3) return shade * 0.5;
    return 0.3 + shade * 0.55;
  }
  function scene(f, p) {
    const t = (f % 24) / 24;
    const hop = Math.round(Math.max(0, Math.sin(t * Math.PI * 2 - 0.3)) * 8);
    const squash = t > 0.6 && t < 0.92 ? Math.round(Math.sin((t - 0.6) / 0.32 * Math.PI) * 4) : 0;
    F(E(78, 141, 38 - hop, 4), 0.5, 0);
    at(0, -hop, () => {
      // 足と胴
      for (const s of [-1, 1]) F(E(78 + s * 17, 135 - (hop > 3 ? 3 : 0), 12, 6), 0.7, 2.5);
      F(E(78, 112 + squash / 2, 30 + squash, 24 - squash / 2), sph(78, 112, 32, 26, 0.12, 0.75), 2.5);
      for (const [x, y] of [[62, 117], [70, 126], [85, 127], [94, 117], [78, 121]]) path([[x - 3, y - 2], [x, y + 1], [x + 3, y - 2]], "K", 1);
      const arm = hop > 4 ? -10 : 4;
      for (const s of [-1, 1]) {
        F(C(78 + s * 26, 108, 78 + s * 42, 110 + arm, 5, 4), 0.35, 2.5);
        F(E(78 + s * 43, 110 + arm, 5.5, 5.5), "W", 2);
      }
    });
    at(0, -hop + squash, () => {
      // 影の中の顔
      F(E(78, 85, 37, 23), "K", 2);
      F(E(78, 91, 31, 15), 0.86, 0);
      const blink = f === 17 || f === 18;
      for (const s of [-1, 1]) {
        const x = 78 + s * 15;
        if (blink) { ln(x - 8, 87, x + 8, 87, "W", 3); continue; }
        F(E(x, 87, 10, 9), "K", 1);
        F(E(x, 87, 8.5, 7.5), "W", 0);
        F(E(x - s * 1, 88, 3.4, 5), "K", 0);
        F(R(x - 4, 83, 3, 3), "W", 0);
      }
      path([[72, 100], [75, 102], [78, 100], [81, 102], [84, 100]], "W", 1);
    });
    at(0, -hop + squash * 2, () => {
      // 帽子
      const dome = I(E(78, 70, 49, 40), R(20, 20, 118, 53));
      F(U(dome, E(78, 71, 50, 9)), scales, 3);
      F(U(C(29, 72, 46, 77, 5.5), C(46, 77, 78, 80, 5.5), C(78, 80, 110, 77, 5.5), C(110, 77, 127, 72, 5.5)), (x, y) => ((x + (y >> 1)) % 6 < 2 ? "K" : clamp((x - 60) / 70) * 0.7), 2.5);
      arc(78, 68, 42, 32, 3.5, 4.3, "W", 3);
      F(U(C(79, 31, 81, 25, 6, 4.5), C(81, 25, 89, 21, 4.5, 3.5)), hat(5, 1, 1, 2, 0.2), 2.5);
      F(E(64, 31, 11, 5, 0.4), 0.25, 2);
      ln(56, 28, 72, 34, "K", 1);
    });
    if (t > 0.62 && t < 0.85) {
      for (const s of [-1, 1]) {
        const x = 78 + s * (44 + (t - 0.62) * 40);
        F(E(x, 137, 5, 3.5), "W", 1.5);
        F(E(x + s * 8, 132, 2.5, 2), "W", 1.2);
      }
    }
    spark(24, 46, 7 * Math.max(0, Math.sin(p)));
    spark(134, 36, 7 * Math.max(0, Math.sin(p + Math.PI)));
  }

  const FRAMES = 24;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return acorn_cap_goblin_mono;
},
function(){
const botanical_illustrator_mono = (() => {
  // 虫眼鏡とスケッチの植物画家　1-bit 12fps 24コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function P(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = null, xs = [];
    return [a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y;
        xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r;
    }];
  }
  function R(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return [x, y, x1, y1, (X, Y) => {
      if (X < x || X > x1 || Y < y || Y > y1) return false;
      const dx = Math.max(x + r - X, X - x1 + r, 0), dy = Math.max(y + r - Y, Y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.8;
    }];
  }
  // 先細りできる丸端の棒
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }];
  }
  function U(...l) {
    return [Math.min(...l.map(a => a[0])), Math.min(...l.map(a => a[1])), Math.max(...l.map(a => a[2])), Math.max(...l.map(a => a[3])),
      (x, y) => l.some(a => x >= a[0] - 1 && x <= a[2] + 1 && y >= a[1] - 1 && y <= a[3] + 1 && a[4](x, y))];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.28));
    F(P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), "W", 1.5);
    for (let i = -r; i <= r; i++) { px(x + i, y, "W"); px(x, y + i, "W"); }
  }
  function at(dx, dy, fn) {
    const a = OX, b = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = a; OY = b;
  }
  // 左上光源の球面網点
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - 1.3 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function hat(gap, kx, ky, w = 1, bg = "W") {
    return (x, y) => (mod(x * kx + y * ky, gap) < w ? "K" : typeof bg === "function" ? bg(x, y) : bg);
  }

  function flower(x, y) {
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + 0.2;
      F(E(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7.5, 6, a), lin(x, y, x + Math.cos(a) * 17, y + Math.sin(a) * 17, 0.92, 0.35), 1.8);
    }
    F(E(x, y, 6, 6), "W", 1.6);
    for (const [a, b] of [[-2, -2], [2, -1], [0, 2], [-3, 2], [3, 3]]) F(R(x + a, y + b, 2, 2), "K", 0);
  }
  function scene(f, p) {
    const bob = Math.round(Math.sin(p) * 1.3);
    at(0, bob, () => {
      // 胴とエプロン
      F(P([[52, 82], [96, 82], [112, 96], [116, 141], [34, 141], [38, 96]]), hat(6, 1, 1, 2, 0.12), 2.5);
      F(P([[57, 96], [91, 96], [97, 141], [51, 141]]), lin(60, 96, 100, 141, 0, 0.28), 2);
      path([[57, 96], [62, 83]], "K", 3);
      path([[91, 96], [86, 83]], "K", 3);
      F(R(62, 116, 25, 15, 3), 0.12, 1.5);
      ln(70, 110, 70, 119, "K", 3);
      ln(77, 112, 79, 119, "K", 2);
      // 首と顔
      F(R(68, 72, 13, 13), 0.2, 2);
      F(P([[66, 83], [74, 91], [82, 83]]), "W", 1.6);
      for (const s of [-1, 1]) F(C(74 + s * 22, 52, 74 + s * 25, 76, 8, 5), hat(4, 2 * s, 1, 1, 0.55), 2);
      F(E(74, 58, 22, 20), sph(74, 56, 30, 28, 0, 0.3), 2.5);
      F(P([[52, 44], [96, 44], [94, 55], [86, 47], [72, 52], [68, 46], [54, 56]]), hat(4, 1, 1, 1, 0.7), 1.5);
      const blink = f === 20;
      for (const x of [65, 84]) {
        if (blink) ln(x - 3, 62, x + 3, 62, "K", 2);
        else { F(E(x, 61, 2.6, 4), "K", 0); F(R(x - 2, 58, 2, 2), "W", 0); }
        for (let k = 0; k < 3; k++) ln(x - 5 + k * 4, 70, x - 7 + k * 4, 72, "K", 1);
      }
      path([[71, 69], [73, 71], [77, 71], [79, 69]], "K", 2);
      // 麦わら帽子
      F(E(74, 40, 45, 10), (x, y) => (mod(x + y * 3, 8) < 2 || mod(x - y * 3, 8) < 1 ? "K" : clamp((x - 60) / 60) * 0.4), 2.5);
      F(U(E(74, 26, 25, 15), R(49, 26, 51, 13)), (x, y) => (mod(x + y * 2, 7) === 0 || mod(x - y * 2, 7) === 0 ? "K" : sph(70, 26, 34, 24, 0, 0.55)(x, y)), 2.5);
      F(R(49, 32, 51, 7), 0.8, 1.5);
      ln(52, 34, 72, 34, "W", 1);
      F(P([[97, 34], [113, 29], [109, 36], [116, 42], [99, 39]]), 0.8, 1.6);
      // 花を持つ腕
      F(C(44, 98, 26, 108, 9, 6.5), hat(6, 1, 1, 2, 0.12), 2.5);
      path([[26, 112], [23, 90], [27, 74]], "K", 4);
      path([[26, 111], [23, 90], [27, 75]], "W", 1);
      F(E(21, 92, 8, 4, 0.6), 0.55, 2);
      flower(32 + Math.round(Math.sin(p) * 1.5), 66);
      F(E(25, 108, 7, 7), "W", 2.5);
      ln(21, 107, 29, 106, "K", 1);
    });
    at(-6, 0, () => sketchbook(f, bob));
    spark(132, 58, 8 * Math.max(0, Math.sin(p * 2)));
    spark(122, 74, 5 * Math.max(0, Math.sin(p * 2 + 2)));
  }
  function sketchbook(f, bob) {
    // 画帳
    F(P([[92, 98], [142, 94], [145, 137], [96, 141]]), "W", 2.5);
    F(P([[95, 101], [139, 98], [141, 133], [98, 137]]), "W", 1);
    for (let y = 101; y < 136; y += 6) F(E(94 + (y - 101) * 0.09, y, 2.6, 1.6), "K", 0);
    const sketch = [[118, 130], [119, 121], [117, 114], [111, 112], [112, 106], [118, 108], [121, 103], [125, 108], [131, 108], [128, 114], [120, 115], [119, 121], [126, 119], [131, 122], [125, 126], [118, 124]];
    const n = Math.min(sketch.length - 1, Math.floor(f / 1.3) + 1);
    path(sketch.slice(0, n + 1), "K", 2);
    ln(102, 130, 110, 129, "K", 1);
    ln(103, 133, 114, 132, "K", 1);
    // 筆を持つ手
    const tip = sketch[n];
    const hx = tip[0] + 9 + (f % 2), hy = tip[1] - 10;
    F(C(106, 96 + bob, hx + 4, hy + 2, 8, 5), hat(6, 1, 1, 2, 0.12), 2.5);
    ln(tip[0], tip[1], hx + 6, hy - 9, "K", 5);
    ln(tip[0] + 3, tip[1] - 3, hx + 6, hy - 9, "W", 1);
    F(E(tip[0] + 1, tip[1] - 1, 2, 2), "K", 0);
    F(E(hx, hy, 6.5, 6), "W", 2);
  }

  const FRAMES = 24;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return botanical_illustrator_mono;
},
function(){
const voice_memo_wave_pill_mono = (() => {
  // 音声メモの波形カプセル　1-bit 12fps 24コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const x = (i & 7) >> b & 1, y = (i >> 3) >> b & 1;
      v = v * 4 + ((x ^ y) * 2 + y);
    }
    BM[i] = (v + 0.5) / 64;
  }
  let OX = 0, OY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // t: "K" / "W" / 黒の網点濃度 0..1 / (x,y) => それら
  function col(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (t === null) return 0;
    return t > BM[(y & 7) * 8 + (x & 7)] ? 1 : 2;
  }
  function px(x, y, t = "K") {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    const c = col(t, x, y);
    if (c) g[Y * S + X] = c;
  }
  // 領域 [x0, y0, x1, y1, 判定] を黒ふち line px で塗る
  function F(a, t = "W", line = 2) {
    const list = [];
    for (let y = Math.floor(a[1]); y <= Math.ceil(a[3]); y++) {
      for (let x = Math.floor(a[0]); x <= Math.ceil(a[2]); x++) {
        const X = x + OX, Y = y + OY;
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || !a[4](x, y)) continue;
        msk[Y * S + X] = 1;
        list.push(x, y);
      }
    }
    if (line > 0) {
      const r = Math.ceil(line);
      for (let k = 0; k < list.length; k += 2) {
        const X = list[k] + OX, Y = list[k + 1] + OY, i = Y * S + X;
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let b = -r; b <= r; b++) {
          for (let c = -r; c <= r; c++) {
            const U = X + c, V = Y + b;
            if (c * c + b * b <= line * line + 0.3 && U > 0 && V > 0 && U < S - 1 && V < S - 1 && !msk[V * S + U]) g[V * S + U] = 1;
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = (y + OY) * S + x + OX;
      const c = col(t, x, y);
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }];
  }
  function R(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return [x, y, x1, y1, (X, Y) => {
      if (X < x || X > x1 || Y < y || Y > y1) return false;
      const dx = Math.max(x + r - X, X - x1 + r, 0), dy = Math.max(y + r - Y, Y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.8;
    }];
  }
  function ln(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = -Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
        if (w > 3 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        px(x + a + o, y + b + o, t);
      }
    }
  }
  function path(p, t = "K", w = 1) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, t = "K", w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  // 左上光源の球面網点
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp(1.05 - 1.3 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }

  function scene(f, p) {
    F(R(15, 46, 126, 64, 31), "W", 3);
    F(R(19, 50, 118, 56, 27), lin(0, 50, 0, 106, 0.15, 0.6), 1);
    F(R(22, 53, 112, 50, 24), (x, y) => (y < 58 ? 0.72 : y > 97 ? 0.75 : 0.9), 1.5);
    arc(41, 78, 20, 21, 2.7, 4.3, "W", 2);
    // 録音灯
    const on = f % 12 < 8;
    if (on) F(E(40, 78, 17, 17), 0.72, 0);
    F(E(40, 78, 13, 13), "W", 2);
    F(E(40, 78, 10, 10), "K", 0);
    F(E(40, 78, 7.5, 7.5), on ? sph(40, 78, 9, 9, 0, 0.7) : 0.75, 0);
    if (on) F(R(36, 74, 3, 3), "W", 0);
    // 五本の波形バー
    const amp = [[2, 0], [3, 2.1], [2, 4.2], [4, 1.1], [3, 3.3]];
    for (let k = 0; k < 5; k++) {
      const [m, o] = amp[k];
      const h = Math.round(8 + 13 * Math.abs(Math.sin(p * m / 2 + o)) + (k === 2 ? 3 : 0));
      const x = 64 + k * 14;
      F(R(x, 78 - h, 9, h * 2 + 1, 4), "W", 2);
      F(R(x + 5, 78 - h + 3, 3, h * 2 - 5, 1), 0.4, 0);
    }
    // 時間の点
    for (let k = 0; k < 8; k++) F(R(46 + k * 9, 116, 5, 5, 2), k <= Math.floor(f / 3) ? "K" : "W", 1.5);
    // 声の波紋
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 12) % 24) / 24;
      if (t > 0.8) continue;
      arc(78, 46, 14 + t * 26, 8 + t * 20, -2.2, -0.95, "K", 3);
    }
    F(E(78, 33, 3, 3), "W", 2);
  }

  const FRAMES = 24;
  const shots = []; // 一度描いたコマは再利用
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    let shot = shots[f];
    if (!shot) {
      g.fill(0);
      scene(f, f / FRAMES * Math.PI * 2);
      shot = shots[f] = g.slice();
    }
    for (let i = 0; i < N; i++) out[i] = shot[i] === 2 ? 0xfffbffff : shot[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return voice_memo_wave_pill_mono;
}
]);
