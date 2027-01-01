window.pixelBatch("9551-mono",[
function(){
const nat_morning_glory_mono = (() => {
  // 青い朝顔　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 太さ w の折れ線（面として塗り、輪郭も付けられる）
  function stroke(p, w, t = 1, edge = 0) {
    const h = w / 2;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    area(x0 - h, y0 - h, x1 + h, y1 + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], ax = p[i][0] - a[0], ay = p[i][1] - a[1];
        const k = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - a[0] - k * ax, ey = y - a[1] - k * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) return tone(t, x, y);
      }
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 根元から角度 ang へ伸びる花びら・葉の外形。mid は中心の筋
  function petal(cx, cy, ang, len, wid, bend = 0, jag = 0, n = 20) {
    const ca = Math.cos(ang), sa = Math.sin(ang), left = [], right = [], mid = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = len * t, o = bend * t * t;
      const w = wid * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.85))), 0.75) * (1 + (i % 2 ? jag : -jag));
      const x = cx + ca * u - sa * o, y = cy + sa * u + ca * o;
      left.push([x - sa * w, y + ca * w]); right.push([x + sa * w, y - ca * w]); mid.push([x, y]);
    }
    return { out: left.concat(right.reverse()), mid };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  const CX = 72, CY = 64;
  const rim = a => 46 * (1 + 0.055 * Math.cos(5 * (a + Math.PI / 2)));

  function heart(x, y, ang, s) {
    const ca = Math.cos(ang), sa = Math.sin(ang), p = [];
    for (let i = 0; i < 44; i++) {
      const t = i * TAU / 44;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const u = (5 - hy) * s, v = hx * s * (hy < -9 ? 0.6 : 1);
      p.push([x + ca * u - sa * v, y + sa * u + ca * v]);
    }
    poly(p, (px, py) => (-(px - x) * sa + (py - y) * ca > 0 ? 0.68 : 0.34), 2.3);
    const at = (u, v) => [x + ca * u - sa * v, y + sa * u + ca * v];
    path([at(-7 * s, 0), at(5 * s, 0), at(19 * s, 0)], 2, 1);
    path([at(-7 * s, 1), at(5 * s, 1), at(19 * s, 1)], 1);
    for (const side of [-1, 1]) {
      for (const [u, du, v] of [[-3, -5, 12], [2, 7, 12], [8, 7, 8]]) {
        path([at(u * s, 0), at((u + du * 0.6) * s, side * v * s * 0.6), at((u + du) * s, side * v * s)], side < 0 ? 2 : 1);
      }
    }
  }

  function spiral(x, y, r, dir) {
    const p = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30, a = t * TAU * 1.6 * dir, q = r * (1 - t * 0.8);
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    stroke(p, 2, 1, 0);
    return p[0];
  }

  const vine = bake(() => {
    const stem = p => { stroke(p, 3.6, 0.55, 1.6); path(p.map(q => [q[0] - 1, q[1]]), 2); };
    stem(bez([76, 146], [58, 128], [96, 118], [76, 96], 18));
    stem(bez([80, 132], [120, 124], [132, 80], [118, 52], 22));
    stem(bez([66, 128], [48, 130], [42, 112], [36, 108], 12));
    let s = spiral(40, 134, 8, 1);
    stroke(bez([s[0], s[1]], [52, 142], [60, 134], [68, 130], 8), 2, 1);
    s = spiral(127, 122, 7, -1);
    stroke(bez([s[0], s[1]], [128, 110], [122, 108], [116, 106], 8), 2, 1);
  });

  const leaves = bake(() => {
    heart(38, 108, Math.PI * 0.86, 1.22);
    heart(108, 112, 0.42, 1.3);
    heart(62, 127, Math.PI * 0.56, 0.82);
  });

  const bud = bake(() => {
    const p = petal(116, 54, -1.35, 34, 9.5, 2);
    poly(p.out, (x, y) => (((x * 0.9 + y * 0.55) % 9 + 9) % 9 < 3 ? 0.1 : 0.72), 2.3);
    for (const d of [-2.5, -1.35, -0.3]) poly(petal(116, 57, d, 13, 3.4).out, 0.4, 1.6);
  });

  const flower = bake(() => {
    const edge = [];
    for (let i = 0; i < 90; i++) {
      const a = i * TAU / 90;
      edge.push([CX + Math.cos(a) * rim(a), CY + Math.sin(a) * rim(a) * 0.96]);
    }
    poly(edge, (x, y) => {
      const dx = x - CX, dy = (y - CY) / 0.96, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const q = rim(a);
      if (r > q - 3.2) return 0;
      if (r > q - 4.4) return 1;
      const step = TAU / 5;
      const d = Math.abs((((a + Math.PI / 2) % step) + step * 1.5) % step - step / 2) * r;
      const wide = 1.2 + 5.5 * Math.max(0, 1 - r / 44);
      if (d < 0.8 && r > 17 && r < q - 9) return 0.9;
      if (d < wide) return 0.02;
      if (r < 13) return 0.02;
      if (r < 19) return (r - 13) / 6 * 0.45;
      const fold = Math.abs(d - r * 0.33);
      if (fold < 0.7 && r > 24) return 0.15;
      return clamp(0.82 - (r - 20) / 70 - (dx + dy) / 260);
    }, 2.6);
    // 中心の花芯
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - Math.PI / 2, r = i % 2 ? 2.6 : 7;
      star.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r]);
    }
    poly(star, 0.45, 1);
    ell(CX, CY, 2.8, 2.8, 0, 1.2);
    for (const [x, y] of [[-3, -5], [5, -2], [1, 5]]) {
      line(CX, CY, CX + x, CY + y, 1);
      dot(CX + x, CY + y, 2); dot(CX + x + 1, CY + y, 1); dot(CX + x, CY + y + 1, 1);
    }
  });

  function scene(f) {
    const w = Math.sin(f * TAU / 48);
    const s = y => 2.4 * w * clamp((146 - y) / 70);
    warp(vine, s);
    warp(leaves, y => s(y) + 0.8 * Math.sin(f * TAU / 24), x => 1.8 * Math.sin(f * TAU / 24) * clamp((Math.abs(x - 72) - 18) / 38));
    put(bud, s(56) + Math.sin(f * TAU / 24), 0);
    const dx = Math.round(s(70)), dy = Math.round(Math.sin(f * TAU / 24 - 0.8) * 1.4);
    put(flower, dx, dy);
    // 中心からにじむ朝の光
    const t = (f % 24) / 24;
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 + TAU / 20, r = 9 + t * 9;
      if (t < 0.75) dot(CX + dx + Math.cos(a) * r, CY + dy + Math.sin(a) * r, 2);
    }
    twinkle(f, 3, 46 + dx, 42 + dy, 6);
    twinkle(f, 17, 104 + dx, 76 + dy, 6);
    twinkle(f, 30, 72 + dx, 64 + dy, 8);
    twinkle(f, 41, 131, 34, 4);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_morning_glory_mono;
},
function(){
const nat_green_fern_mono = (() => {
  // 緑のシダ葉　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 太さ w の折れ線（面として塗り、輪郭も付けられる）
  function stroke(p, w, t = 1, edge = 0) {
    const h = w / 2;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    area(x0 - h, y0 - h, x1 + h, y1 + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], ax = p[i][0] - a[0], ay = p[i][1] - a[1];
        const k = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - a[0] - k * ax, ey = y - a[1] - k * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) return tone(t, x, y);
      }
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 根元から角度 ang へ伸びる花びら・葉の外形。mid は中心の筋
  function petal(cx, cy, ang, len, wid, bend = 0, jag = 0, n = 20) {
    const ca = Math.cos(ang), sa = Math.sin(ang), left = [], right = [], mid = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = len * t, o = bend * t * t;
      const w = wid * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.85))), 0.75) * (1 + (i % 2 ? jag : -jag));
      const x = cx + ca * u - sa * o, y = cy + sa * u + ca * o;
      left.push([x - sa * w, y + ca * w]); right.push([x + sa * w, y - ca * w]); mid.push([x, y]);
    }
    return { out: left.concat(right.reverse()), mid };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  // 一本の羽状の葉
  function frond(tip, ctrl, size, dark) {
    const spine = bez([78, 130], [78 + (ctrl[0] - 78) * 0.7, 130 + (ctrl[1] - 130) * 0.7],
      [ctrl[0], ctrl[1]], tip, 30);
    const len = Math.hypot(tip[0] - 78, tip[1] - 130);
    for (let i = 5; i <= 26; i += 3) {
      const t = i / 30, p = spine[i];
      const dir = Math.atan2(spine[i + 1][1] - spine[i - 1][1], spine[i + 1][0] - spine[i - 1][0]);
      const l = size * (1.12 - t * 0.74) * (i < 7 ? 0.86 : 1);
      for (const s of [-1, 1]) {
        const a = dir + s * (1.38 - t * 0.4);
        const q = petal(p[0], p[1], a, l, l * 0.17 + 0.8, s * -3.5, 0.2, 14);
        poly(q.out, (x, y) => {
          const lit = (x - p[0]) * Math.sin(a) * s - (y - p[1]) * Math.cos(a) * s > 0;
          return dark ? (lit ? 0.82 : 0.6) : lit ? 0.34 : 0.04;
        }, 1.5);
        path(q.mid.slice(1, 11), dark ? 2 : 1);
      }
    }
    const last = spine[27];
    const q = petal(last[0], last[1], Math.atan2(tip[1] - last[1], tip[0] - last[0]), len * 0.14 + 4, 3.2, 0, 0.15, 10);
    poly(q.out, dark ? 0.75 : 0.2, 1.4);
    stroke(spine.slice(0, 28), 2.6, dark ? 1 : 0.8, 1);
    path(spine.slice(1, 26).map(p => [p[0] - 1, p[1]]), 2);
  }

  const fronds = [
    bake(() => frond([18, 104], [30, 62], 23, true)),
    bake(() => frond([138, 102], [126, 60], 23, true)),
    bake(() => frond([31, 38], [62, 46], 26, false)),
    bake(() => frond([126, 40], [94, 46], 26, false)),
    bake(() => frond([80, 16], [72, 66], 25, false))
  ];

  // 巻いた若芽
  function fiddle(x, y, r, dir, fromX) {
    const p = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28, a = (dir > 0 ? Math.PI : 0) + dir * t * TAU * 1.45, q = r * (1 - t * 0.72);
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    const all = bez([fromX, 134], [fromX + (x - r * dir - fromX) * 0.4, 128], [x - r * dir, y + 12], p[0], 10).concat(p.slice(1));
    stroke(all, 4.6, 0.12, 1.8);
    path(all.slice(2, 30).map(q => [q[0] + 1, q[1] + 1]), 1);
  }

  const fiddles = bake(() => {
    fiddle(56, 112, 9, 1, 72);
    fiddle(100, 115, 8, -1, 86);
  });

  const soil = bake(() => {
    poly(bez([34, 143], [42, 122], [112, 122], [124, 143], 18).concat([[118, 147], [40, 147]]),
      (x, y) => ((x * 7 + y * 13) % 17 < 2 ? 0.3 : y < 132 ? 0.62 : 0.84), 2.2);
    for (const [x, y, rx, ry] of [[55, 141, 9, 5.5], [101, 142, 10, 5], [78, 143, 6, 4]]) {
      ell(x, y, rx, ry, ball(x, y, rx, ry, 0, 0.75), 1.8);
    }
    for (let x = 46; x < 112; x += 7) {
      const y = 130 + Math.abs(x - 78) * 0.14;
      line(x, y + 3, x - 2, y, 2); line(x + 1, y + 3, x + 2, y - 1, 2);
    }
  });

  function scene(f) {
    fronds.forEach((layer, i) => {
      const phase = [0, 2.6, 1.9, 4.5, 0.6][i];
      warp(layer,
        y => 3.4 * Math.sin(f * TAU / 48 - (130 - y) * 0.035 + phase) * Math.pow(clamp((130 - y) / 100), 1.2),
        x => 2 * Math.sin(f * TAU / 24 - Math.abs(x - 78) * 0.07 + phase) * clamp((Math.abs(x - 78) - 8) / 55));
    });
    put(soil);
    warp(fiddles, y => 1.6 * Math.sin(f * TAU / 24 + 1) * clamp((132 - y) / 25));
    twinkle(f, 4, 80, 23, 5);
    twinkle(f, 20, 40, 46, 5);
    twinkle(f, 34, 118, 48, 5);
    twinkle(f, 12, 101, 140, 4);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_green_fern_mono;
},
function(){
const nat_acorn_leaf_mono = (() => {
  // どんぐりと樫葉　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 先細りできる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, edge = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1) + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w ? tone(t, x, y) : 0;
    }, edge);
  }
  // 太さ w の折れ線（面として塗り、輪郭も付けられる）
  function stroke(p, w, t = 1, edge = 0) {
    const h = w / 2;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    area(x0 - h, y0 - h, x1 + h, y1 + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], ax = p[i][0] - a[0], ay = p[i][1] - a[1];
        const k = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - a[0] - k * ax, ey = y - a[1] - k * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) return tone(t, x, y);
      }
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  // 波形の切れ込みがある樫の葉
  function oak(bx, by, tx, ty, wid, shade) {
    const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    const at = (u, v) => [bx + ux * u - uy * v, by + uy * u + ux * v];
    const half = t => wid * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.9))), 0.55) * (0.68 + 0.4 * Math.abs(Math.sin(t * Math.PI * 4.3 + 0.35)));
    const left = [], right = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      left.push(at(len * t, half(t))); right.push(at(len * t, -half(t)));
    }
    poly(left.concat(right.reverse()), (x, y) => {
      const v = -(x - bx) * uy + (y - by) * ux, u = (x - bx) * ux + (y - by) * uy;
      return clamp((v > 0 ? shade + 0.3 : shade) + 0.18 * clamp(1 - u / len * 2));
    }, 2.3);
    path([at(0, 0), at(len * 0.45, 2), at(len * 0.93, 0)], 1, 2);
    path([at(2, -1), at(len * 0.45, 0), at(len * 0.9, -2)], 2);
    for (const t of [0.14, 0.36, 0.58]) {
      for (const s of [-1, 1]) {
        const p = bez(at(len * t, 0), at(len * (t + 0.08), s * wid * 0.25), at(len * (t + 0.11), s * wid * 0.5), at(len * (t + 0.16), s * wid * 0.82), 8);
        path(p, 1);
        path(p.slice(0, 6).map(q => [q[0] + 1, q[1] + 1]), 2);
      }
    }
  }

  const leaves = bake(() => {
    stroke(bez([80, 82], [78, 70], [86, 62], [96, 56], 8), 4, 0.6, 2);
    oak(76, 76, 19, 24, 26, 0.14);
    oak(84, 70, 139, 34, 22, 0.32);
  });

  // どんぐり一個。k は大きさ
  function acorn(cx, cy, k) {
    const at = (x, y) => [cx + x * k, cy + y * k];
    const nut = bez(at(-23, 2), at(-28, 28), at(-13, 46), at(0, 48), 16).concat(bez(at(0, 48), at(13, 46), at(28, 28), at(23, 2), 16));
    poly(nut, ball(cx - 2 * k, cy + 17 * k, 32 * k, 37 * k, 0.3, 1.02), 2.4);
    for (const x of [-12, 2, 14]) path(bez(at(x * 0.9, 6), at(x * 1.25, 20), at(x, 34), at(x * 0.25, 46), 10), 1);
    path(bez(at(-16, 9), at(-19, 22), at(-13, 33), at(-7, 39), 10), 2, 3);
    path(bez(at(-10, 10), at(-12, 16), at(-11, 20), at(-9, 24), 6), 2);
    dot(cx - 5 * k, cy + 42 * k, 2); dot(cx - 4 * k, cy + 43 * k, 2);
    cap(...at(0, 47), ...at(0, 51), 2.2, 1, 1, 1);
    // 帽子
    cap(...at(1, -15), ...at(6, -29), 3.6 * k, 2.6 * k, (x, y) => ((x + y) % 4 === 0 ? 1 : 0.3), 2.2);
    const hat = bez(at(-28, 5), at(-30, -25), at(30, -25), at(28, 5), 22).concat(bez(at(28, 5), at(13, 13), at(-13, 13), at(-28, 5), 14));
    const size = 7 * k;
    poly(hat, (x, y) => {
      const u = (x - cx) / (29 * k), v = (y - cy) / (20 * k);
      const a = Math.asin(clamp(u / Math.sqrt(Math.max(0.15, 1 - v * v * 0.55)), -1, 1)) * 29 * k;
      const b = y - cy + u * u * 6 * k;
      const p = (((a + b) % size) + size) % size, q = (((a - b) % size) + size) % size;
      if (p < 1.25 || q < 1.25) return 1;
      const light = clamp(0.5 - u * 0.5 - v * 0.45);
      if (p < 3 && q < 3) return 0.05;
      return 0.72 - light * 0.55;
    }, 2.4);
    path(bez(at(-27, 5), at(-12, 12), at(12, 12), at(27, 5), 14), 1, 2);
    path(bez(at(-24, 3), at(-11, 9), at(11, 9), at(24, 3), 14), 2);
  }

  const big = bake(() => acorn(58, 85, 1.02));
  const small = bake(() => acorn(108, 97, 0.78));

  function scene(f) {
    const a = Math.sin(f * TAU / 48), b = Math.sin(f * TAU / 48 + 2.3);
    warp(leaves, y => 0.9 * Math.sin(f * TAU / 24) * clamp((76 - y) / 40));
    warp(small, y => b * 0.13 * (134 - y));
    warp(big, y => a * 0.11 * (136 - y));
    // 足もとの影
    for (const [cx, rx] of [[58 + a * 2, 24], [108 + b * 2, 18]]) {
      for (let x = -rx; x <= rx; x++) {
        const h = Math.round(3.4 * Math.sqrt(1 - (x / rx) * (x / rx)));
        for (let y = -h; y <= h; y++) if (((Math.round(cx) + x + y) & 1) === 0) dot(cx + x, 141 + y, 1);
      }
    }
    twinkle(f, 3, 45 + a * 4, 107, 7);
    twinkle(f, 15, 37, 40, 6);
    twinkle(f, 27, 99 + b * 3, 112, 6);
    twinkle(f, 39, 122, 45, 5);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_acorn_leaf_mono;
},
function(){
const nat_pine_cone_brown_mono = (() => {
  // 茶色の松ぼっくり　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 先細りできる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, edge = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1) + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w ? tone(t, x, y) : 0;
    }, edge);
  }
  // 太さ w の折れ線（面として塗り、輪郭も付けられる）
  function stroke(p, w, t = 1, edge = 0) {
    const h = w / 2;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    area(x0 - h, y0 - h, x1 + h, y1 + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], ax = p[i][0] - a[0], ay = p[i][1] - a[1];
        const k = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - a[0] - k * ax, ey = y - a[1] - k * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) return tone(t, x, y);
      }
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  const rows = [
    [137, [78], 9], [127, [68, 88], 11], [116, [59, 78, 97], 11.5], [104, [49, 68, 88, 107], 12],
    [91, [42, 60, 78, 96, 114], 11.5], [78, [50, 69, 87, 106], 12.5], [65, [46, 62, 78, 94, 110], 11], [53, [56, 71, 85, 100], 10.5]
  ];
  const tips = [];

  // 一枚のかさ。下の段から順に重ね、先の厚い縁を明るくする
  function scale(cx, cy, w) {
    const h = 11, out = (cx - 78) * 0.09;
    const p = bez([cx - w, cy - 2], [cx - w * 0.8, cy - h], [cx + w * 0.8, cy - h], [cx + w, cy - 2], 10).concat(
      bez([cx + w, cy - 2], [cx + w, cy + 5], [cx + w * 0.3 + out, cy + 6], [cx + out, cy + h], 8),
      bez([cx + out, cy + h], [cx - w * 0.3 + out, cy + 6], [cx - w, cy + 5], [cx - w, cy - 2], 8));
    const side = clamp((cx - 62) / 56);
    poly(p, (x, y) => {
      const u = (x - cx) / w;
      const lip = cy + 2.6 - u * u * 3.4;
      if (y > lip + 1.2) return clamp(side * 0.5 + (u > 0.3 ? 0.24 : 0) - 0.04 + (y - lip - 4) * 0.05);
      if (y > lip) return 1;
      return clamp(0.98 - (y - cy + h) * 0.035 + side * 0.2);
    }, 2);
    // 縁の中央の突起と筋
    const tx = Math.round(cx + out * 0.6), ty = Math.round(cy + 6);
    dot(tx, ty, 1); dot(tx + 1, ty, 1); dot(tx, ty + 1, 1); dot(tx + 1, ty + 1, 1); dot(tx, ty - 1, 2); dot(tx - 1, ty, 2);
    line(cx - w * 0.55, cy - 1, cx - 2, cy - 7, 1);
    if (cx < 84) line(cx - w * 0.55 + 2, cy - 1, cx, cy - 6, 2);
  }

  const cone = bake(() => {
    poly(bez([54, 50], [24, 74], [42, 130], [78, 146], 16).concat(bez([78, 146], [114, 130], [132, 74], [102, 50], 16)), 0.95, 2);
    for (const [y, xs, w] of rows) for (const x of xs) scale(x, y, w);
  });
  for (const [y, xs] of rows) for (const x of xs) tips.push([x, y + 5]);

  const twig = bake(() => {
    cap(78, 45, 82, 23, 4.6, 3.6, (x, y) => ((y + x) % 5 === 0 ? 1 : x < 79 ? 0.15 : 0.62), 2.2);
    ell(82.5, 22, 4, 2.6, 0.3, 1.4, 0.2);
  });

  // 針のような松葉
  const needles = [
    [-188, 50], [-173, 45], [-160, 52], [-147, 42], [-134, 46], [-118, 30],
    [8, 50], [-7, 45], [-20, 52], [-33, 42], [-46, 46], [-62, 30],
    [-198, 34], [18, 34]
  ];

  function spray(f) {
    needles.forEach(([deg, len], i) => {
      const a = deg * Math.PI / 180 + Math.sin(f * TAU / 24 + i * 0.9) * 0.055;
      const x0 = deg < -90 ? 75 : 83, y0 = 39;
      const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len * 0.8;
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - 4;
      stroke([[x0, y0], [mx, my], [x1, y1]], 3.6, i % 3 === 2 ? 0.55 : 1, i % 3 === 2 ? 1.5 : 0.8);
      if (i % 2 === 0) path([[x0 + (mx - x0) * 0.5, y0 + (my - y0) * 0.5], [mx, my], [mx + (x1 - mx) * 0.7, my + (y1 - my) * 0.7]], 2);
    });
  }

  function scene(f) {
    const dx = Math.round(1.3 * Math.sin(f * TAU / 48));
    spray(f);
    put(twig, dx, 0);
    put(cone, dx, 0);
    // かさの角を順に温かく光らせる
    [[7, 0], [15, 8], [10, 15], [3, 21], [21, 27], [12, 33], [18, 39], [8, 43]].forEach(([i, at]) => {
      twinkle(f, at, tips[i][0] + dx, tips[i][1], 7);
    });
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_pine_cone_brown_mono;
},
function(){
const nat_seashell_pink_mono = (() => {
  // 桃色のホタテ貝　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  // 黒ふち付きの白いかたまり（煙・しぶき・砂ぼこり） list: [x, y, 半径]
  function cloud(list, shade = 0.3) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]), r = q[2] + (pass ? 0 : 1.5), n = Math.ceil(r);
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > r * r + 0.3) continue;
            dot(x + a, y + b, !pass ? 1 : a + b > r * 0.6 ? ink(shade, x + a, y + b) : 2);
          }
        }
      }
    }
  }
  const OX = 78, OY = 128, HALF = 1.1, RIBS = 10;
  const reach = a => 88 * (1 - 0.17 * Math.pow(a / HALF, 2));
  const ribPos = a => (a + HALF) / (HALF * 2) * RIBS;

  const shell = bake(() => {
    const edge = [[OX - 10, OY]];
    for (let i = 0; i <= 120; i++) {
      const a = -HALF + HALF * 2 * i / 120;
      const q = ribPos(a) % 1;
      const r = reach(a) + 4.2 * Math.sin(Math.PI * (i === 120 ? 1 : q));
      edge.push([OX + Math.sin(a) * r, OY - Math.cos(a) * r]);
    }
    edge.push([OX + 10, OY]);
    poly(edge, (x, y) => {
      const a = Math.atan2(x - OX, OY - y), r = Math.hypot(x - OX, y - OY);
      const q = ribPos(clamp(a, -HALF, HALF)) % 1;
      if (r > 20 && (q < 0.085 || q > 0.965)) return 1;
      let t = 0.02 + 0.56 * Math.pow(q, 2.3) + (q < 0.2 ? 0.14 : 0);
      t += clamp((34 - r) / 34) * 0.45 + clamp(a / HALF) * 0.14;
      const ring = r + Math.sin(Math.PI * q) * 3.5;
      for (const g0 of [39, 58, 74]) if (Math.abs(ring - g0) < 0.8 && q > 0.16) return 0.92;
      if (Math.abs(ring - 76) < 0.9) return 0;
      return t;
    }, 2.5);
  });

  const hinge = bake(() => {
    const ears = [[52, 121], [66, 114], [78, 116], [90, 114], [104, 121], [102, 133], [88, 131], [78, 135], [68, 131], [54, 133]];
    poly(ears, (x, y) => (y < 119 ? 0.05 : (x % 6) < 2 ? 0.7 : y > 128 ? 0.45 : 0.2), 2.4);
    path(bez([54, 123], [68, 118], [88, 118], [102, 123], 12), 1);
    ell(78, 129, 13, 7, ball(78, 129, 13, 7, 0, 0.8), 2);
    path(bez([69, 129], [72, 133], [84, 133], [87, 129], 10), 1);
    line(73, 125, 78, 124, 2);
  });

  // 輪郭を除いた内側
  const inner = new Uint8Array(S * S);
  for (let y = 30; y < 136; y++) {
    for (let x = 8; x < 148; x++) {
      const i = y * S + x;
      if ([0, -4, 4, -4 * S, 4 * S, -3 * S - 3, -3 * S + 3].every(o => shell.a[i + o])) inner[i] = 1;
    }
  }

  function bubble(x, y, r) {
    cloud([[x, y, r]], 0.55);
    dot(x - r * 0.4, y - r * 0.4, 2);
    if (r > 3) { dot(x + r * 0.45, y + r * 0.2, 1); dot(x + r * 0.2, y + r * 0.45, 1); }
  }

  function scene(f) {
    const rock = y => Math.round(1.6 * Math.sin(f * TAU / 48)) * clamp((OY - y) / 80);
    warp(shell, rock);
    put(hinge);
    // 斜めに走る潮のきらめき
    const pos = 30 + (f * 6) % 288;
    for (let y = 30; y < 122; y++) {
      const dx = Math.round(rock(y));
      for (let x = 8; x < 148; x++) {
        const i = y * S + x, u = x + y - pos;
        if (Math.abs(u) > 11 || !inner[i - dx]) continue;
        if (Math.abs(u) < 5) { if (g[i] === 1 && g[i - 1] === 2 && g[i + 1] === 2) g[i] = 2; }
        else if (u > 6 && u < 11 && g[i] === 2 && ((x + y) & 1) === 0 && (y & 1)) g[i] = 1;
      }
    }
    for (const [at, x, y, r] of [[2, 24, 82, 7], [10, 47, 48, 7], [19, 80, 36, 8], [28, 111, 50, 7], [36, 132, 84, 7], [43, 79, 130, 5]]) {
      twinkle(f, at, x + rock(y), y, r);
    }
    for (const [p, x, y0, r] of [[0, 25, 58, 4.5], [24, 34, 44, 3], [12, 131, 52, 4], [36, 120, 36, 2.8], [30, 17, 132, 4], [6, 139, 130, 3.4]]) {
      const t = (f + p) % 48;
      const bx = Math.round(x + Math.sin(t * TAU / 24) * 2.2), by = Math.round(y0 - t * 0.55);
      if (t < 43) bubble(bx, by, r);
      else for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) line(bx + a * 2, by + b * 2, bx + a * (t - 40), by + b * (t - 40), 1);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_seashell_pink_mono;
},
function(){
const nat_snow_crystal_blue_mono = (() => {
  // 青い雪の結晶　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  // 六方対称なので 30 度ぶんの形だけを持ち、回しながら写す
  const C = 78, W = 144, H = 80;
  const arms = [
    [0, 0, 59, 0, 4.2, 3.2],
    [20, 0, 28, 14.5, 3, 2],
    [35.5, 0, 45.5, 17.5, 3.2, 2],
    [49, 0, 56, 11, 2.6, 1.6],
    [0, 0, 22.5, 13, 2.6, 2]
  ];
  const hex = (x, y, r) => Math.max(x, x * 0.5 + y * 0.8660254) - r;
  const field = new Float32Array(W * H), core = new Float32Array(W * H);
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const x = i / 2, y = j / 2;
      let d = 99, m = 99;
      for (const [ax, ay, bx, by, r0, r1] of arms) {
        const dx = bx - ax, dy = by - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
        const e = Math.hypot(x - ax - dx * k, y - ay - dy * k);
        d = Math.min(d, e - (r0 + (r1 - r0) * k));
        m = Math.min(m, e);
      }
      // 先端と枝先の六角の結晶、中央の板
      d = Math.min(d, Math.hypot(x - 59, y) * 0.4 + Math.max(Math.abs(x - 59) * 0.75, y * 1.25) - 6.6, hex(x, y, 14.5));
      d = Math.min(d, Math.hypot(x - 45.5, y - 17.5) - 3.5, Math.hypot(x - 28, y - 14.5) - 2.8);
      field[j * W + i] = d;
      core[j * W + i] = m;
    }
  }

  const radius = new Float32Array(S * S), angle = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      radius[y * S + x] = Math.hypot(x - C, y - C);
      angle[y * S + x] = Math.atan2(y - C, x - C) + Math.PI;
    }
  }

  function crystal(rot) {
    const step = TAU / 6;
    for (let y = 4; y < 152; y++) {
      for (let x = 4; x < 152; x++) {
        const i = y * S + x, r = radius[i];
        if (r > 71) continue;
        let a = (angle[i] - rot + TAU) % step;
        if (a > step / 2) a = step - a;
        const lx = r * Math.cos(a), ly = r * Math.sin(a);
        const k = Math.round(ly * 2) * W + Math.round(lx * 2);
        const d = field[k];
        if (d > 2.3) continue;
        if (d > 0) { g[i] = 1; continue; }
        let t = 0;
        const h = hex(lx, ly, 14.5);
        if (h < 0) {
          t = h > -2 ? 0 : h > -3.2 ? 1 : h > -6.5 ? 0.45 : h > -7.7 ? 1 : h > -10 ? 0 : 0.6;
          if (ly < 0.8 && h < -3) t = 0;
        } else if (core[k] < 0.75) t = 0.95;
        else if (d < -1.3) t = ly > 1 && core[k] < 4 ? 0.34 : 0.14;
        g[i] = ink(t, x, y);
      }
    }
  }

  function scene(f) {
    const rot = f / 48 * TAU / 6 - Math.PI / 2;
    crystal(rot);
    // 六つの先端が順に瞬く
    for (let k = 0; k < 6; k++) {
      const a = rot + k * TAU / 6;
      twinkle(f, k * 8, C + Math.cos(a) * 58, C + Math.sin(a) * 58, 7);
    }
    twinkle(f, 4, C, C, 7);
    twinkle(f, 28, C, C, 5);
    // まわりを舞う氷の粒
    for (const [x, y, at] of [[20, 24, 0], [136, 30, 12], [24, 132, 24], [132, 128, 36], [141, 78, 6], [14, 78, 30]]) {
      const t = (f - at + 48) % 48;
      const r = t < 24 ? Math.round(2 + 3 * Math.sin(t / 24 * Math.PI)) : 2;
      for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
      dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1);
      for (let i = 1 - r; i < r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_snow_crystal_blue_mono;
},
function(){
const terr_green_hill_path_mono = (() => {
  // 緑の丘の小道　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 先細りできる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, edge = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1) + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w ? tone(t, x, y) : 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  // 黒ふち付きの白いかたまり（煙・しぶき・砂ぼこり） list: [x, y, 半径]
  function cloud(list, shade = 0.3) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]), r = q[2] + (pass ? 0 : 1.5), n = Math.ceil(r);
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > r * r + 0.3) continue;
            dot(x + a, y + b, !pass ? 1 : a + b > r * 0.6 ? ink(shade, x + a, y + b) : 2);
          }
        }
      }
    }
  }
  const front = bez([146, 108], [126, 130], [30, 130], [10, 108], 20);
  const dome = bez([10, 108], [16, 60], [44, 40], [74, 40], 18).concat(bez([74, 40], [112, 40], [140, 66], [146, 108], 18), front);

  function within(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  const hash = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 997 / 997;

  // 道の中心線と幅
  const way = bez([66, 125], [122, 100], [36, 82], [80, 42], 30);
  const wayL = [], wayR = [];
  way.forEach((p, i) => {
    const a = way[Math.max(0, i - 1)], b = way[Math.min(30, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), w = 13 - i * 0.37;
    wayL.push([p[0] - dy / L * w, p[1] + dx / L * w]);
    wayR.push([p[0] + dy / L * w, p[1] - dx / L * w]);
  });
  const wayShape = wayL.concat(wayR.slice().reverse());

  const grass = bake(() => {
    // 土の断面
    const under = bez([10, 108], [30, 130], [126, 130], [146, 108], 20).concat(bez([146, 120], [126, 146], [30, 146], [10, 120], 20));
    poly(under, (x, y) => ((x * 3 + y * 5) % 13 < 2 ? 0.45 : 0.82), 2.4);
    for (const [x, y, rx] of [[30, 128, 6], [52, 134, 4], [86, 135, 7], [112, 132, 4], [132, 122, 5]]) {
      ell(x, y, rx, rx * 0.6, ball(x, y, rx, rx * 0.6, 0, 0.7), 1.4);
    }
    // 草の丘
    poly(dome, (x, y) => clamp(0.02 + Math.max(0, x - 82) * 0.0062 + Math.max(0, y - 72) * 0.0028), 2.4);
    for (let gy = 48; gy < 122; gy += 13) {
      for (let gx = 18; gx < 142; gx += 15) {
        const x = Math.round(gx + hash(gx, gy) * 9), y = Math.round(gy + hash(gy, gx) * 8);
        if (!within(dome, x, y - 4) || !within(dome, x, y + 3) || !within(dome, x - 4, y) || !within(dome, x + 4, y)) continue;
        line(x - 3, y - 3, x - 1, y, 1); line(x, y - 4, x, y, 1); line(x + 3, y - 3, x + 1, y, 1);
        line(x - 1, y + 1, x + 2, y + 1, 2);
      }
    }
    path(bez([20, 92], [34, 62], [52, 50], [70, 47], 14), 2, 2);
    path(front.map(p => [p[0], p[1] - 4]).slice(2, 19), 1);
  });

  const road = bake(() => {
    area(36, 38, 110, 130, (x, y) => {
      if (!within(wayShape, x + 0.01, y + 0.013) || !within(dome, x + 0.01, y - 2.4)) return 0;
      return ink(hash(x >> 1, y >> 1) > 0.9 ? 0.55 : y > 106 ? 0.07 : 0, x, y);
    }, 2);
    for (const [i, o, r] of [[2, -5, 3], [6, 4, 2.4], [10, -3, 2], [15, 2, 2.2], [20, -1, 1.6]]) {
      const x = way[i][0] + o, y = way[i][1];
      ell(x, y, r, r * 0.6, 0.3, 1);
    }
  });

  function tree(x, y, R, lean) {
    cap(x + lean, y + R * 0.6, x, y + R + 19, 2.6, 4, (u, v) => (u < x ? 0.2 : 0.75), 2);
    const p = [];
    for (let i = 0; i < 54; i++) {
      const a = i * TAU / 54, r = R * (1 + 0.11 * Math.abs(Math.sin(a * 4.5)) - 0.04);
      p.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.95]);
    }
    poly(p, ball(x, y, R * 1.1, R * 1.1, 0.12, 0.92), 2.3);
    for (let gy = -R + 5; gy < R - 3; gy += 6) {
      for (let gx = -R + 4; gx < R - 3; gx += 7) {
        const u = gx + (gy & 2), v = gy + Math.round(hash(gx + 40, gy + 40) * 3);
        if (u * u + v * v > (R - 4) * (R - 4)) continue;
        const c = u + v > R * 0.25 ? 2 : 1;
        line(x + u - 2, y + v, x + u, y + v + 2, c); line(x + u, y + v + 2, x + u + 2, y + v, c);
      }
    }
  }

  const back = bake(() => {
    tree(49, 43, 13, 0);
  });

  const trees = bake(() => {
    tree(115, 43, 20, -1);
    tree(133, 77, 12, 0);
  });

  const sign = bake(() => {
    cap(31, 74, 32, 99, 2.8, 2.8, (x, y) => (x < 31 ? 0.2 : 0.7), 2);
    poly([[18, 65], [41, 63], [49, 70], [42, 77], [19, 78]], (x, y) => ((y === 72 || y === 68) && x % 9 > 2 ? 1 : y > 74 ? 0.4 : 0.08), 2);
    line(23, 71, 33, 71, 1, 2); line(33, 71, 39, 71, 1);
    dot(22, 67, 1); dot(22, 75, 1);
    for (const x of [26, 30, 34, 38]) line(x, 101, x + (x < 32 ? -2 : 2), 97, 1);
  });

  // 黒ふち付きの五弁の小花
  function bloom(x, y, big, turn) {
    const petals = [];
    for (let k = 0; k < 5; k++) {
      const a = turn + k * TAU / 5, d = big ? 3.9 : 3;
      petals.push([x + Math.cos(a) * d, y + Math.sin(a) * d, big ? 2.3 : 1.8]);
    }
    petals.push([x, y, 2]);
    cloud(petals, 0);
    for (let k = 0; k < 5; k++) {
      const a = turn + (k + 0.5) * TAU / 5;
      dot(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 1);
    }
    for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + u, y + v, 1);
  }

  function scene(f) {
    put(grass);
    // 丘をなでる光
    const pos = (f * 5) % 240 + 20;
    for (let y = 40; y < 124; y++) {
      for (let x = 10; x < 148; x++) {
        const u = x + y * 0.8 - pos;
        const i = y * S + x;
        if (u > -12 && u < 12 && grass.a[i] === 1 && ink(0.2, x, y) === 1) {
          if (g[i - 1] === 2 && g[i + 1] === 2 && g[i - S] === 2) g[i] = 2;
        }
      }
    }
    put(road);
    const w = f * TAU / 48;
    warp(back, y => 1.4 * Math.sin(w * 2 + 1) * clamp((66 - y) / 26));
    put(sign);
    warp(trees, y => 2 * Math.sin(w * 2) * clamp((100 - y) / 60));
    [[57, 68, 0], [45, 83, 0], [24, 95, 1], [45, 106, 1], [27, 115, 0], [99, 68, 0], [104, 93, 1], [124, 104, 1], [106, 116, 0], [137, 111, 0]].forEach(([x, y, big], k) => {
      const dx = Math.round(1.6 * Math.sin(w * 2 + k * 1.3));
      line(x, y + 3, x + 1, y + 8, 1, 2);
      bloom(x + dx, y, big, k * 0.7 - 1.57);
    });
    twinkle(f, 4, 74, 58, 5);
    twinkle(f, 16, 29, 84, 6);
    twinkle(f, 28, 121, 30, 6);
    twinkle(f, 40, 86, 106, 5);

  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_green_hill_path_mono;
},
function(){
const terr_river_bend_mono = (() => {
  // 曲がりくねる小川　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 先細りできる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, edge = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1) + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w ? tone(t, x, y) : 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  // 黒ふち付きの白いかたまり（煙・しぶき・砂ぼこり） list: [x, y, 半径]
  function cloud(list, shade = 0.3) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]), r = q[2] + (pass ? 0 : 1.5), n = Math.ceil(r);
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > r * r + 0.3) continue;
            dot(x + a, y + b, !pass ? 1 : a + b > r * 0.6 ? ink(shade, x + a, y + b) : 2);
          }
        }
      }
    }
  }
  const top = bez([14, 34], [18, 22], [30, 20], [44, 22], 8).concat([[118, 20]], bez([118, 20], [134, 20], [138, 26], [139, 38], 8),
    [[146, 108]], bez([146, 108], [146, 118], [138, 122], [128, 121], 8), [[28, 123]], bez([28, 123], [14, 124], [9, 118], [10, 106], 8));
  const hash = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 997 / 997;
  const flow = bez([98, 20], [138, 52], [36, 48], [46, 80], 40).concat(bez([46, 80], [56, 112], [106, 90], [92, 124], 40).slice(1));
  const halfW = i => 9 + i / (flow.length - 1) * 6;

  // 川の各画素: 岸までの距離・流れに沿った長さ・左右のずれ
  const dist = new Float32Array(S * S).fill(99), along = new Float32Array(S * S), side = new Float32Array(S * S);
  let run = 0;
  for (let k = 1; k < flow.length; k++) {
    const a = flow[k - 1], b = flow[k], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const hw = halfW(k), R = hw + 8;
    for (let y = Math.max(18, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(123, Math.max(a[1], b[1]) + R); y++) {
      for (let x = Math.floor(Math.min(a[0], b[0]) - R); x <= Math.max(a[0], b[0]) + R; x++) {
        const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (L * L));
        const d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) - hw;
        const i = y * S + x;
        if (d < dist[i]) {
          dist[i] = d; along[i] = run + t * L;
          side[i] = ((x - a[0]) * dy - (y - a[1]) * dx) / L / hw;
        }
      }
    }
    run += L;
  }

  const land = bake(() => {
    // 手前の地層
    const cliff = [[10, 106], [28, 118], [128, 116], [146, 108], [146, 126], [132, 140], [24, 142], [10, 126]];
    poly(cliff, (x, y) => {
      const band = y + Math.sin(x * 0.11) * 2;
      if (band > 133 && band < 135) return 0.1;
      if (band > 135) return (x * 5 + y * 3) % 11 < 2 ? 0.55 : 0.9;
      return (x * 7 + y * 11) % 19 < 3 ? 0.9 : 0.52;
    }, 2.4);
    for (const [x, y, r] of [[22, 132, 4], [42, 136, 5], [60, 129, 3], [118, 133, 5], [134, 127, 3.5]]) {
      ell(x, y, r, r * 0.65, ball(x, y, r, r * 0.65, 0, 0.7), 1.3);
    }
    // 草地と岸の砂
    poly(top, (x, y) => {
      const i = y * S + x;
      if (dist[i] < 0) return 0.6;
      if (dist[i] < 1.8) return 1;
      if (dist[i] < 3.6) return hash(x, y) > 0.7 ? 0.8 : 0.04;
      return clamp(0.1 + (x - 60) * 0.0015 + (y - 60) * 0.0018);
    }, 2.4);
    for (let gy = 28; gy < 118; gy += 9) {
      for (let gx = 17; gx < 138; gx += 10) {
        const x = Math.round(gx + hash(gx, gy) * 7), y = Math.round(gy + hash(gy, gx) * 5);
        if (dist[y * S + x] < 11 || !top.length || x > 137 - (110 - y) * 0.1 || x < 17) continue;
        line(x - 3, y - 2, x - 1, y + 1, 1); line(x, y - 3, x, y + 1, 1); line(x + 3, y - 2, x + 1, y + 1, 1);
        line(x - 1, y + 2, x + 2, y + 2, 2);
      }
    }
    // 岸辺の小石
    for (let k = 9; k < flow.length - 4; k += 14) {
      const a = flow[k - 1], b = flow[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      const s = ((k - 9) / 14) % 2 ? 1 : -1, off = halfW(k) + 4;
      const x = flow[k][0] - dy / L * off * s, y = flow[k][1] + dx / L * off * s, r = 3.6 + hash(k, 3) * 1.8;
      if (y > 26 && y < 118) ell(x, y, r, r * 0.75, ball(x, y, r, r * 0.75, 0, 0.75), 1.4);
    }
  });

  function bush(x, y, r) {
    const p = [];
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40, q = r * (0.94 + 0.14 * Math.abs(Math.sin(a * 3.5)));
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.82]);
    }
    poly(p, ball(x, y, r * 1.1, r, 0.2, 0.96), 2);
    for (const [u, v] of [[-0.45, -0.3], [0.1, -0.5], [-0.15, 0.1], [0.4, -0.05], [0.15, 0.4], [-0.5, 0.3]]) {
      const c = u + v > 0.1 ? 2 : 1;
      line(x + u * r - 2, y + v * r, x + u * r, y + v * r + 2, c); line(x + u * r, y + v * r + 2, x + u * r + 2, y + v * r, c);
    }
  }

  function pine(x, y, h) {
    cap(x, y + h * 0.7, x, y + h, 2, 2.4, 0.8, 1.5);
    for (let k = 2; k >= 0; k--) {
      const t = y + k * h * 0.22, w = 6 + k * 3;
      poly([[x, t], [x + w, t + h * 0.4], [x + 2, t + h * 0.34], [x - w, t + h * 0.4]], (u, v) => (u < x ? 0.35 : 0.85), 2);
      line(x - 1, t + 3, x - w + 4, t + h * 0.36, 2);
    }
  }

  const plants = bake(() => {
    pine(33, 25, 31);
    pine(50, 30, 24);
    pine(129, 44, 29);
    bush(126, 94, 12);
    bush(134, 104, 8);
    bush(25, 98, 10);
    bush(70, 30, 7);
  });

  function scene(f) {
    put(land);
    // 流れる水面
    for (let y = 19; y <= 121; y++) {
      for (let x = 14; x < 140; x++) {
        const i = y * S + x, d = dist[i];
        if (d >= 0 || !land.a[i]) continue;
        const s = along[i], u = side[i];
        let c = ink(d > -3 ? 0.95 : 0.6 + 0.2 * Math.abs(u), x, y);
        for (const [lane, shift] of [[-0.52, 0], [0.04, 9], [0.56, 17]]) {
          const phase = (((s - f + shift + Math.abs(u - lane) * 9) % 24) + 24) % 24;
          const off = Math.abs(u - lane - 0.17 * Math.sin((s - f) * TAU / 12));
          if (phase < 11 && off < 0.11) c = 2;
          else if (phase < 11 && off < 0.22 && u > lane) c = 1;
        }
        g[i] = c;
      }
    }
    // 手前に落ちる滝
    for (let y = 120; y <= 141; y++) {
      const half = 14 + (y - 120) * 0.12, mid = 93 - (y - 120) * 0.1;
      for (let x = Math.round(mid - half - 2); x <= Math.round(mid + half + 2); x++) {
        const e = Math.abs(x - mid);
        let c = 1;
        if (e <= half) {
          const k = Math.floor((x + 40) / 4), p = (((y - f * 1 + k * 5) % 12) + 12) % 12;
          c = y < 123 ? 2 : p < (x % 4 < 2 ? 7 : 3) ? 2 : ink(0.55, x, y);
        }
        dot(x, y, c);
      }
    }
    const foam = [];
    for (let k = 0; k < 6; k++) foam.push([79 + k * 6, 141 + (k % 2) * 1.5, 3.4 + 1.4 * Math.sin(f * TAU / 12 + k * 2.1)]);
    cloud(foam, 0.2);
    for (let k = 0; k < 5; k++) {
      const t = (f + k * 5) % 16, dir = k < 2.5 ? -1 : 1;
      if (t < 10) cloud([[92 + dir * (13 + t * 0.9 + k), 138 - Math.sin(t / 10 * Math.PI) * 8, 1]], 0);
    }
    warp(plants, y => 1.3 * Math.sin(f * TAU / 24 + y * 0.09) * clamp((106 - y) / 80));
    [[24, 68], [31, 79], [70, 108], [61, 116], [117, 72], [104, 36], [20, 56]].forEach(([x, y], k) => {
      const dx = Math.round(Math.sin(f * TAU / 24 + k * 1.7));
      cloud([[x + dx - 2, y, 1.4], [x + dx + 2, y, 1.4], [x + dx, y - 2, 1.4], [x + dx, y + 2, 1.4]], 0);
      dot(x + dx, y, 1);
    });
    twinkle(f, 3, 82, 40, 5);
    twinkle(f, 15, 49, 72, 6);
    twinkle(f, 27, 84, 97, 5);
    twinkle(f, 39, 66, 55, 5);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_river_bend_mono;
},
function(){
const terr_rocky_mountain_mono = (() => {
  // ゴツゴツ岩山　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 太さ w の折れ線（面として塗り、輪郭も付けられる）
  function stroke(p, w, t = 1, edge = 0) {
    const h = w / 2;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    area(x0 - h, y0 - h, x1 + h, y1 + h, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], ax = p[i][0] - a[0], ay = p[i][1] - a[1];
        const k = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - a[0] - k * ax, ey = y - a[1] - k * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) return tone(t, x, y);
      }
      return 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  // 黒ふち付きの白いかたまり（煙・しぶき・砂ぼこり） list: [x, y, 半径]
  function cloud(list, shade = 0.3) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]), r = q[2] + (pass ? 0 : 1.5), n = Math.ceil(r);
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > r * r + 0.3) continue;
            dot(x + a, y + b, !pass ? 1 : a + b > r * 0.6 ? ink(shade, x + a, y + b) : 2);
          }
        }
      }
    }
  }
  const hash = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 997 / 997;
  const skyline = [[14, 126], [20, 106], [30, 102], [38, 78], [47, 74], [56, 47], [63, 48], [72, 19], [79, 36], [86, 35], [95, 61], [101, 58], [111, 40], [118, 58], [125, 60], [132, 88], [139, 94], [145, 126]];
  const lit = [
    [[72, 19], [63, 48], [56, 47], [47, 74], [38, 78], [30, 102], [38, 126], [66, 126], [62, 96], [73, 72], [65, 52]],
    [[111, 40], [101, 58], [95, 61], [88, 82], [97, 104], [94, 126], [109, 126], [113, 92], [106, 68]]
  ];
  const shade = [
    [[72, 19], [79, 36], [86, 35], [95, 61], [88, 82], [97, 104], [94, 126], [66, 126], [62, 96], [73, 72], [65, 52]],
    [[111, 40], [118, 58], [125, 60], [132, 88], [139, 94], [145, 126], [109, 126], [113, 92], [106, 68]]
  ];

  const peaks = bake(() => {
    poly(skyline, 0.42, 2.6);
    lit.forEach((p, k) => poly(p, (x, y) => {
      const band = (y + Math.sin(x * 0.23) * 2.5 + x * 0.18) % 17;
      if (band < 1.2 && hash(x >> 3, y >> 2) > 0.22) return 0.95;
      if (band < 2.6) return 0;
      return 0.04 + k * 0.12 + clamp((y - 40) / 90) * 0.24;
    }, 1.2));
    shade.forEach((p, k) => poly(p, (x, y) => {
      const band = (y + Math.sin(x * 0.2) * 2 - x * 0.22 + 60) % 15;
      if (band < 1.1 && hash(x >> 3, y >> 2) > 0.35) return 0.15;
      if (band < 2.4) return 0.98;
      return (x + y * 2) % 7 < 2 ? 0.92 : 0.6 + k * 0.08;
    }, 1.2));
    // 脇の岩稜
    poly([[30, 102], [40, 98], [46, 108], [52, 126], [38, 126]], (x, y) => ((x - y + 300) % 6 < 2 ? 0.8 : 0.42), 1.4);
    poly([[20, 106], [30, 102], [38, 126], [14, 126]], 0.18, 1.4);
    poly([[124, 98], [132, 88], [139, 94], [145, 126], [134, 126]], (x, y) => ((x + y) % 5 < 2 ? 1 : 0.6), 1.4);
    // 割れ目と光る稜線
    for (const c of [[[55, 56], [58, 66], [53, 74], [57, 86]], [[44, 84], [50, 96], [47, 104]], [[82, 50], [79, 60], [84, 70], [80, 82]], [[103, 72], [99, 84], [104, 94]], [[120, 72], [118, 86], [124, 98], [121, 110]], [[86, 96], [82, 108], [85, 118]]]) {
      path(c, 1, 2);
      path(c.map(q => [q[0] - 2, q[1]]), 2);
    }
    path([[71, 22], [63, 50], [57, 50], [48, 76], [39, 80], [32, 101]], 2, 2);
    path([[110, 43], [101, 60], [96, 63]], 2, 2);
    path([[72, 22], [65, 52], [73, 72], [62, 96], [66, 124]], 1, 2);
    path([[111, 43], [106, 68], [113, 92], [109, 124]], 1, 2);
  });

  // 稜線から 4px 以内
  const ridge = new Uint8Array(S * S);
  for (const p of [skyline.slice(1, 17), [[72, 22], [65, 52], [73, 72], [62, 96], [66, 122]], [[111, 43], [106, 68], [113, 92], [109, 122]]]) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], dx = b[0] - a[0], dy = b[1] - a[1];
      for (let y = Math.min(a[1], b[1]) - 5; y <= Math.max(a[1], b[1]) + 5; y++) {
        for (let x = Math.min(a[0], b[0]) - 5; x <= Math.max(a[0], b[0]) + 5; x++) {
          const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy));
          const i = y * S + x;
          if (Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < 5 && [-3, 3, -3 * S].every(o => peaks.a[i + o])) ridge[i] = 1;
        }
      }
    }
  }

  function boulder(x, y, rx, ry, seed) {
    const p = [];
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 - 0.3, q = 0.84 + hash(seed, i) * 0.32;
      p.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]);
    }
    poly(p, ball(x, y, rx * 1.1, ry * 1.1, 0.02, 0.9), 2.3);
    poly([p[5], p[6], p[7], [x + 1, y - 1]], 0.06, 0);
    path([p[5], [x + 1, y - 1], p[7]], 1);
    path([[x + 1, y - 1], [x + 2, y + ry * 0.7]], 1);
  }

  const floor = bake(() => {
    poly(bez([13, 128], [30, 119], [126, 119], [143, 128], 24).concat(bez([143, 128], [132, 148], [24, 148], [13, 128], 24)),
      (x, y) => (hash(x >> 1, y) > 0.88 ? 0.9 : clamp(0.14 + (y - 124) * 0.035)), 2.4);
    for (let x = 20; x < 138; x += 11) {
      const y = 134 + hash(x, 1) * 7;
      line(x, y, x + 3, y, 1, 2); dot(x + 5, y - 1, 1);
    }
    boulder(29, 125, 13, 10, 3);
    boulder(43, 131, 8, 6, 5);
    boulder(101, 128, 14, 10, 7);
    boulder(128, 127, 9, 8, 11);
    boulder(116, 136, 6, 4.5, 13);
    boulder(63, 137, 5.5, 4, 17);
  });

  function tuft(x, y, f, k, h) {
    const w = Math.sin(f * TAU / 24 + k * 1.9) * 2.2;
    for (const [dx, s] of [[-9, 0.6], [-3, 1], [4, 0.85], [10, 0.5]]) {
      stroke([[x + dx * 0.2, y], [x + dx * 0.55 + w * 0.35, y - h * s * 0.65], [x + dx + w, y - h * s]], 1, 0, 1.2);
    }
    line(x - 3, y + 1, x + 3, y + 1, 1, 2);
  }

  function scene(f) {
    put(peaks);
    // 稜線をかすめる光沢
    const pos = (f * 5) % 240 + 10;
    for (let y = 16; y < 126; y++) {
      for (let x = 14; x < 146; x++) {
        const i = y * S + x, u = Math.abs(x + y * 0.75 - pos);
        if (u > 8 || !ridge[i]) continue;
        if (u < 4 || (u < 8 && ((x + y) & 1) === 0)) g[i] = 2;
      }
    }
    put(floor);
    for (const [x, y, k, h] of [[55, 134, 0, 17], [80, 137, 1, 19], [133, 135, 2, 13], [24, 138, 3, 11]]) tuft(x, y, f, k, h);
    // 砂ぼこり
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48;
      const x = 18 + k * 26 + t * 0.95, y = 119 - Math.sin(t / 48 * Math.PI) * 6 + (k % 2) * 6;
      if (x > 137) continue;
      const r = Math.sin(t / 48 * Math.PI) * 3.4;
      if (r > 0.8) cloud([[x, y, r], [x - r * 1.2, y + 1, r * 0.6], [x + r, y + 1.5, r * 0.5]], 0.45);
    }
    twinkle(f, 2, 72, 22, 7);
    twinkle(f, 11, 63, 50, 6);
    twinkle(f, 20, 48, 76, 6);
    twinkle(f, 29, 111, 43, 7);
    twinkle(f, 38, 98, 63, 5);

  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_rocky_mountain_mono;
},
function(){
const terr_autumn_hill_mono = (() => {
  // 紅葉の丘　1-bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // 濃さ d (0 白 〜 1 黒) を網点にする
  function ink(d, x, y) { return d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗り、外側に太さ edge の黒い輪郭を付ける。fn は 0 (外) / 1 (黒) / 2 (白)
  const msk = new Uint8Array(S * S), hit = new Int32Array(S * S), val = new Uint8Array(S * S);
  function area(x0, y0, x1, y1, fn, edge) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        msk[i] = 1; hit[n] = i; val[n++] = c;
      }
    }
    if (edge > 0) {
      const r = Math.ceil(edge);
      for (let k = 0; k < n; k++) {
        const i = hit[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= edge * edge + 0.3 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[hit[k]] = val[k]; msk[hit[k]] = 0; }
  }
  function tone(t, x, y) { return ink(typeof t === "function" ? t(x, y) : t, x, y); }
  function ell(cx, cy, rx, ry, t, edge = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? tone(t, x, y) : 0;
    }, edge);
  }
  function poly(p, t, edge = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const rows = [];
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], s = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > s) !== (b[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    area(x0, y0, x1, y1, (x, y) => {
      const xs = rows[y];
      if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] - 0.2 && x <= xs[k + 1] + 0.2) return tone(t, x, y);
      return 0;
    }, edge);
  }
  // 先細りできる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, edge = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1) + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w ? tone(t, x, y) : 0;
    }, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光が当たる球面の濃さ
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z) * 1.2;
    };
  }
  // 一度だけ描いて使い回す層
  function bake(fn) {
    const prev = g, a = new Uint8Array(S * S);
    g = a; fn(); g = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { a, x0, y0, x1, y1 };
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dy;
      if (Y < 1 || Y > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.a[y * S + x], X = x + dx;
        if (c && X > 0 && X < S - 1) g[Y * S + X] = c;
      }
    }
  }
  // 行ごと(fx)・列ごと(fy)のずれで揺らす。逆向きに拾うので穴があかない
  function warp(L, fx, fy) {
    for (let y = Math.max(1, L.y0 - 9); y <= Math.min(S - 2, L.y1 + 9); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(1, L.x0 - 9); x <= Math.min(S - 2, L.x1 + 9); x++) {
        const sx = x - dx, sy = fy ? y - Math.round(fy(x)) : y;
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const c = L.a[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, r = 5) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin(Math.PI * (t + 1) / 13));
  }
  const hash = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 997 / 997;
  const front = bez([146, 112], [124, 134], [34, 134], [10, 112], 20);
  const mound = bez([10, 112], [18, 90], [50, 84], [76, 90], 16).concat(bez([76, 90], [108, 76], [140, 88], [146, 112], 16), front);

  // もみじの落ち葉（向きは 4 通り）
  const SHAPE = ["..#..", "#.#.#", "#####", ".###.", "..#.."];
  function shape(turn) {
    const cells = [];
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        if (SHAPE[j][i] !== '#') continue;
        const u = i - 2, v = j - 2;
        cells.push([[u, v], [-v, u], [-u, -v], [v, -u]][turn & 3]);
      }
    }
    return cells;
  }

  function momiji(x, y, turn, dark) {
    x = Math.round(x); y = Math.round(y);
    const cells = shape(turn);
    for (const [u, v] of cells) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + u + a, y + v + b, dark ? 2 : 1);
    for (const [u, v] of cells) dot(x + u, y + v, dark ? 1 : 2);
    dot(x, y, dark ? 2 : 1);
  }

  // 舞っている大きめの楓（赤は黒、黄は白）
  const RED = [".....k.....", "....kkk....", ".k..kkk..k.", ".kk.kwk.kk.", ".kkkkwkkkk.", "kkkwkwkwkkk", ".kkkwwwkkk.", "..kkkwkkk..", ".kkkkwkkkk.", ".kk..k..kk.", ".....k....."];
  const YELLOW = [".....k.....", "....kwk....", ".k..kwk..k.", ".kk.kwk.kk.", ".kwkkwkkwk.", "kwwwkkkwwwk", ".kwwwkwwwk.", "..kwwkwwk..", ".kwwkkkwwk.", ".kkk.k.kkk.", ".....k....."];
  function flyer(x, y, turn, dark) {
    x = Math.round(x); y = Math.round(y);
    const cells = [];
    (dark ? RED : YELLOW).forEach((row, j) => {
      for (let i = 0; i < 11; i++) {
        if (row[i] === '.') continue;
        const u = i - 5, v = j - 5;
        const [du, dv] = [[u, v], [-v, u], [-u, -v], [v, -u]][turn & 3];
        cells.push([du, dv, row[i] === 'k' ? 1 : 2]);
      }
    });
    for (const [u, v] of cells) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.abs(b) <= 2) dot(x + u + a, y + v + b, dark ? 2 : 1);
    if (dark) for (const [u, v, c] of cells) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.abs(u) + Math.abs(v) > 6) dot(x + u + a, y + v + b, 2);
    for (const [u, v, c] of cells) dot(x + u, y + v, c);
  }

  const hill = bake(() => {
    const under = bez([10, 112], [34, 134], [124, 134], [146, 112], 20).concat(bez([146, 123], [124, 148], [34, 148], [10, 123], 20));
    poly(under, (x, y) => ((x * 5 + y * 3) % 17 < 2 ? 0.4 : 0.84), 2.4);
    for (const [x, y, rx] of [[30, 130, 5], [58, 137, 6], [94, 136, 4], [126, 131, 6]]) {
      ell(x, y, rx, rx * 0.6, ball(x, y, rx, rx * 0.6, 0, 0.7), 1.4);
    }
    poly(mound, (x, y) => clamp(Math.max(0, x - 96) * 0.0065 + Math.max(0, y - 112) * 0.012), 2.4);
    path(front.map(p => [p[0], p[1] - 4]).slice(2, 19), 1);
    // 木の下の影と下草
    ell(55, 113, 25, 7, 0.32, 0);
    ell(110, 113, 20, 6, 0.24, 0);
    for (const [x, y] of [[24, 99], [36, 93], [68, 90], [84, 96], [74, 108], [130, 98], [138, 111], [84, 118], [28, 114], [122, 93]]) {
      line(x - 3, y - 3, x - 1, y, 1); line(x, y - 4, x, y, 1); line(x + 3, y - 3, x + 1, y, 1);
    }
    for (const [x, y] of [[22, 108], [33, 119], [70, 99], [78, 121], [88, 107], [132, 110], [122, 122]]) momiji(x, y, x % 4, x % 2 === 0);
    // 根元に積もった葉
    for (const [x, y, dark] of [[42, 114, true], [61, 117, true], [48, 121, false], [65, 110, true], [98, 116, false], [117, 114, false], [105, 122, true], [113, 120, false]]) momiji(x, y, (x + y) % 4, dark);
  });

  const trunks = bake(() => {
    const wood = (x, y) => ((x + Math.floor(y / 5)) % 5 === 0 ? 1 : (x * 2 + y) % 11 < 3 ? 0.35 : 0.72);
    cap(53, 112, 50, 66, 7, 3.6, wood, 2.2);
    cap(51, 84, 32, 62, 3.4, 2, wood, 1.8);
    cap(51, 80, 70, 58, 3.2, 2, wood, 1.8);
    cap(53, 112, 43, 117, 3.5, 1.5, wood, 1.6); cap(54, 112, 64, 117, 3.5, 1.5, wood, 1.6);
    cap(108, 112, 109, 74, 5.6, 3, wood, 2.2);
    cap(108, 92, 95, 76, 2.8, 1.8, wood, 1.8);
    cap(109, 90, 124, 74, 2.8, 1.8, wood, 1.8);
    cap(108, 112, 100, 116, 2.8, 1.2, wood, 1.6); cap(109, 112, 117, 116, 2.8, 1.2, wood, 1.6);
    path([[50, 108], [49, 92], [50, 82]], 2);
    path([[106, 108], [106, 94]], 2);
  });

  // 葉のかたまり。dark は赤い木、そうでなければ黄色い木
  function clump(x, y, r, dark) {
    const p = [], tips = Math.round(r * 0.75);
    for (let i = 0; i < tips * 4; i++) {
      const a = i * TAU / (tips * 4) + x, q = r * [1.14, 0.98, 0.9, 0.98][i % 4];
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.9]);
    }
    poly(p, ball(x, y, r * 1.12, r * 1.05, dark ? 0.52 : 0, dark ? 1.08 : 0.44), 2.2);
    // かたまりの中に楓の葉を散らす
    for (let gy = -r + 6; gy < r - 4; gy += 9) {
      for (let gx = -r + 6; gx < r - 4; gx += 10) {
        const u = gx + ((gy + r - 6) % 18 ? 5 : 0) + Math.round(hash(gx + x, gy + y) * 2) - 1, v = gy + Math.round(hash(gy + x, gx + y) * 2);
        if (u * u + v * v > (r - 4.5) * (r - 4.5)) continue;
        const turn = Math.floor(hash(u + x, v + y) * 3) - 1;
        LEAF.forEach((row, j) => {
          for (let i = 0; i < 7; i++) {
            if (row[i] !== '#') continue;
            const a = i - 3, b = j - 3;
            const [du, dv] = turn === 1 ? [-b, a] : turn === -1 ? [b, -a] : [a, b];
            dot(x + u + du, y + v + dv, dark ? 2 : 1);
          }
        });
        dot(x + u, y + v, dark ? 1 : 2);
      }
    }
  }
  const LEAF = ["...#...", ".#.#.#.", ".#####.", "#######", ".#####.", "..###..", "...#..."];

  const red = bake(() => {
    clump(32, 58, 17, true);
    clump(70, 54, 17, true);
    clump(52, 37, 20, true);
    clump(29, 75, 10, true);
    clump(52, 58, 18, true);
    clump(70, 71, 10, true);
  });

  const gold = bake(() => {
    clump(108, 55, 19, false);
    clump(93, 70, 12, false);
    clump(127, 69, 14, false);
    clump(111, 76, 13, false);
  });

  function scene(f) {
    const w = f * TAU / 48;
    put(hill);
    put(trunks);
    warp(gold, y => 1.8 * Math.sin(w * 2 + 1.6) * clamp((94 - y) / 46), x => 0.8 * Math.sin(w * 4 + x * 0.16));
    warp(red, y => 2 * Math.sin(w * 2) * clamp((88 - y) / 52), x => 0.8 * Math.sin(w * 4 + x * 0.14));
    // ひらひら舞う葉
    [[30, 74, 118, 0, true], [72, 66, 122, 9, true], [46, 68, 124, 27, true], [62, 60, 116, 38, true], [96, 78, 120, 16, false], [118, 78, 116, 33, false], [86, 44, 122, 43, true], [123, 60, 118, 5, false]].forEach(([x, y0, y1, lag, dark], k) => {
      const t = (f + lag) % 48, q = t / 48;
      const px = x + Math.sin(t * TAU / 24 + k) * 7 + q * 5, py = y0 + (y1 - y0) * q;
      flyer(px, py, Math.floor(t / 6) + k, dark);
    });
    twinkle(f, 5, 41, 29, 6);
    twinkle(f, 17, 112, 46, 7);
    twinkle(f, 29, 68, 48, 5);
    twinkle(f, 41, 92, 68, 5);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_autumn_hill_mono;
}
]);
