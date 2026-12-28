window.pixelBatch("6401-iso",[
function(){
const mini_thermal_camera_iso = (() => {
  // 小型の赤外線サーモ機器  12fps
  const SC = 1.05;
  const PAL = {"K":"#1f1822","y0":"#a87014","y1":"#e6ae22","y2":"#ffea75","d0":"#1f2333","d1":"#3d455e","b0":"#1d44a8","r":"#e03c28","o":"#ff8a1f","g":"#ffea54","W":"#ffffff"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    box(-7, -6, -15, 11, 12, 16, C.d1, C.d1, C.d0);
    box(-7, -6, -15, 11, 12, 4, C.y2, C.y1, C.y0);
    box(-18, -10, 0, 34, 20, 22, C.y2, C.y1, C.y0);
    cyl(18, 0, 4, 18, 6.2, C.d1, C.d1, C.d0, C.d0);
    // Live thermal display screen on left-front (+v) isometric face!
    const sc = proj(-2, 10.5, 10);
    ellipse(sc[0], sc[1], 10, 7.2, C.d0);
    const hx = sc[0] + Math.sin(t * Math.PI / 24) * 3;
    ellipse(hx, sc[1], 5.5, 4.0, C.r); ellipse(hx, sc[1], 3.2, 2.2, C.o); ellipse(hx, sc[1], 1.5, 1.2, C.g);
    outline(C.K);

    return flush();
  };
})();
return mini_thermal_camera_iso;
},
function(){
const park_drinking_tap_iso = (() => {
  // 公園の小さな手洗い蛇口柱  12fps
  const SC = 0.9;
  const PAL = {"K":"#1d1c2b","t0":"#8fa3bd","t1":"#d9e8f5","t2":"#ffffff","b0":"#1f4e8c","b1":"#429be0","b2":"#94dfff","m0":"#9e7028","m1":"#f0ca5a","w0":"#2ca2db","w1":"#d6f7ff"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    box(-18, -10, -14, 16, 20, 38, C.b2, C.t2, C.t1);
    box(-19, -11, 22, 18, 22, 4, C.b2, C.b1, C.b0);
    box(-18, -10, -14, 38, 20, 10, C.b2, C.t2, C.t0);
    ellipse(...proj(9, 0, -3.5), 11, 5.5, C.w0);
    // Gleaming brass faucet pipe pouring sparkling cyan water!
    const f0 = proj(-3, 0, 13), f1 = proj(9, 0, 13), f2 = proj(10, 0, 9);
    capsule(f0[0], f0[1], f1[0], f1[1], 2.4, C.m1);
    capsule(f1[0], f1[1], f2[0], f2[1], 2.0, C.m0);
    const sp = proj(10, 0, -3);
    for (let i = 0; i <= 12; i++) {
      const y = f2[1] + (sp[1] - f2[1]) * (i / 12);
      px(f2[0], y, (i + t) % 2 === 0 ? C.w1 : C.w0);
    }
    ring(sp[0], sp[1], 4 + (t % 8) * 0.6, 2 + (t % 8) * 0.3, 0.5, C.w1);
    outline(C.K);

    return flush();
  };
})();
return park_drinking_tap_iso;
},
function(){
const sunlit_greenhouse_aisle_iso = (() => {
  // 陽だまりの温室ガラス通路  12fps
  const SC = 0.86;
  const PAL = {"K":"#1c2426","s0":"#9bd8ed","s1":"#e8fcff","s2":"#fffce0","i0":"#2d3b40","i1":"#64858c","g0":"#1f5432","g1":"#4cb050","g2":"#a8e673","p":"#c4633f","f0":"#b0845a","f1":"#ebd0a7","W":"#ffffff"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48, sw = Math.sin(t * Math.PI / 24) * 1.5;
    // Isometric glasshouse diorama cutaway base!
    box(-22, -18, -14, 44, 36, 7, C.f1, C.f0, C.i0);
    box(-10, -18, -7, 20, 36, 1.5, C.f1, C.f0, C.f0);
    // Arched glasshouse roof frame rising in true 2:1 iso
    const c = proj(0, 0, -7);
    ring(c[0], c[1] - 4, 24, 18, 1.8, C.i1, Math.PI, Math.PI * 2);
    poly([[c[0] - 22, c[1] - 4], [c[0] - 10, c[1] - 24], [c[0] + 10, c[1] - 24], [c[0] + 22, c[1] - 4]], C.s0);
    line(c[0] - 12, c[1] - 22, c[0] + 6, c[1] - 2, C.s2, 2.2);
    // Potted ferns & swaying greenery along walkway!
    [[-14, -8], [14, -8], [-14, 8], [14, 8]].forEach(([u, v]) => {
      cyl(u, v, -7, -1, 4.5, C.p, C.p, C.p, C.i0);
      sphere(u + sw * 0.4, v, 3, 5.5, (x, y, ux, vy) => vy < -0.2 ? C.g2 : C.g1);
    });
    outline(C.K);
    sparkle(...proj(0, 0, 12), 2, C.W, C.s2);

    return flush();
  };
})();
return sunlit_greenhouse_aisle_iso;
},
function(){
const lava_stepping_stone_iso = (() => {
  // 溶岩に浮かぶ黒曜の足場  12fps
  const SC = 1.15;
  const PAL = {"K":"#1a111a","o0":"#1f1c2e","o1":"#3d385c","o2":"#7a759e","l0":"#c42b16","l1":"#ff7d1c","l2":"#ffe866"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36, b = Math.sin(t * Math.PI / 18) * 3.0;
    cyl(0, 0, -14, -8, 25, C.l1, C.l1, C.l0, C.l0);
    const lc = proj(0, 0, -8); ellipse(lc[0], lc[1], 18, 9, C.l2);
    box(-14, -14, -2 + b, 28, 28, 10, C.o2, C.o1, C.o0, C.l1);
    outline(C.K);
    for (let i = 0; i < 4; i++) {
      const ph = ((t + i * 9) % 36) / 36;
      if (ph < 0.88) sparkle(...proj(-12 + i * 8, 8 - i * 4, 8 + ph * 16), 2, C.l2, C.l1);
    }

    return flush();
  };
})();
return lava_stepping_stone_iso;
},
function(){
const knit_cable_legwarmer_iso = (() => {
  // 縄編み毛糸のレッグカバー  12fps
  const SC = 1.15;
  const PAL = {"K":"#261e1c","c0":"#9c8266","c1":"#d9c5a7","c2":"#f7ebd4","W":"#fffaf0"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36, b1 = Math.sin(t * Math.PI / 18) * 2.5, b2 = -b1;
    function warmer(u, v, z) {
      cyl(u, v, z - 12, z + 12, 10.5, C.c0, C.W, C.c2, C.c1);
      cyl(u, v, z + 10, z + 15, 11.2, C.c0, C.W, C.c2, C.c0);
      cyl(u, v, z - 15, z - 10, 11.2, C.c2, C.W, C.c2, C.c0);
    }
    warmer(-11, -4, b1); warmer(11, 5, b2);
    outline(C.K);

    return flush();
  };
})();
return knit_cable_legwarmer_iso;
},
function(){
const peach_oolong_iced_tea_iso = (() => {
  // 白桃香る冷たい烏龍茶  12fps
  const SC = 1.18;
  const PAL = {"K":"#241a20","g0":"#7aa6bd","g1":"#d9f5ff","W":"#ffffff","t0":"#6e3014","t1":"#d97c24","t2":"#ffcb6b","p0":"#e07a85","p1":"#ffccd1","i":"#e6faff"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48, bob = Math.sin(t * Math.PI / 24) * 1.8;
    cyl(0, 0, -14, -8, 15, C.g0, C.g1, C.g0, C.g0);
    cyl(0, 0, -8, 12, 16, C.t2, C.t2, C.t1, C.t0);
    cyl(0, 0, 12, 18, 17, C.g1, C.W, C.g1, C.g0);
    box(-8, -6, 10 + bob, 9, 9, 6, C.W, C.i, C.g0);
    sphere(5, 4, 8 - bob, 5.2, C.p1);
    sphere(14, 0, 18, 6.2, (x, y, u, v) => v < 0 ? C.p1 : C.p0);
    line(...proj(-6, -2, 14), ...proj(-11, -4, 28), C.p0, 2.2);
    outline(C.K);

    return flush();
  };
})();
return peach_oolong_iced_tea_iso;
},
function(){
const tin_pop_boat_toy_iso = (() => {
  // ろうそく走りのブリキ船  12fps
  const SC = 1.12;
  const PAL = {"K":"#211820","r0":"#8a1e28","r1":"#e03936","r2":"#ff8a80","w0":"#d0d8e8","W":"#ffffff","b0":"#1f5e9e","b1":"#6ec4ff","m":"#f0ca59"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 24, b = Math.sin(t * Math.PI / 6) * 2.0;
    cyl(0, 0, -13, -9, 24, C.b1, C.b1, C.b0, C.b0);
    box(-18, -8, -8 + b, 34, 16, 8, C.r2, C.W, C.r1);
    box(-8, -5, 0 + b, 16, 10, 7, C.W, C.W, C.w0);
    cyl(0, 0, 7 + b, 17 + b, 3.8, C.m, C.r2, C.r1, C.r0);
    outline(C.K);
    for (let i = 0; i < 2; i++) { const p = ((t + i * 12) % 24) / 24; if (p < 0.85) ellipse(...proj(-20 - p * 6, -4, -3 + p * 12), 2.4, 2.2, C.W); }

    return flush();
  };
})();
return tin_pop_boat_toy_iso;
},
function(){
const climbing_chalk_ball_iso = (() => {
  // 白いチョーク玉と網袋  12fps
  const SC = 1.16;
  const PAL = {"K":"#262129","w0":"#aeb8c9","w1":"#e8edf5","W":"#ffffff","b0":"#1f4f9e","b1":"#66b8ff"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36, jmp = Math.abs(Math.sin(t * Math.PI / 18)) * 7;
    sphere(0, 0, 0 + jmp, 17.5, (x, y, u, v) => (((x + y) % 6 === 0 || (x - y + 80) % 6 === 0) ? C.w0 : u + v < 0 ? C.W : C.w1));
    cyl(0, 0, 15 + jmp, 20 + jmp, 5.2, C.b1, C.b1, C.b0, C.b0);
    outline(C.K);
    const p = (t % 18) / 18;
    ellipse(...proj(-18 - p * 6, 4, 2 + p * 10), 3.4, 2.8, C.W);
    ellipse(...proj(18 + p * 6, -4, 4 + p * 8), 3.0, 2.5, C.W);

    return flush();
  };
})();
return climbing_chalk_ball_iso;
},
function(){
const porcelain_crane_rest_iso = (() => {
  // 白磁の折り鶴かざり  12fps
  const SC = 1.15;
  const PAL = {"K":"#232838","w0":"#b8c7db","w1":"#eef4fc","W":"#ffffff","b0":"#4a85b5","b1":"#a6e0ff"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48, sh = Math.sin(t * Math.PI / 12);
    // Sculpted 3D isometric white porcelain origami crane!
    box(-7, -7, -6, 14, 14, 9, C.W, C.w1, C.w0);
    poly([proj(-2, -7, 3), proj(-16, -22, 16), proj(4, -7, 12)], C.b1);
    poly([proj(-2, 7, 3), proj(-16, 20, 14), proj(6, 7, 10)], C.W);
    line(...proj(-7, 0, 0), ...proj(-20, 0, 10), C.b0, 2.2);
    line(...proj(7, 0, 0), ...proj(18, 2, 18), C.W, 2.4);
    line(...proj(18, 2, 18), ...proj(23, 3, 15), C.b0, 1.8);
    outline(C.K);
    if (sh > 0.35) sparkle(...proj(18, 2, 20), 3, C.W, C.b1);

    return flush();
  };
})();
return porcelain_crane_rest_iso;
},
function(){
const bamboo_slit_drum_iso = (() => {
  // 竹の切り込みスリット太鼓  12fps
  const SC = 1.15;
  const PAL = {"K":"#1a241c","b0":"#1f4f2c","b1":"#4cb050","b2":"#a8f078","w0":"#784824","w1":"#e0a962","c":"#69ffa0","W":"#ffffff"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36, hit = t < 6 ? 1 : 0;
    box(-16, -7, -11, 32, 14, 5, C.w1, C.w0, C.w0);
    const p0 = proj(-18, 0, 2), p1 = proj(18, 0, 2);
    capsule(p0[0], p0[1], p1[0], p1[1], 10.5, (x, y, u, nd, dx, dy) =>
      Math.abs(u - 0.16) < 0.05 || Math.abs(u - 0.84) < 0.05 ? C.b0 : dy < -0.25 ? C.b2 : dy < 0.3 ? C.b1 : C.b0
    );
    line(...proj(-7, -3, 10), ...proj(-7, 3, 10), C.K, 1.2);
    line(...proj(7, -3, 10), ...proj(7, 3, 10), C.K, 1.2);
    line(...proj(-7, 0, 10), ...proj(7, 0, 10), C.K, 1.2);
    const m = proj(0, 0, hit ? 14 : 22);
    line(...proj(18, 6, 22), m[0], m[1], C.w1, 1.4); sphere(0, 0, hit ? 14 : 22, 3.6, C.w1);
    outline(C.K);
    if (t < 16) ring(...proj(0, 0, 12), 14 + t * 0.6, 7 + t * 0.3, 0.7, C.c);

    return flush();
  };
})();
return bamboo_slit_drum_iso;
}
]);
