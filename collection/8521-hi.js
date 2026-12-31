window.pixelBatch("8521-hi",[
function(){
const gui_boss_phase_gems_hi = (() => {
  // 強敵の残り段階を示す三連の紅玉マークUI　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(T(x)), Math.round(T(y)), hx(c)); }
  function rect(x, y, w, h, c) {
    const col = hx(c);
    const x0 = Math.round(T(x)), y0 = Math.round(T(y)), x1 = Math.max(x0 + 1, Math.round(T(x + w))), y1 = Math.max(y0 + 1, Math.round(T(y + h)));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) put(i, j, col);
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(p) * rx, cy + Math.sin(p) * ry, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, c, w);
    }
  }
  function round(x, y, w, h, r) {
    const p = [];
    [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]].forEach(c => {
      for (let i = 0; i <= 4; i++) { const a = (c[2] + i / 4) * TAU / 4; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  Z = 0.955;
  const IRON = R(["#0c0e18", "#1c2030", "#30364a", "#4c546c", "#747e98", "#b0bcd4"], (x, y) => TX.brush(x, y) * 0.6 + TX.speck(x, y) * 0.7, 1);
  const PIT = R(["#040408", "#0e0c18", "#1c1828"], TX.stone);
  const RUBY = ["#2c0008", "#5c0414", "#94081c", "#c41424", "#ec2c34", "#ff6460", "#ffac98", "#ffe4d8"];
  const TRIM = R(["#5c3404", "#946010", "#c89420", "#f4c844", "#ffec98"], TX.brush, 1.4);
  function art(f, a) {
    layer("plate", () => {
      part(() => poly([[10, 62], [24, 46], [140, 46], [154, 62], [162, 82], [154, 102], [140, 118], [24, 118], [10, 102], [2, 82]].map(p => [82 + (p[0] - 82) * 0.93, p[1]]), IRON, { t: 0.5, gy: 0.5, bev: 0.3 }), "#04040c");
      part(() => poly(round(17, 57, 130, 50, 10), TRIM, { t: 0.52, bev: 0.3 }), "#14080a");
      part(() => poly(round(20, 60, 124, 44, 8), IRON, { t: 0.34, bev: -0.24 }), "#04040c");
      for (const x of [42, 82, 122]) part(() => poly([[x, 54], [x + 21, 82], [x, 110], [x - 21, 82]], PIT, { t: 0.4, bev: -0.4 }), "#747e98");
      for (const [x, y] of [[28, 51], [62, 51], [102, 51], [136, 51], [28, 113], [62, 113], [102, 113], [136, 113], [13, 82], [151, 82]]) {
        part(() => { dot(x, y, 3.2, IRON); px(x - 1, y - 1, "#e8f0ff"); }, "#04040c");
      }
      // 上下の角飾り
      for (const [y, d] of [[46, -1], [118, 1]]) part(() => {
        poly([[66, y], [74, y + d * 6], [82, y + d * 16], [90, y + d * 6], [98, y], [82, y - d * 2]], TRIM, { t: 0.56, gx: 0.5, bev: 0.24 });
        dot(82, y + d * 5, 3, R([RUBY[1], RUBY[3], RUBY[5], RUBY[6]]));
      }, "#2c1402");
    }, "#04040c");
    const blink = 0.5 - 0.5 * Math.cos(a * 3);
    const gem = (x, level) => {
      const col = i => RUBY[Math.max(0, Math.min(7, i + level))];
      const O = [[x, 58], [x + 18, 82], [x, 106], [x - 18, 82]], I = [[x, 68], [x + 9, 82], [x, 96], [x - 9, 82]];
      part(() => {
        const tones = [5, 2, 1, 3];
        for (let k = 0; k < 4; k++) {
          const n = (k + 1) % 4, prev = (k + 3) % 4;
          const q = k === 0 ? [O[0], O[1], I[1], I[0]] : k === 1 ? [O[1], O[2], I[2], I[1]] : k === 2 ? [O[2], O[3], I[3], I[2]] : [O[3], O[0], I[0], I[3]];
          const tone = [4, 1, 2, 5][k];
          poly(q, col(tone));
        }
        poly(I, R([col(2), col(3), col(4), col(5)]), { t: 0.5, gx: 0.6, gy: -0.5, bev: 0 });
        for (let k = 0; k < 4; k++) line(O[k][0], O[k][1], I[k][0], I[k][1], col(k === 1 || k === 2 ? 3 : 6), 1);
        for (let k = 0; k < 4; k++) line(I[k][0], I[k][1], I[(k + 1) % 4][0], I[(k + 1) % 4][1], col(k === 0 ? 4 : k === 3 ? 6 : 3), 1);
        line(x - 13, 80, x - 2, 65, col(7), 2);
        line(x - 3, 77, x - 6, 81, col(7), 2);
        line(x + 4, 96, x + 12, 85, col(4), 1);
      }, col(0));
    };
    gem(42, 0); gem(82, 0);
    gem(122, blink > 0.8 ? 2 : blink > 0.45 ? 1 : 0);
    // 残り二つの石に順に光が走る
    [42, 82].forEach((x, k) => {
      const t = (f - k * 8 - 4 + 48) % 48;
      if (t < 9) for (let d = -14; d <= 14; d++) {
        const xx = x - 14 + t * 3.5 + d * 0.45, yy = 82 - d;
        if (Math.abs(xx - x) / 17 + Math.abs(yy - 82) / 23 < 0.92) rect(xx, yy, 2, 1, "#ffe4d8");
      }
    });
    if (blink > 0.45) {
      const r = 3 + blink * 5;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const x = 122 + sx * 15, y = 82 + sy * 20;
        line(x, y, x + sx * r, y + sy * r, "#ff5048", 2);
      }
      arc(122, 82, 24, 30, -0.5, 0.5, "#ff3830", 2);
    }
    if (blink > 0.7) star(116, 72, Math.round((blink - 0.6) * 26), "#ff9080");
    // 鉄枠を流れる反射
    const s = f * 4 - 16;
    for (let y = 48; y < 57; y++) {
      const x = s + (57 - y);
      if (x > 24 && x < 138) rect(x, y, 3, 1, "#b0bcd4");
    }
  }

  return render;
})();
return gui_boss_phase_gems_hi;
},
function(){
const veh_airport_pushback_tug_hi = (() => {
  // 旅客機を押し出す黄色いプッシュバック車　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const col = hx(c);
    const x0 = Math.round(T(x)), y0 = Math.round(T(y)), x1 = Math.max(x0 + 1, Math.round(T(x + w))), y1 = Math.max(y0 + 1, Math.round(T(y + h)));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) put(i, j, col);
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function tube(p, r0, r1, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]); r0 *= Z; r1 *= Z;
    const len = [0];
    for (let i = 1; i < p.length; i++) len[i] = len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const total = len[p.length - 1] || 1, list = [], along = o.tex ? {} : null;
    for (let s = 0; s + 1 < p.length; s++) {
      const x0 = p[s][0], y0 = p[s][1], dx = p[s + 1][0] - x0, dy = p[s + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const E = Math.max(r0, r1) + 1;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - E)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + E); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - E)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + E); x++) {
          let k = ((x - x0) * dx + (y - y0) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const at = (len[s] + k * (len[s + 1] - len[s])) / total, r = r0 + (r1 - r0) * at;
          const ex = x - x0 - k * dx, ey = y - y0 - k * dy, d = (ex * ex + ey * ey) / (r * r);
          const i = y * S + x;
          if (d > 1.04 || (mask[i] && dist[i] <= d)) continue;
          if (!mask[i]) { mask[i] = 1; list.push(i); }
          dist[i] = d; nxs[i] = ex / r; nys[i] = ey / r;
          if (along) along[i] = at * total;
        }
      }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      mask[i] = 0;
      if (flat) { put(x, y, flat); continue; }
      const nx = nxs[i], ny = nys[i], l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(Math.max(0, 1 - dist[i]));
      let t = 0.2 + 0.72 * Math.max(-0.1, l);
      if (ny > 0.3 && dist[i] > 0.65) t += 0.1;
      if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
      if (along) t += o.tex(along[i], dist[i]);
      put(x, y, shade(m, t, x, y));
    }
  }
  function cyl(cx, y0, y1, rx, ry, m, o) {
    o = o || {};
    const rb = (o.rb === undefined ? rx : o.rb) * Z, bulge = (o.bulge || 0) * Z;
    cx = T(cx); y0 = T(y0); y1 = T(y1); rx *= Z; ry *= Z;
    const E = Math.max(rx, rb) + bulge + 1;
    for (let x = Math.floor(cx - E); x <= cx + E; x++) {
      for (let y = Math.floor(y0 - (o.cap ? ry : 0)); y <= y1 + ry + 1; y++) {
        const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0 || 1)));
        const w = rx + (rb - rx) * k + bulge * Math.sin(Math.PI * k), u = (x - cx) / w;
        if (u < -1 || u > 1) continue;
        const q = Math.sqrt(1 - u * u);
        if (y > y1 + ry * q || y < y0 - (o.cap ? ry * q : 0)) continue;
        const l = -0.6 * u + 0.8 * q;
        let t = 0.14 + 0.72 * Math.max(0, l);
        if (u > 0.84) t += 0.14;
        if (m.spec && l > 0.95) t += (l - 0.95) * 8 * m.spec;
        put(x, y, shade(m, t, x, y, Math.round(Math.asin(u) * w), Math.round(y - ry * q)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(p) * rx, cy + Math.sin(p) * ry, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, c, w);
    }
  }
  function round(x, y, w, h, r) {
    const p = [];
    [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]].forEach(c => {
      for (let i = 0; i <= 4; i++) { const a = (c[2] + i / 4) * TAU / 4; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, Math.round(Math.sin((t + 1) / 13 * Math.PI) * (r || 6)), c);
  }
  function puff(cx, cy, r) {
    cx = T(cx); cy = T(cy); r *= Z;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      if (x > 2 && y > 2 && x < S - 3 && y < S - 3 && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) { mist[y * S + x] = 1; misted = true; }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  Z = 0.92;
  const YEL = R(["#6c3c04", "#a46404", "#d89408", "#f8c010", "#ffe040", "#fff8b0"], TX.soft, 1.2);
  const DARK = R(["#0c0c14", "#1c1c28", "#303040", "#4c4c60", "#747488"], TX.grit, 0.6);
  const STEEL = R(["#2c3044", "#4c546c", "#7c86a0", "#b4bcd0", "#eef2fc"], TX.brush, 1.2);
  const GLASS = R(["#0c2040", "#18406c", "#2c6ca4", "#5ca4d8", "#b4e4ff"], TX.none, 1);
  const BLUE = R(["#08207c", "#1048c8", "#2880f8", "#70c0ff", "#e0f8ff"], TX.none, 1);
  function art(f, a) {
    const wheel = (x, y, r) => {
      part(() => dot(x, y, r, DARK), "#04040a");
      for (let k = 0; k < 20; k++) {
        const q = k * TAU / 20 + f * TAU / 80;
        line(x + Math.cos(q) * (r - 4), y + Math.sin(q) * (r - 4), x + Math.cos(q + 0.12) * (r - 0.5), y + Math.sin(q + 0.12) * (r - 0.5), "#04040a", 2);
      }
      part(() => {
        dot(x, y, r * 0.54, STEEL);
        dot(x, y, r * 0.36, "#2c3044");
        for (let k = 0; k < 4; k++) {
          const q = k * TAU / 4 + f * TAU / 48;
          line(x, y, x + Math.cos(q) * r * 0.42, y + Math.sin(q) * r * 0.42, "#b4bcd0", 3);
          dot(x + Math.cos(q + 0.785) * r * 0.44, y + Math.sin(q + 0.785) * r * 0.44, 1.4, "#eef2fc");
        }
        dot(x, y, r * 0.17, YEL);
      }, "#0c0c14");
    };
    const shake = (f % 4 < 2) ? 0 : 1;
    // 牽引バー
    part(() => {
      tube([[42, 112], [12, 126]], 3.6, 3.6, STEEL);
      arc(10, 128, 5, 5, 0, TAU, "#b4bcd0", 3);
      tube([[24, 118], [26, 123]], 3, 3, DARK);
    }, "#0c0c18");
    part(() => { dot(20, 133, 5, DARK); dot(20, 133, 2, STEEL); }, "#04040a");
    layer("body", () => {
      // 運転室
      part(() => poly([[86, 90], [92, 56], [100, 50], [134, 50], [140, 56], [144, 90]], YEL, { t: 0.6 }), "#3c2002");
      part(() => poly([[94, 82], [98, 60], [103, 56], [114, 56], [114, 82]], GLASS, { t: 0.5, gx: 0.3, gy: 0.5 }), "#2c1802");
      part(() => poly([[119, 56], [132, 56], [136, 60], [137, 82], [119, 82]], GLASS, { t: 0.38, gx: 0.3, gy: 0.5 }), "#2c1802");
      line(99, 76, 109, 59, "#b4e4ff", 3); line(105, 77, 111, 68, "#5ca4d8", 2); line(123, 74, 130, 61, "#5ca4d8", 2);
      part(() => poly(round(89, 46, 55, 8, 3), YEL, { t: 0.72, bev: 0.26 }), "#3c2002");
      // 低い車体
      part(() => poly([[34, 98], [42, 88], [146, 86], [155, 96], [156, 124], [148, 130], [38, 130], [32, 122]], YEL, { t: 0.54, gy: 0.46, bev: 0.24 }), "#3c2002");
      part(() => poly([[36, 97], [43, 89], [86, 88], [86, 98]], YEL, { t: 0.8, gy: 0.2 }), "#a46404");
      for (let x = 48; x < 80; x += 6) line(x, 92, x + 5, 91, "#6c3c04", 2);
      // 黒黄の警戒帯
      part(() => { for (let x = 36; x < 154; x++) for (let y = 116; y < 124; y++) rect(x, y, 1, 1, ((x + y) % 14 < 7) ? (y < 118 ? "#4c4c60" : "#1c1c28") : (y < 118 ? "#fff8b0" : "#f8c010")); }, "#3c2002");
      line(42, 101, 148, 100, "#fff8b0", 2); line(86, 92, 86, 114, "#a46404", 1); line(120, 92, 120, 114, "#a46404", 1);
      for (const x of [92, 126]) { line(x, 104, x + 8, 104, "#6c3c04", 2); }
      part(() => poly(round(34, 101, 10, 9, 2), R(["#c87810", "#ffd040", "#fffcd0", "#ffffff"])), "#3c2002");
      part(() => poly(round(147, 101, 7, 9, 2), R(["#6c0810", "#c81820", "#ff6050"])), "#3c2002");
      for (const x of [62, 128]) part(() => ell(x, 130, 24, 22, DARK), "#3c2002");
    }, "#1c0e02", 0, shake);
    wheel(62, 133, 19);
    wheel(128, 133, 19);
    layer("fender", () => {
      for (const x of [62, 128]) part(() => tube(spline([[x - 24, 129], [x - 18, 115], [x, 109], [x + 18, 115], [x + 24, 129]], 6), 3.6, 3.6, DARK), "#04040a");
    }, "", 0, shake);
    // 青い回転灯
    part(() => cyl(66, 82, 87, 11, 3, STEEL, { cap: true }), "#0c0c18");
    part(() => { cyl(66, 70, 81, 9, 3, BLUE, { cap: true }); ell(66, 70, 9, 5, BLUE, { flat: 0.6 }); }, "#04104c");
    const q = f * TAU / 16, c = Math.cos(q);
    if (Math.sin(q) > -0.2) { rect(66 + c * 6 - 2, 69, 4, 12, "#e0f8ff"); rect(66 + c * 6 - 1, 71, 2, 8, "#ffffff"); }
    for (const side of [-1, 1]) {
      const k = c * side;
      if (k > 0.3) for (const d of [-0.42, 0, 0.42]) {
        const len = 12 + k * 14 - Math.abs(d) * 8;
        line(66 + side * Math.cos(d) * 14, 74 + Math.sin(d) * 14, 66 + side * Math.cos(d) * (14 + len), 74 + Math.sin(d) * (14 + len), d ? "#58a8ff" : "#2878f0", 2);
      }
    }
    // 排気と路面の反射
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      puff(150 + u * 6, 42 - u * 24, 2 + Math.sin(u * Math.PI) * 3);
    }
    part(() => tube([[141, 48], [146, 44]], 2.6, 2.6, STEEL), "#0c0c18");
    twinkle(f, 8, 102, 50, 6); twinkle(f, 30, 140, 96, 5);
  }

  return render;
})();
return veh_airport_pushback_tug_hi;
},
function(){
const bld_wooden_beehouse_alpine_hi = (() => {
  // 色分け巣箱の入口が並ぶアルプスの養蜂館　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(T(x)), Math.round(T(y)), hx(c)); }
  function rect(x, y, w, h, c) {
    const col = hx(c);
    const x0 = Math.round(T(x)), y0 = Math.round(T(y)), x1 = Math.max(x0 + 1, Math.round(T(x + w))), y1 = Math.max(y0 + 1, Math.round(T(y + h)));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) put(i, j, col);
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function tube(p, r0, r1, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]); r0 *= Z; r1 *= Z;
    const len = [0];
    for (let i = 1; i < p.length; i++) len[i] = len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const total = len[p.length - 1] || 1, list = [], along = o.tex ? {} : null;
    for (let s = 0; s + 1 < p.length; s++) {
      const x0 = p[s][0], y0 = p[s][1], dx = p[s + 1][0] - x0, dy = p[s + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const E = Math.max(r0, r1) + 1;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - E)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + E); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - E)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + E); x++) {
          let k = ((x - x0) * dx + (y - y0) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const at = (len[s] + k * (len[s + 1] - len[s])) / total, r = r0 + (r1 - r0) * at;
          const ex = x - x0 - k * dx, ey = y - y0 - k * dy, d = (ex * ex + ey * ey) / (r * r);
          const i = y * S + x;
          if (d > 1.04 || (mask[i] && dist[i] <= d)) continue;
          if (!mask[i]) { mask[i] = 1; list.push(i); }
          dist[i] = d; nxs[i] = ex / r; nys[i] = ey / r;
          if (along) along[i] = at * total;
        }
      }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      mask[i] = 0;
      if (flat) { put(x, y, flat); continue; }
      const nx = nxs[i], ny = nys[i], l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(Math.max(0, 1 - dist[i]));
      let t = 0.2 + 0.72 * Math.max(-0.1, l);
      if (ny > 0.3 && dist[i] > 0.65) t += 0.1;
      if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
      if (along) t += o.tex(along[i], dist[i]);
      put(x, y, shade(m, t, x, y));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function round(x, y, w, h, r) {
    const p = [];
    [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]].forEach(c => {
      for (let i = 0; i <= 4; i++) { const a = (c[2] + i / 4) * TAU / 4; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  Z = 0.89;
  const WOOD = R(["#2c1406", "#4c240c", "#6c3814", "#8c5020", "#ac6c30", "#cc904c"], TX.wood, 1);
  const ROOF = R(["#1c100c", "#341c14", "#502c1c", "#6c4028", "#8c5c3c", "#b08460"], TX.vwood, 1);
  const BOARD = [["#7c0c10", "#c02420", "#f05038", "#ffa080"], ["#0c2c74", "#1c54b4", "#3c88e4", "#90ccff"], ["#8c5c04", "#d09c0c", "#f8cc24", "#fff088"], ["#8c98ac", "#c4ccdc", "#eef2f8", "#ffffff"]].map(c => R(c, TX.wood, 1));
  const STONE = R(["#4c4850", "#6c6870", "#948c94", "#bcb4b8", "#e4dcd8"], TX.stone);
  const FLOWER = ["#f04060", "#ffffff", "#f8c020", "#9858e0"];
  function art(f, a) {
    layer("house", () => {
      part(() => poly([[25, 62], [139, 62], [139, 136], [25, 136]], WOOD, { t: 0.5, gy: 0.2 }), "#180a02");
      part(() => poly([[82, 24], [134, 62], [30, 62]], WOOD, { t: 0.56, gy: 0.3 }), "#180a02");
      for (const x of [25, 134]) for (let y = 64; y < 134; y += 8) part(() => poly(round(x - 3, y, 11, 7, 3), WOOD, { t: 0.66, bev: 0.26 }), "#180a02");
      // 色分けされた巣箱の正面板
      for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) {
        const x = 35 + col * 19, y = 66 + row * 22, m = BOARD[(col + row * 3) % 4];
        part(() => {
          poly([[x, y], [x + 17, y], [x + 17, y + 19], [x, y + 19]], m, { t: 0.56, bev: 0.22 });
          const s = (col + row) % 3;
          if (s === 0) dot(x + 8.5, y + 6, 3, m === BOARD[3] ? BOARD[0] : BOARD[3]);
          else if (s === 1) poly([[x + 8.5, y + 2], [x + 13, y + 6], [x + 8.5, y + 10], [x + 4, y + 6]], m === BOARD[2] ? BOARD[1] : BOARD[2]);
          else for (let k = 4; k <= 12; k += 4) line(x + k, y + 3, x + k, y + 8, m === BOARD[3] ? "#1c54b4" : "#fff0c0", 2);
          rect(x + 4, y + 13, 9, 3, "#180804");
          rect(x + 2, y + 16, 13, 2, "#cc904c");
        }, "#180a02");
      }
      // 切妻の飾り
      part(() => { dot(82, 46, 9, BOARD[3]); dot(82, 46, 6, R(["#180804", "#3c1c0c", "#5c3018"])); line(76, 46, 88, 46, "#cc904c", 2); line(82, 40, 82, 52, "#cc904c", 2); }, "#180a02");
      // 屋根
      for (const side of [-1, 1]) {
        part(() => {
          const X = d => 82 + side * d;
          poly([[82, 14], [X(70), 62], [X(68), 72], [82, 26]], ROOF, { t: 0.55 - side * 0.12, gy: 0.3 });
          for (let k = 1; k < 9; k++) {
            const d = k * 7.8, y = 14 + d * 0.69;
            line(X(d), y + 1, X(d - 2), y + 11, "#1c100c", 1);
            line(X(d + 1), y + 2, X(d - 1), y + 11, "#b08460", 1);
          }
          line(82, 14, X(70), 62, "#b08460", 2);
          line(82, 25, X(68), 71, "#1c100c", 2);
        }, "#100602");
      }
      // 土台の石と花
      for (let i = 0; i < 9; i++) part(() => poly(round(20 + i * 13.8, 135 + (i & 1), 15, 11, 4), STONE, { t: 0.52 + (i % 3) * 0.08, bev: 0.24 }), "#1c1820");
      part(() => poly([[22, 132], [142, 132], [142, 136], [22, 136]], WOOD, { t: 0.7 }), "#180a02");
    }, "#100602");
    layer("flowers", () => {
      for (let i = 0; i < 22; i++) {
        const x = 16 + i * 6.3, y = 146 + (i % 3) * 2;
        part(() => tube([[x, y + 3], [x + (i & 1) * 2 - 1, y - 5]], 1.6, 0.6, R(["#14440c", "#2c6c1c", "#5ca830"])), "#0c240c");
        if (i % 2 === 0) part(() => { for (let k = 0; k < 4; k++) dot(x + Math.cos(k * 1.57) * 2.2, y - 6 + Math.sin(k * 1.57) * 2.2, 1.8, FLOWER[(i / 2) % 4]); dot(x, y - 6, 1.4, "#ffe040"); }, "#243c18");
      }
    }, "");
    // 風見
    const q = Math.sin(a) * 0.9, c = Math.cos(q);
    part(() => { tube([[82, 16], [82, 6]], 1.4, 1.4, STONE); }, "#1c1820");
    part(() => {
      const at = d => 82 + d * c;
      line(at(-17), 8, at(16), 8, "#3c3444", 2);
      poly([[at(16), 4], [at(24), 8], [at(16), 12]], "#d82c28");
      poly([[at(-18), 4], [at(-9), 8], [at(-18), 12], [at(-23), 12], [at(-19), 8], [at(-23), 4]], "#3c88e4");
      dot(82, 8, 2.4, "#f8cc24");
    }, "#1c1018");
    // 色の入口を出入りする蜂
    const holes = [[43.5, 80], [119.5, 80], [62.5, 102], [100.5, 124], [43.5, 124]];
    const from = [[10, 56], [154, 70], [14, 100], [152, 118], [12, 128]];
    holes.forEach((h, i) => {
      const u = ((f + i * 10) % 48) / 48, go = u < 0.5 ? u * 2 : 2 - u * 2, e = go * go * (3 - 2 * go);
      const x = from[i][0] + (h[0] - from[i][0]) * e + Math.sin(u * TAU * 3) * 4 * (1 - e);
      const y = from[i][1] + (h[1] - from[i][1]) * e + Math.sin(u * TAU * 4 + i) * 6 * (1 - e);
      if (e > 0.97) return;
      const flap = (f + i) % 2;
      part(() => { ell(x - 1, y - 4 - flap, 3, 2 + flap, "#e4f4ff", { a: -0.5 }); ell(x + 3, y - 4 + flap, 3, 2, "#c4dcf8", { a: 0.5 }); }, "#4c6c94");
      part(() => {
        ell(x, y, 5, 3.6, R(["#c87808", "#f8b818", "#ffe458", "#fff8c0"]));
        const d = u < 0.5 ? 1 : -1, dir = (h[0] > from[i][0] ? 1 : -1) * d;
        line(x - dir, y - 3, x - dir, y + 3, "#241408", 2);
        line(x - dir * 4, y - 1, x - dir * 4, y + 1, "#241408", 1);
        dot(x + dir * 5, y, 2.2, "#3c2410"); px(x + dir * 5.5, y - 1, W);
      }, "#1c0c04");
    });
  }

  return render;
})();
return bld_wooden_beehouse_alpine_hi;
},
function(){
const eq_origami_crane_bow_hi = (() => {
  // 折り鶴の翼が弓幹を成す和紙と竹の霊弓　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const col = hx(c);
    const x0 = Math.round(T(x)), y0 = Math.round(T(y)), x1 = Math.max(x0 + 1, Math.round(T(x + w))), y1 = Math.max(y0 + 1, Math.round(T(y + h)));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) put(i, j, col);
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function tube(p, r0, r1, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]); r0 *= Z; r1 *= Z;
    const len = [0];
    for (let i = 1; i < p.length; i++) len[i] = len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const total = len[p.length - 1] || 1, list = [], along = o.tex ? {} : null;
    for (let s = 0; s + 1 < p.length; s++) {
      const x0 = p[s][0], y0 = p[s][1], dx = p[s + 1][0] - x0, dy = p[s + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const E = Math.max(r0, r1) + 1;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - E)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + E); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - E)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + E); x++) {
          let k = ((x - x0) * dx + (y - y0) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const at = (len[s] + k * (len[s + 1] - len[s])) / total, r = r0 + (r1 - r0) * at;
          const ex = x - x0 - k * dx, ey = y - y0 - k * dy, d = (ex * ex + ey * ey) / (r * r);
          const i = y * S + x;
          if (d > 1.04 || (mask[i] && dist[i] <= d)) continue;
          if (!mask[i]) { mask[i] = 1; list.push(i); }
          dist[i] = d; nxs[i] = ex / r; nys[i] = ey / r;
          if (along) along[i] = at * total;
        }
      }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      mask[i] = 0;
      if (flat) { put(x, y, flat); continue; }
      const nx = nxs[i], ny = nys[i], l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(Math.max(0, 1 - dist[i]));
      let t = 0.2 + 0.72 * Math.max(-0.1, l);
      if (ny > 0.3 && dist[i] > 0.65) t += 0.1;
      if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
      if (along) t += o.tex(along[i], dist[i]);
      put(x, y, shade(m, t, x, y));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, Math.round(Math.sin((t + 1) / 13 * Math.PI) * (r || 6)), c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  Z = 0.945;
  const BAMBOO = R(["#6c6448", "#9c9468", "#ccc490", "#ece8bc", "#fffce0"], (x, y) => TX.vwood(x, y) * 0.6, 1.4);
  const RED = [["#5c0410", "#9c0c1c", "#d02028"], ["#c41c24", "#ec4434", "#ff8870"]].map(c => R(c, TX.paper, 1));
  const WHITE = [["#8c90b4", "#b4bcd8", "#d8e0f0"], ["#dce4f4", "#f8faff", "#ffffff"]].map(c => R(c, TX.paper, 1));
  const GOLD = R(["#a86c08", "#e0a818", "#ffd838", "#fff488", "#ffffe0"], TX.none, 1);
  const WRAP = R(["#4c040c", "#8c0c18", "#c42024", "#ec5040"], TX.weave);
  function art(f, a) {
    const sway = Math.sin(a * 2);
    // 折り紙の翼：付け根から三枚の羽が開く
    const wing = (bx, by, dir, lift) => {
      const tips = [[-4, 56, 0], [20, 56, 1], [36, 38, 2]];
      for (let k = 2; k >= 0; k--) {
        const len = [50, 43, 33][k], ang = dir * (-0.12 + k * 0.34) + lift * (1 - k * 0.2) * 0.07;
        const at = (u, v) => [bx - Math.cos(ang) * u + Math.sin(ang) * v * dir, by + Math.sin(ang) * u * 1 + Math.cos(ang) * v * dir];
        const pal = k === 1 ? WHITE : RED, edge = k === 1 ? "#44486c" : "#2c0208";
        part(() => {
          const root = at(0, 0), tip = at(len, -3), up = at(len * 0.45, -13), low = at(len * 0.55, 6);
          poly([root, up, tip], pal[1], { t: 0.62 - k * 0.06, gx: 0.3, bev: 0.2 });
          poly([root, tip, low], pal[0], { t: 0.6 - k * 0.04, gx: 0.3, bev: 0.14 });
          line(root[0], root[1], tip[0], tip[1], k === 1 ? "#ffffff" : "#ffb098", 1);
          const m = at(len * 0.45, -12);
          line(m[0], m[1], at(len * 0.3, 0)[0], at(len * 0.3, 0)[1], k === 1 ? "#b4bcd8" : "#9c0c1c", 1);
        }, edge);
      }
    };
    wing(100, 40, -1, sway);
    wing(100, 124, 1, sway);
    layer("limb", () => {
      part(() => tube(spline([[66, 12], [78, 16], [98, 28], [112, 50], [115, 70], [110, 82], [115, 94], [112, 114], [98, 136], [78, 148], [66, 152]], 7), 4.6, 4.6, BAMBOO), "#3c3418");
      for (const [x, y] of [[92, 24], [111, 49], [111, 115], [92, 140]]) part(() => tube([[x - 4, y + 3], [x + 4, y - 3]], 2.4, 2.4, GOLD), "#5c3404");
      part(() => {
        tube([[111, 70], [110, 82], [111, 94]], 6.5, 6.5, WRAP);
        for (let y = 71; y < 94; y += 5) line(105, y + 3, 117, y - 1, "#fff0c0", 1);
      }, "#2c0408");
    }, "#1c1808");
    // 弦と光の矢
    const pull = 48 + Math.sin(a) * 2;
    curve([[68, 13], [pull, 82]], "#e8e0c8", 1);
    curve([[pull, 82], [68, 151]], "#e8e0c8", 1);
    part(() => {
      tube([[pull - 2, 82], [134, 82]], 2.4, 2.4, GOLD);
      for (const d of [0, 7]) for (const s of [-1, 1]) poly([[pull + d, 82], [pull - 8 + d, 82 + s * 9], [pull - 1 + d, 82 + s * 9], [pull + 8 + d, 82]], GOLD, { t: 0.6 - s * 0.14, bev: 0.2 });
    }, "#8c5004");
    const glow = 0.5 - 0.5 * Math.cos(a * 3);
    part(() => {
      poly([[132, 72], [154, 82], [132, 92], [137, 82]], GOLD, { t: 0.68, gy: 0.5, bev: 0.26 });
      line(137, 81, 151, 82, "#ffffe0", 2);
    }, "#8c5004");
    for (let k = 0; k < 6; k++) {
      const u = (f / 24 + k / 6) % 1, x = 130 - u * (130 - pull), y = 82 + Math.sin(u * TAU * 2 + k) * 7;
      if (u > 0.05) part(() => rect(x, y, 2, 2, k & 1 ? "#ffffe0" : "#ffd838"), "#a86c08");
    }
    if (glow > 0.3) star(150, 82, Math.round(glow * 8));
    // 弓の上下の折り鶴の頭
    for (const [y, d] of [[14, -1], [150, 1]]) {
      const s = sway * 1.5;
      part(() => {
        poly([[70, y - d * 2], [56, y - d * 5 + s], [44, y + d * 2 + s], [60, y + d * 1]], WHITE[1], { t: 0.64, bev: 0.2 });
        poly([[44, y + d * 2 + s], [50, y - d * 2 + s], [40, y - d * 7 + s]], RED[1], { t: 0.56 });
      }, "#44486c");
    }
    twinkle(f, 12, 124, 44, 6); twinkle(f, 34, 62, 58, 5); twinkle(f, 24, 126, 122, 5);
  }

  return render;
})();
return eq_origami_crane_bow_hi;
},
function(){
const nat_snow_plant_crimson_hi = (() => {
  // 雪解けの森から突き出る真っ赤なユキノハナ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(T(x)), Math.round(T(y)), hx(c)); }
  function rect(x, y, w, h, c) {
    const col = hx(c);
    const x0 = Math.round(T(x)), y0 = Math.round(T(y)), x1 = Math.max(x0 + 1, Math.round(T(x + w))), y1 = Math.max(y0 + 1, Math.round(T(y + h)));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) put(i, j, col);
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function tube(p, r0, r1, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]); r0 *= Z; r1 *= Z;
    const len = [0];
    for (let i = 1; i < p.length; i++) len[i] = len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const total = len[p.length - 1] || 1, list = [], along = o.tex ? {} : null;
    for (let s = 0; s + 1 < p.length; s++) {
      const x0 = p[s][0], y0 = p[s][1], dx = p[s + 1][0] - x0, dy = p[s + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const E = Math.max(r0, r1) + 1;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - E)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + E); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - E)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + E); x++) {
          let k = ((x - x0) * dx + (y - y0) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const at = (len[s] + k * (len[s + 1] - len[s])) / total, r = r0 + (r1 - r0) * at;
          const ex = x - x0 - k * dx, ey = y - y0 - k * dy, d = (ex * ex + ey * ey) / (r * r);
          const i = y * S + x;
          if (d > 1.04 || (mask[i] && dist[i] <= d)) continue;
          if (!mask[i]) { mask[i] = 1; list.push(i); }
          dist[i] = d; nxs[i] = ex / r; nys[i] = ey / r;
          if (along) along[i] = at * total;
        }
      }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      mask[i] = 0;
      if (flat) { put(x, y, flat); continue; }
      const nx = nxs[i], ny = nys[i], l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(Math.max(0, 1 - dist[i]));
      let t = 0.2 + 0.72 * Math.max(-0.1, l);
      if (ny > 0.3 && dist[i] > 0.65) t += 0.1;
      if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
      if (along) t += o.tex(along[i], dist[i]);
      put(x, y, shade(m, t, x, y));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, Math.round(Math.sin((t + 1) / 13 * Math.PI) * (r || 6)), c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const CRIM = [["#38000c", "#6c0414", "#a40c1c", "#d81c20", "#f84830"], ["#6c0414", "#b00c18", "#ec2420", "#ff5c38", "#ffac80"]].map(c => R(c, TX.speck, 1.6));
  const SNOW = R(["#7c8cbc", "#a8bce0", "#d0e0f4", "#ecf4fe", "#ffffff"], (x, y) => TX.soft(x, y) + (hash(x, y) > 0.97 ? 0.14 : 0), 0.5);
  const SOIL = R(["#140a06", "#2c180c", "#442814", "#603c1c", "#805428"], TX.stone);
  const NEEDLE = ["#8c5420", "#b47830", "#5c3414", "#d49c48", "#3c5424"];
  function art(f, a) {
    layer("ground", () => {
      part(() => ell(82, 134, 70, 19, SOIL), "#0c0400");
      for (let i = 0; i < 150; i++) {
        const q = hash(i, 1) * TAU, d = Math.sqrt(hash(2, i)), x = 82 + Math.cos(q) * d * 62, y = 133 + Math.sin(q) * d * 15, t = hash(i, 3) * 3.14;
        line(x, y, x + Math.cos(t) * 7, y + Math.sin(t) * 3, NEEDLE[i % 5], 1);
      }
      part(() => { for (const [x, y, rx, ry] of [[30, 130, 16, 9], [44, 126, 17, 10], [55, 129, 14, 7], [111, 126, 16, 9], [128, 128, 19, 10], [141, 133, 9, 6]]) ell(x, y, rx, ry, SNOW); }, "#5c6c9c");
    }, "#140a10");
    const bob = Math.sin(a) * 1;
    // 花穂：下から上へ重なる鱗片と小花
    layer("stalk", () => {
      part(() => tube([[82, 126], [81, 90], [82, 42]], 14, 9, CRIM[0]), "#20000a");
      const bell = (x, y, s, side) => {
        part(() => {
          const p = [[x - 6 * s, y - 4 * s], [x, y - 8 * s], [x + 6 * s, y - 4 * s], [x + 8 * s + side, y + 5 * s], [x + 3 * s, y + 3 * s], [x + side * 2, y + 7 * s], [x - 3 * s, y + 3 * s], [x - 8 * s + side, y + 5 * s]];
          poly(p, CRIM[1], { t: 0.52 - side * 0.09, gx: 0.4, gy: 0.3, bev: 0.24 });
          ell(x + side, y + 2 * s, 2.6 * s, 2 * s, "#4c0410");
          line(x - 4 * s, y - 3 * s, x - 2 * s, y - 5 * s, "#ffac80", 2);
          px(x + side, y + 2 * s, "#ffc040");
        }, "#2c0008");
      };
      const rows = [[46, 2, 7, 0.8], [58, 3, 10, 0.94], [70, 2, 9, 1.04], [82, 3, 14, 1.12], [95, 2, 11, 1.18], [108, 3, 17, 1.2]];
      for (const [y, n, w, s] of rows) for (let k = 0; k < n; k++) {
        const u = n === 1 ? 0 : k / (n - 1) * 2 - 1;
        bell(82 + u * w, y - Math.abs(u) * 2 + (k === 1 && n === 3 ? 3 : 0), s, u);
      }
      bell(82, 33, 0.82, 0);
      // 巻きあがる鱗片
      const scale = (x, y, dx, h) => part(() => {
        const top = [x + dx, y - h];
        poly(spline([[x - 4, y], [x + dx * 0.5 - 6, y - h * 0.55], top, [x + dx * 0.6 + 5, y - h * 0.42], [x + 5, y]], 5), CRIM[1], { t: 0.56 - (dx > 0 ? 0.14 : -0.06), gx: 0.3, bev: 0.22 });
        curve([[x, y - 1], [x + dx * 0.45, y - h * 0.5], top], "#ffac80", 1);
      }, "#2c0008");
      scale(68, 122, -15, 32); scale(96, 121, 15, 30); scale(72, 100, -16, 26); scale(92, 90, 16, 26); scale(74, 72, -13, 22); scale(90, 58, 12, 20);
      scale(76, 132, -5, 26); scale(90, 133, 7, 24);
    }, "#1c0008", 0, 0);
    // 手前の雪
    layer("front", () => {
      part(() => { for (const [x, y, rx, ry] of [[58, 138, 15, 7], [68, 141, 12, 6]]) ell(x, y, rx, ry, SNOW); }, "#5c6c9c");
      part(() => { for (const [x, y, rx, ry] of [[104, 138, 17, 8], [118, 141, 12, 6]]) ell(x, y, rx, ry, SNOW); }, "#5c6c9c");
      part(() => ell(30, 141, 10, 5, SNOW), "#5c6c9c");
      for (let i = 0; i < 60; i++) {
        const x = 46 + hash(i, 31) * 72, y = 134 + hash(32, i) * 14 - Math.abs(x - 82) * 0.06, q = hash(i, 33) * 3.14;
        if ((x > 50 && x < 70 || x > 98 && x < 120) && y < 144) continue;
        part(() => line(x - Math.cos(q) * 5, y - Math.sin(q) * 2.5, x + Math.cos(q) * 5, y + Math.sin(q) * 2.5, NEEDLE[i % 4], 1), "#1c0c04");
      }
      for (const [x, y, q] of [[44, 134, 0.3], [122, 133, -0.4], [88, 147, 0.1]]) {
        part(() => { line(x - 7, y - q * 7, x + 7, y + q * 7, "#8c5420", 1); for (let k = -2; k <= 2; k++) line(x + k * 3, y + q * k * 3, x + k * 3 + 3, y + q * k * 3 - 3, "#3c5424", 1); }, "");
      }
      // 針葉の若木
      for (const [x, y, h] of [[28, 122, 30], [138, 121, 24]]) part(() => {
        for (let k = 0; k < 4; k++) { const yy = y - k * h / 4.6, w = 11 - k * 2; poly([[x - w, yy], [x, yy - h / 3], [x + w, yy], [x, yy - 3]], R(["#0c2c1c", "#1c4c2c", "#347044", "#5c9c5c"], TX.fur), { t: 0.5, gx: 0.6 }); line(x - w + 2, yy - 1, x - 1, yy - h / 3 + 3, "#ecf4fe", 2); }
      }, "#04140c");
    }, "#2c3454");
    // 瑞々しい照りが下から上へ
    const up = 130 - (f % 48) * 2.4;
    for (let y = Math.round(up) - 4; y <= up + 4; y++) {
      if (y < 26 || y > 130) continue;
      for (let x = 60; x <= 104; x++) {
        const i = y * S + x;
        if (((x + y) & 1) === 0 && (g[i] & 255) > 120 && (g[i] >> 8 & 255) < 110) g[i] = mix(g[i], hx("#ffd0b0"), 0.55);
      }
    }
    // 舞う雪と雪粒のきらめき
    for (let i = 0; i < 18; i++) {
      const u = (f / 48 + hash(i, 5)) % 1, x = 14 + hash(6, i) * 136 + Math.sin(u * TAU + i) * 5, y = 16 + u * 106;
      if (x > 52 && x < 112 && y > 24) continue;
      part(() => { rect(x, y, 2, 2, W); if (i % 3 === 0) { rect(x - 1, y, 4, 2, W); rect(x, y - 1, 2, 4, W); } }, "#7c8cbc");
    }
    twinkle(f, 0, 40, 131, 6); twinkle(f, 14, 122, 126, 6); twinkle(f, 27, 76, 143, 5); twinkle(f, 38, 99, 55, 6); twinkle(f, 8, 72, 80, 4);
  }

  return render;
})();
return nat_snow_plant_crimson_hi;
},
function(){
const mon_music_box_fox_hi = (() => {
  // 尻尾がぜんまい鍵になった白磁のオルゴール狐　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.34 + (bias || 0);
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rbox(x0, y0, w, h, r, m, bias, grad) {
    if (bias === undefined) bias = 0.58;
    if (grad === undefined) grad = 0.3;
    for (let y = Math.round(y0); y < y0 + h; y++) {
      for (let x = Math.round(x0); x < x0 + w; x++) {
        const qx = x < x0 + r ? x0 + r : x > x0 + w - 1 - r ? x0 + w - 1 - r : x;
        const qy = y < y0 + r ? y0 + r : y > y0 + h - 1 - r ? y0 + h - 1 - r : y;
        const nx = (x - qx) / (r + 0.3), ny = (y - qy) / (r + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        let t = bias + (-0.5 * nx - 0.62 * ny) * 0.4 + (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55) * grad;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, k = 1 - s;
      r.push([k * k * a[0] + 2 * k * s * b[0] + s * s * c[0], k * k * a[1] + 2 * k * s * b[1] + s * s * c[1]]);
    }
    return r;
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1, R = Math.max(r0, r1);
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b - R); y <= d + R; y++) {
      for (let x = Math.floor(a - R); x <= c + R; x++) {
        let best = 1.0001, nx = 0, ny = 0;
        for (let i = 0; i < n; i++) {
          const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
          let s = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = r0 + (r1 - r0) * (i + s) / n + 0.2;
          const k = (ex * ex + ey * ey) / (w * w);
          if (k < best) { best = k; nx = ex / w; ny = ey / w; }
        }
        if (best > 1) continue;
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - best)) + 0.4) / 1.34 + (bias || 0);
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  function grain(s, a) { return (x, y) => vn(x * s, y * s) * a + hs(x, y) * a * 0.35; }
  function brush(ang, a) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return (x, y) => vn((x * ca + y * sa) * 0.04, (y * ca - x * sa) * 0.75) * a;
  }
  const porc = M("594a7a 8f82ad c3badb e6e0f0 faf7fb ffffff", grain(0.12, 0.05), 1);
  const pink = M("a34a6c d97890 f5a9b4 ffd6d8");
  const gold = M("6b3a10 a8681a dc9c28 f8cc48 ffe98a fffbd8", brush(0.8, 0.14), 1);
  const steel = M("2c2c4a 55597a 8a90ac c4cadc f4f7ff", null, 1);
  const red = M("6e1028 a81c38 dc3848 ff7a70", null, 1);
  function body() {
    part(() => { ell(120, 122, 19, 20, porc, -0.3); ell(127, 139, 13, 6, porc); });
    part(() => { ell(101, 112, 23, 28, porc); });
    part(() => { cap(91, 114, 88, 139, 7, 6, porc); ell(87, 141, 9, 5.5, porc); });
    part(() => { cap(110, 116, 112, 139, 7, 6, porc); ell(113, 141, 9, 5.5, porc); });
    for (const x of [83, 87, 91, 109, 113, 117]) line(x, 141, x, 144, "#8f82ad");
    part(() => {
      rbox(95, 107, 27, 22, 5, gold);
      rbox(98, 110, 21, 16, 2, M("140e28 221a3c 352a54"), 0.4);
      for (let i = 0; i < 9; i++) line(100 + i * 2, 112, 100 + i * 2, 118 + (8 - i) * 0.75, i % 2 ? "#c4cadc" : "#f4f7ff");
      line(99, 111, 117, 111, "#8a90ac", 2);
    });
    // 首輪と鈴
    part(() => { tube(bez([80, 89], [99, 101], [120, 88], 8), 3, 3, red); });
    part(() => { ell(96, 100, 5.5, 5.5, gold); line(92, 101, 100, 101, "#6b3a10"); dot(96, 104, 1, 1, "#3a1c08"); });
  }
  function head() {
    part(() => { poly([[76, 52], [73, 18], [96, 40]], porc, 0.72); poly([[79, 45], [78, 27], [90, 40]], pink, 0.55); });
    part(() => { poly([[108, 40], [132, 18], [128, 54]], porc, 0.62); poly([[114, 41], [126, 28], [123, 46]], pink, 0.45); });
    part(() => {
      ell(101, 62, 29, 24, porc);
      poly([[76, 62], [66, 76], [78, 76], [76, 84], [90, 80]], porc, 0.66, 0.2);
      poly([[124, 62], [138, 75], [126, 76], [129, 83], [113, 81]], porc, 0.5, 0.2);
      ell(101, 74, 16, 11, porc, 0, 0.08);
    });
    for (const x of [87, 115]) {
      dot(x, 63, 5, 6.5, "#2a1440");
      dot(x, 65, 3.6, 4, "#3c58a8");
      dot(x, 66, 2, 2.5, "#1a1030");
      dot(x - 2, 60, 1.8, 1.8, "#ffffff");
      dot(x + 2, 67, 0.6, 0.6, "#bfe4ff");
      path(bez([x - 7, 57], [x, 52], [x + 6, 56], 6), "#594a7a");
    }
    dot(101, 72, 3, 2, "#c4506c");
    dot(100, 71, 1, 0.5, "#ffd6d8");
    path([[96, 76], [99, 79], [101, 76], [103, 79], [106, 76]], "#594a7a");
    dot(81, 72, 4, 2, "#f5a9b4");
    dot(122, 72, 4, 2, "#f5a9b4");
    // 染付の額飾り
    poly([[101, 40], [105, 46], [101, 53], [97, 46]], M("24407c 3c68b4 78a8e4 c0e0ff"), 0.5);
    for (const [x, y] of [[92, 45], [110, 45], [94, 40], [108, 40]]) dot(x, y, 1.2, 1.2, "#5c84cc");
  }
  function scene(f, t) {
    const bob = Math.round(Math.sin(TAU * t * 2));
    part(() => {
      tube(bez([122, 136], [86, 156], [58, 138], 10), 7, 9, porc);
      tube(bez([58, 138], [34, 122], [42, 100], 10), 9, 4, porc);
    });
    const spin = Math.cos(TAU * t), rx = 3 + 11 * Math.abs(spin);
    part(() => {
      cap(42, 101, 42, 76, 4, 3.5, gold);
      rbox(35, 89, 15, 6, 2, gold);
      ell(42, 100, 6, 4.5, gold);
    });
    part(() => {
      for (const s of [-1, 1]) {
        const cx = 42 + s * rx * 0.95;
        ell(cx, 65, rx, 12, gold, 0, spin < 0 ? -0.1 : 0.04);
        if (rx > 6) dot(cx + s * 1, 65, rx * 0.4, 5, "#3a1c08");
      }
      ell(42, 67, 5, 7, gold, 0, 0.1);
    });
    blit(still("body", body, 0));
    blit(still("head", head, 0), 0, bob);
    for (let i = 0; i < 3; i++) {
      const p = (t + i / 3) % 1;
      const x = 27 + i * 17 + Math.sin(TAU * (p + i * 0.3)) * 5, y = 56 - p * 38;
      if (p > 0.04 && p < 0.92) part(() => {
        const s = p < 0.7 ? 1 : 0.7;
        ell(x, y + 8 * s, 4 * s, 3 * s, gold, -0.4);
        line(x + 3 * s, y + 7 * s, x + 3 * s, y - 4 * s, "#f8cc48", 2);
        line(x + 3 * s, y - 4 * s, x + 8 * s, y - 1 * s, "#f8cc48", 2);
      }, "#5a3008");
    }
    spark(42, 56, [0, 1, 3, 4, 3, 1][Math.floor(f / 2) % 6] * (f % 24 < 12 ? 1 : 0));
    spark(92, 40 + bob, f % 48 > 30 && f % 48 < 40 ? 3 : 0, "#d0e8ff");
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_music_box_fox_hi;
},
function(){
const char_washi_paper_maker_hi = (() => {
  // 簀桁で白い和紙を漉く笑顔の紙漉き職人　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.34 + (bias || 0);
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, k = 1 - s;
      r.push([k * k * a[0] + 2 * k * s * b[0] + s * s * c[0], k * k * a[1] + 2 * k * s * b[1] + s * s * c[1]]);
    }
    return r;
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1, R = Math.max(r0, r1);
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b - R); y <= d + R; y++) {
      for (let x = Math.floor(a - R); x <= c + R; x++) {
        let best = 1.0001, nx = 0, ny = 0;
        for (let i = 0; i < n; i++) {
          const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
          let s = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = r0 + (r1 - r0) * (i + s) / n + 0.2;
          const k = (ex * ex + ey * ey) / (w * w);
          if (k < best) { best = k; nx = ex / w; ny = ey / w; }
        }
        if (best > 1) continue;
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - best)) + 0.4) / 1.34 + (bias || 0);
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  function wood(ang, freq, amp) {
    const ca = Math.cos(ang), sa = Math.sin(ang), k = amp || 1;
    return (x, y) => {
      const u = x * ca + y * sa, v = y * ca - x * sa;
      const w = v * freq + vn(u * 0.045, v * 0.12) * 5;
      const f = w - Math.floor(w);
      return ((f < 0.2 ? -0.13 : f < 0.34 ? 0.07 : 0) + vn(u * 0.18, v * 0.9) * 0.12) * k;
    };
  }
  function grain(s, a) { return (x, y) => vn(x * s, y * s) * a + hs(x, y) * a * 0.35; }
  function fur(ang, a) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return (x, y) => {
      const u = x * ca + y * sa, v = y * ca - x * sa;
      return vn(u * 0.2, v * 0.85) * a + vn(u * 0.07, v * 0.2) * a * 0.5;
    };
  }
  function brush(ang, a) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return (x, y) => vn((x * ca + y * sa) * 0.04, (y * ca - x * sa) * 0.75) * a;
  }
  const skin = M("9a4a34 c8704c eaa070 fcc898 ffe4c4", grain(0.2, 0.03));
  const navy = M("10102e 1c2250 2c3a74 465a9c 6c84c0", (x, y) => ((x + y) % 4 === 0 ? -0.07 : (x - y + 164) % 6 === 0 ? 0.06 : 0) + vn(x * 0.1, y * 0.1) * 0.1);
  const hair = M("0e0810 221420 3a2430 5c3c44", fur(1.3, 0.3));
  const white = M("8c90b4 bcc2dc e0e4f2 f8fafe ffffff", grain(0.3, 0.06));
  const tub = M("3c1a0c 6a3416 9a5424 c47c38 e4a858 f8d488", wood(1.5708, 0.11, 1));
  const rim = M("5a2c10 8c4c1c bc7830 e0a450 f8d080", wood(0, 0.25, 0.8));
  const water = M("1c4a78 2c74a8 48a4cc 7cd0e4 c4f0f8", (x, y) => vn(x * 0.09, y * 0.5) * 0.3);
  const copper = M("241c20 4a4046 786c70 b0a4a0 e4d8cc", brush(0, 0.2), 1);
  function back() {
    part(() => {
      poly([[62, 68], [102, 68], [116, 78], [120, 108], [44, 108], [48, 78]], navy, 0.52, 0.45);
      poly([[70, 68], [82, 88], [94, 68], [89, 67], [82, 80], [75, 67]], white, 0.75);
      path([[70, 72], [86, 98], [88, 108]], "#10102e", 2);
      path([[94, 72], [84, 90]], "#465a9c", 2);
      cap(82, 62, 82, 70, 8, 8, skin, -0.12);
    });
  }
  function front() {
    part(() => { ell(82, 103, 62, 14, rim); ell(82, 102, 56, 10.5, water, 0, -0.05); });
    part(() => {
      const pts = [[20, 104]];
      for (let i = 0; i <= 12; i++) pts.push([20 + i * 124 / 12, 104 + Math.sin(Math.PI * i / 12) * 13]);
      pts.push([137, 140]);
      for (let i = 12; i >= 0; i--) pts.push([27 + i * 110 / 12, 140 + Math.sin(Math.PI * i / 12) * 9]);
      poly(pts, tub, 0.55, 0.55);
      for (let x = 34; x < 136; x += 13) line(x, 109 + Math.sin(Math.PI * (x - 20) / 124) * 12, x + (82 - x) * 0.07, 138 + Math.sin(Math.PI * (x - 27) / 110) * 8, "#4a200c");
      for (const [y, a, b] of [[118, 22, 142], [134, 26, 138]]) {
        tube(bez([a, y], [82, y + 22], [b, y], 16), 2.6, 2.6, copper);
        for (let i = 2; i < 16; i += 4) { const q = bez([a, y], [82, y + 22], [b, y], 16)[i]; dot(q[0], q[1], 1, 1, "#e4d8cc"); }
      }
    });
  }
  function scene(f, t) {
    const s = Math.sin(TAU * t * 2), c = Math.cos(TAU * t * 2);
    const dx = Math.round(s * 3), dy = Math.round(c * 2.4), hb = Math.round(c);
    blit(still("back", back, 0));
    part(() => {
      ell(58 + 0, 48 + hb, 5, 6, skin); ell(106, 48 + hb, 5, 6, skin);
      ell(82, 45 + hb, 24, 22, skin);
      ell(82, 30 + hb, 26, 13, hair);
      poly([[57, 30 + hb], [62, 46 + hb], [65, 34 + hb]], hair, 0.45);
      poly([[107, 30 + hb], [103, 46 + hb], [99, 34 + hb]], hair, 0.35);
    });
    part(() => {
      tube(bez([57, 34 + hb], [82, 27 + hb], [107, 34 + hb], 10), 4, 4, white);
      for (let x = 70; x <= 96; x += 13) dot(x, 31 + hb, 2, 2, "#2c3a74");
      ell(108, 34 + hb, 4, 4, white);
      poly([[109, 35 + hb], [122 + s * 2, 30 + hb], [118, 38 + hb]], white, 0.7);
      poly([[109, 37 + hb], [119 + s * 2, 47 + hb], [111, 45 + hb]], white, 0.55);
    });
    for (const x of [72, 93]) {
      path(bez([x - 5, 49 + hb], [x, 43 + hb], [x + 5, 49 + hb], 8), "#2a1428", 2);
      path(bez([x - 6, 42 + hb], [x, 39 + hb], [x + 5, 41 + hb], 6), "#3a2430");
      dot(x + (x < 82 ? -3 : 3), 54 + hb, 4, 2, "#f49080");
    }
    path([[82, 49 + hb], [80, 54 + hb], [83, 55 + hb]], "#c8704c");
    dot(82, 59 + hb, 5, 3, "#7a1c28");
    line(78, 57 + hb, 86, 57 + hb, "#ffffff");
    dot(82, 61 + hb, 2.4, 1, "#e86870");
    blit(still("vat", front, 0));
    // 水面の波紋
    for (let i = 0; i < 3; i++) {
      const p = (t * 2 + i / 3) % 1, w = 12 + p * 38;
      for (const side of [-1, 1]) {
        const x = 82 + side * w;
        line(x, 102 - 3, x + side * 3, 102 + p * 3, "#c4f0f8");
      }
    }
    part(() => {
      const X = dx, Y = dy;
      poly([[52 + X, 84 + Y], [112 + X, 84 + Y], [124 + X, 105 + Y], [40 + X, 105 + Y]], rim, 0.62);
      poly([[56 + X, 87 + Y], [108 + X, 87 + Y], [117 + X, 101 + Y], [47 + X, 101 + Y]], white, 0.72, 0.25, 0.1);
      for (let i = 1; i < 10; i++) line(56 + X + i * 5.2, 88 + Y, 47 + X + i * 7, 100 + Y, "#d0d6ea");
      for (let i = 0; i < 26; i++) {
        const u = (hs(i, 3) + 0.5) * 0.9 + 0.05, v = hs(i, 9) + 0.5;
        const y = 89 + v * 10, x0 = 55 - v * 7, x1 = 109 + v * 7;
        line(x0 + (x1 - x0) * u + X, y + Y, x0 + (x1 - x0) * u + X + 2, y + Y + (i % 3 - 1), "#ffffff");
      }
      poly([[40 + X, 105 + Y], [124 + X, 105 + Y], [124 + X, 110 + Y], [40 + X, 110 + Y]], rim, 0.38, 0.1);
    });
    for (const side of [-1, 1]) {
      const hx = 82 + side * 37 + dx, hy = 97 + dy;
      part(() => {
        cap(82 + side * 30, 76, 82 + side * 46 + dx * 0.4, 87 + dy * 0.5, 10, 9, navy);
        cap(82 + side * 46 + dx * 0.4, 87 + dy * 0.5, hx + side * 3, hy - 4, 7, 5, skin);
        cap(82 + side * 43, 83, 82 + side * 49 + dx * 0.4, 89 + dy * 0.5, 9, 8, navy, -0.1);
      });
      part(() => {
        ell(hx, hy, 7, 6, skin);
        for (let i = 0; i < 3; i++) cap(hx - side * (i * 3 - 1), hy + 2, hx - side * (i * 3 + 1), hy + 7, 2, 1.6, skin);
      });
    }
    for (let i = 0; i < 8; i++) {
      const p = (t * 2 + hs(i, 5) + 0.5) % 1, side = i % 2 ? 1 : -1;
      const x = 82 + side * (44 + p * (8 + (i >> 1) * 4)), y = 103 - Math.sin(p * Math.PI) * (14 + (i >> 1) * 5);
      if (p < 0.85) { dot(x, y, p < 0.5 ? 1.6 : 1, p < 0.5 ? 2.2 : 1.4, "#7cd0e4"); put(Math.round(x), Math.round(y - 1), C("#ffffff")); }
    }
    spark(68 + dx, 92 + dy, [0, 0, 2, 4, 2, 0][Math.floor(f / 3) % 6], "#c4f0f8");
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_washi_paper_maker_hi;
},
function(){
const tool_wood_mortise_gauge_hi = (() => {
  // 二本の針で平行線を引く大工の白木毛引けびき　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.34 + (bias || 0);
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rbox(x0, y0, w, h, r, m, bias, grad) {
    if (bias === undefined) bias = 0.58;
    if (grad === undefined) grad = 0.3;
    for (let y = Math.round(y0); y < y0 + h; y++) {
      for (let x = Math.round(x0); x < x0 + w; x++) {
        const qx = x < x0 + r ? x0 + r : x > x0 + w - 1 - r ? x0 + w - 1 - r : x;
        const qy = y < y0 + r ? y0 + r : y > y0 + h - 1 - r ? y0 + h - 1 - r : y;
        const nx = (x - qx) / (r + 0.3), ny = (y - qy) / (r + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        let t = bias + (-0.5 * nx - 0.62 * ny) * 0.4 + (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55) * grad;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, k = 1 - s;
      r.push([k * k * a[0] + 2 * k * s * b[0] + s * s * c[0], k * k * a[1] + 2 * k * s * b[1] + s * s * c[1]]);
    }
    return r;
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  function wood(ang, freq, amp) {
    const ca = Math.cos(ang), sa = Math.sin(ang), k = amp || 1;
    return (x, y) => {
      const u = x * ca + y * sa, v = y * ca - x * sa;
      const w = v * freq + vn(u * 0.045, v * 0.12) * 5;
      const f = w - Math.floor(w);
      return ((f < 0.2 ? -0.13 : f < 0.34 ? 0.07 : 0) + vn(u * 0.18, v * 0.9) * 0.12) * k;
    };
  }
  function brush(ang, a) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return (x, y) => vn((x * ca + y * sa) * 0.04, (y * ca - x * sa) * 0.75) * a;
  }
  const oak = M("4a220e 7a3c16 ab6224 d08c38 eab458 fadc8c", wood(0.02, 0.19, 1));
  const oakV = M("4a220e 7a3c16 ab6224 d08c38 eab458 fadc8c", wood(1.55, 0.14, 1));
  const rose = M("2c0c0c 541a14 843020 b0502c d47c44", wood(0.03, 0.24, 1));
  const brass = M("5c3008 9a6414 d09a24 f4cc44 ffec90 fffce0", brush(0.3, 0.16), 1);
  const silver = M("26264a 50567a 848cac bcc4da eef2fc ffffff", brush(1.57, 0.2), 1);
  const pale = M("7a4a20 ac7434 d4a056 ecc47c fae0a4", wood(0.0, 0.12, 0.8));
  function board() {
    part(() => {
      poly([[26, 122], [150, 122], [138, 139], [14, 139]], pale, 0.66, 0.2);
      poly([[14, 139], [138, 139], [138, 148], [14, 148]], oak, 0.42, 0.2);
      poly([[138, 139], [150, 122], [150, 132], [138, 148]], oak, 0.28, 0.1);
      for (const x of [30, 52, 74, 96, 118]) { ell(x + 6, 144, 2.4, 2, rose); }
    });
  }
  function head() {
    part(() => {
      poly([[50, 56], [86, 56], [103, 44], [67, 44]], oak, 0.82, 0.2);
      poly([[86, 56], [103, 44], [103, 111], [86, 126]], oakV, 0.34, 0.25);
      poly([[50, 56], [86, 56], [86, 126], [50, 126]], oakV, 0.6, 0.38);
      line(50, 56, 86, 56, "#fadc8c");
      line(86, 57, 86, 125, "#4a220e");
    });
    // 真鍮の摺り板と貫通穴
    part(() => {
      rbox(54, 62, 28, 9, 2, brass);
      rbox(54, 112, 28, 9, 2, brass);
      for (const x of [58, 78]) for (const y of [66, 116]) { dot(x, y, 2, 2, "#5c3008"); line(x - 1, y, x + 1, y, "#ffec90"); }
    });
    for (let i = 0; i < 3; i++) path(bez([58 + i * 3, 74], [70 + i * 4, 90], [60 + i * 6, 109], 10), "#ab6224");
  }
  function scene(f, t) {
    const d = Math.round(Math.sin(TAU * t) * 8);
    blit(still("board", board, 0));
    const tipX = 124 + d;
    line(20, 128, tipX + 3, 128, "#7a3c16");
    line(20, 129, tipX + 3, 129, "#fae0a4");
    line(20, 134, tipX - 8, 134, "#7a3c16");
    line(20, 135, tipX - 8, 135, "#fae0a4");
    blit(still("head", head, 0));
    // 角棒（胴を貫いて左右に滑る）
    part(() => {
      poly([[17 + d, 84], [50, 84], [50, 100], [17 + d, 100]], rose, 0.55, 0.3);
      poly([[17 + d, 84], [23 + d, 78], [50, 78], [50, 84]], rose, 0.82, 0.1);
      for (let x = 24 + d; x < 48; x += 4) line(x, 84, x, x % 8 === 0 ? 90 : 87, "#ecc47c");
    });
    part(() => {
      poly([[96, 84], [139 + d, 84], [139 + d, 100], [96, 100]], rose, 0.55, 0.3);
      poly([[96, 84], [102, 78], [145 + d, 78], [139 + d, 84]], rose, 0.82, 0.1);
      poly([[139 + d, 84], [145 + d, 78], [145 + d, 94], [139 + d, 100]], rose, 0.3, 0.1);
      for (let x = 99; x < 124 + d; x += 4) line(x, 84, x, x % 8 === 3 ? 90 : 87, "#ecc47c");
    });
    part(() => { rbox(127 + d, 82, 11, 20, 2, brass); dot(132 + d, 87, 2, 2, "#5c3008"); dot(132 + d, 96, 2, 2, "#5c3008"); });
    part(() => {
      cap(132 + d, 102, 132 + d, 113, 3, 3, silver);
      poly([[129 + d, 112], [136 + d, 112], [132 + d, 130]], silver, 0.7, 0.4);
    });
    part(() => {
      cap(141 + d, 96, 141 + d, 104, 2.5, 2.5, silver, -0.1);
      poly([[139 + d, 103], [144 + d, 103], [141 + d, 122]], silver, 0.55, 0.4);
    });
    // 締めネジ
    part(() => { ell(77, 49, 14, 5.5, brass); cap(77, 48, 77, 36, 6, 6, brass); for (let y = 39; y < 47; y += 3) line(71, y, 82, y + 1, "#9a6414"); });
    part(() => { ell(77, 27, 16, 11, brass); for (let i = -12; i <= 12; i += 4) line(77 + i, 33 + Math.abs(i) * -0.25, 77 + i, 36 - Math.abs(i) * 0.4, "#9a6414"); ell(77, 24, 9, 5, brass, 0, 0.12); line(72, 25, 82, 23, "#5c3008", 2); });
    const g = [0, 1, 3, 6, 3, 1][Math.floor(f / 3) % 8] || 0;
    spark(69, 21, g);
    spark(132 + d, 84, f % 48 >= 24 && f % 48 < 36 ? [2, 3, 5, 3][(f >> 1) % 4] : 0, "#d8e4ff");
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wood_mortise_gauge_hi;
},
function(){
const ui_pipette_gradient_bar_hi = (() => {
  // 二色の丸点から滑らかな帯を作るグラデUI　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.34 + (bias || 0);
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rbox(x0, y0, w, h, r, m, bias, grad) {
    if (bias === undefined) bias = 0.58;
    if (grad === undefined) grad = 0.3;
    for (let y = Math.round(y0); y < y0 + h; y++) {
      for (let x = Math.round(x0); x < x0 + w; x++) {
        const qx = x < x0 + r ? x0 + r : x > x0 + w - 1 - r ? x0 + w - 1 - r : x;
        const qy = y < y0 + r ? y0 + r : y > y0 + h - 1 - r ? y0 + h - 1 - r : y;
        const nx = (x - qx) / (r + 0.3), ny = (y - qy) / (r + 0.3), d = nx * nx + ny * ny;
        if (d > 1) continue;
        let t = bias + (-0.5 * nx - 0.62 * ny) * 0.4 + (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55) * grad;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function spark(x, y, s, col) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s < 1) return;
    const c = C(col || "#ffe680"), w = C("#ffffff");
    for (let i = 1; i <= s; i++) { put(x - i, y, c); put(x + i, y, c); put(x, y - i, c); put(x, y + i, c); }
    if (s > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, w);
  }
  const card = M("7c7ca4 b4b8d4 dcdfee f4f6fc ffffff");
  const pink = M("801450 c02470 ec4898 ff7cba ffbcd8 fff0f8", null, 1);
  const blue = M("14247c 2448c0 3c7cec 64acff acd8ff f0faff", null, 1);
  const violet = M("20103c 3c2068 5c389c 8860cc b898ec e8dcff", null, 1);
  const glass = M("6c7ca8 9cb0d4 c8dcf0 ecf8ff ffffff", null, 1);
  function blend(u) {
    return u < 0.5 ? mix(C("#f4509c"), C("#a05ce4"), u * 2) : mix(C("#a05ce4"), C("#3c8cf4"), u * 2 - 1);
  }
  function panel() {
    part(() => {
      rbox(15, 78, 135, 66, 12, card, 0.62, 0.35);
      rbox(22, 116, 121, 1, 0, card, 0.2);
    });
  }
  function scene(f, t) {
    const s = Math.sin(TAU * t), kx = Math.round(82 + s * 27), u = (kx - 40) / 84;
    blit(still("panel", panel, 0));
    part(() => {
      for (let x = 36; x <= 128; x++) {
        let v = (x - 40) / 84 + Math.sin(x * 0.09 - TAU * t) * 0.06;
        v = v < 0 ? 0 : v > 1 ? 1 : v;
        const base = blend(v);
        for (let y = 90; y <= 103; y++) {
          const c = y < 93 ? mix(base, C("#ffffff"), 0.45) : y === 93 ? mix(base, C("#ffffff"), 0.22) : y > 100 ? mix(base, C("#241050"), 0.25) : base;
          put(x, y, c);
        }
      }
    });
    part(() => { ell(31, 97, 15, 15, pink); dot(25, 90, 3, 2, "#fff0f8"); });
    part(() => { ell(134, 97, 15, 15, blue); dot(128, 90, 3, 2, "#f0faff"); });
    // 下段の色見本
    for (let i = 0; i < 6; i++) {
      const x = 30 + i * 19, on = Math.abs(x + 6 - kx) < 10;
      part(() => {
        const y = on ? 122 : 124;
        for (let j = 0; j < 12; j++) for (let k = 0; k < 13; k++) {
          if ((j === 0 || j === 11) && (k === 0 || k === 12)) continue;
          const base = blend(i / 5);
          put(x + k, y + j, j < 3 ? mix(base, C("#ffffff"), 0.4) : j > 8 ? mix(base, C("#241050"), 0.3) : base);
        }
      }, on ? "#241428" : "#8c8cb0");
    }
    part(() => { ell(kx, 96, 16, 16, card, 0, 0.12); });
    dot(kx, 96, 10, 10, "#54507c");
    dot(kx, 96, 9, 9, blend(u));
    dot(kx - 3, 92, 3, 2, mix(blend(u), C("#ffffff"), 0.75));
    // スポイト
    const bob = Math.round(Math.sin(TAU * t * 2) * 2);
    part(() => {
      const x = kx + 2, y = 76 + bob;
      poly([[x, y + 2], [x + 3, y - 10], [x + 8, y - 6]], glass, 0.6);
      cap(x + 6, y - 9, x + 22, y - 30, 5.5, 6, glass);
      cap(x + 6, y - 9, x + 16, y - 22, 3, 3.5, M("" + "5a1c7c 9040c0 c478ec ecc0ff"), 0);
      line(x + 7, y - 16, x + 17, y - 29, "#ffffff");
      cap(x + 19, y - 24, x + 27, y - 35, 9, 9, violet, -0.05);
      cap(x + 28, y - 38, x + 36, y - 50, 9, 10, violet, 0.05);
      ell(x + 36, y - 50, 10, 10, violet);
      line(x + 14, y - 28, x + 27, y - 19, "#b898ec", 2);
    });
    // 拾った色のチップ
    part(() => {
      rbox(23, 33, 36, 36, 8, card, 0.66);
      rbox(29, 39, 24, 24, 5, M("404060 707090 a0a0c0"), 0.5);
      for (let y = 40; y < 62; y++) for (let x = 30; x < 52; x++) {
        put(x, y, x + y < 80 ? mix(blend(u), C("#ffffff"), 0.3) : blend(u));
      }
      line(32, 43, 39, 43, "#ffffff", 2);
    });
    const p = (t * 2) % 1;
    if (p < 0.6) dot(kx + 1, 76 + p * 14, 2, 2.6, blend(u));
    spark(62, 54, [0, 1, 3, 5, 3, 1, 0, 0][Math.floor(f / 2) % 8], "#c8a8ff");
    spark(142, 74, [0, 0, 0, 0, 1, 3, 4, 2][Math.floor(f / 2) % 8], "#a0d0ff");
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_pipette_gradient_bar_hi;
},
function(){
const ani_tufted_deer_hi = (() => {
  // 小さな牙と黒い額毛が愛らしいマエガミジカ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, FR = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hexes = {};
  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, g = (a >>> 8) & 255, u = (a >>> 16) & 255;
    return (0xff000000 | ((u + (((b >>> 16) & 255) - u) * k) << 16) | ((g + (((b >>> 8) & 255) - g) * k) << 8) | (r + ((b & 255) - r) * k)) >>> 0;
  }
  const NZ = new Float32Array(65536);
  for (let i = 0, s = 9173; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    NZ[i] = (s >>> 16) / 65535 - 0.5;
  }
  function hs(x, y) { return NZ[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  // 質感つきの多段階カラーランプ（暗→明）
  function M(list, tex, spec) {
    const src = list.split(" ").map(h => C("#" + h));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r, tex: tex || null, spec: spec || 0 };
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.65);
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length - 1;
    const k = (t * n + 0.5 + BY[((y & 3) << 2) | (x & 3)]) | 0;
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function newL() { return { p: new Uint32Array(N * N), x0: N, y0: N, x1: -1, y1: -1 }; }
  function wipe(l) {
    if (l.x1 >= 0) for (let y = l.y0; y <= l.y1; y++) l.p.fill(0, y * N + l.x0, y * N + l.x1 + 1);
    l.x0 = l.y0 = N; l.x1 = l.y1 = -1;
  }
  const scr = newL(), pool = [], store = {}, marks = [];
  let L = scr, depth = 0;
  const OL = "#241428";
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    L.p[y * N + x] = c;
    if (x < L.x0) L.x0 = x;
    if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y;
    if (y > L.y1) L.y1 = y;
  }
  function edge(l, col) {
    if (l.x1 < 0) return;
    const p = l.p, c = C(col);
    marks.length = 0;
    for (let y = l.y0 - 1; y <= l.y1 + 1; y++) {
      for (let x = l.x0 - 1; x <= l.x1 + 1; x++) {
        const i = y * N + x;
        if (!p[i] && (p[i - 1] || p[i + 1] || p[i - N] || p[i + N])) marks.push(i);
      }
    }
    const keep = L;
    L = l;
    for (const i of marks) put(i % N, (i / N) | 0, c);
    L = keep;
  }
  function blit(l, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let y = l.y0; y <= l.y1; y++) {
      for (let x = l.x0; x <= l.x1; x++) {
        const c = l.p[y * N + x];
        if (c) put(x + dx, y + dy, c);
      }
    }
  }
  // 動く部品：別の層に描いて輪郭を付けてから重ねる
  function part(fn, col) {
    const l = pool[depth] || (pool[depth] = newL());
    wipe(l);
    const keep = L;
    L = l; depth++;
    fn();
    if (col !== 0) edge(l, col || OL);
    depth--; L = keep;
    blit(l);
  }
  // 動かない部品：一度だけ描いて使い回す
  function still(id, fn, col) {
    let l = store[id];
    if (!l) {
      l = store[id] = newL();
      const keep = L;
      L = l;
      fn();
      if (col !== 0) edge(l, col || OL);
      L = keep;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.42) / 1.36 + (bias || 0);
        if (ny > 0.5 && d > 0.74) t += 0.1;
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.34 + (bias || 0);
        if (m.spec) {
          const h = -0.36 * nx - 0.46 * ny + 0.81 * nz;
          if (h > 0.94) t += (h - 0.94) * 9 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  const msk = new Uint8Array(N * N);
  function poly(pts, m, bias, grad, bev) {
    if (bias === undefined) bias = 0.55;
    if (grad === undefined) grad = 0.3;
    if (bev === undefined) bev = 0.16;
    let a = N, b = N, c = 0, d = 0;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(N - 2, Math.ceil(d));
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(N - 2, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > sy) !== (q[1] > sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.3)); x <= Math.min(xb, Math.floor(xs[i + 1] + 0.3)); x++) msk[y * N + x] = 1;
      }
    }
    const w = c - a || 1, h = d - b || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!msk[i]) continue;
        let t = bias + (0.5 - (x - a) / w * 0.45 - (y - b) / h * 0.55) * grad;
        if (!msk[i - N - 1]) t += bev;
        else if (!msk[i + N + 1]) t -= bev;
        put(x, y, shade(m, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) msk.fill(0, y * N + xa, y * N + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    if (typeof c === "string") c = C(c);
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, c);
    }
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(cx, cy, rx, ry, c) {
    if (typeof c === "string") c = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25);
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, k = 1 - s;
      r.push([k * k * a[0] + 2 * k * s * b[0] + s * s * c[0], k * k * a[1] + 2 * k * s * b[1] + s * s * c[1]]);
    }
    return r;
  }
  function fur(ang, a) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return (x, y) => {
      const u = x * ca + y * sa, v = y * ca - x * sa;
      return vn(u * 0.2, v * 0.85) * a + vn(u * 0.07, v * 0.2) * a * 0.5;
    };
  }
  const coat = M("1c1014 34201f 543530 78524a 9c7464 bc9880", fur(0.35, 0.32));
  const coatFar = M("140a10 24161a 3a2626 543a36", fur(1.4, 0.3));
  const face = M("281c24 443238 66505a 8c7478 b09c9c", fur(0.9, 0.24));
  const black = M("08040c 160c18 2a1a2a 483044", fur(1.5, 0.4));
  const pale = M("8c7c84 bcb0b0 e4dcd4 fffaf0", fur(1.2, 0.16));
  const ivory = M("a89c90 dcd4c4 fffcf0 ffffff");
  const earIn = M("7c3c48 b0646c d89490 f0c0b0", fur(1.2, 0.2));
  const leaf = M("143818 24602c 3c8c3c 68b84c a4dc6c");
  function legs() {
    part(() => { cap(48, 108, 45, 134, 7, 4, coatFar); cap(45, 134, 46, 143, 3.6, 3.4, coatFar); ell(47, 145, 5, 3, black); });
    part(() => { cap(100, 108, 103, 134, 7, 4, coatFar); cap(103, 134, 103, 143, 3.6, 3.4, coatFar); ell(105, 145, 5, 3, black); });
    part(() => {
      ell(34, 90, 7, 9, pale, -0.5);
      ell(72, 102, 40, 25, coat);
      ell(52, 101, 20, 22, coat, 0, 0.04);
      ell(92, 103, 20, 21, coat, 0, -0.03);
    });
    part(() => { cap(56, 110, 60, 130, 9, 4.5, coat); cap(60, 130, 58, 143, 4, 3.6, coat); ell(60, 145, 6, 3.4, black); });
    part(() => { cap(88, 112, 86, 133, 8, 4.5, coat); cap(86, 133, 88, 143, 4, 3.6, coat); ell(90, 145, 6, 3.4, black); });
    path(bez([46, 92], [54, 110], [66, 116], 8), "#34201f");
  }
  function grass() {
    for (const [x, h] of [[22, 13], [28, 9], [112, 11], [118, 15], [126, 9], [74, 8]]) {
      part(() => {
        poly([[x - 4, 148], [x - 6, 148 - h * 0.7], [x - 1, 146]], leaf, 0.45);
        poly([[x - 2, 148], [x + 1, 148 - h], [x + 3, 148]], leaf, 0.7);
        poly([[x + 1, 148], [x + 7, 148 - h * 0.8], [x + 5, 148]], leaf, 0.55);
      });
    }
  }
  function scene(f, t) {
    const hop = Math.round(Math.max(0, Math.sin(TAU * t * 2)) * 3);
    const tw = f % 24 < 8 ? Math.sin(f % 24 / 8 * TAU) : 0;
    const sway = Math.sin(TAU * t * 2);
    blit(still("legs", legs, 0));
    const y = -hop;
    part(() => { cap(96, 96, 112, 68 + y, 17, 13, coat); });
    part(() => { ell(96 - tw, 38 + y, 8, 17, coatFar, -0.55 - tw * 0.3); ell(96 - tw, 39 + y, 4, 11, earIn, -0.55 - tw * 0.3, -0.15); });
    part(() => {
      ell(115, 63 + y, 23, 21, face);
      ell(132, 73 + y, 15, 11, face, 0.35);
      ell(131, 79 + y, 11, 5.5, pale, 0.3);
      ell(108, 75 + y, 11, 8, coat, 0, 0.02);
    });
    part(() => { ell(131 + tw * 2, 40 + y, 9, 18, coat, 0.6 + tw * 0.4); ell(131 + tw * 2, 41 + y, 4.5, 12, earIn, 0.6 + tw * 0.4); ell(138 + tw * 4, 27 + y, 3.4, 4, pale, 0.6); });
    ell(143, 72 + y, 5.5, 5, black);
    dot(141, 70 + y, 1.5, 1, "#a08ca0");
    path(bez([129, 80 + y], [136, 84 + y], [144, 78 + y], 8), "#1c1014");
    part(() => { poly([[131, 81 + y], [136, 80 + y], [134, 91 + y]], ivory, 0.75); });
    part(() => { poly([[140, 79 + y], [144, 78 + y], [143, 88 + y]], ivory, 0.62); });
    if (f % 48 >= 40 && f % 48 < 43) path([[113, 62 + y], [117, 65 + y], [123, 62 + y]], "#140810", 2);
    else {
      dot(118, 62 + y, 6, 6.5, "#d8c0b4");
      dot(119, 62 + y, 5, 5.5, "#140810");
      dot(117, 59 + y, 2, 2, "#ffffff");
      dot(121, 65 + y, 1, 1, "#d8c0ff");
    }
    dot(120, 73 + y, 4, 1.8, "#c47878");
    // 黒い前髪の冠毛
    part(() => {
      const b = sway * 3;
      ell(112, 47 + y, 13, 8, black, -0.15);
      poly([[100, 49 + y], [94 + b, 31 + y], [108, 43 + y]], black, 0.55);
      poly([[104, 46 + y], [104 + b, 22 + y], [114, 43 + y]], black, 0.65);
      poly([[110, 45 + y], [117 + b, 20 + y], [120, 45 + y]], black, 0.55);
      poly([[116, 46 + y], [129 + b, 28 + y], [124, 49 + y]], black, 0.45);
      poly([[112, 48 + y], [129 + b * 0.6, 55 + y], [120, 46 + y]], black, 0.5);
    });
    path(bez([106, 45 + y], [108, 36 + y], [105 + sway * 3, 28 + y], 6), "#604468");
    path(bez([113, 45 + y], [116, 35 + y], [115 + sway * 3, 27 + y], 6), "#483044");
    blit(still("grass", grass, 0));
  }
  const frames = [];
  return function (frame = 0) {
    const f = ((Math.floor(frame) % FR) + FR) % FR;
    let buf = frames[f];
    if (!buf) {
      wipe(scr);
      L = scr; depth = 0;
      scene(f, f / FR);
      buf = frames[f] = scr.p.slice();
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_tufted_deer_hi;
}
]);
