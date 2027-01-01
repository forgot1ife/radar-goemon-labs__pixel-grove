window.pixelBatch("9081-iso",[
function(){
const play_dartboard_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const OX = 42, OY = 41;
  const LX = -0.28, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixRamp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#231626"), W = hx("#ffffff"), GL = hx("#ffe87a");
  const WOOD = mixRamp("#3b1d19", "#5c2d20", "#804328", "#a86238", "#d18c54");
  const GOLD = mixRamp("#6b4410", "#9e6b1b", "#d49a2b", "#f2c84b", "#fff09e");
  const BLK  = mixRamp("#181521", "#262233", "#38334a", "#4e4763", "#686082");
  const CRM  = mixRamp("#998c74", "#b8aa90", "#d4c7ad", "#ede3ce", "#fffaf0");
  const RED  = mixRamp("#590f1d", "#8c192b", "#c42937", "#eb464e", "#ff8c7d");
  const GRN  = mixRamp("#0c3827", "#145e3d", "#218f55", "#3ec473", "#8cf0a5");
  const WIRE = mixRamp("#434b5e", "#69738c", "#97a2bd", "#c6cfe3", "#eef3fc");
  const SHAF = mixRamp("#1a1626", "#2b2538", "#433b54", "#665d7a", "#998fae");
  const SHAD = hx("#1c1118");

  function shade(l) { return l > 0.90 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
      }
    }
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function toW(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = toW(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function setRot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function addCylY(cx, y0, y1, cz, r0, r1, mat, pat) {
    const c = [cx, (y0 + y1) * 0.5, cz];
    prims.push({ k: 1, q: [cx, cz, y0, y1, r0, (r1 - r0) / Math.max(0.01, y1 - y0)], c, bc: toW(c[0], c[1], c[2]), r: Math.hypot(Math.max(r0, r1), (y1 - y0) * 0.5), M: curM, t: curT, id: gid || ++nid, s: strong, mat, pat });
  }
  function addBox(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], bc: toW(cx, cy, cz), r: Math.hypot(a, b, c), M: curM, t: curT, id: gid || ++nid, s: strong, mat, pat });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], bc: toW(cx, cy, cz), e: [rx, ry, rz], r: Math.max(rx, ry, rz), M: curM, t: curT, id: gid || ++nid, s: strong, mat, pat });
  }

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
    let s;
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
      s = hi;
      hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      // Cylinder/frustum along Y axis
      const q = p.q, ux = ox - q[0], uz = oz - q[1], kk = q[5], w0 = q[4] + kk * (oy - q[2]);
      const A = dx * dx + dz * dz - kk * kk * dy * dy;
      const B = ux * dx + uz * dz - kk * dy * w0;
      const C = ux * ux + uz * uz - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (q[2] - oy) / dy, yb = (q[3] - oy) / dy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        s = yb; hnx = 0; hny = dy > 0 ? 1 : -1; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, z = uz + s * dz, r = q[4] + kk * (oy + s * dy - q[2]);
        const l = Math.hypot(x, kk * r, z) || 1;
        hnx = x / l; hny = -kk * r / l; hnz = z / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function dartFacePat(x, y, z) {
    // Only decorate front (+y) circular face
    if (y < 2.2) {
      // Cylindrical walnut wood cabinet side with brass lip near front
      if (y > 0.2) return GOLD;
      if (y < -4.2) return WOOD;
      return ((Math.floor(Math.atan2(z, x) * 6 + y * 0.7) & 1) === 0) ? WOOD : WOOD;
    }
    const r = Math.hypot(x, z);
    let ang = Math.atan2(-z, x) + Math.PI / 20;
    if (ang < 0) ang += Math.PI * 2;
    const seg = Math.floor(ang / (Math.PI * 2 / 20)) % 20;
    const segPhase = (ang / (Math.PI * 2 / 20)) - seg;
    const even = (seg & 1) === 0;
    const nearWire = (segPhase < 0.08 || segPhase > 0.92) && r > 4.2 && r <= 20.6;

    if (r > 18.8) {
      // Subtle brass corner rivets on wood frame
      for (let i = 0; i < 4; i++) {
        const a = Math.PI * 0.25 + i * Math.PI * 0.5;
        if (Math.hypot(x - Math.cos(a) * 19.6, z - Math.sin(a) * 19.6) < 1.2) return GOLD;
      }
      return WOOD;
    }
    if (r > 17.0) {
      if (r > 17.5 && r < 18.5 && Math.abs(segPhase - 0.5) < 0.14) return even ? WIRE : CRM;
      return BLK;
    }
    if (nearWire || Math.abs(r - 16.9) < 0.45 || Math.abs(r - 14.4) < 0.40 || Math.abs(r - 9.7) < 0.40 || Math.abs(r - 7.5) < 0.40) {
      return WIRE;
    }
    if (r <= 2.1) return RED;
    if (r <= 3.9) return Math.abs(r - 2.1) < 0.35 || Math.abs(r - 3.9) < 0.35 ? WIRE : GRN;
    if (r >= 14.4) return even ? RED : GRN;
    if (r >= 7.5 && r <= 9.7) return even ? RED : GRN;
    return even ? BLK : CRM;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;

    // Slight upright back-tilt so top walnut cabinet rim and front round target read richly
    const boardRot = Rx(-0.14);
    const pivot = [0, 0, -2];

    // 1. Thick walnut dartboard cabinet cylinder facing left-front (+y)
    setRot(boardRot, pivot, [3, -5, -1]);
    strong = true;
    addCylY(0, -5.8, 2.5, 0, 20.8, 20.8, WOOD, (x, y, z) => dartFacePat(x, y, z));
    // Subtle dark recessed wood mounting groove around rear edge
    addCylY(0, -7.0, -5.7, 0, 20.2, 20.6, WOOD);
    strong = false;

    // Cast dart shadow onto the board face along bottom-right
    const wob = t < 24
      ? Math.exp(-t * 0.14) * Math.sin(t * 1.45) * 0.18
      : Math.exp(-(t - 24) * 0.17) * Math.sin((t - 24) * 1.35) * 0.10;

    // 2. Dart stuck dead-center in bullseye pointing outward (+y) & slightly upward (+z)
    const dartM = mul(boardRot, mul(Rz(wob * 0.8), Rx(0.22 + wob)));
    setRot(dartM, [0, 2.5, 0], [3, -5, -1]);
    gid = ++nid;
    strong = true;
    // Steel tip needle
    addCylY(0, 1.5, 6.8, 0, 0.72, 0.72, WIRE);
    // Ribbed metallic brass/chrome barrel
    addCylY(0, 6.8, 14.5, 0, 1.45, 1.9, WIRE, (x, y, z) => {
      if (y > 8.4 && y < 12.8 && ((Math.floor(y * 1.2) & 1) === 0)) return GOLD;
      return WIRE;
    });
    // Taper back end of barrel
    addCylY(0, 14.5, 16.5, 0, 1.9, 1.15, GOLD);
    // Dark shaft
    addCylY(0, 16.5, 20.8, 0, 1.0, 1.0, SHAF);
    // Gold ferrule collar
    addCylY(0, 19.6, 20.9, 0, 1.35, 1.35, GOLD);

    // Crossed 3D red flight wings (+ shape)
    const wingPat = (x, y, z) => {
      const r = Math.max(Math.abs(x), Math.abs(z));
      if (y > 20.8 && y < 23.0 && r > 3.6) return RED;
      return RED;
    };
    const ptsV = [[20.5, 0], [23.8, 6.6], [30.0, 5.4], [31.0, 0], [30.0, -5.4], [23.8, -6.6]];
    // Build flight wings as thin convex quad prisms
    for (const ang of [0, Math.PI * 0.5]) {
      const wm = mul(dartM, Ry(ang));
      setRot(wm, [0, 2.5, 0], [3, -5, -1]);
      // Upper fin lobe
      const plU = [
        1, 0, 0, 0.62, -1, 0, 0, 0.62,
        0, -1, 0, -20.5,
        0, 1, 0, 30.8,
        0, 0, 1, 6.6,
        0, 0, -1, 6.6,
        0, -0.82, 0.57, -15.8,
        0, -0.82, -0.57, -15.8
      ];
      prims.push({ k: 0, pl: plU, c: [0, 25.8, 0], bc: toW(0, 25.8, 0), r: 8.8, M: curM, t: curT, id: gid, s: true, mat: RED, pat: wingPat });
    }
    void ptsV;
    // Rear tail cap bead
    setRot(dartM, [0, 2.5, 0], [3, -5, -1]);
    addEll(0, 30.8, 0, 1.05, 1.2, 1.05, WIRE);
    gid = 0; strong = false;

    // Sparkles around bullseye & dart flight
    setRot(boardRot, pivot, [3, -5, -1]);
    if (t < 8) {
      const r = [1, 2, 3, 2, 2, 1, 1, 0][t];
      const s = scr(-5, 3, 4);
      if (r > 0) sparks.push([s[0], s[1], r, GL]);
    }
    if (t >= 24 && t < 31) {
      const r = [0, 1, 2, 2, 1, 1, 0][t - 24];
      const s = scr(5, 3, -4);
      if (r > 0) sparks.push([s[0], s[1], r, GL]);
    }
    setRot(dartM, [0, 2.5, 0], [3, -5, -1]);
    if (t >= 10 && t < 17) {
      const r = [0, 1, 2, 3, 2, 1, 0][t - 10];
      const s = scr(0, 26, 8);
      if (r > 0) sparks.push([s[0], s[1], r, W]);
    }
    curM = null; curT = null;

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1.5, ry = p.r * 1.28 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * S + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          let sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
          // Cast crisp shadow from dart barrel downward-right onto board face
          if (p.id === 1 && hly > 2.0 && hlx > 0 && hlx < 18 && Math.abs(hlz + hlx * 0.35 + 1.2) < 1.6) {
            sh = Math.max(0, sh - 2);
          }
          // Specular gleam traveling along metal barrel
          if (p.id === 2 && p.k === 1 && p.q[3] < 20 && Math.abs(hly - (7.5 + (t % 24) / 24 * 10)) < 1.1 && hnx < 0.2) {
            sh = 4;
          }
          col[idx] = r[sh];
          lin[idx] = r[0];
        }
      }
    }

    // Inner crease outlines
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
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
    // 1px dark outer silhouette outline
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Subtle dark pin dot where needle pierces bullseye
    const bs = scr(0, 2.5, 0);
    void SHAD;
    void bs;

    for (const [sx, sy, r, c] of sparks) {
      if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) continue;
      buf[sy * S + sx] = W;
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : W;
        if (sx - k > 1) buf[sy * S + sx - k] = cc;
        if (sx + k < S - 2) buf[sy * S + sx + k] = cc;
        if (sy - k > 1) buf[(sy - k) * S + sx] = cc;
        if (sy + k < S - 2) buf[(sy + k) * S + sx] = cc;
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
return play_dartboard_iso;
},
function(){
const play_jigsaw_puzzle_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 39, OY = 46;
  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#231626"), W = hx("#ffffff"), GL = hx("#fff08a");
  const RAMPS = {
    red:    ramp("#5e1022", "#8f1a2d", "#c72c38", "#f0504f", "#ffa091"),
    blue:   ramp("#122b59", "#1c488a", "#2b74d4", "#55a8f7", "#b5e2ff"),
    green:  ramp("#0f452e", "#196b45", "#269e5c", "#50cc75", "#b2f7bc"),
    yellow: ramp("#7a440d", "#a86513", "#de9a1f", "#ffcf40", "#fff4b0")
  };

  // True 2:1 isometric ray-marched heightfield for extruded jigsaw pieces
  // Each piece occupies local [0..PS] x [0..PS] in XY plane and height [0..TH] along Z
  const PS = 16.0;
  const TH = 5.4;
  const KNOB_R = 3.6;
  const KNOB_D = 3.1;
  const NECK_W = 2.05;

  function addTab(along, outDist) {
    if (Math.hypot(along, outDist - KNOB_D) <= KNOB_R) return true;
    return outDist >= -0.6 && outDist <= KNOB_D && Math.abs(along) <= NECK_W;
  }
  function subSock(along, inDist) {
    if (Math.hypot(along, inDist - KNOB_D) <= KNOB_R + 0.08) return true;
    return inDist >= -0.6 && inDist <= KNOB_D && Math.abs(along) <= NECK_W + 0.14;
  }

  // Piece edge layout (matching seams perfectly!):
  // red    at (-PS, -PS): top-left  (iso top)    x+ => +1, y+ => -1
  // blue   at (  0, -PS): top-right (iso right)  x- => -1, y+ => +1
  // green  at (-PS,   0): bot-left  (iso left)   x+ => +1, y- => +1
  // yellow at (  0,   0): bot-right (iso bottom) x- => -1, y- => -1
  function inPiece(lx, ly, edges) {
    const [eXm, eXp, eYm, eYp] = edges;
    let inside = lx >= 0 && lx <= PS && ly >= 0 && ly <= PS;
    const cx = PS * 0.5, cy = PS * 0.5;
    if (eYm === 1 && addTab(lx - cx, -ly)) inside = true;
    if (eYp === 1 && addTab(lx - cx, ly - PS)) inside = true;
    if (eXm === 1 && addTab(ly - cy, -lx)) inside = true;
    if (eXp === 1 && addTab(ly - cy, lx - PS)) inside = true;
    if (eYm === -1 && subSock(lx - cx, ly)) inside = false;
    if (eYp === -1 && subSock(lx - cx, PS - ly)) inside = false;
    if (eXm === -1 && subSock(ly - cy, lx)) inside = false;
    if (eXp === -1 && subSock(ly - cy, PS - lx)) inside = false;
    const r = 2.6;
    if (inside && eYm === 0 && eXm === 0 && lx < r && ly < r && Math.hypot(lx - r, ly - r) > r) inside = false;
    if (inside && eYm === 0 && eXp === 0 && lx > PS - r && ly < r && Math.hypot(lx - (PS - r), ly - r) > r) inside = false;
    if (inside && eYp === 0 && eXm === 0 && lx < r && ly > PS - r && Math.hypot(lx - r, ly - (PS - r)) > r) inside = false;
    if (inside && eYp === 0 && eXp === 0 && lx > PS - r && ly > PS - r && Math.hypot(lx - (PS - r), ly - (PS - r)) > r) inside = false;
    return inside;
  }

  function makeMask(edges) {
    const pad = 7, scale = 2; // 0.5-unit resolution for smooth curves
    const w = (PS + pad * 2) * scale;
    const h = (PS + pad * 2) * scale;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const ly = j / scale - pad;
      for (let i = 0; i < w; i++) {
        const lx = i / scale - pad;
        if (inPiece(lx, ly, edges)) m[j * w + i] = 1;
      }
    }
    return { w, h, pad, scale, m };
  }

  const MASKS = {
    red:    makeMask([ 0,  1,  0, -1]),
    blue:   makeMask([-1,  0,  0,  1]),
    green:  makeMask([ 0,  1,  1,  0]),
    yellow: makeMask([-1,  0, -1,  0])
  };

  function sampleMask(M, lx, ly) {
    const i = Math.round((lx + M.pad) * M.scale);
    const j = Math.round((ly + M.pad) * M.scale);
    if (i < 0 || j < 0 || i >= M.w || j >= M.h) return 0;
    return M.m[j * M.w + i];
  }

  function drawPiece(id, key, ox, oy, oz, shadowTarget) {
    const M = MASKS[key];
    const R = RAMPS[key];
    const minX = ox - M.pad, maxX = ox + PS + M.pad;
    const minY = oy - M.pad, maxY = oy + PS + M.pad;
    const minZ = oz, maxZ = oz + TH;
    // Project 3D bounding box to screen
    const corners = [
      [minX, minY, minZ], [maxX, minY, minZ], [minX, maxY, minZ], [maxX, maxY, minZ],
      [minX, minY, maxZ], [maxX, minY, maxZ], [minX, maxY, maxZ], [maxX, maxY, maxZ]
    ];
    let xa = S, xb = 0, ya = S, yb = 0;
    for (const [cx, cy, cz] of corners) {
      const sx = OX + cx - cy, sy = OY + (cx + cy) * 0.5 - cz;
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    xa = Math.max(2, Math.floor(xa)); xb = Math.min(S - 3, Math.ceil(xb));
    ya = Math.max(2, Math.floor(ya)); yb = Math.min(S - 3, Math.ceil(yb));

    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const idx = y * S + x;

        // First test top surface z = maxZ (s = maxZ)
        const tx = X0 + maxZ - ox;
        const ty = Y0 + maxZ - oy;
        const dvTop = X0 + Y0 + 3 * maxZ;
        if (dvTop > dep[idx] && sampleMask(M, tx, ty)) {
          dep[idx] = dvTop;
          oid[idx] = id;
          // Edge bevel detection on top surface
          const nXm = sampleMask(M, tx - 0.85, ty);
          const nXp = sampleMask(M, tx + 0.85, ty);
          const nYm = sampleMask(M, tx, ty - 0.85);
          const nYp = sampleMask(M, tx, ty + 0.85);
          let sh = 3;
          if (!nXm || !nYm) sh = 4; // bright upper beveled rim
          else if (!nXp || !nYp) sh = 2; // shaded front-right rim
          else {
            // Smooth soft directional shading across top face
            const u = tx / PS, v = ty / PS;
            const light = (1 - u) * 0.4 + v * 0.25 + (1 - v) * 0.2;
            sh = light > 0.58 ? 4 : light > 0.22 ? 3 : 2;
            // Cute diagonal glossy sheen near top corner of each tile
            if (tx >= 2.2 && tx <= 6.2 && ty >= 2.2 && ty <= 5.2 && Math.abs((tx + ty) - 7.5) < 1.3) sh = 4;
          }
          // Shadow cast by floating blue piece onto resting neighbors
          if (shadowTarget && shadowTarget(X0 + maxZ, Y0 + maxZ)) sh = Math.max(0, sh - 2);
          col[idx] = R[sh];
          lin[idx] = R[0];
          continue;
        }

        // March down along ray (decreasing z) to hit vertical cardboard walls!
        for (let z = maxZ - 0.35; z >= minZ; z -= 0.45) {
          const dv = X0 + Y0 + 3 * z;
          if (dv <= dep[idx]) break;
          const lx = X0 + z - ox;
          const ly = Y0 + z - oy;
          if (sampleMask(M, lx, ly)) {
            // Estimate horizontal surface normal
            const gx = sampleMask(M, lx - 0.7, ly) - sampleMask(M, lx + 0.7, ly);
            const gy = sampleMask(M, lx, ly - 0.7) - sampleMask(M, lx, ly + 0.7);
            const gl = Math.hypot(gx, gy) || 1;
            const nx = gx / gl, ny = gy / gl;
            const dot = (nx * LX + ny * LY) / LL;
            const depthK = (z - minZ) / TH;
            let sh = dot > 0.22 ? 2 : dot > -0.25 ? 1 : 0;
            if (depthK < 0.24) sh = 0; // dark lower cardboard base band
            dep[idx] = dv;
            oid[idx] = id;
            col[idx] = R[sh];
            lin[idx] = R[0];
            break;
          }
        }
      }
    }
  }

  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : W;
      if (x - k > 1) buf[y * S + x - k] = cc;
      if (x + k < S - 2) buf[y * S + x + k] = cc;
      if (y - k > 1) buf[(y - k) * S + x] = cc;
      if (y + k < S - 2) buf[(y + k) * S + x] = cc;
    }
  }

  function isoPt(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z]; }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // Blue piece (upper-right in 2:1 iso: +x, -y) animation over 48f
    let offX = 0, offY = 0, liftZ = 0, bump = 0;
    if (f <= 9) {
      const hov = Math.sin(f * Math.PI / 9);
      offX = 3.2; offY = -3.2; liftZ = 8.5 + hov * 1.4;
    } else if (f <= 17) {
      const t = (f - 9) / 8;
      const e = 1 - Math.pow(1 - t, 2.2);
      offX = 3.2 * (1 - e);
      offY = -3.2 * (1 - e);
      liftZ = 8.5 * (1 - e);
    } else if (f <= 20) {
      bump = f === 18 ? -1.0 : 0;
    } else if (f <= 35) {
      liftZ = 0;
    } else if (f <= 44) {
      const t = (f - 35) / 9;
      const e = t * t * (3 - 2 * t);
      offX = 3.2 * e;
      offY = -3.2 * e;
      liftZ = 8.5 * e;
    } else {
      const hov = Math.sin((f - 44) * Math.PI / 6);
      offX = 3.2; offY = -3.2; liftZ = 8.5 - hov * 0.5;
    }

    const gap = (f >= 18 && f <= 35) ? 0.15 : 0.7;
    const bluePos = [gap + offX, -PS - gap + offY, liftZ];
    const hasShadow = liftZ > 0.6;
    const shadowFn = hasShadow
      ? (wx, wy) => sampleMask(MASKS.blue, wx - bluePos[0] + 0.5, wy - bluePos[1] - 0.5)
      : null;

    // Draw all 4 true 3D isometric pieces
    drawPiece(1, "red",    -PS - gap, -PS - gap, bump, shadowFn);
    drawPiece(2, "green",  -PS - gap,  gap,      bump, shadowFn);
    drawPiece(3, "yellow",  gap,       gap,      bump, shadowFn);
    drawPiece(4, "blue",    bluePos[0], bluePos[1], bluePos[2], null);

    // Crisp inner crease lines between pieces
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i]) {
            if (dep[j] > dep[i] + 0.4) { c = lin[j]; break; }
          }
        }
        buf[i] = c;
      }
    }

    // 1px dark outer silhouette outline
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }

    // White snap flash right along the locked blue seam on click!
    if (f === 18 || f === 19) {
      for (let k = 1; k < PS - 1; k += (f === 18 ? 1 : 2)) {
        const p1 = isoPt(0, -k, TH);
        const p2 = isoPt(k, 0, TH);
        buf[Math.round(p1[1]) * S + Math.round(p1[0])] = W;
        buf[Math.round(p2[1]) * S + Math.round(p2[0])] = W;
      }
    }

    // Radiating golden snap ticks at seam corner
    if (f >= 18 && f <= 22) {
      const sp = f - 18;
      const cPt = isoPt(0, 0, TH + 2);
      const d0 = 3 + sp * 2, d1 = d0 + (sp < 3 ? 2 : 1);
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        for (let k = d0; k <= d1; k++) {
          const sx = Math.round(cPt[0] + dx * k), sy = Math.round(cPt[1] + dy * k);
          if (sx > 2 && sy > 2 && sx < S - 3 && sy < S - 3) buf[sy * S + sx] = k === d0 ? W : GL;
        }
      }
    }

    // Sequential celebratory sparkles
    if (f >= 19 && f <= 27) {
      const r = [1, 2, 3, 4, 3, 2, 1, 1, 0][f - 19];
      const p = isoPt(9, -8, TH + 1);
      star(p[0], p[1], r, GL);
    }
    if (f >= 24 && f <= 32) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0][f - 24];
      const p = isoPt(-8, -8, TH + 1);
      star(p[0], p[1], r, W);
    }
    if (f >= 28 && f <= 35) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][f - 28];
      const p = isoPt(8, 8, TH + 1);
      star(p[0], p[1], r, GL);
    }
    if (f >= 2 && f <= 8) {
      const r = [0, 1, 2, 2, 1, 1, 0][f - 2];
      const p = isoPt(bluePos[0] + 8, bluePos[1] + 6, bluePos[2] + TH + 2);
      star(p[0], p[1], r, W);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_jigsaw_puzzle_iso;
},
function(){
const play_pinwheel_rainbow_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 42, OY = 40;
  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), W = hx("#ffffff"), WIND = hx("#d9f2ff");
  const WOOD = ramp("#4a2715", "#734022", "#a66735", "#d49859", "#f2c88d");
  const GOLD = ramp("#7d4c0f", "#b87a1a", "#e6ab2e", "#ffd44d", "#fff5b3");
  const BLADES = [
    ramp("#6b1124", "#a31c31", "#e03a43", "#ff7466", "#ffc2b5"), // Red
    ramp("#782d0a", "#b84b14", "#f0761f", "#ffab47", "#ffe0a3"), // Orange
    ramp("#7a5409", "#ba8814", "#f2c329", "#ffe466", "#fff9bd"), // Yellow
    ramp("#0e422b", "#176e42", "#28ab5b", "#66dc82", "#c2ffcb"), // Green
    ramp("#102959", "#1a4894", "#2c7be3", "#6bbbff", "#c4ebff"), // Blue
    ramp("#341657", "#522587", "#8442cc", "#b980ff", "#e6ccff")  // Purple
  ];

  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.35 ? 1 : 0; }

  // Project 3D point (x, y, z) into 2:1 isometric screen coords
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  function plotTri(a, b, c, id, rmp, doubleFace) {
    const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
    const acx = c[0] - a[0], acy = c[1] - a[1], acz = c[2] - a[2];
    let nx = aby * acz - abz * acy;
    let ny = abz * acx - abx * acz;
    let nz = abx * acy - aby * acx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (doubleFace && (nx + ny + nz) < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const l = (nx * LX + ny * LY + nz * LZ) / LL;
    const cVal = rmp[shade(l)];

    const p0 = iso(a[0], a[1], a[2]);
    const p1 = iso(b[0], b[1], b[2]);
    const p2 = iso(c[0], c[1], c[2]);

    const x0 = Math.max(2, Math.floor(Math.min(p0[0], p1[0], p2[0])));
    const x1 = Math.min(S - 3, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
    const y0 = Math.max(2, Math.floor(Math.min(p0[1], p1[1], p2[1])));
    const y1 = Math.min(S - 3, Math.ceil(Math.max(p0[1], p1[1], p2[1])));
    const denom = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1]);
    if (Math.abs(denom) < 0.001) return;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px0 = x + 0.5, py0 = y + 0.5;
        const w0 = ((p1[1] - p2[1]) * (px0 - p2[0]) + (p2[0] - p1[0]) * (py0 - p2[1])) / denom;
        const w1 = ((p2[1] - p0[1]) * (px0 - p2[0]) + (p0[0] - p2[0]) * (py0 - p2[1])) / denom;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
        const dv = w0 * p0[2] + w1 * p1[2] + w2 * p2[2];
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        dep[i] = dv;
        oid[i] = id;
        // Edge paper fold highlight on curled front tips
        let cc = cVal;
        if (doubleFace && (w1 < 0.09 || w2 < 0.09) && l > 0.25) cc = rmp[Math.min(4, shade(l) + 1)];
        col[i] = cc;
        lin[i] = rmp[0];
      }
    }
  }

  function plotSphere(cx, cy, cz, r, id, rmp) {
    const p = iso(cx, cy, cz);
    const x0 = Math.max(2, Math.floor(p[0] - r * 1.45));
    const x1 = Math.min(S - 3, Math.ceil(p[0] + r * 1.45));
    const y0 = Math.max(2, Math.floor(p[1] - r * 1.3));
    const y1 = Math.min(S - 3, Math.ceil(p[1] + r * 1.3));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ox = X0 - cx, oy = Y0 - cy, oz = -cz;
        const A = 3, B = ox + oy + oz, C = ox * ox + oy * oy + oz * oz - r2;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const nx = (ox + s) / r, ny = (oy + s) / r, nz = (oz + s) / r;
        const sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
        dep[i] = dv; oid[i] = id; col[i] = rmp[sh]; lin[i] = rmp[0];
      }
    }
  }

  function plotStick(x0, y0, z0, z1, rad, id, rmp) {
    const pTop = iso(x0, y0, z1), pBot = iso(x0, y0, z0);
    const xa = Math.max(2, Math.floor(pTop[0] - rad * 1.5 - 1));
    const xb = Math.min(S - 3, Math.ceil(pTop[0] + rad * 1.5 + 1));
    const ya = Math.max(2, Math.floor(pTop[1] - rad - 1));
    const yb = Math.min(S - 3, Math.ceil(pBot[1] + rad + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ux = X0 - x0, uy = Y0 - y0;
        const A = 2, B = ux + uy, C = ux * ux + uy * uy - rad * rad;
        const D = B * B - A * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = Math.max(sa, z0), hi = Math.min(sb, z1);
        if (hi < lo) continue;
        const isCap = sb >= z1 && z1 >= lo;
        const s = isCap ? z1 : sb;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        let nx = 0, ny = 0, nz = 1;
        if (!isCap) { nx = (ux + s) / rad; ny = (uy + s) / rad; nz = 0; }
        let sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
        // Subtle vertical wood grain stripe
        if (!isCap && rmp === WOOD && ((Math.floor(s * 0.5 + nx * 2) % 4) === 0)) sh = Math.max(0, sh - 1);
        dep[i] = dv; oid[i] = id; col[i] = rmp[sh]; lin[i] = rmp[0];
      }
    }
  }

  // Transform a local blade point (u = radial along blade, v = tangent, w = forward +y)
  function bladePt(cx, cy, cz, u, v, w, ca, sa) {
    const lx = u * ca - v * sa;
    const lz = u * sa + v * ca;
    return [cx + lx, cy + w, cz + lz];
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    const swayX = Math.sin(t * Math.PI * 2 / 36) * 0.8;
    const hx0 = swayX, hy0 = 0, hz0 = 10;

    // 1. Upright 3D wooden dowel stick behind pinwheel wheel
    plotStick(hx0, hy0 - 3.6, -24, 13, 2.35, 1, WOOD);
    plotSphere(hx0, hy0 - 3.6, -24.5, 2.4, 1, WOOD);
    // Brass ferrule collar near hub height
    plotStick(hx0, hy0 - 3.6, -4.5, -1.0, 2.85, 2, GOLD);
    // Horizontal axle pin connecting stick to wheel hub
    for (let w = -3.0; w <= 4.2; w += 1.4) {
      plotSphere(hx0, hy0 + w, hz0, 1.5, 3, GOLD);
    }

    // 2. Six 3D folded origami rainbow blades spinning continuously!
    const baseAng = t * Math.PI * 2 / N;
    for (let b = 0; b < 6; b++) {
      const ang = baseAng + b * (Math.PI * 2 / 6);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const rmp = BLADES[b];
      const P = (u, v, w) => bladePt(hx0, hy0 + 0.5, hz0, u, v, w, ca, sa);

      // Outer flat folded back wing (slightly swept behind hub plane)
      const b0 = P(0.8, 0, -0.6);
      const b1 = P(11.5, -12.0, -1.8);
      const b2 = P(21.5, -5.0, -2.5);
      const b3 = P(17.5, 4.0, -0.5);
      plotTri(b0, b1, b2, 10 + b * 2, rmp, true);
      plotTri(b0, b2, b3, 10 + b * 2, rmp, true);

      // Curled forward origami cone flap folded back toward center axle pin!
      const f0 = P(0.4, 0.2, 3.2);
      const f1 = P(17.2, 3.8, -0.2);
      const f2 = P(19.0, -0.8, 2.8);
      const f3 = P(11.2, -4.2, 4.8);
      const f4 = P(4.2, -2.4, 3.6);
      plotTri(f0, f1, f2, 11 + b * 2, rmp, true);
      plotTri(f0, f2, f3, 11 + b * 2, rmp, true);
      plotTri(f0, f3, f4, 11 + b * 2, rmp, true);
    }

    // 3. Gleaming round golden hub pin centered proudly on front!
    plotSphere(hx0, hy0 + 4.4, hz0, 3.3, 30, GOLD);

    // Inner crease outlines separating blades & stick
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.1) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    // Crisp 1px outer silhouette outline
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }

    // Delicate white-blue breeze wind streaks gliding softly past pinwheel
    for (let s = 0; s < 2; s++) {
      const cy = s === 0 ? 15 : 44;
      const sx0 = 8 + ((t * 2 + s * 22) % 52);
      for (let k = 0; k < 5; k++) {
        const wx = sx0 + k;
        if (wx > 3 && wx < S - 4 && !buf[cy * S + wx]) buf[cy * S + wx] = k === 0 ? WIND : W;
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
return play_pinwheel_rainbow_iso;
},
function(){
const med_penlight_doc_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 39, OY = 46;
  const LX = -0.32, LY = 0.45, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#1e1b2e"), W = hx("#ffffff"), GL = hx("#fff2a8");
  const SLV = ramp("#3b445c", "#5f6c8a", "#8f9dba", "#c2cde3", "#edf2fc");
  const BLU = ramp("#143963", "#1e5d9e", "#3489d9", "#6bc0fa", "#c2e7ff");
  const LT0 = hx("#8ab8e6"), LT1 = hx("#b7daf7"), LT2 = hx("#dcf0ff"), LT3 = hx("#f2f9ff"), LT4 = hx("#fffbe6");

  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }

  // 3D axis along X (tail at x=-24 -> lens tip at x=+14), pitched nicely upward & slightly right in iso!
  function rotMat(pitch, yaw) {
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    return [
      cy * cp, -sy, cy * sp,
      sy * cp,  cy, sy * sp,
      -sp,      0,  cp
    ];
  }
  const BASE_M = rotMat(0.28, -0.32); // points upper-right in 2:1 iso!

  function toW(x, y, z) {
    const m = BASE_M;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function scr(x, y, z) {
    const w = toW(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }

  function addCylX(x0, x1, r0, r1, id, mat, pat) {
    const m = BASE_M;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const kk = (r1 - r0) / Math.max(0.01, x1 - x0);
    const c = toW((x0 + x1) * 0.5, 0, 0);
    const br = Math.hypot(Math.max(r0, r1), (x1 - x0) * 0.5);
    const bx = OX + c[0] - c[1], by = OY + (c[0] + c[1]) * 0.5 - c[2];
    const xa = Math.max(2, Math.floor(bx - br * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(bx + br * 1.48 + 1));
    const ya = Math.max(2, Math.floor(by - br * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(by + br * 1.32 + 1));

    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ox = m[0] * X0 + m[3] * Y0;
        const oy = m[1] * X0 + m[4] * Y0;
        const oz = m[2] * X0 + m[5] * Y0;
        const w0 = r0 + kk * (ox - x0);
        const A = dy * dy + dz * dz - kk * kk * dx * dx;
        const B = oy * dy + oz * dz - kk * dx * w0;
        const C = oy * oy + oz * oz - w0 * w0;
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        let xA = (x0 - ox) / dx, xB = (x1 - ox) / dx;
        if (xA > xB) { const tmp = xA; xA = xB; xB = tmp; }
        const lo = sa > xA ? sa : xA;
        let s, lnx, lny, lnz;
        if (sb >= xB) {
          if (xB < lo) continue;
          s = xB; lnx = dx > 0 ? 1 : -1; lny = 0; lnz = 0;
        } else {
          if (sb < lo) continue;
          s = sb;
          const hy = oy + s * dy, hz = oz + s * dz, rr = r0 + kk * (ox + s * dx - x0);
          const l = Math.hypot(-kk * rr, hy, hz) || 1;
          lnx = -kk * rr / l; lny = hy / l; lnz = hz / l;
        }
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const nx = m[0] * lnx + m[1] * lny + m[2] * lnz;
        const ny = m[3] * lnx + m[4] * lny + m[5] * lnz;
        const nz = m[6] * lnx + m[7] * lny + m[8] * lnz;
        const lx = ox + s * dx, ly = oy + s * dy, lz = oz + s * dz;
        const rmp = pat ? pat(lx, ly, lz, lnx) : mat;
        let sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
        if (pat && rmp === W) { dep[i] = dv; oid[i] = id; col[i] = W; lin[i] = LT0; continue; }
        dep[i] = dv; oid[i] = id; col[i] = rmp[sh]; lin[i] = rmp[0];
      }
    }
  }

  function addBoxLocal(cx, cy, cz, a, b, c, id, mat) {
    const m = BASE_M;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    const wc = toW(cx, cy, cz), br = Math.hypot(a, b, c);
    const bx = OX + wc[0] - wc[1], by = OY + (wc[0] + wc[1]) * 0.5 - wc[2];
    const xa = Math.max(2, Math.floor(bx - br * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(bx + br * 1.48 + 1));
    const ya = Math.max(2, Math.floor(by - br * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(by + br * 1.32 + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ox = m[0] * X0 + m[3] * Y0, oy = m[1] * X0 + m[4] * Y0, oz = m[2] * X0 + m[5] * Y0;
        let lo = -1e9, hi = 1e9, bi = -1;
        for (let k = 0; k < 24; k += 4) {
          const den = pl[k] * dx + pl[k + 1] * dy + pl[k + 2] * dz;
          const num = pl[k + 3] - (pl[k] * ox + pl[k + 1] * oy + pl[k + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = k; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) { hi = -1; lo = 1; break; }
          if (hi < lo) break;
        }
        if (hi < lo || bi < 0) continue;
        const dv = X0 + Y0 + 3 * hi;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const lnx = pl[bi], lny = pl[bi + 1], lnz = pl[bi + 2];
        const nx = m[0] * lnx + m[1] * lny + m[2] * lnz;
        const ny = m[3] * lnx + m[4] * lny + m[5] * lnz;
        const nz = m[6] * lnx + m[7] * lny + m[8] * lnz;
        dep[i] = dv; oid[i] = id; col[i] = mat[shade((nx * LX + ny * LY + nz * LZ) / LL)]; lin[i] = mat[0];
      }
    }
  }

  function addLightCone(xStart, beamLen, power) {
    const m = BASE_M;
    const coneBuf = new Uint32Array(len);
    const tipSc = scr(xStart + beamLen, 0, 0);
    void tipSc;
    for (let y = 3; y < S - 3; y++) {
      for (let x = 22; x < S - 3; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        // Intersect ray with plane passing near x-axis: find nearest distance to local x-axis!
        const ox = m[0] * X0 + m[3] * Y0, oy = m[1] * X0 + m[4] * Y0, oz = m[2] * X0 + m[5] * Y0;
        const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
        // Closest approach in YZ plane: minimize (oy + s*dy)^2 + (oz + s*dz)^2
        const denom = dy * dy + dz * dz || 1;
        const s = -(oy * dy + oz * dz) / denom;
        const lx = ox + s * dx;
        const dist = Math.hypot(oy + s * dy, oz + s * dz);
        const ds = lx - xStart;
        if (ds < 0 || ds > beamLen) continue;
        const maxR = 4.6 + ds * 0.44;
        if (dist > maxR) continue;
        const rFrac = dist / maxR;
        const lFrac = ds / beamLen;
        if (lFrac > 0.85 && bd(x, y) > (1 - lFrac) / 0.15 * 1.15) continue;
        if (rFrac > 0.82 && bd(x, y) > (1 - rFrac) / 0.18 * 1.15) continue;
        const intensity = power * (1 - lFrac * 0.72) * (1 - rFrac * 0.62) + (bd(x, y) - 0.5) * 0.18;
        let c = LT1;
        if (intensity > 0.66) c = W;
        else if (intensity > 0.50) c = LT4;
        else if (intensity > 0.34) c = LT3;
        else if (intensity > 0.20) c = LT2;
        else if (intensity > 0.08) c = LT1;
        else c = LT0;
        coneBuf[y * S + x] = c;
      }
    }
    // Delicate pale-blue halo rim around the light cone so it reads brightly on white backgrounds
    for (let y = 3; y < S - 3; y++) {
      for (let x = 22; x < S - 3; x++) {
        const i = y * S + x;
        if (coneBuf[i]) buf[i] = coneBuf[i];
        else if (coneBuf[i - 1] || coneBuf[i + 1] || coneBuf[i - S] || coneBuf[i + S]) buf[i] = LT0;
      }
    }
  }

  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : W;
      if (x - k > 2) buf[y * S + x - k] = cc;
      if (x + k < S - 3) buf[y * S + x + k] = cc;
      if (y - k > 2) buf[(y - k) * S + x] = cc;
      if (y + k < S - 3) buf[(y + k) * S + x] = cc;
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    let power = 0.78, btnPush = 0;
    if (t < 8) {
      power = 0.68 + 0.12 * Math.sin(t * Math.PI / 8);
      if (t >= 6) btnPush = 1.6;
    } else if (t < 16) {
      power = 0.80 + 0.25 * Math.sin((t - 8) / 8 * Math.PI * 0.65);
      btnPush = 1.2;
    } else if (t < 28) {
      power = 0.90 + 0.10 * Math.sin((t - 16) * Math.PI * 2 / 12);
    } else {
      power = 0.90 - 0.22 * ((t - 28) / 8);
    }

    // 1. Soft light cone radiating in 3D from lens tip (x = 9.5)
    addLightCone(9.5, 20 + Math.round(power * 6), power);

    // 2. Slim 3D metallic medical penlight
    const sheenX = -21 + (t / N) * 28;
    // Blue tail click button
    addCylX(-25.5 + btnPush, -21.0, 2.7, 2.7, 1, BLU);
    // Silver barrel with blue ring, cross mark, knurled grip, traveling sheen
    addCylX(-21.0, 5.2, 4.4, 4.4, 2, SLV, (x, y, z, lnx) => {
      if (x >= -16.5 && x <= -13.8) return BLU;
      if (x >= -10.5 && x <= -5.2 && y > 2.0 && Math.abs(z) < 2.2) {
        const dx = Math.abs(x + 7.85);
        if ((dx < 0.75 && Math.abs(z) < 1.9) || (dx < 1.9 && Math.abs(z) < 0.75)) return BLU;
      }
      if (x >= -2.5 && x <= 2.2 && ((Math.floor(x * 1.1) & 1) === 0)) return SLV;
      if (Math.abs(x - sheenX) < 1.2 && z > 2.5 && lnx < 0.3) return W;
      return SLV;
    });
    // Tapered chrome head bezel & glowing LED lens cap
    addCylX(5.2, 9.6, 4.7, 5.9, 3, SLV);
    addCylX(9.4, 10.6, 4.9, 4.2, 4, [LT2, LT3, LT4, W, W]);
    // Pocket clip on top-back edge of barrel
    addBoxLocal(-17.8, 0, 5.4, 1.3, 1.0, 1.6, 5, SLV);
    addBoxLocal(-10.5, 0, 6.8, 8.6, 1.0, 0.75, 5, SLV);
    addBoxLocal(-2.2, 0, 6.2, 1.2, 1.1, 1.1, 5, SLV);

    // Composite penlight over light cone with crisp dark outline
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.2) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    // Animated sparkle motes inside light cone
    if (t >= 8 && t <= 16) {
      const r = [1, 2, 3, 3, 2, 2, 1, 1, 0][t - 8];
      const sp = scr(13, 0, 1);
      star(sp[0], sp[1], r, GL);
    }
    const m1 = scr(14 + ((t * 0.9) % 16), 2, 3);
    star(m1[0], m1[1], (t % 12 < 3) ? 1 : 0, LT4);
    if (t >= 20 && t <= 26) {
      const r = [0, 1, 2, 2, 1, 0, 0][t - 20];
      const m2 = scr(25, -2, 2);
      star(m2[0], m2[1], r, GL);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return med_penlight_doc_iso;
},
function(){
const med_medicine_bag_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 40, OY = 56;
  const LX = -0.25, LY = 0.50, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#231c2e"), W = hx("#ffffff"), GL = hx("#fff39e");
  const PPR = ramp("#7b88a8", "#a4b2cf", "#cdd6e8", "#e8eef7", "#ffffff");
  const INN = ramp("#4a5773", "#647391", "#8190b0", "#a2b1cf", "#c7d4eb");
  const GRN = ramp("#0f5439", "#198553", "#2db86c", "#6ee093", "#c9ffd8");
  const FIL = ramp("#4e5a73", "#7d8ba8", "#a8b5cf", "#d2dbed", "#f5f8ff");
  const PIL = ramp("#8f9cb8", "#bac5db", "#e1e8f5", "#f5f8ff", "#ffffff");

  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let curM = null, curT = null;
  function toW(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = toW(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function setRot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }

  function addBox(cx, cy, cz, a, b, c, id, mat, pat) {
    const M = curM, T = curT;
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    const wc = toW(cx, cy, cz), br = Math.hypot(a, b, c);
    const bx = OX + wc[0] - wc[1], by = OY + (wc[0] + wc[1]) * 0.5 - wc[2];
    const xa = Math.max(2, Math.floor(bx - br * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(bx + br * 1.48 + 1));
    const ya = Math.max(2, Math.floor(by - br * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(by + br * 1.32 + 1));

    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
        if (M) {
          const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
          ox = M[0] * ax + M[3] * ay + M[6] * az;
          oy = M[1] * ax + M[4] * ay + M[7] * az;
          oz = M[2] * ax + M[5] * ay + M[8] * az;
          dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
        }
        let lo = -1e9, hi = 1e9, bi = -1;
        for (let k = 0; k < 24; k += 4) {
          const den = pl[k] * dx + pl[k + 1] * dy + pl[k + 2] * dz;
          const num = pl[k + 3] - (pl[k] * ox + pl[k + 1] * oy + pl[k + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = k; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) { hi = -1; lo = 1; break; }
          if (hi < lo) break;
        }
        if (hi < lo || bi < 0) continue;
        const dv = X0 + Y0 + 3 * hi;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const lnx = pl[bi], lny = pl[bi + 1], lnz = pl[bi + 2];
        const nx = M ? M[0] * lnx + M[1] * lny + M[2] * lnz : lnx;
        const ny = M ? M[3] * lnx + M[4] * lny + M[5] * lnz : lny;
        const nz = M ? M[6] * lnx + M[7] * lny + M[8] * lnz : lnz;
        const lx = ox + hi * dx, ly = oy + hi * dy, lz = oz + hi * dz;
        const rmp = pat ? pat(lx, ly, lz, lnx, lny, lnz) : mat;
        if (!rmp) continue;
        dep[i] = dv; oid[i] = id;
        let sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
        if (rmp === W) { col[i] = W; lin[i] = GRN[0]; continue; }
        if (rmp === GRN && lny > 0.5 && (tCrossGleam(lx, lz))) sh = 4;
        col[i] = rmp[sh]; lin[i] = rmp[0];
      }
    }
  }

  function addEll(cx, cy, cz, rx, ry, rz, id, mat) {
    const M = curM, T = curT;
    const wc = toW(cx, cy, cz), br = Math.max(rx, ry, rz);
    const bx = OX + wc[0] - wc[1], by = OY + (wc[0] + wc[1]) * 0.5 - wc[2];
    const xa = Math.max(2, Math.floor(bx - br * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(bx + br * 1.48 + 1));
    const ya = Math.max(2, Math.floor(by - br * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(by + br * 1.32 + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
        if (M) {
          const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
          ox = M[0] * ax + M[3] * ay + M[6] * az;
          oy = M[1] * ax + M[4] * ay + M[7] * az;
          oz = M[2] * ax + M[5] * ay + M[8] * az;
          dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
        }
        const ux = (ox - cx) / rx, uy = (oy - cy) / ry, uz = (oz - cz) / rz;
        const ex = dx / rx, ey = dy / ry, ez = dz / rz;
        const A = ex * ex + ey * ey + ez * ez, B = ux * ex + uy * ey + uz * ez;
        const C = ux * ux + uy * uy + uz * uz - 1, D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const nx0 = (ux + s * ex) / rx, ny0 = (uy + s * ey) / ry, nz0 = (uz + s * ez) / rz;
        const l = Math.hypot(nx0, ny0, nz0) || 1;
        const lnx = nx0 / l, lny = ny0 / l, lnz = nz0 / l;
        const nx = M ? M[0] * lnx + M[1] * lny + M[2] * lnz : lnx;
        const ny = M ? M[3] * lnx + M[4] * lny + M[5] * lnz : lny;
        const nz = M ? M[6] * lnx + M[7] * lny + M[8] * lnz : lnz;
        dep[i] = dv; oid[i] = id;
        col[i] = mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = mat[0];
      }
    }
  }

  let gleamBand = -99;
  function tCrossGleam(x, z) { return Math.abs((x + z) - gleamBand) < 1.6; }

  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : W;
      if (x - k > 2) buf[y * S + x - k] = cc;
      if (x + k < S - 3) buf[y * S + x + k] = cc;
      if (y - k > 2) buf[(y - k) * S + x] = cc;
      if (y + k < S - 3) buf[(y + k) * S + x] = cc;
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    const sway = Math.sin(t * Math.PI * 2 / N) * 0.055;
    const pillBob = Math.sin(t * Math.PI * 2 / 24) * 1.2;
    gleamBand = 6 + ((t % 36) / 36) * 28;
    const bagM = mul(Ry(sway), Rz(sway * 0.35));

    // 1. Hollow open white pharmacy paper bag (bottom + 4 walls!)
    setRot(bagM, [0, 0, 0]);
    const W2 = 15.5, D2 = 8.2, H = 37.0;
    const frontPat = (x, y, z, lnx, lny, lnz) => {
      if (lnz > 0.5) return PPR;
      if (lnx > 0.5) {
        // Right side gusset vertical crease fold!
        if (Math.abs(y) < 1.0 && z < H - 2) return INN;
        if (z < 2.2) return INN;
        return PPR;
      }
      if (lny > 0.5) {
        // Crisp mint-green top & bottom horizontal accent stripes (ZERO text)
        if (z > 31.8 && z < 33.8) return GRN;
        if (z > 3.2 && z < 6.0) return GRN;
        // Subtle blank note line accents beneath cross
        if (Math.abs(z - 11.2) < 0.55 && Math.abs(x) < 10.5) return INN;
        if (Math.abs(z - 8.8) < 0.55 && Math.abs(x) < 10.5) return INN;
        // Crisp white folded lip highlight near rim
        if (z > 35.6) return W;
        return PPR;
      }
      return INN;
    };
    // Lower solid interior bottom
    addBox(0, 0, 12.0, W2, D2, 12.0, 1, PPR, frontPat);
    // Front wall (+y)
    addBox(0, D2 - 1.2, 29.0, W2, 1.2, 8.0, 1, PPR, frontPat);
    // Back wall (-y, slightly taller for charming open paper bag lip!)
    addBox(0, -D2 + 1.2, 29.8, W2, 1.2, 8.8, 1, PPR, frontPat);
    // Left wall (-x)
    addBox(-W2 + 1.2, 0, 29.0, 1.2, D2, 8.0, 1, PPR, frontPat);
    // Right wall (+x)
    addBox(W2 - 1.2, 0, 29.0, 1.2, D2, 8.0, 1, PPR, frontPat);

    // 2. Raised 3D emerald-green medical cross emblem on front face (+y)
    addBox(0, D2 + 0.55, 21.5, 2.7, 0.7, 6.7, 2, GRN);
    addBox(0, D2 + 0.55, 21.5, 6.7, 0.7, 2.7, 2, GRN);

    // 3. Silver foil blister tablet sheet peeking proudly out of the open top mouth!
    const sheetM = mul(bagM, mul(Rx(-0.18), Rz(0.14)));
    setRot(sheetM, [0, 0, 32], [1, 0, pillBob]);
    addBox(0, 0, 41.0, 9.8, 1.0, 10.0, 3, FIL, (x, y, z) => {
      const band = ((x - z * 0.7 + t * 0.8) % 12 + 12) % 12;
      if (band < 1.5 && y > 0.2) return W;
      return FIL;
    });
    // Domed white glossy blister tablets inside sheet pockets
    for (const [px0, pz0] of [[-4.4, 44.5], [4.4, 44.5], [-4.4, 37.8], [4.4, 37.8]]) {
      addEll(px0, 1.4, pz0, 2.8, 1.7, 2.8, 4, PIL);
    }

    // Inner crease outlines & 1px outer silhouette
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    // Crisp star sparkles on green cross & blister foil
    setRot(bagM, [0, 0, 0]);
    if (t >= 10 && t <= 18) {
      const r = [1, 2, 3, 3, 2, 1, 1, 0, 0][t - 10];
      const sp = scr(5, D2 + 1.5, 25);
      star(sp[0], sp[1], r, GRN[4]);
    }
    setRot(sheetM, [0, 0, 32], [1, 0, pillBob]);
    if (t >= 28 && t <= 35) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][t - 28];
      const sp = scr(6.5, 2, 47.5);
      star(sp[0], sp[1], r, W);
    }
    setRot(bagM, [0, 0, 0]);
    if (t >= 2 && t <= 8) {
      const r = [0, 1, 2, 1, 1, 0, 0][t - 2];
      const sp = scr(-10, D2 + 1.5, 22);
      star(sp[0], sp[1], r, GL);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return med_medicine_bag_iso;
},
function(){
const med_pill_organizer_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 40, OY = 56;
  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#1e1b2e"), W = hx("#ffffff"), GL = hx("#fff299");
  const BLU = ramp("#1a4270", "#296aa8", "#459ad9", "#7ec7f5", "#c8ebff");
  const WHT = ramp("#8b98b5", "#b2bfd6", "#d8e2f2", "#eef3fa", "#ffffff");
  const RED = ramp("#7a1529", "#bd2438", "#eb464e", "#ff8478", "#ffc7bf");
  const YEL = ramp("#8c5e10", "#c9921c", "#f0be30", "#ffe066", "#fff7bd");
  const GRN = ramp("#115438", "#1e8756", "#38bf78", "#80e6a3", "#ccffda");
  const PNK = ramp("#8f2c5d", "#c7427e", "#eb6ea3", "#ffa8cc", "#ffe0ec");

  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let curM = null, curT = null;
  function toW(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = toW(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function setRot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }

  function addBox(cx, cy, cz, a, b, c, id, mat, pat) {
    const M = curM, T = curT;
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    const wc = toW(cx, cy, cz), br = Math.hypot(a, b, c);
    const bx = OX + wc[0] - wc[1], by = OY + (wc[0] + wc[1]) * 0.5 - wc[2];
    const xa = Math.max(2, Math.floor(bx - br * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(bx + br * 1.48 + 1));
    const ya = Math.max(2, Math.floor(by - br * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(by + br * 1.32 + 1));

    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
        if (M) {
          const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
          ox = M[0] * ax + M[3] * ay + M[6] * az;
          oy = M[1] * ax + M[4] * ay + M[7] * az;
          oz = M[2] * ax + M[5] * ay + M[8] * az;
          dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
        }
        let lo = -1e9, hi = 1e9, bi = -1;
        for (let k = 0; k < 24; k += 4) {
          const den = pl[k] * dx + pl[k + 1] * dy + pl[k + 2] * dz;
          const num = pl[k + 3] - (pl[k] * ox + pl[k + 1] * oy + pl[k + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = k; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) { hi = -1; lo = 1; break; }
          if (hi < lo) break;
        }
        if (hi < lo || bi < 0) continue;
        const dv = X0 + Y0 + 3 * hi;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const lnx = pl[bi], lny = pl[bi + 1], lnz = pl[bi + 2];
        const nx = M ? M[0] * lnx + M[1] * lny + M[2] * lnz : lnx;
        const ny = M ? M[3] * lnx + M[4] * lny + M[5] * lnz : lny;
        const nz = M ? M[6] * lnx + M[7] * lny + M[8] * lnz : lnz;
        const lx = ox + hi * dx, ly = oy + hi * dy, lz = oz + hi * dz;
        const rmp = pat ? pat(lx, ly, lz, lnx, lny, lnz) : mat;
        if (!rmp) continue;
        dep[i] = dv; oid[i] = id;
        let sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
        if (rmp === W) { col[i] = W; lin[i] = BLU[0]; continue; }
        col[i] = rmp[sh]; lin[i] = rmp[0];
      }
    }
  }

  function addEll(cx, cy, cz, rx, ry, rz, id, mat) {
    const M = curM, T = curT;
    const wc = toW(cx, cy, cz), br = Math.max(rx, ry, rz);
    const bx = OX + wc[0] - wc[1], by = OY + (wc[0] + wc[1]) * 0.5 - wc[2];
    const xa = Math.max(2, Math.floor(bx - br * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(bx + br * 1.48 + 1));
    const ya = Math.max(2, Math.floor(by - br * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(by + br * 1.32 + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
        if (M) {
          const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
          ox = M[0] * ax + M[3] * ay + M[6] * az;
          oy = M[1] * ax + M[4] * ay + M[7] * az;
          oz = M[2] * ax + M[5] * ay + M[8] * az;
          dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
        }
        const ux = (ox - cx) / rx, uy = (oy - cy) / ry, uz = (oz - cz) / rz;
        const ex = dx / rx, ey = dy / ry, ez = dz / rz;
        const A = ex * ex + ey * ey + ez * ez, B = ux * ex + uy * ey + uz * ez;
        const C = ux * ux + uy * uy + uz * uz - 1, D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const nx0 = (ux + s * ex) / rx, ny0 = (uy + s * ey) / ry, nz0 = (uz + s * ez) / rz;
        const l = Math.hypot(nx0, ny0, nz0) || 1;
        const lnx = nx0 / l, lny = ny0 / l, lnz = nz0 / l;
        const nx = M ? M[0] * lnx + M[1] * lny + M[2] * lnz : lnx;
        const ny = M ? M[3] * lnx + M[4] * lny + M[5] * lnz : lny;
        const nz = M ? M[6] * lnx + M[7] * lny + M[8] * lnz : lnz;
        dep[i] = dv; oid[i] = id;
        col[i] = mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = mat[0];
      }
    }
  }

  function addCapsuleX(cx, cy, cz, halfLen, r, id, rL, rR) {
    const M = curM, T = curT;
    const wc = toW(cx, cy, cz), br = halfLen + r;
    const bx = OX + wc[0] - wc[1], by = OY + (wc[0] + wc[1]) * 0.5 - wc[2];
    const xa = Math.max(2, Math.floor(bx - br * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(bx + br * 1.48 + 1));
    const ya = Math.max(2, Math.floor(by - br * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(by + br * 1.32 + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
        if (M) {
          const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
          ox = M[0] * ax + M[3] * ay + M[6] * az;
          oy = M[1] * ax + M[4] * ay + M[7] * az;
          oz = M[2] * ax + M[5] * ay + M[8] * az;
          dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
        }
        // Check capsule made of cylinder [-halfLen..halfLen] + 2 end spheres
        let bestS = -1e9, bnx = 0, bny = 0, bnz = 0, blx = 0;
        const uy = oy - cy, uz = oz - cz;
        const A = dy * dy + dz * dz, B = uy * dy + uz * dz, C = uy * uy + uz * uz - r * r;
        const D = B * B - A * C;
        if (D >= 0 && A > 1e-9) {
          const s = (-B + Math.sqrt(D)) / A;
          const hx0 = ox + s * dx - cx;
          if (hx0 >= -halfLen && hx0 <= halfLen) {
            bestS = s; blx = hx0;
            bnx = 0; bny = (uy + s * dy) / r; bnz = (uz + s * dz) / r;
          }
        }
        for (const endX of [-halfLen, halfLen]) {
          const ex = ox - (cx + endX);
          const SA = dx * dx + dy * dy + dz * dz;
          const SB = ex * dx + uy * dy + uz * dz;
          const SC = ex * ex + uy * uy + uz * uz - r * r;
          const SD = SB * SB - SA * SC;
          if (SD >= 0) {
            const s = (-SB + Math.sqrt(SD)) / SA;
            if (s > bestS) {
              bestS = s; blx = ox + s * dx - cx;
              bnx = (ex + s * dx) / r; bny = (uy + s * dy) / r; bnz = (uz + s * dz) / r;
            }
          }
        }
        if (bestS < -1e8) continue;
        const dv = X0 + Y0 + 3 * bestS;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const nx = M ? M[0] * bnx + M[1] * bny + M[2] * bnz : bnx;
        const ny = M ? M[3] * bnx + M[4] * bny + M[5] * bnz : bny;
        const nz = M ? M[6] * bnx + M[7] * bny + M[8] * bnz : bnz;
        const rmp = blx < 0 ? rL : rR;
        let sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
        if (Math.abs(blx) < 0.35) sh = 0;
        dep[i] = dv; oid[i] = id; col[i] = rmp[sh]; lin[i] = rmp[0];
      }
    }
  }

  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : W;
      if (x - k > 2) buf[y * S + x - k] = cc;
      if (x + k < S - 3) buf[y * S + x + k] = cc;
      if (y - k > 2) buf[(y - k) * S + x] = cc;
      if (y + k < S - 3) buf[(y + k) * S + x] = cc;
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    const sheen = -24 + (t / N) * 54;
    const lidAng = 1.98 + Math.sin(t * Math.PI * 2 / 24) * 0.14;
    curM = null; curT = null;

    // 4-compartment pill organizer along X axis (4 * 11 = 44 wide, 16 deep, 13 tall)
    const SW = 10.6, X0 = -21.2, DY = 8.4, H = 12.2;
    const dotCols = [WHT, RED, GRN, YEL];

    // Base frosted translucent blue body floor + outer walls
    const bodyPat = (x, y, z, lnx, lny, lnz) => {
      const rel = x - X0;
      const si = Math.max(0, Math.min(3, Math.floor(rel / SW)));
      const inX = rel - si * SW;
      // Internal white divider ribs visible through translucent walls
      if (lny > 0.5) {
        if (inX < 1.1 || inX > SW - 1.1) return WHT;
        // Round colored day dot marker (ZERO text!)
        if (Math.hypot(inX - SW * 0.5, z - 2.6) < 1.3) return dotCols[si];
        // Faint translucent pill silhouettes seen inside closed compartments
        if (si === 0 && Math.hypot(inX - SW * 0.5, z - 6.8) < 2.2) return WHT;
        if (si === 2 && Math.hypot(inX - SW * 0.5, z - 6.5) < 2.3) return GRN;
        if (si === 3 && Math.hypot(inX - SW * 0.5, z - 6.8) < 2.3) return YEL;
        if (Math.abs((x - z * 0.8) - sheen) < 1.6) return W;
        return BLU;
      }
      return BLU;
    };
    // Bottom deck
    addBox(0, 0, 1.8, 21.4, DY, 1.8, 1, BLU, bodyPat);
    // Front wall, Back wall, Left wall, Right wall
    addBox(0, DY - 0.9, H * 0.5, 21.4, 0.9, H * 0.5, 1, BLU, bodyPat);
    addBox(0, -DY + 0.9, H * 0.5, 21.4, 0.9, H * 0.5, 1, BLU);
    addBox(-20.5, 0, H * 0.5, 0.9, DY, H * 0.5, 1, BLU);
    addBox(20.5, 0, H * 0.5, 0.9, DY, H * 0.5, 1, BLU);
    // Three white internal divider walls separating the 4 compartments
    for (let d = 1; d <= 3; d++) {
      addBox(X0 + d * SW, 0, H * 0.5, 0.85, DY - 0.9, H * 0.5 - 0.2, 2, WHT);
    }

    // Closed frosted snap lids on compartments 0, 2, 3!
    const topLids = [
      [0, WHT],
      [2, PNK],
      [3, YEL]
    ];
    for (const [si, innerPill] of topLids) {
      const cx = X0 + (si + 0.5) * SW;
      addBox(cx, 0, H + 1.0, SW * 0.48, DY + 0.15, 1.05, 10 + si, BLU, (x, y, z, lnx, lny, lnz) => {
        if (lnz > 0.5) {
          if (Math.abs((x + y) - sheen * 0.8) < 1.8) return W;
          if (Math.hypot(x - cx, y) < 2.9) return innerPill;
        }
        return BLU;
      });
      // Snap lip tab on front edge (+y)
      addBox(cx, DY + 0.65, H + 0.2, 2.3, 0.7, 0.9, 10 + si, BLU);
    }

    // Open Compartment #1 (si=1): bright white interior tray holding real glossy pills!
    const s1cx = X0 + 1.5 * SW;
    addBox(s1cx, 0, 4.2, SW * 0.44, DY - 1.2, 0.6, 3, WHT);
    // Small white tablet & sunny yellow tablet resting inside open tray
    addEll(s1cx - 2.2, 2.0, 9.8, 2.4, 2.4, 1.5, 20, WHT);
    addEll(s1cx + 1.6, -2.2, 10.6, 2.4, 2.4, 1.5, 21, YEL);
    // Prominent glossy red & white capsule leaning proudly UP out of open compartment!
    const capM = mul(Rz(-0.4), Ry(-0.62));
    setRot(capM, [s1cx, 0, 12.8]);
    addCapsuleX(s1cx, 0.6, 13.6, 2.8, 2.45, 22, RED, WHT);
    curM = null; curT = null;

    // Hinged translucent blue lid for compartment #1 flipped wide OPEN upward & backward!
    const hingeM = Rx(lidAng);
    setRot(hingeM, [s1cx, -DY, H + 1.0]);
    addBox(s1cx, -0.5, H + 1.8, SW * 0.48, DY, 0.95, 30, BLU, (x, y, z, lnx, lny, lnz) => {
      if (Math.abs((x - y) - sheen * 0.6) < 2.0) return W;
      return BLU;
    });
    // Snap latch tab on far edge of open lid
    addBox(s1cx, DY - 0.1, H + 1.8, 2.2, 0.85, 0.95, 30, BLU);
    curM = null; curT = null;
    // Twin rear hinge knuckles
    addBox(s1cx - 3.0, -DY - 0.3, H + 0.8, 1.1, 0.9, 0.9, 31, BLU);
    addBox(s1cx + 3.0, -DY - 0.3, H + 0.8, 1.1, 0.9, 0.9, 31, BLU);

    // Inner crease outlines & 1px dark outer silhouette
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    // Crisp twinkling stars over the red-white capsule and open lid
    if (t >= 6 && t <= 14) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0][t - 6];
      const sp = scr(s1cx + 2, 1, 19);
      star(sp[0], sp[1], r, GL);
    }
    if (t >= 22 && t <= 30) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][t - 22];
      setRot(hingeM, [s1cx, -DY, H + 1.0]);
      const sp = scr(s1cx - 3, 4, H + 2.8);
      curM = null; curT = null;
      star(sp[0], sp[1], r, W);
    }
    if (t >= 35 && t <= 42) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][t - 35];
      const sp = scr(X0 + 3.5 * SW, 2, H + 2.8);
      star(sp[0], sp[1], r, W);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return med_pill_organizer_iso;
},
function(){
const med_cooling_patch_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 40, OY = 46;
  const LX = -0.25, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#1e2336"), W = hx("#ffffff");
  const FILM = ramp("#7d8eab", "#a8b6cf", "#ced9eb", "#edf2fa", "#ffffff");
  const GEL  = ramp("#185787", "#2682ba", "#4db8ed", "#8ce0ff", "#e0f7ff");
  const C1   = hx("#8ee3ff"), C2 = hx("#d9f7ff");

  function shade(l) { return l > 0.88 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  function plotSample(x, y, z, id, c, edgeCol) {
    const p = iso(x, y, z);
    const xi = Math.round(p[0]), yi = Math.round(p[1]);
    if (xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (p[2] > dep[i]) {
      dep[i] = p[2]; oid[i] = id; col[i] = c; lin[i] = edgeCol;
    }
  }

  function roundedRectInside(u, v, hu, hv, r) {
    const ax = Math.max(0, Math.abs(u) - (hu - r));
    const ay = Math.max(0, Math.abs(v) - (hv - r));
    return Math.hypot(ax, ay) <= r;
  }

  function drawSnowflake(x0, y0, z0, r, c) {
    const p = iso(x0, y0, z0);
    const cx = Math.round(p[0]), cy = Math.round(p[1]);
    if (cx < 4 || cy < 4 || cx >= S - 4 || cy >= S - 4) return;
    buf[cy * S + cx] = W;
    for (let k = 1; k <= r; k++) {
      buf[cy * S + (cx - k)] = c;
      buf[cy * S + (cx + k)] = c;
      buf[(cy - k) * S + cx] = c;
      buf[(cy + k) * S + cx] = c;
      if (k < r && k === 1) {
        buf[(cy - 1) * S + (cx - 1)] = c;
        buf[(cy + 1) * S + (cx + 1)] = c;
        buf[(cy - 1) * S + (cx + 1)] = c;
        buf[(cy + 1) * S + (cx - 1)] = c;
      }
    }
  }

  function drawCrystal(cx, cy, phase) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (phase <= 0 || cx < 4 || cy < 4 || cx >= S - 4 || cy >= S - 4) return;
    buf[cy * S + cx] = W;
    if (phase >= 2) {
      buf[cy * S + cx - 1] = C1;
      buf[cy * S + cx + 1] = C1;
      buf[(cy - 1) * S + cx] = C1;
      buf[(cy + 1) * S + cx] = C1;
    }
    if (phase >= 3) {
      buf[cy * S + cx - 2] = C2;
      buf[cy * S + cx + 2] = C2;
      buf[(cy - 2) * S + cx] = C2;
      buf[(cy + 2) * S + cx] = C2;
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    const wave = Math.sin(t * Math.PI * 2 / N);
    const wave2 = Math.cos(t * Math.PI * 2 / 24);
    const peelLen = 13.5 + wave * 2.4;
    const gleam = ((t % 36) / 36) * 56 - 28;
    const HU = 22.0, HV = 14.5, RR = 4.6;
    const curlU = HU - peelLen;

    // 1. White protective backing film lying underneath in XY plane (z: 0..1.8)
    for (let v = -HV; v <= HV; v += 0.45) {
      for (let u = -HU; u <= HU; u += 0.45) {
        if (!roundedRectInside(u, v, HU, HV, RR)) continue;
        // Backing film extends slightly outward (+1, +0.5)
        const bx = u + 0.8, by = v + 0.4;
        const isEdge = !roundedRectInside(u + 0.8, v, HU, HV, RR) || !roundedRectInside(u, v + 0.8, HU, HV, RR);
        const onPeelShadow = u > curlU - 2.0 && u < curlU + 5.0;
        // Top surface
        let sh = onPeelShadow ? 1 : ((Math.floor(u + 24) % 8 === 0 && u > 2) ? 2 : (u < -8 ? 4 : 3));
        plotSample(bx, by, 1.8, 1, FILM[sh], FILM[0]);
        if (isEdge) {
          for (let z = 0; z < 1.8; z += 0.5) plotSample(bx, by, z, 1, FILM[z < 0.7 ? 0 : 1], FILM[0]);
        }
      }
    }

    // 2. Flat wavy aqua cooling gel sheet resting on left half (u <= curlU, thickness 2.4)
    const gelSurfZ = (u, v) => 2.1 + Math.sin((u + HU) * 0.14 + t * Math.PI * 2 / N) * 1.15 + Math.cos(v * 0.22 + t * Math.PI * 2 / N) * 0.65;
    for (let v = -HV; v <= HV; v += 0.42) {
      for (let u = -HU; u <= curlU; u += 0.42) {
        if (!roundedRectInside(u, v, HU, HV, RR)) continue;
        const gz = gelSurfZ(u, v);
        const isBevel = !roundedRectInside(u - 0.9, v, HU, HV, RR) || !roundedRectInside(u, v - 0.9, HU, HV, RR) || !roundedRectInside(u + 0.9, v, HU, HV, RR) || !roundedRectInside(u, v + 0.9, HU, HV, RR);
        let c;
        if (Math.abs((u - v * 0.7) - gleam) < 2.2) c = GEL[4];
        else if (isBevel) c = (u < 0 && v < 0) ? GEL[4] : GEL[1];
        else if (((Math.round(u + 30) % 7 === 0) && (Math.round(v + 20) % 6 === 0))) c = GEL[3];
        else {
          const ddz = Math.cos((u + HU) * 0.14 + t * Math.PI * 2 / N) * 0.45;
          c = GEL[shade((0.3 * ddz + 0.85) * 0.82)];
        }
        plotSample(u, v, gz + 2.3, 2, c, GEL[0]);
        if (isBevel || Math.abs(u - curlU) < 0.5) {
          for (let z = gz; z < gz + 2.3; z += 0.55) {
            plotSample(u, v, z, 2, z < gz + 0.9 ? GEL[0] : GEL[1], GEL[0]);
          }
        }
      }
    }

    // 3. True 3D curled peeling flap arcing backward (-u) and UPWARD (+z) showing white underside!
    const baseZ = (v) => gelSurfZ(curlU, v);
    for (let v = -HV; v <= HV; v += 0.42) {
      const bz = baseZ(v);
      const localFlap = peelLen * 0.96 + Math.sin(v * 0.25 + t * Math.PI * 2 / 24) * 0.9;
      for (let s = 0; s <= localFlap; s += 0.42) {
        const uOrig = curlU + s;
        if (!roundedRectInside(uOrig, v, HU, HV, RR)) continue;
        // Circular arc curling gracefully upward and back over gel sheet
        const R = 7.4;
        const ang = s / R; // radians up to ~2.1 rad (~120 deg)
        const uc = curlU + Math.sin(ang) * R * 0.52 - Math.max(0, ang - 1.15) * 7.8;
        const zc = bz + (1 - Math.cos(Math.min(ang, Math.PI * 0.92))) * R + Math.max(0, ang - Math.PI * 0.92) * 2.5 + wave2 * 0.5;
        // Outer curved surface (facing outward/back): shiny aqua gel
        const outNorm = Math.cos(ang);
        const gelC = GEL[shade(0.35 + 0.55 * outNorm)];
        // Inner peeled face (facing UP toward viewer!): clean white adhesive liner!
        const wC = s > localFlap - 2.2 ? W : (ang < 0.7 ? FILM[2] : (v < -3 ? W : FILM[3]));
        // Draw thick curled ribbon: bottom gel layer + top white layer
        plotSample(uc, v, zc + 1.1, 3, s < 2.4 ? GEL[3] : gelC, GEL[0]);
        plotSample(uc, v, zc + 2.3, 4, s < 2.2 ? GEL[4] : wC, FILM[0]);
      }
    }

    // Inner crease outlines & 1px dark outer silhouette
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.2) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    // Embossed snowflakes resting cleanly on the flat aqua gel surface
    drawSnowflake(-10, -4, gelSurfZ(-10, -4) + 2.6, 4, GEL[4]);
    drawSnowflake(-1, 5, gelSurfZ(-1, 5) + 2.6, 3, W);
    drawSnowflake(-14, 6, gelSurfZ(-14, 6) + 2.6, 2, GEL[4]);

    // Drifting floating ice crystals rising lightly above the patch
    const c1 = iso(-10, -10, 14 + ((t * 0.35) % 8));
    drawCrystal(c1[0], c1[1], [1, 2, 3, 2, 1, 0][Math.floor(t / 8) % 6]);
    const c2 = iso(10, -8, 22 + (((t + 18) * 0.35) % 7));
    drawCrystal(c2[0], c2[1], [0, 1, 2, 3, 2, 1][Math.floor((t + 8) / 8) % 6]);
    const c3 = iso(12, 10, 10 + (((t + 30) * 0.3) % 6));
    drawCrystal(c3[0], c3[1], [1, 2, 2, 1, 0, 1][Math.floor((t + 16) / 8) % 6]);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return med_cooling_patch_iso;
},
function(){
const med_medical_mask_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 42, OY = 40;
  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#232036"), W = hx("#ffffff");
  const MSK = ramp("#7e8fb5", "#aab8d6", "#d4ddf0", "#eef2fc", "#ffffff");
  const INN = ramp("#5b6b8f", "#7d8fb5", "#a3b3d1", "#cbd6eb", "#e8eef7");
  const ELP = ramp("#95a2bf", "#bcc7de", "#dce3f2", "#f0f4fc", "#ffffff");
  const AIR = hx("#bce4ff");

  function shade(l) { return l > 0.88 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  function plotSample(x, y, z, id, c, ec) {
    const p = iso(x, y, z);
    const xi = Math.round(p[0]), yi = Math.round(p[1]);
    if (xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (p[2] > dep[i]) {
      dep[i] = p[2]; oid[i] = id; col[i] = c; lin[i] = ec;
    }
  }

  function plotThickDot(x, y, z, r, id, c, ec) {
    const p = iso(x, y, z);
    const cx = p[0], cy = p[1], rr = r * r;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy > rr + 0.1) continue;
        const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
        if (xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) continue;
        const i = yi * S + xi;
        if (p[2] > dep[i]) { dep[i] = p[2]; oid[i] = id; col[i] = c; lin[i] = ec; }
      }
    }
  }

  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : W;
      if (x - k > 2) buf[y * S + x - k] = cc;
      if (x + k < S - 3) buf[y * S + x + k] = cc;
      if (y - k > 2) buf[(y - k) * S + x] = cc;
      if (y + k < S - 3) buf[(y + k) * S + x] = cc;
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // Calm breathing expansion/contraction cycle
    const breath = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / N);
    const HW = 18.2 + breath * 1.1;
    const HH = 14.0 + breath * 1.3;
    const CUP = 9.0 + breath * 3.0; // forward +y cup puff!

    // 1. Two curved rounded white elastic ear loops extending backward along -y in 3D space!
    for (const side of [-1, 1]) {
      const xAttach = side * (HW - 0.8);
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        const ang = u * Math.PI;
        const ex = xAttach + side * Math.sin(ang) * 4.2;
        const ey = -1.5 - Math.sin(ang) * (13.5 + breath * 0.8);
        const ez = (HH - 3.0) * (1 - 2 * u) + Math.sin(ang) * 1.2;
        const c = ELP[u < 0.45 ? 4 : u < 0.72 ? 3 : 2];
        plotThickDot(ex, ey, ez, 1.35, side < 0 ? 2 : 3, c, ELP[0]);
      }
    }

    // 2. Cupped 3D pleated surgical mask shell (facing left-front +y!)
    // Sample finely across (u, v) to form crisp smooth thickness with inner dark shadow & outer pleats
    const step = 0.36;
    for (let u = -1; u <= 1; u += step / HW) {
      const x = u * HW;
      // Arched top nose bridge & softly curved bottom chin contour
      const arch = Math.cos(u * Math.PI * 0.5);
      const zTop = HH + arch * (3.2 + breath * 0.6);
      const zBot = -HH - arch * (3.4 + breath * 0.8);
      const isSideSeam = Math.abs(u) > 0.84;
      for (let v = 0; v <= 1; v += step / (zTop - zBot)) {
        const z = zTop + (zBot - zTop) * v;
        // True 3D arched cup belly curving outward along +y!
        const vBell = Math.sin(v * Math.PI);
        const uBell = Math.cos(u * Math.PI * 0.48);
        // Three crisp horizontal pleated fold ridges curving over the 3D cup!
        let pleatD = 0, pleatNormZ = 0;
        let shBase = 3;
        if (isSideSeam) {
          pleatD = 0;
          shBase = u < 0 ? 3 : 2;
        } else if (v > 0.13 && v < 0.89) {
          const pf = ((v - 0.13) / 0.76) * 3.0;
          const frac = pf - Math.floor(pf);
          // Sawtooth folded pleat profile sticking outward slightly
          if (frac < 0.68) {
            pleatD = 1.45 * (1 - frac / 0.68) * uBell;
            pleatNormZ = 0.35;
          } else {
            pleatD = 1.45 * ((frac - 0.68) / 0.32) * 0.25 * uBell;
            pleatNormZ = -0.65;
          }
        }
        const yFront = CUP * uBell * (0.45 + 0.55 * vBell) + pleatD;

        // Compute outer color from 3D normal & seam/wire details
        let nx = u * 0.42, ny = 0.85, nz = (0.5 - v) * 0.3 + pleatNormZ;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        let c;
        if (isSideSeam) {
          // Crisp ultrasonic embossed crimp dots along vertical seams
          const crimp = (Math.abs(Math.round(z) % 4) === 0) && Math.abs(u) > 0.88 && Math.abs(u) < 0.96;
          c = crimp ? MSK[0] : MSK[shBase];
        } else if (v < 0.13) {
          // Top nose-wire ridge seam
          c = v < 0.05 ? W : (v > 0.08 && v < 0.115 && Math.abs(u) < 0.66) ? MSK[1] : MSK[4];
        } else if (v > 0.90) {
          c = v > 0.95 ? MSK[0] : MSK[1];
        } else {
          const pf = ((v - 0.13) / 0.76) * 3.0;
          const frac = pf - Math.floor(pf);
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          let sh = shade(l);
          // Crisp pleat fold valley shadow so all 3 horizontal pleats pop cleanly
          if (frac > 0.76 && frac < 0.94) sh = Math.min(sh, 1);
          else if (frac >= 0.94) sh = 0;
          else if (frac < 0.18) sh = Math.max(sh, 4);
          // Slight center brightness lift on inhale
          if (Math.abs(u) < 0.45 && v > 0.2 && v < 0.72 && breath > 0.55 && sh === 2) sh = 3;
          c = MSK[sh];
        }
        // Subtle top stitched seam pips
        if (v > 0.06 && v < 0.09 && Math.abs(u) < 0.82 && ((Math.round(x) % 3) !== 0)) c = MSK[2];

        // Outer shell
        plotSample(x, yFront, z, 1, c, MSK[0]);
        // Inner curved hollow shell thickness (visible behind top rim & right edge!)
        plotSample(x, yFront - 1.8, z, 1, v < 0.14 ? INN[2] : INN[1], INN[0]);
      }
    }

    // Inner crease outlines & 1px outer silhouette
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    // Fresh clean-air sky-blue sparkles drifting beside mask
    if (t >= 10 && t <= 20) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0, 0, 0][t - 10];
      star(59, 17 - Math.round((t - 10) * 0.3), r, AIR);
    }
    if (t >= 28 && t <= 38) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0, 0, 0][t - 28];
      star(16, 17 - Math.round((t - 28) * 0.3), r, AIR);
    }
    if (t >= 18 && t <= 25) {
      const r = [0, 1, 2, 1, 1, 0, 0, 0][t - 18];
      star(37, 29, r, AIR);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return med_medical_mask_iso;
},
function(){
const body_smiling_eye_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 42, OY = 44;
  const LX = -0.28, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#23162b"), W = hx("#ffffff"), GL = hx("#fff299");
  const LSH = ramp("#23162b", "#362040", "#54335e", "#734680", "#9661a3");
  const BRW = ramp("#4a2e23", "#6b4331", "#8f5e42", "#bd845e", "#e3af88");
  const SCL = ramp("#95a7c7", "#b8c7e0", "#d8e2f2", "#eef3fa", "#ffffff");
  const PNK = ramp("#d98496", "#f0a3b2", "#ffc9d4", "#ffe3e8", "#fff5f7");
  const IRS = ramp("#0f2b5c", "#1b50a3", "#2b82de", "#5cb8ff", "#b8ebff");
  const PUP = hx("#151126"), GLW = hx("#dff7ff");

  function shade(l) { return l > 0.88 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  function plotSample(x, y, z, id, c, ec) {
    const p = iso(x, y, z);
    const xi = Math.round(p[0]), yi = Math.round(p[1]);
    if (xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (p[2] > dep[i]) { dep[i] = p[2]; oid[i] = id; col[i] = c; lin[i] = ec; }
  }

  function plotEllipsoid(cx, cy, cz, rx, ry, rz, id, mat, pat) {
    const p = iso(cx, cy, cz);
    const br = Math.max(rx, ry, rz);
    const xa = Math.max(2, Math.floor(p[0] - br * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(p[0] + br * 1.48 + 1));
    const ya = Math.max(2, Math.floor(p[1] - br * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(p[1] + br * 1.32 + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ux = (X0 - cx) / rx, uy = (Y0 - cy) / ry, uz = (-cz) / rz;
        const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
        const A = ex * ex + ey * ey + ez * ez, B = ux * ex + uy * ey + uz * ez;
        const C = ux * ux + uy * uy + uz * uz - 1, D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const lx = X0 + s, ly = Y0 + s, lz = s;
        const nx0 = (ux + s * ex) / rx, ny0 = (uy + s * ey) / ry, nz0 = (uz + s * ez) / rz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const custom = pat ? pat(lx, ly, lz, nx, ny, nz) : null;
        if (custom === -1) continue;
        dep[i] = dv; oid[i] = id;
        if (custom) { col[i] = custom; lin[i] = mat[0]; }
        else { col[i] = mat[shade((nx * LX + ny * LY + nz * LZ) / LL)]; lin[i] = mat[0]; }
      }
    }
  }

  function plotTube(pts, r0, r1, id, mat) {
    const seg = 22;
    for (let i = 0; i <= seg; i++) {
      const u = i / seg;
      const idx = u * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(idx));
      const f = idx - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const x = a[0] + (b[0] - a[0]) * f;
      const y = a[1] + (b[1] - a[1]) * f;
      const z = a[2] + (b[2] - a[2]) * f;
      const r = r0 + (r1 - r0) * u;
      plotEllipsoid(x, y, z, r, r, r, id, mat);
    }
  }

  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : W;
      if (x - k > 2) buf[y * S + x - k] = cc;
      if (x + k < S - 3) buf[y * S + x + k] = cc;
      if (y - k > 2) buf[(y - k) * S + x] = cc;
      if (y + k < S - 3) buf[(y + k) * S + x] = cc;
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // Smooth single joyful blink around f=18..27
    let blink = 0;
    if (t >= 18 && t <= 21) blink = (t - 17) / 4;
    else if (t === 22 || t === 23) blink = 1.0;
    else if (t >= 24 && t <= 27) blink = (28 - t) / 4;

    const browLift = blink * 2.0 + Math.sin(t * Math.PI * 2 / N) * 0.8;
    const irisDx = Math.sin(t * Math.PI * 2 / N) * 1.1;
    const HW = 24.0;

    // 1. Warm curved 3D eyebrow floating above the eye (+z)
    const browPts = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8 * 2 - 1;
      const bx = u * 20.5;
      const bz = 19.6 - u * u * 5.2 + (u > 0 ? u * 0.8 : 0) + browLift;
      const by = 4.2 - u * u * 2.2;
      browPts.push([bx, by, bz]);
    }
    plotTube(browPts, 1.9, 1.4, 2, BRW);

    // 2. Plump rounded 3D almond eyeball sclera + sculpted blue iris + upper/lower lashes
    if (blink >= 0.88) {
      // Closed happy smiling crescent eye arc with curled lashes (no eyeball clipping!)
      const smilePts = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12 * 2 - 1;
        const px0 = u * 20.5;
        const pz0 = -2.0 + (1 - u * u) * 9.5;
        const py0 = 6.5 - u * u * 3.0;
        smilePts.push([px0, py0, pz0]);
      }
      plotTube(smilePts, 2.35, 2.35, 3, LSH);
      // Cheerful curled eyelashes flicking upward at corners
      plotTube([[18.5, 3.8, -0.5], [25.0, 2.5, 4.5]], 1.45, 0.7, 4, LSH);
      plotTube([[14.5, 5.2, 3.5], [21.2, 3.8, 9.2]], 1.35, 0.65, 4, LSH);
      plotTube([[-18.5, 3.8, -0.5], [-23.8, 2.5, 3.5]], 1.25, 0.6, 4, LSH);
    } else {
      const openF = 1.0 - blink * 0.85;
      const topAmp = 13.8 * openF;
      const botAmp = 10.8 * (1.0 - blink * 0.22);

      // True 3D spherical-almond eyeball clipped cleanly by upper & lower lid arcs!
      plotEllipsoid(0, 0, 0, HW + 0.5, 13.0, 16.5, 1, SCL, (x, y, z, nx, ny, nz) => {
        if (y < -2.5) return -1;
        const u = x / HW;
        if (Math.abs(u) > 1.0) return -1;
        const cShape = 1 - u * u;
        const lift = u > 0 ? u * 2.1 : u * 0.4;
        const zTop = cShape * topAmp + lift - blink * 4.5;
        const zBot = -cShape * botAmp + lift * 0.4;
        if (z > zTop || z < zBot) return -1;

        // Inner pink tear duct corner
        if (u < -0.78 && Math.abs(z - (zTop + zBot) * 0.5) < 3.2) {
          return u < -0.88 ? PNK[0] : PNK[2];
        }

        const dTop = zTop - z;
        // Rich sparkling multi-ring blue iris!
        const ix = x - irisDx, iz = z - 0.3;
        const ir = Math.hypot(ix, iz);
        const irisR = 11.2;
        if (ir <= irisR) {
          // Glossy white highlights first!
          if (Math.hypot((x - (irisDx - 4.2)) / 3.0, (z - 3.6) / 2.6) <= 1.0) return W;
          if (Math.hypot(x - (irisDx + 4.0), z + 3.4) <= 1.6) return W;
          if (Math.abs(x - (irisDx - 1.5)) <= 0.65 && Math.abs(z + 5.6) <= 0.65) return GLW;
          if (ir > irisR - 1.5 || dTop < 1.9) return IRS[0];
          if (ir < 4.5) return PUP;
          const ang = Math.atan2(iz, ix);
          const fib = Math.sin(ang * 10) * 0.14;
          const nv = iz / irisR; // +1 top .. -1 bottom
          if (nv > 0.25) return IRS[1];
          if (nv > -0.18 + fib) return IRS[2];
          if (nv > -0.58 + fib) return IRS[3];
          return Math.abs(ix) < 6.0 ? (nv < -0.64 && Math.abs(ix) < 3.8 ? GLW : IRS[4]) : IRS[3];
        }

        // Sclera shading with soft cast shadow under upper lid
        if (dTop < 2.4) return SCL[0];
        if (dTop < 4.8 || z - zBot < 1.5) return SCL[1];
        if (Math.abs(u) > 0.66) return SCL[2];
        return SCL[shade((nx * LX + ny * LY + nz * LZ) / LL)];
      });

      // Thick lush 3D upper & lower curved eyelids wrapping onto the eyeball sphere!
      const upPts = [], loPts = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12 * 2 - 1;
        const cShape = 1 - u * u;
        const lift = u > 0 ? u * 2.1 : u * 0.4;
        const px0 = u * HW;
        const zT = cShape * topAmp + lift - blink * 4.5;
        const zB = -cShape * botAmp + lift * 0.4;
        const yT = 12.6 * Math.sqrt(Math.max(0.08, 1 - (px0 / (HW + 0.5)) ** 2 - (zT / 16.5) ** 2)) + 0.5;
        const yB = 12.6 * Math.sqrt(Math.max(0.08, 1 - (px0 / (HW + 0.5)) ** 2 - (zB / 16.5) ** 2)) + 0.3;
        upPts.push([px0, yT, zT]);
        if (Math.abs(u) < 0.88) loPts.push([px0, yB, zB]);
      }
      plotTube(upPts, 1.85, 2.0, 3, LSH);
      plotTube(loPts, 1.0, 1.0, 5, LSH);

      // Soft rosy lower smile cheek crease arc underneath eye
      for (let i = -10; i <= 10; i++) {
        const u = i / 10;
        const pz = -13.5 + u * u * 2.2;
        plotSample(i * 1.1, 7.5, pz, 6, BRW[1], BRW[0]);
      }

      // Three curled upper-right 3D eyelashes sweeping outward
      if (blink < 0.4) {
        plotTube([[18.5, 5.2, 4.2], [24.8, 3.8, 9.6]], 1.35, 0.65, 4, LSH);
        plotTube([[13.5, 7.8, 10.2], [19.8, 6.0, 15.6]], 1.3, 0.65, 4, LSH);
        plotTube([[6.5, 9.8, 13.0], [10.4, 8.2, 18.8]], 1.25, 0.6, 4, LSH);
      }
    }

    // Inner crease outlines & 1px dark outer silhouette
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.3) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    // Joyful twinkling stars around the eye
    if (t >= 4 && t <= 13) {
      const r = [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][t - 4];
      star(13, 26, r, GL);
    }
    if (t >= 28 && t <= 37) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][t - 28];
      star(63, 18, r, W);
    }
    if (t >= 33 && t <= 41) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0][t - 33];
      star(66, 52, r, GL);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return body_smiling_eye_iso;
},
function(){
const body_red_heart_organ_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), buf = new Uint32Array(len);

  const OX = 40, OY = 41;
  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OUT = hx("#2b0d1a"), W = hx("#ffffff"), PV = hx("#ff9ca6"), GL = hx("#ffdae0");
  const RED = [hx("#6b1024"), hx("#9e1830"), hx("#d1263c"), hx("#f24952"), hx("#ff7d7a"), hx("#ffc2be")];

  // True 3D plump rounded heart SDF (symmetric left-right in x, front-back thickness in y, vertical z!)
  function heartSdf(x, y, z, scale) {
    const nx = x / scale;
    const ny = y / (scale * 0.64);
    const nz = z / scale;
    const ax = Math.abs(nx);
    // Classic smooth plump dual-lobe heart shape in XZ plane with plush pillowy Y bulge!
    const z2 = nz + 0.14 - 0.34 * Math.sqrt(Math.max(0, ax));
    const xz = (ax * 0.94) ** 2 + (z2 * 1.04) ** 2;
    const eq = xz + ny * ny * 1.18 - 0.94;
    return eq;
  }

  function pulseArc(side, cx, cy, rad, c) {
    for (let a = -0.68; a <= 0.42; a += 0.08) {
      const ang = side > 0 ? a - 0.25 : Math.PI - a + 0.25;
      const sx = Math.round(cx + Math.cos(ang) * rad);
      const sy = Math.round(cy + Math.sin(ang) * rad);
      if (sx > 2 && sy > 2 && sx < S - 3 && sy < S - 3) {
        buf[sy * S + sx] = c;
        buf[(sy + 1) * S + sx] = c;
      }
    }
  }

  function render(t) {
    col.fill(0); buf.fill(0);

    // Classic lub-dub double heartbeat rhythm!
    let beat = 0, wavePhase = -1;
    if (t >= 3 && t <= 11) {
      const u = (t - 3) / 8;
      beat = Math.sin(u * Math.PI) * 1.0;
      wavePhase = u;
    } else if (t >= 13 && t <= 20) {
      const u = (t - 13) / 7;
      beat = Math.sin(u * Math.PI) * 0.68;
      wavePhase = u;
    } else {
      beat = Math.sin(t * Math.PI * 2 / N) * 0.07 + 0.07;
    }

    const scale = 20.6 + beat * 2.0;
    // Ray-march 2:1 isometric ray (X0 + s, Y0 + s, s) from viewer toward heart!
    for (let y = 7; y <= 73; y++) {
      for (let x = 10; x <= 70; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let hitS = -999;
        for (let s = 26; s >= -24; s -= 1.6) {
          if (heartSdf(X0 + s, Y0 + s, s, scale) <= 0) {
            // Refine hit point with binary search for silky smooth 3D normals
            let lo = s, hi = s + 1.6;
            for (let k = 0; k < 4; k++) {
              const m = (lo + hi) * 0.5;
              if (heartSdf(X0 + m, Y0 + m, m, scale) <= 0) lo = m;
              else hi = m;
            }
            hitS = lo;
            break;
          }
        }
        if (hitS < -900) continue;
        const wx = X0 + hitS, wy = Y0 + hitS, wz = hitS;
        const e = 0.45;
        const gx = heartSdf(wx + e, wy, wz, scale) - heartSdf(wx - e, wy, wz, scale);
        const gy = heartSdf(wx, wy + e, wz, scale) - heartSdf(wx, wy - e, wz, scale);
        const gz = heartSdf(wx, wy, wz + e, scale) - heartSdf(wx, wy, wz - e, scale);
        const gl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / gl, ny = gy / gl, nz = gz / gl;

        const lv = (nx * LX + ny * LY + nz * LZ) / LL + beat * 0.1 + bd(x, y) * 0.10;
        let c = RED[2];
        if (lv > 0.74) c = RED[4];
        else if (lv > 0.42) c = RED[3];
        else if (lv > 0.08) c = RED[2];
        else if (lv > -0.28) c = RED[1];
        else c = RED[0];

        // Glossy curved pill highlight on upper-left lobe facing viewer!
        const lx = wx / scale, ly = wy / scale, lz = wz / scale;
        if (ly > 0.15) {
          const hr = Math.hypot((lx + 0.48 + (lz - 0.36) * 0.45) / 0.25, (lz - 0.38 - (lx + 0.48) * 0.45) / 0.13);
          if (hr <= 1.0) c = hr < 0.60 ? W : RED[5];
          if (Math.hypot(lx - 0.34, lz - 0.40) <= 0.11) c = RED[5];
        }
        // Subtle warm bounce rim on lower-left curve
        if (nx < -0.55 && nz < -0.15 && ny > 0.05) c = RED[3];

        col[y * S + x] = c;
      }
    }

    // Crisp 1px dark plum outline + slight bottom weight
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }

    // Radiating lub-dub pulse wave arcs flanking the beating 3D heart
    if (wavePhase >= 0.1 && wavePhase <= 0.92) {
      const rad = 25 + wavePhase * 6.5;
      const c = wavePhase < 0.55 ? PV : GL;
      pulseArc(-1, 39, 39, rad, c);
      pulseArc(1, 41, 39, rad, c);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return body_red_heart_organ_iso;
}
]);
