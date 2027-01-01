window.pixelBatch("9401-iso",[
function(){
const food_nikuman_mini_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54;

  const parseHex = h => {
    const n = parseInt(h.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.45, tintD = [52, 26, 58], tintL = [255, 250, 236]) => {
    const b = parseHex(h);
    return [mix(b, tintD, dk), mix(b, tintD, dk * 0.48), b, mix(b, tintL, 0.28), mix(b, tintL, 0.58)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const paper = ramp("#e8d6bc", 0.36, [74, 48, 56], [255, 249, 236]);
  const paperEdge = ramp("#cdb290", 0.42, [74, 48, 56], [255, 246, 228]);
  const dough = ramp("#f4eff4", 0.32, [82, 74, 114], [255, 255, 255]);
  const doughCrease = ramp("#d5cee0", 0.38, [70, 62, 102], [244, 240, 252]);
  const crumb = ramp("#f0e6d8", 0.34, [96, 74, 88], [255, 252, 244]);
  const paste = ramp("#3c3044", 0.52, [28, 18, 36], [140, 126, 152]);
  const pasteHi = ramp("#6d5e7a", 0.3, [40, 28, 52], [220, 210, 232]);
  const pasteGlint = flat("#d6cce2");

  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const rot = (M, p, v = [0, 0, 0]) => {
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  };
  const end = () => { curM = null; curT = null; };
  const grp = (fn, h) => { const g = gid, s = strong; gid = g || ++nid; strong = h || s; fn(); gid = g; strong = s; };
  const addBox = (cx, cy, cz, a, b, c, mat, pat) => {
    add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  };
  const addEll = (cx, cy, cz, rx, ry, rz, mat, pat, clip) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip });
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6];
      dy = M[1] + M[4] + M[7];
      dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let s = (-B + sq) / A;
      let px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz;
      let nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      if (p.clip) {
        const cl = p.clip;
        const ax = cl[0], av = cl[1], sg = cl[2];
        const vHit = ax === 0 ? px : ax === 1 ? py : pz;
        const dAx = ax === 0 ? dx : ax === 1 ? dy : dz;
        const oAx = ax === 0 ? ox : ax === 1 ? oy : oz;
        if ((vHit - av) * sg < 0) {
          const sLo = (-B - sq) / A;
          const sp = (av - oAx) / dAx;
          if (sp < sLo || sp > s) return false;
          s = sp;
          px = ox + s * dx; py = oy + s * dy; pz = oz + s * dz;
          nx = ax === 0 ? -sg : 0; ny = ax === 1 ? -sg : 0; nz = ax === 2 ? -sg : 0;
        }
      }
      hs = s; hlx = px; hly = py; hlz = pz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return true;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.32, LY = 0.44, LZ = 0.84;
  const LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.36 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 7 + LOOP) % 14 >= 9) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.9);
      const y = s[1] - k;
      mist.push([x, y]);
      if (k < h - 5) mist.push([x + 1, y]);
    }
  }

  function build(t) {
    const bob = Math.sin(t / LOOP * Math.PI * 2);
    const open = 0.35 * Math.sin(t / LOOP * Math.PI * 2);
    const gl = (t % 24) / 24;

    // 敷き紙（クッキングペーパー）
    const sheetPat = (x, y, z) => {
      if (Math.abs(x) > 15.2 || Math.abs(y) > 13.8) return paperEdge;
      const fold = ((Math.round(x + y) + 60) % 7 === 0) ? 1 : 0;
      return fold && z > 0.4 ? paperEdge : paper;
    };
    addBox(0, 0, 0.2, 16.8, 15.2, 0.9, paper, sheetPat);
    addBox(-15.5, 13.2, 0.6, 1.8, 1.8, 0.8, paperEdge);
    addBox(14.8, -12.6, 0.6, 1.8, 1.8, 0.8, paperEdge);

    // 左奥側の半分（割れ目が手前右を向く）
    const bunPat = side => (x, y, z) => {
      if (side < 0 ? x > -1.0 : x < 1.0) {
        const d = Math.hypot(y, z - 9.0);
        if (d < 8.8) return paste;
        if (d < 11.4) return crumb;
        return doughCrease;
      }
      const ang = Math.atan2(y, x);
      const pleat = Math.sin(ang * 9 + 0.4) * (z > 13 ? 1 : 0.4);
      if (z > 18 && Math.hypot(x, y) < 8.5 && pleat > 0.35) return doughCrease;
      if (z > 10 && pleat > 0.72) return doughCrease;
      return dough;
    };

    const pastePat = off => (x, y, z) => {
      const sheen = (y + z * 0.7) - (gl * 26 - 10 + off);
      if (sheen > -1.1 && sheen < 0.7 && z > 7.2 && y > -4) return pasteGlint;
      if (sheen >= 0.7 && sheen < 2.2 && z > 6.2) return pasteHi;
      if (((Math.floor(x * 2 + y * 3 + z * 2) + 80) % 13) === 0 && z > 6) return pasteHi;
      return paste;
    };

    // 左の半分
    grp(() => {
      rot(mul(Ry(-0.24 - open * 0.03), Rx(0.05)), [-11, 0, 2], [-2.0 - open * 0.4, -0.4, bob * 0.25]);
      addEll(-1.6, 0, 11.5, 13.6, 13.2, 11.4, dough, bunPat(-1), [0, -0.5, -1]);
      addEll(-0.8, 0.2, 10.4, 5.4, 8.8, 8.2, paste, pastePat(-2));
      addEll(1.8, 1.4, 8.6, 4.0, 6.2, 5.8, paste, pastePat(1));
      end();
    }, true);

    // 右の半分（少し手前へ傾け、割れ目から黒いごまあんが覗く）
    grp(() => {
      rot(mul(Ry(0.28 + open * 0.03), Rx(-0.05)), [11, 0, 2], [2.8 + open * 0.4, 1.6, bob * 0.25]);
      addEll(1.6, 0, 11.5, 13.6, 13.2, 11.4, dough, bunPat(1), [0, 0.5, 1]);
      addEll(0.6, -0.2, 10.2, 5.4, 8.6, 8.0, paste, pastePat(3));
      addEll(-2.4, 1.2, 7.6, 4.4, 5.6, 4.6, paste, pastePat(0));
      end();
    }, true);

    // 湯気（3本）
    steam([-5, -2, 26], 18, t, 0);
    steam([1, 2, 24], 21, t, 2);
    steam([8, -1, 26], 16, t, 4);

    // 艶きらめき
    const tw = (t % 48);
    if (tw >= 6 && tw < 14) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][tw - 6];
      const s = scr(1, 3, 12);
      sparks.push([s[0], s[1], r]);
    }
    if (tw >= 28 && tw < 36) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][tw - 28];
      const s = scr(-6, -4, 19);
      sparks.push([s[0], s[1], r]);
    }
  }

  function render(t) {
    prims = []; mist = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.5)) { c = edge[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) {
      if (s[2] <= 0) continue;
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_nikuman_mini_iso;
},
function(){
const food_corn_cream_croquette_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.46, td = [58, 28, 56], tl = [255, 248, 224]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.48), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const plate = ramp("#f0f3fa", 0.34, [82, 88, 128], [255, 255, 255]);
  const plateRim = ramp("#ccd6ea", 0.38, [70, 78, 120], [248, 251, 255]);
  const crust = ramp("#d98b2c", 0.5, [68, 24, 34], [255, 224, 134]);
  const crustDark = ramp("#ab5f1c", 0.54, [52, 18, 28], [240, 180, 96]);
  const crustCrisp = ramp("#f2b444", 0.42, [82, 36, 30], [255, 242, 174]);
  const cream = ramp("#fbf2dc", 0.26, [120, 102, 118], [255, 255, 255]);
  const creamHi = flat("#fffef6");
  const corn = ramp("#ffd234", 0.4, [130, 62, 18], [255, 250, 180]);
  const herb = ramp("#48a642", 0.46, [24, 46, 36], [154, 232, 120]);

  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const scr = (x, y, z) => { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const rot = (M, p, v = [0, 0, 0]) => {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  };
  const end = () => { curM = null; curT = null; };
  const grp = (fn, h) => { const g = gid, s = strong; gid = g || ++nid; strong = h || s; fn(); gid = g; strong = s; };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat, clip) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip });
  const ovalCyl = (cx, cy, z0, z1, rx, ry, mat, pat) => {
    const seg = 14, pts = [];
    for (let i = 0; i < seg; i++) { const a = i * Math.PI * 2 / seg; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    const pl = [];
    for (let i = 0; i < seg; i++) {
      const p = pts[i], q = pts[(i + 1) % seg];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    add(0, { pl, c: [cx, cy, (z0 + z1) * 0.5], r: Math.hypot(Math.max(rx, ry), (z1 - z0) * 0.5), mat, pat });
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let s = (-B + sq) / A;
      let px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz;
      let nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      if (p.clip) {
        const [ax, av, sg] = p.clip;
        const vh = ax === 0 ? px : ax === 1 ? py : pz;
        if ((vh - av) * sg < 0) {
          const sLo = (-B - sq) / A;
          const sp = (av - (ax === 0 ? ox : ax === 1 ? oy : oz)) / (ax === 0 ? dx : ax === 1 ? dy : dz);
          if (sp < sLo || sp > s) return false;
          s = sp; px = ox + s * dx; py = oy + s * dy; pz = oz + s * dz;
          nx = ax === 0 ? -sg : 0; ny = ax === 1 ? -sg : 0; nz = ax === 2 ? -sg : 0;
        }
      }
      const l = Math.hypot(nx, ny, nz) || 1;
      hs = s; hnx = nx / l; hny = ny / l; hnz = nz / l; hlx = px; hly = py; hlz = pz;
      return true;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.3, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.91 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function panko(side) {
    return (x, y, z) => {
      if (side < 0 ? x > -1.4 : x < 1.4) {
        return cream;
      }
      const h = ((Math.floor(x * 3.1) * 73 ^ Math.floor(y * 3.3) * 151 ^ Math.floor(z * 2.9) * 283) & 15);
      if (h < 3) return crustDark;
      if (h > 12 && z > 6.5) return crustCrisp;
      return crust;
    };
  }

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.8);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const wave = Math.sin(t / LOOP * Math.PI * 2);
    const gl = (t % 24) / 24;

    // 楕円形の白い洋食皿
    ovalCyl(0, 0, -2.2, 1.4, 24.4, 18.8, plate, (x, y, z) => {
      const d = Math.hypot(x / 24.4, y / 18.8);
      if (z < -0.4) return plateRim;
      return d > 0.80 ? plate : plateRim;
    });

    // 手前にとろっと広がるクリームソース溜まり
    const creamPat = (x, y, z) => {
      const d = (y - x * 0.35) - (gl * 14 - 7);
      if (d > -0.7 && d < 0.7 && z > 2.2) return creamHi;
      return cream;
    };
    ell(0, 4.4, 2.2, 11.8, 8.4, 2.2, cream, creamPat);
    ell(-0.4, 1.8, 6.2 + wave * 0.3, 7.6, 7.2, 5.2, cream, creamPat);

    // 割れたコロッケの左・右サクサク衣半分（割れ目を大きく手前へ開く）
    grp(() => {
      rot(Ry(-0.28), [-12, -2, 3], [-3.8, -1.6, 0]);
      ell(-2.4, -0.8, 8.0, 10.2, 9.2, 6.8, crust, panko(-1), [0, -1.6, -1]);
      end();
    }, true);
    grp(() => {
      rot(Ry(0.28), [12, 2, 3], [4.0, 1.4, 0]);
      ell(2.6, 0.8, 8.0, 10.2, 9.2, 6.8, crust, panko(1), [0, 1.6, 1]);
      end();
    }, true);

    // パセリの飾り（左奥）
    grp(() => {
      ell(-15.5, -7, 4.8, 3.2, 2.2, 1.8, herb);
      ell(-13.5, -9.5, 6.2, 2.6, 2.2, 1.8, herb);
    });

    // とろけるクリームにたっぷり埋まる黄金色のコーン粒
    const corns = [
      [-1.8, 5.2, 8.6], [1.8, 5.6, 6.8], [0.0, 1.8, 10.8], [-3.4, 2.0, 9.4],
      [2.8, 2.2, 9.0], [-0.4, 7.8, 4.2], [3.8, 7.6, 3.6], [-4.2, 7.2, 3.6],
      [0.8, 4.8, 5.2], [-1.6, -1.2, 10.0]
    ];
    for (let i = 0; i < corns.length; i++) {
      const [x, y, z] = corns[i];
      const dz = i < 5 ? Math.sin(t / LOOP * Math.PI * 2 + i) * 0.2 : 0;
      ell(x, y, z + dz, 2.1, 1.8, 1.6, corn);
    }

    // サクサクの落ちた衣くず
    ell(-9, 11.5, 1.8, 1.3, 1.2, 0.9, crustDark);
    ell(10, 10.5, 1.8, 1.4, 1.0, 0.9, crust);

    // 湯気
    steam([-5, -3, 19], 16, t, 0);
    steam([1, 1, 18], 20, t, 3);
    steam([7, -2, 18], 15, t, 5);

    const tw = t % 48;
    if (tw >= 4 && tw < 12) sparks.push([...scr(0, 4, 8), [0, 1, 2, 2, 1, 0, 0, 0][tw - 4]]);
    if (tw >= 26 && tw < 34) sparks.push([...scr(-6, -2, 14), [0, 1, 2, 2, 1, 0, 0, 0][tw - 26]]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_corn_cream_croquette_iso;
},
function(){
const food_tonpeiyaki_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.48, td = [52, 20, 56], tl = [255, 248, 224]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.48), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const iron = ramp("#464258", 0.5, [28, 20, 38], [146, 146, 176]);
  const ironTop = ramp("#58526a", 0.42, [34, 24, 46], [176, 178, 208]);
  const egg = ramp("#f7c838", 0.36, [120, 62, 22], [255, 246, 168]);
  const eggBrown = ramp("#c87c24", 0.42, [78, 30, 22], [244, 186, 86]);
  const pork = ramp("#c27058", 0.46, [66, 26, 34], [240, 178, 152]);
  const sauce = ramp("#582816", 0.52, [32, 12, 18], [156, 88, 52]);
  const sauceGlint = flat("#ffb670");
  const mayo = ramp("#fff6e2", 0.22, [132, 114, 108], [255, 255, 255]);
  const aonori = ramp("#388836", 0.42, [18, 44, 28], [128, 212, 92]);

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.32, LY = 0.45, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.46 - f * Math.PI / 12 + seed) * 1.9);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const gl = (t % 24) / 24;
    const pulse = Math.sin(t / LOOP * Math.PI * 2) * 0.25;

    // 鉄板の耳（持ち手）
    box(-21.5, -1, 0.4, 3.2, 5.2, 1.4, iron);
    box(21.5, 1, 0.4, 3.2, 5.2, 1.4, iron);

    // 丸い鋳鉄プレート
    cyl(0, 0, -2.6, 0.4, 21.0, 22.8, iron, (x, y, z) => {
      if (z > 0.1 && Math.hypot(x, y) < 20.5) return ironTop;
      return iron;
    });
    cyl(0, 0, 0.2, 1.4, 22.2, 22.6, ironTop, (x, y, z) => (Math.hypot(x, y) < 20.2 && z > 0.6 ? iron : ironTop));

    // 包まれた豚肉が端からチラリと見える
    ell(-13.8, 3.2, 3.2, 4.4, 5.0, 2.2, pork);
    ell(13.6, 2.4, 3.2, 4.2, 4.8, 2.1, pork);

    // ふわふわの薄焼き卵の包み（手前側に焼き目＆格子マヨソース）
    const topPat = (x, y, z) => {
      const dist = Math.hypot(x / 16.5, y / 11.8);
      if (z > 6.0 && dist < 0.88) {
        // 斜め格子のマヨネーズ
        const u = x * 0.78 + y * 0.62;
        const v = -x * 0.62 + y * 0.78;
        const g1 = Math.abs(((u + 30) % 6.2) - 3.1);
        const g2 = Math.abs(((v + 30) % 6.2) - 3.1);
        if (g1 < 0.85 || g2 < 0.85) return mayo;
        // 青のり
        const h = (Math.floor(x * 2.1) * 37 ^ Math.floor(y * 2.3) * 89) & 15;
        if (h === 0 || h === 5) return aonori;
        // ソースの艶めくハイライト
        const sh = (x + y * 0.6) - (gl * 34 - 16);
        if (sh > -0.9 && sh < 0.9) return sauceGlint;
        return sauce;
      }
      if (z > 4.6 && dist < 0.94 && ((Math.floor(x * 1.4 + y * 2) + 40) % 4 !== 0)) return sauce;
      return z < 3.6 ? eggBrown : egg;
    };
    strong = true;
    ell(0, 0, 5.4 + pulse * 0.5, 17.5, 12.6, 6.2, egg, topPat);
    strong = false;

    // 湯気
    steam([-6, -3, 14], 18, t, 0);
    steam([0, 2, 14], 21, t, 2);
    steam([7, -2, 14], 16, t, 5);

    const tw = t % 48;
    if (tw >= 8 && tw < 16) sparks.push([...scr(-3, 2, 12), [0, 1, 2, 2, 1, 0, 0, 0][tw - 8]]);
    if (tw >= 30 && tw < 38) sparks.push([...scr(6, -1, 11), [0, 1, 2, 2, 1, 0, 0, 0][tw - 30]]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_tonpeiyaki_iso;
},
function(){
const food_chawanmushi_shrimp_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60, K = 1.24;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.45, td = [52, 24, 58], tl = [255, 250, 232]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.46), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const ceramic = ramp("#f4f0e8", 0.34, [82, 74, 114], [255, 255, 255]);
  const cobalt = ramp("#3a568e", 0.48, [26, 28, 56], [148, 178, 224]);
  const flower = ramp("#ee7492", 0.38, [104, 34, 62], [255, 200, 214]);
  const leaf = ramp("#58a852", 0.44, [24, 48, 36], [156, 228, 126]);
  const custard = ramp("#f2d884", 0.3, [126, 86, 48], [255, 248, 198]);
  const custardHi = ramp("#fff0aa", 0.2, [152, 118, 66], [255, 255, 236]);
  const shrimp = ramp("#f2624a", 0.46, [98, 22, 34], [255, 196, 172]);
  const shrimpBand = ramp("#ffe8dc", 0.28, [142, 74, 68], [255, 255, 255]);
  const shiitake = ramp("#6e442c", 0.52, [34, 16, 24], [182, 134, 96]);
  const shiitakeCut = ramp("#e8d4b4", 0.3, [110, 82, 68], [255, 248, 232]);
  const mitsuba = ramp("#46b24e", 0.44, [20, 48, 34], [154, 242, 136]);

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  const grp = (fn, h) => { const g = gid, s = strong; gid = g || ++nid; strong = h || s; fn(); gid = g; strong = s; };
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const tube = (cx, cy, z0, z1, r0, r1, w, zf, mat, pat) => add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              hs = wall;
              const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.16;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.46 - f * Math.PI / 12 + seed) * 1.8);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const jiggle = Math.sin(t / LOOP * Math.PI * 4) * 0.4;
    const zf = 18.6 + jiggle;

    // 高台（フットリング）
    cyl(0, 0, -2.5, 1.0, 9.8, 10.6, ceramic, (x, y, z) => z < -1.0 ? cobalt : ceramic);

    // 花柄の和風陶器碗
    const cupPat = (x, y, z, i, nz) => {
      if (i && nz > 0.5) {
        const sh = Math.sin(x * 0.25 + y * 0.25 - t / LOOP * Math.PI * 4);
        return sh > 0.65 ? custardHi : custard;
      }
      if (i) return ceramic;
      if (z > 20.0 || (z > 16.4 && z < 17.6) || (z > 2.2 && z < 3.4)) return cobalt;
      const ang = Math.atan2(y, x);
      for (const a0 of [0.3, 1.35, 2.5, -0.75, -2.0]) {
        const da = Math.atan2(Math.sin(ang - a0), Math.cos(ang - a0));
        const dz = (z - (a0 === 1.35 || a0 === -0.75 ? 10.5 : 12.2)) * 0.14;
        const d = Math.hypot(da * 1.8, dz);
        if (d < 0.22) return custardHi;
        if (d < 0.52) return flower;
        if (Math.hypot((da - 0.36) * 2.0, dz + 0.15) < 0.28) return leaf;
      }
      return ceramic;
    };
    tube(0, 0, 0.8, 22.0, 11.4, 17.6, 1.8, zf, ceramic, cupPat);

    // 椎茸（奥左）
    ell(-5.4, -3.6, zf + 0.7, 5.0, 4.4, 2.2, shiitake, (x, y, z) => {
      if (z > zf + 2.1 && Math.abs(x + 5.4) < 0.65 && Math.abs(y + 3.6) < 2.2) return shiitakeCut;
      if (z > zf + 2.1 && Math.abs(y + 3.6) < 0.65 && Math.abs(x + 5.4) < 2.2) return shiitakeCut;
      return shiitake;
    });

    // 海老（手前右にぷりっと丸まる）
    grp(() => {
      const segs = [[4.2, -3.6, 2.4], [6.6, -1.0, 2.6], [6.2, 2.6, 2.4], [3.6, 5.2, 2.1], [0.4, 5.8, 1.8]];
      for (let i = 0; i < segs.length; i++) {
        const [sx, sy, r] = segs[i];
        ell(sx, sy, zf + 0.6 + (i === 1 ? 0.5 : 0), r, r, r * 0.78, i % 2 === 0 ? shrimp : shrimpBand);
      }
      // 尾びれ
      ell(-1.8, 6.8, zf + 0.6, 2.0, 1.4, 1.0, shrimp);
    }, true);

    // 三つ葉（中央）
    grp(() => {
      ell(-1.6, 0.6, zf + 0.9, 2.6, 1.6, 0.9, mitsuba);
      ell(1.4, -0.4, zf + 1.1, 2.2, 1.7, 0.9, mitsuba);
      ell(-0.4, -2.6, zf + 1.0, 1.8, 2.2, 0.9, mitsuba);
      ell(0.2, 1.6, zf + 0.7, 0.7, 2.8, 0.6, mitsuba);
    });

    // 湯気
    steam([-5, -3, 24], 16, t, 1);
    steam([2, 1, 24], 19, t, 3);
    steam([8, -3, 23], 14, t, 5);

    const tw = t % 48;
    if (tw >= 10 && tw < 18) sparks.push([...scr(5, 0, zf + 2.6), [0, 1, 2, 2, 1, 0, 0, 0][tw - 10]]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_chawanmushi_shrimp_iso;
},
function(){
const food_tamagoyaki_sweet_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.44, td = [66, 32, 54], tl = [255, 250, 224]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.46), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const plate = ramp("#edf2fa", 0.34, [78, 86, 128], [255, 255, 255]);
  const plateEdge = ramp("#b8c8e2", 0.4, [66, 74, 118], [244, 248, 255]);
  const egg = ramp("#ffd23a", 0.36, [128, 66, 20], [255, 250, 178]);
  const eggTop = ramp("#f0aa22", 0.42, [104, 46, 18], [255, 232, 134]);
  const swirl = ramp("#c66c1a", 0.46, [74, 26, 18], [230, 162, 74]);
  const eggGlint = flat("#fff4b4");
  const daikon = ramp("#f6f8fd", 0.28, [118, 126, 158], [255, 255, 255]);
  const daikonSpeck = ramp("#d8e0ef", 0.3, [108, 114, 146], [246, 249, 255]);

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.8);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const gl = (t % 24) / 24;
    const bob = Math.sin(t / LOOP * Math.PI * 2) * 0.25;

    // 長角の和皿（水色がかった白磁）
    box(0, 0, -1.4, 16.4, 13.0, 1.3, plate, (x, y, z) => z < -0.5 ? plateEdge : plate);
    for (const s of [-1, 1]) {
      box(s * 15.6, 0, 0.6, 1.3, 13.0, 1.3, plateEdge);
      box(0, s * 12.2, 0.6, 16.4, 1.3, 1.3, plateEdge);
    }

    // 三切れの厚焼き玉子（左面にくっきりとした渦巻き模様）
    const slice = (cx, cy, cz, idx) => {
      const sh = (cy + cz) - (gl * 28 - 10 + idx * 4);
      const pat = (x, y, z, nz, ny) => {
        if (nz > 0.5) {
          if (Math.abs(sh) < 1.1) return eggGlint;
          return (Math.abs(x - cx) < 3.0 && Math.abs(y - cy) < 5.0) ? eggTop : egg;
        }
        if (ny > 0.5) {
          const u = x - cx, v = z - cz;
          const r = Math.max(Math.abs(u) * 1.35, Math.abs(v) * 0.92);
          if (r > 1.8 && r < 2.8 && !(u > 0.8 && v < -0.8)) return swirl;
          if (r > 3.9 && r < 4.9) return swirl;
          return egg;
        }
        return eggTop;
      };
      strong = true;
      box(cx, cy, cz, 3.6, 6.4, 5.8, egg, pat);
      strong = false;
    };
    slice(-8.2, -2.6, 5.8 + bob, 0);
    slice(-0.8, -1.6, 5.8 + bob * 0.6, 1);
    slice(6.6, -0.6, 5.8 + bob * 0.3, 2);

    // 添えたふんわり大根おろし
    ell(7.6, 7.0, 3.4, 4.8, 4.2, 3.2, daikon, (x, y, z) => {
      const h = (Math.floor(x * 3) * 31 ^ Math.floor(y * 3) * 67 ^ Math.floor(z * 3) * 97) & 7;
      return h === 0 ? daikonSpeck : daikon;
    });
    ell(8.2, 6.2, 6.0, 2.8, 2.4, 1.8, daikon);

    // 湯気
    steam([-9, -3, 15], 16, t, 0);
    steam([0, -2, 16], 19, t, 2);
    steam([8, -1, 15], 15, t, 4);

    const tw = t % 48;
    if (tw >= 6 && tw < 14) sparks.push([...scr(-1, -4, 13), [0, 1, 2, 2, 1, 0, 0, 0][tw - 6]]);
    if (tw >= 26 && tw < 34) sparks.push([...scr(8, 2, 12), [0, 1, 2, 2, 1, 0, 0, 0][tw - 26]]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz, hny) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          edge[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_tamagoyaki_sweet_iso;
},
function(){
const food_shio_ramen_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.45, td = [48, 24, 58], tl = [255, 250, 232]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.46), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const bowlW = ramp("#f4f8fd", 0.34, [76, 86, 128], [255, 255, 255]);
  const teal = ramp("#3c84ac", 0.46, [24, 38, 66], [142, 206, 234]);
  const navy = ramp("#284870", 0.5, [18, 24, 48], [116, 152, 198]);
  const broth = ramp("#e8b848", 0.36, [118, 64, 22], [255, 240, 168]);
  const brothHi = flat("#fff2b4");
  const noodle = ramp("#f7df8a", 0.32, [132, 86, 36], [255, 250, 208]);
  const pork = ramp("#d29682", 0.44, [82, 34, 40], [250, 212, 196]);
  const porkRim = ramp("#8f4a3a", 0.5, [48, 18, 24], [190, 124, 104]);
  const eggW = ramp("#fff9f2", 0.28, [120, 114, 136], [255, 255, 255]);
  const yolk = ramp("#ffaa22", 0.34, [134, 52, 18], [255, 234, 128]);
  const narutoW = ramp("#fff5f7", 0.26, [128, 104, 124], [255, 255, 255]);
  const narutoP = ramp("#ee6488", 0.38, [104, 28, 56], [255, 186, 206]);
  const menma = ramp("#ba7c34", 0.46, [66, 30, 22], [228, 178, 112]);
  const scallion = ramp("#42a648", 0.44, [20, 48, 34], [150, 234, 124]);

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const tube = (cx, cy, z0, z1, r0, r1, w, zf, mat, pat) => add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  const box = (cx, cy, cz, a, b, c, mat, pat) => add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.16; }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.9);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const rip = t / LOOP * Math.PI * 2;
    const zf = 16.8;

    cyl(0, 0, -2.6, 1.0, 10.6, 11.4, bowlW, (x, y, z) => z < -1.0 ? navy : bowlW);

    const bowlPat = (x, y, z, i, nz) => {
      if (i && nz > 0.5) {
        const w = Math.sin(x * 0.5 + Math.sin(y * 0.45) * 1.6);
        const w2 = Math.sin(y * 0.55 - x * 0.2);
        const sheen = Math.sin(x * 0.35 + y * 0.35 - rip * 2);
        if (sheen > 0.84) return brothHi;
        if (w > 0.45 || w2 > 0.68) return noodle;
        return broth;
      }
      if (i) return z > 18.2 ? navy : bowlW;
      if (z > 18.6 || (z > 10.8 && z < 11.8) || (z > 2.4 && z < 3.4)) return navy;
      if (z >= 12.2 && z <= 17.8) {
        const ang = Math.atan2(y, x);
        const seg = Math.floor((ang + Math.PI) * 10 / Math.PI) % 2;
        return (seg === 0 || (z > 14.4 && z < 15.6)) ? teal : bowlW;
      }
      return bowlW;
    };
    tube(0, 0, 0.8, 20.0, 11.6, 23.0, 1.9, zf, bowlW, bowlPat);

    // チャーシュー2枚
    const chashu = (cx, cy, cz) => ell(cx, cy, cz, 6.2, 5.4, 1.8, pork, (x, y) => {
      const d = Math.hypot((x - cx) / 6.2, (y - cy) / 5.4);
      if (d > 0.78) return porkRim;
      return ((Math.floor(x + y * 0.8) + 40) % 4 === 0) ? porkRim : pork;
    });
    chashu(-7.8, -5.2, zf + 1.2);
    chashu(-1.8, -8.8, zf + 1.6);

    // メンマ
    box(7.4, -7.2, zf + 1.1, 4.6, 1.8, 1.1, menma);
    box(5.8, -4.4, zf + 1.4, 4.4, 1.6, 1.0, menma);

    // 半熟味玉
    ell(8.6, 2.2, zf + 1.6, 5.2, 4.2, 2.6, eggW, (x, y, z) => {
      if (z > zf + 2.4 && Math.hypot(x - 8.8, y - 2.4) < 2.9) return yolk;
      return eggW;
    });

    // なると
    cyl(2.2, 8.6, zf + 0.4, zf + 2.4, 4.1, 4.1, narutoW, (x, y, z) => {
      if (z < zf + 1.8) return narutoW;
      const d = Math.hypot(x - 2.2, y - 8.6);
      const a = Math.atan2(y - 8.6, x - 2.2);
      const sw = Math.abs(Math.sin(d * 1.4 - a * 0.5));
      return d > 1.0 && d < 3.1 && sw < 0.4 ? narutoP : narutoW;
    });

    // 青ねぎ散らし
    const negis = [[-3.5, 2.0], [-1.0, 4.2], [-5.2, 5.2], [0.8, 0.2], [2.4, 2.8], [-2.2, -1.2], [3.6, -1.0], [-5.8, 1.4]];
    for (let i = 0; i < negis.length; i++) {
      const [nx, ny] = negis[i];
      ell(nx, ny, zf + 1.0 + (i % 2) * 0.4, 1.7, 1.6, 0.9, scallion);
    }

    steam([-8, -4, 22], 18, t, 0);
    steam([0, 0, 22], 21, t, 2);
    steam([8, -3, 21], 16, t, 4);

    const tw = t % 48;
    if (tw >= 6 && tw < 14) sparks.push([...scr(8, 2, zf + 4.4), [0, 1, 2, 2, 1, 0, 0, 0][tw - 6]]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        edge[i] = r[0];
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_shio_ramen_iso;
},
function(){
const food_miso_ramen_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.48, td = [48, 20, 48], tl = [255, 248, 224]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.48), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const bowl = ramp("#8a5430", 0.5, [40, 18, 28], [198, 146, 98]);
  const bowlBand = ramp("#cf8844", 0.44, [66, 28, 26], [248, 204, 134]);
  const bowlDark = ramp("#4a2c1e", 0.52, [24, 12, 22], [136, 96, 78]);
  const broth = ramp("#9a4e1e", 0.5, [44, 16, 20], [218, 144, 72]);
  const oil = flat("#ffd264");
  const noodle = ramp("#f5c838", 0.36, [120, 62, 18], [255, 242, 160]);
  const butter = ramp("#ffe878", 0.28, [136, 92, 24], [255, 255, 222]);
  const corn = ramp("#ffd228", 0.36, [126, 60, 18], [255, 250, 178]);
  const sprout = ramp("#f6f2e4", 0.3, [118, 104, 114], [255, 255, 255]);
  const pork = ramp("#c67862", 0.46, [70, 26, 32], [244, 188, 166]);
  const porkRim = ramp("#823e2e", 0.5, [44, 14, 22], [174, 108, 90]);
  const scallion = ramp("#44a846", 0.44, [20, 48, 32], [150, 232, 122]);

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const tube = (cx, cy, z0, z1, r0, r1, w, zf, mat, pat) => add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  const box = (cx, cy, cz, a, b, c, mat, pat) => add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.16; }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.9);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const rip = t / LOOP * Math.PI * 2;
    const zf = 16.8;

    cyl(0, 0, -2.6, 1.0, 10.6, 11.4, bowlDark);

    const bowlPat = (x, y, z, i, nz) => {
      if (i && nz > 0.5) {
        // バターの周りにとろりと浮かぶ油の輪
        if (Math.hypot(x - 0.5, y - 0.8) < 6.4 + Math.sin(rip * 2) * 0.5) return oil;
        const n = Math.sin(x * 0.48 + Math.cos(y * 0.4) * 1.5);
        if (n > 0.58) return noodle;
        return broth;
      }
      if (i) return z > 18.0 ? bowlDark : bowl;
      if (z > 18.6 || (z > 10.4 && z < 11.8)) return bowlDark;
      if (z >= 12.0 && z <= 15.8) return bowlBand;
      return bowl;
    };
    tube(0, 0, 0.8, 20.0, 11.8, 23.0, 2.0, zf, bowl, bowlPat);

    // チャーシュー（奥左）
    ell(-7.6, -5.0, zf + 1.3, 6.2, 5.4, 1.8, pork, (x, y) => {
      const d = Math.hypot((x + 7.6) / 6.2, (y + 5.0) / 5.4);
      return d > 0.78 ? porkRim : pork;
    });

    // もやし山（奥右）
    const sp = [[3.5, -7.2], [6.2, -5.2], [2.4, -4.6], [8.0, -2.6], [4.8, -3.2], [1.2, -6.4]];
    for (let i = 0; i < sp.length; i++) {
      const [sx, sy] = sp[i];
      ell(sx, sy, zf + 1.2 + (i % 3) * 0.4, 3.0, 1.1, 0.9, sprout);
    }

    // たっぷりコーン粒（手前右）
    const cs = [
      [8.2, 1.8], [10.4, 3.6], [6.6, 4.4], [8.8, 5.6], [5.4, 6.8],
      [7.8, 7.6], [4.2, 9.0], [10.6, 0.6], [4.8, 3.4], [7.2, 0.4],
      [11.4, 2.2], [3.2, 6.6]
    ];
    for (const [cx, cy] of cs) ell(cx, cy, zf + 1.2, 1.8, 1.6, 1.3, corn);

    // 青ねぎ（手前左）
    const ng = [[-6.8, 3.2], [-4.8, 5.6], [-8.6, 5.8], [-2.8, 7.8], [-6.2, 7.6], [-3.8, 3.6]];
    for (let i = 0; i < ng.length; i++) ell(ng[i][0], ng[i][1], zf + 1.1 + (i % 2) * 0.3, 1.8, 1.7, 0.9, scallion);

    // 中央の艶めく角切りバター
    const bDz = Math.sin(rip * 2) * 0.25;
    strong = true;
    box(0.4, 0.6, zf + 2.3 + bDz, 3.6, 3.2, 1.7, butter);
    strong = false;

    steam([-8, -4, 22], 18, t, 1);
    steam([0, 0, 22], 21, t, 3);
    steam([8, -3, 21], 16, t, 5);

    const tw = t % 48;
    if (tw >= 4 && tw < 12) sparks.push([...scr(0, 0, zf + 4.8), [0, 1, 2, 2, 1, 0, 0, 0][tw - 4]]);
    if (tw >= 26 && tw < 34) sparks.push([...scr(8, 4, zf + 3.0), [0, 1, 2, 2, 1, 0, 0, 0][tw - 26]]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        edge[i] = r[0];
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_miso_ramen_iso;
},
function(){
const food_tonkotsu_ramen_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.46, td = [52, 18, 52], tl = [255, 248, 228]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.46), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const bowlR = ramp("#d23832", 0.5, [54, 14, 34], [255, 166, 144]);
  const gold = ramp("#e8b648", 0.4, [96, 52, 22], [255, 242, 174]);
  const darkRim = ramp("#3a222c", 0.5, [22, 12, 24], [122, 92, 108]);
  const broth = ramp("#faf2e0", 0.24, [132, 108, 106], [255, 255, 255]);
  const noodle = ramp("#efe0b8", 0.3, [126, 94, 68], [255, 250, 228]);
  const brothHi = flat("#ffffff");
  const pork = ramp("#d49886", 0.44, [82, 34, 38], [250, 212, 198]);
  const porkRim = ramp("#904a38", 0.5, [48, 18, 24], [190, 126, 106]);
  const ginger = ramp("#e62442", 0.44, [82, 12, 34], [255, 142, 160]);
  const kikurage = ramp("#3a2a3c", 0.52, [20, 12, 26], [124, 104, 130]);
  const scallion = ramp("#3ea646", 0.44, [18, 46, 32], [148, 232, 122]);

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const tube = (cx, cy, z0, z1, r0, r1, w, zf, mat, pat) => add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.16; }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.9);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const rip = t / LOOP * Math.PI * 2;
    const zf = 16.8;

    cyl(0, 0, -2.6, 1.0, 10.6, 11.4, darkRim);

    const bowlPat = (x, y, z, i, nz) => {
      if (i && nz > 0.5) {
        const w = Math.sin(x * 0.72 + y * 0.25);
        const sh = Math.sin(x * 0.35 - y * 0.35 + rip * 2);
        if (sh > 0.86) return brothHi;
        if (w > 0.68 && Math.hypot(x, y) < 16) return noodle;
        return broth;
      }
      if (i) return z > 18.2 ? darkRim : bowlR;
      if (z > 18.4) return darkRim;
      if ((z > 14.0 && z < 15.2) || (z > 4.2 && z < 5.2)) return gold;
      return bowlR;
    };
    tube(0, 0, 0.8, 20.0, 11.6, 23.0, 1.9, zf, bowlR, bowlPat);

    // チャーシュー2枚
    const chashu = (cx, cy, cz) => ell(cx, cy, cz, 6.2, 5.2, 1.8, pork, (x, y) => {
      const d = Math.hypot((x - cx) / 6.2, (y - cy) / 5.2);
      return d > 0.76 ? porkRim : pork;
    });
    chashu(-7.8, -4.6, zf + 1.2);
    chashu(-2.0, -8.4, zf + 1.6);

    // きくらげ（奥右・艶のある黒紫）
    grp(() => {
      ell(6.0, -5.2, zf + 1.4, 4.4, 2.2, 1.2, kikurage);
      ell(8.6, -2.6, zf + 1.7, 3.8, 2.4, 1.3, kikurage);
      ell(4.6, -2.2, zf + 1.8, 3.4, 2.0, 1.2, kikurage);
    });

    // 紅生姜（手前右・鮮やかな赤）
    grp(() => {
      ell(6.2, 4.8, zf + 1.4, 4.2, 2.8, 1.4, ginger);
      ell(8.0, 6.6, zf + 1.2, 3.4, 2.2, 1.2, ginger);
      ell(4.4, 6.8, zf + 1.3, 3.0, 2.2, 1.2, ginger);
    });

    // 青ねぎ（中央）
    const ng = [[-1.2, 1.4], [1.4, 3.2], [-2.8, 4.2], [0.6, 5.6], [-4.2, 2.2], [1.8, -0.6], [-0.4, -1.8], [-2.4, 0.2]];
    for (let i = 0; i < ng.length; i++) ell(ng[i][0], ng[i][1], zf + 1.2 + (i % 2) * 0.4, 1.9, 1.7, 0.9, scallion);

    steam([-8, -4, 22], 18, t, 0);
    steam([0, 0, 22], 21, t, 2);
    steam([8, -3, 21], 16, t, 4);

    const tw = t % 48;
    if (tw >= 12 && tw < 20) sparks.push([...scr(6, 5, zf + 3.0), [0, 1, 2, 2, 1, 0, 0, 0][tw - 12]]);
  }

  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        edge[i] = r[0];
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_tonkotsu_ramen_iso;
},
function(){
const food_kitsune_udon_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.46, td = [46, 22, 56], tl = [255, 250, 232]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.46), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const indigo = ramp("#3c5684", 0.5, [22, 24, 52], [142, 168, 214]);
  const bandRed = ramp("#c8403a", 0.46, [64, 18, 30], [244, 146, 134]);
  const cream = ramp("#f4e8d6", 0.3, [104, 84, 96], [255, 252, 246]);
  const dashi = ramp("#dc9e40", 0.38, [102, 54, 18], [255, 224, 142]);
  const dashiHi = flat("#fff0b6");
  const udon = ramp("#fff9ee", 0.24, [132, 118, 128], [255, 255, 255]);
  const age = ramp("#cc802a", 0.48, [68, 28, 18], [244, 190, 98]);
  const ageDark = ramp("#9a5218", 0.5, [48, 18, 16], [202, 132, 62]);
  const kamabokoW = ramp("#fff6f8", 0.26, [126, 112, 130], [255, 255, 255]);
  const kamabokoP = ramp("#f06892", 0.36, [104, 30, 62], [255, 190, 212]);
  const scallion = ramp("#3ea646", 0.44, [18, 46, 32], [148, 232, 122]);

  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  let prims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const scr = (x, y, z) => { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const rot = (M, p, v = [0, 0, 0]) => {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  };
  const end = () => { curM = null; curT = null; };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const tube = (cx, cy, z0, z1, r0, r1, w, zf, mat, pat) => add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  const triPrism = (pts, z0, z1, mat, pat) => {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
    add(0, { pl, c: [cx, cy, (z0 + z1) * 0.5], r: Math.hypot(11, (z1 - z0) * 0.5), mat, pat });
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.16; }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.9);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const rip = t / LOOP * Math.PI * 2;
    const zf = 16.8;

    cyl(0, 0, -2.6, 1.0, 10.6, 11.4, indigo);

    const bowlPat = (x, y, z, i, nz) => {
      if (i && nz > 0.5) {
        const w = Math.sin(x * 0.36 + y * 0.25 + Math.sin(y * 0.3) * 1.4);
        const sh = Math.sin(x * 0.35 + y * 0.35 - rip * 2);
        if (sh > 0.86) return dashiHi;
        if (w > 0.52) return udon;
        return dashi;
      }
      if (i) return z > 18.2 ? indigo : cream;
      if (z > 18.2) return indigo;
      if (z >= 11.8 && z <= 17.6) {
        const a = Math.atan2(y, x) * 6.0;
        const d1 = Math.abs(((a + z * 0.38 + 40) % 2.0) - 1.0);
        const d2 = Math.abs(((a - z * 0.38 + 40) % 2.0) - 1.0);
        if (d1 < 0.2 || d2 < 0.2) return cream;
        return bandRed;
      }
      return indigo;
    };
    tube(0, 0, 0.8, 20.0, 11.8, 23.0, 2.0, zf, indigo, bowlPat);

    // 甘辛く煮た大きな三角油揚げ（少し斜めに乗せる）
    strong = true;
    rot(Ry(-0.08), [-5, -2, zf + 1.0], [0, 0, Math.sin(rip) * 0.2]);
    triPrism([[-13.5, 2.5], [1.5, -10.8], [3.5, 6.2]], zf + 0.4, zf + 3.2, age, (x, y) => {
      const h = (Math.floor(x * 2.5) * 41 ^ Math.floor(y * 2.7) * 83) & 7;
      return h === 0 || h === 3 ? ageDark : age;
    });
    end();
    strong = false;

    // かまぼこ（白とピンクの半月）
    ell(7.6, -1.2, zf + 2.0, 3.6, 5.4, 2.4, kamabokoW, (x, y, z) => {
      if (z > zf + 3.0 && x > 6.2) return kamabokoP;
      if (x > 9.4) return kamabokoP;
      return kamabokoW;
    });

    // 青ねぎ
    const ng = [[4.2, 6.2], [6.8, 4.8], [2.4, 8.2], [8.8, 6.8], [5.4, 8.8], [1.6, 5.2], [7.6, -7.2], [4.6, -6.2]];
    for (let i = 0; i < ng.length; i++) ell(ng[i][0], ng[i][1], zf + 1.2 + (i % 2) * 0.3, 1.9, 1.6, 0.9, scallion);

    steam([-8, -4, 22], 18, t, 1);
    steam([0, 0, 22], 21, t, 3);
    steam([8, -3, 21], 16, t, 5);

    const tw = t % 48;
    if (tw >= 14 && tw < 22) sparks.push([...scr(-3, -2, zf + 3.8), [0, 1, 2, 2, 1, 0, 0, 0][tw - 14]]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        edge[i] = r[0];
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_kitsune_udon_iso;
},
function(){
const food_tempura_soba_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 57;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.48, td = [46, 18, 52], tl = [255, 248, 224]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.46), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const lacquer = ramp("#382c38", 0.52, [20, 14, 28], [128, 108, 134]);
  const vermil = ramp("#c8302a", 0.46, [64, 14, 28], [250, 148, 132]);
  const gold = ramp("#e8b648", 0.4, [96, 52, 22], [255, 242, 174]);
  const tsuyu = ramp("#56321c", 0.52, [26, 12, 18], [148, 98, 58]);
  const tsuyuHi = flat("#c89864");
  const soba = ramp("#8f7a68", 0.4, [52, 34, 34], [190, 172, 152]);
  const batter = ramp("#f5c444", 0.4, [118, 60, 18], [255, 246, 172]);
  const batterDark = ramp("#d28c22", 0.46, [84, 36, 18], [244, 194, 96]);
  const tail = ramp("#ec4e3e", 0.44, [88, 16, 28], [255, 168, 144]);
  const scallion = ramp("#3ea646", 0.44, [18, 46, 32], [148, 232, 122]);
  const yuzu = ramp("#ffe448", 0.34, [130, 82, 18], [255, 255, 198]);

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const tube = (cx, cy, z0, z1, r0, r1, w, zf, mat, pat) => add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.16; }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.9);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const rip = t / LOOP * Math.PI * 2;
    const zf = 16.8;

    cyl(0, 0, -2.6, 1.0, 10.6, 11.4, lacquer, (x, y, z) => z < -1.0 ? vermil : lacquer);

    const bowlPat = (x, y, z, i, nz) => {
      if (i && nz > 0.5) {
        const w = Math.sin(x * 0.52 + y * 0.34);
        const sh = Math.sin(x * 0.32 + y * 0.36 - rip * 2);
        if (sh > 0.87) return tsuyuHi;
        if (w > 0.56) return soba;
        return tsuyu;
      }
      if (i) return vermil;
      if (z > 18.6) return vermil;
      if ((z > 14.0 && z < 15.0) || (z > 8.6 && z < 9.5)) return gold;
      return lacquer;
    };
    tube(0, 0, 0.8, 20.0, 11.8, 22.8, 1.9, zf, lacquer, bowlPat);

    // 大きな海老天ぷら（サクサク衣の凸凹）＋赤い尻尾が縁から飛び出す
    const crispy = (x, y, z) => {
      const h = (Math.floor(x * 2.8) * 37 ^ Math.floor(y * 2.8) * 73 ^ Math.floor(z * 2.8) * 109) & 7;
      return h < 2 ? batterDark : batter;
    };
    strong = true;
    const g = ++nid;
    gid = g;
    const pts = [
      [-11.8, 1.4, zf + 2.2, 4.0], [-7.4, -0.6, zf + 3.0, 4.4], [-2.8, -2.6, zf + 3.6, 4.3],
      [2.0, -4.4, zf + 4.0, 4.0], [6.8, -6.2, zf + 4.4, 3.6], [11.2, -7.8, zf + 4.8, 3.0]
    ];
    for (const [px, py, pz, r] of pts) ell(px, py, pz, r, r * 0.9, r * 0.78, batter, crispy);
    // 衣のサクサク花咲き片
    ell(-5.0, 2.0, zf + 3.6, 2.4, 1.9, 1.7, batterDark);
    ell(0.2, -5.2, zf + 4.6, 2.2, 2.0, 1.7, batter);
    // 海老の扇形しっぽ
    ell(14.8, -9.2, zf + 6.0, 3.0, 2.2, 1.8, tail);
    ell(16.0, -7.2, zf + 6.6, 2.6, 1.7, 1.4, tail);
    ell(13.6, -11.4, zf + 6.6, 2.2, 2.6, 1.4, tail);
    gid = 0;
    strong = false;

    // 刻みねぎ＋鮮やかな柚子皮
    const ng = [[-3.4, 6.2], [-1.2, 8.2], [1.8, 6.6], [4.2, 4.2], [-6.2, 7.2]];
    for (let i = 0; i < ng.length; i++) ell(ng[i][0], ng[i][1], zf + 1.2 + (i % 2) * 0.3, 1.9, 1.6, 0.9, scallion);
    ell(5.2, 7.8, zf + 1.7, 2.8, 1.3, 1.0, yuzu);

    steam([-8, -4, 22], 18, t, 0);
    steam([0, -2, 23], 21, t, 2);
    steam([7, -5, 22], 16, t, 5);

    const tw = t % 48;
    if (tw >= 4 && tw < 12) sparks.push([...scr(-2, -2, zf + 6.6), [0, 1, 2, 2, 1, 0, 0, 0][tw - 4]]);
    if (tw >= 24 && tw < 32) sparks.push([...scr(14, -9, zf + 7.2), [0, 1, 2, 2, 1, 0, 0, 0][tw - 24]]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        edge[i] = r[0];
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_tempura_soba_iso;
}
]);
