window.pixelBatch("8111-16bit",[
function(){
const animal_blue_glaucus_slug_16bit = (() => {
  const N = 72, OX = 1, OY = 3;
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
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]]);
    }
    return out;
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

  const BLUE = ["#101a5c", "#1c2f94", "#2754cc", "#3e86ee", "#7cc4ff"];
  const SILVER = ["#7884b0", "#aebcdc", "#d8e4f6", "#f6fbff"];
  function art(t) {
    const ph = t * Math.PI / 24;
    const spine = (y) => 34 + Math.sin(y * 0.09 - ph) * 2.2 * Math.max(0, (y - 14) / 30);
    const fans = [
      { y: 21, len: 18, base: 0.12, n: 9, spread: 1.55 },
      { y: 36, len: 15, base: 0.32, n: 7, spread: 1.35 },
      { y: 47, len: 11, base: 0.6, n: 5, spread: 1.1 }
    ];
    fans.forEach((fan, k) => {
      const flap = Math.sin(ph * 2 - k * 1.3) * 0.2;
      for (const side of [-1, 1]) {
        const rootX = spine(fan.y) + side * 8, rootY = fan.y;
        part(() => {
          line(spine(fan.y) + side * 3, rootY, rootX, rootY, BLUE[2], 5 - k);
          for (let i = 0; i < fan.n; i++) {
            const u = i / (fan.n - 1) - 0.5;
            const a = fan.base + u * fan.spread + flap * (1 + u);
            const len = fan.len * (1 - Math.abs(u) * 0.45);
            const curl = Math.sin(ph * 2 - k * 1.3 - 0.9) * 2;
            const ex = rootX + side * Math.cos(a) * len, ey = rootY + Math.sin(a) * len + curl;
            const mx = rootX + side * Math.cos(a) * len * 0.55, my = rootY + Math.sin(a) * len * 0.55;
            const pts = bez([rootX, rootY], [mx, my], [ex, ey], 16);
            path(pts.slice(0, 9), i % 2 ? SILVER[2] : BLUE[3], 2);
            path(pts.slice(8, 14), i % 2 ? BLUE[3] : BLUE[2], 2);
            path(pts.slice(13), BLUE[1]);
            px(mx, my, SILVER[3]);
          }
          oval(rootX, rootY, 3 - k * 0.5, 3 - k * 0.5, ball(rootX, rootY, 4, 4, [BLUE[2], BLUE[3], BLUE[4], SILVER[3]]));
        }, BLUE[0]);
      }
    });
    part(() => {
      for (let y = 8; y <= 62; y++) {
        const w = y < 18 ? 4 + Math.sqrt(Math.max(0, y - 8)) * 1.2 : y < 34 ? 7.6 : Math.max(0.3, 7.6 - (y - 34) * 0.27);
        const c = spine(y);
        for (let x = Math.ceil(c - w); x <= c + w; x++) {
          const u = (x - c) / Math.max(1, w);
          let color;
          if (Math.abs(u) < 0.22) color = u < 0 ? SILVER[3] : SILVER[2];
          else if (Math.abs(u) < 0.5) color = u < 0 ? BLUE[2] : BLUE[1];
          else if (Math.abs(u) < 0.76) color = u < 0 ? SILVER[2] : SILVER[1];
          else color = u < 0 ? BLUE[3] : BLUE[1];
          px(x, y, color);
        }
      }
    }, BLUE[0]);
    part(() => {
      for (const side of [-1, 1]) {
        const c = Math.round(spine(10));
        path([[c + side * 3, 10], [c + side * 5, 7], [c + side * 6, 5 + Math.round(Math.sin(ph * 2 + side))]], BLUE[3], 2);
      }
    }, BLUE[0]);
    const hx = Math.round(spine(15));
    part(() => {
      const blink = t >= 34 && t < 36;
      for (const x of [hx - 4, hx + 3]) {
        if (blink) rect(x - 1, 15, 4, 1, K);
        else { rect(x, 13, 2, 4, K); px(x, 14, W); }
      }
      rect(hx - 6, 17, 2, 1, "#ff8fb4"); rect(hx + 6, 17, 2, 1, "#ff8fb4");
      path([[hx - 1, 18], [hx, 19], [hx + 1, 18]], K);
    }, null);
    for (const [x, y, o] of [[9, 56, 0], [58, 60, 20], [54, 8, 34]]) {
      const a = (t + o) % 48;
      if (a < 24) part(() => {
        const by = y - a * 0.25;
        px(x - 1, by, "#c8f2ff"); px(x + 1, by, "#7cc4ff"); px(x, by - 1, "#c8f2ff"); px(x, by + 1, "#7cc4ff");
      }, null);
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
return animal_blue_glaucus_slug_16bit;
},
function(){
const food_tamago_kake_gohan_16bit = (() => {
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
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]]);
    }
    return out;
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
  function hash(a, b) {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  const PORC = ["#101c58", "#1b3186", "#2b4db4", "#4a76da", "#86aef2"];
  function art(t) {
    part(() => {
      poly([[23, 57], [45, 57], [43, 63], [25, 63]], tube(23, 45, PORC));
    });
    part(() => {
      scan(5, 39, 63, 60, (x, y) => {
        const u = (x - 34) / 29;
        if (Math.abs(u) > 1) return null;
        const bottom = 40 + 19 * Math.sqrt(1 - Math.pow(Math.abs(u), 2.4));
        if (y > bottom) return null;
        const light = Math.max(0, Math.cos((u + 0.4) * 1.2));
        const wrap = Math.asin(u) * 17;
        const cx = ((wrap % 10) + 10) % 10 - 5, cy = y - 54;
        const rr = Math.hypot(cx, cy);
        if (y > 46 && y < 55 && ((rr > 2.4 && rr < 3.6) || (rr > 5.2 && rr < 6.4)) && cy <= 0) return light > 0.5 ? "#f4f8ff" : "#aebcdc";
        if (y === 56) return light > 0.5 ? "#f4f8ff" : "#aebcdc";
        return pick(PORC, light * 0.95, x, y, 0.6);
      });
    });
    part(() => oval(34, 39, 29, 8, (x, y) => y < 39 ? "#1b3186" : x < 40 ? "#f4f8ff" : "#c4d2ee"));
    part(() => {
      oval(34, 38, 26, 6, "#e4e0ee");
      scan(9, 17, 59, 44, (x, y) => {
        const u = (x - 34) / 25;
        if (Math.abs(u) > 1) return null;
        const top = 38 - 17 * Math.pow(1 - u * u, 0.62) + (hash(x >> 1, 3) > 0.5 ? 0 : 1);
        const bot = 38 + 6 * Math.sqrt(1 - u * u) - 1;
        if (y < top || y > bot) return null;
        const gx = Math.floor((x + (y >> 1) % 2 * 2) / 3), gy = Math.floor(y / 2);
        const h = hash(gx, gy);
        const l = 0.82 - u * 0.3 - (y - 26) / 70;
        if (h > 0.8 && (x + y) % 2) return "#c9c2da";
        if (y === Math.ceil(top)) return "#ffffff";
        return l > 0.72 ? (h > 0.4 ? "#ffffff" : "#fbf6ee") : l > 0.5 ? (h > 0.3 ? "#f6f1ea" : "#e4deea") : (h > 0.4 ? "#ded8e8" : "#c9c2da");
      });
    });
    const j = [0, 0, 0, 0, 1, 2, -1, -1, 1, 1, 0, 0, 0, 0, 0, 0][t % 16];
    part(() => {
      oval(34, 29, 15, 6.5, "#fff2c0");
      oval(26, 31, 6, 3, "#fff2c0"); oval(43, 30, 5, 3, "#fff2c0");
      path([[24, 28], [28, 25], [33, 24]], "#ffffff");
      path([[41, 33], [46, 31]], "#e8c86a");
      path([[27, 34], [34, 35]], "#e8c86a");
    }, "#d8b860");
    const rx = 10 + j, ry = 8 - j * 0.8;
    const cy = 29 - ry * 0.45;
    part(() => {
      oval(34, cy, rx, ry, ball(34, cy, rx + 0.5, ry + 0.5, ["#c2480a", "#e86a08", "#fb8c08", "#ffa818", "#ffc838", "#ffe47a"]));
      oval(34 - rx * 0.42, cy - ry * 0.42, 2.4, 1.5, "#fff6c8");
      rect(34 - rx * 0.42 - 1, cy - ry * 0.42 - 1, 2, 1, W);
      px(34 - rx * 0.7, cy + 1, "#fff6c8");
      path(bez([34 + rx * 0.3, cy + ry * 0.72], [34 + rx * 0.75, cy + ry * 0.55], [34 + rx * 0.82, cy + ry * 0.1]), "#ffc838");
    }, "#8a2c08");
    part(() => {
      for (const [sx, s] of [[13, 0], [51, 2], [56, 4]]) {
        for (let k = 0; k < 17; k++) {
          if ((k - Math.floor(t / 2) + s * 3 + 48) % 12 >= 8) continue;
          const x = sx + Math.sin(k * 0.45 - t * Math.PI / 12 + s) * 2.2;
          const y = (s === 4 ? 26 : 24) - k;
          px(x, y, "#f4f6ff"); if (k < 11) px(x + 1, y, "#d4d8f0");
        }
      }
    }, "#968db3");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_tamago_kake_gohan_16bit;
},
function(){
const phlebotomy_arm_cushion_16bit = (() => {
  const N = 68, OX = 1, OY = -6;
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
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]]);
    }
    return out;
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }

  const VINYL = ["#1e5a8c", "#2e84b8", "#4aaedc", "#74d0ee", "#a6e8fa", "#e0faff"];
  function art(t) {
    const dip = 5 + pulse(t, 6, 18, 28, 42) * 5;
    const bulge = pulse(t, 6, 18, 28, 42) * 1.4;
    const top = (x) => 22 - bulge * Math.pow(Math.abs(x - 34) / 24, 2) + dip * Math.exp(-Math.pow((x - 36) / 11, 2));
    const bot = (x) => 49 + bulge * 0.5 - Math.pow((x - 34) / 28, 4) * 2;
    part(() => oval(35, 54, 27, 4, "#b4aac8"), null);
    part(() => {
      scan(10, 16, 57, 54, (x, y) => {
        const a = top(x), b = bot(x);
        if (y < a || y > b) return null;
        const v = (y - a) / (b - a);
        const slope = (top(x + 2) - top(x - 2)) / 4;
        let l = 0.86 - Math.pow(Math.abs(v - 0.24), 1.3) * 1.05 - (x - 34) / 150;
        l += slope * 0.22 * Math.max(0, 1 - v * 2.2);
        return pick(VINYL, l, x, y, 0.45);
      });
      path(bez([13, 33], [34, 33 + dip * 1.1], [55, 32]), "#1e5a8c");
      for (let x = 14; x < 55; x += 3) {
        const s = (x - 13) / 42;
        const y = 33 * (1 - s) * (1 - s) + 2 * s * (1 - s) * (33 + dip * 1.1) + 32 * s * s;
        px(x, y + 2, "#e0faff");
      }
      const gy = top(24) + 4;
      path([[17, top(17) + 4], [21, top(21) + 3], [26, gy]], "#e0faff");
      path([[46, top(46) + 3], [51, top(51) + 3]], "#a6e8fa");
    }, "#12304e");
    part(() => {
      oval(55, 36, 6, 13.5 + bulge * 0.6, ball(52, 32, 10, 18, ["#1e5a8c", "#2e84b8", "#4aaedc", "#74d0ee"]));
    }, "#12304e");
    part(() => {
      oval(11, 36, 7, 13.5 + bulge * 0.6, ball(9, 31, 11, 19, ["#2e84b8", "#4aaedc", "#74d0ee", "#a6e8fa", "#e0faff"]));
    }, "#12304e");
    part(() => {
      for (let k = 0; k < 40; k++) {
        const a = k * Math.PI / 20;
        px(11 + Math.cos(a) * 4.6, 36 + Math.sin(a) * 10.5, "#2e84b8");
      }
      oval(11, 36, 1.5, 2, "#1e5a8c"); px(10, 35, "#e0faff");
    }, null);
    part(() => {
      poly([[41, 43], [49, 43], [49, 52], [41, 52]], "#f6faff");
      rect(41, 50, 8, 2, "#c4d2ee");
      rect(43, 45, 4, 1, "#4a76da"); rect(43, 47, 4, 1, "#a9b0cc");
    });
    const s = (t + 24) % 48;
    if (s < 8) star(20, 24, [1, 2, 3, 3, 2, 2, 1, 1][s], "#e0faff", "#2e84b8");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return phlebotomy_arm_cushion_16bit;
},
function(){
const magnetic_wood_knife_bar_16bit = (() => {
  const N = 72, OX = 2, OY = 2;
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

  const WAL = ["#2c140e", "#4a2416", "#6e3a20", "#94552c", "#c07c40"];
  const STEEL = ["#5c6484", "#8b93b4", "#b9c4dc", "#dfe8f6", "#ffffff"];
  function knife(cx, top, w, kind, t, delay, handleY) {
    const left = cx - Math.floor(w / 2), right = left + w - 1;
    let shape;
    if (kind === 0) shape = [[left, top + 16], [left + 1, top + 9], [left + 4, top + 3], [right, top], [right, handleY], [left, handleY - 1]];
    else if (kind === 1) shape = [[left, top + 6], [left + 2, top + 2], [left + 5, top], [right, top + 1], [right, handleY], [left, handleY]];
    else shape = [[left, top + 10], [left + 2, top + 4], [right, top], [right, handleY], [left, handleY]];
    const sheen = ((t - delay + 48) % 48) * 3.2;
    part(() => {
      poly(shape, (x, y) => {
        const d = (x - left) * 1.2 + (y - top) - sheen + 6;
        if (d >= 0 && d < 5) return d >= 1 && d < 4 ? "#ffffff" : "#eaf6ff";
        if (x <= left + 1) return STEEL[4];
        if (x === left + 2) return STEEL[1];
        if (x >= right - 1) return STEEL[1];
        return x < cx + 1 ? STEEL[3] : STEEL[2];
      });
      rect(left, handleY - 1, w, 2, "#6d6890");
    }, "#262038");
    const hw = Math.min(7, w), hx = cx - Math.floor(hw / 2) + 1;
    part(() => {
      scan(hx, handleY + 2, hx + hw - 1, 62, (x, y) => {
        if (y > 60 && (x === hx || x === hx + hw - 1)) return null;
        return x === hx ? "#8a849c" : x === hx + 1 ? "#5a5270" : x >= hx + hw - 2 ? "#1c1628" : "#3a3350";
      });
      const mx = hx + Math.floor(hw / 2);
      for (let y = handleY + 6; y < 60; y += 5) { rect(mx - 1, y, 2, 2, "#dfe8f6"); px(mx, y + 1, "#8b93b4"); }
      rect(hx, handleY + 1, hw, 3, "#b9c4dc"); px(hx + 1, handleY + 1, W); rect(hx, handleY + 3, hw, 1, "#5c6484");
    });
  }
  function art(t) {
    part(() => {
      scan(4, 23, 63, 37, (x, y) => {
        if ((x === 4 || x === 63) && (y === 23 || y === 37)) return null;
        if (y === 23) return WAL[4];
        if (y === 24) return WAL[3];
        if (y >= 34) return y === 34 ? WAL[1] : WAL[0];
        const g = y + Math.round(Math.sin(x * 0.19 + y * 0.5) * 1.8 + Math.sin(x * 0.07) * 2);
        return g % 4 === 0 ? WAL[1] : g % 4 === 1 ? WAL[3] : WAL[2];
      });
      for (const x of [7, 60]) { rect(x, 29, 2, 2, "#dfe8f6"); px(x + 1, 30, "#5c6484"); }
    });
    knife(17, 4, 11, 0, t, 0, 42);
    knife(35, 10, 10, 1, t, 9, 43);
    knife(51, 17, 7, 2, t, 18, 43);
    const s = [1, 2, 3, 4, 3, 2, 1];
    if (t >= 10 && t < 17) star(21, 8, s[t - 10], "#dfe8f6", "#5c6484");
    if (t >= 19 && t < 26) star(38, 13, s[t - 19], "#dfe8f6", "#5c6484");
    if (t >= 28 && t < 35) star(53, 20, s[t - 28], "#dfe8f6", "#5c6484");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return magnetic_wood_knife_bar_16bit;
},
function(){
const fx_ink_brush_enso_16bit = (() => {
  const N = 68, OX = 0, OY = -1;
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
  function hash(a, b) {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function art(t) {
    const u = (t + 26) % 48;
    const q = Math.min(1, u / 17);
    const head = Math.max(0.04, q * q * (3 - 2 * q));
    const fade = u > 37 ? (u - 37) / 11 : 0;
    const cx = 33, cy = 34, start = 1.95, span = Math.PI * 1.86;
    const radius = (p) => 22.5 + Math.sin(p * 5.2 + 0.6) * 1.1 - p * 1.2;
    part(() => {
      scan(3, 3, 64, 64, (x, y) => {
        const a = Math.atan2(y - cy, x - cx);
        let p = ((a - start) % (Math.PI * 2) + Math.PI * 4) % (Math.PI * 2) / span;
        const r = Math.hypot(x - cx, y - cy);
        if (p > 1.04) p = 0;
        const R = radius(p), d = r - R;
        const width = p < 0.08 ? 9.5 : 9.5 - p * 5.6 + Math.sin(p * 11) * 0.6;
        if (Math.abs(d) > width / 2 || p > head) return null;
        const lane = Math.floor(d + 8);
        if (p > 0.5 && hash(lane, 7) < (p - 0.45) * 1.2 && hash(lane, Math.floor(p * 9)) > 0.3) return null;
        if (Math.abs(d) > width / 2 - 1 && hash(x, y) > 0.82) return null;
        if (fade && hash(x + 3, y + 9) < fade * 0.92) return null;
        if (hash(lane, 3) > 0.74 && p > 0.12) return p > 0.6 ? "#7a6c92" : "#4a3e60";
        if (d < -width / 2 + 2 && p < 0.6) return "#35294a";
        return hash(lane, 11) > 0.6 ? "#241a32" : "#140e1e";
      });
      const a0 = start, r0 = radius(0);
      if (fade < 0.7) oval(cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0, 5, 4.4, "#140e1e");
    }, "#b7aec8");
    const burst = u >= 15 ? u - 15 : -1;
    part(() => {
      const drops = [[5.6, 29, 2], [4.3, 28, 1], [0.35, 28.5, 2], [1.15, 28, 1], [2.7, 29, 1], [3.5, 28, 2], [5.0, 30, 1], [0.95, 30, 1]];
      drops.forEach(([a, r, s], i) => {
        if (burst < 0 || burst > 24 + i) return;
        const rr = Math.min(r, radius(0.5) + 2 + burst * 1.6);
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const size = burst > 18 ? s - 1 : s;
        if (size <= 0) px(x, y, "#241a32");
        else { oval(x, y, size * 0.8, size * 0.8, "#1c1428"); px(x - 0.5, y - 0.5, "#5a4c74"); }
      });
      if (u < 6) for (let i = 0; i < 5; i++) {
        const a = start - 0.9 + i * 0.45;
        px(cx + Math.cos(a) * (27 + u * 0.4), cy + Math.sin(a) * (27 + u * 0.4), "#1c1428");
      }
    }, "#b7aec8");
    if (u < 19) {
      const a = start + span * head, R = radius(head);
      const hx = cx + Math.cos(a) * R, hy = cy + Math.sin(a) * R;
      const dx = (cx + 6 - hx), dy = (cy - 12 - hy), len = Math.hypot(dx, dy) || 1;
      const vx = dx / len, vy = dy / len;
      const at = (s) => [hx + vx * s, hy + vy * s];
      part(() => {
        line(...at(0), ...at(3), "#140e1e", 3);
        line(...at(3), ...at(6), "#3a2e4e", 5);
        line(...at(8), ...at(17), "#c98a3c", 3);
        line(...at(8), ...at(17), "#f0bc66");
        line(...at(7), ...at(8), "#dfe8f6", 3);
      }, "#6a5a7a");
    }
    part(() => {
      rect(53, 53, 9, 9, "#d8303a");
      rect(54, 54, 7, 1, "#ffd8d0"); rect(54, 54, 1, 7, "#ffd8d0");
      rect(56, 56, 4, 1, "#ffd8d0"); rect(58, 56, 1, 5, "#ffd8d0"); rect(56, 59, 2, 1, "#ffd8d0");
    }, "#6a1022");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_ink_brush_enso_16bit;
},
function(){
const venetian_glass_furnace_16bit = (() => {
  const N = 68, OX = 2, OY = 0;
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
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function hash(a, b) {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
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

  const BRICK = ["#6e2420", "#943326", "#b8482c", "#d26538", "#e8874c"];
  function bricks(x0, y0, x1, y1, shade) {
    return (x, y) => {
      const row = Math.floor((y - y0) / 4);
      const col = Math.floor((x + (row % 2) * 4) / 8);
      if ((y - y0) % 4 === 3 || (x + (row % 2) * 4) % 8 === 0) return shade ? "#8a5a50" : "#e8c49a";
      const h = hash(col, row);
      let k = h > 0.7 ? 3 : h > 0.25 ? 2 : 1;
      if (shade) k -= 1;
      if ((y - y0) % 4 === 0) k += 1;
      return BRICK[Math.max(0, Math.min(4, k))];
    };
  }
  function art(t) {
    const beat = (wave(t, 24) + 1) / 2;
    part(() => {
      for (let k = 0; k < 3; k++) {
        const a = (t + k * 16) % 48;
        const x = 51 - a * 0.28 + Math.sin(a * 0.3) * 1.5, y = 9 - a * 0.06;
        const r = 1.6 + Math.sin(Math.PI * a / 48) * 2.6;
        oval(x, Math.max(y, r + 2), r, r * 0.8, ball(x, y, r + 1, r + 1, ["#b9b4cc", "#dcd8e8", "#f4f2fa", "#ffffff"]));
      }
    }, "#8a84a4");
    part(() => {
      rect(46, 13, 10, 25, bricks(46, 13, 55, 37, false));
      rect(53, 13, 3, 25, bricks(46, 13, 55, 37, true));
      rect(44, 11, 14, 3, "#d8c0a4"); rect(44, 13, 14, 1, "#9a7a6a"); rect(44, 11, 14, 1, "#f4e4cc");
    });
    part(() => {
      poly([[6, 32], [30, 15], [56, 32], [56, 61], [6, 61]], bricks(6, 16, 56, 61, false));
      scan(47, 33, 56, 61, bricks(6, 16, 56, 61, true));
    });
    part(() => {
      poly([[3, 32], [29, 13], [33, 13], [60, 32], [57, 36], [31, 18], [6, 36]], (x, y) => {
        const d = y - (x < 31 ? 13 + (31 - x) * 0.73 : 13 + (x - 31) * 0.69);
        return (x + Math.floor(y / 2)) % 4 === 0 ? "#7a2a1c" : d < 2 ? "#f08a48" : x < 31 ? "#d85a30" : "#a83c28";
      });
    });
    part(() => {
      oval(31, 25, 3.6, 3.6, "#e8c49a");
      oval(31, 25, 2, 2, beat > 0.5 ? "#ffd23f" : "#f48a20");
      line(31, 23, 31, 27, "#5a2418");
    });
    const inArch = (x, y, m) => y <= 58 && y >= 30 - m && Math.abs(x - 28) <= 14 + m && (y >= 44 || Math.hypot(x - 28, y - 44) <= 14 + m);
    part(() => {
      scan(12, 27, 44, 60, (x, y) => {
        if (!inArch(x, y, 2)) return null;
        const stone = Math.floor((Math.atan2(y - 44, x - 28) + 4) * 4.5) % 2;
        return inArch(x, y, 0) ? "#3a1420" : y < 44 ? (stone ? "#f4e4cc" : "#d0a880") : "#d8b894";
      });
      scan(14, 30, 42, 58, (x, y) => {
        if (!inArch(x, y, -1)) return null;
        const g = 1 - Math.hypot((x - 28) / 17, (y - 52) / 22) + beat * 0.14;
        return pick(["#3a1018", "#5e141c", "#8f1c1c", "#c8321a", "#ee5a14"], g, x, y, 1);
      });
    });
    part(() => {
      oval(28, 52, 9, 7, "#8a5048");
      oval(28, 53, 6, 5, "#2a0c14");
      for (let x = 23; x <= 33; x++) {
        const h = 3 + Math.abs(Math.sin(x * 1.7 + t * Math.PI / 4)) * 4 + Math.abs(Math.sin(x * 0.9 - t * Math.PI / 6)) * 3 - Math.abs(x - 28) * 0.55;
        for (let j = 0; j < h; j++) px(x, 57 - j, j < h * 0.35 ? "#fff29a" : j < h * 0.65 ? "#ffb01c" : "#f0401c");
      }
    }, "#6e2420");
    part(() => {
      line(15, 45, 26, 51, "#c4cde2");
      oval(27, 51, 2.6, 2.6, ball(27, 51, 3, 3, ["#ee5a14", "#ffb01c", "#fff29a", "#ffffff"]));
      line(28, 31, 28, 38, "#5a2418"); line(15, 43, 41, 43, "#5a2418");
    }, null);
    part(() => rect(4, 59, 56, 4, (x, y) => y === 59 ? "#e4d4c0" : (x % 11 === 0 ? "#8a7a84" : "#b4a4a4")));
    part(() => { poly([[47, 46], [49, 49], [52, 53], [50, 58], [46, 58], [45, 53], [47, 49]], tube(45, 52, ["#0e5a8a", "#1c90c8", "#54c8ee", "#c8f4ff"])); rect(47, 45, 3, 2, "#54c8ee"); px(47, 52, W); px(47, 54, W); });
    part(() => { oval(56, 54, 3.6, 4.4, ball(56, 54, 5, 5, ["#5a1a70", "#8c34a8", "#c468dc", "#f4c0ff"])); rect(55, 48, 3, 3, "#c468dc"); px(54, 52, W); });
    const s = t % 24;
    if (s < 6) star(s < 24 && t < 24 ? 48 : 55, t < 24 ? 49 : 52, [1, 2, 3, 2, 1, 1][s], "#c8f4ff", null);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return venetian_glass_furnace_16bit;
},
function(){
const amber_butterfly_fans_16bit = (() => {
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
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }

  const AMBER = ["#7a2c06", "#ac4a06", "#da7208", "#f89e10", "#ffc62c", "#ffe678"];
  function fan(side, open, glow, t) {
    const px0 = 34 + side, py0 = 51;
    const span = 0.98 + open * 0.48, from = 0.03;
    const profile = [[0, 30], [0.1, 39], [0.25, 40], [0.42, 36], [0.55, 22], [0.62, 18], [0.72, 29], [0.86, 29], [1, 17]];
    const reach = (s) => {
      for (let i = 1; i < profile.length; i++) {
        if (s <= profile[i][0]) {
          const a = profile[i - 1], b = profile[i];
          return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]);
        }
      }
      return 21;
    };
    const info = (x, y) => {
      const dx = (x - px0) * side, dy = py0 - y;
      const a = Math.atan2(dx, dy);
      const s = (a - from) / span;
      const r = Math.hypot(dx, dy);
      if (s < 0 || s > 1) return null;
      const R = reach(s) * (0.93 + open * 0.07) - (s * 14 % 1 < 0.18 ? 1 : 0);
      if (r > R || r < 5) return null;
      return { s, r, R };
    };
    part(() => {
      scan(3, 8, 64, 58, (x, y) => {
        const f = info(x, y);
        if (!f) return null;
        const { s, r, R } = f;
        if (r > R - 1.6) return "#c87a0c";
        if (r > R - 4.6) {
          const k = (s * span * R) % 5;
          return k > 1.4 && k < 3.2 && r > R - 3.8 && r < R - 2 ? "#fff6c8" : "#5a2008";
        }
        const rib = Math.abs(((s * 6.4 + 0.5) % 1) - 0.5) * span / 6.4 * r;
        if (rib < 0.6 || Math.abs(s - 0.59) * span * r < 1) return "#8a3404";
        const vein = Math.abs(r - (R * 0.56 + Math.sin(s * 40) * 1.5));
        if (vein < 0.8) return "#ac4a06";
        let l = 0.22 + (r / R) * 0.55 - (s - 0.3) * 0.16 + glow * 0.2;
        if (r < R * 0.56) l += 0.14;
        if (((s * 6.4 + 0.5) % 1) < 0.3) l += 0.2;
        return pick(AMBER, l, x, y, 0.7);
      });
      for (const s of [0.2, 0.34, 0.8]) {
        const a = from + s * span, r = reach(s) * 0.74;
        const x = px0 + side * Math.sin(a) * r, y = py0 - Math.cos(a) * r;
        oval(x, y, 1.6, 1.6, "#5a2008"); px(x, y, "#fff6c8");
      }
    }, "#3a1204");
  }
  function art(t) {
    const open = (1 - Math.cos(t * Math.PI / 12)) / 2;
    const glow = open > 0.75 ? 1 : open > 0.45 ? 0.4 : 0;
    fan(-1, open, glow, t);
    fan(1, open, glow, t);
    for (const side of [-1, 1]) {
      part(() => {
        line(34 - side * 7, 60, 34 + side * 5, 45, "#c87a0c", 3);
        line(34 - side * 7, 60, 34 + side * 5, 45, "#ffc62c");
        oval(34 - side * 7, 60, 2, 2, "#ffe678");
      }, "#3a1204");
    }
    part(() => { oval(34, 51, 2.6, 2.6, ball(34, 51, 3, 3, ["#0e5a5a", "#149a8c", "#50d0b8", "#d0fff0"])); }, "#3a1204");
    const sw = Math.round(wave(t, 24, -1) * 2);
    for (const side of [-1, 1]) {
      part(() => {
        const x = 34 - side * 9;
        line(34 - side * 7, 60, x + sw * 0.5 - side * 3, 58, "#d8303a");
        line(x + sw * 0.5 - side * 3, 58, x + sw - side * 5, 62, "#d8303a", 2);
      });
    }
    if (t >= 10 && t < 18) {
      const s = [1, 2, 3, 4, 4, 3, 2, 1][t - 10];
      star(14, 13, s, "#ffe678"); star(54, 10, s - 1, "#ffe678");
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
return amber_butterfly_fans_16bit;
},
function(){
const silver_dollar_lunaria_16bit = (() => {
  const N = 74, OX = 3, OY = 3;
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
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]]);
    }
    return out;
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
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }

  const TWIG = "#8a5a38";
  function art(t) {
    const sway = (k) => Math.round(wave(t, 48, -k * 0.8) * 1.8);
    const stem = bez([31, 63], [39, 40], [31, 9], 24);
    const discs = [
      [31, 13, 7, 9, 31, 13], [17, 19, 8, 8, 30, 27], [48, 18, 8, 9, 34, 28], [15, 37, 9, 9, 33, 40],
      [51, 35, 9, 9, 35, 40], [20, 52, 7, 7, 34, 51], [47, 51, 8, 7, 34, 54]
    ];
    part(() => {
      path(stem, TWIG, 2);
      discs.forEach(([x, y, rx, ry, ax, ay], k) => {
        if (k) path(bez([ax, ay + 3], [(ax + x) / 2, y - 4], [x + sway(k), y], 14), TWIG);
      });
    }, "#3a2018");
    discs.forEach(([bx, by, rx, ry], k) => {
      const x = bx + sway(k), y = by + Math.round(wave(t, 24, k * 1.7) * 0.7);
      const tilt = (bx - 34) / 70;
      part(() => {
        scan(x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1, (i, j) => {
          const u = (i - x + (j - y) * tilt) / rx, v = (j - y) / ry;
          const d = u * u + v * v;
          if (d > 1.02) return null;
          if (d > 0.72) return u + v < -0.2 ? "#e8d4b0" : u + v < 0.6 ? "#c4a880" : "#9a7c62";
          const band = (i + j - t * 1.34 - k * 9 + 640) % 32;
          if (band < 3) return "#ffffff";
          if (band < 6) return "#f4fcff";
          const s = u * 0.6 + v * 0.8;
          if (s < -0.45) return "#f6f8ff";
          if (s < -0.1) return (i + j) % 2 ? "#e2ecfa" : "#f6f8ff";
          if (s < 0.25) return "#d8dcf2";
          if (s < 0.5) return "#cfe8e4";
          return "#b8b4d6";
        });
        line(x - tilt * 2, y - ry + 1, x + tilt * 2, y + ry - 1, "#c0b4bc");
        for (const [dx, dy] of [[-0.42, -0.1], [0.34, 0.28], [-0.2, 0.46]]) {
          const sx = x + dx * rx, sy = y + dy * ry;
          rect(sx, sy, 2, 2, "#9a8a9a"); px(sx, sy, "#6e5a6e");
        }
        px(x, y - ry - 1, TWIG); px(x, y + ry, "#8a5a38");
      }, "#4a3448");
    });
    const phase = Math.floor(t / 12), f = t % 12;
    if (f < 7) {
      const d = discs[[0, 2, 3, 6][phase]];
      star(d[0] - d[2] * 0.4, d[1] - d[3] * 0.4, [1, 2, 3, 3, 2, 1, 1][f], "#cfe8ff", "#6d6890");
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
return silver_dollar_lunaria_16bit;
},
function(){
const mon_postage_stamp_bat_16bit = (() => {
  const N = 68, OX = -1, OY = -1;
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

  const TEAL = ["#064a54", "#0a7474", "#10a494", "#34d0b4", "#98f4d8"];
  function art(t) {
    const flap = Math.sin(t * Math.PI / 8 + 1.1);
    const bob = Math.round(-flap * 2);
    const ang = flap * 0.7;
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const W2 = 28, H = 30;
    for (const side of [-1, 1]) {
      part(() => {
        scan(side < 0 ? 4 : 34, 3, side < 0 ? 34 : 64, 64, (x, y) => {
          const u = (x - 34) * side / cs;
          if (u < 0 || u > W2) return null;
          const v = y - (19 + bob) + u * sn * 0.62;
          if (v < 0 || v > H) return null;
          const nv = ((v % 5) + 5) % 5 - 2.5, nu = ((u % 5) + 5) % 5 - 2.5;
          if (u > W2 - 2 && Math.hypot(u - W2, nv) < 2) return null;
          if (v < 2 && Math.hypot(v, nu) < 2) return null;
          if (v > H - 2 && Math.hypot(v - H, nu) < 2) return null;
          const lit = side < 0 ? (ang > 0.2 ? 1 : 0) : (ang < -0.2 ? 0 : -1);
          if (u < 3 || u > W2 - 5 || v < 4 || v > H - 4) {
            const k = (u < 3 ? 1 : v < 4 ? 3 : 2) + lit;
            return TEAL[Math.max(0, Math.min(4, k))];
          }
          if (u < 4 || u > W2 - 6 || v < 5 || v > H - 5) return TEAL[0];
          const paper = side < 0 ? "#fff4d8" : "#ecdcbc";
          const mx = side < 0 ? 13 : 12;
          if (side < 0) {
            if (Math.hypot(u - 16, v - 10) < 3.4) return "#f4783c";
            const hill = 20 - Math.max(0, 8 - Math.abs(u - mx));
            if (v > hill) return v < hill + 2 ? "#e8f4ff" : "#4a78b4";
          } else {
            const d = Math.hypot(u - 13, v - 15);
            if ((d > 6.2 && d < 7.6) || (d > 3 && d < 4.2)) return "#6a4a7a";
            if (d < 1.6) return "#6a4a7a";
            if (u > 16 && Math.abs(((v + Math.sin(u * 0.9 + t * Math.PI / 6) * 1.4) % 4) - 2) < 0.6 && v > 9 && v < 22) return "#6a4a7a";
          }
          return paper;
        });
      }, "#08303c");
    }
    const cy = 34 + bob * 1;
    part(() => {
      poly([[28, cy - 9], [27, cy - 20], [33, cy - 11]], TEAL[1]);
      poly([[40, cy - 9], [41, cy - 20], [35, cy - 11]], TEAL[1]);
      path([[28, cy - 16], [30, cy - 11]], "#ff8fb4"); path([[40, cy - 16], [38, cy - 11]], "#ff8fb4");
    }, "#08303c");
    part(() => {
      oval(34, cy, 7.5, 10, ball(34, cy, 9, 12, [TEAL[0], TEAL[1], TEAL[2], TEAL[3]]));
    }, "#08303c");
    part(() => {
      const blink = t >= 26 && t < 28;
      for (const x of [30, 38]) {
        if (blink) rect(x - 2, cy - 2, 5, 1, K);
        else {
          oval(x, cy - 3, 2.6, 3, "#ffe45c");
          rect(x - (x < 34 ? 0 : 1), cy - 4, 2, 4, K); px(x - 1, cy - 4, W);
        }
      }
      rect(31, cy + 3, 7, 2, "#5a1430"); px(32, cy + 3, W); px(36, cy + 3, W); px(32, cy + 4, W); px(36, cy + 4, W);
      rect(26, cy + 1, 2, 1, "#ff8fb4"); rect(41, cy + 1, 2, 1, "#ff8fb4");
    }, null);
    part(() => {
      rect(30, cy + 11, 2, 3, "#f4a83c"); rect(37, cy + 11, 2, 3, "#f4a83c");
      px(29, cy + 13, "#f4a83c"); px(39, cy + 13, "#f4a83c");
    }, "#5a2a10");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_postage_stamp_bat_16bit;
},
function(){
const woodpecker_skull_tongue_16bit = (() => {
  const N = 72, OX = 2, OY = 3;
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  const BONE = ["#8a6a5c", "#b89c84", "#dccab0", "#f4ead4", "#fffaf0"];
  function art(t) {
    const ext = pulse(t, 4, 10, 16, 24) * 8 + pulse(t, 26, 30, 34, 40) * 5;
    const jit = ext > 4 ? (t % 2 ? 1 : -1) : 0;
    const hy = [[16, 37], [26, 41], [36, 48], [46, 52], [55, 49], [61, 40], [62, 30], [58, 20], [50, 14], [40, 13], [32, 19], [27, 27]];
    const curve = [];
    for (let i = 0; i < hy.length - 1; i++) {
      const a = hy[Math.max(0, i - 1)], b = hy[i], c = hy[i + 1], d = hy[Math.min(hy.length - 1, i + 2)];
      for (let k = 0; k < 6; k++) {
        const s = k / 6;
        curve.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s * s + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * s * s * s)));
      }
    }
    curve.push(hy[hy.length - 1]);
    part(() => {
      poly([[30, 39], [8, 37], [31, 45], [40, 45], [46, 40]], (x, y) => y < 40 ? BONE[3] : y < 43 ? BONE[2] : BONE[1]);
    });
    part(() => {
      oval(43, 31, 15, 14, ball(43, 31, 17, 16, BONE, 0.5));
      poly([[34, 36], [52, 40], [46, 45], [36, 43]], BONE[2]);
    });
    part(() => {
      poly([[5, 36], [16, 31], [28, 24], [35, 23], [36, 36], [24, 37]], (x, y) => {
        const top = y - (36 - (x - 5) * 0.52);
        return top < 2 ? BONE[4] : y > 34 ? BONE[1] : top < 6 ? BONE[3] : BONE[2];
      });
      line(9, 36, 31, 34, BONE[1]);
      oval(28, 29, 2.4, 1.4, "#6a4a48");
    });
    part(() => {
      oval(41, 30, 7.5, 8, BONE[1]);
      oval(41, 30, 6, 6.5, "#2a1424");
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6 + 0.1;
        px(41 + Math.cos(a) * 4.4, 30 + Math.sin(a) * 4.8, k % 2 ? "#b89c84" : "#8a6a5c");
      }
      oval(41, 30, 2, 2, "#140a18"); px(39, 28, W); px(38, 29, W); px(39, 29, W);
      path([[52, 28], [54, 33], [51, 37]], BONE[1]);
      path([[44, 19], [50, 22], [54, 27]], BONE[4]);
    }, null);
    part(() => {
      path(curve, "#e8607a", 3);
    }, "#6a1c3c");
    part(() => {
      path(curve.map(([x, y]) => [x - 0.6, y - 0.8]), "#ffa8b4");
      for (let i = 4; i < curve.length; i += 6) px(curve[i][0], curve[i][1], "#c43c60");
      const g = (t * 2) % curve.length;
      rect(curve[g][0] - 1, curve[g][1] - 1, 2, 2, "#ffe0e4");
    }, null);
    if (ext > 0.3) {
      const tx = 9 - ext * 0.6, ty = 37 + jit * 0.6 + ext * 0.1;
      part(() => {
        path([[16, 37], [10, 38], [tx, ty]], "#f07488", 2);
        px(tx - 1, ty - 1, "#c43c60"); px(tx, ty - 1, "#ffa8b4"); px(tx + 1, ty + 2, "#c43c60"); px(tx + 3, ty + 2, "#c43c60");
      }, "#6a1c3c");
    } else {
      part(() => { path([[16, 37], [11, 38]], "#f07488", 2); }, "#6a1c3c");
    }
    if (ext > 5) part(() => {
      px(5, 29 + jit, "#ff8fa8"); px(6, 30 + jit, "#ff8fa8");
      px(5, 47 - jit, "#ff8fa8"); px(6, 46 - jit, "#ff8fa8");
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
return woodpecker_skull_tongue_16bit;
}
]);
