window.pixelBatch("9741-mono",[
function(){
const char_hero_swordsman_mono = (() => {
  // 青い勇者　1bit 12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), dd = new Float32Array(N), hm = new Float32Array(N);
  const store = new Map();
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  let g = new Uint8Array(N), bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  // ---- 形（面の型抜き） ----
  function mp(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mk[y * S + x] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function pol(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= Math.floor(xs[k + 1] + 0.3); x++) mp(x, y);
      }
    }
  }
  function el(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) mp(x, y);
      }
    }
  }
  function cp(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) mp(x, y);
      }
    }
  }
  function spl(p, closed, n = 7) {
    const o = [], L = p.length;
    const at = i => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        o.push([f(0), f(1)]);
      }
    }
    if (!closed) o.push(p[L - 1]);
    return o;
  }
  const blob = p => pol(spl(p, true));
  function tube(p, r0, r1 = r0) {
    const q = spl(p, false, 6), n = q.length - 1;
    for (let i = 1; i <= n; i++) {
      cp(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n);
    }
  }

  // ---- 面を塗る：左上からの光で丸みを出し、網点・線で 1bit の濃淡にする ----
  // tex 0:網点 1:斜線／ 2:縦線 3:横線 4:斜線＼
  function paint(fn, tone = 0, o = {}) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return;
    const r = o.r || 7, vol = o.vol === undefined ? 0.7 : o.vol, line = o.line === undefined ? 2 : o.line;
    const tex = o.tex || 0, grad = o.g || 0, rim = o.rim || 0;
    for (let y = by0 - 3; y <= by1 + 3; y++) {
      dd.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
      hm.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) dd[i] = Math.min(dd[i - 1] + 1, dd[i - S] + 1, dd[i - S - 1] + 1.4, dd[i - S + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * S + x;
        if (!mk[i]) continue;
        dd[i] = Math.min(dd[i], dd[i + 1] + 1, dd[i + S] + 1, dd[i + S + 1] + 1.4, dd[i + S - 1] + 1.4);
        const m = Math.min(dd[i], r);
        hm[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!mk[i] || (o.clip && !g[i])) continue;
        const gx = (hm[i + 2] - hm[i - 2]) / 4, gy = (hm[i + 2 * S] - hm[i - 2 * S]) / 4;
        const l = (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1);
        let D = tone + vol * (0.6 - l) + grad * ((y - by0) / (by1 - by0 + 1) - 0.5);
        if (rim && dd[i] > 1 && dd[i] <= rim + 1 && gx + gy > 0.25) D = 0;
        const lv = D < 0.09 ? 0 : D < 0.2 ? 2 : D < 0.37 ? 4 : D < 0.63 ? 8 : D < 0.86 ? 12 : 16;
        let ink;
        if (!tex) ink = BM[(y & 3) * 4 + (x & 3)] < lv;
        else {
          const k = (tex === 1 ? x + y : tex === 2 ? x : tex === 3 ? y : x - y + 160) & 3;
          ink = lv === 16 || (lv === 12 && k < 3) || (lv === 8 && k < 2) || (lv === 4 && k === 0) ||
            (lv === 2 && k === 0 && ((x - y + 160) & 7) < 4);
        }
        g[i] = ink ? 1 : 2;
      }
    }
    if (line && !o.clip) {
      const off = line >= 2 ? O2 : O1;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!mk[i] || (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S])) continue;
          for (let k = 0; k < off.length; k++) if (!mk[i + off[k]]) g[i + off[k]] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) mk.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // ---- 線と点（c 1:黒 2:白） ----
  function dot(x, y, c = 1, w = 1) {
    x = Math.round(x); y = Math.round(y);
    const a = w >= 3 ? -1 : 0, b = w >= 2 ? 1 : 0;
    for (let j = a; j <= b; j++) {
      for (let i = a; i <= b; i++) {
        if (w >= 3 && i && j && w < 4) continue;
        const X = x + i, Y = y + j;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function ln(x0, y0, x1, y1, c = 1, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function cur(p, c = 1, w = 1) {
    const q = spl(p, false, 8);
    for (let i = 1; i < q.length; i++) ln(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fe(cx, cy, rx, ry, c = 1) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function fp(p, c = 1) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    pol(p);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) { g[i] = c; mk[i] = 0; }
      }
    }
  }

  // ---- 顔と演出 ----
  function eye(x, y, shut, rx = 3, ry = 4.4) {
    if (shut === 2) { cur([[x - rx - 1, y + 2], [x, y - 2], [x + rx + 1, y + 2]], 1, 2); return; }
    if (shut) { cur([[x - rx - 1, y], [x, y + 2], [x + rx + 1, y]], 1, 2); return; }
    fe(x, y, rx, ry, 1);
    fe(x - 1, y - ry * 0.4, 1, 1.2, 2);
    dot(x + rx * 0.5, y + ry * 0.5, 2);
  }
  function blush(x, y) {
    for (let k = 0; k < 3; k++) ln(x + k * 3, y + 2, x + k * 3 + 2, y - 1, 1);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) fe(x, y, 1.2, 1.2, 2);
  }
  function twinkle(t, at, x, y, R = 7) {
    const k = (t - at + 48) % 48;
    if (k < 12) spark(x, y, R * [0.4, 0.6, 0.8, 1, 1, 1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3][k]);
  }
  const wave = (t, period, ph = 0) => Math.sin(t / period * TAU + ph);
  const isBlink = t => t >= 40 && t < 43;

  // ---- 一度描いた部品を覚えて、位置をずらして重ねる ----
  function stamp(key, fn, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const I = [], C = [];
      for (let i = 0; i < N; i++) if (g[i]) { I.push(i); C.push(g[i]); }
      s = { i: Int32Array.from(I), c: Uint8Array.from(C) };
      store.set(key, s);
      g = prev;
    }
    const mx = Math.round(dx), my = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) {
      const x = (s.i[k] % S) + mx, y = ((s.i[k] / S) | 0) + my;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = s.c[k];
    }
  }

  // ---- 青い勇者 ----
  // 風になびく赤マント（斜線）
  function cape(p) {
    const a = Math.sin(p * TAU / 12), b = Math.sin(p * TAU / 12 - 1.7), c = Math.sin(p * TAU / 12 - 3.4);
    paint(() => blob([[58, 74], [88, 73], [96, 96], [100 + a, 122 + b], [84, 118], [70 + c, 130 + a * 2], [56, 120 + b * 2], [38 + b * 2, 134 + c * 3], [31 + c * 2, 118 + a * 2], [14 + a * 3, 120 + b * 4], [28 + b * 2, 103 + a * 3], [44, 88 + c]]), 0.56, { tex: 1, r: 10, g: 0.25 });
    cur([[60, 80], [44, 98 + c * 2], [27 + a * 2, 115 + b * 3]], 1, 2);
    cur([[68, 84], [57, 104 + a], [42 + b * 2, 126 + c * 2]], 1, 2);
    cur([[57, 80], [42, 93 + c * 2], [31 + a * 2, 106 + b * 3]], 2);
    cur([[80, 90], [76, 108], [72 + c, 122 + a]], 2);
  }
  function legs() {
    for (const [x, s] of [[65, -1], [87, 1]]) {
      paint(() => cp(x, 108, x + s * 2, 126, 7, 6), 0.7, { r: 5, rim: 1 });
      paint(() => blob([[x - 7 + s * 2, 124], [x + 7 + s * 2, 124], [x + 7 + s * 3, 135], [x + 9 + s * 6, 140], [x + 8 + s * 6, 144], [x - 8 + s * 2, 144], [x - 8 + s * 2, 134]]), 0.55, { r: 6, rim: 2 });
      paint(() => pol([[x - 9 + s * 2, 123], [x + 9 + s * 2, 123], [x + 8 + s * 2, 128], [x - 8 + s * 2, 128]]), 0, { r: 3, line: 1 });
      ln(x - 6 + s * 5, 141, x + 6 + s * 5, 141, 2);
    }
  }
  function torso() {
    // 腰布と鎧
    paint(() => pol([[60, 103], [92, 103], [98, 117], [86, 114], [76, 120], [66, 114], [54, 117]]), 0.42, { r: 5 });
    paint(() => blob([[61, 74], [76, 72], [91, 74], [93, 88], [89, 105], [76, 107], [63, 105], [59, 88]]), 0.38, { r: 10, vol: 0.9, rim: 1 });
    cur([[66, 76], [76, 92], [86, 76]], 1, 2);
    cur([[67, 76], [76, 90], [85, 76]], 2);
    paint(() => pol([[76, 82], [81, 88], [76, 95], [71, 88]]), 0, { r: 4, line: 1 });
    dot(75, 87, 1, 2);
    paint(() => pol([[60, 99], [92, 99], [92, 106], [60, 106]]), 0.8, { r: 3, line: 1, rim: 1 });
    paint(() => pol([[70, 98], [82, 98], [82, 108], [70, 108]]), 0, { r: 3, line: 1 });
    fe(76, 103, 2, 2, 1);
  }
  function guard() {
    // 左腕（下ろした拳）と肩当て
    paint(() => tube([[60, 80], [50, 90], [50, 101]], 6, 5), 0.3, { r: 5 });
    paint(() => el(50, 105, 6.5, 6.5), 0.05, { r: 5 });
    ln(47, 104, 53, 104, 1); ln(47, 108, 52, 108, 1);
    paint(() => cp(44, 96, 56, 98, 3.5), 0.7, { r: 3, rim: 1, line: 1 });
    for (const [x, s] of [[59, -1], [94, 1]]) {
      paint(() => el(x, 77, 11, 9, s * 0.35), 0.12, { r: 8, vol: 1 });
      cur([[x - 8, 80 - s * 2], [x, 84], [x + 8, 80 + s * 2]], 1);
      fe(x, 75, 1.4, 1.4, 1);
    }
  }
  function headArt(shut) {
    paint(() => blob([[53, 40], [54, 62], [64, 70], [90, 70], [101, 60], [102, 40], [78, 28]]), 0.75, { r: 8, rim: 2 });
    paint(() => { el(56, 52, 4, 6); el(98, 52, 4, 6); }, 0.05, { r: 3 });
    paint(() => blob([[58, 40], [77, 34], [96, 40], [97, 56], [90, 66], [77, 71], [64, 66], [57, 56]]), 0, { r: 12, vol: 0.4 });
    eye(67, 54, shut, 3.2, 4.6); eye(87, 54, shut, 3.2, 4.6);
    cur([[61, 47], [66, 45], [73, 48]], 1, 2);
    cur([[81, 48], [88, 45], [93, 47]], 1, 2);
    cur([[72, 63], [77, 66], [83, 62]], 1, 2);
    dot(78, 58, 1); dot(77, 59, 1);
    blush(59, 61); blush(90, 61);
    // ツンツン髪
    paint(() => pol([[52, 56], [50, 43], [38, 45], [48, 34], [38, 27], [53, 27], [51, 14], [65, 22], [73, 9], [81, 20], [95, 11], [94, 24], [110, 21], [102, 32], [117, 39], [103, 41], [106, 55], [98, 47], [95, 56], [91, 40], [84, 47], [82, 37], [72, 48], [71, 39], [62, 49], [62, 42], [56, 48]]), 0.66, { r: 9, vol: 1.1, rim: 2 });
    cur([[56, 32], [64, 27], [70, 27]], 2, 2);
    cur([[75, 17], [77, 25], [84, 30]], 2);
    cur([[90, 21], [90, 28], [96, 33]], 2);
    cur([[53, 36], [58, 36], [60, 41]], 2);
    cur([[98, 37], [103, 37], [108, 39]], 2);
  }
  function sword() {
    // 掲げた剣
    paint(() => pol([[109, 68], [117, 70], [134, 25], [134, 14], [125, 22]]), 0.02, { r: 3, vol: 0.5 });
    ln(114, 66, 130, 23, 1);
    ln(115, 66, 131, 23, 1);
    ln(117, 60, 127, 33, 2);
    paint(() => cp(103, 65, 124, 73, 3.2, 3.2), 0.1, { r: 3, vol: 1 });
    fe(103, 65, 2, 2, 1); fe(124, 73, 2, 2, 1);
    paint(() => cp(112, 71, 108, 83, 2.8), 0.8, { r: 2 });
    ln(110, 74, 113, 76, 2); ln(108, 78, 111, 80, 2);
    paint(() => el(107, 87, 4, 4), 0.2, { r: 3 });
  }
  function swordArm(lift) {
    paint(() => tube([[93, 80], [104, 90], [111, 76 - lift]], 6, 4.6), 0.3, { r: 5 });
    paint(() => el(111, 74 - lift, 6.5, 6.5), 0.05, { r: 5 });
    ln(108, 72 - lift, 115, 74 - lift, 1); ln(107, 76 - lift, 113, 78 - lift, 1);
    paint(() => cp(103, 84 - lift * 0.5, 112, 87 - lift * 0.5, 3), 0.7, { r: 3, rim: 1, line: 1 });
  }

  function scene(t) {
    const p = t % 12, bob = t % 24 < 12 ? 0 : 1;
    const lift = Math.round(5 * Math.max(0, Math.min(1, (t - 6) / 5, (34 - t) / 6)));
    stamp("cape" + p, () => cape(p), 0, bob);
    stamp("legs", legs);
    stamp("torso", torso, 0, bob);
    stamp("sword", sword, 0, bob - lift);
    stamp("arm" + lift, () => swordArm(lift), 0, bob);
    stamp("guard", guard, 0, bob);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), 0, bob);
    twinkle(t, 12, 131, 23 - lift + bob, 7);
    twinkle(t, 16, 122, 40 - lift + bob, 6);
    twinkle(t, 30, 76, 88 + bob, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_hero_swordsman_mono;
},
function(){
const char_princess_pink_mono = (() => {
  // お城のお姫様　1bit 12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), dd = new Float32Array(N), hm = new Float32Array(N);
  const store = new Map();
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  let g = new Uint8Array(N), bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  // ---- 形（面の型抜き） ----
  function mp(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mk[y * S + x] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function pol(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= Math.floor(xs[k + 1] + 0.3); x++) mp(x, y);
      }
    }
  }
  function el(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) mp(x, y);
      }
    }
  }
  function cp(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) mp(x, y);
      }
    }
  }
  function spl(p, closed, n = 7) {
    const o = [], L = p.length;
    const at = i => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        o.push([f(0), f(1)]);
      }
    }
    if (!closed) o.push(p[L - 1]);
    return o;
  }
  const blob = p => pol(spl(p, true));
  function tube(p, r0, r1 = r0) {
    const q = spl(p, false, 6), n = q.length - 1;
    for (let i = 1; i <= n; i++) {
      cp(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n);
    }
  }

  // ---- 面を塗る：左上からの光で丸みを出し、網点・線で 1bit の濃淡にする ----
  // tex 0:網点 1:斜線／ 2:縦線 3:横線 4:斜線＼
  function paint(fn, tone = 0, o = {}) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return;
    const r = o.r || 7, vol = o.vol === undefined ? 0.7 : o.vol, line = o.line === undefined ? 2 : o.line;
    const tex = o.tex || 0, grad = o.g || 0, rim = o.rim || 0;
    for (let y = by0 - 3; y <= by1 + 3; y++) {
      dd.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
      hm.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) dd[i] = Math.min(dd[i - 1] + 1, dd[i - S] + 1, dd[i - S - 1] + 1.4, dd[i - S + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * S + x;
        if (!mk[i]) continue;
        dd[i] = Math.min(dd[i], dd[i + 1] + 1, dd[i + S] + 1, dd[i + S + 1] + 1.4, dd[i + S - 1] + 1.4);
        const m = Math.min(dd[i], r);
        hm[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!mk[i] || (o.clip && !g[i])) continue;
        const gx = (hm[i + 2] - hm[i - 2]) / 4, gy = (hm[i + 2 * S] - hm[i - 2 * S]) / 4;
        const l = (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1);
        let D = tone + vol * (0.6 - l) + grad * ((y - by0) / (by1 - by0 + 1) - 0.5);
        if (rim && dd[i] > 1 && dd[i] <= rim + 1 && gx + gy > 0.25) D = 0;
        const lv = D < 0.09 ? 0 : D < 0.2 ? 2 : D < 0.37 ? 4 : D < 0.63 ? 8 : D < 0.86 ? 12 : 16;
        let ink;
        if (!tex) ink = BM[(y & 3) * 4 + (x & 3)] < lv;
        else {
          const k = (tex === 1 ? x + y : tex === 2 ? x : tex === 3 ? y : x - y + 160) & 3;
          ink = lv === 16 || (lv === 12 && k < 3) || (lv === 8 && k < 2) || (lv === 4 && k === 0) ||
            (lv === 2 && k === 0 && ((x - y + 160) & 7) < 4);
        }
        g[i] = ink ? 1 : 2;
      }
    }
    if (line && !o.clip) {
      const off = line >= 2 ? O2 : O1;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!mk[i] || (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S])) continue;
          for (let k = 0; k < off.length; k++) if (!mk[i + off[k]]) g[i + off[k]] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) mk.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // ---- 線と点（c 1:黒 2:白） ----
  function dot(x, y, c = 1, w = 1) {
    x = Math.round(x); y = Math.round(y);
    const a = w >= 3 ? -1 : 0, b = w >= 2 ? 1 : 0;
    for (let j = a; j <= b; j++) {
      for (let i = a; i <= b; i++) {
        if (w >= 3 && i && j && w < 4) continue;
        const X = x + i, Y = y + j;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function ln(x0, y0, x1, y1, c = 1, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function cur(p, c = 1, w = 1) {
    const q = spl(p, false, 8);
    for (let i = 1; i < q.length; i++) ln(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fe(cx, cy, rx, ry, c = 1) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function fp(p, c = 1) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    pol(p);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) { g[i] = c; mk[i] = 0; }
      }
    }
  }

  // ---- 顔と演出 ----
  function eye(x, y, shut, rx = 3, ry = 4.4) {
    if (shut === 2) { cur([[x - rx - 1, y + 2], [x, y - 2], [x + rx + 1, y + 2]], 1, 2); return; }
    if (shut) { cur([[x - rx - 1, y], [x, y + 2], [x + rx + 1, y]], 1, 2); return; }
    fe(x, y, rx, ry, 1);
    fe(x - 1, y - ry * 0.4, 1, 1.2, 2);
    dot(x + rx * 0.5, y + ry * 0.5, 2);
  }
  function blush(x, y) {
    for (let k = 0; k < 3; k++) ln(x + k * 3, y + 2, x + k * 3 + 2, y - 1, 1);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) fe(x, y, 1.2, 1.2, 2);
  }
  function twinkle(t, at, x, y, R = 7) {
    const k = (t - at + 48) % 48;
    if (k < 12) spark(x, y, R * [0.4, 0.6, 0.8, 1, 1, 1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3][k]);
  }
  const wave = (t, period, ph = 0) => Math.sin(t / period * TAU + ph);
  const isBlink = t => t >= 40 && t < 43;

  // ---- 一度描いた部品を覚えて、位置をずらして重ねる ----
  function stamp(key, fn, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const I = [], C = [];
      for (let i = 0; i < N; i++) if (g[i]) { I.push(i); C.push(g[i]); }
      s = { i: Int32Array.from(I), c: Uint8Array.from(C) };
      store.set(key, s);
      g = prev;
    }
    const mx = Math.round(dx), my = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) {
      const x = (s.i[k] % S) + mx, y = ((s.i[k] / S) | 0) + my;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = s.c[k];
    }
  }

  // ---- お城のお姫様 ----
  function hairBack() {
    paint(() => blob([[78, 20], [101, 28], [108, 48], [107, 66], [116, 82], [110, 96], [100, 88], [92, 92], [64, 92], [56, 88], [46, 96], [40, 82], [49, 66], [48, 48], [55, 28]]), 0.2, { r: 12, vol: 1 });
    cur([[55, 40], [52, 62], [56, 74], [47, 86]], 1);
    cur([[60, 50], [58, 68], [63, 82]], 1);
    cur([[101, 40], [104, 62], [100, 74], [109, 88]], 1);
    cur([[96, 52], [98, 68], [93, 84]], 1);
  }
  function skirt(p) {
    const a = Math.sin(p * TAU / 12) * 3, b = Math.sin(p * TAU / 12 - 2);
    paint(() => blob([[66, 90], [90, 90], [103, 104], [117 + a * 0.6, 123], [128 + a, 138 + b], [116 + a, 143], [103 + a, 139], [90 + a, 145], [78 + a, 141], [66 + a, 145], [53 + a, 139], [40 + a, 143], [28 + a, 138 - b], [39 + a * 0.6, 123], [53, 104]]), 0.12, { r: 14, vol: 0.95 });
    // ひだの陰
    for (const [x0, x1, x2] of [[68, 56, 46], [73, 67, 65], [83, 89, 91], [88, 100, 110]]) {
      paint(() => tube([[x0, 94], [x1 + a * 0.4, 116], [x2 + a, 139]], 0.6, 3.6), 0.5, { line: 0, vol: 0, clip: true });
      cur([[x0, 94], [x1 + a * 0.4 - 2, 116], [x2 + a - 3, 139]], 1);
    }
    // 裾のフリル
    const hem = [];
    for (let i = 0; i <= 10; i++) hem.push([33 + i * 9 + a, 132 + Math.sin(i / 10 * Math.PI) * 3]);
    for (let i = 0; i < 10; i++) {
      cur([hem[i], [(hem[i][0] + hem[i + 1][0]) / 2, (hem[i][1] + hem[i + 1][1]) / 2 + 4], hem[i + 1]], 1);
      dot((hem[i][0] + hem[i + 1][0]) / 2, (hem[i][1] + hem[i + 1][1]) / 2 - 3, 1, 2);
    }
  }
  function bodice() {
    paint(() => blob([[66, 70], [78, 68], [90, 70], [89, 83], [86, 93], [70, 93], [67, 83]]), 0.24, { r: 8, vol: 0.9 });
    cur([[68, 72], [73, 77], [78, 73], [83, 77], [88, 72]], 1);
    paint(() => pol([[68, 90], [88, 90], [89, 96], [67, 96]]), 0.82, { r: 3, line: 1, rim: 1 });
    paint(() => { blob([[78, 93], [68, 88], [66, 98]]); blob([[78, 93], [88, 88], [90, 98]]); }, 0.6, { r: 3, line: 1 });
    paint(() => el(78, 93, 3, 3), 0, { r: 3, line: 1 });
    for (const s of [-1, 1]) {
      paint(() => el(78 + s * 17, 74, 9, 8), 0.12, { r: 8, vol: 1 });
      cur([[78 + s * 14, 68], [78 + s * 17, 74], [78 + s * 15, 81]], 1);
      cur([[78 + s * 21, 68], [78 + s * 23, 74], [78 + s * 21, 80]], 1);
      // 胸の前で手を重ねる
      paint(() => tube([[78 + s * 19, 79], [78 + s * 18, 89], [78 + s * 6, 85]], 4.2, 3.4), 0.03, { r: 4 });
    }
    paint(() => el(75, 84, 5, 4.4, 0.4), 0.02, { r: 4, line: 1 });
    paint(() => el(81, 84, 5, 4.4, -0.4), 0.02, { r: 4, line: 1 });
    ln(79, 82, 79, 86, 1);
    dot(78, 74, 1, 2); dot(78, 78, 1, 2);
  }
  function headArt(shut) {
    paint(() => blob([[58, 38], [78, 30], [98, 38], [99, 54], [91, 65], [78, 71], [65, 65], [57, 54]]), 0, { r: 12, vol: 0.4 });
    eye(68, 52, shut, 3.2, 4.6); eye(88, 52, shut, 3.2, 4.6);
    for (const s of [-1, 1]) {
      const x = 78 + s * 10;
      ln(x + s * 3, 48, x + s * 7, 46, 1);
      cur([[x - 4, 43], [x, 41], [x + 4, 43]], 1);
    }
    cur([[73, 61], [78, 64], [83, 61]], 1, 2);
    blush(60, 59); blush(89, 59);
    // 前髪
    paint(() => blob([[55, 46], [57, 30], [66, 23], [78, 21], [90, 23], [99, 30], [101, 48], [97, 40], [93, 38], [88, 32], [83, 37], [73, 39], [63, 43], [60, 52], [55, 62]]), 0.12, { r: 8, vol: 0.75 });
    cur([[78, 24], [70, 31], [63, 42]], 1);
    cur([[80, 24], [86, 30], [91, 37]], 1);
    cur([[70, 26], [62, 32], [58, 44]], 1);
    cur([[63, 30], [69, 26], [76, 25]], 2, 2);
  }
  function tiara() {
    paint(() => pol([[65, 24], [63, 13], [70, 18], [72, 12], [75, 18], [78, 7], [81, 18], [84, 12], [86, 18], [93, 13], [91, 24], [78, 22]]), 0.05, { r: 3, vol: 1 });
    cur([[66, 22], [78, 20], [90, 22]], 1);
    fe(78, 17, 1.6, 2.2, 1); dot(77, 16, 2);
    for (const [x, y] of [[63, 12], [72, 11], [84, 11], [93, 12]]) { fe(x, y, 1.6, 1.6, 1); dot(x, y, 2); }
  }

  function scene(t) {
    const p = Math.floor(t / 4) % 12, bob = Math.round(wave(t, 48) * 1);
    stamp("hb", hairBack, 0, bob + 3);
    stamp("skirt" + p, () => skirt(p));
    stamp("bodice", bodice, 0, bob);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), 0, bob + 3);
    stamp("tiara", tiara, 0, bob + 3);
    twinkle(t, 4, 93, 18 + bob, 7);
    twinkle(t, 20, 66, 17 + bob, 5);
    twinkle(t, 30, 120, 66, 6);
    twinkle(t, 38, 33, 80, 6);
    twinkle(t, 12, 40, 36, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_princess_pink_mono;
},
function(){
const char_king_beard_mono = (() => {
  // 王冠の王様　1bit 12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), dd = new Float32Array(N), hm = new Float32Array(N);
  const store = new Map();
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  let g = new Uint8Array(N), bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  // ---- 形（面の型抜き） ----
  function mp(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mk[y * S + x] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function pol(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= Math.floor(xs[k + 1] + 0.3); x++) mp(x, y);
      }
    }
  }
  function el(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) mp(x, y);
      }
    }
  }
  function cp(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) mp(x, y);
      }
    }
  }
  function spl(p, closed, n = 7) {
    const o = [], L = p.length;
    const at = i => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        o.push([f(0), f(1)]);
      }
    }
    if (!closed) o.push(p[L - 1]);
    return o;
  }
  const blob = p => pol(spl(p, true));
  function tube(p, r0, r1 = r0) {
    const q = spl(p, false, 6), n = q.length - 1;
    for (let i = 1; i <= n; i++) {
      cp(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n);
    }
  }

  // ---- 面を塗る：左上からの光で丸みを出し、網点・線で 1bit の濃淡にする ----
  // tex 0:網点 1:斜線／ 2:縦線 3:横線 4:斜線＼
  function paint(fn, tone = 0, o = {}) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return;
    const r = o.r || 7, vol = o.vol === undefined ? 0.7 : o.vol, line = o.line === undefined ? 2 : o.line;
    const tex = o.tex || 0, grad = o.g || 0, rim = o.rim || 0;
    for (let y = by0 - 3; y <= by1 + 3; y++) {
      dd.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
      hm.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) dd[i] = Math.min(dd[i - 1] + 1, dd[i - S] + 1, dd[i - S - 1] + 1.4, dd[i - S + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * S + x;
        if (!mk[i]) continue;
        dd[i] = Math.min(dd[i], dd[i + 1] + 1, dd[i + S] + 1, dd[i + S + 1] + 1.4, dd[i + S - 1] + 1.4);
        const m = Math.min(dd[i], r);
        hm[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!mk[i] || (o.clip && !g[i])) continue;
        const gx = (hm[i + 2] - hm[i - 2]) / 4, gy = (hm[i + 2 * S] - hm[i - 2 * S]) / 4;
        const l = (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1);
        let D = tone + vol * (0.6 - l) + grad * ((y - by0) / (by1 - by0 + 1) - 0.5);
        if (rim && dd[i] > 1 && dd[i] <= rim + 1 && gx + gy > 0.25) D = 0;
        const lv = D < 0.09 ? 0 : D < 0.2 ? 2 : D < 0.37 ? 4 : D < 0.63 ? 8 : D < 0.86 ? 12 : 16;
        let ink;
        if (!tex) ink = BM[(y & 3) * 4 + (x & 3)] < lv;
        else {
          const k = (tex === 1 ? x + y : tex === 2 ? x : tex === 3 ? y : x - y + 160) & 3;
          ink = lv === 16 || (lv === 12 && k < 3) || (lv === 8 && k < 2) || (lv === 4 && k === 0) ||
            (lv === 2 && k === 0 && ((x - y + 160) & 7) < 4);
        }
        g[i] = ink ? 1 : 2;
      }
    }
    if (line && !o.clip) {
      const off = line >= 2 ? O2 : O1;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!mk[i] || (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S])) continue;
          for (let k = 0; k < off.length; k++) if (!mk[i + off[k]]) g[i + off[k]] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) mk.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // ---- 線と点（c 1:黒 2:白） ----
  function dot(x, y, c = 1, w = 1) {
    x = Math.round(x); y = Math.round(y);
    const a = w >= 3 ? -1 : 0, b = w >= 2 ? 1 : 0;
    for (let j = a; j <= b; j++) {
      for (let i = a; i <= b; i++) {
        if (w >= 3 && i && j && w < 4) continue;
        const X = x + i, Y = y + j;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function ln(x0, y0, x1, y1, c = 1, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function cur(p, c = 1, w = 1) {
    const q = spl(p, false, 8);
    for (let i = 1; i < q.length; i++) ln(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fe(cx, cy, rx, ry, c = 1) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function fp(p, c = 1) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    pol(p);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) { g[i] = c; mk[i] = 0; }
      }
    }
  }

  // ---- 顔と演出 ----
  function eye(x, y, shut, rx = 3, ry = 4.4) {
    if (shut === 2) { cur([[x - rx - 1, y + 2], [x, y - 2], [x + rx + 1, y + 2]], 1, 2); return; }
    if (shut) { cur([[x - rx - 1, y], [x, y + 2], [x + rx + 1, y]], 1, 2); return; }
    fe(x, y, rx, ry, 1);
    fe(x - 1, y - ry * 0.4, 1, 1.2, 2);
    dot(x + rx * 0.5, y + ry * 0.5, 2);
  }
  function blush(x, y) {
    for (let k = 0; k < 3; k++) ln(x + k * 3, y + 2, x + k * 3 + 2, y - 1, 1);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) fe(x, y, 1.2, 1.2, 2);
  }
  function twinkle(t, at, x, y, R = 7) {
    const k = (t - at + 48) % 48;
    if (k < 12) spark(x, y, R * [0.4, 0.6, 0.8, 1, 1, 1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3][k]);
  }
  const wave = (t, period, ph = 0) => Math.sin(t / period * TAU + ph);
  const isBlink = t => t >= 40 && t < 43;

  // ---- 一度描いた部品を覚えて、位置をずらして重ねる ----
  function stamp(key, fn, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const I = [], C = [];
      for (let i = 0; i < N; i++) if (g[i]) { I.push(i); C.push(g[i]); }
      s = { i: Int32Array.from(I), c: Uint8Array.from(C) };
      store.set(key, s);
      g = prev;
    }
    const mx = Math.round(dx), my = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) {
      const x = (s.i[k] % S) + mx, y = ((s.i[k] / S) | 0) + my;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = s.c[k];
    }
  }

  // ---- 王冠の王様 ----
  function mantle() {
    // 赤いマント（濃い斜線）
    paint(() => blob([[55, 66], [97, 66], [112, 84], [118, 112], [128, 138], [106, 142], [78, 139], [50, 142], [28, 138], [38, 112], [44, 84]]), 0.66, { tex: 1, r: 12, g: 0.2 });
    cur([[48, 84], [44, 110], [34, 136]], 1, 2);
    cur([[53, 90], [52, 115], [46, 140]], 1, 2);
    cur([[108, 86], [112, 112], [121, 136]], 1, 2);
    cur([[46, 86], [42, 108], [34, 128]], 2);
    cur([[106, 92], [107, 118], [112, 140]], 2);
  }
  function robe() {
    paint(() => blob([[62, 70], [92, 70], [97, 96], [104, 138], [90, 142], [64, 142], [50, 138], [57, 96]]), 0.42, { r: 12, vol: 0.9 });
    // 中央の白い毛皮とまだら
    paint(() => pol([[70, 82], [85, 82], [89, 142], [66, 142]]), 0, { r: 5, vol: 0.55 });
    for (const [x, y] of [[73, 112], [81, 119], [74, 127], [82, 135], [72, 137], [80, 108]]) {
      fp([[x, y - 2], [x + 2, y + 2], [x - 2, y + 2]], 1);
    }
    paint(() => pol([[55, 106], [99, 106], [100, 114], [54, 114]]), 0.04, { r: 4 });
    for (let x = 59; x < 98; x += 8) { fe(x, 110, 1.4, 1.4, 1); }
    paint(() => el(77, 110, 6, 6), 0.1, { r: 4 });
    fe(77, 110, 2.4, 2.4, 1); dot(76, 109, 2);
    paint(() => el(64, 141, 10, 4), 0.85, { r: 4, rim: 1 });
    paint(() => el(91, 141, 10, 4), 0.85, { r: 4, rim: 1 });
  }
  function leftArm() {
    paint(() => tube([[58, 78], [44, 92], [53, 104]], 9, 7), 0.5, { r: 7 });
    paint(() => tube([[49, 101], [58, 107]], 5.5), 0, { r: 4 });
    dot(51, 103, 1, 2); dot(55, 106, 1, 2);
    paint(() => el(62, 108, 6.5, 6), 0.03, { r: 5 });
    ln(61, 106, 67, 107, 1); ln(60, 110, 66, 111, 1);
  }
  function collar() {
    paint(() => blob([[48, 74], [60, 66], [78, 74], [96, 66], [108, 74], [102, 86], [88, 88], [78, 82], [68, 88], [54, 86]]), 0, { r: 6, vol: 0.8 });
    for (const [x, y] of [[55, 76], [62, 82], [97, 77], [91, 82], [68, 76], [87, 73]]) fp([[x, y - 2], [x + 2, y + 2], [x - 1, y + 2]], 1);
  }
  function headArt(shut) {
    paint(() => { el(53, 49, 5, 7); el(101, 49, 5, 7); }, 0.08, { r: 3 });
    paint(() => el(77, 48, 23, 20), 0, { r: 12, vol: 0.42 });
    // 横の白髪
    paint(() => { blob([[55, 34], [62, 36], [58, 46], [60, 56], [52, 62], [48, 52], [50, 42]]); blob([[99, 34], [92, 36], [96, 46], [94, 56], [102, 62], [106, 52], [104, 42]]); }, 0.05, { r: 4, vol: 0.9 });
    eye(68, 47, shut, 2.6, 3.6); eye(87, 47, shut, 2.6, 3.6);
    paint(() => { tube([[60, 40], [67, 37], [74, 41]], 2.4, 1.6); }, 0.04, { r: 2, line: 1 });
    paint(() => { tube([[94, 40], [87, 37], [80, 41]], 2.4, 1.6); }, 0.04, { r: 2, line: 1 });
    blush(58, 54); blush(90, 54);
  }
  function beard() {
    paint(() => blob([[55, 52], [66, 60], [78, 57], [89, 60], [100, 52], [103, 68], [96, 72], [99, 82], [89, 83], [88, 94], [80, 91], [77, 101], [72, 91], [64, 93], [65, 83], [55, 82], [59, 72], [52, 68]]), 0.02, { r: 10, vol: 0.85 });
    cur([[61, 64], [62, 74], [66, 80]], 1);
    cur([[94, 64], [93, 74], [89, 79]], 1);
    cur([[71, 70], [72, 80], [76, 88]], 1);
    cur([[84, 70], [83, 80], [80, 86]], 1);
    cur([[77, 72], [78, 78], [77, 84]], 1);
    // 口ひげと鼻
    paint(() => { tube([[76, 59], [68, 64], [57, 60]], 4.5, 1); tube([[78, 59], [87, 64], [98, 60]], 4.5, 1); }, 0, { r: 4, vol: 1 });
    paint(() => el(77, 55, 5, 4), 0.06, { r: 4, vol: 1 });
    cur([[74, 67], [77, 69], [81, 67]], 1, 2);
  }
  function crown() {
    paint(() => pol([[57, 33], [53, 12], [65, 21], [69, 10], [74, 20], [77, 8], [81, 20], [86, 10], [90, 21], [102, 12], [97, 33], [77, 30]]), 0.08, { r: 5, vol: 1 });
    paint(() => blob([[56, 29], [77, 25], [98, 29], [97, 35], [77, 32], [57, 35]]), 0.2, { r: 3, line: 1 });
    for (const [x, y] of [[65, 31], [77, 29], [89, 31]]) { fe(x, y, 2, 2, 1); dot(x - 1, y - 1, 2); }
    for (const [x, y] of [[53, 11], [69, 9], [77, 8], [86, 9], [102, 11]]) { fe(x, y, 2, 2, 1); dot(x, y - 1, 2); }
    fp([[77, 16], [80, 20], [77, 24], [74, 20]], 1);
  }
  function scepter(dy) {
    paint(() => cp(119, 46 + dy, 119, 128 + dy, 3), 0.15, { r: 3, vol: 1 });
    for (let y = 100; y < 124; y += 5) ln(117, y + dy, 121, y + 2 + dy, 1);
    paint(() => el(119, 42 + dy, 8, 8), 0.25, { r: 8, vol: 1.2 });
    fe(116, 39 + dy, 1.6, 1.6, 2);
    paint(() => { pol([[111, 33 + dy], [127, 33 + dy], [123, 36 + dy], [115, 36 + dy]]); cp(119, 24 + dy, 119, 33 + dy, 2); cp(115, 28 + dy, 123, 28 + dy, 2); }, 0.02, { r: 2, line: 1 });
    paint(() => el(119, 130 + dy, 4, 4), 0.2, { r: 3 });
  }
  function rightArm(dy) {
    paint(() => tube([[96, 78], [110, 98], [117, 84 + dy]], 9, 6), 0.5, { r: 7 });
    paint(() => tube([[111, 90 + dy * 0.6], [119, 87 + dy]], 5.5), 0, { r: 4, line: 1 });
    dot(113, 90 + dy, 1, 2);
    paint(() => el(119, 80 + dy, 6.5, 6.5), 0.03, { r: 5 });
    ln(116, 77 + dy, 124, 78 + dy, 1); ln(116, 81 + dy, 124, 82 + dy, 1);
  }

  function scene(t) {
    // 王笏をトントンと二回掲げる
    const tap = (a) => Math.max(0, Math.sin((t - a) / 8 * Math.PI)) * (t >= a && t < a + 8 ? 1 : 0);
    const dy = -Math.round(5 * (tap(6) + tap(16)));
    const bob = t % 24 < 12 ? 0 : 1;
    stamp("mantle", mantle);
    stamp("robe", robe);
    stamp("left", leftArm, 0, bob);
    stamp("collar", collar, 0, bob);
    stamp("scepter" + dy, () => scepter(dy));
    stamp("right" + dy, () => rightArm(dy));
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), 0, bob);
    stamp("beard", beard, 0, bob);
    stamp("crown", crown, 0, bob + 2);
    twinkle(t, 2, 63, 20 + bob, 8);
    twinkle(t, 24, 92, 22 + bob, 7);
    twinkle(t, 14, 123, 36 + dy, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_king_beard_mono;
},
function(){
const char_shopkeeper_apron_mono = (() => {
  // 道具屋の店主　1bit 12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), dd = new Float32Array(N), hm = new Float32Array(N);
  const store = new Map();
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  let g = new Uint8Array(N), bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  // ---- 形（面の型抜き） ----
  function mp(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mk[y * S + x] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function pol(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= Math.floor(xs[k + 1] + 0.3); x++) mp(x, y);
      }
    }
  }
  function el(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) mp(x, y);
      }
    }
  }
  function cp(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) mp(x, y);
      }
    }
  }
  function spl(p, closed, n = 7) {
    const o = [], L = p.length;
    const at = i => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        o.push([f(0), f(1)]);
      }
    }
    if (!closed) o.push(p[L - 1]);
    return o;
  }
  const blob = p => pol(spl(p, true));
  function tube(p, r0, r1 = r0) {
    const q = spl(p, false, 6), n = q.length - 1;
    for (let i = 1; i <= n; i++) {
      cp(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n);
    }
  }

  // ---- 面を塗る：左上からの光で丸みを出し、網点・線で 1bit の濃淡にする ----
  // tex 0:網点 1:斜線／ 2:縦線 3:横線 4:斜線＼
  function paint(fn, tone = 0, o = {}) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return;
    const r = o.r || 7, vol = o.vol === undefined ? 0.7 : o.vol, line = o.line === undefined ? 2 : o.line;
    const tex = o.tex || 0, grad = o.g || 0, rim = o.rim || 0;
    for (let y = by0 - 3; y <= by1 + 3; y++) {
      dd.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
      hm.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) dd[i] = Math.min(dd[i - 1] + 1, dd[i - S] + 1, dd[i - S - 1] + 1.4, dd[i - S + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * S + x;
        if (!mk[i]) continue;
        dd[i] = Math.min(dd[i], dd[i + 1] + 1, dd[i + S] + 1, dd[i + S + 1] + 1.4, dd[i + S - 1] + 1.4);
        const m = Math.min(dd[i], r);
        hm[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!mk[i] || (o.clip && !g[i])) continue;
        const gx = (hm[i + 2] - hm[i - 2]) / 4, gy = (hm[i + 2 * S] - hm[i - 2 * S]) / 4;
        const l = (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1);
        let D = tone + vol * (0.6 - l) + grad * ((y - by0) / (by1 - by0 + 1) - 0.5);
        if (rim && dd[i] > 1 && dd[i] <= rim + 1 && gx + gy > 0.25) D = 0;
        const lv = D < 0.09 ? 0 : D < 0.2 ? 2 : D < 0.37 ? 4 : D < 0.63 ? 8 : D < 0.86 ? 12 : 16;
        let ink;
        if (!tex) ink = BM[(y & 3) * 4 + (x & 3)] < lv;
        else {
          const k = (tex === 1 ? x + y : tex === 2 ? x : tex === 3 ? y : x - y + 160) & 3;
          ink = lv === 16 || (lv === 12 && k < 3) || (lv === 8 && k < 2) || (lv === 4 && k === 0) ||
            (lv === 2 && k === 0 && ((x - y + 160) & 7) < 4);
        }
        g[i] = ink ? 1 : 2;
      }
    }
    if (line && !o.clip) {
      const off = line >= 2 ? O2 : O1;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!mk[i] || (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S])) continue;
          for (let k = 0; k < off.length; k++) if (!mk[i + off[k]]) g[i + off[k]] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) mk.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // ---- 線と点（c 1:黒 2:白） ----
  function dot(x, y, c = 1, w = 1) {
    x = Math.round(x); y = Math.round(y);
    const a = w >= 3 ? -1 : 0, b = w >= 2 ? 1 : 0;
    for (let j = a; j <= b; j++) {
      for (let i = a; i <= b; i++) {
        if (w >= 3 && i && j && w < 4) continue;
        const X = x + i, Y = y + j;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function ln(x0, y0, x1, y1, c = 1, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function cur(p, c = 1, w = 1) {
    const q = spl(p, false, 8);
    for (let i = 1; i < q.length; i++) ln(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fe(cx, cy, rx, ry, c = 1) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function fp(p, c = 1) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    pol(p);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) { g[i] = c; mk[i] = 0; }
      }
    }
  }

  // ---- 顔と演出 ----
  function eye(x, y, shut, rx = 3, ry = 4.4) {
    if (shut === 2) { cur([[x - rx - 1, y + 2], [x, y - 2], [x + rx + 1, y + 2]], 1, 2); return; }
    if (shut) { cur([[x - rx - 1, y], [x, y + 2], [x + rx + 1, y]], 1, 2); return; }
    fe(x, y, rx, ry, 1);
    fe(x - 1, y - ry * 0.4, 1, 1.2, 2);
    dot(x + rx * 0.5, y + ry * 0.5, 2);
  }
  function blush(x, y) {
    for (let k = 0; k < 3; k++) ln(x + k * 3, y + 2, x + k * 3 + 2, y - 1, 1);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) fe(x, y, 1.2, 1.2, 2);
  }
  function twinkle(t, at, x, y, R = 7) {
    const k = (t - at + 48) % 48;
    if (k < 12) spark(x, y, R * [0.4, 0.6, 0.8, 1, 1, 1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3][k]);
  }
  const wave = (t, period, ph = 0) => Math.sin(t / period * TAU + ph);
  const isBlink = t => t >= 40 && t < 43;

  // ---- 一度描いた部品を覚えて、位置をずらして重ねる ----
  function stamp(key, fn, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const I = [], C = [];
      for (let i = 0; i < N; i++) if (g[i]) { I.push(i); C.push(g[i]); }
      s = { i: Int32Array.from(I), c: Uint8Array.from(C) };
      store.set(key, s);
      g = prev;
    }
    const mx = Math.round(dx), my = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) {
      const x = (s.i[k] % S) + mx, y = ((s.i[k] / S) | 0) + my;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = s.c[k];
    }
  }

  // ---- 道具屋の店主 ----
  function legs() {
    for (const s of [-1, 1]) {
      const x = 68 + s * 13;
      paint(() => cp(x, 110, x + s * 2, 134, 8, 7), 0.55, { tex: 4, r: 6 });
      paint(() => blob([[x - 8 + s * 2, 132], [x + 8 + s * 2, 132], [x + 10 + s * 4, 140], [x + 9 + s * 4, 144], [x - 9 + s * 3, 144], [x - 9 + s * 2, 139]]), 0.85, { r: 5, rim: 1 });
    }
  }
  function torso() {
    // 白シャツ → 緑ベスト（縦線）→ 前掛け
    paint(() => blob([[52, 68], [68, 64], [84, 68], [90, 86], [87, 112], [68, 115], [49, 112], [46, 86]]), 0.48, { tex: 2, r: 10, vol: 0.9 });
    paint(() => pol([[61, 65], [75, 65], [72, 78], [68, 82], [64, 78]]), 0, { r: 4, line: 1 });
    paint(() => { pol([[68, 72], [61, 68], [62, 77]]); pol([[68, 72], [75, 68], [74, 77]]); }, 0.9, { r: 2, line: 1 });
    paint(() => blob([[57, 82], [79, 82], [80, 95], [90, 98], [91, 126], [80, 129], [56, 129], [45, 126], [46, 98], [56, 95]]), 0, { r: 8, vol: 0.6 });
    cur([[58, 83], [57, 72], [60, 66]], 1, 2);
    cur([[78, 83], [79, 72], [76, 66]], 1, 2);
    ln(47, 99, 89, 99, 1);
    paint(() => pol([[55, 106], [81, 106], [79, 121], [57, 121]]), 0.02, { r: 4, vol: 0.8, line: 1 });
    ln(68, 106, 68, 120, 1);
    for (let x = 59; x < 80; x += 3) dot(x, 109, 1);
    paint(() => { cp(73, 109, 76, 99, 1.6); el(76, 97, 3, 3); }, 0.1, { r: 2, line: 1 });
  }
  function leftArm(dy) {
    paint(() => tube([[53, 72], [36, 82], [38, 68 + dy]], 7.5, 5.5), 0.02, { r: 6, vol: 0.9 });
    cur([[40, 82], [42, 78], [45, 77]], 1);
    paint(() => tube([[35, 71 + dy], [42, 70 + dy]], 3), 0.4, { r: 3, line: 1 });
    // 開いて手を振る歓迎の手
    paint(() => { el(37, 60 + dy, 6.5, 7); cp(33, 58 + dy, 30, 50 + dy, 2.2); cp(37, 55 + dy, 36, 46 + dy, 2.2); cp(41, 56 + dy, 43, 48 + dy, 2.2); cp(42, 62 + dy, 48, 58 + dy, 2.2); }, 0.03, { r: 4 });
    ln(34, 62 + dy, 40, 63 + dy, 1);
  }
  function headArt(shut) {
    paint(() => { el(45, 45, 5, 6.5); el(91, 45, 5, 6.5); }, 0.1, { r: 3 });
    paint(() => blob([[48, 30], [68, 22], [88, 30], [90, 46], [83, 59], [68, 65], [53, 59], [46, 46]]), 0, { r: 12, vol: 0.45 });
    eye(58, 43, shut ? 1 : 0, 2.8, 4); eye(78, 43, shut ? 1 : 0, 2.8, 4);
    cur([[52, 36], [58, 33], [64, 36]], 1, 2);
    cur([[72, 36], [78, 33], [84, 36]], 1, 2);
    dot(67, 47, 1); dot(68, 48, 1); dot(69, 47, 1);
    // 口ひげと笑った口
    paint(() => pol([[60, 55], [76, 55], [72, 61], [68, 62], [64, 61]]), 1.2, { r: 3, line: 1, vol: 0 });
    ln(63, 56, 73, 56, 2);
    paint(() => { tube([[67, 51], [60, 54], [55, 51]], 3, 1); tube([[69, 51], [76, 54], [81, 51]], 3, 1); }, 0.75, { r: 3, line: 1, rim: 1 });
    blush(49, 50); blush(81, 50);
    // 髪とバンダナ
    paint(() => blob([[46, 40], [45, 24], [57, 14], [72, 11], [85, 17], [92, 28], [90, 42], [86, 30], [76, 26], [70, 31], [62, 27], [52, 31]]), 0.7, { r: 8, vol: 1.2, rim: 2 });
    cur([[56, 20], [66, 16], [76, 17]], 2);
    cur([[52, 26], [60, 22], [66, 23]], 2);
    cur([[72, 24], [80, 22], [86, 28]], 2);
  }
  function potion(dy, sh) {
    paint(() => tube([[84, 72], [96, 92], [108, 92 + dy]], 7.5, 5), 0.02, { r: 6, vol: 0.9 });
    paint(() => tube([[99, 90 + dy], [101, 97 + dy]], 3), 0.4, { r: 3, line: 1 });
    // 赤い回復薬の瓶
    paint(() => el(118, 79 + dy, 17, 17), 0, { r: 12, vol: 0.55 });
    paint(() => { for (let y = 76; y <= 92; y++) { const w = Math.sqrt(Math.max(0, 196 - (y - 79) * (y - 79))); cp(118 - w, y + dy + Math.round(sh * (y === 76 ? 1 : 0)), 118 + w, y + dy, 0.6); } }, 0.74, { line: 0, r: 10, vol: 0.9 });
    cur([[105, 76 + dy - sh], [112, 74 + dy + sh], [119, 76 + dy - sh], [125, 78 + dy + sh], [132, 75 + dy]], 1);
    cur([[106, 72 + dy], [110, 68 + dy], [114, 66 + dy]], 2, 2);
    cur([[106, 74 + dy], [105, 80 + dy], [108, 86 + dy]], 2, 2);
    fe(123, 86 + dy, 1.6, 1.6, 2); dot(127, 81 + dy, 2, 2);
    paint(() => pol([[112, 53 + dy], [124, 53 + dy], [123, 64 + dy], [113, 64 + dy]]), 0.02, { r: 3, vol: 1 });
    paint(() => pol([[109, 61 + dy], [127, 61 + dy], [127, 65 + dy], [109, 65 + dy]]), 0.1, { r: 2, line: 1 });
    paint(() => pol([[113, 44 + dy], [123, 44 + dy], [122, 54 + dy], [114, 54 + dy]]), 0.5, { r: 3 });
    dot(116, 47 + dy, 1, 2); dot(119, 50 + dy, 1); dot(117, 51 + dy, 2);
    // 瓶を支える手
    paint(() => { el(113, 96 + dy, 8, 5.5, -0.25); cp(117, 95 + dy, 128, 90 + dy, 3); }, 0.04, { r: 5 });
    ln(108, 95 + dy, 115, 98 + dy, 1); ln(120, 92 + dy, 123, 95 + dy, 1);
  }

  function scene(t) {
    const bob = Math.round(1 + wave(t, 24));
    const py = Math.round(wave(t, 24, 0.9) * 2), sh = Math.round(wave(t, 12));
    const hy = Math.round(wave(t, 16) * 2);
    stamp("legs", legs);
    stamp("torso", torso, 0, bob);
    stamp("left" + hy, () => leftArm(hy), 0, bob);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), 0, bob);
    stamp("potion" + py + "_" + sh, () => potion(py, sh), 0, 0);
    twinkle(t, 6, 130, 68 + py, 7);
    twinkle(t, 26, 108, 46 + py, 5);
    const h = (t + 8) % 24;
    if (h < 14) { const y = 40 - h + py; fe(132, y, 2.4, 2.4, 1); dot(132, y, 2); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_shopkeeper_apron_mono;
},
function(){
const char_wizard_elder_mono = (() => {
  // 白ひげの大魔導士　1bit 12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), dd = new Float32Array(N), hm = new Float32Array(N);
  const store = new Map();
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  let g = new Uint8Array(N), bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  // ---- 形（面の型抜き） ----
  function mp(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mk[y * S + x] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function pol(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= Math.floor(xs[k + 1] + 0.3); x++) mp(x, y);
      }
    }
  }
  function el(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) mp(x, y);
      }
    }
  }
  function cp(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) mp(x, y);
      }
    }
  }
  function spl(p, closed, n = 7) {
    const o = [], L = p.length;
    const at = i => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        o.push([f(0), f(1)]);
      }
    }
    if (!closed) o.push(p[L - 1]);
    return o;
  }
  const blob = p => pol(spl(p, true));
  function tube(p, r0, r1 = r0) {
    const q = spl(p, false, 6), n = q.length - 1;
    for (let i = 1; i <= n; i++) {
      cp(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n);
    }
  }

  // ---- 面を塗る：左上からの光で丸みを出し、網点・線で 1bit の濃淡にする ----
  // tex 0:網点 1:斜線／ 2:縦線 3:横線 4:斜線＼
  function paint(fn, tone = 0, o = {}) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return;
    const r = o.r || 7, vol = o.vol === undefined ? 0.7 : o.vol, line = o.line === undefined ? 2 : o.line;
    const tex = o.tex || 0, grad = o.g || 0, rim = o.rim || 0;
    for (let y = by0 - 3; y <= by1 + 3; y++) {
      dd.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
      hm.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) dd[i] = Math.min(dd[i - 1] + 1, dd[i - S] + 1, dd[i - S - 1] + 1.4, dd[i - S + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * S + x;
        if (!mk[i]) continue;
        dd[i] = Math.min(dd[i], dd[i + 1] + 1, dd[i + S] + 1, dd[i + S + 1] + 1.4, dd[i + S - 1] + 1.4);
        const m = Math.min(dd[i], r);
        hm[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!mk[i] || (o.clip && !g[i])) continue;
        const gx = (hm[i + 2] - hm[i - 2]) / 4, gy = (hm[i + 2 * S] - hm[i - 2 * S]) / 4;
        const l = (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1);
        let D = tone + vol * (0.6 - l) + grad * ((y - by0) / (by1 - by0 + 1) - 0.5);
        if (rim && dd[i] > 1 && dd[i] <= rim + 1 && gx + gy > 0.25) D = 0;
        const lv = D < 0.09 ? 0 : D < 0.2 ? 2 : D < 0.37 ? 4 : D < 0.63 ? 8 : D < 0.86 ? 12 : 16;
        let ink;
        if (!tex) ink = BM[(y & 3) * 4 + (x & 3)] < lv;
        else {
          const k = (tex === 1 ? x + y : tex === 2 ? x : tex === 3 ? y : x - y + 160) & 3;
          ink = lv === 16 || (lv === 12 && k < 3) || (lv === 8 && k < 2) || (lv === 4 && k === 0) ||
            (lv === 2 && k === 0 && ((x - y + 160) & 7) < 4);
        }
        g[i] = ink ? 1 : 2;
      }
    }
    if (line && !o.clip) {
      const off = line >= 2 ? O2 : O1;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!mk[i] || (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S])) continue;
          for (let k = 0; k < off.length; k++) if (!mk[i + off[k]]) g[i + off[k]] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) mk.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // ---- 線と点（c 1:黒 2:白） ----
  function dot(x, y, c = 1, w = 1) {
    x = Math.round(x); y = Math.round(y);
    const a = w >= 3 ? -1 : 0, b = w >= 2 ? 1 : 0;
    for (let j = a; j <= b; j++) {
      for (let i = a; i <= b; i++) {
        if (w >= 3 && i && j && w < 4) continue;
        const X = x + i, Y = y + j;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function ln(x0, y0, x1, y1, c = 1, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function cur(p, c = 1, w = 1) {
    const q = spl(p, false, 8);
    for (let i = 1; i < q.length; i++) ln(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fe(cx, cy, rx, ry, c = 1) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function fp(p, c = 1) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    pol(p);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) { g[i] = c; mk[i] = 0; }
      }
    }
  }

  // ---- 顔と演出 ----
  function eye(x, y, shut, rx = 3, ry = 4.4) {
    if (shut === 2) { cur([[x - rx - 1, y + 2], [x, y - 2], [x + rx + 1, y + 2]], 1, 2); return; }
    if (shut) { cur([[x - rx - 1, y], [x, y + 2], [x + rx + 1, y]], 1, 2); return; }
    fe(x, y, rx, ry, 1);
    fe(x - 1, y - ry * 0.4, 1, 1.2, 2);
    dot(x + rx * 0.5, y + ry * 0.5, 2);
  }
  function blush(x, y) {
    for (let k = 0; k < 3; k++) ln(x + k * 3, y + 2, x + k * 3 + 2, y - 1, 1);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) fe(x, y, 1.2, 1.2, 2);
  }
  function twinkle(t, at, x, y, R = 7) {
    const k = (t - at + 48) % 48;
    if (k < 12) spark(x, y, R * [0.4, 0.6, 0.8, 1, 1, 1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3][k]);
  }
  const wave = (t, period, ph = 0) => Math.sin(t / period * TAU + ph);
  const isBlink = t => t >= 40 && t < 43;

  // ---- 一度描いた部品を覚えて、位置をずらして重ねる ----
  function stamp(key, fn, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const I = [], C = [];
      for (let i = 0; i < N; i++) if (g[i]) { I.push(i); C.push(g[i]); }
      s = { i: Int32Array.from(I), c: Uint8Array.from(C) };
      store.set(key, s);
      g = prev;
    }
    const mx = Math.round(dx), my = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) {
      const x = (s.i[k] % S) + mx, y = ((s.i[k] / S) | 0) + my;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = s.c[k];
    }
  }

  // ---- 白ひげの大魔導士 ----
  function starMark(x, y, r) {
    fp([[x, y - r], [x + r * 0.3, y - r * 0.3], [x + r, y - r * 0.3], [x + r * 0.45, y + r * 0.25], [x + r * 0.65, y + r], [x, y + r * 0.5], [x - r * 0.65, y + r], [x - r * 0.45, y + r * 0.25], [x - r, y - r * 0.3], [x - r * 0.3, y - r * 0.3]], 2);
  }
  function robe() {
    paint(() => blob([[52, 72], [88, 72], [96, 96], [110, 140], [94, 141], [72, 138], [52, 142], [28, 138], [44, 96]]), 0.84, { r: 14, vol: 0.9, rim: 2 });
    cur([[52, 96], [46, 120], [40, 140]], 2);
    cur([[86, 98], [92, 120], [99, 140]], 2);
    cur([[62, 112], [60, 128], [58, 142]], 2);
    cur([[32, 137], [52, 141], [72, 137], [92, 140], [107, 136]], 2, 2);
    starMark(48, 124, 6); starMark(88, 130, 5); starMark(70, 130, 3.4); starMark(94, 110, 3);
    paint(() => el(56, 141, 9, 4), 0.5, { r: 4, rim: 1 });
    paint(() => el(86, 141, 9, 4), 0.5, { r: 4, rim: 1 });
  }
  function staff() {
    paint(() => tube([[121, 140], [119, 110], [121, 78], [118, 52], [112, 40], [115, 32]], 3.6, 3.4), 0.3, { r: 3, vol: 1.2 });
    paint(() => tube([[119, 52], [128, 42], [126, 30]], 3, 1.6), 0.3, { r: 3, vol: 1.2 });
    for (const [x, y] of [[120, 118], [120, 96], [119, 64]]) { cur([[x - 2, y], [x, y + 2], [x + 2, y - 1]], 1); }
  }
  function crystal() {
    paint(() => pol([[120, 11], [129, 23], [126, 34], [120, 40], [114, 34], [111, 23]]), 0.1, { r: 7, vol: 1.3 });
    ln(120, 12, 117, 25, 1); ln(117, 25, 120, 39, 1);
    ln(117, 25, 112, 23, 1); ln(117, 25, 128, 23, 1);
    fp([[118, 16], [115, 22], [118, 22]], 2);
  }
  function arms() {
    paint(() => tube([[56, 78], [40, 96], [42, 108]], 9, 11), 0.82, { r: 9, rim: 2 });
    paint(() => el(43, 112, 6, 5), 0.05, { r: 5 });
    cur([[39, 113], [43, 115], [47, 113]], 1); ln(42, 109, 42, 113, 1); ln(45, 109, 45, 113, 1);
    paint(() => tube([[86, 78], [100, 98], [112, 88]], 9, 8), 0.82, { r: 9, rim: 2 });
    paint(() => cp(108, 82, 113, 95, 2.6), 0.04, { r: 3, line: 1 });
    paint(() => el(120, 84, 7, 7.5), 0.05, { r: 5 });
    ln(116, 81, 125, 82, 1); ln(116, 85, 125, 86, 1); ln(117, 89, 123, 90, 1);
    starMark(92, 88, 3);
  }
  function headArt(shut) {
    paint(() => { el(49, 56, 4, 6); el(91, 56, 4, 6); }, 0.1, { r: 3 });
    paint(() => el(70, 54, 19, 17), 0, { r: 12, vol: 0.45 });
    eye(61, 55, shut, 2.6, 3.6); eye(79, 55, shut, 2.6, 3.6);
    paint(() => { tube([[66, 48], [60, 47], [52, 50]], 1.8, 0.6); tube([[74, 48], [80, 47], [88, 50]], 1.8, 0.6); }, 0, { r: 3, line: 1 });
    blush(51, 61); blush(83, 61);
  }
  function beard(p) {
    const a = Math.sin(p * TAU / 12) * 3, b = Math.sin(p * TAU / 12 - 1.6) * 2;
    paint(() => blob([[50, 60], [62, 66], [70, 63], [78, 66], [90, 60], [96, 76], [89, 80], [92 + b * 0.5, 92], [83, 93], [84 + a * 0.6, 106], [76, 103], [73 + a, 118], [66 + a * 0.5, 104], [57 + a * 0.6, 108], [58, 93], [48 + b * 0.5, 92], [52, 80], [44, 76]]), 0.02, { r: 11, vol: 0.85 });
    cur([[55, 70], [56, 82], [53, 90]], 1);
    cur([[84, 70], [84, 82], [88 + b * 0.5, 90]], 1);
    cur([[63, 74], [62, 90], [60 + a * 0.5, 104]], 1);
    cur([[76, 76], [78, 90], [80 + a * 0.6, 102]], 1);
    cur([[69, 78], [72, 92], [72 + a, 114]], 1);
    paint(() => { tube([[69, 64], [60, 70], [47, 66 + b]], 4.5, 1); tube([[71, 64], [80, 70], [93, 66 + b]], 4.5, 1); }, 0, { r: 4, vol: 1 });
    paint(() => el(70, 63, 4.6, 4), 0.08, { r: 4, vol: 1 });
  }
  function hat(dx) {
    paint(() => blob([[47, 44], [53, 26], [60, 17], [72, 12], [88 + dx, 10], [101 + dx, 18], [106 + dx, 30], [96 + dx, 23], [86, 22], [86, 32], [93, 44], [70, 40]]), 0.86, { r: 10, vol: 0.9, rim: 2 });
    starMark(64, 30, 5); starMark(79, 20, 3.2); starMark(80, 36, 2.6);
    paint(() => blob([[30, 45], [46, 37], [70, 35], [94, 37], [110, 45], [94, 47], [70, 43], [46, 47]]), 0.8, { r: 5, rim: 2 });
    cur([[48, 41], [70, 38], [92, 41]], 2, 2);
    paint(() => el(106 + dx, 34, 4.5, 4.5), 0.05, { r: 4 });
  }

  function scene(t) {
    const p = Math.floor(t / 4) % 12, bob = t % 24 < 12 ? 0 : 1;
    const dx = Math.round(wave(t, 24, -1) * 2);
    stamp("robe", robe);
    stamp("staff", staff);
    stamp("crystal", crystal);
    stamp("arms", arms);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), 0, bob);
    stamp("beard" + p, () => beard(p), 0, bob);
    stamp("hat" + dx, () => hat(dx), 0, bob);
    // 結晶の光
    const k = t % 24;
    if (k < 14) {
      const r = 11 + k * 0.3;
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.35;
        const x = 120 + Math.cos(a) * r, y = 25 + Math.sin(a) * r;
        if (i === 3 || i === 4) continue;
        ln(x, y, 120 + Math.cos(a) * (r + 3), 25 + Math.sin(a) * (r + 3), 1, 2);
      }
    }
    twinkle(t, 8, 124, 19, 9);
    twinkle(t, 30, 114, 31, 6);
    for (let i = 0; i < 3; i++) {
      const h = (t + i * 16) % 48;
      const x = 134 + Math.sin(h / 8 + i) * 4, y = 62 - h;
      if (y > 10) { dot(x, y, 1, 3); dot(x, y, 2); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_wizard_elder_mono;
},
function(){
const char_student_boy_mono = (() => {
  // 男子学生　1bit 12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), dd = new Float32Array(N), hm = new Float32Array(N);
  const store = new Map();
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  let g = new Uint8Array(N), bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  // ---- 形（面の型抜き） ----
  function mp(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mk[y * S + x] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function pol(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= Math.floor(xs[k + 1] + 0.3); x++) mp(x, y);
      }
    }
  }
  function el(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) mp(x, y);
      }
    }
  }
  function cp(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) mp(x, y);
      }
    }
  }
  function spl(p, closed, n = 7) {
    const o = [], L = p.length;
    const at = i => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        o.push([f(0), f(1)]);
      }
    }
    if (!closed) o.push(p[L - 1]);
    return o;
  }
  const blob = p => pol(spl(p, true));
  function tube(p, r0, r1 = r0) {
    const q = spl(p, false, 6), n = q.length - 1;
    for (let i = 1; i <= n; i++) {
      cp(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n);
    }
  }

  // ---- 面を塗る：左上からの光で丸みを出し、網点・線で 1bit の濃淡にする ----
  // tex 0:網点 1:斜線／ 2:縦線 3:横線 4:斜線＼
  function paint(fn, tone = 0, o = {}) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return;
    const r = o.r || 7, vol = o.vol === undefined ? 0.7 : o.vol, line = o.line === undefined ? 2 : o.line;
    const tex = o.tex || 0, grad = o.g || 0, rim = o.rim || 0;
    for (let y = by0 - 3; y <= by1 + 3; y++) {
      dd.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
      hm.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) dd[i] = Math.min(dd[i - 1] + 1, dd[i - S] + 1, dd[i - S - 1] + 1.4, dd[i - S + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * S + x;
        if (!mk[i]) continue;
        dd[i] = Math.min(dd[i], dd[i + 1] + 1, dd[i + S] + 1, dd[i + S + 1] + 1.4, dd[i + S - 1] + 1.4);
        const m = Math.min(dd[i], r);
        hm[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!mk[i] || (o.clip && !g[i])) continue;
        const gx = (hm[i + 2] - hm[i - 2]) / 4, gy = (hm[i + 2 * S] - hm[i - 2 * S]) / 4;
        const l = (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1);
        let D = tone + vol * (0.6 - l) + grad * ((y - by0) / (by1 - by0 + 1) - 0.5);
        if (rim && dd[i] > 1 && dd[i] <= rim + 1 && gx + gy > 0.25) D = 0;
        const lv = D < 0.09 ? 0 : D < 0.2 ? 2 : D < 0.37 ? 4 : D < 0.63 ? 8 : D < 0.86 ? 12 : 16;
        let ink;
        if (!tex) ink = BM[(y & 3) * 4 + (x & 3)] < lv;
        else {
          const k = (tex === 1 ? x + y : tex === 2 ? x : tex === 3 ? y : x - y + 160) & 3;
          ink = lv === 16 || (lv === 12 && k < 3) || (lv === 8 && k < 2) || (lv === 4 && k === 0) ||
            (lv === 2 && k === 0 && ((x - y + 160) & 7) < 4);
        }
        g[i] = ink ? 1 : 2;
      }
    }
    if (line && !o.clip) {
      const off = line >= 2 ? O2 : O1;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!mk[i] || (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S])) continue;
          for (let k = 0; k < off.length; k++) if (!mk[i + off[k]]) g[i + off[k]] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) mk.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // ---- 線と点（c 1:黒 2:白） ----
  function dot(x, y, c = 1, w = 1) {
    x = Math.round(x); y = Math.round(y);
    const a = w >= 3 ? -1 : 0, b = w >= 2 ? 1 : 0;
    for (let j = a; j <= b; j++) {
      for (let i = a; i <= b; i++) {
        if (w >= 3 && i && j && w < 4) continue;
        const X = x + i, Y = y + j;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function ln(x0, y0, x1, y1, c = 1, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function cur(p, c = 1, w = 1) {
    const q = spl(p, false, 8);
    for (let i = 1; i < q.length; i++) ln(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fe(cx, cy, rx, ry, c = 1) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function fp(p, c = 1) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    pol(p);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) { g[i] = c; mk[i] = 0; }
      }
    }
  }

  // ---- 顔と演出 ----
  function eye(x, y, shut, rx = 3, ry = 4.4) {
    if (shut === 2) { cur([[x - rx - 1, y + 2], [x, y - 2], [x + rx + 1, y + 2]], 1, 2); return; }
    if (shut) { cur([[x - rx - 1, y], [x, y + 2], [x + rx + 1, y]], 1, 2); return; }
    fe(x, y, rx, ry, 1);
    fe(x - 1, y - ry * 0.4, 1, 1.2, 2);
    dot(x + rx * 0.5, y + ry * 0.5, 2);
  }
  function blush(x, y) {
    for (let k = 0; k < 3; k++) ln(x + k * 3, y + 2, x + k * 3 + 2, y - 1, 1);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) fe(x, y, 1.2, 1.2, 2);
  }
  function twinkle(t, at, x, y, R = 7) {
    const k = (t - at + 48) % 48;
    if (k < 12) spark(x, y, R * [0.4, 0.6, 0.8, 1, 1, 1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3][k]);
  }
  const wave = (t, period, ph = 0) => Math.sin(t / period * TAU + ph);
  const isBlink = t => t >= 40 && t < 43;

  // ---- 一度描いた部品を覚えて、位置をずらして重ねる ----
  function stamp(key, fn, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const I = [], C = [];
      for (let i = 0; i < N; i++) if (g[i]) { I.push(i); C.push(g[i]); }
      s = { i: Int32Array.from(I), c: Uint8Array.from(C) };
      store.set(key, s);
      g = prev;
    }
    const mx = Math.round(dx), my = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) {
      const x = (s.i[k] % S) + mx, y = ((s.i[k] / S) | 0) + my;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = s.c[k];
    }
  }

  // ---- 男子学生 ----
  function pack() {
    // 赤いリュック（斜線）
    paint(() => blob([[88, 66], [106, 70], [112, 86], [110, 108], [98, 114], [86, 108]]), 0.5, { tex: 1, r: 9 });
    paint(() => blob([[98, 90], [111, 91], [110, 106], [100, 110]]), 0.25, { r: 5 });
    cur([[92, 70], [103, 72], [108, 82]], 2);
    ln(101, 96, 108, 96, 1); fe(104, 99, 1.4, 1.4, 1);
  }
  function leg(s, up) {
    const x = 72 + s * 11;
    paint(() => tube([[x, 104], [x + s * 2, 120 - up * 0.3], [x + s * 3, 134 - up]], 8, 6.6), 0.9, { r: 6, rim: 2 });
    ln(x + 1, 112, x + s * 3 + 1, 130 - up, 2);
    paint(() => blob([[x - 6 + s * 3, 133 - up], [x + 6 + s * 3, 133 - up], [x + 9 + s * 6, 140 - up], [x + 7 + s * 6, 144 - up], [x - 7 + s * 3, 144 - up], [x - 8 + s * 3, 139 - up]]), 0.3, { r: 5, vol: 1.1 });
    ln(x - 6 + s * 4, 141 - up, x + 7 + s * 5, 141 - up, 1);
  }
  function jacket() {
    paint(() => blob([[55, 68], [72, 63], [89, 68], [94, 84], [91, 109], [72, 111], [53, 109], [50, 84]]), 0.92, { r: 10, rim: 2 });
    cur([[72, 70], [72, 90], [72, 108]], 2);
    for (const y of [76, 86, 96]) { fe(76, y, 2.2, 2.2, 1); fe(76, y, 1.2, 1.2, 2); }
    paint(() => pol([[61, 62], [83, 62], [82, 70], [73, 71], [72, 68], [71, 71], [62, 70]]), 0.85, { r: 3, line: 1, rim: 1 });
    ln(63, 63, 81, 63, 2);
    // 肩ベルトと胸ポケット、校章
    paint(() => tube([[58, 68], [56, 82], [59, 97]], 2.8), 0.4, { tex: 1, r: 3, line: 1 });
    paint(() => tube([[86, 68], [89, 82], [86, 97]], 2.8), 0.4, { tex: 1, r: 3, line: 1 });
    ln(61, 87, 69, 87, 2);
    fp([[65, 78], [68, 81], [65, 84], [62, 81]], 2);
  }
  function restArm(dy) {
    paint(() => tube([[88, 72], [99, 86], [98, 101 + dy]], 7, 5.4), 0.9, { r: 6, rim: 2 });
    paint(() => el(98, 107 + dy, 5.5, 5.8), 0.05, { r: 5 });
    ln(96, 108 + dy, 96, 112 + dy, 1); ln(100, 108 + dy, 100, 112 + dy, 1);
  }
  function waveArm(a) {
    // 左右に大きく振る手
    const hx = 26 + a * 1.2, hy = 52 + Math.abs(a) * 0.6;
    paint(() => tube([[57, 74], [38, 84], [hx + 2, hy + 14]], 7.4, 5.6), 0.9, { r: 6, rim: 2 });
    paint(() => tube([[hx - 3, hy + 14], [hx + 8, hy + 14]], 2.6), 0, { r: 3, line: 1 });
    const t = a * 0.07;
    const at = (x, y) => [hx + 2 + x * Math.cos(t) - y * Math.sin(t), hy + 8 + x * Math.sin(t) + y * Math.cos(t)];
    paint(() => {
      el(hx + 2, hy + 3, 7, 7.5);
      for (const [u, v] of [[-7, -15], [-2, -18], [4, -17], [9, -13]]) { const p = at(u * 0.6, -6), q = at(u, v); cp(p[0], p[1], q[0], q[1], 2.3); }
      const p = at(5, 0), q = at(12, -4); cp(p[0], p[1], q[0], q[1], 2.6);
    }, 0.03, { r: 4 });
    for (const u of [-3, 0.5, 4]) { const p = at(u * 0.6, -6), q = at(u * 0.8, -11); ln(p[0], p[1], q[0], q[1], 1); }
  }
  function headArt(shut) {
    paint(() => { el(49, 45, 5, 7); el(95, 45, 5, 7); }, 0.1, { r: 3 });
    paint(() => blob([[52, 28], [72, 20], [92, 28], [94, 46], [87, 58], [72, 64], [57, 58], [50, 46]]), 0, { r: 12, vol: 0.45 });
    eye(62, 43, shut, 3.3, 4.8); eye(82, 43, shut, 3.3, 4.8);
    cur([[55, 36], [61, 33], [68, 35]], 1, 2);
    cur([[76, 35], [83, 33], [89, 36]], 1, 2);
    dot(72, 49, 1); dot(73, 50, 1);
    fp(spl([[65, 53], [72, 54], [79, 53], [76, 59], [72, 60], [68, 59]], true), 1);
    fp([[69, 54], [75, 54], [74, 55], [70, 55]], 2);
    fe(72, 58, 2.6, 0.8, 2);
    blush(53, 51); blush(85, 51);
    // 短い黒髪
    paint(() => pol([[49, 43], [44, 36], [49, 34], [45, 25], [53, 24], [52, 16], [61, 17], [66, 10], [73, 15], [83, 10], [85, 17], [95, 17], [92, 24], [100, 28], [95, 32], [98, 40], [94, 44], [90, 33], [84, 36], [81, 29], [73, 36], [71, 30], [62, 35], [61, 30], [55, 34], [52, 37]]), 0.9, { r: 9, vol: 1.2, rim: 2 });
    cur([[56, 24], [62, 19], [69, 18]], 2);
    cur([[75, 19], [83, 18], [89, 23]], 2);
    cur([[53, 30], [58, 26], [63, 26]], 2);
    cur([[86, 24], [91, 28], [94, 34]], 2);
  }

  function scene(t) {
    const a = Math.round(wave(t, 24) * 5);
    const up1 = Math.round(Math.max(0, wave(t, 24)) * 4), up2 = Math.round(Math.max(0, -wave(t, 24)) * 4);
    const bob = Math.round(Math.abs(wave(t, 24)) * -2) + 2;
    stamp("pack", pack, 0, bob);
    stamp("legL" + up1, () => leg(-1, up1));
    stamp("legR" + up2, () => leg(1, up2));
    stamp("jacket", jacket, 0, bob);
    stamp("rest" + bob, () => restArm(0), 0, bob);
    stamp("wave" + a, () => waveArm(a), 0, bob);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), 0, bob);
    if (a <= -4) {
      const s = a > 0 ? 1 : -1, x = 29 + a * 1.2 + s * 15;
      cur([[x, 36 + bob], [x + s * 4, 43 + bob], [x + s * 3, 50 + bob]], 1, 2);
      cur([[x + s * 6, 34 + bob], [x + s * 11, 42 + bob], [x + s * 9, 52 + bob]], 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_student_boy_mono;
},
function(){
const char_student_girl_mono = (() => {
  // 女子学生　1bit 12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), dd = new Float32Array(N), hm = new Float32Array(N);
  const store = new Map();
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  let g = new Uint8Array(N), bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  // ---- 形（面の型抜き） ----
  function mp(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mk[y * S + x] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function pol(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= Math.floor(xs[k + 1] + 0.3); x++) mp(x, y);
      }
    }
  }
  function el(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) mp(x, y);
      }
    }
  }
  function cp(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) mp(x, y);
      }
    }
  }
  function spl(p, closed, n = 7) {
    const o = [], L = p.length;
    const at = i => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        o.push([f(0), f(1)]);
      }
    }
    if (!closed) o.push(p[L - 1]);
    return o;
  }
  const blob = p => pol(spl(p, true));
  function tube(p, r0, r1 = r0) {
    const q = spl(p, false, 6), n = q.length - 1;
    for (let i = 1; i <= n; i++) {
      cp(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n);
    }
  }

  // ---- 面を塗る：左上からの光で丸みを出し、網点・線で 1bit の濃淡にする ----
  // tex 0:網点 1:斜線／ 2:縦線 3:横線 4:斜線＼
  function paint(fn, tone = 0, o = {}) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return;
    const r = o.r || 7, vol = o.vol === undefined ? 0.7 : o.vol, line = o.line === undefined ? 2 : o.line;
    const tex = o.tex || 0, grad = o.g || 0, rim = o.rim || 0;
    for (let y = by0 - 3; y <= by1 + 3; y++) {
      dd.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
      hm.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) dd[i] = Math.min(dd[i - 1] + 1, dd[i - S] + 1, dd[i - S - 1] + 1.4, dd[i - S + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * S + x;
        if (!mk[i]) continue;
        dd[i] = Math.min(dd[i], dd[i + 1] + 1, dd[i + S] + 1, dd[i + S + 1] + 1.4, dd[i + S - 1] + 1.4);
        const m = Math.min(dd[i], r);
        hm[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!mk[i] || (o.clip && !g[i])) continue;
        const gx = (hm[i + 2] - hm[i - 2]) / 4, gy = (hm[i + 2 * S] - hm[i - 2 * S]) / 4;
        const l = (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1);
        let D = tone + vol * (0.6 - l) + grad * ((y - by0) / (by1 - by0 + 1) - 0.5);
        if (rim && dd[i] > 1 && dd[i] <= rim + 1 && gx + gy > 0.25) D = 0;
        const lv = D < 0.09 ? 0 : D < 0.2 ? 2 : D < 0.37 ? 4 : D < 0.63 ? 8 : D < 0.86 ? 12 : 16;
        let ink;
        if (!tex) ink = BM[(y & 3) * 4 + (x & 3)] < lv;
        else {
          const k = (tex === 1 ? x + y : tex === 2 ? x : tex === 3 ? y : x - y + 160) & 3;
          ink = lv === 16 || (lv === 12 && k < 3) || (lv === 8 && k < 2) || (lv === 4 && k === 0) ||
            (lv === 2 && k === 0 && ((x - y + 160) & 7) < 4);
        }
        g[i] = ink ? 1 : 2;
      }
    }
    if (line && !o.clip) {
      const off = line >= 2 ? O2 : O1;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!mk[i] || (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S])) continue;
          for (let k = 0; k < off.length; k++) if (!mk[i + off[k]]) g[i + off[k]] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) mk.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // ---- 線と点（c 1:黒 2:白） ----
  function dot(x, y, c = 1, w = 1) {
    x = Math.round(x); y = Math.round(y);
    const a = w >= 3 ? -1 : 0, b = w >= 2 ? 1 : 0;
    for (let j = a; j <= b; j++) {
      for (let i = a; i <= b; i++) {
        if (w >= 3 && i && j && w < 4) continue;
        const X = x + i, Y = y + j;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function ln(x0, y0, x1, y1, c = 1, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function cur(p, c = 1, w = 1) {
    const q = spl(p, false, 8);
    for (let i = 1; i < q.length; i++) ln(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fe(cx, cy, rx, ry, c = 1) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function fp(p, c = 1) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    pol(p);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) { g[i] = c; mk[i] = 0; }
      }
    }
  }

  // ---- 顔と演出 ----
  function eye(x, y, shut, rx = 3, ry = 4.4) {
    if (shut === 2) { cur([[x - rx - 1, y + 2], [x, y - 2], [x + rx + 1, y + 2]], 1, 2); return; }
    if (shut) { cur([[x - rx - 1, y], [x, y + 2], [x + rx + 1, y]], 1, 2); return; }
    fe(x, y, rx, ry, 1);
    fe(x - 1, y - ry * 0.4, 1, 1.2, 2);
    dot(x + rx * 0.5, y + ry * 0.5, 2);
  }
  function blush(x, y) {
    for (let k = 0; k < 3; k++) ln(x + k * 3, y + 2, x + k * 3 + 2, y - 1, 1);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) fe(x, y, 1.2, 1.2, 2);
  }
  function twinkle(t, at, x, y, R = 7) {
    const k = (t - at + 48) % 48;
    if (k < 12) spark(x, y, R * [0.4, 0.6, 0.8, 1, 1, 1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3][k]);
  }
  const wave = (t, period, ph = 0) => Math.sin(t / period * TAU + ph);
  const isBlink = t => t >= 40 && t < 43;

  // ---- 一度描いた部品を覚えて、位置をずらして重ねる ----
  function stamp(key, fn, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const I = [], C = [];
      for (let i = 0; i < N; i++) if (g[i]) { I.push(i); C.push(g[i]); }
      s = { i: Int32Array.from(I), c: Uint8Array.from(C) };
      store.set(key, s);
      g = prev;
    }
    const mx = Math.round(dx), my = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) {
      const x = (s.i[k] % S) + mx, y = ((s.i[k] / S) | 0) + my;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = s.c[k];
    }
  }

  // ---- 女子学生 ----
  function hairBack() {
    paint(() => blob([[78, 14], [102, 23], [110, 44], [109, 66], [116, 84], [101, 86], [90, 74], [66, 74], [55, 86], [40, 84], [47, 66], [46, 44], [54, 23]]), 0.82, { r: 12, vol: 1.1, rim: 2 });
    cur([[52, 38], [52, 62], [46, 80]], 2);
    cur([[104, 38], [104, 62], [110, 80]], 2);
  }
  function legs() {
    for (const s of [-1, 1]) {
      const x = 78 + s * 10;
      paint(() => cp(x, 112, x + s, 138, 5.4, 4.4), 0.02, { r: 4, vol: 0.9 });
      paint(() => pol([[x - 5 + s, 127], [x + 5 + s, 127], [x + 5 + s, 140], [x - 5 + s, 140]]), 0.9, { r: 3, rim: 1, line: 1 });
      paint(() => blob([[x - 5 + s, 138], [x + 5 + s, 138], [x + 7 + s * 3, 142], [x + 5 + s * 3, 145], [x - 6 + s * 2, 145], [x - 7 + s, 141]]), 0.55, { r: 4, rim: 1 });
    }
  }
  function skirt(p) {
    const a = Math.sin(p * TAU / 12) * 2;
    paint(() => blob([[64, 96], [92, 96], [98, 108], [106 + a, 124], [95 + a, 122], [86 + a, 127], [78 + a, 123], [70 + a, 127], [61 + a, 122], [50 + a, 124], [58, 108]]), 0.82, { r: 8, rim: 1 });
    for (const [x0, x1] of [[69, 59], [74, 70], [82, 86], [87, 97]]) cur([[x0, 99], [(x0 + x1) / 2 + a * 0.5, 112], [x1 + a, 123]], 2);
    paint(() => pol([[63, 95], [93, 95], [93, 100], [63, 100]]), 0.9, { r: 2, line: 1, rim: 1 });
    cur([[55 + a, 119], [69 + a, 122], [78 + a, 119], [87 + a, 122], [101 + a, 119]], 2);
  }
  function top() {
    paint(() => blob([[62, 68], [78, 65], [94, 68], [95, 84], [92, 100], [78, 101], [64, 100], [61, 84]]), 0.02, { r: 9, vol: 0.85 });
    // セーラー襟
    paint(() => { pol([[62, 66], [72, 65], [78, 80], [72, 84], [60, 78], [58, 69]]); pol([[94, 66], [84, 65], [78, 80], [84, 84], [96, 78], [98, 69]]); }, 0.86, { r: 4, rim: 1, line: 1 });
    cur([[61, 70], [62, 76], [72, 81], [77, 78]], 2);
    cur([[95, 70], [94, 76], [84, 81], [79, 78]], 2);
  }
  function ribbon(f) {
    paint(() => { tube([[78, 82], [74 - f, 90], [70 - f * 2, 93]], 1.6, 3); tube([[78, 82], [83 + f, 90], [86 + f * 2, 92]], 1.6, 3); }, 0.6, { tex: 1, r: 3, line: 1 });
    paint(() => { blob([[78, 80], [66, 74 - f], [65, 85 - f], [72, 84]]); blob([[78, 80], [90, 74 + f], [91, 85 + f], [84, 84]]); }, 0.55, { tex: 1, r: 4, line: 1 });
    paint(() => el(78, 80, 3.4, 3.4), 0.3, { r: 3, line: 1 });
  }
  function book() {
    paint(() => tube([[63, 72], [51, 86], [50, 100]], 6, 4.8), 0.02, { r: 5 });
    paint(() => el(50, 106, 5.4, 5.8), 0.04, { r: 4 });
    ln(48, 107, 48, 111, 1); ln(52, 107, 52, 111, 1);
    cur([[55, 80], [53, 86], [52, 92]], 1);
    paint(() => tube([[93, 72], [104, 86], [103, 100]], 6.4, 5), 0.02, { r: 5 });
    // 脇に抱えた青い本
    paint(() => pol([[88, 85], [116, 88], [113, 120], [85, 117]]), 0.56, { r: 4, vol: 0.7 });
    paint(() => pol([[113, 91], [117, 89], [114, 121], [86, 120], [86, 117], [112, 119]]), 0, { r: 2, line: 1 });
    ln(93, 87, 91, 116, 2); ln(95, 87, 93, 116, 1);
    paint(() => pol([[98, 93], [111, 94], [110, 103], [97, 102]]), 0, { r: 2, line: 1 });
    ln(100, 97, 108, 98, 1); ln(100, 100, 106, 100, 1);
    paint(() => tube([[104, 101], [97, 111]], 5, 4.4), 0.02, { r: 4 });
    paint(() => el(93, 112, 6.4, 5.4, -0.3), 0.04, { r: 4 });
    ln(89, 110, 94, 115, 1); ln(92, 108, 97, 113, 1);
  }
  function headArt(shut) {
    paint(() => blob([[57, 36], [78, 28], [99, 36], [100, 50], [92, 62], [78, 67], [64, 62], [56, 50]]), 0, { r: 12, vol: 0.4 });
    eye(68, 48, shut, 3.2, 4.6); eye(88, 48, shut, 3.2, 4.6);
    cur([[63, 40], [68, 38], [73, 40]], 1);
    cur([[83, 40], [88, 38], [93, 40]], 1);
    cur([[73, 57], [78, 60], [83, 57]], 1, 2);
    blush(59, 55); blush(90, 55);
    // ぱっつん前髪
    paint(() => blob([[52, 50], [52, 30], [62, 19], [78, 15], [94, 19], [104, 30], [104, 50], [99, 46], [97, 35], [90, 37], [84, 34], [78, 38], [71, 34], [64, 38], [59, 36], [57, 48]]), 0.82, { r: 9, vol: 1.2, rim: 2 });
    cur([[60, 28], [68, 21], [80, 20]], 2, 2);
    cur([[86, 23], [94, 27], [98, 36]], 2);
    cur([[66, 26], [65, 33]], 2); cur([[78, 24], [78, 34]], 2); cur([[89, 27], [90, 33]], 2);
    paint(() => pol([[94, 29], [101, 26], [103, 30], [96, 33]]), 0, { r: 2, line: 1 });
    fe(96, 30, 1, 1, 1);
  }

  function scene(t) {
    const hop = Math.round(Math.max(0, wave(t, 24)) * 3);
    const p = Math.floor(t / 4) % 12, f = Math.round(wave(t, 16) * 2);
    stamp("hb", hairBack, 0, -hop + (hop > 1 ? 1 : 0));
    stamp("legs", legs);
    stamp("skirt" + p, () => skirt(p), 0, -hop);
    stamp("top", top, 0, -hop);
    stamp("ribbon" + f, () => ribbon(f), 0, -hop);
    stamp("book", book, 0, -hop);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), 0, -hop);
    twinkle(t, 6, 36, 42, 6);
    twinkle(t, 22, 120, 30, 7);
    twinkle(t, 36, 118, 104, 5);
    // そよ風
    const k = (t + 4) % 24;
    if (k < 14) cur([[18 + k, 66], [26 + k, 63], [34 + k, 66], [38 + k, 64]], 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_student_girl_mono;
},
function(){
const char_office_worker_mono = (() => {
  // スーツの会社員　1bit 12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), dd = new Float32Array(N), hm = new Float32Array(N);
  const store = new Map();
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  let g = new Uint8Array(N), bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  // ---- 形（面の型抜き） ----
  function mp(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mk[y * S + x] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function pol(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= Math.floor(xs[k + 1] + 0.3); x++) mp(x, y);
      }
    }
  }
  function el(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) mp(x, y);
      }
    }
  }
  function cp(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) mp(x, y);
      }
    }
  }
  function spl(p, closed, n = 7) {
    const o = [], L = p.length;
    const at = i => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        o.push([f(0), f(1)]);
      }
    }
    if (!closed) o.push(p[L - 1]);
    return o;
  }
  const blob = p => pol(spl(p, true));
  function tube(p, r0, r1 = r0) {
    const q = spl(p, false, 6), n = q.length - 1;
    for (let i = 1; i <= n; i++) {
      cp(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n);
    }
  }

  // ---- 面を塗る：左上からの光で丸みを出し、網点・線で 1bit の濃淡にする ----
  // tex 0:網点 1:斜線／ 2:縦線 3:横線 4:斜線＼
  function paint(fn, tone = 0, o = {}) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return;
    const r = o.r || 7, vol = o.vol === undefined ? 0.7 : o.vol, line = o.line === undefined ? 2 : o.line;
    const tex = o.tex || 0, grad = o.g || 0, rim = o.rim || 0;
    for (let y = by0 - 3; y <= by1 + 3; y++) {
      dd.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
      hm.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) dd[i] = Math.min(dd[i - 1] + 1, dd[i - S] + 1, dd[i - S - 1] + 1.4, dd[i - S + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * S + x;
        if (!mk[i]) continue;
        dd[i] = Math.min(dd[i], dd[i + 1] + 1, dd[i + S] + 1, dd[i + S + 1] + 1.4, dd[i + S - 1] + 1.4);
        const m = Math.min(dd[i], r);
        hm[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!mk[i] || (o.clip && !g[i])) continue;
        const gx = (hm[i + 2] - hm[i - 2]) / 4, gy = (hm[i + 2 * S] - hm[i - 2 * S]) / 4;
        const l = (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1);
        let D = tone + vol * (0.6 - l) + grad * ((y - by0) / (by1 - by0 + 1) - 0.5);
        if (rim && dd[i] > 1 && dd[i] <= rim + 1 && gx + gy > 0.25) D = 0;
        const lv = D < 0.09 ? 0 : D < 0.2 ? 2 : D < 0.37 ? 4 : D < 0.63 ? 8 : D < 0.86 ? 12 : 16;
        let ink;
        if (!tex) ink = BM[(y & 3) * 4 + (x & 3)] < lv;
        else {
          const k = (tex === 1 ? x + y : tex === 2 ? x : tex === 3 ? y : x - y + 160) & 3;
          ink = lv === 16 || (lv === 12 && k < 3) || (lv === 8 && k < 2) || (lv === 4 && k === 0) ||
            (lv === 2 && k === 0 && ((x - y + 160) & 7) < 4);
        }
        g[i] = ink ? 1 : 2;
      }
    }
    if (line && !o.clip) {
      const off = line >= 2 ? O2 : O1;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!mk[i] || (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S])) continue;
          for (let k = 0; k < off.length; k++) if (!mk[i + off[k]]) g[i + off[k]] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) mk.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // ---- 線と点（c 1:黒 2:白） ----
  function dot(x, y, c = 1, w = 1) {
    x = Math.round(x); y = Math.round(y);
    const a = w >= 3 ? -1 : 0, b = w >= 2 ? 1 : 0;
    for (let j = a; j <= b; j++) {
      for (let i = a; i <= b; i++) {
        if (w >= 3 && i && j && w < 4) continue;
        const X = x + i, Y = y + j;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function ln(x0, y0, x1, y1, c = 1, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function cur(p, c = 1, w = 1) {
    const q = spl(p, false, 8);
    for (let i = 1; i < q.length; i++) ln(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fe(cx, cy, rx, ry, c = 1) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function fp(p, c = 1) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    pol(p);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) { g[i] = c; mk[i] = 0; }
      }
    }
  }

  // ---- 顔と演出 ----
  function eye(x, y, shut, rx = 3, ry = 4.4) {
    if (shut === 2) { cur([[x - rx - 1, y + 2], [x, y - 2], [x + rx + 1, y + 2]], 1, 2); return; }
    if (shut) { cur([[x - rx - 1, y], [x, y + 2], [x + rx + 1, y]], 1, 2); return; }
    fe(x, y, rx, ry, 1);
    fe(x - 1, y - ry * 0.4, 1, 1.2, 2);
    dot(x + rx * 0.5, y + ry * 0.5, 2);
  }
  function blush(x, y) {
    for (let k = 0; k < 3; k++) ln(x + k * 3, y + 2, x + k * 3 + 2, y - 1, 1);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) fe(x, y, 1.2, 1.2, 2);
  }
  function twinkle(t, at, x, y, R = 7) {
    const k = (t - at + 48) % 48;
    if (k < 12) spark(x, y, R * [0.4, 0.6, 0.8, 1, 1, 1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3][k]);
  }
  const wave = (t, period, ph = 0) => Math.sin(t / period * TAU + ph);
  const isBlink = t => t >= 40 && t < 43;

  // ---- 一度描いた部品を覚えて、位置をずらして重ねる ----
  function stamp(key, fn, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const I = [], C = [];
      for (let i = 0; i < N; i++) if (g[i]) { I.push(i); C.push(g[i]); }
      s = { i: Int32Array.from(I), c: Uint8Array.from(C) };
      store.set(key, s);
      g = prev;
    }
    const mx = Math.round(dx), my = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) {
      const x = (s.i[k] % S) + mx, y = ((s.i[k] / S) | 0) + my;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = s.c[k];
    }
  }

  // ---- スーツの会社員 ----
  // 正面気味の歩行：脚は前後に入れ替わり、かばんは腕と一緒に揺れる
  function leg(s, k) {
    const hx = 76 + s * 8, fx = 76 + s * 13 + k * 0.8, fy = 140 - Math.max(0, s * k) * 1.2;
    paint(() => tube([[hx, 100], [hx + s * 3 + k * 0.5, 118], [fx, fy - 7]], 8.4, 6), 0.78, { r: 6, rim: 2 });
    cur([[hx + 1, 106], [hx + s * 3 + k * 0.5 + 1, 119], [fx + 1, fy - 9]], 2);
    paint(() => blob([[fx - 6, fy - 8], [fx + 5, fy - 8], [fx + 6 + s * 6, fy - 1], [fx + 4 + s * 6, fy + 4], [fx - 7 + s * 2, fy + 4], [fx - 8 + s, fy - 1]]), 0.95, { r: 4, vol: 1.3, rim: 1 });
    cur([[fx - 3 + s * 3, fy - 3], [fx + 1 + s * 4, fy - 4], [fx + 3 + s * 5, fy - 2]], 2);
  }
  function suit() {
    paint(() => blob([[57, 58], [76, 54], [95, 58], [101, 74], [96, 92], [99, 110], [76, 113], [53, 110], [56, 92], [51, 74]]), 0.72, { r: 10, vol: 0.95, rim: 2 });
    paint(() => pol([[66, 55], [86, 55], [76, 90]]), 0, { r: 4, vol: 0.5, line: 1 });
    // 赤いネクタイ（斜線）
    paint(() => pol([[73, 62], [79, 62], [81, 81], [76, 89], [71, 81]]), 0.6, { tex: 1, r: 3, line: 1 });
    paint(() => pol([[72, 56], [80, 56], [78, 63], [74, 63]]), 0.5, { tex: 1, r: 2, line: 1 });
    paint(() => { pol([[66, 54], [73, 56], [68, 64]]); pol([[86, 54], [79, 56], [84, 64]]); }, 0, { r: 2, line: 1 });
    // ラペル
    paint(() => pol([[64, 55], [68, 66], [76, 90], [63, 76], [67, 74], [58, 62]]), 0.55, { r: 3, line: 1, rim: 1 });
    paint(() => pol([[88, 55], [84, 66], [76, 90], [89, 76], [85, 74], [94, 62]]), 0.7, { r: 3, line: 1, rim: 1 });
    fe(76, 96, 1.6, 1.6, 2); fe(76, 104, 1.6, 1.6, 2);
    ln(59, 99, 68, 99, 2); ln(85, 99, 93, 99, 2); ln(84, 75, 91, 73, 2);
    fp([[86, 70], [89, 70], [88, 74]], 2);
  }
  function freeArm(k) {
    const hx = 46 - k * 0.8, hy = 101 - Math.abs(k) * 0.5;
    paint(() => tube([[58, 62], [46, 80], [hx, hy - 8]], 7.4, 5.4), 0.74, { r: 6, rim: 2 });
    paint(() => tube([[hx - 4, hy - 5], [hx + 4, hy - 5]], 2.4), 0, { r: 2, line: 1 });
    paint(() => el(hx, hy + 1, 5.6, 6), 0.05, { r: 5 });
    ln(hx - 2, hy + 2, hx - 2, hy + 6, 1); ln(hx + 2, hy + 2, hx + 2, hy + 6, 1);
  }
  function caseArm(k) {
    const x = 109 + k, y = 92;
    paint(() => tube([[94, 62], [107, 76], [x, y - 8]], 7.4, 5.4), 0.74, { r: 6, rim: 2 });
    paint(() => tube([[x - 4, y - 5], [x + 4, y - 5]], 2.4), 0, { r: 2, line: 1 });
    const cx = x + k * 0.4;
    // 革のビジネスバッグ
    paint(() => tube([[cx - 8, 108], [cx - 7, 99], [cx, 96], [cx + 7, 99], [cx + 8, 108]], 2.6), 0.7, { r: 3, rim: 1 });
    paint(() => blob([[cx - 18, 106], [cx, 104], [cx + 18, 106], [cx + 20, 120], [cx + 18, 133], [cx, 135], [cx - 18, 133], [cx - 20, 120]]), 0.46, { r: 7, vol: 1.1 });
    paint(() => blob([[cx - 19, 106], [cx, 104], [cx + 19, 106], [cx + 18, 116], [cx, 121], [cx - 18, 116]]), 0.3, { r: 5, vol: 1.1, line: 1 });
    paint(() => pol([[cx - 4, 116], [cx + 4, 116], [cx + 4, 124], [cx - 4, 124]]), 0, { r: 2, line: 1 });
    dot(cx, 120, 1, 2);
    for (let i = -15; i <= 15; i += 4) { dot(cx + i, 130, 2); dot(cx + i, 109, 2); }
    paint(() => el(x, y + 2, 5.8, 6), 0.05, { r: 5 });
    ln(x - 4, y + 2, x + 4, y + 2, 1); ln(x - 4, y + 5, x + 3, y + 5, 1);
  }
  function headArt(shut) {
    paint(() => { el(55, 36, 4.6, 6.4); el(97, 36, 4.6, 6.4); }, 0.1, { r: 3 });
    paint(() => blob([[58, 21], [76, 14], [95, 21], [96, 37], [89, 48], [76, 54], [63, 48], [56, 37]]), 0, { r: 12, vol: 0.45 });
    eye(67, 34, shut, 2.8, 4); eye(85, 34, shut, 2.8, 4);
    cur([[61, 27], [67, 25], [73, 27]], 1, 2);
    cur([[79, 27], [85, 25], [91, 27]], 1, 2);
    dot(76, 39, 1); dot(77, 40, 1);
    cur([[70, 44], [76, 47], [83, 43]], 1, 2);
    blush(59, 41); blush(87, 41);
    // 七三分け
    paint(() => blob([[55, 33], [54, 18], [63, 9], [77, 7], [91, 10], [100, 20], [97, 34], [92, 24], [83, 22], [70, 26], [64, 17], [61, 24], [58, 34]]), 0.82, { r: 8, vol: 1.2, rim: 2 });
    cur([[65, 16], [74, 20], [86, 17]], 2);
    cur([[68, 12], [80, 12], [91, 17]], 2);
    cur([[57, 24], [59, 17], [63, 14]], 2);
  }

  function scene(t) {
    const k = Math.round(wave(t, 24) * 4);
    const bob = Math.round(Math.abs(wave(t, 24)) * -2) + 2;
    stamp("legL" + k, () => leg(-1, k));
    stamp("legR" + k, () => leg(1, k));
    stamp("free" + k, () => freeArm(k), 0, bob);
    stamp("suit", suit, 0, bob);
    stamp("case" + k, () => caseArm(k), 0, bob);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), 0, bob + 1);
    twinkle(t, 14, 110, 120 + bob, 6);
    twinkle(t, 34, 108, 18, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_office_worker_mono;
},
function(){
const char_farmer_straw_mono = (() => {
  // 麦わら帽の農家　1bit 12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), dd = new Float32Array(N), hm = new Float32Array(N);
  const store = new Map();
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  let g = new Uint8Array(N), bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  // ---- 形（面の型抜き） ----
  function mp(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mk[y * S + x] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function pol(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= Math.floor(xs[k + 1] + 0.3); x++) mp(x, y);
      }
    }
  }
  function el(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) mp(x, y);
      }
    }
  }
  function cp(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) mp(x, y);
      }
    }
  }
  function spl(p, closed, n = 7) {
    const o = [], L = p.length;
    const at = i => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        o.push([f(0), f(1)]);
      }
    }
    if (!closed) o.push(p[L - 1]);
    return o;
  }
  const blob = p => pol(spl(p, true));
  function tube(p, r0, r1 = r0) {
    const q = spl(p, false, 6), n = q.length - 1;
    for (let i = 1; i <= n; i++) {
      cp(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n);
    }
  }

  // ---- 面を塗る：左上からの光で丸みを出し、網点・線で 1bit の濃淡にする ----
  // tex 0:網点 1:斜線／ 2:縦線 3:横線 4:斜線＼
  function paint(fn, tone = 0, o = {}) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return;
    const r = o.r || 7, vol = o.vol === undefined ? 0.7 : o.vol, line = o.line === undefined ? 2 : o.line;
    const tex = o.tex || 0, grad = o.g || 0, rim = o.rim || 0;
    for (let y = by0 - 3; y <= by1 + 3; y++) {
      dd.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
      hm.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) dd[i] = Math.min(dd[i - 1] + 1, dd[i - S] + 1, dd[i - S - 1] + 1.4, dd[i - S + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * S + x;
        if (!mk[i]) continue;
        dd[i] = Math.min(dd[i], dd[i + 1] + 1, dd[i + S] + 1, dd[i + S + 1] + 1.4, dd[i + S - 1] + 1.4);
        const m = Math.min(dd[i], r);
        hm[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!mk[i] || (o.clip && !g[i])) continue;
        const gx = (hm[i + 2] - hm[i - 2]) / 4, gy = (hm[i + 2 * S] - hm[i - 2 * S]) / 4;
        const l = (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1);
        let D = tone + vol * (0.6 - l) + grad * ((y - by0) / (by1 - by0 + 1) - 0.5);
        if (rim && dd[i] > 1 && dd[i] <= rim + 1 && gx + gy > 0.25) D = 0;
        const lv = D < 0.09 ? 0 : D < 0.2 ? 2 : D < 0.37 ? 4 : D < 0.63 ? 8 : D < 0.86 ? 12 : 16;
        let ink;
        if (!tex) ink = BM[(y & 3) * 4 + (x & 3)] < lv;
        else {
          const k = (tex === 1 ? x + y : tex === 2 ? x : tex === 3 ? y : x - y + 160) & 3;
          ink = lv === 16 || (lv === 12 && k < 3) || (lv === 8 && k < 2) || (lv === 4 && k === 0) ||
            (lv === 2 && k === 0 && ((x - y + 160) & 7) < 4);
        }
        g[i] = ink ? 1 : 2;
      }
    }
    if (line && !o.clip) {
      const off = line >= 2 ? O2 : O1;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!mk[i] || (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S])) continue;
          for (let k = 0; k < off.length; k++) if (!mk[i + off[k]]) g[i + off[k]] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) mk.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // ---- 線と点（c 1:黒 2:白） ----
  function dot(x, y, c = 1, w = 1) {
    x = Math.round(x); y = Math.round(y);
    const a = w >= 3 ? -1 : 0, b = w >= 2 ? 1 : 0;
    for (let j = a; j <= b; j++) {
      for (let i = a; i <= b; i++) {
        if (w >= 3 && i && j && w < 4) continue;
        const X = x + i, Y = y + j;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function ln(x0, y0, x1, y1, c = 1, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function cur(p, c = 1, w = 1) {
    const q = spl(p, false, 8);
    for (let i = 1; i < q.length; i++) ln(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fe(cx, cy, rx, ry, c = 1) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function fp(p, c = 1) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    pol(p);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) { g[i] = c; mk[i] = 0; }
      }
    }
  }

  // ---- 顔と演出 ----
  function eye(x, y, shut, rx = 3, ry = 4.4) {
    if (shut === 2) { cur([[x - rx - 1, y + 2], [x, y - 2], [x + rx + 1, y + 2]], 1, 2); return; }
    if (shut) { cur([[x - rx - 1, y], [x, y + 2], [x + rx + 1, y]], 1, 2); return; }
    fe(x, y, rx, ry, 1);
    fe(x - 1, y - ry * 0.4, 1, 1.2, 2);
    dot(x + rx * 0.5, y + ry * 0.5, 2);
  }
  function blush(x, y) {
    for (let k = 0; k < 3; k++) ln(x + k * 3, y + 2, x + k * 3 + 2, y - 1, 1);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) fe(x, y, 1.2, 1.2, 2);
  }
  function twinkle(t, at, x, y, R = 7) {
    const k = (t - at + 48) % 48;
    if (k < 12) spark(x, y, R * [0.4, 0.6, 0.8, 1, 1, 1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3][k]);
  }
  const wave = (t, period, ph = 0) => Math.sin(t / period * TAU + ph);
  const isBlink = t => t >= 40 && t < 43;

  // ---- 一度描いた部品を覚えて、位置をずらして重ねる ----
  function stamp(key, fn, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const I = [], C = [];
      for (let i = 0; i < N; i++) if (g[i]) { I.push(i); C.push(g[i]); }
      s = { i: Int32Array.from(I), c: Uint8Array.from(C) };
      store.set(key, s);
      g = prev;
    }
    const mx = Math.round(dx), my = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) {
      const x = (s.i[k] % S) + mx, y = ((s.i[k] / S) | 0) + my;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = s.c[k];
    }
  }

  // ---- 麦わら帽の農家 ----
  function legs() {
    for (const s of [-1, 1]) {
      const x = 76 + s * 13;
      paint(() => cp(x, 112, x + s * 2, 134, 9.4, 7.6), 0.48, { r: 7, vol: 1 });
      cur([[x + 1, 114], [x + s * 2 + 1, 130]], 2);
      paint(() => blob([[x - 8 + s * 2, 132], [x + 8 + s * 2, 132], [x + 10 + s * 4, 140], [x + 9 + s * 4, 144], [x - 9 + s * 3, 144], [x - 9 + s * 2, 139]]), 0.8, { r: 5, rim: 1 });
      ln(x - 7 + s * 3, 142, x + 8 + s * 3, 142, 2);
    }
  }
  function body() {
    paint(() => blob([[57, 70], [76, 66], [95, 70], [99, 94], [96, 116], [76, 118], [56, 116], [53, 94]]), 0.02, { r: 9, vol: 0.9 });
    // 青いオーバーオール
    paint(() => pol([[63, 82], [89, 82], [90, 98], [99, 100], [97, 118], [76, 120], [55, 118], [53, 100], [62, 98]]), 0.34, { r: 8, vol: 1 });
    paint(() => tube([[65, 86], [60, 74], [63, 68]], 2.8), 0.48, { r: 2, line: 1 });
    paint(() => tube([[87, 86], [92, 74], [89, 68]], 2.8), 0.48, { r: 2, line: 1 });
    fe(65, 86, 2, 2, 1); dot(64, 85, 2); fe(87, 86, 2, 2, 1); dot(86, 85, 2);
    // 首の手ぬぐい
    paint(() => blob([[62, 66], [76, 72], [90, 66], [84, 75], [76, 83], [69, 75]]), 0.55, { tex: 1, r: 4, line: 1 });
  }
  function tomato(x, y, r) {
    fe(x, y, r + 2.4, r + 2, 1);
    fe(x, y, r + 1.2, r + 0.8, 2);
    paint(() => el(x, y, r - 0.6, r - 1), 0.56, { r: r, vol: 1, line: 1 });
    fe(x - r * 0.4, y - r * 0.2, 1.8, 2.2, 2);
    const top = y - r + 2;
    for (const [u, v] of [[-5, 2], [-3, -3], [1, -4], [5, -1], [4, 3]]) ln(x, top, x + u, top + v, 1, 2);
    dot(x, top, 2);
  }
  function sideArm() {
    // 腰に手を当てる腕
    paint(() => tube([[49, 74], [31, 90], [44, 102]], 7.4, 5.4), 0.02, { r: 6, vol: 0.9 });
    paint(() => el(47, 104, 6, 6.2), 0.05, { r: 5 });
    ln(45, 103, 51, 105, 1); ln(44, 107, 50, 109, 1);
  }
  function basket(dx) {
    const c = 102 + dx;
    paint(() => tube([[82, 75], [104, 80], [124, 94], [125, 108]], 7, 5.4), 0.02, { r: 6, vol: 0.9 });
    tomato(c, 89, 11); tomato(c - 13, 97, 10); tomato(c + 13, 97, 10);
    // 編みかご
    paint(() => blob([[c - 26, 102], [c, 101], [c + 26, 102], [c + 23, 116], [c + 14, 126], [c, 128], [c - 14, 126], [c - 23, 116]]), 0.16, { r: 8, vol: 1 });
    for (let row = 0; row < 4; row++) {
      const y = 109 + row * 5, w = 22 - row * 3;
      ln(c - w, y, c + w, y, 1);
      for (let x = -w + 2 + (row % 2) * 3; x < w - 1; x += 7) ln(c + x, y - 4, c + x, y - 1, 1, 2);
    }
    paint(() => tube([[c - 27, 103], [c, 101], [c + 27, 103]], 2.8), 0.12, { r: 3, line: 1 });
    for (let x = -24; x < 24; x += 6) ln(c + x, 104, c + x + 3, 100, 1);
    paint(() => el(c + 22, 113, 6, 6.6), 0.05, { r: 5 });
    ln(c + 17, 111, c + 23, 111, 1); ln(c + 17, 115, c + 23, 115, 1);
  }
  function headArt(shut) {
    paint(() => { el(54, 49, 4.6, 6); el(98, 49, 4.6, 6); }, 0.2, { r: 3 });
    paint(() => blob([[57, 36], [76, 30], [95, 36], [96, 52], [89, 62], [76, 68], [63, 62], [56, 52]]), 0.05, { r: 12, vol: 0.55 });
    eye(66, 50, shut ? 1 : 0, 2.8, 4); eye(86, 50, shut ? 1 : 0, 2.8, 4);
    cur([[60, 41], [66, 40], [71, 42]], 1, 2);
    cur([[81, 42], [86, 40], [92, 41]], 1, 2);
    dot(76, 54, 1); dot(77, 55, 1);
    fp(spl([[68, 58], [76, 60], [84, 58], [81, 64], [76, 66], [71, 64]], true), 1);
    fp([[72, 60], [80, 60], [79, 61], [73, 61]], 2);
    blush(58, 55); blush(88, 55);
    cur([[57, 40], [59, 46], [57, 50]], 1); cur([[95, 40], [93, 46], [95, 50]], 1);
  }
  function hat() {
    // 麦わら帽子（編み目）
    paint(() => el(76, 35, 42, 9.5), 0.08, { r: 6, vol: 0.9 });
    for (let x = 38; x < 116; x += 6) { ln(x, 33, x + 3, 37, 1); ln(x + 3, 37, x + 6, 33, 1); }
    paint(() => blob([[53, 34], [55, 21], [63, 13], [76, 11], [89, 13], [97, 21], [99, 34], [76, 38]]), 0.05, { r: 12, vol: 0.9 });
    for (let y = 13; y < 27; y += 4) for (let x = 60 + (y % 8 ? 3 : 0); x < 93; x += 6) { dot(x, y, 1); dot(x + 1, y + 1, 1); }
    paint(() => blob([[54, 27], [76, 30], [98, 27], [99, 34], [76, 38], [53, 34]]), 0.72, { tex: 1, r: 3, line: 1 });
  }

  function scene(t) {
    const dx = Math.round(wave(t, 16) * 2), bob = Math.round(1 + wave(t, 16, 1.4));
    stamp("legs", legs, -10, 0);
    stamp("body", body, -10, bob);
    stamp("side", sideArm, 0, bob);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), -10, bob);
    stamp("hat", hat, -10, bob - 2);
    stamp("basket" + dx, () => basket(dx), 0, bob);
    twinkle(t, 4, 84, 18 + bob, 7);
    twinkle(t, 18, 35, 30 + bob, 5);
    twinkle(t, 30, 98 + dx, 85 + bob, 6);
    // 汗ひとしずく
    const h = t % 48;
    if (h > 20 && h < 36) {
      const y = 46 + (h - 20) * 0.6 + bob;
      fp([[99, y - 6], [103, y], [99, y + 3], [95, y]], 1);
      fe(99, y, 2, 2, 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_farmer_straw_mono;
},
function(){
const char_fisherman_rod_mono = (() => {
  // 釣り好きのおじさん　1bit 12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = new Uint8Array(N), dd = new Float32Array(N), hm = new Float32Array(N);
  const store = new Map();
  const O1 = [-1, 1, -S, S];
  const O2 = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  let g = new Uint8Array(N), bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  // ---- 形（面の型抜き） ----
  function mp(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mk[y * S + x] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function pol(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= Math.floor(xs[k + 1] + 0.3); x++) mp(x, y);
      }
    }
  }
  function el(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) mp(x, y);
      }
    }
  }
  function cp(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) mp(x, y);
      }
    }
  }
  function spl(p, closed, n = 7) {
    const o = [], L = p.length;
    const at = i => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        o.push([f(0), f(1)]);
      }
    }
    if (!closed) o.push(p[L - 1]);
    return o;
  }
  const blob = p => pol(spl(p, true));
  function tube(p, r0, r1 = r0) {
    const q = spl(p, false, 6), n = q.length - 1;
    for (let i = 1; i <= n; i++) {
      cp(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n);
    }
  }

  // ---- 面を塗る：左上からの光で丸みを出し、網点・線で 1bit の濃淡にする ----
  // tex 0:網点 1:斜線／ 2:縦線 3:横線 4:斜線＼
  function paint(fn, tone = 0, o = {}) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    fn();
    if (bx1 < 0) return;
    const r = o.r || 7, vol = o.vol === undefined ? 0.7 : o.vol, line = o.line === undefined ? 2 : o.line;
    const tex = o.tex || 0, grad = o.g || 0, rim = o.rim || 0;
    for (let y = by0 - 3; y <= by1 + 3; y++) {
      dd.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
      hm.fill(0, y * S + bx0 - 3, y * S + bx1 + 4);
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) dd[i] = Math.min(dd[i - 1] + 1, dd[i - S] + 1, dd[i - S - 1] + 1.4, dd[i - S + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * S + x;
        if (!mk[i]) continue;
        dd[i] = Math.min(dd[i], dd[i + 1] + 1, dd[i + S] + 1, dd[i + S + 1] + 1.4, dd[i + S - 1] + 1.4);
        const m = Math.min(dd[i], r);
        hm[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!mk[i] || (o.clip && !g[i])) continue;
        const gx = (hm[i + 2] - hm[i - 2]) / 4, gy = (hm[i + 2 * S] - hm[i - 2 * S]) / 4;
        const l = (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1);
        let D = tone + vol * (0.6 - l) + grad * ((y - by0) / (by1 - by0 + 1) - 0.5);
        if (rim && dd[i] > 1 && dd[i] <= rim + 1 && gx + gy > 0.25) D = 0;
        const lv = D < 0.09 ? 0 : D < 0.2 ? 2 : D < 0.37 ? 4 : D < 0.63 ? 8 : D < 0.86 ? 12 : 16;
        let ink;
        if (!tex) ink = BM[(y & 3) * 4 + (x & 3)] < lv;
        else {
          const k = (tex === 1 ? x + y : tex === 2 ? x : tex === 3 ? y : x - y + 160) & 3;
          ink = lv === 16 || (lv === 12 && k < 3) || (lv === 8 && k < 2) || (lv === 4 && k === 0) ||
            (lv === 2 && k === 0 && ((x - y + 160) & 7) < 4);
        }
        g[i] = ink ? 1 : 2;
      }
    }
    if (line && !o.clip) {
      const off = line >= 2 ? O2 : O1;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!mk[i] || (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S])) continue;
          for (let k = 0; k < off.length; k++) if (!mk[i + off[k]]) g[i + off[k]] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) mk.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // ---- 線と点（c 1:黒 2:白） ----
  function dot(x, y, c = 1, w = 1) {
    x = Math.round(x); y = Math.round(y);
    const a = w >= 3 ? -1 : 0, b = w >= 2 ? 1 : 0;
    for (let j = a; j <= b; j++) {
      for (let i = a; i <= b; i++) {
        if (w >= 3 && i && j && w < 4) continue;
        const X = x + i, Y = y + j;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
      }
    }
  }
  function ln(x0, y0, x1, y1, c = 1, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }
  function cur(p, c = 1, w = 1) {
    const q = spl(p, false, 8);
    for (let i = 1; i < q.length; i++) ln(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fe(cx, cy, rx, ry, c = 1) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function fp(p, c = 1) {
    bx0 = by0 = 1e9; bx1 = by1 = -1;
    pol(p);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (mk[i]) { g[i] = c; mk[i] = 0; }
      }
    }
  }

  // ---- 顔と演出 ----
  function eye(x, y, shut, rx = 3, ry = 4.4) {
    if (shut === 2) { cur([[x - rx - 1, y + 2], [x, y - 2], [x + rx + 1, y + 2]], 1, 2); return; }
    if (shut) { cur([[x - rx - 1, y], [x, y + 2], [x + rx + 1, y]], 1, 2); return; }
    fe(x, y, rx, ry, 1);
    fe(x - 1, y - ry * 0.4, 1, 1.2, 2);
    dot(x + rx * 0.5, y + ry * 0.5, 2);
  }
  function blush(x, y) {
    for (let k = 0; k < 3; k++) ln(x + k * 3, y + 2, x + k * 3 + 2, y - 1, 1);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) < r * 0.4 ? 2 : 1;
      for (let j = -w; j <= w; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) fe(x, y, 1.2, 1.2, 2);
  }
  function twinkle(t, at, x, y, R = 7) {
    const k = (t - at + 48) % 48;
    if (k < 12) spark(x, y, R * [0.4, 0.6, 0.8, 1, 1, 1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3][k]);
  }
  const wave = (t, period, ph = 0) => Math.sin(t / period * TAU + ph);
  const isBlink = t => t >= 40 && t < 43;

  // ---- 一度描いた部品を覚えて、位置をずらして重ねる ----
  function stamp(key, fn, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const I = [], C = [];
      for (let i = 0; i < N; i++) if (g[i]) { I.push(i); C.push(g[i]); }
      s = { i: Int32Array.from(I), c: Uint8Array.from(C) };
      store.set(key, s);
      g = prev;
    }
    const mx = Math.round(dx), my = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) {
      const x = (s.i[k] % S) + mx, y = ((s.i[k] / S) | 0) + my;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = s.c[k];
    }
  }

  // ---- 釣り好きのおじさん ----
  function legs() {
    for (const s of [-1, 1]) {
      const x = 56 + s * 13;
      paint(() => tube([[x, 108], [x + s * 4, 122], [x + s * 5, 133]], 8.6, 7), 0.6, { tex: 4, r: 6, rim: 2 });
      paint(() => blob([[x - 3 + s * 5, 130], [x + 7 + s * 5, 130], [x + 8 + s * 8, 139], [x + 9 + s * 7, 145], [x - 9 + s * 6, 145], [x - 8 + s * 5, 138]]), 0.82, { r: 5, rim: 2 });
      ln(x - 6 + s * 5, 133, x + 6 + s * 5, 133, 2);
    }
  }
  function body() {
    // シャツ（格子）とベージュのベスト
    paint(() => blob([[39, 68], [56, 63], [73, 68], [79, 88], [76, 112], [56, 115], [36, 112], [33, 88]]), 0.45, { tex: 2, r: 10, vol: 0.9 });
    paint(() => { pol([[41, 67], [51, 65], [54, 90], [53, 112], [37, 111], [34, 90]]); pol([[71, 67], [61, 65], [58, 90], [59, 112], [75, 111], [78, 90]]); }, 0.14, { r: 6, vol: 1 });
    for (const [x, y, w] of [[39, 92, 11], [62, 92, 11], [39, 77, 9], [63, 77, 9]]) {
      paint(() => pol([[x, y], [x + w, y], [x + w, y + 9], [x, y + 9]]), 0.2, { r: 3, line: 1 });
      ln(x, y + 3, x + w, y + 3, 1); dot(x + (w >> 1), y + 2, 1, 2);
    }
    paint(() => pol([[35, 107], [77, 107], [77, 113], [35, 113]]), 0.8, { r: 3, line: 1, rim: 1 });
    paint(() => pol([[51, 106], [61, 106], [61, 114], [51, 114]]), 0, { r: 2, line: 1 });
    // ルアー
    fe(45, 72, 1.6, 2.4, 1); fe(68, 73, 2.4, 1.6, 1); dot(45, 71, 2);
  }
  function headArt(shut) {
    paint(() => { el(34, 47, 4.6, 6); el(78, 47, 4.6, 6); }, 0.2, { r: 3 });
    paint(() => blob([[37, 32], [56, 26], [75, 32], [77, 48], [70, 60], [56, 66], [42, 60], [35, 48]]), 0.06, { r: 12, vol: 0.55 });
    if (shut) { eye(47, 46, 1, 3, 4); eye(66, 46, 1, 3, 4); }
    else { eye(47, 46, 2, 3, 4); eye(66, 46, 2, 3, 4); }
    paint(() => el(57, 51, 5, 4), 0.12, { r: 4, vol: 1 });
    blush(39, 52); blush(68, 52);
    fp(spl([[47, 56], [57, 58], [68, 56], [63, 62], [57, 63], [51, 62]], true), 1);
    fp([[51, 57], [64, 57], [62, 59], [53, 59]], 2);
    // 無精ひげ
    for (let y = 58; y < 65; y += 2) for (let x = 42 + (y % 4); x < 74; x += 4) if (Math.abs(x - 57) > 11) dot(x, y, 1);
    cur([[36, 38], [39, 44], [37, 50]], 1, 2); cur([[76, 38], [73, 44], [75, 50]], 1, 2);
  }
  function hat() {
    paint(() => blob([[35, 33], [38, 18], [47, 12], [57, 10], [68, 13], [76, 20], [78, 33], [56, 35]]), 0.2, { r: 12, vol: 1 });
    paint(() => blob([[25, 39], [36, 30], [56, 29], [77, 30], [88, 39], [77, 38], [56, 36], [36, 38]]), 0.26, { r: 5, vol: 1 });
    cur([[37, 26], [56, 23], [76, 27]], 1, 2);
    cur([[30, 37], [56, 33], [83, 37]], 1);
    for (const x of [45, 56, 67]) { dot(x, 17, 1, 2); }
    paint(() => el(70, 23, 3.6, 3.6), 0.6, { r: 3, line: 1 });
    ln(70, 19, 74, 14, 1); ln(74, 14, 73, 19, 1);
  }
  // 竿先は bend の分だけ下へしなる
  function rod(bend) {
    const tip = [132 + bend * 0.4, 22 + bend * 1.7];
    paint(() => tube([[57, 103], [85, 76], [111 + bend * 0.2, 42 + bend * 0.6], tip], 3, 0.9), 0.3, { r: 2, vol: 1.2, line: 1 });
    ln(63, 97, 72, 89, 1); ln(64, 100, 74, 90, 1, 2);
    for (const [x, y] of [[96, 62], [112, 42]]) { fe(x, y + bend * (x > 100 ? 0.6 : 0.3), 2.2, 2.2, 1); dot(x, y + bend * (x > 100 ? 0.6 : 0.3), 2); }
    paint(() => el(73, 92, 5.4, 5.4), 0.1, { r: 4, line: 1 });
    fe(73, 92, 1.8, 1.8, 1); ln(73, 92, 80, 96, 1, 2);
  }
  function arms(k) {
    paint(() => tube([[40, 72], [38, 94], [57, 99]], 7.4, 5.4), 0.45, { tex: 2, r: 6, rim: 2 });
    paint(() => tube([[72, 72], [88, 90], [80, 87 - k]], 7.4, 5.4), 0.45, { tex: 2, r: 6, rim: 2 });
    paint(() => el(62, 99, 6.4, 6), 0.05, { r: 5 });
    paint(() => el(78, 87 - k, 6.4, 6), 0.05, { r: 5 });
    ln(59, 97, 65, 103, 1); ln(62, 95, 68, 100, 1);
    ln(75, 85 - k, 81, 91 - k, 1); ln(78, 83 - k, 83, 88 - k, 1);
  }

  function scene(t) {
    // ぐいっ（2回しなる）
    const pull = Math.max(0, wave(t, 24, -0.7));
    const bend = Math.round(pull * pull * 9 + 1 + wave(t, 8) * pull);
    const bob = t % 24 < 12 ? 0 : 1, k = bend > 5 ? 2 : 0;
    stamp("legs", legs);
    stamp("body", body, 0, bob);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), 0, bob);
    stamp("hat", hat, 0, bob);
    stamp("rod" + bend, () => rod(bend));
    stamp("arms" + k, () => arms(k), 0, bob);
    // 糸とうき
    const tx = 132 + bend * 0.4, ty = 22 + bend * 1.7;
    const fy = 116 + Math.round(wave(t, 12) * 2 + pull * 5);
    cur([[tx, ty], [tx + 5 - pull * 4, (ty + fy) / 2], [130, fy - 9]], 1);
    paint(() => el(130, fy, 7, 8), 0.05, { r: 6, vol: 1 });
    paint(() => pol([[122, fy], [138, fy], [136, fy - 6], [130, fy - 9], [124, fy - 6]]), 0.62, { tex: 1, r: 4, line: 1 });
    ln(130, fy - 13, 130, fy - 9, 1, 2);
    // 水面の輪
    const w = 8 + (t % 12) * 0.6;
    cur([[130 - w - 3, 135], [130 - w * 0.4, 138], [130 + w * 0.4, 138], [130 + w + 3, 135]], 1, 2);
    cur([[130 - w, 141], [130, 144], [130 + w, 141]], 1);
    if (pull > 0.5) {
      for (const [dx, dy] of [[-12, -7], [13, -9], [-9, -15], [10, -17]]) {
        const x = 130 + dx, y = fy + dy + 8;
        fe(x, Math.min(y, 134), 2, 2.4, 1); dot(x, Math.min(y, 134) - 1, 2);
      }
      ln(tx - 12, ty - 8, tx - 7, ty - 4, 1, 2); ln(tx - 2, ty - 13, tx - 1, ty - 7, 1, 2);
    }
    twinkle(t, 34, 70, 15 + bob, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_fisherman_rod_mono;
}
]);
