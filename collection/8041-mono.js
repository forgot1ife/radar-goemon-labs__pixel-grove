window.pixelBatch("8041-mono",[
function(){
const tufa_limestone_towers_mono = (() => {
  // 湖から白く突き出す石灰華の奇岩塔　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    // ごつごつした塔: こぶの積み重ね
    const tower = (cx, top, base, w, seed) => {
      const lumps = [];
      for (let y = base; y > top + 6; y -= 7) {
        const t = (base - y) / (base - top), half = w * (1 - t * 0.78);
        for (const s of [-0.55, 0.55, 0]) {
          const j = hash(y + seed, s * 10 + 7);
          lumps.push([cx + s * half + (j - 0.5) * 6, y + (s ? 0 : -3), Math.max(4, half * (s ? 0.55 : 0.72) + j * 3)]);
        }
      }
      lumps.push([cx, top + 7, 5], [cx + 1, top + 2, 3]);
      group(() => {
        for (const [x, y, r] of lumps) ell(x, y, r, r * 0.95, (px, py) => clamp(sph(x, y, r, r, 0, 0.62)(px, py) + (px > cx + w * 0.25 ? 0.22 : 0) - 0.05), 0);
      }, 3);
      for (let i = 0; i < 70; i++) {
        const t = hash(i, seed), y = base - t * (base - top - 8);
        const x = cx + (hash(seed, i) - 0.5) * 2 * w * (1 - t * 0.8);
        dot(x, y, 1); if (i % 2) dot(x + 1, y, 1); if (i % 5 === 0) { dot(x, y + 1, 1); dot(x, y - 1, 2); }
      }
    };
    bake("lake", () => {
      ell(78, 121, 66, 21, 1, 2);
      ell(78, 118, 66, 20, lin(78, 98, 78, 138, 0.72, 0.97), 2);
    });
    bake("rocks", () => {
      tower(42, 52, 116, 17, 3);
      tower(116, 46, 114, 18, 17);
      tower(79, 16, 122, 23, 9);
      for (const [x, y, r] of [[60, 124, 6], [101, 122, 5], [26, 118, 4], [132, 119, 5]]) ell(x, y, r, r * 0.7, sph(x, y - 1, r, r, 0, 0.7), 2);
    });
    // 根元の水面のさざ波
    const ph = f % 24 / 24;
    [[79, 122, 27], [42, 117, 19], [116, 115, 20]].forEach(([x, y, r], i) => {
      for (let n = 0; n < 2; n++) {
        const k = (ph + n * 0.5 + i * 0.17) % 1, R = r + k * 14;
        for (let a = 0.12; a < Math.PI - 0.1; a += 0.045) {
          if (Math.sin(a * 9 + i) < -0.3 + k) continue;
          const px = x + Math.cos(a) * R, py = y + Math.sin(a) * R * 0.3;
          if (((px - 78) / 62) ** 2 + ((py - 118) / 18) ** 2 < 1) { dot(px, py, 2); if (k < 0.5) dot(px, py + 1, 2); }
        }
      }
    });
    for (let i = 0; i < 7; i++) {
      const x = 24 + (i * 29) % 108, y = 126 + (i * 5) % 9, s = Math.round(3 * Math.sin(f * TAU / 24 + i));
      seg(x + s, y, x + s + 6, y, 0, 1);
    }
    twinkle(f, 2, 80, 16, 7);
    twinkle(f, 18, 41, 53, 5);
    twinkle(f, 32, 117, 47, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tufa_limestone_towers_mono;
},
function(){
const bg_iceland_black_sand_basalt_mono = (() => {
  // 黒砂の浜と柱状岩に白波が砕ける景　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    const inFrame = (x, y) => {
      const dx = Math.max(22 - x, 0, x - 134), dy = Math.max(22 - y, 0, y - 134);
      return x >= 14 && x <= 142 && y >= 14 && y <= 142 && dx * dx + dy * dy <= 66;
    };
    const fill = (has, d) => area(14, 14, 142, 142, (x, y) => inFrame(x, y) && has(x, y), d, 0);
    bake("sky", () => {
      rrect(14, 14, 129, 129, 8, 0.3, 3);
      // 雲と光芒
      fill((x, y) => y < 66, (x, y) => {
        const c = Math.sin(x * 0.07 + Math.sin(y * 0.16) * 1.6) + Math.sin(y * 0.23 + x * 0.025);
        let d = 0.42 - c * 0.2 + (30 - y) * 0.008;
        const a = Math.atan2(y - 14, x - 112);
        if (y > 36 && Math.sin(a * 17) > 0.35) d -= 0.28;
        if (Math.hypot(x - 112, (y - 24) * 1.8) < 17) d -= 0.5;
        return clamp(d);
      });
      // 海と水平線
      fill((x, y) => y >= 66, lin(78, 66, 78, 104, 0.45, 0.8));
      seg(16, 66, 140, 66, 1, 1);
      // 沖の岩塔
      poly([[97, 76], [103, 52], [106, 56], [110, 40], [115, 60], [118, 76]], 0.93, 1);
      poly([[121, 76], [125, 60], [129, 65], [133, 76]], 0.93, 1);
      seg(103, 54, 100, 72, 0.3, 1); seg(110, 43, 108, 68, 0.3, 1); seg(126, 62, 124, 73, 0.3, 1);
    });
    bake("shore", () => {
      fill((x, y) => y >= 112 - (x - 14) * 0.1 + Math.sin(x * 0.11 + 2) * 3, (x, y) => (hash(x, y) > 0.93 ? 0.2 : 0.96));
    });
    // 海の波線
    for (let i = 0; i < 16; i++) {
      const y = 69 + (i * 5) % 30, x = 62 + (i * 23 + f) % 72;
      seg(x, y, x + 4 + (y - 66) / 6, y, 0.05, 1);
    }
    const t = (f % 48) / 48;
    const adv = 0.5 - 0.5 * Math.cos(t * TAU);
    const shore = x => 112 - (x - 14) * 0.1 + Math.sin(x * 0.11 + 2) * 3;
    // 打ち寄せる白波
    const front = x => shore(x) - 5 + adv * 18 + Math.sin(x * 0.19 + t * TAU) * 3 + Math.sin(x * 0.43) * 1.5;
    for (let x = 15; x <= 141; x++) {
      const edge = front(x), from = Math.ceil(shore(x) - 14);
      for (let y = from; y <= edge && y < 140; y++) {
        if (!inFrame(x, y)) continue;
        const k = edge - y;
        const d = k < 4.5 ? 0 : Math.sin(x * 0.3 + y * 0.9 - t * TAU * 2) + Math.sin(x * 0.11 - y * 0.4) > 0.2 ? 0.05 : 0.55;
        dot(x, y, dith(d, x, y));
      }
    }
    for (let x = 15; x < 142; x++) { const y = front(x); if (inFrame(x, y + 2)) { dot(x, y + 1, 1); if (hash(x, f >> 2) > 0.7) dot(x, y + 3 + hash(x, 2) * 4, 2); } }
    // 玄武岩の六角柱
    bake("basalt", () => {
      [[15, 30], [25, 24], [35, 38], [45, 34], [55, 56], [21, 62], [33, 70], [45, 76], [57, 88], [17, 90], [68, 100]].forEach(([x, top], i) => {
        const w = 12, bot = 110 - (x - 14) * 0.1 + (i > 4 ? 8 : 0);
        fill((px, py) => px >= x - 1 && px <= x + w && py >= top - 1 && py <= bot, 1);
        fill((px, py) => px >= x && px < x + w - 1 && py >= top + 3 && py < bot, (px, py) => px < x + 4 ? 0.14 : px < x + 8 ? 0.52 : 0.92);
        poly([[x, top + 2], [x + 3, top - 1], [x + 7, top - 1], [x + 10, top + 2], [x + 7, top + 4], [x + 3, top + 4]], 0.25, 1);
        for (let y = top + 16 + (i % 3) * 4; y < bot - 6; y += 19) { seg(x, y, x + 3, y + 1, 0, 1); seg(x + 3, y + 1, x + 8, y, 1, 2); }
      });
    });
    // 柱の根元で砕けるしぶき
    if (adv > 0.45) {
      const k = (adv - 0.45) * 1.8, list = [];
      for (let i = 0; i < 16; i++) {
        list.push([60 + hash(i, 1) * 26 + (hash(i, 2) - 0.5) * 14 * k, 112 - k * (8 + hash(i, 3) * 22), 0.6 + hash(i, 4) * 2 * k]);
      }
      beads(list, 1);
    }
    // 海鳥
    for (const [bx, by, p] of [[62, 34, 0], [76, 44, 9]]) {
      const x = bx + Math.sin(f * TAU / 48 + p) * 5, w = Math.sin((f + p) * TAU / 12) * 3;
      path([[x - 6, by - w], [x, by], [x + 6, by - w]], 1, 2, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_iceland_black_sand_basalt_mono;
},
function(){
const curling_hack_rubber_mono = (() => {
  // 氷に埋め込むカーリングの蹴り台　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    bake("ice", () => {
      poly([[30, 30], [126, 30], [143, 122], [13, 122]], lin(40, 30, 110, 122, 0.22, 0), 3);
      poly([[13, 122], [143, 122], [140, 138], [16, 138]], lin(78, 122, 78, 138, 0.25, 0.8), 2);
      for (let i = 0; i < 9; i++) seg(20 + i * 14, 125 + (i % 3) * 2, 26 + i * 14, 135, 0, 1);
      seg(14, 123, 142, 123, 0, 2);
      // 氷の映り込みと削り跡
      for (const [x, y, l] of [[34, 40, 20], [42, 40, 9], [104, 104, 18], [116, 102, 10], [28, 106, 11]]) path([[x, y + l], [x + l * 0.6, y]], 0.4, 1);
      for (let i = 0; i < 110; i++) {
        const y = 33 + hash(i, 1) * 86, h = 48 + (y - 30) * 0.17;
        dot(78 + (hash(i, 2) - 0.5) * 2 * (h - 3), y, 1);
      }
      // スタートの線と中心線
      poly([[27, 48], [129, 48], [130, 55], [26, 55]], 0.75, 1);
      seg(28, 50, 128, 50, 0, 1);
      seg(78, 33, 78, 47, 0.8, 2); seg(78, 57, 78, 120, 0.8, 2);
    });
    const t = f % 24;
    const squeeze = t >= 12 && t < 18 ? 1 : 0;
    const hack = (cx, tone, lite) => {
      // くぼみ
      poly([[cx - 23, 66], [cx + 23, 66], [cx + 27, 112], [cx - 27, 112]], 0.55, 2);
      seg(cx - 24, 111, cx + 24, 111, 0, 2);
      const s = squeeze;
      poly([[cx - 17 + s, 71 + s], [cx + 17 - s, 71 + s], [cx + 20 - s, 99], [cx - 20 + s, 99]], tone, 3);
      poly([[cx - 20 + s, 99], [cx + 20 - s, 99], [cx + 19 - s, 108], [cx - 19 + s, 108]], Math.min(1, tone + 0.3), 2);
      for (let i = 0; i < 4; i++) {
        const y = 75 + i * 6.5 + s * (2 - i) * 0.5, w = 13 + i - s;
        rrect(cx - w, y, w * 2 + 1, 4, 2, lin(cx - w, y, cx + w, y, lite, Math.min(1, tone + 0.15)), 1);
        seg(cx - w + 2, y + 1, cx - w + 9, y + 1, 0, 1);
      }
      for (const sx of [-13, 0, 13]) ell(cx + sx, 104, 2, 2, lite, 1);
    };
    hack(48, 0.62, 0.05);
    hack(108, 0.97, 0.35);
    // 走る冷たい光
    const sx = -20 + (f * 6) % 240;
    area(16, 32, 140, 120, (x, y) => {
      const d = x + y * 0.7 - sx - 30;
      return (d >= 0 && d < 8 || d >= 12 && d < 15) && x > 30 - (y - 30) * 0.18 + 2 && x < 126 + (y - 30) * 0.18 - 2;
    }, 0, "in");
    twinkle(f, 0, 40, 36, 7);
    twinkle(f, 16, 122, 62, 5);
    twinkle(f, 30, 78, 116, 6);
    // 冷気
    for (let i = 0; i < 3; i++) {
      const k = (f + i * 16) % 48;
      beads([[20 + i * 56 + Math.sin(k * 0.3) * 3, 34 - k * 0.4, k < 30 ? 1.3 : 0.6]], 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curling_hack_rubber_mono;
},
function(){
const scottish_sporran_pouch_mono = (() => {
  // 三本の房が揺れる革と毛皮の腰袋　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    const sw = Math.sin(f * TAU / 24);
    const x0 = Math.round(1.5 * sw);
    // 銀の鎖
    bake("chain", () => { for (const s of [-1, 1]) {
      const pts = bez([78 + s * 62, 18], [78 + s * 54, 40], [78 + s * 34, 54], 8);
      pts.forEach((q, i) => {
        if (i % 2) ell(q[0], q[1], 2, 4.5, sph(q[0] - 1, q[1] - 2, 3, 5, 0, 0.6), 2, -s * 0.6);
        else { ell(q[0], q[1], 4.5, 4.5, sph(q[0] - 1, q[1] - 1, 6, 6, 0, 0.7), 2); ell(q[0], q[1], 1.5, 1.5, 1, 0); }
      });
      ell(78 + s * 62, 18, 6, 6, sph(76 + s * 62, 16, 8, 8, 0, 0.8), 2);
      ell(78 + s * 62, 18, 2, 2, 1, 0);
    } });
    // 毛皮の本体
    bake("fur", () => {
    const body = [[30, 62], [126, 62], [134, 84], [129, 108], [112, 126], [92, 134], [64, 134], [44, 126], [27, 108], [22, 84]];
    const fur = [];
    body.forEach((p, i) => {
      const q = body[(i + 1) % body.length];
      for (let n = 0; n < 4; n++) {
        const t = n / 4, x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t;
        const out2 = n % 2 && y > 66 ? 1.07 : 1;
        fur.push([78 + (x - 78) * out2, 92 + (y - 92) * out2]);
      }
    });
    poly(fur, sph(68, 82, 72, 60, 0, 0.42), 3);
    for (let i = 0; i < 90; i++) {
      const x = 32 + hash(i, 1) * 90, y = 78 + hash(i, 2) * 50;
      const bend = (x - 78) * 0.06;
      path([[x, y], [x + bend * 0.5, y + 4], [x + bend, y + 7]], 1, 1);
    }
    }, x0, 0);
    // 三本の房
    [[48, 0], [78, 1], [108, 2]].forEach(([x, i]) => {
      const s = Math.sin(f * TAU / 24 - i * 0.9) * 5;
      const kx = x + x0 + s * 0.6, ky = 97;
      path([[x + x0, 82], [kx, ky]], 0.5, 3, 1.5);
      // 房の束（白い毛先に黒い筋）
      poly([[kx - 6, ky + 8], [kx + 6, ky + 8], [kx + 11 + s, ky + 35], [kx + 6 + s, ky + 32], [kx + 3 + s, ky + 40], [kx + s, ky + 34], [kx - 4 + s, ky + 39], [kx - 6 + s, ky + 33], [kx - 11 + s, ky + 36]], 0, 3);
      for (const n of [-1, 0, 1]) path(bez([kx + n * 3, ky + 12], [kx + n * 5, ky + 22], [kx + n * 6 + s, ky + 33], 8), 1, 1);
      poly([[kx - 6, ky], [kx + 6, ky], [kx + 8, ky + 11], [kx - 8, ky + 11]], cylX(kx - 10, kx + 10, 0.3, 1), 2);
      seg(kx - 6, ky + 3, kx + 6, ky + 3, 0, 1); seg(kx - 7, ky + 8, kx + 7, ky + 8, 0, 1);
    });
    // 型押し革のふた
    bake("lid", () => {
    const x0 = 0;
    const lid = [[34, 50], [122, 50], [130, 58], [126, 76], [108, 74], [94, 82], [78, 86], [62, 82], [48, 74], [30, 76], [26, 58]].map(q => [q[0] + x0, q[1]]);
    poly(lid, (x, y) => clamp(cylY(46, 96, 0.35, 0.9)(x, y) + (hash(x >> 1, y >> 1) - 0.5) * 0.35), 3);
    const stitch = lid.map(q => [78 + x0 + (q[0] - 78 - x0) * 0.9, 65 + (q[1] - 65) * 0.78]);
    stitch.push(stitch[0]);
    for (let i = 1; i < stitch.length; i++) {
      const [a, b] = [stitch[i - 1], stitch[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4);
      for (let k = 0; k < n; k++) seg(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[0] + (b[0] - a[0]) * (k + 0.5) / n, a[1] + (b[1] - a[1]) * (k + 0.5) / n, 0, 1);
    }
    for (const s of [-1, 1]) {
      const cx = 78 + x0 + s * 28;
      path(bez([cx - s * 12, 64], [cx + s * 4, 52], [cx + s * 10, 64]), 0, 1);
      path(bez([cx + s * 10, 64], [cx + s * 4, 74], [cx - s * 2, 66]), 0, 1);
      ell(cx - s * 2, 64, 2, 2, 0, 1);
    }
    ell(78 + x0, 66, 11, 11, sph(74 + x0, 62, 15, 15, 0, 0.7), 2);
    ell(78 + x0, 66, 6, 6, sph(76 + x0, 64, 8, 8, 0.35, 1), 2);
    dot(75 + x0, 63, 2); dot(76 + x0, 63, 2); dot(75 + x0, 64, 2);
    }, x0, 0);
    twinkle(f, 6, 75 + x0, 62, 6);
    twinkle(f, 28, 18, 16, 5);
    twinkle(f, 40, 138, 16, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return scottish_sporran_pouch_mono;
},
function(){
const german_spezi_glass_mono = (() => {
  // コーラと橙の二層が美しい泡炭酸杯　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    const L = y => 42 + (y - 34) * 0.12, R = y => 112 - (y - 34) * 0.12;
    const wave = Math.sin(f * TAU / 24);
    bake("glass", () => {
      shadow(80, 139, 44, 6);
      poly([[40, 34], [114, 34], [102, 137], [52, 137]], lin(40, 34, 114, 34, 0.12, 0), 3);
    });
    const edge = (y0, x) => y0 + Math.sin(x * 0.13 + f * TAU / 24) * 2;
    // 上層コーラ
    area(40, 40, 114, 90, (x, y) => x > L(y) + 3 && x < R(y) - 3 && y >= edge(49, x) && y < edge(87, x), (x, y) => (x < L(y) + 10 ? 0.62 : x > R(y) - 8 ? 0.82 : 0.95), 0);
    // 下層オレンジ
    area(40, 84, 114, 130, (x, y) => x > L(y) + 3 && x < R(y) - 3 && y >= edge(87, x) && y <= 128, (x, y) => clamp(cylX(36, 118, 0.06, 0.55)(x) + (y - 100) * 0.004), 0);
    for (let x = 48; x < 108; x++) {
      dot(x, edge(87, x), 2); dot(x, edge(87, x) + 1, 2);
      if (hash(x, 3) > 0.55) dot(x, edge(87, x) - 1 - hash(x, f >> 2) * 3, 2);
    }
    // 泡の表面
    const foam = [];
    for (let i = 0; i < 16; i++) foam.push([47 + i * 4.1, 47 + Math.sin(i * 2.3 + f * TAU / 16) * 1.5, 2.2 + (i % 3) * 0.7]);
    beads(foam, 1);
    // 立ちのぼる泡
    for (let i = 0; i < 24; i++) {
      const k = (f * (1 + (i % 2)) + i * 13) % 48, y = 126 - k * 1.55;
      const x = 56 + hash(i, 7) * 42 + Math.sin((k + i) * 0.45) * 2;
      const r = i % 5 === 0 ? 2.5 : i % 3 === 0 ? 1.5 : 0.7;
      if (y < 53) continue;
      if (y > edge(87, x) && r > 1) { ell(x, y, r, r, 0, 1); }
      else if (y > edge(87, x)) { dot(x, y, 2); dot(x + 1, y, 2); dot(x, y + 1, 2); dot(x + 1, y + 1, 1); }
      else if (r > 1) { beads([[x, y, r - 0.5]], 0.8); dot(x, y, r > 2 ? 1 : 2); }
      else { dot(x, y, 2); dot(x, y + 1, 2); }
    }
    // ガラスの反射と厚底
    path([[47, 56], [53, 118]], 0, 3);
    path([[55, 62], [56, 74]], 0, 1);
    path([[103, 96], [100, 122]], 0, 2);
    seg(52, 130, 102, 130, 1, 2);
    seg(56, 134, 98, 134, 0.5, 2);
    ell(77, 34, 37, 4, (x, y) => (((x - 77) / 33) ** 2 + ((y - 34) / 2.5) ** 2 < 1 ? 0.1 : 0), 2);
    // ストロー
    seg(61, 18, 56, 14, 0.9, 7, 2);
    seg(61, 18, 68, 46, 0.6, 7, 2);
    seg(60, 19, 66, 44, 0, 2);
    // 輪切りオレンジ
    const ox = 112, oy = 36, a = wave * 0.12;
    ell(ox, oy, 24, 24, 0.55, 3);
    ell(ox, oy, 20, 20, 0, 0);
    ell(ox, oy, 17, 17, sph(ox - 4, oy - 4, 24, 24, 0.05, 0.5), 0);
    for (let i = 0; i < 8; i++) {
      const t = i / 8 * TAU + a;
      seg(ox, oy, ox + Math.cos(t) * 18, oy + Math.sin(t) * 18, 0, 2);
      for (const r of [8, 12]) dot(ox + Math.cos(t + 0.39) * r, oy + Math.sin(t + 0.39) * r, 1);
    }
    ell(ox, oy, 3, 3, 0, 1);
    // 水滴
    for (const [x, y, p] of [[50, 66, 0], [98, 72, 20], [92, 112, 34]]) {
      const k = (f + p) % 48, yy = y + (k > 30 ? (k - 30) * 0.6 : 0);
      ell(x, yy, 1.8, 2.5, 0, 1); dot(x, yy + 1, 1);
    }
    twinkle(f, 10, 46, 40, 6);
    twinkle(f, 30, 104, 54, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return german_spezi_glass_mono;
},
function(){
const wooden_ball_cup_catapult_mono = (() => {
  // てこで木玉をカップへ飛ばす投玉玩具　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    const wood = (lo, hi) => (x, y) => clamp(lo + (hi - lo) * 0.5 + Math.sin(y * 1.1 + Math.sin(x * 0.09) * 3) * (hi - lo) * 0.5);
    // てこの角度: 正なら左端が下
    const a = f < 8 ? 0.27 : f < 11 ? 0.27 - (f - 7) * 0.18 : f < 38 ? -0.27 : f < 44 ? -0.27 + (f - 37) * 0.09 : 0.27;
    const px = 55, py = 108;
    const end = (u, v) => [px + u * Math.cos(a) + v * Math.sin(a), py - u * Math.sin(a) + v * Math.cos(a)];
    bake("base", () => {
      shadow(78, 141, 64, 5);
      poly([[22, 124], [134, 124], [143, 133], [13, 133]], wood(0, 0.3), 2);
      rrect(13, 133, 131, 8, 2, wood(0.3, 0.75), 2);
      // カップ台
      poly([[109, 102], [125, 102], [131, 128], [103, 128]], cylX(101, 133, 0, 0.75), 2);
      ell(117, 127, 16, 4, wood(0.1, 0.5), 2);
    });
    // 支点の三角
    poly([[px, py + 1], [px + 17, 128], [px - 17, 128]], lin(px - 14, 110, px + 14, 128, 0.15, 0.85), 3);
    seg(px - 1, py + 6, px - 12, 126, 0, 2);
    // てこの板と受け皿
    poly([end(-42, -4), end(40, -4), end(40, 4), end(-42, 4)], wood(0.05, 0.4), 3);
    path([end(-40, -2), end(38, -2)], 0, 1);
    const cupL = [end(-44, -10), end(-40, -4), end(-26, -4), end(-22, -10)];
    path(cupL, 0.45, 4, 1.5);
    ell(px, py, 5, 5, sph(px - 2, py - 2, 7, 7, 0, 0.8), 2);
    dot(px, py, 1);
    // 右のカップ
    const cup = [[96, 72], [138, 72], [134, 90], [126, 100], [117, 103], [108, 100], [100, 90]];
    ell(117, 72, 21, 7, 0.9, 3);
    // 赤い木玉
    let bx, by;
    const home = a0 => [px - 33 * Math.cos(a0) - 13 * Math.sin(a0), py + 33 * Math.sin(a0) - 13 * Math.cos(a0)];
    if (f < 10) [bx, by] = home(a);
    else if (f < 26) {
      const t = (f - 10) / 16, s = home(-0.27);
      bx = s[0] + (117 - s[0]) * t; by = s[1] + (68 - s[1]) * t - 44 * 4 * t * (1 - t) * 0.82;
    } else if (f < 38) {
      bx = 117; by = [70, 73, 71, 68, 70, 71][f - 26] || 71;
    } else {
      const t = (f - 37) / 10, e = home(0.27);
      bx = 117 + (e[0] - 117) * t; by = 71 + (e[1] - 71) * t - 34 * 4 * t * (1 - t);
    }
    const ball = () => {
      ell(bx, by, 11, 11, sph(bx - 3, by - 4, 13, 13, 0.3, 1), 3);
      ell(bx - 4, by - 5, 2.5, 2, 0, 0);
      path(bez([bx - 8, by + 2], [bx, by + 6], [bx + 8, by]), 0.55, 1);
    };
    const inCup = f >= 25 && f < 39;
    if (inCup) ball();
    // カップ手前側
    poly(cup.slice(0, 1).concat(bez([96, 72], [117, 86], [138, 72], 10), cup.slice(1)), cylX(94, 140, 0, 0.7), 3);
    path(bez([96, 72], [117, 86], [138, 72], 16), 0, 2);
    path(bez([100, 85], [117, 98], [134, 85], 16), 0.75, 4);
    if (!inCup) {
      // 飛ぶ軌跡
      if (f >= 12 && f < 26) {
        const s = home(-0.27);
        for (let i = 1; i <= 4; i++) {
          const t = (f - 10 - i * 1.6) / 16;
          if (t > 0) beads([[s[0] + (117 - s[0]) * t, s[1] + (68 - s[1]) * t - 44 * 4 * t * (1 - t) * 0.82, 3 - i * 0.6]], 1);
        }
      }
      ball();
    }
    if (f >= 8 && f < 13) { for (const d of [-8, 0, 8]) seg(22 + d, 130 - f, 22 + d * 1.3, 124 - f, 0, 2, 1); seg(94, 126, 98, 116, 0, 2, 1); }
    if (f >= 26 && f < 33) {
      const k = f - 26;
      for (const s of [-1, 1]) for (const [dx, dy] of [[15, -6], [10, -15]]) seg(117 + s * (dx + k * 0.6), 68 + dy - k, 117 + s * (dx + 4 + k * 0.6), 68 + dy - 4 - k, 0, 2, 1);
    }
    twinkle(f, 28, 117, 56, 7);
    twinkle(f, 44, 138, 92, 4);
    twinkle(f, 0, 70, 128, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_ball_cup_catapult_mono;
},
function(){
const ceramic_swallow_wall_vase_mono = (() => {
  // 小花を挿す燕型の青い陶器壁掛け花器　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    const s = Math.sin(f * TAU / 24);
    const glaze = (cx, cy, rx, ry) => sph(cx, cy, rx, ry, 0.45, 1);
    const feather = pts => { path(pts, 0, 1); };
    // 奥の翼
    bake("bird", () => {
    poly([[70, 80], [62, 54], [42, 34], [18, 22], [40, 24], [66, 34], [84, 52], [92, 76]], glaze(56, 42, 46, 40), 3);
    feather(bez([72, 70], [58, 40], [30, 27]));
    feather(bez([80, 62], [68, 40], [48, 30]));
    // 尾羽
    poly([[96, 90], [120, 100], [144, 128], [128, 122], [110, 108], [90, 102]], glaze(108, 98, 34, 26), 3);
    poly([[90, 96], [106, 112], [114, 142], [104, 128], [92, 114], [80, 104]], glaze(96, 108, 26, 30), 3);
    feather([[104, 100], [136, 122]]); feather([[94, 108], [111, 135]]);
    // 胴
    const body = [[16, 68], [26, 58], [42, 54], [58, 60], [76, 72], [98, 84], [108, 98], [94, 108], [74, 112], [54, 106], [36, 94], [24, 80]];
    poly(body, glaze(46, 68, 70, 50), 3);
    // くちばし
    poly([[24, 61], [11, 70], [22, 73]], 0.7, 2);
    seg(13, 70, 24, 68, 0, 1);
    // 喉とお腹
    poly([[23, 74], [30, 78], [42, 80], [52, 86], [48, 98], [36, 92], [27, 83]], hat(3, 1, 1, 1), 1);
    poly([[50, 87], [66, 94], [84, 95], [100, 94], [104, 99], [92, 106], [74, 109], [56, 104], [47, 97]], sph(62, 92, 48, 26, 0, 0.55), 1);
    // 目
    ell(35, 68, 5.5, 5.5, 0, 0);
    ell(35, 68, 3.5, 3.5, 1, 0); dot(33, 66, 2); dot(34, 66, 2); dot(33, 67, 2);
    path(bez([22, 62], [34, 55], [50, 60]), 0, 2);
    // 花を挿すくぼみ
    ell(75, 76, 13, 6, 0, 1, 0.45);
    ell(75, 77, 10, 4, 1, 0, 0.45);
    // 手前の翼
    const wing = [[62, 84], [80, 78], [100, 66], [120, 46], [144, 24], [138, 52], [130, 58], [133, 63], [118, 76], [121, 80], [104, 90], [84, 96], [68, 94]];
    poly(wing, glaze(104, 58, 58, 50), 3);
    feather(bez([70, 88], [108, 74], [139, 31]));
    feather(bez([82, 93], [108, 88], [126, 72]));
    feather(bez([96, 90], [116, 80], [132, 60]));
    });
    // 陶器の艶（動く）
    const g1 = (f % 24) / 24;
    path(bez([78, 82], [104, 68], [128, 42], 24).slice(2 + Math.round(g1 * 12), 9 + Math.round(g1 * 12)), 0, 3);
    path(bez([34, 34], [52, 40], [68, 56], 16).slice(Math.round(g1 * 8), 6 + Math.round(g1 * 8)), 0, 2);
    path(bez([38, 58], [56, 62], [68, 72]), 0, 2);
    // 小花
    const fx = 76 + Math.round(5 * s), fy = 34 + Math.round(Math.abs(s));
    const stem = bez([75, 77], [70, 58], [fx, fy + 6], 12);
    path(stem, 0.35, 3, 2);
    poly([[72, 66], [62, 62], [56, 52 + s], [68, 55], [73, 62]], 0.4, 2);
    seg(71, 63, 61, 56 + s, 0, 1);
    poly([[72, 58], [82, 56], [89, 48 - s], [78, 48], [73, 53]], 0.25, 2);
    seg(75, 55, 84, 51 - s, 1, 1);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU - Math.PI / 2 + s * 0.18;
      const x = fx + Math.cos(a) * 10, y = fy + Math.sin(a) * 9;
      ell(x, y, 8, 6.5, sph(x - 2, y - 2, 11, 10, 0, 0.35), 2, a);
      seg(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, fx + Math.cos(a) * 9, fy + Math.sin(a) * 8, 0.6, 1);
    }
    ell(fx, fy, 4.5, 4.5, sph(fx - 1, fy - 1, 6, 6, 0.3, 0.9), 2);
    twinkle(f, 4, 122, 46, 7);
    twinkle(f, 20, 36, 34, 5);
    twinkle(f, 36, 60, 76, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_swallow_wall_vase_mono;
},
function(){
const raw_cobalt_glass_cullet_mono = (() => {
  // 深い群青に透けるコバルト硝子原塊　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    bake("rock", () => {
    const facet = (pts, base) => {
      poly(pts, (x, y) => clamp(base + (hash(x >> 3, (y + x) >> 4) - 0.5) * 0.1), 0);
      path(pts.concat([pts[0]]), 0, 1);
    };
    shadow(80, 137, 66, 7);
    const big = [[62, 14], [96, 22], [118, 56], [122, 96], [100, 128], [54, 132], [30, 108], [28, 70], [40, 36]];
    poly(big, 1, 3);
    facet([[62, 14], [96, 22], [82, 46], [54, 40]], 0.22);
    facet([[62, 14], [54, 40], [40, 36]], 0.55);
    facet([[96, 22], [118, 56], [82, 46]], 0.66);
    facet([[40, 36], [54, 40], [46, 80], [28, 70]], 0.8);
    facet([[54, 40], [82, 46], [88, 90], [46, 80]], 0.62);
    facet([[82, 46], [118, 56], [88, 90]], 0.38);
    facet([[118, 56], [122, 96], [88, 90]], 0.9);
    facet([[28, 70], [46, 80], [54, 132], [30, 108]], 0.97);
    facet([[46, 80], [88, 90], [74, 118]], 0.78);
    facet([[46, 80], [74, 118], [54, 132]], 0.52);
    facet([[88, 90], [122, 96], [100, 128]], 0.7);
    facet([[88, 90], [100, 128], [54, 132], [74, 118]], 0.93);
    path([[59, 20], [86, 25]], 0, 3);
    path([[58, 46], [52, 74]], 0, 2);
    path([[94, 56], [108, 60], [96, 74]], 0, 1);
    path([[62, 88], [72, 104], [70, 110]], 0, 1);
    // 貝殻状の割れ口
    for (let i = 0; i < 4; i++) path(bez([56 + i * 6, 76 - i * 5], [72 + i * 5, 76 - i * 4], [78 + i * 4, 88 - i * 7], 8), 0.3, 1);
    // 小さなかけら
    const small = (pts, mid, tones) => {
      poly(pts, 1, 3);
      pts.forEach((p, i) => facet([p, pts[(i + 1) % pts.length], mid], tones[i % tones.length]));
    };
    small([[112, 100], [130, 92], [142, 112], [136, 132], [112, 134], [106, 120]], [123, 110], [0.25, 0.65, 0.9, 0.97, 0.75, 0.45]);
    small([[14, 118], [26, 106], [40, 116], [42, 134], [22, 136]], [28, 119], [0.3, 0.55, 0.95, 0.85, 0.5]);
    });
    // 斜めに流れる光
    const s = -10 + f * 6;
    for (let y = 16; y < 134; y++) for (let x = 16; x < 142; x++) {
      const d = x + y * 0.6 - s, i = y * S + x;
      if (((d >= 0 && d < 11) || (d >= 15 && d < 19)) && g[i] === 1 && (x + y) % 2 === 0 &&
        g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S]) g[i] = 2;
    }
    twinkle(f, 0, 62, 16, 8);
    twinkle(f, 12, 114, 56, 6);
    twinkle(f, 24, 46, 80, 7);
    twinkle(f, 36, 130, 94, 5);
    twinkle(f, 42, 27, 107, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_cobalt_glass_cullet_mono;
},
function(){
const korean_gayageum_zither_mono = (() => {
  // 十二本の雁足と絹弦が並ぶ韓国の伽耶琴　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    // a: 胴の長さ方向, b: 幅方向
    const P = (a, b) => [34 + a * 0.79 + b * 0.5, 107 - a * 0.55 + b * 0.76];
    const Q = list => list.map(q => P(q[0], q[1]));
    const grain = (x, y) => {
      const b = (x - 32) * 0.52 + (y - 108) * 0.78, a = (x - 32) * 0.7 - (y - 108) * 0.5;
      return clamp(0.56 + Math.sin(b * 0.9 + Math.sin(a * 0.07) * 3) * 0.3);
    };
    bake("body", () => {
      // 側板（厚み）
      poly(Q([[-2, 25], [119, 25], [119, -25], [119, -25]]).concat(Q([[119, 25]])), 0.9, 0);
      poly([P(-2, 25), P(119, 25), [P(119, 25)[0], P(119, 25)[1] + 10], [P(-2, 25)[0], P(-2, 25)[1] + 10]], 0.88, 3);
      poly([P(119, -25), P(119, 25), [P(119, 25)[0], P(119, 25)[1] + 10], [P(119, -25)[0], P(119, -25)[1] + 8]], 0.7, 2);
      poly(Q([[-2, -25], [119, -25], [119, 25], [-2, 25]]), grain, 3);
      path([P(1, -23), P(117, -23)], 0, 1);
      path([[P(0, 25)[0], P(0, 25)[1] + 3], [P(117, 25)[0], P(117, 25)[1] + 3]], 0, 1);
      // 両端の枕木
      poly(Q([[105, -25], [112, -25], [112, 25], [105, 25]]), 0.15, 2);
      poly(Q([[7, -25], [13, -25], [13, 25], [7, 25]]), 0.95, 2);
      path([P(8, -23), P(8, 23)], 0, 1);
      // 羊の角の形をした尾部
      for (const s of [-1, 1]) {
        path(Q([[0, s * 17], [-7, s * 23], [-13, s * 29], [-10, s * 34], [-4, s * 31]]), 0.12, 6, 2);
        path(Q([[-1, s * 17], [-7, s * 22], [-11, s * 27]]), 0.6, 2);
      }
    });
    // 十二本の絹弦と雁足
    const wave = Math.floor(f / 3) % 16;
    for (let i = 0; i < 12; i++) {
      const b = -20 + i * 3.7;
      const bridge = 74 - i * 4.4;
      const amp = wave === i ? 2.6 : (wave === i + 1 ? 1.4 : (wave === i + 2 ? 0.7 : 0));
      const pts = [];
      for (let n = 0; n <= 16; n++) {
        const t = n / 16, a = 10 + t * 99;
        const v = a > bridge ? Math.sin((a - bridge) / (109 - bridge) * Math.PI) * amp * (f % 2 ? 1 : -1) : 0;
        pts.push(P(a, b + v));
      }
      path(pts.map(q => [q[0], q[1] + 1]), 1, 1);
      path(pts, 0, 1);
      if (amp > 2) path(pts.slice(9, 15).map(q => [q[0], q[1] - 2]), 0, 1);
    }
    for (let i = 0; i < 12; i++) {
      const b = -20 + i * 3.7, a = 74 - i * 4.4;
      const c = P(a, b);
      poly([[c[0] - 4, c[1] + 4], [c[0] - 1, c[1] - 3], [c[0] + 1, c[1] - 3], [c[0] + 4, c[1] + 4], [c[0], c[1] + 1]], 0.05, 1);
    }
    // 紅の房
    const sw = Math.sin(f * TAU / 24) * 3;
    [[-3, -9, 0], [-4, 19, 1]].forEach(([a, b, n]) => {
      const c = P(a, b), kx = c[0] - (n ? 2 : 10) + sw * 0.4, ky = c[1] + (n ? 8 : 16);
      path([P(9, b - 2), c, [kx, ky]], 0.95, 2, 1.5);
      poly([[kx - 3, ky + 5], [kx + 3, ky + 5], [kx + 7 + sw, ky + 21], [kx - 7 + sw, ky + 21]], 0.62, 2);
      for (const k of [-1, 0, 1]) path(bez([kx + k * 2, ky + 7], [kx + k * 3, ky + 13], [kx + k * 4 + sw, ky + 20], 6), 0, 1);
      ell(kx, ky + 2, 4, 4, sph(kx - 1, ky, 5, 5, 0, 0.9), 2);
      seg(kx - 3, ky + 6, kx + 3, ky + 6, 0, 1);
    });
    // 響きの音符
    for (let i = 0; i < 2; i++) {
      const k = (f + i * 24) % 48;
      if (k < 30) {
        const x = 34 + i * 74 + Math.sin(k * 0.3) * 4, y = (i ? 116 : 48) - k * 0.8;
        group(() => { ell(x, y, 4, 3, 1, 0, -0.4); seg(x + 3, y, x + 3, y - 11, 1, 2); seg(x + 3, y - 11, x + 8, y - 7, 1, 2); }, 0);
        dot(x - 1, y - 1, 2); dot(x, y - 1, 2);
      }
    }
    twinkle(f, 8, 112, 42, 5);
    twinkle(f, 30, 66, 68, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return korean_gayageum_zither_mono;
},
function(){
const linen_banneton_basket_mono = (() => {
  // 渦巻き粉模様が残る籐のパン発酵かご　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を網点にする
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 外側の黒い輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, has, fill, line) {
    const clip = line === "in", lw = clip ? 0 : line === undefined ? 2 : line;
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(S - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!has(x, y)) continue;
        const d = fn ? fill(x, y) : fill;
        if (d === null) continue;
        idx.push(i); val.push(dith(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, fill, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, fill, line);
  }
  // 太さ w の折れ線。d は濃さ、edge は外側の黒ふち
  function path(p, d, w, edge) {
    const h = (w || 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if ((w || 1) <= 1 && !edge) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          dot(x, y, dith(d, x, y));
        }
      } else cap(x0, y0, x1, y1, h, h, d, edge || 0);
    }
  }
  const seg = (x0, y0, x1, y1, d, w, edge) => path([[x0, y0], [x1, y1]], d, w, edge);
  // 二次曲線の点列
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // まとめて一つの形として輪郭を付ける
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 左上から光が当たる球の濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let d = hi - (hi - lo) * clamp((-0.48 * u - 0.6 * v + 0.64 * z) * 1.2 - 0.05);
      if (u * 0.6 + v * 0.8 > 0.6 && z < 0.5) d -= 0.28;
      return clamp(d);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return u > 0.82 ? lo + (hi - lo) * 0.45 : lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
    };
  }
  function cylY(y0, y1, lo, hi) {
    const c = cylX(y0, y1, lo, hi);
    return (x, y) => c(y);
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  }
  const hat = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  // 黒ふち付きの白い十字の光
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const x = Math.round(q[0]), y = Math.round(q[1]);
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((k - f + seed * 7 + 240) % 24 >= 15) continue;
      list.push([x + Math.sin(k * 0.2 - f * TAU / 24 + seed) * 4, y - k, k < h - 8 ? 1.5 : 0.7]);
    }
    beads(list, 1.3);
  }
  // 地面に落ちる網の影
  function shadow(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v;
        if (r <= 1 && dith(r < 0.55 ? 0.5 : 0.25, x, y) === 1) dot(x, y, 1);
      }
    }
  }

  function scene(f) {
    bake("basket", () => {
      shadow(80, 130, 70, 14);
      const cx = 78;
      // 側面の巻き
      for (let k = 3; k >= 0; k--) {
        const y = 76 + k * 9, rx = 65 - k * 2.5;
        ell(cx, y, rx, 36 - k, cylX(cx - rx - 4, cx + rx + 4, 0.05, 0.8), 2);
        for (let a = 0.08; a < Math.PI - 0.05; a += 0.13) {
          const x = cx + Math.cos(a) * rx, yy = y + Math.sin(a) * (36 - k);
          path([[x + 2, yy - 7], [x - 2, yy - 1]], 1, 1);
        }
      }
      // 上面の縁と内側の渦
      ell(cx, 72, 65, 37, cylX(8, 148, 0, 0.45), 2);
      for (let a = 0; a < TAU; a += 0.11) {
        const x = cx + Math.cos(a) * 60.5, y = 72 + Math.sin(a) * 33.5;
        path([[x - Math.sin(a) * 3 + Math.cos(a) * 3, y + Math.cos(a) * 2 + Math.sin(a) * 2], [x + Math.sin(a) * 2 - Math.cos(a) * 2, y - Math.cos(a) * 2 - Math.sin(a) * 1.5]], 1, 1);
      }
      ell(cx, 72, 55, 29, 1, 0);
      ell(cx, 74, 53, 27, lin(cx - 20, 48, cx + 20, 100, 0.62, 0.12), 0);
      const turns = 4.3, steps = 330;
      const spiral = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, a = t * turns * TAU, r = 1 - t * 0.93;
        spiral.push([cx + Math.cos(a) * 52 * r, 74 + Math.sin(a) * 26.5 * r]);
      }
      for (let i = 0; i < steps; i++) path([spiral[i], spiral[i + 1]], 1, 2);
      for (let i = 0; i < steps; i++) path([[spiral[i][0], spiral[i][1] + 2], [spiral[i + 1][0], spiral[i + 1][1] + 2]], 0, 1);
      // 打ち粉
      for (let i = 0; i < 560; i++) {
        const a = hash(i, 1) * TAU, r = Math.pow(hash(i, 2), 0.9);
        const x = cx - 4 + Math.cos(a) * r * 34, y = 71 + Math.sin(a) * r * 17;
        dot(x, y, 2); if (i % 4 === 0) { dot(x + 1, y, 2); dot(x, y + 1, 2); }
      }
      for (const [x, y] of [[36, 52], [112, 90], [122, 60], [46, 94]]) for (let i = 0; i < 22; i++) dot(x + (hash(i, x) - 0.5) * 14, y + (hash(y, i) - 0.5) * 7, 2);
    });
    // 舞い上がる小麦粉
    const list = [];
    for (let i = 0; i < 18; i++) {
      const k = (f + i * 8) % 48;
      if (k >= 34) continue;
      const x = 24 + hash(i, 5) * 108 + Math.sin((k + i * 3) * 0.22) * 4;
      const y = 50 + hash(i, 6) * 36 - k * (0.8 + hash(i, 7) * 0.5);
      list.push([x, Math.max(10, y), k < 8 ? 0.8 : k < 22 ? (i % 3 ? 1.4 : 2.4) : 0.6]);
    }
    beads(list, 1.2);
    twinkle(f, 4, 34, 62, 5);
    twinkle(f, 20, 100, 66, 6);
    twinkle(f, 36, 70, 40, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return linen_banneton_basket_mono;
}
]);
