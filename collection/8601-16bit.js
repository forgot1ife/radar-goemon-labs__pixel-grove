window.pixelBatch("8601-16bit",[
function(){
const sport_weightlifting_belt_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const bob = Math.round(1.4 * wave(t, 24)), cy = 33 + bob, cx = 34, RX = 27;
    const LEA = ["#3d1418", "#5c1e1c", "#7d2b20", "#9c3b26", "#bd5531", "#d97a44"];
    const INN = ["#4a201c", "#6b3426", "#8a4a32", "#a66442"];
    const SIL = ["#3f4766", "#67718f", "#96a2bb", "#c6d1e0", "#eef4fb"];
    const span = (u) => Math.sqrt(Math.max(0, 1 - u * u));
    // 奥側の内張り（幅広の背当て）
    part(() => {
      for (let x = cx - RX; x <= cx + RX; x++) {
        const u = (x - cx) / RX, s = span(u), c = cy - 10 * s, h = 6.5 + 4.5 * s;
        for (let y = Math.round(c - h); y <= Math.round(c + h); y++) {
          const lip = y - (c - h) < 2.5;
          px(x, y, lip ? (u < 0.2 ? "#d97a44" : "#9c3b26") : pick(INN, 0.85 - Math.abs(u + 0.3) * 0.55 - (y - c) / h * 0.12, x, y, 0.8));
        }
        if ((x & 3) < 2 && Math.abs(u) < 0.93) { px(x, c - h + 4, "#e9b877"); px(x, c + h - 3, "#c48a58"); }
      }
    });
    // 手前側の表革
    part(() => {
      for (let x = cx - RX; x <= cx + RX; x++) {
        const u = (x - cx) / RX, s = span(u), c = cy + 9 * s, h = 6.5 - 0.5 * s;
        const top = Math.round(c - h), bot = Math.round(c + h);
        for (let y = top; y <= bot; y++) {
          let l = 0.78 - Math.abs(u + 0.35) * 0.55 - (y - c) / h * 0.22;
          if (y === top) l += 0.3;
          if (y >= bot - 1) l -= 0.25;
          px(x, y, pick(LEA, l, x, y, 0.7));
        }
        if ((x & 3) < 2 && Math.abs(u) < 0.95) { px(x, top + 2, "#f2c98c"); px(x, bot - 2, "#e0a96c"); }
      }
      for (let i = 0; i < 4; i++) {
        const x = 43 + i * 4, u = (x - cx) / RX, y = cy + 9 * span(u);
        rect(x, y - 1, 2, 2, "#251728"); px(x, y + 1, "#d97a44");
      }
    });
    // ベルト先端の遊び革
    part(() => poly([[42, cy + 2], [46, cy + 1], [47, cy + 15], [43, cy + 16]], tube(42, 47, LEA)));
    // 銀の二本爪バックル
    const by = cy + 1;
    part(() => {
      poly([[22, by], [25, by - 2], [39, by - 2], [42, by], [42, by + 17], [39, by + 19], [25, by + 19], [22, by + 17]], grad(22, by - 2, 42, by + 19, SIL.slice().reverse(), 0.6));
    });
    part(() => {
      rect(26, by + 2, 13, 13, (x, y) => pick(LEA, 0.55 - (y - by) / 40, x, y, 0.8));
    });
    part(() => { rect(31, by + 2, 3, 13, tube(31, 34, SIL)); });
    for (const yy of [by + 5, by + 10]) {
      part(() => {
        rect(24, yy, 9, 2, "#c6d1e0");
        rect(24, yy, 9, 1, "#eef4fb");
      });
    }
    line(24, by - 1, 39, by - 1, "#ffffff");
    for (const [x, y] of [[24, by + 1], [39, by + 1], [24, by + 16], [39, by + 16]]) { px(x, y, "#ffffff"); px(x + 1, y + 1, "#3f4766"); }
    const sweep = (t % 24) * 3 - 8;
    for (let j = -2; j < 20; j++) {
      for (let k = 0; k < 3; k++) {
        const x = 22 + sweep + k - j * 0.6 + 6, y = by + j;
        if (x >= 22 && x <= 42 && cur[Math.round(y) * N + Math.round(x)] !== rgb(K) && (y < by + 2 || y > by + 15 || x < 26 || x > 38)) px(x, y, "#ffffff");
      }
    }
    twinkle(t, 4, 41, by - 1, 4, "#fff6b0");
    twinkle(t, 26, 23, by + 17, 3, "#fff6b0");
    twinkle(t, 16, 9, cy - 12, 3, "#ffd36a");
    twinkle(t, 38, 59, cy - 13, 3, "#ffd36a");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_weightlifting_belt_16bit;
},
function(){
const cloth_japanese_snow_straw_boots_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const STR = ["#7a4a1c", "#a4701f", "#c99a32", "#e4bd4a", "#f6da73", "#ffefab"];
    const hopL = Math.round(4 * Math.max(0, wave(t, 24)));
    const hopR = Math.round(4 * Math.max(0, wave(t, 24, Math.PI)));
    function boot(ox, oy, dim) {
      const P = (p) => p.map(q => [q[0] + ox, q[1] + oy]);
      const straw = (x, y) => {
        const lx = x - ox, ly = y - oy;
        const row = Math.floor((ly + 40) / 4), sub = (ly + 40) % 4;
        let l = 0.74 - Math.abs(lx - 9) / 34 - dim;
        const weave = (lx + (row & 1) * 3 + 60) % 6;
        if (sub === 0) l -= 0.28;
        else if (sub === 1 && weave < 3) l += 0.2;
        else if (sub === 3 && weave >= 3) l -= 0.08;
        if (weave === 0) l -= 0.18;
        return pick(STR, l, x, y, 0.5);
      };
      part(() => {
        poly(P([[2, 6], [20, 6], [20, 25], [24, 28], [31, 31], [34, 36], [33, 41], [29, 43], [5, 43], [1, 40], [1, 24]]), straw);
      });
      // 厚く編んだ底
      part(() => poly(P([[2, 40], [33, 40], [31, 44], [27, 46], [5, 46], [2, 44]]), (x, y) => ((x - ox + y - oy) % 4 < 2 ? "#a4701f" : "#c99a32")));
      line(ox + 3, oy + 40, ox + 31, oy + 40, "#7a4a1c");
      // 履き口
      part(() => oval(ox + 11, oy + 6, 10, 3, (x, y) => ((x + y) & 1 ? "#e4bd4a" : "#ffefab")));
      oval(ox + 11, oy + 6, 7, 1.6, "#4a2a14");
      line(ox + 6, oy + 7, ox + 16, oy + 7, "#7a4a1c");
      // 赤い布紐
      part(() => {
        for (let x = 1; x <= 21; x++) {
          const y = oy + 11 + Math.round(2.2 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 11) / 11, 2))));
          px(ox + x, y, x < 8 ? "#ff6a52" : "#d8302f");
          px(ox + x, y + 1, "#d8302f");
          px(ox + x, y + 2, "#9c1830");
        }
      });
      const sw = Math.round(wave(t, 12, ox));
      part(() => {
        poly(P([[15, 14], [9 + sw, 11], [9 + sw, 17]]), "#ef463c");
        poly(P([[16, 14], [22 + sw, 11], [23 + sw, 17]]), "#d8302f");
        line(ox + 15, oy + 15, ox + 12 + sw, oy + 24, "#d8302f", 2);
        line(ox + 17, oy + 15, ox + 19 + sw, oy + 23, "#9c1830", 2);
      });
      part(() => oval(ox + 16, oy + 14, 2, 2, ball(ox + 16, oy + 14, 2, 2, ["#9c1830", "#d8302f", "#ff6a52"])));
      for (let i = 0; i < 7; i++) line(ox + 23 + i, oy + 31 + (i >> 1), ox + 22 + i, oy + 34 + (i >> 1), i % 2 ? "#ffefab" : "#a4701f");
    }
    boot(6, 8 - hopL, 0.1);
    boot(25, 14 - hopR, 0);
    // 着地の雪けむり
    function puff(x, y, h, u) {
      if (h > 0 || u > 7) return;
      for (const s of [-1, 1]) {
        part(() => oval(x + s * (u + 2), y - u * 0.4, 2.4 - u * 0.25, 2 - u * 0.2, "#eef7ff"), "#7f97c4");
      }
    }
    puff(14, 54, hopL, (t + 12) % 24);
    puff(45, 60, hopR, t % 24);
    for (let i = 0; i < 6; i++) {
      const x = [9, 52, 57, 8, 47, 36][i] + Math.round(wave(t, 24, i * 2));
      const y = 6 + ((i * 11 + t) % 48) * (i === 5 ? 0.12 : 0.5);
      part(() => { px(x, y, W); px(x - 1, y, "#e4f0ff"); px(x + 1, y, "#e4f0ff"); px(x, y - 1, "#e4f0ff"); px(x, y + 1, "#e4f0ff"); }, "#7f97c4");
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_japanese_snow_straw_boots_16bit;
},
function(){
const drink_taiwan_winter_melon_tea_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const AMB = ["#2e1208", "#4a1d0a", "#6e2c0c", "#94400f", "#bd5c14", "#e08a22", "#f7b843"];
    const half = (y) => 18 - (y - 14) * 0.1;
    // ストロー
    part(() => line(40, 24, 50, 6, tube(42, 50, ["#1f7a55", "#35a870", "#8fe0ac"]), 4));
    // グラス本体
    part(() => {
      for (let y = 14; y <= 60; y++) {
        const h = half(y) - (y > 58 ? (y - 58) * 1.5 : 0);
        for (let x = Math.round(34 - h); x <= Math.round(34 + h); x++) px(x, y, x < 34 - h + 3 ? "#e8f6ff" : x > 34 + h - 3 ? "#8fb2d2" : "#c4e2f4");
      }
    });
    // 冬瓜茶
    for (let y = 21; y <= 55; y++) {
      const h = half(y) - 2;
      for (let x = Math.round(34 - h); x <= Math.round(34 + h); x++) {
        const u = (x - 34) / h;
        let l = 0.95 - (y - 21) / 42 - Math.abs(u + 0.15) * 0.25;
        if (u > 0.75) l += 0.18;
        px(x, y, pick(AMB, l, x, y, 1));
      }
    }
    oval(34, 21, 15, 2, "#f7b843");
    line(22, 21, 36, 20, "#ffd873");
    // 氷
    function ice(cx, cy, r, a) {
      const q = rot([[cx - r, cy - r], [cx + r, cy - r], [cx + r, cy + r], [cx - r, cy + r]], a, cx, cy);
      part(() => {
        poly(q, grad(cx - r, cy - r, cx + r, cy + r, ["#ffe2a0", "#f7b843", "#e08a22", "#bd5c14", "#e9a23a"], 0.7));
      }, "#8a3c0e");
      path([q[0], q[1]], "#fff4cf"); path([q[0], q[3]], "#fff4cf");
      px(q[0][0] + 1, q[0][1] + 1, W); px(q[0][0] + 2, q[0][1] + 1, W); px(q[0][0] + 1, q[0][1] + 2, W);
    }
    const b = wave(t, 48);
    ice(27, 25 + Math.round(b), 5, -0.25 + 0.06 * b);
    ice(41, 27 - Math.round(b), 4, 0.4);
    ice(33, 34 + Math.round(wave(t, 48, 2)), 4, 0.15 + 0.08 * wave(t, 48, 2));
    // タピオカ
    const pearls = [[24, 52], [29, 54], [34, 52], [40, 54], [44, 51], [27, 49], [37, 49], [32, 46], [43, 46], [23, 47]];
    pearls.forEach((p, i) => {
      const dy = Math.round(0.7 * wave(t, 24, i * 1.7));
      part(() => oval(p[0], p[1] + dy, 2, 2, ball(p[0], p[1] + dy, 2.4, 2.4, ["#d9b58a", "#f1ddc0", "#fff8ea", "#ffffff"])), "#6e2c0c");
    });
    // 厚い底と映り込み
    rect(20, 56, 29, 2, "#a9cde6"); rect(23, 57, 12, 1, "#ffffff"); rect(21, 59, 27, 1, "#7ea4c8");
    line(20, 17, 23, 50, "#ffffff", 2);
    line(46, 30, 45, 44, "#ffd873");
    part(() => path(ring(34, 14, 18, 3, 48), "#e8f6ff"), "#47688f");
    line(19, 15, 27, 17, "#ffffff");
    // 水滴
    for (const [x, y] of [[19, 31], [47, 24], [45, 49], [22, 43], [48, 38]]) {
      px(x, y - 1, "#e8f6ff"); px(x, y, W); px(x + 1, y, "#8fb2d2"); px(x, y + 1, "#47688f"); px(x + 1, y + 1, "#47688f");
    }
    const d = t / 47, dy = 22 + Math.round(34 * d * d), dx = Math.round(50.5 - (dy - 14) * 0.1);
    line(dx, Math.max(20, dy - 9), dx, dy - 2, "#e8f6ff");
    part(() => { px(dx, dy - 1, "#e8f6ff"); rect(dx - 1, dy, 3, 2, "#c4e2f4"); px(dx - 1, dy, W); px(dx, dy + 2, "#8fb2d2"); }, "#47688f");
    twinkle(t, 6, 25, 23, 4);
    twinkle(t, 30, 42, 26, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_taiwan_winter_melon_tea_16bit;
},
function(){
const toy_wooden_balance_boat_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const a = 0.15 * wave(t, 48), PX = 34, PY = 55;
    const R = (p) => rot(p, a, PX, PY);
    const P = (x, y) => R([[x, y]])[0];
    const wood = (ramp, cx, cy, rx, ry) => ball(P(cx, cy)[0], P(cx, cy)[1], rx, ry, ramp, 0.5);
    const oe = (cx, cy, rx, ry, ramp) => part(() => poly(R(ring(cx, cy, rx, ry, 24)), wood(ramp, cx, cy, rx, ry)));
    const bx = (p, c) => part(() => poly(R(p), c));
    const dot = (x, y, c, w = 2, h = 2) => { const q = P(x, y); rect(q[0] - w / 2, q[1] - h / 2, w, h, c); };
    const ELE = ["#4a5a86", "#6d84ad", "#93acd0", "#bfd4ea"];
    const GIR = ["#b9741c", "#e3a227", "#ffc93c", "#ffe68a"];
    const LIO = ["#a9521a", "#d9761f", "#f59d32", "#ffc468"];
    const MANE = ["#4f2414", "#7a3a18", "#a85520", "#cc7a2c"];
    // キリン（奥の右側）
    bx([[42, 34], [45, 34], [45, 45], [42, 45]], "#e3a227");
    bx([[51, 34], [54, 34], [54, 45], [51, 45]], "#b9741c");
    bx([[44, 16], [50, 15], [52, 34], [45, 35]], wood(GIR, 45, 25, 7, 14));
    oe(48, 34, 8, 5, GIR);
    bx([[45, 8], [47, 8], [47, 13], [45, 13]], "#a85520");
    bx([[50, 8], [52, 8], [51, 13], [49, 13]], "#a85520");
    oe(48, 15, 5, 4, GIR);
    oe(53, 17, 3, 2.4, ["#d9a05a", "#eec27c", "#ffdfa6"]);
    bx([[42, 11], [45, 13], [43, 15]], "#e3a227");
    dot(49, 14, K); dot(54, 17, "#7a3a18", 1, 1);
    for (const [x, y] of [[47, 21], [48, 27], [45, 33], [51, 33], [48, 36]]) dot(x, y, "#a85520", 3, 2);
    dot(46, 24, "#a85520"); dot(46, 30, "#a85520");
    // ゾウ（中央）
    bx([[24, 37], [28, 37], [28, 45], [24, 45]], "#6d84ad");
    bx([[37, 37], [41, 37], [41, 45], [37, 45]], "#4a5a86");
    oe(33, 35, 10, 8, ELE);
    oe(23, 33, 7, 7, ELE);
    path(R(bez([18, 35], [13, 38], [15, 29], 10)), "#251728", 5);
    path(R(bez([18, 35], [13, 38], [15, 29], 10)), "#93acd0", 3);
    oe(27, 32, 4, 6, ["#6d84ad", "#93acd0", "#bfd4ea", "#bfd4ea"]);
    oe(27, 33, 2, 3.5, ["#d9849a", "#f2a7b4", "#ffc9cf"]);
    dot(21, 31, K); dot(20, 36, "#fffefd", 3, 1);
    // ライオン（ゾウの背の上）
    bx([[29, 24], [32, 24], [32, 29], [29, 29]], "#d9761f");
    bx([[37, 24], [40, 24], [40, 29], [37, 29]], "#a9521a");
    oe(35, 23, 7, 5, LIO);
    path(R(bez([41, 23], [45, 22], [43, 17], 8)), "#d9761f", 2);
    dot(43, 17, "#7a3a18", 3, 3);
    const mane = [];
    for (let i = 0; i < 20; i++) {
      const an = i * TAU / 20, r = i % 2 ? 6.4 : 8;
      mane.push([30 + Math.cos(an) * r, 18 + Math.sin(an) * r]);
    }
    bx(mane, wood(MANE, 30, 18, 9, 9));
    oe(30, 19, 4.6, 4.6, LIO);
    dot(28, 18, K, 1, 2); dot(32, 18, K, 1, 2); dot(30, 21, "#4f2414", 2, 1); dot(30, 23, "#ffe0b0", 3, 1);
    // 青い三日月の舟
    const hull = [[10, 39], ...bez([11, 39], [21, 50], [34, 47]), ...bez([34, 47], [47, 50], [57, 39]), [58, 39], ...bez([58, 41], [50, 61], [34, 60]), ...bez([34, 60], [18, 61], [10, 41])];
    bx(hull, (x, y) => {
      const q = rot([[x, y]], -a, PX, PY)[0];
      let l = 0.92 - (q[1] - 42) / 24 - Math.abs(q[0] - 26) / 75;
      if (Math.round(q[1] + Math.sin(q[0] / 6)) % 5 === 0) l -= 0.14;
      return pick(["#17285c", "#1f3f8a", "#2a63b8", "#3b8ad8", "#6cc0f0"], l, x, y, 0.6);
    });
    path(R(bez([12, 41], [21, 52], [34, 49])), "#a8e4ff");
    path(R(bez([34, 49], [47, 52], [56, 41])), "#6cc0f0");
    path(R(bez([17, 51], [34, 58], [51, 51])), "#ffd34a");
    path(R(bez([18, 52], [34, 59], [50, 52])), "#c98a1c");
    oe(11, 39, 2.6, 2.6, ["#a9521a", "#f59d32", "#ffd34a", "#fff0a0"]);
    oe(57, 39, 2.6, 2.6, ["#a9521a", "#f59d32", "#ffd34a", "#fff0a0"]);
    twinkle(t, 10, 13, 16, 3, "#fff6b0");
    twinkle(t, 34, 58, 28, 3, "#fff6b0");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_wooden_balance_boat_16bit;
},
function(){
const deco_swedish_wooden_rooster_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const tilt = 0.17 * pulse(t, 6, 13, 24, 31) - 0.08 * pulse(t, 33, 37, 41, 46);
    const WOOD = ["#a8805c", "#cfa97e", "#e8cba0", "#f8e6c2", "#fff6de"];
    const RED = ["#7a1020", "#a81a28", "#d52f2c", "#f25a40", "#ff9270"];
    const BLU = ["#152a66", "#1f47a0", "#2f6fd0", "#5ca6ee"];
    const YEL = ["#b9741c", "#e8a821", "#ffd23c", "#fff08a"];
    function flower(x, y, r, c1, c2) {
      for (let i = 0; i < 5; i++) {
        const an = i * TAU / 5 - Math.PI / 2;
        oval(x + Math.cos(an) * r, y + Math.sin(an) * r, r * 0.6, r * 0.6, c1);
      }
      rect(x - 1, y - 1, 2, 2, c2); px(x - 1, y - 1, "#fff8d0");
    }
    // 彩色した尾羽
    const feathers = [[[46, 8], [56, 14], RED], [[56, 14], [63, 24], BLU], [[58, 25], [63, 36], YEL], [[55, 34], [60, 45], RED]];
    feathers.forEach((f, i) => {
      part(() => {
        const tip = f[1];
        poly([...bez([38, 38 + i * 2], [f[0][0] - 4, f[0][1] - 3], tip, 12), ...bez(tip, [f[0][0] + 1, f[0][1] + 11], [42, 44 + i * 2], 12)], grad(tip[0], tip[1] - 6, 40, 46, f[2].slice().reverse(), 0.6));
      });
      path(bez([42, 41 + i * 2], [f[0][0] - 1, f[0][1] + 4], [f[1][0] - 2, f[1][1] - 1], 12), i === 2 ? "#d52f2c" : "#fff6de");
    });
    // 台座
    part(() => poly([[14, 56], [50, 56], [53, 61], [11, 61]], grad(12, 56, 52, 62, BLU.slice().reverse(), 0.6)));
    line(14, 56, 50, 56, "#8fd0ff");
    for (let x = 17; x <= 47; x += 6) { rect(x, 59, 2, 2, "#ffd23c"); px(x + 3, 59, "#f25a40"); }
    // 脚
    part(() => { rect(26, 50, 4, 6, tube(26, 30, YEL)); rect(37, 50, 4, 6, tube(37, 41, YEL)); });
    // 胴
    part(() => {
      poly([...bez([16, 30], [6, 43], [19, 51], 12), ...bez([19, 51], [34, 58], [47, 48], 12), ...bez([47, 48], [53, 40], [46, 34], 8), ...bez([46, 34], [36, 40], [28, 28], 10)], (x, y) => {
        let l = ball(29, 40, 24, 19, WOOD, 0.5)(x, y);
        if ((y + Math.round(2 * Math.sin(x / 7))) % 6 === 0 && hash(x >> 2) > 0.35) l = x < 26 && y < 40 ? "#e8cba0" : "#cfa97e";
        return l;
      });
    });
    // 胸と翼の花模様
    part(() => poly([...bez([28, 39], [40, 34], [50, 40], 10), ...bez([50, 40], [42, 52], [28, 39], 10)], ball(36, 40, 14, 10, BLU)));
    path(bez([31, 41], [40, 47], [47, 41], 10), "#ffd23c");
    flower(38, 40, 2.6, "#f25a40", "#ffd23c");
    flower(21, 43, 3.2, "#d52f2c", "#ffd23c");
    flower(31, 50, 2.2, "#2f6fd0", "#ffd23c");
    flower(43, 49, 1.6, "#e8a821", "#d52f2c");
    for (const [x, y] of [[15, 39], [17, 48], [26, 47], [37, 52], [24, 36]]) {
      px(x, y, "#2e8a4a"); px(x + 1, y - 1, "#2e8a4a"); px(x + 1, y, "#5cbc5c"); px(x + 2, y - 1, "#5cbc5c");
    }
    // かしげる頭
    const R = (p) => rot(p, -tilt, 25, 31);
    const P = (x, y) => R([[x, y]])[0];
    part(() => {
      for (const [x, y, r] of [[18, 11, 3.4], [23, 8, 4], [29, 10, 3.6], [32, 14, 2.6]]) {
        const q = P(x, y);
        oval(q[0], q[1], r, r, ball(q[0], q[1], r + 1, r + 1, RED));
      }
    });
    part(() => poly(R([[18, 18], [27, 13], [34, 19], [33, 28], [37, 36], [28, 34], [17, 35], [16, 27]]), ball(P(23, 23)[0], P(23, 23)[1], 14, 15, WOOD, 0.5)));
    part(() => poly(R([[17, 19], [6, 24], [17, 26]]), grad(6, 18, 18, 28, YEL.slice().reverse(), 0.4)));
    path(R([[8, 24], [17, 23]]), "#b9741c");
    part(() => poly(R([...bez([16, 26], [10, 33], [15, 36], 8), ...bez([15, 36], [20, 36], [19, 27], 8)]), ball(P(15, 31)[0], P(15, 31)[1], 5, 7, RED)));
    const e = P(22, 20);
    part(() => oval(e[0], e[1], 2.4, 2.8, K), "#e8a821");
    px(e[0] - 1, e[1] - 1, W); px(e[0], e[1] - 1, W);
    const ch = P(23, 26);
    oval(ch[0], ch[1], 2, 1.3, "#ff9270");
    for (const [x, y, c] of [[22, 32, "#d52f2c"], [26, 31, "#2f6fd0"], [30, 32, "#e8a821"]]) {
      const q = P(x, y); rect(q[0] - 1, q[1] - 1, 2, 2, c); px(q[0] + 1, q[1], c);
    }
    twinkle(t, 14, 9, 12, 3, "#fff6b0");
    twinkle(t, 36, 52, 54, 3, "#fff6b0");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_swedish_wooden_rooster_16bit;
},
function(){
const mat_raw_pyromorphite_green_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const ROCK = ["#2c1810", "#4a2a18", "#6b4023", "#8c5a30", "#ae7a42"];
    const rockPts = [[8, 49], [13, 40], [21, 43], [28, 38], [40, 40], [48, 36], [55, 42], [60, 50], [55, 58], [45, 61], [30, 59], [18, 61], [11, 56]];
    part(() => poly(rockPts, grad(10, 34, 52, 64, ROCK.slice().reverse(), 0.9)));
    // 母岩の割れ面
    for (const f of [[[10, 50], [17, 47], [22, 55], [14, 57]], [[40, 50], [52, 45], [58, 50], [48, 56]], [[24, 52], [33, 50], [36, 57], [28, 57]]]) {
      poly(f, "#6b4023");
      path([f[0], f[1]], "#ae7a42"); path([f[2], f[3]], "#2c1810");
    }
    for (let i = 0; i < 70; i++) {
      const x = 9 + Math.floor(hash(i) * 50), y = 43 + Math.floor(hash(i + 99) * 15);
      px(x, y, i % 3 ? "#2c1810" : "#ae7a42");
    }
    const tips = [];
    function crystal(x, y, len, r, a, tone) {
      const G = tone
        ? ["#2f5a10", "#4f8a14", "#76b41a", "#a6d820", "#d4f545", "#f4ff9e"]
        : ["#27490f", "#3f7012", "#609416", "#8cbc1c", "#b9de2c", "#e6fa78"];
      const R = (p) => rot(p, a, x, y);
      part(() => {
        const h = len, w = r;
        // 左・中・右の三面（中央がふくらむ樽形）
        poly(R([[x - w * 0.8, y], [x - w, y - h * 0.5], [x - w * 0.8, y - h], [x - w * 0.3, y - h + 1.5], [x - w * 0.4, y - h * 0.5], [x - w * 0.3, y + 1]]), G[3]);
        poly(R([[x - w * 0.3, y + 1], [x - w * 0.4, y - h * 0.5], [x - w * 0.3, y - h + 1.5], [x + w * 0.4, y - h + 1.5], [x + w * 0.55, y - h * 0.5], [x + w * 0.4, y + 1]]), G[2]);
        poly(R([[x + w * 0.4, y + 1], [x + w * 0.55, y - h * 0.5], [x + w * 0.4, y - h + 1.5], [x + w * 0.8, y - h], [x + w, y - h * 0.5], [x + w * 0.8, y]]), G[1]);
        poly(R([[x - w * 0.8, y - h], [x - w * 0.4, y - h - 2], [x + w * 0.4, y - h - 2], [x + w * 0.8, y - h], [x + w * 0.4, y - h + 1.5], [x - w * 0.3, y - h + 1.5]]), G[4]);
      }, "#14260a");
      path(R([[x - w4(r), y - len + 2], [x - w4(r), y - 2]]), G[5]);
      const top = R([[x - r * 0.2, y - len - 1]])[0];
      px(top[0], top[1], G[5]);
      tips.push(top);
    }
    function w4(r) { return r * 0.55; }
    const list = [
      [20, 36, 17, 4.5, -0.45, 0], [32, 34, 23, 5.5, -0.08, 1], [44, 34, 19, 5, 0.3, 0], [53, 39, 14, 4, 0.7, 1],
      [13, 43, 12, 4, -0.85, 1], [26, 41, 16, 5, -0.25, 0], [39, 40, 15, 5, 0.1, 0], [49, 43, 14, 4.5, 0.45, 1],
      [19, 46, 11, 4.5, -0.3, 1], [32, 46, 13, 5, 0.02, 1], [44, 48, 10, 4, 0.25, 0], [56, 48, 8, 3.2, 0.8, 0],
      [26, 52, 7, 3.5, -0.4, 0], [39, 53, 8, 3.5, 0.2, 1], [13, 51, 6, 3, -0.7, 0]
    ];
    for (const c of list) crystal(34 + (c[0] - 34) * 0.84, c[1] + 2, c[2] * 0.93, c[3], c[4] * 0.9, c[5]);
    for (let i = 0; i < 22; i++) {
      const x = 14 + Math.floor(hash(i + 7) * 40), y = 44 + Math.floor(hash(i + 51) * 12);
      part(() => { rect(x, y, 2, 2, "#8cbc1c"); px(x, y, "#e6fa78"); }, "#27490f");
    }
    [1, 6, 2, 9, 0, 7, 3, 4].forEach((k, i) => twinkle(t, i * 6, tips[k][0], tips[k][1] + 2, 3, "#f8ffb0", "#3f7012"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_raw_pyromorphite_green_16bit;
},
function(){
const inst_indian_veena_twin_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const WOOD = ["#3a1210", "#5c1f14", "#83301a", "#a84620", "#cc6a2c", "#eb9a48"];
    const GOLD = ["#8a5410", "#c4861a", "#f2b92c", "#ffe27a"];
    // 金の音輪
    function halo(cx, cy, r0, ph) {
      for (let k = 0; k < 2; k++) {
        const u = ((t + ph + k * 12) % 24) / 24, r = r0 + u * 3.5;
        for (let i = 0; i < 48; i++) {
          if (u > 0.55 && i % 2) continue;
          if (u > 0.8 && i % 4) continue;
          const an = i * TAU / 48, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r;
          px(x, y, u < 0.35 ? "#f2a81c" : "#e8b93a");
          if (u < 0.35) px(x + (Math.cos(an) > 0 ? -1 : 1), y, "#ffe27a");
        }
      }
    }
    halo(21, 44, 13.5, 0);
    halo(47, 37, 10.5, 8);
    // 小ひょうたん（棹の下）
    part(() => { rect(45, 26, 5, 8, tube(45, 50, WOOD)); });
    part(() => oval(47, 38, 9, 9, ball(47, 38, 10, 10, WOOD)));
    path(ring(47, 38, 6, 6, 24), "#eb9a48");
    for (let i = 0; i < 8; i++) px(47 + Math.cos(i * TAU / 8) * 3.6, 38 + Math.sin(i * TAU / 8) * 3.6, "#ffe27a");
    oval(47, 38, 1.4, 1.4, "#f2b92c");
    // 大胴
    part(() => oval(21, 44, 12, 12, ball(21, 44, 13, 13, WOOD)));
    path(ring(21, 44, 9, 9, 36), "#f2b92c");
    for (let i = 0; i < 12; i++) px(21 + Math.cos(i * TAU / 12) * 10.6, 44 + Math.sin(i * TAU / 12) * 10.6, "#ffe9b0");
    for (const [x, y] of [[16, 48], [21, 51], [26, 48]]) { rect(x - 1, y - 1, 3, 3, "#3a1210"); px(x, y, "#eb9a48"); }
    // 長い棹
    part(() => poly([[18, 35], [51, 17], [55, 25], [24, 43]], grad(32, 24, 37, 34, WOOD.slice(1).reverse(), 0.5)));
    path([[18, 36], [51, 18]], "#ffd873");
    path([[24, 43], [54, 26]], "#c4861a");
    for (let i = 1; i <= 8; i++) {
      const x = 23 + i * 3.3, y = 36.4 - i * 1.83;
      line(x, y - 1, x + 3, y + 4, "#d99a24");
    }
    // 龍頭
    part(() => {
      poly([[49, 17], [53, 10], [58, 9], [63, 13], [63, 16], [58, 17], [61, 19], [57, 22], [55, 26], [51, 24]], grad(50, 10, 60, 24, GOLD.slice().reverse(), 0.5));
      line(53, 11, 50, 5, "#f2b92c", 2);
      line(57, 10, 57, 5, "#ffe27a", 2);
    });
    line(57, 15, 62, 14, "#8a5410");
    rect(59, 17, 3, 1, "#d8302f");
    rect(55, 12, 2, 2, K); px(55, 12, W);
    for (const [x, y] of [[53, 17], [54, 20], [52, 21]]) { px(x, y, "#8a5410"); px(x + 1, y + 1, "#ffe27a"); }
    for (const [x, y] of [[44, 17], [48, 15]]) part(() => line(x, y, x - 2, y - 4, "#f2b92c", 3));
    // 駒と弦
    part(() => poly([[14, 40], [22, 36], [25, 40], [17, 45]], grad(14, 36, 25, 45, GOLD.slice().reverse(), 0.4)));
    const amp = 1.3 * pulse(t % 24, -1, 1, 8, 22);
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i <= 44; i++) {
        const u = i / 44;
        const x = 18 + s * 3 + u * 32, y = 39 + s * 2.6 - u * 19;
        const v = Math.round(amp * Math.sin(Math.PI * u) * Math.sin(t * Math.PI / 2 + s * 2));
        px(x, y + v, s ? "#ffe9b0" : "#fffefd");
      }
    }
    twinkle(t, 3, 19, 38, 4, "#fff6b0");
    twinkle(t, 19, 58, 7, 3, "#fff6b0");
    twinkle(t, 31, 46, 33, 3, "#fff6b0");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_indian_veena_twin_16bit;
},
function(){
const tool_wood_drawknife_curved_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const s = wave(t, 48);
    const dy = Math.round(4 * s);
    const STEEL = ["#47546e", "#6d7e9a", "#98acc4", "#c3d5e6", "#eaf5ff"];
    const HAND = ["#4a2410", "#76401a", "#a4632a", "#cc8a3e", "#eeb866"];
    const off = (p) => p.map(q => [q[0], q[1] + dy]);
    // 中子（曲がった鋼の首）
    function tang(x0, x1) {
      part(() => path(off(bez([x0, 17], [x1 + (x0 - x1) * 0.1, 19], [x1, 30], 16)), "#6d7e9a", 5));
      path(off(bez([x0 - 1, 16], [x1 - 1, 19], [x1 - 1, 30], 16)), "#c3d5e6");
    }
    tang(12, 13);
    tang(56, 55);
    // 湾曲した刃
    const topE = bez([9, 14], [34, 30], [59, 14], 24), botE = bez([60, 21], [34, 45], [8, 21], 24);
    const blade = off([...topE, ...botE]);
    part(() => poly(blade, (x, y) => {
      const u = (x - 34) / 26, edgeY = 33 - 11.5 * u * u + dy;
      const d = edgeY - y;
      if (d < 1.5) return "#ffffff";
      if (d < 4) return pick(STEEL, 0.82 - u * 0.2, x, y, 0.8);
      if (d < 5) return "#eaf5ff";
      return pick(STEEL, 0.48 - u * 0.25 + (hash(x) - 0.5) * 0.12, x, y, 0.8);
    }));
    path(off(bez([11, 16], [34, 31], [57, 16], 24)), "#47546e");
    // 走る刃の光
    const gx = 12 + ((t * 2) % 48);
    for (let k = -2; k <= 2; k++) {
      const x = gx + k, u = (x - 34) / 26;
      if (x > 10 && x < 58) for (let j = 2; j < 8; j++) px(x - (j >> 1), 33 - 11.5 * u * u + dy - j, Math.abs(k) < 2 ? "#ffffff" : "#eaf5ff");
    }
    // 両端の丸い木の柄
    function handle(cx, a) {
      const cy = 42 + dy;
      const R = (p) => rot(p, a, cx, cy);
      part(() => poly(R([[cx - 3, cy - 13], [cx + 3, cy - 13], [cx + 3, cy - 8], [cx - 3, cy - 8]]), tube(cx - 4, cx + 4, ["#7a5a14", "#b98a20", "#ecc040", "#fff0a0"])));
      part(() => poly(R([[cx - 3, cy - 8], [cx + 3, cy - 8], [cx + 6, cy - 2], [cx + 6, cy + 5], [cx + 4, cy + 9], [cx + 6, cy + 12], [cx + 4, cy + 15], [cx - 4, cy + 15], [cx - 6, cy + 12], [cx - 4, cy + 9], [cx - 6, cy + 5], [cx - 6, cy - 2]]), (x, y) => {
        const q = rot([[x, y]], -a, cx, cy)[0];
        let l = Math.max(0, Math.cos(((q[0] - cx) / 6.5 + 0.35) * 1.2));
        if (Math.round(q[0] + Math.sin(q[1] / 3)) % 4 === 0) l -= 0.16;
        return pick(HAND, l, x, y, 0.6);
      }));
      path(R([[cx - 4, cy + 9], [cx + 4, cy + 9]]), "#4a2410");
      path(R([[cx - 3, cy - 1], [cx - 3, cy + 5]]), "#ffe2a8");
    }
    handle(13, 0.08);
    handle(55, -0.08);
    // 削れた木の巻き屑
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24) % 48) / 48;
      const x = 27 + i * 14 + Math.round(3 * Math.sin(u * TAU)), y = 38 + u * 17;
      if (u < 0.94) part(() => {
        const spin = u * TAU * (i ? -1 : 1);
        path(ring(x, y, 4.5, 4, 20, spin, spin + 4.9), "#f4cd8c", 2);
        path(ring(x, y, 1.8, 1.6, 12, spin + 4.2, spin + 8), "#d99e58");
      }, "#76401a");
    }
    twinkle(t, 8, 12, 17 + dy, 4);
    twinkle(t, 30, 52, 22 + dy, 4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_wood_drawknife_curved_16bit;
},
function(){
const daily_wood_spaghetti_spoon_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const a = 0.09 * wave(t, 48);
    const R = (p) => rot(p.map(q => [34 + (q[0] - 34) * 0.91, 34 + (q[1] - 34) * 0.91]), a, 36, 36);
    const P = (x, y) => R([[x, y]])[0];
    const OL = ["#4e2c10", "#7a4a1a", "#a86c28", "#cf9138", "#e9b856", "#ffdc8a"];
    const grain = (base) => (x, y) => {
      const q = rot([[x, y]], -a, 36, 36)[0];
      const v = q[0] - q[1], w = q[0] + q[1];
      let l = base - (w - 52) / 90 - Math.abs(v - 1) / 80;
      const g = Math.sin(v * 0.75 + Math.sin(w * 0.16) * 2.2);
      if (g > 0.78) l -= 0.3;
      else if (g < -0.9) l += 0.14;
      return pick(OL, l, x, y, 0.55);
    };
    // 柄
    part(() => {
      poly(R([[24, 29], [29, 24], [44, 38], [59, 52], [61, 57], [58, 61], [53, 60], [39, 45]]), grain(0.66));
    });
    path(R([[29, 27], [55, 52]]), "#ffdc8a");
    path(R([[27, 32], [51, 56]]), "#7a4a1a");
    const hp = P(55, 55);
    oval(hp[0], hp[1], 2, 2, K);
    path(ring(hp[0], hp[1], 3, 3, 12, 0.2, 2.6), "#ffdc8a");
    // 丸い歯
    const cx = 21, cy = 21;
    part(() => {
      for (let i = 0; i < 9; i++) {
        const an = 2.0 + i * 0.57;
        const p0 = P(cx + Math.cos(an) * 10, cy + Math.sin(an) * 10), p1 = P(cx + Math.cos(an) * 15, cy + Math.sin(an) * 15);
        line(p0[0], p0[1], p1[0], p1[1], grain(0.72), 4);
      }
    });
    // 頭
    const h = P(cx, cy);
    part(() => oval(h[0], h[1], 11, 11, grain(0.8)));
    path(ring(h[0], h[1], 8.5, 8.5, 32, 0.1, 2.6), "#7a4a1a");
    path(ring(h[0], h[1], 9, 9, 32, 3.4, 4.9), "#ffdc8a");
    // 水切り穴
    cur = main;
    for (let y = -6; y <= 6; y++) {
      for (let x = -6; x <= 6; x++) {
        const d = x * x + y * y, qx = Math.round(h[0]) + x, qy = Math.round(h[1]) + y;
        if (d <= 19) main[qy * N + qx] = 0;
        else if (d <= 28) px(qx, qy, K);
        else if (d <= 40) px(qx, qy, x + y > 0 ? "#ffdc8a" : "#4e2c10");
      }
    }
    twinkle(t, 6, P(14, 15)[0], P(14, 15)[1], 4, "#fff6d0");
    twinkle(t, 18, P(33, 33)[0], P(33, 33)[1], 3, "#fff6d0");
    twinkle(t, 30, P(46, 44)[0], P(46, 44)[1], 3, "#fff6d0");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_wood_spaghetti_spoon_16bit;
},
function(){
const fx_goldfish_water_ripple_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const WAT = ["#2a7cbc", "#41a4d8", "#64c6ea", "#93e2f4", "#c8f5fc"];
    part(() => oval(34, 34, 28, 27, (x, y) => {
      const d = Math.hypot(x - 34, (y - 34) * 1.04) / 28;
      return pick(WAT, 0.92 - d * 0.7 - (x + y - 68) / 260, x, y, 1);
    }), "#1c4f8c");
    // 広がる波紋
    for (let k = 0; k < 3; k++) {
      const r = 5 + ((t + k * 16) % 48) / 48 * 22;
      path(ring(34, 34, r, r * 0.96, 64), r > 20 ? "#93e2f4" : "#d8fbff");
      if (r < 23) path(ring(34, 35, r + 1, r * 0.96 + 1, 48, 0.3, 2.8), "#2a7cbc");
    }
    path(ring(34, 34, 25, 24, 32, 3.5, 4.5), "#ffffff");
    function fish(an, red) {
      const x = 34 + Math.cos(an) * 15.5, y = 34 + Math.sin(an) * 14.5;
      const dir = Math.atan2(Math.cos(an) * 15.5, -Math.sin(an) * 16.5);
      const wag = wave(t, 12, red ? 0 : 2.4);
      const c = Math.cos(dir), s = Math.sin(dir);
      const L = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      const main0 = red ? ["#a8142c", "#e0302c", "#ff6a48", "#ffb090"] : ["#9fb6d0", "#d8e6f4", "#fffefd", "#ffffff"];
      // ひれと尾
      part(() => {
        poly([L(-5, 0), L(-9, -5 + wag * 2), L(-13, -5 + wag * 2.4), L(-10, wag * 1.4), L(-12, 6 + wag * 2.4), L(-8, 4 + wag * 2)], red ? "#ff8a68" : "#ffd8d0");
        poly([L(1, -3), L(-3, -8), L(-4, -3)], red ? "#ff8a68" : "#ffd8d0");
        poly([L(1, 3), L(-3, 8), L(-4, 3)], red ? "#ff8a68" : "#ffd8d0");
      }, "#1c4f8c");
      path([L(-6, 0), L(-11, -3 + wag * 2)], "#ffffff");
      path([L(-6, 1), L(-10, 4 + wag * 2)], "#ffffff");
      part(() => poly([L(9, -1), L(8, -3.5), L(4, -5), L(-2, -4), L(-7, -1 + wag), L(-7, 1 + wag), L(-2, 4), L(4, 5), L(8, 3.5), L(9, 1)], (px0, py0) => {
        const u = (px0 - x) * c + (py0 - y) * s, v = -(px0 - x) * s + (py0 - y) * c;
        let l = 0.75 - v / 14 + u / 40;
        if (!red && ((u - 2) ** 2 / 14 + v * v / 8 < 1 || (u + 4) ** 2 + (v - 1) ** 2 < 5)) return v < 0 ? "#ff6a48" : "#e0302c";
        if (red && (u + 1) ** 2 / 10 + (v + 0.5) ** 2 / 5 < 1) return "#fffefd";
        return pick(main0, l, px0, py0, 0.6);
      }), "#1c2a5c");
      for (const v of [-3, 3]) {
        const e = L(5.5, v);
        rect(Math.round(e[0] - 0.5), Math.round(e[1] - 0.5), 2, 2, K); px(e[0] - 0.5, e[1] - 0.5, W);
      }
    }
    const an = t / 48 * TAU;
    fish(an, true);
    fish(an + Math.PI, false);
    // 水泡
    const bubbles = [[34, 33], [24, 45], [46, 22], [39, 42], [27, 24], [50, 44]];
    bubbles.forEach((b, i) => {
      const u = (t + i * 13) % 24;
      const y = b[1] - u * 0.35;
      if (u < 14) {
        const r = 1 + (u > 6 ? 1 : 0);
        path(ring(b[0], y, r, r, 12), "#eafdff");
        px(b[0] - 1, y - 1, W);
      } else if (u < 18) {
        for (let k = 0; k < 6; k++) px(b[0] + Math.cos(k * TAU / 6) * (u - 11) * 0.8, y + Math.sin(k * TAU / 6) * (u - 11) * 0.8, W);
      }
    });
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_goldfish_water_ripple_16bit;
}
]);
