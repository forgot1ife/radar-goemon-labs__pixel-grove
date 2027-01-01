window.pixelBatch("9811-16bit",[
function(){
const gui_skull_danger_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1;
  }
  function paint(s, fill, edge = K, thick = 2) {
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2])), y1 = Math.min(N - 2, Math.ceil(s.b[3]));
    mask.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (s.p(x, y)) mask[y * N + x] = 1;
    }
    if (edge) {
      const e = rgb(edge);
      for (let y = Math.max(1, y0 - thick); y <= Math.min(N - 2, y1 + thick); y++) {
        for (let x = Math.max(1, x0 - thick); x <= Math.min(N - 2, x1 + thick); x++) {
          const i = y * N + x;
          if (mask[i]) continue;
          if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] || (thick > 1 &&
            (has(x - 2, y) || has(x + 2, y) || has(x, y - 2) || has(x, y + 2) ||
             has(x - 1, y - 1) || has(x + 1, y - 1) || has(x - 1, y + 1) || has(x + 1, y + 1)))) screen[i] = e;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[y * N + x]) continue;
        const c = typeof fill === "function" ? fill(x, y) : fill;
        if (c) screen[y * N + x] = rgb(c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) screen[y * N + x] = rgb(c);
  }
  function ell(cx, cy, rx, ry = rx) {
    const a = rx + 0.3, b = ry + 0.3;
    return { b: [cx - a, cy - b, cx + a, cy + b], p: (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 };
  }
  function poly(q) {
    const xs = q.map(v => v[0]), ys = q.map(v => v[1]);
    return {
      b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      p: (x, y) => {
        const px = x + 0.01, py = y + 0.013;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          const a = q[i], b = q[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        return inside;
      }
    };
  }
  function box(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return {
      b: [x, y, x1, y1],
      p: (i, j) => {
        if (i < x || i > x1 || j < y || j > y1) return false;
        const dx = Math.max(x + r - i, 0, i - (x1 - r)), dy = Math.max(y + r - j, 0, j - (y1 - r));
        return dx * dx + dy * dy <= r * r + r * 0.6;
      }
    };
  }
  function seg(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return {
      b: [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R],
      p: (x, y) => {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        return ex * ex + ey * ey <= w * w;
      }
    };
  }
  function uni(...list) {
    return {
      b: [Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])),
          Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3]))],
      p: (x, y) => list.some(s => s.p(x, y))
    };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function bevel(light, mid, dark, w = 2) {
    return (x, y) => {
      for (let k = 1; k <= w; k++) {
        if (!has(x - k, y) || !has(x, y - k)) return light;
        if (!has(x + k, y) || !has(x, y + k)) return dark;
      }
      return typeof mid === "function" ? mid(x, y) : mid;
    };
  }

  function octagon(a, b) {
    const c = 33.5;
    return poly([[c - b, c - a], [c + b, c - a], [c + a, c - b], [c + a, c + b], [c + b, c + a], [c - b, c + a], [c - a, c + b], [c - a, c - b]]);
  }
  function art(t) {
    const alert = t % 12 < 6;
    const dy = Math.round(2 * Math.sin(t / 24 * TAU));
    const red = alert ? ["#ffb4a0", "#ff3a3c", "#b00c28"] : ["#ef6a5c", "#c81a2c", "#74081c"];
    paint(octagon(26.5, 11.5), bevel(red[0], (x, y) => pick([red[1], red[1], red[2]], (x + y - 24) / 92, x, y), red[2], 2));
    paint(octagon(20.5, 8.8), (x, y) => {
      if (!has(x, y - 2) || !has(x - 2, y)) return "#16040f";
      const v = 1 - Math.hypot(x - 33.5, y - 33.5) / 24;
      return pick(alert ? ["#35081a", "#4c0c22", "#6a1028", "#8a1830"] : ["#22081a", "#2e0b20", "#3a0e26", "#46122c"], v, x, y);
    }, "#4a0414", 1);
    for (const [x, y] of [[33.5, 10], [57, 33.5], [33.5, 57], [10, 33.5]]) {
      paint(ell(x, y, 1.3), alert ? "#fff2c0" : "#e0b070", "#5a0616", 1);
    }
    const bone = (x0, y0, x1, y1) => {
      const nx = y0 < y1 ? 1.8 : -1.8;
      paint(uni(seg(x0, y0, x1, y1, 2), ell(x0 - nx, y0 + 1.6, 2.4), ell(x0 + nx, y0 - 1.6, 2.4),
        ell(x1 - nx, y1 + 1.6, 2.4), ell(x1 + nx, y1 - 1.6, 2.4)),
        bevel("#fffaf0", "#d8d0dc", "#958aa8", 1), "#1c0612", 1);
    };
    bone(19, 23, 48, 50);
    bone(19, 50, 48, 23);
    const skull = uni(ell(33.5, 29 + dy, 13, 11.5), box(24, 31 + dy, 20, 9, 3), box(27, 38 + dy, 14, 9, 3));
    paint(skull, bevel("#ffffff", ball(30, 27 + dy, 18, 20, ["#aea4c4", "#cdc6da", "#e8e4f0", "#faf8ff"]), "#8a80a6", 2), "#1c0612", 2);
    const left = [[23.5, 29 + dy], [31.5, 32 + dy], [31, 36.5 + dy], [27.5, 38 + dy], [23.5, 35.5 + dy]];
    paint(poly(left), "#2a0a1c", null);
    paint(poly(left.map(q => [67 - q[0], q[1]])), "#2a0a1c", null);
    const pupil = alert ? "#ff4048" : "#b81830";
    for (const x of [27, 39]) {
      paint(box(x, 33 + dy, 2, 3), pupil, null);
      dot(x, 33 + dy, alert ? "#ffd0c0" : "#ff6a60");
    }
    paint(poly([[33.5, 36 + dy], [36.5, 41 + dy], [30.5, 41 + dy]]), "#3a1428", null);
    for (let x = 29; x <= 38; x++) dot(x, 43 + dy, "#4a2440");
    for (const x of [30, 33, 34, 37]) {
      for (let y = 44; y <= 46; y++) dot(x, y + dy, "#5a3450");
    }
    for (const [x, y] of [[36, 19], [36, 20], [35, 21], [36, 22], [37, 23], [36, 24]]) dot(x, y + dy, "#7a6e98");
    paint(seg(27, 22.5 + dy, 30, 20.5 + dy, 0.9), "#ffffff", null);
    if (alert) {
      for (const [x, y, sx, sy] of [[6.5, 6.5, 1, 1], [60.5, 6.5, -1, 1], [6.5, 60.5, 1, -1], [60.5, 60.5, -1, -1]]) {
        paint(seg(x, y, x + sx * 3.5, y + sy * 3.5, 1), "#ff5a48", K, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_skull_danger_16bit;
},
function(){
const gui_arrow_up_buff_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1;
  }
  function paint(s, fill, edge = K, thick = 2) {
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2])), y1 = Math.min(N - 2, Math.ceil(s.b[3]));
    mask.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (s.p(x, y)) mask[y * N + x] = 1;
    }
    if (edge) {
      const e = rgb(edge);
      for (let y = Math.max(1, y0 - thick); y <= Math.min(N - 2, y1 + thick); y++) {
        for (let x = Math.max(1, x0 - thick); x <= Math.min(N - 2, x1 + thick); x++) {
          const i = y * N + x;
          if (mask[i]) continue;
          if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] || (thick > 1 &&
            (has(x - 2, y) || has(x + 2, y) || has(x, y - 2) || has(x, y + 2) ||
             has(x - 1, y - 1) || has(x + 1, y - 1) || has(x - 1, y + 1) || has(x + 1, y + 1)))) screen[i] = e;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[y * N + x]) continue;
        const c = typeof fill === "function" ? fill(x, y) : fill;
        if (c) screen[y * N + x] = rgb(c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) screen[y * N + x] = rgb(c);
  }
  function poly(q) {
    const xs = q.map(v => v[0]), ys = q.map(v => v[1]);
    return {
      b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      p: (x, y) => {
        const px = x + 0.01, py = y + 0.013;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          const a = q[i], b = q[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        return inside;
      }
    };
  }
  function seg(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return {
      b: [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R],
      p: (x, y) => {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        return ex * ex + ey * ey <= w * w;
      }
    };
  }
  function uni(...list) {
    return {
      b: [Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])),
          Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3]))],
      p: (x, y) => list.some(s => s.p(x, y))
    };
  }
  function bevel(light, mid, dark, w = 2) {
    return (x, y) => {
      for (let k = 1; k <= w; k++) {
        if (!has(x - k, y) || !has(x, y - k)) return light;
        if (!has(x + k, y) || !has(x, y + k)) return dark;
      }
      return typeof mid === "function" ? mid(x, y) : mid;
    };
  }
  function spark(x, y, size, col = "#ffe66d", edge = K) {
    const r = Math.round(size);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const k = r >= 4 ? 1 : 0;
    const shape = {
      b: [x - r, y - r, x + r, y + r],
      p: (i, j) => {
        const a = Math.abs(i - x), b = Math.abs(j - y);
        return (a === 0 && b <= r) || (b === 0 && a <= r) || (a <= k && b <= k) || (r >= 3 && a === 1 && b === 1);
      }
    };
    paint(shape, (i, j) => Math.abs(i - x) + Math.abs(j - y) >= Math.max(2, r - 1) ? col : W, edge, 1);
  }
  function twinkle(t, period, at, x, y, size = 4, col = "#ffe66d", edge = K) {
    const k = ((t - at) % period + period) % period;
    if (k < 8) spark(x, y, [0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size, col, edge);
  }

  function chevron(cy, s) {
    const w = 22 * s, th = 11 * s, h = 15 * s, top = cy - 13 * s, cx = 33.5;
    return poly([[cx, top], [cx + w, top + h], [cx + w, top + h + th], [cx, top + th], [cx - w, top + h + th], [cx - w, top + h]]);
  }
  const TONES = [
    ["#f4ffc4", "#c4f53c", "#96d81c", "#5e9c10", "#2a4c08"],
    ["#b8ffc0", "#3fe06a", "#22b852", "#11803c", "#063c22"]
  ];
  function arrow(cy, s, c) {
    if (s < 0.14) return;
    const depth = Math.max(1, Math.round(4 * s));
    paint(uni(chevron(cy, s), chevron(cy + depth, s)), c[3], c[4], s > 0.5 ? 2 : 1);
    paint(chevron(cy, s), bevel(c[0], (x, y) => x < 34 ? c[1] : c[2], c[2], 2), c[4], 1);
    if (s > 0.6) paint(seg(33.5 - 18 * s, cy + 4 * s, 33.5 - 7 * s, cy - 5 * s, 0.8), "#ffffff", null);
  }
  function art(t) {
    const step = t < 24 ? 0 : 1, p = (t % 24) / 24;
    arrow(23 - 12 * p, 1 - p, TONES[step]);
    arrow(43 - 20 * p, 1, TONES[1 - step]);
    arrow(51 - 8 * p, p, TONES[step]);
    for (const [x, off, len] of [[8, 0, 7], [59, 11, 6], [13, 15, 4], [54, 3, 4]]) {
      const q = ((t + off) % 24) / 24;
      const y = 53 - q * 36;
      const l = Math.round(len * Math.sin(q * Math.PI));
      for (let i = 0; i < l; i++) {
        dot(x, y + i, i < 2 ? "#9ee020" : i < 4 ? "#5e9c10" : "#3c6a0c");
        if (i > 0 && i < l - 1) dot(x + 1, y + i, i < 3 ? "#c4f53c" : "#5e9c10");
      }
    }
    twinkle(t, 24, 2, 11, 14, 4, "#c4f53c");
    twinkle(t, 24, 13, 55, 12, 4, "#8affa0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_arrow_up_buff_16bit;
},
function(){
const gui_arrow_down_debuff_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1;
  }
  function paint(s, fill, edge = K, thick = 2) {
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2])), y1 = Math.min(N - 2, Math.ceil(s.b[3]));
    mask.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (s.p(x, y)) mask[y * N + x] = 1;
    }
    if (edge) {
      const e = rgb(edge);
      for (let y = Math.max(1, y0 - thick); y <= Math.min(N - 2, y1 + thick); y++) {
        for (let x = Math.max(1, x0 - thick); x <= Math.min(N - 2, x1 + thick); x++) {
          const i = y * N + x;
          if (mask[i]) continue;
          if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] || (thick > 1 &&
            (has(x - 2, y) || has(x + 2, y) || has(x, y - 2) || has(x, y + 2) ||
             has(x - 1, y - 1) || has(x + 1, y - 1) || has(x - 1, y + 1) || has(x + 1, y + 1)))) screen[i] = e;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[y * N + x]) continue;
        const c = typeof fill === "function" ? fill(x, y) : fill;
        if (c) screen[y * N + x] = rgb(c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) screen[y * N + x] = rgb(c);
  }
  function ell(cx, cy, rx, ry = rx) {
    const a = rx + 0.3, b = ry + 0.3;
    return { b: [cx - a, cy - b, cx + a, cy + b], p: (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 };
  }
  function poly(q) {
    const xs = q.map(v => v[0]), ys = q.map(v => v[1]);
    return {
      b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      p: (x, y) => {
        const px = x + 0.01, py = y + 0.013;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          const a = q[i], b = q[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        return inside;
      }
    };
  }
  function seg(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return {
      b: [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R],
      p: (x, y) => {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        return ex * ex + ey * ey <= w * w;
      }
    };
  }
  function uni(...list) {
    return {
      b: [Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])),
          Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3]))],
      p: (x, y) => list.some(s => s.p(x, y))
    };
  }
  function bevel(light, mid, dark, w = 2) {
    return (x, y) => {
      for (let k = 1; k <= w; k++) {
        if (!has(x - k, y) || !has(x, y - k)) return light;
        if (!has(x + k, y) || !has(x, y + k)) return dark;
      }
      return typeof mid === "function" ? mid(x, y) : mid;
    };
  }

  function chevron(cy, s) {
    const w = 22 * s, th = 11 * s, h = 15 * s, top = cy - 13 * s, cx = 33.5;
    return poly([[cx - w, top], [cx, top + h], [cx + w, top], [cx + w, top + th], [cx, top + h + th], [cx - w, top + th]]);
  }
  const TONES = [
    ["#e2a8ff", "#9b3fd6", "#7424b0", "#4a1478", "#1e0636"],
    ["#ff9aa8", "#d8244e", "#aa123c", "#6e0a30", "#2e0418"]
  ];
  function arrow(cy, s, c) {
    if (s < 0.14) return;
    const depth = Math.max(1, Math.round(4 * s));
    paint(uni(chevron(cy, s), chevron(cy + depth, s)), c[3], c[4], s > 0.5 ? 2 : 1);
    paint(chevron(cy, s), bevel(c[0], (x, y) => x < 34 ? c[1] : c[2], c[2], 2), c[4], 1);
    if (s > 0.6) {
      const y = cy - 13 * s + 5.5 * s;
      paint(uni(seg(33.5 - 18 * s, y, 33.5, y + 12.5 * s, 0.6), seg(33.5, y + 12.5 * s, 33.5 + 18 * s, y, 0.6)), c[3], null);
    }
  }
  function art(t) {
    const step = t < 24 ? 0 : 1, p = (t % 24) / 24;
    arrow(44 + 8 * p, 1 - p, TONES[1 - step]);
    arrow(24 + 20 * p, 1, TONES[step]);
    arrow(14 + 10 * p, p, TONES[1 - step]);
    for (const [x, off] of [[10, 0], [57, 13], [15, 25], [52, 38]]) {
      const q = ((t + off) % 48) / 48;
      const y = 30 + q * 28, r = q < 0.15 || q > 0.85 ? 0.8 : 1.7;
      paint(uni(ell(x, y, r), seg(x, y, x, y - r * 2.6, r * 0.7, 0.3)), off % 2 ? "#e0486a" : "#a85ce0", "#240a3c", 1);
      if (r > 1) dot(x - 1, y - 1, "#f4d8ff");
    }
    for (const [x, off, len] of [[8, 6, 8], [59, 30, 7]]) {
      const q = ((t + off) % 24) / 24;
      const y = 8 + q * 26, l = Math.round(len * Math.sin(q * Math.PI));
      for (let i = 0; i < l; i++) {
        dot(x, y + i, i > l - 3 ? "#9b3fd6" : i > l - 5 ? "#6a1c9c" : "#3c0c5c");
        if (i > 0 && i < l - 1) dot(x + 1, y + i, i > l - 4 ? "#c47cf0" : "#6a1c9c");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_arrow_down_debuff_16bit;
},
function(){
const gui_mail_gift_box_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1;
  }
  function paint(s, fill, edge = K, thick = 2) {
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2])), y1 = Math.min(N - 2, Math.ceil(s.b[3]));
    mask.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (s.p(x, y)) mask[y * N + x] = 1;
    }
    if (edge) {
      const e = rgb(edge);
      for (let y = Math.max(1, y0 - thick); y <= Math.min(N - 2, y1 + thick); y++) {
        for (let x = Math.max(1, x0 - thick); x <= Math.min(N - 2, x1 + thick); x++) {
          const i = y * N + x;
          if (mask[i]) continue;
          if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] || (thick > 1 &&
            (has(x - 2, y) || has(x + 2, y) || has(x, y - 2) || has(x, y + 2) ||
             has(x - 1, y - 1) || has(x + 1, y - 1) || has(x - 1, y + 1) || has(x + 1, y + 1)))) screen[i] = e;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[y * N + x]) continue;
        const c = typeof fill === "function" ? fill(x, y) : fill;
        if (c) screen[y * N + x] = rgb(c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) screen[y * N + x] = rgb(c);
  }
  function ell(cx, cy, rx, ry = rx) {
    const a = rx + 0.3, b = ry + 0.3;
    return { b: [cx - a, cy - b, cx + a, cy + b], p: (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 };
  }
  function poly(q) {
    const xs = q.map(v => v[0]), ys = q.map(v => v[1]);
    return {
      b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      p: (x, y) => {
        const px = x + 0.01, py = y + 0.013;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          const a = q[i], b = q[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        return inside;
      }
    };
  }
  function box(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return {
      b: [x, y, x1, y1],
      p: (i, j) => {
        if (i < x || i > x1 || j < y || j > y1) return false;
        const dx = Math.max(x + r - i, 0, i - (x1 - r)), dy = Math.max(y + r - j, 0, j - (y1 - r));
        return dx * dx + dy * dy <= r * r + r * 0.6;
      }
    };
  }
  function seg(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return {
      b: [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R],
      p: (x, y) => {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        return ex * ex + ey * ey <= w * w;
      }
    };
  }
  function uni(...list) {
    return {
      b: [Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])),
          Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3]))],
      p: (x, y) => list.some(s => s.p(x, y))
    };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vg(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function bevel(light, mid, dark, w = 2) {
    return (x, y) => {
      for (let k = 1; k <= w; k++) {
        if (!has(x - k, y) || !has(x, y - k)) return light;
        if (!has(x + k, y) || !has(x, y + k)) return dark;
      }
      return typeof mid === "function" ? mid(x, y) : mid;
    };
  }
  function spark(x, y, size, col = "#ffe66d", edge = K) {
    const r = Math.round(size);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const k = r >= 4 ? 1 : 0;
    const shape = {
      b: [x - r, y - r, x + r, y + r],
      p: (i, j) => {
        const a = Math.abs(i - x), b = Math.abs(j - y);
        return (a === 0 && b <= r) || (b === 0 && a <= r) || (a <= k && b <= k) || (r >= 3 && a === 1 && b === 1);
      }
    };
    paint(shape, (i, j) => Math.abs(i - x) + Math.abs(j - y) >= Math.max(2, r - 1) ? col : W, edge, 1);
  }
  function twinkle(t, period, at, x, y, size = 4, col = "#ffe66d", edge = K) {
    const k = ((t - at) % period + period) % period;
    if (k < 8) spark(x, y, [0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size, col, edge);
  }

  function art(t) {
    const jump = t >= 5 && t < 15 ? Math.round(4 * Math.sin((t - 4) / 11 * Math.PI)) : 0;
    const squash = [0, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 1, 0, 0, 0, 0, 0, 0][t];
    const y = -jump + squash, g = Math.round(squash / 2), base = 59 - jump;
    const L = 10 - g, R = 49 + g;
    const sheen = (px, py) => { const v = px + py - (t % 24) * 8; return v >= 10 && v < 14; };
    const red = (px, py) => sheen(px, py) ? "#ff9a90" : px < 29 ? "#ff4a58" : px > 33 ? "#c0102e" : "#e82440";
    paint(poly([[R, 35 + y], [R + 8, 30 + y], [R + 8, base - 6], [R, base + 0.5]]), (px, py) => {
      if (px >= R + 3 && px <= R + 5) return "#a40e2a";
      return pick(["#cfc8e4", "#bcb3d6", "#a49ac4"], (py - 30 - y) / 30, px, py);
    });
    paint(box(L, 34 + y, R - L + 1, base - 34 - y + 1, 2), bevel("#ffffff", vg(34 + y, base, ["#fffdfe", "#f4f0fa", "#e4def0", "#d4cce6"]), "#b0a6cc", 2), K, 2);
    paint(box(26, 34 + y, 9, base - 34 - y + 1), red, "#6a0820", 1);
    for (let px = L; px <= R; px++) { dot(px, 36 + y, "#b9b0d4"); }
    const lidTop = poly([[L - 2, 27 + y], [L + 6, 21 + y], [R + 11, 21 + y], [R + 3, 27 + y]]);
    const lidSide = poly([[R + 2, 27 + y], [R + 11, 21 + y], [R + 11, 29 + y], [R + 2, 36 + y]]);
    paint(uni(lidTop, lidSide, box(L - 2, 27 + y, R - L + 5, 9)), "#d0c8e6", K, 2);
    paint(lidTop, (px, py) => py < 23 + y ? "#eeeaf8" : "#ffffff", "#8a80ac", 1);
    paint(lidSide, "#b8aed4", "#8a80ac", 1);
    paint(box(L - 2, 27 + y, R - L + 5, 9), bevel("#ffffff", (px, py) => py < 33 + y ? "#f8f5fd" : "#e0daef", "#aaa0c8", 1), "#8a80ac", 1);
    paint(box(26, 27 + y, 9, 9), red, "#6a0820", 1);
    paint(poly([[26, 27 + y], [33, 21 + y], [42, 21 + y], [35, 27 + y]]), "#ff5462", "#6a0820", 1);
    const loop = (cx, dir) => {
      paint(ell(cx, 17 + y, 8.5, 5.5), bevel("#ff8a88", "#ea2a44", "#a80c2c", 2), "#4a0418", 2);
      paint(ell(cx - dir * 0.5, 17.5 + y, 3.6, 2), "#8a0828", null);
    };
    loop(22, -1);
    loop(39, 1);
    paint(poly([[28, 20 + y], [21, 27 + y], [25, 26 + y], [27, 29 + y], [31, 22 + y]]), "#e42440", "#4a0418", 1);
    paint(poly([[33, 20 + y], [39, 28 + y], [40.5, 25 + y], [44, 26 + y], [36, 19 + y]]), "#c8142f", "#4a0418", 1);
    paint(box(26, 14 + y, 10, 9, 3), bevel("#ff9a94", "#f03048", "#a00a2a", 2), "#4a0418", 1);
    paint(seg(16, 15 + y, 20, 13.5 + y, 0.8), "#ffd0cc", null);
    const beat = t % 12 < 4 ? 1 : 0;
    const bx = 54, by = 15 - Math.round(jump * 0.8);
    paint(ell(bx, by, 6.5 + beat), W, K, 2);
    paint(ell(bx, by, 5 + beat), ball(bx, by, 6, 6, ["#9c0824", "#d01430", "#f52a40", "#ff5c60", "#ff968c"]), null);
    paint(ell(bx - 2, by - 2, 1.4), W, null);
    twinkle(t, 24, 16, 12, 16, 4);
    twinkle(t, 24, 6, 61, 45, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_mail_gift_box_16bit;
},
function(){
const gui_retry_loop_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1;
  }
  function paint(s, fill, edge = K, thick = 2) {
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2])), y1 = Math.min(N - 2, Math.ceil(s.b[3]));
    mask.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (s.p(x, y)) mask[y * N + x] = 1;
    }
    if (edge) {
      const e = rgb(edge);
      for (let y = Math.max(1, y0 - thick); y <= Math.min(N - 2, y1 + thick); y++) {
        for (let x = Math.max(1, x0 - thick); x <= Math.min(N - 2, x1 + thick); x++) {
          const i = y * N + x;
          if (mask[i]) continue;
          if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] || (thick > 1 &&
            (has(x - 2, y) || has(x + 2, y) || has(x, y - 2) || has(x, y + 2) ||
             has(x - 1, y - 1) || has(x + 1, y - 1) || has(x - 1, y + 1) || has(x + 1, y + 1)))) screen[i] = e;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[y * N + x]) continue;
        const c = typeof fill === "function" ? fill(x, y) : fill;
        if (c) screen[y * N + x] = rgb(c);
      }
    }
  }
  function ell(cx, cy, rx, ry = rx) {
    const a = rx + 0.3, b = ry + 0.3;
    return { b: [cx - a, cy - b, cx + a, cy + b], p: (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 };
  }
  function poly(q) {
    const xs = q.map(v => v[0]), ys = q.map(v => v[1]);
    return {
      b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      p: (x, y) => {
        const px = x + 0.01, py = y + 0.013;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          const a = q[i], b = q[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        return inside;
      }
    };
  }
  function seg(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return {
      b: [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R],
      p: (x, y) => {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        return ex * ex + ey * ey <= w * w;
      }
    };
  }
  function uni(...list) {
    return {
      b: [Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])),
          Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3]))],
      p: (x, y) => list.some(s => s.p(x, y))
    };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function bevel(light, mid, dark, w = 2) {
    return (x, y) => {
      for (let k = 1; k <= w; k++) {
        if (!has(x - k, y) || !has(x, y - k)) return light;
        if (!has(x + k, y) || !has(x, y + k)) return dark;
      }
      return typeof mid === "function" ? mid(x, y) : mid;
    };
  }
  function spark(x, y, size, col = "#ffe66d", edge = K) {
    const r = Math.round(size);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const k = r >= 4 ? 1 : 0;
    const shape = {
      b: [x - r, y - r, x + r, y + r],
      p: (i, j) => {
        const a = Math.abs(i - x), b = Math.abs(j - y);
        return (a === 0 && b <= r) || (b === 0 && a <= r) || (a <= k && b <= k) || (r >= 3 && a === 1 && b === 1);
      }
    };
    paint(shape, (i, j) => Math.abs(i - x) + Math.abs(j - y) >= Math.max(2, r - 1) ? col : W, edge, 1);
  }
  function twinkle(t, period, at, x, y, size = 4, col = "#ffe66d", edge = K) {
    const k = ((t - at) % period + period) % period;
    if (k < 8) spark(x, y, [0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size, col, edge);
  }
  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function art(t) {
    const press = [0, 0, 0, 0, 0, 1, 3, 3, 1][t] || 0;
    const hop = t >= 32 && t < 40 ? -Math.round(2 * Math.sin((t - 31) / 9 * Math.PI)) : 0;
    const cx = 33.5, cy = 31.5 + press + hop, base = 37 + hop;
    paint(uni(ell(cx, base, 24.5), ell(cx, cy, 24.5)), (x, y) =>
      pick(["#d45a0c", "#b84408", "#963208"], (x - 9) / 52, x, y));
    paint(ell(cx, cy, 24.5), bevel("#ffe2a0", (x, y) => pick(["#ffc452", "#ffa62c", "#f28414"], (x + y - 20) / 88, x, y), "#d8640c", 2), "#8a2e06", 1);
    paint(ell(cx, cy, 19.5), (x, y) => {
      if (!has(x, y - 2)) return "#d4600a";
      return ball(cx - 2, cy - 2, 25, 25, ["#dc5a08", "#f0720e", "#ff8a18", "#ffa030", "#ffba50"])(x, y);
    }, "#ffb846", 1);
    const u = clamp01((t - 8) / 22);
    const spin = (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2) * TAU;
    const start = -0.12 + spin, span = TAU * 0.76;
    const tip = start + span;
    const arrowShape = (oy) => {
      const ring = {
        b: [cx - 16, cy + oy - 16, cx + 16, cy + oy + 16],
        p: (x, y) => {
          const dx = x - cx, dy = y - cy - oy, d = Math.hypot(dx, dy);
          if (d < 8.6 || d > 14.4) return false;
          const a = ((Math.atan2(dy, dx) - start) % TAU + TAU) % TAU;
          return a <= span;
        }
      };
      const ux = Math.cos(tip), uy = Math.sin(tip), tx = -uy, ty = ux;
      const mx = cx + ux * 11.5, my = cy + oy + uy * 11.5;
      const head = poly([[mx + ux * 7.5, my + uy * 7.5], [mx + tx * 10, my + ty * 10], [mx - ux * 7.5, my - uy * 7.5]]);
      return uni(ring, head);
    };
    paint(arrowShape(2), "#b24606", null);
    paint(arrowShape(0), bevel("#ffffff", "#ffffff", "#ffe0bc", 1), "#8a2e06", 1);
    paint(uni(seg(13, cy - 7, 17, cy - 14, 1.1), seg(17, cy - 14, 23, cy - 19, 1.1)), "#fff4d0", null);
    paint(ell(12.5, cy - 2, 1.1), "#fff4d0", null);
    twinkle(t, 48, 31, 54, 12, 5);
    twinkle(t, 48, 35, 11, 50, 4);
    twinkle(t, 48, 0, 55, 13, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_retry_loop_16bit;
},
function(){
const gui_home_castle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1;
  }
  function paint(s, fill, edge = K, thick = 2) {
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2])), y1 = Math.min(N - 2, Math.ceil(s.b[3]));
    mask.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (s.p(x, y)) mask[y * N + x] = 1;
    }
    if (edge) {
      const e = rgb(edge);
      for (let y = Math.max(1, y0 - thick); y <= Math.min(N - 2, y1 + thick); y++) {
        for (let x = Math.max(1, x0 - thick); x <= Math.min(N - 2, x1 + thick); x++) {
          const i = y * N + x;
          if (mask[i]) continue;
          if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] || (thick > 1 &&
            (has(x - 2, y) || has(x + 2, y) || has(x, y - 2) || has(x, y + 2) ||
             has(x - 1, y - 1) || has(x + 1, y - 1) || has(x - 1, y + 1) || has(x + 1, y + 1)))) screen[i] = e;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[y * N + x]) continue;
        const c = typeof fill === "function" ? fill(x, y) : fill;
        if (c) screen[y * N + x] = rgb(c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) screen[y * N + x] = rgb(c);
  }
  function ell(cx, cy, rx, ry = rx) {
    const a = rx + 0.3, b = ry + 0.3;
    return { b: [cx - a, cy - b, cx + a, cy + b], p: (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 };
  }
  function poly(q) {
    const xs = q.map(v => v[0]), ys = q.map(v => v[1]);
    return {
      b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      p: (x, y) => {
        const px = x + 0.01, py = y + 0.013;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          const a = q[i], b = q[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        return inside;
      }
    };
  }
  function box(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return {
      b: [x, y, x1, y1],
      p: (i, j) => {
        if (i < x || i > x1 || j < y || j > y1) return false;
        const dx = Math.max(x + r - i, 0, i - (x1 - r)), dy = Math.max(y + r - j, 0, j - (y1 - r));
        return dx * dx + dy * dy <= r * r + r * 0.6;
      }
    };
  }
  function seg(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return {
      b: [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R],
      p: (x, y) => {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        return ex * ex + ey * ey <= w * w;
      }
    };
  }
  function uni(...list) {
    return {
      b: [Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])),
          Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3]))],
      p: (x, y) => list.some(s => s.p(x, y))
    };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function bevel(light, mid, dark, w = 2) {
    return (x, y) => {
      for (let k = 1; k <= w; k++) {
        if (!has(x - k, y) || !has(x, y - k)) return light;
        if (!has(x + k, y) || !has(x, y + k)) return dark;
      }
      return typeof mid === "function" ? mid(x, y) : mid;
    };
  }
  function spark(x, y, size, col = "#ffe66d", edge = K) {
    const r = Math.round(size);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const k = r >= 4 ? 1 : 0;
    const shape = {
      b: [x - r, y - r, x + r, y + r],
      p: (i, j) => {
        const a = Math.abs(i - x), b = Math.abs(j - y);
        return (a === 0 && b <= r) || (b === 0 && a <= r) || (a <= k && b <= k) || (r >= 3 && a === 1 && b === 1);
      }
    };
    paint(shape, (i, j) => Math.abs(i - x) + Math.abs(j - y) >= Math.max(2, r - 1) ? col : W, edge, 1);
  }
  function twinkle(t, period, at, x, y, size = 4, col = "#ffe66d", edge = K) {
    const k = ((t - at) % period + period) % period;
    if (k < 8) spark(x, y, [0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size, col, edge);
  }

  function art(t) {
    const cx = 33.5, cy = 33.5;
    const glow = t % 24 < 12;
    const rim = glow ? ["#ffffff", "#9ed0ff", "#4a86e8"] : ["#d8eeff", "#6fb0fa", "#2f62c8"];
    paint(ell(cx, cy, 26.5), bevel(rim[0], (x, y) => pick([rim[1], rim[1], rim[2]], (x + y - 22) / 92, x, y), rim[2], 2));
    paint(ell(cx, cy, 22), (x, y) => {
      if (!has(x, y - 2) || !has(x - 2, y)) return "#16308a";
      const v = 1 - Math.hypot(x - 29, y - 27) / 36;
      return pick(["#1c3c9e", "#2450ba", "#2e66d4", "#3f7ee8", "#5896f4"], v, x, y);
    }, "#14266e", 1);
    const wall = (x0, w) => (x, y) => x >= x0 + w * 0.62 ? "#c4d4f6" : x === x0 ? "#ffffff" : "#f4f7ff";
    const line = "#15286c";
    paint(box(30, 25, 8, 14), wall(30, 8), line, 1);
    paint(poly([[27.5, 26], [33.5, 16], [34.5, 16], [40.5, 26]]), (x, y) => x < 34 ? "#ffffff" : "#b8caf2", line, 1);
    paint(box(22, 36, 24, 14), wall(22, 24), line, 1);
    for (const x of [24, 29, 36, 41]) paint(box(x, 33, 3, 4), wall(x, 3), line, 1);
    paint(box(23, 36, 22, 2), "#f4f7ff", null);
    for (const x0 of [17, 43]) {
      paint(box(x0, 31, 8, 19), wall(x0, 8), line, 1);
      paint(poly([[x0 - 2, 32], [x0 + 3.5, 22], [x0 + 4.5, 22], [x0 + 10, 32]]), (x, y) => x < x0 + 4 ? "#ffffff" : "#b8caf2", line, 1);
      paint(box(x0 + 3, 36, 2, 5, 1), "#2a4cae", null);
    }
    paint(uni(ell(33.5, 43, 3.6), box(30, 43, 8, 7)), "#2a4cae", "#8ea6e0", 1);
    for (let y = 42; y < 50; y++) { dot(33, y, "#1c348a"); dot(34, y, "#1c348a"); }
    paint(box(32, 29, 4, 4, 1), "#2a4cae", null);
    for (const [x, y] of [[26, 44], [41, 44], [26, 41], [41, 41]]) dot(x, y, "#93aae4");
    paint(box(33, 9, 2, 8), "#ffffff", line, 1);
    const w = t / 24 * TAU;
    const wave = x => Math.round((x - 35) / 10 * 1.8 * Math.sin((x - 35) * 0.75 - w));
    paint({
      b: [35, 7, 45, 18],
      p: (x, y) => x >= 35 && x <= 44 && y >= 10 + (x - 35) * 0.2 + wave(x) && y <= 15 - (x - 35) * 0.15 + wave(x)
    }, (x, y) => y <= 11 + wave(x) ? "#ffe86a" : Math.cos((x - 35) * 0.75 - w) < -0.3 ? "#e09010" : "#ffc224", "#6a3a06", 1);
    paint(uni(seg(13, 26, 16, 20, 1), seg(16, 20, 21, 15.5, 1)), "#cfe6ff", null);
    twinkle(t, 48, 4, 51, 15, 5);
    twinkle(t, 48, 22, 14, 47, 3, "#bfe0ff");
    twinkle(t, 48, 36, 50, 47, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_home_castle_16bit;
},
function(){
const fx_spark_electric_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1;
  }
  function paint(s, fill, edge = K, thick = 2) {
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2])), y1 = Math.min(N - 2, Math.ceil(s.b[3]));
    mask.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (s.p(x, y)) mask[y * N + x] = 1;
    }
    if (edge) {
      const e = rgb(edge);
      for (let y = Math.max(1, y0 - thick); y <= Math.min(N - 2, y1 + thick); y++) {
        for (let x = Math.max(1, x0 - thick); x <= Math.min(N - 2, x1 + thick); x++) {
          const i = y * N + x;
          if (mask[i]) continue;
          if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] || (thick > 1 &&
            (has(x - 2, y) || has(x + 2, y) || has(x, y - 2) || has(x, y + 2) ||
             has(x - 1, y - 1) || has(x + 1, y - 1) || has(x - 1, y + 1) || has(x + 1, y + 1)))) screen[i] = e;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[y * N + x]) continue;
        const c = typeof fill === "function" ? fill(x, y) : fill;
        if (c) screen[y * N + x] = rgb(c);
      }
    }
  }
  function ell(cx, cy, rx, ry = rx) {
    const a = rx + 0.3, b = ry + 0.3;
    return { b: [cx - a, cy - b, cx + a, cy + b], p: (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 };
  }
  function poly(q) {
    const xs = q.map(v => v[0]), ys = q.map(v => v[1]);
    return {
      b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      p: (x, y) => {
        const px = x + 0.01, py = y + 0.013;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          const a = q[i], b = q[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        return inside;
      }
    };
  }
  function box(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return {
      b: [x, y, x1, y1],
      p: (i, j) => {
        if (i < x || i > x1 || j < y || j > y1) return false;
        const dx = Math.max(x + r - i, 0, i - (x1 - r)), dy = Math.max(y + r - j, 0, j - (y1 - r));
        return dx * dx + dy * dy <= r * r + r * 0.6;
      }
    };
  }
  function seg(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return {
      b: [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R],
      p: (x, y) => {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        return ex * ex + ey * ey <= w * w;
      }
    };
  }
  function uni(...list) {
    return {
      b: [Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])),
          Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3]))],
      p: (x, y) => list.some(s => s.p(x, y))
    };
  }
  function star5(cx, cy, R, r, rot = 0) {
    const q = [];
    for (let i = 0; i < 10; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r : R;
      q.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return q;
  }
  function spark(x, y, size, col = "#ffe66d", edge = K) {
    const r = Math.round(size);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const k = r >= 4 ? 1 : 0;
    const shape = {
      b: [x - r, y - r, x + r, y + r],
      p: (i, j) => {
        const a = Math.abs(i - x), b = Math.abs(j - y);
        return (a === 0 && b <= r) || (b === 0 && a <= r) || (a <= k && b <= k) || (r >= 3 && a === 1 && b === 1);
      }
    };
    paint(shape, (i, j) => Math.abs(i - x) + Math.abs(j - y) >= Math.max(2, r - 1) ? col : W, edge, 1);
  }

  function noise(n) {
    const v = Math.sin(n * 12.9898) * 43758.5453;
    return v - Math.floor(v);
  }
  function art(t) {
    const k = Math.floor(t / 2), cx = 33.5, cy = 33.5;
    const turn = [0, 0.2, -0.12, 0.1, -0.2, 0.05][k % 6];
    const chain = (q, w0, w1) => {
      const list = [], n = q.length - 1;
      for (let j = 0; j < n; j++) {
        list.push(seg(q[j][0], q[j][1], q[j + 1][0], q[j + 1][1], w0 + (w1 - w0) * j / n, w0 + (w1 - w0) * (j + 1) / n));
      }
      return uni(...list);
    };
    const bolts = [];
    for (let i = 0; i < 5; i++) {
      const ang = i * TAU / 5 - TAU / 4 + turn + (noise(i * 7 + k) - 0.5) * 0.14;
      const ux = Math.cos(ang), uy = Math.sin(ang);
      const side = (i + k) % 2 ? 1 : -1;
      const len = 26 + noise(i * 11 + k * 3) * 1.6 - ((i + k) % 2) * 2.5;
      const at = (d, o) => [Math.round(cx + ux * d - uy * o * side), Math.round(cy + uy * d + ux * o * side)];
      bolts.push([at(4, 0), at(12.5, 4.5), at(13.5, -2.8), at(21, 3.5), at(len, -1)]);
    }
    for (const q of bolts) paint(chain(q, 2.5, 0.4), "#35c4ff", "#0c1e5a", 1);
    for (const q of bolts) paint(chain(q.slice(0, 4), 0.95, 0.45), "#ffffff", null);
    const puff = [0, 1.8, 0.6, 1.3][t % 4];
    paint(poly(star5(cx, cy, 10.5 + puff, 5, k * 0.52)), "#5ee4ff", "#14388c", 1);
    paint(poly(star5(cx, cy, 7.5 + puff, 4, -k * 0.7)), "#c8faff", null);
    paint(ell(cx, cy, 3.4 + puff * 0.4), "#ffffff", "#8cecff", 1);
    for (let i = 0; i < 5; i++) {
      const a = (i + noise(k * 9 + i) * 0.6) * TAU / 5 + 0.3, d = 20 + noise(k * 3 + i * 7) * 6;
      const x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d);
      if ((k + i) % 2 === 0) spark(x, y, 2, "#5ee4ff", "#0c1e5a");
      else paint(box(x, y, 2, 2), "#8cecff", "#0c1e5a", 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_spark_electric_16bit;
},
function(){
const fx_fire_ball_spin_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1;
  }
  function paint(s, fill, edge = K, thick = 2) {
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2])), y1 = Math.min(N - 2, Math.ceil(s.b[3]));
    mask.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (s.p(x, y)) mask[y * N + x] = 1;
    }
    if (edge) {
      const e = rgb(edge);
      for (let y = Math.max(1, y0 - thick); y <= Math.min(N - 2, y1 + thick); y++) {
        for (let x = Math.max(1, x0 - thick); x <= Math.min(N - 2, x1 + thick); x++) {
          const i = y * N + x;
          if (mask[i]) continue;
          if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] || (thick > 1 &&
            (has(x - 2, y) || has(x + 2, y) || has(x, y - 2) || has(x, y + 2) ||
             has(x - 1, y - 1) || has(x + 1, y - 1) || has(x - 1, y + 1) || has(x + 1, y + 1)))) screen[i] = e;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[y * N + x]) continue;
        const c = typeof fill === "function" ? fill(x, y) : fill;
        if (c) screen[y * N + x] = rgb(c);
      }
    }
  }
  function ell(cx, cy, rx, ry = rx) {
    const a = rx + 0.3, b = ry + 0.3;
    return { b: [cx - a, cy - b, cx + a, cy + b], p: (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 };
  }
  function box(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return {
      b: [x, y, x1, y1],
      p: (i, j) => {
        if (i < x || i > x1 || j < y || j > y1) return false;
        const dx = Math.max(x + r - i, 0, i - (x1 - r)), dy = Math.max(y + r - j, 0, j - (y1 - r));
        return dx * dx + dy * dy <= r * r + r * 0.6;
      }
    };
  }
  function seg(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return {
      b: [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R],
      p: (x, y) => {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        return ex * ex + ey * ey <= w * w;
      }
    };
  }
  function uni(...list) {
    return {
      b: [Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])),
          Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3]))],
      p: (x, y) => list.some(s => s.p(x, y))
    };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function art(t) {
    const w = t / 24 * TAU, cx = 42.5, cy = 35.5;
    const tongue = (dy, len, rise, width, ph) => {
      const list = [];
      let px = cx - 3, py = cy + dy * 0.55, pr = width;
      for (let j = 1; j <= 5; j++) {
        const u = j / 5;
        const x = cx - 3 - len * u;
        const y = cy + dy * (0.55 + 0.45 * u) - rise * u * u + 3.2 * u * Math.sin(u * 6.5 - w * 2 + ph);
        const r = Math.max(0.35, width * Math.pow(1 - u, 0.8));
        list.push(seg(px, py, x, y, pr, r));
        px = x; py = y; pr = r;
      }
      return list;
    };
    const flame = (r, k, s) => uni(ell(cx, cy, r),
      ...tongue(-11 * s, 31 * k, 8, 7.4 * s, 0),
      ...tongue(0, 34 * k, 4, 8 * s, 2.2),
      ...tongue(11 * s, 24 * k, 1, 6.4 * s, 4.3));
    paint(flame(17, 1, 1), (x, y) => pick(["#b0101c", "#d01e18", "#ec3814"], (x - 8) / 40, x, y), "#3e0614", 2);
    paint(flame(14, 0.78, 0.74), (x, y) => pick(["#f65010", "#fe700c", "#ff8e14"], (x - 12) / 36, x, y), null);
    paint(flame(10.5, 0.5, 0.45), "#ffa81c", null);
    paint(ell(cx + 1, cy, 12.6), (x, y) => {
      const dx = x - cx - 1, dy = y - cy, r = Math.hypot(dx, dy) / 13;
      const s = Math.sin(Math.atan2(dy, dx) * 3 + r * 9 - w * 2);
      if (r < 0.3) return "#fffbe0";
      if (s > 0.55) return r < 0.55 ? "#fff4a4" : r < 0.8 ? "#ffd438" : "#ffa81c";
      if (s < -0.35) return r < 0.55 ? "#ffa01a" : r < 0.8 ? "#f4560e" : "#d82414";
      return r < 0.55 ? "#ffd438" : r < 0.8 ? "#ff8a14" : "#f4480e";
    }, null);
    paint(ell(cx + 2, cy - 0.5, 4.2 + (t % 6 < 3 ? 0.6 : 0)), "#ffffee", "#ffe258", 1);
    paint(seg(46, 22, 51, 25, 0.8), "#ffc48a", null);
    for (let i = 0; i < 9; i++) {
      const p = ((t / 24) + i * 0.37) % 1;
      const lane = i % 2 ? 1 : -1;
      const x = 32 - p * 23 + (i % 3) * 3;
      const y = cy - 4 * p + lane * (14 + (i % 4) * 1.5 + p * 7) + 1.5 * Math.sin(p * 9 + i);
      const col = p < 0.33 ? "#ffe258" : p < 0.66 ? "#ff8a14" : "#ea3416";
      const size = p < 0.5 ? 3 : 2;
      if (p < 0.9) paint(box(Math.round(x), Math.round(y), size, size, 1), col, "#3e0614", 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_fire_ball_spin_16bit;
},
function(){
const fx_ice_freeze_ring_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1;
  }
  function paint(s, fill, edge = K, thick = 2) {
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2])), y1 = Math.min(N - 2, Math.ceil(s.b[3]));
    mask.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (s.p(x, y)) mask[y * N + x] = 1;
    }
    if (edge) {
      const e = rgb(edge);
      for (let y = Math.max(1, y0 - thick); y <= Math.min(N - 2, y1 + thick); y++) {
        for (let x = Math.max(1, x0 - thick); x <= Math.min(N - 2, x1 + thick); x++) {
          const i = y * N + x;
          if (mask[i]) continue;
          if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] || (thick > 1 &&
            (has(x - 2, y) || has(x + 2, y) || has(x, y - 2) || has(x, y + 2) ||
             has(x - 1, y - 1) || has(x + 1, y - 1) || has(x - 1, y + 1) || has(x + 1, y + 1)))) screen[i] = e;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[y * N + x]) continue;
        const c = typeof fill === "function" ? fill(x, y) : fill;
        if (c) screen[y * N + x] = rgb(c);
      }
    }
  }
  function ell(cx, cy, rx, ry = rx) {
    const a = rx + 0.3, b = ry + 0.3;
    return { b: [cx - a, cy - b, cx + a, cy + b], p: (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 };
  }
  function poly(q) {
    const xs = q.map(v => v[0]), ys = q.map(v => v[1]);
    return {
      b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      p: (x, y) => {
        const px = x + 0.01, py = y + 0.013;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          const a = q[i], b = q[j];
          if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        return inside;
      }
    };
  }
  function box(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return {
      b: [x, y, x1, y1],
      p: (i, j) => {
        if (i < x || i > x1 || j < y || j > y1) return false;
        const dx = Math.max(x + r - i, 0, i - (x1 - r)), dy = Math.max(y + r - j, 0, j - (y1 - r));
        return dx * dx + dy * dy <= r * r + r * 0.6;
      }
    };
  }
  function seg(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return {
      b: [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R],
      p: (x, y) => {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        return ex * ex + ey * ey <= w * w;
      }
    };
  }
  function uni(...list) {
    return {
      b: [Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])),
          Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3]))],
      p: (x, y) => list.some(s => s.p(x, y))
    };
  }
  function minus(a, b) {
    return { b: a.b, p: (x, y) => a.p(x, y) && !b.p(x, y) };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function spark(x, y, size, col = "#ffe66d", edge = K) {
    const r = Math.round(size);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const k = r >= 4 ? 1 : 0;
    const shape = {
      b: [x - r, y - r, x + r, y + r],
      p: (i, j) => {
        const a = Math.abs(i - x), b = Math.abs(j - y);
        return (a === 0 && b <= r) || (b === 0 && a <= r) || (a <= k && b <= k) || (r >= 3 && a === 1 && b === 1);
      }
    };
    paint(shape, (i, j) => Math.abs(i - x) + Math.abs(j - y) >= Math.max(2, r - 1) ? col : W, edge, 1);
  }
  function twinkle(t, period, at, x, y, size = 4, col = "#ffe66d", edge = K) {
    const k = ((t - at) % period + period) % period;
    if (k < 8) spark(x, y, [0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size, col, edge);
  }

  function art(t) {
    const cx = 33.5, cy = 33.5;
    let grow = 1;
    if (t >= 8 && t < 14) grow = 1 - (t - 7) / 6;
    else if (t >= 14 && t < 30) grow = 1 - Math.pow(1 - (t - 14) / 16, 3);
    const rr = 14 + 5 * grow;
    const rot = t / 48 * Math.PI / 2;
    const wave = rr - 2;
    paint(minus(ell(cx, cy, wave + 2.3), ell(cx, cy, wave - 2)), (x, y) =>
      (x + y * 2) % 7 === 0 ? "#f4feff" : pick(["#9ee4fc", "#62c4f2", "#3c98dc"], (x + y - 16) / 70, x, y), "#16356e", 1);
    for (let i = 0; i < 8; i++) {
      const a = rot + (i + 0.5) * TAU / 8 - Math.PI / 2;
      const ux = Math.cos(a), uy = Math.sin(a);
      const at = (d, s) => [cx + ux * d - uy * s, cy + uy * d + ux * s];
      paint(poly([at(rr + 5.5, 0), at(rr - 1, 2.8), at(rr - 4.5, 0), at(rr - 1, -2.8)]),
        (x, y) => (x - cx) * -uy + (y - cy) * ux > 0 ? "#b4ecff" : "#e8fbff", "#16356e", 1);
    }
    for (let i = 0; i < 8; i++) {
      const a = rot + i * TAU / 8 - Math.PI / 2, long = i % 2 === 0;
      const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
      const at = (d, s) => [cx + ux * d + nx * s, cy + uy * d + ny * s];
      const hw = (long ? 5 : 3.8) * (0.6 + 0.4 * grow);
      const out = rr + (long ? 9.3 : 6.5), mid = rr + (long ? 1 : 0.5), inner = rr - 6;
      const shard = poly([at(out, 0), at(mid, hw), at(inner, 0), at(mid, -hw)]);
      const lightSide = (nx * -0.6 + ny * -0.8) > 0 ? 1 : -1;
      paint(shard, (x, y) => {
        const s = ((x - cx) * nx + (y - cy) * ny) * lightSide;
        const d = (x - cx) * ux + (y - cy) * uy;
        if (s > 0.4) return d > mid ? "#f2fdff" : "#c4f0ff";
        if (s < -0.4) return d > mid ? "#6cccf4" : "#409ee0";
        return "#ffffff";
      }, "#16356e", 1);
    }
    const spin = t / 48 * Math.PI / 3;
    const arms = [];
    for (let i = 0; i < 6; i++) {
      const a = spin + i * TAU / 6 - Math.PI / 2;
      const ux = Math.cos(a), uy = Math.sin(a);
      arms.push(seg(cx, cy, cx + ux * 9.5, cy + uy * 9.5, 0.85));
      const bx = cx + ux * 5.5, by = cy + uy * 5.5;
      for (const d of [-0.8, 0.8]) arms.push(seg(bx, by, bx + Math.cos(a + d) * 3.4, by + Math.sin(a + d) * 3.4, 0.6));
    }
    paint(uni(...arms), (x, y) => Math.hypot(x - cx, y - cy) < 4 ? "#ffffff" : "#d4f6ff", "#1c4a8c", 1);
    paint(ell(cx, cy, 2), "#ffffff", "#62c0f0", 1);
    for (let i = 0; i < 8; i++) {
      const p = ((t + i * 13) % 24) / 24;
      const a = i * TAU / 8 + TAU / 16 + p * 0.3, d = 20 + p * 10;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      if (p > 0.2 && p < 0.85) paint(box(Math.round(x), Math.round(y), p < 0.6 ? 2 : 1, p < 0.6 ? 2 : 1), "#e8fbff", "#2a62a8", 1);
    }
    twinkle(t, 48, 0, 12, 12, 4, "#90dcfa", "#16356e");
    twinkle(t, 48, 16, 55, 14, 4, "#90dcfa", "#16356e");
    twinkle(t, 48, 30, 54, 54, 4, "#90dcfa", "#16356e");
    twinkle(t, 48, 40, 13, 53, 4, "#90dcfa", "#16356e");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_ice_freeze_ring_16bit;
},
function(){
const fx_heal_plus_green_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1;
  }
  function paint(s, fill, edge = K, thick = 2) {
    const x0 = Math.max(1, Math.floor(s.b[0])), y0 = Math.max(1, Math.floor(s.b[1]));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2])), y1 = Math.min(N - 2, Math.ceil(s.b[3]));
    mask.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (s.p(x, y)) mask[y * N + x] = 1;
    }
    if (edge) {
      const e = rgb(edge);
      for (let y = Math.max(1, y0 - thick); y <= Math.min(N - 2, y1 + thick); y++) {
        for (let x = Math.max(1, x0 - thick); x <= Math.min(N - 2, x1 + thick); x++) {
          const i = y * N + x;
          if (mask[i]) continue;
          if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] || (thick > 1 &&
            (has(x - 2, y) || has(x + 2, y) || has(x, y - 2) || has(x, y + 2) ||
             has(x - 1, y - 1) || has(x + 1, y - 1) || has(x - 1, y + 1) || has(x + 1, y + 1)))) screen[i] = e;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[y * N + x]) continue;
        const c = typeof fill === "function" ? fill(x, y) : fill;
        if (c) screen[y * N + x] = rgb(c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) screen[y * N + x] = rgb(c);
  }
  function ell(cx, cy, rx, ry = rx) {
    const a = rx + 0.3, b = ry + 0.3;
    return { b: [cx - a, cy - b, cx + a, cy + b], p: (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 };
  }
  function box(x, y, w, h, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    return {
      b: [x, y, x1, y1],
      p: (i, j) => {
        if (i < x || i > x1 || j < y || j > y1) return false;
        const dx = Math.max(x + r - i, 0, i - (x1 - r)), dy = Math.max(y + r - j, 0, j - (y1 - r));
        return dx * dx + dy * dy <= r * r + r * 0.6;
      }
    };
  }
  function seg(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return {
      b: [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R],
      p: (x, y) => {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        return ex * ex + ey * ey <= w * w;
      }
    };
  }
  function uni(...list) {
    return {
      b: [Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])),
          Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3]))],
      p: (x, y) => list.some(s => s.p(x, y))
    };
  }
  function minus(a, b) {
    return { b: a.b, p: (x, y) => a.p(x, y) && !b.p(x, y) };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function vg(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function bevel(light, mid, dark, w = 2) {
    return (x, y) => {
      for (let k = 1; k <= w; k++) {
        if (!has(x - k, y) || !has(x, y - k)) return light;
        if (!has(x + k, y) || !has(x, y + k)) return dark;
      }
      return typeof mid === "function" ? mid(x, y) : mid;
    };
  }
  function spark(x, y, size, col = "#ffe66d", edge = K) {
    const r = Math.round(size);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const k = r >= 4 ? 1 : 0;
    const shape = {
      b: [x - r, y - r, x + r, y + r],
      p: (i, j) => {
        const a = Math.abs(i - x), b = Math.abs(j - y);
        return (a === 0 && b <= r) || (b === 0 && a <= r) || (a <= k && b <= k) || (r >= 3 && a === 1 && b === 1);
      }
    };
    paint(shape, (i, j) => Math.abs(i - x) + Math.abs(j - y) >= Math.max(2, r - 1) ? col : W, edge, 1);
  }
  function twinkle(t, period, at, x, y, size = 4, col = "#ffe66d", edge = K) {
    const k = ((t - at) % period + period) % period;
    if (k < 8) spark(x, y, [0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size, col, edge);
  }

  function plus(x, y, len, half, r = 0) {
    return uni(box(Math.round(x - half), Math.round(y - len), Math.round(half * 2) + 1, Math.round(len * 2) + 1, r),
      box(Math.round(x - len), Math.round(y - half), Math.round(len * 2) + 1, Math.round(half * 2) + 1, r));
  }
  function rise(t, i, x, off, size) {
    const p = ((t + off) % 48) / 48;
    const px = Math.round(x + 1.6 * Math.sin(p * TAU + i)), py = Math.round(54 - p * 45);
    const grow = p < 0.1 || p > 0.88 ? 0 : p < 0.2 || p > 0.76 ? 1 : 2;
    const s = Math.max(0, size - (2 - grow));
    if (s === 0) {
      spark(px, py, 1, "#9cffc0", "#0e6b45");
      return;
    }
    const len = [0, 2, 3, 4][s], half = s > 1 ? 1 : 0;
    for (let y = py + len + 3; y < py + len + 3 + s * 2; y++) if (y < 55) dot(px, y, y % 2 ? "#6cf0a4" : "#2cc474");
    paint(plus(px, py, len, half), (a, b) => {
      if (a === px && Math.abs(b - py) < len || b === py && Math.abs(a - px) < len) return "#ffffff";
      return a < px || b < py ? "#c4ffdc" : "#4ce890";
    }, "#0a5238", 1);
  }
  function art(t) {
    const bob = Math.round(1.6 * Math.sin(t / 48 * TAU));
    const q = (t % 24) / 24;
    paint(minus(ell(33.5, 55, 23, 7), ell(33.5, 55, 19, 4.6)), (x, y) => y < 55 ? "#3cdc84" : "#8cffbc", "#0e6b45", 1);
    const halo = 5 + q * 13;
    paint(minus(ell(33.5, 55, halo, halo * 0.28), ell(33.5, 55, halo - 2.2, halo * 0.28 - 1.2)), "#b4ffd4", "#2cb46c", 1);
    paint(ell(33.5, 55, 4, 1.4), "#f0fff6", "#7cf0ac", 1);
    for (let y = 28; y < 52; y++) {
      for (let x = 14; x <= 53; x++) {
        const edge = Math.abs(x - 33.5) / 20;
        if ((x + y * 3) % 7 === 0 && (y + t) % 8 < 3 && edge < 0.4 + (y - 28) / 40) dot(x, y, y > 43 ? "#4ce890" : "#8cffbc");
      }
    }
    rise(t, 0, 14, 4, 3);
    rise(t, 1, 53, 22, 3);
    rise(t, 2, 22, 30, 2);
    rise(t, 3, 46, 40, 2);
    const cy = 30 + bob;
    paint(plus(33.5, cy, 13.5, 5.5, 3), bevel("#d2ffdf", vg(cy - 13, cy + 13, ["#5cf096", "#36da7c", "#20b866", "#129452"]), "#0b7046", 3), "#06382c", 2);
    paint(plus(33.5, cy, 8, 1.5, 1), (x, y) => y > cy + 2 ? "#d0ffe0" : "#ffffff", "#1aa45e", 1);
    paint(seg(30, cy - 11, 30, cy - 8, 0.7), "#ffffff", null);
    rise(t, 4, 19, 27, 1);
    rise(t, 5, 50, 2, 2);
    rise(t, 6, 13, 41, 2);
    rise(t, 7, 54, 13, 1);
    twinkle(t, 48, 6, 49, 15, 4, "#9cffc0", "#0a5238");
    twinkle(t, 48, 28, 16, 20, 4, "#9cffc0", "#0a5238");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_heal_plus_green_16bit;
}
]);
