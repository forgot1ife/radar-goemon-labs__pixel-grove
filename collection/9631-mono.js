window.pixelBatch("9631-mono",[
function(){
const street_fire_alarm_box_mono = (() => {
  // 火災報知器ボタン　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const CY = 89;

  function still() {
    // 厚みと本体（赤は中間の網点）
    ell(81, CY + 4, 47, 47, (x, y) => ((y % 4) < 2 ? 0.75 : 1), 2.5);
    ell(77, CY, 47, 47, sph(77, CY, 47, 47, 0.3, 0.86), 2.5);
    tube(arcp(77, CY, 42.5, 42.5, 3.45, 4.5, 24), 3.4, 0, 0);
    tube(arcp(77, CY, 42.5, 42.5, 4.7, 4.9, 6), 3.4, 0, 0);
    tube(arcp(77, CY, 42.5, 42.5, 0.35, 1.25, 20), 1.6, 0.3, 0);
    for (const a of [0.785, 2.356, 3.927, 5.498]) {
      const x = 77 + Math.cos(a) * 39, y = CY + Math.sin(a) * 39;
      ell(x, y, 3.6, 3.6, sph(x, y, 4, 4, 0, 0.8), 1.5);
      seg(x - 2, y + 2, x + 2, y - 2, 1.2, 1);
    }
    // 白い枠
    ell(77, CY, 33, 33, sph(77, CY, 33, 33, 0, 0.42), 2.5);
    poly([[47, CY - 6], [54, CY], [47, CY + 6]], 1, 0);
    poly([[107, CY - 6], [100, CY], [107, CY + 6]], 1, 0);
    for (let i = -1; i <= 1; i++) {
      seg(77 + i * 7, CY - 29, 77 + i * 7, CY - 26, 2.4, 1);
      seg(77 + i * 7, CY + 26, 77 + i * 7, CY + 29, 2.4, 1);
    }
    ell(77, CY, 22.5, 22.5, 1, 0);
    ell(77, CY, 20, 20, sph(77, CY, 20, 20, 0, 0.3), 0);
    // 押しボタン
    ell(78, CY + 1, 13, 13, 1, 0);
    ell(77, CY, 11, 11, sph(77, CY, 11, 11, 0.25, 0.85), 0);
    // 透明カバーの映り込み
    tube(arcp(77, CY, 17, 17, 3.4, 4.6, 14), 2.6, 0, 0);
    tube(arcp(77, CY, 17, 17, 0.45, 1.05, 8), 1.4, 1, 0);
    ell(72, CY - 5, 2.6, 2, 0, 0, -0.6);
    // 表示灯の台座
    rr(63, 36, 29, 9, 3, cyl(63, 91, 0.05, 0.85), 2.5);
  }

  function scene(f) {
    put(cache("base", still));
    const lv = (1 - Math.cos(f / 48 * TAU)) / 2;
    shape(64, 15, 91, 36, (x, y) => {
      const u = (x - 77) / 12, v = (y - 34) / 18;
      if (u * u + v * v > 1) return null;
      const r = Math.hypot((x - 77) / 1.0, y - 27);
      if (lv > 0.25 && r < 2 + lv * 6.5) return r < lv * 6 ? 0 : 0.3;
      return clamp(sph(77, 34, 12, 18, 0.3, 0.95)(x, y) - lv * 0.3);
    }, 2.5);
    seg(70, 27, 72, 22, 2.2, 0);
    if (lv > 0.3) {
      const L = 16 + lv * 6;
      rays(77, 28, 16, L, [-Math.PI / 2], 3);
      rays(77, 28, 18, L + 6, [-2.62, -0.52, Math.PI, 0], 3);
    }
    // ボタンのきらめき
    twinkle(f, 12, 85, CY - 9, 6);
    twinkle(f, 28, 23, 46, 8);
    twinkle(f, 40, 130, 130, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_fire_alarm_box_mono;
},
function(){
const street_mailbox_blue_mono = (() => {
  // 速達青いポスト　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const front = (x, y) => {
    if (x < 30) return 0.45;
    if (x < 34) return 0.25;
    return clamp(0.66 + (x - 34) / 260 + (y - 40) / 500);
  };

  function slot(x) {
    rr(x, 50, 33, 20, 4, sph(x + 16, 60, 24, 14, 0, 0.45), 2.5);
    rr(x + 3, 58, 27, 6, 3, 1, 0);
    seg(x + 6, 62, x + 26, 62, 1.2, 0.45);
    // ひさし
    poly([[x + 2, 53], [x + 31, 53], [x + 33, 58], [x, 58]], (X, Y) => (Y < 55 ? 0 : 0.3), 1.2);
  }

  function still() {
    // 支柱と台
    rr(56, 112, 28, 27, 2, cyl(56, 84, 0.45, 1), 2.5);
    poly([[46, 136], [96, 136], [104, 141], [104, 146], [38, 146], [38, 141]], (x, y) => (y < 140 ? 0.3 : 0.9), 2);
    // 胴体
    poly([[112, 40], [132, 29], [132, 103], [112, 116]], (x, y) => ((x + y) % 4 < 1 ? 0.55 : 0.95), 2.5);
    rr(24, 40, 89, 77, 3, front, 2.5);
    seg(29, 46, 29, 112, 2.4, 0);
    // 屋根
    poly([[19, 31], [42, 18], [135, 18], [115, 31]], grad(30, 18, 0.15, 120, 32, 0.55), 2.5);
    poly([[115, 31], [135, 18], [135, 28], [115, 43]], 0.95, 2.5);
    rr(19, 30, 97, 14, 3, (x, y) => (y < 33 ? 0.15 : x < 30 ? 0.35 : 0.68), 2.5);
    seg(46, 22, 120, 22, 1.4, 0);
    slot(32);
    slot(73);
    // 白い帯と封筒の絵
    rr(26, 73, 85, 15, 1, (x, y) => (y > 84 ? 0.2 : 0), 1.5);
    rr(58, 75, 22, 12, 1, 0, 1.6);
    tube([[58, 76], [68.5, 82], [79, 76]], 1.6, 1, 0);
    seg(36, 80, 50, 80, 2, 1);
    seg(88, 80, 102, 80, 2, 1);
    // 取り出し口と時刻札
    rr(33, 93, 36, 18, 2, 1, 0);
    rr(35, 95, 32, 14, 1, 0, 0);
    for (let i = 0; i < 3; i++) {
      seg(38, 98 + i * 4, 46, 98 + i * 4, 1.6, 1);
      seg(50, 98 + i * 4, 63 - i * 3, 98 + i * 4, 1.6, 0.6);
    }
    rr(77, 92, 29, 20, 2, 1, 0);
    rr(79, 94, 25, 16, 2, 0.7, 0);
    ell(97, 102, 3.6, 3.6, 0, 1);
    seg(97, 101, 97, 104, 1.4, 1);
    seg(82, 97, 90, 97, 1.6, 0);
  }

  function scene(f) {
    put(cache("base", still));
    // 青い胴の艶（斜めの光が流れる）
    const s = 40 + f * 5.5;
    for (let y = 42; y <= 114; y++) {
      for (let x = 26; x <= 111; x++) {
        if ((y >= 49 && y <= 71) || (y >= 72 && y <= 89)) continue;
        if (y >= 91 && x >= 32 && x <= 107) continue;
        const d = x + y * 0.55 - s;
        const k = Math.min(Math.abs(d), Math.abs(d - 14) * 2.2);
        if (k < 8 && (1 - k / 8) > ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)) dot(x, y, 2);
      }
    }
    twinkle(f, 3, 63, 52, 8);
    twinkle(f, 19, 104, 52, 8);
    twinkle(f, 32, 36, 25, 7);
    twinkle(f, 40, 127, 122, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_mailbox_blue_mono;
},
function(){
const street_parking_pay_mono = (() => {
  // 駐車場の精算機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const yellow = (x, y) => (x < 45 ? 0.3 : x < 49 ? 0 : x > 103 ? 0.3 : 0.09);

  function car(x, y) {
    poly([[x - 17, y + 2], [x - 12, y + 1], [x - 7, y - 6], [x + 7, y - 6], [x + 13, y + 1], [x + 17, y + 3], [x + 17, y + 8], [x - 17, y + 8]], 0, 0);
    poly([[x - 9, y + 1], [x - 5, y - 4], [x - 1, y - 4], [x - 1, y + 1]], 1, 0);
    poly([[x + 1, y - 4], [x + 6, y - 4], [x + 10, y + 1], [x + 1, y + 1]], 1, 0);
    for (const d of [-10, 10]) {
      ell(x + d, y + 8, 4.6, 4.6, 1, 0);
      ell(x + d, y + 8, 2.4, 2.4, 0, 0);
      dot(x + d, y + 8, 1);
    }
  }

  function still() {
    // 土台
    rr(34, 136, 90, 10, 3, (x, y) => (((x + y) % 14) < 7 ? 1 : y > 142 ? 0.25 : 0), 2);
    // 本体
    poly([[108, 42], [122, 34], [122, 128], [108, 136]], (x, y) => ((y % 4) < 1 ? 0.3 : 0.72), 2.5);
    rr(42, 40, 67, 97, 3, yellow, 2.5);
    // 看板
    poly([[112, 13], [122, 9], [122, 32], [112, 39]], 0.9, 2.5);
    rr(36, 12, 77, 29, 5, grad(36, 12, 0.62, 112, 40, 0.92), 2.5);
    tube([[40, 36], [40, 17], [43, 15], [108, 15]], 1.6, 0, 0);
    car(75, 24);
    // 画面の枠
    rr(48, 45, 55, 33, 4, 1, 0);
    rr(51, 48, 49, 27, 2, 0.6, 0);
    // ボタン
    const tone = [0.75, 0, (x, y) => ((x + y) % 4 < 2 ? 1 : 0)];
    [56, 71, 86].forEach((x, i) => {
      ell(x, 87, 6, 5, tone[i], 2);
      tube(arcp(x, 87, 3.6, 3, 3.4, 4.6, 6), 1.2, 0, 0);
    });
    rr(95, 82, 9, 12, 2, 0.45, 1.5);
    seg(99.5, 84, 99.5, 91, 2, 1);
    // カード口
    rr(46, 98, 14, 16, 2, 0.6, 1.5);
    seg(49, 103, 57, 103, 2.4, 1);
    seg(49, 109, 57, 109, 1.4, 0);
    // 取り出し口
    rr(56, 122, 40, 11, 3, 1, 0);
    rr(59, 124, 34, 4, 1, 0.6, 0);
    seg(59, 130, 93, 130, 1.4, 0);
    ell(100, 104, 3, 3, 0, 1.5);
    ell(100, 115, 3, 3, 1, 1);
  }

  function screen(f) {
    const glow = (1 - Math.cos(f / 24 * TAU)) / 2;
    rr(51, 48, 49, 27, 2, (x, y) => {
      const d = Math.hypot((x - 75) / 30, (y - 61) / 18);
      return clamp(0.34 + d * 0.5 - glow * 0.28 + ((y % 6) < 1 ? 0.12 : 0));
    }, 0);
    // 料金表示の絵
    rr(56, 52, 17, 13, 2, 1, 0);
    car(64.5, 57);
    for (let i = 0; i < 3; i++) {
      rr(78, 52 + i * 5, 18, 4, 1, 1, 0);
      seg(79, 53.5 + i * 5, 79 + 15 - i * 4, 53.5 + i * 5, 1.4, 0);
    }
    const p = (f % 24) / 23;
    rr(56, 68, 40, 5, 2, 1, 0);
    seg(58, 70, 58 + p * 36, 70, 2.4, 0);
    if (glow > 0.6) rays(75, 61, 33, 37, [3.0, 3.45, -0.3, 0.15], 2);
  }

  function scene(f) {
    put(cache("base", still));
    screen(f);
    // 精算券
    const t = (f + 40) % 48;
    const h = t < 5 ? [5, 11, 17, 21, 19][t] : t < 28 ? 19 : t < 33 ? 19 - (t - 27) * 3.4 : 0;
    if (h > 1) {
      rr(64, 119 - h, 24, h, 1, 0, 2);
      if (h > 7) seg(68, 123 - h, 84, 123 - h, 1.6, 1);
      if (h > 12) seg(68, 127 - h, 78, 127 - h, 1.6, 1), seg(81, 127 - h, 84, 127 - h, 1.6, 0.6);
      if (h > 16) seg(68, 131 - h, 84, 131 - h, 1.4, 0.5);
    }
    rr(58, 116, 36, 6, 2, 1, 0);
    seg(61, 117, 91, 117, 1.4, 0);
    twinkle(f, 12, 30, 52, 7);
    twinkle(f, 24, 130, 20, 6);
    twinkle(f, 40, 134, 104, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_parking_pay_mono;
},
function(){
const street_bulletin_board_mono = (() => {
  // 町内会の掲示板　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const PAPERS = [[29, 62, 29, 40], [63, 57, 31, 47], [99, 64, 28, 38]];

  function post(x) {
    rr(x, 108, 12, 34, 2, (X, Y) => (hash(X, Y >> 2) > 0.86 ? 0.9 : X < x + 4 ? 0.15 : X < x + 8 ? 0.4 : 0.75), 2.5);
  }

  function still() {
    post(31);
    post(113);
    // 枠（木目）
    rr(16, 44, 124, 73, 4, (x, y) => {
      const grain = hash((x + (y >> 1) * 5) >> 3, y >> 1);
      return grain > 0.78 ? 0.85 : y > 108 || x > 131 ? 0.6 : 0.36;
    }, 2.5);
    rr(24, 52, 108, 57, 2, (x, y) => {
      if (y < 55 || x < 27) return 0.8;
      const h = hash(x >> 1, y >> 1);
      return h > 0.82 ? 0.6 : h < 0.1 ? 0 : 0.2;
    }, 2);
    // 三角屋根
    poly([[22, 46], [78, 20], [134, 46]], (x, y) => ((x % 9) < 1 ? 1 : y > 42 ? 0.75 : 0.4), 2);
    ell(78, 34, 6, 6, sph(78, 34, 6, 6, 0, 0.55), 2);
    ell(78, 34, 2, 2, 1, 0);
    const roof = (x, y) => {
      const row = Math.floor((y - Math.abs(x - 78) * 0.45) / 5);
      const edge = ((y - Math.abs(x - 78) * 0.45) % 5 + 5) % 5 < 1.2;
      if (edge) return 1;
      return (Math.floor((x + row * 4) / 9) !== Math.floor((x + row * 4 - 1) / 9)) ? 1 : x < 78 ? 0.42 : 0.7;
    };
    poly([[78, 10], [146, 40], [142, 50], [78, 23], [14, 50], [10, 40]], roof, 2.5);
    tube([[14, 41], [78, 13], [142, 41]], 1.6, 0, 0);
    rr(73, 7, 11, 8, 3, sph(78, 11, 6, 5, 0, 0.8), 2);
    // 草むら
    for (const [x, s] of [[22, 1], [46, -1], [106, 1], [128, -1]]) {
      for (let i = -2; i <= 2; i++) poly([[x + i * 4 - 3, 145], [x + i * 6 + s * 2, 133 + Math.abs(i) * 3], [x + i * 4 + 3, 145]], i % 2 ? 0.45 : 0.75, 1.5);
    }
  }

  function paper(k, f) {
    const [x, y, w, h] = PAPERS[k];
    const lift = (1 + Math.sin(f / 24 * TAU - k * 1.7)) / 2;
    const c = 6 + lift * 8;
    const sag = Math.round(Math.sin(f / 24 * TAU - k * 1.7 - 0.9) * 1.5);
    const dots = k === 2 ? (X, Y) => ((X % 5 === 0 && Y % 5 === 0) || (X % 5 === 2 && Y % 5 === 2) ? 1 : 0.12) : 0;
    poly([[x + 3, y + 3], [x + w + 3, y + 3], [x + w + 3, y + h - c + 3], [x + w - c + 3, y + h + 3], [x + 3, y + h + 3]], 0.75, 0);
    poly([[x, y], [x + w, y], [x + w, y + h - c], [x + w - c, y + h + sag], [x, y + h]], dots, 1.8);
    // めくれた角
    poly([[x + w, y + h - c], [x + w - c, y + h + sag], [x + w - c - lift * 2, y + h - c - lift * 2 + sag]],
      (X, Y) => (X + Y > x + w + y + h - c - 4 ? 0.55 : 0.15), 1.5);
    // 画びょう
    ell(x + w / 2, y + 4, 3.4, 3.4, 1, 1);
    dot(x + w / 2 - 1, y + 3, 2);
  }

  function scene(f) {
    put(cache("base", still));
    for (let k = 0; k < 3; k++) paper(k, f);
    // 紙1: 太陽の知らせ
    ell(43, 76, 5, 5, 0.35, 1.5);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU;
      seg(43 + Math.cos(a) * 7.5, 76 + Math.sin(a) * 7.5, 43 + Math.cos(a) * 9.5, 76 + Math.sin(a) * 9.5, 1.6, 1);
    }
    seg(33, 89, 52, 89, 1.8, 1);
    seg(33, 94, 46, 94, 1.8, 0.7);
    // 紙2: お知らせ
    rr(68, 68, 21, 6, 1, 1, 0);
    for (let i = 0; i < 4; i++) seg(68, 79 + i * 5, i % 2 ? 81 : 89, 79 + i * 5, 1.8, i === 3 ? 0.65 : 1);
    // 紙3: 花の知らせ
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU - Math.PI / 2;
      ell(113 + Math.cos(a) * 6, 80 + Math.sin(a) * 6, 4, 4, 0, 1.4);
    }
    ell(113, 80, 3, 3, 1, 0);
    seg(104, 93, 120, 93, 1.8, 1);
    twinkle(f, 6, 24, 24, 7);
    twinkle(f, 22, 134, 28, 8);
    twinkle(f, 38, 78, 127, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_bulletin_board_mono;
},
function(){
const street_flower_planter_mono = (() => {
  // 街路の花壇プランター　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  // 花: [x, y, 種類, 半径, 茎の根元x, 揺れの位相]
  const FLOWERS = [
    [40, 62, "m", 15, 46, 0.3], [112, 58, "m", 15, 104, 2.2], [70, 45, "w", 16, 70, 1.2], [96, 48, "r", 15, 90, 3.1],
    [30, 85, "r", 14, 36, 4.0], [126, 83, "w", 13, 120, 5.0], [56, 77, "m", 16, 58, 2.7], [102, 80, "r", 15, 100, 0.9],
    [79, 76, "w", 14, 80, 4.6]
  ];

  function petal(x, y, rx, ry, rot, tone) { ell(x, y, rx, ry, tone, 1.6, rot); }

  function pansy(x, y, r, red) {
    const k = r / 15;
    const t = (px, py, a, b) => (X, Y) => {
      const d = Math.hypot((X - px) / a, (Y - py) / b);
      return red ? (d > 0.72 && X + Y < px + py ? 0.1 : d < 0.3 ? 0.9 : 0.6) : (d > 0.6 && X + Y > px + py ? 0.25 : 0);
    };
    petal(x - 6 * k, y - 7 * k, 8 * k, 8 * k, 0, t(x - 6 * k, y - 7 * k, 8 * k, 8 * k));
    petal(x + 6 * k, y - 7 * k, 8 * k, 8 * k, 0, t(x + 6 * k, y - 7 * k, 8 * k, 8 * k));
    petal(x - 8 * k, y + 1 * k, 8 * k, 6.5 * k, 0.25, t(x - 8 * k, y + 1, 8 * k, 6.5 * k));
    petal(x + 8 * k, y + 1 * k, 8 * k, 6.5 * k, -0.25, t(x + 8 * k, y + 1, 8 * k, 6.5 * k));
    petal(x, y + 7 * k, 10 * k, 7.5 * k, 0, t(x, y + 7 * k, 10 * k, 7.5 * k));
    // 中心の模様
    poly([[x - 6 * k, y + 1], [x - 2, y - 1], [x, y - 5 * k], [x + 2, y - 1], [x + 6 * k, y + 1], [x + 2, y + 3], [x, y + 8 * k], [x - 2, y + 3]], 1, 0);
    ell(x, y + 1, 1.6, 1.6, 0, 0);
    if (red) seg(x - 3, y + 9 * k, x - 6, y + 8 * k, 1.2, 0);
  }

  function marigold(x, y, r) {
    for (const [s, n, phase, tone] of [[1, 10, 0, 0.16], [0.68, 8, 0.4, 0.08], [0.36, 5, 0.1, 0.3]]) {
      const R = r * s;
      shape(x - R - 2, y - R - 2, x + R + 2, y + R + 2, (X, Y) => {
        const a = Math.atan2(Y - y, X - x), d = Math.hypot(X - x, Y - y);
        const lim = R * (0.9 + 0.13 * Math.abs(Math.sin(a * n / 2 + phase)));
        if (d > lim) return null;
        return d > lim - 3.5 ? tone * 0.3 : clamp(tone + (X - x + Y - y) / (r * 5));
      }, 1.5);
    }
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.3;
      seg(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92, 1.2, 1);
    }
    ell(x, y, 1.8, 1.8, 1, 0);
  }

  function leaf(x, y, rx, ry, rot) {
    ell(x, y, rx, ry, grad(x - rx, y - ry, 0.42, x + rx, y + ry, 0.92), 1.8, rot);
    const c = Math.cos(rot), s = Math.sin(rot);
    seg(x - c * rx * 0.7, y - s * rx * 0.7, x + c * rx * 0.75, y + s * rx * 0.75, 1.2, 0);
  }

  function greens() {
    const L = [[27, 98, 13, 7, -0.6], [34, 82, 13, 7, -1.2], [48, 93, 14, 8, 0.3], [62, 62, 12, 6, -1.0], [68, 92, 14, 8, -0.3],
      [88, 65, 12, 6, -2.1], [90, 93, 14, 8, 0.4], [118, 74, 13, 7, -1.9], [112, 95, 14, 8, -0.2], [129, 98, 12, 7, 0.7], [50, 68, 11, 6, -2.3], [120, 96, 10, 6, 1.0]];
    for (const l of L) leaf(...l);
  }

  function pot() {
    for (const x of [34, 104]) rr(x, 136, 19, 9, 2, (X, Y) => (Y > 141 ? 0.85 : 0.35), 2);
    poly([[20, 102], [137, 102], [130, 139], [27, 139]], (x, y) => clamp((x - 100) / 70 + (y - 122) / 40, 0, 0.62), 2.5);
    poly([[30, 111], [127, 111], [123, 131], [34, 131]], 0.8, 0);
    poly([[31, 113], [126, 113], [122, 131], [35, 131]], (x, y) => clamp((x - 96) / 80 + (y - 124) / 34, 0.03, 0.45), 0);
    rr(15, 98, 127, 12, 4, (x, y) => (y > 105 ? 0.3 : x > 131 ? 0.3 : 0), 2.5);
    seg(17, 101, 60, 101, 1.4, 0.2);
  }

  function scene(f) {
    put(cache("greens", greens));
    const w = f / 48 * TAU;
    const off = FLOWERS.map(q => [Math.round(Math.sin(w + q[5]) * 2.8), Math.round(Math.cos(w * 2 + q[5]) * 0.8)]);
    FLOWERS.forEach(([x, y, , , bx], i) => {
      const [dx, dy] = off[i];
      tube(bez([bx, 100], [bx, 88], [x, y + 20], [x + dx, y + dy + 4], 10), 3, 0.65, 1.4);
    });
    FLOWERS.forEach(([x, y, kind, r], i) => {
      const [dx, dy] = off[i];
      put(cache("h" + i, () => (kind === "m" ? marigold(x, y, r) : pansy(x, y, r, kind === "r"))), dx, dy);
    });
    put(cache("pot", pot));
    twinkle(f, 4, 24, 46, 8);
    twinkle(f, 20, 132, 40, 8);
    twinkle(f, 34, 118, 118, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_flower_planter_mono;
},
function(){
const street_guard_cone_bar_mono = (() => {
  // 工事のトラバー　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const CONES = [38, 118];
  const half = y => 5.5 + (y - 32) * 0.135;

  function cone(cx) {
    // 台座
    poly([[cx - 21, 131], [cx + 21, 131], [cx + 25, 139], [cx - 25, 139]], (x, y) => (y < 134 ? 0.45 : 0.85), 2);
    rr(cx - 25, 138, 51, 8, 2, (x, y) => (y < 140 ? 0.25 : 0.96), 2);
    // 本体（赤は中間の網点、白帯2本）
    poly([[cx - 6, 32], [cx + 6, 32], [cx + 19, 132], [cx - 19, 132]], (x, y) => {
      const u = (x - cx) / half(y);
      const white = (y > 68 + u * u * 3 && y < 84 + u * u * 3) || (y > 100 + u * u * 4 && y < 116 + u * u * 4);
      if (white) return u > 0.45 ? 0.3 : u > 0.1 ? 0.08 : 0;
      if (u > -0.62 && u < -0.3) return 0.2;
      return clamp(0.56 + Math.abs(u + 0.3) * 0.34);
    }, 2.5);
    for (const y of [68, 84, 100, 116]) {
      const h = half(y);
      tube([[cx - h, y], [cx, y + 1.5], [cx + h, y]], 1.6, 1, 0);
    }
    tube(arcp(cx, 129, 18, 4, 0.1, Math.PI - 0.1, 14), 1.6, 1, 0);
    // 頭
    rr(cx - 7, 27, 15, 8, 3, 0.8, 2);
    ell(cx, 25, 6, 5, sph(cx, 25, 6, 5, 0.1, 0.9), 2);
    dot(cx - 2, 23, 2); dot(cx - 1, 23, 2); dot(cx - 2, 24, 2);
  }

  const bar = (x, y) => {
    const stripe = (((x + y) % 18) + 18) % 18 < 9;
    if (stripe) return y < 46 ? 0.8 : 1;
    return y > 58 ? 0.28 : ((x % 4 === 0 && y % 4 === 0) ? 1 : 0);
  };

  function still() {
    cone(CONES[0]);
    cone(CONES[1]);
    rr(14, 43, 129, 20, 6, bar, 2.5);
    for (const x of [14, 136]) rr(x, 43, 7, 20, 3, (X, Y) => (Y < 49 ? 0.2 : 0.85), 1.5);
    for (const x of CONES) {
      for (const d of [-11, 7]) {
        rr(x + d, 40, 5, 26, 2, (X, Y) => (X < x + d + 2 ? 0 : 0.6), 1.5);
      }
    }
  }

  function scene(f) {
    put(cache("base", still));
    const pos = -8 + f * 4.6;
    for (let y = 44; y <= 61; y++) {
      for (let x = 21; x <= 135; x++) {
        if (CONES.some(c => (x >= c - 12 && x <= c - 5) || (x >= c + 6 && x <= c + 12))) continue;
        const d = x + (y - 52) * 0.6 - pos;
        if (Math.abs(d) < 4.5 || (d > -13 && d < -9)) dot(x, y, 2);
        else if (Math.abs(d) < 7 && (x + y) % 2 === 0) dot(x, y, 2);
      }
    }
    if (pos > 20 && pos < 128) spark(Math.round(pos) + 4, 45, 8);
    twinkle(f, 10, 32, 76, 6);
    twinkle(f, 30, 112, 108, 6);
    twinkle(f, 2, 78, 24, 7);
    twinkle(f, 24, 78, 100, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_guard_cone_bar_mono;
},
function(){
const deco_paper_lantern_red_mono = (() => {
  // 赤い丸提灯　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const PX = 78, PY = 11, CY = 81;

  // a: 揺れの角度, lv: 灯りの強さ 0..2
  function lantern(a, lv) {
    const c = Math.cos(a), s = Math.sin(a);
    const rot = (x, y) => [PX + (x - PX) * c - (y - PY) * s, PY + (x - PX) * s + (y - PY) * c];
    const back = (x, y) => [PX + (x - PX) * c + (y - PY) * s, PY - (x - PX) * s + (y - PY) * c];
    const line = (pts, w, tone, edge) => tube(pts.map(p => rot(p[0], p[1])), w, tone, edge);
    const blob = (pts, tone, edge) => poly(pts.map(p => rot(p[0], p[1])), (x, y) => tone(...back(x, y)), edge);
    // 吊りひも
    line([[78, 18], [78, 32]], 3, 1, 0);
    line(arcp(78, 15, 4.5, 4.5, 0, TAU, 16), 2.4, 0.3, 1.4);
    // 房
    line([[78, 124], [78, 134]], 3, 1, 0);
    blob([[73, 132], [83, 132], [87, 145], [83, 143], [80, 146], [76, 143], [72, 146], [69, 143]],
      x => (Math.abs((x - 78) % 4) < 1.2 ? 1 : x < 76 ? 0.2 : 0.55), 2);
    ell(...rot(78, 133), 5, 4, sph(...rot(78, 133), 5, 4, 0.3, 0.9), 1.5);
    // 火袋
    const core = 0.1 + lv * 0.11;
    shape(18, 30, 138, 136, (x, y) => {
      const [lx, ly] = back(x, y);
      const u = (lx - 78) / 50, v = (ly - CY) / 43;
      const q = u * u + v * v;
      if (q > 1) return null;
      const rib = ((ly - 7 * u * u * (v + 0.25) - 40) % 9.4 + 9.4) % 9.4;
      const glow = Math.hypot(u * 1.15, v * 1.1 - 0.05);
      let d = clamp((glow - core) * 1.28, 0, 0.8);
      if (q > 0.84) d = 0.92;
      if (rib < 1.5) return glow < core + 0.12 ? 0.3 : 1;
      if (rib < 2.8) d = Math.max(0, d - 0.25);
      const r = Math.sqrt(q);
      if (u < -0.3 && v < 0.35 && r > 0.72 && r < 0.82) return 0;
      return d;
    }, 2.5);
    // 上下の黒い輪
    for (const [y0, y1] of [[29, 42], [120, 131]]) {
      blob([[57, y0], [99, y0], [102, y0 + 3], [102, y1 - 3], [99, y1], [57, y1], [54, y1 - 3], [54, y0 + 3]],
        x => (x > 61 && x < 68 ? 0.3 : x > 93 ? 0.8 : 0.97), 2.5);
      line([[58, y0 + 2.5], [97, y0 + 2.5]], 1.4, 0, 0);
      line([[57, y1 - 2.5], [98, y1 - 2.5]], 1.4, 0.55, 0);
      line([[63, y0 + 3], [63, y1 - 3]], 1.6, 0, 0);
    }
  }

  function scene(f) {
    const step = Math.round(Math.sin(f / 48 * TAU) * 4);
    const lv = Math.round(Math.sin(f / 24 * TAU) + 1);
    put(cache(step + ":" + lv, () => lantern(step * 0.022, lv)));
    if (lv === 2) {
      const cx = PX - Math.sin(step * 0.022) * (CY - PY);
      rays(cx, CY, 55, 61, [-0.42, 0, 0.42, Math.PI - 0.42, Math.PI, Math.PI + 0.42], 2.6);
    } else if (lv === 1) {
      const cx = PX - Math.sin(step * 0.022) * (CY - PY);
      for (const a of [-0.42, 0, 0.42, Math.PI - 0.42, Math.PI, Math.PI + 0.42]) {
        mote(cx + Math.cos(a) * 57, CY + Math.sin(a) * 57, 1.2, 1.2);
      }
    }
    twinkle(f, 6, 28, 34, 8);
    twinkle(f, 20, 130, 40, 7);
    twinkle(f, 34, 32, 128, 7);
    twinkle(f, 42, 124, 124, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_paper_lantern_red_mono;
},
function(){
const deco_paper_crane_mono = (() => {
  // 赤い折り鶴　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;

  // 和紙の面: 濃さ＋紙の繊維
  const washi = (d, dy) => (x, y) => {
    const h = hash(x >> 1, y - dy);
    return h > 0.93 ? Math.max(0, d - 0.35) : h < 0.04 ? Math.min(1, d + 0.3) : d;
  };
  const fold = (a, b, w = 1.8, tone = 0) => seg(a[0], a[1], b[0], b[1], w, tone);

  function scene(f) {
    const s = Math.sin(f / 24 * TAU);
    const dy = -Math.round(s * 2);
    const Y = y => y + dy;
    // 奥の翼（幅広）
    const bt = [110 + Math.round(5 * (1 - s) / 2), 30 - Math.round(13 * s)];
    const b0 = [60, Y(101)], b1 = [111, Y(103)];
    poly([b0, [82, Y(60) - Math.round(6 * s)], bt, b1], washi(0.84, dy), 2.5);
    fold(bt, [88, Y(100)], 1.6, 0);
    fold([bt[0] - 3, bt[1] + 8], [75, Y(76) - Math.round(4 * s)], 1.2, 0.3);
    // 首と、折り下げた頭
    poly([[40, Y(108)], [22, Y(48)], [60, Y(101)]], washi(0.42, dy), 2.5);
    poly([[22, Y(48)], [50, Y(105)], [60, Y(101)]], washi(0.82, dy), 0);
    fold([23, Y(51)], [49, Y(102)]);
    poly([[22, Y(46)], [31, Y(61)], [21, Y(58)], [7, Y(81)]], washi(0.62, dy), 2.5);
    fold([22, Y(50)], [9, Y(78)], 1.6);
    dot(19, Y(54), 1); dot(18, Y(55), 1); dot(19, Y(55), 1);
    // 尾
    poly([[93, Y(103)], [144, Y(44)], [116, Y(110)]], washi(0.5, dy), 2.5);
    poly([[144, Y(44)], [116, Y(110)], [105, Y(108)]], washi(0.88, dy), 0);
    fold([142, Y(48)], [104, Y(106)]);
    // 胴
    poly([[40, Y(107)], [78, Y(96)], [79, Y(139)]], washi(0.45, dy), 2.5);
    poly([[78, Y(96)], [116, Y(108)], [79, Y(139)]], washi(0.8, dy), 2.5);
    poly([[58, Y(114)], [79, Y(139)], [98, Y(115)], [79, Y(122)]], washi(0.64, dy), 1.5);
    fold([79, Y(122)], [79, Y(136)]);
    // 手前の翼（大きく幅広）
    const ft = [60 - Math.round(12 * (1 - s) / 2), 36 - Math.round(20 * s)];
    const f0 = [44, Y(109)], f1 = [108, Y(110)], fm = [79, Y(123)];
    const knee = [86, Y(72) - Math.round(8 * s)];
    poly([f0, ft, fm], washi(0.26, dy), 2.5);
    poly([ft, knee, f1, fm], washi(0.6, dy), 2.5);
    fold(ft, fm, 2.2);
    fold([ft[0] - 1, ft[1] + 10], [f0[0] + 8, f0[1] - 1], 1.4);
    fold(knee, fm, 1.4, 0.2);
    fold(f0, fm, 1.4);
    fold(fm, f1, 1.4);
    // 折り目のきらめき
    twinkle(f, 2, 60, Y(90), 6, 24);
    twinkle(f, 22, 134, 30, 8);
    twinkle(f, 38, 30, 24, 8);
    twinkle(f, 12, 28, 130, 7);
    twinkle(f, 32, 130, 132, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_paper_crane_mono;
},
function(){
const deco_mini_flag_garland_mono = (() => {
  // 三角フラッグ飾り　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const FX = [30, 54, 78, 102, 126];
  const HW = 12, LEN = 42;

  function scene(f) {
    const t = f / 24 * TAU;
    const rope = x => {
      const u = (x - 78) / 62;
      return 42 + 24 * (1 - u * u) + Math.sin(t + x / 30) * 2 * (1 - u * u);
    };
    FX.forEach((cx, k) => {
      const top = rope(cx);
      // 布の横ずれ（下ほど大きく揺れる）
      const sway = d => Math.sin(t - k * 1.2 - d * 2.2) * 4.6 * d;
      const yl = rope(cx - HW), yr = rope(cx + HW);
      const pts = [[cx - HW, yl], [cx, top], [cx + HW, yr]];
      const tipY = top + LEN - Math.abs(sway(1)) * 0.3;
      for (let i = 1; i <= 8; i++) {
        const d = i / 8;
        pts.push([cx + HW * (1 - d) + sway(d), yr + (tipY - yr) * d]);
      }
      for (let i = 7; i >= 1; i--) {
        const d = i / 8;
        pts.push([cx - HW * (1 - d) + sway(d), yl + (tipY - yl) * d]);
      }
      poly(pts, (x, y) => {
        const d = clamp((y - top) / LEN);
        const lx = Math.round(x - sway(d) - cx), ly = Math.round(y - top);
        const wave = Math.sin(t - k * 1.2 - d * 4.2);
        const shade = wave < -0.55;
        if (ly < 5) return shade ? 0.5 : 0.2;
        if (k === 0) return shade ? 0.88 : wave > 0.6 ? 0.55 : 0.72;
        if (k === 1) {
          if (((lx + 40) % 5 === 0 && ly % 6 === 0) || ((lx + 43) % 5 === 0 && (ly + 3) % 6 === 0)) return 1;
          return shade ? 0.3 : 0;
        }
        if (k === 2) return ly % 9 < 4 ? (shade ? 1 : 0.92) : shade ? 0.3 : 0;
        if (k === 3) return (lx + ly + 80) % 8 < 3 ? 1 : shade ? 0.5 : 0.14;
        const px = ((lx + 60) % 10) - 5, py = ((ly + (Math.floor((lx + 60) / 10) % 2) * 5) % 10) - 5;
        if (px * px + py * py <= 7) return 0;
        return shade ? 0.7 : 0.42;
      }, 2.2);
      // 折り返しの縫い目
      for (let x = cx - HW + 2; x <= cx + HW - 2; x += 3) dot(x, rope(x) + 6, 2);
    });
    // 白いひも
    const line = [];
    for (let x = 17; x <= 139; x += 3) line.push([x, rope(x)]);
    tube(line, 3.6, 0, 1.6);
    for (let x = 21; x < 136; x += 7) seg(x, rope(x) + 1, x + 2, rope(x + 2) - 1, 1.2, 1);
    // 両端の留め具と垂れひも
    for (const [x, dir] of [[17, -1], [139, 1]]) {
      const y = rope(x);
      tube([[x, y], [x + 2 * dir, y + 12], [x + dir + Math.sin(t + dir) * 2, y + 24]], 2.6, 0, 1.5);
      ell(x + dir + Math.sin(t + dir) * 2, y + 27, 3.4, 4.4, 0.55, 1.8);
      ell(x, y, 6, 6, sph(x, y, 6, 6, 0, 0.8), 2.2);
      ell(x, y, 2, 2, 1, 0);
      dot(x - 1, y - 1, 2);
    }
    // 紙吹雪
    const CONF = [[22, 0, 0], [44, 30, 1], [63, 12, 2], [86, 38, 0], [108, 6, 1], [132, 24, 2], [97, 20, 1], [52, 42, 2]];
    for (let i = 0; i < CONF.length; i++) {
      const [bx, off, kind] = CONF[i];
      const p = (f + off) % 48;
      const x = bx + Math.round(Math.sin(p / 48 * TAU * 2 + i) * 4);
      const y = 104 + Math.round(p * 0.75);
      const small = p < 3 || p > 44;
      const r = small ? 2 : 3.4;
      const turn = Math.abs(Math.cos(p / 48 * TAU * 3 + i));
      if (kind === 0) ell(x, y, r, Math.max(1.2, r * turn), 0.7, 1.5);
      else if (kind === 1) poly([[x - r, y], [x, y - r * turn - 1], [x + r, y], [x, y + r * turn + 1]], 0, 1.5);
      else rr(x - r, y - 1 - Math.round(turn * 2), r * 2 + 1, 3 + Math.round(turn * 3), 1, 0.3, 1.5);
    }
    twinkle(f, 4, 26, 24, 7);
    twinkle(f, 18, 92, 30, 7);
    twinkle(f, 32, 132, 22, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_mini_flag_garland_mono;
},
function(){
const deco_glass_terarium_mono = (() => {
  // 丸ガラスの苔玉鉢　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const CX = 78, CY = 86, R = 56;
  const MOSS = [[44, 111, 15], [62, 103, 17], [86, 104, 19], [108, 110, 16], [75, 111, 18], [98, 115, 16], [54, 117, 16]];

  const inBowl = (x, y, k) => Math.hypot(x - CX, y - CY) < R * k;

  function glass() {
    // 木の受け台
    rr(46, 139, 65, 10, 3, (x, y) => (y < 142 ? 0.2 : hash(x >> 3, y) > 0.7 ? 0.9 : 0.55), 2);
    // ガラス球（縁に向かって薄い網点）
    shape(20, 34, 136, 144, (x, y) => {
      if (y < 37 || !inBowl(x, y, 1)) return null;
      const r = Math.hypot(x - CX, y - CY) / R;
      const side = clamp((x - CX + y - CY) / 70 + 0.5);
      return r > 0.8 ? (r - 0.8) * (0.9 + side * 2) : 0;
    }, 2.5);
    // 底の白砂利と土
    shape(22, 112, 134, 142, (x, y) => {
      if (!inBowl(x, y, 0.93) || y < 117 + Math.sin(x / 7) * 2) return null;
      return y > 129 ? 0.1 : hash(x >> 1, y >> 1) > 0.78 ? 0.45 : 0.92;
    }, 1.5);
    for (const [x, y, rx] of [[55, 134, 6], [67, 136, 7], [81, 135, 6], [93, 136, 7], [104, 132, 5], [74, 130, 4]]) {
      ell(x, y, rx, 4, sph(x, y, rx, 4, 0, 0.55), 1.4);
    }
    // ふわふわの苔（ひとかたまりの丸いこんもり）
    shape(24, 80, 132, 124, (x, y) => {
      if (!inBowl(x, y, 0.93) || y > 122) return null;
      let best = null, bd = 9;
      for (const m of MOSS) {
        const a = Math.atan2(y - m[1], x - m[0]);
        const d = Math.hypot(x - m[0], (y - m[1]) * 1.15) / (m[2] * (0.9 + 0.13 * Math.abs(Math.sin(a * 7))));
        if (d < bd) { bd = d; best = m; }
      }
      if (bd > 1) return null;
      const h = hash(x >> 1, y >> 1);
      const lit = clamp(0.56 + ((x - best[0]) * 0.35 + (y - best[1])) / (best[2] * 2), 0.2, 0.95);
      return h > 0.8 ? clamp(lit - 0.55) : h < 0.13 ? 1 : lit;
    }, 2);
    for (const [x, y, r] of MOSS) {
      for (let i = 0; i < 9; i++) {
        const px = x - r * 0.7 + hash(x + i, y) * r * 1.3, py = y - r * 0.65 + hash(x, y + i * 7) * r * 0.7;
        dot(px, py, 2); dot(px + 1, py - 1, 2); dot(px + 2, py, 2);
        dot(px, py + 1, 1); dot(px + 2, py + 1, 1);
      }
    }
    // 白い小石
    for (const [x, y, rx, ry] of [[45, 112, 9, 7], [105, 115, 11, 8], [119, 108, 6, 5], [91, 120, 6, 4]]) {
      ell(x, y, rx, ry, sph(x, y, rx, ry, 0, 0.6), 2);
    }
  }

  function leaf(x, y, rx, ry, rot, tone) {
    const c = Math.cos(rot), s = Math.sin(rot);
    ell(x, y, rx, ry, grad(x, y - ry, tone - 0.22, x, y + ry, tone + 0.25), 2, rot);
    seg(x - c * rx * 0.75, y - s * rx * 0.75, x + c * rx * 0.65, y + s * rx * 0.65, 1.8, 0);
    for (const d of [-0.25, 0.25]) {
      const bx = x + c * rx * d, by = y + s * rx * d;
      seg(bx, by, bx + c * 4 - s * 3.4, by + s * 4 + c * 3.4, 1.2, 0);
      seg(bx, by, bx + c * 4 + s * 3.4, by + s * 4 - c * 3.4, 1.2, 0);
    }
  }

  function scene(f) {
    put(cache("glass", glass));
    const sway = Math.round(Math.sin(f / 24 * TAU) * 1.6);
    const half = Math.round(sway / 2);
    // 小さな観葉植物
    tube(bez([78, 100], [76, 86], [80, 70], [78 + sway, 52], 14), 4, 0.8, 1.8);
    leaf(64 + half, 82, 14, 8, 0.35, 0.55);
    leaf(93 + half, 79, 14, 8, -0.42, 0.68);
    leaf(64 + sway, 64, 13, 8, 0.62, 0.45);
    leaf(92 + sway, 60, 13, 8, -0.7, 0.55);
    leaf(79 + sway, 51, 8, 10, 0, 0.35);
    // 露
    const pulse = (f % 24) < 6;
    for (const [x, y, r, m] of [[60 + half, 80, 3.2, 1], [96 + sway, 58, 2.8, 2], [97 + half, 81, 2.4, 1]]) {
      mote(x, y, r, 1.4);
      dot(x + 1, y + 1, 1); dot(x + 2, y, 1);
      if (pulse && m === Math.floor(f / 24) + 1) spark(x, y, 7);
    }
    // 口の縁
    tube(arcp(CX, 37, 33, 9, 0, TAU, 48), 4.6, 0, 2);
    tube(arcp(CX, 37, 33, 9, 0.35, 1.5, 12), 1.4, 0.55, 0);
    // ガラスの反射
    tube(arcp(CX, CY, 48, 48, 2.75, 3.85, 24), 4, 0, 1.2);
    tube(arcp(CX, CY, 48, 48, 4.02, 4.16, 4), 4, 0, 1.2);
    tube(arcp(CX, CY, 49, 49, -0.35, 0.25, 10), 2, 0, 1);
    // 反射をすべる光
    const a = 2.75 + (f % 48) / 47 * 1.4;
    if (f < 30) spark(CX + Math.cos(a) * 48, CY + Math.sin(a) * 48, 6);
    twinkle(f, 10, 124, 40, 8);
    twinkle(f, 30, 28, 44, 7);
    twinkle(f, 40, 118, 74, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_glass_terarium_mono;
}
]);
