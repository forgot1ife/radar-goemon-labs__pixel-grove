window.pixelBatch("7551-16bit",[
function(){
const hospital_privacy_screen_16bit = (() => {
  // 車輪付き三連の病院カーテン衝立　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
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
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const CLOTH = ["#6f9cc4", "#8fc0dd", "#aedcee", "#cdeef8", "#ecfbff"];
  function wheel(x, y, t) {
    part(() => { rect(x - 1, y - 5, 2, 3, SIL[2]); rect(x - 2, y - 3, 4, 2, SIL[1]); });
    part(() => oval(x, y, 2.6, 2.6, DARK[2]));
    const a = t / 48 * Math.PI * 2;
    px(x + Math.cos(a) * 1.2, y + Math.sin(a) * 1.2, SIL[3]);
  }
  function panel(x0, y0, x1, y1, t, side) {
    const h = 39, lo = Math.min(x0, x1), hi = Math.max(x0, x1);
    const top = x => y0 + (y1 - y0) * (x - x0) / (x1 - x0 || 1);
    part(() => {
      for (let x = lo; x <= hi; x++) {
        const fold = Math.sin((x - lo) * 1.25 + wave(t, 48) * side);
        for (let y = 0; y < h; y++) {
          const yy = top(x) + 2 + y;
          const l = 0.6 + fold * 0.24 - (side > 0 ? 0.16 : 0) - y / h * 0.12;
          px(x, yy, pick(CLOTH, l, x, Math.round(yy)));
        }
        px(x, top(x) + h - 3, CLOTH[0]);
      }
    });
    part(() => {
      line(x0, y0, x1, y1, SIL[3], 2);
      line(x0, y0 + h + 2, x1, y1 + h + 2, SIL[2], 2);
      line(x0, y0, x0, y0 + h + 3, SIL[2], 2);
      line(x1, y1, x1, y1 + h + 3, side > 0 ? SIL[1] : SIL[3], 2);
    });
    for (let x = lo + 3; x < hi - 1; x += 4) { px(x, top(x) + 2, SIL[4]); px(x, top(x) + 3, SIL[1]); }
  }
  const art = (t) => {
    const w = 13 + Math.round(3 * wave(t, 48));
    wheel(34 - 11 - w, 59, t); wheel(34 + 10 + w, 59, t);
    panel(23, 9, 23 - w, 13, t, -1);
    panel(44, 9, 44 + w, 13, t, 1);
    panel(23, 9, 44, 9, t, 0);
    wheel(24, 56, t); wheel(44, 56, t);
    part(() => { oval(34, 25, 6, 6, W); });
    rect(32, 21, 4, 9, "#2fb391"); rect(30, 23, 8, 5, "#2fb391");
    rect(32, 21, 2, 4, "#6fe0bd");
    shine(8, 12, 60, 50, t * 4 - 40, 3, 0.45);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hospital_privacy_screen_16bit;
},
function(){
const ui_web_font_size_scale_16bit = (() => {
  // 大小の輪郭記号が伸縮する文字サイズ調整UI　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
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
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  function peak(cx, base, hw, h) {
    part(() => {
      poly([[cx - hw, base], [cx, base - h], [cx + 1, base]], vgrad(base - h, base, ["#2747a8", "#3572d8", "#55a4f0", "#7cc4ff"]));
      poly([[cx + 1, base], [cx, base - h], [cx + hw, base]], vgrad(base - h, base, ["#16215a", "#1c2a6b", "#2747a8", "#3565c4"]));
      poly([[cx, base - h], [cx - hw * 0.36, base - h * 0.64], [cx - 1, base - h * 0.7], [cx + 1, base - h * 0.58], [cx + hw * 0.36, base - h * 0.64]], W);
    });
  }
  const art = (t) => {
    const s = wave(t, 48);
    part(() => rr(6, 8, 56, 52, 7, ball(24, 20, 50, 48, BLUE)), K, 2);
    part(() => rr(10, 16, 48, 40, 4, vgrad(16, 56, ["#d5e4fb", "#e8f1ff", "#f8fbff"])), "#1c2a6b");
    for (let i = 0; i < 3; i++) oval(13 + i * 5, 12, 1.4, 1.4, ["#ff7a6b", "#ffd24d", "#7ee08a"][i]);
    rect(31, 11, 24, 2, "#9fd8ff");
    line(13, 41, 55, 41, "#8fa6d6");
    peak(20, 40, 6, 10);
    peak(43, 40, Math.round(10 + 3 * s), Math.round(16 + 5 * s));
    const kx = Math.round(34 + 13 * s);
    part(() => rr(15, 48, 39, 3, 1, "#b6c6e8"), "#4a5a8c");
    rect(16, 49, kx - 16, 1, "#3572d8"); rect(16, 48, kx - 16, 1, "#55a4f0");
    rect(12, 49, 2, 1, K); rect(55, 49, 3, 1, K); rect(56, 48, 1, 3, K);
    part(() => oval(kx, 49, 4.5, 4.5, ball(kx, 49, 5, 5, SIL)));
    oval(kx, 49, 1.4, 1.4, "#3572d8");
    star(54, 21, 3 * pulse(t, 6, 12, 18, 24));
    star(31, 21, 2 * pulse(t, 30, 35, 40, 46), "#55a4f0");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_web_font_size_scale_16bit;
},
function(){
const sugar_tongs_silver_16bit = (() => {
  // 氷や角砂糖をそっと挟む銀色のシュガートング　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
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
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const SUGAR = ["#aab2cf", "#cdd4ea", "#e9edfa", "#ffffff"];
  const art = (t) => {
    const s = pulse(t, 3, 12, 37, 46), lift = Math.round(6 * pulse(t, 12, 22, 30, 39));
    part(() => oval(34, 60, 17 - lift, 2.5, "#8d86a8"), null);
    const cy = -lift;
    part(() => {
      poly([[24, 43 + cy], [34, 38 + cy], [44, 43 + cy], [34, 48 + cy]], SUGAR[3]);
      poly([[24, 43 + cy], [34, 48 + cy], [34, 60 + cy], [24, 55 + cy]], SUGAR[2]);
      poly([[44, 43 + cy], [34, 48 + cy], [34, 60 + cy], [44, 55 + cy]], SUGAR[1]);
      for (let i = 0; i < 26; i++) {
        const x = 25 + (i * 7) % 19, y = 45 + (i * 11) % 11 + cy;
        px(x, y, i % 3 ? SUGAR[0] : W);
      }
    });
    line(34, 49 + cy, 34, 59 + cy, SUGAR[3]);
    const gap = Math.round(14 + 5 * (1 - s)), ty = 19 - lift, jy = 48 - lift;
    for (const d of [-1, 1]) {
      const p = [[34 + d * 7, ty], [34 + d * 9, ty + 8], [34 + d * (gap + 4), ty + 19], [34 + d * (gap + 1), jy - 5]];
      part(() => path(p, d < 0 ? SIL[3] : SIL[2], 4));
      path(p, d < 0 ? SIL[4] : SIL[3]);
      for (let k = 0; k < 4; k++) {
        const y = ty + 9 + k * 4, x = 34 + d * (9 + (gap - 5) * Math.min(1, k / 2.5));
        px(x, y, SIL[0]); px(x + d, y + 1, SIL[0]); px(x, y + 2, SIL[1]); px(x - d, y - 1, SIL[4]);
      }
      const cx = 34 + d * gap;
      part(() => oval(cx, jy, 6, 7, ball(cx - 1, jy - 1, 7, 8, SIL)));
      for (let k = -2; k <= 2; k++) line(cx + d * 1, jy - 6, cx + k * 2.4, jy + 5 - Math.abs(k), k < 0 ? SIL[1] : SIL[2]);
      for (let k = -2; k <= 2; k++) px(cx + k * 2.6, jy + 7 - Math.abs(k), SIL[4]);
      part(() => oval(cx + d, jy - 6, 2, 1.6, SIL[3]), SIL[0]);
    }
    part(() => arc(34, ty, 7.5, 9, Math.PI, Math.PI * 2, SIL[3], 4));
    arc(34, ty, 8, 9.5, Math.PI * 1.08, Math.PI * 1.6, SIL[4]);
    for (let x = 30; x <= 38; x += 4) { px(x, ty - 8, SIL[1]); px(x + 1, ty - 9, SIL[0]); }
    shine(8, 4, 60, 56, t * 4 - 30, 3, 0.7);
    star(48, 12, 4 * pulse(t, 16, 21, 25, 31));
    star(19, 30, 3 * pulse(t, 30, 34, 38, 43), "#9fd8ff");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sugar_tongs_silver_16bit;
},
function(){
const fx_paper_seal_orbit_16bit = (() => {
  // 赤い印の和紙札が周囲を高速で巡る結界環　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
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
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const TILT = -0.32;
  function orbit(a, rx, ry) {
    const u = Math.cos(a) * rx, v = Math.sin(a) * ry;
    return [34 + u * Math.cos(TILT) - v * Math.sin(TILT), 34 + u * Math.sin(TILT) + v * Math.cos(TILT)];
  }
  function card(a) {
    const p = orbit(a, 23, 12), f = Math.sin(a);
    const cx = Math.round(p[0]), cy = Math.round(p[1]);
    const hw = 4 + f * 1.1, hh = 8 + f * 1.6, lean = Math.cos(a) * 0.22;
    part(() => {
      poly(rot(cx, cy, lean, [[-hw, -hh], [hw, -hh], [hw, hh], [0, hh - 2], [-hw, hh]]),
        f < -0.2 ? vgrad(cy - hh, cy + hh, ["#a89fb8", "#c8bfd0", "#ddd5e0"]) : vgrad(cy - hh, cy + hh, ["#e4d8c4", "#f7efdc", "#fffdf2"]));
    });
    const red = f < -0.2 ? "#9a2440" : "#dc2b34";
    const m = pts => path(rot(cx, cy, lean, pts), red);
    m([[-hw + 2, -hh + 2], [hw - 2, -hh + 2]]);
    m([[0, -hh + 4], [hw - 2, -1], [0, 2], [-hw + 2, -1], [0, -hh + 4]]);
    m([[0, -hh + 2], [0, hh - 4]]);
    m([[-hw + 2, 4], [hw - 2, 4]]);
  }
  const art = (t) => {
    const a0 = (t % 24) / 24 * Math.PI * 2;
    const beat = (t % 12) / 12, b = Math.max(0, Math.sin(beat * Math.PI));
    for (let i = 0; i < 40; i++) {
      const q = i / 40 * Math.PI * 2, p = orbit(q, 23, 12);
      if (((i + 40 - (t % 8)) % 8) < 4) px(p[0], p[1], Math.sin(q) < 0 ? "#8a2b55" : "#ff6a5c");
    }
    const cards = [];
    for (let i = 0; i < 5; i++) cards.push(a0 + i / 5 * Math.PI * 2);
    cards.sort((m, n) => Math.sin(m) - Math.sin(n));
    for (const a of cards) if (Math.sin(a) < 0) card(a);
    const r = 7 + b * 3;
    part(() => poly([[34, 34 - r - 3], [34 + r, 34], [34, 34 + r + 3], [34 - r, 34]], ball(34, 34, r + 3, r + 4, RED)));
    part(() => poly([[34, 34 - r + 2], [34 + r - 3, 34], [34, 34 + r - 2], [34 - r + 3, 34]], "#ffb14d"), "#7a0f22");
    oval(34, 34, 1.5 + b, 2 + b, "#fff4c2");
    for (let k = 0; k < 8; k++) {
      const q = k * Math.PI / 4 + Math.PI / 8, d = r + 3 + beat * 6;
      if (beat < 0.75) px(34 + Math.cos(q) * d, 34 + Math.sin(q) * d, k % 2 ? "#ff5a4e" : "#ffc36a");
    }
    for (const a of cards) if (Math.sin(a) >= 0) card(a);
    for (const k of [1, 2, 3]) {
      const p = orbit(a0 - k * 0.14 - 0.45, 26, 15);
      px(p[0], p[1], k === 1 ? "#ffd36a" : "#ff5a4e");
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
return fx_paper_seal_orbit_16bit;
},
function(){
const origami_fortune_wheel_16bit = (() => {
  // 折り紙で折った回る手裏剣コマ　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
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
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const PAPER = [["#8e1330", "#c71f36", "#ef4444", "#ff7a66"], ["#b97412", "#e8a61c", "#ffd027", "#ffeb7a"], ["#17357f", "#2257bd", "#3380e6", "#6fb8ff"], ["#b97412", "#e8a61c", "#ffd027", "#ffeb7a"]];
  function at(a, r, dy = 0) { return [34 + Math.cos(a) * r, 37 + dy + Math.sin(a) * r * 0.82]; }
  const art = (t) => {
    const spin = (t % 16) / 16 * Math.PI / 2, S = Math.PI / 4;
    part(() => poly([[30, 48], [38, 48], [34, 62]], tube(30, 38, WOOD)));
    part(() => {
      for (let i = 0; i < 8; i++) {
        const a = spin + i * S;
        poly([at(a - S / 2, 17, 4), at(a, 27, 4), at(a + S / 2, 17, 4), [34, 41]], PAPER[i % 4][0]);
      }
    });
    for (let i = 0; i < 8; i++) {
      const a = spin + i * S, ramp = PAPER[i % 4];
      const lit = -Math.cos(a) * 0.5 - Math.sin(a) * 0.7 > 0 ? 1 : 0;
      part(() => {
        poly([at(a - S / 2, 16), at(a + 0.06, 27), [34, 37]], ramp[2 + lit]);
        poly([at(a + 0.06, 27), at(a + S / 2, 16), [34, 37]], ramp[1 + lit]);
      });
      const e = at(a + 0.04, 22);
      px(e[0], e[1], W);
    }
    for (let i = 0; i < 8; i++) {
      const a = spin + i * S + S / 2, ramp = PAPER[(i + 2) % 4];
      part(() => {
        poly([at(a, 14, -2), at(a - S / 2, 7, -2), [34, 35]], ramp[3]);
        poly([at(a, 14, -2), at(a + S / 2, 7, -2), [34, 35]], ramp[1]);
      });
    }
    part(() => oval(34, 34, 6, 5, ball(33, 33, 7, 6, GOLD)));
    part(() => { rect(32, 11, 4, 23, tube(32, 36, WOOD)); });
    part(() => oval(34, 10, 3.5, 3, ball(33, 9, 4, 4, RED)));
    for (let k = 0; k < 4; k++) {
      const a = (t % 24) / 24 * Math.PI * 2 + k * Math.PI / 2;
      arc(34, 37, 30, 25, a, a + 0.35, k % 2 ? "#6fb8ff" : "#ff7a66");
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
return origami_fortune_wheel_16bit;
},
function(){
const electric_tortilla_maker_16bit = (() => {
  // 生地を平らに焼く丸型トルティーヤ機　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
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
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const DOUGH = ["#a85f1c", "#d69232", "#eeb850", "#fbd77a", "#ffeeb0"];
  const art = (t) => {
    const o = pulse(t, 5, 17, 35, 46);
    part(() => { line(49, 51, 61, 59, DARK[1], 5); });
    line(50, 50, 60, 57, DARK[3]);
    part(() => {
      oval(31, 50, 24, 10, tube(7, 55, SIL));
      rect(7, 45, 49, 6, tube(7, 55, SIL));
    });
    part(() => oval(31, 45, 24, 10, ball(31, 45, 34, 18, SIL)), SIL[0]);
    part(() => oval(31, 45, 20, 8, DARK[2]), SIL[1]);
    part(() => oval(31, 44, 18, 7, ball(27, 42, 24, 12, DOUGH)), "#7a3f14");
    for (const q of [[22, 42], [34, 40], [39, 46], [27, 48], [18, 45], [31, 44], [43, 43]]) {
      rect(q[0], q[1], 2, 1, "#a85f1c"); px(q[0] + 1, q[1] + 1, "#c47a24");
    }
    rect(10, 55, 3, 2, "#ff5a3c"); px(10, 55, t % 12 < 6 ? "#ffd36a" : "#ff8a50");
    line(16, 57, 40, 59, SIL[1]);
    part(() => rect(27, 33, 9, 4, DARK[2]));
    const cy = 42 - o * 21, ry = 10 + o * 5.5, rx = 23;
    if (o < 0.5) {
      part(() => oval(31, cy + 2, rx, ry, tube(8, 54, SIL)));
      part(() => oval(31, cy - 1, rx - 1, ry - 1, ball(31, cy - 1, 30, ry + 6, SIL)), SIL[0]);
      arc(31, cy - 1, 16, ry - 4, 3.5, 4.7, W, 2);
      part(() => oval(31, cy - 2, 7, 3, DARK[2]));
      part(() => rect(27, cy + ry - 2, 9, 5, tube(27, 36, DARK)));
    } else {
      part(() => oval(31, cy, rx, ry, tube(8, 54, SIL)));
      part(() => oval(31, cy + 1, rx - 3, ry - 3, ball(36, cy + 6, 30, ry + 6, DARK)), SIL[0]);
      arc(31, cy + 1, rx - 8, ry - 6, 3.4, 4.6, DARK[4], 1);
      part(() => rect(27, cy - ry - 1, 9, 4, tube(27, 36, DARK)));
      arc(31, cy, rx - 1, ry - 1, 3.4, 4.4, W);
    }
    if (o > 0.6) {
      for (let k = 0; k < 3; k++) {
        const ph = ((t + k * 4) % 12) / 12, x = 20 + k * 11, y = 40 - ph * 15;
        part(() => path([[x, y], [x + 2, y - 3], [x - 1 + wave(t, 12, k), y - 7]], "#f4f6ff", 2), "#968db3");
      }
    }
    star(12, 24, 3 * pulse(t, 20, 25, 29, 34));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_tortilla_maker_16bit;
},
function(){
const book_dart_brass_tin_16bit = (() => {
  // 行を指す矢尻型の真鍮ブックダート缶　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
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
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  function dart(cx, cy, a, s, light) {
    const p = [[0, -7], [5, 0], [4, 5], [1.5, 3], [1.5, 7], [-1.5, 7], [-1.5, 3], [-4, 5], [-5, 0]].map(q => [q[0] * s, q[1] * s]);
    part(() => poly(rot(cx, cy, a, p), light ? ball(cx - 1, cy - 2, 9 * s, 10 * s, GOLD) : vgrad(cy - 7 * s, cy + 7 * s, ["#a8651c", "#d99a2b", "#f7c948"])), "#4a250e");
    path(rot(cx, cy, a, [[0, -4 * s], [0, 1 * s]]), "#6e3a14");
    path(rot(cx, cy, a, [[-1, -5 * s], [-4 * s, 0]]), "#ffec8f");
  }
  const art = (t) => {
    part(() => oval(47, 35, 14, 14, ball(43, 30, 18, 18, SIL)));
    part(() => oval(47, 35, 10, 10, ball(52, 40, 18, 18, SIL)), SIL[0]);
    arc(47, 35, 12, 12, 3.4, 4.5, W);
    part(() => {
      oval(31, 52, 25, 9, tube(6, 56, SIL));
      rect(6, 45, 51, 8, tube(6, 56, SIL));
    });
    line(10, 55, 52, 55, SIL[1]);
    part(() => oval(31, 45, 25, 10, SIL[3]), SIL[0]);
    part(() => oval(31, 45, 22, 8, DARK[1]), SIL[1]);
    const slots = [[17, 43, -0.5], [25, 41, 0.3], [34, 41, -0.2], [43, 43, 0.6], [14, 46, -1.2], [46, 46, 1.2], [21, 47, 0.15], [30, 46, -0.4], [39, 47, 0.35]];
    for (const q of slots) dart(q[0], q[1], q[2], 0.9, false);
    arc(31, 45, 23, 9, 0.25, 2.9, SIL[4]);
    arc(31, 45, 25, 10, 0.3, 2.84, SIL[2]);
    const f = (1 - Math.cos(t / 48 * Math.PI * 2)) / 2;
    const y = Math.round(27 - f * 11), a = 0.16 * wave(t, 48);
    dart(25, y, a, 1.5, true);
    shine(14, y - 12, 36, y + 12, 25 + y * 0.6 - 24 + (t % 24) * 2.4, 3, 0.75);
    star(14, y - 6, 4 * pulse(t, 14, 20, 26, 32));
    star(38, y + 3, 3 * pulse(t, 26, 30, 34, 40), "#ffec8f");
    for (let k = 0; k < 3; k++) if ((t + k * 8) % 24 < 14) px(20 + k * 5, y + 13 + ((t + k * 8) % 24) / 3, "#ffd24d");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return book_dart_brass_tin_16bit;
},
function(){
const corner_china_cabinet_16bit = (() => {
  // ガラス格子扉の三角コーナー食器棚　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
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
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const GLASS = ["#3d5478", "#52739a", "#6c93b8", "#8fb5d0"];
  function plate(x, y, r) {
    part(() => oval(x, y, r, r, ball(x - 1, y - 1, r + 2, r + 2, ["#b9c0da", "#dde2f2", "#ffffff"])), "#2b3656");
    arc(x, y, r - 1.6, r - 1.6, 0, Math.PI * 2, "#3572d8");
    px(x, y, "#d8342f");
  }
  const art = (t) => {
    for (const x of [11, 19, 47, 55]) part(() => rect(x, 57, 3, 5, WOOD[1]));
    part(() => poly([[8, 17], [17, 12], [17, 59], [8, 54]], vgrad(12, 59, ["#4a2416", "#6e3a20", "#96552c"])));
    part(() => poly([[59, 17], [50, 12], [50, 59], [59, 54]], vgrad(12, 59, ["#2e150e", "#4a2416", "#6e3a20"])));
    line(11, 19, 11, 52, WOOD[3]); line(56, 19, 56, 52, WOOD[1]);
    part(() => rect(17, 11, 34, 49, tube(10, 62, WOOD)));
    part(() => poly([[6, 15], [17, 7], [50, 7], [61, 15], [50, 13], [17, 13]], vgrad(7, 15, WOOD.slice(1))));
    rect(17, 8, 34, 1, WOOD[4]); rect(17, 11, 34, 1, WOOD[1]);
    part(() => rect(20, 15, 28, 27, vgrad(15, 41, GLASS)), "#2e150e");
    rect(20, 27, 28, 2, WOOD[3]); rect(20, 40, 28, 2, WOOD[3]);
    plate(27, 22, 4); plate(41, 22, 4);
    plate(27, 35, 4.5); plate(41, 35, 4.5);
    part(() => { rect(32, 37, 3, 3, W); px(35, 38, W); }, "#2b3656");
    shine(20, 15, 47, 41, 20 + (t % 48) * 1.7 - 2, 6, 0.6);
    for (let x = 22; x < 47; x++) if (x % 9 < 2) { px(x, 17 + (x % 9), "#d6f0ff"); }
    part(() => {
      for (const x of [20, 46]) rect(x, 15, 2, 27, WOOD[3]);
      rect(33, 15, 2, 27, WOOD[3]);
      rect(20, 15, 28, 1, WOOD[3]); rect(20, 28, 28, 1, WOOD[2]);
    }, "#2e150e");
    line(33, 16, 33, 40, WOOD[4]);
    part(() => rect(19, 45, 14, 12, vgrad(45, 56, WOOD.slice(1, 4))), "#2e150e");
    part(() => rect(35, 45, 14, 12, vgrad(45, 56, WOOD.slice(1, 4))), "#2e150e");
    for (const x of [21, 37]) { rect(x, 47, 10, 1, WOOD[4]); rect(x, 54, 10, 1, WOOD[1]); rect(x, 47, 1, 8, WOOD[4]); rect(x + 9, 47, 1, 8, WOOD[1]); }
    for (const x of [30, 37]) part(() => oval(x, 51, 1.3, 1.3, GOLD[3]));
    star(44, 18, 3 * pulse(t, 14, 19, 23, 29), "#9fd8ff");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return corner_china_cabinet_16bit;
},
function(){
const barograph_brass_recorder_16bit = (() => {
  // ガラス箱で気圧の波を記す自記気圧計　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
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
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const PAPERC = ["#a98a62", "#d2b486", "#efd9ac", "#fff0cc", "#fffaf0"];
  const art = (t) => {
    const s = t / 2;
    const trace = x => 32 + 4 * Math.sin((x + s) * Math.PI / 6) + 2 * Math.sin((x + s) * Math.PI / 12);
    part(() => rect(9, 11, 50, 38, vgrad(11, 48, ["#aed0e4", "#c8e4f0", "#e2f4fa"])));
    line(48, 13, 55, 20, W); line(45, 13, 56, 24, "#eaf8ff");
    part(() => { oval(23, 45, 12, 3, tube(11, 35, GOLD)); rect(11, 43, 25, 3, tube(11, 35, GOLD)); });
    part(() => rect(12, 19, 23, 23, tube(12, 34, PAPERC)), "#5a3a1c");
    for (let x = 13; x < 34; x++) if ((x + t / 4 * 2 | 0) % 6 === 0) line(x, 20, x, 40, "#d99a7a");
    for (let y = 24; y < 40; y += 6) line(13, y, 33, y, "#d99a7a");
    for (let x = 13; x <= 33; x++) line(x, trace(x), x + 1, trace(x + 1), "#7a2a8c");
    part(() => oval(23, 19, 11.5, 3, ball(20, 18, 14, 5, GOLD)));
    part(() => { rect(22, 14, 3, 4, GOLD[3]); oval(23, 14, 3, 1.3, GOLD[4]); });
    for (let k = 0; k < 4; k++) part(() => oval(48, 44 - k * 3, 7, 1.6, tube(41, 55, k % 2 ? SIL : GOLD)));
    part(() => rect(47, 24, 3, 12, tube(47, 50, GOLD)));
    const ty = Math.round(trace(33));
    part(() => line(48, 26, 34, ty, GOLD[2], 2), "#4a250e");
    part(() => poly([[35, ty - 2], [31, ty], [35, ty + 2]], "#e03040"));
    part(() => oval(48, 26, 2.5, 2.5, ball(47, 25, 3, 3, GOLD)));
    part(() => {
      rect(8, 9, 52, 2, GOLD[3]); rect(8, 11, 2, 38, GOLD[2]); rect(58, 11, 2, 38, GOLD[1]);
    });
    for (const x of [8, 56]) part(() => rect(x, 8, 4, 4, GOLD[3]));
    line(8, 10, 59, 10, GOLD[4]);
    part(() => rect(32, 5, 5, 3, GOLD[2]));
    part(() => rr(5, 48, 58, 13, 3, vgrad(48, 60, WOOD)));
    rect(7, 50, 54, 1, WOOD[4]); rect(7, 58, 54, 1, WOOD[0]);
    part(() => rr(26, 52, 16, 5, 1, ball(30, 53, 14, 6, GOLD)), "#4a250e");
    px(28, 54, K); px(39, 54, K); rect(31, 54, 6, 1, "#6e3a14");
    line(12, 14, 12, 22, W); line(14, 14, 14, 16, W);
    shine(9, 11, 57, 47, (t % 48) * 2.4 - 14, 3, 0.4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return barograph_brass_recorder_16bit;
},
function(){
const polar_aurora_terrella_16bit = (() => {
  // 磁球の極が光る真空テレラ磁気実験器　12fps・48コマ
  const N = 68;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = col(v);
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
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j, r - (h - 1 - j));
      const cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function vgrad(y0, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }
  function gear(cx, cy, r, teeth, a, ramp) {
    const p = [];
    for (let i = 0; i < teeth * 4; i++) {
      const q = a + i / (teeth * 4) * Math.PI * 2;
      const d = (i % 4) < 2 ? r : r - Math.max(1.5, r * 0.22);
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(cx, cy, r + 1, r + 1, ramp));
      oval(cx, cy, r * 0.42, r * 0.42, ramp[1]);
      oval(cx, cy, r * 0.2, r * 0.2, K);
      px(cx - r * 0.45, cy - r * 0.45, ramp[ramp.length - 1]);
    });
  }
  function star(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
    });
  }
  // 指定範囲の斜め帯を白へ寄せる光の筋
  function shine(x0, y0, x1, y1, pos, w, k = 0.55) {
    const dark = col(K);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, v = main[i], d = x + y * 0.6 - pos;
        if (!v || v === dark || d < 0 || d >= w) continue;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        main[i] = (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
      }
    }
  }

  const AG = ["#1c8a6a", "#2fd48a", "#8cffb0", "#e2ffe8"];
  const AP = ["#5b2aa0", "#9a48e0", "#d27bff", "#f6d8ff"];
  function aurora(t, cy, dir, front, ramp) {
    const ph = t / 48 * Math.PI * 2;
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2;
      if ((Math.sin(a) >= 0) !== front) continue;
      const x = 34 + Math.cos(a) * (11 + Math.sin(a * 3 + ph * 2)), y = cy + Math.sin(a) * 3.5 + Math.sin(a * 4 - ph * 3);
      const h = Math.round(3.5 + 2.5 * Math.sin(a * 5 + ph * 4));
      for (let k = 0; k <= h; k++) px(x, y - dir * k, k === 0 ? ramp[3] : k < h * 0.45 ? ramp[2] : k < h * 0.8 ? ramp[1] : ramp[0]);
    }
  }
  const art = (t) => {
    part(() => poly([[25, 50], [43, 50], [40, 56], [28, 56]], tube(25, 43, GOLD)));
    part(() => rr(14, 55, 40, 8, 3, vgrad(55, 62, WOOD)));
    rect(16, 57, 36, 1, WOOD[4]);
    part(() => oval(34, 29, 24, 24, ball(34, 29, 29, 29, ["#0f1030", "#181c48", "#262e68", "#3b4a8c"])));
    for (let i = 0; i < 16; i++) {
      const x = 16 + (i * 23) % 37, y = 14 + (i * 17) % 31;
      if ((t + i * 5) % 24 < 14) px(x, y, i % 3 ? "#6f86c8" : "#cfe0ff");
    }
    aurora(t, 19, 1, false, AG);
    aurora(t, 39, -1, false, AP);
    line(34, 11, 34, 48, SIL[1]);
    part(() => oval(34, 29, 11, 11, ball(31, 26, 13, 13, SIL)));
    arc(34, 29, 11, 3, 0.15, 3, SIL[1]);
    oval(30, 25, 2, 1.5, W);
    aurora(t, 19, 1, true, AG);
    aurora(t, 39, -1, true, AP);
    arc(34, 29, 21, 21, 3.45, 4.4, "#cfe8ff", 2);
    arc(34, 29, 22, 22, 0.35, 1.1, "#7f9ad8");
    oval(20, 38, 1, 2, "#e8f6ff");
    arc(34, 29, 24.5, 24.5, 0, Math.PI * 2, "#a9c8ee");
    part(() => rect(29, 51, 10, 3, tube(29, 39, GOLD)));
    for (const x of [20, 48]) part(() => oval(x, 59, 2, 2, ball(x - 1, 58, 3, 3, GOLD)));
    rect(30, 59, 8, 2, "#ffd24d");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return polar_aurora_terrella_16bit;
}
]);
