window.pixelBatch("6571-iso",[
function(){
const round_cob_cottage_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#212026",W0:"#adb0a6",W1:"#e6e3d8",W2:"#ffffff",G0:"#295929",G1:"#4f9c42",G2:"#9ee06e",B:"#3a7ec7",Y:"#ffe270",S:"#78747c"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.00 + (x - y) * 0.9313, 46.52 + ((x + y) * 0.5 - z) * 0.9313]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    pset(c, sx, sy, x + y + z * 0.01);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2, y0 = cy - dy / 2, y1 = cy + dy / 2, z0 = cz, z1 = cz + dz;
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if (Math.cos(a) + Math.sin(a) < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2; if (zf < 0) continue;
      const rad = Math.sqrt(zf), crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) for (let iy = -cry; iy <= cry; iy += 0.6) {
        if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
        const l = iz / rz - (ix - iy) / (rx * 2.2);
        vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, cx + ix, cy + iy, cz + iz);
      }
    }
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0), steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, g = ink[i];
      if (g && p32[g]) px[i] = p32[g];
      else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S])) px[i] = oc;
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 28;
      cyl(0, 0, -14, 15, 16, "W2", "W2", "W0", 15.5);
      box(0, 15.5, -14, 8, 3, 10, "B", "B", "S");
      box(15.5, 0, -8, 3, 6, 6, "Y", "Y", "S");
      ellip(0, 0, 4, 19, 19, 11.5, "G2", "G1", "G0");
      cyl(-7, -9, 10, 12, 3.8, "S", "S", "W0", 3.8);
      const p = (t % 14) / 13;
      ellip(-7 + p * 6, -9, 24 + p * 7, 2.8, 2.8, 2.8, "W2", "W1", "S");
    
    flush();
    return canvas;
  };
})();
return round_cob_cottage_iso;
},
function(){
const jade_flute_wand_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#172621",J0:"#1c5941",J1:"#2f8f66",J2:"#78e0aa",G:"#f0c442",R:"#d93b34",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [41.52 + (x - y) * 1.5220, 43.80 + ((x + y) * 0.5 - z) * 1.5220]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    const dp = x + y + z * 0.01; pset(c, sx, sy, dp); pset(c, sx + 1, sy, dp); pset(c, sx, sy + 1, dp);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2, y0 = cy - dy / 2, y1 = cy + dy / 2, z0 = cz, z1 = cz + dz;
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if (Math.cos(a) + Math.sin(a) < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2; if (zf < 0) continue;
      const rad = Math.sqrt(zf), crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) for (let iy = -cry; iy <= cry; iy += 0.6) {
        if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
        const l = iz / rz - (ix - iy) / (rx * 2.2);
        vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, cx + ix, cy + iy, cz + iz);
      }
    }
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0), steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, g = ink[i];
      if (g && p32[g]) px[i] = p32[g];
      else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S])) px[i] = oc;
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, ph = t * Math.PI / 12;
      beam("J1", -19, -4, -10, 19, 4, 15, 4.5);
      beam("J2", -19, -5, -8, 19, 3, 17, 1.5);
      for (const u of [0.2, 0.72, 0.96]) {
        const x = -19 + 38 * u, y = -4 + 8 * u, z = -10 + 25 * u;
        ellip(x, y, z, 3.2, 3.2, 3.2, "G", "G", "J0");
      }
      beam("R", -19, -4, -10, -21 + Math.sin(ph) * 2, -4, -20, 2.2);
      ellip(18, 4, 22 + Math.sin(ph) * 2, 2.2, 2.2, 2.2, "W", "J2", "J1");
    
    flush();
    return canvas;
  };
})();
return jade_flute_wand_iso;
},
function(){
const blooming_cherry_bud_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#2b1822",B0:"#47261f",B1:"#804935",P0:"#b53668",P1:"#e86896",P2:"#ffc2d9",Y:"#ffd95c",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [38.98 + (x - y) * 1.0230, 46.14 + ((x + y) * 0.5 - z) * 1.0230]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    pset(c, sx, sy, x + y + z * 0.01);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2, y0 = cy - dy / 2, y1 = cy + dy / 2, z0 = cz, z1 = cz + dz;
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if (Math.cos(a) + Math.sin(a) < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2; if (zf < 0) continue;
      const rad = Math.sqrt(zf), crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) for (let iy = -cry; iy <= cry; iy += 0.6) {
        if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
        const l = iz / rz - (ix - iy) / (rx * 2.2);
        vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, cx + ix, cy + iy, cz + iz);
      }
    }
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0), steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, g = ink[i];
      if (g && p32[g]) px[i] = p32[g];
      else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S])) px[i] = oc;
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 30, b = 0.5 - 0.5 * Math.cos(t * Math.PI / 15);
      beam("B1", -20, 6, -12, 20, -6, 12, 3.6);
      ellip(-6, -2, 8, 5, 5, 6, "P2", "P1", "P0");
      const cx = 8, cy = -3, cz = 6;
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 2 / 5, r = 6 + b * 4;
        ellip(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz + 2, 4.5, 4.5, 3, "P2", "P1", "P0");
      }
      ellip(cx, cy, cz + 3, 3, 3, 3, "W", "Y", "P0");
    
    flush();
    return canvas;
  };
})();
return blooming_cherry_bud_iso;
},
function(){
const wooden_yarn_swift_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#2b1a14",W0:"#5c3720",W1:"#915a34",W2:"#d1945c",R:"#d93535",r:"#ff7566"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.62 + (x - y) * 1.2480, 38.75 + ((x + y) * 0.5 - z) * 1.2480]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    const dp = x + y + z * 0.01; pset(c, sx, sy, dp); pset(c, sx + 1, sy, dp); pset(c, sx, sy + 1, dp);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2, y0 = cy - dy / 2, y1 = cy + dy / 2, z0 = cz, z1 = cz + dz;
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if (Math.cos(a) + Math.sin(a) < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2; if (zf < 0) continue;
      const rad = Math.sqrt(zf), crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) for (let iy = -cry; iy <= cry; iy += 0.6) {
        if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
        const l = iz / rz - (ix - iy) / (rx * 2.2);
        vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, cx + ix, cy + iy, cz + iz);
      }
    }
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0), steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, g = ink[i];
      if (g && p32[g]) px[i] = p32[g];
      else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S])) px[i] = oc;
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, a0 = (t / 24) * Math.PI * 2;
      box(0, 0, -16, 18, 14, 4, "W2", "W1", "W0");
      cyl(0, 0, -12, 32, 3, "W2", "W1", "W0", 3);
      for (let k = 0; k < 6; k++) {
        const a = a0 + k * Math.PI / 3;
        const x = Math.cos(a) * 16, y = Math.sin(a) * 16;
        beam("W2", 0, 0, 16, x, y, 2, 1.5);
        beam("W1", 0, 0, -10, x, y, 2, 1.5);
      }
      cyl(0, 0, -1, 6, 16.5, "", "r", "R", 16.5);
    
    flush();
    return canvas;
  };
})();
return wooden_yarn_swift_iso;
},
function(){
const star_jar_firefly_imp_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d2429",G0:"#497a38",G1:"#86c754",G2:"#c9f58c",C:"#c7edff",Y:"#ffe45c",W:"#ffffff",B:"#9e6b3f"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [35.63 + (x - y) * 1.2480, 40.62 + ((x + y) * 0.5 - z) * 1.2480]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    const dp = x + y + z * 0.01; pset(c, sx, sy, dp); pset(c, sx + 1, sy, dp); pset(c, sx, sy + 1, dp);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2, y0 = cy - dy / 2, y1 = cy + dy / 2, z0 = cz, z1 = cz + dz;
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if (Math.cos(a) + Math.sin(a) < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2; if (zf < 0) continue;
      const rad = Math.sqrt(zf), crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) for (let iy = -cry; iy <= cry; iy += 0.6) {
        if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
        const l = iz / rz - (ix - iy) / (rx * 2.2);
        vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, cx + ix, cy + iy, cz + iz);
      }
    }
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0), steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, g = ink[i];
      if (g && p32[g]) px[i] = p32[g];
      else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S])) px[i] = oc;
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, hop = Math.sin(t * Math.PI / 12) * 3;
      box(-14, -4, 4 + hop, 10, 6, 3, "W", "C", "C");
      box(14, -4, 4 + hop, 10, 6, 3, "W", "C", "C");
      ellip(0, 0, 7 + hop, 10, 9, 9, "G2", "G1", "G0");
      vox("K", -3, 8.8, 9 + hop); vox("K", 3, 8.8, 9 + hop);
      vox("Y", -6, 0, 18 + hop); vox("Y", 6, 0, 18 + hop);
      cyl(0, 11, -10 + hop, 12, 6, "B", "C", "C", 6);
      ellip(0, 11, -4 + hop, 3.5, 3.5, 3.5, "W", "Y", "Y");
    
    flush();
    return canvas;
  };
})();
return star_jar_firefly_imp_iso;
},
function(){
const stone_carver_sculptor_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#211c24",H:"#5c3828",F:"#f5c7a3",A0:"#5c6678",A1:"#b8c2d1",M:"#ad7344",S0:"#4d515c",S1:"#9aa0ad",W:"#ffffff",Y:"#ffe46b"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [38.98 + (x - y) * 1.0230, 44.09 + ((x + y) * 0.5 - z) * 1.0230]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    pset(c, sx, sy, x + y + z * 0.01);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2, y0 = cy - dy / 2, y1 = cy + dy / 2, z0 = cz, z1 = cz + dz;
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if (Math.cos(a) + Math.sin(a) < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2; if (zf < 0) continue;
      const rad = Math.sqrt(zf), crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) for (let iy = -cry; iy <= cry; iy += 0.6) {
        if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
        const l = iz / rz - (ix - iy) / (rx * 2.2);
        vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, cx + ix, cy + iy, cz + iz);
      }
    }
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0), steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, g = ink[i];
      if (g && p32[g]) px[i] = p32[g];
      else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S])) px[i] = oc;
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 20, hit = (t >= 5 && t < 10) ? 1 : 0;
      box(-10, -4, -14, 14, 12, 18, "A1", "A1", "A0");
      ellip(-10, -4, 11, 8, 8, 8, "F", "F", "H");
      box(-10, -4, 16, 13, 13, 4, "H", "H", "H");
      beam("W", -3, 0, 2, 7, 4, -2, 1.8);
      box(-1 + hit * 3, 2, 10 - hit * 5, 7, 5, 5, "M", "M", "S0");
      ellip(12, 4, -6, 9, 9, 9, "S1", "S1", "S0");
      if (hit) { vox("Y", 7, 4, 2); vox("W", 10, 6, 4); }
    
    flush();
    return canvas;
  };
})();
return stone_carver_sculptor_iso;
},
function(){
const calendar_sync_loop_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d2133",R:"#e63946",W:"#ffffff",S:"#b8c4d9",B:"#3082e8",G:"#43c46b"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [37.81 + (x - y) * 1.0947, 40.00 + ((x + y) * 0.5 - z) * 1.0947]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    pset(c, sx, sy, x + y + z * 0.01);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2, y0 = cy - dy / 2, y1 = cy + dy / 2, z0 = cz, z1 = cz + dz;
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if (Math.cos(a) + Math.sin(a) < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2; if (zf < 0) continue;
      const rad = Math.sqrt(zf), crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) for (let iy = -cry; iy <= cry; iy += 0.6) {
        if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
        const l = iz / rz - (ix - iy) / (rx * 2.2);
        vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, cx + ix, cy + iy, cz + iz);
      }
    }
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0), steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, g = ink[i];
      if (g && p32[g]) px[i] = p32[g];
      else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S])) px[i] = oc;
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 28, a = (t / 28) * Math.PI * 2;
      // 3D thick angled calendar slate standing upright in iso space
      box(0, 0, -10, 26, 7, 22, "W", "W", "S");
      box(0, 0, 12, 26, 7, 7, "R", "R", "S");
      if (t < 20) { beam("G", -6, 4, -1, -2, 4, -5, 2.2); beam("G", -2, 4, -5, 7, 4, 5, 2.2); }
      // Rotating blue sync beads orbiting corner
      ellip(13 + Math.cos(a) * 8, 5, -6 + Math.sin(a) * 8, 3, 3, 3, "W", "B", "B");
      ellip(13 - Math.cos(a) * 8, 5, -6 - Math.sin(a) * 8, 3, 3, 3, "W", "B", "B");
    
    flush();
    return canvas;
  };
})();
return calendar_sync_loop_iso;
},
function(){
const waddling_platypus_kit_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#241818",B0:"#472b1e",B1:"#704731",B2:"#a8704c",D0:"#454c5e",D1:"#8792ab"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [36.23 + (x - y) * 1.0759, 33.54 + ((x + y) * 0.5 - z) * 1.0759]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    pset(c, sx, sy, x + y + z * 0.01);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2, y0 = cy - dy / 2, y1 = cy + dy / 2, z0 = cz, z1 = cz + dz;
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if (Math.cos(a) + Math.sin(a) < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2; if (zf < 0) continue;
      const rad = Math.sqrt(zf), crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) for (let iy = -cry; iy <= cry; iy += 0.6) {
        if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
        const l = iz / rz - (ix - iy) / (rx * 2.2);
        vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, cx + ix, cy + iy, cz + iz);
      }
    }
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0), steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, g = ink[i];
      if (g && p32[g]) px[i] = p32[g];
      else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S])) px[i] = oc;
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 16, st = Math.sin(t * Math.PI / 8) * 2.5;
      ellip(-14, 0, -4, 9, 6, 3, "B2", "B1", "B0");
      ellip(0, 0, -2, 14, 10, 8, "B2", "B1", "B0");
      ellip(14, 0, 1, 7, 7, 6, "B2", "B1", "B0");
      box(22, 0, -2, 10, 8, 3, "D1", "D1", "D0");
      for (const [fx, fy, d] of [[-7,-10,st],[7,-10,-st],[-7,10,-st],[7,10,st]]) box(fx + d, fy, -10, 5, 5, 3, "D1", "D0", "D0");
    
    flush();
    return canvas;
  };
})();
return waddling_platypus_kit_iso;
},
function(){
const honey_butter_biscuit_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#331d14",B0:"#7d4319",B1:"#bd7228",B2:"#f0b44f",H:"#f08f16",Y:"#ffe86e",W:"#fff9d6"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [41.67 + (x - y) * 1.1143, 38.89 + ((x + y) * 0.5 - z) * 1.1143]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    pset(c, sx, sy, x + y + z * 0.01);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2, y0 = cy - dy / 2, y1 = cy + dy / 2, z0 = cz, z1 = cz + dz;
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if (Math.cos(a) + Math.sin(a) < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2; if (zf < 0) continue;
      const rad = Math.sqrt(zf), crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) for (let iy = -cry; iy <= cry; iy += 0.6) {
        if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
        const l = iz / rz - (ix - iy) / (rx * 2.2);
        vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, cx + ix, cy + iy, cz + iz);
      }
    }
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0), steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, g = ink[i];
      if (g && p32[g]) px[i] = p32[g];
      else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S])) px[i] = oc;
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, d = Math.sin(t * Math.PI / 12) * 3;
      cyl(0, 0, -10, 9, 18, "B2", "B1", "B0", 17.5);
      cyl(0, 0, 0, 10, 17.5, "B2", "B2", "B1", 16.5);
      box(0, 0, 10, 10, 10, 4, "W", "Y", "H");
      box(-9, 15, -4 + d * 0.5, 4, 4, 13, "W", "H", "B0");
      box(14, 9, -2, 4, 4, 10, "W", "H", "B0");
    
    flush();
    return canvas;
  };
})();
return honey_butter_biscuit_iso;
},
function(){
const stretching_cat_paw_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#2b1e21",W0:"#b8b0a6",W1:"#e3ddd3",W2:"#ffffff",C:"#cf8646",P:"#f59eb2",S:"#8f99ab"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [36.69 + (x - y) * 0.9455, 39.05 + ((x + y) * 0.5 - z) * 0.9455]; }
  function pset(c, sx, sy, depth) {
    if (!c) return;
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const idx = yi * S + xi;
    if (depth >= zbuf[idx]) { zbuf[idx] = depth; ink[idx] = c; }
  }
  function vox(c, x, y, z) {
    const [sx, sy] = proj(x, y, z);
    pset(c, sx, sy, x + y + z * 0.01);
  }
  function box(cx, cy, cz, dx, dy, dz, topC, leftC, rightC) {
    const x0 = cx - dx / 2, x1 = cx + dx / 2, y0 = cy - dy / 2, y1 = cy + dy / 2, z0 = cz, z1 = cz + dz;
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if (Math.cos(a) + Math.sin(a) < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2; if (zf < 0) continue;
      const rad = Math.sqrt(zf), crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) for (let iy = -cry; iy <= cry; iy += 0.6) {
        if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
        const l = iz / rz - (ix - iy) / (rx * 2.2);
        vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, cx + ix, cy + iy, cz + iz);
      }
    }
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0), steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, g = ink[i];
      if (g && p32[g]) px[i] = p32[g];
      else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S])) px[i] = oc;
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, s = 0.5 - 0.5 * Math.cos(t * Math.PI / 12);
      // Isometric fluffy paw resting palm-up with spreading toes
      box(-8, 0, -8, 22, 18, 9, "W2", "W1", "W0");
      box(-14, -4, -6, 10, 10, 8, "C", "C", "W0");
      ellip(2, 0, 2, 7, 7, 2.5, "P", "P", "W0");
      for (const oy of [-9, -3, 3, 9]) {
        const tx = 11 + s * 4, ty = oy * (1 + s * 0.35);
        ellip(tx, ty, 0, 4.5, 3.8, 3.5, "P", "W2", "W0");
        if (s > 0.4) beam("S", tx + 3, ty, 0, tx + 7, ty, 2, 1.4);
      }
    
    flush();
    return canvas;
  };
})();
return stretching_cat_paw_iso;
}
]);
