window.pixelBatch("7891-16bit",[
function(){
const mastermind_color_pegs_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const WOOD = R("2a1410 4a241a 6c3826 92502e bc7440");
  const PEG = {
    r: R("7c0c2c c42034 f8484c ffb0a0"),
    b: R("102070 2448c0 3c84f4 a8d8ff"),
    y: R("945c08 d8980c ffd428 fff8a8"),
    g: R("0c5434 189448 3cd060 b4fca8"),
    w: R("8c88a4 c4c0d4 f4f0f8 ffffff"),
    k: R("08040c 181020 302438 746888")
  };
  function art(t) {
    part(() => {
      poly([[10, 5], [58, 5], [62, 9], [62, 59], [58, 63], [10, 63], [6, 59], [6, 9]], (x, y) => {
        const g = Math.sin(y * 1.3 + Math.sin(x * 0.17) * 3);
        return WOOD[y < 8 || x < 9 ? 3 : y > 59 || x > 59 ? 1 : g > 0.55 ? 3 : 2];
      });
    });
    line(11, 7, 56, 7, WOOD[4]);
    const rows = [15, 27, 39, 51], cols = [15, 24, 33, 42];
    for (const y of rows) {
      part(() => rect(10, y - 5, 49, 11, WOOD[1]), WOOD[0]);
      line(10, y + 5, 58, y + 5, WOOD[3]);
      for (const x of cols) { oval(x, y + 1, 3, 2.5, WOOD[0]); line(x - 2, y + 4, x + 2, y + 4, WOOD[3]); }
      part(() => rect(48, y - 5, 10, 10, WOOD[0]), WOOD[3]);
      for (const [dx, dy] of [[50, -3], [55, -3], [50, 2], [55, 2]]) rect(dx, y + dy, 2, 2, col("#140808"));
    }
    const peg = (x, y, c, s = 1) => {
      part(() => { oval(x, y + 1, 3.4 * s, 2.8 * s, c[0]); oval(x, y - 2 * s, 3.4 * s, 3 * s, ball(x, y - 2 * s, 4.5 * s, 4 * s, c)); });
      px(x - 1, y - 3 * s, col("#ffffff"));
    };
    const key = (x, y, c) => {
      part(() => rect(x, y, 3, 3, c[1]));
      px(x, y, c[3]);
    };
    const filled = ["gbry", "rgyb", "ybgr"];
    const marks = ["wwkk", "kkww", "kwww"];
    for (let i = 0; i < 3; i++) {
      const y = rows[3 - i];
      cols.forEach((x, n) => peg(x, y, PEG[filled[i][n]]));
      [[49, -4], [54, -4], [49, 1], [54, 1]].forEach(([dx, dy], n) => key(dx, y + dy, PEG[marks[i][n]]));
    }
    const y = rows[0];
    cols.forEach((x, n) => {
      const a = t - 3 - n * 5;
      if (a < 0 || t >= 45) return;
      const drop = a < 5 ? -[9, 6, 3, 0, 0][a] : a === 6 ? -2 : 0;
      const s = t >= 41 ? 1 - (t - 40) * 0.17 : 1;
      peg(x, y + drop - (t >= 41 ? t - 40 : 0), PEG["rybg"[n]], s);
      if (a >= 3 && a < 8) for (const d of [-1, 1]) px(x + d * (a + 1), y + 2 - (a > 5 ? 1 : 0), col("#fff0a0"));
    });
    [[49, -4], [54, -4], [49, 1], [54, 1]].forEach(([dx, dy], n) => {
      const a = t - 25 - n * 2;
      if (a >= 0 && t < 44) {
        key(dx, y + dy, PEG["kkwk"[n]]);
        if (a < 6) star(dx + 1, y + dy + 1, [2, 3, 4, 3, 2, 1][a], col("#fff4a0"));
      }
    });
    star(10, 9, 3 * pulse(t, 34, 38, 41, 46), col("#ffe8a0"));
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mastermind_color_pegs_16bit;
},
function(){
const smart_pet_treat_tosser_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function cylY(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const WHITE = R("77749c aaa8c4 d8d8e8 f4f4fc ffffff");
  const BAMBOO = R("6c3c14 a46824 d49c40 f0c868 ffeaa4");
  const DARK = R("0c0a18 201c30 3c3854 6c6888");
  const BONE = R("6c3814 a45c24 d08838 f0b860");
  function art(t) {
    const P = t * Math.PI / 24;
    const recoil = t >= 6 && t < 10 ? 1 : 0;
    part(() => oval(26, 60, 17, 3, cylY(57, 63, DARK.slice(1))));
    oy = recoil;
    part(() => {
      oval(26, 23, 16, 8, cyl(10, 42, WHITE));
      rect(10, 23, 33, 29, cyl(10, 42, WHITE));
      oval(26, 51, 16, 7, cyl(10, 42, WHITE));
    });
    part(() => {
      oval(26, 17, 16, 6, cyl(10, 42, BAMBOO));
      rect(10, 14, 33, 4, cyl(10, 42, BAMBOO));
    });
    part(() => oval(26, 13, 16, 5.5, ball(24, 12, 22, 9, BAMBOO)), BAMBOO[0]);
    for (let x = 15; x < 40; x += 6) line(x, 10, x + 1, 16, BAMBOO[1]);
    arc(26, 17, 16, 5.5, 0.15, 3.0, BAMBOO[4]);
    part(() => oval(26, 33, 9, 9, ball(26, 33, 11, 11, DARK)), WHITE[1]);
    const look = Math.round(Math.sin(P) * 2);
    oval(26 + look, 33, 4.5, 4.5, col("#182858")); oval(26 + look, 33, 2.5, 2.5, col("#06040c"));
    rect(23 + look, 29, 2, 2, col("#ffffff")); px(29 + look, 36, col("#8cc8ff"));
    const led = t % 24 < 14;
    part(() => rect(25, 21, 3, 2, led ? col("#44f4a0") : col("#1c7c54")), WHITE[0]);
    part(() => { rect(18, 47, 17, 7, DARK[1]); rect(20, 49, 13, 4, DARK[0]); }, WHITE[1]);
    line(19, 47, 33, 47, DARK[3]);
    if (recoil) rect(21, 50, 11, 2, col("#ffd060"));
    for (const [x, y, w] of [[15, 42, 2], [14, 39, 1], [17, 39, 1]]) rect(x, y, w, w > 1 ? 2 : 1, col("#e89478"));
    line(13, 25, 13, 46, col("#ffffff"));
    oy = 0;
    const bone = (x, y, a) => {
      const ux = Math.cos(a) * 4.2, uy = Math.sin(a) * 4.2, vx = -Math.sin(a) * 1.9, vy = Math.cos(a) * 1.9;
      part(() => {
        line(x - ux, y - uy, x + ux, y + uy, BONE[2], 3);
        for (const s of [-1, 1]) for (const k of [-1, 1]) oval(x + ux * s + vx * k, y + uy * s + vy * k, 1.8, 1.8, BONE[2]);
      });
      line(x - ux * 0.8, y - uy * 0.8 - 1, x + ux * 0.8, y + uy * 0.8 - 1, BONE[3]);
      px(x, y + 1, BONE[1]);
    };
    bone(55, 58, 0.1);
    if (t >= 7 && t < 34) {
      const u = (t - 7) / 26;
      const x = 30 + 28 * u, y = 50 - 100 * u * (1 - u) + 1 * u;
      for (let k = 1; k <= 3; k++) {
        const v = u - k * 0.06;
        if (v > 0) part(() => px(30 + 28 * v, 50 - 100 * v * (1 - v), col("#ffdc90")), col("#c89048"));
      }
      bone(x, y, u * Math.PI * 4);
    }
    if (t >= 33 && t < 46) {
      const a = t - 33, y = 44 - a * 0.9;
      part(() => { oval(52, y, 2, 2, col("#ff5c7c")); oval(57, y, 2, 2, col("#ff5c7c")); poly([[50, y + 1], [59, y + 1], [54.5, y + 6]], col("#ff5c7c")); px(51, y - 1, col("#ffc0cc")); });
    }
    if (t >= 34 && t < 42) {
      const a = t - 34;
      for (const d of [-1, 1]) part(() => rect(56 + d * (3 + a * 0.6), 60 - a * 0.3, 2, 2, WHITE[2]), DARK[2]);
    }
    star(52, 14, 4 * pulse(t, 12, 17, 20, 28), col("#ffe878"));
    star(8, 9, 3 * pulse(t, 36, 40, 43, 47), col("#ffe878"));
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return smart_pet_treat_tosser_16bit;
},
function(){
const folding_book_stand_wood_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(p, rad, shade) {
    const seg = [];
    let total = 0, x0 = N, y0 = N, x1 = 0, y1 = 0, big = 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      seg.push([a[0], a[1], dx, dy, len, total]);
      total += len;
    }
    for (let i = 0; i <= 12; i++) big = Math.max(big, rad(i / 12, 1), rad(i / 12, -1));
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0 - big - 1); y <= y1 + big + 1; y++) {
      for (let x = Math.floor(x0 - big - 1); x <= x1 + big + 1; x++) {
        let best = Infinity, u = 0, nx = 0, ny = 0, side = 1;
        for (const s of seg) {
          const h = Math.max(0, Math.min(1, ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4])));
          const ex = x - s[0] - s[2] * h, ey = y - s[1] - s[3] * h, dist = ex * ex + ey * ey;
          if (dist < best) {
            best = dist; u = (s[5] + s[4] * h) / total; nx = ex; ny = ey;
            side = s[2] * ey - s[3] * ex < 0 ? -1 : 1;
          }
        }
        const d = Math.sqrt(best), r = rad(u, side);
        if (d > r) continue;
        const k = 1 / Math.max(1, r), z = Math.sqrt(Math.max(0, 1 - d * d * k * k));
        const lit = 0.12 + 0.88 * Math.max(0, -0.5 * nx * k - 0.6 * ny * k + 0.62 * z);
        px(x, y, shade(lit, u, side * d * k, x, y));
      }
    }
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const WOOD = R("4c2412 7c4020 ac6830 d49448 f0c070 ffe4a8");
  const DARK = R("3c1c10 643418 8c5428 b07838");
  const METAL = R("3c4260 707c98 b4c0d4 f4f8ff");
  function art(t) {
    const P = t * Math.PI / 24;
    const open = 0.5 - 0.5 * Math.cos(P);
    part(() => { line(20, 40, 8, 61, DARK[2], 3); line(48, 40, 60, 61, DARK[2], 3); line(11, 56, 57, 56, DARK[1], 2); });
    for (const x of [10, 12, 14]) { px(x, 62 - (x - 10) * 2, DARK[3]); px(68 - x, 62 - (x - 10) * 2, DARK[3]); }
    part(() => poly([[15, 8], [20, 6], [48, 6], [53, 8], [59, 46], [9, 46]], (x, y) => {
      const g = Math.sin(x * 0.75 + Math.sin(y * 0.16) * 2.4 + Math.sin(y * 0.05 + x * 0.2));
      const k = 3 + (g > 0.72 ? -1 : g < -0.8 ? 1 : 0) - (y > 38 ? 1 : 0) - (x > 50 ? 1 : 0) + (y < 11 ? 1 : 0);
      return WOOD[Math.max(1, Math.min(4, k))];
    }));
    path([[15, 9], [20, 7], [47, 7]], WOOD[5]); line(15, 9, 10, 44, WOOD[4]);
    part(() => {
      oval(30, 17, 3, 3, WOOD[0]); oval(38, 17, 3, 3, WOOD[0]);
      poly([[27, 18], [41, 18], [34, 25]], WOOD[0]);
    }, WOOD[4]);
    oval(34, 19, 1, 1, WOOD[1]);
    part(() => poly([[8, 46], [60, 46], [63, 50], [5, 50]], WOOD[4]));
    part(() => rect(5, 50, 59, 6, (x, y) => y === 50 ? WOOD[5] : WOOD[y > 53 ? 1 : (x * 3 + y * 11) % 17 < 4 ? 2 : 3]));
    line(8, 47, 59, 47, WOOD[2]);
    for (const x of [8, 60]) { oval(x, 53, 1, 1, METAL[2]); px(x - 1, 52, METAL[3]); }
    for (const s of [-1, 1]) {
      const bx = 34 + s * 17, by = 50;
      const a = -Math.PI / 2 + s * (-0.3 + open * 0.95);
      const ux = Math.cos(a), uy = Math.sin(a);
      const mx = bx + ux * 11, my = by + uy * 11;
      const b = a - s * 0.45;
      const ex = mx + Math.cos(b) * 9, ey = my + Math.sin(b) * 9;
      part(() => tube([[bx, by], [mx, my], [ex, ey]], () => 1.5, (l, u, k, x, y) => pick(METAL, l, x, y)));
      part(() => oval(ex, ey, 2.6, 2.6, ball(ex, ey, 3.6, 3.6, R("8c1c30 d8384c ff7c80 ffd0c8"))));
      part(() => oval(bx, by, 2.8, 2.8, ball(bx, by, 4, 4, METAL)));
      px(bx, by, METAL[0]);
    }
    part(() => { rect(31, 51, 7, 3, col("#e8b840")); line(32, 51, 36, 51, col("#fff0a0")); });
    star(14, 14, 4 * pulse(t, 16, 22, 26, 34), col("#fff0b0"));
    star(56, 28, 4 * pulse(t, 20, 26, 30, 38), col("#fff0b0"));
    star(56, 8, 3 * pulse(t, 36, 40, 43, 47), col("#fff0b0"));
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return folding_book_stand_wood_16bit;
},
function(){
const vintage_icebox_oak_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const OAK = R("3c1c0c 6c3814 9c5c1c c88430 e8ac4c ffd484");
  const BRASS = R("744810 b07c14 e8b428 ffe058 fff8c0");
  const MIST = R("7cb0d8 b4dcf0 e0f4fc ffffff");
  function art(t) {
    const P = t * Math.PI / 24;
    const grain = (base) => (x, y) => {
      const g = Math.sin(x * 1.4 + Math.sin(y * 0.22) * 2.2);
      return OAK[base + (g > 0.7 ? -1 : g < -0.85 ? 1 : 0)];
    };
    part(() => { poly([[13, 58], [18, 58], [16, 63], [12, 63]], OAK[1]); poly([[45, 58], [50, 58], [51, 63], [47, 63]], OAK[1]); });
    part(() => { rect(11, 9, 42, 50, grain(2)); poly([[53, 9], [57, 12], [57, 56], [53, 59]], OAK[1]); });
    part(() => { poly([[8, 6], [54, 6], [60, 10], [8, 10]], OAK[4]); rect(9, 10, 50, 3, OAK[2]); });
    line(10, 7, 53, 7, OAK[5]); line(10, 11, 56, 11, OAK[4]);
    const panel = (x, y, w, h) => {
      part(() => rect(x, y, w, h, grain(3)), OAK[0]);
      line(x, y, x + w - 1, y, OAK[5]); line(x, y, x, y + h - 1, OAK[4]); line(x + w - 1, y + 1, x + w - 1, y + h - 1, OAK[1]); line(x + 1, y + h - 1, x + w - 1, y + h - 1, OAK[1]);
      part(() => rect(x + 3, y + 3, w - 6, h - 6, grain(2)), OAK[1]);
      line(x + 3, y + h - 3, x + w - 3, y + h - 3, OAK[5]);
    };
    const hinge = (x, y) => {
      part(() => { rect(x, y, 4, 3, BRASS[2]); });
      line(x, y, x + 3, y, BRASS[4]); px(x + 2, y + 2, BRASS[0]);
    };
    const latch = (x, y) => {
      part(() => { rect(x, y, 6, 4, BRASS[2]); rect(x + 1, y + 3, 2, 4, BRASS[3]); });
      line(x, y, x + 5, y, BRASS[4]); px(x + 4, y + 2, BRASS[0]);
    };
    panel(13, 36, 19, 21); panel(33, 36, 18, 21);
    hinge(13, 39); hinge(13, 51); hinge(48, 39); hinge(48, 51);
    latch(26, 44); latch(34, 44);
    const open = 0.5 - 0.5 * Math.cos(P);
    part(() => {
      rect(14, 15, 36, 18, col("#163458"));
      rect(36, 21, 11, 11, ball(40, 25, 10, 10, MIST));
      line(38, 23, 42, 23, MIST[3]); line(38, 23, 38, 28, MIST[3]);
      line(15, 29, 49, 29, col("#6c90b4"));
    }, OAK[0]);
    const edge = Math.round(44 - 5 * open), skew = Math.round(1 + open * 2);
    part(() => poly([[13, 15], [edge, 15 - skew + 1], [edge, 33 + skew - 1], [13, 33]], grain(3)), OAK[0]);
    line(14, 15, edge - 1, 15 - skew + 2, OAK[5]); line(edge - 1, 16 - skew, edge - 1, 32 + skew - 2, OAK[1]);
    part(() => rect(17, 19, edge - 21, 11, grain(2)), OAK[1]);
    line(17, 30, edge - 5, 30, OAK[5]);
    hinge(12, 17); hinge(12, 28);
    latch(edge - 7, 22);
    for (let i = 0; i < 7; i++) {
      const a = ((t + i * 48 / 7) % 48) / 48;
      const x = edge + 3 + a * (13 + (i % 3) * 2) + Math.sin(a * 8 + i) * 1.4, y = 22 + (i % 3) * 3 + a * a * 22;
      const r = 1 + Math.sin(a * Math.PI) * 2.6;
      part(() => oval(x, y, r, r * 0.75, ball(x, y, r + 1, r + 1, MIST.slice(1))), MIST[0]);
    }
    star(12, 8, 4 * pulse(t, 8, 13, 16, 24), BRASS[3]);
    star(36, 45, 3 * pulse(t, 28, 32, 35, 42), BRASS[4]);
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_icebox_oak_16bit;
},
function(){
const braille_embosser_printer_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vg(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const WHITE = R("6c6c94 a4a4c0 d4d4e4 f0f0f8 ffffff");
  const BLUE = R("101c50 1c348c 2c58c4 4c8cec 98ccff");
  const PAPER = R("a48c68 d4bc90 f0dcb0 fcf0d0 fffcec");
  const DARK = R("100c20 28243c 46425c");
  function art(t) {
    const P = t * Math.PI / 24;
    const s = t % 12, move = s < 3 ? 0 : Math.min(8, Math.round((s - 2) * 8 / 8));
    const step = Math.floor(t / 12), shift = step * 8 + move;
    part(() => poly([[17, 5], [48, 5], [51, 8], [51, 38], [15, 38], [15, 7]], (x, y) => PAPER[x < 18 ? 4 : x > 47 ? 2 : y > 31 ? 2 : 3]));
    line(18, 6, 47, 6, PAPER[4]);
    const cells = [46, 27, 57, 13, 38, 61, 22, 53, 11, 35, 58, 29, 19, 44, 63, 7, 33, 50, 26, 41];
    for (let row = -1; row < 6; row++) {
      const y = 33 - row * 8 - move;
      const src = ((row - step) % 4 + 4) % 4;
      for (let c = 0; c < 5; c++) {
        const bits = cells[src * 5 + c];
        for (let b = 0; b < 6; b++) {
          const x = 19 + c * 6 + (b % 2) * 2, yy = y + Math.floor(b / 2) * 2 - 1;
          if (yy < 8 || yy > 35) continue;
          if (bits >> b & 1) { px(x, yy, col("#ffffff")); px(x + 1, yy, PAPER[0]); px(x, yy + 1, col("#7c6448")); px(x + 1, yy + 1, col("#7c6448")); }
        }
      }
    }
    for (let y = 8; y < 36; y += 4) { px(16, y + (shift % 4 ? 4 - (shift % 4) : 0) - 1, PAPER[0]); px(49, y + (shift % 4 ? 4 - (shift % 4) : 0) - 1, PAPER[0]); }
    part(() => { poly([[10, 35], [56, 35], [62, 43], [5, 43]], vg(35, 43, WHITE.slice(2))); });
    part(() => { rect(13, 36, 41, 3, DARK[0]); line(14, 39, 52, 39, DARK[2]); }, WHITE[1]);
    part(() => poly([[5, 43], [62, 43], [62, 57], [58, 61], [9, 61], [5, 57]], (x, y) => WHITE[x < 9 ? 4 : x > 56 ? 1 : y > 56 ? 2 : 3]));
    part(() => rect(5, 47, 58, 8, vg(47, 54, BLUE.slice(1))), BLUE[0]);
    line(6, 48, 61, 48, BLUE[4]);
    part(() => rect(10, 49, 16, 5, DARK[1]), BLUE[4]);
    const on = s >= 3;
    for (let i = 0; i < 3; i++) rect(12 + i * 5, 50, 3, 3, on && i === Math.floor(t / 3) % 3 ? col("#a8f4ff") : col("#2878c8"));
    for (let i = 0; i < 3; i++) { part(() => oval(40 + i * 7, 51, 2, 2, ball(40 + i * 7, 51, 3, 3, WHITE)), BLUE[0]); }
    line(12, 58, 30, 58, WHITE[1]); for (let x = 42; x < 57; x += 3) line(x, 57, x, 59, WHITE[1]);
    const lit = on ? col("#68e8ff") : col("#2c6cd8");
    part(() => rect(52, 40, 4, 2, lit), DARK[1]);
    if (on) { px(51, 40, col("#d8fcff")); px(56, 40, col("#d8fcff")); }
    part(() => { rect(9, 61, 5, 2, DARK[1]); rect(53, 61, 5, 2, DARK[1]); });
    star(57, 14, 4 * pulse(t, 5, 8, 10, 15), col("#a8e8ff"));
    star(8, 24, 4 * pulse(t, 29, 32, 34, 39), col("#a8e8ff"));
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return braille_embosser_printer_16bit;
},
function(){
const mohs_hardness_kit_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }

  const WOOD = R("3c1c10 643018 904c24 c07834 e4a454 ffd088");
  const GEMS = [
    R("5c8c70 98c4a0 cce8c8 f4fff0"),
    R("8884a0 bcb8cc e4e0ec ffffff"),
    R("a45c10 dc942c fcc454 ffecac"),
    R("48187c 7c34b4 b064e4 e4b8ff"),
    R("08585c 108c8c 30c4b4 a8fce4"),
    R("94443c c87464 eca490 ffd8c4"),
    R("6c84a8 a4c0dc d8ecfc ffffff"),
    R("8c4c08 d08010 f8b828 fff098"),
    R("6c0828 b0103c ec2c54 ff9cac"),
    R("4c94c4 90d4f4 d4f8ff ffffff")
  ];
  function art(t) {
    part(() => poly([[9, 7], [59, 7], [61, 21], [7, 21]], (x, y) => WOOD[y < 9 ? 4 : 2]));
    part(() => rect(11, 10, 47, 9, (x, y) => (x + y) % 7 === 0 ? col("#a42c40") : col("#7c1830")), WOOD[1]);
    part(() => { rect(26, 12, 16, 5, col("#e8c058")); }, WOOD[0]);
    for (let i = 0; i < 6; i++) px(28 + i * 2, 14, WOOD[1]);
    part(() => poly([[7, 22], [61, 22], [63, 55], [5, 55]], WOOD[3]));
    part(() => rect(5, 55, 59, 7, (x, y) => y === 55 ? WOOD[4] : WOOD[y > 59 ? 1 : Math.sin(x * 0.35 + y) > 0.7 ? 1 : 2]));
    part(() => { rect(30, 55, 9, 4, col("#e8b830")); px(34, 57, WOOD[0]); line(31, 55, 37, 55, col("#fff4a0")); });
    const cells = [];
    for (let i = 0; i < 10; i++) {
      const x = 9 + (i % 5) * 10 + (i > 4 ? 0 : 0), y = i < 5 ? 24 : 39;
      cells.push([x + 5, y + 7]);
      part(() => rect(x, y, 10, 14, (a, b) => b < y + 3 ? WOOD[0] : b > y + 11 ? col("#f4e8cc") : col("#5c2838")), WOOD[5]);
      line(x + 2, y + 12, x + 2 + Math.min(5, Math.floor(i / 2) + 1), y + 12, WOOD[1]);
    }
    const shapes = [
      [[-4, 3], [-3, -2], [1, -3], [4, 0], [3, 3]],
      [[-3, 3], [-4, -1], [0, -5], [3, -4], [3, 1], [1, 3]],
      [[-4, 3], [-2, -3], [4, -3], [2, 3]],
      [[0, -5], [4, -1], [0, 4], [-4, -1]],
      [[-3, 3], [-3, -3], [0, -5], [3, -3], [3, 3], [0, 4]],
      [[-4, 3], [-4, -2], [-1, -4], [4, -3], [4, 2], [1, 4]],
      [[-3, 4], [-3, -1], [0, -6], [3, -1], [3, 4]],
      [[-3, 3], [-4, -1], [-2, -4], [2, -4], [4, -1], [3, 3], [0, 4]],
      [[-4, 1], [-2, -4], [2, -4], [4, 1], [2, 3], [-2, 3]],
      [[0, -6], [4, -2], [4, 0], [0, 4], [-4, 0], [-4, -2]]
    ];
    shapes.forEach((sh, i) => {
      const [cx, cy] = cells[i], c = GEMS[i];
      const p = sh.map(([x, y]) => [cx + x, cy + y - 1]);
      const age = (t - Math.round(i * 4.8) + 48) % 48, hot = age < 6;
      part(() => {
        for (let k = 0; k < p.length; k++) {
          const a = p[k], b = p[(k + 1) % p.length];
          const mx = (a[0] + b[0]) / 2 - cx, my = (a[1] + b[1]) / 2 - cy + 1, m = Math.hypot(mx, my) || 1;
          const l = (-0.6 * mx - 0.8 * my) / m;
          poly([[cx, cy - 1], a, b], c[Math.min(3, (l > 0.45 ? 2 : l > -0.3 ? 1 : 0) + (hot ? 1 : 0))]);
        }
      }, hot ? col("#fff4a0") : K);
      px(cx - 1, cy - 3, c[3]); px(cx - 2, cy - 2, c[3]);
      if (i === 0) { line(cx - 2, cy + 1, cx + 2, cy, c[1]); }
      if (i === 9) { line(cx - 3, cy - 2, cx + 3, cy - 2, col("#ffffff")); line(cx, cy - 2, cx, cy + 2, col("#b8e8ff")); }
    });
    cells.forEach(([cx, cy], i) => {
      const age = (t - Math.round(i * 4.8) + 48) % 48;
      if (age < 6) star(cx + 2, cy - 5, [2, 3, 4, 3, 2, 1][age], col("#fff8c0"));
    });
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mohs_hardness_kit_16bit;
},
function(){
const magnetic_spice_tins_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function rng(seed) {
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  }

  const STEEL = R("3c4260 686e8c 9ca4bc d0d8e8 fcfcff");
  const SPICE = [
    R("6c0c14 ac1c14 e43c1c ff7c3c"),
    R("8c5004 cc8404 f4b808 ffe458"),
    R("14401c 2c6c24 58a034 a4d458")
  ];
  function art(t) {
    const P = t * Math.PI / 24;
    const turn = Math.sin(P) * 0.32;
    const tin = (cx, cy, i) => {
      part(() => { oval(cx + 2, cy + 2, 12.5, 12.5, STEEL[1]); });
      part(() => oval(cx, cy, 12.5, 12.5, (x, y) => {
        const a = Math.atan2(y - cy, x - cx), d = Math.hypot(x - cx, y - cy);
        const l = 0.5 - ((x - cx) * 0.5 + (y - cy) * 0.75) / 25 + 0.22 * Math.cos(2 * (a - P - i * 0.6));
        if (d > 10.2 && Math.cos((a - turn) * 16) > 0.55) return STEEL[l > 0.55 ? 2 : 1];
        return pick(STEEL, l, x, y);
      }));
      part(() => oval(cx, cy, 8.5, 8.5, SPICE[i][0]), STEEL[0]);
      oval(cx, cy + 1, 7.6, 7, SPICE[i][1]);
      const r = rng(31 + i * 97);
      for (let k = 0; k < 34; k++) {
        const a = r() * 6.283 + turn, d = Math.sqrt(r()) * 7, x = cx + Math.cos(a) * d, y = cy + 1.5 + Math.sin(a) * d * 0.8;
        const c = SPICE[i][y < cy - 1 ? 3 : k % 3 === 0 ? 0 : 2];
        if (Math.hypot(x - cx, y - cy) > 7.6) continue;
        if (i === 2) { const g = r() * 3.14 + turn; line(x - Math.cos(g) * 1.6, y - Math.sin(g), x + Math.cos(g) * 1.6, y + Math.sin(g), c); }
        else { px(x, y, c); if (k % 2) px(x + 1, y, c); }
      }
      arc(cx, cy, 7, 7, 3.5 + turn, 4.6 + turn, col("#ffffff"));
      px(cx + Math.cos(0.7 + turn) * 6.5, cy + Math.sin(0.7 + turn) * 6.5, col("#ffffff"));
      arc(cx, cy, 11.5, 11.5, 3.6 + turn * 2, 4.5 + turn * 2, col("#ffffff"));
      part(() => px(cx + Math.sin(turn) * 10, cy - Math.cos(turn) * 10, col("#ff5468")), 0);
    };
    tin(50, 18, 0);
    tin(34, 34, 1);
    tin(18, 49, 2);
    star(12, 16, 5 * pulse(t, 4, 10, 13, 21), col("#e0f0ff"));
    star(56, 49, 5 * pulse(t, 24, 30, 33, 41), col("#e0f0ff"));
    star(27, 9, 3 * pulse(t, 34, 38, 41, 46), SPICE[1][3]);
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return magnetic_spice_tins_16bit;
},
function(){
const fx_bubble_shield_pop_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const BLUE = R("3c74d0 64b4f4 a8e4ff e8fcff");
  const PINK = R("c44c9c f47cc0 ffb8e0 ffeaf6");
  const GOLD = R("c8902c f4c844 fff090 fffce0");
  const LILAC = R("6c58c4 9c8cec ccc0ff f0ecff");
  const HUES = [BLUE, LILAC, PINK, GOLD, BLUE, PINK];
  const ERASE = 1;
  function art(t) {
    const P = t * Math.PI / 24;
    const w = Math.sin(P * 2), rx = 23 + 2.2 * w, ry = 23 - 2.2 * w;
    const cx = 34, cy = 34 + Math.round(Math.sin(P) * 1.5);
    const bubble = (bx, by, ax, ay, spin, thick) => {
      oval(bx, by, ax + 1, ay + 1, col("#3c3c84"));
      oval(bx, by, ax, ay, (x, y) => {
        const u = (x - bx) / (ax + 0.35), v = (y - by) / (ay + 0.35), d = Math.hypot(u, v);
        const a = Math.atan2(v, u);
        const k = ((a / 6.283 * 6 + spin + Math.sin(d * 5 + a * 2 + P) * 0.55) % 6 + 6) % 6;
        const ramp = HUES[Math.floor(k)];
        const rim = (1 - d) * ax;
        if (rim < 1.1) return ramp[1];
        if (rim < thick) return ramp[2];
        const swirl = Math.sin(u * 4 + v * 6 - P * 2) + Math.sin(u * 7 - v * 3 + P);
        if (rim < thick + 2) return (x + y) % 2 ? ramp[2] : ERASE;
        if (swirl > 1.25 && (x + y) % 2 === 0) return ramp[2];
        if (swirl < -1.45 && (x % 2 === 0 && y % 2 === 0)) return ramp[3];
        return (x % 6 === 0 && y % 6 === 0) || (x % 6 === 3 && y % 6 === 3) ? BLUE[2] : ERASE;
      });
    };
    bubble(cx, cy, rx, ry, t / 8, 3.6);
    for (let i = 0; i < main.length; i++) if (main[i] === ERASE) main[i] = 0;
    arc(cx, cy, rx - 4, ry - 4, 3.45, 4.45, col("#ffffff"), 2);
    oval(cx - rx * 0.28, cy - ry * 0.66, 1.4, 1.2, col("#ffffff"));
    arc(cx, cy, rx - 3, ry - 3, 0.35, 1.15, col("#e8fcff"));
    const sweep = P + 1.2;
    arc(cx, cy, rx - 1, ry - 1, sweep, sweep + 0.55, col("#ffffff"));
    part(() => { poly([[cx + 9, cy - 12], [cx + 14, cy - 9], [cx + 12, cy - 6], [cx + 8, cy - 9]], col("#ffffff")); }, col("#a8c8f4"));
    const small = [[9, 12, 4.5, 0], [58, 11, 3.5, 2], [59, 55, 5, 4], [9, 56, 3, 1], [34, 4, 1.6, 3], [61, 33, 1.8, 5]];
    small.forEach(([x, y, r, h], i) => {
      const bob = Math.sin(P + i * 1.3) * 2;
      oval(x, y + bob, r + 1, r + 1, col("#3c3c84"));
      oval(x, y + bob, r, r, (a, b) => {
        const d = Math.hypot(a - x, b - y - bob);
        return d > r - 1 ? HUES[h][1] : d > r - 2.2 ? HUES[(h + 1) % 6][2] : (a + b) % 2 ? HUES[h][3] : HUES[h][2];
      });
      px(x - r * 0.4, y + bob - r * 0.4, col("#ffffff"));
    });
    star(cx - 14, cy - 13, 5 * pulse(t, 6, 11, 14, 22), col("#fff8c0"), col("#6c58c4"));
    star(cx + 15, cy + 12, 4 * pulse(t, 28, 33, 36, 44), col("#fff8c0"), col("#6c58c4"));
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_bubble_shield_pop_16bit;
},
function(){
const ui_web_smart_crop_corners_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vg(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const FRAME = R("6c7088 a4a8bc d0d4e0 eceef4 fcfcff");
  const PHOTO = R("646c84 848ca4 a8b0c4 c8d0dc e4e8f0");
  const BLUE = R("102c94 1c58e0 3c90ff a4d4ff");
  function art(t) {
    const P = t * Math.PI / 24;
    const k = Math.round(pulse(t, 6, 16, 32, 42) * 5);
    const snap = t >= 16 && t < 24 ? t - 16 : -1;
    part(() => poly([[10, 11], [57, 11], [59, 13], [59, 54], [57, 56], [10, 56], [8, 54], [8, 13]], (x, y) => FRAME[y < 13 ? 4 : y > 53 || x > 56 ? 2 : 3]), FRAME[0]);
    part(() => {
      rect(12, 15, 44, 38, vg(15, 45, PHOTO.slice(2).reverse()));
      oval(44, 25, 4.5, 4.5, col("#ffffff"));
      poly([[12, 44], [22, 30], [28, 37], [34, 33], [47, 49], [12, 49]], PHOTO[1]);
      poly([[22, 30], [28, 37], [25, 36], [23, 38], [21, 34], [19, 35]], PHOTO[4]);
      poly([[31, 49], [45, 35], [55, 45], [55, 49]], PHOTO[0]);
      poly([[45, 35], [49, 39], [46, 39], [44, 41], [42, 38]], PHOTO[3]);
      rect(12, 46, 44, 7, vg(46, 52, PHOTO.slice(0, 3).reverse()));
      path([[14, 48], [22, 47], [30, 49]], PHOTO[3]);
    }, FRAME[1]);
    oval(19 + Math.round(Math.sin(P) * 2), 21, 4, 1.6, col("#ffffff"));
    oval(22 + Math.round(Math.sin(P) * 2), 20, 2.5, 2, col("#ffffff"));
    const l = 6 + k, r = 61 - k, a = 9 + k, b = 58 - k;
    const gx1 = Math.round(l + (r - l) / 3), gx2 = Math.round(l + (r - l) * 2 / 3);
    const gy1 = Math.round(a + (b - a) / 3), gy2 = Math.round(a + (b - a) * 2 / 3);
    const march = Math.floor(t / 2) % 4;
    for (let y = a + 2; y < b - 1; y++) if ((y + march) % 4 < 2) { px(gx1, y, col("#ffffff")); px(gx2, y, col("#ffffff")); px(gx1 + 1, y, PHOTO[0]); px(gx2 + 1, y, PHOTO[0]); }
    for (let x = l + 2; x < r - 1; x++) if ((x + march) % 4 < 2) { px(x, gy1, col("#ffffff")); px(x, gy2, col("#ffffff")); px(x, gy1 + 1, PHOTO[0]); px(x, gy2 + 1, PHOTO[0]); }
    const edge = snap >= 0 && snap < 4 ? col("#ffffff") : K;
    for (const [x, y, sx, sy] of [[l, a, 1, 1], [r, a, -1, 1], [l, b, 1, -1], [r, b, -1, -1]]) {
      part(() => {
        for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) {
          const c = BLUE[j === 0 ? 3 : j === 3 ? 1 : 2];
          px(x + sx * i, y + sy * j, c);
          px(x + sx * j, y + sy * i, c);
        }
      }, edge === K ? BLUE[0] : edge);
    }
    if (snap >= 0) {
      for (const [x, y, sx, sy] of [[l, a, -1, -1], [r, a, 1, -1], [l, b, -1, 1], [r, b, 1, 1]]) {
        const d = 2 + Math.floor(snap / 3);
        part(() => line(x + sx * d, y + sy * d, x + sx * (d + 1), y + sy * (d + 1), BLUE[3]), BLUE[1]);
      }
      star(34, 33, [3, 5, 6, 5, 4, 3, 2, 1][snap], BLUE[3], BLUE[1]);
    }
    for (const [x, y] of [[(l + r) / 2, a], [(l + r) / 2, b]]) part(() => rect(Math.round(x) - 3, y - 1, 7, 3, BLUE[2]), BLUE[0]);
    for (const [x, y] of [[l, (a + b) / 2], [r, (a + b) / 2]]) part(() => rect(x - 1, Math.round(y) - 3, 3, 7, BLUE[2]), BLUE[0]);
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_web_smart_crop_corners_16bit;
},
function(){
const hand_wrist_bones_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(p, rad, shade) {
    const seg = [];
    let total = 0, x0 = N, y0 = N, x1 = 0, y1 = 0, big = 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      seg.push([a[0], a[1], dx, dy, len, total]);
      total += len;
    }
    for (let i = 0; i <= 12; i++) big = Math.max(big, rad(i / 12, 1), rad(i / 12, -1));
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0 - big - 1); y <= y1 + big + 1; y++) {
      for (let x = Math.floor(x0 - big - 1); x <= x1 + big + 1; x++) {
        let best = Infinity, u = 0, nx = 0, ny = 0, side = 1;
        for (const s of seg) {
          const h = Math.max(0, Math.min(1, ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4])));
          const ex = x - s[0] - s[2] * h, ey = y - s[1] - s[3] * h, dist = ex * ex + ey * ey;
          if (dist < best) {
            best = dist; u = (s[5] + s[4] * h) / total; nx = ex; ny = ey;
            side = s[2] * ey - s[3] * ex < 0 ? -1 : 1;
          }
        }
        const d = Math.sqrt(best), r = rad(u, side);
        if (d > r) continue;
        const k = 1 / Math.max(1, r), z = Math.sqrt(Math.max(0, 1 - d * d * k * k));
        const lit = 0.12 + 0.88 * Math.max(0, -0.5 * nx * k - 0.6 * ny * k + 0.62 * z);
        px(x, y, shade(lit, u, side * d * k, x, y));
      }
    }
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }

  const BONE = R("7c5844 b08c6c d8bc94 f0dcb4 fff6dc");
  const PINK = R("845050 b88074 dcac94 f4d0b4 ffece0");
  const AMBER = R("80542c b48448 dcb06c f4d494 fff0c4");
  const PALE = R("685c70 988ca0 c4bcc0 e4ded4 fcfaf0");
  function art(t) {
    const P = t * Math.PI / 24;
    const g = Math.sin(P) * 0.13;
    const cs = Math.cos(g), sn = Math.sin(g);
    const rot = (x, y) => [34 + (x - 34) * cs - (y - 50) * sn, 50 + (x - 34) * sn + (y - 50) * cs];
    part(() => {
      tube([[24, 56], [24, 54], [23, 51]], (u) => 6 + u * u * 4, (l, u, s, x, y) => pick(BONE, l, x, y));
      oval(22, 52, 9, 4, ball(22, 52, 11, 6, BONE));
    });
    part(() => {
      tube([[46, 58], [46, 56], [46, 53]], (u) => 3.6 + u * u * 1.6, (l, u, s, x, y) => pick(BONE, l, x, y));
      oval(46, 53, 5, 3, ball(46, 53, 6, 4, BONE)); oval(51, 51, 1.5, 2, BONE[2]);
    });
    line(22, 56, 22, 60, BONE[1]); arc(22, 50, 7, 3, 0.3, 2.8, BONE[1]);
    const meta = [[17, 31, 11, 19], [24, 28, 18, 9], [33, 27, 31, 7], [42, 28, 45, 9], [49, 31, 54, 16]];
    for (const [x0, y0, x1, y1] of meta) {
      const a = rot(x0, y0), b = rot(x1, y1);
      part(() => {
        tube([a, b], (u) => 2.2 + Math.pow(Math.abs(u - 0.5) * 2, 2) * 1.4, (l, u, s, x, y) => pick(BONE, l, x, y));
      });
    }
    const carpals = [
      [19, 44, [[-6, -2], [-2, -5], [4, -3], [6, 2], [1, 5], [-4, 4]], AMBER],
      [31, 43, [[-4, -3], [0, -2], [4, -4], [5, 3], [0, 5], [-5, 3]], PINK],
      [42, 44, [[-4, -4], [3, -4], [5, 0], [2, 5], [-4, 3]], PALE],
      [50, 42, [[-3, -2], [0, -4], [3, -2], [3, 2], [0, 3], [-3, 2]], AMBER],
      [14, 35, [[-4, -3], [1, -5], [5, -2], [4, 4], [-2, 5], [-5, 2]], PINK],
      [23, 34, [[-3, -4], [3, -4], [4, 3], [-3, 4]], PALE],
      [33, 33, [[-4, -6], [2, -6], [5, -2], [4, 6], [-1, 7], [-5, 1]], AMBER],
      [44, 34, [[-4, -5], [3, -4], [6, 3], [2, 5], [-4, 4], [-2, 0]], PINK]
    ];
    carpals.forEach(([x, y, shape, ramp], i) => {
      const p = shape.map(([dx, dy]) => rot(x + dx, y + dy)), c = rot(x, y);
      const age = (t - i * 6 + 48) % 48, hot = age < 8;
      part(() => poly(p, ball(c[0], c[1], 7, 7, ramp)), hot ? col("#fff48c") : K);
      px(c[0] - 2, c[1] - 2, ramp[4]); px(c[0] - 1, c[1] - 3, ramp[4]); px(c[0] + 2, c[1] + 1, ramp[1]);
    });
    carpals.forEach(([x, y], i) => {
      const age = (t - i * 6 + 48) % 48;
      if (age >= 1 && age < 7) {
        const c = rot(x + 3, y - 4);
        star(c[0], c[1], [2, 3, 4, 3, 2, 1][age - 1], col("#fff8b0"));
      }
    });
    for (const d of [-1, 1]) {
      const x = 34 + d * 24, lit = d * Math.sin(P) > 0.2;
      part(() => path([[x, 40], [x + d * 4, 45], [x + d * 2, 51]], lit ? col("#90f0ff") : col("#4cacd0")), col("#1c4c70"));
    }
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hand_wrist_bones_16bit;
}
]);
