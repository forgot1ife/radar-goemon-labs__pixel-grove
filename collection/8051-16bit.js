window.pixelBatch("8051-16bit",[
function(){
const fx_solar_corona_wave_16bit = (() => {
  const N = 76, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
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
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const FIRE = ["#a8231c", "#e2451a", "#ff7a18", "#ffab24", "#ffd447", "#fff3a8"];
  function art(t) {
    const a = t / 48 * Math.PI * 2, c = 35.5;
    const flame = (scale, lag) => (x, y) => {
      const dx = x - c, dy = y - c, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
      const tongue = Math.pow(0.5 + 0.5 * Math.sin(8 * th - a * 4 + lag + r * 0.28), 2);
      const out = scale + 6 * tongue + 1.2 * Math.sin(13 * th + a * 3) + wave(t, 24) * 0.8;
      const inn = 13 + 1.3 * Math.sin(5 * th + a * 2) + wave(t, 24);
      if (r > out || r < inn) return null;
      const u = (r - inn) / (out - inn);
      const heat = 1 - Math.abs(u - 0.22) * 1.15 + 0.12 * Math.sin(3 * th - a * 2);
      return pick(FIRE, heat, x, y, 0.9);
    };
    part(() => oval(c, c, 29, 29, flame(21, 0)), "#4a101c");
    // 中心から広がる衝撃の輪
    const k = t % 24, rr = 3 + k * 0.42;
    if (k < 22) arc(c, c, rr, rr, 0, Math.PI * 2, k < 12 ? "#ffd447" : "#ff7a18");
    part(() => orb(c, c, 5 + Math.round(wave(t, 12)), 5 + Math.round(wave(t, 12)), ["#e2451a", "#ff9c24", "#ffd447", "#fff3a8", "#fffefd"]), "#6a1a18");
    // 火の粉の弧
    for (let i = 0; i < 5; i++) {
      const s = i * Math.PI * 2 / 5 + a / 5 * 2, rad = 29 + ((t + i * 10) % 24) / 8;
      part(() => {
        arc(c, c, rad, rad, s, s + 0.2, "#ffd447");
        px(c + Math.cos(s + 0.24) * rad, c + Math.sin(s + 0.24) * rad, "#fff3a8");
      }, "#8a2418");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_solar_corona_wave_16bit;
},
function(){
const ui_dungeon_torch_meter_16bit = (() => {
  const N = 72, M = 0; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.5));
      }
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const STONE = ["#3b3548", "#554e64", "#726a82", "#948ca4", "#b9b2c6"];
  function art(t) {
    // 石の外枠
    part(() => {
      poly([[9, 12], [62, 12], [66, 16], [66, 56], [62, 60], [9, 60], [5, 56], [5, 16]], (x, y) => {
        const row = Math.floor((y - 12) / 8), bx = (x + (row % 2) * 6) % 13;
        if ((y - 12) % 8 === 0 || bx === 0) return "#2a2436";
        if ((y - 12) % 8 === 1 || bx === 1) return STONE[3];
        if ((y - 12) % 8 === 7 || bx === 12) return STONE[0];
        return STONE[((x * 7 + y * 13) % 11 === 0) ? 1 : 2];
      });
      line(9, 12, 62, 12, STONE[4]); line(5, 16, 5, 55, STONE[3]);
      line(10, 60, 62, 60, STONE[0]);
    });
    // 松明の壁龕と残量溝
    part(() => poly([[13, 16], [23, 16], [28, 21], [28, 56], [9, 56], [9, 21]], vgrad(16, 56, ["#2a1620", "#1c1020", "#140c18"])), "#0d0810");
    part(() => rect(31, 29, 32, 15, "#140c18"), "#0d0810");
    rect(31, 44, 32, 1, STONE[4]); rect(31, 28, 32, 1, STONE[0]);
    // 残量バー
    const lv = 22 + Math.round(wave(t, 48) * 2);
    const hot = wave(t, 12) > 0;
    for (let i = 0; i < 30; i++) {
      for (let j = 0; j < 11; j++) {
        const x = 32 + i, y = 31 + j;
        if (i >= lv) { px(x, y, j < 2 ? "#1c1220" : "#2c1a22"); continue; }
        let c = j < 2 ? "#ffd86a" : j < 5 ? "#ffa126" : j < 8 ? "#f07018" : "#b8440f";
        if (hot && j >= 2 && j < 5) c = "#ffb936";
        const sh = (i + j - t + 96) % 24;
        if (sh < 3) c = j < 8 ? "#fff0a8" : "#ff9a2a";
        px(x, y, c);
      }
    }
    for (let i = 6; i < 30; i += 6) rect(32 + i, 31, 1, 11, "#5a2410");
    rect(31 + lv, 31, 1, 11, "#fff6c4");
    // 目盛りの宝石と鋲
    for (let i = 0; i < 4; i++) {
      const on = i < 3;
      part(() => orb(36 + i * 7, 51, 2, 2, on ? ["#b8440f", "#f07018", "#ffc238", "#fff6c4"] : ["#2a2436", "#3b3548", "#554e64"]));
    }
    for (const [x, y] of [[33, 20], [60, 20], [46, 20]]) part(() => orb(x, y, 2, 2, ["#5a3a18", "#a8782a", "#e8b848", "#fff0b0"]));
    // 松明の柄と受け皿
    part(() => cap(18.5, 41, 18.5, 54, 3, 2, ["#4a2416", "#723a1c", "#9c5a28", "#c8843c"]));
    part(() => { rect(15, 46, 8, 2, "#c8a878"); rect(15, 50, 8, 1, "#c8a878"); }, "#4a2416");
    part(() => {
      poly([[12, 36], [25, 36], [22, 42], [15, 42]], tube(12, 25, ["#2e2c3c", "#565470", "#8886a4", "#d0d0e8"]));
      rect(11, 35, 16, 2, "#a8a6c0");
    });
    // 炎
    const f = t * Math.PI / 6;
    const fire = (h, w, c, base) => {
      for (let j = 0; j <= h; j++) {
        const u = j / h, hw = w * Math.sin(Math.min(1, u * 0.85 + 0.15) * Math.PI) * (1 - u * 0.25);
        const s = Math.sin(f - u * 4) * u * 2.2;
        for (let x = Math.round(18.5 + s - hw); x <= Math.round(18.5 + s + hw); x++) px(x, base - j, c);
      }
    };
    part(() => {
      fire(15 + Math.round(wave(t, 8) * 1.5), 6.5, "#d83418", 34);
      fire(11 + Math.round(wave(t, 12, 2) * 1.5), 4.8, "#ff8a18", 34);
      fire(8 + Math.round(wave(t, 6, 1)), 3.2, "#ffd040", 34);
      fire(4, 1.6, "#fff8c8", 34);
    }, "#6a1810");
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 24;
      if (k < 14) px(18 + Math.sin(k * 0.6 + i * 2) * 5, 22 - k * 0.35, k < 8 ? "#ffd040" : "#e0501c");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_dungeon_torch_meter_16bit;
},
function(){
const timber_dugout_canoe_16bit = (() => {
  const N = 72, M = 0; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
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
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.5));
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WOOD = ["#3a1c14", "#5a2e1a", "#7c4422", "#a0602e", "#c48444", "#e0ac6a"];
  function art(t) {
    const tilt = wave(t, 24) * 2.2, heave = Math.round(wave(t, 24, 1.3));
    const Y = (x, y) => y + heave + Math.round((x - 36) / 30 * tilt);
    // 奥の水面
    oval(36, 53, 30, 9, vgrad(44, 62, ["#2a62a8", "#3584c8", "#2a70b4", "#1e528e"]));
    // 船体
    const top = [], bot = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 10 - 1, x = 36 + u * 29;
      top.push([x, Y(x, 33 - Math.pow(Math.abs(u), 3) * 8)]);
      bot.push([x, Y(x, 51 - Math.pow(Math.abs(u), 4) * 20)]);
    }
    part(() => {
      poly(top.concat(bot.slice().reverse()), (x, y) => {
        const d = y - heave - Math.round((x - 36) / 30 * tilt);
        const grain = Math.sin(d * 1.9 + Math.sin(x * 0.17) * 2.4);
        const l = d < 37 ? 4 : d < 41 ? 3 : d < 46 ? 2 : 1;
        return WOOD[Math.max(0, l - (grain > 0.82 ? 1 : 0))];
      });
      // 内側のくり抜き
      const inner = [];
      for (let i = 0; i <= 16; i++) { const u = i / 8 - 1, x = 36 + u * 22; inner.push([x, Y(x, 33 - Math.pow(Math.abs(u), 3) * 3)]); }
      for (let i = 16; i >= 0; i--) { const u = i / 8 - 1, x = 36 + u * 22; inner.push([x, Y(x, 33 + (1 - u * u) * 7)]); }
      poly(inner, (x, y) => (y - Y(x, 36) < 0 ? "#2e160f" : "#5a2e1a"));
      for (let i = 1; i < inner.length; i++) line(inner[i - 1][0], inner[i - 1][1], inner[i][0], inner[i][1], "#e0ac6a");
      for (const x of [25, 47]) line(x, Y(x, 33), x, Y(x, 38), "#a0602e", 2);
    });
    // 両端の彫刻（年輪と刻み）
    for (const [x, s] of [[10, -1], [62, 1]]) {
      part(() => orb(x, Y(x, 29), 4, 4, WOOD.slice(1)));
      arc(x, Y(x, 29), 2, 2, 0, Math.PI * 1.5, "#3a1c14");
      px(x, Y(x, 29), "#f4cc8a");
      for (let k = 0; k < 3; k++) line(x - s * (3 + k * 3), Y(x, 39 - k), x - s * (4 + k * 3), Y(x, 42 - k), "#e8c080");
    }
    // 櫂
    part(() => {
      cap(20, Y(20, 19), 44, Y(44, 39), 1.3, 1.3, WOOD.slice(2));
      cap(18, Y(18, 17), 21, Y(21, 20), 2.4, 1.5, WOOD.slice(2));
      cap(44, Y(44, 39), 53, Y(53, 46), 2, 4, ["#7c4422", "#a0602e", "#c48444", "#f0c080"]);
    });
    line(46, Y(46, 40), 52, Y(52, 45), "#a0602e");
    // 手前の波
    part(() => {
      for (let x = 6; x <= 66; x++) {
        const e = 1 - Math.pow((x - 36) / 30.5, 2);
        if (e <= 0) continue;
        const y0 = 49 + Math.round(Math.sin(x * 0.35 + t * Math.PI / 6) * 1.5);
        const y1 = 52 + Math.round(10 * Math.sqrt(e));
        for (let y = y0; y <= y1; y++) px(x, y, y === y0 ? "#d8f4ff" : y === y0 + 1 ? "#7ccaf0" : y < 56 ? "#3f9ad8" : y < 59 ? "#2a70b4" : "#1e528e");
      }
    }, "#14305c");
    for (const [x, y, ph] of [[16, 56, 0], [34, 59, 8], [50, 55, 16]]) {
      const k = (t + ph) % 24;
      if (k < 16) line(x + (k >> 2), y, x + (k >> 2) + 4, y, "#a8e0fa");
    }
    // 舟首のしぶき
    for (let i = 0; i < 6; i++) {
      const k = (t + i * 4) % 12, side = i % 2 ? 1 : -1;
      const x = 36 + side * (25 + k * 0.35 + (i >> 1)), y = 48 - k * 1.5 + k * k * 0.12 - (i >> 1);
      part(() => rect(x, y, k < 6 ? 2 : 1, k < 6 ? 2 : 1, k < 4 ? "#fffefd" : "#bce8ff"), "#2a62a8");
    }
    twinkle(t, 6, 63, 39, "#bce8ff");
    twinkle(t, 30, 8, 41, "#bce8ff");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return timber_dugout_canoe_16bit;
},
function(){
const alpine_bell_foundry_barn_16bit = (() => {
  const N = 76, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function art(t) {
    const BRICK = ["#6e2418", "#98381f", "#c0522c", "#e07a44"];
    // 煙突
    part(() => {
      rect(44, 18, 9, 24, (x, y) => (y % 4 === 0 || (x + ((y >> 2) % 2) * 2) % 5 === 0 ? "#6e2418" : BRICK[x < 47 ? 3 : x < 50 ? 2 : 1]));
      rect(42, 16, 13, 3, "#a8a0ae"); rect(42, 16, 13, 1, "#d8d2dc");
    });
    // 白煙
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48, u = k / 48;
      const r = 2 + Math.round(u < 0.7 ? u * 4 : (1 - u) * 9);
      const x = 48 + u * 10 + Math.sin(u * 7) * 2, y = 14 - u * 8;
      part(() => orb(x, y, r, r - 1, ["#b8b4cc", "#d8d8ea", "#f4f4fc", "#fffefd"]), "#6a6488");
    }
    // 石壁
    const stones = ["#8c8494", "#a29aa8", "#7a7284", "#b4acb6"];
    const wall = (x, y) => {
      const row = Math.floor(y / 5), bx = x + (row % 2) * 4;
      if (y % 5 === 0 || bx % 8 === 0) return "#4c4458";
      if (y % 5 === 1) return "#cac4cc";
      return stones[(Math.floor(bx / 8) * 3 + row * 5) % 4];
    };
    part(() => poly([[10, 37], [31, 19], [52, 37], [52, 62], [10, 62]], wall));
    // 屋根
    part(() => {
      poly([[31, 12], [57, 36], [55, 41], [31, 19], [8, 41], [5, 37]], (x, y) => {
        const d = y - Math.abs(x - 31) * 0.91;
        return d < 14 ? "#8a3a38" : (x + y) % 4 === 0 ? "#3c1a24" : x < 31 ? "#74303a" : "#572230";
      });
    });
    path([[31, 12], [21, 21], [18, 22], [15, 26], [11, 30]], "#f4f6ff", 2);
    path([[32, 13], [42, 22], [44, 26], [47, 27]], "#cfd8ee", 2);
    // 丸い明かり取り
    part(() => { oval(31, 29, 4, 4, "#ffd46a"); line(31, 25, 31, 33, "#6a3a1a"); line(27, 29, 35, 29, "#6a3a1a"); }, "#3a1c14");
    // 鋳造炉の入口
    const glow = wave(t, 16) > 0;
    part(() => { oval(23, 48, 8, 7, "#5a2e1a"); rect(15, 48, 17, 14, "#5a2e1a"); }, K);
    oval(23, 49, 6, 5, "#2a0f10"); rect(17, 49, 13, 13, "#2a0f10");
    oval(23, 59, 5, 3, glow ? "#ff7a1c" : "#e0561a");
    oval(23, 60, 3, 2, glow ? "#ffe06a" : "#ffc040");
    for (let i = 0; i < 3; i++) { const k = (t + i * 8) % 24; if (k < 12) px(20 + i * 3 + (k >> 2) % 2, 56 - k * 0.6, "#ffb030"); }
    // 小さな角形の明かり
    part(() => { rect(38, 46, 9, 9, "#ffcf58"); rect(42, 46, 1, 9, "#6a3a1a"); rect(38, 50, 9, 1, "#6a3a1a"); rect(38, 46, 3, 3, "#fff0b0"); }, "#3a1c14");
    rect(36, 56, 13, 2, "#7c4422"); rect(36, 56, 13, 1, "#c48444");
    // 軒先の梁
    part(() => {
      rect(50, 41, 17, 3, "#8a5228"); rect(50, 41, 17, 1, "#c48444");
      line(52, 50, 58, 44, "#6a3a1a", 2);
    });
    // 揺れる青銅の小鐘
    const a = wave(t, 24) * 0.34;
    const P = (dx, dy) => [62 + dx * Math.cos(a) + dy * Math.sin(a), 44 - dx * Math.sin(a) + dy * Math.cos(a)];
    part(() => {
      const [mx, my] = P(0, 15);
      orb(mx, my, 1, 1, ["#5a3a18", "#a8782a", "#e8b848"]);
      line(62, 44, P(0, 5)[0], P(0, 5)[1], "#c8c0d0");
      poly([P(-2, 5), P(2, 5), P(3, 11), P(5, 13), P(-5, 13), P(-3, 11)], tube(57, 67, ["#4a3a20", "#7a6a2c", "#b8943c", "#f4d878"]));
      line(P(-5, 13)[0], P(-5, 13)[1], P(5, 13)[0], P(5, 13)[1], "#f4d878");
      line(P(-2, 8)[0], P(-2, 8)[1], P(-2, 10)[0], P(-2, 10)[1], "#fff4c0");
    });
    // 地面の雪
    part(() => { oval(33, 63, 27, 2, "#e8eefc"); rect(8, 64, 50, 1, "#b8c4e4"); }, "#4c4870");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return alpine_bell_foundry_barn_16bit;
},
function(){
const clockwork_gear_buckler_16bit = (() => {
  const N = 68, M = 0; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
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
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  const BRZ = ["#3a2420", "#5a3a2a", "#7a5434", "#a47644", "#cca060", "#f0d08c"];
  const GOLD = ["#8a4e10", "#c07c18", "#e8ac28", "#ffd44c", "#fff2a0"];
  function art(t) {
    const c = 33.5;
    part(() => orb(c, c, 29, 29, BRZ, 0.8));
    part(() => orb(c, c, 23, 23, ["#1c1418", "#2c1e20", "#3e2a26", "#54382c"], 0.8), "#1a0e14");
    arc(c, c, 23, 23, 0.1, 1.6, "#cca060");
    arc(c, c, 24, 24, 3.4, 4.7, "#2a1818");
    arc(c, c, 28, 28, 3.5, 4.5, "#ffe8b0");
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, x = c + Math.cos(a) * 26, y = c + Math.sin(a) * 26;
      part(() => orb(x, y, 1.6, 1.6, ["#7a5434", "#cca060", "#f0d08c", "#fff6d0"]), "#3a2018");
    }
    const rot = t / 48 * Math.PI * 2 / 8 * 3;
    const gear = (cx, cy, a) => {
      part(() => oval(cx, cy, 10, 10, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
        const R = Math.cos(8 * (th - a)) > -0.05 ? 10 : 7.8;
        if (r > R) return null;
        const l = 0.55 - (dx * 0.5 + dy * 0.65) / 16 + (r > 5.5 && r < 7 ? -0.28 : 0);
        return pick(GOLD, l, x, y, 0.5);
      }), "#3c1c0c");
      for (let i = 0; i < 4; i++) {
        const s = a + i * Math.PI / 2;
        oval(cx + Math.cos(s) * 4.3, cy + Math.sin(s) * 4.3, 1, 1, "#5a300c");
      }
      part(() => orb(cx, cy, 2, 2, ["#7a5434", "#c8c0b0", "#f4f0e4", "#fffefd"]), "#4a2a10");
    };
    gear(33.5, 24, rot);
    gear(24.5, 40, -rot + Math.PI / 8);
    gear(42.5, 40, -rot + Math.PI / 8);
    // 回る光の反射
    const k = t % 24;
    if (k < 16) {
      const a = 3.2 + k * 0.1;
      arc(c, c, 27, 27, a, a + 0.25, "#fffefd", 1);
    }
    twinkle(t, 4, 17, 16);
    twinkle(t, 18, 37, 20);
    twinkle(t, 32, 48, 45);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return clockwork_gear_buckler_16bit;
},
function(){
const floating_water_chestnut_16bit = (() => {
  const N = 76, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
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
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function art(t) {
    const cx = 35.5, cy = 40;
    part(() => oval(cx, cy, 32, 24, (x, y) => {
      const d = Math.hypot((x - cx) / 32, (y - cy) / 24);
      return d > 0.93 ? "#8ad0e0" : pick(["#1a4a6a", "#205c7c", "#2a7090", "#3a8aa4"], (y - 16) / 50, x, y, 1);
    }), "#14304c");
    for (const ph of [0, 24]) {
      const k = (t + ph) % 48, rx = 22 + k * 0.2;
      if (k < 44) {
        arc(cx, cy, rx, rx * 0.75, 0.3, 1.25, k < 24 ? "#b8ecf4" : "#5cacc4");
        arc(cx, cy, rx, rx * 0.75, 1.9, 2.8, k < 24 ? "#b8ecf4" : "#5cacc4");
        arc(cx, cy, rx, rx * 0.75, 3.5, 4.3, "#5cacc4");
        arc(cx, cy, rx, rx * 0.75, 5.1, 5.9, "#5cacc4");
      }
    }
    const G1 = ["#145a2c", "#1f7a34", "#34983c", "#62bc44", "#a8e060"];
    const leaf = (a, dist, len, wid, i) => {
      const bob = Math.round(wave(t, 24, i * 1.3) * 0.9);
      const ux = Math.cos(a), uy = Math.sin(a);
      const P = (s, w) => [cx + ux * (dist + s) - uy * w, cy - 2 + (uy * (dist + s) + ux * w) * 0.72 + bob];
      line(cx, cy - 2, P(0, 0)[0], P(0, 0)[1], "#8a5a3a");
      const q = [P(0, 0), P(len * 0.45, -wid)];
      for (let k = 1; k <= 3; k++) {
        const s = len * 0.45 + len * 0.55 * k / 3.5, w = wid * (1 - k / 3.6);
        q.push(P(s - 1, -w - 0.9), P(s, -w + 0.5));
      }
      q.push(P(len, 0));
      for (let k = 3; k >= 1; k--) {
        const s = len * 0.45 + len * 0.55 * k / 3.5, w = wid * (1 - k / 3.6);
        q.push(P(s, w - 0.5), P(s - 1, w + 0.9));
      }
      q.push(P(len * 0.45, wid));
      const lit = -ux * 0.4 - uy * 0.7 > 0 ? 1 : 0;
      part(() => poly(q, (x, y) => {
        const side = (x - cx) * -uy + (y - cy + 2 - bob) / 0.72 * ux;
        return G1[(side < 0 ? 2 : 1) + lit];
      }), "#0c3020");
      line(P(1, 0)[0], P(1, 0)[1], P(len - 2, 0)[0], P(len - 2, 0)[1], G1[4]);
      for (const s of [0.35, 0.6]) {
        line(P(len * s, 0)[0], P(len * s, 0)[1], P(len * s + 3, -wid * 0.55)[0], P(len * s + 3, -wid * 0.55)[1], G1[lit + 2]);
        line(P(len * s, 0)[0], P(len * s, 0)[1], P(len * s + 3, wid * 0.55)[0], P(len * s + 3, wid * 0.55)[1], G1[lit + 1]);
      }
      px(P(len * 0.45, -wid * 0.5)[0], P(len * 0.45, -wid * 0.5)[1], "#e4ffc0");
    };
    const outer = [];
    for (let i = 0; i < 8; i++) outer.push(i);
    outer.sort((a, b) => Math.sin(a * Math.PI / 4 + 0.2) - Math.sin(b * Math.PI / 4 + 0.2));
    for (const i of outer) leaf(i * Math.PI / 4 + 0.2, 10, 18, 7.5, i);
    for (const i of [4, 5, 3, 0, 2, 1]) leaf(i * Math.PI / 3 - 0.35, 3, 13, 5.5, i + 3);
    // 白い花
    const fy = 34 + Math.round(wave(t, 24, 0.6));
    part(() => {
      for (const [dx, dy] of [[-4, -1], [4, -1], [0, -5], [0, 2]]) orb(cx + 0.5 + dx, fy + dy, dx ? 3.4 : 2.4, dx ? 2.2 : 3, ["#b8c4e4", "#e4ecfc", "#fffefd", "#fffefd"]);
    }, "#3c4a70");
    part(() => orb(36, fy - 1, 2, 2, ["#c88410", "#f4b820", "#ffe458", "#fff6b0"]), "#8a5a10");
    twinkle(t, 8, 14, 46, "#bce8ff");
    twinkle(t, 32, 58, 33, "#bce8ff");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return floating_water_chestnut_16bit;
},
function(){
const mon_matchstick_knight_16bit = (() => {
  const N = 72, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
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
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.5));
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WD = ["#b08458", "#d8b080", "#f4dcb0", "#fff2d4"];
  const SILV = ["#4a4a6a", "#7a7c9c", "#b4bcd4", "#e4ecf8", "#fffefd"];
  function art(t) {
    const b = wave(t, 24) > 0.3 ? 1 : 0;
    // 足元の影
    oval(32, 61, 17, 2, "#4a3c5a");
    // 縫い針の槍
    part(() => {
      cap(51, 59 + b, 55, 8 + b, 1.4, 1.1, SILV);
      poly([[53, 10 + b], [55, 3 + b], [57, 10 + b]], "#e4ecf8");
    });
    line(51, 50 + b, 51.4, 55 + b, "#251728");
    path([[52, 56 + b], [56, 53 + b], [58, 56 + b + Math.round(wave(t, 24))]], "#e03848");
    // 脚
    part(() => { cap(28, 50, 26, 58, 2, 2, WD); cap(37, 50, 39, 58, 2, 2, WD); });
    part(() => { oval(25, 59, 4, 2, "#5a3020"); oval(40, 59, 4, 2, "#5a3020"); line(23, 58, 26, 58, "#9c5a30"); line(39, 58, 42, 58, "#9c5a30"); });
    // 白木の胴
    part(() => {
      poly([[27, 33 + b], [38, 33 + b], [38, 51], [27, 51]], tube(27, 38, WD));
      line(30, 40, 30, 49, "#b08458"); line(34, 44, 34, 50, "#b08458");
    });
    part(() => { rect(27, 43 + b, 12, 3, "#7a3a24"); rect(27, 43 + b, 12, 1, "#b45c34"); rect(31, 43 + b, 4, 3, "#ffd048"); });
    // 顔
    const blink = t === 30 || t === 31;
    for (const x of [28, 35]) {
      if (blink) rect(x, 36 + b, 3, 1, K);
      else { rect(x, 34 + b, 3, 4, K); px(x, 34 + b, W); px(x + 2, 37 + b, "#7a5070"); }
    }
    rect(26, 38 + b, 2, 1, "#f48a80"); rect(38, 38 + b, 2, 1, "#f48a80");
    line(31, 39 + b, 34, 39 + b, "#8a4a30");
    // 燐頭の兜
    const RED = ["#6a0e1c", "#a41824", "#d82c2c", "#f45440", "#ff9478"];
    part(() => {
      oval(32.5, 23 + b, 13, 12, (x, y) => {
        if (y > 31 + b) return null;
        return ball(32.5, 23 + b, 13, 12, RED)(x, y);
      });
      rect(19, 30 + b, 28, 3, "#a41824");
      rect(20, 30 + b, 26, 1, "#f45440");
    });
    line(32, 13 + b, 32, 29 + b, "#f45440");
    oval(25, 18 + b, 2, 2, "#ffb8a0"); px(24, 17 + b, W);
    for (const x of [23, 29, 36, 42]) px(x, 31 + b, "#ffd048");
    // 兜の先の炎
    const s = wave(t, 16) * 1.8, h = Math.round(wave(t, 12));
    part(() => {
      poly([[32.5 + s, 3 - h + 1 + b], [36 + s * 0.4, 7 + b], [36, 10 + b], [33, 12 + b], [29, 10 + b], [29 + s * 0.3, 7 + b]], "#ff7a18");
      poly([[32.5 + s * 0.7, 6 - h + b], [34.5, 9 + b], [33, 11 + b], [31, 9 + b]], "#ffd040");
      rect(32, 9 + b, 2, 2, "#fff8c8");
    }, "#6a1810");
    // 画びょうの盾
    part(() => orb(18, 44 + b, 10, 11, SILV, 0.7));
    arc(18, 44 + b, 7, 8, 0, Math.PI * 2, "#7a7c9c");
    arc(18, 44 + b, 6, 7, 3.3, 4.6, "#fffefd");
    part(() => orb(18, 44 + b, 3, 3, ["#8a5a10", "#d89c20", "#ffd448", "#fff6b0"]), "#3a3450");
    // 腕と手
    part(() => { cap(38, 40 + b, 49, 43 + b, 2, 1.8, WD); });
    part(() => orb(51.5, 43 + b, 3, 3, WD));
    part(() => orb(26, 45 + b, 3, 3, WD));
    twinkle(t, 10, 15, 37 + b);
    twinkle(t, 34, 55, 14 + b);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_matchstick_knight_16bit;
},
function(){
const narwhal_spiral_tusk_16bit = (() => {
  const N = 72, M = 0; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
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
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const IVORY = ["#8a7a78", "#b8a490", "#dccca8", "#f4e8c8", "#fff8e4"];
  function art(t) {
    const bob = Math.round(wave(t, 48));
    const x0 = 17, y0 = 55 + bob, x1 = 63, y1 = 7 + bob;
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const flow = (t % 24) / 24 * (L + 24) - 12;
    part(() => {
      for (let y = 2; y < 70; y++) for (let x = 2; x < 70; x++) {
        const s = (x - x0) * ux + (y - y0) * uy, v = -(x - x0) * uy + (y - y0) * ux;
        if (s < 0 || s > L) continue;
        const w = 6.6 * (1 - s / L) + 0.7;
        if (Math.abs(v) > w) continue;
        const n = v / w;
        let l = 0.62 - n * 0.42 - Math.max(0, n - 0.55);
        const g = ((s - n * 4.5) % 7 + 7) % 7;
        if (g < 1.4) l -= 0.36;
        else if (g < 2.6) l += 0.2;
        let c = pick(IVORY, l, x, y, 0.4);
        const band = s - flow + n * 3;
        if (Math.abs(band) < 3) c = g < 1.4 ? "#8cb4e0" : Math.abs(band) < 1.4 ? "#ffffff" : "#cceaff";
        px(x, y, c);
      }
    });
    // 根元
    part(() => orb(17, 55 + bob, 8, 8, ["#54486a", "#7a6e8c", "#a89cb0", "#d4ccd8"]));
    arc(17, 55 + bob, 5, 5, 3.3, 5.6, "#e8e0ec");
    arc(17, 55 + bob, 3, 3, 0.3, 2.6, "#54486a");
    // 流氷と波
    part(() => {
      poly([[5, 60], [11, 54], [15, 60], [21, 57], [27, 62], [31, 60], [34, 64], [6, 66]], vgrad(54, 66, ["#f0faff", "#bce0f8", "#84b8e8", "#5890cc"], 0.6));
    }, "#1c3668");
    line(7, 60, 11, 55, "#ffffff"); line(17, 59, 21, 58, "#ffffff");
    for (let x = 4; x <= 40; x++) {
      const y = 65 + Math.round(Math.sin(x * 0.45 - t * Math.PI / 6));
      px(x, y, "#a8e0ff"); px(x, y + 1, "#3878c0"); px(x, y + 2, "#22508c");
    }
    twinkle(t, 2, 60, 18, "#a8dcff");
    twinkle(t, 18, 25, 33, "#a8dcff");
    twinkle(t, 30, 52, 34, "#a8dcff");
    twinkle(t, 40, 37, 17, "#a8dcff");
    for (const [x, y, p] of [[10, 20, 0], [44, 52, 16], [58, 44, 32]]) {
      const k = (t + p) % 48;
      part(() => { px(x, y + Math.floor(k / 8), "#e8f8ff"); px(x + 1, y + Math.floor(k / 8), "#a8dcff"); }, "#3c6098");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return narwhal_spiral_tusk_16bit;
},
function(){
const char_origami_lamp_maker_16bit = (() => {
  const N = 76, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.5));
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const NAVY = ["#141a3c", "#1e2a58", "#2c3e78", "#46609c"];
  const SKIN = ["#c87860", "#eca484", "#ffcca8", "#ffe4cc"];
  function art(t) {
    const b = wave(t, 48) > 0.5 ? 1 : 0;
    const glow = 0.5 + 0.5 * wave(t, 24, -Math.PI / 2);
    oval(36, 66, 18, 2, "#4a3c5a");
    // 脚と草履
    part(() => { poly([[26, 53], [35, 53], [34, 63], [27, 63]], tube(25, 36, NAVY)); poly([[37, 53], [46, 53], [45, 63], [38, 63]], tube(36, 47, NAVY)); });
    part(() => { oval(29, 64, 5, 1, "#c8a060"); oval(43, 64, 5, 1, "#c8a060"); line(29, 63, 31, 64, "#a82838"); line(43, 63, 41, 64, "#a82838"); });
    // 作務衣の胴
    part(() => {
      poly([[27, 32 + b], [45, 32 + b], [50, 38 + b], [48, 56], [24, 56], [22, 38 + b]], tube(22, 50, NAVY));
    });
    line(29, 33 + b, 40, 44 + b, "#e8e0d0", 2); line(43, 33 + b, 37, 39 + b, "#e8e0d0", 2);
    rect(25, 51, 23, 3, "#10142c"); rect(25, 51, 23, 1, "#6a80b8");
    // 頭
    part(() => orb(36, 19 + b, 14, 13, ["#24141c", "#3c2028", "#5a3030", "#804838"]));
    part(() => oval(36, 22 + b, 11, 10, (x, y) => (y < 17 + b ? null : ball(36, 20 + b, 14, 14, SKIN)(x, y))), "#5a2830");
    part(() => {
      poly([[24, 18 + b], [27, 10 + b], [36, 7 + b], [45, 10 + b], [48, 18 + b], [44, 17 + b], [41, 14 + b], [38, 18 + b], [33, 16 + b], [28, 19 + b]], "#3c2028");
      orb(45, 8 + b, 4, 4, ["#24141c", "#3c2028", "#5a3030", "#804838"]);
    });
    path([[28, 13 + b], [32, 10 + b], [37, 9 + b]], "#a86848");
    rect(42, 9 + b, 2, 3, "#e8b848");
    // にっこり目と口
    for (const x of [30, 40]) {
      path([[x - 1, 23 + b], [x, 22 + b], [x + 2, 22 + b], [x + 3, 23 + b]], K);
    }
    rect(27, 25 + b, 3, 2, "#ff8c88"); rect(43, 25 + b, 3, 2, "#ff8c88");
    path([[34, 27 + b], [35, 28 + b], [37, 28 + b], [38, 27 + b]], "#8c2448");
    // 腕
    part(() => { cap(25, 37 + b, 20, 48 + b, 4, 3.6, NAVY); cap(20, 48 + b, 25, 49 + b, 3.6, 3, NAVY); });
    part(() => { cap(47, 37 + b, 52, 48 + b, 4, 3.6, NAVY); cap(52, 48 + b, 47, 49 + b, 3.6, 3, NAVY); });
    // 星形の和紙灯
    const cx = 36, cy = 44 + b;
    const pts = [], tip = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6.5 : 14;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const LAMP = glow > 0.66
      ? ["#ff9c34", "#ffc250", "#ffe080", "#fff4b8", "#fffefd"]
      : glow > 0.33 ? ["#f8842c", "#ffac48", "#ffd078", "#ffeab4", "#fff8e4"]
      : ["#e8783c", "#f8a060", "#ffc890", "#ffe4c4", "#fff4e4"];
    part(() => poly(pts, (x, y) => pick(LAMP, 1 - Math.hypot(x - cx, y - cy) / 15 + glow * 0.12, x, y, 0.8)), "#8a3818");
    for (let i = 0; i < 10; i += 2) line(cx, cy, pts[i][0], pts[i][1], LAMP[1]);
    for (let i = 1; i < 10; i += 2) line(cx, cy, pts[i][0], pts[i][1], LAMP[3]);
    oval(cx, cy, 2, 2, "#fffefd");
    // 手
    part(() => orb(26, 49 + b, 3.4, 3, SKIN), "#5a2830");
    part(() => orb(46, 49 + b, 3.4, 3, SKIN), "#5a2830");
    // 灯りの粒
    for (const [x, y, p] of [[13, 40, 0], [59, 38, 12], [15, 58, 24], [57, 57, 36]]) {
      const k = (t + p) % 24;
      if (k < 12) part(() => spark(x, y - (k >> 2), [0, 1, 1, 2, 2, 2, 2, 1, 1, 1, 0, 0][k], "#ffb040"), "#b05818");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_origami_lamp_maker_16bit;
},
function(){
const leather_edge_beveler_16bit = (() => {
  const N = 74, M = 3; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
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
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.5));
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }

  const HAN = ["#3c1a10", "#62301a", "#8c4a24", "#b46c34", "#dc9854", "#f8c884"];
  const STL = ["#3c4060", "#6a7090", "#a4acc8", "#dce4f4", "#ffffff"];
  function art(t) {
    const u = ease(t, 4, 32) - ease(t, 36, 47);
    const s = Math.round(u * 16);
    const tx = 34 - s, ty = 46;
    // 革の帯
    part(() => {
      poly([[5, 47], [61, 47], [63, 50], [63, 52], [5, 52]], vgrad(47, 52, ["#d89058", "#c47840", "#b06832"], 0.5));
      poly([[5, 53], [63, 53], [62, 60], [6, 60]], vgrad(53, 60, ["#9c5628", "#82421e", "#663018"], 0.8));
    }, "#2e140c");
    line(6, 47, 60, 47, "#f0b478");
    for (let x = 9; x < 59; x += 6) { line(x, 57, x + 3, 56, "#f4d8a8"); px(x - 1, 57, "#3c1a10"); }
    // 削れた角（刃より後ろは丸い）
    if (s > 1) { line(tx + 2, 47, 36, 47, "#e8c49c"); line(tx + 2, 48, 36, 48, "#f4d8b4"); }
    // 柄の道具一式（刃先が tx,ty）
    const P = (d) => [tx + d * 0.66, ty - d * 0.75];
    part(() => {
      cap(P(3)[0], P(3)[1], P(22)[0], P(22)[1], 1.6, 2, STL);
    });
    part(() => {
      poly([[tx - 2, ty + 1], [tx + 1, ty - 6], [tx + 3, ty - 3], [tx + 6, ty - 5], [tx + 3, ty + 1]], "#a4acc8");
      line(tx - 1, ty, tx + 1, ty - 4, "#ffffff");
    });
    px(tx + 3, ty - 2, K); px(tx + 2, ty - 1, K);
    part(() => cap(P(21)[0], P(21)[1], P(27)[0], P(27)[1], 3.4, 3.4, ["#6a4410", "#a87820", "#e0ac38", "#ffdc70", "#fff4b8"]));
    part(() => {
      cap(P(28)[0], P(28)[1], P(34)[0], P(34)[1], 3.6, 5.4, HAN);
      cap(P(34)[0], P(34)[1], P(40)[0], P(40)[1], 5.4, 8, HAN);
    });
    line(P(30)[0] - 2, P(30)[1] - 1, P(36)[0] - 4, P(36)[1] - 2, "#f8c884");
    px(P(40)[0] - 3, P(40)[1] - 4, "#fff0d0"); px(P(40)[0] - 2, P(40)[1] - 5, "#fff0d0");
    arc(P(37)[0], P(37)[1], 5, 5, 0.3, 1.8, "#62301a");
    // くるりと巻く削り屑
    const grow = ease(t, 6, 26), drop = ease(t, 34, 44);
    if (grow > 0.05 && drop < 1) {
      const cx = 34 - s - 6, cy = 40 + drop * 2 - grow * 2;
      const x = drop > 0 ? 18 - 6 - drop * 3 : cx, y = drop > 0 ? 38 + drop * drop * 5 : cy;
      const r = 2 + grow * 3.5;
      part(() => {
        const p = [];
        for (let i = 0; i <= 28; i++) {
          const a = 0.9 + i / 28 * grow * Math.PI * 3.1, rr = r * (1 - i / 48);
          p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
        }
        p.unshift([tx - 1, ty - 1]);
        if (drop > 0) p.shift();
        path(p, "#b46c34", 2);
        path(p, "#f0b478");
      }, "#3c1a10");
    }
    // 作業台の屑
    part(() => { arc(12, 63, 3, 2, 3.2, 6.8, "#c47840"); arc(51, 63, 3, 2, 2.4, 5.6, "#c47840"); }, "#3c1a10");
    twinkle(t, 2, tx + 1, ty - 7);
    twinkle(t, 30, 50, 24);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return leather_edge_beveler_16bit;
}
]);
