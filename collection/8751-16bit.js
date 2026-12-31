window.pixelBatch("8751-16bit",[
function(){
const med_moxa_roller_rod_16bit = (() => {
  // 温灸ローラー棒　12fps・48コマ
  const N = 68, PAD = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y));
      }
    }
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const BRASS = ["#5c3210", "#7c4a18", "#a46c20", "#c89030", "#e8bc48", "#fbe684"];
  const WOOD = ["#4a2414", "#6e3a1c", "#955428", "#bd7a3c", "#dfa460"];
  function smoke(x, y, age, seed) {
    if (age > 0.95) return;
    const len = Math.min(13, Math.round(age * 40));
    const base = y - age * 16;
    part(() => {
      for (let k = 0; k < len; k++) {
        const yy = base - k;
        const xx = x + Math.sin(k * 0.48 - age * 10 + seed) * (1.2 + k * 0.17 + age * 1.5);
        const thick = age < 0.7 && k > 1 && k < len - 2 ? 2 : 1;
        if (age > 0.75 && (k + seed) % 4 < 2) continue;
        rect(Math.round(xx), Math.round(yy), thick, 1, k > len - 4 ? "#ffffff" : "#eceaf6");
      }
    }, "#9a94b4");
  }
  function art(t) {
    for (let i = 0; i < 3; i++) {
      const age = ((t + i * 16) % 48) / 48;
      smoke([17, 28, 22][i], 32, age, i * 2 + 1);
    }
    // 木の握り柄
    part(() => cap(48, 35, 58, 19, 3, 4.4, WOOD));
    part(() => cap(46.5, 37.5, 49.5, 33, 3.6, 3.6, BRASS));
    line(51, 29, 55, 22, "#f0c080");
    line(54, 27, 56, 23, "#6e3a1c");
    oval(59, 18, 1.4, 1.4, "#f4d060");
    // 二股の金具
    part(() => { path([[41, 45], [45, 45], [47, 40], [47, 37]], "#c48c2c", 2); px(44, 45, "#fff4b8"); px(46, 40, "#fff4b8"); });
    // 真鍮の円筒ヘッド
    part(() => {
      poly([[10, 35], [38, 35], [38, 55], [10, 55]], htube(35, 55, BRASS));
      oval(10, 45, 4, 10, htube(35, 55, BRASS));
    });
    for (const x of [13, 35]) {
      line(x, 35, x, 55, "#6b3d14");
      line(x + 1, 36, x + 1, 54, htube(35, 55, ["#9a6420", "#e6b844", "#fff4b8", "#ffffff"]));
    }
    // 回転する通気穴の列
    const roll = t / 48 * Math.PI * 2 / 3;
    for (let k = 0; k < 6; k++) {
      const th = roll * 2 + k * Math.PI / 3;
      if (Math.cos(th) < 0.15) continue;
      const y = Math.round(44.5 + Math.sin(th) * 8.6);
      const tall = Math.cos(th) > 0.55 ? 2 : 1;
      for (let x = 16 + (k % 2) * 3; x <= 32; x += 5) {
        rect(x, y, 2, tall, "#3a1c0c");
        rect(x, y + tall, 2, 1, "#fff0a0");
      }
    }
    part(() => { oval(38, 45, 4, 10, tube(33, 44, BRASS)); });
    oval(38, 45, 2, 6, "#9a6420");
    oval(38, 45, 1, 3, "#f8da72");
    const gx = 14 + (t % 24);
    if (gx < 33) { px(gx, 38, "#ffffff"); px(gx + 1, 38, "#ffffff"); px(gx - 1, 39, "#fff4b8"); }
    if (t % 24 > 16) spark(8, 56, 2 - Math.abs((t % 24) - 20) / 3);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_moxa_roller_rod_16bit;
},
function(){
const body_snake_heat_pit_16bit = (() => {
  // 蛇の熱感知孔　12fps・48コマ
  const N = 68, PAD = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  const SK = ["#0f4a2c", "#1b7038", "#2c9a42", "#4cc24e", "#8ee05c", "#d4f88a"];
  const BELLY = ["#a8862c", "#d8bc48", "#f4e27a", "#fff6b8"];
  function art(t) {
    const beat = 0.5 + 0.5 * Math.sin(t / 24 * Math.PI * 2 - 1.4);
    const flick = pulse(t, 30, 33, 36, 39);
    // 舌
    if (flick > 0) {
      const L = Math.round(8 * flick);
      part(() => {
        line(17, 46, 17 - L * 0.7, 48 + L * 0.5, "#e83458", 2);
        line(17 - L * 0.7, 48 + L * 0.5, 17 - L * 0.7 - 3, 47 + L * 0.5, "#e83458");
        line(17 - L * 0.7, 49 + L * 0.5, 17 - L * 0.7 - 1, 51 + L * 0.6, "#e83458");
      });
    }
    // 下あご
    part(() => poly([[17, 45], [34, 47], [46, 43], [53, 44], [59, 62], [40, 62], [34, 56], [22, 53], [17, 49]], grad(30, 42, 40, 62, BELLY.slice().reverse())));
    for (let x = 40; x < 57; x += 5) path([[x, 52], [x + 3, 61]], "#a8862c");
    // 頭と首
    const head = [[13, 37], [14, 31], [19, 27], [26, 23], [31, 16], [39, 13], [49, 15], [55, 21], [59, 31], [60, 44], [59, 57], [53, 61], [50, 52], [43, 46], [34, 46], [24, 46], [16, 43]];
    const shade = ball(37, 30, 30, 27, SK, 0.4);
    part(() => poly(head, shade));
    // 鱗
    for (let j = 0; j < 14; j++) {
      for (let i = 0; i < 13; i++) {
        const x = 16 + i * 4 + (j % 2) * 2, y = 15 + j * 3.4;
        const inHead = (x > 40 && y > 16 && y < 40 && x < 58) || (x > 47 && y >= 40 && y < 54 && x < 57) || (x >= 28 && x <= 40 && y > 17 && y < 21);
        if (!inHead) continue;
        px(x - 1, y, "#135a30"); px(x, y + 1, "#135a30"); px(x + 1, y, "#135a30");
        px(x, y - 1, x < 50 && y < 32 ? "#b4ee70" : "#43b048");
      }
    }
    // 口の線と唇鱗
    path([[14, 41], [22, 43], [32, 43], [41, 41], [46, 37]], "#0c3420", 2);
    path([[15, 39], [23, 41], [32, 41], [39, 39]], "#e8f488");
    for (let x = 18; x <= 38; x += 4) px(x, 42, "#8ee05c");
    // 目
    part(() => oval(34, 24, 5.5, 5, ball(32, 23, 7, 7, ["#b86a08", "#eea814", "#ffd830", "#fff478"])), "#0c3420");
    if (t >= 20 && t < 23) { oval(34, 24, 5.5, 5, "#2c9a42"); line(29, 25, 39, 25, "#0c3420"); }
    else { rect(33, 21, 2, 8, "#1c0c14"); px(32, 22, "#ffffff"); px(31, 23, "#ffffff"); px(32, 23, "#ffffff"); }
    path([[27, 20], [33, 17], [41, 20]], "#0f4a2c", 2);
    path([[28, 19], [33, 16], [39, 18]], "#8ee05c");
    // 鼻孔
    oval(17, 33, 1.6, 1.2, "#12141c"); px(17, 31, "#d4f88a"); px(18, 31, "#d4f88a");
    // 熱感知の窪み
    const glow = ["#7a1220", "#b81c28", "#ee3830", "#ff7a48"][Math.round(beat * 3)];
    const rim = ["#135a30", "#6a5a20", "#c86a28", "#ffa050"][Math.round(beat * 3)];
    for (const [x, y] of [[21, 35], [26, 36], [31, 36]]) {
      oval(x, y, 2.3, 2.3, rim);
      oval(x, y, 1.4, 1.4, "#2a0810");
      oval(x, y + 0.4, 1, 1, glow);
      if (beat > 0.66) px(x, y, "#ffe0a0");
    }
    // 近づく熱の波
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 8) % 24) / 24;
      const cx = 4 + q * 7;
      const c = q < 0.33 ? "#ff9a5c" : q < 0.7 ? "#f4503c" : "#d42838";
      part(() => arc(cx - 6, 34, 7 + q, 9 - q * 3, -0.8, 0.8, c, 1), "#4a0c18");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_snake_heat_pit_16bit;
},
function(){
const play_pentomino_frame_16bit = (() => {
  // ペントミノのパズル枠　12fps・48コマ
  const N = 68, PAD = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const GRID = ["FIIIIILLLL", "FFFNWWTTTL", "YFNNXWWTZZ", "YYNXXXWTZV", "YUNUXPPZZV", "YUUUPPPVVV"];
  const GRID2 = ["FIIIII", ""];
  const PIECE = {
    F: ["#e8384c", "#ff8090", "#a01c38"], I: ["#2c6ae0", "#6ca8ff", "#1a3c98"],
    L: ["#f4861c", "#ffc054", "#b04c0c"], N: ["#30a848", "#74dc68", "#18702c"],
    P: ["#f4cc24", "#fff074", "#b08810"], T: ["#9448c8", "#c488f0", "#602488"],
    U: ["#20b4c0", "#70e8e4", "#0c7080"], V: ["#f064a8", "#ffa8d0", "#a82c6c"],
    W: ["#8cc420", "#ccf060", "#587c10"], X: ["#c81c28", "#f46054", "#801018"],
    Y: ["#4844b0", "#8884e8", "#2a2870"], Z: ["#a86c38", "#dca064", "#6c4020"]
  };
  const FRAME = ["#3a1c14", "#5c2e1a", "#7e4424", "#a46434", "#c8884c"];
  function cellAt(x, y) { return y >= 0 && y < 6 && x >= 0 && x < 10 ? GRID[y][x] : ""; }
  function piece(k, ox, oy) {
    const c = PIECE[k];
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 10; x++) {
        if (cellAt(x, y) !== k) continue;
        const X = ox + x * 5, Y = oy + y * 5;
        rect(X, Y, 5, 5, c[0]);
        if (cellAt(x, y - 1) !== k) rect(X, Y, 5, 1, c[1]);
        if (cellAt(x - 1, y) !== k) rect(X, Y, 1, 5, c[1]);
        if (cellAt(x, y + 1) !== k) rect(X, Y + 4, 5, 1, c[2]);
        if (cellAt(x + 1, y) !== k) rect(X + 4, Y, 1, 5, c[2]);
        rect(X + 1, Y + 1, 2, 1, c[1]);
      }
    }
  }
  function art(t) {
    part(() => {
      poly([[8, 20], [59, 20], [61, 22], [61, 59], [59, 61], [8, 61], [6, 59], [6, 22]], FRAME[1]);
      poly([[8, 20], [59, 20], [61, 22], [61, 56], [59, 58], [8, 58], [6, 56], [6, 22]], grad(6, 20, 61, 58, FRAME.slice(2).reverse()));
    });
    for (let k = 0; k < 6; k++) {
      path([[9 + k * 9, 22], [13 + k * 9, 22]], "#7e4424");
      path([[11 + k * 8, 56], [15 + k * 8, 56]], "#7e4424");
      path([[12 + k * 8, 59], [16 + k * 8, 59]], "#3a1c14");
    }
    rect(8, 23, 52, 32, "#2a1210");
    rect(9, 24, 50, 30, "#4a2418");
    for (const [x, y] of [[7, 22], [58, 22], [7, 55], [58, 55]]) { rect(x, y, 2, 2, "#f4d060"); px(x, y, "#fff8c0"); }
    const names = "FINPTUVWXYZ";
    for (const k of names) piece(k, 9, 24);
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 10; x++) {
        const k = cellAt(x, y);
        if (x < 9 && cellAt(x + 1, y) !== k) rect(9 + x * 5 + 4, 24 + y * 5, 1, 5, "#2a1620");
        if (y < 5 && cellAt(x, y + 1) !== k) rect(9 + x * 5, 24 + y * 5 + 4, 5, 1, "#2a1620");
      }
    }
    // 最後のL字片が降りてはまる
    let lift;
    if (t < 8) lift = 14;
    else if (t < 24) lift = Math.round(14 * (1 - Math.pow((t - 8) / 16, 2)));
    else if (t < 34) lift = 0;
    else lift = Math.round(14 * (0.5 - 0.5 * Math.cos((t - 34) / 14 * Math.PI)));
    if (t >= 34 && lift > 13) lift = 14;
    const hover = lift > 10 ? Math.round(wave(t, 16)) : 0;
    if (lift > 0) {
      rect(39, 24, 20, 5, "#4a2418"); rect(54, 29, 5, 5, "#4a2418");
      rect(40, 25, 18, 1, "#2a1210"); rect(55, 30, 3, 1, "#2a1210");
      part(() => piece("L", 9, 24 - lift + hover), "#2a1620");
    } else {
      part(() => piece("L", 9, 24), "#2a1620");
    }
    if (t >= 24 && t < 32) {
      const r = [2, 3, 4, 3, 3, 2, 1, 1][t - 24];
      spark(36, 19, r); spark(59, 37, r - 1); spark(48, 16, r - 1, "#ffffff");
    }
    if (lift >= 12) { spark(14, 12, 2 + Math.round(wave(t, 12))); spark(26, 15, 1 + Math.round(wave(t, 12, 3))); }
    else if (t < 20 || t >= 34) spark(20, 12, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_pentomino_frame_16bit;
},
function(){
const appl_electric_baby_swing_16bit = (() => {
  // 電動ベビースイング　12fps・48コマ
  const N = 68, PAD = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }

  const WHITE = ["#8c94b4", "#b8c2da", "#dce4f2", "#f4f8ff", "#ffffff"];
  const BLUE = ["#3e6ca0", "#5c94c4", "#86bce0", "#b4dcf4", "#dcf2ff"];
  function art(t) {
    const a = 0.3 * wave(t, 48);
    const px0 = 34, py0 = 13;
    // ゆれる座面
    const R = p => turn(p, px0, py0, a);
    const straps = R([[33, 13], [20, 36], [35, 13], [48, 36]]);
    part(() => {
      line(straps[0][0], straps[0][1], straps[1][0], straps[1][1], "#86bce0", 2);
      line(straps[2][0], straps[2][1], straps[3][0], straps[3][1], "#86bce0", 2);
    });
    const toy = R([[34, 23]])[0];
    const tx = Math.round(toy[0] - a * 8);
    line(toy[0], toy[1] - 7, tx, toy[1], "#6c7090");
    part(() => {
      poly([[tx, toy[1] - 3], [tx + 1, toy[1] - 1], [tx + 4, toy[1] - 1], [tx + 2, toy[1] + 1], [tx + 3, toy[1] + 4], [tx, toy[1] + 2], [tx - 3, toy[1] + 4], [tx - 2, toy[1] + 1], [tx - 4, toy[1] - 1], [tx - 1, toy[1] - 1]], "#ffd840");
      px(tx - 1, toy[1], "#fff8b0");
    });
    const seat = R([[16, 31], [22, 30], [26, 39], [34, 41], [42, 39], [48, 33], [53, 35], [51, 44], [43, 49], [29, 49], [20, 43]]);
    const mid = R([[34, 42]])[0];
    part(() => poly(seat, ball(mid[0], mid[1] - 2, 20, 13, BLUE)));
    const pad = R([[21, 34], [27, 42], [35, 44], [42, 43], [49, 38]]);
    path(pad, "#f4f8ff", 2);
    path(R([[24, 45], [31, 48], [41, 48], [47, 44]]), "#3e6ca0");
    for (const p of R([[27, 46], [33, 47], [39, 46], [45, 43]])) { px(p[0], p[1], "#ffffff"); }
    const pil = R([[23, 35]])[0];
    part(() => oval(pil[0] + 1, pil[1] + 1, 4.5, 3.5, ball(pil[0], pil[1], 6, 5, ["#d88ca0", "#f4b4c0", "#ffd8de", "#fff0f2"])), "#6a3450");
    // 手前の弧フレーム
    part(() => {
      path([[34, 9], [24, 10], [15, 16], [9, 27], [7, 41], [11, 55]], tube(5, 18, WHITE), 4);
      path([[34, 9], [44, 10], [53, 16], [59, 27], [61, 41], [57, 55]], tube(50, 64, WHITE), 4);
    });
    path([[25, 9], [16, 16], [10, 27], [8, 38]], "#ffffff");
    part(() => oval(34, 12, 4.5, 4.5, ball(34, 12, 5, 5, WHITE)));
    oval(34, 12, 1.5, 1.5, "#5c94c4");
    // 台座と操作ダイヤル
    part(() => { poly([[9, 54], [20, 53], [48, 53], [59, 54], [63, 59], [60, 62], [8, 62], [5, 59]], grad(20, 52, 30, 63, WHITE.slice().reverse())); });
    part(() => poly([[22, 51], [46, 51], [49, 62], [19, 62]], grad(20, 50, 40, 66, ["#f4f8ff", "#dce4f2", "#b8c2da"])));
    part(() => oval(34, 56, 5, 4.5, ball(34, 56, 6, 6, BLUE)), "#2a3458");
    const da = -1.57 + 0.9 * wave(t, 48, 1.2);
    line(34, 56, 34 + Math.cos(da) * 4, 56 + Math.sin(da) * 4, "#ffffff");
    px(26, 56, t % 16 < 10 ? "#50e070" : "#2a7040"); px(27, 56, t % 16 < 10 ? "#c0ffc8" : "#2a7040");
    px(42, 56, "#ff8090"); px(43, 56, "#ff8090");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return appl_electric_baby_swing_16bit;
},
function(){
const stat_paper_clips_chain_16bit = (() => {
  // 五色のゼムクリップ鎖　12fps・48コマ
  const N = 72, PAD = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }

  const CLIPS = [["#d82c40", "#ff8890", "#8c1430"], ["#f07c14", "#ffc060", "#a44408"], ["#e8bc10", "#fff478", "#9c7404"], ["#28a448", "#84e478", "#106830"], ["#2874d8", "#84c0ff", "#10408c"]];
  function clip(cx, cy, c, a) {
    const U = [[2, -5], [2, 6], [1, 8], [-1, 8], [-3, 6], [-3, -8], [-1, -10], [4, -10], [6, -8], [6, 8], [3, 11], [-4, 11], [-7, 8], [-7, -4]];
    const P = turn(U.map(([u, v]) => [cx + u, cy + v]), cx, cy, a);
    part(() => {
      const low = P.map(([x, y]) => [x + 1, y]);
      path(low, c[2]);
      path(P.map(([x, y]) => [x, y + 1]), c[2]);
      path(P, c[0]);
      path([P[13], P[12]], c[1]);
      path([P[6], P[7]], c[1]);
      path([P[4], P[5]], c[1]);
      px(P[13][0], P[13][1], "#ffffff");
    });
  }
  function art(t) {
    const swing = i => 7 * Math.pow(Math.max(0, i + 0.3) / 4.3, 1.3) * wave(t, 48, -i * 0.45);
    for (let i = 0; i < 5; i++) {
      const tilt = (i % 2 ? -0.5 : 0.5) + (swing(i + 0.5) - swing(i - 0.5)) * -0.07;
      clip(32 + swing(i), 13 + i * 10, CLIPS[i], tilt);
    }
    const g = t % 16;
    spark(49 + Math.round(swing(1) / 2), 12, [1, 2, 3, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][g]);
    spark(16 + Math.round(swing(2) / 2), 30, [0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0][g]);
    spark(50 + Math.round(swing(4) / 3), 46, [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 2][g]);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_paper_clips_chain_16bit;
},
function(){
const furn_cobbler_bench_table_16bit = (() => {
  // 靴職人の作業ベンチ　12fps・48コマ
  const N = 72, PAD = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y));
      }
    }
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  const W0 = ["#4a2816", "#6c3c1e", "#8e5428", "#b07036", "#cc8c48", "#e8b066"];
  const LEATHER = ["#5a1c1c", "#8a2c24", "#b44430", "#d86a44"];
  function art(t) {
    const out = Math.round(3.6 * pulse(t, 10, 18, 30, 40));
    // 奥の脚
    part(() => { poly([[14, 41], [19, 41], [17, 56], [13, 56]], W0[1]); poly([[51, 41], [56, 41], [58, 56], [54, 56]], W0[1]); });
    // 道具
    part(() => cap(43, 27, 40, 12, 1.6, 1.6, W0.slice(2)));
    part(() => { poly([[34, 10], [45, 7], [46, 12], [35, 15]], grad(34, 8, 44, 16, ["#d8e0ec", "#98a4b8", "#646c84"])); });
    part(() => { cap(52, 29, 55, 19, 2.4, 2, ["#7a1c14", "#b83424", "#e8604a"]); line(55, 19, 57, 11, "#b8c4d8", 1); px(56, 14, "#ffffff"); });
    part(() => { line(48, 30, 47, 18, "#8c94a8", 2); poly([[44, 18], [50, 18], [48, 14], [46, 14]], "#b8c4d8"); });
    // 天板
    part(() => poly([[8, 31], [56, 31], [63, 41], [4, 41]], grad(10, 30, 50, 44, W0.slice().reverse().slice(0, 4))));
    part(() => poly([[4, 41], [63, 41], [62, 47], [5, 47]], htube(40, 50, W0)));
    path([[5, 41], [62, 41]], "#f4c880");
    path([[9, 34], [17, 34], [20, 35], [28, 35]], "#8e5428");
    path([[7, 38], [13, 38], [16, 37], [24, 38], [30, 38]], "#8e5428");
    path([[36, 39], [46, 39], [50, 38], [58, 39]], "#8e5428");
    path([[8, 44], [20, 44], [24, 45], [34, 45]], "#4a2816");
    // 革張りの座面
    part(() => poly([[11, 32], [27, 32], [29, 39], [8, 39]], grad(10, 31, 27, 42, LEATHER.slice().reverse())), "#3a1414");
    for (let x = 12; x < 27; x += 3) { px(x, 33, "#f4c880"); px(x - 1, 38, "#f4c880"); }
    // 仕切り箱
    part(() => {
      poly([[35, 25], [58, 25], [60, 30], [33, 30]], "#3a1c10");
      poly([[33, 30], [60, 30], [60, 37], [33, 37]], htube(29, 40, W0));
    });
    path([[35, 25], [58, 25]], W0[5]); path([[33, 30], [60, 30]], W0[5]);
    path([[42, 26], [41, 29]], W0[3], 1); path([[50, 26], [51, 29]], W0[3], 1);
    for (const [x, c] of [[37, "#f4d060"], [39, "#c49830"], [38, "#e8b840"], [56, "#c8d0e0"], [54, "#8c94a8"]]) px(x, 27 + (x % 2), c);
    for (const x of [37, 45, 53]) { oval(x + 1, 34, 1.6, 1.6, "#2a1008"); px(x + 1, 36, W0[5]); }
    // 手前の脚
    for (const [a, b] of [[7, 6], [55, 57]]) {
      part(() => poly([[a, 47], [a + 6, 47], [b + 5, 62], [b, 62]], tube(Math.min(a, b), Math.max(a, b) + 6, W0)));
      path([[b + 1, 60], [b + 4, 60]], "#4a2816");
    }
    part(() => rect(13, 52, 41, 3, W0[2]));
    path([[13, 52], [53, 52]], W0[4]);
    // 小引き出し
    rect(27, 47, 22, 4, "#2a1008");
    part(() => {
      poly([[27, 46 + out], [49, 46 + out], [49, 53 + out], [27, 53 + out]], grad(27, 46 + out, 49, 54 + out, ["#e8b066", "#cc8c48", "#b07036"]));
    });
    if (out > 0) { rect(28, 46, 20, out, "#5a3018"); path([[28, 46 + out - 1], [47, 46 + out - 1]], "#e8b066"); }
    path([[28, 47 + out], [47, 47 + out]], "#f4c880");
    part(() => oval(38, 50 + out, 2.2, 1.6, ball(38, 50 + out, 3, 3, ["#8c6410", "#d4a020", "#ffe060"])), "#3a1c08");
    const g = (t + 4) % 24;
    if (g < 8) spark(62 - 4, 17, [1, 2, 3, 3, 2, 2, 1, 1][g]);
    if (g > 11 && g < 19) spark(14, 25, [1, 2, 2, 3, 2, 1, 1][g - 12]);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_cobbler_bench_table_16bit;
},
function(){
const dev_cable_reel_extension_16bit = (() => {
  // 橙の延長コードドラム　12fps・48コマ
  const N = 68, PAD = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const ORANGE = ["#8c2c08", "#bc4408", "#e86010", "#ff8420", "#ffac44", "#ffd488"];
  const IRON = ["#1c1c28", "#303040", "#4a4c60", "#70748c", "#a4a8bc"];
  function art(t) {
    const a = 0.5 * wave(t, 48);
    const cx = 33, cy = 31;
    // 脚
    part(() => {
      path([[33, 33], [14, 59]], IRON[2], 3); path([[36, 33], [55, 59]], IRON[2], 3);
      path([[9, 60], [24, 60]], IRON[3], 3); path([[45, 60], [60, 60]], IRON[3], 3);
      path([[20, 52], [50, 52]], IRON[1], 2);
    });
    // 奥の円盤と巻いたコード
    part(() => oval(cx + 6, cy - 2, 22, 23, ball(cx + 6, cy - 2, 23, 24, ORANGE.slice(0, 4))));
    part(() => oval(cx + 3, cy - 1, 20, 21, ball(cx + 3, cy - 1, 21, 22, IRON.slice(0, 4))));
    for (let k = -2; k <= 3; k++) {
      arc(cx + 3 + (k % 2), cy - 1, 19 - Math.abs(k % 2), 20 - Math.abs(k % 2), -1.45 + k * 0.16, -1.2 + k * 0.16, "#8488a0");
      arc(cx + 4, cy - 1, 18 + (k % 2), 19 + (k % 2), k * 0.2 - 0.1, k * 0.2 + 0.05, "#14141c");
    }
    // 垂れたコードとプラグ
    const sw = Math.round(2 * wave(t, 48, 1));
    part(() => path([[50, 40], [56, 44], [58 + sw, 49], [57 + sw, 52]], IRON[1], 2), "#08080c");
    part(() => { rect(55 + sw, 52, 6, 5, IRON[3]); rect(55 + sw, 52, 6, 1, IRON[4]); rect(56 + sw, 57, 1, 3, "#e8c860"); rect(59 + sw, 57, 1, 3, "#e8c860"); });
    // 手前の円盤
    part(() => oval(cx, cy, 22, 23, ball(cx, cy, 24, 25, ORANGE, 0.6)));
    arc(cx, cy, 20, 21, 2.5, 4.6, "#ffd488");
    arc(cx, cy, 20, 21, -0.5, 1.4, "#8c2c08");
    // 回転する肉抜き穴
    for (let k = 0; k < 6; k++) {
      const th = a + k * Math.PI / 3 + 0.25;
      const pts = [];
      for (const [r, d] of [[13.5, -0.3], [18.5, -0.3], [19, 0], [18.5, 0.3], [13.5, 0.3]]) pts.push([cx + Math.cos(th + d) * r, cy + Math.sin(th + d) * r]);
      part(() => { poly(pts, "#242430"); }, "#8c2c08");
      arc(cx, cy, 16, 16, th - 0.22, th + 0.22, "#4a4c60");
      arc(cx, cy, 14, 14, th - 0.2, th + 0.2, "#34364a");
    }
    // 中央の差し込み盤
    part(() => oval(cx, cy, 11, 11, ball(cx, cy, 13, 13, ["#6c708c", "#a8acc4", "#d8dcec", "#f4f6ff"])), "#4a1c08");
    for (const [dx, dy] of [[-6, -6], [1, -6], [-6, 1], [1, 1]]) {
      part(() => rect(cx + dx, cy + dy, 6, 6, "#f4f6ff"), "#4a4c60");
      rect(cx + dx + 1, cy + dy + 1, 1, 3, "#20202c"); rect(cx + dx + 4, cy + dy + 1, 1, 3, "#20202c");
      px(cx + dx + 2, cy + dy + 4, "#20202c"); px(cx + dx + 3, cy + dy + 4, "#20202c");
    }
    const lit = t % 24 < 15;
    part(() => oval(cx, cy - 15, 2.5, 2.5, lit ? "#ff2838" : "#8c1420"), "#3a0810");
    if (lit) {
      px(cx - 1, cy - 16, "#ffd0d0"); px(cx, cy - 16, "#ff9090");
      for (const [dx, dy] of [[-6, -1], [6, -1], [-5, -4], [5, -4]]) { px(cx + dx, cy - 15 + dy, "#ff5860"); px(cx + dx + Math.sign(dx), cy - 15 + dy + Math.sign(dy + 1), "#ff5860"); }
    }
    // 持ち手
    part(() => path([[22, 9], [24, 4], [42, 4], [44, 9]], IRON[2], 2));
    path([[27, 4], [39, 4]], IRON[4]);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_cable_reel_extension_16bit;
},
function(){
const street_venice_water_gate_post_16bit = (() => {
  // 運河の縞模様係船杭　12fps・48コマ
  const N = 72, PAD = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const RED = ["#7c1420", "#b42030", "#e43840", "#ff7060"];
  const BLUE = ["#142468", "#1c3c9c", "#2c60d0", "#60a0f4"];
  const PALE = ["#9498b8", "#c4c8e0", "#eceef8", "#ffffff"];
  function post(x, top, c, sway, lean) {
    const w = 11, bot = 52;
    const X = y => x + Math.round(lean * (bot - y) / 45 + sway * (bot - y) / 45);
    part(() => {
      for (let y = top + 5; y <= bot; y++) {
        const ox = X(y);
        for (let i = 0; i < w; i++) {
          const band = Math.floor((y + i * 0.7 + 48) / 6) % 2;
          px(ox + i, y, tube(ox, ox + w - 1, band ? c : PALE, 0.4)(ox + i, y));
        }
      }
    });
    const tx = X(top + 4);
    part(() => { rect(tx - 1, top + 3, w + 2, 3, "#e8b020"); rect(tx - 1, top + 3, w + 2, 1, "#fff080"); rect(tx + 8, top + 4, 4, 2, "#a46c10"); });
    part(() => oval(tx + 5, top, 3, 3, ball(tx + 5, top, 4, 4, ["#8c5c10", "#d49c18", "#ffd838", "#fff8b0"])));
  }
  function art(t) {
    const sw = 0.9 * wave(t, 48);
    // 水面
    part(() => oval(33, 53, 29, 9, grad(33, 43, 33, 62, ["#7cd8f4", "#3cb0e4", "#1c84c8", "#105c9c"])), "#0c2c58");
    post(12, 13, BLUE, sw * 0.6, -3);
    post(43, 17, RED, -sw * 0.6, 3);
    post(27, 6, RED, sw, 0);
    // 束ねる綱
    part(() => {
      path([[10, 33], [20, 36], [32, 37], [46, 36], [56, 33]], "#c89848", 3);
    }, "#4a2c10");
    for (let x = 12; x < 56; x += 4) { const y = 33 + Math.round(4 * Math.sin((x - 10) / 46 * Math.PI)); px(x, y - 1, "#f4d890"); px(x + 1, y + 1, "#8c6428"); }
    // 杭の根元の波紋
    for (const [cx, k] of [[17, 0], [32, 16], [48, 32]]) {
      const q = ((t + k) % 24) / 24;
      oval(cx, 52, 7, 1.6, "#105c9c");
      arc(cx, 52, 6 + q * 5, 2 + q * 3, 0.1, 3.05, q < 0.6 ? "#e8fcff" : "#7cd8f4");
      path([[cx - 4, 53], [cx + 3, 53]], "#b4ecff");
    }
    for (let i = 0; i < 6; i++) {
      const x = 9 + i * 9 + Math.round(2 * wave(t, 24, i)), y = 56 + (i * 3) % 5;
      path([[x, y], [x + 4, y]], (t + i * 8) % 24 < 12 ? "#b4ecff" : "#3cb0e4");
    }
    const g = t % 24;
    if (g < 7) spark(56, 46, [1, 2, 3, 3, 2, 1, 1][g], "#e8fcff", "#105c9c");
    if (g > 11 && g < 19) spark(10, 55, [1, 2, 3, 2, 2, 1, 1][g - 12], "#e8fcff", "#105c9c");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_venice_water_gate_post_16bit;
},
function(){
const sci_drosophila_genetics_vial_16bit = (() => {
  // ショウジョウバエの飼育瓶　12fps・48コマ
  const N = 72, PAD = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const AGAR = ["#c89c30", "#e4bc48", "#f8d868", "#fff09c"];
  const COTTON = ["#b4b0c8", "#dcd8e8", "#f6f4fa", "#ffffff"];
  function fly(x, y, t, face) {
    x = Math.round(x); y = Math.round(y);
    const up = t % 4 < 2;
    const X = d => x + d * face;
    part(() => {
      if (up) { oval(X(-2), y - 4, 2, 2.6, "#d8f4ff"); px(X(-2), y - 5, "#ffffff"); }
      else { oval(X(-5), y - 1, 3, 1.3, "#d8f4ff"); px(X(-6), y - 1, "#ffffff"); }
    }, "#4c6888");
    part(() => { oval(X(-2), y + 1, 3, 2.2, ball(X(-2), y + 1, 4, 3, ["#5c3414", "#8c5820", "#c48c38", "#e8bc68"])); }, "#24120c");
    px(X(-3), y + 1, "#3c200c"); px(X(-3), y + 2, "#3c200c"); px(X(-1), y + 1, "#3c200c");
    part(() => oval(X(2), y, 2.2, 2.2, "#8c5820"), "#24120c");
    oval(X(3), y - 1, 1.3, 1.3, "#e8202c"); px(X(3), y - 2, "#ffb0b0"); px(X(1), y - 2, "#e8202c");
    for (const d of [-3, 0, 2]) { px(X(d), y + 4, "#24120c"); px(X(d - 1), y + 5, "#24120c"); }
  }
  function art(t) {
    // ガラス管の内側
    part(() => { poly([[19, 12], [47, 12], [47, 56], [44, 60], [39, 62], [27, 62], [22, 60], [19, 56]], grad(19, 12, 47, 40, ["#f4feff", "#dcf4fa", "#c4e8f4", "#b0dcec"])); }, "#2c4868");
    // 寒天培地
    part(() => {
      poly([[21, 49], [45, 49], [45, 55], [43, 58], [38, 60], [28, 60], [23, 58], [21, 55]], tube(20, 46, AGAR));
      oval(33, 49, 12, 2, "#fff09c");
    }, "#8c6418");
    for (const [x, y] of [[26, 54], [33, 57], [39, 53], [29, 51], [42, 50], [36, 49]]) { px(x, y, "#a47820"); px(x + 1, y, "#fff8c0"); }
    // 虫
    const a = t / 48 * Math.PI * 2;
    fly(34 + Math.sin(a) * 6, 29 + Math.sin(a * 2) * 5, t, Math.cos(a) >= 0 ? 1 : -1);
    const hop = Math.abs(Math.sin(a * 2));
    fly(31 + Math.sin(a) * 3, 45 - hop * 7, hop > 0.3 ? t : 2, 1);
    fly(40, 20 + Math.round(wave(t, 24)), t + 2, -1);
    // ガラスの反射と縁
    path([[22, 20], [22, 50]], "#ffffff"); path([[23, 20], [23, 30]], "#ffffff"); path([[23, 34], [23, 37]], "#ffffff");
    path([[44, 22], [44, 46]], "#f4feff");
    const g = 16 + t % 48;
    if (g < 46) { px(22, g, "#8cf0ff"); px(22, g + 1, "#8cf0ff"); px(44, g + 4, "#ffffff"); }
    for (let y = 26; y <= 44; y += 6) path([[41, y], [44, y]], "#5c88a8");
    part(() => { rect(17, 14, 33, 3, tube(17, 49, ["#8cc0d8", "#b8e4f0", "#e4faff", "#ffffff"])); }, "#2c4868");
    // 綿栓
    part(() => {
      oval(26, 10, 5.5, 4.5, ball(26, 10, 7, 6, COTTON)); oval(40, 10, 5.5, 4.5, ball(40, 10, 7, 6, COTTON));
      oval(33, 8, 7, 5, ball(33, 8, 8, 6, COTTON)); rect(21, 11, 25, 3, "#f6f4fa");
    }, "#4c4868");
    arc(29, 10, 3, 3, 0.2, 2.2, "#b4b0c8"); arc(37, 9, 3, 3, 0.6, 2.6, "#b4b0c8"); arc(33, 11, 4, 2, 3.6, 5.6, "#dcd8e8");
    if (t % 24 < 6) spark(51, 24, [1, 2, 3, 3, 2, 1][t % 24], "#ffffff");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_drosophila_genetics_vial_16bit;
},
function(){
const terr_beaver_dam_pond_16bit = (() => {
  // ビーバーのダム湖　12fps・48コマ
  const N = 72, PAD = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y));
      }
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const LOG = ["#3c200e", "#5e3418", "#844c22", "#ac6c30", "#d09048"];
  const GRASS = ["#1c5c2c", "#2c8438", "#4cac40", "#84d050"];
  function log(x0, y0, x1, y1, r) {
    part(() => cap(x0, y0, x1, y1, r, r, LOG), "#24100a");
    part(() => oval(x1, y1, r, r, "#e8b870"), "#24100a");
    oval(x1, y1, r * 0.55, r * 0.55, "#b07838"); px(x1, y1, "#f8d898");
  }
  function tree(x, y, h) {
    part(() => {
      for (let k = 0; k < 3; k++) poly([[x, y - h + k * 4], [x + 3 + k, y - h + 7 + k * 4], [x - 3 - k, y - h + 7 + k * 4]], grad(x - 4, y - h, x + 5, y, GRASS.slice().reverse()));
    }, "#0c2c1c");
  }
  function art(t) {
    // 地面の台座
    part(() => { poly([[4, 30], [9, 21], [22, 15], [46, 14], [58, 20], [63, 31], [63, 50], [55, 59], [40, 63], [22, 62], [9, 56], [4, 46]], grad(10, 14, 50, 66, ["#c09058", "#9c6c3c", "#744c2c", "#4c301c"])); });
    part(() => { poly([[4, 30], [9, 21], [22, 15], [46, 14], [58, 20], [63, 31], [62, 43], [54, 50], [40, 54], [22, 53], [9, 48], [4, 40]], grad(10, 14, 50, 56, GRASS.slice().reverse())); }, "#143c20");
    // 上流の池
    part(() => poly([[9, 30], [15, 23], [27, 19], [45, 19], [55, 25], [59, 33], [50, 36], [28, 39], [12, 38]], grad(30, 18, 30, 40, ["#2c6cc0", "#3890dc", "#54b4ec", "#8cdcf8"])), "#1c3c64");
    for (let i = 0; i < 4; i++) {
      const x = 14 + i * 11 + ((t + i * 12) % 48) / 8, y = 24 + (i % 2) * 8;
      path([[x, y], [x + 4, y]], (t + i * 12) % 48 < 34 ? "#d4f4ff" : "#8cdcf8");
    }
    // 下流の小川
    part(() => poly([[18, 47], [50, 45], [48, 53], [52, 59], [42, 63], [30, 62], [27, 55]], grad(30, 46, 40, 63, ["#3890dc", "#54b4ec", "#8cdcf8"])), "#1c3c64");
    // 泳ぐビーバー
    const bx = Math.round(33 + 4 * wave(t, 48)), by = 27 + Math.round(wave(t, 24) * 0.8);
    arc(bx, by + 4, 9, 2.5, 0, 6.28, "#d4f4ff");
    part(() => {
      oval(bx, by, 6, 5, ball(bx, by, 7, 6, LOG.slice(1)));
      oval(bx - 4, by - 4, 1.8, 1.8, "#844c22"); oval(bx + 4, by - 4, 1.8, 1.8, "#844c22");
    }, "#24100a");
    oval(bx, by + 2, 3.5, 2.2, "#e8c090");
    px(bx - 3, by - 1, "#140808"); px(bx + 3, by - 1, "#140808"); px(bx - 3, by - 2, "#ffffff"); px(bx + 3, by - 2, "#ffffff");
    rect(bx - 1, by + 1, 3, 1, "#3c1c14"); px(bx, by + 3, "#ffffff"); px(bx, by + 4, "#ffffff");
    // ダム
    part(() => poly([[7, 40], [20, 36], [46, 34], [60, 33], [61, 43], [48, 47], [20, 50], [8, 46]], "#4c2c18"), "#24100a");
    log(10, 39, 31, 40, 2.6);
    log(30, 37, 55, 34, 2.6);
    log(15, 49, 24, 38, 2.2);
    log(52, 45, 41, 36, 2.2);
    log(8, 45, 24, 45, 2.8);
    log(36, 45, 58, 39, 2.8);
    log(20, 41, 39, 47, 2.4);
    for (const [x, y, a, b] of [[13, 37, 6, 33], [47, 37, 55, 29], [27, 40, 22, 33], [45, 42, 52, 50]]) { line(x, y, a, b, "#24100a", 2); line(x, y, a, b, "#ac6c30"); }
    // 隙間から落ちる小滝
    for (const [x, top, w] of [[29, 45, 4], [34, 46, 3], [44, 44, 2]]) {
      for (let i = 0; i < w; i++) {
        for (let y = top; y < 55; y++) {
          const q = (y - t + i * 5 + 480) % 8;
          px(x + i, y, q < 3 ? "#ffffff" : q < 6 ? "#b4ecff" : "#54b4ec");
        }
      }
      const f = (t + x) % 8;
      oval(x + w / 2 - 0.5, 55, w / 2 + 1 + (f < 4 ? 1 : 0), 1.3, "#ffffff");
      px(x - 2, 53 - (f < 4 ? 1 : 0), "#e8fcff"); px(x + w + 1, 54 - (f < 4 ? 0 : 1), "#e8fcff");
    }
    for (let i = 0; i < 3; i++) {
      const y = 56 + ((t + i * 8) % 24) / 4;
      path([[32 + i * 5, y], [35 + i * 5, y]], "#d4f4ff");
    }
    tree(12, 26, 17); tree(20, 21, 13); tree(54, 26, 18);
    for (const [x, y] of [[9, 48], [15, 52], [57, 47], [52, 52]]) {
      path([[x, y], [x - 1, y - 3]], "#84d050"); path([[x + 1, y], [x + 1, y - 4]], "#4cac40"); path([[x + 2, y], [x + 4, y - 3]], "#84d050");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_beaver_dam_pond_16bit;
}
]);
