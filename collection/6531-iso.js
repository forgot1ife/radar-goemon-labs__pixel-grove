window.pixelBatch("6531-iso",[
function(){
const tin_drummer_bear_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#221824",B0:"#6e3b24",B1:"#9f5a36",B2:"#cf8250",R0:"#8c1e24",R1:"#cc2f33",R2:"#f25f52",U0:"#1e3d6b",U1:"#3162a3",G:"#f0c143",W:"#faf7f0"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [43.52 + (x - y) * 1.0065, 43.52 + ((x + y) * 0.5 - z) * 1.0065]; }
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
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 16, hL = t < 8 ? 3 : 0, hR = t >= 8 ? 3 : 0;
      // Legs & shiny shoes
      box(-5, 0, -16, 6, 6, 9, "U1", "U1", "U0");
      box(5, 0, -16, 6, 6, 9, "U1", "U1", "U0");
      box(-5, 2, -19, 6, 8, 3, "R2", "R1", "R0");
      box(5, 2, -19, 6, 8, 3, "R2", "R1", "R0");
      // Red vest body & wind-up key
      box(0, 0, -7, 17, 13, 15, "R2", "R1", "R0");
      box(-12, -2, -2, 6, 2, 8, "G", "G", "G");
      // Round bear head & ears
      ellip(0, 0, 15, 10, 9, 9, "B2", "B1", "B0");
      ellip(-9, -2, 23, 4, 3, 4, "B2", "B1", "B0");
      ellip(9, -2, 23, 4, 3, 4, "B2", "B1", "B0");
      ellip(2, 7, 13, 4, 3, 3, "B2", "B2", "B1");
      vox("K", 2, 10, 14);
      // Striped marching drum in front
      cyl(0, 10, -6, 9, 8.5, "W", "R1", "R0", 8.5);
      // Moving sticks
      beam("G", -10, 2, 4, -4, 11, 5 - hL, 1.5);
      beam("G", 10, 2, 4, 4, 11, 5 - hR, 1.5);
      if (t % 8 === 1) ellip(hL ? -4 : 4, 11, 6, 2, 2, 2, "W", "G", "G");
    
    flush();
    return canvas;
  };
})();
return tin_drummer_bear_iso;
},
function(){
const bouldering_crash_pad_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d2030",B0:"#183f7a",B1:"#2868c7",B2:"#63a6f5",O0:"#9e3d14",O1:"#e0621e",O2:"#ff9c4d",S:"#384052",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [39.58 + (x - y) * 0.8432, 37.47 + ((x + y) * 0.5 - z) * 0.8432]; }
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
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, dip = Math.round(Math.sin(t * Math.PI / 12) * 1.5);
      // Blue & orange thick folding bouldering crash pad at strict 2:1 iso angle
      box(-10, 0, -8, 19, 32, 10, "B2", "B1", "B0");
      box(10, 0, -8, 19, 32, 10, "O2", "O1", "O0");
      box(0, 0, -8 - (dip > 0 ? 1 : 0), 2, 32, 10, "S", "S", "S");
      // Buckles on front side
      box(-6, 16, -6, 4, 2, 6, "S", "W", "S");
      box(6, 16, -6, 4, 2, 6, "S", "W", "S");
      // Chalk puff rising on bounce
      if (t >= 1 && t < 13) {
        const u = (t - 1) / 11;
        ellip(0, 0, 5 + u * 10, 3, 3, 3, "W", "W", "B2");
      }
    
    flush();
    return canvas;
  };
})();
return bouldering_crash_pad_iso;
},
function(){
const woven_straw_star_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#382319",S0:"#9c6c25",S1:"#cf9a38",S2:"#f0c85d",S3:"#ffeb99",R:"#d63532"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [40.59 + (x - y) * 1.1774, 47.06 + ((x + y) * 0.5 - z) * 1.1774]; }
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
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 32, ang = Math.sin(t * Math.PI / 16) * 0.25;
      // 3D layered woven straw star tilted upright in iso space
      for (let k = 0; k < 8; k++) {
        const a = ang + k * Math.PI / 4, r = k % 2 ? 17 : 22;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        beam(k % 2 ? "S1" : "S2", 0, 0, 6, x, 0, 6 + z, 2.8);
        beam("R", x * 0.65, 1, 6 + z * 0.65, x * 0.72, 1, 6 + z * 0.72, 2.6);
      }
      box(0, 0, 1, 10, 6, 10, "S3", "S2", "S0");
      ellip(0, 3, 6, 4, 2, 4, "R", "R", "S0");
    
    flush();
    return canvas;
  };
})();
return woven_straw_star_iso;
},
function(){
const ceramic_udu_shaker_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#2b1817",C0:"#5e281d",C1:"#91412a",C2:"#c96942",C3:"#f2ba96",P:"#f2e1c4",H:"#241313",O:"#ff9c2b"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [40.00 + (x - y) * 1.1345, 46.24 + ((x + y) * 0.5 - z) * 1.1345]; }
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
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 20, dx = Math.sin(t * Math.PI / 10) * 2.5;
      // Round terracotta udu pot body + neck + port hole
      ellip(dx, 0, 1, 16, 16, 15, "C3", "C2", "C0");
      // Painted geometric white ring band
      cyl(dx, 0, 0, 3, 16.5, "", "P", "P", 16.5);
      cyl(dx, 0, 14, 7, 6.5, "H", "C2", "C0", 8.5);
      ellip(dx + 9, 10, 3, 4.5, 4.5, 5, "H", "H", "C0");
      // Popping orange sound beads
      if (t % 10 < 5) {
        const u = (t % 5) / 4;
        ellip(dx - 17 - u * 4, 0, 7 + u * 8, 2.5, 2.5, 2.5, "O", "O", "C1");
      } else {
        const u = ((t - 5) % 5) / 4;
        ellip(dx + 17 + u * 4, 0, 7 + u * 8, 2.5, 2.5, 2.5, "O", "O", "C1");
      }
    
    flush();
    return canvas;
  };
})();
return ceramic_udu_shaker_iso;
},
function(){
const bundled_cinnamon_bark_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#291514",B0:"#4c1f16",B1:"#7a331d",B2:"#a84b26",B3:"#e89d68",T0:"#8c6230",T1:"#e0bf78",A:"#ffda66",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [40.58 + (x - y) * 1.1556, 46.36 + ((x + y) * 0.5 - z) * 1.1556]; }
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
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 30, ph = t * Math.PI / 15;
      // Stacked 3D cinnamon bark rolls angled across iso plane
      for (const [oy, oz] of [[-5, -4], [5, -4], [0, 3], [-4, 4]]) {
        beam("B2", -17, oy, oz, 17, oy, oz, 6.0);
        ellip(-17, oy, oz, 3.2, 3.2, 3.2, "B3", "B0", "B0");
      }
      // Hemp twine band wrapping bundle center
      box(0, 0, -8, 6, 17, 16, "T1", "T1", "T0");
      box(0, 9, -2, 7, 3, 6, "T1", "T1", "T0");
      // Rising scent sparkles
      const p = (t % 15) / 15;
      ellip(-6 + Math.sin(ph) * 3, 0, 12 + p * 12, 2, 2, 2, "W", "A", "A");
      ellip(7, Math.cos(ph) * 3, 10 + p * 10, 1.5, 1.5, 1.5, "W", "A", "A");
    
    flush();
    return canvas;
  };
})();
return bundled_cinnamon_bark_iso;
},
function(){
const enamel_soap_bucket_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d2436",E0:"#9eb0c9",E1:"#d1dce8",E2:"#f7faff",R0:"#1b488f",R1:"#2b72cc",B1:"#6dc8ff",B2:"#d6f4ff",H:"#ba7d48",M:"#7887a3"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [40.00 + (x - y) * 1.0400, 44.68 + ((x + y) * 0.5 - z) * 1.0400]; }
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
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, ph = t * Math.PI / 12;
      cyl(0, 0, -14, 24, 13, "B1", "E2", "E0", 17.5);
      cyl(0, 0, -14, 3, 13.5, "", "R1", "R0", 13.5);
      cyl(0, 0, 9, 3, 18.5, "R1", "R1", "R0", 18.5);
      cyl(0, 0, 9, 2.5, 15.5, "B1", "B1", "R0", 15.5);
      // Floating bubbles
      ellip(-5, -2, 13 + Math.sin(ph) * 2, 4.5, 4.5, 4.5, "E2", "B2", "B1");
      ellip(5, 3, 14 - Math.sin(ph) * 2, 3.8, 3.8, 3.8, "E2", "B2", "B1");
      // Handle arc & wooden grip
      for (let a = 0; a <= Math.PI; a += 0.14) beam("M", Math.cos(a) * 18, 0, 11 + Math.sin(a) * 18, Math.cos(a + 0.14) * 18, 0, 11 + Math.sin(a + 0.14) * 18, 1.4);
      beam("H", -5, 0, 29, 5, 0, 29, 3.2);
    
    flush();
    return canvas;
  };
})();
return enamel_soap_bucket_iso;
},
function(){
const moon_crescent_wave_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#132347",C0:"#19489e",C1:"#2580de",C2:"#5cc5ff",C3:"#a8ebff",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [39.46 + (x - y) * 1.0759, 42.15 + ((x + y) * 0.5 - z) * 1.0759]; }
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
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 18, s = Math.sin(t * Math.PI / 9) * 3;
      // 3D thick sweeping crescent energy blade soaring diagonally in iso
      for (let a = -1.2; a <= 1.2; a += 0.08) {
        const x = Math.cos(a) * 21 + s - 3, z = Math.sin(a) * 22 + 4;
        const thick = Math.max(1.5, Math.cos(a * 1.1) * 6.5);
        box(x, 0, z, thick, 7, thick, "W", "C3", "C1");
      }
      // Trailing blue sparks
      for (let i = 0; i < 4; i++) {
        const p = ((t + i * 4.5) % 18) / 18;
        box(-8 - p * 14, -3 + i * 2, -8 + i * 7, 2.5, 2.5, 2.5, "W", "C3", "C1");
      }
    
    flush();
    return canvas;
  };
})();
return moon_crescent_wave_iso;
},
function(){
const mountain_cable_basket_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1f1c2e",S0:"#4b5369",S1:"#8e9cb8",Y0:"#b87616",Y1:"#ebb024",Y2:"#ffdc5e",W0:"#664026",W1:"#9e693f"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [40.52 + (x - y) * 1.0400, 46.76 + ((x + y) * 0.5 - z) * 1.0400]; }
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
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, sw = Math.sin(t * Math.PI / 12) * 3;
      // Diagonal overhead steel cable across iso
      beam("S0", -24, 0, 22, 24, 0, 28, 2.6);
      cyl(sw * 0.5, 0, 23, 3, 4.5, "S1", "S1", "S0", 4.5);
      beam("S0", sw * 0.5, 0, 23, sw, 0, 10, 2.2);
      // Open yellow steel basket cabin
      box(sw, 0, -10, 24, 18, 9, "Y2", "Y1", "Y0");
      box(sw, 0, -1, 20, 14, 3, "W1", "W1", "W0");
      // Corner cage bars
      for (const [bx, by] of [[-11,-8],[11,-8],[-11,8],[11,8]]) beam("Y1", sw + bx, by, -1, sw + bx, by, 10, 1.8);
      box(sw, 0, 9, 25, 19, 2, "Y2", "Y1", "Y0");
    
    flush();
    return canvas;
  };
})();
return mountain_cable_basket_iso;
},
function(){
const poison_vial_warning_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1f1329",F0:"#4a2b61",F1:"#784d96",F2:"#c49ce0",D:"#241133",P1:"#6d1f9c",P2:"#a63be0",P3:"#e094ff",G:"#99e858",W:"#fff2ff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [40.00 + (x - y) * 0.9043, 40.45 + ((x + y) * 0.5 - z) * 0.9043]; }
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
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, p = (t % 12) / 11;
      // Thick 3D circular status badge disc
      cyl(0, 0, -8, 8, 23, "F2", "F1", "F0", 23);
      cyl(0, 0, 0, 1, 18, "D", "D", "D", 18);
      // 3D standing glossy purple poison drop
      ellip(0, 0, 8, 10, 10, 10, "P3", "P2", "P1");
      cyl(0, 0, 14, 10, 6, "P3", "P2", "P1", 1.5);
      // Rising green toxic bubbles
      ellip(-9, 6, 4 + p * 12, 3, 3, 3, "W", "G", "P2");
      ellip(10, -4, 6 + ((t + 6) % 12) * 1.1, 2.5, 2.5, 2.5, "W", "G", "P2");
    
    flush();
    return canvas;
  };
})();
return poison_vial_warning_iso;
},
function(){
const wooden_ferry_pier_hut_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d2133",W0:"#38789e",W1:"#5ca5c9",W2:"#8fd0eb",R0:"#1b2c59",R1:"#2b498c",R2:"#5c87cf",P0:"#593822",P1:"#9e6b40",F:"#e8463e",Wh:"#ffffff",Y:"#ffd85c"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OX = Math.floor(S / 2), OY = Math.floor(S / 2 + 6);
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 2:1 iso projection: x goes down-right, y goes down-left, z goes up
  function proj(x, y, z) { return [40.00 + (x - y) * 0.8320, 41.66 + ((x + y) * 0.5 - z) * 0.8320]; }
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
    const x0 = cx - dx / 2, x1 = cx + dx / 2;
    const y0 = cy - dy / 2, y1 = cy + dy / 2;
    const z0 = cz, z1 = cz + dz;
    // Top face (z = z1)
    if (topC) for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) vox(topC, x, y, z1);
    // Right-front face (x = x1)
    if (rightC) for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(rightC, x1, y, z);
    // Left-front face (y = y1)
    if (leftC) for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) vox(leftC, x, y1, z);
  }
  function cyl(cx, cy, z0, dz, r, topC, sideL, sideR, rTop = r) {
    const z1 = z0 + dz;
    for (let z = z0; z <= z1; z += 0.55) {
      const rr = r + (rTop - r) * ((z - z0) / Math.max(0.1, dz));
      const steps = Math.max(12, Math.ceil(rr * 8));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        const facing = Math.cos(a) + Math.sin(a);
        if (facing < -0.25) continue;
        vox((Math.cos(a) - Math.sin(a)) < 0 ? sideL : sideR, x, y, z);
      }
    }
    if (topC) for (let x = -rTop; x <= rTop; x += 0.5) for (let y = -rTop; y <= rTop; y += 0.5)
      if (x * x + y * y <= rTop * rTop) vox(topC, cx + x, cy + y, z1);
  }
  function ellip(cx, cy, cz, rx, ry, rz, hiC, midC, shC) {
    const maxR = Math.max(rx, ry, rz);
    const steps = Math.ceil(maxR * 3);
    for (let iz = -rz; iz <= rz; iz += 0.7) {
      const zf = 1 - (iz / rz) ** 2;
      if (zf < 0) continue;
      const rad = Math.sqrt(zf);
      const crx = rx * rad, cry = ry * rad;
      for (let ix = -crx; ix <= crx; ix += 0.6) {
        for (let iy = -cry; iy <= cry; iy += 0.6) {
          if ((ix / Math.max(0.1, crx)) ** 2 + (iy / Math.max(0.1, cry)) ** 2 > 1) continue;
          const x = cx + ix, y = cy + iy, z = cz + iz;
          const l = iz / rz - (ix - iy) / (rx * 2.2);
          vox(l > 0.35 ? hiC : l < -0.25 ? shC : midC, x, y, z);
        }
      }
    }
    void steps;
  }
  function beam(c, x0, y0, z0, x1, y1, z1, th = 1.2) {
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u;
      if (th <= 0.8) vox(c, x, y, z);
      else for (let dz = -th * 0.4; dz <= th * 0.4; dz += 0.5) for (let d = -th * 0.4; d <= th * 0.4; d += 0.5) vox(c, x + d, y - d * 0.5, z + dz);
    }
  }
  function flush() {
    px.fill(0);
    const oc = p32.K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = ink[i];
        if (g && p32[g]) px[i] = p32[g];
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-1e9);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, fl = Math.sin(t * Math.PI / 6) * 2;
      // Pier deck pilings + plank deck
      for (const [px, py] of [[-14,-14],[14,-14],[-14,14],[14,14]]) box(px, py, -18, 4, 4, 9, "P1", "P1", "P0");
      box(0, 0, -9, 36, 36, 4, "P1", "P0", "P0");
      // Light blue wooden ticket hut
      box(0, 0, -5, 24, 22, 16, "W2", "W1", "W0");
      box(0, 11, 0, 10, 2, 7, "Y", "Y", "W0");
      box(12, 3, 0, 2, 7, 10, "P1", "P1", "P0");
      // Red/white lifebuoy hanging side
      ellip(-6, 12, 4, 3.5, 2, 3.5, "F", "Wh", "F");
      // Stepped navy pitched roof
      for (let i = 0; i < 6; i++) box(0, 0, 11 + i * 2.2, 28 - i * 3.8, 26 - i * 3.8, 2.4, "R2", "R1", "R0");
      // Flagpole + waving red pennant
      beam("Wh", 0, 0, 24, 0, 0, 34, 1.4);
      box(5, fl * 0.4, 30, 9, 2, 4, "F", "F", "R0");
    
    flush();
    return canvas;
  };
})();
return wooden_ferry_pier_hut_iso;
}
]);
