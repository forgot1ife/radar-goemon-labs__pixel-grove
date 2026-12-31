window.pixelBatch("8301-hi",[
function(){
const french_village_lavoir_hi = (() => {
  // 澄んだ泉を屋根で囲う村の石造り洗濯場　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, p, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function dot(x, y, r, c, edge) {
    if (edge) ball(x, y, r + 1, r + 1, edge);
    ball(x, y, r, r, c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const STONE = ["#4e4656", "#6b6270", "#8a8188", "#aaa19c", "#c8bfae", "#e6ddc6"];
  const WOOD = ["#361a12", "#562b18", "#7a411f", "#9c5b2a", "#bf7d3c", "#dca155"];
  const TILE = ["#5c141c", "#86221f", "#b03424", "#d2502d", "#ec7239", "#ffa25c"];
  const WATER = ["#123f6e", "#1a5d92", "#2482b4", "#38a9d0", "#6fd3e8", "#c8f6ff"];
  const stone = (x, y, w, h, base) => {
    poly([[x + 1, y], [x + w - 1, y], [x + w, y + 1], [x + w, y + h - 1], [x + w - 1, y + h], [x + 1, y + h], [x, y + h - 1], [x, y + 1]],
      STONE, { lo: base - 0.14, hi: base + 0.16, bevel: 0.2, tex: (a, b) => (noise(a * 0.4, b * 0.4) - 0.5) * 0.22 + (hash(a, b) > 0.94 ? 0.14 : 0) });
  };
  function scene(f, T) {
    part("wall", () => {
      box(28, 46, 108, 66, "#453c4b");
      for (let row = 0; row < 7; row++) {
        const y = 48 + row * 9;
        for (let x = 29 - (row % 2) * 8; x < 134; x += 17) {
          const a = Math.max(29, x), b = Math.min(134, x + 15);
          if (b - a > 3) stone(a, y, b - a, 7, 0.36 + hash(x, row) * 0.18 - (row < 2 ? 0.18 : 0));
        }
      }
    });
    part("spoutplate", () => {
      ball(82, 71, 11, 12, STONE, { tex: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.2 });
      ball(77, 68, 2.4, 2, K); ball(87, 68, 2.4, 2, K);
      arc(82, 70, 7, 9, 3.5, 5.9, "#e6ddc6");
      tube([[82, 72], [82, 77], [82, 80]], 4.4, 3, ["#4a3b20", "#80662c", "#b89440", "#f0d070"]);
    });
    for (const [x, n] of [[21, 0], [134, 1]]) {
      part("post" + n, () => {
        box(x, 46, 10, 80, WOOD, { lo: 0.3, hi: 0.72, tex: (a, b) => (noise(a * 0.9, b * 0.1) - 0.5) * 0.5 });
        line(x + 3, 50, x + 3, 96, WOOD[1]); line(x + 6, 70, x + 6, 118, WOOD[2]);
        ball(x + 5, 84 + n * 9, 2, 3, WOOD[1]);
        stone(x - 3, 122, 16, 9, 0.58);
      });
    }
    part("braces", () => {
      tube([[31, 66], [36, 60], [47, 51]], 3.2, 3, WOOD);
      tube([[133, 66], [128, 60], [117, 51]], 3.2, 3, WOOD);
    });
    part("roof", () => {
      poly([[34, 13], [131, 13], [152, 45], [12, 45]], "#6e1a1d", { bevel: 0 });
      for (let row = 0; row < 5; row++) {
        const y = 14 + row * 6, l = 34 - row * 4.6, r = 131 + row * 4.4;
        for (let x = l + (row % 2) * 4; x < r - 4; x += 8) {
          const v = 0.4 + hash(x, row) * 0.3 - (x - 80) / 420;
          tube([[x + 3.5, y], [x + 3.2, y + 3], [x + 3, y + 6]], 3.5, 4, TILE, { tex: (a, b) => v - 0.55 });
          line(x + 1, y + 8, x + 5, y + 8, TILE[0]);
        }
      }
      tube([[33, 13], [82, 13], [132, 13]], 3.4, 3.4, TILE, { tex: (x) => (x % 11 < 2 ? -0.35 : 0.08) });
    });
    part("beam", () => {
      box(13, 44, 138, 8, WOOD, { lo: 0.32, hi: 0.7, tex: (a, b) => (noise(a * 0.12, b * 0.9) - 0.5) * 0.4 });
      for (const x of [26, 82, 139]) { dot(x, 48, 1.6, ["#2a2030", "#6a5a72", "#c8bcd0"]); }
    });
    part("basin", () => {
      poly([[30, 103], [134, 103], [146, 121], [18, 121]], STONE, { lo: 0.62, hi: 0.95 });
      poly([[35, 106], [129, 106], [137, 119], [27, 119]], WATER[0], { bevel: 0 });
    });
    const ring = (f % 24) / 24;
    poly([[36, 108], [128, 108], [136, 119], [28, 119]], (x, y) => {
      const w = Math.sin(x * 0.27 + y * 1.25 - T * 3) + Math.sin(x * 0.11 - y * 0.7 + T * 2) * 0.6;
      const d = Math.hypot((x - 82) / 1, (y - 113) * 3.2);
      if (Math.abs(d - 5 - ring * 34) < 1.3 && ring < 0.85) return WATER[5];
      if (w > 1.28) return WATER[5];
      if (w > 0.85) return WATER[4];
      return tone(WATER, 0.1 + (y - 108) / 22 + w * 0.08, x, y);
    }, { bevel: 0 });
    for (let y = 80; y < 112; y++) {
      const s = ((y - f * 3) % 12 + 12) % 12, x = Math.round(81 + (y - 80) * 0.02);
      put(x - 1, y, "#2482b4"); put(x, y, s < 5 ? "#ffffff" : "#9ce6f8"); put(x + 1, y, s > 6 ? "#e8fcff" : "#6fd3e8"); put(x + 2, y, "#2482b4");
    }
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 4) % 24) / 24, dir = i % 2 ? 1 : -1;
      const x = 82 + dir * (3 + p * (7 + i * 1.4)), y = 112 - Math.sin(p * Math.PI) * (7 - i * 0.6);
      put(x, y, "#ffffff"); put(x + 1, y, "#9ce6f8");
    }
    part("front", () => {
      box(18, 119, 128, 7, STONE, { lo: 0.68, hi: 0.95 });
      for (let x = 19; x < 140; x += 26) line(x + 22, 120, x + 22, 124, STONE[1]);
      box(20, 126, 124, 23, "#453c4b");
      for (let row = 0; row < 2; row++) {
        for (let x = 21 - row * 12; x < 142; x += 25) {
          const a = Math.max(21, x), b = Math.min(142, x + 23);
          if (b - a > 4) stone(a, 127 + row * 11, b - a, 9, 0.48 + hash(x, row + 9) * 0.2 - row * 0.1);
        }
      }
      for (let i = 0; i < 34; i++) {
        const x = 22 + hash(i, 5) * 116, y = 141 + hash(5, i) * 7;
        ball(x, y, 2.2, 1.4, ["#2e4a24", "#4d7a30", "#7fae3e"]);
      }
    });
    part("board", () => {
      poly([[40, 104], [63, 104], [59, 130], [33, 130]], WOOD, { lo: 0.45, hi: 0.9 });
      for (let y = 108; y < 128; y += 4) {
        const s = (y - 104) * 0.26;
        line(42 - s, y, 60 - s * 0.6, y, WOOD[1]); line(42 - s, y + 1, 60 - s * 0.6, y + 1, WOOD[5]);
      }
    });
    part("cloth", () => {
      poly([[100, 115], [126, 113], [130, 117], [128, 137], [121, 134], [115, 139], [108, 135], [102, 138]], ["#7d88b0", "#aeb9d8", "#dce4f6", "#ffffff"],
        { lo: 0.45, hi: 0.95, tex: (x, y) => Math.sin(x * 0.55 + y * 0.08) * 0.2 });
      line(103, 130, 127, 128, "#3f6fc0", 2);
      line(103, 133, 127, 131, "#3f6fc0");
      path([[101, 120], [114, 121], [128, 119]], "#8a94bc");
    });
    for (const [x, y, at] of [[44, 108, 0], [52, 119, 14], [38, 124, 30], [57, 111, 38]]) {
      const t = (f - at + 48) % 48;
      if (t < 18) { put(x, y + (t >> 2), W); put(x, y + 1 + (t >> 2), "#6fd3e8"); put(x + 1, y + (t >> 2), "#c8f6ff"); }
    }
    twinkle(f, 6, 100, 112, "#9ce6f8");
    twinkle(f, 30, 48, 112, "#9ce6f8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return french_village_lavoir_hi;
},
function(){
const seashell_ocarina_scepter_hi = (() => {
  // 巻き貝と銀細工が巻く潮汐の魔導杖　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function dot(x, y, r, c, edge) {
    if (edge) ball(x, y, r + 1, r + 1, edge);
    ball(x, y, r, r, c);
  }
  function sweep(x0, y0, x1, y1, pos, width, amt = 0.5) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const b = x - x0 + (y - y0) * 0.6 - pos, i = y * S + x;
        if (b >= 0 && b < width && g[i]) g[i] = mix(g[i], 0xffffffff, b < 2 || b > width - 3 ? amt * 0.5 : amt);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const BLUE = ["#0e1c46", "#17316c", "#234d96", "#336fbc", "#5598da", "#9accf4"];
  const SILVER = ["#40455f", "#636a86", "#8c95b0", "#b9c1d8", "#e0e6f5", "#ffffff"];
  const PEARL = ["#8c6088", "#b98ca6", "#ddb6bc", "#f2d6c8", "#fdeede", "#ffffff"];
  const AQUA = ["#0f4f86", "#1a86bc", "#33bce0", "#7fe4f4", "#d8fcff"];
  const irid = (x, y, t) => {
    const n = noise(x * 0.09 + 3, y * 0.09);
    const c = tone(PEARL, t, x, y);
    if (t > 0.34 && t < 0.86 && n > 0.62) return mix(c, rgb("#a8e4ee"), 0.45);
    if (t > 0.34 && t < 0.86 && n < 0.34) return mix(c, rgb("#f4a8cc"), 0.4);
    return c;
  };
  const ridges = (x, y) => Math.sin((x * 0.75 + y * 0.45) * 1.05) * 0.09;
  function scene(f, T) {
    const bob = Math.round(Math.sin(T) * 2);
    part("staff", () => {
      tube([[24, 144], [50, 118], [78, 91]], 4.2, 5, BLUE, { tex: (x, y, a, c) => (noise(a * 0.12, c * 3) - 0.5) * 0.42 });
      for (let i = 0; i < 3; i++) {
        const x = 32 + i * 14, y = 136 - i * 14;
        tube(spline([[x - 7, y - 7], [x - 1, y - 5], [x + 1, y + 1], [x + 7, y + 3]]), 2, 2, SILVER);
        tube(spline([[x + 7, y + 3], [x + 9, y - 2], [x + 5, y - 3]]), 1.6, 1.2, SILVER);
        dot(x - 1, y - 2, 1.4, AQUA);
      }
      ball(21, 147, 8, 8, SILVER, { spec: W });
      ball(21, 147, 3.5, 3.5, AQUA, { spec: W });
      tube([[26, 138], [31, 143]], 2.4, 2.4, SILVER);
    });
    off(0, bob, () => {
      part("shell", () => {
        const spikes = [[[99, 16], [110, 34], [94, 36]], [[126, 28], [122, 52], [106, 36]], [[144, 50], [134, 72], [124, 48]], [[72, 50], [92, 36], [92, 60]]];
        for (const s of spikes) poly(s, PEARL, { lo: 0.3, hi: 0.9 });
      }, "#5c3258");
      const whorls = [[84, 24, 7, 6], [92, 32, 12, 10], [103, 43, 18, 15], [112, 62, 27, 22]];
      whorls.forEach(([x, y, rx, ry], i) => {
        part("w" + i, () => {
          ball(x, y, rx, ry, irid, { rot: 0.55, spec: W, tex: ridges });
          arc(x - 1, y - 1, rx - 3, ry - 3, 2.3, 4.4, PEARL[1]);
          for (let k = 0; k < 4 + i * 2; k++) {
            const a = 0.15 + k * 0.34 - 0.5;
            ball(x + Math.cos(a) * rx * 0.72, y - Math.sin(a + 1.2) * ry * 0.68, 1.5 + i * 0.35, 1.5 + i * 0.3, PEARL);
          }
        }, "#5c3258");
      });
      part("lip", () => {
        ball(122, 70, 13, 19, ["#8a3c68", "#c96a8c", "#ee98a8", "#ffc4c4", "#ffe4de"], { rot: -0.55 });
        ball(123, 71, 8, 14, (x, y, t) => tone(["#45143c", "#732654", "#a84070", "#d86c92"], (x - 114) / 20 + (y - 62) / 34, x, y), { rot: -0.55 });
        arc(122, 70, 11, 17, -1.6, 0.7, "#fff4ee");
      }, "#5c3258");
      part("collar", () => {
        tube(spline([[68, 84], [76, 96], [92, 97], [108, 88], [118, 90], [116, 98]]), 4, 1.8, SILVER);
        tube(spline([[76, 98], [64, 88], [66, 76], [76, 72], [78, 79], [73, 80]]), 3.4, 1.6, SILVER);
        tube(spline([[92, 97], [96, 106], [106, 108], [108, 101], [103, 101]]), 2.6, 1.4, SILVER);
        dot(92, 96, 2, SILVER);
      });
      part("gem", () => {
        const P = [[83, 70], [92, 84], [91, 92], [83, 96], [75, 92], [74, 84]];
        poly(P, AQUA, { lo: 0.15, hi: 0.85, bevel: 0.28 });
        poly([[83, 74], [88, 84], [83, 92], [78, 86]], AQUA, { lo: 0.35, hi: 0.95, bevel: 0.2 });
        rect(79, 82, 2, 6, W); rect(81, 80, 2, 3, W); put(86, 90, W);
      });
      const glow = Math.floor(f / 6) % 2;
      arc(83, 84, 13 + glow, 15 + glow, 2.4, 3.6, AQUA[3]);
    });
    for (let i = 0; i < 2; i++) {
      const p = ((f + i * 24) % 48) / 48;
      const x = Math.round(142 - p * 6 + Math.sin(p * 9 + i * 3) * 3), y = Math.round(44 - p * 26);
      part(null, () => {
        ball(x - 2, y + 7, 4.4, 3.4, AQUA, { rot: -0.4, spec: W });
        line(x + 1, y - 6, x + 1, y + 7, AQUA[2], 2);
        tube([[x + 2, y - 6], [x + 7, y - 2], [x + 7, y + 2]], 1.8, 1, AQUA);
      }, "#123a70");
    }
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 8) % 48) / 48;
      const x = 128 + Math.sin(p * 8 + i * 2) * 5 + p * (i % 3 - 1) * 14, y = 66 - p * 50 + (i % 3) * 6;
      const r = 1.5 + (i % 3) * 1.1 + p;
      over(() => {
        arc(x, y, r, r, 0, TAU, i % 2 ? "#2f8fc4" : "#1f6aa6");
        put(x - r * 0.4, y - r * 0.4, W); put(x - r * 0.4 + 1, y - r * 0.4, "#c8f4ff");
      });
    }
    sweep(74, 16, 144, 96, f * 5 - 60, 9, 0.35);
    twinkle(f, 6, 98, 48, "#ffd4ec");
    twinkle(f, 22, 83, 79, "#8fe8ff");
    twinkle(f, 36, 128, 56, "#c8f4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return seashell_ocarina_scepter_hi;
},
function(){
const romanesco_fractal_head_hi = (() => {
  // 螺旋の山が連なる幾何学のロマネスコ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const LEAF = ["#0d2a1c", "#154027", "#20592f", "#317638", "#4c9544", "#7cb85a"];
  const A = ["#2f5418", "#4a781b", "#6c9c1f", "#93bc27", "#b9d636", "#dcec5c", "#f4fb98"];
  const B = ["#4a781b", "#76a622", "#a3c92c", "#c8df40", "#e4f062", "#f8fd9c", "#ffffdc"];
  const floret = (x, y, w, h, lean, pal) => {
    const tip = [x + lean, y - h];
    for (let k = 0; k < 4; k++) {
      const q = k / 4, cy = y - h * q * 0.92, r = w * (1 - q * 0.78), cx = x + lean * q;
      for (let s = -1; s <= 1; s++) {
        ball(cx + s * r * 0.55, cy - (s ? 0 : -r * 0.22), r * 0.58, r * 0.6 + 0.4, pal, { tex: () => (s < 0 ? 0.08 : s > 0 ? -0.1 : 0.04) + q * 0.1 });
      }
    }
    ball(tip[0], tip[1] + 1, Math.max(1.2, w * 0.16), Math.max(1.6, w * 0.22), pal, { tex: () => 0.22 });
  };
  const LIST = (() => {
    const out = [];
    for (let i = 0; i < 62; i++) {
      const t = Math.sqrt((i + 1.5) / 63), a = i * 2.39996 + 0.6;
      const r = t * 44, z = Math.sin(a) * r;
      if (z < -r * 0.6 && t > 0.45) continue;
      out.push({ x: 82 + Math.cos(a) * r, y: 36 + t * 74 + z * 0.34, t, i, arm: (i * 8) % 13 });
    }
    return out.sort((p, q) => p.y - q.y);
  })();
  function leaf(pts, rib, key) {
    part(key, () => {
      poly(pts, LEAF, { lo: 0.25, hi: 0.78, tex: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.22 });
      const r = spline(rib);
      path(r, "#a6d67c", 2);
      for (let i = 5; i < r.length - 3; i += 5) {
        const [x, y] = r[i], dx = r[i + 2][0] - x, dy = r[i + 2][1] - y, L = Math.hypot(dx, dy) || 1;
        line(x, y, x + (dx * 0.6 - dy) / L * 7, y + (dy * 0.6 + dx) / L * 7, LEAF[4]);
        line(x, y, x + (dx * 0.6 + dy) / L * 7, y + (dy * 0.6 - dx) / L * 7, LEAF[4]);
      }
    }, "#081a12");
  }
  function scene(f, T) {
    leaf([[13, 74], [30, 80], [52, 100], [76, 138], [56, 148], [32, 138], [20, 112]], [[17, 79], [30, 98], [48, 122], [66, 142]], "l1");
    leaf([[151, 74], [134, 80], [112, 100], [88, 138], [108, 148], [132, 138], [144, 112]], [[147, 79], [134, 98], [116, 122], [98, 142]], "l2");
    part("core", () => {
      poly([[82, 16], [104, 50], [128, 100], [122, 122], [82, 134], [42, 122], [36, 100], [60, 50]], A, { lo: 0.02, hi: 0.3 });
    }, "#1f3a14");
    LIST.forEach((o, n) => {
      const phase = ((o.arm / 13 - f / 48) % 1 + 1) % 1;
      const lv = phase < 0.14 ? 2 : phase < 0.3 ? 1 : 0;
      const w = 5 + o.t * 8, h = 9 + o.t * 11;
      part("f" + n + "_" + lv, () => {
        floret(o.x, o.y + 3, w, h, (o.x - 82) * 0.13, lv === 2 ? B : lv === 1 ? ["#3d661a", "#5f8e1d", "#86b224", "#aece30", "#d0e64a", "#ecf67a", "#fdffbe"] : A);
      }, "#2c4c16");
    });
    part("tip", () => floret(82, 34, 8, 20, 0, B), "#2c4c16");
    leaf([[24, 112], [44, 116], [62, 130], [88, 150], [52, 151], [34, 140]], [[28, 117], [48, 130], [66, 143], [82, 149]], "l3");
    leaf([[140, 112], [120, 116], [102, 130], [76, 150], [112, 151], [130, 140]], [[136, 117], [116, 130], [98, 143], [82, 149]], "l4");
    twinkle(f, 2, 68, 52, "#eef77e");
    twinkle(f, 18, 108, 84, "#eef77e");
    twinkle(f, 33, 58, 96, "#eef77e");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return romanesco_fractal_head_hi;
},
function(){
const mon_glass_marble_frog_hi = (() => {
  // 透き通るビー玉腹に渦が光る硝子ガエル　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function dot(x, y, r, c, edge) {
    if (edge) ball(x, y, r + 1, r + 1, edge);
    ball(x, y, r, r, c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const G = ["#17466e", "#1f6a94", "#2f90b4", "#4cb5cc", "#78d6e2", "#adeef2", "#e6fdff"];
  const EDGE = "#0f3154";
  const glass = (cx, cy, rx, ry) => (x, y, t) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
    let l = t * 0.62 + 0.14;
    if (d > 0.55 && u * 0.6 + v > 0.45) l += (d - 0.55) * 1.0;
    if (d > 0.84 && v < 0.2) l -= 0.22;
    return tone(G, l, x, y);
  };
  const orb = (cx, cy, rx, ry, o) => ball(cx, cy, rx, ry, glass(cx, cy, rx, ry), o);
  function scene(f, T) {
    const ph = f % 24;
    const hop = ph < 14 ? Math.round(Math.sin(ph / 14 * Math.PI) * 11) : 0;
    const sq = ph >= 14 && ph < 18 ? 3 : ph >= 18 && ph < 20 ? 1 : ph >= 22 ? 2 : 0;
    const lift = Math.round(hop * 0.55);
    over(() => {});
    part(null, () => {
      for (let y = -3; y <= 3; y++) {
        const w = Math.round((52 - hop * 1.6) * Math.sqrt(1 - y * y / 12));
        rect(82 - w, 149 + y, w * 2, 1, y < 0 ? "#8fa6c4" : "#7c93b4");
      }
    }, null);
    off(0, -lift, () => {
      part("hind", () => {
        for (const s of [-1, 1]) {
          const x = 82 + s * 47;
          orb(x, 112, 19, 24, { rot: s * 0.35, spec: W });
          arc(x - s * 3, 112, 11, 16, s < 0 ? 2.3 : -0.8, s < 0 ? 4.2 : 1.1, "#e6fdff", 2);
          tube(spline([[x + s * 5, 128], [x + s * 2, 139], [x - s * 8, 144]]), 7, 4.5, G);
          for (const [dx, dy] of [[-22, 3], [-12, 6], [0, 5]]) {
            tube([[x - s * 7, 143], [x - s * 7 + s * (dx + 12) * 0.9, 143 + dy]], 3, 2.4, G);
            ball(x - s * 7 + s * (dx + 12), 144 + dy, 3.8, 2.8, G, { spec: W });
          }
        }
      }, EDGE);
    });
    off(0, -hop, () => {
      part("body" + sq, () => {
        orb(82, 96 + sq, 47 + sq, 41 - sq, { spec: W });
        for (const s of [-1, 1]) orb(82 + s * 30, 48 + sq, 20, 20, { spec: W });
      }, EDGE);
      part("face" + sq, () => {
        orb(82, 76 + sq * 2, 39, 22, {});
        for (let i = 0; i < 26; i++) {
          const x = 40 + hash(i, 2) * 84, y = 82 + hash(3, i) * 40;
          if (Math.hypot(x - 82, y - 106) < 24) continue;
          ball(x, y, 1 + (i % 3) * 0.5, 1 + (i % 3) * 0.5, ["#2f90b4", "#78d6e2", "#e6fdff"]);
        }
      }, null);
      const cy = 107 + sq, spin = f / 24;
      part(null, () => {
        ball(82, cy, 24, 21, (x, y, t) => {
          const dx = x - 82, dy = (y - cy) * 1.14, d = Math.hypot(dx, dy);
          const s = ((Math.atan2(dy, dx) / TAU * 3 + d * 0.052 - spin) % 1 + 1) % 1;
          if (s < 0.36) return tone(["#5c0c2c", "#94142e", "#cc2438", "#f4464c", "#ff8a80", "#ffd0c4"], t + (s < 0.06 ? 0.18 : 0), x, y);
          if (s < 0.7) return tone(["#5a7096", "#8ea6c4", "#c4d6e8", "#e8f2fa", "#ffffff"], t + 0.12, x, y);
          return tone(G, t * 0.7 + 0.24, x, y);
        }, { spec: W });
        ball(72, cy - 10, 5, 3, W, { rot: -0.7 });
        dot(68, cy - 2, 1.4, W);
        arc(82, cy, 20, 17, 0.3, 1.5, "#adeef2", 2);
      }, "#1a5a82");
      const blink = f >= 40 && f < 43;
      for (const s of [-1, 1]) {
        const x = 82 + s * 30, y = 47 + sq;
        if (blink) {
          part(null, () => arc(x, y, 10, 5, 0.1, Math.PI - 0.1, K, 3), null);
          continue;
        }
        part("eye" + s + sq, () => {
          ball(x, y, 12.5, 13.5, ["#9fc4dc", "#d8ecf6", "#f4fbff", "#ffffff"]);
          ball(x - s * 2, y + 1, 7.5, 9.5, ["#060814", "#101430", "#283260", "#46609c"], { tex: (a, b) => (b - y) / 30 });
          ball(x - s * 2 - 3, y - 3, 3, 3.2, W);
          dot(x - s * 2 + 3, y + 5, 1.4, "#9ce4f6");
        }, EDGE);
      }
      part("mouth" + sq, () => {
        const y = 66 + sq * 2;
        path(spline([[54, y - 1], [63, y + 6], [75, y + 7], [82, y + 4], [89, y + 7], [101, y + 6], [110, y - 1]]), EDGE, 2);
        ball(77, y - 7, 1.5, 1.2, EDGE); ball(87, y - 7, 1.5, 1.2, EDGE);
        for (const s of [-1, 1]) {
          ball(82 + s * 34, y + 6, 6, 3.6, ["#e06c94", "#f892b0", "#ffc0d0"]);
          for (let k = -1; k <= 1; k++) line(82 + s * 34 + k * 3, y + 4, 82 + s * 34 + k * 3 - 1, y + 7, "#ffe0e8");
        }
      }, null);
      part("front" + sq, () => {
        for (const s of [-1, 1]) {
          const x = 82 + s * 33;
          tube(spline([[x, 104 + sq], [x + s * 4, 122], [x + s * 1, 138]]), 8, 6, G);
          for (const d of [-9, 0, 9]) {
            tube([[x + s, 138], [x + s + d, 147]], 3.2, 2.4, G);
            ball(x + s + d, 148 - Math.abs(d) * 0.15, 3.8, 3, G, { spec: W });
          }
          line(x - 3, 108 + sq, x - 1 + s * 2, 130, "#e6fdff", 2);
        }
      }, EDGE);
      arc(82, 96 + sq, 43, 37, 3.35, 3.9, W, 2);
      arc(82, 96 + sq, 43, 37, 4.0, 4.08, W, 2);
    });
    twinkle(f, 12, 126, 88, "#adeef2");
    twinkle(f, 34, 36, 98, "#adeef2");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return mon_glass_marble_frog_hi;
},
function(){
const star_nosed_tentacles_hi = (() => {
  // 星形に開くモグラの桃色鼻触手　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const FUR = ["#120a0e", "#221418", "#362122", "#4f322c", "#6c4738", "#8e6248", "#b4875e"];
  const PINK = ["#6c1f46", "#9c325c", "#c94c74", "#ea6f8a", "#fa96a0", "#ffbcba", "#ffe2d8"];
  const SKIN = ["#6e3844", "#98525a", "#c07270", "#e09688", "#f6baa4", "#ffdcc8"];
  const fur = (x, y) => (noise(x * 0.7 + y * 0.2, y * 0.22) - 0.5) * 0.34 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.18;
  const LEN = [27, 32, 31, 35, 30, 37, 31, 35, 29, 32, 24];
  function scene(f, T) {
    part("head", () => {
      for (let i = 0; i < 74; i++) {
        const a = i / 74 * TAU, c = Math.cos(a), s = Math.sin(a), k = 5 + hash(i, 4) * 6;
        if (s > 0.86) continue;
        const bx = 82 + c * 57, by = 76 + s * 57;
        poly([[bx - s * 4, by + c * 4], [bx + c * k - s * 1.5, by + s * k + 3], [bx + s * 4, by - c * 4]], FUR[c + s < -0.3 ? 4 : c + s < 0.6 ? 2 : 1], { bevel: 0 });
      }
      ball(82, 76, 59, 59, FUR, { tex: fur });
      for (let i = 0; i < 520; i++) {
        const a = hash(i, 3) * TAU, r = 20 + Math.sqrt(hash(i, 7)) * 36;
        const c = Math.cos(a), s = Math.sin(a), x = 82 + c * r, y = 76 + s * r;
        const lit = -c * 0.5 - s * 0.75;
        const col = lit > 0.55 ? FUR[6 - (i % 2)] : lit > 0 ? FUR[4 + (i % 2)] : FUR[1 + (i % 3)];
        line(x, y, x + c * 3.5, y + s * 3.5 + 1.5, col);
      }
    });
    const blink = f >= 30 && f < 33;
    for (const x of [47, 117]) {
      if (blink) { part(null, () => arc(x, 48, 5, 3, 0.2, 2.9, "#060305", 2), null); continue; }
      part("eye" + x, () => {
        ball(x, 49, 6, 5, ["#050204", "#12080c", "#35222c"]);
        rect(x - 3, 46, 2, 2, W); put(x + 2, 51, "#a08898");
        arc(x, 49, 8, 7, 3.6, 5.8, FUR[5]);
      }, "#050204");
    }
    const cx = 82, cy = 89;
    for (let i = 0; i < 22; i++) {
      const k = i < 11 ? i : 21 - i, side = i < 11 ? -1 : 1;
      const ang = -Math.PI / 2 + side * (0.15 + k * (Math.PI - 0.3) / 10);
      const len = LEN[k];
      const w1 = Math.sin(T * 4 + i * 1.7) * 0.13, w2 = Math.sin(T * 4 + i * 1.7 - 1.9) * 0.3;
      const p0 = [cx + Math.cos(ang) * 9, cy + Math.sin(ang) * 9];
      const p1 = [cx + Math.cos(ang + w1) * len * 0.68, cy + Math.sin(ang + w1) * len * 0.68];
      const p2 = [cx + Math.cos(ang + w2 * 0.6) * (len + 3), cy + Math.sin(ang + w2 * 0.6) * (len + 3)];
      part(null, () => {
        tube(spline([p0, p1, p2], 5), 4.6, 2.5, PINK, { tex: (x, y, a) => (a % 5 < 1.2 ? -0.13 : 0.07) + (k % 2 ? 0.05 : -0.05) });
        ball(p2[0], p2[1], 2.8, 2.8, PINK, { tex: () => 0.18 });
      }, "#4c1234");
    }
    part("nose", () => {
      ball(cx, cy, 14, 13, PINK, { spec: "#ffffff", tex: (x, y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.14 });
      for (const s of [-1, 1]) {
        ball(cx + s * 5.5, cy + 2, 3, 4.6, "#3e0c2a", { rot: s * 0.3 });
        arc(cx + s * 5.5, cy + 2, 4, 5.6, 0.4, 2.6, PINK[5]);
      }
      line(cx, cy + 6, cx, cy + 11, PINK[1], 2);
    }, "#4c1234");
    for (const s of [-1, 1]) {
      const x = 82 + s * 47, dy = Math.round(Math.sin(T * 2 + s * 1.3) * 2);
      off(0, dy, () => {
        part("paw" + s, () => {
          ball(x - s * 2, 124, 17, 13, SKIN, { rot: -s * 0.3, tex: (a, b) => (noise(a * 0.5, b * 0.5) - 0.5) * 0.14 });
          for (let k = 0; k < 5; k++) {
            const d = (k - 2) * 7;
            tube([[x + d * 0.6, 126], [x + d, 137 - Math.abs(k - 2)]], 4, 3.2, SKIN);
            tube([[x + d, 137 - Math.abs(k - 2)], [x + d * 1.16 + s, 143 - Math.abs(k - 2)], [x + d * 1.16 + s * 2, 149 - Math.abs(k - 2)]], 2.8, 0.9, ["#9a7460", "#cfa88a", "#f0d6b6", "#fff6e4"]);
          }
          for (let k = -1; k <= 1; k++) arc(x + k * 7, 122, 3, 2, 3.6, 5.6, SKIN[1]);
        }, "#3c1826");
      });
    }
    twinkle(f, 10, 28, 30, "#ffc0c4");
    twinkle(f, 34, 136, 34, "#ffc0c4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return star_nosed_tentacles_hi;
},
function(){
const kayak_spray_skirt_ring_hi = (() => {
  // 水の侵入を防ぐカヤックの防水腰幕　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }

  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, p, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function lathe(cx, y0, y1, rf, ry, p, o = {}) {
    let R = 0;
    for (let y = y0; y <= y1; y++) R = Math.max(R, rf(y));
    for (let y = Math.floor(y0); y <= y1 + ry; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        let r = rf(clamp(y, y0, y1)), u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const ys = y - ry * Math.sqrt(1 - u * u);
        if (ys < y0 - 0.5 || ys > y1 + 0.5) continue;
        r = rf(clamp(ys, y0, y1)); u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const k = Math.sqrt(1 - u * u);
        let t = Math.max(0, -0.66 * u + 0.66 * k) * 0.82 + 0.1;
        if (u > 0.78) t += 0.18;
        if (o.tex) t += o.tex(x, ys, u);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, p, o = {}) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        let t = 0.56 - u * 0.24 - v * 0.26;
        if (o.tex) t += o.tex(x, y);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const NEO = ["#0c0d18", "#171a2a", "#252a40", "#373e5a", "#505a7c", "#74809f"];
  const AQUA = ["#08395e", "#0c5f8c", "#108cb4", "#22b8d6", "#66dcea", "#c6f8fb"];
  const RED = ["#5e0c18", "#90141f", "#c22226", "#e83c30", "#ff7450", "#ffc09a"];
  const knit = (x, y) => ((x + y) % 4 === 0 ? -0.07 : (x - y + 164) % 4 === 0 ? 0.06 : 0);
  function splash(x, y, dir, f, seed) {
    over(() => {
      for (let i = 0; i < 7; i++) {
        const p = ((f + i * 7 + seed) % 24) / 24;
        const a = 0.5 + i * 0.17, v = 13 + (i % 3) * 3;
        const px = x + dir * Math.cos(a) * v * p, py = y - Math.sin(a) * v * 1.5 * p + p * p * 20;
        const r = 3.2 * (1 - p) + 0.8;
        ball(px, py, r + 1, r + 1, "#1d5c96");
        ball(px, py, r, r, ["#2a8cc4", "#59c4e8", "#b8f0fb", "#ffffff"]);
      }
    });
  }
  function scene(f, T) {
    const b = -Math.round(Math.abs(Math.sin(T * 2)) * 5);
    const tun = (x) => 34;
    part("deck", () => {
      ball(82, 110, 68, 35, NEO, { tex: knit });
      poly([[14, 111], [150, 111], [146, 122], [118, 140], [82, 147], [46, 140], [18, 122]], NEO, { lo: 0.04, hi: 0.5, tex: knit });
    });
    part("panels", () => {
      for (const s of [-1, 1]) {
        const pts = spline([[82 + s * 34, 84], [82 + s * 55, 97], [82 + s * 62, 116], [82 + s * 46, 132]]);
        tube(pts, 6, 4, AQUA, { tex: (x, y, a) => (a % 9 < 1.4 ? -0.18 : 0) });
      }
      path(spline([[17, 110], [28, 98], [52, 86], [82, 83], [112, 86], [136, 98], [147, 110]]), NEO[5]);
    }, null);
    part("rand", () => {
      const rim = spline([[14, 111], [22, 123], [46, 137], [82, 144], [118, 137], [142, 123], [150, 111]]);
      tube(rim, 4.6, 4.6, NEO, { tex: (x, y, a) => (a % 6 < 2 ? 0.16 : -0.04) });
      const inner = rim.map(([x, y]) => [82 + (x - 82) * 0.93, y - 6]);
      for (let i = 2; i < inner.length - 2; i += 3) line(inner[i][0], inner[i][1], inner[i + 1][0], inner[i + 1][1], AQUA[4], 2);
    });
    off(0, b, () => {
      part("tunnel", () => {
        lathe(82, 34, 94, (y) => tun() + Math.max(0, y - 78) * 0.55, 13, NEO, { tex: (x, y, u) => knit(x, y) + Math.sin(u * 11 + (y - 34) * 0.09) * 0.07 * ease((y - 50) / 30) });
        lathe(82, 50, 61, () => 34.6, 13, AQUA);
        lathe(82, 64, 66, () => 34.6, 13, AQUA);
        for (let x = 52; x < 116; x += 5) {
          const u = (x - 82) / 35, k = Math.sqrt(1 - u * u);
          put(x, Math.round(45 + 13 * k), NEO[5]); put(x + 1, Math.round(45 + 13 * k), NEO[5]);
        }
      });
      part("cuff", () => {
        disc(82, 34, 36, 14, NEO, { tex: () => 0.14 });
        disc(82, 34, 30, 10, (x, y) => tone(["#05060c", "#0e1020", "#1c2038"], (y - 25) / 18, x, y));
        arc(82, 34, 33, 12, 0, TAU, AQUA[3], 2);
        arc(82, 34, 33, 12, 3.4, 4.6, AQUA[5]);
        arc(82, 34, 27, 8, 0.4, 2.7, NEO[4]);
      });
      part("tape", () => {
        tube(spline([[82, 100], [83, 111], [82, 118]]), 5, 5, RED, { tex: (x, y) => (y % 4 === 0 ? -0.18 : 0) });
        box(74, 96, 16, 7, NEO, { lo: 0.4, hi: 0.8 });
        line(76, 99, 87, 99, NEO[5]);
      });
    });
    const swing = Math.sin(T * 4) * 2.5, ly = 130 + Math.round(b * 0.6 - Math.abs(Math.sin(T * 2)) * 2);
    part(null, () => {
      const ring = [];
      for (let i = 0; i <= 28; i++) {
        const a = i / 28 * TAU;
        ring.push([82 + swing + Math.cos(a) * 17, ly + Math.sin(a) * 13]);
      }
      tube(ring, 5.4, 5.4, RED, { tex: (x, y, a) => (a % 7 < 1.2 ? -0.14 : 0.04) });
      arc(82 + swing, ly, 19, 15, 3.5, 4.7, RED[5]);
      box(76 + Math.round(swing * 0.5), ly - 19, 13, 9, RED, { lo: 0.35, hi: 0.85 });
    }, "#2e0610");
    splash(30, 112, -1, f, 0);
    splash(134, 112, 1, f, 11);
    twinkle(f, 8, 58, 56 + b, "#8fe8ff");
    twinkle(f, 30, 128, 104, "#8fe8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return kayak_spray_skirt_ring_hi;
},
function(){
const english_deerstalker_hat_hi = (() => {
  // 前後につばと耳紐が付く格子探偵帽　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function dot(x, y, r, c, edge) {
    if (edge) ball(x, y, r + 1, r + 1, edge);
    ball(x, y, r, r, c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const TW = ["#241209", "#3c2012", "#5a321a", "#7a4a26", "#9a6736", "#b9884c", "#d6ac6c"];
  const RIB = ["#1c0e0c", "#3a1c14", "#5c2c1c", "#844226", "#aa6034"];
  const tweed = (x, y) => {
    const cx = ((x % 8) + 8) % 8, cy = ((y % 8) + 8) % 8;
    const dx = cx < 4, dy = cy < 4;
    let v = dx && dy ? -0.24 : !dx && !dy ? 0.14 : ((x + y) % 4 < 2 ? -0.2 : 0.1);
    return v + (noise(x * 0.9, y * 0.9) - 0.5) * 0.12;
  };
  function scene(f, T) {
    const w = Math.sin(T * 3), bob = Math.round(Math.sin(T * 2) * 1.6);
    part("crown", () => {
      const dome = spline([[34, 112], [33, 82], [43, 55], [62, 40], [82, 36], [102, 40], [121, 55], [131, 82], [130, 112], [108, 122], [82, 125], [56, 122], [34, 112]], 6);
      poly(dome, (x, y) => {
        const u = (x - 82) / 49, v = (y - 82) / 45;
        const t = 0.66 - u * 0.3 - v * 0.18 - (u * u + v * v) * 0.14;
        return tone(TW, t + tweed(Math.round(x + u * u * u * 8), Math.round(y - v * u * u * 6)), x, y);
      }, { bevel: 0.1 });
      for (const s of [-1, 0, 1]) {
        const seam = spline([[82, 37], [82 + s * 17, 55], [82 + s * 29, 82], [82 + s * 31, 122]]);
        if (!s) continue;
        path(seam, TW[0]);
        for (let i = 2; i < seam.length; i += 3) put(seam[i][0] + 2, seam[i][1], TW[6]);
      }
      path(spline([[35, 106], [56, 115], [82, 118], [108, 115], [129, 106]]), TW[0], 2);
      for (let x = 40; x < 126; x += 5) put(x, 111 + Math.round(7 * Math.sqrt(Math.max(0, 1 - ((x - 82) / 46) ** 2))), TW[6]);
    });
    off(0, 6, () => {
      part("backbill", () => {
        poly(spline([[108, 108], [128, 104], [146, 114], [154, 128], [142, 134], [120, 128], [100, 118], [108, 108]], 6), TW, { lo: 0.15, hi: 0.6, tex: tweed });
        path(spline([[120, 111], [138, 116], [148, 127]]), TW[5]);
      });
      part("frontbill", () => {
        poly(spline([[58, 106], [34, 106], [15, 118], [10, 133], [28, 138], [56, 130], [76, 116], [58, 106]], 6), TW, { lo: 0.4, hi: 0.85, tex: tweed });
        path(spline([[56, 110], [34, 112], [20, 122], [16, 132]]), TW[6]);
        path(spline([[66, 116], [46, 126], [28, 134], [14, 133]]), TW[0], 2);
      });
    });
    for (const s of [-1, 1]) {
      part("flap" + s, () => {
        const X = (x) => 82 + s * x;
        const flap = spline([[X(49), 76], [X(34), 68], [X(20), 62], [X(12), 54], [X(9), 46], [X(17), 46], [X(34), 55], [X(48), 66], [X(49), 76]], 6);
        poly(flap, TW, { lo: s < 0 ? 0.45 : 0.3, hi: s < 0 ? 0.85 : 0.6, tex: tweed });
        path(spline([[X(45), 71], [X(32), 62], [X(18), 54], [X(13), 49]]), TW[6]);
        dot(X(36), 62, 2.6, ["#2a160e", "#6a4022", "#c89458", "#f4d8a0"]);
      });
    }
    const kx = 82, ky = 34;
    for (const s of [-1, 1]) {
      part(null, () => {
        const sway = w * 3 * s;
        tube(spline([[kx, ky + 2], [kx + s * 14, ky - 11 + sway], [kx + s * 27, ky - 7 + sway * 1.4], [kx + s * 20, ky + 3], [kx, ky + 3]]), 3.4, 3.4, RIB);
        tube(spline([[kx, ky + 2], [kx + s * 7, ky + 14], [kx + s * 15 - sway, ky + 24 + Math.abs(sway) * 0.4]]), 3.4, 3, RIB, { tex: (x, y, a, c) => (Math.abs(c) < 0.25 ? 0.2 : 0) });
        const ex = kx + s * 15 - sway, ey = ky + 25 + Math.abs(sway) * 0.4;
        line(ex - 2, ey, ex - 2, ey + 3, RIB[3]); line(ex + 1, ey, ex + 1, ey + 4, RIB[4]);
      });
    }
    part("knot", () => {
      ball(kx, ky + 2, 7, 6, RIB, { spec: RIB[4] });
      arc(kx, ky + 2, 3, 6, -1, 1.2, RIB[0]);
    });
    part("button", () => {
      ball(82, 101, 6, 6, ["#2a160e", "#6a4022", "#a06c34", "#d8a45c", "#fce4b0"], { spec: W });
      put(80, 101, K); put(84, 101, K); line(80, 101, 84, 101, "#3a1c14");
    });
    over(() => {
      const qy = 56 + bob * 2, q = [[134, qy - 16], [136, qy - 22], [142, qy - 24], [148, qy - 21], [149, qy - 15], [145, qy - 10], [141, qy - 6], [141, qy - 1]];
      part(null, () => {
        tube(spline(q), 3, 3, ["#8a4a10", "#d8881c", "#ffc838", "#fff0a0"]);
        ball(141, qy + 8, 3.4, 3.4, ["#8a4a10", "#d8881c", "#ffc838", "#fff0a0"]);
        ball(141, qy + 8, 2.6, 2.6, ["#d8881c", "#ffc838", "#fff0a0"]);
      }, null);
      for (const [ax, ay] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        for (let y = 24; y < 76; y++) for (let x = 128; x < 156; x++) {
          const i = y * S + x;
          if (top[i] && top[i] !== rgb("#4a2410") && !top[i + ax + ay * S]) top[i + ax + ay * S] = rgb("#4a2410");
        }
      }
    });
    twinkle(f, 14, 54, 62, "#ffe0a0");
    twinkle(f, 38, 24, 116, "#ffe0a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return english_deerstalker_hat_hi;
},
function(){
const moroccan_avocado_shake_hi = (() => {
  // 濃厚な若緑にデーツが香る濃密杯　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function lathe(cx, y0, y1, rf, ry, p, o = {}) {
    let R = 0;
    for (let y = y0; y <= y1; y++) R = Math.max(R, rf(y));
    for (let y = Math.floor(y0); y <= y1 + ry; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        let r = rf(clamp(y, y0, y1)), u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const ys = y - ry * Math.sqrt(1 - u * u);
        if (ys < y0 - 0.5 || ys > y1 + 0.5) continue;
        r = rf(clamp(ys, y0, y1)); u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const k = Math.sqrt(1 - u * u);
        let t = Math.max(0, -0.66 * u + 0.66 * k) * 0.82 + 0.1;
        if (u > 0.78) t += 0.18;
        if (o.tex) t += o.tex(x, ys, u);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, p, o = {}) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        let t = 0.56 - u * 0.24 - v * 0.26;
        if (o.tex) t += o.tex(x, y);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function sweep(x0, y0, x1, y1, pos, width, amt = 0.5) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const b = x - x0 + (y - y0) * 0.6 - pos, i = y * S + x;
        if (b >= 0 && b < width && g[i]) g[i] = mix(g[i], 0xffffffff, b < 2 || b > width - 3 ? amt * 0.5 : amt);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const AV = ["#3e6420", "#5c8c28", "#80ac32", "#a6ca48", "#c8e06a", "#e4f094", "#f8fcc4"];
  const NUT = ["#3a1a0a", "#62300f", "#8c4c18", "#b46e28", "#d89846", "#f4c474"];
  const DATE = ["#1e0806", "#401208", "#661e0c", "#8c3414", "#b45424", "#dc8444"];
  const rOut = (y) => 44 - (y - 36) * 0.135;
  function walnut(x, y, r, rot) {
    ball(x, y, r, r * 0.86, NUT, { rot, tex: (a, b) => Math.sin((a - x) * 1.1 + Math.sin((b - y) * 0.9) * 2) * 0.14 });
    const c = Math.cos(rot), s = Math.sin(rot);
    path(spline([[x - c * r, y - s * r], [x - s * 2, y + c * 2], [x, y], [x + s * 2, y - c * 2], [x + c * r, y + s * r]]), NUT[1], 2);
    arc(x - 2, y - 2, r * 0.5, r * 0.4, 3.4, 5.2, NUT[5]);
  }
  function date(x, y, rx, ry, rot) {
    ball(x, y, rx, ry, DATE, { rot, spec: "#ffc890", tex: (a, b) => (noise(a * 0.3, b * 1.1) - 0.5) * 0.45 });
  }
  function scene(f, T) {
    part("glassback", () => {
      lathe(82, 36, 140, rOut, 11, ["#8cabc8", "#aecbe0", "#cfe4f0", "#e9f6fc", "#ffffff"]);
      disc(82, 36, rOut(36), 11, ["#7896b6", "#a8c4da", "#d4e8f4"]);
    });
    part("shake", () => {
      lathe(82, 46, 131, (y) => rOut(y) - 4, 10, AV, { tex: (x, y) => Math.sin((y + Math.sin(x * 0.11) * 4) * 0.19) * 0.13 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.12 - (y > 108 ? 0.12 : 0) });
      disc(82, 46, rOut(46) - 4, 9, AV, { tex: (x, y) => 0.22 + (noise(x * 0.18, y * 0.35) - 0.5) * 0.35 });
    }, "#2c4a1c");
    for (let i = 0; i < 2; i++) {
      const base = 70 + i * 30;
      const r = rOut(base) - 6;
      for (let x = 82 - r; x <= 82 + r; x++) {
        const u = (x - 82) / r;
        const y = Math.round(base + 9 * Math.sqrt(1 - u * u) + Math.sin(u * 5 + T + i * 2) * 3);
        put(x, y, i ? AV[2] : AV[5]); put(x, y + 1, i ? AV[1] : AV[4]);
      }
    }
    for (let i = 0; i < 9; i++) {
      const p = ((f + i * 11) % 48) / 48, x = 54 + hash(i, 1) * 56, y = 124 - p * 66;
      put(x, y, AV[6]); if (i % 3 === 0) { put(x + 1, y, AV[5]); put(x, y - 1, AV[6]); }
    }
    part("foot", () => {
      lathe(82, 134, 142, (y) => rOut(y), 11, ["#6a8cb0", "#98bcd6", "#c6e0ee", "#f0faff"]);
      arc(82, 134, rOut(134) - 1, 11, 0.1, 3.04, "#ffffff");
    }, "#35506e");
    const j = (i) => Math.round(Math.sin(T * 2 + i * 2.1) * 1.4);
    part("rimback", () => { arc(82, 36, rOut(36), 11, 3.14, TAU, "#dff0fa", 2); }, null);
    off(0, j(0), () => part("n1", () => walnut(64, 36, 13, -0.4), "#2a1006"));
    off(0, j(1), () => part("d1", () => date(99, 34, 14, 9, 0.5), "#160402"));
    off(0, j(2), () => part("n2", () => walnut(83, 29, 14, 0.3), "#2a1006"));
    off(0, j(3), () => part("d2", () => { date(75, 46, 11, 7, -0.3); date(104, 45, 8, 6, -0.6); }, "#160402"));
    off(0, j(4), () => part("n3", () => walnut(92, 45, 9, 1.1), "#2a1006"));
    part("leaf", () => {
      poly(spline([[88, 22], [96, 12], [112, 9], [108, 20], [97, 25], [88, 22]], 6), ["#14502c", "#228040", "#44b050", "#98e070"], { lo: 0.3, hi: 0.8 });
      line(90, 21, 107, 12, "#b4f090");
    });
    for (let i = 0; i < 26; i++) {
      const x = 48 + hash(i, 8) * 68, y = 42 + hash(9, i) * 12;
      put(x, y, i % 3 ? "#f4d8a0" : "#8c4c18"); put(x + 1, y, i % 3 ? "#d8a860" : "#62300f");
    }
    part("rimfront", () => {
      arc(82, 36, rOut(36), 11, 0, Math.PI, "#f4fcff", 2);
      arc(82, 38, rOut(38), 11, 0.15, 2.99, "#8cb0cc");
    }, null);
    for (let y = 56; y < 126; y++) {
      const x = Math.round(82 - rOut(y) + 6);
      put(x, y + 4, "#f4fcff"); put(x + 1, y + 4, "#f4fcff"); put(x + 2, y + 4, "#d8f0c0");
      if (y < 100) put(Math.round(82 + rOut(y) - 8), y + 4, "#e8f8d8");
    }
    const drip = ((f % 48) / 48);
    ball(108, 62 + drip * 62, 1.8, 2.6, ["#8cb0cc", "#dff4ff", "#ffffff"]);
    sweep(40, 48, 124, 140, f * 4 - 40, 7, 0.3);
    twinkle(f, 10, 52, 62, "#e4f094");
    twinkle(f, 32, 112, 100, "#e4f094");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return moroccan_avocado_shake_hi;
},
function(){
const magnetic_robot_dressup_hi = (() => {
  // 磁石部品を付け替えるブリキ箱ロボ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, p, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function dot(x, y, r, c, edge) {
    if (edge) ball(x, y, r + 1, r + 1, edge);
    ball(x, y, r, r, c);
  }
  function sweep(x0, y0, x1, y1, pos, width, amt = 0.5) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const b = x - x0 + (y - y0) * 0.6 - pos, i = y * S + x;
        if (b >= 0 && b < width && g[i]) g[i] = mix(g[i], 0xffffffff, b < 2 || b > width - 3 ? amt * 0.5 : amt);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const TIN = ["#132a66", "#1d429a", "#2c64c8", "#4a90e6", "#80bcf8", "#c4e4ff"];
  const BOARD = ["#9cc4e4", "#bcdcf2", "#d6ecfa", "#eaf7ff", "#ffffff"];
  const STEEL = ["#3c425c", "#626a86", "#8e97b2", "#bcc4da", "#e4e9f6", "#ffffff"];
  const RED = ["#6c1018", "#a41c22", "#da3430", "#f8644c", "#ffb098"];
  const YEL = ["#8a4c0c", "#c47c10", "#f0ac1c", "#ffd444", "#fff4a8"];
  const GRN = ["#0f4a2c", "#1a7a3e", "#2cac50", "#66d670", "#c0f8b0"];
  const PNK = ["#7c1c4c", "#b83470", "#e85c94", "#ff94bc", "#ffd4e4"];
  const rr = (x, y, w, h, r, p, o) => poly([[x + r, y], [x + w - r, y], [x + w - 1, y + 1], [x + w, y + r], [x + w, y + h - r], [x + w - 1, y + h - 1], [x + w - r, y + h], [x + r, y + h], [x + 1, y + h - 1], [x, y + h - r], [x, y + r], [x + 1, y + 1]], p, o);
  function heart(x, y) {
    ball(x - 4, y - 2, 5, 5, PNK, { spec: W }); ball(x + 4, y - 2, 5, 5, PNK);
    poly([[x - 9, y - 1], [x + 9, y - 1], [x, y + 9]], PNK, { lo: 0.35, hi: 0.7, bevel: 0 });
  }
  function scene(f, T) {
    part("tin", () => {
      rr(12, 16, 102, 132, 9, TIN, { lo: 0.25, hi: 0.75, bevel: 0.3 });
    });
    part("board", () => {
      rr(19, 23, 88, 118, 6, BOARD, { lo: 0.25, hi: 0.85, bevel: -0.3 });
      for (let y = 30; y < 138; y += 12) for (let x = 26; x < 104; x += 12) { put(x, y, "#9cc4e4"); put(x + 1, y, "#9cc4e4"); }
      for (let i = 0; i < 24; i++) line(24 + i, 62 - i, 24 + i, 66 - i, "#ffffff");
      for (const [x, y] of [[23, 27], [103, 27], [23, 137], [103, 137]]) dot(x, y, 2, STEEL);
    }, "#10204c");
    const ph = Math.floor(f / 24), t = f % 24;
    const pop = t < 3 ? -5 + t * 2 : 0;
    part("limbs", () => {
      for (const s of [-1, 1]) {
        const x = 63 + s * 14;
        tube([[x, 108], [x, 125]], 5, 5, STEEL, { tex: (a, b) => (b % 4 < 1 ? -0.25 : 0.04) });
        rr(x - 11, 123, 21, 11, 4, RED, { lo: 0.3, hi: 0.85 });
        line(x - 8, 125, x - 2, 125, RED[4], 2);
      }
    });
    for (const s of [-1, 1]) {
      const raise = (ph ? (s < 0 ? 1 : 0) : (s > 0 ? 1 : 0)) * 14;
      part("arm" + s + ph, () => {
        const x = 63 + s * 22;
        const pts = spline([[x, 82], [x + s * 11, 88 - raise * 0.4], [x + s * 14, 100 - raise * 1.5]]);
        tube(pts, 4.6, 4.6, GRN, { tex: (a, b, l) => (l % 5 < 1.4 ? -0.2 : 0.05) });
        const hx = x + s * 14, hy = 104 - raise * 1.5 - (raise ? 4 : 0);
        ball(hx, hy, 7, 7, RED, { spec: W });
        poly([[hx - 2, hy + (raise ? -8 : 8)], [hx + 2, hy + (raise ? -8 : 8)], [hx + 1, hy], [hx - 1, hy]], BOARD, { bevel: 0 });
      });
    }
    part("torso", () => {
      rr(41, 76, 44, 36, 7, YEL, { lo: 0.25, hi: 0.85, bevel: 0.25 });
      rr(48, 82, 30, 15, 3, ["#0c1a30", "#16304c", "#24486a"], { bevel: 0 });
      for (let i = 0; i < 4; i++) dot(50 + i * 9, 105, 2.4, i % 2 ? RED : TIN);
    });
    for (let i = 0; i < 7; i++) {
      const h = 2 + Math.round((Math.sin(T * 4 + i * 1.4) * 0.5 + 0.5) * 8);
      rect(51 + i * 4, 94 - h, 2, h, i % 3 === 0 ? "#80f8c0" : "#44d890");
    }
    part("neck", () => { box(56, 70, 14, 7, STEEL, { lo: 0.3, hi: 0.7 }); line(56, 73, 69, 73, STEEL[1]); });
    part("head", () => {
      rr(36, 40, 54, 32, 8, STEEL, { lo: 0.3, hi: 0.85, bevel: 0.25 });
      for (const x of [35, 91]) ball(x, 56, 5, 8, RED, { spec: W });
      dot(42, 45, 1.4, STEEL); dot(84, 45, 1.4, STEEL);
      for (let i = 0; i < 5; i++) line(53 + i * 5, 66, 53 + i * 5, 69, STEEL[0], 2);
    });
    const wob = Math.round(Math.sin(T * 4) * 3);
    part(null, () => {
      tube(spline([[63, 41], [63 + wob * 0.4, 35], [63 + wob, 31]]), 1.8, 1.8, STEEL);
      ball(63 + wob, 29, 5.6, 5.6, ph ? YEL : RED, { spec: W });
    });
    part("eyes" + ph + (t < 3 ? t : 3), () => {
      for (const s of [-1, 1]) {
        const x = 63 + s * 13, y = 55 + pop;
        if (ph) {
          rr(x - 9, y - 8, 18, 16, 3, GRN, { lo: 0.4, hi: 0.85 });
          rect(x - 5, y - 4, 10, 9, "#062c18");
          rect(x - 3, y - 2, 6, 3, "#80ffa8"); rect(x - 3, y - 2, 2, 2, W);
        } else {
          ball(x, y, 10, 10, STEEL);
          ball(x, y, 7, 7, ["#ffffff", "#f4f8ff"]);
          ball(x, y + 1, 4.6, 4.6, ["#0a1440", "#1c3c90", "#3c78d0"]);
          rect(x - 3, y - 2, 2, 2, W); put(x + 2, y + 3, "#a0d0ff");
        }
      }
    }, "#1c1c34");
    const swap = [ph ? 0 : 1, ph];
    part("tray", () => { rr(118, 20, 33, 124, 8, TIN, { lo: 0.15, hi: 0.55 }); }, "#10204c");
    const bob = (i) => Math.round(Math.sin(T * 2 + i * 1.9) * 2);
    off(0, bob(0), () => part("t0" + swap[1], () => {
      if (ph) { for (const s of [-1, 1]) { ball(134 + s * 7, 40, 7, 7, STEEL); ball(134 + s * 7, 40, 4.5, 4.5, ["#ffffff", "#f4f8ff"]); ball(134 + s * 7, 41, 2.6, 2.6, ["#0a1440", "#3c78d0"]); } }
      else { rr(122, 31, 25, 17, 4, GRN, { lo: 0.4, hi: 0.85 }); for (const x of [125, 137]) { rect(x, 37, 7, 6, "#062c18"); rect(x + 2, 38, 3, 2, "#80ffa8"); } }
    }));
    off(0, bob(1), () => part("t1", () => heart(134, 72)));
    off(0, bob(2), () => part("t2", () => {
      tube([[124, 110], [138, 96]], 4.4, 4.4, GRN, { tex: (a, b, l) => (l % 5 < 1.4 ? -0.2 : 0.05) });
      ball(141, 93, 6, 6, RED, { spec: W });
    }));
    off(0, bob(3), () => part("t3", () => {
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ball(134 + Math.cos(a) * 8, 126 + Math.sin(a) * 8, 3, 3, YEL); }
      ball(134, 126, 8, 8, YEL, { spec: W }); ball(134, 126, 3, 3, TIN);
    }));
    if (t < 9) { spark(50, 46, Math.max(0, 5 - Math.abs(t - 4)), "#80e8ff"); spark(78, 62, Math.max(0, 4 - Math.abs(t - 6)), "#ffe66d"); }
    sweep(20, 24, 106, 140, f * 6 - 60, 8, 0.22);
    twinkle(f, 14, 104, 32, "#80e8ff");
    twinkle(f, 36, 30, 118, "#ffe66d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return magnetic_robot_dressup_hi;
},
function(){
const bamboo_hanging_flower_basket_hi = (() => {
  // 編み目が優美な竹細工の掛け花入れ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function lathe(cx, y0, y1, rf, ry, p, o = {}) {
    let R = 0;
    for (let y = y0; y <= y1; y++) R = Math.max(R, rf(y));
    for (let y = Math.floor(y0); y <= y1 + ry; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        let r = rf(clamp(y, y0, y1)), u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const ys = y - ry * Math.sqrt(1 - u * u);
        if (ys < y0 - 0.5 || ys > y1 + 0.5) continue;
        r = rf(clamp(ys, y0, y1)); u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const k = Math.sqrt(1 - u * u);
        let t = Math.max(0, -0.66 * u + 0.66 * k) * 0.82 + 0.1;
        if (u > 0.78) t += 0.18;
        if (o.tex) t += o.tex(x, ys, u);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, p, o = {}) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        let t = 0.56 - u * 0.24 - v * 0.26;
        if (o.tex) t += o.tex(x, y);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function dot(x, y, r, c, edge) {
    if (edge) ball(x, y, r + 1, r + 1, edge);
    ball(x, y, r, r, c);
  }
  function sweep(x0, y0, x1, y1, pos, width, amt = 0.5) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const b = x - x0 + (y - y0) * 0.6 - pos, i = y * S + x;
        if (b >= 0 && b < width && g[i]) g[i] = mix(g[i], 0xffffffff, b < 2 || b > width - 3 ? amt * 0.5 : amt);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const BAM = ["#381606", "#60290a", "#8c4610", "#b4681a", "#d68e2c", "#f0b64e", "#ffdc8c"];
  const RED = ["#4c0618", "#80101e", "#b81a22", "#e23428", "#fc6040", "#ffa478"];
  const LF = ["#0c2c22", "#14462a", "#20642e", "#368834", "#62ae3e", "#a8dc62"];
  const weave = (cx) => (x, y) => {
    const u = x - cx, row = Math.floor((y + u * u * 0.004) / 5), col = Math.floor((u + 200) / 7);
    const over = (row + col) % 2 === 0;
    const fy = ((y + u * u * 0.004) % 5 + 5) % 5, fx = ((u + 200) % 7 + 7) % 7;
    if (over) return fy < 1 ? -0.42 : fy < 2 ? 0.2 : fy > 4 ? -0.18 : 0.06;
    return fx < 1.2 ? -0.42 : fx < 2.4 ? 0.14 : fx > 5.6 ? -0.2 : -0.08;
  };
  function petal(x, y, rx, ry, rot, k) {
    ball(x, y, rx, ry, RED, { rot, tex: (a, b) => k + Math.sin(Math.atan2(b - 40, a - 98) * 16) * 0.05 });
  }
  function leaf(pts, rib) {
    poly(spline(pts, 6), LF, { lo: 0.2, hi: 0.72 });
    const r = spline(rib);
    path(r, LF[4]);
    for (let i = 4; i < r.length - 3; i += 4) {
      const [x, y] = r[i];
      line(x, y, x + 4, y - 4, LF[3]); line(x, y, x + 2, y + 5, LF[3]);
    }
  }
  function scene(f, T) {
    part("loop", () => {
      tube(spline([[76, 52], [73, 34], [75, 18], [82, 13], [89, 18], [91, 34], [88, 52]]), 4, 4, BAM, { tex: (x, y, a) => (a % 6 < 1.4 ? -0.3 : 0.05) });
      dot(82, 12, 3.2, ["#1c1a28", "#50485e", "#9a92a8", "#e8e4f0"]);
    });
    part("lower", () => {
      ball(79, 111, 45, 36, BAM, { tex: weave(79) });
    });
    part("neck", () => {
      lathe(79, 66, 80, (y) => 19 + (y > 74 ? (y - 74) * 1.2 : 0) + (y < 70 ? (70 - y) : 0), 6, BAM, { tex: weave(79) });
    });
    part("upper", () => {
      ball(80, 60, 27, 17, BAM, { tex: weave(80) });
    });
    part("bands", () => {
      tube(spline([[60, 75], [70, 80], [80, 81], [90, 80], [100, 75]]), 3, 3, BAM, { tex: (x, y, a) => ((a + y) % 5 < 1.5 ? -0.35 : 0.14) });
      for (const s of [-1, 1]) tube(spline([[82, 82], [82 + s * 8, 92], [82 + s * 7, 101]]), 2, 1.6, ["#4c0618", "#b81a22", "#fc6040"]);
      ball(81, 81, 4, 3.4, RED, { spec: "#ffd4c0" });
      tube(spline([[36, 122], [52, 136], [79, 143], [106, 136], [122, 122]]), 3.2, 3.2, BAM, { tex: (x, y, a) => (a % 8 < 2 ? -0.3 : 0.1) });
    });
    part("mouth", () => {
      disc(80, 46, 23, 8, BAM, { tex: () => 0.1 });
      disc(80, 46, 17, 5, "#22100a");
      arc(80, 46, 23, 8, 0, Math.PI, BAM[6], 2);
    });
    part("stems", () => {
      tube(spline([[80, 48], [86, 40], [96, 40]]), 2.4, 2.4, ["#2a1a0a", "#5c3a14", "#8c6424"]);
      tube(spline([[78, 48], [68, 34], [58, 28], [54, 22]]), 2, 1.2, ["#2a1a0a", "#5c3a14", "#8c6424"]);
      ball(54, 21, 4, 6, RED, { rot: -0.4, spec: "#ffd4c0" });
      poly([[50, 25], [54, 24], [58, 26], [54, 29]], LF, { bevel: 0 });
    });
    const tw = Math.round(Math.sin(T * 2 + 1) * 1.4);
    off(tw, 0, () => part("leafL", () => leaf([[80, 44], [66, 33], [46, 35], [30, 48], [48, 52], [66, 52], [80, 44]], [[78, 45], [60, 43], [44, 45], [33, 48]]), "#06180f"));
    off(0, tw, () => part("leafR", () => leaf([[106, 46], [120, 40], [136, 46], [146, 62], [130, 62], [114, 56], [106, 46]], [[108, 47], [122, 50], [134, 55], [143, 60]]), "#06180f"));
    part("bloom", () => {
      const c = [[86, 30, -0.9], [103, 24, 0.2], [117, 36, 1.2], [111, 52, 2.3], [91, 49, 3.8]];
      c.forEach(([x, y, r], i) => part(null, () => petal(x, y, 16, 14, r, i < 2 ? 0.08 : -0.04), "#40040f"));
      for (const [x, y, rx, ry, r] of [[92, 34, 10, 9, -0.8], [108, 34, 10, 9, 0.8], [106, 46, 10, 8, 2.4], [93, 44, 9, 8, 3.8]]) part(null, () => petal(x, y, rx, ry, r, 0.1), "#6c0a18");
      part(null, () => {
        ball(100, 39, 8, 7, ["#8c5408", "#d89410", "#ffc82c", "#ffee8c"]);
        for (let i = 0; i < 22; i++) {
          const a = i * 2.4, r = Math.sqrt(i / 22) * 6.5, x = 100 + Math.cos(a) * r, y = 38 + Math.sin(a) * r * 0.85;
          put(x, y, "#fffbd0"); put(x, y + 1, "#c47c08");
        }
      }, "#6c0a18");
    }, "#40040f");
    const sway = Math.sin(T) * 3.4;
    for (let y = 16; y < S - 2; y++) {
      const d = Math.round(sway * clamp((y - 16) / 132));
      if (!d) continue;
      const row = fb.slice(y * S + 4, y * S + S - 4);
      fb.fill(0, y * S, y * S + S);
      fb.set(row, y * S + 4 + d);
    }
    sweep(34, 50, 124, 145, ((f * 4) % 192) - 30, 7, 0.28);
    twinkle(f, 4, 56, 100, "#ffe0a0");
    twinkle(f, 20, 44, 42, "#c8f890");
    twinkle(f, 34, 112, 30, "#ffb098");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return bamboo_hanging_flower_basket_hi;
}
]);
