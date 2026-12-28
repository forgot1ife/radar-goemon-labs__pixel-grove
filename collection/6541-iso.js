window.pixelBatch("6541-iso",[
function(){
const silver_compass_amulet_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d1f30",S0:"#556178",S1:"#8e9cb8",S2:"#dce6f5",N:"#1b2c59",B:"#4db8ff",G:"#ffd45c",W:"#ffffff"};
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
  function proj(x, y, z) { return [40.00 + (x - y) * 0.9905, 40.00 + ((x + y) * 0.5 - z) * 0.9905]; }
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
    
      const t = f % 32, a = t < 20 ? Math.sin(t * 0.6) * (1 - t / 20) * 1.3 : 0;
      cyl(0, 0, -7, 9, 21, "S2", "S1", "S0", 21);
      cyl(0, 0, 2, 1.5, 16, "N", "N", "N", 16);
      // Rotating 3D compass needle above dial
      beam("B", 0, 0, 5, Math.sin(a) * 13, -Math.cos(a) * 13, 5, 2.2);
      beam("S2", 0, 0, 5, -Math.sin(a) * 11, Math.cos(a) * 11, 5, 2.0);
      cyl(0, 0, 4, 3, 3.5, "W", "G", "S0", 3);
      // Bail pendant loop
      box(-17, -17, -3, 7, 7, 5, "S2", "S1", "S0");
    
    flush();
    return canvas;
  };
})();
return silver_compass_amulet_iso;
},
function(){
const opening_pine_cone_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#241612",B0:"#3b2217",B1:"#5e3622",B2:"#875130",B3:"#c98a52",S:"#f2cf8a"};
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
  function proj(x, y, z) { return [40.00 + (x - y) * 1.0947, 45.47 + ((x + y) * 0.5 - z) * 1.0947]; }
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
    
      const t = f % 36, open = 0.5 - 0.5 * Math.cos(t * Math.PI / 18);
      for (let tier = 0; tier < 5; tier++) {
        const z = -12 + tier * 7;
        const r = (tier === 0 || tier === 4 ? 7 : tier === 2 ? 12 : 10) + open * (tier > 0 && tier < 4 ? 3 : 0);
        for (let k = 0; k < 6; k++) {
          const a = k * Math.PI / 3 + tier * 0.5;
          box(Math.cos(a) * r, Math.sin(a) * r, z, 7, 7, 5, "B3", "B2", "B0");
          if (open > 0.4 && tier > 0 && tier < 4) vox("S", Math.cos(a) * (r - 2), Math.sin(a) * (r - 2), z + 5.5);
        }
      }
      box(0, 0, 22, 5, 5, 6, "B2", "B1", "B0");
    
    flush();
    return canvas;
  };
})();
return opening_pine_cone_iso;
},
function(){
const wooden_butter_paddle_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#382315",W0:"#8a562c",W1:"#b87a42",W2:"#e0a868",W3:"#ffebbd"};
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
  function proj(x, y, z) { return [41.66 + (x - y) * 0.8320, 38.34 + ((x + y) * 0.5 - z) * 0.8320]; }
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
    
      const t = f % 24, g = -16 + (t / 24) * 32;
      // Pair of grooved wooden paddles lying crossed at 2:1 iso angle
      box(-5, 0, -4, 16, 30, 4, "W2", "W1", "W0");
      for (let x = -11; x <= 1; x += 4) beam("W0", x, -13, 0, x, 13, 0, 0.8);
      box(-5, 22, -4, 6, 16, 4, "W2", "W1", "W0");
      box(9, -4, 1, 15, 26, 4, Math.abs(g) < 6 ? "W3" : "W2", "W1", "W0");
      box(9, 17, 1, 6, 15, 4, "W2", "W1", "W0");
    
    flush();
    return canvas;
  };
})();
return wooden_butter_paddle_iso;
},
function(){
const moss_shell_hermit_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1f1821",M0:"#2e592d",M1:"#599c44",M2:"#9bd46c",S0:"#6b4b38",S1:"#b08463",R0:"#8f2326",R1:"#e04338",R2:"#ff856e",W:"#ffffff"};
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
    
      const t = f % 20, st = Math.round(Math.sin(t * Math.PI / 10) * 2);
      // Moss-capped spiral hermit shell
      ellip(-4, -4, 3, 15, 14, 13, "M2", "S1", "S0");
      ellip(-5, -5, 9, 13, 12, 8, "M2", "M1", "M0");
      beam("M2", -5, -5, 16, -5 + st * 0.5, -5, 23, 1.5);
      // Cute red crab body & claws peeking front-right
      ellip(8, 8, -3, 9, 8, 6, "R2", "R1", "R0");
      box(12 + st * 0.3, 14, -7, 7, 7, 5, "R2", "R1", "R0");
      box(12, 6, 3, 3, 3, 8, "W", "R1", "R0");
      box(6, 12, 3, 3, 3, 8, "W", "R1", "R0");
    
    flush();
    return canvas;
  };
})();
return moss_shell_hermit_iso;
},
function(){
const glassblower_artisan_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#221824",H:"#5c3828",F:"#f5c7a3",G:"#8cd8ff",A0:"#2e4052",A1:"#567491",P:"#a8b4c9",M1:"#ed4c1e",M2:"#ffad33",M3:"#fff5a6"};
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
  function proj(x, y, z) { return [41.59 + (x - y) * 1.0576, 47.40 + ((x + y) * 0.5 - z) * 1.0576]; }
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
    
      const t = f % 24, r = 5.5 + Math.sin(t * Math.PI / 12) * 1.8;
      // Artisan torso, head & goggles
      box(-10, -4, -14, 14, 12, 18, "A1", "A1", "A0");
      ellip(-10, -4, 11, 8, 8, 8, "F", "F", "H");
      box(-10, -4, 16, 14, 14, 5, "H", "H", "H");
      box(-5, 3, 11, 8, 4, 3, "G", "G", "A0");
      // Long steel blowpipe angling forward-right
      beam("P", -4, 0, 5, 14, 8, 0, 2.0);
      // Glowing molten glass bulb inflating
      ellip(16, 9, 0, r, r, r, "M3", "M2", "M1");
    
    flush();
    return canvas;
  };
})();
return glassblower_artisan_iso;
},
function(){
const notification_mute_bell_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d2133",S0:"#5a6780",S1:"#95a3bd",S2:"#e3ecf7",R0:"#991f28",R1:"#e83b40",W:"#ffffff"};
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
  function proj(x, y, z) { return [43.96 + (x - y) * 0.9905, 36.04 + ((x + y) * 0.5 - z) * 0.9905]; }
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
    
      const t = f % 36, sh = (t >= 10 && t < 18) ? Math.sin((t - 10) * 1.9) * 2.5 : 0;
      cyl(sh, 0, -10, 5, 17, "S2", "S1", "S0", 14);
      cyl(sh, 0, -5, 12, 14, "S2", "S1", "S0", 9);
      ellip(sh, 0, 8, 9, 9, 9, "W", "S2", "S0");
      ellip(sh, 0, -13, 4.5, 4.5, 4.5, "S2", "S1", "S0");
      // Thick 3D diagonal red mute bar slicing front of bell
      beam("W", -18, 12, 18, 18, 12, -14, 4.5);
      beam("R1", -18, 14, 18, 18, 14, -14, 3.2);
    
    flush();
    return canvas;
  };
})();
return notification_mute_bell_iso;
},
function(){
const floating_sea_angel_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d3154",C0:"#4c8bd4",C1:"#8ac7fa",C2:"#e0f4ff",O0:"#d44e1c",O1:"#ff9933",W:"#ffffff"};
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
  function proj(x, y, z) { return [40.00 + (x - y) * 1.2235, 47.34 + ((x + y) * 0.5 - z) * 1.2235]; }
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
    
      const t = f % 20, fl = Math.sin(t * Math.PI / 10) * 5, bob = Math.cos(t * Math.PI / 10) * 2.5;
      // Flapping translucent wings left & right
      box(-14, 0, 4 + fl + bob, 14, 6, 4, "C2", "C1", "C0");
      box(14, 0, 4 + fl + bob, 14, 6, 4, "C2", "C1", "C0");
      // Translucent cone body + glowing orange heart
      cyl(0, 0, -12 + bob, 18, 2.5, "C2", "C1", "C0", 8.5);
      ellip(0, 0, 1 + bob, 4.5, 4.5, 6, "O1", "O1", "O0");
      ellip(0, 0, 11 + bob, 7.5, 7.5, 6, "W", "C2", "C1");
      box(-5, 0, 17 + bob, 3, 3, 5, "O1", "O1", "O0");
      box(5, 0, 17 + bob, 3, 3, 5, "O1", "O1", "O0");
    
    flush();
    return canvas;
  };
})();
return floating_sea_angel_iso;
},
function(){
const roasted_chestnut_bag_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#2b1817",P0:"#7a5030",P1:"#ad7a4e",P2:"#e3ba8a",R:"#d94b3d",C0:"#4a1f14",C1:"#8c3620",Y:"#ffe478",W:"#ffffff"};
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
  function proj(x, y, z) { return [40.00 + (x - y) * 1.0576, 45.29 + ((x + y) * 0.5 - z) * 1.0576]; }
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
    
      const t = f % 30, ph = t * Math.PI / 15;
      // 3D kraft paper cone bag with red band
      box(0, 0, -14, 18, 16, 12, "P2", "P1", "P0");
      box(0, 0, -6, 20, 18, 5, "R", "R", "C0");
      box(0, 0, -1, 24, 22, 10, "P2", "P1", "P0");
      // 3 glossy split chestnuts resting inside open bag
      for (const [cx, cy] of [[-5, -2], [5, 2], [0, -6]]) {
        ellip(cx, cy, 12, 6, 5.5, 5, "C1", "C1", "C0");
        vox("Y", cx + 2, cy + 3, 15); vox("Y", cx + 1, cy + 3, 16);
      }
      // Rising white steam curls
      const p = (t % 15) / 15;
      ellip(-4 + Math.sin(ph) * 2, 0, 19 + p * 9, 2.5, 2.5, 2.5, "W", "W", "P2");
      ellip(5, 2, 18 + ((t + 7) % 15) * 0.6, 2.2, 2.2, 2.2, "W", "W", "P2");
    
    flush();
    return canvas;
  };
})();
return roasted_chestnut_bag_iso;
},
function(){
const cupped_blowing_lips_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#381322",L0:"#8f1d2e",L1:"#d6384d",L2:"#ff7585",M:"#4a1021",B:"#6cc8f5",W:"#ffffff"};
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
  function proj(x, y, z) { return [36.18 + (x - y) * 1.2735, 36.82 + ((x + y) * 0.5 - z) * 1.2735]; }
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
    
      const t = f % 24, ph = t * Math.PI / 12;
      // Thick 3D red pursed lips facing right-front
      ellip(-8, 0, 6, 10, 8, 5.5, "L2", "L1", "L0");
      ellip(-8, 0, -2, 10, 8, 5.5, "L2", "L1", "L0");
      ellip(0, 2, 2, 3.5, 3.5, 4.5, "M", "K", "K");
      // Swirling white/blue air puff ribbon blowing outward in 3D iso
      for (let i = 0; i < 9; i++) {
        const u = i / 8;
        const bx = 5 + u * 22;
        const bz = 2 + Math.sin(u * 5 - ph) * (2 + u * 5);
        ellip(bx, u * 4, bz, 2.2, 2.2, 2.2, "W", "B", "B");
      }
    
    flush();
    return canvas;
  };
})();
return cupped_blowing_lips_iso;
},
function(){
const portable_uv_wand_iso = (() => {
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const ink = new Array(S * S);
  const zbuf = new Float32Array(S * S);
  const pal = {K:"#1d2138",W0:"#aebbd4",W1:"#d8e3f2",W2:"#ffffff",B0:"#1d4194",B1:"#3271e3",V1:"#8966ff",V2:"#d4c2ff"};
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
  function proj(x, y, z) { return [41.80 + (x - y) * 1.2000, 44.20 + ((x + y) * 0.5 - z) * 1.2000]; }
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
    
      const t = f % 24, sc = (t % 10) * 1.4;
      // Projected iso glowing blue-violet UV beam on floor slab
      box(-6, 0, -14, 24, 16, 2, "V2", "V1", "B0");
      box(-6, -7 + sc, -12, 22, 3, 1, "W2", "V2", "V1");
      // Vertical light rays dropping from wand
      for (let x = -14; x <= 4; x += 6) beam("V1", x, 0, 12, x, 0, -12, 0.9);
      // Slim folding white & blue UV wand suspended above beam
      box(-6, 0, 12, 24, 8, 5, "W2", "W1", "W0");
      box(12, 0, 12, 14, 8, 5, "B1", "B1", "B0");
      box(12, 0, 17.5, 4, 4, 1.5, t % 8 < 4 ? "W2" : "V2", "B1", "B0");
    
    flush();
    return canvas;
  };
})();
return portable_uv_wand_iso;
}
]);
