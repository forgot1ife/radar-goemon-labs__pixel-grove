window.pixelBatch("7691-16bit",[
function(){
const bg_dry_dock_shipyard_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const inside = c => (x, y) => x >= 5 && x <= 62 ? (typeof c === "function" ? c(x, y) : c) : null;
  function art(t) {
    part(() => {
      for (let y = 6; y <= 61; y++) {
        const cut = y === 6 || y === 61 ? 3 : y === 7 || y === 60 ? 1 : 0;
        for (let x = 5 + cut; x <= 62 - cut; x++) {
          px(x, y, y < 14 ? "#5cacec" : y < 21 ? "#7cc4f4" : y < 27 ? "#a4dcfc" : y < 31 ? "#d4f0fc" : y < 37 ? "#2c84c4" : "#8c8478");
        }
      }
    });
    for (const [bx, by, w] of [[14, 15, 7], [44, 23, 9]]) {
      const x = bx + Math.round(wave(t, 48) * 2);
      oval(x, by, w, 2, inside("#ffffff")); oval(x - 2, by - 2, w * 0.5, 2, inside("#ffffff")); line(x - w + 2, by + 2, x + w - 2, by + 2, inside("#d4f0fc"));
    }
    for (let k = 0; k < 8; k++) {
      const x = 6 + (k * 17 + Math.floor(t / 4)) % 53;
      line(x, 32 + k % 3, x + 3, 32 + k % 3, inside("#8cd4f4"));
    }
    rect(5, 37, 58, 2, "#d4ccbc");
    for (let y = 39; y <= 59; y++) {
      const step = Math.floor((y - 39) / 7);
      for (let x = 6; x <= 61; x++) {
        const edge = (y - 39) % 7;
        const joint = (x + step * 5) % 10 === 0;
        px(x, y, edge === 0 ? "#d4ccbc" : edge === 6 || joint ? "#54485c" : ["#a89c8c", "#8c8078", "#74686c"][step]);
      }
    }
    part(() => { rect(22, 54, 5, 5, "#8c5c34"); rect(33, 54, 5, 5, "#8c5c34"); rect(44, 54, 5, 5, "#8c5c34"); });
    part(() => {
      for (const x of [22, 29, 36, 43, 49]) {
        const top = x === 22 || x === 49 ? 29 : 33;
        line(x, top, x - (x < 34 ? -1 : x > 36 ? 1 : 0), 52, "#d49c60", 2);
        line(x, top, x - 1, 44, "#f4c888");
      }
    }, "#3c1c14");
    part(() => {
      poly([[12, 38], [20, 46], [50, 46], [57, 35], [59, 38], [52, 51], [45, 55], [25, 55], [16, 50]], (x, y) => y < 45 ? "#c48448" : y % 3 === 0 ? "#6c3c20" : y < 50 ? "#a86830" : "#884c24");
    }, "#3c1c14");
    path([[13, 39], [21, 47], [49, 47], [57, 37]], "#f4c888");
    for (let x = 21; x < 52; x += 6) { px(x, 49, "#f4c888"); px(x + 2, 52, "#3c1c14"); }
    part(() => { line(34, 14, 34, 46, "#a86830", 2); line(25, 19, 44, 19, "#a86830"); line(12, 38, 6, 32, "#a86830", 2); }, "#3c1c14");
    line(34, 15, 16, 36, "#54382c"); line(35, 15, 55, 35, "#54382c");
    for (const x of [9, 17, 26]) line(x, 40, x, 57, "#ecc488");
    for (const y of [44, 51]) { line(7, y, 27, y, "#ecc488"); line(7, y + 1, 27, y + 1, "#6c4828"); }
    line(9, 51, 17, 44, "#c49860"); line(17, 57, 26, 51, "#c49860");
    part(() => { line(54, 13, 54, 37, "#e8b42c", 2); line(54, 14, 42, 11, "#e8b42c", 2); line(54, 22, 60, 37, "#b87c14"); }, "#5c3408");
    for (let y = 17; y < 36; y += 4) line(54, y, 55, y + 2, "#8c5c08");
    const hang = 24 + Math.round(wave(t, 48) * 2);
    line(43, 12, 43, hang, "#3c2c40");
    part(() => rect(40, hang, 7, 4, "#d49c60"), "#3c1c14");
    part(() => {
      for (let i = 0; i < 10; i++) {
        const d = Math.round(Math.sin(i * 0.8 - t * Math.PI / 6) * (i / 5));
        for (let j = 0; j < 6 - Math.floor(i / 4); j++) px(35 + i, 8 + j + d, j < 2 ? "#ff7460" : "#d42c34");
      }
    }, "#5c0c1c");
    const gull = (x, y, ph) => {
      const flap = Math.round(Math.sin(t * Math.PI / 6 + ph) * 2);
      part(() => {
        path([[x - 4, y - flap], [x - 2, y - 1], [x, y + 1], [x + 2, y - 1], [x + 4, y - flap]], inside("#ffffff"));
        px(x, y + 2, inside("#ffd42c"));
      }, "#2c3c64");
    };
    const gx = (t * 1.5 + 14) % 72 - 4;
    gull(Math.round(gx), 17 + Math.round(wave(t, 24)), 0);
    gull(Math.round((gx + 40) % 72 - 4), 11, 2);
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_dry_dock_shipyard_16bit;
},
function(){
const ui_web_batch_select_cards_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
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
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const GREEN = ["#0c6c3c", "#18a454", "#3cd070", "#b4f8c8"];
  function card(x, y, k, on, pop) {
    off(0, -Math.round(on ? 2 : 0), () => {
      const box = (bx, by, w, h, c) => {
        for (let j = 0; j < h; j++) {
          const cut = j === 0 || j === h - 1 ? 2 : j === 1 || j === h - 2 ? 1 : 0;
          for (let i = cut; i < w - cut; i++) px(bx + i, by + j, typeof c === "function" ? c(bx + i, by + j) : c);
        }
      };
      part(() => box(x + 1, y + 3, 23, 39, "#8c94b8"), "#343458");
      part(() => box(x, y, 23, 39, (i, j) => on && (i < x + 2 || i > x + 20 || j < y + 2 || j > y + 36) ? GREEN[2] : j > y + 34 || i > x + 19 ? "#e4e8f6" : "#ffffff"), on ? GREEN[0] : "#343458");
      const sky = [["#8cc8f8", "#4c90dc"], ["#ffc48c", "#ec7c5c"], ["#c8acf4", "#8864cc"]][k];
      rect(x + 3, y + 12, 17, 12, (i, j) => j < y + 18 ? sky[0] : "#c4e4fc");
      poly([[x + 3, y + 23], [x + 8, y + 16], [x + 14, y + 23]], sky[1]);
      poly([[x + 10, y + 23], [x + 15, y + 18], [x + 19, y + 23]], sky[1]);
      oval(x + 15, y + 15, 2, 2, "#ffe45c");
      rect(x + 3, y + 27, 16, 2, "#8c94b8");
      rect(x + 3, y + 31, 12, 2, "#c4cae0");
      rect(x + 3, y + 34, 9, 1, "#c4cae0");
      rect(x + 3, y + 4, 6, 3, "#c4cae0");
      const cx = x + 17, cy = y + 6;
      const r = 4.6 + pop * 1.4;
      part(() => oval(cx, cy, r, r, on ? ball(cx, cy, r, r, [GREEN[1], GREEN[1], GREEN[2]]) : "#eef0fa"), on ? GREEN[0] : "#5c6490");
      if (on) path([[cx - 3, cy], [cx - 1, cy + 2], [cx + 3, cy - 2]], "#ffffff", 2);
      else arc(cx, cy, 3, 3, 2.6, 4.8, "#c4cae0");
    });
  }
  function art(t) {
    const p = (t + 18) % 48;
    const at = [6, 16, 26];
    const state = k => p >= at[k] && p < 43;
    const pop = k => pulse(p, at[k] - 1, at[k] + 1, at[k] + 2, at[k] + 6);
    const xs = [5, 22, 39], ys = [17, 14, 11];
    for (let k = 2; k >= 0; k--) card(xs[k], ys[k], k, state(k), pop(k));
    for (let k = 0; k < 3; k++) {
      const s = pulse(p, at[k], at[k] + 3, at[k] + 5, at[k] + 9);
      const cx = xs[k] + 17, cy = ys[k] + 4;
      if (s > 0) {
        star(cx + 4, cy - 6, 3 * s, "#fff08c", GREEN[0]);
        star(cx - 8, cy - 5, 2 * s, "#ffffff", GREEN[0]);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_web_batch_select_cards_16bit;
},
function(){
const person_tea_blender_sommelier_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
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
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SKIN = ["#d8846c", "#f4ac8c", "#ffd0b4", "#ffe8d8"];
  const HAIR = ["#2c1418", "#4c2420", "#74402c", "#a86844"];
  const COAT = ["#98a0c0", "#c4cce4", "#e8ecf8", "#ffffff"];
  function art(t) {
    const near = pulse(t, 6, 16, 32, 42);
    const happy = near > 0.7;
    const bob = Math.round(wave(t, 24) * 0.7);
    part(() => oval(30, 10 + bob, 7, 5, ball(30, 10 + bob, 7, 5, HAIR)));
    part(() => oval(28, 26 + bob, 19, 18, ball(28, 24 + bob, 20, 19, HAIR, 0.5)));
    part(() => poly([[13, 43], [22, 40], [36, 40], [44, 44], [47, 61], [10, 61]], tube(8, 50, COAT)));
    poly([[24, 41], [34, 41], [29, 51]], "#3c9c6c");
    poly([[21, 40], [28, 47], [25, 53], [20, 44]], COAT[3]);
    poly([[37, 40], [30, 47], [33, 53], [38, 44]], COAT[2]);
    path([[21, 41], [25, 53], [29, 49]], COAT[0]);
    path([[37, 41], [33, 53], [29, 49]], COAT[0]);
    line(29, 52, 29, 61, COAT[0]);
    oval(31, 56, 1, 1, "#5c6488");
    rect(14, 52, 7, 1, COAT[0]); rect(16, 50, 1, 3, "#c42c2c");
    off(0, bob, () => {
      part(() => oval(29, 29, 15, 14, ball(26, 25, 21, 20, [SKIN[1], SKIN[2], SKIN[2], SKIN[3]])));
      part(() => {
        poly([[12, 30], [12, 19], [18, 12], [30, 10], [41, 14], [46, 23], [45, 29], [42, 23], [37, 20], [35, 24], [32, 19], [24, 23], [25, 19], [18, 25], [15, 33]], ball(26, 18, 22, 16, HAIR, 0.5));
      });
      arc(29, 27, 13, 13, 3.6, 4.6, HAIR[3], 2);
      part(() => line(38, 13, 45, 9, "#3c9c6c", 2));
      oval(14, 33, 2, 3, SKIN[1]);
      if (happy) {
        arc(23, 31, 3, 2.5, 3.3, 6.1, "#3c1c1c"); arc(36, 31, 3, 2.5, 3.3, 6.1, "#3c1c1c");
      } else {
        for (const x of [23, 36]) {
          rect(x - 1, 28, 3, 5, "#3c1c1c"); rect(x - 2, 27, 4, 1, "#3c1c1c"); px(x - 1, 29, "#ffffff"); px(x, 32, "#8c5c48");
        }
      }
      oval(19, 35, 2.5, 1.5, "#ff94a0"); oval(39, 35, 2.5, 1.5, "#ff94a0");
      px(30, 33, SKIN[0]);
      if (happy) { arc(30, 36, 3, 2.5, 0.3, 2.8, "#8c2c3c"); px(30, 37, "#ff7488"); }
      else path([[28, 37], [30, 38], [32, 37]], "#8c2c3c");
    });
    part(() => oval(15, 52, 4, 4, ball(15, 52, 4, 4, SKIN)));
    part(() => rect(5, 49, 11, 12, tube(4, 17, ["#1c5c44", "#2c8460", "#48ac7c", "#90dcac"])));
    part(() => rect(5, 46, 11, 3, tube(4, 17, ["#8c5408", "#d49c14", "#ffd034", "#fff4a8"])));
    oval(10, 55, 3, 3, "#f4ecd0"); line(9, 56, 11, 54, "#48ac7c"); px(11, 55, "#1c5c44");
    part(() => oval(15, 56, 3, 2.5, ball(15, 56, 3, 3, SKIN)));
    const hx = Math.round(52 - 6 * near), hy = Math.round(48 - 6 * near) + bob;
    part(() => line(43, 52, hx - 1, hy + 2, COAT[2], 6));
    line(43, 55, hx - 1, hy + 5, COAT[0]);
    const sx = hx - 7, sy = hy - 6;
    part(() => line(sx + 2, sy + 1, hx + 2, hy + 2, "#d4dcec", 2), "#343458");
    part(() => oval(sx, sy, 5, 2.5, ball(sx, sy - 1, 6, 4, ["#6c748c", "#a8b0c8", "#dce4f4", "#ffffff"])), "#343458");
    part(() => {
      oval(sx - 2, sy - 2, 2, 1.4, "#5cac3c"); oval(sx + 1, sy - 3, 2, 1.4, "#3c8c34"); oval(sx + 2, sy - 1, 2, 1, "#8cd454");
    }, "#14482c");
    px(sx - 3, sy - 3, "#c4f48c");
    part(() => oval(hx, hy + 1, 3.6, 3.4, ball(hx, hy, 4, 4, SKIN)));
    line(hx - 2, hy + 1, hx + 1, hy + 1, SKIN[1]);
    const aroma = (dx, ph, len) => {
      const p = (t + ph) % 24;
      part(() => {
        for (let i = 0; i < len; i++) {
          const y = sy - 5 - i - Math.floor(p / 3);
          if ((i + 24 - p) % 12 < 2) continue;
          const x = sx + dx + Math.sin(i * 0.55 - t * Math.PI / 6 + ph) * 2;
          px(x, y, "#d8ffc0"); px(x + 1, y, "#a4e890");
        }
      }, "#347c4c");
    };
    aroma(5, 0, 12);
    aroma(10, 10, 9);
    if (near > 0.3) aroma(1, 16, 7);
    star(54, 14, 3 * pulse(t, 18, 22, 27, 32), "#fff294");
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return person_tea_blender_sommelier_16bit;
},
function(){
const ui_game_world_map_scroll_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function land(u, v, cu, cv, ru, rv, k) {
    const a = Math.atan2((v - cv) / rv, (u - cu) / ru);
    return Math.hypot((u - cu) / ru, (v - cv) / rv) - Math.sin(a * 3 + k) * 0.16 - Math.sin(a * 5 + k * 2) * 0.1;
  }
  function art(t) {
    const fold = 0.5 - 0.5 * Math.cos(t * Math.PI / 24);
    const w = Math.round(18 - fold * 3);
    const sk = Math.round(4 + fold * 2);
    const panels = [[23 - w, 23, 10 + sk, 10, 0], [23, 45, 10, 10 + sk, 1], [45, 45 + w, 10 + sk, 10, 2]];
    const colorAt = (u, v, shade) => {
      const P = [["#fff4d0", "#f4e0ac", "#d8bc80"], ["#e4cc94", "#d4b87c", "#b09058"]];
      const tone = shade === 1 ? 1 : 0;
      if (u < 0.17 || u > 2.83 || v < 0.07 || v > 0.93) return P[tone][v < 0.04 || (u * 40 + v * 57) % 7 < 1 ? 2 : (u * 13 + v * 31) % 5 < 1 ? 1 : 0];
      if (u < 0.22 || u > 2.78 || v < 0.1 || v > 0.9) return "#8c6434";
      const isles = [land(u, v, 0.75, 0.33, 0.42, 0.18, 1), land(u, v, 1.55, 0.68, 0.45, 0.17, 3), land(u, v, 2.3, 0.3, 0.36, 0.16, 5), land(u, v, 0.55, 0.75, 0.22, 0.09, 2)];
      const d = Math.min(...isles);
      if (d < 0.55) return ["#4cac4c", "#348c44"][tone];
      if (d < 0.9) return ["#8cd45c", "#6cb44c"][tone];
      if (d < 1.12) return ["#fce8a4", "#dcc880"][tone];
      if (d < 1.4) return ["#8cdcf0", "#64b8d8"][tone];
      if (((v * 22 + Math.sin(u * 9)) | 0) % 5 === 0 && ((u * 9) | 0) % 3 === 0) return ["#8cccf0", "#64a8d0"][tone];
      return ["#48a4e0", "#3484c0"][tone];
    };
    const edges = [];
    for (const [x0, x1, y0, y1, k] of panels) {
      for (let x = x0; x <= x1; x++) {
        const q = (x - x0) / (x1 - x0);
        edges[x] = [Math.round(y0 + (y1 - y0) * q), k + q, k];
      }
    }
    part(() => {
      for (let x = 23 - w; x <= 45 + w; x++) {
        const [top] = edges[x];
        for (let y = top + 3; y <= top + 48; y++) px(x, y, "#8c6434");
      }
    }, "#3c1c14");
    part(() => {
      for (let x = 23 - w; x <= 45 + w; x++) {
        const [top, u, k] = edges[x];
        for (let y = top; y <= top + 45; y++) px(x, y, colorAt(u, (y - top) / 45, k));
      }
    }, "#3c1c14");
    for (const x of [23, 45]) { const top = edges[x][0]; line(x, top, x, top + 45, "#8c6434"); line(x + 1, top + 4, x + 1, top + 41, "#fff4d0"); }
    const spot = (u, v) => {
      const x = Math.round(u < 1 ? 23 - w + u * w : u < 2 ? 23 + (u - 1) * 22 : 45 + (u - 2) * w);
      return [x, Math.round(edges[x][0] + v * 45)];
    };
    const route = [[0.7, 0.36], [1.05, 0.5], [1.4, 0.48], [1.62, 0.62], [1.95, 0.55], [2.3, 0.34]].map(q => spot(q[0], q[1]));
    let n = 0;
    for (let i = 1; i < route.length; i++) {
      const [a, b] = [route[i - 1], route[i]];
      const len = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j < len; j++, n++) {
        if (((n - Math.floor(t / 2)) % 4 + 4) % 4 < 2) px(a[0] + (b[0] - a[0]) * j / len, a[1] + (b[1] - a[1]) * j / len, "#ffffff");
      }
    }
    const [sx, sy] = route[0];
    part(() => oval(sx, sy, 2, 2, "#ffd42c"), "#5c3408");
    const tree = (u, v) => { const [x, y] = spot(u, v); poly([[x - 2, y + 1], [x, y - 3], [x + 2, y + 1]], "#146434"); px(x, y + 2, "#6c3c20"); };
    tree(0.55, 0.28); tree(0.95, 0.27); tree(1.3, 0.72);
    const [mx, my] = spot(1.8, 0.69);
    poly([[mx - 4, my + 2], [mx, my - 4], [mx + 4, my + 2]], "#8c7460");
    poly([[mx - 1, my - 2], [mx, my - 4], [mx + 2, my - 1]], "#ffffff");
    const [cx, cy] = spot(2.38, 0.3);
    const beat = t % 24;
    if (beat < 14) {
      const r = 4 + beat * 0.55;
      for (let a = 0; a < 40; a++) {
        if (beat > 8 && a % 2) continue;
        px(cx + Math.cos(a * Math.PI / 20) * r, cy + Math.sin(a * Math.PI / 20) * r * 0.85, beat < 7 ? "#ff5c48" : "#ffd0c0");
      }
    }
    const s = 3 + Math.round(pulse(beat, 0, 4, 6, 12));
    part(() => {
      for (let i = -s; i <= s; i++) {
        rect(cx + i, cy + i, 2, 2, "#e8242c");
        rect(cx + i, cy - i, 2, 2, "#e8242c");
      }
    }, "#4c0414");
    px(cx - s, cy - s, "#ffa090"); px(cx - s + 1, cy - s + 1, "#ffa090");
    const [rx, ry] = spot(2.45, 0.74);
    part(() => oval(rx, ry, 5, 5, "#f4e0ac"), "#5c3408");
    poly([[rx, ry - 5], [rx + 2, ry], [rx - 2, ry]], "#d42c34");
    poly([[rx, ry + 5], [rx + 2, ry], [rx - 2, ry]], "#3c3c64");
    line(rx - 4, ry, rx + 4, ry, "#8c6434");
    px(rx, ry, "#ffffff");
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_world_map_scroll_16bit;
},
function(){
const airport_catering_lift_truck_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const PAINT = ["#8890b0", "#bcc4dc", "#e4e8f6", "#ffffff"];
  const BLUE = ["#10286c", "#1c48a8", "#2c74e0", "#7cb8ff"];
  function wheel(x, a) {
    part(() => oval(x, 55, 6, 6, ball(x, 55, 6, 6, ["#141020", "#242034", "#3c3850", "#646078"])));
    part(() => oval(x, 55, 3, 3, ball(x, 55, 3, 3, ["#8890b0", "#bcc4dc", "#ffffff"])));
    px(x + Math.cos(a) * 2, 55 + Math.sin(a) * 2, "#3c3850");
    px(x - Math.cos(a) * 2, 55 - Math.sin(a) * 2, "#3c3850");
  }
  function art(t) {
    const lift = Math.round(13 * (0.5 - 0.5 * Math.cos((t + 16) * Math.PI / 24)));
    const by = 40 - lift;
    const strut = (x0, y0, x1, y1) => {
      part(() => line(x0, y0, x1, y1, BLUE[2], 3));
      line(x0, y0 - 1, x1, y1 - 1, BLUE[3]);
    };
    part(() => { rect(9, 45, 33, 3, BLUE[1]); rect(9, by + 1, 33, 2, BLUE[1]); });
    strut(13, 46, 37, by + 3);
    strut(37, 46, 13, by + 3);
    part(() => line(25, 46, 25, Math.round((46 + by + 3) / 2), "#d4dcec", 2));
    for (const [x, y] of [[25, (49 + by) / 2], [13, 46], [37, 46], [13, by + 3], [37, by + 3]]) {
      part(() => oval(x, y, 1.6, 1.6, "#ffd42c"), "#4c2c08");
    }
    part(() => rect(6, by - 22, 39, 23, (x, y) => y < by - 20 ? PAINT[3] : y > by - 2 ? PAINT[0] : x > 40 ? PAINT[1] : (x - 6) % 5 === 4 ? PAINT[1] : (x - 6) % 5 === 0 ? PAINT[3] : PAINT[2]));
    rect(6, by - 5, 39, 3, BLUE[2]);
    rect(6, by - 5, 39, 1, BLUE[3]);
    rect(6, by - 2, 39, 1, "#ffd42c");
    part(() => rect(10, by - 18, 9, 17, (x, y) => x === 14 || y % 4 === 0 ? PAINT[0] : PAINT[1]), "#54587c");
    rect(16, by - 10, 2, 2, "#343458");
    part(() => oval(32, by - 13, 7, 6, "#d4ecff"), BLUE[1]);
    line(27, by - 13, 37, by - 13, BLUE[2], 2);
    poly([[31, by - 13], [34, by - 13], [31, by - 18], [29, by - 18]], BLUE[2]);
    poly([[31, by - 12], [34, by - 12], [31, by - 8], [29, by - 8]], BLUE[1]);
    line(27, by - 13, 26, by - 16, BLUE[2], 2);
    part(() => rect(45, by - 1, 6, 2, "#ffd42c"));
    line(50, by - 6, 50, by - 1, "#d4dcec"); line(45, by - 6, 50, by - 6, "#d4dcec");
    part(() => rect(6, 48, 50, 5, (x, y) => y === 48 ? "#7c7c9c" : y > 51 ? "#2c2844" : "#4c4868"));
    part(() => poly([[46, 33], [55, 33], [59, 38], [62, 45], [62, 53], [46, 53]], grad(46, 33, 62, 55, [PAINT[3], PAINT[2], PAINT[2], PAINT[1]])));
    part(() => poly([[49, 36], [54, 36], [59, 43], [49, 43]], grad(49, 36, 59, 43, ["#c4f0ff", "#5cb4ec", "#2c74c0"])), "#343458");
    line(50, 37, 52, 37, "#ffffff"); line(50, 38, 50, 40, "#ffffff");
    line(46, 46, 62, 46, BLUE[2], 2);
    line(48, 48, 48, 52, PAINT[0]);
    rect(51, 49, 3, 1, "#343458");
    rect(60, 49, 2, 3, "#ffe45c");
    rect(6, 49, 2, 3, "#ff4c3c");
    const spin = (t % 12) / 12 * Math.PI * 2;
    part(() => rect(48, 29, 5, 4, (x) => Math.cos(spin + (x - 50) * 0.8) > 0.3 ? "#fff6a8" : "#f4940c"), "#5c2c08");
    const bx = Math.round(50 + Math.cos(spin) * 7);
    if (Math.sin(spin) > -0.2) { line(bx, 30, bx + (bx > 50 ? 2 : -2), 30, "#ffd42c"); }
    wheel(15, t * Math.PI / 12);
    wheel(31, t * Math.PI / 12 + 1);
    wheel(53, t * Math.PI / 12 + 2);
    star(9, by - 20, 2 * pulse(t, 4, 8, 11, 16));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return airport_catering_lift_truck_16bit;
},
function(){
const bamboo_silk_weaving_hut_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const BAMBOO = ["#1c5c34", "#2c8c40", "#5cbc4c", "#b4ec7c"];
  const THATCH = ["#7c4c14", "#a87020", "#d49c34", "#f0c454", "#ffe48c"];
  function pole(x, y0, y1) {
    part(() => rect(x, y0, 4, y1 - y0 + 1, (i, j) => (j - y0) % 7 === 6 ? BAMBOO[0] : [BAMBOO[3], BAMBOO[2], BAMBOO[1], BAMBOO[0]][i - x]));
  }
  function cloth(x0, ramp, ph, len) {
    const sw = y => Math.round(Math.sin((y - 40) * 0.36 - t0 * Math.PI / 12 + ph) * Math.min(3, (y - 40) * 0.2));
    part(() => {
      for (let y = 41; y <= len; y++) {
        const d = sw(y);
        const slope = Math.cos((y - 40) * 0.36 - t0 * Math.PI / 12 + ph);
        for (let i = 0; i < 10; i++) {
          let l = slope > 0.45 ? 2 : slope < -0.45 ? 0 : 1;
          if (i === 0) l = Math.min(2, l + 1);
          if (i === 9) l = 0;
          const stripe = y === len - 3 || y === len - 5 || (y > 47 && y < 50);
          px(x0 + i + d, y, stripe && i > 0 && i < 9 ? "#fff4c8" : ramp[l]);
        }
      }
      for (let i = 0; i < 10; i += 2) px(x0 + i + sw(len), len + 1, ramp[1]);
    });
  }
  let t0 = 0;
  function art(t) {
    t0 = t;
    for (const x of [13, 31, 50]) pole(x, 44, 61);
    line(16, 46, 31, 58, "#8c6434"); line(35, 58, 50, 46, "#8c6434");
    part(() => rect(12, 24, 44, 17, (x, y) => y < 29 ? "#3c241c" : x % 5 === 0 ? "#54342c" : "#6c4834"));
    part(() => { rect(23, 29, 2, 12, "#d49c60"); rect(42, 29, 2, 12, "#d49c60"); rect(22, 29, 23, 2, "#ecb878"); }, "#2c140c");
    for (let x = 26; x < 41; x += 2) line(x, 31, x, 37, "#f4ecd8");
    rect(25, 37, 17, 3, "#e4344c"); rect(25, 37, 17, 1, "#ff8c94");
    const shuttle = 26 + Math.round((0.5 - 0.5 * Math.cos(t * Math.PI / 12)) * 12);
    part(() => rect(shuttle, 34, 4, 2, "#ffd034"), "#5c3408");
    pole(9, 24, 44);
    pole(55, 24, 44);
    part(() => poly([[30, 6], [38, 6], [52, 14], [63, 27], [5, 27], [16, 14]], (x, y) => {
      const s = (x * 3 + Math.abs(x - 34) * 2 + Math.floor(y / 7) * 5) % 7;
      const tier = (y - 6) % 7;
      let l = tier === 6 ? 0 : tier === 5 ? 1 : s < 2 ? 2 : s < 5 ? 3 : 2;
      if (x > 44) l = Math.max(0, l - 1);
      if (x < 22 && s === 3) l = 4;
      return THATCH[l];
    }));
    for (let x = 6; x <= 62; x += 3) line(x, 27, x, 29 + (x % 2), x > 44 ? THATCH[1] : THATCH[3]);
    part(() => rect(28, 5, 12, 3, (x, y) => y === 5 ? BAMBOO[3] : BAMBOO[1]));
    part(() => rect(6, 40, 56, 4, (x, y) => y === 40 ? BAMBOO[3] : y === 43 ? BAMBOO[0] : x % 9 === 0 ? BAMBOO[0] : BAMBOO[2]));
    cloth(9, ["#8c1428", "#d42c38", "#ff6c58"], 0, 57);
    cloth(29, ["#a86c08", "#ecac14", "#ffe054"], 1.9, 59);
    cloth(49, ["#44207c", "#7440b8", "#b47cf0"], 3.8, 56);
    for (const x of [14, 34, 54]) { part(() => oval(x, 41, 3, 1, "#d49c60")); }
    const lx = 44 + Math.round(wave(t, 24));
    line(44, 27, lx, 29, "#2c140c");
    part(() => oval(lx, 32, 2.5, 3, ball(lx, 32, 3, 3.5, ["#d42c24", "#ff6c34", "#ffd45c"])), "#4c0c08");
    star(10, 10, 3 * pulse(t, 8, 12, 16, 22), "#fff294");
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bamboo_silk_weaving_hut_16bit;
},
function(){
const bee_honeycomb_gauntlet_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const IRONB = ["#120c1c", "#26203a", "#423a5c", "#6c6490", "#a8a0cc"];
  const GOLD = ["#8c4c08", "#c47c0c", "#f0ac1c", "#ffd444", "#fff6a0"];
  function comb(glow) {
    return (x, y) => {
      let a = 99, b = 99, ax = 0, ay = 0;
      for (let r = -1; r <= 9; r++) {
        const cy = 9 + r * 7;
        if (Math.abs(cy - y) > 12) continue;
        for (let c = -1; c <= 9; c++) {
          const cx = 2 + c * 8 + (r & 1) * 4;
          const d = Math.hypot(cx - x, cy - y);
          if (d < a) { b = a; a = d; ax = cx; ay = cy; } else if (d < b) b = d;
        }
      }
      if (b - a < 1.25) return glow;
      if (b - a < 2.4) return IRONB[0];
      const s = (x - ax) + (y - ay) * 1.4 + (x - 34) * 0.08;
      return s < -3 ? GOLD[4] : s < 0 ? GOLD[3] : s < 3 ? GOLD[2] : GOLD[1];
    };
  }
  function art(t) {
    const beat = 0.5 - 0.5 * Math.cos(t * Math.PI / 12);
    const glow = ["#c84c08", "#ec7c0c", "#ffa81c", "#ffd048", "#fff8a8"][Math.min(4, Math.floor(beat * 5))];
    const cuff = [[20, 43], [47, 43], [55, 62], [12, 62]];
    part(() => poly(cuff, tube(11, 56, IRONB)));
    poly([[22, 45], [45, 45], [50, 58], [17, 58]], comb(glow));
    part(() => poly([[13, 58], [54, 58], [55, 62], [12, 62]], tube(10, 57, GOLD)));
    part(() => poly([[13, 21], [52, 21], [52, 33], [47, 40], [20, 40], [14, 34]], tube(10, 58, IRONB)));
    poly([[17, 25], [48, 25], [48, 33], [44, 37], [22, 37], [17, 32]], comb(glow));
    [[12, 10], [22, 7], [32, 8], [42, 11]].forEach(([x, y], k) => {
      part(() => poly([[x + 2, y], [x + 7, y], [x + 9, y + 3], [x + 9, 23], [x, 23], [x, y + 3]], tube(x - 1, x + 11, IRONB)));
      part(() => poly([[x + 2, y + 2], [x + 7, y + 2], [x + 8, y + 6], [x + 5, y + 8], [x + 1, y + 6]], grad(x, y, x + 10, y + 9, [GOLD[4], GOLD[3], GOLD[2], GOLD[1]])), GOLD[0]);
      line(x + 2, y + 11, x + 7, y + 11, glow);
      line(x + 1, y + 14, x + 8, y + 14, IRONB[0]);
      line(x + 1, y + 15, x + 8, y + 15, IRONB[4]);
    });
    part(() => poly([[51, 25], [57, 27], [61, 34], [59, 42], [50, 46], [42, 45], [41, 40], [50, 37], [52, 33]], tube(40, 64, IRONB)));
    part(() => poly([[52, 29], [57, 31], [58, 36], [53, 36]], grad(52, 29, 58, 37, [GOLD[4], GOLD[3], GOLD[1]])), GOLD[0]);
    line(50, 39, 52, 45, IRONB[0]);
    line(44, 43, 48, 43, glow);
    part(() => rect(18, 40, 31, 5, tube(15, 52, GOLD)));
    for (let x = 21; x < 47; x += 6) { rect(x, 42, 2, 2, IRONB[1]); px(x, 42, GOLD[4]); }
    if (beat > 0.55) {
      const d = Math.round((beat - 0.55) * 6);
      for (const [x, y, dx, dy] of [[10, 27, -1, 0], [12, 47, -1, 0], [55, 51, 1, 0], [55, 19, 1, -1]]) {
        part(() => line(x + dx * d, y + dy * d, x + dx * (d + 2), y + dy * (d + 2), "#ffd048"), "#8c4c08");
      }
    }
    const a = t * Math.PI / 24;
    const bx = Math.round(12 + Math.cos(a) * 3), by = Math.round(52 - 3 * Math.sin(a * 2));
    const flap = t % 4 < 2 ? 0 : 2;
    part(() => { oval(bx - 1, by - 4 + flap, 2, 2.4, "#e4f4ff"); oval(bx + 3, by - 4 + flap, 2, 2, "#c4e4fc"); }, "#3c5c8c");
    part(() => oval(bx, by, 4.5, 3, (x) => (x - bx + 9) % 4 < 2 ? "#ffd034" : "#2c1c28"));
    px(bx - 3, by - 1, "#ffffff"); px(bx - 3, by, "#000000");
    star(16, 12, 3 * pulse(t, 4, 8, 11, 17));
    star(57, 27, 3 * pulse(t, 26, 30, 33, 39));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bee_honeycomb_gauntlet_16bit;
},
function(){
const corkscrew_hazel_branch_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const BARK = ["#3c140c", "#6c2c18", "#a04c28", "#cc7440", "#f0a868"];
  function twist(p0, p1, turns, amp, w0, w1, ph) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const pts = [];
    const n = 90;
    for (let i = 0; i <= n; i++) {
      const s = i / n, a = s * turns * Math.PI * 2 + ph;
      const k = amp * Math.min(1, s * 5);
      const along = Math.cos(a) * k - Math.cos(ph) * k;
      const side = Math.sin(a) * k;
      pts.push([p0[0] + dx * s + ux * along - uy * side, p0[1] + dy * s + uy * along + ux * side]);
    }
    // 短い区間ごとに重ねて、巻きの前後が分かるようにする
    const rad = i => (w0 + (w1 - w0) * i / n) / 2;
    for (let j = 0; j <= n; j += 8) {
      const end = Math.min(n, j + 7);
      for (let i = j === 0 ? 0 : j + 3; i <= end; i++) oval(pts[i][0], pts[i][1], rad(i) + 1, rad(i) + 1, K);
      for (let i = Math.max(0, j - 4); i <= end; i++) oval(pts[i][0], pts[i][1], rad(i), rad(i), BARK[2]);
      for (let i = Math.max(0, j - 4); i <= end; i++) {
        const q = pts[i], r = rad(i);
        px(q[0] - r * 0.4, q[1] - r * 0.6, i % 9 < 3 ? BARK[4] : BARK[3]);
        px(q[0] + r * 0.6, q[1] + r * 0.6, BARK[1]);
        if (i % 13 === 0) px(q[0], q[1], BARK[0]);
      }
    }
    return pts;
  }
  function catkin(x, y, len, ph, t) {
    const sw = i => Math.sin(t * Math.PI / 12 + ph - i * 0.09) * i * 0.14;
    line(x, y, x + sw(3), y + 3, BARK[1]);
    part(() => {
      for (let i = 3; i <= len; i++) {
        const r = i > len - 3 ? 1.2 : 2;
        oval(x + sw(i), y + i, r, 1, "#f4e070");
      }
    }, "#6c5010");
    for (let i = 4; i <= len; i++) {
      const cx = Math.round(x + sw(i));
      if (i % 3 === 0) { px(cx - 2, y + i, "#c4a034"); px(cx - 1, y + i, "#d8b848"); px(cx, y + i, "#c4a034"); px(cx + 1, y + i, "#d8b848"); }
      else if (i % 3 === 1) { px(cx - 1, y + i, "#fff8c0"); px(cx, y + i, "#fff8c0"); }
    }
  }
  function leafbud(x, y, dx, dy) {
    part(() => oval(x, y, 2, 2, ball(x, y, 2.5, 2.5, ["#4c8c2c", "#84c444", "#d4f488"])), "#28480c");
    px(x + dx, y + dy, "#c4503c");
  }
  function art(t) {
    const t1 = twist([24, 39], [13, 14], 1.5, 3.4, 3.2, 2, 0.6);
    const t2 = twist([43, 31], [56, 47], 1.3, 3.4, 3.2, 2, 2.6);
    const main1 = twist([11, 55], [52, 14], 2.4, 6.5, 4.8, 2.6, 0);
    part(() => oval(11, 55, 3, 3, "#e4b478"), BARK[0]);
    oval(11, 55, 1.5, 1.5, "#c48c54"); px(11, 55, "#8c5c2c");
    for (const [q, dx, dy] of [[t1[90], -1, -1], [t2[90], 1, 1], [main1[90], 1, -1]]) leafbud(Math.round(q[0]), Math.round(q[1]), dx, dy);
    const b = main1[50], c = main1[76];
    catkin(Math.round(t1[50][0]), Math.round(t1[50][1]) + 1, 15, 0, t);
    catkin(Math.round(b[0]) + 3, Math.round(b[1]) + 3, 18, 1.7, t);
    catkin(Math.round(c[0]) + 2, Math.round(c[1]) + 2, 15, 3.4, t);
    for (const k of [12, 36, 63]) { const p = main1[k]; leafbud(p[0] - 2, p[1] - 3, -1, -1); }
    [[28, 10, 0], [44, 55, 17], [8, 36, 33]].forEach(([x, y, ph]) => {
      const p = (t + ph) % 48;
      const px0 = x + Math.round(p / 6), py0 = y + Math.round(Math.sin(p * Math.PI / 12) * 2);
      if (p < 24) part(() => { px(px0, py0, "#fff8c0"); px(px0 + 1, py0, "#f4e070"); }, "#8c6c10");
    });
    star(34, 9, 3 * pulse(t, 14, 18, 22, 28), "#fff8c0");
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return corkscrew_hazel_branch_16bit;
},
function(){
const bookbinder_awl_cradle_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const PINE = ["#98642c", "#c48c4c", "#e4b470", "#f8d498", "#fff0c8"];
  function art(t) {
    const down = pulse(t, 10, 18, 24, 34);
    const tip = Math.round(29 + 14 * down * down);
    part(() => poly([[5, 37], [16, 24], [39, 41], [62, 24], [62, 33], [52, 46], [52, 56], [46, 56], [46, 51], [36, 60], [21, 60], [13, 54], [13, 62], [7, 62], [5, 50]], PINE[1]));
    part(() => poly([[5, 37], [15, 25], [39, 42], [28, 55]], grad(8, 30, 34, 52, [PINE[3], PINE[2], PINE[2], PINE[1]])));
    part(() => poly([[28, 55], [39, 42], [62, 25], [52, 39]], grad(34, 46, 60, 28, [PINE[2], PINE[3], PINE[4]])));
    part(() => poly([[5, 37], [28, 55], [52, 39], [52, 45], [28, 61], [5, 43]], (x, y) => x < 28 ? PINE[2] : PINE[1]));
    line(6, 38, 28, 55, PINE[4]); line(29, 55, 51, 40, PINE[4]);
    for (const [x, y] of [[9, 44], [23, 55], [33, 55], [47, 45]]) { oval(x, y, 1.2, 1.2, PINE[0]); px(x, y - 1, PINE[4]); }
    line(11, 46, 17, 50, PINE[1]); line(37, 53, 43, 49, PINE[1]);
    part(() => poly([[9, 34], [28, 48], [39, 33], [20, 20]], grad(12, 24, 34, 44, ["#ffffff", "#fbf8f0", "#ece6dc", "#d4ccc8"])), "#54486c");
    part(() => poly([[28, 48], [39, 33], [57, 21], [48, 35]], grad(32, 38, 52, 30, ["#d8d0d0", "#f4f0ea", "#ffffff"])), "#54486c");
    part(() => poly([[9, 34], [28, 48], [48, 35], [48, 39], [28, 53], [9, 38]], (x, y) => {
      const edge = x < 28 ? y - (34 + (x - 9) * 0.74) : y - (48 - (x - 28) * 0.65);
      return Math.round(edge) % 2 ? "#b8aeb8" : "#ffffff";
    }), "#54486c");
    line(28, 48, 39, 33, "#9890a8");
    line(27, 46, 37, 33, "#c8c0d0");
    for (let k = 0; k < 3; k++) { line(14 + k * 4, 31 - k * 3, 24 + k * 4, 38 - k * 3, "#dcd6d8"); }
    const holes = [[31, 44], [34, 40], [37, 36]];
    holes.forEach(([x, y], k) => {
      if (k !== 1 || (t >= 18 && t < 44)) { px(x, y, "#3c2c44"); px(x + 1, y, "#8c8098"); }
    });
    part(() => path([[37, 36], [43, 30], [48, 33], [52, 43 + Math.round(wave(t, 24))]], "#d42c3c"), "#4c0818");
    const ax = 34;
    part(() => rect(ax, tip - 11, 2, 11, (x, y) => x === ax ? "#f4f8ff" : "#8c94b4"), "#2c2848");
    if (down < 0.9) px(ax, tip, "#c4cce0");
    part(() => rect(ax - 2, tip - 14, 6, 3, tube(ax - 3, ax + 5, ["#8c5408", "#d49c14", "#ffd034", "#fff4a8"])));
    part(() => {
      poly([[ax - 1, tip - 14], [ax + 2, tip - 14], [ax + 6, tip - 19], [ax + 5, tip - 23], [ax + 2, tip - 25], [ax - 1, tip - 25], [ax - 4, tip - 23], [ax - 5, tip - 19]], ball(ax - 1, tip - 21, 8, 8, ["#54200c", "#8c3c14", "#c06424", "#e89448", "#ffc880"]));
    });
    line(ax - 2, tip - 23, ax - 3, tip - 19, "#ffe0b0");
    if (t >= 18 && t < 25) {
      const r = t - 17;
      for (const [dx, dy] of [[-1, -0.3], [1, -0.3], [-0.7, 0.6], [0.8, 0.5]]) {
        part(() => line(34 + dx * (3 + r / 2), 43 + dy * (3 + r / 2), 34 + dx * (5 + r / 2), 43 + dy * (5 + r / 2), "#fff294"), "#8c5408");
      }
    }
    star(57, 13, 3 * pulse(t, 32, 36, 40, 46), "#fff294");
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bookbinder_awl_cradle_16bit;
},
function(){
const bumper_boat_pool_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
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
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }

  const YEL = ["#a85c04", "#d88c08", "#f8c014", "#ffe044", "#fff8a8"];
  const HULL = ["#0c2474", "#1844ac", "#2870dc", "#54a4f8", "#b0dcff"];
  function art(t) {
    const hop = Math.max(0, Math.sin(t * Math.PI / 12));
    const dy = -Math.round(hop * 4);
    const dx = Math.round(Math.sin(t * Math.PI / 24) * 2);
    const yaw = Math.round(Math.cos(t * Math.PI / 24) * 3);
    part(() => oval(34, 50, 28, 11, (x, y) => y < 43 ? "#1c8cc8" : y > 56 ? "#54c4ec" : "#2ca8dc"), "#0c4c84");
    const ring = (t % 12) / 12;
    for (let a = 0; a < 80; a++) {
      if ((a + t) % 10 < 4) continue;
      px(34 + Math.cos(a * Math.PI / 40) * (23 + ring * 4), 50 + Math.sin(a * Math.PI / 40) * (8 + ring * 2.5), ring < 0.6 ? "#c4f4ff" : "#7cd8f4");
    }
    off(dx, dy, () => {
      part(() => line(50 + yaw, 40, 50 + yaw, 14, "#d4dcec", 2));
      part(() => {
        for (let i = 0; i < 10; i++) {
          const d = Math.round(Math.sin(i * 0.8 - t * Math.PI / 6) * (i / 6));
          for (let j = 0; j < 7 - Math.floor(i * 0.6); j++) px(52 + yaw + i * (yaw > 0 ? 0.9 : 1), 14 + j + Math.floor(i * 0.3) + d, j < 2 ? "#ff7460" : "#d42c34");
        }
      }, "#5c0c1c");
      part(() => oval(34, 45, 24, 11, ball(30, 40, 30, 17, YEL, 0.4)), "#5c2c04");
      oval(34, 43, 18, 7, "#8c4c04");
      part(() => poly([[18, 41], [20, 34], [26, 30], [42, 30], [48, 34], [50, 41], [44, 46], [24, 46]], tube(15, 54, HULL)));
      line(22, 34, 27, 31, HULL[4]); line(27, 31, 40, 31, HULL[4]);
      part(() => oval(35 - yaw, 35, 11, 4, "#141c4c"), HULL[4]);
      part(() => rect(38 - yaw, 24, 10, 12, (x, y) => y < 26 || x === 38 - yaw ? "#ff8c7c" : x > 45 - yaw ? "#9c1c30" : "#e4444c"));
      const bx = 30 - yaw;
      part(() => oval(bx + 1, 31, 6, 6, ball(bx, 29, 7, 8, ["#14783c", "#30b858", "#90ee90"])));
      part(() => oval(bx, 20, 8, 8, ball(bx - 1, 18, 10, 10, ["#e49474", "#ffd0b4", "#ffe8d8"])));
      part(() => { poly([[bx - 8, 19], [bx - 6, 13], [bx, 11], [bx + 6, 13], [bx + 8, 19], [bx + 3, 16], [bx - 3, 17]], ball(bx - 2, 13, 11, 8, ["#4c2414", "#844424", "#c47c3c"])); });
      for (const ex of [bx - 3, bx + 3]) {
        if (hop > 0.6) { px(ex - 1, 21, K); px(ex, 20, K); px(ex + 1, 21, K); }
        else rect(ex, 19, 2, 3, "#3c1c1c");
      }
      px(bx - 5, 23, "#ff8c94"); px(bx - 6, 23, "#ff8c94"); px(bx + 6, 23, "#ff8c94"); px(bx + 5, 23, "#ff8c94");
      line(bx - 1, 24, bx + 2, 24, "#8c2c3c"); px(bx, 25, "#ff7488"); px(bx + 1, 25, "#ff7488");
      const wx = bx + 1, turn = Math.sin(t * Math.PI / 24) * 0.7;
      part(() => { arc(wx, 34, 7, 4, 0, Math.PI * 2, "#e4e8f6", 2); });
      line(wx - Math.cos(turn) * 6, 34 - Math.sin(turn) * 4, wx + Math.cos(turn) * 6, 34 + Math.sin(turn) * 4, "#bcc4dc");
      for (const s of [-1, 1]) part(() => oval(wx + s * 6, 34 + s * Math.round(turn * 3), 2, 2, "#ffd0b4"), "#8c4c3c");
      part(() => poly([[10, 45], [17, 49], [28, 52], [40, 52], [51, 49], [58, 45], [56, 52], [44, 57], [24, 57], [12, 52]], ball(30, 46, 32, 15, YEL, 0.4)), "#5c2c04");
      arc(34, 46, 21, 8, 1.6, 2.9, YEL[4], 2);
      for (const [x, y] of [[20, 53], [34, 55], [48, 53]]) { line(x, y - 2, x + 1, y + 1, YEL[1]); }
      part(() => oval(34, 51, 5, 3, "#ffffff"), "#1844ac");
      oval(34, 51, 2, 1, "#2870dc");
    });
    const s = t % 12;
    const landing = Math.floor(t / 12) % 2;
    if (landing === 1) {
      for (const [x, y, vx, vy] of [[11, 50, -0.5, -1.5], [15, 54, -0.6, -0.8], [57, 50, 0.5, -1.5], [53, 54, 0.6, -0.8], [9, 46, -0.2, -2], [59, 45, 0.2, -2]]) {
        const qx = x + vx * s * 0.8, qy = y + vy * s + s * s * 0.14;
        if (s < 10) part(() => { oval(qx, qy, s < 6 ? 1.5 : 0.6, s < 6 ? 1.5 : 0.6, "#e4fcff"); px(qx, qy - 2, "#9ce8ff"); }, "#1c6ca8");
      }
    }
    part(() => { for (let x = 16; x <= 52; x++) px(x, 59 + Math.round(Math.sin(x * 0.5 - t * Math.PI / 6)), "#e4fcff"); }, "#1c6ca8");
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bumper_boat_pool_16bit;
}
]);
