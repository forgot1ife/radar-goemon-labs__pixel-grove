window.pixelBatch("7851-16bit",[
function(){
const diving_weight_belt_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const dy = (x) => Math.round(3 * wave(t, 48, -x / 9));
  const belt = ["#15121c", "#2a2736", "#47445a", "#6a6880"];
  // ベルト本体（波打つ帯）と先端
  part(() => {
    for (let x = 6; x <= 61; x++) {
      const o = 32 + dy(x);
      for (let j = 0; j < 9; j++) px(x, o + j, j === 0 ? belt[3] : j < 3 ? belt[2] : j < 7 ? belt[1] : belt[0]);
      if (x % 3 === 0) { px(x, o + 2, "#8d8aa6"); px(x, o + 6, "#5a5870"); }
    }
    for (let x = 60; x <= 63; x++) rect(x, 33 + dy(x) + (x - 60), 1, 8 - (x - 60) * 2, belt[2]);
  });
  // 鉛ブロック四個
  for (let i = 0; i < 4; i++) {
    const x = 19 + i * 11, o = dy(x + 3);
    part(() => {
      poly([[x, 26 + o], [x + 2, 23 + o], [x + 8, 23 + o], [x + 6, 26 + o]], "#8fd4ff");
      poly([[x + 7, 26 + o], [x + 8, 24 + o], [x + 8, 46 + o], [x + 7, 48 + o]], "#153a8c");
      rect(x, 26 + o, 7, 22, tube(x - 1, x + 8, ["#1a3f99", "#2258c8", "#2f7ae8", "#56a6ff"]));
      rect(x + 1, 27 + o, 2, 8, "#a9deff"); px(x + 1, 27 + o, W);
      rect(x + 1, 43 + o, 2, 3, "#6db8ff");
      rect(x, 47 + o, 7, 1, "#153a8c");
    });
    part(() => {
      rect(x + 1, 33 + o, 5, 7, belt[1]);
      rect(x + 1, 33 + o, 5, 1, belt[3]); rect(x + 1, 39 + o, 5, 1, belt[0]);
      px(x + 2, 36 + o, "#8d8aa6"); px(x + 4, 36 + o, "#8d8aa6");
    });
  }
  // 銀のバックル
  const o = dy(10);
  part(() => {
    rect(5, 28 + o, 11, 17, vgrad(28 + o, 45 + o, [W, "#dfe6f2", "#aab4c8", "#77809a"]));
    rect(8, 31 + o, 5, 11, belt[1]);
    rect(8, 31 + o, 5, 2, belt[0]);
    rect(6, 29 + o, 1, 14, W); rect(15, 29 + o, 1, 16, "#5a6178");
  });
  part(() => { rect(9, 35 + o, 9, 3, "#c6cfe0"); rect(9, 35 + o, 9, 1, W); });
  // 泡
  [[12, 0, 2], [30, 17, 1], [50, 31, 2], [57, 9, 1]].forEach(([x, ph, r]) => {
    const k = (t + ph) % 48, y = 22 - Math.floor(k / 3);
    part(() => { oval(x + Math.round(wave(t, 24, ph)), y, r, r, "#8fdcff"); px(x - 1 + Math.round(wave(t, 24, ph)), y - 1, W); }, "#2a5c9c");
    const y2 = 62 - Math.floor(k / 4);
    part(() => { px(x + 3, y2, "#bfeaff"); if (r > 1) px(x + 4, y2, "#8fdcff"); }, "#2a5c9c");
  });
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
return diving_weight_belt_16bit;
},
function(){
const thai_chut_thai_sash_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fffefd", edge = "#251728") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const PU = ["#33124f", "#551e80", "#7a2eae", "#9e4ad0", "#c275ea"];
  const GO = ["#8a5410", "#c4861c", "#f0b830", "#ffe06a", "#fffad0"];
  // 背中側へ垂れる裾
  part(() => {
    for (let y = 14; y <= 57; y++) {
      const k = (y - 14) / 43, o = Math.round(2 * k * wave(t, 48, -y / 8));
      const x0 = Math.round(43 + k * 4) + o, x1 = Math.round(54 + k * 5) + o;
      for (let x = x0; x <= x1; x++) {
        const f = (x - x0) / (x1 - x0);
        let c = PU[f < 0.18 ? 2 : f < 0.42 ? 3 : f < 0.55 ? 1 : f < 0.8 ? 2 : 0];
        if (x === x0 + 1 || x === x1 - 1) c = GO[2];
        if (y > 47) c = GO[(y === 48 || y === 56) ? 1 : ((x + y) % 4 < 2 ? 3 : 2)];
        else if ((y % 9 === 4) && x % 2 === 0) c = GO[2];
        px(x, y, c);
      }
      if (y === 57) for (let x = x0; x <= x1; x += 2) { px(x, 58, GO[2]); px(x, 59, GO[2]); px(x, 60, GO[1]); }
    }
  });
  // 左肩から斜めに流れる本体
  const ax = 48, ay = 12, bx = 16, by = 47;
  const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
  part(() => {
    for (let y = 2; y < 66; y++) for (let x = 2; x < 66; x++) {
      const u = (x - ax) * ux + (y - ay) * uy;
      if (u < 0 || u > L) continue;
      const o = 2.2 * (u / L) * wave(t, 48, -u / 7);
      const v = -(x - ax) * uy + (y - ay) * ux - o;
      const hw = 7 + 3.5 * Math.sin(u / L * Math.PI * 0.85);
      if (Math.abs(v) > hw) continue;
      const fold = Math.sin(v * 0.75 + u / 9);
      const shine = ((u - t * 1.5) % 36 + 36) % 36;
      let c = PU[fold > 0.6 ? 3 : fold > -0.1 ? 2 : fold > -0.7 ? 1 : 0];
      const e = hw - Math.abs(v);
      const du = Math.abs(((u % 10) + 10) % 10 - 5), dv = Math.abs(v);
      let gold = false;
      if (e < 2.6 && e >= 0.8) gold = true;
      if (du + dv > 3.2 && du + dv < 4.8) gold = true;
      if (du + dv < 1.3) gold = true;
      if (u > L - 7) gold = Math.floor(u) % 3 !== 0;
      if (gold) c = GO[shine < 5 ? 4 : fold > 0.2 ? 3 : fold > -0.5 ? 2 : 1];
      else if (shine < 3) c = PU[4];
      px(x, y, c);
    }
    for (let i = -6; i <= 6; i += 2) {
      const o = 2.2 * wave(t, 48, -L / 7);
      const fx = bx - uy * (i + o), fy = by + ux * (i + o);
      line(fx, fy, fx + ux * 6 + wave(t, 24, i) * 0.8, fy + uy * 6 + 1, i % 4 ? GO[3] : GO[2]);
    }
  });
  // 肩の折り返しと金の留め具
  part(() => {
    poly([[41, 10], [46, 6], [54, 7], [57, 13], [55, 18], [49, 14]], ball(48, 11, 10, 8, PU));
    path([[43, 10], [48, 8], [53, 9], [55, 14]], GO[2]);
  });
  part(() => {
    oval(49, 14, 4, 4, ball(49, 14, 5, 5, GO));
    oval(49, 14, 1, 1, "#e0355c"); px(48, 13, W);
  });
  star(29, 25, 4 * pulse(t, 2, 8, 10, 18), GO[4]);
  star(22, 46, 3 * pulse(t, 22, 27, 29, 36), GO[4]);
  star(56, 50, 3 * pulse(t, 33, 38, 40, 47), GO[4]);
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
return thai_chut_thai_sash_16bit;
},
function(){
const pineapple_mint_cooler_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r, c = "#fffefd", edge = "#251728") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const half = (y) => 16 - (y - 22) * 0.12;
  const cx = 35;
  // ストロー
  part(() => { line(47, 6, 39, 30, "#ff6f8b", 2); line(47, 6, 39, 30, "#ffd0da"); });
  // グラスと飲み物
  part(() => {
    for (let y = 22; y <= 61; y++) {
      const h = Math.round(half(y)) - (y > 59 ? y - 59 : 0);
      for (let x = cx - h; x <= cx + h; x++) {
        const u = (x - cx) / h;
        const surf = 27 + Math.round(wave(t, 24, x / 5) * 0.8);
        let c;
        if (y < surf) c = u < -0.8 || u > 0.8 ? "#a8d8ee" : "#d4f0fb";
        else if (y === surf) c = "#fffbe0";
        else if (y > 56) c = u < -0.3 ? "#c8ecfa" : u > 0.6 ? "#6fa8cc" : "#9ccfe8";
        else c = pick(["#d8a83a", "#eccb4a", "#f8e36a", "#fff09a", "#fff8c4"], 0.85 - Math.abs(u + 0.35) * 0.65 - (y - 27) / 130, x, y, 0.8);
        px(x, y, c);
      }
    }
  });
  // 氷
  [[29, 34, 0.3, 0], [42, 41, -0.4, 2], [31, 49, 0.55, 4]].forEach(([x, y, a, ph]) => {
    const oy = Math.round(wave(t, 24, ph) * 1.4);
    const q = rot([[x - 6, y - 5], [x + 6, y - 5], [x + 6, y + 5], [x - 6, y + 5]], x, y, a).map(p => [p[0], p[1] + oy]);
    part(() => {
      poly(q, ball(x, y + oy, 9, 9, ["#c9d99a", "#e4efbe", "#f4fbe0", "#ffffff"]));
      line(q[0][0] + 1, q[0][1] + 2, q[1][0] - 2, q[1][1] + 2, W);
      line(q[0][0] + 2, q[0][1] + 3, q[3][0] + 2, q[3][1] - 2, W);
    }, "#c99a30");
  });
  // グラスの反射と気泡
  path([[22, 30], [23, 52]], W, 2); path([[22, 55], [23, 57]], W);
  path([[47, 31], [46, 50]], "#fffbe0");
  [[27, 0], [37, 13], [44, 29], [33, 37], [40, 6]].forEach(([x, ph]) => {
    const k = (t + ph) % 48, y = 57 - Math.floor(k * 0.6);
    const bx = x + Math.round(wave(t, 16, ph));
    part(() => { px(bx, y, W); if (ph % 2) px(bx + 1, y, W); }, "#d8a83a");
  });
  rect(19, 22, 33, 1, W);
  // 輪切りパイン
  part(() => {
    for (let a = 0; a < 16; a++) {
      const r = a / 16 * Math.PI * 2;
      oval(19 + Math.cos(r) * 11, 21 + Math.sin(r) * 11, 2, 2, a % 2 ? "#d99a1c" : "#b87a14");
    }
    oval(19, 21, 11, 11, ball(19, 21, 14, 14, ["#e89a10", "#f8b818", "#ffd430", "#ffe660"]));
    for (let a = 0; a < 10; a++) {
      const r = a / 10 * Math.PI * 2 + 0.3;
      line(19 + Math.cos(r) * 5, 21 + Math.sin(r) * 5, 19 + Math.cos(r) * 10, 21 + Math.sin(r) * 10, "#fff6a0");
    }
    oval(19, 21, 3, 3, "#fff3b0"); oval(19, 21, 1, 1, "#d99a1c");
  });
  // ミント
  const s = Math.round(wave(t, 48) * 1.2);
  const leaf = (x, y, x2, y2, wd) => part(() => {
    const dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy), nx = -dy / l * wd, ny = dx / l * wd;
    poly([[x, y], [x + dx * 0.3 + nx, y + dy * 0.3 + ny], [x + dx * 0.7 + nx * 0.8, y + dy * 0.7 + ny * 0.8], [x2, y2], [x + dx * 0.7 - nx * 0.8, y + dy * 0.7 - ny * 0.8], [x + dx * 0.3 - nx, y + dy * 0.3 - ny]],
      ball(x + dx / 2, y + dy / 2, l * 0.7, l * 0.7, ["#14653a", "#1f8a45", "#36b654", "#7ade6e"]));
    line(x, y, x + dx * 0.75, y + dy * 0.75, "#b8f29a");
  }, "#0d3b28");
  leaf(38, 23, 33 + s, 10, 5);
  leaf(39, 23, 54 + s, 12, 5);
  leaf(39, 24, 55, 22 + s, 4);
  star(55, 34, 3 * pulse(t, 6, 11, 13, 20), W, "#e89a10");
  star(16, 48, 3 * pulse(t, 27, 32, 34, 41), W, "#e89a10");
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
return pineapple_mint_cooler_16bit;
},
function(){
const brass_sundial_ring_charm_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fffefd", edge = "#251728") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const BR = ["#6e3c0c", "#9c6014", "#cc8c20", "#f0bc38", "#ffe474", "#fff8c8"];
  const sw = Math.round(wave(t, 48) * 1.3);
  const cx = 32 + sw, cy = 40;
  // 紐と吊り輪
  part(() => { arc(32 + Math.round(sw / 2), 10, 5, 5, 0, Math.PI * 2, BR[3], 2); px(29 + sw / 2, 7, BR[5]); });
  part(() => { rect(cx - 2, 14, 5, 5, tube(cx - 3, cx + 3, BR)); });
  // リング内側の面（奥行き）
  part(() => {
    for (let y = cy - 22; y <= cy + 22; y++) for (let x = cx - 22; x <= cx + 22; x++) {
      const o = Math.hypot(x - cx, y - cy), i = Math.hypot(x - cx - 3, y - cy + 1);
      if (o > 22.4) continue;
      if (o >= 16.5) {
        const nx = (x - cx) / o, ny = (y - cy) / o;
        const round = Math.sin((o - 16.5) / 6 * Math.PI);
        px(x, y, pick(BR, 0.34 - 0.3 * nx - 0.36 * ny + 0.22 * round, x, y, 0.7));
      } else if (i >= 14.5) {
        px(x, y, pick(BR, 0.22 + 0.34 * (x - cx) / 16 + 0.3 * (y - cy) / 16, x, y, 0.7));
      }
    }
    // 時刻の目盛り
    for (let k = 0; k < 9; k++) {
      const a = 0.35 + k * 0.3;
      line(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, cx + Math.cos(a) * 16, cy + Math.sin(a) * 16, "#4a2408");
    }
    arc(cx, cy, 20, 20, 3.5, 4.5, BR[5]);
    arc(cx, cy, 20, 20, 0.5, 1.2, BR[4]);
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * Math.PI * 2 + 0.2;
      px(cx + Math.cos(a) * 19, cy + Math.sin(a) * 19, BR[1]);
    }
  });
  // 小穴
  const hx = cx + 13, hy = cy - 14;
  part(() => { oval(hx, hy, 2, 2, "#3a1a06"); }, BR[4]);
  // 射し込む光
  const g = (wave(t, 48) + 1) / 2;
  const ex = cx - 10 + Math.round(wave(t, 48, 1.57) * 2), ey = cy + 11;
  const wide = pulse(t, 8, 16, 32, 40);
  line(62, 9, hx + 1, hy - 1, "#ffd84a", 2);
  line(62, 9, hx + 1, hy - 1, "#fffbe0");
  if (wide > 0.5) line(hx, hy, ex, ey, "#ffd84a", 2);
  line(hx, hy, ex, ey, "#fffbe0");
  for (let k = 0; k < 4; k++) {
    const u = ((t / 12 + k / 4) % 1);
    px(62 + (ex - 62) * u, 9 + (ey - 9) * u + 2, "#fff0a0");
  }
  star(ex, ey, 2 + 3 * wide, W, "#e89a10");
  star(hx, hy, 2 + g, "#fffbe0", null);
  star(14 + sw, 24, 3 * pulse(t, 0, 5, 7, 14), BR[5]);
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
return brass_sundial_ring_charm_16bit;
},
function(){
const glass_seed_beads_vial_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r, c = "#fffefd", edge = "#251728") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const a = wave(t, 48) * 0.16;
  const cx = 34, cy = 36;
  const ca = Math.cos(a), sa = Math.sin(a);
  const local = (x, y) => [cx + (x - cx) * ca + (y - cy) * sa, cy - (x - cx) * sa + (y - cy) * ca];
  const sets = [
    ["#a81a32", "#e83a48", "#ff9a90"], ["#b85a0c", "#f58a18", "#ffc670"], ["#b8900c", "#f5cc20", "#fff08a"],
    ["#14783a", "#2cb450", "#8ae888"], ["#0c7090", "#18b0cc", "#8ae8f0"], ["#2438a0", "#3c62dc", "#8cb0ff"],
    ["#5c2496", "#8e44cc", "#cc98f4"]
  ];
  // ガラスの瓶と層になったビーズ
  part(() => {
    for (let y = 3; y < 65; y++) for (let x = 3; x < 65; x++) {
      const [u, v] = local(x, y);
      const dx = u - cx;
      let hw = -1;
      if (v >= 13 && v < 17) hw = 9;
      else if (v >= 17 && v < 21) hw = 9 + (v - 17) * 1.3;
      else if (v >= 21 && v <= 57) hw = 13.5;
      else if (v > 57 && v <= 61) hw = 13.5 - (v - 57) * (v - 57) * 0.35;
      if (Math.abs(dx) > hw) continue;
      const slope = Math.sin(dx / 4 + v / 9) * 0.8 - a * dx * 0.8;
      let c = Math.abs(dx) > hw - 2 ? (dx < 0 ? "#e8fbff" : "#7eb4d2") : "#c4e8f6";
      if (v + slope > 23 && v < 59 && Math.abs(dx) < hw - 1.5) {
        const n = Math.max(0, Math.min(6, Math.floor((v + slope - 23) / 5.2)));
        const row = Math.floor(v / 3), bu = Math.floor(u + (row % 2) * 1.5);
        const i = ((bu % 3) + 3) % 3, j = ((Math.floor(v) % 3) + 3) % 3;
        c = sets[n][1];
        if (i === 2 || j === 2) c = sets[n][0];
        if (i === 0 && j === 0) c = sets[n][2];
        const spark = (Math.floor(bu / 3) * 7 + row * 13) % 24;
        if ((spark + 240) % 24 === Math.floor(t / 2) && i < 2 && j < 2) c = W;
      }
      if (dx < -hw + 4.5 && dx > -hw + 2 && v > 24 && v < 54) c = (x + y) % 2 ? W : c;
      if (dx < -hw + 3.2 && dx > -hw + 2 && v > 22 && v < 55) c = W;
      px(x, y, c);
    }
  });
  const R = (pts) => rot(pts, cx, cy, a);
  // 首の縁とコルク栓
  part(() => { poly(R([[23, 13], [45, 13], [45, 16], [23, 16]]), "#d8f4ff"); }, "#2c4a6c");
  part(() => {
    poly(R([[26, 7], [42, 7], [41, 13], [27, 13]]), tube(24, 44, ["#70401c", "#9c602a", "#c4843c", "#e8ae60", "#ffd490"]));
    R([[29, 9], [34, 11], [38, 8], [31, 11], [39, 11]]).forEach(p => px(p[0], p[1], "#70401c"));
    const e = R([[28, 8], [38, 8]]); line(e[0][0], e[0][1], e[1][0], e[1][1], "#ffe4ae");
  });
  // こぼれた粒
  [[13, 57, 0], [17, 59, 3], [52, 59, 5], [57, 56, 1], [52, 55, 6]].forEach(([x, y, n]) => part(() => {
    oval(x, y, 2, 2, sets[n][1]); px(x - 1, y - 1, sets[n][2]); px(x + 1, y + 1, sets[n][0]); px(x, y, sets[n][0]);
  }));
  star(48, 22, 4 * pulse(t, 2, 8, 10, 17), W);
  star(17, 38, 3 * pulse(t, 18, 23, 25, 32), "#fff08a");
  star(51, 45, 3 * pulse(t, 33, 38, 40, 47), "#cc98f4");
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
return glass_seed_beads_vial_16bit;
},
function(){
const clavichord_table_keys_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const WD = ["#4a1c10", "#6e2c16", "#9a441e", "#c4622a", "#e88c44", "#ffbc74"];
  // 開いた蓋（内側の装飾画）
  part(() => {
    poly([[9, 8], [59, 8], [61, 30], [7, 30]], vgrad(8, 30, [WD[4], WD[3], WD[2]]));
    poly([[12, 11], [56, 11], [57, 27], [11, 27]], vgrad(11, 27, ["#9cd4d0", "#c4e8cc", "#f4f0c0"]));
    oval(46, 16, 3, 3, "#ffd84a"); px(45, 15, W);
    oval(22, 27, 11, 6, "#5ca858"); oval(40, 28, 14, 5, "#3c8448");
    rect(12, 28, 44, 2, WD[2]);
    rect(27, 16, 6, 2, W); rect(29, 15, 3, 1, W);
    rect(9, 8, 51, 1, WD[5]);
  });
  // 胴の内部
  part(() => {
    poly([[7, 30], [61, 30], [63, 46], [5, 46]], WD[1]);
    poly([[9, 32], [59, 32], [60, 45], [8, 45]], vgrad(32, 45, ["#c8903c", "#e8b860", "#f8d488"]));
    oval(16, 38, 4, 3, "#6e2c16"); arc(16, 38, 4, 3, 0, 6.29, "#ffe4a0"); line(13, 38, 19, 38, "#e8b860"); line(16, 36, 16, 40, "#e8b860");
    rect(50, 32, 2, 13, WD[2]); rect(50, 32, 1, 13, WD[4]);
  });
  const keys = [2, 7, 11, 4, 9, 1];
  const beat = Math.floor(t / 8), sub = t % 8;
  const down = [keys[beat], keys[(beat + 3) % 6]];
  // 斜めに張った真鍮弦
  for (let i = 0; i < 9; i++) {
    const x0 = 20 + i * 4, lit = down.some(k => Math.floor(k * 9 / 13) === i) && sub < 6;
    const bow = lit ? Math.round(wave(sub, 2, 0.8)) : 0;
    path([[x0, 45], [x0 + 6, 38 + bow], [x0 + 12 > 58 ? 58 : x0 + 12, 32 + (x0 + 12 > 58 ? (x0 + 12 - 58) : 0)]], lit ? "#fffbe0" : "#9a601c");
    px(x0, 44, "#5a3010");
    if (lit) { px(x0 + 6, 37 + bow, "#ffe45c"); px(x0 + 7, 38 + bow, W); }
  }
  // 鍵盤の台
  part(() => { poly([[5, 46], [63, 46], [63, 56], [5, 56]], WD[0]); });
  for (let i = 0; i < 14; i++) {
    const x = 6 + i * 4, on = down.includes(i) && sub < 6;
    const d = on ? (sub < 1 || sub > 4 ? 1 : 2) : 0;
    part(() => {
      rect(x, 47 + d, 3, 8, on ? "#ffeeb8" : "#fff8e8");
      rect(x, 53 + d, 3, 2, on ? "#d8b878" : "#cfc4b4");
      px(x, 47 + d, W);
    });
  }
  [1, 2, 4, 5, 6, 8, 9, 11, 12, 13].forEach(i => part(() => {
    rect(5 + i * 4, 46, 2, 5, "#3a2440"); px(5 + i * 4, 46, "#7a5c84");
  }));
  // 手前の板と脚
  part(() => {
    rect(5, 56, 59, 5, vgrad(56, 61, [WD[4], WD[3], WD[2]]));
    rect(5, 56, 59, 1, WD[5]);
    for (let x = 12; x < 62; x += 11) { px(x, 58, "#ffd84a"); px(x - 1, 59, "#ffd84a"); px(x + 1, 59, "#ffd84a"); px(x, 60, "#ffd84a"); }
  });
  part(() => { rect(6, 62, 5, 3, WD[2]); rect(58, 62, 5, 3, WD[2]); });
  // 音のきらめき
  const note = (x, y, k, c) => { if (k < 20) part(() => { const ny = y - Math.floor(k / 4); oval(x, ny, 1.4, 1, c); line(x + 1, ny, x + 1, ny - 5, c); line(x + 1, ny - 5, x + 3, ny - 3, c); }, "#251728"); };
  note(8, 24, (t + 4) % 48, "#ffe45c");
  note(57, 22, (t + 28) % 48, "#8ae8f0");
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
return clavichord_table_keys_16bit;
},
function(){
const food_brioche_a_tete_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fffefd", edge = "#251728") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const BR = ["#7a3408", "#a8540e", "#d07a18", "#eca02c", "#fcc552", "#ffe38c"];
  const br = Math.round((wave(t, 48) + 1) / 2);
  // 波型の焼き型跡が付いた下半分
  part(() => {
    for (let y = 40; y <= 61; y++) {
      const k = (y - 40) / 21;
      const h = Math.round(26 - k * 10);
      for (let x = 34 - h; x <= 34 + h; x++) {
        const u = (x - 34) / h;
        const fl = ((Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI + 0.5) * 9) % 1;
        const l = 0.55 - u * 0.34 - k * 0.2 + (fl < 0.3 ? 0.22 : fl > 0.75 ? -0.3 : 0);
        px(x, y, pick(BR, l, x, y, 0.6));
      }
    }
    for (let i = 0; i < 9; i++) {
      const u = Math.sin((i / 9 - 0.5 + 0.055) * Math.PI);
      oval(34 + u * 24, 41, 3, 2, BR[i < 5 ? 3 : 2]);
    }
  }, "#3d1608");
  // ふくらんだ肩
  part(() => {
    oval(34, 37 - br, 24, 8 + br, ball(32, 36, 28, 14, BR));
    oval(17, 39, 9, 6, ball(16, 38, 11, 9, BR));
    oval(51, 39, 9, 6, ball(50, 38, 11, 9, BR));
  }, "#4a1c08");
  arc(34, 40, 18, 5, 0.25, 2.9, "#ffe38c");
  // ちょこんと乗る頭
  const hy = 24 - br * 2;
  part(() => { oval(34, hy, 11, 9, ball(33, hy - 1, 14, 12, BR)); }, "#4a1c08");
  arc(34, hy + 6, 11, 4, 0.4, 2.7, "#ffe38c");
  // 艶
  path([[27, hy - 3], [29, hy - 5], [32, hy - 6]], "#fff6cc", 2); px(27, hy - 1, W);
  path([[15, 36], [19, 33], [24, 31]], "#fff6cc"); px(13, 38, "#fff6cc");
  [[22, 37], [30, 34], [44, 35], [51, 39], [39, hy + 2]].forEach(([x, y]) => { px(x, y, "#ffe38c"); px(x + 1, y, "#fcc552"); });
  star(29, hy - 3, 3 * pulse(t, 8, 13, 15, 22), W, null);
  star(48, 35, 3 * pulse(t, 28, 33, 35, 42), W, null);
  // 湯気
  [[13, 0, 30], [54, 20, 30], [44, 34, 25]].forEach(([x, ph, y0]) => {
    const k = (t + ph) % 48, y = y0 - Math.floor(k / 3);
    const len = Math.round(11 * pulse(k, 0, 10, 30, 48));
    if (len < 2) return;
    part(() => {
      for (let j = 0; j < len; j++) {
        const sx = x + Math.round(Math.sin((y - j) * 0.55 + ph) * 2);
        px(sx, y - j, "#ffffff");
        if (j > 1 && j < len - 2) px(sx + 1, y - j, "#e8e4f4");
      }
    }, "#9a8cae");
  });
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
return food_brioche_a_tete_16bit;
},
function(){
const firefly_glowing_abdomen_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fffefd", edge = "#251728") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const BK = ["#100c18", "#221c30", "#3a3250", "#5c5278", "#8a80a8"];
  const glow = (wave(t, 48, -1.2) + 1) / 2;
  const br = glow > 0.6 ? 1 : 0;
  const lx = 41, ly = 44;
  // ぽわんと広がる光
  const R = 15 + glow * 6;
  for (let y = 3; y < 65; y++) for (let x = 3; x < 65; x++) {
    const d = Math.hypot(x - lx, y - ly);
    if (d > R) continue;
    const s = 1 - d / R;
    const b = bayer(x, y);
    if (b < s * (0.5 + glow * 1.5)) px(x, y, s > 0.4 ? "#eaff7a" : s > 0.2 ? "#c4ec50" : "#96c840");
  }
  // 前翅の端
  part(() => {
    poly([[9, 8], [20, 6], [33, 16], [46, 29], [40, 29], [26, 19], [13, 14]], vgrad(6, 30, ["#8a6a50", "#5c4038", "#3a2830"]));
    path([[13, 9], [24, 13], [38, 24]], "#c8a070");
  });
  // 脚
  [[17, 22, 9, 25, 8, 33], [21, 31, 12, 37, 13, 46], [28, 39, 22, 48, 24, 55]].forEach(([a, b, c, d, e, f], i) => {
    const s = Math.round(wave(t, 24, i * 2));
    part(() => { path([[a, b], [c, d + s], [e + s, f]], BK[3], 2); line(e + s, f, e + s - 3, f + 2, BK[2]); });
  });
  // 体節（胸側から発光部へ）
  const seg = [
    [17, 16, 9, 8, BK], [21, 23, 11, 9, BK], [27, 30, 13, 10, BK],
    [33, 37, 14, 11, null], [40, 45, 13, 11, null], [47, 52, 10, 9, null]
  ];
  seg.forEach(([cx, cy, rx, ry, ramp], i) => {
    const g = ramp || (glow > 0.66 ? ["#8cb838", "#b8e048", "#dcf860", "#f2ff98", "#fdffe0"]
      : glow > 0.33 ? ["#90b450", "#b8d864", "#dcf080", "#f0fcb0", "#fcffe0"]
      : ["#6c8858", "#90ac6c", "#b4cc84", "#d4e4a8", "#ecf4d0"]);
    const grow = ramp ? 0 : br;
    part(() => {
      for (let y = 2; y < 66; y++) for (let x = 2; x < 66; x++) {
        const u = ((x - cx) * 0.66 + (y - cy) * 0.75) / (ry * 0.66 + grow);
        const v = (-(x - cx) * 0.75 + (y - cy) * 0.66) / (rx + grow);
        if (u * u + v * v > 1) continue;
        const z = Math.sqrt(1 - u * u - v * v);
        let l = ramp ? 0.1 + 0.8 * Math.max(0, 0.55 * v - 0.3 * u + 0.45 * z) : 0.1 + z * 0.62 + glow * 0.14 - u * 0.12 - v * 0.14;
        if (u > 0.6 && !ramp) l -= 0.2;
        px(x, y, pick(g, l, x, y, 0.7));
      }
      if (ramp) arc(cx - 2, cy - 2, rx * 0.7, ry * 0.6, -1.0, 0.2, "#b0a4d0");
    }, ramp ? K : "#3c4820");
  });
  // 胸の赤い模様と節の細毛
  part(() => { oval(16, 14, 4, 4, ball(15, 13, 6, 6, ["#8a1c20", "#c83428", "#f4644a", "#ffa080"])); oval(16, 14, 1, 1, "#2a1018"); });
  [[11, 24], [15, 31], [21, 39]].forEach(([x, y]) => { px(x, y, "#5c5278"); px(x - 1, y + 1, "#3a3250"); });
  px(45, 46, W); px(46, 46, W); px(46, 47, W); px(34, 33, W);
  star(56, 36, 3 * pulse(t, 14, 20, 24, 30), "#fdffc0", "#6c8c28");
  star(30, 56, 3 * pulse(t, 24, 30, 34, 40), "#fdffc0", "#6c8c28");
  star(56, 20, 2 * pulse(t, 6, 12, 18, 24) + glow, "#fdffc0", "#6c8c28");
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
return firefly_glowing_abdomen_16bit;
},
function(){
const moxa_burner_box_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const WD = ["#8a5c34", "#b4824c", "#d4a66c", "#ecc890", "#fae2b4", "#fff2d4"];
  // 底の真鍮金網
  part(() => {
    poly([[9, 52], [47, 52], [59, 45], [59, 55], [47, 63], [9, 63]], "#6c4a10");
    for (let y = 54; y <= 61; y++) for (let x = 11; x <= 45; x++) {
      const a = (x + y) % 4 === 0, b = (x - y + 64) % 4 === 0;
      px(x, y, a ? "#ffd860" : b ? "#c4901c" : (t % 48 > 12 && t % 48 < 36 && y < 57 && (x + y) % 2) ? "#e0602c" : "#40240c");
    }
    for (let y = 47; y <= 60; y++) for (let x = 48; x <= 57; x++) {
      if (y - (52 - (x - 47) * 0.6) < 1 || y > 61 - (x - 47) * 0.66) continue;
      px(x, y, (x + y) % 3 === 0 ? "#d8a428" : "#4a2c0c");
    }
    rect(9, 61, 38, 2, "#e8b838"); line(47, 62, 58, 54, "#b88818", 2);
  });
  // 側面・正面・上ぶた
  part(() => { poly([[47, 34], [59, 27], [59, 46], [47, 54]], vgrad(27, 54, [WD[2], WD[1], WD[0]])); line(50, 34, 50, 50, WD[0]); line(54, 32, 55, 47, WD[1]); });
  part(() => {
    rect(9, 34, 39, 20, vgrad(34, 54, [WD[4], WD[3], WD[3], WD[2]]));
    for (let i = 0; i < 4; i++) path([[11, 38 + i * 4], [20 + i * 3, 37 + i * 4], [31 + i * 2, 39 + i * 4], [45, 38 + i * 4]], WD[2]);
    rect(9, 34, 39, 1, WD[5]); rect(9, 52, 39, 2, WD[1]);
    oval(28, 44, 6, 6, "#a8382c"); oval(28, 44, 4, 4, "#d85440"); rect(27, 41, 3, 7, WD[5]); rect(25, 43, 7, 3, WD[5]);
  });
  part(() => {
    poly([[9, 34], [21, 25], [59, 25], [47, 34]], WD[4]);
    poly([[13, 32], [22, 26], [54, 26], [45, 32]], vgrad(26, 33, [WD[5], WD[4], WD[3]]));
    line(10, 33, 21, 25, WD[5]);
  });
  // つまみと換気穴
  const holes = [[22, 29], [32, 28], [43, 29], [28, 31], [39, 31]];
  holes.forEach(([x, y]) => part(() => { rect(x - 1, y, 4, 2, "#3a1c10"); rect(x, y, 2, 1, "#e06030"); }, WD[1]));
  // 立ちのぼる白い温煙
  [[22, 27, 0, 18], [33, 26, 2.2, 19], [44, 27, 4.1, 17]].forEach(([x, y, ph, len]) => {
    part(() => {
      for (let j = 0; j < len; j++) {
        if (((j * 2 - t + Math.round(ph * 8) + 96) % 24) >= 18) continue;
        const sx = Math.round(x + Math.sin(j * 0.38 - t * Math.PI / 12 + ph) * (1 + j * 0.14));
        px(sx, y - j, "#ffffff");
        if (j < len - 6) px(sx + 1, y - j, "#e4e2f0");
      }
    }, "#9c94b0");
  });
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
return moxa_burner_box_16bit;
},
function(){
const person_harbor_pilot_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const YE = ["#a86a08", "#d8980c", "#f8c414", "#ffde3c", "#fff28c"];
  const sk = "#ffd2ac", sk2 = "#e89c74";
  const sw = wave(t, 24);
  const fl = Math.round(wave(t, 16) * 2);
  // 長靴
  part(() => { rect(20, 54, 7, 8, "#2c3458"); rect(18, 59, 9, 4, "#2c3458"); rect(20, 54, 2, 5, "#56628e"); });
  part(() => { rect(31, 54, 7, 8, "#2c3458"); rect(31, 59, 9, 4, "#2c3458"); rect(31, 54, 2, 5, "#56628e"); });
  // 雨合羽の裾とマント
  part(() => {
    poly([[18, 33], [40, 33], [43, 46], [46 + fl, 57], [38 + fl, 55], [30, 57], [21, 55], [13 - Math.round(fl / 2), 57], [16, 44]], (x, y) => pick(YE, 0.85 - (x - 14) / 42 - (y - 33) / 90, x, y, 0.6));
    line(29, 36, 29, 55, YE[0]); line(30, 36, 30, 55, YE[4]);
    line(20, 45, 18 - Math.round(fl / 2), 55, YE[1]); line(38, 45, 41 + fl, 54, YE[1]);
    [39, 45, 51].forEach(y => { rect(26, y, 2, 2, "#2c3458"); });
    rect(19, 46, 6, 1, YE[0]); rect(34, 46, 6, 1, YE[0]);
  });
  // 下げた腕
  part(() => { poly([[19, 34], [14, 41], [12, 49], [17, 50], [19, 44], [22, 40]], vgrad(34, 50, [YE[3], YE[2], YE[1]])); });
  part(() => { oval(14, 51, 2.6, 2.6, sk); });
  // 頭
  part(() => {
    oval(29, 22, 12, 11, ball(27, 20, 16, 15, [sk2, "#f8b890", sk, "#ffe2c4"]));
  });
  // 髪と顔
  part(() => { poly([[17, 17], [21, 15], [20, 22], [18, 26], [16, 23]], "#5a3420"); }, "#2c1810");
  part(() => { poly([[41, 17], [37, 15], [38, 22], [40, 26], [42, 23]], "#5a3420"); }, "#2c1810");
  const shut = t > 40 && t < 43;
  [23, 33].forEach(x => {
    if (shut) rect(x, 23, 3, 1, K);
    else { rect(x, 21, 3, 4, K); px(x, 21, W); px(x + 2, 24, "#7a4a6a"); }
    rect(x - 1, 19, 4, 1, "#5a3420");
  });
  rect(20, 26, 3, 2, "#ff9c94"); rect(36, 26, 3, 2, "#ff9c94");
  path([[27, 28], [29, 29], [31, 28]], "#8a2c3c");
  // 白い制帽
  part(() => {
    poly([[17, 15], [16, 9], [20, 6], [29, 5], [38, 6], [42, 9], [41, 15]], vgrad(5, 15, [W, W, "#dce4f4"]));
  });
  part(() => { rect(18, 13, 23, 3, "#24305c"); rect(18, 13, 23, 1, "#4a5a94"); rect(27, 12, 5, 4, "#f0b830"); px(29, 13, "#fff0a0"); });
  part(() => { poly([[20, 16], [38, 16], [36, 18], [22, 18]], "#2a3050"); rect(23, 16, 10, 1, "#7080b0"); });
  // 襟と双眼鏡
  part(() => { poly([[21, 32], [29, 37], [37, 32], [39, 35], [29, 41], [19, 35]], YE[3]); }, YE[0]);
  path([[23, 34], [25, 42]], "#4a2c28"); path([[35, 34], [33, 42]], "#4a2c28");
  part(() => {
    rect(22, 41, 6, 8, tube(21, 28, ["#181c2c", "#30384c", "#525c78", "#8c98b8"]));
    rect(31, 41, 6, 8, tube(30, 37, ["#181c2c", "#30384c", "#525c78", "#8c98b8"]));
    rect(28, 42, 3, 3, "#30384c");
    rect(23, 48, 4, 2, "#6cd0f0"); rect(32, 48, 4, 2, "#6cd0f0"); px(23, 48, W); px(32, 48, W);
  });
  // 手旗を振る腕
  const hx = 47 + Math.round(sw * 2), hy = 34 - Math.round(Math.abs(sw) * 1);
  const ang = -1.35 + sw * 0.42;
  const ex = hx + Math.cos(ang) * 20, ey = hy + Math.sin(ang) * 20;
  part(() => { line(hx, hy + 3, ex, ey, "#d8b070", 2); });
  part(() => {
    const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
    const f = wave(t, 12) * 1.8;
    const p = (a, b) => [hx + dx * a + nx * b, hy + dy * a + ny * b];
    poly([p(21, 0), p(20 + f * 0.3, 7), p(19 - f * 0.3, 13), p(11 - f * 0.3, 12), p(12 + f * 0.3, 6), p(11, 0)], "#e82c34");
    const a1 = p(19, 2), a2 = p(18, 10), a3 = p(13, 3), a4 = p(13, 10);
    line(a1[0], a1[1], a2[0], a2[1], "#ff7a70", 2);
    line(a3[0], a3[1], a4[0], a4[1], "#a81428");
  }, "#4a0c1c");
  part(() => { poly([[37, 33], [42, 36], [hx - 1, hy - 1], [hx + 2, hy + 4], [42, 43], [36, 39]], vgrad(32, 43, [YE[3], YE[2], YE[1]])); });
  part(() => { oval(hx, hy + 1, 3, 3, sk); px(hx - 1, hy, "#ffe2c4"); });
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
return person_harbor_pilot_16bit;
}
]);
