window.pixelBatch("7571-16bit",[
function(){
const beaver_flat_tail_16bit = (() => {
  // 網目模様の平たいビーバーの尾　12fps・48コマ
  const N = 68, OUT = 72;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = OUT;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(OUT, OUT);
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

  const HIDE = ["#24140f", "#3d241a", "#5a3826", "#7a5034", "#9c6c48"];
  const FUR = ["#4a220e", "#74391a", "#a05628", "#c87a3a", "#eaa25a"];
  const art = (t) => {
    let a;
    if (t < 24) a = 0.66 - 0.5 * (1 - Math.cos(t / 24 * Math.PI)) / 2;
    else if (t < 30) a = 0.16 + 0.62 * Math.pow((t - 24) / 6, 2);
    else a = 0.66 + 0.12 * Math.cos((t - 30) / 18 * Math.PI * 3) * (1 - (t - 30) / 18);
    const bx = 16, by = 21, ca = Math.cos(a), sa = Math.sin(a);
    part(() => rr(5, 59, 58, 4, 2, vgrad(59, 62, BLUE.slice(1))), "#16215a");
    for (let k = 0; k < 4; k++) rect(9 + k * 15 + Math.round(wave(t, 24, k) * 2), 60, 5, 1, BLUE[4]);
    const hw = u => {
      if (u < 4 || u > 50) return -1;
      if (u < 14) return 5 + (u - 4) * 0.3;
      const q = (u - 31) / 19;
      return Math.max(8 * (u < 31 ? 1 : 0), 13 * Math.sqrt(Math.max(0, 1 - q * q)));
    };
    part(() => {
      for (let y = 3; y < 65; y++) {
        for (let x = 3; x < 65; x++) {
          const dx = x - bx, dy = y - by, u = dx * ca + dy * sa, v = dy * ca - dx * sa, w = hw(u);
          if (w < 0 || Math.abs(v) > w) continue;
          const n = v / w;
          let l = 0.62 - n * 0.38 - (u > 44 ? 0.1 : 0);
          if (u > 13) {
            const g1 = ((u + v) % 6 + 6) % 6, g2 = ((u - v) % 6 + 6) % 6;
            if (g1 < 1.3 || g2 < 1.3) l -= 0.36;
            else if (g1 < 2.8 && g2 < 2.8) l += 0.24;
          }
          px(x, y, pick(HIDE, l, x, y));
        }
      }
    }, K, 2);
    for (let u = 16; u < 46; u++) {
      const v = -hw(u) + 2;
      px(bx + u * ca - v * sa, by + u * sa + v * ca, "#c89a6c");
    }
    part(() => oval(17, 18, 12, 11, ball(13, 13, 16, 15, FUR)));
    for (let i = 0; i < 30; i++) {
      const x = 8 + (i * 7) % 19, y = 10 + (i * 11) % 16;
      if (Math.hypot(x - 17, y - 18) < 10) line(x, y, x + 1, y + 2, i % 2 ? FUR[1] : FUR[4]);
    }
    part(() => {
      for (let i = 0; i < 6; i++) {
        const q = -0.5 + i * 0.45, x = 17 + Math.cos(q) * 10.5, y = 18 + Math.sin(q) * 9.5;
        poly([[x - 2, y - 2], [x + 4, y + 2], [x - 2, y + 2]], FUR[2]);
      }
    });
    if (t >= 30 && t < 42) {
      const u = (t - 30) / 12;
      for (const q of [[52, -1, 9], [56, 1, 12], [40, -1, 11], [46, 1, 7], [58, 1, 6]]) {
        const x = q[0] + q[1] * u * 5, y = 58 - Math.sin(u * Math.PI) * q[2];
        part(() => oval(x, y, 1.2, 1.6, "#9fd8ff"), "#2747a8");
      }
      for (const d of [-1, 1]) arc(48 + d * u * 8, 59, 4, 3, 3.3, 6.1, W);
    }
    if (t >= 28 && t < 36) { star(58, 52, 3); line(55, 46, 59, 42, "#ffd24d", 2); }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + 2) * OUT + 2);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return beaver_flat_tail_16bit;
},
function(){
const medical_specimen_jar_16bit = (() => {
  // 検体を収める青い蓋の採取カップ　12fps・48コマ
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

  const PLASTIC = ["#7fa2c2", "#a6c6dc", "#c8e0ee", "#e4f3fa", "#ffffff"];
  const art = (t) => {
    const o = pulse(t, 5, 15, 27, 38);
    const lift = Math.round(5 * o);
    const turn = Math.round(9 * o);
    part(() => oval(34, 58, 20, 3, "#8d86a8"), null);
    part(() => {
      poly([[16, 23], [52, 23], [49, 57], [19, 57]], tube(14, 56, PLASTIC));
      oval(34, 57, 15, 3.5, tube(14, 56, PLASTIC));
    });
    arc(34, 55, 14, 3.5, 0.15, 3, PLASTIC[0]);
    arc(34, 52, 14.5, 3, 0.2, 2.9, PLASTIC[1]);
    for (let k = 0; k < 7; k++) {
      const y = 29 + k * 4, long = k % 2 === 0;
      rect(long ? 21 : 21, y, long ? 8 : 4, 1, "#2b4a78");
    }
    part(() => rr(33, 33, 15, 17, 2, vgrad(33, 49, ["#dcd6c8", "#f4f0e4", "#ffffff"])), "#4a6a94");
    rect(35, 36, 11, 2, BLUE[2]);
    for (const y of [41, 44]) rect(35, y, 11, 1, "#9aa4c4");
    rect(35, 46, 4, 2, "#d8342f"); rect(36, 45, 2, 4, "#d8342f");
    part(() => rect(18, 19, 32, 5, tube(16, 52, PLASTIC)));
    for (let k = 0; k < 2; k++) line(19, 20 + k * 2, 48, 21 + k * 2, PLASTIC[0]);
    const top = 7 - lift + 2;
    part(() => {
      rect(14, top + 2, 40, 12 - 2, tube(12, 56, BLUE));
      oval(34, top + 12, 20, 2, tube(12, 56, BLUE));
    });
    for (let k = 0; k < 40; k++) {
      const x = 14 + k;
      const m = (k + turn) % 4;
      if (m === 0) line(x, top + 4, x, top + 11, k < 18 ? BLUE[1] : BLUE[0]);
      else if (m === 1) line(x, top + 4, x, top + 11, k < 18 ? BLUE[4] : BLUE[2]);
    }
    part(() => oval(34, top + 2, 20, 3.5, ball(28, top, 28, 8, BLUE)), BLUE[1]);
    arc(34, top + 2, 15, 2, 3.3, 4.6, "#d8f4ff");
    line(19, 26, 21, 52, W); line(20, 26, 22, 52, W); line(46, 27, 45, 31, W);
    shine(16, 24, 52, 58, (t % 48) * 2 + 8, 5, 0.65);
    star(13, 30, 4 * pulse(t, 14, 19, 23, 29), "#9fd8ff");
    star(56, 42, 4 * pulse(t, 30, 35, 39, 45), "#9fd8ff");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_specimen_jar_16bit;
},
function(){
const tin_carousel_top_16bit = (() => {
  // 軸を押すと中が回るブリキのメリー独楽　12fps・48コマ
  const N = 68, OUT = 72;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = OUT;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(OUT, OUT);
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

  function horse(x, y, dir, red, front) {
    const c = red ? RED[2] : "#fff8ec", s = red ? RED[1] : "#cfc4d8", m = red ? GOLD[3] : RED[2];
    part(() => {
      oval(x, y, 4.5, 2.8, c);
      poly([[x + dir * 2, y - 1], [x + dir * 4, y - 7], [x + dir * 7, y - 6], [x + dir * 5, y]], c);
      rect(dir > 0 ? x + 4 : x - 8, y - 7, 5, 3, c);
      line(x + dir * 3, y + 2, x + dir * 6, y + 4, c); line(x + dir * 6, y + 4, x + dir * 5, y + 6, s);
      line(x - dir * 3, y + 2, x - dir * 5, y + 6, c); line(x + dir * 1, y + 2, x + dir * 1, y + 5, s);
      line(x - dir * 4, y - 1, x - dir * 7, y + 2, m, 2);
    }, front ? K : "#4a3a5c");
    line(x + dir * 3, y - 7, x + dir * 1, y - 2, m);
    px(x + dir * 4, y - 8, c);
    px(x + dir * 6, y - 6, K);
    rect(x - 1, y - 2, 3, 2, red ? GOLD[4] : BLUE[3]);
  }
  const art = (t) => {
    const push = Math.round(5 * (1 - Math.cos(t / 24 * Math.PI * 2)) / 2);
    part(() => rect(32, 7 + push, 4, 12 - push, tube(32, 36, SIL)));
    part(() => { oval(34, 6 + push, 6, 2.5, ball(31, 5 + push, 8, 4, RED)); rect(29, 7 + push, 11, 2, RED[1]); });
    part(() => { oval(34, 38, 25, 25, "#cfe9f7"); }, "#5a7aa8");
    part(() => oval(34, 17, 6, 2.5, GOLD[3]));
    rect(33, 18, 3, 24, GOLD[2]); line(33, 18, 33, 41, GOLD[4]);
    for (let y = 20; y < 40; y += 4) line(33, y + 2, 35, y, RED[2]);
    part(() => oval(34, 41, 22, 5, ball(28, 38, 30, 10, GOLD)));
    const spin = t / 48 * Math.PI * 2;
    const hs = [0, 1, 2].map(i => ({ a: spin + i * Math.PI * 2 / 3 + 0.5, i }));
    hs.sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
    for (const h of hs) {
      const x = Math.round(34 + Math.cos(h.a) * 15), f = Math.sin(h.a);
      const y = Math.round(31 + f * 4 + Math.sin(h.a * 4 + h.i * 2) * 1.5);
      line(x, 22 + f * 2, x, 41 + f * 3, f < 0 ? GOLD[1] : GOLD[3]);
      horse(x, y, f >= 0 ? -1 : 1, h.i % 2 === 0, f >= 0);
    }
    arc(34, 38, 22, 22, 3.45, 4.35, W, 2);
    arc(34, 38, 22, 22, 4.55, 4.75, W);
    arc(34, 38, 21, 21, 5.75, 6.15, "#eaf8ff");
    part(() => { rect(8, 43, 53, 8, tube(8, 60, SIL)); oval(34, 50, 26, 4, tube(8, 60, SIL)); });
    for (let x = 9; x < 60; x++) {
      const u = (x - 8 + Math.floor(t / 2)) % 12;
      const ramp = u < 6 ? RED : BLUE;
      const edge = x < 18 ? 3 : x < 42 ? 2 : 1;
      for (let y = 45; y < 50; y++) px(x, y + Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 26, 2))) * 2), ramp[edge]);
    }
    part(() => rect(8, 42, 53, 3, tube(8, 60, GOLD)));
    for (let x = 12; x < 58; x += 6) px(x, 43, W);
    part(() => poly([[20, 55], [48, 55], [37, 60], [34, 63], [31, 60]], tube(20, 48, GOLD)));
    line(26, 57, 42, 57, GOLD[1]);
    star(14, 20, 3 * pulse(t, 8, 13, 17, 23));
    star(56, 16, 3 * pulse(t, 30, 35, 39, 44));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + 2) * OUT + 2);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tin_carousel_top_16bit;
},
function(){
const golf_sand_bunker_flag_16bit = (() => {
  // 砂バンカー越しの赤い旗とグリーン穴　12fps・48コマ
  const N = 68, OUT = 72;
  const K = "#251728", W = "#fffefd";
  const SIL = ["#4b5270", "#7a84a3", "#a9b4cc", "#d6deee", "#ffffff"];
  const GOLD = ["#6e3a14", "#a8651c", "#d99a2b", "#f7c948", "#ffec8f"];
  const WOOD = ["#4a2416", "#6e3a20", "#96552c", "#bd7a40", "#e0a662"];
  const RED = ["#6e0f24", "#a6192e", "#d8342f", "#f4604a", "#ff9c7a"];
  const BLUE = ["#1c2a6b", "#2747a8", "#3572d8", "#55a4f0", "#9fd8ff"];
  const GREEN = ["#14452f", "#1f6b3a", "#3a9a48", "#6cc556", "#b6ea7a"];
  const DARK = ["#17121f", "#2a2436", "#453d57", "#675f7d", "#8f88a6"];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = OUT;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(OUT, OUT);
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

  const SAND = ["#b8955c", "#dcc084", "#f2dca4", "#fff0c4", "#fffbe6"];
  const art = (t) => {
    part(() => { oval(34, 49, 29, 13, vgrad(46, 62, ["#4a2a18", "#6e4424", "#8a5a30"])); });
    part(() => { oval(34, 43, 29, 14, ball(28, 36, 40, 24, GREEN)); oval(18, 35, 13, 8, ball(15, 31, 16, 12, GREEN)); oval(53, 37, 10, 8, ball(50, 33, 13, 11, GREEN)); }, "#0e3220");
    for (let i = 0; i < 46; i++) {
      const x = 8 + (i * 13) % 53, y = 33 + (i * 7) % 21;
      if (Math.hypot((x - 34) / 28, (y - 43) / 13) < 0.95) px(x, y, i % 2 ? GREEN[4] : GREEN[1]);
    }
    part(() => oval(42, 39, 13, 5, ball(38, 37, 18, 8, GREEN.slice(2))), GREEN[1]);
    part(() => oval(44, 39, 4, 1.8, "#14101c"), "#e8f8d0");
    part(() => { oval(24, 50, 16, 7, SAND[0]); oval(34, 52, 12, 5, SAND[0]); }, "#14452f");
    part(() => { oval(25, 51, 14, 5.5, ball(23, 53, 20, 9, SAND.slice(1))); oval(34, 52, 10, 4, SAND[2]); }, SAND[0]);
    for (let i = 0; i < 24; i++) {
      const x = 14 + (i * 11) % 29, y = 48 + (i * 5) % 8;
      px(x, y, i % 3 ? SAND[1] : SAND[4]);
    }
    arc(26, 53, 9, 2.5, 3.5, 5.9, SAND[1]); arc(30, 56, 9, 2.5, 3.7, 5.4, SAND[1]);
    part(() => rect(44, 6, 2, 34, tube(44, 46, SIL)));
    for (let y = 26; y < 38; y += 4) rect(44, y, 2, 1, RED[2]);
    part(() => {
      for (let i = 0; i < 17; i++) {
        const dy = Math.round(wave(t, 24, -i * 0.45) * 2.4 * Math.min(1, i / 8));
        const h = Math.round(14 * (1 - i / 18));
        const l = 0.55 - 0.4 * Math.cos(t / 24 * Math.PI * 2 - i * 0.45);
        for (let j = 0; j < h; j++) px(46 + i, 8 + dy + i * 0.3 + j, pick(RED.slice(1), l - j / h * 0.25, 46 + i, 8 + j));
      }
    });
    part(() => oval(45, 5, 1.8, 1.8, GOLD[3]));
    const e = (1 - Math.cos(t / 48 * Math.PI * 2)) / 2;
    const bx = Math.round(12 + e * 25), by = Math.round(41 - e * 1 - Math.sin(e * Math.PI) * 2);
    part(() => oval(bx, by + 4, 3, 1, GREEN[0]), null);
    part(() => oval(bx, by, 4, 4, ball(bx - 1, by - 1, 5, 5, ["#a8b0d0", "#d8deee", "#ffffff", "#ffffff"])));
    for (let k = 0; k < 4; k++) {
      const a = e * 16 + k * Math.PI / 2;
      px(bx + Math.cos(a) * 2, by + Math.sin(a) * 2, "#8d93b8");
    }
    if (t > 3 && t < 22) for (let k = 0; k < 3; k++) rect(bx - 9 - k * 2, by - 2 + k * 3, 3, 1, W);
    for (const q of [[9, 38], [58, 44], [52, 53]]) {
      const s = Math.round(wave(t, 24, q[0]));
      line(q[0], q[1] + 2, q[0] - 1 + s, q[1] - 2, GREEN[4]); line(q[0], q[1] + 2, q[0] + 2 + s, q[1] - 1, GREEN[3]);
    }
    star(20, 15, 3 * pulse(t, 22, 27, 31, 37));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + 2) * OUT + 2);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return golf_sand_bunker_flag_16bit;
},
function(){
const japanese_waraji_sandals_16bit = (() => {
  // 藁を丁寧に編んだ旅人の青い紐わらじ　12fps・48コマ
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

  const STRAW = ["#7a4a12", "#b0761c", "#d89e2c", "#f2c24a", "#ffe284"];
  function sandal(cx, cy, tilt, t, ph) {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const R = pts => rot(cx, cy, tilt, pts);
    for (let k = -1; k <= 1; k += 2) {
      const pts = [R([[k * 3, 18]])[0]];
      for (let i = 1; i <= 4; i++) {
        const q = R([[k * (3 + i * 2.2) + wave(t, 24, ph - i * 0.8 + k) * i * 0.7, 18 + i * 1.7]])[0];
        pts.push(q);
      }
      part(() => path(pts, BLUE[k < 0 ? 3 : 2], 2));
    }
    part(() => {
      for (let y = 3; y < 65; y++) {
        for (let x = 3; x < 65; x++) {
          const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s;
          const w = 11.2 - 1.8 * Math.exp(-v * v / 40) + (v < -8 ? 0.4 : 0);
          if (Math.pow(Math.abs(u) / w, 2.6) + Math.pow(Math.abs(v) / 22, 2.6) > 1) continue;
          const row = ((v + Math.abs(((u % 6) + 6) % 6 - 3) * 0.7) % 4 + 4) % 4;
          let l = 0.66 - u / 34 - v / 110;
          if (row < 1) l -= 0.38;
          else if (row < 2) l += 0.18;
          if (Math.abs(u) > w - 2.5) l += (Math.floor(v / 3) & 1) ? 0.2 : -0.22;
          px(x, y, pick(STRAW, l, x, y));
        }
      }
    }, "#3d220a");
    for (const k of [-5, 0, 5]) path(R([[k, -18], [k, 18]]), k === 0 ? STRAW[1] : STRAW[0]);
    for (const k of [-1, 1]) {
      for (const v of [-4, 10]) {
        const q = R([[k * 10, v]])[0];
        part(() => oval(q[0], q[1], 1.6, 2.2, STRAW[3]), "#3d220a");
      }
    }
    const strap = R([[-10, 5], [-6, -2], [0, -12], [6, -2], [10, 5]]);
    part(() => path(strap, BLUE[2], 3));
    path(strap.slice(0, 3), BLUE[4]);
    part(() => path(R([[-10, 5], [-9, 10], [0, 7], [9, 10], [10, 5]]), BLUE[2], 2));
    part(() => path(R([[0, -12], [0, -16]]), BLUE[1], 3));
    const knot = R([[0, -12]])[0];
    part(() => oval(knot[0], knot[1], 2.6, 2.2, ball(knot[0] - 1, knot[1] - 1, 3.5, 3.5, BLUE)));
    for (let k = 0; k < 4; k++) {
      const q = R([[-8 + k * 2, 2 - k * 3]])[0];
      px(q[0], q[1], W);
    }
  }
  const art = (t) => {
    const a = Math.round(wave(t, 24) * 2.4);
    part(() => oval(21, 59, 11 - Math.max(0, -a), 2, "#8d86a8"), null);
    part(() => oval(47, 59, 11 - Math.max(0, a), 2, "#8d86a8"), null);
    sandal(21, 32 + a, -0.12, t, 0);
    sandal(47, 32 - a, 0.12, t, Math.PI);
    star(34, 9, 3 * pulse(t, 10, 15, 19, 25));
    star(34, 52, 3 * pulse(t, 30, 35, 39, 45), "#9fd8ff");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_waraji_sandals_16bit;
},
function(){
const cortado_amber_glass_16bit = (() => {
  // 珈琲と温乳が半々で重なるコルタド杯　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function glassy(col, a) {
    const n = parseInt(col.slice(1), 16);
    return (x, y) => {
      const v = main[y * N + x];
      if (!v) return col;
      const m = k => Math.round(((v >>> (k * 8)) & 255) * (1 - a) + ((n >> (16 - k * 8)) & 255) * a);
      return "#" + ((1 << 24) | (m(0) << 16) | (m(1) << 8) | m(2)).toString(16).slice(1);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed = 0) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8;
        px(sx, y - k, "#f4f6ff");
        if (k < h - 4) px(sx + 1, y - k, "#d8dcf2");
      }
    }, "#9a90b8");
  }

  const COF = ["#2e1208", "#4a1f0c", "#6b3212", "#8f4a1a", "#b86a24"];
  const MILK = ["#b98a62", "#d9b48c", "#efd5b0", "#fbe9cc", "#fff6e2"];
  const WOOD = ["#4a2618", "#6e3b1f", "#96562b", "#bd7a3c"];
  function edgeX(y) { return 19 - (60 - y) * 4 / 33; }
  function art(t) {
    part(() => {
      oval(34, 58, 27, 5, lin(10, 55, 56, 66, [WOOD[3], WOOD[2], WOOD[1]]));
      ring(34, 58, 21, 3, 1, WOOD[1]);
      line(10, 59, 18, 62, WOOD[0]); line(50, 62, 59, 59, WOOD[0]);
    });
    // ガラスと二層の中身
    part(() => {
      for (let y = 27; y <= 60; y++) {
        const l = Math.round(edgeX(y)), r = 68 - l;
        for (let x = l; x <= r; x++) {
          const u = (x - l) / (r - l) * 2 - 1;
          const lit = Math.max(0, Math.cos((u + 0.35) * 1.25));
          const mix = 43 + 2.2 * wave(t, 48, x * 0.28) + 1.4 * wave(t, 24, -x * 0.55);
          let c;
          if (y > 55) c = pick(["#7c93a8", "#a9c6d6", "#d3ecf2"], lit, x, y, 0.5);
          else if (y < mix - 2) c = pick(COF, lit * 0.9 + (y - 30) * 0.008, x, y, 0.6);
          else if (y < mix + 3) c = pick(y < mix ? ["#6b3212", "#96562b", "#b86a24", "#d08a46"] : ["#8f5a30", "#b98a62", "#d9a86c", "#efc88e"], lit, x, y, 1);
          else c = pick(MILK, lit, x, y, 0.6);
          px(x, y, c);
        }
      }
      oval(34, 59, 14, 2, lin(20, 57, 48, 62, ["#d3ecf2", "#a9c6d6", "#7c93a8"]));
    });
    // 縦溝のひかり
    for (const k of [-10, -5, 0, 5, 10]) {
      for (let y = 33; y <= 54; y++) {
        const x = 34 + k * (1 - (60 - y) * 0.004 + 0.08);
        px(x, y, glassy("#ffd58a", 0.35));
        px(x + 1, y, glassy("#3a1606", 0.3));
      }
    }
    line(19, 33, 22, 54, glassy(W, 0.7), 2);
    line(47, 34, 46, 44, glassy(W, 0.55));
    // 口と泡の表面
    part(() => {
      oval(34, 27, 19, 6, "#d7eef6");
      oval(34, 28, 17, 4, ball(30, 27, 22, 8, ["#a0642c", "#c4853f", "#dca85e", "#ecc37c"]));
      ring(34, 28, 17, 4, 1, "#8a4a1c");
      const b = t % 24 < 12 ? 0 : 1;
      px(22, 28, MILK[4]); px(45, 27 + b, MILK[4]); px(43, 30, MILK[3]); px(26, 30 - b, MILK[3]);
    });
    const h = [".WWW.WWW.", "WWWWWWWWW", ".WWWWWWW.", "...WWW...", "....W...."];
    h.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === "W") px(30 + i, 26 + j, j > 2 || i > 6 ? MILK[3] : W); });
    line(18, 25, 26, 22, W); line(42, 32, 49, 30, W);
    steam(25, 21, 12, t, 0);
    steam(34, 20, 14, t, 2);
    steam(43, 21, 12, t, 4);
    twinkle(t, 6, 19, 36, "#ffd58a", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cortado_amber_glass_16bit;
},
function(){
const woven_wall_basket_sun_16bit = (() => {
  // 太陽模様に編まれた丸いアフリカ壁飾り籠　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const STRAW = ["#a8814c", "#d2b276", "#ecd59c", "#fff0c4", "#fffbe6"];
  const CLAY = ["#6e2014", "#96321c", "#bd4a24", "#e06c34", "#ffa05c"];
  const INK = ["#1c1016", "#2e1c22", "#46303a", "#6a4c54", "#9c7a78"];
  const OCHRE = ["#8a5410", "#b97a14", "#dfa021", "#f8c64a", "#ffe48a"];
  function art(t) {
    // 吊り紐
    part(() => { ring(34, 9, 4, 4, 2, STRAW[1]); });
    const R = (t % 48) * 0.85 - 4;
    part(() => {
      for (let y = 6; y <= 62; y++) {
        for (let x = 6; x <= 62; x++) {
          const dx = x - 34, dy = y - 35, r = Math.sqrt(dx * dx + dy * dy);
          if (r > 26.5) continue;
          const a = Math.atan2(dy, dx) / (Math.PI * 2) + 0.5;
          const saw = k => Math.abs((a * k % 1) - 0.5) * 2;
          let ramp = STRAW;
          if (r < 3.5) ramp = OCHRE;
          else if (r < 7) ramp = CLAY;
          else if (r < 8.6) ramp = INK;
          else if (r < 16) {
            const ray = 1 - saw(12);
            if (r < 9 + ray * 8) ramp = r < 8 + ray * 5.5 ? CLAY : INK;
            else ramp = OCHRE;
          } else if (r < 18) ramp = INK;
          else if (r < 23) ramp = ((a * 9 + (r - 18) * 0.13) % 1) < 0.42 ? CLAY : STRAW;
          else if (r < 24) ramp = OCHRE;
          else ramp = saw(30) > 0.5 ? STRAW : INK;
          // 織り目と丸い縁の陰影
          const coil = r % 2.3;
          const stitch = Math.floor(a * Math.max(8, r * 3.2) + Math.floor(r / 2.3) * 0.5) % 2;
          let lv = 2;
          if (coil < 0.7) lv -= 1;
          else if (stitch) lv += 1;
          const light = -(dx + dy) / 40;
          if (light > 0.45) lv += 1;
          if (light < -0.5) lv -= 1;
          if (r > 24.5 && dx + dy > 10) lv -= 1;
          const sweep = Math.abs(r - R);
          if (sweep < 1.3) lv += 2;
          else if (sweep < 3 && bayer(x, y) < 0.6) lv += 1;
          px(x, y, ramp[Math.max(0, Math.min(4, lv))]);
        }
      }
    });
    ring(34, 35, 24, 24, 1, (x, y) => (x + y < 62 ? STRAW[3] : null));
    part(() => oval(34, 35, 2, 2, ball(34, 35, 3, 3, OCHRE)), INK[1]);
    twinkle(t, 4, 19, 19, "#ffe48a", 3);
    twinkle(t, 28, 49, 47, "#ffe48a", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return woven_wall_basket_sun_16bit;
},
function(){
const vermiculite_gold_flakes_16bit = (() => {
  // 金色にきらめく園芸用の蛭石ひるいし粒　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function bake(draw) {
    main.fill(0);
    draw();
    return main.slice();
  }

  const TONES = [
    ["#6a3d12", "#a8671a", "#dc9a28", "#ffd257", "#fff2a8"],
    ["#4a2814", "#77421c", "#a86528", "#d79240", "#ffd084"],
    ["#7a5410", "#b58a1c", "#e6bd36", "#ffe576", "#fffbd0"],
    ["#3c2012", "#5c3218", "#865022", "#b57434", "#e6a85a"]
  ];
  // x, y, 半幅, 半高, 傾き, 色
  const G = [
    [34, 24, 6, 5, -0.2, 0], [26, 28, 6, 4, 0.4, 1], [43, 29, 6, 4, -0.5, 2], [34, 32, 7, 5, 0.3, 3],
    [20, 35, 6, 5, -0.4, 2], [49, 36, 6, 5, 0.5, 0], [28, 37, 6, 5, 0.1, 0], [41, 38, 7, 5, -0.3, 1],
    [13, 44, 6, 4, 0.5, 0], [56, 45, 6, 4, -0.4, 1], [22, 44, 7, 5, 0.3, 1], [34, 43, 7, 5, -0.1, 2],
    [47, 44, 7, 5, 0.4, 3], [10, 52, 5, 4, -0.2, 3], [17, 52, 7, 5, -0.5, 2], [28, 51, 7, 5, 0.5, 3],
    [41, 51, 7, 5, -0.4, 0], [52, 53, 7, 5, 0.2, 2], [59, 54, 4, 3, 0.5, 0], [22, 57, 6, 4, 0.1, 0],
    [35, 57, 7, 4, 0.2, 1], [47, 58, 6, 4, -0.2, 1]
  ];
  function grain(g, shine) {
    const [cx, cy, a, b, ang, k] = g, R = TONES[k];
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let y = cy - 8; y <= cy + 8; y++) {
        for (let x = cx - 8; x <= cx + 8; x++) {
          const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
          const zig = (Math.floor((v + 20) / 2) % 2) ? 1 : 0;
          if (Math.abs(u) > a - zig || Math.abs(v) > b) continue;
          if (Math.abs(u) / a + Math.abs(v) / b > 1.55) continue;
          let lv = ((Math.floor(v + 20) % 3) === 0) ? 1 : 2;
          if ((Math.floor(v + 20) % 3) === 1) lv = 3;
          if (u < -a * 0.45 && v < 0) lv += 1;
          if (u > a * 0.45 || v > b * 0.5) lv -= 1;
          if (shine > 0 && lv > 1) lv += shine;
          px(x, y, R[Math.max(0, Math.min(4, lv))]);
        }
      }
    }, "#2e160e");
  }
  const BASE = bake(() => {
    part(() => oval(34, 58, 27, 5, "#4a2814"), "#2e160e");
    G.forEach(g => grain(g, 0));
    [[7, 60], [61, 60], [15, 62], [55, 62], [30, 62], [42, 63]].forEach((p, i) => {
      part(() => { rect(p[0], p[1] - 1, 3, 2, TONES[i % 3][2]); px(p[0], p[1] - 1, TONES[i % 3][4]); }, "#2e160e");
    });
  });
  function art(t) {
    main.set(BASE);
    [[0, 2], [11, 12], [6, 18], [3, 27], [16, 33], [12, 39]].forEach(([i, at]) => {
      const k = (t - at + 48) % 48;
      if (k < 9) {
        // 上に重なる粒も描き直して前後関係を保つ
        grain(G[i], k > 1 && k < 7 ? 1 : 0);
        for (let j = i + 1; j < G.length; j++) {
          if (Math.abs(G[j][0] - G[i][0]) < 14 && G[j][1] - G[i][1] < 14 && G[j][1] > G[i][1] - 4) grain(G[j], 0);
        }
      }
    });
    twinkle(t, 2, 33, 22, "#ffe576", 4);
    twinkle(t, 10, 17, 42, "#ffd257", 3);
    twinkle(t, 18, 51, 34, "#ffe576", 4);
    twinkle(t, 26, 29, 49, "#ffd257", 3);
    twinkle(t, 34, 54, 51, "#ffe576", 3);
    twinkle(t, 41, 22, 30, "#ffd257", 3);
    // 舞い落ちる薄片
    [[24, 0], [45, 17], [37, 33]].forEach(([x, o]) => {
      const k = (t + o) % 48;
      if (k > 20) return;
      const sx = x + Math.round(wave(k, 16) * 2), y = 8 + Math.round(k * 0.6);
      part(() => { rect(sx, y, (k >> 2) % 2 ? 3 : 2, 2, "#ffd257"); px(sx, y, "#fff2a8"); }, "#6a3d12");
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
return vermiculite_gold_flakes_16bit;
},
function(){
const yangqin_butterfly_harp_16bit = (() => {
  // 蝶の形をした中国の打弦楽器ヤンチン　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
      }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.55 * ex - 0.83 * ey) / w;
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.3));
      }
    }
  }
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function bake(draw) {
    main.fill(0);
    draw();
    return main.slice();
  }

  const WOOD = ["#3e1a12", "#612a18", "#8a3f20", "#b35c2c", "#d8843c", "#f4b260"];
  const BAMBOO = ["#8a5a1c", "#c99a3c", "#f0cc6a", "#fff0ae"];
  const BASE = bake(() => {
    // 脚
    part(() => { cap(16, 54, 13, 62, 2.5, 1.5, WOOD); cap(52, 54, 55, 62, 2.5, 1.5, WOOD); });
    // 前板
    part(() => {
      poly([[6, 49], [62, 49], [60, 57], [8, 57]], lin(5, 49, 30, 66, [WOOD[3], WOOD[2], WOOD[1]]));
      line(9, 52, 59, 52, "#e8b84a");
      for (let x = 14; x <= 54; x += 8) { px(x, 54, "#ffe08a"); px(x - 1, 55, "#e8b84a"); px(x + 1, 55, "#e8b84a"); px(x, 56, "#b8822a"); }
    });
    // 蝶の羽のように波打つ天板
    part(() => {
      const top = [[17, 27], [51, 27], [55, 31], [54, 36], [59, 39], [62, 44], [62, 49], [6, 49], [6, 44], [9, 39], [14, 36], [13, 31]];
      poly(top, lin(10, 24, 56, 56, [WOOD[5], WOOD[4], WOOD[3], WOOD[2]]));
    });
    for (let y = 30; y <= 47; y += 3) {
      const w = 15 + (y - 30) * 0.65;
      line(34 - w, y + 1, 34 + w, y + 1, WOOD[1]);
      line(34 - w, y, 34 + w, y, (x) => (x % 9 < 2 ? W : "#c9d4e4"));
    }
    ring(19, 44, 4, 2, 1, WOOD[0]); ring(49, 44, 4, 2, 1, WOOD[0]);
    // 二列の駒
    for (const [x0, x1] of [[27, 23], [41, 45]]) {
      part(() => {
        for (let i = 0; i < 6; i++) {
          const x = Math.round(x0 + (x1 - x0) * i / 5), y = 30 + i * 3;
          rect(x - 1, y - 2, 3, 2, WOOD[1]); px(x, y - 2, "#fff6e0"); px(x - 1, y - 2, "#f4b260");
        }
      }, WOOD[0]);
    }
    for (let i = 0; i < 6; i++) {
      for (const s of [-1, 1]) {
        const x = 34 + s * (16 + i * 2), y = 30 + i * 3;
        rect(x, y - 1, 2, 2, "#e8b84a"); px(x, y - 1, "#fff0a0");
      }
    }
  });
  function mallet(side, lift) {
    const hx = 34 + side * 9, hy = 40 - lift;
    const bx = 34 + side * 27, by = 16 - lift * 0.4;
    part(() => {
      cap(bx, by, hx + side * 3, hy - 2, 1.2, 0.6, BAMBOO);
      cap(hx + side * 3, hy - 2, hx - side * 1, hy - 1, 0.8, 0.8, BAMBOO);
      oval(hx - side, hy, 2, 1.6, ball(hx - side, hy, 3, 2.6, ["#7a1020", "#c22a2a", "#ef5a44", "#ffb08a"]));
      oval(bx, by, 1.6, 1.6, BAMBOO[1]);
    });
  }
  function note(x, y, c) {
    part(() => { oval(x, y + 5, 2, 1.4, c); line(x + 2, y, x + 2, y + 5, c); line(x + 2, y, x + 5, y + 2, c); px(x - 1, y + 4, W); });
  }
  function art(t) {
    main.set(BASE);
    const k = t % 16;
    const lift = f => [0, 1, 4, 7, 10, 12, 13, 13, 12, 11, 10, 8, 6, 4, 2, 1][f % 16];
    mallet(-1, lift(k));
    mallet(1, lift(k + 8));
    for (const [off, side] of [[0, -1], [8, 1]]) {
      const q = (k - off + 16) % 16;
      if (q < 5) {
        const x = 34 + side * 9 - side, y = 40;
        star(x, y - 1, [3, 3, 2, 2, 1][q], "#ffe45c");
        ring(x, y, 4 + q * 2, 2 + q, 1, (i, j) => ((i + j) % 2 ? "#fff6c0" : null));
      }
    }
    const a = t % 24, b = (t + 12) % 24;
    note(22 - (a >> 3), 17 - (a >> 1), "#ff8fa8");
    note(40 + (b >> 3), 17 - (b >> 1), "#7ad0e8");
    twinkle(t, 20, 11, 34, "#ffe45c", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return yangqin_butterfly_harp_16bit;
},
function(){
const dice_cup_leather_16bit = (() => {
  // サイコロを振る革張りのダイスカップ　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const LEA = ["#2e120c", "#4e2012", "#73321a", "#9a4a22", "#c06a30", "#e0924a"];
  const THREAD = "#ffe0a0";
  function die(cx, cy, n, spin) {
    const s = spin ? 1 : 0;
    part(() => {
      poly([[cx - 7, cy - 6], [cx - 3, cy - 10 + s], [cx + 8, cy - 9], [cx + 4, cy - 5]], "#ffffff");
      poly([[cx + 4, cy - 5], [cx + 8, cy - 9], [cx + 8, cy + 2], [cx + 4, cy + 6]], "#b4b8d4");
      poly([[cx - 7, cy - 6], [cx + 4, cy - 5], [cx + 4, cy + 6], [cx - 7, cy + 5]], lin(cx - 7, cy - 6, cx + 6, cy + 8, ["#fffefd", "#f1ecf4", "#d8d4e8"]));
      line(cx - 7, cy - 6, cx + 4, cy - 5, "#d8d4e8");
      line(cx + 4, cy - 5, cx + 4, cy + 6, "#9a9cbc");
      const P = {
        1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]],
        4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
        6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]
      };
      for (const [i, j] of P[n]) rect(cx - 2 + i * 3, cy + j * 3, 2, n === 6 ? 1 : 2, n === 1 ? "#d0262e" : K);
      px(cx + 1, cy - 8, K); px(cx + 2, cy - 8, K);
      px(cx + 6, cy - 4, K); px(cx + 6, cy + 1, K);
    });
  }
  function art(t) {
    const sw = wave(t, 16);
    const cx = 34 + Math.round(5 * sw);
    const tilt = -sw * 0.22;
    const hop = Math.round(Math.abs(wave(t, 16)) * 1.5);
    // 影
    part(() => { oval(cx, 46, 13, 2, "#5a4a6a"); }, null);
    warp = (x, y) => [x + (40 - y) * tilt, y - hop];
    part(() => {
      poly([[22, 14], [46, 14], [43, 44], [25, 44]], tube(22, 46, LEA));
      oval(34, 43, 9, 3, tube(24, 46, LEA));
    });
    part(() => {
      poly([[21, 11], [47, 11], [46, 17], [34, 20], [22, 17]], tube(20, 48, LEA.slice(1)));
      oval(34, 11, 13, 4, tube(20, 48, LEA.slice(2)));
      oval(34, 11, 10, 2, "#1c0a0a");
      line(26, 12, 42, 12, "#4e2012");
    });
    for (let x = 23; x <= 45; x += 3) {
      const d = Math.round(Math.sqrt(Math.max(0, 1 - ((x - 34) / 13) ** 2)) * 3);
      line(x, 15 + d, x + 1, 15 + d, THREAD);
      if (x > 24 && x < 44) line(x, 39 + (d > 2 ? 2 : 1), x + 1, 39 + (d > 2 ? 2 : 1), THREAD);
    }
    for (let y = 23; y <= 38; y += 3) line(39, y, 39, y + 1, THREAD);
    line(27, 21, 28, 37, LEA[5]);
    oval(34, 30, 3, 4, "#4e2012"); oval(34, 30, 2, 3, ball(34, 30, 3, 4, ["#b8822a", "#e8b84a", "#ffe08a"]));
    warp = null;
    // 振りの線
    if (Math.abs(sw) < 0.75) {
      const dir = wave(t, 16, Math.PI / 2) > 0 ? -1 : 1;
      const bx = cx + dir * 19;
      part(() => {
        line(bx, 17, bx + dir * 4, 17, W); line(bx - dir, 25, bx + dir * 5, 25, W); line(bx, 33, bx + dir * 3, 33, W);
      }, "#8a80a8");
    }
    const j1 = Math.round(Math.abs(wave(t, 24)) * 7);
    const j2 = Math.round(Math.abs(wave(t, 24, Math.PI / 2)) * 7);
    part(() => { oval(18, 62, 8 - (j1 >> 2), 1, "#5a4a6a"); oval(48, 62, 8 - (j2 >> 2), 1, "#5a4a6a"); }, null);
    die(17, 55 - j1, j1 > 2 ? [2, 4, 6, 3][(t >> 2) % 4] : (t < 24 ? 5 : 3), j1 > 3);
    die(47, 55 - j2, j2 > 2 ? [5, 1, 3, 4][(t >> 2) % 4] : (t < 12 || t >= 36 ? 1 : 6), j2 > 3);
    twinkle(t, 12, 56, 42, "#ffe45c", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dice_cup_leather_16bit;
}
]);
