window.pixelBatch("8121-16bit",[
function(){
const egg_tap_contest_16bit = (() => {
  const N = 76, OX = 3, OY = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }

  function egg(cx, cy, ang, pal, kind) {
    const a = 14.5, b = 10.5, ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      scan(cx - 17, cy - 17, cx + 17, cy + 17, (x, y) => {
        const u = (x - cx) * ca + (y - cy) * sa, v = -(x - cx) * sa + (y - cy) * ca;
        const vv = v / (b * (1 - 0.23 * u / a));
        const d = (u / a) * (u / a) + vv * vv;
        if (d > 1) return null;
        const nx = (x - cx) / 13, ny = (y - cy) / 13;
        const l = 0.48 - 0.38 * nx - 0.5 * ny + 0.3 * Math.sqrt(1 - d);
        const k = l > 0.72 ? 3 : l > 0.44 ? 2 : l > 0.18 ? 1 : 0;
        const zig = Math.abs(((v / 6 + 8) % 1) - 0.5) * 6 - 1.5;
        let ink = null;
        if (Math.abs(u - zig) < 1.6) ink = "y";
        else if (Math.abs(Math.abs(u) - 5) < 0.7) ink = "w";
        else if (Math.abs(u) > 7 && Math.abs(u) < 11.5) {
          const m = ((v + 30) % 6) - 3;
          if (Math.abs(m) + Math.abs(Math.abs(u) - 9) < 2.2) ink = kind ? "w" : "y";
        }
        if (ink === "y") return k > 1 ? "#ffd83a" : "#d89410";
        if (ink === "w") return k > 1 ? "#fff8e8" : k ? "#d8c8d0" : "#a890a8";
        return pal[k];
      });
      rect(cx - 5, cy - 6, 3, 2, W); px(cx - 6, cy - 4, W);
    });
  }
  function art(t) {
    const f = t % 24;
    const gap = f < 9 ? 3 - 3 * Math.pow(f / 9, 2) : f < 12 ? 0 : f < 18 ? (f - 12) * 0.65 : 3 + Math.sin((f - 18) / 6 * Math.PI) * 0.6;
    const hit = f >= 9 && f < 16;
    const lean = 0.42 - (f >= 9 && f < 14 ? 0.1 : 0);
    const d = Math.round(gap);
    part(() => { oval(19 - d, 55, 11, 2.6, "#b4aac8"); oval(49 + d, 55, 11, 2.6, "#b4aac8"); }, null);
    egg(20 - d, 39, -lean, ["#7a0c28", "#b0182c", "#de2e34", "#ff6a52"], 0);
    egg(48 + d, 39, Math.PI + lean, ["#141c6a", "#1e3aa0", "#2c66d4", "#5aa4f4"], 1);
    if (hit) {
      const k = f - 9;
      part(() => {
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 + 0.4;
          const r0 = 4 + k * 2.2, r1 = r0 + Math.max(0, 3 - k * 0.4);
          line(34 + Math.cos(a) * r0 * 0.8, 33 + Math.sin(a) * r0, 34 + Math.cos(a) * r1 * 0.8, 33 + Math.sin(a) * r1, i % 2 ? "#ffd83a" : "#ff8a24");
        }
      }, "#8a3a08");
      star(34, 33, [5, 6, 5, 3, 2, 1, 0][k], "#fff29a", "#c2580a");
      if (k < 5) { star(34, 18 - k, [2, 3, 2, 2, 1][k], "#fff29a", "#c2580a"); star(34 + k, 49 + k, [2, 2, 2, 1, 1][k], "#fff29a", "#c2580a"); }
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
return egg_tap_contest_16bit;
},
function(){
const electric_smore_roaster_16bit = (() => {
  const N = 68, OX = -1, OY = -2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function hash(a, b) {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  const METAL = ["#4c5074", "#767ca0", "#a9b0cc", "#d4dcf0", "#f6f9ff"];
  function mallow(x, y, puff, toast) {
    const rx = 4.6 + puff, ry = 4 + puff * 0.8;
    part(() => {
      scan(x - 8, y - 7, x + 8, y + 7, (i, j) => {
        const u = (i - x) / rx, v = (j - y) / ry;
        if (Math.pow(Math.abs(u), 3) + Math.pow(Math.abs(v), 3) > 1.05) return null;
        const brown = v * 0.9 + hash(i, j) * 0.35;
        if (brown > 0.72) return toast > 0.6 ? "#a85a20" : "#e0a050";
        if (brown > 0.42) return toast > 0.3 ? "#e8ac5c" : "#fbd9a4";
        return u + v < -0.55 ? "#ffffff" : u + v < 0.4 ? "#fff6ea" : "#e8d8e0";
      });
      px(x - rx * 0.5, y - ry * 0.45, W);
    }, "#6a3a2c");
  }
  function art(t) {
    const heat = (wave(t, 12) + 1) / 2;
    const puff = (1 - Math.cos(t * Math.PI / 24)) * 0.9;
    part(() => {
      oval(34, 52, 29, 11, "#8f1430");
      scan(5, 45, 63, 58, (x, y) => {
        const u = (x - 34) / 29.3;
        if (Math.abs(u) > 1 || y > 52 + 11 * Math.sqrt(1 - u * u)) return null;
        return pick(["#7a1028", "#a81a30", "#d82c38", "#f45448", "#ff9a78"], Math.max(0, Math.cos((u + 0.4) * 1.2)) * (y > 59 ? 0.6 : 0.92), x, y, 0.4);
      });
    });
    part(() => oval(34, 45, 29, 12, (x, y) => x + y < 78 ? "#ff9a78" : "#f45448"));
    part(() => oval(34, 45, 26, 10, (x, y) => y < 40 ? METAL[2] : METAL[3]), "#7a1028");
    part(() => {
      line(14, 38, 26, 43, METAL[1]); line(54, 38, 42, 43, METAL[1]); line(14, 52, 26, 47, METAL[1]); line(54, 52, 42, 47, METAL[1]);
    }, null);
    for (const [x, y] of [[9, 42], [13, 45], [10, 47]]) part(() => { rect(x, y, 7, 3, "#d8963c"); rect(x, y, 7, 1, "#f4c468"); px(x + 2, y + 1, "#8a5218"); px(x + 4, y + 1, "#8a5218"); }, "#6a3a14");
    for (const [x, y] of [[49, 41], [55, 44], [50, 47]]) part(() => { rect(x, y, 4, 3, "#6a3020"); rect(x, y, 4, 1, "#a05a3c"); px(x, y + 1, "#c4805c"); }, "#2a0c10");
    for (const [x, y] of [[27, 53], [34, 54], [41, 53]]) part(() => { oval(x, y, 2.6, 2, ball(x, y, 4, 3, ["#c4b0c4", "#ece0ea", "#fff8f4", "#ffffff"])); }, "#6a5670");
    part(() => {
      oval(34, 44, 13, 6, METAL[1]);
      oval(34, 43, 13, 5.5, (x, y) => x < 30 ? METAL[4] : x < 40 ? METAL[3] : METAL[2]);
    }, "#2c2844");
    part(() => {
      oval(34, 43, 10, 3.6, "#3a1420");
      oval(34, 43, 9, 3, heat > 0.5 ? "#ff5a1c" : "#e02c18");
      oval(34, 43, 6, 2, "#7a1418");
      oval(34, 43, 4, 1, heat > 0.5 ? "#ffd23f" : "#ff8a1c");
      if (heat > 0.7) { px(27, 42, "#ffd23f"); px(40, 44, "#ffd23f"); px(31, 40, "#ffd23f"); }
    }, null);
    part(() => {
      for (let k = 0; k < 3; k++) {
        const a = (t + k * 8) % 24;
        const y = 40 - a * 0.7, x = [28, 34, 40][k];
        if (a < 18) for (let j = 0; j < 4; j++) px(x + Math.sin((j + a) * 1.2) * 1.2, y - j, a < 9 ? "#ff8a24" : "#ffb85c");
      }
    }, null);
    const forks = [[6, 9, 23, 27], [62, 7, 45, 24]];
    forks.forEach(([hx, hy, mx, my], k) => {
      const bob = Math.round(wave(t, 24, k * 3));
      const at = (s) => [hx + (mx - hx) * s, hy + (my + bob - hy) * s];
      part(() => line(...at(0.3), ...at(1), METAL[3]), "#3a3458");
      part(() => {
        line(...at(0.02), ...at(0.36), "#8a4a24", 3);
        line(...at(0.02), ...at(0.36), "#d8904c");
      });
      mallow(mx, my + bob, puff, k ? puff / 1.8 : 0.9);
    });
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_smore_roaster_16bit;
},
function(){
const parallel_rolling_ruler_16bit = (() => {
  const N = 72, OX = 2, OY = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }

  function art(t) {
    const roll = Math.sin(t * Math.PI / 24);
    const dy = Math.round(roll * 11);
    const travel = roll * 11;
    part(() => {
      for (const y of [14, 25, 36, 47, 58]) {
        if (y < 34 + dy - 13 || y > 34 + dy + 13) {
          line(6, y, 61, y, "#2c66d4");
        }
      }
    }, null);
    const y0 = 22 + dy, y1 = 46 + dy;
    part(() => {
      scan(4, y0, 63, y1, (x, y) => {
        if ((x === 4 || x === 63) && (y === y0 || y === y1)) return null;
        if ((x === 5 || x === 62) && (y === y0 || y === y1)) return "#e8fcff";
        for (const ly of [14, 25, 36, 47, 58]) if (y === ly && x > 5 && x < 62) return "#7cb0e8";
        if (y === y0 + 1 || x === 5) return "#ffffff";
        if (y >= y1 - 2) return y === y1 - 2 ? "#f4feff" : "#8cc8dc";
        const d = (x + y - dy * 2 + 100) % 37;
        if (d < 3) return "#f4feff";
        if (d < 6) return "#e0f8fc";
        return (x + y) % 9 === 0 ? "#d8f4fa" : "#c4ecf4";
      });
    }, "#2a5a78");
    part(() => {
      for (let x = 8; x <= 60; x += 2) {
        const big = (x - 8) % 10 === 0;
        rect(x, y0 + 2, 1, big ? 4 : 2, "#2c5c8c");
        rect(x, y1 - 4 - (big ? 3 : 1), 1, big ? 4 : 2, "#2c5c8c");
      }
    }, null);
    part(() => {
      rect(11, y0 + 7, 46, 11, "#7aacc4");
      rect(12, y0 + 8, 44, 9, "#3c6480");
    }, "#2a5a78");
    const turn = travel * 1.4;
    part(() => {
      scan(17, y0 + 8, 50, y0 + 16, (x, y) => {
        const v = (y - (y0 + 12)) / 4.4;
        if (Math.abs(v) > 1) return null;
        const phi = Math.asin(v) * 4 - turn;
        const tick = ((phi % 2.4) + 2.4) % 2.4 < 0.8;
        const light = v < -0.6 ? 1 : v < -0.15 ? 3 : v < 0.45 ? 2 : 0;
        const ramp = ["#14307a", "#2050b0", "#3478dc", "#78b8ff"];
        if (tick && x % 3 === 0) return "#f4f8ff";
        if (tick && x % 6 === 1) return "#c4dcff";
        return ramp[light];
      });
    }, "#0c1c48");
    for (const wx of [13, 51]) {
      part(() => {
        scan(wx, y0 + 7, wx + 3, y0 + 17, (x, y) => {
          const s = (((y - y0 - turn * 2.2) % 3) + 3) % 3;
          return s < 1 ? "#8a849c" : x === wx ? "#5a5270" : "#3a3350";
        });
      }, "#140e24");
    }
    part(() => {
      for (const x of [8, 59]) { rect(x, y0 + 11, 2, 3, "#d8dcea"); px(x, y0 + 11, W); px(x + 1, y0 + 13, "#6d6890"); }
      line(19, y0 + 10, 30, y0 + 10, "#c8e4ff");
    }, null);
    const s = t % 24;
    if (s < 7) star(t < 24 ? 9 : 58, y0 + 4, [1, 2, 3, 3, 2, 1, 1][s], "#e0f8fc", "#2a5a78");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return parallel_rolling_ruler_16bit;
},
function(){
const vintage_tin_pie_safe_16bit = (() => {
  const N = 72, OX = 1, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function hash(a, b) {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  const PAINT = ["#173a5c", "#24587e", "#34789c", "#5098b4", "#80bccc"];
  const TIN = ["#666c8c", "#9098b4", "#b8c2d8", "#dce4f2", "#ffffff"];
  function door(x0, w, hingeLeft, t) {
    const y0 = 21, h = 31;
    const x = hingeLeft ? x0 : x0 + 19 - w;
    part(() => {
      scan(x, y0, x + w - 1, y0 + h - 1, (i, j) => {
        const free = hingeLeft ? x + w - 1 - i : i - x;
        const drop = 19 - w > 0 && free < (19 - w) ? 0 : 0;
        const u = (i - x) / w, v = j - y0;
        if (i === x || v === drop) return PAINT[4];
        if (i === x + w - 1 || v === h - 1) return PAINT[0];
        const inner = u > 0.16 && u < 0.84 && v > 2 && v < h - 3;
        if (!inner) return PAINT[2];
        if (u < 0.22 || v === 3) return PAINT[0];
        const sheen = (i + j - t * 2 + 960) % 48;
        let k = u < 0.4 ? 3 : u < 0.72 ? 2 : 1;
        if (sheen < 4) k += 1;
        return TIN[Math.min(4, k)];
      });
    }, "#0e2038");
    part(() => {
      const cx = x + (w - 1) / 2, s = w / 19;
      [[0, 9, 4], [-3.6, 17, 2], [3.6, 17, 2], [0, 23, 3]].forEach(([dx, dy, r], n) => {
        const sx = Math.round(cx + dx * s), sy = y0 + dy;
        const flash = (t - n * 5 - (hingeLeft ? 0 : 24) + 48) % 48 < 5;
        const ink = flash ? "#ffe45c" : "#2a2440";
        const rx = Math.max(1, Math.round(r * s));
        for (let k = -r; k <= r; k++) px(sx, sy + k, ink);
        for (let k = -rx; k <= rx; k++) px(sx + k, sy, ink);
        if (r > 2) { px(sx - 1, sy - 1, ink); px(sx + 1, sy - 1, ink); px(sx - 1, sy + 1, ink); px(sx + 1, sy + 1, ink); }
        if (r > 3) { px(sx - 3, sy + 3, ink); px(sx + 3, sy + 3, ink); px(sx - 3, sy - 3, ink); px(sx + 3, sy - 3, ink); }
        px(sx, sy, flash ? W : ink);
      });
      for (const dy of [2, h - 3]) for (let k = 4; k < w - 3; k += 3) px(x + k, y0 + dy, "#2a2440");
      const kx = hingeLeft ? x + w - 2 : x + 1;
      rect(kx, y0 + 14, 1, 3, "#ffd23f"); px(kx, y0 + 14, "#fff6b8");
    }, null);
  }
  function art(t) {
    part(() => {
      for (const x of [11, 52]) poly([[x, 55], [x + 5, 55], [x + 3, 63], [x + 1, 63]], tube(x, x + 5, PAINT));
    });
    part(() => {
      scan(10, 16, 58, 58, (x, y) => {
        if (x <= 12) return PAINT[3];
        if (x >= 55) return PAINT[1];
        return (x % 9 === 0 && y > 52) || hash(x, y >> 2) > 0.93 ? PAINT[1] : PAINT[2];
      });
      rect(13, 54, 43, 1, PAINT[0]); rect(13, 55, 43, 1, PAINT[4]);
      for (const [x, y] of [[11, 33], [56, 45], [30, 57], [44, 17]]) { rect(x, y, 2, 1, "#b8885c"); px(x, y + 1, "#8a5a38"); }
    }, "#0e2038");
    part(() => {
      rect(7, 13, 55, 4, (x, y) => y === 13 ? PAINT[4] : y === 16 ? PAINT[1] : x < 50 ? PAINT[3] : PAINT[2]);
    }, "#0e2038");
    part(() => {
      rect(15, 21, 39, 31, (x, y) => y < 24 ? "#140e1c" : x < 18 ? "#2c1c28" : "#3a2430");
      rect(15, 37, 39, 2, "#9a6438"); rect(15, 37, 39, 1, "#c88c50");
      for (const [x, y] of [[41, 35], [28, 49]]) {
        oval(x, y, 7, 2, "#c87a2c");
        oval(x, y - 2, 6, 2, "#f4b450");
        line(x - 3, y - 3, x + 2, y - 1, "#ffe08a"); line(x + 3, y - 3, x - 2, y - 1, "#c87a2c");
        px(x, y - 3, "#c2303c");
      }
    }, "#0e2038");
    const openR = Math.round(pulse(t, 8, 18, 28, 40) * 9);
    const openL = Math.round(pulse(t, 30, 36, 40, 46) * 3);
    door(15, 19 - openL, true, t);
    door(35, 19 - openR, false, t);
    part(() => {
      oval(27, 10, 10, 2.6, "#c87a2c");
      oval(27, 8, 8.5, 3, ball(27, 8, 11, 5, ["#b0641c", "#e0942c", "#f8bc50", "#ffdc80"]));
      for (const x of [23, 27, 31]) { px(x, 7, "#8a2430"); px(x + 1, 8, "#8a2430"); }
    }, "#4a2010");
    part(() => {
      poly([[45, 6], [51, 6], [52, 12], [44, 12]], tube(44, 52, ["#8a5a70", "#c49cae", "#f0d4dc", "#fff4f4"]));
      rect(46, 5, 5, 1, "#d8303a"); rect(47, 3, 3, 2, "#d8303a"); px(47, 3, "#ff8a80");
    });
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_tin_pie_safe_16bit;
},
function(){
const rfid_inventory_wand_16bit = (() => {
  const N = 68, OX = -1, OY = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SHELL = ["#777c9e", "#a9b0cc", "#d4dcf0", "#eef3fc", "#ffffff"];
  function art(t) {
    const sweep = Math.round(wave(t, 48) * 1.5);
    const ox = sweep, oy = sweep;
    const ux = 0.707, uy = -0.707;
    const at = (s, w) => [8 + ux * s - uy * w + ox, 57 + uy * s + ux * w + oy];
    const quad = (list) => list.map(([s, w]) => at(s, w));
    const across = (x, y) => (x - 8 - ox) * -uy + (y - 57 - oy) * ux;
    const along = (x, y) => (x - 8 - ox) * ux + (y - 57 - oy) * uy;
    const shade = (ramp, half) => (x, y) => {
      const w = across(x, y) / half;
      return w < -0.66 ? ramp[3] : w < -0.1 ? ramp[2] : w < 0.55 ? ramp[1] : ramp[0];
    };
    part(() => {
      poly(quad([[13, 2], [18, 2], [17, 10], [11, 9]]), shade(["#1c1a30", "#2c2a48", "#484668", "#76749c"], 8));
      path(quad([[20, 4], [20, 11], [10, 11], [8, 5]]), "#484668", 2);
    });
    part(() => {
      poly(quad([[0, -3], [3, -4.5], [20, -4], [20, 4], [3, 4.5], [0, 3]]), shade(["#1c1a30", "#2c2a48", "#484668", "#76749c"], 4.5));
      for (let s = 5; s < 16; s += 3) line(...at(s, -1), ...at(s, 3), "#1c1a30");
    });
    part(() => {
      poly(quad([[19, -4], [24, -6.5], [35, -6.5], [37, -5], [37, 5], [35, 6.5], [24, 6.5], [19, 4]]), shade(SHELL.slice(0, 4), 6.5));
      line(...at(21, -2), ...at(21, 2), "#777c9e");
    });
    part(() => {
      poly(quad([[36, -5], [57, -5], [61, -3], [61, 3], [57, 5], [36, 5]]), shade(SHELL.slice(1), 5));
      line(...at(40, 0), ...at(56, 0), "#d4dcf0");
      line(...at(40, 1), ...at(56, 1), "#a9b0cc");
      line(...at(56, -4), ...at(58, 3), "#4aaedc", 2);
      const g = (t * 2) % 48;
      if (g < 20) { const p = at(38 + g, -3); rect(p[0], p[1], 2, 2, "#ffffff"); }
    }, "#262038");
    const on = t % 12 < 7;
    const l = at(29, -1);
    part(() => {
      oval(l[0], l[1], 3, 3, "#484668");
    }, null);
    part(() => {
      oval(l[0], l[1], 2, 2, on ? "#2cd860" : "#146a3c");
      px(l[0] - 1, l[1] - 1, on ? "#e0ffe8" : "#48a870");
      if (on) { px(l[0] - 4, l[1], "#9cf4b0"); px(l[0], l[1] - 4, "#9cf4b0"); px(l[0] + 4, l[1], "#9cf4b0"); }
    }, null);
    const tip = at(58, 0);
    for (let k = 0; k < 3; k++) {
      const a = (t + k * 8) % 24;
      const r = 5 + a * 0.55;
      if (r > 17) continue;
      part(() => {
        scan(tip[0] - 19, tip[1] - 19, tip[0] + 19, tip[1] + 19, (x, y) => {
          const d = Math.hypot(x - tip[0], y - tip[1]);
          if (Math.abs(d - r) > (a < 14 ? 1 : 0.55)) return null;
          const ang = Math.atan2(y - tip[1], x - tip[0]) + Math.PI / 4;
          if (Math.abs(ang) > 0.95 || x > 63 || y < 4) return null;
          return d > r ? "#8ae8ff" : "#2cbcee";
        });
      }, "#14608a");
    }
    part(() => {
      poly(quad([[4, -4.5], [8, -5], [8, -3], [4, -3]]), "#4aaedc");
    });
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rfid_inventory_wand_16bit;
},
function(){
const shrine_ema_hanging_rack_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = ["#8a5a36", "#b98552", "#dbb076", "#f2d49c", "#fdeac0"];
  const ROOF = ["#3c2430", "#5a3638", "#7c4c40", "#a36a4c"];
  const EMA = ["#a8703c", "#cf9a58", "#e8bd78", "#fbdc9c"];
  function ema(cx, sway, rail, icon) {
    const top = rail + 5, d = k => Math.round(sway * k / 13);
    path([[cx - 1, rail], [cx + d(3) - 2, top], [cx + d(3), top + 1]], "#e0322f");
    path([[cx + 1, rail], [cx + d(3) + 2, top], [cx + d(3), top + 1]], "#a01c2c");
    part(() => {
      for (let j = 0; j < 12; j++) {
        const w = j < 4 ? 1 + j : 4;
        for (let i = -w; i <= w; i++) px(cx + i + d(j + 3), top + j, j === 0 || i === -w ? EMA[3] : j > 9 || i === w ? EMA[0] : i < 0 ? EMA[2] : EMA[1]);
      }
    });
    const x = cx + d(10), y = top + 6;
    if (icon === 0) { rect(x - 3, y, 7, 1, "#c8262c"); rect(x - 2, y + 2, 5, 1, "#c8262c"); rect(x - 2, y + 1, 1, 4, "#c8262c"); rect(x + 2, y + 1, 1, 4, "#c8262c"); }
    if (icon === 1) { ell(x, y + 2, 2.2, 2.2, "#e8502c"); px(x - 1, y + 1, "#ffb060"); rect(x - 3, y + 5, 7, 1, "#3c7c4c"); }
    if (icon === 2) { rect(x - 2, y + 1, 4, 2, "#6a3420"); px(x + 2, y, "#6a3420"); px(x + 2, y - 1, "#6a3420"); px(x + 3, y, "#6a3420"); rect(x - 2, y + 3, 1, 2, "#6a3420"); rect(x + 1, y + 3, 1, 2, "#6a3420"); px(x - 3, y + 1, "#3d1c18"); }
    if (icon === 3) { for (const q of [[0, 0], [-2, 2], [2, 2], [0, 4]]) rect(x + q[0] - (q[0] === 0 ? 0 : 0), y + q[1], 1, 1, "#e0527c"); rect(x - 1, y + 1, 3, 3, "#f28aa8"); px(x, y + 2, "#ffe05a"); }
  }
  function scene(f, t) {
    for (const x of [8, 56]) {
      part(() => { rect(x, 17, 4, 42, WOOD[2]); rect(x, 17, 1, 42, WOOD[4]); rect(x + 3, 17, 1, 42, WOOD[0]); });
      part(() => poly([[x - 3, 58], [x + 7, 58], [x + 8, 62], [x - 4, 62]], ["#4c4660", "#6e6884", "#948ea6", "#b8b4c6"]));
    }
    part(() => { rect(11, 23, 45, 3, WOOD[2]); rect(11, 23, 45, 1, WOOD[4]); });
    part(() => { rect(11, 41, 45, 3, WOOD[2]); rect(11, 41, 45, 1, WOOD[4]); });
    part(() => poly([[34, 6], [61, 17], [60, 21], [34, 12], [7, 21], [6, 17]], ROOF));
    part(() => poly([[34, 13], [54, 19], [13, 19]], WOOD));
    part(() => { path([[34, 6], [60, 17]], ROOF[2]); path([[34, 5], [6, 16]], ROOF[3]); rect(31, 4, 7, 3, "#c89440"); rect(31, 4, 7, 1, "#ffe08a"); });
    for (let x = 12; x < 60; x += 6) seg(x < 34 ? x : x, 18 - Math.round(Math.max(0, 22 - Math.abs(x - 34)) * 0.36), x, 20 - Math.round(Math.max(0, 22 - Math.abs(x - 34)) * 0.3), ROOF[0]);
    part(() => { rect(12, 18, 44, 3, WOOD[3]); rect(12, 20, 44, 1, WOOD[1]); });
    for (let i = 0; i < 4; i++) {
      ema(17 + i * 11, 2.6 * Math.sin(t * 2 - i * 0.9), 25, (i + 1) % 4);
      ema(17 + i * 11, 2.6 * Math.sin(t * 2 - i * 0.9 - 1.4), 43, (i + 3) % 4);
    }
    twinkle(f, 4, 34, 5);
    twinkle(f, 28, 10, 20);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return shrine_ema_hanging_rack_16bit;
},
function(){
const mendel_pea_pod_genetics_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const POD = ["#2c6a2c", "#3f8c34", "#62b23c", "#96d44e", "#c6ee78"];
  const YPOD = ["#9a6a14", "#c4901c", "#e6b628", "#f8d84c", "#fff09a"];
  const GREEN = ["#2a7428", "#46a032", "#72c83e", "#b4ec62", "#eaffb0"];
  const YELLOW = ["#b8700c", "#e09a14", "#f8c424", "#ffe25c", "#fff8c0"];
  function pea(x, y, r, col, lit) {
    const k = lit >= 0 && lit < 8 ? [1, 2, 2, 2, 1, 1, 0, 0][lit] : 0;
    part(() => {
      ell(x, y - k * 0.6, r + k * 0.6, r + k * 0.6, col);
      px(x - 2, y - 2 - k, W); px(x - 1, y - 2 - k, col[4]);
    });
    if (lit >= 0 && lit < 8) {
      star(x + r, y - r - 1, [1, 2, 3, 3, 2, 2, 1, 0][lit]);
      for (const a of [3.5, 4.3, 5.1]) glint(x + Math.cos(a) * (r + 3 + lit * 0.4), y + Math.sin(a) * (r + 3 + lit * 0.4), col[3]);
    }
  }
  function pod(cx, cy, hw, ramp, col, n, gap, r, lits) {
    part(() => poly([[cx - hw - 2, cy], [cx - hw + 3, cy - r - 1], [cx - 2, cy - r - 3], [cx + hw - 4, cy - r - 1], [cx + hw + 2, cy - 2], [cx, cy + 2]], [ramp[0], ramp[1]]));
    for (let i = 0; i < n; i++) pea(cx + (i - (n - 1) / 2) * gap, cy - 1, r, typeof col === "function" ? col(i) : col, lits(i));
    part(() => {
      poly([[cx - hw - 3, cy - 1], [cx - hw + 4, cy + 1], [cx, cy + 3], [cx + hw - 4, cy + 1], [cx + hw + 3, cy - 3], [cx + hw - 3, cy + 6], [cx + 3, cy + r + 4], [cx - 5, cy + r + 3], [cx - hw + 2, cy + 5]], ramp);
      path([[cx - hw, cy + 1], [cx - hw + 5, cy + 3], [cx, cy + 5], [cx + hw - 5, cy + 3], [cx + hw, cy]], ramp[4]);
    });
    part(() => { path([[cx + hw + 2, cy - 3], [cx + hw + 4, cy - 5], [cx + hw + 3, cy - 7]], POD[2]); rect(cx - hw - 4, cy - 2, 2, 2, POD[1]); });
  }
  function scene(f) {
    part(() => { rect(17, 22, 2, 7, "#8c8aa6"); rect(49, 22, 2, 7, "#8c8aa6"); rect(17, 28, 34, 2, "#b8b8d0"); rect(33, 29, 2, 10, "#b8b8d0"); px(33, 29, W); });
    part(() => poly([[30, 35], [38, 35], [34, 40]], ["#8c8aa6", "#d8d8ea"]));
    pod(19, 14, 9, POD, GREEN, 3, 7, 3.6, () => f);
    pod(47, 14, 9, YPOD, YELLOW, 3, 7, 3.6, () => f - 3);
    pod(34, 49, 20, POD, i => i === 3 ? YELLOW : GREEN, 4, 10, 5.6, i => f - 10 - i * 8);
    twinkle(f, 42, 14, 55, POD[4]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mendel_pea_pod_genetics_16bit;
},
function(){
const permafrost_ice_wedge_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const SOIL = ["#2a1516", "#3f2220", "#59322a", "#754636", "#8e5c42"];
  const ICE = ["#4a86c4", "#79b6e4", "#aedcf6", "#dcf4ff", "#ffffff"];
  function scene(f, t) {
    part(() => poly([[5, 22], [54, 22], [54, 61], [5, 61]], SOIL[2]));
    part(() => poly([[54, 22], [63, 14], [63, 52], [54, 61]], [SOIL[0], SOIL[1]]));
    for (let y = 24; y < 61; y++) for (let x = 6; x < 54; x++) {
      const v = y + Math.sin(x * 0.23) * 2.2;
      let c = v < 31 ? SOIL[3] : v < 43 ? SOIL[2] : v < 53 ? SOIL[1] : SOIL[0];
      const n = (x * 37 + y * 61 + (x * y) % 13) % 29;
      if (n === 0) c = SOIL[4]; else if (n === 3) c = SOIL[0];
      px(x, y, c);
    }
    for (const q of [[9, 35, 6], [11, 47, 8], [7, 55, 5], [43, 36, 8], [39, 50, 9], [45, 57, 6]]) {
      rect(q[0], q[1], q[2], 1, "#9cb4d0"); rect(q[0] + 2, q[1] + 1, q[2] - 2, 1, "#5c5878");
    }
    for (const q of [[10, 41], [48, 45], [17, 56], [50, 29], [42, 29]]) part(() => ell(q[0], q[1], 2.6, 1.8, ["#4c3c48", "#76646c", "#a08c8c"]), "#24121a");
    part(() => {
      poly([[5, 20], [14, 14], [63, 14], [54, 22], [5, 22]], ["#a8bcd4", "#cfe0ee", "#eef8ff"]);
      rect(5, 21, 50, 3, "#dcecf8"); seg(54, 22, 63, 14, "#dcecf8");
      for (let x = 7; x < 54; x += 5) rect(x, 23, 2, 1 + (x % 3), "#cfe4f4");
    });
    for (let i = 0; i < 9; i++) {
      const x = [8, 13, 18, 50, 55, 59, 46, 11, 57][i], y = [19, 16, 20, 18, 17, 15, 21, 21, 19][i];
      part(() => { seg(x, y, x - 1, y - 3, "#6e8c4c"); seg(x, y, x + 2, y - 2, "#a4a05c"); px(x - 1, y - 4, "#f4fbff"); }, "#3a3430");
    }
    part(() => {
      poly([[17, 17], [45, 17], [42, 25], [38, 33], [36, 45], [32, 58], [29, 45], [23, 32], [20, 24]], ICE[2]);
      poly([[18, 18], [28, 18], [29, 30], [32, 56], [29, 45], [23, 32], [20, 24]], ICE[3]);
      poly([[36, 18], [44, 18], [42, 25], [38, 33], [36, 45], [33, 56], [34, 36]], ICE[1]);
      path([[28, 19], [31, 29], [30, 40], [32, 55]], ICE[4]);
      path([[37, 20], [34, 33], [34, 44]], ICE[0]);
      path([[21, 25], [30, 31]], ICE[1]); path([[42, 24], [33, 27]], ICE[4]); path([[30, 40], [36, 37]], ICE[4]);
      path([[20, 19], [25, 30]], ICE[4]); rect(19, 17, 26, 2, ICE[4]);
      const s = 14 + ((f * 1.2) % 56);
      for (let y = 18; y < 56; y++) {
        const x = Math.round(s + 22 - y * 0.6);
        const half = (58 - y) * 0.34;
        if (Math.abs(x - 32) < half) { px(x, y, W); px(x + 1, y, ICE[3]); }
      }
    }, "#1c3a68");
    for (let i = 0; i < 12; i++) if ((f + i * 4) % 16 < 8) glint(8 + i * 4.6, 16 + (i * 5) % 6, W);
    twinkle(f, 2, 26, 24, ICE[2]);
    twinkle(f, 18, 37, 36, ICE[2]);
    twinkle(f, 33, 32, 49, ICE[2]);
    twinkle(f, 40, 56, 14, ICE[2]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return permafrost_ice_wedge_16bit;
},
function(){
const bg_patagonia_granite_spires_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const SKY = ["#1c2458", "#343a7c", "#6a4c90", "#b86088", "#ee8a72", "#ffc484"];
  const ROCK = ["#4a1830", "#7c2434", "#b83434", "#e4553a", "#ff8a50", "#ffc07c"];
  const dith = (x, y) => ((x & 1) * 2 + (y & 1) * 3) % 4 / 4;
  function inFrame(x, y) {
    if (x < 5 || x > 62 || y < 6 || y > 61) return false;
    const a = Math.min(x - 5, 62 - x), b = Math.min(y - 6, 61 - y);
    return a + b >= 3;
  }
  const PEAKS = [
    [[8, 40], [13, 27], [16, 18], [19, 16], [21, 23], [24, 29], [28, 40]],
    [[22, 40], [26, 28], [29, 17], [32, 10], [36, 9], [39, 18], [41, 28], [46, 40]],
    [[40, 40], [43, 29], [46, 20], [49, 15], [51, 19], [53, 17], [56, 28], [62, 40]]
  ];
  function ridge(p, x) {
    for (let i = 1; i < p.length; i++) if (x >= p[i - 1][0] && x <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
    return 99;
  }
  function color(x, y, f, t) {
    let c = SKY[Math.max(0, Math.min(5, Math.floor((y - 6) / 6 + dith(x, y))))];
    PEAKS.forEach((p, k) => {
      const top = ridge(p, x);
      if (y < top) return;
      const apex = [18, 34, 49][k], crack = apex + (y - p[3][1]) * 0.22 + Math.sin(y * 0.7 + k) * 1.6;
      const depth = (y - 9) / 31;
      let v = x < crack ? 4.6 - depth * 2.6 : 2.4 - depth * 2;
      if ((x * 3 + y * 2 + Math.floor(y / 4) * 5) % 11 === 0) v -= 1;
      if (y - top < 1.2 && x < crack + 2) v += 1.4;
      c = ROCK[Math.max(0, Math.min(5, Math.floor(v + dith(x, y) * 0.6)))];
    });
    const base1 = 39 + Math.sin(x * 0.31) * 1.5 + Math.sin(x * 0.11 + 1) * 1.5;
    if (y >= base1 - 2 && y < 43) c = y < base1 - 1 ? "#54487c" : (x + y) % 3 ? "#262450" : "#332c60";
    return c;
  }
  function scene(f, t) {
    for (let y = 6; y < 62; y++) for (let x = 5; x < 63; x++) {
      if (!inFrame(x, y)) continue;
      if (y < 43) { px(x, y, color(x, y, f, t)); continue; }
      const d = y - 43;
      const wave = Math.round(Math.sin(y * 1.3 - t * 2) * (0.6 + d / 12));
      let c = color(x + wave, Math.max(6, Math.round(42 - d * 1.75)), f, t);
      c = SKY.includes(c) ? (d < 6 ? "#4c4c90" : d < 12 ? "#303878" : "#1e2860") : ROCK.includes(c) ? ["#3c1c48", "#6a2850", "#94344c", "#b84850", "#d46a5c", "#e8906c"][ROCK.indexOf(c)] : "#1a1c44";
      if (d === 0) c = "#8c80b8";
      if ((y * 7 + 3) % 5 < 2 && (x + y * 13 + Math.floor(f / 2) * (y % 2 ? 1 : -1) + 96) % 24 < 4) c = d < 7 ? "#c89cc0" : "#5c6cb0";
      px(x, y, c);
    }
    const clouds = [[0, 15, 14], [24, 21, 11], [44, 12, 9]];
    for (const [x0, y0, w] of clouds) {
      const cx = ((x0 + f * 1.5) % 72) - 6;
      for (let j = 0; j < 3; j++) for (let i = -w / 2; i <= w / 2; i++) {
        const x = Math.round(cx + i + j * 2), y = y0 + j;
        if (Math.abs(i) > w / 2 - (j === 1 ? 0 : 3) || !inFrame(x, y)) continue;
        px(x, y, j === 0 ? "#ffd6c4" : j === 1 ? "#ff9c94" : "#c86890");
      }
    }
    for (const q of [[9, 9], [23, 8], [57, 10], [13, 13]]) if ((f + q[0]) % 24 < 16) px(q[0], q[1], "#e8ecff");
    for (const x of [8, 11, 14, 54, 58]) {
      const y = 39 + (x % 3);
      for (let j = 0; j < 5; j++) rect(x - (j >> 1), y + j - 2, (j >> 1) * 2 + 1, 1, "#141834");
    }
    twinkle(f, 6, 35, 10, "#ffc07c");
    twinkle(f, 30, 18, 17, "#ffc07c");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bg_patagonia_granite_spires_16bit;
},
function(){
const ui_fishing_tension_arc_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const GOLD = ["#8a5418", "#c08424", "#f0bc40", "#ffe488"];
  function arc(cx, cy, r0, r1, fn) {
    for (let y = Math.floor(cy - r1); y <= cy + 3; y++) for (let x = Math.floor(cx - r1); x <= cx + r1; x++) {
      const r = Math.hypot(x - cx, y - cy);
      if (r < r0 || r > r1) continue;
      let a = Math.atan2(cy - y, x - cx);
      if (a < -0.2 || (x < cx && a < 0)) { if (y > cy + 3) continue; a = x < cx ? Math.PI : 0; }
      px(x, y, fn(a, r));
    }
  }
  function scene(f, t) {
    const cx = 34, cy = 39;
    const sway = 0.2 * Math.sin(t * 3) + 0.07 * Math.sin(t * 8 + 1);
    part(() => arc(cx, cy, 16, 28.6, (a, r) => r > 27 ? GOLD[a > 1.9 ? 3 : 2] : r < 17.5 ? GOLD[1] : "#2c2448"));
    const ramp = [["#96182c", "#d8303c", "#ff6c5c"], ["#b85c10", "#f08c1c", "#ffc04c"], ["#b89010", "#f4cc24", "#fff074"], ["#1c7c3c", "#34b84c", "#84ec6c"]];
    arc(cx, cy, 18, 26.5, (a, r) => {
      const d = Math.abs(a - Math.PI / 2) / (Math.PI / 2);
      const z = d < 0.3 ? 3 : d < 0.55 ? 2 : d < 0.77 ? 1 : 0;
      const seam = Math.abs(a / (Math.PI / 12) - Math.round(a / (Math.PI / 12))) * (Math.PI / 12) * r < 0.6;
      let k = r > 24 ? 2 : r > 20 ? 1 : 0;
      if (seam) return "#2c2448";
      if (z === 3 && f % 24 < 12 && r > 22 && r <= 24) k = 2;
      return ramp[z][k];
    });
    for (let y = 48; y <= 60; y++) for (let x = 8; x <= 60; x++) {
      const u = (x - cx) / 23, v = (y - 54) / 6.4, d = u * u + v * v;
      if (d > 1) continue;
      let c = y < 52 ? "#2c6cb0" : y < 57 ? "#215694" : "#1a427c";
      for (let k = 0; k < 2; k++) {
        const p = ((f + k * 12) % 24) / 24, q = Math.sqrt((x - cx) * (x - cx) / 500 + (y - 53) * (y - 53) / 34);
        if (Math.abs(q - p) < (p < 0.6 ? 0.09 : 0.05)) c = p < 0.5 ? "#c8f6ff" : "#68c4ec";
      }
      px(x, y, c);
    }
    const a = Math.PI / 2 - sway, ux = Math.cos(a), uy = -Math.sin(a), nx = -uy, ny = ux;
    const P = (r, s) => [cx + ux * r + nx * s, cy + uy * r + ny * s];
    part(() => cap(cx, cy, ...P(14, 0), 1.6, 0.8, ["#8c94b4", "#dce4f4", "#ffffff"]));
    const wag = Math.sin(t * 6) * 2;
    part(() => {
      poly([P(25.5, 0), P(22, 4.5), P(18, 3.5), P(13, 1), P(13, -1), P(18, -3.5), P(23, -4.5)], ["#a8bcdc", "#dce8fa", "#ffffff"]);
      poly([P(14, 0), P(9, 5 + wag), P(11, wag * 0.4), P(9, -5 + wag)], ["#a8bcdc", "#e8f2ff"]);
      px(...P(23, -2), K); px(...P(23, -1), K);
      seg(...P(20, -3), ...P(20, 2), "#8ca0c8");
    });
    part(() => { ell(cx, cy, 5, 5, GOLD); ell(cx, cy, 2, 2, "#5a3418"); px(cx - 1, cy - 1, W); });
    part(() => { const b = Math.round(Math.sin(t * 2)); ell(cx - 14, 50 + b, 2.5, 2.5, ["#b81c30", "#ec3c40", "#ff8c7c"]); rect(cx - 16, 51 + b, 5, 2, "#f4f6ff"); px(cx - 14, 46 + b, "#e8c050"); px(cx - 14, 47 + b, "#e8c050"); });
    twinkle(f, 10, 16, 20);
    twinkle(f, 34, 53, 24);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ui_fishing_tension_arc_16bit;
}
]);
