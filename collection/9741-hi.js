window.pixelBatch("9741-hi",[
function(){
const char_hero_swordsman_hi = (() => {
  // 青い勇者　12fps・48コマ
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

  const HAIR = mat("0f1040 1b2272 2939a2 3b57ca 5884ec 8ab8ff cbe6ff", TX.hair);
  const PLATE = mat("131746 1d2a70 2a43a0 3a64ce 5890ec 92c4ff e0f4ff", TX.metal);
  const GOLD = mat("5a2810 8a4812 bc7414 e8a41e ffd03a ffea76 fff9cc", TX.metal);
  const CAPE = mat("360720 62102a 901a2e be2a34 e2443c ff7258 ffaa86", TX.cloth);
  const STEEL = mat("272648 464a72 6b739c 95a1c4 c1cde4 e8f0fc ffffff", TX.metal);
  const LEATHER = mat("260f14 481d1c 6a2f20 8c4528 b06234 d48c4a", TX.leather);
  const NAVY = mat("0c0c24 161839 242854 343c72 49548f 6a7ab2", TX.weave);

  function cape(k) {
    return layer("cape" + k, () => {
      const p = k / 8 * Math.PI * 2;
      const w = i => Math.sin(p - i * 1.25);
      body(blob([[62, 66], [96, 66], [105, 88], [108, 112 + w(1) * 2], [112 + w(2) * 2, 134 + w(2) * 3], [96, 133 + w(3) * 3], [84, 142 + w(2) * 4], [68, 134 + w(3) * 3], [52, 143 + w(4) * 5], [40, 132 + w(3) * 3], [20 + w(4) * 3, 138 + w(5) * 6], [22 + w(3) * 2, 124 + w(4) * 4], [36, 108 + w(3) * 4], [48, 88 + w(2) * 2]]), CAPE, { form: ell(70, 96, 64, 66), bevel: 4, lift: 0.04 });
      fold([[66, 74], [50, 100 + w(2) * 3], [30 + w(4) * 2, 130 + w(5) * 4]], 3.5, -2);
      fold([[62, 76], [42, 100 + w(2) * 3], [25, 122 + w(4) * 4]], 1.6, 2);
      fold([[72, 80], [62, 108 + w(2) * 2], [53, 137 + w(4) * 4]], 3.5, -1);
      fold([[77, 84], [70, 108 + w(2) * 2], [67, 132 + w(3) * 3]], 1.4, 1);
      fold([[88, 80], [86, 108], [85 + w(2), 138 + w(2) * 3]], 3, -1);
      fold([[98, 76], [102, 104], [106 + w(1) * 2, 130 + w(2) * 3]], 2.4, -2);
      fold([[94, 82], [96, 108], [98 + w(1), 128]], 1.2, 1);
    });
  }
  function legs() {
    return layer("legs", () => {
      for (const s of [-1, 1]) {
        const hx = 79 + s * 9, fx = 79 + s * 13;
        body(tube([[hx, 102], [fx - s * 1, 122], [fx, 138]], 8.5, 6.5), NAVY);
        body(poly([[fx - 7, 126], [fx + 7, 126], [fx + 6, 141], [fx + 7 + s * 4, 143], [fx + 8 + s * 4, 149], [fx - 8 + s * 4, 149], [fx - 7, 141]], 1), LEATHER, { form: ell(fx, 137, 11, 18), bevel: 3 });
        tone(cap(fx - 8 + s * 4, 148.5, fx + 8 + s * 4, 148.5, 1.2), -2);
        fold([[fx - 5, 141], [fx, 143], [fx + 5, 141]], 1.2, -1);
        body(poly([[fx - 6.5, 122], [fx, 116], [fx + 6.5, 122], [fx + 5, 131], [fx, 134], [fx - 5, 131]], 0.8), STEEL, { form: ell(fx, 124, 8, 11), bevel: 2.5 });
        fold([[fx, 119], [fx, 131]], 0.9, 2);
        seg(fx - 6, 135, fx + 6, 135, "#e8a41e", 2);
        dot(fx, 135, "#fff9cc"); dot(fx - 4, 123, "#ffffff");
      }
    });
  }
  function torso() {
    return layer("torso", () => {
      body(blob([[72, 62], [86, 62], [87, 70], [79, 73], [71, 70]]), SKIN);
      body(poly([[65, 97], [93, 97], [99, 118], [89, 122], [80, 108], [78, 108], [69, 122], [59, 118]], 1), PLATE, { form: ell(79, 104, 24, 24), bevel: 3 });
      for (const [a, b] of [[[60, 117], [69, 121]], [[89, 121], [98, 117]]]) seg(a[0], a[1], b[0], b[1], "#ffd03a", 2);
      fold([[69, 104], [66, 117]], 1.6, -1); fold([[89, 104], [92, 117]], 1.6, -1);
      body(blob([[62, 70], [72, 66], [79, 69], [86, 66], [96, 70], [97, 82], [92, 92], [92, 100], [79, 103], [66, 100], [66, 92], [61, 82]]), PLATE, { form: ell(76, 80, 25, 27), bevel: 4 });
      curve([[65, 73], [72, 83], [79, 89], [86, 83], [93, 73]], "#8a4812", 4);
      curve([[65, 72], [72, 82], [79, 88], [86, 82], [93, 72]], "#ffd03a", 2);
      curve([[68, 75], [73, 81]], "#fff9cc", 1);
      curve([[68, 92], [79, 95], [90, 92]], "#1d2a70", 1);
      curve([[68, 93], [79, 96], [90, 93]], "#92c4ff", 1);
      body(poly([[79, 74], [84, 79], [79, 86], [74, 79]], 0.5), GOLD);
      disc(79, 79.5, 2.5, 3, "#d2283c"); disc(79, 80.5, 1.5, 1.5, "#ff6a50"); dot(78, 78, "#ffffff");
      body(poly([[65, 96], [93, 96], [94, 103], [64, 103]], 0.8), LEATHER, { form: ell(79, 98, 20, 9), bevel: 2 });
      for (const x of [68, 72, 87, 91]) { dot(x, 100, "#ffd03a"); dot(x, 99, "#fff9cc"); }
      body(poly([[74, 95], [84, 95], [84, 105], [74, 105]], 1), GOLD);
      rect(77, 98, 5, 5, "#5a2810"); rect(78, 99, 3, 3, "#c02a34"); dot(78, 99, "#ffaa86");
    });
  }
  function leftArm() {
    return layer("arm", () => {
      body(tube([[63, 76], [52, 89]], 6.5, 5.5), NAVY);
      body(tube([[52, 89], [53, 104]], 6.5, 5), STEEL);
      seg(47, 92, 58, 90, "#e8a41e", 2); seg(49, 101, 57, 101, "#464a72", 1);
      body(ell(54, 108, 6.5, 6), LEATHER);
      for (const x of [51, 54, 57]) seg(x, 108, x, 112, "#481d1c", 1);
      dot(51, 105, "#d48c4a");
      body(blob([[54, 72], [60, 64], [70, 65], [73, 73], [68, 81], [57, 82]]), PLATE, { form: ell(63, 72, 12, 12), bevel: 3 });
      curve([[55, 79], [61, 81], [68, 79], [72, 73]], "#ffd03a", 2);
      curve([[56, 73], [61, 68], [68, 67]], "#92c4ff", 1);
      dot(60, 75, "#fff9cc"); dot(65, 76, "#fff9cc");
    });
  }
  function backHair() {
    return layer("bhair", () => {
      body(poly([[62, 64], [52, 60], [59, 56], [46, 49], [58, 46], [45, 33], [59, 34], [54, 19], [68, 27], [73, 14], [81, 24], [93, 14], [93, 27], [110, 22], [101, 35], [114, 42], [100, 45], [108, 57], [97, 56], [99, 66], [88, 60], [70, 60]], 0.6), HAIR, { form: ell(78, 40, 36, 32), bevel: 4 });
      fold([[64, 34], [57, 25]], 1.8, 1); fold([[78, 28], [75, 19]], 1.8, 1); fold([[90, 28], [92, 20]], 1.6, -1);
      fold([[62, 44], [50, 36]], 2, -1); fold([[97, 38], [107, 27]], 2, -1); fold([[96, 50], [108, 44]], 2, -2);
      fold([[62, 52], [52, 49]], 1.6, -2);
    });
  }
  function head() {
    return layer("head", () => {
      face(79, 47, 17, 18);
      tone(ell(79, 32, 20, 7), -1);
      brow(71, 43, 1, "#1b2272"); brow(87, 43, -1, "#1b2272");
      curve([[80, 52], [81, 54], [79, 55]], "#d98068", 1);
      blush(66, 57); blush(92, 57);
      grin(79, 58.5, 5, 5);
      body(poly([[60, 52], [58, 40], [62, 30], [72, 23], [85, 22], [96, 28], [101, 40], [99, 54], [95, 44], [92, 49], [88, 34], [83, 45], [78, 33], [70, 46], [69, 37], [64, 46]], 0.6), HAIR, { form: ell(79, 36, 25, 20), bevel: 3, lift: 0.03 });
      fold([[68, 30], [63, 38], [61, 46]], 1.2, -2);
      fold([[78, 27], [74, 35], [71, 43]], 1.1, -2);
      fold([[84, 27], [85, 35], [83, 43]], 1.3, -1);
      fold([[93, 31], [95, 40], [96, 46]], 1.2, -2);
      fold([[66, 31], [74, 26], [82, 25]], 1.6, 2);
      fold([[86, 26], [92, 29], [96, 35]], 1.2, 1);
    });
  }
  function swordArm() {
    return layer("sword", () => {
      const ux = 0.277, uy = -0.961, q = (l, w) => [117 + ux * l - uy * w, 72 + uy * l + ux * w];
      body(poly([q(9, -5.5), q(50, -4.5), q(60, 0), q(50, 4.5), q(9, 5.5)], 0.4), STEEL, { bevel: 4, lift: 0.1 });
      fill([q(12, 0.4), q(50, 0.4), q(56, 0), q(50, 4), q(12, 5)], "#95a1c4");
      seg(q(12, 0)[0], q(12, 0)[1], q(49, 0)[0], q(49, 0)[1], "#6b739c", 2);
      seg(q(12, -1.5)[0], q(12, -1.5)[1], q(54, -1)[0], q(54, -1)[1], "#ffffff", 1);
      body(tube([q(-10, 0), q(3, 0)], 2.6), LEATHER);
      for (const l of [-8, -4]) seg(q(l, -2)[0], q(l, -2)[1], q(l + 2, 2)[0], q(l + 2, 2)[1], "#d48c4a", 1);
      body(ell(q(-12, 0)[0], q(-12, 0)[1], 3.6, 3.6), GOLD);
      body(tube([q(10, -11), q(6, -5), q(7, 0), q(6, 5), q(10, 11)], 2.6), GOLD);
      disc(q(7, 0)[0], q(7, 0)[1], 2, 2, "#2a43a0"); dot(q(7, 0)[0] - 1, q(7, 0)[1] - 1, "#cbe6ff");
      body(tube([[95, 76], [109, 86]], 6.5, 5.5), NAVY);
      body(tube([[109, 86], [116, 74]], 6.5, 5), STEEL);
      seg(108, 78, 117, 83, "#e8a41e", 2);
      body(ell(117, 71, 6.5, 6), LEATHER);
      seg(113, 70, 121, 72, "#481d1c", 1); seg(113, 73, 120, 75, "#481d1c", 1); dot(114, 67, "#d48c4a");
    });
  }
  function rightPad() {
    return layer("pad", () => {
      body(blob([[86, 68], [93, 63], [103, 65], [107, 74], [101, 81], [90, 79]]), PLATE, { form: ell(96, 71, 12, 12), bevel: 3 });
      curve([[87, 74], [92, 79], [100, 80], [106, 75]], "#ffd03a", 2);
      curve([[91, 68], [97, 66], [102, 69]], "#92c4ff", 1);
      dot(94, 74, "#fff9cc"); dot(99, 75, "#fff9cc");
    });
  }
  function scene(t) {
    const bob = t % 24 < 12 ? 0 : 1;
    const up = -Math.round(6 * pulse(t, 6, 13, 30, 40));
    put(cape(Math.floor(t / 3) % 8), 0, bob);
    put(legs());
    put(torso(), 0, bob);
    put(leftArm(), 0, bob);
    put(backHair(), 0, bob);
    put(head(), 0, bob);
    const k = t % 48, shut = k >= 40 && k < 43;
    eye(71, 50 + bob, ["#1b2a80", "#3a78e0", "#9fe0ff"], shut ? 1 : 0);
    eye(87, 50 + bob, ["#1b2a80", "#3a78e0", "#9fe0ff"], shut ? 1 : 0);
    put(swordArm(), 0, up);
    put(rightPad(), 0, bob);
    return () => {
      if (t >= 11 && t < 29) {
        const u = (t - 11) / 17, l = 12 + 46 * u;
        const gx = 117 + 0.277 * l, gy = 72 - 0.961 * l + up;
        spark(gx - 1, gy, 1 + 4 * Math.sin(Math.PI * u), "#9fe0ff");
      }
      twinkle(t, 14, 133, 21 + up, 5, "#ffe66a");
      twinkle(t, 24, 143, 36, 4, "#9fe0ff");
      twinkle(t, 36, 114, 30, 3, "#ffe66a");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return char_hero_swordsman_hi;
},
function(){
const char_princess_pink_hi = (() => {
  // お城のお姫様　12fps・48コマ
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

  const LOCK = mat("5a2a14 8c4a18 c07820 e8a830 ffd150 ffea86 fffac8", TX.hair);
  const PINK = mat("6a1c4c 9a2e66 c84a84 ee709e ff98b8 ffbed2 ffe0ea", TX.cloth);
  const ROSE = mat("8a4a70 b87496 dc9cb8 f4c0d4 ffdbe6 ffeef2 ffffff", TX.cloth);
  const GOLD = mat("5a2810 8a4812 bc7414 e8a41e ffd03a ffea76 fff9cc", TX.metal);
  const LACE = mat("8c78a0 b4a4c4 d8cce0 f0e8f4 ffffff", null, 0.2);

  function hairBack(k) {
    return layer("hb" + k, () => {
      const p = k / 8 * Math.PI * 2, w = i => Math.sin(p - i);
      body(blob([[82, 22], [99, 27], [107, 42], [106, 62], [112 + w(1), 76], [108 + w(2) * 2, 90], [118 + w(3) * 3, 106], [106 + w(3) * 2, 104], [104 + w(4) * 2, 114], [96, 98], [82, 92], [68, 98], [60 + w(4) * 2, 114], [58 + w(3) * 2, 104], [46 + w(3) * 3, 106], [56 + w(2) * 2, 90], [52 + w(1), 76], [58, 62], [57, 42], [65, 27]]), LOCK, { form: ell(80, 60, 40, 56), bevel: 4 });
      for (const s of [-1, 1]) {
        fold([[82 + s * 19, 40], [82 + s * 24, 68], [82 + s * 20, 86], [82 + s * (30 + w(3) * 2), 103]], 2.6, -2);
        fold([[82 + s * 22, 46], [82 + s * 27, 70], [82 + s * 24, 84]], 1.4, 2);
        fold([[82 + s * 15, 60], [82 + s * 17, 80], [82 + s * (20 + w(4)), 106]], 2.2, -1);
      }
    });
  }
  function skirt(k) {
    return layer("sk" + k, () => {
      const s = Math.sin(k / 8 * Math.PI * 2) * 3, s2 = Math.cos(k / 8 * Math.PI * 2) * 1.6;
      body(ell(68 + s, 146, 6, 4), GOLD);
      body(ell(96 + s, 146, 6, 4), GOLD);
      const hem = [[36 + s, 141], [46 + s, 146 + s2], [60 + s, 144], [72 + s, 148 - s2], [84 + s, 145], [96 + s, 148 + s2], [108 + s, 144], [120 + s, 146 - s2], [130 + s, 140]];
      body(poly(spline([[72, 93], [92, 93], [106, 104], [116, 122], [130 + s, 140]], false, 4).concat(hem.slice(0, -1).reverse(), spline([[36 + s, 141], [48, 122], [58, 104], [72, 93]], false, 4))), PINK, { form: ell(78, 124, 56, 46), bevel: 3, lift: 0.04 });
      for (const [tx, mx, bx, w] of [[76, 58, 46, 4], [78, 66, 61, 3], [88, 100, 108, 3.6], [90, 108, 122, 2.6]]) {
        fold([[tx, 98], [mx, 122], [bx + s, 144]], w, -1);
        fold([[tx - 1, 102], [mx - 5, 124], [bx - 6 + s, 141]], 1.4, 1);
      }
      body(poly([[76, 95], [88, 95], [99 + s, 141], [90 + s, 145], [74 + s, 145], [65 + s, 141]], 1), ROSE, { form: ell(79, 120, 24, 34), bevel: 3 });
      fold([[79, 100], [75, 120], [73 + s, 143]], 2.2, -1); fold([[85, 100], [89, 120], [92 + s, 143]], 2, -1);
      for (const x of [-1, 1]) {
        curve([[82 + x * 6, 95], [82 + x * 11, 118], [82 + x * 17 + s, 141]], "#bc7414", 3);
        curve([[82 + x * 6, 95], [82 + x * 11, 118], [82 + x * 17 + s, 141]], "#ffd03a", 1);
      }
      for (let i = 0; i < 5; i++) {
        const x = 74 + i * 4 + s, y = 135 + (i & 1) * 3;
        dot(x, y, "#e8a41e"); dot(x - 1, y + 1, "#ffd03a"); dot(x + 1, y + 1, "#ffd03a"); dot(x, y + 2, "#e8a41e"); dot(x, y + 1, "#fff9cc");
      }
      for (let i = 0; i < 12; i++) {
        const u = (i + 0.5) / 12, x = 37 + u * 92 + s, y = 141 + Math.sin(u * Math.PI) * 4 + Math.sin(i * 1.7 + k / 8 * Math.PI * 2) * 1.4;
        body(ell(x, y + 1, 4.6, 3.6), LACE, { line: 1, ink: "#8a3a66" });
        dot(x, y + 2, "#b4a4c4");
      }
      for (let i = 0; i < 6; i++) {
        const x = 47 + i * 14 + s, y = 133 + (i % 2 ? 2 : 0);
        if (Math.abs(x - 82) > 20) { curve([[x - 6, y - 4], [x, y], [x + 6, y - 4]], "#ffe0ea", 1); disc(x - 7, y - 5, 1.5, 1.5, "#ffd03a"); }
      }
    });
  }
  function bodice() {
    return layer("bod", () => {
      body(blob([[75, 60], [89, 60], [90, 69], [99, 73], [94, 80], [70, 80], [65, 73], [74, 69]]), SKIN, { lift: 0.08 });
      body(poly([[68, 74], [76, 74], [82, 81], [88, 74], [96, 74], [93, 87], [91, 96], [73, 96], [71, 87]], 1), PINK, { form: ell(79, 82, 18, 22), bevel: 3, lift: 0.04 });
      curve([[68, 74], [76, 74], [82, 81], [88, 74], [96, 74]], "#ffffff", 2);
      for (let y = 83; y < 93; y += 4) { seg(79, y, 85, y + 3, "#9a2e66", 1); seg(85, y, 79, y + 3, "#9a2e66", 1); }
      body(poly([[72, 93], [92, 93], [93, 98], [82, 101], [71, 98]], 0.8), GOLD, { form: ell(79, 94, 16, 8), bevel: 2 });
      disc(82, 96, 2, 2.4, "#ff4f8a"); dot(81, 95, "#ffffff");
      curve([[74, 70], [78, 75], [82, 76], [86, 75], [90, 70]], "#e8a41e", 1);
      disc(82, 78, 1.8, 2.2, "#3a78e0"); dot(81, 77, "#cbe6ff");
      for (const s of [-1, 1]) {
        body(ell(82 + s * 19, 77, 10, 9, s * 0.35), ROSE);
        fold([[82 + s * 14, 72], [82 + s * 18, 77], [82 + s * 20, 85]], 1.3, -2);
        fold([[82 + s * 19, 70], [82 + s * 25, 75], [82 + s * 27, 81]], 1.1, -1);
        curve([[82 + s * 12, 84], [82 + s * 19, 86], [82 + s * 26, 83]], "#bc7414", 2);
      }
    });
  }
  function arms() {
    return layer("arms", () => {
      for (const s of [-1, 1]) {
        body(tube([[82 + s * 20, 85], [82 + s * 19, 95], [82 + s * 5, 100]], 4.6, 3.6), SKIN, { lift: 0.08 });
        seg(82 + s * 10, 96, 82 + s * 12, 102, "#ffd03a", 2);
      }
      body(ell(79, 100, 5.5, 5, 0.4), SKIN, { lift: 0.08 });
      body(ell(86, 100, 5.5, 4.8, -0.4), SKIN, { lift: 0.08 });
      for (let i = 0; i < 3; i++) seg(80 + i * 2.6, 98 + i * 0.4, 84 + i * 2.4, 102 + i * 0.2, "#d98068", 1);
    });
  }
  function head() {
    return layer("head", () => {
      face(82, 47, 17, 18);
      brow(74, 43, 1, "#c07820"); brow(90, 43, -1, "#c07820");
      dot(83, 54, "#d98068"); dot(83, 55, "#d98068"); dot(82, 55, "#efa582");
      blush(69, 57); blush(95, 57);
      curve([[78, 59], [80, 60.5], [82, 61], [84, 60.5], [86, 59]], "#b03050", 1);
      seg(80, 62, 84, 62, "#e0607a", 1);
      body(poly(spline([[64, 56], [63, 40], [68, 29], [82, 25], [96, 29], [101, 40], [100, 56], [96, 43], [90, 38], [83, 34], [84, 39], [78, 45], [70, 47], [66, 49]], true, 4), 0.3), LOCK, { form: ell(82, 40, 23, 22), bevel: 3, lift: 0.04 });
      fold([[83, 29], [76, 37], [66, 46]], 1.3, -2); fold([[83, 30], [89, 35], [97, 43]], 1.3, -2);
      fold([[70, 32], [76, 28], [82, 27]], 1.4, 2); fold([[87, 28], [94, 32], [98, 39]], 1.2, 1);
      for (const s of [-1, 1]) {
        body(tube(spline([[82 + s * 17, 40], [82 + s * 20, 56], [82 + s * 17, 66], [82 + s * 21, 74], [82 + s * 18, 79]], false, 4), 4.2, 1.2), LOCK);
        fold([[82 + s * 18, 44], [82 + s * 19, 58], [82 + s * 17, 68]], 1, -2);
      }
    });
  }
  function tiara() {
    return layer("tiara", () => {
      body(poly([[68, 32], [68, 23], [73, 27], [76, 17], [79, 25], [82, 13], [85, 25], [88, 17], [91, 27], [96, 23], [96, 32], [89, 29], [82, 28], [75, 29]], 0.4), GOLD, { bevel: 2.5, lift: 0.08 });
      disc(82, 22.5, 2.4, 3.2, "#c8285a"); disc(82, 22, 1.4, 2, "#ff6a9a"); dot(81, 20, "#ffffff");
      disc(75, 26, 1.4, 1.4, "#3a78e0"); disc(89, 26, 1.4, 1.4, "#3a78e0");
      dot(74, 25, "#cbe6ff"); dot(88, 25, "#cbe6ff");
      for (const [x, y] of [[82, 13], [76, 17], [88, 17], [68, 23], [96, 23]]) { disc(x, y, 1.3, 1.3, "#fff9cc"); dot(x + 1, y + 1, "#bc7414"); }
    });
  }
  function scene(t) {
    const k = Math.floor(t / 3) % 8, bob = t % 24 < 12 ? 0 : 1;
    put(hairBack(k), 0, bob);
    put(skirt(k));
    put(bodice(), 0, bob);
    put(arms(), 0, bob);
    put(head(), 0, bob);
    const blink = t >= 20 && t < 24;
    eye(74, 50 + bob, ["#1f3290", "#4a8cee", "#aee4ff"], blink ? 1 : 0);
    eye(90, 50 + bob, ["#1f3290", "#4a8cee", "#aee4ff"], blink ? 1 : 0);
    put(tiara(), 0, bob);
    return () => {
      twinkle(t, 4, 93, 16 + bob, 6, "#ffe66a");
      twinkle(t, 26, 70, 21 + bob, 5, "#ffe66a");
      twinkle(t, 14, 37, 98, 5, "#ff8ab8");
      twinkle(t, 36, 127, 104, 6, "#ff8ab8");
      twinkle(t, 42, 40, 50, 3, "#ffe66a");
      twinkle(t, 20, 124, 54, 3, "#ffe66a");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return char_princess_pink_hi;
},
function(){
const char_king_beard_hi = (() => {
  // 王冠の王様　12fps・48コマ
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

  const SNOW = mat("5c5a80 8886a8 b2b0cc d4d4e6 ececf6 fafaff ffffff", TX.hair, 0.25);
  const RED = mat("360720 62102a 901a2e be2a34 e2443c ff7258 ffaa86", TX.cloth);
  const ROYAL = mat("121444 1c2268 283492 374cbc 4e70dc 72a0f2 a8ccff", TX.weave);
  const GOLD = mat("5a2810 8a4812 bc7414 e8a41e ffd03a ffea76 fff9cc", TX.metal);
  const ERMINE = mat("7a6c88 a89cae ccc4d0 e8e2e8 fbf7f8 ffffff", TX.fur);
  const BOOT = mat("260f14 481d1c 6a2f20 8c4528 b06234 d48c4a", TX.leather);

  function mantle(k) {
    return layer("mt" + k, () => {
      const s = Math.sin(k / 6 * Math.PI * 2) * 3;
      body(blob([[60, 68], [100, 68], [113, 92], [120 + s, 122], [130 + s, 144], [112 + s, 141], [98, 147], [80, 143], [62, 147], [48 - s, 141], [30 - s, 145], [40 - s, 122], [48, 92]]), RED, { form: ell(76, 100, 58, 66), bevel: 4, lift: 0.04 });
      for (const d of [-1, 1]) {
        fold([[80 + d * 20, 78], [80 + d * 30, 108], [80 + d * 36 + s, 140]], 3.4, -2);
        fold([[80 + d * 24, 80], [80 + d * 36, 110], [80 + d * 43 + s, 138]], 1.4, 1);
        const e = spline([[80 + d * 20, 70], [80 + d * 33, 92], [80 + d * 40 + d * s * d, 122], [80 + d * 49 + s, 143]], false, 6);
        body(tube(e, 3, 5), ERMINE, { ink: "#5a1430" });
        for (let i = 3; i < e.length - 1; i += 4) { seg(e[i][0], e[i][1], e[i][0] - d, e[i][1] + 2, "#2a1830", 2); }
      }
    });
  }
  function robe() {
    return layer("robe", () => {
      for (const x of [68, 92]) { body(ell(x, 145, 10, 5.5), BOOT); dot(x - 3, 142, "#d48c4a"); }
      body(poly([[64, 72], [96, 72], [100, 100], [110, 141], [94, 145], [66, 145], [50, 141], [60, 100]], 1), ROYAL, { form: ell(76, 108, 40, 56), bevel: 4 });
      fold([[68, 108], [62, 128], [58, 141]], 3, -1); fold([[92, 108], [98, 128], [102, 141]], 3, -2); fold([[72, 112], [70, 130], [69, 143]], 1.4, 1);
      tint(poly([[76, 72], [84, 72], [87, 146], [73, 146]]), GOLD);
      seg(76, 100, 73, 144, "#8a4812", 1); seg(84, 100, 87, 144, "#8a4812", 1);
      for (let y = 112; y < 140; y += 9) { fill([[80, y - 3], [83, y], [80, y + 3], [77, y]], "#8a4812"); disc(80, y, 1.2, 1.2, "#c02a34"); }
      tint(poly([[40, 136], [120, 136], [120, 150], [40, 150]]), GOLD);
      seg(53, 135, 107, 135, "#8a4812", 1);
      for (let x = 56; x <= 104; x += 8) { dot(x, 140, "#c02a34"); dot(x + 1, 140, "#ff7258"); dot(x, 141, "#62102a"); }
      body(poly([[60, 102], [100, 102], [101, 110], [59, 110]], 0.8), BOOT, { form: ell(78, 104, 26, 10), bevel: 2 });
      body(poly([[72, 100], [88, 100], [88, 112], [72, 112]], 1.5), GOLD);
      rect(76, 103, 8, 6, "#5a2810"); rect(77, 104, 6, 4, "#2a43a0"); rect(77, 104, 2, 2, "#a8ccff");
      for (const x of [64, 68, 92, 96]) dot(x, 106, "#ffd03a");
    });
  }
  function collar() {
    return layer("collar", () => {
      body(blob([[58, 66], [72, 72], [80, 75], [88, 72], [102, 66], [110, 76], [106, 87], [92, 84], [80, 90], [68, 84], [54, 87], [50, 76]]), ERMINE, { form: ell(78, 72, 36, 22), bevel: 4 });
      for (const [x, y] of [[56, 76], [62, 80], [66, 72], [94, 72], [99, 80], [104, 76], [89, 80], [71, 80]]) { seg(x, y, x + (x < 80 ? -1 : 1), y + 3, "#2a1830", 2); dot(x, y - 1, "#6a5c78"); }
    });
  }
  function leftArm() {
    return layer("la", () => {
      body(tube([[58, 80], [50, 96], [60, 104]], 8, 6.5), RED);
      body(cap(55, 100, 62, 106, 5.5, 5.5), ERMINE);
      seg(57, 100, 56, 103, "#2a1830", 2);
      hand(67, 106, 1);
    });
  }
  function head() {
    return layer("hd", () => {
      for (const s of [-1, 1]) {
        body(blob([[80 + s * 12, 30], [80 + s * 23, 38], [80 + s * 22, 50], [80 + s * 28, 58], [80 + s * 21, 60], [80 + s * 24, 68], [80 + s * 13, 62], [80 + s * 12, 46]]), SNOW, { form: ell(80 + s * 18, 48, 13, 20), bevel: 3 });
        fold([[80 + s * 18, 38], [80 + s * 19, 50], [80 + s * 24, 58]], 1, -2);
      }
      face(80, 47, 16, 17, null, false);
      curve([[68, 41], [80, 39], [92, 41]], "#efa582", 1);
    });
  }
  function beard(k) {
    return layer("bd" + k, () => {
      const s = Math.sin(k / 6 * Math.PI * 2) * 1.6;
      body(blob([[62, 50], [68, 58], [80, 60], [92, 58], [98, 50], [101, 66], [108, 72], [99, 76], [103 + s, 86], [93 + s, 86], [92 + s, 96], [85 + s, 92], [80 + s * 1.5, 104], [74 + s, 92], [68 + s, 96], [66 + s, 86], [57 + s, 86], [61, 76], [52, 72], [59, 66]]), SNOW, { form: ell(78, 70, 30, 36), bevel: 4 });
      for (const d of [-1, 1]) {
        fold([[80 + d * 11, 64], [80 + d * 16, 74], [80 + d * 20 + s, 83]], 1.4, -2);
        fold([[80 + d * 6, 70], [80 + d * 8, 80], [80 + d * 11 + s, 92]], 1.3, -2);
        fold([[80 + d * 15, 62], [80 + d * 22, 70]], 1, -1);
      }
      fold([[80, 70], [79, 84], [80 + s * 1.5, 101]], 1.4, -1);
      fold([[74, 72], [74, 84], [76 + s, 90]], 1, 1);
    });
  }
  function mustache() {
    return layer("mus", () => {
      for (const s of [-1, 1]) {
        body(tube(spline([[80 + s * 2, 59], [80 + s * 9, 62], [80 + s * 16, 61], [80 + s * 21, 55]], false, 5), 4.6, 1.2), SNOW);
        fold([[80 + s * 4, 59], [80 + s * 10, 61], [80 + s * 17, 59]], 0.8, -2);
        body(tube([[80 + s * 4, 41], [80 + s * 9, 39], [80 + s * 15, 42]], 2.6, 1.2), SNOW);
      }
      body(ell(80, 55, 5, 4.4), SKIN, { lift: 0.04 });
      dot(78, 53, "#fff2de"); dot(79, 53, "#fff2de");
    });
  }
  function crown() {
    return layer("cr", () => {
      body(poly([[61, 34], [57, 14], [68, 23], [71, 11], [76, 22], [80, 9], [84, 22], [89, 11], [92, 23], [103, 14], [99, 34], [80, 31]], 0.5), GOLD, { form: ell(78, 24, 28, 24), bevel: 3, lift: 0.08 });
      curve([[62, 29], [80, 26], [98, 29]], "#8a4812", 1);
      curve([[62, 33], [80, 30], [98, 33]], "#fff9cc", 1);
      for (const [x, y] of [[57, 13], [71, 10], [80, 8], [89, 10], [103, 13]]) { disc(x, y, 2.2, 2.2, "#ffd03a"); dot(x - 1, y - 1, "#fff9cc"); dot(x + 1, y + 1, "#8a4812"); }
      disc(80, 22, 3, 4, "#8a1228"); disc(80, 22, 2, 3, "#e2443c"); rect(79, 20, 1, 2, "#ffffff");
      for (const [x, c, h] of [[68, "#3a78e0", "#cbe6ff"], [92, "#2aa060", "#c8ffd0"]]) { disc(x, 27, 2.2, 2, c); dot(x - 1, 26, h); }
    });
  }
  function scepter() {
    return layer("sc", () => {
      body(cap(123, 52, 123, 137, 2.8, 2.8), GOLD);
      for (const y of [66, 70, 104, 108, 128]) body(ell(123, y, 4.2, 2), GOLD);
      body(ell(123, 139, 4.5, 4), GOLD);
      body(tube([[117, 47], [123, 53], [129, 47]], 2.6), GOLD);
      body(ell(123, 40, 9, 9), GOLD);
      disc(123, 40, 5.5, 5.5, "#62102a"); disc(123, 40, 4.5, 4.5, "#be2a34"); disc(122, 39, 2.6, 2.6, "#e2443c"); rect(120, 37, 2, 2, "#ffffff"); dot(126, 43, "#ffaa86");
      body(poly([[121, 31], [121, 27], [118, 27], [118, 23], [121, 23], [121, 20], [125, 20], [125, 23], [128, 23], [128, 27], [125, 27], [125, 31]]), GOLD, { bevel: 2, lift: 0.1 });
    });
  }
  function rightArm(k) {
    return layer("ra" + k, () => {
      body(tube([[101, 80], [113, 98 - k], [119, 92 - k]], 8, 6), RED);
      body(cap(113, 94 - k, 117, 98 - k, 5.5, 5.5), ERMINE);
      seg(114, 95 - k, 113, 97 - k, "#2a1830", 2);
      hand(123, 89 - k, -1);
    });
  }
  function scene(t) {
    const u = t % 24, lift = Math.round(8 * pulse(u, 2, 9, 12, 15)), bob = u >= 15 && u < 19 ? 1 : 0;
    put(mantle(Math.floor(t / 4) % 6));
    put(robe());
    put(leftArm(), 0, bob);
    put(collar(), 0, bob);
    put(head(), 0, bob);
    const happy = t >= 24 && t < 36;
    eye(72, 47 + bob, ["#4a2818", "#8a5030", "#e8a870"], happy ? 2 : 0);
    eye(88, 47 + bob, ["#4a2818", "#8a5030", "#e8a870"], happy ? 2 : 0);
    blush(66, 55 + bob); blush(94, 55 + bob);
    put(beard(Math.floor(t / 4) % 6), 0, bob);
    put(mustache(), 0, bob);
    curve([[76, 65 + bob], [80, 67 + bob], [84, 65 + bob]], "#7a2838", 2);
    put(crown(), 0, bob);
    put(scepter(), 0, -lift);
    put(rightArm(lift), 0, 0);
    return () => {
      if (u >= 15 && u < 19) {
        const k = u - 15;
        for (const s of [-1, 1]) { seg(123 + s * (8 + k), 143 - k, 123 + s * (12 + k), 141 - k * 2, "#e8a41e", 2); dot(123 + s * (9 + k * 2), 146 - k, "#ffd03a"); }
      }
      twinkle(t, 6, 92, 14 + bob, 6, "#ffe66a");
      twinkle(t, 22, 130, 34 - lift, 6, "#ffe66a");
      twinkle(t, 34, 67, 17 + bob, 5, "#ffe66a");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return char_king_beard_hi;
},
function(){
const char_shopkeeper_apron_hi = (() => {
  // 道具屋の店主　12fps・48コマ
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

  const HAIR = mat("2a100e 4c2014 6e341a 944c22 bc6c30 e09448 f8c478", TX.hair);
  const VEST = mat("0c2a24 144434 1e6040 2c804a 46a256 74c468 b0e48c", TX.weave);
  const SHIRT = mat("6a5058 94786e bca48e dcc8aa f0e2c4 fff6e0", TX.cloth);
  const APRON = mat("77719a a4a0c2 ccccdf e6e7f2 f7f8fd ffffff", TX.cloth, 0.22);
  const PANTS = mat("24121a 3c2020 582e24 743e2a 925434 b47248", TX.weave);
  const BOOT = mat("120a14 221420 362030 503040 704650 94606a", TX.leather);
  const GLASS = mat("3c5c8c 5c88b4 84b4d4 b4dcee dcf4fc ffffff", null, 0.15);
  const LIQ = mat("52081e 800e28 b01830 da2c38 f85048 ff8870 ffc4a8", null, 0.2);
  const CORK = mat("4a2814 74421c a0662c c88c42 e8b466 fad898", TX.wood);

  function legs() {
    return layer("legs", () => {
      for (const s of [-1, 1]) {
        body(tube([[79 + s * 10, 110], [79 + s * 13, 140]], 9.5, 7.5), PANTS);
        fold([[79 + s * 6, 126], [79 + s * 12, 129], [79 + s * 18, 127]], 1.2, -1);
        body(poly(spline([[79 + s * 6, 139], [79 + s * 20, 138], [79 + s * 26, 145], [79 + s * 24, 150], [79 + s * 6, 150]], true, 4)), BOOT, { form: ell(79 + s * 14, 144, 13, 9), bevel: 3 });
        seg(79 + s * 6, 149, 79 + s * 23, 149, "#120a14", 2);
        curve([[79 + s * 9, 142], [79 + s * 15, 141], [79 + s * 20, 143]], "#94606a", 1);
      }
    });
  }
  function torso() {
    return layer("torso", () => {
      body(blob([[68, 66], [90, 66], [102, 74], [101, 92], [104, 114], [79, 118], [54, 114], [57, 92], [56, 74]]), SHIRT, { form: ell(76, 88, 30, 38), bevel: 4 });
      for (const s of [-1, 1]) {
        body(poly([[79 + s * 9, 66], [79 + s * 20, 71], [79 + s * 24, 90], [79 + s * 26, 112], [79 + s * 6, 114], [79 + s * 6, 90]], 1), VEST, { form: ell(79 + s * 8, 90, 24, 34), bevel: 3, lift: 0.03 });
        fold([[79 + s * 22, 84], [79 + s * 17, 96], [79 + s * 20, 110]], 1.6, -1);
        curve([[79 + s * 10, 68], [79 + s * 8, 80], [79 + s * 6, 90]], "#e8a41e", 1);
        body(poly([[79 + s * 1, 66], [79 + s * 12, 66], [79 + s * 9, 76], [79 + s * 4, 72]], 0.5), SHIRT, { bevel: 2, lift: 0.08 });
      }
      body(poly([[68, 82], [90, 82], [92, 98], [102, 101], [103, 130], [79, 134], [55, 130], [56, 101], [66, 98]], 1), APRON, { form: ell(76, 104, 30, 40), bevel: 4, lift: 0.04 });
      curve([[69, 82], [66, 74], [68, 68]], "#e6e7f2", 3); curve([[89, 82], [92, 74], [90, 68]], "#e6e7f2", 3);
      curve([[56, 100], [79, 103], [102, 100]], "#a4a0c2", 2); curve([[56, 99], [79, 102], [102, 99]], "#ffffff", 1);
      curve([[65, 110], [66, 121], [79, 123], [92, 121], [93, 110]], "#a4a0c2", 1);
      seg(65, 110, 93, 110, "#77719a", 1); seg(79, 110, 79, 122, "#a4a0c2", 1);
      for (let x = 66; x < 93; x += 3) dot(x, 112, "#a4a0c2");
      for (let x = 60; x < 100; x += 4) dot(x, 128, "#ccccdf");
      fold([[70, 104], [66, 118], [64, 130]], 1.6, -1); fold([[89, 104], [93, 118], [95, 130]], 1.6, -1);
      disc(70, 83, 1.5, 1.5, "#e8a41e"); disc(88, 83, 1.5, 1.5, "#e8a41e");
      disc(83, 111, 2.4, 2.4, "#e8a41e"); dot(82, 110, "#fff6a6"); rect(81, 106, 2, 4, "#74401f");
    });
  }
  function welcomeArm() {
    return layer("wa", () => {
      body(tube([[59, 76], [47, 92]], 8, 6.5), SHIRT);
      body(tube([[47, 92], [38, 90]], 5.6, 4.8), SKIN);
      body(cap(47, 88, 50, 96, 4.2, 4.2), SHIRT);
      body(blob([[38, 85], [33, 84], [27, 79], [25, 81], [29, 86], [24, 86], [23, 89], [29, 91], [24, 93], [25, 96], [31, 95], [31, 98], [37, 97], [40, 92]]), SKIN, { bevel: 3, lift: 0.06 });
      seg(29, 89, 34, 89, "#d98068", 1); seg(29, 93, 34, 93, "#d98068", 1);
    });
  }
  function head() {
    return layer("hd", () => {
      face(79, 47, 18, 17);
      for (const s of [-1, 1]) brow(79 + s * 9, 40, -s, "#4c2014");
      body(poly(spline([[61, 52], [58, 40], [61, 29], [70, 23], [82, 21], [93, 25], [99, 33], [99, 45], [96, 52], [94, 39], [88, 33], [82, 36], [76, 31], [69, 37], [64, 39]], true, 4), 0.4), HAIR, { form: ell(79, 36, 24, 21), bevel: 3 });
      fold([[82, 23], [75, 28], [66, 37]], 1.6, 1); fold([[84, 25], [90, 29], [96, 39]], 1.4, -2); fold([[70, 28], [64, 34], [62, 46]], 1.2, -2);
      fold([[88, 24], [94, 27], [98, 35]], 1.2, 1);
      body(uni(cap(79, 56, 68, 59, 3.6, 1.6), cap(79, 56, 90, 59, 3.6, 1.6)), HAIR);
      body(ell(79, 52.5, 4.6, 3.8), SKIN, { lift: 0.03 });
      dot(77, 51, "#ffeed8"); dot(78, 51, "#ffeed8");
      blush(65, 53); blush(93, 53);
    });
  }
  function bottle() {
    return layer("bt", () => {
      body(ell(119, 84, 17, 17), GLASS);
      body(poly([[113, 57], [125, 57], [125, 70], [113, 70]], 0.5), GLASS, { form: cap(119, 57, 119, 70, 8, 8), bevel: 0 });
      body(ell(119, 58, 8, 3), GLASS);
      body(poly([[114, 47], [124, 47], [123, 57], [115, 57]], 0.6), CORK, { form: cap(119, 47, 119, 57, 8, 8), bevel: 1.5 });
      disc(119, 48, 4.5, 1.6, "#e8b466");
    });
  }
  function liquid(k) {
    return layer("lq" + k, () => {
      const p = k / 8 * Math.PI * 2, top = [];
      for (let i = 0; i <= 8; i++) { const x = 105 + i * 3.5; top.push([x, 79 + Math.sin(p + i * 0.9) * 1.8]); }
      const arc = [];
      for (let i = 0; i <= 14; i++) { const a = -0.3 + i / 14 * (Math.PI + 0.6); arc.push([119 + Math.cos(a) * 14, 85 + Math.sin(a) * 14]); }
      body(poly(top.concat(arc)), LIQ, { form: ell(119, 85, 16, 16), bevel: 2, line: 0 });
      curve(top, "#ff8870", 1);
    });
  }
  function shine() {
    curve([[108, 90], [106, 82], [109, 75], [113, 72]], "#ffffff", 2);
    rect(108, 93, 2, 2, "#ffffff"); seg(116, 61, 116, 68, "#ffffff", 2);
    curve([[128, 93], [132, 86], [131, 78]], "#dcf4fc", 1);
    curve([[113, 58], [119, 60], [126, 58]], "#3c5c8c", 1);
  }
  function holdArm() {
    return layer("ha", () => {
      body(tube([[99, 78], [109, 97]], 8, 6.5), SHIRT);
      body(tube([[109, 97], [117, 102]], 5.6, 5), SKIN);
      body(cap(106, 100, 112, 93, 4.4, 4.4), SHIRT);
      body(ell(119, 101, 8, 6), SKIN, { lift: 0.04 });
      for (const [x, y] of [[111, 96], [110, 101]]) body(cap(x, y, x + 6, y + 1, 2.8, 2.6), SKIN, { lift: 0.06 });
      body(cap(127, 99, 129, 91, 3, 2.4), SKIN, { lift: 0.06 });
      seg(118, 104, 123, 104, "#d98068", 1);
    });
  }
  function scene(t) {
    const w = wave(t, 24), bob = Math.abs(w) > 0.6 ? 1 : 0, o = Math.round(3 * w);
    const happy = !(t >= 28 && t < 38);
    put(legs());
    put(torso(), 0, bob);
    put(welcomeArm(), 0, bob - Math.round(w));
    put(head(), 0, bob);
    eye(70, 45.5 + bob, ["#3a2014", "#7a4828", "#d89860"], happy ? 2 : 0);
    eye(88, 45.5 + bob, ["#3a2014", "#7a4828", "#d89860"], happy ? 2 : 0);
    grin(79, 59.5 + bob, 6, 5);
    put(bottle(), o, bob);
    put(liquid(t % 24 / 3 | 0), o, bob, null, null, false);
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 8) % 24, x = 113 + i * 6 + o + Math.round(wave(k, 12));
      const y = 96 - k * 0.6 + bob;
      disc(x, y, i === 1 ? 1.6 : 1, i === 1 ? 1.6 : 1, "#ff8870"); dot(x, y - 1, "#ffc4a8");
    }
    const tg0 = o;
    curve([[108 + tg0, 90 + bob], [106 + tg0, 82 + bob], [109 + tg0, 75 + bob], [113 + tg0, 72 + bob]], "#ffffff", 2);
    rect(108 + tg0, 93 + bob, 2, 2, "#ffffff"); seg(116 + tg0, 61 + bob, 116 + tg0, 68 + bob, "#ffffff", 2);
    curve([[128 + tg0, 93 + bob], [132 + tg0, 86 + bob], [131 + tg0, 78 + bob]], "#dcf4fc", 1);
    put(holdArm(), o, bob);
    return () => {
      twinkle(t, 6, 137 + o, 68, 6, "#ff7a8a");
      twinkle(t, 30, 103 + o, 62, 5, "#ffe66a");
      twinkle(t, 18, 29, 70, 4, "#ffe66a");
      twinkle(t, 40, 134, 112, 3, "#ffe66a");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return char_shopkeeper_apron_hi;
},
function(){
const char_wizard_elder_hi = (() => {
  // 白ひげの大魔導士　12fps・48コマ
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

  const ROBE = mat("0c0c2a 161848 222868 303c8a 4456ac 6078cc 8ea8ec", TX.weave);
  const SNOW = mat("504e74 7a789e a6a4c2 cccce0 e8e8f4 f8f8fe ffffff", TX.hair, 0.25);
  const GOLD = mat("5a2810 8a4812 bc7414 e8a41e ffd03a ffea76 fff9cc", TX.metal);
  const WOOD = mat("241010 42201a 643420 8a4c28 b06c34 d29450", TX.wood);
  const ORB = mat("0a1c6a 1040a4 1a70d4 30a8f0 70dcff c0f6ff ffffff", null, 0.2);
  const SASH = mat("3c1c14 6a3418 96501c c07826 e0a43c f8d070", TX.cloth);
  const BOOT = mat("200e16 3a1a1e 582a26 7a3e2e 9c5a3a c07e50", TX.leather);

  function starMark(x, y, r) {
    fill([[x, y - r], [x + r * 0.3, y - r * 0.3], [x + r, y], [x + r * 0.3, y + r * 0.3], [x, y + r], [x - r * 0.3, y + r * 0.3], [x - r, y], [x - r * 0.3, y - r * 0.3]], "#ffd03a");
    dot(x, y, "#fff9cc");
  }
  function robe(k) {
    return layer("rb" + k, () => {
      const s = Math.sin(k / 6 * Math.PI * 2) * 2.4;
      for (const x of [62, 90]) body(ell(x, 146, 10, 4.6), BOOT);
      body(poly(spline([[60, 72], [92, 72], [98, 94], [103, 120], [112 + s, 145], [96 + s, 148], [76, 145], [56 - s, 148], [40 - s, 145], [50, 120], [54, 94]], true, 4)), ROBE, { form: ell(72, 104, 40, 60), bevel: 4, lift: 0.03 });
      fold([[64, 100], [57, 122], [50 - s, 145]], 3.4, -2); fold([[68, 106], [65, 126], [62 - s, 145]], 1.6, 1);
      fold([[88, 100], [95, 122], [101 + s, 145]], 3.4, -2); fold([[80, 110], [84, 130], [86 + s, 145]], 2, -1);
      tint(poly([[20, 137], [140, 137], [140, 142], [20, 142]]), GOLD);
      seg(46, 143, 106, 143, "#8a4812", 1);
      for (let x = 50; x <= 102; x += 7) { dot(x, 139, "#2a1860"); dot(x + 1, 140, "#2a1860"); dot(x + 2, 139, "#2a1860"); }
      starMark(58, 116, 4.5); starMark(94, 108, 3.5); starMark(86, 128, 5); starMark(66, 130, 3);
      starMark(96, 126, 2.5); starMark(50, 132, 2.5);
      body(poly([[55, 102], [97, 102], [98, 109], [54, 109]], 0.8), SASH, { form: ell(74, 104, 26, 10), bevel: 2 });
      body(tube([[86, 108], [89 + s * 0.5, 126]], 3, 2.4), SASH);
      body(tube([[82, 108], [81 + s * 0.3, 118]], 3, 2.4), SASH);
      body(ell(84, 106, 4, 4), GOLD);
    });
  }
  function leftArm() {
    return layer("la", () => {
      body(poly(spline([[60, 73], [52, 76], [42, 94], [30, 112], [46, 117], [58, 106], [66, 92]], true, 4)), ROBE, { form: ell(50, 90, 20, 30), bevel: 3 });
      curve([[31, 111], [39, 114], [46, 115]], "#ffd03a", 3);
      curve([[32, 113], [39, 116], [45, 117]], "#8a4812", 1);
      fold([[56, 82], [48, 98], [40, 108]], 2, -1);
      starMark(48, 97, 3);
      hand(39, 119, 1);
    });
  }
  function staff() {
    return layer("staff", () => {
      body(tube(spline([[124, 148], [125, 120], [121, 92], [124, 70], [122, 48]], false, 4), 3, 3.4), WOOD);
      body(tube(spline([[122, 50], [112, 42], [111, 30], [116, 24]], false, 5), 3.4, 1.4), WOOD);
      body(tube(spline([[123, 50], [134, 43], [136, 30], [129, 21]], false, 5), 3.4, 1.4), WOOD);
      for (const y of [58, 108]) body(ell(123, y, 4.6, 2.4), GOLD);
      body(ell(124, 147, 4, 3), GOLD);
      seg(123, 76, 122, 90, "#d29450", 1); disc(123, 66, 1.6, 2, "#42201a");
    });
  }
  function crystal(k) {
    return layer("cry" + k, () => {
      body(poly([[123, 15], [131, 27], [127, 40], [119, 40], [115, 27]]), ORB, { form: ell(123, 28, 10, 15), bevel: 2.5, lift: k * 0.07 });
      fill([[123, 18], [123, 38], [118, 28]], k > 1 ? "#c0f6ff" : "#70dcff");
      seg(123, 16, 123, 39, "#c0f6ff", 1); seg(116, 27, 130, 27, "#30a8f0", 1);
      rect(119, 23, 2, 3, "#ffffff"); dot(126, 33, "#ffffff");
    });
  }
  function rightArm() {
    return layer("ra", () => {
      body(poly(spline([[90, 73], [100, 76], [108, 88], [119, 84], [126, 96], [114, 110], [98, 104], [88, 92]], true, 4)), ROBE, { form: ell(100, 88, 22, 22), bevel: 3 });
      curve([[119, 85], [125, 95], [115, 108]], "#ffd03a", 3);
      fold([[94, 80], [104, 94], [116, 100]], 2, -1);
      hand(123, 90, -1);
    });
  }
  function head() {
    return layer("hd", () => {
      for (const s of [-1, 1]) body(blob([[76 + s * 10, 42], [76 + s * 21, 46], [76 + s * 20, 58], [76 + s * 27, 70], [76 + s * 18, 70], [76 + s * 19, 79], [76 + s * 9, 68]]), SNOW, { form: ell(76 + s * 16, 58, 12, 24), bevel: 3 });
      face(76, 52, 15, 14, null, false);
      tone(ell(76, 40, 18, 6), -2);
    });
  }
  function beard(k) {
    return layer("bd" + k, () => {
      const s = Math.sin(k / 8 * Math.PI * 2), a = s * 2, b = Math.sin(k / 8 * Math.PI * 2 - 1.3) * 4;
      body(blob([[60, 57], [68, 62], [76, 63], [84, 62], [92, 57], [94, 70], [99, 78], [92, 81], [94 + a, 93], [87 + a, 92], [87 + b * 0.8, 108], [80 + a, 101], [78 + b, 119], [70 + a, 104], [66 + b * 0.8, 111], [63 + a, 94], [56 + a, 95], [59, 81], [53, 77], [58, 69]]), SNOW, { form: ell(74, 80, 27, 46), bevel: 4 });
      fold([[66, 70], [63, 82], [61 + a, 92]], 1.4, -2);
      fold([[72, 72], [70, 90], [68 + b * 0.7, 108]], 1.6, -2);
      fold([[80, 72], [81, 90], [78 + b, 115]], 1.4, -2);
      fold([[86, 70], [89, 82], [90 + a, 91]], 1.2, -2);
      fold([[69, 72], [66, 88], [66 + b * 0.5, 100]], 1, 1);
      fold([[76, 76], [75, 94], [76 + b * 0.8, 110]], 1, 1);
    });
  }
  function mustache() {
    return layer("mus", () => {
      for (const s of [-1, 1]) {
        body(tube(spline([[76 + s * 2, 62], [76 + s * 9, 65], [76 + s * 16, 67], [76 + s * 21, 73]], false, 5), 4, 0.8), SNOW);
        fold([[76 + s * 4, 63], [76 + s * 11, 66], [76 + s * 18, 70]], 0.7, -2);
      }
      body(ell(76, 58.5, 4.4, 4), SKIN, { lift: 0.03 });
      dot(74, 57, "#fff2de"); dot(75, 56, "#fff2de");
    });
  }
  function hat(k) {
    return layer("hat" + k, () => {
      const s = Math.sin(k / 8 * Math.PI * 2) * 3;
      body(poly(spline([[58, 41], [61, 28], [66, 17], [72, 11], [82, 10], [73 + 14, 11], [46 + s * 1.2 - 2, 14 + s * 0.3], [34 + s, 24 + s * 0.6], [46, 15], [58, 9], [78, 8], [90, 16], [96, 40]].filter((q, i) => i !== 5 && i !== 6 && i !== 7 && i !== 8 && i !== 9), true, 4)), ROBE, { form: ell(74, 28, 24, 28), bevel: 3, lift: 0.04 });
      body(tube(spline([[76, 13], [90, 11], [99 + s * 0.6, 17 + s * 0.3], [101 + s, 27 + s * 0.4]], false, 6), 6, 2), ROBE, { line: 0 });
      body(ell(101 + s, 29 + s * 0.4, 3.6, 3.6), GOLD);
      starMark(70, 24, 4.5); starMark(83, 19, 3); starMark(87, 31, 2.5); starMark(64, 33, 2);
      body(poly([[58, 35], [95, 35], [97, 42], [56, 42]], 0.6), GOLD, { form: ell(74, 36, 24, 10), bevel: 2 });
      disc(76, 38, 3, 3, "#1a70d4"); dot(75, 37, "#c0f6ff");
      body(ell(76, 44, 32, 5.6), ROBE, { lift: 0.04 });
      curve([[46, 45], [60, 48], [76, 49], [92, 48], [106, 45]], "#ffd03a", 1);
    });
  }
  function scene(t) {
    const k = Math.floor(t / 4) % 6, bob = t % 24 < 12 ? 0 : 1;
    put(robe(k));
    put(leftArm(), 0, bob);
    put(head(), 0, bob);
    const shut = t >= 20 && t < 23;
    eye(69, 52 + bob, ["#14306a", "#3a78d0", "#a8e0ff"], shut ? 1 : 0);
    eye(83, 52 + bob, ["#14306a", "#3a78d0", "#a8e0ff"], shut ? 1 : 0);
    put(beard(Math.floor(t / 3) % 8), 0, bob);
    put(mustache(), 0, bob);
    for (const s of [-1, 1]) curve([[76 + s * 2, 48 + bob], [76 + s * 8, 45 + bob], [76 + s * 14, 47 + bob]], "#e8e8f4", 3);
    put(hat(Math.floor(t / 3) % 8), 0, bob);
    put(staff());
    const g = Math.round(1 + wave(t, 24, -1.57));
    put(crystal(g));
    put(rightArm(), 0, 0);
    return () => {
      const halo = 13 + Math.round(2 * wave(t, 24));
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2 + t / 48 * Math.PI, r = halo + (i & 1) * 3;
        const x = 123 + Math.cos(a) * r, y = 28 + Math.sin(a) * r * 1.1;
        if (i % 2 === 0) { dot(x, y, "#30a8f0"); dot(x + 1, y, "#70dcff"); }
      }
      for (let i = 0; i < 4; i++) {
        const u = (t + i * 12) % 48, x = 123 + Math.sin(u / 8 + i * 2) * (8 + i * 2), y = 36 - u * 0.55;
        if (u < 40) spark(x, y, u < 8 || u > 30 ? 1 : 3, "#70dcff");
      }
      twinkle(t, 10, 137, 46, 5, "#70dcff");
      twinkle(t, 34, 107, 18, 4, "#ffe66a");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return char_wizard_elder_hi;
},
function(){
const char_student_boy_hi = (() => {
  // 男子学生　12fps・48コマ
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

  const HAIR = mat("0a0814 15121f 232034 34304c 4c4a6c 706e96 a4a6cc", TX.hair);
  const NAVY = mat("0c0c24 161838 222650 30366a 444c88 606ca8 8c9ace", TX.weave);
  const PACK = mat("360720 62102a 901a2e be2a34 e2443c ff7258 ffaa86", TX.leather);
  const GOLD = mat("5a2810 8a4812 bc7414 e8a41e ffd03a ffea76 fff9cc", TX.metal);
  const SHOE = mat("0e0a16 1c1626 2e2440 473a5e 6d5f86 988cb0", TX.leather);
  const WHITE = mat("77719a a4a0c2 ccccdf e8e9f4 fafbff ffffff", null, 0.2);

  function pack() {
    return layer("pack", () => {
      body(poly(spline([[56, 66], [79, 63], [103, 66], [113, 76], [115, 98], [108, 112], [79, 115], [50, 112], [43, 98], [45, 76]], true, 4)), PACK, { form: ell(76, 86, 40, 34), bevel: 5 });
      for (const s of [-1, 1]) {
        curve([[79 + s * 22, 70], [79 + s * 30, 80], [79 + s * 31, 104]], "#62102a", 2);
        curve([[79 + s * 24, 70], [79 + s * 32, 80], [79 + s * 33, 102]], "#ff7258", 1);
        body(poly([[79 + s * 24, 90], [79 + s * 36, 90], [79 + s * 36, 106], [79 + s * 24, 108]], 2), PACK, { lift: 0.06 });
        seg(79 + s * 26, 94, 79 + s * 34, 94, "#62102a", 1); dot(79 + s * 30, 95, "#ffd03a"); dot(79 + s * 30, 96, "#e8a41e");
      }
    });
  }
  function leg(s) {
    return layer("leg" + s, () => {
      body(tube([[79 + s * 9, 106], [79 + s * 11, 126], [79 + s * 12, 141]], 8.5, 6.5), NAVY);
      fold([[79 + s * 9, 112], [79 + s * 11, 126], [79 + s * 11, 138]], 1, 1);
      body(poly(spline([[79 + s * 5, 139], [79 + s * 18, 138], [79 + s * 24, 144], [79 + s * 23, 148], [79 + s * 4, 148]], true, 4)), SHOE, { form: ell(79 + s * 13, 143, 12, 8), bevel: 2.5 });
      body(poly([[79 + s * 3, 146], [79 + s * 24, 146], [79 + s * 23, 150], [79 + s * 4, 150]], 0.5), WHITE, { bevel: 1.5 });
      curve([[79 + s * 8, 141], [79 + s * 13, 140], [79 + s * 18, 142]], "#988cb0", 1);
      dot(79 + s * 11, 142, "#ffffff"); dot(79 + s * 14, 142, "#ffffff");
    });
  }
  function torso() {
    return layer("torso", () => {
      body(blob([[72, 62], [86, 62], [87, 72], [71, 72]]), SKIN);
      body(poly([[64, 69], [94, 69], [100, 80], [98, 98], [101, 112], [79, 115], [57, 112], [60, 98], [58, 80]], 1.5), NAVY, { form: ell(76, 88, 27, 34), bevel: 4, lift: 0.02 });
      seg(79, 74, 79, 113, "#161838", 2); seg(81, 74, 81, 113, "#606ca8", 1);
      for (const s of [-1, 1]) {
        body(poly([[79 + s * 2, 66], [79 + s * 13, 65], [79 + s * 12, 72], [79 + s * 2, 75]], 0.5), NAVY, { bevel: 2, lift: 0.07 });
        seg(79 + s * 3, 67, 79 + s * 11, 66, "#ffffff", 1);
        fold([[79 + s * 18, 84], [79 + s * 15, 98], [79 + s * 19, 110]], 1.4, -1);
        seg(79 + s * 7, 101, 79 + s * 16, 100, "#161838", 2); seg(79 + s * 7, 103, 79 + s * 16, 102, "#606ca8", 1);
        curve([[79 + s * 12, 68], [79 + s * 19, 78], [79 + s * 18, 92], [79 + s * 21, 104]], "#62102a", 7);
        curve([[79 + s * 12, 68], [79 + s * 19, 78], [79 + s * 18, 92], [79 + s * 21, 104]], "#be2a34", 5);
        curve([[79 + s * 11, 68], [79 + s * 18, 78], [79 + s * 17, 92], [79 + s * 20, 104]], "#ff7258", 1);
        rect(79 + s * 18 - 3, 90, 7, 5, "#8a4812"); rect(79 + s * 18 - 2, 91, 5, 3, "#ffd03a"); dot(79 + s * 18 - 2, 91, "#fff9cc");
      }
      for (const y of [79, 90, 101]) { disc(84, y, 2.6, 2.6, "#8a4812"); disc(84, y, 1.8, 1.8, "#ffd03a"); dot(83, y - 1, "#fff9cc"); }
      rect(65, 82, 7, 2, "#161838"); disc(66, 80, 1, 1, "#ffd03a");
    });
  }
  function downArm() {
    return layer("da", () => {
      body(tube([[62, 76], [52, 92], [50, 106]], 7.4, 5.6), NAVY);
      seg(46, 104, 56, 105, "#ffffff", 1);
      fold([[54, 88], [50, 92], [54, 96]], 1.2, -1);
      hand(50, 112, 1);
    });
  }
  function upperArm() {
    return layer("ua", () => {
      body(tube([[96, 76], [113, 78]], 7.6, 6.4), NAVY);
      fold([[100, 74], [106, 80], [112, 76]], 1.2, -1);
    });
  }
  function waving(k) {
    return layer("wv" + k, () => {
      const a = k * 0.13, ex = 113, ey = 78, ux = Math.sin(a + 0.12), uy = -Math.cos(a + 0.12);
      const q = (l, w) => [ex + ux * l - uy * w, ey + uy * l + ux * w];
      body(tube([q(0, 0), q(21, 0)], 6.2, 5), NAVY);
      seg(q(20, -5)[0], q(20, -5)[1], q(20, 5)[0], q(20, 5)[1], "#ffffff", 2);
      for (let i = 0; i < 4; i++) {
        const w = -5.4 + i * 3.6, len = [39, 42, 41.5, 38][i];
        body(tube([q(30, w * 0.8), q(len, w * 1.25)], 2.3, 2), SKIN, { lift: 0.08 });
      }
      body(tube([q(27, -4), q(34, -10.5)], 2.8, 2.2), SKIN, { lift: 0.08 });
      body(ell(q(28, 0)[0], q(28, 0)[1], 6.6, 6.6), SKIN, { lift: 0.08 });
      curve([q(29, -3), q(26, 0), q(27, 4)], "#d98068", 1);
    });
  }
  function head() {
    return layer("hd", () => {
      face(79, 46, 18, 18);
      tone(ell(79, 31, 20, 6), -1);
      brow(71, 40, 1, "#15121f"); brow(87, 40, -1, "#15121f");
      curve([[80, 51], [81, 53], [79, 53.5]], "#d98068", 1);
      blush(65, 55); blush(93, 55);
      body(poly(spline([[60, 49], [57, 37], [61, 27], [69, 20], [80, 18], [92, 21], [99, 29], [101, 41], [97, 50], [96, 40], [92, 36], [89, 41], [85, 34], [78, 40], [77, 33], [68, 40], [67, 36], [63, 40]], true, 4), 0.4), HAIR, { form: ell(79, 33, 24, 20), bevel: 3, lift: 0.04 });
      body(tube(spline([[79, 20], [80, 12], [87, 10], [91, 14]], false, 5), 3, 0.8), HAIR);
      fold([[66, 28], [72, 23], [80, 21]], 1.4, 2); fold([[86, 23], [93, 26], [97, 33]], 1.2, 1);
      fold([[78, 22], [73, 30], [69, 38]], 1.2, -2); fold([[84, 22], [85, 29], [84, 34]], 1.2, -2); fold([[92, 27], [95, 34], [95, 42]], 1.1, -2);
      fold([[62, 30], [60, 38], [61, 46]], 1, -2);
    });
  }
  function scene(t) {
    const sn = wave(t, 12), L = Math.max(0, Math.round(5 * sn)), R = Math.max(0, Math.round(-5 * sn));
    const b = Math.abs(sn) > 0.7 ? -1 : 0;
    put(pack(), 0, b);
    put(leg(-1), 0, -L); put(leg(1), 0, -R);
    put(torso(), 0, b);
    put(downArm(), -Math.round(sn), b);
    put(head(), 0, b);
    const shut = t >= 30 && t < 33;
    eye(71, 47.5 + b, ["#3a1c10", "#8a5030", "#e8a870"], shut ? 1 : 0);
    eye(87, 47.5 + b, ["#3a1c10", "#8a5030", "#e8a870"], shut ? 1 : 0);
    grin(79, 56.5 + b, 6, 6);
    const k = Math.round(2.4 * wave(t, 12, 0.5));
    put(upperArm(), 0, b);
    put(waving(k), 0, b);
    return () => {
      if (k >= 2) { curve([[105, 33], [103, 38], [104, 44]], "#6e769e", 2); curve([[99, 30], [96, 37], [97, 44]], "#98a4c6", 1); }
      if (k <= -1) { curve([[141, 38], [144, 45], [143, 52]], "#6e769e", 2); curve([[147, 36], [150, 43], [149, 52]], "#98a4c6", 1); }
      if (L >= 4) { disc(53, 148, 2.6, 1.6, "#ccccdf"); disc(48, 150, 1.4, 1, "#ccccdf"); }
      if (R >= 4) { disc(108, 148, 2.6, 1.6, "#ccccdf"); disc(113, 150, 1.4, 1, "#ccccdf"); }
      twinkle(t, 4, 39, 48, 5, "#ffe66a");
      twinkle(t, 26, 143, 72, 5, "#ffe66a");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return char_student_boy_hi;
},
function(){
const char_student_girl_hi = (() => {
  // 女子学生　12fps・48コマ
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

  const HAIR = mat("2c0e12 4e1c1a 742c1e 9a4224 c25e2e e48646 ffb876", TX.hair);
  const WHITE = mat("77719a a4a0c2 ccccdf e8e9f4 fafbff ffffff", TX.cloth, 0.22);
  const NAVY = mat("0e1030 181c48 262e66 364086 4a58a4 6878c4 98a8e4", TX.weave);
  const RED = mat("42071e 72102a a41c30 d02e38 f04c46 ff7a64 ffb098", TX.cloth);
  const BOOK = mat("0e2450 143c78 1a58a8 2a7cd4 50a4f0 8cccff", TX.leather);
  const GOLD = mat("5a2810 8a4812 bc7414 e8a41e ffd03a ffea76 fff9cc", TX.metal);
  const SHOE = mat("200e16 3a1a1e 582a26 7a3e2e 9c5a3a c07e50", TX.leather);

  function hairBack(k) {
    return layer("hb" + k, () => {
      const s = Math.sin(k / 6 * Math.PI * 2) * 2.4;
      body(blob([[82, 17], [99, 21], [109, 34], [108, 54], [111 + s, 70], [117 + s * 1.6, 82], [106 + s, 80], [102 + s, 86], [94, 76], [82, 72], [70, 76], [62 + s, 86], [58 + s, 80], [47 + s * 1.6, 82], [53 + s, 70], [56, 54], [55, 34], [65, 21]]), HAIR, { form: ell(80, 46, 36, 42), bevel: 4 });
      for (const d of [-1, 1]) {
        fold([[82 + d * 20, 36], [82 + d * 24, 58], [82 + d * 30 + s, 79]], 2.2, -2);
        fold([[82 + d * 22, 42], [82 + d * 26, 58], [82 + d * 26 + s, 70]], 1.1, 1);
      }
    });
  }
  function legs() {
    return layer("legs", () => {
      for (const s of [-1, 1]) {
        body(tube([[82 + s * 8, 112], [82 + s * 9, 126]], 5.6, 4.8), SKIN, { lift: 0.06 });
        body(tube([[82 + s * 9, 126], [82 + s * 9.5, 143]], 5.4, 4.6), WHITE);
        seg(82 + s * 9 - 5, 128, 82 + s * 9 + 5, 128, "#364086", 2);
        body(poly(spline([[82 + s * 3, 141], [82 + s * 14, 140], [82 + s * 20, 145], [82 + s * 19, 149], [82 + s * 3, 149]], true, 4)), SHOE, { form: ell(82 + s * 10, 144, 11, 7), bevel: 2.5 });
        curve([[82 + s * 6, 143], [82 + s * 11, 142], [82 + s * 14, 144]], "#c07e50", 1);
        dot(82 + s * 10, 143, "#ffd03a");
      }
    });
  }
  function skirt(k) {
    return layer("sk" + k, () => {
      const s = Math.sin(k / 6 * Math.PI * 2) * 2.4;
      const hem = [[52 + s, 118], [59 + s, 122], [65 + s, 119], [72 + s, 123], [79 + s, 120], [86 + s, 123], [93 + s, 119], [99 + s, 122], [112 + s, 118]];
      body(poly([[69, 96], [95, 96]].concat(hem.slice().reverse()), 0.8), NAVY, { form: ell(78, 108, 34, 28), bevel: 2.5, lift: 0.04 });
      for (let i = 0; i < 5; i++) {
        const tx = 72 + i * 5, bx = 57 + i * 12.5 + s;
        fold([[tx, 99], [bx - 1, 120]], 2.4, -2); fold([[tx + 3, 100], [bx + 5, 119]], 1.2, 1);
      }
      seg(69, 97, 95, 97, "#98a8e4", 1);
    });
  }
  function torso() {
    return layer("torso", () => {
      body(blob([[75, 60], [89, 60], [90, 72], [74, 72]]), SKIN, { lift: 0.06 });
      body(poly([[67, 68], [97, 68], [101, 78], [96, 90], [96, 98], [68, 98], [68, 90], [63, 78]], 1.5), WHITE, { form: ell(79, 82, 23, 26), bevel: 3 });
      body(poly([[67, 68], [76, 66], [82, 80], [88, 66], [97, 68], [98, 76], [82, 90], [66, 76]], 0.8), NAVY, { form: ell(79, 74, 22, 18), bevel: 2, lift: 0.06 });
      curve([[69, 71], [70, 75], [82, 86], [94, 75], [95, 71]], "#ffffff", 1);
      curve([[72, 70], [73, 73], [82, 83], [91, 73], [92, 70]], "#ffffff", 1);
      seg(69, 96, 95, 96, "#364086", 2);
    });
  }
  function scarf(k) {
    return layer("sc" + k, () => {
      const s = Math.sin(k / 6 * Math.PI * 2) * 2.4;
      body(poly([[80, 87], [73 + s, 100], [78 + s, 98], [80 + s, 103], [84, 89]], 0.6), RED, { bevel: 2.5 });
      body(poly([[84, 87], [89 + s, 102], [92 + s, 97], [97 + s, 99], [87, 86]], 0.6), RED, { bevel: 2.5 });
      body(ell(82, 87, 4.6, 4), RED);
      dot(80, 85, "#ffb098"); dot(81, 85, "#ffb098");
    });
  }
  function bookArms() {
    return layer("bk", () => {
      body(poly([[63, 88], [90, 85], [93, 112], [66, 116]], 1), BOOK, { form: ell(76, 99, 24, 26), bevel: 2.5, lift: 0.04 });
      fill([[67, 114], [93, 110], [93, 113], [68, 118]], "#f6eeda");
      seg(68, 115, 92, 111, "#c89d66", 1); seg(67, 118, 93, 114, "#143c78", 2);
      seg(68, 89, 71, 114, "#0e2450", 2); seg(70, 89, 73, 114, "#8cccff", 1);
      body(poly([[75, 93], [86, 92], [87, 101], [76, 102]], 0.6), GOLD, { bevel: 1.5 });
      seg(78, 95, 84, 94.5, "#8a4812", 1); seg(78, 98, 82, 97.6, "#8a4812", 1);
      for (const s of [-1, 1]) {
        body(tube([[82 + s * 17, 73], [82 + s * 24, 90]], 6.4, 4.8), WHITE);
        seg(82 + s * 19, 86, 82 + s * 28, 84, "#364086", 2);
        body(tube([[82 + s * 24, 90], [82 + s * 12, 104]], 4.4, 3.6), SKIN, { lift: 0.06 });
      }
      for (const [x, d] of [[68, 1], [89, -1]]) {
        body(ell(x, 105, 4.6, 5.2), SKIN, { lift: 0.06 });
        for (let i = 0; i < 3; i++) body(cap(x, 102 + i * 3.4, x + d * 7, 102.4 + i * 3.4, 1.9, 1.7), SKIN, { lift: 0.08 });
      }
    });
  }
  function head() {
    return layer("hd", () => {
      face(82, 46, 17, 18);
      brow(74, 41, 1, "#742c1e"); brow(90, 41, -1, "#742c1e");
      dot(83, 53, "#d98068"); dot(83, 54, "#d98068"); dot(82, 54, "#efa582");
      blush(69, 56); blush(95, 56);
      curve([[78, 58.5], [80, 60.5], [82, 61], [84, 60.5], [86, 58.5]], "#a82c48", 1);
      seg(80, 62, 84, 62, "#e0607a", 1);
      body(poly(spline([[63, 52], [61, 36], [66, 26], [76, 20], [89, 20], [99, 27], [103, 38], [102, 52], [98, 41], [93, 38], [89, 40], [86, 32], [80, 40], [78, 33], [72, 41], [70, 35], [66, 43]], true, 4), 0.3), HAIR, { form: ell(82, 34, 24, 21), bevel: 3, lift: 0.04 });
      fold([[70, 28], [76, 23], [84, 22]], 1.6, 2); fold([[90, 24], [96, 28], [100, 36]], 1.3, 1);
      fold([[82, 22], [76, 30], [72, 39]], 1.2, -2); fold([[86, 23], [86, 31], [81, 39]], 1.2, -2); fold([[92, 26], [95, 33], [96, 40]], 1.1, -2);
      for (const s of [-1, 1]) body(tube(spline([[82 + s * 18, 34], [82 + s * 21, 50], [82 + s * 19, 62], [82 + s * 22, 70]], false, 4), 4.4, 1.2), HAIR);
    });
  }
  function ribbon(k) {
    return layer("rb" + k, () => {
      const s = Math.sin(k / 6 * Math.PI * 2) * 2.4;
      body(poly(spline([[101, 27], [110, 15 + s], [119, 14 + s], [119, 24 + s * 0.6], [111, 29]], true, 5)), RED, { bevel: 4 });
      body(poly(spline([[101, 25], [93, 13 - s], [98, 9 - s], [106, 13 - s * 0.6], [105, 23]], true, 5)), RED, { bevel: 4 });
      body(poly([[101, 29], [106 + s, 43], [110 + s, 39], [113 + s, 42], [106, 27]], 0.5), RED, { bevel: 2.5 });
      body(ell(103, 26, 4.6, 4.6), RED);
      fold([[104, 24], [110, 19 + s], [116, 17 + s]], 1, -2); fold([[101, 22], [98, 17 - s], [98, 12 - s]], 1, -2);
      dot(101, 24, "#ffb098"); dot(102, 23, "#ffb098");
    });
  }
  function scene(t) {
    const b = -Math.round(Math.abs(wave(t, 24)) * 2);
    const k = Math.floor(t / 2) % 6;
    put(hairBack(k), 0, b);
    put(legs());
    put(skirt(k), 0, b);
    put(torso(), 0, b);
    put(head(), 0, b);
    const happy = t >= 34 && t < 40;
    eye(74, 48 + b, ["#3a1a14", "#8a4a34", "#f0a070"], happy ? 2 : 0);
    eye(90, 48 + b, ["#3a1a14", "#8a4a34", "#f0a070"], happy ? 2 : 0);
    put(ribbon(Math.floor(t / 3) % 6), 0, b);
    put(bookArms(), 0, b);
    put(scarf(k), 0, b);
    return () => {
      twinkle(t, 8, 43, 34, 6, "#ff8ab0");
      twinkle(t, 24, 122, 66, 5, "#ffe66a");
      twinkle(t, 38, 40, 108, 4, "#ffe66a");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return char_student_girl_hi;
},
function(){
const char_office_worker_hi = (() => {
  // スーツの会社員　12fps・48コマ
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

  const HAIR = mat("140a10 241218 3a1e1e 542c24 72402c 965c3a c48a58", TX.hair);
  const SUIT = mat("0c0e24 141a3a 202a54 2e3c70 40528e 5a70ac 8ca0d0", TX.weave);
  const BACK = mat("08091a 0f1330 181f44 222c58 2e3a6c 3e4c80", TX.weave);
  const WHITE = mat("77719a a4a0c2 ccccdf e8e9f4 fafbff ffffff", null, 0.2);
  const RED = mat("42071e 72102a a41c30 d02e38 f04c46 ff7a64 ffb098", TX.cloth);
  const BAG = mat("24100e 421c14 66301a 8a4622 b0622e d28844 f4b86c", TX.leather);
  const SHOE = mat("0e0a16 1c1626 2e2440 473a5e 6d5f86 a898c4", TX.metal);
  const GOLD = mat("5a2810 8a4812 bc7414 e8a41e ffd03a ffea76 fff9cc", TX.metal);

  // k：1歩分を16コマに分けた姿勢。front：手前の脚
  function leg(k, front) {
    return layer("lg" + k + (front ? "f" : "b"), () => {
      const p = k / 16 * Math.PI * 2 + (front ? 0 : Math.PI);
      const s = Math.sin(p), c = Math.cos(p), lift = Math.max(0, c) * 8;
      const hx = front ? 79 : 85, fx = 82 + 22 * s, fy = 141 - lift;
      const kx = (hx + fx) / 2 + 3 + lift * 0.5, ky = 122 - lift * 0.6;
      const m = front ? SUIT : BACK;
      body(tube([[hx, 99], [kx, ky], [fx, fy]], 9, 6), m);
      fold([[hx + 1, 104], [kx + 2, ky - 2], [fx + 2, fy - 4]], 0.9, 1);
      fold([[kx - 5, ky], [kx, ky + 2]], 1.1, -1);
      body(poly(spline([[fx - 7, fy - 2], [fx + 3, fy - 3], [fx + 9, fy + 2], [fx + 15, fy + 4], [fx + 15, fy + 8], [fx - 7, fy + 8]], true, 4)), SHOE, { form: ell(fx + 3, fy + 2, 14, 8), bevel: 2.5, lift: front ? 0.02 : -0.08 });
      seg(fx - 6, fy + 8, fx + 14, fy + 8, "#0e0a16", 2);
      curve([[fx + 1, fy], [fx + 8, fy + 3], [fx + 12, fy + 5]], "#a898c4", 1);
    });
  }
  function farArm(k) {
    return layer("fa" + k, () => {
      const s = Math.sin(k / 16 * Math.PI * 2);
      const ex = 90 + 8 * s, ey = 88, hx = 92 + 17 * s, hy = 102 - Math.abs(s) * 5;
      body(tube([[88, 70], [ex, ey], [hx, hy]], 7, 4.8), BACK);
      body(ell(hx + 1, hy + 5, 5, 5.5), SKIN, { lift: -0.04 });
    });
  }
  function torso() {
    return layer("torso", () => {
      body(blob([[78, 60], [92, 60], [92, 72], [77, 72]]), SKIN);
      body(poly(spline([[70, 67], [82, 65], [96, 68], [102, 82], [99, 96], [100, 108], [84, 111], [68, 108], [68, 94], [64, 80]], true, 4), 0.6), SUIT, { form: ell(80, 86, 24, 34), bevel: 4, lift: 0.02 });
      body(poly([[80, 65], [95, 67], [92, 84], [89, 88]], 0.5), WHITE, { bevel: 2 });
      body(poly([[85, 68], [90, 68], [90, 72], [86, 72]], 0.8), RED, { bevel: 1.5 });
      body(poly([[86, 73], [89, 73], [93, 87], [89, 92], [85, 87]], 0.6), RED, { form: cap(88, 70, 90, 94, 7, 7), bevel: 1.5 });
      seg(87, 77, 91, 80, "#ffb098", 1); seg(86, 83, 91, 86, "#ffb098", 1);
      body(poly([[80, 64], [87, 68], [82, 71]], 0.4), WHITE, { bevel: 1 });
      body(poly([[92, 68], [97, 66], [96, 72]], 0.4), WHITE, { bevel: 1 });
      body(poly([[76, 66], [80, 65], [89, 92], [82, 90], [78, 80], [82, 79]], 0.4), SUIT, { bevel: 1.5, lift: 0.14 });
      body(poly([[96, 67], [99, 72], [94, 86], [90, 91], [93, 79]], 0.4), SUIT, { bevel: 1.5, lift: 0.1 });
      seg(88, 92, 90, 109, "#141a3a", 2);
      disc(86, 96, 1.6, 1.6, "#ffd03a"); dot(85, 95, "#fff9cc"); disc(87, 103, 1.6, 1.6, "#bc7414");
      seg(70, 93, 78, 94, "#0c0e24", 2); seg(70, 95, 78, 96, "#5a70ac", 1);
      seg(72, 80, 79, 80, "#0c0e24", 1); fill([[74, 76], [78, 76], [77, 80], [74, 80]], "#fafbff");
      fold([[70, 86], [78, 100], [76, 108]], 1.4, -1);
    });
  }
  function bagArm(k) {
    return layer("ba" + k, () => {
      const s = Math.sin(k / 16 * Math.PI * 2);
      const sx = 72, sy = 74, ex = 70 - 8 * s, ey = 91, hx = 72 - 17 * s, hy = 105 - Math.abs(s) * 5;
      const bx = hx - s * 3, by = hy + 6;
      curve([[bx - 8, by + 6], [bx - 6, by - 2], [bx + 6, by - 2], [bx + 8, by + 6]], "#24100e", 5);
      curve([[bx - 8, by + 6], [bx - 6, by - 2], [bx + 6, by - 2], [bx + 8, by + 6]], "#b0622e", 3);
      body(poly([[bx - 17, by + 4], [bx + 17, by + 4], [bx + 19, by + 27], [bx - 19, by + 27]], 2), BAG, { form: ell(bx - 3, by + 14, 24, 20), bevel: 3, lift: 0.03 });
      body(poly([[bx - 17, by + 4], [bx + 17, by + 4], [bx + 16, by + 14], [bx + 3, by + 18], [bx - 3, by + 18], [bx - 16, by + 14]], 1), BAG, { bevel: 2.5, lift: 0.08 });
      for (const x of [-11, 11]) { rect(bx + x - 1, by + 10, 3, 14, "#66301a"); rect(bx + x - 2, by + 13, 5, 4, "#ffd03a"); dot(bx + x, by + 15, "#5a2810"); }
      body(ell(bx, by + 17, 3.4, 3), GOLD);
      for (let x = -15; x <= 15; x += 4) dot(bx + x, by + 24, "#f4b86c");
      body(tube([[sx, sy], [ex, ey], [hx, hy - 2]], 7.6, 5.2), SUIT);
      seg(hx - 5, hy - 4, hx + 4, hy - 3, "#fafbff", 2);
      body(ell(hx, hy + 2, 6, 5.6), SKIN);
      for (const x of [-3, 0, 3]) seg(hx + x, hy + 2, hx + x, hy + 6, "#d98068", 1);
    });
  }
  function head() {
    return layer("hd", () => {
      body(blob([[82, 25], [101, 30], [105, 45], [103, 56], [96, 64], [87, 66], [74, 61], [66, 50], [68, 34]]), SKIN, { form: ell(86, 42, 26, 27), bevel: 3, lift: 0.1 });
      body(ell(104, 50, 3.4, 3), SKIN, { line: 0, lift: 0.1 });
      seg(102, 53, 105, 53, "#b05a58", 1);
      brow(87, 40, 1, "#241218"); curve([[97, 39], [100, 38.5], [103, 40]], "#241218", 2);
      blush(84, 55);
      curve([[91, 58], [94, 60], [98, 59], [100, 57]], "#8a2c3c", 2);
      seg(94, 62, 97, 62, "#f09a80", 1);
      body(poly(spline([[68, 58], [61, 46], [61, 32], [68, 22], [80, 17], [94, 18], [104, 25], [109, 33], [101, 33], [105, 40], [96, 35], [86, 34], [80, 38], [78, 48], [75, 46], [75, 56]], true, 4), 0.3), HAIR, { form: ell(81, 34, 27, 24), bevel: 3, lift: 0.04 });
      fold([[70, 28], [80, 21], [94, 21]], 1.8, 2); fold([[92, 22], [82, 27], [72, 38]], 1.3, -2); fold([[101, 28], [90, 29], [78, 37]], 1.3, -2);
      fold([[66, 34], [64, 46], [68, 55]], 1.3, -2); fold([[97, 22], [104, 28], [107, 32]], 1, 1);
      body(ell(76, 49, 4.4, 5.6), SKIN, { lift: 0.06 });
      curve([[77, 46], [74.5, 49], [76, 52]], "#d98068", 1);
    });
  }
  function scene(t) {
    const k = t % 16, c = Math.cos(k / 16 * Math.PI * 2);
    const b = Math.abs(c) > 0.7 ? -2 : Math.abs(c) > 0.35 ? -1 : 0;
    put(farArm(k), 0, b);
    put(leg(k, false));
    put(leg(k, true));
    put(torso(), 0, b);
    put(head(), 0, b);
    const shut = t >= 26 && t < 29;
    eye(89, 46 + b, ["#2a140c", "#6a3a2a", "#c89068"], shut ? 1 : 0);
    eye(100, 46 + b, ["#2a140c", "#6a3a2a", "#c89068"], shut ? 1 : 0);
    put(bagArm(k), 0, b);
    return () => {
      const d = t % 8;
      if (d < 4) { disc(56 - d * 3, 149 - d * 0.5, 2.4 - d * 0.4, 1.6 - d * 0.25, "#ccccdf"); }
      for (let i = 0; i < 3; i++) {
        const u = (t * 3 + i * 16) % 48, y = 56 + i * 26;
        if (u < 30) seg(42 - u * 0.5, y, 50 - u * 0.5, y, "#8c9ac8", 1);
      }
      twinkle(t, 16, 124, 27, 6, "#ffe66a");
      twinkle(t, 36, 119, 78, 4, "#ffe66a");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return char_office_worker_hi;
},
function(){
const char_farmer_straw_hi = (() => {
  // 麦わら帽の農家　12fps・48コマ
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

  const TAN = mat("5e2422 8a3e30 b45c3e d47e52 ec9e68 fcbc86 ffdcb0", TX.skin, 0.22);
  const STRAW = mat("5c3410 8a5416 b87a1c daa02a f0c244 ffe06c fff6b0", (x, y) => ((((x + y) >> 2) + ((x - y + 164) >> 2)) & 1 ? 0.07 : -0.08) + ((x + 2 * y) % 5 === 0 ? -0.07 : 0));
  const SHIRT = mat("42071e 72102a a41c30 d02e38 f04c46 ff7a64 ffb098", TX.cloth);
  const DENIM = mat("0e1a44 16286a 223e92 325cbc 4c80da 74a8f0 acd0ff", (x, y) => (((x + y * 2) % 4 === 0) ? -0.09 : 0.01) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14);
  const BASKET = mat("2e140c 522410 7a3c18 a45a22 cc7c30 eca44c ffd080", TX.wood);
  const TOMATO = mat("4a0618 7a0c1e ae1822 da2c24 f84a2c ff7c48 ffb888", null, 0.2);
  const LEAF = mat("0e2c1e 185030 26762e 46a034 78c444 b4e268", null);
  const HAIR = mat("241010 42201a 643420 8a4c28 b06c34 d29450", TX.hair);
  const BOOT = mat("260f14 481d1c 6a2f20 8c4528 b06234 d48c4a", TX.leather);

  function legs() {
    return layer("legs", () => {
      for (const s of [-1, 1]) {
        body(tube([[80 + s * 11, 108], [80 + s * 15, 140]], 10, 8), DENIM);
        fold([[80 + s * 8, 124], [80 + s * 14, 127], [80 + s * 21, 124]], 1.2, -1);
        seg(80 + s * 7, 137, 80 + s * 23, 136, "#74a8f0", 2);
        body(poly(spline([[80 + s * 7, 139], [80 + s * 22, 138], [80 + s * 29, 145], [80 + s * 28, 150], [80 + s * 7, 150]], true, 4)), BOOT, { form: ell(80 + s * 16, 144, 13, 9), bevel: 3 });
        seg(80 + s * 7, 149, 80 + s * 27, 149, "#260f14", 2);
        curve([[80 + s * 11, 142], [80 + s * 17, 141], [80 + s * 23, 144]], "#d48c4a", 1);
      }
    });
  }
  function torso() {
    return layer("torso", () => {
      body(blob([[73, 60], [87, 60], [88, 72], [72, 72]]), TAN);
      body(poly(spline([[68, 68], [92, 68], [104, 76], [102, 96], [105, 114], [80, 118], [55, 114], [58, 96], [56, 76]], true, 4)), SHIRT, { form: ell(77, 90, 30, 36), bevel: 4 });
      for (let x = 60; x <= 104; x += 9) tone(poly([[x, 60], [x + 3, 60], [x + 3, 120], [x, 120]]), -1);
      for (let y = 74; y <= 114; y += 9) tone(poly([[40, y], [120, y], [120, y + 3], [40, y + 3]]), -1);
      for (let x = 65; x <= 104; x += 9) seg(x, 72, x, 110, "#ff7a64", 1);
      for (const s of [-1, 1]) body(poly([[80 + s * 1, 72], [80 + s * 9, 66], [80 + s * 13, 73], [80 + s * 5, 79]], 0.5), SHIRT, { bevel: 2, lift: 0.1 });
      body(poly([[66, 86], [94, 86], [96, 100], [102, 104], [101, 118], [80, 122], [59, 118], [58, 104], [64, 100]], 1), DENIM, { form: ell(78, 100, 28, 30), bevel: 3, lift: 0.04 });
      for (const s of [-1, 1]) {
        body(tube([[80 + s * 12, 89], [80 + s * 17, 70]], 3.2, 3.2), DENIM);
        disc(80 + s * 12, 89, 2.6, 2.6, "#8a4812"); disc(80 + s * 12, 89, 1.8, 1.8, "#ffd03a"); dot(80 + s * 12 - 1, 88, "#fff9cc");
      }
      curve([[70, 93], [80, 94], [90, 93]], "#acd0ff", 1);
      for (let x = 69; x <= 91; x += 3) dot(x, 91, "#ffd03a");
    });
  }
  function head() {
    return layer("hd", () => {
      face(80, 47, 17, 17, TAN);
      for (const s of [-1, 1]) {
        body(blob([[80 + s * 14, 34], [80 + s * 21, 40], [80 + s * 19, 52], [80 + s * 15, 47]]), HAIR);
        brow(80 + s * 9, 42.5, -s, "#42201a");
      }
      curve([[81, 50], [83, 53], [80, 54]], "#b45c3e", 1);
      blush(67, 55); blush(93, 55);
      dot(70, 58, "#b45c3e"); dot(73, 59, "#b45c3e"); dot(87, 59, "#b45c3e"); dot(90, 58, "#b45c3e");
      tone(poly([[62, 30], [98, 30], [98, 42], [80, 39], [62, 42]]), -2);
    });
  }
  function hat() {
    return layer("hat", () => {
      body(ell(80, 33, 38, 10.5), STRAW, { form: ell(76, 30, 46, 22), bevel: 3, lift: 0.04 });
      for (let r = 0.62; r < 0.96; r += 0.14) curve([[80 - 38 * r, 33], [80 - 24 * r, 33 + 9 * r], [80, 33 + 10.4 * r], [80 + 24 * r, 33 + 9 * r], [80 + 38 * r, 33]], "#b87a1c", 1);
      for (const [x, y] of [[43, 35], [50, 40], [112, 40], [118, 34]]) seg(x, y, x + (x < 80 ? -3 : 3), y + 1, "#daa02a", 1);
      body(poly(spline([[60, 32], [61, 19], [70, 11], [80, 10], [91, 11], [99, 19], [100, 32], [80, 35]], true, 4)), STRAW, { form: ell(78, 25, 22, 20), bevel: 3, lift: 0.02 });
      body(poly([[60, 24], [80, 27], [100, 24], [100, 31], [80, 35], [60, 31]], 0.5), SHIRT, { form: cap(60, 28, 100, 28, 9, 9), bevel: 1.5 });
      curve([[60, 25], [80, 28], [100, 25]], "#ffb098", 1);
      body(ell(96, 28, 3.4, 3.4), LEAF); dot(95, 27, "#fff6b0");
    });
  }
  function tomato(x, y, r) {
    body(ell(x, y, r, r * 0.9), TOMATO);
    fill([[x - 4, y - r + 1], [x - 1, y - r], [x, y - r - 3], [x + 1, y - r], [x + 5, y - r + 1], [x + 1, y - r + 2], [x, y - r + 4], [x - 1, y - r + 2]], "#26762e");
    dot(x, y - r - 3, "#78c444"); dot(x, y - r - 2, "#46a034"); dot(x - 2, y - r + 1, "#78c444");
    disc(x - r * 0.4, y - r * 0.35, 1.6, 1.3, "#ffdcc8"); dot(x - r * 0.4 - 1, y - r * 0.35 - 1, "#ffffff");
  }
  function basket() {
    return layer("bsk", () => {
      tomato(66, 94, 8); tomato(80, 90, 8.6); tomato(95, 94, 8);
      tomato(58, 100, 7.4); tomato(73, 100, 8.4); tomato(89, 100, 8.4); tomato(102, 100, 7.4);
      body(poly([[47, 102], [113, 102], [103, 128], [57, 128]], 2), BASKET, { form: ell(76, 108, 42, 30), bevel: 4, lift: 0.04 });
      for (let row = 0; row < 4; row++) {
        const y = 108 + row * 5.5, x0 = 51 + row * 2, x1 = 109 - row * 2;
        for (let x = x0 + (row & 1) * 4; x < x1 - 3; x += 8) {
          body(poly([[x, y], [x + 5, y], [x + 5, y + 3.6], [x, y + 3.6]], 0.8), BASKET, { bevel: 1.8, lift: 0.13, line: 0 });
          seg(x, y + 5, x + 6, y + 5, "#2e140c", 1);
        }
      }
      body(tube([[46, 103], [80, 105], [114, 103]], 3.6, 3.6), BASKET, { lift: 0.08 });
      for (let x = 50; x < 112; x += 5) seg(x, 101, x + 3, 106, "#522410", 1);
    });
  }
  function leftArm() {
    return layer("la", () => {
      body(tube([[60, 77], [46, 95]], 8.6, 6.8), SHIRT);
      body(cap(47, 93, 49, 97, 7, 7), SHIRT, { lift: 0.1 });
      body(tube([[47, 98], [55, 114]], 6, 5), TAN);
      body(ell(57, 116, 7, 6.5), TAN);
      for (let i = 0; i < 3; i++) body(cap(58, 112 + i * 4, 66, 112.6 + i * 4, 2.3, 2), TAN, { lift: 0.05 });
    });
  }
  function rightArm() {
    return layer("ra", () => {
      body(tube([[100, 77], [114, 95]], 8.6, 6.8), SHIRT);
      body(cap(113, 93, 111, 97, 7, 7), SHIRT, { lift: 0.1 });
      body(tube([[113, 98], [105, 114]], 6, 5), TAN);
      body(ell(103, 116, 7, 6.5), TAN);
      for (let i = 0; i < 3; i++) body(cap(102, 112 + i * 4, 94, 112.6 + i * 4, 2.3, 2), TAN, { lift: 0.05 });
    });
  }
  function scene(t) {
    const w = wave(t, 24), sw = Math.round(3 * w), b = Math.abs(w) > 0.6 ? 1 : 0;
    put(legs());
    put(torso(), 0, b);
    put(head(), 0, b);
    const open = t >= 30 && t < 38;
    eye(71, 47 + b, ["#2a140c", "#6a3a2a", "#c89068"], open ? 0 : 2);
    eye(89, 47 + b, ["#2a140c", "#6a3a2a", "#c89068"], open ? 0 : 2);
    grin(80, 57.5 + b, 7, 7);
    put(hat(), 0, b);
    put(basket(), sw, b);
    put(leftArm(), sw, b);
    put(rightArm(), sw, b);
    return () => {
      twinkle(t, 6, 61, 17 + b, 7, "#ffe66a");
      twinkle(t, 26, 112, 27 + b, 5, "#ffe66a");
      twinkle(t, 16, 78 + sw, 85 + b, 4, "#ffc0a0");
      twinkle(t, 38, 99 + sw, 91 + b, 3, "#ffc0a0");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return char_farmer_straw_hi;
},
function(){
const char_fisherman_rod_hi = (() => {
  // 釣り好きのおじさん　12fps・48コマ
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

  const TAN = mat("5e2422 8a3e30 b45c3e d47e52 ec9e68 fcbc86 ffdcb0", TX.skin, 0.22);
  const BEIGE = mat("3e2a1c 644830 8c6a44 b08e5c d0b07c ead09c fff0c4", TX.cloth);
  const SHIRT = mat("1c2a44 2a4264 3c5e86 5480a8 74a4c8 a0c8e2 d0ecf8", TX.weave);
  const OLIVE = mat("18200e 2c3416 444c20 60682c 7e863e a0a656 c8ca80", TX.weave);
  const BOOT = mat("0c2a20 12422c 1c6038 2a8046 44a258 70c470 b0e8a0", TX.metal);
  const HAIR = mat("34304c 55506e 787492 9c9ab4 c0bed2 e2e2ee ffffff", TX.hair);
  const WOOD = mat("2e140c 522410 7a3c18 a45a22 cc7c30 eca44c ffd080", TX.wood);
  const STEEL = mat("272648 464a72 6b739c 95a1c4 c1cde4 e8f0fc ffffff", TX.metal);
  const PAIL = mat("0e1c54 14307c 1c4ca8 2a70d0 4c98ec 84c4ff c4e8ff", TX.metal);
  const FISH = mat("5a1c10 8c3014 c04e18 ec7a20 ffa838 ffd068 fff0a8", (x, y) => (((x + (y >> 1) * 2) % 4 === 0) ? -0.12 : 0.02));

  function legs() {
    return layer("legs", () => {
      for (const s of [-1, 1]) {
        body(tube([[63 + s * 9, 106], [63 + s * 14, 134]], 10, 8), OLIVE);
        fold([[63 + s * 6, 120], [63 + s * 12, 124], [63 + s * 18, 121]], 1.3, -1);
        body(poly(spline([[63 + s * 7, 130], [63 + s * 22, 129], [63 + s * 23, 142], [63 + s * 29, 145], [63 + s * 28, 150], [63 + s * 7, 150]], true, 4)), BOOT, { form: ell(63 + s * 16, 140, 14, 16), bevel: 3 });
        seg(63 + s * 8, 131, 63 + s * 21, 130, "#b0e8a0", 2); seg(63 + s * 7, 149, 63 + s * 27, 149, "#0c2a20", 2);
        curve([[63 + s * 11, 135], [63 + s * 11, 143], [63 + s * 15, 145]], "#b0e8a0", 1);
      }
    });
  }
  function torso() {
    return layer("torso", () => {
      body(blob([[56, 58], [70, 58], [72, 72], [54, 72]]), TAN);
      body(poly(spline([[50, 67], [72, 67], [85, 76], [83, 96], [87, 112], [63, 116], [39, 112], [43, 96], [41, 76]], true, 4)), SHIRT, { form: ell(60, 88, 28, 34), bevel: 4 });
      for (const s of [-1, 1]) {
        body(poly([[63 + s * 6, 68], [63 + s * 16, 70], [63 + s * 22, 88], [63 + s * 23, 109], [63 + s * 4, 111], [63 + s * 3, 90]], 1), BEIGE, { form: ell(63 + s * 8, 88, 22, 30), bevel: 3, lift: 0.03 });
        body(poly([[63 + s * 7, 80], [63 + s * 17, 80], [63 + s * 17, 88], [63 + s * 7, 88]], 1), BEIGE, { bevel: 2, lift: 0.1 });
        body(poly([[63 + s * 6, 94], [63 + s * 20, 94], [63 + s * 20, 106], [63 + s * 6, 106]], 1.5), BEIGE, { bevel: 2.5, lift: 0.08 });
        seg(63 + s * 7, 97, 63 + s * 19, 97, "#644830", 1); dot(63 + s * 13, 98, "#3e2a1c"); dot(63 + s * 12, 84, "#3e2a1c");
        body(poly([[63 + s * 1, 68], [63 + s * 9, 65], [63 + s * 11, 73], [63 + s * 4, 77]], 0.5), SHIRT, { bevel: 2, lift: 0.1 });
      }
      for (const y of [80, 89, 98]) { disc(63, y, 1.5, 1.5, "#e8f0fc"); dot(63, y + 2, "#1c2a44"); }
      seg(43, 109, 83, 109, "#2c3416", 3);
    });
  }
  function head() {
    return layer("hd", () => {
      face(63, 48, 17, 16, TAN);
      for (const s of [-1, 1]) {
        body(blob([[63 + s * 13, 38], [63 + s * 20, 42], [63 + s * 19, 54], [63 + s * 14, 50]]), HAIR);
        curve([[63 + s * 4, 41.5], [63 + s * 9, 40], [63 + s * 14, 42]], "#c0bed2", 3);
      }
      for (let i = 0; i < 34; i++) {
        const a = 0.25 + i / 33 * 2.64, x = 63 + Math.cos(a) * (12 + (i % 3) * 1.3), y = 53 + Math.sin(a) * (8 + (i % 2) * 2);
        dot(x, y, "#9c6a5c");
      }
      for (const s of [-1, 1]) body(tube(spline([[63 + s, 55], [63 + s * 8, 57], [63 + s * 14, 55]], false, 5), 3.6, 1.2), HAIR);
      body(ell(63, 51.5, 4.4, 3.8), TAN, { lift: 0.05 });
      dot(61, 50, "#ffdcb0"); dot(62, 50, "#ffdcb0");
      blush(50, 54); blush(76, 54);
    });
  }
  function hat() {
    return layer("hat", () => {
      body(poly(spline([[46, 36], [48, 23], [55, 17], [71, 17], [78, 23], [80, 36]], true, 4)), BEIGE, { form: ell(61, 28, 20, 18), bevel: 3 });
      body(poly([[46, 29], [80, 29], [81, 36], [45, 36]], 0.6), OLIVE, { form: cap(45, 33, 81, 33, 9, 9), bevel: 1.5 });
      body(poly(spline([[38, 41], [46, 34], [63, 35], [80, 34], [89, 42], [78, 41], [63, 40], [48, 41]], true, 5)), BEIGE, { bevel: 3, lift: 0.03 });
      curve([[42, 40], [52, 37], [63, 37.5], [75, 37], [85, 40]], "#8c6a44", 1);
      body(ell(52, 30, 3.2, 4), FISH); dot(51, 28, "#ffffff"); curve([[53, 33], [55, 36], [53, 38]], "#6b739c", 1);
      disc(70, 31, 2.4, 2.4, "#2a70d0"); dot(69, 30, "#c4e8ff");
      seg(61, 27, 61, 32, "#d02e38", 3); dot(61, 26, "#fff0a8");
      seg(54, 20, 70, 20, "#8c6a44", 1);
    });
  }
  // k：しなりの強さ 0〜6
  function rod(k) {
    return layer("rod" + k, () => {
      const b = k / 6;
      const p = spline([[68, 111], [95, 72 - 2 * b], [117 + 5 * b, 41 - b], [132 + 6 * b, 17 + 17 * b]], false, 6);
      body(tube(p, 3, 0.8), WOOD);
      for (const i of [6, 11, 15]) { disc(p[i][0] + 1, p[i][1] + 1, 1.8, 1.8, "#95a1c4"); dot(p[i][0] + 1, p[i][1] + 1, "#272648"); }
      body(tube([[68, 111], [80, 94]], 4, 3.6), BEIGE, { lift: -0.1 });
      for (let i = 1; i < 6; i++) seg(68 + i * 2 - 3, 111 - i * 2.8 - 2, 68 + i * 2 + 3, 111 - i * 2.8 + 2, "#644830", 1);
    });
  }
  function reel() {
    return layer("reel", () => {
      body(ell(87, 92, 6.4, 6.4), STEEL);
      disc(87, 92, 3.4, 3.4, "#464a72"); disc(87, 92, 1.6, 1.6, "#e8f0fc");
    });
  }
  function arms() {
    return layer("arms", () => {
      body(tube([[45, 75], [44, 93], [60, 100]], 8, 5.6), SHIRT);
      body(cap(54, 99, 58, 100, 6, 6), SHIRT, { lift: 0.1 });
      body(ell(72, 103, 7, 6.6), TAN);
      for (let i = 0; i < 3; i++) body(cap(71 + i * 1.6, 99 + i * 3.8, 79 + i * 1.6, 102 + i * 3.6, 2.2, 2), TAN, { lift: 0.04 });
      body(tube([[80, 75], [92, 86], [86, 88]], 7.6, 5.4), SHIRT);
      body(ell(81, 89, 6.6, 6.4), TAN);
      for (let i = 0; i < 3; i++) body(cap(76 + i * 2.6, 85 + i * 3, 83 + i * 2.6, 89 + i * 3, 2.1, 1.9), TAN, { lift: 0.04 });
    });
  }
  function pail() {
    return layer("pail", () => {
      body(ell(127, 125, 19, 5.4), PAIL, { lift: -0.2 });
      disc(127, 125.5, 16, 3.6, "#2a70d0"); seg(116, 125, 124, 124, "#c4e8ff", 1); seg(132, 127, 139, 126, "#84c4ff", 1);
      body(poly([[108, 126], [118, 129], [127, 130], [136, 129], [146, 126], [141, 148], [127, 150], [113, 148]], 1), PAIL, { form: cap(127, 118, 127, 152, 20, 16), bevel: 2 });
      curve([[110, 133], [127, 136], [144, 133]], "#e8f0fc", 2); curve([[113, 144], [127, 147], [141, 144]], "#95a1c4", 2);
      curve([[109, 126], [112, 137], [127, 142], [142, 137], [145, 126]], "#464a72", 1);
    });
  }
  function fish(k) {
    return layer("fish" + k, () => {
      const s = (k - 1) * 3;
      body(poly(spline([[124, 126], [121, 117], [126, 110], [132, 114], [133, 126]], true, 5)), FISH, { bevel: 4 });
      body(poly([[126, 112], [118 + s, 101], [127 + s * 0.6, 106], [137 + s, 102], [131, 113]], 0.6), FISH, { bevel: 2.5, lift: -0.05 });
      seg(127, 111, 123 + s, 104, "#8c3014", 1); seg(129, 111, 133 + s, 105, "#8c3014", 1);
      disc(126, 119, 2.2, 2.4, "#2a0c0a"); dot(125, 118, "#ffffff"); curve([[123, 124], [126, 125.5], [129, 124]], "#8c3014", 1);
    });
  }
  function scene(t) {
    const bend = Math.min(1, pulse(t, 10, 15, 20, 26) + 0.7 * pulse(t, 28, 31, 34, 40));
    const b = t % 24 < 12 ? 0 : 1, k = Math.round(bend * 6);
    put(legs());
    put(torso(), 0, b);
    put(head(), 0, b);
    const open = t >= 12 && t < 26;
    eye(54.5, 47 + b, ["#2a140c", "#6a3a2a", "#c89068"], open ? 0 : 2);
    eye(71.5, 47 + b, ["#2a140c", "#6a3a2a", "#c89068"], open ? 0 : 2);
    if (open) disc(63, 61 + b, 3, 2.6, "#8c2444"); else curve([[59, 60 + b], [63, 62 + b], [67, 60 + b]], "#7a2838", 2);
    put(hat(), 0, b);
    put(rod(k));
    put(reel());
    put(arms(), 0, b);
    const a = bend > 0.3 ? t / 3 * Math.PI : 0.6;
    seg(87, 92, 87 + 6 * Math.cos(a), 92 + 6 * Math.sin(a), "#272648", 2);
    disc(87 + 7 * Math.cos(a), 92 + 7 * Math.sin(a), 1.8, 1.8, "#d02e38");
    const q = k / 6, tx = 132 + 6 * q, ty = 17 + 17 * q;
    const fx = 144 + Math.round(wave(t, 16) * 2), fy = 64 + Math.round(9 * q) + Math.round(wave(t, 12) * 2);
    curve([[tx, ty], [(tx + fx) / 2 + 3 * (1 - q), (ty + fy) / 2], [fx, fy - 7]], "#6b739c", 1);
    disc(fx, fy, 4.6, 5.6, "#fafbff"); disc(fx, fy - 2, 4.6, 3.6, "#d02e38");
    seg(fx - 4, fy, fx + 4, fy, "#272648", 1); seg(fx, fy - 9, fx, fy - 6, "#272648", 2);
    rect(fx - 3, fy - 4, 2, 2, "#ff9a84"); seg(fx, fy + 6, fx, fy + 9, "#6b739c", 1);
    curve([[fx, fy + 9], [fx - 1, fy + 13], [fx - 4, fy + 11]], "#95a1c4", 1);
    put(pail());
    put(fish(Math.round(1 + wave(t, 12))), 0, 0, null, null, false);
    curve([[109, 127], [118, 130], [127, 131], [136, 130], [145, 127]], "#c4e8ff", 2);
    return () => {
      if (bend > 0.4) {
        const u = t % 4;
        for (const s of [-1, 1]) { disc(fx + s * (8 + u * 1.6), fy + 2 - u * 1.6, 1.6, 2, "#84c4ff"); dot(fx + s * (8 + u * 1.6), fy + 1 - u * 1.6, "#ffffff"); }
      }
      twinkle(t, 17, 150, 46, 4, "#70dcff");
      twinkle(t, 2, 114, 114, 4, "#ffe66a");
      twinkle(t, 34, 30, 30, 4, "#ffe66a");
    };
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return char_fisherman_rod_hi;
}
]);
