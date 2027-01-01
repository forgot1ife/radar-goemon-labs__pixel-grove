window.pixelBatch("9751-hi",[
function(){
const char_delivery_cyclist_hi = (() => {
  // 宅配スタッフ　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N);
  const DF = new Float32Array(N), MK = new Uint8Array(N), LV = new Uint8Array(N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const layers = new Map(), hexes = {}, nv = [0, 0, 1];
  let tg = fb, lastM = null;

  function rgb(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    let v = 0xff000000;
    for (let s = 0; s < 24; s += 8) v |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
    return v >>> 0;
  }
  const INK = rgb("#22112a");
  // 材質：暗い順の色帯・質感・網掛けの強さ
  function mat(list, tex, dith) {
    const c = list.split(" ").map(s => rgb("#" + s));
    return { c, tex: tex || null, ink: mix(c[0], rgb("#160a20"), 0.45), dith: dith === undefined ? 0.3 : dith };
  }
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
  const TX = {
    cloth: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08 + (((x + y) & 3) === 0 ? -0.04 : 0),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.025 : -0.035) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.07,
    hair: (x, y) => (noise(x * 0.8 + y * 0.16, y * 0.08) - 0.5) * 0.36,
    metal: (x, y) => { const k = Math.sin((x * 0.8 + y * 0.55) * 0.36); return k > 0.84 ? 0.2 : k < -0.72 ? -0.13 : 0; },
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.08 : 0),
    wood: (x, y) => { const w = x * 0.9 + noise(x * 0.1, y * 0.06) * 9; return ((w % 4) + 4) % 4 < 1 ? -0.14 : (noise(x * 0.6, y * 0.1) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.28 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.05 ? -0.17 : 0),
    fur: (x, y) => (noise(x * 0.7, y * 0.32) - 0.5) * 0.26 + (hash(x, y >> 1) > 0.9 ? 0.09 : 0),
    skin: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.035,
    bone: (x, y) => (noise(x * 0.22, y * 0.3) - 0.5) * 0.14 + (hash(x, y) < 0.035 ? -0.16 : 0)
  };

  // ---- 図形（距離と面の向き） ----
  function ell(cx, cy, rx, ry, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    return {
      box: [cx - R, cy - R, cx + R, cy + R],
      d(x, y) {
        const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
        const k0 = Math.sqrt((u / rx) * (u / rx) + (v / ry) * (v / ry));
        if (k0 < 0.02) return -Math.min(rx, ry);
        const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
        return k0 * (k0 - 1) / k1;
      },
      n(x, y, o) {
        const dx = x - cx, dy = y - cy;
        let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u * ca - v * sa; o[1] = u * sa + v * ca; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function tube(pts, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const n = pts.length - 1, R = Math.max(r0, r1);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let bd = 0, bx = 0, by = 0, br = 1;
    function near(x, y) {
      bd = 1e9;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cx = a[0] + dx * t, cy = a[1] + dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r;
        if (d < bd) { bd = d; bx = cx; by = cy; br = r; }
      }
    }
    return {
      box: [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R],
      d(x, y) { near(x, y); return bd; },
      n(x, y, o) {
        near(x, y);
        let u = (x - bx) / br, v = (y - by) / br;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u; o[1] = v; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function cap(x0, y0, x1, y1, r0, r1) { return tube([[x0, y0], [x1, y1]], r0, r1); }
  function poly(p, round) {
    const r = round || 0, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return {
      box: [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r],
      // 行ごとに交点を求めてまとめて塗る
      raster() {
        const top = Math.max(1, Math.ceil(Math.min(...ys))), end = Math.min(S - 2, Math.floor(Math.max(...ys)));
        for (let y = top; y <= end; y++) {
          const hit = [], sy = y + 0.01;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            if ((p[i][1] <= sy) !== (p[j][1] <= sy)) hit.push(p[i][0] + (sy - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
          }
          hit.sort((a, b) => a - b);
          for (let k = 0; k + 1 < hit.length; k += 2) {
            const a = Math.max(1, Math.ceil(hit[k] - r - 0.2)), b = Math.min(S - 2, Math.floor(hit[k + 1] + r + 0.2));
            if (b >= a) MK.fill(1, y * S + a, y * S + b + 1);
          }
        }
      },
      d(x, y) {
        let d = 1e9, s = 1;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
          let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = wx - ex * t, qy = wy - ey * t, q = qx * qx + qy * qy;
          if (q < d) d = q;
          const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return s * Math.sqrt(d) - r;
      }
    };
  }
  function spline(p, closed, steps) {
    const q = [], n = p.length, k = steps || 5;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function blob(p) { return poly(spline(p, true, 4)); }
  function uni(...list) {
    const best = (x, y) => { let s = list[0], m = 1e9; for (const h of list) { const d = h.d(x, y); if (d < m) { m = d; s = h; } } return [m, s]; };
    return {
      box: [Math.min(...list.map(h => h.box[0])), Math.min(...list.map(h => h.box[1])), Math.max(...list.map(h => h.box[2])), Math.max(...list.map(h => h.box[3]))],
      d: (x, y) => best(x, y)[0],
      n: list.every(h => h.n) ? (x, y, o) => best(x, y)[1].n(x, y, o) : null
    };
  }

  // ---- 立体の塗り ----
  function scan(sh, pad, fn) {
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - pad), y0 = Math.max(1, Math.floor(b[1]) - pad);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + pad), y1 = Math.min(S - 2, Math.ceil(b[3]) + pad);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * S + x0; x <= x1; x++, i++) fn(i, x, y);
  }
  // 塗った範囲の縁からの深さ（2回なぞる近似）
  function depth(sh) {
    scan(sh, 2, i => { DF[i] = MK[i] ? 99 : 0; });
    scan(sh, 2, i => { if (MK[i]) DF[i] = Math.min(DF[i], DF[i - 1] + 1, DF[i - S] + 1, DF[i - S - 1] + 1.41, DF[i - S + 1] + 1.41); });
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - 2), y0 = Math.max(1, Math.floor(b[1]) - 2);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + 2), y1 = Math.min(S - 2, Math.ceil(b[3]) + 2);
    for (let y = y1; y >= y0; y--) {
      for (let x = x1, i = y * S + x1; x >= x0; x--, i--) {
        if (MK[i]) DF[i] = Math.min(DF[i], DF[i + 1] + 1, DF[i + S] + 1, DF[i + S + 1] + 1.41, DF[i + S - 1] + 1.41);
      }
    }
    scan(sh, 2, i => { DF[i] = 0.5 - DF[i]; });
  }
  function body(sh, m, o) {
    o = o || {};
    lastM = m;
    MK.fill(0);
    if (sh.raster) {
      sh.raster();
      depth(sh);
    } else scan(sh, 2, (i, x, y) => { const d = sh.d(x, y); DF[i] = d; if (d <= 0.2) MK[i] = 1; });
    const form = o.form || (sh.n ? sh : null);
    const bevel = o.bevel !== undefined ? o.bevel : form ? 0 : 5;
    const lift = o.lift || 0, n = m.c.length;
    scan(sh, 0, (i, x, y) => {
      if (!MK[i]) return;
      if (form) form.n(x, y, nv); else { nv[0] = 0; nv[1] = 0; nv[2] = 1; }
      let nx = nv[0], ny = nv[1], nz = nv[2];
      if (bevel && -DF[i] < bevel) {
        const t = Math.min(1, 1 + DF[i] / bevel), gx = DF[i + 1] - DF[i - 1], gy = DF[i + S] - DF[i - S], g = Math.sqrt(gx * gx + gy * gy) || 1;
        nx += gx / g * t * 0.95; ny += gy / g * t * 0.95; nz *= 1 - t * 0.4;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= len; ny /= len; nz /= len;
      }
      let v = 0.11 + 0.75 * Math.max(0, -0.46 * nx - 0.62 * ny + 0.64 * nz) + lift;
      if (nx * 0.66 + ny * 0.75 > 0.7) v += 0.17;
      if (m.tex) v += m.tex(x, y);
      let k = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.dith);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      LV[i] = k; tg[i] = m.c[k];
    });
    if (o.line !== 0) {
      const ink = o.ink ? rgb(o.ink) : m.ink;
      scan(sh, 1, i => { if (!MK[i] && (MK[i - 1] || MK[i + 1] || MK[i - S] || MK[i + S])) tg[i] = ink; });
    }
  }
  // 直前に塗った面の上だけに陰影や模様を足す
  function tone(sh, dl) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      const k = Math.max(0, Math.min(lastM.c.length - 1, LV[i] + dl));
      LV[i] = k; tg[i] = lastM.c[k];
    });
  }
  function tint(sh, m) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      tg[i] = m.c[Math.round(LV[i] * (m.c.length - 1) / (lastM.c.length - 1))];
    });
  }
  function fold(p, w, dl) { tone(tube(spline(p, false, 3), w, w * 0.35), dl); }

  // ---- 部品の保存と重ね合わせ ----
  function layer(key, fn) {
    let L = layers.get(key);
    if (L) return L;
    lay.fill(0);
    const prev = tg;
    tg = lay; fn(); tg = prev;
    const p = [], c = [], s = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        if (lay[i]) { p.push(i); c.push(lay[i]); } else if (y > 3 && x > 3 && lay[i - 3 * S - 1]) s.push(i);
      }
    }
    L = { p: Int32Array.from(p), c: Uint32Array.from(c), s: Int32Array.from(s) };
    layers.set(key, L);
    return L;
  }
  function put(L, dx, dy, wx, wy, cast) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    function at(i) {
      const x = i % S, y = (i - x) / S;
      const X = x + dx + (wx ? Math.round(wx(y)) : 0), Y = y + dy + (wy ? Math.round(wy(x)) : 0);
      return X > 1 && Y > 1 && X < S - 2 && Y < S - 2 ? Y * S + X : -1;
    }
    if (cast !== false) {
      for (let k = 0; k < L.s.length; k++) {
        const j = at(L.s[k]);
        if (j >= 0 && tg[j]) { const c = tg[j]; tg[j] = (c - ((c >>> 2) & 0x00003f3f) - ((c >>> 3) & 0x001f0000)) >>> 0; }
      }
    }
    if (wx || wy) {
      for (let k = 0; k < L.p.length; k++) { const j = at(L.p[k]); if (j >= 0) tg[j] = L.c[k]; }
    } else {
      const d = dy * S + dx;
      for (let k = 0; k < L.p.length; k++) tg[L.p[k] + d] = L.c[k];
    }
  }

  // ---- 細部の直接描画 ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tg[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (k <= 2) rect(Math.round(x - (k - 1) / 2), Math.round(y - (k - 1) / 2), k, k, c);
      else disc(x, y, (k - 1) / 2, (k - 1) / 2, c);
    }
  }
  function curve(p, c, w) {
    const q = spline(p, false, 8);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fill(p, c) {
    const sh = poly(p);
    scan(sh, 0, (i, x, y) => { if (sh.d(x, y) <= 0.2) tg[i] = rgb(c); });
  }

  // ---- 顔と手 ----
  const SKIN = mat("7e3446 b05a58 d98068 efa582 ffc59e ffdcbc ffeed8", TX.skin, 0.22);
  function faceShape(cx, cy, w, h) {
    return blob([[cx, cy - h], [cx + w * 0.78, cy - h * 0.7], [cx + w, cy - h * 0.05], [cx + w * 0.9, cy + h * 0.46], [cx + w * 0.52, cy + h * 0.84], [cx, cy + h], [cx - w * 0.52, cy + h * 0.84], [cx - w * 0.9, cy + h * 0.46], [cx - w, cy - h * 0.05], [cx - w * 0.78, cy - h * 0.7]]);
  }
  function face(cx, cy, w, h, m, ears) {
    m = m || SKIN;
    if (ears !== false) {
      for (const s of [-1, 1]) {
        body(ell(cx + s * (w + 0.5), cy + 3, 4.5, 6), m);
        curve([[cx + s * (w + 0.5), cy], [cx + s * (w + 2), cy + 3], [cx + s * w, cy + 6]], m.c[2], 1);
      }
    }
    body(faceShape(cx, cy, w, h), m, { form: ell(cx - 2, cy - 4, w * 1.3, h * 1.3), bevel: 3, lift: 0.14 });
  }
  function eye(x, y, iris, shut) {
    const lash = "#3a1626";
    if (shut === 2) { curve([[x - 4, y + 2], [x, y - 2], [x + 4, y + 2]], lash, 2); return; }
    if (shut) { curve([[x - 4, y], [x, y + 3], [x + 4, y]], lash, 2); dot(x - 5, y - 1, lash); dot(x + 5, y - 1, lash); return; }
    disc(x, y + 0.5, 4, 4.5, "#fffaf4");
    disc(x, y + 1, 3, 4, iris[0]);
    disc(x, y + 2.5, 2.4, 2.4, iris[1]);
    disc(x, y + 4, 1.4, 0.8, iris[2]);
    disc(x, y + 0.5, 1.2, 2, "#1c0a1a");
    rect(x - 2, y - 2, 2, 3, "#ffffff"); dot(x + 2, y + 3, "#ffffff");
    curve([[x - 5, y - 2], [x - 2, y - 4.5], [x + 2, y - 4.5], [x + 5, y - 2]], lash, 2);
  }
  function brow(x, y, s, c) { curve([[x - 4 * s, y + 0.6], [x, y - 1.2], [x + 4 * s, y]], c, 2); }
  function blush(x, y) {
    for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) {
      if (i * i / 30 + j * j / 7 <= 1 && ((i + j * 2) % 3 === 0 || (Math.abs(i) < 3 && !(j & 1)))) dot(x + i, y + j, "#ff8a86");
    }
  }
  function smile(x, y, w) {
    curve([[x - w, y - 1.5], [x - w * 0.5, y + 1], [x, y + 1.7], [x + w * 0.5, y + 1], [x + w, y - 1.5]], "#8a2c3c", 2);
    seg(x - 2, y + 4, x + 2, y + 4, "#f09a80", 1);
  }
  function grin(x, y, w, h) {
    const p = spline([[x - w, y], [x - w * 0.3, y - 0.6], [x + w * 0.3, y - 0.6], [x + w, y], [x + w * 0.62, y + h * 0.72], [x, y + h], [x - w * 0.62, y + h * 0.72]], true, 5);
    for (let i = 0; i < p.length; i++) seg(p[i][0], p[i][1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], "#5a1428", 3);
    fill(p, "#8c2444");
    disc(x, y + h - 2, w * 0.5, Math.max(1, h * 0.22), "#ff7088");
    if (h > 4) rect(x - w * 0.66, y, Math.round(w * 1.32) + 1, 2, "#fffaf4");
  }
  function hand(x, y, s, m) {
    m = m || SKIN;
    body(ell(x, y, 6, 6.5), m, { lift: 0.04 });
    body(cap(x + s * 3, y - 3, x + s * 6.5, y + 1.5, 2.4, 2), m);
    seg(x - 2, y + 2, x - 2, y + 5, m.c[2], 1); seg(x + 1, y + 2, x + 1, y + 6, m.c[2], 1);
  }

  // ---- 効果と仕上げ ----
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const p = [];
    for (let k = -r; k <= r; k++) { p.push([x + k, y]); if (k) p.push([x, y + k]); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push([x + a, y + b]);
    for (const q of p) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + a, q[1] + b, mix(rgb(c), INK, 0.55));
    for (const q of p) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) <= r * 0.45 ? "#ffffff" : c);
  }
  function twinkle(t, start, x, y, r, c) {
    const a = (t - start + 48) % 48;
    if (a < 12) spark(x, y, r * Math.sin(Math.PI * (a + 0.7) / 12.4), c);
  }
  function render(t) {
    fb.fill(0); tg = fb;
    const fx = scene(t);
    for (let i = S + 1; i < N - S - 1; i++) {
      out[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S] ? INK : 0);
    }
    if (fx) { tg = out; fx(); tg = fb; }
    ctx.putImageData(img, 0, 0);
  }

  const HAIR = mat("200e14 3a1a1c 5a2c1e 7e4224 a4602c cc8840 f0b868", TX.hair);
  const CREW = mat("0e2258 14388a 1c54ba 2a78de 4ca0f2 86c8ff c8ecff", TX.weave);
  const NAVY = mat("0c0c24 161838 222650 30366a 444c88 606ca8", TX.weave);
  const CARD = mat("4a2814 74461e 9c642c bc823e d8a056 ecbe74 fcdc9c", (x, y) => (hash(x, y) - 0.5) * 0.09 + (x % 4 === 0 ? -0.04 : 0));
  const TAPE = mat("8a7048 b09468 d4bc88 ecd8a4 fcecc0 fffae0", null, 0.2);
  const WHITE = mat("77719a a4a0c2 ccccdf e8e9f4 fafbff ffffff", null, 0.2);
  const GOLD = mat("5a2810 8a4812 bc7414 e8a41e ffd03a ffea76 fff9cc", TX.metal);

  function leg(s) {
    return layer("leg" + s, () => {
      body(tube([[81 + s * 10, 108], [81 + s * 13, 128], [81 + s * 14, 141]], 9, 7), NAVY);
      fold([[81 + s * 8, 124], [81 + s * 13, 127], [81 + s * 19, 124]], 1.2, -1);
      body(poly(spline([[81 + s * 7, 139], [81 + s * 20, 138], [81 + s * 28, 144], [81 + s * 27, 148], [81 + s * 6, 148]], true, 4)), WHITE, { form: ell(81 + s * 15, 143, 13, 8), bevel: 2.5 });
      body(poly([[81 + s * 5, 146], [81 + s * 28, 146], [81 + s * 27, 150], [81 + s * 6, 150]], 0.5), CREW, { bevel: 1.5 });
      curve([[81 + s * 9, 143], [81 + s * 16, 145], [81 + s * 22, 142]], "#2a78de", 2);
      seg(81 + s * 11, 140, 81 + s * 15, 140, "#a4a0c2", 1); seg(81 + s * 12, 142, 81 + s * 16, 142, "#a4a0c2", 1);
    });
  }
  function torso() {
    return layer("torso", () => {
      body(blob([[74, 58], [88, 58], [89, 68], [73, 68]]), SKIN);
      body(poly(spline([[68, 64], [94, 64], [110, 72], [106, 94], [106, 112], [81, 116], [56, 112], [56, 94], [52, 72]], true, 4)), CREW, { form: ell(78, 86, 34, 36), bevel: 4 });
      for (const s of [-1, 1]) body(poly([[81 + s * 1, 66], [81 + s * 10, 62], [81 + s * 13, 70], [81 + s * 6, 75]], 0.5), WHITE, { bevel: 2 });
      seg(81, 70, 81, 82, "#14388a", 2); disc(81, 73, 1.2, 1.2, "#fafbff"); disc(81, 78, 1.2, 1.2, "#fafbff");
      seg(54, 109, 108, 109, "#161838", 4); rect(77, 107, 9, 5, "#ffd03a"); rect(79, 108, 5, 3, "#8a4812");
    });
  }
  function head() {
    return layer("hd", () => {
      face(81, 43, 18, 17);
      for (const s of [-1, 1]) {
        body(poly([[81 + s * 14, 32], [81 + s * 20, 34], [81 + s * 19, 50], [81 + s * 16, 45], [81 + s * 13, 40]], 0.6), HAIR, { bevel: 3 });
        brow(81 + s * 8, 37.5, -s, "#3a1a1c");
      }
      curve([[82, 47], [83, 49], [81, 50]], "#d98068", 1);
      blush(67, 51); blush(95, 51);
    });
  }
  function cap_() {
    return layer("cap", () => {
      body(poly(spline([[60, 32], [61, 19], [69, 12], [81, 10], [93, 12], [101, 19], [102, 32], [81, 30]], true, 4)), CREW, { form: ell(79, 25, 24, 20), bevel: 3 });
      body(poly(spline([[69, 29], [70, 17], [81, 13], [92, 17], [93, 29], [81, 27]], true, 4)), WHITE, { form: ell(79, 23, 15, 14), bevel: 2 });
      fill([[81, 15], [83, 19], [87.5, 19.5], [84, 22.5], [85.5, 27], [81, 24.5], [76.5, 27], [78, 22.5], [74.5, 19.5], [79, 19]], "#e8a41e");
      fill([[81, 17], [82.5, 20.5], [85, 21], [83, 23], [81, 22.5], [79, 23], [77, 21], [79.5, 20.5]], "#ffea76");
      body(poly(spline([[58, 33], [68, 28], [81, 27], [94, 28], [104, 33], [96, 36], [81, 33], [66, 36]], true, 5)), NAVY, { bevel: 3, lift: 0.08 });
      body(ell(81, 10, 3, 2.2), CREW, { lift: 0.1 });
    });
  }
  function parcel() {
    return layer("box", () => {
      body(poly([[52, 74], [110, 74], [118, 84], [44, 84]], 1), CARD, { bevel: 1.5, lift: 0.14 });
      body(poly([[44, 84], [118, 84], [116, 121], [46, 121]], 1.5), CARD, { form: ell(78, 100, 90, 70), bevel: 3, lift: 0.01 });
      body(poly([[74, 74], [88, 74], [90, 84], [72, 84]], 0.3), TAPE, { bevel: 1, lift: 0.1, line: 0 });
      body(poly([[72, 85], [90, 85], [90, 100], [86, 98], [81, 101], [76, 98], [72, 100]], 0.3), TAPE, { bevel: 1.5, line: 0 });
      seg(46, 85, 116, 85, "#74461e", 1); seg(54, 79, 72, 79, "#9c642c", 1); seg(90, 79, 108, 79, "#9c642c", 1);
      body(poly([[87, 100], [110, 99], [111, 114], [88, 115]], 0.5), WHITE, { bevel: 1, lift: 0.1, line: 1 });
      seg(91, 103, 107, 102, "#6b739c", 1); seg(91, 106, 103, 105, "#6b739c", 1);
      for (let x = 91; x < 108; x += 2) seg(x, 108, x, 112, x % 6 === 1 ? "#ffffff" : "#1c0a1a", x % 4 === 1 ? 2 : 1);
      for (const x of [55, 65]) { seg(x, 100, x, 112, "#c02a34", 2); fill([[x - 4, 103], [x + 0.5, 97], [x + 5, 103]], "#c02a34"); }
      seg(50, 115, 70, 115, "#c02a34", 2);
      seg(47, 119, 114, 119, "#74461e", 1);
    });
  }
  function arms() {
    return layer("arms", () => {
      for (const s of [-1, 1]) {
        body(tube([[81 + s * 22, 72], [81 + s * 40, 88], [81 + s * 39, 100]], 8.6, 6.4), CREW);
        body(cap(81 + s * 40, 96, 81 + s * 39, 101, 7.2, 7.2), CREW, { lift: 0.08 });
        seg(81 + s * 33, 101, 81 + s * 46, 99, "#fafbff", 2);
        body(ell(81 + s * 37, 108, 7, 7), SKIN);
        for (let i = 0; i < 4; i++) body(cap(81 + s * 37, 103 + i * 3.6, 81 + s * 29, 103.6 + i * 3.6, 2, 1.8), SKIN, { lift: 0.06 });
      }
    });
  }
  function scene(t) {
    const s = wave(t, 12), L = Math.max(0, Math.round(6 * s)), R = Math.max(0, Math.round(-6 * s));
    const b = Math.abs(s) > 0.7 ? -1 : 0;
    put(leg(-1), 0, -L); put(leg(1), 0, -R);
    put(torso(), 0, b);
    put(head(), 0, b);
    const shut = t >= 38 && t < 42;
    eye(73, 43.5 + b, ["#2a140c", "#6a3a2a", "#c89068"], shut ? 2 : 0);
    eye(89, 43.5 + b, ["#2a140c", "#6a3a2a", "#c89068"], shut ? 2 : 0);
    grin(81, 53 + b, 6, 6);
    put(cap_(), 0, b);
    put(parcel(), 0, b);
    put(arms(), 0, b);
    return () => {
      const u = t % 12;
      if (u >= 6) { const d = u - 6; disc(46 - d * 2.4, 148 - d * 0.6, 4 - d * 0.55, 2.8 - d * 0.35, "#ccccdf"); disc(38 - d * 3, 149, 1.6, 1.2, "#e8e9f4"); }
      if (u < 6) { disc(117 + u * 2.4, 148 - u * 0.6, 4 - u * 0.55, 2.8 - u * 0.35, "#ccccdf"); disc(125 + u * 3, 149, 1.6, 1.2, "#e8e9f4"); }
      twinkle(t, 14, 118, 32, 6, "#ffe66a");
      twinkle(t, 34, 42, 46, 5, "#ffe66a");
      if (t % 24 < 12) { seg(32, 92, 39, 90, "#8c9ac8", 2); seg(30, 102, 36, 102, "#8c9ac8", 2); }
      else { seg(130, 92, 123, 90, "#8c9ac8", 2); seg(132, 102, 126, 102, "#8c9ac8", 2); }
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return char_delivery_cyclist_hi;
},
function(){
const char_singer_idol_hi = (() => {
  // ステージの歌手　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N);
  const DF = new Float32Array(N), MK = new Uint8Array(N), LV = new Uint8Array(N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const layers = new Map(), hexes = {}, nv = [0, 0, 1];
  let tg = fb, lastM = null;

  function rgb(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    let v = 0xff000000;
    for (let s = 0; s < 24; s += 8) v |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
    return v >>> 0;
  }
  const INK = rgb("#22112a");
  // 材質：暗い順の色帯・質感・網掛けの強さ
  function mat(list, tex, dith) {
    const c = list.split(" ").map(s => rgb("#" + s));
    return { c, tex: tex || null, ink: mix(c[0], rgb("#160a20"), 0.45), dith: dith === undefined ? 0.3 : dith };
  }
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
  const TX = {
    cloth: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08 + (((x + y) & 3) === 0 ? -0.04 : 0),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.025 : -0.035) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.07,
    hair: (x, y) => (noise(x * 0.8 + y * 0.16, y * 0.08) - 0.5) * 0.36,
    metal: (x, y) => { const k = Math.sin((x * 0.8 + y * 0.55) * 0.36); return k > 0.84 ? 0.2 : k < -0.72 ? -0.13 : 0; },
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.08 : 0),
    wood: (x, y) => { const w = x * 0.9 + noise(x * 0.1, y * 0.06) * 9; return ((w % 4) + 4) % 4 < 1 ? -0.14 : (noise(x * 0.6, y * 0.1) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.28 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.05 ? -0.17 : 0),
    fur: (x, y) => (noise(x * 0.7, y * 0.32) - 0.5) * 0.26 + (hash(x, y >> 1) > 0.9 ? 0.09 : 0),
    skin: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.035,
    bone: (x, y) => (noise(x * 0.22, y * 0.3) - 0.5) * 0.14 + (hash(x, y) < 0.035 ? -0.16 : 0)
  };

  // ---- 図形（距離と面の向き） ----
  function ell(cx, cy, rx, ry, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    return {
      box: [cx - R, cy - R, cx + R, cy + R],
      d(x, y) {
        const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
        const k0 = Math.sqrt((u / rx) * (u / rx) + (v / ry) * (v / ry));
        if (k0 < 0.02) return -Math.min(rx, ry);
        const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
        return k0 * (k0 - 1) / k1;
      },
      n(x, y, o) {
        const dx = x - cx, dy = y - cy;
        let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u * ca - v * sa; o[1] = u * sa + v * ca; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function tube(pts, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const n = pts.length - 1, R = Math.max(r0, r1);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let bd = 0, bx = 0, by = 0, br = 1;
    function near(x, y) {
      bd = 1e9;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cx = a[0] + dx * t, cy = a[1] + dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r;
        if (d < bd) { bd = d; bx = cx; by = cy; br = r; }
      }
    }
    return {
      box: [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R],
      d(x, y) { near(x, y); return bd; },
      n(x, y, o) {
        near(x, y);
        let u = (x - bx) / br, v = (y - by) / br;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u; o[1] = v; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function cap(x0, y0, x1, y1, r0, r1) { return tube([[x0, y0], [x1, y1]], r0, r1); }
  function poly(p, round) {
    const r = round || 0, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return {
      box: [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r],
      // 行ごとに交点を求めてまとめて塗る
      raster() {
        const top = Math.max(1, Math.ceil(Math.min(...ys))), end = Math.min(S - 2, Math.floor(Math.max(...ys)));
        for (let y = top; y <= end; y++) {
          const hit = [], sy = y + 0.01;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            if ((p[i][1] <= sy) !== (p[j][1] <= sy)) hit.push(p[i][0] + (sy - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
          }
          hit.sort((a, b) => a - b);
          for (let k = 0; k + 1 < hit.length; k += 2) {
            const a = Math.max(1, Math.ceil(hit[k] - r - 0.2)), b = Math.min(S - 2, Math.floor(hit[k + 1] + r + 0.2));
            if (b >= a) MK.fill(1, y * S + a, y * S + b + 1);
          }
        }
      },
      d(x, y) {
        let d = 1e9, s = 1;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
          let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = wx - ex * t, qy = wy - ey * t, q = qx * qx + qy * qy;
          if (q < d) d = q;
          const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return s * Math.sqrt(d) - r;
      }
    };
  }
  function spline(p, closed, steps) {
    const q = [], n = p.length, k = steps || 5;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function blob(p) { return poly(spline(p, true, 4)); }
  function uni(...list) {
    const best = (x, y) => { let s = list[0], m = 1e9; for (const h of list) { const d = h.d(x, y); if (d < m) { m = d; s = h; } } return [m, s]; };
    return {
      box: [Math.min(...list.map(h => h.box[0])), Math.min(...list.map(h => h.box[1])), Math.max(...list.map(h => h.box[2])), Math.max(...list.map(h => h.box[3]))],
      d: (x, y) => best(x, y)[0],
      n: list.every(h => h.n) ? (x, y, o) => best(x, y)[1].n(x, y, o) : null
    };
  }

  // ---- 立体の塗り ----
  function scan(sh, pad, fn) {
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - pad), y0 = Math.max(1, Math.floor(b[1]) - pad);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + pad), y1 = Math.min(S - 2, Math.ceil(b[3]) + pad);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * S + x0; x <= x1; x++, i++) fn(i, x, y);
  }
  // 塗った範囲の縁からの深さ（2回なぞる近似）
  function depth(sh) {
    scan(sh, 2, i => { DF[i] = MK[i] ? 99 : 0; });
    scan(sh, 2, i => { if (MK[i]) DF[i] = Math.min(DF[i], DF[i - 1] + 1, DF[i - S] + 1, DF[i - S - 1] + 1.41, DF[i - S + 1] + 1.41); });
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - 2), y0 = Math.max(1, Math.floor(b[1]) - 2);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + 2), y1 = Math.min(S - 2, Math.ceil(b[3]) + 2);
    for (let y = y1; y >= y0; y--) {
      for (let x = x1, i = y * S + x1; x >= x0; x--, i--) {
        if (MK[i]) DF[i] = Math.min(DF[i], DF[i + 1] + 1, DF[i + S] + 1, DF[i + S + 1] + 1.41, DF[i + S - 1] + 1.41);
      }
    }
    scan(sh, 2, i => { DF[i] = 0.5 - DF[i]; });
  }
  function body(sh, m, o) {
    o = o || {};
    lastM = m;
    MK.fill(0);
    if (sh.raster) {
      sh.raster();
      depth(sh);
    } else scan(sh, 2, (i, x, y) => { const d = sh.d(x, y); DF[i] = d; if (d <= 0.2) MK[i] = 1; });
    const form = o.form || (sh.n ? sh : null);
    const bevel = o.bevel !== undefined ? o.bevel : form ? 0 : 5;
    const lift = o.lift || 0, n = m.c.length;
    scan(sh, 0, (i, x, y) => {
      if (!MK[i]) return;
      if (form) form.n(x, y, nv); else { nv[0] = 0; nv[1] = 0; nv[2] = 1; }
      let nx = nv[0], ny = nv[1], nz = nv[2];
      if (bevel && -DF[i] < bevel) {
        const t = Math.min(1, 1 + DF[i] / bevel), gx = DF[i + 1] - DF[i - 1], gy = DF[i + S] - DF[i - S], g = Math.sqrt(gx * gx + gy * gy) || 1;
        nx += gx / g * t * 0.95; ny += gy / g * t * 0.95; nz *= 1 - t * 0.4;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= len; ny /= len; nz /= len;
      }
      let v = 0.11 + 0.75 * Math.max(0, -0.46 * nx - 0.62 * ny + 0.64 * nz) + lift;
      if (nx * 0.66 + ny * 0.75 > 0.7) v += 0.17;
      if (m.tex) v += m.tex(x, y);
      let k = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.dith);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      LV[i] = k; tg[i] = m.c[k];
    });
    if (o.line !== 0) {
      const ink = o.ink ? rgb(o.ink) : m.ink;
      scan(sh, 1, i => { if (!MK[i] && (MK[i - 1] || MK[i + 1] || MK[i - S] || MK[i + S])) tg[i] = ink; });
    }
  }
  // 直前に塗った面の上だけに陰影や模様を足す
  function tone(sh, dl) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      const k = Math.max(0, Math.min(lastM.c.length - 1, LV[i] + dl));
      LV[i] = k; tg[i] = lastM.c[k];
    });
  }
  function tint(sh, m) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      tg[i] = m.c[Math.round(LV[i] * (m.c.length - 1) / (lastM.c.length - 1))];
    });
  }
  function fold(p, w, dl) { tone(tube(spline(p, false, 3), w, w * 0.35), dl); }

  // ---- 部品の保存と重ね合わせ ----
  function layer(key, fn) {
    let L = layers.get(key);
    if (L) return L;
    lay.fill(0);
    const prev = tg;
    tg = lay; fn(); tg = prev;
    const p = [], c = [], s = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        if (lay[i]) { p.push(i); c.push(lay[i]); } else if (y > 3 && x > 3 && lay[i - 3 * S - 1]) s.push(i);
      }
    }
    L = { p: Int32Array.from(p), c: Uint32Array.from(c), s: Int32Array.from(s) };
    layers.set(key, L);
    return L;
  }
  function put(L, dx, dy, wx, wy, cast) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    function at(i) {
      const x = i % S, y = (i - x) / S;
      const X = x + dx + (wx ? Math.round(wx(y)) : 0), Y = y + dy + (wy ? Math.round(wy(x)) : 0);
      return X > 1 && Y > 1 && X < S - 2 && Y < S - 2 ? Y * S + X : -1;
    }
    if (cast !== false) {
      for (let k = 0; k < L.s.length; k++) {
        const j = at(L.s[k]);
        if (j >= 0 && tg[j]) { const c = tg[j]; tg[j] = (c - ((c >>> 2) & 0x00003f3f) - ((c >>> 3) & 0x001f0000)) >>> 0; }
      }
    }
    if (wx || wy) {
      for (let k = 0; k < L.p.length; k++) { const j = at(L.p[k]); if (j >= 0) tg[j] = L.c[k]; }
    } else {
      const d = dy * S + dx;
      for (let k = 0; k < L.p.length; k++) tg[L.p[k] + d] = L.c[k];
    }
  }

  // ---- 細部の直接描画 ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tg[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (k <= 2) rect(Math.round(x - (k - 1) / 2), Math.round(y - (k - 1) / 2), k, k, c);
      else disc(x, y, (k - 1) / 2, (k - 1) / 2, c);
    }
  }
  function curve(p, c, w) {
    const q = spline(p, false, 8);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fill(p, c) {
    const sh = poly(p);
    scan(sh, 0, (i, x, y) => { if (sh.d(x, y) <= 0.2) tg[i] = rgb(c); });
  }

  // ---- 顔と手 ----
  const SKIN = mat("7e3446 b05a58 d98068 efa582 ffc59e ffdcbc ffeed8", TX.skin, 0.22);
  function faceShape(cx, cy, w, h) {
    return blob([[cx, cy - h], [cx + w * 0.78, cy - h * 0.7], [cx + w, cy - h * 0.05], [cx + w * 0.9, cy + h * 0.46], [cx + w * 0.52, cy + h * 0.84], [cx, cy + h], [cx - w * 0.52, cy + h * 0.84], [cx - w * 0.9, cy + h * 0.46], [cx - w, cy - h * 0.05], [cx - w * 0.78, cy - h * 0.7]]);
  }
  function face(cx, cy, w, h, m, ears) {
    m = m || SKIN;
    if (ears !== false) {
      for (const s of [-1, 1]) {
        body(ell(cx + s * (w + 0.5), cy + 3, 4.5, 6), m);
        curve([[cx + s * (w + 0.5), cy], [cx + s * (w + 2), cy + 3], [cx + s * w, cy + 6]], m.c[2], 1);
      }
    }
    body(faceShape(cx, cy, w, h), m, { form: ell(cx - 2, cy - 4, w * 1.3, h * 1.3), bevel: 3, lift: 0.14 });
  }
  function eye(x, y, iris, shut) {
    const lash = "#3a1626";
    if (shut === 2) { curve([[x - 4, y + 2], [x, y - 2], [x + 4, y + 2]], lash, 2); return; }
    if (shut) { curve([[x - 4, y], [x, y + 3], [x + 4, y]], lash, 2); dot(x - 5, y - 1, lash); dot(x + 5, y - 1, lash); return; }
    disc(x, y + 0.5, 4, 4.5, "#fffaf4");
    disc(x, y + 1, 3, 4, iris[0]);
    disc(x, y + 2.5, 2.4, 2.4, iris[1]);
    disc(x, y + 4, 1.4, 0.8, iris[2]);
    disc(x, y + 0.5, 1.2, 2, "#1c0a1a");
    rect(x - 2, y - 2, 2, 3, "#ffffff"); dot(x + 2, y + 3, "#ffffff");
    curve([[x - 5, y - 2], [x - 2, y - 4.5], [x + 2, y - 4.5], [x + 5, y - 2]], lash, 2);
  }
  function brow(x, y, s, c) { curve([[x - 4 * s, y + 0.6], [x, y - 1.2], [x + 4 * s, y]], c, 2); }
  function blush(x, y) {
    for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) {
      if (i * i / 30 + j * j / 7 <= 1 && ((i + j * 2) % 3 === 0 || (Math.abs(i) < 3 && !(j & 1)))) dot(x + i, y + j, "#ff8a86");
    }
  }
  function smile(x, y, w) {
    curve([[x - w, y - 1.5], [x - w * 0.5, y + 1], [x, y + 1.7], [x + w * 0.5, y + 1], [x + w, y - 1.5]], "#8a2c3c", 2);
    seg(x - 2, y + 4, x + 2, y + 4, "#f09a80", 1);
  }
  function grin(x, y, w, h) {
    const p = spline([[x - w, y], [x - w * 0.3, y - 0.6], [x + w * 0.3, y - 0.6], [x + w, y], [x + w * 0.62, y + h * 0.72], [x, y + h], [x - w * 0.62, y + h * 0.72]], true, 5);
    for (let i = 0; i < p.length; i++) seg(p[i][0], p[i][1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], "#5a1428", 3);
    fill(p, "#8c2444");
    disc(x, y + h - 2, w * 0.5, Math.max(1, h * 0.22), "#ff7088");
    if (h > 4) rect(x - w * 0.66, y, Math.round(w * 1.32) + 1, 2, "#fffaf4");
  }
  function hand(x, y, s, m) {
    m = m || SKIN;
    body(ell(x, y, 6, 6.5), m, { lift: 0.04 });
    body(cap(x + s * 3, y - 3, x + s * 6.5, y + 1.5, 2.4, 2), m);
    seg(x - 2, y + 2, x - 2, y + 5, m.c[2], 1); seg(x + 1, y + 2, x + 1, y + 6, m.c[2], 1);
  }

  // ---- 効果と仕上げ ----
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const p = [];
    for (let k = -r; k <= r; k++) { p.push([x + k, y]); if (k) p.push([x, y + k]); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push([x + a, y + b]);
    for (const q of p) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + a, q[1] + b, mix(rgb(c), INK, 0.55));
    for (const q of p) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) <= r * 0.45 ? "#ffffff" : c);
  }
  function twinkle(t, start, x, y, r, c) {
    const a = (t - start + 48) % 48;
    if (a < 12) spark(x, y, r * Math.sin(Math.PI * (a + 0.7) / 12.4), c);
  }
  function render(t) {
    fb.fill(0); tg = fb;
    const fx = scene(t);
    for (let i = S + 1; i < N - S - 1; i++) {
      out[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S] ? INK : 0);
    }
    if (fx) { tg = out; fx(); tg = fb; }
    ctx.putImageData(img, 0, 0);
  }

  const LOCK = mat("5a0c3c 8a1458 bc2474 e83e92 ff6cb0 ffa2d0 ffd8ec", TX.hair);
  const DRESS = mat("22083e 3a1064 561a90 782cbc 9c4cdc c480f4 e8c0ff", TX.cloth);
  const GOLD = mat("5a2810 8a4812 bc7414 e8a41e ffd03a ffea76 fff9cc", TX.metal);
  const WHITE = mat("77719a a4a0c2 ccccdf e8e9f4 fafbff ffffff", null, 0.2);
  const PINK = mat("6a1c4c 9a2e66 c84a84 ee709e ff98b8 ffbed2 ffe0ea", TX.cloth);
  const STEEL = mat("272648 464a72 6b739c 95a1c4 c1cde4 e8f0fc ffffff", TX.metal);

  function goldStar(x, y, r) {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * 0.46 : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
    body(poly(p, 0.4), GOLD, { bevel: 3, lift: 0.1 });
    dot(x - 1, y - 1, "#fff9cc"); dot(x - 2, y - 1, "#fff9cc");
  }
  function tail(s, k) {
    return layer("tl" + s + "_" + k, () => {
      const p = Math.sin(k / 6 * Math.PI * 2) * 4, x = v => 80 + s * v;
      const path = spline([[x(17), 30], [x(34) + p * 0.3, 40], [x(40) + p * 0.7, 58], [x(34) + p, 76], [x(39) + p * 1.3, 93], [x(50) + p * 1.5, 102]], false, 2);
      body(poly(spline([[x(14), 26], [x(32), 30], [x(43) + p * 0.5, 44], [x(48) + p, 62], [x(43) + p, 78], [x(48) + p * 1.3, 90], [x(55) + p * 1.5, 102], [x(42) + p * 1.4, 100], [x(40) + p * 1.3, 108], [x(30) + p, 92], [x(26) + p, 76], [x(30) + p * 0.6, 58], [x(24) + p * 0.2, 44], [x(14), 40]], true, 4)), LOCK, { form: tube(path, 17, 9), bevel: 3 });
      fold(path, 1.6, -2);
      fold([[x(20), 32], [x(37) + p * 0.5, 46], [x(43) + p, 62], [x(38) + p, 76], [x(44) + p * 1.4, 94]], 1.6, 2);
      fold([[x(22), 40], [x(30) + p * 0.5, 52], [x(30) + p, 70], [x(34) + p * 1.2, 92]], 1, -1);
    });
  }
  function legs() {
    return layer("legs", () => {
      for (const s of [-1, 1]) {
        body(tube([[80 + s * 9, 106], [80 + s * 12, 134]], 5.8, 4.8), SKIN, { lift: 0.06 });
        body(poly(spline([[80 + s * 6, 124], [80 + s * 19, 123], [80 + s * 18, 140], [80 + s * 24, 145], [80 + s * 23, 150], [80 + s * 7, 150]], true, 4)), WHITE, { form: ell(80 + s * 13, 138, 11, 16), bevel: 2.5 });
        seg(80 + s * 7, 126, 80 + s * 18, 125, "#ffd03a", 2); seg(80 + s * 7, 149, 80 + s * 22, 149, "#8a4812", 2);
        goldStar(80 + s * 13, 133, 3.6);
      }
    });
  }
  function skirt(k) {
    return layer("sk" + k, () => {
      const s = Math.sin(k / 6 * Math.PI * 2) * 3;
      const tier = (y0, y1, w0, w1, m, n) => {
        const pts = [[80 - w0, y0], [80 + w0, y0]];
        for (let i = 0; i <= n * 2; i++) pts.push([80 + w1 - i * w1 / n + s * (y1 - 90) / 30, y1 + (i & 1 ? 3.6 : -0.6) + (i / (n * 2) - 0.5) * s * 0.5]);
        body(poly(pts, 0.5), m, { form: ell(78, y0, w1 * 1.2, (y1 - y0) * 2.2), bevel: 3, lift: 0.05 });
        for (let i = 1; i < n; i++) fold([[80 - w0 + i * 2 * w0 / n, y0 + 3], [80 - w1 + i * 2 * w1 / n + s * 0.5, y1 - 1]], 1.6, -2);
      };
      tier(94, 120, 14, 40, WHITE, 6);
      tier(91, 112, 14, 35, DRESS, 5);
      tier(90, 101, 14, 26, PINK, 4);
      for (let i = 0; i < 9; i++) { const x = 52 + i * 7 + s * 0.4; dot(x, 107 + (i & 1) * 3, "#ffea76"); dot(x + 1, 107 + (i & 1) * 3, "#ffffff"); }
    });
  }
  function torso() {
    return layer("torso", () => {
      body(blob([[74, 58], [86, 58], [87, 70], [96, 73], [91, 80], [69, 80], [64, 73], [73, 70]]), SKIN, { lift: 0.08 });
      body(poly([[67, 73], [74, 72], [80, 77], [86, 72], [93, 73], [91, 85], [93, 94], [67, 94], [69, 85]], 1), DRESS, { form: ell(77, 81, 17, 20), bevel: 3, lift: 0.03 });
      curve([[67, 73], [74, 72], [80, 77], [86, 72], [93, 73]], "#ffd03a", 2);
      body(poly([[66, 91], [94, 91], [95, 96], [65, 96]], 0.6), GOLD, { bevel: 2 });
      goldStar(80, 85, 6);
      curve([[74, 66], [77, 70], [80, 71], [83, 70], [86, 66]], "#561a90", 2);
      for (const s of [-1, 1]) { body(ell(80 + s * 17, 76, 8, 7, s * 0.3), PINK); curve([[80 + s * 11, 81], [80 + s * 18, 83], [80 + s * 24, 79]], "#ffd03a", 2); }
    });
  }
  function waveArm(k) {
    return layer("wv" + k, () => {
      const a = (k - 2) * 0.12, ex = 46, ey = 86, ux = -Math.cos(0.72 + a), uy = -Math.sin(0.72 + a);
      const hx = ex + ux * 19, hy = ey + uy * 19;
      body(tube([[63, 78], [ex, ey], [hx, hy]], 5.2, 3.8), SKIN, { lift: 0.08 });
      seg(hx - ux * 4 - uy * 4, hy - uy * 4 + ux * 4, hx - ux * 4 + uy * 4, hy - uy * 4 - ux * 4, "#ffd03a", 3);
      for (let i = 0; i < 4; i++) {
        const d = Math.atan2(uy, ux) + (i - 1.5) * 0.3, len = i === 0 || i === 3 ? 12 : 14;
        body(cap(hx + ux * 4, hy + uy * 4, hx + Math.cos(d) * len, hy + Math.sin(d) * len, 2.1, 1.7), SKIN, { lift: 0.08 });
      }
      body(cap(hx + 1, hy, hx + 8, hy - 2, 2.4, 1.8), SKIN, { lift: 0.08 });
      body(ell(hx + ux * 4, hy + uy * 4, 5.2, 5.2), SKIN, { lift: 0.08 });
    });
  }
  function head() {
    return layer("hd", () => {
      face(80, 42, 17, 18);
      brow(72, 36.5, 1, "#bc2474"); brow(88, 36.5, -1, "#bc2474");
      dot(81, 49, "#d98068"); dot(81, 50, "#d98068");
      blush(67, 51); blush(93, 51);
      body(poly(spline([[61, 48], [59, 33], [65, 22], [76, 17], [88, 18], [97, 25], [101, 37], [99, 48], [95, 37], [90, 34], [88, 39], [82, 29], [77, 37], [73, 30], [67, 39], [65, 35]], true, 4), 0.3), LOCK, { form: ell(80, 31, 24, 21), bevel: 3, lift: 0.04 });
      fold([[68, 25], [74, 20], [82, 19]], 1.6, 2); fold([[88, 21], [94, 26], [98, 33]], 1.3, 1);
      fold([[80, 20], [72, 27], [68, 36]], 1.2, -2); fold([[84, 20], [82, 27], [77, 35]], 1.2, -2); fold([[88, 23], [91, 31], [89, 37]], 1.1, -2);
      for (const s of [-1, 1]) {
        body(tube(spline([[80 + s * 18, 32], [80 + s * 20, 46], [80 + s * 17, 56], [80 + s * 19, 63]], false, 4), 3.6, 1), LOCK);
        body(ell(80 + s * 20, 28, 5, 6), DRESS);
        goldStar(80 + s * 21, 26, 8.4);
      }
    });
  }
  function micArm() {
    return layer("mic", () => {
      body(tube([[96, 78], [110, 91], [99, 82]], 5.4, 4), SKIN, { lift: 0.08 });
      body(tube([[96, 84], [90, 68]], 2.6, 3.4), STEEL);
      body(ell(88, 63, 7, 7), STEEL);
      for (let i = -4; i <= 4; i += 3) { seg(88 + i, 58, 88 + i, 68, "#6b739c", 1); seg(83, 63 + i, 93, 63 + i, "#6b739c", 1); }
      disc(85, 60, 1.8, 1.6, "#ffffff");
      seg(89, 69, 93, 71, "#ffd03a", 3);
      body(ell(96, 79, 6, 6), SKIN, { lift: 0.08 });
      for (let i = 0; i < 3; i++) body(cap(92 + i * 1.2, 75.6 + i * 3.6, 98 + i * 1.2, 74 + i * 3.6, 2, 1.8), SKIN, { lift: 0.1 });
      seg(99, 82, 104, 86, "#ffd03a", 3);
    });
  }
  function note(x, y, c, hi, dbl) {
    x = Math.round(x); y = Math.round(y);
    const one = (a, b) => { disc(a, b, 3.6, 2.8, c); seg(a + 3, b, a + 3, b - 13, c, 2); dot(a - 1, b - 1, hi); dot(a - 2, b - 1, hi); };
    one(x, y);
    if (dbl) { one(x + 10, y - 3); seg(x + 3, y - 13, x + 13, y - 16, c, 3); }
    else curve([[x + 4, y - 13], [x + 8, y - 9], [x + 7, y - 4]], c, 2);
  }
  function scene(t) {
    const b = Math.abs(wave(t, 16)) > 0.7 ? -2 : Math.abs(wave(t, 16)) > 0.35 ? -1 : 0;
    const k = Math.floor(t / 2) % 8, h = Math.floor(t / 3) % 6;
    put(tail(-1, h), 0, b); put(tail(1, (6 - h) % 6), 0, b);
    put(legs());
    put(skirt(h), 0, b);
    put(torso(), 0, b);
    put(waveArm(Math.round(2 + 2 * wave(t, 16))), 0, b);
    put(head(), 0, b);
    const wink = t >= 30 && t < 39;
    eye(72, 43.5 + b, ["#5a0c50", "#c02a90", "#ffa0e0"], 0);
    eye(88, 43.5 + b, ["#5a0c50", "#c02a90", "#ffa0e0"], wink ? 2 : 0);
    const open = [2, 3, 5, 3, 2, 4, 5, 4][Math.floor(t / 3) % 8];
    disc(80, 54 + b + open * 0.3, 3.6, open * 0.7 + 0.6, "#5a1428");
    disc(80, 54.5 + b + open * 0.3, 2.6, open * 0.7, "#a82c4c");
    if (open > 2) { disc(80, 55 + b + open * 0.7, 2, 1, "#ff7088"); seg(78, 53 + b, 82, 53 + b, "#fffaf4", 1); }
    put(micArm(), 0, b);
    return () => {
      const a = t % 24, c = (t + 12) % 24;
      note(127 + wave(a, 12) * 2, 76 - a * 1.6, "#1cb0d0", "#d0fcff", false);
      note(22 + wave(c, 12) * 2, 138 - c * 1.3, "#ffc21f", "#fff8b0", true);
      if (a < 18) note(121 - wave(a, 24) * 3, 140 - a * 0.9, "#ff5ab0", "#ffd8ec", false);
      twinkle(t, 4, 30, 20, 6, "#ff7ac0");
      twinkle(t, 22, 138, 30, 7, "#ffe66a");
      twinkle(t, 36, 56, 12, 4, "#70dcff");
      twinkle(t, 12, 62, 107 + b, 3, "#ffe66a");
      twinkle(t, 30, 100, 99 + b, 3, "#ffe66a");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return char_singer_idol_hi;
},
function(){
const mon_yellow_slime_hi = (() => {
  // 雷スライム　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N);
  const DF = new Float32Array(N), MK = new Uint8Array(N), LV = new Uint8Array(N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const layers = new Map(), hexes = {}, nv = [0, 0, 1];
  let tg = fb, lastM = null;

  function rgb(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    let v = 0xff000000;
    for (let s = 0; s < 24; s += 8) v |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
    return v >>> 0;
  }
  const INK = rgb("#22112a");
  // 材質：暗い順の色帯・質感・網掛けの強さ
  function mat(list, tex, dith) {
    const c = list.split(" ").map(s => rgb("#" + s));
    return { c, tex: tex || null, ink: mix(c[0], rgb("#160a20"), 0.45), dith: dith === undefined ? 0.3 : dith };
  }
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
  const TX = {
    cloth: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08 + (((x + y) & 3) === 0 ? -0.04 : 0),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.025 : -0.035) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.07,
    hair: (x, y) => (noise(x * 0.8 + y * 0.16, y * 0.08) - 0.5) * 0.36,
    metal: (x, y) => { const k = Math.sin((x * 0.8 + y * 0.55) * 0.36); return k > 0.84 ? 0.2 : k < -0.72 ? -0.13 : 0; },
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.08 : 0),
    wood: (x, y) => { const w = x * 0.9 + noise(x * 0.1, y * 0.06) * 9; return ((w % 4) + 4) % 4 < 1 ? -0.14 : (noise(x * 0.6, y * 0.1) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.28 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.05 ? -0.17 : 0),
    fur: (x, y) => (noise(x * 0.7, y * 0.32) - 0.5) * 0.26 + (hash(x, y >> 1) > 0.9 ? 0.09 : 0),
    skin: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.035,
    bone: (x, y) => (noise(x * 0.22, y * 0.3) - 0.5) * 0.14 + (hash(x, y) < 0.035 ? -0.16 : 0)
  };

  // ---- 図形（距離と面の向き） ----
  function ell(cx, cy, rx, ry, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    return {
      box: [cx - R, cy - R, cx + R, cy + R],
      d(x, y) {
        const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
        const k0 = Math.sqrt((u / rx) * (u / rx) + (v / ry) * (v / ry));
        if (k0 < 0.02) return -Math.min(rx, ry);
        const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
        return k0 * (k0 - 1) / k1;
      },
      n(x, y, o) {
        const dx = x - cx, dy = y - cy;
        let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u * ca - v * sa; o[1] = u * sa + v * ca; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function tube(pts, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const n = pts.length - 1, R = Math.max(r0, r1);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let bd = 0, bx = 0, by = 0, br = 1;
    function near(x, y) {
      bd = 1e9;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cx = a[0] + dx * t, cy = a[1] + dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r;
        if (d < bd) { bd = d; bx = cx; by = cy; br = r; }
      }
    }
    return {
      box: [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R],
      d(x, y) { near(x, y); return bd; },
      n(x, y, o) {
        near(x, y);
        let u = (x - bx) / br, v = (y - by) / br;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u; o[1] = v; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function cap(x0, y0, x1, y1, r0, r1) { return tube([[x0, y0], [x1, y1]], r0, r1); }
  function poly(p, round) {
    const r = round || 0, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return {
      box: [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r],
      // 行ごとに交点を求めてまとめて塗る
      raster() {
        const top = Math.max(1, Math.ceil(Math.min(...ys))), end = Math.min(S - 2, Math.floor(Math.max(...ys)));
        for (let y = top; y <= end; y++) {
          const hit = [], sy = y + 0.01;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            if ((p[i][1] <= sy) !== (p[j][1] <= sy)) hit.push(p[i][0] + (sy - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
          }
          hit.sort((a, b) => a - b);
          for (let k = 0; k + 1 < hit.length; k += 2) {
            const a = Math.max(1, Math.ceil(hit[k] - r - 0.2)), b = Math.min(S - 2, Math.floor(hit[k + 1] + r + 0.2));
            if (b >= a) MK.fill(1, y * S + a, y * S + b + 1);
          }
        }
      },
      d(x, y) {
        let d = 1e9, s = 1;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
          let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = wx - ex * t, qy = wy - ey * t, q = qx * qx + qy * qy;
          if (q < d) d = q;
          const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return s * Math.sqrt(d) - r;
      }
    };
  }
  function spline(p, closed, steps) {
    const q = [], n = p.length, k = steps || 5;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function blob(p) { return poly(spline(p, true, 4)); }
  function uni(...list) {
    const best = (x, y) => { let s = list[0], m = 1e9; for (const h of list) { const d = h.d(x, y); if (d < m) { m = d; s = h; } } return [m, s]; };
    return {
      box: [Math.min(...list.map(h => h.box[0])), Math.min(...list.map(h => h.box[1])), Math.max(...list.map(h => h.box[2])), Math.max(...list.map(h => h.box[3]))],
      d: (x, y) => best(x, y)[0],
      n: list.every(h => h.n) ? (x, y, o) => best(x, y)[1].n(x, y, o) : null
    };
  }

  // ---- 立体の塗り ----
  function scan(sh, pad, fn) {
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - pad), y0 = Math.max(1, Math.floor(b[1]) - pad);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + pad), y1 = Math.min(S - 2, Math.ceil(b[3]) + pad);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * S + x0; x <= x1; x++, i++) fn(i, x, y);
  }
  // 塗った範囲の縁からの深さ（2回なぞる近似）
  function depth(sh) {
    scan(sh, 2, i => { DF[i] = MK[i] ? 99 : 0; });
    scan(sh, 2, i => { if (MK[i]) DF[i] = Math.min(DF[i], DF[i - 1] + 1, DF[i - S] + 1, DF[i - S - 1] + 1.41, DF[i - S + 1] + 1.41); });
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - 2), y0 = Math.max(1, Math.floor(b[1]) - 2);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + 2), y1 = Math.min(S - 2, Math.ceil(b[3]) + 2);
    for (let y = y1; y >= y0; y--) {
      for (let x = x1, i = y * S + x1; x >= x0; x--, i--) {
        if (MK[i]) DF[i] = Math.min(DF[i], DF[i + 1] + 1, DF[i + S] + 1, DF[i + S + 1] + 1.41, DF[i + S - 1] + 1.41);
      }
    }
    scan(sh, 2, i => { DF[i] = 0.5 - DF[i]; });
  }
  function body(sh, m, o) {
    o = o || {};
    lastM = m;
    MK.fill(0);
    if (sh.raster) {
      sh.raster();
      depth(sh);
    } else scan(sh, 2, (i, x, y) => { const d = sh.d(x, y); DF[i] = d; if (d <= 0.2) MK[i] = 1; });
    const form = o.form || (sh.n ? sh : null);
    const bevel = o.bevel !== undefined ? o.bevel : form ? 0 : 5;
    const lift = o.lift || 0, n = m.c.length;
    scan(sh, 0, (i, x, y) => {
      if (!MK[i]) return;
      if (form) form.n(x, y, nv); else { nv[0] = 0; nv[1] = 0; nv[2] = 1; }
      let nx = nv[0], ny = nv[1], nz = nv[2];
      if (bevel && -DF[i] < bevel) {
        const t = Math.min(1, 1 + DF[i] / bevel), gx = DF[i + 1] - DF[i - 1], gy = DF[i + S] - DF[i - S], g = Math.sqrt(gx * gx + gy * gy) || 1;
        nx += gx / g * t * 0.95; ny += gy / g * t * 0.95; nz *= 1 - t * 0.4;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= len; ny /= len; nz /= len;
      }
      let v = 0.11 + 0.75 * Math.max(0, -0.46 * nx - 0.62 * ny + 0.64 * nz) + lift;
      if (nx * 0.66 + ny * 0.75 > 0.7) v += 0.17;
      if (m.tex) v += m.tex(x, y);
      let k = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.dith);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      LV[i] = k; tg[i] = m.c[k];
    });
    if (o.line !== 0) {
      const ink = o.ink ? rgb(o.ink) : m.ink;
      scan(sh, 1, i => { if (!MK[i] && (MK[i - 1] || MK[i + 1] || MK[i - S] || MK[i + S])) tg[i] = ink; });
    }
  }
  // 直前に塗った面の上だけに陰影や模様を足す
  function tone(sh, dl) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      const k = Math.max(0, Math.min(lastM.c.length - 1, LV[i] + dl));
      LV[i] = k; tg[i] = lastM.c[k];
    });
  }
  function tint(sh, m) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      tg[i] = m.c[Math.round(LV[i] * (m.c.length - 1) / (lastM.c.length - 1))];
    });
  }
  function fold(p, w, dl) { tone(tube(spline(p, false, 3), w, w * 0.35), dl); }

  // ---- 部品の保存と重ね合わせ ----
  function layer(key, fn) {
    let L = layers.get(key);
    if (L) return L;
    lay.fill(0);
    const prev = tg;
    tg = lay; fn(); tg = prev;
    const p = [], c = [], s = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        if (lay[i]) { p.push(i); c.push(lay[i]); } else if (y > 3 && x > 3 && lay[i - 3 * S - 1]) s.push(i);
      }
    }
    L = { p: Int32Array.from(p), c: Uint32Array.from(c), s: Int32Array.from(s) };
    layers.set(key, L);
    return L;
  }
  function put(L, dx, dy, wx, wy, cast) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    function at(i) {
      const x = i % S, y = (i - x) / S;
      const X = x + dx + (wx ? Math.round(wx(y)) : 0), Y = y + dy + (wy ? Math.round(wy(x)) : 0);
      return X > 1 && Y > 1 && X < S - 2 && Y < S - 2 ? Y * S + X : -1;
    }
    if (cast !== false) {
      for (let k = 0; k < L.s.length; k++) {
        const j = at(L.s[k]);
        if (j >= 0 && tg[j]) { const c = tg[j]; tg[j] = (c - ((c >>> 2) & 0x00003f3f) - ((c >>> 3) & 0x001f0000)) >>> 0; }
      }
    }
    if (wx || wy) {
      for (let k = 0; k < L.p.length; k++) { const j = at(L.p[k]); if (j >= 0) tg[j] = L.c[k]; }
    } else {
      const d = dy * S + dx;
      for (let k = 0; k < L.p.length; k++) tg[L.p[k] + d] = L.c[k];
    }
  }

  // ---- 細部の直接描画 ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tg[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (k <= 2) rect(Math.round(x - (k - 1) / 2), Math.round(y - (k - 1) / 2), k, k, c);
      else disc(x, y, (k - 1) / 2, (k - 1) / 2, c);
    }
  }
  function curve(p, c, w) {
    const q = spline(p, false, 8);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fill(p, c) {
    const sh = poly(p);
    scan(sh, 0, (i, x, y) => { if (sh.d(x, y) <= 0.2) tg[i] = rgb(c); });
  }

  // ---- 顔と手 ----
  const SKIN = mat("7e3446 b05a58 d98068 efa582 ffc59e ffdcbc ffeed8", TX.skin, 0.22);
  function faceShape(cx, cy, w, h) {
    return blob([[cx, cy - h], [cx + w * 0.78, cy - h * 0.7], [cx + w, cy - h * 0.05], [cx + w * 0.9, cy + h * 0.46], [cx + w * 0.52, cy + h * 0.84], [cx, cy + h], [cx - w * 0.52, cy + h * 0.84], [cx - w * 0.9, cy + h * 0.46], [cx - w, cy - h * 0.05], [cx - w * 0.78, cy - h * 0.7]]);
  }
  function face(cx, cy, w, h, m, ears) {
    m = m || SKIN;
    if (ears !== false) {
      for (const s of [-1, 1]) {
        body(ell(cx + s * (w + 0.5), cy + 3, 4.5, 6), m);
        curve([[cx + s * (w + 0.5), cy], [cx + s * (w + 2), cy + 3], [cx + s * w, cy + 6]], m.c[2], 1);
      }
    }
    body(faceShape(cx, cy, w, h), m, { form: ell(cx - 2, cy - 4, w * 1.3, h * 1.3), bevel: 3, lift: 0.14 });
  }
  function eye(x, y, iris, shut) {
    const lash = "#3a1626";
    if (shut === 2) { curve([[x - 4, y + 2], [x, y - 2], [x + 4, y + 2]], lash, 2); return; }
    if (shut) { curve([[x - 4, y], [x, y + 3], [x + 4, y]], lash, 2); dot(x - 5, y - 1, lash); dot(x + 5, y - 1, lash); return; }
    disc(x, y + 0.5, 4, 4.5, "#fffaf4");
    disc(x, y + 1, 3, 4, iris[0]);
    disc(x, y + 2.5, 2.4, 2.4, iris[1]);
    disc(x, y + 4, 1.4, 0.8, iris[2]);
    disc(x, y + 0.5, 1.2, 2, "#1c0a1a");
    rect(x - 2, y - 2, 2, 3, "#ffffff"); dot(x + 2, y + 3, "#ffffff");
    curve([[x - 5, y - 2], [x - 2, y - 4.5], [x + 2, y - 4.5], [x + 5, y - 2]], lash, 2);
  }
  function brow(x, y, s, c) { curve([[x - 4 * s, y + 0.6], [x, y - 1.2], [x + 4 * s, y]], c, 2); }
  function blush(x, y) {
    for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) {
      if (i * i / 30 + j * j / 7 <= 1 && ((i + j * 2) % 3 === 0 || (Math.abs(i) < 3 && !(j & 1)))) dot(x + i, y + j, "#ff8a86");
    }
  }
  function smile(x, y, w) {
    curve([[x - w, y - 1.5], [x - w * 0.5, y + 1], [x, y + 1.7], [x + w * 0.5, y + 1], [x + w, y - 1.5]], "#8a2c3c", 2);
    seg(x - 2, y + 4, x + 2, y + 4, "#f09a80", 1);
  }
  function grin(x, y, w, h) {
    const p = spline([[x - w, y], [x - w * 0.3, y - 0.6], [x + w * 0.3, y - 0.6], [x + w, y], [x + w * 0.62, y + h * 0.72], [x, y + h], [x - w * 0.62, y + h * 0.72]], true, 5);
    for (let i = 0; i < p.length; i++) seg(p[i][0], p[i][1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], "#5a1428", 3);
    fill(p, "#8c2444");
    disc(x, y + h - 2, w * 0.5, Math.max(1, h * 0.22), "#ff7088");
    if (h > 4) rect(x - w * 0.66, y, Math.round(w * 1.32) + 1, 2, "#fffaf4");
  }
  function hand(x, y, s, m) {
    m = m || SKIN;
    body(ell(x, y, 6, 6.5), m, { lift: 0.04 });
    body(cap(x + s * 3, y - 3, x + s * 6.5, y + 1.5, 2.4, 2), m);
    seg(x - 2, y + 2, x - 2, y + 5, m.c[2], 1); seg(x + 1, y + 2, x + 1, y + 6, m.c[2], 1);
  }

  // ---- 効果と仕上げ ----
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const p = [];
    for (let k = -r; k <= r; k++) { p.push([x + k, y]); if (k) p.push([x, y + k]); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push([x + a, y + b]);
    for (const q of p) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + a, q[1] + b, mix(rgb(c), INK, 0.55));
    for (const q of p) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) <= r * 0.45 ? "#ffffff" : c);
  }
  function twinkle(t, start, x, y, r, c) {
    const a = (t - start + 48) % 48;
    if (a < 12) spark(x, y, r * Math.sin(Math.PI * (a + 0.7) / 12.4), c);
  }
  function render(t) {
    fb.fill(0); tg = fb;
    const fx = scene(t);
    for (let i = S + 1; i < N - S - 1; i++) {
      out[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S] ? INK : 0);
    }
    if (fx) { tg = out; fx(); tg = fb; }
    ctx.putImageData(img, 0, 0);
  }

  const JELLY = mat("8a3a08 b4620a d88e0c f4b814 ffda2a ffee60 fffab4", (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.1, 0.35);
  const CORE = mat("d88e0c f4b814 ffda2a ffee60 fffab4 ffffe4", null, 0.6);
  const VOLT = mat("6a2004 9c3a04 cc5e06 f4880c ffb020 ffd860", null, 0.2);
  const SPARK = mat("0c3c8c 1668c8 229cea 4cd0ff a8f0ff ffffff", null, 0.2);

  // 体は一度だけ描き、毎コマは伸び縮みさせて写し取る
  let jelly = null;
  function build() {
    lay.fill(0); tg = lay;
    body(poly(spline([[82, 58], [105, 63], [123, 79], [134, 103], [141, 129], [133, 143], [112, 148], [82, 149], [52, 148], [31, 143], [23, 129], [30, 103], [41, 79], [59, 63]], true, 6)), JELLY, { form: ell(82, 116, 66, 66), bevel: 7, lift: 0.07 });
    tint(ell(86, 122, 36, 22), CORE);
    tone(ell(86, 124, 38, 24), 1);
    tone(poly(spline([[30, 134], [52, 143], [82, 145], [112, 143], [134, 134], [128, 144], [82, 149], [36, 144]], true, 5)), 1);
    for (const [p, s] of [[[[47, 84], [36, 104], [44, 104], [34, 128], [54, 100], [45, 100], [55, 85]], 1], [[[121, 92], [112, 108], [118, 108], [113, 125], [130, 103], [122, 103], [129, 92]], 1]]) {
      body(poly(p, 0.6), VOLT, { bevel: 2.5, lift: 0.06, ink: "#8a3a08" });
    }
    disc(58, 75, 10, 6, "#fffbd0"); disc(56, 74, 6, 3.6, "#ffffff");
    disc(44, 90, 2.6, 3.4, "#ffffff"); disc(108, 72, 3, 2, "#fffbd0");
    curve([[106, 70], [120, 82], [128, 98]], "#ffee60", 2);
    for (const [x, y, r] of [[70, 134, 2.4], [104, 130, 1.8], [96, 72, 1.4], [62, 126, 1.2], [118, 134, 1.4]]) {
      disc(x, y, r, r, "#ffee60"); dot(x - 1, y - 1, "#ffffff"); dot(x + 1, y + r, "#d88e0c");
    }
    tg = fb;
    jelly = lay.slice();
  }
  function stretch(sx, sy, hop) {
    const top = Math.max(2, Math.floor(149 + (56 - 149) * sy) - hop), end = 149 - hop;
    for (let y = top; y <= end + 1; y++) {
      const v = Math.round(149 + (y + hop - 149) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 4; x < S - 4; x++) {
        const u = Math.round(82 + (x - 82) / sx);
        if (u < 0 || u >= S) continue;
        const c = jelly[v * S + u];
        if (c) tg[y * S + x] = c;
      }
    }
  }
  function antenna(k) {
    return layer("an" + k, () => {
      const s = (k - 3) * 1.6;
      body(poly([[76, 68], [86 + s * 0.6, 44], [83 + s * 0.6, 51], [97 + s, 40], [89 + s * 0.4, 58], [93 + s * 0.3, 57], [87, 69]], 1), JELLY, { bevel: 4, lift: 0.08 });
      seg(82, 62, 87 + s * 0.6, 50, "#fffab4", 2);
    });
  }
  function bolt(x, y, d, k) {
    body(poly([[x, y], [x + 7 * d, y + 3], [x + 4 * d, y + 5], [x + 11 * d, y + 12 + k], [x, y + 7], [x + 3 * d, y + 6], [x - 3 * d, y + 3]], 0.5), SPARK, { bevel: 2, lift: 0.25, ink: "#0c3c8c" });
    seg(x + d, y + 2, x + 7 * d, y + 9, "#ffffff", 1);
  }
  function scene(t) {
    if (!jelly) build();
    const s = wave(t, 24), hop = Math.round(Math.max(0, s) * 9);
    const sx = 1 - 0.085 * s, sy = 1 + 0.11 * s;
    const fy = v => Math.round(149 - (149 - v) * sy - hop);
    const fx = v => Math.round(82 + (v - 82) * sx);
    put(antenna(Math.round(3 + 3 * wave(t, 12))), 0, fy(62) - 62);
    stretch(sx, sy, hop);
    const blink = t === 33 || t === 34;
    for (const d of [-1, 1]) {
      const x = fx(82 + d * 19), y = fy(104);
      if (blink) { curve([[x - 7, y + 1], [x, y + 4], [x + 7, y + 1]], "#2a1008", 3); continue; }
      disc(x, y, 7, 9.6, "#2a1008");
      disc(x, y + 3, 5, 5.6, "#6a3408");
      disc(x, y + 6, 3.4, 2, "#e89018");
      disc(x, y, 3.2, 4.6, "#160804");
      disc(x - 2.6, y - 4, 2.6, 3, "#ffffff");
      disc(x + 3, y + 4.6, 1.2, 1.2, "#ffffff");
      curve([[x - 7, y - 13], [x, y - 14.5 - (s > 0.6 ? 1 : 0)], [x + 6, y - 13]], "#b4620a", 2);
    }
    blush(fx(49), fy(117)); blush(fx(115), fy(117));
    rect(fx(46), fy(117) - 1, 7, 2, "#ff8a5c"); rect(fx(112), fy(117) - 1, 7, 2, "#ff8a5c");
    grin(82, fy(116), 9, 8 + Math.round(2 * Math.max(0, s)));
    return () => {
      const u = t % 24;
      tg = out;
      if (u >= 3 && u < 10) { const k = u & 1; bolt(22 + k, 62, -1, k); bolt(141 - k, 74, 1, k); }
      if (u >= 14 && u < 21) { const k = u & 1; bolt(39, 39 + k, -1, k); bolt(124, 42 - k, 1, k); }
      tg = out;
      twinkle(t, 10, 135, 56, 5, "#4cd0ff");
      twinkle(t, 34, 27, 86, 5, "#4cd0ff");
      if (hop > 2) { seg(40, 151, 56, 151, "#8c9ac8", 2); seg(108, 151, 124, 151, "#8c9ac8", 2); }
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mon_yellow_slime_hi;
},
function(){
const mon_goblin_warrior_hi = (() => {
  // ゴブリン剣士　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N);
  const DF = new Float32Array(N), MK = new Uint8Array(N), LV = new Uint8Array(N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const layers = new Map(), hexes = {}, nv = [0, 0, 1];
  let tg = fb, lastM = null;

  function rgb(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    let v = 0xff000000;
    for (let s = 0; s < 24; s += 8) v |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
    return v >>> 0;
  }
  const INK = rgb("#22112a");
  // 材質：暗い順の色帯・質感・網掛けの強さ
  function mat(list, tex, dith) {
    const c = list.split(" ").map(s => rgb("#" + s));
    return { c, tex: tex || null, ink: mix(c[0], rgb("#160a20"), 0.45), dith: dith === undefined ? 0.3 : dith };
  }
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
  const TX = {
    cloth: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08 + (((x + y) & 3) === 0 ? -0.04 : 0),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.025 : -0.035) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.07,
    hair: (x, y) => (noise(x * 0.8 + y * 0.16, y * 0.08) - 0.5) * 0.36,
    metal: (x, y) => { const k = Math.sin((x * 0.8 + y * 0.55) * 0.36); return k > 0.84 ? 0.2 : k < -0.72 ? -0.13 : 0; },
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.08 : 0),
    wood: (x, y) => { const w = x * 0.9 + noise(x * 0.1, y * 0.06) * 9; return ((w % 4) + 4) % 4 < 1 ? -0.14 : (noise(x * 0.6, y * 0.1) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.28 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.05 ? -0.17 : 0),
    fur: (x, y) => (noise(x * 0.7, y * 0.32) - 0.5) * 0.26 + (hash(x, y >> 1) > 0.9 ? 0.09 : 0),
    skin: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.035,
    bone: (x, y) => (noise(x * 0.22, y * 0.3) - 0.5) * 0.14 + (hash(x, y) < 0.035 ? -0.16 : 0)
  };

  // ---- 図形（距離と面の向き） ----
  function ell(cx, cy, rx, ry, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    return {
      box: [cx - R, cy - R, cx + R, cy + R],
      d(x, y) {
        const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
        const k0 = Math.sqrt((u / rx) * (u / rx) + (v / ry) * (v / ry));
        if (k0 < 0.02) return -Math.min(rx, ry);
        const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
        return k0 * (k0 - 1) / k1;
      },
      n(x, y, o) {
        const dx = x - cx, dy = y - cy;
        let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u * ca - v * sa; o[1] = u * sa + v * ca; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function tube(pts, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const n = pts.length - 1, R = Math.max(r0, r1);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let bd = 0, bx = 0, by = 0, br = 1;
    function near(x, y) {
      bd = 1e9;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cx = a[0] + dx * t, cy = a[1] + dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r;
        if (d < bd) { bd = d; bx = cx; by = cy; br = r; }
      }
    }
    return {
      box: [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R],
      d(x, y) { near(x, y); return bd; },
      n(x, y, o) {
        near(x, y);
        let u = (x - bx) / br, v = (y - by) / br;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u; o[1] = v; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function cap(x0, y0, x1, y1, r0, r1) { return tube([[x0, y0], [x1, y1]], r0, r1); }
  function poly(p, round) {
    const r = round || 0, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return {
      box: [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r],
      // 行ごとに交点を求めてまとめて塗る
      raster() {
        const top = Math.max(1, Math.ceil(Math.min(...ys))), end = Math.min(S - 2, Math.floor(Math.max(...ys)));
        for (let y = top; y <= end; y++) {
          const hit = [], sy = y + 0.01;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            if ((p[i][1] <= sy) !== (p[j][1] <= sy)) hit.push(p[i][0] + (sy - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
          }
          hit.sort((a, b) => a - b);
          for (let k = 0; k + 1 < hit.length; k += 2) {
            const a = Math.max(1, Math.ceil(hit[k] - r - 0.2)), b = Math.min(S - 2, Math.floor(hit[k + 1] + r + 0.2));
            if (b >= a) MK.fill(1, y * S + a, y * S + b + 1);
          }
        }
      },
      d(x, y) {
        let d = 1e9, s = 1;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
          let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = wx - ex * t, qy = wy - ey * t, q = qx * qx + qy * qy;
          if (q < d) d = q;
          const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return s * Math.sqrt(d) - r;
      }
    };
  }
  function spline(p, closed, steps) {
    const q = [], n = p.length, k = steps || 5;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function blob(p) { return poly(spline(p, true, 4)); }
  function uni(...list) {
    const best = (x, y) => { let s = list[0], m = 1e9; for (const h of list) { const d = h.d(x, y); if (d < m) { m = d; s = h; } } return [m, s]; };
    return {
      box: [Math.min(...list.map(h => h.box[0])), Math.min(...list.map(h => h.box[1])), Math.max(...list.map(h => h.box[2])), Math.max(...list.map(h => h.box[3]))],
      d: (x, y) => best(x, y)[0],
      n: list.every(h => h.n) ? (x, y, o) => best(x, y)[1].n(x, y, o) : null
    };
  }

  // ---- 立体の塗り ----
  function scan(sh, pad, fn) {
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - pad), y0 = Math.max(1, Math.floor(b[1]) - pad);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + pad), y1 = Math.min(S - 2, Math.ceil(b[3]) + pad);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * S + x0; x <= x1; x++, i++) fn(i, x, y);
  }
  // 塗った範囲の縁からの深さ（2回なぞる近似）
  function depth(sh) {
    scan(sh, 2, i => { DF[i] = MK[i] ? 99 : 0; });
    scan(sh, 2, i => { if (MK[i]) DF[i] = Math.min(DF[i], DF[i - 1] + 1, DF[i - S] + 1, DF[i - S - 1] + 1.41, DF[i - S + 1] + 1.41); });
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - 2), y0 = Math.max(1, Math.floor(b[1]) - 2);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + 2), y1 = Math.min(S - 2, Math.ceil(b[3]) + 2);
    for (let y = y1; y >= y0; y--) {
      for (let x = x1, i = y * S + x1; x >= x0; x--, i--) {
        if (MK[i]) DF[i] = Math.min(DF[i], DF[i + 1] + 1, DF[i + S] + 1, DF[i + S + 1] + 1.41, DF[i + S - 1] + 1.41);
      }
    }
    scan(sh, 2, i => { DF[i] = 0.5 - DF[i]; });
  }
  function body(sh, m, o) {
    o = o || {};
    lastM = m;
    MK.fill(0);
    if (sh.raster) {
      sh.raster();
      depth(sh);
    } else scan(sh, 2, (i, x, y) => { const d = sh.d(x, y); DF[i] = d; if (d <= 0.2) MK[i] = 1; });
    const form = o.form || (sh.n ? sh : null);
    const bevel = o.bevel !== undefined ? o.bevel : form ? 0 : 5;
    const lift = o.lift || 0, n = m.c.length;
    scan(sh, 0, (i, x, y) => {
      if (!MK[i]) return;
      if (form) form.n(x, y, nv); else { nv[0] = 0; nv[1] = 0; nv[2] = 1; }
      let nx = nv[0], ny = nv[1], nz = nv[2];
      if (bevel && -DF[i] < bevel) {
        const t = Math.min(1, 1 + DF[i] / bevel), gx = DF[i + 1] - DF[i - 1], gy = DF[i + S] - DF[i - S], g = Math.sqrt(gx * gx + gy * gy) || 1;
        nx += gx / g * t * 0.95; ny += gy / g * t * 0.95; nz *= 1 - t * 0.4;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= len; ny /= len; nz /= len;
      }
      let v = 0.11 + 0.75 * Math.max(0, -0.46 * nx - 0.62 * ny + 0.64 * nz) + lift;
      if (nx * 0.66 + ny * 0.75 > 0.7) v += 0.17;
      if (m.tex) v += m.tex(x, y);
      let k = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.dith);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      LV[i] = k; tg[i] = m.c[k];
    });
    if (o.line !== 0) {
      const ink = o.ink ? rgb(o.ink) : m.ink;
      scan(sh, 1, i => { if (!MK[i] && (MK[i - 1] || MK[i + 1] || MK[i - S] || MK[i + S])) tg[i] = ink; });
    }
  }
  // 直前に塗った面の上だけに陰影や模様を足す
  function tone(sh, dl) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      const k = Math.max(0, Math.min(lastM.c.length - 1, LV[i] + dl));
      LV[i] = k; tg[i] = lastM.c[k];
    });
  }
  function tint(sh, m) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      tg[i] = m.c[Math.round(LV[i] * (m.c.length - 1) / (lastM.c.length - 1))];
    });
  }
  function fold(p, w, dl) { tone(tube(spline(p, false, 3), w, w * 0.35), dl); }

  // ---- 部品の保存と重ね合わせ ----
  function layer(key, fn) {
    let L = layers.get(key);
    if (L) return L;
    lay.fill(0);
    const prev = tg;
    tg = lay; fn(); tg = prev;
    const p = [], c = [], s = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        if (lay[i]) { p.push(i); c.push(lay[i]); } else if (y > 3 && x > 3 && lay[i - 3 * S - 1]) s.push(i);
      }
    }
    L = { p: Int32Array.from(p), c: Uint32Array.from(c), s: Int32Array.from(s) };
    layers.set(key, L);
    return L;
  }
  function put(L, dx, dy, wx, wy, cast) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    function at(i) {
      const x = i % S, y = (i - x) / S;
      const X = x + dx + (wx ? Math.round(wx(y)) : 0), Y = y + dy + (wy ? Math.round(wy(x)) : 0);
      return X > 1 && Y > 1 && X < S - 2 && Y < S - 2 ? Y * S + X : -1;
    }
    if (cast !== false) {
      for (let k = 0; k < L.s.length; k++) {
        const j = at(L.s[k]);
        if (j >= 0 && tg[j]) { const c = tg[j]; tg[j] = (c - ((c >>> 2) & 0x00003f3f) - ((c >>> 3) & 0x001f0000)) >>> 0; }
      }
    }
    if (wx || wy) {
      for (let k = 0; k < L.p.length; k++) { const j = at(L.p[k]); if (j >= 0) tg[j] = L.c[k]; }
    } else {
      const d = dy * S + dx;
      for (let k = 0; k < L.p.length; k++) tg[L.p[k] + d] = L.c[k];
    }
  }

  // ---- 細部の直接描画 ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tg[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (k <= 2) rect(Math.round(x - (k - 1) / 2), Math.round(y - (k - 1) / 2), k, k, c);
      else disc(x, y, (k - 1) / 2, (k - 1) / 2, c);
    }
  }
  function curve(p, c, w) {
    const q = spline(p, false, 8);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fill(p, c) {
    const sh = poly(p);
    scan(sh, 0, (i, x, y) => { if (sh.d(x, y) <= 0.2) tg[i] = rgb(c); });
  }

  // ---- 顔と手 ----
  const SKIN = mat("7e3446 b05a58 d98068 efa582 ffc59e ffdcbc ffeed8", TX.skin, 0.22);
  function faceShape(cx, cy, w, h) {
    return blob([[cx, cy - h], [cx + w * 0.78, cy - h * 0.7], [cx + w, cy - h * 0.05], [cx + w * 0.9, cy + h * 0.46], [cx + w * 0.52, cy + h * 0.84], [cx, cy + h], [cx - w * 0.52, cy + h * 0.84], [cx - w * 0.9, cy + h * 0.46], [cx - w, cy - h * 0.05], [cx - w * 0.78, cy - h * 0.7]]);
  }
  function face(cx, cy, w, h, m, ears) {
    m = m || SKIN;
    if (ears !== false) {
      for (const s of [-1, 1]) {
        body(ell(cx + s * (w + 0.5), cy + 3, 4.5, 6), m);
        curve([[cx + s * (w + 0.5), cy], [cx + s * (w + 2), cy + 3], [cx + s * w, cy + 6]], m.c[2], 1);
      }
    }
    body(faceShape(cx, cy, w, h), m, { form: ell(cx - 2, cy - 4, w * 1.3, h * 1.3), bevel: 3, lift: 0.14 });
  }
  function eye(x, y, iris, shut) {
    const lash = "#3a1626";
    if (shut === 2) { curve([[x - 4, y + 2], [x, y - 2], [x + 4, y + 2]], lash, 2); return; }
    if (shut) { curve([[x - 4, y], [x, y + 3], [x + 4, y]], lash, 2); dot(x - 5, y - 1, lash); dot(x + 5, y - 1, lash); return; }
    disc(x, y + 0.5, 4, 4.5, "#fffaf4");
    disc(x, y + 1, 3, 4, iris[0]);
    disc(x, y + 2.5, 2.4, 2.4, iris[1]);
    disc(x, y + 4, 1.4, 0.8, iris[2]);
    disc(x, y + 0.5, 1.2, 2, "#1c0a1a");
    rect(x - 2, y - 2, 2, 3, "#ffffff"); dot(x + 2, y + 3, "#ffffff");
    curve([[x - 5, y - 2], [x - 2, y - 4.5], [x + 2, y - 4.5], [x + 5, y - 2]], lash, 2);
  }
  function brow(x, y, s, c) { curve([[x - 4 * s, y + 0.6], [x, y - 1.2], [x + 4 * s, y]], c, 2); }
  function blush(x, y) {
    for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) {
      if (i * i / 30 + j * j / 7 <= 1 && ((i + j * 2) % 3 === 0 || (Math.abs(i) < 3 && !(j & 1)))) dot(x + i, y + j, "#ff8a86");
    }
  }
  function smile(x, y, w) {
    curve([[x - w, y - 1.5], [x - w * 0.5, y + 1], [x, y + 1.7], [x + w * 0.5, y + 1], [x + w, y - 1.5]], "#8a2c3c", 2);
    seg(x - 2, y + 4, x + 2, y + 4, "#f09a80", 1);
  }
  function grin(x, y, w, h) {
    const p = spline([[x - w, y], [x - w * 0.3, y - 0.6], [x + w * 0.3, y - 0.6], [x + w, y], [x + w * 0.62, y + h * 0.72], [x, y + h], [x - w * 0.62, y + h * 0.72]], true, 5);
    for (let i = 0; i < p.length; i++) seg(p[i][0], p[i][1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], "#5a1428", 3);
    fill(p, "#8c2444");
    disc(x, y + h - 2, w * 0.5, Math.max(1, h * 0.22), "#ff7088");
    if (h > 4) rect(x - w * 0.66, y, Math.round(w * 1.32) + 1, 2, "#fffaf4");
  }
  function hand(x, y, s, m) {
    m = m || SKIN;
    body(ell(x, y, 6, 6.5), m, { lift: 0.04 });
    body(cap(x + s * 3, y - 3, x + s * 6.5, y + 1.5, 2.4, 2), m);
    seg(x - 2, y + 2, x - 2, y + 5, m.c[2], 1); seg(x + 1, y + 2, x + 1, y + 6, m.c[2], 1);
  }

  // ---- 効果と仕上げ ----
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const p = [];
    for (let k = -r; k <= r; k++) { p.push([x + k, y]); if (k) p.push([x, y + k]); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push([x + a, y + b]);
    for (const q of p) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + a, q[1] + b, mix(rgb(c), INK, 0.55));
    for (const q of p) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) <= r * 0.45 ? "#ffffff" : c);
  }
  function twinkle(t, start, x, y, r, c) {
    const a = (t - start + 48) % 48;
    if (a < 12) spark(x, y, r * Math.sin(Math.PI * (a + 0.7) / 12.4), c);
  }
  function render(t) {
    fb.fill(0); tg = fb;
    const fx = scene(t);
    for (let i = S + 1; i < N - S - 1; i++) {
      out[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S] ? INK : 0);
    }
    if (fx) { tg = out; fx(); tg = fb; }
    ctx.putImageData(img, 0, 0);
  }

  const HIDE = mat("0e2a1c 184424 26602a 3c8030 5ca438 86c84a bce876", (x, y) => (noise(x * 0.24, y * 0.24) - 0.5) * 0.1 + (hash(x, y) < 0.025 ? -0.14 : 0));
  const EARIN = mat("3c1a2a 622c36 8e4846 b4685a d48e72 eeb494", TX.skin);
  const VEST = mat("240e10 421c14 66301a 8a4622 b0622e d28844", TX.leather);
  const CLOTH = mat("340812 58101a 821a22 ac2a2a d2463a f07254", (x, y) => (noise(x * 0.5, y * 0.14) - 0.5) * 0.18);
  const WOOD = mat("2e140c 522410 7a3c18 a45a22 cc7c30 eca44c", TX.wood);
  const IRON = mat("232240 3a3c62 586088 808ab0 acb8d8 e0e8fa", TX.stone);
  const RUST = mat("3a1810 642a14 944a20 8a7468 b0a49c dcd4cc ffffff", (x, y) => (noise(x * 0.3, y * 0.3) - 0.62) * 0.7);
  const BONE = mat("6e5f6e a89a92 ddd2bc f6eeda fffdf2", TX.bone);
  const HAIR = mat("0a0810 15101c 231a2c 352840 4c3a58", TX.hair);

  function legs(s) {
    return layer("lg" + s, () => {
      body(tube([[82 + s * 10, 110], [82 + s * 21, 126], [82 + s * 17, 141]], 8, 6), HIDE);
      body(cap(82 + s * 19, 132, 82 + s * 18, 138, 7.4, 7.4), VEST, { bevel: 2 });
      seg(82 + s * 12, 134, 82 + s * 25, 136, "#d28844", 1); seg(82 + s * 12, 138, 82 + s * 25, 140, "#240e10", 1);
      body(poly(spline([[82 + s * 11, 139], [82 + s * 23, 138], [82 + s * 33, 144], [82 + s * 35, 150], [82 + s * 11, 150]], true, 4)), HIDE, { form: ell(82 + s * 21, 144, 15, 9), bevel: 3 });
      for (let i = 0; i < 3; i++) { const x = 82 + s * (19 + i * 6); fill([[x - 2, 147], [x + 2, 147], [x + s * 1.5, 151]], "#f6eeda"); }
      seg(82 + s * 22, 143, 82 + s * 25, 148, "#184424", 1); seg(82 + s * 28, 144, 82 + s * 31, 148, "#184424", 1);
    });
  }
  function torso() {
    return layer("torso", () => {
      body(poly(spline([[68, 78], [96, 78], [106, 90], [101, 106], [99, 116], [82, 118], [65, 116], [63, 106], [58, 90]], true, 4)), HIDE, { form: ell(80, 96, 26, 30), bevel: 4 });
      curve([[82, 90], [82, 108]], "#26602a", 1); curve([[73, 94], [78, 97], [82, 96], [86, 97], [91, 94]], "#26602a", 1);
      for (const s of [-1, 1]) {
        body(poly(spline([[82 + s * 8, 80], [82 + s * 18, 82], [82 + s * 23, 94], [82 + s * 19, 112], [82 + s * 9, 114], [82 + s * 12, 96]], true, 4)), VEST, { form: ell(82 + s * 12, 94, 16, 24), bevel: 3 });
        for (let y = 88; y < 112; y += 6) dot(82 + s * 18, y, "#d28844");
        curve([[82 + s * 11, 84], [82 + s * 14, 96], [82 + s * 12, 111]], "#421c14", 1);
      }
      body(poly([[66, 114], [98, 114], [102, 132], [95, 128], [90, 137], [83, 127], [76, 136], [71, 128], [62, 132]], 0.8), CLOTH, { bevel: 3 });
      fold([[74, 118], [72, 128]], 1.4, -2); fold([[90, 118], [91, 130]], 1.4, -2);
      body(poly([[64, 110], [100, 110], [101, 117], [63, 117]], 0.6), VEST, { form: ell(80, 112, 26, 9), bevel: 2, lift: 0.04 });
      body(ell(82, 114, 6.4, 6), BONE);
      disc(79.5, 113, 1.8, 1.8, "#240e10"); disc(84.5, 113, 1.8, 1.8, "#240e10"); seg(80, 118, 84, 118, "#6e5f6e", 1);
    });
  }
  function ears(k) {
    return layer("ear" + k, () => {
      const f = (k - 1) * 2.4;
      for (const s of [-1, 1]) {
        const x = v => 82 + s * v;
        body(poly(spline([[x(18), 44], [x(36), 38 + f], [x(58), 27 + f * 1.5], [x(50), 44 + f], [x(52), 47 + f], [x(40), 56 + f * 0.5], [x(18), 66]], true, 4)), HIDE, { bevel: 5, lift: 0.02 });
        body(poly(spline([[x(22), 49], [x(36), 44 + f], [x(49), 35 + f * 1.3], [x(42), 48 + f * 0.6], [x(32), 54], [x(22), 59]], true, 4)), EARIN, { bevel: 3, line: 0 });
        curve([[x(25), 55], [x(34), 49 + f * 0.6], [x(45), 39 + f * 1.2]], "#622c36", 1);
      }
      disc(82 - 40, 57 + f * 0.5, 3, 3.6, "#ffd83a"); disc(82 - 40, 57 + f * 0.5, 1.4, 2, "#421c14"); dot(82 - 42, 55 + f * 0.5, "#fff9cc");
    });
  }
  function head() {
    return layer("hd", () => {
      body(poly(spline([[82, 29], [99, 33], [108, 46], [108, 62], [100, 76], [82, 85], [64, 76], [56, 62], [56, 46], [65, 33]], true, 5)), HIDE, { form: ell(80, 52, 34, 36), bevel: 4, lift: 0.02 });
      body(poly([[72, 34], [72, 17], [79, 25], [84, 11], [88, 24], [97, 16], [93, 34], [82, 31]], 0.6), HAIR, { bevel: 2.5, lift: 0.05 });
      seg(76, 25, 78, 31, "#4c3a58", 1); seg(84, 18, 84, 29, "#4c3a58", 1);
      tone(ell(70, 52, 11, 6), -1); tone(ell(94, 52, 11, 6), -1);
      for (const s of [-1, 1]) body(tube(spline([[82 + s * 23, 40], [82 + s * 13, 43], [82 + s * 4, 49]], false, 5), 3.4, 2), HIDE, { lift: 0.08 });
      body(poly(spline([[82, 50], [86, 60], [91, 65], [86, 69], [82, 67], [78, 69], [73, 65], [78, 60]], true, 5)), HIDE, { form: ell(81, 61, 11, 12), bevel: 2, lift: 0.08 });
      dot(79, 66, "#0e2a1c"); dot(85, 66, "#0e2a1c"); dot(81, 57, "#bce876"); dot(81, 58, "#bce876");
      dot(96, 66, "#184424"); dot(98, 63, "#184424"); dot(66, 68, "#bce876");
      body(poly(spline([[62, 69], [72, 71], [82, 72], [92, 71], [102, 69], [96, 78], [88, 81], [76, 81], [68, 78]], true, 5)), EARIN, { bevel: 0, lift: -0.4, ink: "#0e2a1c" });
      disc(82, 79, 7, 2.6, "#d8607a"); seg(82, 78, 82, 80, "#a8344c", 1);
      for (const [x, h] of [[68, 5], [96, 5]]) { fill([[x - 3, 79], [x + 3, 79], [x, 79 - h * 1.8]], "#f6eeda"); seg(x, 72, x, 77, "#fffdf2", 1); }
      for (const x of [75, 82, 89]) fill([[x - 2.5, 72], [x + 2.5, 72], [x, 75.6]], "#ddd2bc");
    });
  }
  function shield() {
    return layer("sh", () => {
      body(tube([[64, 86], [50, 100]], 7, 5.6), HIDE);
      body(ell(43, 103, 25, 25), IRON);
      body(ell(43, 103, 19.5, 19.5), WOOD, { form: ell(40, 100, 30, 30), bevel: 3 });
      for (const x of [33, 43, 53]) { const h = Math.sqrt(19 * 19 - (x - 43) * (x - 43)); seg(x, 103 - h, x, 103 + h, "#2e140c", 1); seg(x + 1, 103 - h + 1, x + 1, 103 + h - 1, "#eca44c", 1); }
      body(ell(43, 103, 7.6, 7.6), IRON);
      disc(41, 101, 2, 2, "#e0e8fa");
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.4, x = 43 + Math.cos(a) * 22.4, y = 103 + Math.sin(a) * 22.4; disc(x, y, 1.6, 1.6, "#e0e8fa"); dot(x + 1, y + 1, "#232240"); }
      curve([[34, 90], [38, 96], [36, 99]], "#2e140c", 1); seg(52, 112, 57, 118, "#2e140c", 1);
    });
  }
  // k：短剣の振り角 0〜5
  function dagger(k) {
    return layer("dg" + k, () => {
      const sw = k / 5, ang = -0.1 + 0.9 * sw;
      const hx = 122 - 3 * sw, hy = 100 - 9 * sw, dx = Math.sin(ang), dy = -Math.cos(ang);
      const q = (l, w) => [hx + dx * l - dy * w, hy + dy * l + dx * w];
      body(tube([[99, 86], [113, 101], [hx, hy]], 7, 5.6), HIDE);
      body(poly([q(9, -5), q(9, 5), q(18, 4), q(22, 6.5), q(30, 5.4), q(43, 0), q(32, -6), q(22, -4.4)], 0.5), RUST, { bevel: 4, lift: 0.05 });
      seg(q(11, 0)[0], q(11, 0)[1], q(34, 0)[0], q(34, 0)[1], "#944a20", 1);
      seg(q(12, -2)[0], q(12, -2)[1], q(38, -1)[0], q(38, -1)[1], "#dcd4cc", 1);
      for (const [l, w] of [[17, 2], [27, -2], [31, 2]]) disc(q(l, w)[0], q(l, w)[1], 1.6, 1.4, "#944a20");
      body(tube([q(-9, 0), q(7, 0)], 2.8), VEST);
      for (const l of [-6, -2]) seg(q(l, -2)[0], q(l, -2)[1], q(l + 2, 2)[0], q(l + 2, 2)[1], "#d28844", 1);
      body(tube([q(8, -9), q(7, 0), q(8, 9)], 2.6), VEST, { lift: 0.08 });
      body(ell(q(-11, 0)[0], q(-11, 0)[1], 3.2, 3.2), BONE);
      body(ell(hx, hy, 7.4, 7), HIDE);
      for (let i = -1; i <= 1; i++) seg(q(i * 3, -4)[0], q(i * 3, -4)[1], q(i * 3, 3)[0], q(i * 3, 3)[1], "#184424", 1);
    });
  }
  function scene(t) {
    const s = wave(t, 12), L = Math.max(0, Math.round(5 * s)), R = Math.max(0, Math.round(-5 * s));
    const b = Math.abs(s) > 0.7 ? 1 : 0;
    const swing = pulse(t % 24, 4, 11, 13, 18);
    put(legs(-1), 0, -L); put(legs(1), 0, -R);
    put(torso(), 0, b);
    put(ears(Math.round(1 + wave(t, 24))), 0, b);
    put(head(), 0, b);
    const blink = t === 40 || t === 41;
    for (const d of [-1, 1]) {
      const x = 82 + d * 12, y = 51 + b;
      if (blink) { seg(x - 7, y + 1, x + 7, y + 1 - d, "#0e2a1c", 2); continue; }
      disc(x, y + 1, 7.6, 5.6, "#3a2408");
      disc(x, y + 1, 6.4, 4.6, "#ffc820");
      disc(x, y, 5, 3, "#ffe950");
      disc(x - d, y + 1, 1.6, 4.4, "#1c0a1a");
      rect(x - d - 3, y - 2, 2, 2, "#ffffff");
      seg(x - d * 8, y - 3, x + d * 7, y - 6, "#0e2a1c", 2);
    }
    put(shield(), 0, b - Math.round(s));
    put(dagger(Math.round(swing * 5)), 0, b);
    return () => {
      const u = t % 24;
      if (u >= 8 && u < 13) { curve([[136, 46], [147, 58], [149, 74]], "#acb8d8", 2); curve([[132, 40], [141, 45], [146, 52]], "#e0e8fa", 2); }
      if (L >= 4) { disc(42, 149, 3, 2, "#c8bcb0"); disc(36, 151, 1.6, 1.2, "#c8bcb0"); }
      if (R >= 4) { disc(122, 149, 3, 2, "#c8bcb0"); disc(128, 151, 1.6, 1.2, "#c8bcb0"); }
      twinkle(t, 20, 28, 84, 4, "#ffe66a");
      twinkle(t, 2, 120, 64, 4, "#ffe66a");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mon_goblin_warrior_hi;
},
function(){
const mon_bat_purple_hi = (() => {
  // 紫コウモリ　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N);
  const DF = new Float32Array(N), MK = new Uint8Array(N), LV = new Uint8Array(N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const layers = new Map(), hexes = {}, nv = [0, 0, 1];
  let tg = fb, lastM = null;

  function rgb(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    let v = 0xff000000;
    for (let s = 0; s < 24; s += 8) v |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
    return v >>> 0;
  }
  const INK = rgb("#22112a");
  // 材質：暗い順の色帯・質感・網掛けの強さ
  function mat(list, tex, dith) {
    const c = list.split(" ").map(s => rgb("#" + s));
    return { c, tex: tex || null, ink: mix(c[0], rgb("#160a20"), 0.45), dith: dith === undefined ? 0.3 : dith };
  }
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
  const TX = {
    cloth: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08 + (((x + y) & 3) === 0 ? -0.04 : 0),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.025 : -0.035) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.07,
    hair: (x, y) => (noise(x * 0.8 + y * 0.16, y * 0.08) - 0.5) * 0.36,
    metal: (x, y) => { const k = Math.sin((x * 0.8 + y * 0.55) * 0.36); return k > 0.84 ? 0.2 : k < -0.72 ? -0.13 : 0; },
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.08 : 0),
    wood: (x, y) => { const w = x * 0.9 + noise(x * 0.1, y * 0.06) * 9; return ((w % 4) + 4) % 4 < 1 ? -0.14 : (noise(x * 0.6, y * 0.1) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.28 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.05 ? -0.17 : 0),
    fur: (x, y) => (noise(x * 0.7, y * 0.32) - 0.5) * 0.26 + (hash(x, y >> 1) > 0.9 ? 0.09 : 0),
    skin: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.035,
    bone: (x, y) => (noise(x * 0.22, y * 0.3) - 0.5) * 0.14 + (hash(x, y) < 0.035 ? -0.16 : 0)
  };

  // ---- 図形（距離と面の向き） ----
  function ell(cx, cy, rx, ry, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    return {
      box: [cx - R, cy - R, cx + R, cy + R],
      d(x, y) {
        const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
        const k0 = Math.sqrt((u / rx) * (u / rx) + (v / ry) * (v / ry));
        if (k0 < 0.02) return -Math.min(rx, ry);
        const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
        return k0 * (k0 - 1) / k1;
      },
      n(x, y, o) {
        const dx = x - cx, dy = y - cy;
        let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u * ca - v * sa; o[1] = u * sa + v * ca; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function tube(pts, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const n = pts.length - 1, R = Math.max(r0, r1);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let bd = 0, bx = 0, by = 0, br = 1;
    function near(x, y) {
      bd = 1e9;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cx = a[0] + dx * t, cy = a[1] + dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r;
        if (d < bd) { bd = d; bx = cx; by = cy; br = r; }
      }
    }
    return {
      box: [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R],
      d(x, y) { near(x, y); return bd; },
      n(x, y, o) {
        near(x, y);
        let u = (x - bx) / br, v = (y - by) / br;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u; o[1] = v; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function cap(x0, y0, x1, y1, r0, r1) { return tube([[x0, y0], [x1, y1]], r0, r1); }
  function poly(p, round) {
    const r = round || 0, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return {
      box: [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r],
      // 行ごとに交点を求めてまとめて塗る
      raster() {
        const top = Math.max(1, Math.ceil(Math.min(...ys))), end = Math.min(S - 2, Math.floor(Math.max(...ys)));
        for (let y = top; y <= end; y++) {
          const hit = [], sy = y + 0.01;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            if ((p[i][1] <= sy) !== (p[j][1] <= sy)) hit.push(p[i][0] + (sy - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
          }
          hit.sort((a, b) => a - b);
          for (let k = 0; k + 1 < hit.length; k += 2) {
            const a = Math.max(1, Math.ceil(hit[k] - r - 0.2)), b = Math.min(S - 2, Math.floor(hit[k + 1] + r + 0.2));
            if (b >= a) MK.fill(1, y * S + a, y * S + b + 1);
          }
        }
      },
      d(x, y) {
        let d = 1e9, s = 1;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
          let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = wx - ex * t, qy = wy - ey * t, q = qx * qx + qy * qy;
          if (q < d) d = q;
          const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return s * Math.sqrt(d) - r;
      }
    };
  }
  function spline(p, closed, steps) {
    const q = [], n = p.length, k = steps || 5;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function blob(p) { return poly(spline(p, true, 4)); }
  function uni(...list) {
    const best = (x, y) => { let s = list[0], m = 1e9; for (const h of list) { const d = h.d(x, y); if (d < m) { m = d; s = h; } } return [m, s]; };
    return {
      box: [Math.min(...list.map(h => h.box[0])), Math.min(...list.map(h => h.box[1])), Math.max(...list.map(h => h.box[2])), Math.max(...list.map(h => h.box[3]))],
      d: (x, y) => best(x, y)[0],
      n: list.every(h => h.n) ? (x, y, o) => best(x, y)[1].n(x, y, o) : null
    };
  }

  // ---- 立体の塗り ----
  function scan(sh, pad, fn) {
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - pad), y0 = Math.max(1, Math.floor(b[1]) - pad);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + pad), y1 = Math.min(S - 2, Math.ceil(b[3]) + pad);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * S + x0; x <= x1; x++, i++) fn(i, x, y);
  }
  // 塗った範囲の縁からの深さ（2回なぞる近似）
  function depth(sh) {
    scan(sh, 2, i => { DF[i] = MK[i] ? 99 : 0; });
    scan(sh, 2, i => { if (MK[i]) DF[i] = Math.min(DF[i], DF[i - 1] + 1, DF[i - S] + 1, DF[i - S - 1] + 1.41, DF[i - S + 1] + 1.41); });
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - 2), y0 = Math.max(1, Math.floor(b[1]) - 2);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + 2), y1 = Math.min(S - 2, Math.ceil(b[3]) + 2);
    for (let y = y1; y >= y0; y--) {
      for (let x = x1, i = y * S + x1; x >= x0; x--, i--) {
        if (MK[i]) DF[i] = Math.min(DF[i], DF[i + 1] + 1, DF[i + S] + 1, DF[i + S + 1] + 1.41, DF[i + S - 1] + 1.41);
      }
    }
    scan(sh, 2, i => { DF[i] = 0.5 - DF[i]; });
  }
  function body(sh, m, o) {
    o = o || {};
    lastM = m;
    MK.fill(0);
    if (sh.raster) {
      sh.raster();
      depth(sh);
    } else scan(sh, 2, (i, x, y) => { const d = sh.d(x, y); DF[i] = d; if (d <= 0.2) MK[i] = 1; });
    const form = o.form || (sh.n ? sh : null);
    const bevel = o.bevel !== undefined ? o.bevel : form ? 0 : 5;
    const lift = o.lift || 0, n = m.c.length;
    scan(sh, 0, (i, x, y) => {
      if (!MK[i]) return;
      if (form) form.n(x, y, nv); else { nv[0] = 0; nv[1] = 0; nv[2] = 1; }
      let nx = nv[0], ny = nv[1], nz = nv[2];
      if (bevel && -DF[i] < bevel) {
        const t = Math.min(1, 1 + DF[i] / bevel), gx = DF[i + 1] - DF[i - 1], gy = DF[i + S] - DF[i - S], g = Math.sqrt(gx * gx + gy * gy) || 1;
        nx += gx / g * t * 0.95; ny += gy / g * t * 0.95; nz *= 1 - t * 0.4;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= len; ny /= len; nz /= len;
      }
      let v = 0.11 + 0.75 * Math.max(0, -0.46 * nx - 0.62 * ny + 0.64 * nz) + lift;
      if (nx * 0.66 + ny * 0.75 > 0.7) v += 0.17;
      if (m.tex) v += m.tex(x, y);
      let k = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.dith);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      LV[i] = k; tg[i] = m.c[k];
    });
    if (o.line !== 0) {
      const ink = o.ink ? rgb(o.ink) : m.ink;
      scan(sh, 1, i => { if (!MK[i] && (MK[i - 1] || MK[i + 1] || MK[i - S] || MK[i + S])) tg[i] = ink; });
    }
  }
  // 直前に塗った面の上だけに陰影や模様を足す
  function tone(sh, dl) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      const k = Math.max(0, Math.min(lastM.c.length - 1, LV[i] + dl));
      LV[i] = k; tg[i] = lastM.c[k];
    });
  }
  function tint(sh, m) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      tg[i] = m.c[Math.round(LV[i] * (m.c.length - 1) / (lastM.c.length - 1))];
    });
  }
  function fold(p, w, dl) { tone(tube(spline(p, false, 3), w, w * 0.35), dl); }

  // ---- 部品の保存と重ね合わせ ----
  function layer(key, fn) {
    let L = layers.get(key);
    if (L) return L;
    lay.fill(0);
    const prev = tg;
    tg = lay; fn(); tg = prev;
    const p = [], c = [], s = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        if (lay[i]) { p.push(i); c.push(lay[i]); } else if (y > 3 && x > 3 && lay[i - 3 * S - 1]) s.push(i);
      }
    }
    L = { p: Int32Array.from(p), c: Uint32Array.from(c), s: Int32Array.from(s) };
    layers.set(key, L);
    return L;
  }
  function put(L, dx, dy, wx, wy, cast) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    function at(i) {
      const x = i % S, y = (i - x) / S;
      const X = x + dx + (wx ? Math.round(wx(y)) : 0), Y = y + dy + (wy ? Math.round(wy(x)) : 0);
      return X > 1 && Y > 1 && X < S - 2 && Y < S - 2 ? Y * S + X : -1;
    }
    if (cast !== false) {
      for (let k = 0; k < L.s.length; k++) {
        const j = at(L.s[k]);
        if (j >= 0 && tg[j]) { const c = tg[j]; tg[j] = (c - ((c >>> 2) & 0x00003f3f) - ((c >>> 3) & 0x001f0000)) >>> 0; }
      }
    }
    if (wx || wy) {
      for (let k = 0; k < L.p.length; k++) { const j = at(L.p[k]); if (j >= 0) tg[j] = L.c[k]; }
    } else {
      const d = dy * S + dx;
      for (let k = 0; k < L.p.length; k++) tg[L.p[k] + d] = L.c[k];
    }
  }

  // ---- 細部の直接描画 ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tg[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (k <= 2) rect(Math.round(x - (k - 1) / 2), Math.round(y - (k - 1) / 2), k, k, c);
      else disc(x, y, (k - 1) / 2, (k - 1) / 2, c);
    }
  }
  function curve(p, c, w) {
    const q = spline(p, false, 8);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fill(p, c) {
    const sh = poly(p);
    scan(sh, 0, (i, x, y) => { if (sh.d(x, y) <= 0.2) tg[i] = rgb(c); });
  }

  // ---- 顔と手 ----
  const SKIN = mat("7e3446 b05a58 d98068 efa582 ffc59e ffdcbc ffeed8", TX.skin, 0.22);
  function faceShape(cx, cy, w, h) {
    return blob([[cx, cy - h], [cx + w * 0.78, cy - h * 0.7], [cx + w, cy - h * 0.05], [cx + w * 0.9, cy + h * 0.46], [cx + w * 0.52, cy + h * 0.84], [cx, cy + h], [cx - w * 0.52, cy + h * 0.84], [cx - w * 0.9, cy + h * 0.46], [cx - w, cy - h * 0.05], [cx - w * 0.78, cy - h * 0.7]]);
  }
  function face(cx, cy, w, h, m, ears) {
    m = m || SKIN;
    if (ears !== false) {
      for (const s of [-1, 1]) {
        body(ell(cx + s * (w + 0.5), cy + 3, 4.5, 6), m);
        curve([[cx + s * (w + 0.5), cy], [cx + s * (w + 2), cy + 3], [cx + s * w, cy + 6]], m.c[2], 1);
      }
    }
    body(faceShape(cx, cy, w, h), m, { form: ell(cx - 2, cy - 4, w * 1.3, h * 1.3), bevel: 3, lift: 0.14 });
  }
  function eye(x, y, iris, shut) {
    const lash = "#3a1626";
    if (shut === 2) { curve([[x - 4, y + 2], [x, y - 2], [x + 4, y + 2]], lash, 2); return; }
    if (shut) { curve([[x - 4, y], [x, y + 3], [x + 4, y]], lash, 2); dot(x - 5, y - 1, lash); dot(x + 5, y - 1, lash); return; }
    disc(x, y + 0.5, 4, 4.5, "#fffaf4");
    disc(x, y + 1, 3, 4, iris[0]);
    disc(x, y + 2.5, 2.4, 2.4, iris[1]);
    disc(x, y + 4, 1.4, 0.8, iris[2]);
    disc(x, y + 0.5, 1.2, 2, "#1c0a1a");
    rect(x - 2, y - 2, 2, 3, "#ffffff"); dot(x + 2, y + 3, "#ffffff");
    curve([[x - 5, y - 2], [x - 2, y - 4.5], [x + 2, y - 4.5], [x + 5, y - 2]], lash, 2);
  }
  function brow(x, y, s, c) { curve([[x - 4 * s, y + 0.6], [x, y - 1.2], [x + 4 * s, y]], c, 2); }
  function blush(x, y) {
    for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) {
      if (i * i / 30 + j * j / 7 <= 1 && ((i + j * 2) % 3 === 0 || (Math.abs(i) < 3 && !(j & 1)))) dot(x + i, y + j, "#ff8a86");
    }
  }
  function smile(x, y, w) {
    curve([[x - w, y - 1.5], [x - w * 0.5, y + 1], [x, y + 1.7], [x + w * 0.5, y + 1], [x + w, y - 1.5]], "#8a2c3c", 2);
    seg(x - 2, y + 4, x + 2, y + 4, "#f09a80", 1);
  }
  function grin(x, y, w, h) {
    const p = spline([[x - w, y], [x - w * 0.3, y - 0.6], [x + w * 0.3, y - 0.6], [x + w, y], [x + w * 0.62, y + h * 0.72], [x, y + h], [x - w * 0.62, y + h * 0.72]], true, 5);
    for (let i = 0; i < p.length; i++) seg(p[i][0], p[i][1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], "#5a1428", 3);
    fill(p, "#8c2444");
    disc(x, y + h - 2, w * 0.5, Math.max(1, h * 0.22), "#ff7088");
    if (h > 4) rect(x - w * 0.66, y, Math.round(w * 1.32) + 1, 2, "#fffaf4");
  }
  function hand(x, y, s, m) {
    m = m || SKIN;
    body(ell(x, y, 6, 6.5), m, { lift: 0.04 });
    body(cap(x + s * 3, y - 3, x + s * 6.5, y + 1.5, 2.4, 2), m);
    seg(x - 2, y + 2, x - 2, y + 5, m.c[2], 1); seg(x + 1, y + 2, x + 1, y + 6, m.c[2], 1);
  }

  // ---- 効果と仕上げ ----
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const p = [];
    for (let k = -r; k <= r; k++) { p.push([x + k, y]); if (k) p.push([x, y + k]); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push([x + a, y + b]);
    for (const q of p) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + a, q[1] + b, mix(rgb(c), INK, 0.55));
    for (const q of p) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) <= r * 0.45 ? "#ffffff" : c);
  }
  function twinkle(t, start, x, y, r, c) {
    const a = (t - start + 48) % 48;
    if (a < 12) spark(x, y, r * Math.sin(Math.PI * (a + 0.7) / 12.4), c);
  }
  function render(t) {
    fb.fill(0); tg = fb;
    const fx = scene(t);
    for (let i = S + 1; i < N - S - 1; i++) {
      out[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S] ? INK : 0);
    }
    if (fx) { tg = out; fx(); tg = fb; }
    ctx.putImageData(img, 0, 0);
  }

  const FUR = mat("1c0a3a 301260 4a1e8c 6a32b4 8c4ed8 b478f4 dcb4ff", TX.fur);
  const BELLY = mat("4a2070 6e3c9c 965ec4 b886e0 d8b0f4 f4dcff", TX.fur);
  const MEMB = mat("140628 240c48 361468 4c208a 6430a8 8448c8 a86ce4", TX.leather);
  const BONE = mat("3a1470 54249c 7438c4 9452e0 b878f8 dcb0ff", null);
  const CLAW = mat("6e5f6e a89a92 ddd2bc f6eeda fffdf2", null);
  const PINK = mat("6a1438 9c2858 cc4478 ee6c9c ff9cc0 ffcce0", TX.skin);

  // n：羽の高さ -3〜3
  function wing(s, n) {
    return layer("wg" + s + "_" + n, () => {
      const l = n / 3, x = v => 82 + s * v, y = (v, m) => v - l * m;
      const root = [x(20), 76], elbow = [x(40), y(60, 16)], tip = [x(70), y(52, 26)];
      const f1 = [x(66), y(88, 22)], f2 = [x(48), y(100, 14)], f3 = [x(30), y(108, 6)];
      body(poly([root, [x(30), y(66, 9)], elbow, [x(56), y(51, 24)], tip, [x(68), y(70, 24)], f1, [x(58), y(82, 19)], [x(54), y(86, 18)], f2, [x(40), y(91, 11)], [x(36), y(96, 9)], f3, [x(24), 98], [x(18), 92]], 0.5), MEMB, { form: ell(x(36), y(76, 12), 48, 44), bevel: 3, lift: 0.04 });
      for (const f of [f1, f2, f3]) {
        const m = [(elbow[0] + f[0]) / 2 + s * 4, (elbow[1] + f[1]) / 2 - 4];
        fold([elbow, [m[0] - s * 4, m[1] + 6], [f[0] - s * 6, f[1] - 2]], 2.6, -1);
        body(tube(spline([elbow, m, f], false, 5), 2.4, 0.8), BONE, { line: 0 });
      }
      body(tube(spline([root, [x(29), y(64, 10)], elbow], false, 5), 4.4, 3.4), BONE);
      body(tube(spline([elbow, [x(55), y(52, 23)], tip], false, 5), 3.2, 1.2), BONE);
      body(poly([[x(38), y(59, 16)], [x(39), y(48, 18)], [x(44), y(58, 17)]], 0.5), CLAW, { bevel: 1.5 });
    });
  }
  function ears() {
    return layer("ears", () => {
      for (const s of [-1, 1]) {
        const x = v => 82 + s * v;
        body(poly(spline([[x(6), 58], [x(18), 38], [x(31), 22], [x(32), 46], [x(30), 66]], true, 5)), FUR, { bevel: 5, lift: 0.04 });
        body(poly(spline([[x(14), 55], [x(21), 42], [x(27.5), 31], [x(27), 48], [x(24), 61]], true, 5)), PINK, { bevel: 3, line: 0 });
        curve([[x(19), 55], [x(23), 45], [x(26), 36]], "#6a1438", 1);
      }
    });
  }
  function torso() {
    return layer("bd", () => {
      for (const s of [-1, 1]) {
        body(ell(82 + s * 12, 119, 7, 6), FUR);
        for (let i = -1; i <= 1; i++) body(cap(82 + s * 12 + i * 4, 122, 82 + s * 12 + i * 4.6, 128, 1.8, 0.6), CLAW, { line: 1 });
      }
      const pts = [];
      for (let i = 0; i < 44; i++) {
        const a = i / 44 * Math.PI * 2, r = 1 + (i % 2 ? 0.045 : -0.005);
        pts.push([82 + Math.cos(a) * 33 * r, 87 + Math.sin(a) * 31 * r]);
      }
      body(poly(pts, 0.3), FUR, { form: ell(79, 83, 40, 39), bevel: 4, lift: 0.04 });
      body(poly(spline([[66, 104], [70, 99], [82, 102], [94, 99], [98, 104], [94, 112], [89, 109], [86, 116], [82, 112], [78, 116], [75, 109], [70, 112]], true, 3)), BELLY, { form: ell(80, 102, 22, 18), bevel: 2, line: 0 });
      for (const [x, y] of [[58, 80], [62, 72], [72, 62], [92, 62], [103, 74], [107, 86], [57, 94], [105, 98]]) { seg(x, y, x - 2, y + 4, "#dcb4ff", 1); seg(x + 3, y + 1, x + 2, y + 4, "#b478f4", 1); }
      for (const s of [-1, 1]) curve([[82 + s * 30, 88], [82 + s * 35, 93], [82 + s * 30, 94]], "#6a32b4", 2);
    });
  }
  function scene(t) {
    const f = wave(t, 12), dy = Math.round(5 * f), n = Math.round(f * 3);
    put(wing(-1, n), 0, dy); put(wing(1, n), 0, dy);
    put(ears(), 0, dy);
    put(torso(), 0, dy);
    const blink = t === 30 || t === 31;
    for (const s of [-1, 1]) {
      const x = 82 + s * 13, y = 81 + dy;
      if (blink) { curve([[x - 8, y], [x, y + 3], [x + 8, y]], "#1c0a2a", 3); continue; }
      disc(x, y, 9, 10, "#2a0c38");
      disc(x, y, 7.6, 8.8, "#e09a0a");
      disc(x, y - 1, 6.6, 7, "#ffd11c");
      disc(x, y - 2.5, 5, 4, "#ffee60");
      disc(x - s, y, 2.2, 6.6, "#1c0a1a");
      disc(x - s - 3, y - 4, 2.2, 2.4, "#ffffff");
      rect(x - s + 2, y + 3, 2, 2, "#fffab4");
      curve([[x - s * 10, y - 10], [x, y - 10], [x + s * 9, y - 14]], "#1c0a3a", 3);
    }
    blush(58, 93 + dy); blush(106, 93 + dy);
    grin(82, 93 + dy, 10, 9);
    for (const s of [-1, 1]) {
      fill([[82 + s * 7 - 2.5, 93 + dy], [82 + s * 7 + 2.5, 93 + dy], [82 + s * 7, 99 + dy]], "#fffdf2");
    }
    return () => {
      twinkle(t, 4, 31, 122, 4, "#dcb4ff");
      twinkle(t, 20, 135, 128, 5, "#dcb4ff");
      twinkle(t, 34, 52, 30, 4, "#ffe66a");
      twinkle(t, 44, 116, 32, 3, "#ffe66a");
      const u = (t % 12) / 12;
      for (const s of [-1, 1]) if (dy > 1) seg(82 + s * 18, 137 + u * 6, 82 + s * 24, 137 + u * 6, "#8c9ac8", 1);
      disc(82, 148, 22 - dy, 2.4, "#b4bcd8");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mon_bat_purple_hi;
},
function(){
const mon_ghost_cute_hi = (() => {
  // 白いおばけ　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N);
  const DF = new Float32Array(N), MK = new Uint8Array(N), LV = new Uint8Array(N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const layers = new Map(), hexes = {}, nv = [0, 0, 1];
  let tg = fb, lastM = null;

  function rgb(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    let v = 0xff000000;
    for (let s = 0; s < 24; s += 8) v |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
    return v >>> 0;
  }
  const INK = rgb("#22112a");
  // 材質：暗い順の色帯・質感・網掛けの強さ
  function mat(list, tex, dith) {
    const c = list.split(" ").map(s => rgb("#" + s));
    return { c, tex: tex || null, ink: mix(c[0], rgb("#160a20"), 0.45), dith: dith === undefined ? 0.3 : dith };
  }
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
  const TX = {
    cloth: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08 + (((x + y) & 3) === 0 ? -0.04 : 0),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.025 : -0.035) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.07,
    hair: (x, y) => (noise(x * 0.8 + y * 0.16, y * 0.08) - 0.5) * 0.36,
    metal: (x, y) => { const k = Math.sin((x * 0.8 + y * 0.55) * 0.36); return k > 0.84 ? 0.2 : k < -0.72 ? -0.13 : 0; },
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.08 : 0),
    wood: (x, y) => { const w = x * 0.9 + noise(x * 0.1, y * 0.06) * 9; return ((w % 4) + 4) % 4 < 1 ? -0.14 : (noise(x * 0.6, y * 0.1) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.28 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.05 ? -0.17 : 0),
    fur: (x, y) => (noise(x * 0.7, y * 0.32) - 0.5) * 0.26 + (hash(x, y >> 1) > 0.9 ? 0.09 : 0),
    skin: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.035,
    bone: (x, y) => (noise(x * 0.22, y * 0.3) - 0.5) * 0.14 + (hash(x, y) < 0.035 ? -0.16 : 0)
  };

  // ---- 図形（距離と面の向き） ----
  function ell(cx, cy, rx, ry, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    return {
      box: [cx - R, cy - R, cx + R, cy + R],
      d(x, y) {
        const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
        const k0 = Math.sqrt((u / rx) * (u / rx) + (v / ry) * (v / ry));
        if (k0 < 0.02) return -Math.min(rx, ry);
        const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
        return k0 * (k0 - 1) / k1;
      },
      n(x, y, o) {
        const dx = x - cx, dy = y - cy;
        let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u * ca - v * sa; o[1] = u * sa + v * ca; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function tube(pts, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const n = pts.length - 1, R = Math.max(r0, r1);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let bd = 0, bx = 0, by = 0, br = 1;
    function near(x, y) {
      bd = 1e9;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cx = a[0] + dx * t, cy = a[1] + dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r;
        if (d < bd) { bd = d; bx = cx; by = cy; br = r; }
      }
    }
    return {
      box: [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R],
      d(x, y) { near(x, y); return bd; },
      n(x, y, o) {
        near(x, y);
        let u = (x - bx) / br, v = (y - by) / br;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u; o[1] = v; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function cap(x0, y0, x1, y1, r0, r1) { return tube([[x0, y0], [x1, y1]], r0, r1); }
  function poly(p, round) {
    const r = round || 0, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return {
      box: [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r],
      // 行ごとに交点を求めてまとめて塗る
      raster() {
        const top = Math.max(1, Math.ceil(Math.min(...ys))), end = Math.min(S - 2, Math.floor(Math.max(...ys)));
        for (let y = top; y <= end; y++) {
          const hit = [], sy = y + 0.01;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            if ((p[i][1] <= sy) !== (p[j][1] <= sy)) hit.push(p[i][0] + (sy - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
          }
          hit.sort((a, b) => a - b);
          for (let k = 0; k + 1 < hit.length; k += 2) {
            const a = Math.max(1, Math.ceil(hit[k] - r - 0.2)), b = Math.min(S - 2, Math.floor(hit[k + 1] + r + 0.2));
            if (b >= a) MK.fill(1, y * S + a, y * S + b + 1);
          }
        }
      },
      d(x, y) {
        let d = 1e9, s = 1;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
          let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = wx - ex * t, qy = wy - ey * t, q = qx * qx + qy * qy;
          if (q < d) d = q;
          const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return s * Math.sqrt(d) - r;
      }
    };
  }
  function spline(p, closed, steps) {
    const q = [], n = p.length, k = steps || 5;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function blob(p) { return poly(spline(p, true, 4)); }
  function uni(...list) {
    const best = (x, y) => { let s = list[0], m = 1e9; for (const h of list) { const d = h.d(x, y); if (d < m) { m = d; s = h; } } return [m, s]; };
    return {
      box: [Math.min(...list.map(h => h.box[0])), Math.min(...list.map(h => h.box[1])), Math.max(...list.map(h => h.box[2])), Math.max(...list.map(h => h.box[3]))],
      d: (x, y) => best(x, y)[0],
      n: list.every(h => h.n) ? (x, y, o) => best(x, y)[1].n(x, y, o) : null
    };
  }

  // ---- 立体の塗り ----
  function scan(sh, pad, fn) {
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - pad), y0 = Math.max(1, Math.floor(b[1]) - pad);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + pad), y1 = Math.min(S - 2, Math.ceil(b[3]) + pad);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * S + x0; x <= x1; x++, i++) fn(i, x, y);
  }
  // 塗った範囲の縁からの深さ（2回なぞる近似）
  function depth(sh) {
    scan(sh, 2, i => { DF[i] = MK[i] ? 99 : 0; });
    scan(sh, 2, i => { if (MK[i]) DF[i] = Math.min(DF[i], DF[i - 1] + 1, DF[i - S] + 1, DF[i - S - 1] + 1.41, DF[i - S + 1] + 1.41); });
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - 2), y0 = Math.max(1, Math.floor(b[1]) - 2);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + 2), y1 = Math.min(S - 2, Math.ceil(b[3]) + 2);
    for (let y = y1; y >= y0; y--) {
      for (let x = x1, i = y * S + x1; x >= x0; x--, i--) {
        if (MK[i]) DF[i] = Math.min(DF[i], DF[i + 1] + 1, DF[i + S] + 1, DF[i + S + 1] + 1.41, DF[i + S - 1] + 1.41);
      }
    }
    scan(sh, 2, i => { DF[i] = 0.5 - DF[i]; });
  }
  function body(sh, m, o) {
    o = o || {};
    lastM = m;
    MK.fill(0);
    if (sh.raster) {
      sh.raster();
      depth(sh);
    } else scan(sh, 2, (i, x, y) => { const d = sh.d(x, y); DF[i] = d; if (d <= 0.2) MK[i] = 1; });
    const form = o.form || (sh.n ? sh : null);
    const bevel = o.bevel !== undefined ? o.bevel : form ? 0 : 5;
    const lift = o.lift || 0, n = m.c.length;
    scan(sh, 0, (i, x, y) => {
      if (!MK[i]) return;
      if (form) form.n(x, y, nv); else { nv[0] = 0; nv[1] = 0; nv[2] = 1; }
      let nx = nv[0], ny = nv[1], nz = nv[2];
      if (bevel && -DF[i] < bevel) {
        const t = Math.min(1, 1 + DF[i] / bevel), gx = DF[i + 1] - DF[i - 1], gy = DF[i + S] - DF[i - S], g = Math.sqrt(gx * gx + gy * gy) || 1;
        nx += gx / g * t * 0.95; ny += gy / g * t * 0.95; nz *= 1 - t * 0.4;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= len; ny /= len; nz /= len;
      }
      let v = 0.11 + 0.75 * Math.max(0, -0.46 * nx - 0.62 * ny + 0.64 * nz) + lift;
      if (nx * 0.66 + ny * 0.75 > 0.7) v += 0.17;
      if (m.tex) v += m.tex(x, y);
      let k = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.dith);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      LV[i] = k; tg[i] = m.c[k];
    });
    if (o.line !== 0) {
      const ink = o.ink ? rgb(o.ink) : m.ink;
      scan(sh, 1, i => { if (!MK[i] && (MK[i - 1] || MK[i + 1] || MK[i - S] || MK[i + S])) tg[i] = ink; });
    }
  }
  // 直前に塗った面の上だけに陰影や模様を足す
  function tone(sh, dl) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      const k = Math.max(0, Math.min(lastM.c.length - 1, LV[i] + dl));
      LV[i] = k; tg[i] = lastM.c[k];
    });
  }
  function tint(sh, m) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      tg[i] = m.c[Math.round(LV[i] * (m.c.length - 1) / (lastM.c.length - 1))];
    });
  }
  function fold(p, w, dl) { tone(tube(spline(p, false, 3), w, w * 0.35), dl); }

  // ---- 部品の保存と重ね合わせ ----
  function layer(key, fn) {
    let L = layers.get(key);
    if (L) return L;
    lay.fill(0);
    const prev = tg;
    tg = lay; fn(); tg = prev;
    const p = [], c = [], s = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        if (lay[i]) { p.push(i); c.push(lay[i]); } else if (y > 3 && x > 3 && lay[i - 3 * S - 1]) s.push(i);
      }
    }
    L = { p: Int32Array.from(p), c: Uint32Array.from(c), s: Int32Array.from(s) };
    layers.set(key, L);
    return L;
  }
  function put(L, dx, dy, wx, wy, cast) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    function at(i) {
      const x = i % S, y = (i - x) / S;
      const X = x + dx + (wx ? Math.round(wx(y)) : 0), Y = y + dy + (wy ? Math.round(wy(x)) : 0);
      return X > 1 && Y > 1 && X < S - 2 && Y < S - 2 ? Y * S + X : -1;
    }
    if (cast !== false) {
      for (let k = 0; k < L.s.length; k++) {
        const j = at(L.s[k]);
        if (j >= 0 && tg[j]) { const c = tg[j]; tg[j] = (c - ((c >>> 2) & 0x00003f3f) - ((c >>> 3) & 0x001f0000)) >>> 0; }
      }
    }
    if (wx || wy) {
      for (let k = 0; k < L.p.length; k++) { const j = at(L.p[k]); if (j >= 0) tg[j] = L.c[k]; }
    } else {
      const d = dy * S + dx;
      for (let k = 0; k < L.p.length; k++) tg[L.p[k] + d] = L.c[k];
    }
  }

  // ---- 細部の直接描画 ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tg[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (k <= 2) rect(Math.round(x - (k - 1) / 2), Math.round(y - (k - 1) / 2), k, k, c);
      else disc(x, y, (k - 1) / 2, (k - 1) / 2, c);
    }
  }
  function curve(p, c, w) {
    const q = spline(p, false, 8);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fill(p, c) {
    const sh = poly(p);
    scan(sh, 0, (i, x, y) => { if (sh.d(x, y) <= 0.2) tg[i] = rgb(c); });
  }

  // ---- 顔と手 ----
  const SKIN = mat("7e3446 b05a58 d98068 efa582 ffc59e ffdcbc ffeed8", TX.skin, 0.22);
  function faceShape(cx, cy, w, h) {
    return blob([[cx, cy - h], [cx + w * 0.78, cy - h * 0.7], [cx + w, cy - h * 0.05], [cx + w * 0.9, cy + h * 0.46], [cx + w * 0.52, cy + h * 0.84], [cx, cy + h], [cx - w * 0.52, cy + h * 0.84], [cx - w * 0.9, cy + h * 0.46], [cx - w, cy - h * 0.05], [cx - w * 0.78, cy - h * 0.7]]);
  }
  function face(cx, cy, w, h, m, ears) {
    m = m || SKIN;
    if (ears !== false) {
      for (const s of [-1, 1]) {
        body(ell(cx + s * (w + 0.5), cy + 3, 4.5, 6), m);
        curve([[cx + s * (w + 0.5), cy], [cx + s * (w + 2), cy + 3], [cx + s * w, cy + 6]], m.c[2], 1);
      }
    }
    body(faceShape(cx, cy, w, h), m, { form: ell(cx - 2, cy - 4, w * 1.3, h * 1.3), bevel: 3, lift: 0.14 });
  }
  function eye(x, y, iris, shut) {
    const lash = "#3a1626";
    if (shut === 2) { curve([[x - 4, y + 2], [x, y - 2], [x + 4, y + 2]], lash, 2); return; }
    if (shut) { curve([[x - 4, y], [x, y + 3], [x + 4, y]], lash, 2); dot(x - 5, y - 1, lash); dot(x + 5, y - 1, lash); return; }
    disc(x, y + 0.5, 4, 4.5, "#fffaf4");
    disc(x, y + 1, 3, 4, iris[0]);
    disc(x, y + 2.5, 2.4, 2.4, iris[1]);
    disc(x, y + 4, 1.4, 0.8, iris[2]);
    disc(x, y + 0.5, 1.2, 2, "#1c0a1a");
    rect(x - 2, y - 2, 2, 3, "#ffffff"); dot(x + 2, y + 3, "#ffffff");
    curve([[x - 5, y - 2], [x - 2, y - 4.5], [x + 2, y - 4.5], [x + 5, y - 2]], lash, 2);
  }
  function brow(x, y, s, c) { curve([[x - 4 * s, y + 0.6], [x, y - 1.2], [x + 4 * s, y]], c, 2); }
  function blush(x, y) {
    for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) {
      if (i * i / 30 + j * j / 7 <= 1 && ((i + j * 2) % 3 === 0 || (Math.abs(i) < 3 && !(j & 1)))) dot(x + i, y + j, "#ff8a86");
    }
  }
  function smile(x, y, w) {
    curve([[x - w, y - 1.5], [x - w * 0.5, y + 1], [x, y + 1.7], [x + w * 0.5, y + 1], [x + w, y - 1.5]], "#8a2c3c", 2);
    seg(x - 2, y + 4, x + 2, y + 4, "#f09a80", 1);
  }
  function grin(x, y, w, h) {
    const p = spline([[x - w, y], [x - w * 0.3, y - 0.6], [x + w * 0.3, y - 0.6], [x + w, y], [x + w * 0.62, y + h * 0.72], [x, y + h], [x - w * 0.62, y + h * 0.72]], true, 5);
    for (let i = 0; i < p.length; i++) seg(p[i][0], p[i][1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], "#5a1428", 3);
    fill(p, "#8c2444");
    disc(x, y + h - 2, w * 0.5, Math.max(1, h * 0.22), "#ff7088");
    if (h > 4) rect(x - w * 0.66, y, Math.round(w * 1.32) + 1, 2, "#fffaf4");
  }
  function hand(x, y, s, m) {
    m = m || SKIN;
    body(ell(x, y, 6, 6.5), m, { lift: 0.04 });
    body(cap(x + s * 3, y - 3, x + s * 6.5, y + 1.5, 2.4, 2), m);
    seg(x - 2, y + 2, x - 2, y + 5, m.c[2], 1); seg(x + 1, y + 2, x + 1, y + 6, m.c[2], 1);
  }

  // ---- 効果と仕上げ ----
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const p = [];
    for (let k = -r; k <= r; k++) { p.push([x + k, y]); if (k) p.push([x, y + k]); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push([x + a, y + b]);
    for (const q of p) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + a, q[1] + b, mix(rgb(c), INK, 0.55));
    for (const q of p) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) <= r * 0.45 ? "#ffffff" : c);
  }
  function twinkle(t, start, x, y, r, c) {
    const a = (t - start + 48) % 48;
    if (a < 12) spark(x, y, r * Math.sin(Math.PI * (a + 0.7) / 12.4), c);
  }
  function render(t) {
    fb.fill(0); tg = fb;
    const fx = scene(t);
    for (let i = S + 1; i < N - S - 1; i++) {
      out[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S] ? INK : 0);
    }
    if (fx) { tg = out; fx(); tg = fb; }
    ctx.putImageData(img, 0, 0);
  }

  const SHEET = mat("4a4880 6a6aa8 9092cc b4baea d4dcfa eef2ff ffffff", (x, y) => (noise(x * 0.07, y * 0.12) - 0.5) * 0.07, 0.3);
  const MOUTH = mat("2a0820 4a1038 6c1c4c 8c2858 b04470", null);

  // k：すその波の形 0〜5
  function robe(k) {
    return layer("rb" + k, () => {
      const p = k / 6 * Math.PI * 2;
      const pts = [[80, 18], [99, 21], [113, 34], [119, 52], [120, 76], [124, 96], [130, 112], [143, 118 + Math.sin(p) * 3], [150, 108 + Math.sin(p) * 5], [146, 126 + Math.sin(p) * 3], [132, 134]];
      const hem = [];
      for (let i = 0; i <= 24; i++) {
        const x = 122 - i * 3.6;
        hem.push([x, 134 + Math.sin(i * 0.8 + p) * 6.4]);
      }
      body(poly(spline(pts, false, 5).concat(hem, spline([[35, 130], [39, 108], [40, 82], [40, 52], [47, 34], [61, 22], [80, 18]], false, 5))), SHEET, { form: ell(76, 72, 54, 72), bevel: 7, lift: 0.06 });
      for (let i = 0; i < 4; i++) {
        const x = 52 + i * 20, w = Math.sin(p + i * 1.7) * 3.4;
        fold([[x + 3, 94 + (i & 1) * 6], [x + w * 0.5, 114], [x + w, 134]], 3.6, -1);
        fold([[x + 10, 102], [x + 9 + w * 0.6, 118], [x + 8 + w, 132]], 2, 1);
      }
      fold([[112, 40], [116, 64], [118, 90], [126, 110]], 3, -1);
      disc(58, 36, 7, 5, "#ffffff"); disc(52, 48, 2.4, 3.6, "#ffffff");
    });
  }
  function leftHand(k) {
    return layer("lh" + k, () => {
      const y = 92 + (k - 2) * 2;
      body(tube(spline([[47, 86], [36, 92], [26, y]], false, 5), 10, 6), SHEET, { lift: 0.04 });
      body(ell(25, y, 8, 8), SHEET, { lift: 0.06 });
      body(cap(27, y - 5, 29, y - 11, 3.2, 2.6), SHEET, { lift: 0.06 });
      seg(19, y + 1, 23, y + 3, "#9092cc", 1); seg(20, y - 3, 24, y - 1, "#9092cc", 1);
    });
  }
  function rightHand(k) {
    return layer("rh" + k, () => {
      const a = (k - 4) * 0.11;
      const hx = 132 + Math.sin(a) * 12, hy = 66 - Math.cos(a) * 3 + Math.abs(k - 4);
      body(tube(spline([[112, 84], [126, 80], [hx, hy + 6]], false, 5), 10, 6), SHEET, { lift: 0.05 });
      body(ell(hx, hy, 8.6, 9), SHEET, { lift: 0.08 });
      for (let i = -1; i <= 1; i++) body(cap(hx + i * 4.6 + Math.sin(a) * 2, hy - 5, hx + i * 6 + Math.sin(a) * 8, hy - 12 + Math.abs(i) * 2, 2.8, 2.5), SHEET, { lift: 0.08 });
      body(cap(hx - 6, hy + 1, hx - 11, hy - 3, 3, 2.4), SHEET, { lift: 0.08 });
      disc(hx, hy + 1, 4, 4, "#eef2ff");
    });
  }
  function scene(t) {
    const fy = Math.round(4 * wave(t, 24));
    put(leftHand(Math.round(2 + 2 * wave(t, 24, 1.2))), 0, fy, null, null, false);
    put(robe(t % 12 >> 1), 0, fy);
    put(rightHand(Math.round(4 + 4 * wave(t, 12))), 0, fy);
    const blink = t === 34 || t === 35;
    for (const s of [-1, 1]) {
      const x = 80 + s * 18, y = 60 + fy;
      if (blink) { curve([[x - 8, y], [x, y + 4], [x + 8, y]], "#1c1030", 3); continue; }
      disc(x, y, 7.6, 12, "#1c1030");
      disc(x, y + 4, 5.6, 6.6, "#38285c");
      disc(x, y + 8, 4, 2.4, "#6878c8");
      disc(x - 2.6, y - 5.6, 3, 3.8, "#ffffff");
      disc(x + 3, y + 4, 1.4, 1.6, "#ffffff");
      dot(x - 4, y + 7, "#b4c8ff");
    }
    for (const s of [-1, 1]) {
      const x = 80 + s * 30, y = 77 + fy;
      disc(x, y, 6.6, 3.6, "#ffbcc8"); disc(x, y, 3.6, 2, "#ff98ac");
      for (let i = -1; i <= 1; i++) seg(x + i * 3 + 1, y - 2, x + i * 3 - 1, y + 2, "#f47890", 1);
    }
    const om = t >= 12 && t < 24 ? 1 : 0;
    disc(80, 79 + fy + om, 6, 4.4 + om * 2.4, "#3a0c2c");
    disc(80, 79.5 + fy + om, 4.6, 3.2 + om * 2.2, "#7a2050");
    disc(80, 81.5 + fy + om * 2.6, 3.6, 1.6 + om, "#ff708c");
    return () => {
      disc(84 + wave(t, 24, 1) * 3, 150, 30 - fy, 2.4, "#c0c8e4");
      for (const [x, y, ph, r] of [[20, 40, 0, 4], [144, 36, 16, 5], [138, 142, 30, 3], [22, 132, 40, 4]]) {
        const u = (t + ph) % 48;
        spark(x + wave(u, 24) * 2, y - (u % 24) * 0.3, r * Math.abs(wave(u, 48)), "#a8a0ff");
      }
      for (let i = 0; i < 2; i++) {
        const u = (t + i * 24) % 48;
        if (u < 36) { const x = 28 + i * 112 + wave(u, 18) * 4, y = 72 - u * 0.9 + i * 30; disc(x, y, 2.6 - u / 22, 2.6 - u / 22, "#d4dcfa"); dot(x, y - 1, "#ffffff"); }
      }
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mon_ghost_cute_hi;
},
function(){
const mon_stone_golem_moss_hi = (() => {
  // 岩のゴーレム　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N);
  const DF = new Float32Array(N), MK = new Uint8Array(N), LV = new Uint8Array(N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const layers = new Map(), hexes = {}, nv = [0, 0, 1];
  let tg = fb, lastM = null;

  function rgb(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    let v = 0xff000000;
    for (let s = 0; s < 24; s += 8) v |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
    return v >>> 0;
  }
  const INK = rgb("#22112a");
  // 材質：暗い順の色帯・質感・網掛けの強さ
  function mat(list, tex, dith) {
    const c = list.split(" ").map(s => rgb("#" + s));
    return { c, tex: tex || null, ink: mix(c[0], rgb("#160a20"), 0.45), dith: dith === undefined ? 0.3 : dith };
  }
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
  const TX = {
    cloth: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08 + (((x + y) & 3) === 0 ? -0.04 : 0),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.025 : -0.035) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.07,
    hair: (x, y) => (noise(x * 0.8 + y * 0.16, y * 0.08) - 0.5) * 0.36,
    metal: (x, y) => { const k = Math.sin((x * 0.8 + y * 0.55) * 0.36); return k > 0.84 ? 0.2 : k < -0.72 ? -0.13 : 0; },
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.08 : 0),
    wood: (x, y) => { const w = x * 0.9 + noise(x * 0.1, y * 0.06) * 9; return ((w % 4) + 4) % 4 < 1 ? -0.14 : (noise(x * 0.6, y * 0.1) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.28 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.05 ? -0.17 : 0),
    fur: (x, y) => (noise(x * 0.7, y * 0.32) - 0.5) * 0.26 + (hash(x, y >> 1) > 0.9 ? 0.09 : 0),
    skin: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.035,
    bone: (x, y) => (noise(x * 0.22, y * 0.3) - 0.5) * 0.14 + (hash(x, y) < 0.035 ? -0.16 : 0)
  };

  // ---- 図形（距離と面の向き） ----
  function ell(cx, cy, rx, ry, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    return {
      box: [cx - R, cy - R, cx + R, cy + R],
      d(x, y) {
        const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
        const k0 = Math.sqrt((u / rx) * (u / rx) + (v / ry) * (v / ry));
        if (k0 < 0.02) return -Math.min(rx, ry);
        const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
        return k0 * (k0 - 1) / k1;
      },
      n(x, y, o) {
        const dx = x - cx, dy = y - cy;
        let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u * ca - v * sa; o[1] = u * sa + v * ca; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function tube(pts, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const n = pts.length - 1, R = Math.max(r0, r1);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let bd = 0, bx = 0, by = 0, br = 1;
    function near(x, y) {
      bd = 1e9;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cx = a[0] + dx * t, cy = a[1] + dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r;
        if (d < bd) { bd = d; bx = cx; by = cy; br = r; }
      }
    }
    return {
      box: [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R],
      d(x, y) { near(x, y); return bd; },
      n(x, y, o) {
        near(x, y);
        let u = (x - bx) / br, v = (y - by) / br;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u; o[1] = v; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function cap(x0, y0, x1, y1, r0, r1) { return tube([[x0, y0], [x1, y1]], r0, r1); }
  function poly(p, round) {
    const r = round || 0, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return {
      box: [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r],
      // 行ごとに交点を求めてまとめて塗る
      raster() {
        const top = Math.max(1, Math.ceil(Math.min(...ys))), end = Math.min(S - 2, Math.floor(Math.max(...ys)));
        for (let y = top; y <= end; y++) {
          const hit = [], sy = y + 0.01;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            if ((p[i][1] <= sy) !== (p[j][1] <= sy)) hit.push(p[i][0] + (sy - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
          }
          hit.sort((a, b) => a - b);
          for (let k = 0; k + 1 < hit.length; k += 2) {
            const a = Math.max(1, Math.ceil(hit[k] - r - 0.2)), b = Math.min(S - 2, Math.floor(hit[k + 1] + r + 0.2));
            if (b >= a) MK.fill(1, y * S + a, y * S + b + 1);
          }
        }
      },
      d(x, y) {
        let d = 1e9, s = 1;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
          let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = wx - ex * t, qy = wy - ey * t, q = qx * qx + qy * qy;
          if (q < d) d = q;
          const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return s * Math.sqrt(d) - r;
      }
    };
  }
  function spline(p, closed, steps) {
    const q = [], n = p.length, k = steps || 5;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function blob(p) { return poly(spline(p, true, 4)); }
  function uni(...list) {
    const best = (x, y) => { let s = list[0], m = 1e9; for (const h of list) { const d = h.d(x, y); if (d < m) { m = d; s = h; } } return [m, s]; };
    return {
      box: [Math.min(...list.map(h => h.box[0])), Math.min(...list.map(h => h.box[1])), Math.max(...list.map(h => h.box[2])), Math.max(...list.map(h => h.box[3]))],
      d: (x, y) => best(x, y)[0],
      n: list.every(h => h.n) ? (x, y, o) => best(x, y)[1].n(x, y, o) : null
    };
  }

  // ---- 立体の塗り ----
  function scan(sh, pad, fn) {
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - pad), y0 = Math.max(1, Math.floor(b[1]) - pad);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + pad), y1 = Math.min(S - 2, Math.ceil(b[3]) + pad);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * S + x0; x <= x1; x++, i++) fn(i, x, y);
  }
  // 塗った範囲の縁からの深さ（2回なぞる近似）
  function depth(sh) {
    scan(sh, 2, i => { DF[i] = MK[i] ? 99 : 0; });
    scan(sh, 2, i => { if (MK[i]) DF[i] = Math.min(DF[i], DF[i - 1] + 1, DF[i - S] + 1, DF[i - S - 1] + 1.41, DF[i - S + 1] + 1.41); });
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - 2), y0 = Math.max(1, Math.floor(b[1]) - 2);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + 2), y1 = Math.min(S - 2, Math.ceil(b[3]) + 2);
    for (let y = y1; y >= y0; y--) {
      for (let x = x1, i = y * S + x1; x >= x0; x--, i--) {
        if (MK[i]) DF[i] = Math.min(DF[i], DF[i + 1] + 1, DF[i + S] + 1, DF[i + S + 1] + 1.41, DF[i + S - 1] + 1.41);
      }
    }
    scan(sh, 2, i => { DF[i] = 0.5 - DF[i]; });
  }
  function body(sh, m, o) {
    o = o || {};
    lastM = m;
    MK.fill(0);
    if (sh.raster) {
      sh.raster();
      depth(sh);
    } else scan(sh, 2, (i, x, y) => { const d = sh.d(x, y); DF[i] = d; if (d <= 0.2) MK[i] = 1; });
    const form = o.form || (sh.n ? sh : null);
    const bevel = o.bevel !== undefined ? o.bevel : form ? 0 : 5;
    const lift = o.lift || 0, n = m.c.length;
    scan(sh, 0, (i, x, y) => {
      if (!MK[i]) return;
      if (form) form.n(x, y, nv); else { nv[0] = 0; nv[1] = 0; nv[2] = 1; }
      let nx = nv[0], ny = nv[1], nz = nv[2];
      if (bevel && -DF[i] < bevel) {
        const t = Math.min(1, 1 + DF[i] / bevel), gx = DF[i + 1] - DF[i - 1], gy = DF[i + S] - DF[i - S], g = Math.sqrt(gx * gx + gy * gy) || 1;
        nx += gx / g * t * 0.95; ny += gy / g * t * 0.95; nz *= 1 - t * 0.4;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= len; ny /= len; nz /= len;
      }
      let v = 0.11 + 0.75 * Math.max(0, -0.46 * nx - 0.62 * ny + 0.64 * nz) + lift;
      if (nx * 0.66 + ny * 0.75 > 0.7) v += 0.17;
      if (m.tex) v += m.tex(x, y);
      let k = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.dith);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      LV[i] = k; tg[i] = m.c[k];
    });
    if (o.line !== 0) {
      const ink = o.ink ? rgb(o.ink) : m.ink;
      scan(sh, 1, i => { if (!MK[i] && (MK[i - 1] || MK[i + 1] || MK[i - S] || MK[i + S])) tg[i] = ink; });
    }
  }
  // 直前に塗った面の上だけに陰影や模様を足す
  function tone(sh, dl) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      const k = Math.max(0, Math.min(lastM.c.length - 1, LV[i] + dl));
      LV[i] = k; tg[i] = lastM.c[k];
    });
  }
  function tint(sh, m) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      tg[i] = m.c[Math.round(LV[i] * (m.c.length - 1) / (lastM.c.length - 1))];
    });
  }
  function fold(p, w, dl) { tone(tube(spline(p, false, 3), w, w * 0.35), dl); }

  // ---- 部品の保存と重ね合わせ ----
  function layer(key, fn) {
    let L = layers.get(key);
    if (L) return L;
    lay.fill(0);
    const prev = tg;
    tg = lay; fn(); tg = prev;
    const p = [], c = [], s = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        if (lay[i]) { p.push(i); c.push(lay[i]); } else if (y > 3 && x > 3 && lay[i - 3 * S - 1]) s.push(i);
      }
    }
    L = { p: Int32Array.from(p), c: Uint32Array.from(c), s: Int32Array.from(s) };
    layers.set(key, L);
    return L;
  }
  function put(L, dx, dy, wx, wy, cast) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    function at(i) {
      const x = i % S, y = (i - x) / S;
      const X = x + dx + (wx ? Math.round(wx(y)) : 0), Y = y + dy + (wy ? Math.round(wy(x)) : 0);
      return X > 1 && Y > 1 && X < S - 2 && Y < S - 2 ? Y * S + X : -1;
    }
    if (cast !== false) {
      for (let k = 0; k < L.s.length; k++) {
        const j = at(L.s[k]);
        if (j >= 0 && tg[j]) { const c = tg[j]; tg[j] = (c - ((c >>> 2) & 0x00003f3f) - ((c >>> 3) & 0x001f0000)) >>> 0; }
      }
    }
    if (wx || wy) {
      for (let k = 0; k < L.p.length; k++) { const j = at(L.p[k]); if (j >= 0) tg[j] = L.c[k]; }
    } else {
      const d = dy * S + dx;
      for (let k = 0; k < L.p.length; k++) tg[L.p[k] + d] = L.c[k];
    }
  }

  // ---- 細部の直接描画 ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tg[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (k <= 2) rect(Math.round(x - (k - 1) / 2), Math.round(y - (k - 1) / 2), k, k, c);
      else disc(x, y, (k - 1) / 2, (k - 1) / 2, c);
    }
  }
  function curve(p, c, w) {
    const q = spline(p, false, 8);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fill(p, c) {
    const sh = poly(p);
    scan(sh, 0, (i, x, y) => { if (sh.d(x, y) <= 0.2) tg[i] = rgb(c); });
  }

  // ---- 顔と手 ----
  const SKIN = mat("7e3446 b05a58 d98068 efa582 ffc59e ffdcbc ffeed8", TX.skin, 0.22);
  function faceShape(cx, cy, w, h) {
    return blob([[cx, cy - h], [cx + w * 0.78, cy - h * 0.7], [cx + w, cy - h * 0.05], [cx + w * 0.9, cy + h * 0.46], [cx + w * 0.52, cy + h * 0.84], [cx, cy + h], [cx - w * 0.52, cy + h * 0.84], [cx - w * 0.9, cy + h * 0.46], [cx - w, cy - h * 0.05], [cx - w * 0.78, cy - h * 0.7]]);
  }
  function face(cx, cy, w, h, m, ears) {
    m = m || SKIN;
    if (ears !== false) {
      for (const s of [-1, 1]) {
        body(ell(cx + s * (w + 0.5), cy + 3, 4.5, 6), m);
        curve([[cx + s * (w + 0.5), cy], [cx + s * (w + 2), cy + 3], [cx + s * w, cy + 6]], m.c[2], 1);
      }
    }
    body(faceShape(cx, cy, w, h), m, { form: ell(cx - 2, cy - 4, w * 1.3, h * 1.3), bevel: 3, lift: 0.14 });
  }
  function eye(x, y, iris, shut) {
    const lash = "#3a1626";
    if (shut === 2) { curve([[x - 4, y + 2], [x, y - 2], [x + 4, y + 2]], lash, 2); return; }
    if (shut) { curve([[x - 4, y], [x, y + 3], [x + 4, y]], lash, 2); dot(x - 5, y - 1, lash); dot(x + 5, y - 1, lash); return; }
    disc(x, y + 0.5, 4, 4.5, "#fffaf4");
    disc(x, y + 1, 3, 4, iris[0]);
    disc(x, y + 2.5, 2.4, 2.4, iris[1]);
    disc(x, y + 4, 1.4, 0.8, iris[2]);
    disc(x, y + 0.5, 1.2, 2, "#1c0a1a");
    rect(x - 2, y - 2, 2, 3, "#ffffff"); dot(x + 2, y + 3, "#ffffff");
    curve([[x - 5, y - 2], [x - 2, y - 4.5], [x + 2, y - 4.5], [x + 5, y - 2]], lash, 2);
  }
  function brow(x, y, s, c) { curve([[x - 4 * s, y + 0.6], [x, y - 1.2], [x + 4 * s, y]], c, 2); }
  function blush(x, y) {
    for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) {
      if (i * i / 30 + j * j / 7 <= 1 && ((i + j * 2) % 3 === 0 || (Math.abs(i) < 3 && !(j & 1)))) dot(x + i, y + j, "#ff8a86");
    }
  }
  function smile(x, y, w) {
    curve([[x - w, y - 1.5], [x - w * 0.5, y + 1], [x, y + 1.7], [x + w * 0.5, y + 1], [x + w, y - 1.5]], "#8a2c3c", 2);
    seg(x - 2, y + 4, x + 2, y + 4, "#f09a80", 1);
  }
  function grin(x, y, w, h) {
    const p = spline([[x - w, y], [x - w * 0.3, y - 0.6], [x + w * 0.3, y - 0.6], [x + w, y], [x + w * 0.62, y + h * 0.72], [x, y + h], [x - w * 0.62, y + h * 0.72]], true, 5);
    for (let i = 0; i < p.length; i++) seg(p[i][0], p[i][1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], "#5a1428", 3);
    fill(p, "#8c2444");
    disc(x, y + h - 2, w * 0.5, Math.max(1, h * 0.22), "#ff7088");
    if (h > 4) rect(x - w * 0.66, y, Math.round(w * 1.32) + 1, 2, "#fffaf4");
  }
  function hand(x, y, s, m) {
    m = m || SKIN;
    body(ell(x, y, 6, 6.5), m, { lift: 0.04 });
    body(cap(x + s * 3, y - 3, x + s * 6.5, y + 1.5, 2.4, 2), m);
    seg(x - 2, y + 2, x - 2, y + 5, m.c[2], 1); seg(x + 1, y + 2, x + 1, y + 6, m.c[2], 1);
  }

  // ---- 効果と仕上げ ----
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const p = [];
    for (let k = -r; k <= r; k++) { p.push([x + k, y]); if (k) p.push([x, y + k]); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push([x + a, y + b]);
    for (const q of p) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + a, q[1] + b, mix(rgb(c), INK, 0.55));
    for (const q of p) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) <= r * 0.45 ? "#ffffff" : c);
  }
  function twinkle(t, start, x, y, r, c) {
    const a = (t - start + 48) % 48;
    if (a < 12) spark(x, y, r * Math.sin(Math.PI * (a + 0.7) / 12.4), c);
  }
  function render(t) {
    fb.fill(0); tg = fb;
    const fx = scene(t);
    for (let i = S + 1; i < N - S - 1; i++) {
      out[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S] ? INK : 0);
    }
    if (fx) { tg = out; fx(); tg = fb; }
    ctx.putImageData(img, 0, 0);
  }

  const ROCK = mat("1c1a2e 302c44 48445e 66627c 88869c aeadbc d6d6de", TX.stone, 0.45);
  const DARK = mat("141222 221f34 343048 4a4662 66627c 8a889c", TX.stone, 0.45);
  const MOSS = mat("0e2a18 184a20 2a6a22 448e26 6ab02c 9ccc3c d4ea6c", (x, y) => (noise(x * 0.6, y * 0.6) - 0.5) * 0.45, 0.6);
  const CORE = mat("6a3004 a85c04 e09406 ffc418 ffe458 fff6a8 ffffe4", null, 0.3);

  // 角ばった岩：面ごとに明暗を変えて切り子にする
  function rock(p, m, facets) {
    body(poly(p, 0.4), m || ROCK, { bevel: 6, lift: 0.01 });
    for (const [q, dl] of facets || []) tone(poly(q), dl);
  }
  function crack(p) {
    for (let i = 1; i < p.length; i++) {
      seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "#1c1a2e", 1);
      seg(p[i - 1][0] + 1, p[i - 1][1] + 1, p[i][0] + 1, p[i][1] + 1, "#aeadbc", 1);
    }
  }
  function moss(x, y, w, drips) {
    const p = [];
    for (let i = 0; i <= 8; i++) p.push([x - w + i * w / 4, y - 3 - Math.sin(i / 8 * Math.PI) * 4 - (i & 1) * 2]);
    for (let i = 8; i >= 0; i--) p.push([x - w + i * w / 4, y + 1 + (i & 1 ? drips[(i - 1) / 2] : 0)]);
    body(poly(p, 0.5), MOSS, { form: ell(x, y - 2, w * 1.2, 12), bevel: 2.5, lift: 0.06 });
    for (let i = 0; i < w; i += 3) { const px = x - w + 2 + i * 2, py = y - 4 - hash(i, x) * 3; dot(px, py, "#d4ea6c"); dot(px + 1, py + 1, "#9ccc3c"); }
  }
  function legs() {
    return layer("legs", () => {
      for (const s of [-1, 1]) {
        const x = v => 82 + s * v;
        rock([[x(8), 104], [x(28), 102], [x(32), 118], [x(26), 130], [x(10), 128], [x(5), 114]], DARK);
        rock([[x(9), 125], [x(32), 124], [x(40), 135], [x(41), 150], [x(5), 150], [x(5), 136]], ROCK, [[[[x(9), 125], [x(32), 124], [x(28), 133], [x(12), 134]], 1]]);
        crack([[x(16), 135], [x(19), 141], [x(16), 148]]); crack([[x(30), 138], [x(34), 148]]);
        moss(x(27), 127, 8, [3, 1, 4, 2]);
      }
    });
  }
  function chest() {
    return layer("chest", () => {
      rock([[64, 90], [100, 90], [103, 101], [94, 112], [82, 108], [70, 112], [61, 101]], DARK);
      rock([[47, 55], [65, 44], [100, 44], [118, 55], [116, 80], [102, 99], [62, 99], [48, 80]], ROCK, [[[[47, 55], [65, 44], [72, 62], [52, 74]], 1], [[[118, 55], [116, 80], [102, 99], [96, 74]], -1], [[[62, 99], [70, 84], [94, 84], [102, 99]], -1]]);
      crack([[55, 61], [63, 69], [59, 77], [66, 90]]);
      crack([[111, 63], [100, 72], [104, 82]]);
      crack([[76, 91], [80, 98]]); crack([[88, 49], [93, 57], [101, 58]]);
      body(poly([[82, 58], [97, 72], [82, 90], [67, 72]], 0.4), DARK, { bevel: 4, lift: -0.1 });
    });
  }
  function core(k) {
    return layer("core" + k, () => {
      body(poly([[82, 62], [93, 73], [82, 86], [71, 73]], 0.4), CORE, { bevel: 5, lift: k * 0.12 - 0.08 });
      fill([[82, 66], [82, 82], [75, 73]], ["#ffc418", "#ffe458", "#fff6a8"][k]);
      seg(82, 63, 82, 85, "#fff6a8", 1); rect(78, 69, 3, 3, "#ffffe4");
    });
  }
  function head() {
    return layer("hd", () => {
      rock([[60, 26], [70, 17], [94, 17], [106, 27], [104, 47], [92, 55], [72, 55], [61, 46]], ROCK, [[[[60, 26], [70, 17], [75, 30], [64, 34]], 1], [[[106, 27], [104, 47], [92, 55], [96, 34]], -1]]);
      rock([[58, 29], [72, 27], [82, 31], [92, 27], [107, 29], [105, 36], [92, 34], [82, 38], [72, 34], [59, 36]], ROCK);
      fill([[64, 36], [78, 37], [77, 44], [66, 43]], "#141222");
      fill([[86, 37], [100, 36], [98, 43], [87, 44]], "#141222");
      crack([[72, 49], [77, 47], [82, 50], [87, 47], [93, 49]]);
      crack([[96, 19], [92, 26]]);
      moss(75, 20, 17, [4, 2, 6, 3]);
      body(tube([[68, 16], [66, 12]], 1.2, 0.8), MOSS);
      for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) disc(66 + a, 12 + b, 2.2, 2.2, "#fafbff");
      disc(66, 12, 1.6, 1.6, "#ffc418");
    });
  }
  function shoulder(s) {
    return layer("sh" + s, () => {
      const x = v => 82 + s * v;
      rock([[x(30), 48], [x(45), 36], [x(61), 44], [x(66), 61], [x(52), 74], [x(34), 68]], ROCK, [[[[x(30), 48], [x(45), 36], [x(50), 52], [x(38), 56]], 1], [[[x(66), 61], [x(52), 74], [x(34), 68], [x(50), 60]], -1]]);
      crack([[x(52), 47], [x(46), 57], [x(50), 66]]);
      moss(x(47), 43, 13, [2, 5, 3, 4]);
    });
  }
  function fist(s) {
    return layer("fs" + s, () => {
      const x = v => 82 + s * v;
      rock([[x(46), 68], [x(61), 67], [x(63), 84], [x(50), 88], [x(43), 80]], DARK);
      rock([[x(43), 82], [x(62), 79], [x(73), 95], [x(72), 116], [x(58), 126], [x(40), 118], [x(36), 98]], ROCK, [[[[x(43), 82], [x(62), 79], [x(60), 94], [x(46), 96]], 1], [[[x(72), 116], [x(58), 126], [x(40), 118], [x(58), 110]], -1]]);
      crack([[x(66), 92], [x(57), 98], [x(60), 106]]);
      for (let i = 0; i < 3; i++) {
        const fx = x(43 + i * 9.4);
        body(poly([[fx - 4, 111 + i], [fx + 4, 111 + i], [fx + 4, 124 - i], [fx, 127 - i], [fx - 4, 124 - i]], 0.6), ROCK, { bevel: 3, lift: 0.04 });
      }
      moss(x(55), 82, 7, [3, 2, 4, 1]);
    });
  }
  function scene(t) {
    const u = t % 24;
    const lift = Math.round(12 * pulse(u, 2, 12, 16, 19));
    const b = u >= 19 && u < 22 ? 2 : lift > 6 ? -1 : 0;
    const g = Math.round(1 + wave(t, 24));
    put(legs());
    put(chest(), 0, b);
    put(core(g), 0, b);
    put(head(), 0, b);
    const blink = t === 45 || t === 46;
    for (const s of [-1, 1]) {
      const x = 82 + s * 11, y = 40 + b;
      if (blink) { seg(x - 4, y, x + 4, y, "#a85c04", 2); continue; }
      disc(x, y, 4.6, 3, g > 0 ? "#ffc418" : "#e09406");
      disc(x, y - 0.5, 3, 2, "#ffe458");
      rect(x - 2, y - 2, 2, 2, "#ffffe4");
      dot(x - 6, y, "#a85c04"); dot(x + 6, y, "#a85c04");
    }
    for (const s of [-1, 1]) {
      put(fist(s), -s * 2, b - lift);
      put(shoulder(s), 0, b - Math.round(lift * 0.35));
    }
    return () => {
      if (u >= 19 && u < 23) {
        const k = u - 19;
        for (const [x, d] of [[24, -1], [46, 1], [118, -1], [140, 1]]) {
          const px = x + d * k * 1.8;
          disc(px, 147 - k * 1.6, 5 - k, 3.6 - k * 0.7, "#c8bcb0"); disc(px - 1, 146 - k * 1.6, 2.6 - k * 0.5, 1.8 - k * 0.3, "#eee6dc");
          rect(px + d * 4, 142 - k * 3, 3, 3, "#66627c");
        }
      }
      for (let i = 0; i < 3; i++) {
        const v = (t + i * 16) % 48, x = 82 + Math.sin(v * 0.3 + i * 2.1) * (14 + i * 3), y = 76 - v * 0.6;
        if (v < 14) spark(x, y, v < 4 || v > 9 ? 1 : 2, "#ffc418");
      }
      twinkle(t, 6, 22, 31, 4, "#d4ea6c");
      twinkle(t, 30, 142, 28, 4, "#d4ea6c");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mon_stone_golem_moss_hi;
},
function(){
const mon_red_imp_wing_hi = (() => {
  // 赤い小悪魔　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N);
  const DF = new Float32Array(N), MK = new Uint8Array(N), LV = new Uint8Array(N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const layers = new Map(), hexes = {}, nv = [0, 0, 1];
  let tg = fb, lastM = null;

  function rgb(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    let v = 0xff000000;
    for (let s = 0; s < 24; s += 8) v |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
    return v >>> 0;
  }
  const INK = rgb("#22112a");
  // 材質：暗い順の色帯・質感・網掛けの強さ
  function mat(list, tex, dith) {
    const c = list.split(" ").map(s => rgb("#" + s));
    return { c, tex: tex || null, ink: mix(c[0], rgb("#160a20"), 0.45), dith: dith === undefined ? 0.3 : dith };
  }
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
  const TX = {
    cloth: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08 + (((x + y) & 3) === 0 ? -0.04 : 0),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.025 : -0.035) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.07,
    hair: (x, y) => (noise(x * 0.8 + y * 0.16, y * 0.08) - 0.5) * 0.36,
    metal: (x, y) => { const k = Math.sin((x * 0.8 + y * 0.55) * 0.36); return k > 0.84 ? 0.2 : k < -0.72 ? -0.13 : 0; },
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.08 : 0),
    wood: (x, y) => { const w = x * 0.9 + noise(x * 0.1, y * 0.06) * 9; return ((w % 4) + 4) % 4 < 1 ? -0.14 : (noise(x * 0.6, y * 0.1) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.28 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.05 ? -0.17 : 0),
    fur: (x, y) => (noise(x * 0.7, y * 0.32) - 0.5) * 0.26 + (hash(x, y >> 1) > 0.9 ? 0.09 : 0),
    skin: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.035,
    bone: (x, y) => (noise(x * 0.22, y * 0.3) - 0.5) * 0.14 + (hash(x, y) < 0.035 ? -0.16 : 0)
  };

  // ---- 図形（距離と面の向き） ----
  function ell(cx, cy, rx, ry, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    return {
      box: [cx - R, cy - R, cx + R, cy + R],
      d(x, y) {
        const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
        const k0 = Math.sqrt((u / rx) * (u / rx) + (v / ry) * (v / ry));
        if (k0 < 0.02) return -Math.min(rx, ry);
        const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
        return k0 * (k0 - 1) / k1;
      },
      n(x, y, o) {
        const dx = x - cx, dy = y - cy;
        let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u * ca - v * sa; o[1] = u * sa + v * ca; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function tube(pts, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const n = pts.length - 1, R = Math.max(r0, r1);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let bd = 0, bx = 0, by = 0, br = 1;
    function near(x, y) {
      bd = 1e9;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cx = a[0] + dx * t, cy = a[1] + dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r;
        if (d < bd) { bd = d; bx = cx; by = cy; br = r; }
      }
    }
    return {
      box: [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R],
      d(x, y) { near(x, y); return bd; },
      n(x, y, o) {
        near(x, y);
        let u = (x - bx) / br, v = (y - by) / br;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u; o[1] = v; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function cap(x0, y0, x1, y1, r0, r1) { return tube([[x0, y0], [x1, y1]], r0, r1); }
  function poly(p, round) {
    const r = round || 0, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return {
      box: [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r],
      // 行ごとに交点を求めてまとめて塗る
      raster() {
        const top = Math.max(1, Math.ceil(Math.min(...ys))), end = Math.min(S - 2, Math.floor(Math.max(...ys)));
        for (let y = top; y <= end; y++) {
          const hit = [], sy = y + 0.01;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            if ((p[i][1] <= sy) !== (p[j][1] <= sy)) hit.push(p[i][0] + (sy - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
          }
          hit.sort((a, b) => a - b);
          for (let k = 0; k + 1 < hit.length; k += 2) {
            const a = Math.max(1, Math.ceil(hit[k] - r - 0.2)), b = Math.min(S - 2, Math.floor(hit[k + 1] + r + 0.2));
            if (b >= a) MK.fill(1, y * S + a, y * S + b + 1);
          }
        }
      },
      d(x, y) {
        let d = 1e9, s = 1;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
          let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = wx - ex * t, qy = wy - ey * t, q = qx * qx + qy * qy;
          if (q < d) d = q;
          const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return s * Math.sqrt(d) - r;
      }
    };
  }
  function spline(p, closed, steps) {
    const q = [], n = p.length, k = steps || 5;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function blob(p) { return poly(spline(p, true, 4)); }
  function uni(...list) {
    const best = (x, y) => { let s = list[0], m = 1e9; for (const h of list) { const d = h.d(x, y); if (d < m) { m = d; s = h; } } return [m, s]; };
    return {
      box: [Math.min(...list.map(h => h.box[0])), Math.min(...list.map(h => h.box[1])), Math.max(...list.map(h => h.box[2])), Math.max(...list.map(h => h.box[3]))],
      d: (x, y) => best(x, y)[0],
      n: list.every(h => h.n) ? (x, y, o) => best(x, y)[1].n(x, y, o) : null
    };
  }

  // ---- 立体の塗り ----
  function scan(sh, pad, fn) {
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - pad), y0 = Math.max(1, Math.floor(b[1]) - pad);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + pad), y1 = Math.min(S - 2, Math.ceil(b[3]) + pad);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * S + x0; x <= x1; x++, i++) fn(i, x, y);
  }
  // 塗った範囲の縁からの深さ（2回なぞる近似）
  function depth(sh) {
    scan(sh, 2, i => { DF[i] = MK[i] ? 99 : 0; });
    scan(sh, 2, i => { if (MK[i]) DF[i] = Math.min(DF[i], DF[i - 1] + 1, DF[i - S] + 1, DF[i - S - 1] + 1.41, DF[i - S + 1] + 1.41); });
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - 2), y0 = Math.max(1, Math.floor(b[1]) - 2);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + 2), y1 = Math.min(S - 2, Math.ceil(b[3]) + 2);
    for (let y = y1; y >= y0; y--) {
      for (let x = x1, i = y * S + x1; x >= x0; x--, i--) {
        if (MK[i]) DF[i] = Math.min(DF[i], DF[i + 1] + 1, DF[i + S] + 1, DF[i + S + 1] + 1.41, DF[i + S - 1] + 1.41);
      }
    }
    scan(sh, 2, i => { DF[i] = 0.5 - DF[i]; });
  }
  function body(sh, m, o) {
    o = o || {};
    lastM = m;
    MK.fill(0);
    if (sh.raster) {
      sh.raster();
      depth(sh);
    } else scan(sh, 2, (i, x, y) => { const d = sh.d(x, y); DF[i] = d; if (d <= 0.2) MK[i] = 1; });
    const form = o.form || (sh.n ? sh : null);
    const bevel = o.bevel !== undefined ? o.bevel : form ? 0 : 5;
    const lift = o.lift || 0, n = m.c.length;
    scan(sh, 0, (i, x, y) => {
      if (!MK[i]) return;
      if (form) form.n(x, y, nv); else { nv[0] = 0; nv[1] = 0; nv[2] = 1; }
      let nx = nv[0], ny = nv[1], nz = nv[2];
      if (bevel && -DF[i] < bevel) {
        const t = Math.min(1, 1 + DF[i] / bevel), gx = DF[i + 1] - DF[i - 1], gy = DF[i + S] - DF[i - S], g = Math.sqrt(gx * gx + gy * gy) || 1;
        nx += gx / g * t * 0.95; ny += gy / g * t * 0.95; nz *= 1 - t * 0.4;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= len; ny /= len; nz /= len;
      }
      let v = 0.11 + 0.75 * Math.max(0, -0.46 * nx - 0.62 * ny + 0.64 * nz) + lift;
      if (nx * 0.66 + ny * 0.75 > 0.7) v += 0.17;
      if (m.tex) v += m.tex(x, y);
      let k = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.dith);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      LV[i] = k; tg[i] = m.c[k];
    });
    if (o.line !== 0) {
      const ink = o.ink ? rgb(o.ink) : m.ink;
      scan(sh, 1, i => { if (!MK[i] && (MK[i - 1] || MK[i + 1] || MK[i - S] || MK[i + S])) tg[i] = ink; });
    }
  }
  // 直前に塗った面の上だけに陰影や模様を足す
  function tone(sh, dl) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      const k = Math.max(0, Math.min(lastM.c.length - 1, LV[i] + dl));
      LV[i] = k; tg[i] = lastM.c[k];
    });
  }
  function tint(sh, m) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      tg[i] = m.c[Math.round(LV[i] * (m.c.length - 1) / (lastM.c.length - 1))];
    });
  }
  function fold(p, w, dl) { tone(tube(spline(p, false, 3), w, w * 0.35), dl); }

  // ---- 部品の保存と重ね合わせ ----
  function layer(key, fn) {
    let L = layers.get(key);
    if (L) return L;
    lay.fill(0);
    const prev = tg;
    tg = lay; fn(); tg = prev;
    const p = [], c = [], s = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        if (lay[i]) { p.push(i); c.push(lay[i]); } else if (y > 3 && x > 3 && lay[i - 3 * S - 1]) s.push(i);
      }
    }
    L = { p: Int32Array.from(p), c: Uint32Array.from(c), s: Int32Array.from(s) };
    layers.set(key, L);
    return L;
  }
  function put(L, dx, dy, wx, wy, cast) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    function at(i) {
      const x = i % S, y = (i - x) / S;
      const X = x + dx + (wx ? Math.round(wx(y)) : 0), Y = y + dy + (wy ? Math.round(wy(x)) : 0);
      return X > 1 && Y > 1 && X < S - 2 && Y < S - 2 ? Y * S + X : -1;
    }
    if (cast !== false) {
      for (let k = 0; k < L.s.length; k++) {
        const j = at(L.s[k]);
        if (j >= 0 && tg[j]) { const c = tg[j]; tg[j] = (c - ((c >>> 2) & 0x00003f3f) - ((c >>> 3) & 0x001f0000)) >>> 0; }
      }
    }
    if (wx || wy) {
      for (let k = 0; k < L.p.length; k++) { const j = at(L.p[k]); if (j >= 0) tg[j] = L.c[k]; }
    } else {
      const d = dy * S + dx;
      for (let k = 0; k < L.p.length; k++) tg[L.p[k] + d] = L.c[k];
    }
  }

  // ---- 細部の直接描画 ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tg[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (k <= 2) rect(Math.round(x - (k - 1) / 2), Math.round(y - (k - 1) / 2), k, k, c);
      else disc(x, y, (k - 1) / 2, (k - 1) / 2, c);
    }
  }
  function curve(p, c, w) {
    const q = spline(p, false, 8);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fill(p, c) {
    const sh = poly(p);
    scan(sh, 0, (i, x, y) => { if (sh.d(x, y) <= 0.2) tg[i] = rgb(c); });
  }

  // ---- 顔と手 ----
  const SKIN = mat("7e3446 b05a58 d98068 efa582 ffc59e ffdcbc ffeed8", TX.skin, 0.22);
  function faceShape(cx, cy, w, h) {
    return blob([[cx, cy - h], [cx + w * 0.78, cy - h * 0.7], [cx + w, cy - h * 0.05], [cx + w * 0.9, cy + h * 0.46], [cx + w * 0.52, cy + h * 0.84], [cx, cy + h], [cx - w * 0.52, cy + h * 0.84], [cx - w * 0.9, cy + h * 0.46], [cx - w, cy - h * 0.05], [cx - w * 0.78, cy - h * 0.7]]);
  }
  function face(cx, cy, w, h, m, ears) {
    m = m || SKIN;
    if (ears !== false) {
      for (const s of [-1, 1]) {
        body(ell(cx + s * (w + 0.5), cy + 3, 4.5, 6), m);
        curve([[cx + s * (w + 0.5), cy], [cx + s * (w + 2), cy + 3], [cx + s * w, cy + 6]], m.c[2], 1);
      }
    }
    body(faceShape(cx, cy, w, h), m, { form: ell(cx - 2, cy - 4, w * 1.3, h * 1.3), bevel: 3, lift: 0.14 });
  }
  function eye(x, y, iris, shut) {
    const lash = "#3a1626";
    if (shut === 2) { curve([[x - 4, y + 2], [x, y - 2], [x + 4, y + 2]], lash, 2); return; }
    if (shut) { curve([[x - 4, y], [x, y + 3], [x + 4, y]], lash, 2); dot(x - 5, y - 1, lash); dot(x + 5, y - 1, lash); return; }
    disc(x, y + 0.5, 4, 4.5, "#fffaf4");
    disc(x, y + 1, 3, 4, iris[0]);
    disc(x, y + 2.5, 2.4, 2.4, iris[1]);
    disc(x, y + 4, 1.4, 0.8, iris[2]);
    disc(x, y + 0.5, 1.2, 2, "#1c0a1a");
    rect(x - 2, y - 2, 2, 3, "#ffffff"); dot(x + 2, y + 3, "#ffffff");
    curve([[x - 5, y - 2], [x - 2, y - 4.5], [x + 2, y - 4.5], [x + 5, y - 2]], lash, 2);
  }
  function brow(x, y, s, c) { curve([[x - 4 * s, y + 0.6], [x, y - 1.2], [x + 4 * s, y]], c, 2); }
  function blush(x, y) {
    for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) {
      if (i * i / 30 + j * j / 7 <= 1 && ((i + j * 2) % 3 === 0 || (Math.abs(i) < 3 && !(j & 1)))) dot(x + i, y + j, "#ff8a86");
    }
  }
  function smile(x, y, w) {
    curve([[x - w, y - 1.5], [x - w * 0.5, y + 1], [x, y + 1.7], [x + w * 0.5, y + 1], [x + w, y - 1.5]], "#8a2c3c", 2);
    seg(x - 2, y + 4, x + 2, y + 4, "#f09a80", 1);
  }
  function grin(x, y, w, h) {
    const p = spline([[x - w, y], [x - w * 0.3, y - 0.6], [x + w * 0.3, y - 0.6], [x + w, y], [x + w * 0.62, y + h * 0.72], [x, y + h], [x - w * 0.62, y + h * 0.72]], true, 5);
    for (let i = 0; i < p.length; i++) seg(p[i][0], p[i][1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], "#5a1428", 3);
    fill(p, "#8c2444");
    disc(x, y + h - 2, w * 0.5, Math.max(1, h * 0.22), "#ff7088");
    if (h > 4) rect(x - w * 0.66, y, Math.round(w * 1.32) + 1, 2, "#fffaf4");
  }
  function hand(x, y, s, m) {
    m = m || SKIN;
    body(ell(x, y, 6, 6.5), m, { lift: 0.04 });
    body(cap(x + s * 3, y - 3, x + s * 6.5, y + 1.5, 2.4, 2), m);
    seg(x - 2, y + 2, x - 2, y + 5, m.c[2], 1); seg(x + 1, y + 2, x + 1, y + 6, m.c[2], 1);
  }

  // ---- 効果と仕上げ ----
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const p = [];
    for (let k = -r; k <= r; k++) { p.push([x + k, y]); if (k) p.push([x, y + k]); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push([x + a, y + b]);
    for (const q of p) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + a, q[1] + b, mix(rgb(c), INK, 0.55));
    for (const q of p) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) <= r * 0.45 ? "#ffffff" : c);
  }
  function twinkle(t, start, x, y, r, c) {
    const a = (t - start + 48) % 48;
    if (a < 12) spark(x, y, r * Math.sin(Math.PI * (a + 0.7) / 12.4), c);
  }
  function render(t) {
    fb.fill(0); tg = fb;
    const fx = scene(t);
    for (let i = S + 1; i < N - S - 1; i++) {
      out[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S] ? INK : 0);
    }
    if (fx) { tg = out; fx(); tg = fb; }
    ctx.putImageData(img, 0, 0);
  }

  const HIDE = mat("3c0618 66081e 940e22 c21c26 e8382c ff6438 ffa060", TX.skin, 0.28);
  const BELLY = mat("8a2a28 b44a30 da7040 f89a58 ffc07c ffe0ac", TX.skin);
  const MEMB = mat("100620 1e0c38 2e1454 421e70 5a2c8c 7a42aa 9e64c8", TX.leather);
  const RIB = mat("2a0a30 48104a 6c1a5c 902870 b83c80 e05c98", null);
  const HORN = mat("5c4454 8c7270 bca690 e0ceae f6eacc fffaea", (x, y) => ((y + (x >> 1)) % 5 === 0 ? -0.14 : 0));

  function wing(s, n) {
    return layer("wg" + s + "_" + n, () => {
      const l = n / 3, x = v => 82 + s * v, y = (v, m) => v - l * m;
      const elbow = [x(38), y(72, 14)], tip = [x(68), y(58, 24)];
      const f1 = [x(62), y(94, 18)], f2 = [x(44), y(108, 11)];
      body(poly([[x(12), 88], [x(24), y(76, 7)], elbow, [x(54), y(62, 20)], tip, [x(67), y(77, 21)], f1, [x(53), y(91, 15)], [x(50), y(96, 14)], f2, [x(33), y(101, 7)], [x(27), y(108, 5)], [x(14), 106]], 0.5), MEMB, { form: ell(x(36), y(86, 10), 46, 44), bevel: 3, lift: 0.05 });
      for (const f of [f1, f2]) {
        fold([elbow, [(elbow[0] + f[0]) / 2 - s * 2, (elbow[1] + f[1]) / 2 + 3], [f[0] - s * 7, f[1] - 3]], 2.4, -1);
        body(tube(spline([elbow, [(elbow[0] + f[0]) / 2 + s * 4, (elbow[1] + f[1]) / 2 - 4], f], false, 5), 2.2, 0.8), RIB, { line: 0 });
      }
      body(tube([[x(12), 88], [x(25), y(75, 8)], elbow], 4, 3), RIB);
      body(tube(spline([elbow, [x(53), y(61, 20)], tip], false, 5), 3, 1.2), RIB);
      body(poly([[x(36), y(70, 14)], [x(36), y(59, 16)], [x(43), y(70, 15)]], 0.5), HORN, { bevel: 1.5 });
    });
  }
  function tail(k) {
    return layer("tl" + k, () => {
      const s = (k - 3) * 2.6, ex = 134 + s, ey = 92 - Math.abs(s) * 0.3;
      body(tube(spline([[90, 122], [106, 140], [128, 144], [143 + s * 0.5, 128], [138 + s * 0.7, 110], [ex, ey + 6]], false, 6), 4.6, 2.6), HIDE);
      body(poly([[ex - 1, ey - 16], [ex + 11, ey + 3], [ex + 4, ey + 1], [ex, ey + 9], [ex - 4, ey + 1], [ex - 11, ey + 4]], 0.5), HIDE, { bevel: 4, lift: 0.04 });
      seg(ex - 1, ey - 12, ex, ey + 2, "#ff6438", 1);
    });
  }
  function torso() {
    return layer("bd", () => {
      for (const s of [-1, 1]) {
        body(tube([[82 + s * 10, 116], [82 + s * 20, 128], [82 + s * 14, 138]], 7.6, 5), HIDE);
        body(poly([[82 + s * 8, 135], [82 + s * 19, 135], [82 + s * 23, 147], [82 + s * 18, 145], [82 + s * 14, 149], [82 + s * 11, 145], [82 + s * 6, 147]], 0.8), MEMB, { bevel: 3, lift: 0.18 });
      }
      body(poly(spline([[70, 90], [94, 90], [103, 106], [101, 119], [92, 128], [72, 128], [63, 119], [61, 106]], true, 5)), HIDE, { form: ell(80, 108, 24, 24), bevel: 4 });
      body(ell(82, 113, 13, 13), BELLY, { line: 0, lift: 0.02 });
      for (const y of [108, 114, 120]) curve([[72, y - 1], [82, y + 1.5], [92, y - 1]], "#b44a30", 1);
      dot(82, 123, "#8a2a28");
    });
  }
  function head() {
    return layer("hd", () => {
      for (const s of [-1, 1]) {
        const x = v => 82 + s * v;
        body(tube(spline([[x(16), 48], [x(27), 37], [x(30), 24], [x(25), 13]], false, 6), 7, 0.8), HORN);
        for (const u of [39, 31, 23]) seg(x(u < 25 ? 24 : u < 33 ? 23 : 19), u - 2, x(u < 25 ? 32 : u < 33 ? 34 : 30), u + 1, "#8c7270", 1);
        body(poly(spline([[x(25), 57], [x(38), 52], [x(52), 45], [x(46), 58], [x(48), 63], [x(36), 68], [x(25), 74]], true, 4)), HIDE, { bevel: 4 });
        body(poly([[x(29), 60], [x(45), 51], [x(39), 62], [x(30), 68]], 0.6), BELLY, { bevel: 2.5, line: 0, lift: -0.05 });
      }
      body(poly(spline([[82, 34], [100, 38], [110, 52], [110, 68], [101, 82], [89, 91], [82, 94], [75, 91], [63, 82], [54, 68], [54, 52], [64, 38]], true, 5)), HIDE, { form: ell(80, 61, 33, 35), bevel: 4, lift: 0.02 });
      body(poly([[76, 37], [82, 24], [84, 33], [91, 28], [87, 39], [82, 44]], 0.5), MEMB, { bevel: 2.5, lift: 0.1 });
      disc(68, 44, 5, 3, "#ff6438"); disc(66, 43, 2.4, 1.4, "#ffa060");
      body(ell(82, 70, 3.4, 2.8), HIDE, { line: 0, lift: 0.1 });
      dot(80, 71, "#3c0618"); dot(84, 71, "#3c0618");
    });
  }
  function hands(k) {
    return layer("hn" + k, () => {
      body(tube([[68, 98], [55, 108], [50, 118]], 5.6, 4), HIDE);
      body(ell(49, 120, 6, 6), HIDE, { lift: 0.04 });
      for (let i = -1; i <= 1; i++) body(cap(48 + i * 3.6, 123, 47 + i * 4.6, 128, 2, 0.7), HIDE, { line: 1, lift: 0.04 });
      const y = 92 - k * 2;
      body(tube([[96, 98], [112, 106], [117, y + 4]], 5.6, 4), HIDE);
      body(ell(118, y, 6.4, 6.4), HIDE, { lift: 0.06 });
      body(cap(120, y - 3, 123, y - 16, 2.8, 1.4), HIDE, { lift: 0.1 });
      body(cap(123, y - 16, 124, y - 20, 1.6, 0.4), HORN);
      for (let i = 0; i < 3; i++) seg(113, y - 2 + i * 3, 119, y - 1 + i * 3, "#66081e", 1);
    });
  }
  function scene(t) {
    const fy = Math.round(4 * wave(t, 24)), f = wave(t, 12), n = Math.round(f * 3);
    put(wing(-1, n), 0, fy); put(wing(1, n), 0, fy);
    put(tail(Math.round(3 + 3 * wave(t, 24, 1))), 0, fy);
    put(torso(), 0, fy);
    put(head(), 0, fy);
    const blink = t === 26 || t === 27;
    for (const s of [-1, 1]) {
      const x = 82 + s * 13, y = 61 + fy;
      if (blink) { seg(x - 8, y - s * 2, x + 8, y + s * 2, "#3c0618", 2); continue; }
      const sh = [[x - 8, y + s * 4], [x + 8, y - s * 4], [x + 7, y + 4], [x + 3, y + 7], [x - 3, y + 7], [x - 7, y + 4]];
      fill(sh.map(p => [x + (p[0] - x) * 1.18, y + 1 + (p[1] - y - 1) * 1.18]), "#3c0618");
      fill(sh, "#ffc418");
      disc(x, y + 2, 5, 3.6, "#ffee60");
      disc(x - s * 1.4, y + 2, 1.6, 4, "#1c0a1a");
      rect(x - s - 4, y, 2, 2, "#ffffff");
      seg(x - s * 10, y - 9, x + s * 10, y + s * 0 - 3, "#3c0618", 3);
    }
    grin(82, 76 + fy, 15, 10);
    for (const [x, h] of [[72, 5], [92, 5], [77, 3], [87, 3]]) fill([[x - 2, 78 + fy], [x + 2, 78 + fy], [x, 78 + fy + h]], "#fffaf4");
    blush(63, 74 + fy); blush(101, 74 + fy);
    put(hands(Math.round(1 + wave(t, 16))), 0, fy);
    return () => {
      disc(82, 153, 24 - fy * 1.5, 1.8, "#b4bcd8");
      const u = t % 24;
      if (u >= 4 && u < 18) spark(124, 68 - Math.round(wave(t, 16)) * 2 + fy - (u - 4) * 0.5, 4 * Math.sin((u - 4) / 14 * Math.PI) + 0.6, "#ff8a3c");
      twinkle(t, 12, 40, 34, 4, "#ffa060");
      twinkle(t, 34, 124, 31, 4, "#d080ff");
      twinkle(t, 44, 30, 132, 3, "#ffa060");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mon_red_imp_wing_hi;
},
function(){
const mon_skeleton_archer_hi = (() => {
  // 骸骨の弓兵　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N);
  const DF = new Float32Array(N), MK = new Uint8Array(N), LV = new Uint8Array(N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const layers = new Map(), hexes = {}, nv = [0, 0, 1];
  let tg = fb, lastM = null;

  function rgb(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    let v = 0xff000000;
    for (let s = 0; s < 24; s += 8) v |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
    return v >>> 0;
  }
  const INK = rgb("#22112a");
  // 材質：暗い順の色帯・質感・網掛けの強さ
  function mat(list, tex, dith) {
    const c = list.split(" ").map(s => rgb("#" + s));
    return { c, tex: tex || null, ink: mix(c[0], rgb("#160a20"), 0.45), dith: dith === undefined ? 0.3 : dith };
  }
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
  const TX = {
    cloth: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08 + (((x + y) & 3) === 0 ? -0.04 : 0),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.025 : -0.035) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.07,
    hair: (x, y) => (noise(x * 0.8 + y * 0.16, y * 0.08) - 0.5) * 0.36,
    metal: (x, y) => { const k = Math.sin((x * 0.8 + y * 0.55) * 0.36); return k > 0.84 ? 0.2 : k < -0.72 ? -0.13 : 0; },
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.08 : 0),
    wood: (x, y) => { const w = x * 0.9 + noise(x * 0.1, y * 0.06) * 9; return ((w % 4) + 4) % 4 < 1 ? -0.14 : (noise(x * 0.6, y * 0.1) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.28 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.05 ? -0.17 : 0),
    fur: (x, y) => (noise(x * 0.7, y * 0.32) - 0.5) * 0.26 + (hash(x, y >> 1) > 0.9 ? 0.09 : 0),
    skin: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.035,
    bone: (x, y) => (noise(x * 0.22, y * 0.3) - 0.5) * 0.14 + (hash(x, y) < 0.035 ? -0.16 : 0)
  };

  // ---- 図形（距離と面の向き） ----
  function ell(cx, cy, rx, ry, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    return {
      box: [cx - R, cy - R, cx + R, cy + R],
      d(x, y) {
        const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
        const k0 = Math.sqrt((u / rx) * (u / rx) + (v / ry) * (v / ry));
        if (k0 < 0.02) return -Math.min(rx, ry);
        const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
        return k0 * (k0 - 1) / k1;
      },
      n(x, y, o) {
        const dx = x - cx, dy = y - cy;
        let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u * ca - v * sa; o[1] = u * sa + v * ca; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function tube(pts, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const n = pts.length - 1, R = Math.max(r0, r1);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let bd = 0, bx = 0, by = 0, br = 1;
    function near(x, y) {
      bd = 1e9;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cx = a[0] + dx * t, cy = a[1] + dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r;
        if (d < bd) { bd = d; bx = cx; by = cy; br = r; }
      }
    }
    return {
      box: [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R],
      d(x, y) { near(x, y); return bd; },
      n(x, y, o) {
        near(x, y);
        let u = (x - bx) / br, v = (y - by) / br;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u; o[1] = v; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function cap(x0, y0, x1, y1, r0, r1) { return tube([[x0, y0], [x1, y1]], r0, r1); }
  function poly(p, round) {
    const r = round || 0, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return {
      box: [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r],
      // 行ごとに交点を求めてまとめて塗る
      raster() {
        const top = Math.max(1, Math.ceil(Math.min(...ys))), end = Math.min(S - 2, Math.floor(Math.max(...ys)));
        for (let y = top; y <= end; y++) {
          const hit = [], sy = y + 0.01;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            if ((p[i][1] <= sy) !== (p[j][1] <= sy)) hit.push(p[i][0] + (sy - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
          }
          hit.sort((a, b) => a - b);
          for (let k = 0; k + 1 < hit.length; k += 2) {
            const a = Math.max(1, Math.ceil(hit[k] - r - 0.2)), b = Math.min(S - 2, Math.floor(hit[k + 1] + r + 0.2));
            if (b >= a) MK.fill(1, y * S + a, y * S + b + 1);
          }
        }
      },
      d(x, y) {
        let d = 1e9, s = 1;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
          let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = wx - ex * t, qy = wy - ey * t, q = qx * qx + qy * qy;
          if (q < d) d = q;
          const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return s * Math.sqrt(d) - r;
      }
    };
  }
  function spline(p, closed, steps) {
    const q = [], n = p.length, k = steps || 5;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function blob(p) { return poly(spline(p, true, 4)); }
  function uni(...list) {
    const best = (x, y) => { let s = list[0], m = 1e9; for (const h of list) { const d = h.d(x, y); if (d < m) { m = d; s = h; } } return [m, s]; };
    return {
      box: [Math.min(...list.map(h => h.box[0])), Math.min(...list.map(h => h.box[1])), Math.max(...list.map(h => h.box[2])), Math.max(...list.map(h => h.box[3]))],
      d: (x, y) => best(x, y)[0],
      n: list.every(h => h.n) ? (x, y, o) => best(x, y)[1].n(x, y, o) : null
    };
  }

  // ---- 立体の塗り ----
  function scan(sh, pad, fn) {
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - pad), y0 = Math.max(1, Math.floor(b[1]) - pad);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + pad), y1 = Math.min(S - 2, Math.ceil(b[3]) + pad);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * S + x0; x <= x1; x++, i++) fn(i, x, y);
  }
  // 塗った範囲の縁からの深さ（2回なぞる近似）
  function depth(sh) {
    scan(sh, 2, i => { DF[i] = MK[i] ? 99 : 0; });
    scan(sh, 2, i => { if (MK[i]) DF[i] = Math.min(DF[i], DF[i - 1] + 1, DF[i - S] + 1, DF[i - S - 1] + 1.41, DF[i - S + 1] + 1.41); });
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - 2), y0 = Math.max(1, Math.floor(b[1]) - 2);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + 2), y1 = Math.min(S - 2, Math.ceil(b[3]) + 2);
    for (let y = y1; y >= y0; y--) {
      for (let x = x1, i = y * S + x1; x >= x0; x--, i--) {
        if (MK[i]) DF[i] = Math.min(DF[i], DF[i + 1] + 1, DF[i + S] + 1, DF[i + S + 1] + 1.41, DF[i + S - 1] + 1.41);
      }
    }
    scan(sh, 2, i => { DF[i] = 0.5 - DF[i]; });
  }
  function body(sh, m, o) {
    o = o || {};
    lastM = m;
    MK.fill(0);
    if (sh.raster) {
      sh.raster();
      depth(sh);
    } else scan(sh, 2, (i, x, y) => { const d = sh.d(x, y); DF[i] = d; if (d <= 0.2) MK[i] = 1; });
    const form = o.form || (sh.n ? sh : null);
    const bevel = o.bevel !== undefined ? o.bevel : form ? 0 : 5;
    const lift = o.lift || 0, n = m.c.length;
    scan(sh, 0, (i, x, y) => {
      if (!MK[i]) return;
      if (form) form.n(x, y, nv); else { nv[0] = 0; nv[1] = 0; nv[2] = 1; }
      let nx = nv[0], ny = nv[1], nz = nv[2];
      if (bevel && -DF[i] < bevel) {
        const t = Math.min(1, 1 + DF[i] / bevel), gx = DF[i + 1] - DF[i - 1], gy = DF[i + S] - DF[i - S], g = Math.sqrt(gx * gx + gy * gy) || 1;
        nx += gx / g * t * 0.95; ny += gy / g * t * 0.95; nz *= 1 - t * 0.4;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= len; ny /= len; nz /= len;
      }
      let v = 0.11 + 0.75 * Math.max(0, -0.46 * nx - 0.62 * ny + 0.64 * nz) + lift;
      if (nx * 0.66 + ny * 0.75 > 0.7) v += 0.17;
      if (m.tex) v += m.tex(x, y);
      let k = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.dith);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      LV[i] = k; tg[i] = m.c[k];
    });
    if (o.line !== 0) {
      const ink = o.ink ? rgb(o.ink) : m.ink;
      scan(sh, 1, i => { if (!MK[i] && (MK[i - 1] || MK[i + 1] || MK[i - S] || MK[i + S])) tg[i] = ink; });
    }
  }
  // 直前に塗った面の上だけに陰影や模様を足す
  function tone(sh, dl) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      const k = Math.max(0, Math.min(lastM.c.length - 1, LV[i] + dl));
      LV[i] = k; tg[i] = lastM.c[k];
    });
  }
  function tint(sh, m) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      tg[i] = m.c[Math.round(LV[i] * (m.c.length - 1) / (lastM.c.length - 1))];
    });
  }
  function fold(p, w, dl) { tone(tube(spline(p, false, 3), w, w * 0.35), dl); }

  // ---- 部品の保存と重ね合わせ ----
  function layer(key, fn) {
    let L = layers.get(key);
    if (L) return L;
    lay.fill(0);
    const prev = tg;
    tg = lay; fn(); tg = prev;
    const p = [], c = [], s = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        if (lay[i]) { p.push(i); c.push(lay[i]); } else if (y > 3 && x > 3 && lay[i - 3 * S - 1]) s.push(i);
      }
    }
    L = { p: Int32Array.from(p), c: Uint32Array.from(c), s: Int32Array.from(s) };
    layers.set(key, L);
    return L;
  }
  function put(L, dx, dy, wx, wy, cast) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    function at(i) {
      const x = i % S, y = (i - x) / S;
      const X = x + dx + (wx ? Math.round(wx(y)) : 0), Y = y + dy + (wy ? Math.round(wy(x)) : 0);
      return X > 1 && Y > 1 && X < S - 2 && Y < S - 2 ? Y * S + X : -1;
    }
    if (cast !== false) {
      for (let k = 0; k < L.s.length; k++) {
        const j = at(L.s[k]);
        if (j >= 0 && tg[j]) { const c = tg[j]; tg[j] = (c - ((c >>> 2) & 0x00003f3f) - ((c >>> 3) & 0x001f0000)) >>> 0; }
      }
    }
    if (wx || wy) {
      for (let k = 0; k < L.p.length; k++) { const j = at(L.p[k]); if (j >= 0) tg[j] = L.c[k]; }
    } else {
      const d = dy * S + dx;
      for (let k = 0; k < L.p.length; k++) tg[L.p[k] + d] = L.c[k];
    }
  }

  // ---- 細部の直接描画 ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tg[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (k <= 2) rect(Math.round(x - (k - 1) / 2), Math.round(y - (k - 1) / 2), k, k, c);
      else disc(x, y, (k - 1) / 2, (k - 1) / 2, c);
    }
  }
  function curve(p, c, w) {
    const q = spline(p, false, 8);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fill(p, c) {
    const sh = poly(p);
    scan(sh, 0, (i, x, y) => { if (sh.d(x, y) <= 0.2) tg[i] = rgb(c); });
  }

  // ---- 顔と手 ----
  const SKIN = mat("7e3446 b05a58 d98068 efa582 ffc59e ffdcbc ffeed8", TX.skin, 0.22);
  function faceShape(cx, cy, w, h) {
    return blob([[cx, cy - h], [cx + w * 0.78, cy - h * 0.7], [cx + w, cy - h * 0.05], [cx + w * 0.9, cy + h * 0.46], [cx + w * 0.52, cy + h * 0.84], [cx, cy + h], [cx - w * 0.52, cy + h * 0.84], [cx - w * 0.9, cy + h * 0.46], [cx - w, cy - h * 0.05], [cx - w * 0.78, cy - h * 0.7]]);
  }
  function face(cx, cy, w, h, m, ears) {
    m = m || SKIN;
    if (ears !== false) {
      for (const s of [-1, 1]) {
        body(ell(cx + s * (w + 0.5), cy + 3, 4.5, 6), m);
        curve([[cx + s * (w + 0.5), cy], [cx + s * (w + 2), cy + 3], [cx + s * w, cy + 6]], m.c[2], 1);
      }
    }
    body(faceShape(cx, cy, w, h), m, { form: ell(cx - 2, cy - 4, w * 1.3, h * 1.3), bevel: 3, lift: 0.14 });
  }
  function eye(x, y, iris, shut) {
    const lash = "#3a1626";
    if (shut === 2) { curve([[x - 4, y + 2], [x, y - 2], [x + 4, y + 2]], lash, 2); return; }
    if (shut) { curve([[x - 4, y], [x, y + 3], [x + 4, y]], lash, 2); dot(x - 5, y - 1, lash); dot(x + 5, y - 1, lash); return; }
    disc(x, y + 0.5, 4, 4.5, "#fffaf4");
    disc(x, y + 1, 3, 4, iris[0]);
    disc(x, y + 2.5, 2.4, 2.4, iris[1]);
    disc(x, y + 4, 1.4, 0.8, iris[2]);
    disc(x, y + 0.5, 1.2, 2, "#1c0a1a");
    rect(x - 2, y - 2, 2, 3, "#ffffff"); dot(x + 2, y + 3, "#ffffff");
    curve([[x - 5, y - 2], [x - 2, y - 4.5], [x + 2, y - 4.5], [x + 5, y - 2]], lash, 2);
  }
  function brow(x, y, s, c) { curve([[x - 4 * s, y + 0.6], [x, y - 1.2], [x + 4 * s, y]], c, 2); }
  function blush(x, y) {
    for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) {
      if (i * i / 30 + j * j / 7 <= 1 && ((i + j * 2) % 3 === 0 || (Math.abs(i) < 3 && !(j & 1)))) dot(x + i, y + j, "#ff8a86");
    }
  }
  function smile(x, y, w) {
    curve([[x - w, y - 1.5], [x - w * 0.5, y + 1], [x, y + 1.7], [x + w * 0.5, y + 1], [x + w, y - 1.5]], "#8a2c3c", 2);
    seg(x - 2, y + 4, x + 2, y + 4, "#f09a80", 1);
  }
  function grin(x, y, w, h) {
    const p = spline([[x - w, y], [x - w * 0.3, y - 0.6], [x + w * 0.3, y - 0.6], [x + w, y], [x + w * 0.62, y + h * 0.72], [x, y + h], [x - w * 0.62, y + h * 0.72]], true, 5);
    for (let i = 0; i < p.length; i++) seg(p[i][0], p[i][1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], "#5a1428", 3);
    fill(p, "#8c2444");
    disc(x, y + h - 2, w * 0.5, Math.max(1, h * 0.22), "#ff7088");
    if (h > 4) rect(x - w * 0.66, y, Math.round(w * 1.32) + 1, 2, "#fffaf4");
  }
  function hand(x, y, s, m) {
    m = m || SKIN;
    body(ell(x, y, 6, 6.5), m, { lift: 0.04 });
    body(cap(x + s * 3, y - 3, x + s * 6.5, y + 1.5, 2.4, 2), m);
    seg(x - 2, y + 2, x - 2, y + 5, m.c[2], 1); seg(x + 1, y + 2, x + 1, y + 6, m.c[2], 1);
  }

  // ---- 効果と仕上げ ----
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const p = [];
    for (let k = -r; k <= r; k++) { p.push([x + k, y]); if (k) p.push([x, y + k]); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push([x + a, y + b]);
    for (const q of p) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + a, q[1] + b, mix(rgb(c), INK, 0.55));
    for (const q of p) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) <= r * 0.45 ? "#ffffff" : c);
  }
  function twinkle(t, start, x, y, r, c) {
    const a = (t - start + 48) % 48;
    if (a < 12) spark(x, y, r * Math.sin(Math.PI * (a + 0.7) / 12.4), c);
  }
  function render(t) {
    fb.fill(0); tg = fb;
    const fx = scene(t);
    for (let i = S + 1; i < N - S - 1; i++) {
      out[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S] ? INK : 0);
    }
    if (fx) { tg = out; fx(); tg = fb; }
    ctx.putImageData(img, 0, 0);
  }

  const BONE = mat("4a3848 74606a a28e88 ccbca4 e8dcc0 f8f0da fffdf4", TX.bone, 0.3);
  const CAPE = mat("14061e 240a38 381254 501e72 6c2e90 8c46ac b06ac8", TX.weave);
  const WOOD = mat("241010 42201a 643420 8a4c28 b06c34 d29450", TX.wood);
  const LEATHER = mat("240e10 421c14 66301a 8a4622 b0622e d28844", TX.leather);
  const RED = mat("42071e 72102a a41c30 d02e38 f04c46 ff7a64", TX.fur);
  const STEEL = mat("272648 464a72 6b739c 95a1c4 c1cde4 e8f0fc ffffff", TX.metal);

  function bone(x0, y0, x1, y1, r) {
    const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * r * 0.7, ny = Math.cos(a) * r * 0.7;
    body(cap(x0, y0, x1, y1, r * 0.82, r * 0.82), BONE);
    for (const [x, y] of [[x0, y0], [x1, y1]]) body(uni(ell(x + nx, y + ny, r * 0.88, r * 0.88), ell(x - nx, y - ny, r * 0.88, r * 0.88)), BONE, { lift: 0.02 });
    seg(x0 + (x1 - x0) * 0.25, y0 + (y1 - y0) * 0.25, x0 + (x1 - x0) * 0.75, y0 + (y1 - y0) * 0.75, "#f8f0da", 1);
  }
  function quiver() {
    return layer("qv", () => {
      for (const [x, y, m] of [[25, 54, RED], [34, 49, CAPE], [44, 55, RED]]) {
        body(cap(x + 8, y + 28, x, y, 1.6, 1.6), WOOD);
        body(poly([[x - 4, y - 10], [x + 2, y - 4], [x + 5, y + 6], [x + 1, y + 4], [x - 3, y - 1]], 0.5), m, { bevel: 2, lift: 0.08 });
        seg(x - 2, y - 7, x + 3, y + 4, "#fffdf4", 1);
      }
      body(poly([[25, 74], [46, 68], [62, 111], [44, 118]], 2), LEATHER, { form: cap(35, 72, 53, 114, 13, 13), bevel: 2.5 });
      seg(27, 79, 47, 73, "#e8a41e", 3); seg(40, 109, 60, 102, "#e8a41e", 3);
      for (let i = 0; i < 4; i++) dot(35 + i * 4, 86 + i * 7, "#d28844");
    });
  }
  function cloak(k) {
    return layer("ck" + k, () => {
      const s = Math.sin(k / 6 * Math.PI * 2) * 3;
      body(poly([[50, 66], [86, 66], [84, 90], [88 + s * 0.4, 118], [80 + s, 112], [76 + s, 126], [68 + s * 0.6, 114], [60 + s, 130], [54 + s * 0.6, 116], [44 + s * 1.4, 126], [42 + s, 108], [34 + s * 1.6, 112], [42, 88]], 0.8), CAPE, { form: ell(62, 86, 34, 48), bevel: 4 });
      fold([[56, 76], [52, 96], [48 + s, 118]], 3, -2); fold([[68, 78], [68, 98], [66 + s, 120]], 3, -1); fold([[78, 78], [80, 96], [80 + s, 108]], 2, -2);
      fold([[52, 80], [46, 98], [43 + s, 108]], 1.2, 1);
    });
  }
  function legs() {
    return layer("legs", () => {
      bone(61, 108, 52, 125, 4.4); bone(52, 126, 50, 143, 3.6);
      bone(75, 108, 86, 124, 4.4); bone(86, 126, 89, 143, 3.6);
      for (const x of [50, 89]) {
        body(poly(spline([[x - 7, 141], [x + 5, 140], [x + 15, 145], [x + 17, 150], [x - 7, 150]], true, 4)), BONE, { form: ell(x + 4, 144, 13, 9), bevel: 2.5 });
        seg(x + 7, 145, x + 9, 150, "#74606a", 1); seg(x + 12, 146, x + 13, 150, "#74606a", 1);
      }
      body(poly(spline([[55, 101], [68, 104], [81, 101], [84, 108], [75, 115], [68, 110], [61, 115], [52, 108]], true, 4)), BONE, { form: ell(66, 104, 22, 14), bevel: 3 });
      disc(60, 108.5, 2.4, 2.4, "#4a3848"); disc(76, 108.5, 2.4, 2.4, "#4a3848");
    });
  }
  function ribs() {
    return layer("ribs", () => {
      fill([[55, 70], [81, 70], [80, 92], [72, 100], [64, 100], [56, 92]], "#1a0a22");
      for (let y = 92; y <= 102; y += 4.6) body(ell(68, y, 5, 2.8), BONE);
      for (let i = 0; i < 4; i++) {
        const y = 71 + i * 6.6, w = 17 - i * 1.6;
        for (const s of [-1, 1]) body(tube(spline([[68 + s * 2, y], [68 + s * w * 0.7, y - 0.6], [68 + s * w, y + 3.4], [68 + s * (w - 5), y + 6]], false, 5), 2.3, 1.5), BONE);
      }
      body(cap(68, 68, 68, 88, 3, 2.6), BONE);
      for (let y = 73; y < 88; y += 5) seg(66, y, 70, y, "#74606a", 1);
      body(tube([[50, 68], [68, 66], [86, 68]], 2.8), BONE);
    });
  }
  function scarf(k) {
    return layer("sf" + k, () => {
      const s = Math.sin(k / 6 * Math.PI * 2) * 3;
      body(poly([[50, 57], [58, 62], [47, 68 + s * 0.4], [32 + s * 0.6, 68 + s], [21 + s, 79 + s], [26 + s * 0.6, 68 + s], [19 + s, 66 + s * 1.4], [34, 58 + s * 0.6]], 0.8), CAPE, { bevel: 3, lift: 0.08 });
      body(poly(spline([[50, 59], [66, 63], [84, 59], [87, 66], [78, 72], [66, 74], [54, 72], [47, 66]], true, 5)), CAPE, { form: ell(64, 64, 26, 16), bevel: 3, lift: 0.1 });
      curve([[52, 66], [66, 69], [82, 65]], "#240a38", 2); curve([[54, 63], [66, 66], [80, 62]], "#b06ac8", 1);
    });
  }
  function skull() {
    return layer("skull", () => {
      body(poly(spline([[68, 15], [83, 18], [92, 28], [93, 40], [89, 48], [83, 50], [82, 57], [76, 60], [60, 60], [54, 56], [53, 48], [45, 42], [44, 30], [53, 19]], true, 5)), BONE, { form: ell(66, 36, 30, 29), bevel: 4, lift: 0.02 });
      for (const [x, rx] of [[60, 7.4], [80, 6.8]]) { disc(x, 38, rx + 1, 8.4, "#74606a"); disc(x, 38.5, rx, 7.4, "#2a1430"); disc(x, 39.5, rx - 2, 5, "#14081c"); }
      fill([[71, 46], [68, 51.5], [71, 50.5], [73, 52]], "#2a1430"); fill([[72, 46], [75, 51.5], [73, 52]], "#2a1430");
      curve([[57, 54], [68, 55.5], [81, 53.5]], "#4a3848", 2);
      for (let x = 61; x <= 78; x += 4) { seg(x, 52, x, 59, "#4a3848", 1); dot(x + 1, 53, "#fffdf4"); }
      curve([[58, 19], [62, 24], [59, 28], [63, 31]], "#74606a", 1); seg(62, 24, 66, 25, "#74606a", 1);
      curve([[47, 36], [49, 44], [54, 46]], "#a28e88", 1);
      disc(58, 23, 4.6, 2.4, "#fffdf4");
    });
  }
  // k：引き絞り 0〜7
  function bow(k) {
    return layer("bow" + k, () => {
      const d = k / 7, tip = 111 - 8 * d, nx = 96 - 26 * d, ny = 82;
      body(tube(spline([[tip, 34], [123, 41], [130 + d * 2, 62], [122, 82]], false, 6), 1.8, 4), WOOD);
      body(tube(spline([[122, 82], [130 + d * 2, 102], [123, 123], [tip, 130]], false, 6), 4, 1.8), WOOD);
      body(cap(tip, 34, tip - 5, 29, 1.8, 0.8), BONE);
      body(cap(tip, 130, tip - 5, 135, 1.8, 0.8), BONE);
      body(cap(122, 75, 122, 89, 4.6, 4.6), RED);
      for (let y = 77; y < 89; y += 3) seg(118, y, 126, y + 2, "#72102a", 1);
      seg(tip - 1, 34, nx, ny - 3, "#c1cde4", 1); seg(nx, ny - 3, tip - 1, 130, "#c1cde4", 1);
    });
  }
  // 矢は弓を持つ手の手前に重ねる
  function arrow(k) {
    return layer("aw" + k, () => {
      const nx = 96 - 26 * k / 7, ny = 78;
      body(cap(nx, ny, nx + 52, ny, 1.7, 1.7), WOOD, { lift: 0.14 });
      body(poly([[nx + 49, ny - 6.5], [nx + 63, ny], [nx + 49, ny + 6.5], [nx + 53, ny]], 0.4), STEEL, { bevel: 2.5, lift: 0.08 });
      for (const s of [-1, 1]) body(poly([[nx - 3, ny + s * 8], [nx + 7, ny + s * 8], [nx + 14, ny + s * 1.5], [nx + 4, ny + s * 1.5]], 0.4), RED, { bevel: 2 });
    });
  }
  function drawArm(k) {
    return layer("arm" + k, () => {
      const d = k / 7, nx = 96 - 26 * d, ex = 46 - 16 * d, ey = 92 - 4 * d;
      bone(52, 70, ex, ey, 3.8); bone(ex, ey, nx - 5, 86, 3.4);
      body(ell(nx - 1, 84, 4.6, 4.4), BONE);
      for (let i = 0; i < 3; i++) body(cap(nx - 1, 80 + i * 3.6, nx + 6, 79.6 + i * 3.8, 1.7, 1.4), BONE);
    });
  }
  function bowArm() {
    return layer("barm", () => {
      bone(85, 70, 100, 82, 3.8); bone(101, 82, 116, 82, 3.4);
      body(ell(121, 82, 5, 5.4), BONE);
      for (let i = 0; i < 4; i++) body(cap(120, 76 + i * 3.8, 128, 76.4 + i * 3.8, 1.8, 1.5), BONE);
    });
  }
  function scene(t) {
    const d = pulse(t, 4, 18, 36, 44), k = Math.round(d * 7);
    const rattle = t >= 18 && t < 36 && t % 4 < 2 ? 1 : 0;
    const b = t % 16 < 8 ? 0 : 1, c = Math.floor(t / 4) % 6;
    put(quiver(), 0, b);
    put(cloak(c), 0, b);
    put(legs());
    put(ribs(), 0, b);
    put(scarf(c), rattle, b);
    put(skull(), rattle, b - rattle);
    const hot = t >= 16 && t < 38;
    for (const x of [62, 81]) {
      const px = x + rattle, py = 39 + b - rattle;
      disc(px, py, 3.2, 3.2, hot ? "#d02e38" : "#72102a");
      disc(px, py, 2, 2, hot ? "#ff7a3c" : "#d02e38");
      rect(px - 1, py - 1, 2, 2, hot ? "#fff0a8" : "#ff7a3c");
    }
    put(bow(k), 0, b);
    put(bowArm(), 0, b);
    put(arrow(k), 0, b);
    put(drawArm(k), 0, b + rattle);
    return () => {
      const nx = 96 - 26 * k / 7;
      if (t >= 20 && t < 36) spark(nx + 62, 78 + b, 2 + 3 * Math.abs(wave(t, 16)), "#9fe0ff");
      if (rattle) { curve([[96, 24], [101, 31], [100, 39]], "#8c9ac8", 2); curve([[36, 22], [33, 30], [35, 38]], "#8c9ac8", 2); }
      twinkle(t, 40, 112, 24, 4, "#d080ff");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mon_skeleton_archer_hi;
},
function(){
const mon_mummy_bandage_hi = (() => {
  // 包帯ミイラ　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N);
  const DF = new Float32Array(N), MK = new Uint8Array(N), LV = new Uint8Array(N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const layers = new Map(), hexes = {}, nv = [0, 0, 1];
  let tg = fb, lastM = null;

  function rgb(h) {
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    let v = 0xff000000;
    for (let s = 0; s < 24; s += 8) v |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
    return v >>> 0;
  }
  const INK = rgb("#22112a");
  // 材質：暗い順の色帯・質感・網掛けの強さ
  function mat(list, tex, dith) {
    const c = list.split(" ").map(s => rgb("#" + s));
    return { c, tex: tex || null, ink: mix(c[0], rgb("#160a20"), 0.45), dith: dith === undefined ? 0.3 : dith };
  }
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
  const TX = {
    cloth: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08 + (((x + y) & 3) === 0 ? -0.04 : 0),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.025 : -0.035) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.07,
    hair: (x, y) => (noise(x * 0.8 + y * 0.16, y * 0.08) - 0.5) * 0.36,
    metal: (x, y) => { const k = Math.sin((x * 0.8 + y * 0.55) * 0.36); return k > 0.84 ? 0.2 : k < -0.72 ? -0.13 : 0; },
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.08 : 0),
    wood: (x, y) => { const w = x * 0.9 + noise(x * 0.1, y * 0.06) * 9; return ((w % 4) + 4) % 4 < 1 ? -0.14 : (noise(x * 0.6, y * 0.1) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.28 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.05 ? -0.17 : 0),
    fur: (x, y) => (noise(x * 0.7, y * 0.32) - 0.5) * 0.26 + (hash(x, y >> 1) > 0.9 ? 0.09 : 0),
    skin: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.035,
    bone: (x, y) => (noise(x * 0.22, y * 0.3) - 0.5) * 0.14 + (hash(x, y) < 0.035 ? -0.16 : 0)
  };

  // ---- 図形（距離と面の向き） ----
  function ell(cx, cy, rx, ry, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    return {
      box: [cx - R, cy - R, cx + R, cy + R],
      d(x, y) {
        const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
        const k0 = Math.sqrt((u / rx) * (u / rx) + (v / ry) * (v / ry));
        if (k0 < 0.02) return -Math.min(rx, ry);
        const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
        return k0 * (k0 - 1) / k1;
      },
      n(x, y, o) {
        const dx = x - cx, dy = y - cy;
        let u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u * ca - v * sa; o[1] = u * sa + v * ca; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function tube(pts, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const n = pts.length - 1, R = Math.max(r0, r1);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let bd = 0, bx = 0, by = 0, br = 1;
    function near(x, y) {
      bd = 1e9;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cx = a[0] + dx * t, cy = a[1] + dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r;
        if (d < bd) { bd = d; bx = cx; by = cy; br = r; }
      }
    }
    return {
      box: [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R],
      d(x, y) { near(x, y); return bd; },
      n(x, y, o) {
        near(x, y);
        let u = (x - bx) / br, v = (y - by) / br;
        const q = u * u + v * v;
        if (q > 0.97) { const s = Math.sqrt(0.97 / q); u *= s; v *= s; }
        o[0] = u; o[1] = v; o[2] = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      }
    };
  }
  function cap(x0, y0, x1, y1, r0, r1) { return tube([[x0, y0], [x1, y1]], r0, r1); }
  function poly(p, round) {
    const r = round || 0, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return {
      box: [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r],
      // 行ごとに交点を求めてまとめて塗る
      raster() {
        const top = Math.max(1, Math.ceil(Math.min(...ys))), end = Math.min(S - 2, Math.floor(Math.max(...ys)));
        for (let y = top; y <= end; y++) {
          const hit = [], sy = y + 0.01;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            if ((p[i][1] <= sy) !== (p[j][1] <= sy)) hit.push(p[i][0] + (sy - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
          }
          hit.sort((a, b) => a - b);
          for (let k = 0; k + 1 < hit.length; k += 2) {
            const a = Math.max(1, Math.ceil(hit[k] - r - 0.2)), b = Math.min(S - 2, Math.floor(hit[k + 1] + r + 0.2));
            if (b >= a) MK.fill(1, y * S + a, y * S + b + 1);
          }
        }
      },
      d(x, y) {
        let d = 1e9, s = 1;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
          let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = wx - ex * t, qy = wy - ey * t, q = qx * qx + qy * qy;
          if (q < d) d = q;
          const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return s * Math.sqrt(d) - r;
      }
    };
  }
  function spline(p, closed, steps) {
    const q = [], n = p.length, k = steps || 5;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function blob(p) { return poly(spline(p, true, 4)); }
  function uni(...list) {
    const best = (x, y) => { let s = list[0], m = 1e9; for (const h of list) { const d = h.d(x, y); if (d < m) { m = d; s = h; } } return [m, s]; };
    return {
      box: [Math.min(...list.map(h => h.box[0])), Math.min(...list.map(h => h.box[1])), Math.max(...list.map(h => h.box[2])), Math.max(...list.map(h => h.box[3]))],
      d: (x, y) => best(x, y)[0],
      n: list.every(h => h.n) ? (x, y, o) => best(x, y)[1].n(x, y, o) : null
    };
  }

  // ---- 立体の塗り ----
  function scan(sh, pad, fn) {
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - pad), y0 = Math.max(1, Math.floor(b[1]) - pad);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + pad), y1 = Math.min(S - 2, Math.ceil(b[3]) + pad);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * S + x0; x <= x1; x++, i++) fn(i, x, y);
  }
  // 塗った範囲の縁からの深さ（2回なぞる近似）
  function depth(sh) {
    scan(sh, 2, i => { DF[i] = MK[i] ? 99 : 0; });
    scan(sh, 2, i => { if (MK[i]) DF[i] = Math.min(DF[i], DF[i - 1] + 1, DF[i - S] + 1, DF[i - S - 1] + 1.41, DF[i - S + 1] + 1.41); });
    const b = sh.box;
    const x0 = Math.max(1, Math.floor(b[0]) - 2), y0 = Math.max(1, Math.floor(b[1]) - 2);
    const x1 = Math.min(S - 2, Math.ceil(b[2]) + 2), y1 = Math.min(S - 2, Math.ceil(b[3]) + 2);
    for (let y = y1; y >= y0; y--) {
      for (let x = x1, i = y * S + x1; x >= x0; x--, i--) {
        if (MK[i]) DF[i] = Math.min(DF[i], DF[i + 1] + 1, DF[i + S] + 1, DF[i + S + 1] + 1.41, DF[i + S - 1] + 1.41);
      }
    }
    scan(sh, 2, i => { DF[i] = 0.5 - DF[i]; });
  }
  function body(sh, m, o) {
    o = o || {};
    lastM = m;
    MK.fill(0);
    if (sh.raster) {
      sh.raster();
      depth(sh);
    } else scan(sh, 2, (i, x, y) => { const d = sh.d(x, y); DF[i] = d; if (d <= 0.2) MK[i] = 1; });
    const form = o.form || (sh.n ? sh : null);
    const bevel = o.bevel !== undefined ? o.bevel : form ? 0 : 5;
    const lift = o.lift || 0, n = m.c.length;
    scan(sh, 0, (i, x, y) => {
      if (!MK[i]) return;
      if (form) form.n(x, y, nv); else { nv[0] = 0; nv[1] = 0; nv[2] = 1; }
      let nx = nv[0], ny = nv[1], nz = nv[2];
      if (bevel && -DF[i] < bevel) {
        const t = Math.min(1, 1 + DF[i] / bevel), gx = DF[i + 1] - DF[i - 1], gy = DF[i + S] - DF[i - S], g = Math.sqrt(gx * gx + gy * gy) || 1;
        nx += gx / g * t * 0.95; ny += gy / g * t * 0.95; nz *= 1 - t * 0.4;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= len; ny /= len; nz /= len;
      }
      let v = 0.11 + 0.75 * Math.max(0, -0.46 * nx - 0.62 * ny + 0.64 * nz) + lift;
      if (nx * 0.66 + ny * 0.75 > 0.7) v += 0.17;
      if (m.tex) v += m.tex(x, y);
      let k = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * m.dith);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      LV[i] = k; tg[i] = m.c[k];
    });
    if (o.line !== 0) {
      const ink = o.ink ? rgb(o.ink) : m.ink;
      scan(sh, 1, i => { if (!MK[i] && (MK[i - 1] || MK[i + 1] || MK[i - S] || MK[i + S])) tg[i] = ink; });
    }
  }
  // 直前に塗った面の上だけに陰影や模様を足す
  function tone(sh, dl) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      const k = Math.max(0, Math.min(lastM.c.length - 1, LV[i] + dl));
      LV[i] = k; tg[i] = lastM.c[k];
    });
  }
  function tint(sh, m) {
    scan(sh, 1, (i, x, y) => {
      if (!MK[i] || sh.d(x, y) > 0.2) return;
      tg[i] = m.c[Math.round(LV[i] * (m.c.length - 1) / (lastM.c.length - 1))];
    });
  }
  function fold(p, w, dl) { tone(tube(spline(p, false, 3), w, w * 0.35), dl); }

  // ---- 部品の保存と重ね合わせ ----
  function layer(key, fn) {
    let L = layers.get(key);
    if (L) return L;
    lay.fill(0);
    const prev = tg;
    tg = lay; fn(); tg = prev;
    const p = [], c = [], s = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        if (lay[i]) { p.push(i); c.push(lay[i]); } else if (y > 3 && x > 3 && lay[i - 3 * S - 1]) s.push(i);
      }
    }
    L = { p: Int32Array.from(p), c: Uint32Array.from(c), s: Int32Array.from(s) };
    layers.set(key, L);
    return L;
  }
  function put(L, dx, dy, wx, wy, cast) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    function at(i) {
      const x = i % S, y = (i - x) / S;
      const X = x + dx + (wx ? Math.round(wx(y)) : 0), Y = y + dy + (wy ? Math.round(wy(x)) : 0);
      return X > 1 && Y > 1 && X < S - 2 && Y < S - 2 ? Y * S + X : -1;
    }
    if (cast !== false) {
      for (let k = 0; k < L.s.length; k++) {
        const j = at(L.s[k]);
        if (j >= 0 && tg[j]) { const c = tg[j]; tg[j] = (c - ((c >>> 2) & 0x00003f3f) - ((c >>> 3) & 0x001f0000)) >>> 0; }
      }
    }
    if (wx || wy) {
      for (let k = 0; k < L.p.length; k++) { const j = at(L.p[k]); if (j >= 0) tg[j] = L.c[k]; }
    } else {
      const d = dy * S + dx;
      for (let k = 0; k < L.p.length; k++) tg[L.p[k] + d] = L.c[k];
    }
  }

  // ---- 細部の直接描画 ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tg[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (k <= 2) rect(Math.round(x - (k - 1) / 2), Math.round(y - (k - 1) / 2), k, k, c);
      else disc(x, y, (k - 1) / 2, (k - 1) / 2, c);
    }
  }
  function curve(p, c, w) {
    const q = spline(p, false, 8);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  function fill(p, c) {
    const sh = poly(p);
    scan(sh, 0, (i, x, y) => { if (sh.d(x, y) <= 0.2) tg[i] = rgb(c); });
  }

  // ---- 顔と手 ----
  const SKIN = mat("7e3446 b05a58 d98068 efa582 ffc59e ffdcbc ffeed8", TX.skin, 0.22);
  function faceShape(cx, cy, w, h) {
    return blob([[cx, cy - h], [cx + w * 0.78, cy - h * 0.7], [cx + w, cy - h * 0.05], [cx + w * 0.9, cy + h * 0.46], [cx + w * 0.52, cy + h * 0.84], [cx, cy + h], [cx - w * 0.52, cy + h * 0.84], [cx - w * 0.9, cy + h * 0.46], [cx - w, cy - h * 0.05], [cx - w * 0.78, cy - h * 0.7]]);
  }
  function face(cx, cy, w, h, m, ears) {
    m = m || SKIN;
    if (ears !== false) {
      for (const s of [-1, 1]) {
        body(ell(cx + s * (w + 0.5), cy + 3, 4.5, 6), m);
        curve([[cx + s * (w + 0.5), cy], [cx + s * (w + 2), cy + 3], [cx + s * w, cy + 6]], m.c[2], 1);
      }
    }
    body(faceShape(cx, cy, w, h), m, { form: ell(cx - 2, cy - 4, w * 1.3, h * 1.3), bevel: 3, lift: 0.14 });
  }
  function eye(x, y, iris, shut) {
    const lash = "#3a1626";
    if (shut === 2) { curve([[x - 4, y + 2], [x, y - 2], [x + 4, y + 2]], lash, 2); return; }
    if (shut) { curve([[x - 4, y], [x, y + 3], [x + 4, y]], lash, 2); dot(x - 5, y - 1, lash); dot(x + 5, y - 1, lash); return; }
    disc(x, y + 0.5, 4, 4.5, "#fffaf4");
    disc(x, y + 1, 3, 4, iris[0]);
    disc(x, y + 2.5, 2.4, 2.4, iris[1]);
    disc(x, y + 4, 1.4, 0.8, iris[2]);
    disc(x, y + 0.5, 1.2, 2, "#1c0a1a");
    rect(x - 2, y - 2, 2, 3, "#ffffff"); dot(x + 2, y + 3, "#ffffff");
    curve([[x - 5, y - 2], [x - 2, y - 4.5], [x + 2, y - 4.5], [x + 5, y - 2]], lash, 2);
  }
  function brow(x, y, s, c) { curve([[x - 4 * s, y + 0.6], [x, y - 1.2], [x + 4 * s, y]], c, 2); }
  function blush(x, y) {
    for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) {
      if (i * i / 30 + j * j / 7 <= 1 && ((i + j * 2) % 3 === 0 || (Math.abs(i) < 3 && !(j & 1)))) dot(x + i, y + j, "#ff8a86");
    }
  }
  function smile(x, y, w) {
    curve([[x - w, y - 1.5], [x - w * 0.5, y + 1], [x, y + 1.7], [x + w * 0.5, y + 1], [x + w, y - 1.5]], "#8a2c3c", 2);
    seg(x - 2, y + 4, x + 2, y + 4, "#f09a80", 1);
  }
  function grin(x, y, w, h) {
    const p = spline([[x - w, y], [x - w * 0.3, y - 0.6], [x + w * 0.3, y - 0.6], [x + w, y], [x + w * 0.62, y + h * 0.72], [x, y + h], [x - w * 0.62, y + h * 0.72]], true, 5);
    for (let i = 0; i < p.length; i++) seg(p[i][0], p[i][1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], "#5a1428", 3);
    fill(p, "#8c2444");
    disc(x, y + h - 2, w * 0.5, Math.max(1, h * 0.22), "#ff7088");
    if (h > 4) rect(x - w * 0.66, y, Math.round(w * 1.32) + 1, 2, "#fffaf4");
  }
  function hand(x, y, s, m) {
    m = m || SKIN;
    body(ell(x, y, 6, 6.5), m, { lift: 0.04 });
    body(cap(x + s * 3, y - 3, x + s * 6.5, y + 1.5, 2.4, 2), m);
    seg(x - 2, y + 2, x - 2, y + 5, m.c[2], 1); seg(x + 1, y + 2, x + 1, y + 6, m.c[2], 1);
  }

  // ---- 効果と仕上げ ----
  function wave(t, p, ph) { return Math.sin(t / p * Math.PI * 2 + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const p = [];
    for (let k = -r; k <= r; k++) { p.push([x + k, y]); if (k) p.push([x, y + k]); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push([x + a, y + b]);
    for (const q of p) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + a, q[1] + b, mix(rgb(c), INK, 0.55));
    for (const q of p) dot(q[0], q[1], Math.abs(q[0] - x) + Math.abs(q[1] - y) <= r * 0.45 ? "#ffffff" : c);
  }
  function twinkle(t, start, x, y, r, c) {
    const a = (t - start + 48) % 48;
    if (a < 12) spark(x, y, r * Math.sin(Math.PI * (a + 0.7) / 12.4), c);
  }
  function render(t) {
    fb.fill(0); tg = fb;
    const fx = scene(t);
    for (let i = S + 1; i < N - S - 1; i++) {
      out[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S] ? INK : 0);
    }
    if (fx) { tg = out; fx(); tg = fb; }
    ctx.putImageData(img, 0, 0);
  }

  const LINEN = mat("4c3428 745640 9e7e58 c4a676 e0ca9a f4e6be fffade", (x, y) => (noise(x * 0.14, y * 0.8) - 0.5) * 0.17 + (hash(x, y) < 0.03 ? -0.12 : 0), 0.35);
  const AGED = mat("3a2820 5c4232 82664a a8895e c6aa7a e0caa0 f4e6be", (x, y) => (noise(x * 0.14, y * 0.8) - 0.5) * 0.2, 0.35);
  const CUFF = mat("5a2810 8a4812 bc7414 e8a41e ffd03a ffea76 fff9cc", TX.metal);

  // 直前の面に斜めの巻き目を入れる
  function wraps(list) {
    for (const [x0, y0, x1, y1] of list) {
      tone(tube([[x0, y0], [x1, y1]], 1.1, 1.1), -2);
      tone(tube([[x0, y0 - 2], [x1, y1 - 2]], 0.8, 0.8), 1);
      tone(tube([[x0, y0 + 2], [x1, y1 + 2]], 0.8, 0.8), -1);
    }
  }
  function leg(s) {
    return layer("leg" + s, () => {
      const x = 82 + s * 14;
      body(tube([[82 + s * 10, 102], [x, 124], [x + s * 1, 142]], 10, 8), LINEN);
      wraps([[x - 14, 108, x + 12, 113 + s * 3], [x - 13, 118 - s * 2, x + 13, 115], [x - 13, 124, x + 13, 129], [x - 12, 137, x + 12, 132]]);
      body(poly(spline([[x - 9, 138], [x + 8, 137], [x + 13 + s * 2, 144], [x + 12 + s * 2, 150], [x - 11 + s * 2, 150], [x - 11, 143]], true, 4)), LINEN, { form: ell(x + s, 143, 14, 11), bevel: 3 });
      wraps([[x - 14, 143, x + 15, 140], [x - 14, 147, x + 16, 148]]);
      body(cap(x - 7, 136, x + 8, 135, 2.6, 2.6), AGED);
    });
  }
  function torso() {
    return layer("torso", () => {
      body(poly(spline([[68, 64], [96, 64], [107, 74], [102, 92], [102, 110], [82, 115], [62, 110], [62, 92], [57, 74]], true, 4)), LINEN, { form: ell(78, 84, 30, 36), bevel: 5 });
      wraps([[54, 74, 110, 84], [54, 86, 110, 73], [55, 90, 108, 95], [56, 103, 108, 92], [58, 103, 106, 110], [60, 114, 102, 101]]);
      body(poly([[70, 86], [79, 89], [72, 96], [66, 93]], 0.5), AGED, { bevel: 2, lift: -0.3 });
      body(tube([[60, 72], [82, 88], [104, 101]], 3, 3), LINEN, { lift: 0.06 });
      body(poly([[63, 105], [101, 105], [102, 110], [62, 110]], 0.5), CUFF, { form: ell(78, 105, 26, 8), bevel: 1.5 });
      disc(82, 108, 4.6, 5, "#bc7414"); disc(82, 108, 3, 3.4, "#1a70d4"); dot(81, 106, "#c0f6ff"); dot(81, 107, "#70dcff");
    });
  }
  function head() {
    return layer("hd", () => {
      body(poly(spline([[82, 14], [98, 17], [108, 29], [109, 45], [103, 59], [93, 67], [82, 69], [71, 67], [61, 59], [55, 45], [56, 29], [66, 17]], true, 5)), LINEN, { form: ell(79, 39, 32, 33), bevel: 4, lift: 0.02 });
      wraps([[53, 25, 111, 18], [54, 31, 108, 27], [56, 55, 110, 50], [58, 57, 106, 63], [64, 68, 102, 60], [66, 16, 100, 22]]);
      fill(spline([[57, 33], [70, 35], [86, 32], [108, 30], [108, 46], [96, 48], [80, 45], [66, 49], [56, 46]], true, 4), "#1a0e1c");
      body(tube(spline([[108, 27], [92, 32], [76, 35], [56, 32]], false, 5), 3.2, 3), LINEN, { lift: 0.04 });
      body(tube(spline([[55, 49], [72, 49], [90, 46], [110, 45]], false, 5), 3.4, 3.4), LINEN);
      body(tube([[96, 30], [102, 47], [103, 56]], 2.6, 2.6), LINEN, { lift: 0.06 });
      body(cap(62, 63, 76, 57, 2.6, 2.6), AGED);
    });
  }
  // 垂れた包帯。k：揺れの形
  function strip(key, x, y, len, ph, k) {
    return layer(key + k, () => {
      const pts = [];
      for (let i = 0; i <= 6; i++) pts.push([x + Math.sin(i * 0.9 - k / 8 * Math.PI * 2 + ph) * Math.min(1, i / 3) * 3.6, y + i * len / 6]);
      body(tube(spline(pts, false, 4), 3, 2.6), LINEN, { lift: 0.02 });
      const e = pts[6];
      seg(e[0] - 2, e[1] + 1, e[0] - 3, e[1] + 5, "#9e7e58", 1); seg(e[0] + 1, e[1] + 1, e[0] + 2, e[1] + 4, "#c4a676", 1);
      for (let i = 2; i < 6; i += 2) seg(pts[i][0] - 2, pts[i][1], pts[i][0] + 2, pts[i][1] - 1, "#745640", 1);
    });
  }
  function arm(s) {
    return layer("arm" + s, () => {
      const x = v => 82 + s * v;
      body(tube([[x(22), 74], [x(38), 86], [x(48), 91]], 8.6, 7), LINEN);
      wraps([[x(26), 66, x(20), 86], [x(34), 72, x(28), 94], [x(43), 77, x(38), 98], [x(52), 82, x(46), 101]]);
      body(cap(x(47), 89, x(54), 90, 7.4, 7.4), AGED);
      body(ell(x(59), 94, 8, 8), LINEN);
      for (let i = 0; i < 4; i++) body(cap(x(53 + i * 4), 97, x(53.5 + i * 4.6), 108 - Math.abs(i - 1.5) * 2, 2.3, 1.9), LINEN, { lift: 0.02 });
      seg(x(52), 92, x(66), 96, "#745640", 1); seg(x(52), 88, x(66), 92, "#9e7e58", 1);
      for (let i = 0; i < 4; i++) seg(x(51 + i * 4.4), 102, x(55 + i * 4.4), 101, "#745640", 1);
    });
  }
  function scene(t) {
    const s = wave(t, 24), sway = Math.round(2.4 * s);
    const L = Math.max(0, Math.round(6 * s)), R = Math.max(0, Math.round(-6 * s));
    const b = Math.abs(s) > 0.75 ? -1 : 0, k = Math.floor(t / 3) % 8;
    put(leg(-1), 0, -L); put(leg(1), 0, -R);
    put(strip("bk", 104, 101, 26, 2, k), sway, b);
    put(torso(), sway, b);
    put(arm(-1), sway, b + Math.round(2 * wave(t, 24)));
    put(arm(1), sway, b - Math.round(2 * wave(t, 24)));
    put(head(), sway, b);
    const blink = t === 44 || t === 45, hot = wave(t, 16) > 0;
    for (const d of [-1, 1]) {
      const x = 80 + d * 13 + sway, y = 40.5 + b;
      if (blink) { seg(x - 5, y, x + 5, y, "#a85c04", 2); continue; }
      disc(x, y, 7.6, 6, "#4a2808");
      disc(x, y, 5.6, 5, "#e09406");
      disc(x, y - 0.5, 4.2, 3.8, hot ? "#ffee60" : "#ffc418");
      disc(x - d, y, 1.4, 3, "#6a3004");
      rect(x - 3, y - 3, 2, 2, "#ffffff");
    }
    put(strip("hd", 58, 47, 34, 0, k), sway, b);
    put(strip("al", 40, 92, 30, 3.4, k), sway, b + Math.round(2 * wave(t, 24)));
    put(strip("ar", 122, 92, 28, 1.2, k), sway, b - Math.round(2 * wave(t, 24)));
    return () => {
      if (L >= 4) { disc(52, 148, 3.4, 2, "#d8c498"); disc(46, 150, 1.6, 1.2, "#d8c498"); }
      if (R >= 4) { disc(112, 148, 3.4, 2, "#d8c498"); disc(118, 150, 1.6, 1.2, "#d8c498"); }
      for (let i = 0; i < 3; i++) {
        const u = (t + i * 16) % 48;
        if (u < 24) { const x = 24 + i * 58 + wave(u, 12) * 3, y = 62 - u * 1.2 + (i === 1 ? -44 + u : 0); if (i !== 1) spark(x, y, u < 5 || u > 18 ? 1 : 3, "#ffc418"); }
      }
      twinkle(t, 8, 122, 24, 5, "#ffe66a");
      twinkle(t, 30, 38, 28, 4, "#ffe66a");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mon_mummy_bandage_hi;
}
]);
