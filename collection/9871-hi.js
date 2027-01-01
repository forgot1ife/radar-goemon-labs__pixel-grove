window.pixelBatch("9871-hi",[
function(){
const bg_cyber_city_neon_hi = (() => {
  // ネオンの未来都市　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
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
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }
  // 背景用の角丸フレーム：外側を抜いて縁取りする
  const framed = (() => {
    const x0 = 11, y0 = 11, x1 = 152, y1 = 152, rr = 13;
    const inside = (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + rr - x, 0, x - (x1 - rr)), dy = Math.max(y0 + rr - y, 0, y - (y1 - rr));
      return dx * dx + dy * dy <= rr * rr + rr;
    };
    const clear = [], edge = [], lit = [], dim = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!inside(x, y)) {
          if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) edge.push(i);
          else clear.push(i);
        } else if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) edge.push(i);
        else if (!inside(x - 2, y) || !inside(x, y - 2)) lit.push(i);
        else if (!inside(x + 2, y) || !inside(x, y + 2)) dim.push(i);
      }
    }
    return (hi = "#b9c6ee", lo = "#3a2a56") => {
      const k = rgb(K), a = rgb(hi), b = rgb(lo);
      for (const i of clear) out[i] = 0;
      for (const i of edge) out[i] = k;
      for (const i of lit) out[i] = a;
      for (const i of dim) out[i] = b;
    };
  })();

  const SKY = R("0c0428 18083a 280c50 3e1066 5a1678 7c2086 a62e8c d2468e f8708c");
  const WALL = R("0e0822 180e34 241648 34205e 4a3076 664690");
  const PINKN = ["#5a1458", "#b02488", "#ff3cac", "#ffa0dc", "#ffffff"];
  const CYAN = ["#0c3c68", "#1478b0", "#20d8f0", "#90f8ff", "#ffffff"];
  const GOLDN = ["#6a3410", "#b86c14", "#ffb820", "#ffe870", "#ffffff"];

  const sky = still(() => {
    rect(0, 0, N, N, (x, y) => tone(SKY, (y - 11) / 112, x, y));
    for (let i = 0; i < 60; i++) px(13 + hash(i, 1) * 138, 13 + hash(i, 2) * 62, i % 5 ? "#8c74c8" : "#ffe8ff");
    // 遠景のビル
    for (let i = 0; i < 17; i++) {
      const x = 8 + i * 9, h = 24 + hash(i, 3) * 36, w = 8 + hash(i, 4) * 3, top = 124 - h;
      rect(x, top, w, h, (X, Y) => tone(R("28104c 36145c 481a6c"), 0.85 - (Y - top) / h, X, Y));
      rect(x, top, w, 1, "#7c3498");
      for (let yy = top + 3; yy < 120; yy += 4) for (let xx = x + 2; xx < x + w - 1; xx += 3) if (hash(xx, yy) > 0.68) px(xx, yy, hash(yy, xx) > 0.5 ? "#c04ca8" : "#3ca0c8");
    }
  });

  const windows = [];
  function tower(x, w, top, shape, seed) {
    part(() => {
      const pts = shape === 1 ? [[x, top + 8], [x + w * 0.5, top], [x + w, top + 8], [x + w, 132], [x, 132]]
        : shape === 2 ? [[x, top + 5], [x + 5, top + 5], [x + 5, top], [x + w - 5, top], [x + w - 5, top + 5], [x + w, top + 5], [x + w, 132], [x, 132]]
          : [[x, top], [x + w, top + 6], [x + w, 132], [x, 132]];
      poly(pts, (X, Y) => {
        const side = (X - x) / w;
        let t = (side > 0.68 ? 0.2 : 0.52) - (Y - top) * 0.002 + (Y % 12 < 1 ? 0.2 : 0);
        if (side < 0.07) t = 0.86;
        return tone(WALL, t, X, Y);
      });
    }, "#08041a");
    for (let y = top + 10; y < 126; y += 5) {
      for (let xx = x + 3; xx < x + w - 2; xx += 4) {
        const r = hash(xx + seed, y);
        if (r < 0.46) { rect(xx, y, 2, 3, "#100828"); continue; }
        const c = r < 0.66 ? "#2cb8e0" : r < 0.82 ? "#e04cac" : r < 0.92 ? "#ffd060" : "#6c58c0";
        rect(xx, y, 2, 3, c);
        px(xx, y, "#f4f0ff");
        if (hash(y, xx) > 0.84) windows.push([xx, y, c, r * 40]);
      }
    }
  }

  const city = sprite(() => {
    tower(11, 22, 66, 0, 1);
    tower(37, 20, 42, 2, 2);
    tower(62, 26, 70, 1, 3);
    tower(91, 22, 56, 0, 4);
    tower(117, 20, 38, 1, 5);
    tower(140, 18, 74, 2, 6);
    line(47, 42, 47, 26, "#4a3076"); line(47, 34, 51, 38, "#4a3076");
    line(127, 38, 127, 22, "#4a3076"); line(102, 57, 102, 48, "#4a3076");
    // 手前の高架
    part(() => {
      poly([[8, 118], [156, 110], [156, 116], [8, 124]], grit(WALL, 0.55, 0.2));
      line(8, 118, 156, 110, "#8c64c0");
      for (let x = 20; x < 150; x += 24) rect(x, 122 - (x - 8) * 0.054, 4, 14, WALL[1]);
    }, "#08041a");
  }, null);

  // ネオン看板。level 0〜2 の明るさを用意する
  function sign(draw) {
    return [0, 1, 2].map(l => sprite(() => draw(c => rgb(c[l + 1]), c => rgb(c[l]), l), "#0a0420"));
  }
  function glyph(x, y, c, seed) {
    for (let j = 0; j < 7; j += 2) {
      if (hash(seed, j) > 0.18) rect(x + (hash(j, seed) > 0.7 ? 2 : 0), y + j, 7 - (hash(seed + 1, j) > 0.6 ? 3 : 0), 1, c);
    }
    rect(x + (hash(seed, 9) > 0.5 ? 1 : 3), y, 1, 7, c);
    if (hash(seed, 11) > 0.45) rect(x + 5, y + 2, 1, 5, c);
  }
  const signs = [
    [sign((hi, mid) => {
      rect(40, 52, 13, 38, mid(PINKN)); rect(41, 53, 11, 36, "#1c0830");
      for (let i = 0; i < 4; i++) glyph(43, 55 + i * 8.5, hi(PINKN), i + 3);
    }), 0],
    [sign((hi, mid) => {
      ell(128, 62, 10, 10, mid(CYAN)); ell(128, 62, 8, 8, "#0c0c34"); ell(128, 62, 6, 6, hi(CYAN)); ell(128, 62, 4, 4, "#0c0c34");
      rect(127, 57, 3, 11, hi(CYAN)); rect(123, 61, 11, 3, hi(CYAN));
    }), 2.1],
    [sign((hi, mid) => {
      rect(63, 82, 24, 13, mid(GOLDN)); rect(64, 83, 22, 11, "#240c24");
      glyph(66, 85, hi(GOLDN), 21); glyph(75, 85, hi(GOLDN), 33);
    }), 4.2],
    [sign((hi, mid) => {
      rect(93, 66, 11, 30, mid(CYAN)); rect(94, 67, 9, 28, "#08142c");
      for (let i = 0; i < 3; i++) glyph(95, 69 + i * 9, hi(CYAN), i + 41);
    }), 1.2],
    [sign((hi, mid) => {
      rect(14, 82, 16, 11, mid(CYAN)); rect(15, 83, 14, 9, "#0c0c34");
      line(17, 87, 24, 87, hi(CYAN)); path([[22, 84], [26, 87], [22, 90]], hi(CYAN));
    }), 3.3],
    [sign((hi, mid) => {
      rect(120, 90, 15, 9, mid(PINKN)); rect(121, 91, 13, 7, "#240830");
      for (let x = 123; x < 133; x += 3) rect(x, 92, 2, 5, hi(PINKN));
    }), 5.1]
  ];

  function car(x, y, dir, body, glow) {
    part(() => {
      poly([[x - 8 * dir, y], [x - 5 * dir, y - 3], [x + 2 * dir, y - 4], [x + 6 * dir, y - 1], [x + 9 * dir, y + 1], [x + 7 * dir, y + 3], [x - 7 * dir, y + 3]],
        (X, Y) => tone(body, 0.9 - (Y - y + 4) / 8, X, Y));
      line(x - 2 * dir, y - 3, x + 3 * dir, y - 2, glow[3]);
      rect(x - 5, y + 3, 11, 1, glow[2]);
    }, "#0a0420");
    for (let i = 0; i < 12; i++) if (i < 6 || i % 2) px(x - (9 + i) * dir, y + 1, glow[i < 3 ? 3 : i < 7 ? 2 : 1]);
    px(x + 9 * dir, y + 1, "#ffffff");
  }

  function render(f) {
    out.set(sky);
    T = out;
    const sx = 84, sy = 42, shift = f / 48 * 14;
    ell(sx, sy, 24, 24, (x, y) => ((x + y * 3) % 6 === 0 ? rgb("#a03090") : 0));
    ell(sx, sy, 20, 20, (x, y) => {
      if (y > sy - 4 && ((y - shift + 70) % 7) < 1 + (y - sy + 4) * 0.12) return 0;
      return tone(R("c8308c f0447c ff6c64 ff9c50 ffc850 ffec80"), 1 - (y - sy + 20) / 40, x, y);
    });
    stamp(city);
    for (const [x, y, c, ph] of windows) if (wave(f, 2, ph) < -0.3) rect(x, y, 2, 3, "#140a30");
    for (const [set, ph] of signs) {
      const w = wave(f, 4, ph), flick = (f + Math.round(ph * 7)) % 48;
      stamp(set[flick === 20 || flick === 22 ? 0 : w > 0.45 ? 2 : 1]);
    }
    for (const [x, y, ph] of [[47, 25, 0], [127, 21, 2], [102, 47, 4]]) {
      const on = wave(f, 4, ph) > 0;
      rect(x - 1, y - 1, 3, 3, on ? "#ff3048" : "#601830");
      if (on) spark(x, y, 2, "#ffffff", "#ff5868");
    }
    // サーチライト状のホロ輪
    const hy = 36 + wave(f, 2) * 2, turn = f / 48 * Math.PI * 2;
    for (let a = 0; a < 6.28; a += 0.08) {
      const bright = Math.cos(a - turn * 2);
      px(127 + Math.cos(a) * 15, hy + Math.sin(a) * 3.5, bright > 0.4 ? "#b0ffff" : bright > -0.3 ? "#30b8e0" : "#1c5c98");
    }
    // 空飛ぶ車
    car(8 + (36 + f * 3) % 144, 27 + wave(f, 2) * 2, 1, R("6c1860 b02878 f04890 ff90b8"), CYAN);
    car(152 - (100 + f * 3) % 144, 104 + wave(f, 2, 2) * 1.5, -1, R("145068 2084a0 38c0d0 98f0f0"), PINKN);
    // 濡れた路面
    rect(0, 132, N, 22, (x, y) => tone(R("0a0620 120a2e 1c0e40 2a1252"), (y - 132) / 20, x, y));
    rect(0, 132, N, 1, "#ff48b0");
    rect(0, 134, N, 1, "#4c1c80");
    const refl = [[22, CYAN], [46, PINKN], [75, GOLDN], [98, CYAN], [128, PINKN], [128, CYAN], [60, PINKN], [112, GOLDN], [145, CYAN], [35, GOLDN]];
    refl.forEach(([x, c], i) => {
      for (let y = 136 + (i % 2); y < 152; y += 3) {
        const u = (y - 136) / 16, s = wave(f, 3, y * 1.4 + i * 2);
        const w = 7 - u * 3 + s * 3 + (i > 5 ? -3 : 0);
        if (w > 0.5) rect(x - w / 2 + wave(f, 2, y + i) * 1.6, y + (i === 5 ? 1 : 0), Math.round(w), 1, c[s > 0.5 ? 3 : u < 0.5 ? 2 : 1]);
      }
    });
    for (let i = 0; i < 5; i++) {
      const o = ((f + i * 48 / 5) % 48) / 48, y = 136 + o * o * 16;
      for (let x = 12; x < 152; x += 6) px(x + (o * 3 | 0), y, "#6c2cb0");
    }
    framed("#e060c8", "#0a0420");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cyber_city_neon_hi;
},
function(){
const bg_cozy_bedroom_hi = (() => {
  // 温かな夜の寝室　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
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
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }
  // 背景用の角丸フレーム：外側を抜いて縁取りする
  const framed = (() => {
    const x0 = 11, y0 = 11, x1 = 152, y1 = 152, rr = 13;
    const inside = (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + rr - x, 0, x - (x1 - rr)), dy = Math.max(y0 + rr - y, 0, y - (y1 - rr));
      return dx * dx + dy * dy <= rr * rr + rr;
    };
    const clear = [], edge = [], lit = [], dim = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!inside(x, y)) {
          if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) edge.push(i);
          else clear.push(i);
        } else if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) edge.push(i);
        else if (!inside(x - 2, y) || !inside(x, y - 2)) lit.push(i);
        else if (!inside(x + 2, y) || !inside(x, y + 2)) dim.push(i);
      }
    }
    return (hi = "#b9c6ee", lo = "#3a2a56") => {
      const k = rgb(K), a = rgb(hi), b = rgb(lo);
      for (const i of clear) out[i] = 0;
      for (const i of edge) out[i] = k;
      for (const i of lit) out[i] = a;
      for (const i of dim) out[i] = b;
    };
  })();

  const WALLC = R("241838 34224a 46305a 5c4064 76546c 946c72 b48878");
  const WOOD = R("2a1420 45212a 643236 86483c aa6444 cc8850 e8ac68");
  const ROSE = R("4a1430 74203c a23048 cc4a58 ea7070 ffa090");
  const QUILT = R("16345c 20507c 2c709a 3e92ae 62b4ba 98d4c4");
  const CREAM = R("9c7c8c c4a8a8 e4ccbc f6e8d4 fffcf0");
  const FUR = R("6a3018 9c4c1c cc7024 ee9834 ffc060 ffe4a8");

  const base = still(() => {
    rect(0, 0, N, 118, (x, y) => {
      const lamp = Math.max(0, 1 - Math.hypot(x - 32, y - 90) / 78);
      const stripe = (x % 14) < 5 ? -0.07 : 0;
      const t = 0.22 + lamp * lamp * 0.85 + stripe + (noise(x * 0.5, y * 0.5) - 0.5) * 0.07;
      if (x % 14 === 9 && y % 12 === ((x / 14 | 0) % 2 ? 4 : 10)) return tone(WALLC, t + 0.2, x, y);
      return tone(WALLC, t, x, y);
    });
    rect(0, 115, N, 4, (x, y) => tone(WOOD, y === 115 ? 0.7 : 0.35, x, y));
    rect(0, 119, N, N - 119, (x, y) => {
      const v = (x - 82) / (y - 70) * 60, seam = ((v % 17) + 17) % 17;
      const lamp = Math.max(0, 1 - Math.hypot(x - 32, (y - 130) * 2) / 70);
      let t = 0.34 + lamp * 0.45 + (noise(v * 0.5, y * 0.09) - 0.5) * 0.35 + hash(Math.floor(v / 17), 5) * 0.12;
      if (seam < 1.2) t -= 0.24;
      return tone(WOOD, t, x, y);
    });
    // 夜空の見える窓枠とガラス
    part(() => {
      rect(70, 23, 58, 57, grit(WOOD, 0.64, 0.25));
      rect(70, 23, 58, 1, WOOD[6]);
    }, "#1c0c1c");
    part(() => {
      rect(75, 28, 48, 47, (x, y) => tone(R("0c1034 121a4c 1c2a66 2c3e80 425698"), (y - 28) / 47, x, y));
      for (const [x, w, h] of [[75, 10, 10], [84, 8, 15], [92, 12, 8], [104, 9, 12], [113, 10, 9]]) {
        rect(x, 75 - h, w, h, "#0a0a24");
        for (let yy = 77 - h; yy < 74; yy += 4) for (let xx = x + 2; xx < x + w - 1; xx += 4) if (hash(xx, yy) > 0.5) rect(xx, yy, 2, 2, "#ffc858");
      }
    }, "#1c0c1c");
    part(() => {
      ell(109, 40, 7.5, 7.5, (x, y) => Math.hypot(x - 105.5, y - 38) < 6.6 ? 0 : tone(R("e8b440 ffd858 fff08c fffcd0"), 0.9 - (y - 40) / 16, x, y));
    }, "#4c5090");
    part(() => {
      rect(98, 28, 3, 47, cyl(98, 101, WOOD));
      rect(75, 50, 48, 3, (x, y) => tone(WOOD, 0.85 - (y - 50) * 0.22, x, y));
    }, "#1c0c1c");
    part(() => { rect(67, 79, 64, 5, (x, y) => tone(WOOD, 0.9 - (y - 79) * 0.14, x, y)); }, "#1c0c1c");
    // 額縁
    part(() => {
      rect(25, 30, 27, 22, grit(R("8a5a18 bc8a28 e4b848 fce488"), 0.62, 0.4));
      rect(28, 33, 21, 16, (x, y) => tone(R("6cb4e0 a0d8f0 d4f0f8"), (y - 33) / 12, x, y));
      poly([[28, 49], [28, 43], [34, 39], [41, 45], [44, 42], [49, 45], [49, 49]], grit(R("2c6440 44883c 6cac44"), 0.55, 0.5));
      ell(43, 37, 2, 2, "#fff0a0");
    }, "#1c0c1c");
    line(38, 23, 27, 30, "#c8a060"); line(38, 23, 50, 30, "#c8a060"); px(38, 22, "#fff0b0");
    // 敷物
    part(() => {
      ell(56, 144, 40, 8, (x, y) => {
        const d = Math.hypot((x - 56) / 40, (y - 144) / 8);
        const band = d > 0.78 ? 0.3 : d > 0.62 ? 0.85 : d > 0.4 ? 0.5 : 0.7;
        return tone(ROSE, band + (hash(x, y) - 0.5) * 0.3, x, y);
      });
    }, "#30101c");
  });

  function curtain(x0, dir) {
    return [-1, 0, 1].map(s => sprite(() => {
      for (let y = 22; y <= 98; y++) {
        const u = (y - 22) / 76, pinch = Math.exp(-Math.pow((y - 66) / 15, 2));
        const w = 15 - pinch * 7 + u * 2, sway = s * u * u * 1.6;
        for (let i = 0; i <= w; i++) {
          const x = x0 + i * dir + sway;
          const fold = Math.sin(i / w * 11 + u * 1.4);
          px(x, y, tone(ROSE, 0.52 + fold * 0.3 - u * 0.1, Math.round(x), y));
        }
      }
      rect(x0 + (dir > 0 ? 0 : -9), 65, 10, 3, "#e4b848");
      rect(x0 + (dir > 0 ? 0 : -9), 67, 10, 1, "#8a5a18");
    }, "#2c0a1c"));
  }
  const curtL = curtain(65, 1), curtR = curtain(133, -1);

  const bed = sprite(() => {
    // ヘッドボード
    part(() => {
      poly([[136, 134], [136, 84], [139, 77], [144, 74], [149, 77], [151, 84], [151, 142], [146, 142], [146, 134]], cyl(136, 152, WOOD, 0.35));
      ell(143.5, 74, 4, 3, ball(143.5, 74, 4, 3, WOOD));
    }, "#1c0c14");
    rect(58, 132, 6, 12, cyl(58, 64, WOOD));
    rect(132, 132, 6, 10, cyl(132, 138, WOOD));
    part(() => {
      rect(55, 123, 88, 11, (x, y) => tone(WOOD, 0.75 - (y - 123) * 0.045 + (noise(x * 0.1, y * 0.9) - 0.5) * 0.35, x, y));
      rect(55, 123, 88, 1, WOOD[6]);
    }, "#1c0c14");
    part(() => {
      poly([[52, 106], [136, 104], [137, 124], [52, 124]], grit(CREAM, 0.5, 0.2));
    }, "#2c1428");
    // 枕
    part(() => {
      poly([[110, 97], [115, 92], [126, 93], [134, 91], [137, 97], [135, 107], [126, 106], [113, 108], [108, 103]], ball(121, 98, 19, 12, CREAM, 0.15));
      line(113, 100, 117, 103, CREAM[1]); line(132, 96, 128, 101, CREAM[1]);
    }, "#4c2c48");
    // 掛け布団（パッチワーク）
    part(() => {
      poly([[50, 110], [55, 105], [68, 103], [86, 105], [102, 103], [112, 105], [118, 114], [120, 129], [111, 131], [97, 128], [82, 132], [66, 129], [52, 132], [49, 122]], (x, y) => {
        const top = y < 112 + Math.sin(x * 0.12) * 1.5;
        const gx = (x + (top ? y * 0.9 : 0)) / 11, gy = top ? (y - 103) / 9 : (y - 112) / 9;
        const cx = Math.floor(gx), cy = Math.floor(gy), fx = gx - cx, fy = gy - cy;
        if (fx < 0.1 || fy < 0.12) return QUILT[0];
        let t = (top ? 0.82 : 0.52) - (fx - 0.5) * 0.18 - (fy - 0.5) * 0.24 + (noise(x * 0.7, y * 0.7) - 0.5) * 0.12;
        const kind = (cx * 3 + cy * 5 + 20) % 4;
        if (kind === 1) return tone(CREAM, t * 0.86 + ((x + y) % 4 === 0 ? -0.2 : 0), x, y);
        if (kind === 3 && (x % 4 === 0 || y % 4 === 0)) t += 0.14;
        return tone(QUILT, t, x, y);
      });
    }, "#0c1c3c");
    part(() => {
      poly([[104, 103], [112, 104], [119, 114], [113, 116], [108, 109]], grit(CREAM, 0.85, 0.2));
    }, "#4c2c48");
  }, null);

  const table = sprite(() => {
    rect(17, 127, 4, 17, cyl(17, 21, WOOD)); rect(45, 127, 4, 17, cyl(45, 49, WOOD));
    part(() => {
      rect(15, 112, 36, 17, (x, y) => tone(WOOD, 0.62 - (x - 33) * 0.006 + (noise(x * 0.12, y * 0.8) - 0.5) * 0.35, x, y));
      rect(18, 116, 30, 9, (x, y) => tone(WOOD, 0.72 + (noise(x * 0.12, y * 0.8) - 0.5) * 0.35, x, y));
      rect(18, 116, 30, 1, WOOD[2]); rect(18, 125, 30, 1, WOOD[6]);
      ell(33, 120, 2, 2, ball(33, 120, 2.5, 2.5, R("8a5a18 e4b848 fff4b0")));
    }, "#1c0c14");
    part(() => { rect(13, 108, 40, 4, (x, y) => tone(WOOD, y < 110 ? 0.92 : 0.6, x, y)); }, "#1c0c14");
    part(() => {
      ell(29, 106, 8, 2.5, "#b8882c");
      line(29, 106, 29, 94, "#e4b848", 2);
      ell(29, 103, 5, 3.5, ball(29, 103, 6, 4, R("7c2c40 b44858 e46c68 ffa890")));
    }, "#2c1018");
    part(() => {
      rect(41, 101, 7, 7, cyl(41, 48, QUILT));
      line(48, 102, 50, 103, QUILT[4]); line(50, 103, 48, 106, QUILT[4]);
    }, "#14182c");
  }, null);

  function render(f) {
    out.set(base);
    T = out;
    const k = 0.5 + 0.3 * wave(f, 3) + 0.2 * wave(f, 8, 1);
    // 星の瞬き
    for (let i = 0; i < 14; i++) {
      const x = 77 + hash(i, 1) * 44, y = 30 + hash(i, 2) * 30;
      if ((x > 96 && x < 103) || (y > 48 && y < 55) || Math.hypot(x - 109, y - 40) < 9) continue;
      const s = pulse(f, (i * 19) % 48, 24);
      px(x, y, s > 0.4 ? "#ffffff" : "#7c8cc8");
      if (s > 0.75) spark(x, y, 2, "#ffffff", "#a8c0f8");
    }
    // 明かりのにじみ
    const gr = 24 + k * 4;
    ell(29, 86, gr, gr * 0.86, (x, y) => {
      const d = Math.hypot(x - 29, (y - 86) * 1.16) / gr;
      const m = d < 0.62 ? 2 : d < 0.82 ? 4 : 8;
      return (x + y * (m > 4 ? 3 : 1)) % m === 0 ? rgb(d < 0.62 ? "#f0b070" : "#b87c6c") : 0;
    });
    const sway = Math.round(wave(f, 1));
    stamp(curtL[sway + 1]);
    stamp(curtR[Math.round(wave(f, 1, 2)) + 1]);
    part(() => {
      rect(62, 19, 78, 3, (x, y) => tone(WOOD, y === 19 ? 0.9 : 0.5, x, y));
      ell(62, 20, 2.5, 2.5, "#e4b848"); ell(140, 20, 2.5, 2.5, "#e4b848");
    }, "#1c0c14");
    stamp(table);
    // ランプの笠
    part(() => {
      poly([[21, 78], [37, 78], [44, 96], [14, 96]], (x, y) => {
        const t = 0.5 + k * 0.32 + (y - 78) * 0.012 - Math.abs(x - 27) * 0.018 + (((x + 200 - 29) * 30 / (y - 58) | 0) % 2 ? -0.1 : 0.04);
        return tone(R("b85c30 dc8838 f8b44c ffd870 fff0a8 fffce0"), t, x, y);
      });
      rect(21, 78, 17, 2, "#c86838"); rect(14, 94, 31, 2, "#c86838");
    }, "#3c1418");
    rect(23, 97, 13, 1, "#fff4b8"); rect(26, 98, 7, 1, "#ffd870");
    // 湯気
    for (let i = 0; i < 9; i++) {
      const o = (f + i * 16 / 3) % 16, x = 43 + (i % 3) + Math.sin(o * 0.4 + i) * 2;
      if (i < 6) px(x, 99 - o * 0.9, o < 9 ? "#fff0e8" : "#c8b0c0");
    }
    stamp(bed);
    // 寝ている猫（呼吸）
    const br = Math.round(wave(f, 2) * 0.6 + 0.4), tail = Math.round(wave(f, 2, 1.5) * 2.4);
    part(() => {
      ell(86, 100, 15, 7.5 + br * 0.8, (x, y) => {
        const t = 0.72 - (x - 86) * 0.012 - (y - 99) * 0.045 + (noise(x * 1.2, y * 0.4) - 0.5) * 0.18;
        return tone(FUR, (Math.sin(x * 0.75 + (y - 100) * 0.2) > 0.62 && y < 101) ? t - 0.24 : t, x, y);
      });
      path([[99, 103], [94, 107], [85, 108], [77 - tail * 0.4, 106 - tail]], "#cc7024", 4);
      path([[97, 104], [90, 107], [84, 107]], "#ffc060");
      line(77 - tail * 0.4, 106 - tail, 80 - tail * 0.4, 106 - tail * 0.6, "#ffe4a8", 2);
    }, "#3a1410");
    part(() => {
      poly([[68, 98], [68, 88], [74, 94]], FUR[2]); poly([[78, 93], [84, 88], [84, 99]], FUR[2]);
      ell(76, 100, 8.5, 7, ball(76, 100, 10, 9, FUR.slice(1), 0.2));
      line(70, 92, 70, 95, "#ff9c90"); line(82, 92, 81, 95, "#ff9c90");
      path([[71, 99], [72, 100], [74, 99]], "#3a1410"); path([[79, 99], [80, 100], [82, 99]], "#3a1410");
      ell(76.5, 103, 3.5, 2.2, FUR[5]); px(76, 102, "#d85870"); px(77, 102, "#d85870");
      line(76, 93, 76, 95, FUR[1]); line(73, 94, 73, 95, FUR[1]); line(79, 94, 79, 95, FUR[1]);
    }, "#3a1410");
    for (let i = 0; i < 2; i++) {
      const o = (f + i * 24) % 48;
      if (o > 34) continue;
      const x = 66 - o * 0.2 + Math.sin(o * 0.2) * 2, y = 86 - o * 0.6, s = o < 16 ? 3 : 4;
      part(() => { line(x, y, x + s, y, "#e8f0ff"); line(x + s, y, x, y + s, "#e8f0ff"); line(x, y + s, x + s, y + s, "#e8f0ff"); }, "#3c3468");
    }
    framed("#c89ca0", "#140a20");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cozy_bedroom_hi;
},
function(){
const furn_study_desk_set_hi = (() => {
  // 机と椅子のセット　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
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
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }

  const OAK = R("3c1c24 5e2e2a 844430 a86038 c88246 e2a45c f4c47c ffe0a4");
  const RED = R("5c1428 8c2030 bc3438 e05444 fc8060");
  const PAPER = R("a8a0c0 ccc6dc e8e4f0 fbf8f4 ffffff");
  const grain = (t, vert) => (x, y) => {
    const a = vert ? y : x, b = vert ? x : y;
    const w = b * 0.9 + noise(a * 0.07, b * 0.16) * 6;
    const ring = (w % 4 + 4) % 4 < 0.9 ? -0.13 : 0.02;
    return tone(OAK, t + ring + (noise(a * 0.2, b * 0.9) - 0.5) * 0.14, x, y);
  };
  const board = (x, y, w, h, t, vert) => {
    rect(x, y, w, h, grain(t, vert));
    rect(x, y, w, 1, OAK[Math.min(7, Math.round(t * 8) + 2)]);
    rect(x, y, 1, h, OAK[Math.min(7, Math.round(t * 8) + 1)]);
  };

  const base = still(() => {
    // 床の影
    ell(86, 143, 66, 8, "#cdc2d8"); ell(88, 143, 52, 5, "#b8aac6"); ell(31, 147, 21, 4, "#b8aac6");
    // 奥の脚と背板
    part(() => { board(66, 86, 5, 45, 0.3, true); board(136, 86, 5, 45, 0.24, true); });
    part(() => { board(66, 88, 48, 20, 0.34); });
    // 左の脚
    part(() => { board(58, 86, 8, 57, 0.6, true); });
    // 引き出し棚
    part(() => {
      board(110, 86, 38, 53, 0.58, true);
      for (const y of [89, 105, 121]) {
        rect(113, y, 32, 14, OAK[1]);
        board(114, y + 1, 30, 12, 0.7);
        rect(114, y + 12, 30, 1, OAK[2]);
        rect(123, y + 5, 13, 4, "#4a2430");
        rect(124, y + 4, 11, 3, "#e8b84c"); rect(124, y + 4, 11, 1, "#fff2ac");
      }
    });
    part(() => { board(112, 139, 6, 6, 0.4, true); board(140, 139, 6, 6, 0.34, true); });
    // 天板
    part(() => {
      poly([[60, 68], [146, 68], [153, 80], [52, 80]], grain(0.78));
      line(60, 69, 146, 69, OAK[7]);
    });
    part(() => { board(52, 81, 102, 7, 0.52); rect(52, 81, 102, 1, OAK[7]); });
    // 本の積み重ね
    for (const [x, y, w, c] of [[125, 69, 25, R("16345c 24588c 3884b8 70bce0")], [127, 63, 21, R("6a1830 a42c3c d8504c ff8c70")], [126, 58, 22, R("1c4c30 2c7840 4ca854 90d870")]]) {
      part(() => {
        rect(x, y, w, 5, c[2]); rect(x, y, w, 1, c[3]); rect(x, y + 4, w, 1, c[0]);
        rect(x + 4, y + 1, w - 4, 3, (X, Y) => tone(PAPER, Y % 2 ? 0.5 : 0.85, X, Y));
        rect(x + 2, y + 1, 1, 3, "#ffe070");
      });
    }
    // 緑のデスクランプ
    part(() => {
      ell(65, 72, 8, 3, cyl(57, 73, R("103830 1c5c48 2c8860 58bc84 a0eca8")));
      line(64, 70, 61, 54, "#c8902c", 2); line(61, 54, 70, 44, "#e8b84c", 2);
      ell(61, 54, 2, 2, "#fff0a0");
    });
    part(() => {
      poly([[66, 38], [74, 37], [84, 46], [84, 51], [64, 53], [62, 47]], ball(72, 44, 13, 11, R("103830 1c5c48 2c8860 58bc84 a0eca8")));
      ell(74, 52, 10, 2.2, "#fff4b0");
    });
    for (let y = 55; y < 68; y += 2) for (let x = 70 - (y - 55) / 3; x < 82 + (y - 55) / 2; x += 3) if ((x + y) & 2) px(x, y, "#ffd878");
    // 鉛筆立て
    for (const [x, top, c, d, lean] of [[112, 37, "#e84848", "#ffa090", -5], [116, 34, "#3c8ce0", "#a0d4ff", -1], [120, 40, "#48b048", "#b0ec80", 3], [118, 44, "#e8a820", "#ffe880", 6]]) {
      part(() => {
        line(x, 60, x + lean, top + 5, c, 3); line(x - 1, 60, x + lean - 1, top + 5, d);
        poly([[x + lean - 1.5, top + 5], [x + lean, top], [x + lean + 1.5, top + 5]], "#f4d4a0");
        px(x + lean, top + 1, c);
      });
    }
    part(() => {
      poly([[108, 56], [124, 56], [122, 74], [110, 74]], cyl(108, 124, R("2c3c74 3c5cac 5488d8 88bcf4 d0ecff")));
      ell(116, 56, 8, 2.2, "#24305c"); line(109, 57, 123, 57, "#d0ecff"); rect(110, 64, 13, 3, "#fff4e0");
    });
    // 開いたノート
    part(() => {
      poly([[72, 66], [89, 64], [106, 66], [110, 79], [89, 77], [69, 79]], "#3c5488");
      poly([[73, 65], [82, 63], [89, 66], [89, 76], [80, 73], [70, 76]], (x, y) => tone(PAPER, 0.92 - Math.max(0, x - 83) * 0.07, x, y));
      poly([[89, 66], [96, 63], [105, 65], [108, 76], [98, 73], [89, 76]], (x, y) => tone(PAPER, 0.86 - Math.max(0, 95 - x) * 0.07, x, y));
      line(89, 66, 89, 76, PAPER[0]);
      for (let y = 67; y < 74; y += 2) { line(75, y + 0.5, 85, y, "#8ca4d8"); line(93, y, 103, y + 0.5, "#8ca4d8"); }
      line(76, 68, 82, 67, "#4c3860"); line(94, 70, 100, 70, "#4c3860");
    });
    part(() => { line(57, 77, 69, 74, "#f4c038", 2); px(70, 74, "#f4d4a0"); px(71, 74, "#3a2030"); rect(55, 76, 3, 2, "#f07888"); });
  });

  const chair = sprite(() => {
    // 奥の脚
    part(() => { board(22, 103, 5, 36, 0.34, true); board(47, 103, 5, 36, 0.34, true); });
    part(() => { line(24, 128, 49, 128, OAK[2], 3); });
    // 背もたれの柱と横板
    part(() => { poly([[13, 54], [19, 52], [22, 106], [16, 108]], grain(0.62, true)); ell(15.5, 52, 3.5, 3, ball(15.5, 52, 4, 3.5, OAK)); });
    part(() => { poly([[29, 60], [34, 59], [36, 104], [31, 105]], grain(0.4, true)); ell(31.5, 59, 3, 2.5, OAK[4]); });
    part(() => { poly([[16, 60], [32, 64], [33, 74], [17, 71]], grain(0.72)); line(17, 61, 31, 65, OAK[7]); });
    part(() => { poly([[18, 81], [33, 84], [34, 90], [19, 88]], grain(0.62)); line(19, 82, 32, 85, OAK[6]); });
    // 座面
    part(() => {
      poly([[15, 103], [38, 100], [58, 106], [33, 112]], grain(0.76));
      poly([[15, 103], [33, 112], [33, 117], [15, 108]], grain(0.44));
      poly([[33, 112], [58, 106], [58, 111], [33, 117]], grain(0.56));
    });
    part(() => {
      poly([[20, 102], [36, 99], [52, 104], [52, 106], [33, 111], [20, 105]], (x, y) => tone(RED, 0.75 - (y - 99) * 0.045 + (noise(x * 0.7, y * 0.7) - 0.5) * 0.22, x, y));
      line(21, 102, 36, 99, RED[4]); ell(35, 104, 1.2, 1, "#ffd870");
    }, "#3c0c1c");
    part(() => { board(15, 109, 6, 36, 0.6, true); board(31, 117, 6, 30, 0.7, true); board(53, 111, 5, 32, 0.52, true); });
    part(() => { line(19, 132, 33, 138, OAK[4], 3); line(35, 138, 54, 131, OAK[3], 3); });
  }, null);

  function render(f) {
    out.set(base);
    T = out;
    stamp(chair);
    // めくれかけるページ
    const lift = 0.5 - 0.5 * Math.cos(f / 48 * Math.PI * 4);
    const h = 2 + lift * 9, tip = 106 - lift * 9;
    part(() => {
      poly([[89, 66], [95, 63 - h * 0.5], [tip - 3, 63 - h], [tip + 1, 73 - h * 1.1], [98, 73 - h * 0.6], [89, 76]],
        (x, y) => tone(PAPER, 0.96 - Math.max(0, 95 - x) * 0.07 - (x > tip - 4 ? 0.22 : 0), x, y));
      line(93, 68 - h * 0.3, tip - 4, 67 - h * 0.85, "#8ca4d8");
      line(93, 71 - h * 0.3, tip - 5, 70 - h * 0.85, "#8ca4d8");
    }, "#5c5488");
    // 鉛筆立てとランプのきらめき
    spark(112, 59 + (f % 24) * 0.5, f % 24 < 12 ? 1 : 0, "#ffffff", "#d0ecff");
    spark(76, 41, Math.round(pulse(f, 6, 14) * 4), "#ffffff", "#c8ffc0");
    spark(146, 96, Math.round(pulse(f, 28, 14) * 4), "#ffffff", "#ffd866");
    // ランプの光の粒
    for (let i = 0; i < 5; i++) {
      const o = (f + i * 48 / 5) % 48, x = 70 + i * 3 + wave(f, 2, i) * 2, y = 54 + o * 0.22;
      px(x, y, "#ffe27a"); if (o < 24) px(x, y - 1, "#fff8d0");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_study_desk_set_hi;
},
function(){
const furn_sofa_blue_hi = (() => {
  // 青い二人掛けソファ　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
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
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }

  const DENIM = R("16244a 1f3666 2b4e88 3a6aa8 528ac2 74a8d8 a0c8ec");
  const WHITE = R("8c88ac b0aecb d0cfe2 e8e8f2 f8f8fc ffffff");
  const WOOD = R("3c1c20 62302a 8c4c30 b4703c d89a54");
  // 斜めに走るデニムの織り目
  const denim = (x, y) => (((x + y) % 3 + 3) % 3 === 0 ? -0.09 : 0.02) + (noise(x * 1.1, y * 0.35) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.14 : 0);
  function pillow(x0, y0, x1, y1, r, light, curve) {
    part(() => {
      const pts = [];
      const cs = [[x1 - r, y0 + r, -1.5708], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1.5708], [x0 + r, y0 + r, 3.1416]];
      for (const [cx, cy, a0] of cs) for (let i = 0; i <= 6; i++) {
        const a = a0 + i / 6 * 1.5708;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      poly(pts, (x, y) => {
        const u = (x - x0) / (x1 - x0) * 2 - 1, v = (y - y0) / (y1 - y0) * 2 - 1;
        const puff = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 4))) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v), 4)));
        return tone(DENIM, light - u * 0.12 - v * 0.2 * curve + puff * 0.18 - 0.12 + denim(x, y), x, y);
      });
    }, "#0c1430");
  }
  const stitch = pts => {
    let n = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], len = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
      for (let k = 0; k < len; k++, n++) if (n % 5 < 3) px(x0 + (x1 - x0) * k / len, y0 + (y1 - y0) * k / len, "#f0b860");
    }
  };

  const base = still(() => {
    ell(82, 134, 68, 7, "#cdc2d8"); ell(82, 134, 55, 4, "#b4a8c4");
    for (const x of [24, 133]) {
      part(() => {
        poly([[x, 122], [x + 8, 122], [x + 6, 137], [x + 2, 137]], cyl(x, x + 8, WOOD));
        rect(x + 2, 135, 5, 2, "#e8b84c");
      });
    }
    // 背もたれ
    pillow(26, 44, 82, 102, 14, 0.62, 1);
    pillow(82, 44, 138, 102, 14, 0.56, 1);
    stitch([[34, 50], [74, 50], [76, 56], [76, 88]]); stitch([[34, 50], [32, 56], [32, 88]]);
    stitch([[90, 50], [130, 50], [132, 56], [132, 88]]); stitch([[90, 50], [88, 56], [88, 88]]);
    for (const x of [54, 110]) {
      ell(x, 60, 2.5, 2.2, DENIM[1]); ell(x - 0.5, 59.5, 1.5, 1.2, DENIM[5]);
      line(x - 6, 61, x - 3, 60, DENIM[1]); line(x + 3, 60, x + 6, 61, DENIM[1]);
    }
    // 土台と座面
    pillow(24, 108, 140, 127, 5, 0.46, 0.8);
    stitch([[34, 122], [130, 122]]);
    pillow(32, 95, 82, 114, 7, 0.7, 1.3);
    pillow(82, 95, 132, 114, 7, 0.66, 1.3);
    stitch([[37, 108], [77, 108]]); stitch([[87, 108], [127, 108]]);
    // ひじ掛け
    for (const [x0, light] of [[12, 0.66], [128, 0.52]]) {
      pillow(x0 + 2, 82, x0 + 22, 127, 6, light - 0.08, 0.5);
      part(() => {
        ell(x0 + 12, 82, 13, 9, (x, y) => tone(DENIM, light + 0.16 - (x - x0 - 12) * 0.012 - (y - 82) * 0.034 + denim(x, y), x, y));
      }, "#0c1430");
      stitch([[x0 + 4, 85], [x0 + 12, 89], [x0 + 20, 85]]);
      stitch([[x0 + 7, 93], [x0 + 7, 120]]);
      stitch([[x0 + 17, 93], [x0 + 17, 120]]);
    }
  });

  // 丸クッション。k>0 でつぶれ、k<0 で伸びる
  function cushion(cx, k) {
    return sprite(() => {
      const rx = 17 + k, ry = 17 - k, cy = 101 - ry;
      part(() => {
        ell(cx, cy, rx, ry, (x, y) => {
          const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const fold = Math.sin(Math.atan2(v, u) * 8) * Math.max(0, 0.5 - Math.hypot(u, v)) * 0.22;
          return tone(WHITE, 0.34 + 0.66 * Math.max(0, -0.45 * u - 0.52 * v + 0.7 * z) + fold + (noise(x * 0.9, y * 0.9) - 0.5) * 0.12, x, y);
        });
        for (let a = 0; a < 6.28; a += 0.09) if (Math.floor(a * 7) % 3) px(cx + Math.cos(a) * (rx - 3), cy + Math.sin(a) * (ry - 3), "#a8a4c8");
        for (let i = 0; i < 6; i++) {
          const a = i * 1.0472 + 0.3;
          line(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, "#b8b4d4");
        }
        ell(cx, cy, 2.6, 2.4, "#9894bc"); ell(cx - 0.5, cy - 0.5, 1.5, 1.3, "#ffffff");
      }, "#24204c");
    }, null);
  }
  const L = [-3, -2, -1, 0, 1, 2, 3].map(k => cushion(57, k)), Rt = [-3, -2, -1, 0, 1, 2, 3].map(k => cushion(107, k));

  function render(f) {
    out.set(base);
    T = out;
    const boing = t => {
      const k = Math.round(3.2 * Math.sin(t * Math.PI / 7) * Math.exp(-t / 13));
      const hop = t < 24 ? Math.max(0, Math.round(-3.6 * Math.sin(t * Math.PI / 7) * Math.exp(-t / 16))) : 0;
      return [Math.max(-3, Math.min(3, k)), -hop];
    };
    for (const [set, cx, off] of [[L, 57, 0], [Rt, 107, 24]]) {
      const t = (f + off) % 48, [k, dy] = boing(t);
      ell(cx, 101, 14 + k + dy, 2.4, (x, y) => (x + y) % 2 ? 0 : rgb("#14244a"));
      stamp(set[k + 3], 0, dy);
      if (t >= 7 && t < 12) {
        const s = t - 7;
        line(cx - 22 - s, 88 - s, cx - 25 - s, 86 - s, "#ffffff"); line(cx + 22 + s, 88 - s, cx + 25 + s, 86 - s, "#ffffff");
        line(cx - 23 - s, 95, cx - 27 - s, 95, "#ffffff"); line(cx + 23 + s, 95, cx + 27 + s, 95, "#ffffff");
      }
    }
    spark(22, 46, Math.round(pulse(f, 4, 16) * 4), "#ffffff", "#ffd866");
    spark(146, 58, Math.round(pulse(f, 24, 16) * 4), "#ffffff", "#8ccaf0");
    spark(82, 35, Math.round(pulse(f, 36, 14) * 3), "#ffffff", "#ffd866");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_sofa_blue_hi;
},
function(){
const furn_dining_set_hi = (() => {
  // 小さな食卓セット　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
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
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }

  const WOOD = R("361820 542828 783c2c 9c5634 c07440 dc9854 f0bc74 ffdc9c");
  const RED = R("580e28 881a30 b82c36 e04a42 fc7c5c ffac84");
  const CHINA = R("9490b8 c0bedc e4e4f4 ffffff");
  const grain = (t, vert) => (x, y) => {
    const a = vert ? y : x, b = vert ? x : y;
    const w = b * 1.1 + noise(a * 0.08, b * 0.2) * 5;
    return tone(WOOD, t + ((w % 4 + 4) % 4 < 0.9 ? -0.11 : 0.02) + (noise(a * 0.2, b * 0.8) - 0.5) * 0.12, x, y);
  };

  // 向かい合う椅子。d=1 が左、-1 が右
  function chair(d) {
    const X = x => (d > 0 ? x : 164 - x);
    const q = (pts, t, vert) => poly(pts.map(p => [X(p[0]), p[1]]), grain(t, vert));
    const lit = d > 0 ? 0.64 : 0.5;
    part(() => { q([[25, 106], [29, 106], [31, 140], [27, 140]], 0.28, true); q([[45, 106], [49, 106], [51, 140], [47, 140]], 0.28, true); });
    part(() => {
      q([[13, 40], [19, 38], [22, 70], [22, 100], [20, 147], [14, 147], [16, 102], [16, 70]], lit, true);
      ell(X(16), 38, 4, 3.5, ball(X(16), 38, 4.5, 4, WOOD));
    });
    part(() => { q([[19, 45], [27, 47], [29, 62], [21, 61]], lit + 0.12); q([[21, 68], [28, 69], [29, 82], [22, 82]], lit + 0.04); });
    part(() => { q([[24, 46], [29, 48], [33, 98], [28, 99]], lit - 0.16, true); ell(X(26.5), 46, 3, 2.5, WOOD[4]); });
    part(() => { q([[14, 100], [52, 100], [54, 104], [12, 104]], lit + 0.18); q([[13, 105], [53, 105], [52, 111], [14, 111]], lit - 0.05); });
    part(() => {
      poly([[18, 100], [19, 96], [25, 94], [45, 94], [50, 96], [51, 100]].map(p => [X(p[0]), p[1]]),
        (x, y) => tone(RED, 0.92 - (y - 94) * 0.1 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2, x, y));
      line(X(19), 99, X(50), 99, RED[1]);
    }, "#3c0818");
    part(() => { q([[45, 111], [51, 111], [50, 146], [46, 146]], lit, true); line(X(19), 127, X(47), 127, WOOD[3], 3); });
    rect(Math.min(X(45), X(51)), 144, 7, 2, WOOD[1]);
  }

  const base = still(() => {
    ell(82, 145, 72, 6, "#cdc2d8"); ell(82, 145, 36, 4, "#b4a8c4");
    chair(1); chair(-1);
    // 中央の脚
    part(() => {
      poly([[79, 128], [65, 138], [54, 140], [53, 144], [60, 145], [70, 143], [82, 136]], grain(0.52));
      poly([[85, 128], [99, 138], [110, 140], [111, 144], [104, 145], [94, 143], [82, 136]], grain(0.38));
    });
    part(() => {
      const prof = [[94, 9], [99, 9], [101, 4], [108, 4], [112, 7], [117, 8], [121, 5], [124, 4], [127, 7], [133, 7], [137, 4]];
      poly(prof.map(([y, w]) => [82 - w, y]).concat(prof.slice().reverse().map(([y, w]) => [82 + w, y])),
        (x, y) => tone(WOOD, 0.72 - (x - 82) * 0.055 - (y % 13 < 1 ? 0.2 : 0) + (noise(x * 0.9, y * 0.2) - 0.5) * 0.16, x, y));
      ell(82, 141, 4, 4, cyl(78, 86, WOOD));
    });
    // 天板
    part(() => { ell(82, 93, 42, 12, cyl(40, 124, WOOD, 0.3)); rect(40, 88, 85, 5, cyl(40, 124, WOOD, 0.3)); });
    part(() => {
      ell(82, 87, 42, 12, (x, y) => {
        const r = Math.hypot(x - 82, (y - 87) * 3.4);
        const ring = (r + noise(x * 0.1, y * 0.3) * 7) % 8 < 1.4 ? -0.1 : 0.02;
        return tone(WOOD, 0.74 + ring - (x - 82) * 0.0025 - (y - 87) * 0.008 + (noise(x * 0.12, y * 0.9) - 0.5) * 0.14, x, y);
      });
      for (let a = 3.3; a < 5.6; a += 0.03) px(82 + Math.cos(a) * 40, 87 + Math.sin(a) * 10.5, WOOD[7]);
    }, "#2a0c14");
    // 花びん
    for (const [x, y] of [[82, 52], [73, 60], [92, 61]]) line(82, 74, x, y + 4, "#2c7838", 2);
    part(() => {
      poly([[77, 66], [69, 62], [72, 69]], "#4ca844"); poly([[87, 68], [96, 68], [90, 73]], "#3c8c3c");
    }, "#14381c");
    part(() => {
      poly([[78, 70], [86, 70], [85, 74], [89, 80], [88, 88], [84, 91], [80, 91], [76, 88], [75, 80], [79, 74]],
        ball(82, 82, 10, 12, R("1c3c74 2c64a8 4894d0 80c4ec d0f0ff")));
      ell(82, 70, 5, 1.6, "#80c4ec"); line(78, 79, 77, 85, "#ffffff"); line(76, 82, 88, 82, "#fff4e0");
    }, "#14244c");
    part(() => { ell(68, 91, 11, 3, CHINA[2]); ell(68, 90.5, 8, 2, CHINA[1]); }, "#4c3860");
    part(() => { ell(100, 92, 11, 3, CHINA[2]); ell(100, 91.5, 8, 2, CHINA[1]); }, "#4c3860");
    // カップ
    for (const [x, y, d] of [[58, 82, -1], [110, 83, 1]]) {
      part(() => {
        for (const [dx, dy] of [[d * 6, 2], [d * 8, 3], [d * 8, 5], [d * 6, 6]]) rect(x + dx - 1, y + dy - 1, 2, 2, CHINA[2]);
        poly([[x - 5, y], [x + 5, y], [x + 4, y + 9], [x - 4, y + 9]], cyl(x - 5, x + 5, CHINA));
        rect(x - 4, y + 3, 9, 2, d < 0 ? "#e85860" : "#48a0d8");
        ell(x, y, 5, 1.6, "#ffffff"); ell(x, y + 0.3, 3.6, 1, "#8c5030");
      }, "#3c2c58");
    }
    // いちごのケーキ
    part(() => {
      poly([[91, 85], [107, 84], [109, 91], [92, 92]], (x, y) => {
        if (y > 87.4 && y < 89) return rgb("#f06878");
        return tone(R("b86c2c dc9c48 f4c468 ffe49c"), 0.8 - (x - 92) * 0.025, x, y);
      });
      poly([[91, 85], [100, 81], [107, 84], [99, 86]], "#fffaf0");
      line(92, 86, 106, 85, "#fffaf0");
      ell(99, 81, 2.8, 2.6, ball(99, 81, 3.2, 3, RED)); px(98, 80, "#ffffff"); px(99, 78, "#3c8c3c"); px(100, 78, "#3c8c3c");
    }, "#54203c");
  });

  function flower(x, y, r, petal, dark, eye) {
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566 - 1.5708;
        ell(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.55, r * 0.55, i > 1 && i < 4 ? dark : petal);
      }
      ell(x, y, r * 0.38, r * 0.38, eye);
      px(x - 1, y - 1, "#ffffff");
    }, "#541c48");
  }
  const blooms = [
    sprite(() => flower(82, 52, 8, "#ff88b4", "#d8508c", "#ffd840"), null),
    sprite(() => flower(73, 60, 6.5, "#fff09c", "#f0b838", "#e07820"), null),
    sprite(() => flower(92, 61, 6.5, "#f8f4ff", "#bcb0e0", "#ffc830"), null)
  ];

  function render(f) {
    out.set(base);
    T = out;
    blooms.forEach((b, i) => stamp(b, wave(f, 1, i * 2.2) * 1.2, wave(f, 2, i) * 0.7));
    // 天板の艶
    const g = (f / 48) * 118 - 22;
    for (let y = 77; y <= 98; y++) {
      const x = 40 + g - (y - 87) * 1.3;
      for (let k = 0; k < 7; k++) {
        const X = Math.round(x + k), i = y * N + X;
        if (Math.hypot((X - 82) / 40, (y - 87) / 10.5) > 1 || out[i] !== base[i] || (k > 2 && k < 4)) continue;
        const c = base[i], r = c & 255, gg = c >> 8 & 255, b = c >> 16 & 255;
        if (r > 100 && gg > 50 && b < 140) out[i] = (0xff000000 | (Math.min(255, b + 40) << 16) | (Math.min(255, gg + 50) << 8) | Math.min(255, r + 36)) >>> 0;
      }
    }
    for (const [x, y, off] of [[58, 80, 0], [110, 81, 7]]) {
      for (let s = 0; s < 3; s++) {
        const o = (f + off + s * 8) % 24;
        const sx = x + Math.sin(o * 0.4 + s) * 2.4, sy = y - 3 - o * 0.8;
        part(() => { px(sx, sy, "#ffffff"); px(sx, sy - 1, "#f0ecfc"); if (o > 6 && o < 18) { px(sx + 1, sy - 1, "#ffffff"); px(sx + 1, sy - 2, "#f0ecfc"); } }, "#b4acd4");
      }
    }
    spark(62, 88, Math.round(pulse(f, 10, 14) * 4), "#ffffff", "#ffe27a");
    spark(106, 95, Math.round(pulse(f, 32, 14) * 4), "#ffffff", "#ffe27a");
    spark(40, 34, Math.round(pulse(f, 2, 16) * 3), "#ffffff", "#ffb848");
    spark(124, 36, Math.round(pulse(f, 24, 16) * 3), "#ffffff", "#ffb848");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_dining_set_hi;
},
function(){
const furn_bed_pink_hi = (() => {
  // ピンクのシングルベッド　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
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
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }

  const FRAME = R("847ca8 aaa4c8 ccc8e0 e6e4f0 f8f7fc ffffff");
  const PINK = R("8c2c60 b84880 dc6c9c f490b4 ffb4cc ffd2e0 ffebf2");
  const SHEET = R("a098c0 c8c2dc e8e4f2 faf8ff ffffff");
  const LINE = "#3c2458";
  function post(x, top, bottom, w) {
    part(() => {
      rect(x, top, w, bottom - top, cyl(x, x + w, FRAME));
      rect(x - 1, top + 3, w + 2, 3, cyl(x - 1, x + w + 1, FRAME));
      rect(x - 1, bottom - 6, w + 2, 2, cyl(x - 1, x + w + 1, FRAME));
    }, LINE);
    part(() => { ell(x + w / 2 - 0.5, top - 3, w * 0.62, w * 0.62, ball(x + w / 2 - 0.5, top - 3, w * 0.75, w * 0.75, FRAME)); }, LINE);
  }

  const base = still(() => {
    ell(82, 138, 70, 7, "#cdc2d8"); ell(84, 138, 58, 4, "#b4a8c4");
    // ヘッドボード
    part(() => {
      const arch = x => 52 - Math.sin((x - 18) / 30 * Math.PI) * 13;
      for (let x = 18; x <= 48; x++) rect(x, arch(x), 1, 6, (X, Y) => tone(FRAME, 0.9 - (Y - arch(X)) * 0.09, X, Y));
      for (const x of [23, 31, 39]) rect(x, arch(x) + 5, 4, 100 - arch(x), cyl(x, x + 4, FRAME));
      rect(18, 82, 30, 6, grad(80, 92, FRAME.slice().reverse()));
    }, LINE);
    part(() => { ell(33, 50, 4.5, 4, ball(33, 50, 5, 4.5, PINK)); }, LINE);
    post(12, 44, 140, 8);
    post(46, 58, 112, 6);
    // 下の枠とマットレス
    part(() => {
      rect(18, 113, 124, 13, (x, y) => tone(FRAME, 0.86 - (y - 113) * 0.045, x, y));
      rect(18, 113, 124, 1, FRAME[5]); rect(20, 121, 120, 1, FRAME[1]);
    }, LINE);
    part(() => { poly([[19, 98], [142, 96], [142, 114], [19, 114]], grit(SHEET, 0.62, 0.15)); line(20, 106, 140, 105, SHEET[1]); }, LINE);
    // ふわふわの白枕（奥と手前の2つ重ね）
    function fluffy(cx, cy, rx, ry, dim) {
      const pts = [];
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * 6.2832, c = Math.cos(a), sn = Math.sin(a);
        const corner = Math.pow(Math.abs(Math.sin(a * 2)), 3) * 0.13 + (i % 4 === 0 ? 0.04 : 0);
        pts.push([cx + Math.sign(c) * Math.pow(Math.abs(c), 0.72) * rx * (1 + corner), cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.72) * ry * (1 + corner)]);
      }
      part(() => {
        poly(pts, (x, y) => {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          return tone(SHEET, 1 - dim - u * u * 0.2 - Math.max(0, v) * 0.5 - u * 0.14 + Math.max(0, -v) * 0.06 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.2, x, y);
        });
        for (const d of [-1, 1]) path([[cx + d * rx * 0.82, cy - ry * 0.55], [cx + d * rx * 0.58, cy - ry * 0.18], [cx + d * rx * 0.62, cy + ry * 0.22]], SHEET[1]);
        path([[cx - rx * 0.4, cy + ry * 0.62], [cx, cy + ry * 0.48], [cx + rx * 0.4, cy + ry * 0.62]], SHEET[1]);
        line(cx - rx * 0.55, cy - ry * 0.72, cx + rx * 0.2, cy - ry * 0.8, "#ffffff");
      }, LINE);
    }
    fluffy(39, 75, 18, 10, 0.14);
    fluffy(44, 89, 23, 12, 0);
  });

  const foot = sprite(() => {
    part(() => {
      const arch = x => 84 - Math.sin((x - 134) / 14 * Math.PI) * 7;
      for (let x = 134; x <= 148; x++) rect(x, arch(x), 1, 6, (X, Y) => tone(FRAME, 0.9 - (Y - arch(X)) * 0.09, X, Y));
      for (const x of [138, 144]) rect(x, 82, 3, 38, cyl(x, x + 3, FRAME));
      rect(134, 106, 14, 19, (x, y) => tone(FRAME, 0.82 - (y - 106) * 0.03, x, y));
      rect(137, 110, 9, 11, FRAME[2]); rect(138, 111, 8, 10, FRAME[3]);
    }, LINE);
    post(130, 78, 142, 7);
    post(146, 82, 136, 6);
  }, null);

  // 掛け布団。puff でふくらみが変わる
  function quilt(puff) {
    return sprite(() => {
      const top = x => 91 - puff * 0.9 * Math.sin((x - 60) / 74 * Math.PI) - Math.sin((x - 60) * 0.17) * (1.2 + puff * 0.35) - 2;
      part(() => {
        const pts = [];
        for (let x = 62; x <= 132; x += 5) pts.push([x, top(x)]);
        pts.push([137, 93], [136, 118]);
        for (let x = 132; x >= 62; x -= 7) pts.push([x, 122], [x - 3.5, 125]);
        pts.push([56, 118], [57, 97]);
        poly(pts, (x, y) => {
          const surface = y < 103 + Math.sin(x * 0.12);
          const a = (x + y * (surface ? 1.3 : 0.5)) / 15, b = (x - y * (surface ? 1.3 : 0.5)) / 15;
          const fa = a - Math.floor(a), fb = b - Math.floor(b);
          const bump = Math.sin(fa * Math.PI) * Math.sin(fb * Math.PI);
          let t = (surface ? 0.66 : 0.4) + bump * (0.2 + puff * 0.016) - (fa - 0.5) * 0.12 - (x - 96) * 0.0012;
          if (fa < 0.08 || fb < 0.08) t -= 0.2;
          return tone(PINK, t + (noise(x * 0.8, y * 0.8) - 0.5) * 0.08, x, y);
        });
        line(58, 103, 135, 101, PINK[6]);
        for (let x = 66; x < 132; x += 14) {
          const y = 113 + (x % 28 > 10 ? 2 : -1);
          ell(x - 1.5, y - 1, 2, 1.8, "#ffffff"); ell(x + 1.5, y - 1, 2, 1.8, "#ffffff");
          poly([[x - 3.5, y - 0.5], [x + 3.5, y - 0.5], [x, y + 4]], "#ffffff");
        }
      }, "#5c1c48");
      // 折り返しの白いシーツ
      part(() => {
        poly([[60, top(64) + 1], [70, top(70)], [73, 100], [70, 118], [58, 116], [58, 99]], (x, y) => tone(SHEET, 0.86 - (x - 58) * 0.03 - (y > 106 ? 0.2 : 0), x, y));
        line(68, top(70) + 1, 71, 100, "#f490b4"); line(71, 101, 68, 116, "#f490b4");
      }, "#5c2c58");
    }, null);
  }
  const quilts = [0, 1, 2, 3, 4].map(quilt);
  const heart = sprite(() => {
    part(() => {
      ell(68, 79, 6, 6, ball(70, 81, 10, 10, R("a81c4c d83c68 f8648c ffa0b4")));
      ell(77, 79, 6, 6, ball(75, 80, 10, 10, R("a81c4c d83c68 f8648c ffa0b4")));
      poly([[62, 81], [83, 81], [72.5, 93]], (x, y) => tone(R("a81c4c d83c68 f8648c ffa0b4"), 0.74 - (x - 68) * 0.028 - (y - 81) * 0.028, x, y));
      px(65, 77, "#ffffff"); px(66, 76, "#ffffff"); px(66, 77, "#ffd8e0");
    }, "#541034");
  }, null);

  function render(f) {
    out.set(base);
    T = out;
    const p = Math.round(2 - 2 * Math.cos(f / 48 * Math.PI * 4));
    stamp(heart, -1, 1 - Math.round(p * 0.5));
    stamp(quilts[p]);
    stamp(foot);
    for (let i = 0; i < 3; i++) {
      const o = (f + i * 16) % 48, x = 78 + i * 18 + Math.sin(o * 0.18 + i) * 4, y = 74 - o * 0.9;
      const s = Math.sin(o / 48 * Math.PI);
      if (s < 0.3) continue;
      part(() => {
        ell(x - 1.5, y, 1.8 * s, 1.6 * s, "#ff8cb0"); ell(x + 1.5, y, 1.8 * s, 1.6 * s, "#ff8cb0");
        poly([[x - 3 * s, y + 0.5], [x + 3 * s, y + 0.5], [x, y + 4 * s]], "#ff8cb0");
        px(x - 2, y - 1, "#ffffff");
      }, "#a83870");
    }
    spark(16, 24, Math.round(pulse(f, 6, 16) * 4), "#ffffff", "#ffb0d0");
    spark(146, 62, Math.round(pulse(f, 28, 16) * 4), "#ffffff", "#ffd866");
    spark(112, 55, Math.round(pulse(f, 40, 14) * 3), "#ffffff", "#c8b0ff");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_bed_pink_hi;
},
function(){
const furn_tall_lamp_hi = (() => {
  // 白いスタンドライト　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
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
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }

  const WHITE = R("6c648c 928cb0 b8b4d0 d8d6e8 f0eef8 ffffff");
  const GLOW = R("a8704c c89060 e4b478 f8d494 ffe8b0 fff4d0 fffdf0");
  const BRASS = R("7c4c14 b8801c e8b438 ffe070 fff8c0");

  const base = still(() => {
    ell(86, 147, 42, 6, "#cdc2d8"); ell(85, 147, 32, 4, "#b4a8c4");
    // 丸い台座
    part(() => {
      ell(82, 145, 27, 6.5, cyl(55, 109, WHITE)); rect(55, 141, 55, 4, cyl(55, 109, WHITE));
    });
    part(() => {
      ell(82, 141, 27, 6.5, (x, y) => tone(WHITE, 0.82 - (x - 82) * 0.008 - (y - 141) * 0.02, x, y));
      for (let a = 3.4; a < 5.4; a += 0.05) px(82 + Math.cos(a) * 24, 141 + Math.sin(a) * 5, "#ffffff");
    });
    part(() => { ell(82, 140, 9, 2.8, cyl(73, 91, WHITE)); rect(77, 134, 11, 6, cyl(77, 88, WHITE)); ell(82, 134, 5.5, 1.5, WHITE[4]); });
    // ポール
    part(() => {
      rect(79, 66, 7, 68, cyl(79, 86, WHITE));
      line(81, 70, 81, 132, "#ffffff");
    });
    for (const y of [92, 122]) part(() => { rect(78, y, 9, 4, cyl(78, 87, BRASS)); rect(78, y, 9, 1, BRASS[4]); });
    part(() => { ell(82, 72, 6, 3, cyl(76, 88, BRASS)); });
  });

  // シェード。level で明るさが変わる
  const half = y => 26 + Math.pow((y - 22) / 46, 1.15) * 16;
  function shade(level) {
    return sprite(() => {
      part(() => {
        for (let y = 20; y <= 74; y++) {
          for (let x = 38; x <= 126; x++) {
            const w = half(Math.max(22, Math.min(68, y))), u = (x - 82) / w;
            if (Math.abs(u) > 1) continue;
            const curve = Math.sqrt(1 - u * u), top = 22 - curve * 5.5, bottom = 66 + curve * 8.5;
            if (y < top || y > bottom) continue;
            const th = Math.asin(u), pleat = ((th * 6.4 + 20) % 1);
            let t = 0.3 + level * 0.07 + curve * 0.26 - u * 0.08 + Math.max(0, 1 - Math.hypot(u * 1.3, (y - 52) / 30)) * (0.18 + level * 0.07);
            t += pleat < 0.18 ? -0.12 : pleat < 0.45 ? 0.07 : 0;
            t += (noise(x * 1.3, y * 1.3) - 0.5) * 0.07;
            if (y < top + 4 || y > bottom - 5) t -= 0.2;
            if (Math.abs(y - top - 4.5) < 0.6 || Math.abs(y - bottom + 5.5) < 0.6) t -= 0.18;
            px(x, y, tone(GLOW, t, x, y));
          }
        }
        // 上の開口部
        ell(82, 22, 25, 5, GLOW[1]);
        ell(82, 23, 22, 3.2, tone(GLOW, 0.5 + level * 0.1, 0, 0));
        for (let a = 0; a < 6.28; a += 0.03) px(82 + Math.cos(a) * 26, 22 + Math.sin(a) * 5.5, GLOW[Math.sin(a) > 0 ? 5 : 2]);
        for (let x = 40; x <= 124; x++) {
          const u = (x - 82) / 42, y = 66 + Math.sqrt(Math.max(0, 1 - u * u)) * 8.5;
          px(x, y - 1, GLOW[Math.abs(u) < 0.5 ? 5 : 3]);
          if (x % 3 === 0) px(x, y - 2, GLOW[2]);
        }
      }, "#4c2c40");
    }, null);
  }
  const shades = [0, 1, 2, 3, 4].map(shade);

  // にじむ光は明るさごとに画素を拾っておく
  const halos = [0, 1, 2, 3, 4].map(level => {
    const k = level / 4, pale = [], deep = [];
    for (let y = 10; y <= 96; y++) {
      for (let x = 20; x <= 144; x++) {
        const d = Math.hypot((x - 82) / (52 + k * 8), (y - 46) / (40 + k * 7));
        if (d > 1.05) continue;
        const m = d < 0.86 ? ((x + y) % 2 === 0 && (x % 2 === 0 || d < 0.78)) : d < 0.96 ? (x % 4 === 0 && y % 4 === 0) || (x % 4 === 2 && y % 4 === 2) : (x % 6 === 0 && y % 6 === 3);
        if (m) (d < 0.86 ? pale : deep).push(y * N + x);
      }
    }
    return [[pale, rgb("#ffe498")], [deep, rgb("#fcc860")]];
  });

  function render(f) {
    out.set(base);
    T = out;
    const k = 0.5 - 0.5 * Math.cos(f / 48 * Math.PI * 4), level = Math.round(k * 4);
    // にじむ光
    for (const [list, c] of halos[level]) for (const i of list) if (!out[i]) out[i] = c;
    // 下に広がる光
    for (let y = 78; y < 138; y += 3) {
      const w = 40 + (y - 78) * 0.34;
      for (let x = Math.round(82 - w); x <= 82 + w; x += 6) {
        const X = x + ((y / 3) & 1) * 3;
        if (Math.abs(X - 82) > 8 && hash(X, y) < 0.5 - (y - 78) * 0.006 + k * 0.14 && !out[y * N + X]) px(X, y, "#ffdc88");
      }
    }
    stamp(shades[level]);
    // 引きひも
    const s = wave(f, 2) * 3.2;
    part(() => {
      for (let i = 0; i < 24; i++) {
        const u = i / 23;
        px(103 + s * u * u, 73 + i, i % 2 ? BRASS[3] : BRASS[1]);
      }
    }, "#5c3418");
    part(() => { ell(103 + s, 99, 2.8, 3.2, ball(103 + s, 99, 3.4, 4, BRASS)); }, "#3c2010");
    // 舞う光の粒
    for (let i = 0; i < 7; i++) {
      const o = (f + i * 48 / 7) % 48, x = 46 + hash(i, 5) * 72 + wave(f, 1, i * 2) * 4, y = 118 - hash(i, 7) * 30 - o * 0.6;
      if (Math.sin(o / 48 * Math.PI) > 0.5) { rect(x, y, 2, 2, "#ffcc50"); px(x, y, "#fff4c0"); }
    }
    spark(34, 22, Math.round(pulse(f, 8, 16) * 5), "#ffffff", "#ffc848");
    spark(134, 34, Math.round(pulse(f, 20, 14) * 4), "#ffffff", "#ffc848");
    spark(42, 90, Math.round(pulse(f, 34, 14) * 4), "#ffffff", "#ffc848");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_tall_lamp_hi;
},
function(){
const furn_bookshelf_tall_hi = (() => {
  // 背の高い本棚　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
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
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }

  const WAL = R("1c0c14 2e161a 46241e 603224 7c442c 9a5a36 b87646 d49860");
  const BOOKS = ["5c1428 98242c d04038 f87c5c", "14305c 245090 3878c4 74b4ec", "14482c 24743c 40a450 84d474", "6c4410 a87018 dca02c ffd868",
    "3c1c58 603088 8a4cb4 bc88dc", "0e4448 187070 28a09c 70d4c4", "5c2c14 8c4c20 b87434 e4a45c", "74687c a89cac d8ccd0 f8f0e8"].map(R);
  const grain = (t, vert) => (x, y) => {
    const a = vert ? y : x, b = vert ? x : y;
    const w = b * 1.2 + noise(a * 0.07, b * 0.22) * 6;
    return tone(WAL, t + ((w % 4 + 4) % 4 < 1 ? -0.1 : 0.03) + (noise(a * 0.2, b * 0.8) - 0.5) * 0.12, x, y);
  };
  const SHELF = [41, 67, 99, 121, 141];

  function book(x, floor, w, h, c, style) {
    const y = floor - h;
    rect(x, y, w, h, c[2]);
    rect(x, y, 1, h, c[3]);
    rect(x + w - 1, y, 1, h, c[1]);
    rect(x, y, w, 1, c[3]);
    rect(x + w, y + 1, 1, h - 1, c[0]);
    if (style === 0) { rect(x, y + 3, w, 1, "#ffe070"); rect(x, y + 5, w, 1, "#ffe070"); rect(x, floor - 4, w, 1, "#ffe070"); }
    else if (style === 1) { rect(x + 1, y + 4, w - 2, Math.max(3, (h / 3) | 0), "#f4e8d0"); for (let k = 0; k < (h / 3 - 1) | 0; k += 2) rect(x + 2, y + 5 + k, Math.max(1, w - 4), 1, "#6c4c54"); }
    else if (style === 2) { rect(x, y + 2, w, 3, c[0]); rect(x, floor - 6, w, 3, c[0]); ell(x + (w - 1) / 2, y + h / 2, 1, 1.4, "#ffe070"); }
    else { for (let k = y + 4; k < floor - 3; k += 3) rect(x + (w >> 1) - 1, k, 2, 2, c[3]); }
  }
  // 棚板の上に本を詰める。戻り値なし
  function row(x0, x1, floor, maxH, seed) {
    let x = x0, i = 0;
    while (x < x1 - 3) {
      const w = Math.min(x1 - x, 4 + ((hash(i, seed) * 4) | 0));
      if (w < 3) break;
      const h = maxH - ((hash(seed, i + 7) * 7) | 0);
      part(() => book(x, floor, w - 1, h, BOOKS[(i * 3 + seed + ((hash(i, seed + 2) * 3) | 0)) % 8], (i + seed + ((hash(seed + 5, i) * 2) | 0)) % 4), "#1c0810");
      x += w + 1; i++;
    }
  }
  function leaning(x, floor, h, c) {
    part(() => {
      poly([[x, floor - 2], [x + 8, floor - h], [x + 13, floor - h + 2], [x + 5, floor]], c[2]);
      line(x, floor - 2, x + 8, floor - h, c[3]);
      line(x + 2, floor - 6, x + 7, floor - 4, "#ffe070");
      line(x + 7, floor - h + 5, x + 11, floor - h + 7, "#ffe070");
    }, "#1c0810");
  }
  function stack(x, floor, list) {
    let y = floor;
    for (const [w, c, dx] of list) {
      y -= 5;
      part(() => {
        rect(x + dx, y, w, 5, c[2]); rect(x + dx, y, w, 1, c[3]); rect(x + dx, y + 4, w, 1, c[1]);
        rect(x + dx + 2, y + 1, 2, 3, "#ffe070"); rect(x + dx + w - 4, y + 1, 1, 3, "#ffe070");
      }, "#1c0810");
    }
  }

  const base = still(() => {
    ell(82, 151, 56, 3, "#b4a8c4");
    part(() => {
      rect(34, 18, 97, 127, grain(0.62, true));
      rect(34, 18, 2, 127, WAL[6]); rect(128, 18, 3, 127, WAL[2]);
    });
    // 内側の奥板
    rect(41, 22, 83, 119, (x, y) => {
      const seam = (x - 41) % 14 === 0;
      let t = seam ? 0.08 : 0.2 + (noise(x * 0.8, y * 0.07) - 0.5) * 0.14;
      if (x < 45) t -= 0.12;
      return tone(WAL, t, x, y);
    });
    rect(40, 22, 1, 119, WAL[0]); rect(124, 22, 1, 119, WAL[5]);
    for (const y of SHELF) {
      rect(41, y - 3, 83, 3, "#241016");
      rect(40, y - 2, 85, 2, WAL[2]);
      part(() => {
        rect(40, y, 85, 4, grain(0.66));
        rect(40, y, 85, 1, WAL[7]); rect(40, y + 3, 85, 1, WAL[3]);
      });
      rect(41, y + 5, 83, 2, WAL[0]);
    }
    // 1段目：本と鉢植え
    row(42, 100, 41, 18, 3);
    part(() => {
      poly([[106, 32], [120, 32], [118, 41], [108, 41]], cyl(106, 120, R("7c3020 b05030 dc7848 f8a870")));
      rect(105, 30, 17, 3, cyl(105, 122, R("7c3020 b05030 dc7848 f8a870")));
    }, "#1c0810");
    // 2段目
    row(42, 66, 67, 21, 12);
    stack(68, 67, [[22, BOOKS[5], 0], [19, BOOKS[3], 2], [17, BOOKS[0], 1]]);
    row(94, 124, 67, 21, 5);
    part(() => {
      ell(77, 46, 5, 5, "#e4b848"); ell(77, 46, 3.6, 3.6, "#fff8ec");
      line(77, 46, 77, 43.5, "#3a2030"); line(77, 46, 79, 47, "#3a2030");
    }, "#1c0810");
    // 3段目：地球儀の左右
    row(42, 72, 99, 27, 8);
    row(101, 112, 99, 26, 2);
    leaning(110, 99, 24, BOOKS[1]);
    part(() => { ell(87, 97.5, 10, 2.5, cyl(77, 97, R("7c4c14 b8801c e8b438 ffe070"))); rect(85, 92, 4, 5, cyl(85, 89, R("7c4c14 b8801c e8b438 ffe070"))); }, "#1c0810");
    // 4段目
    leaning(42, 121, 17, BOOKS[3]);
    row(56, 100, 121, 17, 14);
    part(() => {
      rect(103, 105, 18, 16, "#e4b848"); rect(105, 107, 14, 12, "#8cd0ec");
      poly([[105, 119], [110, 111], [114, 116], [116, 113], [119, 119]], "#3c8c48"); ell(115, 110, 1.5, 1.5, "#fff0a0");
    }, "#1c0810");
    // 5段目
    row(42, 84, 141, 15, 9);
    stack(86, 141, [[17, BOOKS[1], 0], [14, BOOKS[6], 2]]);
    row(104, 124, 141, 16, 1);
    // 上の飾り縁と台座
    part(() => {
      poly([[30, 10], [134, 10], [134, 14], [131, 18], [34, 18], [30, 14]], (x, y) => tone(WAL, y < 13 ? 0.86 : 0.54, x, y));
      rect(30, 13, 105, 1, WAL[2]); rect(31, 11, 103, 1, WAL[7]);
      for (let x = 40; x < 128; x += 8) rect(x, 15, 4, 2, WAL[6]);
    });
    part(() => {
      rect(31, 143, 103, 7, grain(0.56));
      rect(31, 143, 103, 1, WAL[7]);
    });
    part(() => { rect(33, 150, 11, 3, WAL[3]); rect(121, 150, 11, 3, WAL[2]); });
  });

  const LEAF = R("14482c 24743c 40a450 84d474 c0f090");
  const GX = 87, GY = 82, GR = 10.5;

  function render(f) {
    out.set(base);
    T = out;
    // くるりと回る地球儀
    const turn = f / 48 * Math.PI * 2;
    part(() => {
      for (let a = -1.9; a < 1.9; a += 0.07) px(GX + Math.cos(a) * 13, GY + Math.sin(a) * 13, "#e8b438");
      ell(GX, GY + 11.5, 2, 1.5, "#ffe070");
    }, "#1c0810");
    part(() => {
      ell(GX, GY, GR, GR, (x, y) => {
        const u = (x - GX) / (GR + 0.4), v = (y - GY) / (GR + 0.4), z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lon = Math.atan2(u, z) + turn, lat = Math.asin(Math.max(-1, Math.min(1, v)));
        const land = Math.sin(lon * 2 + lat * 3.1) + Math.sin(lon * 3 - lat * 4.3 + 1.7) * 0.8 + Math.sin(lon * 5 + lat * 7) * 0.4 > 0.72;
        const light = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
        if (Math.abs(v) > 0.88) return tone(BOOKS[7], light, x, y);
        return tone(land ? LEAF : BOOKS[1], light + (land ? 0.1 : 0.04), x, y);
      });
      px(GX - 5, GY - 6, "#ffffff"); px(GX - 4, GY - 6, "#d8f4ff"); px(GX - 5, GY - 5, "#d8f4ff");
    }, "#0c1c40");
    px(GX, GY - 13, "#fff4b0");
    // 鉢植えの葉
    const s = wave(f, 2) * 1.3;
    part(() => {
      for (const [dx, dy] of [[-8, -3], [-5, -7], [0, -8], [5, -6], [8, -2], [-2, -4], [3, -3]]) {
        const x = 113 + dx + s * (-dy / 8), y = 30 + dy;
        line(113, 30, x, y, LEAF[1]);
        ell(x, y, 2.6, 2, ball(x, y, 3.2, 2.6, LEAF));
      }
    }, "#0c2818");
    // 金の背文字のきらめき
    [[45, 28, 0], [117, 50, 10], [60, 77, 20], [96, 66, 28], [66, 108, 34], [114, 131, 40], [48, 132, 16]].forEach(([x, y, at]) =>
      spark(x, y, Math.round(pulse(f, at, 12) * 4), "#ffffff", "#ffe070"));
    spark(GX - 5, GY - 6, Math.round(pulse(f, 2, 14) * 4), "#ffffff", "#a8e4ff");
    for (let i = 0; i < 6; i++) {
      const o = (f + i * 8) % 48, x = 18 + (i % 2) * 124 + wave(f, 1, i * 2) * 5, y = 40 + i * 16 - o * 0.35;
      if (Math.sin(o / 48 * Math.PI) > 0.45) { px(x, y, "#ffe070"); px(x + 1, y, "#f0b438"); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_bookshelf_tall_hi;
},
function(){
const furn_drawer_white_hi = (() => {
  // 白い整理タンス　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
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
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }

  const WHITE = R("746c98 9c96bc c2bed8 dcdaec eeedf7 fbfaff ffffff");
  const WOOD = R("4c2418 7c4428 a8683a d09252 ecb874 ffdca0");
  const GOLD = R("7c4c14 b8801c e8b438 ffe070 fff8c0");
  const POT = R("6c2820 9c4430 c86440 e89060 fcc090");
  const LEAF = R("14482c 24743c 40a450 74cc64 b4ec8c");
  const LINE = "#342454";

  const base = still(() => {
    ell(84, 149, 66, 5, "#cdc2d8"); ell(84, 149, 52, 3, "#b4a8c4");
    for (const [x, d] of [[31, -1], [123, 1]]) {
      part(() => {
        poly([[x, 138], [x + 10, 138], [x + 7 + d * 2, 150], [x + 3 + d * 2, 150]], cyl(x, x + 10, WOOD));
        rect(x + 3 + d * 2, 148, 5, 2, GOLD[2]);
      }, LINE);
    }
    // 本体
    part(() => {
      rect(27, 78, 111, 62, (x, y) => tone(WHITE, 0.72 - (x - 27) * 0.0015 - (y - 78) * 0.0015 + (noise(x * 0.9, y * 0.12) - 0.5) * 0.07, x, y));
      rect(27, 78, 3, 62, WHITE[5]); rect(134, 78, 4, 62, WHITE[2]); rect(27, 137, 111, 3, WHITE[2]);
    }, LINE);
    // 天板
    part(() => {
      poly([[29, 62], [135, 62], [143, 72], [21, 72]], (x, y) => tone(WHITE, 0.92 - (x - 82) * 0.0012 - (y - 62) * 0.006, x, y));
      line(30, 63, 134, 63, "#ffffff");
    }, LINE);
    part(() => {
      rect(21, 73, 123, 6, (x, y) => tone(WHITE, 0.76 - (y - 73) * 0.07, x, y));
      rect(21, 73, 123, 1, "#ffffff");
    }, LINE);
    // 4段の引き出し
    for (let k = 0; k < 4; k++) {
      const y = 82 + k * 14;
      rect(32, y, 101, 12, WHITE[1]);
      rect(33, y + 1, 99, 10, (x, Y) => tone(WHITE, 0.9 - (Y - y) * 0.022 - (x - 33) * 0.0012, x, Y));
      rect(33, y + 1, 99, 1, "#ffffff"); rect(33, y + 10, 99, 1, WHITE[2]);
      rect(36, y + 3, 93, 6, (x, Y) => tone(WHITE, 0.76 + (noise(x * 0.15, Y) - 0.5) * 0.08, x, Y));
      rect(36, y + 3, 93, 1, WHITE[2]); rect(36, y + 8, 93, 1, WHITE[6]);
      for (const x of [55, 110]) {
        ell(x + 1.5, y + 8, 4, 3, WHITE[1]);
        part(() => {
          ell(x, y + 6, 4, 4, ball(x, y + 6, 4.6, 4.6, WOOD));
          ell(x, y + 6, 1.8, 1.8, WOOD[2]);
          px(x - 2, y + 4, "#fff4d8"); px(x - 1, y + 4, "#fff4d8"); px(x - 2, y + 5, "#fff4d8");
        }, "#3c1c20");
      }
    }
    // 写真立て
    ell(70, 68, 20, 2.5, "#c2bed8");
    part(() => {
      rect(50, 30, 39, 38, (x, y) => tone(WOOD, 0.66 + ((x + y) % 11 < 2 ? -0.14 : 0) - (y - 30) * 0.005, x, y));
      rect(50, 30, 39, 1, WOOD[5]); rect(50, 30, 1, 38, WOOD[5]); rect(50, 67, 39, 1, WOOD[1]);
      rect(54, 34, 31, 30, WOOD[1]);
      rect(55, 35, 29, 28, (x, y) => tone(R("5ca8e0 84c4ec b0dcf4 e0f4fc"), (y - 35) / 24, x, y));
      ell(77, 41, 3.5, 3.5, "#ffe878");
      ell(62, 41, 4, 2, "#ffffff"); ell(65, 40, 3, 2.5, "#ffffff");
      poly([[55, 55], [63, 45], [69, 52], [75, 47], [84, 56], [84, 63], [55, 63]], grit(R("4c7c94 6ca0a8 94c0b4"), 0.5, 0.5));
      poly([[55, 57], [70, 54], [84, 58], [84, 63], [55, 63]], grit(LEAF, 0.6, 0.6));
      for (const [x, y] of [[59, 60], [65, 58], [78, 60], [81, 61]]) { px(x, y, "#ff8ca8"); px(x + 1, y, "#fff0a0"); }
      ell(72, 55, 2.2, 2.2, "#f4c49c"); poly([[69, 57], [75, 57], [76, 62], [68, 62]], "#e8485c"); ell(72, 53.5, 2.4, 1.4, "#6c3820");
    }, "#2c1420");
    // 植木鉢
    ell(115, 68, 15, 2.5, "#c2bed8");
    part(() => {
      poly([[104, 55], [124, 55], [121, 69], [107, 69]], cyl(104, 124, POT));
    }, "#3c1420");
    part(() => {
      rect(102, 51, 24, 5, cyl(102, 126, POT)); rect(102, 51, 24, 1, POT[4]);
      line(107, 61, 121, 61, "#fff0d0");
    }, "#3c1420");
  });

  const leaves = [[-10, -4, 5.5, 4], [10, -5, 5.5, 4], [-6, -12, 5, 4.5], [6, -13, 5, 4.5], [0, -17, 4.5, 5], [-2, -7, 6, 4.5], [4, -4, 5, 3.5]];
  function render(f) {
    out.set(base);
    T = out;
    leaves.forEach(([dx, dy, rx, ry], i) => {
      const s = wave(f, 1, i * 0.9) * 1.4 * (-dy / 14), x = 114 + dx + s, y = 51 + dy + wave(f, 2, i) * 0.5;
      part(() => {
        line(114, 51, x, y, LEAF[1], 2);
        ell(x, y, rx, ry, ball(x, y, rx + 1, ry + 1, LEAF, 0.25));
        line(x - dx * 0.15, y + 1, x + dx * 0.22, y - 2, LEAF[4]);
      }, "#0c2c1c");
    });
    // ガラス面を走る光
    const g = ((f / 48) * 96) - 20;
    for (let y = 35; y < 63; y++) {
      for (const [off, w, c] of [[0, 4, "#ffffff"], [7, 2, "#e4f6ff"]]) {
        const x0 = Math.round(55 + g - (y - 35) * 0.7 + off);
        for (let x = x0; x < x0 + w; x++) if (x >= 55 && x < 84 && ((x + y) & 1 || off === 0)) px(x, y, c);
      }
    }
    spark(82, 37, Math.round(pulse(f, 30, 14) * 6), "#ffffff", "#ffe070");
    spark(54, 86, Math.round(pulse(f, 4, 14) * 4), "#ffffff", "#ffc848");
    spark(109, 114, Math.round(pulse(f, 18, 14) * 4), "#ffffff", "#ffc848");
    spark(30, 44, Math.round(pulse(f, 10, 16) * 4), "#ffffff", "#a8b8ff");
    spark(142, 38, Math.round(pulse(f, 40, 16) * 4), "#ffffff", "#ffd866");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_drawer_white_hi;
},
function(){
const furn_carpet_green_hi = (() => {
  // 緑の四角ラグ　12fps・48コマ
  const N = 164, A = N * N, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const HC = new Map();
  let T = out, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const pool = [];
  // 輪郭処理を描いた範囲だけに絞るための外接枠
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function rgb(h) {
    if (typeof h !== "string") return h;
    let v = HC.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      HC.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const ink = c => typeof c === "function" ? c : rgb(c);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。t(0〜1) をディザ付きで色に変える
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : rgb(c);
    if (v) { T[y * N + x] = v; grow(x, y, x, y); }
  }
  function rect(x, y, w, h, c) {
    c = ink(c); x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    c = ink(c);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    c = ink(c);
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
    c = ink(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光：球面・縦円柱・縦グラデーション・ざらつき面
  const ball = (cx, cy, rx, ry, r, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return tone(r, 0.08 + 0.92 * Math.max(0, -0.46 * u - 0.56 * v + 0.66 * z) + (noise(x * 0.5, y * 0.5) - 0.5) * k, x, y);
  };
  const cyl = (x0, x1, r, k = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
    return tone(r, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (noise(x * 0.9, y * 0.22) - 0.5) * k, x, y);
  };
  const grad = (y0, y1, r) => (x, y) => tone(r, (y - y0) / (y1 - y0), x, y);
  const grit = (r, t, k, s = 0.4) => (x, y) => tone(r, t + (noise(x * s, y * s) - 0.5) * k + (hash(x, y) - 0.5) * k * 0.4, x, y);
  // 輪郭付きの部品。一度作ってずらしながら貼る
  function sprite(draw, edge = K) {
    const prev = T, buf = pool.pop() || new Uint32Array(A), keep = [bx0, by0, bx1, by1];
    bx0 = by0 = N; bx1 = by1 = 0;
    T = buf; draw(); T = prev;
    const e = edge ? rgb(edge) : 0, at = [], cl = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? e : 0);
        if (v) { at.push(i); cl.push(v); }
      }
    }
    const box = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1];
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    [bx0, by0, bx1, by1] = keep;
    return { at: Int32Array.from(at), cl: Uint32Array.from(cl), box };
  }
  function stamp(s, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * N + dx, at = s.at, cl = s.cl, b = s.box;
    for (let k = 0; k < at.length; k++) T[at[k] + d] = cl[k];
    if (at.length) grow(b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy);
  }
  const part = (draw, edge) => stamp(sprite(draw, edge));
  function still(draw) {
    const buf = new Uint32Array(A), prev = T;
    T = buf; draw(); T = prev;
    return buf;
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / 48 * Math.PI * 2 * k + ph);
  const pulse = (f, at, len) => { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffd866") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k > r / 2 ? c2 : c1;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    if (r > 2) { px(x - 1, y - 1, c2); px(x + 1, y - 1, c2); px(x - 1, y + 1, c2); px(x + 1, y + 1, c2); }
  }

  const PILE = R("123a1c 1c5424 286e2a 3a8c30 52aa36 72c83e 98e048 c4f264 ecff9c");
  const TOP = 46, BOT = 121;
  // 奥行き v(0〜1) と横位置 u(0〜1) から画面座標へ
  const quad = (u, v) => {
    const y = TOP + v * (BOT - TOP), x0 = 37 - v * 23, x1 = 127 + v * 23;
    return [x0 + (x1 - x0) * u, y];
  };

  // 画素ごとの毛足の明るさ（段数）を先に作る
  const level = new Int8Array(A).fill(-1);
  function tuft(x, y, t, len, lean) {
    for (let k = 0; k < len; k++) {
      const X = Math.round(x + lean * k / len), Y = Math.round(y - k);
      if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) continue;
      const v = t - 1 + Math.round(k / (len - 1 || 1) * 2.6);
      level[Y * N + X] = Math.max(0, Math.min(8, v));
      if (k < len - 1 && X + 1 < N - 2) level[Y * N + X + 1] = Math.max(0, Math.min(8, v - 2));
    }
  }
  function zone(u, v) {
    const m = Math.min(u, 1 - u) * 1.5, n = Math.min(v, 1 - v), d = Math.min(m, n);
    if (d < 0.07) return 3;
    if (d < 0.14) return 6;
    if (d < 0.19) return 2;
    const dia = Math.abs(u - 0.5) * 2.6 + Math.abs(v - 0.5) * 2.2;
    if (dia < 0.34) return 6;
    if (dia < 0.52) return 3;
    return 4;
  }
  {
    const body = still(() => poly([quad(0, 0), quad(1, 0), quad(1, 1), quad(0, 1)], "#ffffff"));
    for (let y = TOP; y <= BOT; y++) {
      for (let x = 10; x < 154; x++) {
        const i = y * N + x;
        if (!body[i]) continue;
        const v = (y - TOP) / (BOT - TOP), x0 = 37 - v * 23, x1 = 127 + v * 23, u = (x - x0) / (x1 - x0);
        level[i] = Math.max(0, Math.min(8, zone(u, v) - 1 + (noise(x * 0.22, y * 0.3) > 0.56 ? 1 : 0)));
      }
    }
    // 奥から手前へ毛を植える
    const rows = 40;
    for (let r = 0; r <= rows; r++) {
      const v = r / rows, cols = 58 + (r >> 2);
      for (let c = 0; c <= cols; c++) {
        const u = Math.max(0, Math.min(1, (c + (hash(c, r) - 0.5) * 0.9) / cols));
        const [x, y] = quad(u, Math.max(0, Math.min(1, v + (hash(r, c) - 0.5) / rows)));
        const t = zone(u, v) + Math.round((noise(x * 0.14, y * 0.2) - 0.5) * 2.4 + (hash(c + 3, r + 9) - 0.5) * 1.8);
        const edge = u < 0.02 || u > 0.98 ? (u < 0.5 ? -2.5 : 2.5) : 0;
        tuft(x, y + 1, t, 3 + ((hash(c * 3, r) * (3 + v * 2)) | 0), edge + (hash(r * 5, c) - 0.5) * 4);
      }
    }
    // 手前の厚み
    for (let x = 14; x <= 150; x++) {
      const len = 5 + ((hash(x, 99) * 5) | 0);
      for (let k = 0; k < len; k++) {
        const X = x + ((k > 3 && hash(x, 7) > 0.5) ? 1 : 0), i = (BOT + k) * N + X;
        level[i] = Math.max(0, (k < 2 ? 3 : 2) - (k > 4 ? 1 : 0) + (x % 3 === 0 ? 1 : x % 3 === 1 ? -1 : 0));
      }
    }
  }
  const pile = [], rim = [];
  for (let i = N; i < A - N; i++) {
    if (level[i] >= 0) pile.push(i);
    else if (level[i - 1] >= 0 || level[i + 1] >= 0 || level[i - N] >= 0 || level[i + N] >= 0) rim.push(i);
  }

  const boost = new Int8Array(96), soft = new Uint8Array(96);
  const phase = Uint8Array.from(pile, i => Math.round((i % N * 0.75 + ((i / N) | 0)) * 0.085 / (Math.PI * 2) * 96) % 96);

  const shadow = still(() => {
    poly([[38, 50], [130, 50], [154, 124], [150, 134], [20, 134], [13, 124]], "#cdc2d8");
    ell(84, 132, 66, 4, "#b4a8c4");
  });

  // 縁からはみ出す揺れる毛
  const fringe = [];
  for (let i = 0; i < 34; i++) fringe.push([quad(i / 33, 0), 0, -1, i]);
  for (let i = 1; i < 22; i++) { fringe.push([quad(0, i / 22), -1, -0.3, i + 40]); fringe.push([quad(1, i / 22), 1, -0.3, i + 70]); }

  function render(f) {
    out.set(shadow);
    T = out;
    const w = f / 48 * Math.PI * 2;
    for (const [[x, y], dx, dy, k] of fringe) {
      const s = Math.round(Math.sin(w * 2 - k * 0.45) * 1.3), len = 3 + hash(k, 5) * 3;
      const ex = x + dx * len + (dy === -1 ? s : 0), ey = y + dy * len + (dx ? s * 0.6 : 0);
      line(x - dx * 2, y - dy * 2, ex, ey, "#0c2814", 4);
      line(x - dx * 2, y - dy * 2, ex, ey, PILE[3 + k % 3], 2);
      px(ex, ey, PILE[6]);
    }
    for (const i of rim) out[i] = rgb("#0c2814");
    // 毛足を渡る光の波
    for (let p = 0; p < 96; p++) {
      const s = Math.sin(p / 96 * Math.PI * 2 - w);
      boost[p] = s > 0.86 ? 2 : s > 0.5 ? 1 : s < -0.8 ? -1 : 0;
      soft[p] = s > 0.5 && s <= 0.62 ? 1 : 0;
    }
    for (let n = 0; n < pile.length; n++) {
      const i = pile[n], p = phase[n];
      const l = level[i] + boost[p] - (soft[p] & i);
      out[i] = PILE[l < 0 ? 0 : l > 8 ? 8 : l];
    }
    [[54, 66, 0], [108, 62, 9], [82, 86, 18], [128, 100, 27], [38, 102, 36], [96, 112, 42]].forEach(([x, y, at]) =>
      spark(x, y, Math.round(pulse(f, at, 13) * 5), "#ffffff", "#e8ff90"));
    for (let i = 0; i < 6; i++) {
      const o = (f + i * 8) % 48, x = 30 + i * 21 + wave(f, 1, i * 2) * 3, y = 46 - o * 0.5 - (i % 3) * 3;
      if (Math.sin(o / 48 * Math.PI) > 0.5) { px(x, y, "#98e048"); px(x, y - 1, "#c4f264"); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_carpet_green_hi;
}
]);
