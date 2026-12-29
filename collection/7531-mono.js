window.pixelBatch("7531-mono",[
function(){
const person_lacquer_kintsugi_mono = (() => {
  // 金粉の筆で器を蘇らせる優しい金継ぎ職人　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function scene(f, ph) {
    const br = Math.round(Math.sin(ph) * 1.2);
    const samue = (x, y, l) => ((x + y * 2) % 7 === 0 ? 0.55 : 0.04 + Math.max(0, l - 0.6) * 0.8);
    // 胴（作務衣）
    poly(bez([18, 124], [14, 84], [28, 60 + br], [52, 58 + br], 12).concat(bez([52, 58 + br], [76, 60 + br], [86, 84], [80, 124], 10)), samue, 2.4);
    path([[42, 61 + br], [56, 82 + br], [66, 63 + br]], 6, "W", 1.5);
    path([[42, 61 + br], [56, 82 + br], [66, 63 + br]], 1.2, "K");
    path([[56, 82 + br], [52, 104], [54, 122]], 1.6, 0.6);
    // 首と頭
    cap(52, 52 + br, 54, 64 + br, 7, 7, "W", 2);
    ell(55, 37 + br, 20, 21, (x, y, l) => 0.72 + l * 0.5, 2.3, 0.2);
    // 髪とお団子
    ell(31, 19 + br, 10, 9, (x, y, l) => (x - y) % 5 === 0 ? 0.6 : l - 0.7, 2);
    poly(bez([35, 52 + br], [24, 30], [36, 12 + br], [57, 14 + br], 12).concat(bez([57, 14 + br], [74, 15 + br], [80, 28 + br], [76, 38 + br], 8), bez([76, 38 + br], [68, 24 + br], [56, 28 + br], [50, 30 + br], 8), [[46, 42 + br], [44, 54 + br]]),
      (x, y, l) => ((x * 2 - y) % 7 === 0 ? 0.55 : Math.max(0, l - 0.72) * 1.4), 2);
    path(bez([37, 26 + br], [42, 18 + br], [52, 17 + br], [62, 19 + br], 8), 1.8, "W");
    path([[34, 25 + br], [28, 28 + br]], 2.6, "W", 1);
    ell(46, 43 + br, 3, 4.5, "W", 1.3);
    // 伏し目の優しい顔
    path([[57, 39 + br], [61, 41 + br], [65, 39 + br]], 1.8, "K");
    path([[70, 39 + br], [73, 40 + br], [75, 39 + br]], 1.8, "K");
    path([[56, 33 + br], [64, 32 + br]], 1.2, "K");
    path([[69, 40 + br], [72, 46 + br], [69, 47 + br]], 1.2, "K");
    path([[61, 51 + br], [65, 53 + br], [69, 51 + br]], 1.4, "K");
    for (let k = 0; k < 3; k++) seg(52 + k * 3, 49 + br, 54 + k * 3, 46 + br, 1, "K");
    // 低い作業台
    poly([[10, 122], [146, 122], [146, 133], [10, 133]], (x, y) => y < 125 ? 1 : (x + (y >> 1) * 13) % 23 < 9 && y % 4 === 0 ? 0.15 : 0.55, 2.4);
    rect(20, 134, 9, 8, 0.2, 2); rect(127, 134, 9, 8, 0.2, 2);
    // 割れた茶碗
    const bowl = [[72, 90]].concat(bez([72, 90], [74, 114], [92, 122], [108, 122], 10), bez([108, 122], [126, 122], [142, 114], [144, 90], 10));
    poly(bowl, (x, y, l, u) => 0.04 + Math.max(0, 0.75 - Math.abs(u - 0.2) * 3.5) * 0.9 + clamp((u - 0.82) * 4) * 0.25, 2.5);
    ell(108, 90, 36, 9, "W", 2);
    ell(108, 91, 31, 6.4, (x, y, l, u, v) => 0.62 - v * 0.38, 0);
    ell(108, 121, 17, 3.5, "W", 1.5);
    // 金継ぎの線
    const cr = [[120, 97], [114, 103], [118, 108], [108, 112], [111, 117], [104, 121]];
    path(cr, 3.6, "W", 1.3);
    path([[114, 103], [100, 101], [94, 107], [84, 104]], 2.8, "W", 1.2);
    path([[118, 108], [128, 110], [134, 106]], 2.2, "W", 1);
    // 筆の動き
    const t = (1 - Math.cos(ph)) / 2 * (cr.length - 1.01), i = Math.floor(t), k = t - i;
    const tx = cr[i][0] + (cr[i + 1][0] - cr[i][0]) * k, ty = cr[i][1] + (cr[i + 1][1] - cr[i][1]) * k;
    const hx = 92 + (tx - 108) * 0.6, hy = 72 + (ty - 108) * 0.5;
    // 腕と手
    cap(36, 76 + br, 56, 100, 11, 9, samue, 2.2);
    cap(56, 100, hx - 8, hy + 6, 9, 6.5, samue, 2.2);
    cap(hx - 9, hy + 7, hx - 5, hy + 3, 5.4, 5, "W", 1.6);
    seg(hx - 8, hy - 9, tx - 1, ty - 4, 3, 0.55, 1.6);
    cap(tx - 2, ty - 6, tx, ty, 2.6, 0.6, "K", 1);
    ell(hx, hy, 7.5, 6, lit(0.65, 1.3), 2, 0.5);
    path([[hx - 3, hy - 1], [hx + 4, hy + 2]], 1.2, "K");
    // 左手は器を支える
    cap(48, 100, 76, 112, 8, 6, samue, 2);
    ell(78, 111, 7, 6, lit(0.65, 1.3), 1.8);
    path([[78, 109], [84, 111]], 1.2, "K");
    spark(tx, ty, 3 + Math.sin(ph * 6) * 1.5);
    twinkle(f, 10, 94, 107, 6);
    twinkle(f, 26, 128, 110, 6);
    twinkle(f, 40, 140, 74, 7);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return person_lacquer_kintsugi_mono;
},
function(){
const nonogram_pixel_grid_mono = (() => {
  // 黒マスを塗って絵が出るお絵かき盤　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  const HEART = ["..##...##..", ".####.####.", "##..#######", "#.#########", "###########", ".#########.", "..#######..", "...#####...", "....###....", ".....#....."];
  function board() {
    // 盤の厚みと外枠
    poly([[22, 24], [134, 24], [142, 34], [142, 142], [30, 142], [22, 132]], (x, y) => ((x + y) % 4 === 0 ? 0.55 : 0.04), 2.3);
    poly([[15, 17], [135, 17], [135, 135], [15, 135]], (x, y, l, u, v) => (u + v > 1.3 ? ((x - y + 160) % 3 === 0 ? 0.2 : 0.8) : 0.97), 2.3);
    path([[19, 131], [19, 21], [131, 21]], 2, "W");
    path([[20, 132], [132, 132], [132, 20]], 1.6, "K");
    for (const [x, y] of [[23, 25], [127, 25], [23, 127], [127, 127]]) { ell(x, y, 3, 3, lit(0.2, 1.1), 1.2); seg(x - 1, y + 1, x + 1, y - 1, 1, "K"); }
    // ヒントの小さな印
    for (let c = 0; c < 11; c++) {
      let n = 0; for (let r = 0; r < 10; r++) if (HEART[r][c] === "#") n++;
      for (let k = 0; k < Math.ceil(n / 3); k++) rect(43 + c * 8, 37 - k * 5, 3, 3, 0, 0);
    }
    for (let r = 0; r < 10; r++) {
      const n = HEART[r].split("#").length - 1;
      for (let k = 0; k < Math.ceil(n / 4); k++) rect(34 - k * 5, 48 + r * 8, 3, 3, 0, 0);
    }
    rect(40, 45, 89, 81, 1, 1.6);
    for (let c = 0; c <= 11; c++) rect(40 + c * 8, 45, 1, 81, 0, 0);
    for (let r = 0; r <= 10; r++) rect(40, 45 + r * 8, 89, 1, 0, 0);
  }
  function scene(f, ph) {
    bake("board", board);
    const t = (f + 30) % 48; // 0..29 で塗り、29..43 で完成表示
    const cells = [];
    for (let r = 9; r >= 0; r--) for (let c = 0; c < 11; c++) if (HEART[r][c] === "#") cells.push([c, r]);
    const fading = t >= 44;
    const shown = fading ? Math.floor(cells.length * (48 - t) / 5) : Math.min(cells.length, Math.floor((t + 1) * cells.length / 30));
    const glow = t >= 30 && t < 44;
    for (let i = 0; i < shown; i++) {
      const [c, r] = cells[i], x = 41 + c * 8, y = 46 + r * 8;
      const wave = glow && Math.abs((c + r) - (t - 30) * 1.7) < 2;
      rect(x, y, 7, 7, wave ? ((X, Y) => ((X + Y) % 2 ? 1 : 0)) : 0, 0);
      rect(x + 1, y + 1, 2, 1, 1, 0); dot(x + 1, y + 2, 2);
      dot(x + 5, y + 5, 2);
    }
    if (!fading && shown < cells.length && shown > 0) {
      const [c, r] = cells[shown - 1], x = 41 + c * 8, y = 46 + r * 8;
      // えんぴつ
      cap(x + 9, y - 2, x + 24, y - 17, 4.5, 4.5, (X, Y, l, u, v) => (Math.abs(v) < 0.3 ? 0.3 : 0.55 + l * 0.6), 1.8);
      poly([[x + 4, y + 4], [x + 6, y - 5], [x + 13, y + 1]], 0.95, 1.8);
      poly([[x + 4, y + 4], [x + 5, y], [x + 8, y + 2]], 0, 0);
      cap(x + 22, y - 15, x + 25, y - 18, 4.5, 4.5, 0.15, 1.4);
    }
    if (glow) {
      const k = Math.sin((t - 30) / 14 * Math.PI);
      spark(30, 56, 8 * k); spark(137, 46, 7 * k); spark(128, 118, 9 * k); spark(48, 128, 6 * k);
    }
    twinkle(f, 2, 130, 22, 6);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nonogram_pixel_grid_mono;
},
function(){
const electric_pizza_oven_dome_mono = (() => {
  // 赤いドーム型の卓上電気ピザ窯　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function oven() {
    // 赤いドーム
    const dome = [[18, 106]].concat(bez([18, 106], [18, 56], [42, 33], [78, 33], 18), bez([78, 33], [114, 33], [138, 56], [138, 106], 18));
    poly(dome, (x, y) => {
      const nx = (x - 78) / 62, ny = (y - 106) / 75;
      const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return 0.04 + Math.max(0, -nx * 0.55 - ny * 0.6 + z * 0.55 - 0.3) * 0.75;
    }, 2.5);
    path(bez([28, 90], [29, 62], [44, 46], [64, 41], 14), 4, "W");
    path([[27, 96], [27, 100]], 3, "W");
    path(bez([128, 76], [133, 85], [134, 94], [134, 102], 8), 1.6, "W");
    // 取っ手
    path(bez([62, 33], [62, 17], [94, 17], [94, 33], 14), 7, "K");
    path(bez([62, 31], [63, 19], [93, 19], [94, 31], 14), 2, "W");
    rect(58, 31, 10, 5, lit(0.4, 1.2), 1.8); rect(88, 31, 10, 5, lit(0.4, 1.2), 1.8);
    // 窓枠
    const win = [[34, 104]].concat(bez([34, 104], [34, 64], [52, 52], [78, 52], 14), bez([78, 52], [104, 52], [122, 64], [122, 104], 14));
    poly(win, lit(0.45, 1.25), 2.2);
    // 台座
    poly([[11, 104], [145, 104], [145, 128], [138, 134], [18, 134], [11, 128]], (x, y, l, u, v) => (v < 0.2 ? 1 : (y % 3 === 0 ? 0.35 : 0.85 - u * 0.4)), 2.5);
    for (const x of [30, 126]) {
      ell(x, 119, 9.5, 9.5, "K", 1.8);
      path(arc(x, 119, 6.5, 6.5, 3.4, 4.9, 8), 1.6, "W");
    }
    for (let k = 0; k < 5; k++) rect(56 + k * 10, 123, 6, 3, 0, 0);
    rect(20, 135, 13, 6, 0.1, 2); rect(123, 135, 13, 6, 0.1, 2);
  }
  function scene(f, ph) {
    bake("oven", oven);
    const glowK = 0.5 + 0.5 * Math.sin(ph * 2);
    const win = [[40, 101]].concat(bez([40, 101], [40, 68], [55, 58], [78, 58], 12), bez([78, 58], [101, 58], [116, 68], [116, 101], 12));
    poly(win, (x, y) => {
      const d = Math.hypot(x - 78, (y - 92) * 1.3);
      return 1.18 - d / (78 + glowK * 26);
    }, 1.8);
    // 上のヒーター
    path([[52, 68], [60, 65], [68, 68], [76, 65], [84, 68], [92, 65], [100, 68], [106, 66]], 2.6, "K");
    // ピザ
    ell(78, 93, 34, 10, (x, y, l) => (hash(x >> 1, y >> 1) > 0.75 ? 0.25 : 0.55), 1.8);
    ell(78, 91, 28, 7, (x, y) => (hash(x >> 2, y >> 1) > 0.8 ? 0.65 : 1), 1);
    for (const [x, y] of [[61, 91], [74, 88], [89, 90], [80, 95], [98, 92]]) { ell(x, y, 4.2, 2.3, 0.22, 1); dot(x - 1, y - 1, 2); }
    for (const [x, y] of [[68, 93], [83, 87], [91, 95]]) seg(x, y, x + 2, y - 1, 2, "K");
    rect(44, 103, 69, 2, "K", 0);
    // ゆらめく熱気
    for (const [x, o] of [[58, 0], [78, 2.2], [98, 4.1]]) {
      const lift = ((f + o * 7) % 16) / 16;
      const p = [];
      for (let k = 0; k <= 8; k++) p.push([x + Math.sin(k * 0.9 - ph * 4 + o) * 2.4, 84 - lift * 5 - k * 1.5]);
      path(p, 1.4, "W", 1.2);
    }
    // 側面の熱
    for (const [x, d] of [[17, -1], [139, 1]]) {
      const p = [];
      for (let k = 0; k <= 22; k++) p.push([x + d * (2 - k * 0.12) + Math.sin(k * 0.45 - ph * 3) * 2.4, 56 - k]);
      path(p, 2, "W", 1.5);
    }
    ell(78, 119, 3.2, 3.2, glowK > 0.5 ? "W" : 0.4, 1.8);
    twinkle(f, 18, 106, 50, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_pizza_oven_dome_mono;
},
function(){
const drafting_lead_holder_mono = (() => {
  // 太い二ミリ芯を掴む金属製芯ホルダー　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function scene(f, ph) {
    const t = f % 48;
    const press = t < 8 ? 0 : t < 14 ? (t - 8) / 6 : t < 34 ? 1 : t < 40 ? 1 - (t - 34) / 6 : 0;
    const ux = Math.SQRT1_2, uy = -Math.SQRT1_2; // 先端→後端
    const P = (s, n) => [30 + ux * s - uy * n, 126 + uy * s + ux * n];
    const quad = (s0, s1, w0, w1, tone, line) => poly([P(s0, -w0), P(s1, -w1), P(s1, w1), P(s0, w0)], tone, line);
    // 芯
    const lead = 2 + press * 14;
    cap(...P(8, 0), ...P(8 - lead, 0), 4, 4, (x, y, l, u, v) => (v < -0.3 && v > -0.75 ? 1 : 0), 2);
    poly([P(8 - lead - 2, -3), P(8 - lead - 9, 0), P(8 - lead - 2, 3)], "K", 1.6);
    // 爪チャック
    const open = press * 4.5;
    for (const side of [-1, 1]) {
      const poly4 = [P(26, side * 2), P(26, side * 9), P(14, side * (7 + open)), P(5, side * (5.5 + open)), P(6, side * (2 + open * 0.8)), P(14, side * (2.5 + open * 0.5))];
      poly(poly4, side < 0 ? lit(0.75, 1.35) : lit(0.25, 0.9), 2);
    }
    path([P(25, 0), P(11, 0)], 1.6, "K");
    // 口金
    quad(24, 36, 9.5, 12, lit(0.3, 1.25), 2.2);
    path([P(27, -7), P(34, -9)], 2, "W");
    // グリップ（ローレット）
    quad(36, 70, 12.5, 12.5, (x, y) => ((x % 4 === 0) || (y % 4 === 0) ? 0 : (((x - y + 200) / 2 % 14) < 7 ? 1 : 0.6)), 2.4);
    quad(36, 70, -12.5, -12.5, 0.5, 0);
    path([P(38, 8), P(68, 8)], 3, "K");
    // 六角の青い軸
    quad(72, 134, -5, -5, 1, 0);
    quad(70, 136, 12.5, 12.5, 0.22, 2.4);
    poly([P(70, -12.5), P(136, -12.5), P(136, -5), P(70, -5)], (x, y) => ((x + y) % 2 ? 0.95 : 0.75), 0);
    poly([P(70, -4), P(136, -4), P(136, 4), P(70, 4)], (x, y) => ((x + y * 3) % 8 === 0 ? 0.7 : 0.18), 0);
    poly([P(70, 5), P(136, 5), P(136, 12.5), P(70, 12.5)], 0.02, 0);
    path([P(71, -4.5), P(135, -4.5)], 1.4, "K");
    path([P(71, 4.5), P(135, 4.5)], 1.2, "W");
    path([P(75, -9), P(116, -9)], 2, "W");
    for (let k = 0; k < 6; k++) path([P(92 + k * 4, -1.5), P(92 + k * 4, 1.5)], 1.4, "W");
    // 金属リングとクリップ
    quad(68, 73, 13.5, 13.5, lit(0.4, 1.3), 1.8);
    quad(134, 142, 13.5, 13.5, lit(0.35, 1.3), 1.8);
    path([P(132, -16), P(98, -18), P(94, -14)], 6, "K");
    path([P(132, -16.5), P(98, -18.5), P(95, -15)], 2.6, "W");
    path([P(134, -12), P(132, -16)], 5, "K");
    // ノック
    const k = press * 6;
    quad(142, 148, 6, 6, 0.6, 1.8);
    quad(147 - k, 159 - k, 8.5, 8, lit(0.15, 1.15), 2.2);
    quad(142, 144, 10, 10, lit(0.5, 1.3), 1.6);
    path([P(149 - k, -4), P(156 - k, -4)], 2, "W");
    if (t >= 8 && t < 18) {
      for (const n of [-13, 13]) path([P(156, n), P(148, n * 1.05)], 2, "W", 1.4);
    }
    twinkle(f, 14, 24, 110, 7);
    twinkle(f, 24, 46, 134, 5);
    twinkle(f, 40, 88, 52, 6);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drafting_lead_holder_mono;
},
function(){
const mudroom_cubby_locker_mono = (() => {
  // 仕切りとフックが並ぶ玄関の収納棚　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function cabinet() {
    // 背板の縦板
    rect(24, 24, 108, 106, (x, y) => (x % 12 === 0 ? 0.25 : ((x % 12 === 6 && hash(x, y >> 3) > 0.6) ? 0.6 : 0.86 - (y < 62 ? 0.12 : 0) - (y < 30 ? 0.3 : 0))), 2);
    const wood = (x, y) => ((y % 5 === 2 && hash(x >> 3, y) > 0.55) ? 0.3 : 1);
    rect(16, 18, 10, 122, (x, y) => (x > 22 ? 0.55 : (x % 5 === 0 && hash(x, y >> 4) > 0.4 ? 0.35 : 1)), 2);
    rect(130, 18, 10, 122, (x) => (x > 135 ? 0.3 : 0.7), 2);
    rect(12, 12, 132, 10, (x, y) => (y > 19 ? 0.5 : wood(x, y)), 2.2);
    rect(60, 22, 5, 30, wood, 1.6); rect(92, 22, 5, 30, wood, 1.6);
    rect(24, 52, 108, 8, (x, y) => (y > 57 ? 0.4 : wood(x, y)), 2);
    rect(26, 61, 104, 3, (x, y) => ((x + y) % 2 ? 0.7 : 0.2), 0);
    // 籠と箱
    poly([[29, 31], [57, 31], [54, 51], [32, 51]], (x, y) => (((x >> 2) + (y >> 2)) % 2 ? 0.75 : 0.25), 2);
    rect(28, 29, 30, 4, 0.9, 1.6);
    rect(68, 34, 22, 17, (x, y, l) => 0.5 + l * 0.35, 2);
    rect(66, 31, 26, 5, lit(0.3, 1), 1.6); rect(74, 40, 10, 6, "W", 1); rect(76, 42, 6, 1, 0, 0);
    ell(113, 43, 13, 8.5, (x, y, l) => (y % 4 === 0 ? 0.3 : 0.45 + l * 0.7), 2);
    path(arc(113, 37, 7, 4, Math.PI, TAU, 8), 2, "K");
    rect(100, 49, 27, 3, 0.95, 1.4);
    // フック板
    rect(27, 68, 102, 9, (x, y) => (y > 74 ? 0.45 : wood(x, y)), 1.8);
    for (const x of [40, 78, 116]) {
      ell(x, 72, 3.6, 3.6, lit(0.2, 1.2), 1.4);
      path([[x, 74], [x, 80], [x + 2, 83], [x + 5, 82], [x + 5, 79]], 2.6, "K");
      dot(x - 1, 71, 2);
    }
    // ベンチと靴
    rect(24, 108, 108, 7, (x, y) => (y < 111 ? 1 : wood(x, y) * 0.75), 2.2);
    rect(26, 117, 104, 20, (x, y) => (y < 124 ? 0.12 : 0.55 - (x > 100 ? 0.15 : 0)), 2);
    rect(76, 116, 5, 22, wood, 1.6);
    for (const [x, tone] of [[30, 0.1], [50, 0.1], [85, 0.92], [106, 0.92]]) {
      poly([[x, 126], [x + 8, 126], [x + 10, 130], [x + 17, 132], [x + 17, 136], [x, 136]], (X, Y) => (Y > 133 ? (tone < 0.5 ? 0.9 : 0.25) : tone), 1.8);
      seg(x + 8, 129, x + 12, 131, 1.2, tone < 0.5 ? "W" : "K");
    }
    rect(14, 140, 128, 3, 0.3, 1.6);
  }
  function scene(f, ph) {
    bake("cab", cabinet);
    // 帽子
    poly(bez([28, 93], [28, 76], [54, 76], [53, 93], 14), (x, y, l) => (x % 5 === 0 ? 0.3 : 0.4 + l * 0.6), 2);
    path([[30, 92], [58, 94]], 4, "K");
    // 揺れる紺色のバッグ
    const a = Math.sin(ph) * 0.13;
    const R = p => rot(p, 80, 81, a);
    path(R([[72, 92], [76, 82], [81, 80], [86, 82], [89, 92]]), 3, "K", 1);
    poly(R([[68, 89], [94, 89], [98, 105], [95, 108], [68, 108], [65, 105]]), (x, y, l) => ((x + y) % 5 === 0 ? 0.5 : 0.05 + Math.max(0, l - 0.65) * 0.9), 2.3);
    path(R([[68, 93], [80, 98], [94, 93]]), 1.6, "W");
    const b = R([[81, 99]])[0];
    ell(b[0], b[1], 2.6, 2.6, "W", 1.2);
    path(R([[70, 92], [68, 104]]), 1.4, "W");
    // 揺れるマフラー
    const sw = Math.sin(ph - 1) * 2.4;
    poly([[113, 82], [121, 80], [124 + sw, 102], [117 + sw, 104]], (x, y) => ((y >> 2) % 2 ? 0.95 : 0.25), 2);
    poly([[118, 82], [126, 84], [116 + sw * 0.6, 100], [110 + sw * 0.6, 97]], (x, y) => ((y >> 2) % 2 ? 0.75 : 0.15), 2);
    for (let k = 0; k < 4; k++) seg(117 + sw + k * 2.2, 104, 118 + sw * 1.2 + k * 2.2, 107, 1.2, "K");
    twinkle(f, 8, 122, 15, 5);
    twinkle(f, 30, 40, 70, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mudroom_cubby_locker_mono;
},
function(){
const overhead_projector_ohp_mono = (() => {
  // 透明シートを鏡で映す懐かしのOHP投影機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function machine() {
    // 本体
    poly([[14, 98], [30, 88], [128, 88], [116, 98]], (x, y) => (x % 3 === 0 && y % 2 === 0 ? 0.3 : 0.9), 2.2);
    poly([[116, 98], [128, 88], [128, 128], [116, 138]], (x, y) => ((x + y) % 3 === 0 ? 0.6 : 0.08), 2.2);
    rect(14, 98, 103, 41, (x, y, l, u, v) => (v < 0.1 ? 1 : 0.82 - u * 0.3 - v * 0.25), 2.4);
    for (let k = 0; k < 6; k++) { rect(22, 107 + k * 5, 38, 2, 0, 0); rect(22, 109 + k * 5, 38, 1, 1, 0); }
    ell(78, 117, 9, 9, "K", 1.6); path(arc(78, 117, 6, 6, 3.3, 4.8, 8), 1.6, "W"); seg(78, 117, 82, 112, 2, "W");
    ell(101, 117, 8, 8, lit(0.3, 1.2), 2); seg(101, 117, 101, 111, 2, "K");
    rect(72, 103, 36, 3, 0.15, 1);
    rect(20, 141, 12, 4, 0.1, 1.6); rect(98, 141, 12, 4, 0.1, 1.6);
  }
  function scene(f, ph) {
    const k = 0.5 + 0.5 * Math.sin(ph * 2);
    // 斜めの投影光
    const beam = [[83, 40], [97, 57], [16, 54 + k * 4], [12, 12 + k * 3], [52, 10]];
    poly([[84, 42], [96, 56], [12, 46], [12, 12], [46, 12]], (x, y) => {
      const d = Math.hypot(x - 90, y - 49), a = Math.atan2(y - 49, x - 90);
      if ((d - f * 2 + 960) % 24 < 3) return 1;
      return ((x + y) % 4 === 0 || (x - y + 156) % 4 === 0) && hash(x, y) > d / 130 ? 0 : 1;
    }, 1.2);
    path([[84, 42], [13, 13]], 1.4, "K"); path([[96, 56], [13, 45]], 1.4, "K");
    bake("body", machine);
    // 発光するガラス台
    poly([[30, 96], [43, 88], [102, 88], [91, 96]], (x, y) => ((x - y + 400 - f * 2) % 32 < 5 ? 0.5 : 1), 2.2);
    path([[36, 94], [45, 90], [96, 90]], 1, "K");
    twinkle(f, 8, 40, 86, 4);
    twinkle(f, 40, 108, 85, 4);
    // 支柱
    cap(133, 108, 133, 30, 5.5, 5.5, lit(0.05, 1.15), 2.3);
    seg(131, 34, 131, 100, 1.6, "W");
    rect(122, 102, 20, 16, lit(0.2, 1), 2);
    ell(140, 110, 5, 5, "K", 1.4); dot(139, 108, 2); dot(140, 108, 2);
    rect(127, 68, 12, 9, 0.2, 1.8);
    // 腕とレンズ
    cap(133, 62, 100, 62, 4.5, 4.5, lit(0.1, 1.1), 2);
    ell(84, 66, 19, 8.5, lit(0.1, 1.15), 2.3);
    ell(84, 68, 13, 4.5, (x, y) => (Math.hypot(x - 80, y - 67) < 4 + k * 3 ? 1 : 0.55), 1.4);
    rect(78, 55, 16, 8, 0.35, 1.8);
    // 斜め鏡
    poly([[72, 37], [83, 30], [106, 55], [96, 63]], lit(0.15, 0.7), 2.4);
    poly([[75, 38], [81, 34], [100, 54], [94, 59]], (x, y) => (((x - y + 300 - f) % 24) < 7 ? 0.35 : 1), 1.2);
    twinkle(f, 0, 86, 43, 8);
    twinkle(f, 16, 40, 26, 6);
    twinkle(f, 30, 58, 90, 7);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return overhead_projector_ohp_mono;
},
function(){
const lorenz_butterfly_attractor_mono = (() => {
  // 二つの渦を光点が描くローレンツ軌道　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  // 交点から左右の渦へ広がる入れ子の軌道
  function orbit(side, k, t) {
    const dx = side * 0.6, dy = -0.8, A = 9 + 39 * k, B = 5 + 24 * k, c = A + (1 - k) * 34;
    const u = -Math.cos(t) * A, v = Math.sin(t) * B;
    return [78 + dx * (c + u) - dy * v * side, 108 + dy * (c + u) + dx * v * side];
  }
  const loop = (side, k) => { const p = []; for (let i = 0; i <= 56; i++) p.push(orbit(side, k, i / 56 * TAU)); return p; };
  function sculpture() {
    // 台座
    ell(78, 139, 36, 6.5, lit(0.1, 0.95), 2.3);
    ell(78, 136, 29, 4, (x, y) => ((x + y) % 2 ? 0.8 : 0.45), 1);
    cap(78, 135, 78, 110, 4.5, 2.6, lit(0.1, 1.2), 2);
    ell(78, 125, 7, 3, lit(0.3, 1.2), 1.6);
    // 右の翼は黒い細線、左の翼は白い芯の入った線
    [1, 0.84, 0.68, 0.52, 0.36, 0.2].forEach((k, i) => {
      path(loop(1, k), i % 2 ? 1.6 : 2.8, "K");
      if (i % 2) path(loop(-1, k), 1.6, "K");
      else { path(loop(-1, k), 4.4, "K"); path(loop(-1, k), 1.4, "W"); }
    });
    for (const side of [-1, 1]) {
      const c = orbit(side, 0.02, Math.PI / 2);
      ell(c[0], c[1], 3.4, 3.4, lit(0, 0.7), 1.4);
      path(loop(side, 0.93).slice(16, 40), 1, "K");
    }
    ell(78, 109, 5.5, 5.5, lit(0.2, 1.2), 2);
  }
  function scene(f, ph) {
    bake("s", sculpture);
    const pos = u => {
      u = ((u % 1) + 1) % 1;
      return u < 0.5 ? orbit(1, 0.84, u * 2 * TAU) : orbit(-1, 0.84, (u - 0.5) * 2 * TAU);
    };
    const u = f / 48 + 0.2;
    for (let i = 14; i >= 1; i--) {
      const p = pos(u - i * 0.011);
      bead(p[0], p[1], 3.2 * (1 - i / 16), 1.2);
    }
    const p = pos(u);
    bead(p[0], p[1], 4.6, 2);
    spark(p[0], p[1], 8 + Math.sin(ph * 6));
    // 追いかける小さな光点
    for (const o of [0.33, 0.71]) {
      const v = ((o - f / 48) % 1 + 1) % 1;
      const q = v < 0.5 ? orbit(1, 0.52, v * 2 * TAU) : orbit(-1, 0.52, (v - 0.5) * 2 * TAU);
      bead(q[0], q[1], 2, 1.5);
    }
    twinkle(f, 12, 30, 116, 6);
    twinkle(f, 34, 128, 114, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lorenz_butterfly_attractor_mono;
},
function(){
const railroad_water_crane_mono = (() => {
  // 蒸気機関車へ水を注ぐ線路脇の給水柱　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function crane() {
    const green = (x, y, l, u, v) => (v > -0.62 && v < -0.3 ? 1 : 0.5 - v * 0.4);
    // 線路
    for (let k = 0; k < 7; k++) rect(14 + k * 19, 136, 12, 8, lit(0.15, 0.7), 1.8);
    rect(11, 130, 135, 4, lit(0.6, 1.3), 2);
    rect(11, 134, 135, 2, 0.1, 0);
    for (let k = 0; k < 14; k++) dot(16 + k * 10, 132, 1);
    // 台座
    poly([[20, 120], [60, 120], [66, 129], [14, 129]], lit(0.1, 0.8), 2.3);
    rect(25, 110, 30, 10, lit(0.15, 0.95), 2);
    for (const x of [21, 31, 49, 59]) { ell(x, 124, 1.8, 1.8, "W", 1.2); }
    // 縦の鋳鉄管
    cap(40, 110, 40, 34, 11, 11, green, 2.4);
    for (const [y, h] of [[102, 8], [78, 6], [44, 7]]) {
      rect(26, y, 28, h, (x, Y, l, u) => (u > 0.18 && u < 0.34 ? 1 : 0.62 - u * 0.55), 2);
      for (let k = 0; k < 3; k++) dot(31 + k * 8, y + 3, 1);
    }
    ell(40, 30, 14, 11, (x, y, l) => l * 1.15 - 0.05, 2.3);
    ell(40, 18, 4, 4, lit(0.2, 1.2), 2);
    // 回転アーム
    cap(46, 33, 116, 33, 8.5, 8.5, (x, y, l, u, v) => (v > -0.65 && v < -0.3 ? 1 : 0.5 - v * 0.4), 2.3);
    rect(60, 22, 7, 22, lit(0.2, 1), 2); rect(98, 23, 6, 20, lit(0.2, 1), 1.8);
    path([[40, 21], [106, 27]], 2.2, "K");
    path([[52, 60], [78, 42]], 5, "K"); path([[52, 59], [78, 41]], 1.4, "W");
    // 先端の曲がり口
    path(bez([112, 33], [130, 33], [132, 38], [131, 50], 12), 18, "K");
    path(bez([112, 30], [128, 30], [129, 36], [128, 48], 12), 4, "W");
    path(bez([112, 37], [126, 37], [126, 40], [126, 48], 10), 3, 0.5);
    rect(121, 48, 21, 7, lit(0.35, 1.2), 2);
  }
  function scene(f, ph) {
    bake("c", crane);
    // 黒い布ホース
    const sw = Math.sin(ph) * 2.5;
    const hose = bez([131, 56], [131, 68], [130 + sw * 0.5, 74], [126 + sw, 88], 16);
    path(hose, 13, "K", 1.4);
    path(hose.slice(0, 15).map(p => [p[0] - 3.5, p[1]]), 1.4, "W");
    for (const i of [4, 9, 13]) seg(hose[i][0] - 5, hose[i][1], hose[i][0] + 5, hose[i][1] + 1, 1.4, "W");
    const tip = hose[16];
    ell(tip[0], tip[1] + 1, 8, 3.6, lit(0.4, 1.2), 2);
    // 赤い開閉弁
    const a = Math.sin(ph) * 0.9;
    ell(63, 92, 14, 14, "K", 2);
    ell(63, 92, 12, 12, lit(0.55, 1.15), 0);
    ell(63, 92, 7.5, 7.5, "K", 0);
    for (let i = 0; i < 4; i++) {
      const b = a + i * TAU / 4;
      seg(63, 92, 63 + Math.cos(b) * 9, 92 + Math.sin(b) * 9, 3, "W");
    }
    ell(63, 92, 4, 4, "W", 1.6); dot(63, 92, 1);
    rect(50, 90, 3, 5, "K", 0);
    // 水受けと水滴
    poly([[108, 118], [146, 118], [141, 129], [113, 129]], lit(0.2, 0.9), 2.2);
    ell(127, 118, 17, 3.6, (x, y) => (Math.abs(Math.hypot(x - 126, (y - 118) * 4) - ((f % 12) * 1.3 + 2)) < 2 ? 0 : 1), 1.6);
    for (const o of [0, 12]) {
      const t = ((f + o) % 24) / 24;
      const y = tip[1] + 8 + t * t * 20;
      if (y < 114) {
        poly([[tip[0], y - 6], [tip[0] + 4, y], [tip[0] + 2, y + 3], [tip[0] - 2, y + 3], [tip[0] - 4, y]], lit(0.7, 1.3), 1.8);
        dot(tip[0] + 1, y + 1, 1);
      } else {
        for (const d of [-1, 1]) bead(tip[0] + d * (7 + (t - 0.8) * 30), 112 - (1 - t) * 14, 1.2, 1.2);
      }
    }
    twinkle(f, 6, 36, 26, 6);
    twinkle(f, 30, 92, 29, 5);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return railroad_water_crane_mono;
},
function(){
const cinder_cone_rim_mono = (() => {
  // 黒い火山礫が積み上がる小さなスコリア丘　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  function cone() {
    const body = [[14, 132]].concat(bez([14, 132], [32, 116], [42, 80], [55, 55], 16), bez([55, 55], [66, 66], [90, 66], [101, 55], 12), bez([101, 55], [114, 80], [124, 116], [142, 132], 16), bez([142, 132], [120, 145], [36, 145], [14, 132], 16));
    poly(body, (x, y) => {
      const s = (x - 78) / (22 + (y - 55) * 0.62);
      return 0.02 + clamp(0.3 - s * 0.55) * 0.55;
    }, 2.5);
    // 火山礫
    for (let j = 0; j < 17; j++) {
      const y = 68 + j * 4.3, half = Math.min(62, 22 + (y - 55) * 0.72);
      for (let i = 0; i < 26; i++) {
        const x = 78 - half + (i + hash(i, j) * 0.8) * (half * 2 / 25) + (j % 2) * 2;
        if (hash(i + 7, j) < 0.3 || Math.abs(x - 78) > half - 4 || y > 138 - Math.abs(x - 78) * 0.06) continue;
        const r = 1.4 + hash(i, j + 9) * 2.2, s = (x - 78) / half;
        ell(x, y, r * 1.15, r, lit(0, clamp(0.85 - s * 0.7)), 1);
        if (s < 0.15 && r > 2.2) { dot(x - 1, y - 1, 2); dot(x, y - 1, 2); }
      }
    }
    // 流れ落ちた溝
    for (const [x0, x1, x2] of [[64, 52, 34], [88, 100, 118], [76, 74, 68]]) path(bez([x0, 68], [x0 - 2, 84], [x1, 104], [x2, 132], 14), 1.6, "K");
    path(bez([55, 57], [46, 78], [36, 106], [18, 128], 14), 2, "W");
    // 火口の浅いくぼみ
    ell(78, 56, 25, 9.5, (x, y, l, u, v) => (v < -0.2 ? 0.35 : 0.65 - u * 0.35 + (hash(x, y) > 0.8 ? -0.35 : 0)), 2.3);
    ell(78, 58, 15, 4.8, (x, y, l, u, v) => (v < 0 ? 0.02 : 0.3), 1.2);
    path(arc(78, 56, 24, 8.5, 0.35, Math.PI - 0.35, 18), 1.8, "W");
    // ふもとの石
    for (const [x, y, r] of [[16, 136, 6], [30, 141, 4], [126, 140, 5], [141, 135, 5.5], [62, 142, 3.5], [96, 142, 4]]) ell(x < 30 ? x + 3 : x > 120 ? x - 3 : x, y, r, r * 0.75, lit(0, 0.95), 1.8);
  }
  function scene(f, ph) {
    bake("cone", cone);
    // 陽炎
    [[66, 0, 22], [78, 2.3, 28], [91, 4.4, 20]].forEach(([x, o, h], i) => {
      const lift = ((f + i * 8) % 24) / 24;
      const y0 = 50 - lift * 9, len = h * (1 - Math.abs(lift - 0.5) * 0.7);
      const p = [];
      for (let k = 0; k <= 14; k++) p.push([x + Math.sin(k * 0.55 - ph * 3 + o) * (2 + k * 0.22), y0 - k / 14 * len]);
      path(p, 3, "W", 1.4);
    });
    // はぜる火の粉
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48;
      if (t < 0.5) bead(78 + (i - 1.5) * 34 * t, 50 - 56 * t + 70 * t * t, 1.2, 1.2);
    }
    twinkle(f, 10, 47, 92, 4);
    twinkle(f, 32, 66, 118, 4);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cinder_cone_rim_mono;
},
function(){
const bg_lighthouse_spiral_stairs_mono = (() => {
  // 陽光が差す白い灯台内の螺旋階段窓景　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形の外周に黒い輪郭を付けて書き込む
  const IDX = new Int32Array(N), VAL = new Uint8Array(N);
  let cnt = 0;
  function commit(line) {
    if (line > 0) {
      const r = disc(line), n = r.length, off = new Int32Array(n);
      for (let k = 0; k < n; k++) off[k] = r[k][1] * S + r[k][0];
      for (let j = 0; j < cnt; j++) {
        const i = IDX[j], L = msk[i - 1], R = msk[i + 1], U = msk[i - S], D = msk[i + S];
        if (L && R && U && D) continue;
        const x = i % S, y = (i / S) | 0;
        if (x > 4 && y > 4 && x < S - 5 && y < S - 5) {
          for (let k = 0; k < n; k++) if (!msk[i + off[k]]) g[i + off[k]] = 1;
        } else {
          for (let k = 0; k < n; k++) {
            const X = x + r[k][0], Y = y + r[k][1];
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
          }
        }
      }
    }
    for (let j = 0; j < cnt; j++) { const i = IDX[j]; g[i] = VAL[j]; msk[i] = 0; }
    cnt = 0;
  }
  const put = (i, c) => { IDX[cnt] = i; VAL[cnt++] = c; msk[i] = 1; };
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c !== null) put(i, c);
      }
    }
    commit(lw);
  }
  function tint(t, x, y, l, u, v) {
    if (typeof t === "function") t = t(x, y, l, u, v);
    return t === null ? null : ink(t, x, y);
  }
  // 明るさ指定: lit は陰影つき階調
  const lit = (lo, hi) => (x, y, l) => lo + (hi - lo) * l;
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), u, v);
    }, line);
  }
  const XS = new Float64Array(64);
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const n = p.length, ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const iw = 1 / (c - a || 1), ih = 1 / (d - b || 1), fnc = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.013;
      let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const P = p[i], Q = p[j];
        if ((P[1] > sy) !== (Q[1] > sy)) {
          const X = (Q[0] - P[0]) * (sy - P[1]) / (Q[1] - P[1]) + P[0];
          let k = m++;
          while (k > 0 && XS[k - 1] > X) { XS[k] = XS[k - 1]; k--; }
          XS[k] = X;
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xb = Math.min(S - 3, Math.ceil(XS[k + 1]) - 1);
        for (let x = Math.max(2, Math.ceil(XS[k])); x <= xb; x++) {
          let t = tone;
          if (fnc) {
            const u = (x - a) * iw, v = (y - b) * ih, l = 1 - u * 0.45 - v * 0.55;
            t = tone(x, y, l < 0 ? 0 : l > 1 ? 1 : l, u, v);
          }
          if (t !== null) put(y * S + x, ink(t, x, y));
        }
      }
    }
    commit(line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒（u=長さ方向, v=断面 -1..1）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      const s = (ex * ay - ey * ax >= 0 ? 1 : -1) * Math.sqrt(ex * ex + ey * ey) / (w || 1);
      return tint(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), t, s);
    }, line);
  }
  // 折れ線（w:太さ, edge:黒ふち）
  function path(p, w, col, edge) {
    const h = w / 2 + 0.01;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x1) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y1) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) put(i, ink(col, x, y));
      }
    }
    commit(edge || 0);
  }
  const seg = (x0, y0, x1, y1, w, col, edge) => path([[x0, y0], [x1, y1]], w, col, edge);
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line || 0);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const a = a0 + (a1 - a0) * i / (n || 20);
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const rot = (p, cx, cy, a, dx, dy) => p.map(q => {
    const x = q[0] - cx, y = q[1] - cy, c = Math.cos(a), s = Math.sin(a);
    return [cx + x * c - y * s + (dx || 0), cy + x * s + y * c + (dy || 0)];
  });
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 黒ふちの白い粒（湯気・泡・しずく）
  function bead(x, y, r, e) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (e || 1.5))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  function steam(x, y, h, f, seed, amp) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f / 2 + seed * 5 + 240) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.3 - f * TAU / 24 + seed) * (amp || 3), y - k, k < h - 6 ? 1.3 : 0.6]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }

  const wallShape = () => [[18, 144]].concat(bez([18, 144], [18, 46], [30, 12], [78, 12], 20), bez([78, 12], [126, 12], [138, 46], [138, 144], 20));
  function tower() {
    // 漆喰の円筒壁
    poly(wallShape(), (x, y) => {
      const t = (x - 78) / 60;
      let v = 1.06 - t * t * 0.32 - Math.max(0, t) * 0.3;
      const bend = (1 - t * t) * 5;
      if ((y + Math.round(bend)) % 17 === 0 && hash(x >> 3, y) > 0.35) v -= 0.45;
      return v;
    }, 2.6);
    // 床
    poly([[20, 130], [136, 130], [136, 142], [20, 142]], (x, y) => (((x + (y - 130) * 2) % 16) < 2 || y === 136 ? 0 : 0.55), 1.8);
    // 螺旋階段（奥の段 → 柱 → 手前の段）
    const at = (a, r, y) => [102 + Math.cos(a) * r, y + Math.sin(a) * 9];
    const step = i => {
      const y = 128 - i * 7.6, a = i * 0.58 + 0.5, a2 = a + 0.62;
      const p0 = [102, y], p1 = at(a, 30, y), pm = at((a + a2) / 2, 31, y), p2 = at(a2, 30, y);
      poly([p1, pm, p2, [p2[0], p2[1] + 6], [pm[0], pm[1] + 6], [p1[0], p1[1] + 6]], (X, Y) => ((X + Y) % 2 ? 0.3 : 0.05), 1.6);
      poly([p0, p1, pm, p2], Math.sin(a) > 0 ? 0.96 : 0.6, 1.6);
      path([p1, pm, p2], 1.2, "K");
      seg(pm[0], pm[1], pm[0], pm[1] - 15, 1.8, "K");
    };
    for (let i = 0; i < 13; i++) if (Math.sin(i * 0.58 + 0.81) <= 0) step(i);
    cap(102, 24, 102, 134, 4.5, 4.5, lit(0.05, 1.1), 2);
    for (let i = 0; i < 13; i++) if (Math.sin(i * 0.58 + 0.81) > 0) step(i);
    const rail = [];
    for (let k = 0; k <= 72; k++) { const i = k / 6, q = at(i * 0.58 + 0.81, 31, 128 - i * 7.6 - 15); rail.push(q); }
    path(rail, 4.4, "K", 0.6);
    path(rail, 1.4, "W");
    // 丸窓の枠
    ell(52, 56, 24, 24, lit(0.1, 1.1), 2.4);
    ell(52, 56, 19, 19, "K", 0);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.4; dot(52 + Math.cos(a) * 21.5, 56 + Math.sin(a) * 21.5, 1); dot(53 + Math.cos(a) * 21.5, 56 + Math.sin(a) * 21.5, 1); }
  }
  function scene(f, ph) {
    bake("tower", tower);
    // 窓の海と空
    ell(52, 56, 17, 17, (x, y) => {
      if (y > 58) {
        const w = (y * 3 + Math.round(Math.sin((x + f * 1.0 * ((y % 2) * 2 - 1)) * TAU / 12) * 2) + 90) % 9;
        return y === 59 ? 0 : w < 2 ? 0.95 : 0.22;
      }
      return 1.15 - (58 - y) / 70;
    }, 0);
    const bx = 56 + Math.sin(ph) * 6;
    poly([[bx, 49], [bx, 58], [bx + 7, 58]], "W", 1.2);
    for (const c of [[44 + Math.sin(ph) * 2, 47, 3.4], [48 + Math.sin(ph) * 2, 46, 4]]) ell(c[0], c[1], c[2], c[2] * 0.65, "W", 1);
    seg(52, 39, 52, 73, 2.4, "K"); seg(35, 56, 69, 56, 2.4, "K");
    // 差し込む光
    const sh = Math.sin(ph) * 1.5;
    for (const [x0, y0, x1, y1] of [[58, 76, 76 + sh, 128], [68, 70, 98 + sh, 122], [46, 80, 54 + sh, 130]]) {
      const len = y1 - y0;
      for (let k = 0; k <= len; k++) {
        const x = x0 + (x1 - x0) * k / len, y = y0 + k;
        const w = 2 + k * 0.1;
        for (let i = -w; i <= w; i++) {
          const X = Math.round(x + i), Y = Math.round(y);
          if ((X - Y + 160) % 5 === 0 && g[Y * S + X] === 2) dot(X, Y, 1);
        }
      }
    }
    // 舞う塵の光
    for (let i = 0; i < 9; i++) {
      const u = (f / 48 + hash(i, 11)) % 1;
      const x = 44 + hash(i, 4) * 38 + u * 14 + Math.sin(u * TAU * 2 + i) * 3, y = 84 + hash(i, 8) * 36 - u * 14;
      if (u > 0.08 && u < 0.92) bead(x, y, i % 3 ? 0.8 : 1.5, 1.2);
    }
    twinkle(f, 4, 40, 44, 5);
    twinkle(f, 26, 70, 104, 6);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (frames[f]) out.set(frames[f]);
    else {
      g.fill(0);
      scene(f, f * TAU / 48);
      for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
      frames[f] = out.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_lighthouse_spiral_stairs_mono;
}
]);
