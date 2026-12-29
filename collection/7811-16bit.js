window.pixelBatch("7811-16bit",[
function(){
const prism_bridge_beam_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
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
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const HUE = [["#ff9a9a", "#f2454e"], ["#ffc47a", "#f98a26"], ["#fff29a", "#f7cc28"], ["#b6f58a", "#46c84a"], ["#a4f2ff", "#24b8e0"], ["#a8c0ff", "#4a6ee8"], ["#dcb0ff", "#9a50d8"]];
  const CRY = ["#7c96c8", "#a8c4ec", "#d4e8ff", "#ffffff"];
  function art(t) {
    const wy = (x, k) => 28 + k * 3 + Math.sin(x / 7 - t / 24 * TAU + k * 0.25) * 2 + Math.sin((x - 12) / 44 * Math.PI) * 4;
    part(() => {
      for (let k = 0; k < 7; k++) {
        for (let x = 14; x <= 54; x++) {
          const y = Math.round(wy(x, k));
          for (let j = 0; j < 4; j++) {
            const sheen = ((x + j * 2 - t * 2) % 24 + 24) % 24 < 3;
            if (k > 4 && j > 0 && (x + y + j) % 4 === 0) continue;
            px(x, y + j, sheen ? W : HUE[k][j === 0 ? 0 : 1]);
          }
        }
      }
    }, "#2c2458");
    for (const [x, d] of [[13, 0], [55, 24]]) {
      const b = Math.round(wave(t + d, 48) * 1.3);
      part(() => {
        poly([[x - 6, 52], [x + 6, 52], [x + 7, 57], [x + 4, 62], [x - 4, 62], [x - 7, 57]], "#8a80a8");
        poly([[x - 6, 52], [x + 6, 52], [x + 7, 55], [x - 7, 55]], "#c4bce0");
        line(x - 3, 58, x - 1, 61, "#5c5478"); line(x + 4, 56, x + 2, 59, "#5c5478");
      });
      part(() => {
        poly([[x, 12 + b], [x + 5, 19 + b], [x + 5, 45 + b], [x, 51 + b], [x - 5, 45 + b], [x - 5, 19 + b]], (i, j) => {
          const u = i - x;
          return u < -2 ? CRY[2] : u < 2 ? (j < 22 + b ? CRY[3] : CRY[1]) : CRY[0];
        });
        line(x - 4, 20 + b, x, 24 + b, "#ffffff"); line(x, 24 + b, x + 4, 20 + b, "#d4e8ff");
        line(x - 2, 24 + b, x - 2, 47 + b, "#ffffff"); line(x + 2, 24 + b, x + 2, 47 + b, "#7c96c8");
        rect(x - 3, 28 + b, 1, 9, "#ffffff");
      }, "#24346c");
      part(() => { rect(x - 6, 49, 13, 4, tube(x - 6, x + 7, ["#8a5212", "#c4831c", "#f0b72c", "#ffdd60"])); }, "#3d240e");
      star(x, 12 + b, 5 * pulse((t + d) % 48, 4, 10, 14, 22), "#a8e8ff");
    }
    for (let i = 0; i < 4; i++) {
      const x = 17 + ((t + i * 12) % 48) * 0.72, y = wy(x, (i * 2 + 1) % 6) - 2 - Math.abs(wave(t + i * 6, 16)) * 6;
      part(() => { rect(x, y, 2, 2, W); }, ["#f2454e", "#f98a26", "#24b8e0", "#9a50d8"][i]);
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
return prism_bridge_beam_16bit;
},
function(){
const bg_autumn_persimmon_eaves_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  const KAKI = ["#8c2c14", "#c4481a", "#ee7420", "#ff9c34", "#ffd07a"];
  function art(t) {
    part(() => {
      poly([[8, 16], [60, 16], [60, 61], [8, 61]], vgrad(16, 46, ["#6cb4e8", "#96cef4", "#c4e4f8", "#ffe4c0"]));
      for (let i = 0; i < 2; i++) { const x = 14 + ((t / 48 * 20 + i * 26) % 40); oval(x, 27 + i * 5, 5, 1, W); oval(x + 2, 26 + i * 5, 2, 1, W); }
      poly([[8, 45], [20, 32], [30, 41], [44, 29], [60, 43], [60, 61], [8, 61]], "#a84c48");
      for (let i = 0; i < 46; i++) { const x = 9 + (i * 23) % 50, y = 38 + (i * 13) % 14; if (y > 44 - Math.abs((x % 24) - 12) * 0.4) rect(x, y, 2, 2, ["#d0642c", "#e89a30", "#7c3440"][i % 3]); }
      poly([[8, 53], [22, 44], [38, 53], [50, 46], [60, 51], [60, 61], [8, 61]], "#6c7830");
      for (let i = 0; i < 26; i++) px(10 + (i * 19) % 48, 51 + (i * 7) % 9, i % 2 ? "#9aa83c" : "#465420");
    });
    part(() => { rect(7, 56, 54, 5, "#9c5c30"); rect(7, 56, 54, 1, "#d8944c"); for (let x = 12; x < 60; x += 11) rect(x, 58, 6, 1, "#6a3418"); });
    for (let i = 0; i < 4; i++) {
      const x0 = 17 + i * 11.4, len = i % 2 ? 2 : 3;
      const sw = wave(t, 48, -i * 0.8) * 2.2;
      line(x0, 19, x0 + sw, 24 + (len - 1) * 8 + (i % 2) * 4, "#e8d8a0");
      for (let j = 0; j < len; j++) {
        const x = x0 + sw * (j + 1) / len, y = 25 + j * 8 + (i % 2) * 4;
        part(() => {
          oval(x, y, 3, 3, ball(x, y, 4, 4, KAKI, 0.4));
          px(x - 2, y - 1, "#ffe8b8"); px(x + 1, y + 1, "#c4481a"); px(x, y + 2, "#ffc060");
        }, "#4a1808");
        rect(x - 1, y - 4, 3, 1, "#5c7c28"); px(x, y - 3, "#384c18");
      }
    }
    for (const x of [7, 57]) part(() => { rect(x, 16, 4, 45, tube(x, x + 4, ["#3a1c10", "#5c2e18", "#86482a", "#b06c3c"])); });
    part(() => { rect(7, 17, 54, 4, htube(17, 21, ["#3a1c10", "#5c2e18", "#86482a", "#b06c3c"])); });
    part(() => {
      poly([[11, 6], [57, 6], [62, 15], [6, 15]], "#4c5474");
      for (let x = 10; x < 60; x += 6) { line(x + (x - 34) * -0.1, 7, x, 14, "#7c86a8", 2); line(x + 3, 8, x + 3 + (x - 31) * 0.05, 14, "#2e3450"); }
      rect(11, 6, 47, 2, "#98a2c4");
      for (let x = 8; x < 60; x += 6) { oval(x + 1, 15, 2, 2, "#646c90"); px(x, 14, "#b4bcd8"); }
    });
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48, x = 14 + i * 12 + Math.sin(u * TAU * 2 + i) * 4, y = 26 + u * 32;
      part(() => {
        const f = Math.floor((t + i * 3) / 6) % 2;
        rect(x, y, f ? 3 : 2, f ? 2 : 3, i % 2 ? "#ffb428" : "#e8402c"); px(x + 1, y - 1, i % 2 ? "#ffd868" : "#ff7a48");
      }, "#4a1808");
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
return bg_autumn_persimmon_eaves_16bit;
},
function(){
const crab_pincer_claw_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const SHELL = ["#8a1424", "#bc2428", "#e63c28", "#ff6a38", "#ffa468"];
  const JOINT = ["#b89a98", "#e0c8c0", "#fff0e4", "#ffffff"];
  function art(t) {
    const open = t < 4 ? 0 : t < 20 ? (t - 4) / 16 : t < 34 ? 1 : t < 37 ? 1 - (t - 33) / 4 : 0;
    const a = 0.08 + Math.sin(open * Math.PI / 2) * 0.55;
    const snap = t >= 37 && t < 45;
    const jx = snap ? (t % 2 ? 1 : 0) : 0;
    part(() => { line(10, 58, 14, 50, "#bc2428", 9); }, "#3c0814");
    line(9, 55, 11, 50, "#ff6a38", 2);
    part(() => oval(17, 48, 6, 6, ball(16, 46, 8, 8, JOINT)), "#3c0814");
    part(() => line(19, 45, 22, 41, "#e63c28", 9), "#3c0814");
    const hx = 35 + jx, hy = 34;
    const rot = (p, q, r) => [hx + Math.cos(r) * p - Math.sin(r) * q, hy + Math.sin(r) * p + Math.cos(r) * q];
    const finger = (pts, r, flip) => {
      const P = pts.map(([p, q]) => rot(p, q, r));
      part(() => {
        poly(P, (x, y) => {
          const dx = x - hx, dy = y - hy, q = -dx * Math.sin(r) + dy * Math.cos(r);
          return pick(SHELL, 0.55 - q * flip * 0.035, x, y, 0.6);
        });
      }, "#3c0814");
    };
    const base = -0.62;
    finger([[-2, 1], [8, 2], [16, 3], [23, 1], [30, -3], [29, 3], [23, 9], [14, 12], [4, 13], [-3, 10]], base + 0.22, 1);
    finger([[-4, -11], [6, -14], [16, -12], [25, -8], [30, 1], [23, -3], [16, -3], [8, -2], [-1, -1]], base - a, 1);
    for (let i = 0; i < 4; i++) {
      const p = 8 + i * 5;
      const u = rot(p, -3, base - a), l = rot(p, 3, base + 0.22);
      part(() => rect(u[0], u[1], 2, 2, "#fff0e4"), "#8a1424");
      part(() => rect(l[0], l[1] - 1, 2, 2, "#fff0e4"), "#8a1424");
    }
    part(() => oval(29 + jx, 37, 13, 12, ball(27 + jx, 34, 16, 15, SHELL, 0.7)), "#3c0814");
    arc(29 + jx, 37, 10, 9, Math.PI * 1.05, Math.PI * 1.45, "#ffd0a0", 2);
    for (const [x, y] of [[33, 41], [36, 36], [30, 45], [25, 42], [37, 42]]) { px(x + jx, y, "#8a1424"); px(x + jx, y - 1, "#ffa468"); }
    part(() => oval(hx - 1, hy - 1, 4, 4, ball(hx - 2, hy - 2, 5, 5, JOINT)), "#3c0814");
    px(hx - 1, hy - 1, "#8a1424");
    for (const s of [0, 7]) {
      rect(23 + s + jx, 32, 3, 4, K); px(23 + s + jx, 32, W);
    }
    arc(28 + jx, 39, 2, 1.5, 0.2, Math.PI - 0.2, "#3c0814");
    rect(20 + jx, 37, 2, 1, "#ffb0a8"); rect(34 + jx, 37, 2, 1, "#ffb0a8");
    if (snap) {
      const c = rot(33, 2, base + 0.1), r = t < 40 ? 6 : 4;
      star(Math.min(58, c[0]), Math.max(10, c[1]), r);
      for (const [dx, dy] of [[-7, -7], [8, 7], [2, -10]]) {
        const d = 0.5 + (t - 37) / 12;
        part(() => line(c[0] + dx * d * 0.7, c[1] + dy * d * 0.7, c[0] + dx * d, c[1] + dy * d, "#ffd434"), "#8a1424");
      }
    }
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48, x = 45 + i * 6 + Math.sin(u * 9) * 2, y = 60 - u * 16;
      part(() => { rect(x, y, 2, 2, "#b4e8ff"); px(x, y, W); }, "#2a6aa8");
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
return crab_pincer_claw_16bit;
},
function(){
const dental_bite_wing_film_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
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
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const POUCH = ["#9aa4c4", "#c4ccdf", "#e4eaf5", "#fffefd"];
  const BLUE = ["#14408c", "#2268c4", "#3492ec", "#6cbcff", "#c8ecff"];
  function art(t) {
    const rr = (x0, y0, x1, y1, r, c) => poly([[x0 + r, y0], [x1 - r, y0], [x1 - 2, y0 + 2], [x1, y0 + r], [x1, y1 - r], [x1 - 2, y1 - 2], [x1 - r, y1], [x0 + r, y1], [x0 + 2, y1 - 2], [x0, y1 - r], [x0, y0 + r], [x0 + 2, y0 + 2]], c);
    const bob = Math.round(wave(t, 48) * 1.5);
    part(() => rr(6, 15 + bob, 62, 55 + bob, 9, "#9aa4c4"), "#2c2c54");
    part(() => rr(6, 12 + bob, 62, 51 + bob, 9, vgrad(12 + bob, 51 + bob, ["#fffefd", "#eef2fa", "#e4eaf5", "#d2daec"])), "#2c2c54");
    for (let x = 14; x < 55; x += 3) { rect(x, 14 + bob, 1, 2, "#aab4d0"); rect(x, 48 + bob, 1, 2, "#aab4d0"); }
    for (let y = 21 + bob; y < 44 + bob; y += 3) { rect(8, y, 2, 1, "#aab4d0"); rect(59, y, 2, 1, "#aab4d0"); }
    rr(12, 18 + bob, 56, 45 + bob, 5, "#8c9cc8");
    rr(13, 19 + bob, 55, 44 + bob, 5, "#b4c4e4");
    const sx = t < 36 ? 13 + t / 35 * 42 : -20;
    for (const cx of [20, 48]) {
      const show = t >= 36 || sx > cx;
      const c = show ? "#f4faff" : "#9cacd4";
      for (const [y, d] of [[22, 1], [34, -1]]) {
        const y0 = y + bob;
        rect(cx - 4, y0 + (d > 0 ? 3 : 0), 9, 5, c);
        rect(cx - 4, y0 + (d > 0 ? 0 : 5), 3, 3, c); rect(cx + 2, y0 + (d > 0 ? 0 : 5), 3, 3, c);
        if (show) rect(cx - 1, y0 + (d > 0 ? 4 : 1), 3, 2, "#b4c4e4");
      }
    }
    part(() => rr(27, 24 + bob, 42, 45 + bob, 4, "#14408c"), "#101c48");
    part(() => rr(26, 20 + bob, 41, 40 + bob, 4, (x, y) => pick(BLUE.slice(1, 4), 1 - (x - 26 + y - 20 - bob) / 36, x, y, 0.7)), "#101c48");
    line(29, 22 + bob, 37, 22 + bob, BLUE[4]); line(28, 24 + bob, 28, 33 + bob, BLUE[4]);
    for (let y = 26; y < 38; y += 3) line(31, y + bob, 36, y + bob, "#2268c4");
    for (const x of [30, 36]) { rect(x, 29 + bob, 2, 3, K); px(x, 29 + bob, W); }
    rect(33, 33 + bob, 2, 1, K); rect(28, 33 + bob, 2, 1, "#ff9ab0"); rect(38, 33 + bob, 2, 1, "#ff9ab0");
    if (t < 36) {
      part(() => { rect(sx, 9 + bob, 2, 47, "#5cf0ff"); }, "#1478b4");
      rect(sx, 14 + bob, 1, 38, W);
      for (let y = 16; y < 50; y += 5) px(sx - 2 - (y % 3), y + bob, "#5cf0ff");
    }
    star(51, 16 + bob, 6 * pulse(t, 35, 39, 41, 47), "#8fe8ff");
    star(15, 46 + bob, 4 * pulse(t, 39, 42, 44, 48), "#8fe8ff");
    star(57, 58, 3 * pulse(t, 8, 12, 16, 22), "#8fe8ff");
    star(11, 60, 3 * pulse(t, 20, 24, 28, 34), "#8fe8ff");
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dental_bite_wing_film_16bit;
},
function(){
const ui_web_color_palette_wheel_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const HUES = [
    ["#8c1c34", "#cc2c3c", "#f4484c", "#ff8c80"], ["#a84810", "#e06a14", "#ff922c", "#ffc070"],
    ["#b07c10", "#e8ac18", "#ffd830", "#fff088"], ["#14683c", "#20984c", "#3cc860", "#96ee90"],
    ["#1c3c94", "#2860c8", "#3c8cf4", "#8cc4ff"], ["#4c2484", "#7438b4", "#9c54dc", "#cc98fc"]
  ];
  function art(t) {
    const spin = t / 48 * TAU, cx = 34, cy = 33, R = 25.5, r = 12;
    const ring = dy => (body) => {
      for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= R + 0.3 && d >= r - 0.3) px(x, y + dy, body(x, y, d));
      }
    };
    const hue = (x, y) => Math.floor((((Math.atan2(y - cy, x - cx) - spin) / TAU % 1) + 1) % 1 * 6) % 6;
    part(() => ring(3)((x, y) => HUES[hue(x, y)][0]), "#251728");
    part(() => ring(0)((x, y, d) => {
      const h = HUES[hue(x, y)];
      const sector = ((((Math.atan2(y - cy, x - cx) - spin) / TAU * 6) % 1) + 1) % 1;
      if (sector < 0.035 * 20 / d + 0.01) return W;
      const light = (-(x - cx) - (y - cy)) / (d * 1.414);
      if (d > R - 2) return light > 0.2 ? h[3] : h[1];
      if (d < r + 2) return light > 0.2 ? h[1] : h[3];
      return pick([h[1], h[2], h[2], h[3]], 0.5 + light * 0.35, x, y, 0.5);
    }));
    arc(cx, cy, R - 4, R - 4, Math.PI * 1.08, Math.PI * 1.3, W, 2);
    const top = hue(cx, cy - 20);
    part(() => oval(cx, cy, 8, 8, ball(cx - 1, cy - 1, 11, 11, HUES[top])));
    rect(cx - 4, cy - 5, 3, 2, W);
    rect(cx - 3, cy, 1, 3, K); rect(cx + 3, cy, 1, 3, K); px(cx - 1, cy + 4, K); px(cx, cy + 5, K); px(cx + 1, cy + 4, K);
    part(() => oval(cx, cy - 20, 6, 6, W));
    oval(cx, cy - 20, 3, 3, HUES[top][2]); px(cx - 2, cy - 22, HUES[top][3]);
    star(cx + 6, cy - 23, 5 * pulse(t % 24, 2, 7, 10, 18));
    star(9, 12, 3 * pulse(t, 10, 14, 17, 23));
    star(58, 56, 4 * pulse(t, 30, 35, 38, 44));
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_web_color_palette_wheel_16bit;
},
function(){
const toy_pop_beads_chain_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const COL = [
    ["#8c1c34", "#d0303c", "#ff5a54", "#ffaca0"], ["#a8660c", "#e49c14", "#ffca2c", "#fff090"],
    ["#14683c", "#229c46", "#46cc58", "#b0f498"], ["#1c3c94", "#2c68d0", "#48a0f8", "#b4dcff"],
    ["#4c2484", "#7c3cbc", "#a860e4", "#e4b8ff"]
  ];
  function art(t) {
    const open = t < 6 ? 0 : t < 18 ? (t - 6) / 12 : t < 26 ? 1 : t < 29 ? 1 - (t - 25) / 4 : 0;
    const bounce = t >= 29 && t < 41 ? [4, 2, 0, -2, -3, -2, 0, 1, 2, 1, 0, -1][t - 29] : 0;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a0 = -Math.PI / 2 + (i + 0.5) * TAU / 10;
      const a = a0 + open * 0.3 * (1 - (i + 0.5) / 5);
      const sq = bounce > 0 ? 1 - bounce * 0.012 : 1;
      pts.push([34 + Math.cos(a) * 22, 35 + Math.sin(a) * 21 * sq + bounce * 0.5]);
    }
    for (let i = 0; i < 9; i++) {
      const p = pts[i], q = pts[i + 1];
      part(() => line(p[0], p[1], q[0], q[1], COL[i % 5][1], 4));
    }
    const a = pts[0], z = pts[9];
    if (open < 0.05) part(() => line(z[0], z[1], a[0], a[1], COL[4][1], 4));
    else {
      part(() => { line(z[0], z[1], z[0] + 7, z[1] - 1, COL[4][2], 3); oval(z[0] + 7, z[1] - 1, 2, 2, COL[4][2]); });
    }
    const order = [...pts.keys()].sort((i, j) => pts[i][1] - pts[j][1]);
    for (const i of order) {
      const [x, y] = pts[i], c = COL[i % 5];
      part(() => {
        if (i % 2) {
          const p = [];
          for (let k = 0; k < 10; k++) { const b = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 5 : 8; p.push([x + Math.cos(b) * r, y + Math.sin(b) * r]); }
          poly(p, ball(x, y, 9, 9, c));
          oval(x, y, 4, 4, ball(x, y, 6, 6, c));
        } else {
          oval(x, y, 6, 6, ball(x, y, 7, 7, c));
          for (let k = 0; k < 6; k++) { const b = k * TAU / 6; oval(x + Math.cos(b) * 5, y + Math.sin(b) * 5, 1, 1, c[2]); }
          oval(x, y, 3, 3, ball(x - 1, y - 1, 5, 5, c));
        }
        rect(x - 3, y - 3, 2, 2, W); px(x - 1, y - 3, c[3]);
      });
      if (i === 4 || i === 5) { rect(x - 2, y, 1, 2, K); rect(x + 2, y, 1, 2, K); px(x, y + 3, K); }
    }
    const jx = 34, jy = 13 + bounce;
    star(jx, jy, 6 * pulse(t, 27, 29, 32, 37));
    if (t >= 28 && t < 35) {
      for (const [dx, dy] of [[-9, -5], [9, -5], [-10, 3], [10, 3]]) {
        const k = (t - 27) / 9;
        part(() => line(jx + dx * k, jy + dy * k, jx + dx * (k + 0.25), jy + dy * (k + 0.25), "#ffd434"), "#8a3a0c");
      }
    }
    star(33, 35, 4 * pulse(t, 8, 13, 16, 22), "#ffc0e0");
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_pop_beads_chain_16bit;
},
function(){
const shut_the_box_wooden_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const WOOD = ["#4a2012", "#703418", "#985022", "#be6e30", "#e09a50"];
  const TILE = ["#a86c30", "#d09450", "#ecc07c", "#fde4b0"];
  function art(t) {
    part(() => poly([[10, 9], [58, 9], [59, 31], [9, 31]], "#985022"), "#2a1008");
    rect(12, 11, 45, 18, "#1c6444"); rect(12, 11, 45, 2, "#10402c");
    line(10, 9, 58, 9, "#e09a50");
    part(() => poly([[9, 31], [59, 31], [63, 54], [5, 54]], "#be6e30"), "#2a1008");
    poly([[12, 33], [56, 33], [59, 51], [9, 51]], "#259058");
    poly([[12, 33], [56, 33], [56, 36], [12, 36]], "#17603e");
    for (let i = 0; i < 60; i++) px(12 + (i * 17) % 45, 37 + (i * 11) % 14, i % 2 ? "#36a86a" : "#1d7a4a");
    line(9, 31, 5, 54, "#e09a50"); line(59, 31, 63, 54, "#703418");
    for (let i = 0; i < 9; i++) {
      const x = 12 + i * 5, start = i === 2 ? 6 : i === 4 ? 13 : i === 6 ? 20 : -1;
      let f = 0;
      if (start >= 0) f = t < start ? 0 : t < start + 5 ? (t - start) / 5 : t < 38 ? 1 : t < 46 ? 1 - (t - 37) / 9 : 0;
      part(() => {
        if (f < 0.55) {
          const h = Math.round(19 * (1 - f * 1.4)), y = 33 - h;
          rect(x, y, 4, h, TILE[2]);
          rect(x, y, 4, 1, TILE[3]); rect(x, y, 1, h, TILE[3]); rect(x + 3, y + 1, 1, h - 1, TILE[1]);
          if (h > 12) {
            const n = i % 3 + 1;
            for (let k = 0; k < n; k++) rect(x + 1, y + 3 + k * 4, 2, 2, i % 2 ? "#c8283c" : "#22386c");
            rect(x + 1, y + h - 3, 2, 1, TILE[0]);
          }
        } else {
          const h = Math.round(4 + (f - 0.55) * 14);
          poly([[x, 33], [x + 3, 33], [x + 3 + (i - 4) * 0.2, 33 + h], [x + (i - 4) * 0.2, 33 + h]], TILE[1]);
          rect(x + (i - 4) * 0.2, 32 + h, 4, 2, TILE[0]);
          rect(x + 1, 34, 2, h - 3, TILE[2]);
        }
      }, "#3c1808");
      if (start >= 0 && t >= start + 5 && t < start + 9) {
        const d = t - start - 4;
        px(x - d, 40 + d, W); px(x + 3 + d, 40 + d, W); px(x - d, 39, "#fff0a0"); px(x + 3 + d, 39, "#fff0a0");
      }
    }
    part(() => { rect(9, 32, 50, 2, htube(31, 35, ["#8a5212", "#c4831c", "#f0b72c", "#ffdd60"])); });
    const die = (x, y, n, hop) => {
      oval(x + 4, 50, 5, 1, "#0e402c");
      part(() => {
        const yy = y - hop;
        rect(x, yy, 9, 9, "#fffefd");
        rect(x, yy + 7, 9, 2, "#b8bcd8"); rect(x + 7, yy + 1, 2, 8, "#d4d8ec");
        const dots = [[[3, 3]], [[1, 1], [5, 5]], [[1, 1], [3, 3], [5, 5]], [[1, 1], [5, 1], [1, 5], [5, 5]], [[1, 1], [5, 1], [3, 3], [1, 5], [5, 5]]][n];
        for (const [a, b] of dots) rect(x + a, yy + b, 2, 2, n === 0 ? "#d0283c" : "#251728");
      }, "#251728");
    };
    const hop = t < 6 ? Math.round(Math.sin(t / 6 * Math.PI) * 6) : 0;
    die(20, 40, t < 6 && t > 0 ? (t + 2) % 5 : 2, hop);
    die(39, 41, t < 6 && t > 0 ? (t + 4) % 5 : 4, t > 1 && t < 6 ? hop - 2 : 0);
    part(() => poly([[5, 54], [63, 54], [62, 61], [6, 61]], "#985022"), "#2a1008");
    rect(6, 54, 57, 1, "#e09a50"); rect(7, 59, 55, 1, "#703418");
    for (let x = 10; x < 60; x += 9) line(x, 57, x + 4, 57, "#be6e30");
    for (const x of [8, 57]) { part(() => rect(x, 56, 3, 3, "#f0b72c"), "#4a2408"); px(x, 56, "#fff6b8"); }
    star(58, 12, 4 * pulse(t, 28, 32, 35, 40));
    star(9, 56, 3 * pulse(t, 8, 12, 14, 20));
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return shut_the_box_wooden_16bit;
},
function(){
const electric_herb_infuser_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  const STEEL = ["#5a6284", "#848cac", "#b4bcd4", "#dee4f2", "#ffffff"];
  const GREEN = ["#14503c", "#1e7c4c", "#34ac58", "#72d86c", "#c4f8a4"];
  function art(t) {
    const glow = 0.5 + 0.5 * wave(t, 24);
    part(() => { arc(46, 40, 13, 14, -1.35, 1.35, "#34ac58", 5); }, "#08281c");
    arc(46, 40, 14, 15, -1.2, 0.2, "#c4f8a4");
    part(() => {
      poly([[18, 26], [47, 26], [49, 56], [16, 56]], tube(15, 50, STEEL, 0.6));
    });
    rect(21, 29, 2, 25, W); rect(24, 29, 1, 25, "#dee4f2");
    rect(16, 50, 34, 1, "#5a6284"); rect(16, 51, 34, 1, "#ffffff");
    part(() => { poly([[14, 56], [51, 56], [53, 62], [12, 62]], tube(12, 53, ["#171426", "#2c2844", "#46425e", "#6c688a"])); });
    rect(14, 57, 37, 1, "#8a86aa");
    part(() => { rect(17, 22, 31, 5, tube(17, 48, ["#2c2844", "#46425e", "#6c688a", "#9c98b8"])); });
    part(() => poly([[20, 22], [23, 17], [28, 15], [37, 15], [42, 17], [45, 22]], ball(29, 17, 18, 9, STEEL)));
    part(() => { rect(29, 11, 7, 4, tube(29, 36, GREEN)); rect(27, 11, 11, 2, tube(27, 38, GREEN)); }, "#08281c");
    part(() => oval(32, 40, 9, 9, "#dee4f2"), "#3a3c60");
    part(() => oval(32, 40, 6, 6, ball(31, 39, 9, 9, glow > 0.66 ? ["#34ac58", "#72d86c", "#c4f8a4", "#ffffff"] : glow > 0.33 ? GREEN.slice(1, 5) : GREEN.slice(0, 4))), "#08281c");
    rect(29, 36, 3, 2, W);
    rect(29, 39, 1, 3, K); rect(35, 39, 1, 3, K); px(31, 43, K); px(32, 44, K); px(33, 43, K);
    if (glow > 0.66) for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.4; line(32 + Math.cos(a) * 9, 40 + Math.sin(a) * 9, 32 + Math.cos(a) * 11, 40 + Math.sin(a) * 11, "#72d86c"); }
    for (const [x, c] of [[25, "#ff6a50"], [32, "#ffcc30"], [39, "#46cc58"]]) { rect(x - 1, 53, 3, 2, c); px(x - 1, 53, W); }
    const leaf = (x, y, a, n) => {
      const c = Math.cos(a), s = Math.sin(a), P = (p, q) => [x + c * p - s * q, y + s * p + c * q];
      part(() => {
        poly([P(-n, 0), P(-n * 0.2, -n * 0.6), P(n, 0), P(-n * 0.2, n * 0.6)], GREEN[2]);
        poly([P(-n, 0), P(-n * 0.2, -n * 0.6), P(n, 0)], GREEN[3]);
        line(...P(-n - 1, 0), ...P(n * 0.5, 0), GREEN[1]);
      }, "#08281c");
    };
    for (let i = 0; i < 5; i++) {
      const u = ((t + i * 48 / 5) % 48) / 48;
      const x = 32 + Math.sin(u * TAU + i * 2) * (3 + u * 14) + (i - 2) * 2, y = 10 - Math.sin(u * Math.PI / 2) * 3 + (i % 2) * 2;
      const xx = 32 + (x - 32) * 1.1;
      if (i % 2) leaf(xx, y + (1 - u) * 2, u * 5 + i, u > 0.8 ? 2 : 4);
      else part(() => rect(xx, y, u > 0.7 ? 2 : 3, u > 0.7 ? 2 : 3, "#c4f8a4"), "#1e7c4c");
    }
    leaf(12, 52, -2.1, 6); leaf(10, 59, 2.9, 5);
    leaf(58, 59, -0.5, 5);
    for (const [x0, ph] of [[14, 0], [52, 2]]) {
      const p = [];
      for (let k = 0; k <= 5; k++) p.push([x0 + Math.sin(k * 1.3 - t / 24 * TAU + ph) * 2, 24 - k * 3]);
      part(() => path(p, "#dcf8e8"), "#3c8c70");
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
return electric_herb_infuser_16bit;
},
function(){
const archival_binder_screws_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const BRASS = ["#6a3a0c", "#a86c14", "#dca020", "#ffd040", "#fff094"];
  function art(t) {
    part(() => { poly([[11, 25], [57, 25], [63, 55], [63, 61], [5, 61], [5, 55]], "#d8cdb8"); }, "#4a3440");
    poly([[11, 25], [57, 25], [63, 55], [5, 55]], "#fdf6e4");
    line(11, 25, 57, 25, W);
    for (const y of [57, 59]) line(6, y, 62, y, "#a8987c");
    for (let y = 30; y < 52; y += 5) for (let x = 20; x < 48; x += 2) if ((x * 7 + y) % 11 > 2) px(x, y, "#c9bda4");
    const u = t < 24 ? t / 24 : t < 34 ? 1 : 1 - (t - 34) / 14;
    const spin = t < 24 ? t / 24 * TAU * 2 : t < 34 ? 0 : -(t - 34) / 14 * TAU;
    const screw = (x, y, rx, h, lift, rot, face) => {
      oval(x + 2, y + 1, rx + 2, Math.round(rx * 0.45) + 1, "#b8a888");
      part(() => { oval(x, y, rx, Math.round(rx * 0.45), ball(x - 2, y - 2, rx + 2, rx, BRASS)); }, "#4a2408");
      const sw = Math.max(2, Math.round(rx * 0.34)), top = y - h - lift;
      part(() => rect(x - sw, y - h, sw * 2 + 1, h - 1, tube(x - sw, x + sw + 1, BRASS)), "#4a2408");
      if (lift > 0) {
        part(() => {
          rect(x - 2, top, 5, lift + 2, tube(x - 2, x + 3, ["#6c688a", "#a8b0cc", "#dee4f2", "#ffffff"]));
          for (let k = top + 2; k < y - h; k += 2) line(x - 2, k, x + 2, k - 1, "#5a6284");
        }, "#2c2440");
      }
      const ry = Math.round(rx * 0.55);
      part(() => {
        rect(x - rx, top - 3, rx * 2 + 1, 3, tube(x - rx, x + rx + 1, BRASS));
        oval(x, top, rx, ry - 1, tube(x - rx, x + rx + 1, BRASS));
      }, "#4a2408");
      part(() => oval(x, top - 3, rx, ry, ball(x - rx * 0.35, top - 4, rx * 1.5, ry * 1.8, BRASS)), "#4a2408");
      arc(x, top - 3, rx - 2, ry - 1, Math.PI * 1.1, Math.PI * 1.55, "#fffad0");
      const c = Math.cos(rot) * (rx - 2), s = Math.sin(rot) * (ry - 1);
      line(x - c, top - 3 - s, x + c, top - 3 + s, "#6a3a0c", 2);
      if (face) {
        rect(x - 4, top + 0, 1, 2, K); rect(x + 4, top + 0, 1, 2, K); px(x - 1, top + 1, K); px(x, top + 2, K); px(x + 1, top + 1, K);
      }
    };
    screw(19, 33, 7, 12, 0, 0.5, false);
    screw(49, 33, 7, 12, 0, -0.4, false);
    screw(34, 45, 9, 12, Math.round(13 * (1 - u)), spin, true);
    screw(14, 52, 7, 9, 0, -0.6, false);
    screw(54, 52, 7, 9, 0, 0.7, false);
    if (t >= 2 && t < 22) {
      const a = t / 24 * TAU * 2;
      for (const o of [0, Math.PI]) {
        const y = 45 - 12 - Math.round(13 * (1 - u)) - 3;
        part(() => arc(34, y, 13, 6, a + o, a + o + 0.8, "#ffd040"), "#8a3a0c");
      }
    }
    star(34, 22, 6 * pulse(t, 23, 26, 29, 35));
    star(16, 19, 4 * pulse(t, 6, 10, 13, 19));
    star(56, 39, 3 * pulse(t, 36, 39, 42, 47));
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return archival_binder_screws_16bit;
},
function(){
const kitchen_pot_rack_hanging_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const COPPER = ["#6a2414", "#a44420", "#d86c30", "#f89c54", "#ffd4a0"];
  const IRON = ["#171426", "#2c2844", "#4c4870", "#7c78a4"];
  function art(t) {
    const chain = (x0, y0, x1, y1) => {
      const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 3);
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        part(() => rect(x, y, i % 2 ? 1 : 2, i % 2 ? 3 : 2, "#8c88b0"), "#171426");
      }
    };
    part(() => { arc(34, 7, 3, 3, 0, TAU, "#7c78a4", 2); }, "#171426");
    chain(32, 9, 16, 17); chain(36, 9, 52, 17);
    part(() => arc(34, 20, 27, 5, Math.PI, TAU, "#4c4870", 2), "#171426");
    chain(33, 10, 27, 22); chain(35, 10, 41, 22);
    const hang = (x, phase, amp, len, draw) => {
      const s = wave(t, 48, phase) * amp;
      const P = (dx, dy) => [x + dx + s * (dy / 30), 23 + dy];
      part(() => { line(x, 23, ...P(0, len), "#9c98c0", 1); arc(x, 25, 2, 2, -1.6, 2.2, "#c4c0e4"); }, "#171426");
      draw(P, x + s * ((len + 10) / 30), s);
    };
    hang(15, 0, 2, 8, (P) => {
      part(() => poly([P(-2, 7), P(2, 7), P(1, 19), P(-1, 19)], "#d86c30"), "#3c1008");
      line(...P(-1, 9), ...P(-1, 18), "#ffd4a0"); px(...P(0, 9), K);
      const c = P(0, 26);
      part(() => oval(c[0], c[1], 8, 8, ball(c[0], c[1], 10, 10, COPPER)), "#3c1008");
      oval(c[0], c[1], 6, 6, "#6a2414"); oval(c[0] + 1, c[1] + 1, 5, 5, ball(c[0] + 4, c[1] + 4, 10, 10, COPPER.slice(0, 4)));
      arc(c[0], c[1], 7, 7, 3.4, 4.6, "#fff4dc", 2);
    });
    hang(52, 2.4, 2, 9, (P) => {
      part(() => { line(...P(-5, 17), ...P(0, 9), "#f89c54", 1); line(...P(5, 17), ...P(0, 9), "#f89c54", 1); }, "#3c1008");
      part(() => poly([P(-7, 18), P(7, 18), P(6, 30), P(3, 32), P(-3, 32), P(-6, 30)], tube(45, 60, COPPER)), "#3c1008");
      part(() => poly([P(-8, 16), P(8, 16), P(8, 19), P(-8, 19)], tube(44, 61, COPPER.slice(1))), "#3c1008");
      line(...P(-4, 21), ...P(-4, 29), "#ffd4a0", 2);
      for (const d of [-5, 5]) px(...P(d, 22), "#fff4dc");
    });
    hang(34, 1.2, 3.2, 10, (P) => {
      part(() => { arc(...P(-9, 26), 3, 3, 1.4, 4.9, "#d86c30", 2); arc(...P(9, 26), 3, 3, -1.8, 1.8, "#d86c30", 2); }, "#3c1008");
      part(() => poly([P(-8, 22), P(8, 22), P(8, 34), P(5, 37), P(-5, 37), P(-8, 34)], tube(25, 44, COPPER, 0.7)), "#3c1008");
      part(() => poly([P(-9, 20), P(9, 20), P(9, 23), P(-9, 23)], tube(24, 45, COPPER.slice(1))), "#3c1008");
      part(() => poly([P(-7, 20), P(-4, 17), P(4, 17), P(7, 20)], tube(26, 43, COPPER)), "#3c1008");
      part(() => { const k = P(0, 15); oval(k[0], k[1], 2, 2, "#f0b72c"); }, "#3c1008");
      line(...P(-5, 25), ...P(-5, 34), "#ffd4a0", 2);
      for (const d of [-3, 3]) { const e = P(d, 28); rect(e[0], e[1], 2, 3, K); px(e[0], e[1], W); }
      const m = P(0, 33); px(m[0], m[1], K); px(m[0] + 1, m[1], K);
      px(...P(-5, 32), "#ff9a8a"); px(...P(6, 32), "#ff9a8a");
    });
    part(() => arc(34, 20, 27, 5, 0, Math.PI, htube(19, 29, IRON), 3), "#171426");
    arc(34, 19, 27, 5, 0.25, Math.PI - 0.25, "#aaa6d0");
    for (const x of [14, 34, 53]) { const y = 20 + 5 * Math.sqrt(1 - Math.pow((x - 34) / 27, 2)); part(() => rect(x - 1, y - 1, 3, 4, "#f0b72c"), "#4a2408"); }
    star(29, 47, 4 * pulse(t, 4, 8, 11, 17));
    star(11, 46, 4 * pulse(t, 20, 24, 27, 33));
    star(57, 45, 3 * pulse(t, 34, 38, 41, 46));
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kitchen_pot_rack_hanging_16bit;
}
]);
