window.pixelBatch("9941-16bit",[
function(){
const deco_bunting_pastel_16bit = (() => {
  // パステル三角旗　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function area(x0, y0, x1, y1, shade) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, shade);
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }

  const FLAGS = [
    ["#b84a74", "#e2729a", "#ff9fbd", "#ffc6d9", "#fff0f5"],
    ["#3f73b5", "#639fdb", "#90c6f5", "#bfe2ff", "#eef8ff"],
    ["#c4912f", "#e9bc52", "#ffdd80", "#ffefb2", "#fffbe6"],
    ["#348f71", "#5cbc99", "#8cdcbc", "#bdf0da", "#ecfff7"]
  ];
  const CX = [14, 27, 41, 54];
  const MOTIFS = [
    [[-2, -1], [-1, -2], [1, -2], [2, -1], [-2, 0], [-1, -1], [0, -1], [1, -1], [2, 0], [-1, 0], [0, 0], [1, 0], [0, 1]],
    [[-3, -2], [-2, -2], [-3, -1], [-2, -1], [2, -1], [3, -1], [2, 0], [3, 0], [-1, 3], [0, 3], [-1, 4], [0, 4]],
    [[-4, -1], [-3, -1], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1], [3, -1], [4, -1], [-2, 3], [-1, 3], [0, 3], [1, 3], [2, 3]],
    [[0, -3], [0, -2], [-1, -1], [0, -1], [1, -1], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [-1, 1], [0, 1], [1, 1], [-2, 2], [2, 2]]
  ];
  function ropeY(x, bob) {
    const u = (x - 33.5) / 28;
    return 15 + (10 + bob) * (1 - u * u);
  }
  function rope(bob, hi, lo) {
    part(() => {
      for (let x = 7; x <= 60; x++) {
        const y = Math.round(ropeY(x, bob));
        px(x, y, x % 3 ? hi : lo); px(x, y + 1, lo);
      }
    });
  }
  function art(t) {
    const a = t * Math.PI / 24;
    const bob = Math.sin(a * 2);
    rope(bob, "#e8c89c", "#a87850");
    for (let i = 0; i < 4; i++) {
      const R = FLAGS[i], cx = CX[i], ph = a * 2 - i * 1.25;
      const sway = 3 * Math.sin(ph), H = 25 - 1.6 * Math.cos(ph);
      const y0 = ropeY(cx, bob), slope = (ropeY(cx + 3, bob) - ropeY(cx - 3, bob)) / 6;
      const offAt = k => sway * k * k + Math.sin(k * 4 - ph) * k;
      part(() => {
        area(cx - 10, y0 - 5, cx + 10, y0 + H + 5, (x, y) => {
          const j = y - y0 - slope * (x - cx) - 1;
          if (j < -0.5 || j > H) return null;
          const k = Math.max(0, j / H), half = 6.2 * (1 - k) + 0.35;
          const d = x - cx - offAt(k);
          if (Math.abs(d) > half) return null;
          const u = d / 6.2;
          if (j < 2) return pick(R, 0.35 - u * 0.2);
          if (j < 3) return x % 2 ? R[4] : R[1];
          return pick(R, 0.55 - u * 0.18 + 0.27 * Math.sin(u * 2.6 + k * 3.4 - ph));
        });
        const mx = Math.round(cx + offAt(0.34)), my = Math.round(y0 + 10);
        for (const [dx, dy] of MOTIFS[i]) px(mx + dx, my + dy, i === 2 ? "#c4912f" : R[0]);
      });
    }
    rope(bob, "#f4dcb4", "#b4875c");
    for (const x of [8, 27.5, 40.5, 59]) {
      const y = ropeY(x, bob);
      if (x === 8 || x === 59) {
        const sw = Math.round(Math.sin(a * 2 + x) * 1.4);
        part(() => {
          line(x, y + 2, x + sw * 0.5, y + 8, "#b4875c");
          for (let j = 0; j < 7; j++) {
            const w = j < 2 ? 1 : 2;
            for (let i = -w; i <= w; i++) if (j < 2 || i % 2 === 0) px(x + sw * (0.5 + j / 10) + i, y + 9 + j, j < 2 ? "#c4912f" : i < 0 ? "#ffb9cf" : i === 0 ? "#ff9fbd" : "#e2729a");
          }
        });
        part(() => oval(x, y + 0.5, 2, 2, ball(x, y + 0.5, 2.6, 2.6, ["#7a4a28", "#b4763c", "#e0a860", "#ffd699"])));
      } else {
        part(() => { rect(x - 1, y - 2, 2, 5, "#d9a45c"); rect(x - 1, y - 2, 1, 3, "#ffe0a8"); });
      }
    }
    twinkle(t, 4, 11, 12, 3, "#fff3a0");
    twinkle(t, 20, 34, 13, 3, "#ffffff");
    twinkle(t, 36, 57, 13, 3, "#fff3a0");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_bunting_pastel_16bit;
},
function(){
const deco_glass_bottle_sand_16bit = (() => {
  // 彩り砂のガラス瓶　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function area(x0, y0, x1, y1, shade) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, shade);
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function interp(table, y) {
    if (y < table[0][0] || y > table[table.length - 1][0]) return -1;
    for (let i = 1; i < table.length; i++) {
      const a = table[i - 1], b = table[i];
      if (y <= b[0]) return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0] || 1);
    }
    return -1;
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }

  const CXB = 31;
  const SHAPE = [[15, 7], [20, 7], [22, 9], [25, 14], [28, 17.5], [32, 19], [54, 19], [58, 17], [60, 14], [61, 11]];
  const SAND = [
    ["#c9507c", "#e87a9e", "#ff9fbc", "#ffc6d8"],
    ["#c58a12", "#eab324", "#ffd53e", "#ffec8c"],
    ["#b7b4cc", "#dcdbea", "#f6f5fc", "#ffffff"],
    ["#2a7fbe", "#3fa6dc", "#6cc8ee", "#a8e4fa"]
  ];
  const TOP = [31, 38.5, 45.5, 52.5];
  function bottle(t) {
    const sweep = t * 3.2 + 6;
    area(11, 15, 51, 61, (x, y) => {
      const h = interp(SHAPE, y);
      const d = x - CXB;
      if (h < 0 || Math.abs(d) > h + 0.3) return null;
      const u = d / h;
      const shine = Math.abs(x + y * 0.6 - sweep) < 1.6;
      if (Math.abs(d) > h - 1.7 || y > 59) return shine ? W : u < -0.3 ? "#d9f4ff" : u < 0.5 ? "#a9daf0" : "#6fadd2";
      let layer = -1;
      for (let k = 0; k < 4; k++) {
        if (y >= TOP[k] + Math.round(2 * Math.sin(x * 0.27 + k * 1.9) + Math.sin(x * 0.61 + k))) layer = k;
      }
      if (layer < 0) return shine ? W : u < -0.45 ? "#f4fcff" : u < 0.45 ? "#dcf3fc" : "#bfe4f4";
      const grain = (x * 7 + y * 13 + (x * y) % 11) % 13;
      let l = 0.62 - u * 0.34 + (grain === 0 ? 0.3 : grain === 6 ? -0.25 : 0);
      if (shine) l += 0.35;
      return pick(SAND[layer], l);
    });
  }
  function shell(sx, sy) {
    part(() => {
      area(sx - 9, sy - 1, sx + 9, sy + 13, (x, y) => {
        const dx = x - sx, dy = y - sy;
        const r = Math.hypot(dx, dy), an = Math.atan2(dx, dy);
        if (Math.abs(an) > 1.02) return null;
        const lobe = Math.abs(Math.sin(an * 7.5));
        if (r > 10.2 + lobe * 1.4) return null;
        if (r > 2.5 && lobe < 0.35) return an < 0 ? "#f08c98" : "#d8687e";
        return pick(["#e8808e", "#ffaaa6", "#ffd0c0", "#ffeee2"], 0.68 - an * 0.4 + (r > 8 ? 0.15 : -0.05));
      });
      rect(sx - 3, sy - 1, 7, 3, "#ffd0c0");
      rect(sx - 3, sy - 1, 7, 1, "#ffeee2");
    });
  }
  function art(t) {
    const a = t * Math.PI / 24;
    part(() => bottle(t));
    part(() => {
      rect(CXB - 9, 13, 19, 4, (x, y) => y === 13 ? "#eefbff" : x < CXB - 4 ? "#cdeefc" : x < CXB + 4 ? "#a9daf0" : "#6fadd2");
      rect(CXB - 7, 14, 2, 2, W);
    });
    part(() => {
      poly([[CXB - 6, 4], [CXB + 6, 4], [CXB + 7, 6], [CXB + 6, 12], [CXB - 6, 12], [CXB - 7, 6]], (x, y) => {
        if (y < 7) return x < CXB + 2 ? "#f6cf95" : "#e0ad6c";
        if ((x * 5 + y * 3) % 11 === 0) return "#7a4522";
        return x < CXB - 3 ? "#dca35e" : x < CXB + 3 ? "#bd7e42" : "#93592c";
      });
    });
    // ガラス面の反射
    part(() => {
      rect(CXB - 15, 30, 2, 18, W); rect(CXB - 15, 51, 2, 3, W);
      rect(CXB - 12, 27, 1, 5, W); rect(CXB + 14, 34, 1, 9, "#f0fbff");
    }, null);
    const sway = Math.round(2 * Math.sin(a * 2));
    part(() => {
      rect(CXB - 8, 18, 17, 2, (x, y) => (x + y) % 3 ? "#d6a45e" : "#8a5a2c");
      rect(CXB + 7, 17, 4, 4, "#c28c48"); rect(CXB + 7, 17, 2, 2, "#ecc888");
    });
    part(() => {
      line(CXB + 9, 21, 49 + sway, 28, "#b07c3c");
      line(CXB + 10, 20, 50 + sway, 27, "#d6a45e");
    });
    shell(49 + sway, 29);
    part(() => {
      const p = [];
      for (let i = 0; i < 10; i++) {
        const an = -Math.PI / 2 + i * Math.PI / 5 - 0.18, r = i % 2 ? 3.2 : 8;
        p.push([14 + Math.cos(an) * r, 55.5 + Math.sin(an) * r * 0.9]);
      }
      poly(p, (x, y) => (x + y * 1.4 < 88 ? "#ffb04a" : x + y * 1.4 < 97 ? "#f58a2c" : "#d26420"));
      for (const q of [[14, 55], [14, 51], [10, 54], [18, 54], [12, 59], [16, 59]]) px(q[0], q[1], "#ffe2a8");
    });
    twinkle(t, 2, 52, 36, 4);
    twinkle(t, 18, 19, 34, 3);
    twinkle(t, 32, 54, 13, 3, "#aee6ff");
    twinkle(t, 40, 10, 24, 3, "#aee6ff");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_glass_bottle_sand_16bit;
},
function(){
const deco_table_candle_red_16bit = (() => {
  // 赤いピラーキャンドル　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function area(x0, y0, x1, y1, shade) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, shade);
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }

  const RED = ["#6e0a1c", "#9c121f", "#c71d26", "#e93a33", "#ff765a"];
  function flame(cx, base, h, lean, w, colorAt) {
    area(cx - 9, base - h - 1, cx + 9, base + 2, (x, y) => {
      const k = (base - y) / h;
      if (k < -0.14 || k > 1) return null;
      const half = k >= 0.3 ? w * (1 - (k - 0.3) / 0.7) * (1 + (k - 0.3) * 0.45) : w * Math.sqrt(Math.max(0, 1 - Math.pow((0.3 - k) / 0.45, 2)));
      const d = x - cx - lean * k * k;
      return Math.abs(d) <= half + 0.25 ? colorAt(k, d) : null;
    });
  }
  function art(t) {
    const a = t * Math.PI / 24;
    const lean = 1.7 * Math.sin(a * 3) + 0.8 * Math.sin(a * 5 + 1);
    const h = 15 + Math.round(1.2 * Math.sin(a * 4) + 0.6 * Math.sin(a * 7));
    // 広がる光の輪
    for (let k = 0; k < 2; k++) {
      const q = ((t + k * 12) % 24) / 24, r = 9 + q * 8;
      part(() => {
        for (let i = 0; i < 14; i++) {
          const an = i * Math.PI / 7 + k * 0.22;
          const x = Math.round(34 + Math.cos(an) * r * 1.25), y = Math.round(19 + Math.sin(an) * r * 0.9);
          const c = q < 0.4 ? "#ffb01f" : q < 0.7 ? "#ffca45" : "#ffe08a";
          px(x, y, c);
          if (q < 0.6) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
        }
      }, null);
    }
    part(() => {
      oval(34, 55, 26, 7, "#a7a9c8");
      oval(34, 53, 26, 7, ball(30, 49, 34, 11, ["#b9bcd8", "#d5d8ea", "#ebedf7", "#fbfcff", "#ffffff"]));
      oval(34, 53, 20, 5, "#c9cce2");
      oval(34, 54, 19, 4, "#e7e9f5");
      oval(37, 54, 14, 3, "#bcbfd9");
    });
    part(() => {
      const body = (x, y) => {
        const u = (x - 34) / 12;
        return pick(RED, 0.7 - u * 0.5 - u * u * 0.22 - (y - 40) * 0.004);
      };
      rect(23, 29, 23, 23, body);
      oval(34, 51, 11, 3, body);
      oval(34, 29, 11, 3.5, "#f45040");
    });
    part(() => {
      oval(34, 29, 8, 2, "#b0141f");
      oval(35, 30, 5, 1, "#d6262c");
      rect(28, 29, 4, 1, "#ff9678");
    }, "#8a0f1c");
    // 垂れたロウと光沢
    part(() => {
      rect(26, 31, 3, 7, "#ef4438"); oval(27, 38, 1.4, 1.4, "#ef4438"); rect(26, 31, 1, 7, "#ff8a6e");
      rect(40, 31, 2, 3, "#d8282c"); oval(40.5, 34, 1, 1, "#d8282c");
    }, "#8a0f1c");
    part(() => {
      rect(25, 41, 2, 9, "#ff8a6e"); rect(26, 39, 1, 2, "#ffb49c"); rect(30, 34, 1, 16, "#f45848");
    }, null);
    part(() => line(34, 29, 34 + lean * 0.2, 25, "#3a2230", 2), null);
    part(() => flame(34, 23, h, lean, 5.4, (k, d) => (k > 0.72 ? "#ff6a14" : Math.abs(d) > 3 ? "#ff8a14" : "#ffc21f")), "#b0400c");
    part(() => flame(34, 23, h * 0.66, lean * 0.6, 3.1, (k, d) => (Math.abs(d) > 1.6 || k > 0.62 ? "#ffdf38" : "#fff3a6")), null);
    part(() => flame(34, 23, h * 0.34, lean * 0.3, 1.4, () => "#fffdf0"), null);
    part(() => { rect(33, 25, 3, 1, "#5aaeff"); px(34, 24, "#a6d8ff"); }, null);
    twinkle(t, 10, 51, 13, 3, "#ffe27a", "#b0400c");
    twinkle(t, 34, 16, 19, 3, "#ffe27a", "#b0400c");
    twinkle(t, 22, 14, 53, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_table_candle_red_16bit;
},
function(){
const deco_ceramic_bird_16bit = (() => {
  // 白い小鳥の置物　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function area(x0, y0, x1, y1, shade) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, shade);
    }
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }

  const BLOBS = [[33, 40, 19, 15], [26, 34, 13, 11], [23, 24, 12, 11.5]];
  const GLAZE = ["#817aa6", "#a29ec4", "#c1c1dd", "#dcdef0", "#eef0fa", "#ffffff"];
  const level = new Int8Array(N * N);
  function height(x, y) {
    let acc = 0;
    for (const [cx, cy, rx, ry] of BLOBS) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d < 1) acc += Math.pow((1 - d) * Math.min(rx, ry) ** 2, 1.5);
    }
    const vx = 16, vy = -18;
    const s = Math.max(0, Math.min(1, ((x - 44) * vx + (y - 41) * vy) / (vx * vx + vy * vy)));
    const r = 7 - s * 3.8, e = (x - 44 - s * vx) ** 2 + (y - 41 - s * vy) ** 2;
    if (e < r * r) acc += Math.pow(r * r - e, 1.5);
    return Math.cbrt(acc);
  }
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      level[y * N + x] = -1;
      if (height(x, y) <= 0) continue;
      const gx = (height(x + 1, y) - height(x - 1, y)) / 2, gy = (height(x, y + 1) - height(x, y - 1)) / 2;
      const l = (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1);
      level[y * N + x] = Math.max(0, Math.min(5, Math.floor((l + 0.35) * 4.4)));
    }
  }
  function art(t) {
    part(() => {
      oval(33, 59, 19, 4, (x, y) => (x < 24 ? "#a8693a" : x < 42 ? "#8c522c" : "#6c3c20"));
      oval(33, 56, 19, 4, (x, y) => (x + y * 2 < 132 ? "#eab878" : "#d29658"));
      oval(33, 56, 12, 2, "#e0a868");
      oval(34, 56, 11, 2, "#a8693a");
    });
    const sweep = t * 2.4 - 2;
    const shade = (x, y) => {
      let v = level[y * N + x];
      if (v < 0) return null;
      const d = Math.abs(x * 0.85 + y * 0.55 - sweep);
      if (d < 2) v += 2; else if (d < 4) v += 1;
      return GLAZE[Math.min(5, v)];
    };
    part(() => area(2, 2, 65, 58, shade));
    // 羽根のレリーフ
    part(() => {
      path([[29, 36], [35, 34], [42, 36], [48, 40], [52, 38]], "#a8a6ca");
      path([[29, 37], [30, 42], [35, 46], [43, 46], [48, 43], [52, 38]], "#9894bc");
      path([[30, 35], [35, 33], [42, 35], [48, 39]], W);
      path([[37, 43], [43, 43], [47, 41]], "#b4b3d4");
      // 北欧風の青い小枝
      path([[34, 42], [38, 40], [44, 40]], "#3f6cb0");
      for (const [x, y] of [[36, 39], [40, 38], [44, 39], [37, 42], [41, 42]]) { rect(x, y, 2, 1, "#5f92d6"); px(x, y - 1, "#9cc4f0"); }
    }, null);
    part(() => poly([[12, 22], [5, 26], [12, 29]], (x, y) => (y < 25 ? "#ffd45a" : y < 27 ? "#f5a82c" : "#d57c1c")));
    part(() => { rect(17, 21, 3, 4, K); rect(16, 22, 5, 2, K); rect(17, 22, 2, 1, W); px(19, 24, "#8a84b0"); }, null);
    part(() => { oval(19, 28, 2.4, 1, "#ffb6c4"); px(18, 28, "#ffd6de"); }, null);
    part(() => { rect(19, 16, 5, 2, W); rect(17, 18, 2, 2, W); rect(25, 15, 2, 1, W); }, null);
    twinkle(t, 6, 40, 14, 4, "#fff6b0");
    twinkle(t, 22, 10, 12, 3, "#cfe4ff");
    twinkle(t, 34, 58, 50, 3, "#fff6b0");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_ceramic_bird_16bit;
},
function(){
const mat_copper_ore_16bit = (() => {
  // 銅鉱石の原石　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }

  const ROCK = [[8, 42], [11, 30], [19, 24], [24, 13], [37, 10], [46, 17], [55, 21], [60, 35], [58, 48], [50, 56], [34, 59], [18, 57], [9, 51]];
  const FACETS = [
    ["#c3c6d6", [[19, 24], [24, 13], [37, 10], [40, 22], [28, 28]]],
    ["#9ea2b6", [[37, 10], [46, 17], [55, 21], [46, 29], [40, 22]]],
    ["#9195aa", [[8, 42], [11, 30], [19, 24], [28, 28], [22, 42], [12, 46]]],
    ["#a9adbf", [[28, 28], [40, 22], [46, 29], [44, 44], [30, 46], [22, 42]]],
    ["#6e718a", [[46, 29], [55, 21], [60, 35], [58, 48], [44, 44]]],
    ["#74778f", [[8, 42], [12, 46], [22, 42], [30, 46], [27, 58], [18, 57], [9, 51]]],
    ["#5f627b", [[30, 46], [44, 44], [50, 56], [34, 59], [27, 58]]],
    ["#4b4d67", [[44, 44], [58, 48], [50, 56]]]
  ];
  const VEINS = [
    [[24, 22], [28, 17], [35, 14], [34, 18], [39, 20], [31, 23], [29, 26]],
    [[12, 38], [17, 31], [20, 33], [26, 31], [23, 36], [20, 42], [17, 39]],
    [[31, 40], [34, 34], [40, 34], [45, 28], [45, 35], [40, 38], [39, 43], [36, 40]],
    [[49, 33], [53, 30], [55, 37], [58, 43], [53, 45], [52, 40]],
    [[25, 54], [31, 49], [36, 50], [43, 47], [40, 53], [34, 52], [31, 56]]
  ];
  const CU = [["#86301a", "#c25a2a", "#ee8a44", "#ffc183"], ["#c8642a", "#ffa452", "#ffd596", "#fff7e0"]];
  function nugget(p, pal) {
    const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length;
    part(() => {
      poly(p, (x, y) => (x - cx + (y - cy) > 2 ? pal[0] : pal[1]));
      poly(p.map(q => [cx - 1 + (q[0] - cx) * 0.55, cy - 1 + (q[1] - cy) * 0.55]), pal[2]);
      path([p[0], p[1], p[2]], pal[3]);
      rect(cx - 2, cy - 1, 2, 1, pal[3]);
    }, "#4a1e22");
  }
  function art(t) {
    part(() => {
      poly(ROCK, "#83869d");
      for (const [c, p] of FACETS) poly(p, c);
      path([[20, 24], [28, 28], [40, 22], [46, 29], [55, 22]], "#d4d7e4");
      path([[12, 30], [19, 25], [24, 15], [36, 11]], "#e4e7f2");
      path([[22, 42], [30, 46], [44, 44]], "#8c90a6");
      path([[28, 28], [22, 42], [12, 46]], "#b9bdce");
      path([[44, 44], [46, 29]], "#55586f");
      for (let i = 0; i < 46; i++) {
        const x = 12 + (i * 29) % 45, y = 15 + (i * 17) % 41;
        if (cur[y * N + x]) px(x, y, i % 3 ? "#54566e" : "#c8cbda");
      }
    });
    part(() => {
      path([[23, 35], [28, 35], [33, 38]], "#d46c30", 2);
      path([[31, 23], [34, 28], [38, 33]], "#d46c30", 2);
      path([[43, 34], [47, 37], [50, 37]], "#b04c24", 2);
      path([[37, 42], [36, 45], [34, 49]], "#b04c24");
    }, null);
    for (let i = 0; i < 5; i++) {
      const d = (t - i * 9 + 48) % 48;
      nugget(VEINS[i], CU[d < 7 ? 1 : 0]);
    }
    part(() => {
      poly([[53, 55], [57, 51], [61, 54], [59, 59], [54, 59]], (x, y) => (x + y < 111 ? "#b4b8ca" : x + y < 115 ? "#868aa2" : "#5c5f78"));
      rect(56, 54, 2, 2, "#e07a38"); px(56, 54, "#ffc183");
    });
    part(() => poly([[6, 57], [9, 54], [13, 56], [12, 60], [7, 60]], (x, y) => (x + y < 66 ? "#a4a8bc" : "#6a6d86")));
    const AT = [[32, 18], [18, 34], [39, 36], [53, 35], [33, 50]];
    for (let i = 0; i < 5; i++) twinkle(t, i * 9, AT[i][0], AT[i][1], 4, "#fff4c8", "#8a3a1c");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_copper_ore_16bit;
},
function(){
const mat_crystal_shard_pink_16bit = (() => {
  // 桃色の水晶片　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }

  const ROSE = ["#7a2458", "#a83a74", "#d25a90", "#ee86ac", "#ffadc8", "#ffd2e1", "#ffeef5", "#ffffff"];
  function art(t) {
    const beat = 0.5 - 0.5 * Math.cos(t * Math.PI / 12);
    const lift = beat > 0.75 ? 1 : 0;
    const sweep = t * 4.5 - 6;
    const face = (base, glow) => (x, y) => {
      let v = base + lift;
      if (glow) {
        const d = ((x - 35) / 7) ** 2 + ((y - 40) / 15) ** 2;
        if (d < 0.25 + beat * 0.4) v += 1;
        if (d < beat * 0.2) v += 1;
      }
      if (y + Math.abs(x - 35) * 0.5 > 56) v -= 1;
      const s = Math.abs(x + y * 0.5 - sweep);
      if (s < 2) v += 2; else if (s < 3.5) v += 1;
      return ROSE[Math.max(0, Math.min(7, v))];
    };
    // 左右の小さな結晶
    part(() => {
      poly([[10, 29], [19, 36], [24, 55], [16, 58], [8, 37]], face(3, false));
      poly([[10, 29], [19, 36], [14, 40]], face(5, false));
      poly([[14, 40], [19, 36], [24, 55], [20, 57]], face(2, false));
      line(10, 31, 14, 40, ROSE[6]); line(14, 40, 19, 55, ROSE[5]);
    });
    part(() => {
      poly([[57, 31], [60, 41], [52, 57], [43, 55], [50, 38]], face(3, false));
      poly([[57, 31], [50, 38], [54, 42]], face(5, false));
      poly([[57, 31], [60, 41], [52, 57], [54, 42]], face(1, false));
      line(56, 33, 54, 42, ROSE[5]); line(54, 42, 48, 55, ROSE[4]);
    });
    part(() => {
      poly([[34, 5], [46, 18], [46, 50], [41, 56], [30, 57], [22, 52], [22, 20]], face(3, false));
      poly([[22, 20], [30, 24], [30, 57], [22, 52]], face(3, false));
      poly([[30, 24], [41, 23], [41, 56], [30, 57]], face(4, true));
      poly([[41, 23], [46, 18], [46, 50], [41, 56]], face(2, false));
      poly([[34, 5], [22, 20], [30, 24]], face(5, false));
      poly([[34, 5], [30, 24], [41, 23]], face(6, false));
      poly([[34, 5], [41, 23], [46, 18]], face(3, false));
      line(30, 25, 30, 55, ROSE[6]); line(41, 24, 41, 54, ROSE[5]);
      path([[23, 20], [30, 24], [41, 23], [45, 19]], ROSE[7]);
      line(33, 8, 24, 18, ROSE[7]);
      // 透けて見える内側の面
      path([[23, 38], [29, 33], [29, 27]], ROSE[4 + lift]);
      path([[32, 46], [39, 38], [39, 30]], ROSE[5 + lift]);
      path([[32, 51], [40, 45]], ROSE[3 + lift]);
      rect(32, 27, 2, 9, ROSE[7]); rect(32, 38, 2, 2, ROSE[7]);
      rect(24, 27, 1, 14, ROSE[5]);
    });
    part(() => {
      poly([[10, 57], [16, 52], [23, 55], [29, 52], [38, 56], [46, 51], [55, 55], [58, 58], [52, 62], [16, 62]], (x, y) => (y < 56 ? "#a08ca8" : y < 59 ? "#7a6686" : "#58466a"));
      path([[12, 56], [16, 53], [23, 56], [29, 53], [38, 57], [46, 52], [54, 56]], "#c4b2cc");
      for (let i = 0; i < 12; i++) px(15 + (i * 13) % 39, 58 + (i * 5) % 4, i % 2 ? "#3f3052" : "#b09cb8");
    });
    twinkle(t, 0, 52, 13, 4, "#ffffff", "#7a2458");
    twinkle(t, 12, 27, 30, 3, "#ffffff", "#7a2458");
    twinkle(t, 24, 14, 18, 4, "#ffd2e1", "#7a2458");
    twinkle(t, 36, 39, 48, 3, "#ffffff", "#7a2458");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_crystal_shard_pink_16bit;
},
function(){
const mat_wood_bark_piece_16bit = (() => {
  // 丸い木の切り株板　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }

  const BARK = ["#33180c", "#4e2815", "#6f3c20", "#90562e", "#b4743e"];
  function art(t) {
    const sweep = t * 2.6 - 2;
    part(() => {
      const side = (x, y) => {
        const u = (x - 34) / 27;
        const groove = (x + Math.round(Math.sin(y * 0.55 + x * 1.3) * 1.2) + 60) % 5;
        let l = 0.62 - u * 0.45 - u * u * 0.15;
        if (groove === 0) l -= 0.32; else if (groove === 1) l += 0.22;
        return pick(BARK, l);
      };
      oval(34, 42, 27, 17, side);
      rect(7, 29, 55, 13, side);
      oval(34, 29, 27, 17, (x, y) => ((x * 3 + y * 7) % 5 === 0 ? BARK[2] : (x - 34) / 27 + (y - 29) / 17 < 0 ? BARK[4] : BARK[3]));
    });
    part(() => {
      oval(34, 29, 23, 14, (x, y) => {
        const u = (x - 33) / 23, v = (y - 28.5) / 14;
        const an = Math.atan2(v, u);
        const r = Math.sqrt(u * u + v * v) + 0.028 * Math.sin(an * 3 + 1) + 0.018 * Math.sin(an * 7);
        const ring = (r * 5.6) % 1;
        const gloss = Math.abs(x * 0.9 + y - sweep);
        let c;
        if (r < 0.1) c = 0;
        else if (ring < 0.2) c = 1;
        else if (r > 0.9) c = 2;
        else c = Math.floor(r * 5.6) % 2 ? 3 : 2;
        if (x < 27 && y < 25 && c > 1) c += 1;
        if (gloss < 3) c += 2; else if (gloss < 5.5) c += 1;
        return ["#8a5028", "#b87a42", "#e2ab68", "#f0c484", "#fbdca4", "#fff0c6", "#fffbe8"][Math.min(6, c)];
      });
    }, "#6a3818");
    part(() => {
      path([[34, 29], [39, 31], [43, 34], [49, 36], [54, 38]], "#8a5028");
      path([[39, 31], [43, 31], [46, 32]], "#a86a36");
      path([[30, 25], [26, 22], [21, 21]], "#a86a36");
      rect(32, 27, 3, 2, "#6a3818");
    }, null);
    // 樹皮のこぶと苔
    part(() => {
      oval(48, 49, 4, 3, BARK[3]); oval(48, 49, 2, 1, BARK[1]); px(46, 47, BARK[4]);
    });
    part(() => {
      for (const [x, y, r] of [[13, 44, 3], [17, 47, 2], [10, 41, 2]]) oval(x, y, r, r - 0.6, ball(x, y, r + 1, r, ["#3d7a2c", "#5ea63a", "#8ccc4c", "#c0ec6e"]));
    }, "#24461c");
    const sway = Math.sin(t * Math.PI / 12) * 1.6;
    part(() => {
      line(51, 18, 52 + sway * 0.4, 12, "#4f8a2c", 2);
      poly([[52 + sway * 0.4, 12], [48 + sway, 6], [44 + sway, 7], [46 + sway, 11]], (x, y) => (y < 9 ? "#a8e058" : "#6fbc3a"));
      poly([[53 + sway * 0.4, 12], [55 + sway, 7], [60 + sway, 6], [58 + sway, 11]], (x, y) => (y < 9 ? "#c8f07a" : "#88cc42"));
      line(51 + sway * 0.4, 11, 47 + sway, 8, "#4f8a2c"); line(54 + sway * 0.4, 11, 58 + sway, 8, "#4f8a2c");
    }, "#24461c");
    twinkle(t, 10, 17, 22, 3);
    twinkle(t, 34, 45, 24, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_wood_bark_piece_16bit;
},
function(){
const mat_feather_white_16bit = (() => {
  // 白い鳥の羽根　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function area(x0, y0, x1, y1, shade) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, shade);
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }

  const LEN = 65;
  function art(t) {
    const a = t * Math.PI / 24;
    const an = (-50 + 4 * Math.sin(a)) * Math.PI / 180;
    const ax = Math.cos(an), ay = Math.sin(an);
    const bx = 15, by = 56.6 + 0.8 * Math.sin(a * 2);
    const bow = s => -4.5 * Math.sin(Math.PI * s / LEN) + Math.sin(a * 2 - s * 0.09) * (s / LEN);
    const at = (s, d) => [bx + ax * s - ay * (d + bow(s)), by + ay * s + ax * (d + bow(s))];
    part(() => {
      area(3, 3, 64, 63, (x, y) => {
        const s = (x - bx) * ax + (y - by) * ay;
        if (s < 13 || s > LEN) return null;
        const d = (y - by) * ax - (x - bx) * ay - bow(s);
        const q = (s - 13) / (LEN - 13), lower = d > 0;
        const w = (lower ? 12.5 : 9.5) * Math.min(1, q * 2.6 + 0.35) * Math.sqrt(Math.max(0, 1 - Math.pow(q, 2.2)));
        const e = Math.abs(d);
        if (e > w) return null;
        const barb = s - e * 0.85;
        const notch = (at0, from) => barb > at0 && barb < at0 + (e - w * from) * 0.6;
        const cut = lower ? notch(29, 0.45) || notch(13, 0.55) : notch(36, 0.45);
        if (cut) return null;
        const stripe = ((barb % 4) + 4) % 4 < 1;
        if (lower) {
          if (e < 2.2) return "#c9d2ee";
          if (e > w - 1.6) return stripe ? "#aeb8dc" : "#cdd5f0";
          return stripe ? "#d2daf2" : e < w * 0.6 ? "#f1f4ff" : "#e5eafb";
        }
        if (e > w - 1.5) return stripe ? "#c6cfec" : "#e4e9fa";
        return stripe ? "#e2e7f8" : "#ffffff";
      });
    }, "#4a3a68");
    // 根元のふわ毛
    part(() => {
      for (const [s, d, r] of [[17, -4, 2.6], [15, 4, 2.4], [20, 6, 2.8], [21, -6, 2.2], [13, -2, 1.6]]) {
        const [x, y] = at(s, d + Math.sin(a * 2 + s) * 0.7);
        const [hx, hy] = at(s - 3, 0);
        line(hx, hy, x, y, "#dfe5f8");
        oval(x, y, r, r - 0.4, ball(x, y, r + 1, r + 0.5, ["#c3cbe8", "#dfe5f8", "#f3f5ff", "#ffffff"]));
      }
    }, "#6a5c88");
    part(() => {
      for (let s = 0; s <= LEN - 5; s += 0.5) {
        const [x, y] = at(s, 0);
        px(x, y, s < 13 ? "#f6dfae" : "#ecdcb8");
        if (s < 34) { const [u, v] = at(s, 1); px(u, v, s < 13 ? "#c99a58" : "#b49c78"); }
        if (s < 6) { const [u, v] = at(s, -1); px(u, v, "#fff2d2"); }
      }
    }, "#6a4a48");
    // 舞う小さな羽毛
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48;
      const x = [50, 44, 9][k] + Math.sin(q * 7 + k) * 3, y = [40, 49, 18][k] + q * 9;
      part(() => {
        for (const [dx, dy] of [[0, -1], [1, -2], [2, -3], [1, 0], [2, -1], [3, -2]]) px(x + dx, y + dy, dy < -1 ? W : "#e2e7f8");
        px(x - 1, y + 1, "#d9b87c"); px(x, y, "#ecdcb8"); px(x + 1, y - 1, "#ecdcb8"); px(x + 2, y - 2, "#ecdcb8");
      }, "#8a7cb0");
    }
    twinkle(t, 6, 19, 17, 4, "#fff6b0");
    twinkle(t, 28, 55, 30, 3, "#cfe4ff");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_feather_white_16bit;
},
function(){
const mat_rope_twine_ball_16bit = (() => {
  // 麻ひも玉　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }

  const JUTE = ["#553420", "#76492a", "#9a6a3a", "#bd8c52", "#d9ae70", "#eeca92", "#fae4b8"];
  const norm = v => { const m = Math.hypot(v[0], v[1], v[2]); return [v[0] / m, v[1] / m, v[2] / m]; };
  const DA = norm([0.8, 0.52, 0.3]), DB = norm([-0.3, 0.9, 0.3]), DC = norm([-0.62, -0.3, 0.72]);
  const dot3 = (d, x, y, z) => d[0] * x + d[1] * y + d[2] * z;
  function art(t) {
    const a = t * Math.PI / 24;
    const roll = 2 * Math.sin(a);
    const cx = 29 + Math.round(roll), cy = 33, R = 21;
    const ca = Math.cos(roll / R * 1.6), sa = Math.sin(roll / R * 1.6);
    // 足元の影
    part(() => oval(cx + 1, 55, 16, 2, "#c9b9b4"), null);
    part(() => {
      oval(cx, cy, R, R, (x, y) => {
        const sx = (x - cx) / R, sy = (y - cy) / R;
        const z = Math.sqrt(Math.max(0, 1 - sx * sx - sy * sy));
        const u = sx * ca + sy * sa, v = sy * ca - sx * sa;
        const p = dot3(DA, u, v, z), q = dot3(DB, u, v, z);
        let coord = dot3(DC, u, v, z) * 8, rim = false;
        if (Math.abs(p - 0.12) < 0.3) { coord = p * 10.5; rim = Math.abs(p - 0.12) > 0.25; }
        else if (Math.abs(q + 0.42) < 0.24) { coord = q * 10.5; rim = Math.abs(q + 0.42) > 0.19; }
        const f = ((coord % 1) + 1) % 1;
        const light = -0.5 * sx - 0.58 * sy + 0.64 * z;
        let i = Math.floor(light * 4.2) + 1;
        if (f < 0.22) i -= 2; else if (f < 0.6) i += 1;
        if ((x * 5 + y * 3) % 11 === 0) i -= 1;
        if (rim) i = Math.min(i, 2) - 1;
        return JUTE[Math.max(0, Math.min(6, i + 1))];
      });
    }, "#2e1a16");
    // ほつれた細い繊維
    part(() => {
      for (const [an, len] of [[3.5, 3], [4.3, 2], [5.6, 3], [2.5, 2]]) {
        const c = Math.cos(an + roll / R), s = Math.sin(an + roll / R);
        line(cx + c * (R + 1), cy + s * (R + 1), cx + c * (R + len) + s, cy + s * (R + len) - c, "#b4844c");
      }
    }, null);
    const sw = Math.sin(a * 2) * 3;
    const P = [[cx + 5, 49], [cx + 13, 66], [52, 45 - sw * 0.4], [58, 52 + sw]];
    const bez = s => [0, 1].map(i => (1 - s) ** 3 * P[0][i] + 3 * (1 - s) ** 2 * s * P[1][i] + 3 * (1 - s) * s * s * P[2][i] + s ** 3 * P[3][i]);
    part(() => {
      for (let k = 0; k <= 60; k++) {
        const [x, y] = bez(k / 60);
        oval(x, y, 1.4, 1.4, k % 5 < 2 ? "#a4743f" : "#d9ae70");
      }
      for (let k = 0; k <= 60; k++) {
        const [x, y] = bez(k / 60);
        px(x - 1, y - 1, k % 5 < 2 ? "#d9ae70" : "#fae4b8");
      }
    }, "#2e1a16");
    part(() => {
      const [x, y] = P[3];
      line(x, y, x + 3, y - 3, "#eeca92"); line(x, y, x + 4, y, "#d9ae70"); line(x, y, x + 3, y + 3, "#bd8c52");
      rect(x - 1, y - 1, 2, 3, "#76492a");
    }, "#4a2c1c");
    twinkle(t, 8, 54, 17, 3, "#fff0b8");
    twinkle(t, 32, 9, 12, 3, "#fff0b8");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_rope_twine_ball_16bit;
},
function(){
const mat_button_assort_16bit = (() => {
  // カラフルなボタン　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }

  const BUTTONS = [
    [23, 20, ["#7e0e22", "#b51b2c", "#e2343a", "#ff6658", "#ffc4b4"]],
    [46, 25, ["#122f7c", "#1f4fb8", "#3578e2", "#64a8fc", "#cfe8ff"]],
    [21, 42, ["#9a5c04", "#d18c08", "#f4b812", "#ffd944", "#fff6bc"]],
    [42, 46, ["#0c5530", "#177e40", "#2aa850", "#5cd06a", "#d2ffc8"]]
  ];
  function button(cx, cy, c, d) {
    const sweep = d < 10 ? d * 4.5 - 18 : 99;
    const shine = (x, y, i) => {
      const s = Math.abs(x - cx + y - cy - sweep);
      return c[Math.min(4, i + (s < 2.5 ? 2 : s < 4.5 ? 1 : 0))];
    };
    const lit = (x, y) => (-(x - cx) - (y - cy)) / 14;
    part(() => {
      oval(cx, cy + 2, 14, 13, c[0]);
      oval(cx, cy, 14, 13, (x, y) => shine(x, y, lit(x, y) > 0.55 ? 3 : lit(x, y) > -0.35 ? 2 : 1));
    });
    part(() => {
      oval(cx, cy, 10, 9, (x, y) => {
        const r = Math.hypot((x - cx) / 10.3, (y - cy) / 9.3), l = lit(x, y);
        if (r > 0.82) return shine(x, y, l > 0.25 ? 0 : l < -0.25 ? 3 : 1);
        return shine(x, y, l > 0.4 ? 1 : l < -0.45 ? 3 : 2);
      });
    }, null);
    part(() => {
      for (const [dx, dy] of [[-4, -4], [2, -4], [-4, 2], [2, 2]]) {
        rect(cx + dx, cy + dy, 3, 3, c[0]);
        rect(cx + dx, cy + dy, 2, 2, "#2a1020");
        px(cx + dx + 2, cy + dy + 2, c[4]);
      }
      line(cx - 3, cy - 3, cx + 3, cy + 3, "#fff2d4");
      line(cx - 2, cy - 3, cx + 3, cy + 2, "#d9bc90");
      px(cx - 3, cy - 3, "#d9bc90"); px(cx + 3, cy + 3, "#d9bc90");
    }, null);
    part(() => {
      path([[cx - 11, cy - 3], [cx - 9, cy - 7], [cx - 6, cy - 9], [cx - 3, cy - 10]], c[4]);
      px(cx - 11, cy - 1, c[4]); rect(cx - 9, cy - 8, 2, 2, W);
    }, null);
  }
  function art(t) {
    for (let i = 0; i < 4; i++) {
      const [x, y, c] = BUTTONS[i];
      const d = (t - i * 12 + 48) % 48;
      const hop = d < 8 ? Math.round(3 * Math.sin(Math.PI * d / 8)) : 0;
      button(x, y - hop, c, d);
    }
    for (let i = 0; i < 4; i++) {
      const [x, y] = BUTTONS[i];
      twinkle(t, i * 12 + 3, x + 8, y - 10, 4);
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
return mat_button_assort_16bit;
}
]);
