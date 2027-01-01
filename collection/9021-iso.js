window.pixelBatch("9021-iso",[
function(){
const dev_desktop_pc_iso = (() => {
  // デスクトップPC　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 42, OY = 49, K = 1.02;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [34, 20, 52], L = [245, 248, 255];
    return [mx(b, D, dk), mx(b, D, dk * 0.48), b, mx(b, L, 0.22), mx(b, L, 0.52)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#20182b")), WHT = pk(rgb("#f8fcff"));

  function makeBox(x0, y0, z0, x1, y1, z1, mat, pat, id, s) {
    return {
      k: 0,
      pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
      c: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
      r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeCyl(xc, yc, z0, z1, r0, r1, mat, pat, id, s) {
    return {
      k: 1,
      q: [xc, yc, z0, z1, r0, (r1 - r0) / (z1 - z0)],
      c: [xc, yc, (z0 + z1) * 0.5],
      r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5),
      mat, pat, id, s: s ? 1 : 0
    };
  }

  let prims = [], sparks = [], nid = 0;
  function box(xc, yc, zc, hx, hy, hz, mat, pat, s) {
    prims.push(makeBox(xc - hx, yc - hy, zc - hz, xc + hx, yc + hy, zc + hz, mat, pat, ++nid, s));
  }
  function boxG(xc, yc, zc, hx, hy, hz, mat, pat, gid, s) {
    prims.push(makeBox(xc - hx, yc - hy, zc - hz, xc + hx, yc + hy, zc + hz, mat, pat, gid, s));
  }
  function cyl(xc, yc, z0, z1, r0, r1, mat, pat, gid, s) {
    prims.push(makeCyl(xc, yc, z0, z1, r0, r1, mat, pat, gid || ++nid, s));
  }
  function spark(x, y, z, r, c) {
    const sx = Math.round(OX + K * (x - y)), sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    sparks.push([sx, sy, r, c]);
  }

  const LX = -0.28, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 0) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else { const v = num / den; if (v > lo) lo = v; }
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hx = X0 + s; hy = Y0 + s; hz = s;
    return true;
  }

  // Materials
  const towerM = rm("#363d54", 0.52);
  const towerDark = rm("#252a3b", 0.45);
  const bezelM = rm("#2f374b", 0.50);
  const silverM = rm("#b9c6db", 0.44);
  const keyCapM = rm("#e5edf8", 0.36);
  const keyBlue = rm("#5488d8", 0.40);
  const ledCyan = fl("#3ae2ff");
  const ledGlow = fl("#b6f6ff");
  const ledGreen = fl("#42f598");
  const screenBg = fl("#12264a");
  const screenGrid = fl("#1c3f70");
  const waveMain = fl("#42e4ff");
  const waveCore = fl("#c8fbff");
  const waveDim = fl("#2384c8");
  const glintC = fl("#66a6e6");

  const SPK_C = pk(rgb("#76ecff"));

  function build(t) {
    prims = []; sparks = []; nid = 0;
    const phase = (t / NF) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // 1. Tower PC (right-back vertical chassis)
    const tGid = ++nid;
    boxG(15, -7, 13.5, 6.2, 10.2, 13.5, towerM, (x, y, z, nx, ny, nz) => {
      // Front face (+y side facing lower-left)
      if (ny > 0.5) {
        if (Math.abs(x - 15) > 5.0 || z < 1.2 || z > 25.8) return towerDark;
        // Optical drive / bay line
        if (z > 21.8 && z < 23.0 && Math.abs(x - 15) < 4.2) return towerDark;
        if (z > 19.0 && z < 19.9 && Math.abs(x - 15) < 4.0) return towerDark;
        // Illuminated power button LED
        const pd = Math.hypot(x - 12.2, z - 16.0);
        if (pd < 1.5) return pulse > 0.45 ? ledGlow : ledCyan;
        if (pd < 2.2) return towerDark;
        // Activity LED
        if (Math.abs(x - 17.6) < 0.8 && Math.abs(z - 16.0) < 0.8) return (t % 12 < 6) ? ledGreen : towerDark;
        // Lower intake vents
        if (z > 3.2 && z < 11.8 && Math.abs(x - 15) < 4.2) {
          return ((Math.floor(z * 1.15) % 2) === 0) ? towerDark : towerM;
        }
        return towerM;
      }
      // Side panel (+x facing lower-right)
      if (nx > 0.5) {
        if (x > 20.5 && z > 6 && z < 16 && y > -12 && y < -2) {
          return ((Math.floor(z) % 3) === 0) ? towerDark : towerM;
        }
        return towerM;
      }
      // Top vents
      if (nz > 0.5 && Math.abs(x - 15) < 4.0 && y > -14 && y < -2) {
        return ((Math.floor(y) % 2) === 0) ? towerDark : towerM;
      }
      return towerM;
    }, tGid, true);
    // Small tower cyan accent strip on front-top edge
    boxG(15, 3.25, 25.0, 4.2, 0.3, 0.55, ledCyan, null, tGid, false);
    // Rubber feet under tower
    for (const fx of [10.6, 19.4]) for (const fy of [-15.2, 1.2]) {
      boxG(fx, fy, 0.6, 1.2, 1.2, 0.6, towerDark, null, tGid, false);
    }

    // 2. Monitor stand (silver base + angled neck)
    const sGid = ++nid;
    cyl(-7, -9.5, 0, 1.6, 7.6, 7.0, silverM, null, sGid, false);
    boxG(-7, -11.8, 5.8, 2.2, 1.4, 5.2, silverM, null, sGid, false);

    // 3. Slim LCD Monitor (facing lower-left, +y)
    const mGid = ++nid;
    const sweep = (t / NF) * 34 - 17;
    boxG(-7, -9.2, 15.8, 13.8, 1.6, 9.6, bezelM, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        // Screen area inset
        if (Math.abs(x + 7) < 12.1 && Math.abs(z - 15.8) < 7.8) {
          // Subtle moving diagonal glass sheen
          const gl = (x + 7) + (z - 15.8) * 0.65 - sweep;
          // Sine wave animation across screen
          const wx = (x + 7) / 4.2;
          const wy = Math.sin(wx + phase) * 3.1 + Math.sin(wx * 2.1 - phase * 2) * 1.1;
          const d = Math.abs((z - 15.8) - wy);
          if (d < 0.78) return waveCore;
          if (d < 1.55) return waveMain;
          if (d < 2.25) return waveDim;
          // Secondary subtle baseline wave
          const w2 = Math.cos(wx * 1.4 - phase) * 1.8 - 2.6;
          if (Math.abs((z - 15.8) - w2) < 0.55) return waveDim;
          if (gl > -1.0 && gl < 1.2) return glintC;
          // Grid dots
          const gx = Math.abs(((x + 30) % 4) - 2) < 0.35;
          const gz = Math.abs(((z + 20) % 3.5) - 1.75) < 0.35;
          if (gx || gz) return screenGrid;
          return screenBg;
        }
        // Bottom bezel power dot
        if (Math.abs(x - 3.6) < 0.7 && Math.abs(z - 7.1) < 0.5) return ledCyan;
        return bezelM;
      }
      return bezelM;
    }, mGid, true);

    // 4. Compact Keyboard in front-left of monitor
    const kGid = ++nid;
    boxG(-8.5, 5.2, 1.3, 12.6, 5.2, 1.3, silverM, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.abs(x + 8.5) < 11.4 && Math.abs(y - 5.2) < 4.1) {
          const colIdx = Math.floor((x + 19.9) / 2.28);
          const rowIdx = Math.floor((y - 1.1) / 2.05);
          const inX = ((x + 19.9) % 2.28) > 0.35;
          const inY = ((y - 1.1) % 2.05) > 0.35;
          if (!inX || !inY) return bezelM;
          // Spacebar row
          if (rowIdx === 3 && colIdx >= 2 && colIdx <= 7) return keyCapM;
          if (rowIdx === 0 && colIdx === 0) return keyBlue;
          if (colIdx === 9 && rowIdx === 2) return keyBlue;
          return keyCapM;
        }
      }
      return silverM;
    }, kGid, true);

    // Crisp sparkle on screen corner & tower LED
    const sw = (t % 24);
    if (sw < 8) spark(-16, -7.2, 22, [0, 1, 2, 2, 1, 1, 0, 0][sw], SPK_C);
    if (pulse > 0.85) spark(12.2, 4.0, 16.0, 1, SPK_C);
  }

  function render(t) {
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hd.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K;
        const row = y * SIZ;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx, hy, hz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hd[i] = p.s;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (!col[i]) continue;
        let c = col[i];
        const o = oid[i], d = dep[i];
        if (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d + (hd[i - 1] ? 0.6 : 6)) c = lin[i - 1];
        else if (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d + (hd[i + 1] ? 0.6 : 6)) c = lin[i + 1];
        else if (col[i - SIZ] && oid[i - SIZ] !== o && dep[i - SIZ] > d + (hd[i - SIZ] ? 0.6 : 6)) c = lin[i - SIZ];
        else if (col[i + SIZ] && oid[i + SIZ] !== o && dep[i + SIZ] > d + (hd[i + SIZ] ? 0.6 : 6)) c = lin[i + SIZ];
        buf[i] = c;
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - SIZ] || col[i + SIZ]) buf[i] = EDGE;
      }
    }
    for (let k = 0; k < sparks.length; k++) {
      const q = sparks[k], sx = q[0], sy = q[1], r = q[2], c = q[3];
      if (sx > 2 && sy > 2 && sx < SIZ - 3 && sy < SIZ - 3) {
        buf[sy * SIZ + sx] = WHT;
        for (let m = 1; m <= r; m++) {
          const cc = m === r ? c : WHT;
          buf[sy * SIZ + sx - m] = cc; buf[sy * SIZ + sx + m] = cc;
          buf[(sy - m) * SIZ + sx] = cc; buf[(sy + m) * SIZ + sx] = cc;
        }
      }
    }
    out.set(buf);
    cx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % NF) + NF) % NF);
    return cv;
  };
})();
return dev_desktop_pc_iso;
},
function(){
const dev_tablet_stylus_iso = (() => {
  // タブレットとペン　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 48, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [250, 250, 255];
    return [mx(b, D, dk), mx(b, D, dk * 0.48), b, mx(b, L, 0.22), mx(b, L, 0.52)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#21182c")), WHT = pk(rgb("#ffffff"));

  function rrectPlanes(hx, hy, r, z0, z1) {
    const pts = [], corners = [[hx - r, hy - r, 0], [-hx + r, hy - r, Math.PI * 0.5], [-hx + r, -hy + r, Math.PI], [hx - r, -hy + r, Math.PI * 1.5]];
    for (const [cx0, cy0, a0] of corners) {
      for (let i = 0; i <= 2; i++) {
        const a = a0 + i * (Math.PI * 0.25);
        pts.push([cx0 + Math.cos(a) * r, cy0 + Math.sin(a) * r]);
      }
    }
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    return pl;
  }

  function rotM(ax, az) {
    const cx0 = Math.cos(ax), sx0 = Math.sin(ax);
    const cz0 = Math.cos(az), sz0 = Math.sin(az);
    return [cz0, -sz0 * cx0, sz0 * sx0, sz0, cz0 * cx0, -cz0 * sx0, 0, sx0, cx0];
  }

  let prims = [], sparks = [], nid = 0;
  function addPoly(pl, c, r, mat, pat, id, s) {
    prims.push({ k: 0, pl, c, r, mat, pat, id, s: s ? 1 : 0 });
  }
  function addEll(xc, yc, zc, rx, ry, rz, mat, id, s) {
    prims.push({ k: 2, c: [xc, yc, zc], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, id, s: s ? 1 : 0 });
  }
  function spark(x, y, z, r, c) {
    const sx = Math.round(OX + K * (x - y)), sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    sparks.push([sx, sy, r, c]);
  }

  const LX = -0.30, LY = 0.50, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const ox = (X0 - c[0]) / rx, oy = (Y0 - c[1]) / ry, oz = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = ox * ex + oy * ey + oz * ez, C = ox * ox + oy * oy + oz * oz - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (ox + s * ex) / rx, ny = (oy + s * ey) / ry, nz = (oz + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hx = X0 + s; hy = Y0 + s; hz = s;
    return true;
  }

  const bodyM = rm("#2d3347", 0.50);
  const rimM = rm("#9aa7be", 0.44);
  const penWhite = rm("#f2f6fc", 0.42);
  const penTip = rm("#2b3245", 0.40);
  const penRing = rm("#38d0ff", 0.35);
  const scrDark = fl("#182848");
  const scrGrid = fl("#233a66");
  const yelC = fl("#ffd23d");
  const pinkC = fl("#ff5c94");
  const grnC = fl("#3ce08c");
  const cyanC = fl("#45d8ff");
  const cyanBright = fl("#c8f8ff");
  const palColors = [fl("#ff5c94"), fl("#ffd23d"), fl("#3ce08c"), fl("#45d8ff"), fl("#b27dff"), fl("#ffffff")];
  const spkC = pk(rgb("#8cf2ff"));
  const tabletPl = rrectPlanes(19.5, 16.5, 3.6, 0, 4.4);

  function build(t) {
    prims = []; sparks = []; nid = 0;
    const ph = (t / NF) * Math.PI * 2;

    // 1. Thick rounded aluminum-edged black tablet lying in true 2:1 iso plane
    const tabId = ++nid;
    const prog = (t % NF) / NF;
    const sheen = prog * 56 - 28;
    const tipX = 6 + Math.sin(ph) * 4.2;
    const tipY = 5.5 + Math.cos(ph * 2) * 2.2;
    const hover = Math.max(0, Math.sin(ph * 2)) * 2.6;
    const tipZ = 4.6 + hover;

    addPoly(tabletPl, [0, 0, 2.2], 25.5, bodyM, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.abs(x) < 16.6 && Math.abs(y) < 13.6) {
          // Small bottom color swatch dots
          if (y > 9.4 && y < 11.4 && Math.abs(x) < 12.6) {
            const idx = Math.floor((x + 12.6) / 4.2);
            const lx = ((x + 12.6) % 4.2) - 2.1;
            const ly = y - 10.4;
            if (idx >= 0 && idx < 6 && Math.hypot(lx, ly) < 1.15) return palColors[idx];
          }
          // Glowing ripple under stylus tip when touching/near
          const rd = Math.hypot(x - tipX, y - tipY);
          const ringR = 1.6 + (t % 16) * 0.28;
          if (hover < 1.3 && Math.abs(rd - ringR) < 0.7) return cyanBright;
          if (rd < 1.4 && hover < 1.0) return cyanBright;

          // Blue drawn wavy stroke following stylus motion
          const sx0 = x + 3;
          const syLine = 4.5 + Math.sin(sx0 * 0.34) * 2.6;
          if (x > -11 && x < tipX + 1.5 && Math.abs(y - syLine) < 1.15) {
            return (Math.abs(x - tipX) < 3.5) ? cyanBright : cyanC;
          }
          // Yellow circle (top-left)
          if (Math.hypot(x + 8.6, y + 5.2) < 4.4) return yelC;
          // Pink triangle (top-right)
          if (y > -9.2 && y < -0.5) {
            const h = (y + 9.2) / 8.7;
            if (Math.abs(x - 6.8) < h * 5.2) return pinkC;
          }
          // Green diamond (mid-left)
          if (Math.abs(x + 8.8) + Math.abs(y - 3.6) < 3.8) return grnC;
          // Subtle diagonal glass highlight
          const gl = x + y * 0.8 - sheen;
          if (gl > -1.4 && gl < 1.2) return scrGrid;
          return scrDark;
        }
        // Thin dark bezel camera dot
        if (Math.hypot(x, y + 15.0) < 0.7) return rimM;
        return bodyM;
      }
      // Metallic chamfered middle rim band around side edge
      if (z > 1.3 && z < 3.0) return rimM;
      return bodyM;
    }, tabId, true);

    // 2. White Stylus Pen angled gracefully above the screen via sphere-chain
    const penId = ++nid;
    const dx = 14.0, dy = -11.5, dz = 22.0;
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = tipX + dx * u;
      const py = tipY + dy * u;
      const pz = tipZ + dz * u;
      const rad = i === 0 ? 1.05 : i === 1 ? 1.45 : i === steps ? 1.9 : 2.1;
      const m = i <= 1 ? penTip : (i === 3 || i === 13) ? penRing : penWhite;
      addEll(px, py, pz, rad, rad, rad, m, penId, true);
    }

    // Crisp sparkles near stylus tip
    const st = t % 24;
    if (st < 9) spark(tipX - 1.5, tipY - 1.5, tipZ + 2.5, [0, 1, 2, 3, 2, 1, 1, 0, 0][st], spkC);
    if ((t + 12) % 24 < 6) spark(-8.6, -5.2, 6.2, 1, pk(rgb("#fff4a6")));
  }

  function render(t) {
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hd.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * SIZ;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx, hy, hz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hd[i] = p.s;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (!col[i]) continue;
        let c = col[i];
        const o = oid[i], d = dep[i];
        if (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d + (hd[i - 1] ? 0.6 : 6)) c = lin[i - 1];
        else if (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d + (hd[i + 1] ? 0.6 : 6)) c = lin[i + 1];
        else if (col[i - SIZ] && oid[i - SIZ] !== o && dep[i - SIZ] > d + (hd[i - SIZ] ? 0.6 : 6)) c = lin[i - SIZ];
        else if (col[i + SIZ] && oid[i + SIZ] !== o && dep[i + SIZ] > d + (hd[i + SIZ] ? 0.6 : 6)) c = lin[i + SIZ];
        buf[i] = c;
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - SIZ] || col[i + SIZ]) buf[i] = EDGE;
      }
    }
    for (let k = 0; k < sparks.length; k++) {
      const q = sparks[k], sx = q[0], sy = q[1], r = q[2], c = q[3];
      if (sx > 3 && sy > 3 && sx < SIZ - 4 && sy < SIZ - 4) {
        buf[sy * SIZ + sx] = WHT;
        for (let m = 1; m <= r; m++) {
          const cc = m === r ? c : WHT;
          buf[sy * SIZ + sx - m] = cc; buf[sy * SIZ + sx + m] = cc;
          buf[(sy - m) * SIZ + sx] = cc; buf[(sy + m) * SIZ + sx] = cc;
        }
      }
    }
    out.set(buf);
    cx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % NF) + NF) % NF);
    return cv;
  };
})();
return dev_tablet_stylus_iso;
},
function(){
const dev_wireless_mouse_iso = (() => {
  // ワイヤレスマウス　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 49, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [40, 26, 58], L = [255, 255, 255];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.25), mx(b, L, 0.58)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#23192e")), WHT = pk(rgb("#ffffff"));
  const WAVE_C = pk(rgb("#36d2ff")), WAVE_L = pk(rgb("#b2f2ff"));

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const shellM = rm("#eef2fa", 0.46);
  const shellClick = rm("#d8efff", 0.34);
  const gripM = rm("#363d52", 0.52);
  const seamM = fl("#2d3448");
  const soleM = rm("#252a38", 0.42);
  const wheelDark = rm("#1d3d68", 0.40);
  const wheelCyan = fl("#3ad4ff");
  const wheelGlow = fl("#c8f8ff");
  const logoM = rm("#96a8c6", 0.35);

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const ox = (X0 - c[0]) / rx, oy = (Y0 - c[1]) / ry, oz = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = ox * ex + oy * ey + oz * ez, C = ox * ox + oy * oy + oz * oz - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      // Clip bottom half cleanly at flat desk plane z = zClip
      const zHit = s;
      if (zHit < p.zc) return false;
      const nx = (ox + s * ex) / rx, ny = (oy + s * ey) / ry, nz = (oz + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      // Flat bottom cylinder base
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1];
      const ex = ux / q[4], ey = uy / q[5];
      const dx = 1 / q[4], dy = 1 / q[5];
      const A = dx * dx + dy * dy, B = ex * dx + ey * dy, C = ex * ex + ey * ey - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const nx = (ex + s * dx) / q[4], ny = (ey + s * dy) / q[5];
        const l = Math.hypot(nx, ny) || 1;
        hnx = nx / l; hny = ny / l; hnz = 0;
      }
    }
    hs = s; hx = X0 + s; hy = Y0 + s; hz = s;
    return true;
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < SIZ - 3 && y < SIZ - 3 && !buf[y * SIZ + x]) buf[y * SIZ + x] = c;
  }

  function render(t) {
    const ph = (t / NF) * Math.PI * 2;
    const clickGlow = Math.max(0, Math.sin(ph * 2));
    const leftLit = t >= 4 && t < 18;
    const rightLit = t >= 26 && t < 38;
    const spin = (t / 6) * Math.PI * 0.5;
    const bob = Math.sin(ph) * 0.6;

    // Mouse oriented toward +y (lower-left front buttons)
    const prims = [
      // Dark rubberized ergonomic bottom base pad
      { k: 1, q: [0, 0, 0, 2.9, 13.8, 22.8], c: [0, 0, 1.5], r: 23.2, zc: 0, mat: soleM, id: 1, s: 1 },
      // Sleek sculpted white ergonomic dome (slightly higher at rear palm rest)
      {
        k: 2, c: [0, -1.5, 2.6 + bob], e: [14.2, 23.6, 15.8], r: 24.5, zc: 2.2, id: 2, s: 1,
        pat: (x, y, z) => {
          // Ergonomic lower dark side grips
          if (z < 6.4 && Math.abs(x) > 10.6 && y > -12 && y < 12) return gripM;
          // Scroll wheel cavity in front-center
          if (Math.abs(x) < 2.6 && y > 7.5 && y < 16.5 && z > 8.5) return seamM;
          // Split seam between left and right buttons
          if (Math.abs(x) < 0.75 && y > 3.5 && y < 22.5 && z > 6.5) return seamM;
          // Transverse palm/button separation seam
          if (y > 2.8 && y < 4.1 && Math.abs(x) < 12.8 && z > 10.0) return seamM;
          // Subtle click glow on active button
          if (y > 4.1 && y < 21.0 && z > 8.5) {
            if (leftLit && x > 0.8 && x < 10.5) return shellClick;
            if (rightLit && x < -0.8 && x > -10.5) return shellClick;
          }
          // Subtle brand chevron on rear palm rest
          if (y > -12.5 && y < -9.5 && Math.abs(x) < 3.6 && Math.abs(y + 11.0) < 0.85) return logoM;
          return shellM;
        }
      },
      // Illuminated scrolling blue wheel sticking out of center groove
      {
        k: 2, c: [0, 12.2, 14.0 + bob], e: [2.2, 4.4, 4.3], r: 4.8, zc: 9.0, id: 3, s: 1,
        pat: (x, y, z) => {
          const ang = Math.atan2(z - (14.0 + bob), y - 12.2) + spin;
          const ridge = Math.sin(ang * 5);
          if (Math.abs(x) > 1.45) return wheelDark;
          return ridge > 0.15 ? wheelGlow : (ridge > -0.4 ? wheelCyan : wheelDark);
        }
      },
      // Small DPI cyan indicator behind scroll wheel
      { k: 2, c: [0, 5.8, 17.5 + bob], e: [1.1, 1.4, 0.9], r: 1.5, zc: 15.0, mat: clickGlow > 0.4 ? wheelGlow : wheelCyan, id: 4, s: 0 }
    ];

    col.fill(0); dep.fill(-1e9); oid.fill(0); hd.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * SIZ;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx, hy, hz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hd[i] = p.s;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (!col[i]) continue;
        let c = col[i];
        const o = oid[i], d = dep[i];
        if (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d + (hd[i - 1] ? 0.6 : 6)) c = lin[i - 1];
        else if (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d + (hd[i + 1] ? 0.6 : 6)) c = lin[i + 1];
        else if (col[i - SIZ] && oid[i - SIZ] !== o && dep[i - SIZ] > d + (hd[i - SIZ] ? 0.6 : 6)) c = lin[i - SIZ];
        else if (col[i + SIZ] && oid[i + SIZ] !== o && dep[i + SIZ] > d + (hd[i + SIZ] ? 0.6 : 6)) c = lin[i + SIZ];
        buf[i] = c;
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - SIZ] || col[i + SIZ]) buf[i] = EDGE;
      }
    }

    // Animated wireless arcs radiating smoothly from front-left nose
    const w0x = 24, w0y = 54;
    for (let w = 0; w < 2; w++) {
      const u = ((t + w * 24) % 48) / 48;
      if (u > 0.72) continue;
      const rad = 5 + u * 15;
      const cc = u < 0.3 ? WAVE_L : WAVE_C;
      for (let a = 1.9; a <= 3.1; a += 0.14) {
        putPx(w0x + Math.cos(a) * rad, w0y + Math.sin(a) * rad * 0.85, cc);
      }
    }
    // Crisp sparkle on glowing scroll wheel
    if (t % 16 < 6) {
      const sx = Math.round(OX + K * (0 - 12.2)), sy = Math.round(OY + K * (6.1 - 17.6 - bob));
      const r = t % 16 < 3 ? 2 : 1;
      buf[sy * SIZ + sx] = WHT;
      for (let m = 1; m <= r; m++) {
        buf[sy * SIZ + sx - m] = m === r ? WAVE_C : WHT;
        buf[sy * SIZ + sx + m] = m === r ? WAVE_C : WHT;
        buf[(sy - m) * SIZ + sx] = m === r ? WAVE_C : WHT;
        buf[(sy + m) * SIZ + sx] = m === r ? WAVE_C : WHT;
      }
    }
    out.set(buf);
    cx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % NF) + NF) % NF);
    return cv;
  };
})();
return dev_wireless_mouse_iso;
},
function(){
const dev_gaming_headset_iso = (() => {
  // ヘッドセット　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 49, K = 0.89;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [30, 18, 46], L = [235, 244, 255];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.22), mx(b, L, 0.50)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#1f162a")), WHT = pk(rgb("#ffffff"));
  const WAVE_C = pk(rgb("#30c8ff")), WAVE_L = pk(rgb("#b6f4ff"));

  const LX = -0.30, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const frameM = rm("#363d52", 0.52);
  const padM = rm("#252938", 0.48);
  const metalM = rm("#8b99b2", 0.44);
  const ringDark = fl("#184f8c");
  const ringMid = fl("#2bc4ff");
  const ringHi = fl("#aef6ff");

  let prims = [], nid = 0;
  function ell(xc, yc, zc, rx, ry, rz, mat, pat, id, s) {
    prims.push({ k: 2, c: [xc, yc, zc], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id, s: s ? 1 : 0 });
  }
  function chain(pts, r0, r1, mat, id, steps) {
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, f = u * (pts.length - 1), idx = Math.min(pts.length - 2, Math.floor(f)), k = f - idx;
      const a = pts[idx], b = pts[idx + 1], r = r0 + (r1 - r0) * u;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(u) : mat, null, id, true);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const ox = (X0 - c[0]) / rx, oy = (Y0 - c[1]) / ry, oz = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = ox * ex + oy * ey + oz * ez, C = ox * ox + oy * oy + oz * oz - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (ox + s * ex) / rx, ny = (oy + s * ey) / ry, nz = (oz + s * ez) / rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    hs = s; hx = X0 + s; hy = Y0 + s; hz = s; hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < SIZ - 3 && y < SIZ - 3 && !buf[y * SIZ + x]) buf[y * SIZ + x] = c;
  }

  function render(t) {
    prims = []; nid = 0;
    const ph = (t / NF) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.1;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const ledM = pulse > 0.7 ? ringHi : (pulse > 0.25 ? ringMid : ringDark);

    // 1. Arching Headband in the X-Z plane (facing lower-left, angled 3D iso!)
    const bandId = ++nid;
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI * (0.04 + 0.92 * (i / 18));
      const px = Math.cos(a) * 17.5;
      const pz = 15.0 + Math.sin(a) * 21.5 + bob;
      const isPad = i >= 4 && i <= 14;
      const isMetal = i === 1 || i === 2 || i === 16 || i === 17;
      ell(px, 0, pz, isPad ? 3.9 : (isMetal ? 2.4 : 3.2), isPad ? 5.2 : 3.6, 3.0, isMetal ? metalM : (isPad ? frameM : frameM), null, bandId, true);
      if (isPad) ell(px * 0.92, 0, pz - 1.5, 3.1, 4.4, 2.0, padM, null, bandId, false);
    }

    // 2. Right-back earcup (x = +17.5, slightly behind)
    const rId = ++nid;
    const cz = 10.5 + bob;
    // Inner plush cushion facing inward (-x)
    ell(13.2, 0, cz, 4.2, 8.6, 10.6, padM, null, rId, true);
    // Outer sleek shell facing outward (+x) with glowing blue LED ring
    ell(17.8, 0, cz, 4.8, 7.6, 9.6, frameM, (x, y, z) => {
      if (x > 18.6) {
        const d = Math.hypot(y / 5.4, (z - cz) / 7.0);
        if (d > 0.62 && d < 0.88) return ledM;
        if (d < 0.28) return metalM;
      }
      return frameM;
    }, rId, true);

    // 3. Left-front earcup (x = -17.5)
    const lId = ++nid;
    ell(-13.2, 0, cz, 4.2, 8.6, 10.6, padM, null, lId, true);
    ell(-17.8, 0, cz, 4.8, 7.6, 9.6, frameM, (x, y, z) => {
      if (x < -18.6) {
        const d = Math.hypot(y / 5.4, (z - cz) / 7.0);
        if (d > 0.62 && d < 0.88) return ledM;
        if (d < 0.28) return metalM;
      }
      return frameM;
    }, lId, true);

    // Metal yoke slider accents
    ell(18.2, 0, cz + 8.5, 2.6, 3.0, 2.8, metalM, null, rId, false);
    ell(-18.2, 0, cz + 8.5, 2.6, 3.0, 2.8, metalM, null, lId, false);

    // 4. Curved microphone boom arm extending from left earcup forward-right
    const micId = ++nid;
    const pts = [
      [-17.2, 4.5, cz - 4.5],
      [-13.5, 11.5, cz - 7.8],
      [-7.0, 14.5, cz - 8.2],
      [-1.5, 13.5, cz - 7.2]
    ];
    chain(pts, 1.35, 1.25, metalM, micId, 11);
    ell(-0.8, 13.2, cz - 7.0, 2.2, 2.4, 2.1, padM, null, micId, true);
    ell(0.6, 14.2, cz - 6.8, 1.0, 1.0, 1.0, ledM, null, micId, false);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hd.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * SIZ;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx, hy, hz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hd[i] = p.s;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (!col[i]) continue;
        let c = col[i];
        const o = oid[i], d = dep[i];
        if (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d + (hd[i - 1] ? 0.6 : 6)) c = lin[i - 1];
        else if (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d + (hd[i + 1] ? 0.6 : 6)) c = lin[i + 1];
        else if (col[i - SIZ] && oid[i - SIZ] !== o && dep[i - SIZ] > d + (hd[i - SIZ] ? 0.6 : 6)) c = lin[i - SIZ];
        else if (col[i + SIZ] && oid[i + SIZ] !== o && dep[i + SIZ] > d + (hd[i + SIZ] ? 0.6 : 6)) c = lin[i + SIZ];
        buf[i] = c;
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - SIZ] || col[i + SIZ]) buf[i] = EDGE;
      }
    }

    // Pulsing sound wave arcs outside left & right earcups
    const lCx = Math.round(OX + K * (-22)), lCy = Math.round(OY + K * (-11 - cz));
    const rCx = Math.round(OX + K * (22)), rCy = Math.round(OY + K * (11 - cz));
    for (let w = 0; w < 2; w++) {
      const u = ((t + w * 24) % 48) / 48;
      if (u > 0.72) continue;
      const rad = 4.5 + u * 8.5;
      const cc = u < 0.32 ? WAVE_L : WAVE_C;
      for (let a = -0.75; a <= 0.75; a += 0.16) {
        putPx(lCx - Math.cos(a) * rad, lCy + Math.sin(a) * rad, cc);
        putPx(rCx + Math.cos(a) * rad, rCy + Math.sin(a) * rad, cc);
      }
    }
    if (pulse > 0.86) {
      const sx = Math.round(OX + K * (-20.5)), sy = Math.round(OY + K * (-cz - 5));
      if (sx > 3 && sy > 3 && sx < SIZ - 4 && sy < SIZ - 4) {
        buf[sy * SIZ + sx] = WHT;
        buf[sy * SIZ + sx - 1] = WAVE_L; buf[sy * SIZ + sx + 1] = WAVE_L;
        buf[(sy - 1) * SIZ + sx] = WAVE_L; buf[(sy + 1) * SIZ + sx] = WAVE_L;
      }
    }
    out.set(buf);
    cx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % NF) + NF) % NF);
    return cv;
  };
})();
return dev_gaming_headset_iso;
},
function(){
const dev_sd_card_reader_iso = (() => {
  // SDカードリーダー　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 42, OY = 46, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [36, 22, 54], L = [250, 252, 255];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.24), mx(b, L, 0.55)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#20182c")), WHT = pk(rgb("#ffffff"));
  const SPK_C = pk(rgb("#6ae8ff"));

  function makeBox(x0, y0, z0, x1, y1, z1, mat, pat, id, s) {
    return {
      k: 0,
      pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
      c: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
      r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeCard(x0, y0, y1, z0, z1, mat, pat, id) {
    // SD card notched corner at (x0, y1) front-right bevel
    const c = 3.2;
    const pl = [
      1, 0, 0, x0 + 21,
      -1, 0, 0, -x0,
      0, 1, 0, y1,
      0, -1, 0, -y0,
      -0.7071, 0.7071, 0, -0.7071 * (x0 + c) + 0.7071 * y1,
      0, 0, 1, z1,
      0, 0, -1, -z0
    ];
    return {
      k: 0, pl,
      c: [x0 + 10.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
      r: Math.hypot(10.5, (y1 - y0) * 0.5, (z1 - z0) * 0.5),
      mat, pat, id, s: 1
    };
  }

  const LX = -0.30, LY = 0.50, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const aluM = rm("#c2ccdc", 0.48);
  const aluDark = rm("#7885a0", 0.46);
  const slotM = fl("#181d2c");
  const footM = rm("#2a3040", 0.40);
  const cardBlue = rm("#297be8", 0.48);
  const cardLabel = rm("#1d54b8", 0.44);
  const cardStripe = rm("#e8f2ff", 0.25);
  const goldPin = rm("#f2c240", 0.36);
  const lockTab = rm("#f5f7fc", 0.20);
  const ledOff = rm("#233b56", 0.35);
  const ledOn = fl("#3ae2ff");
  const ledBright = fl("#d0faff");
  const sheenM = rm("#e6efff", 0.20);
  const cableM = rm("#363d50", 0.50);

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] + P[i + 1] + P[i + 2];
      const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hx = X0 + hi; hy = Y0 + hi; hz = hi;
    hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    return true;
  }

  function render(t) {
    // Smooth card slide-in -> seat/LED blink -> slide-out loop
    let slide = 0;
    if (t < 14) {
      const u = t / 14;
      slide = u * u * (3 - 2 * u); // slide in
    } else if (t < 30) {
      slide = 1; // seated & active
    } else if (t < 42) {
      const u = (t - 30) / 12;
      slide = 1 - u * u * (3 - 2 * u); // slide out
    } else {
      slide = 0;
    }
    const cardShift = slide * 9.5;
    const ledLit = slide > 0.85;
    const ledFlash = ledLit && (t % 6 < 3);
    const sheenPos = ((t / NF) * 48) - 24;

    const prims = [
      // Rubber base feet
      makeBox(-4, -10.5, 0, -1, -7.5, 1.3, footM, null, 1, 0),
      makeBox(15, -10.5, 0, 18, -7.5, 1.3, footM, null, 1, 0),
      makeBox(-4, 6.5, 0, -1, 9.5, 1.3, footM, null, 1, 0),
      makeBox(15, 6.5, 0, 18, 9.5, 1.3, footM, null, 1, 0),

      // Brushed silver slim aluminum card reader chassis
      makeBox(-6.5, -12.5, 1.2, 20.5, 11.5, 11.8, aluM, (x, y, z, nx, ny, nz) => {
        // Metallic sheen on top surface
        if (nz > 0.5) {
          const gl = x + y * 0.6 - sheenPos;
          if (gl > -1.3 && gl < 1.3) return sheenM;
          // Recessed indicator strip
          if (x > 13.5 && x < 17.5 && y > -4.0 && y < 4.0) return ledFlash ? ledBright : (ledLit ? ledOn : ledOff);
          return aluM;
        }
        // Left-front face (-x facing front-left with card slot!)
        if (nx < -0.5) {
          if (y > -8.6 && y < 8.4 && z > 4.2 && z < 7.6) return slotM;
          if (y > -9.2 && y < 9.0 && z > 3.5 && z < 8.3) return aluDark;
          return aluM;
        }
        // Lower-left side face (+y) with micro-slot & LED dot
        if (ny > 0.5) {
          if (x > -2.5 && x < 5.0 && z > 4.8 && z < 6.8) return slotM;
          if (x > 12.0 && x < 14.5 && z > 4.8 && z < 7.2) return ledFlash ? ledBright : (ledLit ? ledOn : ledOff);
          return aluM;
        }
        // Right side groove detail
        if (nx > 0.5 && z > 4.5 && z < 6.5 && Math.abs(y) < 6.5) return aluDark;
        return aluM;
      }, 2, 1),

      // Short dark USB-C tail plug extending from back-right
      makeBox(20.5, -3.2, 4.4, 24.8, 2.2, 8.2, cableM, null, 3, 1),

      // Blue SD card sliding smoothly into front-left (-x) slot!
      makeCard(-23.0 + cardShift, -7.8, 7.6, 4.7, 6.9, cardBlue, (x, y, z, nx, ny, nz) => {
        const lx = x - (-23.0 + cardShift);
        if (nz > 0.5) {
          // Gold contact pins near slot entrance edge (high lx)
          if (lx > 15.0 && lx < 19.6 && y > -6.6 && y < 6.4) {
            return (Math.floor((y + 6.6) / 2.15) % 2 === 0 || lx > 16.5) ? goldPin : cardLabel;
          }
          // Crisp white label stripe across blue card
          if (lx > 4.5 && lx < 12.5 && y > -5.5 && y < 5.4) {
            if (lx > 5.5 && lx < 7.2) return cardStripe;
            return cardLabel;
          }
          return cardBlue;
        }
        // Side white write-protect lock switch
        if (ny < -0.5 && lx > 7.5 && lx < 11.2) return lockTab;
        return cardBlue;
      }, 4)
    ];

    col.fill(0); dep.fill(-1e9); oid.fill(0); hd.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * SIZ;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx, hy, hz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hd[i] = p.s;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (!col[i]) continue;
        let c = col[i];
        const o = oid[i], d = dep[i];
        if (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d + (hd[i - 1] ? 0.6 : 6)) c = lin[i - 1];
        else if (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d + (hd[i + 1] ? 0.6 : 6)) c = lin[i + 1];
        else if (col[i - SIZ] && oid[i - SIZ] !== o && dep[i - SIZ] > d + (hd[i - SIZ] ? 0.6 : 6)) c = lin[i - SIZ];
        else if (col[i + SIZ] && oid[i + SIZ] !== o && dep[i + SIZ] > d + (hd[i + SIZ] ? 0.6 : 6)) c = lin[i + SIZ];
        buf[i] = c;
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - SIZ] || col[i + SIZ]) buf[i] = EDGE;
      }
    }
    if (ledFlash) {
      const sx = Math.round(OX + K * (15.5 - 0)), sy = Math.round(OY + K * (7.7 - 14.5));
      if (sx > 3 && sy > 3 && sx < SIZ - 4 && sy < SIZ - 4) {
        buf[sy * SIZ + sx] = WHT;
        for (let m = 1; m <= 2; m++) {
          const cc = m === 2 ? SPK_C : WHT;
          buf[sy * SIZ + sx - m] = cc; buf[sy * SIZ + sx + m] = cc;
          buf[(sy - m) * SIZ + sx] = cc; buf[(sy + m) * SIZ + sx] = cc;
        }
      }
    }
    out.set(buf);
    cx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % NF) + NF) % NF);
    return cv;
  };
})();
return dev_sd_card_reader_iso;
},
function(){
const dev_charging_dock_iso = (() => {
  // スマホ充電スタンド　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 41, OY = 53, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [36, 24, 54], L = [255, 255, 255];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.24), mx(b, L, 0.54)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#21182d")), WHT = pk(rgb("#ffffff"));
  const SPK_G = pk(rgb("#74ffb0"));

  function rxMat(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function makeBoxRot(xc, yc, zc, hx, hy, hz, M, mat, pat, id, s) {
    return {
      k: 0, M, t: [xc, yc, zc],
      pl: [1, 0, 0, hx, -1, 0, 0, hx, 0, 1, 0, hy, 0, -1, 0, hy, 0, 0, 1, hz, 0, 0, -1, hz],
      c: [xc, yc, zc], r: Math.hypot(hx, hy, hz), mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeBox(x0, y0, z0, x1, y1, z1, mat, pat, id, s) {
    return {
      k: 0, M: null, t: null,
      pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
      c: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
      r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
      mat, pat, id, s: s ? 1 : 0
    };
  }

  const LX = -0.28, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const dockWhite = rm("#edf2fa", 0.46);
  const dockTrim = rm("#9aa9c4", 0.44);
  const rubberM = rm("#2d3345", 0.42);
  const phoneBody = rm("#283042", 0.50);
  const phoneEdge = rm("#6f7d99", 0.40);
  const scrDark = fl("#0d2326");
  const scrSheen = fl("#1b4346");
  const grnDim = fl("#1b734e");
  const grnMain = fl("#36ee88");
  const grnCore = fl("#c8ffe0");
  const blueOff = fl("#1f4c84");
  const blueOn = fl("#3ad4ff");
  const blueHi = fl("#c2f6ff");

  // Tilt backplate & phone gracefully backward along -y (top leans back so screen faces slightly upward!)
  const TILT = rxMat(0.32);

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
    for (let i = 0; i < 24; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
      const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi;
    hlx = ox + hi * dx; hly = oy + hi * dy; hlz = oz + hi * dz;
    hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    return true;
  }

  // Sharp lightning bolt SDF inside smartphone screen local (x, z)
  function inBolt(x, z) {
    // Bold crisp lightning bolt inside smartphone screen local (x, z)
    if (z >= -0.8 && z <= 7.2) {
      const u = (z + 0.8) / 8.0;
      const cx0 = -2.0 + u * 3.6;
      if (x >= cx0 - 2.0 - (1 - u) * 1.4 && x <= cx0 + 2.0 - u * 0.4) return true;
    }
    if (z >= -7.4 && z <= 0.8) {
      const u = (0.8 - z) / 8.2;
      const cx0 = 2.0 - u * 3.6;
      if (x >= cx0 - 2.0 + u * 0.4 && x <= cx0 + 2.0 + (1 - u) * 1.4) return true;
    }
    return false;
  }

  function render(t) {
    const ph = (t / NF) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const blueWave = Math.sin(ph * 2);
    const sheen = ((t / NF) * 44) - 22;

    const prims = [
      // White dock base platform with front lip and thin blue LED bar
      makeBox(-14.5, -13.5, 0, 14.5, 13.5, 4.4, dockWhite, (x, y, z, nx, ny, nz) => {
        if (ny > 0.5) {
          // Glowing blue status strip along front lower edge
          if (z > 1.3 && z < 2.9 && Math.abs(x) < 10.2) {
            const d = Math.abs(x - blueWave * 6.0);
            if (d < 2.6) return blueHi;
            if (d < 6.4) return blueOn;
            return blueOff;
          }
          if (z < 0.9) return rubberM;
        }
        if (nz > 0.5 && y > 6.5 && y < 10.5 && Math.abs(x) < 10.5) return dockTrim;
        return dockWhite;
      }, 1, 1),
      // Front rubber cradle lip stopping phone from sliding off
      makeBox(-12.2, 6.2, 4.4, 12.2, 8.6, 7.6, dockWhite, (x, y, z, nx, ny, nz) => {
        if (ny < -0.5) return rubberM;
        return dockWhite;
      }, 2, 1),
      // Rear tilted white charging cradle backrest (behind phone)
      makeBoxRot(0, -1.6, 17.8, 10.4, 1.5, 13.2, TILT, dockWhite, null, 3, 1),
      // Rear triangle stabilizer foot connecting base & backplate
      makeBox(-6.5, -11.5, 4.4, 6.5, -3.5, 10.4, dockTrim, null, 4, 0),
      // Sleek black smartphone leaning back on the tilted dock backrest
      makeBoxRot(0, 1.8, 20.6, 10.8, 1.4, 16.5, TILT, phoneBody, (x, y, z, nx, ny) => {
        // Side silver aluminum frame
        if (Math.abs(ny) < 0.5) return phoneEdge;
        // Front screen face (+y local facing viewer lower-left)
        if (ny > 0.5) {
          if (Math.abs(x) < 9.3 && Math.abs(z) < 14.6) {
            // Top notch pill
            if (z > 13.0 && Math.abs(x) < 3.0) return phoneBody;
            // Pulsing glowing green charging bolt
            const d = Math.hypot(x, z - 0.5);
            if (inBolt(x, z - 0.5)) {
              return pulse > 0.52 ? grnCore : grnMain;
            }
            // Progress circular ring around bolt
            if (Math.abs(d - 6.8) < 1.05) {
              const ang = Math.atan2(x, z - 0.5);
              const u = (ang < 0 ? ang + Math.PI * 2 : ang) / (Math.PI * 2);
              const fill = ((t / NF) + 0.15) % 1;
              if (u < Math.max(0.25, fill)) return pulse > 0.65 ? grnCore : grnMain;
              return grnDim;
            }
            // Bottom home indicator line
            if (z < -12.2 && z > -13.1 && Math.abs(x) < 3.6) return grnMain;
            // Diagonal glass sheen
            const gl = x + z * 0.5 - sheen;
            if (gl > -1.4 && gl < 1.4) return scrSheen;
            return scrDark;
          }
          return phoneBody;
        }
        return phoneBody;
      }, 5, 1)
    ];

    col.fill(0); dep.fill(-1e9); oid.fill(0); hd.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * SIZ;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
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
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hd[i] = p.s;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (!col[i]) continue;
        let c = col[i];
        const o = oid[i], d = dep[i];
        if (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d + (hd[i - 1] ? 0.6 : 6)) c = lin[i - 1];
        else if (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d + (hd[i + 1] ? 0.6 : 6)) c = lin[i + 1];
        else if (col[i - SIZ] && oid[i - SIZ] !== o && dep[i - SIZ] > d + (hd[i - SIZ] ? 0.6 : 6)) c = lin[i - SIZ];
        else if (col[i + SIZ] && oid[i + SIZ] !== o && dep[i + SIZ] > d + (hd[i + SIZ] ? 0.6 : 6)) c = lin[i + SIZ];
        buf[i] = c;
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - SIZ] || col[i + SIZ]) buf[i] = EDGE;
      }
    }
    // Crisp green sparkle near charging icon
    if (pulse > 0.78) {
      const sx = Math.round(OX + K * (0 - 6.0)), sy = Math.round(OY + K * (3.0 - 25.5));
      if (sx > 3 && sy > 3 && sx < SIZ - 4 && sy < SIZ - 4) {
        buf[sy * SIZ + sx] = WHT;
        buf[sy * SIZ + sx - 1] = SPK_G; buf[sy * SIZ + sx + 1] = SPK_G;
        buf[(sy - 1) * SIZ + sx] = SPK_G; buf[(sy + 1) * SIZ + sx] = SPK_G;
        if (pulse > 0.90) {
          buf[sy * SIZ + sx - 2] = SPK_G; buf[sy * SIZ + sx + 2] = SPK_G;
          buf[(sy - 2) * SIZ + sx] = SPK_G; buf[(sy + 2) * SIZ + sx] = SPK_G;
        }
      }
    }
    out.set(buf);
    cx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % NF) + NF) % NF);
    return cv;
  };
})();
return dev_charging_dock_iso;
},
function(){
const dev_wifi_router_iso = (() => {
  // Wi-Fiルーター　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 56, K = 1.02;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [38, 26, 56], L = [255, 255, 255];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.24), mx(b, L, 0.55)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#22192f"));
  const WAVE_C = pk(rgb("#36d4ff")), WAVE_L = pk(rgb("#bcf6ff"));

  function makeBox(x0, y0, z0, x1, y1, z1, mat, pat, id, s) {
    return {
      k: 0,
      pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
      c: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
      r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeEll(xc, yc, zc, rx, ry, rz, mat, id, s) {
    return { k: 2, c: [xc, yc, zc], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, id, s: s ? 1 : 0 };
  }

  const LX = -0.30, LY = 0.50, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const bodyWhite = rm("#f0f4fa", 0.46);
  const bodyVent = rm("#b6c2d6", 0.42);
  const frontBand = rm("#272e40", 0.45);
  const antDark = rm("#32394e", 0.52);
  const antTip = rm("#54607c", 0.40);
  const ledOff = rm("#1d4430", 0.40);
  const ledOn = fl("#36ee82");
  const ledHi = fl("#c8ffe0");

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 0) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else { const v = num / den; if (v > lo) lo = v; }
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const ox = (X0 - c[0]) / rx, oy = (Y0 - c[1]) / ry, oz = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = ox * ex + oy * ey + oz * ez, C = ox * ox + oy * oy + oz * oz - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (ox + s * ex) / rx, ny = (oy + s * ey) / ry, nz = (oz + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hx = X0 + s; hy = Y0 + s; hz = s;
    return true;
  }

  function putWavePx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < SIZ - 3 && y < SIZ - 3 && !buf[y * SIZ + x]) buf[y * SIZ + x] = c;
  }

  function render(t) {
    const litIdx = Math.floor(t / 6) % 3;
    const led0 = (litIdx === 0 || t % 12 < 3) ? (t % 6 < 3 ? ledHi : ledOn) : ledOff;
    const led1 = (litIdx === 1 || (t + 4) % 12 < 3) ? (t % 6 < 3 ? ledHi : ledOn) : ledOff;
    const led2 = (litIdx === 2 || (t + 8) % 12 < 3) ? (t % 6 < 3 ? ledHi : ledOn) : ledOff;

    const prims = [
      // Rubber feet
      makeBox(-16.5, -8.5, 0, -13.0, -5.0, 1.5, antDark, null, 1, 0),
      makeBox(13.0, -8.5, 0, 16.5, -5.0, 1.5, antDark, null, 1, 0),
      makeBox(-16.5, 5.0, 0, -13.0, 8.5, 1.5, antDark, null, 1, 0),
      makeBox(13.0, 5.0, 0, 16.5, 8.5, 1.5, antDark, null, 1, 0),
      // Sleek white router body
      makeBox(-19.5, -10.5, 1.4, 19.5, 10.5, 10.2, bodyWhite, (x, y, z, nx, ny, nz) => {
        // Top cooling vents
        if (nz > 0.5) {
          if (Math.abs(x) < 14.5 && y > -4.5 && y < 4.5) {
            return (Math.floor((x + 20) / 2.6) % 2 === 0 && (x + 20) % 2.6 > 0.9) ? bodyVent : bodyWhite;
          }
          return bodyWhite;
        }
        // Front indicator face (+y) with black strip and 3 glowing green LEDs
        if (ny > 0.5) {
          if (z > 3.6 && z < 7.8 && Math.abs(x) < 16.8) {
            if (Math.abs(z - 5.7) < 1.2) {
              if (Math.abs(x + 9.2) < 1.35) return led0;
              if (Math.abs(x + 2.0) < 1.35) return led1;
              if (Math.abs(x - 5.2) < 1.35) return led2;
            }
            return frontBand;
          }
          return bodyWhite;
        }
        // Side vents
        if (nx > 0.5 && z > 4.0 && z < 7.2 && Math.abs(y) < 6.0) {
          return (Math.floor(y + 10) % 2 === 0) ? bodyVent : bodyWhite;
        }
        return bodyWhite;
      }, 2, 1)
    ];

    // Two articulated black dual-band antennas standing from rear corners
    const ants = [[-13.5, -9.8, -0.18], [13.5, -9.8, 0.18]];
    for (let a = 0; a < 2; a++) {
      const [ax, ay, lean] = ants[a];
      const aid = 3 + a;
      // Hinge knuckle
      prims.push(makeEll(ax, ay, 8.8, 2.2, 2.2, 2.2, antDark, aid, 1));
      // Tapered antenna stalk rising gracefully
      for (let s = 1; s <= 11; s++) {
        const u = s / 11;
        const r = 1.95 - u * 0.6;
        prims.push(makeEll(ax + lean * s * 1.4, ay - u * 1.5, 8.8 + s * 2.1, r, r, r * 1.1, s === 11 ? antTip : antDark, aid, 1));
      }
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hd.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * SIZ;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx, hy, hz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hd[i] = p.s;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (!col[i]) continue;
        let c = col[i];
        const o = oid[i], d = dep[i];
        if (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d + (hd[i - 1] ? 0.6 : 6)) c = lin[i - 1];
        else if (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d + (hd[i + 1] ? 0.6 : 6)) c = lin[i + 1];
        else if (col[i - SIZ] && oid[i - SIZ] !== o && dep[i - SIZ] > d + (hd[i - SIZ] ? 0.6 : 6)) c = lin[i - SIZ];
        else if (col[i + SIZ] && oid[i + SIZ] !== o && dep[i + SIZ] > d + (hd[i + SIZ] ? 0.6 : 6)) c = lin[i + SIZ];
        buf[i] = c;
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - SIZ] || col[i + SIZ]) buf[i] = EDGE;
      }
    }

    // Animated wireless signal arcs expanding from both antenna tips
    for (let a = 0; a < 2; a++) {
      const [ax, ay, lean] = ants[a];
      const tx = ax + lean * 11 * 1.4, ty = ay - 1.5, tz = 31.9;
      const sx = OX + K * (tx - ty), sy = OY + K * ((tx + ty) * 0.5 - tz);
      for (let w = 0; w < 2; w++) {
        const u = ((t + w * 24 + a * 12) % 48) / 48;
        if (u > 0.72) continue;
        const rad = 4.2 + u * 8.5;
        const cc = u < 0.30 ? WAVE_L : WAVE_C;
        for (let ang = -Math.PI * 0.85; ang <= -Math.PI * 0.15; ang += 0.16) {
          putWavePx(sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad * 0.85, cc);
        }
      }
    }
    out.set(buf);
    cx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % NF) + NF) % NF);
    return cv;
  };
})();
return dev_wifi_router_iso;
},
function(){
const dev_mirrorless_camera_iso = (() => {
  // ミラーレスカメラ　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 41, OY = 49, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [32, 20, 48], L = [250, 252, 255];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.24), mx(b, L, 0.55)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#1f1629")), WHT = pk(rgb("#ffffff"));
  const SPK_C = pk(rgb("#a6eeff"));

  function makeBox(x0, y0, z0, x1, y1, z1, mat, pat, id, s) {
    return {
      k: 0,
      pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
      c: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
      r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeYCyl(xc, y0, y1, zc, r, mat, pat, id, s) {
    return {
      k: 3, q: [xc, y0, y1, zc, r],
      c: [xc, (y0 + y1) * 0.5, zc], r: Math.hypot(r, (y1 - y0) * 0.5),
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeZCyl(xc, yc, z0, z1, r, mat, pat, id, s) {
    return {
      k: 1, q: [xc, yc, z0, z1, r],
      c: [xc, yc, (z0 + z1) * 0.5], r: Math.hypot(r, (z1 - z0) * 0.5),
      mat, pat, id, s: s ? 1 : 0
    };
  }

  const LX = -0.30, LY = 0.50, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const leatherM = rm("#2d3140", 0.52);
  const leatherHi = rm("#3e4458", 0.44);
  const silverM = rm("#cbd5e4", 0.46);
  const darkMetal = rm("#252936", 0.46);
  const shutterRed = rm("#e63842", 0.46);
  const glassDeep = fl("#0e2444");
  const glassMid = fl("#1f5a9a");
  const glassCoat = fl("#48b6f2");
  const glassHi = fl("#dcf8ff");
  const lampOff = rm("#36404a", 0.35);
  const lampGrn = fl("#3ef08a");
  const lampAmb = fl("#ffbe3b");

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 0) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else { const v = num / den; if (v > lo) lo = v; }
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], r = q[4];
      const A = 2, B = ux + uy, C = ux * ux + uy * uy - r * r, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb; hnx = (ux + s) / r; hny = (uy + s) / r; hnz = 0;
      }
    } else {
      // Y-axis horizontal lens cylinder (ray: x=X0+s, y=Y0+s, z=s)
      const q = p.q, ux = X0 - q[0], uz = -q[3], r = q[4];
      const A = 2, B = ux + uz, C = ux * ux + uz * uz - r * r, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const ya = q[1] - Y0, yb = q[2] - Y0;
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        s = yb; hnx = 0; hny = 1; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb; hnx = (ux + s) / r; hny = 0; hnz = (uz + s) / r;
      }
    }
    hs = s; hx = X0 + s; hy = Y0 + s; hz = s;
    return true;
  }

  function render(t) {
    const ph = (t / NF) * Math.PI * 2;
    const sweep = (t % 24) / 24 * 26 - 13;
    const press = (t >= 30 && t <= 35) ? -0.9 : 0;
    const lampMat = (t >= 26 && t < 36) ? lampGrn : ((t % 24 < 6) ? lampAmb : lampOff);

    const prims = [
      // Classic rectangular camera body (bottom silver plate, leather mid, top silver plate)
      makeBox(-18.5, -8.0, 0, 18.5, 7.5, 22.0, leatherM, (x, y, z, nx, ny, nz) => {
        if (z < 2.8 || z > 17.2) return silverM;
        // Front leather pebble texture + focus lamp
        if (ny > 0.5) {
          if (x > 10.5 && x < 13.8 && z > 13.0 && z < 15.8) return lampMat;
          // Leather vertical grip ridge band on right side
          if (x > 12.2 && x < 17.8) return leatherHi;
          return (((Math.floor(x * 1.4) + Math.floor(z * 1.4)) % 3) === 0) ? leatherHi : leatherM;
        }
        return leatherM;
      }, 1, 1),
      // Right-hand ergonomic grip bump
      makeBox(-17.8, 7.0, 2.8, -11.2, 10.2, 17.0, leatherM, null, 1, 0),
      // Flat retro viewfinder pentaprism hump on top
      makeBox(-7.5, -6.5, 22.0, 7.5, 5.8, 27.6, silverM, (x, y, z, nx, ny) => {
        if (ny > 0.5 && Math.abs(x) < 4.5 && z > 23.0 && z < 26.2) return darkMetal;
        return silverM;
      }, 2, 1),
      // Hot-shoe metallic plate
      makeBox(-3.5, -3.5, 27.6, 3.5, 2.5, 29.0, darkMetal, null, 3, 0),
      // Top exposure/mode dials
      makeZCyl(11.8, -1.0, 22.0, 25.0, 3.8, silverM, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5 && Math.floor(Math.atan2(y + 1.0, x - 11.8) * 6) % 2 === 0) return darkMetal;
        return silverM;
      }, 4, 1),
      makeZCyl(-12.5, 0.2, 22.0, 24.4 + press, 2.5, shutterRed, null, 5, 1),
      makeZCyl(-12.5, 0.2, 21.8, 22.8, 3.8, silverM, null, 6, 0),
      // Large protruding mirrorless lens barrel along +y
      makeYCyl(1.2, 7.4, 21.8, 11.2, 10.2, darkMetal, (x, y, z, nx, ny, nz) => {
        // Front glass coating face (+y)
        if (ny > 0.5) {
          const lx = x - 1.2, lz = z - 11.2;
          const d = Math.hypot(lx, lz);
          if (d > 8.2) return darkMetal;
          if (d > 7.2) return silverM;
          // Moving crisp diagonal lens reflection
          const gl = lx + lz * 0.65 - sweep;
          if (gl > -1.3 && gl < 1.3 && d < 6.8) return glassHi;
          if (Math.hypot(lx + 2.6, lz - 2.6) < 1.7) return glassHi;
          if (Math.hypot(lx - 2.0, lz + 2.2) < 1.3) return glassCoat;
          if (d > 5.0) return glassMid;
          if (d > 2.2 + 0.5 * Math.sin(ph)) return glassCoat;
          return glassDeep;
        }
        // Silver focus ring band around cylindrical barrel
        if (y > 14.5 && y < 18.2) return silverM;
        if (y > 9.5 && y < 13.8) {
          return (Math.floor(Math.atan2(z - 11.2, x - 1.2) * 8) % 2 === 0) ? darkMetal : leatherHi;
        }
        return darkMetal;
      }, 7, 1)
    ];

    col.fill(0); dep.fill(-1e9); oid.fill(0); hd.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * SIZ;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx, hy, hz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hd[i] = p.s;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (!col[i]) continue;
        let c = col[i];
        const o = oid[i], d = dep[i];
        if (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d + (hd[i - 1] ? 0.6 : 6)) c = lin[i - 1];
        else if (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d + (hd[i + 1] ? 0.6 : 6)) c = lin[i + 1];
        else if (col[i - SIZ] && oid[i - SIZ] !== o && dep[i - SIZ] > d + (hd[i - SIZ] ? 0.6 : 6)) c = lin[i - SIZ];
        else if (col[i + SIZ] && oid[i + SIZ] !== o && dep[i + SIZ] > d + (hd[i + SIZ] ? 0.6 : 6)) c = lin[i + SIZ];
        buf[i] = c;
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - SIZ] || col[i + SIZ]) buf[i] = EDGE;
      }
    }
    // Crisp glint on shutter flash & lens glass edge
    if (t >= 31 && t <= 37) {
      const sx = Math.round(OX + K * (1.2 - 22.0)), sy = Math.round(OY + K * ((1.2 + 22.0) * 0.5 - 15.0));
      const r = t === 33 || t === 34 ? 3 : 2;
      if (sx > 4 && sy > 4 && sx < SIZ - 5 && sy < SIZ - 5) {
        buf[sy * SIZ + sx] = WHT;
        for (let m = 1; m <= r; m++) {
          const cc = m === r ? SPK_C : WHT;
          buf[sy * SIZ + sx - m] = cc; buf[sy * SIZ + sx + m] = cc;
          buf[(sy - m) * SIZ + sx] = cc; buf[(sy + m) * SIZ + sx] = cc;
        }
      }
    }
    out.set(buf);
    cx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % NF) + NF) % NF);
    return cv;
  };
})();
return dev_mirrorless_camera_iso;
},
function(){
const street_crosswalk_button_iso = (() => {
  // 横断押しボタン箱　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 42, OY = 49, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [44, 24, 52], L = [255, 252, 232];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.24), mx(b, L, 0.54)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#23182b")), WHT = pk(rgb("#ffffff"));
  const SPK_B = pk(rgb("#7ce8ff"));

  function makeBox(x0, y0, z0, x1, y1, z1, mat, pat, id, s) {
    return {
      k: 0,
      pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
      c: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
      r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeZCyl(xc, yc, z0, z1, r, mat, pat, id, s) {
    return {
      k: 1, q: [xc, yc, z0, z1, r],
      c: [xc, yc, (z0 + z1) * 0.5], r: Math.hypot(r, (z1 - z0) * 0.5),
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeYCyl(xc, y0, y1, zc, r, mat, pat, id, s) {
    return {
      k: 3, q: [xc, y0, y1, zc, r],
      c: [xc, (y0 + y1) * 0.5, zc], r: Math.hypot(r, (y1 - y0) * 0.5),
      mat, pat, id, s: s ? 1 : 0
    };
  }

  const LX = -0.30, LY = 0.50, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const poleM = rm("#b8c4d6", 0.48);
  const clampM = rm("#2d3445", 0.45);
  const boxYellow = rm("#f5b828", 0.46);
  const boxTrim = rm("#d48a14", 0.42);
  const winFrame = rm("#222836", 0.40);
  const winDark = fl("#182538");
  const waitBlue = fl("#2ec2ff");
  const waitHi = fl("#c8f8ff");
  const btnRed = rm("#ea4e2e", 0.44);
  const btnLit = rm("#ff8a5c", 0.30);
  const btnRing = rm("#f4f6fa", 0.30);

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 0) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else { const v = num / den; if (v > lo) lo = v; }
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], r = q[4];
      const A = 2, B = ux + uy, C = ux * ux + uy * uy - r * r, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb; hnx = (ux + s) / r; hny = (uy + s) / r; hnz = 0;
      }
    } else {
      const q = p.q, ux = X0 - q[0], uz = -q[3], r = q[4];
      const A = 2, B = ux + uz, C = ux * ux + uz * uz - r * r, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const ya = q[1] - Y0, yb = q[2] - Y0;
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        s = yb; hnx = 0; hny = 1; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb; hnx = (ux + s) / r; hny = 0; hnz = (uz + s) / r;
      }
    }
    hs = s; hx = X0 + s; hy = Y0 + s; hz = s;
    return true;
  }

  function render(t) {
    // Button press cycle (0..8 wait, 8..16 press in, 16..38 blue wait panel lights up, 38..48 release)
    let press = 0;
    let lit = 0;
    if (t >= 8 && t < 13) press = (t - 8) / 5;
    else if (t >= 13 && t < 20) press = 1 - (t - 13) / 7;
    if (t >= 12 && t < 40) lit = 1;
    const pulse = 0.5 + 0.5 * Math.sin(((t - 12) / 14) * Math.PI * 2);

    const prims = [
      // Silver steel crosswalk pole behind-right of box
      makeZCyl(11.0, -7.0, -10.0, 39.0, 4.3, poleM, null, 1, 1),
      // Top & bottom black mounting bracket straps around pole
      makeZCyl(11.0, -7.0, 22.8, 25.4, 4.8, clampM, null, 2, 0),
      makeZCyl(11.0, -7.0, 4.2, 6.8, 4.8, clampM, null, 2, 0),
      makeBox(5.5, -8.5, 22.8, 10.2, -5.5, 25.4, clampM, null, 2, 0),
      makeBox(5.5, -8.5, 4.2, 10.2, -5.5, 6.8, clampM, null, 2, 0),
      // Iconic yellow crosswalk pushbutton enclosure
      makeBox(-12.5, -9.8, 0.0, 7.5, 4.5, 31.0, boxYellow, (x, y, z, nx, ny, nz) => {
        if (ny > 0.5) {
          // Outer recessed rim frame line
          if (Math.abs(x + 2.5) > 8.2 || z < 2.0 || z > 29.0) return boxTrim;
          // Upper black waiting indicator panel (no text: glowing blue bars/lamp)
          if (z > 17.5 && z < 27.0 && x > -9.6 && x < 4.6) {
            if (z < 18.6 || z > 25.9 || x < -8.5 || x > 3.5) return winFrame;
            if (lit) {
              // Glowing animated blue waiting bars/icon (strictly no text)
              const inCenter = Math.abs(x + 2.5) < 4.2 && z > 20.6 && z < 23.8;
              if (inCenter && pulse > 0.35) return waitHi;
              return waitBlue;
            }
            return winDark;
          }
          // Subtle lower arrow groove below button
          if (z > 3.0 && z < 4.6 && Math.abs(x + 2.5) < 4.8) return boxTrim;
        }
        if (nx > 0.5 && (z > 28.5 || z < 2.5)) return boxTrim;
        return boxYellow;
      }, 3, 1),
      // White/black recessed ring around circular push button on front (+y)
      makeYCyl(-2.5, 4.2, 6.4, 10.2, 5.8, clampM, null, 4, 1),
      makeYCyl(-2.5, 5.8, 7.1, 10.2, 4.8, btnRing, null, 4, 0),
      // Round red-orange tactile push button that physically depresses inward!
      makeYCyl(-2.5, 6.2 - press * 1.4, 9.6 - press * 2.2, 10.2, 3.8, press > 0.3 ? btnLit : btnRed, null, 5, 1)
    ];

    col.fill(0); dep.fill(-1e9); oid.fill(0); hd.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * SIZ;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx, hy, hz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hd[i] = p.s;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (!col[i]) continue;
        let c = col[i];
        const o = oid[i], d = dep[i];
        if (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d + (hd[i - 1] ? 0.6 : 6)) c = lin[i - 1];
        else if (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d + (hd[i + 1] ? 0.6 : 6)) c = lin[i + 1];
        else if (col[i - SIZ] && oid[i - SIZ] !== o && dep[i - SIZ] > d + (hd[i - SIZ] ? 0.6 : 6)) c = lin[i - SIZ];
        else if (col[i + SIZ] && oid[i + SIZ] !== o && dep[i + SIZ] > d + (hd[i + SIZ] ? 0.6 : 6)) c = lin[i + SIZ];
        buf[i] = c;
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - SIZ] || col[i + SIZ]) buf[i] = EDGE;
      }
    }
    // Crisp blue sparkle when wait panel lights up
    if (lit && pulse > 0.72) {
      const sx = Math.round(OX + K * (-2.5 - 5.2)), sy = Math.round(OY + K * (1.3 - 23.0));
      if (sx > 3 && sy > 3 && sx < SIZ - 4 && sy < SIZ - 4) {
        buf[sy * SIZ + sx] = WHT;
        buf[sy * SIZ + sx - 1] = SPK_B; buf[sy * SIZ + sx + 1] = SPK_B;
        buf[(sy - 1) * SIZ + sx] = SPK_B; buf[(sy + 1) * SIZ + sx] = SPK_B;
      }
    }
    out.set(buf);
    cx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % NF) + NF) % NF);
    return cv;
  };
})();
return street_crosswalk_button_iso;
},
function(){
const street_postbox_red_iso = (() => {
  // 赤い郵便ポスト　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 42, OY = 59, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [46, 18, 42], L = [255, 245, 228];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.24), mx(b, L, 0.54)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#261523")), WHT = pk(rgb("#ffffff"));
  const SPK_Y = pk(rgb("#ffe670"));

  function makeZCyl(xc, yc, z0, z1, r0, r1, mat, pat, id, s) {
    return {
      k: 1, q: [xc, yc, z0, z1, r0, (r1 - r0) / (z1 - z0)],
      c: [xc, yc, (z0 + z1) * 0.5], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5),
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeEll(xc, yc, zc, rx, ry, rz, mat, pat, id, s) {
    return { k: 2, c: [xc, yc, zc], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id, s: s ? 1 : 0 };
  }
  function makeBox(x0, y0, z0, x1, y1, z1, mat, pat, id, s) {
    return {
      k: 0,
      pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
      c: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
      r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
      mat, pat, id, s: s ? 1 : 0
    };
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const postRed = rm("#dc3232", 0.50);
  const postDark = rm("#9e1f2d", 0.50);
  const bandWhite = rm("#f6f2eb", 0.34);
  const slotDark = fl("#231520");
  const slotGlow = fl("#ffe98a");
  const paperM = rm("#fffcf4", 0.28);
  const paperLine = rm("#c6d0e0", 0.30);
  const sealRed = fl("#e6323c");

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const ox = (X0 - c[0]) / rx, oy = (Y0 - c[1]) / ry, oz = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = ox * ex + oy * ey + oz * ez, C = ox * ox + oy * oy + oz * oz - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (ox + s * ex) / rx, ny = (oy + s * ey) / ry, nz = (oz + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 0) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else { const v = num / den; if (v > lo) lo = v; }
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    }
    hs = s; hx = X0 + s; hy = Y0 + s; hz = s;
    return true;
  }

  function render(t) {
    const ph = (t / NF) * Math.PI * 2;
    // Envelope floats & gets gently pulled into the left mail slot!
    const u = (t % NF) / NF;
    const drawMail = u < 0.78;
    const approach = u < 0.55 ? (u / 0.55) : 1.0;
    const ease = approach * approach * (3 - 2 * approach);
    const sway = Math.sin(ph * 3) * 1.1 * (1 - ease);
    const mailY = 23.0 - ease * 13.5;
    const mailX = -6.0 + sway;
    const mailZ = 21.8 + (1 - ease) * 2.5 + Math.cos(ph * 2) * 0.9;
    const slotFlash = u >= 0.48 && u < 0.70;

    const prims = [
      // Flared heavy circular base plinth
      makeZCyl(0, 0, 0, 4.0, 15.2, 13.5, postDark, null, 1, 1),
      makeZCyl(0, 0, 4.0, 6.6, 13.5, 11.4, postRed, null, 1, 0),
      // Classic cylindrical red postbox body
      makeZCyl(0, 0, 6.6, 33.0, 11.4, 11.4, postRed, (x, y, z) => {
        // White postal emblem band around midsection (geometric mark, no text!)
        if (z > 13.6 && z < 17.8) {
          // Simple postal T-mark stripe centered on front (+y)
          if (y > 5.0 && Math.abs(x) < 4.5 && z > 16.0) return postRed;
          if (y > 5.0 && Math.abs(x) < 1.2 && z > 13.8) return postRed;
          return bandWhite;
        }
        // Subtle twin mail slot openings on front (+y)
        if (y > 6.5 && z > 21.2 && z < 23.5) {
          if (x > -8.6 && x < -1.4) return slotFlash ? slotGlow : slotDark;
          if (x > 1.4 && x < 8.6) return slotDark;
        }
        // Recessed horizontal collar ring below cap
        if (z > 30.8 && z < 32.0) return postDark;
        // Collection door outline seam on lower-front
        if (y > 5.0 && z > 7.5 && z < 12.6 && Math.abs(x) < 5.0) {
          if (z < 8.2 || z > 11.9 || Math.abs(x) > 4.2) return postDark;
        }
        return postRed;
      }, 2, 1),
      // Rim flare collar under classic domed roof
      makeZCyl(0, 0, 32.4, 34.8, 12.6, 12.2, postRed, null, 3, 1),
      // Iconic rounded red dome roof
      makeEll(0, 0, 34.8, 12.0, 12.0, 8.8, postRed, null, 3, 1),
      // Small knob finial atop dome
      makeEll(0, 0, 43.2, 2.6, 2.6, 2.2, postDark, null, 4, 0),
      // Small rain hood awning firmly attached above the twin mail slots
      makeBox(-9.2, 6.2, 24.0, 9.2, 13.0, 25.4, postRed, null, 5, 1)
    ];

    // Floating white envelope heading cleanly into left slot
    if (drawMail && mailY > 11.0) {
      prims.push(makeBox(mailX - 4.2, mailY - 0.8, mailZ - 2.6, mailX + 4.2, mailY + 0.8, mailZ + 2.6, paperM, (x, y, z, nx, ny) => {
        if (ny > 0.5) {
          const lx = x - mailX, lz = z - mailZ;
          if (Math.hypot(lx, lz - 0.2) < 1.1) return sealRed;
          // Crisp V-flap fold line
          if (lz > 0.0 && Math.abs(Math.abs(lx) * 0.62 - lz) < 0.65) return paperLine;
        }
        return paperM;
      }, 6, 1));
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hd.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * SIZ;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx, hy, hz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hd[i] = p.s;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (!col[i]) continue;
        let c = col[i];
        const o = oid[i], d = dep[i];
        if (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d + (hd[i - 1] ? 0.6 : 6)) c = lin[i - 1];
        else if (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d + (hd[i + 1] ? 0.6 : 6)) c = lin[i + 1];
        else if (col[i - SIZ] && oid[i - SIZ] !== o && dep[i - SIZ] > d + (hd[i - SIZ] ? 0.6 : 6)) c = lin[i - SIZ];
        else if (col[i + SIZ] && oid[i + SIZ] !== o && dep[i + SIZ] > d + (hd[i + SIZ] ? 0.6 : 6)) c = lin[i + SIZ];
        buf[i] = c;
      }
    }
    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - SIZ] || col[i + SIZ]) buf[i] = EDGE;
      }
    }
    if (slotFlash) {
      const sx = Math.round(OX + K * (-5.0 - 11.4)), sy = Math.round(OY + K * ((-5.0 + 11.4) * 0.5 - 22.8));
      const r = u < 0.6 ? 2 : 1;
      if (sx > 3 && sy > 3 && sx < SIZ - 4 && sy < SIZ - 4) {
        buf[sy * SIZ + sx] = WHT;
        for (let m = 1; m <= r; m++) {
          const cc = m === r ? SPK_Y : WHT;
          buf[sy * SIZ + sx - m] = cc; buf[sy * SIZ + sx + m] = cc;
          buf[(sy - m) * SIZ + sx] = cc; buf[(sy + m) * SIZ + sx] = cc;
        }
      }
    }
    out.set(buf);
    cx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % NF) + NF) % NF);
    return cv;
  };
})();
return street_postbox_red_iso;
}
]);
