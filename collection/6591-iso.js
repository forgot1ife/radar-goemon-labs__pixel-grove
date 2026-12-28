window.pixelBatch("6591-iso",[
function(){
const embroidered_slipper_pair_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#17182b",N0:"#1a244f",N1:"#2b3e7d",N2:"#637fd4",S:"#5c422c",R:"#eb4646",Y:"#ffd94f"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [39.26 + (x - y) * 1.4857, 33.31 + ((x + y) * 0.5 - z) * 1.4857]; }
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
    
      const t = f % 24, b = Math.sin(t * Math.PI / 12) * 1.5;
      for (const [ox, oy, bb] of [[-9, -8, b], [9, 8, -b]]) {
        box(ox, oy, -6 + bb, 22, 11, 3, "S", "S", "S");
        ellip(ox + 2, oy, -1 + bb, 10, 6, 5, "N2", "N1", "N0");
        vox("R", ox + 5, oy, 4 + bb); vox("Y", ox + 3, oy, 4 + bb);
      }
    
    flush();
    return canvas;
  };
})();
return embroidered_slipper_pair_iso;
},
function(){
const chilled_barley_tea_jug_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#241816",G0:"#768c9e",G1:"#c7e0f2",T0:"#4a2310",T1:"#824018",T2:"#d97b28",L:"#f5f8fc",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.00 + (x - y) * 1.1345, 42.27 + ((x + y) * 0.5 - z) * 1.1345]; }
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
    
      const t = f % 24, p = t / 24;
      cyl(0, 0, -14, 21, 14, "T2", "T2", "T0", 12);
      cyl(0, 0, 7, 10, 10, "G1", "G1", "G0", 10);
      cyl(0, 0, 17, 4, 11, "L", "L", "G0", 10.5);
      box(14, 0, -6, 5, 4, 16, "G1", "G1", "G0");
      // Visible cool condensation droplet sliding down outer pitcher glass
      box(-3, 13.5, 6 - p * 18, 2.5, 1.5, 3.5, "W", "G1", "G1");
      box(4, 13.2, 2 - ((p + 0.5) % 1) * 14, 2, 1.5, 2.8, "W", "G1", "G1");
    
    flush();
    return canvas;
  };
})();
return chilled_barley_tea_jug_iso;
},
function(){
const tin_climbing_monkey_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#241821",B0:"#5c311c",B1:"#a15c34",F:"#f2c5a0",R:"#d93b34",C:"#c9ad7c"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [43.18 + (x - y) * 1.2735, 45.09 + ((x + y) * 0.5 - z) * 1.2735]; }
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
    
      const t = f % 24, z = -10 + (t < 14 ? t / 13 : (23 - t) / 9) * 20;
      beam("C", 0, 0, -18, 0, 0, 26, 2.2);
      box(0, 3, z, 11, 8, 9, "R", "R", "B0");
      ellip(0, 3, z + 9, 7, 6.5, 6.5, "F", "B1", "B0");
      box(-9, 3, z + 2, 5, 4, 4, "B1", "B1", "B0");
      box(9, 3, z + 2, 5, 4, 4, "B1", "B1", "B0");
    
    flush();
    return canvas;
  };
})();
return tin_climbing_monkey_iso;
},
function(){
const ice_skate_blade_guard_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d2133",W0:"#9aa8bd",W1:"#d8e3f2",W2:"#ffffff",S:"#95a3bd",R:"#e03538",H:"#7a5032"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.00 + (x - y) * 1.1143, 42.79 + ((x + y) * 0.5 - z) * 1.1143]; }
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
    
      const t = f % 24, g = -16 + (t / 24) * 32;
      box(0, 0, -14, 34, 6, 4.5, "R", "R", "K");
      box(0, 0, -9.5, 30, 3, 4, "S", "S", "W0");
      box(0, 0, -5.5, 28, 11, 3, "H", "H", "K");
      box(2, 0, -2.5, 24, 10, 9, "W2", "W1", "W0");
      box(-7, 0, 6.5, 11, 10, 14, "W2", "W1", "W0");
      vox("W2", g, 3.2, -9.5);
    
    flush();
    return canvas;
  };
})();
return ice_skate_blade_guard_iso;
},
function(){
const glass_dolphin_figurine_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#182b47",C0:"#2368ad",C1:"#4ca8ed",C2:"#a6e4ff",W:"#ffffff",B:"#99bfd9"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [38.30 + (x - y) * 1.1345, 41.13 + ((x + y) * 0.5 - z) * 1.1345]; }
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
    
      const t = f % 24, g = -14 + (t / 24) * 28;
      cyl(0, 0, -14, 4, 15, "W", "B", "C0", 15);
      beam("B", 0, 0, -10, 0, 0, 3, 2.5);
      for (let i = 0; i <= 18; i++) {
        const a = Math.PI * 1.15 - (i / 18) * Math.PI * 0.95;
        const x = Math.cos(a) * 16, z = 3 + Math.sin(a) * 17;
        ellip(x, 0, z, 4.5, 4.5, 4.5, Math.abs(x - g) < 5 ? "W" : "C2", "C1", "C0");
      }
      box(16, 0, -1, 7, 10, 3, "C2", "C1", "C0");
    
    flush();
    return canvas;
  };
})();
return glass_dolphin_figurine_iso;
},
function(){
const wooden_agogos_pair_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#2b1a14",W0:"#54301c",W1:"#8a5230",W2:"#d99b56",S:"#8c98ad",G:"#9be854"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [35.84 + (x - y) * 1.3867, 37.23 + ((x + y) * 0.5 - z) * 1.3867]; }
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
    
      const t = f % 20, h = t < 10 ? 0 : 1;
      beam("S", -14, 0, -4, -14, 0, 10, 2.0);
      beam("W1", -14, 0, 9, 12, -5, 16, 6.0);
      beam("W2", -14, 0, -3, 15, 6, -3, 7.2);
      beam("W2", 2, 14, -14, 6, 6, h ? -2 : 12, 2.2);
      if (t % 10 < 3) ellip(h ? 18 : 15, h ? 6 : -5, h ? -2 : 17, 3, 3, 3, "G", "G", "W2");
    
    flush();
    return canvas;
  };
})();
return wooden_agogos_pair_iso;
},
function(){
const raw_citrine_cluster_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#2b1d14",M0:"#7c7f8c",M1:"#c9ccd6",C1:"#d97b16",C2:"#ffcb47",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.00 + (x - y) * 1.0947, 38.36 + ((x + y) * 0.5 - z) * 1.0947]; }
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
    
      const t = f % 28, g = Math.floor(t / 5) % 5;
      box(0, 0, -14, 30, 24, 9, "M1", "M1", "M0");
      const pts = [[-10,0,18],[-2,-6,25],[8,-3,21],[-4,7,17],[10,6,14]];
      pts.forEach(([x, y, h], i) => cyl(x, y, -5, h, 4.5, i === g ? "W" : "C2", "C2", "C1", 1.2));
    
    flush();
    return canvas;
  };
})();
return raw_citrine_cluster_iso;
},
function(){
const wooden_shoe_tree_pair_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#2b1a14",W0:"#7a4522",W1:"#b86e3b",W2:"#ebad70",S:"#c4d0e3",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [39.50 + (x - y) * 1.0065, 36.98 + ((x + y) * 0.5 - z) * 1.0065]; }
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
    
      const t = f % 24, dx = Math.sin(t * Math.PI / 12) * 2;
      for (const [oy, dd] of [[-8, dx], [8, -dx]]) {
        ellip(-11, oy, -3, 9, 5.5, 5, "W2", "W1", "W0");
        beam("S", -3, oy, -3, 12 + dd, oy, -3, 2.0);
        ellip(14 + dd, oy, -3, 4.5, 4.5, 4.5, "W2", "W1", "W0");
      }
    
    flush();
    return canvas;
  };
})();
return wooden_shoe_tree_pair_iso;
},
function(){
const wind_leaf_vortex_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#182921",G1:"#3b963d",G2:"#96e86b",W0:"#9bd2e8",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [37.31 + (x - y) * 1.0759, 46.46 + ((x + y) * 0.5 - z) * 1.0759]; }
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
    
      const t = f % 20, ph = t * Math.PI / 10;
      for (let i = 0; i < 6; i++) {
        const p = ((t / 20) + i / 6) % 1;
        const z = -14 + p * 36, r = 5 + p * 14, a = ph * 2 + i * 2.1;
        box(Math.cos(a) * r, Math.sin(a) * r, z, 4, 4, 2, "G2", "G1", "G1");
        beam("W", Math.cos(a + 1.2) * r, Math.sin(a + 1.2) * r, z, Math.cos(a + 1.8) * r, Math.sin(a + 1.8) * r, z, 1.4);
      }
    
    flush();
    return canvas;
  };
})();
return wind_leaf_vortex_iso;
},
function(){
const river_bamboo_raft_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d241e",G0:"#335c2a",G1:"#5e963d",G2:"#a6db69",C:"#d9b272",B0:"#1f649e",B1:"#52b0f5",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.00 + (x - y) * 0.8789, 29.89 + ((x + y) * 0.5 - z) * 0.8789]; }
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
    
      const t = f % 24, b = Math.sin(t * Math.PI / 12) * 1.4;
      box(0, 0, -14, 40, 28, 5, "B1", "B0", "B0");
      for (let i = -8; i <= 8; i += 4) beam("G2", -17, i, -7 + b, 17, i, -7 + b, 3.6);
      beam("C", -9, -10, -5 + b, -9, 10, -5 + b, 1.6);
      beam("C", 9, -10, -5 + b, 9, 10, -5 + b, 1.6);
      cyl(-1, 0, -4 + b, 8, 8, "C", "C", "G0", 1);
      beam("G2", 6, 4, -5 + b, 18, 12, 16 + b, 2.0);
    
    flush();
    return canvas;
  };
})();
return river_bamboo_raft_iso;
}
]);
