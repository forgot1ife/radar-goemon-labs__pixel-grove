window.pixelBatch("9691-mono",[
function(){
const body_happy_mouth_mono = (() => {
  // にっこり笑顔の口　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // d は黒の密度（0=白, 1=黒）
  const dit = (x, y, d) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const flat = d => (x, y) => dit(x, y, d);
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // ---- 形（領域） ----
  const reg = (x0, y0, x1, y1, f) => ({ x0, y0, x1, y1, f });
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return reg(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return reg(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.1;
    });
  }
  function poly(p) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const top = Math.floor(y0), rows = [];
    for (let y = top; y <= Math.ceil(y1); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[j][0] + (s - p[j][1]) * (p[i][0] - p[j][0]) / (p[i][1] - p[j][1]));
      }
      rows.push(xs.sort((a, b) => a - b));
    }
    return reg(x0, y0, x1, y1, (x, y) => {
      const r = rows[Math.round(y) - top];
      if (!r) return false;
      for (let i = 0; i + 1 < r.length; i += 2) if (x >= r[i] - 0.2 && x <= r[i + 1] + 0.2) return true;
      return false;
    });
  }
  function rrect(x, y, w, h, r) {
    return reg(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const ex = px - Math.max(x + r, Math.min(x + w - r, px)), ey = py - Math.max(y + r, Math.min(y + h - r, py));
      return ex * ex + ey * ey <= r * r + 0.1;
    });
  }
  function union(...a) {
    return reg(Math.min(...a.map(r => r.x0)), Math.min(...a.map(r => r.y0)), Math.max(...a.map(r => r.x1)), Math.max(...a.map(r => r.y1)), (x, y) => {
      for (let i = 0; i < a.length; i++) if (a[i].f(x, y)) return true;
      return false;
    });
  }
  const minus = (a, b) => reg(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y));
  const both = (a, b) => reg(Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1), (x, y) => a.f(x, y) && b.f(x, y));

  // 形の判定を一度だけ計算して、陰影の参照に使い回す
  function solid(r) {
    const m = new Uint8Array(N);
    for (let y = Math.max(1, Math.floor(r.y0)); y <= Math.min(S - 2, Math.ceil(r.y1)); y++) {
      for (let x = Math.max(1, Math.floor(r.x0)); x <= Math.min(S - 2, Math.ceil(r.x1)); x++) if (r.f(x, y)) m[y * S + x] = 1;
    }
    return reg(r.x0, r.y0, r.x1, r.y1, (x, y) => m[y * S + x] === 1);
  }

  // ---- 塗り ----
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 領域を黒い輪郭つきで塗る（fill: 1=黒 2=白 関数は0で素通し）
  function paint(r, fill = 2, line = 2) {
    const xa = Math.max(1, Math.floor(r.x0) - 1), ya = Math.max(1, Math.floor(r.y0) - 1);
    const xb = Math.min(S - 2, Math.ceil(r.x1) + 1), yb = Math.min(S - 2, Math.ceil(r.y1) + 1);
    if (xb < xa || yb < ya) return;
    const w = xb - xa + 3, h = yb - ya + 3, m = new Uint8Array(w * h);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (r.f(x, y)) m[(y - ya + 1) * w + x - xa + 1] = 1;
    if (line > 0) {
      const d = disc(line);
      for (let j = 1; j < h - 1; j++) {
        for (let i = 1; i < w - 1; i++) {
          const k = j * w + i;
          if (!m[k] || (m[k - 1] && m[k + 1] && m[k - w] && m[k + w])) continue;
          for (let n = 0; n < d.length; n++) {
            const a = i + d[n][0], b = j + d[n][1];
            if (a >= 0 && b >= 0 && a < w && b < h && m[b * w + a]) continue;
            dot(xa + a - 1, ya + b - 1, 1);
          }
        }
      }
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!m[(y - ya + 1) * w + x - xa + 1]) continue;
        const c = fn ? fill(x, y) : fill;
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 右下の縁へ網点の陰を落とす
  const rim = (r, dx, dy, base = 0, mid = 0.25, dark = 0.5) => (x, y) =>
    dit(x, y, !r.f(x + dx, y + dy) ? dark : !r.f(x + dx * 2, y + dy * 2) ? mid : base);
  // 左上からの光を受ける球面の網点
  const sphere = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return dit(x, y, lo + (hi - lo) * (1 - clamp(-0.45 * u - 0.6 * v + 0.66 * z)));
  };
  // 太さ w の折れ線（edge>0 で黒ふち）。keep(i) が偽の区間は描かない
  function path(p, w = 2, c = 1, edge = 0, keep) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const col = pass ? c : 1;
      for (let i = 1; i < p.length; i++) {
        if (keep && !keep(i)) continue;
        const h = (typeof w === "function" ? w(i) : w) / 2 + (pass ? 0 : edge);
        const s = cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h);
        for (let y = Math.floor(s.y0); y <= s.y1; y++) for (let x = Math.floor(s.x0); x <= s.x1; x++) if (s.f(x, y)) dot(x, y, col);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function star(cx, cy, R, r, rot = 0, n = 5, sy = 1) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const t = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      p.push([cx + Math.cos(t) * k, cy + Math.sin(t) * k * sy]);
    }
    return poly(p);
  }
  // 四方向の白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.26);
    paint(poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), 2, 2);
  }
  // at コマ目から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const u = (f - at + 48) % 48;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };
  const twinkle = (f, at, x, y, r = 8) => spark(x, y, r * pulse(f, at, 16));
  // 接地の網点影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1 && dit(x, y, d < 0.5 ? 0.5 : 0.25) === 1) dot(x, y, 1);
      }
    }
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  // lean: base の高さを支点に横へ傾ける
  function put(L, dx = 0, dy = 0, lean = 0, base = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (lean ? Math.round(lean * (base - y)) : 0), y + dy, L.c[k]);
    }
  }

  // 弾みながら大きく開く笑顔の口
  const quad = (a, b, c, n = 14) => bez(a, [a[0] + (b[0] - a[0]) * 2 / 3, a[1] + (b[1] - a[1]) * 2 / 3],
    [c[0] + (b[0] - c[0]) * 2 / 3, c[1] + (b[1] - c[1]) * 2 / 3], c, n);
  function mouth(open, dy) {
    const y = v => v + dy;
    const upper = bez([13, y(62)], [30, y(52)], [46, y(33)], [62, y(37)], 14)
      .concat(quad([62, y(37)], [71, y(39)], [78, y(47)], 6), quad([78, y(47)], [85, y(39)], [94, y(37)], 6),
        bez([94, y(37)], [110, y(33)], [126, y(52)], [143, y(62)], 14));
    const lower = bez([143, y(62)], [136, y(104 + open)], [112, y(133 + open)], [78, y(133 + open)], 18)
      .concat(bez([78, y(133 + open)], [44, y(133 + open)], [20, y(104 + open)], [13, y(62)], 18));
    const lips = poly(upper.concat(lower));
    paint(lips, (px, py) => {
      const v = py - dy;
      if (!lips.f(px + 5, py + 6)) return dit(px, py, 0.82);
      if (v < 62) return dit(px, py, 0.55 - clamp((56 - v) / 20) * 0.2);
      return dit(px, py, 0.4);
    }, 3);
    const top = quad([23, y(63)], [78, y(52)], [133, y(63)], 24);
    const under = bez([133, y(63)], [126, y(96 + open)], [108, y(117 + open)], [78, y(117 + open)], 16)
      .concat(bez([78, y(117 + open)], [48, y(117 + open)], [30, y(96 + open)], [23, y(63)], 16));
    const inner = poly(top.concat(under));
    paint(inner, 1, 2.5);
    // 上の歯
    const teeth = both(inner, poly(top.concat(quad([133, y(70)], [78, y(92)], [23, y(70)], 24))));
    paint(teeth, (px, py) => dit(px, py, !teeth.f(px, py + 4) ? 0.25 : 0), 1.5);
    for (const [x, len] of [[41, 7], [59, 13], [78, 18], [97, 13], [115, 7]]) {
      const t = (x - 23) / 110, y0 = y(63 - 22 * t * (1 - t));
      path([[x, y0 + 1], [x, y0 + len + 2]], 1.3);
    }
    // 舌
    const tongue = both(inner, ell(78, y(118 + open), 37, 24));
    paint(tongue, (px, py) => dit(px, py, !tongue.f(px - 4, py - 5) ? 0.15 : 0.45), 1.5);
    path(quad([78, y(99 + open)], [80, y(106 + open)], [78, y(114 + open)], 8), 1.6);
    path(quad([62, y(103 + open)], [67, y(98 + open)], [73, y(99 + open)], 6), 2.4, 2);
    // くちびるの照り
    path(quad([44, y(48)], [52, y(42)], [61, y(43)], 8), 4, 2, 0.8);
    path(quad([96, y(43)], [101, y(42)], [106, y(45)], 6), 3, 2, 0.8);
    path(quad([56, y(125 + open)], [70, y(128.5 + open)], [86, y(127 + open)], 10), 4, 2, 0.8);
    // 口角
    path(quad([13, y(53)], [7, y(62)], [13, y(73)], 8), 2.6);
    path(quad([143, y(53)], [149, y(62)], [143, y(73)], 8), 2.6);
  }
  function scene(f, a) {
    const hop = Math.abs(Math.sin(a));
    const open = Math.round(5 * hop), dy = -Math.round(6 * hop);
    put(layer("m" + open + "_" + dy, () => mouth(open, dy)));
    const balls = [[24, 30, 6, 0], [130, 24, 5, 1.6], [20, 124, 4.5, 3.1], [136, 122, 6, 4.7], [78, 19, 3.5, 2.3]];
    for (const [x, y, r, ph] of balls) {
      const by = y - Math.round(7 * Math.abs(Math.sin(a + ph)));
      paint(ell(x, by, r, r), sphere(x, by, r, r, 0, 0.9), 2);
    }
    twinkle(f, 6, 108, 22, 11);
    twinkle(f, 20, 44, 20, 10);
    twinkle(f, 32, 36, 136, 9);
    twinkle(f, 42, 116, 136, 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_happy_mouth_mono;
},
function(){
const body_peace_hand_mono = (() => {
  // ピースサインの手　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // d は黒の密度（0=白, 1=黒）
  const dit = (x, y, d) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const flat = d => (x, y) => dit(x, y, d);
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // ---- 形（領域） ----
  const reg = (x0, y0, x1, y1, f) => ({ x0, y0, x1, y1, f });
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return reg(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return reg(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.1;
    });
  }
  function poly(p) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const top = Math.floor(y0), rows = [];
    for (let y = top; y <= Math.ceil(y1); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[j][0] + (s - p[j][1]) * (p[i][0] - p[j][0]) / (p[i][1] - p[j][1]));
      }
      rows.push(xs.sort((a, b) => a - b));
    }
    return reg(x0, y0, x1, y1, (x, y) => {
      const r = rows[Math.round(y) - top];
      if (!r) return false;
      for (let i = 0; i + 1 < r.length; i += 2) if (x >= r[i] - 0.2 && x <= r[i + 1] + 0.2) return true;
      return false;
    });
  }
  function rrect(x, y, w, h, r) {
    return reg(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const ex = px - Math.max(x + r, Math.min(x + w - r, px)), ey = py - Math.max(y + r, Math.min(y + h - r, py));
      return ex * ex + ey * ey <= r * r + 0.1;
    });
  }
  function union(...a) {
    return reg(Math.min(...a.map(r => r.x0)), Math.min(...a.map(r => r.y0)), Math.max(...a.map(r => r.x1)), Math.max(...a.map(r => r.y1)), (x, y) => {
      for (let i = 0; i < a.length; i++) if (a[i].f(x, y)) return true;
      return false;
    });
  }
  const minus = (a, b) => reg(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y));
  const both = (a, b) => reg(Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1), (x, y) => a.f(x, y) && b.f(x, y));

  // 形の判定を一度だけ計算して、陰影の参照に使い回す
  function solid(r) {
    const m = new Uint8Array(N);
    for (let y = Math.max(1, Math.floor(r.y0)); y <= Math.min(S - 2, Math.ceil(r.y1)); y++) {
      for (let x = Math.max(1, Math.floor(r.x0)); x <= Math.min(S - 2, Math.ceil(r.x1)); x++) if (r.f(x, y)) m[y * S + x] = 1;
    }
    return reg(r.x0, r.y0, r.x1, r.y1, (x, y) => m[y * S + x] === 1);
  }

  // ---- 塗り ----
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 領域を黒い輪郭つきで塗る（fill: 1=黒 2=白 関数は0で素通し）
  function paint(r, fill = 2, line = 2) {
    const xa = Math.max(1, Math.floor(r.x0) - 1), ya = Math.max(1, Math.floor(r.y0) - 1);
    const xb = Math.min(S - 2, Math.ceil(r.x1) + 1), yb = Math.min(S - 2, Math.ceil(r.y1) + 1);
    if (xb < xa || yb < ya) return;
    const w = xb - xa + 3, h = yb - ya + 3, m = new Uint8Array(w * h);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (r.f(x, y)) m[(y - ya + 1) * w + x - xa + 1] = 1;
    if (line > 0) {
      const d = disc(line);
      for (let j = 1; j < h - 1; j++) {
        for (let i = 1; i < w - 1; i++) {
          const k = j * w + i;
          if (!m[k] || (m[k - 1] && m[k + 1] && m[k - w] && m[k + w])) continue;
          for (let n = 0; n < d.length; n++) {
            const a = i + d[n][0], b = j + d[n][1];
            if (a >= 0 && b >= 0 && a < w && b < h && m[b * w + a]) continue;
            dot(xa + a - 1, ya + b - 1, 1);
          }
        }
      }
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!m[(y - ya + 1) * w + x - xa + 1]) continue;
        const c = fn ? fill(x, y) : fill;
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 右下の縁へ網点の陰を落とす
  const rim = (r, dx, dy, base = 0, mid = 0.25, dark = 0.5) => (x, y) =>
    dit(x, y, !r.f(x + dx, y + dy) ? dark : !r.f(x + dx * 2, y + dy * 2) ? mid : base);
  // 左上からの光を受ける球面の網点
  const sphere = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return dit(x, y, lo + (hi - lo) * (1 - clamp(-0.45 * u - 0.6 * v + 0.66 * z)));
  };
  // 太さ w の折れ線（edge>0 で黒ふち）。keep(i) が偽の区間は描かない
  function path(p, w = 2, c = 1, edge = 0, keep) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const col = pass ? c : 1;
      for (let i = 1; i < p.length; i++) {
        if (keep && !keep(i)) continue;
        const h = (typeof w === "function" ? w(i) : w) / 2 + (pass ? 0 : edge);
        const s = cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h);
        for (let y = Math.floor(s.y0); y <= s.y1; y++) for (let x = Math.floor(s.x0); x <= s.x1; x++) if (s.f(x, y)) dot(x, y, col);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function star(cx, cy, R, r, rot = 0, n = 5, sy = 1) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const t = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      p.push([cx + Math.cos(t) * k, cy + Math.sin(t) * k * sy]);
    }
    return poly(p);
  }
  // 四方向の白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.26);
    paint(poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), 2, 2);
  }
  // at コマ目から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const u = (f - at + 48) % 48;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };
  const twinkle = (f, at, x, y, r = 8) => spark(x, y, r * pulse(f, at, 16));
  // 接地の網点影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1 && dit(x, y, d < 0.5 ? 0.5 : 0.25) === 1) dot(x, y, 1);
      }
    }
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  // lean: base の高さを支点に横へ傾ける
  function put(L, dx = 0, dy = 0, lean = 0, base = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (lean ? Math.round(lean * (base - y)) : 0), y + dy, L.c[k]);
    }
  }

  // V字の2本指が小さく開閉するピースサイン
  function scene(f, a) {
    const w = Math.round(3 * Math.sin(a * 2)), dy = Math.round(2 * Math.sin(a));
    const tipA = [45 - w, 28 + dy], tipB = [103 + w, 24 + dy];
    shadow(80, 142, 40, 5);
    const hand = solid(union(
      cap(66, 92 + dy, tipA[0], tipA[1], 13.5, 11.5),
      cap(86, 88 + dy, tipB[0], tipB[1], 13.5, 11.5),
      rrect(52, 80 + dy, 66, 44, 18),
      poly([[55, 108 + dy], [108, 106 + dy], [100, 132 + dy], [62, 132 + dy]])));
    paint(hand, (x, y) => {
      if (!hand.f(x + 5, y + 3)) return dit(x, y, 0.55);
      if (!hand.f(x + 9, y + 5)) return dit(x, y, 0.22);
      return 2;
    }, 3);
    // 指の関節しわと指の腹
    for (const [bx, by, t] of [[66, 92 + dy, tipA], [86, 88 + dy, tipB]]) {
      const ux = t[0] - bx, uy = t[1] - by, L = Math.hypot(ux, uy), nx = -uy / L, ny = ux / L;
      for (const s of [0.36, 0.66]) {
        const x = bx + ux * s, y = by + uy * s;
        path(bez([x - nx * 8, y - ny * 8], [x - nx * 3 - ux / L * 3, y - ny * 3 - uy / L * 3],
          [x + nx * 2 - ux / L * 3, y + ny * 2 - uy / L * 3], [x + nx * 6, y + ny * 6], 8), 1.4);
      }
      path([[t[0] - 5, t[1] + 3], [t[0] - 2, t[1] - 4]], 2, 1);
      dot(t[0] - 1, t[1] - 6, 1);
    }
    path(bez([74, 88 + dy], [75, 80 + dy], [74, 74 + dy], [72, 68 + dy], 8), 2);
    // 曲げた薬指と小指
    for (const [x0, y0, x1, y1, r] of [[101, 85, 102, 103, 10.5], [117, 95, 115, 110, 8]]) {
      const finger = solid(cap(x0, y0 + dy, x1, y1 + dy, r));
      paint(finger, rim(finger, 4, 3, 0, 0.25, 0.55), 2.5);
      path(arc(x0 + 1, y0 + 9 + dy, r * 0.65, 3.5, 0.4, 2.7, 8), 1.3);
    }
    const thumb = solid(union(cap(54, 112 + dy, 74, 104 + dy, 14, 12), cap(74, 104 + dy, 97, 97 + dy, 12, 9.5)));
    paint(thumb, rim(thumb, 2, 5, 0, 0.25, 0.55), 2.8);
    paint(ell(93, 96 + dy, 7, 5, -0.28), (x, y) => (x + y > 93 + 98 + dy ? dit(x, y, 0.3) : 2), 1.4);
    path(bez([68, 100 + dy], [72, 104 + dy], [73, 109 + dy], [70, 114 + dy], 8), 1.4);
    path(bez([60, 98 + dy], [66, 90 + dy], [78, 88 + dy], [84, 90 + dy], 8), 1.4);
    // そで口
    paint(rrect(52, 127 + dy, 58, 14, 5), (x, y) => {
      if (y < 131 + dy) return 2;
      return (x - 52) % 9 < 2 ? 1 : dit(x, y, 0.3 + 0.45 * clamp((x - 70) / 40));
    }, 3);
    paint(ell(65, 135 + dy, 2.6, 2.6), 2, 1.5);
    twinkle(f, 3, 74, 24, 11);
    twinkle(f, 16, 128, 46, 10);
    twinkle(f, 29, 26, 62, 10);
    twinkle(f, 38, 132, 128, 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_peace_hand_mono;
},
function(){
const body_ok_hand_mono = (() => {
  // オッケーサイン　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // d は黒の密度（0=白, 1=黒）
  const dit = (x, y, d) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const flat = d => (x, y) => dit(x, y, d);
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // ---- 形（領域） ----
  const reg = (x0, y0, x1, y1, f) => ({ x0, y0, x1, y1, f });
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return reg(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return reg(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.1;
    });
  }
  function poly(p) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const top = Math.floor(y0), rows = [];
    for (let y = top; y <= Math.ceil(y1); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[j][0] + (s - p[j][1]) * (p[i][0] - p[j][0]) / (p[i][1] - p[j][1]));
      }
      rows.push(xs.sort((a, b) => a - b));
    }
    return reg(x0, y0, x1, y1, (x, y) => {
      const r = rows[Math.round(y) - top];
      if (!r) return false;
      for (let i = 0; i + 1 < r.length; i += 2) if (x >= r[i] - 0.2 && x <= r[i + 1] + 0.2) return true;
      return false;
    });
  }
  function rrect(x, y, w, h, r) {
    return reg(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const ex = px - Math.max(x + r, Math.min(x + w - r, px)), ey = py - Math.max(y + r, Math.min(y + h - r, py));
      return ex * ex + ey * ey <= r * r + 0.1;
    });
  }
  function union(...a) {
    return reg(Math.min(...a.map(r => r.x0)), Math.min(...a.map(r => r.y0)), Math.max(...a.map(r => r.x1)), Math.max(...a.map(r => r.y1)), (x, y) => {
      for (let i = 0; i < a.length; i++) if (a[i].f(x, y)) return true;
      return false;
    });
  }
  const minus = (a, b) => reg(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y));
  const both = (a, b) => reg(Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1), (x, y) => a.f(x, y) && b.f(x, y));

  // 形の判定を一度だけ計算して、陰影の参照に使い回す
  function solid(r) {
    const m = new Uint8Array(N);
    for (let y = Math.max(1, Math.floor(r.y0)); y <= Math.min(S - 2, Math.ceil(r.y1)); y++) {
      for (let x = Math.max(1, Math.floor(r.x0)); x <= Math.min(S - 2, Math.ceil(r.x1)); x++) if (r.f(x, y)) m[y * S + x] = 1;
    }
    return reg(r.x0, r.y0, r.x1, r.y1, (x, y) => m[y * S + x] === 1);
  }

  // ---- 塗り ----
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 領域を黒い輪郭つきで塗る（fill: 1=黒 2=白 関数は0で素通し）
  function paint(r, fill = 2, line = 2) {
    const xa = Math.max(1, Math.floor(r.x0) - 1), ya = Math.max(1, Math.floor(r.y0) - 1);
    const xb = Math.min(S - 2, Math.ceil(r.x1) + 1), yb = Math.min(S - 2, Math.ceil(r.y1) + 1);
    if (xb < xa || yb < ya) return;
    const w = xb - xa + 3, h = yb - ya + 3, m = new Uint8Array(w * h);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (r.f(x, y)) m[(y - ya + 1) * w + x - xa + 1] = 1;
    if (line > 0) {
      const d = disc(line);
      for (let j = 1; j < h - 1; j++) {
        for (let i = 1; i < w - 1; i++) {
          const k = j * w + i;
          if (!m[k] || (m[k - 1] && m[k + 1] && m[k - w] && m[k + w])) continue;
          for (let n = 0; n < d.length; n++) {
            const a = i + d[n][0], b = j + d[n][1];
            if (a >= 0 && b >= 0 && a < w && b < h && m[b * w + a]) continue;
            dot(xa + a - 1, ya + b - 1, 1);
          }
        }
      }
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!m[(y - ya + 1) * w + x - xa + 1]) continue;
        const c = fn ? fill(x, y) : fill;
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 右下の縁へ網点の陰を落とす
  const rim = (r, dx, dy, base = 0, mid = 0.25, dark = 0.5) => (x, y) =>
    dit(x, y, !r.f(x + dx, y + dy) ? dark : !r.f(x + dx * 2, y + dy * 2) ? mid : base);
  // 左上からの光を受ける球面の網点
  const sphere = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return dit(x, y, lo + (hi - lo) * (1 - clamp(-0.45 * u - 0.6 * v + 0.66 * z)));
  };
  // 太さ w の折れ線（edge>0 で黒ふち）。keep(i) が偽の区間は描かない
  function path(p, w = 2, c = 1, edge = 0, keep) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const col = pass ? c : 1;
      for (let i = 1; i < p.length; i++) {
        if (keep && !keep(i)) continue;
        const h = (typeof w === "function" ? w(i) : w) / 2 + (pass ? 0 : edge);
        const s = cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h);
        for (let y = Math.floor(s.y0); y <= s.y1; y++) for (let x = Math.floor(s.x0); x <= s.x1; x++) if (s.f(x, y)) dot(x, y, col);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function star(cx, cy, R, r, rot = 0, n = 5, sy = 1) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const t = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      p.push([cx + Math.cos(t) * k, cy + Math.sin(t) * k * sy]);
    }
    return poly(p);
  }
  // 四方向の白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.26);
    paint(poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), 2, 2);
  }
  // at コマ目から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const u = (f - at + 48) % 48;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };
  const twinkle = (f, at, x, y, r = 8) => spark(x, y, r * pulse(f, at, 16));
  // 接地の網点影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1 && dit(x, y, d < 0.5 ? 0.5 : 0.25) === 1) dot(x, y, 1);
      }
    }
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  // lean: base の高さを支点に横へ傾ける
  function put(L, dx = 0, dy = 0, lean = 0, base = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (lean ? Math.round(lean * (base - y)) : 0), y + dy, L.c[k]);
    }
  }

  // 親指と人差し指の輪。輪の上を光がめぐる
  function scene(f, a) {
    const dy = -Math.round(4 * Math.abs(Math.sin(a)));
    const skin = (r, deep = 0.55) => (x, y) => {
      if (!r.f(x + 4, y + 3)) return dit(x, y, deep);
      if (!r.f(x + 8, y + 6)) return dit(x, y, 0.2);
      return 2;
    };
    shadow(82, 143, 36, 5);
    for (const [x0, y0, x1, y1, r0, r1] of [[94, 100, 133, 62, 12, 9], [90, 92, 116, 36, 12.5, 10], [78, 86, 90, 26, 13, 10.5]]) {
      const finger = solid(cap(x0, y0 + dy, x1, y1 + dy, r0, r1));
      paint(finger, skin(finger), 3);
      const ux = x1 - x0, uy = y1 - y0, L = Math.hypot(ux, uy);
      for (const s of [0.48, 0.73]) {
        const x = x0 + ux * s, y = y0 + uy * s + dy, nx = -uy / L, ny = ux / L;
        path(bez([x - nx * 6, y - ny * 6], [x - nx * 2 - ux / L * 3, y - ny * 2 - uy / L * 3],
          [x + nx * 2 - ux / L * 3, y + ny * 2 - uy / L * 3], [x + nx * 5, y + ny * 5], 8), 1.4);
      }
      path([[x1 - 5, y1 + dy + 1], [x1 - 1, y1 + dy - 4]], 1.6);
    }
    const hole = ell(52, 76 + dy, 16, 15, 0.3);
    const ring = ell(52, 76 + dy, 33, 31, 0.3);
    const palm = union(ring, ell(80, 101 + dy, 30, 27),
      cap(58, 92 + dy, 80, 112 + dy, 17, 18),
      poly([[62, 110 + dy], [104, 108 + dy], [100, 132 + dy], [68, 132 + dy]]));
    const whole = solid(minus(palm, hole));
    paint(whole, skin(whole), 3);
    // 親指と人差し指の境目、指先の合わせ目
    path(bez([66, 86 + dy], [74, 90 + dy], [82, 92 + dy], [92, 90 + dy], 10), 2);
    path(bez([64, 66 + dy], [70, 62 + dy], [74, 62 + dy], [80, 64 + dy], 8), 1.4);
    path([[20, 68 + dy], [28, 71 + dy], [37, 73 + dy]], 2.6);
    path(bez([30, 92 + dy], [36, 92 + dy], [38, 90 + dy], [40, 87 + dy], 6), 1.4);
    path(bez([66, 108 + dy], [74, 104 + dy], [82, 106 + dy], [88, 112 + dy], 8), 1.4);
    paint(ell(28, 62 + dy, 5.5, 7, 0.45), flat(0.14), 1.4);
    paint(ell(27, 80 + dy, 6, 7, -0.55), flat(0.14), 1.4);
    path(arc(52, 76 + dy, 27, 25, 3.75, 4.5, 10), 1.3);
    // そで口
    paint(rrect(61, 126 + dy, 46, 16, 5), (x, y) => {
      if (y < 130 + dy) return 2;
      return (x + y - dy) % 7 < 2 ? 2 : dit(x, y, 0.72);
    }, 3);
    paint(ell(72, 135 + dy, 2.6, 2.6), 2, 1.5);
    const t = a - Math.PI / 2;
    const gx = 52 + 24 * Math.cos(t), gy = 76 + dy + 23 * Math.sin(t);
    spark(gx, gy, 9);
    twinkle(f, 8, 26, 28, 10);
    twinkle(f, 22, 138, 100, 9);
    twinkle(f, 36, 60, 24, 9);
    twinkle(f, 42, 26, 122, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_ok_hand_mono;
},
function(){
const body_fist_bump_mono = (() => {
  // グーの握りこぶし　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // d は黒の密度（0=白, 1=黒）
  const dit = (x, y, d) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const flat = d => (x, y) => dit(x, y, d);
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // ---- 形（領域） ----
  const reg = (x0, y0, x1, y1, f) => ({ x0, y0, x1, y1, f });
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return reg(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return reg(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.1;
    });
  }
  function poly(p) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const top = Math.floor(y0), rows = [];
    for (let y = top; y <= Math.ceil(y1); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[j][0] + (s - p[j][1]) * (p[i][0] - p[j][0]) / (p[i][1] - p[j][1]));
      }
      rows.push(xs.sort((a, b) => a - b));
    }
    return reg(x0, y0, x1, y1, (x, y) => {
      const r = rows[Math.round(y) - top];
      if (!r) return false;
      for (let i = 0; i + 1 < r.length; i += 2) if (x >= r[i] - 0.2 && x <= r[i + 1] + 0.2) return true;
      return false;
    });
  }
  function rrect(x, y, w, h, r) {
    return reg(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const ex = px - Math.max(x + r, Math.min(x + w - r, px)), ey = py - Math.max(y + r, Math.min(y + h - r, py));
      return ex * ex + ey * ey <= r * r + 0.1;
    });
  }
  function union(...a) {
    return reg(Math.min(...a.map(r => r.x0)), Math.min(...a.map(r => r.y0)), Math.max(...a.map(r => r.x1)), Math.max(...a.map(r => r.y1)), (x, y) => {
      for (let i = 0; i < a.length; i++) if (a[i].f(x, y)) return true;
      return false;
    });
  }
  const minus = (a, b) => reg(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y));
  const both = (a, b) => reg(Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1), (x, y) => a.f(x, y) && b.f(x, y));

  // 形の判定を一度だけ計算して、陰影の参照に使い回す
  function solid(r) {
    const m = new Uint8Array(N);
    for (let y = Math.max(1, Math.floor(r.y0)); y <= Math.min(S - 2, Math.ceil(r.y1)); y++) {
      for (let x = Math.max(1, Math.floor(r.x0)); x <= Math.min(S - 2, Math.ceil(r.x1)); x++) if (r.f(x, y)) m[y * S + x] = 1;
    }
    return reg(r.x0, r.y0, r.x1, r.y1, (x, y) => m[y * S + x] === 1);
  }

  // ---- 塗り ----
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 領域を黒い輪郭つきで塗る（fill: 1=黒 2=白 関数は0で素通し）
  function paint(r, fill = 2, line = 2) {
    const xa = Math.max(1, Math.floor(r.x0) - 1), ya = Math.max(1, Math.floor(r.y0) - 1);
    const xb = Math.min(S - 2, Math.ceil(r.x1) + 1), yb = Math.min(S - 2, Math.ceil(r.y1) + 1);
    if (xb < xa || yb < ya) return;
    const w = xb - xa + 3, h = yb - ya + 3, m = new Uint8Array(w * h);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (r.f(x, y)) m[(y - ya + 1) * w + x - xa + 1] = 1;
    if (line > 0) {
      const d = disc(line);
      for (let j = 1; j < h - 1; j++) {
        for (let i = 1; i < w - 1; i++) {
          const k = j * w + i;
          if (!m[k] || (m[k - 1] && m[k + 1] && m[k - w] && m[k + w])) continue;
          for (let n = 0; n < d.length; n++) {
            const a = i + d[n][0], b = j + d[n][1];
            if (a >= 0 && b >= 0 && a < w && b < h && m[b * w + a]) continue;
            dot(xa + a - 1, ya + b - 1, 1);
          }
        }
      }
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!m[(y - ya + 1) * w + x - xa + 1]) continue;
        const c = fn ? fill(x, y) : fill;
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 右下の縁へ網点の陰を落とす
  const rim = (r, dx, dy, base = 0, mid = 0.25, dark = 0.5) => (x, y) =>
    dit(x, y, !r.f(x + dx, y + dy) ? dark : !r.f(x + dx * 2, y + dy * 2) ? mid : base);
  // 左上からの光を受ける球面の網点
  const sphere = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return dit(x, y, lo + (hi - lo) * (1 - clamp(-0.45 * u - 0.6 * v + 0.66 * z)));
  };
  // 太さ w の折れ線（edge>0 で黒ふち）。keep(i) が偽の区間は描かない
  function path(p, w = 2, c = 1, edge = 0, keep) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const col = pass ? c : 1;
      for (let i = 1; i < p.length; i++) {
        if (keep && !keep(i)) continue;
        const h = (typeof w === "function" ? w(i) : w) / 2 + (pass ? 0 : edge);
        const s = cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h);
        for (let y = Math.floor(s.y0); y <= s.y1; y++) for (let x = Math.floor(s.x0); x <= s.x1; x++) if (s.f(x, y)) dot(x, y, col);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function star(cx, cy, R, r, rot = 0, n = 5, sy = 1) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const t = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      p.push([cx + Math.cos(t) * k, cy + Math.sin(t) * k * sy]);
    }
    return poly(p);
  }
  // 四方向の白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.26);
    paint(poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), 2, 2);
  }
  // at コマ目から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const u = (f - at + 48) % 48;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };
  const twinkle = (f, at, x, y, r = 8) => spark(x, y, r * pulse(f, at, 16));
  // 接地の網点影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1 && dit(x, y, d < 0.5 ? 0.5 : 0.25) === 1) dot(x, y, 1);
      }
    }
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  // lean: base の高さを支点に横へ傾ける
  function put(L, dx = 0, dy = 0, lean = 0, base = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (lean ? Math.round(lean * (base - y)) : 0), y + dy, L.c[k]);
    }
  }

  // 正面からぐっと突き出す握りこぶし
  function fist(s) {
    const X = x => 78 + (x - 78) * s, Y = y => 82 + (y - 82) * s;
    const soft = (r, deep = 0.6) => (x, y) => {
      if (!r.f(x + 4, y + 4)) return dit(x, y, deep);
      if (!r.f(x + 8, y + 8)) return dit(x, y, 0.22);
      return 2;
    };
    const wrist = poly([[X(50), Y(104)], [X(108), Y(104)], [X(104), Y(132)], [X(52), Y(132)]]);
    paint(wrist, soft(wrist, 0.5), 3);
    paint(rrect(X(46), Y(124), 66 * s, 19 * s, 5), (x, y) => {
      if (y < Y(129)) return dit(x, y, x > X(98) ? 0.3 : 0);
      return (x - Math.round(X(46))) % 8 < 2 ? 1 : dit(x, y, 0.4 + 0.45 * clamp((x - X(68)) / 40));
    }, 3);
    const palm = rrect(X(30), Y(62), 94 * s, 52 * s, 22 * s);
    paint(palm, soft(palm), 3);
    for (const [x, top, bottom, r] of [[111, 56, 86, 12], [91, 45, 88, 12.5], [68, 42, 90, 12.5], [45, 48, 86, 12]]) {
      const finger = cap(X(x), Y(top), X(x), Y(bottom), r * s);
      paint(finger, (px, py) => {
        if (!finger.f(px + 4, py + 2)) return dit(px, py, 0.6);
        if (!finger.f(px + 8, py + 4)) return dit(px, py, 0.24);
        if (py > Y(73)) return dit(px, py, py < Y(79) ? 0.42 : 0.1);
        return py > Y(66) ? dit(px, py, 0.08) : 2;
      }, 3);
      // こぶし山のしわと第二関節
      path(bez([X(x - 8), Y(70)], [X(x - 3), Y(74)], [X(x + 3), Y(74)], [X(x + 8), Y(70)], 8), 2);
      path(arc(X(x - 1), Y(top + 4), 7 * s, 6 * s, 3.5, 4.9, 8), 1.3);
      path(arc(X(x), Y(63), 6 * s, 3, 0.5, 2.6, 6), 1.2);
    }
    const thumb = union(cap(X(36), Y(92), X(62), Y(103), 15 * s, 14 * s), cap(X(62), Y(103), X(94), Y(100), 14 * s, 11 * s));
    paint(thumb, soft(thumb), 3);
    paint(ell(X(90), Y(98), 9 * s, 7 * s, -0.15), (x, y) => (x + y > X(90) + Y(99) ? dit(x, y, 0.3) : 2), 1.5);
    path(bez([X(62), Y(92)], [X(66), Y(97)], [X(66), Y(103)], [X(62), Y(108)], 8), 1.4);
    path(bez([X(40), Y(82)], [X(50), Y(88)], [X(60), Y(90)], [X(70), Y(89)], 8), 1.4);
  }
  function scene(f, a) {
    // 突き出し → 静止 → 後ろへ溜め
    const u = (f + 4) % 24, hit = u < 10 ? Math.sin(Math.PI * u / 10) : 0;
    const lv = u > 13 ? -Math.round(2.4 * Math.sin(Math.PI * (u - 13) / 11)) : Math.round(hit * 5);
    shadow(78, 145, 34 + lv * 2, 4);
    if (lv >= 2) {
      const k = hit;
      for (const t of [-2.75, -2.3, -1.9, -1.57, -1.24, -0.84, -0.39, 0.12, 3.02]) {
        const c = Math.cos(t), s = Math.sin(t), r0 = 59 - 4 * k, r1 = 60 + 7 * k;
        path([[78 + c * r0, 80 + s * r0], [78 + c * r1, 80 + s * r1]], 3, 2, 1.6);
      }
    }
    put(layer("f" + lv, () => fist(0.95 + lv * 0.018)));
    const flash = lv >= 2 ? 0 : 1;
    spark(24, 30, 13 * hit);
    spark(134, 34, 11 * hit);
    spark(136, 116, 9 * hit);
    if (flash) {
      twinkle(f, 16, 126, 24, 8);
      twinkle(f, 40, 22, 120, 8);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_fist_bump_mono;
},
function(){
const body_nose_breathe_mono = (() => {
  // すーっと息を吸う　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // d は黒の密度（0=白, 1=黒）
  const dit = (x, y, d) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const flat = d => (x, y) => dit(x, y, d);
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // ---- 形（領域） ----
  const reg = (x0, y0, x1, y1, f) => ({ x0, y0, x1, y1, f });
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return reg(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return reg(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.1;
    });
  }
  function poly(p) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const top = Math.floor(y0), rows = [];
    for (let y = top; y <= Math.ceil(y1); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[j][0] + (s - p[j][1]) * (p[i][0] - p[j][0]) / (p[i][1] - p[j][1]));
      }
      rows.push(xs.sort((a, b) => a - b));
    }
    return reg(x0, y0, x1, y1, (x, y) => {
      const r = rows[Math.round(y) - top];
      if (!r) return false;
      for (let i = 0; i + 1 < r.length; i += 2) if (x >= r[i] - 0.2 && x <= r[i + 1] + 0.2) return true;
      return false;
    });
  }
  function rrect(x, y, w, h, r) {
    return reg(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const ex = px - Math.max(x + r, Math.min(x + w - r, px)), ey = py - Math.max(y + r, Math.min(y + h - r, py));
      return ex * ex + ey * ey <= r * r + 0.1;
    });
  }
  function union(...a) {
    return reg(Math.min(...a.map(r => r.x0)), Math.min(...a.map(r => r.y0)), Math.max(...a.map(r => r.x1)), Math.max(...a.map(r => r.y1)), (x, y) => {
      for (let i = 0; i < a.length; i++) if (a[i].f(x, y)) return true;
      return false;
    });
  }
  const minus = (a, b) => reg(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y));
  const both = (a, b) => reg(Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1), (x, y) => a.f(x, y) && b.f(x, y));

  // 形の判定を一度だけ計算して、陰影の参照に使い回す
  function solid(r) {
    const m = new Uint8Array(N);
    for (let y = Math.max(1, Math.floor(r.y0)); y <= Math.min(S - 2, Math.ceil(r.y1)); y++) {
      for (let x = Math.max(1, Math.floor(r.x0)); x <= Math.min(S - 2, Math.ceil(r.x1)); x++) if (r.f(x, y)) m[y * S + x] = 1;
    }
    return reg(r.x0, r.y0, r.x1, r.y1, (x, y) => m[y * S + x] === 1);
  }

  // ---- 塗り ----
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 領域を黒い輪郭つきで塗る（fill: 1=黒 2=白 関数は0で素通し）
  function paint(r, fill = 2, line = 2) {
    const xa = Math.max(1, Math.floor(r.x0) - 1), ya = Math.max(1, Math.floor(r.y0) - 1);
    const xb = Math.min(S - 2, Math.ceil(r.x1) + 1), yb = Math.min(S - 2, Math.ceil(r.y1) + 1);
    if (xb < xa || yb < ya) return;
    const w = xb - xa + 3, h = yb - ya + 3, m = new Uint8Array(w * h);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (r.f(x, y)) m[(y - ya + 1) * w + x - xa + 1] = 1;
    if (line > 0) {
      const d = disc(line);
      for (let j = 1; j < h - 1; j++) {
        for (let i = 1; i < w - 1; i++) {
          const k = j * w + i;
          if (!m[k] || (m[k - 1] && m[k + 1] && m[k - w] && m[k + w])) continue;
          for (let n = 0; n < d.length; n++) {
            const a = i + d[n][0], b = j + d[n][1];
            if (a >= 0 && b >= 0 && a < w && b < h && m[b * w + a]) continue;
            dot(xa + a - 1, ya + b - 1, 1);
          }
        }
      }
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!m[(y - ya + 1) * w + x - xa + 1]) continue;
        const c = fn ? fill(x, y) : fill;
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 右下の縁へ網点の陰を落とす
  const rim = (r, dx, dy, base = 0, mid = 0.25, dark = 0.5) => (x, y) =>
    dit(x, y, !r.f(x + dx, y + dy) ? dark : !r.f(x + dx * 2, y + dy * 2) ? mid : base);
  // 左上からの光を受ける球面の網点
  const sphere = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return dit(x, y, lo + (hi - lo) * (1 - clamp(-0.45 * u - 0.6 * v + 0.66 * z)));
  };
  // 太さ w の折れ線（edge>0 で黒ふち）。keep(i) が偽の区間は描かない
  function path(p, w = 2, c = 1, edge = 0, keep) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const col = pass ? c : 1;
      for (let i = 1; i < p.length; i++) {
        if (keep && !keep(i)) continue;
        const h = (typeof w === "function" ? w(i) : w) / 2 + (pass ? 0 : edge);
        const s = cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h);
        for (let y = Math.floor(s.y0); y <= s.y1; y++) for (let x = Math.floor(s.x0); x <= s.x1; x++) if (s.f(x, y)) dot(x, y, col);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function star(cx, cy, R, r, rot = 0, n = 5, sy = 1) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const t = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      p.push([cx + Math.cos(t) * k, cy + Math.sin(t) * k * sy]);
    }
    return poly(p);
  }
  // 四方向の白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.26);
    paint(poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), 2, 2);
  }
  // at コマ目から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const u = (f - at + 48) % 48;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };
  const twinkle = (f, at, x, y, r = 8) => spark(x, y, r * pulse(f, at, 16));
  // 接地の網点影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1 && dit(x, y, d < 0.5 ? 0.5 : 0.25) === 1) dot(x, y, 1);
      }
    }
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  // lean: base の高さを支点に横へ傾ける
  function put(L, dx = 0, dy = 0, lean = 0, base = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (lean ? Math.round(lean * (base - y)) : 0), y + dy, L.c[k]);
    }
  }

  // 目を閉じた横顔へ、清浄な空気の筋が流れ込む
  function smooth(p, n = 6) {
    const out = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length], d = p[(i + 2) % p.length];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    return out;
  }
  function shirt() {
    const s = poly(smooth([[18, 144], [21, 131], [36, 122], [52, 118], [74, 122], [90, 129], [97, 144], [60, 145]]));
    paint(s, (x, y) => {
      if (!s.f(x - 4, y - 4)) return dit(x, y, 0.35);
      return (x + y * 2) % 11 === 0 ? 2 : dit(x, y, 0.62);
    }, 3);
    path(bez([46, 120], [52, 134], [70, 134], [78, 124], 12), 4, 2, 1.4);
  }
  function head() {
    const face = poly(smooth([[60, 26], [80, 30], [89, 42], [90, 54], [89, 61], [95, 70], [107, 81], [105, 86], [95, 88],
      [97, 94], [93, 98], [96, 103], [92, 108], [94, 115], [88, 121], [76, 122], [70, 126], [72, 134], [62, 139], [47, 134], [46, 118], [36, 96], [34, 60]], 5));
    paint(face, (x, y) => {
      if (y > 117 && x < 76 && y < 127 + (76 - x) * 0.2) return dit(x, y, 0.35);
      if (!face.f(x - 4, y + 4)) return dit(x, y, 0.18);
      return 2;
    }, 3);
    const hair = poly(smooth([[89, 46], [88, 31], [76, 19], [56, 14], [36, 19], [22, 33], [15, 55], [17, 78], [19, 96], [27, 109], [40, 113], [50, 108],
      [46, 97], [52, 88], [45, 74], [50, 67], [58, 70], [60, 60], [59, 51], [68, 45], [78, 40], [84, 47]], 5));
    paint(hair, (x, y) => {
      if (!hair.f(x + 5, y + 5)) return dit(x, y, 0.95);
      return dit(x, y, 0.72 + 0.18 * clamp((y - 50) / 50));
    }, 3);
    path(bez([78, 27], [60, 20], [38, 26], [28, 44], 16), 3, 2);
    path(bez([84, 34], [70, 28], [54, 30], [44, 42], 14), 1.6, 2);
    path(bez([24, 54], [21, 66], [23, 80], [28, 90], 12), 2, 2);
    path(bez([34, 34], [30, 40], [28, 46], [27, 52], 8), 1.4, 2);
    path(bez([66, 36], [58, 44], [55, 52], [55, 60], 10), 1.4, 2);
    path(bez([30, 96], [33, 102], [38, 105], [43, 105], 8), 1.4, 2);
    paint(ell(55, 80, 7.5, 10.5, -0.15), flat(0.06), 2);
    path(bez([57, 74], [52, 73], [50, 80], [55, 84], 10), 1.6);
    path([[55, 84], [58, 86]], 1.6);
    // 閉じた目と眉
    path(bez([72, 65], [75, 70], [81, 70], [85, 65], 10), 2.6);
    for (const [x0, y0, x1, y1] of [[73, 67, 71, 70], [78, 69, 78, 72], [83, 67, 85, 70]]) path([[x0, y0], [x1, y1]], 1.4);
    path(bez([70, 56], [75, 52], [81, 52], [86, 55], 10), 2.6);
    path(bez([100, 84], [97, 82], [95, 84], [96, 86], 8), 1.6);
    path([[94, 98], [89, 99], [86, 97]], 2);
    for (let i = 0; i < 4; i++) path([[70 + i * 5, 87], [73 + i * 5, 80]], 1.3);
  }
  // 外側の渦から鼻先へ流れる風の線
  function breeze(curl, turn, line, f) {
    const pts = [];
    const [ox, oy] = line[0];
    for (let i = 14; i >= 0; i--) {
      const s = i / 14, th = Math.PI / 2 - turn * s * 4.4, r = curl * (1 - 0.45 * s);
      pts.push([ox + Math.sin(s * 4.4) * r, oy - turn * (curl - Math.cos(s * 4.4) * r)]);
    }
    pts.push(...bez(line[0], line[1], line[2], line[3], 24).slice(1));
    let d = 0;
    const on = [false];
    for (let i = 1; i < pts.length; i++) {
      d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      on.push((d / 27 - f / 16 + 8) % 1 < 0.76);
    }
    path(pts, 3, 2, 1.6, i => on[i]);
  }
  function scene(f, a) {
    const dy = -Math.round(1.2 + 1.2 * Math.sin(a));
    put(layer("shirt", shirt), 0, Math.min(0, dy + 1));
    put(layer("head", head), 0, dy);
    breeze(8, 1, [[134, 70], [126, 66], [122, 82], [112, 84]], f);
    breeze(8, -1, [[136, 94], [128, 100], [122, 90], [113, 92]], f);
    breeze(7, -1, [[128, 118], [116, 122], [116, 104], [107, 101]], f);
    // ひらりと舞う葉
    const lx = 124 + Math.round(4 * Math.sin(a)), ly = 34 + Math.round(3 * Math.sin(a * 2));
    const t = -0.6 + 0.25 * Math.sin(a), c = Math.cos(t), s = Math.sin(t);
    const R = (u, v) => [lx + u * c - v * s, ly + u * s + v * c];
    const leaf = poly(bez(R(-16, 0), R(-6, -13), R(6, -11), R(16, 0), 14).concat(bez(R(16, 0), R(6, 11), R(-6, 13), R(-16, 0), 14)));
    paint(leaf, (x, y) => dit(x, y, (y - ly) * c - (x - lx) * s > 0 ? 0.45 : 0.15), 2.8);
    path([R(-20, 1), R(10, 0)], 1.8);
    for (const u of [-7, 0, 6]) { path([R(u, 0), R(u + 4, -4)], 1.2); path([R(u, 0), R(u + 4, 4)], 1.2); }
    twinkle(f, 4, 110, 58, 8);
    twinkle(f, 18, 138, 46, 9);
    twinkle(f, 30, 126, 138, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_nose_breathe_mono;
},
function(){
const body_bone_clean_mono = (() => {
  // 健康な白い骨　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // d は黒の密度（0=白, 1=黒）
  const dit = (x, y, d) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const flat = d => (x, y) => dit(x, y, d);
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // ---- 形（領域） ----
  const reg = (x0, y0, x1, y1, f) => ({ x0, y0, x1, y1, f });
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return reg(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return reg(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.1;
    });
  }
  function poly(p) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const top = Math.floor(y0), rows = [];
    for (let y = top; y <= Math.ceil(y1); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[j][0] + (s - p[j][1]) * (p[i][0] - p[j][0]) / (p[i][1] - p[j][1]));
      }
      rows.push(xs.sort((a, b) => a - b));
    }
    return reg(x0, y0, x1, y1, (x, y) => {
      const r = rows[Math.round(y) - top];
      if (!r) return false;
      for (let i = 0; i + 1 < r.length; i += 2) if (x >= r[i] - 0.2 && x <= r[i + 1] + 0.2) return true;
      return false;
    });
  }
  function rrect(x, y, w, h, r) {
    return reg(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const ex = px - Math.max(x + r, Math.min(x + w - r, px)), ey = py - Math.max(y + r, Math.min(y + h - r, py));
      return ex * ex + ey * ey <= r * r + 0.1;
    });
  }
  function union(...a) {
    return reg(Math.min(...a.map(r => r.x0)), Math.min(...a.map(r => r.y0)), Math.max(...a.map(r => r.x1)), Math.max(...a.map(r => r.y1)), (x, y) => {
      for (let i = 0; i < a.length; i++) if (a[i].f(x, y)) return true;
      return false;
    });
  }
  const minus = (a, b) => reg(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y));
  const both = (a, b) => reg(Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1), (x, y) => a.f(x, y) && b.f(x, y));

  // 形の判定を一度だけ計算して、陰影の参照に使い回す
  function solid(r) {
    const m = new Uint8Array(N);
    for (let y = Math.max(1, Math.floor(r.y0)); y <= Math.min(S - 2, Math.ceil(r.y1)); y++) {
      for (let x = Math.max(1, Math.floor(r.x0)); x <= Math.min(S - 2, Math.ceil(r.x1)); x++) if (r.f(x, y)) m[y * S + x] = 1;
    }
    return reg(r.x0, r.y0, r.x1, r.y1, (x, y) => m[y * S + x] === 1);
  }

  // ---- 塗り ----
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 領域を黒い輪郭つきで塗る（fill: 1=黒 2=白 関数は0で素通し）
  function paint(r, fill = 2, line = 2) {
    const xa = Math.max(1, Math.floor(r.x0) - 1), ya = Math.max(1, Math.floor(r.y0) - 1);
    const xb = Math.min(S - 2, Math.ceil(r.x1) + 1), yb = Math.min(S - 2, Math.ceil(r.y1) + 1);
    if (xb < xa || yb < ya) return;
    const w = xb - xa + 3, h = yb - ya + 3, m = new Uint8Array(w * h);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (r.f(x, y)) m[(y - ya + 1) * w + x - xa + 1] = 1;
    if (line > 0) {
      const d = disc(line);
      for (let j = 1; j < h - 1; j++) {
        for (let i = 1; i < w - 1; i++) {
          const k = j * w + i;
          if (!m[k] || (m[k - 1] && m[k + 1] && m[k - w] && m[k + w])) continue;
          for (let n = 0; n < d.length; n++) {
            const a = i + d[n][0], b = j + d[n][1];
            if (a >= 0 && b >= 0 && a < w && b < h && m[b * w + a]) continue;
            dot(xa + a - 1, ya + b - 1, 1);
          }
        }
      }
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!m[(y - ya + 1) * w + x - xa + 1]) continue;
        const c = fn ? fill(x, y) : fill;
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 右下の縁へ網点の陰を落とす
  const rim = (r, dx, dy, base = 0, mid = 0.25, dark = 0.5) => (x, y) =>
    dit(x, y, !r.f(x + dx, y + dy) ? dark : !r.f(x + dx * 2, y + dy * 2) ? mid : base);
  // 左上からの光を受ける球面の網点
  const sphere = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return dit(x, y, lo + (hi - lo) * (1 - clamp(-0.45 * u - 0.6 * v + 0.66 * z)));
  };
  // 太さ w の折れ線（edge>0 で黒ふち）。keep(i) が偽の区間は描かない
  function path(p, w = 2, c = 1, edge = 0, keep) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const col = pass ? c : 1;
      for (let i = 1; i < p.length; i++) {
        if (keep && !keep(i)) continue;
        const h = (typeof w === "function" ? w(i) : w) / 2 + (pass ? 0 : edge);
        const s = cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h);
        for (let y = Math.floor(s.y0); y <= s.y1; y++) for (let x = Math.floor(s.x0); x <= s.x1; x++) if (s.f(x, y)) dot(x, y, col);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function star(cx, cy, R, r, rot = 0, n = 5, sy = 1) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const t = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      p.push([cx + Math.cos(t) * k, cy + Math.sin(t) * k * sy]);
    }
    return poly(p);
  }
  // 四方向の白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.26);
    paint(poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), 2, 2);
  }
  // at コマ目から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const u = (f - at + 48) % 48;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };
  const twinkle = (f, at, x, y, r = 8) => spark(x, y, r * pulse(f, at, 16));
  // 接地の網点影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1 && dit(x, y, d < 0.5 ? 0.5 : 0.25) === 1) dot(x, y, 1);
      }
    }
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  // lean: base の高さを支点に横へ傾ける
  function put(L, dx = 0, dy = 0, lean = 0, base = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (lean ? Math.round(lean * (base - y)) : 0), y + dy, L.c[k]);
    }
  }

  // 斜めの白い骨。軽く揺れて光沢が走る
  function scene(f, a) {
    const th = -Math.PI / 4 + 0.11 * Math.sin(a), c = Math.cos(th), s = Math.sin(th);
    const cx = 78, cy = 77 + Math.round(2 * Math.sin(a * 2));
    const W = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    const C = (u0, v0, u1, v1, r0, r1) => { const p = W(u0, v0), q = W(u1, v1); return cap(p[0], p[1], q[0], q[1], r0, r1); };
    const O = (u, v, r) => { const p = W(u, v); return ell(p[0], p[1], r, r); };
    shadow(80, 143, 36 - Math.round(2 * Math.sin(a * 2)), 4);
    const bone = solid(union(C(-42, 0, 0, 0, 17, 11.5), C(0, 0, 42, 0, 11.5, 17),
      O(48, -15, 18), O(51, 14, 18), O(-49, -14, 18), O(-47, 15, 18)));
    const pos = -86 + f * 172 / 48;
    paint(bone, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, band = u + ((y - cy) * c - (x - cx) * s) * 0.5 - pos;
      if (!bone.f(x + 3, y + 4)) return dit(x, y, 0.72);
      if (!bone.f(x + 6, y + 8)) return dit(x, y, 0.42);
      if (!bone.f(x + 9, y + 12)) return dit(x, y, 0.18);
      if (Math.abs(band) < 6) return 2;
      if (Math.abs(band - 12) < 3 || Math.abs(band + 9) < 1.5) return dit(x, y, 0.28);
      return dit(x, y, 0.04);
    }, 3.5);
    // 軸の照りと骨端のくぼみ
    path([W(-27, -5), W(-10, -4), W(10, -4), W(27, -5)], 2.6, 2);
    path([W(-24, 4), W(-6, 3), W(8, 3)], 1.2);
    for (const e of [1, -1]) {
      path([W(e * 54, 0), W(e * 46, 1), W(e * 40, -1)], 1.8);
      path([W(e * 46, -22), W(e * 52, -24), W(e * 58, -20)], 3, 2);
      for (const [u, v] of [[50, 16], [54, 11], [45, 19], [56, -10], [38, -18]]) {
        const p = W(e * u, v);
        dot(Math.round(p[0]), Math.round(p[1]), 1);
        dot(Math.round(p[0]) + 1, Math.round(p[1]), 1);
      }
    }
    twinkle(f, 2, 36, 38, 13);
    twinkle(f, 18, 118, 118, 12);
    twinkle(f, 30, 64, 20, 8);
    twinkle(f, 40, 136, 84, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_bone_clean_mono;
},
function(){
const sci_magnet_u_shape_mono = (() => {
  // U字磁石　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // d は黒の密度（0=白, 1=黒）
  const dit = (x, y, d) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const flat = d => (x, y) => dit(x, y, d);
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // ---- 形（領域） ----
  const reg = (x0, y0, x1, y1, f) => ({ x0, y0, x1, y1, f });
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return reg(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return reg(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.1;
    });
  }
  function poly(p) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const top = Math.floor(y0), rows = [];
    for (let y = top; y <= Math.ceil(y1); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[j][0] + (s - p[j][1]) * (p[i][0] - p[j][0]) / (p[i][1] - p[j][1]));
      }
      rows.push(xs.sort((a, b) => a - b));
    }
    return reg(x0, y0, x1, y1, (x, y) => {
      const r = rows[Math.round(y) - top];
      if (!r) return false;
      for (let i = 0; i + 1 < r.length; i += 2) if (x >= r[i] - 0.2 && x <= r[i + 1] + 0.2) return true;
      return false;
    });
  }
  function rrect(x, y, w, h, r) {
    return reg(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const ex = px - Math.max(x + r, Math.min(x + w - r, px)), ey = py - Math.max(y + r, Math.min(y + h - r, py));
      return ex * ex + ey * ey <= r * r + 0.1;
    });
  }
  function union(...a) {
    return reg(Math.min(...a.map(r => r.x0)), Math.min(...a.map(r => r.y0)), Math.max(...a.map(r => r.x1)), Math.max(...a.map(r => r.y1)), (x, y) => {
      for (let i = 0; i < a.length; i++) if (a[i].f(x, y)) return true;
      return false;
    });
  }
  const minus = (a, b) => reg(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y));
  const both = (a, b) => reg(Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1), (x, y) => a.f(x, y) && b.f(x, y));

  // 形の判定を一度だけ計算して、陰影の参照に使い回す
  function solid(r) {
    const m = new Uint8Array(N);
    for (let y = Math.max(1, Math.floor(r.y0)); y <= Math.min(S - 2, Math.ceil(r.y1)); y++) {
      for (let x = Math.max(1, Math.floor(r.x0)); x <= Math.min(S - 2, Math.ceil(r.x1)); x++) if (r.f(x, y)) m[y * S + x] = 1;
    }
    return reg(r.x0, r.y0, r.x1, r.y1, (x, y) => m[y * S + x] === 1);
  }

  // ---- 塗り ----
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 領域を黒い輪郭つきで塗る（fill: 1=黒 2=白 関数は0で素通し）
  function paint(r, fill = 2, line = 2) {
    const xa = Math.max(1, Math.floor(r.x0) - 1), ya = Math.max(1, Math.floor(r.y0) - 1);
    const xb = Math.min(S - 2, Math.ceil(r.x1) + 1), yb = Math.min(S - 2, Math.ceil(r.y1) + 1);
    if (xb < xa || yb < ya) return;
    const w = xb - xa + 3, h = yb - ya + 3, m = new Uint8Array(w * h);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (r.f(x, y)) m[(y - ya + 1) * w + x - xa + 1] = 1;
    if (line > 0) {
      const d = disc(line);
      for (let j = 1; j < h - 1; j++) {
        for (let i = 1; i < w - 1; i++) {
          const k = j * w + i;
          if (!m[k] || (m[k - 1] && m[k + 1] && m[k - w] && m[k + w])) continue;
          for (let n = 0; n < d.length; n++) {
            const a = i + d[n][0], b = j + d[n][1];
            if (a >= 0 && b >= 0 && a < w && b < h && m[b * w + a]) continue;
            dot(xa + a - 1, ya + b - 1, 1);
          }
        }
      }
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!m[(y - ya + 1) * w + x - xa + 1]) continue;
        const c = fn ? fill(x, y) : fill;
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 右下の縁へ網点の陰を落とす
  const rim = (r, dx, dy, base = 0, mid = 0.25, dark = 0.5) => (x, y) =>
    dit(x, y, !r.f(x + dx, y + dy) ? dark : !r.f(x + dx * 2, y + dy * 2) ? mid : base);
  // 左上からの光を受ける球面の網点
  const sphere = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return dit(x, y, lo + (hi - lo) * (1 - clamp(-0.45 * u - 0.6 * v + 0.66 * z)));
  };
  // 太さ w の折れ線（edge>0 で黒ふち）。keep(i) が偽の区間は描かない
  function path(p, w = 2, c = 1, edge = 0, keep) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const col = pass ? c : 1;
      for (let i = 1; i < p.length; i++) {
        if (keep && !keep(i)) continue;
        const h = (typeof w === "function" ? w(i) : w) / 2 + (pass ? 0 : edge);
        const s = cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h);
        for (let y = Math.floor(s.y0); y <= s.y1; y++) for (let x = Math.floor(s.x0); x <= s.x1; x++) if (s.f(x, y)) dot(x, y, col);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function star(cx, cy, R, r, rot = 0, n = 5, sy = 1) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const t = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      p.push([cx + Math.cos(t) * k, cy + Math.sin(t) * k * sy]);
    }
    return poly(p);
  }
  // 四方向の白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.26);
    paint(poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), 2, 2);
  }
  // at コマ目から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const u = (f - at + 48) % 48;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };
  const twinkle = (f, at, x, y, r = 8) => spark(x, y, r * pulse(f, at, 16));
  // 接地の網点影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1 && dit(x, y, d < 0.5 ? 0.5 : 0.25) === 1) dot(x, y, 1);
      }
    }
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  // lean: base の高さを支点に横へ傾ける
  function put(L, dx = 0, dy = 0, lean = 0, base = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (lean ? Math.round(lean * (base - y)) : 0), y + dy, L.c[k]);
    }
  }

  // 濃淡で塗り分けた馬蹄磁石と、流れる磁力線・火花
  const inU = (x, y) => {
    if (y < 52) return false;
    if (y <= 94) return (x >= 29 && x <= 59) || (x >= 97 && x <= 127);
    const r = Math.hypot(x - 78, y - 94);
    return r <= 49 && r >= 19;
  };
  const U = reg(29, 52, 127, 143, inU);
  function magnet() {
    paint(U, (x, y) => {
      const r = Math.hypot(x - 78, y - 94), left = x < 78;
      if (y < 71) {
        if (y > 66) return 1;
        const u = left ? (x - 29) / 30 : (x - 97) / 30;
        if (y < 56) return dit(x, y, 0.08);
        return (x % 6 === 0 && u > 0.3) ? 1 : dit(x, y, u < 0.18 ? 0 : u < 0.3 ? 0.35 : u < 0.55 ? 0.08 : 0.45 * u);
      }
      // 外側から内側へ向かう丸みの座標（-1..1）
      const q = y <= 94 ? (x - (left ? 44 : 112)) / 15 : (r - 34) / 15 * (left ? -1 : 1);
      if (Math.abs(x - 78) < 2 && y > 94) return 1;
      if (!inU(x + 4, y + 3)) return dit(x, y, left ? 0.95 : 0.7);
      if (q > -0.62 && q < -0.34) return dit(x, y, left ? 0.2 : 0);
      if (left) return dit(x, y, q > 0.35 ? 0.88 : 0.72);
      if (q > 0.45) return dit(x, y, 0.5);
      return (x + y) % 8 < 2 ? 1 : 2;
    }, 3.5);
    path([[28, 71], [60, 71]], 1.6, 2);
    path([[96, 71], [128, 71]], 1.6, 2);
  }
  function field(x0, x1, y0, ctrl, f, ph) {
    const pts = [];
    for (let i = 0; i <= 36; i++) {
      const s = i / 36, m = 1 - s;
      pts.push([m * m * m * x0 + 3 * m * m * s * (x0 - ph) + 3 * m * s * s * (x1 + ph) + s * s * s * x1,
        m * m * m * y0 + 3 * m * m * s * ctrl + 3 * m * s * s * ctrl + s * s * s * y0]);
    }
    path(pts, 2.4, 2, 1.5, i => ((i / 36) * 3 - f / 16 + 16) % 1 < 0.74);
  }
  function scene(f, a) {
    shadow(78, 145, 44, 4);
    field(52, 104, 50, 29, f, 0);
    field(43, 113, 50, 14, f, 4);
    field(34, 122, 50, -1, f, 9);
    put(layer("magnet", magnet));
    // 両極の間に走る火花
    const zig = [[60, 60]];
    for (let i = 1; i < 6; i++) {
      zig.push([60 + i * 6, 60 + (i % 2 ? -1 : 1) * (5 + 3 * Math.sin(a * 4 + i * 2.3)) + 2 * Math.sin(a * 3 + i)]);
    }
    zig.push([96, 60]);
    path(zig, 3, 2, 1.8);
    const k = pulse(f % 16, 0, 10);
    spark(78, 80, 4 + 6 * k);
    twinkle(f, 6, 30, 50, 10);
    twinkle(f, 22, 126, 50, 10);
    twinkle(f, 34, 20, 104, 8);
    twinkle(f, 12, 138, 108, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_magnet_u_shape_mono;
},
function(){
const sci_magnifying_leaf_mono = (() => {
  // ルーペと葉っぱ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // d は黒の密度（0=白, 1=黒）
  const dit = (x, y, d) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const flat = d => (x, y) => dit(x, y, d);
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // ---- 形（領域） ----
  const reg = (x0, y0, x1, y1, f) => ({ x0, y0, x1, y1, f });
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return reg(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return reg(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.1;
    });
  }
  function poly(p) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const top = Math.floor(y0), rows = [];
    for (let y = top; y <= Math.ceil(y1); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[j][0] + (s - p[j][1]) * (p[i][0] - p[j][0]) / (p[i][1] - p[j][1]));
      }
      rows.push(xs.sort((a, b) => a - b));
    }
    return reg(x0, y0, x1, y1, (x, y) => {
      const r = rows[Math.round(y) - top];
      if (!r) return false;
      for (let i = 0; i + 1 < r.length; i += 2) if (x >= r[i] - 0.2 && x <= r[i + 1] + 0.2) return true;
      return false;
    });
  }
  function rrect(x, y, w, h, r) {
    return reg(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const ex = px - Math.max(x + r, Math.min(x + w - r, px)), ey = py - Math.max(y + r, Math.min(y + h - r, py));
      return ex * ex + ey * ey <= r * r + 0.1;
    });
  }
  function union(...a) {
    return reg(Math.min(...a.map(r => r.x0)), Math.min(...a.map(r => r.y0)), Math.max(...a.map(r => r.x1)), Math.max(...a.map(r => r.y1)), (x, y) => {
      for (let i = 0; i < a.length; i++) if (a[i].f(x, y)) return true;
      return false;
    });
  }
  const minus = (a, b) => reg(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y));
  const both = (a, b) => reg(Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1), (x, y) => a.f(x, y) && b.f(x, y));

  // 形の判定を一度だけ計算して、陰影の参照に使い回す
  function solid(r) {
    const m = new Uint8Array(N);
    for (let y = Math.max(1, Math.floor(r.y0)); y <= Math.min(S - 2, Math.ceil(r.y1)); y++) {
      for (let x = Math.max(1, Math.floor(r.x0)); x <= Math.min(S - 2, Math.ceil(r.x1)); x++) if (r.f(x, y)) m[y * S + x] = 1;
    }
    return reg(r.x0, r.y0, r.x1, r.y1, (x, y) => m[y * S + x] === 1);
  }

  // ---- 塗り ----
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 領域を黒い輪郭つきで塗る（fill: 1=黒 2=白 関数は0で素通し）
  function paint(r, fill = 2, line = 2) {
    const xa = Math.max(1, Math.floor(r.x0) - 1), ya = Math.max(1, Math.floor(r.y0) - 1);
    const xb = Math.min(S - 2, Math.ceil(r.x1) + 1), yb = Math.min(S - 2, Math.ceil(r.y1) + 1);
    if (xb < xa || yb < ya) return;
    const w = xb - xa + 3, h = yb - ya + 3, m = new Uint8Array(w * h);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (r.f(x, y)) m[(y - ya + 1) * w + x - xa + 1] = 1;
    if (line > 0) {
      const d = disc(line);
      for (let j = 1; j < h - 1; j++) {
        for (let i = 1; i < w - 1; i++) {
          const k = j * w + i;
          if (!m[k] || (m[k - 1] && m[k + 1] && m[k - w] && m[k + w])) continue;
          for (let n = 0; n < d.length; n++) {
            const a = i + d[n][0], b = j + d[n][1];
            if (a >= 0 && b >= 0 && a < w && b < h && m[b * w + a]) continue;
            dot(xa + a - 1, ya + b - 1, 1);
          }
        }
      }
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!m[(y - ya + 1) * w + x - xa + 1]) continue;
        const c = fn ? fill(x, y) : fill;
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 右下の縁へ網点の陰を落とす
  const rim = (r, dx, dy, base = 0, mid = 0.25, dark = 0.5) => (x, y) =>
    dit(x, y, !r.f(x + dx, y + dy) ? dark : !r.f(x + dx * 2, y + dy * 2) ? mid : base);
  // 左上からの光を受ける球面の網点
  const sphere = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return dit(x, y, lo + (hi - lo) * (1 - clamp(-0.45 * u - 0.6 * v + 0.66 * z)));
  };
  // 太さ w の折れ線（edge>0 で黒ふち）。keep(i) が偽の区間は描かない
  function path(p, w = 2, c = 1, edge = 0, keep) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const col = pass ? c : 1;
      for (let i = 1; i < p.length; i++) {
        if (keep && !keep(i)) continue;
        const h = (typeof w === "function" ? w(i) : w) / 2 + (pass ? 0 : edge);
        const s = cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h);
        for (let y = Math.floor(s.y0); y <= s.y1; y++) for (let x = Math.floor(s.x0); x <= s.x1; x++) if (s.f(x, y)) dot(x, y, col);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function star(cx, cy, R, r, rot = 0, n = 5, sy = 1) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const t = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      p.push([cx + Math.cos(t) * k, cy + Math.sin(t) * k * sy]);
    }
    return poly(p);
  }
  // 四方向の白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.26);
    paint(poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), 2, 2);
  }
  // at コマ目から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const u = (f - at + 48) % 48;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };
  const twinkle = (f, at, x, y, r = 8) => spark(x, y, r * pulse(f, at, 16));
  // 接地の網点影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1 && dit(x, y, d < 0.5 ? 0.5 : 0.25) === 1) dot(x, y, 1);
      }
    }
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  // lean: base の高さを支点に横へ傾ける
  function put(L, dx = 0, dy = 0, lean = 0, base = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (lean ? Math.round(lean * (base - y)) : 0), y + dy, L.c[k]);
    }
  }

  // 葉の上をルーペが動き、葉脈が拡大されて見える
  const H = Math.SQRT1_2, BX = 26, BY = 126, LEN = 154;
  const width = u => 45 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(clamp(u / LEN), 0.82))), 0.85) * (0.93 + 0.11 * ((u % 15) / 15));
  const toLeaf = (x, y) => [((x - BX) - (y - BY)) * H, ((x - BX) + (y - BY)) * H];
  const world = (u, v) => [BX + (u + v) * H, BY + (v - u) * H];
  const outline = [];
  for (let i = 0; i <= 90; i++) { const u = LEN * i / 90; outline.push(world(u, -width(u))); }
  for (let i = 90; i >= 0; i--) { const u = LEN * i / 90; outline.push(world(u, width(u))); }
  const blade = poly(outline);
  // 中央の脈から斜め約30度に伸びる側脈
  const veinAt = (u, mid) => (((u - mid * 1.45 - mid * mid * 0.006) % 21) + 21) % 21;
  // 細脈は不揃いな網目
  function net(u, v) {
    const iu = Math.floor(u / 6), iv = Math.floor(v / 6);
    let a = 99, b = 99;
    for (let j = iv - 1; j <= iv + 1; j++) {
      for (let i = iu - 1; i <= iu + 1; i++) {
        const h = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) >>> 0;
        const du = u - (i + 0.2 + (h % 61) / 100) * 6, dv = v - (j + 0.2 + ((h >>> 9) % 61) / 100) * 6, d = du * du + dv * dv;
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
    }
    return Math.sqrt(b) - Math.sqrt(a) < 0.85;
  }
  function leaf() {
    path([world(-16, 4), world(-6, 0), world(8, 0)], 5, 1);
    path([world(-13, 3), world(-4, 0)], 1.6, 2);
    paint(blade, (x, y) => {
      const [u, v] = toLeaf(x, y);
      const mid = Math.abs(v), vein = veinAt(u, mid);
      if (mid < 2.2 * (1 - u / LEN) + 0.8) return 2;
      if (mid < 3.6 * (1 - u / LEN) + 2) return 1;
      if (mid < width(u) * 0.84 && u > 14) {
        if (vein < 2.2) return 2;
        if (vein < 3.6) return 1;
      }
      return dit(x, y, v < 0 ? 0.3 : 0.56);
    }, 3);
  }
  function scene(f, a) {
    put(layer("leaf", leaf));
    const lx = 70 + Math.round(5 * Math.sin(a)), ly = 72 + Math.round(4 * Math.cos(a));
    const R = 36;
    // 持ち手
    paint(cap(lx + 30, ly + 30, lx + 58, ly + 58, 8.5, 9.5), (x, y) => {
      const n = ((y - ly) - (x - lx)) * H;
      if (n < -4 && n > -6.5) return 2;
      return (x + y) % 9 < 2 ? 1 : dit(x, y, 0.55 + 0.04 * n);
    }, 3);
    paint(cap(lx + 29, ly + 29, lx + 35, ly + 35, 8), flat(0.25), 2.5);
    paint(ell(lx, ly, R + 10, R + 10), (x, y) => {
      const dx = x - lx, dy = y - ly, r = Math.hypot(dx, dy), l = -(dx * 0.6 + dy * 0.8) / r;
      if (Math.abs(r - (R + 5.5)) < 1.2 && l > 0.1) return 2;
      return dit(x, y, clamp(0.5 - 0.5 * l));
    }, 3);
    // レンズの中は拡大表示
    paint(ell(lx, ly, R, R), (x, y) => {
      const mx = lx + (x - lx) / 1.75, my = ly + (y - ly) / 1.75;
      if (!blade.f(mx, my)) return 2;
      const [u, v] = toLeaf(mx, my);
      const mid = Math.abs(v), m = 2.1 * (1 - u / LEN) + 0.8;
      const vein = veinAt(u, mid), thick = 2.6 * clamp(1 - mid / 34) + 0.9;
      if (mid < m) return 2;
      if (mid < m + 1.1) return 1;
      if (mid < width(u) * 0.86 && u > 14) {
        if (vein < thick) return 2;
        if (vein < thick + 1.1 || vein > 20) return 1;
      }
      if (net(u, v)) return 2;
      return dit(x, y, v < 0 ? 0.5 : 0.68);
    }, 2.5);
    path(arc(lx, ly, R - 6, R - 6, 3.45, 4.35, 12), 4.5, 2, 1);
    path(arc(lx, ly, R - 6, R - 6, 4.65, 4.85, 4), 4.5, 2, 1);
    path(arc(lx, ly, R - 5, R - 5, 0.55, 1.15, 8), 2, 2, 0.8);
    // 中央の葉脈を光の粒がたどる
    const t = (f % 24) / 24, mu = 1.0;
    const [bx, by] = world(lx && toLeaf(lx, ly)[0] - 20 + 40 * t, 0);
    const gx = lx + (bx - lx) * 1.75 * mu, gy = ly + (by - ly) * 1.75 * mu;
    if (Math.hypot(gx - lx, gy - ly) < R - 6) spark(gx, gy, 9 * Math.sin(Math.PI * t));
    twinkle(f, 4, 36, 34, 11);
    twinkle(f, 20, 130, 66, 10);
    twinkle(f, 34, 68, 138, 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_magnifying_leaf_mono;
},
function(){
const sci_solar_panel_mini_mono = (() => {
  // ミニ太陽光パネル　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // d は黒の密度（0=白, 1=黒）
  const dit = (x, y, d) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const flat = d => (x, y) => dit(x, y, d);
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // ---- 形（領域） ----
  const reg = (x0, y0, x1, y1, f) => ({ x0, y0, x1, y1, f });
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return reg(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return reg(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.1;
    });
  }
  function poly(p) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const top = Math.floor(y0), rows = [];
    for (let y = top; y <= Math.ceil(y1); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[j][0] + (s - p[j][1]) * (p[i][0] - p[j][0]) / (p[i][1] - p[j][1]));
      }
      rows.push(xs.sort((a, b) => a - b));
    }
    return reg(x0, y0, x1, y1, (x, y) => {
      const r = rows[Math.round(y) - top];
      if (!r) return false;
      for (let i = 0; i + 1 < r.length; i += 2) if (x >= r[i] - 0.2 && x <= r[i + 1] + 0.2) return true;
      return false;
    });
  }
  function rrect(x, y, w, h, r) {
    return reg(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const ex = px - Math.max(x + r, Math.min(x + w - r, px)), ey = py - Math.max(y + r, Math.min(y + h - r, py));
      return ex * ex + ey * ey <= r * r + 0.1;
    });
  }
  function union(...a) {
    return reg(Math.min(...a.map(r => r.x0)), Math.min(...a.map(r => r.y0)), Math.max(...a.map(r => r.x1)), Math.max(...a.map(r => r.y1)), (x, y) => {
      for (let i = 0; i < a.length; i++) if (a[i].f(x, y)) return true;
      return false;
    });
  }
  const minus = (a, b) => reg(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y));
  const both = (a, b) => reg(Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1), (x, y) => a.f(x, y) && b.f(x, y));

  // 形の判定を一度だけ計算して、陰影の参照に使い回す
  function solid(r) {
    const m = new Uint8Array(N);
    for (let y = Math.max(1, Math.floor(r.y0)); y <= Math.min(S - 2, Math.ceil(r.y1)); y++) {
      for (let x = Math.max(1, Math.floor(r.x0)); x <= Math.min(S - 2, Math.ceil(r.x1)); x++) if (r.f(x, y)) m[y * S + x] = 1;
    }
    return reg(r.x0, r.y0, r.x1, r.y1, (x, y) => m[y * S + x] === 1);
  }

  // ---- 塗り ----
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 領域を黒い輪郭つきで塗る（fill: 1=黒 2=白 関数は0で素通し）
  function paint(r, fill = 2, line = 2) {
    const xa = Math.max(1, Math.floor(r.x0) - 1), ya = Math.max(1, Math.floor(r.y0) - 1);
    const xb = Math.min(S - 2, Math.ceil(r.x1) + 1), yb = Math.min(S - 2, Math.ceil(r.y1) + 1);
    if (xb < xa || yb < ya) return;
    const w = xb - xa + 3, h = yb - ya + 3, m = new Uint8Array(w * h);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (r.f(x, y)) m[(y - ya + 1) * w + x - xa + 1] = 1;
    if (line > 0) {
      const d = disc(line);
      for (let j = 1; j < h - 1; j++) {
        for (let i = 1; i < w - 1; i++) {
          const k = j * w + i;
          if (!m[k] || (m[k - 1] && m[k + 1] && m[k - w] && m[k + w])) continue;
          for (let n = 0; n < d.length; n++) {
            const a = i + d[n][0], b = j + d[n][1];
            if (a >= 0 && b >= 0 && a < w && b < h && m[b * w + a]) continue;
            dot(xa + a - 1, ya + b - 1, 1);
          }
        }
      }
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!m[(y - ya + 1) * w + x - xa + 1]) continue;
        const c = fn ? fill(x, y) : fill;
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 右下の縁へ網点の陰を落とす
  const rim = (r, dx, dy, base = 0, mid = 0.25, dark = 0.5) => (x, y) =>
    dit(x, y, !r.f(x + dx, y + dy) ? dark : !r.f(x + dx * 2, y + dy * 2) ? mid : base);
  // 左上からの光を受ける球面の網点
  const sphere = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return dit(x, y, lo + (hi - lo) * (1 - clamp(-0.45 * u - 0.6 * v + 0.66 * z)));
  };
  // 太さ w の折れ線（edge>0 で黒ふち）。keep(i) が偽の区間は描かない
  function path(p, w = 2, c = 1, edge = 0, keep) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const col = pass ? c : 1;
      for (let i = 1; i < p.length; i++) {
        if (keep && !keep(i)) continue;
        const h = (typeof w === "function" ? w(i) : w) / 2 + (pass ? 0 : edge);
        const s = cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h);
        for (let y = Math.floor(s.y0); y <= s.y1; y++) for (let x = Math.floor(s.x0); x <= s.x1; x++) if (s.f(x, y)) dot(x, y, col);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function star(cx, cy, R, r, rot = 0, n = 5, sy = 1) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const t = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      p.push([cx + Math.cos(t) * k, cy + Math.sin(t) * k * sy]);
    }
    return poly(p);
  }
  // 四方向の白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.26);
    paint(poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), 2, 2);
  }
  // at コマ目から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const u = (f - at + 48) % 48;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };
  const twinkle = (f, at, x, y, r = 8) => spark(x, y, r * pulse(f, at, 16));
  // 接地の網点影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1 && dit(x, y, d < 0.5 ? 0.5 : 0.25) === 1) dot(x, y, 1);
      }
    }
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  // lean: base の高さを支点に横へ傾ける
  function put(L, dx = 0, dy = 0, lean = 0, base = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (lean ? Math.round(lean * (base - y)) : 0), y + dy, L.c[k]);
    }
  }

  // 回る太陽の光を受け、パネルを閃光が走る
  const TOP = 66, H = 48;
  const face = poly([[48, TOP], [132, TOP], [142, TOP + H], [25, TOP + H]]);
  function stand() {
    shadow(86, 140, 50, 6);
    paint(rrect(79, 112, 13, 27, 2), (x, y) => (x < 83 ? 2 : dit(x, y, 0.55)), 2.5);
    paint(ell(86, 137, 29, 6.5), (x, y) => (y < 136 ? dit(x, y, 0.15) : dit(x, y, 0.55)), 2.5);
    paint(poly([[25, TOP + H], [142, TOP + H], [139, TOP + H + 8], [28, TOP + H + 8]]), (x, y) => (y < TOP + H + 3 ? 2 : dit(x, y, 0.5)), 3);
  }
  function panel(f) {
    const pos = -0.45 + f * 2.2 / 48;
    paint(face, (x, y) => {
      const t = (y - TOP) / H, left = 48 - 23 * t, right = 132 + 10 * t, s = (x - left) / (right - left);
      const px = right - left;
      if (s < 3.5 / px || s > 1 - 3.5 / px || y < TOP + 3 || y > TOP + H - 3) return 2;
      const cu = (s * 5) % 1, cv = (t * 3) % 1;
      if (cu < 0.11 || cv < 0.14) return 2;
      const d = s + t * 0.4 - pos;
      if (Math.abs(d) < 0.06) return dit(x, y, 0.1);
      if (Math.abs(d) < 0.13) return dit(x, y, 0.45);
      if (Math.abs(cu - 0.55) < 0.04) return dit(x, y, 0.45);
      return dit(x, y, cu + cv < 0.65 ? 0.66 : 0.88);
    }, 3);
  }
  function sun(f, a) {
    const cx = 37, cy = 36, rot = f * TAU / 8 / 48;
    for (let i = 0; i < 8; i++) {
      const t = i * TAU / 8 + rot, r = i % 2 ? 24 : 26;
      paint(poly([[cx + Math.cos(t - 0.2) * 20, cy + Math.sin(t - 0.2) * 20], [cx + Math.cos(t) * r, cy + Math.sin(t) * r],
        [cx + Math.cos(t + 0.2) * 20, cy + Math.sin(t + 0.2) * 20]]), 2, 2);
    }
    paint(ell(cx, cy, 17.5, 17.5), sphere(cx - 2, cy - 2, 21, 21, 0, 0.55), 2.5);
    for (const d of [-6, 6]) path(arc(cx + d, cy - 1, 3, 3, Math.PI + 0.35, TAU - 0.35, 8), 2);
    path(arc(cx, cy + 3, 6, 6, 0.35, Math.PI - 0.35, 10), 2);
    for (const d of [-11, 9]) for (let i = 0; i < 3; i++) dot(cx + d + i * 2, cy + 4, 1);
  }
  function beam(x0, y0, x1, y1, f, ph) {
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    for (let d = ((f * 14 / 12 + ph) % 14) - 14; d < L; d += 14) {
      const p = Math.max(0, d), q = Math.min(L, d + 8);
      if (q - p > 1) path([[x0 + ux * p, y0 + uy * p], [x0 + ux * q, y0 + uy * q]], 3, 2, 1.6);
    }
  }
  function scene(f, a) {
    put(layer("stand", stand));
    panel(f);
    beam(62, 50, 84, 66, f, 0);
    beam(68, 34, 118, 62, f, 5);
    beam(42, 66, 45, 88, f, 9);
    sun(f, a);
    const k = 1 + 0.12 * (pulse(f, 6, 10) + pulse(f, 30, 10));
    const bolt = [[5, -19], [-10, 3], [-1, 3], [-6, 20], [12, -4], [2, -4], [9, -19]].map(([x, y]) => [127 + x * k, 34 + y * k]);
    const shape = poly(bolt);
    paint(shape, (x, y) => (shape.f(x + 3, y + 1) ? 2 : dit(x, y, 0.5)), 3);
    twinkle(f, 12, 138, 56, 7);
    twinkle(f, 24, 98, 24, 9);
    twinkle(f, 40, 134, 134, 8);
    twinkle(f, 2, 20, 132, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_solar_panel_mini_mono;
},
function(){
const sci_rocket_orbit_mono = (() => {
  // 惑星と軌道衛星　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // d は黒の密度（0=白, 1=黒）
  const dit = (x, y, d) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const flat = d => (x, y) => dit(x, y, d);
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // ---- 形（領域） ----
  const reg = (x0, y0, x1, y1, f) => ({ x0, y0, x1, y1, f });
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return reg(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return reg(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.1;
    });
  }
  function poly(p) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const top = Math.floor(y0), rows = [];
    for (let y = top; y <= Math.ceil(y1); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[j][0] + (s - p[j][1]) * (p[i][0] - p[j][0]) / (p[i][1] - p[j][1]));
      }
      rows.push(xs.sort((a, b) => a - b));
    }
    return reg(x0, y0, x1, y1, (x, y) => {
      const r = rows[Math.round(y) - top];
      if (!r) return false;
      for (let i = 0; i + 1 < r.length; i += 2) if (x >= r[i] - 0.2 && x <= r[i + 1] + 0.2) return true;
      return false;
    });
  }
  function rrect(x, y, w, h, r) {
    return reg(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const ex = px - Math.max(x + r, Math.min(x + w - r, px)), ey = py - Math.max(y + r, Math.min(y + h - r, py));
      return ex * ex + ey * ey <= r * r + 0.1;
    });
  }
  function union(...a) {
    return reg(Math.min(...a.map(r => r.x0)), Math.min(...a.map(r => r.y0)), Math.max(...a.map(r => r.x1)), Math.max(...a.map(r => r.y1)), (x, y) => {
      for (let i = 0; i < a.length; i++) if (a[i].f(x, y)) return true;
      return false;
    });
  }
  const minus = (a, b) => reg(a.x0, a.y0, a.x1, a.y1, (x, y) => a.f(x, y) && !b.f(x, y));
  const both = (a, b) => reg(Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1), (x, y) => a.f(x, y) && b.f(x, y));

  // 形の判定を一度だけ計算して、陰影の参照に使い回す
  function solid(r) {
    const m = new Uint8Array(N);
    for (let y = Math.max(1, Math.floor(r.y0)); y <= Math.min(S - 2, Math.ceil(r.y1)); y++) {
      for (let x = Math.max(1, Math.floor(r.x0)); x <= Math.min(S - 2, Math.ceil(r.x1)); x++) if (r.f(x, y)) m[y * S + x] = 1;
    }
    return reg(r.x0, r.y0, r.x1, r.y1, (x, y) => m[y * S + x] === 1);
  }

  // ---- 塗り ----
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 領域を黒い輪郭つきで塗る（fill: 1=黒 2=白 関数は0で素通し）
  function paint(r, fill = 2, line = 2) {
    const xa = Math.max(1, Math.floor(r.x0) - 1), ya = Math.max(1, Math.floor(r.y0) - 1);
    const xb = Math.min(S - 2, Math.ceil(r.x1) + 1), yb = Math.min(S - 2, Math.ceil(r.y1) + 1);
    if (xb < xa || yb < ya) return;
    const w = xb - xa + 3, h = yb - ya + 3, m = new Uint8Array(w * h);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (r.f(x, y)) m[(y - ya + 1) * w + x - xa + 1] = 1;
    if (line > 0) {
      const d = disc(line);
      for (let j = 1; j < h - 1; j++) {
        for (let i = 1; i < w - 1; i++) {
          const k = j * w + i;
          if (!m[k] || (m[k - 1] && m[k + 1] && m[k - w] && m[k + w])) continue;
          for (let n = 0; n < d.length; n++) {
            const a = i + d[n][0], b = j + d[n][1];
            if (a >= 0 && b >= 0 && a < w && b < h && m[b * w + a]) continue;
            dot(xa + a - 1, ya + b - 1, 1);
          }
        }
      }
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!m[(y - ya + 1) * w + x - xa + 1]) continue;
        const c = fn ? fill(x, y) : fill;
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 右下の縁へ網点の陰を落とす
  const rim = (r, dx, dy, base = 0, mid = 0.25, dark = 0.5) => (x, y) =>
    dit(x, y, !r.f(x + dx, y + dy) ? dark : !r.f(x + dx * 2, y + dy * 2) ? mid : base);
  // 左上からの光を受ける球面の網点
  const sphere = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return dit(x, y, lo + (hi - lo) * (1 - clamp(-0.45 * u - 0.6 * v + 0.66 * z)));
  };
  // 太さ w の折れ線（edge>0 で黒ふち）。keep(i) が偽の区間は描かない
  function path(p, w = 2, c = 1, edge = 0, keep) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const col = pass ? c : 1;
      for (let i = 1; i < p.length; i++) {
        if (keep && !keep(i)) continue;
        const h = (typeof w === "function" ? w(i) : w) / 2 + (pass ? 0 : edge);
        const s = cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h);
        for (let y = Math.floor(s.y0); y <= s.y1; y++) for (let x = Math.floor(s.x0); x <= s.x1; x++) if (s.f(x, y)) dot(x, y, col);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function star(cx, cy, R, r, rot = 0, n = 5, sy = 1) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const t = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      p.push([cx + Math.cos(t) * k, cy + Math.sin(t) * k * sy]);
    }
    return poly(p);
  }
  // 四方向の白いきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.26);
    paint(poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]), 2, 2);
  }
  // at コマ目から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const u = (f - at + 48) % 48;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };
  const twinkle = (f, at, x, y, r = 8) => spark(x, y, r * pulse(f, at, 16));
  // 接地の網点影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1 && dit(x, y, d < 0.5 ? 0.5 : 0.25) === 1) dot(x, y, 1);
      }
    }
  }
  // 一度だけ描いて使い回す層
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  // lean: base の高さを支点に横へ傾ける
  function put(L, dx = 0, dy = 0, lean = 0, base = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      dot((i % S) + dx + (lean ? Math.round(lean * (base - y)) : 0), y + dy, L.c[k]);
    }
  }

  // 自転する地球と、傾いた楕円軌道を一周する人工衛星
  const CX = 78, CY = 80, R = 36, TH = -0.34, RX = 47, RY = 24;
  const CT = Math.cos(TH), ST = Math.sin(TH);
  const orbit = t => [CX + RX * Math.cos(t) * CT - RY * Math.sin(t) * ST, CY + RX * Math.cos(t) * ST + RY * Math.sin(t) * CT];
  // 大陸: [経度, 緯度, 経度幅, 緯度幅]
  const LAND = [[-2.4, 0.55, 0.62, 0.36], [-1.95, -0.3, 0.34, 0.55], [-0.2, 0.5, 0.55, 0.34], [0.15, -0.05, 0.42, 0.52],
    [1.2, 0.62, 0.9, 0.34], [2.25, -0.45, 0.42, 0.28], [2.9, 0.2, 0.3, 0.22], [0.9, -1.25, 2.4, 0.2]];
  function land(lon, lat) {
    let best = 9;
    const wob = 0.22 * Math.sin(lon * 7 + lat * 5) + 0.14 * Math.sin(lat * 13 - lon * 4);
    for (const [a, b, rx, ry] of LAND) {
      const d = ((lon - a + TAU * 2.5) % TAU) - Math.PI;
      const du = d / rx, dv = (lat - b) / ry, v = Math.sqrt(du * du + dv * dv) + wob;
      if (v < best) best = v;
    }
    return best;
  }
  function track(front) {
    const p = [];
    for (let i = 0; i <= 48; i++) p.push(orbit((front ? 0 : Math.PI) + Math.PI * i / 48));
    path(p, 2.4, 2, 1.6);
  }
  function satellite(x, y, f) {
    const c = Math.cos(TH), s = Math.sin(TH), P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    path([P(-11, 0), P(11, 0)], 3, 2, 2);
    for (const e of [-1, 1]) {
      paint(poly([P(e * 9, -10), P(e * 20, -10), P(e * 20, 10), P(e * 9, 10)]), (px, py) => {
        const u = ((px - x) * c + (py - y) * s) * e, v = (py - y) * c - (px - x) * s;
        if (Math.abs(u - 14.5) < 0.7 || Math.abs(Math.abs(v) - 3.5) < 0.7) return 1;
        return dit(px, py, v > 3.5 ? 0.45 : 0.22);
      }, 2.5);
    }
    paint(poly([P(-7, -9), P(7, -9), P(7, 9), P(-7, 9)]), (px, py) => {
      const v = (py - y) * c - (px - x) * s, u = (px - x) * c + (py - y) * s;
      if (Math.abs(v + 3) < 0.8) return 1;
      return dit(px, py, u > 2 ? 0.5 : 0);
    }, 3);
    paint(ell(P(0, 3)[0], P(0, 3)[1], 3.2, 3.2), 1, 0);
    dot(Math.round(P(-1, 2)[0]), Math.round(P(-1, 2)[1]), 2);
    path([P(0, -9), P(0, -14)], 2.4);
    const d = P(0, -15);
    paint(ell(d[0], d[1], 7.5, 3.8, TH), (px, py) => (py > d[1] ? dit(px, py, 0.35) : 2), 2);
    path([d, P(0, -20)], 1.6);
    if (f % 12 < 6) spark(P(0, -21)[0], P(0, -21)[1], 5 * Math.sin(Math.PI * (f % 12 + 0.5) / 6));
  }
  let map = null;
  function scene(f, a) {
    if (!map) {
      map = [];
      for (let y = CY - R; y <= CY + R; y++) {
        for (let x = CX - R; x <= CX + R; x++) {
          const u = (x - CX) / R, v = (y - CY) / R, r2 = u * u + v * v;
          if (r2 > 1) continue;
          const z = Math.sqrt(1 - r2), tu = u * CT + v * ST, tv = v * CT - u * ST;
          map.push([x, y, Math.atan2(tu, z), Math.asin(clamp((tv + 1) / 2) * 2 - 1), clamp(-0.45 * u - 0.6 * v + 0.66 * z), r2]);
        }
      }
    }
    const t = a + 0.62, back = Math.sin(t) < 0, [sx, sy] = orbit(t);
    for (const [x, y, r, ph] of [[24, 30, 8, 3], [128, 30, 10, 20], [30, 128, 9, 33], [120, 134, 8, 12]]) twinkle(f, ph, x, y, r);
    for (const [x, y] of [[48, 22], [104, 20], [14, 66], [142, 108], [62, 138], [96, 132]]) paint(ell(x, y, 1.2, 1.2), 2, 1.5);
    track(false);
    if (back) satellite(sx, sy, f);
    paint(ell(CX, CY, R, R), 1, 3);
    for (const [x, y, lon, lat, l, r2] of map) {
      const q = lon - a, v = land(q, lat);
      let c;
      if (v < 0.9) c = dit(x, y, l < 0.25 ? 0.5 : l < 0.45 ? 0.25 : 0);
      else if (v < 1.08) c = 1;
      else if (r2 > 0.82 && r2 < 0.9 && l > 0.35) c = 2;
      else c = dit(x, y, clamp(0.92 - l * 0.5));
      g[y * S + x] = c;
    }
    path(arc(CX, CY, R - 7, R - 7, 3.55, 4.25, 10), 2.6, 2);
    track(true);
    if (!back) satellite(sx, sy, f);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_rocket_orbit_mono;
}
]);
