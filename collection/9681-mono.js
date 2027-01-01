window.pixelBatch("9681-mono",[
function(){
const play_billiard_8ball_mono = (() => {
  // ビリヤードの黒球　1bit 12fps 48コマ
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

  // 向かい合う2つの白丸が、傾いた軸で球面を回る
  const R = 58;
  const K = [0.364, 0.931, 0], P = [0.52, -0.203, 0.83];
  const Q = [K[1] * P[2] - K[2] * P[1], K[2] * P[0] - K[0] * P[2], K[0] * P[1] - K[1] * P[0]];
  function scene(f, a) {
    const cx = 78 + Math.round(3 * Math.sin(a)), cy = 72, th = f * Math.PI / 48;
    const d = [0, 1, 2].map(i => P[i] * Math.cos(th) + Q[i] * Math.sin(th));
    shadow(cx + 4, 136, 52, 7);
    const hx = cx - 24 + 3 * Math.sin(a), hy = cy - 29 - 2 * Math.cos(a);
    const hi = ell(hx, hy, 13, 7.5, -0.7), halo = ell(hx, hy, 18, 11.5, -0.7);
    paint(ell(cx, cy, R, R), (x, y) => {
      const u = (x - cx) / R, v = (y - cy) / R, r2 = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - r2));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      if (hi.f(x, y)) return 2;
      const k = Math.abs(u * d[0] + v * d[1] + z * d[2]);
      if (k > 0.838) {
        if (k < 0.853) return dit(x, y, 0.4);
        return dit(x, y, l < 0.2 ? 0.55 : l < 0.45 ? 0.3 : l < 0.62 ? 0.1 : 0);
      }
      if (halo.f(x, y)) return dit(x, y, 0.55);
      const low = 0.6 * u + 0.8 * v;
      if (r2 > 0.8 && r2 < 0.86 && low > 0.55) return 2;
      if (r2 > 0.56 && r2 <= 0.8 && low > 0.4) return dit(x, y, 0.75);
      return dit(x, y, l > 0.85 ? 0.78 : l > 0.7 ? 0.9 : 1);
    }, 3);
    paint(ell(cx - 37 + 2 * Math.sin(a), cy - 7, 3, 4, 0.3), 2, 0);
    twinkle(f, 6, cx - 24, cy - 30, 14);
    twinkle(f, 30, 132, 30, 9);
    twinkle(f, 40, 24, 122, 7);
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
return play_billiard_8ball_mono;
},
function(){
const play_pinball_bumper_mono = (() => {
  // ピンボールバンパー　1bit 12fps 48コマ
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

  // 銀玉が当たると傘が沈んで光る
  const CX = 68;
  function base() {
    shadow(72, 130, 60, 14);
    const top = ell(CX, 108, 56, 23), low = ell(CX, 116, 56, 23);
    paint(union(top, low, rrect(CX - 56, 108, 112, 8, 0)), (x, y) => {
      const u = (x - CX) / 56;
      return (x + 4) % 14 < 2 ? 1 : dit(x, y, 0.35 + 0.45 * clamp(u + 0.3));
    }, 3);
    paint(top, (x, y) => dit(x, y, clamp(((x - CX) + (y - 108)) / 150 + 0.18)), 2);
    paint(ell(CX, 108, 46, 17), flat(0.55), 1);
    for (const [x, y] of [[20, 108], [116, 108], [40, 124], [96, 124]]) {
      paint(ell(x, y, 3.5, 2.5), 2, 1.5);
      dot(x, y, 1);
    }
    const post = union(rrect(CX - 36, 76, 72, 28, 0), ell(CX, 104, 36, 13));
    paint(post, (x, y) => {
      const u = (x - CX) / 36;
      if (y > 92 && y < 100) return (x + y) % 6 < 2 ? 2 : 1;
      return dit(x, y, u < -0.55 ? 0.1 : u < -0.35 ? 0 : 0.12 + 0.6 * clamp(u + 0.2));
    }, 2.5);
  }
  function capTop(lit, chase) {
    const top = ell(CX, 66, 50, 29), side = union(top, ell(CX, 76, 50, 29), rrect(CX - 50, 66, 100, 10, 0));
    paint(side, (x, y) => dit(x, y, 0.45 + 0.4 * clamp((x - CX) / 50 + 0.2)), 3);
    paint(top, (x, y) => dit(x, y, x - CX + (y - 66) * 1.6 > 44 ? 0.25 : 0), 2);
    paint(ell(CX, 66, 35, 20), lit ? flat(0.18) : sphere(CX, 66, 42, 26, 0.45, 0.95), 2);
    paint(star(CX, 66, lit ? 28 : 24, lit ? 13 : 11, 0, 5, 0.66), 2, 2.5);
    paint(star(CX, 66, 11, 5, 0, 5, 0.66), lit ? 1 : flat(0.4), 1);
    for (let k = 0; k < 10; k++) {
      const t = k * TAU / 10 + 0.31;
      const x = Math.round(CX + 42.5 * Math.cos(t)), y = Math.round(66 + 24.5 * Math.sin(t));
      const on = lit || (k + chase) % 5 < 2;
      paint(ell(x, y, 3.4, 2.8), on ? 2 : 1, 1.5);
      if (on) dot(x + 1, y + 1, 1);
    }
  }
  function scene(f) {
    const u = (f - 10 + 48) % 48, lit = u < 9;
    const sink = u < 3 ? 4 : u < 6 ? 2 : u < 9 ? 1 : 0;
    put(layer("base", base));
    const chase = Math.floor(f / 3) % 5;
    put(layer("cap" + (lit ? "L" : chase), () => capTop(lit, chase)), 0, sink);
    if (lit) {
      const k = u / 9;
      for (const t of [2.75, 3.3, 3.85, 4.4, 4.95]) {
        const r0 = 1.07 + 0.05 * k, r1 = 1.19;
        path([[CX + 50 * r0 * Math.cos(t), 70 + 32 * r0 * Math.sin(t)], [CX + 50 * r1 * Math.cos(t), 70 + 32 * r1 * Math.sin(t)]], 3, 2, 1.6);
      }
      spark(108, 50, 15 * (1 - k));
    }
    const d = Math.pow(Math.sin(Math.PI * u / 48), 0.7);
    const bx = Math.round(115 + 12 * d), by = Math.round(43 - 19 * d);
    if (u > 2 && u < 20) {
      for (let j = 1; j <= 2; j++) paint(ell(bx - 7 * j, by + 8 * j, 3.5 - j, 3.5 - j), 2, 1.5);
    }
    paint(ell(bx, by, 14.5, 14.5), (x, y) => {
      const px = (x - bx) / 14.5, py = (y - by) / 14.5;
      if ((px + 0.38) ** 2 + (py + 0.42) ** 2 < 0.07) return 2;
      const band = py - 0.22 * px * px;
      if (band > 0.02 && band < 0.28) return dit(x, y, 0.8);
      if (band >= 0.28) return dit(x, y, px * px + py * py > 0.72 ? 0.1 : 0.45);
      return dit(x, y, px > 0.35 ? 0.35 : 0.06);
    }, 2.5);
    twinkle(f, 34, 24, 28, 8);
    twinkle(f, 22, 134, 82, 7);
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
return play_pinball_bumper_mono;
},
function(){
const play_gachapon_capsule_mono = (() => {
  // カプセルトイ玉　1bit 12fps 48コマ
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

  // ころんと揺れる二色カプセルと中の星
  const R = 55;
  function scene(f, a) {
    const tilt = 0.2 * Math.sin(a), cx = 78 + Math.round(tilt * 26), cy = 74;
    const c = Math.cos(tilt), s = Math.sin(tilt);
    shadow(cx + 2, 135, 46, 7);
    const local = (x, y) => [(x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s];
    const curve = u => 10 * Math.max(0, 1 - (u / R) * (u / R));
    const sx = cx + Math.round(6 * Math.sin(a - 0.9)), sy = cy - 22 - Math.round(4 * Math.abs(Math.sin(a * 2)));
    const rot = -tilt * 1.6 + 0.1 * Math.sin(a * 2);
    paint(ell(cx, cy, R, R), (x, y) => {
      const [u, v] = local(x, y), r2 = (u * u + v * v) / (R * R), k = curve(u);
      if (v > k - 3) return 2;
      if (v > -k) {
        if (Math.abs(v + k) < 1.6) return 1;
        return dit(x, y, r2 > 0.8 ? 0.45 : 0.2);
      }
      return dit(x, y, r2 > 0.86 && u + v > -30 ? 0.3 : 0);
    }, 3);
    const body = star(sx, sy, 23, 11.5, rot);
    paint(body, rim(body, 4, 3, 0, 0.2, 0.45), 2.5);
    const ex = Math.round(sx + 2 * Math.sin(rot)), ey = sy;
    for (const d of [-5, 5]) paint(ell(ex + d, ey, 1.7, 2.6), 1, 0);
    path(arc(ex, ey + 3, 4, 3.5, 0.3, Math.PI - 0.3, 8), 1.6);
    for (const d of [-9, 9]) { dot(ex + d, ey + 4, 1); dot(ex + d + 2, ey + 4, 1); }
    // 手前のカップ
    const cup = reg(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const [u, v] = local(x, y);
      return u * u + v * v <= R * R && v > curve(u) - 3;
    });
    paint(cup, (x, y) => {
      const [u, v] = local(x, y), k = curve(u), nu = u / R, nv = v / R;
      if (v < k - 1) return 1;
      if (v < k + 5) return dit(x, y, nu > 0.55 ? 0.3 : 0);
      if (v < k + 7.5) return 1;
      const r2 = nu * nu + nv * nv, z = Math.sqrt(Math.max(0, 1 - r2));
      if (r2 > 0.58 && r2 < 0.72 && nu < -0.2 && v > k + 12) return 2;
      if (r2 > 0.82 && r2 < 0.9 && nu > 0.3) return 2;
      const l = clamp(-0.45 * nu - 0.6 * nv + 0.66 * z);
      return dit(x, y, 0.28 + 0.55 * (1 - l));
    }, 0);
    // ガラスの反射
    path(arc(cx, cy, 45, 45, 3.5, 4.2), 5, 2, 1.2);
    path(arc(cx, cy, 45, 45, 3.22, 3.34, 4), 5, 2, 1.2);
    path(arc(cx, cy, 47, 47, 5.6, 6.0, 8), 1.4);
    const p = pulse(f, 6, 18);
    if (p > 0.3) {
      for (let i = 0; i < 5; i++) {
        const t = rot - Math.PI / 2 + i * TAU / 5 + TAU / 10;
        path([[sx + Math.cos(t) * 19, sy + Math.sin(t) * 19], [sx + Math.cos(t) * (20 + 7 * p), sy + Math.sin(t) * (20 + 7 * p)]], 2);
      }
    }
    twinkle(f, 28, sx + 16, sy - 14, 9);
    twinkle(f, 2, 22, 30, 8);
    twinkle(f, 34, 136, 114, 7);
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
return play_gachapon_capsule_mono;
},
function(){
const play_confetti_popper_mono = (() => {
  // パーティーくす玉　1bit 12fps 48コマ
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

  // クラッカーから紙テープと星が弾ける
  const MX = 62, MY = 90, H = Math.SQRT1_2;
  function cone() {
    const body = poly([[17, 135], [45, 73], [79, 107], [23, 141]]);
    paint(body, (x, y) => {
      const along = ((x - 20) - (y - 138)) * H, across = ((x - 20) + (y - 138)) * H;
      const w = Math.max(4, along * 0.36), n = across / w;
      const stripe = Math.floor((along + across * across / 70) / 11) % 2;
      if (n > -0.55 && n < -0.32 && along > 14) return 2;
      if (stripe) return dit(x, y, n > 0.3 ? 0.3 : 0);
      return dit(x, y, 0.6 + 0.35 * clamp(n));
    }, 3);
    paint(ell(MX, MY, 25, 11.5, Math.PI / 4), (x, y) => dit(x, y, x + y > MX + MY + 8 ? 0.3 : 0), 2.5);
    paint(ell(MX + 1, MY - 1, 18, 6.5, Math.PI / 4), (x, y) => dit(x, y, x - y < -30 ? 0.7 : 1), 0);
  }
  function ribbon(i, f, a) {
    const th = [-1.78, -1.22, -0.66, -0.14][i], len = [66, 76, 82, 65][i];
    const ux = Math.cos(th), uy = Math.sin(th), p = [];
    const grow = 0.9 + 0.1 * pulse(f, 0, 30);
    for (let k = 0; k <= 26; k++) {
      const s = k / 26, d = 8 + len * s * grow;
      const w = Math.sin(s * 10 - a * 3 + i * 1.7) * 8 * Math.min(1, s * 2);
      p.push([MX + ux * d - uy * w, MY + uy * d + ux * w + 10 * s * s]);
    }
    if (i === 1) path(p, 4, 1, 0);
    else path(p, 4, 2, 1.8);
    if (i === 2) for (let k = 2; k < 26; k += 4) path([p[k], p[k + 1]], 4, 1);
    if (i === 0) for (let k = 1; k < 26; k += 3) dot(Math.round(p[k][0]), Math.round(p[k][1]), 1);
  }
  const BITS = [
    [-1.95, 62, 0, 0], [-1.62, 54, 17, 1], [-1.42, 72, 31, 2], [-1.05, 56, 8, 0],
    [-0.92, 80, 40, 1], [-0.48, 58, 23, 2], [-0.3, 62, 3, 0], [0.02, 60, 35, 1],
    [-1.3, 44, 44, 0], [-0.75, 40, 14, 2], [-1.75, 70, 26, 1], [-0.1, 46, 20, 2]
  ];
  function scene(f, a) {
    const kick = f < 8 ? Math.round(4 * Math.sin(Math.PI * f / 8)) : 0;
    shadow(40, 140, 28, 5);
    for (let i = 0; i < 4; i++) ribbon(i, f, a);
    for (const [th, D, off, kind] of BITS) {
      const p = ((f + off) % 48) / 48, e = 1 - (1 - p) * (1 - p);
      const x = MX + Math.cos(th) * (16 + D * e), y = MY + Math.sin(th) * (16 + D * e) + 16 * p * p;
      const k = p < 0.12 ? p / 0.12 : p > 0.82 ? (1 - p) / 0.18 : 1;
      if (k < 0.3) continue;
      const t = a * 3 + off;
      if (kind === 0) {
        const c = Math.cos(t) * 5 * k, s = Math.sin(t) * 5 * k;
        paint(poly([[x + c, y + s], [x - s * 0.7, y + c * 0.7], [x - c, y - s], [x + s * 0.7, y - c * 0.7]]), 2, 2);
      } else if (kind === 1) {
        paint(ell(x, y, 3.8 * k, 3.8 * k), 1, 0);
        dot(Math.round(x - 1), Math.round(y - 1), 2);
      } else {
        paint(poly([0, 1, 2].map(j => [x + Math.cos(t + j * TAU / 3) * 6 * k, y + Math.sin(t + j * TAU / 3) * 6 * k])), flat(0.45), 1.5);
      }
    }
    const big = [[106, 30, 12, 0], [128, 64, 9, 2], [70, 24, 9, 4]];
    for (const [x, y, r, ph] of big) {
      const sy = y + Math.round(3 * Math.sin(a * 2 + ph));
      const st = star(x, sy, r, r * 0.48, 0.3 * Math.sin(a + ph));
      paint(st, rim(st, 3, 2, 0, 0.2, 0.5), 2.5);
    }
    put(layer("cone", cone), -kick, kick);
    if (f < 10) {
      spark(MX + 9, MY - 9, 17 * (1 - f / 10));
    }
    twinkle(f, 20, 136, 26, 9);
    twinkle(f, 38, 30, 46, 9);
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
return play_confetti_popper_mono;
},
function(){
const med_hospital_bed_mono = (() => {
  // 病院の白いベッド　1bit 12fps 48コマ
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

  // 柵つきの病院ベッド。掛け布団がゆっくり上下する
  const tube = (x0, y0, x1, y1, r = 3.2) => {
    paint(cap(x0, y0, x1, y1, r), (x, y) => {
      const dx = x1 - x0, dy = y1 - y0, n = ((x - x0) * -dy + (y - y0) * dx) / (Math.hypot(dx, dy) || 1);
      const side = Math.abs(dy) > Math.abs(dx) ? -n : n;
      return dit(x, y, Math.abs(dy) > Math.abs(dx) ? (side < -0.5 ? 0 : 0.5) : (side < 0.5 ? 0 : 0.5));
    }, 2);
  };
  function wheel(x, y, r) {
    paint(ell(x, y, r, r), 1, 1);
    paint(ell(x, y, r * 0.55, r * 0.55), flat(0.3), 0);
    paint(ell(x, y, 1.6, 1.6), 1, 0);
    dot(x - 4, y - 5, 2); dot(x - 5, y - 4, 2); dot(x - 3, y - 6, 2);
  }
  function headRail(x, yf, yb, h) {
    const w = 18;
    tube(x + w, yb, x + w, yb + h, 3.2);
    for (const k of [0.33, 0.66]) tube(x + w * k, yf - 16 * k, x + w * k, yf - 16 * k + 30, 1.6);
    tube(x, yf + 30, x + w, yb + 30, 2.4);
    tube(x, yf, x + w, yb, 3.6);
    paint(ell(x + w, yb - 1, 4.5, 4.5), sphere(x + w, yb - 1, 5, 5, 0, 0.7), 1.5);
  }
  function base() {
    shadow(80, 132, 66, 9);
    // 奥の脚
    tube(46, 98, 46, 112, 2.6); wheel(46, 116, 6);
    tube(136, 92, 136, 108, 2.6); wheel(136, 112, 6);
    headRail(20, 40, 24, 70);
    // マットレス
    paint(poly([[22, 80], [122, 80], [140, 64], [40, 64]]), (x, y) => dit(x, y, (y - 64) < 4 ? 0.2 : 0), 2.5);
    paint(poly([[122, 80], [140, 64], [140, 80], [122, 96]]), flat(0.4), 2);
    paint(rrect(22, 80, 100, 16, 3), (x, y) => (y === 84 ? 1 : dit(x, y, y > 91 ? 0.3 : y > 87 ? 0.12 : 0)), 2.5);
    // 床板の金属枠
    paint(poly([[122, 96], [140, 80], [140, 88], [122, 105]]), flat(0.7), 2);
    paint(rrect(20, 96, 104, 9, 3), (x, y) => (y < 99 ? 2 : dit(x, y, 0.5)), 2.5);
    for (let x = 30; x < 120; x += 18) paint(ell(x, 101, 1.5, 1.5), 1, 0);
    // まくら
    const pillow = union(ell(51, 68, 19, 11, -0.6), ell(40, 76, 7, 6), ell(63, 61, 7, 6));
    paint(pillow, rim(pillow, 3, 4, 0.04, 0.2, 0.45), 2.5);
    path(bez([42, 72], [48, 66], [55, 66], [62, 63], 10), 1.3);
    path([[39, 75], [44, 74]], 1.3);
  }
  function blanket(lift) {
    const crest = bez([80, 64], [94, 62 - lift * 2], [122, 60 - lift * 1.4], [141, 64], 18);
    const top = poly([[62, 80], ...crest, [124, 80]]);
    paint(top, (x, y) => dit(x, y, y > 75 ? 0.12 : 0.3 - clamp((72 - y) / 14) * 0.2), 2.5);
    paint(poly([[124, 80], [141, 64], [141, 86], [124, 103]]), flat(0.62), 2);
    const front = poly([[62, 80], [124, 80], [124, 103], [112, 101], [100, 104], [86, 101], [72, 104], [62, 101]]);
    paint(front, (x, y) => dit(x, y, y < 83 ? 0.08 : 0.34 + ((x + 2) % 25 < 5 ? 0.2 : 0)), 2.5);
    // ひし形のキルト目
    for (let x = 70; x < 122; x += 12) {
      for (const y of [89, 96]) { const ox = y === 96 ? 6 : 0; dot(x + ox, y, 2); dot(x + ox + 1, y, 2); dot(x + ox, y - 1, 2); }
    }
    path([[81, 80], [95, 68 - Math.round(lift * 0.6)]], 1.4);
    path([[104, 80], [119, 67 - Math.round(lift * 0.6)]], 1.4);
    // 折り返した白いシーツ
    paint(poly([[58, 80], [76, 64], [88, 64 - lift * 0.5], [70, 80]]), 2, 2);
    paint(rrect(58, 80, 12, 21, 3), (x, y) => dit(x, y, x > 66 ? 0.25 : 0), 2);
  }
  function scene(f, a) {
    const lift = Math.round((Math.sin(a) + 1) * 3);
    put(layer("base", base));
    put(layer("blanket" + lift, () => blanket(lift)));
    // 手前の脚と足元の柵
    tube(30, 105, 30, 120, 3); wheel(30, 126, 8);
    tube(116, 105, 116, 120, 3); wheel(116, 126, 8);
    tube(20, 40, 20, 114, 3.8);
    paint(ell(20, 39, 4.8, 4.8), sphere(20, 39, 5, 5, 0, 0.7), 1.5);
    headRail(124, 66, 50, 50);
    tube(124, 66, 124, 114, 3.8);
    paint(ell(124, 65, 4.8, 4.8), sphere(124, 65, 5, 5, 0, 0.7), 1.5);
    // 安心のハート
    const hy = 34 + Math.round(3 * Math.sin(a)), k = 1 + 0.12 * (pulse(f, 4, 8) + pulse(f, 28, 8));
    const heart = union(ell(84 - 5 * k, hy - 2, 6.5 * k, 6.5 * k), ell(84 + 5 * k, hy - 2, 6.5 * k, 6.5 * k),
      poly([[84 - 11 * k, hy], [84 + 11 * k, hy], [84, hy + 12 * k]]));
    paint(heart, sphere(84, hy, 13, 13, 0.25, 0.8), 2.5);
    paint(ell(80, hy - 4, 2, 2), 2, 0);
    twinkle(f, 6, 108, 26, 10);
    twinkle(f, 22, 62, 40, 8);
    twinkle(f, 36, 134, 32, 8);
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
return med_hospital_bed_mono;
},
function(){
const med_tablet_sheet_mono = (() => {
  // 錠剤のアルミシート　1bit 12fps 48コマ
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

  // 傾いた銀シート。右上の一粒がぽんと浮いて戻る
  const CX = 68, CY = 82, TH = -0.14, C = Math.cos(TH), SN = Math.sin(TH);
  const W = (u, v) => [CX + u * C - v * SN, CY + u * SN + v * C];
  const local = (x, y) => [(x - CX) * C + (y - CY) * SN, (y - CY) * C - (x - CX) * SN];
  const inSheet = (u, v, hw, hh, r) => {
    const ex = u - Math.max(-hw + r, Math.min(hw - r, u)), ey = v - Math.max(-hh + r, Math.min(hh - r, v));
    return Math.abs(u) <= hw && Math.abs(v) <= hh && ex * ex + ey * ey <= r * r;
  };
  const sheet = (dx, dy) => reg(CX - 56, CY - 66, CX + 62, CY + 68, (x, y) => {
    const [u, v] = local(x - dx, y - dy);
    return inSheet(u, v, 45, 58, 9);
  });
  function pill(x, y, r) {
    paint(ell(x, y, r, r), sphere(x - 1, y - 1, r * 1.25, r * 1.25, 0, 0.55), 1.8);
    path([[x - r * 0.62, y + r * 0.34], [x + r * 0.62, y - r * 0.34]], 1.4);
    path([[x - r * 0.62 + 1, y + r * 0.34 + 2], [x + r * 0.5 + 1, y - r * 0.26 + 2]], 1, 2);
    paint(ell(x - r * 0.42, y - r * 0.45, 2.6, 1.7, -0.7), 2, 0);
  }
  function cell(x, y) {
    paint(ell(x + 1.5, y + 1.5, 16.5, 16.5), (px, py) => dit(px, py, px + py > x + y ? 0.6 : 0.1), 1.5);
  }
  function blister(x, y) {
    paint(ell(x, y, 14, 14), 2, 1);
    pill(x, y, 11.5);
  }
  const SPOTS = [-35, 0, 35].flatMap(v => [W(-21, v), W(21, v)]);
  function base() {
    shadow(76, 144, 46, 5);
    paint(sheet(5, 4), flat(0.75), 3);
    paint(sheet(0, 0), (x, y) => {
      const [u, v] = local(x, y);
      if (!inSheet(u, v, 42, 55, 7)) return u + v > 40 ? 1 : 2;
      return dit(x, y, 0.24 + 0.3 * clamp((u + v) / 190 + 0.5));
    }, 2);
    // 切り取り線とふちの圧着目
    for (let t = -54; t <= 54; t += 6) path([W(0, t), W(0, t + 2.5)], 1.4);
    for (const v of [-18, 18]) for (let t = -40; t <= 38; t += 6) path([W(t, v), W(t + 2.5, v)], 1.4);
    for (let t = -36; t <= 36; t += 5) for (const v of [-52, 52]) { const p = W(t, v); dot(Math.round(p[0]), Math.round(p[1]), 1); }
    SPOTS.forEach(([x, y], k) => { if (k !== 1) { cell(x, y); blister(x, y); } });
  }
  // 光沢が通る画素 [位置, 斜め座標, 銀地かどうか]
  const shine = [];
  for (let y = 16; y < 148; y++) {
    for (let x = 14; x < 134; x++) {
      const [u, v] = local(x, y);
      if (inSheet(u, v, 42, 55, 7)) shine.push([x, y, u + v * 0.6, SPOTS.every(p => Math.hypot(x - p[0], y - p[1]) > 17.5)]);
    }
  }
  function scene(f, a) {
    const gloss = -100 + f * 200 / 48;
    const u = (f + 14) % 48;
    const lift = u < 8 ? Math.sin(u / 8 * Math.PI / 2) : u < 26 ? 1 + 0.06 * Math.sin((u - 8) / 18 * TAU * 2) : u < 36 ? (1 + Math.cos((u - 26) / 10 * Math.PI)) / 2 : 0;
    put(layer("base", base));
    const [hx, hy] = SPOTS[1];
    cell(hx, hy);
    if (lift > 0.25) {
      paint(ell(hx, hy, 13.5, 13.5), flat(0.5), 1);
      paint(star(hx, hy, 13, 6, 0.3, 7), 1, 0);
      path([[hx - 11, hy + 5], [hx - 3, hy + 1]], 2.4, 2, 1);
      path([[hx + 4, hy + 10], [hx + 2, hy + 2]], 2.4, 2, 1);
      path([[hx + 9, hy - 8], [hx + 2, hy - 2]], 2.4, 2, 1);
    } else blister(hx, hy);
    for (const [x, y, s, silver] of shine) {
      const band = s - gloss;
      if ((Math.abs(band) < 7 && (silver || ((x + y) & 1))) || Math.abs(band - 11) < 1) dot(x, y, 2);
    }
    if (lift > 0.25) {
      const px = hx + 27 * lift, py = hy - 18 * lift;
      pill(px, py, 12);
      if (lift > 0.8) {
        for (const [ax, ay, bx, by] of [[15, -5, 21, -8], [15, 7, 22, 10], [3, 16, 4, 22]]) {
          path([[px + ax, py + ay], [px + bx, py + by]], 2.4, 2, 1.3);
        }
      }
    }
    twinkle(f, 2, 24, 26, 9);
    twinkle(f, 26, 130, 100, 10);
    twinkle(f, 38, 126, 50, 7);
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
return med_tablet_sheet_mono;
},
function(){
const med_gauze_roll_mono = (() => {
  // 白い包帯ロール　1bit 12fps 48コマ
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

  // 横倒しの包帯ロール。垂れた端がふわりと波打つ
  const LX = 47, RX = 98, CY = 63, rx = 23, ry = 40;
  function weave(x, y, d) {
    if (d === 0 && x % 5 === 0 && y % 4 === 0) return 1;
    if (d === 0 && x % 5 === 2 && y % 4 === 2) return 1;
    return dit(x, y, d);
  }
  function roll() {
    shadow(82, 136, 60, 8);
    const body = union(rrect(LX, CY - ry, RX - LX, ry * 2, 0), ell(RX, CY, rx, ry));
    paint(body, (x, y) => {
      const v = (y - CY) / ry;
      return weave(x, y, v > 0.82 ? 0.5 : v > 0.58 ? 0.3 : v > 0.36 ? 0.14 : v < -0.86 ? 0.12 : 0);
    }, 3);
    for (const [o, d] of [[20, 0], [40, 0]]) {
      path(arc(LX + o, CY, rx * 0.95, ry - 1, -1.45, 1.45, 24), 1.2);
      path(arc(LX + o + 3, CY, rx * 0.95, ry - 5, -0.9 + d, 0.6, 16), 1);
    }
    paint(ell(LX, CY, rx, ry), (x, y) => dit(x, y, (x - LX) / rx + (y - CY) / ry > 0.7 ? 0.25 : 0), 2.5);
    const sp = [];
    for (let i = 0; i <= 90; i++) {
      const t = i / 90, th = t * TAU * 3.4 - 0.6, k = 0.86 - t * 0.6;
      sp.push([LX + rx * k * Math.cos(th), CY + ry * k * Math.sin(th)]);
    }
    path(sp, 1.5);
    paint(ell(LX, CY, 5, 9), 1, 0);
    paint(ell(LX - 1, CY - 2, 2, 4), flat(0.6), 0);
  }
  function tail(f, a) {
    const top = [], bot = [], mid = [];
    for (let i = 0; i <= 20; i++) {
      const s = i / 20;
      const x = 76 + 64 * s, wave = 7 * s * Math.sin(s * 6.5 - a * 2);
      const y = 93 + 26 * s * s * (3 - 2 * s) + wave, h = 10 + 6 * s;
      top.push([x, y - h]);
      bot.push([x - 7 * (1 - s), y + h]);
      mid.push([x - 3 * (1 - s), y]);
    }
    const shape = poly(top.concat(bot.slice().reverse()));
    paint(shape, (x, y) => {
      if (!shape.f(x, y + 6)) return dit(x, y, 0.4);
      if (!shape.f(x, y + 10)) return dit(x, y, 0.18);
      return (x + y) % 6 === 0 && (x - y + 156) % 3 === 0 ? 1 : 2;
    }, 2.5);
    path(mid.slice(1, 14), 1);
    // ほつれた糸
    const [ex, ey] = top[20], [, by] = bot[20];
    for (let i = 0; i < 6; i++) {
      const y = ey + 2 + i * (by - ey - 4) / 5;
      path([[ex, y], [ex + 3 + (i % 2) * 3, y + Math.sin(a * 2 + i) * 2]], 1.5);
    }
  }
  function scene(f, a) {
    put(layer("roll", roll));
    tail(f, a);
    twinkle(f, 4, 118, 26, 11);
    twinkle(f, 24, 24, 114, 8);
    twinkle(f, 34, 138, 70, 8);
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
return med_gauze_roll_mono;
},
function(){
const med_hot_water_bottle_mono = (() => {
  // 赤い湯たんぽ　1bit 12fps 48コマ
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

  // 編み目模様の湯たんぽ。ゆらゆら揺れて湯気が昇る
  const heart = (cx, cy, k) => union(ell(cx - 8 * k, cy - 4 * k, 10 * k, 10 * k), ell(cx + 8 * k, cy - 4 * k, 10 * k, 10 * k),
    poly([[cx - 16.9 * k, cy + k], [cx, cy - 5 * k], [cx + 16.9 * k, cy + k], [cx, cy + 18 * k]]));
  function bottle() {
    const neck = rrect(64, 36, 28, 22, 3);
    const body = union(rrect(37, 58, 82, 82, 27), poly([[64, 44], [92, 44], [96, 52], [116, 68], [118, 84], [38, 84], [40, 68], [60, 52]]));
    paint(neck, (x, y) => dit(x, y, 0.3 + 0.45 * clamp((x - 70) / 22)), 3);
    paint(body, (x, y) => {
      const u = (x - 78) / 41, v = (y - 96) / 46;
      const d = 0.44 + 0.34 * clamp(u * 0.8 + v * 0.45);
      if (!body.f(x + 7, y + 5)) return dit(x, y, 0.92);
      const p = (x + y + 4) % 13, q = (x - y + 160) % 13;
      if (p === 0 || q === 0) return 1;
      if ((p === 1 || q === 12) && u + v < 0.75) return 2;
      return dit(x, y, d);
    }, 3);
    // 縫いふち
    const inner = union(rrect(43, 64, 70, 70, 22), poly([[66, 50], [90, 50], [94, 56], [110, 70], [112, 86], [44, 86], [46, 70], [62, 56]]));
    const seam = minus(inner, union(rrect(45, 66, 66, 66, 20), poly([[68, 52], [88, 52], [92, 58], [108, 72], [110, 88], [46, 88], [48, 72], [64, 58]])));
    paint(seam, (x, y) => (x + y > 210 ? dit(x, y, 0.4) : 2), 0);
    path([[50, 86], [50, 112]], 5, 2, 1);
    path([[50, 120], [51, 123]], 5, 2, 1);
    paint(heart(79, 97, 1.12), (x, y) => dit(x, y, x + y > 188 ? 0.25 : 0), 3);
    paint(rrect(61, 40, 34, 6, 3), 2, 2);
    const lid = rrect(60, 20, 36, 20, 6);
    paint(lid, (x, y) => ((x - 60) % 7 < 2 && y > 24 ? 1 : dit(x, y, 0.55 * clamp((x - 72) / 22))), 3);
    path([[64, 24], [82, 23]], 2, 2);
  }
  function steam(x0, f, a, ph) {
    const p = [];
    for (let i = 0; i <= 30; i++) {
      const s = i / 30;
      p.push([x0 + Math.sin(s * 7.5 - a * 2 + ph) * (3 + 4 * s), 94 - 66 * s]);
    }
    path(p, i => (i > 25 ? 2.4 : 3.6), 2, 1.7, i => (i / 30 * 1.15 - f / 24 + ph + 4) % 1 < 0.76);
  }
  function scene(f, a) {
    const lean = 0.045 * Math.sin(a);
    shadow(78, 141, 50, 7);
    steam(22, f, a, 0);
    steam(134, f, a, 0.5);
    put(layer("bottle", bottle), 0, 0, lean, 138);
    const k = pulse(f, 8, 14);
    if (k > 0.3) {
      const dx = Math.round(lean * 40);
      for (let i = 0; i < 8; i++) {
        const t = i * TAU / 8 + TAU / 16, r0 = 24, r1 = 25 + 6 * k;
        path([[79 + dx + Math.cos(t) * r0, 98 + Math.sin(t) * r0], [79 + dx + Math.cos(t) * r1, 98 + Math.sin(t) * r1]], 2.4, 2, 1.2);
      }
    }
    twinkle(f, 0, 122, 26, 10);
    twinkle(f, 18, 32, 34, 9);
    twinkle(f, 34, 134, 124, 8);
    twinkle(f, 28, 22, 116, 8);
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
return med_hot_water_bottle_mono;
},
function(){
const med_cotton_balls_mono = (() => {
  // 医療用脱脂綿皿　1bit 12fps 48コマ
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

  // そら豆形の金属トレーに脱脂綿玉が三つ
  const dish = minus(ell(78, 103, 65, 29), ell(78, 141, 30, 18));
  const hollow = minus(ell(78, 102, 56, 22), ell(78, 137, 34, 20));
  const wall = reg(13, 74, 143, 147, (x, y) => dish.f(x, y) || dish.f(x, y - 4) || dish.f(x, y - 9) || dish.f(x, y - 13));
  function tray() {
    shadow(80, 137, 66, 13);
    paint(wall, (x, y) => {
      const u = (x - 78) / 65;
      if (Math.abs(u + 0.62) < 0.08) return 2;
      if (Math.abs(u + 0.44) < 0.03) return dit(x, y, 0.15);
      return dit(x, y, 0.28 + 0.5 * clamp(u * 0.8 + 0.25));
    }, 3);
    paint(dish, (x, y) => dit(x, y, x - 78 + (y - 103) * 2 > 62 ? 0.3 : 0), 2);
    paint(hollow, (x, y) => dit(x, y, clamp(0.62 - (y - 82) / 80)), 1.5);
  }
  function cotton(x, y, r, seed) {
    const parts = [ell(x, y, r * 0.86, r * 0.8)];
    for (let i = 0; i < 9; i++) {
      const t = i * TAU / 9 + seed, k = r * (0.33 + 0.04 * ((i * 5 + seed) % 3));
      parts.push(ell(x + Math.cos(t) * r * 0.7, y + Math.sin(t) * r * 0.64, k, k));
    }
    const ball = union(...parts);
    paint(ball, (px, py) => {
      if (!ball.f(px + 3, py + 4)) return dit(px, py, 0.55);
      if (!ball.f(px + 7, py + 9)) return dit(px, py, 0.3);
      const u = (px - x) / r, v = (py - y) / r;
      return dit(px, py, clamp((u * 0.4 + v * 0.8 - 0.1) * 0.35));
    }, 2.5);
    for (const [ox, oy, a0, rr] of [[-0.38, -0.2, 3.5, 6], [0.22, -0.4, 4.2, 5], [0.05, 0.18, 0.4, 6], [0.42, 0.02, 5.2, 4], [-0.28, 0.36, 2.2, 4]]) {
      path(arc(x + ox * r, y + oy * r, rr, rr * 0.8, a0 + seed, a0 + seed + 1.7, 8), 1.2);
    }
  }
  function scene(f, a) {
    put(layer("tray", tray));
    const bob = k => Math.round(2.4 * Math.sin(a * 2 + k));
    put(layer("back", () => cotton(78, 68, 27, 0.2)), 0, bob(0));
    put(layer("left", () => cotton(50, 90, 23, 0.9)), 0, bob(2.1));
    put(layer("right", () => cotton(106, 90, 23, 0.5)), 0, bob(4.2));
    // トレー前面を走る光
    const pos = -6 + f * 180 / 48;
    for (let y = 100; y < 146; y++) {
      for (let x = 14; x < 143; x++) {
        const d = x + (y - 100) * 0.5 - pos;
        if (d < 0 || d > 8 || (d > 4 && d < 6)) continue;
        if (wall.f(x, y) && !dish.f(x, y) && wall.f(x, y + 3)) dot(x, y, 2);
      }
    }
    twinkle(f, 6, 30, 44, 10);
    twinkle(f, 20, 128, 58, 9);
    twinkle(f, 34, 36, 124, 8);
    twinkle(f, 40, 108, 36, 8);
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
return med_cotton_balls_mono;
},
function(){
const med_health_heart_cross_mono = (() => {
  // 健康ハート十字　1bit 12fps 48コマ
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

  // どくんと二拍打つハートと白十字
  function heartShape(cx, cy, k) {
    const p = [];
    for (let i = 0; i < 96; i++) {
      const t = i * TAU / 96;
      const x = 16 * Math.sin(t) ** 3;
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      p.push([cx + x * k, cy + y * k]);
    }
    return poly(p);
  }
  function scene(f) {
    const beat = Math.max(0, pulse(f % 24, 0, 8), 0.65 * pulse(f % 24, 8, 8));
    const k = 3.62 * (1 + 0.075 * beat), cx = 78, cy = 68;
    shadow(78, 139, 34 + Math.round(6 * beat), 5);
    const heart = heartShape(cx, cy, k);
    paint(heart, (x, y) => {
      const u = (x - cx) / (16 * k), v = (y - cy - 2 * k) / (15 * k);
      if (!heart.f(x + 7, y + 6)) return dit(x, y, 0.96);
      if (!heart.f(x - 4, y - 3)) return dit(x, y, 0.35);
      return dit(x, y, clamp(0.55 + 0.3 * u + 0.28 * v));
    }, 3.5);
    path(arc(cx - 7.6 * k, cy - 4 * k, 5.6 * k, 5.6 * k, 3.35, 4.55), 6, 2, 1);
    paint(ell(cx - 13 * k, cy + 0.6 * k, 3.4, 3.4), 2, 1);
    const s = 1 + 0.07 * beat, A = 11 * s, B = 29 * s, my = cy + 3;
    const cross = poly([[-A, -B], [A, -B], [A, -A], [B, -A], [B, A], [A, A], [A, B], [-A, B], [-A, A], [-B, A], [-B, -A], [-A, -A]]
      .map(([x, y]) => [cx + x, my + y]));
    const glint = -70 + f * 140 / 24 % 140;
    paint(cross, (x, y) => {
      if (!cross.f(x + 4, y + 4)) return dit(x, y, 0.35);
      const d = x - cx + (y - my) - glint;
      if (d > 0 && d < 5) return dit(x, y, 0.3);
      return 2;
    }, 3.5);
    if (beat > 0.35) {
      const r = 3 + 5 * beat;
      for (const [x, y, dx, dy] of [[17, 27, -0.8, -0.6], [42, 14, -0.3, -0.95], [139, 27, 0.8, -0.6], [114, 14, 0.3, -0.95], [23, 108, -0.8, 0.6], [133, 108, 0.8, 0.6]]) {
        path([[x - dx * r / 2, y - dy * r / 2], [x + dx * r / 2, y + dy * r / 2]], 3, 2, 1.5);
      }
    }
    twinkle(f, 10, 80, 20, 8);
    twinkle(f, 2, 108, 36, 11);
    twinkle(f, 28, 28, 120, 9);
    twinkle(f, 36, 130, 116, 8);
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
return med_health_heart_cross_mono;
}
]);
