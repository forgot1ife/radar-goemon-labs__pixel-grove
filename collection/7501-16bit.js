window.pixelBatch("7501-16bit",[
function(){
const fx_solar_eclipse_corona_16bit = (() => {
  // 黒い太陽から黄金の炎冠が揺らめく日食光輪　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const TAU = Math.PI * 2;
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }

  const FIRE = ["#8a2408", "#c4480c", "#ee7a10", "#ffab1f", "#ffd23f", "#ffee8a", "#fffbe0"];
  const C = 34;
  const polar = [];
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const r = Math.hypot(x - C, y - C);
      if (r >= 14 && r <= 30) polar.push([x, y, r, Math.atan2(y - C, x - C)]);
    }
  }
  const art = (t) => {
    const ph = t / 48 * TAU;
    const tongues = [];
    for (let i = 0; i < 12; i++) {
      const big = i % 2 === 0;
      tongues.push({
        a: i / 12 * TAU + 0.13 + Math.sin(ph + i * 2.3) * 0.07,
        len: (big ? 9 : 5.5) + Math.sin(ph * 2 + i * 1.9) * 2 + (i % 4 === 0 ? 1 : 0),
        bend: 0.22 + Math.sin(ph * 2 + i * 1.3) * 0.2,
        w: big ? 5.2 : 3.6
      });
    }
    part(() => {
      for (const [x, y, r, th] of polar) {
          const base = 19 + Math.sin(th * 9 - ph * 3) * 0.7 + Math.sin(th * 5 + ph * 2) * 0.6;
          let heat = r <= base ? 1 - (r - 15) / (base - 15) * 0.55 : -1;
          for (const g of tongues) {
            const s = clamp((r - 16) / (g.len + 3));
            const rough = th - g.a;
            if (s >= 1 || (Math.cos(rough) < 0.6)) continue;
            let d = th - g.a - g.bend * s * s + Math.sin(s * 6 - ph * 2) * 0.05;
            d = Math.atan2(Math.sin(d), Math.cos(d));
            const hw = g.w * (1 - s);
            const q = Math.abs(d) * r / (hw + 0.01);
            if (s < 1 && q <= 1) heat = Math.max(heat, (1 - s * 0.85) * (1 - q * 0.4));
          }
          if (heat < 0) continue;
          px(x, y, pick(FIRE, heat, x, y, 0.8));
      }
    }, "#4a1206");
    // 白金のリング
    ell(C, C, 16, 16, (x, y) => {
      const th = Math.atan2(y - C, x - C);
      return Math.sin(th * 3 - ph * 2) > 0.2 ? "#ffffff" : "#fff3c0";
    });
    ell(C, C, 14, 14, "#ffd866");
    // 漆黒の月
    ell(C, C, 13, 13, "#140a1e");
    ell(C + 1, C + 1, 11, 11, "#08040e");
    arc(C, C, 11, 11, 3.5, 4.5, "#2c1c40");
    arc(C, C, 9, 9, 3.7, 4.2, "#1f1430");
    // 紅炎
    const lift = Math.round(Math.sin(ph * 2));
    arc(C - 14, C + 7, 3 + lift, 3, 1.2, 4.4, "#ff5a4a", 2);
    arc(C + 9, C + 13, 2, 3 - lift, -0.2, 2.8, "#ff7a5a", 2);
    // ダイヤモンドリング
    const s = 3 + Math.round(2 * Math.max(0, Math.sin(ph * 2)));
    ell(C + 11, C - 11, 2, 2, W);
    glint(C + 11, C - 11, s + 2, "#ffe58a");
    px(C + 10, C - 12, W); px(C + 12, C - 12, W); px(C + 10, C - 10, W); px(C + 12, C - 10, W);
    // 舞う火の粉
    for (let i = 0; i < 5; i++) {
      const k = (t + i * 19) % 48, a = i * 1.37 + 0.6, r = 23 + k * 0.08;
      if (k < 30) {
        const x = Math.round(C + Math.cos(a) * r), y = Math.round(C + Math.sin(a) * r);
        part(() => { px(x, y, "#ffee8a"); if (k < 18) px(x + 1, y, "#ffab1f"); }, "#8a2408");
      }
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
return fx_solar_eclipse_corona_16bit;
},
function(){
const chameleon_curled_tail_16bit = (() => {
  // 渦巻き状に丸まるカメレオン尾　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const SKIN = ["#1f6b2c", "#2f9436", "#4cbc3c", "#7fdb45", "#bdf266"];
  const BAND = ["#a86c10", "#d99a14", "#f6c923", "#ffe550", "#fff59a"];
  const art = (t) => {
    // ほどけ具合 0=固く巻く 1=ゆるむ
    const u = 0.5 - 0.5 * Math.cos(t / 48 * TAU);
    const sweep = TAU * (2.02 - 0.55 * u);
    const cx = 32, cy = 37.5;
    const pts = [];
    const arcLen = [];
    for (let i = 0; i <= 12; i++) {
      const s = i / 12;
      pts.push([cx + 21 + Math.sin(s * Math.PI) * 1.5 + (1 - s) * 2, cy - 23 + s * 23, 6.2 - s * 0.4]);
    }
    for (let i = 1; i <= 150; i++) {
      const s = i / 150, a = s * sweep;
      const r = 21 * (1 - (0.84 - 0.12 * u) * Math.pow(s, 0.82));
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5.8 - 4.4 * Math.pow(s, 0.75)]);
    }
    let len = 0;
    pts.forEach((p, i) => {
      if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      arcLen.push(len);
    });
    const field = new Array(N * N);
    pts.forEach((p, i) => {
      const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
      const tx = q[0] - o[0], ty = q[1] - o[1], tl = Math.hypot(tx, ty) || 1;
      const rr = p[2] + 0.3;
      for (let y = Math.floor(p[1] - rr); y <= p[1] + rr; y++) {
        for (let x = Math.floor(p[0] - rr); x <= p[0] + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          const d = Math.hypot(x - p[0], y - p[1]) / rr;
          if (d > 1) continue;
          const k = y * N + x;
          if (field[k] && field[k].d <= d) continue;
          field[k] = { d, i, nx: (x - p[0]) / rr, ny: (y - p[1]) / rr, side: (tx * (y - p[1]) - ty * (x - p[0])) / tl / rr };
        }
      }
    });
    part(() => {
      field.forEach((f, k) => {
        const x = k % N, y = (k / N) | 0;
        const z = Math.sqrt(Math.max(0, 1 - f.d * f.d));
        let l = 0.12 + 0.85 * Math.max(0, -0.5 * f.nx - 0.6 * f.ny + 0.6 * z);
        const s = arcLen[f.i];
        const stripe = ((s + f.side * 2.2) % 11 + 11) % 11 < 3.6;
        if (f.side > 0.55) l += 0.12;
        let col = pick(stripe ? BAND : SKIN, l, x, y, 0.4);
        // うろこの粒
        if (!stripe && f.d < 0.8 && (x * 2 + y * 3) % 7 === 0) col = pick(SKIN, l - 0.2, x, y);
        px(x, y, col);
      });
    });
    // 背びれの小突起
    for (let i = 4; i < 118; i += 7) {
      const p = pts[i], q = pts[i + 1];
      const tx = q[0] - p[0], ty = q[1] - p[1], tl = Math.hypot(tx, ty) || 1;
      const nx = ty / tl, ny = -tx / tl;
      const bx = p[0] + nx * (p[2] + 0.6), by = p[1] + ny * (p[2] + 0.6);
      part(() => { rect(Math.round(bx), Math.round(by), i < 80 ? 2 : 1, i < 80 ? 2 : 1, "#f6c923"); });
    }
    // つやの光
    const g = Math.round((t * 3) % 144) + 8;
    const p = pts[g];
    if (p) { px(p[0] - p[2] * 0.4, p[1] - p[2] * 0.4, "#f4ffd0"); px(p[0] - p[2] * 0.4 + 1, p[1] - p[2] * 0.4, "#f4ffd0"); }
    twinkle(t, 6, 14, 12, "#bdf266", K);
    twinkle(t, 30, 8, 55, "#ffe550", K);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return chameleon_curled_tail_16bit;
},
function(){
const hematocrit_slide_tray_16bit = (() => {
  // 血球を数える医療用血球計算盤　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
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
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  // 台形の面上の座標 u(横 0..1) v(奥行 0..1)
  function at(u, v) {
    const y = 14 + v * 33;
    const l = 13 - v * 8, r = 55 + v * 8;
    return [l + (r - l) * u, y];
  }
  function quad(u0, v0, u1, v1, c) { poly([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], c); }
  function seg(u0, v0, u1, v1, c) {
    const a = at(u0, v0), b = at(u1, v1);
    line(a[0], a[1], b[0], b[1], c);
  }
  const art = (t) => {
    const ph = t / 48 * TAU;
    // 側面の厚み
    part(() => {
      poly([[5, 47], [63, 47], [62, 55], [6, 55]], vgrad(47, 55, ["#9fd6e8", "#6fb3d0", "#4a86ac", "#346385"]));
      line(7, 49, 61, 49, "#c8f0fa");
      line(8, 54, 60, 54, "#2a4c6c");
    });
    part(() => {
      quad(0, 0, 1, 1, (x, y) => pick(["#8fc8e0", "#aedcec", "#c9ecf6", "#e2f7fc"], 1 - (x * 0.4 + y) / 80, x, y, 0.8));
    });
    seg(0.01, 0.02, 0.99, 0.02, "#ffffff");
    seg(0.01, 0.02, 0.01, 0.98, "#f4feff");
    seg(0.02, 0.98, 0.98, 0.98, "#eafcff");
    // すりガラス部
    quad(0.035, 0.08, 0.13, 0.9, (x, y) => (hash(x, y) > 0.55 ? "#ffffff" : "#d4e8f0"));
    quad(0.87, 0.08, 0.965, 0.9, (x, y) => (hash(x, y) > 0.55 ? "#ffffff" : "#d4e8f0"));
    // 溝
    for (const u of [0.165, 0.8]) {
      quad(u, 0.04, u + 0.035, 0.96, "#5d97ba");
      seg(u + 0.045, 0.04, u + 0.045, 0.96, "#ffffff");
    }
    // 銀の計算室
    part(() => {
      quad(0.235, 0.09, 0.765, 0.91, (x, y) => pick(["#8d9bb8", "#aab8d0", "#c6d2e4", "#e4ecf6"], 1 - ((x - 20) * 0.5 + (y - 18)) / 46, x, y, 0.7));
    }, "#3d5274");
    for (let i = 0; i <= 4; i++) {
      const u = 0.265 + i * 0.1175, v = 0.14 + i * 0.18;
      seg(u, 0.14, u, 0.86, "#4a5a80");
      seg(0.265, v, 0.735, v, "#4a5a80");
    }
    for (let i = 0; i < 4; i++) {
      const u = 0.265 + i * 0.1175 + 0.058;
      for (let j = 0; j < 4; j++) {
        const p = at(u, 0.14 + j * 0.18 + 0.09);
        px(p[0], p[1], "#8190ae");
      }
    }
    // 血球
    const cells = [[0.32, 0.23, 0], [0.56, 0.4, 1.7], [0.44, 0.76, 3.1], [0.68, 0.77, 4.4], [0.33, 0.58, 5.2], [0.55, 0.17, 2.4]];
    for (const [u, v, o] of cells) {
      const p = at(u + Math.cos(ph + o) * 0.012, v + Math.sin(ph + o) * 0.018);
      part(() => ell(p[0], p[1], 2, 1.4, "#e86a70"), "#8c2438");
      px(p[0], p[1], "#b83a4c");
    }
    // 赤い光の粒
    const hot = at(0.675, 0.32);
    const r = 2.4 + Math.sin(ph * 3) * 0.8;
    part(() => ell(hot[0], hot[1], r, r, "#ff3b48"), "#8c1228");
    ell(hot[0], hot[1], r * 0.5, r * 0.5, "#ffb0a8");
    glint(hot[0], hot[1], Math.round(2.5 + 2.5 * Math.sin(ph * 2)), "#ff6a60");
    // ガラスを走る反射
    const sweep = -20 + t * 2.6;
    for (let y = 16; y < 46; y++) {
      const x = Math.round(sweep + (47 - y) * 0.6);
      const v = (y - 14) / 33, l = 14 - v * 8, rt = 54 + v * 8;
      if (x > l && x < rt - 2) {
        px(x, y, "#ffffff");
        if (y % 2) px(x + 2, y, "#f0fcff");
      }
    }
    // レンズ
    twinkle(t, 14, 58, 14, "#9fe4ff", "#346385");
    twinkle(t, 36, 10, 24, "#9fe4ff", "#346385");
    twinkle(t, 40, 52, 52, "#ffffff", "#346385");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hematocrit_slide_tray_16bit;
},
function(){
const sudoku_number_grid_16bit = (() => {
  // 色タイルで埋める九マスの数独盤　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }

  const WOOD = ["#4a2412", "#6e3a1a", "#955424", "#bc7434", "#dc9a50", "#f2bd74"];
  const TILE = {
    r: ["#8c1830", "#c92a3c", "#ee4c4c", "#ff8478", "#ffc0b0"],
    b: ["#1c3286", "#2a55c0", "#3b80e8", "#70b0ff", "#c0e0ff"],
    y: ["#a86a08", "#dc9c10", "#fac81e", "#ffe458", "#fff6b0"],
    g: ["#125c34", "#1c8a44", "#34b854", "#6ee07a", "#c0f8b8"]
  };
  function tile(x, y, s, c, shine) {
    part(() => {
      rect(x + 1, y, s - 2, s, c[2]); rect(x, y + 1, s, s - 2, c[2]);
      rect(x + 1, y + s - 3, s - 2, 3, c[0]);
      rect(x + s - 2, y + 1, 2, s - 2, c[1]);
      rect(x + 1, y, s - 2, 2, c[3]);
      rect(x, y + 1, 2, s - 4, c[3]);
      for (let j = 3; j < s - 4; j++) for (let i = 3; i < s - 3; i++) {
        px(x + i, y + j, pick([c[1], c[2], c[2], c[3]], 1 - (i + j) / (2 * s - 6), x + i, y + j, 0.8));
      }
      rect(x + 3, y + 3, 3, 1, c[4]); rect(x + 3, y + 4, 1, 2, c[4]);
      if (shine !== undefined) {
        for (let j = 1; j < s - 1; j++) {
          const i = shine - x - y - j;
          if (i >= 1 && i < s - 1) px(x + i, y + j, c[4]);
        }
      }
    }, "#2a1008");
  }
  const art = (t) => {
    // 木枠と厚み
    part(() => {
      rect(8, 8, 52, 54, WOOD[1]); rect(7, 9, 54, 52, WOOD[1]);
      rect(8, 58, 52, 3, WOOD[0]);
    });
    part(() => {
      rect(8, 7, 52, 50, WOOD[3]); rect(7, 8, 54, 48, WOOD[3]);
      rect(8, 7, 52, 2, WOOD[5]); rect(7, 8, 2, 48, WOOD[4]);
      rect(59, 9, 2, 46, WOOD[2]); rect(9, 55, 50, 2, WOOD[2]);
      for (let i = 0; i < 9; i++) {
        line(11 + i * 5, 10, 14 + i * 5, 10, WOOD[2]);
        line(13 + i * 5, 54, 16 + i * 5, 54, WOOD[4]);
        line(9, 13 + i * 5, 9, 15 + i * 5, WOOD[2]);
        line(58, 12 + i * 5, 58, 14 + i * 5, WOOD[4]);
      }
    });
    part(() => rect(11, 11, 46, 42, "#3c1c10"), "#2a1008");
    rect(11, 52, 46, 1, WOOD[4]);
    const xs = [12, 27, 42], ys = [12, 26, 40];
    const set = ["r", "y", "b", "g", null, "r", "y", "b", "g"];
    const sweep = 20 + t * 4;
    set.forEach((k, i) => {
      const x = xs[i % 3], y = ys[(i / 3) | 0];
      rect(x, y, 14, 12, "#23100a");
      rect(x + 1, y + 11, 12, 1, "#5a2e18");
      if (k) tile(x, y - 1, 13, TILE[k], sweep);
    });
    // 中央の空きマス
    rect(29, 28, 10, 8, "#160a06");
    if (t >= 16 && t < 30) rect(27, 26, 14, 12, t % 2 ? "#fff6b0" : "#ffe458");
    // はまるタイル
    let lift;
    if (t < 16) lift = Math.round(12 * (1 - Math.pow(t / 16, 3)));
    else if (t < 36) lift = t === 18 ? 1 : 0;
    else lift = Math.round(12 * (0.5 - 0.5 * Math.cos((t - 36) / 12 * Math.PI)));
    if (lift > 2) rect(29 + (lift >> 2), 28 + (lift >> 3), 11, 9, "#0e0604");
    tile(27, 25 - lift, 13, TILE.y, t >= 16 && t < 36 ? 52 + (t - 16) * 2 : undefined);
    glint(30, 28 - lift, 1 + (t % 12 < 6 ? 1 : 0), "#fff6b0");
    if (t >= 16 && t < 30) {
      const d = (t - 16) * 0.9 + 9;
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.39;
        const x = 34 + Math.cos(a) * d, y = 32 + Math.sin(a) * d;
        if (t < 27) glint(x, y, t < 22 ? 2 : 1, "#ffe458", "#7a4a08");
        else px(x, y, "#fff6b0");
      }
    }
    // 枠の金具
    for (const [x, y] of [[9, 9], [57, 9], [9, 54], [57, 54]]) {
      part(() => rect(x, y, 2, 2, "#ffd860"), "#6a3a08");
      px(x, y, "#fff6c0");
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
return sudoku_number_grid_16bit;
},
function(){
const electric_skewer_rotisserie_16bit = (() => {
  // 串がくるくる回る卓上自動焼き鳥機　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  const TAU = Math.PI * 2;

  const STEEL = ["#4a526c", "#737e9c", "#9ea9c4", "#c6d0e4", "#e8eef8", "#ffffff"];
  const MEAT = ["#5c2410", "#8c3a14", "#bc5a1c", "#e0862c", "#f8b650"];
  const art = (t) => {
    const ph = t / 48 * TAU;
    // 煙
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 6; i++) {
        const s = (i * 2 + t / 2 + k * 5) % 12;
        const x = 22 + k * 24 + Math.sin(s * 0.7 + ph + k * 2) * 2;
        const y = 14 - s;
        if (y >= 8 && s < 10) {
          const r = 0.8 + s * 0.1;
          part(() => ell(x, y, r, r, "#f2f0fa"), "#a8a0c0");
        }
      }
    }
    // 天蓋
    part(() => {
      ell(34, 16, 21, 7, tube(13, 55, STEEL));
      rect(13, 16, 43, 4, tube(13, 55, STEEL));
    });
    part(() => ell(34, 9, 5, 2.5, tube(29, 39, STEEL)));
    part(() => rect(32, 5, 5, 3, "#2c2838"));
    px(33, 5, "#6a6480");
    line(16, 19, 52, 19, "#4a526c");
    // 胴体と内部
    part(() => rect(13, 20, 43, 32, tube(13, 55, STEEL)));
    const glow = 0.5 + 0.5 * Math.sin(ph * 4);
    part(() => rect(17, 21, 35, 30, (x, y) => {
      const d = Math.hypot((x - 34) / 20, (y - 52) / 22);
      return pick(["#1c0a10", "#3a1014", "#66180e", "#a8300c", "#e8600c"], 1.05 - d + glow * 0.08, x, y, 1);
    }), "#2c2838");
    // 熱源
    for (let i = 0; i < 3; i++) {
      const y = 47 + i * 2 - 2;
      for (let x = 18; x <= 50; x++) {
        const hot = Math.sin(x * 0.8 + ph * 3 + i * 2);
        if (i === 1) px(x, y, hot > 0.3 ? "#fff2a0" : hot > -0.5 ? "#ffa820" : "#ff5a10");
      }
    }
    line(18, 48, 50, 48, "#e83808");
    // 串三本
    [23, 34, 45].forEach((cx, k) => {
      const rot = ph * 4 + k * 2.1;
      line(cx, 21, cx, 50, "#e8d2a0");
      line(cx + 1, 21, cx + 1, 50, "#a8844c");
      [24, 31, 38].forEach((y, i) => {
        const onion = i === 1;
        const hw = 4 + Math.round(Math.cos(rot * 1 + i * 1.6) * 0.8);
        const sway = Math.round(Math.sin(rot + i) * 0.8);
        const x0 = cx - hw + sway, x1 = cx + hw + sway;
        part(() => {
          const ramp = onion ? ["#5a7a28", "#8cb048", "#c4e078", "#eef6b4", "#fffde0"] : MEAT;
          rect(x0 + 1, y, x1 - x0 - 1, 6, tube(x0, x1, ramp));
          rect(x0, y + 1, x1 - x0 + 1, 4, tube(x0, x1, ramp));
          // 回転して流れる焼き目
          for (let m = 0; m < 3; m++) {
            const a = rot + m * TAU / 3 + i;
            if (Math.cos(a) <= 0.05) continue;
            const gx = Math.round(cx + sway + Math.sin(a) * (hw - 0.5));
            line(gx, y + 1, gx - 1, y + 4, onion ? "#8a6a20" : "#4a1a0c");
            if (Math.cos(a) > 0.7) px(gx + 1, y + 1, onion ? "#ffffff" : "#ffd890");
          }
        }, "#2a0e08");
      });
      // 回転する歯車の持ち手
      part(() => rect(cx - 3, 21, 7, 3, tube(cx - 3, cx + 3, STEEL)), "#2c2838");
      for (let m = 0; m < 3; m++) {
        const a = rot + m * TAU / 3;
        if (Math.cos(a) > 0) px(cx + Math.round(Math.sin(a) * 3), 22, "#2c2838");
      }
    });
    // ガラスの反射
    for (let y = 25; y < 44; y++) if (y % 6 !== 0) px(18 + ((44 - y) >> 3), y, "#c8a0b0");
    // 受け皿と台座
    part(() => {
      ell(34, 52, 23, 4, tube(11, 57, STEEL));
      rect(11, 52, 47, 9, tube(11, 57, ["#5c0c1c", "#8c1424", "#c4202c", "#ea4038", "#ff8068"]));
      rect(13, 61, 43, 1, "#5c0c1c");
    });
    arc(34, 52, 22, 3, 0.1, 3.04, "#ffffff");
    ell(34, 57, 4, 3, "#2c2838");
    ell(34, 57, 2, 1.5, "#e8eef8");
    line(34, 55, 35 + Math.round(Math.sin(ph)), 57, "#c4202c");
    rect(46, 56, 3, 2, t % 16 < 12 ? "#ffe458" : "#ff8a20");
    px(46, 56, W);
    rect(17, 56, 7, 1, "#5c0c1c"); rect(17, 58, 7, 1, "#5c0c1c");
    part(() => { rect(14, 62, 6, 1, "#3c3448"); rect(49, 62, 6, 1, "#3c3448"); });
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_skewer_rotisserie_16bit;
},
function(){
const paper_stump_blender_16bit = (() => {
  // 木炭をぼかす紙巻きの擦筆三本セット　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const TAU = Math.PI * 2;
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const PAPER = ["#8c8098", "#b4a8b8", "#d8ced4", "#f2ebe4", "#fffcf4"];
  const LEAD = ["#282434", "#3e3a4c", "#5a5668", "#7c7888", "#9e9aa8"];
  // 中心 (cx,cy) を通る斜めの擦筆。s は軸方向、v は幅方向
  function stump(cx, cy, half, wid) {
    const ax = 0.707, ay = -0.707;
    part(() => {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const dx = x - cx, dy = y - cy;
          const s = dx * ax + dy * ay, v = dx * -ay + dy * ax;
          const a = Math.abs(s);
          if (a > half) continue;
          const cone = half - 11;
          const w = a < cone ? wid : wid * (1 - (a - cone) / 12.2);
          if (Math.abs(v) > w + 0.2) continue;
          const n = v / (w + 0.2);
          const l = Math.max(0, Math.cos((n + 0.4) * 1.25));
          const dirty = a - (half - 8) + (hash(x, y) - 0.5) * 5;
          let col = pick(dirty > 0 ? LEAD : PAPER, l, x, y, 0.5);
          // 紙の巻き目
          const wrap = ((s * 0.9 + v * 1.5) % 13 + 13) % 13;
          if (wrap < 1.1 && dirty <= 0) col = pick(PAPER, l - 0.34, x, y);
          else if (wrap < 2.2 && dirty <= 0 && n < 0.3) col = "#fffef8";
          if (dirty <= 0 && dirty > -4 && bayer(x, y) < 0.3 + dirty * 0.05) col = "#a8a0ac";
          px(x, y, col);
        }
      }
    });
  }
  const art = (t) => {
    const ph = t / 48 * TAU;
    // ぼかし跡
    const grow = t < 30 ? t / 30 : 1;
    const fade = t < 36 ? 0 : (t - 36) / 12;
    const shade = (x0, y0, x1, y1, r, k) => {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const dx = x1 - x0, dy = y1 - y0;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, k);
          const d = Math.hypot(x - x0 - dx * s, y - y0 - dy * s) / r;
          if (d > 1) continue;
          const dens = (1 - d * d) * (1 - fade) * 1.15;
          if (bayer(x, y) < dens) px(x, y, d < 0.45 ? "#6c6880" : "#a29eb2");
        }
      }
    };
    if (t > 1) {
      shade(35, 57, 57, 52, 4.5, grow);
      shade(9, 41, 11, 27, 3.5, grow);
    }
    const b1 = Math.round(Math.sin(ph * 2) * 1.2);
    const b2 = Math.round(Math.sin(ph * 2 - 1.4) * 1.2);
    const b3 = Math.round(Math.sin(ph * 2 - 2.8) * 1.2);
    stump(25 + b1, 26 - b1, 24.5, 4.4);
    stump(35 + b2, 35 - b2, 27, 6);
    stump(45 + b3, 44 - b3, 22, 4);
    twinkle(t, 4, 53, 15, "#c8c0e0", K);
    twinkle(t, 27, 15, 55, "#c8c0e0", K);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return paper_stump_blender_16bit;
},
function(){
const gossip_telephone_bench_16bit = (() => {
  // 小机と椅子が一体化したレトロ電話台　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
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
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, m = 1 - s;
      out.push([m * m * a[0] + 2 * m * s * b[0] + s * s * c[0], m * m * a[1] + 2 * m * s * b[1] + s * s * c[1]]);
    }
    return out;
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const WOOD = ["#3c160e", "#66280f", "#8e3e16", "#b45a22", "#d67e34", "#f0a854"];
  const CUSH = ["#6c0c24", "#a4142c", "#d42c34", "#f25850", "#ff9484"];
  const BAKE = ["#0c0a14", "#1c1828", "#322c44", "#544c6c", "#9890b4"];
  function post(x, y, w, h) {
    part(() => rect(x, y, w, h, tube(x, x + w - 1, WOOD)), "#1e0a08");
  }
  const art = (t) => {
    const ph = t / 48 * TAU;
    // 奥の脚
    post(9, 46, 3, 13); post(54, 40, 3, 19);
    // 背もたれ
    post(6, 12, 4, 40);
    post(25, 16, 3, 30);
    part(() => {
      poly([[5, 14], [8, 10], [17, 8], [25, 10], [29, 15], [29, 19], [5, 19]], vgrad(8, 19, [WOOD[5], WOOD[4], WOOD[3], WOOD[2]]));
    }, "#1e0a08");
    arc(17, 17, 8, 5, 3.6, 5.8, WOOD[5]);
    ell(17, 13, 3, 2, WOOD[1]); px(17, 13, "#ffd070");
    for (const x of [12, 17, 22]) post(x - 1, 20, 3, 17);
    post(8, 27, 19, 3);
    // 座面クッション
    part(() => {
      ell(19, 40, 14, 4.5, ball(17, 38, 16, 8, CUSH));
      rect(6, 40, 27, 4, ball(17, 38, 16, 8, CUSH));
    });
    arc(19, 41, 13, 3, 0.2, 2.9, "#ffb0a0");
    for (const x of [13, 20, 27]) { px(x, 39, CUSH[0]); px(x + 1, 40, CUSH[3]); }
    part(() => rect(5, 45, 30, 4, vgrad(45, 49, [WOOD[4], WOOD[3], WOOD[1]])), "#1e0a08");
    post(5, 49, 4, 13); post(29, 49, 4, 13);
    post(8, 55, 22, 2);
    // 小机
    post(36, 37, 4, 25); post(58, 37, 4, 25);
    part(() => {
      poly([[33, 33], [61, 33], [62, 37], [31, 37]], vgrad(33, 37, [WOOD[5], WOOD[4], WOOD[4]]));
      rect(31, 38, 32, 3, WOOD[2]);
    }, "#1e0a08");
    line(32, 37, 61, 37, "#ffd078");
    part(() => rect(39, 41, 19, 6, WOOD[2]), "#1e0a08");
    rect(40, 42, 17, 4, WOOD[3]);
    ell(48.5, 44, 1.5, 1.5, "#ffd860"); px(48, 43, W);
    // 下の棚と電話帳
    part(() => rect(39, 55, 20, 3, vgrad(55, 58, [WOOD[4], WOOD[3], WOOD[1]])), "#1e0a08");
    part(() => { rect(41, 51, 14, 4, "#e8a81c"); rect(42, 49, 13, 2, "#2c7c84"); }, "#1e0a08");
    rect(42, 53, 13, 1, "#fff4d8"); rect(44, 50, 8, 1, "#70c4c0");
    // 黒電話
    const ring = t < 20;
    const j = ring ? [0, 1, 0, -1][t % 4] : 0;
    part(() => {
      poly([[41, 24], [55, 24], [59, 33], [37, 33]], (x, y) => pick(BAKE, 0.75 - (x - 37) / 40 - (y - 24) / 30, x, y, 0.6));
    }, "#05040a");
    line(42, 25, 53, 25, BAKE[4]);
    part(() => ell(48, 29, 5, 4, "#d8d8e8"), "#05040a");
    ell(48, 29, 2, 1.5, "#fff4d0");
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU;
      px(48 + Math.cos(a) * 3.6, 29 + Math.sin(a) * 3, "#2c2838");
    }
    part(() => { rect(42, 21, 3, 3, BAKE[2]); rect(52, 21, 3, 3, BAKE[2]); }, "#05040a");
    // 受話器
    part(() => {
      const y = 19 - (ring && t % 4 === 1 ? 1 : 0);
      path(bez([40 + j, y + 1], [48 + j, y - 7], [57 + j, y + 1], 20), BAKE[2], 4);
      ell(39 + j, y + 2 + j, 4, 3, ball(39, y, 5, 4, BAKE));
      ell(57 + j, y + 2 - j, 4, 3, ball(57, y, 5, 4, BAKE));
    }, "#05040a");
    path(bez([44 + j, 16], [48 + j, 13], [53 + j, 16], 10), BAKE[4]);
    // うねるコード
    for (let i = 0; i <= 20; i++) {
      const s = i / 20;
      const x = 57 + Math.sin(s * Math.PI) * 3.5 + Math.sin(i * 1.9 + ph * 2) * 1.1 - s * 2;
      px(x, 23 + s * 10, BAKE[1]); px(x, 24 + s * 10, BAKE[1]);
    }
    if (ring && t % 8 < 5) {
      part(() => {
        arc(48, 18, 17, 11, 3.55, 3.95, "#ffe458");
        arc(48, 18, 14, 12, 5.35, 5.85, "#ffe458");
        line(47, 6, 47, 8, "#ffe458"); line(39, 7, 41, 9, "#ffe458"); line(55, 7, 53, 9, "#ffe458");
      }, "#7a4a08");
    }
    twinkle(t, 30, 13, 41, "#ffc0b0", "#6c0c24");
    twinkle(t, 21, 45, 27, "#c8c0f0", "#05040a");
    twinkle(t, 40, 57, 34, "#ffd078", "#66280f");
    part(() => { px(17 + Math.round(Math.sin(ph) * 6), 12, "#ffe8a0"); }, null);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gossip_telephone_bench_16bit;
},
function(){
const slide_carousel_projector_16bit = (() => {
  // 円盤トレイが回るレトロなスライド映写機　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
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
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const CREAM = ["#8c6c58", "#b89878", "#dcc49c", "#f2e2bc", "#fff6da"];
  const DARK = ["#0e0c18", "#211e30", "#3a364e", "#5c5874", "#8c88a8"];
  const art = (t) => {
    // 16コマごとに1コマ分回る
    const k = t % 16;
    const step = Math.floor(t / 16) + (k < 5 ? k / 5 : 1);
    const off = step * TAU / 20;
    const changing = k < 5;
    // 光束
    if (!changing || k === 4) {
      for (let y = 26; y < 62; y++) {
        for (let x = 6; x < 17; x++) {
          const s = (16 - x) / 10;
          const half = 4 + s * 9;
          const d = Math.abs(y - 45) / half;
          if (d > 1) continue;
          const flow = ((x + t) % 8) < 2 ? 0.16 : 0;
          const dens = (1 - s * 0.55) * (1 - d * 0.55) + flow;
          if (bayer(x, y) < dens) px(x, y, d < 0.35 && s < 0.6 ? "#fffbe0" : d < 0.7 ? "#ffe978" : "#f4b838");
        }
      }
      for (let i = 0; i < 4; i++) {
        const x = 15 - ((t / 3 + i * 3) % 9), y = 45 + Math.sin(i * 2.4) * (16 - x) * 0.6;
        px(x, y, W);
      }
    }
    // 本体
    part(() => {
      poly([[22, 35], [28, 30], [61, 30], [57, 37]], vgrad(30, 37, [CREAM[4], CREAM[4], CREAM[3]]));
      poly([[57, 37], [61, 30], [61, 53], [57, 58]], vgrad(30, 58, [CREAM[2], CREAM[1], CREAM[0]]));
      rect(22, 36, 36, 23, (x, y) => pick(CREAM, 0.86 - (x - 22) / 100 - (y - 36) / 40, x, y, 0.8));
    }, "#3c2418");
    line(23, 36, 57, 36, "#fffcee");
    rect(22, 52, 36, 3, "#c4442c"); rect(22, 52, 36, 1, "#f07848");
    for (let i = 0; i < 5; i++) { rect(42 + i * 3, 40, 1, 9, "#7c5c48"); rect(43 + i * 3, 40, 1, 9, "#fff6da"); }
    part(() => ell(31, 46, 4, 4, ball(30, 45, 5, 5, DARK)), "#3c2418");
    line(31, 46, 31 + Math.round(Math.cos(off) * 3), 46 + Math.round(Math.sin(off) * 3), "#e8e4f4");
    rect(37, 41, 2, 2, "#e8402c"); rect(37, 46, 2, 2, t % 12 < 8 ? "#5cf07c" : "#28904c");
    part(() => { rect(25, 59, 6, 3, DARK[2]); rect(49, 59, 6, 3, DARK[2]); });
    // レンズ
    part(() => rect(18, 40, 8, 11, (x, y) => pick(DARK, 1 - Math.abs(y - 42) / 9, x, y, 0.5)), "#05040a");
    part(() => ell(17, 45, 3, 7, (x, y) => pick(DARK, 0.9 - (y - 38) / 20, x, y, 0.5)), "#05040a");
    ell(16, 45, 1.6, 5, changing && k < 4 ? "#3c6c9c" : "#fff4b0");
    px(16, 41, W); px(16, 42, W);
    line(21, 40, 21, 50, "#8c88a8");
    // 円盤トレイ
    const cx = 41, cy = 24;
    part(() => {
      ell(cx, cy + 6, 19, 8, DARK[1]);
      rect(cx - 19, cy, 39, 7, tube(cx - 19, cx + 19, DARK));
    }, "#05040a");
    part(() => ell(cx, cy, 19, 8, (x, y) => pick(DARK, 0.75 - (x - 24) / 80 - (y - 16) / 40, x, y, 0.6)), "#05040a");
    arc(cx, cy, 19, 8, 3.3, 4.9, DARK[4]);
    const slides = [];
    for (let i = 0; i < 20; i++) slides.push(i / 20 * TAU + off);
    slides.sort((a, b) => Math.sin(a) - Math.sin(b));
    const COLORS = ["#ff6a5a", "#5cc8ff", "#ffd850", "#7ce484", "#d88cf0"];
    slides.forEach((a) => {
      const x = Math.round(cx + Math.cos(a) * 15), y = Math.round(cy + Math.sin(a) * 6);
      const idx = Math.round((((a - off) % TAU) + TAU) % TAU / TAU * 20) % 20;
      line(x, y - 2, x, y, "#f4f0e8");
      px(x, y - 3, COLORS[idx % 5]); px(x + 1, y - 3, COLORS[idx % 5]); px(x + 1, y - 2, "#a8a0b0");
    });
    part(() => {
      rect(cx - 7, cy - 4, 15, 4, tube(cx - 7, cx + 7, CREAM));
      ell(cx, cy, 7, 2.5, CREAM[1]);
      ell(cx, cy - 4, 7, 2.5, CREAM[3]);
    }, "#05040a");
    ell(cx, cy - 4, 2.5, 1, "#c4442c");
    px(cx + Math.round(Math.cos(off) * 5), cy - 4 + Math.round(Math.sin(off) * 1.8), "#3c2418");
    if (k === 5 || k === 6) {
      part(() => { line(61, 17, 63, 15, "#ffe458"); line(62, 23, 63, 23, "#ffe458"); }, "#7a4a08");
    }
    twinkle(t, 7, 10, 45, "#ffe458", "#a86c10");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return slide_carousel_projector_16bit;
},
function(){
const wheatstone_bridge_lab_16bit = (() => {
  // 菱形回路で抵抗を測るブリッジ実験板　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const BOARD = ["#5c2c14", "#8a4a20", "#b06c30", "#d29048", "#eab468", "#fad490"];
  const BRASS = ["#7a4c08", "#b47c10", "#e8ac20", "#ffd850", "#fff4a8"];
  const art = (t) => {
    const ph = t / 48 * TAU;
    part(() => {
      rect(5, 56, 58, 6, vgrad(56, 62, [BOARD[2], BOARD[1], BOARD[0]]));
    }, "#2a1008");
    part(() => {
      rect(5, 6, 58, 50, (x, y) => {
        const g = Math.sin(y * 1.1 + Math.sin(x * 0.17 + y * 0.05) * 3);
        return pick(BOARD, 0.72 - (x + y) / 400 + (g > 0.7 ? -0.18 : 0), x, y, 0.5);
      });
    }, "#2a1008");
    line(6, 7, 61, 7, BOARD[5]); line(6, 8, 6, 54, BOARD[5]);
    for (const [x, y] of [[8, 9], [59, 9], [8, 52], [59, 52]]) { rect(x, y, 2, 2, "#8c88a0"); px(x, y, W); }
    const T = [34, 11], L = [11, 31], R = [57, 31], B = [34, 51];
    const edges = [[T, L, 0], [T, R, 1], [L, B, 2], [R, B, 3]];
    // 銅線
    for (const [a, b] of edges) {
      line(a[0], a[1] + 1, b[0], b[1] + 1, "#6c2c10", 2);
      line(a[0], a[1], b[0], b[1], "#f09448");
    }
    line(11, 32, 58, 32, "#3c2050", 2);
    line(11, 31, 57, 31, "#c86cd0");
    line(35, 7, 35, 11, "#c4202c", 2); line(35, 52, 35, 55, "#2450b0", 2);
    // 色帯抵抗
    const bands = [["#c4202c", "#8c4414", "#f8c820"], ["#2450c0", "#2c9c44", "#f8c820"], ["#f07818", "#f4f0e8", "#8c34a0"], ["#8c4414", "#14101c", "#c4202c"]];
    for (const [a, b, i] of edges) {
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
      part(() => {
        for (let y = Math.floor(my - 10); y <= my + 10; y++) {
          for (let x = Math.floor(mx - 10); x <= mx + 10; x++) {
            const s = (x - mx) * ux + (y - my) * uy, v = (y - my) * ux - (x - mx) * uy;
            const a2 = Math.abs(s);
            const w = a2 > 5 ? 4 : 3;
            if (a2 > 8 || Math.abs(v) > w) continue;
            let col = pick(["#8c6438", "#bc9058", "#e4bc80", "#fce0ac"], 0.75 - v / 8 * (ux > 0 ? 1 : -1), x, y);
            const band = s > -4.6 && s < -2.6 ? 0 : s > -1.2 && s < 0.8 ? 1 : s > 2.4 && s < 4.4 ? 2 : -1;
            if (band >= 0) col = bands[i][band];
            px(x, y, col);
          }
        }
      }, "#2a1008");
    }
    // 端子
    for (const [x, y] of [T, L, R, B]) {
      part(() => ell(x, y, 3.5, 3.5, ball(x, y, 4, 4, BRASS)), "#2a1008");
      ell(x, y, 1.2, 1.2, BRASS[1]); px(x - 2, y - 2, W);
    }
    // 検流計
    part(() => ell(34, 31, 11.5, 11.5, ball(31, 28, 15, 15, BRASS)), "#2a1008");
    part(() => ell(34, 31, 9, 9, "#fdf8e8"), "#5c3408");
    arc(34, 31, 8, 8, 0.2, 1.8, "#d8ccb0", 2);
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI / 2 + i * 0.32;
      line(34 + Math.cos(a) * 7, 32 + Math.sin(a) * 7, 34 + Math.cos(a) * (i % 3 ? 8 : 6), 32 + Math.sin(a) * (i % 3 ? 8 : 6), i === 0 ? "#c4202c" : "#3c3448");
    }
    // 針は揺れてから中央で静止
    const settle = t < 24 ? Math.sin(t * 0.9) * 0.7 * Math.pow(1 - t / 24, 1.6) : 0;
    const a = -Math.PI / 2 + settle;
    line(34, 34, 34 + Math.cos(a) * 9, 34 + Math.sin(a) * 9, "#d4141c");
    rect(33, 34, 3, 2, "#2c2838"); px(33, 34, "#8c88a8");
    rect(32, 37, 5, 1, "#8c7c5c");
    px(28, 25, W); px(29, 24, W); px(30, 23, W); px(27, 26, W);
    // 電流の粒は左右対称に流れる
    for (let i = 0; i < 3; i++) {
      const s = ((t / 24 + i / 3) % 1) * 2;
      for (const side of [L, R]) {
        const a2 = s < 1 ? T : side, b2 = s < 1 ? side : B, f = s % 1;
        const x = Math.round(a2[0] + (b2[0] - a2[0]) * f), y = Math.round(a2[1] + (b2[1] - a2[1]) * f);
        part(() => { rect(x - 1, y - 1, 3, 3, "#ffd020"); px(x, y - 2, "#ffd020"); px(x, y + 2, "#ffd020"); }, "#8c4a00");
        px(x, y, W); px(x - 1, y, "#fff6a0"); px(x, y - 1, "#fff6a0");
      }
    }
    if (t >= 24 && t < 34) twinkle(t, 24, 34, 22, "#8cf0a0", "#1c6c3c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wheatstone_bridge_lab_16bit;
},
function(){
const ski_rack_wooden_slats_16bit = (() => {
  // ゲレンデ前に並ぶ木製のスキー板立て柵　12fps・48コマ
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const LOG = ["#3c1c0c", "#623014", "#8c4a1e", "#b46c30", "#d8964c"];
  const SNOW = ["#8ca4cc", "#b4c8e8", "#d8e6fa", "#f2f8ff", "#ffffff"];
  const RED = ["#7c0c24", "#b41830", "#e83440", "#ff7068", "#ffc0b0"];
  const BLUE = ["#102468", "#1c409c", "#2c6cd8", "#58a4ff", "#c0e4ff"];
  function logH(y) {
    part(() => {
      rect(6, y, 56, 5, vgrad(y, y + 5, [LOG[4], LOG[3], LOG[2], LOG[1]]));
    }, "#1e0c06");
    for (let x = 8; x < 60; x += 9) line(x, y + 2, x + 3, y + 2, LOG[1]);
    for (const x of [6, 61]) { ell(x, y + 2, 1, 2, "#e8b870"); px(x, y + 2, LOG[2]); }
  }
  function ski(x, top, lean, c, shine) {
    const bot = 57;
    part(() => {
      for (let y = top; y <= bot; y++) {
        const s = (y - top) / (bot - top);
        let cx = x + lean * (1 - s);
        const tip = y - top;
        if (tip < 6) cx += (6 - tip) * (6 - tip) * 0.07;
        const w = tip === 0 ? 1 : tip < 3 ? 3 : 5;
        const x0 = Math.round(cx - w / 2);
        for (let i = 0; i < w; i++) {
          let col = i === 0 ? c[3] : i >= w - 1 ? c[1] : c[2];
          if (w < 3) col = c[3];
          if (i === 2 && tip > 8 && y < 48) col = W;
          if ((y === top + 14 || y === top + 16) && i > 0) col = "#ffe048";
          const d = y - shine + i;
          if (d === 0 || d === 1) col = c[4];
          px(x0 + i, y, col);
        }
      }
    }, "#14102c");
    // 金具
    const by = 37, bx = Math.round(x + lean * (1 - (by - top) / (bot - top)));
    part(() => rect(bx - 2, by, 5, 4, "#3c3850"), "#14102c");
    rect(bx - 1, by + 1, 3, 1, "#c8c8dc"); px(bx, by + 3, "#8c88a8");
  }
  const art = (t) => {
    // 雪の地面
    part(() => {
      ell(34, 57.5, 28, 4.5, vgrad(53, 62, [SNOW[4], SNOW[3], SNOW[2], SNOW[1]]));
    }, "#3c4c7c");
    // 支柱
    for (const x of [7, 56]) {
      part(() => rect(x, 13, 6, 46, tube(x, x + 5, LOG)), "#1e0c06");
      for (let y = 17; y < 56; y += 8) line(x + 2, y, x + 2, y + 3, LOG[1]);
    }
    logH(22); logH(45);
    const sh = (k) => ((t * 2 + k) % 96) - 6 + 8;
    ski(17, 7, 1, RED, sh(0));
    ski(23, 8, 1, RED, sh(3));
    ski(31, 5, 0, BLUE, sh(-18));
    ski(37, 6, 0, BLUE, sh(-21));
    ski(45, 9, -1, RED, sh(-38));
    ski(51, 10, -1, RED, sh(-41));
    // 手前の横木
    part(() => rect(11, 49, 46, 3, vgrad(49, 52, [LOG[4], LOG[3], LOG[1]])), "#1e0c06");
    // 支柱の雪帽子
    for (const x of [11, 57]) {
      part(() => {
        ell(x, 12, 5, 3, ball(x - 1, 11, 6, 5, SNOW));
        rect(x - 4, 12, 9, 2, SNOW[2]); px(x - 3, 14, SNOW[2]); px(x + 2, 14, SNOW[2]); px(x + 2, 15, SNOW[2]);
      }, "#3c4c7c");
    }
    part(() => { ell(14, 57, 8, 3, ball(11, 55, 10, 6, SNOW)); ell(53, 57, 9, 3, ball(52, 56, 11, 6, SNOW)); ell(33, 59, 12, 2.5, SNOW[3]); }, "#5c74a8");
    for (let x = 9; x < 60; x += 7) px(x, 58 + (x % 3), SNOW[0]);
    // 舞う雪
    for (let i = 0; i < 9; i++) {
      const s = (t + i * 17) % 48;
      const x = Math.round(10 + (i * 23) % 49 + Math.sin(s / 48 * TAU * 2 + i) * 3);
      const y = 7 + s * 1.08;
      part(() => {
        px(x, y, W);
        if (i % 2 === 0) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
      }, "#5c74a8");
    }
    twinkle(t, 5, 31, 26, "#c0e4ff", "#14102c");
    twinkle(t, 21, 19, 31, "#ffe0d0", "#14102c");
    twinkle(t, 36, 47, 18, "#ffe0d0", "#14102c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ski_rack_wooden_slats_16bit;
}
]);
