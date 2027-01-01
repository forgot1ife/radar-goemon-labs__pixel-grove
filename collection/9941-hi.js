window.pixelBatch("9941-hi",[
function(){
const deco_bunting_pastel_hi = (() => {
  // パステル三角旗　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }

  const ROPE = ramp("5a3418 85552a b07c42 d4a462 eecb8c ffe8b8");
  const WOOD = ramp("4a2410 74401a a2622a c8853c e6ab5c fbd48c fff0c4");
  const FLAGS = [
    ramp("9c3a68 c25a86 e27ea4 f6a0be ffbfd3 ffdbe6 fff2f6"),
    ramp("3a5c9c 5584c2 78aade 9cc8f0 bedef9 ddf0ff f4fbff"),
    ramp("b48428 d8a83e efca60 fbe084 ffee ab fff6cc fffced".replace(" ab", "ab")),
    ramp("2a7460 429c82 62c09e 86d8b6 acebd0 d2f7e6 f0fff8")
  ];
  const CX = [36, 67, 97, 128], HW = 13.4, LEN = 58;
  const ropeY = (x, bob) => 38 + (23 + bob) * (1 - ((x - 82) / 64) * ((x - 82) / 64));

  function motif(i, lx, ly) {
    if (i === 0) {
      // ハート柄
      for (const [mx, my, s] of [[0, 20, 6], [0, 36, 3.6]]) {
        const a = (lx - mx) / s, b = (my - ly) / s + 0.1, q = a * a + b * b - 1;
        if (q * q * q - a * a * b * b * b < 0) return 6;
      }
      return -1;
    }
    if (i === 1) {
      // 水玉
      const row = Math.floor((ly + 3) / 9), gx = ((lx + (row & 1) * 5 + 50) % 10) - 5, gy = ((ly + 3) % 9) - 4.5;
      const q = gx * gx + gy * gy;
      return q < 6.5 ? 6 : -1;
    }
    if (i === 2) {
      // しましま
      const m = (ly + 2) % 11;
      return m < 3 ? 1 : m === 5 ? 6 : -1;
    }
    // 小花
    for (const [mx, my, s] of [[0, 19, 4.4], [0, 37, 2.8]]) {
      const a = lx - mx, b = ly - my;
      if (a * a + b * b < s * s * 0.3) return 7;
      for (let p = 0; p < 5; p++) {
        const q = p * Math.PI * 0.4 - Math.PI / 2;
        if ((a - Math.cos(q) * s) ** 2 + (b - Math.sin(q) * s) ** 2 < s * s * 0.36) return 6;
      }
    }
    return -1;
  }

  // 柄は最初に表にしておく
  const PATTERN = [0, 1, 2, 3].map(i => {
    const tbl = new Int8Array(34 * 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 34; x++) tbl[y * 34 + x] = motif(i, x - 17, y);
    return tbl;
  });
  const patternAt = (i, lx, ly) => PATTERN[i][clamp(Math.round(ly), 0, 63) * 34 + clamp(Math.round(lx) + 17, 0, 33)];
  const WHITE = hx("#ffffff"), YOLK = hx("#ffd54a");

  function flag(i, t, bob) {
    const R = FLAGS[i], cx = CX[i], ph = t * Math.PI / 12 - i * 1.35;
    const slope = (ropeY(cx + 6, bob) - ropeY(cx - 6, bob)) / 12, yc = ropeY(cx, bob) + 1;
    const H = LEN - 2.5 * (1 + Math.cos(ph)), sway = 7 * Math.sin(ph);
    part(() => {
      for (let y = Math.floor(yc - 10); y <= yc + H + 10; y++) {
        for (let x = Math.floor(cx - HW - 9); x <= cx + HW + 9; x++) {
          const j = y - yc - slope * (x - cx);
          if (j < 0 || j > H) continue;
          const k = j / H, off = sway * Math.pow(k, 1.5) + 1.6 * k * Math.sin(k * 5 - ph);
          const half = HW * (1 - k) + 0.7, d = x - cx - off;
          if (Math.abs(d) > half) continue;
          const u = d / HW, fold = Math.cos(u * 4.2 + k * 4.4 - ph);
          let v = 0.47 - u * 0.13 + fold * (0.08 + 0.15 * k);
          // 布の織り目
          if (((x - Math.round(off)) & 1) === 0 && Math.round(j) % 3 === 0) v -= 0.07;
          const edge = half - Math.abs(d);
          const m = patternAt(i, d, j);
          let c = tone(R, v, x, y, 0.4);
          if (m === 7) c = YOLK;
          else if (m >= 0) c = m === 6 && fold > -0.45 ? WHITE : R[Math.max(0, Math.min(6, m + (fold < -0.45 ? -1 : 0)))];
          else if (patternAt(i, d - 1, j - 1) >= 0 || patternAt(i, d, j - 2) >= 0) c = R[i === 2 ? 2 : 1];
          if (edge < 1.2) c = tone(R, v + (d < 0 ? 0.17 : -0.2), x, y, 0);
          else if (edge >= 2 && edge < 3.2 && j > 8 && Math.floor(j) % 4 < 2) c = R[d < 0 ? 6 : 5];
          set(x, y, c);
        }
      }
    });
  }

  function rope(bob) {
    part(() => {
      for (let x = 18; x <= 146; x++) {
        const y = Math.round(ropeY(x, bob));
        for (let w = -1; w <= 2; w++) {
          const tw = ((x + w * 2 + 600) % 6) / 6;
          set(x, y + w, ROPE[Math.max(0, Math.min(5, (w === -1 ? 3 : w === 2 ? 0 : 2) + (tw < 0.34 ? 2 : tw < 0.67 ? 1 : -1)))]);
        }
      }
    });
  }

  // 旗の上辺を包む折り返し布
  function band(i, bob) {
    const R = FLAGS[i], cx = CX[i];
    part(() => {
      for (let x = Math.ceil(cx - HW); x <= cx + HW; x++) {
        const y = Math.round(ropeY(x, bob)), u = (x - cx) / HW;
        for (let w = -3; w <= 5; w++) {
          let v = [0.6, 0.86, 0.94, 0.76, 0.64, 0.54, 0.46, 0.34, 0.18][w + 3] - u * 0.08;
          let c = tone(R, v, x, y + w, 0.35);
          if (w === 3 && ((x - cx + 40) % 5) < 3) c = R[6];
          set(x, y + w, c);
        }
      }
    });
  }

  function tassel(x, y, swing, R) {
    part(() => {
      for (let j = 0; j <= 14; j++) {
        const px = x + swing * (j / 14) * 0.5;
        dot(px, y + j, ROPE[j % 3 === 0 ? 2 : 4]); dot(px + 1, y + j, ROPE[1]);
      }
    });
    const tx = x + swing * 0.5, ty = y + 17;
    part(() => {
      for (let j = 0; j < 20; j++) {
        const w = 2 + j * 0.22, shift = swing * j / 30;
        for (let i = -Math.round(w); i <= Math.round(w); i++) {
          if (j > 15 && hash(i + 9, x) < (j - 15) / 6) continue;
          const strand = ((i + 40) % 3);
          set(Math.round(tx + shift + i), ty + 3 + j, R[Math.max(0, Math.min(6, (i < 0 ? 4 : 2) + (strand === 0 ? -1 : strand === 1 ? 1 : 0)))]);
        }
      }
    });
    part(() => {
      disc(tx, ty + 1, 4.2, 4, (px, py, u, v) => tone(R, 0.55 - 0.3 * u - 0.35 * v, px, py));
      box(tx - 3, ty + 3, 7, 2, ROPE[4]); box(tx - 3, ty + 4, 7, 1, ROPE[2]);
    });
  }

  const pegs = bake(() => {
    for (const x of [18, 146]) {
      disc(x, 37, 7, 7, (px, py, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const ring = Math.abs(Math.hypot(u, v) - 0.55) < 0.09 ? -0.18 : 0;
        return tone(WOOD, 0.2 + 0.68 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z) + ring, px, py);
      });
      box(x - 3, 33, 2, 2, WOOD[6]);
      disc(x, 37, 1.6, 1.6, WOOD[1]);
    }
  });

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    const bob = 1.6 * Math.sin(a * 2);
    rope(bob);
    for (let i = 0; i < 4; i++) flag(i, t, bob);
    for (let i = 0; i < 4; i++) band(i, bob);
    // 旗の間の結び目
    for (const x of [51.5, 82, 112.5]) {
      const y = Math.round(ropeY(x, bob));
      part(() => { disc(x, y + 0.5, 2.6, 3.4, (px, py, u, v) => ROPE[u + v < -0.4 ? 5 : u + v > 0.5 ? 1 : 3]); });
    }
    tassel(18, 43, Math.round(3 * Math.sin(a * 2 + 0.6)), FLAGS[0]);
    tassel(145, 43, Math.round(3 * Math.sin(a * 2 - 0.9)), FLAGS[3]);
    put(pegs);
    const gold = hx("#fff09a"), rim = hx("#a8741c");
    twinkle(t, 2, 40, 22, 7, hx("#ffffff"), gold, rim);
    twinkle(t, 18, 116, 136, 6, hx("#ffffff"), gold, rim);
    twinkle(t, 30, 104, 24, 5, hx("#ffffff"), hx("#bfe4ff"), hx("#3f6cb0"));
    twinkle(t, 40, 48, 134, 5, hx("#ffffff"), hx("#ffc2da"), hx("#b04a78"));
    return show();
  };
})();
return deco_bunting_pastel_hi;
},
function(){
const deco_glass_bottle_sand_hi = (() => {
  // 彩り砂のガラス瓶　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) set(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  // 丸い棒。左上からの光で丸みと照り返しを付ける
  function rod(x0, y0, x1, y1, r0, r1, r, gloss = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q > 1) continue;
        const ux = ex / w, uy = ey / w, uz = Math.sqrt(1 - q);
        let v = 0.18 + 0.66 * Math.max(0, -0.46 * ux - 0.62 * uy + 0.63 * uz);
        if (gloss) {
          const h = -0.3 * ux - 0.42 * uy + 0.86 * uz;
          if (h > 0.9) v += (h - 0.9) * 4 * gloss;
          if (q > 0.45 && 0.5 * ux + 0.8 * uy > 0.4) v += 0.2 * gloss;
        }
        set(x, y, tone(r, v, x, y, 0.35));
      }
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }

  const CX = 76;
  const GLASS = ramp("3e6c9c 5a8cbc 7cacd4 9ecbe6 bfe2f2 d8f0fa eaf9ff ffffff");
  const SANDS = [
    ramp("98305c c24a76 e26a92 f78cac ffaac2 ffc8d8 ffe8ee"),
    ramp("9a6406 c4880e e6ac1c fcc930 ffde58 ffed92 fff8d0"),
    ramp("8a86a8 a8a6c4 c6c6dc dededf eeeef6 fafaff ffffff"),
    ramp("12487c 1a649e 2684bc 36a2d4 54bee6 84d6f2 c0f0fc")
  ];
  const CORK = ramp("4e2a10 74441c 9a6230 bc8244 d6a05e eabd7c f8d8a0");
  const TWINE = ramp("4a2c12 74501e 9e7634 c49c50 e2c076 f6dea0");
  const SHELL = ramp("984058 bc5e6e de8486 f4a69e ffc4b4 ffdecc fff2e4");
  const STAR = ramp("7a2c06 a84408 d26410 f08820 ffa93a ffc864 ffe6a0");
  const PROFILE = [[38, 18], [50, 18], [54, 24], [59, 34], [65, 40], [72, 42], [132, 42], [139, 40], [144, 36], [148, 27]];
  function half(y) {
    if (y < PROFILE[0][0] || y > 148) return -1;
    for (let i = 1; i < PROFILE.length; i++) {
      const a = PROFILE[i - 1], b = PROFILE[i];
      if (y <= b[0]) return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]);
    }
    return -1;
  }
  const TOPS = [73, 91, 108, 124];
  const surf = (k, x) => TOPS[k] + 3.6 * Math.sin(x * 0.085 + k * 2.1) + 1.7 * Math.sin(x * 0.21 + k * 4.4);

  const lit = [], litAt = [];
  const bottle = bake(() => {
    for (let y = 38; y <= 148; y++) {
      const h = half(y);
      for (let x = Math.ceil(CX - h); x <= CX + h; x++) {
        const d = x - CX, u = d / h, wall = h - Math.abs(d);
        let c, hi;
        if (wall < 3.2 || y > 142) {
          let v = u < 0 ? 0.74 + (u + 1) * 0.1 : 0.55 - u * 0.25;
          if (wall < 1.1) v -= 0.22;
          else if (wall > 2.2 && y <= 142) v += 0.14;
          if (y > 142) v = 0.5 - u * 0.25 + (y === 144 || y === 145 ? 0.3 : 0) + (hash(x >> 2, 5) > 0.7 ? 0.14 : 0);
          c = tone(GLASS, v, x, y); hi = GLASS[7];
        } else {
          let layer = -1;
          for (let k = 0; k < 4; k++) if (y >= surf(k, x)) layer = k;
          if (layer < 0) {
            let v = 0.76 - u * u * 0.2 - u * 0.1 + (y < 58 ? -0.08 : 0);
            c = tone(GLASS, v, x, y, 0.35); hi = GLASS[7];
          } else {
            const R = SANDS[layer], g = hash(x, y), g2 = hash((x + 1) >> 1, (y + layer) >> 1);
            const deep = y - surf(layer, x);
            let v = 0.6 - u * 0.24 - u * u * 0.2 + (g2 - 0.5) * 0.2;
            if (g > 0.93) v += 0.32; else if (g < 0.07) v -= 0.26;
            if (deep < 1.2) v += 0.22;
            const next = layer < 3 ? surf(layer + 1, x) - y : 99;
            if (next < 3) v -= 0.18;
            if (y > 138) v -= 0.14;
            c = tone(R, v, x, y); hi = tone(R, v + 0.34, x, y);
          }
        }
        set(x, y, c);
        litAt.push(y * S + x); lit.push(hi);
      }
    }
    // 砂の上に重なる小さな粒
    for (let i = 0; i < 26; i++) {
      const x = CX - 30 + hash(i, 3) * 60, k = i % 4, y = surf(k, x) - 1 - hash(i, 9) * 2;
      dot(x, y, SANDS[k][4]);
    }
  });

  const neck = bake(() => {
    // 口のふくらみ
    for (let y = 31; y <= 39; y++) {
      const h = y === 31 || y === 39 ? 20 : 23;
      for (let x = CX - h; x <= CX + h; x++) {
        const u = (x - CX) / h;
        let v = 0.72 - u * 0.24 + (y === 33 ? 0.24 : y >= 37 ? -0.2 : 0);
        if (Math.abs(u + 0.62) < 0.08) v = 1;
        set(x, y, tone(GLASS, v, x, y));
      }
    }
  });

  const cork = bake(() => {
    for (let y = 13; y <= 31; y++) {
      const h = 18 - (31 - y) * 0.1 - (y < 15 ? 15 - y : 0);
      for (let x = Math.ceil(CX - h); x <= CX + h; x++) {
        const u = (x - CX) / h, pit = hash(x >> 1, y >> 1), fine = hash(x, y);
        let v = 0.62 - u * 0.34 - u * u * 0.18 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.3;
        if (pit > 0.87) v -= 0.28; else if (pit < 0.09) v += 0.2;
        if (fine > 0.94) v -= 0.18;
        if (y <= 17) v += 0.24;
        if (y === 18) v -= 0.14;
        set(x, y, tone(CORK, v, x, y));
      }
    }
  });

  const rope = bake(() => {
    for (let y = 42; y <= 50; y++) {
      const h = half(y) + 1.5;
      for (let x = Math.ceil(CX - h); x <= CX + h; x++) {
        const u = (x - CX) / h, row = (y - 42) % 3, tw = ((x + (y - 42) * 2) % 6 + 6) % 6;
        let v = 0.62 - u * 0.24 - u * u * 0.2 + (row === 0 ? 0.18 : row === 2 ? -0.24 : 0) + (tw < 2 ? 0.16 : tw > 4 ? -0.12 : 0);
        set(x, y, tone(TWINE, v, x, y, 0.3));
      }
    }
  });

  const knot = bake(() => {
    rod(CX + 16, 47, CX + 27, 40, 1.8, 1.8, TWINE);
    rod(CX + 27, 40, CX + 29, 47, 1.8, 1.8, TWINE);
    rod(CX + 29, 47, CX + 18, 48, 1.8, 1.8, TWINE);
    disc(CX + 17, 47, 4.5, 4, (x, y, u, v) => tone(TWINE, 0.6 - 0.3 * u - 0.34 * v, x, y));
  });

  const star = bake(() => {
    const sx = 33, sy = 133, pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5 - 0.22, r = i % 2 ? 9 : 21;
      pts.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r * 0.93]);
    }
    poly(pts, (x, y) => {
      const dx = x - sx, dy = y - sy, r = Math.hypot(dx, dy);
      return tone(STAR, 0.72 - (dx + dy) * 0.012 - r * 0.008 + (noise(x * 0.7, y * 0.7) - 0.5) * 0.22, x, y);
    });
    // 腕の中央の盛り上がりと粒
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 0.4 - 0.22;
      for (let r = 3; r < 18; r += 3) {
        const x = Math.round(sx + Math.cos(a) * r), y = Math.round(sy + Math.sin(a) * r * 0.93);
        box(x, y, 2, 2, STAR[r < 10 ? 6 : 5]);
        set(x + 1, y + 2, STAR[2]); set(x + 2, y + 1, STAR[2]);
      }
    }
    disc(sx - 1, sy - 1, 2.2, 2.2, STAR[6]);
  });

  function shell(sx, sy) {
    part(() => {
      box(sx - 7, sy - 2, 15, 5, SHELL[4]);
      box(sx - 7, sy - 2, 15, 2, SHELL[6]);
      box(sx - 7, sy + 2, 15, 1, SHELL[2]);
      for (let y = sy; y <= sy + 24; y++) {
        for (let x = sx - 20; x <= sx + 20; x++) {
          const dx = x - sx, dy = y - sy, r = Math.hypot(dx, dy), a = Math.atan2(dx, dy);
          if (Math.abs(a) > 1.02 || r < 1) continue;
          const rib = Math.abs(Math.sin(a * 7.6 + 0.001));
          if (r > 19 + rib * 2.6) continue;
          let v = 0.66 - a * 0.22 + (rib - 0.55) * 0.42 + (r > 16 ? 0.08 : 0);
          if (Math.abs((r % 6) - 5) < 0.6) v -= 0.14;
          set(x, y, tone(SHELL, v, x, y, 0.35));
        }
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    put(bottle);
    // ガラスを斜めに横切る光
    const sweep = t * 4.4 - 20;
    for (let i = 0; i < litAt.length; i++) {
      const p = litAt[i], q = (p % S) + ((p / S) | 0) * 0.55 - sweep - 30;
      if (q > 0 && q < 6) view[p] = lit[i];
      else if (q > 9 && q < 11) view[p] = lit[i];
    }
    // 反射の筋
    for (let y = 70; y <= 128; y++) { view[y * S + CX - 35] = GLASS[7]; view[y * S + CX - 34] = GLASS[7]; view[y * S + CX - 33] = GLASS[6]; }
    for (let y = 132; y <= 137; y++) { view[y * S + CX - 34] = GLASS[7]; view[y * S + CX - 33] = GLASS[7]; }
    for (let y = 64; y <= 84; y++) view[y * S + CX - 29] = GLASS[7];
    for (let y = 86; y <= 118; y++) view[y * S + CX + 35] = GLASS[6];
    for (let i = 0; i < 16; i++) { dot(CX - 30 + i * 0.6, 64 - i * 0.55, GLASS[7]); dot(CX - 30 + i * 0.6, 65 - i * 0.55, GLASS[7]); }
    put(neck);
    put(cork);
    put(rope);
    put(knot);
    const sway = 3.4 * Math.sin(a * 2);
    part(() => {
      for (let i = 0; i <= 26; i++) {
        const s = i / 26;
        const x = CX + 22 + 30 * s + sway * s * s, y = 49 + 25 * s - 5 * Math.sin(s * Math.PI) + 10 * s * (1 - s);
        dot(x, y, TWINE[i % 3 ? 4 : 2]); dot(x, y + 1, TWINE[2]);
      }
    });
    shell(Math.round(CX + 52 + sway), 74);
    put(star);
    const white = hx("#ffffff"), blue = hx("#bfeaff"), edge = hx("#2e6498"), gold = hx("#fff09a"), gedge = hx("#a8701a");
    twinkle(t, 2, 128, 112, 8, white, gold, gedge);
    twinkle(t, 16, 26, 62, 7, white, blue, edge);
    twinkle(t, 28, 122, 30, 7, white, blue, edge);
    twinkle(t, 37, 20, 106, 5, white, gold, gedge);
    twinkle(t, 10, 60, 80, 4, white, white, 0);
    twinkle(t, 33, 98, 116, 4, white, white, 0);
    return show();
  };
})();
return deco_glass_bottle_sand_hi;
},
function(){
const deco_table_candle_red_hi = (() => {
  // 赤いピラーキャンドル　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  // 丸い棒。左上からの光で丸みと照り返しを付ける
  function rod(x0, y0, x1, y1, r0, r1, r, gloss = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q > 1) continue;
        const ux = ex / w, uy = ey / w, uz = Math.sqrt(1 - q);
        let v = 0.18 + 0.66 * Math.max(0, -0.46 * ux - 0.62 * uy + 0.63 * uz);
        if (gloss) {
          const h = -0.3 * ux - 0.42 * uy + 0.86 * uz;
          if (h > 0.9) v += (h - 0.9) * 4 * gloss;
          if (q > 0.45 && 0.5 * ux + 0.8 * uy > 0.4) v += 0.2 * gloss;
        }
        set(x, y, tone(r, v, x, y, 0.35));
      }
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }

  const CX = 82, TOP = 68, BOT = 126, HW = 29;
  const WAX = ramp("36030f 56061a 7c0b1e a81324 ce1f28 e8382e f85c42 ff825a ffac7c");
  const DISH = ramp("55587e 70749c 9096ba b0b6d4 ced3e8 e4e8f5 f4f6fd ffffff");
  const GOLD = ramp("6a3c08 9c620e c88e1c e8b636 ffd960 fff0a8");
  const FIRE = ramp("c8340a ea540c ff7812 ff991a ffb828 ffd342 ffe976 fff7b4 fffdea");
  const WICK = ramp("1c0c14 3a2026 6a3a2c b0602c ffb040");

  const plate = bake(() => {
    disc(CX, 136, 66, 19, (x, y, u, v) => tone(DISH, 0.34 - u * 0.2 + (v > 0.75 ? -0.12 : 0), x, y));
    disc(CX, 130, 66, 20, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      let t = 0.8 - u * 0.12 - v * 0.08;
      if (r > 0.92) t = 0.93 - u * 0.2 - v * 0.14;
      else if (r > 0.86) return tone(GOLD, 0.62 - u * 0.36 - v * 0.1, x, y);
      else if (r > 0.73) t = v < 0 ? 0.56 + u * 0.08 : 0.92 - u * 0.1;
      else if (r > 0.68) t = v < 0 ? 0.46 : 0.9;
      else t = 0.74 + u * 0.1 + v * 0.14;
      return tone(DISH, t, x, y);
    });
    // キャンドルの落ち影と照り返し
    disc(CX + 8, 130, 36, 10, (x, y, u, v) => u * u + v * v > 0.7 && hash(x, y) > 0.5 ? DISH[3] : DISH[2]);
    for (let i = 0; i < 90; i++) {
      const x = CX - 40 + hash(i, 1) * 24, y = 132 + hash(i, 2) * 9;
      if (hash(i, 3) > 0.35) dot(x, y, hx("#ffcdbc"));
    }
    // 皿の艶
    for (let a = 2.35; a < 3.25; a += 0.02) box(CX + Math.cos(a) * 62, 130 + Math.sin(a) * 18.2, 2, 1, DISH[7]);
    for (let a = 0.55; a < 0.95; a += 0.02) dot(CX + Math.cos(a) * 62, 130 + Math.sin(a) * 18, DISH[7]);
  });

  const lit = (x, y, boost) => {
    const u = (x - CX) / HW;
    let v = 0.57 - u * 0.3 - u * u * 0.22 + boost;
    if (Math.abs(u + 0.54) < 0.1) v += 0.24;
    else if (Math.abs(u + 0.54) < 0.19) v += 0.1;
    if (u > 0.8) v += 0.1;
    const glow = 1 - (y - TOP) / 30;
    if (glow > 0) v += glow * glow * 0.26;
    v += (noise(x * 0.12, y * 0.28) - 0.5) * 0.07;
    return tone(WAX, v, x, y);
  };

  const candle = bake(() => {
    for (let x = CX - HW; x <= CX + HW; x++) {
      const u = (x - CX) / HW, curve = Math.sqrt(Math.max(0, 1 - u * u));
      for (let y = TOP; y <= BOT + curve * 9; y++) {
        const low = y - (BOT + curve * 9);
        set(x, y, lit(x, y, low > -2.5 ? -0.16 : 0));
      }
    }
    disc(CX, TOP, HW, 10, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.86) return tone(WAX, 0.86 - u * 0.14 + (v > 0.3 ? 0.06 : -0.08), x, y);
      if (r > 0.74) return tone(WAX, v < 0 ? 0.3 : 0.68, x, y);
      const near = Math.max(0, 1 - Math.hypot(u * 1.4, v * 1.2));
      return tone(WAX, 0.42 + near * 0.5 + (v < -0.4 ? -0.14 : 0), x, y);
    });
    box(CX - 17, TOP - 2, 9, 1, WAX[8]); box(CX - 14, TOP - 1, 4, 1, hx("#ffd2ac"));
  });

  // 垂れたろう
  const drips = bake(() => {
    const drip = (x, y0, len, r) => {
      rod(x, y0, x, y0 + len, r, r * 0.78, WAX, 0.5);
      disc(x, y0 + len + 1, r * 1.12, r * 1.25, (px, py, u, v) => tone(WAX, 0.62 - u * 0.24 - v * 0.2, px, py));
      box(x - Math.round(r * 0.5), y0 + 3, 1, len - 3, WAX[7]);
      dot(x - r * 0.45, y0 + len + 1, hx("#ffd2b4"));
    };
    drip(CX - 19, TOP + 5, 26, 4.2);
    drip(CX - 6, TOP + 8, 9, 3.2);
    drip(CX + 15, TOP + 7, 17, 3.6);
    drip(CX + 25, TOP + 2, 8, 2.6);
  }, hx("#8e0e1e"));

  const puddle = bake(() => {
    disc(CX - 20, 134, 12, 4.5, (x, y, u, v) => tone(WAX, 0.62 - u * 0.2 - v * 0.34, x, y));
    disc(CX - 27, 136, 6, 3, (x, y, u, v) => tone(WAX, 0.62 - u * 0.2 - v * 0.3, x, y));
    box(CX - 27, 132, 5, 1, WAX[8]);
  });

  function flame(t) {
    const a = t * Math.PI / 24;
    const lean = 3.6 * Math.sin(a * 3) + 1.5 * Math.sin(a * 5 + 1);
    const h = 44 + 3.2 * Math.sin(a * 4) + 1.6 * Math.sin(a * 7), base = 62;
    part(() => {
      for (let y = Math.floor(base - h); y <= base + 5; y++) {
        const k = (base - y) / h;
        const w = k >= 0.3 ? 13 * Math.pow(Math.max(0, 1 - (k - 0.3) / 0.7), 0.92) * (1 + (k - 0.3) * 0.35)
          : 13 * Math.sqrt(Math.max(0, 1 - Math.pow((0.3 - k) / 0.42, 2)));
        if (w <= 0) continue;
        const mid = CX + lean * k * k + Math.sin(k * 7 - a * 6) * k * 1.2;
        for (let x = Math.ceil(mid - w); x <= mid + w; x++) {
          const e = Math.abs(x - mid) / (w + 0.01);
          const heat = (1 - e * e * 0.82) * (1 - Math.max(0, k - 0.12) * 0.86);
          let c = tone(FIRE, heat * 1.04 + 0.02, x, y, 0.5);
          if (k < 0.07 && e < 0.72) c = hx(e < 0.4 ? "#9ed4ff" : "#4a7ee0");
          else if (k > 0.16 && k < 0.4 && e < 0.16) c = FIRE[8];
          set(x, y, c);
        }
      }
    }, hx("#8a2408"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    view.fill(0);
    // ひろがる光の輪
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 8) % 24) / 24, r = 19 + q * 14;
      const c = hx(q < 0.35 ? "#ffa824" : q < 0.7 ? "#ffc84a" : "#ffe294");
      for (let i = 0; i < 18; i++) {
        const an = i * Math.PI / 9 + k * 0.12;
        const x = Math.round(CX + Math.cos(an) * r * 1.45), y = Math.round(41 + Math.sin(an) * r * 0.9);
        if (q < 0.65) { box(x, y - 1, 1, 3, c); box(x - 1, y, 3, 1, c); } else box(x, y, 2, 2, c);
      }
    }
    put(plate);
    put(puddle);
    put(candle);
    put(drips);
    part(() => {
      line(CX, TOP, CX - 1, 63, WICK[1], 3);
      line(CX - 1, 63, CX + 1, 58, WICK[0], 3);
      box(CX, 57, 2, 2, WICK[4]);
      dot(CX - 1, 66, WICK[2]); dot(CX - 1, 62, WICK[2]);
    });
    flame(t);
    line(CX, TOP - 1, CX - 1, 62, WICK[1], 2);
    box(CX - 1, 62, 2, 2, WICK[3]);
    // 火の粉
    for (let i = 0; i < 3; i++) {
      const p = (t + i * 16) % 48;
      if (p < 20) {
        const x = CX + (i - 1) * 13 + Math.sin(p * 0.35 + i) * 4, y = 34 - p * 0.9;
        part(() => box(x, y, p < 12 ? 2 : 1, p < 12 ? 2 : 1, FIRE[p < 8 ? 7 : p < 14 ? 4 : 2]), hx("#9a3408"));
      }
    }
    const white = hx("#ffffff"), gold = hx("#ffe27a"), edge = hx("#a8520c");
    twinkle(t, 10, 130, 66, 7, white, gold, edge);
    twinkle(t, 34, 34, 58, 6, white, gold, edge);
    twinkle(t, 22, 31, 131, 5, white, white, 0);
    return show();
  };
})();
return deco_table_candle_red_hi;
},
function(){
const deco_ceramic_bird_hi = (() => {
  // 白い小鳥の置物　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) set(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }

  const GLAZE = ramp("6c6896 8a87b0 a8a6c8 c4c4dc dadbeb ebecf6 f7f7fd ffffff");
  const WARM = ramp("7e6478 9c8290 bca4a8 d6c2be e8d8d2");
  const COBALT = ramp("16285c 213f80 305ca4 477cc4 6a9ede 98c2f2 c8e2fc");
  const OAK = ramp("2e1508 502a10 764218 9c5e26 bc7c38 d69a50 eab870 f8d696");
  const BEAK = ramp("7a3a08 a85a0c d48414 f0a822 ffc840 ffe27a fff2bc");

  const balls = [[92, 99, 46, 35], [69, 94, 33, 32], [61, 58, 30, 29]];
  function height(x, y) {
    let acc = 0;
    for (const [cx, cy, rx, ry] of balls) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d < 1) { const h = Math.sqrt(1 - d) * Math.min(rx, ry); acc += h * h * h; }
    }
    // 尾
    const ax = 118, ay = 94, vx = 31, vy = -40;
    const s = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1);
    const r = 18 - s * 10.5, e = (x - ax - s * vx) ** 2 + (y - ay - s * vy) ** 2;
    if (e < r * r) { const h = Math.sqrt(r * r - e) * 0.9; acc += h * h * h; }
    return Math.cbrt(acc);
  }

  // 翼の形（ふくらみとして高さに足す）
  const wing = [].concat(bez([74, 88], [86, 72], [112, 76], [134, 70]), bez([134, 70], [128, 98], [104, 120], [84, 112]), bez([84, 112], [74, 106], [70, 96], [74, 88]));
  const inWing = new Uint8Array(N), mask = new Uint8Array(N);
  tgt = inWing; poly(wing, 1); tgt = mask;
  // 青い花と葉の絵付け
  (() => {
    const fx = 95, fy = 94;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      for (let s = 4; s <= 11; s++) {
        const w = 2.6 * Math.sin((s - 3) / 9 * Math.PI);
        disc(fx + Math.cos(a) * s, fy + Math.sin(a) * s, w, w, i % 2 ? 2 : 1);
      }
    }
    disc(fx, fy, 3.6, 3.6, 3); disc(fx, fy, 1.6, 1.6, 1);
    const stem = bez([105, 93], [113, 91], [119, 84], [126, 78]);
    path(stem, 1, 2);
    for (const [x, y, a] of [[111, 86, -1.9], [115, 93, 0.55], [119, 79, -2.3], [122, 86, 0.2]]) {
      for (let s = 0; s <= 8; s++) { const w = 2.5 * Math.sin((s + 0.6) / 9.4 * Math.PI); disc(x + Math.cos(a) * s, y + Math.sin(a) * s, w, w, 2); }
      line(x, y, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 1);
    }
    for (const [x, y] of [[83, 106], [79, 98], [89, 111], [127, 73], [108, 105], [113, 101]]) disc(x, y, 1.7, 1.7, 3);
  })();
  tgt = view;

  const H = new Float32Array(N);
  for (let y = 20; y < 138; y++) {
    for (let x = 24; x < 158; x++) {
      let h = height(x, y);
      const i = y * S + x;
      if (h > 0 && inWing[i]) {
        let k = 5;
        for (let r = 1; r <= 4; r++) if (!inWing[i - r] || !inWing[i + r] || !inWing[i - r * S] || !inWing[i + r * S]) { k = r; break; }
        h += Math.sin(Math.min(1, k / 5) * Math.PI / 2) * 3.4;
      }
      H[i] = h;
    }
  }

  const cell = [], base = [], glow = [];
  const bird = bake(() => {
    for (let y = 20; y < 138; y++) {
      for (let x = 24; x < 158; x++) {
        const i = y * S + x;
        if (H[i] <= 0) continue;
        const gx = clamp((H[i + 1] - H[i - 1]) / 2, -2.4, 2.4), gy = clamp((H[i + S] - H[i - S]) / 2, -2.4, 2.4);
        const len = Math.sqrt(gx * gx + gy * gy + 1), nx = -gx / len, ny = -gy / len, nz = 1 / len;
        const l = -0.46 * nx - 0.6 * ny + 0.65 * nz;
        let v = 0.24 + 0.66 * Math.max(0, l);
        const spec = -0.26 * nx - 0.36 * ny + 0.9 * nz;
        if (spec > 0.955) v += 0.18;
        // 翼の下の影
        if (!inWing[i] && (inWing[i - S * 2] || inWing[i - S * 4])) v -= 0.16;
        let r = GLAZE;
        if (ny > 0.56 && v < 0.56) { r = WARM; v = 0.3 + (ny - 0.56) * 1.6; }
        if (mask[i]) {
          r = COBALT;
          v = (mask[i] === 1 ? 0.28 : mask[i] === 2 ? 0.52 : 0.72) + (Math.max(0, l) - 0.6) * 0.5;
        }
        const c = tone(r, v, x, y, 0.42), c2 = tone(r, v + (r === GLAZE ? 0.22 : 0.2), x, y, 0.42);
        set(x, y, c);
        cell.push(i); base.push(c); glow.push(c2);
      }
    }
  });

  const deco = bake(() => {
    // 翼の縁取りと羽の段
    path(bez([74, 88], [86, 73], [112, 77], [132, 71]), GLAZE[7], 2);
    path(bez([133, 71], [128, 97], [104, 119], [85, 112]), GLAZE[2], 1);
    path(bez([85, 112], [76, 107], [71, 97], [74, 89]), GLAZE[2], 1);
    path(bez([112, 111], [120, 100], [126, 94], [130, 80]), GLAZE[3], 1);
    path(bez([102, 115], [112, 109], [118, 103], [122, 94]), GLAZE[3], 1);
    // 尾の筋
    path(bez([128, 88], [136, 80], [141, 70], [147, 56]), GLAZE[3], 1);
    path(bez([129, 87], [137, 79], [142, 70], [148, 57]), GLAZE[7], 1);
    path(bez([125, 82], [131, 74], [137, 66], [141, 56]), GLAZE[3], 1);
  }, 0);

  const beak = bake(() => {
    poly([[36, 52], [16, 62], [36, 70]], (x, y) => {
      let v = y < 61 ? 0.78 - (x - 16) * 0.008 : y < 63 ? 0.22 : 0.48 - (x - 16) * 0.006;
      if (y >= 56 && y <= 58 && x > 24 && x < 33) v = 0.96;
      return tone(BEAK, v, x, y);
    });
  });

  const face = bake(() => {
    disc(50, 52, 5.4, 6, hx("#1c1030"));
    disc(50, 54, 3.6, 3.4, hx("#3c2a58"));
    disc(50, 52.5, 3, 3.6, hx("#140a24"));
    box(47, 48, 3, 3, hx("#ffffff")); box(52, 55, 2, 2, hx("#cfc4ff"));
    path([[45, 46], [48, 44], [52, 44], [55, 46]], GLAZE[3], 1);
  }, 0);

  const blush = bake(() => {
    disc(54, 66, 8, 4.6, (x, y, u, v) => {
      const q = u * u + v * v;
      if (q < 0.35) return hx("#ffb2c2");
      return (x + y) % 2 === 0 ? hx(q < 0.7 ? "#ffbecb" : "#fcd0da") : 0;
    });
  }, 0);

  const shine = bake(() => {
    for (let a = 3.6; a < 4.55; a += 0.03) box(61 + Math.cos(a) * 23, 58 + Math.sin(a) * 22, 2, 2, GLAZE[7]);
    box(38, 52, 2, 3, GLAZE[7]);
    for (let a = 2.55; a < 3.15; a += 0.03) box(69 + Math.cos(a) * 27, 94 + Math.sin(a) * 27, 2, 2, GLAZE[7]);
    box(44, 96, 2, 3, GLAZE[7]);
    for (let a = 4.5; a < 5.05; a += 0.03) dot(90 + Math.cos(a) * 38, 101 + Math.sin(a) * 31, GLAZE[7]);
  }, 0);

  const stand = bake(() => {
    for (let x = 32; x <= 136; x++) {
      const u = (x - 84) / 52, curve = Math.sqrt(Math.max(0, 1 - u * u));
      for (let y = 134; y <= 142 + curve * 14; y++) {
        const ridge = noise(x * 0.5, y * 0.09);
        let v = 0.4 - u * 0.24 + (ridge - 0.5) * 0.5;
        if (y > 140 + curve * 14) v -= 0.14;
        set(x, y, tone(OAK, v, x, y));
      }
    }
    disc(84, 134, 52, 14, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.9) return tone(OAK, 0.34 - u * 0.14 - v * 0.1, x, y);
      const ring = (r * 6 + noise(x * 0.14, y * 0.3) * 0.9) % 1;
      let t = 0.72 - u * 0.12 + v * 0.04 + (ring < 0.24 ? -0.2 : ring > 0.75 ? 0.07 : 0);
      if (r < 0.1) t = 0.3;
      return tone(OAK, t, x, y);
    });
    // 鳥の落ち影
    disc(90, 133, 34, 7.5, (x, y, u, v) => tone(OAK, 0.34 + (u * u + v * v > 0.6 && (x + y) % 2 ? 0.16 : 0), x, y));
  });

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    put(stand);
    put(bird);
    // 釉薬の上をなめらかに走る光
    const sweep = t * 5.2 - 6;
    for (let i = 0; i < cell.length; i++) {
      const p = cell[i], x = p % S, y = (p / S) | 0, d = x * 0.86 + y * 0.52 - sweep;
      const wob = Math.abs(d);
      if (wob < 5) view[p] = glow[i];
      else if (wob < 8 && (x + y) % 2) view[p] = glow[i];
    }
    put(deco);
    put(blush);
    put(beak);
    put(face);
    put(shine);
    if (t >= 30 && t < 33) {
      part(() => disc(50, 52, 6, 6.6, GLAZE[5]), 0);
      path(bez([44, 52], [47, 57], [53, 57], [56, 52]), hx("#2a1a40"), 2);
    }
    const white = hx("#ffffff"), gold = hx("#fff3a8"), gedge = hx("#a87818"), blue = hx("#cfe6ff"), bedge = hx("#41609c");
    twinkle(t, 4, 102, 36, 8, white, gold, gedge);
    twinkle(t, 20, 24, 28, 6, white, blue, bedge);
    twinkle(t, 32, 148, 118, 7, white, gold, gedge);
    // ときどき浮かぶ小さな音符のようなさえずりマーク
    const d = (t + 20) % 48;
    if (d < 18) {
      const y = 40 - d * 0.7;
      part(() => { box(20, y, 2, 7, BEAK[4]); box(26, y - 3, 2, 7, BEAK[4]); box(20, y - 3, 8, 2, BEAK[5]); disc(19, y + 7, 2.6, 2, BEAK[3]); disc(25, y + 4, 2.6, 2, BEAK[3]); }, hx("#6a3410"));
    }
    return show();
  };
})();
return deco_ceramic_bird_hi;
},
function(){
const mat_copper_ore_hi = (() => {
  // 銅鉱石の原石　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) set(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }

  const ROCK = ramp("201e2e 312f42 454459 5c5c72 76768c 9294a8 b0b2c4 d0d2e0 eef0f8");
  const COPPER = ramp("3a0e10 641f14 903418 bc4e1e e06c28 f68e40 ffb468 ffd8a0 fff2d8");
  const HOT = ramp("6a2414 a84418 da6a24 f88e3a ffb25c ffd284 ffe8b4 fff6dc ffffff");
  const PATINA = ramp("1e5a54 358a78 58b89c 92dcc0");
  const OUTLINE = [[14, 108], [18, 78], [34, 62], [40, 38], [62, 24], [92, 20], [110, 34], [132, 40], [146, 66], [143, 88], [150, 112], [136, 134], [108, 146], [72, 148], [40, 140], [20, 128]];
  // 面の中心と向き
  const SEEDS = [[58, 40, -0.4, -0.75], [88, 34, 0.05, -0.85], [118, 52, 0.5, -0.6], [36, 72, -0.75, -0.35], [66, 66, -0.2, -0.3], [98, 60, 0.15, -0.15], [134, 78, 0.8, -0.2],
    [30, 108, -0.82, 0.05], [58, 100, -0.25, 0.1], [90, 94, 0.08, 0.2], [122, 98, 0.55, 0.15], [140, 118, 0.85, 0.35], [46, 130, -0.4, 0.62], [76, 126, -0.1, 0.5], [108, 128, 0.25, 0.62], [78, 48, -0.25, -0.55]];
  function facet(x, y) {
    const wx = x + (noise(x * 0.11, y * 0.11) - 0.5) * 11, wy = y + (noise(x * 0.11 + 9, y * 0.11) - 0.5) * 11;
    let best = 0, bd = 1e9, sd = 1e9;
    for (let i = 0; i < SEEDS.length; i++) {
      const dx = wx - SEEDS[i][0], dy = wy - SEEDS[i][1], q = dx * dx + dy * dy;
      if (q < bd) { sd = bd; bd = q; best = i; } else if (q < sd) sd = q;
    }
    return [best, Math.sqrt(sd) - Math.sqrt(bd)];
  }
  const lightOf = i => {
    const nx = SEEDS[i][2], ny = SEEDS[i][3], nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
    return Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
  };

  const rock = bake(() => {
    const ids = new Int8Array(N).fill(-1);
    poly(OUTLINE, 1);
    for (let y = 18; y < 152; y++) {
      for (let x = 12; x < 154; x++) {
        const p = y * S + x;
        if (!tgt[p]) continue;
        const [i, gap] = facet(x, y);
        ids[p] = i;
        const grain = hash(x, y), blotch = noise(x * 0.23, y * 0.23);
        let v = 0.17 + lightOf(i) * 0.54 + (blotch - 0.5) * 0.2 + (noise(x * 0.7, y * 0.7) - 0.5) * 0.12;
        if (grain > 0.955) v += 0.2; else if (grain < 0.05) v -= 0.18;
        if (gap < 1.5) {
          const j = facet(x - 2, y - 2)[0];
          v += j !== i && lightOf(j) > lightOf(i) ? -0.14 : 0.17;
        }
        tgt[p] = tone(ROCK, v, x, y, 0.4);
      }
    }
    // ひび割れ
    for (const pts of [[[40, 40], [48, 52], [45, 62], [52, 70]], [[136, 100], [124, 106], [126, 116]], [[64, 146], [68, 134], [62, 126], [66, 118]], [[112, 34], [106, 46], [111, 52]]]) {
      path(pts, ROCK[1], 1);
      path(pts.map(q => [q[0] + 1, q[1] + 1]), ROCK[6], 1);
    }
  });

  // 銅の結晶のかたまり
  const NUG = [[70, 48, 19, 14, 3], [40, 92, 16, 18, 11], [92, 82, 23, 19, 23], [124, 74, 14, 17, 31], [80, 122, 22, 13, 47], [119, 116, 16, 13, 59]];
  function nugget(cx, cy, rx, ry, seed, R) {
    const pts = [];
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9 + seed, k = i % 2 ? 0.76 + hash(seed, i) * 0.18 : 1 + hash(seed, i) * 0.22;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    const cells = [];
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4 + seed, r = i ? 0.62 : 0.05;
      cells.push([cx + Math.cos(a) * r * rx, cy + Math.sin(a) * r * ry, 0.52 - Math.cos(a) * r * 0.42 - Math.sin(a) * r * 0.52 + [0.16, -0.14, 0.2, -0.2, 0.06, -0.06][(i + seed) % 6]]);
    }
    poly(pts, (x, y) => {
      let bd = 1e9, sd = 1e9, best = 0;
      for (let i = 0; i < 6; i++) {
        const dx = x - cells[i][0], dy = y - cells[i][1], q = Math.abs(dx) + Math.abs(dy) * 1.2;
        if (q < bd) { sd = bd; bd = q; best = i; } else if (q < sd) sd = q;
      }
      let v = cells[best][2] + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 - ((x - cells[best][0]) + (y - cells[best][1])) * 0.012;
      if (sd - bd < 1.6) v += x + y < cells[best][0] + cells[best][1] ? 0.36 : -0.28;
      else if (hash(x + seed, y) > 0.965) v += 0.32;
      return tone(R, v, x, y, 0.35);
    });
  }

  const veins = bake(() => {
    for (const pts of [[[70, 48], [62, 62], [50, 70], [40, 92]], [[70, 48], [82, 58], [84, 68], [92, 82]], [[92, 82], [108, 80], [124, 74]], [[92, 82], [88, 98], [78, 106], [80, 122]], [[80, 122], [98, 122], [119, 116]], [[40, 92], [52, 110], [80, 122]], [[124, 74], [138, 62]]]) {
      path(pts, COPPER[2], 3);
      path(pts.map(q => [q[0], q[1] - 1]), COPPER[4], 1);
    }
  }, hx("#2a2038"));

  const socket = bake(() => {
    for (const [cx, cy, rx, ry] of NUG) disc(cx + 2, cy + 3, rx + 1, ry + 1, (x, y) => tone(ROCK, 0.12 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.16, x, y));
  }, 0);

  const nugs = NUG.map(([cx, cy, rx, ry, s]) => ({
    cold: bake(() => nugget(cx, cy, rx, ry, s, COPPER), hx("#2c0c14")),
    hot: bake(() => nugget(cx, cy, rx, ry, s, HOT), hx("#6a1e10"))
  }));

  const extra = bake(() => {
    // 緑青の粒
    for (const [x, y] of [[50, 102], [46, 105], [48, 108], [134, 80], [133, 85], [100, 127], [96, 130]]) disc(x, y, 2.4, 2, (px, py, u, v) => PATINA[u + v < -0.4 ? 3 : u + v > 0.6 ? 0 : 1 + ((px + py) & 1)]);
  });

  const pebbles = bake(() => {
    const stone = (pts, cu) => {
      const cx = pts.reduce((s, q) => s + q[0], 0) / pts.length, cy = pts.reduce((s, q) => s + q[1], 0) / pts.length;
      poly(pts, (x, y) => tone(ROCK, 0.52 - (x - cx) * 0.022 - (y - cy) * 0.04 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.22, x, y));
      if (cu) { poly([[cx - 3, cy - 1], [cx + 1, cy - 4], [cx + 4, cy], [cx, cy + 2]], (x, y) => tone(COPPER, 0.62 - (x - cx) * 0.08 - (y - cy) * 0.08, x, y)); }
    };
    stone([[12, 142], [18, 132], [30, 134], [34, 144], [28, 150], [15, 150]], true);
    stone([[132, 142], [140, 134], [150, 138], [153, 147], [144, 151], [134, 149]], false);
    stone([[38, 150], [42, 145], [49, 147], [48, 152], [40, 153]], false);
  });

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    view.fill(0);
    put(rock);
    put(socket);
    put(veins);
    for (let i = 0; i < 6; i++) {
      const n = nugs[i], d = (t - i * 8 + 48) % 48;
      put(n.cold);
      if (d < 10) {
        // 斜めの光が通り抜ける
        const L = n.hot, edge = NUG[i][0] - NUG[i][1] - 38 + d * 8.5;
        for (let k = 0; k < L.at.length; k++) {
          const p = L.at[k], q = (p % S) - ((p / S) | 0) - edge;
          if (d >= 3 && d < 7) view[p] = L.col[k];
          else if (q > -10 && q < 10) view[p] = L.col[k];
        }
      }
    }
    put(extra);
    put(pebbles);
    const white = hx("#ffffff"), gold = hx("#ffd890"), edge = hx("#8a3010");
    const at = [[62, 40], [34, 84], [84, 72], [120, 66], [70, 119], [114, 111]];
    for (let i = 0; i < 6; i++) twinkle(t, i * 8 + 1, at[i][0], at[i][1], 8, white, gold, edge);
    return show();
  };
})();
return mat_copper_ore_hi;
},
function(){
const mat_crystal_shard_pink_hi = (() => {
  // 桃色の水晶片　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) set(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }

  const ROSE = ramp("4c1440 6e1e54 942c68 bc4480 de6298 f284ae ffa4c4 ffc2d8 ffdce8 fff0f6 ffffff");
  const EDGE = hx("#4a123c");
  const level = new Int8Array(N).fill(-1), core = new Float32Array(N);

  function face(pts, base, grad, stria) {
    let top = 999, bot = -999;
    for (const q of pts) { top = Math.min(top, q[1]); bot = Math.max(bot, q[1]); }
    const cx = pts.reduce((s, q) => s + q[0], 0) / pts.length;
    poly(pts, (x, y) => {
      let v = base + grad * ((y - top) / (bot - top) - 0.5) + (noise(x * 0.09, y * 0.06) - 0.5) * 2.2 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.7;
      if (stria) {
        // 成長線
        const s = (y + noise(x * 0.16, y * 0.05) * 7 + (x - cx) * 0.22) % 9;
        if (s < 1 && noise(x * 0.22, y * 0.1) > 0.42) v += 1.2; else if (s < 2 && noise(x * 0.22, y * 0.1) > 0.55) v -= 0.8;
      }
      v += (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7;
      level[y * S + x] = clamp(Math.round(v), 1, 9);
      return 1;
    });
  }
  function edge(a, b, lv) {
    const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])));
    for (let i = 0; i <= n; i++) {
      const p = Math.round(a[1] + (b[1] - a[1]) * i / n) * S + Math.round(a[0] + (b[0] - a[0]) * i / n);
      if (level[p] >= 0) level[p] = lv;
    }
  }
  // 後ろの結晶から順に描き、そのたびに輪郭を刻む
  function crystal(draw) {
    const mine = new Uint32Array(N);
    tgt = mine; draw(); tgt = view;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const p = y * S + x;
        if (!mine[p] && (mine[p - 1] || mine[p + 1] || mine[p - S] || mine[p + S])) level[p] = 0;
      }
    }
  }

  crystal(() => {
    face([[120, 30], [106, 42], [118, 52]], 8, 0, false);
    face([[120, 30], [118, 52], [132, 48]], 6, 0, false);
    face([[106, 42], [118, 52], [108, 104], [94, 98]], 6, 2, true);
    face([[118, 52], [132, 48], [122, 106], [108, 104]], 3.4, 2, true);
    edge([118, 52], [108, 104], 8); edge([106, 42], [118, 52], 10); edge([118, 52], [132, 48], 9);
  });
  crystal(() => {
    face([[82, 10], [58, 36], [74, 46]], 7.6, 1, false);
    face([[82, 10], [74, 46], [100, 44]], 9, 1, false);
    face([[82, 10], [100, 44], [110, 32]], 5.4, 1, false);
    face([[58, 36], [74, 46], [72, 138], [58, 128]], 5.8, -1.6, true);
    face([[74, 46], [100, 44], [102, 138], [72, 138]], 6.6, -2.4, true);
    face([[100, 44], [110, 32], [112, 128], [102, 138]], 3.6, -1.4, true);
    edge([74, 46], [72, 138], 10); edge([100, 44], [102, 138], 8); edge([58, 36], [74, 46], 10); edge([74, 46], [100, 44], 10);
    edge([100, 44], [110, 32], 9); edge([82, 10], [74, 46], 10); edge([82, 10], [100, 44], 9); edge([59, 38], [59, 126], 8);
    // 内側の割れ目に映る光
    face([[80, 58], [93, 76], [82, 84]], 8, 1, false);
    face([[84, 96], [96, 88], [92, 116]], 5, 2, false);
    face([[62, 74], [69, 66], [68, 100]], 7, 1, false);
    edge([80, 58], [93, 76], 10); edge([84, 96], [96, 88], 9); edge([62, 74], [69, 66], 9);
    edge([78, 52], [78, 90], 9); edge([79, 52], [79, 78], 10);
  });
  crystal(() => {
    face([[24, 62], [20, 82], [34, 82]], 7.8, 0, false);
    face([[24, 62], [34, 82], [46, 72]], 9, 0, false);
    face([[20, 82], [34, 82], [56, 136], [40, 138]], 5.6, -1, true);
    face([[34, 82], [46, 72], [70, 132], [56, 136]], 3.8, -1, true);
    edge([34, 82], [56, 136], 9); edge([20, 82], [34, 82], 10); edge([34, 82], [46, 72], 9); edge([24, 62], [34, 82], 10);
  });
  crystal(() => {
    face([[142, 66], [128, 78], [138, 86]], 8.6, 0, false);
    face([[142, 66], [138, 86], [148, 90]], 6, 0, false);
    face([[128, 78], [138, 86], [120, 138], [104, 130]], 6.4, -1, true);
    face([[138, 86], [148, 90], [134, 136], [120, 138]], 3.2, -1, true);
    edge([138, 86], [120, 138], 9); edge([128, 78], [138, 86], 10); edge([138, 86], [148, 90], 8);
  });
  crystal(() => {
    face([[90, 96], [78, 108], [89, 114]], 9, 0, false);
    face([[90, 96], [89, 114], [101, 108]], 7, 0, false);
    face([[78, 108], [89, 114], [88, 142], [78, 138]], 7, -1, false);
    face([[89, 114], [101, 108], [99, 139], [88, 142]], 4.4, -1, false);
    edge([89, 114], [88, 142], 10); edge([78, 108], [89, 114], 10); edge([89, 114], [101, 108], 9);
  });

  const list = [];
  for (let p = 0; p < N; p++) {
    if (level[p] < 0) continue;
    const x = p % S, y = (p / S) | 0;
    core[p] = Math.hypot((x - 86) / 20, (y - 92) / 42);
    list.push(p);
  }

  // 母岩と小さな結晶の粒
  const STONE = ramp("251a34 3a2c4c 524266 6e5c82 8e7c9e b0a0bc d4c8dc");
  const base = bake(() => {
    poly([[16, 136], [30, 126], [48, 134], [64, 128], [82, 140], [104, 130], [122, 136], [138, 128], [150, 138], [142, 150], [116, 155], [52, 155], [24, 150]], (x, y) => {
      const n = noise(x * 0.16, y * 0.2), f = noise(x * 0.55, y * 0.55);
      let v = 0.54 - (y - 138) * 0.024 + (n - 0.5) * 0.62 + (f - 0.5) * 0.26 - (x - 82) * 0.0016;
      return tone(STONE, v, x, y);
    });
    for (let i = 0; i < 22; i++) {
      const x = 24 + i * 5.6 + hash(i, 4) * 4, y = 140 + hash(i, 8) * 11, h = 3 + hash(i, 2) * 4, w = 2 + hash(i, 6) * 1.6;
      poly([[x, y - h], [x - w, y - h * 0.4], [x - w, y + 1], [x, y + 2]], i % 3 ? ROSE[7] : STONE[6]);
      poly([[x, y - h], [x + w, y - h * 0.4], [x + w, y + 1], [x, y + 2]], i % 3 ? ROSE[3] : STONE[3]);
    }
  });

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    view.fill(0);
    const beat = 0.5 - 0.5 * Math.cos(t * Math.PI / 12), sweep = t * 6.4 - 40;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], x = p % S, y = (p / S) | 0;
      let v = level[p];
      if (v === 0) { view[p] = EDGE; continue; }
      const r = core[p] + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.22;
      if (r < 0.3 + beat * 0.75) v += 1;
      if (r < beat * 0.55) v += 1;
      const s = x + y * 0.55 - sweep;
      if (s > 0 && s < 7) v += 2; else if (s > 10 && s < 13) v += 1;
      view[p] = ROSE[v > 10 ? 10 : v];
    }
    put(base);
    const white = hx("#ffffff"), pink = hx("#ffc2d8"), rim = hx("#8a2460");
    twinkle(t, 0, 104, 20, 10, white, pink, rim);
    twinkle(t, 11, 30, 44, 8, white, pink, rim);
    twinkle(t, 22, 142, 50, 7, white, pink, rim);
    twinkle(t, 31, 76, 58, 6, white, white, 0);
    twinkle(t, 40, 40, 108, 5, white, white, 0);
    // ふわりと昇る光の粒
    for (let i = 0; i < 4; i++) {
      const q = (t + i * 12) % 48, x = [26, 130, 48, 146][i] + Math.round(3 * Math.sin(q * Math.PI / 12 + i)), y = 120 - q * 1.9 - i * 3;
      if (q < 40) part(() => { box(x, y, 2, 2, ROSE[9]); if (q > 8 && q < 30) { box(x - 1, y, 4, 2, ROSE[7]); box(x, y - 1, 2, 4, ROSE[7]); box(x, y, 2, 2, ROSE[10]); } }, ROSE[3]);
    }
    return show();
  };
})();
return mat_crystal_shard_pink_hi;
},
function(){
const mat_wood_bark_piece_hi = (() => {
  // 丸い木の切り株板　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) set(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }

  const WOOD = ramp("542c12 74421c 955a28 b47436 cc8e48 e0a85c f0c276 fcdc9a fff0c8");
  const BARK = ramp("1a0c0a 2e170e 472414 60331a 7a4522 965c2e b0763c c89250");
  const MOSS = ramp("1e3c14 325c1c 4c8228 6ca834 94cc48 c2ea74");
  const CX = 82, CY = 70, RX = 66, RY = 44, DEPTH = 36;

  const body = bake(() => {
    // 樹皮の側面
    for (let x = CX - RX - 1; x <= CX + RX + 1; x++) {
      const u = clamp((x - CX) / (RX + 1), -1, 1), c = Math.sqrt(1 - u * u), th = Math.asin(u);
      const lip = (noise(x * 0.3, 3) - 0.5) * 5;
      for (let y = CY; y <= CY + DEPTH + c * RY + lip; y++) {
        const wy = y - c * RY;
        const furrow = noise(th * 15 + noise(wy * 0.09, th * 3) * 2.4, wy * 0.075);
        const furrow2 = noise(th * 15 + noise(wy * 0.09, th * 3) * 2.4 - 0.55, wy * 0.075);
        let v = 0.5 - u * 0.24 - u * u * 0.12 + (furrow - furrow2) * 0.9 + (furrow - 0.5) * 0.34 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.14;
        if (furrow < 0.3) v -= 0.22;
        if (y - CY - c * RY > DEPTH - 5) v -= 0.14;
        set(x, y, tone(BARK, v, x, y, 0.4));
      }
    }
  });

  const ringLevel = [];
  const top = bake(() => {
    const px = CX - 7, py = CY - 4;
    for (let y = CY - RY - 2; y <= CY + RY + 2; y++) {
      for (let x = CX - RX - 2; x <= CX + RX + 2; x++) {
        const u = (x - CX) / RX, v = (y - CY) / RY;
        const a = Math.atan2(v, u), wob = (noise(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5) - 0.5) * 0.07;
        const r = Math.hypot(u, v) + (noise(x * 0.35, y * 0.35) - 0.5) * 0.016;
        if (r > 1 + wob * 0.5) continue;
        if (r > 0.9 + wob * 0.4) {
          const g = noise(x * 0.42, y * 0.42);
          set(x, y, tone(BARK, 0.52 - u * 0.2 - v * 0.24 + (g - 0.5) * 0.7, x, y));
          continue;
        }
        const du = (x - px) / RX, dv = (y - py) / RY;
        const q = Math.hypot(du, dv) * (1 - r * 0.5) + r * r * 0.5;
        const ph = (q + wob * 0.8 + (noise(x * 0.07, y * 0.09) - 0.5) * 0.07) * 10.5, f = ph - Math.floor(ph);
        let t = 0.68 - u * 0.08 - v * 0.09 + (noise(x * 0.5, y * 0.14) - 0.5) * 0.12;
        if (q < 0.4) t -= 0.13;
        if (f > 0.78) t -= 0.22; else if (f > 0.64) t -= 0.08; else if (f < 0.16) t += 0.09;
        // 放射状の髄線
        const ray = noise(Math.atan2(dv, du) * 17, 1);
        if (ray > 0.72 && q > 0.18) t += 0.09;
        if (r > 0.855 + wob * 0.4) t = 0.86 - u * 0.12 - v * 0.2;
        if (q < 0.065) t = 0.16 + q * 2;
        const c = tone(WOOD, t, x, y, 0.4);
        set(x, y, c);
        ringLevel.push([y * S + x, tone(WOOD, t + 0.13, x, y, 0.4), tone(WOOD, t + 0.25, x, y, 0.4)]);
      }
    }
  });

  const cracks = bake(() => {
    for (const pts of [[[76, 66], [66, 70], [58, 68], [46, 76], [33, 78]], [[77, 65], [88, 58], [92, 52], [103, 47]], [[76, 68], [79, 77], [76, 85], [80, 93]]]) {
      for (let i = 1; i < pts.length; i++) {
        line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], WOOD[1], i < 3 ? 2 : 1);
        line(pts[i - 1][0] + 1, pts[i - 1][1] + 2, pts[i][0] + 1, pts[i][1] + 2, WOOD[6], 1);
      }
    }
  }, 0);

  const knot = bake(() => {
    disc(116, 124, 10, 8.5, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      let t = r > 0.74 ? 0.74 - u * 0.2 - v * 0.34 : r > 0.52 ? 0.18 : r > 0.28 ? 0.62 - u * 0.14 : 0.08;
      return tone(BARK, t, x, y);
    });
  });

  const moss = bake(() => {
    const clump = (cx, cy, r) => disc(cx, cy, r, r * 0.72, (x, y, u, v) => tone(MOSS, 0.56 - u * 0.24 - v * 0.34 + (noise(x * 0.75, y * 0.75) - 0.5) * 0.66, x, y));
    clump(24, 106, 9); clump(33, 113, 10); clump(44, 117, 7); clump(27, 118, 6); clump(35, 125, 4); clump(20, 97, 5);
    for (const [x, y] of [[29, 103], [38, 111], [24, 113], [45, 115]]) { box(x, y, 2, 2, MOSS[5]); }
  });

  // 切り口から伸びる若葉
  function leaf(bx, by, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let y = by - len - 4; y <= by + len + 4; y++) {
        for (let x = bx - len - 4; x <= bx + len + 4; x++) {
          const s = ((x - bx) * ca + (y - by) * sa) / len, d = -(x - bx) * sa + (y - by) * ca;
          if (s < 0 || s > 1) continue;
          const w = wid * Math.sin(Math.PI * Math.pow(s, 0.78));
          if (Math.abs(d) > w) continue;
          const side = (d * ca + d * sa * 0.4) < 0;
          let v = (side ? 0.76 : 0.5) + s * 0.14 - Math.abs(d) / (wid * 5);
          if (Math.abs(d) < 0.7) v = 0.96;
          else if (Math.abs((s * len - Math.abs(d)) % 5) < 0.9) v -= 0.16;
          set(x, y, tone(MOSS, v, x, y, 0.35));
        }
      }
    });
  }

  const chips = bake(() => {
    for (const [x, y, w] of [[16, 146, 8], [134, 146, 9], [146, 138, 5]]) {
      poly([[x, y], [x + w * 0.6, y - 4], [x + w, y - 1], [x + w * 0.4, y + 3]], (px, py) => tone(WOOD, 0.82 - (px - x) * 0.03 - (py - y) * 0.06, px, py));
    }
  });

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    put(body);
    put(knot);
    put(top);
    // 年輪の上を斜めに滑る艶
    const sweep = t * 5.6 - 10;
    for (let i = 0; i < ringLevel.length; i++) {
      const [p, warm, bright] = ringLevel[i], x = p % S, y = (p / S) | 0;
      const d = Math.abs(x * 0.72 + y - sweep);
      if (d < 5) view[p] = bright;
      else if (d < 12 && (d < 9 || (x + y) % 2)) view[p] = warm;
    }
    put(cracks);
    put(moss);
    put(chips);
    const sway = Math.sin(a * 2);
    const tx = Math.round(121 + sway * 2.4);
    part(() => {
      const stem = bez([114, 56], [114, 46], [118 + sway, 40], [tx, 32], 20);
      path(stem, MOSS[3], 3);
      path(stem.map(q => [q[0] - 1, q[1] - 1]), MOSS[4], 1);
    });
    leaf(tx, 33, -2.62 + sway * 0.1, 22, 8);
    leaf(tx, 32, -0.64 + sway * 0.12, 24, 8.6);
    leaf(tx, 32, -1.62 + sway * 0.16, 12, 4);
    const white = hx("#ffffff"), gold = hx("#ffe9a0"), rim = hx("#9a6418");
    twinkle(t, 6, 40, 40, 8, white, gold, rim);
    twinkle(t, 21, 130, 84, 6, white, gold, rim);
    twinkle(t, 34, 26, 66, 5, white, gold, rim);
    return show();
  };
})();
return mat_wood_bark_piece_hi;
},
function(){
const mat_feather_white_hi = (() => {
  // 白い鳥の羽根　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 丸い棒。左上からの光で丸みと照り返しを付ける
  function rod(x0, y0, x1, y1, r0, r1, r, gloss = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q > 1) continue;
        const ux = ex / w, uy = ey / w, uz = Math.sqrt(1 - q);
        let v = 0.18 + 0.66 * Math.max(0, -0.46 * ux - 0.62 * uy + 0.63 * uz);
        if (gloss) {
          const h = -0.3 * ux - 0.42 * uy + 0.86 * uz;
          if (h > 0.9) v += (h - 0.9) * 4 * gloss;
          if (q > 0.45 && 0.5 * ux + 0.8 * uy > 0.4) v += 0.2 * gloss;
        }
        set(x, y, tone(r, v, x, y, 0.35));
      }
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }

  const VANE = ramp("6e6c9a 8a8ab4 a6a8cc c2c5e0 d9dcef eaedf8 f7f8fd ffffff");
  const SHAFT = ramp("6a4a30 947050 bc9872 dcbe92 f2dcb2 fff2d6");
  const spine = bez([36, 143], [56, 106], [92, 42], [135, 21], 120);
  const arc = [0];
  for (let i = 1; i < spine.length; i++) arc.push(arc[i - 1] + Math.hypot(spine[i][0] - spine[i - 1][0], spine[i][1] - spine[i - 1][1]));
  const LEN = arc[arc.length - 1];

  // 軸からの位置（長さ方向 s と左右の距離 d）
  function nearest(x, y) {
    let bi = 0, bd = 1e9;
    for (let i = 0; i < spine.length; i += 6) {
      const q = (x - spine[i][0]) ** 2 + (y - spine[i][1]) ** 2;
      if (q < bd) { bd = q; bi = i; }
    }
    const a = Math.max(0, bi - 6), b = Math.min(spine.length - 1, bi + 6);
    for (let i = a; i <= b; i++) {
      const q = (x - spine[i][0]) ** 2 + (y - spine[i][1]) ** 2;
      if (q < bd) { bd = q; bi = i; }
    }
    const j = Math.min(spine.length - 1, bi + 1), k = Math.max(0, bi - 1);
    const tx = spine[j][0] - spine[k][0], ty = spine[j][1] - spine[k][1], L = Math.hypot(tx, ty) || 1;
    const ex = x - spine[bi][0], ey = y - spine[bi][1];
    return [arc[bi] + (ex * tx + ey * ty) / L, (ex * -ty + ey * tx) / L];
  }

  const feather = bake(() => {
    for (let y = 8; y <= 154; y++) {
      for (let x = 10; x <= 156; x++) {
        const [s, d] = nearest(x, y);
        const ad = Math.abs(d), left = d < 0;
        // 羽枝は先端へ向かって斜めに流れる
        const b = s - ad * 0.95 + ad * ad * 0.006;
        const k = (b / LEN - 0.17) / 0.86;
        if (k < 0 || k > 1.02) continue;
        const prof = Math.pow(Math.sin(Math.PI * Math.min(1, 0.07 + k * 0.9)), 0.62);
        let w = (left ? 21 : 29) * prof * (1 - Math.max(0, k - 0.8) * 2.2);
        w *= 0.93 + noise(b * 0.23, left ? 2 : 9) * 0.13;
        if (ad > w || w <= 0) continue;
        let split = false;
        for (const [side, at, wid] of [[true, 0.34, 2.6], [true, 0.66, 1.5], [false, 0.24, 2], [false, 0.52, 2.8], [false, 0.73, 1.4]]) {
          if (side !== left) continue;
          const dd = Math.abs(b - at * LEN);
          if (dd < wid * clamp((ad / w - 0.34) / 0.66, 0, 1)) split = true;
        }
        if (split) continue;
        const groove = ((b + noise(b * 0.5, d * 0.1) * 1.6) % 4.6 + 4.6) % 4.6;
        let v = (left ? 0.88 : 0.66) - (ad / w) * (ad / w) * 0.16 + noise(b * 0.16, left ? 4 : 7) * 0.14 - 0.06;
        if (groove < 1.05) v -= 0.24; else if (groove < 2.1) v += 0.1;
        if (!left && ad < 7) v -= (7 - ad) * 0.03;
        if (left && ad < 4) v += 0.06;
        if (ad > w - 1.4) v += left ? 0.02 : -0.12;
        set(x, y, tone(VANE, v, x, y, 0.4));
      }
    }
  }, hx("#57527e"));

  // 根元のふわふわした綿毛
  const down = bake(() => {
    const at = s => { let i = 0; while (i < arc.length - 1 && arc[i] < s * LEN) i++; return spine[i]; };
    for (let i = 0; i < 96; i++) {
      const s = 0.12 + hash(i, 1) * 0.16, p = at(s), side = i % 2 ? 1 : -1;
      const base = Math.atan2(-0.8, 0.5) + side * (0.7 + hash(i, 2) * 1.1), len = 7 + hash(i, 3) * 15;
      const e = [p[0] + Math.cos(base) * len, p[1] + Math.sin(base) * len];
      const m = [p[0] + Math.cos(base - side * 0.5) * len * 0.6, p[1] + Math.sin(base - side * 0.5) * len * 0.6];
      const c = bez(p, m, m, e, 10);
      path(c.slice(0, 7), VANE[side < 0 ? 6 : 4 + (i & 3 ? 1 : 0)], 3);
      path(c.slice(6), VANE[side < 0 ? 7 : 5], 1);
      if (i % 3 === 0) path(c.slice(1, 8), VANE[side < 0 ? 7 : 6], 1);
      dot(e[0] + side, e[1] + 1, VANE[6]);
    }
  }, hx("#8e8ab8"));

  const shaft = bake(() => {
    for (let i = 0; i < spine.length - 1; i += 2) {
      const a = spine[i], b = spine[Math.min(spine.length - 1, i + 2)], k = i / spine.length;
      const r = k < 0.2 ? 2.7 : Math.max(0.6, 2.5 * (1 - (k - 0.2) / 0.82));
      rod(a[0], a[1], b[0], b[1], r, r, SHAFT, 0.5);
    }
    for (let i = 0; i < 84; i++) dot(spine[i][0] - 1, spine[i][1] - 1, SHAFT[5]);
    rod(36, 143, 32, 149, 2.6, 1.4, SHAFT, 0.4);
  }, hx("#5a3c34"));

  const layers = [down, feather, shaft];
  const shift = new Int32Array(S);
  function tuft(x, y, r, a) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let i = -r; i <= r; i++) {
        const px = x + ca * i, py = y + sa * i, w = (1 - Math.abs(i) / (r + 1)) * r * 0.5;
        for (let j = -Math.round(w); j <= w; j++) if ((i + j * 2 + 40) % 4 !== 0 || Math.abs(j) < 2) dot(px - sa * j, py + ca * j, VANE[j < 0 ? 7 : j > 1 ? 4 : 6]);
      }
      line(x - ca * r, y - sa * r, x + ca * (r - 2), y + sa * (r - 2), VANE[3], 1);
    }, hx("#6a6498"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    const sway = 6 * Math.sin(a), bob = Math.round(2.4 * Math.sin(a * 2));
    // そよ風でしなる：根元は固定、先ほど大きく揺れる
    for (let y = 0; y < S; y++) {
      const k = clamp((150 - y) / 132, 0, 1);
      shift[y] = Math.round(sway * k * k);
    }
    for (const L of layers) {
      for (let i = 0; i < L.rim.length; i++) { const p = L.rim[i], y = (p / S) | 0; view[p + shift[y] + bob * S] = L.rc[i]; }
      for (let i = 0; i < L.at.length; i++) { const p = L.at[i], y = (p / S) | 0; view[p + shift[y] + bob * S] = L.col[i]; }
    }
    // 風に舞う小さな綿毛
    const q = t / 48;
    tuft(28 + 9 * Math.sin(a), 52 + 10 * Math.cos(a), 8, -0.7 + 0.5 * Math.sin(a * 2));
    tuft(136 + 7 * Math.sin(a + 2), 106 + 9 * Math.sin(a + 4), 7, 0.9 + 0.6 * Math.sin(a + 1));
    tuft(108 + 6 * Math.cos(a), 138 + 6 * Math.sin(a * 2), 5, -0.3 + 0.4 * Math.cos(a * 2));
    const white = hx("#ffffff"), blue = hx("#d4e2ff"), rim = hx("#5a64a0");
    twinkle(t, 4, 60, 34, 7, white, blue, rim);
    twinkle(t, 19, 144, 62, 6, white, blue, rim);
    twinkle(t, 33, 72, 136, 5, white, blue, rim);
    // 風の線
    for (let i = 0; i < 2; i++) {
      const w = (q + i * 0.5) % 1;
      if (w < 0.6) {
        const x0 = 14 + w * 50 + i * 66, y0 = i ? 128 : 30;
        part(() => { for (let k = 0; k < 20; k++) { const yy = y0 + Math.sin(k * 0.22) * 4; if (k > 2 || w > 0.1) { dot(x0 + k, yy, VANE[6]); dot(x0 + k, yy + 1, VANE[3]); } } }, 0);
      }
    }
    return show();
  };
})();
return mat_feather_white_hi;
},
function(){
const mat_rope_twine_ball_hi = (() => {
  // 麻ひも玉　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) set(x, y, typeof c === "function" ? c(x, y, (x - cx) / rx, v) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }

  const JUTE = ramp("38220f 553616 744d20 946830 b28442 cca058 e2bc76 f0d498 fceabc");
  const CX = 72, CY = 78, R = 54;
  const norm = v => { const L = Math.hypot(v[0], v[1], v[2]); return [v[0] / L, v[1] / L, v[2] / L]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // 巻き束ごとの中心方向と糸の向き
  const WRAPS = [
    [[-0.55, -0.5, 0.65], [0.72, -0.62, 0.3]],
    [[0.6, -0.45, 0.65], [0.5, 0.86, 0.1]],
    [[0.1, 0.4, 0.9], [-0.22, 0.97, 0.06]],
    [[-0.75, 0.45, 0.45], [0.98, 0.18, -0.1]],
    [[0.75, 0.55, 0.3], [-0.62, 0.68, 0.38]],
    [[0.05, -0.95, 0.2], [0.94, 0.08, 0.33]]
  ].map(([c, a]) => {
    const axis = norm(a), e1 = norm(cross(axis, [0.3, 0.2, 0.93]));
    return { c: norm(c), axis, e1, e2: cross(axis, e1) };
  });

  function ballPose(theta) {
    const ca = Math.cos(theta), sa = Math.sin(theta);
    for (let y = CY - R; y <= CY + R; y++) {
      for (let x = CX - R; x <= CX + R; x++) {
        const u = (x - CX) / R, v = (y - CY) / R, q = u * u + v * v;
        if (q > 1) continue;
        const w = Math.sqrt(1 - q);
        const n = [u * ca + v * sa, v * ca - u * sa, w];
        let best = 0, b1 = -9, b2 = -9;
        for (let i = 0; i < WRAPS.length; i++) {
          const s = dot3(n, WRAPS[i].c);
          if (s > b1) { b2 = b1; b1 = s; best = i; } else if (s > b2) b2 = s;
        }
        const g = WRAPS[best];
        const across = dot3(n, g.axis) * R / 5.4, f = across - Math.floor(across), id = Math.floor(across);
        const along = Math.atan2(dot3(n, g.e2), dot3(n, g.e1)) * R;
        const round = Math.sin(Math.PI * f);
        const twist = ((along + f * 6 + id * 1.7) % 4.6 + 4.6) % 4.6;
        let t = 0.06 + 0.62 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * w) + (round - 0.55) * 0.36;
        if (twist < 1.2 && round > 0.35) t -= 0.12;
        else if (twist < 2.4 && round > 0.75) t += 0.1;
        if (f < 0.15) t -= 0.16;
        // 束の重なり目に落ちる影
        if (b1 - b2 < 0.045) t -= 0.18;
        else if (b1 - b2 < 0.09) t += 0.08;
        t += (hash((along * 0.5) | 0, id + best * 97) - 0.5) * 0.14;
        set(x, y, tone(JUTE, t + 0.08, x, y, 0.35));
      }
    }
    // けば立ち
    for (let i = 0; i < 38; i++) {
      const a = hash(i, 5) * Math.PI * 2 + theta, r = R - 1 + hash(i, 6) * 1.5, len = 1.5 + hash(i, 7) * 2.5, tilt = a + (hash(i, 8) - 0.5) * 2;
      const x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r;
      line(x, y, x + Math.cos(tilt) * len, y + Math.sin(tilt) * len, JUTE[Math.sin(a) < 0 ? 5 : 3], 1);
    }
  }

  const POSES = [];
  for (let k = -4; k <= 4; k++) POSES.push(bake(() => ballPose(k * 0.026)));

  const ground = bake(() => {
    disc(78, 136, 56, 9, (x, y, u, v) => {
      const q = u * u + v * v;
      if (q > 0.62) return (x + y) % 2 ? hx("#c4b9c8") : 0;
      return hx(q > 0.25 ? "#b6aabc" : "#a294aa");
    });
  }, 0);

  // より目のある太い糸を曲線に沿って描く
  function strand(pts, r) {
    const seen = new Set();
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], L = Math.hypot(dx, dy);
      const nx = -dy / L, ny = dx / L;
      for (let s = 0; s < L; s += 0.6) {
        for (let w = -r; w <= r; w += 0.6) {
          const x = Math.round(pts[i - 1][0] + dx * s / L + nx * w), y = Math.round(pts[i - 1][1] + dy * s / L + ny * w), p = y * S + x;
          if (seen.has(p)) continue;
          seen.add(p);
          const q = w / r, tw = ((len + s + w * 1.5) % 6 + 6) % 6;
          let t = 0.64 - q * 0.24 - q * q * 0.18 + (tw < 1.5 ? -0.24 : tw < 3 ? 0.14 : 0);
          set(x, y, tone(JUTE, t, x, y, 0.3));
        }
      }
      len += L;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48, a = t * Math.PI / 24;
    view.fill(0);
    const roll = Math.sin(a), k = Math.round(roll * 4), dx = Math.round(roll * 5);
    put(ground);
    put(POSES[k + 4], dx, 0);
    const wig = Math.sin(a * 2 - 0.8);
    const tail = bez([102 + dx, 113], [84 + dx, 141 + wig * 2], [128, 146 - wig * 5], [144 + wig * 1.5, 130 - wig * 4], 28);
    part(() => strand(tail, 4.2));
    // ほつれた先端
    const end = tail[tail.length - 1];
    part(() => {
      for (let i = -2; i <= 2; i++) {
        const ang = -0.9 + i * 0.36 + Math.sin(a * 4 + i) * 0.14, len = 9 - Math.abs(i);
        line(end[0], end[1], end[0] + Math.cos(ang) * len, end[1] + Math.sin(ang) * len, JUTE[5 + (i & 1)], 1);
      }
      box(end[0] - 3, end[1] - 2, 6, 5, JUTE[4]);
      box(end[0] - 3, end[1] - 2, 6, 2, JUTE[6]);
    });
    const white = hx("#ffffff"), gold = hx("#ffe9a8"), rim = hx("#94601c");
    twinkle(t, 6, 44, 42, 8, white, gold, rim);
    twinkle(t, 22, 140, 50, 7, white, gold, rim);
    twinkle(t, 36, 22, 112, 6, white, gold, rim);
    // 舞う繊維くず
    for (let i = 0; i < 3; i++) {
      const q = (t + i * 16) % 48, x = [140, 20, 132][i] + Math.round(4 * Math.sin(q * Math.PI / 24 + i)), y = [94, 62, 30][i] - Math.round(q * 0.3);
      part(() => { line(x - 3, y + 2, x + 3, y - 2, JUTE[5], 2); dot(x + 4, y - 2, JUTE[7]); });
    }
    return show();
  };
})();
return mat_rope_twine_ball_hi;
},
function(){
const mat_button_assort_hi = (() => {
  // カラフルなボタン　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const view = new Uint32Array(N);
  let tgt = view, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(h => hx("#" + h));
  // 端の3画素には描かない
  function set(x, y, c) {
    if (!c || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tgt[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { set(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function show() { out.set(view); ctx.putImageData(img, 0, 0); return canvas; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 隣の色を深く沈めた輪郭色
  function ink(c) {
    const r = (c & 255) * 0.26 + 18, g = (c >>> 8 & 255) * 0.19 + 9, b = (c >>> 16 & 255) * 0.24 + 28;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗い順の色帯から明るさ v(0〜1) の色を選ぶ
  function tone(r, v, x, y, d = 0.5) {
    const i = Math.round(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) set(Math.round(x), Math.round(y), c);
      else box(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  // 丸い棒。左上からの光で丸みと照り返しを付ける
  function rod(x0, y0, x1, y1, r0, r1, r, gloss = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q > 1) continue;
        const ux = ex / w, uy = ey / w, uz = Math.sqrt(1 - q);
        let v = 0.18 + 0.66 * Math.max(0, -0.46 * ux - 0.62 * uy + 0.63 * uz);
        if (gloss) {
          const h = -0.3 * ux - 0.42 * uy + 0.86 * uz;
          if (h > 0.9) v += (h - 0.9) * 4 * gloss;
          if (q > 0.45 && 0.5 * ux + 0.8 * uy > 0.4) v += 0.2 * gloss;
        }
        set(x, y, tone(r, v, x, y, 0.35));
      }
    }
  }
  // 静止部品を一度だけ描いて輪郭ごと保存する
  function bake(draw, edge) {
    const prev = tgt, buf = new Uint32Array(N);
    tgt = buf; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    const at = [], col = [], rim = [], rc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); continue; }
        if (edge === 0) continue;
        const n = buf[i + S] || buf[i - S] || buf[i + 1] || buf[i - 1];
        if (n) { rim.push(i); rc.push(edge || ink(n)); }
      }
    }
    return { at, col, rim, rc };
  }
  function put(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let i = 0; i < L.rim.length; i++) tgt[L.rim[i] + o] = L.rc[i];
    for (let i = 0; i < L.at.length; i++) tgt[L.at[i] + o] = L.col[i];
  }
  // 動く部品を別の層に描き、輪郭を付けて重ねる
  const pad = new Uint32Array(N);
  function part(draw, edge) {
    const prev = tgt;
    tgt = pad; bx0 = by0 = S; bx1 = by1 = 0;
    draw(); tgt = prev;
    if (edge !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (pad[i]) continue;
          const n = pad[i + S] || pad[i - S] || pad[i + 1] || pad[i - 1];
          if (n) tgt[i] = edge || ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (pad[i]) { tgt[i] = pad[i]; pad[i] = 0; }
      }
    }
  }
  function spark(x, y, r, core, glow, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.5 ? glow : core;
        set(x + k, y, c); set(x, y + k, c);
      }
      if (r > 2) box(x - 1, y - 1, 3, 3, core);
      if (r > 5) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) set(x + a, y + b, glow);
    }, edge);
  }
  function twinkle(t, at, x, y, R, core, glow, edge) {
    const d = (t - at + 48) % 48;
    if (d < 12) spark(x, y, R * Math.sin(Math.PI * (d + 1) / 13), core, glow, edge);
  }

  const HUES = [
    ramp("4a0a1c 72101f a01a24 cc2a2a ea4638 fc6a56 ff9882 ffcabc fff2ee"),
    ramp("0e1a50 142a7a 1c42a6 2862d0 3c84ea 5ea6fa 90c6ff c4e2ff f0f9ff"),
    ramp("5c3406 865006 b27406 da9c10 f4c026 ffda48 ffec84 fff7c0 fffff0"),
    ramp("06341c 0a5028 107236 1c9644 34b654 56d270 8ae894 c6f8c8 f2fff0")
  ];
  const THREAD = ramp("8a6a48 bc9c70 e4c896 fae8bc fffaea");
  const R = 35;
  const AT = [[54, 50], [108, 59], [50, 103], [103, 109]];
  const HOLES = [[-9, -9], [9, -9], [-9, 9], [9, 9]];

  function make(k) {
    const H = HUES[k], px = [], py = [], lv = [], ang = [];
    const edge = [];
    for (let y = -R - 1; y <= R + 1; y++) {
      for (let x = -R - 1; x <= R + 1; x++) {
        const r = Math.hypot(x, y) / R;
        if (r > 1) { if (Math.hypot(x, y) <= R + 1.2) edge.push([x, y]); continue; }
        const ux = x / (r * R || 1), uy = y / (r * R || 1);
        let nx, ny, lift = 0;
        if (r > 0.72) { const q = (r - 0.86) / 0.14; nx = ux * q * 0.9; ny = uy * q * 0.9; lift = 0.05; }
        else if (r > 0.62) { nx = -ux * 0.62; ny = -uy * 0.62; lift = -0.03; }
        else { nx = -ux * r * 0.36; ny = -uy * r * 0.36; }
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let l = -0.46 * nx - 0.6 * ny + 0.65 * nz;
        let v = 0.08 + 0.68 * Math.max(0, l) + lift;
        const spec = -0.27 * nx - 0.36 * ny + 0.89 * nz;
        if (r > 0.72 && spec > 0.95) v += 0.24;
        // 反対側の照り返し
        if (r > 0.9 && ux * 0.5 + uy * 0.8 > 0.5) v += 0.16;
        if (r <= 0.62) v += -(x + y) * 0.0022 + (noise((x + k * 90) * 0.12, y * 0.12) - 0.5) * 0.06;
        for (const [hxo, hyo] of HOLES) {
          const d = Math.hypot(x - hxo, y - hyo);
          if (d < 5) { v = d < 3.8 ? (x - hxo + y - hyo > 2 ? 0.16 : 0) : (x - hxo + y - hyo > 0 ? 0.88 : 0.14); }
          else if (d < 6.4) v += x - hxo + y - hyo > 0 ? -0.08 : 0.1;
        }
        px.push(x); py.push(y);
        lv.push(clamp(Math.round(v * 8 + (B4[((y & 3) * 4 + (x & 3) + 64) % 16] / 16 - 0.47) * 0.45), 0, 8));
        ang.push(r > 0.74 ? Math.atan2(y, x) : 99);
      }
    }
    // 糸の縫い目
    const thread = bake(() => {
      const [cx, cy] = AT[k];
      const pairs = k % 2 ? [[0, 3], [1, 2]] : [[1, 2], [0, 3]];
      for (const [a, b] of pairs) {
        const ax = cx + HOLES[a][0], ay = cy + HOLES[a][1], bx = cx + HOLES[b][0], by = cy + HOLES[b][1];
        rod(ax, ay, bx, by, 2.6, 2.6, THREAD, 0.5);
        for (let s = 0.14; s < 0.9; s += 0.16) {
          const x = ax + (bx - ax) * s, y = ay + (by - ay) * s;
          line(x - 1, y - 1, x + 1, y + 1, THREAD[1], 1);
        }
      }
    });
    return { px, py, lv, ang, edge, thread, H };
  }
  const BTN = [0, 1, 2, 3].map(make);

  function draw(k, dy, spin) {
    const b = BTN[k], [cx, cy0] = AT[k], cy = cy0 + dy;
    // 下の部品へ落とす影
    for (let i = 0; i < b.px.length; i += 1) {
      const p = (cy + b.py[i] + 5) * S + cx + b.px[i] + 4, c = view[p];
      if (c && b.ang[i] !== 99) view[p] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    const line0 = ink(b.H[2]);
    for (const [x, y] of b.edge) view[(cy + y) * S + cx + x] = line0;
    for (let i = 0; i < b.px.length; i++) {
      let v = b.lv[i];
      const a = b.ang[i];
      if (a !== 99) {
        const d = Math.abs(((a - spin) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
        if (d < 0.22) v += 3; else if (d < 0.48) v += 1;
      }
      view[(cy + b.py[i]) * S + cx + b.px[i]] = b.H[v > 8 ? 8 : v];
    }
    put(b.thread, 0, dy);
    // 艶
    const W = b.H[8], P = b.H[7];
    for (let q = 3.5; q < 4.5; q += 0.03) box(cx + Math.cos(q) * R * 0.86, cy + Math.sin(q) * R * 0.86, 2, 2, q > 3.8 && q < 4.25 ? W : P);
    box(cx + Math.cos(4.75) * R * 0.86, cy + Math.sin(4.75) * R * 0.86, 2, 2, W);
    for (let q = 0.55; q < 1.05; q += 0.04) dot(cx + Math.cos(q) * R * 0.52, cy + Math.sin(q) * R * 0.52, P);
    box(cx - 3, cy - 18, 5, 2, P); box(cx - 2, cy - 18, 2, 2, W);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    view.fill(0);
    for (let k = 0; k < 4; k++) {
      const d = (t - k * 12 + 48) % 48;
      const hop = d < 12 ? -Math.round(5 * Math.sin(Math.PI * d / 12)) : 0;
      draw(k, hop, -2.35 + t * Math.PI / 12 + k * 1.6);
    }
    const white = hx("#ffffff"), gold = hx("#fff09a"), rim = hx("#8a5a14");
    for (let k = 0; k < 4; k++) {
      const at = [[30, 30], [136, 40], [22, 126], [134, 134]][k];
      twinkle(t, k * 12 + 3, at[0], at[1], 8, white, gold, rim);
    }
    twinkle(t, 30, 86, 20, 5, white, hx("#c4e2ff"), hx("#3a60a8"));
    twinkle(t, 8, 142, 88, 4, white, hx("#c6f8c8"), hx("#2a7a44"));
    return show();
  };
})();
return mat_button_assort_hi;
}
]);
