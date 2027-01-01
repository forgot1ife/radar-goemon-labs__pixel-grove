window.pixelBatch("9461-iso",[
function(){
const mon_mud_slime_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), grpEdge = new Uint8Array(len);
  const OX = 40, OY = 54, K = 0.84;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [34, 16, 28], hi = [255, 232, 198];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.28), mix(b, hi, 0.62)].map(pack);
  }
  const hx = h => pack(rgb(h));
  const INK = hx("#211417"), DARK = hx("#160f12"), EYEHI = hx("#f2dfc2"), GLOSS = hx("#f0cfa8");

  const mud = ramp("#6e432e", 0.6);
  const mudDark = ramp("#4b2c20", 0.55);
  const mudLite = ramp("#8f5d3e", 0.48);
  const mudGloss = ramp("#c79367", 0.42);
  const moss = ramp("#628038", 0.5);
  const grit = ramp("#3b231b", 0.45);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  let prims = [], stamps = [], specks = [], gid = 0, nid = 0, crisp = false;
  function proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 0, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: crisp });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid, s: crisp });
  }
  function group(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  function shade(l, x, y) {
    const d = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.1;
    const v = l + d;
    return v > 0.88 ? 4 : v > 0.56 ? 3 : v > 0.14 ? 2 : v > -0.34 ? 1 : 0;
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const ox = (X0 - c[0]) / rx, oy = (Y0 - c[1]) / ry, oz = -c[2] / rz;
      const dx = 1 / rx, dy = 1 / ry, dz = 1 / rz;
      const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (ox + hs * dx) / rx, ny = (oy + hs * dy) / ry, nz = (oz + hs * dz) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = X0 + hs; hy3 = Y0 + hs; hz3 = hs;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; }

  function drawBubble(x, y, z, r, phase) {
    if (phase < 0.72) {
      const p = phase / 0.72;
      const rr = Math.max(1.2, r * (0.42 + 0.78 * p));
      const bz = z + p * 3.8;
      group(() => {
        ell(x, y, bz, rr, rr, rr * 0.92, mudLite, (px, py, pz) => (pz > bz + rr * 0.35 && px < x ? mudGloss : mudLite));
      }, true);
      if (rr >= 2.2) {
        const s = proj(x - rr * 0.35, y + rr * 0.25, bz + rr * 0.45);
        specks.push([s[0], s[1], GLOSS]);
      }
    } else {
      const p = (phase - 0.72) / 0.28;
      const sp = r + 1.8 + p * 5.0;
      const bz = z + 2.8 + p * 4.5;
      for (let i = 0; i < 6; i++) {
        const ang = i * Math.PI / 3 + 0.3;
        const dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp;
        const s = proj(x + dx, y + dy, bz + Math.sin(ang * 2) * 1.4);
        if (p < 0.52 && i % 2 === 0) {
          specks.push([s[0], s[1], mudGloss[3]]);
          specks.push([s[0] + 1, s[1], INK]);
          specks.push([s[0] - 1, s[1], INK]);
          specks.push([s[0], s[1] + 1, INK]);
          specks.push([s[0], s[1] - 1, INK]);
        } else {
          specks.push([s[0], s[1], mudGloss[4]]);
        }
      }
    }
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const sq = Math.sin(a * 2);
    const sx = 20.5 + sq * 1.7;
    const sz = 16.5 - sq * 1.8;

    // Ground puddle skirt
    group(() => {
      cyl(0, 0, -1.5, 2.2, 24.5 + sq * 1.1, 22.8 + sq * 1.1, mudDark, (x, y, z) => {
        const d = Math.hypot(x, y);
        return d > 19.5 ? mudDark : d > 14 ? mud : mudLite;
      });
      ell(-18 + sq, 12, 0.2, 6.2, 4.6, 2.3, mudDark);
      ell(19 - sq * 0.6, -10, 0.2, 6.6, 4.8, 2.4, mudDark);
      ell(6, 21 + sq * 0.5, 0.1, 5.4, 4.4, 2.0, mudDark);
      ell(-12, -19, 0.2, 5.6, 4.8, 2.2, mudDark);
      ell(-17, 17, 1.0, 2.1, 1.8, 1.4, grit);
      ell(19, 6, 1.0, 2.2, 1.9, 1.3, grit);
    }, false);

    // Main gelatinous mud dome
    group(() => {
      ell(0, 0, sz * 0.72 + 1.5, sx, sx, sz, mud, (x, y, z) => {
        if (z < 5.5) return mudDark;
        if (z > sz * 1.18 && x < -1 && y > -2) return mudGloss;
        if (Math.sin(x * 0.35 + y * 0.32) > 0.78 && z > 10) return mudLite;
        return mud;
      });
      // Soft heavy bottom flare sitting onto puddle
      ell(0, 0, 5.0, sx + 2.8, sx + 2.8, 6.0, mudDark, (x, y, z) => z > 6.5 ? mud : mudDark);
      // Drooping mud horn crest on top
      ell(-1.2 + Math.sin(a) * 1.6, 0.8 + Math.cos(a) * 1.2, sz * 1.65 + 1.2, 7.2, 7.0, 5.6, mud, (x, y, z) => z > sz * 1.85 ? mudLite : mud);
      ell(-2.2 + Math.sin(a) * 2.2, 1.4 + Math.cos(a) * 1.6, sz * 1.95 + 1.2, 4.0, 3.8, 3.4, mudLite);

      // Dripping mud lobes oozing down visible faces
      ell(-7, 18.2, 6.8 + Math.sin(a * 2 + 0.4) * 1.2, 4.2, 3.4, 6.2, mud, (x, y, z) => z < 4 ? mudDark : mudLite);
      ell(7, 17.6, 6.2 + Math.cos(a * 2) * 1.1, 4.0, 3.2, 5.8, mud, (x, y, z) => z < 4 ? mudDark : mud);
      ell(17.8, 6, 6.6 + Math.sin(a * 2 + 1.8) * 1.1, 3.3, 4.1, 6.0, mudDark, (x, y, z) => z > 9 ? mud : mudDark);
      ell(17.2, -7, 7.2 + Math.cos(a * 2 + 1.1) * 1.0, 3.0, 3.8, 5.5, mudDark);

      // Glossy highlight patch on top-left face
      ell(-9, 10, sz * 1.12, 4.8, 3.4, 3.0, mudGloss);
      ell(-13, 6, sz * 0.85, 2.2, 1.8, 1.8, mudGloss);
    }, false);

    // Swamp moss clumps on back-right / left shoulder
    group(() => {
      ell(10, -11, 20.5 - sq * 0.9, 3.6, 3.2, 2.4, moss);
      ell(13.2, -9, 19.2 - sq * 0.9, 2.4, 2.2, 1.8, moss);
      ell(7.5, -13, 19.6 - sq * 0.9, 2.2, 2.0, 1.7, moss);
      ell(-15.5, -5.5, 13.5 - sq * 0.5, 2.6, 2.4, 1.9, moss);
    }, true);

    // Tiny embedded mud grit pebbles
    ell(-6, 20.2, 4.0 - sq * 0.3, 1.4, 1.3, 1.2, grit);
    ell(14, 13.5, 5.2 + sq * 0.3, 1.5, 1.3, 1.2, grit);
    ell(18.5, 2.0, 11.2, 1.3, 1.2, 1.1, grit);

    // Perched small bubble near top shoulder
    ell(7, -2, 28.0 - sq * 1.5, 3.1, 3.1, 2.7, mudLite, (x, y, z) => z > 29 - sq * 1.5 ? mudGloss : mudLite);
    const sp = proj(6, -1, 30.2 - sq * 1.5);
    specks.push([sp[0], sp[1], GLOSS]);

    // Sleepy half-closed eyes on front-left curved dome face (+y side)
    const blink = t >= 34 && t <= 36;
    const eyeOpen = [
      ".KKKKKK.",
      "KDDDDDDK",
      ".KHHHKK.",
      ".KKKKKK.",
      "..KDDK.."
    ];
    const eyeShut = [
      "........",
      ".KKKKKK.",
      "..DDDD..",
      "........",
      "........"
    ];
    const mouthRows = Math.sin(a * 2 + 1) > 0.5 ? [
      "K..KK..K",
      ".KKDDKK.",
      "..KKKK..",
      "......M."
    ] : [
      "K..KK..K",
      ".KK..KK.",
      "......M.",
      "......K."
    ];
    const epal = { K: INK, D: DARK, H: EYEHI, M: mudGloss[3] };
    stamps.push([proj(-7.8, 17.8, 14.5 - sq * 0.9), blink ? eyeShut : eyeOpen, epal, 10]);
    stamps.push([proj(5.6, 17.2, 14.2 - sq * 0.9), blink ? eyeShut : eyeOpen, epal, 10]);
    stamps.push([proj(-1.2, 19.6, 8.8 - sq * 0.7), mouthRows, epal, 10]);

    // Swelling and popping mud bubbles around crown and sides
    drawBubble(-10.5, 5.0, 25.0 - sq, 3.9, ((t + 4) % 24) / 24);
    drawBubble(10.5, 4.0, 23.0 - sq, 3.4, ((t + 16) % 24) / 24);
    drawBubble(-17.0, 11.5, 11.0 - sq * 0.5, 2.8, ((t + 10) % 48) / 48);
    drawBubble(16.5, 9.5, 11.5 - sq * 0.5, 2.9, ((t + 32) % 48) / 48);
  }

  function render(t) {
    prims = []; stamps = []; specks = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); grpEdge.fill(0); buf.fill(0);
    const lx = -0.26, ly = 0.52, lz = 0.81;
    const ll = Math.hypot(lx, ly, lz);

    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; grpEdge[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll, x, y)];
          rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (grpEdge[j] ? 0.6 : 6.0)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = INK;
      }
    }
    for (const [s, rows, pal, tol] of stamps) {
      const h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) {
        for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
          if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) continue;
          const i = y * N + x;
          if (col[i] && dep[i] <= s[2] + tol) buf[i] = pal[ch];
        }
      }
    }
    for (const [x, y, c] of specks) put(x, y, c);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return mon_mud_slime_iso;
},
function(){
const mon_armor_ghost_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 37, OY = 60, K = 0.85;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [28, 16, 48], hi = [238, 245, 255];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.34), mix(b, hi, 0.72)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#1d1429")), VOID = pack(rgb("#0f081c"));
  const WISP_HI = pack(rgb("#f5dcff")), WISP_MD = pack(rgb("#c47bff")), WISP_DK = pack(rgb("#5a1f8f"));

  const steel = ramp("#5572ab", 0.55);
  const steelDark = ramp("#2f406b", 0.5);
  const bladeSteel = ramp("#95b2e6", 0.48);
  const gold = ramp("#dda32e", 0.52);
  const spirit = ramp("#9a42eb", 0.5);
  const spiritBright = flat("#f5dcff");
  const voidMat = flat("#0f081c");

  let prims = [], wisps = [], stamps = [], curM = null, curT = null, gid = 0, nid = 0, crisp = false;
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = crisp; o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function rot(M, p) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  function box(cx, cy, cz, a, b, c, mat, pat) {
    push(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    push(1, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    push(2, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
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
        if (den > 1e-8) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-8) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (ox - c[0]) / rx, v = (oy - c[1]) / ry, w = (oz - c[2]) / rz;
      const eu = dx / rx, ev = dy / ry, ew = dz / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const sw = za; za = zb; zb = sw; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = ox + hs * dx; hy3 = oy + hs * dy; hz3 = oz + hs * dz;
    return true;
  }

  function flamePlume(x, y, z, h, w, phase, dir) {
    for (let k = 0; k < h; k += 1.6) {
      const p = k / h;
      const fx = x + Math.sin(p * 4.5 - phase) * (1.8 * p + 0.5);
      const fy = y + Math.cos(p * 3.8 - phase) * (1.2 * p);
      const r = Math.max(0.8, w * (1 - p * 0.72));
      ell(fx, fy, z + k * dir, r, r, r * 1.15, p < 0.25 ? spiritBright : spirit);
    }
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const bob = Math.sin(a) * 2.4;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const swBob = Math.sin(a - 0.6) * 2.0;

    // Aura flame wisps floating around skirt void and shoulders
    grp(() => {
      flamePlume(-7, 6, 12 + bob, 9 + pulse * 2, 2.7, a * 2, -1);
      flamePlume(6, 7, 11 + bob, 10 + pulse * 2, 2.8, a * 2 + 1.3, -1);
      flamePlume(5, -6, 12 + bob, 9, 2.6, a * 2 + 2.4, -1);
      flamePlume(-8, -5, 12 + bob, 8, 2.5, a * 2 + 3.5, -1);
    }, false);

    // Floating ectoplasm orbs
    const orbs = [
      [-17, 11, 28 + Math.sin(a + 0.3) * 3.5, 2.2],
      [19, 13, 18 + Math.cos(a * 2) * 3.0, 2.0],
      [-15, -4, 42 + Math.sin(a * 2 + 1.8) * 2.5, 1.9]
    ];
    for (const [ox, oy, oz, r] of orbs) {
      const s = proj(ox, oy, oz);
      wisps.push([s[0], s[1], r]);
    }

    // Hollow tassets & skirt void
    grp(() => {
      cyl(0, 0, 11 + bob, 20 + bob, 11.2, 8.2, voidMat, (x, y, z) => (z < 14 + bob && Math.hypot(x, y) < 8 ? spirit : voidMat));
      box(-5.5, 8.6, 15.8 + bob, 4.2, 1.4, 5.2, steel, (x, y, z) => z < 12 + bob ? gold : (Math.floor(z - bob) % 4 === 0 ? steelDark : steel));
      box(5.5, 8.6, 15.8 + bob, 4.2, 1.4, 5.2, steel, (x, y, z) => z < 12 + bob ? gold : (Math.floor(z - bob) % 4 === 0 ? steelDark : steel));
      box(8.8, 0, 15.8 + bob, 1.4, 7.6, 5.2, steelDark, (x, y, z) => z < 12 + bob ? gold : steelDark);
    }, true);

    // Main hollow cuirass chestplate
    grp(() => {
      cyl(0, 0, 20 + bob, 36 + bob, 9.2, 11.6, steel, (x, y, z) => {
        if (z < 23.2 + bob && z > 20.4 + bob) return gold;
        if (z > 34.4 + bob) return Math.hypot(x, y) < 6.8 ? voidMat : steel;
        if (y > 8.2 && Math.abs(x) < 1.2 && z > 24 + bob && z < 33 + bob) return gold;
        if (y > 8.2 && Math.abs(z - (29 + bob)) < 1.1 && Math.abs(x) < 4.5) return gold;
        return steel;
      });
      // Center waist buckle with spirit gem
      box(0, 10.2, 22 + bob, 2.8, 1.3, 2.5, gold, (x, y, z) => Math.abs(x) < 1.1 && Math.abs(z - (22 + bob)) < 1.0 ? spiritBright : gold);
      // Hollow neck violet glow core
      ell(0, 0, 35.8 + bob, 5.8, 5.8, 2.2, voidMat, (x, y) => Math.hypot(x, y) < 3.4 ? (pulse > 0.45 ? spirit : voidMat) : voidMat);
    }, true);

    // Floating pauldrons & gauntlets
    grp(() => {
      ell(-13.8, 1.0, 32.5 + bob, 5.2, 6.2, 5.2, steel, (x, y, z) => z < 29 + bob ? gold : steel);
      ell(13.8, -1.0, 32.5 + bob, 5.2, 6.2, 5.2, steelDark, (x, y, z) => z < 29 + bob ? gold : steelDark);
      flamePlume(-14.5, 2.0, 26.5 + bob, 6.5, 2.2, a * 2 + 1.0, -1);
      ell(-15.5, 3.0, 19.5 + bob + Math.sin(a + 1.1) * 1.2, 3.6, 3.6, 4.0, steel);
    }, true);

    // Floating knight helmet with purple visor glow & crest flame
    grp(() => {
      flamePlume(0, -1, 50.5 + bob, 8.5, 2.4, a * 2 + 0.6, 1);
      cyl(0, 0, 37.8 + bob, 47.0 + bob, 8.4, 8.6, steel, (x, y, z) => {
        if (z > 44.0 + bob && z < 45.4 + bob) return gold;
        if (y > 6.2 && z > 40.6 + bob && z < 43.2 + bob && Math.abs(x) < 6.0) return voidMat;
        if (y > 6.2 && z > 37.8 + bob && z <= 41.2 + bob && Math.abs(x) < 1.5) return voidMat;
        return steel;
      });
      ell(0, 0, 47.0 + bob, 8.6, 8.6, 6.2, steel);
      box(0, 0, 52.8 + bob, 1.1, 7.6, 2.4, gold);
      // Glowing violet eyes inside visor
      const eyeC = pulse > 0.6 ? WISP_HI : WISP_MD;
      stamps.push([proj(-2.8, 8.7, 42.0 + bob), ["KK", "KK"], { K: eyeC }, 6]);
      stamps.push([proj(2.8, 8.7, 42.0 + bob), ["KK", "KK"], { K: eyeC }, 6]);
    }, true);

    // Right gauntlet gripping tall floating broadsword cleanly outside right shoulder!
    const sp = [21.5, -2.5, 22.0 + swBob];
    rot(mul(Ry(0.18), Rx(-0.12)), sp);
    grp(() => {
      // Sword pommel, grip, crossguard, gleaming diamond blade rising clearly beside shoulder
      ell(sp[0], sp[1], sp[2] - 8.2, 2.5, 2.5, 2.3, gold);
      cyl(sp[0], sp[1], sp[2] - 5.8, sp[2] + 2.8, 1.7, 1.7, spirit);
      box(sp[0], sp[1], sp[2] + 3.6, 6.8, 1.8, 1.4, gold);
      const sheenZ = sp[2] + 6 + ((t * 1.4) % 30);
      box(sp[0], sp[1], sp[2] + 17.5, 2.9, 1.0, 12.6, bladeSteel, (x, y, z) => {
        if (Math.abs(z - sheenZ) < 2.2) return spiritBright;
        return Math.abs(x - sp[0]) < 0.7 ? steelDark : bladeSteel;
      });
      cyl(sp[0], sp[1], sp[2] + 29.5, sp[2] + 36.2, 3.0, 0.35, bladeSteel, (x, y, z) => Math.abs(z - sheenZ) < 2.2 ? spiritBright : bladeSteel);
      // Right gauntlet wrapped around grip
      ell(sp[0], sp[1] + 0.6, sp[2] - 1.2, 3.6, 3.4, 3.6, steel);
    }, true);
    end();
  }

  function render(t) {
    prims = []; wisps = []; stamps = []; curM = null; curT = null; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.52, lz = 0.81, ll = Math.hypot(lx, ly, lz);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          if (!r) continue;
          const l = (nx * lx + ny * ly + nz * lz) / ll;
          const sh = l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.7 : 6.0)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = INK;
      }
    }
    for (const [s, rows, pal, tol] of stamps) {
      for (let j = 0; j < rows.length; j++) for (let k = 0; k < rows[0].length; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - 1 + k, y = s[1] - 1 + j;
        if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && col[y * N + x] && dep[y * N + x] <= s[2] + tol) buf[y * N + x] = pal[ch];
      }
    }
    for (const [wx, wy, r] of wisps) {
      const rr = Math.ceil(r);
      for (let dy = -rr - 1; dy <= rr + 1; dy++) for (let dx = -rr - 1; dx <= rr + 1; dx++) {
        const x = wx + dx, y = wy + dy;
        if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) continue;
        const d = Math.hypot(dx, dy);
        if (d <= r) buf[y * N + x] = d < r * 0.45 ? WISP_HI : WISP_MD;
        else if (d <= r + 1.0 && !buf[y * N + x]) buf[y * N + x] = WISP_DK;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return mon_armor_ghost_iso;
},
function(){
const mon_mini_yeti_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 57, K = 0.90;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), lo = [62, 74, 118], hi = [255, 255, 255];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.45), b, mix(b, hi, 0.35), mix(b, hi, 0.78)].map(pack);
  }
  const hx = h => pack(rgb(h));
  const INK = hx("#201c33"), EYE = hx("#161021"), WHITE = hx("#ffffff"), CHEEK = hx("#ff9cb8"), MOUTH = hx("#3b2847"), PUFF = hx("#f4f9ff"), PUFFL = hx("#8fb0d4");

  const fur = ramp("#d9e6f7", 0.52);
  const skin = ramp("#6aaee8", 0.54);
  const horn = ramp("#d4bc90", 0.56);
  const hornRing = ramp("#8c704f", 0.48);

  let prims = [], stamps = [], puffs = [], gid = 0, nid = 0, crisp = false;
  function proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: crisp });
  }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  function chain(pts, r0, r1, matFn) {
    grp(() => {
      for (let i = 0; i < pts.length; i++) {
        const p = i / Math.max(1, pts.length - 1);
        const r = r0 + (r1 - r0) * p;
        ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, matFn(p, i));
      }
    }, true);
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(a * 2)) * 2.8;
    const armWave = Math.sin(a * 2) * 8.5;
    const lLift = Math.sin(a * 2) > 0 ? 1.8 : 0;
    const rLift = Math.sin(a * 2) < 0 ? 1.8 : 0;

    // Fluffy stubby blue feet
    grp(() => {
      ell(-7.2, 5.2, 3.2 + lLift, 5.0, 5.8, 3.6, skin);
      ell(7.2, -3.5, 3.2 + rLift, 5.0, 5.8, 3.6, skin);
    }, true);

    // Plump fluffy white yeti body & head cloud
    const bz = 20.5 + bounce;
    grp(() => {
      ell(0, 0, bz, 16.0, 15.2, 16.8, fur);
      // Shaggy fur tufts orbiting body silhouette
      const tufts = [
        [0, 0, bz + 15.2, 6.0, 5.8, 4.6],
        [-8, 3, bz + 13.0, 5.2, 5.0, 4.4],
        [8, -3, bz + 13.0, 5.2, 5.0, 4.4],
        [-12, -5, bz + 4, 5.6, 5.6, 5.2],
        [12, 5, bz + 4, 5.6, 5.6, 5.2],
        [-11, 7, bz - 6, 5.8, 5.6, 5.0],
        [11, -7, bz - 6, 5.8, 5.6, 5.0],
        [0, -12, bz - 4, 6.2, 5.4, 5.0],
        [0, 11.5, bz - 8, 6.2, 5.4, 4.8],
        [-6, 12.2, bz - 9, 4.8, 4.5, 4.2],
        [6, 12.0, bz - 9, 4.8, 4.5, 4.2]
      ];
      for (const [tx, ty, tz, rx, ry, rz] of tufts) ell(tx, ty, tz, rx, ry, rz, fur);
      // Cute cowlick crown tuft waving gently
      ell(Math.sin(a * 2) * 1.4, Math.cos(a * 2) * 0.8, bz + 19.6, 3.0, 2.8, 3.2, fur);
    }, false);

    // Cheerful animated fluffy white arms with blue paw tips
    for (const side of [-1, 1]) {
      const lift = side < 0 ? -armWave : armWave;
      const sx = side * 14.5, sy = side < 0 ? 5.0 : -4.5, sz = bz + 1.5;
      const ex = side * 19.5, ey = side < 0 ? 11.0 : -6.5, ez = sz + lift;
      const pts = [];
      for (let i = 0; i <= 5; i++) {
        const p = i / 5;
        pts.push([sx + (ex - sx) * p, sy + (ey - sy) * p, sz + (ez - sz) * p]);
      }
      chain(pts, 4.6, 5.2, () => fur);
      ell(ex + side * 1.5, ey + (side < 0 ? 1.5 : -0.5), ez + (lift > 0 ? 2.8 : -2.6), 3.4, 3.2, 3.0, skin);
    }

    // Curved ivory horns on head
    for (const side of [-1, 1]) {
      const hpts = [];
      for (let i = 0; i <= 6; i++) {
        const p = i / 6;
        hpts.push([side * (9.5 + p * 6.5), side * -1.8 + p * 1.0, bz + 11.5 + p * 10.5 - p * p * 1.4]);
      }
      chain(hpts, 3.6, 1.3, (p, i) => (i === 1 || i === 3) ? hornRing : horn);
    }

    // Cute sky-blue yeti face facing front-left (+y/+x slightly)
    const fz = bz + 5.8;
    grp(() => {
      ell(-1.0, 12.6, fz, 10.0, 4.4, 7.6, skin);
      // Soft fur bangs draping over forehead
      ell(-5.5, 13.0, fz + 6.5, 4.0, 3.2, 2.5, fur);
      ell(0.0, 13.4, fz + 6.8, 4.2, 3.2, 2.6, fur);
      ell(4.8, 12.8, fz + 6.0, 3.6, 3.0, 2.4, fur);
    }, true);

    const blink = t >= 20 && t <= 22;
    const eyeR = blink ? [".....", "K...K", ".KKK."] : [".KKK.", "KWKKK", "KKKKK", ".KKS."];
    const ep = { K: EYE, W: WHITE, S: skin[3] };
    stamps.push([proj(-5.0, 16.5, fz + 1.5), eyeR, ep, 9]);
    stamps.push([proj(2.8, 16.5, fz + 1.5), eyeR, ep, 9]);
    stamps.push([proj(-7.8, 15.8, fz - 1.5), ["CCC", "CCC"], { C: CHEEK }, 9]);
    stamps.push([proj(5.6, 15.8, fz - 1.5), ["CCC", "CCC"], { C: CHEEK }, 9]);

    const breathP = ((t + 6) % 24) / 24;
    const mouth = breathP < 0.58 ? [
      ".MWM.",
      "MMMMM",
      ".MMM."
    ] : [
      "MMMMMMM",
      ".W...W."
    ];
    stamps.push([proj(-1.2, 16.8, fz - 3.6), mouth, { M: MOUTH, W: WHITE }, 9]);

    // Billowing frosty white breath puff drifting visibly out front-left
    if (breathP < 0.78) {
      const bp = breathP / 0.78;
      const pr = 2.4 + Math.sin(bp * Math.PI) * 3.8;
      if (pr > 1.4) {
        const s = proj(-3.0 - bp * 6.5, 19.5 + bp * 15.0, fz - 1.5 + bp * 4.0 + Math.sin(bp * 5) * 1.4);
        puffs.push([s[0], s[1], pr]);
        if (pr > 2.8) puffs.push([s[0] - Math.round(pr * 0.6), s[1] + 1, pr * 0.6]);
      }
    }
  }

  function render(t) {
    prims = []; stamps = []; puffs = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.26, ly = 0.54, lz = 0.80, ll = Math.hypot(lx, ly, lz);

    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      const e = p.e, erx = e[0], ery = e[1], erz = e[2];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const u = (X0 - p.c[0]) / erx, v = (Y0 - p.c[1]) / ery, w = -p.c[2] / erz;
          const eu = 1 / erx, ev = 1 / ery, ew = 1 / erz;
          const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
          const D = B * B - A * C;
          if (D < 0) continue;
          const s = (-B + Math.sqrt(D)) / A;
          const dv = X0 + Y0 + 3 * s;
          if (dv <= dep[i]) continue;
          const nx = (u + s * eu) / erx, ny = (v + s * ev) / ery, nz = (w + s * ew) / erz;
          const l = (nx * lx + ny * ly + nz * lz) / ((Math.hypot(nx, ny, nz) || 1) * ll);
          const sh = l > 0.9 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = p.mat[sh]; rim[i] = p.mat[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.7 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [s, rows, pal, tol] of stamps) {
      const h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && col[y * N + x] && dep[y * N + x] <= s[2] + tol) buf[y * N + x] = pal[ch];
      }
    }
    for (const [px, py, r] of puffs) {
      const rr = Math.ceil(r);
      for (let dy = -rr - 1; dy <= rr + 1; dy++) for (let dx = -rr - 1; dx <= rr + 1; dx++) {
        const x = px + dx, y = py + dy;
        if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) continue;
        const d = Math.hypot(dx, dy);
        if (d > r && d <= r + 1.0 && !buf[y * N + x]) buf[y * N + x] = PUFFL;
      }
    }
    for (const [px, py, r] of puffs) {
      const rr = Math.ceil(r);
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        const x = px + dx, y = py + dy;
        if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) continue;
        if (Math.hypot(dx, dy) <= r) buf[y * N + x] = PUFF;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return mon_mini_yeti_iso;
},
function(){
const mon_star_slime_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [22, 16, 46], hi = [196, 224, 255];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.34), mix(b, hi, 0.72)].map(pack);
  }
  const hx = h => pack(rgb(h));
  const INK = hx("#16102e"), WHITE = hx("#eef6ff"), CYAN = hx("#38a8c7");
  const Y1 = hx("#ffcf3b"), Y2 = hx("#fff28c"), YW = hx("#fffef0"), CHEEK = hx("#ff99c2");

  const night = ramp("#3b4aa6", 0.58);
  const nebula = ramp("#5f3ba3", 0.55);
  const glowRim = ramp("#58a8e6", 0.45);
  const gloss = [hx("#7b9ef0"), hx("#7b9ef0"), hx("#b0cdff"), hx("#eef6ff"), hx("#eef6ff")];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  let prims = [], stamps = [], stars = [], gid = 0, nid = 0;
  function proj(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid });
  }
  function grp(fn) { const og = gid; gid = og || ++nid; fn(); gid = og; }

  function star4(x, y, r, cCore, cTip) {
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) return;
    buf[y * N + x] = cCore;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cTip : cCore;
      if (x + k < N - 2) buf[y * N + x + k] = c;
      if (x - k >= 2) buf[y * N + x - k] = c;
      if (y + k < N - 2) buf[(y + k) * N + x] = c;
      if (y - k >= 2) buf[(y - k) * N + x] = c;
    }
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const ph = ((t % 24) / 24) * Math.PI * 2;
    const hop = Math.max(0, Math.sin(ph)) * 5.2;
    const st = Math.sin(ph);
    const rx = 20.5 - st * 2.0;
    const rz = 17.0 + st * 2.2;
    const baseZ = 1.5 + hop;

    grp(() => {
      // Plump translucent cosmic slime body
      ell(0, 0, baseZ + rz * 0.72, rx, rx, rz, night, (x, y, z, px, py) => {
        const dxy = Math.hypot(x, y) / rx;
        const swirl = Math.sin(x * 0.24 + y * 0.22 + a) * 0.16;
        const b = (BAYER[(py & 3) * 4 + (px & 3)] + 0.5) / 16;
        if (z < baseZ + 4.4 && dxy > 0.35) return glowRim;
        if (dxy < 0.62 && z > baseZ + 6 && z < baseZ + rz * 1.15 && b + swirl > 0.52) return nebula;
        return night;
      });
      // Soft flat cushion bottom with glowing cyan rim
      ell(0, 0, baseZ + 4.0, rx + 1.8, rx + 1.8, 5.2, glowRim, (x, y, z) => z < baseZ + 3.0 ? glowRim : night);
      // Cute curling jelly droplet tip blended smoothly onto crown
      const tipX = Math.sin(a * 2) * 1.6, tipY = Math.cos(a * 2) * 1.0;
      ell(tipX * 0.4, tipY * 0.4, baseZ + rz * 1.38, 12.0, 11.8, 7.6, night);
      ell(tipX, tipY, baseZ + rz * 1.76, 5.4, 5.2, 5.0, night, (x, y, z) => z > baseZ + rz * 1.92 ? gloss : night);
      // Glossy specular patch upper-left
      ell(-9.5, 9.0, baseZ + rz * 1.18, 4.4, 3.2, 2.8, gloss);
      ell(-13.2, 5.2, baseZ + rz * 0.88, 2.1, 1.8, 1.8, gloss);
    });

    // Cute sparkling anime eyes & 'w' smile on front-left curved dome face
    const fz = baseZ + rz * 0.88;
    const blink = t >= 39 && t <= 41;
    const eyeRows = blink ? [
      ".....",
      "W...W",
      ".WWW."
    ] : [
      ".KKK.",
      "KWYKK",
      "KKKKK",
      "KKCKK",
      ".KKK."
    ];
    const ep = { K: INK, W: WHITE, Y: Y2, C: CYAN };
    stamps.push([proj(-7.2, 18.0, fz), eyeRows, ep, 10]);
    stamps.push([proj(5.6, 17.6, fz), eyeRows, ep, 10]);
    stamps.push([proj(-10.5, 16.0, fz - 2.6), ["PPP", "PPP"], { P: CHEEK }, 10]);
    stamps.push([proj(8.8, 15.8, fz - 2.6), ["PPP", "PPP"], { P: CHEEK }, 10]);
    stamps.push([proj(-0.8, 19.6, fz - 3.6), ["W.W.W", ".W.W."], { W: WHITE }, 10]);

    // Internal twinkling golden stars peeking inside translucent dome
    const inner = [
      [-10, 4, 21, 0], [8, 10, 22, 12], [-12, 11, 11, 24],
      [11, 5, 12, 36], [-3, -6, 26, 8], [3, 14, 15, 18],
      [-5, 15, 20, 30], [10, -4, 18, 40]
    ];
    for (let i = 0; i < inner.length; i++) {
      const [ix, iy, iz, off] = inner[i];
      const s = proj(ix + Math.sin(a + i) * 1.4, iy + Math.cos(a + i) * 1.2, iz + hop + Math.sin(a * 2 + i) * 1.0);
      const tw = (t + off) % 24;
      const r = (tw >= 4 && tw <= 7) ? 2 : (tw >= 2 && tw <= 9) ? 1 : 0;
      stars.push([s[0], s[1], r, true, i % 2 ? Y1 : Y2]);
    }

    // Orbiting outer golden sparkles
    const outer = [
      [-23, 2, 26 + Math.sin(a) * 3.0, 0],
      [23, -1, 27 + Math.cos(a) * 3.0, 16],
      [21, 13, 10 + Math.sin(a * 2) * 2.5, 32]
    ];
    for (let i = 0; i < outer.length; i++) {
      const [ox, oy, oz, off] = outer[i];
      const s = proj(ox, oy, oz);
      const tw = (t + off) % 24;
      stars.push([s[0], s[1], tw < 6 ? 2 : tw < 14 ? 1 : 0, false, Y1]);
    }
  }

  function render(t) {
    prims = []; stamps = []; stars = []; gid = 0; nid = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.54, lz = 0.80, ll = Math.hypot(lx, ly, lz);

    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      const e = p.e, erx = e[0], ery = e[1], erz = e[2];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const u = (X0 - p.c[0]) / erx, v = (Y0 - p.c[1]) / ery, w = -p.c[2] / erz;
          const eu = 1 / erx, ev = 1 / ery, ew = 1 / erz;
          const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
          const D = B * B - A * C;
          if (D < 0) continue;
          const s = (-B + Math.sqrt(D)) / A;
          const dv = X0 + Y0 + 3 * s;
          if (dv <= dep[i]) continue;
          const nx = (u + s * eu) / erx, ny = (v + s * ev) / ery, nz = (w + s * ew) / erz;
          const r = p.pat ? p.pat(X0 + s, Y0 + s, s, x, y) : p.mat;
          const l = (nx * lx + ny * ly + nz * lz) / ((Math.hypot(nx, ny, nz) || 1) * ll);
          const sh = l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) buf[i] = col[i];
        else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = INK;
      }
    }
    for (const [sx, sy, r, inside, tipC] of stars) {
      if (inside && (sx < 2 || sy < 2 || sx >= N - 2 || sy >= N - 2 || !col[sy * N + sx])) continue;
      if (r > 0) star4(sx, sy, r, YW, tipC);
      else if (sx >= 2 && sy >= 2 && sx < N - 2 && sy < N - 2) buf[sy * N + sx] = tipC;
    }
    for (const [s, rows, pal, tol] of stamps) {
      const h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && col[y * N + x] && dep[y * N + x] <= s[2] + tol) buf[y * N + x] = pal[ch];
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return mon_star_slime_iso;
},
function(){
const equip_gold_sword_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [68, 28, 22], hi = [255, 252, 224];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.36), mix(b, hi, 0.78)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#291716")), WHITE = pack(rgb("#ffffff")), GLOW = pack(rgb("#ffe066")), RGL = pack(rgb("#ff7a8a"));

  const gold = ramp("#ebae24", 0.58);
  const goldDark = ramp("#a86516", 0.55);
  const goldShine = flat("#fffbe0");
  const leather = ramp("#7a2d3a", 0.52);
  const ruby = ramp("#d92746", 0.55);
  const rubyBright = flat("#ff8f9d");
  const aqua = ramp("#4db0d9", 0.52);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, gid = 0, nid = 0, crisp = false;
  function world(x, y, z) {
    const m = curM;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function push(k, o) { o.k = k; o.M = curM; o.id = gid || ++nid; o.s = crisp; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  function polyPlanes(pts) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      out.push(ey, 0, -ex, ey * p[0] - ex * p[1]);
    }
    return out;
  }
  function yPrism(y0, y1, pts, mat, pat) {
    const pl = polyPlanes(pts).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
    let ax = 1e9, bx = -1e9, az = 1e9, bz = -1e9;
    for (const p of pts) { if (p[0] < ax) ax = p[0]; if (p[0] > bx) bx = p[0]; if (p[1] < az) az = p[1]; if (p[1] > bz) bz = p[1]; }
    push(0, { pl, c: [(ax + bx) * 0.5, (y0 + y1) * 0.5, (az + bz) * 0.5], r: Math.hypot(bx - ax, y1 - y0, bz - az) * 0.5, mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    push(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    push(1, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    push(2, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-8) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-8) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (ox - c[0]) / rx, v = (oy - c[1]) / ry, w = (oz - c[2]) / rz;
      const eu = dx / rx, ev = dy / ry, ew = dz / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const sw = za; za = zb; zb = sw; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = ox + hs * dx; hy3 = oy + hs * dy; hz3 = oz + hs * dz;
    return true;
  }

  function star4(x, y, r, c1, c2) {
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) return;
    buf[y * N + x] = c1;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? c2 : c1;
      if (x + k < N - 2) buf[y * N + x + k] = c;
      if (x - k >= 2) buf[y * N + x - k] = c;
      if (y + k < N - 2) buf[(y + k) * N + x] = c;
      if (y - k >= 2) buf[(y - k) * N + x] = c;
    }
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const sway = Math.sin(a) * 0.05;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const sheenZ = -18 + ((t % 36) / 36) * 58;

    // Angled hero 3D pose so blade top/left/right beveled facets gleam clearly
    curM = mul(Rz(-0.52 + sway), mul(Rx(0.28), Ry(0.72)));

    // Crown pommel housing glowing ruby gem
    grp(() => {
      cyl(0, 0, -29.5, -24.5, 4.4, 3.6, gold);
      ell(0, 0, -27.2, 4.5, 3.6, 4.5, gold);
      ell(0, 2.2, -27.2, 2.7, 2.2, 2.7, pulse > 0.5 ? rubyBright : ruby);
      ell(0, -2.2, -27.2, 2.7, 2.2, 2.7, ruby);
    }, true);

    // Burgundy leather-wrapped grip with golden bands
    grp(() => {
      cyl(0, 0, -24.5, -10.5, 2.4, 2.6, leather, (x, y, z) => (Math.abs((z + 24) % 4.0) < 1.1 ? gold : leather));
    }, true);

    // Ornate winged golden crossguard with turquoise inset
    grp(() => {
      box(0, 0, -9.2, 11.2, 2.5, 2.0, gold);
      yPrism(-2.1, 2.1, [[10.5, -11.0], [15.4, -7.2], [11.2, -7.2]], gold);
      yPrism(-2.1, 2.1, [[-11.2, -7.2], [-15.4, -7.2], [-10.5, -11.0]], gold);
      ell(0, 2.5, -9.2, 2.1, 1.3, 2.1, aqua);
      ell(0, -2.5, -9.2, 2.1, 1.3, 2.1, aqua);
    }, true);

    // Thick diamond-beveled golden double-edged blade (true 3D prism)
    grp(() => {
      const bladePat = (x, y, z) => {
        if (Math.abs(z - sheenZ + x * 0.4) < 2.2) return goldShine;
        if (Math.abs(x) < 1.3 && z > -4 && z < 16) return goldDark;
        if (x > 1.2) return goldDark;
        return gold;
      };
      // Left bevel wedge
      yPrism(-1.8, 1.8, [[-5.6, -7], [0, -7], [0, 22], [-5.2, 19]], gold, bladePat);
      // Right bevel wedge
      yPrism(-1.8, 1.8, [[0, -7], [5.6, -7], [5.2, 19], [0, 22]], gold, bladePat);
      // Raised central ridge spine
      yPrism(-2.6, 2.6, [[-1.6, -7], [1.6, -7], [1.3, 21], [-1.3, 21]], gold, bladePat);
      // Razor tapered diamond tip
      yPrism(-1.6, 1.6, [[-5.2, 19], [5.2, 19], [0, 32.5]], gold, bladePat);
      yPrism(-2.3, 2.3, [[-1.5, 19], [1.5, 19], [0, 31.8]], gold, bladePat);
    }, true);

    const spPts = [
      [proj(0, 3.0, 29), 4, GLOW],
      [proj(-4.5, 3.0, 14), 16, GLOW],
      [proj(4.5, 3.0, 2), 28, GLOW],
      [proj(-1.0, 3.6, -27), 10, RGL]
    ];
    for (const [s, off, c] of spPts) {
      const ph = (t + off) % 24;
      const r = ph < 2 ? 1 : ph < 4 ? 3 : ph < 6 ? 2 : ph < 8 ? 1 : 0;
      if (r > 0) sparks.push([s[0], s[1], r, c]);
    }
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.54, lz = 0.80, ll = Math.hypot(lx, ly, lz);
    const M = curM;

    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (nx * lx + ny * ly + nz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [sx, sy, r, c] of sparks) star4(sx, sy, r, WHITE, c);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return equip_gold_sword_iso;
},
function(){
const equip_iron_spear_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [34, 24, 38], hi = [245, 250, 255];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.36), mix(b, hi, 0.78)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#211a26")), WHITE = pack(rgb("#f5f9ff")), STEEL_G = pack(rgb("#9ab0d4"));

  const steel = ramp("#8098c0", 0.56);
  const steelDark = ramp("#48597d", 0.52);
  const steelShine = flat("#f5f9ff");
  const wood = ramp("#8a5838", 0.56);
  const woodGrain = ramp("#663f26", 0.52);
  const gold = ramp("#e8b034", 0.52);
  const red = ramp("#c92c3e", 0.54);
  const redBright = ramp("#f0595b", 0.45);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, gid = 0, nid = 0, crisp = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function push(k, o) { o.k = k; o.M = curM; o.id = gid || ++nid; o.s = crisp; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  function yPrism(y0, y1, pts, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, 0, -ex, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    let ax = 1e9, bx = -1e9, az = 1e9, bz = -1e9;
    for (const p of pts) { if (p[0] < ax) ax = p[0]; if (p[0] > bx) bx = p[0]; if (p[1] < az) az = p[1]; if (p[1] > bz) bz = p[1]; }
    push(0, { pl, c: [(ax + bx) * 0.5, (y0 + y1) * 0.5, (az + bz) * 0.5], r: Math.hypot(bx - ax, y1 - y0, bz - az) * 0.5, mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    push(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    push(1, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    push(2, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      ox = M[0] * X0 + M[3] * Y0; oy = M[1] * X0 + M[4] * Y0; oz = M[2] * X0 + M[5] * Y0;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-8) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-8) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (ox - c[0]) / rx, v = (oy - c[1]) / ry, w = (oz - c[2]) / rz;
      const eu = dx / rx, ev = dy / ry, ew = dz / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const sw = za; za = zb; zb = sw; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = ox + hs * dx; hy3 = oy + hs * dy; hz3 = oz + hs * dz;
    return true;
  }

  function star4(x, y, r, c1, c2) {
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) return;
    buf[y * N + x] = c1;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? c2 : c1;
      if (x + k < N - 2) buf[y * N + x + k] = c;
      if (x - k >= 2) buf[y * N + x - k] = c;
      if (y + k < N - 2) buf[(y + k) * N + x] = c;
      if (y - k >= 2) buf[(y - k) * N + x] = c;
    }
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const sheenZ = 8 + ((t % 36) / 36) * 28;
    curM = mul(Rz(-0.46), mul(Rx(0.22), Ry(0.74)));

    // Long ash wood spear shaft with steel butt-cap and gold binding rings
    grp(() => {
      cyl(0, 0, -33.0, -28.0, 2.0, 2.7, steel);
      cyl(0, 0, -28.0, 10.5, 2.2, 2.2, wood, (x, y, z) => {
        if ((z > -27.5 && z < -25.6) || (z > 4.6 && z < 6.5)) return gold;
        return Math.sin(z * 0.7 + x * 2.1) > 0.6 ? woodGrain : wood;
      });
    }, true);

    // Socket collar with cross-lugs & leaf-shaped steel spearhead
    grp(() => {
      cyl(0, 0, 7.5, 13.0, 3.0, 2.8, steel);
      box(0, 0, 10.2, 7.2, 2.0, 1.4, steel, (x, y, z) => Math.abs(x) < 3.4 ? gold : steel);
      const bladePat = (x, y, z) => {
        if (Math.abs(z - sheenZ + x * 0.35) < 1.9) return steelShine;
        if (Math.abs(x) < 0.9) return steelDark;
        return steel;
      };
      yPrism(-1.4, 1.4, [[-2.4, 12.5], [2.4, 12.5], [6.4, 18.0], [5.4, 24.5], [0, 35.0], [-5.4, 24.5], [-6.4, 18.0]], steel, bladePat);
      yPrism(-2.1, 2.1, [[-1.3, 12.5], [1.3, 12.5], [0, 33.8]], steel, bladePat);
    }, true);

    // Compute world position of collar anchor for gravity-draped waving crimson tassel
    const knotW = world(0, 0, 7.2);
    const tipS = proj(0, 2.5, 31.5);
    const midS = proj(-3.2, 2.4, 20.5);
    curM = null;

    // Animated waving crimson silk tassel hanging under spearhead in world space
    grp(() => {
      ell(knotW[0] + 1.0, knotW[1] + 2.2, knotW[2] - 1.5, 2.7, 2.5, 2.5, redBright);
      const strands = [
        [0, 0, 17, 1.5, 0.0],
        [-2.2, 1.0, 14.5, 1.25, 0.9],
        [2.2, -0.7, 15.5, 1.35, -0.7]
      ];
      for (const [ox, oy, h, w0, ph] of strands) {
        for (let k = 0; k <= 12; k++) {
          const p = k / 12;
          const sx = knotW[0] + ox + 1.0 + Math.sin(p * 4.2 - a * 2 + ph) * (0.9 + p * 3.8) + p * 2.8;
          const sy = knotW[1] + oy + 2.4 + Math.cos(p * 3.4 - a * 2 + ph) * (0.6 + p * 1.2);
          const sz = knotW[2] - 2.6 - p * h;
          const r = w0 * (0.85 + p * 0.25);
          ell(sx, sy, sz, r, r, r * 1.25, p > 0.68 ? red : redBright);
        }
      }
    }, true);

    const sp = t % 24;
    if (sp >= 1 && sp <= 10) sparks.push([tipS[0], tipS[1], sp < 3 || sp > 8 ? 1 : sp < 6 ? 3 : 2]);
    const sp2 = (t + 12) % 24;
    if (sp2 < 6) sparks.push([midS[0], midS[1], sp2 < 3 ? 1 : 2]);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.54, lz = 0.80, ll = Math.hypot(lx, ly, lz);

    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (nx * lx + ny * ly + nz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [sx, sy, r] of sparks) star4(sx, sy, r, WHITE, STEEL_G);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return equip_iron_spear_iso;
},
function(){
const equip_crystal_wand_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 41, K = 0.92;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), lo = [34, 24, 58], hi = [255, 255, 255];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.38), mix(b, hi, 0.80)].map(pack);
  }
  const INK = pack(rgb("#1f1633")), WHITE = pack(rgb("#ffffff"));
  const wandWood = ramp("#563a78", 0.58);
  const silver = ramp("#a5b4db", 0.52);
  const PRISM = ["#ff75b5", "#ffa969", "#ffe97a", "#7df5b7", "#63d8ff", "#9a9eff", "#d98cff"].map(h => ramp(h, 0.35));
  const PRISM_C = ["#ff75b5", "#ffa969", "#ffe97a", "#7df5b7", "#63d8ff", "#9a9eff", "#d98cff"].map(h => pack(rgb(h)));
  const CORE = [pack(rgb("#fff7ff")), pack(rgb("#fff7ff")), WHITE, WHITE, WHITE];

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], motes = [], curM = null, gid = 0, nid = 0, crisp = false;
  function world(x, y, z) {
    const m = curM;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(k, o) { o.k = k; o.M = curM; o.id = gid || ++nid; o.s = crisp; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    push(0, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    push(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    if (p.k === 0) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (ox - c[0]) / rx, v = (oy - c[1]) / ry, w = (oz - c[2]) / rz;
      const eu = dx / rx, ev = dy / ry, ew = dz / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const sw = za; za = zb; zb = sw; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = ox + hs * dx; hy3 = oy + hs * dy; hz3 = oz + hs * dz;
    return true;
  }

  function star4(x, y, r, c1, c2) {
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) return;
    buf[y * N + x] = c1;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? c2 : c1;
      if (x + k < N - 2) buf[y * N + x + k] = c;
      if (x - k >= 2) buf[y * N + x - k] = c;
      if (y + k < N - 2) buf[(y + k) * N + x] = c;
      if (y - k >= 2) buf[(y - k) * N + x] = c;
    }
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    curM = mul(Rz(-0.46), mul(Rx(0.24), Ry(0.72)));

    // Silver finial pommel & slender dark-violet wooden shaft
    grp(() => {
      ell(0, 0, -28.0, 4.0, 4.0, 4.0, silver);
      cyl(0, 0, -26.0, 10.5, 2.7, 2.0, wandWood);
      // Flared silver collar beneath crystal cradle
      cyl(0, 0, 9.5, 12.8, 3.0, 5.2, silver);
    }, true);

    // True 3D helical silver spiral ribbon wrapping around shaft
    grp(() => {
      for (let i = 0; i <= 30; i++) {
        const p = i / 30;
        const z = -22.5 + p * 31.0;
        const rr = 3.2 - p * 0.6;
        const ang = p * Math.PI * 6.0;
        ell(Math.cos(ang) * rr, Math.sin(ang) * rr, z, 1.35, 1.35, 1.35, silver);
      }
    }, true);

    // Four curved silver cradle claws embracing the crystal orb
    const orbZ = 21.8;
    for (let c = 0; c < 4; c++) {
      const baseA = c * Math.PI * 0.5 + 0.35;
      grp(() => {
        for (let k = 0; k <= 8; k++) {
          const p = k / 8;
          const r = 3.6 + Math.sin(p * Math.PI * 0.72) * 8.2;
          const z = 11.4 + p * 12.6;
          const rr = 1.9 - p * 0.6;
          ell(Math.cos(baseA) * r, Math.sin(baseA) * r, z, rr, rr, rr, silver);
        }
      }, true);
    }

    // Glowing swirling rainbow crystal orb
    const orbR = 10.4;
    ell(0, 0, orbZ, orbR, orbR, orbR, CORE, (x, y, z) => {
      const d = Math.hypot(x, y, z - orbZ) / orbR;
      const swirl = ((Math.atan2(z - orbZ, x - y) + a) / (Math.PI * 2) + (z - orbZ) * 0.055 + 4) % 1;
      const hi = Math.floor(swirl * 7) % 7;
      if (z > orbZ + 6.2 && x < -2.4 && y > 2.0) return CORE;
      if (d < 0.24 + pulse * 0.06) return CORE;
      return PRISM[hi];
    });

    // Specular highlight dot on crystal orb
    const gl = proj(-3.8, 7.6, orbZ + 4.4);
    motes.push([gl[0], gl[1], 1, WHITE, true, gl[2] + 8]);

    // Four pastel rainbow star motes orbiting the crystal orb in 3D
    for (let i = 0; i < 4; i++) {
      const ang = a + i * Math.PI * 0.5;
      const s = proj(Math.cos(ang) * 14.5, Math.sin(ang) * 14.5, orbZ + Math.sin(a * 2 + i) * 3.0);
      const tw = (t + i * 12) % 24;
      const colC = PRISM_C[(i * 2 + Math.floor(t / 6)) % 7];
      motes.push([s[0], s[1], tw < 8 ? (tw < 4 ? 2 : 1) : 0, colC, false, s[2]]);
    }
    const low = proj(-3.5, 4.0, -4.0);
    const st = (t + 6) % 24;
    if (st < 6) motes.push([low[0], low[1], st < 3 ? 1 : 2, silver[3], false, low[2] + 8]);
  }

  function render(t) {
    prims = []; motes = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.54, lz = 0.80, ll = Math.hypot(lx, ly, lz);
    const M = curM;

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (nx * lx + ny * ly + nz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [mx, my, r, c, force, mz] of motes) {
      if (mx < 2 || my < 2 || mx >= N - 2 || my >= N - 2) continue;
      if (!force && col[my * N + mx] && dep[my * N + mx] > mz + 1) continue;
      if (r > 0) star4(mx, my, r, WHITE, c);
      else buf[my * N + mx] = c;
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return equip_crystal_wand_iso;
},
function(){
const equip_tower_shield_iron_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [28, 22, 42], hi = [245, 250, 255];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.36), mix(b, hi, 0.78)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#1d1626"));

  const steel = ramp("#7286ad", 0.56);
  const steelDark = ramp("#414f70", 0.52);
  const steelBlue = ramp("#335491", 0.52);
  const gold = ramp("#e0a630", 0.55);
  const shine = flat("#f5f9ff");
  const groove = flat("#1d1626");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, gid = 0, nid = 0, crisp = false;
  function world(x, y, z) {
    const m = curM;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function push(k, o) { o.k = k; o.M = curM; o.id = gid || ++nid; o.s = crisp; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  function yPrism(y0, y1, pts, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, 0, -ex, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    let ax = 1e9, bx = -1e9, az = 1e9, bz = -1e9;
    for (const p of pts) { if (p[0] < ax) ax = p[0]; if (p[0] > bx) bx = p[0]; if (p[1] < az) az = p[1]; if (p[1] > bz) bz = p[1]; }
    push(0, { pl, c: [(ax + bx) * 0.5, (y0 + y1) * 0.5, (az + bz) * 0.5], r: Math.hypot(bx - ax, y1 - y0, bz - az) * 0.5, mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    push(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    push(1, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-8) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-8) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (ox - c[0]) / rx, v = (oy - c[1]) / ry, w = (oz - c[2]) / rz;
      const eu = dx / rx, ev = dy / ry, ew = dz / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hx3 = ox + hs * dx; hy3 = oy + hs * dy; hz3 = oz + hs * dz;
    return true;
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const sheenPos = -36 + ((t % 42) / 42) * 76;
    curM = mul(Rz(-0.22 + Math.sin(a) * 0.05), Rx(0.08));

    // Shield silhouette (CCW in x, z)
    const outer = [
      [-18.5, 22.0], [-19.5, 16.0], [-18.0, -4.0], [-11.5, -18.5], [0, -27.5],
      [11.5, -18.5], [18.0, -4.0], [19.5, 16.0], [18.5, 22.0], [0, 26.2]
    ];
    const inner = [
      [-13.5, 17.5], [-14.2, 13.0], [-13.2, -2.5], [-8.0, -14.0], [0, -21.0],
      [8.0, -14.0], [13.2, -2.5], [14.2, 13.0], [13.5, 17.5], [0, 21.0]
    ];

    const rimPat = (x, y, z) => {
      if (y > 2.2 && Math.abs((x * 0.72 - z * 0.68) - sheenPos) < 3.4) return shine;
      return y < 0 ? steelDark : steel;
    };
    const facePat = (x, y, z) => {
      if (Math.abs((x * 0.72 - z * 0.68) - sheenPos) < 3.0) return shine;
      if ((Math.abs(x - -7) < 0.9 && Math.abs(z - 10) < 0.9) || (Math.abs(x - 8) < 0.9 && Math.abs(z - -9) < 0.9)) return groove;
      return steelBlue;
    };

    // Thick forged steel back body & rim wall
    grp(() => {
      yPrism(-6.2, 3.0, outer, steelDark, rimPat);
      yPrism(3.0, 4.0, inner, steelBlue, facePat);
    }, true);

    // Raised vertical & horizontal reinforcing steel cross-ribs
    grp(() => {
      box(0, 4.4, 1.5, 3.0, 1.3, 22.8, steel, rimPat);
      box(0, 4.4, 3.8, 15.8, 1.3, 3.1, steel, rimPat);
    }, true);

    // Raised central diamond gold-rimmed shield boss
    grp(() => {
      yPrism(4.2, 6.2, [[-6.2, 3.8], [0, -2.6], [6.2, 3.8], [0, 10.2]], gold, rimPat);
      yPrism(6.0, 7.6, [[-3.8, 3.8], [0, 0.0], [3.8, 3.8], [0, 7.6]], steel, rimPat);
    }, true);

    // Chunky gold rivets around perimeter border
    const rivets = [
      [-15.5, 19.2], [-8.2, 22.2], [0, 23.6], [8.2, 22.2], [15.5, 19.2],
      [-16.4, 9.0], [16.4, 9.0], [-15.8, -1.5], [15.8, -1.5],
      [-12.5, -11.5], [12.5, -11.5], [-6.8, -19.2], [6.8, -19.2], [0, -24.2]
    ];
    for (const [rx, rz] of rivets) {
      const lit = Math.abs((rx * 0.72 - rz * 0.68) - sheenPos) < 4.5;
      ell(rx, 3.4, rz, 1.6, 1.3, 1.6, lit ? shine : gold);
    }
  }

  function render(t) {
    prims = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.56, lz = 0.79, ll = Math.hypot(lx, ly, lz);
    const M = curM;

    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (nx * lx + ny * ly + nz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return equip_tower_shield_iron_iso;
},
function(){
const equip_curved_scimitar_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 39, OY = 43;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), lo = [38, 24, 46], hi = [255, 255, 255];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.36), mix(b, hi, 0.80)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#241726")), WHITE = pack(rgb("#ffffff")), TEAL_G = pack(rgb("#9df2e3")), ST_G = pack(rgb("#abc0de"));

  const silver = ramp("#95aacf", 0.55);
  const spineDark = ramp("#49597a", 0.55);
  const shine = flat("#ffffff");
  const gold = ramp("#e6a82e", 0.54);
  const teal = ramp("#3cb0aa", 0.48);
  const crimson = ramp("#9c2d3d", 0.55);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, gid = 0, nid = 0, crisp = false;
  function world(x, y, z) {
    const m = curM;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function push(k, o) { o.k = k; o.M = curM; o.id = gid || ++nid; o.s = crisp; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    push(0, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function yPrism(y0, y1, pts, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, 0, -ex, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    let ax = 1e9, bx = -1e9, az = 1e9, bz = -1e9;
    for (const p of pts) { if (p[0] < ax) ax = p[0]; if (p[0] > bx) bx = p[0]; if (p[1] < az) az = p[1]; if (p[1] > bz) bz = p[1]; }
    push(1, { pl, c: [(ax + bx) * 0.5, (y0 + y1) * 0.5, (az + bz) * 0.5], r: Math.hypot(bx - ax, y1 - y0, bz - az) * 0.5, mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    if (p.k === 0) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (ox - c[0]) / rx, v = (oy - c[1]) / ry, w = (oz - c[2]) / rz;
      const eu = dx / rx, ev = dy / ry, ew = dz / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-8) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-8) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    }
    hx3 = ox + hs * dx; hy3 = oy + hs * dy; hz3 = oz + hs * dz;
    return true;
  }

  function star4(x, y, r, c1, c2) {
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) return;
    buf[y * N + x] = c1;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? c2 : c1;
      if (x + k < N - 2) buf[y * N + x + k] = c;
      if (x - k >= 2) buf[y * N + x - k] = c;
      if (y + k < N - 2) buf[(y + k) * N + x] = c;
      if (y - k >= 2) buf[(y - k) * N + x] = c;
    }
  }

  function bladePt(p) {
    const q = 1 - p;
    return [q * q * -10 + 2 * q * p * 18 + p * p * 8, q * q * -6 + 2 * q * p * 1 + p * p * 30];
  }
  function bladeNrm(p) {
    const q = 1 - p;
    const dx = 2 * q * 28 + 2 * p * -10, dz = 2 * q * 7 + 2 * p * 29;
    const l = Math.hypot(dx, dz) || 1;
    return [dz / l, -dx / l];
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const sheenP = -0.15 + ((t % 38) / 38) * 1.35;
    curM = mul(Rz(-0.28 + Math.sin(a) * 0.04), mul(Rx(0.24), Ry(0.18)));

    // Sweeping crescent scimitar blade built from convex beveled segments
    grp(() => {
      const segs = 22;
      const spine = [], belly = [];
      for (let i = 0; i <= segs; i++) {
        const p = i / segs;
        const [bx, bz] = bladePt(p), [nx, nz] = bladeNrm(p);
        const wOut = (2.8 + Math.sin(p * Math.PI * 0.85) * 6.8) * (p > 0.84 ? (1 - p) / 0.16 : 1);
        const wIn = -2.2 * (1 - p * 0.55);
        spine.push([bx + nx * wIn, bz + nz * wIn]);
        belly.push([bx + nx * wOut, bz + nz * wOut]);
      }
      for (let i = 0; i < segs; i++) {
        const pMid = (i + 0.5) / segs;
        const quad = [spine[i], belly[i], belly[i + 1], spine[i + 1]];
        // Ensure CCW orientation in (x, z)
        const cross = (quad[1][0] - quad[0][0]) * (quad[2][1] - quad[0][1]) - (quad[1][1] - quad[0][1]) * (quad[2][0] - quad[0][0]);
        const pts = cross < 0 ? [quad[0], quad[3], quad[2], quad[1]] : quad;
        const pat = (x, y, z) => {
          if (Math.abs(pMid - sheenP) < 0.09) return shine;
          if (pMid > 0.08 && pMid < 0.65 && Math.hypot(x - spine[i][0], z - spine[i][1]) < 2.2) return spineDark;
          if (Math.hypot(x - belly[i][0], z - belly[i][1]) < 1.6) return shine;
          return silver;
        };
        yPrism(-1.8, 1.8, pts, silver, pat);
        // Smooth spine ridge backing
        const [bx, bz] = bladePt(pMid);
        ell(bx, 0, bz, 1.75, 2.0, 1.75, Math.abs(pMid - sheenP) < 0.09 ? shine : spineDark);
      }
    }, true);

    // Ornate curved golden S-guard with turquoise jewel inset
    grp(() => {
      for (let i = 0; i <= 10; i++) {
        const p = i / 10;
        ell(-18 + p * 16 + Math.sin(p * Math.PI * 2) * 1.4, 0, 2 - p * 16, 2.3 + (i > 3 && i < 7 ? 0.6 : 0), 2.8, 2.3, gold);
      }
      ell(-10, 2.4, -6, 2.4, 1.6, 2.4, teal);
      ell(-10, -2.4, -6, 2.4, 1.6, 2.4, teal);
    }, true);

    // Crimson corded grip with gold wire rings
    grp(() => {
      for (let i = 0; i <= 8; i++) {
        const p = i / 8;
        ell(-11 - p * 11, 0, -7 - p * 10, 2.7, 2.7, 2.7, i % 3 === 0 ? gold : crimson);
      }
    }, true);

    // Falcon-beak golden pommel
    grp(() => {
      ell(-23, 0, -18, 3.8, 3.3, 3.6, gold);
      ell(-26, 0, -15, 2.4, 2.2, 2.4, gold);
      ell(-23, 2.9, -18, 1.3, 1.0, 1.3, teal);
    }, true);

    if (sheenP > 0.85 && sheenP < 1.15) sparks.push([proj(8, 2.2, 30), sheenP < 1.02 ? 3 : 2, ST_G]);
    const jt = (t + 16) % 32;
    if (jt < 6) sparks.push([proj(-10, 3.2, -5.5), jt < 3 ? 1 : 2, TEAL_G]);
    const mt = (t + 26) % 36;
    if (mt < 5) sparks.push([proj(17, 2.2, 10), mt < 3 ? 2 : 1, ST_G]);
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.54, lz = 0.80, ll = Math.hypot(lx, ly, lz);
    const M = curM;

    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (nx * lx + ny * ly + nz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [s, r, c] of sparks) star4(s[0], s[1], r, WHITE, c);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return equip_curved_scimitar_iso;
},
function(){
const equip_magic_book_thunder_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 41, K = 0.84;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [18, 16, 42], hi = [255, 250, 224];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.34), mix(b, hi, 0.72)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#141226")), BOLT_W = pack(rgb("#fffad1")), BOLT_C = pack(rgb("#54cbff")), BOLT_E = pack(rgb("#1f78c4")), BOLT_CW = pack(rgb("#e6fcff"));

  const navy = ramp("#2c3c7a", 0.56);
  const navyDeep = ramp("#181d42", 0.45);
  const gold = ramp("#ebad28", 0.52);
  const goldBright = flat("#fffad1");
  const pages = ramp("#e8d3a8", 0.45);
  const pageLine = ramp("#b89e78", 0.45);
  const pageGlow = flat("#fffef0");
  const elec = flat("#54cbff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], bolts = [], sparks = [], curM = null, gid = 0, nid = 0, crisp = false;
  function world(x, y, z) {
    const m = curM;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function push(k, o) { o.k = k; o.M = curM; o.id = gid || ++nid; o.s = crisp; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  function box(cx, cy, cz, a, b, c, mat, pat) {
    push(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    push(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }
  function zPrism(z0, z1, pts, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    let ax = 1e9, bx = -1e9, ay = 1e9, by = -1e9;
    for (const p of pts) { if (p[0] < ax) ax = p[0]; if (p[0] > bx) bx = p[0]; if (p[1] < ay) ay = p[1]; if (p[1] > by) by = p[1]; }
    push(0, { pl, c: [(ax + bx) * 0.5, (ay + by) * 0.5, (z0 + z1) * 0.5], r: Math.hypot(bx - ax, by - ay, z1 - z0) * 0.5, mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-8) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-8) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const sw = za; za = zb; zb = sw; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = ox + hs * dx; hy3 = oy + hs * dy; hz3 = oz + hs * dz;
    return true;
  }

  function drawLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c;
    }
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const bob = Math.sin(a) * 2.2;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const flt = Math.sin(a * 3) * 1.1;
    // Grimoire angled flat-ish in true 3D iso so top cover, ribbed spine & thick glowing pages all show!
    curM = mul(Rz(-0.18), Rx(0.32));

    // Bottom leather cover
    grp(() => {
      box(0, 0, -6.4 + bob, 16.5, 20.5, 1.5, navy);
      // Thick parchment page block
      box(0.6, 0, -0.5 + bob, 14.5, 18.8, 4.4, pages, (x, y, z) => {
        if (Math.abs(Math.floor(z * 1.4) % 2) === 0 && (x > 13.5 || y > 17.5 || y < -17.5)) return pageLine;
        return pulse > 0.55 && x > 13.0 ? pageGlow : pages;
      });
      // Trailing gold bookmark ribbon below pages
      box(14.5 + flt * 0.4, 21.8, -0.5 + bob, 1.8, 5.2, 0.7, gold);
      // Curved navy leather spine on left (-x) edge with raised gold ribs
      box(-16.2, 0, -0.4 + bob, 2.2, 20.8, 7.6, navy, (x, y, z) => (Math.abs(y) < 1.2 || Math.abs(Math.abs(y) - 10) < 1.2) ? gold : navy);
      // Top front leather cover
      box(0, 0, 5.4 + bob, 16.5, 20.5, 1.6, navy, (x, y, z) => {
        if (z < 6.4 + bob) return navy;
        const ax = Math.abs(x), ay = Math.abs(y);
        // Ornate corner clasps
        if (ax > 11.2 && ay > 14.8) return gold;
        // Filigree border rectangle
        if ((Math.abs(ax - 13.0) < 0.85 && ay < 16.8) || (Math.abs(ay - 16.8) < 0.85 && ax < 13.0)) return gold;
        // Recessed rune circle behind lightning bolt
        const d = Math.hypot(x, y);
        if (d > 8.6 && d < 10.6) return gold;
        if (d <= 8.6) return pulse > 0.62 && d < 4.5 ? elec : navyDeep;
        return navy;
      });
      // Side gold clasp latch
      box(16.6, 0, 0.2 + bob, 1.5, 2.6, 5.2, gold);
      // Raised glowing golden lightning bolt emblem (CCW in x,y so normals point outward!)
      const boltMat = pulse > 0.65 ? goldBright : gold;
      zPrism(6.8 + bob, 8.6 + bob, [[1.4, -10.5], [6.4, -10.5], [1.2, 1.6], [-5.8, 1.6]], boltMat);
      zPrism(6.8 + bob, 8.6 + bob, [[-1.0, -1.4], [5.8, -1.4], [-4.8, 10.8]], boltMat);
    }, true);

    // Crackling lightning arcs snapping around grimoire edges
    const ph = Math.floor(t / 4) % 12;
    const zaps = [
      [[proj(18, -12, 6 + bob), proj(22, -15, 10 + bob), proj(20, -18, 15 + bob), proj(24, -20, 19 + bob)], 0],
      [[proj(18, 12, 1 + bob), proj(23, 15, 2 + bob), proj(21, 19, -2 + bob)], 3],
      [[proj(-17, -14, 7 + bob), proj(-21, -17, 11 + bob), proj(-19, -20, 15 + bob)], 6],
      [[proj(-10, 20, -2 + bob), proj(-14, 24, -6 + bob), proj(-12, 26, -10 + bob)], 9]
    ];
    for (const [pts, off] of zaps) {
      const dt = (ph - off + 12) % 12;
      if (dt < 3) bolts.push([pts, dt === 0 ? BOLT_CW : BOLT_W, BOLT_C]);
    }
    const motes = [
      [proj(19, 2, 11 + bob), 1], [proj(-20, 4, 8 + bob), 5],
      [proj(6, 23, 4 + bob), 8], [proj(2, -23, 13 + bob), 10]
    ];
    for (const [s, off] of motes) {
      const dt = (ph - off + 12) % 12;
      if (dt < 4) sparks.push([s[0], s[1], dt < 2 ? BOLT_CW : BOLT_C]);
    }
  }

  function render(t) {
    prims = []; bolts = []; sparks = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.54, lz = 0.80, ll = Math.hypot(lx, ly, lz);
    const M = curM;

    for (const p of prims) {
      if (p.k === 1 && p.q[4] === 0 && p.q[5] === 0) continue;
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (nx * lx + ny * ly + nz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [pts, cCore, cEdge] of bolts) {
      for (let i = 1; i < pts.length; i++) {
        drawLine(pts[i - 1][0], pts[i - 1][1] - 1, pts[i][0], pts[i][1] - 1, BOLT_E);
        drawLine(pts[i - 1][0], pts[i - 1][1] + 1, pts[i][0], pts[i][1] + 1, BOLT_E);
      }
      for (let i = 1; i < pts.length; i++) drawLine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], cEdge);
      for (let i = 1; i < pts.length; i++) drawLine(pts[i - 1][0] + 1, pts[i - 1][1], pts[i][0], pts[i][1], cCore);
    }
    for (const [sx, sy, c] of sparks) {
      if (sx < 3 || sy < 3 || sx >= N - 3 || sy >= N - 3) continue;
      buf[sy * N + sx + 1] = BOLT_E; buf[sy * N + sx - 1] = BOLT_E;
      buf[(sy - 1) * N + sx] = BOLT_E; buf[(sy + 1) * N + sx] = BOLT_E;
      buf[sy * N + sx] = c;
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return equip_magic_book_thunder_iso;
}
]);
