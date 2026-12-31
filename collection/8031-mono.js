window.pixelBatch("8031-mono",[
function(){
const food_korokke_cabbage_mono = (() => {
  // 揚げたて俵型コロッケと千切りキャベツ　12fps・48コマ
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
    bake("plate", () => {
      ell(78, 112, 66, 28, cylX(8, 148, 0.2, 0.75), 3);
      ell(78, 107, 65, 26, 0, 1);
      ell(78, 107, 54, 20, lin(78, 86, 78, 127, 0.4, 0), 0);
      ell(78, 109, 52, 18, 0.04, 0);
      // 千切りキャベツの山
      ell(60, 79, 45, 30, sph(52, 66, 54, 40, 0.05, 0.6), 2);
      for (let i = 0; i < 90; i++) {
        const a = hash(i, 1) * TAU, r = Math.sqrt(hash(i, 2));
        const x = 60 + Math.cos(a) * r * 44, y = 77 + Math.sin(a) * r * 28;
        const b = hash(i, 4) * TAU;
        const p = bez([x - Math.cos(b) * 8, y - Math.sin(b) * 5], [x + Math.sin(b) * 6, y - 7], [x + Math.cos(b) * 8, y + Math.sin(b) * 5], 8);
        path(p, i % 4 ? 0 : 0.25, 2, 1);
      }
    });
    const croq = (cx, cy, a, seed) => {
      const c = Math.cos(a), s = Math.sin(a);
      const ax = cx - c * 14, ay = cy - s * 14, bx = cx + c * 14, by = cy + s * 14;
      cap(ax, ay, bx, by, 16, 16, (x, y) => {
        const v = ((y - cy) * c - (x - cx) * s) / 16, u = ((x - cx) * c + (y - cy) * s) / 32;
        return clamp(0.22 + v * 0.45 + u * u * 0.3 + (hash((x >> 1) + seed, y >> 1) - 0.5) * 0.55);
      }, 3);
      // ころもの粒
      for (let i = 0; i < 54; i++) {
        const u = (hash(i, seed) - 0.5) * 54, v = (hash(seed, i) - 0.55) * 24;
        const x = cx + u * c - v * s, y = cy + u * s + v * c;
        if (i % 3) { dot(x, y, 2); dot(x + 1, y, 2); dot(x + 1, y + 1, 1); dot(x, y + 1, 1); }
        else { dot(x, y, 1); dot(x + 1, y - 1, 2); }
      }
      for (let i = -28; i <= 28; i += 7) {
        const x = cx + i * c + 15 * s, y = cy + i * s - 15 * c;
        if (Math.abs(i) < 22) ell(x, y + 1, 2.5, 2, 0.15, 1);
      }
      const sauce = [];
      for (let i = 0; i <= 6; i++) {
        const u = -21 + i * 7, v = i % 2 ? 2 : -9;
        sauce.push([cx + u * c - v * s, cy + u * s + v * c]);
      }
      path(sauce, 0.93, 4, 1);
      for (let i = 1; i < 6; i += 2) seg(sauce[i][0] - 1, sauce[i][1] - 1, sauce[i][0] - 3, sauce[i][1] - 4, 0, 1);
    };
    bake("croq", () => {
      croq(98, 92, 0.3, 11);
      croq(64, 110, -0.14, 5);
      // レモン
      poly([[106, 116], [132, 100], [136, 112], [124, 122]], 0.12, 2);
      seg(109, 117, 124, 120, 1, 1); seg(114, 114, 127, 119, 0.5, 1); seg(122, 108, 131, 115, 0.5, 1);
    });
    steam(50, 80, 42, f, 0);
    steam(78, 66, 46, f, 1.6);
    steam(108, 62, 40, f, 3.1);
    twinkle(f, 6, 48, 100, 4);
    twinkle(f, 22, 104, 76, 4);
    twinkle(f, 38, 24, 108, 5);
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
return food_korokke_cabbage_mono;
},
function(){
const olfactory_bulb_scent_mono = (() => {
  // 香りを捉える黄金の鼻腔嗅球　12fps・48コマ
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
    const lit = Math.floor(f / 8) % 6;
    const gx = [41, 66, 91, 115];
    const on = i => [0, 1, 2, 3, -1, -1][lit] === i;
    // 嗅球
    bake("bulb", () => {
    ell(78, 36, 58, 22, sph(62, 28, 72, 32, 0.05, 0.75), 3);
    for (let i = 0; i < 120; i++) {
      const x = 26 + hash(i, 5) * 104, y = 20 + hash(i, 8) * 30;
      if (((x - 78) / 54) ** 2 + ((y - 36) / 19) ** 2 < 1) { dot(x, y, 1); if (i % 2) dot(x + 1, y, 2); }
    }
    path(bez([126, 30], [140, 22], [141, 34]), 0.35, 6, 2);
    for (const x of gx) {
      for (const d of [-5, 0, 5]) path(bez([x, 56], [x + d, 68], [x + d * 1.6, 80]), 0, 2, 1);
      ell(x, 54, 13, 12, sph(x - 4, 49, 16, 16, 0.1, 0.95), 2);
      dot(x - 5, 49, 2); dot(x - 4, 48, 2); dot(x - 4, 49, 2);
    }
    });
    gx.forEach((x, i) => {
      if (on(i)) {
        ell(x, 54, 13, 12, sph(x - 2, 52, 18, 18, 0, 0.2), 2);
        const k = f % 8, R = 15 + (k >> 1);
        for (let n = 0; n < 12; n++) {
          const a = n / 12 * TAU + 0.26;
          seg(x + Math.cos(a) * R, 54 + Math.sin(a) * R, x + Math.cos(a) * (R + 3), 54 + Math.sin(a) * (R + 3), 0, 2, 1);
        }
        spark(x - 4, 49, 4);
      }
    });
    // 篩板（小孔のある骨の板）
    bake("plate", () => {
    rrect(20, 74, 116, 14, 5, cylY(73, 89, 0, 0.45), 2);
    for (let x = 27; x < 132; x += 8) { ell(x, 81 + (x % 16 < 8 ? -2 : 2), 2, 1.6, 1, 0); dot(x + 1, 83 + (x % 16 < 8 ? -2 : 2), 2); }
    // 粘膜
    const lower = [[22, 90], [134, 90], [136, 102]];
    for (let x = 128; x >= 28; x -= 10) { lower.push([x, 108]); lower.push([x - 5, 103]); }
    lower.push([20, 102]);
    poly(lower, lin(78, 90, 78, 108, 0.15, 0.6), 2);
    for (let x = 28; x < 132; x += 11) { ell(x, 96, 3.5, 4, 0, 1); ell(x + 1, 97, 1.5, 2, 1, 0); }
    });
    // 繊毛
    for (let i = 0; i < 17; i++) {
      const x = 25 + i * 6.6, s = Math.sin(f * TAU / 24 + i * 0.7) * 3;
      path(bez([x, 107], [x - s, 114], [x + s, 120 + (i % 3) * 2], 8), 0.3, 2, 1);
    }
    // 香りの粒
    for (let i = 0; i < 7; i++) {
      const k = (f + i * 7) % 48, x = 30 + i * 16 + Math.sin((k + i * 4) * TAU / 24) * 4;
      const y = 143 - Math.min(k, 30) * 0.75;
      if (k < 36) {
        const r = k < 30 ? 3.5 : 3.5 - (k - 29) * 0.4;
        ell(x, y, r, r, sph(x - 1, y - 1, 5, 5, 0, 0.8), 1);
        dot(x - 1, y - 1, 2);
        if (k < 26) { dot(x, y + 6, 1); dot(x, y + 8, 1); }
      }
      if (k >= 30 && k < 38) {
        const r = 3 + (k - 30);
        for (let n = 0; n < 6; n++) dot(x + Math.cos(n) * r, 121 + Math.sin(n) * r, 1);
      }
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
return olfactory_bulb_scent_mono;
},
function(){
const orthodontic_palatal_expander_mono = (() => {
  // 歯列を広げる金属の歯列拡大器　12fps・48コマ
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
    const t = f / 48;
    const e = Math.round(5 * clamp(Math.min(t * 3.2 - 0.2, (1 - t) * 4)));
    const turn = Math.floor(f / 3) % 6;
    const metal = (x, y) => {
      const s = (x + y) % 34;
      return s < 8 ? 0 : s < 14 ? 0.25 : s < 22 ? 0.55 : s < 27 ? 0.1 : 0.35;
    };
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const rx = 78 + sx * (42 + e), ry = 76 + sy * 41;
      const arm = bez([78 + sx * (18 + e), 76 + sy * 14], [78 + sx * (40 + e), 76 + sy * 10], [rx, ry - sy * 14], 10);
      path(arm, 0.45, 8, 2);
      path(arm.map(q => [q[0] - 1, q[1] - 2]), 0, 3);
      // 奥歯に巻くリング
      ell(rx, ry, 18, 18, sph(rx - 5, ry - 6, 24, 24, 0, 0.9), 3);
      ell(rx, ry, 10, 10, 1, 0);
      ell(rx, ry, 8, 8, lin(rx - 8, ry - 8, rx + 8, ry + 8, 0.95, 0), 0);
      ell(rx, ry, 4, 4, sph(rx - 1, ry - 1, 6, 6, 0, 0.7), 1);
      path(bez([rx - 14, ry - 3], [rx - 13, ry - 12], [rx - 3, ry - 14]), 0, 2);
    }
    // 左右の本体ブロック
    for (const sx of [-1, 1]) {
      const x = sx < 0 ? 46 - e : 92 + e;
      rrect(x, 50, 19, 53, 6, cylX(x - 2, x + 21, 0, 0.7), 3);
      for (const y of [59, 93]) { ell(x + 9, y, 4.5, 4.5, sph(x + 8, y - 1, 6, 6, 0, 0.8), 1); seg(x + 6, y + 2, x + 12, y - 2, 1, 1); }
    }
    // 広がるすき間のガイド棒
    for (const y of [59, 93]) { rrect(64 - e, y - 3, 29 + e * 2, 7, 1, cylY(y - 4, y + 4, 0, 0.75), 2); }
    // 中央の歯車ネジ
    rrect(68, 62, 21, 29, 4, cylX(66, 91, 0.1, 0.9), 2);
    for (let i = 0; i < 6; i++) {
      const y = 65 + ((i * 4 + turn) % 24);
      seg(70, y, 86, y - 1, 1, 2);
      seg(71, y + 2, 79, y + 1, 0, 1);
    }
    ell(78, 76, 7, 7, sph(76, 74, 9, 9, 0, 0.6), 2);
    const a = f / 48 * TAU * 2;
    seg(78 - Math.cos(a) * 4, 76 - Math.sin(a) * 4, 78 + Math.cos(a) * 4, 76 + Math.sin(a) * 4, 1, 2);
    if (f >= 12 && f < 18) {
      for (const sx of [-1, 1]) for (const d of [-7, 0, 7]) seg(78 + sx * (14 + f - 12), 41 + d / 3, 78 + sx * (18 + f - 12), 41 + d / 2, 1, 2);
    }
    twinkle(f, 4, 32 - e, 28, 7);
    twinkle(f, 20, 116 + e, 114, 6);
    twinkle(f, 34, 96 + e, 54, 5);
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
return orthodontic_palatal_expander_mono;
},
function(){
const horseshoe_pit_stake_mono = (() => {
  // 鉄杭へ弧を描く蹄鉄投げ遊び　12fps・48コマ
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
    const shoe = (cx, cy, a, sq) => {
      const P = (u, v) => [cx + u * Math.cos(a) - v * Math.sin(a), cy + (u * Math.sin(a) + v * Math.cos(a)) * sq];
      const p = [];
      for (let i = 0; i <= 18; i++) {
        const t = Math.PI * (0.78 + i / 18 * 1.44);
        p.push(P(Math.cos(t) * 19, Math.sin(t) * 19 + 2));
      }
      group(() => {
        path(p, 0, 10);
        for (const q of [p[0], p[18]]) ell(q[0], q[1], 6, 6 * Math.max(sq, 0.6), 0, 0);
      }, 3);
      path(p.map(q => [q[0] + 1, q[1] + 2]), 0.55, 4);
      path(p.map(q => [q[0] - 1, q[1] - 2]), 0, 2);
      for (let i = 2; i <= 16; i += 3) ell(p[i][0], p[i][1], 1.4, 1.2, 1, 0);
    };
    bake("box", () => {
      // 砂箱
      poly([[30, 101], [126, 101], [142, 128], [14, 128]], 0.55, 3);
      poly([[35, 105], [121, 105], [133, 124], [23, 124]], lin(40, 105, 110, 126, 0.3, 0.02), 1);
      for (let i = 0; i < 200; i++) {
        const y = 106 + hash(i, 1) * 17, h = 43 + (y - 105) * 0.62;
        const x = 78 + (hash(i, 2) - 0.5) * 2 * h;
        dot(x, y, 1); if (i % 4 === 0) dot(x, y - 1, 2);
      }
      rrect(14, 128, 129, 12, 2, cylY(126, 142, 0.25, 0.9), 2);
      for (let x = 20; x < 138; x += 3) dot(x, 133 + Math.round(Math.sin(x * 0.17) * 2), 1);
      for (const x of [21, 135]) { ell(x, 134, 2.5, 2.5, 0, 1); dot(x, 134, 1); }
      // 鉄杭
      ell(94, 115, 9, 3, 1, 0);
      rrect(90, 42, 9, 73, 3, cylX(89, 100, 0.2, 1), 2);
      seg(92, 46, 92, 110, 0, 2);
      ell(94.5, 43, 4.5, 2.5, 0.2, 1);
    });
    if (f < 20) {
      const t = f / 20;
      const x = 36 + 58 * t, y = 66 - 52 * Math.sin(t * Math.PI * 0.78) + 30 * t * t * t;
      shadow(x, 118, 17, 4);
      for (let i = 1; i <= 3 && f > 2; i++) {
        const u = t - i * 0.07;
        if (u > 0) beads([[36 + 58 * u - 14, 66 - 52 * Math.sin(u * Math.PI * 0.78) + 30 * u * u * u + 6, 2 - i * 0.5]], 1);
      }
      shoe(x, y, -TAU * t * 1.0 + 0.2, 0.75 + 0.25 * Math.cos(t * TAU));
    } else if (f < 42) {
      const k = f - 20;
      const y = k < 8 ? 76 + k * k * 0.6 : 114 - Math.max(0, 4 - Math.abs(k - 11));
      shoe(94, Math.min(y, 114), 0.15 * Math.sin(k) * Math.max(0, 1 - k / 14), k < 8 ? 0.8 - k * 0.04 : 0.5);
      // 杭を手前に重ね直す
      if (y > 84) { rrect(90, 72, 9, Math.round(Math.min(y, 112) - 76), 3, cylX(89, 100, 0.2, 1), 2); seg(92, 72, 92, Math.min(y, 112) - 8, 0, 2); }
      if (k < 6) {
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI * (0.1 + i * 0.16);
          seg(94 + Math.cos(a) * (10 + k * 3), 76 + Math.sin(a) * (10 + k * 3), 94 + Math.cos(a) * (15 + k * 3), 76 + Math.sin(a) * (15 + k * 3), 0, 2, 1);
        }
        spark(108, 66, 6 - k);
      }
      if (k >= 8 && k < 16) {
        const j = k - 8, r = 5 - j * 0.5;
        beads([[68 - j * 3, 118 - j, r], [120 + j * 2, 118 - j, r], [62 - j * 2, 110 - j * 2, r * 0.6], [126 + j, 108 - j * 2, r * 0.6]]);
      }
    } else {
      const k = f - 42;
      if (k < 3) beads([[78, 114 - k * 3, 6 - k], [110, 116 - k * 3, 5 - k], [94, 108 - k * 4, 4 - k]]);
      else shoe(36, 66, 0.2, 1);
      if (k >= 2) spark(52, 48, 7 - k);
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
return horseshoe_pit_stake_mono;
},
function(){
const electric_rice_cake_grill_mono = (() => {
  // 網の上で切り餅が膨らむ電気餅焼き　12fps・48コマ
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
    bake("body", () => {
      shadow(78, 138, 68, 5);
      for (const x of [30, 126]) rrect(x - 8, 127, 17, 10, 3, 0.9, 2);
      // 本体
      rrect(14, 92, 129, 40, 9, cylY(86, 136, 0.15, 0.95), 3);
      seg(22, 97, 134, 97, 0, 2);
      rrect(24, 106, 108, 20, 6, cylY(104, 128, 0.2, 0.6), 1);
      ell(46, 116, 9, 9, sph(43, 113, 11, 11, 0, 0.8), 2);
      seg(46, 116, 50, 110, 1, 3);
      for (let i = 0; i < 5; i++) dot(34 + i * 6, 105 + Math.abs(i - 2) * 2, 1);
      rrect(92, 112, 30, 8, 4, 0, 1);
      for (let x = 97; x < 118; x += 6) seg(x, 114, x, 117, 1, 2);
      // 天板と網
      poly([[25, 70], [131, 70], [142, 96], [14, 96]], 0.82, 3);
      poly([[30, 73], [126, 73], [135, 92], [21, 92]], 1, 0);
      for (let x = 0; x <= 10; x++) path([[32 + x * 9.3, 73], [23 + x * 11.1, 92]], 0, 1);
      for (const y of [76, 81, 87]) path([[31 - (y - 73) * 0.45, y], [125 + (y - 73) * 0.45, y]], 0, 1);
    });
    // 電熱の明滅
    for (let x = 32; x < 126; x += 8) if ((x + f * 2) % 24 < 12) { dot(x, 84, 2); dot(x + 1, 84, 2); dot(x + 2, 83, 2); dot(x + 3, 83, 2); }
    const lamp = f % 16 < 10;
    ell(72, 116, 4, 4, lamp ? 0 : 0.75, 2);
    if (lamp) for (const [dx, dy] of [[-7, 0], [7, 0], [0, -7], [-5, -5], [5, -5]]) dot(72 + dx, 116 + dy, 2);
    // 切り餅二つ
    [[54, 0], [106, 24]].forEach(([cx, lag], n) => {
      const t = (f + lag) % 48;
      const p = clamp(Math.min(t / 18, (44 - t) / 8));
      const R = 4 + 13 * p, dx = n ? 1 : -2;
      poly([[cx - 19, 70], [cx + 19, 70], [cx + 21, 80], [cx - 21, 80]], cylX(cx - 24, cx + 24, 0, 0.4), 2);
      poly([[cx - 16, 59], [cx + 17, 59], [cx + 19, 70], [cx - 19, 70]], 0, 2);
      // 焼き目
      for (const [u, v, r] of [[-10, 66, 4], [11, 63, 3], [9, 67, 2]]) ell(cx + u, v, r * 1.4, r * 0.6, 0.45, 0);
      seg(cx - 12, 75, cx - 6, 76, 0.5, 2); seg(cx + 7, 74, cx + 14, 75, 0.5, 2);
      if (p > 0.05) {
        ell(cx + dx, 63 - R * 0.55, R * 0.95 + 2, R * 0.85, sph(cx + dx - 4, 60 - R * 0.8, R + 6, R + 5, 0, 0.55), 2);
        if (p > 0.6) {
          path(bez([cx + dx - R * 0.55, 61 - R * 0.6], [cx + dx - R * 0.5, 60 - R * 1.15], [cx + dx, 62 - R * 1.3]), 0, 2);
          ell(cx + dx + 4, 61 - R * 1.05, 4, 2.2, 0.55, "in");
        }
      }
      // にっこり顔
      if (p > 0.7) {
        for (const s of [-6, 6]) path(bez([cx + dx + s - 2, 62 - R * 0.5], [cx + dx + s, 58 - R * 0.5], [cx + dx + s + 2, 62 - R * 0.5]), 1, 1);
        path(bez([cx + dx - 2, 65 - R * 0.45], [cx + dx, 68 - R * 0.45], [cx + dx + 2, 65 - R * 0.45]), 1, 1);
      }
    });
    steam(30, 56, 36, f, 0.4);
    steam(80, 50, 34, f, 2.2);
    steam(130, 56, 36, f, 4.1);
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
return electric_rice_cake_grill_mono;
},
function(){
const japanese_mizuhiki_bundle_mono = (() => {
  // 紅白金銀が揃う祝儀の水引紐束　12fps・48コマ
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
    // 紐の質感: 紅=黒つや, 白=白, 金=縞, 銀=点
    const KIND = [0.95, 0, (x, y) => ((x + y) % 5 < 2 ? 1 : 0), 0.3];
    const cords = [];
    const cord = (p, k, n) => cords.push([p, k, n]);
    // 上の輪
    const loop = (cx, cy, rx, ry, a) => {
      const p = [];
      for (let i = 0; i <= 28; i++) {
        const t = i / 28 * TAU + Math.PI / 2;
        const u = Math.cos(t) * rx, v = Math.sin(t) * ry;
        p.push([cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)]);
      }
      return p;
    };
    const sw = 0;
    cord(loop(58, 44, 16, 28, -0.62 - sw * 0.012), 0, 0);
    cord(loop(58, 44, 9, 21, -0.62 - sw * 0.012), 1, 1);
    cord(loop(98, 44, 16, 28, 0.62 + sw * 0.012), 2, 2);
    cord(loop(98, 44, 9, 21, 0.62 + sw * 0.012), 3, 3);
    // 左右にぴんと伸びる紐
    for (let i = 0; i < 4; i++) {
      const y = 70 + i * 6;
      cord(bez([78, y], [44, y + (i - 1.5) * 2], [13, y + (i - 1.5) * 9], 24), [0, 1, 2, 3][i], 4 + i);
      cord(bez([78, y], [112, y + (i - 1.5) * 2], [143, y + (i - 1.5) * 9], 24), [3, 2, 1, 0][i], 6 + i);
    }
    // 下に垂れる房
    [[36, 0], [56, 1], [100, 2], [120, 3]].forEach(([x, k], i) => {
      const s = sw * (i < 2 ? 1 : -1);
      cord(bez([78 + (x - 78) * 0.15, 94], [x + (78 - x) * 0.3, 112], [x + s, 141 - (i === 1 || i === 2 ? 0 : 6)], 24), k, 10 + i);
      cord(bez([78 + (x - 78) * 0.1, 94], [x + (78 - x) * 0.55, 116], [x + (78 - x) * 0.25 + s, 143 - (i === 1 || i === 2 ? 4 : 0)], 24), k, 12 + i);
    });
    bake("cords", () => {
      for (const [p, k] of cords) {
        path(p, KIND[k], 4, 1.5);
        if (k === 0) path(p.slice(2, 8).map(q => [q[0] - 1, q[1] - 1]), 0, 1);
      }
    });
    for (const [p, k, n] of cords) {
      const head = (f * 2 + n * 9) % 72, len = p.length - 1;
      for (let i = 0; i < len; i++) {
        const s = i / len * 48;
        if (s >= head - 8 && s < head) path([p[i], p[i + 1]], 0, k === 1 ? 1 : 2);
      }
    }
    bake("knot", () => {
      poly([[63, 62], [93, 62], [97, 100], [59, 100]], cylX(56, 100, 0, 0.35), 3);
      seg(68, 63, 65, 99, 1, 1); seg(88, 63, 91, 99, 1, 1);
      for (const y of [70, 74]) seg(65, y, 91, y, 0.9, 2);
      for (const y of [89, 93]) seg(63, y, 93, y, 0.9, 2);
      ell(70, 81, 8, 5, 0.95, 2, 0.5);
      ell(86, 81, 8, 5, 0.95, 2, -0.5);
      ell(70, 80, 3, 1.5, 0, 0, 0.5); ell(86, 80, 3, 1.5, 0, 0, -0.5);
      ell(78, 82, 6, 8, sph(76, 79, 9, 11, 0, 0.8), 2);
      seg(75, 78, 81, 86, 1, 1); seg(81, 78, 75, 86, 1, 1);
    });
    twinkle(f, 3, 40, 24, 6);
    twinkle(f, 19, 122, 30, 6);
    twinkle(f, 35, 92, 66, 4);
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
return japanese_mizuhiki_bundle_mono;
},
function(){
const stained_glass_room_divider_mono = (() => {
  // 色ガラスが嵌まる三連の装飾衝立　12fps・48コマ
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
    const panel = (x0, x1, yl, yr, side) => {
      const w = x1 - x0;
      // パネル内の座標 (u:0〜1, v:高さ)
      const Y = (u, v) => yl + (yr - yl) * u + v;
      const Q = (u, v) => [x0 + w * u, Y(u, v)];
      const quad = (u0, v0, u1, v1) => [Q(u0, v0), Q(u1, v0), Q(u1, v1), Q(u0, v1)];
      const wood = (x, y) => clamp([0.62, 0.45, 0.78][side] + (hash(x, (y / 9) | 0) - 0.5) * 0.7);
      poly(quad(0, 0, 1, 112), wood, 3);
      path([Q(0.05, 2), Q(0.95, 2)], 0, 1);
      path([Q(0.04, 2), Q(0.04, 110)], 0, 1);
      // ステンドグラス
      poly(quad(0.15, 8, 0.85, 66), 0, 2);
      const cell = (pts, d) => poly(pts.map(q => Q(q[0], q[1])), d, 1);
      cell([[0.17, 10], [0.5, 10], [0.17, 36]], 0.5);
      cell([[0.83, 10], [0.83, 36], [0.5, 10]], hat(4, 1, 1, 2));
      cell([[0.17, 40], [0.5, 66], [0.17, 66]], hat(4, 1, -1, 2));
      cell([[0.83, 40], [0.83, 66], [0.5, 66]], 0.25);
      cell([[0.5, 12], [0.8, 38], [0.5, 64], [0.2, 38]], side === 1 ? 0.08 : 0.2);
      cell([[0.5, 22], [0.68, 38], [0.5, 54], [0.32, 38]], side === 1 ? 0.92 : 0.75);
      ell(x0 + w * 0.5, Y(0.5, 38), w * 0.08, 5, 0, 1);
      path([Q(0.17, 38), Q(0.32, 38)], 1, 2); path([Q(0.68, 38), Q(0.83, 38)], 1, 2);
      path([Q(0.5, 10), Q(0.5, 22)], 1, 2); path([Q(0.5, 54), Q(0.5, 66)], 1, 2);
      // 下の羽目板
      poly(quad(0.15, 74, 0.85, 104), side === 1 ? 0.78 : 0.9, 1);
      path([Q(0.15, 104), Q(0.85, 104), Q(0.85, 74)], 0, 1);
      poly([Q(0.5, 77), Q(0.75, 89), Q(0.5, 101), Q(0.25, 89)], lin(x0, Y(0, 76), x1, Y(1, 100), 0.1, 0.8), 1);
      ell(x0 + w * 0.5, Y(0.5, 89), 3, 3, sph(x0 + w * 0.5 - 1, Y(0.5, 88), 4, 4, 0, 0.8), 1);
    };
    bake("screen", () => {
      shadow(78, 141, 66, 5);
      panel(14, 52, 28, 16, 0);
      panel(58, 98, 16, 16, 1);
      panel(104, 142, 16, 28, 2);
      for (const x of [15, 49, 59, 95, 105, 139]) rrect(x - 1, x < 20 || x > 135 ? 139 : 127, 4, 5, 1, 1, 0);
      // 蝶番
      for (const x of [55, 101]) for (const y of [34, 70, 108]) { rrect(x - 3, y, 7, 10, 2, cylX(x - 4, x + 5, 0, 0.8), 2); seg(x, y + 2, x, y + 7, 1, 1); }
    });
    // 斜めに走る光
    const s = -20 + f * 7;
    const glass = [[14, 52, 28, 16], [58, 98, 16, 16], [104, 142, 16, 28]];
    for (const [x0, x1, yl, yr] of glass) {
      const w = x1 - x0, m = (yr - yl) / w;
      area(x0 + w * 0.17, Math.min(yl, yr) + 10, x0 + w * 0.83, Math.max(yl, yr) + 64, (x, y) => {
        const v = y - (yl + m * (x - x0));
        if (v < 10 || v > 64) return false;
        const d = x + y * 0.6 - s - 30;
        return (d >= 0 && d < 7) || (d >= 11 && d < 14);
      }, 0, "in");
    }
    twinkle(f, 8, 30, 46, 5);
    twinkle(f, 22, 78, 40, 6);
    twinkle(f, 36, 128, 56, 5);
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
return stained_glass_room_divider_mono;
},
function(){
const timecode_smart_slate_mono = (() => {
  // 赤い電子光が走る電子カチンコ機　12fps・48コマ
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
    const open = f < 16 ? clamp(f / 8) : f < 24 ? 1 : f < 28 ? 1 - (f - 23) / 4 : 0;
    const a = -0.28 * open;
    const flash = f >= 27 && f < 39 && (f - 27) % 4 < 2;
    bake("body", () => {
      rrect(16, 70, 125, 68, 6, 0.88, 3);
      seg(21, 72, 135, 72, 0, 1); seg(18, 76, 18, 130, 0, 1);
      rrect(25, 92, 107, 30, 3, 1, 0);
      path([[24, 123], [133, 123], [133, 92]], 0, 1);
      seg(28, 82, 62, 82, 0.2, 3); seg(70, 82, 88, 82, 0.2, 3);
      seg(28, 130, 52, 130, 0.35, 3); seg(60, 130, 100, 130, 0.35, 3);
      for (const [x, y] of [[22, 133], [134, 133], [134, 77]]) { ell(x, y, 2.5, 2.5, 0, 1); seg(x - 1, y + 1, x + 1, y - 1, 1, 1); }
    });
    // 電子表示（8セルの光る帯）
    for (let i = 0; i < 8; i++) {
      const x = 29 + i * 13;
      if (i === 2 || i === 5) { for (const y of [100, 110]) rrect(x + 3, y, 5, 5, 1, flash || f % 12 < 8 ? 0 : 0.5, 0); continue; }
      for (let row = 0; row < 3; row++) {
        const on = flash || hash(i * 3 + row, Math.floor(f / 4) + 5) > 0.22;
        rrect(x, 95 + row * 8, 11, 7, 2, on ? 0 : (px, py) => (px % 2 === 0 && py % 2 === 0 ? 0 : 1), 0);
        if (on && !flash) seg(x + 2, 100 + row * 8, x + 8, 100 + row * 8, 0.5, 1);
      }
    }
    ell(125, 82, 5, 5, flash ? 0 : sph(123, 80, 7, 7, 0, 0.7), 2);
    // 拍子木（下は固定、上が開閉）
    const stripes = (ox, oy, ang) => (x, y) => {
      const u = (x - ox) * Math.cos(ang) + (y - oy) * Math.sin(ang), v = (y - oy) * Math.cos(ang) - (x - ox) * Math.sin(ang);
      return ((u + v + 400) % 22) < 11 ? 1 : 0;
    };
    poly([[19, 56], [137, 56], [137, 68], [19, 68]], stripes(16, 56, 0), 3);
    const P = (u, v) => [22 + u * Math.cos(a) - v * Math.sin(a), 53 + u * Math.sin(a) + v * Math.cos(a)];
    poly([P(-3, -14), P(114, -14), P(114, -1), P(-3, -1)], (x, y) => 1 - stripes(22, 53, a)(x + 9, y), 3);
    path([P(-1, -12), P(112, -12)], 0, 1);
    ell(22, 54, 8, 8, sph(19, 51, 11, 11, 0, 0.85), 2);
    ell(22, 54, 2.5, 2.5, 1, 0);
    if (f >= 27 && f < 33) {
      const k = f - 27;
      for (const [dx, dy] of [[-0.3, -1], [0.3, -1], [0.9, -0.6]]) seg(126 + dx * (5 + k), 36 + dy * (4 + k * 2), 126 + dx * (11 + k), 36 + dy * (11 + k * 2), 0, 3, 1);
      for (const x of [60, 92]) seg(x, 34 - k, x - 2, 26 - k, 0, 3, 1);
    }
    twinkle(f, 4, 120, 130, 4);
    twinkle(f, 40, 36, 78, 4);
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
return timecode_smart_slate_mono;
},
function(){
const trailhead_boot_brush_post_mono = (() => {
  // 登山口の靴泥を落とす木柱ブラシ台　12fps・48コマ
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
    bake("post", () => {
      shadow(78, 139, 68, 6);
      // 土台の板
      poly([[30, 110], [126, 110], [141, 130], [15, 130]], 0.3, 2);
      for (const k of [-32, -11, 11, 32]) path([[78 + k, 111], [78 + k * 1.3, 129]], 1, 1);
      rrect(15, 130, 127, 9, 2, cylY(128, 141, 0.45, 0.95), 2);
      // 丸太の支柱
      const bark = (x, y) => clamp(cylX(52, 106, 0.05, 0.85)(x) + (hash(x >> 1, y >> 4) - 0.55) * 0.55);
      rrect(56, 20, 45, 100, 4, bark, 3);
      for (const [x, y, l] of [[63, 30, 14], [71, 58, 10], [90, 28, 18], [84, 92, 12], [66, 84, 16], [94, 66, 14]]) {
        seg(x, y, x + 1, y + l, 1, 2); seg(x + 2, y + 1, x + 3, y + l - 2, 0, 1);
      }
      ell(78, 20, 23, 8, 0.1, 3);
      for (const r of [16, 10, 4]) ell(78, 20, r, r * 0.34, 0.75, 0), ell(78, 20, r - 1.5, r * 0.34 - 1, 0.1, 0);
      path([[82, 19], [96, 22]], 1, 1);
      // 案内の金属帯（靴跡の印）
      rrect(53, 41, 51, 26, 3, cylX(50, 108, 0, 0.55), 2);
      seg(57, 46, 99, 46, 0, 1); seg(57, 62, 99, 62, 1, 1);
      for (const x of [61, 95]) { ell(x, 54, 3.5, 3.5, sph(x - 1, 53, 5, 5, 0, 0.85), 1); seg(x - 2, 55, x + 2, 53, 1, 1); }
    });
    const k = f % 16, press = k < 4 ? 1 : 0;
    // ブラシ三面
    for (const side of [-1, 1]) {
      const bx = side < 0 ? 22 : 122;
      rrect(bx, 78, 13, 47, 3, cylY(76, 127, 0.05, 0.6), 2);
      for (let i = 0; i < 10; i++) {
        const y = 83 + i * 4, tip = (side < 0 ? 53 : 103) - side * ((i % 3) - press);
        seg(side < 0 ? 35 : 121, y, tip, y + Math.sin(f * TAU / 16 + i) * 0.8, 1, 3);
      }
      for (const y of [82, 120]) { ell(bx + 6, y, 3, 3, 0, 1); dot(bx + 6, y, 1); }
    }
    rrect(48, 123, 61, 9, 3, cylY(121, 134, 0.05, 0.6), 2);
    for (let i = 0; i < 16; i++) {
      const x = 51 + i * 3.6, h = 14 + (i % 3) - press;
      seg(x, 122, x + Math.sin(i * 1.7) * 1.5, 122 - h, 1, 3);
      dot(x, 122 - h - 2, 2);
    }
    // 土ぼこり
    if (k < 10) {
      const r = k < 5 ? 2.5 : 1.2;
      beads([[50 - k * 1.2, 100 - k * 1.8, r], [106 + k * 1.2, 96 - k * 2, r], [58 - k, 108 - k * 1.2, r * 0.7], [99 + k, 109 - k * 1.3, r * 0.7], [45 - k * 1.5, 77 - k, r * 0.6], [112 + k * 1.4, 78 - k * 1.2, r * 0.6]]);
      for (let i = 0; i < 8; i++) dot(48 + i * 9 + (i % 2 ? k : -k), 112 - k * 2 + k * k * 0.25 + (i % 3) * 3, 1);
    }
    twinkle(f, 12, 62, 45, 5);
    twinkle(f, 36, 128, 84, 4);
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
return trailhead_boot_brush_post_mono;
},
function(){
const helmholtz_resonator_brass_mono = (() => {
  // 特定の音に共鳴する真鍮の共鳴球　12fps・48コマ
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
    bake("stand", () => {
      shadow(76, 140, 46, 5);
      poly([[58, 108], [94, 108], [100, 130], [52, 130]], cylX(50, 102, 0.3, 0.95), 2);
      rrect(40, 129, 73, 11, 3, cylY(127, 142, 0.25, 0.9), 2);
      seg(44, 131, 108, 131, 0, 1);
      ell(76, 109, 26, 6, cylX(50, 102, 0.1, 0.8), 2);
    });
    const pulse = Math.max(0, Math.sin(f * TAU / 12));
    // 広い口
    poly([[36, 52], [50, 56], [50, 92], [36, 96]], cylY(50, 98, 0, 0.9), 3);
    ell(36, 74, 7, 23, cylY(50, 98, 0, 0.8), 3);
    ell(36, 74, 4, 17, 1, 0);
    // 細い口
    rrect(108, 66, 19, 16, 2, cylY(64, 84, 0, 0.95), 3);
    rrect(123, 63, 7, 22, 2, cylY(61, 87, 0, 0.85), 2);
    // 真鍮球
    const cx = 77, cy = 72, R = 39;
    ell(cx, cy, R, R, (x, y) => {
      const u = (x - cx) / R, v = (y - cy) / R;
      const d = Math.hypot(u + 0.36, v + 0.4), rim = u * u + v * v;
      if (d < 0.18) return 0;
      let t = clamp((d - 0.2) * 0.72);
      if (u * 0.5 + v * 0.85 > 0.34 && u * 0.5 + v * 0.85 < 0.56) t = 0.95;
      if (rim > 0.8 && v > 0.2) t = 0.2;
      return t;
    }, 3);
    path(bez([43, 69], [77, 90], [115, 67], 24), 1, 2);
    path(bez([43, 72], [77, 93], [115, 70], 24), 0, 1);
    for (let i = 1; i < 8; i++) { const p = bez([43, 69], [77, 90], [115, 67], 8)[i]; dot(p[0], p[1] - 3, 1); dot(p[0] - 1, p[1] - 4, 2); }
    ell(77, 33, 9, 4, cylX(66, 88, 0, 0.85), 2);
    ell(77, 29, 3.5, 3.5, sph(76, 28, 5, 5, 0, 0.8), 2);
    path(bez([52, 56], [58, 43], [72, 39]), 0, 3);
    // 吸い込まれる音波（左）
    for (let i = 0; i < 2; i++) {
      const k = (f + i * 8) % 16, x = 14 + k;
      const r = 27 - k;
      path(bez([x + 5, 74 - r], [x - 4, 74], [x + 5, 74 + r], 16), 0, 2, 1.5);
    }
    // 脈打つ共鳴波（右）
    for (let i = 0; i < 2; i++) {
      const k = (f * 1 + i * 6) % 12, r = 6 + k * 1.2;
      path(bez([130 + k * 0.6, 74 - r], [138 + k * 1.1, 74], [130 + k * 0.6, 74 + r], 12), 0, k < 8 ? 2 : 1, 1.5);
    }
    if (pulse > 0.8) { seg(116, 58, 119, 52, 0, 2, 1); seg(116, 90, 119, 96, 0, 2, 1); }
    twinkle(f, 2, 62, 55, 7);
    twinkle(f, 26, 100, 96, 4);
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
return helmholtz_resonator_brass_mono;
}
]);
