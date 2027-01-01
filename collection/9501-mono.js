window.pixelBatch("9501-mono",[
function(){
const ui_mic_voice_mono = (() => {
  const S = 156, N = S * S, LO = 8, HI = 147;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const val = (t, x, y, a, b) => (typeof t === "function" ? t(x, y, a, b) : t);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (discs[r] = o);
  }
  const msk = new Uint8Array(N), ids = new Int32Array(N), cols = new Uint8Array(N);
  let count = 0;
  function add(x, y, d) {
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1;
    ids[count] = i;
    cols[count++] = ink(d, x, y);
  }
  // 集めた面の外側に黒い輪郭を付けてから塗る
  function finish(line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = ids[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X >= LO && Y >= LO && X <= HI && Y <= HI && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < count; n++) { g[ids[n]] = cols[n]; msk[ids[n]] = 0; }
    count = 0;
  }
  // fn は黒の濃さ 0..1 を返し、形の外では -1
  function shape(x0, y0, x1, y1, fn, line = 2.5) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = fn(x, y);
        if (d >= 0) add(x, y, d);
      }
    }
    finish(line);
  }
  function poly(p, tone, line = 2.5) {
    let top = 999, bot = -999;
    for (const q of p) { if (q[1] < top) top = q[1]; if (q[1] > bot) bot = q[1]; }
    const ya = Math.max(LO, Math.round(top)), yb = Math.min(HI, Math.round(bot));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const s = Math.min(bot - 0.01, Math.max(top + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xb = Math.min(HI, Math.round(xs[i + 1]));
        for (let x = Math.max(LO, Math.round(xs[i])); x <= xb; x++) {
          const d = val(tone, x, y);
          if (d >= 0) add(x, y, d);
        }
      }
    }
    finish(line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2.5) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return u * u + v * v > 1.02 ? -1 : val(tone, x, y, u, v);
    }, line);
  }
  function rrect(x0, y0, w, h, r, tone, line = 2.5) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      const a = Math.max(x0 + r - x, 0, x - (x1 - r)), b = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (x < x0 || x > x1 || y < y0 || y > y1 || a * a + b * b > r * r + 0.5) return -1;
      return val(tone, x, y, (x - x0) / (w - 1), (y - y0) / (h - 1));
    }, line);
  }
  // 太さが r0→r1 に変わる棒。tone には長さ方向 0..1 と横位置 -1..1 を渡す
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2.5) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L), R = Math.max(r0, r1);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return -1;
      return val(tone, x, y, t, (ey * ax - ex * ay) / (len * w || 1));
    }, line);
  }
  // 両端が細くなる弧
  function band(cx, cy, r, half, a0, a1, tone, line = 2) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * r / 5)), p = [], q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, w = half * (0.4 + 0.6 * Math.sin(Math.PI * i / n));
      const c = Math.cos(a), s = Math.sin(a);
      p.push([cx + c * (r + w), cy + s * (r + w)]);
      q.push([cx + c * (r - w), cy + s * (r - w)]);
    }
    poly(p.concat(q.reverse()), tone, line);
  }
  function dot(x, y, c) {
    if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c;
  }
  // c: 1=黒 2=白
  function stroke(p, w, c = 1) {
    const r = disc(w / 2);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= n; j++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * j / n), y = Math.round(a[1] + (b[1] - a[1]) * j / n);
        for (let k = 0; k < r.length; k += 2) dot(x + r[k], y + r[k + 1], c);
      }
    }
  }

  // 音声マイク　12fps・36コマ
  const P = 36;

  function scene(t) {
    const beat = Math.pow(0.5 + 0.5 * Math.sin(t / P * Math.PI * 4), 2);
    const grow = Math.round(2 * beat);

    // 左右に広がる音波
    for (let k = 0; k < 2; k++) {
      const w = (t / 18 + k * 0.5 + 0.3) % 1;
      const r = 38 + w * 24;
      const half = 3.8 - w * 2.2;
      for (const side of [0, Math.PI]) {
        band(78, 54, r, half, side - 0.6 - w * 0.12, side + 0.6 + w * 0.12, w < 0.55 ? 0 : 0.25);
      }
    }

    // 台座
    ell(78, 134, 37, 9, (x, y, u, v) => (v > 0.45 && u < -0.2 && u > -0.8 ? 0 : 0.86 + u * 0.14));
    ell(78, 129, 33, 8, (x, y, u, v) => clamp(0.34 + u * 0.42 + v * 0.22));
    band(78, 129, 27, 1.2, Math.PI * 0.82, Math.PI * 0.98, 0, 0);
    stroke([[55, 126], [63, 123], [72, 122]], 2, 2);
    ell(78, 123, 12, 4.5, (x, y, u) => clamp(0.15 + u * 0.55));

    // 支柱
    rrect(72, 96, 13, 27, 2, (x, y, u) => (u < 0.25 ? 0.12 : u < 0.42 ? 0 : u < 0.72 ? 0.4 : 0.8));

    // U字の受け
    band(78, 62, 35, 6, -0.12, Math.PI + 0.12, (x, y) => clamp(0.32 + (x - 78) / 70 + (y - 80) / 90));
    stroke([[45, 72], [48, 80], [54, 87], [61, 92]], 2, 2);
    for (const cx of [43, 113]) {
      ell(cx, 61, 6.5, 6.5, (x, y, u, v) => clamp(0.45 + u * 0.4 + v * 0.35));
      ell(cx - 1, 60, 2, 2, 0, 1.2);
    }

    // マイク本体
    const top = 17 - grow, w = 47 + grow * 2, left = 55 - grow;
    rrect(left, top, w, 90 - top, 23, (x, y) => {
      const u = (x - 78) / (w / 2);
      if (y >= 66) {
        if (y < 69) return y === 66 ? 1 : 0.05 + clamp(u) * 0.5;
        if (y < 71) return 1;
        if (u > -0.66 && u < -0.48) return 0.12;
        return clamp(0.66 + u * 0.3 + (y - 70) / 90);
      }
      if (u > -0.7 && u < -0.5 && y > top + 9 && y < 62) return 0;
      return clamp(0.2 + u * 0.36 + Math.max(0, Math.abs(u) - 0.7) * 1.1 - (y < 30 ? 0.12 : 0) + beat * -0.08);
    }, 3);

    // スリット
    for (let i = 0; i < 4; i++) {
      const y = 30 + i * 9;
      const inset = i === 0 ? 4 : 0;
      for (const side of [-1, 1]) {
        const a = 78 + side * 4, b = 78 + side * (19 - inset + grow);
        stroke([[a, y], [b, y]], 3.2, 1);
        stroke([[a, y + 3], [b, y + 3]], 1, 2);
      }
    }
    stroke([[78, 24], [78, 62]], 1, 2);
    stroke([[61, 27], [63, 24], [67, 21], [71, 20]], 2.4, 2);

    // 録音ランプ
    ell(78, 79, 4.5, 4.5, beat > 0.45 ? 0 : 0.5, 2.5);
    if (beat > 0.45) dot(78, 79, 1);

    // 頂部の脈動線
    if (beat > 0.3) {
      const len = Math.round(beat * 5);
      for (const [x, y, dx, dy] of [[55, 19, -1, -0.7], [101, 19, 1, -0.7]]) {
        cap(x, y, x + dx * (3 + len), y + dy * (3 + len), 1.8, 1, 0, 1.6);
      }
    }
  }

  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_mic_voice_mono;
},
function(){
const ui_eye_preview_mono = (() => {
  const S = 156, N = S * S, LO = 8, HI = 147;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const val = (t, x, y, a, b) => (typeof t === "function" ? t(x, y, a, b) : t);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (discs[r] = o);
  }
  const msk = new Uint8Array(N), ids = new Int32Array(N), cols = new Uint8Array(N);
  let count = 0;
  function add(x, y, d) {
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1;
    ids[count] = i;
    cols[count++] = ink(d, x, y);
  }
  // 集めた面の外側に黒い輪郭を付けてから塗る
  function finish(line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = ids[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X >= LO && Y >= LO && X <= HI && Y <= HI && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < count; n++) { g[ids[n]] = cols[n]; msk[ids[n]] = 0; }
    count = 0;
  }
  // fn は黒の濃さ 0..1 を返し、形の外では -1
  function shape(x0, y0, x1, y1, fn, line = 2.5) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = fn(x, y);
        if (d >= 0) add(x, y, d);
      }
    }
    finish(line);
  }
  function poly(p, tone, line = 2.5) {
    let top = 999, bot = -999;
    for (const q of p) { if (q[1] < top) top = q[1]; if (q[1] > bot) bot = q[1]; }
    const ya = Math.max(LO, Math.round(top)), yb = Math.min(HI, Math.round(bot));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const s = Math.min(bot - 0.01, Math.max(top + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xb = Math.min(HI, Math.round(xs[i + 1]));
        for (let x = Math.max(LO, Math.round(xs[i])); x <= xb; x++) {
          const d = val(tone, x, y);
          if (d >= 0) add(x, y, d);
        }
      }
    }
    finish(line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2.5) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return u * u + v * v > 1.02 ? -1 : val(tone, x, y, u, v);
    }, line);
  }
  // 太さが r0→r1 に変わる棒。tone には長さ方向 0..1 と横位置 -1..1 を渡す
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2.5) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L), R = Math.max(r0, r1);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return -1;
      return val(tone, x, y, t, (ey * ax - ex * ay) / (len * w || 1));
    }, line);
  }
  // 両端が細くなる弧
  function band(cx, cy, r, half, a0, a1, tone, line = 2) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * r / 5)), p = [], q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, w = half * (0.4 + 0.6 * Math.sin(Math.PI * i / n));
      const c = Math.cos(a), s = Math.sin(a);
      p.push([cx + c * (r + w), cy + s * (r + w)]);
      q.push([cx + c * (r - w), cy + s * (r - w)]);
    }
    poly(p.concat(q.reverse()), tone, line);
  }
  function dot(x, y, c) {
    if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c;
  }
  // c: 1=黒 2=白
  function stroke(p, w, c = 1) {
    const r = disc(w / 2);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= n; j++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * j / n), y = Math.round(a[1] + (b[1] - a[1]) * j / n);
        for (let k = 0; k < r.length; k += 2) dot(x + r[k], y + r[k + 1], c);
      }
    }
  }
  // 黒ふち付きの白い四芒星
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const w = Math.max(1, r * 0.26);
    poly([[x, y - r - 0.4], [x + w, y - w], [x + r + 0.4, y], [x + w, y + w], [x, y + r + 0.4], [x - w, y + w], [x - r - 0.4, y], [x - w, y - w]], 0, 2);
  }

  // プレビュー目玉　12fps・48コマ
  const P = 48;
  const BLINK = [0.72, 0.36, 0.08, 0, 0, 0.12, 0.46, 0.84, 1.08, 1.04];
  const CY = 84;

  function lids(x, open) {
    const u = (x - 78) / 54, k = Math.max(0, 1 - u * u);
    const shut = CY + 9 * k;
    const top = shut + (CY - 28 * Math.pow(k, 0.72) - shut) * open;
    const bot = shut + (CY + 27 * Math.pow(k, 0.82) - shut) * open;
    return [top, bot];
  }

  function outerTop(u) { return CY - 41 * Math.pow(Math.max(0, 1 - u * u), 0.66); }
  function outerBot(u) { return CY + 39 * Math.pow(Math.max(0, 1 - u * u), 0.74); }

  function scene(t) {
    const open = t >= 18 && t < 28 ? BLINK[t - 18] : 1;
    const look = Math.round(Math.sin(t / P * Math.PI * 2) * 2.4);
    const lift = open < 0.2 ? 3 : open > 1 ? -2 : 0;

    // 眉
    band(78, 108 + lift, 92, 5, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5, (x, y) => ((x + y * 2) % 5 < 2 ? 0 : 1));

    // まつげ
    for (const u of [-0.66, -0.34, 0, 0.34, 0.66]) {
      const x = 78 + u * 66, y = outerTop(u);
      cap(x, y + 4, x + u * 14, y - 10 + Math.abs(u) * 3, 3.6, 1.2, 1, 1);
    }

    // 目の外枠
    const outline = [];
    for (let i = 0; i <= 40; i++) { const u = i / 20 - 1; outline.push([78 + u * 66, outerTop(u)]); }
    for (let i = 39; i > 0; i--) { const u = i / 20 - 1; outline.push([78 + u * 66, outerBot(u)]); }
    poly(outline, (x, y) => {
      const u = (x - 78) / 66;
      const depth = y - outerTop(u);
      if (depth > 3 && depth < 6 && u < 0.3 && u > -0.82) return 0;
      return clamp(0.62 + u * 0.2 + (y - CY) / 150);
    }, 3);

    // 白目と虹彩
    const top = [], bot = [];
    for (let i = 0; i <= 32; i++) {
      const x = 24 + i * 108 / 32, l = lids(x, open);
      top.push([x, l[0]]);
      bot.push([x, l[1]]);
    }
    if (open > 0.05) {
      const ix = 78 + look, iy = CY;
      const glint = t >= 27 && t < 36 ? -34 + (t - 27) * 9 : 999;
      poly(top.concat(bot.reverse()), (x, y) => {
        const dx = x - ix, dy = y - iy, r = Math.sqrt(dx * dx + dy * dy);
        const lid = y - lids(x, open)[0];
        if (r <= 27) {
          if (r > 24) return 1;
          if (Math.abs(dx - dy - glint) < 4 && r > 12) return 0;
          if (r < 12.5) return 1;
          if (lid < 6) return 0.94;
          const spoke = Math.floor((Math.atan2(dy, dx) + Math.PI) * 34 / (Math.PI * 2)) % 2;
          const glow = clamp((dy - dx * 0.3 - 4) / 20);
          if (r > 21) return clamp(0.82 - glow * 0.5);
          return clamp(0.5 - glow * 0.62 + (spoke ? 0.32 : 0) + (r < 15 ? 0.3 : 0));
        }
        const u = (x - 78) / 54;
        return lid < 4 ? 0.55 : lid < 8 ? 0.25 : Math.max(0, Math.abs(u) - 0.66) * 1.1;
      }, 3);
      if (open > 0.32) {
        ell(ix - 10, iy - 9, 7.5, 6.5, 0, 0);
        ell(ix - 2, iy - 15, 2.4, 2, 0, 0);
      }
      if (open > 0.55) ell(ix + 10, iy + 9, 3.6, 3.6, 0, 1);
      stroke(top, 4, 1);
    } else {
      stroke(top, 5, 1);
      stroke(top.map(p => [p[0], p[1] + 4]), 1, 2);
      for (const i of [8, 12, 16, 20, 24]) {
        const p = top[i];
        cap(p[0], p[1] + 1, p[0] + (i - 16) * 0.5, p[1] + 11, 2.6, 1, 1, 0);
      }
    }

    // 下まぶたの影線
    band(78, 56, 79, 3, Math.PI / 2 - 0.36, Math.PI / 2 + 0.36, 0.55);

    // 開き直りのきらめき
    if (t >= 26 && t < 38) spark(129, 40, [4, 7, 10, 12, 12, 11, 9, 8, 6, 5, 4, 3][t - 26]);
    else spark(129, 40, 4 + Math.round(Math.sin(t / 12 * Math.PI) * 1.4));
    spark(26, 126, 5 + Math.round(Math.sin(t / 12 * Math.PI + 2) * 3));
  }

  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_eye_preview_mono;
},
function(){
const gui_sword_battle_mono = (() => {
  const S = 156, N = S * S, LO = 8, HI = 147;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const val = (t, x, y, a, b) => (typeof t === "function" ? t(x, y, a, b) : t);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (discs[r] = o);
  }
  const msk = new Uint8Array(N), ids = new Int32Array(N), cols = new Uint8Array(N);
  let count = 0;
  function add(x, y, d) {
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1;
    ids[count] = i;
    cols[count++] = ink(d, x, y);
  }
  // 集めた面の外側に黒い輪郭を付けてから塗る
  function finish(line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = ids[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X >= LO && Y >= LO && X <= HI && Y <= HI && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < count; n++) { g[ids[n]] = cols[n]; msk[ids[n]] = 0; }
    count = 0;
  }
  // fn は黒の濃さ 0..1 を返し、形の外では -1
  function shape(x0, y0, x1, y1, fn, line = 2.5) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = fn(x, y);
        if (d >= 0) add(x, y, d);
      }
    }
    finish(line);
  }
  function poly(p, tone, line = 2.5) {
    let top = 999, bot = -999;
    for (const q of p) { if (q[1] < top) top = q[1]; if (q[1] > bot) bot = q[1]; }
    const ya = Math.max(LO, Math.round(top)), yb = Math.min(HI, Math.round(bot));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const s = Math.min(bot - 0.01, Math.max(top + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xb = Math.min(HI, Math.round(xs[i + 1]));
        for (let x = Math.max(LO, Math.round(xs[i])); x <= xb; x++) {
          const d = val(tone, x, y);
          if (d >= 0) add(x, y, d);
        }
      }
    }
    finish(line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2.5) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return u * u + v * v > 1.02 ? -1 : val(tone, x, y, u, v);
    }, line);
  }
  // 太さが r0→r1 に変わる棒。tone には長さ方向 0..1 と横位置 -1..1 を渡す
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2.5) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L), R = Math.max(r0, r1);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return -1;
      return val(tone, x, y, t, (ey * ax - ex * ay) / (len * w || 1));
    }, line);
  }
  function dot(x, y, c) {
    if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c;
  }
  // c: 1=黒 2=白
  function stroke(p, w, c = 1) {
    const r = disc(w / 2);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= n; j++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * j / n), y = Math.round(a[1] + (b[1] - a[1]) * j / n);
        for (let k = 0; k < r.length; k += 2) dot(x + r[k], y + r[k + 1], c);
      }
    }
  }
  // 黒ふち付きの白い四芒星
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const w = Math.max(1, r * 0.26);
    poly([[x, y - r - 0.4], [x + w, y - w], [x + r + 0.4, y], [x + w, y + w], [x, y + r + 0.4], [x - w, y + w], [x - r - 0.4, y], [x - w, y - w]], 0, 2);
  }

  // 戦闘開始アイコン　12fps・36コマ
  const P = 36;

  function sword(angle, slide, gleam) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const at = (u, v) => [78 + (u + slide) * ca - v * sa, 78 + (u + slide) * sa + v * ca];
    const map = list => list.map(p => at(p[0], p[1]));
    const local = (x, y) => [(x - 78) * ca + (y - 78) * sa - slide, (y - 78) * ca - (x - 78) * sa];
    const lit = -sa * -0.5 + ca * -0.85 > 0 ? 1 : -1;

    // 刃
    poly(map([[-36, -10], [66, -9], [84, 0], [66, 9], [-36, 10]]), (x, y) => {
      const [u, v] = local(x, y);
      if (gleam !== null && Math.abs(u + v * 0.6 - gleam) < 5) return 0;
      if (Math.abs(v) < 1.4 && u < 64) return 1;
      if (v * lit > 0) return Math.abs(v) > 7 ? 0 : u > 66 ? 0 : 0.08;
      if (Math.abs(v) > 7.2) return 0.2;
      return u > 68 ? 0.28 : 0.52;
    }, 3);
    stroke([at(-28, lit * 4.2), at(58, lit * 3.8)], 1, 2);

    // 鍔
    poly(map([[-49, -23], [-41, -25], [-35, -14], [-32, 0], [-35, 14], [-41, 25], [-49, 23], [-45, 9], [-45, -9]]), (x, y) => {
      const [u, v] = local(x, y);
      return clamp(0.34 + v * lit * -0.018 + (u < -41 ? 0.3 : -0.12));
    }, 2.5);
    for (const v of [-23, 23]) {
      const c = at(-46, v);
      ell(c[0], c[1], 5, 5, (x, y, a, b) => clamp(0.35 + a * 0.45 + b * 0.45), 2);
      ell(c[0] - 1, c[1] - 1, 1.4, 1.4, 0, 0);
    }
    const gem = at(-39, 0);
    ell(gem[0], gem[1], 4.6, 4.6, 0.85, 2);
    ell(gem[0] - 1.4, gem[1] - 1.4, 1.4, 1.4, 0, 0);

    // 握り
    poly(map([[-70, -5.6], [-46, -5.6], [-46, 5.6], [-70, 5.6]]), (x, y) => {
      const [u, v] = local(x, y);
      const stripe = ((u + v * 0.9) % 7 + 700) % 7;
      return stripe < 2.6 ? clamp(0.1 + v * lit * -0.05) : 0.95;
    }, 2.5);
    const pommel = at(-74, 0);
    ell(pommel[0], pommel[1], 8, 8, (x, y, a, b) => clamp(0.4 + a * 0.4 + b * 0.45), 2.5);
    ell(pommel[0] - 2.4, pommel[1] - 2.4, 2, 2, 0, 0);
  }

  function burst(cx, cy, r, rot) {
    const p = [];
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + rot;
      const rr = i % 2 ? r * 0.3 : i % 4 ? r * 0.62 : r;
      p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    poly(p, 0, 2.5);
  }

  function scene(frame) {
    const t = (frame + 15) % P;
    let spread = 0, shake = 0, gleam = null;
    if (t >= 3 && t < 10) spread = (t - 3) / 7 * 0.09;
    else if (t >= 10 && t < 13) spread = (13 - t) / 3 * 0.09;
    if (t >= 13 && t < 18) shake = [3, -2, 2, -1, 1][t - 13];
    if (t >= 25 && t < 34) gleam = -40 + (t - 25) * 15;

    sword(-Math.PI * 0.75 + spread, shake, gleam);
    sword(-Math.PI * 0.25 - spread, -shake, gleam === null ? null : gleam - 12);

    if (t >= 13 && t < 23) {
      const k = t - 13;
      burst(78, 78, [19, 27, 30, 26, 22, 19, 16, 13, 10, 7][k], k * 0.05);
      if (k < 6) ell(78, 78, 5 - k * 0.5, 5 - k * 0.5, 0.45, 1);
      const d = 24 + k * 5.4;
      for (const [dx, dy] of [[-0.3, -1], [0.3, -0.98], [-1, -0.14], [1, -0.1], [-0.28, 0.96], [0.3, 0.95]]) {
        const x = 78 + dx * Math.min(d, 62), y = 78 + dy * Math.min(d, 62) + k * k * 0.1;
        const len = Math.max(0, 8 - k * 0.8);
        if (len > 1) cap(x - dx * len, y - dy * len, x, y, 1, 2.8 - k * 0.2, 0, 1.8);
      }
    } else if (t >= 26 && t < 34) {
      spark(120, 36, [4, 7, 10, 11, 9, 7, 5, 3][t - 26]);
    } else {
      spark(78, 24, 4 + Math.round(Math.sin(t / 6 * Math.PI) * 2));
      spark(78, 130, 5 - Math.round(Math.sin(t / 6 * Math.PI) * 2));
    }
  }

  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_sword_battle_mono;
},
function(){
const gui_shield_defense_mono = (() => {
  const S = 156, N = S * S, LO = 8, HI = 147;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const val = (t, x, y, a, b) => (typeof t === "function" ? t(x, y, a, b) : t);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (discs[r] = o);
  }
  const msk = new Uint8Array(N), ids = new Int32Array(N), cols = new Uint8Array(N);
  let count = 0;
  function add(x, y, d) {
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1;
    ids[count] = i;
    cols[count++] = ink(d, x, y);
  }
  // 集めた面の外側に黒い輪郭を付けてから塗る
  function finish(line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = ids[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X >= LO && Y >= LO && X <= HI && Y <= HI && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < count; n++) { g[ids[n]] = cols[n]; msk[ids[n]] = 0; }
    count = 0;
  }
  // fn は黒の濃さ 0..1 を返し、形の外では -1
  function shape(x0, y0, x1, y1, fn, line = 2.5) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = fn(x, y);
        if (d >= 0) add(x, y, d);
      }
    }
    finish(line);
  }
  function poly(p, tone, line = 2.5) {
    let top = 999, bot = -999;
    for (const q of p) { if (q[1] < top) top = q[1]; if (q[1] > bot) bot = q[1]; }
    const ya = Math.max(LO, Math.round(top)), yb = Math.min(HI, Math.round(bot));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const s = Math.min(bot - 0.01, Math.max(top + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xb = Math.min(HI, Math.round(xs[i + 1]));
        for (let x = Math.max(LO, Math.round(xs[i])); x <= xb; x++) {
          const d = val(tone, x, y);
          if (d >= 0) add(x, y, d);
        }
      }
    }
    finish(line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2.5) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return u * u + v * v > 1.02 ? -1 : val(tone, x, y, u, v);
    }, line);
  }
  function dot(x, y, c) {
    if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c;
  }
  // c: 1=黒 2=白
  function stroke(p, w, c = 1) {
    const r = disc(w / 2);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= n; j++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * j / n), y = Math.round(a[1] + (b[1] - a[1]) * j / n);
        for (let k = 0; k < r.length; k += 2) dot(x + r[k], y + r[k + 1], c);
      }
    }
  }
  // 黒ふち付きの白い四芒星
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const w = Math.max(1, r * 0.26);
    poly([[x, y - r - 0.4], [x + w, y - w], [x + r + 0.4, y], [x + w, y + w], [x, y + r + 0.4], [x - w, y + w], [x - r - 0.4, y], [x - w, y - w]], 0, 2);
  }

  // 防御ガード印　12fps・36コマ
  const P = 36;

  function halfW(v) {
    if (v <= 0.45) return 52 - v * 4;
    return 50.2 * Math.pow(Math.max(0, 1 - Math.pow((v - 0.45) / 0.55, 1.7)), 0.8);
  }

  function scene(frame) {
    const t = (frame + 14) % P;
    const brace = t >= 3 && t < 14 ? Math.sin((t - 3) / 11 * Math.PI) : 0;
    const k = 1 + 0.035 * brace, dy = -Math.round(3 * brace);
    const T = (x, y) => [78 + (x - 78) * k, 80 + (y - 80) * k + dy];
    const sheen = t >= 7 && t < 27 ? 20 + (t - 7) * 11 : -99;
    const lit = (x, y, d) => (Math.abs(x + y * 0.55 - sheen) < 6 ? 0 : d);

    const contour = (inset, top, bottom) => {
      const right = [], left = [];
      for (let i = 0; i <= 26; i++) {
        const v = i / 26;
        const w = Math.max(0, halfW(v) - inset * (1 - v * v * 0.6));
        let y = top + v * (bottom - top);
        right.push(T(78 + w, i === 0 ? y + 7 : y));
        left.push(T(78 - w, i === 0 ? y + 7 : y));
      }
      const crest = [[0.66, 3.4], [0.33, 1.2], [0, -2], [-0.33, 1.2], [-0.66, 3.4]]
        .map(c => T(78 + c[0] * (52 - inset), top + c[1]));
      return right.concat(left.reverse(), crest.reverse());
    };

    // 守護光
    if (t >= 7 && t < 23) {
      const p = (t - 7) / 16;
      const off = 6 + p * 6;
      for (const side of [-1, 1]) {
        const a = [], b = [];
        for (let i = 0; i <= 14; i++) {
          const v = 0.06 + i / 14 * 0.66;
          const w = 0.6 + 2.2 * Math.sin(Math.PI * i / 14) * (1 - p * 0.6);
          const c = T(78 + side * (halfW(v) + off), 18 + v * 122);
          a.push([c[0] + w, c[1]]);
          b.push([c[0] - w, c[1]]);
        }
        poly(a.concat(b.reverse()), 0, 2);
      }
    }

    // 銀の縁
    poly(contour(0, 18, 141), (x, y) => lit(x, y, clamp(0.16 + (x - 78) / 150 + (y - 70) / 190)), 3);
    // 青い面
    poly(contour(10, 28, 129), (x, y) => {
      const mid = T(78, 0)[0];
      const d = x < mid ? 0.58 + (y - 70) / 260 : 0.86 + (y - 70) / 300;
      return lit(x, y, clamp(d));
    }, 2.5);

    // 面の内側の細線
    const inner = contour(14, 33, 123);
    stroke(inner.concat([inner[0]]), 1, 2);

    // 十字紋章
    const cross = [[64, 38], [92, 38], [86, 59], [113, 54], [113, 84], [86, 79], [91, 113], [65, 113], [70, 79], [43, 84], [43, 54], [70, 59]];
    poly(cross.map(p => T(p[0], p[1])), (x, y) => {
      const c = T(78, 69);
      const ax = Math.abs(x - c[0]), ay = Math.abs(y - c[1]);
      const shade = ax > ay ? (y > c[1] ? 0.42 : 0.06) : (x > c[0] ? 0.42 : 0.06);
      return lit(x, y, shade);
    }, 2.5);

    // 中央の鋲と宝石
    const boss = T(78, 69);
    ell(boss[0], boss[1], 12, 12, (x, y, u, v) => lit(x, y, clamp(0.36 + u * 0.4 + v * 0.45)), 2.5);
    ell(boss[0], boss[1], 6.5, 6.5, (x, y, u, v) => (u + v < -0.5 ? 0.1 : 0.82), 2);
    ell(boss[0] - 2, boss[1] - 2, 1.8, 1.8, 0, 0);

    // 縁の鋲
    for (const [x, y] of [[33, 27], [123, 27], [31, 62], [125, 62], [40, 100], [116, 100], [78, 134], [78, 22]]) {
      const c = T(x, y);
      ell(c[0], c[1], 2.6, 2.6, (a, b, u, v) => (u + v < 0 ? 0 : 0.6), 1.5);
    }

    const glint = t >= 20 && t < 30 ? [4, 7, 9, 11, 10, 9, 7, 6, 4, 3][t - 20] : 0;
    spark(127, 20, glint);
    if (t < 5 || t >= 30) spark(26, 126, 5 + Math.round(Math.sin(t / 6 * Math.PI) * 2));
  }

  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_shield_defense_mono;
},
function(){
const gui_boot_escape_mono = (() => {
  const S = 156, N = S * S, LO = 8, HI = 147;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const val = (t, x, y, a, b) => (typeof t === "function" ? t(x, y, a, b) : t);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (discs[r] = o);
  }
  const msk = new Uint8Array(N), ids = new Int32Array(N), cols = new Uint8Array(N);
  let count = 0;
  function add(x, y, d) {
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1;
    ids[count] = i;
    cols[count++] = ink(d, x, y);
  }
  // 集めた面の外側に黒い輪郭を付けてから塗る
  function finish(line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = ids[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X >= LO && Y >= LO && X <= HI && Y <= HI && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < count; n++) { g[ids[n]] = cols[n]; msk[ids[n]] = 0; }
    count = 0;
  }
  // fn は黒の濃さ 0..1 を返し、形の外では -1
  function shape(x0, y0, x1, y1, fn, line = 2.5) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = fn(x, y);
        if (d >= 0) add(x, y, d);
      }
    }
    finish(line);
  }
  function poly(p, tone, line = 2.5) {
    let top = 999, bot = -999;
    for (const q of p) { if (q[1] < top) top = q[1]; if (q[1] > bot) bot = q[1]; }
    const ya = Math.max(LO, Math.round(top)), yb = Math.min(HI, Math.round(bot));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const s = Math.min(bot - 0.01, Math.max(top + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xb = Math.min(HI, Math.round(xs[i + 1]));
        for (let x = Math.max(LO, Math.round(xs[i])); x <= xb; x++) {
          const d = val(tone, x, y);
          if (d >= 0) add(x, y, d);
        }
      }
    }
    finish(line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2.5) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return u * u + v * v > 1.02 ? -1 : val(tone, x, y, u, v);
    }, line);
  }
  // 太さが r0→r1 に変わる棒。tone には長さ方向 0..1 と横位置 -1..1 を渡す
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2.5) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L), R = Math.max(r0, r1);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return -1;
      return val(tone, x, y, t, (ey * ax - ex * ay) / (len * w || 1));
    }, line);
  }
  function dot(x, y, c) {
    if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c;
  }
  // c: 1=黒 2=白
  function stroke(p, w, c = 1) {
    const r = disc(w / 2);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= n; j++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * j / n), y = Math.round(a[1] + (b[1] - a[1]) * j / n);
        for (let k = 0; k < r.length; k += 2) dot(x + r[k], y + r[k + 1], c);
      }
    }
  }
  // 黒ふち付きの白い四芒星
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const w = Math.max(1, r * 0.26);
    poly([[x, y - r - 0.4], [x + w, y - w], [x + r + 0.4, y], [x + w, y + w], [x, y + r + 0.4], [x - w, y + w], [x - r - 0.4, y], [x - w, y - w]], 0, 2);
  }

  // 逃走ダッシュ印　12fps・36コマ
  const P = 36;

  function scene(t) {
    const ph = t / 18 * Math.PI * 2;
    const tilt = -0.07 + Math.sin(ph) * 0.06;
    const bob = Math.round(Math.sin(ph * 2) * 2);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const T = (x, y) => [94 + (x - 94) * ca - (y - 82) * sa, 82 + bob + (x - 94) * sa + (y - 82) * ca];
    const map = list => list.map(p => T(p[0], p[1]));
    const local = (x, y) => [94 + (x - 94) * ca + (y - bob - 82) * sa, 82 + (y - bob - 82) * ca - (x - 94) * sa];
    const line = (list, w, c) => stroke(map(list), w, c);

    // 風を切る疾走ライン
    for (const [y, phase, reach] of [[94, 0, 56], [109, 0.37, 50], [124, 0.7, 54]]) {
      const q = (t / 12 + phase) % 1;
      const right = reach + 6 - q * 10, len = 34 + Math.sin(q * Math.PI) * 8;
      cap(Math.max(11, right - len), y, right, y, 1, 4, (x, yy, u, s) => (s > 0.25 && u > 0.3 ? 0.4 : 0), 2);
    }

    // かかとの土けむり
    for (let i = 0; i < 2; i++) {
      const q = (t / 12 + i * 0.5) % 1;
      const r = 6 - q * 4;
      ell(60 - q * 30, 138 - q * 3, r, r * 0.85, (x, y, u, v) => (u + v > 0.3 ? 0.4 : 0), 2);
    }

    // 足首の羽根
    const flap = Math.sin(ph + 0.6) * 5;
    const feathers = [
      [[24, 26 + flap], [72, 70], 4, 9],
      [[18, 48 + flap * 0.7], [72, 78], 3.5, 8.5],
      [[30, 70 + flap * 0.4], [72, 86], 3, 7.5]
    ];
    for (const [a, b, r0, r1] of feathers) {
      const p = T(a[0], a[1]), q = T(b[0], b[1]);
      cap(p[0], p[1], q[0], q[1], r0, r1, (x, y, u, s) => {
        if (s > 0.2) return clamp(0.3 + (1 - u) * 0.1 + ((x + y * 2) % 6 < 2 ? 0.45 : 0));
        return s < -0.55 ? 0 : 0.06;
      }, 2.5);
      stroke([[p[0] + 3, p[1] + 2], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], q], 1, 1);
    }

    // ブーツ本体
    const body = [[64, 40], [99, 40], [98, 62], [101, 80], [110, 87], [125, 93], [134, 101], [137, 110], [135, 117], [64, 117], [60, 108], [63, 92], [68, 72]];
    poly(map(body), (x, y) => {
      const [u, v] = local(x, y);
      let d = 0.5 + (u - 88) / 140 + (v - 80) / 180;
      if (u > 110) d = 0.34 + Math.hypot(u - 116, v - 98) / 48 + (v > 108 ? 0.18 : 0);
      if (u < 72 && v > 90) d += 0.2;
      return clamp(d);
    }, 3);
    line([[68, 56], [70, 74], [66, 94]], 1, 2);
    line([[104, 90], [112, 100], [112, 115]], 2, 1);
    line([[107, 91], [115, 100], [115, 114]], 1, 2);
    line([[117, 96], [126, 99], [131, 105]], 3, 2);
    line([[63, 104], [76, 100], [80, 116]], 2, 1);

    // 靴ひも
    for (let i = 0; i < 4; i++) {
      const y = 55 + i * 9.5, x = 93 + i * 0.8 + (i === 3 ? 3 : 0);
      line([[x - 11, y - 3], [x, y + 3]], 3.4, 1);
      line([[x - 11, y + 3], [x, y - 3]], 3.4, 1);
      line([[x - 11, y - 3], [x, y + 3]], 1.4, 2);
      line([[x - 11, y + 3], [x, y - 3]], 1.4, 2);
    }

    // 折り返し
    poly(map([[58, 27], [103, 27], [105, 31], [101, 47], [62, 47], [59, 31]]), (x, y) => {
      const [u, v] = local(x, y);
      return clamp(0.08 + (u - 68) / 100 + (v > 42 ? 0.4 : 0));
    }, 3);
    line([[63, 30], [82, 30]], 1, 2);
    for (let u = 67; u <= 97; u += 6) line([[u, 40], [u, 43]], 1.5, 1);

    // 足首のベルトと金具
    poly(map([[64, 86], [101, 82], [103, 90], [65, 95]]), (x, y) => (local(x, y)[1] > 90 ? 0.55 : 0.14), 2);
    poly(map([[78, 82], [91, 81], [92, 95], [79, 96]]), 0.04, 2);
    poly(map([[82, 86], [87, 85.6], [88, 91], [83, 91.4]]), 0.9, 1);

    // 靴底
    poly(map([[60, 116], [137, 115], [138, 122], [133, 126], [106, 126], [100, 122], [90, 122], [85, 129], [61, 129], [58, 124]]), 1, 2);
    line([[63, 119], [133, 118]], 1, 2);
    for (let u = 66; u <= 82; u += 6) line([[u, 124], [u + 2, 126]], 1.5, 2);
    for (let u = 108; u <= 128; u += 6) line([[u, 122], [u + 2, 123]], 1.5, 2);

    spark(124, 56, 3 + Math.round(5 * Math.max(0, Math.sin(t / P * Math.PI * 4))));
    spark(136, 76, 3 + Math.round(4 * Math.max(0, Math.sin(t / P * Math.PI * 4 + 2.4))));
  }

  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_boot_escape_mono;
},
function(){
const gui_crown_victory_mono = (() => {
  const S = 156, N = S * S, LO = 8, HI = 147;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const val = (t, x, y, a, b) => (typeof t === "function" ? t(x, y, a, b) : t);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (discs[r] = o);
  }
  const msk = new Uint8Array(N), ids = new Int32Array(N), cols = new Uint8Array(N);
  let count = 0;
  function add(x, y, d) {
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1;
    ids[count] = i;
    cols[count++] = ink(d, x, y);
  }
  // 集めた面の外側に黒い輪郭を付けてから塗る
  function finish(line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = ids[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X >= LO && Y >= LO && X <= HI && Y <= HI && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < count; n++) { g[ids[n]] = cols[n]; msk[ids[n]] = 0; }
    count = 0;
  }
  // fn は黒の濃さ 0..1 を返し、形の外では -1
  function shape(x0, y0, x1, y1, fn, line = 2.5) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = fn(x, y);
        if (d >= 0) add(x, y, d);
      }
    }
    finish(line);
  }
  function poly(p, tone, line = 2.5) {
    let top = 999, bot = -999;
    for (const q of p) { if (q[1] < top) top = q[1]; if (q[1] > bot) bot = q[1]; }
    const ya = Math.max(LO, Math.round(top)), yb = Math.min(HI, Math.round(bot));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const s = Math.min(bot - 0.01, Math.max(top + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xb = Math.min(HI, Math.round(xs[i + 1]));
        for (let x = Math.max(LO, Math.round(xs[i])); x <= xb; x++) {
          const d = val(tone, x, y);
          if (d >= 0) add(x, y, d);
        }
      }
    }
    finish(line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2.5) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return u * u + v * v > 1.02 ? -1 : val(tone, x, y, u, v);
    }, line);
  }
  // 太さが r0→r1 に変わる棒。tone には長さ方向 0..1 と横位置 -1..1 を渡す
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2.5) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L), R = Math.max(r0, r1);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return -1;
      return val(tone, x, y, t, (ey * ax - ex * ay) / (len * w || 1));
    }, line);
  }
  function dot(x, y, c) {
    if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c;
  }
  // c: 1=黒 2=白
  function stroke(p, w, c = 1) {
    const r = disc(w / 2);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= n; j++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * j / n), y = Math.round(a[1] + (b[1] - a[1]) * j / n);
        for (let k = 0; k < r.length; k += 2) dot(x + r[k], y + r[k + 1], c);
      }
    }
  }
  // 黒ふち付きの白い四芒星
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const w = Math.max(1, r * 0.26);
    poly([[x, y - r - 0.4], [x + w, y - w], [x + r + 0.4, y], [x + w, y + w], [x, y + r + 0.4], [x - w, y + w], [x - r - 0.4, y], [x - w, y - w]], 0, 2);
  }

  // 勝利の王冠　12fps・48コマ
  const P = 48;
  const TIPS = [[29, 58], [52, 46], [78, 34], [104, 46], [127, 58]];

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 3);

    // 回る光輪
    const turn = t / P * Math.PI / 3;
    for (let i = 0; i < 12; i++) {
      const a = turn + i * Math.PI / 6 + 0.13;
      const far = i % 2 ? 61 : 66, near = i % 2 ? 53 : 50;
      const c = Math.cos(a), s = Math.sin(a);
      cap(78 + c * near, 78 + s * near, 78 + c * far, 78 + s * far, 1, i % 2 ? 2.2 : 3.4, 0, 1.6);
    }
    for (let i = 0; i < 36; i++) {
      const a = -turn + i * Math.PI / 18;
      const x = 78 + Math.cos(a) * 45, y = 78 + Math.sin(a) * 45;
      ell(x, y, 1.2, 1.2, 0, 1.3);
    }

    // 奥の赤いビロード
    ell(78, 84 + dy, 40, 24, (x, y, u, v) => clamp(0.82 + u * 0.14 + v * 0.1 - (u < -0.2 && v < -0.35 ? 0.3 : 0)), 2.5);

    // 冠の山
    const body = [[35, 100], [29, 58], [47, 80], [52, 46], [66, 77], [78, 34], [90, 77], [104, 46], [109, 80], [127, 58], [121, 100]];
    poly(body.map(p => [p[0], p[1] + dy]), (x, y) => {
      let best = TIPS[0];
      for (const p of TIPS) if (Math.abs(x - p[0]) < Math.abs(x - best[0])) best = p;
      const right = x > best[0];
      const base = right ? 0.42 : 0.08;
      return clamp(base + (x - 78) / 300 + Math.max(0, y - dy - 82) / 60 + (right && (x - y * 0.4 + 400) % 5 < 1 ? 0.3 : 0));
    }, 3);
    for (const [x, y] of TIPS) stroke([[x, y + 8 + dy], [x, 90 + dy]], 1, 1);
    for (const [x, y] of TIPS) stroke([[x - 2, y + 9 + dy], [x - 3, 84 + dy]], 1, 2);

    // 先端の玉
    TIPS.forEach(([x, y], i) => {
      const r = i === 2 ? 7.5 : 6;
      ell(x, y - 3 + dy, r, r, (a, b, u, v) => clamp(0.3 + u * 0.5 + v * 0.55), 2.5);
      ell(x - 2, y - 5 + dy, 1.8, 1.8, 0, 0);
    });

    // 台座の帯
    const top = [], bot = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 10 - 1, k = 1 - u * u;
      top.push([78 + u * 45, 92 + 6 * k + dy]);
      bot.push([78 + u * 43, 112 + 10 * k + dy]);
    }
    poly(top.concat(bot.slice().reverse()), (x, y) => {
      const u = (x - 78) / 45;
      return clamp(0.2 + u * 0.4 + Math.max(0, Math.abs(u) - 0.75));
    }, 3);
    stroke(top.map(p => [p[0], p[1] + 4]), 1, 1);
    stroke(bot.map(p => [p[0], p[1] - 4]), 1, 1);
    stroke(top.slice(2, 12).map(p => [p[0], p[1] + 2]), 1.4, 2);

    // 脇の宝石
    for (const [x, y] of [[47, 108], [109, 108]]) {
      ell(x, y + dy, 5.5, 5.5, (a, b, u, v) => (u + v < -0.2 ? 0.35 : 0.85), 2);
      ell(x - 1.8, y - 1.8 + dy, 1.5, 1.5, 0, 0);
    }
    for (const [x, y] of [[61, 112], [95, 112]]) {
      poly([[x, y - 4 + dy], [x + 4, y + dy], [x, y + 4 + dy], [x - 4, y + dy]], 0.1, 2);
    }

    // 中央の赤い宝石
    const gy = 108 + dy;
    poly([[78, gy - 18], [90, gy - 8], [90, gy + 6], [78, gy + 17], [66, gy + 6], [66, gy - 8]], 0.3, 3);
    poly([[71, gy - 6], [78, gy - 12], [85, gy - 6], [85, gy + 4], [78, gy + 10], [71, gy + 4]], (x, y) => (x + y - gy < 76 ? 0.5 : 0.92), 1.5);
    stroke([[66, gy - 8], [71, gy - 6]], 1, 1);
    stroke([[90, gy - 8], [85, gy - 6]], 1, 1);
    stroke([[78, gy + 17], [78, gy + 10]], 1, 1);
    ell(74.5, gy - 4, 2.6, 2.6, 0, 0);
    dot(82, gy + 4, 2);

    // 帯を走る光
    const s = t >= 20 && t < 34 ? 30 + (t - 20) * 8 : -99;
    if (s > 0) {
      for (let y = 96 + dy; y <= 116 + dy; y++) {
        const x = s - (y - 100 - dy) * 0.6;
        if ((x < 62 || x > 94) && x > 37 && x < 119) stroke([[x, y], [x + 3, y]], 1, 2);
      }
    }

    // 星粒の瞬き
    [[22, 26, 0], [134, 30, 12], [20, 124, 24], [136, 118, 36]].forEach(([x, y, off]) => {
      const q = (t + off + 4) % 24;
      spark(x, y, q < 14 ? Math.round(11 * Math.sin(q / 14 * Math.PI)) : 0);
    });
    if (t >= 2 && t < 10) spark(84, gy - 12, [3, 5, 7, 8, 7, 6, 4, 3][t - 2]);
  }

  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_crown_victory_mono;
},
function(){
const gui_chest_reward_mono = (() => {
  const S = 156, N = S * S, LO = 8, HI = 147;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const val = (t, x, y, a, b) => (typeof t === "function" ? t(x, y, a, b) : t);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (discs[r] = o);
  }
  const msk = new Uint8Array(N), ids = new Int32Array(N), cols = new Uint8Array(N);
  let count = 0;
  function add(x, y, d) {
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1;
    ids[count] = i;
    cols[count++] = ink(d, x, y);
  }
  // 集めた面の外側に黒い輪郭を付けてから塗る
  function finish(line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = ids[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X >= LO && Y >= LO && X <= HI && Y <= HI && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < count; n++) { g[ids[n]] = cols[n]; msk[ids[n]] = 0; }
    count = 0;
  }
  // fn は黒の濃さ 0..1 を返し、形の外では -1
  function shape(x0, y0, x1, y1, fn, line = 2.5) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = fn(x, y);
        if (d >= 0) add(x, y, d);
      }
    }
    finish(line);
  }
  function poly(p, tone, line = 2.5) {
    let top = 999, bot = -999;
    for (const q of p) { if (q[1] < top) top = q[1]; if (q[1] > bot) bot = q[1]; }
    const ya = Math.max(LO, Math.round(top)), yb = Math.min(HI, Math.round(bot));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const s = Math.min(bot - 0.01, Math.max(top + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xb = Math.min(HI, Math.round(xs[i + 1]));
        for (let x = Math.max(LO, Math.round(xs[i])); x <= xb; x++) {
          const d = val(tone, x, y);
          if (d >= 0) add(x, y, d);
        }
      }
    }
    finish(line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2.5) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return u * u + v * v > 1.02 ? -1 : val(tone, x, y, u, v);
    }, line);
  }
  function rrect(x0, y0, w, h, r, tone, line = 2.5) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      const a = Math.max(x0 + r - x, 0, x - (x1 - r)), b = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (x < x0 || x > x1 || y < y0 || y > y1 || a * a + b * b > r * r + 0.5) return -1;
      return val(tone, x, y, (x - x0) / (w - 1), (y - y0) / (h - 1));
    }, line);
  }
  function dot(x, y, c) {
    if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c;
  }
  // c: 1=黒 2=白
  function stroke(p, w, c = 1) {
    const r = disc(w / 2);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= n; j++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * j / n), y = Math.round(a[1] + (b[1] - a[1]) * j / n);
        for (let k = 0; k < r.length; k += 2) dot(x + r[k], y + r[k + 1], c);
      }
    }
  }
  // 黒ふち付きの白い四芒星
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const w = Math.max(1, r * 0.26);
    poly([[x, y - r - 0.4], [x + w, y - w], [x + r + 0.4, y], [x + w, y + w], [x, y + r + 0.4], [x - w, y + w], [x - r - 0.4, y], [x - w, y - w]], 0, 2);
  }

  // 報酬の宝箱印　12fps・48コマ
  const P = 48;

  function scene(t) {
    const u = (t + 8) % 24;
    const h = u >= 4 && u < 14 ? Math.round(6 * Math.sin((u - 4) / 10 * Math.PI)) : 0;
    const sq = [3, 4, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 1][u] || 0;
    const x0 = 33 - sq, x1 = 123 + sq;
    const by = 98 + sq - h, floor = 141 - h;

    // ふたは右奥を軸に開く
    const open = 0.25 + h * 0.012 - sq * 0.008;
    const ca = Math.cos(open), sa = Math.sin(open);
    const hy = by - 3, W = x1 - x0;
    const L = (dx, dy) => [x1 + dx * ca - dy * sa, hy + dx * sa + dy * ca];
    const local = (x, y) => [(x - x1) * ca + (y - hy) * sa, (y - hy) * ca - (x - x1) * sa];

    // あふれる光の筋
    const ox = 68, oy = by - 9;
    [-184, -163, -141, -119, -94, -68, -44, -20, 2].forEach((deg, i) => {
      const a = deg * Math.PI / 180;
      const len = [60, 58, 68, 80, 74, 80, 68, 70, 64][i] + Math.sin(t / 12 * Math.PI * 2 + i * 2.1) * 4;
      const w = (i % 2 ? 0.07 : 0.105) + Math.sin(t / 8 * Math.PI + i) * 0.012;
      poly([
        [ox + Math.cos(a) * 14, oy + Math.sin(a) * 8],
        [ox + Math.cos(a - w) * len, oy + Math.sin(a - w) * len],
        [ox + Math.cos(a + w) * len, oy + Math.sin(a + w) * len]
      ], (x, y) => (Math.hypot(x - ox, y - oy) > len - 14 ? 0.3 : 0), 1.8);
    });

    // 開いた口からこぼれる光
    poly([L(-W + 2, -2), L(-2, -2), [x1 - 2, by + 2], [x0 + 2, by + 2]], (x, y) => {
      const d = Math.hypot((x - 66) / 2.4, y - by);
      return d < 16 ? 0 : d < 20 ? 0.14 : 0.36;
    }, 2.5);
    for (const [x, r, up] of [[44, 7, 3], [56, 8.5, 6], [69, 7.5, 3], [97, 7.5, 2]]) {
      ell(x, by - up, r, r * 0.8, (a, b, p, q) => clamp(0.34 + p * 0.35 + q * 0.35), 2.2);
      ell(x, by - up, r * 0.52, r * 0.4, 0.1, 1.2);
    }

    // 箱の胴
    poly([[x0, by], [x1, by], [x1, floor - 4], [x1 - 4, floor], [x0 + 4, floor], [x0, floor - 4]], (x, y) => {
      const plank = (y - by) % 11 === 0 ? 0.45 : 0;
      return clamp(0.17 + (x - 78) / 190 + (y - by) / 150 + plank);
    }, 3);
    rrect(x0 - 1, by, W + 3, 8, 2, (x, y, a, b) => (b < 0.3 ? 0 : b < 0.65 ? 0.1 : 0.5), 2);
    rrect(x0, floor - 6, W + 1, 7, 2, (x, y, a, b) => clamp(0.1 + a * 0.3 + b * 0.3), 2);
    for (const x of [x0, x1 - 12]) {
      rrect(x, by + 7, 13, floor - by - 12, 1, (a, b, p) => (p < 0.25 ? 0 : p < 0.7 ? 0.12 : 0.55), 2);
      for (const y of [by + 13, floor - 12]) {
        ell(x + 6, y, 2.6, 2.6, 0.82, 1);
        dot(x + 5, y - 1, 2);
      }
    }

    // かまぼこ形のふた
    const shapeLid = [[0, 0], [0, -15], [-3, -24], [-10, -31], [-21, -34], [-W + 21, -34], [-W + 10, -31], [-W + 3, -24], [-W, -15], [-W, 0]];
    poly(shapeLid.map(p => L(p[0], p[1])), (x, y) => {
      const [dx, dy] = local(x, y);
      const v = (dy + 34) / 34;
      return clamp(0.1 + v * 0.46 + (dx + W / 2) / 210 + ((dy + 34) % 9 === 8 ? 0.4 : 0));
    }, 3);
    stroke([L(-W + 6, -22), L(-W + 12, -29), L(-W + 22, -31), L(-W / 2 - 14, -31)], 2, 2);
    for (const dx of [-W + 13, -24]) {
      poly([L(dx, -6), L(dx, -29), L(dx + 3, -33), L(dx + 11, -33), L(dx + 11, -6)], (x, y) => {
        const k = local(x, y)[0] - dx;
        return k < 3 ? 0 : k < 8 ? 0.12 : 0.55;
      }, 2);
      for (const dy of [-23, -13]) { const q = L(dx + 5.5, dy); ell(q[0], q[1], 1.6, 1.6, 1, 0); }
    }
    poly([L(1, -8), L(1, 1), L(-W - 1, 1), L(-W - 1, -8)], (x, y) => {
      const dy = local(x, y)[1];
      return dy < -5 ? 0 : dy < -2 ? 0.12 : 0.55;
    }, 2.5);

    // 赤いリボン
    const ribbon = x => (x < 71 || x > 85 ? 0.45 : x < 74 ? 0.35 : x < 76 ? 0.05 : 0.86);
    rrect(69, by, 19, floor - by + 1, 1, x => ribbon(x), 2.5);
    poly([L(-W / 2 - 9, 0), L(-W / 2 - 9, -34), L(-W / 2 + 9, -34), L(-W / 2 + 9, 0)], (x, y) => ribbon(Math.round(78 + local(x, y)[0] + W / 2)), 2.5);

    // 前面の蝶結び
    const ky = by + 15;
    for (const s of [-1, 1]) {
      poly([[78 + s * 3, ky + 4], [78 + s * 9, ky + 7], [78 + s * 17, ky + 21], [78 + s * 11, ky + 18], [78 + s * 8, ky + 23], [78 + s * 2, ky + 7]], 0.72, 2);
      poly([[78 + s * 3, ky - 2], [78 + s * 11, ky - 9], [78 + s * 19, ky - 9], [78 + s * 22, ky - 2], [78 + s * 19, ky + 7], [78 + s * 11, ky + 6], [78 + s * 3, ky + 3]],
        (x, y) => clamp(0.72 + (y - ky) / 24 + (s > 0 ? 0.16 : -0.1)), 3);
      poly([[78 + s * 8, ky], [78 + s * 14, ky - 4], [78 + s * 17, ky], [78 + s * 13, ky + 2]], 0.96, 1);
      stroke([[78 + s * 10, ky - 6], [78 + s * 16, ky - 7], [78 + s * 19, ky - 4]], 1.4, 2);
    }
    rrect(72, ky - 5, 13, 12, 4, (x, y, a, b) => (a + b < 0.6 ? 0.08 : 0.66), 2.5);

    // 舞い上がる光の粒
    for (let i = 0; i < 6; i++) {
      const p = (t + i * 8) % 24;
      const x = 78 + [-60, -50, -20, 28, 56, 60][i] + Math.sin(p / 4 + i) * 3;
      const y = [78, 42, 34, 30, 52, 112][i] - p * 0.8;
      spark(x, Math.max(17, y), Math.round(9 * Math.sin(p / 24 * Math.PI)));
    }
  }

  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_chest_reward_mono;
},
function(){
const gui_key_unlock_mono = (() => {
  const S = 156, N = S * S, LO = 8, HI = 147;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const val = (t, x, y, a, b) => (typeof t === "function" ? t(x, y, a, b) : t);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (discs[r] = o);
  }
  const msk = new Uint8Array(N), ids = new Int32Array(N), cols = new Uint8Array(N);
  let count = 0;
  function add(x, y, d) {
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1;
    ids[count] = i;
    cols[count++] = ink(d, x, y);
  }
  // 集めた面の外側に黒い輪郭を付けてから塗る
  function finish(line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = ids[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X >= LO && Y >= LO && X <= HI && Y <= HI && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < count; n++) { g[ids[n]] = cols[n]; msk[ids[n]] = 0; }
    count = 0;
  }
  // fn は黒の濃さ 0..1 を返し、形の外では -1
  function shape(x0, y0, x1, y1, fn, line = 2.5) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = fn(x, y);
        if (d >= 0) add(x, y, d);
      }
    }
    finish(line);
  }
  function poly(p, tone, line = 2.5) {
    let top = 999, bot = -999;
    for (const q of p) { if (q[1] < top) top = q[1]; if (q[1] > bot) bot = q[1]; }
    const ya = Math.max(LO, Math.round(top)), yb = Math.min(HI, Math.round(bot));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const s = Math.min(bot - 0.01, Math.max(top + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xb = Math.min(HI, Math.round(xs[i + 1]));
        for (let x = Math.max(LO, Math.round(xs[i])); x <= xb; x++) {
          const d = val(tone, x, y);
          if (d >= 0) add(x, y, d);
        }
      }
    }
    finish(line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2.5) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return u * u + v * v > 1.02 ? -1 : val(tone, x, y, u, v);
    }, line);
  }
  function rrect(x0, y0, w, h, r, tone, line = 2.5) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      const a = Math.max(x0 + r - x, 0, x - (x1 - r)), b = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (x < x0 || x > x1 || y < y0 || y > y1 || a * a + b * b > r * r + 0.5) return -1;
      return val(tone, x, y, (x - x0) / (w - 1), (y - y0) / (h - 1));
    }, line);
  }
  // 太さが r0→r1 に変わる棒。tone には長さ方向 0..1 と横位置 -1..1 を渡す
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2.5) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L), R = Math.max(r0, r1);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return -1;
      return val(tone, x, y, t, (ey * ax - ex * ay) / (len * w || 1));
    }, line);
  }
  function dot(x, y, c) {
    if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c;
  }
  // c: 1=黒 2=白
  function stroke(p, w, c = 1) {
    const r = disc(w / 2);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= n; j++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * j / n), y = Math.round(a[1] + (b[1] - a[1]) * j / n);
        for (let k = 0; k < r.length; k += 2) dot(x + r[k], y + r[k + 1], c);
      }
    }
  }
  // 黒ふち付きの白い四芒星
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const w = Math.max(1, r * 0.26);
    poly([[x, y - r - 0.4], [x + w, y - w], [x + r + 0.4, y], [x + w, y + w], [x, y + r + 0.4], [x - w, y + w], [x - r - 0.4, y], [x - w, y - w]], 0, 2);
  }

  // ステージ解放鍵　12fps・48コマ
  const P = 48;

  function scene(t) {
    const p = (t + 22) % 48;
    let lift = 0;
    if (p >= 10 && p < 14) lift = [7, 14, 18, 16][p - 10];
    else if (p >= 14 && p < 38) lift = p === 16 || p === 17 ? 17 : 15;
    else if (p >= 38 && p < 43) lift = [11, 8, 5, 3, 1][p - 38];
    const sx = p >= 4 && p < 10 ? (p % 2 ? 2 : -2) : 0;
    const hit = p === 10 || p === 43 ? 2 : 0;
    const open = lift >= 10;
    const cx = 78 + sx;

    // 解放の後光
    if (open) {
      for (let i = 0; i < 14; i++) {
        const a = i * Math.PI / 7 + t / P * Math.PI * 2 / 7 * 2;
        const c = Math.cos(a), s = Math.sin(a);
        cap(78 + c * 49, 80 + s * 49, 78 + c * (i % 2 ? 58 : 66), 80 + s * (i % 2 ? 58 : 66), 1, 2.6, 0, 1.6);
      }
    }

    // 弾ける光粒
    if (p >= 10 && p < 32) {
      const q = (p - 10) / 22, reach = 1 - (1 - q) * (1 - q);
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * Math.PI * 2 + 0.25, far = i % 2 ? 0.76 : 1;
        const x = 78 + Math.cos(a) * (26 + 40 * reach) * far;
        const y = 66 + Math.sin(a) * (24 + 36 * reach) * far + q * q * 12;
        spark(x, y, Math.round((i % 2 ? 6 : 9) * (1 - q) + 1));
      }
    }
    // U字の金具
    const cy = 52 - lift;
    const shackle = [];
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI + i / 20 * Math.PI;
      shackle.push([cx + Math.cos(a) * 31, cy + Math.sin(a) * 31]);
    }
    shackle.push([cx + 31, 88], [cx + 17, 88]);
    for (let i = 20; i >= 0; i--) {
      const a = Math.PI + i / 20 * Math.PI;
      shackle.push([cx + Math.cos(a) * 17, cy + Math.sin(a) * 17]);
    }
    shackle.push([cx - 17, 79 - lift], [cx - 31, 79 - lift]);
    poly(shackle, (x, y) => {
      let n, light;
      if (y < cy) {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) || 1;
        n = (r - 24) / 7;
        light = -n * (dx * 0.6 + dy * 0.8) / r;
      } else {
        n = x < cx ? (x - cx + 24) / 7 : (x - cx - 24) / 7;
        light = -n * 0.6;
      }
      return clamp(0.42 - light * 0.55 + Math.abs(n) * Math.abs(n) * 0.3 - (Math.abs(n + 0.35) < 0.18 ? 0.45 : 0));
    }, 3);
    if (open) stroke([[cx - 29, 77 - lift], [cx - 19, 77 - lift]], 2, 1);

    // 錠前の本体
    const top = 72 + hit;
    rrect(cx - 42, top, 85, 69, 15, (x, y) => clamp(0.2 + (x - cx) / 130 + (y - top - 30) / 140), 3);
    rrect(cx - 36, top + 6, 73, 57, 11, 1, 0);
    rrect(cx - 34, top + 8, 69, 53, 9, (x, y) => {
      const d = (x - cx) + (y - top) * 0.8;
      if ((d > -14 && d < -6) || (d > 0 && d < 3)) return 0;
      return clamp(0.3 + (x - cx) / 110 + (y - top - 26) / 100);
    }, 0);
    stroke([[cx - 33, top + 4], [cx + 20, top + 3]], 1.4, 2);
    for (const [x, y] of [[-27, 15], [27, 15], [-27, 53], [27, 53]]) {
      ell(cx + x, top + y, 3.4, 3.4, (a, b, u, v) => clamp(0.35 + u * 0.5 + v * 0.5), 1.8);
      dot(cx + x - 1, top + y - 1, 2);
    }

    // 鍵穴
    ell(cx, top + 33, 17, 17, (x, y, u, v) => clamp(0.3 - u * 0.3 - v * 0.3), 2.5);
    ell(cx, top + 28, 7.5, 7.5, 1, 0);
    poly([[cx - 4, top + 30], [cx + 4, top + 30], [cx + 8, top + 45], [cx - 8, top + 45]], 1, 0);
    if (open) {
      ell(cx, top + 28, 4, 4, 0, 0);
      poly([[cx - 1.5, top + 31], [cx + 1.5, top + 31], [cx + 4, top + 42], [cx - 4, top + 42]], 0, 0);
    } else {
      const s = -30 + ((t * 5) % 90);
      for (let y = top + 10; y < top + 60; y++) {
        const x = cx + s - (y - top - 30) * 0.5;
        if (Math.abs(x - cx) < 30 && Math.hypot(x - cx, y - top - 33) > 19) stroke([[x, y], [x + 4, y]], 1, 2);
      }
    }

    if (p >= 10 && p < 17) spark(cx - 30, 70, [10, 15, 18, 15, 11, 8, 5][p - 10]);
    if (open) {
      spark(22, 30, 6 + Math.round(4 * Math.sin(p * Math.PI / 6)));
      spark(132, 46, 6 + Math.round(4 * Math.sin(p * Math.PI / 6 + 2)));
      spark(133, 130, 5 + Math.round(3 * Math.sin(p * Math.PI / 6 + 4)));
    }
  }

  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_key_unlock_mono;
},
function(){
const gui_hourglass_timer_mono = (() => {
  const S = 156, N = S * S, LO = 8, HI = 147;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = v => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
  const val = (t, x, y, a, b) => (typeof t === "function" ? t(x, y, a, b) : t);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (discs[r] = o);
  }
  const msk = new Uint8Array(N), ids = new Int32Array(N), cols = new Uint8Array(N);
  let count = 0;
  function add(x, y, d) {
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1;
    ids[count] = i;
    cols[count++] = ink(d, x, y);
  }
  // 集めた面の外側に黒い輪郭を付けてから塗る
  function finish(line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = ids[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X >= LO && Y >= LO && X <= HI && Y <= HI && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < count; n++) { g[ids[n]] = cols[n]; msk[ids[n]] = 0; }
    count = 0;
  }
  // fn は黒の濃さ 0..1 を返し、形の外では -1
  function shape(x0, y0, x1, y1, fn, line = 2.5) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = fn(x, y);
        if (d >= 0) add(x, y, d);
      }
    }
    finish(line);
  }
  function poly(p, tone, line = 2.5) {
    let top = 999, bot = -999;
    for (const q of p) { if (q[1] < top) top = q[1]; if (q[1] > bot) bot = q[1]; }
    const ya = Math.max(LO, Math.round(top)), yb = Math.min(HI, Math.round(bot));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const s = Math.min(bot - 0.01, Math.max(top + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xb = Math.min(HI, Math.round(xs[i + 1]));
        for (let x = Math.max(LO, Math.round(xs[i])); x <= xb; x++) {
          const d = val(tone, x, y);
          if (d >= 0) add(x, y, d);
        }
      }
    }
    finish(line);
  }
  // 両端が細くなる弧
  function band(cx, cy, r, half, a0, a1, tone, line = 2) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * r / 5)), p = [], q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, w = half * (0.4 + 0.6 * Math.sin(Math.PI * i / n));
      const c = Math.cos(a), s = Math.sin(a);
      p.push([cx + c * (r + w), cy + s * (r + w)]);
      q.push([cx + c * (r - w), cy + s * (r - w)]);
    }
    poly(p.concat(q.reverse()), tone, line);
  }
  // 黒ふち付きの白い四芒星
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const w = Math.max(1, r * 0.26);
    poly([[x, y - r - 0.4], [x + w, y - w], [x + r + 0.4, y], [x + w, y + w], [x, y + r + 0.4], [x - w, y + w], [x - r - 0.4, y], [x - w, y - w]], 0, 2);
  }

  // 制限時間砂時計　12fps・48コマ
  const P = 48;

  // 本体を回転前の座標 (u, v) で描く
  function body(u, v, t, prog, beat, flowing, hTop, hBot, slope) {
    const au = u < 0 ? -u : u, av = v < 0 ? -v : v;
    if (av > 59) return -1;
    if (av >= 45) {
      // 上下の赤い板
      const hw = 37 + beat;
      const a = au - (hw - 6), b = Math.abs(av - 52) - 1;
      if (au > hw || (a > 0 && b > 0 && a * a + b * b > 38)) return -1;
      if (av < 46.6 || (av >= 54 && av < 55.2)) return 1;
      if (av >= 55.2) return clamp(0.02 + (u + hw) / (hw * 3.2));
      if (av >= 48.4 && av < 50.4 && u > -hw + 4 && u < hw * 0.35) return 0;
      return clamp(0.56 + (u / hw) * 0.34 + (v < 0 ? -0.06 : 0.08));
    }
    // 左右の柱
    if (au >= 27.5 && au <= 34.5) {
      const n = (au - 31) / 3.5 * (u < 0 ? -1 : 1);
      if (au < 28.8 || au > 33.2) return 1;
      if ((av > 37 && av < 39.2) || av < 2.2) return 1;
      return n < -0.3 ? 0 : n < 0.3 ? 0.3 : 0.74;
    }
    let w = 3.4 + 20.6 * ease((av - 1) / 25);
    if (av > 35) w -= (av - 35) * 0.55;
    if (au > w + 0.6) return -1;
    if (au > w - 0.8) return 1;
    if (av < 1.6) return au > w - 3.4 ? 1 : 0.5;
    let sand = false;
    if (v < 0) {
      const dip = flowing ? 5.5 * Math.max(0, 1 - au / w) : 0;
      sand = hTop > 0.8 && v >= -hTop + dip;
    } else {
      const surf = 44 - hBot + (au * 0.62 - 5) * slope;
      sand = hBot > 0.8 && v >= surf;
      if (!sand && flowing && au < 1.4 && (Math.floor(v - t * 3) % 6 + 6) % 6 < 4) return 0.95;
      if (!sand && flowing && v > surf - 6 && au < 7 && (Math.round(u * 3 + v * 2 + t * 7) % 13 + 13) % 13 === 0) return 1;
    }
    if (sand) {
      const grain = (Math.round(u) * 7 + Math.round(v) * 13) % 17;
      if (au > w - 3.4) return 0.8;
      if (grain === 0) return 1;
      return clamp(0.5 + (u / w) * 0.26);
    }
    if (u > -w + 3 && u < -w + 5.4 && av > 8 && av < 36) return 0;
    return u > w - 6 ? 0.18 : 0;
  }

  function scene(t) {
    const p = (t + 12) % 48;
    const flip = p < 38 ? 0 : ease((p - 37) / 10);
    const prog = p < 38 ? p / 38 : 1;
    const angle = flip * Math.PI, ca = Math.cos(angle), sa = Math.sin(angle);
    const beat = t % 12 < 3 ? 2 - (t % 12 === 2 ? 1 : 0) : 0;
    const hTop = 36 * Math.pow(1 - prog, 0.65), hBot = 36 * Math.pow(prog, 0.65);
    const flowing = p > 0 && p < 37;

    shape(8, 8, 147, 147, (x, y) => {
      const dx = x - 77.5, dy = y - 77.5;
      return body(dx * ca + dy * sa, dy * ca - dx * sa, t, prog, beat, flowing, hTop, hBot, 1 - flip);
    }, 3);

    if (flip === 0) {
      const s = Math.sin(t / 24 * Math.PI * 2);
      spark(24, 72, Math.round(6 + 4 * s));
      spark(132, 90, Math.round(6 - 4 * s));
      if (beat) {
        for (const side of [-1, 1]) {
          band(77.5, 77.5, 58, 2, (side > 0 ? 0 : Math.PI) - 0.26, (side > 0 ? 0 : Math.PI) + 0.26, 0, 1.8);
        }
      }
    } else {
      for (const side of [0, Math.PI]) {
        band(77.5, 77.5, 63, 3, angle + side - 0.95, angle + side - 0.3, 0, 2);
      }
    }
  }

  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_hourglass_timer_mono;
},
function(){
const gui_dice_random_mono = (() => {
  const S = 156, N = S * S, LO = 8, HI = 147;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = v => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
  const val = (t, x, y, a, b) => (typeof t === "function" ? t(x, y, a, b) : t);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (discs[r] = o);
  }
  const msk = new Uint8Array(N), ids = new Int32Array(N), cols = new Uint8Array(N);
  let count = 0;
  function add(x, y, d) {
    const i = y * S + x;
    if (msk[i]) return;
    msk[i] = 1;
    ids[count] = i;
    cols[count++] = ink(d, x, y);
  }
  // 集めた面の外側に黒い輪郭を付けてから塗る
  function finish(line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = ids[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X >= LO && Y >= LO && X <= HI && Y <= HI && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < count; n++) { g[ids[n]] = cols[n]; msk[ids[n]] = 0; }
    count = 0;
  }
  // fn は黒の濃さ 0..1 を返し、形の外では -1
  function shape(x0, y0, x1, y1, fn, line = 2.5) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = fn(x, y);
        if (d >= 0) add(x, y, d);
      }
    }
    finish(line);
  }
  function poly(p, tone, line = 2.5) {
    let top = 999, bot = -999;
    for (const q of p) { if (q[1] < top) top = q[1]; if (q[1] > bot) bot = q[1]; }
    const ya = Math.max(LO, Math.round(top)), yb = Math.min(HI, Math.round(bot));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const s = Math.min(bot - 0.01, Math.max(top + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xb = Math.min(HI, Math.round(xs[i + 1]));
        for (let x = Math.max(LO, Math.round(xs[i])); x <= xb; x++) {
          const d = val(tone, x, y);
          if (d >= 0) add(x, y, d);
        }
      }
    }
    finish(line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2.5) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return u * u + v * v > 1.02 ? -1 : val(tone, x, y, u, v);
    }, line);
  }
  function dot(x, y, c) {
    if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c;
  }
  // 黒ふち付きの白い四芒星
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const w = Math.max(1, r * 0.26);
    poly([[x, y - r - 0.4], [x + w, y - w], [x + r + 0.4, y], [x + w, y + w], [x, y + r + 0.4], [x - w, y + w], [x - r - 0.4, y], [x - w, y - w]], 0, 2);
  }

  // ランダム決定印　12fps・48コマ
  const P = 48;
  const H = 33, R = 9;
  const PIPS = {
    1: [[0, 0]],
    2: [[-1, -1], [1, 1]],
    3: [[-1, -1], [0, 0], [1, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]]
  };
  // [軸, 向き, 目の数]
  const FACES = [[1, -1, 1], [2, 1, 3], [0, 1, 5], [0, -1, 2], [2, -1, 4], [1, 1, 6]];

  const HULL_PTS = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    for (const d of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]]) {
      const len = Math.hypot(d[0], d[1], d[2]);
      HULL_PTS.push([sx * (H - R + R * d[0] / len), sy * (H - R + R * d[1] / len), sz * (H - R + R * d[2] / len)]);
    }
  }

  function hull(p) {
    p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = list => {
      const h = [];
      for (const q of list) {
        while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
        h.push(q);
      }
      h.pop();
      return h;
    };
    return half(p).concat(half(p.slice().reverse()));
  }

  function scene(t) {
    const spin = t >= 18 && t < 42 ? ease((t - 18) / 24) * Math.PI * 2 : 0;
    const cy = 78 + Math.round(3 * Math.sin(t / 24 * Math.PI * 2));
    const ay = -0.7 + spin, ax = -0.56, az = -0.17;
    const c1 = Math.cos(ay), s1 = Math.sin(ay), c2 = Math.cos(ax), s2 = Math.sin(ax), c3 = Math.cos(az), s3 = Math.sin(az);
    const rot = v => {
      const x = v[0] * c1 + v[2] * s1, z = v[2] * c1 - v[0] * s1;
      const y = v[1] * c2 - z * s2, w = v[1] * s2 + z * c2;
      return [x * c3 - y * s3, x * s3 + y * c3, w];
    };
    const proj = v => { const q = rot(v); return [78 + q[0], cy + q[1]]; };
    const glow = (t >= 6 && t < 17) || t >= 43;

    const stars = [0, 1, 2].map(i => {
      const a = t / P * Math.PI * 2 + i * Math.PI * 2 / 3 + 0.5;
      return { a, front: Math.sin(a) > 0.2 };
    });
    const orbit = a => [78 + Math.cos(a) * 61, 78 + Math.sin(a) * 27 - Math.cos(a) * 24];
    const star = o => {
      for (let k = 3; k >= 1; k--) {
        const q = orbit(o.a - k * 0.15);
        ell(q[0], q[1], 2.6 - k * 0.5, 2.6 - k * 0.5, 0, 1.5);
      }
      const q = orbit(o.a);
      spark(q[0], q[1], o.front ? 9 : 7);
    };
    stars.filter(o => !o.front).forEach(star);

    poly(hull(HULL_PTS.map(proj)), (x, y) => clamp(0.18 + (x - 78) / 150 + (y - cy) / 170), 3);

    for (const [axis, sign, value] of FACES) {
      const n = [0, 0, 0];
      n[axis] = sign;
      const nr = rot(n);
      if (nr[2] < 0.1) continue;
      const a = (axis + 1) % 3, b = (axis + 2) % 3;
      const at = (u, v) => { const q = [0, 0, 0]; q[axis] = sign * H; q[a] = u; q[b] = v; return proj(q); };

      const s = H - 3.5, r = 8, face = [];
      for (const [ku, kv, from] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
        for (let i = 0; i <= 4; i++) {
          const an = (from + i / 4) * Math.PI / 2;
          face.push(at(ku * (s - r) + Math.cos(an) * r, kv * (s - r) + Math.sin(an) * r));
        }
      }
      const light = Math.max(0, -0.45 * nr[0] - 0.74 * nr[1] + 0.5 * nr[2]);
      const dark = clamp(0.5 - light * 0.6);
      const o = at(0, 0);
      poly(face, (x, y) => clamp(dark + (x - o[0] + y - o[1]) / 260), 1.2);

      const size = value === 1 ? 10.5 : 5.6;
      for (const [pu, pv] of PIPS[value]) {
        const ring = k => {
          const list = [];
          for (let i = 0; i < 16; i++) {
            const an = i * Math.PI / 8;
            list.push(at(pu * H * 0.45 + Math.cos(an) * size * k, pv * H * 0.45 + Math.sin(an) * size * k));
          }
          return list;
        };
        if (glow) {
          poly(ring(1.3), 1, 0);
          poly(ring(0.85), 0, 0);
        } else {
          poly(ring(1), dark > 0.55 ? 0 : 1, dark > 0.55 ? 1.6 : 0);
          if (value === 1) { poly(ring(0.62), 0, 0); poly(ring(0.38), 0.8, 0); }
          else if (dark <= 0.55) { const q = at(pu * H * 0.45 - 1.4, pv * H * 0.45 - 1.4); dot(Math.round(q[0]), Math.round(q[1]), 2); }
        }
      }
    }

    stars.filter(o => o.front).forEach(star);

    if (glow) {
      const k = t >= 43 ? t - 43 : t - 6;
      const size = [4, 7, 10, 12, 12, 11, 10, 8, 7, 5, 4][k];
      spark(28, 24, size);
      spark(130, 130, size - 2);
    }
    // 浮遊を示す影
    const w = 30 - (cy - 78) * 1.5;
    if (spin === 0) ell(78, 142, w, 3.4, 0.62, 0);
  }

  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_dice_random_mono;
}
]);
