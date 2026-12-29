window.pixelBatch("7561-16bit",[
function(){
const pedestrian_underpass_arch_16bit = (() => {
  // タイル壁と丸灯が並ぶ地下歩道の入口階段　12fps・48コマ
  const N = 68, OUT = 72;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = OUT;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(OUT, OUT);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const TILE = ["#a98a62", "#cdb083", "#e8d1a0", "#f8e8bc", "#fff6da"];
  const art = (t) => {
    const g = (1 - Math.cos(t / 24 * Math.PI * 2)) / 2, run = Math.floor(t / 4) % 6;
    part(() => rect(7, 19, 54, 39, TILE[2]));
    for (let y = 19; y < 58; y++) {
      for (let x = 7; x < 61; x++) {
        const row = Math.floor((y - 19) / 5);
        if ((y - 19) % 5 === 4 || (x + (row % 2) * 4) % 8 === 0) px(x, y, TILE[0]);
        else if ((y - 19) % 5 === 0) px(x, y, x < 34 ? TILE[4] : TILE[3]);
        else if (x > 50) px(x, y, TILE[1]);
      }
    }
    part(() => rr(5, 13, 58, 8, 2, vgrad(13, 20, BLUE.slice(0, 4))));
    rect(7, 14, 54, 1, BLUE[4]);
    part(() => { oval(34, 31, 16, 8, TILE[3]); rect(18, 31, 33, 26, TILE[3]); });
    part(() => { oval(34, 33, 13, 8, "#2a2440"); rect(21, 33, 27, 24, "#2a2440"); }, "#6e5238");
    const steps = [[30, 41, 8], [27, 44, 9.5], [25, 47, 11], [23, 50, 12], [22, 54, 13]];
    for (let i = 0; i < steps.length; i++) {
      const y = steps[i][1], hw = steps[i][2];
      const x = Math.round(34 - hw), w = Math.round(hw * 2);
      rect(x, y, w, 4, ["#3a3454", "#4b4566", "#5f5978", "#77718c", "#928c a4".replace(" ", "")][i]);
      rect(x, y, w, 1, run === i ? "#fff6c8" : ["#8f7a78", "#a89078", "#c2a878", "#dcc488", "#f0dc9c"][i]);
    }
    const moth = t / 48 * Math.PI * 2;
    part(() => oval(34, 29, 3.5, 2, g > 0.5 ? "#fff6c8" : "#ffd96a"), "#8a6a30");
    for (let k = -2; k <= 2; k++) if ((k + 5) % 2 === 0 || g > 0.6) px(34 + k * 4, 33 + Math.abs(k), "#ffd96a");
    for (const d of [-1, 1]) {
      part(() => {
        line(34 + d * 13, 45, 34 + d * 7, 37, BLUE[d < 0 ? 3 : 2], 2);
        line(34 + d * 13, 45, 34 + d * 15, 52, BLUE[d < 0 ? 3 : 2], 2);
        line(34 + d * 13, 45, 34 + d * 13, 53, BLUE[1]);
        line(34 + d * 7, 37, 34 + d * 7, 42, BLUE[1]);
      });
    }
    part(() => rr(4, 57, 60, 6, 2, vgrad(57, 62, SIL.slice(0, 4))));
    for (let x = 12; x < 60; x += 9) line(x, 58, x - 1, 61, SIL[0]);
    part(() => rect(32, 11, 5, 3, DARK[2]));
    part(() => oval(34, 8, 4.5, 4.5, ball(33, 7, 6, 6, ["#f2a830", "#ffd24d", "#ffec8f", "#fffce6"])), "#6e3a14");
    for (let k = 0; k < 5; k++) {
      const a = Math.PI * (1 + k / 4), r0 = 6.5 + g, r1 = 8 + 3.5 * g;
      line(34 + Math.cos(a) * r0, 8 + Math.sin(a) * r0, 34 + Math.cos(a) * r1, 8 + Math.sin(a) * r1, "#ffc23a");
    }
    part(() => { const mx = 34 + Math.cos(moth) * 11, my = 9 + Math.sin(moth * 2) * 3; rect(mx - 2, my - (t % 4 < 2 ? 2 : 0), 2, 2, W); rect(mx + 1, my - (t % 4 < 2 ? 2 : 0), 2, 2, W); rect(mx, my - 1, 1, 3, DARK[3]); });
    for (const x of [13, 55]) {
      part(() => oval(x, 27, 2.5, 3, g > 0.5 ? "#fff6c8" : "#ffd24d"), "#6e3a14");
      rect(x - 1, 23, 3, 1, DARK[2]);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + 2) * OUT + 2);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pedestrian_underpass_arch_16bit;
},
function(){
const karst_limestone_pavement_16bit = (() => {
  // 深い割れ目が格子状に刻まれた石灰岩盤　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const LIME = ["#8f93a8", "#b4b8c6", "#d5d8de", "#eceee8", "#fffef4"];
  function P(u, v) {
    const x = (1 - v) * (14 + u * 42) + v * (5 + u * 58);
    const y = (1 - v) * (23 - u * 2) + v * (50 - u * 3);
    return [x, y];
  }
  function fern(x, y, len, lean, t, ph) {
    const s = wave(t, 48, ph) * 0.16;
    let a = -Math.PI / 2 + lean + s, qx = x, qy = y;
    const pts = [[x, y]];
    for (let i = 0; i < len; i += 3) {
      qx += Math.cos(a) * 3; qy += Math.sin(a) * 3; a += lean * 0.24;
      pts.push([qx, qy]);
    }
    part(() => {
      path(pts, GREEN[2]);
      for (let i = 1; i < pts.length - 1; i++) {
        const q = pts[i], w = 4.5 - i * 3.4 / pts.length;
        line(q[0], q[1], q[0] - w, q[1] + 0.5, i % 2 ? GREEN[3] : GREEN[2]);
        line(q[0], q[1], q[0] + w, q[1] + 0.5, i % 2 ? GREEN[2] : GREEN[3]);
        px(q[0] - w, q[1], GREEN[4]); px(q[0] + w, q[1], GREEN[4]);
      }
      px(qx, qy, GREEN[4]);
    }, "#143220");
  }
  const art = (t) => {
    part(() => poly([P(0, 0), P(1, 0), P(1, 1), [63, 54], [51, 60], [34, 58], [18, 62], [5, 57], P(0, 1)], vgrad(47, 61, ["#565a72", "#73788f", "#9397ac"])));
    part(() => poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], "#3a3650"));
    for (const x of [14, 27, 43, 54]) path([[x, 50], [x + 2, 54], [x, 58]], "#3a3650");
    const us = [[0, 0.3, 0.68, 1], [0, 0.4, 0.62, 1], [0, 0.27, 0.71, 1], [0, 0.36, 0.66, 1]];
    const vs = [0, 0.3, 0.64, 1];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const a = P(us[r][c], vs[r]), b = P(us[r][c + 1], vs[r]), d = P(us[r + 1][c + 1], vs[r + 1]), e = P(us[r + 1][c], vs[r + 1]);
        const q = [[a[0] + 2, a[1] + 1], [b[0] - 1, b[1] + 1], [d[0] - 1, d[1] - 2], [e[0] + 2, e[1] - 2]];
        const cx = (a[0] + d[0]) / 2, cy = (a[1] + d[1]) / 2;
        part(() => poly(q, ball(cx - 2, cy - 2, 17, 12, LIME)), "#565a72");
        line(q[0][0] + 1, q[0][1], q[1][0] - 1, q[1][1], W);
        line(q[3][0] + 1, q[3][1], q[2][0] - 1, q[2][1], LIME[0]);
        px(cx - 3 + r, cy, LIME[1]); px(cx - 2 + r, cy, LIME[1]); px(cx + 4 - c, cy + 2, LIME[1]); px(cx + 1, cy - 1, LIME[2]);
      }
    }
    fern(24, 31, 17, -0.45, t, 0);
    fern(26, 31, 13, 0.4, t, 1.4);
    fern(46, 39, 19, 0.3, t, 2.6);
    fern(44, 39, 12, -0.55, t, 4);
    fern(18, 47, 10, -0.5, t, 3.2);
    fern(20, 47, 8, 0.6, t, 5);
    part(() => { oval(52, 22, 1.5, 1.5, "#ffe45c"); }, "#8a6a14");
    star(36, 16, 3 * pulse(t, 18, 23, 27, 33), "#b6ea7a");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return karst_limestone_pavement_16bit;
},
function(){
const bg_music_box_workshop_16bit = (() => {
  // 真鍮の歯車と小箱が並ぶオルゴール工房　12fps・48コマ
  const N = 68, OUT = 72;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = OUT;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(OUT, OUT);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  function box(x, y, w, h, ramp) {
    part(() => rect(x, y, w, h, vgrad(y, y + h, ramp.slice(1, 4))));
    rect(x, y, w, 1, ramp[4]); rect(x, y + 2, w, 1, GOLD[3]);
    px(x + (w >> 1), y + 3, GOLD[4]); px(x + (w >> 1), y + 4, K);
  }
  function note(x, y, c) {
    part(() => { oval(x, y, 1.6, 1.2, c); rect(x + 1, y - 6, 1, 6, c); rect(x + 2, y - 6, 2, 2, c); }, "#5a2a10");
  }
  const art = (t) => {
    const a = t / 48 * Math.PI * 2;
    part(() => rr(5, 5, 58, 58, 4, vgrad(5, 62, ["#5c2e22", "#78402a", "#985630"])), K, 2);
    for (let x = 13; x < 62; x += 9) { line(x, 6, x, 45, "#5c2e22"); line(x + 1, 6, x + 1, 45, "#b06a38"); }
    part(() => { rect(9, 14, 17, 18, "#ffd98a"); oval(17, 14, 8, 5, "#ffd98a"); }, "#3a1c10", 2);
    oval(17, 17, 5, 5, "#fff3c4");
    rect(17, 9, 1, 23, WOOD[2]); rect(9, 20, 17, 1, WOOD[2]);
    for (let k = 0; k < 14; k++) { px(27 + k, 22 + k, "#d8964c"); if (k % 2) px(27 + k, 28 + k, "#c07e40"); }
    gear(45, 20, 13, 10, a / 5, GOLD);
    for (let k = 0; k < 5; k++) {
      const q = a / 5 + k * Math.PI * 2 / 5;
      line(45 + Math.cos(q) * 3, 20 + Math.sin(q) * 3, 45 + Math.cos(q) * 8, 20 + Math.sin(q) * 8, GOLD[1], 2);
    }
    part(() => oval(45, 20, 2.5, 2.5, GOLD[4]), GOLD[0]);
    gear(31, 30, 7, 8, -a / 4, SIL);
    part(() => rect(6, 43, 56, 3, WOOD[3]));
    rect(6, 43, 56, 1, WOOD[4]);
    box(8, 35, 11, 8, RED); box(22, 37, 9, 6, BLUE); box(47, 34, 13, 9, GREEN);
    gear(39, 39, 4.5, 6, a / 3, GOLD);
    part(() => rect(50, 30, 7, 4, GOLD[2]));
    part(() => oval(53, 28, 2, 2, ball(52, 27, 3, 3, ["#c0487a", "#f080a8", "#ffc3d8"])));
    part(() => rect(5, 52, 58, 4, vgrad(52, 55, WOOD.slice(2))));
    part(() => rect(6, 56, 56, 6, WOOD[1]));
    box(10, 46, 12, 6, BLUE); box(44, 45, 14, 7, RED);
    part(() => { rect(26, 47, 13, 5, GOLD[2]); rect(26, 47, 13, 1, GOLD[4]); }, "#4a250e");
    for (let x = 27; x < 39; x += 2) px(x, 49 + ((x + (t >> 2)) % 3) - 1, K);
    note(33, 40 - (t % 24) / 2.4, "#ffe45c");
    note(20, 30 - ((t + 12) % 24) / 2, "#ff9cc0");
    note(55, 44 - ((t + 6) % 24) / 1.6, "#9fe8ff");
    star(24, 11, 3 * pulse(t, 10, 15, 19, 25));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + 2) * OUT + 2);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_music_box_workshop_16bit;
},
function(){
const ui_game_pet_whistle_16bit = (() => {
  // 音符が飛び出し相棒を呼ぶペット口笛ボタンUI　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const ORANGE = ["#a8370e", "#d9551a", "#f57c22", "#ff9e34", "#ffc25a"];
  function paw(x, y, s) {
    if (s <= 0.2) return;
    const c = "#fff0cc";
    part(() => { oval(x, y + 2 * s, 4 * s, 3.2 * s, c); }, "#6e2410");
    for (const q of [[-5, -2], [-2, -5], [2, -5], [5, -2]]) part(() => oval(x + q[0] * s, y + q[1] * s, 1.5 * s, 1.7 * s, c), "#6e2410");
    oval(x, y + 2.5 * s, 1.6 * s, 1.2 * s, "#ff9cae");
  }
  function note(x, y, s, c) {
    if (s <= 0.2) return;
    part(() => {
      oval(x - 3 * s, y + 4 * s, 2.2 * s, 1.7 * s, c); oval(x + 4 * s, y + 3 * s, 2.2 * s, 1.7 * s, c);
      line(x - 1 * s, y + 4 * s, x - 1 * s, y - 4 * s, c);
      line(x + 6 * s, y + 3 * s, x + 6 * s, y - 5 * s, c);
      line(x - 1 * s, y - 4 * s, x + 6 * s, y - 5 * s, c, 2);
    }, "#6e2410");
  }
  const art = (t) => {
    const p = pulse(t, 6, 12, 36, 44), q = pulse(t, 12, 18, 38, 46);
    const sh = p > 0.5 ? (t % 4 < 2 ? 1 : -1) : 0;
    part(() => oval(34, 36, 27, 26, ball(28, 28, 36, 36, GOLD)), K, 2);
    part(() => oval(34, 36, 23, 22, ball(28, 28, 32, 32, ORANGE)), "#6e2410");
    arc(34, 36, 21, 20, 3.4, 4.4, "#ffdc8a", 2);
    const a = -0.22 + sh * 0.07;
    part(() => poly(rot(31, 42, a, [[0, -10], [23, -10], [23, -3], [7, -2], [8, 3]]), vgrad(27, 42, SIL)));
    part(() => poly(rot(31, 42, a, [[20, -11], [25, -11], [25, -2], [20, -2]]), vgrad(26, 40, GOLD.slice(1))), "#4a250e");
    part(() => oval(30, 43, 11, 10, ball(27, 39, 14, 13, SIL)));
    part(() => oval(30, 43, 4.5, 4.5, ball(33, 46, 7, 7, DARK)), SIL[0]);
    px(28, 41, SIL[3]);
    path(rot(31, 42, a, [[6, -8], [12, -8]]), K, 2);
    path(rot(31, 42, a, [[1, -10], [21, -10]]), W);
    arc(30, 43, 8, 7, 3.3, 4.4, W);
    part(() => arc(18, 51, 3.5, 3.5, 0, Math.PI * 2, GOLD[3], 2));
    paw(18, 23 - 6 * p, 0.8 + 0.4 * p);
    note(47, 22 - 6 * q, 0.75 + 0.35 * q, "#fffefd");
    if (p > 0.3) for (const k of [0, 1, 2]) line(55, 38 + k * 5, 58 + (t % 4 < 2 ? 1 : 2), 37 + k * 6, W, 1);
    star(33, 9, 3 * pulse(t, 16, 21, 25, 30));
    star(55, 54, 3 * pulse(t, 28, 33, 37, 42));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_pet_whistle_16bit;
},
function(){
const snow_groomer_tracks_16bit = (() => {
  // 雪面を綺麗に整える赤いゲレンデ圧雪車　12fps・48コマ
  const N = 68, OUT = 72;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = OUT;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(OUT, OUT);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const SNOW = ["#8fa4d0", "#b9ccee", "#dbe8fb", "#f4f9ff", "#ffffff"];
  const art = (t) => {
    const off = (t * 5 / 8) % 5, lamp = t % 16 < 8;
    part(() => rr(4, 56, 60, 7, 3, vgrad(56, 62, SNOW.slice(1))));
    for (let x = 46; x < 63; x++) { const k = (x - (t >> 2)) % 4; if (k === 0) line(x, 57, x, 60, SNOW[0]); else if (k === 1 || k === -3) line(x, 57, x, 60, W); }
    part(() => { line(46, 45, 55, 50, DARK[3], 3); });
    part(() => rr(50, 46, 13, 8, 3, vgrad(46, 53, RED)));
    part(() => { for (let x = 51; x < 62; x += 3) rect(x + ((t >> 1) % 2), 54, 1, 3, DARK[3]); rect(50, 53, 13, 2, DARK[2]); });
    part(() => rr(20, 31, 34, 14, 3, vgrad(31, 44, RED)));
    rect(23, 32, 29, 1, RED[4]);
    for (let x = 42; x < 51; x += 3) rect(x, 35, 2, 6, RED[0]);
    part(() => { rect(48, 22, 3, 10, tube(48, 51, DARK)); rect(47, 21, 5, 2, DARK[2]); });
    part(() => poly([[20, 15], [38, 15], [41, 37], [17, 37]], vgrad(15, 37, RED.slice(1))));
    part(() => poly([[22, 18], [28, 18], [27, 30], [20, 30]], vgrad(18, 30, BLUE.slice(2))), DARK[0]);
    part(() => poly([[31, 18], [36, 18], [38, 30], [31, 30]], vgrad(18, 30, BLUE.slice(1))), DARK[0]);
    line(23, 27, 27, 20, W); line(25, 28, 27, 24, W); line(33, 27, 36, 22, "#d6f0ff");
    part(() => rr(17, 11, 24, 5, 2, vgrad(11, 15, RED.slice(1))));
    rect(19, 12, 20, 1, RED[4]);
    part(() => { oval(29, 9, 3, 3, lamp ? "#ffe45c" : "#c98a14"); rect(26, 10, 7, 2, DARK[3]); }, "#4a2a10");
    px(28, 7, lamp ? W : "#ffd24d");
    if (lamp) for (const q of [[-9, 0], [-7, -4], [9, 0], [7, -4]]) line(29 + q[0] * 0.6, 8 + q[1] * 0.5, 29 + q[0], 8 + q[1], "#ffd024");
    part(() => rr(13, 41, 39, 17, 8, DARK[1]));
    for (let x = 15; x < 52; x += 5) {
      const a = Math.round(x + off), b = Math.round(x - off + 2);
      if (a > 17 && a < 47) { rect(a, 40, 3, 2, DARK[3]); }
      if (b > 17 && b < 47) { rect(b, 57, 3, 2, DARK[3]); }
    }
    rr(17, 45, 31, 9, 4, DARK[0]);
    for (const x of [22, 32, 43]) {
      part(() => oval(x, 49, 4, 4, ball(x - 1, 48, 5, 5, SIL)));
      const a = t / 48 * Math.PI * 4;
      for (let k = 0; k < 3; k++) px(x + Math.cos(a + k * 2.1) * 2.2, 49 + Math.sin(a + k * 2.1) * 2.2, DARK[1]);
      px(x, 49, RED[2]);
    }
    part(() => line(18, 40, 11, 47, DARK[3], 3));
    part(() => poly([[6, 37], [12, 39], [10, 47], [11, 54], [15, 59], [5, 59], [4, 50]], tube(4, 15, RED)));
    line(6, 40, 6, 55, RED[4]); line(5, 58, 14, 58, SIL[3]);
    part(() => { oval(7, 58, 3, 2, SNOW[3]); oval(11, 60, 3, 1.5, SNOW[2]); }, SNOW[0]);
    for (let k = 0; k < 4; k++) {
      const ph = ((t + k * 6) % 24) / 24;
      if (ph < 0.6) rect(8 - ph * 7 + k, 55 - Math.sin(ph * 5) * 6, 2, 2, W);
    }
    part(() => oval(19, 39, 2, 2, "#ffec8f"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + 2) * OUT + 2);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return snow_groomer_tracks_16bit;
},
function(){
const japanese_indigo_dye_house_16bit = (() => {
  // 藍染めの暖簾と干し布が揺れる紺屋の工房　12fps・48コマ
  const N = 68, OUT = 72;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = OUT;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(OUT, OUT);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const AI = ["#10184a", "#1b2a72", "#26429c", "#3563bc", "#6a9ad8"];
  function cloth(x, y, w, len, t, ph) {
    const off = k => wave(t, 24, ph - k * 0.17) * 2.6 * k / len;
    part(() => {
      for (let k = 0; k < len; k++) {
        const o = Math.round(off(k));
        for (let i = 0; i < w; i++) {
          const l = 0.55 + 0.35 * Math.sin(i * 1.1 + k * 0.12 - t / 24 * Math.PI * 2 + ph);
          px(x + i + o, y + k, pick(AI, l, x + i, y + k));
        }
        if (k > len - 9 && k < len - 6) for (let i = 0; i < w; i++) px(x + i + o, y + k, i % 2 ? "#d8ecff" : AI[3]);
      }
    });
    for (const k of [8, 17]) { const o = Math.round(off(k)); px(x + 2 + o, y + k, "#d8ecff"); px(x + 1 + o, y + k + 1, "#d8ecff"); px(x + 3 + o, y + k + 1, "#d8ecff"); px(x + 2 + o, y + k + 2, "#d8ecff"); }
  }
  const art = (t) => {
    part(() => rr(4, 56, 60, 7, 2, vgrad(56, 62, ["#6e5a4a", "#96806a", "#c0a888"])));
    part(() => rect(8, 25, 33, 32, DARK[1]));
    for (let x = 11; x < 41; x += 4) { line(x, 26, x, 55, DARK[0]); line(x + 1, 26, x + 1, 55, DARK[3]); }
    part(() => rect(8, 25, 33, 5, "#e8e0d0"));
    rect(8, 28, 33, 2, "#b4aa9c");
    part(() => poly([[13, 11], [36, 11], [44, 25], [4, 25]], vgrad(11, 25, DARK.slice(1))));
    for (let x = 7; x < 43; x += 4) {
      const top = x < 14 ? 25 - (x - 4) * 1.4 : x > 35 ? 25 - (44 - x) * 1.7 : 12;
      line(x, top + 1, x, 23, DARK[4]); line(x + 1, top + 2, x + 1, 23, DARK[1]);
      px(x, 24, SIL[3]);
    }
    part(() => rr(11, 8, 27, 4, 1, vgrad(8, 11, DARK.slice(2))));
    part(() => rect(12, 33, 23, 23, "#3a1c14"), WOOD[2]);
    rect(14, 46, 19, 10, "#7a4a28"); part(() => oval(24, 52, 6, 4, ball(22, 50, 8, 6, WOOD)));
    oval(24, 49, 5, 1.2, AI[2]);
    part(() => rect(11, 31, 25, 2, WOOD[3]));
    for (let i = 0; i < 3; i++) {
      part(() => {
        for (let k = 0; k < 12; k++) {
          const o = Math.round(wave(t, 24, i * 0.9 - k * 0.2) * 1.5 * k / 12);
          for (let j = 0; j < 7; j++) px(12 + i * 8 + j + o, 33 + k, pick(AI, 0.7 - j * 0.07 + (k < 2 ? 0.2 : 0), 12 + i * 8 + j, 33 + k));
        }
      });
    }
    arc(23, 38, 3, 3, 0, Math.PI * 2, "#eaf4ff");
    px(23, 38, "#eaf4ff");
    part(() => { rect(43, 13, 2, 43, WOOD[3]); rect(61, 13, 2, 43, WOOD[2]); });
    cloth(45, 16, 7, 37, t, 0);
    cloth(53, 16, 7, 32, t, 2);
    part(() => rect(41, 14, 23, 2, tube(41, 63, WOOD)));
    part(() => { oval(7, 54, 3, 3, ball(6, 52, 4, 4, BLUE)); }, K);
    rect(5, 50, 5, 2, BLUE[4]);
    for (let k = 0; k < 2; k++) {
      const ph = ((t + k * 24) % 48) / 48;
      part(() => oval(58 - ph * 50, 6 + k * 3 + wave(t, 12, k) * 1.5, 1.4, 0.8, "#8cd06a"), "#2a5a30");
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + 2) * OUT + 2);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_indigo_dye_house_16bit;
},
function(){
const origami_crane_talisman_fan_16bit = (() => {
  // 金箔の折り鶴模様が輝く陰陽師の儀式鉄扇　12fps・48コマ
  const N = 68, OUT = 72;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = OUT;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(OUT, OUT);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const NAVY = ["#0d1238", "#16205a", "#22337e", "#31499e", "#4a68bc"];
  const PX = 34, PY = 47;
  function at(a, r) { return [PX + Math.sin(a) * r, PY - Math.cos(a) * r]; }
  const art = (t) => {
    const half = 1.3 + 0.1 * wave(t, 48);
    const sw = wave(t, 24) * 2.5;
    part(() => path([[34, 49], [34 + sw * 0.4, 53]], RED[2], 2));
    part(() => oval(34 + sw * 0.5, 54, 2.5, 2.2, ball(33 + sw * 0.5, 53, 3, 3, GOLD)));
    part(() => poly([[32 + sw * 0.5, 56], [36 + sw * 0.5, 56], [38 + sw, 62], [30 + sw, 62]], tube(30, 38, RED)));
    line(34 + sw * 0.6, 57, 34 + sw, 62, RED[0]);
    part(() => {
      for (let y = 5; y <= PY; y++) {
        for (let x = 3; x < 65; x++) {
          const dx = x - PX, dy = PY - y, r = Math.hypot(dx, dy), a = Math.atan2(dx, dy);
          if (r < 11 || r > 32.5 || Math.abs(a) > half) continue;
          const u = (a + half) / (half * 2) * 10, f = u - Math.floor(u);
          let c = pick(NAVY, (Math.floor(u) % 2 ? 0.35 : 0.65) - a * 0.12 + (f < 0.15 ? 0.25 : 0), x, y);
          if (r > 30.3) c = f < 0.5 ? GOLD[3] : GOLD[2];
          else if (r < 12.6) c = GOLD[2];
          px(x, y, c);
        }
      }
    });
    for (let i = 1; i < 10; i++) {
      const a = -half + half * 2 * i / 10, p = at(a, 3), q = at(a, 11);
      line(p[0], p[1], q[0], q[1], i % 2 ? DARK[3] : DARK[2]);
    }
    for (const q of [[-1, 0], [1, 0]]) {
      const x = 34 + q[0] * 19, y = 36;
      arc(x, y, 4, 2.5, 3.14, 6.28, GOLD[3]); arc(x - 3, y + 1, 2.5, 2, 2.5, 5.5, GOLD[2]); arc(x + 3, y + 1, 2.5, 2, 3.9, 7, GOLD[2]);
      line(x - 7, y + 3, x + 6, y + 3, GOLD[3]);
    }
    arc(34, 19, 4, 1.5, 3.14, 6.28, GOLD[2]);
    part(() => {
      poly([[32, 28], [19, 21], [29, 33]], GOLD[3]);
      poly([[36, 28], [49, 20], [39, 33]], GOLD[2]);
      poly([[28, 32], [34, 26], [40, 32], [34, 36]], GOLD[3]);
      poly([[38, 31], [45, 34], [36, 35]], GOLD[2]);
      line(30, 30, 27, 23, GOLD[3], 2);
      poly([[28, 22], [23, 25], [28, 25]], GOLD[4]);
    }, "#4a250e");
    line(34, 27, 34, 35, GOLD[1]); line(32, 29, 21, 22, GOLD[4]); line(37, 29, 47, 22, GOLD[4]); line(29, 32, 34, 35, GOLD[1]);
    shine(14, 14, 54, 42, (t % 48) * 2.6 - 6, 4, 0.55);
    for (const s of [-1, 1]) {
      const p = at(s * (half + 0.04), 33.5);
      part(() => line(PX, PY, p[0], p[1], DARK[2], 3));
      line(PX, PY - 1, p[0], p[1] - 1, DARK[4]);
      const g = at(s * (half + 0.04), 24);
      rect(g[0] - 1, g[1] - 1, 2, 2, GOLD[3]);
    }
    part(() => oval(34, 47, 3, 3, ball(33, 46, 4, 4, GOLD)));
    px(34, 47, K);
    star(17, 13, 4 * pulse(t, 8, 14, 18, 24));
    star(52, 11, 3 * pulse(t, 26, 31, 35, 40));
    star(34, 8, 2 * pulse(t, 36, 40, 43, 47), "#ffec8f");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + 2) * OUT + 2);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return origami_crane_talisman_fan_16bit;
},
function(){
const snow_berry_white_twig_16bit = (() => {
  // 真珠のような白い丸実が連なる雪晃木の小枝　12fps・48コマ
  const N = 68, OUT = 72;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = OUT;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(OUT, OUT);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const BARK = ["#4a1c20", "#7a2e28", "#a84c34", "#d07a4c"];
  const PEARL = ["#9a9cc4", "#c6c9e6", "#e8ebfa", "#ffffff"];
  const art = (t) => {
    const s = wave(t, 48) * 2.6;
    const M = (x, y) => [x + s * Math.max(0, 58 - y) / 44 + wave(t, 24, y * 0.2) * 0.5, y + s * Math.max(0, x - 12) / 80];
    const branch = (pts, w) => {
      const q = pts.map(p => M(p[0], p[1]));
      part(() => path(q, BARK[1], w));
      path(q.map(p => [p[0] - 0.5, p[1] - 0.5]), BARK[2]);
    };
    function leaf(x, y, rx, ry, a) {
      const c = M(x, y), ca = Math.cos(a), sa = Math.sin(a), p = [];
      for (let i = 0; i < 16; i++) {
        const q = i / 16 * Math.PI * 2;
        p.push([c[0] + Math.cos(q) * rx * ca - Math.sin(q) * ry * sa, c[1] + Math.cos(q) * rx * sa + Math.sin(q) * ry * ca]);
      }
      part(() => poly(p, ball(c[0] - 2, c[1] - 2, rx + 3, ry + 3, GREEN.slice(0, 4))), "#0e2a20");
      line(c[0] - ca * rx * 0.8, c[1] - sa * rx * 0.8, c[0] + ca * rx * 0.7, c[1] + sa * rx * 0.7, GREEN[3]);
      px(c[0] - 1, c[1] - 2, GREEN[4]);
    }
    branch([[8, 61], [17, 50], [26, 42], [35, 31], [44, 21], [54, 13]], 3);
    branch([[26, 42], [17, 35], [13, 25]], 2);
    branch([[35, 31], [47, 35], [54, 41]], 2);
    branch([[44, 21], [36, 14], [32, 9]], 2);
    branch([[17, 50], [31, 52], [40, 55]], 2);
    leaf(10, 46, 7, 4.5, -0.3); leaf(9, 23, 6, 4, 0.9); leaf(22, 25, 7, 5, -0.7);
    leaf(26, 11, 6, 4, 0.4); leaf(55, 9, 6, 4.5, -0.6); leaf(52, 24, 7.5, 5, 0.5);
    leaf(57, 46, 6, 4.5, 0.9); leaf(40, 44, 7, 4.5, -0.4); leaf(47, 57, 7, 4, 0.2);
    const berries = [[16, 27, 3.8], [12, 33, 3.5], [19, 34, 3.3], [39, 16, 3.5], [44, 13, 3.8], [43, 27, 3.8], [37, 25, 3.3], [49, 41, 4], [43, 39, 3.5], [48, 48, 3.5], [27, 52, 3.8], [33, 56, 3.8], [33, 49, 3.3], [21, 44, 3.3]];
    berries.forEach((b, i) => {
      const c = M(b[0], b[1]), r = b[2];
      part(() => oval(c[0], c[1], r, r, ball(c[0] - 1, c[1] - 1, r + 1.2, r + 1.2, PEARL)), "#3a2a4c");
      rect(c[0] - 2, c[1] - 2, 2, 2, W);
      px(c[0] + 1, c[1] + 2, "#dcc8f0");
      px(c[0] + 2, c[1] - 1, BARK[0]);
    });
    const tw = [[16, 25], [43, 11], [48, 39], [31, 54]];
    tw.forEach((q, i) => {
      const u = (t + 48 - i * 12) % 48, c = M(q[0], q[1]);
      if (u < 12) star(c[0], c[1], [0, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 0][u], "#9fd8ff");
    });
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + 2) * OUT + 2);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return snow_berry_white_twig_16bit;
},
function(){
const stained_glass_grozer_16bit = (() => {
  // 色ガラスの端をかじり整える青い平ペンチ　12fps・48コマ
  const N = 68, OUT = 72;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = OUT;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(OUT, OUT);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const art = (t) => {
    const o = pulse(t, 6, 14, 18, 22) + pulse(t, 28, 34, 38, 44);
    const th = 0.04 + 0.13 * Math.min(1, o);
    const PV = 30;
    part(() => poly([[5, 9], [27, 5], [33, 8], [31, 11], [34, 14], [30, 19], [9, 23]], vgrad(5, 23, BLUE.slice(1))), "#16215a");
    line(8, 11, 24, 8, BLUE[4]); line(9, 14, 17, 12.5, "#d8f4ff"); line(12, 20, 28, 17, BLUE[1]);
    const half = (d) => {
      const R = pts => rot(34, PV, d * th, pts.map(p => [p[0] * d, p[1]]));
      const hp = R([[-1, 1], [5, 9], [10, 19], [12, 27], [11, 32]]);
      part(() => path(hp.slice(0, 3), d < 0 ? SIL[2] : SIL[1], 4));
      part(() => path(hp.slice(2), BLUE[d < 0 ? 3 : 2], 6));
      path(hp.slice(2).map(p => [p[0] - 2, p[1]]), BLUE[4]);
      path(hp.slice(2).map(p => [p[0] + 2, p[1]]), BLUE[1]);
      for (let k = 0; k < 3; k++) { const a = hp[2]; line(a[0] - 2, a[1] + 1 + k * 3, a[0] + 2, a[1] + k * 3, BLUE[1]); }
      const jaw = d < 0
        ? [[1, -20], [5, -20], [5, -9], [3, 3], [-3, 1], [1, -6]]
        : [[1, -20], [4, -20], [7, -15], [6, -8], [3, 3], [-3, 1], [1, -6]];
      const jp = R(jaw.map(p => [p[0], p[1]]));
      part(() => poly(jp, d < 0 ? tube(26, 40, SIL.slice(0, 3)) : tube(30, 46, SIL.slice(0, 4))));
      const inner = R([[2, -19], [2, -7]]);
      path(inner, d < 0 ? SIL[4] : SIL[0]);
      const ridge = R([[4, -17], [4, -9], [2, -3]]);
      path(ridge, d < 0 ? SIL[3] : SIL[4]);
      for (let k = 0; k < 4; k++) { const q = R([[2, -18 + k * 3]])[0]; px(q[0], q[1], SIL[0]); }
    };
    half(1); half(-1);
    part(() => oval(34, PV, 4.5, 4.5, ball(33, 29, 6, 6, SIL)));
    oval(34, PV, 2, 2, DARK[2]); line(33, 31, 35, 29, SIL[3]);
    part(() => arc(34, 45, 3, 4, 0.3, 2.8, SIL[2]), DARK[1]);
    for (let k = 0; k < 3; k++) {
      const u = (t - 16 - k * 2 + 48) % 24;
      if (u < 14) {
        const x = 30 - k * 5 - u * 0.5, y = 17 + u * 1.4 + k;
        part(() => poly([[x, y - 2], [x + 3, y], [x, y + 2]], k % 2 ? BLUE[4] : BLUE[3]), "#16215a");
      }
    }
    shine(5, 5, 34, 23, (t % 48) * 1.6, 3, 0.7);
    star(13, 9, 4 * pulse(t, 2, 7, 11, 16), "#9fd8ff");
    star(52, 14, 4 * pulse(t, 24, 29, 33, 39));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + 2) * OUT + 2);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stained_glass_grozer_16bit;
},
function(){
const mon_cuckoo_bird_spirit_16bit = (() => {
  // 鳩時計の小窓から飛び出す歯車羽根の木霊鳥　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const LEAFB = ["#1f5a4a", "#2f8a64", "#4cbc7c", "#86e29c", "#c8ffc8"];
  const art = (t) => {
    const p = pulse(t, 6, 14, 36, 45);
    const sw = wave(t, 24) * 5;
    line(34, 49, 34 + sw, 58, GOLD[1], 2);
    part(() => oval(34 + sw, 59, 3.5, 3.5, ball(33 + sw, 58, 5, 5, GOLD)));
    for (const x of [21, 47]) {
      line(x, 49, x, 54, GOLD[2]);
      part(() => oval(x, 57, 2.5, 4.5, ball(x - 1, 55, 4, 6, WOOD)));
      px(x - 1, 56, WOOD[0]); px(x + 1, 58, WOOD[4]); px(x - 1, 59, WOOD[0]);
    }
    part(() => rect(17, 20, 35, 30, tube(14, 56, WOOD)));
    for (let x = 22; x < 50; x += 7) line(x, 22, x, 48, WOOD[1]);
    part(() => poly([[34, 5], [59, 24], [55, 28], [34, 13], [13, 28], [9, 24]], vgrad(5, 28, ["#4a2416", "#8a3424", "#b84a30", "#e06c40"])), K, 1);
    line(34, 7, 56, 23, "#ff9c62"); line(34, 7, 12, 23, "#ff9c62");
    for (let k = 1; k < 5; k++) { px(34 - k * 5, 8 + k * 4, "#4a2416"); px(34 + k * 5, 8 + k * 4, "#4a2416"); }
    part(() => rect(14, 49, 41, 4, vgrad(49, 52, WOOD.slice(2))));
    part(() => oval(34, 6, 2.5, 2.5, GOLD[3]));
    part(() => { oval(34, 25, 9, 8, "#20101c"); rect(25, 25, 19, 9, "#20101c"); }, WOOD[4]);
    for (const d of [-1, 1]) {
      part(() => poly([[34 + d * 10, 23], [34 + d * (14 + p * 2), 25 - p * 2], [34 + d * (14 + p * 2), 35 + p * 2], [34 + d * 10, 34]], d < 0 ? WOOD[3] : WOOD[2]));
    }
    part(() => oval(34, 43, 6.5, 6.5, ball(32, 41, 9, 9, ["#b49a72", "#e0cca0", "#fff0cc", "#fffaf0"])), WOOD[0]);
    for (let k = 0; k < 8; k++) px(34 + Math.cos(k * Math.PI / 4) * 5, 43 + Math.sin(k * Math.PI / 4) * 5, K);
    line(34, 43, 34, 39, K); line(34, 43, 37, 44, K); px(34, 43, RED[2]);
    part(() => rect(23, 34, 23, 2, WOOD[3]));
    const by = Math.round(28 + p * 3), r = 6 + p * 2.5;
    const flap = wave(t, 8) * 4 * p;
    for (const d of [-1, 1]) {
      const gx = 34 + d * (r + 1 + p * 7), gy = by - flap;
      if (p > 0.05) {
        part(() => line(34 + d * 4, by + 1, gx, gy, GOLD[2], 3));
        gear(gx, gy, 2.5 + p * 4.5, 7, d * t / 48 * Math.PI * 4, GOLD);
        part(() => poly([[gx + d * 2, gy + 2], [gx + d * (4 + 6 * p), gy + 6 - flap * 0.4], [gx - d, gy + 6]], GOLD[2]), "#4a250e");
      }
    }
    part(() => oval(34, by, r, r, ball(32, by - 2, r + 3, r + 3, LEAFB)));
    part(() => oval(34, by + 3, r * 0.6, r * 0.45, "#e8ffd8"), LEAFB[1]);
    part(() => poly([[33, by - r], [31, by - r - 5], [35, by - r - 2], [38, by - r - 5], [36, by - r + 1]], LEAFB[3]));
    const blink = t > 22 && t < 25;
    for (const d of [-1, 1]) {
      const ex = 34 + (d < 0 ? -4 : 3);
      if (blink) rect(ex, by - 1, 2, 1, K);
      else { rect(ex, by - 3, 2, 4, K); px(ex, by - 3, W); }
      rect(34 + d * 6 - 1, by + 1, 2, 1, "#ff8fa8");
    }
    part(() => poly([[32, by], [36, by], [34, by + (p > 0.7 && t % 12 < 6 ? 4 : 3)]], "#ffb020"), "#7a3a10");
    star(10, 38, 3 * pulse(t, 12, 17, 21, 27), "#c8ffc8");
    star(58, 40, 3 * pulse(t, 28, 33, 37, 42), "#ffec8f");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_cuckoo_bird_spirit_16bit;
}
]);
