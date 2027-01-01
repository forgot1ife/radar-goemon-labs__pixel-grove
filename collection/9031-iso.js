window.pixelBatch("9031-iso",[
function(){
const street_ticket_machine_iso = (() => {
  // 駅の券売機　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 41, OY = 57, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [36, 22, 52], L = [250, 253, 255];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.24), mx(b, L, 0.54)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#20182b")), WHT = pk(rgb("#ffffff"));
  const SPK_C = pk(rgb("#8cf0ff"));

  function makeBox(x0, y0, z0, x1, y1, z1, mat, pat, id, s) {
    return {
      k: 0,
      pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
      c: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
      r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
      mat, pat, id, s: s ? 1 : 0
    };
  }

  const LX = -0.30, LY = 0.50, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const skyM = rm("#2d98eb", 0.48);
  const silverM = rm("#cfd9e8", 0.46);
  const darkBase = rm("#2b3244", 0.46);
  const bezelM = rm("#252d3e", 0.45);
  const slotM = fl("#161b26");
  const scrBg = fl("#162c4d");
  const scrSheen = fl("#3a699e");
  const btnCyan = fl("#4ad6ff");
  const btnCyanHi = fl("#d0f8ff");
  const btnPink = fl("#ff92b0");
  const btnYel = fl("#ffe066");
  const btnGrn = fl("#66e8a0");
  const icPad = fl("#2ab4f5");
  const icHi = fl("#9ceaff");
  const ticketM = rm("#e6f8ff", 0.25);
  const ticketStripe = fl("#2ca4ec");

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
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
    hs = hi; hx = X0 + hi; hy = Y0 + hi; hz = hi;
    hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    return true;
  }

  function render(t) {
    const ph = (t / NF) * Math.PI * 2;
    const activeRow = Math.floor(t / 12) % 4;
    const sweep = (t % 24) / 24 * 30 - 15;
    const ticketOut = 1.6 + 2.8 * (0.5 + 0.5 * Math.sin(ph * 2));
    const icLit = t % 24 < 12;

    const prims = [
      // Dark sturdy plinth base
      makeBox(-12.5, -9.0, 0, 12.5, 9.0, 3.0, darkBase, null, 1, 1),
      // Slim silver/sky-blue station ticket vending machine body
      makeBox(-12.0, -8.5, 3.0, 12.0, 8.5, 36.5, silverM, (x, y, z, nx, ny, nz) => {
        // Sky-blue upper awning & right side housing panel
        if (nz > 0.5 || z > 32.0) return skyM;
        if (nx > 0.5 && (y > -6.5 && y < 6.5 && z > 6.5 && z < 32.5)) return skyM;
        if (nx < -0.5 && z > 28.0) return skyM;
        // Front face (+y facing viewer lower-left)
        if (ny > 0.5) {
          // Outer sky-blue side border trims
          if (Math.abs(x) > 10.2) return skyM;
          // Recessed dark frame holding large touchscreen
          if (z > 17.5 && z < 31.2 && Math.abs(x) < 9.0) {
            if (z < 18.6 || z > 30.1 || Math.abs(x) > 7.9) return bezelM;
            // Inside touchscreen (no text: crisp colorful graphic button blocks!)
            const gl = x + (z - 24.0) * 0.6 - sweep;
            // Upper wide button bar
            if (z > 25.8 && z < 28.8 && x > -6.5 && x < 6.5) {
              if (x < 0) return activeRow === 0 ? btnCyanHi : btnCyan;
              return activeRow === 1 ? btnCyanHi : btnYel;
            }
            // Middle colored blocks
            if (z > 21.8 && z < 24.8 && x > -6.5 && x < 6.5) {
              if (x < -2.2) return activeRow === 2 ? btnCyanHi : btnPink;
              if (x < 2.2) return activeRow === 3 ? btnCyanHi : btnGrn;
              return btnCyan;
            }
            // Lower thin strip
            if (z > 19.6 && z < 21.0 && Math.abs(x) < 6.2) return btnCyan;
            if (gl > -1.3 && gl < 1.3) return scrSheen;
            return scrBg;
          }
          // Mid control strip: coin slot, bill acceptor & glowing IC card pad
          if (z > 11.2 && z < 15.8) {
            if (x > -7.8 && x < -1.8 && z > 12.0 && z < 15.2) return icLit ? icHi : icPad;
            if (x > 1.2 && x < 7.2 && z > 13.8 && z < 15.0) return slotM; // bill slot
            if (x > 2.2 && x < 6.2 && z > 11.4 && z < 12.8) return slotM; // coin slot
          }
          // Lower wide black ticket pickup slot cavity
          if (z > 5.0 && z < 9.4 && Math.abs(x) < 7.4) {
            if (z < 5.7 || z > 8.7 || Math.abs(x) > 6.6) return bezelM;
            return slotM;
          }
          return silverM;
        }
        return silverM;
      }, 2, 1),
      // Protruding sky-blue top visor lip for station readability
      makeBox(-12.4, 8.2, 33.2, 12.4, 10.6, 36.8, skyM, null, 3, 1),
      // Little train ticket popping up and down out of the pickup slot!
      makeBox(-3.6, 7.6, 6.2, 3.6, 9.6 + ticketOut, 7.1, ticketM, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5 && y > 8.5 + ticketOut * 0.4 && y < 9.1 + ticketOut * 0.65) return ticketStripe;
        return ticketM;
      }, 4, 1)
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
    if (ticketOut > 3.6) {
      const sx = Math.round(OX + K * (0 - (9.8 + ticketOut))), sy = Math.round(OY + K * ((9.8 + ticketOut) * 0.5 - 7.5));
      if (sx > 3 && sy > 3 && sx < SIZ - 4 && sy < SIZ - 4) {
        buf[sy * SIZ + sx] = WHT;
        buf[sy * SIZ + sx - 1] = SPK_C; buf[sy * SIZ + sx + 1] = SPK_C;
        buf[(sy - 1) * SIZ + sx] = SPK_C; buf[(sy + 1) * SIZ + sx] = SPK_C;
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
return street_ticket_machine_iso;
},
function(){
const street_park_bench_iso = (() => {
  // 公園のベンチ　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 51, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [38, 20, 44], L = [255, 246, 220];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.22), mx(b, L, 0.52)].map(pk);
  }
  const EDGE = pk(rgb("#221726"));

  function rxMat(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function makeBox(x0, y0, z0, x1, y1, z1, mat, pat, id, s) {
    return {
      k: 0, M: null, t: null,
      pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
      c: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
      r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeBoxRot(xc, yc, zc, hx, hy, hz, M, mat, pat, id, s) {
    return {
      k: 0, M, t: [xc, yc, zc],
      pl: [1, 0, 0, hx, -1, 0, 0, hx, 0, 1, 0, hy, 0, -1, 0, hy, 0, 0, 1, hz, 0, 0, -1, hz],
      c: [xc, yc, zc], r: Math.hypot(hx, hy, hz), mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeEll(xc, yc, zc, rx, ry, rz, mat, id, s) {
    return { k: 2, M: null, t: null, c: [xc, yc, zc], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, id, s: s ? 1 : 0 };
  }

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const woodMain = rm("#c2733e", 0.50);
  const woodGrain = rm("#9a5228", 0.48);
  const woodShade = rm("#6f442c", 0.54);
  const woodSun = rm("#f0b572", 0.34);
  const ironM = rm("#2d3344", 0.52);
  const boltM = rm("#c6d2e2", 0.35);
  const BACK_TILT = rxMat(0.24);

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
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
      s = hi;
      hlx = ox + hi * dx; hly = oy + hi * dy; hlz = oz + hi * dz;
      hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
      hlx = X0 + s; hly = Y0 + s; hlz = s;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s;
    return true;
  }

  function render(t) {
    const ph = (t / NF) * Math.PI * 2;
    const dx1 = Math.sin(ph) * 5.2, dy1 = Math.cos(ph) * 2.4;
    const dx2 = Math.cos(ph) * 4.5, dy2 = Math.sin(ph * 2) * 1.8;

    const woodPat = (x, y, z) => {
      // Gentle swaying dappled leaf shadow across seat & backrest!
      const s1 = Math.hypot((x - (-8 + dx1)) * 0.85, (y - dy1) * 1.2);
      const s2 = Math.hypot((x - (7 + dx2)) * 0.9, (y - (3 + dy2)) * 1.1);
      const s3 = Math.hypot((x - (dx1 * 0.6)) * 0.85, (z - (17 + dy2 * 0.6)) * 0.95);
      // Warm sunlit spots peeking between moving leaves
      const sun1 = Math.hypot(x - (-1 + dx1 * 0.7), y - (-1 + dy1 * 0.6));
      if (sun1 < 3.6) return woodSun;
      if (s1 < 6.4 || s2 < 5.6 || s3 < 5.0) return woodShade;
      // Classic iron screw bolts at both ends of wooden planks
      if (Math.abs(Math.abs(x) - 16.5) < 1.1 && (Math.abs(y) < 1.2 || z > 11)) return boltM;
      // Subtle horizontal plank wood grain
      const g = Math.sin(x * 0.35 + y * 1.6 + z * 1.2);
      if (g > 0.72) return woodGrain;
      return woodMain;
    };

    const prims = [];
    let gid = 1;
    // Two classic cast-iron side leg/armrest frames at x = -17.5 and +17.5
    for (const sx of [-17.5, 17.5]) {
      // Front leg
      prims.push(makeBox(sx - 1.3, 6.2, 0, sx + 1.3, 9.2, 10.6, ironM, null, gid, 1));
      // Rear leg sweeping slightly up and leaning back to hold backrest
      prims.push(makeBox(sx - 1.3, -9.8, 0, sx + 1.3, -6.8, 12.2, ironM, null, gid, 1));
      prims.push(makeBoxRot(sx, -9.8, 18.4, 1.25, 1.5, 8.2, BACK_TILT, ironM, null, gid, 1));
      // Seat support beam
      prims.push(makeBox(sx - 1.3, -9.5, 9.2, sx + 1.3, 9.2, 11.4, ironM, null, gid, 1));
      // Curved armrest curving cleanly forward from backrest
      prims.push(makeBox(sx - 1.4, -7.8, 15.6, sx + 1.4, 8.4, 17.8, ironM, null, gid, 1));
      prims.push(makeBox(sx - 1.2, 6.0, 11.4, sx + 1.2, 8.6, 16.2, ironM, null, gid, 1));
      // Scroll foot pads
      prims.push(makeEll(sx, 8.5, 1.1, 1.6, 2.2, 1.2, ironM, gid, 0));
      prims.push(makeEll(sx, -9.2, 1.1, 1.6, 2.2, 1.2, ironM, gid, 0));
      gid++;
    }
    // Lower iron cross stretcher bar connecting both leg frames
    prims.push(makeBox(-16.5, -1.6, 4.6, 16.5, 1.2, 6.2, ironM, null, gid++, 0));

    // Three warm wooden seat slats with crisp gaps between them
    for (const sy of [-4.6, 0.9, 6.4]) {
      prims.push(makeBox(-20.8, sy - 2.1, 11.2, 20.8, sy + 2.1, 13.0, woodMain, (x, y, z) => woodPat(x, y, z), gid++, 1));
    }
    // Three slanted wooden backrest slats leaning comfortably backward (true 3D Rx rotation!)
    for (const [sz, sy] of [[16.6, -7.8], [21.2, -9.0], [25.8, -10.2]]) {
      prims.push(makeBoxRot(0, sy, sz, 20.8, 1.0, 1.85, BACK_TILT, woodMain, (x, y, z) => woodPat(x, y, sz + z), gid++, 1));
    }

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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
    out.set(buf);
    cx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % NF) + NF) % NF);
    return cv;
  };
})();
return street_park_bench_iso;
},
function(){
const street_clock_pillar_iso = (() => {
  // 公園の時計柱　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 64, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [22, 20, 44], L = [255, 250, 224];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.24), mx(b, L, 0.54)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#1b1926")), WHT = pk(rgb("#ffffff"));
  const SPK_G = pk(rgb("#ffe670"));

  function makeZCyl(xc, yc, z0, z1, r0, r1, mat, id, s) {
    return {
      k: 1, q: [xc, yc, z0, z1, r0, (r1 - r0) / (z1 - z0)],
      c: [xc, yc, (z0 + z1) * 0.5], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5),
      mat, id, s: s ? 1 : 0
    };
  }
  function makeYCyl(xc, y0, y1, zc, r, mat, pat, id, s) {
    return {
      k: 3, q: [xc, y0, y1, zc, r],
      c: [xc, (y0 + y1) * 0.5, zc], r: Math.hypot(r, (y1 - y0) * 0.5),
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeEll(xc, yc, zc, rx, ry, rz, mat, id, s) {
    return { k: 2, c: [xc, yc, zc], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, id, s: s ? 1 : 0 };
  }

  const LX = -0.30, LY = 0.50, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const greenM = rm("#28644e", 0.50);
  const greenDark = rm("#1a4236", 0.50);
  const goldM = rm("#e5b444", 0.44);
  const faceWhite = rm("#fff9ea", 0.20);
  const faceGlint = fl("#ffffff");
  const handDark = fl("#231c2e");
  const secRed = fl("#de3c3c");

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
    } else if (p.k === 3) {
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

  function distSeg(px, pz, ax, az, bx, bz) {
    const abx = bx - ax, abz = bz - az;
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / (abx * abx + abz * abz || 1)));
    return Math.hypot(px - (ax + abx * t), pz - (az + abz * t));
  }

  function render(t) {
    // Stepping tick-tock hands (8 distinct ticks across 48 frames!)
    const tick = Math.floor(t / 6);
    const minAng = (tick / 8) * Math.PI * 2;
    const hrAng = 0.72 + (tick / 8) * (Math.PI * 2 / 12);
    const secAng = ((t % 12) / 12) * Math.PI * 2;
    const sheen = (t % 24) / 24 * 34 - 17;

    const minX = Math.sin(minAng) * 7.8, minZ = Math.cos(minAng) * 7.8;
    const hrX = Math.sin(hrAng) * 5.0, hrZ = Math.cos(hrAng) * 5.0;
    const secX = Math.sin(secAng) * 8.4, secZ = Math.cos(secAng) * 8.4;

    const prims = [
      // Stepped classical cast-iron plinth base
      makeZCyl(0, 0, 0, 3.2, 11.4, 10.6, greenDark, 1, 1),
      makeZCyl(0, 0, 3.2, 6.2, 9.2, 7.6, greenM, 1, 0),
      makeZCyl(0, 0, 6.2, 7.6, 7.0, 7.0, goldM, 2, 0),
      // Fluted dark-green iron pillar
      makeZCyl(0, 0, 7.6, 26.8, 3.6, 2.9, greenM, 3, 1),
      // Decorative gold collar ring halfway and below clock head
      makeZCyl(0, 0, 17.5, 19.1, 4.1, 4.1, goldM, 4, 0),
      makeZCyl(0, 0, 25.0, 27.2, 4.8, 4.6, goldM, 4, 0),
      // Classical ornamental side scroll brackets left/right of neck
      makeEll(-5.6, 0, 27.8, 2.6, 1.5, 2.2, greenDark, 5, 0),
      makeEll(5.6, 0, 27.8, 2.6, 1.5, 2.2, greenDark, 5, 0),
      // Large double-sided circular clock housing oriented along Y (+y face visible!)
      makeYCyl(0, -5.8, 5.8, 39.2, 13.0, greenM, (x, y, z, nx, ny) => {
        if (ny > 0.5) {
          const lx = x, lz = z - 39.2;
          const d = Math.hypot(lx, lz);
          // Outer forest-green rim -> gleaming brass bezel -> ivory dial
          if (d > 11.6) return greenM;
          if (d > 10.0) return goldM;
          // Center brass pin
          if (d < 1.15) return goldM;
          // Moving clock hands
          if (distSeg(lx, lz, 0, 0, hrX, hrZ) < 0.95) return handDark;
          if (distSeg(lx, lz, 0, 0, minX, minZ) < 0.72) return handDark;
          if (distSeg(lx, lz, 0, 0, secX, secZ) < 0.45) return secRed;
          // 12 crisp radial hour ticks (no text!)
          if (d > 7.6 && d < 9.5) {
            const ang = Math.atan2(lx, lz);
            const sector = ((ang / (Math.PI / 6)) + 12.5) % 1;
            const isCard = (Math.abs(lx) < 0.85 || Math.abs(lz) < 0.85);
            if (sector < 0.14 || sector > 0.86 || isCard) return handDark;
          }
          // Diagonal sweeping glass dial shine
          const gl = lx + lz * 0.65 - sheen;
          if (gl > -1.4 && gl < 1.4) return faceGlint;
          return faceWhite;
        }
        // Subtle brass waist band around drum side
        if (Math.abs(y) < 1.2) return goldM;
        return greenM;
      }, 6, 1),
      // Top gold finial crown
      makeZCyl(0, 0, 51.4, 53.0, 2.8, 1.8, goldM, 7, 0),
      makeEll(0, 0, 54.0, 2.1, 2.1, 2.1, goldM, 7, 1)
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
    // Crisp gold sparkle near bezel top
    if (t % 24 < 6) {
      const sx = Math.round(OX + K * (0 - 6.0)), sy = Math.round(OY + K * (3.0 - 52.0));
      if (sx > 3 && sy > 3 && sx < SIZ - 4 && sy < SIZ - 4) {
        buf[sy * SIZ + sx] = WHT;
        buf[sy * SIZ + sx - 1] = SPK_G; buf[sy * SIZ + sx + 1] = SPK_G;
        buf[(sy - 1) * SIZ + sx] = SPK_G; buf[(sy + 1) * SIZ + sx] = SPK_G;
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
return street_clock_pillar_iso;
},
function(){
const street_crosswalk_sign_iso = (() => {
  // 横断歩道標識　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 62, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [36, 24, 54], L = [255, 255, 255];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.24), mx(b, L, 0.54)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#21192e")), WHT = pk(rgb("#ffffff"));
  const SPK_C = pk(rgb("#b0e8ff"));

  function makeZCyl(xc, yc, z0, z1, r0, r1, mat, id, s) {
    return {
      k: 1, q: [xc, yc, z0, z1, r0, (r1 - r0) / (z1 - z0)],
      c: [xc, yc, (z0 + z1) * 0.5], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5),
      mat, id, s: s ? 1 : 0
    };
  }
  // Classic home-plate pentagon road sign facing +y (lower-left) with real 3D thickness!
  function makePentagonY(y0, y1, mat, pat, id) {
    const pts = [
      [-14.5, 22.0],
      [14.5, 22.0],
      [14.5, 40.5],
      [0.0, 52.5],
      [-14.5, 40.5]
    ];
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez); ex /= l; ez /= l;
      const a = ez, c = -ex;
      pl.push(a, 0, c, a * p[0] + c * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    return { k: 0, pl, c: [0, (y0 + y1) * 0.5, 37.2], r: 22.0, mat, pat, id, s: 1 };
  }

  const LX = -0.30, LY = 0.50, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const poleWhite = rm("#edf2f8", 0.46);
  const baseGray = rm("#96a4bc", 0.46);
  const signBlue = rm("#1d70e0", 0.46);
  const signRim = rm("#f2f6fc", 0.30);
  const signGlint = fl("#a6dcff");
  const pictoW = fl("#ffffff");

  function distSeg(px, pz, ax, az, bx, bz) {
    const abx = bx - ax, abz = bz - az;
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / (abx * abx + abz * abz || 1)));
    return Math.hypot(px - (ax + abx * t), pz - (az + abz * t));
  }

  function inPedestrian(x, z) {
    // Clean white walking person pictogram centered above crosswalk bars (no text!)
    if (Math.hypot(x - 0.5, z - 41.8) < 2.2) return true; // head
    if (distSeg(x, z, 0.2, 39.2, -0.5, 33.4) < 1.8) return true; // torso
    if (distSeg(x, z, 0.0, 38.0, 4.2, 34.4) < 1.15) return true; // front arm
    if (distSeg(x, z, 0.0, 38.0, -4.0, 34.8) < 1.15) return true; // back arm
    if (distSeg(x, z, -0.4, 33.4, 4.4, 28.0) < 1.35) return true; // front leg
    if (distSeg(x, z, -0.6, 33.4, -4.4, 28.2) < 1.35) return true; // back leg
    // White crosswalk zebra bars below feet
    if (z > 24.4 && z < 26.8 && Math.abs(x) < 10.2) {
      if (Math.abs(x + 6.4) < 2.0 || Math.abs(x) < 2.0 || Math.abs(x - 6.4) < 2.0) return true;
    }
    return false;
  }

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
    } else {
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
    }
    hs = s; hx = X0 + s; hy = Y0 + s; hz = s;
    return true;
  }

  function render(t) {
    // Diagonal gleaming light sweep across the blue pentagon face!
    const sweep = (t / NF) * 62 - 31;
    const prims = [
      // Round concrete/steel mounting pedestal base
      makeZCyl(0, 0, 0, 3.2, 10.6, 9.6, baseGray, 1, 1),
      makeZCyl(0, 0, 3.2, 5.2, 5.2, 4.4, poleWhite, 2, 0),
      // Clean white vertical sign pole
      makeZCyl(0, 0, 5.2, 23.0, 2.3, 2.3, poleWhite, 2, 1),
      // Thick pentagon crosswalk sign plate facing +y (lower-left)
      makePentagonY(-1.8, 1.8, signRim, (x, y, z, nx, ny) => {
        if (ny > 0.5) {
          // Outer crisp white sign border
          const roofZ = 50.2 - Math.abs(x) * 0.82;
          if (Math.abs(x) > 12.6 || z < 23.7 || z > roofZ) return signRim;
          // Pure white walking pictogram + zebra stripes
          if (inPedestrian(x, z)) return pictoW;
          // Sweeping diagonal bright reflection band
          const gl = x * 0.85 + (z - 36.0) * 0.72 - sweep;
          if (gl > -2.4 && gl < 2.2) return signGlint;
          return signBlue;
        }
        return signRim;
      }, 3)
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
    // Crisp corner sparkle as the light sweep crosses peak edge
    if (t >= 20 && t < 30) {
      const r = t >= 23 && t <= 26 ? 2 : 1;
      const sx = Math.round(OX + K * (10.5 - 1.8)), sy = Math.round(OY + K * (6.1 - 43.0));
      if (sx > 3 && sy > 3 && sx < SIZ - 4 && sy < SIZ - 4) {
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
return street_crosswalk_sign_iso;
},
function(){
const street_road_cone_iso = (() => {
  // 赤いカラーコーン　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 55, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [46, 18, 42], L = [255, 248, 228];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.24), mx(b, L, 0.54)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#261522")), WHT = pk(rgb("#ffffff"));
  const SPK_C = pk(rgb("#e8f8ff"));

  function makeBox(x0, y0, z0, x1, y1, z1, mat, pat, id, s) {
    return {
      k: 0,
      pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
      c: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
      r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeCone(xc, yc, z0, z1, r0, r1, mat, pat, id, s) {
    return {
      k: 1, q: [xc, yc, z0, z1, r0, (r1 - r0) / (z1 - z0)],
      c: [xc, yc, (z0 + z1) * 0.5], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5),
      mat, pat, id, s: s ? 1 : 0
    };
  }

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const coneRed = rm("#e8382e", 0.50);
  const baseDark = rm("#b2222c", 0.50);
  const holeDark = fl("#2a1622");
  const stripeWhite = rm("#edf2f8", 0.34);
  const stripeGlow = fl("#ffffff");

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
    }
    hs = s; hx = X0 + s; hy = Y0 + s; hz = s;
    return true;
  }

  function render(t) {
    const glintAng = ((t / NF) * Math.PI * 2) - 0.6;
    const prims = [
      // Heavy wide square red safety base plate
      makeBox(-17.8, -17.8, 0, 17.8, 17.8, 3.8, coneRed, (x, y, z, nx, ny, nz) => {
        if (z < 1.2) return baseDark;
        if (nz > 0.5 && Math.max(Math.abs(x), Math.abs(y)) > 15.8) return baseDark;
        return coneRed;
      }, 1, 1),
      // Molded inner collar ring where cone meets square base
      makeCone(0, 0, 3.8, 7.6, 15.0, 13.0, baseDark, null, 2, 0),
      // Tapered classic red traffic cone with two gleaming white reflective bands
      makeCone(0, 0, 6.2, 43.0, 13.4, 3.6, coneRed, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) {
          return Math.hypot(x, y) < 2.0 ? holeDark : coneRed;
        }
        // Two crisp reflective white stripes around cone body!
        if ((z > 16.0 && z < 23.0) || (z > 28.5 && z < 34.0)) {
          const ang = Math.atan2(y, x);
          const diff = Math.abs(Math.atan2(Math.sin(ang - glintAng), Math.cos(ang - glintAng)));
          if (diff < 0.42) return stripeGlow;
          return stripeWhite;
        }
        return coneRed;
      }, 3, 1)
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
    // Crisp reflective sparkles popping on the upper & lower white bands
    const s1 = t % 24;
    if (s1 < 7) {
      const r = s1 >= 2 && s1 <= 4 ? 3 : 2;
      const sx = Math.round(OX + K * (-4.8 - 6.0)), sy = Math.round(OY + K * (0.6 - 31.2));
      if (sx > 4 && sy > 4 && sx < SIZ - 5 && sy < SIZ - 5) {
        buf[sy * SIZ + sx] = WHT;
        for (let m = 1; m <= r; m++) {
          const cc = m === r ? SPK_C : WHT;
          buf[sy * SIZ + sx - m] = cc; buf[sy * SIZ + sx + m] = cc;
          buf[(sy - m) * SIZ + sx] = cc; buf[(sy + m) * SIZ + sx] = cc;
        }
      }
    }
    const s2 = (t + 12) % 24;
    if (s2 < 7) {
      const r = s2 >= 2 && s2 <= 4 ? 2 : 1;
      const sx = Math.round(OX + K * (3.5 - 8.2)), sy = Math.round(OY + K * (5.8 - 19.5));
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
return street_road_cone_iso;
},
function(){
const deco_party_balloon_iso = (() => {
  // 風船の束　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 62, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.52) {
    const b = rgb(h), D = [42, 20, 56], L = [255, 252, 238];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.25), mx(b, L, 0.62)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#23172c")), WHT = pk(rgb("#ffffff"));
  const STRING_C = pk(rgb("#f4f7fc"));
  const STRING_S = pk(rgb("#8e9ab6"));

  const redM = rm("#ed384c", 0.50);
  const yelM = rm("#ffcc2e", 0.46);
  const bluM = rm("#2d9cf5", 0.50);
  const knotR = rm("#bd2238", 0.45);
  const knotY = rm("#d4961a", 0.45);
  const knotB = rm("#1b6bb8", 0.45);
  const glossW = fl("#fffefe");

  const LX = -0.34, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  function makeEll(xc, yc, zc, rx, ry, rz, mat, pat, id, s) {
    return { k: 2, c: [xc, yc, zc], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id, s: s ? 1 : 0 };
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

  function isoPt(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }

  function drawString(x0, y0, z0, x1, y1, z1, sway) {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const bow = Math.sin(u * Math.PI) * sway;
      const x = x0 + (x1 - x0) * u + bow;
      const y = y0 + (y1 - y0) * u + bow * 0.3;
      const z = z0 + (z1 - z0) * u;
      const [sx, sy] = isoPt(x, y, z);
      if (sx > 2 && sy > 2 && sx < SIZ - 3 && sy < SIZ - 3) {
        const idx = sy * SIZ + sx;
        if (!buf[idx]) {
          buf[idx] = STRING_C;
          if (!buf[idx + 1]) buf[idx + 1] = STRING_S;
        }
      }
    }
  }

  function render(t) {
    const ph = (t / NF) * Math.PI * 2;
    // 3 buoyant balloons drifting gently in offset phases!
    const bData = [
      // Red balloon (center-top front)
      { x: -1.5 + Math.sin(ph) * 2.2, y: 2.0 + Math.cos(ph) * 1.1, z: 43.5 + Math.sin(ph * 2) * 2.3, rx: 10.2, ry: 10.2, rz: 12.2, m: redM, k: knotR, id: 1 },
      // Blue balloon (left)
      { x: -12.5 + Math.sin(ph + 2.1) * 2.4, y: 4.5 + Math.cos(ph + 2.1) * 1.0, z: 33.0 + Math.sin(ph + 1.0) * 2.6, rx: 9.8, ry: 9.8, rz: 11.6, m: bluM, k: knotB, id: 2 },
      // Yellow balloon (right)
      { x: 11.0 + Math.sin(ph + 4.2) * 2.4, y: -3.5 + Math.cos(ph + 4.2) * 1.1, z: 34.5 + Math.sin(ph + 3.2) * 2.4, rx: 9.8, ry: 9.8, rz: 11.6, m: yelM, k: knotY, id: 3 }
    ];

    const prims = [];
    for (const b of bData) {
      // Main plump glossy rubber balloon body with crisp white specular oval
      prims.push(makeEll(b.x, b.y, b.z, b.rx, b.ry, b.rz, b.m, (x, y, z) => {
        const dx = (x - b.x) / b.rx;
        const dy = (y - b.y) / b.ry;
        const dz = (z - b.z) / b.rz;
        // Glossy upper-left rubber reflection bean
        if (Math.hypot((dx + 0.42) * 1.4, (dy - 0.30) * 1.4, (dz - 0.36) * 0.9) < 0.34) return glossW;
        if (Math.hypot(dx + 0.25, dy - 0.56, dz - 0.05) < 0.16) return glossW;
        return b.m;
      }, b.id, 1));
      // Cute tiny tied rubber neck nozzle underneath each balloon
      prims.push(makeEll(b.x, b.y, b.z - b.rz - 1.2, 2.0, 2.0, 2.1, b.k, null, b.id, 0));
    }

    // Small gathered bow knot where all three white strings tie together
    const tieX = Math.sin(ph) * 0.7, tieY = 0.0, tieZ = 4.0;
    prims.push(makeEll(tieX, tieY, tieZ, 2.2, 2.2, 1.8, knotR, null, 4, 1));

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
    // Draw curving white strings gracefully behind/between balloon nozzles and bottom knot
    drawString(bData[0].x, bData[0].y, bData[0].z - bData[0].rz - 2.4, tieX, tieY, tieZ + 0.5, Math.sin(ph) * 2.1);
    drawString(bData[1].x, bData[1].y, bData[1].z - bData[1].rz - 2.4, tieX, tieY, tieZ + 0.5, -2.5 + Math.cos(ph) * 1.4);
    drawString(bData[2].x, bData[2].y, bData[2].z - bData[2].rz - 2.4, tieX, tieY, tieZ + 0.5, 2.5 + Math.sin(ph + 1.5) * 1.4);
    // Two little dangling string tails below knot
    drawString(tieX, tieY, tieZ - 1.0, tieX - 3.0 + Math.sin(ph * 2) * 1.2, tieY + 2.0, -2.0, -1.0);
    drawString(tieX, tieY, tieZ - 1.0, tieX + 2.8 + Math.cos(ph * 2) * 1.2, tieY - 1.0, -2.5, 1.0);

    for (let y = 1; y < SIZ - 1; y++) {
      const row = y * SIZ;
      for (let x = 1; x < SIZ - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - SIZ] || col[i + SIZ]) buf[i] = EDGE;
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
return deco_party_balloon_iso;
},
function(){
const deco_trophy_cup_iso = (() => {
  // 金メダルリボン　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 40, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [52, 22, 42], L = [255, 252, 210];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.28), mx(b, L, 0.62)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#281722")), WHT = pk(rgb("#ffffff"));
  const SPK_G = pk(rgb("#ffe86a"));

  function ryMat(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function makeYCylRot(xc, yc, zc, y0, y1, r, M, mat, pat, id, s) {
    return {
      k: 3, M, t: [xc, yc, zc], q: [0, y0, y1, 0, r],
      c: [xc, yc, zc], r: Math.hypot(r, (y1 - y0) * 0.5),
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeRibbonStrap(p0, p1, halfW, halfD, mat, pat, id) {
    const mx0 = (p0[0] + p1[0]) * 0.5, mz0 = (p0[2] + p1[2]) * 0.5;
    const dx = p1[0] - p0[0], dz = p1[2] - p0[2];
    const ang = Math.atan2(dx, dz);
    const len = Math.hypot(dx, dz) * 0.5;
    return {
      k: 0, M: ryMat(ang), t: [mx0, 0, mz0],
      pl: [1, 0, 0, halfW, -1, 0, 0, halfW, 0, 1, 0, halfD, 0, -1, 0, halfD, 0, 0, 1, len, 0, 0, -1, len],
      c: [mx0, 0, mz0], r: Math.hypot(halfW, halfD, len), mat, pat, id, s: 1
    };
  }

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const goldMain = rm("#f5be2e", 0.50);
  const goldDeep = rm("#c68018", 0.50);
  const goldBright = fl("#fff3a4");
  const ribRed = rm("#dc2c3c", 0.48);
  const ribGold = rm("#f7cc48", 0.35);

  // Crisp 5-point raised star test inside local medal face (x, z)
  function inStar(x, z, R, r) {
    const ang = Math.atan2(x, z);
    const sector = ((ang / (Math.PI * 2 / 5)) + 5.5) % 1;
    const off = Math.abs(sector - 0.5) * 2; // 0 at peak, 1 at valley
    const edgeR = R * (1 - off) + r * off;
    // Slight concave curve for crisp 5-point star silhouette
    const curve = Math.hypot(x, z);
    return curve < edgeR - Math.sin(off * Math.PI) * 1.1;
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
      for (let i = 0; i < 24; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const q = p.q, ux = ox - q[0], uz = oz - q[3], r = q[4];
      const A = dx * dx + dz * dz, B = ux * dx + uz * dz, C = ux * ux + uz * uz - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (q[1] - oy) / dy, yb = (q[2] - oy) / dy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        s = yb; hnx = 0; hny = dy > 0 ? 1 : -1; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb;
        hnx = (ux + s * dx) / r; hny = 0; hnz = (uz + s * dz) / r;
      }
    }
    hs = s;
    hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    const ph = (t / NF) * Math.PI * 2;
    // Gentle pendulum sway of the heavy gold medal hanging from the neck ribbon ring
    const swing = Math.sin(ph) * 0.14;
    const swX = Math.sin(swing) * 14.5;
    const swZ = 8.0 - Math.cos(swing) * 14.5;
    const sheen = (t % 24) / 24 * 34 - 17;
    const M = ryMat(swing);

    const prims = [
      // Red V-neck medal ribbon straps with gleaming golden trim stripes
      makeRibbonStrap([-16.5, 0, 26.5], [-1.5, 0, 10.5], 5.6, 1.5, ribRed, (x) => {
        if (Math.abs(Math.abs(x) - 4.0) < 0.8) return ribGold;
        return ribRed;
      }, 1),
      makeRibbonStrap([16.5, 0, 26.5], [1.5, 0, 10.5], 5.6, 1.5, ribRed, (x) => {
        if (Math.abs(Math.abs(x) - 4.0) < 0.8) return ribGold;
        return ribRed;
      }, 2),
      // Gold horizontal clasp bar gathering the bottom of the V ribbon
      makeRibbonStrap([-5.2, 0, 10.2], [5.2, 0, 10.2], 2.0, 2.2, goldMain, null, 3),
      // Small hanging loop connector ring
      makeYCylRot(swX * 0.25, 0, 7.6, -1.6, 1.6, 3.0, M, goldDeep, null, 4, 0),
      // Large gleaming solid gold coin medal swaying smoothly!
      makeYCylRot(swX, 0, swZ, -2.5, 2.5, 14.8, M, goldMain, (x, y, z, nx, ny) => {
        // Front engraved coin face (+y)
        if (ny > 0.5) {
          const d = Math.hypot(x, z);
          // Stepped rim bevel ring
          if (d > 12.6) return goldMain;
          if (d > 11.4) return goldDeep;
          // Raised center 5-point star with sweeping sheen shimmer!
          const gl = x + z * 0.6 - sheen;
          if (inStar(x, z, 9.6, 4.1)) {
            if (gl > -1.8 && gl < 1.8) return goldBright;
            return goldMain;
          }
          // Recessed inner matte gold medallion field
          if (gl > -1.2 && gl < 1.2) return goldBright;
          return goldDeep;
        }
        // Subtle reeded coin edge around cylinder thickness
        if (Math.floor(Math.atan2(x, z) * 14) % 2 === 0) return goldDeep;
        return goldMain;
      }, 5, 1)
    ];

    col.fill(0); dep.fill(-1e9); oid.fill(0); hd.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M0 = p.M, far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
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
          if (M0) {
            nx = M0[0] * hnx + M0[1] * hny + M0[2] * hnz;
            ny = M0[3] * hnx + M0[4] * hny + M0[5] * hnz;
            nz = M0[6] * hnx + M0[7] * hny + M0[8] * hnz;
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
    // Twinkling golden sparkles around medal edge
    const s1 = t % 24;
    if (s1 < 7) {
      const r = s1 >= 2 && s1 <= 4 ? 3 : 2;
      const sx = Math.round(OX + K * (swX - 12.5)), sy = Math.round(OY + K * (0 - (swZ + 7.5)));
      if (sx > 4 && sy > 4 && sx < SIZ - 5 && sy < SIZ - 5) {
        buf[sy * SIZ + sx] = WHT;
        for (let m = 1; m <= r; m++) {
          const cc = m === r ? SPK_G : WHT;
          buf[sy * SIZ + sx - m] = cc; buf[sy * SIZ + sx + m] = cc;
          buf[(sy - m) * SIZ + sx] = cc; buf[(sy + m) * SIZ + sx] = cc;
        }
      }
    }
    const s2 = (t + 12) % 24;
    if (s2 < 7) {
      const r = s2 >= 2 && s2 <= 4 ? 2 : 1;
      const sx = Math.round(OX + K * (swX + 10.5)), sy = Math.round(OY + K * (0 - (swZ - 8.5)));
      if (sx > 4 && sy > 4 && sx < SIZ - 5 && sy < SIZ - 5) {
        buf[sy * SIZ + sx] = WHT;
        for (let m = 1; m <= r; m++) {
          const cc = m === r ? SPK_G : WHT;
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
return deco_trophy_cup_iso;
},
function(){
const deco_gift_ribbon_box_iso = (() => {
  // 赤いギフト箱　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 54, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [48, 18, 42], L = [255, 248, 224];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.25), mx(b, L, 0.56)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#261522")), WHT = pk(rgb("#ffffff"));
  const SPK_G = pk(rgb("#ffea6e"));

  function makeBox(x0, y0, z0, x1, y1, z1, mat, pat, id, s) {
    return {
      k: 0,
      pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
      c: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
      r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
      mat, pat, id, s: s ? 1 : 0
    };
  }
  function makeEll(xc, yc, zc, rx, ry, rz, mat, pat, id, s) {
    return { k: 2, c: [xc, yc, zc], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id, s: s ? 1 : 0 };
  }

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const boxRed = rm("#dc2c3c", 0.50);
  const lidShade = rm("#9e1a2e", 0.50);
  const goldM = rm("#f7c234", 0.44);
  const goldRim = rm("#d48d1a", 0.46);
  const goldHi = fl("#fff4a8");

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

  function render(t) {
    // Cheerful little birthday bounce with secondary lid pop!
    let hop = 0, lidPop = 0;
    if (t >= 8 && t < 18) {
      const u = (t - 8) / 10;
      hop = Math.sin(u * Math.PI) * 5.2;
      lidPop = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 2.2;
    } else if (t >= 20 && t < 27) {
      const u = (t - 20) / 7;
      hop = Math.sin(u * Math.PI) * 2.4;
      lidPop = Math.sin(u * Math.PI) * 1.0;
    }
    const sheen = (t % 24) / 24 * 46 - 23;
    const ribPat = (x, y, z) => {
      const gl = (x + y * 0.6 + z * 0.4) - sheen;
      if (gl > -1.8 && gl < 1.8) return goldHi;
      return goldM;
    };

    const prims = [
      // Lower bright-red square gift box wrapped in cross golden ribbon
      makeBox(-14.5, -14.5, hop, 14.5, 14.5, 20.5 + hop, boxRed, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5 && (Math.abs(x) < 3.4 || Math.abs(y) < 3.4)) {
          if (Math.abs(x) > 2.6 && Math.abs(x) < 3.4 || Math.abs(y) > 2.6 && Math.abs(y) < 3.4) return goldRim;
          return ribPat(x, y, z);
        }
        // Subtle cast shadow under the overhanging lid
        if (z > 18.0 + hop && lidPop < 0.6) return lidShade;
        return boxRed;
      }, 1, 1),
      // Slightly wider overlapping gift lid that hops playfully!
      makeBox(-16.0, -16.0, 19.6 + hop + lidPop, 16.0, 16.0, 26.2 + hop + lidPop, boxRed, (x, y, z) => {
        if (Math.abs(x) < 3.6 || Math.abs(y) < 3.6) {
          if ((Math.abs(x) > 2.8 && Math.abs(x) < 3.6 && Math.abs(y) > 3.6) || (Math.abs(y) > 2.8 && Math.abs(y) < 3.6 && Math.abs(x) > 3.6)) return goldRim;
          return ribPat(x, y, z);
        }
        return boxRed;
      }, 2, 1),
      // Plush golden center knot on top of lid
      makeEll(0, 0, 28.0 + hop + lidPop, 3.8, 3.8, 2.8, goldM, ribPat, 3, 1),
      // Big sculpted double bow loops arcing outward symmetrically
      makeEll(-7.8, -1.8, 30.8 + hop + lidPop, 6.2, 3.6, 4.4, goldM, ribPat, 4, 1),
      makeEll(7.8, 1.8, 30.8 + hop + lidPop, 6.2, 3.6, 4.4, goldM, ribPat, 5, 1),
      // Inner fold shadow dimples inside bow loops
      makeEll(-7.2, 0.2, 30.2 + hop + lidPop, 2.6, 1.8, 1.6, goldRim, null, 4, 0),
      makeEll(7.2, 3.6, 30.2 + hop + lidPop, 2.6, 1.8, 1.6, goldRim, null, 5, 0),
      // Two fluttering golden ribbon tails draping slightly forward-left/right
      makeBox(-10.5, 2.0, 25.6 + hop + lidPop, -2.0, 5.2, 27.6 + hop + lidPop, goldM, ribPat, 6, 0),
      makeBox(2.0, -5.2, 25.6 + hop + lidPop, 10.5, -2.0, 27.6 + hop + lidPop, goldM, ribPat, 7, 0)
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
    // Twinkling golden stars beside bow
    const s1 = t % 24;
    if (s1 < 7) {
      const r = s1 >= 2 && s1 <= 4 ? 3 : 2;
      const sx = Math.round(OX + K * (-12.0)), sy = Math.round(OY + K * (0 - (38.0 + hop + lidPop)));
      if (sx > 4 && sy > 4 && sx < SIZ - 5 && sy < SIZ - 5) {
        buf[sy * SIZ + sx] = WHT;
        for (let m = 1; m <= r; m++) {
          const cc = m === r ? SPK_G : WHT;
          buf[sy * SIZ + sx - m] = cc; buf[sy * SIZ + sx + m] = cc;
          buf[(sy - m) * SIZ + sx] = cc; buf[(sy + m) * SIZ + sx] = cc;
        }
      }
    }
    const s2 = (t + 12) % 24;
    if (s2 < 6) {
      const r = s2 >= 2 && s2 <= 3 ? 2 : 1;
      const sx = Math.round(OX + K * (14.5)), sy = Math.round(OY + K * (0 - (34.0 + hop + lidPop)));
      if (sx > 4 && sy > 4 && sx < SIZ - 5 && sy < SIZ - 5) {
        buf[sy * SIZ + sx] = WHT;
        for (let m = 1; m <= r; m++) {
          const cc = m === r ? SPK_G : WHT;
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
return deco_gift_ribbon_box_iso;
},
function(){
const deco_photo_frame_iso = (() => {
  // 木の写真立て　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 56, K = 1.20;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [44, 22, 42], L = [255, 248, 220];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.24), mx(b, L, 0.54)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#251724")), WHT = pk(rgb("#ffffff"));
  const SPK_Y = pk(rgb("#fff08a"));

  function rxMat(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function makeBoxRot(xc, yc, zc, hx, hy, hz, M, mat, pat, id, s) {
    return {
      k: 0, M, t: [xc, yc, zc],
      pl: [1, 0, 0, hx, -1, 0, 0, hx, 0, 1, 0, hy, 0, -1, 0, hy, 0, 0, 1, hz, 0, 0, -1, hz],
      c: [xc, yc, zc], r: Math.hypot(hx, hy, hz), mat, pat, id, s: s ? 1 : 0
    };
  }

  const LX = -0.30, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const woodMain = rm("#cb8648", 0.48);
  const woodGrain = rm("#a4622e", 0.48);
  const woodInner = rm("#f2ca8e", 0.34);
  const backM = rm("#6b442a", 0.50);
  const skyTop = fl("#3f94ec");
  const skyBot = fl("#7ec8ff");
  const cloudW = fl("#f7fcff");
  const sunY = fl("#ffe254");
  const hillBack = fl("#3a9e52");
  const hillFront = fl("#58cc60");
  const pathC = fl("#f0dfaa");
  const glassSheen = fl("#ffffff");

  const FRAME_TILT = rxMat(0.24);
  const STAND_TILT = rxMat(-0.40);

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

  function render(t) {
    // Diagonal white glass sheen sliding smoothly across photo pane
    const sweep = (t / NF) * 60 - 30;
    const sheenOn = Math.abs(sweep) < 25;

    const framePat = (x, y, z) => {
      // Mitered corner diagonal seams on warm honey wood frame
      if (Math.abs(Math.abs(x) - Math.abs(z) * 1.18) < 0.7 && (Math.abs(x) > 12 || Math.abs(z) > 10)) return woodGrain;
      // Subtle horizontal/vertical wood grain
      const g = Math.sin(x * 0.4 + z * 1.3);
      if (g > 0.72) return woodGrain;
      return woodMain;
    };

    const prims = [
      // Rear wooden easel kickstand splayed backward behind frame!
      makeBoxRot(0, -6.8, 10.6, 3.8, 1.2, 10.6, STAND_TILT, backM, null, 1, 1),
      // Main wooden photo frame back board with recessed scenic picture facing +y
      makeBoxRot(0, 0, 18.0, 18.0, 2.0, 15.2, FRAME_TILT, woodMain, (x, y, z, nx, ny) => {
        if (ny < -0.5) return backM;
        if (ny > 0.5) {
          // Recessed inner mat bevel rim
          if (Math.abs(x) < 13.8 && Math.abs(z) < 11.2) {
            if (Math.abs(x) > 12.5 || Math.abs(z) > 10.0) return woodInner;
            // Moving glass diagonal reflection shine
            const gl = x + z * 0.85 - sweep;
            if (sheenOn && gl > -2.0 && gl < 1.6) return glassSheen;
            // Scenic miniature landscape photo: blue sky, cloud, sun, green rolling hills, winding path
            const h1 = -1.6 + Math.sin((x + 4.0) * 0.22) * 3.0;
            const h2 = -4.2 + Math.cos((x - 5.0) * 0.26) * 2.2;
            if (z < h2) {
              // Winding cream footpath on front hill
              const px = -1.5 + Math.sin(z * 0.45) * 3.0;
              if (Math.abs(x - px) < 0.8 + (-4 - z) * 0.25) return pathC;
              return hillFront;
            }
            if (z < h1) return hillBack;
            // Warm yellow sun
            if (Math.hypot(x - 6.8, z - 5.5) < 2.6) return sunY;
            // Fluffy white cloud
            if (Math.hypot(x + 5.8, z - 5.2) < 2.4 || Math.hypot(x + 3.2, z - 4.8) < 2.0 || Math.hypot(x + 8.0, z - 4.4) < 1.7) return cloudW;
            return z > 3.5 ? skyTop : skyBot;
          }
          return framePat(x, y, z);
        }
        return woodMain;
      }, 2, 1),
      // Raised outer wooden frame molding lip aligned precisely in tilted frame coordinates!
      makeBoxRot(0, -0.95, 31.15, 18.2, 0.9, 2.2, FRAME_TILT, woodMain, framePat, 2, 0),
      makeBoxRot(0, 5.23, 5.89, 18.2, 0.9, 2.2, FRAME_TILT, woodMain, framePat, 2, 0),
      makeBoxRot(-15.9, 2.14, 18.52, 2.2, 0.9, 13.4, FRAME_TILT, woodMain, framePat, 2, 0),
      makeBoxRot(15.9, 2.14, 18.52, 2.2, 0.9, 13.4, FRAME_TILT, woodMain, framePat, 2, 0)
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
    // Crisp sparkle on upper-right frame corner when glass sheen completes
    if (t >= 26 && t <= 35) {
      const r = t >= 29 && t <= 32 ? 2 : 1;
      const sx = Math.round(OX + K * (14.5 - 3.0)), sy = Math.round(OY + K * (7.2 - 31.0));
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
return deco_photo_frame_iso;
},
function(){
const deco_wall_wreath_iso = (() => {
  // 緑のドアリース　12fps・48コマ（アイソメトリック立体）
  const SIZ = 80, NF = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SIZ;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(SIZ, SIZ);
  const out = new Uint32Array(img.data.buffer);
  const N = SIZ * SIZ;
  const col = new Uint32Array(N), lin = new Uint32Array(N), buf = new Uint32Array(N);
  const dep = new Float32Array(N), oid = new Int16Array(N), hd = new Uint8Array(N);
  const OX = 40, OY = 43, K = 1.20;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pk(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mx(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rm(h, dk = 0.5) {
    const b = rgb(h), D = [22, 18, 38], L = [245, 255, 224];
    return [mx(b, D, dk), mx(b, D, dk * 0.45), b, mx(b, L, 0.24), mx(b, L, 0.54)].map(pk);
  }
  function fl(h) { const c = pk(rgb(h)); return [c, c, c, c, c]; }
  const EDGE = pk(rgb("#1b1724")), WHT = pk(rgb("#ffffff"));
  const SPK_G = pk(rgb("#ffe870"));

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const firDark = rm("#1d5830", 0.50);
  const firMid = rm("#2d8442", 0.48);
  const firLight = rm("#54ba58", 0.40);
  const ribRed = rm("#e02c3c", 0.48);
  const berryRed = rm("#f23842", 0.42);
  const berryHi = fl("#ffffff");
  const goldBead = rm("#f7cd42", 0.35);

  function makeEll(xc, yc, zc, rx, ry, rz, mat, pat, id, s) {
    return { k: 2, c: [xc, yc, zc], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id, s: s ? 1 : 0 };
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

  // Precomputed wreath ring foliage cluster positions in the upright X-Z plane (true 3D iso ring!)
  const ringClusters = [];
  const N_LEAF = 20;
  for (let i = 0; i < N_LEAF; i++) {
    const a = (i / N_LEAF) * Math.PI * 2;
    const wob = (i % 2 === 0 ? 0.9 : -0.9);
    const R = 16.5 + wob * 0.7;
    ringClusters.push([Math.cos(a) * R, (i % 3 - 1) * 0.7, Math.sin(a) * R, 5.4 + (i % 2) * 0.8, i % 3]);
  }
  const berryGroups = [0.2, 1.05, 2.1, 3.0, 3.9, 4.9, 5.75];

  function render(t) {
    const ph = (t / NF) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.1;

    const prims = [];
    // 1. Lush layered evergreen fir wreath ring (3 depth/shade tones for rich needle volume!)
    for (let i = 0; i < ringClusters.length; i++) {
      const [cx0, cy0, cz0, rad, tone] = ringClusters[i];
      const mat = tone === 0 ? firDark : (tone === 1 ? firMid : firLight);
      prims.push(makeEll(cx0, cy0, cz0, rad, 4.4, rad, mat, null, 1, 1));
    }

    // 2. Clusters of glossy bright-red holly berries + little gold beads alternating around ring
    for (let g = 0; g < berryGroups.length; g++) {
      const a = berryGroups[g];
      const bx = Math.cos(a) * 16.5, bz = Math.sin(a) * 16.5;
      const lit = ((t + g * 7) % 24) < 8;
      const pat = (x, y, z) => {
        if (lit && z > bz + 0.5 && x < bx + 0.2) return berryHi;
        return berryRed;
      };
      prims.push(makeEll(bx - 1.5, 4.3, bz + 1.0, 2.1, 2.1, 2.1, berryRed, pat, 2, 1));
      prims.push(makeEll(bx + 1.5, 4.3, bz + 0.4, 2.0, 2.0, 2.0, berryRed, pat, 2, 1));
      prims.push(makeEll(bx + 0.0, 4.6, bz - 1.6, 2.0, 2.0, 2.0, berryRed, pat, 2, 1));
      // Gold accent bead nestled beside every other berry cluster
      if (g % 2 === 0) {
        const ga = a + 0.42;
        prims.push(makeEll(Math.cos(ga) * 17.5, 4.5, Math.sin(ga) * 17.5, 1.8, 1.8, 1.8, goldBead, null, 3, 1));
      }
    }

    // 3. Big classic crimson bow mounted atop the wreath (with gently swaying ribbon tails!)
    prims.push(makeEll(0, 5.2, 17.8, 3.2, 2.8, 2.8, ribRed, null, 4, 1));
    prims.push(makeEll(-6.8, 4.6, 19.2, 5.6, 2.8, 4.0, ribRed, null, 5, 1));
    prims.push(makeEll(6.8, 4.6, 19.2, 5.6, 2.8, 4.0, ribRed, null, 6, 1));
    // Swaying left & right ribbon tails dangling down over the top hole of the wreath
    for (let s = 1; s <= 4; s++) {
      const u = s / 4;
      prims.push(makeEll(-3.2 - u * 2.8 + sway * u, 5.2, 16.5 - u * 9.5, 2.0, 1.3, 2.2, ribRed, null, 7, 1));
      prims.push(makeEll(3.2 + u * 2.8 + sway * u, 5.2, 16.5 - u * 9.5, 2.0, 1.3, 2.2, ribRed, null, 8, 1));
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
    // Twinkling festive golden sparkle near berries
    const sp = t % 24;
    if (sp < 7) {
      const r = sp >= 2 && sp <= 4 ? 2 : 1;
      const sx = Math.round(OX + K * (-16.5 - 4.0)), sy = Math.round(OY + K * (-10.0 + 3.0));
      if (sx > 3 && sy > 3 && sx < SIZ - 4 && sy < SIZ - 4) {
        buf[sy * SIZ + sx] = WHT;
        for (let m = 1; m <= r; m++) {
          const cc = m === r ? SPK_G : WHT;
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
return deco_wall_wreath_iso;
}
]);
