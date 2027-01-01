window.pixelBatch("9751-mono",[
function(){
const char_delivery_cyclist_mono = (() => {
  // 宅配スタッフ　1bit 12fps・48コマ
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

  // ---- 宅配スタッフ ----
  function leg(s, up) {
    const x = 76 + s * 14;
    paint(() => tube([[x, 108], [x + s * (2 + up * 0.4), 122 - up * 0.5], [x + s * 2, 134 - up]], 9, 7), 0.55, { r: 6, rim: 2 });
    paint(() => blob([[x - 7 + s * 2, 131 - up], [x + 7 + s * 2, 131 - up], [x + 9 + s * 6, 139 - up], [x + 7 + s * 6, 144 - up], [x - 7 + s * 2, 144 - up], [x - 9 + s * 2, 138 - up]]), 0.14, { r: 5, vol: 1.1 });
    ln(x - 7 + s * 3, 141 - up, x + 7 + s * 5, 141 - up, 1, 2);
    ln(x - 2 + s * 4, 134 - up, x + 3 + s * 4, 136 - up, 1);
  }
  function torso() {
    paint(() => blob([[50, 62], [76, 56], [102, 62], [108, 88], [101, 114], [76, 116], [51, 114], [44, 88]]), 0.5, { r: 11, vol: 0.9, rim: 2 });
    paint(() => pol([[66, 57], [86, 57], [76, 70]]), 0, { r: 3, line: 1 });
    paint(() => { pol([[66, 56], [76, 68], [68, 72], [60, 61]]); pol([[86, 56], [76, 68], [84, 72], [92, 61]]); }, 0.3, { r: 2, line: 1 });
  }
  function headArt(shut) {
    paint(() => { el(54, 39, 4.6, 6.4); el(98, 39, 4.6, 6.4); }, 0.14, { r: 3 });
    paint(() => blob([[57, 24], [76, 18], [95, 24], [97, 41], [90, 53], [76, 60], [62, 53], [55, 41]]), 0, { r: 12, vol: 0.48 });
    eye(66, 38, shut, 3, 4.4); eye(86, 38, shut, 3, 4.4);
    dot(76, 43, 1); dot(77, 44, 1);
    fp(spl([[68, 47], [76, 49], [84, 47], [81, 53], [76, 54], [71, 53]], true), 1);
    fp([[72, 48], [80, 48], [79, 50], [73, 50]], 2);
    blush(58, 45); blush(88, 45);
    // もみあげと帽子
    paint(() => { pol([[55, 25], [62, 26], [60, 38], [55, 35]]); pol([[97, 25], [90, 26], [92, 38], [97, 35]]); }, 0.85, { r: 3, rim: 1, line: 1 });
    paint(() => blob([[54, 26], [56, 15], [66, 9], [78, 8], [90, 11], [97, 19], [98, 27], [76, 24]]), 0.55, { r: 9, vol: 1, rim: 2 });
    paint(() => blob([[52, 27], [64, 23], [76, 22], [92, 24], [101, 30], [90, 32], [76, 29], [62, 30]]), 0.66, { r: 4, vol: 1, rim: 1 });
    paint(() => el(76, 16, 6, 5), 0, { r: 3, line: 1 });
    fp([[73, 14], [79, 14], [79, 18], [73, 18]], 1); ln(73, 15, 79, 15, 2);
  }
  function box(dy) {
    // 上面は白、正面は均一な段ボール色で角をはっきり出す
    paint(() => pol([[47, 63 + dy], [105, 63 + dy], [113, 74 + dy], [39, 74 + dy]]), 0.03, { r: 2, vol: 0.2 });
    paint(() => pol([[39, 74 + dy], [113, 74 + dy], [113, 114 + dy], [39, 114 + dy]]), 0.24, { r: 2, vol: 0.3, g: 0.18 });
    paint(() => pol([[71, 63 + dy], [81, 63 + dy], [82, 74 + dy], [70, 74 + dy]]), 0.5, { r: 2, vol: 0, line: 1 });
    paint(() => pol([[70, 74 + dy], [82, 74 + dy], [82, 114 + dy], [70, 114 + dy]]), 0.5, { r: 2, vol: 0, line: 1 });
    ln(41, 76 + dy, 68, 76 + dy, 2); ln(84, 76 + dy, 111, 76 + dy, 2);
    ln(42, 111 + dy, 68, 111 + dy, 1); ln(84, 111 + dy, 110, 111 + dy, 1);
    paint(() => pol([[47, 81 + dy], [66, 81 + dy], [66, 95 + dy], [47, 95 + dy]]), 0, { r: 2, vol: 0, line: 1 });
    ln(50, 84 + dy, 62, 84 + dy, 1); ln(50, 87 + dy, 58, 87 + dy, 1);
    for (let x = 50; x < 64; x += 2) ln(x, 90 + dy, x, 92 + dy, 1);
    // 天地無用の矢印
    for (const x of [90, 102]) {
      fp([[x, 81 + dy], [x + 5, 88 + dy], [x - 5, 88 + dy]], 1);
      ln(x - 1, 87 + dy, x - 1, 95 + dy, 1, 2);
    }
    ln(85, 98 + dy, 108, 98 + dy, 1, 2);
  }
  function arms(dy) {
    // 腕は箱の後ろを通る
    for (const s of [-1, 1]) {
      const X = v => 76 + s * v;
      paint(() => tube([[X(27), 68], [X(48), 92 + dy * 0.5], [X(40), 108 + dy]], 7.6, 6.4), 0.55, { r: 6, rim: 2 });
    }
  }
  function hands(dy) {
    // 両手で箱の下角をしっかり抱える
    for (const s of [-1, 1]) {
      const X = v => 76 + s * v;
      paint(() => tube([[X(45), 101 + dy], [X(39), 110 + dy]], 3.2), 0.05, { r: 3, line: 1 });
      paint(() => blob([[X(42), 104 + dy], [X(34), 106 + dy], [X(25), 111 + dy], [X(27), 119 + dy], [X(36), 119 + dy], [X(43), 112 + dy]]), 0.05, { r: 5 });
      ln(X(28), 113 + dy, X(36), 110 + dy, 1); ln(X(30), 117 + dy, X(38), 114 + dy, 1);
    }
  }

  function scene(t) {
    const up1 = Math.round(Math.max(0, wave(t, 16)) * 6), up2 = Math.round(Math.max(0, -wave(t, 16)) * 6);
    const bob = Math.round(Math.abs(wave(t, 16)) * -3) + 2;
    const dy = Math.round(wave(t, 8, 1) * 1.2);
    stamp("legL" + up1, () => leg(-1, up1));
    stamp("legR" + up2, () => leg(1, up2));
    stamp("torso", torso, 0, bob);
    stamp("arms" + dy, () => arms(dy), 0, bob);
    stamp("box" + dy, () => box(dy), 0, bob);
    stamp("hands" + dy, () => hands(dy), 0, bob);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), 0, bob + 1);
    // 軽快な足どりの線
    const k = t % 8;
    if (k < 5) {
      const s = t % 16 < 8 ? 1 : -1, x = 76 + s * (33 + k);
      ln(x, 138 - k, x + s * 6, 135 - k * 1.5, 1, 2);
      ln(x + s * 1, 144, x + s * 8, 144, 1, 2);
    }
    twinkle(t, 10, 112, 68 + bob, 7);
    twinkle(t, 34, 94, 18 + bob, 6);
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
return char_delivery_cyclist_mono;
},
function(){
const char_singer_idol_mono = (() => {
  // ステージの歌手　1bit 12fps・48コマ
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

  // ---- ステージの歌手 ----
  function tails(p) {
    const a = Math.sin(p * TAU / 12) * 3, b = Math.sin(p * TAU / 12 - 1.5) * 3;
    for (const s of [-1, 1]) {
      const X = v => 74 + s * v;
      paint(() => blob([[X(20), 30], [X(34), 34], [X(42) + a, 50], [X(40) + b, 68], [X(47) + b, 84], [X(36) + a * 0.5, 82], [X(29) + a, 90], [X(27), 70], [X(30), 52], [X(21), 42]]), 0.4, { r: 9, vol: 1.2 });
      cur([[X(28), 38], [X(36) + a, 52], [X(33) + b, 68], [X(38) + b, 80]], 1);
      cur([[X(26), 42], [X(31) + a, 54], [X(29) + b, 70]], 1);
      cur([[X(31), 40], [X(38) + a, 52]], 2);
    }
  }
  function legs() {
    for (const s of [-1, 1]) {
      const x = 74 + s * 10;
      paint(() => tube([[x, 108], [x + s * 3, 126], [x + s * 5, 138]], 6, 4.6), 0.03, { r: 5, vol: 0.9 });
      paint(() => blob([[x - 5 + s * 3, 124], [x + 5 + s * 3, 124], [x + 5 + s * 5, 138], [x + 8 + s * 8, 143], [x + 4 + s * 7, 146], [x - 7 + s * 5, 145], [x - 5 + s * 5, 137]]), 0.7, { r: 4, vol: 1.2, rim: 2 });
      paint(() => pol([[x - 6 + s * 3, 122], [x + 6 + s * 3, 122], [x + 6 + s * 3, 126], [x - 6 + s * 3, 126]]), 0, { r: 2, line: 1 });
    }
  }
  function dress(p) {
    const a = Math.sin(p * TAU / 12) * 2.4;
    paint(() => blob([[61, 66], [74, 63], [87, 66], [85, 82], [81, 90], [67, 90], [63, 82]]), 0.55, { r: 8, vol: 1.1, rim: 2 });
    paint(() => blob([[65, 87], [83, 87], [96, 100], [107 + a, 115], [96 + a, 112], [87 + a, 119], [74 + a, 113], [61 + a, 119], [52 + a, 112], [41 + a, 115], [52, 100]]), 0.12, { r: 9, vol: 1 });
    for (const [x0, x1] of [[68, 55], [72, 68], [77, 80], [81, 94]]) cur([[x0, 92], [x1 + a, 112]], 1);
    cur([[46 + a, 110], [61 + a, 113], [74 + a, 108], [87 + a, 113], [102 + a, 110]], 1, 2);
    paint(() => pol([[63, 85], [85, 85], [84, 92], [64, 92]]), 0.85, { r: 2, line: 1, rim: 1 });
    // 胸の星
    paint(() => pol([[74, 66], [77, 73], [85, 73], [79, 78], [82, 86], [74, 81], [66, 86], [69, 78], [63, 73], [71, 73]]), 0.02, { r: 3, line: 1, vol: 0.5 });
    paint(() => { el(58, 69, 8, 6.4); el(90, 69, 8, 6.4); }, 0.02, { r: 6, vol: 1 });
    ln(52, 70, 64, 70, 1); ln(84, 70, 96, 70, 1);
  }
  function freeArm(k) {
    paint(() => tube([[56, 72], [40, 78], [31, 62 - k]], 5.6, 4.4), 0.03, { r: 4, vol: 0.9 });
    paint(() => tube([[29, 67 - k], [36, 65 - k]], 2.6), 0.6, { r: 2, line: 1 });
    paint(() => { el(29, 56 - k, 5.6, 6); cp(27, 54 - k, 22, 45 - k, 2.2); cp(31, 53 - k, 31, 43 - k, 2.2); cp(33, 58 - k, 39, 53 - k, 2.2); }, 0.03, { r: 4 });
    ln(26, 57 - k, 31, 59 - k, 1);
  }
  function micArm(k) {
    paint(() => tube([[92, 72], [110, 92], [101, 85 - k]], 5.6, 4.4), 0.03, { r: 4, vol: 0.9 });
    // 銀色のマイク
    paint(() => tube([[103, 90 - k], [93, 73 - k]], 3, 3.6), 0.65, { r: 3, vol: 1.4, rim: 1, line: 1 });
    paint(() => el(90, 68 - k, 8, 8), 0.14, { r: 7, vol: 1.3 });
    for (let i = -6; i <= 6; i += 3) ln(83 + (Math.abs(i) > 4 ? 2 : 0), 68 + i - k, 97 - (Math.abs(i) > 4 ? 2 : 0), 68 + i - k, 1);
    ln(90, 61 - k, 90, 75 - k, 1);
    fe(87, 64 - k, 1.8, 1.8, 2);
    paint(() => el(100, 83 - k, 5.8, 5.6), 0.05, { r: 5 });
    ln(97, 80 - k, 104, 79 - k, 1); ln(97, 85 - k, 104, 84 - k, 1);
  }
  function headArt(mode) {
    paint(() => blob([[54, 32], [74, 24], [94, 32], [95, 46], [88, 58], [74, 64], [60, 58], [53, 46]]), 0, { r: 12, vol: 0.4 });
    if (mode === 2) { eye(64, 43, 2, 3, 4); eye(84, 43, 2, 3, 4); }
    else { eye(64, 43, mode, 3.2, 4.6); eye(84, 43, mode, 3.2, 4.6); }
    blush(55, 50); blush(87, 50);
    paint(() => blob([[50, 44], [50, 26], [60, 16], [74, 13], [88, 16], [98, 26], [98, 44], [93, 40], [91, 30], [83, 34], [78, 29], [70, 36], [62, 34], [57, 38], [55, 46]]), 0.42, { r: 9, vol: 1.3 });
    cur([[77, 16], [70, 24], [60, 30]], 1); cur([[79, 17], [84, 24], [90, 28]], 1);
    cur([[56, 26], [63, 19], [72, 17]], 2, 2);
    // 髪かざり（星）
    for (const s of [-1, 1]) {
      const x = 74 + s * 24;
      paint(() => pol([[x, 20], [x + 3, 27], [x + 10, 28], [x + 4, 32], [x + 7, 39], [x, 35], [x - 7, 39], [x - 4, 32], [x - 10, 28], [x - 3, 27]]), 0.05, { r: 3, line: 2, vol: 0.6 });
      fe(x, 30, 1.4, 1.4, 1);
    }
  }
  function mouth(open, dy) {
    fe(74, 54 + dy, 4.6, 1.5 + open, 1);
    if (open > 1) { fe(74, 54.6 + open * 0.6 + dy, 2.4, 1, 2); ln(71, 53 - open * 0.6 + dy, 77, 53 - open * 0.6 + dy, 2); }
  }
  function note(x, y, two) {
    const draw = c => {
      const w = c === 1 ? 1.4 : 0;
      fe(x, y, 3.2 + w, 2.4 + w, c);
      ln(x + 3, y, x + 3, y - 11, c, c === 1 ? 3 : 1);
      if (two) {
        fe(x + 10, y - 2, 3.2 + w, 2.4 + w, c);
        ln(x + 13, y - 2, x + 13, y - 13, c, c === 1 ? 3 : 1);
        ln(x + 3, y - 11, x + 13, y - 13, c, 3);
      } else ln(x + 3, y - 11, x + 8, y - 6, c, c === 1 ? 3 : 1);
    };
    draw(1);
  }

  function scene(t) {
    const p = Math.floor(t / 4) % 12, bob = Math.round(Math.abs(wave(t, 24)) * -3) + 2;
    const k = Math.round(wave(t, 24) * 3), mk2 = Math.round(Math.max(0, wave(t, 24, 1.2)) * 2);
    stamp("tails" + p, () => tails(p), 0, bob);
    stamp("legs", legs);
    stamp("dress" + p, () => dress(p), 0, bob);
    const mode = t >= 30 && t < 38 ? 2 : isBlink(t) ? 1 : 0;
    stamp("head" + mode, () => headArt(mode), 0, bob);
    mouth(t % 12 < 8 ? 3 : 1.5, bob);
    stamp("free" + k, () => freeArm(k), 0, bob);
    stamp("mic" + mk2, () => micArm(mk2), 0, bob);
    for (const [at, x, y, two] of [[0, 118, 60, false], [16, 22, 100, true], [32, 118, 104, true]]) {
      const h = (t - at + 48) % 48;
      if (h < 30) note(x + Math.round(Math.sin(h / 5) * 3), y - Math.round(h * 0.8), two);
    }
    twinkle(t, 6, 45, 18, 7);
    twinkle(t, 18, 112, 22, 8);
    twinkle(t, 28, 36, 118, 6);
    twinkle(t, 40, 114, 126, 6);
    twinkle(t, 12, 74, 75 + bob, 4);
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
return char_singer_idol_mono;
},
function(){
const mon_yellow_slime_mono = (() => {
  // 雷スライム　1bit 12fps・48コマ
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

  // ---- 雷スライム ----
  // p: 0..11 の弾み段階。sq>0 で横に潰れ、sq<0 で縦に伸びる
  function shapeAt(p) {
    const sq = Math.cos(p * TAU / 12);
    const rx = 52 + sq * 6, h = 90 - sq * 9;
    const jump = Math.round(Math.max(0, -sq) * 8);
    return { rx, h, base: 138 - jump, jump };
  }
  function body(p) {
    const { rx, h, base } = shapeAt(p);
    const X = v => 78 + v * rx, Y = v => base - v * h;
    paint(() => blob([
      [X(0), Y(1.08)], [X(0.14), Y(0.96)], [X(0.46), Y(0.86)], [X(0.74), Y(0.66)], [X(0.93), Y(0.42)],
      [X(1.02), Y(0.18)], [X(0.9), Y(0.02)], [X(0.45), Y(-0.02)], [X(0), Y(0)], [X(-0.45), Y(-0.02)],
      [X(-0.9), Y(0.02)], [X(-1.02), Y(0.18)], [X(-0.93), Y(0.42)], [X(-0.74), Y(0.66)], [X(-0.46), Y(0.86)], [X(-0.12), Y(0.95)]
    ]), 0.1, { r: 30, vol: 1.05, g: 0.3 });
    // ぷるぷるの照り
    fp(spl([[X(-0.72), Y(0.5)], [X(-0.6), Y(0.68)], [X(-0.34), Y(0.82)], [X(-0.3), Y(0.76)], [X(-0.52), Y(0.62)], [X(-0.66), Y(0.45)]], true), 2);
    fe(X(-0.77), Y(0.36), 2.4, 3, 2);
    cur([[X(-0.8), Y(0.12)], [X(-0.3), Y(0.07)], [X(0.3), Y(0.07)], [X(0.8), Y(0.13)]], 2);
    // 稲妻もよう
    const bolt = (x, y, s) => paint(() => pol([[x + 2 * s, y - 10 * s], [x - 6 * s, y + 1 * s], [x - 1 * s, y + 1 * s], [x - 4 * s, y + 11 * s], [x + 7 * s, y - 3 * s], [x + 1 * s, y - 3 * s], [x + 6 * s, y - 10 * s]]), 0.95, { r: 3, line: 1, vol: 0.3, rim: 1 });
    bolt(X(0.66), Y(0.43), 1.1);
    bolt(X(0.12), Y(0.8), 0.8);
    bolt(X(-0.7), Y(0.22), 0.65);
  }
  function face(p, shut) {
    const { rx, h, base } = shapeAt(p);
    const y = base - h * 0.42;
    for (const s of [-1, 1]) {
      const x = 78 + s * rx * 0.34;
      eye(x, y, shut ? 2 : 0, 5, 7.6);
      blush(x + s * 11 - 4, y + 11);
    }
    fp(spl([[70, y + 10], [78, y + 12], [86, y + 10], [83, y + 18], [78, y + 20], [73, y + 18]], true), 1);
    fe(78, y + 17, 3.6, 1.6, 2);
    fp([[72, y + 11], [75, y + 11], [73.5, y + 15]], 2);
  }
  function zap(x, y, dx, dy) {
    const p = [[x, y], [x + dx * 0.5 - dy * 0.25, y + dy * 0.5 + dx * 0.25], [x + dx * 0.45 + dy * 0.2, y + dy * 0.45 - dx * 0.2], [x + dx, y + dy]];
    for (let i = 0; i < 3; i++) ln(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 1, 4);
    for (let i = 0; i < 3; i++) ln(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 2);
  }

  function scene(t) {
    const p = Math.floor(t / 2) % 12, s = shapeAt(p);
    // 地面の影（跳ぶと小さくなる）
    paint(() => el(78, 141, 46 - s.jump * 2, 4), 0.55, { line: 0, vol: 0 });
    stamp("body" + p, () => body(p));
    const shut = isBlink(t) || s.jump > 6;
    stamp("face" + p + +shut, () => face(p, shut));
    // 青い火花
    const k = t % 16;
    if (k < 8) {
      const g2 = Math.floor(t / 16) % 3, o = k % 4 < 2 ? 0 : 2;
      if (g2 === 0) { zap(30 - o, 66, -14, -14); zap(124 + o, 74, 15, -9); zap(105, 45 - o, 9, -15); }
      else if (g2 === 1) { zap(127 + o, 98, 15, 4); zap(29 - o, 92, -15, -3); zap(48, 50 - o, -9, -16); }
      else { zap(118 + o, 58, 13, -14); zap(36 - o, 56, -13, -13); zap(21 - o, 112, -10, -12); }
    }
    twinkle(t, 9, 134, 44, 7);
    twinkle(t, 26, 24, 40, 8);
    twinkle(t, 40, 136, 118, 5);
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
return mon_yellow_slime_mono;
},
function(){
const mon_goblin_warrior_mono = (() => {
  // ゴブリン剣士　1bit 12fps・48コマ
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

  // ---- ゴブリン剣士 ----
  function leg(s, up) {
    const x = 78 + s * 14;
    paint(() => tube([[x - s * 3, 102], [x + s * 7, 118 - up * 0.5], [x + s * 4, 134 - up]], 7, 5), 0.34, { r: 5, vol: 1 });
    paint(() => blob([[x - 2 + s * 4, 131 - up], [x + 6 + s * 4, 133 - up], [x + s * 18, 141 - up], [x + s * 17, 145 - up], [x - 6 + s * 4, 145 - up], [x - 7 + s * 4, 137 - up]]), 0.34, { r: 4, vol: 1.1 });
    for (let k = 0; k < 3; k++) dot(x + s * (17 - k * 4), 144 - up, 2, 2);
  }
  function tunic() {
    paint(() => blob([[62, 76], [78, 72], [94, 76], [98, 94], [103, 116], [91, 112], [84, 121], [76, 113], [68, 121], [62, 112], [53, 116], [58, 94]]), 0.58, { tex: 1, r: 9, vol: 0.9, rim: 2 });
    cur([[68, 76], [78, 86], [88, 76]], 1, 2);
    for (let y = 86; y < 98; y += 4) { ln(75, y, 81, y + 3, 2); ln(81, y, 75, y + 3, 2); }
    paint(() => pol([[57, 99], [99, 99], [100, 106], [56, 106]]), 0.82, { r: 3, line: 1, rim: 1 });
    paint(() => pol([[72, 97], [84, 97], [84, 108], [72, 108]]), 0.05, { r: 3, line: 1 });
    fp([[76, 101], [80, 101], [80, 104], [76, 104]], 1);
  }
  function ear(s, f) {
    const X = v => 78 + s * v;
    paint(() => blob([[X(21), 40], [X(34), 33 - f], [X(54), 24 - f * 2], [X(52), 30 - f], [X(47), 44 - f], [X(36), 54], [X(22), 55]]), 0.24, { r: 6, vol: 1.1 });
    paint(() => blob([[X(27), 42], [X(46), 30 - f * 1.6], [X(42), 42 - f], [X(33), 49], [X(27), 49]]), 0.66, { r: 3, line: 1, vol: 0.4 });
  }
  function headArt(shut) {
    paint(() => blob([[54, 37], [63, 24], [78, 20], [93, 24], [102, 37], [103, 54], [93, 68], [78, 74], [63, 68], [53, 54]]), 0.2, { r: 14, vol: 0.85 });
    // 眉の張り出しと目
    paint(() => { tube([[59, 40], [68, 42], [75, 48]], 3.2, 2.2); tube([[97, 40], [88, 42], [81, 48]], 3.2, 2.2); }, 0.55, { r: 3, line: 1, vol: 0.6 });
    for (const s of [-1, 1]) {
      const x = 78 + s * 12;
      if (shut) { ln(x - 6, 51, x + 6, 51, 1, 2); continue; }
      fe(x, 51, 6.4, 5.4, 1); fe(x, 51.4, 5, 4, 2);
      fe(x - s * 1.4, 52, 2.2, 3, 1); dot(x - s * 1.4 - 1, 50, 2);
    }
    paint(() => blob([[74, 54], [78, 49], [82, 54], [83, 58], [78, 61], [73, 58]]), 0.18, { r: 4, vol: 1, line: 1 });
    dot(75, 58, 1, 2); dot(80, 58, 1, 2);
    fp(spl([[64, 63], [70, 64.5], [78, 65], [86, 64.5], [92, 63], [87, 68.5], [78, 70], [69, 68.5]], true), 1);
    for (const [x, d] of [[67, -1], [87, 1]]) fp([[x - 2.5, 68], [x + 2.5, 68], [x + d, 60]], 2);
    fp([[73, 65], [76, 65], [74.5, 68]], 2); fp([[80, 65], [83, 65], [81.5, 68]], 2);
    cur([[57, 56], [60, 60], [60, 64]], 1); cur([[99, 56], [96, 60], [96, 64]], 1);
    // ひと房の髪
    paint(() => pol([[70, 23], [67, 12], [75, 18], [79, 8], [82, 18], [91, 12], [86, 23], [78, 22]]), 0.9, { r: 3, rim: 1, line: 1 });
  }
  function shield() {
    const dy = 0;
    paint(() => tube([[63, 78], [46, 88], [45, 98 + dy]], 6, 5), 0.22, { r: 5, vol: 1 });
    // 木の丸盾
    paint(() => el(40, 98 + dy, 24, 25), 0.32, { r: 10, vol: 1 });
    for (let x = 24; x <= 56; x += 8) {
      const h = Math.sqrt(Math.max(0, 420 - (x - 40) * (x - 40)));
      cur([[x, 98 + dy - h], [x + 1, 98 + dy], [x, 98 + dy + h]], 1);
      ln(x + 3, 92 + dy + (x % 16 ? 5 : -4), x + 4, 102 + dy + (x % 16 ? 5 : -4), 1);
    }
    for (let a = 0; a < 8; a++) {
      const x = 40 + Math.cos(a * TAU / 8 + 0.4) * 20, y = 98 + dy + Math.sin(a * TAU / 8 + 0.4) * 21;
      fe(x, y, 2.4, 2.4, 1); dot(x - 1, y - 1, 2);
    }
    paint(() => el(40, 98 + dy, 8.4, 8.6), 0.12, { r: 8, vol: 1.3 });
    fe(37, 95 + dy, 1.8, 1.8, 2);
    const rim = [];
    for (let i = 0; i <= 16; i++) rim.push([40 + Math.cos(i / 16 * TAU) * 17, 98 + dy + Math.sin(i / 16 * TAU) * 18]);
    cur(rim, 1);
  }
  // swing: 短剣の角度
  function dagger(swing) {
    const a = 0.42 + swing * 0.14, hx = 118, hy = 95 - swing;
    const P = (u, v) => [hx + u * Math.cos(a) - v * Math.sin(a), hy + u * Math.sin(a) + v * Math.cos(a)];
    paint(() => tube([[93, 78], [104, 98], [hx - 2, hy + 3]], 6, 5), 0.22, { r: 5, vol: 1 });
    paint(() => pol([P(-4, -10), P(-7, -26), P(-4, -30), P(-6, -34), P(1, -45), P(6, -30), P(5, -10)]), 0.14, { r: 4, vol: 1.2 });
    ln(...P(0, -12), ...P(0, -38), 1);
    for (const [u, v] of [[-3, -20], [2, -17], [-2, -32], [3, -26], [1, -23], [-4, -15], [2, -36]]) dot(...P(u, v), 1, 2);
    paint(() => cp(...P(-10, -8), ...P(10, -8), 3), 0.7, { r: 3, rim: 1, line: 1 });
    paint(() => cp(...P(0, -6), ...P(0, 9), 3), 0.6, { tex: 1, r: 3, line: 1 });
    paint(() => el(...P(0, 11), 3.4, 3.4), 0.2, { r: 3, line: 1 });
    paint(() => el(hx, hy, 6.6, 6.4), 0.2, { r: 5, vol: 1 });
    ln(hx - 4, hy - 2, hx + 3, hy - 4, 1); ln(hx - 4, hy + 2, hx + 4, hy, 1);
  }

  function scene(t) {
    const up1 = Math.round(Math.max(0, wave(t, 12)) * 4), up2 = Math.round(Math.max(0, -wave(t, 12)) * 4);
    const bob = Math.round(Math.abs(wave(t, 12)) * -2) + 2;
    const swing = Math.round(wave(t, 24) * 4);
    const f = Math.round(wave(t, 24, -1) * 1.5);
    stamp("legL" + up1, () => leg(-1, up1));
    stamp("legR" + up2, () => leg(1, up2));
    stamp("tunic", tunic, 0, bob);
    stamp("ears" + f, () => { ear(-1, f); ear(1, f); }, 0, bob);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), 0, bob);
    stamp("dagger" + swing, () => dagger(swing), 0, bob);
    stamp("shield", shield, 0, bob);
    if (swing >= 3) { cur([[141, 60 + bob], [144, 68 + bob], [143, 78 + bob]], 1, 2); cur([[136, 56 + bob], [140, 60 + bob]], 1); }
    twinkle(t, 14, 134, 62 + bob, 7);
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
return mon_goblin_warrior_mono;
},
function(){
const mon_bat_purple_mono = (() => {
  // 紫コウモリ　1bit 12fps・48コマ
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

  // ---- 紫コウモリ ----
  // f: -1（打ち下ろし）〜 1（振り上げ）
  function wing(s, f) {
    const X = v => 78 + s * v;
    const tip = [X(66 - Math.abs(f) * 6), 66 - f * 34];
    const elbow = [X(42), 52 - f * 20];
    const mem = [[X(20), 70], elbow, tip,
      [X(57 - Math.abs(f) * 4), 76 - f * 20], [X(59 - Math.abs(f) * 4), 93 - f * 22],
      [X(47), 85 - f * 10], [X(41), 103 - f * 14], [X(32), 90 - f * 4], [X(21), 100]];
    paint(() => pol(mem), 0.56, { r: 7, vol: 0.7, line: 2 });
    for (const q of [mem[4], mem[6]]) {
      cur([elbow, [(elbow[0] + q[0]) / 2 + s * 3, (elbow[1] + q[1]) / 2 - 2], [q[0], q[1] - 3]], 1, 2);
      cur([[elbow[0] - s * 3, elbow[1] + 3], [(elbow[0] + q[0]) / 2 - s * 1, (elbow[1] + q[1]) / 2], [q[0] - s * 3, q[1] - 6]], 2);
    }
    // 腕の骨と爪
    paint(() => { tube([[X(20), 68], elbow], 4, 3.2); tube([elbow, tip], 3.2, 1); }, 0.82, { r: 4, rim: 2, line: 1 });
    paint(() => pol([[elbow[0] - 3, elbow[1]], [elbow[0] + s * 2, elbow[1] - 10], [elbow[0] + 3, elbow[1] - 1]]), 0.03, { r: 2, line: 2 });
  }
  function body(shut) {
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      paint(() => pol([[X(7), 54], [X(27), 28], [X(29), 46], [X(27), 68]]), 0.78, { r: 5, rim: 2 });
      paint(() => pol([[X(14), 52], [X(25), 36], [X(25), 54]]), 0.3, { r: 3, line: 1 });
      paint(() => tube([[X(9), 104], [X(11), 116]], 3.4, 2.6), 0.8, { r: 3, rim: 1 });
      for (let k = -1; k <= 1; k++) cur([[X(11), 116], [X(11) + k * 4, 119], [X(11) + k * 5, 123]], 1, 2);
    }
    paint(() => el(78, 77, 31, 31), 0.66, { r: 24, vol: 1.25, rim: 2 });
    // おなかの明るい毛
    paint(() => blob([[64, 92], [70, 89], [74, 93], [78, 89], [82, 93], [86, 89], [92, 92], [88, 102], [78, 106], [68, 102]]), 0.22, { line: 0, r: 8, vol: 0.8 });
    cur([[55, 66], [60, 56], [70, 50]], 2, 2);
    for (const s of [-1, 1]) {
      const x = 78 + s * 13;
      if (shut) { cur([[x - 8, 73], [x, 77], [x + 8, 73]], 2, 2); continue; }
      fe(x, 73, 11.4, 11.4, 1); fe(x, 73, 9.4, 9.4, 2);
      paint(() => el(x, 74, 9, 9), 0.2, { line: 0, clip: true, r: 6, vol: 0.7 });
      fe(x - s * 2, 74, 4.4, 6.4, 1); fe(x - s * 2 - 2, 70.5, 1.8, 1.8, 2); dot(x - s * 2 + 2, 77, 2);
    }
    for (const s of [-1, 1]) cur([[78 + s * 24, 62], [78 + s * 15, 60], [78 + s * 5, 64]], 1, 2);
    // 口と牙
    fp(spl([[68, 87], [73, 89], [78, 89], [83, 89], [88, 87], [84, 94], [78, 96], [72, 94]], true), 1);
    fp([[71, 89], [75, 89], [73, 94]], 2); fp([[81, 89], [85, 89], [83, 94]], 2);
    paint(() => pol([[70, 46], [74, 36], [78, 45], [83, 34], [84, 47], [78, 50]]), 0.75, { r: 3, rim: 1, line: 1 });
  }

  function scene(t) {
    const s = wave(t, 16);
    const q = Math.round(s * 5);
    const y = Math.round(wave(t, 16, -2.1) * 6) + 2;
    stamp("wings" + q, () => { wing(-1, q / 5); wing(1, q / 5); }, 0, y);
    stamp("body" + +isBlink(t), () => body(isBlink(t)), 0, y);
    twinkle(t, 5, 22, 118, 6);
    twinkle(t, 21, 132, 124, 7);
    twinkle(t, 36, 78, 18, 5);
    // 羽ばたきの風
    if (q <= -3) for (const d of [-1, 1]) cur([[78 + d * 30, 118 + y], [78 + d * 42, 122 + y], [78 + d * 52, 119 + y]], 1);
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
return mon_bat_purple_mono;
},
function(){
const mon_ghost_cute_mono = (() => {
  // 白いおばけ　1bit 12fps・48コマ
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

  // ---- 白いおばけ ----
  function body(p) {
    const a = p * TAU / 12;
    const w = (i, k = 4) => Math.sin(a - i * 1.3) * k;
    paint(() => blob([
      [76, 16], [99, 22], [112, 40], [116, 66], [118, 90],
      [124 + w(0, 3), 112], [137 + w(0), 128 + w(1, 3)], [120 + w(1, 3), 128],
      [110 + w(1), 140 + w(2)], [97 + w(2), 126 + w(1, 2)], [85 + w(2), 138 + w(3)],
      [72 + w(3), 124 + w(2, 2)], [58 + w(3), 137 + w(4)], [47 + w(4), 122 + w(3, 2)],
      [32 + w(4), 130 + w(5)], [36 + w(5, 3), 112], [36, 90], [37, 64], [41, 40], [53, 22]
    ]), 0.06, { r: 30, vol: 1, g: 0.14 });
    // 布のひだ
    cur([[47, 80], [45, 98], [41 + w(4, 2), 118]], 1);
    cur([[62, 104], [60 + w(3, 2), 118], [57 + w(3), 128]], 1);
    cur([[90, 106], [89 + w(2, 2), 118], [85 + w(2), 130]], 1);
    cur([[106, 88], [108, 108], [111 + w(1), 132]], 1);
    cur([[47, 44], [53, 30], [66, 23]], 2, 2);
  }
  function face(shut, o) {
    for (const x of [62, 91]) {
      if (shut) { cur([[x - 7, 55], [x, 60], [x + 7, 55]], 1, 2); continue; }
      fe(x, 55, 6, 9, 1); fe(x - 2, 51, 2.2, 3, 2); fe(x + 2.4, 60, 1.2, 1.2, 2);
    }
    blush(45, 68); blush(100, 68);
    if (o) { fe(76.5, 73, 5.4, 6, 1); fe(76.5, 76, 2.6, 1.8, 2); }
    else cur([[69, 70], [76.5, 76], [84, 70]], 1, 2);
  }
  function hand(s, lift, sway) {
    const X = v => 76 + s * v;
    const hx = X(49 + sway), hy = 82 - lift;
    paint(() => tube([[X(36), 86], [X(42), 90 - lift * 0.3], [hx - s * 4, hy + 3]], 7.4, 6), 0.06, { r: 7, vol: 0.9 });
    paint(() => {
      el(hx, hy, 8, 7.6);
      cp(hx + s * 2, hy - 4, hx + s * 6, hy - 10, 2.6);
      cp(hx + s * 5, hy, hx + s * 11, hy - 4, 2.6);
      cp(hx + s * 4, hy + 4, hx + s * 10, hy + 3, 2.6);
    }, 0.05, { r: 6, vol: 0.9 });
  }
  function wisp(x, y, r, f) {
    paint(() => blob([[x - r, y], [x - r * 0.75, y - r], [x + f * 0.5 - 1, y - r * 1.6], [x + f, y - r * 2.9], [x + r * 0.5 + f * 0.4, y - r * 1.4], [x + r, y - r * 0.2], [x + r * 0.6, y + r * 0.8], [x, y + r], [x - r * 0.6, y + r * 0.8]]), 0.3, { r: r, vol: 1.2 });
    fe(x, y + r * 0.1, r * 0.45, r * 0.4, 2);
    ln(x, y - r * 0.2, x + f * 0.4, y - r * 1.2, 2);
  }

  function scene(t) {
    const p = Math.floor(t / 2) % 12;
    const x = Math.round(wave(t, 48) * 3), y = Math.round(wave(t, 24) * 4) - 1;
    const lift = Math.round(8 + wave(t, 12) * 7), sway = Math.round(wave(t, 12, 1.5) * 2);
    stamp("hl", () => hand(-1, -2, 0), x, y + Math.round(wave(t, 24, -1.5) * 2));
    stamp("hr" + lift + "_" + sway, () => hand(1, lift, sway), x, y);
    stamp("body" + p, () => body(p), x, y);
    stamp("face" + +isBlink(t) + +(t >= 12 && t < 24), () => face(isBlink(t), t >= 12 && t < 24), x, y);
    const f = Math.round(wave(t, 16) * 3);
    stamp("w1" + f, () => wisp(23, 38, 7, f), 0, Math.round(wave(t, 24, 2) * 4));
    stamp("w2" + f, () => wisp(132, 34, 5.4, -f), 0, Math.round(wave(t, 24) * 4));
    twinkle(t, 8, 128, 58, 6);
    twinkle(t, 30, 24, 68, 7);
    twinkle(t, 40, 126, 18, 5);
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
return mon_ghost_cute_mono;
},
function(){
const mon_stone_golem_moss_mono = (() => {
  // 岩のゴーレム　1bit 12fps・48コマ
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

  // ---- 岩のゴーレム ----
  // 角ばった岩：面ごとに明暗を変えて切り出しの質感を出す
  function rock(p, tone, facets) {
    paint(() => pol(p), tone, { r: 5, vol: 1.05, rim: 1 });
    for (const [a, q] of facets || []) paint(() => pol(q), a, { line: 0, clip: true, r: 4, vol: 0.4 });
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      ln(a[0], a[1], b[0], b[1], 1, 2);
    }
  }
  function crack(p) {
    for (let i = 1; i < p.length; i++) {
      ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 1);
      ln(p[i - 1][0] + 1, p[i - 1][1] + 1, p[i][0] + 1, p[i][1] + 1, 2);
    }
  }
  // 岩に垂れかかる苔の房
  function moss(x, y, w, h) {
    paint(() => blob([[x - w, y + 1], [x - w * 0.7, y - h * 0.7], [x - w * 0.1, y - h], [x + w * 0.6, y - h * 0.8], [x + w, y], [x + w * 0.8, y + h * 1.5], [x + w * 0.55, y + h * 0.5], [x + w * 0.25, y + h * 1.1], [x, y + h * 0.4], [x - w * 0.35, y + h * 2], [x - w * 0.55, y + h * 0.5], [x - w * 0.85, y + h]]), 0.72, { r: 4, vol: 1, line: 1 });
    for (let v = -h + 2; v < h * 0.5; v += 3) {
      for (let u = -w + 3 + ((v + 30) % 2) * 2; u < w - 2; u += 5) { dot(x + u, y + v, 2); dot(x + u + 1, y + v - 1, 2); dot(x + u + 2, y + v, 2); }
    }
  }
  function legs() {
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      rock([[X(9), 108], [X(30), 106], [X(33), 128], [X(14), 130]], 0.5);
      rock([[X(10), 127], [X(36), 125], [X(46), 137], [X(43), 146], [X(9), 146], [X(6), 136]], 0.36, [[0.62, [[X(30), 126], [X(46), 137], [X(43), 146], [X(32), 146]]]]);
      crack([[X(20), 134], [X(24), 138], [X(22), 144]]);
    }
  }
  function torso() {
    rock([[56, 96], [100, 96], [95, 114], [78, 118], [61, 114]], 0.52);
    rock([[46, 54], [70, 46], [92, 47], [111, 56], [108, 82], [96, 101], [62, 101], [47, 83]], 0.3, [
      [0.1, [[46, 54], [70, 46], [78, 62], [56, 70]]],
      [0.56, [[111, 56], [108, 82], [96, 101], [88, 76]]],
      [0.44, [[47, 83], [66, 80], [62, 101]]]
    ]);
    crack([[78, 62], [73, 70], [80, 77], [75, 88], [78, 96]]);
    crack([[73, 70], [62, 74], [56, 70]]);
    crack([[80, 77], [89, 76], [96, 84]]);
  }
  function arm(s) {
    const X = v => 78 + s * v;
    const t = s < 0 ? 0.28 : 0.4;
    rock([[X(37), 60], [X(58), 64], [X(62), 86], [X(43), 90]], t + 0.14);
    rock([[X(40), 86], [X(64), 82], [X(68), 108], [X(62), 120], [X(41), 118], [X(36), 102]], t, [[t + 0.3, [[X(58), 84], [X(68), 108], [X(62), 120], [X(52), 112]]]]);
    for (const u of [46, 54]) { ln(X(u), 108, X(u), 118, 1, 2); ln(X(u) + 1, 109, X(u) + 1, 117, 2); }
    crack([[X(46), 90], [X(52), 97], [X(49), 103]]);
  }
  function shoulder(s) {
    const X = v => 78 + s * v;
    const t = s < 0 ? 0.24 : 0.36;
    rock([[X(27), 46], [X(40), 36], [X(58), 42], [X(63), 58], [X(52), 70], [X(33), 66]], t, [
      [0.08, [[X(27), 46], [X(40), 36], [X(58), 42], [X(44), 50]]],
      [t + 0.3, [[X(63), 58], [X(52), 70], [X(33), 66], [X(50), 58]]]
    ]);
    moss(X(43), 43, 15, 6);
  }
  function head(glow) {
    rock([[58, 34], [66, 22], [86, 19], [99, 28], [101, 50], [92, 62], [66, 62], [56, 50]], 0.24, [
      [0.04, [[58, 34], [66, 22], [86, 19], [99, 28], [80, 31]]],
      [0.5, [[101, 50], [92, 62], [66, 62], [84, 55]]]
    ]);
    // 影の奥で光る目
    paint(() => pol([[60, 36], [77, 40], [98, 35], [95, 49], [78, 46], [63, 49]]), 1.2, { r: 3, vol: 0, line: 1 });
    for (const x of [69, 88]) {
      fe(x, 43, 4.6, 2.8 + glow * 0.4, 2);
      dot(x, 43, 1, 2);
      if (glow > 0) for (const [u, v] of [[-8, 0], [7, 0], [0, -6], [0, 5]]) { dot(x + u, 43 + v, 2); }
    }
    ln(68, 55, 75, 53, 1, 2); ln(75, 53, 82, 56, 1, 2); ln(82, 56, 90, 53, 1, 2);
    crack([[84, 21], [81, 28], [86, 33]]);
    moss(69, 25, 10, 4);
  }
  function dust(k) {
    for (const s of [-1, 1]) {
      const x = 78 + s * (50 + k * 1.6);
      paint(() => { el(x, 141 - k * 0.6, 6 - k * 0.6, 5 - k * 0.5); el(x + s * 7, 143, 4.6 - k * 0.5, 3.6 - k * 0.4); }, 0.1, { r: 4, vol: 1, line: 1 });
      dot(x + s * 4, 131 - k, 1, 2);
    }
  }

  function scene(t) {
    // ゆっくり持ち上げて、ズシンと落とす
    const k = t % 24;
    const lift = k < 14 ? Math.round(9 * Math.sin(k / 14 * Math.PI / 2)) : k < 18 ? 9 - Math.round((k - 13) * 2.4) : 0;
    const a = Math.max(-1, lift);
    const sink = k >= 18 && k < 21 ? 2 : 0;
    stamp("legs", legs);
    stamp("torso", torso, 0, sink - Math.round(a / 5));
    stamp("armL", () => arm(-1), 0, sink - a);
    stamp("armR", () => arm(1), 0, sink - a);
    stamp("shL", () => shoulder(-1), 0, sink - Math.round(a / 3));
    stamp("shR", () => shoulder(1), 0, sink - Math.round(a / 3));
    const glow = k >= 8 && k < 20 ? 1 : 0;
    stamp("head" + glow, () => head(glow), 0, sink - Math.round(a / 4));
    if (k >= 18 && k < 23) stamp("dust" + (k - 18), () => dust(k - 18));
    twinkle(t, 6, 34, 32, 5);
    twinkle(t, 32, 122, 30, 6);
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
return mon_stone_golem_moss_mono;
},
function(){
const mon_red_imp_wing_mono = (() => {
  // 赤い小悪魔　1bit 12fps・48コマ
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

  // ---- 赤い小悪魔 ----
  function wing(s, f) {
    const X = v => 72 + s * v;
    const wrist = [X(42), 54 - f * 12], tip = [X(64 - Math.abs(f) * 3), 46 - f * 22];
    const a = [X(61 - Math.abs(f) * 3), 74 - f * 13], b = [X(47), 87 - f * 8], c = [X(30), 92 - f * 3];
    paint(() => pol([[X(14), 76], wrist, tip, [X(55), 65 - f * 14], a, [X(47), 74 - f * 9], b, [X(33), 80 - f * 5], c, [X(16), 88]]), 0.8, { r: 6, vol: 0.9, rim: 2 });
    for (const q of [a, b]) cur([wrist, [(wrist[0] + q[0]) / 2 + s * 2, (wrist[1] + q[1]) / 2 - 3], [q[0] - s * 2, q[1] - 2]], 2);
    paint(() => { tube([[X(14), 77], wrist], 3.6, 3); tube([wrist, tip], 3, 1); }, 0.55, { r: 3, rim: 1, line: 1 });
    paint(() => pol([[wrist[0] - 3, wrist[1]], [wrist[0], wrist[1] - 8], [wrist[0] + 3, wrist[1]]]), 0, { r: 2, line: 1 });
  }
  function tail(p) {
    const a = Math.sin(p * TAU / 12) * 8, b = Math.sin(p * TAU / 12 - 1.4) * 8;
    const end = [121 + a, 92 + b * 0.8];
    paint(() => tube([[79, 110], [96, 130 + b * 0.3], [118 + a * 0.6, 124], [end[0] + 3, end[1] + 8]], 4, 2.6), 0.55, { r: 4, vol: 1.2, rim: 1 });
    const x = end[0] + 2, y = end[1];
    paint(() => pol([[x, y - 11], [x + 11, y + 7], [x + 2, y + 4], [x - 9, y + 9]]), 0.55, { r: 5, vol: 1.2, rim: 1 });
  }
  function legs(k) {
    for (const s of [-1, 1]) {
      const x = 72 + s * 11, u = s > 0 ? k : -k;
      paint(() => tube([[x, 106], [x + s * 9, 119 - u], [x + s * 5, 134 - u]], 6.4, 4.4), 0.52, { r: 5, vol: 1.2, rim: 1 });
      paint(() => blob([[x + s * 1, 131 - u], [x + s * 10, 133 - u], [x + s * 17, 140 - u], [x + s * 13, 144 - u], [x, 143 - u], [x - s * 1, 137 - u]]), 0.52, { r: 4, vol: 1.2 });
      for (let i = 0; i < 3; i++) dot(x + s * (13 - i * 4), 143 - u, 2);
    }
  }
  function torso() {
    paint(() => blob([[58, 80], [72, 76], [86, 80], [89, 96], [85, 111], [72, 116], [59, 111], [55, 96]]), 0.5, { r: 11, vol: 1.2, rim: 1 });
    cur([[62, 90], [67, 93], [71, 90]], 1); cur([[73, 90], [77, 93], [82, 90]], 1);
    dot(72, 101, 1, 2);
    paint(() => pol([[58, 107], [86, 107], [84, 113], [78, 111], [72, 119], [66, 111], [60, 113]]), 0.88, { r: 3, rim: 1, line: 1 });
  }
  function arms(w) {
    paint(() => tube([[61, 84], [46, 90], [39, 102 - w]], 5.4, 4), 0.5, { r: 4, vol: 1.2, rim: 1 });
    paint(() => tube([[83, 84], [98, 90], [104, 100 + w]], 5.4, 4), 0.5, { r: 4, vol: 1.2, rim: 1 });
    for (const [x, y] of [[38, 105 - w], [105, 103 + w]]) {
      paint(() => { el(x, y, 6, 6); cp(x - 4, y + 2, x - 6, y + 9, 1.8); cp(x, y + 3, x, y + 11, 1.8); cp(x + 4, y + 2, x + 6, y + 9, 1.8); }, 0.42, { r: 4, vol: 1.2 });
    }
  }
  function headArt(shut) {
    for (const s of [-1, 1]) {
      const X = v => 72 + s * v;
      // 二本の角（白い骨色）
      paint(() => blob([[X(10), 32], [X(16), 20], [X(27), 14], [X(26), 23], [X(25), 36], [X(19), 40]]), 0.02, { r: 6, vol: 1.2 });
      cur([[X(16), 27], [X(21), 30], [X(25), 29]], 1); cur([[X(20), 20], [X(23), 22], [X(26), 21]], 1);
      paint(() => pol([[X(24), 46], [X(42), 40], [X(34), 52], [X(38), 56], [X(24), 62]]), 0.5, { r: 4, vol: 1.1, rim: 1 });
    }
    paint(() => blob([[45, 46], [54, 33], [72, 28], [90, 33], [99, 46], [99, 62], [88, 74], [72, 80], [56, 74], [45, 62]]), 0.42, { r: 17, vol: 1.1, rim: 2 });
    for (const s of [-1, 1]) {
      const x = 72 + s * 12;
      if (shut) { cur([[x - 7, 55], [x, 51], [x + 7, 55]], 1, 2); }
      else {
        fp(spl([[x + s * 9, 46], [x + s * 8, 55], [x, 60], [x - s * 7, 57], [x - s * 7, 51]], true), 1);
        fp(spl([[x + s * 6, 49], [x + s * 5, 55], [x, 57], [x - s * 5, 55], [x - s * 5, 53]], true), 2);
        fe(x - s * 1, 54, 2, 2.6, 1); dot(x - s * 1 - 1, 53, 2);
      }
      cur([[x - s * 9, 48], [x, 46], [x + s * 10, 41]], 1, 2);
    }
    dot(70, 61, 1, 2); dot(74, 61, 1, 2);
    fp(spl([[58, 65], [65, 67], [72, 68], [79, 67], [87, 63], [83, 73], [72, 76], [63, 73]], true), 1);
    fp([[61, 67], [72, 69], [84, 66], [83, 68], [72, 71], [62, 69]], 2);
    fp([[63, 68], [68, 69], [65.5, 74]], 2); fp([[77, 69], [82, 68], [80, 73]], 2);
    // とがった前髪
    paint(() => pol([[62, 30], [68, 19], [71, 27], [79, 16], [78, 27], [86, 24], [81, 32], [73, 37], [70, 31]]), 0.9, { r: 3, rim: 1, line: 1 });
  }

  function scene(t) {
    const s = wave(t, 12), q = Math.round(s * 4);
    const y = Math.round(wave(t, 24) * 2) - 1;
    const p = Math.floor(t / 2) % 12, k = Math.round(wave(t, 24, 1) * 2), w = Math.round(wave(t, 24, 2) * 3);
    stamp("wing" + q, () => { wing(-1, q / 4); wing(1, q / 4); }, 0, y);
    stamp("tail" + p, () => tail(p), 0, y);
    stamp("legs" + k, () => legs(k), 0, y - 2);
    stamp("torso", torso, 0, y);
    stamp("arms" + w, () => arms(w), 0, y);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), 0, y);
    twinkle(t, 7, 34, 34 + y, 6);
    twinkle(t, 22, 112, 28 + y, 7);
    twinkle(t, 38, 30, 126, 5);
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
return mon_red_imp_wing_mono;
},
function(){
const mon_skeleton_archer_mono = (() => {
  // 骸骨の弓兵　1bit 12fps・48コマ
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

  // ---- 骸骨の弓兵 ----
  // 骨は両端がふくらんだ形
  function bone(x0, y0, x1, y1, r, tone = 0.04) {
    paint(() => {
      cp(x0, y0, x1, y1, r);
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L * r * 0.8, ny = dx / L * r * 0.8;
      for (const [x, y] of [[x0, y0], [x1, y1]]) { el(x + nx, y + ny, r, r); el(x - nx, y - ny, r, r); }
    }, tone, { r: r + 1, vol: 1.1 });
  }
  function legs() {
    bone(63, 108, 54, 124, 3.2); bone(53, 126, 49, 141, 2.8, 0.1);
    bone(79, 108, 90, 123, 3.2); bone(91, 125, 93, 141, 2.8, 0.1);
    paint(() => blob([[52, 139], [46, 140], [35, 144], [38, 146], [54, 146]]), 0.08, { r: 3 });
    paint(() => blob([[89, 139], [96, 139], [108, 144], [105, 146], [89, 146]]), 0.08, { r: 3 });
    for (const x of [40, 44, 48]) ln(x, 143, x, 146, 1);
    for (const x of [96, 100, 104]) ln(x, 143, x, 146, 1);
    fe(53, 125, 3.4, 3.4, 1); fe(53, 125, 2, 2, 2); fe(91, 124, 3.4, 3.4, 1); fe(91, 124, 2, 2, 2);
  }
  function ribs() {
    // 胸の暗がりの上に肋骨
    paint(() => blob([[55, 71], [71, 67], [87, 71], [85, 90], [71, 95], [57, 90]]), 1.2, { line: 1, vol: 0, r: 6 });
    bone(71, 66, 71, 105, 2.4, 0.12);
    for (let i = 0; i < 4; i++) {
      const y = 71 + i * 6, w = 17 - i * 1.6;
      for (const s of [-1, 1]) paint(() => tube([[71, y], [71 + s * w * 0.75, y - 1], [71 + s * w, y + 5]], 2, 1.5), 0.05, { r: 2, line: 1 });
    }
    paint(() => blob([[58, 100], [66, 104], [71, 101], [76, 104], [84, 100], [83, 110], [76, 115], [71, 110], [66, 115], [59, 110]]), 0.08, { r: 5, vol: 1.1 });
    fe(65, 108, 2.4, 2.4, 1); fe(77, 108, 2.4, 2.4, 1);
    // 腰の破れ布と矢筒
    paint(() => pol([[57, 101], [85, 101], [84, 107], [76, 106], [73, 119], [69, 108], [63, 115], [62, 107], [57, 108]]), 0.66, { tex: 1, r: 3, line: 1 });
  }
  function quiver() {
    for (const [x, y] of [[38, 46], [45, 42], [51, 47]]) {
      ln(x, y, x + 12, y + 30, 1, 3); ln(x, y, x + 12, y + 30, 2);
      paint(() => pol([[x - 4, y - 5], [x + 1, y - 2], [x + 4, y + 7], [x, y + 4], [x - 1, y + 6], [x - 5, y - 1]]), 0.1, { r: 3, line: 1 });
    }
    paint(() => pol([[40, 67], [55, 60], [68, 93], [54, 100]]), 0.6, { r: 5, vol: 1.1, rim: 1 });
    ln(42, 71, 56, 65, 2); ln(52, 94, 65, 88, 2);
  }
  function skull(shut) {
    paint(() => blob([[51, 33], [56, 19], [72, 13], [88, 19], [94, 33], [91, 45], [84, 49], [83, 57], [72, 60], [61, 57], [60, 49], [53, 45]]), 0.02, { r: 14, vol: 0.85 });
    for (const x of [64, 82]) {
      fe(x, 37, 6.8, 7.4, 1);
      if (!shut) { fe(x + 1, 38, 2.2, 2.2, 2); dot(x + 1, 38, 1); }
      else ln(x - 3, 38, x + 4, 38, 2);
    }
    fp([[73, 43], [77, 50], [74, 49], [73, 51], [72, 49], [69, 50]], 1);
    ln(63, 53, 82, 53, 1);
    for (let x = 65; x <= 80; x += 4) ln(x, 51, x, 57, 1);
    cur([[75, 15], [72, 20], [76, 23], [74, 28]], 1);
    cur([[55, 43], [59, 47], [61, 51]], 1);
  }
  // d: 弦を引いた量 0..1
  function bow(d) {
    const gx = 120, tipT = [106 - d * 5, 31 + d * 4], tipB = [106 - d * 5, 123 - d * 4];
    const nock = [tipT[0] - d * 32, 78];
    cur([tipT, [nock[0], nock[1]]], 1); cur([[nock[0], nock[1]], tipB], 1);
    if (d < 0.1) ln(tipT[0], tipT[1], tipB[0], tipB[1], 1);
    paint(() => tube([tipT, [112 - d * 2, 37 + d * 2], [gx + 4, 54], [gx, 70], [gx - 2, 77], [gx, 84], [gx + 4, 100], [112 - d * 2, 117 - d * 2], tipB], 3, 3), 0.45, { r: 3, vol: 1.3, rim: 1 });
    paint(() => el(tipT[0], tipT[1], 3, 3), 0.1, { r: 2, line: 1 });
    paint(() => el(tipB[0], tipB[1], 3, 3), 0.1, { r: 2, line: 1 });
    for (let y = 70; y <= 86; y += 4) ln(gx - 5, y + 2, gx + 2, y - 1, 1);
    for (const y of [50, 104]) ln(gx + 1, y, gx + 5, y + 3, 1);
  }
  function arrow(x0) {
    // 矢じりは弓の少し先まで
    const x1 = Math.min(x0 + 63, 134);
    paint(() => cp(x0, 78, x1, 78, 1.8), 0.05, { r: 2, line: 1 });
    paint(() => pol([[x1 - 2, 71], [x1 + 11, 78], [x1 - 2, 85], [x1 + 2, 78]]), 0.1, { r: 3, line: 1 });
    paint(() => { pol([[x0 - 2, 78], [x0 + 3, 71], [x0 + 12, 72], [x0 + 8, 78]]); pol([[x0 - 2, 79], [x0 + 3, 85], [x0 + 12, 84], [x0 + 8, 79]]); }, 0.55, { tex: 1, r: 2, line: 1 });
  }
  function frontArm(d, sh) {
    bone(85, 72 - sh, 101, 80, 3);
    bone(101, 80, 116, 78, 2.6, 0.1);
    paint(() => el(120, 79, 6, 7), 0.08, { r: 5, vol: 1.1 });
    ln(117, 76, 125, 76, 1); ln(117, 80, 125, 80, 1); ln(118, 84, 123, 84, 1);
    paint(() => el(84, 71 - sh, 5.4, 5.4), 0.1, { r: 4 });
  }
  // 引き手：上腕と前腕の長さを保ったまま肘を曲げる
  function drawArm(nx, sh) {
    const sx = 57, sy = 72 - sh, hy = 80, L1 = 26, L2 = 27;
    const dx = nx - sx, dy = hy - sy, D = Math.min(L1 + L2 - 0.5, Math.hypot(dx, dy));
    const u = dx / Math.hypot(dx, dy), v = dy / Math.hypot(dx, dy);
    const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const ex = sx + u * a - v * h, ey = sy + v * a + u * h;
    bone(sx, sy, ex, ey, 3);
    bone(ex, ey, nx - 3, hy + 2, 2.6, 0.1);
    fe(ex, ey, 4, 4, 1); fe(ex, ey, 2.4, 2.4, 2);
    paint(() => el(sx, sy - 1, 5.4, 5.4), 0.1, { r: 4 });
    paint(() => el(nx + 1, hy - 1, 5.4, 6), 0.08, { r: 4, vol: 1.1 });
    ln(nx - 2, hy - 3, nx + 6, hy - 4, 1); ln(nx - 2, hy + 1, nx + 6, hy, 1);
  }

  function scene(t) {
    // 引き絞る → 保持してカタカタ → 放つ → 番え直す
    let d = t < 16 ? Math.sin(t / 16 * Math.PI / 2) : t < 32 ? 1 : t < 36 ? 0 : (t - 36) / 12 * 0.15;
    d = Math.round(d * 10) / 10;
    const rattle = t >= 16 && t < 32 ? (t % 4 < 2 ? 1 : -1) : 0;
    const sh = rattle > 0 ? 1 : 0;
    const bob = t % 24 < 12 ? 0 : 1;
    stamp("quiver", quiver, 0, bob);
    stamp("legs", legs);
    stamp("ribs" + sh, ribs, 0, bob - sh);
    stamp("skull" + +isBlink(t), () => skull(isBlink(t)), rattle, bob);
    stamp("bow" + d, () => bow(d), 0, bob);
    const nock = Math.round(106 - d * 37);
    if (t < 32) stamp("arrow" + nock, () => arrow(nock), 0, bob);
    stamp("front" + d + sh, () => frontArm(d, sh), 0, bob);
    stamp("draw" + nock + "_" + sh, () => drawArm(Math.min(nock, 100), sh), 0, bob);
    if (t >= 32 && t < 38) {
      const x = 96 + (t - 32) * 9;
      for (const dy of [-8, 0, 8]) ln(Math.min(x, 140), 78 + dy + bob, Math.min(x + 10, 146), 78 + dy + bob, 1, 2);
    }
    if (rattle) {
      const o = rattle > 0 ? 0 : 2;
      cur([[44 - o, 20], [40 - o, 27], [42 - o, 33]], 1, 2);
      cur([[100 + o, 16], [104 + o, 23], [102 + o, 29]], 1, 2);
    }
    twinkle(t, 14, 136, 70, 6);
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
return mon_skeleton_archer_mono;
},
function(){
const mon_mummy_bandage_mono = (() => {
  // 包帯ミイラ　1bit 12fps・48コマ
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

  // ---- 包帯ミイラ ----
  // 包帯を巻いた面：形の内側にだけ斜めの巻き目を入れる
  function wrap(shape, lines, tone = 0.1) {
    const inside = new Uint8Array(N);
    const prev = g;
    g = new Uint8Array(N);
    paint(shape, 0, { line: 0, vol: 0 });
    for (let i = 0; i < N; i++) if (g[i]) inside[i] = 1;
    g = prev;
    paint(shape, tone, { r: 9, vol: 1 });
    const mark = (p, c, off) => {
      const q = spl(p, false, 10);
      for (let i = 1; i < q.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(q[i][0] - q[i - 1][0]), Math.abs(q[i][1] - q[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) {
          const x = Math.round(q[i - 1][0] + (q[i][0] - q[i - 1][0]) * k / n), y = Math.round(q[i - 1][1] + (q[i][1] - q[i - 1][1]) * k / n) + off;
          if (inside[y * S + x]) g[y * S + x] = c;
        }
      }
    };
    for (const p of lines) {
      mark(p, 1, 0);
      mark(p, 2, 1);
      mark(p, 2, -1);
    }
  }
  function leg(s, up, fwd) {
    const x = 76 + s * 13 + fwd;
    const X = v => x + s * v;
    wrap(() => { tube([[76 + s * 10, 102], [X(1), 122 - up * 0.5], [X(2), 137 - up]], 9.4, 7.4); blob([[X(-7), 134 - up], [X(8), 134 - up], [X(13), 141 - up], [X(10), 146 - up], [X(-8), 146 - up]]); },
      [[[X(-12), 110 - up], [X(12), 117 - up]], [[X(-12), 122 - up], [X(12), 119 - up]], [[X(-12), 127 - up], [X(12), 133 - up]], [[X(-12), 140 - up], [X(14), 136 - up]]], 0.16);
  }
  function torso() {
    wrap(() => blob([[54, 66], [76, 60], [98, 66], [100, 84], [93, 110], [76, 113], [59, 110], [52, 84]]),
      [[[50, 72], [76, 80], [102, 70]], [[50, 86], [72, 84], [102, 80]], [[50, 90], [76, 98], [102, 92]], [[50, 104], [70, 103], [102, 100]], [[56, 70], [70, 90], [86, 114]], [[52, 112], [78, 108], [100, 110]]]);
    fp(spl([[80, 88], [88, 86], [90, 90], [83, 93]], true), 1);
  }
  function arm(s, dy) {
    const X = v => 76 + s * v;
    wrap(() => tube([[X(22), 68], [X(38), 82 + dy * 0.5], [X(45), 93 + dy]], 8.4, 6.4),
      [[[X(20), 76], [X(34), 66]], [[X(27), 84], [X(42), 76]], [[X(32), 93 + dy], [X(52), 84 + dy]], [[X(36), 82], [X(46), 96 + dy]]], s < 0 ? 0.08 : 0.2);
    wrap(() => { el(X(47), 98 + dy, 7, 7); cp(X(44), 101 + dy, X(43), 110 + dy, 2.6); cp(X(49), 102 + dy, X(50), 111 + dy, 2.6); cp(X(53), 99 + dy, X(57), 106 + dy, 2.4); },
      [[[X(38), 96 + dy], [X(56), 99 + dy]], [[X(39), 103 + dy], [X(56), 104 + dy]]], 0.12);
  }
  // 垂れた包帯の端
  function strip(x, y, len, p, dir) {
    const a = Math.sin(p * TAU / 12) * 4, b = Math.sin(p * TAU / 12 - 1.6) * 5;
    const q = [[x, y], [x + dir * 7 + a * 0.5, y + len * 0.35], [x + dir * 6 + a, y + len * 0.7], [x + dir * 12 + b, y + len]];
    paint(() => tube(q, 2.8, 2.4), 0.12, { r: 3, vol: 1, line: 1 });
    ln(q[1][0] - 2, q[1][1], q[1][0] + 2, q[1][1] + 1, 1);
    ln(q[2][0] - 2, q[2][1] + 1, q[2][0] + 2, q[2][1] - 1, 1);
    dot(q[3][0] - 1, q[3][1] + 1, 1, 2);
  }
  function headArt(shut) {
    wrap(() => blob([[50, 36], [55, 19], [76, 11], [97, 19], [102, 36], [98, 55], [87, 65], [76, 68], [65, 65], [54, 55]]),
      [[[46, 22], [76, 27], [106, 18]], [[46, 30], [70, 19], [100, 10]], [[46, 50], [76, 55], [106, 48]], [[46, 62], [76, 58], [106, 60]], [[60, 68], [80, 62], [104, 52]], [[56, 12], [80, 17], [106, 28]]], 0.08);
    // 目の隙間（影）と光る目
    paint(() => blob([[52, 34], [64, 31], [78, 34], [92, 30], [101, 33], [99, 45], [86, 47], [74, 44], [62, 48], [53, 45]]), 1.2, { line: 1, vol: 0, r: 3 });
    for (const x of [65, 87]) {
      if (shut) { ln(x - 5, 39, x + 5, 39, 2, 2); continue; }
      fe(x, 39, 5.4, 4.6, 2); fe(x + (x < 76 ? 1 : -1), 39.4, 2, 2.8, 1); dot(x - 1, 38, 2);
      for (let k = 0; k < 8; k += 2) { const a = k * TAU / 8 + 0.39; dot(x + Math.cos(a) * 8, 39 + Math.sin(a) * 6, 2); }
    }
    // 目をまたぐ一本の包帯
    paint(() => tube([[77, 27], [75, 40], [72, 52]], 2.6, 2.6), 0.12, { r: 3, line: 1 });
    cur([[66, 57], [72, 55], [79, 58], [86, 56]], 1, 2);
  }

  function scene(t) {
    const p = Math.floor(t / 2) % 12;
    const w = wave(t, 24);
    const up1 = Math.round(Math.max(0, w) * 5), up2 = Math.round(Math.max(0, -w) * 5);
    const fwd1 = Math.round(Math.max(0, w) * -3), fwd2 = Math.round(Math.max(0, -w) * 3);
    const bob = Math.round(Math.abs(w) * -2) + 2;
    const tilt = Math.round(w * 2), dy = Math.round(wave(t, 24, 1.2) * 3);
    stamp("legL" + up1, () => leg(-1, up1, fwd1));
    stamp("legR" + up2, () => leg(1, up2, fwd2));
    stamp("torso", torso, tilt >> 1, bob);
    stamp("armL" + dy, () => arm(-1, dy), tilt >> 1, bob);
    stamp("armR" + dy, () => arm(1, -dy), tilt >> 1, bob);
    stamp("s1_" + p + "_" + dy, () => strip(37, 89 + dy, 36, p, -1), tilt >> 1, bob);
    stamp("s2_" + p, () => strip(88, 100, 26, (p + 4) % 12, 1), tilt >> 1, bob);
    stamp("head" + +isBlink(t), () => headArt(isBlink(t)), tilt, bob);
    stamp("s3_" + p, () => strip(100, 44, 28, (p + 8) % 12, 1), tilt, bob);
    // 足元の砂ぼこり
    for (const at of [11, 23, 35, 47]) {
      const h = (t - at + 48) % 48;
      if (h >= 5) continue;
      const s = at % 24 === 11 ? -1 : 1, x = 76 + s * (30 + h * 2);
      fe(x, 143 - h, 3 - h * 0.4, 2.4 - h * 0.3, 1); dot(x, 143 - h, 2);
      dot(x + s * 6, 145 - h * 2, 1, 2);
    }
    twinkle(t, 6, 126, 26, 6);
    twinkle(t, 30, 28, 34, 5);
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
return mon_mummy_bandage_mono;
}
]);
