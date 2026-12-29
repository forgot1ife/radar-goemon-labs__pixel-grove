window.pixelBatch("7151-iso",[
function(){
const automatic_page_turner_iso = (() => {
  // 楽譜をめくる足踏みペダル機器 12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const BODY = [hx("#14151f"), hx("#212333"), hx("#31354a"), hx("#484d69"), hx("#656b8c")];
  const PEDAL = [hx("#1b1e2b"), hx("#2c3145"), hx("#404661"), hx("#5c6487"), hx("#818bb5")];
  const WELL = flat("#10111a");
  const LED_OFF = flat("#1f78ff"), LED_ON = flat("#63ccff"), LED_W = flat("#ffffff");
  const SILV = hx("#dbe5ff"), SILV_D = hx("#95a3c7");
  const BLUE0 = hx("#103d85"), BLUE1 = hx("#1f78ff"), BLUE2 = hx("#63ccff"), BLUE3 = hx("#d4f7ff");
  const SHAD = flat("#1e1222");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const M_BASE = Rz(-0.56);

  let prims = [], stamps = [], lines = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function vpr(z0, z1, pts, mat, pat) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      out.push(a, b, 0, a * p[0] + b * p[1]);
    }
    out.push(0, 0, 1, z1, 0, 0, -1, -z0);
    let cx = 0, cy = 0, mr = 0;
    for (const p of pts) { cx += p[0]; cy += p[1]; }
    cx /= n; cy /= n;
    for (const p of pts) mr = Math.max(mr, Math.hypot(p[0] - cx, p[1] - cy));
    add(0, { pl: out, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, (z1 - z0) / 2), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function roundPoly(hw, hd, r, segs = 3) {
    const pts = [];
    const corners = [[hw - r, hd - r, 0], [-hw + r, hd - r, Math.PI * 0.5], [-hw + r, -hd + r, Math.PI], [hw - r, -hd + r, Math.PI * 1.5]];
    for (const [cx, cy, a0] of corners) {
      for (let i = 0; i <= segs; i++) {
        const a = a0 + (i / segs) * (Math.PI * 0.5);
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
    }
    return pts;
  }
  function stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 7), rows, pal]); }
  function line3(p, q, c) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); }
  function pulse(t, start, dur) {
    if (t < start || t >= start + dur) return 0;
    return Math.sin(((t - start) / dur) * Math.PI);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  function build(t) {
    const leftPress = pulse(t, 4, 12);
    const rightPress = pulse(t, 28, 12);
    const ledBurst = Math.max(leftPress, rightPress);

    curM = M_BASE; curT = [0, 0, 0];

    // Center glossy indicator housing + glowing blue wireless LED dome lamp
    grp(() => {
      box(0, 0.2, 7.6, 2.6, 7.6, 1.1, BODY);
      const ledMat = ledBurst > 0.55 ? LED_W : ledBurst > 0.15 ? LED_ON : (t % 24 < 12 ? LED_ON : LED_OFF);
      ell(0, -1.0, 8.9, 1.9, 1.9, 1.4, ledMat);
      ell(0, 4.4, 8.8, 0.8, 0.8, 0.5, flat("#95a3c7"));
    }, true);

    // Two hinged ergonomic rocker foot pedals pivoting smoothly downward when pressed!
    function drawPedal(cx, pressAmt, isLeft) {
      const hingeY = -9.6, hingeZ = 7.8;
      const tilt = 0.24 - pressAmt * 0.22;
      const Rp = mul(M_BASE, Rx(-tilt));
      const hpW = [M_BASE[0] * cx + M_BASE[1] * hingeY, M_BASE[3] * cx + M_BASE[4] * hingeY, hingeZ];
      curM = Rp;
      curT = [
        hpW[0] - (Rp[0] * cx + Rp[1] * hingeY + Rp[2] * hingeZ),
        hpW[1] - (Rp[3] * cx + Rp[4] * hingeY + Rp[5] * hingeZ),
        hpW[2] - (Rp[6] * cx + Rp[7] * hingeY + Rp[8] * hingeZ)
      ];
      grp(() => {
        box(cx, 0, 8.6, 5.5, 9.6, 1.9, PEDAL, (x, y, z, i, nz) => {
          if (nz > 0.5 && (Math.abs(y + 6.4) < 1.0 || Math.abs(y - 6.4) < 1.0)) {
            return [PEDAL[2], PEDAL[3], PEDAL[4], PEDAL[4], WHITE];
          }
          return PEDAL;
        });
      }, true);
      stamp([cx, 0.5, 10.6], isLeft ? [
        "..S.",
        ".SS.",
        "SS..",
        ".SS.",
        "..S."
      ] : [
        ".S..",
        ".SS.",
        "..SS",
        ".SS.",
        ".S.."
      ], { S: pressAmt > 0.35 ? WHITE : SILV_D }, 9);
      curM = M_BASE; curT = [0, 0, 0];
    }
    drawPedal(-10.1, leftPress, true);
    drawPedal(10.1, rightPress, false);

    // Matte-black rounded chassis body (chamfered 12-gon -> super fast!)
    vpr(0, 7.0, roundPoly(20.2, 14.0, 3.6, 1), BODY, (x, y, z, i, nz) => {
      if (nz > 0.5) {
        if ((x > -16.4 && x < -3.6 || x > 3.6 && x < 16.4) && Math.abs(y) < 10.2) return WELL;
      }
      return BODY;
    });
    vpr(-0.6, 0.2, roundPoly(20.8, 14.6, 3.8, 1), SHAD);

    // Animated expanding cyan wireless radio-wave arcs radiating upward above LED!
    function arc3(rad, zBase, colA, colB) {
      let prev = null;
      for (let i = 0; i <= 10; i++) {
        const a = -Math.PI * 0.78 + (i / 10) * (Math.PI * 0.56);
        const pt = [Math.cos(a) * rad, -1.2, zBase - Math.sin(a) * rad * 0.92];
        if (prev) line3(prev, pt, i % 3 === 0 ? colB : colA);
        prev = pt;
      }
    }
    const wL = (t >= 5 && t < 20) ? (t - 5) / 15 : -1;
    const wR = (t >= 29 && t < 44) ? (t - 29) / 15 : -1;
    const wP = wL >= 0 ? wL : wR;
    if (wP >= 0) {
      const r1 = 5.5 + wP * 14.0;
      const r2 = r1 - 5.2;
      if (r1 <= 19) arc3(r1, 13.0, wP < 0.6 ? BLUE2 : BLUE1, BLUE3);
      if (r2 >= 4.5 && r2 <= 16) arc3(r2, 13.0, BLUE3, WHITE);
    } else if (Math.sin(t / N * Math.PI * 4) > 0.25) {
      arc3(5.2, 13.0, BLUE0, BLUE2);
    }

    curM = null; curT = null;
  }

  const LX = -0.30, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; stamps = []; lines = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    for (const s of lines) {
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = s[2];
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
return automatic_page_turner_iso;
},
function(){
const salted_lychee_cooler_iso = (() => {
  // 白い果肉入りの塩ライチドリンク 12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const GLASS = [hx("#47698c"), hx("#7da8cc"), hx("#b8dcf2"), hx("#e3f5ff"), WHITE];
  const JUICE = [hx("#82a8c9"), hx("#aac8e3"), hx("#cee2f2"), hx("#eaf3fa"), WHITE];
  const LYCH = [hx("#9c8fb5"), hx("#c7bdd9"), hx("#e8e3f2"), hx("#faf7ff"), WHITE];
  const LYCH_P = [hx("#c7a2b5"), hx("#dbb8c7"), hx("#e8e3f2"), hx("#faf7ff"), WHITE];
  const ICE = [hx("#5ca6d4"), hx("#9cd6f5"), hx("#dff5ff"), WHITE, WHITE];
  const MINT = [hx("#1a5429"), hx("#2e873e"), hx("#5ec454"), hx("#b2f283"), hx("#d6ffad")];
  const SALT = flat("#f5fbff");
  const SHAD = flat("#1e1222");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], drops = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function rot(M, pivot) {
    const p = pivot;
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
    ];
  }
  function end() { curM = null; curT = null; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  function drop(p) { const s = scr(p[0], p[1], p[2]); drops.push([s[0], s[1]]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const bob1 = Math.sin(ph) * 1.1;
    const bob2 = Math.sin(ph + 2.2) * 1.0;

    // Ground contact shadow ellipse
    cyl(0, 0, -0.5, 0.3, 16.4, 16.4, SHAD);

    // Tapered short crystal-clear tumbler glass filled with milky salted lychee juice!
    grp(() => {
      tube(0, 0, 0, 34.0, 15.0, 19.2, 2.1, 28.4, GLASS, (x, y, z, isIn, nz) => {
        const ang = Math.atan2(y, x);
        if (nz > 0.5 && !isIn && ang > 1.2 && ang < 3.0) return SALT;
        if (nz > 0.5 && isIn) return Math.hypot(x, y) > 14.8 ? flat("#ffffff") : JUICE;
        if (isIn) return GLASS;
        if (z < 4.8) return GLASS;
        if (ang > 1.8 && ang < 2.02 && z > 6 && z < 30) return flat("#ffffff");
        if (z > 29.0) return GLASS;
        // Softly visible peeled lychee flesh with warm cream-rose blush behind clear glass
        const l1 = Math.hypot(x + 2.8, y - 11.2, z - (19.0 - bob1 * 0.5));
        const l2 = Math.hypot(x - 5.2, y - 10.6, z - (11.5 + bob2 * 0.4));
        if (l1 < 5.4) return l1 > 3.6 ? LYCH_P : [hx("#cfb3c2"), hx("#e3ced8"), hx("#faf0f5"), hx("#fffbff"), WHITE];
        if (l2 < 4.8) return l2 > 3.1 ? LYCH_P : [hx("#cfb3c2"), hx("#e3ced8"), hx("#faf0f5"), hx("#fffbff"), WHITE];
        return JUICE;
      });
    }, true);

    // Two bobbing translucent pale-aqua 3D ice cubes floating inside the top liquid opening!
    rot(mul(Rz(0.4 + Math.sin(ph) * 0.08), Rx(0.14)), [-6.2, 3.4, 28.6 + bob1]);
    box(-6.2, 3.4, 28.6 + bob1, 4.5, 4.5, 3.8, ICE);
    end();
    rot(mul(Rz(-0.35), Rx(-0.12)), [5.6, -3.6, 27.6 + bob2]);
    box(5.6, -3.6, 27.6 + bob2, 4.0, 4.0, 3.4, ICE);
    end();

    // Two plump peeled pearl-rose lychee fruits clearly peeking at the chilled meniscus surface!
    ell(-0.8, -6.2, 28.4 + bob1 * 0.6, 5.5, 5.5, 4.6, LYCH_P, (x, y, z) => {
      if (z > 30.2 && x < 1.2) return LYCH;
      return LYCH_P;
    });
    ell(6.6, 4.4, 28.0 - bob2 * 0.5, 4.8, 4.8, 4.1, LYCH_P);

    // Fresh two-leaf green mint sprig perched crisply on the upper-right rim, gently swaying!
    const ms = Math.sin(ph + 0.5) * 0.07;
    grp(() => {
      cyl(9.8, -6.6, 28.6, 35.6, 0.85, 0.75, MINT);
      rot(mul(Rz(-0.5 + ms), Rx(-0.48)), [9.8, -6.6, 35.4]);
      ell(15.2, -6.6, 36.2, 6.4, 3.1, 0.9, MINT);
      end();
      rot(mul(Rz(1.85 + ms), Rx(0.45)), [9.8, -6.6, 35.4]);
      ell(14.8, -6.6, 36.0, 5.8, 2.8, 0.9, MINT);
      end();
    }, true);

    const d1Z = 24.0 - ((t / 2) % 14);
    const d2Z = 19.0 - (((t + 20) / 2.5) % 12);
    drop([-10.8, 12.0, d1Z]);
    drop([10.4, 12.4, d2Z]);
    drop([-4.8, 15.6, 14.0]);

    const s1 = Math.sin(ph * 2);
    if (s1 > 0.2) star([-18.0, 3.8, 29.8], s1 > 0.65 ? 3 : 2, hx("#b8dcf2"));
    const s2 = Math.sin(ph * 2 + 2.2);
    if (s2 > 0.25) star([17.6, 0.5, 16.0], s2 > 0.7 ? 2 : 1, hx("#9cd6f5"));
  }

  const LX = -0.32, LY = 0.46, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; sparks = []; drops = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, nz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const d of drops) {
      put(d[0], d[1], WHITE);
      put(d[0], d[1] + 1, hx("#b8dcf2"));
      put(d[0] + 1, d[1] + 1, hx("#47698c"));
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return salted_lychee_cooler_iso;
},
function(){
const tram_overhead_catenary_iso = (() => {
  // 路面電車を支える装飾架線柱 12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 63;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [14, 24, 26], L = [200, 238, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const GREEN = [hx("#0f241d"), hx("#1a3d31"), hx("#295c49"), hx("#3f8066"), hx("#66a88c")];
  const BRASS = ramp("#bd8d32", 0.48);
  const PORC = [hx("#7d8b9e"), hx("#a4b4c9"), hx("#bdcce0"), hx("#e3ecfa"), WHITE];
  const CURB = ramp("#656c7a", 0.48);
  const WR0 = hx("#202333"), WR1 = hx("#454c66");
  const SP0 = hx("#146eff"), SP1 = hx("#57ccff"), SP2 = hx("#ccf7ff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function chain(pts, r, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / 1.4));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    }, true);
  }
  function line3(p, q, c) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    // Rotate pole arms cleanly along screen horizontal axis (-0.72 rad)
    curM = Rz(-0.72); curT = [0, 0, 0];

    // Grounded stone curb base + stepped ornate fluted cast-iron plinth
    box(0, 0, 1.4, 8.8, 8.8, 1.4, CURB);
    grp(() => {
      cyl(0, 0, 2.8, 6.2, 6.4, 5.4, GREEN);
      cyl(0, 0, 6.2, 11.4, 4.6, 3.8, GREEN);
      cyl(0, 0, 11.4, 13.0, 4.5, 4.5, BRASS);
      cyl(0, 0, 13.0, 17.6, 3.5, 2.8, GREEN);
      cyl(0, 0, 17.6, 46.5, 2.3, 2.1, GREEN);
      cyl(0, 0, 32.5, 34.4, 3.1, 3.1, BRASS);
      cyl(0, 0, 46.5, 48.2, 3.0, 2.5, GREEN);
      cyl(0, 0, 48.2, 51.8, 1.8, 0.4, BRASS);
    }, true);

    // Symmetrical left & right sweeping wrought-iron truss bracket arms
    for (const dir of [-1, 1]) {
      const tipX = dir * 18.4;
      box(dir * 9.8, 0, 42.2, 9.2, 1.0, 1.0, GREEN);
      ell(tipX, 0, 43.8, 1.3, 1.3, 1.3, BRASS);
      const brace = [];
      for (let i = 0; i <= 7; i++) {
        const u = i / 7;
        brace.push([dir * (2.2 + u * 16.2), 0, 26.8 + Math.pow(u, 0.58) * 14.6]);
      }
      chain(brace, 1.0, GREEN);
      const rcx = dir * 8.6, rcz = 37.2, rr = 2.7;
      const ringPts = [];
      for (let k = 0; k <= 8; k++) {
        const a = k / 8 * Math.PI * 2;
        ringPts.push([rcx + Math.cos(a) * rr, 0, rcz + Math.sin(a) * rr]);
      }
      chain(ringPts, 0.72, GREEN);

      grp(() => {
        cyl(tipX, 0, 35.4, 41.2, 1.25, 1.25, PORC);
        cyl(tipX, 0, 39.4, 40.3, 2.1, 2.1, PORC);
        cyl(tipX, 0, 37.3, 38.2, 2.1, 2.1, PORC);
        cyl(tipX, 0, 33.8, 35.4, 1.15, 1.15, BRASS);
      }, true);
    }

    const wX0 = -20.8, wX1 = 20.8;
    line3([wX0, 0, 33.6], [wX1, 0, 33.6], WR0);
    line3([wX0, 0, 34.2], [wX1, 0, 34.2], WR1);
    let prev = null;
    for (let i = -8; i <= 8; i++) {
      const x = (i / 8) * 20.8;
      const seg = x < 0 ? (x + 18.4) / 18.4 : x / 18.4;
      const sag = (1 - Math.pow(Math.max(-1.2, Math.min(1.2, seg * 2 - 1)), 2)) * 2.9;
      const pt = [x, 0, 43.4 - sag];
      if (prev) line3(prev, pt, WR0);
      prev = pt;
    }
    for (const hx0 of [-13.2, -7.2, 7.2, 13.2]) {
      const seg = hx0 < 0 ? (hx0 + 18.4) / 18.4 : hx0 / 18.4;
      const sag = (1 - Math.pow(seg * 2 - 1, 2)) * 2.9;
      line3([hx0, 0, 43.4 - sag], [hx0, 0, 34.2], WR1);
    }

    const cycle = t % 24;
    if (cycle < 22) {
      const bx = -19.2 + (cycle / 21) * 38.4;
      const jag = (t & 1) ? 1.4 : -1.4;
      line3([Math.max(wX0, bx - 9), 0, 33.9], [bx, 0, 33.9], SP0);
      line3([Math.max(wX0, bx - 4.5), 0, 33.9], [bx, 0, 33.9], SP1);
      line3([bx, 0, 33.9], [bx + jag, 0, 36.4], SP2);
      line3([bx, 0, 33.9], [bx - jag, 0, 31.6], SP1);
      const nearIns = Math.abs(Math.abs(bx) - 18.4) < 3.6;
      star([bx, 0, 33.9], nearIns ? 3 : 2, nearIns ? SP1 : SP2);
    }
    if (Math.sin(t / N * Math.PI * 2) > 0.35) {
      star([-18.4, 0, 35.0], 1, SP2);
      star([18.4, 0, 35.0], 1, SP2);
    }

    curM = null; curT = null;
  }

  const LX = -0.30, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of lines) {
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = s[2];
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return tram_overhead_catenary_iso;
},
function(){
const windmill_marsh_sunrise_iso = (() => {
  // 朝焼けに染まる湿原の風車群 12fps・48コマ（真の2:1アイソメ断面ジオラマ）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#251728");
  const SKY = [hx("#4d2757"), hx("#7d3561"), hx("#b84a6f"), hx("#e86f76"), hx("#f79c68"), hx("#ffc970"), hx("#fff0a8")];
  const SUN = flat("#fffce0");
  const CL0 = flat("#d45d75"), CL1 = flat("#ffa885"), CL2 = flat("#ffe0a3");
  const EARTH = [hx("#29161b"), hx("#3d2224"), hx("#54302a"), hx("#6e4030"), hx("#85523b")];
  const GRASS = [hx("#241426"), hx("#2e1830"), hx("#3d2336"), hx("#4f2f3f"), hx("#6e4049")];
  const WT0 = hx("#2e1836"), WT1 = hx("#4d254a"), WT2 = hx("#8a3c5c"), WT3 = hx("#cf6c6e"), WT4 = hx("#f7aa6d");
  const SIL = [hx("#1a0e20"), hx("#241229"), hx("#331a36"), hx("#4a243b"), hx("#f28e68")];
  const BLD = hx("#2b1629"), BLD_R = hx("#cf6c6e");
  const WIN = flat("#ffc970");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  let prims = [], lines = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function line3(p, q, c, tol) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const S = 16.0;
    const cloudOff = (t / N) * 34;

    // 1. Cutaway isometric marshland earth/peat slab with reflective sunrise pond!
    box(0, 0, 4.0, S, S, 4.0, EARTH, (x, y, z, i, nz, sx, sy) => {
      if (nz > 0.5) {
        // Marsh bank border strips + central calm pond reflecting warm sunrise ripples
        const isBank = x > 11.5 || y > 11.5 || (x < -9 && y < -9) || (Math.hypot(x - 10, y - 6) < 6.5) || (Math.hypot(x + 9, y - 9) < 6.0);
        if (isBank) return GRASS;
        const rip = Math.sin((x + y) * 0.9 - ph * 2) * 1.4;
        const dSun = Math.abs((x - y) + rip);
        const cc = dSun < 3.4 && ((sx + sy) & 1) === 0 ? WT4 : dSun < 7.2 && bayer(sx, sy) > 0.35 ? WT3 : (x + y < -2 ? WT2 : x + y < 10 ? WT1 : WT0);
        return [cc, cc, cc, cc, cc];
      }
      // Cutaway vertical peat/clay/root cliff strata layers
      if (z > 6.6) return GRASS;
      if (z > 4.2) return [EARTH[1], EARTH[2], EARTH[3], EARTH[4], EARTH[4]];
      if (z > 1.8) return [EARTH[0], EARTH[1], EARTH[2], EARTH[3], EARTH[3]];
      return [EARTH[0], EARTH[0], EARTH[1], EARTH[2], EARTH[2]];
    });

    // 2. Twin sunrise sky shadowbox backdrop walls rising behind the marsh (-x & -y edges)
    const skyPat = (x, y, z, i, nz, sx, sy) => {
      if (nz > 0.5) return [SKY[0], SKY[0], SKY[1], SKY[2], SKY[2]];
      const isLeft = x < -S + 2.2;
      const u = isLeft ? y : x;
      const cornerDist = Math.hypot(u - (-S), z - 36);
      if (z > 30 && Math.abs(u - S) < 6 && Math.hypot(u - (S - 6), z - 30) > 6) return null;
      // Glowing sunrise disc tucked near the back corner!
      if (Math.hypot(u + 14.0, z - 12.0) < 7.5) return SUN;
      // Softly drifting pink-lit morning cloud streaks
      const cu = ((u + cloudOff + 60) % 34) - 17;
      if (Math.abs(z - 22.5) < 1.1 && Math.abs(cu + 2) < 5.2) return Math.abs(cu + 2) < 2.2 ? CL2 : CL1;
      if (Math.abs(z - 27.5) < 1.0 && Math.abs(cu - 6) < 4.4) return CL0;
      const v = 1 - Math.max(0, Math.min(1, (z - 8) / 28));
      const dGlow = Math.max(0, 1 - cornerDist / 34) * 0.25;
      const l = Math.max(0, Math.min(0.99, v * 0.92 + dGlow));
      const cc = SKY[Math.max(0, Math.min(SKY.length - 1, Math.floor(l * 6.4 + (bayer(sx, sy) - 0.5) * 0.8)))];
      return [cc, cc, cc, cc, cc];
    };
    grp(() => {
      box(-S + 0.9, 0, 22.0, 0.9, S, 14.0, SKY, skyPat);
      box(0, -S + 0.9, 22.0, S, 0.9, 14.0, SKY, skyPat);
    });

    // Two tiny distant gliding birds drifting gently across back sky
    for (let b = 0; b < 2; b++) {
      const bu = -12 + ((t + b * 24) % 24);
      const bz = 28 - b * 4 + Math.sin(ph * 2 + b) * 1.1;
      const wing = Math.sin(ph * 4 + b * 1.5) > 0 ? 1 : -1;
      line3([bu, -S + 2.2, bz], [bu - 1.2, -S + 2.2, bz + wing], SIL[0], 10);
      line3([bu, -S + 2.2, bz], [bu + 1.2, -S + 2.2, bz + wing], SIL[0], 10);
    }

    // 3. Three genuine 3D tapered cylindrical silhouette windmills rotating in sync!
    function drawMill(mx, my, h, br, tr, blen, phaseOff) {
      const baseZ = 8.0;
      grp(() => {
        cyl(mx, my, baseZ, baseZ + h, br, tr, SIL);
        ell(mx, my, baseZ + h + 0.5, tr + 0.4, tr + 0.4, 1.4, SIL);
      }, true);
      // Warm glowing slit lamp opening on hero mill
      if (h >= 12) {
        box(mx + 0.2, my + br * 0.82, baseZ + h * 0.42, 0.65, 0.4, 1.2, WIN);
      }
      // Rotating 4 slatted wooden sail blades mounted on front-right hub face
      const hubX = mx + tr * 0.75, hubY = my + tr * 0.75, hubZ = baseZ + h - 0.5;
      const ang0 = ph + phaseOff;
      for (let i = 0; i < 4; i++) {
        const a = ang0 + i * Math.PI * 0.5;
        const dx = Math.cos(a) * 0.72, dy = -Math.cos(a) * 0.72, dz = Math.sin(a);
        const px0 = -Math.sin(a) * 0.72, py0 = Math.sin(a) * 0.72, pz0 = Math.cos(a);
        const tip = [hubX + dx * blen, hubY + dy * blen, hubZ + dz * blen];
        line3([hubX, hubY, hubZ], tip, BLD, 9);
        const sw = blen >= 9 ? 2.2 : 1.5;
        for (let k = 2.5; k <= blen; k += 2.2) {
          const b0 = [hubX + dx * k, hubY + dy * k, hubZ + dz * k];
          const b1 = [b0[0] + px0 * sw, b0[1] + py0 * sw, b0[2] + pz0 * sw];
          line3(b0, b1, BLD_R, 9);
        }
      }
    }
    drawMill(-8.5, -7.8, 10.0, 2.6, 1.25, 5.8, 0.45);  // small distant mill
    drawMill(-9.6, 5.6, 12.8, 3.2, 1.5, 7.6, 0.15);    // medium left mill
    drawMill(7.8, -7.2, 15.8, 3.9, 1.8, 9.4, 0.0);     // tall hero right-back mill

    // 4. Swaying foreground marsh reeds & cattails anchored cleanly along front banks
    const sway = Math.sin(ph) * 1.4;
    const reeds = [
      [-11, 13, 6.5], [-8, 14, 8.0], [-4, 15, 5.5],
      [13, -2, 6.0], [14, 3, 7.8], [13, 8, 5.8], [10, 12, 7.2]
    ];
    for (let i = 0; i < reeds.length; i++) {
      const [rx, ry, rh] = reeds[i];
      const sw = sway * (0.6 + (i & 1) * 0.35);
      line3([rx, ry, 8.0], [rx + sw, ry, 8.0 + rh], SIL[0], 9);
      if (i % 2 === 1) {
        line3([rx + sw * 0.7, ry, 8.0 + rh - 2.0], [rx + sw, ry, 8.0 + rh - 0.5], SIL[2], 9);
      }
    }
  }

  const LX = -0.76, LY = -0.32, LZ = 0.56, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; lines = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz, x, y); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of lines) {
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[3]) buf[i] = s[2];
        }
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
return windmill_marsh_sunrise_iso;
},
function(){
const moth_feathery_antennae_iso = (() => {
  // 羽根状のふわふわ蛾の触角 12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }

  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const FUR = [hx("#3d2415"), hx("#693e22"), hx("#9c6234"), hx("#cc8c4c"), hx("#f0b975")];
  const GOLD = [hx("#6e3b0a"), hx("#a86112"), hx("#db931d"), hx("#f5be36"), hx("#ffe26b")];
  const GOLD_B = [hx("#db931d"), hx("#f5be36"), hx("#ffe26b"), hx("#fff7bf"), WHITE];
  const S1 = hx("#a86112"), S2 = hx("#db931d"), S3 = hx("#f5be36"), S4 = hx("#ffe26b"), S5 = hx("#fff7bf");

  let prims = [], lines = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function chain(pts, r0, r1, matFn) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / 1.25));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        const u = j / n, r = r0 + (r1 - r0) * u;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, matFn(u));
      }
    }, true);
  }
  function line3(p, q, c) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const shL = (t % 36) / 36;
    const shR = ((t + 18) % 36) / 36;

    // 3D basis along diagonal screen-left/right so the antenna pair faces forward gracefully!
    const to3 = (s, fwd, z) => [s * 0.72 + fwd * 0.72, -s * 0.72 + fwd * 0.72, z];

    // Velvety warm-brown tufted forehead collar mount + golden antenna sockets
    grp(() => {
      ell(0, 0, 5.5, 9.2, 7.6, 5.6, FUR);
      ell(-2.5, 2.5, 9.2, 4.4, 3.8, 3.4, FUR);
      ell(2.5, -2.5, 9.2, 4.4, 3.8, 3.4, FUR);
    }, true);
    ell(to3(-3.8, 1.5, 10.6)[0], to3(-3.8, 1.5, 10.6)[1], 10.6, 1.9, 1.9, 1.9, GOLD_B);
    ell(to3(3.8, 1.5, 10.6)[0], to3(3.8, 1.5, 10.6)[1], 10.6, 1.9, 1.9, 1.9, GOLD_B);

    function drawAntenna(dir, phase, shimmerU) {
      const steps = 16;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const wave = Math.sin(phase - u * 2.9) * (u * u * 2.8);
        const s = dir * (3.2 + Math.pow(u, 0.78) * 15.4 + Math.sin(u * Math.PI) * 1.8 + wave * 0.45);
        const fwd = 1.5 + Math.sin(u * Math.PI * 0.85) * 4.0 + wave * 0.55;
        const z = 10.8 + Math.sin(u * Math.PI * 0.58) * 28.0 - Math.pow(u, 2.3) * 4.2 + wave * 0.30;
        pts.push(to3(s, fwd, z));
      }

      // Fine plump golden comb-like feathery barbs fanning cleanly in 3D space from both sides of shaft!
      for (let i = 2; i < steps; i += 1) {
        const u = i / steps;
        const p = pts[i];
        const env = Math.sin(Math.pow(u, 0.85) * Math.PI) * (1 - Math.pow(u, 3.0) * 0.35);
        const outerL = 2.0 + env * 6.4;
        const innerL = 1.8 + env * 5.2;
        const fl = Math.sin(phase * 2 - u * 5.0) * 0.55;
        const isG = Math.abs(u - shimmerU) < 0.14;
        const baseS = 3.2 + Math.pow(u, 0.78) * 15.4 + Math.sin(u * Math.PI) * 1.8;
        const baseF = 1.5 + Math.sin(u * Math.PI * 0.85) * 4.0;
        const baseZ = 10.8 + Math.sin(u * Math.PI * 0.58) * 28.0 - Math.pow(u, 2.3) * 4.2;

        const outP = to3(dir * (baseS + outerL * 0.90), baseF - 1.2, baseZ - 1.8 + fl);
        const inP = to3(dir * (baseS - innerL * 0.84), baseF + 1.5, baseZ + 2.2 - fl * 0.5);
        line3(p, outP, isG ? S5 : S3);
        line3(p, inP, isG ? S5 : S2);
        if (i % 2 === 0) {
          line3([p[0], p[1], p[2] - 0.9], [outP[0], outP[1], outP[2] - 0.9], S1);
          ell(outP[0], outP[1], outP[2], 0.85, 0.85, 0.85, isG ? GOLD_B : GOLD);
        }
      }

      // Sculpted central golden curved shaft with pulsing shimmer
      chain(pts, 1.45, 0.85, (u) => Math.abs(u - shimmerU) < 0.16 ? GOLD_B : GOLD);
      const tip = pts[pts.length - 1];
      ell(tip[0], tip[1], tip[2], 1.3, 1.3, 1.3, GOLD_B);
    }

    drawAntenna(-1, ph, shL);
    drawAntenna(1, ph + 1.9, shR);

    // Floating golden pollen/scent sparkle motes drifting past
    const m1 = Math.sin(ph * 2);
    if (m1 > 0.15) star(to3(Math.sin(ph) * 4, 3, 30 + m1 * 3), m1 > 0.65 ? 2 : 1, hx("#f5be36"));
    const m2 = Math.sin(ph * 2 + 2.2);
    if (m2 > 0.25) star(to3(-15, 1, 34 + m2 * 2), 2, hx("#ffe26b"));
    const m3 = Math.sin(ph * 2 + 4.4);
    if (m3 > 0.25) star(to3(15, 1, 33 + m3 * 2), 2, hx("#ffe26b"));
  }

  const LX = -0.32, LY = 0.46, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; lines = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = p.mat[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // Draw feathery barbs underneath outer silhouette outline pass
    for (const s of lines) {
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3 && !col[y * size + x]) {
          col[y * size + x] = s[2]; buf[y * size + x] = s[2];
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return moth_feathery_antennae_iso;
},
function(){
const brass_botanical_mobile_iso = (() => {
  // 真鍮の葉が巡る吊り下げ飾り　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 22, 42], L = [255, 248, 210];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffef4"), GOLDG = hx("#ffe878");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(1.0, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    wire(a, b, c) { lines.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || GOLDG]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    // Thin vertical suspension wires behind/to parts
    for (const l of lines) {
      const a = l[0], b = l[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + 2) {
          put(x, y, l[2]);
          if (x > 2 && !buf[i - 1]) put(x - 1, y, OUT);
          if (x < size - 3 && !buf[i + 1]) put(x + 1, y, OUT);
        }
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const BRASS = ramp("#d9a232", 0.52);
  const BRASS_HI = ramp("#f0c650", 0.42);
  const COPPER = ramp("#b8642c", 0.55);
  const WIRE_C = hx("#c9942c");

  // 打ち出しの凹みと葉脈模様の真鍮リーフ
  function drawLeaf3D(pos, rx, ry, rz, yaw, tilt, sheen) {
    S.grp(() => {
      const M = mul(Rz(yaw), mul(Ry(tilt), Rx(0.22)));
      S.rot(M, [0, 0, 0], pos);
      const pat = (x, y, z) => {
        const v = z / rz;
        if (Math.abs(v) > 0.99) return null;
        // 細長いボタニカルの葉先くびれ
        const w = Math.pow(Math.max(0, 1 - v * v), 0.72) * (1 - 0.18 * v);
        if (Math.abs(x / rx) > w) return null;
        const dent = Math.sin(x * 1.4 + z * 0.9) * Math.cos(z * 1.2) * 0.25;
        if (Math.abs(x) < 0.75 && v > -0.85 && v < 0.85) return COPPER;
        if (Math.abs(v - sheen) < 0.24 || dent > 0.22) return BRASS_HI;
        return BRASS;
      };
      S.ell(0, 0, 0, rx, ry, rz, BRASS, pat);
      S.ball([0, 0, rz * 0.86], 1.25, COPPER);
      S.end();
    }, true);
  }

  function build(t) {
    const a = t * Math.PI * 2 / N;
    const sway = Math.sin(a) * 0.08;

    // 1. 天井リングフック（上部z=29..32）
    const ringPts = [];
    for (let i = 0; i <= 10; i++) {
      const ang = i * Math.PI * 2 / 10;
      ringPts.push([Math.cos(ang) * 2.6, Math.sin(ang) * 2.6, 30.2 + Math.sin(ang) * 2.4]);
    }
    S.chain(ringPts, 0.9, 0.9, BRASS_HI, 1.0);
    S.wire([0, 0, 27.5], [0, 0, 18.5], WIRE_C);
    S.ball([0, 0, 18.5], 2.0, COPPER);

    // 2. 上段旋回アーム（真鍮の緩やかなアーチ棒）
    const a1 = a + 0.35;
    const arm1A = [Math.cos(a1) * 22, Math.sin(a1) * 22, 16.5];
    const arm1B = [-Math.cos(a1) * 19, -Math.sin(a1) * 19, 14.5];
    const arm1Pts = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      arm1Pts.push([
        arm1A[0] + (arm1B[0] - arm1A[0]) * u,
        arm1A[1] + (arm1B[1] - arm1A[1]) * u,
        arm1A[2] + (arm1B[2] - arm1A[2]) * u + Math.sin(u * Math.PI) * 5.2
      ]);
    }
    S.chain(arm1Pts, 1.05, 1.05, BRASS_HI, 1.6);
    S.ball(arm1A, 1.5, COPPER);
    S.ball(arm1B, 1.5, COPPER);

    // 中軸から吊るされる下段ハブ
    const mid = [Math.cos(a1 + Math.PI) * 3.5, Math.sin(a1 + Math.PI) * 3.5, 4.0];
    S.wire([0, 0, 17.5], mid, WIRE_C);
    S.ball(mid, 2.2, BRASS_HI);

    // 3. 下段旋回アーム（三方向に広がる枝）
    const a2 = -a * 1 + 1.1;
    const tips = [0, 1, 2].map(i => {
      const ang = a2 + i * Math.PI * 2 / 3;
      const rad = i === 0 ? 18 : (i === 1 ? 16 : 15);
      return [mid[0] + Math.cos(ang) * rad, mid[1] + Math.sin(ang) * rad, -2.5 + (i === 2 ? -3.0 : 0.8 * i)];
    });
    for (const tp of tips) {
      const mPt = [(mid[0] + tp[0]) * 0.5, (mid[1] + tp[1]) * 0.5, mid[2] + 1.6];
      S.chain([mid, mPt, tp], 0.95, 0.9, BRASS, 1.6);
      S.ball(tp, 1.35, COPPER);
    }

    // 4. 五枚の打ち出し真鍮リーフ（3D旋回・高さ段差で立体的に巡る）
    const leaves = [
      { top: arm1A, drop: 10.5, rx: 6.2, ry: 2.0, rz: 10.2, yaw: a1 + 0.95, tilt: sway + 0.14, ph: 0.0 },
      { top: arm1B, drop: 10.0, rx: 5.8, ry: 1.9, rz: 9.4, yaw: a1 + 2.25, tilt: -sway - 0.12, ph: 1.2 },
      { top: tips[0], drop: 9.8, rx: 5.6, ry: 1.85, rz: 9.0, yaw: a2 + 0.45, tilt: sway + 0.18, ph: 2.3 },
      { top: tips[1], drop: 9.6, rx: 5.4, ry: 1.8, rz: 8.8, yaw: a2 + 2.0, tilt: -sway + 0.1, ph: 3.6 },
      { top: tips[2], drop: 9.4, rx: 5.2, ry: 1.75, rz: 8.5, yaw: a2 + 3.6, tilt: sway - 0.16, ph: 4.8 }
    ];
    for (const lf of leaves) {
      const lp = [lf.top[0], lf.top[1], lf.top[2] - lf.drop];
      S.wire(lf.top, [lp[0], lp[1], lp[2] + lf.rz * 0.85], WIRE_C);
      const sheen = Math.sin(a * 2 + lf.ph) * 0.75;
      drawLeaf3D(lp, lf.rx, lf.ry, lf.rz, lf.yaw, lf.tilt, sheen);
      // 葉が正面を向いたときのきらめき
      const tw = (t - Math.round(lf.ph * 7) + N) % N;
      if (tw < 8) S.star([lp[0] - 1, lp[1] + 2, lp[2] + 2], [0, 1, 2, 3, 2, 1, 0, 0][tw], GOLDG);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brass_botanical_mobile_iso;
},
function(){
const spice_drying_tower_iso = (() => {
  // 赤い唐辛子を干す土壁の乾燥塔　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 22, 46], L = [255, 242, 214];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fff6de"), DUST = hx("#ecc798");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const row = y * size;
        const sy = (y + 0.5 - OY) / K;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const CLAY = ramp("#c68652", 0.52);
  const CLAY_D = ramp("#9a6239", 0.55);
  const BASE = ramp("#7d6250", 0.5);
  const WOOD = ramp("#6e3f22", 0.52);
  const DOOR = ramp("#2e1810", 0.45);
  const CHILI = ramp("#d92a28", 0.58);
  const CHILI_B = ramp("#f04a30", 0.45);
  const STEM = ramp("#4f7a26", 0.5);

  function adobePat(x, y, z, nz) {
    if (nz > 0.5) return ((Math.floor(x * 1.1) + Math.floor(y * 1.1)) % 7 === 0) ? CLAY_D : CLAY;
    const row = Math.floor(z / 4.2);
    const u = Math.abs(x) > Math.abs(y) ? y : x;
    const mort = (z % 4.2 < 0.7) || (((u + (row % 2) * 3.5 + 40) % 7.0) < 0.75);
    return mort ? CLAY_D : CLAY;
  }

  // 唐辛子の房束（ristra）1本 — 高速・揺らめく立体（行列変換なし）
  function ristra(ax, ay, az, isRight, swing, glint) {
    const sw = swing * 7.5;
    S.grp(() => {
      S.ell(ax, ay, az - 0.9, 1.8, 1.8, 1.3, STEM);
      S.ell(ax + (isRight ? 0 : sw * 0.45), ay + (isRight ? sw * 0.45 : 0), az - 3.6, isRight ? 1.5 : 2.3, isRight ? 2.3 : 1.5, 2.7, glint ? CHILI_B : CHILI);
      S.ell(ax + (isRight ? 0 : sw), ay + (isRight ? sw : 0), az - 7.0, isRight ? 1.35 : 1.9, isRight ? 1.9 : 1.35, 2.4, CHILI);
    }, true);
  }

  function build(t) {
    const a = t * Math.PI * 2 / N;
    const wind = Math.sin(a) * 0.14 + Math.sin(a * 2 + 0.5) * 0.05;
    const glintI = Math.floor(t / 6) % 8;

    // 1. 先に手前の乾燥バー＋唐辛子束＋塔本体を描いて奥の計算を高速化！
    for (const bz of [34.5, 25.0]) {
      S.box(0, 15.6, bz, 15.0, 0.85, 0.85, WOOD);
      S.box(15.6, 0, bz, 0.85, 15.0, 0.85, WOOD);
    }
    const slotsL = [
      [-9.4, 34.0], [-3.2, 34.0], [3.2, 34.0], [9.4, 34.0],
      [-9.4, 24.5], [9.4, 24.5]
    ];
    slotsL.forEach(([x, z], i) => {
      ristra(x, 16.0, z, false, wind + Math.sin(a + i * 1.1) * 0.08, glintI === i);
    });
    const slotsR = [
      [-9.0, 34.0], [-3.0, 34.0], [3.0, 34.0], [9.0, 34.0],
      [-8.5, 24.5], [8.5, 24.5]
    ];
    slotsR.forEach(([y, z], i) => {
      ristra(16.0, y, z, true, -wind + Math.sin(a + i * 1.3 + 0.8) * 0.08, glintI === (i + 2) % 8);
    });

    // 2. 四角い日干しレンガ塔本体＋屋上胸壁＋基礎石段
    S.box(0, 0, 23.0, 14.0, 14.0, 19.0, CLAY, (x, y, z, nz) => {
      if (nz > 0.5) {
        return (Math.abs(x + 1.0) < 7.6 && Math.abs(y + 1.0) < 6.8)
          ? (((Math.floor(x * 1.4) + Math.floor(y * 1.3)) % 3 === 0) ? CHILI_B : CHILI)
          : CLAY;
      }
      if (y > 13.5 && Math.abs(x) < 4.3 && z < 14.5) {
        if (z < 11.2 || (x * x + (z - 11.2) * (z - 11.2) < 17)) return DOOR;
      }
      if (y > 13.5 && Math.abs(x) < 2.8 && z > 35 && z < 38.5) return DOOR;
      if (z > 38.3 && z < 40.1 && (y > 13.5 || x > 13.5)) {
        const u = y > 13.5 ? x : y;
        if (Math.abs((u + 12) % 6.5 - 3.25) < 1.1) return WOOD;
      }
      if (x > 13.5 && Math.abs(y) < 3.0 && z > 9 && z < 15.5) return Math.abs(y) < 0.55 ? WOOD : DOOR;
      return adobePat(x, y, z, nz);
    });
    S.box(0, 14.4, 15.8, 5.4, 0.9, 1.0, WOOD);

    // 屋上胸壁（1つのボックス＋中央繰り抜きで超高速！赤い乾燥シートは塔本体の屋上面に描画）
    const Z0 = 42.0;
    S.box(0, 0, Z0 + 2.0, 14.0, 14.0, 2.2, CLAY, (x, y, z) => {
      if (Math.abs(x) < 10.8 && Math.abs(y) < 10.8) return null;
      if (z > Z0 + 1.5) {
        const u = Math.abs(x) > Math.abs(y) ? y : x;
        if (Math.abs(u) > 3.2 && Math.abs(u) < 7.0) return null;
      }
      return CLAY;
    });

    // 3. 基礎の石段台座
    S.box(0, 0, 2.2, 18.5, 18.5, 2.2, BASE, (x, y, z, nz) => {
      if (nz > 0.5) return BASE;
      return (Math.floor(z) === 2 || ((x + y + 40) % 6 < 0.7)) ? CLAY_D : BASE;
    });

    // 6. 乾いた風に舞う砂ぼこり粒
    const d1 = (t + 5) % N;
    if (d1 < 22) S.dot([16 + d1 * 0.5, -14, 38 + Math.sin(d1 * 0.3) * 2], DUST);
    const d2 = (t + 26) % N;
    if (d2 < 20) S.dot([18 + d2 * 0.35, 10, 6 + Math.sin(d2 * 0.3) * 2], WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return spice_drying_tower_iso;
},
function(){
const ribbon_maypole_dance_iso = (() => {
  // 虹色の紐が編まれる五月柱遊び　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 22, 54], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728");

  let prims = [], petals = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    chain(pts, r0, r1, mat) {
      S.grp(() => {
        for (let j = 0; j < pts.length; j++) {
          const p = pts[j], r = r0 + (r1 - r0) * j / Math.max(1, pts.length - 1);
          S.ell(p[0], p[1], p[2], r, r, r, mat);
        }
      }, true);
    },
    petal(p, c) { const s = scr(p[0], p[1], p[2]); petals.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; petals = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const pt of petals) {
      put(pt[0], pt[1], pt[2]);
      if (!buf[pt[1] * size + pt[0] - 1]) put(pt[0] - 1, pt[1], OUT);
      if (!buf[pt[1] * size + pt[0] + 1]) put(pt[0] + 1, pt[1], OUT);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const SOIL = ramp("#7d563c", 0.52);
  const GRASS = ramp("#56ab3a", 0.48);
  const POLE = ramp("#eef2fa", 0.36);
  const GOLD = ramp("#ebba42", 0.48);
  const LEAF = ramp("#3c9142", 0.52);
  const RIBS = [
    ramp("#e83d4a", 0.48),
    ramp("#f5bd2e", 0.42),
    ramp("#3484e8", 0.48),
    ramp("#3ab55a", 0.48)
  ];
  const FLOWERS = [ramp("#ff6e9c", 0.35), ramp("#ffe054", 0.3), ramp("#fff8fc", 0.25), ramp("#68baff", 0.35)];

  function build(t) {
    const a = t * Math.PI * 2 / N;

    // 1. 円形の芝生マウンド台座（土層＋緑の芝生上面）
    S.cyl(0, 0, -2.5, 0.5, 22.0, 22.0, SOIL);
    S.cyl(0, 0, 0.5, 3.0, 22.8, 22.0, GRASS);
    // 地面の小さな草花
    for (let i = 0; i < 6; i++) {
      const ang = i * Math.PI / 3 + 0.3;
      S.ball([Math.cos(ang) * 18.0, Math.sin(ang) * 18.0, 3.5], 1.5, FLOWERS[i % 4]);
    }

    // 2. 白い五月柱本体（上部に編まれていく虹色クロス縞！）
    S.cyl(0, 0, 3.0, 5.2, 4.4, 3.8, GOLD);
    S.cyl(0, 0, 5.0, 44.0, 3.0, 2.8, POLE, (x, y, z) => {
      if (z >= 18 && z <= 37) {
        const ang = Math.atan2(y, x);
        const s1 = Math.floor(((ang * 2.55) + z * 0.42 + t * 0.26 + 40) * 1.1) & 3;
        const s2 = Math.floor(((-ang * 2.55) + z * 0.42 + t * 0.26 + 40) * 1.1) & 3;
        return ((Math.floor(z + ang * 2) & 1) ? RIBS[s1] : RIBS[s2]);
      }
      return POLE;
    });

    // 3. 8本の虹色リボン（赤黄青緑が4本時計回り・4本反時計回りで滑らかに編み上がる！）
    for (let r = 0; r < 8; r++) {
      const dir = r % 2 === 0 ? 1 : -1;
      const startAng = r * Math.PI / 4 + dir * a;
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const z = 40.5 - u * 36.5;
        const flare = Math.pow(Math.max(0, (u - 0.12) / 0.88), 1.38) * 18.5;
        const rad = 3.6 + flare + Math.sin(u * 6 - a * 2 + r) * 0.9 * u;
        const th = startAng + dir * u * 2.4;
        pts.push([Math.cos(th) * rad, Math.sin(th) * rad, z]);
      }
      S.chain(pts, 1.55, 1.35, RIBS[r % 4]);
    }

    // 4. 頂点の花輪リースと黄金の飾り玉
    S.grp(() => {
      for (let i = 0; i < 12; i++) {
        const ang = i * Math.PI / 6 + a * 0.5;
        S.ball([Math.cos(ang) * 9.5, Math.sin(ang) * 9.5, 42.0], 2.8, LEAF);
      }
      for (let i = 0; i < 8; i++) {
        const ang = i * Math.PI / 4 + a * 0.5;
        S.ball([Math.cos(ang) * 10.6, Math.sin(ang) * 10.6, 43.2], 1.75, FLOWERS[i % 4]);
      }
    }, true);
    S.cyl(0, 0, 44.0, 46.2, 3.6, 2.2, GOLD);
    S.ball([0, 0, 48.2], 3.2, GOLD);

    // 5. 舞い散る小さな花びら2枚
    const p1 = (t / N) * 32;
    S.petal([20, -10 + Math.sin(a * 2) * 3, 40 - p1], FLOWERS[0][3]);
    const p2 = ((t + 22) % N) / N * 32;
    S.petal([-18 + Math.sin(a * 2 + 1.5) * 3, 14, 38 - p2], FLOWERS[1][3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ribbon_maypole_dance_iso;
},
function(){
const stained_glass_solderer_iso = (() => {
  // 鉛線を組むステンド窓ガラス師　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 50], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SMOKE = hx("#e6ecf8"), SMOKEL = hx("#8f98b3");

  let prims = [], sparks = [], mist = [], stamps = [];
  let nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(1.0, Math.min(r0, r1) * 0.75)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      }, true);
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 5), rows, pal]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    smoke(p, h, f) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + 48) % 9 >= 6) continue;
        mist.push([Math.round(s[0] + Math.sin(k * 0.6 - f * Math.PI / 12) * 1.4), s[1] - k]);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; mist = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, SMOKEL);
      }
    }
    for (const m of mist) put(m[0], m[1], SMOKE);
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = ramp("#804e2a", 0.52);
  const LEAD = ramp("#3b4354", 0.55);
  const GLA = ramp("#2b7ad6", 0.45);
  const GLB = ramp("#3bb8dc", 0.40);
  const GLG = ramp("#f0b83a", 0.38);
  const GLW = flat("#c8f2ff");
  const SKIN = ramp("#f2be9f", 0.38);
  const HAIR = ramp("#613624", 0.55);
  const SHIRT = ramp("#cfd8e8", 0.35);
  const APRON = ramp("#2c68ba", 0.48);
  const BOOT = ramp("#4a2d20", 0.55);
  const BRASS = ramp("#d9a232", 0.48);
  const IRON = ramp("#8f9cb5", 0.48);
  const SPARK = hx("#ffe052");
  const G_PAL = { G: hx("#f0c850"), L: hx("#78e2fa"), B: hx("#2480b8"), K: OUT, W: WHITE, P: hx("#f59692"), M: hx("#9c4e4c") };

  function build(t) {
    const a = t * Math.PI * 2 / N;
    const bob = Math.sin(a * 2) * 0.9;
    const tipMove = Math.sin(a) * 3.0;
    const sweep = (t % 24) * 1.4 - 16;

    // 1. 左手前の木製作業台と青いステンドグラスパネル
    S.grp(() => {
      S.box(-18, -1, 5.5, 2.0, 2.0, 5.5, WOOD);
      S.box(-18, 17, 5.5, 2.0, 2.0, 5.5, WOOD);
      S.box(2, -1, 5.5, 2.0, 2.0, 5.5, WOOD);
      S.box(2, 17, 5.5, 2.0, 2.0, 5.5, WOOD);
      S.box(-8, 8, 12.2, 13.0, 12.0, 1.8, WOOD);
    });
    // ステンドグラス板（鉛線グリッド・中央の金菱形・光沢スイープ）
    S.box(-8, 8, 15.0, 10.6, 9.6, 1.1, LEAD, (x, y, z, nz) => {
      if (nz < 0.5) return LEAD;
      const dx = x + 8, dy = y - 8;
      if (Math.abs(dx) > 9.4 || Math.abs(dy) > 8.4) return LEAD;
      if (Math.abs(dx) + Math.abs(dy) < 3.8) return Math.abs((dx + dy) - sweep * 0.4) < 1.2 ? GLW : GLG;
      if (Math.abs(dx) < 0.7 || Math.abs(dy) < 0.7 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.9) return LEAD;
      if (Math.abs((dx - dy) - sweep) < 1.4) return GLW;
      return dx * dy > 0 ? GLA : GLB;
    });

    // 2. 職人フィギュア（右手奥から左手のガラスへ視線とこてを向ける）
    const fx = 10, fy = -2;
    // ブーツ
    S.ell(fx - 2.6, fy + 2.8, 2.6, 2.6, 3.6, 2.6, BOOT);
    S.ell(fx + 2.8, fy - 2.4, 2.6, 2.6, 3.6, 2.6, BOOT);
    // 青い作業エプロン胴体＆白シャツ肩
    S.cyl(fx, fy, 4.5, 22.0 + bob, 7.6, 6.2, APRON, (x, y, z) => {
      if (z > 19.5 + bob && Math.abs(x - fx) > 3.5) return SHIRT;
      if (z > 16.5 + bob && z < 19.0 + bob && (Math.abs(x - fx - 3) < 1.2 || Math.abs(y - fy - 3) < 1.2)) return BRASS;
      if (z > 10 && z < 15.5 && x < fx && y > fy - 2 && y < fy + 4) return (z > 14 ? BRASS : APRON);
      return APRON;
    });
    // 白シャツ袖＋腕
    S.chain([[fx - 4, fy - 4, 20 + bob], [fx - 6, fy + 4, 17 + bob]], 2.6, 2.1, SHIRT);
    S.ball([fx - 6.5, fy + 5.2, 16.8 + bob], 2.0, SKIN);
    // ハンダごて（手前からステンドグラスの鉛線上へ）
    const tip = [-6.5 + tipMove, 6.5 - tipMove * 0.4, 16.2];
    const hand = [fx - 4.8, fy + 5.5, 17.5 + bob];
    S.chain([hand, [-1.5, 4.2, 17.2 + bob * 0.5]], 1.45, 1.4, WOOD);
    S.chain([[-1.5, 4.2, 17.2 + bob * 0.5], tip], 0.9, 0.7, IRON);
    // 支える左手
    S.chain([[fx + 3, fy + 4, 20 + bob], [-1, 14, 16.5]], 2.3, 1.8, SHIRT);
    S.ball([-1.5, 14.5, 16.5], 1.9, SKIN);

    // 頭部（丸い立体ヘッド＋保護眼鏡＋ふわ髪）
    const hz = 31.2 + bob;
    S.grp(() => {
      S.ball([fx, fy, hz], 9.4, SKIN);
      // 後ろと上の茶髪キャップ（前面の保護眼鏡をしっかり見せる配置）
      S.ell(fx + 2.6, fy - 2.6, hz + 2.0, 9.2, 9.2, 8.2, HAIR);
      S.ell(fx + 5.2, fy - 5.2, hz - 0.5, 6.2, 6.2, 6.0, HAIR);
      S.ell(fx - 1.2, fy + 0.4, hz + 6.8, 8.0, 8.0, 3.8, HAIR);
    }, true);
    // 左前面の顔スタンプ（保護眼鏡＋優しい頬・口）
    S.stamp([fx - 4.4, fy + 7.6, hz - 0.4], [
      ".GGGG.GGGG.",
      "GLLWGGLLWGG",
      "GKKBGGKKBGG",
      ".GGGG.GGGG.",
      ".P...M...P."
    ], G_PAL, 14);

    // 3. ハンダ先端の光＆細い煙＆ガラスきらめき
    if ((t % 8) < 5) S.star([tip[0], tip[1], tip[2] + 1.0], 2, SPARK);
    S.smoke([tip[0], tip[1], tip[2] + 3.0], 13, t);
    const tw1 = (t - 6 + N) % N;
    if (tw1 < 10) S.star([-13, 11, 17.5], [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][tw1], hx("#a6dcff"));
    const tw2 = (t - 28 + N) % N;
    if (tw2 < 10) S.star([-4, 4, 17.5], [0, 1, 2, 2, 1, 0, 0, 0, 0, 0][tw2], hx("#ffe06e"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return stained_glass_solderer_iso;
},
function(){
const lace_fingerless_gloves_iso = (() => {
  // 指先が出る白いレース手袋　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [66, 74, 118], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.45), L].map(pack);
  }
  const OUT = hx("#2b2342"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.82 ? 4 : l > 0.45 ? 3 : l > 0.08 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const LACE = ramp("#eef2fa", 0.44);
  const LACE_HOLE = ramp("#7684b0", 0.55);
  const LACE_SH = [hx("#dfe7f7"), hx("#eef2fa"), WHITE, WHITE, WHITE];
  const RIB = ramp("#6e90cc", 0.48);
  const PEARL = ramp("#ffffff", 0.28);

  function glove3D(pos, yaw, pitch, roll, flip, sheen, wave) {
    S.grp(() => {
      const M = mul(Rz(yaw), mul(Rx(pitch), Ry(roll)));
      S.rot(M, [0, 0, 0], pos);

      // 手のひら・手の甲のふっくら立体（透かしレース網目模様＋滑る白光沢）
      const lacePat = (x, y, z) => {
        if (Math.abs(x * 0.7 + z * 0.9 - sheen) < 1.9) return LACE_SH;
        const dm = Math.abs(((x + z) % 4.0 + 4.0) % 4.0 - 2.0) + Math.abs(((x - z) % 4.0 + 4.0) % 4.0 - 2.0);
        if (Math.hypot(x, z - 2) < 3.5 && Math.hypot(x, z - 2) > 1.3) return LACE_SH;
        return dm < 1.45 ? LACE_HOLE : LACE;
      };
      S.ell(0, 0, 1.5, 9.0, 4.4, 11.2, LACE, lacePat);

      // 4本のオープンフィンガー袖（縁が少し揺れる）
      const fPos = [[-6.2, 13.8], [-2.1, 15.8], [2.1, 15.4], [6.1, 13.0]];
      fPos.forEach(([fx, fz], i) => {
        const dz = Math.sin(wave + i * 0.8) * 1.1;
        S.cyl(fx * flip, 0, 8.8, fz + dz, 2.3, 2.1, LACE, (x, y, z) => z > fz + dz - 1.5 ? LACE_SH : LACE);
      });
      // 親指カフ
      S.ell(-8.8 * flip, 1.0, 2.5, 3.0, 2.6, 5.2, LACE);

      // 手首のサテンリボン＋パール玉（くっきり見える配置）
      S.cyl(0, 0, -10.2, -6.8, 7.9, 8.1, RIB);
      S.ell(-3.4 * flip, 5.6, -8.5, 3.0, 2.0, 2.1, RIB);
      S.ell(3.4 * flip, 5.6, -8.5, 3.0, 2.0, 2.1, RIB);
      S.ball([0, 6.2, -8.5], 2.1, PEARL);

      // スカラップ・フリル手首カフ（波形フレアのスカート！）
      S.cyl(0, 0, -18.0, -9.5, 11.6, 7.6, LACE, (x, y, z) => {
        const ang = Math.atan2(y, x);
        const rim = -17.5 + Math.sin(ang * 7 + wave) * 1.2;
        if (z < rim) return null;
        if (z < rim + 2.2) return LACE_SH;
        return Math.sin(ang * 7) > 0.25 ? LACE_SH : (Math.abs(Math.sin(ang * 7)) < 0.28 ? LACE_HOLE : LACE);
      });
      S.end();
    }, true);
  }

  function build(t) {
    const a = t * Math.PI * 2 / N;
    const sheen = -16 + (t % 32) * 1.1;
    const liftL = Math.sin(a + 0.3) * 1.8;
    const liftR = Math.sin(a + 1.9) * 1.8;

    // 立体的に並んだ純白のショートレース手袋ペア
    glove3D([-13.2, -3.0, 3.5 + liftL], -0.45, -0.42 + Math.sin(a) * 0.08, -0.18, 1, sheen, a * 2);
    glove3D([13.2, 3.0, -1.5 + liftR], 0.38, -0.35 + Math.sin(a + 1.4) * 0.08, 0.2, -1, sheen - 6, a * 2 + 1.6);

    // パールと指先縁のきらめき
    const t1 = (t - 4 + N) % N;
    if (t1 < 10) S.star([-15, -3, 18 + liftL], [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][t1], hx("#dce8ff"));
    const t2 = (t - 26 + N) % N;
    if (t2 < 10) S.star([14, 11, -7 + liftR], [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][t2], hx("#dce8ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lace_fingerless_gloves_iso;
}
]);
