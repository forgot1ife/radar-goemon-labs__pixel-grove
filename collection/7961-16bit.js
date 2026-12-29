window.pixelBatch("7961-16bit",[
function(){
const lava_pillar_basalt_arch_16bit = (() => {
  // 玄武岩の溶岩アーチ　12fps・48コマ
  const N = 48;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
  let cur = main;
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }

  const ROCK = ["#17121e", "#262030", "#3a3246", "#56485e", "#7c6876"];
  function art(t, a) {
    const glow = k => {
      const v = Math.sin(a * 2 - k * 0.55);
      return v > 0.6 ? "#ffd83c" : v > 0 ? "#ff8a1c" : v > -0.6 ? "#f0461c" : "#b81c1c";
    };
    // 溶岩だまり
    part(() => ell(34, 58, 27, 4, (x, y) => Math.sin(x * 0.6 + y - a * 2) > 0.5 ? "#ff9a20" : y < 58 ? "#e8381c" : "#9c1418"), "#3c0810");
    part(() => {
      poly([[6, 57], [8, 40], [6, 33], [11, 24], [10, 19], [18, 13], [22, 7], [30, 9], [36, 5], [43, 9], [50, 8], [53, 15], [60, 21], [58, 29], [61, 38], [59, 47], [61, 57], [45, 58], [47, 46], [45, 35], [40, 27], [33, 25], [27, 28], [22, 36], [23, 47], [21, 58]], ROCK[1]);
    }, "#0c0812");
    const facet = (p, c) => poly(p, c);
    facet([[6, 57], [8, 40], [14, 43], [13, 57]], ROCK[3]);
    facet([[8, 40], [6, 33], [11, 24], [18, 29], [14, 43]], ROCK[2]);
    facet([[11, 24], [10, 19], [18, 13], [24, 20], [18, 29]], ROCK[3]);
    facet([[18, 13], [22, 7], [30, 9], [24, 20]], ROCK[4]);
    facet([[30, 9], [36, 5], [43, 9], [38, 18], [28, 18]], ROCK[3]);
    facet([[43, 9], [50, 8], [53, 15], [45, 21], [38, 18]], ROCK[2]);
    facet([[53, 15], [60, 21], [58, 29], [49, 29], [45, 21]], ROCK[1]);
    facet([[58, 29], [61, 38], [59, 47], [53, 43], [49, 29]], ROCK[2]);
    facet([[53, 43], [59, 47], [61, 57], [54, 57]], ROCK[0]);
    for (const p of [[[22, 7], [24, 20], [18, 29], [14, 43], [13, 57]], [[36, 5], [38, 18], [45, 21], [49, 29], [53, 43], [54, 57]]]) path(p, ROCK[0]);
    for (const p of [[[10, 19], [18, 13], [22, 7], [30, 9], [36, 5]], [[14, 42], [19, 30], [24, 21]], [[39, 17], [44, 10]]]) path(p, ROCK[4]);
    // 内側を走る溶岩脈
    const vein = [[18, 57], [19, 49], [17, 44], [19, 36], [21, 31], [25, 24], [31, 22], [36, 21], [41, 23], [47, 30], [49, 37], [47, 44], [50, 50], [49, 57]];
    for (let i = 1; i < vein.length; i++) line(vein[i - 1][0], vein[i - 1][1], vein[i][0], vein[i][1], "#8c1418", 3);
    for (let i = 1; i < vein.length; i++) line(vein[i - 1][0], vein[i - 1][1], vein[i][0], vein[i][1], glow(i), 2);
    [[[19, 36], [13, 33], [11, 29]], [[31, 22], [30, 15], [33, 12]], [[47, 30], [54, 33], [55, 38]], [[17, 44], [11, 48], [10, 53]], [[50, 50], [57, 52]], [[41, 23], [43, 16], [48, 13]]].forEach((p, i) => path(p, glow(i * 2 + 3)));
    for (let i = 2; i < vein.length; i += 3) px(vein[i][0], vein[i][1], "#fff6a0");
    // 垂れる滴
    const d = t % 24;
    part(() => { if (d < 18) ell(34, 24 + d * d * 0.1, 1, 1 + (d > 8 ? 1 : 0), d < 9 ? "#ff8a1c" : "#ffd83c"); }, "#8c1418");
    if (d >= 18) for (let k = -1; k <= 1; k += 2) rect(34 + k * (d - 16), 56 - (23 - d), 2, 2, "#ffd83c");
    // 火の粉
    [[27, 0], [40, 17], [33, 31], [14, 9], [56, 40], [44, 25], [9, 36]].forEach(([x, o], i) => {
      const p = (t + o) % 48;
      const y = 53 - p * (i % 2 ? 0.75 : 0.9);
      part(() => rect(x + Math.sin(p * 0.3 + i) * 2, y, p < 30 ? 2 : 1, p < 30 ? 2 : 1, p < 16 ? "#fff07c" : p < 32 ? "#ff9a20" : "#f0461c"), "#6c1014");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lava_pillar_basalt_arch_16bit;
},
function(){
const bg_terracotta_rooftops_dusk_16bit = (() => {
  // 夕暮れの港町　12fps・48コマ
  const N = 48;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
  let cur = main;
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => tone(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) ? 0.3 : -0.3) / ramp.length);
  }

  function house(x, y, w, h, roof, wall, win, lit) {
    part(() => {
      rect(x, y, w, h, wall[1]);
      rect(x + w - 3, y, 3, h, wall[0]);
      rect(x, y, 1, h, wall[2]);
    }, "#3c1c2c");
    part(() => {
      poly([[x - 1, y], [x + 3, y - roof], [x + w - 4, y - roof], [x + w, y]], (u, v) => {
        if (v === y) return "#8c2c20";
        if ((u + (v & 1)) % 3 === 0) return "#a83c24";
        return v < y - roof + 2 ? "#ffa858" : (u > x + w - 5 ? "#c04c28" : "#e46c30");
      });
    }, "#3c1c2c");
    for (let i = 0; i < win.length; i++) {
      const [u, v] = win[i];
      const on = lit(i);
      rect(x + u, y + v, 3, 3, on ? "#ffe468" : "#5c2c48");
      px(x + u, y + v, on ? "#fffbe0" : "#8c5878");
      if (on) rect(x + u, y + v + 3, 3, 1, "#e48c38");
    }
  }
  function art(t, a) {
    const inside = (x, y) => {
      const cx = Math.max(10, Math.min(56, x)), cy = Math.max(10, Math.min(56, y));
      return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= 40;
    };
    const sky = ["#54348c", "#8c4494", "#c85484", "#f07068", "#ff9c58", "#ffc868"];
    part(() => {
      const g = vgrad(4, 29, sky);
      for (let y = 4; y <= 62; y++) for (let x = 4; x <= 62; x++) {
        if (!inside(x, y)) continue;
        px(x, y, y < 30 ? g(x, y) : y < 34 ? "#8c5890" : y < 40 ? "#6c4c8c" : "#4c3c74");
      }
    });
    // 沈む夕日
    ell(43, 27, 7, 7, (x, y) => y < 30 ? (y < 24 ? "#fff6c0" : "#ffe070") : null);
    for (const [x, y, w] of [[8, 12, 13], [22, 17, 8], [48, 10, 11], [33, 8, 6]]) {
      const d = Math.round(Math.sin(a + x) * 2);
      line(x + d, y, x + d + w, y, "#f8a0a0"); line(x + d + 3, y - 1, x + d + w - 3, y - 1, "#ffd0b8");
    }
    // 岬と海のきらめき
    poly([[4, 30], [4, 24], [10, 22], [16, 26], [24, 27], [30, 30]], "#6c346c");
    line(31, 30, 62, 30, "#ffc888");
    for (let i = 0; i < 22; i++) {
      const y = 32 + (i * 3) % 9;
      const x = 32 + (i * 13) % 29;
      const p = (t + i * 7) % 24;
      if (p < 12) line(x, y, x + (p < 6 ? 3 : 1), y, Math.abs(x - 43) < 8 ? "#ffe890" : "#f0a0a8");
    }
    for (let y = 31; y < 41; y += 2) line(40 - (y - 31) / 3, y, 46 + (y - 31) / 3 + Math.round(Math.sin(a * 2 + y)), y, "#ffb060");
    // 帆船
    const sx = 55 + Math.round(Math.sin(a) * 2);
    poly([[sx, 26], [sx, 33], [sx - 5, 33]], "#fff0e0");
    rect(sx - 5, 34, 9, 2, "#3c1c2c");
    // 鳥
    const f = Math.floor(t / 6) % 2;
    for (const [x, y] of [[19, 10], [27, 13]]) { px(x, y, K); px(x - 1, y - 1 + f, K); px(x - 2, y - 1 + f * 2, K); px(x + 1, y - 1 + f, K); px(x + 2, y - 1 + f * 2, K); }
    const cream = ["#b87c68", "#f0c494", "#ffe4bc"], pink = ["#a4545c", "#e48c78", "#ffb498"], white = ["#b48c98", "#f4dccc", "#fff4e4"], ochre = ["#a4602c", "#e4a448", "#ffcc70"];
    const lit = off => i => ((t + off + i * 11) % 48) < 34;
    // 塔
    house(10, 30, 9, 16, 9, white, [[3, 3]], lit(20));
    house(21, 40, 12, 8, 5, pink, [[2, 2], [7, 2]], lit(3));
    house(36, 43, 11, 8, 4, ochre, [[4, 2]], lit(30));
    house(49, 41, 13, 10, 6, cream, [[2, 2], [8, 2]], lit(14));
    house(5, 49, 14, 11, 6, ochre, [[2, 3], [8, 3]], lit(40));
    house(25, 51, 15, 10, 7, cream, [[2, 3], [9, 3]], lit(25));
    house(45, 54, 16, 8, 6, pink, [[3, 3], [10, 3]], lit(8));
    part(() => { rect(19, 56, 5, 6, "#2c5848"); ell(21, 55, 2, 5, "#3c7454"); }, "#14282c");
    part(() => { ell(42, 56, 2, 6, "#3c7454"); }, "#14282c");
    px(21, 51, "#6cac74"); px(41, 51, "#6cac74");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_terracotta_rooftops_dusk_16bit;
},
function(){
const origami_paper_boat_race_16bit = (() => {
  // 折り紙ボート競走　12fps・48コマ
  const N = 48;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
  let cur = main;
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); }
      if (w > 2) { px(x + 1, y + 1, c); px(x - 1, y, c); px(x, y - 1, c); }
    }
  }

  function boat(x, y, c, bob) {
    y += bob;
    // 水面の影と波
    line(x - 13, y + 8, x + 11, y + 8, "#1c5cac", 2);
    part(() => poly([[x - 2, y - 14], [x + 8, y], [x - 11, y]], (u, v) => u < x - 2 ? c[3] : c[2]));
    line(x - 2, y - 13, x - 2, y - 1, c[4]);
    part(() => poly([[x - 14, y - 3], [x - 6, y + 1], [x + 4, y + 1], [x + 14, y - 4], [x + 8, y + 7], [x - 8, y + 7]], (u, v) => v > y + 4 ? c[0] : u < x ? c[2] : c[1]));
    line(x - 13, y - 2, x - 6, y + 2, c[4]);
    line(x - 6, y + 2, x + 4, y + 2, c[3]);
    line(x + 5, y + 1, x + 12, y - 2, c[3]);
    line(x - 1, y + 2, x - 7, y + 6, c[0]);
  }
  function art(t, a) {
    // 水路（木の縁つき）
    part(() => rect(5, 13, 58, 49, "#b07438"), "#3c2010");
    rect(5, 13, 58, 2, "#e8b470"); rect(5, 60, 58, 2, "#7c4820");
    part(() => rect(7, 17, 54, 41, (x, y) => y < 20 ? "#246cb8" : y < 37 ? "#3c9cdc" : "#44a8e4"), "#14447c");
    for (let x = 14; x < 60; x += 12) { line(x, 13, x, 16, "#8c5428"); line(x - 6, 59, x - 6, 61, "#5c3418"); }
    for (let x = 8; x < 60; x += 5) { rect(x, 37, 3, 1, "#ffffff"); }
    for (let i = 0; i < 15; i++) {
      const y = 20 + (i * 11) % 36;
      const x = 8 + ((i * 17 - t * (i % 2 ? 1 : 2)) % 48 + 48) % 48;
      line(x, y, x + 3, y, "#8cd4f8"); px(x + 4, y + 1, "#8cd4f8");
    }
    const r = Math.sin(a), y = -r;
    const rx = Math.round(33 + r * 9), yx = Math.round(33 + y * 9);
    // ゴール旗
    for (let j = 0; j < 40; j += 3) rect(57, 18 + j, 3, 3, (j / 3) % 2 ? "#ffffff" : "#342c48");
    // 航跡
    const wake = (x, v) => {
      for (let k = 0; k < 3; k++) {
        const d = 14 + ((t + k * 4) % 12);
        if (x - d < 8) continue;
        arc(x - d + 4, v + 4, 4, 2 + k, 2.2, 4.1, "#d8f4ff");
      }
    };
    wake(rx, 28);
    boat(rx, 28, ["#8c141c", "#c4242c", "#ec3c3c", "#ff7860", "#ffc0a8"], Math.round(Math.sin(a * 3)));
    wake(yx, 47);
    boat(yx, 47, ["#a4680c", "#e09c10", "#ffc820", "#ffe458", "#fff8b8"], Math.round(Math.sin(a * 3 + 2)));
    // 風の筋
    const gust = (yy, p) => {
      if (p > 0.75) return;
      const x = 7 + p * 28;
      part(() => { line(x, yy, x + 9, yy, "#ffffff"); arc(x + 9, yy - 2, 2, 2, -2.6, 1.57, "#ffffff"); }, "#2c70b0");
    };
    gust(9, (t / 24) % 1);
    gust(23, (t / 24 + 0.5) % 1);
    gust(42, (t / 24 + 0.25) % 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return origami_paper_boat_race_16bit;
},
function(){
const electric_window_exhaust_fan_16bit = (() => {
  // ツイン換気扇　12fps・24コマ
  const N = 24;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
  let cur = main;
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); }
      if (w > 2) { px(x + 1, y + 1, c); px(x - 1, y, c); px(x, y - 1, c); }
    }
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }

  function art(t, a) {
    const ALU = ["#6c7490", "#98a4bc", "#c4ccdc", "#e8ecf6", "#ffffff"];
    // 窓枠
    part(() => rect(4, 7, 59, 43, "#8c94ac"));
    rect(4, 7, 59, 2, "#c4ccdc"); rect(4, 48, 59, 2, "#5c6480");
    // 本体
    part(() => {
      rect(7, 11, 54, 35, (x, y) => y < 13 ? ALU[4] : y > 43 ? ALU[2] : x > 57 ? ALU[2] : ALU[3]);
      px(7, 11, "#8c94ac"); px(60, 11, "#8c94ac"); px(7, 45, "#8c94ac"); px(60, 45, "#8c94ac");
    });
    [[20, 1], [47, 1]].forEach(([cx, dir], n) => {
      part(() => ell(cx, 27, 12, 12, (x, y) => (x - cx) + (y - 27) < 0 ? "#2c344c" : "#414c68"));
      const spin = t * Math.PI / 10 * dir + n * 0.4;
      for (let k = 0; k < 5; k++) {
        const q = spin + k * Math.PI * 2 / 5;
        const P = (r, d) => [cx + Math.cos(q + d) * r, 27 + Math.sin(q + d) * r];
        part(() => poly([P(2, -0.5), P(8, -0.5), P(11, -0.1), P(11, 0.35), P(8, 0.6), P(2, 0.6)], k % 2 ? "#64c4ec" : "#84d8f8"), "#1c6c9c");
        line(...P(4, -0.2), ...P(10, -0.1), "#e4faff");
      }
      // 保護格子
      arc(cx, 27, 8, 8, 0, Math.PI * 2, "#c4ccdc");
      arc(cx, 27, 12, 12, 0, Math.PI * 2, "#98a4bc");
      arc(cx, 27, 13, 13, 3.0, 5.0, "#ffffff");
      line(cx - 12, 27, cx + 12, 27, "#c4ccdc");
      line(cx, 15, cx, 39, "#c4ccdc");
      part(() => ell(cx, 27, 3, 3, ball(cx, 27, 3.5, 3.5, ALU)));
    });
    // 操作ランプと引き紐
    rect(32, 42, 4, 2, t % 12 < 8 ? "#44e078" : "#1c9850");
    for (const [x, y] of [[9, 13], [58, 13], [9, 43], [58, 43]]) { px(x, y, "#6c7490"); px(x, y - 1, "#ffffff"); }
    const sw = Math.round(Math.sin(a));
    line(60, 45, 60 + sw, 55, "#5c6480");
    part(() => ell(60 + sw, 56, 1, 2, "#e43c40"));
    // 爽やかな風
    [[10, 0], [22, 5], [34, 9], [46, 3]].forEach(([x, o], i) => {
      const p = ((t + o) % 12) / 12;
      const y = 51 + p * 5;
      part(() => {
        for (let k = 0; k < 7; k++) {
          const u = x + k + p * (i - 1.5) * 3, v = y + k * 0.35 + Math.sin(k * 0.9 - a * 2) * 1.2;
          rect(u, v, 2, 2, k < 4 ? "#ffffff" : "#b4ecff");
        }
      }, "#3c94c4");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_window_exhaust_fan_16bit;
},
function(){
const wax_pastel_scraper_comb_16bit = (() => {
  // 木製の模様くし　12fps・48コマ
  const N = 48;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
  let cur = main;
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function spark(x, y, r, c = "#ffd94a", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) === r ? c : W;
        px(x + k, y, col); px(x, y + k, col);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }

  const WOOD = ["#7c4418", "#a86428", "#cc8838", "#e8ac58", "#fcd088"];
  function art(t, a) {
    const ang = Math.sin(a) * 0.1;
    const R = (x, y) => rot(34 + (x - 34) * 0.92, 33 + (y - 34) * 0.92, 34, 33, ang);
    const pts = [];
    // 上：波型
    for (let x = 14; x <= 54; x++) pts.push([x, 11 - Math.abs(Math.sin((x - 14) * Math.PI / 8)) * 5 + 1]);
    // 右：ギザギザ
    for (let k = 0; k < 5; k++) pts.push([56, 14 + k * 8], [62, 18 + k * 8]);
    pts.push([56, 54]);
    // 下：細歯
    for (let k = 0; k < 10; k++) { const x = 54 - k * 4; pts.push([x, 56], [x, 62], [x - 2, 62], [x - 2, 56]); }
    pts.push([14, 56]);
    // 左：角歯
    for (let k = 0; k < 4; k++) { const y = 54 - k * 11; pts.push([12, y], [6, y], [6, y - 5], [12, y - 5]); }
    pts.push([12, 11]);
    const poly2 = pts.map(q => R(q[0], q[1]));
    part(() => poly(poly2.map(q => [q[0] + 1, q[1] + 2]), WOOD[0]));
    part(() => poly(poly2, (x, y) => (x + y < 44) ? WOOD[3] : (x + y > 92) ? WOOD[1] : WOOD[2]), WOOD[0]);
    // 面取りと木目
    for (let i = 0; i < 4; i++) {
      const p = [];
      for (let x = 14; x <= 54; x += 4) p.push(R(x, 19 + i * 10 + Math.sin(x * 0.17 + i * 2) * 2.5));
      path(p, WOOD[1]);
      path(p.map(q => [q[0], q[1] + 1]), WOOD[3]);
    }
    const knot = R(44, 43);
    ell(knot[0], knot[1], 4, 2, WOOD[1]); ell(knot[0], knot[1], 2, 1, WOOD[0]);
    path([R(14, 14), R(54, 14)], WOOD[4]); path([R(14, 14), R(14, 52)], WOOD[4]);
    path([R(14, 54), R(54, 54), R(54, 16)], WOOD[1]);
    // 持ち穴
    const h = R(34, 22);
    part(() => ell(h[0], h[1], 5, 3, "#5c2c10"), WOOD[4]);
    ell(h[0], h[1] + 1, 3, 1, "#8c4c1c");
    // クレヨンの削りかす
    const wax = [["#e43c48", 17, 9], ["#ffcc20", 34, 7], ["#3c8cec", 59, 34], ["#44b85c", 29, 59], ["#a45cd4", 9, 37]];
    wax.forEach(([c, x, y]) => {
      const p = R(x, y);
      rect(p[0] - 1, p[1], 3, 2, c); px(p[0] + 2, p[1] + 1, c);
    });
    path([R(20, 34), R(25, 31), R(30, 34), R(35, 31)], "#e43c48", 2);
    path([R(19, 46), R(24, 44), R(29, 46), R(34, 44)], "#3c8cec", 2);
    // 光沢が走る
    const s = (t * 2.5) - 20;
    for (let v = 14; v <= 54; v++) {
      const u = s + 54 - v * 0.7;
      if (u >= 15 && u <= 52) { px(...R(u, v), "#fff4c8"); px(...R(u + 1, v), "#fcd088"); }
    }
    [[10, 11], [62, 18], [52, 62]].forEach(([x, y], i) => {
      const p = (t - i * 14 + 48) % 48;
      const q = R(x, y);
      spark(q[0], q[1], p < 8 ? [1, 2, 2, 3, 3, 2, 1, 1][p] : 0, "#ffd94a");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wax_pastel_scraper_comb_16bit;
},
function(){
const nursery_changing_table_16bit = (() => {
  // おむつ替え台　12fps・24コマ
  const N = 24;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
  let cur = main;
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function cyl(x0, x1, ramp) {
    return x => tone(ramp, Math.cos(((x - x0) / (x1 - x0) - 0.34) * 2.5));
  }
  function vcyl(y0, y1, ramp) {
    return (x, y) => tone(ramp, Math.cos(((y - y0) / (y1 - y0) - 0.3) * 2.4));
  }

  const WD = ["#9c8cac", "#c8bcd4", "#e8e0ec", "#faf6fc", "#ffffff"];
  function basket(x) {
    part(() => poly([[x, 43], [x + 19, 43], [x + 17, 53], [x + 2, 53]], (u, v) => {
      const k = (Math.floor((u - x) / 3) + Math.floor((v - 43) / 2)) & 1;
      return u > x + 15 ? (k ? "#8c5820" : "#a86c28") : k ? "#c88c3c" : "#ecb864";
    }), "#4c2c10");
    part(() => rect(x - 1, 42, 22, 2, (u, v) => (u & 2) ? "#f4cc80" : "#b87c30"), "#4c2c10");
    rect(x + 7, 46, 6, 2, "#4c2c10");
  }
  function art(t, a) {
    const b = Math.abs(Math.sin(a));
    // 脚
    for (const x of [7, 57]) part(() => rect(x, 24, 4, 38, cyl(x, x + 3, WD)));
    // かご（中の布とおもちゃ）
    part(() => { rect(14, 38, 7, 5, "#8cd0f4"); rect(21, 39, 6, 4, "#ffd4e0"); }, "#4c3c60");
    line(14, 40, 20, 40, "#ffffff");
    part(() => { ell(46, 40, 4, 4, "#ffd83c"); ell(52, 41, 3, 3, "#78d498"); }, "#4c3c60");
    px(45, 38, "#fff8b0"); px(51, 39, "#d4ffe0");
    basket(13);
    basket(36);
    part(() => rect(10, 54, 48, 3, vcyl(54, 57, WD)));
    // 天板と柵
    part(() => rect(5, 31, 58, 5, vcyl(31, 36, WD)));
    for (let x = 16; x < 56; x += 13) px(x, 33, "#9c8cac");
    for (const x of [5, 59]) part(() => { rect(x, 17, 4, 15, cyl(x, x + 3, WD)); ell(x + 2, 16, 2, 2, WD[3]); });
    part(() => rect(9, 20, 50, 2, WD[3]));
    for (let x = 14; x < 56; x += 7) part(() => rect(x, 22, 2, 5, WD[2]));
    // 水玉マット
    part(() => {
      rect(10, 25, 48, 6, (x, y) => y < 27 ? "#d4f4ec" : y > 29 ? "#84c8c0" : "#ace4dc");
      px(10, 25, null);
    }, "#2c6470");
    for (let x = 13; x < 56; x += 6) { rect(x, 26, 2, 2, "#ffffff"); px(x + 3, 29, "#ffffff"); }
    // ふんわりクッション
    const sq = Math.round((1 - b) * 2);
    const top = 10 + Math.round((1 - b) * 3);
    part(() => {
      const c = ball(22, (top + 24) / 2, 15, 10, ["#d4607c", "#f488a0", "#ffacbc", "#ffd0d8", "#fff0f0"]);
      ell(22, (top + 24) / 2, 10 + sq, (24 - top) / 2, c);
      for (const [x, y] of [[12 - sq, top + 2], [32 + sq, top + 2], [12 - sq, 23], [32 + sq, 23]]) ell(x, y, 2, 2, c);
    }, "#7c2c4c");
    const m = Math.round((top + 24) / 2);
    px(22, m, "#a8385c"); px(23, m, "#a8385c"); px(21, m - 1, "#fff0f0"); px(24, m - 1, "#fff0f0"); px(21, m + 1, "#fff0f0"); px(24, m + 1, "#fff0f0");
    // ぬいぐるみ
    part(() => { ell(43, 14, 2, 2, "#c8884c"); ell(51, 14, 2, 2, "#c8884c"); ell(47, 18, 5, 4, ball(47, 18, 6, 5, ["#8c5428", "#c8884c", "#e8b070", "#ffd8a0"])); ell(47, 23, 4, 3, "#c8884c"); }, "#4c2810");
    px(45, 17, K); px(49, 17, K); ell(47, 20, 2, 1, "#fff0d0"); px(47, 19, K);
    // 安心のハート
    [[34, 0], [56, 12]].forEach(([x, o]) => {
      const p = ((t + o) % 24) / 24;
      const y = 14 - p * 8;
      const u = Math.round(x + Math.sin(p * 6) * 2);
      part(() => {
        rect(u - 2, y - 1, 2, 2, "#ff7c9c"); rect(u + 1, y - 1, 2, 2, "#ff7c9c");
        rect(u - 2, y + 1, 5, 1, "#ff7c9c"); rect(u - 1, y + 2, 3, 1, "#e85478"); px(u, y + 3, "#e85478"); px(u, y, "#ff7c9c");
      }, "#7c2c4c");
      px(u - 2, y - 1, "#ffd0d8");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nursery_changing_table_16bit;
},
function(){
const radar_speed_gun_16bit = (() => {
  // スピードガン　12fps・24コマ
  const N = 24;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
  let cur = main;
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); }
      if (w > 2) { px(x + 1, y + 1, c); px(x - 1, y, c); px(x, y - 1, c); }
    }
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function vcyl(y0, y1, ramp) {
    return (x, y) => tone(ramp, Math.cos(((y - y0) / (y1 - y0) - 0.3) * 2.4));
  }

  const BL = ["#142864", "#1c449c", "#2868d0", "#4494f4", "#a8dcff"];
  function art(t, a) {
    // 握り手
    part(() => poly([[15, 34], [28, 35], [24, 58], [21, 61], [11, 60], [10, 55]], (x, y) => x < 15 + (60 - y) * 0.15 ? BL[3] : x < 21 + (60 - y) * 0.15 ? BL[2] : BL[1]));
    for (let k = 0; k < 6; k++) line(14 - k * 0.6, 43 + k * 3, 20 - k * 0.6, 44 + k * 3, BL[0]);
    part(() => rect(9, 59, 15, 3, (x) => x < 15 ? "#68708c" : "#40445c"));
    // 引き金
    const pull = (t % 12) < 4 ? 2 : 0;
    part(() => arc(29, 39, 7, 7, 0.1, 2.3, "#40445c", 2));
    part(() => poly([[28 - pull, 36], [32 - pull, 36], [30 - pull, 43], [28 - pull, 42]], "#f45c34"));
    // 本体
    part(() => poly([[6, 17], [10, 13], [32, 13], [38, 18], [38, 33], [32, 36], [9, 36], [6, 31]], vcyl(13, 36, BL)));
    line(10, 16, 32, 16, "#d4f0ff");
    line(9, 33, 34, 33, BL[0]);
    // 円錐の送信口
    part(() => poly([[37, 19], [47, 11], [47, 39], [37, 31]], vcyl(11, 39, ["#343c58", "#58607c", "#8890ac", "#bcc4d8", "#f0f4ff"])));
    part(() => ell(47, 25, 3, 14, vcyl(11, 39, BL)));
    ell(47, 25, 1, 10, "#141c38");
    px(47, 25, "#ff5c44"); px(47, 24, "#ff9c84");
    // 後部画面の計測バー
    part(() => rect(10, 19, 16, 11, "#143c34"), "#d4f0ff");
    for (let i = 0; i < 6; i++) {
      const h = 2 + ((i * 3 + Math.floor(t / 3)) % 7);
      rect(11 + i * 2.5, 28 - h, 2, h + 1, h > 5 ? "#f4f86c" : "#5cf49c");
    }
    for (const y of [21, 25, 29]) { rect(29, y, 4, 2, "#142864"); px(29, y, "#a8dcff"); }
    part(() => rect(14, 9, 12, 4, (x, y) => y < 11 ? "#ffb04c" : "#e4701c"));
    part(() => ell(34, 25, 2, 2, t % 12 < 6 ? "#ff5c44" : "#a82820"));
    // 測定波
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24;
      const r = 6 + p * 12;
      const span = 0.95 - p * 0.15;
      part(() => arc(45, 25, r, r * 1.25, -span, span, p < 0.6 ? "#ffffff" : "#c4e8ff", p < 0.7 ? 2 : 1), "#3c64a8");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return radar_speed_gun_16bit;
},
function(){
const fresnel_lens_focus_16bit = (() => {
  // フレネルレンズ　12fps・48コマ
  const N = 48;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
  let cur = main;
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); }
      if (w > 2) { px(x + 1, y + 1, c); px(x - 1, y, c); px(x, y - 1, c); }
    }
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function vcyl(y0, y1, ramp) {
    return (x, y) => tone(ramp, Math.cos(((y - y0) / (y1 - y0) - 0.3) * 2.4));
  }
  function spark(x, y, r, c = "#ffd94a", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) === r ? c : W;
        px(x + k, y, col); px(x, y + k, col);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }

  function art(t, a) {
    const fx = 55, fy = 34;
    const ys = [13, 23, 34, 45, 55];
    // 背後の平行光
    ys.forEach((y, i) => {
      part(() => line(5, y, 22, y, "#ffd23c", 2), "#a86410");
      for (let x = 5; x < 22; x++) if (((x - t / 2 - i * 3) % 8 + 8) % 8 < 3) px(x, y, "#fff8c0");
    });
    // 枠
    part(() => ell(26, 34, 15, 29, vcyl(5, 63, ["#3c4464", "#64709c", "#94a0c8", "#dce4f8"])));
    part(() => ell(26, 34, 12, 26, (x, y) => (x - 26) * 2 + (y - 34) < -14 ? "#e4faff" : (x - 26) * 2 + (y - 34) > 22 ? "#84c4e8" : "#b8e8fc"), "#2c5c88");
    // 同心円の段差
    for (let k = 1; k <= 5; k++) {
      const rx = k * 2.1, ry = k * 4.6;
      arc(26, 34, rx, ry, 0, Math.PI * 2, "#68a8d8");
      arc(27, 34, rx, ry, 2.2, 4.4, "#ffffff");
    }
    ell(26, 34, 1, 2, "#ffffff");
    const sweep = (t % 48) * 2 - 20;
    for (let y = 12; y <= 56; y++) {
      const x = sweep + 40 - y * 0.6;
      const u = (x - 26) / 11, v = (y - 34) / 25;
      if (u * u + v * v < 1) { px(x, y, "#ffffff"); px(x + 1, y, "#ffffff"); }
    }
    // 収束する光線
    ys.forEach((y, i) => {
      part(() => line(30, y, fx, fy, "#ffe45c"), "#c87c14");
      for (let k = 0; k < 2; k++) {
        const p = ((t / 16) + k / 2 + i * 0.1) % 1;
        const x = 30 + (fx - 30) * p, v = y + (fy - y) * p;
        rect(x, v, 2, 1, "#ffffff");
      }
    });
    // 焦点のきらめき
    const r = 6 + Math.round(Math.sin(a * 3) * 1.4);
    part(() => ell(fx, fy, 4, 4, (x, y) => Math.abs(x - fx) + Math.abs(y - fy) < 3 ? "#fffef0" : "#ffd23c"), "#c8500c");
    spark(fx, fy, r, "#ff9c1c", "#c8500c");
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const d = 4 + (Math.floor(t / 3) % 3);
      px(fx + dx * d, fy + dy * d, "#ff9c1c"); px(fx + dx * (d + 1), fy + dy * (d + 1), "#ffd23c");
    }
    // 支え
    part(() => { rect(25, 60, 3, 2, "#64709c"); rect(18, 61, 17, 2, "#94a0c8"); });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fresnel_lens_focus_16bit;
},
function(){
const esophagus_swallow_tube_16bit = (() => {
  // 食道のぜん動　12fps・24コマ
  const N = 24;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
  let cur = main;
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }

  function art(t, a) {
    const yb = 7 + (t / 24) * 52;
    const g = (d, s) => Math.exp(-d * d / s);
    const width = y => {
      let w = 6;
      for (const o of [-52, 0, 52]) w += 7 * g(y - yb - o, 34) - 5 * g(y - yb - o + 11, 14);
      return w;
    };
    part(() => {
      for (let y = 7; y <= 59; y++) {
        const w = width(y), th = 9;
        for (let x = Math.round(34 - w - th); x <= Math.round(34 + w + th); x++) {
          const d = x - 34, e = Math.abs(d) - w;
          let c;
          if (e <= 0) c = e > -2 ? "#8c1c44" : "#6c1438";
          else if (e <= 2) c = d < 0 ? "#ffd4d4" : "#f49cac";
          else if (e > th - 2) c = d < 0 ? "#f48498" : "#a83858";
          else c = d < 0 ? "#ff9cac" : "#e46880";
          px(x, y, c);
        }
      }
    }, "#4c0c28");
    // 筋肉の輪
    for (let y = 10; y <= 57; y += 4) {
      const w = width(y);
      const squeeze = width(y) < 4;
      for (const s of [-1, 1]) {
        line(34 + s * (w + 3), y, 34 + s * (w + 6), y + 1, squeeze ? "#8c1c44" : "#c84868");
        px(34 + s * (w + 4), y - 1, "#ffc0c8");
      }
    }
    // 中のひだ
    for (let y = 10; y <= 57; y += 2) if (width(y) > 4) { px(34 - 2, y, "#8c1c44"); px(34 + 3, y + 1, "#8c1c44"); }
    // 食べ物の塊
    for (const o of [-52, 0, 52]) {
      const y = yb + o;
      if (y < 10 || y > 56) continue;
      const k = Math.min(1, (y - 8) / 8, (58 - y) / 8);
      const rx = 9 * k + 1, ry = 7 * k + 1;
      part(() => ell(34, y, rx, ry, ball(34, y, rx + 1, ry + 1, ["#5c3410", "#8c5c1c", "#bc8c30", "#e0b84c", "#fcea94"])), "#3c1c08");
      if (k > 0.7) {
        rect(30, y - 3, 2, 2, "#fff6c0"); rect(36, y + 1, 2, 2, "#74a830"); px(32, y + 3, "#e45c2c"); px(38, y - 2, "#e45c2c");
      }
    }
    // 上下の開口
    part(() => ell(34, 7, 15, 2, "#f48498"), "#4c0c28");
    ell(34, 7, 8, 1, "#6c1438");
    part(() => ell(34, 59, 17, 2, "#c84868"), "#4c0c28");
    ell(34, 59, 7, 1, "#6c1438");
    // 進む向きの矢印
    const d = Math.floor(t / 3) % 4;
    for (const x of [8, 59]) {
      for (let k = 0; k < 2; k++) {
        const y = 22 + k * 14 + d * 2;
        part(() => { line(x - 3, y, x, y + 3, "#ffd23c", 2); line(x + 3, y, x, y + 3, "#ffd23c", 2); });
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return esophagus_swallow_tube_16bit;
},
function(){
const biohazard_autoclave_bag_16bit = (() => {
  // 滅菌インジケータ帯　12fps・48コマ
  const N = 48;
  const S = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S);
  const memo = {};
  let cur = main;
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      const e = rgb(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!temp[i] && i % S > 0 && i % S < S - 1 && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (temp[i]) main[i] = temp[i];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) {
        const a = Math.round(x), b = Math.round(y);
        px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c);
      } else {
        const r = w / 2;
        for (let v = Math.ceil(y - r); v <= y + r; v++) {
          for (let u = Math.ceil(x - r); u <= x + r; u++) if ((u - x) * (u - x) + (v - y) * (v - y) <= r * r) px(u, v, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); }
      if (w > 2) { px(x + 1, y + 1, c); px(x - 1, y, c); px(x, y - 1, c); }
    }
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }

  const PALE = ["#d8c49c", "#c4a070", "#b88c5c", "#94603c", "#6c3c20"];
  function art(t, a) {
    const level = x => {
      // 先端側から順に色づき、最後に戻る
      const start = (60 - x) * 0.5 - 8;
      let v = (t - start) / 3;
      if (t > 40) v = Math.min(v, (48 - t) / 2);
      return Math.max(0, Math.min(4, Math.floor(v)));
    };
    // ロール側面の厚み
    part(() => ell(30, 29, 20, 20, (x, y) => y > 38 ? "#b4b0c4" : "#d4d0e0"));
    // ロール正面
    part(() => ell(25, 29, 20, 20, ball(25, 29, 29, 29, ["#c4c0d4", "#dcd8e8", "#f0eef8", "#fffefd"])));
    // 正面の斜め縞
    for (let y = 9; y <= 49; y++) for (let x = 5; x <= 45; x++) {
      const d = Math.hypot(x - 25, y - 29);
      if (d > 11 && d < 19 && (x + y + 40) % 9 < 3) px(x, y, x + y < 46 ? "#e4d4b4" : "#c8ac80");
    }
    arc(25, 29, 19, 19, 0, Math.PI * 2, "#d8d4e4");
    arc(25, 29, 17, 17, 3.4, 4.6, "#ffffff", 2);
    // 紙の芯
    part(() => ell(25, 29, 9, 9, (x, y) => x + y < 51 ? "#a46c34" : "#d49c5c"), "#5c3818");
    ell(26, 30, 6, 6, "#5c3c2c");
    ell(28, 31, 4, 4, "#382438");
    // 引き出したテープ
    part(() => poly([[18, 46], [30, 49], [42, 47], [63, 45], [60, 48], [63, 51], [60, 54], [63, 58], [42, 60], [30, 61], [20, 58]], (x, y) => x < 24 ? "#dcd8e8" : "#fbf9ff"), "#4c4468");
    for (let x = 26; x <= 56; x += 8) {
      const c = PALE[level(x)];
      const y = x < 40 ? 50 : 48;
      poly([[x + 4, y], [x + 7, y], [x + 2, y + 9], [x - 1, y + 9]], c);
      line(x + 4, y, x - 1, y + 9, level(x) > 2 ? "#b88c5c" : "#f4ecd8");
    }
    line(30, 60, 60, 57, "#c4c0d4");
    line(30, 49, 62, 46, "#ffffff");
    // 熱の揺らぎ
    if (t < 40) {
      for (let k = 0; k < 3; k++) {
        const x = 47 + k * 6;
        const p = ((t + k * 4) % 12);
        part(() => {
          for (let j = 0; j < 8; j++) rect(x + Math.sin(j * 0.9 - a * 4 + k) * 1.5, 41 - j - p * 0.5, 2, 1, j < 4 ? "#ff7c3c" : "#ffb45c");
        }, "#8c2c14");
      }
    }
    // 完了サイン
    if (t >= 28 && t < 44) {
      const s = Math.min(3, t - 27);
      part(() => ell(54, 14, 5 + s, 5 + s, ball(54, 14, 10, 10, ["#14703c", "#24a454", "#4ccc74", "#a4f4b8"])));
      line(50, 14, 53, 17, "#ffffff", 2); line(53, 17, 58, 10, "#ffffff", 2);
    } else {
      part(() => ell(54, 14, 7, 7, "#d4d0e0"), "#4c4468");
      line(54, 14, 54, 10, "#4c4468"); line(54, 14, 54 + Math.round(Math.cos(a * 2) * 3), 14 + Math.round(Math.sin(a * 2) * 3), "#e4482c");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    main.fill(0); cur = main;
    art(t, t / N * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return biohazard_autoclave_bag_16bit;
}
]);
