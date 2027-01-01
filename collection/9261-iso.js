window.pixelBatch("9261-iso",[
function(){
const terr_pond_lily_iso = (() => {
  // 睡蓮の池　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 20, 44], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211626");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16; }

  const soilD = ramp("#5f3824", 0.55);
  const soilL = ramp("#8a5534", 0.5);
  const subRock = ramp("#585a6e", 0.52);
  const grass = ramp("#4ea042", 0.48);
  const grassHi = ramp("#84c956", 0.4);
  const sand = ramp("#c6a674", 0.42);
  const waterDeep = ramp("#1d6ea0", 0.45);
  const waterMid = ramp("#38a0d2", 0.36);
  const waterLt = ramp("#76d4f2", 0.28);
  const waterHi = flat("#e2fbff");
  const stone = ramp("#8890a2", 0.46);
  const pad = ramp("#3d9e48", 0.46);
  const padDk = ramp("#236834", 0.45);
  const padVeins = flat("#2a7c3a");
  const petalW = ramp("#f6ebf2", 0.3);
  const petalP = ramp("#ffbad0", 0.35);
  const stamen = flat("#ffca34");
  const reedC = ramp("#4a9442", 0.48);
  const cattail = ramp("#6e3622", 0.52);
  const fishC = flat("#f25a2b"), fishHi = flat("#ffa448"), fishSh = flat("#185c8e");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, b, 0, d]);
    }
    return out;
  }
  function vpr(z0, z1, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0]; if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1]; }
    add(0, { pl: polyPlanes(pts).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat(), c: [(a + c) / 2, (b + d) / 2, (z0 + z1) / 2], r: Math.hypot(c - a, d - b, z1 - z0) / 2, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    const g = gid, s = strong; gid = ++nid; strong = true;
    const segs = pts.length - 1;
    for (let i = 0; i < segs; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = 3;
      for (let j = 0; j < n; j++) {
        const u = j / n, f = (i + u) / segs, r = r0 + (r1 - r0) * f;
        ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
      }
    }
    const last = pts[segs];
    ell(last[0], last[1], last[2], r1, r1, r1, mat);
    gid = g; strong = s;
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function roundedOct(r, ch) {
    return [
      [-r + ch, -r], [r - ch, -r], [r, -r + ch], [r, r - ch],
      [r - ch, r], [-r + ch, r], [-r, r - ch], [-r, -r + ch]
    ];
  }

  function lilyPad(cx, cy, z, rad, notchAng, bob) {
    const z0 = z + bob;
    const g0 = gid; gid = ++nid;
    const s0 = strong; strong = true;
    cyl(cx, cy, z0 - 0.55, z0 + 0.35, rad, rad, pad, (x, y, pz, nz) => {
      const dx = x - cx, dy = y - cy;
      let a = Math.atan2(dy, dx) - notchAng;
      while (a > Math.PI) a -= TAU;
      while (a < -Math.PI) a += TAU;
      const r = Math.hypot(dx, dy);
      if (Math.abs(a) < 0.38 && r > 0.7) return null;
      if (nz < 0.5) return padDk;
      if (r < 0.9) return grassHi;
      if (r > rad - 0.9) return padDk;
      const v = Math.abs(Math.sin((a + Math.PI) * 3));
      if (v < 0.12 && r < rad * 0.75) return padVeins;
      return pad;
    });
    gid = g0; strong = s0;
  }

  function blossom(cx, cy, z, bob, sc) {
    const z0 = z + bob + 0.55;
    const g0 = gid; gid = ++nid;
    const s0 = strong; strong = true;
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + 0.3;
      ell(cx + Math.cos(a) * 2.3 * sc, cy + Math.sin(a) * 2.3 * sc, z0 + 0.45, 1.55 * sc, 1.55 * sc, 0.8 * sc, petalP);
    }
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + 0.45;
      ell(cx + Math.cos(a) * 1.25 * sc, cy + Math.sin(a) * 1.25 * sc, z0 + 1.15, 1.0 * sc, 1.0 * sc, 1.05 * sc, petalW);
    }
    ell(cx, cy, z0 + 1.4, 0.95 * sc, 0.95 * sc, 0.72 * sc, stamen);
    gid = g0; strong = s0;
  }

  function reed(bx, by, h, lean, sw, hasHead) {
    const pts = [
      [bx, by, 1.0],
      [bx + (lean + sw) * 0.35, by - (lean - sw) * 0.15, 1.0 + h * 0.45],
      [bx + (lean + sw) * 0.95, by - (lean - sw) * 0.35, 1.0 + h]
    ];
    chain(pts, 0.68, 0.46, reedC);
    if (hasHead) {
      const p = pts[2];
      ell(p[0], p[1], p[2] - 1.2, 0.95, 0.95, 1.9, cattail);
    }
  }

  function build(t) {
    const ph = (t / N) * TAU;
    const bob1 = Math.sin(ph) * 0.55;
    const bob2 = Math.sin(ph + 2.1) * 0.5;
    const bob3 = Math.sin(ph + 4.2) * 0.52;
    const sw = Math.sin(ph) * 1.4;

    // 1. Thick isometric terrain island plinth with stratified earth & mossy lip
    const R = 16.5;
    vpr(-9.0, 1.2, roundedOct(R, 4.2), soilD, (x, y, z, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x / 13.4, y / 12.6);
        if (d < 0.93) {
          // Pond water surface with depth ring, animated ripples & shimmer
          const rip = Math.sin(d * 10 - ph * 2);
          const gl = Math.sin(x * 0.7 + y * 0.5 + ph * 2);
          if (d < 0.87 && d > 0.78 && rip > 0.55) return waterHi;
          const rRing = (ph / TAU * 2) % 1;
          if (Math.abs(d - (0.18 + rRing * 0.65)) < 0.055 && rRing < 0.82) return waterHi;
          if (d < 0.42) return rip > 0.45 ? waterMid : waterDeep;
          if (d < 0.72) return gl > 0.68 ? waterLt : waterMid;
          if (x + y < -7) return waterDeep;
          return d > 0.85 ? sand : waterLt;
        }
        if (d < 1.02) return x + y < -6 ? soilD : sand;
        const m = Math.sin(x * 0.9 + y * 0.7) * 0.5 + Math.cos(x * 0.45 - y * 1.1) * 0.5;
        return m > 0.35 ? grassHi : grass;
      }
      // Side walls: mossy overhanging grass lip -> warm loam -> dark subsoil strata
      const lip = -0.3 + Math.sin((x - y) * 0.75) * 0.65;
      if (z > lip) return grass;
      if (z > -2.6 + Math.sin((x + y) * 0.5) * 0.6) return soilL;
      if (z < -5.8) return subRock;
      return bayer(x - y, z) > 0.65 ? soilL : soilD;
    });

    // Subtle lush grassy bank bevel tufts along rim
    const tufts = [
      [-13.5, 4.0], [-12.0, -6.0], [-5.0, -13.5], [4.5, -13.5],
      [13.0, -4.5], [11.5, 8.5], [2.5, 13.5], [-8.0, 11.8]
    ];
    for (let i = 0; i < tufts.length; i++) {
      const [gx, gy] = tufts[i];
      ell(gx, gy, 1.5, 1.9, 1.7, 0.85, i % 2 ? grass : grassHi);
    }

    // 2. Underwater swimming red goldfish (bold rounded koi/goldfish curve with wagging tail)
    const fAng = ph;
    const fx = Math.cos(fAng) * 6.5;
    const fy = Math.sin(fAng) * 6.0;
    const vx = -Math.sin(fAng) * 6.5, vy = Math.cos(fAng) * 6.0;
    const fl = Math.hypot(vx, vy) || 1;
    const dx = vx / fl, dy = vy / fl;
    const nx = -dy, ny = dx;
    const wag = Math.sin(ph * 6) * 1.2;
    for (let s = -2.4; s <= 1.8; s += 0.6) {
      const pSh = scr(fx + dx * s + 0.6, fy + dy * s + 0.6, 1.25);
      dots.push([pSh[0], pSh[1], pSh[2] + 3, fishSh[0]]);
    }
    for (let s = -1.8; s <= 1.6; s += 0.5) {
      const p = scr(fx + dx * s, fy + dy * s, 1.38);
      dots.push([p[0], p[1], p[2] + 6, s > 0.3 ? fishHi[0] : fishC[0]]);
      if (s > -0.6 && s < 1.2) {
        dots.push([p[0] + 1, p[1], p[2] + 6, fishC[0]]);
        dots.push([p[0], p[1] - 1, p[2] + 6, fishHi[0]]);
      }
    }
    const tailP = scr(fx - dx * 3.0 + nx * wag, fy - dy * 3.0 + ny * wag, 1.38);
    dots.push([tailP[0], tailP[1], tailP[2] + 6, fishC[0]]);
    dots.push([tailP[0] - 1, tailP[1] + 1, tailP[2] + 6, fishHi[0]]);
    dots.push([tailP[0] + 1, tailP[1] - 1, tailP[2] + 6, fishC[0]]);

    // 3. Sparkling sun glints on water surface
    const glints = [[-6.5, 3.0, 0], [5.8, -1.5, 1.8], [0.5, 7.6, 3.2], [7.2, 5.2, 4.7], [-2.5, -5.8, 2.3]];
    for (const [gx, gy, p0] of glints) {
      const v = Math.sin(ph * 2 + p0);
      if (v > 0.42) {
        const p = scr(gx, gy, 1.4);
        dots.push([p[0], p[1], p[2] + 8, hx("#ffffff")]);
        if (v > 0.78) {
          dots.push([p[0] - 1, p[1], p[2] + 8, waterHi[0]]);
          dots.push([p[0] + 1, p[1], p[2] + 8, waterHi[0]]);
        }
      }
    }

    // 4. Floating lily pads + white blooming lotus + pink bud
    lilyPad(-4.2, 2.6, 1.65, 4.5, 0.75, bob1);
    blossom(-4.4, 2.4, 1.65, bob1, 1.0);
    lilyPad(4.6, 3.6, 1.65, 3.9, 2.45, bob2);
    // Tiny pink bud
    const g0 = gid; gid = ++nid; strong = true;
    ell(4.5, 3.5, 2.65 + bob2, 1.25, 1.25, 1.55, petalP);
    ell(4.3, 3.7, 3.05 + bob2, 0.75, 0.75, 0.9, petalW);
    gid = g0; strong = false;
    lilyPad(1.2, -5.2, 1.65, 3.2, -1.1, bob3);

    // 5. Rounded bank boulders & wildflowers
    ell(-11.4, -7.8, 2.6, 3.0, 2.7, 2.1, stone);
    ell(-8.4, -10.8, 2.1, 2.1, 1.9, 1.45, stone);
    ell(11.6, 6.2, 2.3, 2.7, 2.2, 1.75, stone);
    ell(8.8, 9.8, 1.8, 1.8, 1.6, 1.15, stone);

    // Tiny bank flowers
    const flws = [[-9.5, 9.8, "#fff6f8"], [5.8, 11.8, "#ffe46c"], [12.4, -1.8, "#ffd2e0"]];
    for (const [fx0, fy0, fc] of flws) {
      const p = scr(fx0, fy0, 2.2);
      const cc = hx(fc);
      dots.push([p[0], p[1], p[2] + 12, hx("#ffd84c")]);
      dots.push([p[0] - 1, p[1], p[2] + 12, cc]);
      dots.push([p[0] + 1, p[1], p[2] + 12, cc]);
      dots.push([p[0], p[1] - 1, p[2] + 12, cc]);
    }

    // 6. Swaying cattail reeds along the back pond shore
    reed(-12.6, -2.2, 13.5, -1.6, sw, true);
    reed(-10.8, -5.2, 16.0, -0.4, sw * 1.15, true);
    reed(-9.2, -1.4, 10.5, 1.2, sw * 0.85, false);
    reed(-2.0, -12.8, 14.5, 1.0, sw * 1.05, true);
    reed(0.8, -11.6, 11.2, 1.8, sw * 0.9, false);
    reed(11.4, -8.4, 13.0, 1.5, sw * 1.0, true);
    reed(9.8, -10.8, 10.0, 0.5, sw * 0.8, false);
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return terr_pond_lily_iso;
},
function(){
const terr_cave_entrance_iso = (() => {
  // 洞窟の入り口　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [36, 18, 30], L = [255, 232, 198];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211626");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16; }

  const rock = ramp("#805038", 0.56);
  const rockDk = ramp("#563426", 0.58);
  const rockWarm = ramp("#cc7c34", 0.42);
  const pathC = ramp("#9a6d48", 0.46);
  const moss = ramp("#4e9442", 0.48);
  const mossHi = ramp("#86ca58", 0.4);
  const voidC = flat("#0f0a16");
  const voidRim = flat("#241a32");
  const wood = ramp("#764628", 0.52);
  const iron = ramp("#666c84", 0.5);
  const flmRed = flat("#e0441c"), flmOrg = flat("#ff8a20"), flmYel = flat("#ffe058"), flmCore = flat("#fffbe0");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const ph = (t / N) * TAU;
    const flick = 0.72 + 0.18 * Math.sin(ph * 4) + 0.1 * Math.sin(ph * 7 + 1.1);
    const tx = 11.2, ty = 7.4, tz = 10.2;
    const warmAt = (x, y, z, base) => {
      const d = Math.hypot(x - tx, y - ty, z - tz);
      if (d < 10.8 * flick && bayer(x + y, z) < (1 - d / (11.8 * flick)) * 1.15) return rockWarm;
      return base;
    };

    // 1. Isometric rocky ground plinth with dirt path curving from cave mouth
    const H = 16.0;
    box(0, 0, -2.6, H, H, 2.8, rockDk, (x, y, z, nz) => {
      if (nz > 0.5) {
        const dPath = Math.abs(x + 1.5 - Math.sin((y - 2) * 0.22) * 1.3);
        if (y > 2.2 && dPath < 5.0) return warmAt(x, y, z, pathC);
        return warmAt(x, y, z, bayer(x, y) > 0.68 ? rock : rockDk);
      }
      if (z > -0.9 && (x > 8 || y > 8)) return bayer(x - y, z) > 0.5 ? moss : rock;
      return z < -3.4 ? rockDk : rock;
    });

    // 2. Sculpted organic craggy mountain mound (layered rounded rock shoulders, no flat box!)
    const rockPat = (x, y, z, nz) => {
      if (nz > 0.72 && z > 18.5) return mossHi;
      if (nz > 0.58 && z > 13.0) return bayer(x, y) > 0.22 ? moss : rock;
      const crack = Math.sin(x * 0.72 + y * 0.35) + Math.cos(z * 0.62 - x * 0.28);
      return warmAt(x, y, z, crack < -0.9 ? rockDk : rock);
    };
    const g0 = gid; gid = ++nid;
    // Lower rock core skirt hugging plinth cleanly
    ell(-1.5, -7.2, 6.2, 14.5, 9.2, 9.4, rock, rockPat);
    ell(-10.2, -3.5, 7.6, 6.2, 8.2, 8.8, rock, rockPat);
    ell(8.6, -5.0, 6.4, 6.8, 7.6, 8.2, rock, rockPat);
    // Mid rocky buttresses curving upward to craggy ridge
    ell(-6.8, -6.6, 14.2, 7.8, 6.8, 8.8, rock, rockPat);
    ell(5.2, -7.2, 13.8, 7.6, 6.4, 8.2, rock, rockPat);
    ell(-1.2, -8.4, 18.4, 9.8, 6.4, 8.8, rock, rockPat);
    // Stepped jagged rock peak crags
    ell(-4.8, -8.6, 22.8, 5.4, 4.8, 5.2, rock, rockPat);
    ell(2.6, -9.0, 23.6, 5.8, 4.8, 5.6, rock, rockPat);
    ell(-1.2, -9.2, 25.8, 4.4, 4.0, 3.8, rock, rockPat);
    ell(10.8, -2.0, 3.8, 4.4, 5.0, 4.6, rock, rockPat);
    ell(-12.2, 1.0, 3.6, 4.0, 4.8, 4.6, rock, rockPat);
    gid = g0;

    // 3. Overhanging mossy turf caps clinging to upper rocky shelves
    ell(-4.8, -8.4, 26.2, 4.6, 3.6, 2.0, moss);
    ell(2.4, -8.8, 27.6, 4.8, 3.6, 2.1, mossHi);
    ell(-9.6, -5.8, 19.6, 3.8, 3.2, 1.8, moss);
    ell(7.8, -6.6, 19.2, 3.6, 3.0, 1.7, moss);

    // 4. Prominent stepped stone arch framing dark cave mouth on +y cliff face
    const archC = [-1.6, 1.8, 0.8];
    // Deep recessed dark tunnel opening facing +y clearly visible from front-left!
    box(archC[0], 0.5, 5.8, 5.2, 1.1, 5.6, voidC, (x, y, z) => {
      const dx = (x - archC[0]) / 5.2;
      const dz = (z - 5.8) / 5.6;
      if (dz > 0 && dx * dx + dz * dz > 1.02) return rock;
      if (dx > 0.35 && z < 10.2 && bayer(x, z) < 0.48 * flick) return rockWarm;
      return dx * dx + dz * dz > 0.72 ? voidRim : voidC;
    });
    // Rounded arch keystone blocks curving cleanly around entrance
    const stoneCnt = 10;
    for (let i = 0; i < stoneCnt; i++) {
      const a = Math.PI * (i / (stoneCnt - 1));
      const sx = archC[0] - Math.cos(a) * 6.8;
      const sz = archC[2] + Math.sin(a) * 11.4 + 0.8;
      ell(sx, 2.2, sz, 2.25, 2.35, 2.2, rock, (x, y, z) => warmAt(x, y, z, rock));
    }
    // Small hanging stalactites inside arch top
    for (const [sx, h] of [[-4.0, 2.4], [-1.6, 3.2], [0.8, 2.2]]) {
      cyl(sx, 1.4, 11.2 - h, 11.8, 0.15, 0.85, rockDk);
    }
    // Faint golden eyes blinking deep inside cave darkness
    if (t > 14 && t < 32 && t !== 23) {
      const e1 = scr(-2.9, 1.6, 5.6), e2 = scr(-0.7, 1.6, 5.6);
      dots.push([e1[0], e1[1], e1[2] + 6, hx("#ffe46c")]);
      dots.push([e2[0], e2[1], e2[2] + 6, hx("#ffe46c")]);
    }

    // 5. Flanking boulders & small grass tufts on front plinth
    ell(-10.8, 7.6, 2.0, 3.2, 2.6, 2.1, rock);
    ell(-12.6, 10.6, 1.2, 2.1, 1.9, 1.4, rockDk);
    ell(11.6, 10.8, 1.4, 2.2, 2.0, 1.6, rock, (x, y, z) => warmAt(x, y, z, rock));
    ell(-8.4, 12.8, 0.8, 1.8, 1.4, 0.9, mossHi);
    ell(5.2, 13.0, 0.8, 1.6, 1.4, 0.9, moss);

    // 6. Standing wooden torch shifted right beside cave arch so arch stays unobstructed
    const g1 = gid; gid = ++nid; strong = true;
    cyl(tx, ty, 0.0, 7.2, 0.9, 0.72, wood);
    cyl(tx, ty, 6.6, 7.9, 1.2, 1.45, iron);
    cyl(tx, ty, 7.8, 8.9, 1.4, 1.6, wood);
    gid = g1; strong = false;

    // 7. Animated flickering torch flame & rising ember sparks
    const sw = Math.sin(ph * 4) * 0.7;
    const hF = Math.sin(ph * 6) * 0.8;
    const fp = scr(tx, ty, tz);
    const putF = (ox, oy, c) => dots.push([fp[0] + ox, fp[1] + oy, fp[2] + 35, c]);
    for (let dy = -6 - Math.round(hF); dy <= 2; dy++) {
      const w = dy > -1 ? 2 : dy > -4 ? 2 : 1;
      for (let dx = -w; dx <= w; dx++) {
        const ax = dx + Math.round(sw * (dy < -2 ? 1 : 0.4));
        if (Math.abs(ax) === 2 && dy === -4) continue;
        let fc = flmRed[0];
        if (dy >= -3 && Math.abs(dx) <= 1) fc = flmOrg[0];
        if (dy >= -1 && dy <= 1 && Math.abs(dx) <= 1) fc = flmYel[0];
        if (dy === 0 && dx === 0) fc = flmCore[0];
        putF(ax, dy, fc);
      }
    }
    putF(Math.round(sw), -7 - Math.round(hF), flmOrg[0]);
    putF(Math.round(sw * 1.2), -8 - Math.round(hF), flmYel[0]);
    for (let i = 0; i < 3; i++) {
      const p = ((t / N) + i / 3) % 1;
      if (p < 0.85) {
        const ex = Math.round(Math.sin(p * TAU * 2 + i * 2) * 3.0);
        const ey = Math.round(-7 - p * 12);
        putF(ex, ey, p < 0.4 ? flmYel[0] : flmOrg[0]);
      }
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return terr_cave_entrance_iso;
},
function(){
const terr_wheat_field_iso = (() => {
  // 黄金の麦畑　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 20, 28], L = [255, 246, 202];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251722");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16; }

  const soilD = ramp("#5c341e", 0.54);
  const soilL = ramp("#885230", 0.48);
  const grass = ramp("#5aa442", 0.48);
  const wood = ramp("#9a6036", 0.5);
  const wheatDk = hx("#7c440c"), wheatMd = hx("#c88618"), wheatBr = hx("#f2c83c"), wheatHi = hx("#fff4a4");
  const poppyR = hx("#e83834"), poppyHi = hx("#ff8862");

  let prims = [], dots = [], lines = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const H = 16.5;
    const ph = (t / N) * TAU;

    // 1. Tilled earth diorama plinth with grass edge lip and plowed furrows
    box(0, 0, -3.5, H, H, 3.8, soilD, (x, y, z, nz) => {
      if (nz > 0.5) {
        if (Math.abs(x) > H - 2.2 || Math.abs(y) > H - 2.2) return grass;
        const fur = Math.sin(x * 1.45);
        return fur > 0.18 ? soilL : soilD;
      }
      if (z > -0.8) return grass;
      if (z > -3.5) return bayer(x - y, z) > 0.45 ? soilL : soilD;
      return soilD;
    });

    // 2. Rustic wooden split-rail fence along back -x and -y edges
    const g0 = gid; gid = ++nid; strong = true;
    for (const p of [-14.0, -4.5, 5.0, 14.0]) {
      box(p, -14.8, 5.2, 0.95, 0.95, 5.4, wood);
    }
    box(0, -14.8, 4.0, 14.6, 0.55, 0.72, wood);
    box(0, -14.8, 7.6, 14.6, 0.55, 0.72, wood);
    for (const p of [-4.5, 5.0, 14.0]) {
      box(-14.8, p, 5.2, 0.95, 0.95, 5.4, wood);
    }
    box(-14.8, 0, 4.0, 0.55, 14.6, 0.72, wood);
    box(-14.8, 0, 7.6, 0.55, 14.6, 0.72, wood);
    gid = g0; strong = false;

    // 3. Soft dense cushion base of golden stalks so the field reads thick & lush
    const rows = [-11.5, -8.5, -5.5, -2.5, 0.5, 3.5, 6.5, 9.5, 12.2];
    for (let r = 0; r < rows.length; r++) {
      const rx = rows[r];
      for (let cy = -12.0; cy <= 12.0; cy += 2.65) {
        const wy = cy + ((r % 2) * 1.1) + Math.sin(rx * 0.8 + cy) * 0.45;
        const wave = Math.sin((rx * 0.22 + wy * 0.14) - ph * 2);
        const lean = wave * 1.8 + 0.8;
        const h = 9.2 + ((Math.floor(rx + wy + 40) % 3) * 0.9) + wave * 0.6;
        const base = scr(rx, wy, 0.4);
        const tip = scr(rx + lean, wy - lean * 0.3, 0.4 + h);
        const depthC = wave > 0.32 ? wheatHi : wave > -0.25 ? wheatBr : wheatMd;
        lines.push([base, tip, depthC, wheatDk]);
      }
    }

    // 4. Tiny grass tufts & bright red field poppies along front lip
    const poppies = [[14.5, 8.2], [9.5, 14.4], [-5.2, 14.5]];
    for (const [fx, fy] of poppies) {
      const p = scr(fx, fy, 1.3);
      dots.push([p[0], p[1] + 1, p[2] + 30, hx("#2d7838")]);
      dots.push([p[0] - 1, p[1], p[2] + 30, poppyR]);
      dots.push([p[0] + 1, p[1], p[2] + 30, poppyR]);
      dots.push([p[0], p[1] - 1, p[2] + 30, poppyHi]);
      dots.push([p[0], p[1], p[2] + 30, hx("#ffca34")]);
    }
    ell(14.8, -3.5, 0.8, 1.5, 1.5, 0.75, grass);
    ell(1.5, 14.8, 0.8, 1.5, 1.5, 0.75, grass);

    // 5. Drifting golden chaff motes carried by breeze
    for (let i = 0; i < 6; i++) {
      const p = ((t / N) + i / 6) % 1;
      const mx = -12 + p * 26;
      const my = -9 + i * 3.6 + Math.sin(p * TAU * 2 + i) * 2.2;
      const mz = 10 + Math.sin(p * TAU + i) * 2.5 + i * 0.6;
      const sp = scr(mx, my, mz);
      dots.push([sp[0], sp[1], sp[2] + 40, p > 0.25 && p < 0.75 ? wheatHi : wheatBr]);
    }
  }

  function render(t) {
    prims = []; dots = []; lines = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    // Depth-sorted swaying golden wheat stalks with silky warm contour shading
    lines.sort((a, b) => a[0][2] - b[0][2]);
    const wDark = hx("#8e5410");
    for (const ln of lines) {
      const a = ln[0], b = ln[1], headC = ln[2], stemC = ln[3];
      const n = Math.max(1, Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const bow = Math.sin(u * Math.PI) * 1.1;
        const x = Math.round(a[0] + (b[0] - a[0]) * u - bow * 0.4);
        const y = Math.round(a[1] + (b[1] - a[1]) * u);
        if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) continue;
        const i = y * S + x;
        if (u < 0.38) {
          buf[i] = stemC;
          if (!buf[i + 1]) buf[i + 1] = wDark;
        } else {
          buf[i] = headC;
          buf[i - 1] = u > 0.7 ? headC : wheatMd;
          buf[i + 1] = wheatDk;
          if (u > 0.55 && u < 0.92) {
            if (!buf[i - 2]) buf[i - 2] = wDark;
            if (!buf[i + 2]) buf[i + 2] = wDark;
          }
        }
      }
      const tx = b[0], ty = b[1];
      if (tx >= 2 && ty >= 2 && tx < S - 2 && ty < S - 2) {
        buf[(ty - 1) * S + tx] = wheatHi;
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return terr_wheat_field_iso;
},
function(){
const terr_cherry_hill_iso = (() => {
  // 桜の小さな丘　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, TAU = Math.PI * 2;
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
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [46, 20, 42], L = [255, 246, 242];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  const soil = ramp("#683e26", 0.52);
  const grass = ramp("#58a846", 0.46);
  const grassHi = ramp("#94d462", 0.36);
  const grassSh = ramp("#3a7c38", 0.48);
  const bark = ramp("#5c3428", 0.56);
  const sakDk = ramp("#b44476", 0.52);
  const sakMd = ramp("#ec7ca8", 0.44);
  const sakHi = ramp("#ffc6dc", 0.30);
  const petalW = flat("#fff4f8"), petalP = flat("#ffaac8");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    const g = gid, s = strong; gid = ++nid; strong = true;
    const segs = pts.length - 1;
    for (let i = 0; i < segs; i++) {
      const a = pts[i], b = pts[i + 1];
      for (let j = 0; j < 4; j++) {
        const u = j / 4, f = (i + u) / segs, r = r0 + (r1 - r0) * f;
        ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
      }
    }
    const last = pts[segs];
    ell(last[0], last[1], last[2], r1, r1, r1, mat);
    gid = g; strong = s;
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const ph = (t / N) * TAU;
    const sw = Math.sin(ph) * 0.95;

    // 1. Earthen hill base slab + lush smooth spring grassy dome
    cyl(0, 0, -4.8, 0.2, 20.8, 21.6, soil);
    ell(0, 0, 0.0, 21.8, 21.8, 10.6, grass, (x, y, z) => {
      if (z < 0.0) return soil;
      if (Math.hypot(x - 1.5, y - 0.5) < 8.2) return grassSh;
      return z > 7.6 ? grassHi : grass;
    });

    // Scattered intentional fallen pink petals resting cleanly on grass
    const fallen = [[-11, 7], [-5, 13], [4, 12], [11, 5], [9, -6], [-12, -3], [14, 1], [1, 16], [-15, 2], [7, 14], [-8, 10], [13, -4], [-3, -12], [5, -11]];
    for (let i = 0; i < fallen.length; i++) {
      const [fx, fy] = fallen[i];
      const fz = Math.sqrt(Math.max(0, 1 - (fx * fx + fy * fy) / (21.8 * 21.8))) * 10.6 + 0.5;
      const p = scr(fx, fy, fz);
      dots.push([p[0], p[1], p[2] + 8, i % 3 === 0 ? petalW[0] : petalP[0]]);
      if (i % 2 === 0) dots.push([p[0] + 1, p[1], p[2] + 8, petalP[0]]);
    }

    // 2. Gnarled cherry tree trunk, anchoring roots & spreading branches
    chain([[0, 0, 9.2], [-0.4, 0.3, 15.0], [0.5, -0.3, 21.5], [sw * 0.35, -sw * 0.1, 25.0]], 2.7, 1.45, bark);
    chain([[-0.8, 0.5, 10.4], [-4.5, 3.8, 8.8]], 1.4, 0.85, bark);
    chain([[0.8, 0.5, 10.2], [4.2, 3.4, 8.6]], 1.3, 0.8, bark);
    chain([[0.0, -0.8, 10.2], [-1.0, -4.4, 8.8]], 1.25, 0.8, bark);
    chain([[-0.2, 0.1, 18.5], [-6.2 + sw * 0.4, 2.8, 24.5]], 1.35, 0.9, bark);
    chain([[0.4, -0.2, 19.2], [6.4 + sw * 0.4, -2.5, 25.0]], 1.3, 0.85, bark);
    chain([[0.2, -0.2, 20.0], [-1.5 + sw * 0.4, -5.8, 26.2]], 1.15, 0.8, bark);

    // 3. Full-bloom scalloped sakura canopy clouds with rich rose-to-blush depth
    const g0 = gid; gid = ++nid;
    const pat = (x, y, z, nz) => {
      if (z > 35.0) return sakHi;
      if (z < 24.2) return sakDk;
      if (nz > 0.65 && Math.sin(x * 1.1 + y * 1.3) > 0.35) return sakHi;
      return sakMd;
    };
    ell(sw, 0.0, 29.5, 10.2, 9.6, 7.2, sakMd, pat);
    ell(-7.6 + sw * 0.9, 3.2, 26.4, 7.5, 7.0, 5.6, sakMd, pat);
    ell(7.8 + sw * 0.9, -2.4, 26.8, 7.2, 6.8, 5.4, sakDk, pat);
    ell(-2.2 + sw * 0.9, -6.8, 27.6, 7.0, 6.4, 5.4, sakDk, pat);
    ell(4.0 + sw * 0.9, 6.2, 26.2, 6.2, 6.0, 5.0, sakDk, pat);
    ell(-1.6 + sw * 1.05, 1.2, 33.4, 7.0, 6.6, 5.0, sakHi, pat);
    ell(4.4 + sw * 1.0, -1.6, 32.2, 5.2, 5.0, 4.2, sakHi, pat);
    gid = g0;

    // 4. Tiny sunlit blossom flecks across canopy crest
    const dotsPos = [[-5, 4, 33], [2, 2, 37], [-1, -4, 34], [6, -1, 31], [-9, 4, 28], [0, 5, 29]];
    for (let i = 0; i < dotsPos.length; i++) {
      const [bx, by, bz] = dotsPos[i];
      const p = scr(bx + sw, by, bz);
      dots.push([p[0], p[1], p[2] + 35, petalW[0]]);
    }

    // 5. Drifting cherry blossom petals fluttering down in smooth loop
    for (let i = 0; i < 9; i++) {
      const p = ((t / N) + i / 9) % 1;
      const sx = -12 + ((i * 17) % 24) + Math.sin(p * TAU * 2 + i * 1.1) * 3.8 + p * 6;
      const sy = -9 + ((i * 13) % 19) + Math.cos(p * TAU * 1.5 + i) * 2.4;
      const sz = 34.0 - p * 29.0;
      const sp = scr(sx, sy, sz);
      dots.push([sp[0], sp[1], sp[2] + 30, i % 2 ? petalW[0] : petalP[0]]);
      if (i % 3 === 0) dots.push([sp[0] + 1, sp[1], sp[2] + 30, petalP[0]]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return terr_cherry_hill_iso;
},
function(){
const bg_blue_sky_clouds_iso = (() => {
  // 青空と入道雲　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 38, 72], L = [255, 252, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1c2440");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16; }

  const SKY = ["#1456b8", "#267ee0", "#48a8f4", "#7eceff", "#bcecff", "#dff7ff"].map(flat);
  const frameC = ramp("#6aaae0", 0.36);
  const soil = ramp("#6b4a34", 0.5);
  const hill = ramp("#52a246", 0.46);
  const hillHi = ramp("#8cd260", 0.36);
  const cloudW = ramp("#f4f8ff", 0.24);
  const cloudS = ramp("#bcd4ee", 0.32);
  const sunC = flat("#fff4a4"), sunO = flat("#ffd658"), sunW = flat("#ffffff");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function pickSky(z, x, y) {
    const v = 1 - Math.max(0, Math.min(1, z / 28.0));
    const idx = Math.floor(v * SKY.length + (bayer(x + y, z) - 0.5) * 0.72);
    return SKY[Math.max(0, Math.min(SKY.length - 1, idx))];
  }

  function build(t) {
    const H = 16;
    const ph = (t / N) * TAU;
    const drift = Math.sin(ph) * 1.4;
    const drift2 = Math.cos(ph) * 1.6;

    // 1. Lush rolling summer hills ground slab
    box(0, 0, -2.5, H, H, 2.7, soil, (x, y, z, nz) => {
      if (nz > 0.5) return Math.sin(x * 0.25 + y * 0.2) > 0.15 ? hillHi : hill;
      return z > -0.9 ? hill : soil;
    });
    ell(-6.0, 2.0, 0.4, 9.5, 8.8, 2.8, hill);
    ell(5.5, -5.0, 0.6, 9.0, 8.2, 3.0, hillHi);

    // 2. Vivid azure summer sky backdrop walls
    const skyPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return frameC;
      if (isLeft && y > 15.2) return frameC;
      if (!isLeft && x > 15.2) return frameC;
      return pickSky(z, x, y);
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.5, SKY[2], skyPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.5, SKY[2], skyPat(false));

    // 3. Radiant golden sun hovering near left sky corner + sparkling rays
    const sx = -10.8, sy = -10.8, sz = 21.2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    ell(sx, sy, sz, 3.4, 3.4, 3.4, sunO, (x, y, z) => (z > sz + 0.6 ? sunW : sunC));
    for (let a = 0; a < 8; a++) {
      const ang = a * TAU / 8 + ph * 0.5;
      const dist = 5.0 + (a % 2) * 1.4 + pulse * 1.0;
      const rp = scr(sx + Math.cos(ang) * dist * 0.5, sy - Math.cos(ang) * dist * 0.5, sz + Math.sin(ang) * dist);
      dots.push([rp[0], rp[1], rp[2] + 6, a % 2 ? sunC[0] : sunW[0]]);
    }

    // 4. Grand billowing 3D cumulonimbus cloud tower rising above the hills
    const g0 = gid; gid = ++nid;
    const cx = 3.0 + drift * 0.6, cy = -3.0 - drift * 0.6;
    const cloudPat = (x, y, z, nz) => {
      if (z < 10.6 && nz < 0.35) return cloudS;
      return z > 18.8 ? cloudW : cloudW;
    };
    // Soft cool blue-lavender shadow base puffs
    ell(cx - 5.2, cy + 4.4, 9.8, 5.4, 4.6, 3.4, cloudS);
    ell(cx + 4.8, cy - 3.6, 10.2, 5.2, 4.4, 3.4, cloudS);
    ell(cx, cy + 0.5, 9.6, 6.2, 5.2, 3.6, cloudS);
    // Mid billowing cauliflower body
    ell(cx - 4.4, cy + 2.8, 13.6, 5.8, 5.0, 4.4, cloudW, cloudPat);
    ell(cx + 4.6, cy - 2.6, 14.0, 5.6, 4.8, 4.4, cloudW, cloudPat);
    ell(cx, cy, 15.2, 6.8, 5.8, 5.4, cloudW, cloudPat);
    // Towering sunlit snow-white crown caps
    ell(cx - 2.6, cy + 1.4, 19.6, 5.0, 4.4, 4.6, cloudW);
    ell(cx + 2.8, cy - 1.2, 18.8, 4.6, 4.2, 4.2, cloudW);
    ell(cx + 0.2, cy - 0.2, 23.0, 5.2, 4.6, 4.4, cloudW);
    gid = g0;

    // 5. Smaller drifting foreground cloudlet
    const fx = -7.0 + drift2, fy = 7.2 + drift2 * 0.4;
    const g1 = gid; gid = ++nid;
    ell(fx, fy, 7.6, 3.6, 2.8, 2.1, cloudS);
    ell(fx - 1.2, fy + 0.4, 8.8, 3.0, 2.4, 2.0, cloudW);
    ell(fx + 2.2, fy - 0.6, 8.4, 2.6, 2.2, 1.8, cloudW);
    gid = g1;

    // 6. Crisp sunlit sky sparkles
    const gls = [[-2, -13, 25, 0.0], [11, -13, 24, 2.1], [-13, 6, 19, 4.0]];
    for (const [gx, gy, gz, p0] of gls) {
      const v = Math.sin(ph * 2 + p0);
      if (v > 0.6) {
        const p = scr(gx, gy, gz);
        dots.push([p[0], p[1], p[2] + 15, sunW[0]]);
        dots.push([p[0] - 1, p[1], p[2] + 15, hx("#c8f0ff")]);
        dots.push([p[0] + 1, p[1], p[2] + 15, hx("#c8f0ff")]);
        dots.push([p[0], p[1] - 1, p[2] + 15, hx("#c8f0ff")]);
        dots.push([p[0], p[1] + 1, p[2] + 15, hx("#c8f0ff")]);
      }
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7.5)) { c = lin[j]; break; }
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
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_blue_sky_clouds_iso;
},
function(){
const bg_rainy_city_window_iso = (() => {
  // 雨の日の窓辺　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [34, 22, 38], L = [252, 240, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211626");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16; }

  const floorW = ramp("#a4704a", 0.46);
  const floorDk = ramp("#7d5134", 0.48);
  const wallC = ramp("#c6bcb0", 0.42);
  const wainscot = ramp("#7e5238", 0.48);
  const wood = ramp("#6d4228", 0.52);
  const sillC = ramp("#a66e46", 0.44);
  const sky = ["#30425c", "#425978", "#5d7898", "#809bb8"].map(flat);
  const towerC = flat("#304058"), towerLit = flat("#ebd290"), mistC = flat("#7d95ae");
  const clay = ramp("#c65a3c", 0.48);
  const leaf = ramp("#4ea64e", 0.46);
  const leafHi = ramp("#8cd668", 0.36);
  const dropW = hx("#eef9ff"), dropTrail = hx("#9ec2dc");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function paneShade(u, z, t) {
    // Faint misty skyline silhouettes visible through rainy glass
    const h = ((Math.floor((u + 16) / 3.5) * 7) % 5) * 1.4 + 10.5;
    if (z < h) {
      if (z < 8.4 && ((Math.floor(u + z)) & 1) === 0) return mistC;
      if (Math.floor((u + 16) * 1.3) % 2 === 0 && Math.floor(z) % 2 === 0 && z > 8.8 && z < h - 1.2) {
        if ((Math.floor(u * 5 + z * 3) % 5) === 0) return towerLit;
      }
      return towerC;
    }
    const v = 1 - Math.max(0, Math.min(1, (z - 7.5) / 18.0));
    const idx = Math.floor(v * sky.length + (bayer(u, z) - 0.5) * 0.65);
    return sky[Math.max(0, Math.min(sky.length - 1, idx))];
  }

  function build(t) {
    const H = 16;
    const ph = (t / N) * TAU;
    const sw = Math.sin(ph) * 0.6;

    // 1. Cozy hardwood floor slab
    box(0, 0, -2.5, H, H, 2.7, floorDk, (x, y, z, nz) => {
      if (nz > 0.5) return Math.floor((y + 16) / 4) % 2 === 0 && Math.abs((x + 16) % 4) > 0.25 ? floorW : floorDk;
      return z > -0.9 ? floorW : floorDk;
    });

    // 2. Cutaway room walls with big recessed casement frames looking onto rainy city
    const wallPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return wood;
      if (isLeft && y > 15.2) return wood;
      if (!isLeft && x > 15.2) return wood;
      const u = isLeft ? y : x;
      const inWin = Math.abs(u) < 9.5 && z > 7.5 && z < 24.8;
      if (inWin) {
        // Dark-wood casement outer border & muntin cross bars
        if (Math.abs(u) > 8.1 || z < 8.8 || z > 23.4) return wood;
        if (Math.abs(u) < 0.7 || Math.abs(z - 16.0) < 0.7) return wood;
        return paneShade(u, z, t);
      }
      if (z < 6.4) return wainscot;
      return wallC;
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.5, wallC, wallPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.5, wallC, wallPat(false));

    // 3. Projecting warm wooden ledges beneath both casements
    const g0 = gid; gid = ++nid; strong = true;
    box(-12.6, 0, 7.0, 2.2, 10.6, 0.9, sillC);
    box(0, -12.6, 7.0, 10.6, 2.2, 0.9, sillC);
    gid = g0; strong = false;

    // 4. Cute terracotta potted green plant sitting on left sill
    const px0 = -12.2, py0 = 3.2;
    const g1 = gid; gid = ++nid; strong = true;
    cyl(px0, py0, 7.8, 11.4, 2.0, 2.8, clay);
    cyl(px0, py0, 10.6, 11.8, 3.0, 3.1, clay);
    gid = g1; strong = false;
    ell(px0 + sw * 0.5, py0 - 1.5, 13.8, 2.3, 1.5, 1.6, leaf);
    ell(px0 - 0.5 + sw * 0.6, py0 + 1.6, 14.0, 2.2, 1.6, 1.6, leafHi);
    ell(px0 + sw * 0.8, py0, 16.0, 1.8, 1.8, 2.1, leafHi);

    // Tiny cozy potted twin/round table accent on floor
    ell(4.0, 4.0, 0.5, 6.2, 6.2, 0.4, ramp("#866874", 0.35));

    // 5. Animated gleaming raindrops sliding down both glass panes!
    for (let i = 0; i < 6; i++) {
      const p = ((t / N) + i * 0.17) % 1;
      const u = -6.8 + ((i * 5.2) % 13.6);
      if (Math.abs(u) < 1.1) continue;
      const z = 22.8 - p * 13.4;
      const dp1 = scr(-14.2, u, z);
      dots.push([dp1[0], dp1[1], dp1[2] + 8, dropW]);
      dots.push([dp1[0], dp1[1] - 1, dp1[2] + 8, dropTrail]);
      dots.push([dp1[0], dp1[1] - 2, dp1[2] + 8, dropTrail]);
    }
    for (let i = 0; i < 5; i++) {
      const p = ((t / N) + i * 0.21 + 0.1) % 1;
      const u = -6.5 + ((i * 4.8) % 13.0);
      if (Math.abs(u) < 1.1) continue;
      const z = 22.6 - p * 13.2;
      const dp2 = scr(u, -14.2, z);
      dots.push([dp2[0], dp2[1], dp2[2] + 8, dropW]);
      dots.push([dp2[0], dp2[1] - 1, dp2[2] + 8, dropTrail]);
      dots.push([dp2[0], dp2[1] - 2, dp2[2] + 8, dropTrail]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7.5)) { c = lin[j]; break; }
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
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_rainy_city_window_iso;
},
function(){
const bg_night_city_lights_iso = (() => {
  // 夜の街の夜景　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [12, 12, 30], L = [156, 172, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.46)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#100e20");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16; }

  const SKY = ["#0b0c22", "#141638", "#202454", "#322f6c", "#4c3e80"].map(flat);
  const rimC = ramp("#2e3462", 0.46);
  const roadC = ramp("#262b4a", 0.48);
  const bayC = flat("#0e122c");
  const bayRim = flat("#3e487e");
  const bldA = ramp("#1d2346", 0.54);
  const bldB = ramp("#2a2c56", 0.5);
  const lits = ["#ffe87c", "#ffb65c", "#7ee8ff", "#ff96bc", "#b8ffd6"].map(flat);
  const winDim = flat("#252a50");
  const antC = ramp("#56608e", 0.48);
  const beaconOn = flat("#ff465c"), beaconOff = flat("#6e1c28");
  const moonC = flat("#ffe06c"), moonHi = flat("#fff8cc");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function pickSky(z, x, y) {
    const v = 1 - Math.max(0, Math.min(1, z / 28.0));
    const idx = Math.floor(v * SKY.length + (bayer(x + y, z) - 0.5) * 0.72);
    return SKY[Math.max(0, Math.min(SKY.length - 1, idx))];
  }

  function tower(cx, cy, w, d, h, mat, ph, spire) {
    const roofTrim = ramp("#4a528c", 0.36);
    const winPat = (x, y, z, nz) => {
      if (nz > 0.5) return Math.max(Math.abs(x - cx) - w, Math.abs(y - cy) - d) > -0.8 ? roofTrim : mat;
      if (z > h - 0.85) return roofTrim;
      const u = Math.abs(x - cx) > w - 0.4 ? y : x;
      const ui = Math.floor((u + 20) / 1.85);
      const zi = Math.floor(z / 2.2);
      const fu = ((u + 20) % 1.85 + 1.85) % 1.85;
      const fz = (z % 2.2 + 2.2) % 2.2;
      if (z > 1.2 && z < h - 1.1 && fu > 0.32 && fu < 1.5 && fz > 0.42 && fz < 1.72) {
        const hash = Math.abs((ui * 13 + zi * 7 + Math.round(cx * 2 + cy * 3))) % 9;
        if (hash < 5) {
          const lit = Math.sin(ph + ui * 0.9 + zi * 0.7) > -0.45;
          return lit ? lits[hash] : winDim;
        }
      }
      return mat;
    };
    box(cx, cy, h / 2, w, d, h / 2, mat, winPat);
    if (spire) {
      cyl(cx, cy, h, h + 4.4, 0.38, 0.25, antC);
      const bp = scr(cx, cy, h + 4.8);
      dots.push([bp[0], bp[1], bp[2] + 10, Math.sin(ph * 2 + cx) > 0 ? beaconOn[0] : beaconOff[0]]);
    }
  }

  function build(t) {
    const H = 16;
    const ph = (t / N) * TAU;

    // 1. Waterfront city plinth with bay harbor water reflecting shimmering lights
    box(0, 0, -2.5, H, H, 2.7, roadC, (x, y, z, nz) => {
      if (nz > 0.5) {
        if (x + y > 8.2) {
          const hash = Math.abs(Math.floor(x * 1.4) * 7 + Math.floor(y * 1.4) * 5) % 13;
          if (hash < 3 && Math.sin(ph * 2 + x + y) > -0.15) return lits[(hash + Math.floor(x)) % lits.length];
          return bayC;
        }
        if (x + y > 7.4) return bayRim;
        return roadC;
      }
      return z > -0.9 ? rimC : roadC;
    });

    // 2. Deep indigo night sky backdrop walls
    const skyPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return rimC;
      if (isLeft && y > 15.2) return rimC;
      if (!isLeft && x > 15.2) return rimC;
      return pickSky(z, x, y);
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.5, SKY[1], skyPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.5, SKY[1], skyPat(false));

    // 3. Glowing golden crescent moon on right sky wall
    const mx = 7.2, my = -13.6, mz = 22.8;
    const mp = scr(mx, my, mz);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d1 = Math.hypot(dx, dy);
        const d2 = Math.hypot(dx + 1.8, dy + 0.8);
        if (d1 <= 3.6 && d2 > 2.9) {
          dots.push([mp[0] + dx, mp[1] + dy, mp[2] + 8, d1 < 2.8 ? moonHi[0] : moonC[0]]);
        }
      }
    }

    // 4. Twinkling night sky stars
    const stars = [[-13.8, 4, 24, 0], [-13.8, -5, 22, 1.4], [-13.8, 9, 17, 2.7], [-5, -13.8, 25, 3.8], [1, -13.8, 22, 0.9], [11, -13.8, 19, 4.9]];
    for (const [sx, sy, sz, p0] of stars) {
      const v = Math.sin(ph * 2 + p0);
      const sp = scr(sx, sy, sz);
      dots.push([sp[0], sp[1], sp[2] + 6, v > 0.4 ? hx("#ffffff") : v > -0.2 ? hx("#dce8ff") : hx("#6e7eb8")]);
      if (v > 0.72) {
        dots.push([sp[0] - 1, sp[1], sp[2] + 6, hx("#a8c6ff")]);
        dots.push([sp[0] + 1, sp[1], sp[2] + 6, hx("#a8c6ff")]);
      }
    }

    // 5. Tiered cluster of dark navy 3D skyscrapers with colorful lit windows
    tower(-9.8, -9.8, 4.0, 4.0, 21.0, bldA, ph, true);
    tower(-9.6, -1.6, 3.6, 3.8, 15.0, bldB, ph, false);
    tower(-1.2, -9.8, 3.8, 3.6, 17.6, bldB, ph, true);
    tower(-8.6, 5.6, 3.2, 3.2, 10.6, bldA, ph, false);
    tower(-1.6, -2.0, 4.0, 3.8, 13.8, bldA, ph, false);
    tower(5.8, -8.8, 3.4, 3.4, 12.2, bldA, ph, false);
    tower(-2.2, 4.4, 3.2, 3.0, 8.6, bldB, ph, false);
    tower(4.2, -1.8, 3.2, 3.0, 9.8, bldB, ph, false);
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7.5)) { c = lin[j]; break; }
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
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_night_city_lights_iso;
},
function(){
const bg_underwater_sea_iso = (() => {
  // 青い海中世界　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [18, 32, 62], L = [224, 248, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#121a2e");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16; }

  const SEA = ["#0c3872", "#145ca0", "#1e88cc", "#36b6e8", "#78e0fa", "#cbf8ff"].map(flat);
  const rimC = ramp("#246ca8", 0.46);
  const sand = ramp("#d2b072", 0.42);
  const sandDk = ramp("#9a7a4a", 0.48);
  const stone = ramp("#566f88", 0.48);
  const kelp = ramp("#309c56", 0.48);
  const coralP = ramp("#ec6074", 0.45);
  const coralO = ramp("#f49c3a", 0.42);
  const starC = flat("#f080c4");
  const bubW = hx("#e8fbff"), bubB = hx("#68c8f0");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function chain(pts, r0, r1, mat) {
    const g = gid, s = strong; gid = ++nid; strong = true;
    const segs = pts.length - 1;
    for (let i = 0; i < segs; i++) {
      const a = pts[i], b = pts[i + 1];
      for (let j = 0; j < 3; j++) {
        const u = j / 3, f = (i + u) / segs, r = r0 + (r1 - r0) * f;
        ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
      }
    }
    const last = pts[segs];
    ell(last[0], last[1], last[2], r1, r1, r1, mat);
    gid = g; strong = s;
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const H = 16;
    const ph = (t / N) * TAU;
    const sw = Math.sin(ph) * 1.4;

    // 1. Sandy seafloor dunes with rippling sunlight caustics
    box(0, 0, -2.5, H, H, 2.7, sandDk, (x, y, z, nz) => {
      if (nz > 0.5) {
        const rip = Math.sin(x * 0.45 + y * 0.35 + ph) * 0.25;
        return rip > 0.12 ? sand : sandDk;
      }
      return z > -0.8 ? sand : sandDk;
    });
    ell(-6.0, 5.0, 0.2, 7.6, 6.2, 1.4, sand);
    ell(6.0, -5.0, 0.2, 7.2, 6.0, 1.3, sand);

    // 2. Deep ocean blue backdrop walls with animated sunlight god-rays & surface crest
    const seaPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return rimC;
      if (isLeft && y > 15.2) return rimC;
      if (!isLeft && x > 15.2) return rimC;
      const u = isLeft ? y : x;
      const wave = 26.8 + Math.sin(u * 0.4 + ph * 2) * 0.7;
      if (z > wave) return SEA[5];
      let l = Math.max(0, Math.min(0.95, z / 28.0));
      const beamU = u - (28 - z) * 0.32 + Math.sin(ph) * 2.0;
      if (Math.abs(beamU + 3.5) < 3.4 || Math.abs(beamU - 6.5) < 2.8) l += 0.28 * (z / 28.0);
      const idx = Math.floor(l * SEA.length + (bayer(u, z) - 0.5) * 0.7);
      return SEA[Math.max(0, Math.min(SEA.length - 1, idx))];
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.5, SEA[2], seaPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.5, SEA[2], seaPat(false));

    // 3. Gently swaying leafy 3D kelp fronds along back walls
    chain([[-11.8, -10.8, 0.6], [-11.5 + sw * 0.4, -10.2, 8.2], [-10.8 + sw, -9.8, 15.8], [-11.2 + sw * 1.2, -9.5, 22.0]], 1.0, 0.65, kelp);
    for (let k = 0; k < 4; k++) {
      const side = k % 2 === 0 ? 1 : -1;
      const kz = 4.5 + k * 4.4;
      ell(-11.4 + sw * (0.25 + k * 0.22) + side * 1.8, -10.2 - side * 0.6, kz, 2.0, 0.9, 1.0, kelp);
    }
    chain([[-8.5, -11.4, 0.6], [-8.8 + sw * 0.4, -11.0, 7.6], [-8.2 + sw * 0.9, -10.5, 14.0]], 0.9, 0.55, kelp);
    ell(-8.6 + sw * 0.5 + 1.6, -10.9, 6.2, 1.7, 0.85, 0.95, kelp);
    ell(-8.4 + sw * 0.8 - 1.5, -10.6, 10.6, 1.6, 0.85, 0.9, kelp);
    chain([[10.5, -11.6, 0.6], [10.0 + sw * 0.4, -11.0, 8.4], [10.8 + sw, -10.6, 16.5], [10.2 + sw * 1.1, -10.2, 21.6]], 1.0, 0.6, kelp);
    for (let k = 0; k < 4; k++) {
      const side = k % 2 === 0 ? -1 : 1;
      const kz = 4.8 + k * 4.3;
      ell(10.3 + sw * (0.25 + k * 0.22) + side * 1.8, -10.8, kz, 1.9, 0.9, 1.0, kelp);
    }

    // 4. Branching pink & golden coral reefs + seabed rocks + starfish
    chain([[-6.4, 2.2, 1.0], [-7.8, 3.6, 5.2], [-9.2, 4.6, 8.4]], 1.3, 0.85, coralP);
    chain([[-7.8, 3.6, 5.2], [-6.2, 4.8, 8.8]], 1.0, 0.7, coralP);
    chain([[-6.4, 2.2, 1.0], [-4.8, 1.2, 5.8], [-4.0, 0.4, 9.2]], 1.2, 0.75, coralP);
    chain([[6.2, -1.8, 1.0], [7.8, -0.4, 5.4], [9.0, 0.8, 8.8]], 1.25, 0.75, coralO);
    chain([[7.8, -0.4, 5.4], [6.6, -2.0, 9.2]], 0.95, 0.65, coralO);
    chain([[6.2, -1.8, 1.0], [4.6, -3.4, 6.2]], 1.1, 0.68, coralO);
    ell(-1.0, 2.6, 1.2, 2.6, 2.2, 1.5, stone);
    ell(2.6, 4.6, 0.9, 1.8, 1.6, 1.1, stone);
    // Cute purple-pink starfish resting on front sand
    const sp0 = scr(6.4, 7.6, 0.8);
    dots.push([sp0[0], sp0[1], sp0[2] + 6, starC[0]]);
    dots.push([sp0[0] - 1, sp0[1], sp0[2] + 6, starC[0]]);
    dots.push([sp0[0] + 1, sp0[1], sp0[2] + 6, starC[0]]);
    dots.push([sp0[0], sp0[1] - 1, sp0[2] + 6, starC[0]]);
    dots.push([sp0[0], sp0[1] + 1, sp0[2] + 6, hx("#b84888")]);

    // 5. Small schooling fish swimming along curved loops
    for (let i = 0; i < 3; i++) {
      const a = ph + i * 2.1;
      const fx = Math.cos(a) * 6.4;
      const fy = Math.sin(a) * 5.8;
      const fz = 11.2 + i * 3.4 + Math.sin(ph * 2 + i) * 1.2;
      const fp = scr(fx, fy, fz);
      const fc = i === 1 ? hx("#ff9644") : hx("#ffe470");
      dots.push([fp[0], fp[1], fp[2] + 14, fc]);
      dots.push([fp[0] + 1, fp[1], fp[2] + 14, fc]);
      dots.push([fp[0] - 1, fp[1], fp[2] + 14, i === 1 ? hx("#cc5418") : hx("#d4961c")]);
      dots.push([fp[0] + 2, fp[1] - 1, fp[2] + 14, hx("#ffffff")]);
    }

    // 6. Rising sparkling white/cyan air bubbles
    for (let i = 0; i < 8; i++) {
      const p = ((t / N) + i * 0.125) % 1;
      const bx = -9 + ((i * 7.2) % 18) + Math.sin(p * TAU * 2 + i) * 1.1;
      const by = -9 + ((i * 5.8) % 18);
      const bz = 2.0 + p * 23.0;
      const bp = scr(bx, by, bz);
      dots.push([bp[0], bp[1], bp[2] + 18, bubW]);
      if (i % 3 === 0) {
        dots.push([bp[0] + 1, bp[1] + 1, bp[2] + 18, bubB]);
      }
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7.5)) { c = lin[j]; break; }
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
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_underwater_sea_iso;
},
function(){
const bg_space_nebula_iso = (() => {
  // 星雲の宇宙空間　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [14, 10, 28], L = [232, 224, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#120d1e");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16; }

  const VOID = ["#090514", "#120a24", "#1f123a", "#30184e"].map(flat);
  const BLUE_N = ["#1b164c", "#1e3a88", "#2c6ec4", "#54b2ee", "#a6e6ff"].map(flat);
  const PINK_N = ["#2c1042", "#681d6c", "#ae328c", "#e864b4", "#ffbee2"].map(flat);
  const CORE_N = ["#7842a8", "#ba76d8", "#f4b8f0", "#fff4ff"].map(flat);
  const rimC = ramp("#3a2860", 0.45);
  const planetA = ramp("#7d6ec0", 0.5);
  const planetB = ramp("#a494de", 0.42);
  const moonC = ramp("#52b8d8", 0.45);
  const ringFront = hx("#f8c8ee"), ringHi = hx("#fff0fa"), ringBack = hx("#8e6cb8");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function nebulaCol(u, v, ph) {
    const w1 = Math.sin(u * 2.5 + v * 1.9 + 0.6) * 0.35 + Math.cos(v * 3.4 - u * 2.1) * 0.25;
    const drift = Math.sin(ph + u * 1.4) * 0.06;
    const bAmt = Math.min(1, Math.exp(-((u + 0.38 + w1 * 0.22) ** 2 / 0.32 + (v - 0.12) ** 2 / 0.24)) * 0.9 + drift);
    const pAmt = Math.min(1, Math.exp(-((u - 0.25 - w1 * 0.2) ** 2 / 0.28 + (v + 0.18) ** 2 / 0.22)) * 0.9 - drift);
    const total = Math.min(1, (bAmt + pAmt) * 0.65);
    const b = bayer(u * 14 + 30, v * 14 + 30);
    if (total > 0.78 && bAmt > 0.38 && pAmt > 0.38) {
      return CORE_N[Math.max(0, Math.min(3, Math.floor((total - 0.68) * 3.2 + (b - 0.5) * 0.8)))];
    }
    if (total > 0.20) {
      const rampSet = b < (pAmt + 0.08) / (bAmt + pAmt + 0.16) ? PINK_N : BLUE_N;
      return rampSet[Math.max(0, Math.min(4, Math.floor((total - 0.15) * 1.25 * 5 + (b - 0.5) * 0.8)))];
    }
    return VOID[Math.max(0, Math.min(3, Math.floor(total * 3.0 * 4 + (b - 0.5) * 0.7)))];
  }

  function build(t) {
    const H = 16;
    const ph = (t / N) * TAU;

    // 1. Deep void cosmic cube base with glowing nebula swath underneath
    box(0, 0, -2.5, H, H, 2.7, VOID[1], (x, y, z, nz) => {
      if (nz > 0.5) return nebulaCol(x / 18, y / 18, ph);
      return z > -0.9 ? rimC : VOID[0];
    });

    // 2. Swirling blue-pink-violet cosmic nebula backdrop walls
    const wallPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return rimC;
      if (isLeft && y > 15.2) return rimC;
      if (!isLeft && x > 15.2) return rimC;
      const u = isLeft ? (y / 16 - 0.35) : (x / 16 + 0.35);
      const v = (z - 14) / 15;
      return nebulaCol(u, v, ph);
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.5, VOID[1], wallPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.5, VOID[1], wallPat(false));

    // 3. Sculpted floating ringed planet centered in 3D diorama space
    const pcx = 1.6, pcy = 0.6, pcz = 14.2 + Math.sin(ph) * 0.6;
    const pr = 5.4;
    const drawRing = (front) => {
      for (let a = 0; a < 48; a++) {
        const ang = a * TAU / 48;
        const isFront = Math.sin(ang) > 0;
        if (isFront !== front) continue;
        for (const rr of [7.8, 9.2]) {
          const rx = pcx + Math.cos(ang) * rr;
          const ry = pcy + Math.sin(ang) * rr * 0.68;
          const rz = pcz - Math.cos(ang) * 2.2 + Math.sin(ang) * 0.6;
          const sp = scr(rx, ry, rz);
          const zBias = front ? 18 : -8;
          const cc = front ? (rr < 8.5 ? ringHi : ringFront) : ringBack;
          dots.push([sp[0], sp[1], sp[2] + zBias, cc]);
          dots.push([sp[0] + 1, sp[1], sp[2] + zBias, cc]);
        }
      }
    };
    drawRing(false);
    ell(pcx, pcy, pcz, pr, pr, pr, planetA, (x, y, z) => (Math.sin((z - pcz) * 1.15) > 0.1 ? planetB : planetA));
    drawRing(true);

    // 4. Small orbiting turquoise moon
    const ma = ph;
    ell(pcx + Math.cos(ma) * 10.6, pcy + Math.sin(ma) * 8.2, pcz + 6.4 + Math.sin(ma) * 1.6, 2.0, 2.0, 2.0, moonC);

    // 5. Twinkling cross stars scattered across void
    const stars = [[-13.8, 6, 24, 0, "#ffffff"], [-13.8, -6, 20, 1.3, "#9ae4ff"], [-13.8, 10, 13, 2.5, "#ffe8b4"], [-7, -13.8, 25, 3.6, "#ffbee4"], [5, -13.8, 23, 0.8, "#ffffff"], [11, -13.8, 16, 4.1, "#9ae4ff"]];
    for (const [sx, sy, sz, p0, hc] of stars) {
      const v = Math.sin(ph * 2 + p0);
      const sp = scr(sx, sy, sz);
      const cc = hx(hc);
      dots.push([sp[0], sp[1], sp[2] + 6, v > 0.5 ? hx("#ffffff") : cc]);
      if (v > 0.65) {
        dots.push([sp[0] - 1, sp[1], sp[2] + 6, cc]);
        dots.push([sp[0] + 1, sp[1], sp[2] + 6, cc]);
        dots.push([sp[0], sp[1] - 1, sp[2] + 6, cc]);
        dots.push([sp[0], sp[1] + 1, sp[2] + 6, cc]);
      }
    }

    // 6. Shooting star streaking smoothly diagonally inside upper diorama sky
    const sp = (t % N) / N;
    if (sp < 0.45) {
      const p = sp / 0.45;
      const hx0 = -8 + p * 19;
      const hy0 = -12 + p * 5;
      const hz0 = 23 - p * 11;
      for (let k = 0; k < 7; k++) {
        const tp = scr(hx0 - k * 1.0, hy0 - k * 0.35, hz0 + k * 0.45);
        dots.push([tp[0], tp[1], tp[2] + 22, k === 0 ? hx("#ffffff") : k < 3 ? hx("#fff0a8") : k < 5 ? hx("#76d8ff") : hx("#e864b4")]);
      }
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7.5)) { c = lin[j]; break; }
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
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_space_nebula_iso;
},
function(){
const bg_bamboo_grove_iso = (() => {
  // 静かな竹林　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [22, 42, 30], L = [232, 250, 194];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#16201a");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16; }

  const MIST = ["#1c402c", "#2d623e", "#4e8e52", "#88c274", "#d0efa6"].map(flat);
  const farCulm = flat("#366c40");
  const rayC = flat("#e8fca8");
  const rimC = ramp("#4a8254", 0.45);
  const moss = ramp("#3b7c3b", 0.48);
  const soil = ramp("#4c3222", 0.52);
  const stone = ramp("#9ca49a", 0.42);
  const culm = ramp("#4e9648", 0.48);
  const nodeDk = flat("#1e4424"), nodeHi = flat("#b8e882");
  const leaf = ramp("#52a84a", 0.46);
  const leafHi = ramp("#92da66", 0.36);

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function stalk(cx, cy, r, h, off) {
    const g0 = gid; gid = ++nid; strong = true;
    cyl(cx, cy, 0.2, h, r, r * 0.92, culm, (x, y, z) => {
      const m = (z + off) % 6.2;
      if (m < 0.75) return nodeDk;
      if (m < 1.35) return nodeHi;
      return culm;
    });
    gid = g0; strong = false;
  }

  function spray(cx, cy, z, dx, dy, sw) {
    ell(cx + dx * 2.2 + sw, cy + dy * 2.2, z + 0.6, 2.8, 1.5, 1.0, leafHi);
    ell(cx + dx * 4.0 + sw * 1.1, cy + dy * 3.8, z - 0.5, 2.4, 1.3, 0.9, leaf);
    ell(cx - dy * 2.4 + sw * 0.8, cy + dx * 2.0, z + 0.2, 2.2, 1.2, 0.9, leaf);
  }

  function build(t) {
    const H = 16;
    const ph = (t / N) * TAU;
    const sw = Math.sin(ph) * 0.85;

    // 1. Mossy forest floor with serene stepping-stone garden path
    box(0, 0, -2.5, H, H, 2.7, soil, (x, y, z, nz) => {
      if (nz > 0.5) return bayer(x, y) > 0.65 ? culm : moss;
      return z > -0.9 ? moss : soil;
    });
    for (const [sx, sy, sr] of [[-5.0, 2.0, 2.8], [0.5, 5.5, 3.0], [6.2, 8.8, 2.7]]) {
      cyl(sx, sy, 0.2, 0.7, sr, sr * 0.92, stone);
    }

    // 2. Misty emerald bamboo forest backdrop with slanting komorebi sunbeams
    const wallPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return rimC;
      if (isLeft && y > 15.2) return rimC;
      if (!isLeft && x > 15.2) return rimC;
      const u = isLeft ? y : x;
      const beam = u + (28 - z) * 0.34 + Math.sin(ph * 2) * 0.9;
      if ((Math.abs(beam - 2.0) < 1.8 || Math.abs(beam + 8.5) < 1.5) && bayer(u, z) > 0.35 && z > 4.0) return rayC;
      if (Math.abs((u + 16) % 6.2 - 3.1) < 0.75) return farCulm;
      const l = Math.max(0, Math.min(0.95, z / 28.0));
      const idx = Math.floor(l * MIST.length + (bayer(u, z) - 0.5) * 0.68);
      return MIST[Math.max(0, Math.min(MIST.length - 1, idx))];
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.5, MIST[2], wallPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.5, MIST[2], wallPat(false));

    // 3. Tall jointed emerald 3D bamboo culms across varied depths
    stalk(-10.8, -10.8, 1.55, 27.5, 1.0);
    stalk(-10.6, -2.5, 1.45, 26.8, 3.2);
    stalk(-3.4, -10.6, 1.5, 27.2, 2.0);
    stalk(-9.6, 6.2, 1.35, 25.0, 0.5);
    stalk(5.2, -10.2, 1.4, 26.0, 4.4);
    stalk(10.8, -5.8, 1.3, 24.5, 1.6);
    stalk(1.8, -3.2, 1.25, 23.0, 5.1);

    // 4. Gently swaying arching bamboo leaf sprays
    spray(-10.6, -2.5, 20.5, 1.0, 0.2, sw);
    spray(-3.4, -10.6, 21.8, 0.2, 1.0, sw * 0.9);
    spray(-9.6, 6.2, 18.8, 1.0, -0.3, sw * 0.8);
    spray(5.2, -10.2, 19.6, -0.4, 1.0, sw * 1.0);
    spray(10.8, -5.8, 18.0, -1.0, 0.3, sw * 0.85);
    spray(1.8, -3.2, 22.8, 0.7, 0.7, sw);

    // 5. Drifting golden dappled light motes
    const motes = [[-4, -2, 14, 0], [3, -6, 18, 1.8], [6, 2, 11, 3.2], [-7, 4, 12, 4.6], [0, 3, 16, 2.4]];
    for (const [mx, my, mz, p0] of motes) {
      const v = Math.sin(ph * 2 + p0);
      if (v > 0.25) {
        const sp = scr(mx + Math.sin(ph + p0) * 1.2, my, mz + Math.cos(ph + p0) * 1.0);
        dots.push([sp[0], sp[1], sp[2] + 15, v > 0.7 ? hx("#ffffff") : rayC[0]]);
      }
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7.5)) { c = lin[j]; break; }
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
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_bamboo_grove_iso;
}
]);
