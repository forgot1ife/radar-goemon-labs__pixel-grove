window.pixelBatch("9321-iso",[
function(){
const dev_laptop_open_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 235];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  const silver = ramp("#b4c2d6", 0.55);
  const deck = ramp("#cbd6e6", 0.45);
  const hinge = ramp("#4a546d", 0.58);
  const bezel = ramp("#20263a", 0.5);
  const keyDark = ramp("#313850", 0.52);
  const keyLit = ramp("#5b6e94", 0.35);
  const pad = ramp("#8f9eb5", 0.42);
  const screenBg = flat("#1a294d");
  const screenBg2 = flat("#233866");
  const screenGrid = flat("#304a82");
  const barTeal = flat("#34b898"), barTealHi = flat("#7ff0c8");
  const barCoral = flat("#e64f68"), barCoralHi = flat("#ff9bb0");
  const barGold = flat("#f5b82e"), barGoldHi = flat("#ffe87a");
  const barSky = flat("#4aa3f5"), barSkyHi = flat("#a8e0ff");
  const barPurp = flat("#9d63e0"), barPurpHi = flat("#dab8ff");
  const sheenCol = flat("#6685bf");
  const ledGreen = flat("#52e07c");
  const sparkCol = hx("#ffe87a");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat) {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      pts.push([cy + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
    const pl = [];
    for (let i = 0; i < 16; i++) {
      const p = pts[i], q = pts[(i + 1) % 16];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      pl.push(0, a, b, a * p[0] + b * p[1]);
    }
    pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
    add({ k: 0, pl, c: [(x0 + x1) * 0.5, cy, cz], r: Math.hypot((x1 - x0) * 0.5, r), mat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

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
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const sweep = -18 + (t / N) * 44;
    const keyWave = -20 + (t / N) * 46;

    // Subtle rotation so lid screen and keyboard face viewer cleanly in 2:1 iso
    const baseM = Rz(-0.08);
    rot(baseM, [0, 0, 0]);

    // Lower aluminum unibody base deck
    const deckPat = (x, y, z, nz) => {
      if (nz > 0.5) {
        // Trackpad cutout
        if (Math.abs(x) < 5.6 && y > 6.2 && y < 12.6) {
          if (Math.abs(x) > 5.0 || y < 6.8 || y > 12.0) return hinge;
          return pad;
        }
        // Keyboard recessed well
        if (Math.abs(x) < 16.5 && y > -9.2 && y < 4.5) {
          const rx = x + 15.6, ry = y + 8.3;
          const colIdx = Math.floor(rx / 2.6);
          const rowIdx = Math.floor(ry / 2.6);
          const cx = rx - colIdx * 2.6;
          const cy = ry - rowIdx * 2.6;
          if (rowIdx >= 0 && rowIdx < 5 && colIdx >= 0 && colIdx < 12) {
            if (rowIdx === 4 && colIdx >= 3 && colIdx <= 8) {
              if (cy > 0.45 && cy < 2.25) return Math.abs(x - keyWave * 0.6) < 4 ? keyLit : keyDark;
              return bezel;
            }
            if (cx > 0.35 && cx < 2.25 && cy > 0.35 && cy < 2.25) {
              return Math.abs(x + y * 0.8 - keyWave) < 3.5 ? keyLit : keyDark;
            }
          }
          return bezel;
        }
        return deck;
      }
      // Front edge thumb indent & status LED
      if (y > 13.8 && Math.abs(x) < 3.8 && z > 1.7) return hinge;
      if (y > 13.8 && x > 11.5 && x < 13.5 && z > 1.1 && z < 2.1) {
        return (t % 18) < 12 ? ledGreen : hinge;
      }
      // Side USB-C ports
      if (x > 18.8 && z > 1.0 && z < 2.0 && ((y > -6 && y < -3) || (y > -1 && y < 2))) return bezel;
      return silver;
    };
    grp(() => {
      box(0, 1.5, 1.5, 19.2, 12.8, 1.5, silver, deckPat);
    }, true);

    // Dark rear hinge barrel
    cylX(-11.5, 11.5, -10.6, 3.0, 1.35, hinge);

    // Tilted lid assembly rotating around rear hinge
    const lidM = mul(baseM, Rx(-0.34));
    rot(lidM, [0, -10.5, 3.0]);

    const barHeights = [
      9.5 + 3.2 * Math.sin(ph),
      13.2 + 2.8 * Math.sin(ph + 1.1),
      7.8 + 3.5 * Math.sin(ph + 2.2),
      15.8 + 2.5 * Math.sin(ph + 3.1),
      11.5 + 3.0 * Math.sin(ph + 4.3)
    ];

    const lidPat = (x, y, z, nz, ny) => {
      if (ny > 0.5) {
        // Dark screen bezel
        if (Math.abs(x) > 16.5 || z < 6.0 || z > 25.0) {
          // Tiny webcam dot in top bezel
          if (z > 25.6 && z < 26.8 && Math.abs(x) < 0.8) return ledGreen;
          return bezel;
        }
        // Subtle glossy diagonal sheen across display
        const dSh = (x - z * 0.65) - sweep;
        const onSheen = dSh > -2.0 && dSh < 2.0;

        // Top mini chart chrome bar (no text!)
        if (z > 22.8) {
          if (x < -11.5 && x > -13.5) return barCoralHi;
          if (x < -8.8 && x > -10.8) return barGoldHi;
          if (x < -6.1 && x > -8.1) return barTealHi;
          return screenBg2;
        }
        // Horizontal grid ticks
        if (Math.abs((z - 8) % 3.5) < 0.45 && x > -14.5 && x < 14.5) return screenGrid;

        // Colorful animated vertical bar chart (left 2/3 of display)
        const bx = x + 14.5;
        if (bx >= 0.5 && bx < 18.5 && z >= 7.5 && z <= 21.5) {
          const idx = Math.floor(bx / 3.6);
          const local = bx - idx * 3.6;
          if (idx >= 0 && idx < 5 && local > 0.45 && local < 2.95) {
            const topZ = 7.5 + barHeights[idx] * 0.72;
            if (z <= topZ) {
              const isTop = z > topZ - 1.5;
              if (idx === 0) return isTop ? barTealHi : barTeal;
              if (idx === 1) return isTop ? barSkyHi : barSky;
              if (idx === 2) return isTop ? barCoralHi : barCoral;
              if (idx === 3) return isTop ? barGoldHi : barGold;
              return isTop ? barPurpHi : barPurp;
            }
          }
        }
        // Animated mini donut/pie gauge (right 1/3)
        const px = x - 10.2, pz = z - 15.2;
        const pr = Math.hypot(px, pz);
        if (pr > 1.8 && pr < 4.5) {
          const ang = (Math.atan2(pz, px) + Math.PI * 2 + ph * 0.5) % (Math.PI * 2);
          if (ang < 2.0) return barTealHi;
          if (ang < 3.6) return barCoralHi;
          if (ang < 5.0) return barGold;
          return barSky;
        }
        // Little horizontal indicator lines below pie
        if (x > 6.5 && x < 14.2) {
          if (z > 8.0 && z < 9.1) return barTeal;
          if (z > 9.6 && z < 10.5 && x < 11.8) return barGold;
        }
        return onSheen ? sheenCol : screenBg;
      }
      return silver;
    };

    grp(() => {
      box(0, -10.8, 15.8, 19.0, 1.05, 12.2, silver, lidPat);
    }, true);

    // Subtle sparkle glints on lid corner & chart peak
    const p1 = scr(-17.8, -9.8, 27.2);
    const k1 = [0, 1, 2, 3, 2, 1, 0][(t % 18) < 7 ? (t % 18) : 0];
    if (k1 > 0) sparks.push([p1[0], p1[1], k1, sparkCol]);
    const p2 = scr(17.5, 12.8, 2.8);
    const k2 = [0, 1, 2, 1, 0][((t + 10) % 24) < 5 ? ((t + 10) % 24) : 0];
    if (k2 > 0) sparks.push([p2[0], p2[1], k2, WHITE]);
    end();
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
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
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz, hny) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_laptop_open_iso;
},
function(){
const dev_smartphone_blue_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  const frameBlue = ramp("#2e73d6", 0.55);
  const edgeBlue = ramp("#1d499e", 0.5);
  const metalBtn = ramp("#5ea3ff", 0.45);
  const bezel = ramp("#182038", 0.45);
  const sky0 = flat("#214380"), sky1 = flat("#2f63bd"), sky2 = flat("#4d8ee6"), sky3 = flat("#82c2ff");
  const sheenCol = flat("#c7e7ff");
  const dockBg = flat("#1e3970");
  const notch = flat("#111729");
  const iconCols = [
    flat("#e8485c"), flat("#f5852a"), flat("#ffd02e"),
    flat("#2ecc71"), flat("#33b8e8"), flat("#b25ce0"),
    flat("#ed5ea7"), flat("#5ea3ff"), flat("#ff9eae"),
    flat("#99f7be"), flat("#ffe675"), flat("#e8b8ff")
  ];
  const glyphW = flat("#fffefd");
  const notifDim = flat("#59688a"), notifBright = flat("#fff49c"), notifCyan = flat("#80f0ff");
  const sparkY = hx("#ffe875");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function roundedSlab(hw, hd, hh, r, mat, pat) {
    const pts = [];
    const corners = [[hw - r, hh - r, 0], [-hw + r, hh - r, 1], [-hw + r, -hh + r, 2], [hw - r, -hh + r, 3]];
    for (const [cx, cz, q] of corners) {
      for (let k = 0; k <= 3; k++) {
        const a = (q * 0.5 + k * 0.5 / 3) * Math.PI;
        pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
      }
    }
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ez = q[1] - p[1], l = Math.hypot(ex, ez);
      const a = ez / l, b = -ex / l;
      pl.push(a, 0, b, a * p[0] + b * p[1]);
    }
    pl.push(0, 1, 0, hd, 0, -1, 0, hd);
    add({ k: 0, pl, c: [0, 0, 0], r: Math.hypot(hw, hd, hh), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }
  function rot(M, pivot, move) {
    curM = M;
    const v = move || [0, 0, 0];
    curT = [v[0] + pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]), v[1] + pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]), v[2] + pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2])];
  }
  function end() { curM = null; curT = null; }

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
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.22, LY = 0.55, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const notifOn = (t % 18) < 9;
    const notifPeak = (t % 18) >= 2 && (t % 18) <= 5;
    const sheenPos = -30 + (t / N) * 72;

    // Slight heroic 3D isometric tilt showing right metallic side edge, top edge, and vibrant front display
    const M = mul(Rz(-0.24), mul(Rx(-0.32), Ry(0.14)));
    rot(M, [0, 0, 0], [0, 0, bob]);

    const bodyPat = (x, y, z, ny, nx, nz) => {
      // Bottom USB-C & speaker slots
      if (nz < -0.6) {
        if (Math.abs(x) < 3.0 && Math.abs(y) < 1.1) return notch;
        if (Math.abs(x) > 5.0 && Math.abs(x) < 9.5 && Math.abs(y) < 0.8) return notch;
        return edgeBlue;
      }
      // Front display face (+y normal)
      if (ny > 0.6) {
        // Outer metallic rim edge
        const edge = Math.abs(x) > 13.8 || Math.abs(z) > 25.0 ||
          (Math.abs(x) > 11.4 && Math.abs(z) > 22.6 && Math.hypot(Math.abs(x) - 11.4, Math.abs(z) - 22.6) > 2.4);
        if (edge) return frameBlue;
        // Dark screen bezel
        const inBezel = Math.abs(x) > 12.6 || Math.abs(z) > 23.6;
        if (inBezel) {
          return bezel;
        }
        // Top pill notch + glowing notification light!
        if (z > 19.6 && z < 22.3 && Math.abs(x) < 4.5) {
          if (x > 2.0 && x < 3.5 && z > 20.3 && z < 21.6) {
            return notifPeak ? notifBright : notifOn ? notifCyan : notifDim;
          }
          return notch;
        }
        // Bright subtle notification bar glow when flashing
        if (z > 18.0 && z <= 19.6 && notifOn && Math.abs(x) < 10.5) {
          return notifPeak ? sheenCol : sky3;
        }
        // Diagonal glossy glass reflection sweep
        const sd = x - z * 0.55 - sheenPos;
        if (sd > -1.8 && sd < 1.8 && (Math.abs(x) > 10.6 || z < -19.5 || z > 17.5)) return sheenCol;

        // Bottom frosted dock bar with 4 colorful app icons
        if (z < -15.6 && z > -22.2 && Math.abs(x) < 11.2) {
          const di = Math.floor((x + 11.2) / 5.6);
          const lx = x + 11.2 - di * 5.6 - 2.8;
          const lz = z + 18.9;
          if (di >= 0 && di < 4 && Math.abs(lx) < 2.1 && Math.abs(lz) < 2.1) {
            if (Math.abs(lx) < 0.7 && Math.abs(lz) < 0.7) return glyphW;
            return iconCols[(di * 3) % iconCols.length];
          }
          return dockBg;
        }

        // 3x4 vibrant colorful app icon grid (abstract mini glyphs, NO text!)
        if (z > -12.0 && z < 15.8 && Math.abs(x) < 10.6) {
          const cx = Math.floor((x + 10.5) / 7.0);
          const cz = Math.floor((15.5 - z) / 6.8);
          if (cx >= 0 && cx < 3 && cz >= 0 && cz < 4) {
            const lx = (x + 10.5) - cx * 7.0 - 3.5;
            const lz = (15.5 - z) - cz * 6.8 - 3.4;
            if (Math.abs(lx) < 2.45 && Math.abs(lz) < 2.45) {
              const id = cz * 3 + cx;
              // Mini crisp pixel glyph inside each rounded tile
              if (Math.abs(lx) < 1.1 && Math.abs(lz) < 0.8 && ((id & 1) === 0 || Math.abs(lx + lz) < 0.9)) {
                return glyphW;
              }
              if (id === 1 && Math.abs(lz - 0.5) < 0.6 && Math.abs(lx) < 1.5) return glyphW;
              if (id === 3 && Math.hypot(lx, lz) < 1.0) return glyphW;
              if (id === 7 && (Math.abs(lx) < 0.6 || Math.abs(lz) < 0.6)) return glyphW;
              return iconCols[id];
            }
          }
        }
        // Subtle dot pager indicator above dock
        if (z > -14.6 && z < -13.4 && (Math.abs(x) < 0.7 || Math.abs(x - 2.6) < 0.6 || Math.abs(x + 2.6) < 0.6)) {
          return Math.abs(x) < 0.7 ? glyphW : sky3;
        }
        // Bright blue gradient wallpaper
        if (sd > -1.8 && sd < 1.8) return sky3;
        return z > 8 ? sky0 : z > -2 ? sky1 : z > -13 ? sky2 : sky3;
      }
      // Side edges: crisp dark blue trim groove
      if (Math.abs(nx) > 0.6 && Math.abs(y) < 0.9) return edgeBlue;
      return frameBlue;
    };

    // Main rounded blue smartphone chassis
    roundedSlab(15.2, 2.8, 26.2, 3.6, frameBlue, bodyPat);

    // Side metallic volume & power buttons on right edge (+x) and left edge (-x)
    box(15.7, 0, 7.5, 0.7, 0.9, 4.2, metalBtn);
    box(-15.7, 0, 9.8, 0.7, 0.9, 2.4, metalBtn);
    box(-15.7, 0, 3.8, 0.7, 0.9, 2.4, metalBtn);

    // Sparkle bursts at top notification light!
    if (notifPeak) {
      const sp = scr(2.8, 3.1, 21.0);
      const r = (t % 18) === 3 || (t % 18) === 4 ? 4 : 2;
      sparks.push([sp[0], sp[1], r, sparkY]);
    }
    const corner = scr(-13.8, 2.9, 24.5);
    const kc = [0, 1, 2, 1, 0][((t + 9) % 24) < 5 ? ((t + 9) % 24) : 0];
    if (kc > 0) sparks.push([corner[0], corner[1], kc, WHITE]);
    end();
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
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
          const r = p.pat ? p.pat(hlx, hly, hlz, hny, hnx, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_smartphone_blue_iso;
},
function(){
const dev_blue_headphones_iso = (() => {
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 44;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WAVE0 = hx("#1c7ad9"), WAVE1 = hx("#45c4ff"), WAVE2 = hx("#d4f6ff");

  const blue = ramp("#2f74db", 0.55);
  const blueDeep = ramp("#1e4ba3", 0.52);
  const padWhite = ramp("#e1e8f2", 0.40);
  const silver = ramp("#a8b6cc", 0.48);
  const innerDark = ramp("#282d4a", 0.42);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], waves = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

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
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
    const C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const beat = Math.pow(Math.max(0, Math.sin(ph * 2)), 2);

    curM = Rz(-0.28);
    curT = [0, 0, bob];

    // Inner white plush headband cushion underside
    grp(() => {
      for (let i = 0; i <= 20; i++) {
        const a = Math.PI * (0.14 + 0.72 * i / 20);
        ell(Math.cos(a) * 14.0, 0, 4.5 + Math.sin(a) * 15.6, 2.6, 3.2, 2.3, padWhite);
      }
    });

    // Outer sculpted royal-blue headband arch
    grp(() => {
      for (let i = 0; i <= 26; i++) {
        const a = Math.PI * (0.04 + 0.92 * i / 26);
        ell(Math.cos(a) * 16.0, 0, 4.5 + Math.sin(a) * 17.5, 3.0, 4.0, 3.0, blue);
      }
    }, true);

    // Left & right brushed silver sliders, yokes, plump earcups & plush white cushions
    for (const s of [-1, 1]) {
      // Silver sliding adjuster stem
      grp(() => {
        for (let i = 0; i <= 4; i++) {
          ell(s * (15.8 - i * 0.2), 0, 6.2 - i * 1.9, 1.55, 2.15, 1.9, silver);
        }
        // Yoke fork collar
        ell(s * 15.2, 0, -1.4, 1.9, 3.4, 1.7, silver);
      });

      // Earcup outer blue dome shell (with silver accent band)
      grp(() => {
        ell(s * 15.6, 0, -5.8, 4.4 + beat * 0.3, 7.6, 9.2, blue, (x, y, z) => {
          const d = Math.hypot(y / 7.6, (z + 5.8) / 9.2);
          if (Math.abs(x - s * 13.8) < 0.9) return silver;
          if (d < 0.48 && Math.abs(x - s * 19.5) < 2.0) return blueDeep;
          return blue;
        });
      }, true);

      // Plump white memory-foam cushion ring hugging inner face of each earcup
      grp(() => {
        for (let j = 0; j < 14; j++) {
          const a = j / 14 * Math.PI * 2;
          ell(s * 11.2, Math.cos(a) * 5.2, -5.8 + Math.sin(a) * 6.5, 2.5, 2.7, 2.9, padWhite);
        }
        // Dark acoustic inner mesh inside cushion
        ell(s * 10.5, 0, -5.8, 1.5, 4.6, 5.8, innerDark);
      });
    }

    // Rhythmic animated blue sound-wave arcs pulsing outward beside BOTH earcups
    const ls = scr(-19.5, 0, -5.8);
    const rs = scr(19.5, 0, -5.8);
    for (let k = 0; k < 2; k++) {
      const u = ((t / N * 2) + k * 0.5) % 1;
      const r = 3.0 + u * 4.0;
      const c = u < 0.35 ? WAVE2 : u < 0.72 ? WAVE1 : WAVE0;
      waves.push([ls[0] - 1.0 - u * 2.0, ls[1] + 1, r, Math.PI * 0.72, Math.PI * 1.28, c]);
      waves.push([rs[0] + 1.0 + u * 2.0, rs[1] - 1, r, -Math.PI * 0.28, Math.PI * 0.28, c]);
    }
    curM = null; curT = null;
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    prims = []; waves = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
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
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Crisp sound wave arcs with dark thin edge
    for (const [cx, cy, r, a0, a1, c] of waves) {
      const steps = Math.max(8, Math.ceil((a1 - a0) * r * 2));
      for (let i = 0; i <= steps; i++) {
        const a = a0 + (a1 - a0) * i / steps;
        const wx = Math.round(cx + Math.cos(a) * r);
        const wy = Math.round(cy + Math.sin(a) * r * 1.15);
        put(wx, wy, c);
        put(wx + (Math.cos(a) > 0 ? 1 : -1), wy, WAVE0);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_blue_headphones_iso;
},
function(){
const dev_portable_speaker_iso = (() => {
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.55) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 245, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  const red = ramp("#db353e", 0.56);
  const redDark = ramp("#b0202e", 0.55);
  const rubber = ramp("#383854", 0.52);
  const metal = ramp("#95a6c2", 0.45);
  const ledCyan = flat("#45c4ff");
  const btnWhite = flat("#edf3fc");
  const WAVE0 = hx("#1873c4"), WAVE1 = hx("#45c4ff"), WAVE2 = hx("#d9f7ff");

  let prims = [], waves = [], nid = 0, gid = 0, strong = false;
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function cylX(x0, x1, cy, cz, r, mat, pat) {
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      pts.push([cy + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
    const pl = [];
    for (let i = 0; i < 24; i++) {
      const p = pts[i], q = pts[(i + 1) % 24];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      pl.push(0, a, b, a * p[0] + b * p[1]);
    }
    pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
    add({ k: 0, pl, c: [(x0 + x1) * 0.5, cy, cz], r: Math.hypot((x1 - x0) * 0.5, r), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const f12 = t % 12;
    const hitPulse = f12 < 3 ? 1 : 0;
    const bounce = [1.2, 1.8, 0.4, -0.4, 0, 0, 0, 0, 0, 0, 0, 0][f12];
    const rMain = 11.2 + (hitPulse ? 0.55 : 0);

    // Subtle rubber cradle feet resting beneath cylinder
    box(-10, 0, 1.2, 3.0, 5.2, 1.2, rubber);
    box(10, 0, 1.2, 3.0, 5.2, 1.2, rubber);

    // Braided carrying strap loop hanging off rear-left (-x) end
    grp(() => {
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        ell(-21.8 + Math.cos(a) * 3.2, -1.2 + Math.sin(a) * 2.5, 11.2 + bounce + Math.sin(a) * 2.6, 1.2, 1.2, 1.2, rubber);
      }
    });

    // Rear dark rubber end cap (-x)
    cylX(-18.6, -15.4, 0, 11.8 + bounce, rMain + 0.5, rubber);

    // Vibrant crimson-red woven cylindrical fabric body
    const weave = (x, y, z) => {
      const ang = Math.atan2(z - (11.8 + bounce), y);
      const u = Math.floor(x * 1.4), v = Math.floor(ang * 9.0);
      if (Math.abs(x) < 12 && ((u + v) & 1) === 0 && ((u - v) & 3) === 0) return redDark;
      return red;
    };
    cylX(-15.6, 15.6, 0, 11.8 + bounce, rMain, red, weave);

    // Rubberized top control strip with volume (+ / -) & play tactile dots
    grp(() => {
      box(0, 0, 11.8 + bounce + rMain + 0.1, 7.6, 2.8, 0.9, rubber);
      ell(-4.5, 0, 12.1 + bounce + rMain + 0.7, 1.2, 1.2, 0.6, btnWhite);
      ell(0, 0, 12.1 + bounce + rMain + 0.7, 1.5, 1.5, 0.7, btnWhite);
      ell(4.5, 0, 12.1 + bounce + rMain + 0.7, 1.2, 1.2, 0.6, btnWhite);
    });

    // Tiny glowing cyan status LED along front-left skirt
    ell(-9.5, rMain - 0.3, 13.5 + bounce, 1.1, 0.8, 1.1, ledCyan);

    // Front active dark rubber bezel + vibrating passive radiator cone (+x end face!)
    grp(() => {
      cylX(15.4, 18.8, 0, 11.8 + bounce, rMain + 0.5, rubber, (x, y, z, nz, ny, nx) => {
        if (nx > 0.7) {
          const d = Math.hypot(y, z - (11.8 + bounce));
          if (d < 3.6) return hitPulse ? ledCyan : red;
          if (d < 6.0) return metal;
          if (d < 8.4) return rubber;
        }
        return rubber;
      });
      // Center vibrating metallic dome cap
      ell(18.8 + hitPulse * 0.9, 0, 11.8 + bounce, 1.4, 3.8, 3.8, hitPulse ? red : metal);
    }, true);

    // Expanding isometric sound wave rings radiating from front speaker radiator (+x)!
    const baseScreen = [Math.round(OX + 21.5), Math.round(OY + 21.5 * 0.5 - (11.8 + bounce))];
    for (let k = 0; k < 2; k++) {
      const u = ((t / 12) + k * 0.5) % 1;
      const dist = u * 9.5;
      const rx = 2.6 + u * 5.2, ry = 5.5 + u * 9.0;
      const c = u < 0.35 ? WAVE2 : u < 0.7 ? WAVE1 : WAVE0;
      waves.push([baseScreen[0] + dist * 0.85, baseScreen[1] + dist * 0.42, rx, ry, c]);
    }
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    prims = []; waves = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz, hny, hnx) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Crisp pulsing isometric sound-wave elliptical rings on right side
    for (const [cx, cy, rx, ry, c] of waves) {
      for (let a = -1.15; a <= 1.25; a += 0.08) {
        const wx = Math.round(cx + Math.cos(a) * rx);
        const wy = Math.round(cy + Math.sin(a) * ry);
        put(wx, wy, c);
        if (a > -0.7 && a < 0.8) put(wx + 1, wy, WAVE0);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_portable_speaker_iso;
},
function(){
const dev_webcam_clip_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  const body = ramp("#3a3c59", 0.54);
  const bodyDark = ramp("#25273d", 0.48);
  const silver = ramp("#a5b4cf", 0.46);
  const lens0 = flat("#0f1a36"), lens1 = flat("#1e3d70"), lens2 = flat("#3580a8"), lens3 = flat("#6ec5de"), lensHi = flat("#dcf8ff");
  const ledOff = ramp("#1b5230", 0.45), ledOn = flat("#4ef07c"), ledPeak = flat("#dcffe5");
  const sparkG = hx("#8cffae");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ypr(y0, y1, pts, mat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ez = q[1] - p[1], l = Math.hypot(ex, ez);
      const a = ez / l, b = -ex / l;
      pl.push(a, 0, b, a * p[0] + b * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    let ax = 0, az = 0, r = 0;
    for (const p of pts) { ax += p[0]; az += p[1]; }
    ax /= pts.length; az /= pts.length;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - ax, p[1] - az));
    add({ k: 0, pl, c: [ax, (y0 + y1) * 0.5, az], r: Math.hypot(r, (y1 - y0) * 0.5), mat });
  }
  function cylY(cx, cz, y0, y1, r, mat, pat) {
    const pts = [];
    for (let i = 0; i < 20; i++) {
      const a = i * Math.PI / 10;
      pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
    const pl = [];
    for (let i = 0; i < 20; i++) {
      const p = pts[i], q = pts[(i + 1) % 20];
      const ex = q[0] - p[0], ez = q[1] - p[1], l = Math.hypot(ex, ez);
      const a = ez / l, b = -ex / l;
      pl.push(a, 0, b, a * p[0] + b * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    add({ k: 0, pl, c: [cx, (y0 + y1) * 0.5, cz], r: Math.hypot(r, (y1 - y0) * 0.5), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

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
      hs = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const ledOnNow = (t % 18) < 12;
    const ledHigh = (t % 18) >= 3 && (t % 18) <= 7;
    const sheen = -10 + (t / N) * 20;

    curM = Rz(-0.16);
    curT = [0, 0, 0];

    // Folding monitor-clip lower plate with front rubber lip hook
    grp(() => {
      box(0, 1.0, 1.8, 12.2, 11.5, 1.6, bodyDark);
      box(0, 12.0, 0.2, 12.2, 1.6, 2.2, bodyDark);
    });

    // Rear angled support leg
    ypr(-10.5, -3.0, [[-11, 1.5], [11, 1.5], [9, 13.5], [-9, 13.5]], body);

    // Hinged neck bracket supporting camera head
    box(0, 0.5, 11.2, 5.5, 4.2, 5.6, bodyDark);
    cylY(0, 14.5, -4.5, 5.5, 3.0, silver);

    // Main rounded horizontal webcam barrel housing
    grp(() => {
      const headPat = (x, y, z, nz, ny) => {
        if (ny > 0.6) {
          // Subtle microphone pinhole grilles on left & right of lens
          if ((Math.abs(x + 11.5) < 2.2 || Math.abs(x - 11.5) < 2.2) && Math.abs(z - 25.0) < 2.5) {
            if (((Math.round(x * 1.4) + Math.round(z * 1.4)) & 1) === 0) return bodyDark;
          }
          // Glowing green active status LED beside lens!
          if (Math.hypot(x - 11.0, z - 29.5) < 1.8) {
            return ledHigh ? ledPeak : ledOnNow ? ledOn : ledOff;
          }
        }
        return body;
      };
      box(0, 0, 24.5, 17.5, 7.6, 9.2, body, headPat);
      // Rounded side cheeks
      cylY(-15.5, 24.5, -7.2, 7.2, 7.8, body);
      cylY(15.5, 24.5, -7.2, 7.2, 7.8, body);
      // Top sleek slight visor ridge
      box(0, 0.5, 33.8, 16.0, 6.2, 1.0, bodyDark);
    }, true);

    // Silver protruding circular lens ring bezel
    grp(() => {
      cylY(0, 24.5, 6.2, 9.4, 9.6, silver);
      cylY(0, 24.5, 8.2, 10.6, 7.8, bodyDark);
      // Multi-layered convex sapphire-blue camera glass lens!
      ell(0, 9.2, 24.5, 6.8, 2.8, 6.8, lens0, (x, y, z) => {
        const d = Math.hypot(x, z - 24.5);
        const s = (x + (z - 24.5) * 0.7) - sheen;
        if (Math.hypot(x + 2.4, z - 27.0) < 1.7) return lensHi;
        if (Math.hypot(x - 2.0, z - 22.4) < 1.0) return lens3;
        if (s > -1.3 && s < 1.3 && d < 5.8) return lensHi;
        if (d < 2.2) return lens0;
        if (d < 4.2) return lens1;
        if (d < 5.6) return lens2;
        return lens3;
      });
    }, true);

    // Green LED twinkle & lens glint sparkles
    if (ledHigh) {
      const sp = scr(11.0, 8.2, 29.5);
      sparks.push([sp[0], sp[1], 3, sparkG]);
    }
    const lp = scr(-2.8, 11.4, 27.5);
    const kl = [0, 1, 2, 3, 2, 1, 0][((t + 4) % 24) < 7 ? ((t + 4) % 24) : 0];
    if (kl > 0) sparks.push([lp[0], lp[1], kl, WHITE]);
    curM = null; curT = null;
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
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
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz, hny) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_webcam_clip_iso;
},
function(){
const dev_game_controller_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  const shell = ramp("#e8eef7", 0.42);
  const gripDark = ramp("#33364f", 0.50);
  const padDark = ramp("#4a506e", 0.48);
  const stickCap = ramp("#2a2d42", 0.45);
  const btnColors = [
    { off: ramp("#e63946", 0.52), lit: flat("#ffadb8"), sp: hx("#ff8c9e") },
    { off: ramp("#2f7dff", 0.52), lit: flat("#b8dcff"), sp: hx("#85c2ff") },
    { off: ramp("#ffc61f", 0.48), lit: flat("#fff5a8"), sp: hx("#ffe97a") },
    { off: ramp("#26c96c", 0.52), lit: flat("#b5ffd0"), sp: hx("#82f2ad") }
  ];
  const ledStrip = flat("#5cc9ff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat, rzScale = 0.72) {
    const n = 7;
    grp(() => {
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const x = pts[0][0] + (pts[1][0] - pts[0][0]) * u;
        const y = pts[0][1] + (pts[1][1] - pts[0][1]) * u;
        const z = pts[0][2] + (pts[1][2] - pts[0][2]) * u;
        const r = r0 + (r1 - r0) * u;
        ell(x, y, z, r, r, r * rzScale, mat);
      }
    });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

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
      hs = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const active = Math.floor(t / 9) % 4;
    const local = t % 9;
    const pop = local < 5 ? [0.8, 1.5, 1.5, 0.8, 0][local] : 0;
    const bob = Math.sin(ph) * 0.9;

    // Slight heroic isometric tilt showing shoulder triggers, white body, grips & 4-color buttons
    curM = mul(Rz(-0.28), Rx(0.28));
    curT = [0, 0, bob];

    // Dark shoulder bumpers L / R at rear edge (-y)
    grp(() => {
      box(-12.2, -9.2, 1.3, 4.9, 2.0, 2.0, gripDark);
      box(12.2, -9.2, 1.3, 4.9, 2.0, 2.0, gripDark);
      box(0, -8.8, 1.4, 3.2, 1.4, 1.4, padDark);
    });

    // Dark ergonomic lower grip shells peeking underneath white handles
    grp(() => {
      chain([[-13.8, 2.6, -2.6], [-18.8, 12.2, -5.8]], 5.8, 3.9, gripDark, 0.65);
      chain([[13.8, 2.6, -2.6], [18.8, 12.2, -5.8]], 5.8, 3.9, gripDark, 0.65);
    });

    // Main sculpted matte-white body shell & curved handles
    grp(() => {
      chain([[-13.6, -1.2, 0.4], [-18.0, 10.2, -2.9]], 6.6, 4.2, shell, 0.68);
      chain([[13.6, -1.2, 0.4], [18.0, 10.2, -2.9]], 6.6, 4.2, shell, 0.68);
      ell(-11.2, -2.1, 0.5, 8.1, 7.0, 4.5, shell);
      ell(11.2, -2.1, 0.5, 8.1, 7.0, 4.5, shell);
      ell(0, -1.8, 0.5, 11.4, 6.4, 4.1, shell);
    }, true);

    // Central glossy dark touchpad with subtle cyan player light strip
    grp(() => {
      box(0, -3.9, 4.4, 5.2, 2.9, 0.8, padDark, (x, y) => y < -6.0 ? ledStrip : padDark);
      // Small Select / Start dark pill buttons
      ell(-6.1, -4.4, 4.5, 0.9, 1.2, 0.5, gripDark);
      ell(6.1, -4.4, 4.5, 0.9, 1.2, 0.5, gripDark);
    });

    // Left crisp 3D black cross D-pad
    grp(() => {
      box(-12.0, -2.7, 5.0, 3.6, 1.35, 1.1, gripDark);
      box(-12.0, -2.7, 5.0, 1.35, 3.6, 1.1, gripDark);
    }, true);

    // Dual asymmetric dark analog thumbsticks with concave rims
    grp(() => {
      for (const [sx, sy] of [[-6.1, 2.7], [6.1, 2.7]]) {
        ell(sx, sy, 4.7, 3.1, 3.1, 1.1, gripDark);
        ell(sx, sy, 6.2, 2.5, 2.5, 1.0, stickCap);
      }
    }, true);

    // Iconic 4-color face button diamond (Red, Blue, Yellow, Green) popping sequentially!
    const btns = [
      [12.0, -5.6, 0],
      [15.4, -2.4, 1],
      [12.0, 0.8, 2],
      [8.6, -2.4, 3]
    ];
    for (let i = 0; i < 4; i++) {
      const [bx, by] = btns[i];
      const isLit = i === active && local < 6;
      const lift = isLit ? pop : 0;
      const mat = isLit ? btnColors[i].lit : btnColors[i].off;
      grp(() => {
        ell(bx, by, 5.1 + lift, 2.25, 2.25, 1.4, mat);
      }, true);
      if (isLit && local >= 1 && local <= 3) {
        const sp = scr(bx, by, 6.8 + lift);
        sparks.push([sp[0], sp[1], local === 2 ? 3 : 2, btnColors[i].sp]);
      }
    }
    curM = null; curT = null;
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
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
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_game_controller_iso;
},
function(){
const dev_mechanical_keyboard_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  const chassis = ramp("#3a3d57", 0.54);
  const chassisDark = ramp("#242538", 0.50);
  const keycap = ramp("#353952", 0.50);
  const keyAccent = ramp("#565c82", 0.45);
  const cable = ramp("#4d5270", 0.52);

  const RB = [
    "#ff3b5c", "#ff6b35", "#ffaa22", "#ffe033",
    "#8ce62e", "#26e07f", "#24e0d0", "#2ea8ff",
    "#4f6dff", "#8c52ff", "#d44dff", "#ff4da6"
  ].map(flat);
  const RB_HI = [
    "#ffb3c1", "#ffc9a8", "#ffe0a3", "#fff5a8",
    "#d4ffad", "#a6ffd1", "#a6fff7", "#b0e0ff",
    "#b8c6ff", "#d6b8ff", "#f0b8ff", "#ffb8dc"
  ].map(flat);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function wedge(x0, x1, pts, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ey = q[0] - p[0], ez = q[1] - p[1], l = Math.hypot(ey, ez);
      const a = ez / l, b = -ey / l;
      pl.push(0, a, b, a * p[0] + b * p[1]);
    }
    pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
    let ay = 0, az = 0, r = 0;
    for (const p of pts) { ay += p[0]; az += p[1]; }
    ay /= pts.length; az /= pts.length;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - ay, p[1] - az));
    add({ k: 0, pl, c: [(x0 + x1) * 0.5, ay, az], r: Math.hypot((x1 - x0) * 0.5, r), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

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
      hs = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function rbAt(x, t, hi) {
    const phase = ((x + 24) * 0.25 - t * (12 / N) + 120) % 12;
    const idx = Math.floor(phase) % 12;
    return hi ? RB_HI[idx] : RB[idx];
  }

  function build(t) {
    curM = Rz(-0.08);
    curT = [0, 0, 0];

    // Coiled USB cable curving neatly out the back-left edge
    grp(() => {
      box(-10.5, -13.2, 5.2, 2.2, 1.8, 1.4, chassisDark);
      for (let i = 0; i < 16; i++) {
        const s = i / 15;
        const cx = -10.5 - s * 10.5 + Math.sin(s * Math.PI * 2.2) * 2.5;
        const cy = -14.8 - s * 9.5;
        const cz = 5.0 - s * 2.2 + Math.cos(s * Math.PI * 3.0) * 1.1;
        ell(cx, cy, cz, 1.25, 1.25, 1.25, (i & 1) ? cable : chassisDark);
      }
    });

    // Wedge-profile compact 65% black aluminum keyboard chassis with RGB underglow strip!
    grp(() => {
      const casePat = (x, y, z, nz) => {
        // Side/front glowing RGB underglow stripe near bottom rim
        if (z > 1.6 && z < 3.1 && (y > 10.2 || x > 21.6)) return rbAt(x, t, false);
        // Glowing RGB backplate underneath keycaps
        if (nz > 0.3 && Math.abs(x) < 20.6 && y > -10.0 && y < 9.8) {
          return rbAt(x, t, true);
        }
        return chassis;
      };
      // Slope height rises gently toward rear (-y)
      wedge(-22.8, 22.8, [[-11.8, 0.2], [11.8, 0.2], [11.8, 5.2], [-11.8, 8.8]], chassis, casePat);
    }, true);

    // Individual sculpted dark mechanical keycaps sitting above glowing RGB switch plate!
    const rows = [
      // [yCenter, baseZ, segments: [x0, width, isAccent]]
      [-8.0, 8.5, [[-19.5, 2.5, 1], [-16.3, 2.5, 0], [-13.1, 2.5, 0], [-9.9, 2.5, 0], [-6.7, 2.5, 0], [-3.5, 2.5, 0], [-0.3, 2.5, 0], [2.9, 2.5, 0], [6.1, 2.5, 0], [9.3, 2.5, 0], [12.5, 2.5, 0], [15.7, 2.5, 0], [18.9, 2.8, 1]]],
      [-4.2, 7.9, [[-19.5, 3.6, 1], [-15.1, 2.5, 0], [-11.9, 2.5, 0], [-8.7, 2.5, 0], [-5.5, 2.5, 0], [-2.3, 2.5, 0], [0.9, 2.5, 0], [4.1, 2.5, 0], [7.3, 2.5, 0], [10.5, 2.5, 0], [13.7, 2.5, 0], [16.9, 4.8, 1]]],
      [-0.4, 7.3, [[-19.5, 4.4, 1], [-14.3, 2.5, 0], [-11.1, 2.5, 0], [-7.9, 2.5, 0], [-4.7, 2.5, 0], [-1.5, 2.5, 0], [1.7, 2.5, 0], [4.9, 2.5, 0], [8.1, 2.5, 0], [11.3, 2.5, 0], [14.5, 3.4, 1], [18.8, 2.9, 1]]],
      [3.4, 6.7, [[-19.5, 5.4, 1], [-13.2, 2.5, 0], [-10.0, 2.5, 0], [-6.8, 2.5, 0], [-3.6, 2.5, 0], [-0.4, 2.5, 0], [2.8, 2.5, 0], [6.0, 2.5, 0], [9.2, 2.5, 0], [12.5, 2.6, 1], [15.9, 2.6, 1], [19.2, 2.5, 1]]],
      [7.2, 6.1, [[-19.5, 3.3, 1], [-15.4, 3.1, 1], [-11.5, 18.2, 0], [7.5, 2.8, 1], [11.2, 2.6, 1], [14.6, 2.6, 1], [18.0, 2.6, 1]]]
    ];
    for (const [ry, rz, keys] of rows) {
      for (const [x0, w, acc] of keys) {
        const cx = x0 + w * 0.5;
        const base = acc ? keyAccent : keycap;
        const kPat = (x, y, z, nz) => {
          // Bright glowing RGB legend slit on top front rim of each keycap!
          if (nz > 0.5 && Math.abs(y - ry) < 0.45 && Math.abs(x - cx) < Math.min(w * 0.28, 3.2)) {
            return rbAt(x, t, true);
          }
          // Glowing rainbow reflection on bottom skirt edge of each keycap
          if (z < rz + 0.35) return rbAt(x, t, false);
          return base;
        };
        box(cx, ry, rz + 0.9, w * 0.5 - 0.12, 1.35, 1.15, base, kPat);
      }
    }
    curM = null; curT = null;
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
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
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.2) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_mechanical_keyboard_iso;
},
function(){
const dev_projector_mini_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 33, OY = 43;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.48) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const whiteBody = ramp("#e8eef7", 0.45);
  const darkTrim = ramp("#333852", 0.52);
  const silver = ramp("#a5b4cf", 0.48);
  const lensBlue = flat("#6fc5ff"), lensHi = flat("#e3f8ff"), lensDeep = flat("#2471cc");
  const ledGreen = flat("#2dd97a");
  const bCols = [hx("#2d7fd6"), hx("#5caeff"), hx("#99dcff"), hx("#dff7ff")];

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat, pat) {
    const pts = [];
    for (let i = 0; i < 20; i++) {
      const a = i * Math.PI / 10;
      pts.push([cy + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
    const pl = [];
    for (let i = 0; i < 20; i++) {
      const p = pts[i], q = pts[(i + 1) % 20];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      pl.push(0, a, b, a * p[0] + b * p[1]);
    }
    pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
    add({ k: 0, pl, c: [(x0 + x1) * 0.5, cy, cz], r: Math.hypot((x1 - x0) * 0.5, r), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build() {
    // 4 tiny dark rubber feet
    for (const [fx, fy] of [[-12, -8], [4, -8], [-12, 8], [4, 8]]) {
      box(fx, fy, 1.0, 2.0, 2.0, 1.0, darkTrim);
    }

    // Sleek compact matte-white mini projector box
    const bodyPat = (x, y, z, nz, ny) => {
      // Side perforated air-vent grille slots on viewer-left (+y) face
      if (ny > 0.6 && z > 4.8 && z < 11.2 && x > -11.5 && x < 2.5) {
        if ((Math.round(x * 1.1) & 1) === 0 && Math.abs((z - 5.5) % 2.4) < 0.8) return darkTrim;
      }
      // Top circular directional control pad & glowing green status LED
      if (nz > 0.6) {
        const d = Math.hypot(x + 4.5, y);
        if (d < 4.2 && d > 2.6) return darkTrim;
        if (d < 1.3) return silver;
        if (Math.hypot(x - 3.6, y + 6.4) < 1.3) return ledGreen;
      }
      // Subtle lower dark trim stripe
      if (z < 3.6) return darkTrim;
      return whiteBody;
    };
    grp(() => {
      box(-4.0, 0, 8.6, 12.2, 11.2, 7.0, whiteBody, bodyPat);
    }, true);

    // Protruding circular lens bezel ring & bright cyan convex glass lens facing +x!
    grp(() => {
      cylX(7.8, 10.6, 0, 8.8, 6.2, darkTrim);
      cylX(9.2, 11.4, 0, 8.8, 5.1, silver);
      ell(10.8, 0, 8.8, 2.2, 4.4, 4.4, lensBlue, (x, y, z) => {
        const d = Math.hypot(y, z - 8.8);
        if (d < 1.9) return lensHi;
        if (d < 3.3) return lensBlue;
        return lensDeep;
      });
    }, true);
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    const ph = t / N * Math.PI * 2;
    prims = []; nid = 0; gid = 0; strong = false;
    build();
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    // 1. Conical Bayer-dithered pale-blue light beam projecting forward along +x in screen space!
    const lx = OX + 11.0, ly = OY + 11.0 * 0.5 - 8.8;
    const beamLen = 26;
    for (let x = Math.round(lx); x <= Math.round(lx + beamLen); x++) {
      const s = (x - lx) / beamLen;
      const midY = ly + s * 9.5;
      const halfH = 4.0 + s * 13.0;
      for (let y = Math.floor(midY - halfH); y <= Math.ceil(midY + halfH); y++) {
        if (x < 2 || x > S - 3 || y < 2 || y > S - 3) continue;
        const v = Math.abs(y - midY) / halfH;
        const fade = (1 - s * 0.65) * (1 - v * v * 0.85);
        const ray = 0.14 * Math.sin(v * 7.5 - ph * 2 + s * 4.5);
        const val = fade + ray;
        const dither = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (val > dither * 0.90) {
          buf[y * S + x] = val > 0.72 ? bCols[3] : val > 0.48 ? bCols[2] : val > 0.25 ? bCols[1] : bCols[0];
        }
      }
    }

    // 2. Raycast solid matte-white projector in front
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz, hny) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // 3. Soft shimmering beam motes drifting forward inside the blue cone
    const motes = [
      [0.24, -0.35, 0.2, 1], [0.40, 0.28, 1.5, 1], [0.56, -0.48, 2.8, 2],
      [0.68, 0.12, 3.7, 1], [0.80, -0.18, 4.9, 1], [0.90, 0.35, 0.9, 2]
    ];
    for (const [s0, u0, p0, sp] of motes) {
      const s = ((s0 + t / N * 0.45) % 0.88) + 0.12;
      const mx = Math.round(lx + s * beamLen);
      const midY = ly + s * 9.5;
      const halfH = 4.0 + s * 13.0;
      const my = Math.round(midY + (u0 + Math.sin(ph * sp + p0) * 0.14) * halfH);
      put(mx, my, WHITE);
      if ((Math.round(ph * 2 + p0) & 1) === 0) {
        put(mx - 1, my, bCols[2]); put(mx + 1, my, bCols[2]);
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_projector_mini_iso;
},
function(){
const street_bus_sign_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 64;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  const baseStone = ramp("#7d859e", 0.52);
  const poleWhite = ramp("#e8eef7", 0.44);
  const clampGray = ramp("#5d657d", 0.50);
  const signBlue = ramp("#286ee0", 0.52);
  const signWhite = flat("#f2f6fc");
  const signBlueFace = flat("#286ee0");
  const signRedBand = flat("#de3a43");
  const signSheen = flat("#ffffff");
  const schedBg = flat("#e9f0fa");
  const schedTeal = flat("#4ec2a8"), schedBlue = flat("#3b79db"), schedRed = flat("#de3a43");
  const finialGold = ramp("#ffcb3b", 0.48);
  const sparkY = hx("#fff2a8");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cylZ(cx, cy, z0, z1, r0, r1, mat) {
    add({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  }
  function cylY(cx, cz, y0, y1, r, mat, pat) {
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
    const pl = [];
    for (let i = 0; i < 24; i++) {
      const p = pts[i], q = pts[(i + 1) % 24];
      const ex = q[0] - p[0], ez = q[1] - p[1], l = Math.hypot(ex, ez);
      const a = ez / l, b = -ex / l;
      pl.push(a, 0, b, a * p[0] + b * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    add({ k: 0, pl, c: [cx, (y0 + y1) * 0.5, cz], r: Math.hypot(r, (y1 - y0) * 0.5), mat, pat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2] - oz, zb = q[3] - oz;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (oz + hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const sheen = -24 + (t / N) * 48;

    // Stepped heavy circular pedestal base & flange collar
    grp(() => {
      cylZ(0, 0, 0, 3.6, 12.8, 12.2, baseStone);
      cylZ(0, 0, 3.6, 6.4, 9.8, 8.8, baseStone);
      cylZ(0, 0, 6.4, 11.2, 4.4, 3.8, clampGray);
    });

    // Crisp straight tubular white metal pole with mounting clamp rings
    cylZ(0, 0, 10.5, 42.0, 2.2, 2.2, poleWhite);
    cylZ(0, 0, 17.5, 19.2, 3.0, 3.0, clampGray);
    cylZ(0, 0, 29.8, 31.5, 3.0, 3.0, clampGray);

    // Framed timetable display box (abstract schedule bars only, NO text!)
    const schedPat = (x, y, z, nz, ny) => {
      if (ny > 0.6) {
        if (Math.abs(x) > 5.8 || z < 19.6 || z > 29.4) return clampGray;
        if (z > 27.6) return schedBlue;
        if (Math.abs(z - 25.8) < 0.55) return schedTeal;
        if (Math.abs(z - 23.8) < 0.55 && x < 4.2) return schedBlue;
        if (Math.abs(z - 21.8) < 0.55) return schedRed;
        return schedBg;
      }
      return poleWhite;
    };
    grp(() => {
      box(0, 2.8, 24.5, 7.2, 1.5, 6.2, poleWhite, schedPat);
    }, true);

    // Iconic round blue-and-white Japanese bus-stop signboard facing +y (viewer-left)
    const signPat = (x, y, z, nz, ny) => {
      if (ny > 0.6 || ny < -0.6) {
        const d = Math.hypot(x, z - 44.5);
        // Diagonal glossy sheen sweep gliding across sign face
        if (ny > 0.6) {
          const sh = (x + (z - 44.5) * 0.7) - sheen;
          if (sh > -1.4 && sh < 1.4 && d < 11.8) return signSheen;
        }
        if (d > 8.6) return signBlueFace;
        if (d > 7.6) return signWhite;
        // Center horizontal blue & red emblem stripe inside white disc (no text!)
        if (Math.abs(z - 44.5) < 2.2) return signBlueFace;
        if (z > 46.7 && z < 48.2 && Math.abs(x) < 5.6) return signRedBand;
        if (z < 42.3 && z > 40.9 && Math.abs(x) < 4.0) return signBlueFace;
        return signWhite;
      }
      return signBlue;
    };
    grp(() => {
      cylY(0, 44.5, -2.1, 2.1, 12.6, signBlue, signPat);
    }, true);

    // Decorative gold finial cap perched atop round sign
    cylZ(0, 0, 56.5, 58.6, 2.6, 1.8, finialGold);

    // Crisp sparkle glint on upper-left of the round sign
    const p1 = [Math.round(OX - 8 - 2), Math.round(OY + (-8 + 2) * 0.5 - 52)];
    const k = [0, 1, 2, 3, 2, 1, 0][(t % 24) < 7 ? (t % 24) : 0];
    if (k > 0) sparks.push([p1[0], p1[1], k, sparkY]);
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz, hny) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return street_bus_sign_iso;
},
function(){
const street_recycle_bin_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  const bodyWhite = ramp("#e6edf7", 0.45);
  const plinth = ramp("#333852", 0.50);
  const blueHood = ramp("#2f7fe8", 0.52);
  const greenHood = ramp("#2bc26a", 0.52);
  const holeDark = flat("#181929");
  const slotRim = flat("#d9ecff");
  const ecoLeaf = ramp("#52db67", 0.48);
  const sparkY = hx("#ffe875");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cylX(x0, x1, cy, cz, r, mat) {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      pts.push([cy + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
    const pl = [];
    for (let i = 0; i < 16; i++) {
      const p = pts[i], q = pts[(i + 1) % 16];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      pl.push(0, a, b, a * p[0] + b * p[1]);
    }
    pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
    add({ k: 0, pl, c: [(x0 + x1) * 0.5, cy, cz], r: Math.hypot((x1 - x0) * 0.5, r), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const gleam = Math.sin(ph) > 0.65;

    // Grounded slim dark plinth base uniting twin bins
    box(0, 0, 1.4, 19.6, 9.8, 1.4, plinth);

    // Two side-by-side clean white recycling cabinets: Left = Blue (bottles), Right = Green (eco/cans)
    const defs = [
      [-9.6, blueHood, true],
      [9.6, greenHood, false]
    ];
    for (const [bx, hoodMat, isBottle] of defs) {
      // Lower white steel cabinet with colored accent band & non-text symbol icon on +y front face!
      const cabPat = (x, y, z, nz, ny) => {
        if (z < 6.5 && z > 3.2) return hoodMat;
        if (ny > 0.6) {
          const lx = x - bx, lz = z - 15.0;
          if (isBottle) {
            if (Math.abs(lx) < 1.3 && lz > 1.8 && lz < 4.5) return blueHood;
            if (Math.abs(lx) < 2.6 && lz > -4.0 && lz < 2.0) return blueHood;
          } else {
            // Stylized green leaf silhouette on right bin
            if (Math.hypot(lx * 1.15 - lz * 0.35, lz * 0.85) < 3.4) return ecoLeaf;
          }
        }
        return bodyWhite;
      };
      grp(() => {
        box(bx, 0, 13.8, 8.8, 8.8, 11.2, bodyWhite, cabPat);
      }, true);

      // Colored rounded arched top hood with dark recessed circular waste slot facing +y!
      const hoodPat = (x, y, z, nz, ny) => {
        if (ny > 0.6) {
          const d = Math.hypot(x - bx, z - 29.0);
          if (d < 3.8) return holeDark;
          if (d < 4.8) return (gleam && z > 31.0) ? slotRim : bodyWhite;
        }
        return hoodMat;
      };
      grp(() => {
        box(bx, 0, 29.2, 8.9, 8.9, 4.4, hoodMat, hoodPat);
        cylX(bx - 8.9, bx + 8.9, 0, 33.6, 8.9, hoodMat);
      }, true);
    }

    // Gentle swaying little floating eco-leaf above the green bin!
    const sway = Math.sin(ph) * 2.4;
    const bob = Math.cos(ph * 2) * 1.2;
    grp(() => {
      ell(9.6 + sway, 0, 46.5 + bob, 3.8, 1.5, 2.4, ecoLeaf);
      ell(13.2 + sway, 0, 44.8 + bob, 2.6, 1.2, 1.7, greenHood);
    });

    // Sparkle glint on blue bin's circular slot rim
    const spX = Math.round(OX - 9.6 - 8.8 + 1);
    const spY = Math.round(OY + (-9.6 + 8.8) * 0.5 - 32);
    const k = [0, 1, 2, 3, 2, 1, 0][(t % 18) < 7 ? (t % 18) : 0];
    if (k > 0) sparks.push([spX, spY, k, sparkY]);
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz, hny) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return street_recycle_bin_iso;
}
]);
