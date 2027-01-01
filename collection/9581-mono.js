window.pixelBatch("9581-mono",[
function(){
const furn_stool_step_mono = (() => {
  // 木製踏み台　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  // 木目: 流れに沿った細い線と節
  function wood(d, slope, seed) {
    return (x, y) => {
      const w = Math.sin((y - slope * x) * 0.95 + Math.sin(x * 0.075 + seed) * 2.4 + seed);
      if (w > 0.94) return 1;
      if (w > 0.72) return d + 0.22;
      return hash(x >> 1, y) > 0.965 ? d + 0.4 : d;
    };
  }
  function post(d, seed) {
    return (x, y) => {
      const w = Math.sin((x + y * 0.1) * 0.95 + Math.sin(y * 0.08 + seed) * 2.2);
      return w > 0.93 ? 1 : w > 0.7 ? d + 0.2 : d;
    };
  }
  const TOP = [[42, 30], [122, 22], [139, 45], [60, 54]];
  const LOW = [[17, 80], [84, 74], [102, 96], [37, 102]];
  function peg(x, y) {
    ell(x, y, 3.2, 2.4, 0.75, 1);
    dot(x - 1, y - 1, 2); dot(x, y - 1, 2);
  }
  function stool() {
    // 右の脚板（アーチ型のくりぬき）
    poly([[90, 56], [135, 52], [144, 133], [128, 134], [124, 116], [117, 108], [108, 110], [104, 133], [89, 135]], post(0.34, 2));
    poly([[129, 55], [135, 52], [144, 133], [138, 133]], post(0.75, 1), -1);
    stroke([[105, 131], [108, 111], [117, 109], [123, 116], [127, 133]], 3.2, 1);
    peg(128, 68); peg(131, 100); peg(98, 122);
    // 上段の下の奥板
    poly([[43, 40], [96, 60], [96, 84], [43, 86]], post(0.72, 5));
    // 上段
    poly([[42, 30], [60, 54], [60, 67], [42, 42]], post(0.68, 3));
    poly(TOP, wood(0.12, -0.09, 1));
    poly([[60, 54], [139, 45], [139, 58], [60, 67]], wood(0.42, -0.11, 4));
    stroke([[61, 55], [138, 46]], 2.2, 0);
    stroke([[46, 39], [130, 31]], 1.2, 1);
    stroke([[46, 41], [130, 33]], 1.2, 0);
    peg(56, 34); peg(116, 29); peg(70, 61); peg(130, 54);
    // 下段の脚板
    poly([[18, 91], [38, 111], [37, 145], [18, 126]], post(0.66, 6));
    poly([[37, 110], [99, 104], [102, 141], [87, 142], [84, 129], [77, 122], [66, 120], [57, 124], [52, 133], [51, 145], [37, 145]], post(0.26, 9));
    stroke([[53, 141], [53, 133], [58, 125], [66, 122], [76, 123], [83, 129], [86, 140]], 3.2, 1);
    poly([[37, 112], [99, 106], [99, 111], [37, 118]], 0.8, -1);
    peg(44, 126); peg(93, 119);
    // 下段
    poly([[17, 80], [37, 102], [37, 114], [17, 91]], post(0.7, 2));
    poly(LOW, wood(0.14, -0.08, 7));
    poly([[37, 102], [102, 96], [102, 108], [37, 114]], wood(0.4, -0.09, 8));
    stroke([[38, 103], [101, 97]], 2.2, 0);
    stroke([[27, 90], [92, 84]], 1.2, 1);
    stroke([[27, 92], [92, 86]], 1.2, 0);
    peg(27, 82); peg(81, 78); peg(46, 108); peg(94, 103);
  }
  // 天板を斜めに走る光
  function sheen(p, pos) {
    poly(p, (x, y) => {
      const d = Math.abs(x + y * 0.8 - pos);
      return d < 4 ? 0 : d < 8 && (x + y) % 3 ? 0.04 : null;
    }, -1);
  }
  function scene(f) {
    bake("stool", stool);
    sheen(TOP, f * 5.5 - 10);
    sheen(LOW, ((f + 8) % 48) * 5.5 - 10);
    twinkle(f, 18, 116, 31, 8);
    twinkle(f, 34, 32, 86, 7);
    twinkle(f, 2, 68, 58, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_stool_step_mono;
},
function(){
const furn_bedside_lamp_mono = (() => {
  // 丸いナイトライト　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  const CX = 76, CY = 63, R = 42;
  const CRATERS = [[91, 53, 9], [64, 80, 8], [89, 82, 6], [57, 48, 5.5], [76, 35, 4.5], [101, 70, 4], [74, 62, 3]];
  function turned(x, y) {
    const d = cyl(40, 112, 0.12, 0.9)(x);
    if (y === 120 || y === 126) return 1;
    if (y === 121 || y === 127) return d - 0.3;
    return Math.sin(y * 1.3 + Math.sin(x * 0.09) * 2) > 0.9 ? d + 0.3 : d;
  }
  function base() {
    stroke(bez([106, 130], [128, 130], [112, 142], [132, 137]), 3, 1);
    rrect(129, 133, 139, 141, 2, 0.5);
    ell(CX, 101, 34, 9, 0.85);
    area(38, 100, 114, 143, (x, y) => inPoly([[44, 101], [108, 101], [113, 130], [39, 130]], x, y) || inEll(x, y, CX, 130, 37, 12), turned, 2.5);
  }
  function collar() {
    area(38, 96, 114, 118, (x, y) => y >= 103 && inEll(x, y, CX, 103, 35, 12) && !inEll(x, y, CX, 98, 31, 10), (x, y) => cyl(41, 111, 0, 0.65)(x), 2);
    ell(CX, 123, 8, 6, sph(CX, 123, 8, 6, -0.1, 0.8), 2);
    stroke([[CX, 123], [CX + 3, 119]], 2.4, 1);
    for (const x of [50, 54, 58]) stroke([[x, 116], [x - 1, 125]], 1.4, 0);
  }
  // 球の陰影とクレーターは一度だけ計算する
  const LIT = new Float32Array(N), MARK = new Float32Array(N);
  const unit = sph(CX, CY, R, R, 1, 0);
  for (let y = CY - R - 1; y <= CY + R + 1; y++) {
    for (let x = CX - R - 1; x <= CX + R + 1; x++) {
      const i = y * S + x;
      LIT[i] = unit(x, y);
      for (const [cx, cy, r] of CRATERS) {
        const q = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
        if (q < r) MARK[i] = 0.2 - (x - cx + y - cy) / r * 0.1;
        else if (q < r + 1.6 && x - cx + y - cy > 0) MARK[i] = -9;
      }
    }
  }
  function scene(f) {
    const p = 0.5 + 0.5 * Math.sin(f / 48 * TAU);
    // 光の筋
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (0.86 + i * 0.128), len = 1.5 + 6 * (0.5 + 0.5 * Math.sin(f / 24 * TAU + i * 2.1)) * (0.4 + p * 0.6);
      const r0 = R + 6, r1 = r0 + len;
      stroke([[CX + Math.cos(a) * r0, CY + Math.sin(a) * r0], [CX + Math.cos(a) * r1, CY + Math.sin(a) * r1]], 2.4, 0, 1.5);
    }
    bake("base", base);
    // 脈打つ月の球
    const lo = -0.55 - p * 0.35, hi = 0.68 - p * 0.24;
    ell(CX, CY, R, R, (x, y) => {
      const i = y * S + x, m = MARK[i], d = hi - (hi - lo) * LIT[i];
      return m < -1 ? 0 : m ? Math.max(d, 0) + m : d;
    }, 2.5);
    for (const [cx, cy, r] of CRATERS) {
      if (r > 4) for (let a = 2.6; a < 5.2; a += 0.16) dot(rnd(cx + Math.cos(a) * r), rnd(cy + Math.sin(a) * r), 1);
    }
    // 内側からにじむ輪
    const rr = 14 + p * 16;
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU + f * TAU / 192;
      const x = rnd(CX - 8 + Math.cos(a) * rr), y = rnd(CY - 8 + Math.sin(a) * rr);
      dot(x, y, 2); dot(x + 1, y, 2);
    }
    bake("collar", collar);
    twinkle(f, 4, 24, 30, 8);
    twinkle(f, 20, 133, 48, 7);
    twinkle(f, 34, 130, 102, 7);
    twinkle(f, 12, 24, 92, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_bedside_lamp_mono;
},
function(){
const app_dishwasher_mini_mono = (() => {
  // 卓上食洗機　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  function body() {
    rrect(28, 134, 48, 145, 3, 0.9);
    rrect(98, 134, 118, 145, 3, 0.9);
    poly([[24, 34], [40, 20], [138, 20], [121, 34]], (x, y) => (y < 24 ? 0.3 : 0.1));
    poly([[121, 34], [138, 20], [139, 124], [121, 139]], (x, y) => 0.42 + (y - 30) * 0.003 + (x > 133 ? 0.2 : 0));
    for (let y = 48; y < 76; y += 6) stroke([[126, y], [134, y - 7]], 2, 1);
    rrect(20, 33, 122, 139, 8, (x, y) => (x > 114 ? 0.22 : y > 131 ? 0.35 : x < 25 ? 0.12 : 0), 2.5);
    stroke([[24, 52], [119, 52]], 2, 1);
    for (const x of [34, 47, 60]) {
      ell(x, 43, 4, 4, sph(x, 43, 4, 4, 0, 0.8), 1.5);
    }
    rrect(70, 39, 93, 48, 2, 1, 1);
    // 取っ手
    rrect(36, 56, 106, 63, 3, (x, y) => (y < 59 ? 0 : y > 61 ? 0.75 : 0.3), 2);
    rrect(27, 68, 115, 125, 9, (x, y) => (y < 72 ? 0.25 : x > 109 || y > 120 ? 0.75 : 0.45), 2);
    stroke([[34, 132], [108, 132]], 2, 1);
    for (let x = 58; x < 86; x += 5) stroke([[x, 135], [x, 137]], 2, 1);
  }
  const inGlass = (x, y) => inRR(x, y, 34, 74, 108, 118, 6);
  const PLATES = [52, 71, 90];
  function plate(cx) {
    ell(cx, 92, 8, 17, (x, y) => (x - cx + (y - 92) * 0.3 > 5 ? 0.28 : 0), 1.5);
    area(cx - 7, 78, cx + 7, 106, (x, y) => inEll(x, y, cx, 92, 6, 13) && !inEll(x, y, cx, 92, 4.5, 11.5), 1, 0);
    ell(cx + 0.5, 92, 2.6, 8, (x, y) => (x > cx ? 0.12 : 0.4), 0);
  }
  function scene(f) {
    bake("body", body);
    rrect(34, 74, 108, 118, 6, (x, y) => 0.92 - (118 - y) * 0.002 - (inEll(x, y, 71, 112, 42, 22) ? 0.14 : 0), 2);
    // ラックと皿
    stroke([[37, 108], [105, 108]], 1.6, 0);
    for (let x = 42; x <= 102; x += 10) stroke([[x, 108], [x, 102]], 1.6, 0);
    PLATES.forEach(plate);
    stroke([[37, 111], [105, 111]], 1.6, 0);
    // 回る噴射アーム
    const len = 8 + 25 * Math.abs(Math.cos(f / 24 * TAU));
    stroke([[71 - len, 115], [71 + len, 115]], 3, 0, 1);
    ell(71, 115, 3, 2.5, 0.4, 1);
    // 水しぶき
    for (let i = 0; i < 24; i++) {
      const p = ((f + i * 5) % 16) / 16;
      const x = rnd(71 + (hash(i, 3) - 0.5) * 66 + (hash(i, 7) - 0.5) * 16 * p);
      const y = rnd(112 - Math.sin(p * Math.PI * 0.8) * (26 + hash(i, 5) * 14));
      if (!inGlass(x, y - 3) || !inGlass(x, y + 2) || PLATES.some(c => inEll(x, y, c, 92, 11, 20))) continue;
      stroke([[x, y], [x, y + (p < 0.45 ? 4 : 1)]], p < 0.45 ? 1.6 : 2.6, 0, 1);
    }
    // 泡
    for (let i = 0; i < 6; i++) {
      const t = (f + i * 8) % 24;
      const x = 41 + (i * 29) % 60, y = 100 - t - (i % 3) * 3, r = 2 + t / 8;
      if (t > 19) {
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) stroke([[x + a * 3, y + b * 3], [x + a * 5, y + b * 5]], 1.4, 0);
      } else if (inGlass(x - r, y) && inGlass(x + r, y)) {
        area(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (u, v) => Math.abs(Math.hypot(u - x, v - y) - r) < 0.7, 0, 0);
        dot(rnd(x - r / 2), rnd(y - r / 2), 2);
      }
    }
    // ガラスの反射
    stroke([[38, 92], [54, 76]], 1.8, 0);
    stroke([[38, 99], [42, 95]], 1.8, 0);
    // 表示ランプ
    for (let i = 0; i < 4; i++) {
      const on = Math.floor(f / 6) % 4 >= i;
      for (let y = 42; y < 46; y++) { dot(73 + i * 5, y, on ? 2 : 1); dot(74 + i * 5, y, on ? 2 : 1); dot(75 + i * 5, y, on ? 2 : 1); }
    }
    ell(108, 43, 4.5, 4.5, f % 24 < 14 ? 0 : 0.6, 2);
    if (f % 24 < 14) { dot(108, 36, 1); dot(101, 43, 1); dot(115, 43, 1); }
    twinkle(f, 6, 30, 40, 7);
    twinkle(f, 30, 118, 27, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_dishwasher_mini_mono;
},
function(){
const app_electric_griddle_mono = (() => {
  // たこ焼きホットプレート　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  function body() {
    rrect(11, 98, 26, 110, 4, (x, y) => (y < 101 ? 0.4 : 1));
    rrect(130, 98, 145, 110, 4, (x, y) => (y < 101 ? 0.4 : 1));
    rrect(28, 126, 44, 137, 3, 1);
    rrect(112, 126, 128, 137, 3, 1);
    poly([[28, 58], [128, 58], [142, 101], [14, 101]], (x, y) => (y < 62 ? 0.25 : 0.55), 2.5);
    poly([[33, 62], [123, 62], [135, 97], [21, 97]], 0.9, 1.5);
    stroke([[22, 97], [134, 97]], 1.6, 0);
    rrect(14, 101, 142, 129, 9, (x, y) => (y < 105 ? 0.1 : y > 122 ? 0.82 : x < 22 ? 0.3 : x > 130 ? 0.82 : 0.62), 2.5);
    stroke([[19, 108], [137, 108]], 2.2, 0);
    stroke([[19, 111], [137, 111]], 1.2, 1);
    stroke([[24, 115], [24, 121]], 2, 0);
    ell(48, 119, 6, 6, 1, 1);
    rrect(62, 115, 90, 123, 4, 0, 1.5);
    for (const x of [69, 76, 83]) ell(x, 119, 2, 2, 0.7, 0);
    ell(114, 119, 8, 8, sph(114, 119, 8, 8, -0.2, 0.75), 2);
    stroke([[114, 119], [119, 115]], 2.4, 1);
    for (let i = 0; i < 5; i++) { const a = Math.PI * (0.9 + i * 0.3); dot(rnd(114 + Math.cos(a) * 12), rnd(119 + Math.sin(a) * 11), 2); }
  }
  function takoyaki(cx, cy, r, seed) {
    ell(cx, cy + r * 0.45, r + 2.5, r * 0.62, 1, -1);
    const shade = sph(cx, cy, r, r, 0.08, 0.85);
    ell(cx, cy, r, r * 0.95, (x, y) => shade(x, y) + (hash((x + seed) >> 2, y >> 2) > 0.7 ? 0.28 : 0), 2);
    // ソース
    area(cx - r, cy - r, cx + r, cy + 4, (x, y) => inEll(x, y, cx, cy, r - 1.5, r * 0.95 - 1.5) &&
      y < cy + r * 0.05 + Math.sin(x * 0.9 + seed) * 2, (x, y) => (x - cx + y - cy < -r * 0.95 ? 0.7 : 1), 0);
    // マヨネーズ
    const z = [];
    for (let i = 0; i <= 4; i++) z.push([cx - r * 0.62 + i * r * 0.31, cy - r * 0.42 + (i % 2 ? -1.7 : 1.4)]);
    stroke(z, 1.3, 0);
    // 青のり
    for (let i = 0; i < 3; i++) dot(rnd(cx + (hash(seed, i) - 0.5) * r), rnd(cy - r * 0.15 + (hash(i, seed) - 0.5) * 3), 2);
    ell(cx - r * 0.45, cy + r * 0.2, 1.8, 1.4, 0, 0);
  }
  function balls() {
    [46, 68, 90, 112].forEach((x, i) => takoyaki(x, 69, 10, i * 5 + 1));
    [40, 65, 91, 117].forEach((x, i) => takoyaki(x, 86, 12.5, i * 7 + 3));
  }
  function scene(f) {
    bake("body", body);
    bake("balls", balls);
    steam(46, 55, 38, f, 0);
    steam(79, 52, 44, f, 1);
    steam(112, 55, 38, f, 2);
    // ランプの明滅
    ell(48, 119, 3.5, 3.5, f % 24 < 15 ? 0 : 0.6, 0);
    // たこ焼きの艶
    twinkle(f, 2, 35, 83, 6);
    twinkle(f, 14, 86, 82, 6);
    twinkle(f, 26, 64, 66, 5);
    twinkle(f, 36, 113, 83, 6);
    twinkle(f, 42, 108, 66, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_electric_griddle_mono;
},
function(){
const app_hand_blender_mono = (() => {
  // ハンドブレンダー　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  // 軸: 右上→左下。ux,uy=軸方向 nx,ny=直交（右下が正）
  const ux = -0.621, uy = 0.784, nx = 0.784, ny = 0.621;
  const side = (x, y) => (x - 118) * nx + (y - 24) * ny;
  const white = w => (x, y) => {
    const s = side(x, y) / w;
    return s > 0.72 ? 0.75 : s > 0.4 ? 0.42 : s > 0.1 ? 0.18 : s < -0.78 ? 0.3 : 0;
  };
  const metal = w => (x, y) => {
    const s = side(x, y) / w;
    return s < -0.75 ? 0.7 : s < -0.2 ? 0 : s < 0.1 ? 0.35 : s < 0.35 ? 1 : s < 0.7 ? 0.55 : 0.2;
  };
  const at = (d, s) => [118 + ux * d + nx * s, 24 + uy * d + ny * s];
  function body() {
    // コード
    const cord = bez(at(-6, 0), [148, 8], [140, 66], [128, 90]);
    stroke(cord, 4.5, 1);
    stroke(cord.slice(2, 18), 1, 0);
    const tail = bez([128, 90], [118, 112], [142, 112], [136, 130]);
    stroke(tail, 4.5, 1);
    stroke(tail.slice(2, 18), 1, 0);
    rrect(129, 128, 143, 140, 3, (x, y) => (x < 133 ? 0 : 0.6), 2);
    stroke([[133, 141], [133, 145]], 2.4, 1);
    stroke([[139, 141], [139, 145]], 2.4, 1);
    cap(...at(-4, 0), ...at(4, 0), 10, 11, metal(11), 2);
    cap(...at(7, 0), ...at(48, 0), 15, 14, white(15), 2.5);
    stroke([at(11, -1), at(42, -1)], 14, (x, y) => (side(x, y) < -4 ? 0.55 : 0.85), 1.5);
    for (let d = 30; d <= 42; d += 4) stroke([at(d, -4), at(d, 3)], 1.4, 0);
    ell(...at(16, -1), 5.5, 5.5, sph(...at(16, -1), 5.5, 5.5, -0.3, 0.7), 1.5);
    ell(...at(25, -1), 2.6, 2.6, 0, 1.5);
    // 首の輪
    poly([at(58, -12), at(65, -12), at(65, 12), at(58, 12)], metal(12), 2);
    cap(...at(68, 0), ...at(100, 0), 7.5, 7.5, metal(8), 2);
    poly([at(67, -10), at(72, -10), at(72, 10), at(67, 10)], metal(10), 2);
    // 先端ガード
    poly([at(95, -8), at(95, 8), at(105, 16), at(116, 20), at(124, 21), at(124, -21), at(116, -20), at(105, -16)], metal(21), 2.5);
    for (const s of [-11, 0, 11]) cap(...at(108, s * 0.85), ...at(117, s), 2.6, 3.4, 1, 0);
    stroke([at(120, -20), at(120, 20)], 1.6, 0);
  }
  const TIP = at(125, 0), TILT = Math.atan2(ny, nx);
  function scene(f) {
    // 広がる波紋
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 8) % 24, rx = 16 + t * 0.8, ry = 4 + t * 0.25, cx = TIP[0] + 4, cy = 134;
      area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => y > cy - 1 && inEll(x, y, cx, cy, rx, ry) && !inEll(x, y, cx, cy, rx - 1.8, ry - 1.3), t > 15 && k ? 1 : 0, 1);
    }
    // 弾ける小さな泡
    for (let i = 0; i < 9; i++) {
      const t = (f + i * 11) % 24, right = i % 3 === 2;
      const sx = right ? 78 + (i * 7) % 20 : 23 + (i * 13) % 32, sy = right ? 124 - (i * 5) % 12 : 116 - (i * 11) % 30;
      const x = sx + (right ? t * 0.55 : -t * 0.3), y = sy - t * 1.25, r = 1.8 + t * 0.14 + (i % 3) * 0.5;
      if (t < 19) {
        ell(x, y, r, r, sph(x, y, r, r, -0.5, 0.55), 1.4);
      } else if (t < 22) {
        for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) stroke([[x + a * (r + 1), y + b * (r + 1)], [x + a * (r + 4), y + b * (r + 4)]], 1.5, 0, 1);
      }
    }
    bake("body", body);
    // 回転する銀刃
    ell(TIP[0], TIP[1], 21, 8.5, 0.92, 2.5, TILT);
    ell(TIP[0], TIP[1], 17, 6, (x, y) => (hash(x, y + f % 4 * 7) > 0.86 ? 0 : null), -1, TILT);
    for (let k = 0; k < 4; k++) {
      const a = f * TAU / 16 + k * TAU / 4;
      const q = [TIP[0] + nx * Math.cos(a) * 16 + ux * Math.sin(a) * 6, TIP[1] + ny * Math.cos(a) * 16 + uy * Math.sin(a) * 6];
      cap(TIP[0], TIP[1], q[0], q[1], 2.6, 0.8, k % 2 ? 0.3 : 0, 0);
    }
    ell(TIP[0], TIP[1], 3.2, 2.6, sph(TIP[0], TIP[1], 3, 3, 0, 0.7), 1);
    // 回転の風切り
    for (let k = 0; k < 2; k++) {
      const a0 = f * TAU / 24 + k * Math.PI, p = [];
      for (let i = 0; i <= 8; i++) {
        const a = a0 + i * 0.12;
        p.push([TIP[0] + nx * Math.cos(a) * 28 + ux * Math.sin(a) * 15, TIP[1] + ny * Math.cos(a) * 28 + uy * Math.sin(a) * 15]);
      }
      stroke(p, 1.8, 0, 1.2);
    }
    twinkle(f, 10, 100, 34, 7);
    twinkle(f, 32, 66, 90, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_hand_blender_mono;
},
function(){
const app_desk_heater_mono = (() => {
  // 小型足元ヒーター　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  // 上が大きく丸い筐体
  function shell(dx, dy, tone, line) {
    area(20 + dx, 22 + dy, 94 + dx, 138 + dy, (x, y) => {
      const u = x - dx, v = y - dy;
      return v < 70 ? inRR(u, v, 20, 22, 94, 138, 32) : inRR(u, v, 20, 40, 94, 138, 12);
    }, tone, line);
  }
  function body() {
    rrect(30, 134, 52, 145, 3, 0.9);
    rrect(72, 134, 94, 145, 3, 0.9);
    shell(13, -4, (x, y) => 0.55 + (x > 102 ? 0.2 : 0) - (y < 34 ? 0.3 : 0), 2.5);
    shell(0, 0, (x, y) => (x > 87 ? 0.3 : y > 131 ? 0.35 : x > 82 && y > 40 ? 0.1 : 0), 2.5);
    stroke(bez([26, 66], [26, 36], [40, 28], [54, 27]), 2, 0.4);
    rrect(31, 44, 83, 116, 18, (x, y) => (y < 48 || x < 35 ? 0.7 : 0.3), 2);
    // 吹き出し口の下の操作部
    ell(46, 126, 5, 5, sph(46, 126, 5, 5, -0.2, 0.8), 1.5);
    stroke([[46, 126], [46, 122]], 2, 1);
    for (let x = 58; x <= 78; x += 5) stroke([[x + 2, 122], [x, 130]], 2, 1);
  }
  function scene(f) {
    bake("body", body);
    const p = 0.5 + 0.5 * Math.sin(f / 24 * TAU);
    // 赤熱するヒーター
    rrect(36, 49, 78, 111, 13, (x, y) => {
      const d = Math.abs(((y - 57) % 12 + 12) % 12 - (((y - 57) % 12 + 12) % 12 > 6 ? 12 : 0));
      return clamp(d * 0.22 + 0.2 - p * 0.24 + Math.abs(x - 57) * 0.006);
    }, 2);
    for (let y = 57; y <= 105; y += 12) {
      const z = [];
      for (let x = 39; x <= 75; x += 4) z.push([x, y + (((x - 39) / 4 + (f >> 1)) % 2 ? -1.6 : 1.6)]);
      stroke(z, 2.8, 0);
    }
    for (const x of [50, 64]) stroke([[x, 50], [x, 110]], 1.4, 1);
    // 上のつまみ
    rrect(46, 13, 72, 23, 4, (x, y) => (y < 16 ? 0.15 : (x % 5 < 2 ? 1 : 0.55)), 2);
    ell(80, 30, 2.6, 2.6, f % 24 < 14 ? 0 : 0.7, 1.8);
    // 前へ流れる暖気
    [[50, 0], [68, 9], [86, 4], [104, 15]].forEach(([y, ph], k) => {
      let part = [];
      const flush = () => { if (part.length > 4) stroke(part, 3.4, k % 2 ? 0.12 : 0, 1.6); part = []; };
      for (let x = 100 + (k % 2) * 3; x <= 143; x++) {
        if (((x - f * 2 + ph) % 24 + 24) % 24 < 17) part.push([x, y + (x - 100) * (k - 1.5) * 0.14 + Math.sin((x - f * 2) * TAU / 24) * 4]);
        else flush();
      }
      flush();
    });
    // 熱の粒
    for (let i = 0; i < 7; i++) {
      const t = (f + i * 7) % 24;
      const x = 101 + t * 1.7, y = 44 + (i * 31) % 76 - t * 0.3;
      if (t < 20) ell(x, y, 1.4, 1.4, 0, 1.3);
    }
    twinkle(f, 14, 27, 50, 7);
    twinkle(f, 38, 88, 120, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_desk_heater_mono;
},
function(){
const app_electric_fan_stand_mono = (() => {
  // リビング扇風機　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  const CX = 68, CY = 53, R = 40;
  function stand() {
    // 台座
    area(30, 120, 106, 145, (x, y) => inEll(x, y, CX, 133, 36, 10) || inEll(x, y, CX, 136, 36, 8), (x, y) => (inEll(x, y, CX, 132, 34, 8) ? (x > 84 ? 0.25 : 0) : 0.75), 2.5);
    for (let i = 0; i < 3; i++) ell(56 + i * 12, 136.5, 3.4, 2.2, i === 1 ? 1 : 0, 1.5);
    rrect(62, 108, 75, 132, 2, cyl(62, 75, -0.1, 0.8), 2);
    rrect(60, 106, 77, 112, 2, cyl(60, 77, 0.1, 0.95), 2);
    rrect(65, 88, 72, 106, 1, cyl(65, 72, -0.1, 0.8), 2);
    poly([[58, 87], [79, 87], [75, 101], [62, 101]], cyl(58, 79, 0, 0.75), 2);
    ell(68, 95, 2.5, 2.5, 1, 0);
  }
  function scene(f) {
    bake("stand", stand);
    ell(CX, CY, R, R, sph(CX, CY, R, R, -0.6, 0.45), 2.5);
    // 回る五枚羽根
    const turn = f * TAU / 20;
    area(CX - 34, CY - 34, CX + 34, CY + 34, (x, y) => {
      const r = Math.hypot(x - CX, y - CY);
      if (r > 34 || r < 6) return false;
      const k = ((Math.atan2(y - CY, x - CX) - turn - r * 0.026) / (TAU / 5) % 1 + 1) % 1;
      return k < 0.2 + 0.5 * Math.sin(clamp((r - 4) / 31) * Math.PI * 0.72);
    }, (x, y) => {
      const r = Math.hypot(x - CX, y - CY);
      const k = ((Math.atan2(y - CY, x - CX) - turn - r * 0.026) / (TAU / 5) % 1 + 1) % 1;
      return k < 0.09 ? 0 : 0.28 + k * 0.95;
    }, 1.5);
    // 前ガード（地が黒なら白線、白なら黒線）
    const flip = (x, y) => { x = rnd(x); y = rnd(y); const i = y * S + x; if (g[i]) g[i] = g[i] === 1 ? 2 : 1; };
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU;
      for (let r = 27; r < R - 2; r++) flip(CX + Math.cos(a) * r, CY + Math.sin(a) * r);
    }
    for (let a = 0; a < TAU; a += 0.035) flip(CX + Math.cos(a) * 27, CY + Math.sin(a) * 27);
    area(CX - R - 4, CY - R - 4, CX + R + 4, CY + R + 4, (x, y) => {
      const r = Math.hypot(x - CX, y - CY);
      return r >= R - 1 && r <= R + 3.5;
    }, (x, y) => (x - CX + y - CY > 22 ? 0.6 : x - CX + y - CY > -10 ? 0.15 : 0), 2);
    ell(CX, CY, 10, 10, sph(CX, CY, 10, 10, -0.4, 0.8), 2.5);
    ell(CX, CY, 4, 4, 0.55, 1);
    dot(CX - 1, CY - 2, 2); dot(CX - 2, CY - 1, 2);
    // 涼しい風
    [[24, 0, 111], [42, 14, 116], [61, 7, 115], [80, 23, 108]].forEach(([y, ph, x0], k) => {
      let part = [];
      const flush = () => { if (part.length > 4) stroke(part, 2.8, 0, 1.5); part = []; };
      for (let x = x0; x <= 144; x++) {
        if (((x - f * 2 + ph) % 24 + 24) % 24 < 16) part.push([x, y + Math.sin((x - f * 2) * TAU / 24 + k) * 3]);
        else flush();
      }
      flush();
    });
    twinkle(f, 8, 40, 26, 7);
    twinkle(f, 30, 122, 96, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_electric_fan_stand_mono;
},
function(){
const app_futon_dryer_mono = (() => {
  // 白い布団乾燥機　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  const HOSE = bez([54, 90], [46, 4], [106, 4], [116, 46], 60);
  function body() {
    rrect(24, 132, 42, 144, 3, 0.9);
    rrect(68, 132, 86, 144, 3, 0.9);
    poly([[82, 90], [98, 79], [99, 123], [84, 138]], (x, y) => 0.4 + (x > 93 ? 0.3 : 0), 2.5);
    poly([[18, 93], [34, 79], [98, 79], [84, 93]], (x, y) => (y < 84 ? 0.25 : 0.08), 2.5);
    rrect(16, 89, 86, 138, 11, (x, y) => (y > 131 ? 0.45 : x > 78 ? 0.25 : y > 126 ? 0.15 : 0), 2.5);
    // ダイヤル
    ell(35, 108, 12, 12, 0.6, 2);
    ell(35, 108, 9, 9, sph(35, 108, 9, 9, -0.35, 0.75), 1.5);
    stroke([[35, 108], [40, 102]], 2.6, 1);
    for (let i = 0; i < 7; i++) { const a = Math.PI * (0.75 + i * 0.25); dot(rnd(35 + Math.cos(a) * 15), rnd(108 + Math.sin(a) * 15), 1); }
    for (let y = 100; y <= 118; y += 5) { stroke([[55, y], [75, y]], 2.4, 1); stroke([[56, y + 2], [74, y + 2]], 1, 0.35); }
    stroke([[19, 127], [83, 127]], 3, 0.7);
    stroke([[22, 93], [44, 93]], 1.2, 0);
    // ホースの根元
    ell(54, 87, 14, 5, 0.75, 2);
  }
  function hose() {
    for (let i = 0; i < HOSE.length; i += 4) {
      const [x, y] = HOSE[i];
      ell(x, y, 10.5, 10.5, sph(x, y, 10.5, 10.5, -0.35, 0.8), 2);
    }
  }
  function nozzle() {
    poly([[107, 40], [125, 40], [141, 62], [93, 68]], (x, y) => (x + y * 0.3 > 142 ? 0.55 : x + y * 0.3 > 130 ? 0.2 : 0), 2.5);
    rrect(105, 37, 127, 45, 3, cyl(105, 127, 0.1, 0.85), 2);
    ell(117, 66, 24, 7, 0.5, 2.5, -0.12);
    ell(117, 66, 20, 4.5, 1, 0, -0.12);
    for (let x = 103; x <= 131; x += 7) stroke([[x, 62 + (x < 115 ? 3 : 1)], [x + 2, 68 - (x - 100) * 0.1]], 1.6, 0.35);
  }
  function scene(f) {
    bake("body", body);
    bake("hose", hose);
    // ホースを流れる風のつや
    const t = (f % 16) / 16;
    for (let k = 0; k < 3; k++) {
      const i = rnd((k + t) * 19);
      if (i > 3 && i < 56) { const [x, y] = HOSE[i]; ell(x - 2, y - 2, 2.6, 2.6, 0, 1); }
    }
    bake("nozzle", nozzle);
    // 吹き出す温風
    [[101, -0.12, 0], [113, -0.03, 11], [125, 0.07, 5], [136, 0.16, 17]].forEach(([x0, slant, ph], k) => {
      let part = [];
      const flush = () => { if (part.length > 4) stroke(part, 3.4, 0, 1.7); part = []; };
      for (let y = 76; y <= 138 - (k % 2) * 6; y++) {
        if (((y - f * 2 + ph) % 24 + 24) % 24 < 16) part.push([x0 + (y - 72) * slant + Math.sin((y - f * 2) * TAU / 24 + k) * 3.5, y]);
        else flush();
      }
      flush();
    });
    ell(52, 133, 2.2, 2.2, f % 24 < 14 ? 0 : 0.8, 1);
    twinkle(f, 10, 26, 96, 7);
    twinkle(f, 28, 72, 40, 7);
    twinkle(f, 40, 137, 34, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_futon_dryer_mono;
},
function(){
const app_mini_radio_clock_mono = (() => {
  // 卓上時計ラジオ　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  function body() {
    stroke([[112, 56], [136, 22]], 3.6, 1);
    stroke([[118, 48], [134, 25]], 1.2, 0);
    ell(137, 20, 5, 5, sph(137, 20, 5, 5, -0.3, 0.9), 2);
    rrect(28, 134, 46, 144, 3, 0.95);
    rrect(98, 134, 116, 144, 3, 0.95);
    rrect(32, 45, 48, 58, 3, cyl(32, 48, 0, 0.8), 2);
    rrect(54, 45, 70, 58, 3, cyl(54, 70, 0, 0.8), 2);
    // 奥行き
    rrect(24, 50, 142, 128, 18, (x, y) => (y < 58 ? 0.3 : 0.65), 2.5);
    rrect(14, 56, 132, 138, 18, (x, y) => (y > 130 ? 0.5 : x > 123 ? 0.32 : y > 122 ? 0.25 : y < 61 ? 0 : 0.09), 2.5);
    stroke(bez([20, 80], [20, 62], [28, 61], [44, 61]), 2, 0);
    // スピーカー
    ell(52, 97, 31, 31, (x, y) => (x + y < 149 ? 0.75 : 0.25), 2);
    ell(52, 97, 26, 26, (x, y) => {
      const d = Math.hypot(x - 52, y - 97);
      const hole = ((x % 4) + 4) % 4 < 2 && ((y % 4) + 4) % 4 < 2;
      return hole ? (d > 19 ? 0.55 : 0.1) : 1;
    }, 1.5);
    // つまみ台と周波数目盛り
    rrect(88, 100, 126, 128, 8, 0.4, 1.5);
    stroke([[90, 95], [124, 95]], 1.4, 1);
    for (let x = 90; x <= 124; x += 4) stroke([[x, 95], [x, x % 3 ? 93 : 91]], 1.2, 1);
    stroke([[106, 90], [106, 97]], 2, 1);
  }
  function knob(x, y, a) {
    ell(x, y, 8, 8, sph(x, y, 8, 8, 0.15, 1), 2);
    ell(x, y, 5, 5, sph(x, y, 5, 5, -0.2, 0.8), 1);
    stroke([[x, y], [x + Math.cos(a) * 5, y + Math.sin(a) * 5]], 2.4, 1);
  }
  function note(x, y) {
    stroke([[x + 3, y], [x + 3, y - 11], [x + 8, y - 8]], 2.2, 0, 1.6);
    ell(x, y, 3.8, 3, 0, 1.8, -0.4);
  }
  function scene(f) {
    bake("body", body);
    const beat = f % 8 < 3 ? 1.6 : 0;
    ell(52, 97, 9 + beat, 9 + beat, sph(52, 97, 10, 10, -0.4, 0.95), 2);
    // 青い表示窓
    rrect(87, 63, 127, 88, 5, (x, y) => (y < 66 || x < 90 ? 0.35 : 0), 2);
    rrect(91, 67, 123, 84, 2, 1, 0);
    for (let i = 0; i < 6; i++) {
      const h = rnd(7 + 6 * Math.sin(f * TAU / 16 + i * 1.9) * Math.sin(f * TAU / 48 + i));
      for (let k = 0; k < Math.max(2, h); k++) {
        if (k % 3 === 2) continue;
        for (let w = 0; w < 3; w++) dot(93 + i * 5 + w, 82 - k, 2);
      }
    }
    knob(98, 114, -2.2 + Math.sin(f * TAU / 48) * 0.5);
    knob(117, 114, -0.9 - Math.sin(f * TAU / 48) * 0.5);
    // 音の波
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 8) % 16, r = 34 + t * 0.9;
      for (const [a0, a1] of [[2.75, 3.35], [3.75, 4.2]]) {
        const p = [];
        for (let i = 0; i <= 6; i++) {
          const a = a0 + (a1 - a0) * i / 6;
          p.push([52 + Math.cos(a) * r, 97 + Math.sin(a) * r]);
        }
        if (t < 13 && r < 46) stroke(p, 2.4, 0, 1.4);
      }
    }
    // 漂う音符
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      if (t > 40) continue;
      note(rnd([24, 66, 86][i] + Math.sin(t * TAU / 24) * 4), rnd(45 - t * 0.62));
    }
    twinkle(f, 6, 25, 68, 6);
    twinkle(f, 24, 137, 20, 7);
    twinkle(f, 38, 121, 68, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_mini_radio_clock_mono;
},
function(){
const app_water_flosser_mono = (() => {
  // 卓上ジェットウォッシャー　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  const NOZZLE = bez([102, 70], [102, 46], [101, 36], [115, 28]);
  function body() {
    // ホース
    const h = bez([74, 90], [92, 86], [74, 118], [98, 108]);
    // 台座
    rrect(18, 114, 130, 142, 10, (x, y) => (y > 135 ? 0.6 : x > 120 ? 0.3 : y > 130 ? 0.2 : 0), 2.5);
    poly([[22, 116], [32, 104], [122, 104], [127, 116]], (x, y) => (x > 90 ? 0.3 : 0.12), 2);
    stroke(h, 4.5, 1);
    stroke(h, 1.2, 0);
    // 操作部
    ell(40, 127, 8, 8, sph(40, 127, 8, 8, -0.2, 0.9), 2);
    stroke([[40, 127], [44, 123]], 2.4, 1);
    for (const x of [64, 78]) { ell(x, 128, 5, 5, sph(x, 128, 5, 5, 0, 0.9), 2); }
    rrect(92, 123, 120, 133, 4, 1, 1);
    // タンク
    rrect(27, 41, 77, 110, 9, 0, 2.5);
    rrect(24, 30, 80, 44, 5, (x, y) => (y < 34 ? 0.15 : x > 66 ? 0.85 : 0.55), 2.5);
    rrect(40, 22, 64, 31, 3, cyl(40, 64, 0.1, 0.85), 2);
    rrect(30, 105, 74, 112, 2, 0.7, 2);
    // ホルダーと持ち手
    rrect(93, 98, 113, 112, 3, 0.8, 2);
    rrect(94, 68, 111, 103, 7, cyl(94, 111, -0.1, 0.8), 2.5);
    rrect(96, 82, 109, 94, 4, (x, y) => ((y % 4) < 2 ? 0.95 : 0.45), 1);
    ell(102.5, 75, 3.5, 3.5, sph(102.5, 75, 3.5, 3.5, 0, 1), 1.5);
  }
  function scene(f) {
    bake("body", body);
    // 水位と泡
    const level = x => 58 + Math.sin((x + f * 2) * TAU / 24) * 2;
    area(30, 54, 74, 103, (x, y) => inRR(x, y, 30, 44, 74, 103, 7) && y >= level(x), (x, y) => (y < level(x) + 2 ? 1 : 0.22 + (y - 58) * 0.011 + (x > 64 ? 0.18 : 0)), 0);
    for (let i = 0; i < 7; i++) {
      const t = (f + i * 7) % 24;
      const x = 38 + (i * 13) % 30 + Math.sin(t * TAU / 12 + i) * 2, y = 99 - t * 1.5 - (i % 2) * 3, r = 1.8 + (i % 3);
      if (y - r > 62) {
        ell(x, y, r, r, 0, 1.2);
        if (r > 2.5) dot(rnd(x + 1), rnd(y + 1), 1);
      }
    }
    stroke([[34, 50], [34, 96]], 3.4, 0);
    stroke([[40, 50], [40, 56]], 1.6, 0.5);
    for (let y = 62; y <= 94; y += 8) stroke([[65, y], [72, y]], 1.6, y % 16 === 14 ? 0 : 1);
    // ノズル
    stroke(NOZZLE, 5.5, 0, 2);
    stroke(NOZZLE.map(p => [p[0] + 1, p[1] + 1]), 1.2, 0.5);
    cap(114, 29, 119, 26, 4, 3, 0.8, 1.5);
    // まっすぐ出る水流
    const jet = s => [123 + 19 * s, 23.5 - 11 * s];
    let part = [];
    const flush = () => { if (part.length > 1) stroke(part, 3.4, 0, 1.5); part = []; };
    for (let i = 0; i <= 30; i++) {
      if (((i * 1 - f * 2) % 12 + 12) % 12 < 8) part.push(jet(i / 30));
      else flush();
    }
    flush();
    // 弾ける水滴
    for (let i = 0; i < 7; i++) {
      const t = (f + i * 5) % 16;
      const x = 139 + Math.cos(i * 2.3) * t * 0.4, y = 18 + t * (i % 3) * 0.6 + t * t * 0.22;
      if (x < 145 && t > 1 && t < 14) cap(x, y - 3, x, y, 0.5, 2.1, 0, 1.4);
    }
    ell(98, 128, 1.8, 1.8, f % 24 < 16 ? 0 : 1, 0);
    ell(106, 128, 1.8, 1.8, f % 24 < 8 ? 0 : 0.6, 0);
    ell(114, 128, 1.8, 1.8, f % 48 < 24 ? 0 : 1, 0);
    twinkle(f, 4, 108, 16, 7);
    twinkle(f, 20, 68, 50, 6);
    twinkle(f, 36, 133, 90, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_water_flosser_mono;
}
]);
