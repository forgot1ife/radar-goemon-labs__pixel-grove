window.pixelBatch("9711-16bit",[
function(){
const food_melonpan_crispy_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // クッキーメロンパン　12fps・48コマ
  const COOKIE = ["#94500a", "#b86e12", "#da961e", "#f2bc36", "#ffd862", "#ffee9c"];

  function scene(f) {
    const s = [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][f % 24];
    const rx = 28 + s, ry = 24 - s, cy = 39 + s;
    part(() => {
      ell(36, 52, 26 + s, 10, ["#a4601a", "#cc8e32", "#e6b052", "#f6d07e", "#fce8ae"], 1);
      speckle(0.06, "#c4822a", 2);
    }, "#4a2404");
    part(() => {
      for (let y = Math.floor(cy - ry); y <= 56; y++) {
        for (let x = Math.floor(36 - rx); x <= 36 + rx; x++) {
          const u = (x - 36) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
          if (u * u + v * v > 1 || y > 54 - Math.round(u * u * 4)) continue;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          let t = (-0.45 * u - 0.55 * v + 0.7 * z + 0.45) / 1.45;
          const U = Math.atan2(u, z + 0.25), V = Math.atan2(v, z + 0.25);
          const p = ((U + V * 1.15) * 2.6 + 100.5) % 1, q = ((U - V * 1.15) * 2.6 + 100.5) % 1;
          if (p < 0.13 || q < 0.13) t -= 0.32;
          else if (p < 0.28 || q < 0.28) t += 0.15;
          px(x, y, tone(COOKIE, t, x, y, 0.8));
        }
      }
      for (let i = 0; i < 40; i++) {
        const x = 36 + Math.round((hash(i, 41) - 0.5) * rx * 1.7), y = cy - ry + 3 + Math.round(hash(i, 42) * ry * 1.35);
        if (has(x, y)) {
          px(x, y, i % 3 ? "#fff6d0" : "#ffffff");
          if (i % 7 === 0 && has(x + 1, y)) px(x + 1, y, "#fff6d0");
        }
      }
    }, "#4a2404");
    arc(36, cy, rx - 4, ry - 4, 3.6, 4.3, "#fff6c0");
    shine((f * 3) % 96 + 10, 18, 54, COOKIE);
    twinkle(f, 2, 22, 29 + s);
    twinkle(f, 12, 45, 22 + s);
    twinkle(f, 24, 53, 39 + s);
    twinkle(f, 34, 30, 43 + s);
    twinkle(f, 40, 11, 17);
    twinkle(f, 18, 61, 19);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_melonpan_crispy_16bit;
},
function(){
const food_cream_puff_big_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // カスタードシュー　12fps・48コマ
  const CHOUX = ["#843a08", "#ac5810", "#ce7e1c", "#e8a432", "#f8c658", "#ffe28e"];
  const CUST = ["#d89c2c", "#f0bc44", "#ffd964", "#ffea98", "#fff8d0"];

  function scene(f) {
    part(() => {
      flat(36, 61, 29, 7, PLATE.slice(1));
      for (let i = 0; i < 20; i++) {
        const a = i * Math.PI / 10;
        ell(36 + Math.cos(a) * 28, 61 + Math.sin(a) * 6.3, 2, 1.6, PLATE[3]);
      }
    });
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + 0.2;
      px(36 + Math.cos(a) * 26, 61 + Math.sin(a) * 5.4, PLATE[0]);
    }
    part(() => {
      for (let y = 44; y <= 63; y++) {
        const hw = 25 * Math.sqrt(1 - Math.pow((y - 46) / 18.5, 2));
        for (let x = Math.ceil(36 - hw); x <= 36 + hw; x++) {
          const u = (x - 36) / 26;
          px(x, y, tone(CHOUX, 0.86 - Math.abs(u + 0.35) * 0.6 - (y - 46) / 38, x, y, 1.2));
        }
      }
      ell(17, 50, 8, 6, CHOUX); ell(55, 50, 8, 6, CHOUX);
      speckle(0.07, CHOUX[2], 7); speckle(0.05, CHOUX[4], 2);
      path([[22, 55], [27, 57], [31, 55]], CHOUX[1]); path([[42, 57], [47, 54], [52, 55]], CHOUX[1]);
    }, "#4a1c02");
    const w = (i) => Math.round(Math.sin(f * Math.PI / 12 + i * 1.6) * 0.8);
    part(() => {
      ell(36, 42, 24, 6, CUST);
      const blobs = [[16, 44, 6.5, 5], [25, 46, 7.5, 6], [36, 47, 9, 6.5], [48, 46, 7.5, 6], [57, 43, 6, 5]];
      blobs.forEach(([x, y, a, c], i) => ell(x, y + w(i), a, c, CUST));
      blobs.forEach(([x, y, a, c], i) => {
        arc(x + 1, y - 5 + w(i), a - 1, c + 2, 0.7, 2.3, CUST[1]);
        arc(x, y - 6 + w(i), a - 1, c + 2, 1.0, 2.0, CUST[4]);
      });
      for (let i = 0; i < 16; i++) {
        const x = 13 + Math.floor(hash(i, 51) * 46), y = 42 + Math.floor(hash(i, 52) * 10);
        if (has(x, y)) px(x, y, "#94601c");
      }
    }, "#9a5a04");
    const b = f % 24 < 4 ? 1 : 0;
    part(() => {
      for (const [x, y, a, c] of [[36, 27, 22, 13], [19, 30, 11, 9], [53, 30, 11, 9], [26, 22, 11, 9], [46, 22, 11, 9], [36, 19, 11, 8]]) {
        ell(x, y - b, a, c, CHOUX, 1.2);
      }
      for (const p of [[[19, 29], [24, 25], [27, 28], [32, 23]], [[38, 18], [42, 22], [47, 20], [50, 24]], [[40, 31], [45, 28], [48, 32], [54, 29]], [[26, 35], [31, 32], [36, 35]]]) {
        path(p.map(([x, y]) => [x, y + 1 - b]), CHOUX[1]);
        path(p.map(([x, y]) => [x, y - b]), "#ffeaa8");
      }
      for (let i = 0; i < 46; i++) {
        const x = 20 + Math.floor(hash(i, 71) * 30), y = 12 + Math.floor(hash(i, 72) * 12) - b;
        if (has(x, y)) px(x, y, i % 3 ? "#fff6e0" : "#ffffff");
      }
    }, "#4a1c02");
    shine((f * 3) % 96 + 10, 38, 53, CUST);
    twinkle(f, 6, 24, 44);
    twinkle(f, 18, 41, 14);
    twinkle(f, 28, 50, 43);
    twinkle(f, 40, 17, 22);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_cream_puff_big_16bit;
},
function(){
const food_strawberry_short_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // 苺のホールケーキ　12fps・48コマ
  const CREAM = ["#aca4ca", "#d0cce4", "#ebe8f6", "#fbfaff", "#ffffff"];
  const BERRY = ["#740614", "#a80c1c", "#da1c26", "#f4423a", "#ff8468"];

  function berry(x, y) {
    part(() => {
      poly([[x - 4, y - 4], [x - 1, y - 10], [x + 1, y - 10], [x + 4, y - 4]], BERRY);
      ell(x, y - 3, 4.4, 3.8, BERRY);
      for (const [dx, dy] of [[-2, -2], [1, -5], [2, -1], [-1, -7], [3, -4], [0, -1]]) px(x + dx, y + dy, "#ffd860");
      px(x - 2, y - 5, W); px(x - 2, y - 4, W); px(x - 1, y - 8, "#ffc4bc");
    }, "#4a0410");
  }
  function scene(f) {
    dish(36, 53, 30, 12, 2, PLATE.slice(1), ["#b2afce", PLATE[2], PLATE[3], PLATE[4]], [PLATE[0], PLATE[1]]);
    part(() => {
      for (let x = 11; x <= 61; x++) {
        const u = (x - 36) / 25.35;
        if (u * u > 1) continue;
        const e = Math.round(Math.sqrt(1 - u * u) * 9);
        for (let y = 36; y <= 50 + e; y++) px(x, y, tone(CREAM, 0.98 - Math.abs(u + 0.35) * 0.7, x, y, 0.8));
        px(x, 44 + e, "#ffb4cc"); px(x, 45 + e, "#f27aa0"); px(x, 46 + e, "#ffb4cc");
      }
    }, "#4a3a60");
    for (let i = 0; i < 9; i++) {
      const a = 0.2 + i * (Math.PI - 0.4) / 8;
      part(() => ell(36 + Math.cos(a) * 24, 37 + Math.sin(a) * 9, 2.8, 2.8, CREAM), "#8a80ac");
    }
    for (let i = 0; i < 11; i++) {
      const a = 0.12 + i * (Math.PI - 0.24) / 10;
      part(() => ell(36 + Math.cos(a) * 24, 50 + Math.sin(a) * 9, 2.6, 2.2, CREAM), "#8a80ac");
    }
    part(() => flat(36, 36, 25, 9.5, ["#d0cce4", "#ebe8f6", "#fbfaff", "#ffffff"], 0.6), "#6a5e8a");
    arc(36, 36, 21, 7.5, 0, 6.29, "#d0cce4");
    const list = [];
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI * 2 / 7 - Math.PI / 2;
      list.push([Math.round(36 + Math.cos(a) * 18), Math.round(36.5 + Math.sin(a) * 6.5)]);
    }
    list.sort((a, b) => a[1] - b[1]);
    list.forEach(([x, y], i) => {
      part(() => { ell(x, y, 5, 2.6, CREAM); px(x - 2, y + 1, CREAM[1]); px(x + 2, y + 1, CREAM[1]); }, "#8a80ac");
      berry(x, y);
      if (i === 2) {
        part(() => { ell(36, 36, 5, 3, CREAM); ell(36, 33, 3, 2.5, CREAM); px(36, 30, W); px(36, 31, CREAM[3]); }, "#8a80ac");
        part(() => {
          poly([[37, 34], [41, 30], [45, 31], [42, 35]], ["#1c6a24", "#34982c", "#66c440"]);
          poly([[35, 34], [31, 31], [28, 32], [31, 36]], ["#1c6a24", "#34982c", "#66c440"]);
          line(38, 34, 43, 31, "#a4e470"); line(34, 34, 30, 33, "#a4e470");
        }, "#0c3a14");
      }
    });
    shine((f * 3) % 96 + 10, 20, 44, BERRY);
    twinkle(f, 0, 11, 24, "#ff7aac");
    twinkle(f, 8, 60, 19);
    twinkle(f, 16, 36, 11);
    twinkle(f, 24, 8, 41);
    twinkle(f, 32, 62, 38, "#ff7aac");
    twinkle(f, 40, 21, 13);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_strawberry_short_16bit;
},
function(){
const food_pancake_butter_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // 二段バターパンケーキ　12fps・48コマ
  const BROWN = ["#8e3c08", "#b0560e", "#d07418", "#e8922a", "#f8b046"];
  const SIDE = ["#c8842e", "#e4aa4c", "#f8ce76", "#ffe6a4"];
  const SYR = ["#702600", "#9e4000", "#c86204", "#ec8a10", "#ffb834", "#ffe08a"];

  function cake(cy, rx) {
    part(() => {
      for (let x = 36 - rx; x <= 36 + rx; x++) {
        const u = (x - 36) / (rx + 0.35);
        const e = Math.round(Math.sqrt(1 - u * u) * 8);
        for (let y = cy; y <= cy + 7 + e; y++) {
          px(x, y, tone(SIDE, 0.92 - Math.abs(u + 0.35) * 0.65 - (y > cy + 5 + e ? 0.35 : 0), x, y, 1));
        }
      }
      speckle(0.07, SIDE[0], cy);
    }, "#5a2404");
    part(() => {
      flat(36, cy, rx, 8, SIDE.slice(1));
      flat(36, cy, rx - 2, 6.6, BROWN, 1.2);
      speckle(0.05, BROWN[1], cy + 3);
    }, "#7a3406");
  }
  function scene(f) {
    dish(36, 54, 30, 11, 2, PLATE.slice(1), ["#b2afce", PLATE[2], PLATE[3], PLATE[4]], [PLATE[0], PLATE[1]]);
    part(() => { ell(46, 59, 13, 3.6, SYR.slice(2, 5)); ell(23, 60, 8, 2.6, SYR.slice(2, 5)); }, SYR[1]);
    cake(45, 23);
    part(() => {
      ell(17, 47, 4, 2.5, SYR.slice(1, 5)); cap(16, 48, 16, 55, 2, 1.8, SYR.slice(1, 5));
      ell(54, 48, 4, 2.5, SYR.slice(1, 5)); cap(54, 49, 54, 56, 2.2, 1.8, SYR.slice(1, 5));
    }, SYR[0]);
    cake(34, 22);
    part(() => {
      flat(35, 34, 16, 5.5, SYR.slice(1, 5), 1);
      cap(21, 35, 20, 44, 2.6, 1.8, SYR.slice(1, 5));
      cap(29, 38, 29, 46, 2.6, 2, SYR.slice(1, 5));
      cap(49, 35, 51, 43, 3, 2.2, SYR.slice(1, 5));
      ell(43, 38, 6, 3, SYR.slice(1, 5));
    }, SYR[0]);
    for (const [x, y] of [[20, 40], [28, 42], [50, 39], [16, 50], [54, 51]]) line(x, y, x, y + 2, SYR[5]);
    part(() => ell(37, 33, 11, 3.6, ["#ffd43c", "#ffe978", "#fff4b0"]), "#c87a00");
    part(() => {
      poly([[29, 27], [39, 24], [47, 28], [37, 31]], ["#ffe668", "#fff292", "#fffbc8"]);
      poly([[29, 27], [37, 31], [37, 36], [29, 32]], ["#f4bc22", "#ffd63e", "#ffe460"]);
      poly([[38, 31], [47, 28], [47, 33], [38, 36]], ["#da9612", "#f0b21e"]);
      line(31, 27, 39, 25, W); line(29, 27, 37, 31, "#fff8a8"); line(37, 31, 47, 28, "#fff8a8"); line(37, 32, 37, 35, "#fff8a8");
    }, "#8a4a00");
    const t = f % 24;
    if (t < 12) {
      const y = 46 + Math.floor(t * t / 11);
      part(() => { cap(29, y, 29, y + 1, 1.3, 1.6, SYR.slice(2, 5)); px(29, y, SYR[5]); }, SYR[0]);
    }
    shine((f * 3) % 96 + 12, 28, 60, SYR);
    steam(20, 26, 19, f, 0);
    steam(37, 21, 14, f, 1);
    steam(53, 27, 19, f, 2);
    twinkle(f, 6, 27, 34);
    twinkle(f, 22, 46, 29);
    twinkle(f, 38, 47, 60);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_pancake_butter_16bit;
},
function(){
const food_dango_sanshoku_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // 三色花見だんご　12fps・48コマ
  const PINK = ["#bc3c70", "#e26492", "#f88eb0", "#ffb4cc", "#ffdae8"];
  const WHITE = ["#aaa4c6", "#cec9e2", "#e9e6f5", "#fbfaff", "#ffffff"];
  const GRN = ["#3a6820", "#588e2e", "#7ab242", "#a0d060", "#caea8e"];

  function ball(x, y, ramp, fleck) {
    part(() => {
      ell(x, y, 11, 10.5, ramp, 0.8);
      if (fleck) { speckle(0.09, "#3a6820", 3); speckle(0.04, "#caea8e", 8); }
      arc(x, y, 8.5, 8, 0.35, 1.35, ramp[3]);
      rect(x - 5, y - 7, 3, 2, W); rect(x - 6, y - 5, 2, 2, W); px(x - 1, y - 7, ramp[4]);
    });
  }
  function petal(x, y, t, spin) {
    part(() => {
      if (t < 3 || t > 44) { rect(x - 1, y - 1, 2, 2, "#ffa8c8"); return; }
      for (let i = 0; i < 5; i++) {
        const a = spin + i * Math.PI * 2 / 5;
        ell(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4, 1.4, 1.4, ["#ff94ba", "#ffb4d0", "#ffd6e6"]);
      }
      rect(x - 1, y, 2, 1, "#e8507e"); px(x, y - 1, "#ffe66d");
    }, "#b04a78");
  }
  function scene(f) {
    part(() => {
      cap(8, 64, 60, 12, 1.5, 1.2, ["#8a5a1c", "#b8862e", "#e0b456", "#ffe4a0"]);
    }, "#4a2a08");
    px(10, 61, "#ffe4a0"); px(11, 60, "#ffe4a0");
    const wob = (i) => Math.round(Math.sin(f * Math.PI / 12 - i * 1.5));
    ball(22 + wob(0), 50 + wob(0), GRN, true);
    ball(35 + wob(1), 37 + wob(1), WHITE);
    ball(48 + wob(2), 24 + wob(2), PINK);
    const s = (p) => Math.round(Math.sin(f * Math.PI / 12 + p) * 2);
    const spin = f * Math.PI / 60;
    petal(55 + s(0), 40 + (f >> 1), f, spin);
    const t = (f + 24) % 48;
    petal(13 + s(2), 13 + (t >> 1), t, -spin);
    const u = (f + 12) % 48;
    petal(42 + s(4), 55 + (u >> 3), u, spin + 0.6);
    shine((f * 3) % 96 + 8, 14, 60, ["#bc3c70", "#e26492", "#f88eb0", "#ffb4cc", "#ffdae8", "#ffffff"]);
    twinkle(f, 4, 53, 18);
    twinkle(f, 20, 40, 31);
    twinkle(f, 36, 27, 44);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_dango_sanshoku_16bit;
},
function(){
const drink_hot_coffee_cup_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // ホットコーヒー　12fps・48コマ
  const MUG = ["#8e88b0", "#b6b2d0", "#dad8ea", "#f2f1fa", "#ffffff"];
  const COF = ["#1a0a04", "#301408", "#4c2210", "#70381a", "#a45e2e"];
  const TERRA = ["#8a2e1c", "#b44626", "#d66434", "#f08850"];

  function bean(x, y) {
    part(() => {
      ell(x, y, 4, 2.8, ["#341406", "#562610", "#7e401c", "#b06834"]);
      path([[x - 3, y + 1], [x - 1, y], [x + 1, y], [x + 3, y - 1]], "#200a04");
    });
  }
  function scene(f) {
    part(() => { ell(33, 61, 27, 6, "#5a2e18"); flat(33, 59, 27, 6, ["#8a4a24", "#aa6430", "#c88042", "#e09c58"], 0.8); });
    arc(33, 59, 23, 4.6, 0, 6.29, "#8a4a24");
    part(() => {
      const p = [[49, 34], [56, 33], [61, 37], [62, 43], [59, 48], [54, 52], [48, 53]];
      for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 2.6, 2.6, MUG.slice(0, 4));
      path([[50, 32], [56, 31], [60, 34]], W);
    });
    part(() => {
      for (let x = 13; x <= 51; x++) {
        const u = (x - 32) / 19.35;
        if (u * u > 1) continue;
        const e = Math.sqrt(1 - u * u) * 5;
        for (let y = 28; y <= 55 + e; y++) {
          const t = 0.99 - Math.abs(u + 0.4) * 0.72 - (y > 53 + e ? 0.2 : 0);
          const band = y >= 40 + e && y < 50 + e;
          px(x, y, tone(band ? TERRA : MUG, t, x, y, 0.8));
          if (y === Math.round(38 + e) || y === Math.round(51 + e)) px(x, y, tone(TERRA, t, x, y, 0));
        }
      }
    });
    [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."].forEach((row, j) => {
      for (let i = 0; i < 7; i++) if (row[i] === "#") px(29 + i, 47 + j, "#fff2dc");
    });
    px(30, 48, W); line(18, 32, 18, 39, W); line(19, 33, 19, 37, W);
    part(() => flat(32, 28, 19, 6.5, ["#b6b2d0", "#dad8ea", "#f2f1fa", "#ffffff"]));
    ell(32, 28.5, 16.5, 4.8, "#8e88b0");
    part(() => flat(32, 29.5, 15, 3.8, COF.slice(0, 4), 1), COF[0]);
    arc(32, 29.5, 11, 2.5, 3.4, 4.6, COF[4]);
    for (const [x, y] of [[21, 30], [23, 31], [43, 29], [41, 31]]) px(x, y, "#c89058");
    const s = 32 + Math.round(6 * Math.sin(f * Math.PI / 24));
    line(s - 3, 31, s + 2, 31, COF[4]); px(s + 4, 30, "#e4b880");
    bean(55, 62);
    bean(62, 56);
    steam(23, 27, 19, f, 0);
    steam(32, 26, 20, f, 1);
    steam(42, 27, 18, f, 2);
    twinkle(f, 10, 19, 34);
    twinkle(f, 34, 45, 27);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_hot_coffee_cup_16bit;
},
function(){
const drink_cafe_au_lait_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // カフェオレボウル　12fps・48コマ
  const CERA = ["#a27e5c", "#caa67e", "#e8cea4", "#f8e8c6", "#fff8e6"];
  const LAIT = ["#7a421e", "#9c5c30", "#ba7a46", "#d49a62", "#eaba82"];
  const FOAM = ["#dabc94", "#eedab4", "#fcf0d8", "#ffffff"];

  function scene(f) {
    part(() => poly([[24, 56], [48, 56], [46, 63], [26, 63]], CERA.slice(0, 3)));
    part(() => {
      for (let y = 34; y <= 58; y++) {
        const hw = 29 * Math.sqrt(1 - Math.pow((y - 34) / 28, 2));
        for (let x = Math.ceil(36 - hw); x <= 36 + hw; x++) {
          const u = (x - 36) / 30;
          px(x, y, tone(CERA, 0.97 - Math.abs(u + 0.4) * 0.7 - (y - 34) / 90, x, y, 1));
        }
      }
      for (let x = 8; x <= 64; x++) {
        const y = 42 + Math.round(6 * (1 - Math.pow((x - 36) / 29, 2)));
        if (has(x, y)) px(x, y, "#a8502a");
        if (has(x, y + 1)) px(x, y + 1, "#cc7444");
        if (has(x, y + 3)) px(x, y + 3, "#5a78b4");
      }
      for (let i = -3; i <= 3; i++) {
        const x = 36 + i * 7, y = 50 + Math.round(5 * (1 - Math.pow((x - 36) / 29, 2)));
        if (has(x, y + 1)) { rect(x - 1, y, 2, 2, "#5a78b4"); px(x - 1, y, "#9ab4e4"); }
      }
      line(13, 40, 17, 48, W);
    }, "#5a3418");
    part(() => flat(36, 34, 29, 10.5, CERA.slice(1), 0.6), "#5a3418");
    ell(36, 34.5, 26, 8.6, CERA[1]);
    part(() => flat(36, 36, 25, 7, LAIT.slice(1), 1.2), LAIT[0]);
    const w = (i) => Math.round(Math.sin(f * Math.PI / 12 + i * 1.3) * 0.7);
    part(() => {
      [[31, 32, 7, 4], [42, 32, 7, 4], [23, 35, 6, 3.5], [49, 35, 6, 3.5], [29, 37, 7, 4], [44, 37, 7, 4], [36, 34, 10, 5]].forEach(([x, y, a, b], i) => {
        ell(x, y + w(i), a, b, FOAM);
      });
      speckle(0.05, FOAM[0], 3);
    }, "#a06434");
    [".##.##.", "#######", ".#####.", "..###..", "...#..."].forEach((row, j) => {
      for (let i = 0; i < 7; i++) if (row[i] === "#") px(33 + i, 32 + j, j < 2 ? "#ba7a46" : "#a4643a");
    });
    px(34, 33, "#d49a62");
    [[15, 36], [56, 37], [37, 41], [20, 40]].forEach(([x, y], i) => {
      const t = (f + i * 7) % 24;
      if (t < 8) { px(x, y, FOAM[2]); px(x + 1, y, FOAM[1]); }
      else if (t < 16) { arc(x + 0.5, y, 1.6, 1.4, 0, 6.29, FOAM[1]); px(x, y - 1, W); }
    });
    steam(23, 29, 20, f, 0);
    steam(36, 26, 20, f, 1);
    steam(49, 29, 19, f, 2);
    twinkle(f, 10, 24, 34);
    twinkle(f, 26, 58, 45);
    twinkle(f, 40, 47, 35);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_cafe_au_lait_16bit;
},
function(){
const drink_green_tea_hot_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // 熱い緑茶の湯呑み　12fps・48コマ
  const WARE = ["#928db4", "#bbb8d5", "#dedded", "#f4f4fc", "#ffffff"];
  const TEA = ["#4a7c0c", "#6aa414", "#8cc424", "#b6e03e", "#dcf678", "#f8ffc0"];

  function scene(f) {
    part(() => { ell(36, 62, 28, 5, "#4c2412"); flat(36, 60, 28, 5, ["#8a4a24", "#a8602e", "#c47c3e", "#dc9852"], 0.8); });
    line(11, 60, 18, 61, "#8a4a24"); line(53, 62, 61, 60, "#8a4a24"); line(14, 58, 19, 58, "#e8ac68");
    part(() => {
      for (let y = 29; y <= 62; y++) {
        const k = (y - 29) / 33, hw = 18 - 3 * k * k;
        for (let x = Math.ceil(36 - hw); x <= 36 + hw; x++) {
          const u = (x - 36) / (hw + 0.35), e = Math.round(Math.sqrt(1 - u * u) * 4);
          if (y > 57 + e) continue;
          const t = 0.99 - Math.abs(u + 0.4) * 0.72;
          const row = y - e - 40;
          let c = tone(WARE, t, x, y, 0.8);
          if (row >= 0 && row <= 12) {
            let ink = false;
            for (let j = 3; j >= 0; j--) {
              const off = (j % 2) * 5;
              const cx = Math.floor((x + off) / 10) * 10 + 5 - off;
              const d = Math.hypot(x - cx, row - (j * 4 + 5));
              if (d <= 6) { ink = d > 4.6 || (d > 2 && d <= 3.2) || d <= 0.8; break; }
            }
            const lit = t > 0.7 ? 1 : 0;
            c = ink ? tone(WARE, t, x, y, 0) : ["#26488e", "#3c6cbc"][lit];
            if (row === 0 || row === 12) c = "#182a5e";
          }
          px(x, y, c);
        }
      }
      line(22, 32, 22, 37, W); line(23, 33, 23, 36, W);
    });
    part(() => flat(36, 29, 18, 6, WARE.slice(1), 0.5));
    ell(36, 29.5, 15.8, 4.6, "#9a96bc");
    part(() => flat(36, 30.5, 14.5, 3.7, TEA.slice(1, 5), 1), TEA[0]);
    const r = 2 + (f % 24) * 0.4;
    arc(38, 30.5, r, r * 0.25, 0, 6.29, TEA[4]);
    arc(36, 30.5, 11, 2.4, 3.3, 4.4, TEA[5]);
    const b = Math.round(Math.sin(f * Math.PI / 12));
    part(() => { cap(39, 27 + b, 40, 31 + b, 0.6, 0.6, "#8a9c24"); px(39, 27 + b, "#dcec70"); }, "#2c4804");
    part(() => {
      poly([[53, 63], [55, 59], [60, 56], [64, 55], [62, 60], [57, 63]], ["#1c5c1c", "#2e8428", "#52ac34", "#88d44c"]);
      line(54, 62, 62, 57, "#b4ec74");
    }, "#0c340e");
    part(() => {
      poly([[49, 65], [52, 62], [58, 62], [60, 64], [55, 66]], ["#1c5c1c", "#2e8428", "#52ac34"]);
      line(50, 65, 58, 63, "#88d44c");
    }, "#0c340e");
    steam(27, 27, 19, f, 0);
    steam(36, 26, 20, f, 1);
    steam(46, 27, 18, f, 2);
    twinkle(f, 8, 28, 30, "#dcf678");
    twinkle(f, 24, 46, 32, "#dcf678");
    twinkle(f, 40, 24, 36);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_green_tea_hot_16bit;
},
function(){
const drink_black_tea_lemon_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // ホットレモンティー　12fps・48コマ
  const CHINA = ["#9691ba", "#bebbd9", "#dfddf0", "#f6f5fd", "#ffffff"];
  const AMB = ["#7a2402", "#a84006", "#cc5c0a", "#e88216", "#ffae30", "#ffd468"];
  const GOLD = "#e8a820";

  function cube(x, y) {
    part(() => {
      poly([[x, y], [x + 3, y - 2], [x + 7, y], [x + 4, y + 2]], W);
      poly([[x, y], [x + 4, y + 2], [x + 4, y + 6], [x, y + 4]], "#eae8f8");
      poly([[x + 4, y + 2], [x + 7, y], [x + 7, y + 4], [x + 4, y + 6]], "#c4c0e0");
      px(x + 2, y + 3, CHINA[1]); px(x + 5, y + 3, CHINA[0]);
    }, "#6a6490");
  }
  function scene(f) {
    dish(34, 56, 29, 10, 2, CHINA.slice(1), ["#b2aed0", CHINA[2], CHINA[3], CHINA[4]], [CHINA[0], CHINA[1]]);
    arc(34, 56, 28, 9, 0, 6.29, GOLD);
    part(() => {
      const p = [[49, 37], [55, 35], [60, 38], [61, 43], [57, 47], [51, 50], [46, 50]];
      for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 2.2, 2.2, CHINA.slice(0, 4));
      path([[50, 35], [55, 33], [59, 35], [62, 39]], GOLD);
    });
    part(() => { poly([[24, 52], [40, 52], [42, 58], [22, 58]], CHINA.slice(1)); line(23, 57, 41, 57, GOLD); });
    part(() => {
      for (let y = 33; y <= 55; y++) {
        const hw = 21 * Math.sqrt(1 - Math.pow((y - 33) / 24, 2));
        for (let x = Math.ceil(32 - hw); x <= 32 + hw; x++) {
          const u = (x - 32) / 22;
          px(x, y, tone(CHINA, 0.99 - Math.abs(u + 0.4) * 0.7 - (y - 33) / 100, x, y, 0.8));
        }
      }
      line(16, 40, 19, 47, W);
    });
    for (const [x, y] of [[20, 44], [44, 44]]) {
      line(x - 5, y + 2, x - 2, y + 1, "#4a9a3c"); line(x + 2, y + 1, x + 5, y + 2, "#4a9a3c");
    }
    for (const [x, y] of [[32, 47], [20, 44], [44, 44]]) {
      for (const [a, b] of [[0, -2], [2, 0], [1, 2], [-1, 2], [-2, 0]]) rect(x + a, y + b, 2, 2, "#4c6cd0");
      px(x, y - 2, "#8aa4f0"); px(x - 2, y, "#8aa4f0");
      rect(x, y, 2, 2, "#ffd43c");
    }
    part(() => flat(32, 33, 21, 7.5, CHINA.slice(1), 0.5));
    arc(32, 33, 20, 6.8, 0, 6.29, GOLD);
    ell(32, 33.5, 18, 5.5, "#a29ec6");
    part(() => flat(32, 34.5, 17, 4.6, AMB.slice(1, 5), 1), AMB[0]);
    arc(32, 34.5, 14, 3.4, 2.1, 3.3, AMB[5]);
    const b = Math.round(Math.sin(f * Math.PI / 12));
    const lx = 35 + Math.round(Math.sin(f * Math.PI / 24) * 1.5), ly = 33 + b;
    arc(lx, ly + 2 - b, 12, 4, 0.1, 3.0, AMB[4]);
    part(() => {
      ell(lx, ly, 10, 4.8, "#f8bc00");
      ell(lx, ly, 8.6, 3.8, "#fff6c4");
      ell(lx, ly, 7.4, 2.9, "#ffe23a");
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.25;
        line(lx, ly, lx + Math.cos(a) * 7.4, ly + Math.sin(a) * 2.9, "#fff6c4");
      }
      px(lx, ly, W); px(lx - 5, ly - 1, "#fffbe0"); px(lx - 3, ly - 2, "#fffbe0");
    }, "#9a5600");
    cube(50, 56);
    steam(19, 30, 19, f, 0);
    steam(31, 27, 20, f, 1);
    steam(44, 29, 18, f, 2);
    twinkle(f, 8, 19, 34);
    twinkle(f, 22, 55, 55);
    twinkle(f, 36, 45, 34);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_black_tea_lemon_16bit;
},
function(){
const drink_strawberry_smoothie_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // いちごスムージー　12fps・48コマ
  const SMO = ["#a01c4c", "#c62e62", "#e44a7a", "#f66e96", "#ff9ab4", "#ffc6d6"];
  const WHIP = ["#bcb4d4", "#dedaee", "#f5f3fc", "#ffffff"];
  const STRAW = ["#8a0a18", "#c4141e", "#f0342c", "#ff7a60"];
  const GLASS = ["#7ea4cc", "#a8cae6", "#d4ecfa", "#ffffff"];

  function scene(f) {
    part(() => { ell(34, 63, 21, 4.5, "#5a2e18"); flat(34, 61, 21, 4.5, ["#9a5a2c", "#bc7a3e", "#d89854"]); });
    part(() => {
      for (let y = 28; y <= 62; y++) {
        const hw = 17 - 6 * (y - 28) / 34;
        for (let x = Math.ceil(34 - hw); x <= 34 + hw; x++) {
          const u = (x - 34) / (hw + 0.35), e = Math.sqrt(1 - u * u) * 3;
          if (y > 59 + e) continue;
          const t = 0.95 - Math.abs(u + 0.35) * 0.65;
          const glass = y < 34 || y > 55 + e || Math.abs(u) > 0.9;
          px(x, y, tone(glass ? GLASS : SMO, t - (glass ? 0 : (y - 34) / 130), x, y, 1.2));
        }
      }
      for (let i = 0; i < 34; i++) {
        const x = 22 + Math.floor(hash(i, 81) * 25), y = 36 + Math.floor(hash(i, 82) * 19);
        px(x, y, i % 3 === 0 ? "#ffd8b0" : SMO[0]);
      }
      for (const [x, y] of [[40, 48], [27, 52], [42, 39]]) { ell(x, y, 2.5, 2, SMO[1]); px(x - 1, y - 1, SMO[3]); }
      path([[21, 35], [23, 45], [26, 55]], SMO[5]); path([[22, 35], [24, 45], [27, 55]], SMO[4]);
      line(46, 36, 43, 52, GLASS[2]);
    }, "#4a2a54");
    part(() => {
      cap(40, 28, 54, 10, 2.2, 2.2, STRAW);
      for (let i = 0; i < 5; i++) {
        const x = 42 + i * 2.8, y = 25.4 - i * 3.6;
        line(x - 2, y - 1, x + 2, y + 1, "#fff0ee");
      }
      ell(54, 10, 1.6, 1.4, STRAW[0]);
    }, "#4a0410");
    part(() => {
      ell(34, 27, 17.5, 5.5, WHIP);
      for (let x = 20; x <= 48; x += 7) ell(x, 29, 3.6, 3, WHIP);
    }, "#6e6094");
    part(() => { ell(33, 22, 13.5, 5.5, WHIP); arc(33, 21, 10, 3.5, 0.3, 2.6, WHIP[1]); }, "#8a7cae");
    part(() => { ell(35, 17, 9.5, 4.6, WHIP); arc(35, 16, 7, 2.8, 0.4, 2.7, WHIP[1]); }, "#8a7cae");
    part(() => { ell(34, 13, 5, 3.4, WHIP); poly([[34, 11], [39, 7], [37, 13]], WHIP.slice(2)); }, "#8a7cae");
    part(() => {
      poly([[15, 20], [20, 17], [26, 19], [27, 23], [23, 29], [20, 29], [16, 25]], STRAW, 0.8);
      for (const [x, y] of [[18, 22], [22, 21], [24, 24], [20, 25], [22, 27]]) px(x, y, "#ffd860");
      px(17, 21, W); px(18, 20, W);
    }, "#4a0410");
    part(() => {
      poly([[16, 19], [19, 17], [18, 13], [21, 16], [25, 14], [23, 18], [27, 19], [22, 20], [20, 19]], ["#1c6a24", "#34982c", "#70cc44"]);
    }, "#0c3a14");
    [[28, 36, 0], [42, 42, 17], [33, 45, 31]].forEach(([x, y, p]) => {
      const t = (f + p) % 48;
      const d = y + Math.floor(t / 5);
      px(x, d, W); px(x, d + 1, "#e8f6ff"); px(x + 1, d + 1, SMO[0]); px(x, d + 2, "#a8cae6");
    });
    for (const [x, y] of [[23, 39], [45, 50], [38, 37], [25, 49]]) { px(x, y, "#ffffff"); px(x, y + 1, SMO[5]); }
    shine((f * 3) % 96 + 12, 34, 55, SMO);
    twinkle(f, 2, 40, 21);
    twinkle(f, 12, 45, 45, "#8ad4ff");
    twinkle(f, 24, 27, 16);
    twinkle(f, 36, 21, 40, "#8ad4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_strawberry_smoothie_16bit;
}
]);
