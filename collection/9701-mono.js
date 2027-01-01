window.pixelBatch("9701-mono",[
function(){
const food_hamburg_plate_mono = (() => {
  // デミグラスハンバーグ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const px = (x, y, c) => { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c; };
  // 明るさ0〜1を網点の白黒へ
  const ink = (t, x, y) => (t >= 0.97 ? 2 : t <= 0.03 ? 1 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const mask = new Uint8Array(N);
  // hit は内側なら受ける光(0〜1)、外側なら -1。line は黒い輪郭の太さ
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const cells = [], lights = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const l = hit(x, y);
        if (l < 0) continue;
        mask[y * S + x] = 1; cells.push(y * S + x); lights.push(l);
      }
    }
    if (line) {
      for (const i of cells) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) {
          for (let a = -line; a <= line; a++) {
            if (a * a + b * b <= line * line + 1 && !mask[(y + b) * S + x + a]) px(x + a, y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k], x = i % S, y = (i / S) | 0;
      let t = tone;
      if (typeof t === "function") t = t(x, y, lights[k]);
      else if (typeof t !== "number") t = t[0] + (t[1] - t[0]) * lights[k];
      if (t !== null) g[i] = ink(t, x, y);
      mask[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return -1;
      return clamp((-0.5 * (u * c - v * s) - 0.6 * (u * s + v * c) + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, tone, line);
  }
  function poly(p, tone, line = 2) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1;
    }, tone, line);
  }
  // 点列をなめらかにつないだ閉じた形
  function blob(p, tone, line = 2) {
    const q = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let k = 0; k < 6; k++) {
        const t = k / 6;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    poly(q, tone, line);
  }
  // 器の胴。prof(t)は高さ割合tでの半幅、bulgeは底の丸み
  function body(cx, y0, y1, prof, bulge, tone, line = 2) {
    let R = 0;
    for (let t = 0; t <= 1.001; t += 0.05) R = Math.max(R, prof(Math.min(1, t)));
    shape(cx - R - 1, y0, cx + R + 1, y1 + bulge + 1, (x, y) => {
      if (y < y0) return -1;
      const w = prof(clamp((y - y0) / (y1 - y0))) + 0.3, u = (x - cx) / w;
      if (Math.abs(u) > 1 || y > y1 + bulge * Math.sqrt(1 - u * u) + 0.3) return -1;
      return clamp(Math.cos((u + 0.42) * 1.15));
    }, tone, line);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.ceil(cy - r - 0.3); y <= cy + r + 0.3; y++) {
      for (let x = Math.ceil(cx - r - 0.3); x <= cx + r + 0.3; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.35) px(x, y, c);
      }
    }
  }
  // 太さwの折れ線（c: 1=黒 2=白）
  function stroke(p, w, c) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (w <= 1) px(Math.round(x), Math.round(y), c);
        else if (w === 2) {
          const X = Math.round(x - 0.5), Y = Math.round(y - 0.5);
          px(X, Y, c); px(X + 1, Y, c); px(X, Y + 1, c); px(X + 1, Y + 1, c);
        } else disc(Math.round(x), Math.round(y), (w - 1) / 2, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    stroke(p, w, c);
  }
  // 一度だけ描いて使い回す部品
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const cells = [];
    for (let i = 0; i < N; i++) if (g[i]) cells.push(i);
    const L = { i: Int32Array.from(cells), c: Uint8Array.from(cells, i => g[i]) };
    g = prev;
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 暗い下地の上では白い縁を足して部品を浮かせる
  function lift(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (const i of L.i) {
      for (const j of [i + o - 1, i + o + 1, i + o - S, i + o + S]) if (g[j] === 1) g[j] = 2;
    }
    blit(L, dx, dy);
  }
  // 指定した面の黒い部分に照りの帯を流す
  function gloss(L, pos, w) {
    for (const i of L.i) {
      const x = i % S, y = (i / S) | 0, d = x + y * 0.7 - pos;
      if (d >= 0 && d < w && g[i] === 1 && ((d > 1.5 && d < w - 1.5) || (x + y) % 2 === 0)) g[i] = 2;
    }
  }
  function spark(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 1, y, 1); px(x + r + 1, y, 1); px(x, y - r - 1, 1); px(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) { px(x - 1, y - 1, 2); px(x + 1, y - 1, 2); px(x - 1, y + 1, 2); px(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }
  // 下から上へ流れる湯気（黒ふちの白い筋）。48コマで一巡
  function steam(x, y, h, f, ph) {
    const list = [];
    for (let k = 0; k <= h; k += 0.5) {
      const m = (((k - f / 2 + ph * 7) % 24) + 24) % 24;
      if (m >= 17) continue;
      const end = Math.min(m, 17 - m, h - k);
      list.push([Math.round(x + Math.sin(k * 0.24 - f * Math.PI / 12 + ph) * 3.4), Math.round(y - k), end > 5 ? 1.5 : end > 2 ? 1 : 0.3]);
    }
    for (const [X, Y, r] of list) disc(X, Y, r + 1.3, 1);
    for (const [X, Y, r] of list) disc(X, Y, r, 2);
  }

  const base = layer(() => {
    // 木の受け台
    ell(78, 125, 68, 22, [0.05, 0.4]);
    ell(78, 120, 68, 22, (x, y, l) => ((y + Math.round(Math.sin(x / 13) * 2.4)) % 6 === 0 ? 0.08 : 0.42 + l * 0.55), 2);
    // 黒い鉄板
    ell(78, 117, 61, 22, [0, 0.25]);
    ell(78, 112, 61, 22, [0.08, 0.6]);
    ell(78, 112, 54, 18, (x, y, l) => l * 0.16, 1);
    arc(78, 112, 58, 20, 2.3, 4.0, 2, 2);
    arc(78, 112, 58, 20, 0.45, 1.15, 1, 2);
  });
  const patty = layer(() => {
    // ソースだまり
    blob([[18, 111], [34, 103], [66, 104], [100, 111], [94, 124], [70, 130], [38, 127]], (x, y, l) => l * 0.14, 1);
    stroke([[26, 117], [35, 123], [48, 125]], 2, 2);
    stroke([[86, 120], [93, 115]], 2, 2);
    // ふっくらした肉
    body(58, 100, 110, t => 39 - t * t * 5, 14, (x, y, l) => 0.2 + l * 0.62 + (noise(x >> 1, y >> 1) - 0.5) * 0.4);
    ell(58, 100, 39, 19, (x, y, l) => 0.46 + l * 0.55 + (noise(x >> 1, y >> 1) - 0.5) * 0.4, 1);
    // ひき肉の焼き目
    for (let i = 0; i < 22; i++) {
      const x = 24 + Math.floor(noise(i, 3) * 66), y = 105 + Math.floor(noise(i, 7) * 14);
      stroke([[x, y], [x + 2, y - 1], [x + 4, y]], 1, i % 3 ? 2 : 1);
    }
    // 艶やかなデミグラスソース
    blob([[31, 91], [44, 85], [60, 88], [78, 85], [87, 92], [83, 98], [77, 98], [76, 109], [71, 109], [69, 100], [57, 101], [48, 100], [45, 110], [39, 109], [38, 99], [30, 97]], (x, y, l) => l * 0.1, 2);
    stroke([[34, 94], [38, 91], [43, 89]], 3, 2);
    stroke([[41, 102], [41, 106]], 2, 2);
    stroke([[73, 102], [73, 106]], 1, 2);
    stroke([[60, 99], [72, 97], [80, 92]], 2, 2);
  });
  const egg = layer(() => {
    blob([[34, 85], [39, 76], [49, 74], [55, 67], [67, 70], [79, 72], [86, 81], [82, 90], [71, 91], [64, 97], [55, 92], [43, 94]], (x, y, l) => (y > 88 ? 0.75 : 0.92 + l * 0.2));
    stroke([[43, 90], [48, 91], [55, 89], [61, 93]], 1, 1);
    stroke([[74, 87], [80, 84], [82, 80]], 1, 1);
    ell(61, 78, 13, 10, (x, y, l) => 0.12 + l * 0.9, 2);
    ell(56, 74, 3.6, 2.4, 1, 0, -0.5);
    px(65, 71, 2); px(66, 72, 2);
  });
  const veg = layer(() => {
    // ブロッコリー
    poly([[105, 88], [119, 88], [115, 105], [108, 105]], [0.75, 1.15], 2);
    stroke([[111, 93], [111, 102]], 1, 1);
    stroke([[115, 93], [113, 99]], 1, 1);
    for (const [x, y, r] of [[103, 86, 8], [123, 87, 8], [105, 74, 8], [121, 75, 8], [113, 69, 8], [113, 82, 9]]) {
      ell(x, y, r, r - 0.5, (X, Y, l) => 0.12 + l * 0.72, 2);
      for (let i = 0; i < 7; i++) {
        const bx = x - 5 + Math.floor(noise(i, x) * 10), by = y - 5 + Math.floor(noise(y, i) * 9);
        px(bx, by, 2); px(bx + 1, by, 2); px(bx, by + 1, 1); px(bx + 1, by + 1, 1);
      }
    }
  });
  const carrot = layer(() => {
    // にんじんグラッセ
    for (const [x, y] of [[104, 111], [121, 104]]) {
      body(x, y, y + 6, () => 11, 6, (X, Y, l) => (X % 3 === 0 ? 0.1 : 0.25 + l * 0.4));
      ell(x, y, 11, 7, (X, Y, l) => 0.55 + l * 0.5, 1);
      arc(x, y, 5, 3, 0, Math.PI * 2, 1, 1);
      stroke([[x - 3, y], [x + 3, y]], 1, 1);
      stroke([[x, y - 2], [x, y + 2]], 1, 1);
      stroke([[x - 8, y - 2], [x - 5, y - 4], [x - 1, y - 5]], 1, 2);
    }
  });
  const shine = layer(() => {
    blob([[31, 96], [44, 87], [66, 88], [86, 95], [62, 107], [36, 103]], 0.5, 0);
    ell(56, 123, 30, 4, 0.5, 0);
  });

  function draw(f) {
    blit(base);
    lift(patty);
    blit(egg);
    lift(veg);
    lift(carrot);
    gloss(shine, (f * 4) % 192 + 40, 7);
    // 鉄板で跳ねる油
    [[24, 114], [92, 130], [136, 117], [40, 130]].forEach(([x, y], i) => {
      const t = (f + i * 5) % 16;
      if (t < 6) {
        const h = [2, 5, 7, 7, 5, 2][t], d = i % 2 ? t >> 1 : -(t >> 1);
        disc(x + d, y - h, 2, 1);
        px(x + d, y - h, 2); px(x + d + 1, y - h, 2);
      }
    });
    steam(32, 70, 48, f, 0);
    steam(64, 58, 44, f, 2);
    steam(94, 62, 46, f, 4);
    twinkle(f, 8, 56, 71, 7);
    twinkle(f, 32, 76, 98, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    draw(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_hamburg_plate_mono;
},
function(){
const food_yakitori_set_mono = (() => {
  // たれ焼き鳥三本　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const px = (x, y, c) => { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c; };
  // 明るさ0〜1を網点の白黒へ
  const ink = (t, x, y) => (t >= 0.97 ? 2 : t <= 0.03 ? 1 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const mask = new Uint8Array(N);
  // hit は内側なら受ける光(0〜1)、外側なら -1。line は黒い輪郭の太さ
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const cells = [], lights = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const l = hit(x, y);
        if (l < 0) continue;
        mask[y * S + x] = 1; cells.push(y * S + x); lights.push(l);
      }
    }
    if (line) {
      for (const i of cells) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) {
          for (let a = -line; a <= line; a++) {
            if (a * a + b * b <= line * line + 1 && !mask[(y + b) * S + x + a]) px(x + a, y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k], x = i % S, y = (i / S) | 0;
      let t = tone;
      if (typeof t === "function") t = t(x, y, lights[k]);
      else if (typeof t !== "number") t = t[0] + (t[1] - t[0]) * lights[k];
      if (t !== null) g[i] = ink(t, x, y);
      mask[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return -1;
      return clamp((-0.5 * (u * c - v * s) - 0.6 * (u * s + v * c) + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, tone, line);
  }
  function poly(p, tone, line = 2) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1;
    }, tone, line);
  }
  // 点列をなめらかにつないだ閉じた形
  function blob(p, tone, line = 2) {
    const q = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let k = 0; k < 6; k++) {
        const t = k / 6;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    poly(q, tone, line);
  }
  // 両端が丸い棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
      if (ex * ex + ey * ey > w * w) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / w + 1) / 2);
    }, tone, line);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.ceil(cy - r - 0.3); y <= cy + r + 0.3; y++) {
      for (let x = Math.ceil(cx - r - 0.3); x <= cx + r + 0.3; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.35) px(x, y, c);
      }
    }
  }
  // 太さwの折れ線（c: 1=黒 2=白）
  function stroke(p, w, c) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (w <= 1) px(Math.round(x), Math.round(y), c);
        else if (w === 2) {
          const X = Math.round(x - 0.5), Y = Math.round(y - 0.5);
          px(X, Y, c); px(X + 1, Y, c); px(X, Y + 1, c); px(X + 1, Y + 1, c);
        } else disc(Math.round(x), Math.round(y), (w - 1) / 2, c);
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const cells = [];
    for (let i = 0; i < N; i++) if (g[i]) cells.push(i);
    const L = { i: Int32Array.from(cells), c: Uint8Array.from(cells, i => g[i]) };
    g = prev;
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 指定した面の黒い部分に照りの帯を流す
  function gloss(L, pos, w) {
    for (const i of L.i) {
      const x = i % S, y = (i / S) | 0, d = x + y * 0.7 - pos;
      if (d >= 0 && d < w && g[i] === 1 && ((d > 1.5 && d < w - 1.5) || (x + y) % 2 === 0)) g[i] = 2;
    }
  }
  function spark(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 1, y, 1); px(x + r + 1, y, 1); px(x, y - r - 1, 1); px(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) { px(x - 1, y - 1, 2); px(x + 1, y - 1, 2); px(x - 1, y + 1, 2); px(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }
  // 下から上へ流れる湯気（黒ふちの白い筋）。48コマで一巡
  function steam(x, y, h, f, ph) {
    const list = [];
    for (let k = 0; k <= h; k += 0.5) {
      const m = (((k - f / 2 + ph * 7) % 24) + 24) % 24;
      if (m >= 17) continue;
      const end = Math.min(m, 17 - m, h - k);
      list.push([Math.round(x + Math.sin(k * 0.24 - f * Math.PI / 12 + ph) * 3.4), Math.round(y - k), end > 5 ? 1.5 : end > 2 ? 1 : 0.3]);
    }
    for (const [X, Y, r] of list) disc(X, Y, r + 1.3, 1);
    for (const [X, Y, r] of list) disc(X, Y, r, 2);
  }

  // ごつごつした焼き肉：焦げ目と白いつや
  function meat(x, y, rx, ry, seed) {
    const p = [];
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) / 8 * 6.2832, r = 0.95 + noise(seed, i) * 0.3;
      p.push([x + Math.cos(a) * rx * r * (i % 2 ? 1 : 1.08), y + Math.sin(a) * ry * r]);
    }
    blob(p, (X, Y, l) => 0.08 + l * 0.82 + (noise(X >> 1, Y >> 1) - 0.5) * 0.3, 2);
    // 焼き目
    stroke([[x - 1, y - ry + 4], [x + 2, y - 1], [x + 1, y + ry - 4]], 3, 1);
    stroke([[x + rx - 5, y - ry + 6], [x + rx - 3, y + 1]], 2, 1);
    stroke([[x - rx + 3, y + 1], [x - rx + 6, y + ry - 4]], 2, 1);
    // 照り
    stroke([[x - rx + 4, y - 2], [x - rx + 5, y - ry + 5], [x - 4, y - ry + 3]], 2, 2);
    px(x + 4, y - 3, 2); px(x + 5, y - 3, 2); px(x + 4, y + 4, 2);
  }
  const plate = layer(() => {
    poly([[11, 132], [135, 132], [145, 68], [145, 76], [135, 142], [13, 142]], [0.05, 0.4]);
    poly([[23, 66], [145, 66], [135, 134], [11, 134]], (x, y, l) => 0.8 + l * 0.35);
    stroke([[29, 71], [138, 71], [130, 128], [18, 128], [29, 71]], 1, 1);
    stroke([[32, 74], [134, 74]], 1, 1);
    // 大葉
    blob([[14, 82], [22, 76], [24, 66], [31, 70], [36, 61], [42, 69], [52, 67], [50, 78], [56, 84], [45, 87], [44, 95], [34, 92], [27, 97], [23, 89]], (x, y, l) => 0.08 + l * 0.62);
    stroke([[18, 93], [28, 84], [44, 70]], 2, 2);
    for (const [a, b] of [[25, 87], [31, 82], [37, 77]]) {
      stroke([[a, b], [a - 1, b - 9]], 1, 2);
      stroke([[a, b], [a + 9, b + 2]], 1, 2);
    }
  });
  const sticks = layer(() => {
    for (const y of [83, 103, 123]) {
      cap(17, y + 5, 132, y - 2, 2, 1.5, [0.55, 1.1], 1);
      cap(133, y - 2, 140, y - 3, 1, 0.3, 1, 1);
      cap(15, y + 5, 34, y + 4, 3.6, 3.6, [0.5, 1.15], 2);
      stroke([[19, y + 5], [30, y + 4]], 1, 1);
    }
  });
  const food = layer(() => {
    // ねぎま
    [46, 79, 112].forEach((x, i) => meat(x, 83 - i * 2, 11, 10, i + 2));
    for (const [x, y] of [[62, 82], [96, 80]]) {
      cap(x - 1, y - 6, x + 1, y + 6, 5.5, 5.5, (X, Y, l) => 0.55 + l * 0.6);
      stroke([[x - 2, y - 6], [x, y + 7]], 1, 1);
      stroke([[x + 3, y - 4], [x + 4, y + 5]], 1, 1);
      stroke([[x - 5, y + 2], [x + 5, y - 1]], 2, 1);
      ell(x - 2, y - 8, 4, 2.2, 0.95, 1, -0.2);
    }
    // つくね
    cap(46, 105, 120, 100, 9.5, 9.5, (x, y, l) => 0.06 + l * 0.8 + (noise(x >> 1, y >> 1) - 0.5) * 0.36);
    for (const x of [64, 83, 102]) {
      ell(x, 103 - (x - 46) / 15, 2, 9, 0.04, 0, 0.2);
      stroke([[x + 3, 95], [x + 5, 100]], 1, 2);
    }
    for (const x of [44, 68, 87, 106]) stroke([[x, 101 - (x - 46) / 15], [x + 3, 97 - (x - 46) / 15], [x + 11, 96 - (x - 46) / 15]], 2, 2);
    for (let i = 0; i < 16; i++) px(48 + Math.floor(noise(i, 11) * 70), 98 + Math.floor(noise(i, 13) * 10), 2);
    // もも
    [[46, 123, 11, 11], [67, 122, 12, 10], [89, 120, 11, 11], [111, 119, 12, 10]].forEach(([x, y, rx, ry], i) => meat(x, y, rx, ry, i + 9));
  });
  const shine = layer(() => {
    cap(44, 82, 116, 78, 8, 8, 0.5, 0);
    cap(46, 104, 120, 99, 7, 7, 0.5, 0);
    cap(46, 121, 114, 117, 8, 8, 0.5, 0);
  });

  function draw(f) {
    blit(plate);
    blit(sticks);
    blit(food);
    gloss(shine, (f * 4) % 192 + 70, 6);
    steam(50, 64, 48, f, 1);
    steam(84, 62, 50, f, 3);
    steam(116, 64, 46, f, 5);
    twinkle(f, 4, 72, 75, 6);
    twinkle(f, 20, 104, 96, 5);
    twinkle(f, 36, 60, 117, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    draw(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_yakitori_set_mono;
},
function(){
const food_fried_shrimp_plate_mono = (() => {
  // エビフライ三本　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const px = (x, y, c) => { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c; };
  // 明るさ0〜1を網点の白黒へ
  const ink = (t, x, y) => (t >= 0.97 ? 2 : t <= 0.03 ? 1 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const mask = new Uint8Array(N);
  // hit は内側なら受ける光(0〜1)、外側なら -1。line は黒い輪郭の太さ
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const cells = [], lights = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const l = hit(x, y);
        if (l < 0) continue;
        mask[y * S + x] = 1; cells.push(y * S + x); lights.push(l);
      }
    }
    if (line) {
      for (const i of cells) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) {
          for (let a = -line; a <= line; a++) {
            if (a * a + b * b <= line * line + 1 && !mask[(y + b) * S + x + a]) px(x + a, y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k], x = i % S, y = (i / S) | 0;
      let t = tone;
      if (typeof t === "function") t = t(x, y, lights[k]);
      else if (typeof t !== "number") t = t[0] + (t[1] - t[0]) * lights[k];
      if (t !== null) g[i] = ink(t, x, y);
      mask[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return -1;
      return clamp((-0.5 * (u * c - v * s) - 0.6 * (u * s + v * c) + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, tone, line);
  }
  function poly(p, tone, line = 2) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1;
    }, tone, line);
  }
  // 点列をなめらかにつないだ閉じた形
  function blob(p, tone, line = 2) {
    const q = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let k = 0; k < 6; k++) {
        const t = k / 6;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    poly(q, tone, line);
  }
  // 両端が丸い棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
      if (ex * ex + ey * ey > w * w) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / w + 1) / 2);
    }, tone, line);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.ceil(cy - r - 0.3); y <= cy + r + 0.3; y++) {
      for (let x = Math.ceil(cx - r - 0.3); x <= cx + r + 0.3; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.35) px(x, y, c);
      }
    }
  }
  // 太さwの折れ線（c: 1=黒 2=白）
  function stroke(p, w, c) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (w <= 1) px(Math.round(x), Math.round(y), c);
        else if (w === 2) {
          const X = Math.round(x - 0.5), Y = Math.round(y - 0.5);
          px(X, Y, c); px(X + 1, Y, c); px(X, Y + 1, c); px(X + 1, Y + 1, c);
        } else disc(Math.round(x), Math.round(y), (w - 1) / 2, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    stroke(p, w, c);
  }
  // 一度だけ描いて使い回す部品
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const cells = [];
    for (let i = 0; i < N; i++) if (g[i]) cells.push(i);
    const L = { i: Int32Array.from(cells), c: Uint8Array.from(cells, i => g[i]) };
    g = prev;
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  function spark(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 1, y, 1); px(x + r + 1, y, 1); px(x, y - r - 1, 1); px(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) { px(x - 1, y - 1, 2); px(x + 1, y - 1, 2); px(x - 1, y + 1, 2); px(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }
  // 下から上へ流れる湯気（黒ふちの白い筋）。48コマで一巡
  function steam(x, y, h, f, ph) {
    const list = [];
    for (let k = 0; k <= h; k += 0.5) {
      const m = (((k - f / 2 + ph * 7) % 24) + 24) % 24;
      if (m >= 17) continue;
      const end = Math.min(m, 17 - m, h - k);
      list.push([Math.round(x + Math.sin(k * 0.24 - f * Math.PI / 12 + ph) * 3.4), Math.round(y - k), end > 5 ? 1.5 : end > 2 ? 1 : 0.3]);
    }
    for (const [X, Y, r] of list) disc(X, Y, r + 1.3, 1);
    for (const [X, Y, r] of list) disc(X, Y, r, 2);
  }

  const crumb = (x, y, l) => 0.3 + l * 0.66 + (noise(x >> 1, y >> 1) - 0.5) * 0.72;
  // 衣をまとった海老フライ（根元→尾）
  function ebi(x0, y0, x1, y1, seed) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, vx = -uy, vy = ux;
    const at = (s, t) => [x1 + ux * s + vx * t, y1 + uy * s + vy * t];
    // 赤い尾
    blob([at(0, -5), at(10, -12), at(19, -13), at(14, -5), at(12, -1), at(17, 3), at(21, 10), at(11, 9), at(0, 5)], (x, y, l) => 0.05 + l * 0.4);
    stroke([at(4, -4), at(10, -9), at(15, -10)], 1, 2);
    stroke([at(4, 3), at(11, 6), at(16, 7)], 1, 2);
    stroke([at(2, 0), at(11, -1)], 2, 1);
    // ぎざぎざの衣
    for (let s = 0; s <= len; s += 7) {
      const k = s / len;
      for (const side of [-1, 1]) {
        const r = 3.4 + noise(seed + s, side + 2) * 1.6, w = 7.4 + Math.sin(k * 2.6) * 1.6;
        ell(x0 + dx * k + vx * side * w, y0 + dy * k + vy * side * w, r, r, crumb, 2);
      }
    }
    cap(x0, y0, x1, y1, 9.5, 8.5, crumb, 0);
    for (let i = 0; i < 22; i++) {
      const s = noise(seed, i) * len, t = (noise(i, seed + 5) - 0.5) * 16;
      const X = Math.round(x0 + ux * s + vx * t), Y = Math.round(y0 + uy * s + vy * t);
      if (i % 3) { px(X, Y, 1); px(X + 1, Y, 1); px(X, Y - 1, 2); px(X + 1, Y - 1, 2); }
      else { px(X, Y, 2); px(X + 1, Y, 2); px(X, Y + 1, 2); }
    }
  }
  const plate = layer(() => {
    ell(76, 118, 65, 28, [0.05, 0.5]);
    ell(76, 113, 65, 28, (x, y, l) => 0.62 + l * 0.5);
    ell(76, 112, 56, 22, (x, y, l) => 0.98 - l * 0.12, 1);
    // 千切りキャベツ
    blob([[18, 108], [20, 94], [28, 84], [38, 80], [52, 82], [62, 90], [60, 104], [40, 112]], (x, y, l) => 0.6 + l * 0.6);
    for (let i = 0; i < 34; i++) {
      const x = 24 + noise(i, 21) * 32, y = 84 + noise(i, 22) * 24, a = noise(i, 23) * 2 - 1;
      stroke([[x - 4, y + a * 3], [x, y - 2], [x + 4, y - a * 2]], 1, 1);
    }
    // きゅうり
    ell(26, 92, 9, 8, [0.15, 0.6], 2, -0.4);
    ell(27, 91, 6, 5, 0.9, 0, -0.4);
    for (const [a, b] of [[25, 90], [29, 89], [28, 93]]) px(a, b, 1);
  });
  const shrimp = layer(() => {
    ebi(40, 102, 88, 60, 3);
    ebi(52, 113, 105, 73, 17);
    ebi(68, 122, 119, 89, 31);
  });
  const side = layer(() => {
    // レモンのくし切り
    blob([[14, 118], [28, 111], [48, 116], [52, 122], [40, 134], [26, 135], [16, 128]], [0.35, 1.05]);
    blob([[18, 118], [30, 113], [47, 118], [46, 122], [31, 123], [20, 122]], 0.96, 1);
    for (const [a, b] of [[20, 118], [27, 114], [36, 114], [43, 118]]) stroke([[32, 122], [a, b]], 1, 1);
    stroke([[21, 129], [30, 132], [40, 130]], 1, 2);
    // タルタルソース
    blob([[90, 130], [94, 119], [103, 116], [108, 108], [117, 112], [127, 115], [134, 126], [128, 135], [110, 138], [96, 136]], (x, y, l) => 0.72 + l * 0.5);
    arc(111, 119, 9, 5, 3.6, 5.6, 1, 1);
    arc(111, 128, 17, 7, 0.5, 2.6, 1, 1);
    for (const [a, b] of [[100, 126], [118, 122], [112, 132], [124, 130], [106, 121]]) {
      ell(a, b, 3, 2.4, 1, 1);
    }
    for (const [a, b] of [[104, 131], [115, 116], [121, 127], [98, 132], [109, 126], [128, 124], [116, 135]]) {
      px(a, b, 1); px(a + 1, b, 1); px(a, b + 1, 1);
    }
  });

  function draw(f) {
    blit(plate);
    blit(shrimp);
    blit(side);
    steam(34, 72, 44, f, 0);
    steam(62, 58, 38, f, 2);
    steam(92, 44, 26, f, 4);
    twinkle(f, 2, 70, 84, 7);
    twinkle(f, 14, 94, 80, 5);
    twinkle(f, 26, 100, 104, 7);
    twinkle(f, 38, 57, 98, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    draw(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_fried_shrimp_plate_mono;
},
function(){
const food_chilled_soba_mono = (() => {
  // 冷たいおろしそば　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const px = (x, y, c) => { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c; };
  // 明るさ0〜1を網点の白黒へ
  const ink = (t, x, y) => (t >= 0.97 ? 2 : t <= 0.03 ? 1 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const mask = new Uint8Array(N);
  // hit は内側なら受ける光(0〜1)、外側なら -1。line は黒い輪郭の太さ
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const cells = [], lights = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const l = hit(x, y);
        if (l < 0) continue;
        mask[y * S + x] = 1; cells.push(y * S + x); lights.push(l);
      }
    }
    if (line) {
      for (const i of cells) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) {
          for (let a = -line; a <= line; a++) {
            if (a * a + b * b <= line * line + 1 && !mask[(y + b) * S + x + a]) px(x + a, y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k], x = i % S, y = (i / S) | 0;
      let t = tone;
      if (typeof t === "function") t = t(x, y, lights[k]);
      else if (typeof t !== "number") t = t[0] + (t[1] - t[0]) * lights[k];
      if (t !== null) g[i] = ink(t, x, y);
      mask[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return -1;
      return clamp((-0.5 * (u * c - v * s) - 0.6 * (u * s + v * c) + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, tone, line);
  }
  function poly(p, tone, line = 2) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1;
    }, tone, line);
  }
  // 点列をなめらかにつないだ閉じた形
  function blob(p, tone, line = 2) {
    const q = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let k = 0; k < 6; k++) {
        const t = k / 6;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    poly(q, tone, line);
  }
  // 両端が丸い棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
      if (ex * ex + ey * ey > w * w) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / w + 1) / 2);
    }, tone, line);
  }
  // 器の胴。prof(t)は高さ割合tでの半幅、bulgeは底の丸み
  function body(cx, y0, y1, prof, bulge, tone, line = 2) {
    let R = 0;
    for (let t = 0; t <= 1.001; t += 0.05) R = Math.max(R, prof(Math.min(1, t)));
    shape(cx - R - 1, y0, cx + R + 1, y1 + bulge + 1, (x, y) => {
      if (y < y0) return -1;
      const w = prof(clamp((y - y0) / (y1 - y0))) + 0.3, u = (x - cx) / w;
      if (Math.abs(u) > 1 || y > y1 + bulge * Math.sqrt(1 - u * u) + 0.3) return -1;
      return clamp(Math.cos((u + 0.42) * 1.15));
    }, tone, line);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.ceil(cy - r - 0.3); y <= cy + r + 0.3; y++) {
      for (let x = Math.ceil(cx - r - 0.3); x <= cx + r + 0.3; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.35) px(x, y, c);
      }
    }
  }
  // 太さwの折れ線（c: 1=黒 2=白）
  function stroke(p, w, c) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (w <= 1) px(Math.round(x), Math.round(y), c);
        else if (w === 2) {
          const X = Math.round(x - 0.5), Y = Math.round(y - 0.5);
          px(X, Y, c); px(X + 1, Y, c); px(X, Y + 1, c); px(X + 1, Y + 1, c);
        } else disc(Math.round(x), Math.round(y), (w - 1) / 2, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    stroke(p, w, c);
  }
  // 一度だけ描いて使い回す部品
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const cells = [];
    for (let i = 0; i < N; i++) if (g[i]) cells.push(i);
    const L = { i: Int32Array.from(cells), c: Uint8Array.from(cells, i => g[i]) };
    g = prev;
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 暗い下地の上では白い縁を足して部品を浮かせる
  function lift(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (const i of L.i) {
      for (const j of [i + o - 1, i + o + 1, i + o - S, i + o + S]) if (g[j] === 1) g[j] = 2;
    }
    blit(L, dx, dy);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 1, y, 1); px(x + r + 1, y, 1); px(x, y - r - 1, 1); px(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) { px(x - 1, y - 1, 2); px(x + 1, y - 1, 2); px(x - 1, y + 1, 2); px(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  const dish = layer(() => {
    body(74, 92, 114, t => 62 - t * t * 20, 22, (x, y, l) => l * 0.34);
    arc(74, 104, 53, 24, 1.7, 2.7, 2, 2);
    arc(74, 96, 57, 30, 0.5, 0.95, 1, 2);
    ell(74, 92, 62, 33, [0.02, 0.6]);
    ell(74, 93, 56, 28, (x, y, l) => 0.04 + (1 - l) * 0.14, 1);
    arc(74, 92, 59, 30, 3.3, 4.4, 2, 2);
  });
  const noodles = layer(() => {
    // そばの山と一本ずつの麺
    blob([[28, 96], [36, 82], [54, 74], [78, 72], [102, 78], [120, 92], [112, 108], [88, 116], [60, 116], [38, 108]], (x, y, l) => 0.78 + l * 0.3, 2);
    for (let i = 0; i < 30; i++) {
      const x0 = 34 + noise(i, 1) * 52, y0 = 80 + i * 1.2, w = 22 + noise(i, 3) * 26, amp = 2 + noise(i, 4) * 4, ph = noise(i, 5) * 6.28;
      const p = [];
      for (let k = 0; k <= 12; k++) {
        const x = x0 + w * k / 12, y = y0 + Math.sin(ph + k * 0.45) * amp;
        const u = (x - 74) / 42, v = (y - 95) / 19, r = Math.hypot(u, v);
        p.push(r > 1 ? [74 + (x - 74) / r, 95 + (y - 95) / r] : [x, y]);
      }
      stroke(p, 1, 1);
      stroke(p.map(q => [q[0], q[1] - 1]), 1, 2);
      stroke(p.map(q => [q[0], q[1] - 2]), 1, 2);
    }
    for (let i = 0; i < 70; i++) {
      const x = Math.round(36 + noise(i, 8) * 76), y = Math.round(80 + noise(i, 9) * 32);
      if (g[y * S + x] === 2) px(x, y, 1);
    }
  });
  const toppings = layer(() => {
    // 大根おろし
    blob([[58, 88], [60, 80], [66, 76], [70, 70], [79, 72], [86, 79], [90, 88], [81, 92], [70, 91], [63, 92]], (x, y, l) => 0.68 + l * 0.55 + (noise(x, y) - 0.5) * 0.2);
    for (let i = 0; i < 14; i++) {
      const x = Math.round(62 + noise(i, 31) * 22), y = Math.round(78 + noise(i, 32) * 11);
      stroke([[x, y], [x + 2, y + 1]], 1, 1);
    }
    // 刻みねぎ
    for (const [x, y] of [[50, 93], [56, 87], [98, 94], [103, 101], [95, 104]]) {
      ell(x, y, 5, 3.6, [0.25, 0.85], 2, noise(x, y) - 0.5);
      ell(x, y, 2, 1.2, 0.05, 0);
      px(x - 3, y - 1, 2);
    }
    // わさび
    blob([[99, 112], [103, 105], [110, 107], [113, 115], [106, 119], [100, 117]], [0.1, 0.7]);
    px(104, 109, 2); px(105, 109, 2); px(103, 111, 2);
  });
  const flakes = [
    [[[52, 73], [56, 62], [66, 57], [69, 63], [65, 68], [69, 74], [60, 77]], [[55, 72], [62, 65], [66, 60]]],
    [[[68, 66], [73, 52], [83, 55], [80, 61], [90, 66], [83, 73], [74, 70]], [[72, 67], [77, 61], [78, 55]]],
    [[[61, 76], [70, 68], [79, 72], [89, 70], [86, 80], [76, 79], [69, 83]], [[65, 78], [74, 74], [85, 73]]]
  ].map(([shapePts, vein]) => layer(() => {
    poly(shapePts, (x, y, l) => 0.34 + l * 0.65 + (((x + y * 2) % 7) < 2 ? -0.32 : 0.08), 2);
    stroke(vein, 1, 2);
  }));
  const chopsticks = layer(() => {
    for (const [x0, y0, x1, y1] of [[88, 138, 136, 101], [96, 144, 141, 112]]) {
      cap(x0, y0, x1, y1, 1.6, 3.6, [0.02, 0.55], 2);
      stroke([[x0 + 4, y0 - 4], [x1 - 1, y1 - 2]], 1, 2);
      const mx = x0 + (x1 - x0) * 0.78, my = y0 + (y1 - y0) * 0.78;
      stroke([[mx - 2, my - 3], [mx + 2, my + 3]], 2, 2);
    }
  });

  function draw(f) {
    blit(dish);
    lift(noodles);
    blit(toppings);
    const a = f * Math.PI / 12;
    flakes.forEach((L, i) => blit(L, Math.round(Math.sin(a + i * 2.1) * 1.6), Math.round(Math.cos(a * 2 + i * 1.7) * 1.2)));
    lift(chopsticks);
    // つゆのつや
    const k = (f % 24) / 24 * 2.2;
    arc(74, 93, 52, 25, 2.0 + k * 0.5, 2.4 + k * 0.5, 1, 2);
    twinkle(f, 0, 62, 80, 7);
    twinkle(f, 12, 112, 80, 6);
    twinkle(f, 24, 36, 80, 5);
    twinkle(f, 36, 82, 108, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    draw(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_chilled_soba_mono;
},
function(){
const food_katsudon_bowl_mono = (() => {
  // 熱々カツ丼　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const px = (x, y, c) => { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c; };
  // 明るさ0〜1を網点の白黒へ
  const ink = (t, x, y) => (t >= 0.97 ? 2 : t <= 0.03 ? 1 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const mask = new Uint8Array(N);
  // hit は内側なら受ける光(0〜1)、外側なら -1。line は黒い輪郭の太さ
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const cells = [], lights = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const l = hit(x, y);
        if (l < 0) continue;
        mask[y * S + x] = 1; cells.push(y * S + x); lights.push(l);
      }
    }
    if (line) {
      for (const i of cells) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) {
          for (let a = -line; a <= line; a++) {
            if (a * a + b * b <= line * line + 1 && !mask[(y + b) * S + x + a]) px(x + a, y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k], x = i % S, y = (i / S) | 0;
      let t = tone;
      if (typeof t === "function") t = t(x, y, lights[k]);
      else if (typeof t !== "number") t = t[0] + (t[1] - t[0]) * lights[k];
      if (t !== null) g[i] = ink(t, x, y);
      mask[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return -1;
      return clamp((-0.5 * (u * c - v * s) - 0.6 * (u * s + v * c) + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, tone, line);
  }
  function poly(p, tone, line = 2) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1;
    }, tone, line);
  }
  // 点列をなめらかにつないだ閉じた形
  function blob(p, tone, line = 2) {
    const q = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let k = 0; k < 6; k++) {
        const t = k / 6;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    poly(q, tone, line);
  }
  // 器の胴。prof(t)は高さ割合tでの半幅、bulgeは底の丸み
  function body(cx, y0, y1, prof, bulge, tone, line = 2) {
    let R = 0;
    for (let t = 0; t <= 1.001; t += 0.05) R = Math.max(R, prof(Math.min(1, t)));
    shape(cx - R - 1, y0, cx + R + 1, y1 + bulge + 1, (x, y) => {
      if (y < y0) return -1;
      const w = prof(clamp((y - y0) / (y1 - y0))) + 0.3, u = (x - cx) / w;
      if (Math.abs(u) > 1 || y > y1 + bulge * Math.sqrt(1 - u * u) + 0.3) return -1;
      return clamp(Math.cos((u + 0.42) * 1.15));
    }, tone, line);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.ceil(cy - r - 0.3); y <= cy + r + 0.3; y++) {
      for (let x = Math.ceil(cx - r - 0.3); x <= cx + r + 0.3; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.35) px(x, y, c);
      }
    }
  }
  // 太さwの折れ線（c: 1=黒 2=白）
  function stroke(p, w, c) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (w <= 1) px(Math.round(x), Math.round(y), c);
        else if (w === 2) {
          const X = Math.round(x - 0.5), Y = Math.round(y - 0.5);
          px(X, Y, c); px(X + 1, Y, c); px(X, Y + 1, c); px(X + 1, Y + 1, c);
        } else disc(Math.round(x), Math.round(y), (w - 1) / 2, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    stroke(p, w, c);
  }
  // 一度だけ描いて使い回す部品
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const cells = [];
    for (let i = 0; i < N; i++) if (g[i]) cells.push(i);
    const L = { i: Int32Array.from(cells), c: Uint8Array.from(cells, i => g[i]) };
    g = prev;
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 暗い下地の上では白い縁を足して部品を浮かせる
  function lift(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (const i of L.i) {
      for (const j of [i + o - 1, i + o + 1, i + o - S, i + o + S]) if (g[j] === 1) g[j] = 2;
    }
    blit(L, dx, dy);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 1, y, 1); px(x + r + 1, y, 1); px(x, y - r - 1, 1); px(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) { px(x - 1, y - 1, 2); px(x + 1, y - 1, 2); px(x - 1, y + 1, 2); px(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }
  // 下から上へ流れる湯気（黒ふちの白い筋）。48コマで一巡
  function steam(x, y, h, f, ph) {
    const list = [];
    for (let k = 0; k <= h; k += 0.5) {
      const m = (((k - f / 2 + ph * 7) % 24) + 24) % 24;
      if (m >= 17) continue;
      const end = Math.min(m, 17 - m, h - k);
      list.push([Math.round(x + Math.sin(k * 0.24 - f * Math.PI / 12 + ph) * 3.4), Math.round(y - k), end > 5 ? 1.5 : end > 2 ? 1 : 0.3]);
    }
    for (const [X, Y, r] of list) disc(X, Y, r + 1.3, 1);
    for (const [X, Y, r] of list) disc(X, Y, r, 2);
  }

  // 青海波の丼
  const wave = (x, y, l) => {
    const row = Math.floor(y / 7);
    for (let r = row; r <= row + 1; r++) {
      const o = (r & 1) * 8, cx = Math.floor((x + o) / 16) * 16 + 8 - o, d = Math.hypot(x - cx, (y - r * 7 - 3) * 1.15);
      if (d < 9.2) return d > 7.6 || (d > 3.6 && d < 5) ? (l > 0.25 ? 1 : 0.5) : l * 0.12;
    }
    return l * 0.12;
  };
  const bowl = layer(() => {
    body(78, 131, 138, t => 31 - t * 2, 6, [0.1, 1]);
    body(78, 86, 126, t => 64 - t * t * 28, 10, wave);
    for (const [dy, w] of [[9, 63], [13, 62]]) arc(78, 86 + dy, w, 22, 0.12, 3.02, 1, 2);
    stroke([[22, 104], [26, 115], [34, 124]], 2, 2);
    ell(78, 86, 64, 23, [0.55, 1.2]);
    ell(78, 86, 58, 19, [0, 0.3], 1);
    // ご飯
    ell(78, 86, 55, 17, (x, y, l) => 0.75 + l * 0.4, 1);
    for (let i = 0; i < 90; i++) {
      const a = noise(i, 1) * 6.28, r = 0.66 + noise(i, 2) * 0.3;
      const x = Math.round(78 + Math.cos(a) * 54 * r), y = Math.round(86 + Math.sin(a) * 16 * r);
      stroke([[x, y], [x + 2, y + (i % 2 ? 1 : -1)]], 1, 1);
    }
  });
  const katsu = layer(() => {
    // とろとろ玉子の下地
    blob([[32, 83], [42, 70], [66, 64], [98, 62], [122, 72], [126, 84], [112, 94], [94, 92], [78, 98], [58, 93], [42, 93]], (x, y, l) => 0.6 + l * 0.6);
    // とんかつ：衣の背と白い切り口を左から重ねる
    [[103, 61], [85, 55], [67, 53], [50, 57], [34, 64]].forEach(([x, y], i) => {
      // 白い切り口
      poly([[x + 6, y - 10], [x + 15, y - 7], [x + 27, y + 23], [x + 17, y + 28]], (X, Y, l) => 0.88 + l * 0.3, 2);
      stroke([[x + 11, y - 3], [x + 19, y + 21]], 1, 1);
      for (let k = 0; k < 4; k++) px(x + 16 + k * 2, y + 2 + k * 6, 1);
      // きつね色の衣
      blob([[x - 7, y - 2], [x - 2, y - 9], [x + 7, y - 10], [x + 11, y], [x + 15, y + 12], [x + 19, y + 25], [x + 9, y + 29], [x + 3, y + 20], [x - 1, y + 9]], (X, Y, l) => 0.28 + l * 0.62 + (noise((X + i) >> 1, Y >> 1) - 0.5) * 0.7, 2);
      stroke([[x - 4, y - 3], [x, y - 6], [x + 5, y - 7]], 2, 2);
      for (let k = 0; k < 7; k++) {
        const X = x + Math.floor(k * 1.8 + noise(i, k) * 7 - 3), Y = y + Math.floor(k * 3.6 + noise(k, i + 9) * 4 - 1);
        px(X, Y, 1); px(X + 1, Y, 1); px(X, Y - 1, 2);
      }
    });
    // 半熟の黄身と白身
    blob([[28, 90], [42, 83], [52, 87], [60, 98], [46, 101], [34, 97]], 1, 2);
    blob([[88, 93], [96, 84], [106, 91], [124, 84], [122, 96], [108, 98], [96, 103], [86, 99]], 1, 2);
    blob([[54, 93], [64, 86], [80, 88], [84, 97], [72, 104], [58, 101]], (x, y, l) => 0.2 + l * 0.85, 2);
    stroke([[62, 93], [65, 90], [71, 90]], 2, 2);
    ell(43, 93, 8, 5, (x, y, l) => 0.25 + l * 0.8, 1);
    ell(108, 91, 7, 4.4, (x, y, l) => 0.3 + l * 0.75, 1);
    px(40, 91, 2); px(41, 91, 2); px(105, 89, 2);
    stroke([[94, 97], [98, 100], [102, 95]], 1, 1);
  });
  const leaf = layer(() => {
    // 三つ葉
    stroke([[74, 74], [79, 63], [78, 53]], 4, 1);
    stroke([[74, 74], [79, 63], [78, 53]], 2, 2);
    const c = [78, 53];
    for (const [ang, len] of [[3.4, 21], [4.66, 23], [6.0, 22]]) {
      const at = (d, side) => [c[0] + Math.cos(ang) * d - Math.sin(ang) * side, c[1] + Math.sin(ang) * d + Math.cos(ang) * side];
      poly([c, at(len * 0.3, -5), at(len * 0.45, -9), at(len * 0.55, -7), at(len * 0.72, -9), at(len * 0.78, -5), at(len, 0), at(len * 0.78, 5), at(len * 0.72, 9), at(len * 0.55, 7), at(len * 0.45, 9), at(len * 0.3, 5)], (x, y, l) => 0.3 + l * 0.55, 2);
      stroke([c, at(len * 0.82, 0)], 1, 1);
      stroke([at(len * 0.36, 0), at(len * 0.56, -5)], 1, 1);
      stroke([at(len * 0.36, 0), at(len * 0.56, 5)], 1, 1);
      stroke([at(len * 0.35, -1), at(len * 0.75, -2)], 1, 2);
    }
  });

  function draw(f) {
    blit(bowl);
    blit(katsu);
    lift(leaf);
    steam(32, 58, 44, f, 0);
    steam(56, 40, 28, f, 2);
    steam(118, 54, 42, f, 4);
    twinkle(f, 6, 64, 96, 7);
    twinkle(f, 22, 108, 89, 5);
    twinkle(f, 34, 43, 91, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    draw(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_katsudon_bowl_mono;
},
function(){
const food_gyoza_plate_mono = (() => {
  // こんがり焼き餃子　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const px = (x, y, c) => { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c; };
  // 明るさ0〜1を網点の白黒へ
  const ink = (t, x, y) => (t >= 0.97 ? 2 : t <= 0.03 ? 1 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const mask = new Uint8Array(N);
  // hit は内側なら受ける光(0〜1)、外側なら -1。line は黒い輪郭の太さ
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const cells = [], lights = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const l = hit(x, y);
        if (l < 0) continue;
        mask[y * S + x] = 1; cells.push(y * S + x); lights.push(l);
      }
    }
    if (line) {
      for (const i of cells) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) {
          for (let a = -line; a <= line; a++) {
            if (a * a + b * b <= line * line + 1 && !mask[(y + b) * S + x + a]) px(x + a, y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k], x = i % S, y = (i / S) | 0;
      let t = tone;
      if (typeof t === "function") t = t(x, y, lights[k]);
      else if (typeof t !== "number") t = t[0] + (t[1] - t[0]) * lights[k];
      if (t !== null) g[i] = ink(t, x, y);
      mask[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return -1;
      return clamp((-0.5 * (u * c - v * s) - 0.6 * (u * s + v * c) + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, tone, line);
  }
  function poly(p, tone, line = 2) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1;
    }, tone, line);
  }
  // 点列をなめらかにつないだ閉じた形
  function blob(p, tone, line = 2) {
    const q = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let k = 0; k < 6; k++) {
        const t = k / 6;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    poly(q, tone, line);
  }
  // 器の胴。prof(t)は高さ割合tでの半幅、bulgeは底の丸み
  function body(cx, y0, y1, prof, bulge, tone, line = 2) {
    let R = 0;
    for (let t = 0; t <= 1.001; t += 0.05) R = Math.max(R, prof(Math.min(1, t)));
    shape(cx - R - 1, y0, cx + R + 1, y1 + bulge + 1, (x, y) => {
      if (y < y0) return -1;
      const w = prof(clamp((y - y0) / (y1 - y0))) + 0.3, u = (x - cx) / w;
      if (Math.abs(u) > 1 || y > y1 + bulge * Math.sqrt(1 - u * u) + 0.3) return -1;
      return clamp(Math.cos((u + 0.42) * 1.15));
    }, tone, line);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.ceil(cy - r - 0.3); y <= cy + r + 0.3; y++) {
      for (let x = Math.ceil(cx - r - 0.3); x <= cx + r + 0.3; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.35) px(x, y, c);
      }
    }
  }
  // 太さwの折れ線（c: 1=黒 2=白）
  function stroke(p, w, c) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (w <= 1) px(Math.round(x), Math.round(y), c);
        else if (w === 2) {
          const X = Math.round(x - 0.5), Y = Math.round(y - 0.5);
          px(X, Y, c); px(X + 1, Y, c); px(X, Y + 1, c); px(X + 1, Y + 1, c);
        } else disc(Math.round(x), Math.round(y), (w - 1) / 2, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    stroke(p, w, c);
  }
  // 一度だけ描いて使い回す部品
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const cells = [];
    for (let i = 0; i < N; i++) if (g[i]) cells.push(i);
    const L = { i: Int32Array.from(cells), c: Uint8Array.from(cells, i => g[i]) };
    g = prev;
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 暗い下地の上では白い縁を足して部品を浮かせる
  function lift(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (const i of L.i) {
      for (const j of [i + o - 1, i + o + 1, i + o - S, i + o + S]) if (g[j] === 1) g[j] = 2;
    }
    blit(L, dx, dy);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 1, y, 1); px(x + r + 1, y, 1); px(x, y - r - 1, 1); px(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) { px(x - 1, y - 1, 2); px(x + 1, y - 1, 2); px(x - 1, y + 1, 2); px(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }
  // 下から上へ流れる湯気（黒ふちの白い筋）。48コマで一巡
  function steam(x, y, h, f, ph) {
    const list = [];
    for (let k = 0; k <= h; k += 0.5) {
      const m = (((k - f / 2 + ph * 7) % 24) + 24) % 24;
      if (m >= 17) continue;
      const end = Math.min(m, 17 - m, h - k);
      list.push([Math.round(x + Math.sin(k * 0.24 - f * Math.PI / 12 + ph) * 3.4), Math.round(y - k), end > 5 ? 1.5 : end > 2 ? 1 : 0.3]);
    }
    for (const [X, Y, r] of list) disc(X, Y, r + 1.3, 1);
    for (const [X, Y, r] of list) disc(X, Y, r, 2);
  }

  const plate = layer(() => {
    poly([[10, 116], [140, 116], [134, 68], [142, 78], [146, 122], [140, 127], [12, 127]], [0.05, 0.4]);
    poly([[20, 68], [134, 68], [142, 118], [10, 118]], (x, y, l) => 0.76 + l * 0.38);
    stroke([[24, 73], [130, 73], [137, 113], [15, 113], [24, 73]], 1, 1);
    // 長皿の縁の藍色の模様
    for (let x = 26; x < 126; x += 8) stroke([[x, 115], [x + 3, 116], [x + 6, 115]], 1, 1);
    // パリパリの羽根
    blob([[14, 104], [24, 92], [44, 96], [66, 90], [90, 92], [114, 88], [132, 94], [134, 108], [118, 108], [102, 114], [80, 110], [58, 115], [36, 110], [20, 112]], (x, y, l) => {
      const h = noise(x >> 2, y >> 2);
      return h > 0.66 ? 1 : h < 0.2 ? 0 : 0.45 + l * 0.3;
    }, 1);
  });
  // 一個ずつ：ひだのある皮とこんがり焼き目
  const gyoza = [0, 1, 2, 3, 4].map(i => layer(() => {
    const x = 30 + i * 22, y = 108 - i;
    blob([[x - 14, y - 1], [x - 16, y - 16], [x - 10, y - 30], [x, y - 40], [x + 10, y - 38], [x + 15, y - 24], [x + 15, y - 8], [x + 9, y + 2], [x - 4, y + 3]], (X, Y, l) => {
      const d = Y - (y - 14) + (X - x) * 0.25 + Math.sin(X * 0.7) * 1.6;
      if (d > 6) return 0.16 + l * 0.3 + (noise(X, Y) - 0.5) * 0.4;
      if (d > 0) return 0.42 + l * 0.34 + (noise(X, Y) - 0.5) * 0.3;
      return 0.66 + l * 0.62;
    }, 2);
    // 包んだひだ
    for (const [a, b, c, d] of [[-13, -21, -5, -18], [-9, -28, -1, -24], [-3, -34, 4, -28], [5, -37, 9, -30]]) {
      stroke([[x + a, y + b], [x + (a + c) / 2 + 1, y + (b + d) / 2 - 1], [x + c, y + d]], 1, 1);
    }
    stroke([[x - 12, y - 17], [x - 9, y - 24], [x - 5, y - 29]], 1, 2);
    stroke([[x + 2, y - 37], [x + 8, y - 36], [x + 12, y - 29], [x + 13, y - 20]], 1, 1);
    // 焼き目のてかり
    px(x - 8, y - 5, 2); px(x - 7, y - 5, 2); px(x + 3, y - 3, 2); px(x + 8, y - 8, 2);
  }));
  const saucer = layer(() => {
    body(120, 124, 130, t => 24 - t * 4, 10, [0.15, 1]);
    ell(120, 124, 25, 14, (x, y, l) => 0.72 + l * 0.45);
    ell(120, 124, 19, 9.5, 0.02, 1);
    arc(120, 124, 15, 6.5, 3.4, 4.6, 2, 2);
    for (const [x, y] of [[126, 126], [129, 123], [115, 129], [122, 129]]) { px(x, y, 2); px(x + 1, y, 2); }
    arc(120, 124, 22, 12, 0.5, 2.3, 1, 1);
  });

  function draw(f) {
    blit(plate);
    // 左の一個が上になる順で重ねる
    for (let i = 4; i >= 0; i--) lift(gyoza[i]);
    lift(saucer);
    // ラー油の波紋
    const r = (f % 24) / 24;
    arc(116 + Math.round(r * 6), 124, 3 + Math.round(r * 6), 2 + Math.round(r * 3), 0.2, 2.2, 1, 2);
    steam(36, 64, 44, f, 0);
    steam(72, 62, 46, f, 2);
    steam(108, 62, 44, f, 4);
    twinkle(f, 3, 27, 100, 5);
    twinkle(f, 15, 68, 78, 6);
    twinkle(f, 27, 96, 101, 5);
    twinkle(f, 39, 113, 74, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    draw(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_gyoza_plate_mono;
},
function(){
const food_fried_rice_bowl_mono = (() => {
  // 黄金パラパラ炒飯　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const px = (x, y, c) => { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c; };
  // 明るさ0〜1を網点の白黒へ
  const ink = (t, x, y) => (t >= 0.97 ? 2 : t <= 0.03 ? 1 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const mask = new Uint8Array(N);
  // hit は内側なら受ける光(0〜1)、外側なら -1。line は黒い輪郭の太さ
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const cells = [], lights = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const l = hit(x, y);
        if (l < 0) continue;
        mask[y * S + x] = 1; cells.push(y * S + x); lights.push(l);
      }
    }
    if (line) {
      for (const i of cells) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) {
          for (let a = -line; a <= line; a++) {
            if (a * a + b * b <= line * line + 1 && !mask[(y + b) * S + x + a]) px(x + a, y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k], x = i % S, y = (i / S) | 0;
      let t = tone;
      if (typeof t === "function") t = t(x, y, lights[k]);
      else if (typeof t !== "number") t = t[0] + (t[1] - t[0]) * lights[k];
      if (t !== null) g[i] = ink(t, x, y);
      mask[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return -1;
      return clamp((-0.5 * (u * c - v * s) - 0.6 * (u * s + v * c) + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, tone, line);
  }
  function poly(p, tone, line = 2) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1;
    }, tone, line);
  }
  // 点列をなめらかにつないだ閉じた形
  function blob(p, tone, line = 2) {
    const q = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let k = 0; k < 6; k++) {
        const t = k / 6;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    poly(q, tone, line);
  }
  // 両端が丸い棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
      if (ex * ex + ey * ey > w * w) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / w + 1) / 2);
    }, tone, line);
  }
  // 器の胴。prof(t)は高さ割合tでの半幅、bulgeは底の丸み
  function body(cx, y0, y1, prof, bulge, tone, line = 2) {
    let R = 0;
    for (let t = 0; t <= 1.001; t += 0.05) R = Math.max(R, prof(Math.min(1, t)));
    shape(cx - R - 1, y0, cx + R + 1, y1 + bulge + 1, (x, y) => {
      if (y < y0) return -1;
      const w = prof(clamp((y - y0) / (y1 - y0))) + 0.3, u = (x - cx) / w;
      if (Math.abs(u) > 1 || y > y1 + bulge * Math.sqrt(1 - u * u) + 0.3) return -1;
      return clamp(Math.cos((u + 0.42) * 1.15));
    }, tone, line);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.ceil(cy - r - 0.3); y <= cy + r + 0.3; y++) {
      for (let x = Math.ceil(cx - r - 0.3); x <= cx + r + 0.3; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.35) px(x, y, c);
      }
    }
  }
  // 太さwの折れ線（c: 1=黒 2=白）
  function stroke(p, w, c) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (w <= 1) px(Math.round(x), Math.round(y), c);
        else if (w === 2) {
          const X = Math.round(x - 0.5), Y = Math.round(y - 0.5);
          px(X, Y, c); px(X + 1, Y, c); px(X, Y + 1, c); px(X + 1, Y + 1, c);
        } else disc(Math.round(x), Math.round(y), (w - 1) / 2, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    stroke(p, w, c);
  }
  // 斜め上から見た角切り。tones = [上面, 左面, 右面]
  function cube(cx, cy, w, h, tones, line = 1) {
    const k = w / 2;
    poly([[cx - w, cy], [cx, cy + k], [cx, cy + k + h], [cx - w, cy + h]], tones[1], line);
    poly([[cx, cy + k], [cx + w, cy], [cx + w, cy + h], [cx, cy + k + h]], tones[2], line);
    poly([[cx - w, cy], [cx, cy - k], [cx + w, cy], [cx, cy + k]], tones[0], line);
  }
  // 一度だけ描いて使い回す部品
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const cells = [];
    for (let i = 0; i < N; i++) if (g[i]) cells.push(i);
    const L = { i: Int32Array.from(cells), c: Uint8Array.from(cells, i => g[i]) };
    g = prev;
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 暗い下地の上では白い縁を足して部品を浮かせる
  function lift(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (const i of L.i) {
      for (const j of [i + o - 1, i + o + 1, i + o - S, i + o + S]) if (g[j] === 1) g[j] = 2;
    }
    blit(L, dx, dy);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 1, y, 1); px(x + r + 1, y, 1); px(x, y - r - 1, 1); px(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) { px(x - 1, y - 1, 2); px(x + 1, y - 1, 2); px(x - 1, y + 1, 2); px(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }
  // 下から上へ流れる湯気（黒ふちの白い筋）。48コマで一巡
  function steam(x, y, h, f, ph) {
    const list = [];
    for (let k = 0; k <= h; k += 0.5) {
      const m = (((k - f / 2 + ph * 7) % 24) + 24) % 24;
      if (m >= 17) continue;
      const end = Math.min(m, 17 - m, h - k);
      list.push([Math.round(x + Math.sin(k * 0.24 - f * Math.PI / 12 + ph) * 3.4), Math.round(y - k), end > 5 ? 1.5 : end > 2 ? 1 : 0.3]);
    }
    for (const [X, Y, r] of list) disc(X, Y, r + 1.3, 1);
    for (const [X, Y, r] of list) disc(X, Y, r, 2);
  }

  const dish = layer(() => {
    body(78, 114, 128, t => 65 - t * t * 28, 14, (x, y, l) => l * 0.42);
    arc(78, 121, 60, 24, 1.7, 2.75, 2, 2);
    ell(78, 112, 67, 26, [0.02, 0.45]);
    // 雷文の縁飾り
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * 6.2832, x = Math.round(78 + Math.cos(a) * 61) - 2, y = Math.round(112 + Math.sin(a) * 22) - 2;
      stroke([[x + 4, y], [x, y], [x, y + 4], [x + 4, y + 4], [x + 4, y + 2], [x + 2, y + 2]], 1, 2);
    }
    ell(78, 111, 57, 18, (x, y, l) => 0.78 + l * 0.4, 1);
  });
  const rice = layer(() => {
    // こんもり盛った炒飯
    shape(28, 52, 128, 122, (x, y) => {
      const v = (y - 104) / (y < 104 ? 50 : 16), u = (x - 80) / 47, d = u * u + v * v;
      if (d + (noise(x >> 2, y >> 2) - 0.5) * 0.07 > 1) return -1;
      return clamp((-0.45 * u - 0.5 * v + 0.6 * Math.sqrt(Math.max(0, 1 - d)) + 0.4) / 1.35);
    }, (x, y, l) => 0.6 + l * 0.55, 2);
    // 米粒
    for (let i = 0; i < 190; i++) {
      const x = Math.round(36 + noise(i, 41) * 88), y = Math.round(58 + noise(i, 42) * 58);
      if (g[y * S + x] !== 2 && g[y * S + x + 3] !== 2) continue;
      const k = i % 4;
      stroke(k === 0 ? [[x, y], [x + 1, y - 1], [x + 3, y - 1]] : k === 1 ? [[x, y], [x + 2, y + 1], [x + 3, y + 1]] : [[x, y], [x + 1, y + 1], [x + 1, y + 2]], 1, 1);
      px(x, y - 1, 2); px(x + 1, y - 2, 2);
    }
    // 焼豚
    for (const [x, y, w] of [[62, 74, 6], [93, 71, 5], [75, 94, 6], [108, 92, 5], [49, 98, 5]]) {
      cube(x, y, w, 5, [(X, Y, l) => 0.3 + l * 0.3, 0.14, 0.04], 1);
      stroke([[x - w + 2, y], [x, y - 2], [x + 2, y - 1]], 1, 2);
    }
    // 炒り卵
    for (const [x, y] of [[81, 62], [58, 89], [98, 84], [89, 102]]) {
      blob([[x - 6, y], [x - 3, y - 4], [x + 2, y - 3], [x + 6, y - 1], [x + 4, y + 3], [x - 2, y + 4]], 1, 1);
      stroke([[x - 2, y + 1], [x + 2, y]], 1, 1);
    }
    // 刻みねぎ
    for (const [x, y] of [[73, 70], [89, 82], [66, 100], [50, 82], [104, 76], [79, 80], [115, 101], [95, 108], [70, 58]]) {
      ell(x, y, 4, 3.2, (X, Y, l) => ((X + Y) % 3 === 0 ? 0.05 : 0.4 + l * 0.6), 1);
      px(x, y, 1); px(x + 1, y, 1);
    }
  });
  const ginger = layer(() => {
    // 紅生姜
    blob([[104, 117], [108, 106], [118, 101], [127, 105], [133, 114], [125, 122], [112, 123]], (x, y, l) => l * 0.25, 2);
    for (const [a, b, c, d] of [[108, 114, 116, 106], [112, 118, 124, 108], [118, 120, 130, 113], [110, 108, 122, 118], [117, 104, 128, 117]]) {
      stroke([[a, b], [c, d]], 3, 1);
      stroke([[a, b - 1], [c, d - 1]], 1, 2);
    }
  });
  const spoon = layer(() => {
    // れんげ
    cap(16, 137, 35, 126, 4.5, 6, [0.5, 1.15]);
    ell(43, 123, 18, 11, (x, y, l) => 0.55 + l * 0.6, 2, -0.35);
    ell(45, 122, 13, 7, (x, y, l) => 1.1 - l * 0.55, 1, -0.35);
    stroke([[19, 135], [31, 128]], 2, 2);
    arc(43, 123, 14, 8, 2.0, 3.6, 1, 2);
  });

  function draw(f) {
    blit(dish);
    lift(rice);
    lift(ginger);
    lift(spoon);
    steam(52, 56, 40, f, 0);
    steam(80, 48, 34, f, 2);
    steam(108, 58, 40, f, 4);
    [[0, 52, 70], [8, 86, 66], [16, 101, 96], [24, 66, 84], [32, 110, 80], [40, 58, 108]].forEach(([at, x, y]) => twinkle(f, at, x, y, 6));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    draw(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_fried_rice_bowl_mono;
},
function(){
const food_mapo_bowl_mono = (() => {
  // 石鍋の麻婆豆腐　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const px = (x, y, c) => { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c; };
  // 明るさ0〜1を網点の白黒へ
  const ink = (t, x, y) => (t >= 0.97 ? 2 : t <= 0.03 ? 1 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const mask = new Uint8Array(N);
  // hit は内側なら受ける光(0〜1)、外側なら -1。line は黒い輪郭の太さ
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const cells = [], lights = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const l = hit(x, y);
        if (l < 0) continue;
        mask[y * S + x] = 1; cells.push(y * S + x); lights.push(l);
      }
    }
    if (line) {
      for (const i of cells) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) {
          for (let a = -line; a <= line; a++) {
            if (a * a + b * b <= line * line + 1 && !mask[(y + b) * S + x + a]) px(x + a, y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k], x = i % S, y = (i / S) | 0;
      let t = tone;
      if (typeof t === "function") t = t(x, y, lights[k]);
      else if (typeof t !== "number") t = t[0] + (t[1] - t[0]) * lights[k];
      if (t !== null) g[i] = ink(t, x, y);
      mask[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return -1;
      return clamp((-0.5 * (u * c - v * s) - 0.6 * (u * s + v * c) + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, tone, line);
  }
  function poly(p, tone, line = 2) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1;
    }, tone, line);
  }
  // 両端が丸い棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
      if (ex * ex + ey * ey > w * w) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / w + 1) / 2);
    }, tone, line);
  }
  // 器の胴。prof(t)は高さ割合tでの半幅、bulgeは底の丸み
  function body(cx, y0, y1, prof, bulge, tone, line = 2) {
    let R = 0;
    for (let t = 0; t <= 1.001; t += 0.05) R = Math.max(R, prof(Math.min(1, t)));
    shape(cx - R - 1, y0, cx + R + 1, y1 + bulge + 1, (x, y) => {
      if (y < y0) return -1;
      const w = prof(clamp((y - y0) / (y1 - y0))) + 0.3, u = (x - cx) / w;
      if (Math.abs(u) > 1 || y > y1 + bulge * Math.sqrt(1 - u * u) + 0.3) return -1;
      return clamp(Math.cos((u + 0.42) * 1.15));
    }, tone, line);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.ceil(cy - r - 0.3); y <= cy + r + 0.3; y++) {
      for (let x = Math.ceil(cx - r - 0.3); x <= cx + r + 0.3; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.35) px(x, y, c);
      }
    }
  }
  // 太さwの折れ線（c: 1=黒 2=白）
  function stroke(p, w, c) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (w <= 1) px(Math.round(x), Math.round(y), c);
        else if (w === 2) {
          const X = Math.round(x - 0.5), Y = Math.round(y - 0.5);
          px(X, Y, c); px(X + 1, Y, c); px(X, Y + 1, c); px(X + 1, Y + 1, c);
        } else disc(Math.round(x), Math.round(y), (w - 1) / 2, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    stroke(p, w, c);
  }
  // 斜め上から見た角切り。tones = [上面, 左面, 右面]
  function cube(cx, cy, w, h, tones, line = 1) {
    const k = w / 2;
    poly([[cx - w, cy], [cx, cy + k], [cx, cy + k + h], [cx - w, cy + h]], tones[1], line);
    poly([[cx, cy + k], [cx + w, cy], [cx + w, cy + h], [cx, cy + k + h]], tones[2], line);
    poly([[cx - w, cy], [cx, cy - k], [cx + w, cy], [cx, cy + k]], tones[0], line);
  }
  // 一度だけ描いて使い回す部品
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const cells = [];
    for (let i = 0; i < N; i++) if (g[i]) cells.push(i);
    const L = { i: Int32Array.from(cells), c: Uint8Array.from(cells, i => g[i]) };
    g = prev;
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  function spark(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 1, y, 1); px(x + r + 1, y, 1); px(x, y - r - 1, 1); px(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) { px(x - 1, y - 1, 2); px(x + 1, y - 1, 2); px(x - 1, y + 1, 2); px(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }
  // 下から上へ流れる湯気（黒ふちの白い筋）。48コマで一巡
  function steam(x, y, h, f, ph) {
    const list = [];
    for (let k = 0; k <= h; k += 0.5) {
      const m = (((k - f / 2 + ph * 7) % 24) + 24) % 24;
      if (m >= 17) continue;
      const end = Math.min(m, 17 - m, h - k);
      list.push([Math.round(x + Math.sin(k * 0.24 - f * Math.PI / 12 + ph) * 3.4), Math.round(y - k), end > 5 ? 1.5 : end > 2 ? 1 : 0.3]);
    }
    for (const [X, Y, r] of list) disc(X, Y, r + 1.3, 1);
    for (const [X, Y, r] of list) disc(X, Y, r, 2);
  }

  const stone = (x, y, l) => l * 0.36 + (noise(x, y) > 0.9 ? 0.5 : 0);
  const sauce = (x, y, l) => 0.2 + Math.sin(x * 0.23 + Math.sin(y * 0.31) * 2.2) * 0.14 + (noise(x >> 1, y >> 1) - 0.5) * 0.34;
  const pot = layer(() => {
    // 木の鍋敷き
    ell(78, 133, 58, 15, [0.05, 0.4]);
    ell(78, 129, 58, 15, (x, y, l) => ((x + y * 3) % 17 < 2 ? 0.1 : 0.45 + l * 0.5));
    // 持ち手
    cap(16, 86, 28, 88, 5.5, 5.5, stone);
    cap(128, 88, 140, 86, 5.5, 5.5, stone);
    stroke([[15, 82], [23, 82]], 1, 2);
    stroke([[131, 84], [139, 81]], 1, 2);
    body(78, 82, 114, t => 62 - t * t * 17, 19, stone);
    arc(78, 82, 58, 34, 0.35, 2.8, 1, 1);
    stroke([[21, 98], [26, 112], [36, 122]], 2, 2);
    ell(78, 82, 63, 26, [0.08, 0.66]);
    arc(78, 82, 59, 23, 2.9, 4.6, 2, 2);
    ell(78, 83, 54, 20, sauce, 2);
  });
  const food = layer(() => {
    // 絹豆腐の角切り
    const tofu = [1, (x, y, l) => 0.6 + l * 0.5, (x, y, l) => 0.34 + l * 0.4];
    for (const [x, y, w] of [[62, 70, 10], [93, 69, 9], [46, 81, 10], [77, 80, 11], [109, 80, 9], [62, 89, 10], [94, 90, 10]]) {
      cube(x, y, w, 8, tofu);
      stroke([[x - w - 1, y + 8], [x, y + w / 2 + 9], [x + w + 1, y + 8]], 2, 1);
    }
    // 青ねぎ
    for (const [x, y, a] of [[77, 66, 0.3], [106, 70, -0.5], [58, 80, 0.7], [91, 79, -0.2], [78, 96, 0.4], [44, 95, -0.6], [111, 93, 0.2], [34, 80, 0.5], [77, 90, -0.3]]) {
      ell(x, y, 4.4, 2.8, [0.25, 0.95], 2, a);
      ell(x, y, 1.6, 0.9, 0, 0, a);
    }
    // 唐辛子の輪切りと花椒
    for (const [x, y] of [[38, 87], [120, 85], [86, 98], [56, 98], [100, 61]]) {
      ell(x, y, 3.6, 2.6, 0.05, 1);
      px(x - 1, y - 1, 2); px(x + 1, y, 2);
    }
    for (let i = 0; i < 26; i++) {
      const x = Math.round(30 + noise(i, 51) * 96), y = Math.round(68 + noise(i, 52) * 30);
      if (((x - 78) / 52) ** 2 + ((y - 83) / 18) ** 2 < 1 && g[y * S + x] === 1) { px(x, y, 2); px(x + 1, y, 2); }
    }
  });

  function draw(f) {
    blit(pot);
    blit(food);
    // ぐつぐつ泡立つ餡
    [[36, 79, 0], [118, 77, 9], [80, 100, 4], [48, 92, 15], [105, 99, 20], [70, 65, 12]].forEach(([x, y, d]) => {
      const t = (f + d) % 24;
      if (t < 14) {
        const r = 2 + Math.floor(t / 3.5);
        disc(x, y - (t >> 3), r + 1, 1);
        arc(x, y - (t >> 3), r, r, 0, 6.2832, 1, 2);
        px(x - 1, y - (t >> 3) - 1, 2);
      } else if (t < 18) {
        const k = t - 10;
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 0], [1, 0]]) disc(x + a * k, y + b * (k - 2) - 2, 1, 2);
      }
    });
    steam(46, 60, 40, f, 1);
    steam(78, 54, 40, f, 3);
    steam(110, 60, 40, f, 5);
    twinkle(f, 5, 55, 73, 6);
    twinkle(f, 29, 98, 71, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    draw(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_mapo_bowl_mono;
},
function(){
const food_egg_sandwich_mono = (() => {
  // ふわふわ卵サンド　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const px = (x, y, c) => { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c; };
  // 明るさ0〜1を網点の白黒へ
  const ink = (t, x, y) => (t >= 0.97 ? 2 : t <= 0.03 ? 1 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const mask = new Uint8Array(N);
  // hit は内側なら受ける光(0〜1)、外側なら -1。line は黒い輪郭の太さ
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const cells = [], lights = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const l = hit(x, y);
        if (l < 0) continue;
        mask[y * S + x] = 1; cells.push(y * S + x); lights.push(l);
      }
    }
    if (line) {
      for (const i of cells) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) {
          for (let a = -line; a <= line; a++) {
            if (a * a + b * b <= line * line + 1 && !mask[(y + b) * S + x + a]) px(x + a, y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k], x = i % S, y = (i / S) | 0;
      let t = tone;
      if (typeof t === "function") t = t(x, y, lights[k]);
      else if (typeof t !== "number") t = t[0] + (t[1] - t[0]) * lights[k];
      if (t !== null) g[i] = ink(t, x, y);
      mask[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return -1;
      return clamp((-0.5 * (u * c - v * s) - 0.6 * (u * s + v * c) + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, tone, line);
  }
  function poly(p, tone, line = 2) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1;
    }, tone, line);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.ceil(cy - r - 0.3); y <= cy + r + 0.3; y++) {
      for (let x = Math.ceil(cx - r - 0.3); x <= cx + r + 0.3; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.35) px(x, y, c);
      }
    }
  }
  // 太さwの折れ線（c: 1=黒 2=白）
  function stroke(p, w, c) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (w <= 1) px(Math.round(x), Math.round(y), c);
        else if (w === 2) {
          const X = Math.round(x - 0.5), Y = Math.round(y - 0.5);
          px(X, Y, c); px(X + 1, Y, c); px(X, Y + 1, c); px(X + 1, Y + 1, c);
        } else disc(Math.round(x), Math.round(y), (w - 1) / 2, c);
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const cells = [];
    for (let i = 0; i < N; i++) if (g[i]) cells.push(i);
    const L = { i: Int32Array.from(cells), c: Uint8Array.from(cells, i => g[i]) };
    g = prev;
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 暗い下地の上では白い縁を足して部品を浮かせる
  function lift(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (const i of L.i) {
      for (const j of [i + o - 1, i + o + 1, i + o - S, i + o + S]) if (g[j] === 1) g[j] = 2;
    }
    blit(L, dx, dy);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 1, y, 1); px(x + r + 1, y, 1); px(x, y - r - 1, 1); px(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) { px(x - 1, y - 1, 2); px(x + 1, y - 1, 2); px(x - 1, y + 1, 2); px(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  const bread = (x, y, l) => 0.84 + l * 0.3 - (noise(x >> 1, y >> 1) > 0.86 ? 0.45 : 0);
  // 直角三角のサンド。斜めの断面にたまごがたっぷり
  function sand(x, y, s, seed) {
    const a = [x, y - s], b = [x + s, y], ex = 27, ey = -13;
    // 断面の位置（p: 斜辺方向, q: 奥行き）
    const at = (p, q) => [a[0] + (b[0] - a[0]) * p + ex * q, a[1] + (b[1] - a[1]) * p + ey * q];
    poly([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], 0.95, 2);
    poly([a, b, [x, y]], bread, 2);
    // 白い耳なしパンの厚み
    poly([at(0, 0), at(1, 0), at(1, 0.2), at(0, 0.2)], [0.65, 1.1], 1);
    poly([at(0, 0.82), at(1, 0.82), at(1, 1), at(0, 1)], [0.6, 1], 1);
    // ふっくらはみ出すたまごサラダ
    const up = [], down = [];
    for (let i = 0; i <= 10; i++) {
      const p = 0.02 + i * 0.096, bulge = Math.sin(i / 10 * Math.PI) * 0.06;
      up.push(at(p, 0.8 + bulge + (i % 2 ? 0.07 : -0.02)));
      down.push(at(p, 0.2 - bulge - (i % 2 ? -0.02 : 0.08)));
    }
    poly(up.concat(down.reverse()), (X, Y, l) => 0.6 + l * 0.22 + (noise(X >> 1, Y >> 1) - 0.5) * 0.5, 1);
    for (let i = 0; i < 9; i++) {
      const [X, Y] = at(0.07 + i * 0.105, 0.3 + noise(seed, i) * 0.4);
      ell(X, Y, 3.4 + noise(i, seed) * 2.4, 2.4 + noise(i, seed + 1) * 1.6, 1, 1, noise(seed + 2, i) * 3);
    }
    for (let i = 0; i < 16; i++) {
      const [X, Y] = at(0.05 + noise(seed + 3, i) * 0.9, 0.25 + noise(i, seed + 4) * 0.5);
      px(Math.round(X), Math.round(Y), 1); px(Math.round(X) + 1, Math.round(Y), 1);
    }
    stroke([[x + 3, y - s + 12], [x + 3, y - 4], [x + s - 14, y - 4]], 1, 1);
  }
  const plate = layer(() => {
    ell(78, 126, 68, 22, [0.05, 0.45]);
    ell(78, 122, 68, 22, (x, y, l) => 0.6 + l * 0.55);
    ell(78, 121, 57, 16, (x, y, l) => 1.02 - l * 0.2, 1);
  });
  const back = layer(() => sand(16, 106, 58, 5));
  const front = layer(() => sand(59, 130, 61, 19));
  const garnish = layer(() => {
    // パセリとミニトマト
    for (const [x, y, r] of [[19, 122, 7], [27, 117, 7], [29, 127, 7], [37, 122, 6]]) {
      ell(x, y, r, r - 1, (X, Y, l) => 0.12 + l * 0.66 + (noise(X, Y) - 0.5) * 0.6, 2);
    }
    ell(45, 130, 9, 8.4, (x, y, l) => l * l * 0.95, 2);
    ell(42, 127, 2.6, 1.8, 1, 0, -0.6);
    stroke([[42, 122], [45, 124], [49, 121]], 2, 1);
    stroke([[45, 124], [45, 120]], 2, 1);
  });

  function draw(f) {
    blit(plate);
    // ふっくら弾む
    const hop = t => [0, -1, -2, -3, -3, -2, -1, 0, 1, 0][t] || 0;
    lift(back, 0, hop(f % 24));
    lift(front, 0, hop((f + 14) % 24));
    lift(garnish);
    twinkle(f, 0, 58, 54, 7);
    twinkle(f, 10, 106, 86, 7);
    twinkle(f, 20, 27, 58, 5);
    twinkle(f, 30, 130, 58, 6);
    twinkle(f, 40, 78, 76, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    draw(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_egg_sandwich_mono;
},
function(){
const food_club_sandwich_mono = (() => {
  // クラブハウスサンド　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const px = (x, y, c) => { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c; };
  // 明るさ0〜1を網点の白黒へ
  const ink = (t, x, y) => (t >= 0.97 ? 2 : t <= 0.03 ? 1 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const mask = new Uint8Array(N);
  // hit は内側なら受ける光(0〜1)、外側なら -1。line は黒い輪郭の太さ
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const cells = [], lights = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const l = hit(x, y);
        if (l < 0) continue;
        mask[y * S + x] = 1; cells.push(y * S + x); lights.push(l);
      }
    }
    if (line) {
      for (const i of cells) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) {
          for (let a = -line; a <= line; a++) {
            if (a * a + b * b <= line * line + 1 && !mask[(y + b) * S + x + a]) px(x + a, y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k], x = i % S, y = (i / S) | 0;
      let t = tone;
      if (typeof t === "function") t = t(x, y, lights[k]);
      else if (typeof t !== "number") t = t[0] + (t[1] - t[0]) * lights[k];
      if (t !== null) g[i] = ink(t, x, y);
      mask[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return -1;
      return clamp((-0.5 * (u * c - v * s) - 0.6 * (u * s + v * c) + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, tone, line);
  }
  function poly(p, tone, line = 2) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1;
    }, tone, line);
  }
  // 両端が丸い棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
      if (ex * ex + ey * ey > w * w) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / w + 1) / 2);
    }, tone, line);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.ceil(cy - r - 0.3); y <= cy + r + 0.3; y++) {
      for (let x = Math.ceil(cx - r - 0.3); x <= cx + r + 0.3; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.35) px(x, y, c);
      }
    }
  }
  // 太さwの折れ線（c: 1=黒 2=白）
  function stroke(p, w, c) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (w <= 1) px(Math.round(x), Math.round(y), c);
        else if (w === 2) {
          const X = Math.round(x - 0.5), Y = Math.round(y - 0.5);
          px(X, Y, c); px(X + 1, Y, c); px(X, Y + 1, c); px(X + 1, Y + 1, c);
        } else disc(Math.round(x), Math.round(y), (w - 1) / 2, c);
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const cells = [];
    for (let i = 0; i < N; i++) if (g[i]) cells.push(i);
    const L = { i: Int32Array.from(cells), c: Uint8Array.from(cells, i => g[i]) };
    g = prev;
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 暗い下地の上では白い縁を足して部品を浮かせる
  function lift(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (const i of L.i) {
      for (const j of [i + o - 1, i + o + 1, i + o - S, i + o + S]) if (g[j] === 1) g[j] = 2;
    }
    blit(L, dx, dy);
  }
  function spark(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 1, y, 1); px(x + r + 1, y, 1); px(x, y - r - 1, 1); px(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) { px(x - 1, y - 1, 2); px(x + 1, y - 1, 2); px(x - 1, y + 1, 2); px(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  // 角の位置（d だけ下げた左・手前・右）
  const L = d => [30, 58 + d], C = d => [80, 74 + d], R = d => [128, 58 + d];
  function slab(d0, d1, tone, line = 1) {
    poly([L(d0), C(d0), C(d1), L(d1)], tone, line);
    poly([C(d0), R(d0), R(d1), C(d1)], typeof tone === "number" ? tone * 0.82 : (x, y, l) => tone(x, y, l) - 0.14, line);
  }
  // 手前の2辺に沿った点
  const edge = (p, d) => (p < 0.5 ? [30 + p * 100, 58 + p * 32 + d] : [80 + (p - 0.5) * 96, 74 - (p - 0.5) * 32 + d]);
  const crumbBread = (x, y, l) => 0.88 + l * 0.2 - (noise(x, y) > 0.9 ? 0.6 : 0);
  function toast(d) {
    slab(d, d + 9, crumbBread, 2);
    // こんがりした耳
    stroke([L(d + 1), C(d + 1), R(d + 1)], 2, 1);
    stroke([L(d + 8), C(d + 8), R(d + 8)], 2, 1);
  }
  function lettuce(d) {
    const top = [], bot = [];
    for (let i = 0; i <= 20; i++) {
      const [x, y] = edge(i / 20, d);
      top.push([x + (i - 10) * 0.5, y - (i % 2 ? 1 : 0)]);
      bot.push([x + (i - 10) * 0.55, y + 7 + (i % 2 ? 4 : -1)]);
    }
    poly(top.concat(bot.reverse()), (x, y, l) => 0.34 + l * 0.5 + Math.sin(x * 0.9 + y * 0.4) * 0.2, 1);
    for (let i = 1; i < 20; i += 2) {
      const [x, y] = edge(i / 20, d);
      stroke([[x, y + 9], [x + 1, y + 4]], 1, 2);
    }
  }
  const plate = layer(() => {
    ell(78, 126, 68, 21, [0.05, 0.45]);
    ell(78, 122, 68, 21, (x, y, l) => 0.62 + l * 0.52);
    ell(78, 121, 57, 16, (x, y, l) => 1.02 - l * 0.22, 1);
  });
  const stack = layer(() => {
    toast(51);
    // ベーコンとチーズ
    lettuce(42);
    slab(39, 44, (x, y, l) => 0.9 + l * 0.2);
    for (const p of [0.14, 0.4, 0.72]) {
      const [x, y] = edge(p, 43);
      poly([[x - 8, y - 2], [x + 8, y + (p < 0.5 ? 3 : -5)], [x + 1, y + 10]], [0.8, 1.15], 1);
      px(x, y + 3, 1); px(x + 1, y + 3, 1);
    }
    slab(32, 39, (x, y, l) => 0.22 + l * 0.2);
    for (const d of [34, 37]) {
      const p = [];
      for (let i = 0; i <= 28; i++) {
        const [x, y] = edge(i / 28, d);
        p.push([x, y + Math.sin(i * 1.5)]);
      }
      stroke(p, 1, 2);
    }
    toast(24);
    // 厚切りトマトとレタス
    slab(16, 24, 0.95);
    for (const p of [0.1, 0.31, 0.57, 0.82]) {
      const [x, y] = edge(p, 20);
      ell(x, y, 10, 5.4, (X, Y, l) => 0.04 + l * 0.42, 2, p < 0.5 ? 0.3 : -0.3);
      px(x - 3, y, 2); px(x - 2, y - 1, 2); px(x + 2, y + 1, 2); px(x + 3, y, 2); px(x + 1, y - 2, 2);
      stroke([[x - 6, y - 2], [x - 2, y - 3]], 1, 2);
    }
    lettuce(9);
    // いちばん上のトースト
    toast(0);
    poly([L(0), [78, 42], R(0), C(0)], (x, y, l) => 0.5 + l * 0.4 + (noise(x >> 1, y >> 1) - 0.5) * 0.36, 2);
    poly([[41, 58], [78, 46], [117, 58], [80, 69]], (x, y, l) => 0.72 + l * 0.4 + (noise(x, y) - 0.5) * 0.3, 0);
    for (const [a, b, c, d] of [[52, 56, 70, 62], [66, 51, 92, 60], [82, 48, 104, 55], [70, 66, 80, 69]]) stroke([[a, b], [c, d]], 2, 1);
  });
  const pick = layer(() => {
    cap(79, 56, 79, 16, 1.4, 1.4, [0.6, 1.1], 1);
    ell(79, 57, 3.4, 2, 0.05, 1);
    ell(79, 15, 3.4, 3.4, [0.2, 1.1], 2);
  });
  const sides = layer(() => {
    // きゅうりのピクルス
    for (const [x, y] of [[121, 131], [136, 123]]) {
      ell(x, y, 10, 8, (X, Y, l) => 0.08 + l * 0.4, 2);
      ell(x - 1, y - 1, 7, 5.2, (X, Y, l) => 0.7 + l * 0.4, 0);
      for (const [a, b] of [[-3, -1], [1, -3], [1, 1], [-2, 2]]) { px(x + a, y + b, 1); px(x + a + 1, y + b, 1); }
    }
    // ミニトマト
    ell(27, 128, 10, 9, (x, y, l) => l * l * 0.9, 2);
    ell(24, 125, 2.8, 2, 1, 0, -0.6);
    stroke([[27, 120], [23, 117]], 2, 1); stroke([[27, 120], [32, 117]], 2, 1); stroke([[27, 120], [27, 115]], 2, 1);
  });

  function draw(f) {
    blit(plate);
    lift(stack);
    lift(sides);
    blit(pick);
    // はためく赤い旗
    const top = [], bot = [];
    for (let i = 0; i <= 9; i++) {
      const x = 81 + i * 3, y = Math.round(Math.sin(i * 0.75 - f * Math.PI / 6) * (i / 3));
      top.push([x, 17 + y + i * 0.3]);
      bot.push([x, 35 + y - i * 0.3]);
    }
    poly(top.concat(bot.reverse()), (x, y) => (Math.sin((x - 81) * 0.75 / 3 - f * Math.PI / 6) > 0.3 ? 0.3 : 0.06), 2);
    const wy = Math.round(Math.sin(3 - f * Math.PI / 6) * 1.4);
    stroke([[93, 21 + wy], [93, 31 + wy]], 2, 2);
    stroke([[88, 26 + wy], [98, 26 + wy]], 2, 2);
    stroke([[90, 23 + wy], [96, 29 + wy]], 1, 2);
    stroke([[96, 23 + wy], [90, 29 + wy]], 1, 2);
    twinkle(f, 2, 57, 52, 7);
    twinkle(f, 14, 103, 92, 5);
    twinkle(f, 26, 46, 93, 6);
    twinkle(f, 38, 122, 40, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    draw(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_club_sandwich_mono;
}
]);
