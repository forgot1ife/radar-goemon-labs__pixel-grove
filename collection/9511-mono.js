window.pixelBatch("9511-mono",[
function(){
const gui_trophy_rank_mono = (() => {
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

  // 大会トロフィー　12fps・48コマ
  const P = 48;

  const width = v => (v <= 58 ? 37 : 37 * Math.sqrt(Math.max(0, 1 - Math.pow((v - 58) / 32, 2))));

  function metal(u) {
    let d = 0.82 - 0.86 * Math.max(0, Math.cos((u + 0.4) * 1.3));
    if (u > -0.68 && u < -0.47) d = 0;
    if (u > 0.44 && u < 0.66) d = 0.92;
    if (u > 0.83) d = 0.4;
    return clamp(d);
  }

  function scene(t) {
    const hop = t >= 30 && t < 37 ? [3, 6, 8, 8, 6, 3, 1][t - 30] : 0;
    const d = -hop;
    const s = (t + 40) % 48;
    const sweep = s < 16 ? 24 + s * 8 : -99;
    const lit = (x, y, v) => (Math.abs(x + (y - 60) * 0.5 - sweep) < 4 ? 0 : v);

    // 持ち手
    for (const side of [-1, 1]) {
      const hx = 78 + side * 36;
      shape(hx - 26, 26 + d, hx + 26, 76 + d, (x, y) => {
        const u = (x - hx) / 23, v = (y - 51 - d) / 23, r = Math.hypot(u, v);
        if (r > 1 || r < 0.55 || (x - 78) * side < 30) return -1;
        return lit(x, y, r > 0.88 ? (v < 0 ? 0.08 : 0.7) : r < 0.68 ? 0.8 : clamp(0.3 + v * 0.3));
      }, 3);
    }

    // 脚
    rrect(71, 84 + d, 15, 22, 2, (x, y, a) => metal(a * 2 - 1), 3);
    ell(78, 95 + d, 14, 5.5, (x, y, u, v) => clamp(metal(u * 0.9) + v * 0.25), 2.5);
    poly([[69, 102 + d], [87, 102 + d], [101, 111 + d], [101, 116 + d], [55, 116 + d], [55, 111 + d]], (x, y) => {
      if (y > 111 + d) return clamp(0.3 + (x - 78) / 60);
      return metal((x - 78) / 23);
    }, 3);

    // 台座
    poly([[50, 116 + d], [106, 116 + d], [113, 138 + d], [43, 138 + d]], (x, y) => {
      if (y <= 119 + d) return 0.34;
      const grain = Math.floor(y - d + Math.sin(x / 9 + (y - d) / 7) * 2.2) % 5 === 0;
      return grain ? 1 : clamp(0.6 + (x - 78) / 140);
    }, 3);
    rrect(42, 137 + d, 73, 7, 2, (x, y, a) => clamp(0.55 + a * 0.45), 2);
    rrect(60, 122 + d, 37, 12, 2, (x, y, a, b) => lit(x, y, b < 0.18 || a < 0.06 ? 0 : clamp(0.08 + b * 0.2 + a * 0.12)), 2);
    for (const x of [69, 78, 87]) {
      poly([[x, 125 + d], [x + 3, 128 + d], [x, 131 + d], [x - 3, 128 + d]], 0.9, 0);
    }

    // カップ本体
    const right = [], left = [];
    for (let i = 0; i <= 24; i++) {
      const v = 28 + i * 60 / 24;
      right.push([78 + width(v), v + d]);
      left.push([78 - width(v), v + d]);
    }
    poly(right.concat(left.reverse()), (x, y) => {
      const v = y - d;
      const u = (x - 78) / Math.max(1, width(v));
      let k = metal(u);
      if (v > 76) k += 0.14;
      if (Math.abs(v - 41) < 0.8) k = 0.95;
      if (Math.abs(v - 43) < 0.8 && u < 0.3) k = 0;
      return lit(x, y, clamp(k));
    }, 3);

    // 縁
    ell(78, 28 + d, 40, 9, (x, y, u) => (u < 0.2 ? 0 : clamp(u * 0.7)), 3);
    ell(78, 28 + d, 33, 5.5, (x, y, u, v) => (v > 0.45 ? 0.45 : clamp(0.82 + u * 0.18)), 1.8);

    // 星の紋章
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7 : 16;
      star.push([78 + Math.cos(a) * r, 60 + d + Math.sin(a) * r]);
    }
    poly(star, 0.04, 3);
    for (let i = 0; i < 10; i += 2) poly([[78, 60 + d], star[i], star[i + 1]], 0.56, 0);
    for (let i = 0; i < 10; i += 2) stroke([[78, 60 + d], star[i]], 1, 1);

    // 三つの星光
    [[23, 99, 0], [132, 18, 16], [134, 107, 32]].forEach(([x, y, off]) => {
      const q = (t + off + 6) % 24;
      spark(x, y, 4 + Math.round(8 * Math.max(0, Math.sin(q / 24 * Math.PI * 2))));
    });
    if (s >= 3 && s < 11) spark(48, 27 + d, [4, 7, 10, 11, 9, 7, 5, 3][s - 3]);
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
return gui_trophy_rank_mono;
},
function(){
const gui_book_encyclopedia_mono = (() => {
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
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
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

  // 図鑑アイコン　12fps・48コマ
  const P = 48;

  const STAR = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8.5 : 20;
    STAR.push([53 + Math.cos(a) * r, 47 + Math.sin(a) * r]);
  }

  function scene(t) {
    const o = 0.5 - 0.5 * Math.cos((t + 10) / P * Math.PI * 2);
    const sway = Math.sin(t / 24 * Math.PI * 2);

    // 裏表紙
    poly([[34, 26], [125, 26], [131, 32], [131, 131], [125, 137], [40, 137], [31, 129]], (x, y) => (x > 126 || y > 133 ? 0.8 : 0.92), 3);
    // 小口（ページの束）
    poly([[36, 22], [123, 22], [125, 25], [125, 129], [122, 132], [40, 132], [36, 127]], (x, y) => {
      if (y > 123) return y % 3 === 0 ? 0.9 : 0.04;
      if (x > 113) return x % 3 === 0 ? 0.9 : 0.04;
      return 0;
    }, 2.5);
    // 開くと見える本文の線
    if (o > 0.2) {
      for (let y = 33; y < 116; y += 6) {
        const from = 119 - Math.round(20 * o), len = y % 18 === 3 ? 6 : 10;
        for (let x = from; x < Math.min(112, from + len + 8); x++) if ((x + y) % 7) dot(x, y, 1);
      }
    }

    // 栞紐
    const sh = y => Math.round(sway * Math.max(0, y - 122) / 4);
    const tape = [];
    for (let y = 120; y <= 146; y += 2) tape.push([73 + sh(y), y]);
    tape.push([80 + sh(146), 140]);
    for (let y = 146; y >= 120; y -= 2) tape.push([87 + sh(y), y]);
    poly(tape, (x, y) => (x - sh(y) > 82 ? 0.3 : 0), 2.5);

    // 表紙
    const sx = 1 - 0.18 * o, lift = 9 * o;
    const at = (u, v) => [28 + u * sx, 18 + v - u / 90 * lift];
    const cover = [[0, 3], [3, 0], [86, 0], [90, 4], [90, 104], [86, 108], [4, 108], [0, 104]].map(p => at(p[0], p[1]));
    poly(cover, (x, y) => {
      const u = (x - 28) / sx, v = y - 18 + u / 90 * lift;
      // 背
      if (u < 15) {
        if ((v > 11 && v < 19) || (v > 89 && v < 97)) return u < 9 ? 0.06 : 0.42;
        if ((v > 9 && v <= 11) || (v >= 19 && v < 21) || (v > 87 && v <= 89) || (v >= 97 && v < 99)) return 1;
        return u > 3 && u < 6 ? 0.34 : clamp(0.78 + u / 70);
      }
      if (u < 17) return 1;
      if (u < 19) return 0.1;
      const du = u - 53, dv = v - 47, r = Math.hypot(du, dv);
      // 金の角金具
      const c1 = (90 - u) + v, c2 = (90 - u) + (108 - v);
      if (c1 < 21 || c2 < 21) {
        const c = Math.min(c1, c2);
        if (c > 18.6) return 1;
        if (c > 16) return 0;
        return c < 5 ? 0.05 : clamp(0.2 + (v - 54) / 260);
      }
      // 星紋章と円環
      if (inside(STAR, u, v)) {
        const k = Math.floor((Math.atan2(dv, du) + Math.PI * 2.5) / (Math.PI / 5)) % 2;
        return r < 3 ? 0 : k ? 0.34 : 0.02;
      }
      if (r < 22.5) return 0.96;
      if (r < 26) return clamp(0.08 + (du + dv) / 110);
      if (r < 28) return 1;
      // 内枠
      const e = Math.min(u - 22, 84 - u, v - 6, 102 - v);
      if (e >= 0 && e < 2) return 0.08;
      // 題字札
      if (u > 33 && u < 74 && v > 80 && v < 93) {
        if (u < 35 || u > 72 || v < 82 || v > 91) return 0;
        return Math.abs(u - 53.5) / 2.2 + Math.abs(v - 86.5) < 4 || Math.abs(Math.abs(u - 53.5) - 13) + Math.abs(v - 86.5) < 3 ? 0.95 : 0.08;
      }
      return clamp(0.6 + (u - 40) / 230 + (v - 40) / 320);
    }, 3);
    stroke([at(20, 2.5), at(68, 2.5)], 1.4, 2);

    // 星紋章のきらめき
    const tw = (t + 36) % 48;
    const tip = at(53, 27);
    if (tw < 14) spark(tip[0], tip[1], [3, 6, 9, 11, 13, 12, 11, 9, 8, 6, 5, 4, 3, 2][tw]);
    const s = Math.sin(t / 24 * Math.PI * 2);
    spark(138, 20, Math.round(7 + 4 * s));
    spark(20, 137, Math.round(6 - 4 * s));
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
return gui_book_encyclopedia_mono;
},
function(){
const gui_chat_guild_mono = (() => {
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
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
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

  // ギルド会話印　12fps・48コマ
  const P = 48;

  function bubble(cx, cy, side, time, dark, t) {
    const on = time < 18;
    const w = on ? Math.sin(time / 18 * Math.PI * 3) * (1 - time / 18) : 0;
    const hop = time < 9 ? Math.round(6 * Math.sin(Math.PI * time / 9)) : 0;
    const a = 43 * (1 + 0.09 * w), b = 30 * (1 - 0.11 * w);
    const y0 = cy - hop + (30 - b) / 2;
    const tail = [[cx + side * a * 0.68, y0 + b * 0.6], [cx + side * a * 0.8, y0 + b + 14], [cx + side * a * 0.18, y0 + b * 0.8]];
    shape(cx - a - 1, y0 - b - 1, cx + a + 1, y0 + b + 16, (x, y) => {
      const u = (x - cx) / a, v = (y - y0) / b;
      const m = u * u * u * u + v * v * v * v;
      if (m > 1 && (v < 0.5 || !inside(tail, x, y))) return -1;
      if (dark) {
        if (m > 0.5 && m < 0.72 && v < -0.4 && u < 0.4) return 0.1;
        return clamp(0.62 + v * 0.2 + u * 0.1 + (m > 0.72 ? 0.22 : 0));
      }
      if (v > 0.52 || (m > 0.62 && u > 0.6)) return 0.38;
      return v > 0.3 ? 0.12 : 0;
    }, 3);
    stroke([[cx - a * 0.76, y0 - b * 0.42], [cx - a * 0.68, y0 - b * 0.66], [cx - a * 0.42, y0 - b * 0.76], [cx - a * 0.1, y0 - b * 0.78]], 2, 2);

    // 波打つ三つの点
    for (let i = 0; i < 3; i++) {
      const k = (t + 24 - i * 3) % 16;
      const jump = k < 6 ? [2, 4, 6, 6, 4, 2][k] : 0;
      const x = cx + (i - 1) * 21, y = y0 + 2 - jump;
      if (dark) {
        ell(x, y, 6.6, 6.6, (p, q, u, v) => (u + v > 0.6 ? 0.3 : 0), 2.5);
      } else {
        ell(x, y, 6.6, 6.6, (p, q, u, v) => (u + v < -0.7 ? 0.2 : 0.94), 1.5);
        dot(x - 2, Math.round(y) - 2, 2);
      }
    }

    // 弾んだときの集中線
    if (on && time < 12) {
      const r = time * 0.2;
      for (const [ox, oy] of [[1, -0.16], [0.74, -0.68], [0.22, -0.98]]) {
        const x = cx + side * (a - 8), y = y0 - b + 9;
        cap(x + side * ox * (11 + r), y + oy * (11 + r), x + side * ox * (18 + r), y + oy * (18 + r), 0.8, 1.6, 0, 1.5);
      }
    }
  }

  function scene(t) {
    bubble(60, 52, -1, (t + 44) % 48, true, t);
    bubble(96, 98, 1, (t + 20) % 48, false, t);
    const s = Math.sin(t / 24 * Math.PI * 2);
    spark(131, 36, Math.round(8 + 4 * s));
    spark(24, 122, Math.round(8 - 4 * s));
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
return gui_chat_guild_mono;
},
function(){
const gui_settings_gear_ui_mono = (() => {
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
  // 黒ふち付きの白い四芒星
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const w = Math.max(1, r * 0.26);
    poly([[x, y - r - 0.4], [x + w, y - w], [x + r + 0.4, y], [x + w, y + w], [x, y + r + 0.4], [x - w, y + w], [x - r - 0.4, y], [x - w, y - w]], 0, 2);
  }

  // オプション歯車　12fps・48コマ
  const P = 48;
  const TAU = Math.PI * 2;

  function gear(cx, cy, Ro, Rr, teeth, hole, holes, holeR, holeD, angle, base) {
    shape(cx - Ro, cy - Ro, cx + Ro, cy + Ro, (x, y) => {
      const dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy);
      if (r > Ro + 0.4 || r < hole) return -1;
      const th = Math.atan2(dy, dx) - angle;
      const k = th * teeth / TAU, off = Math.abs(k - Math.round(k));
      const edge = off < 0.19 ? Ro : off > 0.32 ? Rr : Ro - (Ro - Rr) * (off - 0.19) / 0.13;
      if (r > edge + 0.4) return -1;
      const facing = -(dx * 0.6 + dy * 0.8) / (r || 1);
      const light = (dx * 0.6 + dy * 0.8) / Ro;
      let hd = 99, gap = 0, m = 0;
      if (holes) {
        m = th * holes / TAU;
        gap = (m - Math.round(m)) * TAU / holes;
        const px = r * Math.cos(gap) - holeD, py = r * Math.sin(gap);
        hd = Math.sqrt(px * px + py * py);
        if (hd < holeR) return -1;
      }
      if (r > edge - 2.6) return clamp(base - facing * 0.45);
      if (r < hole + 2.4) return clamp(base + facing * 0.5);
      if (r < hole + 6.5) return clamp(base - 0.12 - facing * 0.4);
      if (r < hole + 8) return 1;
      if (hd < holeR + 2.4) return clamp(base + facing * 0.3);
      if (r > Rr - 5 && r <= Rr - 3.6) return 1;
      if (r > Rr - 6.6 && r <= Rr - 5) return 0;
      // 旋盤の同心筋
      return clamp(base + light * 0.34 + ((r | 0) % 4 === 0 ? 0.1 : 0));
    }, 3);
  }

  function scene(t) {
    const phi = -Math.PI / 4, spin = t / P * TAU * 0.4;
    gear(61, 93, 50, 39, 10, 10, 5, 7.6, 24.5, phi + spin, 0.26);
    const small = phi + Math.PI - Math.PI / 6 - spin * 10 / 6;
    gear(109.7, 44.3, 33, 22.5, 6, 6, 0, 0, 0, small, 0.55);
    for (let i = 0; i < 3; i++) {
      const a = small + i * TAU / 3 + TAU / 12;
      const x = 109.7 + Math.cos(a) * 14.6, y = 44.3 + Math.sin(a) * 14.6;
      ell(x, y, 2.2, 2.2, 0, 1.8);
    }
    ell(61, 93, 6, 6, (x, y, u, v) => clamp(0.4 + u * 0.4 + v * 0.45), 0);
    ell(59, 91, 1.6, 1.6, 0, 0);

    const s = Math.sin(t / 24 * TAU);
    const g = (t + 40) % 48;
    if (g < 12) spark(32, 68, [4, 7, 9, 11, 11, 10, 8, 7, 5, 4, 3, 2][g]);
    spark(132, 112, Math.round(9 + 4 * s));
    spark(118, 132, Math.round(5 - 3 * s));
    spark(30, 26, Math.round(8 - 4 * s));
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
return gui_settings_gear_ui_mono;
},
function(){
const gui_pause_button_mono = (() => {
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

  // 一時停止ボタン　12fps・48コマ
  const P = 48;

  function scene(t) {
    const q = t - 24;
    const w = q >= 0 && q < 18 ? Math.sin(q / 18 * Math.PI * 4) * (1 - q / 18) : 0;
    const rx = 59 * (1 + 0.09 * w), ry = 58 * (1 - 0.04 * w);
    const cy = 74;
    const s = (t + 42) % 48;
    const sweep = s < 14 ? 40 + s * 11 : -99;

    // 厚みと底
    ell(78, cy + 9, rx, ry, (x, y, u, v) => (v > 0.84 && v < 0.93 && u < 0.2 && u > -0.6 ? 0.1 : clamp(0.9 + u * 0.1)), 3);
    // 盤面
    ell(78, cy, rx, ry, (x, y, u, v) => {
      const r = Math.sqrt(u * u + v * v);
      const side = (u * 0.6 + v * 0.8) / (r || 1);
      if (r > 0.9) return clamp(0.34 + side * 0.4);
      if (r > 0.86) return side < 0 ? 0.95 : 0.04;
      const a = Math.atan2(v, u);
      if (r > 0.72 && r < 0.8 && a > -2.8 && a < -1.75) return r > 0.74 && r < 0.79 && a > -2.6 && a < -1.95 ? 0 : 0.2;
      if (r > 0.73 && r < 0.79 && a > 0.55 && a < 1.2) return 0.25;
      if (Math.abs(x + y * 0.6 - sweep - 6) < 4) return 0.16;
      return clamp(0.6 + u * 0.2 + v * 0.3 - (1 - r * r) * 0.12);
    }, 3);

    // 二本の棒
    const bh = Math.round(56 * (1 - 0.1 * w)), top = cy - Math.floor(bh / 2);
    const gap = Math.round(8 + 3 * w);
    const bars = [78 - gap - 17, 78 + gap];
    for (const x of bars) rrect(x + 4, top + 5, 18, bh, 6, 1, 0);
    for (const x of bars) {
      rrect(x, top, 18, bh, 6, (px, py, a, b) => {
        const k = px + py * 0.5 - sweep;
        if (Math.abs(k) < 3 || (k > 6 && k < 9)) return 0.5;
        if (a > 0.72 || b > 0.9) return 0.36;
        return 0;
      }, 3);
      stroke([[x + 4, top + 7], [x + 4, top + bh - 16]], 2, 2);
    }
    if (s >= 8 && s < 18) spark(bars[1] + 17, top + 3, [4, 7, 10, 12, 11, 9, 7, 6, 4, 3][s - 8]);

    // ぷっくり弾んだ瞬間の線
    if (q >= 1 && q < 13) {
      for (const a of [-2.45, -0.69, 0.69, 2.45]) {
        const r0 = 66 + q * 0.7, r1 = r0 + Math.max(2, 9 - q * 0.6);
        cap(78 + Math.cos(a) * r0, cy + Math.sin(a) * r0, 78 + Math.cos(a) * r1, cy + Math.sin(a) * r1, 1.6, 2.8, 0, 1.8);
      }
    }
    const k = Math.sin(t / 24 * Math.PI * 2);
    spark(23, 24, Math.round(8 + 4 * k));
    spark(134, 128, Math.round(8 - 4 * k));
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
return gui_pause_button_mono;
},
function(){
const gui_play_triangle_mono = (() => {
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

  // ゲーム開始ボタン　12fps・24コマ
  const P = 24;
  const BEAT = [0, 2, 4, 3, 1, -1, 0, 2, 3, 1];

  function scene(t) {
    const u = (t + 2) % 24;
    const beat = BEAT[u] || 0;
    const R = 55 + beat, cy = 74;

    // 広がる出撃の輪
    if (u >= 3 && u < 17) {
      const rr = 66 + (u - 3) * 0.24;
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8 + 0.2, half = 0.12 - (u - 3) * 0.006;
        band(78, cy, rr, 2.2 - (u - 3) * 0.08, a - half, a + half, 0, 1.6);
      }
    }

    // 厚み
    ell(78, cy + 9, R + 2, R + 2, (x, y, a, b) => clamp(0.88 + a * 0.12), 3);
    // 金属の枠と盤面
    ell(78, cy, R + 2, R + 2, (x, y, a, b) => {
      const r = Math.sqrt(a * a + b * b), side = (a * 0.6 + b * 0.8) / (r || 1);
      if (r > 0.83) return clamp(0.2 + side * 0.34);
      if (r > 0.8) return 1;
      if (r > 0.75) return side < 0 ? 0.9 : 0;
      // 斜めの彫り線で緑の面を表現
      const width = clamp(0.5 + a * 0.3 + b * 0.5 - (1 - r) * 0.2);
      return ((x - y) % 5 + 5) % 5 < 1 + width * 3.2 ? 1 : 0;
    }, 3);
    const ang = t / P * Math.PI / 4;
    for (let i = 0; i < 8; i++) {
      const a = ang + i * Math.PI / 4;
      const x = 78 + Math.cos(a) * R * 0.92, y = cy + Math.sin(a) * R * 0.92;
      ell(x, y, 2.8, 2.8, (p, q, m, n) => (m + n < 0 ? 0 : 0.6), 1.8);
    }
    band(78, cy, R * 0.68, 2.2, Math.PI * 1.08, Math.PI * 1.42, 0, 1.4);

    // 右向きの三角
    const k = R / 55;
    const pts = [[-19, -29], [-15, -33], [-10, -32], [30, -6], [33, 0], [30, 6], [-10, 32], [-15, 33], [-19, 29]];
    const tri = (ox, oy) => pts.map(p => [78 + ox + p[0] * k, cy + oy + p[1] * k]);
    poly(tri(5, 6), 1, 2.5);
    const s = u >= 9 && u < 21 ? 40 + (u - 9) * 8 : -99;
    poly(tri(0, 0), (x, y) => {
      if (Math.abs(x + (y - cy) * 0.5 - s) < 4) return 0.34;
      if (y - cy > 8 + (x - 78) * -0.3) return 0.22;
      return 0;
    }, 3);
    stroke([[78 - 14 * k, cy - 26 * k], [78 - 14 * k, cy + 10 * k]], 2, 2);
    stroke([[78 - 8 * k, cy - 23 * k], [78 + 20 * k, cy - 5 * k]], 1, 1);
    if (u >= 12 && u < 22) spark(78 + 31 * k, cy - 2, [4, 7, 10, 13, 12, 10, 8, 6, 4, 3][u - 12]);

    const m = Math.sin(t / P * Math.PI * 2);
    spark(21, 22, Math.round(8 + 4 * m));
    spark(135, 130, Math.round(8 - 4 * m));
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
return gui_play_triangle_mono;
},
function(){
const fx_explosion_cartoon_mono = (() => {
  const S = 156, N = S * S, LO = 8, HI = 147;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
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
  // 黒ふち付きの白い四芒星
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const w = Math.max(1, r * 0.26);
    poly([[x, y - r - 0.4], [x + w, y - w], [x + r + 0.4, y], [x + w, y + w], [x, y + r + 0.4], [x - w, y + w], [x - r - 0.4, y], [x - w, y - w]], 0, 2);
  }

  // 丸い爆発煙　12fps・24コマ
  const P = 24;
  const BLAST = [13, 30, 43, 52, 57, 60, 62, 60, 57, 52, 46, 40, 33, 27, 20, 14, 8, 0, 0, 0, 0, 0, 0, 6];
  const SMOKE = [0, 0, 0, 0, 7, 10, 12, 13.5, 14.5, 15.5, 16, 16.5, 16.5, 16, 15.5, 14.5, 13.5, 12, 10.5, 9, 7, 5, 3, 0];

  function jag(R, inner, n, rot) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = i / (n * 2) * Math.PI * 2 + rot;
      const r = R * (i % 2 ? inner : 0.88 + 0.12 * Math.sin(i * 2.3 + 1));
      p.push([78 + Math.cos(a) * r, 78 + Math.sin(a) * r]);
    }
    return p;
  }

  // 丸く盛り上がる煙
  function puff(x, y, r) {
    if (r < 2.5) return;
    const lobes = [[0, 0, r], [-r * 0.66, r * 0.28, r * 0.6], [r * 0.62, r * 0.36, r * 0.55]];
    shape(x - r * 1.4, y - r - 1, x + r * 1.3, y + r + 1, (px, py) => {
      let best = 9;
      for (const [ox, oy, rr] of lobes) {
        const u = (px - x - ox) / rr, v = (py - y - oy) / rr;
        if (u * u + v * v < best) best = u * u + v * v;
      }
      if (best > 1) return -1;
      const k = (px - x) * 0.5 + (py - y) * 0.85;
      return k > r * 0.6 ? 0.56 : k > r * 0.22 ? 0.26 : k > 0 ? 0.08 : 0;
    }, 2.5);
    if (r > 7) band(x, y, r * 0.62, 1.2, Math.PI * 0.1, Math.PI * 0.62, 1, 0);
  }

  function scene(t) {
    const c = (t + 7) % P;
    const R = BLAST[c];
    const dist = c < 4 ? 14 : 24 + 25 * (1 - Math.pow(1 - (c - 4) / 19, 2));
    const puffs = [];
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + 0.34 + c * 0.012;
      const d = Math.min(50, dist + Math.sin(i * 1.9 + 1) * 4);
      const r = SMOKE[c] ? Math.max(0, SMOKE[c] + Math.sin(i * 2.6) * 3) : 0;
      puffs.push({ x: 78 + Math.cos(a) * d, y: 78 + Math.sin(a) * d - Math.max(0, c - 14) * 0.6, r, back: i % 2 === 0 || c < 5 });
    }
    for (const p of puffs) if (p.back) puff(p.x, p.y, p.r);

    if (R > 0) {
      // 外側の赤、橙、黄、中心の白
      poly(jag(R, 0.64, 12, c * 0.045), (x, y) => (Math.hypot(x - 78, y - 78) > R * 0.74 ? 0.9 : 0.76), 3);
      poly(jag(R * 0.78, 0.68, 11, 0.3 - c * 0.04), 0.4, 2);
      poly(jag(R * 0.57, 0.72, 9, c * 0.07), 0.12, 1.5);
      poly(jag(R * 0.36, 0.76, 8, 0.5 - c * 0.06), 0, 1);
    }
    for (const p of puffs) if (!p.back) puff(p.x, p.y, p.r);
    if (c >= 11 && c < 22) {
      const k = c < 16 ? (c - 9) * 4 : Math.max(0, 28 - (c - 16) * 4.4);
      puff(68, 80 - (c - 11) * 1.4, k * 0.8);
      puff(91, 87 - (c - 11) * 0.8, k * 0.66);
      puff(82, 66 - (c - 11) * 1.6, k * 0.72);
    }

    // 飛び散る火花
    if (c >= 2 && c < 21) {
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2 + 0.66;
        const d = Math.min(66, 32 + (c - 2) * 3.4 + (i % 3) * 4);
        const x = 78 + Math.cos(a) * d, y = 78 + Math.sin(a) * d + (c > 10 ? (c - 10) * (c - 10) * 0.07 : 0);
        const len = c < 9 ? 12 : c < 14 ? 7 : 2;
        cap(x - Math.cos(a) * len, y - Math.sin(a) * len, x, y, 0.8, c < 16 ? 3 - (i % 2) * 0.6 : 1.8, i % 2 ? 0 : 0.3, 2);
      }
    }
    if (c === 0 || c === 23) spark(78, 78, c === 0 ? 24 : 16);
    if (c === 1) { spark(30, 40, 9); spark(126, 112, 9); }
    if (c >= 17) spark(78, 74 - (c - 17) * 3, Math.round(10 - Math.abs(c - 19.5) * 2.4));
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
return fx_explosion_cartoon_mono;
},
function(){
const fx_slash_blue_mono = (() => {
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

  // 蒼い一閃斬撃　12fps・24コマ
  const P = 24;
  const OX = 40, OY = 115, RO = 89, A0 = -1.86, A1 = 0.22;

  const at = (s, r) => {
    const a = A0 + (A1 - A0) * s;
    return [OX + Math.cos(a) * r, OY + Math.sin(a) * r];
  };

  // 三日月形の剣閃。q は外縁からの深さ 0..1
  function blade(rad, wide, from, to, tone, line) {
    if (to - from < 0.05) return;
    const outer = [], innerPts = [];
    const grow = Math.min(1, (to - from) * 1.6);
    const width = k => wide * grow * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(k, 1.25))), 0.85);
    for (let i = 0; i <= 28; i++) {
      const k = i / 28, s = from + (to - from) * k;
      outer.push(at(s, rad));
      innerPts.push(at(s, rad - width(k)));
    }
    poly(outer.concat(innerPts.reverse()), (x, y) => {
      const dx = x - OX, dy = y - OY, r = Math.sqrt(dx * dx + dy * dy);
      const k = ((Math.atan2(dy, dx) - A0) / (A1 - A0) - from) / (to - from);
      const q = (rad - r) / (width(k < 0 ? 0 : k > 1 ? 1 : k) || 1);
      return tone(q, k, r);
    }, line);
  }

  function scene(t) {
    const c = (t + 9) % P;
    const head = ease((c - 1) / 6), tail = ease((c - 9) / 11);
    const fade = 1 - tail * 0.45;

    // 残像の風
    if (head - tail > 0.3) {
      for (const [dr, s0, s1] of [[-44, 0.2, 0.62], [-52, 0.4, 0.82], [-36, 0.08, 0.34]]) {
        const a = Math.max(s0, tail + 0.1), b = Math.min(s1 + tail * 0.3, head - 0.05);
        blade(RO + dr, 4.5, a, b, () => 0, 2);
      }
    }
    blade(RO, 35 * fade, tail, head, (q, k, r) => {
      if (q < 0.3) return 0;
      if (q < 0.5) return 0.14;
      if (q < 0.56) return 0;
      if (q < 0.8) return (r | 0) % 5 === 0 ? 0.1 : 0.5;
      return clamp(0.96 - k * 0.2);
    }, 3);
    blade(RO + 10, 5, Math.max(0.16, tail + 0.14), head * 0.84, () => 0.22, 2);

    // 刃先を走る筋
    if (head - tail > 0.5) {
      for (let j = 0; j < 4; j++) {
        const s = tail + (head - tail) * (0.28 + j * 0.14);
        const r = RO - 5 - (j % 2) * 4;
        stroke([at(s, r), at(s + 0.05, r), at(s + 0.1, r)], 1, 1);
      }
    }

    // 砕けて飛ぶ光
    const age = (c + 24 - 7) % 24;
    for (let i = 0; i < 9; i++) {
      if (age < 3 && i % 2 === 0) continue;
      if (age > 19 && i % 2) continue;
      const s = 0.14 + i * 0.092;
      const speed = 1 + (i * 5 % 4) * 0.34;
      const rad = i % 2 ? RO - 20 - Math.min(16, age * speed) : RO + 6 + Math.min(10, age * speed);
      const [x, y] = at(s + age * 0.004, rad);
      const size = age < 4 ? 5 : age < 9 ? 7 : age < 16 ? 5 : 3;
      spark(Math.min(140, x), Math.max(15, y + age * age * 0.02), size + (i % 3 === 0 ? 2 : 0));
    }

    // 中央の閃光
    if (c >= 6 && c < 14) {
      const size = [11, 18, 24, 21, 16, 11, 8, 5][c - 6];
      const [x, y] = at(0.55, RO - 10);
      const p = [];
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        const r = i % 2 ? size * 0.22 : i % 4 ? size * 0.55 : size;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
      poly(p, 0, 2.5);
      if (size > 12) ell(x, y, size * 0.16, size * 0.16, 0.35, 1);
    }
    if (c < 6) {
      const [x, y] = at(Math.max(0.04, head), RO - 6);
      spark(x, y, 9 + (c % 3) * 2);
    }
    if (c >= 20) {
      const [x, y] = at(0.96, RO - 4);
      spark(x, y, [9, 7, 5, 8][c - 20]);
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
return fx_slash_blue_mono;
},
function(){
const fx_slash_red_mono = (() => {
  const S = 156, N = S * S, LO = 8, HI = 147;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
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
  // 黒ふち付きの白い四芒星
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const w = Math.max(1, r * 0.26);
    poly([[x, y - r - 0.4], [x + w, y - w], [x + r + 0.4, y], [x + w, y + w], [x, y + r + 0.4], [x - w, y + w], [x - r - 0.4, y], [x - w, y - w]], 0, 2);
  }

  // 深紅の交差斬り　12fps・24コマ
  const P = 24;

  // (x0,y0)→(x1,y1) へ走る斬撃。red は黒地に白芯、そうでなければ白刃
  function slash(x0, y0, x1, y1, bend, from, to, wide, red) {
    if (to - from < 0.06) return;
    wide *= Math.min(1, (to - from) * 1.5);
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const width = k => wide * Math.pow(Math.max(0, Math.sin(Math.PI * k)), 0.75);
    const a = [], b = [];
    for (let i = 0; i <= 24; i++) {
      const k = i / 24, s = from + (to - from) * k;
      const off = bend * Math.sin(Math.PI * s), w = width(k);
      const x = x0 + dx * s, y = y0 + dy * s;
      a.push([x + nx * (off + w), y + ny * (off + w)]);
      b.push([x + nx * (off - w), y + ny * (off - w)]);
    }
    poly(a.concat(b.reverse()), (x, y) => {
      const s = ((x - x0) * dx + (y - y0) * dy) / (len * len);
      const off = (x - x0) * nx + (y - y0) * ny - bend * Math.sin(Math.PI * s);
      const k = (s - from) / (to - from);
      const q = off / (width(k < 0 ? 0 : k > 1 ? 1 : k) || 1), m = Math.abs(q);
      if (red) return m < 0.2 ? 0 : m < 0.34 ? 0.35 : q > 0.66 ? 0.72 : 0.96;
      return m < 0.45 ? 0 : q < -0.45 ? 0.5 : q > 0.72 ? 0.3 : 0.06;
    }, 3);
  }

  function scene(t) {
    const c = (t + 10) % P;
    const h1 = ease((c - 1) / 4), t1 = ease((c - 15) / 7);
    const h2 = ease((c - 5) / 4), t2 = ease((c - 17) / 7);

    slash(12, 34, 104, 140, -8, Math.max(0.1, t1), h1 * 0.92, 3.6, false);
    slash(12, 15, 142, 139, 9, t1, h1, 14.5 * (1 - t1 * 0.4) + (c === 5 ? 2 : 0), true);
    slash(144, 34, 52, 140, 8, Math.max(0.1, t2), h2 * 0.92, 3.6, true);
    slash(142, 15, 14, 139, -9, t2, h2, 13.5 * (1 - t2 * 0.4) + (c === 9 ? 2 : 0), false);

    // 飛び散る火花
    const age = (c + 24 - 8) % 24;
    if (age < 19) {
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2 + (i % 2 ? 0.14 : -0.14);
        const d = Math.min(64, 16 + age * (i % 2 ? 4 : 3));
        const x = 78 + Math.cos(a) * d, y = 78 + Math.sin(a) * d + age * age * 0.03;
        const len = age < 7 ? 11 : age < 13 ? 6 : 1.5;
        cap(x - Math.cos(a) * len, y - Math.sin(a) * len, x, y, 0.8, age < 13 ? 2.8 : 2, i % 3 ? 0 : 0.8, 2);
      }
    }

    // 交点の炸裂
    if (c >= 7 && c < 15) {
      const size = [19, 30, 36, 31, 25, 19, 13, 8][c - 7];
      const burst = (r, inner) => {
        const p = [];
        for (let i = 0; i < 16; i++) {
          const a = i * Math.PI / 8;
          const rr = i % 2 ? r * inner : i % 4 === 0 ? r : r * 0.66;
          p.push([78 + Math.cos(a) * rr, 77 + Math.sin(a) * rr]);
        }
        return p;
      };
      poly(burst(size, 0.34), 0.9, 2.5);
      poly(burst(size * 0.78, 0.38), 0, 1.5);
      poly(burst(size * 0.44, 0.45), 0.4, 1);
      ell(78, 77, size * 0.16, size * 0.16, 0, 0);
    }
    if (c >= 3 && c < 7) spark(134, 132, 4 + (c - 3) * 3);
    if (c >= 7 && c < 11) spark(22, 132, 13 - (c - 7) * 3);
    if (c >= 19) spark(78, 77, [9, 7, 5, 3, 3][c - 19]);
    if (c < 3) spark(20 + c * 6, 22 + c * 5, 8 + c * 2);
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
return fx_slash_red_mono;
},
function(){
const fx_magic_circle_blue_mono = (() => {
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

  // 蒼い魔法陣　12fps・48コマ
  const P = 48;
  const TAU = Math.PI * 2;
  const CX = 78, CY = 101, KY = 0.56;
  const RUNES = [
    ["1111111", "0001000", "0111110", "0101010", "1001001"],
    ["0011100", "0100010", "1001001", "0101010", "1111111"]
  ];

  function scene(t) {
    const pulse = 0.5 + 0.5 * Math.sin(t / 16 * TAU);
    const spin = t / P * TAU / 6;
    const at = (a, r) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r * KY];

    // 縁から立ちのぼる光の粒。front は手前側
    const rise = front => {
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * TAU + 0.31;
        if ((Math.sin(a) >= 0) !== front) continue;
        const p = at(a, 63), x = Math.round(p[0]);
        for (let j = 0; j < 3; j++) {
          const up = (t * 1.5 + j * 12 + i * 7) % 36;
          const h = Math.round(7 - up / 7);
          rrect(x - 1, Math.round(p[1] - up) - h, 3, h, 1, 0, 1.3);
        }
      }
    };
    rise(false);

    // 魔法陣の本体。座標は傾きを戻した円の上で判定する
    const tri = [spin - Math.PI / 2, spin + Math.PI / 2].map(a0 => [0, 1, 2].map(i => {
      const a = a0 + i * TAU / 3 + Math.PI / 3;
      return [Math.cos(a), Math.sin(a)];
    }));
    shape(CX - 67, CY - 39, CX + 67, CY + 39, (x, y) => {
      const X = x - CX, Y = (y - CY) / KY, r = Math.sqrt(X * X + Y * Y);
      if (r > 66.5) return -1;
      if (r > 61.5) return r > 64.5 ? 0.3 : 0;
      if (r > 46.5 && r <= 50) return 0;
      if (r > 50) {
        const a = (Math.atan2(Y, X) + spin * 2 + TAU * 2) % TAU;
        const k = Math.floor(a / (TAU / 12));
        const gx = Math.round((a - (k + 0.5) * TAU / 12) * 56 / 2) + 3;
        const gy = Math.round((r - 55.6) / 2) + 2;
        if (gx >= 0 && gx < 7 && gy >= 0 && gy < 5 && RUNES[k % 2][4 - gy][gx] === "1") return 0;
        return 0.94;
      }
      for (const n of tri) {
        let m = -99;
        for (const v of n) {
          const d = X * v[0] + Y * v[1] - 23;
          if (d > m) m = d;
        }
        if (m > -1.8 && m < 1.8) return 0;
      }
      if (r > 20 && r < 23.4) return 0;
      if (r < 20) return clamp(0.2 + r / 27 - pulse * 0.25);
      return clamp(0.98 - (r > 40 ? 0.14 : 0));
    }, 2.5);

    // 頂点の光珠
    for (let i = 0; i < 6; i++) {
      const p = at(spin - Math.PI / 2 + i * TAU / 6, 46);
      const big = (i + Math.floor(t / 4)) % 2;
      ell(p[0], p[1], big ? 5 : 4, big ? 3.8 : 3, big ? 0 : 0.2, 2);
    }
    rise(true);

    // 中央に浮かぶ結晶
    const by = 66 - Math.round(3 * Math.sin(t / 24 * TAU));
    poly([[78, by - 27], [92, by - 3], [78, by + 24], [64, by - 3]], (x, y) => {
      if (y <= by - 3) return x < 78 ? 0 : 0.3;
      return x < 78 ? 0.34 : 0.72;
    }, 3);
    stroke([[78, by - 26], [72, by - 3], [78, by + 23]], 1, 1);
    stroke([[78, by - 26], [85, by - 3], [78, by + 23]], 1, 1);
    stroke([[65, by - 3], [72, by - 3]], 1, 1);
    stroke([[85, by - 3], [91, by - 3]], 1, 1);
    stroke([[75, by - 18], [69, by - 7]], 2, 2);

    // 昇る光の粒
    for (let i = 0; i < 8; i++) {
      const age = (t + i * 17) % 48;
      if (age > 42) continue;
      const side = i % 2 ? 1 : -1;
      const x = 78 + side * (22 + (i * 13) % 38) + Math.sin(age / 5 + i) * 3;
      const y = Math.max(16, 104 + (i % 3) * 7 - age * 2);
      spark(x, y, Math.round(2 + 6 * Math.sin(age / 42 * Math.PI)));
    }
    spark(78, 18 - Math.round(2 * pulse), Math.round(5 + 5 * pulse));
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
return fx_magic_circle_blue_mono;
}
]);
