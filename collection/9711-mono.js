window.pixelBatch("9711-mono",[
function(){
const food_melonpan_crispy_mono = (() => {
  // クッキーメロンパン　1bit 12fps 48コマ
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

  // 丸いパン。grow で上へふっくら膨らむ
  function bun(grow) {
    return layer(() => {
      const cx = 78, cy = 100, rx = 66, up = 60 + grow, down = 24;
      // 下からのぞくパン生地
      body(cx, 108, 118, t => 58 - t * t * 10, 12, (x, y, l) => 0.55 + l * 0.6 - (noise(x >> 1, y >> 1) > 0.82 ? 0.35 : 0));
      // 格子を刻んだクッキー生地
      const dome = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / (y < cy ? up : down), d = u * u + v * v;
        return d > 1 ? -1 : clamp((-0.5 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d) + 0.3) / 1.3);
      };
      shape(cx - rx, cy - up, cx + rx, cy + down, dome, (x, y, l) => {
        const u = (x - cx) / rx, v = (y - cy) / (y < cy ? up : down);
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const a = Math.atan2(u, z + 0.45), b = Math.atan2(v - 0.12, z + 0.45) * (y < cy ? 0.95 : 0.55);
        const p = (a + b) * 4.6, q = (a - b) * 4.6;
        const fp = p - Math.floor(p), fq = q - Math.floor(q);
        const edge = 0.085 + (1 - z) * 0.07;
        if (fp < edge || fq < edge) return l > 0.82 ? 0.3 : 0;
        if (fp < edge + 0.13 || fq < edge + 0.13) return 1;
        return 0.12 + l * 0.9 + (noise(x, y) - 0.5) * 0.22 - (fp > 0.82 || fq > 0.82 ? 0.2 : 0);
      }, 2);
      // ざらめ
      for (let i = 0; i < 46; i++) {
        const a = noise(i, 61) * 6.28, r = Math.sqrt(noise(i, 62)) * 0.88;
        const x = Math.round(cx + Math.cos(a) * rx * r), y = Math.round(cy - 10 - grow / 2 + Math.sin(a) * 40 * r);
        px(x, y, 2); px(x + 1, y, 2); px(x, y + 1, 2); px(x + 1, y + 1, 1); px(x + 2, y + 1, 1); px(x + 1, y + 2, 1);
      }
    });
  }
  const buns = [0, 1, 2, 3].map(bun);
  const floor = layer(() => ell(80, 134, 56, 8, (x, y) => (((x - 80) / 56) ** 2 + ((y - 134) / 8) ** 2 < 0.55 ? 0.25 : 0.5), 0));

  function draw(f) {
    blit(floor);
    const s = Math.max(0, Math.sin(f * Math.PI / 12));
    blit(buns[Math.round(s * 3)]);
    [[0, 50, 64, 8], [7, 88, 52, 7], [14, 112, 82, 8], [21, 66, 96, 6], [28, 34, 92, 6], [35, 101, 60, 7], [42, 72, 72, 8]].forEach(([at, x, y, r]) => twinkle(f, at, x, y, r));
    twinkle(f, 12, 134, 46, 8);
    twinkle(f, 36, 22, 50, 8);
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
return food_melonpan_crispy_mono;
},
function(){
const food_cream_puff_big_mono = (() => {
  // カスタードシュー　1bit 12fps 48コマ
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

  const choux = (x, y, l) => 0.12 + l * 0.86 + (noise(x >> 1, y >> 1) - 0.5) * 0.34;
  const doily = layer(() => {
    // レースペーパー
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * 6.2832;
      ell(78 + Math.cos(a) * 60, 128 + Math.sin(a) * 15, 8, 6, 1, 1);
    }
    ell(78, 128, 61, 16, 0.97, 0);
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * 6.2832, x = Math.round(78 + Math.cos(a) * 61), y = Math.round(128 + Math.sin(a) * 15);
      disc(x, y, 1, 1);
    }
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * 6.2832;
      px(Math.round(78 + Math.cos(a) * 52), Math.round(128 + Math.sin(a) * 11), 1);
    }
  });
  const bottom = layer(() => {
    // 下のシュー皮
    shape(20, 100, 136, 136, (x, y) => {
      const u = (x - 78) / 56, v = (y - 108) / (y < 108 ? 8 : 24), d = u * u + v * v;
      return d > 1 ? -1 : clamp(Math.cos((u + 0.4) * 1.2) * (1 - Math.max(0, v) * 0.45));
    }, choux, 2);
    for (const [a, b, c, d] of [[36, 122, 48, 127], [88, 127, 104, 122], [62, 129, 74, 126]]) {
      stroke([[a, b], [(a + c) / 2, b - 3], [c, d]], 1, 1);
      stroke([[a + 1, b + 1], [(a + c) / 2, b - 2], [c - 1, d + 1]], 1, 2);
    }
  });
  const cream = layer(() => {
    // バニラビーンズ入りカスタード
    blob([[18, 100], [24, 88], [40, 92], [58, 84], [78, 90], [98, 84], [116, 92], [132, 87], [140, 101], [134, 112], [122, 109], [112, 119], [99, 111], [84, 116], [70, 110], [58, 120], [46, 111], [32, 114], [22, 110]], (x, y, l) => 0.64 + l * 0.55, 2);
    for (const [a, b] of [[30, 98], [62, 96], [100, 97], [124, 96]]) {
      stroke([[a - 5, b + 2], [a - 1, b - 3], [a + 6, b - 4]], 2, 2);
      stroke([[a - 2, b + 7], [a + 5, b + 5], [a + 9, b + 1]], 1, 1);
    }
    for (let i = 0; i < 64; i++) {
      const x = Math.round(26 + noise(i, 71) * 106), y = Math.round(92 + noise(i, 72) * 20);
      if (g[y * S + x]) { px(x, y, 1); if (i % 3 === 0) px(x + 1, y, 1); }
    }
  });
  const top = layer(() => {
    // ごつごつ焼けた上のシュー皮
    blob([[24, 80], [28, 62], [44, 46], [64, 38], [86, 37], [108, 44], [124, 58], [134, 76], [128, 88], [106, 92], [84, 88], [60, 92], [38, 90]], (x, y, l) => 0.06 + l * 0.82 + (noise(x >> 1, y >> 1) - 0.5) * 0.36, 2);
    for (const [x, y, rx, ry] of [[46, 66, 19, 15], [103, 62, 20, 15], [73, 52, 24, 15], [121, 76, 12, 10], [78, 76, 19, 11], [39, 80, 13, 9]]) {
      ell(x, y, rx, ry, choux, 1);
      arc(x, y, rx - 3, ry - 3, 3.4, 4.7, 2, 2);
    }
    // ひび割れ
    for (const p of [[[56, 58], [62, 66], [60, 74], [66, 82]], [[92, 50], [88, 60], [93, 69], [98, 80]], [[108, 76], [112, 84]], [[30, 72], [38, 70], [44, 74]]]) {
      stroke(p, 2, 1);
      stroke(p.map(q => [q[0] + 2, q[1] + 1]), 1, 2);
    }
    // 粉砂糖
    for (let i = 0; i < 80; i++) {
      const x = Math.round(42 + noise(i, 81) * 72), y = Math.round(40 + noise(i, 82) * 24);
      if (g[y * S + x]) { px(x, y, 2); if (i % 4 === 0) { px(x + 1, y, 2); px(x, y + 1, 2); } }
    }
  });

  function draw(f) {
    blit(doily);
    blit(bottom);
    // ぷるんと揺れるクリーム
    const a = f * Math.PI / 12;
    blit(cream, 0, Math.round(Math.sin(a) * 1.4));
    blit(top, 0, Math.round(Math.sin(a - 0.9) * 1.4) - 1);
    // とろりと光る艶
    const k = (f % 24) * 5;
    stroke([[24 + k, 104], [28 + k, 98]], 2, 2);
    twinkle(f, 0, 46, 99, 6);
    twinkle(f, 12, 112, 100, 7);
    twinkle(f, 24, 58, 44, 6);
    twinkle(f, 36, 134, 44, 7);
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
return food_cream_puff_big_mono;
},
function(){
const food_strawberry_short_mono = (() => {
  // 苺のホールケーキ　1bit 12fps 48コマ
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

  const whip = (x, y, l) => 0.62 + l * 0.55;
  // 苺（ヘタ・種・つや）
  function berry(x, y) {
    blob([[x - 9, y - 5], [x - 6, y - 10], [x, y - 9], [x + 6, y - 10], [x + 9, y - 5], [x + 6, y + 4], [x, y + 11], [x - 6, y + 4]], (X, Y, l) => 0.1 + l * 0.66, 2);
    for (const [a, b] of [[-4, -3], [2, -4], [6, -1], [-1, 1], [4, 3], [-5, 2], [0, 6]]) { px(x + a, y + b, 2); px(x + a, y + b + 1, 1); }
    stroke([[x - 6, y - 5], [x - 5, y - 1]], 2, 2);
    poly([[x - 8, y - 9], [x - 3, y - 10], [x - 4, y - 14], [x, y - 11], [x + 4, y - 15], [x + 3, y - 10], [x + 8, y - 9], [x + 2, y - 7], [x, y - 5], [x - 3, y - 7]], [0.4, 1.05], 1);
  }
  // しぼったクリーム
  function swirl(x, y) {
    ell(x, y, 9, 6, whip, 2);
    ell(x, y - 4, 6, 4, whip, 1);
    ell(x + 1, y - 8, 2.6, 2.6, 1, 1);
    arc(x, y - 1, 6, 3, 0.5, 2.4, 1, 1);
  }
  const stand = layer(() => {
    ell(78, 130, 68, 18, [0.05, 0.45]);
    ell(78, 126, 68, 18, (x, y, l) => 0.55 + l * 0.55);
    ell(78, 125, 60, 14, (x, y, l) => 0.98 - l * 0.18, 1);
  });
  const cake = layer(() => {
    body(78, 80, 112, () => 52, 17, (x, y, l) => 0.34 + l * 0.82);
    // 側面の飾りしぼり
    for (let i = -2; i <= 2; i++) {
      const x = 78 + i * 21, dy = Math.round(Math.sqrt(1 - (i * 21 / 56) ** 2) * 15);
      arc(x, 91 + dy, 10, 8, 0.2, 2.94, 2, 1);
      disc(x + 10, 92 + dy, 2, 1); px(x + 10, 92 + dy, 2);
      disc(x, 104 + dy, 3, 1); disc(x, 104 + dy, 2, 2); px(x + 1, 105 + dy, 1);
    }
    ell(78, 80, 52, 18, (x, y, l) => 0.84 + l * 0.3);
    arc(78, 80, 42, 13, 0.3, 2.85, 1, 1);
    // 下の縁の玉しぼり
    for (let i = 0; i <= 14; i++) {
      const a = 0.02 + i / 14 * 3.1;
      ell(78 + Math.cos(a) * 52, 112 + Math.sin(a) * 17, 5, 4.6, whip, 2);
    }
  });
  const crown = layer(() => {
    // 奥三つ・手前四つの冠
    for (const [x, y] of [[54, 62], [78, 58], [102, 62]]) { swirl(x, y + 11); berry(x, y); }
    for (const [x, y] of [[40, 77], [115, 77]]) { swirl(x, y + 10); berry(x, y); }
    for (const [x, y] of [[65, 85], [91, 85]]) { swirl(x, y + 9); berry(x, y); }
    // ミントの葉
    for (const [x, y, a] of [[84, 72, -0.5], [72, 72, 0.5]]) {
      ell(x, y, 7, 3.6, [0.35, 1], 2, a);
      stroke([[x - 5, y - a * 5], [x + 5, y + a * 5]], 1, 1);
    }
  });

  function draw(f) {
    blit(stand);
    blit(cake);
    blit(crown);
    [[0, 39, 70, 7], [6, 87, 78, 7], [12, 78, 46, 8], [18, 51, 54, 5], [24, 111, 70, 7], [30, 63, 78, 7], [36, 99, 54, 6], [42, 78, 66, 5]].forEach(([at, x, y, r]) => twinkle(f, at, x, y, r));
    // 幸せの光の粒
    [[24, 48], [130, 42], [46, 28], [108, 26], [138, 86], [18, 90]].forEach(([x, y], i) => {
      const t = (f + i * 8) % 24;
      if (t < 16) spark(x, y - (t >> 2), [2, 3, 4, 5, 6, 6, 5, 4, 3, 2, 2, 2, 2, 2, 2, 2][t]);
    });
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
return food_strawberry_short_mono;
},
function(){
const food_pancake_butter_mono = (() => {
  // 二段バターパンケーキ　1bit 12fps 48コマ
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

  const syrup = (x, y, l) => l * 0.1;
  // 厚みのある一枚。側面は明るく、焼き面はこんがり
  function cake(y, rx) {
    body(78, y, y + 15, t => rx + Math.sin(t * 3.14) * 3, 18, (x, Y, l) => 0.5 + l * 0.64 + (noise(x >> 1, Y >> 1) - 0.5) * 0.24);
    ell(78, y, rx, 18, (x, Y, l) => {
      const d = Math.hypot((x - 78) / rx, (Y - y) / 18);
      return d > 0.86 ? 0.16 + l * 0.36 : 0.36 + l * 0.6 + (noise(x >> 1, Y >> 1) - 0.5) * 0.34;
    }, 1);
  }
  const plate = layer(() => {
    ell(78, 128, 68, 20, [0.05, 0.45]);
    ell(78, 124, 68, 20, (x, y, l) => 0.6 + l * 0.55);
    ell(78, 123, 59, 16, (x, y, l) => 1.0 - l * 0.2, 1);
  });
  const stack = layer(() => {
    cake(104, 51);
    cake(82, 50);
    // とろける蜜
    blob([[38, 80], [50, 70], [72, 68], [100, 70], [118, 79], [115, 89], [108, 90], [107, 110], [104, 114], [100, 108], [99, 93], [88, 97], [86, 104], [82, 105], [79, 96], [66, 95], [55, 92], [53, 118], [49, 123], [45, 118], [44, 90], [37, 87]], syrup, 2);
    blob([[108, 122], [120, 119], [126, 124], [114, 129], [102, 126]], syrup, 1);
    stroke([[43, 82], [48, 76], [58, 73]], 3, 2);
    stroke([[48, 92], [48, 113]], 2, 2);
    stroke([[103, 92], [103, 104]], 1, 2);
    stroke([[83, 97], [83, 101]], 1, 2);
    stroke([[92, 91], [104, 87], [111, 82]], 2, 2);
    stroke([[109, 123], [114, 122]], 1, 2);
    px(49, 119, 2); px(104, 109, 2);
  });
  const butter = layer(() => {
    // とけかけた四角いバター
    blob([[56, 74], [66, 68], [86, 69], [101, 75], [92, 82], [78, 86], [64, 81]], [0.75, 1.15], 1);
    cube(78, 66, 17, 11, [(x, y, l) => 0.92 + l * 0.2, (x, y, l) => 0.62 + l * 0.3, (x, y, l) => 0.36 + l * 0.25], 2);
    stroke([[66, 66], [78, 60], [88, 65]], 1, 1);
    stroke([[69, 66], [78, 62]], 1, 2);
  });
  const shine = layer(() => {
    blob([[38, 80], [60, 69], [100, 70], [118, 80], [100, 92], [60, 92]], 0.5, 0);
  });

  function draw(f) {
    blit(plate);
    blit(stack);
    gloss(shine, (f * 4) % 192 + 50, 8);
    lift(butter);
    // 蜜のしずくが落ちる
    const t = f % 24;
    if (t < 12) {
      const y = 122 + Math.round(t * t * 0.09);
      disc(49, y, 3, 1); px(48, y - 1, 2);
      stroke([[49, y - 5], [49, y - 2]], 1, 1);
    } else if (t < 18) {
      const k = t - 11;
      arc(49, 134, 3 + k, 1 + k / 3, 0, 6.2832, 1, 1);
    }
    steam(48, 56, 40, f, 0);
    steam(79, 48, 34, f, 2);
    steam(110, 56, 40, f, 4);
    twinkle(f, 4, 64, 64, 6);
    twinkle(f, 20, 100, 74, 7);
    twinkle(f, 36, 46, 79, 5);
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
return food_pancake_butter_mono;
},
function(){
const food_dango_sanshoku_mono = (() => {
  // 三色花見だんご　1bit 12fps 48コマ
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

  const R = 26;
  function dango(x, y, tone, extra) {
    return layer(() => {
      ell(x, y, R, R - 1, tone, 2);
      extra(x, y);
      ell(x - 10, y - 12, 6, 4, 1, 0, -0.65);
      disc(x - 15, y - 3, 1.5, 2);
      arc(x, y, R - 4, R - 5, 0.35, 1.35, 2, 2);
    });
  }
  const skewer = layer(() => {
    cap(20, 137, 136, 21, 3.4, 3, [0.4, 1.1], 2);
    stroke([[22, 137], [36, 123]], 1, 1);
    stroke([[122, 36], [134, 24]], 1, 1);
    // 持ち手の結び目
    cap(23, 130, 29, 136, 2.4, 2.4, 0.2, 1);
  });
  const balls = [
    // よもぎ
    dango(48, 108, (x, y, l) => l * 0.72 + (noise(x >> 1, y >> 1) - 0.5) * 0.3, (x, y) => {
      for (let i = 0; i < 42; i++) {
        const a = noise(i, 91) * 6.28, r = Math.sqrt(noise(i, 92)) * (R - 5);
        const X = Math.round(x + Math.cos(a) * r), Y = Math.round(y + Math.sin(a) * r);
        px(X, Y, 1); px(X + 1, Y, 1); if (i % 2) px(X, Y + 1, 1); else px(X, Y - 1, 2);
      }
    }),
    // 白
    dango(78, 78, (x, y, l) => 0.55 + l * 0.66, () => {}),
    // 桜色（水玉の網点）
    dango(108, 48, (x, y, l) => {
      const dot = (x % 4 < 2) && ((y + (x % 8 < 4 ? 0 : 2)) % 4 < 2);
      return l > 0.66 ? (l > 0.82 ? 1 : 0.82) : dot ? (l > 0.3 ? 0 : 0.05) : 0.25 + l * 1.1;
    }, () => {})
  ];
  const petal = (x, y, a) => {
    const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    poly([at(-7, 0), at(-3, -4), at(3, -5), at(7, -3), at(4, 0), at(7, 3), at(3, 5), at(-3, 4)], [0.6, 1.15], 1);
    stroke([at(-5, 0), at(1, 0)], 1, 1);
  };

  function draw(f) {
    blit(skewer);
    // もちもち揺れる
    balls.forEach((L, i) => {
      const s = Math.round(Math.sin(f * Math.PI / 12 - i * 1.6) * 1.7);
      blit(L, s, s);
    });
    // 舞う花びら（48コマで一巡）
    [[24, 30, 0], [44, 64, 16], [124, 92, 8], [104, 116, 30], [46, 30, 36]].forEach(([x, y, d], i) => {
      const t = (f + d) % 48;
      if (t < 40) {
        const p = t / 40;
        petal(Math.round(x + Math.sin(p * 6.28 + i) * 5), Math.round(y - 12 + p * 30), p * 4 + i * 1.3);
      }
    });
    twinkle(f, 3, 98, 36, 7);
    twinkle(f, 19, 68, 66, 6);
    twinkle(f, 35, 38, 96, 7);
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
return food_dango_sanshoku_mono;
},
function(){
const drink_hot_coffee_cup_mono = (() => {
  // ホットコーヒー　1bit 12fps 48コマ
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

  const china = (x, y, l) => 0.34 + l * 0.82;
  const coaster = layer(() => {
    // 木のコースター
    ell(74, 133, 64, 15, [0.02, 0.35]);
    ell(74, 128, 64, 15, (x, y, l) => {
      const r = Math.hypot((x - 60) / 4, y - 129) + Math.sin(x * 0.09) * 1.5;
      return r % 5 < 1 ? 0.06 : 0.34 + l * 0.5;
    });
  });
  const mug = layer(() => {
    // 持ち手
    arc(108, 92, 24, 23, -1.5, 1.6, 15, 1);
    arc(108, 92, 24, 23, -1.5, 1.6, 9, 2);
    arc(108, 92, 27, 26, -0.1, 1.45, 2, 1);
    body(69, 66, 119, t => 43 - t * t * 5, 11, china);
    // 帯とハート
    shape(24, 82, 114, 118, (x, y) => {
      const t = (y - 66) / 53, w = 43 - t * t * 5, u = (x - 69) / w;
      if (Math.abs(u) > 1) return -1;
      const v = y - Math.round(Math.sqrt(1 - u * u) * 10);
      return v >= 80 && v <= 101 ? clamp(Math.cos((u + 0.42) * 1.15)) : -1;
    }, (x, y, l) => ((x + y) % 4 === 0 || (x - y + 156) % 4 === 0 ? 0 : 0.08 + l * 0.6), 1);
    blob([[69, 96], [78, 90], [81, 95], [80, 101], [69, 112], [58, 101], [57, 95], [60, 90]], 1, 2);
    stroke([[61, 96], [62, 100], [66, 105]], 1, 1);
    stroke([[31, 80], [32, 94], [35, 112]], 3, 2);
    // 口と珈琲
    ell(69, 66, 43, 14, (x, y, l) => 0.8 + l * 0.35);
    ell(69, 67, 37, 10, (x, y) => (y < 63 ? 0.22 : 0.03), 2);
    arc(69, 67, 30, 7, 0.25, 1.5, 2, 2);
    arc(69, 67, 31, 7, 3.5, 4.3, 1, 2);
  });
  // コーヒー豆
  const beans = layer(() => {
    for (const [x, y, a] of [[118, 132, -0.5], [133, 122, 0.7], [134, 137, 0.15]]) {
      ell(x, y, 10, 7.4, (X, Y, l) => 0.04 + l * 0.58, 2, a);
      const c = Math.cos(a), s = Math.sin(a);
      stroke([[x - 7 * c, y - 7 * s], [x - 2 * c + 2 * s, y - 2 * s - 2 * c], [x + 2 * c - 2 * s, y + 2 * s + 2 * c], [x + 7 * c, y + 7 * s]], 2, 1);
      stroke([[x - 5 * c - s, y - 5 * s + c - 1], [x - 2 * c + 3 * s - 1, y - 2 * s - 3 * c]], 1, 2);
    }
  });

  function draw(f) {
    blit(coaster);
    blit(mug);
    lift(beans);
    // 珈琲面の泡と揺れるつや
    const a = f * Math.PI / 24;
    const bx = 69 + Math.round(Math.cos(a) * 17), by = 68 + Math.round(Math.sin(a) * 4);
    disc(bx, by, 1.5, 2); px(bx + 4, by + 1, 2); px(bx - 3, by - 2, 2);
    stroke([[50 + Math.round(Math.sin(a * 2) * 4), 64], [62 + Math.round(Math.sin(a * 2) * 4), 62]], 1, 2);
    steam(52, 50, 34, f, 0);
    steam(70, 46, 34, f, 2);
    steam(88, 50, 34, f, 4);
    twinkle(f, 10, 36, 78, 7);
    twinkle(f, 34, 104, 66, 6);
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
return drink_hot_coffee_cup_mono;
},
function(){
const drink_cafe_au_lait_mono = (() => {
  // カフェオレボウル　1bit 12fps 48コマ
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

  const half = t => 64 * Math.sqrt(1 - t * t * 0.74);
  const pottery = (x, y, l) => 0.3 + l * 0.84 - (noise(x, y) > 0.95 ? 0.5 : 0);
  const mat = layer(() => {
    // 麻のコースター
    ell(78, 134, 60, 13, [0.02, 0.35]);
    ell(78, 130, 60, 13, (x, y, l) => ((x % 4 < 2) !== (y % 4 < 2) ? 0.25 + l * 0.35 : 0.7 + l * 0.45));
  });
  const bowl = layer(() => {
    body(78, 123, 132, t => 30 - t * 1.5, 6, pottery);
    body(78, 76, 120, half, 9, pottery);
    // 胴の藍色の帯と模様
    const bandY = (x, t) => {
      const w = half(t), u = (x - 78) / w;
      return 76 + t * 44 + 9 * Math.sqrt(Math.max(0, 1 - u * u));
    };
    for (const [t, thick] of [[0.38, 2], [0.72, 2]]) {
      const p = [];
      for (let x = 78 - Math.floor(half(t)) + 2; x <= 78 + half(t) - 2; x += 3) p.push([x, bandY(x, t)]);
      stroke(p, thick, 1);
    }
    for (let x = 30; x <= 126; x += 8) {
      const y = Math.round(bandY(x, 0.55));
      poly([[x, y - 5], [x + 3, y], [x, y + 5], [x - 3, y]], x < 100 ? 0.1 : 0, 0);
      px(x, y, 2);
    }
    stroke([[21, 88], [26, 104], [36, 116]], 3, 2);
    // 口
    ell(78, 76, 65, 23, (x, y, l) => 0.72 + l * 0.42);
    ell(78, 77, 59, 19, (x, y) => (y < 66 ? 0.2 : 0.42 + (noise(x, y) - 0.5) * 0.3), 2);
    // ふわふわの泡
    blob([[28, 78], [38, 66], [56, 64], [76, 60], [98, 63], [116, 67], [128, 78], [116, 89], [96, 93], [76, 94], [54, 92], [38, 87]], (x, y, l) => 0.72 + l * 0.42 + (noise(x >> 1, y >> 1) - 0.5) * 0.28, 1);
    // ラテアートのハート
    blob([[78, 69], [87, 64], [98, 67], [99, 74], [90, 82], [78, 89], [66, 82], [57, 74], [58, 67], [69, 64]], (x, y, l) => 0.34 + l * 0.22, 1);
    blob([[78, 73], [85, 69], [92, 71], [91, 76], [78, 85], [65, 76], [64, 71], [71, 69]], 1, 0);
    stroke([[78, 74], [78, 83]], 1, 1);
    for (const [x, y, r] of [[44, 73, 3], [50, 81, 2], [41, 81, 1.6], [112, 76, 3], [105, 85, 2], [117, 83, 1.6], [60, 88, 1.8], [100, 66, 1.8]]) {
      disc(x, y, r + 1, 1); disc(x, y, r, 2); px(x + 1, y + 1, 1);
    }
  });

  function draw(f) {
    blit(mat);
    blit(bowl);
    // はじけては生まれる泡
    [[34, 77, 0], [108, 70, 8], [87, 89, 16], [52, 68, 4]].forEach(([x, y, d]) => {
      const t = (f + d) % 24;
      if (t < 16) {
        const r = 1 + Math.floor(t / 6);
        disc(x, y, r + 1, 1); disc(x, y, r, 2); px(x + r - 1, y + r - 1, 1);
      } else if (t < 19) {
        const k = t - 13;
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) px(x + a * k, y + b * (k - 1), 1);
      }
    });
    steam(52, 54, 34, f, 1);
    steam(78, 48, 32, f, 3);
    steam(104, 54, 34, f, 5);
    twinkle(f, 12, 30, 92, 7);
    twinkle(f, 36, 126, 72, 5);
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
return drink_cafe_au_lait_mono;
},
function(){
const drink_green_tea_hot_mono = (() => {
  // 熱い緑茶の湯呑み　1bit 12fps 48コマ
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

  const half = t => 39 - t * t * 4;
  const chataku = layer(() => {
    // 漆の茶托
    ell(72, 130, 62, 17, [0, 0.25]);
    ell(72, 125, 62, 17, (x, y, l) => 0.04 + l * 0.52);
    ell(72, 125, 50, 12, (x, y, l) => ((y + Math.round(Math.sin(x / 9) * 2)) % 4 === 0 ? 0.55 : 0.1), 1);
    arc(72, 125, 56, 14.5, 2.1, 3.9, 2, 2);
    arc(72, 125, 56, 14.5, 0.4, 1.2, 1, 2);
  });
  const cup = layer(() => {
    body(72, 58, 116, half, 10, (x, y, l) => 0.36 + l * 0.82);
    // 胴の青海波
    shape(30, 90, 114, 126, (x, y) => {
      const w = half(clamp((y - 58) / 58)), u = (x - 72) / w;
      if (Math.abs(u) >= 1) return -1;
      const v = y - Math.round(Math.sqrt(1 - u * u) * 9);
      return v >= 89 && v <= 110 ? clamp(Math.cos((u + 0.42) * 1.15)) : -1;
    }, (x, y, l) => {
      const u = (x - 72) / 39, v = y - Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 9);
      const row = Math.floor(v / 6);
      for (let r = row; r <= row + 1; r++) {
        const o = (r & 1) * 7, cx = Math.floor((x + o) / 14) * 14 + 7 - o, d = Math.hypot(x - cx, (v - r * 6 - 2) * 1.2);
        if (d < 8.4) return d > 6.6 || (d > 2.8 && d < 4.4) ? (l > 0.3 ? 1 : 0.6) : l * 0.2;
      }
      return l * 0.2;
    }, 1);
    stroke([[39, 66], [39, 82]], 3, 2);
    stroke([[40, 86], [40, 90]], 3, 2);
    // 口と煎茶
    ell(72, 58, 39, 13, (x, y, l) => 0.82 + l * 0.35);
    ell(72, 59, 34, 9.5, (x, y) => (y < 54 ? 0.2 : x < 58 ? 0.72 : x < 86 ? 0.58 : 0.44), 2);
    arc(72, 59, 24, 5.5, 0.6, 1.9, 1, 2);
    arc(72, 59, 15, 3.4, 3.5, 4.8, 1, 2);
  });
  const leaves = layer(() => {
    // 茶葉
    for (const [a, b, mx, my] of [[[106, 139], [142, 122], 120, 121], [[110, 138], [141, 138], 126, 130]]) {
      const nx = a[0] + b[0] - mx, ny = a[1] + b[1] - my;
      blob([a, [(a[0] + mx) / 2 - 1, (a[1] + my) / 2 - 1], [mx, my], [(mx + b[0]) / 2, (my + b[1]) / 2 - 1], b, [(b[0] + nx) / 2 + 1, (b[1] + ny) / 2], [nx, ny], [(a[0] + nx) / 2, (a[1] + ny) / 2 + 1]], (x, y, l) => 0.14 + l * 0.62, 2);
      stroke([a, b], 1, 1);
      stroke([[a[0] + 4, a[1] - 3], [b[0] - 4, b[1] - 1]], 1, 2);
      for (let k = 1; k < 4; k++) {
        const x = a[0] + (b[0] - a[0]) * k / 4, y = a[1] + (b[1] - a[1]) * k / 4;
        stroke([[x, y], [x + 3, y - 5]], 1, 1);
        stroke([[x, y], [x + 5, y + 2]], 1, 1);
      }
    }
  });

  function draw(f) {
    blit(chataku);
    blit(cup);
    lift(leaves);
    // ぷかりと浮かぶ茶柱
    const bob = Math.round(Math.sin(f * Math.PI / 12) * 1.3);
    cap(70, 61 + bob, 75, 52 + bob, 1.6, 1.4, [0.1, 0.6], 1);
    px(74, 53 + bob, 2);
    arc(72, 61, 8 + bob, 2 + bob / 2, 0.1, 3.0, 1, 1);
    // 茶面のきらめき
    twinkle(f, 0, 58, 59, 6);
    twinkle(f, 24, 90, 60, 5);
    steam(52, 44, 30, f, 0);
    steam(72, 40, 28, f, 2);
    steam(92, 44, 30, f, 4);
    twinkle(f, 12, 47, 72, 7);
    twinkle(f, 36, 121, 129, 6);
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
return drink_green_tea_hot_mono;
},
function(){
const drink_black_tea_lemon_mono = (() => {
  // ホットレモンティー　1bit 12fps 48コマ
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

  const china = (x, y, l) => 0.38 + l * 0.82;
  const saucer = layer(() => {
    ell(76, 128, 68, 19, [0.05, 0.5]);
    ell(76, 123, 68, 19, (x, y, l) => 0.6 + l * 0.55);
    // 金の二重線
    arc(76, 123, 62, 15.5, 0, 6.2832, 2, 1);
    arc(76, 123, 56, 13, 0, 6.2832, 1, 1);
    ell(73, 122, 34, 8, (x, y, l) => 0.98 - l * 0.3, 1);
  });
  const half = t => 49 * Math.sqrt(1 - t * t * 0.76);
  const cup = layer(() => {
    // 持ち手
    arc(114, 87, 22, 18, -1.6, 1.9, 11, 1);
    arc(114, 87, 22, 18, -1.6, 1.9, 5, 2);
    body(72, 113, 118, () => 23, 5, china);
    body(72, 70, 110, half, 7, china);
    // 小花の模様
    for (const [x, y, r] of [[44, 98, 6], [72, 108, 6], [99, 98, 6], [58, 111, 3.4], [87, 112, 3.4]]) {
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * 6.2832 - 1.57;
        ell(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.5, r * 0.5, 0.66, 1);
      }
      disc(x, y, r * 0.34, 1);
      px(x, y, 2);
    }
    for (const [x, y, a] of [[55, 101, 0.5], [86, 101, -0.5], [31, 93, -0.6], [112, 93, 0.6]]) ell(x, y, 5, 2.4, 0.3, 1, a);
    stroke([[27, 78], [31, 94], [41, 107]], 2, 2);
    // 口と紅茶
    ell(72, 70, 50, 17, (x, y, l) => 0.84 + l * 0.34);
    arc(72, 70, 47, 15, 0, 6.2832, 1, 1);
    ell(72, 71, 43, 12.5, (x, y) => (y < 64 ? 0.08 : 0.22 + clamp((x - 36) / 90) * 0.2), 2);
    arc(72, 71, 37, 9, 2.1, 3.3, 2, 2);
    arc(72, 71, 37, 9, 0.4, 1.0, 1, 2);
  });
  // 揺れるレモンの輪切り
  const lemons = [-0.16, 0, 0.16].map(a => layer(() => {
    const x = 83, y = 71, c = Math.cos(a), s = Math.sin(a);
    const at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    ell(x, y, 23, 10, (X, Y) => ((X + Y) % 2 && (X % 4 === 0) ? 0 : 0.7), 2, a);
    ell(x, y, 19.5, 8, 1, 1, a);
    ell(x, y, 17, 6.6, (X, Y, l) => 0.2 + l * 0.36, 0, a);
    for (let i = 0; i < 8; i++) {
      const t = i / 8 * 6.2832 + 0.2;
      stroke([at(0, 0), at(Math.cos(t) * 17, Math.sin(t) * 6.6)], 2, 2);
    }
    disc(x, y, 2, 2); px(x, y, 1);
  }));
  const spoon = layer(() => {
    cap(14, 132, 42, 139, 2, 2.6, [0.4, 1.1], 2);
    ell(51, 141, 11, 5.4, (x, y, l) => 0.3 + l * 0.8, 2, 0.15);
    ell(52, 141, 6.4, 2.8, (x, y, l) => 0.95 - l * 0.6, 0, 0.15);
    disc(14, 132, 3, 1); disc(14, 132, 1.6, 2);
  });

  function draw(f) {
    blit(saucer);
    blit(cup);
    const s = Math.sin(f * Math.PI / 12);
    lift(lemons[1 + Math.round(s)], Math.round(Math.sin(f * Math.PI / 24) * 2), Math.round(s * 0.9));
    lift(spoon);
    steam(48, 52, 34, f, 0);
    steam(70, 48, 34, f, 2);
    steam(94, 52, 34, f, 4);
    twinkle(f, 6, 46, 72, 6);
    twinkle(f, 22, 34, 90, 7);
    twinkle(f, 38, 130, 120, 6);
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
return drink_black_tea_lemon_mono;
},
function(){
const drink_strawberry_smoothie_mono = (() => {
  // いちごスムージー　1bit 12fps 48コマ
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

  const half = t => 39 - t * 11;
  const coaster = layer(() => {
    ell(76, 135, 48, 12, [0.02, 0.35]);
    ell(76, 131, 48, 12, (x, y, l) => ((x * 2 + y * 5) % 19 < 3 ? 0.06 : 0.36 + l * 0.52));
  });
  const glass = layer(() => {
    body(76, 62, 127, half, 7, (x, y, l) => 0.8 + l * 0.3);
    // ベリーのスムージー
    shape(40, 68, 112, 133, (x, y) => {
      const w = half(clamp((y - 62) / 65)) - 3.5, u = (x - 76) / w;
      if (Math.abs(u) > 1 || y < 70 + Math.sqrt(1 - u * u) * 8 || y > 123 + Math.sqrt(1 - u * u) * 7) return -1;
      return clamp(Math.cos((u + 0.42) * 1.15));
    }, (x, y, l) => {
      const swirl = Math.sin(y * 0.23 - x * 0.1 + Math.sin(x * 0.09) * 1.1);
      if (swirl > 0.86) return 0.55 + l * 0.6;
      return 0.16 + l * 0.54 + (noise(x >> 1, y >> 1) > 0.9 ? -0.3 : 0);
    }, 1);
    // 果肉のつぶ
    for (let i = 0; i < 30; i++) {
      const x = Math.round(52 + noise(i, 101) * 48), y = Math.round(84 + noise(i, 102) * 42);
      px(x, y, 2); px(x + 1, y, 2); px(x + 1, y + 1, 1);
    }
    // ガラスのつや
    stroke([[43, 72], [47, 100], [50, 120]], 3, 2);
    stroke([[50, 78], [52, 92]], 1, 2);
    stroke([[105, 80], [101, 106]], 1, 2);
    arc(76, 126, 25, 6, 0.3, 2.85, 1, 2);
    ell(76, 62, 41, 10, (x, y, l) => 0.78 + l * 0.4);
  });
  const whip = layer(() => {
    // ホイップの渦
    const tone = (x, y, l) => 0.55 + l * 0.66;
    ell(76, 58, 36, 11, tone, 2);
    ell(78, 50, 29, 10, tone, 2);
    ell(75, 41, 21, 9, tone, 2);
    blob([[65, 34], [70, 28], [78, 27], [83, 22], [90, 20], [87, 27], [89, 33], [80, 38], [70, 37]], tone, 2);
    for (const [p, w] of [[[[46, 57], [62, 63], [86, 63], [104, 56]], 1], [[[55, 48], [70, 54], [90, 53], [102, 46]], 1], [[[60, 39], [72, 44], [86, 42], [92, 37]], 1], [[[70, 32], [78, 33], [85, 27]], 1]]) stroke(p, w, 1);
    stroke([[48, 55], [52, 52], [58, 51]], 2, 2);
    stroke([[59, 43], [62, 40], [67, 39]], 2, 2);
  });
  const straw = layer(() => {
    cap(95, 58, 118, 15, 4.6, 4.6, (x, y, l) => ((((x * 2 + y * 3) % 17) + 17) % 17 < 9 ? 0.06 + l * 0.3 : 0.6 + l * 0.6), 2);
    ell(118, 14, 4.6, 2.6, 0.04, 1, 0.5);
    ell(94, 59, 10, 4, (x, y, l) => 0.55 + l * 0.6, 1);
  });
  const berry = layer(() => {
    blob([[25, 50], [32, 42], [43, 45], [54, 42], [60, 50], [56, 62], [45, 74], [34, 66]], (x, y, l) => 0.06 + l * 0.66, 2);
    for (const [a, b] of [[32, 52], [39, 55], [48, 52], [54, 56], [36, 62], [46, 62], [42, 68], [51, 60]]) { px(a, b, 2); px(a, b + 1, 1); }
    stroke([[30, 52], [31, 58], [35, 63]], 2, 2);
    poly([[29, 45], [37, 43], [33, 34], [42, 40], [46, 31], [48, 41], [58, 38], [52, 45], [58, 50], [47, 47], [43, 51], [39, 46]], [0.35, 1.05], 1);
  });
  // 表面を伝う水滴
  function drop(x, y) {
    disc(x, y, 3, 1);
    stroke([[x, y - 5], [x, y - 3]], 1, 1);
    disc(x, y, 2, 2);
    px(x + 1, y + 1, 1); px(x, y + 1, 1);
  }

  function draw(f) {
    blit(coaster);
    blit(glass);
    blit(whip);
    blit(straw);
    lift(berry);
    [[57, 84, 0], [96, 92, 16], [68, 102, 32]].forEach(([x, y, d]) => {
      const t = (f + d) % 48;
      if (t < 40) drop(x, y + Math.round(t < 16 ? t * 0.15 : 2.4 + (t - 16) * (t - 16) * 0.04));
    });
    for (const [x, y] of [[88, 80], [62, 118], [100, 74]]) drop(x, y);
    twinkle(f, 0, 62, 46, 7);
    twinkle(f, 12, 38, 54, 6);
    twinkle(f, 24, 92, 52, 6);
    twinkle(f, 36, 49, 94, 7);
    twinkle(f, 18, 134, 40, 7);
    twinkle(f, 42, 22, 90, 6);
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
return drink_strawberry_smoothie_mono;
}
]);
