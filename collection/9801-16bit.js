window.pixelBatch("9801-16bit",[
function(){
const ui_bar_chart_16bit = (() => {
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

  const BARS = [
    { x: 9, h: 19, c: ["#b4d4ff", "#5596ff", "#3573e4", "#2350b0"] },
    { x: 26, h: 29, c: ["#d2fbff", "#4fdcf6", "#24b4dc", "#157ca8"] },
    { x: 43, h: 40, c: ["#d4ffc4", "#5ee470", "#30b854", "#1a7c40"] }
  ];
  function grow(t, i) {
    if (t < 24) return 1;
    if (t < 30) return 1 - (t - 23) / 6 * 0.74;
    const u = clamp01((t - 30 - i * 3) / 9) - 1;
    return 0.26 + 0.74 * (1 + 2.2 * u * u * u + 1.2 * u * u);
  }
  function art(t) {
    paint(uni(poly([[6, 55], [11, 50.5], [62, 50.5], [57.5, 55]]), box(6, 55, 52, 5),
      poly([[57, 55], [62, 50.5], [62, 55], [57, 60]])), (x, y) => {
      if (y < 55 && x + y < 112) return y === 51 ? "#f2f5ff" : "#cdd5ee";
      if (x > 57) return "#6a7099";
      return y === 55 ? "#eef1ff" : y >= 58 ? "#7d84ad" : "#a4acd0";
    });
    const sweep = (t % 24) * 7 - 4;
    BARS.forEach((bar, i) => {
      const x = bar.x, c = bar.c, top = 54 - Math.round(bar.h * grow(t, i)), h = 54 - top;
      paint(uni(box(x, top, 11, h), poly([[x, top + 0.5], [x + 4, top - 4], [x + 15.5, top - 4], [x + 11, top + 0.5]]),
        poly([[x + 11, top], [x + 15.5, top - 4], [x + 15.5, 50], [x + 11, 54.5]])), (px, py) => {
        const k = px - x, shine = t < 24 && px + py * 0.5 >= sweep + 14 && px + py * 0.5 < sweep + 18;
        if (py < top) return py === top - 1 || shine ? "#ffffff" : c[0];
        if (k > 10) return k === 11 ? c[3] : shine ? c[2] : c[3];
        if (py === top) return "#ffffff";
        if (shine) return k < 3 ? "#ffffff" : c[0];
        if (k === 0 || k === 2) return c[0];
        if (k >= 9) return c[2];
        return pick([c[1], c[1], c[2]], (py - top) / (h + 1), px, py, 0.9);
      });
    });
    twinkle(t, 48, 0, 58, 11, 5);
    twinkle(t, 48, 10, 13, 26, 4);
    twinkle(t, 48, 17, 30, 17, 3, "#8ff0ff");
    twinkle(t, 48, 42, 57, 12, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_bar_chart_16bit;
},
function(){
const ui_shield_check_16bit = (() => {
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

  function crest(cx, top, w, h) {
    const side = [[0.34, 2.5], [0.74, 4.5], [1, 5], [1, h * 0.4], [0.93, h * 0.58], [0.75, h * 0.74], [0.46, h * 0.89]];
    return poly([[cx, top]]
      .concat(side.map(q => [cx + q[0] * w, top + q[1]]))
      .concat([[cx, top + h]])
      .concat(side.slice().reverse().map(q => [cx - q[0] * w, top + q[1]])));
  }
  function art(t) {
    const dy = Math.round(Math.sin(t / 48 * TAU));
    const sweep = ((t + 8) % 24) * 7 - 14;
    const lit = (x, y) => {
      const v = x + (y - dy) * 0.6 - sweep;
      return (v >= 0 && v < 6) || (v >= 9 && v < 11);
    };
    paint(crest(33.5, 7 + dy, 24, 54), bevel("#e2ffd9", (x, y) => lit(x, y) ? "#f4fff0" : x < 34 ? "#8ef09a" : "#55cf78", "#1c8a4c", 2));
    paint(crest(33.5, 12 + dy, 19, 43), (x, y) => {
      if (!has(x, y - 2)) return "#1b8048";
      if (lit(x, y)) return x < 34 ? "#a6f7b4" : "#7fe89a";
      const ramp = x < 34 ? ["#52e276", "#3fce66", "#30b659", "#279c4e"] : ["#35bd5e", "#2aa553", "#218c48", "#1a723d"];
      return pick(ramp, (y - 12 - dy) / 44, x, y);
    }, "#14603a", 1);
    const check = (ox, oy) => uni(seg(22.5 + ox, 32.5 + oy + dy, 30 + ox, 40 + oy + dy, 3.4),
      seg(30 + ox, 40 + oy + dy, 45.5 + ox, 24 + oy + dy, 3.4));
    paint(check(1, 2), "#136338", null);
    paint(check(0, 0), bevel("#ffffff", "#ffffff", "#c2e8d6", 1), "#14503a", 1);
    twinkle(t, 48, 2, 55, 11 + dy, 5);
    twinkle(t, 48, 26, 12, 47, 4, "#9dffb0");
    twinkle(t, 48, 36, 53, 49, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_shield_check_16bit;
},
function(){
const gui_heart_half_16bit = (() => {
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
  function both(a, b) {
    return { b: a.b, p: (x, y) => a.p(x, y) && b.p(x, y) };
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

  function heart(s) {
    const q = [];
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU;
      const X = 16 * Math.sin(a) ** 3;
      const Y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
      q.push([33.5 + X * 1.62 * s, 34 - (Y + 2.55) * 1.62 * s]);
    }
    return poly(q);
  }
  const BEAT = [0, 0, 1, 2, 3, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  function art(t) {
    const b = BEAT[t];
    paint(heart(1), bevel("#8a85a6", ball(40, 25, 27, 29, ["#2b2639", "#37324a", "#454058", "#565069", "#68627e"]), "#221e30", 2));
    paint(seg(45, 16.5, 51, 17.5, 1.1), "#8e89ab", null);
    paint(seg(52.5, 19, 54.5, 23, 1.1), "#8e89ab", null);
    const s = 1 + b * 0.024;
    const deep = b >= 2 ? ["#a51030", "#cf1c36", "#ef2f40", "#ff545a", "#ff8078"] : ["#8c0c2c", "#b51532", "#da2539", "#f7404c", "#ff6b68"];
    paint(both(heart(s), box(0, 0, 34, 68)), bevel("#ff9d93", ball(23, 24, 27, 30, deep), "#78082a", 2));
    paint(uni(seg(13.5, 24 - b, 16, 18.5 - b, 2), seg(16.5, 17.5 - b, 20, 15.5 - b, 2)), "#ffd9d4", null);
    paint(ell(13.5, 29.5 - b, 1.3), W, null);
    for (let y = 22; y < 50; y++) dot(32, y, y < 34 || b >= 2 ? "#ff7b74" : "#e8424b");
    if (b >= 2) {
      paint(seg(8.5, 8.5, 11, 11.5, 0.8), "#ff6b68", K, 1);
      paint(seg(17, 5, 18, 7.5, 0.8), "#ff6b68", K, 1);
      paint(seg(5, 16, 7, 17, 0.8), "#ff6b68", K, 1);
    }
    twinkle(t, 24, 12, 55, 11, 3, "#c9c4e4");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_heart_half_16bit;
},
function(){
const gui_star_three_16bit = (() => {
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function twinkle(t, period, at, x, y, size = 4, col = "#ffe66d", edge = K) {
    const k = ((t - at) % period + period) % period;
    if (k < 8) spark(x, y, [0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size, col, edge);
  }

  const GOLD = ["#c46a14", "#e28c1c", "#f7ab28", "#ffc935", "#ffe152", "#fff08c"];
  function gold(cx, cy, R, r, rot, flash) {
    paint(poly(star5(cx, cy, R, r, rot)), (x, y) => {
      if (!has(x - 1, y - 1)) return "#fff8bc";
      if (!has(x + 1, y + 1) || !has(x, y + 2)) return "#b85c10";
      const a = Math.atan2(y - cy, x - cx), top = rot - Math.PI / 2;
      const step = TAU / 5;
      const tip = top + Math.round((a - top) / step) * step;
      let diff = a - tip;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      const normal = tip + (diff < 0 ? -1.35 : 1.35);
      const v = 0.56 + 0.44 * Math.cos(normal + Math.PI * 0.7) + (flash ? 0.25 : 0);
      return pick(GOLD, v, x, y, 0.4);
    }, "#52200c", 2);
    dot(cx - R * 0.22, cy - R * 0.22, W);
    dot(cx - R * 0.22 + 1, cy - R * 0.22, "#fff8bc");
    dot(cx - R * 0.22, cy - R * 0.22 + 1, "#fff8bc");
  }
  function art(t) {
    const stars = [[17, 40, 10, 4.9, -0.24, 4], [33.5, 27, 15, 7.3, 0, 15], [50, 40, 10, 4.9, 0.24, 26]];
    for (const i of [0, 2, 1]) {
      const [x, y, R, r, rot, at] = stars[i];
      const u = t >= at && t < at + 9 ? Math.sin((t - at) / 9 * Math.PI) : 0;
      const s = 1 + 0.13 * u - (t >= at + 9 && t < at + 11 ? 0.05 : 0);
      gold(x, y - Math.round(3 * u), R * s, r * s, rot, u > 0.7);
    }
    twinkle(t, 48, 7, 10, 27, 4);
    twinkle(t, 48, 18, 48, 12, 5);
    twinkle(t, 48, 29, 58, 27, 4);
    twinkle(t, 48, 38, 20, 13, 3);
    twinkle(t, 48, 43, 34, 52, 3);
    paint(ell(23, 53, 1.2), "#ffd23f", "#52200c", 1);
    paint(ell(44, 53, 1.2), "#ffd23f", "#52200c", 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_star_three_16bit;
},
function(){
const gui_coin_gold_spin_16bit = (() => {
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
  function both(a, b) {
    return { b: a.b, p: (x, y) => a.p(x, y) && b.p(x, y) };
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
  function twinkle(t, period, at, x, y, size = 4, col = "#ffe66d", edge = K) {
    const k = ((t - at) % period + period) % period;
    if (k < 8) spark(x, y, [0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size, col, edge);
  }

  function art(t) {
    const a = t / 24 * Math.PI, c = Math.cos(a), s = Math.sin(a);
    const R = 24.5, cy = 32.5, w = Math.max(1.6, R * Math.abs(c)), off = (c >= 0 ? 1 : -1) * s * 4.5;
    const fx = 33.5 + off, bx = 33.5 - off, k = w / R;
    const side = {
      b: [Math.min(fx, bx) - w - 1, cy - R - 1, Math.max(fx, bx) + w + 1, cy + R + 3],
      p: (x, y) => [0, 1, 2, 3].some(down => {
        const v = (y - cy - down) / (R + 0.3);
        if (v * v > 1) return false;
        const hw = (w + 0.3) * Math.sqrt(1 - v * v);
        return x >= Math.min(fx, bx) - hw && x <= Math.max(fx, bx) + hw;
      })
    };
    paint(side, (x, y) => {
      if (y % 3 === 0) return "#8a480a";
      return pick(["#f0a920", "#d98c14", "#b96d0e", "#9a560c"], (y - cy + R) / (R * 2), x, y);
    });
    const face = ell(fx, cy, w, R);
    paint(face, bevel("#fff6a8", (x, y) => x + y < fx + cy - 8 ? "#ffd840" : "#f5b526", "#d2820f", 2), "#8a4a08", 1);
    if (w > 5) {
      paint(ell(fx, cy, w * 0.76, R * 0.76), (x, y) => {
        if (!has(x - 1, y) || !has(x, y - 2)) return "#a85f0a";
        if (!has(x + 1, y) || !has(x, y + 2)) return "#ffe772";
        return pick(["#ffd23a", "#f8bd29", "#eda81d", "#dd9214"], ((x - fx) / k + (y - cy) + 38) / 76, x, y);
      }, null);
      const squash = q => q.map(v => [fx + (v[0] - fx) * k, v[1]]);
      paint(poly(squash(star5(fx + 1.4, cy + 2.4, 13, 5.8))), "#a45a08", null);
      paint(poly(squash(star5(fx, cy + 1, 13, 5.8))), (x, y) => {
        if (!has(x - 1, y) || !has(x, y - 1)) return "#fffbd0";
        return (x - fx) < 0 ? "#fff08a" : "#ffd848";
      }, "#b86d0c", 1);
      const sweep = fx + cy - 34 + (t % 24) * 9;
      paint(both(face, { b: face.b, p: (x, y) => x + y >= sweep && x + y < sweep + 4 }), "#fffce0", null);
    } else if (w > 2.5) {
      paint(ell(fx, cy, w * 0.4, R * 0.7), "#ffd23a", null);
    }
    twinkle(t, 24, 0, 51, 13, 5);
    twinkle(t, 24, 12, 13, 51, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_coin_gold_spin_16bit;
},
function(){
const gui_gem_diamond_ui_16bit = (() => {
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

  const GEM = ["#1e5a9c", "#2a7ec4", "#3ca2de", "#5fc6ee", "#93e2f8", "#c8f4ff", "#f6feff"];
  function art(t) {
    const dy = Math.round(2 * Math.sin(t / 48 * TAU));
    const P = (x, y) => [x, y + dy];
    const T1 = P(19.5, 13), T3 = P(33.5, 13), T2 = P(47.5, 13);
    const G0 = P(7.5, 27), G1 = P(20, 27), G2 = P(33.5, 27), G3 = P(47, 27), G4 = P(59.5, 27);
    const tip = P(33.5, 59);
    paint(poly([T1, T2, G4, tip, G0]), GEM[3]);
    const facets = [
      [[G0, T1, G1], 3], [[T1, T3, G1], 4], [[G1, T3, G3], 5], [[T3, T2, G3], 3], [[T2, G4, G3], 1],
      [[G0, G1, tip], 2], [[G1, G2, tip], 4], [[G2, G3, tip], 2], [[G3, G4, tip], 1]
    ];
    const order = [0, 1, 2, 3, 4, 8, 7, 6, 5];
    facets.forEach(([q, base], i) => {
      const dist = Math.abs(((t / 24 * 9 - order.indexOf(i)) % 9 + 9) % 9);
      const glow = dist < 1 ? 2 : dist < 2 ? 1 : 0;
      paint(poly(q), (x, y) => {
        const level = base + glow;
        const v = (x - 8) / 52 * 0.5 + (y - 13 - dy) / 46 * 0.5;
        return pick(GEM, (level + (0.45 - v) * 1.8 + 0.5) / 7, x, y, 0.5);
      }, null);
    });
    const ridge = (a, b, c) => paint(seg(a[0], a[1], b[0], b[1], 0.6), c, null);
    for (const [a, b] of [[T1, G1], [G1, T3], [T3, G3], [G3, T2]]) ridge(a, b, "#e9fdff");
    for (const g of [G1, G2, G3]) ridge(g, tip, "#b4ecfc");
    ridge(T1, T2, "#ffffff");
    ridge([G0[0] + 1, G0[1]], [G4[0] - 1, G4[1]], "#ffffff");
    ridge([G0[0] + 2, G0[1] + 1.5], [G4[0] - 2, G4[1] + 1.5], "#2a7ec4");
    paint(poly([P(22, 16), P(28, 16), P(19, 24), P(15, 24)]), "#ffffff", null);
    paint(seg(25, 32 + dy, 30, 45 + dy, 0.9), "#eefdff", null);
    twinkle(t, 48, 0, 10, 12, 4, "#9fe8ff");
    twinkle(t, 48, 12, 56, 47, 4, "#9fe8ff");
    twinkle(t, 48, 24, 57, 12, 3, "#ffe66d");
    twinkle(t, 48, 33, 11, 47, 3, "#ffe66d");
    twinkle(t, 48, 42, 40, 22 + dy, 3, "#9fe8ff", "#1e5a9c");
    for (let i = 0; i < 4; i++) {
      const a = t / 48 * TAU + i * TAU / 4 + 0.6;
      const x = 33.5 + Math.cos(a) * 27, y = 40 + Math.sin(a) * 17;
      if (y > 44 || y < 30) spark(x, y, 1, "#5fc6ee", "#1e5a9c");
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
return gui_gem_diamond_ui_16bit;
},
function(){
const gui_flag_checkpoint_16bit = (() => {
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
  function twinkle(t, period, at, x, y, size = 4, col = "#ffe66d", edge = K) {
    const k = ((t - at) % period + period) % period;
    if (k < 8) spark(x, y, [0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size, col, edge);
  }

  function art(t) {
    const w = t / 24 * TAU * 2;
    const wave = u => 4.3 * u * Math.sin(u * 7.5 - w);
    const top = x => 11 + (x - 17) / 41 * 11.5 + wave((x - 17) / 41);
    const bottom = x => 37 - (x - 17) / 41 * 11 + wave((x - 17) / 41);
    paint(ell(17, 58, 12.5, 4.5), bevel("#cfcbe0", "#9a94b4", "#5f597a", 2));
    paint(box(9, 52, 17, 8, 3), bevel("#e1def0", (x, y) => y > 56 ? "#8a84a6" : "#aaa4c2", "#646080", 2), "#3c3454", 1);
    dot(13, 56, "#6d6890"); dot(14, 57, "#6d6890"); dot(21, 54, "#6d6890");
    for (const [gx, gy] of [[6, 60], [27, 59]]) {
      paint(uni(seg(gx, gy, gx - 2, gy - 4, 0.9, 0.4), seg(gx + 1, gy, gx + 1, gy - 6, 1.1, 0.4), seg(gx + 2, gy, gx + 4, gy - 3, 0.9, 0.4)), "#5fd064", K, 1);
    }
    paint(box(13, 11, 4, 43), x => ["#f8fbff", "#d0d8ec", "#959fbc", "#626a8c"][x - 13]);
    paint({
      b: [17, 5, 58, 43],
      p: (x, y) => x >= 17 && x <= 57 && y >= top(x) && y <= bottom(x)
    }, (x, y) => {
      const u = (x - 17) / 41, slope = Math.cos(u * 7.5 - w);
      if (y - top(x) < 1.6) return slope > 0 ? "#ffa08a" : "#ff6d5c";
      if (bottom(x) - y < 2) return "#8c0b2c";
      if (x < 19) return "#b00f2e";
      if (slope > 0.55) return "#ff5a4c";
      if (slope < -0.55) return "#c0132f";
      return pick(["#f23a3c", "#e52a36", "#d41f34"], (y - top(x)) / (bottom(x) - top(x) + 1), x, y);
    });
    const ey = (top(30) + bottom(30)) / 2;
    paint(poly(star5(30, ey, 7, 3.2)), (x, y) => y < ey ? "#ffffff" : "#ffe3d6", "#98102c", 1);
    paint(ell(14.5, 9.5, 3.6), ball(14.5, 9.5, 3.8, 3.8, ["#a8600c", "#e29a18", "#ffcc3a", "#fff08a", "#ffffff"]));
    for (const [y, off, len] of [[45, 0, 11], [50, 13, 8], [55, 7, 6]]) {
      const x = 25 + (t + off) % 24;
      for (let i = 0; i < len; i++) {
        const yy = y - (i >= len - 2 ? i - len + 3 : 0);
        dot(x + i, yy, i > len - 5 ? "#5d6c9c" : "#97a6cc");
      }
      dot(x + len - 2, y - 3, "#5d6c9c");
    }
    twinkle(t, 24, 3, 21, 9, 3);
    twinkle(t, 24, 15, 55, 48, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_flag_checkpoint_16bit;
},
function(){
const gui_key_gold_ui_16bit = (() => {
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

  function art(t) {
    const cx = 33.5, cy = 33.5;
    paint(ell(cx, cy, 26.5), bevel("#f4f8ff", (x, y) => pick(["#c3d0f0", "#a3b1da", "#808cbc"], (x + y - 20) / 96, x, y), "#4d5788", 3));
    paint(ell(cx, cy, 21.5), (x, y) => {
      if (!has(x, y - 3) || !has(x - 2, y)) return "#131740";
      return pick(["#1f2660", "#263174", "#30408c", "#3e54a8"], (y - 12) / 44, x, y);
    }, "#2a2f5c", 1);
    for (const [x, y] of [[33.5, 9.5], [57.5, 33.5], [33.5, 57.5], [9.5, 33.5]]) {
      paint(ell(x, y, 1.4), "#ffd23f", "#5a3a10", 1);
    }
    const a = -Math.PI / 4 + 0.13 * Math.sin(t / 24 * TAU);
    const dx = Math.cos(a), dy = Math.sin(a);
    const key = (ox, oy, test) => ({
      b: [9, 9, 58, 58],
      p: (x, y) => {
        const px = x - cx - ox, py = y - cy - oy;
        return test(px * dx + py * dy, py * dx - px * dy);
      }
    });
    const shape = (u, v) => {
      const d = Math.hypot(u + 11, v);
      if (d <= 8.8 && d >= 4.4) return true;
      if (u >= -3.5 && u <= 19 && Math.abs(v) <= 2.4) return true;
      if (u >= -0.5 && u <= 2.5 && Math.abs(v) <= 4.6) return true;
      if (v >= 0 && v <= 9 && u >= 9.5 && u <= 13) return true;
      return v >= 0 && v <= 7.5 && u >= 15.5 && u <= 19;
    };
    paint(key(2, 2, shape), "#121538", null);
    paint(key(0, 0, shape), bevel("#fff8b8", (x, y) => {
      const u = (x - cx) * dx + (y - cy) * dy, v = (y - cy) * dx - (x - cx) * dy;
      if (u > -2 && u < 1.5) return u < 0 ? "#ffe25a" : "#e89c18";
      return v < -0.4 ? "#ffe056" : v < 1.4 ? "#ffc62e" : "#eda01c";
    }, "#b86a0c", 1), "#4a2008", 2);
    const bx = cx - 18 * dx, by = cy - 18 * dy;
    paint(ell(bx, by, 2.2), ball(bx, by, 2.6, 2.6, ["#8c0a30", "#d41c40", "#ff5064", "#ff9aa0"]), "#6a2c06", 1);
    dot(bx - 1, by - 1, W);
    const tx = cx + 19 * dx, ty = cy + 19 * dy;
    const pulse = t % 24;
    if (pulse < 14) spark(tx + 1, ty - 1, [1, 2, 3, 4, 5, 6, 6, 5, 4, 4, 3, 2, 1, 1][pulse]);
    twinkle(t, 48, 14, 17, 20, 3, "#9fd8ff", "#131740");
    twinkle(t, 48, 34, 47, 49, 3, "#9fd8ff", "#131740");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_key_gold_ui_16bit;
},
function(){
const gui_potion_slot_16bit = (() => {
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
  function both(a, b) {
    return { b: a.b, p: (x, y) => a.p(x, y) && b.p(x, y) };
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

  function art(t) {
    const phase = t / 48 * TAU;
    const near = (x, y) => {
      const d = Math.atan2(y - 33.5, x - 33.5) - phase * 2;
      return Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
    };
    paint(box(6, 6, 56, 56, 10), bevel("#c4d8ff", (x, y) => {
      const d = near(x, y);
      if (d < 0.28) return "#f2fbff";
      if (d < 0.6) return "#a6dcff";
      return pick(["#7d97e0", "#647ec8", "#5068b0"], (x + y - 12) / 112, x, y);
    }, "#303e7c", 2));
    paint(box(12, 12, 44, 44, 5), (x, y) => {
      if (!has(x, y - 2) || !has(x - 2, y)) return "#10133a";
      if (!has(x, y + 1) || !has(x + 1, y)) return "#4a5cb0";
      return pick(["#1a1f4a", "#222a60", "#2b3678", "#37468e"], 1 - Math.hypot(x - 33.5, y - 38) / 30, x, y);
    }, "#1d2250", 1);
    for (const [x, y] of [[9, 9], [58, 9], [9, 58], [58, 58]]) {
      paint(ell(x, y, 1.4), "#ffd75a", "#27305e", 1);
    }
    const bottle = uni(ell(33.5, 40.5, 14.5, 12.5), box(29, 23, 10, 10));
    paint(bottle, bevel("#ffffff", "#a4cdf0", "#6c93c8", 2), "#0d0a24", 2);
    const level = x => 36.5 + 1.5 * Math.sin(x * 0.42 + phase * 3);
    const liquid = both(ell(33.5, 40.5, 12, 10.2), { b: [0, 0, 67, 67], p: (x, y) => y >= level(x) });
    paint(liquid, (x, y) => {
      if (y - level(x) < 1.4) return "#ffb4ac";
      return ball(31, 39, 15, 14, ["#72082a", "#9e102e", "#cc1e36", "#f23c48", "#ff7870"])(x, y);
    }, null);
    for (let i = 0; i < 3; i++) {
      const rise = (t / 2 + i * 4) % 12;
      const x = 28 + i * 6 + Math.round(Math.sin(rise + i)), y = 48 - rise * 0.8;
      if (y > level(x) + 2) {
        dot(x, y, "#ffd0c8");
        if (i === 1) { dot(x + 1, y, "#ff9a90"); dot(x, y + 1, "#ff9a90"); }
      }
    }
    paint(box(27, 20, 14, 5, 2), bevel("#ffffff", "#cbe6ff", "#7ea2d4", 1), "#0d0a24", 1);
    paint(box(29, 14, 10, 6, 1), bevel("#ffd59a", (x, y) => (x * 3 + y * 5) % 7 === 0 ? "#a86a34" : "#cd9052", "#85501f", 1), "#0d0a24", 1);
    paint(uni(seg(23.5, 37, 22.5, 42, 1), seg(22.5, 42, 25.5, 47, 1)), "#ffffff", null);
    paint(ell(26, 33, 1.3), "#ffffff", null);
    paint(seg(31, 26, 31, 30, 0.6), "#ffffff", null);
    twinkle(t, 48, 4, 45, 24, 4);
    twinkle(t, 48, 28, 20, 20, 3, "#9fd8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_potion_slot_16bit;
},
function(){
const gui_map_pin_quest_16bit = (() => {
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

  function art(t) {
    const cx = 33.5, cy = 39;
    const p = t % 24, lit = p < 8;
    const ring = lit ? ["#ffffe4", "#ffda4c", "#d8901c"] : ["#fff2a0", "#efb22a", "#a25e0e"];
    paint(ell(cx, cy, 22.5), bevel(ring[0], (x, y) => pick([ring[1], ring[1], ring[2]], (x + y - 30) / 86, x, y), ring[2], 2));
    paint(ell(cx, cy, 17), (x, y) => {
      if (!has(x, y - 2) || !has(x - 2, y)) return "#b08a54";
      const land = Math.hypot((x - 24) / 1.3, y - 34) < 6 || Math.hypot(x - 45, (y - 46) * 1.4) < 8;
      if (land) return Math.hypot((x - 23) / 1.3, y - 33) < 3 || Math.hypot(x - 44, (y - 45) * 1.4) < 4 ? "#a8d468" : "#7ab04c";
      const river = Math.abs(x - (44 + 3 * Math.sin(y * 0.33))) < 1.6 && y < 40;
      if (river) return "#5cbce4";
      return pick(["#fff0c4", "#f5dfa8", "#e6c886"], (x - cx + y - cy + 30) / 60, x, y);
    }, "#6a3a08", 1);
    for (const [x, y] of [[21, 47], [24, 49], [27, 50], [30, 48], [31, 45]]) {
      dot(x, y, "#b0402a"); dot(x + 1, y, "#b0402a");
    }
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + TAU / 16;
      dot(cx + Math.cos(a) * 19.8, cy + Math.sin(a) * 19.8, "#fff6c0");
    }
    paint(ell(34, 44, 6.5, 2.6), "#8a5a2a", "#5a3210", 1);
    paint(box(32, 11, 3, 33), x => ["#ffffff", "#b8c2dc", "#6a7498"][x - 32]);
    const w = t / 24 * TAU * 2;
    const wave = u => 2.6 * u * Math.sin(u * 7 - w);
    const top = x => 10 + (x - 35) / 20 * 7.5 + wave((x - 35) / 20);
    const bottom = x => 27 - (x - 35) / 20 * 7.5 + wave((x - 35) / 20);
    paint({
      b: [35, 6, 55, 31],
      p: (x, y) => x >= 35 && x <= 55 && y >= top(x) && y <= bottom(x)
    }, (x, y) => {
      const slope = Math.cos((x - 35) / 20 * 7 - w);
      if (y - top(x) < 1.5) return "#ff8a74";
      if (bottom(x) - y < 1.5) return "#900c28";
      return slope > 0.5 ? "#ff5448" : slope < -0.5 ? "#be122c" : "#e62a36";
    });
    paint(ell(33, 9, 2.6), ball(33, 9, 2.8, 2.8, ["#a8600c", "#e8a01c", "#ffd448", "#fff6b0"]));
    if (lit) {
      const r = 25 + p * 0.25;
      for (const a of [Math.PI * 0.2, Math.PI * 0.8, Math.PI * 1.1, Math.PI * 1.22]) {
        const ux = Math.cos(a), uy = Math.sin(a);
        paint(seg(cx + ux * r, cy + uy * r * 0.9, cx + ux * (r + 2), cy + uy * (r + 2) * 0.9, 0.8), "#ffe666", K, 1);
      }
    }
    twinkle(t, 48, 6, 16, 22, 4);
    twinkle(t, 48, 30, 53, 52, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    art(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_map_pin_quest_16bit;
}
]);
