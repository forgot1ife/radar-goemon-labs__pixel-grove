window.pixelBatch("6561-iso",[
function(){
const iced_matcha_lemonade_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1f2424",G0:"#768c9e",G1:"#c7e0f2",W:"#ffffff",L1:"#f7ca28",L2:"#ffe966",M0:"#234f24",M1:"#47963c",M2:"#8ce066",S:"#e85648"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.00 + (x - y) * 1.1143, 43.90 + ((x + y) * 0.5 - z) * 1.1143]; }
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
    
      const t = f % 24;
      cyl(0, 0, -14, 14, 13, "L2", "L2", "L1", 13);
      cyl(0, 0, 0, 14, 13, "M2", "M1", "M0", 13.5);
      cyl(0, 0, 14, 4, 14, "", "G1", "G0", 14);
      // Floating ice cubes + lemon + straw
      box(-4, 2, 13 + Math.sin(t * Math.PI / 12), 6, 6, 5, "W", "G1", "G0");
      ellip(-11, -3, 16, 6, 3, 6, "W", "L2", "L1");
      beam("S", 3, 0, 8, 9, -4, 27, 2.2);
    
    flush();
    return canvas;
  };
})();
return iced_matcha_lemonade_iso;
},
function(){
const windup_crawling_turtle_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d261c",G0:"#235224",G1:"#3e8732",G2:"#87d459",Y:"#ffd042",S:"#b8c4d9"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [39.46 + (x - y) * 1.0759, 36.77 + ((x + y) * 0.5 - z) * 1.0759]; }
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
      ellip(0, 0, -4, 15, 13, 11, "G2", "G1", "G0");
      box(0, 0, 6, 7, 7, 2, "Y", "Y", "G1");
      ellip(15, 0, -4, 6, 6, 5, "G2", "G1", "G0");
      for (const [lx, ly, d] of [[-9,-11,st],[9,-11,-st],[-9,11,-st],[9,11,st]]) box(lx + d, ly, -10, 5, 5, 5, "G1", "G1", "G0");
      box(-17, 0, -1, 5, 2 + Math.abs(Math.cos(t * Math.PI / 4)) * 5, 8, "S", "S", "G0");
    
    flush();
    return canvas;
  };
})();
return windup_crawling_turtle_iso;
},
function(){
const archery_arm_guard_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#241614",L0:"#4f2b1c",L1:"#7d462b",L2:"#c4844e",R:"#d63532",S:"#dce5f5",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.00 + (x - y) * 1.2235, 42.45 + ((x + y) * 0.5 - z) * 1.2235]; }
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
    
      const t = f % 24, g = Math.floor(t / 8) % 3;
      cyl(0, 0, -14, 30, 11, "L2", "L1", "L0", 14);
      for (let i = 0; i < 3; i++) {
        cyl(0, 0, -9 + i * 10, 4, 12.5 + i * 1, "", "R", "R", 12.5 + i * 1);
        box(10, 7, -9 + i * 10, 5, 3, 5, i === g ? "W" : "S", "S", "S");
      }
    
    flush();
    return canvas;
  };
})();
return archery_arm_guard_iso;
},
function(){
const stained_glass_leaf_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#241b24",R:"#d9322c",O:"#f27f1d",Y:"#ffd942",L:"#2c3040",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [39.31 + (x - y) * 1.3867, 48.32 + ((x + y) * 0.5 - z) * 1.3867]; }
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
    
      const t = f % 24, g = Math.floor(t / 6) % 4;
      // 3D beveled stained glass maple leaf hanging diagonally in iso space
      box(0, 0, 12, 10, 5, 11, g === 0 ? "W" : "R", "R", "O");
      box(-11, 0, 2, 12, 5, 10, g === 1 ? "W" : "O", "O", "R");
      box(11, 0, 2, 12, 5, 10, g === 2 ? "W" : "O", "O", "R");
      box(0, 0, 0, 14, 6, 13, g === 3 ? "W" : "Y", "Y", "O");
      beam("L", 0, 0, -14, 0, 0, 24, 1.8);
    
    flush();
    return canvas;
  };
})();
return stained_glass_leaf_iso;
},
function(){
const bamboo_jaw_harp_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d261a",B0:"#3b592c",B1:"#669142",B2:"#a8db6b",C:"#d9b272",A:"#78d8ff",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.56 + (x - y) * 1.1143, 38.33 + ((x + y) * 0.5 - z) * 1.1143]; }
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
    
      const t = f % 20, vib = (t >= 3 && t < 15) ? Math.sin(t * 2.5) * 2.2 : 0;
      box(0, -5, -4, 38, 4, 5, "B2", "B1", "B0");
      box(0, 5, -4, 38, 4, 5, "B2", "B1", "B0");
      box(-17, 0, -4, 6, 10, 5, "B2", "B1", "B0");
      box(17, 0, -4, 6, 10, 5, "B2", "B1", "B0");
      beam(vib ? "W" : "B2", -14, 0, -1 + vib, 14, 0, -1, 1.6);
      beam("C", -20, 0, -2, -22, 4, -14, 1.2);
      if (vib) ellip(0, 0, 8, 9, 9, 1, "A", "A", "W");
    
    flush();
    return canvas;
  };
})();
return bamboo_jaw_harp_iso;
},
function(){
const natural_indigo_skein_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#14182e",I0:"#182452",I1:"#2c4ca3",I2:"#5c9be0",I3:"#b3e0ff",T:"#f0e6d2"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.00 + (x - y) * 1.3565, 39.32 + ((x + y) * 0.5 - z) * 1.3565]; }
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
    
      const t = f % 24, g = -14 + (t / 24) * 28;
      // 3D twisted standing cotton indigo yarn skein
      for (let i = 0; i < 6; i++) {
        const z = -14 + i * 5.5, ph = i * 1.1;
        ellip(Math.sin(ph) * 4, Math.cos(ph) * 3, z, 8, 7, 4.5, Math.abs(z - g) < 5 ? "I3" : "I2", "I1", "I0");
      }
      cyl(0, 0, -1, 4, 11, "T", "T", "T", 11);
    
    flush();
    return canvas;
  };
})();
return natural_indigo_skein_iso;
},
function(){
const ceramic_tea_scoop_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d2429",W0:"#9aa8bd",W1:"#d1dce8",W2:"#ffffff",G0:"#1f5228",G1:"#499e42",G2:"#9be86b"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [45.67 + (x - y) * 1.8909, 36.22 + ((x + y) * 0.5 - z) * 1.8909]; }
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
    
      const t = f % 24, gl = -12 + (t / 24) * 24;
      // 3D white porcelain boat scoop + piled green tea leaves
      ellip(-6, -3, -2, 13, 9, 5, "W2", "W1", "W0");
      ellip(-6, -3, 1, 9, 6, 3.5, "G2", "G1", "G0");
      beam("W1", 5, 2, -1, 20, 12, 2, 3.8);
      vox("W2", gl * 0.5, gl * 0.3, 3);
    
    flush();
    return canvas;
  };
})();
return ceramic_tea_scoop_iso;
},
function(){
const aurora_veil_wave_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#122138",G0:"#1d6b66",G1:"#2cb598",G2:"#6df0c2",P1:"#6d52ba",P2:"#c4adff",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.00 + (x - y) * 0.9600, 41.44 + ((x + y) * 0.5 - z) * 0.9600]; }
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
    
      const t = f % 32, ph = t * Math.PI / 16;
      for (let x = -20; x <= 20; x += 2.5) {
        const y = Math.sin(x * 0.16 + ph) * 8;
        box(x, y, -8, 3, 3, 10, "G2", "G2", "G1");
        box(x, y, 2, 3, 3, 9, "P2", "P1", "G0");
      }
      vox("W", Math.sin(ph) * 14, -4, 15);
    
    flush();
    return canvas;
  };
})();
return aurora_veil_wave_iso;
},
function(){
const compact_electric_tug_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d1e2b",Y0:"#b87614",Y1:"#ebb024",Y2:"#ffdc54",B:"#3082e8",G:"#8cd8ff",S:"#2c3242",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.00 + (x - y) * 1.0947, 34.53 + ((x + y) * 0.5 - z) * 1.0947]; }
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
    
      const t = f % 16, b = (t % 4 < 2) ? 0 : 1;
      box(0, 0, -9 + b, 34, 20, 8, "Y2", "Y1", "Y0");
      box(6, 0, -1 + b, 18, 18, 11, "Y2", "Y1", "Y0");
      box(15.2, 0, 2 + b, 1.5, 14, 6, "G", "G", "B");
      cyl(6, 0, 10 + b, 5, 3.5, t % 8 < 4 ? "W" : "B", "B", "S", 3.5);
      for (const [wx, wy] of [[-11,-10],[11,-10],[-11,10],[11,10]]) box(wx, wy, -13, 8, 4, 8, "S", "S", "S");
    
    flush();
    return canvas;
  };
})();
return compact_electric_tug_iso;
},
function(){
const stealth_eye_meter_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#182033",S0:"#54627a",S1:"#8e9cb8",S2:"#e3ecf7",B:"#3a7cd4",C:"#a8e8ff",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function proj(x, y, z) { return [40.00 + (x - y) * 1.0576, 43.70 + ((x + y) * 0.5 - z) * 1.0576]; }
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
    
      const t = f % 32, closed = (t >= 12 && t < 24);
      // 3D silver eye badge floating horizontally angled
      ellip(0, 0, 2, 20, 12, 6, "S2", "S1", "S0");
      if (!closed) {
        ellip(0, 0, 6, 7.5, 7.5, 3.5, "C", "B", "K");
        vox("W", -3, -2, 9);
      } else {
        beam("K", -14, 0, 8, 14, 0, 8, 2.0);
        for (let a = 0; a < Math.PI * 2; a += 0.5) vox("C", Math.cos(a) * 23, Math.sin(a) * 16, 4);
      }
    
    flush();
    return canvas;
  };
})();
return stealth_eye_meter_iso;
}
]);
