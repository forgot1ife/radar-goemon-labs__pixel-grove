window.pixelBatch("9481-iso",[
function(){
const tool_wooden_barrel_iso = (() => {
  const S = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const oid = new Uint8Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const SEAM = hx("#33160d");
  const OAK = ["#442012", "#69321a", "#944c25", "#bd6d34", "#df964d", "#f5c176"].map(hx);
  const OAK_DK = ["#381a0f", "#582815", "#7d3e1e", "#a15828", "#c27a3b", "#de9f57"].map(hx);
  const IRON = ["#171622", "#262839", "#3c4259", "#5d6785", "#94a4c2", "#dfe8f9"].map(hx);
  const BUNG = ["#4a2312", "#783f1f", "#b36f38", "#e0a564", "#f7d196"].map(hx);

  const rLUT = new Float32Array(82);
  for (let i = 0; i <= 81; i++) {
    const z = -20 + i * 0.5;
    const u = (z + 20) * 0.025;
    rLUT[i] = (u <= 0 || u >= 1) ? 15.8 : 15.8 + 4.9 * Math.sin(u * Math.PI);
  }
  function barrelRadius(z) {
    if (z <= -20 || z >= 20) return 15.8;
    return rLUT[((z + 20) * 2) | 0];
  }

  function rotMat(ay, ax) {
    const cy = Math.cos(ay), sy = Math.sin(ay);
    const cx = Math.cos(ax), sx = Math.sin(ax);
    return [cy, sy * sx, sy * cx, 0, cx, -sx, -sy, cy * sx, cy * cx];
  }

  let curPart = 0, hoopIdx = -1;
  function sdf(x, y, z) {
    const r = Math.sqrt(x * x + y * y);
    const br = barrelRadius(z);
    let d = Math.max(r - br, Math.abs(z) - 20.0);
    if (z > 17.5 && r < br - 2.3) d = Math.max(d, z - 17.8);
    curPart = 1;
    hoopIdx = -1;

    const hd0 = Math.max(r - 19.65, Math.abs(z - 10.0) - 2.75);
    if (hd0 < d) { d = hd0; curPart = 2; hoopIdx = 0; }
    const hd1 = Math.max(r - 19.72, Math.abs(z + 9.8) - 2.75);
    if (hd1 < d) { d = hd1; curPart = 2; hoopIdx = 1; }

    if (y > 12.0) {
      const bx = x - 1.5, bz = z - 0.2;
      const bd = Math.max(Math.sqrt(bx * bx + bz * bz) - 2.85, y - (br + 1.15), (br - 2.0) - y);
      if (bd < d) { d = bd; curPart = 3; }
    }
    if (z > 14.5) {
      const lx = x + 4.5, ly = y + 3.0;
      const ld = Math.max(Math.sqrt(lx * lx + ly * ly) - 2.05, z - 18.8, 16.5 - z);
      if (ld < d) { d = ld; curPart = 4; }
    }
    return d;
  }

  function spark(x, y, r, col) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : WHITE;
      if (x - k > 1) out[y * S + (x - k)] = c;
      if (x + k < S - 2) out[y * S + (x + k)] = c;
      if (y - k > 1) out[(y - k) * S + x] = c;
      if (y + k < S - 2) out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.085;
    const bounce = Math.abs(Math.sin(ph * 2)) * 2.2;
    const shineAng = -1.2 + (t / N) * (Math.PI * 2);

    const OX = 40, OY = 41 - bounce;
    const M = rotMat(tilt * 0.9, -tilt * 0.45);
    const pivZ = -20.0;
    const dx = M[0] + M[3] + M[6];
    const dy = M[1] + M[4] + M[7];
    const dz = M[2] + M[5] + M[8];
    const A = dx * dx + dy * dy;

    buf.fill(0);
    oid.fill(0);
    out.fill(0);

    const yMin = Math.max(6, Math.floor(8 - bounce));
    const yMax = Math.min(S - 6, Math.ceil(74 - bounce));
    for (let sy = yMin; sy <= yMax; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 10; sx < 70; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        const Z0 = -pivZ;
        const ox = M[0] * X0 + M[3] * Y0 + M[6] * Z0;
        const oy = M[1] * X0 + M[4] * Y0 + M[7] * Z0;
        const oz = M[2] * X0 + M[5] * Y0 + M[8] * Z0 + pivZ;

        let t0 = (-20.6 - oz) / dz, t1 = (21.2 - oz) / dz;
        if (t0 > t1) { const w = t0; t0 = t1; t1 = w; }
        const B = ox * dx + oy * dy;
        const C = ox * ox + oy * oy - 484.0;
        const D = B * B - A * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        const lo = Math.max(t0, (-B - sq) / A);
        const hi = Math.min(t1, (-B + sq) / A);
        if (hi < lo) continue;

        let tt = hi, hit = false;
        for (let i = 0; i < 10; i++) {
          const f = sdf(ox + tt * dx, oy + tt * dy, oz + tt * dz);
          if (f <= 0.16) { hit = true; break; }
          tt -= Math.max(0.95, f * 0.9);
          if (tt < lo) break;
        }
        if (!hit) continue;

        const px = ox + tt * dx, py = oy + tt * dy, pz = oz + tt * dz;
        const f0 = sdf(px, py, pz);
        const part = curPart, hiIdx = hoopIdx;
        const e = 0.35;
        const lnx = sdf(px + e, py, pz) - f0;
        const lny = sdf(px, py + e, pz) - f0;
        const lnz = sdf(px, py, pz + e) - f0;
        const nl = Math.sqrt(lnx * lnx + lny * lny + lnz * lnz) || 1;
        const inx = lnx / nl, iny = lny / nl, inz = lnz / nl;
        const wnx = M[0] * inx + M[1] * iny + M[2] * inz;
        const wny = M[3] * inx + M[4] * iny + M[5] * inz;
        const wnz = M[6] * inx + M[7] * iny + M[8] * inz;
        const l = Math.max(0, Math.min(1, (wnx * -0.28 + wny * 0.52 + wnz * 0.81 + 0.45) / 1.38));

        const r = Math.hypot(px, py);
        const ang = Math.atan2(py, px);
        let col = OAK[0];

        if (part === 2) {
          let si = Math.max(0, Math.min(5, Math.floor(l * 6)) - 1);
          const hz = hiIdx === 0 ? 10.0 : -9.8;
          if (pz > hz + 1.8) si = Math.min(4, si + 1);
          else if (pz < hz - 1.8 && si > 0) si--;
          const da = Math.abs(Math.atan2(Math.sin(ang - shineAng), Math.cos(ang - shineAng)));
          if (da < 0.22) si = 5;
          else if (da < 0.42 && si < 4) si = 4;
          else if (da < 0.62 && si < 3) si = 3;
          const segAng = ((ang + Math.PI) / (Math.PI * 2)) * 10;
          if (Math.abs(segAng - Math.floor(segAng) - 0.5) < 0.14 && Math.abs(pz - hz) < 1.15) {
            si = da < 0.45 ? 5 : (pz > hz ? 4 : 1);
          }
          col = IRON[si];
        } else if (part === 3 || part === 4) {
          const bi = Math.min(4, Math.floor(l * 5));
          col = BUNG[part === 3 && r > barrelRadius(pz) + 0.55 ? Math.min(4, bi + 1) : bi];
        } else if (pz > 16.2 && r < barrelRadius(pz) - 2.3) {
          const plank = (px + 20) / 5.8;
          const pi = Math.floor(plank);
          if (plank - pi < 0.13 || (r > barrelRadius(pz) - 3.2 && py < 2)) col = SEAM;
          else col = OAK[Math.max(1, Math.min(5, Math.floor(l * 6) + ((pi & 1) === 0 ? 0 : -1)))];
        } else if (pz > 18.6) {
          col = OAK[Math.min(5, Math.floor(l * 6) + (wnz > 0.5 ? 1 : 0))];
        } else {
          const sNorm = ((ang + Math.PI) / (Math.PI * 2)) * 12;
          const sIdx = Math.floor(sNorm);
          const sFrac = sNorm - sIdx;
          const ramp = (sIdx % 3 === 0) ? OAK_DK : OAK;
          let oi = Math.min(5, Math.floor(l * 6));
          const shadow = (pz > 5.8 && pz <= 7.4) || (pz > -14.0 && pz <= -12.4);
          if (sFrac < 0.085 || sFrac > 0.915 || shadow) col = SEAM;
          else {
            if (sFrac < 0.17 && iny > -0.2 && oi < 5) oi++;
            const gh = (sIdx * 17 + Math.floor((pz + 25) * 0.6) * 13 + Math.floor(sFrac * 5) * 7) & 15;
            if (gh === 0 && oi > 0) oi--;
            else if (gh === 9 && oi < 5 && iny > 0.3) oi++;
            if (pz < -18.2 && oi > 0) oi--;
            col = ramp[oi];
          }
        }
        const idx = sy * S + sx;
        buf[idx] = col;
        oid[idx] = part;
      }
    }

    for (let y = yMin; y <= yMax; y++) {
      for (let x = 9; x < 72; x++) {
        const i = y * S + x;
        if (!buf[i]) continue;
        let c = buf[i];
        if (oid[i] === 1 && (oid[i - 1] === 2 || oid[i + 1] === 2 || oid[i - S] === 2 || oid[i + S] === 2)) c = IRON[0];
        out[i] = c;
      }
    }
    for (let y = yMin - 1; y <= yMax + 1; y++) {
      for (let x = 8; x < 73; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (t >= 6 && t <= 12) spark(27, 29 - bounce, [0, 1, 2, 3, 2, 1, 0][t - 6], IRON[5]);
    if (t >= 20 && t <= 26) spark(50, 50 - bounce, [0, 1, 2, 3, 2, 1, 0][t - 20], IRON[5]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wooden_barrel_iso;
},
function(){
const tool_wooden_crate_iso = (() => {
  const S = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const oid = new Uint8Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const SEAM = hx("#33180f");
  const WHITE = hx("#ffffff");
  const GLOW = hx("#fff4c4");
  const TOP = ["#8f4b23", "#b86832", "#d88a45", "#edac5e", "#fbd28c"].map(hx);
  const LFT = ["#562916", "#7c3d1d", "#a6592a", "#c87539", "#e69c52"].map(hx);
  const RGT = ["#381b11", "#4f2717", "#6e381d", "#8d4d27", "#ab6635"].map(hx);
  const NAIL = ["#1d1c29", "#4b5169", "#9ba9c7", "#eef4ff"].map(hx);

  function sampleFaceWood(u, v, faceIdx, sweep, nailShine) {
    // u, v in [-1, 1] across the crate face
    const au = Math.abs(u), av = Math.abs(v);
    const pal = faceIdx === 0 ? TOP : faceIdx === 1 ? LFT : RGT;
    const isRail = au > 0.68 || av > 0.68;
    const isInnerEdge = (au > 0.62 && au <= 0.68) || (av > 0.62 && av <= 0.68);
    // Corner iron rivets on the 4 corners of the frame
    if (au > 0.78 && av > 0.78) {
      const nu = Math.abs(au - 0.85), nv = Math.abs(av - 0.85);
      if (nu < 0.08 && nv < 0.08) {
        if (nu + nv < 0.06 && nailShine) return WHITE;
        return (u < 0 ? 1 : 0) + (v < 0 ? 1 : 0) > 1 ? NAIL[2] : (nu > 0.05 || nv > 0.05 ? NAIL[0] : NAIL[1]);
      }
    }

    // Specular corner shine wave traveling over the top & front rails
    const shineD = Math.abs((faceIdx === 0 ? u + v * 0.45 : faceIdx === 1 ? u - v * 0.35 : -v + u * 0.3) - sweep);

    if (isRail) {
      let idx = 2;
      if (faceIdx === 0) {
        idx = (v < -0.68 || u < -0.68) ? 3 : 2;
        if (av > 0.90 || au > 0.90) idx = (u + v > 0.4) ? 1 : 4;
      } else if (faceIdx === 1) {
        idx = v > 0.68 ? 4 : v < -0.68 ? 1 : u < -0.68 ? 3 : 2;
      } else {
        idx = v > 0.68 ? 3 : v < -0.68 ? 0 : u < -0.68 ? 3 : 1;
      }
      if (isRail && ((Math.floor((u + v) * 9) & 15) === 0) && idx > 0) idx--;
      if (shineD < 0.14 && (av > 0.85 || au > 0.85)) return WHITE;
      if (shineD < 0.28 && (av > 0.78 || au > 0.78)) return GLOW;
      return pal[Math.max(0, Math.min(4, idx))];
    }

    if (isInnerEdge) return SEAM;

    // Diagonal cross brace across the recessed inner panel (two sides & lid!)
    const diag = faceIdx === 2 ? Math.abs(u + v) : Math.abs(u - v);
    const diagEdge = diag < 0.26;
    if (diagEdge) {
      if (diag > 0.205) return SEAM;
      let bi = faceIdx === 0 ? 3 : faceIdx === 1 ? 3 : 2;
      if ((faceIdx === 2 ? u + v : u - v) < -0.08) bi = Math.min(4, bi + 1);
      if ((faceIdx === 2 ? u + v : u - v) > 0.10) bi = Math.max(0, bi - 1);
      if (shineD < 0.18 && faceIdx < 2) return GLOW;
      return pal[bi];
    }
    // Thin drop shadow directly under diagonal brace
    const under = faceIdx === 2 ? (u + v > 0.26 && u + v < 0.34) : (u - v > 0.26 && u - v < 0.34);
    if (under) return SEAM;

    // Recessed horizontal plank slats
    const pCoord = ((faceIdx === 0 ? v : v) + 0.62) * 3.2;
    const pIdx = Math.floor(pCoord);
    const pFrac = pCoord - pIdx;
    if (pFrac < 0.16 && pIdx > 0) return SEAM;
    let idx = (pIdx & 1) === 0 ? 2 : 1;
    if (faceIdx === 0) idx += 0;
    if (u < -0.15) idx = Math.min(3, idx + 1);
    if (v < -0.25 && faceIdx !== 0) idx = Math.max(0, idx - 1);
    const g = (Math.floor((u + 2) * 14) * 7 + pIdx * 11) & 15;
    if (g === 0 && idx > 0) idx--;
    return pal[Math.max(0, Math.min(4, idx))];
  }

  function intersectBox(ox, oy, oz, dx, dy, dz, hx_, hy_, hz_) {
    const mins = [-hx_, -hy_, -hz_];
    const maxs = [hx_, hy_, hz_];
    const orig = [ox, oy, oz];
    const dir = [dx, dy, dz];
    let lo = -1e9, hi = 1e9, hitAxis = -1;
    for (let a = 0; a < 3; a++) {
      if (Math.abs(dir[a]) < 1e-8) {
        if (orig[a] < mins[a] || orig[a] > maxs[a]) return null;
      } else {
        const t1 = (mins[a] - orig[a]) / dir[a];
        const t2 = (maxs[a] - orig[a]) / dir[a];
        const far = Math.max(t1, t2);
        const near = Math.min(t1, t2);
        if (far < hi) { hi = far; hitAxis = a; }
        if (near > lo) lo = near;
        if (hi < lo) return null;
      }
    }
    return { t: hi, axis: hitAxis, p: [ox + hi * dx, oy + hi * dy, oz + hi * dz] };
  }

  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GLOW : WHITE;
      out[y * S + (x - k)] = c;
      out[y * S + (x + k)] = c;
      out[(y - k) * S + x] = c;
      out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    // Playful bounce + subtle landing squash
    let lift = 0, sq = 0;
    if (t >= 3 && t < 7) { lift = -1.2; sq = 0.7; }
    else if (t >= 7 && t < 12) { lift = 2.8; sq = -0.7; }
    else if (t >= 12 && t < 16) { lift = 4.2; sq = -0.9; }
    else if (t >= 16 && t < 20) { lift = 1.6; sq = -0.2; }
    else if (t >= 20 && t < 24) { lift = -1.0; sq = 0.6; }

    const hw = 15.2 + sq;
    const hh = 15.2 - sq * 0.9;
    const OX = 40, OY = 41 - lift;
    const sweep = -1.6 + (t / N) * 3.4;
    const nailShine = t >= 12 && t <= 19;

    buf.fill(0);
    oid.fill(0);
    out.fill(0);

    // Subtle rotation gives crisp lively angle while remaining pure 2:1 iso
    const tilt = Math.sin((t / N) * Math.PI * 2) * 0.04;
    const cT = Math.cos(tilt), sT = Math.sin(tilt);

    for (let sy = 4; sy < S - 4; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 4; sx < S - 4; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        // Tiny Z-axis rock around center
        const ox = cT * X0 + sT * Y0;
        const oy = -sT * X0 + cT * Y0;
        const dx = cT + sT;
        const dy = -sT + cT;

        const hit = intersectBox(ox, oy, 0, dx, dy, 1, hw, hw, hh);
        if (!hit) continue;

        const [px, py, pz] = hit.p;
        const idx = sy * S + sx;
        let faceIdx = 0, u = 0, v = 0;
        if (hit.axis === 2) {
          faceIdx = 0;
          u = px / hw;
          v = py / hw;
        } else if (hit.axis === 1) {
          faceIdx = 1;
          u = px / hw;
          v = pz / hh;
        } else {
          faceIdx = 2;
          u = -py / hw;
          v = pz / hh;
        }

        // Crisp dark crease right along the 3 major cube corner edges
        let col = sampleFaceWood(u, v, faceIdx, sweep, nailShine);
        if (faceIdx === 0 && (u > 0.94 || v > 0.94)) {
          if (Math.abs((faceIdx === 0 ? u : 0) - sweep) < 0.22) col = WHITE;
          else col = TOP[4];
        } else if (faceIdx === 1 && v > 0.93) {
          col = LFT[4];
        } else if (faceIdx === 1 && u > 0.93) {
          col = Math.abs(v - sweep) < 0.16 ? GLOW : SEAM;
        } else if (faceIdx === 2 && u < -0.93) {
          col = SEAM;
        }

        buf[idx] = col;
        oid[idx] = faceIdx + 1;
      }
    }

    out.set(buf);
    // Crisp dark plum outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) out[i] = OUT;
      }
    }

    // Sparkles on front-center and upper-left corners
    if (t >= 11 && t <= 19) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0][t - 11];
      spark(OX, OY - hh + Math.round(hw), r);
    }
    if (t >= 2 && t <= 9) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][t - 2];
      if (r > 0) spark(OX - Math.round(hw), OY - hh, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wooden_crate_iso;
},
function(){
const tool_fishing_rod_wood_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const CORK = ["#6e4226", "#a86d3d", "#d4995c", "#f2c88b"].map(hx);
  const ROD = ["#4d2211", "#7d3819", "#ad5626", "#d97e3b", "#f5b162"].map(hx);
  const WRAP = ["#70192b", "#bd2a38", "#f25454"].map(hx);
  const BLUE = ["#102c63", "#1952ad", "#2c82e0", "#5bb5ff", "#a8ddff"].map(hx);
  const STEEL = ["#36415c", "#657599", "#a2b3d1", "#dce6f7", "#ffffff"].map(hx);
  const RED = ["#701324", "#b01e2f", "#e6353a", "#ff6864", "#ffb3ac"].map(hx);
  const WHT = ["#9aa8c4", "#d6dff0", "#f6f8ff", "#ffffff"].map(hx);
  const LINE = hx("#eef6ff");
  const LINE_SH = hx("#405675");
  const RIP = hx("#6edbff");
  const RIP_W = hx("#e3fbff");
  const YEL = hx("#ffd94a");
  const GOLD = hx("#f5a623");

  const OX = 40, OY = 41;
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }

  function plot(x, y, d, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; buf[i] = c; }
  }

  function sphere3D(cx, cy, cz, r, shader) {
    const [sx, sy, baseD] = proj(cx, cy, cz);
    const rr = r * 1.1;
    const y0 = Math.max(4, Math.floor(sy - rr)), y1 = Math.min(S - 5, Math.ceil(sy + rr));
    const x0 = Math.max(4, Math.floor(sx - rr)), x1 = Math.min(S - 5, Math.ceil(sx + rr));
    const invS2 = 0.70710678, invS6 = 0.40824829, invS3 = 0.57735027;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - sx, dy = y - sy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const dz = Math.sqrt(r * r - d2);
        const ux = dx / r, uy = dy / r, uz = dz / r;
        const nx = ux * invS2 + uy * invS6 + uz * invS3;
        const ny = -ux * invS2 + uy * invS6 + uz * invS3;
        const nz = -uy * 2 * invS6 + uz * invS3;
        const c = shader(nx, ny, nz, ux, uy);
        if (c) plot(x, y, baseD + dz * 1.732, c);
      }
    }
  }

  function lightVal(nx, ny, nz) {
    return Math.max(0, Math.min(1, (nx * -0.3 + ny * 0.52 + nz * 0.8 + 0.35) / 1.32));
  }

  function line3D(a, b, cMain, cBack) {
    const p0 = proj(a[0], a[1], a[2]), p1 = proj(b[0], b[1], b[2]);
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(p1[0] - p0[0]), Math.abs(p1[1] - p0[1]))));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = Math.round(p0[0] + (p1[0] - p0[0]) * u);
      const sy = Math.round(p0[1] + (p1[1] - p0[1]) * u);
      const dd = p0[2] + (p1[2] - p0[2]) * u;
      if (sx < 4 || sy < 4 || sx >= S - 4 || sy >= S - 4) continue;
      const idx = sy * S + sx;
      if (!buf[idx]) {
        out[idx] = cMain;
        if (cBack && sx + 1 < S - 3 && !buf[idx + 1] && !out[idx + 1]) out[idx + 1] = cBack;
      } else if (dd > dep[idx] + 2) {
        out[idx] = cMain;
      }
    }
  }

  function rodPoint(u, bend, sway) {
    const p0 = [-16.5, 11.0, -17.0];
    const p1 = [-4.5, -1.5, 22.0 - bend * 1.0];
    const p2 = [14.5 + sway * 0.35, -9.5 - sway * 0.25, 16.0 - bend * 2.1];
    const m = 1 - u;
    return [
      m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0],
      m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1],
      m * m * p0[2] + 2 * m * u * p1[2] + u * u * p2[2]
    ];
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.fill(0);
    dep.fill(-1e9);
    out.fill(0);

    let dip = 0, ripple = 0;
    const sway = Math.sin(ph) * 1.1;
    if (t >= 9 && t < 13) { dip = [1, 3.0, 4.6, 3.4][t - 9]; ripple = 1; }
    else if (t >= 13 && t < 17) { dip = [1.6, -0.5, -1.1, 0][t - 13]; ripple = 2; }
    else if (t >= 20 && t < 24) { dip = [1.5, 3.4, 2.4, 0.9][t - 20]; ripple = 1; }
    else if (t >= 24 && t < 28) { dip = [-0.7, 0.2, 0.7, 0][t - 24]; ripple = 2; }
    else dip = Math.sin(ph * 2) * 0.8;

    const bend = 0.7 + dip * 0.85;

    const pStart = rodPoint(0, bend, sway);
    sphere3D(pStart[0] - 0.5, pStart[1] + 0.5, pStart[2] - 0.8, 3.1, (nx, ny, nz) => {
      const l = lightVal(nx, ny, nz);
      return l > 0.72 ? STEEL[4] : l > 0.42 ? GOLD : l > 0.2 ? STEEL[1] : STEEL[0];
    });

    for (let i = 0; i <= 96; i++) {
      const u = i / 96;
      const [x, y, z] = rodPoint(u, bend, sway);
      const r = u < 0.23 ? 3.1 : 2.8 - u * 1.55;
      sphere3D(x, y, z, r, (nx, ny, nz) => {
        const l = lightVal(nx, ny, nz);
        if (u < 0.23) {
          const speck = ((Math.floor(u * 40) * 13 + Math.round(nx * 5) * 7) & 7) === 0;
          return speck && l < 0.7 ? CORK[0] : CORK[Math.min(3, Math.floor(l * 4))];
        }
        if ((u >= 0.23 && u <= 0.285) || (u >= 0.42 && u <= 0.455) || (u >= 0.65 && u <= 0.68)) {
          return WRAP[Math.min(2, Math.floor(l * 3))];
        }
        return ROD[Math.min(4, Math.floor(l * 5))];
      });
    }

    const guides = [];
    for (const u of [0.44, 0.66, 0.84, 0.99]) {
      const p = rodPoint(u, bend, sway);
      const gp = [p[0] + 0.5, p[1] + 0.5, p[2] - 2.5];
      guides.push(gp);
      sphere3D(gp[0], gp[1], gp[2], 1.45, (nx, ny, nz) => STEEL[Math.min(4, Math.floor(lightVal(nx, ny, nz) * 5))]);
    }

    const rMount = rodPoint(0.28, bend, sway);
    const rPos = [rMount[0] + 5.8, rMount[1] + 3.6, rMount[2] - 4.8];
    for (let k = 0; k <= 6; k++) {
      const a = k / 6;
      sphere3D(
        rMount[0] + (rPos[0] - rMount[0]) * a,
        rMount[1] + (rPos[1] - rMount[1]) * a,
        rMount[2] - 1 + (rPos[2] - rMount[2] + 3) * a,
        1.35,
        (nx, ny, nz) => STEEL[Math.min(4, Math.floor(lightVal(nx, ny, nz) * 5))]
      );
    }
    sphere3D(rPos[0], rPos[1], rPos[2], 5.9, (nx, ny, nz) => {
      const l = lightVal(nx, ny, nz);
      if (nx > 0.44 && Math.abs(nz) < 0.36 && Math.abs(ny) < 0.45) return ny < 0 ? LINE : STEEL[3];
      return BLUE[Math.min(4, Math.floor(l * 5))];
    });
    sphere3D(rPos[0] + 3.6, rPos[1] + 1.4, rPos[2], 2.9, (nx, ny, nz) => {
      return Math.abs(nz) < 0.32 ? LINE : STEEL[Math.min(4, Math.floor(lightVal(nx, ny, nz) * 5))];
    });
    const kx = rPos[0] + Math.cos(ph) * 3.8;
    const ky = rPos[1] + 3.8;
    const kz = rPos[2] + Math.sin(ph) * 3.8;
    for (let k = 0; k <= 4; k++) {
      const a = k / 4;
      sphere3D(rPos[0] + (kx - rPos[0]) * a, rPos[1] + 2.2 + (ky - rPos[1] - 2.2) * a, rPos[2] + (kz - rPos[2]) * a, 1.0, () => STEEL[3]);
    }
    sphere3D(kx, ky, kz, 1.65, (nx, ny, nz) => STEEL[Math.min(4, Math.floor(lightVal(nx, ny, nz) * 5))]);

    const tip = rodPoint(1.0, bend, sway);
    const bob = [tip[0] + sway * 0.35, tip[1] - sway * 0.2, -12.0 - dip];
    for (let k = 0; k <= 7; k++) sphere3D(bob[0], bob[1], bob[2] + 6.2 + k * 0.8, 1.05, () => (k > 4 ? YEL : RED[2]));
    sphere3D(bob[0], bob[1], bob[2] - 7.6, 1.25, () => GOLD);
    sphere3D(bob[0], bob[1], bob[2], 6.8, (nx, ny, nz, ux, uy) => {
      const l = lightVal(nx, ny, nz);
      if (nz >= 0.04) {
        if (Math.hypot(ux + 0.38, uy + 0.4) < 0.22) return WHITE;
        if (nz < 0.16) return RED[0];
        return RED[Math.min(4, Math.floor(l * 4.8))];
      }
      if (Math.hypot(ux + 0.34, uy - 0.3) < 0.18) return WHITE;
      return WHT[Math.min(3, Math.floor(l * 4.2))];
    });

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    line3D([rPos[0] + 4.0, rPos[1] + 1.8, rPos[2] + 2], guides[0], LINE, LINE_SH);
    for (let i = 0; i < guides.length - 1; i++) line3D(guides[i], guides[i + 1], LINE, LINE_SH);
    line3D(guides[guides.length - 1], [bob[0], bob[1], bob[2] + 12.0], LINE, LINE_SH);

    if (ripple > 0) {
      const [bx, by] = proj(bob[0], bob[1], -16.0);
      const rx = ripple === 1 ? 8.8 : 10.5;
      const ry = rx * 0.45;
      for (let a = 0; a < Math.PI * 2; a += 0.18) {
        const px = Math.round(bx + Math.cos(a) * rx);
        const py = Math.round(by + Math.sin(a) * ry);
        if (px < 4 || py < 4 || px >= S - 4 || py >= S - 4) continue;
        const idx = py * S + px;
        if (!buf[idx]) out[idx] = Math.sin(a) > 0.2 ? RIP_W : RIP;
      }
      const lift = ripple === 1 ? -5 : -8;
      for (const sx of [-8, 8]) {
        const px = Math.round(bx + sx), py = Math.round(by + lift);
        if (px >= 4 && py >= 4 && px < S - 4 && py < S - 4) {
          out[py * S + px] = RIP_W;
          out[(py + 1) * S + px] = RIP;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_fishing_rod_wood_iso;
},
function(){
const tool_hammer_wood_iso = (() => {
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const oid = new Uint8Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const GOLD = hx("#ffe359");
  const WD = ["#542815", "#80401e", "#b0622d", "#d88e47", "#f4be73"].map(hx);
  const GRIP = ["#271b2b", "#433148", "#654c6b"].map(hx);
  const IRON = ["#181924", "#282a3b", "#414761", "#667191", "#9daac7", "#dfe8f7"].map(hx);
  const BRASS = ["#7d4f16", "#c28a29", "#f2c855"].map(hx);

  let partId = 1;
  // Local hammer coords: handle along Z (-24..+18), head along X (-18..+22), depth Y
  function hammerSDF(x, y, z) {
    let d = 1e9;
    partId = 1;

    // 1. Ergonomic contoured oak handle along Z
    if (z > -26 && z < 21) {
      const t = Math.max(0, Math.min(1, (19 - z) / 43));
      let rad = 3.6 + (t > 0.56 ? (t - 0.56) * 4.2 : -Math.sin(t * Math.PI) * 0.35);
      if (z < -20) rad -= (-20 - z) * 0.55;
      const hd = Math.max(Math.hypot(x, y * 1.2) - rad, Math.abs(z + 2.5) - 21.5);
      if (hd < d) { d = hd; partId = (z < -7.5 && z > -21.5) ? 2 : 1; }
    }
    // 2. Brass ferrule collar below head
    const cd = Math.max(Math.hypot(x, y * 1.15) - 4.35, Math.abs(z - 10.2) - 2.0);
    if (cd < d) { d = cd; partId = 3; }

    // 3. Central forged iron cheek eye block
    const ed = Math.max(Math.abs(x) - 8.2, Math.abs(y) - 5.6, Math.abs(z - 16.5) - 5.0);
    if (ed < d) { d = ed; partId = 4; }
    const wd = Math.max(Math.abs(x) - 2.8, Math.abs(y) - 2.4, Math.abs(z - 21.6) - 1.0);
    if (wd < d) { d = wd; partId = 3; }

    // 4. Left forged bell striking neck & chunky poll face
    const nd = Math.max(Math.hypot(y, z - 16.5) - 4.2, Math.abs(x + 11.2) - 4.0);
    if (nd < d) { d = nd; partId = 4; }
    const fd = Math.max(Math.hypot(y, z - 16.5) - 5.8, Math.abs(x + 16.5) - 2.5);
    if (fd < d) { d = fd; partId = 5; }

    // 5. Right gracefully curved split nail-puller claw with real V-notch!
    if (x >= 5.0 && x <= 24.0) {
      const u = Math.max(0, Math.min(1, (x - 7.5) / 14.5));
      const zCurve = 17.5 - u * u * 10.5;
      const halfH = 4.2 * (1 - u * 0.6);
      const halfY = 5.3 * (1 - u * 0.25);
      let cld = Math.max(Math.abs(z - zCurve) - halfH, Math.abs(y) - halfY, x - 22.0, 7.0 - x);
      if (u > 0.35) {
        const notchW = (u - 0.35) * 3.2;
        const notchD = Math.abs(y) - notchW;
        if (notchD < 0) cld = Math.max(cld, -notchD);
      }
      if (cld < d) { d = cld; partId = 6; }
    }
    return d;
  }

  function rotMatrix(ry, rz) {
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [cz * cy, -sz, cz * sy, sz * cy, cz, sz * sy, -sy, 0, cy];
  }

  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GOLD : WHITE;
      if (x - k > 1) out[y * S + (x - k)] = c;
      if (x + k < S - 2) out[y * S + (x + k)] = c;
      if (y - k > 1) out[(y - k) * S + x] = c;
      if (y + k < S - 2) out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const swing = [
      0.0, 0.08, 0.14, -0.04, -0.24, -0.26, -0.11, 0.02,
      0.08, 0.14, -0.04, -0.24, -0.27, -0.09, 0.0, 0.04,
      0.05, 0.03, 0.01, -0.01, -0.02, -0.02, -0.01, 0.0
    ][t];
    const M = rotMatrix(-0.26 + swing, -0.25);
    const OX = 42, OY = 43;
    const pivZ = -12.0;
    const dx = M[0] + M[3] + M[6];
    const dy = M[1] + M[4] + M[7];
    const dz = M[2] + M[5] + M[8];

    buf.fill(0);
    oid.fill(0);
    out.fill(0);

    for (let sy = 6; sy < 74; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 6; sx < 74; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        const Z0 = -pivZ;
        const ox = M[0] * X0 + M[3] * Y0 + M[6] * Z0;
        const oy = M[1] * X0 + M[4] * Y0 + M[7] * Z0;
        const oz = M[2] * X0 + M[5] * Y0 + M[8] * Z0 + pivZ;

        // Tight local Y slab reject (all parts live inside y in [-6.5, +6.5])
        let ylo = (-6.5 - oy) / dy, yhi = (6.5 - oy) / dy;
        if (ylo > yhi) { const w = ylo; ylo = yhi; yhi = w; }
        let hit = false, tt = yhi;
        for (let i = 0; i < 14; i++) {
          const f = hammerSDF(ox + tt * dx, oy + tt * dy, oz + tt * dz);
          if (f <= 0.1) { hit = true; break; }
          tt -= Math.max(0.55, f * 0.72);
          if (tt < ylo) break;
        }
        if (!hit) continue;

        const px = ox + tt * dx, py = oy + tt * dy, pz = oz + tt * dz;
        const f0 = hammerSDF(px, py, pz);
        const pId = partId;
        const e = 0.35;
        const lnx = hammerSDF(px + e, py, pz) - f0;
        const lny = hammerSDF(px, py + e, pz) - f0;
        const lnz = hammerSDF(px, py, pz + e) - f0;
        const nl = Math.hypot(lnx, lny, lnz) || 1;
        const inx = lnx / nl, iny = lny / nl, inz = lnz / nl;
        const wnx = M[0] * inx + M[1] * iny + M[2] * inz;
        const wny = M[3] * inx + M[4] * iny + M[5] * inz;
        const wnz = M[6] * inx + M[7] * iny + M[8] * inz;
        const l = Math.max(0, Math.min(1, (wnx * -0.28 + wny * 0.52 + wnz * 0.8 + 0.42) / 1.34));

        let col = WD[0];
        if (pId === 1) {
          let wi = Math.min(4, Math.floor(l * 5));
          const gh = (Math.floor((pz + 30) * 0.45) * 7 + Math.round((px + py) * 1.4) * 5) & 15;
          if (gh === 0 && wi > 0) wi--;
          col = WD[wi];
        } else if (pId === 2) {
          const rib = ((Math.floor(pz * 0.95) & 1) === 0) ? -1 : 0;
          col = GRIP[Math.max(0, Math.min(2, Math.floor(l * 3) + rib))];
        } else if (pId === 3) {
          col = BRASS[Math.min(2, Math.floor(l * 3.1))];
        } else if (pId === 5) {
          let ii = Math.min(5, Math.floor(l * 5.2));
          if (px < -17.8 && l > 0.42) ii = 5;
          col = IRON[ii];
        } else if (pId === 6) {
          let ii = Math.min(5, Math.floor(l * 4.8));
          if (px > 18.5 && wnz > 0.35) ii = 5;
          col = IRON[ii];
        } else {
          let ii = Math.min(4, Math.floor(l * 4.4));
          if (Math.abs(pz - 16.5) < 2.2 && Math.abs(px) < 4.5 && l > 0.35 && ii < 4) ii++;
          col = IRON[ii];
        }
        const idx = sy * S + sx;
        buf[idx] = col;
        oid[idx] = pId;
      }
    }

    for (let y = 6; y < 74; y++) {
      for (let x = 6; x < 74; x++) {
        const i = y * S + x;
        if (!buf[i]) continue;
        let c = buf[i];
        if (oid[i] <= 2 && (oid[i - 1] >= 3 || oid[i + 1] >= 3 || oid[i - S] >= 3 || oid[i + S] >= 3)) c = IRON[0];
        out[i] = c;
      }
    }
    for (let y = 5; y < 75; y++) {
      for (let x = 5; x < 75; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (t === 4 || t === 5 || t === 11 || t === 12) {
      const big = t === 4 || t === 11;
      spark(12, 30, big ? 4 : 2);
      spark(15, 19, big ? 2 : 1);
      if (big) out[37 * S + 17] = GOLD;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_hammer_wood_iso;
},
function(){
const tool_wrench_silver_iso = (() => {
  const S = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const CYAN = hx("#bfe5ff");
  const ST = ["#303b54", "#4f5e7d", "#7486a8", "#a4b5d3", "#d4e0f5", "#f2f7ff", "#ffffff"].map(hx);
  const CHAN = hx("#58688a");

  // Forged double-ended wrench plan in local (u, v) coordinates
  function wrenchPlanSDF(u, v) {
    const su = Math.max(Math.abs(u) - 18.0, 0);
    const sv = Math.max(Math.abs(v) - 4.8, 0);
    let d = Math.hypot(su, sv) + Math.min(Math.max(Math.abs(u) - 18.0, Math.abs(v) - 4.8), 0);

    // Left C/U open jaw (larger)
    const lx = u + 22.0;
    const lo = Math.hypot(lx * 0.94, v) - 11.4;
    const lca = -0.9689, lsa = -0.2474;
    const lProj = lx * lca + v * lsa;
    const lPerp = -lx * lsa + v * lca;
    const lSlot = Math.max(-2.9 - lProj, Math.abs(lPerp) - 4.4);
    d = Math.min(d, Math.max(lo, -lSlot));

    // Right C/U open jaw (smaller)
    const rx = u - 22.0;
    const ro = Math.hypot(rx * 0.94, v) - 10.4;
    const rca = 0.9689, rsa = 0.2474;
    const rProj = rx * rca + v * rsa;
    const rPerp = -rx * rsa + v * rca;
    const rSlot = Math.max(-2.6 - rProj, Math.abs(rPerp) - 3.9);
    d = Math.min(d, Math.max(ro, -rSlot));
    return d;
  }

  let cA = 1, sA = 0;
  function rotPlan(x, z) { return wrenchPlanSDF(cA * x + sA * z, -sA * x + cA * z); }

  function wrench3DSDF(x, y, z) {
    const p = rotPlan(x, z);
    const h = 4.2;
    const qx = Math.max(p + 0.9, 0);
    const qy = Math.max(Math.abs(y) - (h - 0.9), 0);
    return Math.hypot(qx, qy) + Math.min(Math.max(p + 0.9, Math.abs(y) - (h - 0.9)), 0) - 0.9;
  }

  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? CYAN : WHITE;
      if (x - k > 1) out[y * S + (x - k)] = c;
      if (x + k < S - 2) out[y * S + (x + k)] = c;
      if (y - k > 1) out[(y - k) * S + x] = c;
      if (y + k < S - 2) out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.1;
    const ang = 0.72 + Math.sin(ph) * 0.14;
    cA = Math.cos(ang); sA = Math.sin(ang);
    const shineU = -36 + (t / N) * 72;

    const OX = 40, OY = 40 - bob;
    buf.fill(0);
    out.fill(0);

    for (let sy = 5; sy < 75; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 5; sx < 75; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        // Fast path: test upright extruded front face y = +4.2 in 1 call!
        const tf = 4.2 - Y0;
        const fx = X0 + tf, fz = tf;
        const fp = rotPlan(fx, fz);
        let px = fx, py = 4.2, pz = fz, nx = 0, ny = 1, nz = 0, hit = false;

        if (fp <= -0.95) {
          hit = true;
        } else {
          // Only march bevels & shaded chunky steel side wall
          const ylo = -4.3 - Y0, yhi = 4.3 - Y0;
          let tt = yhi;
          for (let i = 0; i < 12; i++) {
            const f = wrench3DSDF(X0 + tt, Y0 + tt, tt);
            if (f <= 0.1) {
              hit = true;
              px = X0 + tt; py = Y0 + tt; pz = tt;
              const e = 0.35;
              const gx = wrench3DSDF(px + e, py, pz) - f;
              const gy = wrench3DSDF(px, py + e, pz) - f;
              const gz = wrench3DSDF(px, py, pz + e) - f;
              const nl = Math.hypot(gx, gy, gz) || 1;
              nx = gx / nl; ny = gy / nl; nz = gz / nl;
              break;
            }
            tt -= Math.max(0.55, f * 0.78);
            if (tt < ylo) break;
          }
        }
        if (!hit) continue;

        const u = cA * px + sA * pz, v = -sA * px + cA * pz;
        const inChan = ny > 0.75 && Math.abs(u) < 13.0 && Math.abs(v) < 2.2;
        const l = Math.max(0, Math.min(1, (nx * -0.25 + ny * 0.52 + nz * 0.8 + 0.42) / 1.32));
        const si = Math.min(5, Math.floor(l * 5.6));
        let col = inChan ? CHAN : ST[si];

        const sd = Math.abs(u + v * 0.35 - shineU);
        if (ny > 0.55) {
          if (sd < 2.6) col = WHITE;
          else if (sd < 5.2 && !inChan) col = ST[5];
          else if (sd < 7.0 && inChan) col = ST[4];
        } else if (sd < 3.0 && si > 1) {
          col = ST[Math.min(5, si + 2)];
        }
        buf[sy * S + sx] = col;
      }
    }

    out.set(buf);
    for (let y = 4; y < 76; y++) {
      for (let x = 4; x < 76; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (t >= 3 && t <= 10) spark(18, 60 - bob, [0, 1, 2, 3, 3, 2, 1, 0][t - 3]);
    if (t >= 18 && t <= 25) spark(61, 18 - bob, [0, 1, 2, 3, 3, 2, 1, 0][t - 18]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wrench_silver_iso;
},
function(){
const tool_screwdriver_red_iso = (() => {
  const S = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const oid = new Uint8Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const ICE = hx("#c8ebff");
  const RED = ["#5c1020", "#8e182a", "#c42530", "#ec4040", "#ff746b", "#ffb8ab"].map(hx);
  const RUB = ["#1f1927", "#362d40", "#594e66", "#877a96"].map(hx);
  const ST = ["#323d57", "#59688a", "#8b9cbf", "#c4d2eb", "#edf3ff", "#ffffff"].map(hx);

  let partId = 1, curSpin = 0;

  function driverRadius(u, theta) {
    if (u < -32.0 || u > 34.0) { partId = 0; return -1; }
    if (u <= -2.5) {
      partId = 1;
      if (u < -26.5) {
        const k = (u + 32.0) / 5.5;
        return Math.max(0.4, 8.2 * Math.sqrt(Math.max(0, k * (2 - k))));
      }
      if (u < -10.5) {
        const base = 8.2 - ((u + 26.5) / 16.0) * 0.5;
        const flute = Math.cos(theta * 6.0);
        return flute < -0.2 ? base - Math.abs(flute + 0.2) * 1.2 : base;
      }
      if (u < -7.2) {
        partId = 2;
        return 7.5 - Math.sin(((u + 10.5) / 3.3) * Math.PI) * 1.45;
      }
      const k = (u + 6.8) / 4.4;
      return 8.6 * Math.sqrt(Math.max(0, 1 - k * k * 0.48));
    }
    if (u <= 1.2) { partId = 3; return 4.3 - ((u + 2.5) / 3.7) * 0.8; }
    if (u <= 24.0) { partId = 4; return 3.0; }
    partId = 5;
    const tt = (u - 24.0) / 10.0;
    const baseR = 3.3 * (1 - tt * 0.68);
    const cross = Math.abs(Math.cos(theta * 2.0));
    return Math.max(0.65, baseR * (0.58 + 0.42 * Math.pow(cross, 1.4)));
  }

  function driverSDF(x, y, z) {
    const theta = Math.atan2(z, y) + curSpin;
    const r = Math.hypot(y, z);
    const rad = driverRadius(x, theta);
    if (rad < 0) return Math.max(Math.abs(x - 1.0) - 33.0, r);
    return Math.max(r - rad, Math.max(-32.0 - x, x - 34.0));
  }

  function rotMatrix(ry, rz) {
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [cz * cy, -sz, cz * sy, sz * cy, cz, sz * sy, -sy, 0, cy];
  }

  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? ICE : WHITE;
      if (x - k > 1) out[y * S + (x - k)] = c;
      if (x + k < S - 2) out[y * S + (x + k)] = c;
      if (y - k > 1) out[(y - k) * S + x] = c;
      if (y + k < S - 2) out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    curSpin = ph;
    const bob = Math.sin(ph * 2) * 0.9;

    const M = rotMatrix(-0.98, -0.32);
    const OX = 40, OY = 41 - bob;
    const dx = M[0] + M[3] + M[6];
    const dy = M[1] + M[4] + M[7];
    const dz = M[2] + M[5] + M[8];
    const Ay = dy * dy + dz * dz;

    buf.fill(0);
    oid.fill(0);
    out.fill(0);

    for (let sy = 5; sy < 75; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 5; sx < 75; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        const ox = M[0] * X0 + M[3] * Y0;
        const oy = M[1] * X0 + M[4] * Y0;
        const oz = M[2] * X0 + M[5] * Y0;

        // Cylindrical slab reject along local X axis (r=9.2)
        const By = oy * dy + oz * dz;
        const Cy = oy * oy + oz * oz - 84.64;
        const Dy = By * By - Ay * Cy;
        if (Dy < 0) continue;
        const sqy = Math.sqrt(Dy);
        let lo = (-By - sqy) / Ay, hi = (-By + sqy) / Ay;
        let x0 = (-32.6 - ox) / dx, x1 = (34.6 - ox) / dx;
        if (x0 > x1) { const w = x0; x0 = x1; x1 = w; }
        lo = Math.max(lo, x0); hi = Math.min(hi, x1);
        if (hi < lo) continue;

        let tt = hi, hit = false;
        for (let i = 0; i < 14; i++) {
          const f = driverSDF(ox + tt * dx, oy + tt * dy, oz + tt * dz);
          if (f <= 0.1) { hit = true; break; }
          tt -= Math.max(0.5, f * 0.72);
          if (tt < lo) break;
        }
        if (!hit) continue;

        const px = ox + tt * dx, py = oy + tt * dy, pz = oz + tt * dz;
        const f0 = driverSDF(px, py, pz);
        const theta = Math.atan2(pz, py) + curSpin;
        driverRadius(px, theta);
        const pId = partId;
        const e = 0.35;
        const lnx = driverSDF(px + e, py, pz) - f0;
        const lny = driverSDF(px, py + e, pz) - f0;
        const lnz = driverSDF(px, py, pz + e) - f0;
        const nl = Math.hypot(lnx, lny, lnz) || 1;
        const inx = lnx / nl, iny = lny / nl, inz = lnz / nl;
        const wnx = M[0] * inx + M[1] * iny + M[2] * inz;
        const wny = M[3] * inx + M[4] * iny + M[5] * inz;
        const wnz = M[6] * inx + M[7] * iny + M[8] * inz;
        const l = Math.max(0, Math.min(1, (wnx * -0.25 + wny * 0.52 + wnz * 0.8 + 0.42) / 1.35));

        let col = RED[0];
        if (pId === 1) {
          let ri = Math.min(5, Math.floor(l * 5.4));
          if (px > -26.5 && px < -10.5 && Math.cos(theta * 6.0) > 0.6 && l > 0.56) ri = l > 0.8 ? 5 : 4;
          if (Math.abs(px + 26.2) < 0.65) ri = 0;
          col = RED[ri];
        } else if (pId === 2) {
          col = RUB[Math.min(3, Math.floor(l * 3.8))];
        } else if (pId === 3) {
          col = ST[Math.min(5, Math.floor(l * 5.3))];
        } else if (pId === 4) {
          let si = Math.min(4, Math.floor(l * 4.7));
          const sw = Math.sin(theta * 2.0 + px * 0.08);
          if (sw > 0.76 && l > 0.4) si = 5;
          else if (sw > 0.44 && l > 0.35 && si < 4) si = 4;
          col = ST[si];
        } else {
          col = Math.abs(Math.cos(theta * 2.0)) < 0.42 ? ST[0] : ST[Math.min(5, Math.floor(l * 5.5))];
        }
        const idx = sy * S + sx;
        buf[idx] = col;
        oid[idx] = pId;
      }
    }

    for (let y = 5; y < 75; y++) {
      for (let x = 5; x < 75; x++) {
        const i = y * S + x;
        if (!buf[i]) continue;
        let c = buf[i];
        if (oid[i] === 1 && (oid[i - 1] === 2 || oid[i + 1] === 2 || oid[i - S] === 2 || oid[i + S] === 2)) c = RED[0];
        out[i] = c;
      }
    }
    for (let y = 4; y < 76; y++) {
      for (let x = 4; x < 76; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (t >= 4 && t <= 11) spark(63, 14 - bob, [0, 1, 2, 3, 2, 1, 0, 0][t - 4]);
    if (t >= 19 && t <= 25) spark(50, 26 - bob, [0, 1, 2, 3, 2, 1, 0][t - 19]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_screwdriver_red_iso;
},
function(){
const tool_paint_bucket_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const oid = new Uint8Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const TIN = ["#36415c", "#59698d", "#899bc0", "#c2d0ea", "#edf3ff", "#ffffff"].map(hx);
  const BLUE = ["#0b3175", "#1255ba", "#1e82f0", "#4bb5ff", "#9ce0ff", "#e8faff"].map(hx);
  const RED = ["#691124", "#a61c31", "#de313c", "#ff6661", "#ffaaa0"].map(hx);
  const BRIS = ["#876747", "#b89568", "#e0c496", "#f7e7c6"].map(hx);

  let partId = 1, dripPhase = 0, dropZ = -99;
  const dripLUT = new Float32Array(256);

  function buildDripLUT(ph) {
    const s1 = 11.5 + Math.sin(ph + 0.8) * 1.4;
    const s2 = 18.5 + Math.sin(ph) * 2.0;
    const s3 = 11.0 - Math.sin(ph + 1.2) * 1.3;
    const s4 = 9.5 + Math.sin(ph + 2.0) * 1.1;
    for (let i = 0; i < 256; i++) {
      const ang = -0.35 + (i / 255) * 3.10;
      const d1 = Math.exp(-Math.pow((ang - 0.85) / 0.25, 2)) * s1;
      const d2 = Math.exp(-Math.pow((ang - 1.55) / 0.28, 2)) * s2;
      const d3 = Math.exp(-Math.pow((ang - 2.25) / 0.24, 2)) * s3;
      const d4 = Math.exp(-Math.pow((ang - 0.18) / 0.22, 2)) * s4;
      dripLUT[i] = 9.8 - Math.max(0, d1, d2, d3, d4);
    }
  }

  function dripBottomAt(ang) {
    const idx = Math.max(0, Math.min(255, ((ang + 0.35) * 82.258) | 0));
    return dripLUT[idx];
  }

  function bucketSDF(x, y, z) {
    const bx = x + 6.5, by = y - 1.5;
    const r = Math.sqrt(bx * bx + by * by);
    let canR = 15.8;
    if ((z > 11.6 && z < 14.0) || (z > 8.2 && z < 9.8) || (z > -16.5 && z < -14.5)) canR = 16.6;
    let d = Math.max(r - canR, Math.abs(z + 2.25) - 16.25);
    if (z > 10.0 && r < 13.8) d = Math.max(d, z - 10.0);
    partId = 1;

    if (z > 7.5 && r < 16.0) {
      const poolWave = 12.2 + Math.sin(bx * 0.28 + dripPhase * 2.0) * 0.4 + Math.cos(by * 0.3 + dripPhase) * 0.25;
      const poolD = Math.max(r - 14.1, z - poolWave, 8.0 - z);
      if (poolD < d) { d = poolD; partId = 2; }
    }

    if (z > -10.5 && z < 14.8 && r > 13.0 && r < 18.8 && by > -6.0) {
      const ang = Math.atan2(by, bx);
      if (ang > -0.35 && ang < 2.75) {
        const dripShell = Math.max(r - 17.1, 14.6 - r, z - 14.2, dripBottomAt(ang) - z);
        if (dripShell < d) { d = dripShell; partId = 3; }
      }
    }

    if (z > 6.0 && z < 12.5) {
      const bz = z - 9.2;
      const er = Math.sqrt(by * by + bz * bz) - 1.9;
      const ed = Math.max(er, Math.abs(Math.abs(bx) - 17.2) - 1.2);
      if (ed < d) { d = ed; partId = 4; }
    }
    if (by > 0.0 && z <= 9.6 && Math.abs(bx) <= 17.4) {
      const u = bx * 0.05747;
      const sq = Math.sqrt(Math.max(0, 1 - u * u));
      const dy = by - sq * 17.0, dz = z - (9.2 - sq * 18.5);
      const wd = Math.sqrt(dy * dy + dz * dz) - 0.85;
      if (wd < d) { d = wd; partId = 4; }
    }
    if (dropZ > -19.5 && z < -4.0) {
      const dbx = bx - 0.2, dby = by - 17.2, dbz = z - dropZ;
      const dd = Math.sqrt(dbx * dbx + dby * dby + dbz * dbz) - 1.8;
      if (dd < d) { d = dd; partId = 9; }
    }
    return d;
  }

  let brushTilt = 0;
  function brushSDF(x, y, z) {
    const dx = x - 16.5 - (z + 2.0) * (0.06 + brushTilt * 0.35);
    const dy = y - 5.2;
    let w = 4.6, hd = 1e9, id = 5;

    if (z >= 0.0) {
      if (z > 16.0) w = 3.2 * Math.sqrt(Math.max(0.08, (24.0 - Math.min(23.8, z)) / 8.0));
      else if (z > 8.5) w = 3.2 - (16.0 - z) * 0.1;
      else w = 2.3 + (8.5 - z) * 0.32;
      hd = Math.max(Math.abs(dx) - w, Math.abs(dy) - 2.1, z - 23.8);
      if (Math.hypot(dx, z - 19.2) < 1.0 && Math.abs(dy) < 2.3) hd = Math.max(hd, 1.0 - Math.hypot(dx, z - 19.2));
      id = 5;
    } else if (z >= -6.2) {
      w = 4.7 + (-z) * 0.08;
      hd = Math.max(Math.abs(dx) - w, Math.abs(dy) - 2.3);
      id = 6;
    } else {
      const bt = Math.min(1, (-6.2 - z) / 11.5);
      w = 4.9 + bt * 1.7;
      const scallop = Math.abs(Math.sin(dx * 1.3)) * 1.1;
      hd = Math.max(Math.abs(dx) - w, Math.abs(dy) - (2.1 - bt * 0.4), (-17.5 + scallop) - z);
      id = z < -10.8 + Math.sin(dx * 0.9) * 1.0 ? 8 : 7;
    }
    partId = id;
    return hd;
  }

  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? BLUE[5] : WHITE;
      if (x - k > 1) out[y * S + (x - k)] = c;
      if (x + k < S - 2) out[y * S + (x + k)] = c;
      if (y - k > 1) out[(y - k) * S + x] = c;
      if (y + k < S - 2) out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    dripPhase = ph;
    buildDripLUT(ph);
    brushTilt = Math.sin(ph) * 0.05;
    dropZ = (t >= 10 && t <= 26) ? (-7.0 - ((t - 10) / 16) * 10.5) : -99;

    const OX = 40, OY = 42;
    buf.fill(0);
    dep.fill(-1e9);
    oid.fill(0);
    out.fill(0);

    // Pass 1: Silver paint bucket + overflowing blue paint + wire bail (tight screen bbox!)
    for (let sy = 14; sy < 70; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 7; sx < 57; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        let tt = 15.0, hit = false;
        for (let i = 0; i < 9; i++) {
          const f = bucketSDF(X0 + tt, Y0 + tt, tt);
          if (f <= 0.18) { hit = true; break; }
          tt -= Math.max(1.0, f * 0.9);
          if (tt < -20.5) break;
        }
        if (!hit) continue;

        const px = X0 + tt, py = Y0 + tt, pz = tt;
        const f0 = bucketSDF(px, py, pz);
        const pId = partId;
        const e = 0.35;
        const gx = bucketSDF(px + e, py, pz) - f0;
        const gy = bucketSDF(px, py + e, pz) - f0;
        const gz = bucketSDF(px, py, pz + e) - f0;
        const nl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / nl, ny = gy / nl, nz = gz / nl;
        const l = Math.max(0, Math.min(1, (nx * -0.28 + ny * 0.52 + nz * 0.8 + 0.42) / 1.35));
        let col;

        if (pId === 1) {
          const bx = px + 6.5;
          let ti = Math.min(5, Math.floor(l * 5.0));
          if (bx > -13.8 && bx < -9.2 && nz < 0.5 && ti < 5) ti++;
          if (Math.abs(pz - 9.0) < 0.8 || Math.abs(pz + 15.5) < 0.9) ti = l > 0.45 ? Math.min(5, ti + 1) : Math.max(0, ti - 1);
          if (pz > 13.0 && nz > 0.5) ti = l > 0.5 ? 5 : 3;
          col = TIN[ti];
        } else if (pId === 2) {
          const bx = px + 6.5, by = py - 1.5;
          const wave = Math.sin(bx * 0.38 + ph * 2.0) * 0.14;
          let bi = Math.max(1, Math.min(4, Math.floor((l - 0.18 + wave) * 4.6)));
          if (Math.hypot(bx + 5.8, by + 3.0) < 3.8) bi = 5;
          else if (Math.hypot(bx + 4.5, by + 1.8) < 6.4 && bi < 4) bi = 4;
          col = BLUE[bi];
        } else if (pId === 3 || pId === 9) {
          let bi = Math.max(0, Math.min(4, Math.floor(l * 4.8)));
          const bx = px + 6.5, by = py - 1.5;
          const ang = Math.atan2(by, bx);
          if (pId === 3 && pz < dripBottomAt(ang) + 1.4) bi = 0;
          col = (l > 0.78 && Math.sin(ang * 5.0) > 0.35) ? WHITE : BLUE[bi];
        } else {
          col = TIN[Math.min(5, Math.floor(l * 4.6))];
        }
        const idx = sy * S + sx;
        buf[idx] = col;
        dep[idx] = px + py + pz;
        oid[idx] = pId;
      }
    }

    // Pass 2: Red-handled DIY paintbrush resting cleanly on right side (tight bbox -> super fast!)
    for (let sy = 18; sy < 70; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 46; sx < 70; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        let tt = 7.8 - Y0;
        const ylo = 2.8 - Y0;
        let hit = false;
        for (let i = 0; i < 7; i++) {
          const f = brushSDF(X0 + tt, Y0 + tt, tt);
          if (f <= 0.18) { hit = true; break; }
          tt -= Math.max(0.8, f * 0.9);
          if (tt < ylo) break;
        }
        if (!hit) continue;

        const px = X0 + tt, py = Y0 + tt, pz = tt;
        const dVal = px + py + pz;
        const idx = sy * S + sx;
        if (dVal < dep[idx]) continue;

        const f0 = brushSDF(px, py, pz);
        const pId = partId;
        const e = 0.35;
        const gx = brushSDF(px + e, py, pz) - f0;
        const gy = brushSDF(px, py + e, pz) - f0;
        const gz = brushSDF(px, py, pz + e) - f0;
        const nl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / nl, ny = gy / nl, nz = gz / nl;
        const l = Math.max(0, Math.min(1, (nx * -0.28 + ny * 0.52 + nz * 0.8 + 0.42) / 1.35));
        let col;
        if (pId === 5) col = RED[Math.min(4, Math.floor(l * 4.8))];
        else if (pId === 6) col = (Math.abs(pz + 1.8) < 0.6 || Math.abs(pz + 4.2) < 0.6) ? TIN[1] : TIN[Math.min(5, Math.floor(l * 5.2))];
        else if (pId === 7) col = BRIS[Math.max(0, Math.min(3, Math.floor(l * 3.8) + (Math.sin(px * 2.4) < -0.55 ? -1 : 0)))];
        else {
          let bi = Math.max(0, Math.min(4, Math.floor(l * 4.6)));
          if (l > 0.72 && pz < -12.0 && pz > -15.5) bi = 5;
          col = BLUE[bi];
        }
        buf[idx] = col;
        dep[idx] = dVal;
        oid[idx] = pId;
      }
    }

    for (let y = 12; y < 72; y++) {
      for (let x = 6; x < 73; x++) {
        const i = y * S + x;
        if (!buf[i]) continue;
        let c = buf[i];
        if (oid[i] === 1 && (oid[i - 1] === 3 || oid[i + 1] === 3 || oid[i - S] === 3 || oid[i + S] === 3 || oid[i - 1] === 4 || oid[i + 1] === 4 || oid[i - S] === 4 || oid[i + S] === 4)) c = TIN[0];
        else if (oid[i] < 5 && (oid[i - 1] >= 5 || oid[i + 1] >= 5 || oid[i - S] >= 5 || oid[i + S] >= 5)) c = OUT;
        out[i] = c;
      }
    }
    for (let y = 11; y < 73; y++) {
      for (let x = 5; x < 74; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (t >= 3 && t <= 10) spark(27, 29, [0, 1, 2, 2, 1, 0, 0, 0][t - 3]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_paint_bucket_iso;
},
function(){
const tool_feather_quill_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const oid = new Uint8Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const GLASS = ["#52688a", "#7fa0c4", "#b4d3eb", "#e0f1ff", "#ffffff"].map(hx);
  const INK = ["#081136", "#0f225c", "#1c3d8f", "#3062bf", "#5b94eb"].map(hx);
  const GOLD = ["#6e4414", "#ab7120", "#e0a63a", "#f7d674"].map(hx);
  const FEA = ["#8f9cb8", "#b9c4d9", "#dbe2f0", "#f2f5fc", "#ffffff"].map(hx);
  const QUILL = ["#6d6278", "#a89fb5", "#d8d1e0", "#fff8f0"].map(hx);

  const OX = 39, OY = 46;
  let slosh = 0, sway = 0, lag = 0;

  function bottleSDF(x, y, z) {
    const bx = x + 9.0, by = y - 6.0;
    const ax = Math.abs(bx), ay = Math.abs(by);
    const sqR = Math.max(ax, ay) + Math.min(ax, ay) * 0.25;
    if (z <= -1.0) {
      const w = z < -17.5 ? 13.8 - Math.max(0, -17.5 - z) * 0.65 : 13.8;
      return Math.max(sqR - w, -20.0 - z, z + 1.0);
    }
    if (z <= 5.0) {
      const k = (z + 1.0) / 6.0;
      const w = 13.8 - k * 6.8;
      const rMix = (1 - k) * sqR + k * Math.hypot(bx, by);
      return Math.max(rMix - w, z - 5.0, -1.0 - z);
    }
    const lip = z > 8.2 ? 8.2 : 6.7;
    return Math.max(Math.hypot(bx, by) - lip, z - 10.5, 5.0 - z);
  }

  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }

  function plot(x, y, d, c, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; buf[i] = c; oid[i] = id; }
  }

  function spine(u) {
    const dx = sway * u * u + lag * u * u * u;
    const dz = Math.sin(u * Math.PI * 0.85) * 9.0 - sway * 0.3 * u * u;
    return [-9.0 + u * 27.5 + dx * 0.65, 6.0 - u * 16.0 - dx * 0.35, 8.5 + u * 27.5 + dz];
  }

  function spark(x, y, r, col) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : WHITE;
      if (x - k > 1) out[y * S + (x - k)] = c;
      if (x + k < S - 2) out[y * S + (x + k)] = c;
      if (y - k > 1) out[(y - k) * S + x] = c;
      if (y + k < S - 2) out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    sway = Math.sin(ph) * 2.4;
    lag = Math.sin(ph - 0.85) * 2.6;
    slosh = Math.sin(ph - 0.5) * 1.1;

    buf.fill(0);
    dep.fill(-1e9);
    oid.fill(0);
    out.fill(0);

    for (let sy = 25; sy < 75; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 6; sx < 48; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        let tt = 11.2, hit = false;
        for (let i = 0; i < 14; i++) {
          const f = bottleSDF(X0 + tt, Y0 + tt, tt);
          if (f <= 0.12) { hit = true; break; }
          tt -= Math.max(0.65, f * 0.72);
          if (tt < -20.6) break;
        }
        if (!hit) continue;

        const px = X0 + tt, py = Y0 + tt, pz = tt;
        const f0 = bottleSDF(px, py, pz);
        const e = 0.35;
        const gx = bottleSDF(px + e, py, pz) - f0;
        const gy = bottleSDF(px, py + e, pz) - f0;
        const gz = bottleSDF(px, py, pz + e) - f0;
        const nl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / nl, ny = gy / nl, nz = gz / nl;
        const l = Math.max(0, Math.min(1, (nx * -0.28 + ny * 0.52 + nz * 0.8 + 0.42) / 1.35));
        const bx = px + 9.0, by = py - 6.0;
        let col = GLASS[2], id = 1;

        if (pz >= 5.0) {
          col = GOLD[Math.min(3, Math.floor(l * 3.8))];
          if (pz > 8.6 && nz > 0.5 && Math.hypot(bx, by) < 5.0) col = INK[0];
          id = 2;
        } else if (pz < -1.0) {
          const edgeWall = Math.abs(Math.abs(bx) - 13.8) < 2.2 || Math.abs(Math.abs(by) - 13.8) < 2.2;
          const cornerBevel = Math.abs(bx) + Math.abs(by) > 19.5;
          const inkTop = -6.5 + slosh * (bx / 13.8);
          if (pz < -17.0 || (cornerBevel && !edgeWall)) {
            col = GLASS[Math.min(4, Math.floor(l * 4.5))];
          } else if (pz <= inkTop && !cornerBevel) {
            if (pz > inkTop - 1.8) col = l > 0.6 ? INK[4] : l > 0.35 ? INK[3] : INK[2];
            else {
              const depth = (inkTop - pz) / 11.0;
              let ii = depth > 0.65 ? 0 : depth > 0.3 ? 1 : 2;
              if (by > 8.0 && bx < -3.0 && depth < 0.5) ii = 3;
              if (nx > 0.6 && ii > 0) ii--;
              col = INK[ii];
            }
          } else {
            col = GLASS[Math.min(4, Math.floor((l + 0.15) * 4.2))];
          }
          if (by > 10.5 && bx > -9.2 && bx < -6.2 && pz > -15.5 && pz < -2.0 && Math.abs(pz + 9.0) > 0.9) {
            col = bx < -7.6 ? WHITE : GLASS[3];
          }
          if (nx > 0.6 && by > 2.0 && by < 6.0 && pz > -10.0 && pz < -5.0) col = GLASS[3];
        } else {
          col = (bx < -4.0 && by > 3.0 && pz > 0.5 && pz < 3.5) ? WHITE : GLASS[Math.min(4, Math.floor(l * 4.6))];
        }
        const idx = sy * S + sx;
        buf[idx] = col;
        dep[idx] = px + py + pz;
        oid[idx] = id;
      }
    }

    const samples = 110;
    for (let i = 16; i <= samples; i++) {
      const u = i / samples;
      const p = spine(u), p2 = spine(Math.min(1.01, u + 0.01));
      const [sx, sy, dd] = proj(p[0], p[1], p[2]);
      const [sx2, sy2] = proj(p2[0], p2[1], p2[2]);
      const tx = sx2 - sx, ty = sy2 - sy;
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len, ny = tx / len;

      let wTop = 0, wBot = 0;
      if (u >= 0.24) {
        const bu = (u - 0.24) / 0.76;
        const env = Math.sin(Math.pow(bu, 0.68) * Math.PI);
        wTop = env * 11.4;
        wBot = env * 8.6;
        if (Math.abs(bu - 0.28) < 0.032 || Math.abs(bu - 0.62) < 0.028) wBot *= 0.56;
        if (Math.abs(bu - 0.45) < 0.026) wTop *= 0.62;
        if (Math.abs(bu - 0.76) < 0.022) wTop *= 0.68;
      }
      for (let d = -wBot; d <= wTop; d += 0.5) {
        const ad = d >= 0 ? d / (wTop || 1) : -d / (wBot || 1);
        const barb = Math.sin(u * 36.0 - ad * 7.5) > 0.6;
        let col;
        if (d > 0) {
          col = ad > 0.7 ? FEA[4] : ad > 0.35 ? FEA[3] : FEA[2];
          if (barb && ad > 0.2) col = FEA[2];
          if (u > 0.88) col = FEA[4];
        } else {
          col = ad > 0.7 ? FEA[0] : ad > 0.35 ? FEA[1] : FEA[2];
          if (barb && ad > 0.25) col = FEA[0];
        }
        plot(sx + nx * d, sy + ny * d, dd + (1 - ad * ad) * 3.0 + (u > 0.15 ? 4.0 : 0.0), col, 3);
      }
    }

    for (let i = 4; i <= samples; i++) {
      const u = i / samples;
      const [sx, sy, dd] = proj(...spine(u));
      plot(sx, sy, dd + 6.0, u < 0.24 ? (u < 0.08 ? INK[2] : QUILL[3]) : FEA[1], 3);
      if (u < 0.28) { plot(sx + 1, sy, dd + 6.0, QUILL[1], 3); plot(sx, sy + 1, dd + 6.0, QUILL[0], 3); }
    }

    for (let y = 4; y < 76; y++) {
      for (let x = 4; x < 76; x++) {
        const i = y * S + x;
        if (!buf[i]) continue;
        let c = buf[i];
        if ((oid[i] === 1 || oid[i] === 2) && (oid[i - 1] === 3 || oid[i + 1] === 3 || oid[i - S] === 3 || oid[i + S] === 3)) c = OUT;
        out[i] = c;
      }
    }
    for (let y = 3; y < 77; y++) {
      for (let x = 3; x < 77; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (t >= 8 && t <= 15) spark(56, 13, [0, 1, 2, 3, 2, 1, 0, 0][t - 8], FEA[4]);
    if (t >= 22 && t <= 28) spark(16, 46, [0, 1, 2, 1, 0, 0, 0][t - 22], GLASS[4]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_feather_quill_iso;
},
function(){
const ui_home_solid_iso = (() => {
  const S = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const oid = new Uint8Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const BLUE = ["#102c66", "#184ba6", "#2474db", "#3fa2ff", "#78caff", "#c2e9ff"].map(hx);
  const WALL = ["#9d9fb8", "#c7c9dc", "#e6e2dc", "#f7f1e6", "#fffcf5"].map(hx);
  const BASE = ["#454c66", "#697391", "#96a0bd"].map(hx);
  const DOOR = ["#472115", "#733820", "#a8582b", "#d67e3e"].map(hx);
  const GOLD = ["#cf7c17", "#f5b82e", "#ffe359", "#fff8c7"].map(hx);

  let partId = 1, roofDy = 0, sq = 0;

  function homeSDF(x, y, z) {
    let d = 1e9;
    partId = 1;

    // 1. Sturdy slate plinth base
    const bw = 14.2 + sq;
    const pl = Math.max(Math.abs(x) - bw, Math.abs(y) - bw, -20.0 - z, z + 15.0);
    if (pl < d) { d = pl; partId = 1; }

    // 2. Rounded cream-ivory house body
    const hw = 13.0 + sq;
    const bhTop = 4.0 - sq * 0.4;
    const qx = Math.max(Math.abs(x) - (hw - 1.4), 0);
    const qy = Math.max(Math.abs(y) - (hw - 1.4), 0);
    const body = Math.max(Math.hypot(qx, qy) - 1.4, -15.0 - z, z - bhTop);
    if (body < d) { d = body; partId = 2; }

    // Gable wall tucked cleanly inside pitched blue roof slopes (no poke-through!)
    if (z >= bhTop - 0.5 && z < bhTop + 12.0) {
      const slopeHalfY = Math.max(0.5, 11.2 - (z - bhTop) * 0.94);
      const gable = Math.max(Math.abs(x) - (hw - 0.35), Math.abs(y) - slopeHalfY, z - (bhTop + 11.5), bhTop - 0.5 - z);
      if (gable < d) { d = gable; partId = 2; }
    }

    // 3. Cute doorstep under arched wooden door
    const step = Math.max(Math.abs(x) - 5.2, y - (hw + 2.6), (hw - 0.8) - y, -20.0 - z, z + 17.0);
    if (step < d) { d = step; partId = 1; }

    // 4. Chunky solid cerulean-blue pitched gable roof (ridge along X)
    const zBase = 1.8 + roofDy;
    const zPeak = 20.2 + roofDy;
    if (z >= zBase - 1.0 && z <= zPeak + 1.0) {
      const u = (zPeak - z) / (zPeak - zBase);
      const halfY = 1.8 + u * 16.4;
      const roof = Math.max(Math.abs(x) - 16.2, Math.abs(y) - halfY, zBase - z, z - zPeak);
      if (roof < d) { d = roof; partId = 3; }
    }

    // 5. Cute blue chimney on rear/right roof slope
    const ch = Math.max(Math.abs(x - 8.2) - 2.8, Math.abs(y + 7.2) - 2.8, 9.0 + roofDy - z, z - (21.5 + roofDy));
    if (ch < d) { d = ch; partId = 4; }

    return d;
  }

  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GOLD[3] : WHITE;
      out[y * S + (x - k)] = c;
      out[y * S + (x + k)] = c;
      out[(y - k) * S + x] = c;
      out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pop = [0, 0, 1.1, 2.2, 3.2, 2.1, 0.9, 0, -0.7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    roofDy = pop;
    sq = pop < 0 ? 0.5 : 0;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    const OX = 40, OY = 42;
    buf.fill(0);
    oid.fill(0);
    out.fill(0);

    for (let sy = 6; sy < 74; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 6; sx < 74; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        let tt = 25.0, hit = false;
        for (let i = 0; i < 16; i++) {
          const f = homeSDF(X0 + tt, Y0 + tt, tt);
          if (f <= 0.12) { hit = true; break; }
          tt -= Math.max(0.65, f * 0.72);
          if (tt < -21.0) break;
        }
        if (!hit) continue;

        const px = X0 + tt, py = Y0 + tt, pz = tt;
        const f0 = homeSDF(px, py, pz);
        const pId = partId;
        const e = 0.35;
        const gx = homeSDF(px + e, py, pz) - f0;
        const gy = homeSDF(px, py + e, pz) - f0;
        const gz = homeSDF(px, py, pz + e) - f0;
        const nl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / nl, ny = gy / nl, nz = gz / nl;
        const l = Math.max(0, Math.min(1, (nx * -0.28 + ny * 0.52 + nz * 0.8 + 0.4) / 1.32));
        let col = WALL[2];

        if (pId === 1) {
          col = BASE[pz > -15.8 && nz > 0.4 ? 2 : Math.min(2, Math.floor(l * 3.1))];
        } else if (pId === 2) {
          let wi = Math.min(4, Math.floor(l * 4.5));
          if (pz > 0.0 + roofDy) wi = Math.max(0, wi - 2);
          col = WALL[wi];
          if (ny > 0.7) {
            const dx = px, dz = pz + 9.2;
            const inArch = dz > 0 ? Math.hypot(dx, dz) <= 4.8 : Math.abs(dx) <= 4.8 && pz >= -15.2;
            if (inArch) {
              if (dz > 0 ? Math.hypot(dx, dz) > 3.8 : Math.abs(dx) > 3.8) col = dx < 0 ? DOOR[2] : DOOR[0];
              else {
                col = dx < -1 ? DOOR[3] : dx < 2 ? DOOR[2] : DOOR[1];
                if (Math.abs(dx) < 0.4 && pz < -8.2) col = DOOR[0];
                if (Math.hypot(dx - 2.3, pz + 10.2) < 0.95) col = GOLD[2];
                if (Math.abs(dx) <= 2.3 && pz >= -7.8 && pz <= -3.6) {
                  if (Math.abs(dx) < 0.4 || Math.abs(pz + 5.7) < 0.4) col = DOOR[0];
                  else col = glow > 0.65 ? (dx < 0 && pz > -5.7 ? WHITE : GOLD[3]) : (glow > 0.3 ? GOLD[2] : GOLD[1]);
                }
              }
            }
          }
          if (nx > 0.7) {
            const pzMid = -6.8;
            if (Math.abs(py) <= 4.5 && Math.abs(pz - pzMid) <= 4.2) {
              if (Math.abs(py) > 3.3 || Math.abs(pz - pzMid) > 3.0 || Math.abs(py) < 0.5 || Math.abs(pz - pzMid) < 0.5) col = DOOR[0];
              else col = glow > 0.6 ? GOLD[3] : (glow > 0.25 ? GOLD[2] : GOLD[1]);
            }
          }
        } else if (pId === 3) {
          let bi = Math.min(4, Math.floor(l * 4.7));
          if (pz > 19.0 + roofDy) bi = 5;
          else if (ny > 0.2) {
            const sh = Math.floor((pz - roofDy) * 0.34);
            const sf = ((pz - roofDy) * 0.34) - sh;
            if (sf < 0.16 && pz < 18.0 + roofDy) bi = Math.max(1, bi - 1);
            else if (sf > 0.82 && pz > 3.5 + roofDy) bi = Math.min(4, bi + 1);
          }
          col = (ny > 0.3 && px > -11.5 && px < -9.5 && pz > 8.5 + roofDy && pz < 15.5 + roofDy) ? WHITE : BLUE[bi];
        } else {
          let ci = Math.min(4, Math.floor(l * 4.5));
          if (pz > 20.0 + roofDy) ci = l > 0.5 ? 5 : 2;
          else if (pz > 18.8 + roofDy && pz <= 19.5 + roofDy) ci = 0;
          col = BLUE[ci];
        }
        const idx = sy * S + sx;
        buf[idx] = col;
        oid[idx] = pId;
      }
    }

    for (let y = 6; y < 74; y++) {
      for (let x = 6; x < 74; x++) {
        const i = y * S + x;
        if (!buf[i]) continue;
        let c = buf[i];
        if (oid[i] === 2 && (oid[i - 1] === 3 || oid[i + 1] === 3 || oid[i - S] === 3 || oid[i + S] === 3)) c = BLUE[0];
        out[i] = c;
      }
    }
    for (let y = 5; y < 75; y++) {
      for (let x = 5; x < 75; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (glow > 0.85) spark(25, 48, 2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_home_solid_iso;
},
function(){
const ui_settings_sliders_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const oid = new Uint8Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const TRK = ["#2e3750", "#444f70", "#617096", "#8b9bbf", "#c2d0eb"].map(hx);
  const FILL = ["#12479c", "#1e72d9", "#3fa2ff", "#7fd0ff", "#cceeff"].map(hx);
  const KNOB = ["#0f2e6e", "#1954ba", "#2886f0", "#5cb8ff", "#a8e0ff", "#ffffff"].map(hx);
  const RIM = ["#7d91ba", "#c8d7f0", "#ffffff"].map(hx);

  let partId = 1, hitRow = 0;
  const rowZ = [16.5, 0.0, -16.5];
  const knobXs = [0, 0, 0];

  function sliderSDF(x, y, z) {
    let d = 1e9;
    partId = 1;
    hitRow = 0;
    for (let r = 0; r < 3; r++) {
      const rz = rowZ[r];
      if (Math.abs(z - rz) > 9.5) continue;
      const kx = knobXs[r];
      const tx = Math.max(Math.abs(x) - 19.5, 0);
      const track = Math.max(Math.hypot(tx, z - rz) - 3.9, Math.abs(y) - 3.8);
      if (track < d) { d = track; partId = x <= kx ? 2 : 1; hitRow = r; }

      const kd = Math.hypot(x - kx, y - 1.5, z - rz) - 6.7;
      if (kd < d) { d = kd; partId = 3; hitRow = r; }

      const rd = Math.max(Math.hypot(x - kx, z - rz) - 7.1, Math.abs(y - 0.8) - 1.65);
      if (rd < d) { d = rd; partId = 4; hitRow = r; }
    }
    return d;
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    knobXs[0] = -8.5 + Math.sin(ph) * 10.5;
    knobXs[1] = 8.0 + Math.sin(ph + 2.15) * 10.5;
    knobXs[2] = -3.0 + Math.sin(ph + 4.25) * 10.5;

    const OX = 40, OY = 40;
    buf.fill(0);
    oid.fill(0);
    out.fill(0);

    for (let sy = 6; sy < 74; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 6; sx < 74; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        let tt = 9.0 - Y0;
        const ylo = -4.2 - Y0;
        let hit = false;
        for (let i = 0; i < 12; i++) {
          const f = sliderSDF(X0 + tt, Y0 + tt, tt);
          if (f <= 0.12) { hit = true; break; }
          tt -= Math.max(0.65, f * 0.78);
          if (tt < ylo) break;
        }
        if (!hit) continue;

        const px = X0 + tt, py = Y0 + tt, pz = tt;
        const f0 = sliderSDF(px, py, pz);
        const pId = partId, r = hitRow;
        const e = 0.35;
        const gx = sliderSDF(px + e, py, pz) - f0;
        const gy = sliderSDF(px, py + e, pz) - f0;
        const gz = sliderSDF(px, py, pz + e) - f0;
        const nl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / nl, ny = gy / nl, nz = gz / nl;
        const l = Math.max(0, Math.min(1, (nx * -0.26 + ny * 0.52 + nz * 0.81 + 0.38) / 1.32));

        let col;
        if (pId === 1) {
          col = (ny > 0.7 && Math.abs(pz - rowZ[r]) < 1.8) ? TRK[0] : TRK[Math.min(4, Math.floor(l * 4.5))];
        } else if (pId === 2) {
          col = (ny > 0.7 && pz - rowZ[r] > 0.5 && pz - rowZ[r] < 2.2) ? FILL[4] : FILL[Math.min(4, Math.floor(l * 4.8))];
        } else if (pId === 3) {
          const dx = px - knobXs[r], dz = pz - rowZ[r];
          if (ny > 0.25 && Math.hypot(dx + 1.8, dz - 2.3) < 1.65) col = WHITE;
          else if (ny > 0.25 && Math.hypot(dx + 1.2, dz - 1.5) < 3.1) col = KNOB[4];
          else col = KNOB[Math.min(4, Math.floor(l * 5.0))];
        } else {
          col = RIM[Math.min(2, Math.floor(l * 3.1))];
        }
        const idx = sy * S + sx;
        buf[idx] = col;
        oid[idx] = pId * 4 + r;
      }
    }

    for (let y = 6; y < 74; y++) {
      for (let x = 6; x < 74; x++) {
        const i = y * S + x;
        if (!buf[i]) continue;
        let c = buf[i];
        if ((oid[i] >> 2) <= 2 && ((oid[i - 1] >> 2) >= 3 || (oid[i + 1] >> 2) >= 3 || (oid[i - S] >> 2) >= 3 || (oid[i + S] >> 2) >= 3)) c = OUT;
        out[i] = c;
      }
    }
    for (let y = 5; y < 75; y++) {
      for (let x = 5; x < 75; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_settings_sliders_iso;
}
]);
