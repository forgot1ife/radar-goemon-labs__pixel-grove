window.pixelBatch("6421-iso",[
function(){
const street_calligrapher_iso = (() => {
  // 大筆を振るう路上の書家  12fps
  const SC = 1.32;
  const PAL = {"K":"#1c1826","s":"#f2bd99","h":"#2b223b","i0":"#17274d","i1":"#2a52a3","W":"#ffffff","w":"#d9aa66","g":"#ffe066"};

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

    const t = frame % 36, sw = Math.sin(t * Math.PI / 18) * 8;
    box(-10, -8, -14, 20, 16, 20, C.i1, C.i1, C.i0);
    sphere(0, 0, 14, 10.2, (x, y, u, v) => v < -0.25 ? C.h : C.s);
    ellipse(...proj(0, 0, 16), 10.5, 3.5, C.W);
    const bp = proj(18 + sw * 0.5, 10, 0 + sw * 0.3);
    line(...proj(8, 8, 2), bp[0], bp[1], C.w, 2.0); sphere(18 + sw * 0.5, 10, 0 + sw * 0.3, 3.2, C.h);
    outline(C.K);
    line(...proj(18, 12, -8), ...proj(20, -4, 16), C.g, 1.8);

    return flush();
  };
})();
return street_calligrapher_iso;
},
function(){
const cloud_upload_arrow_iso = (() => {
  // 雲へ昇る送信矢印ボタン  12fps
  const SC = 1.32;
  const PAL = {"K":"#1a2b42","c0":"#b3d4eb","W":"#ffffff","b0":"#16459e","b1":"#3d9eff","g":"#9eeaff"};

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

    const t = frame % 36, lift = Math.min(1, (t / 36) / 0.72) * 14;
    // Extruded plump 3D isometric white cloud resting in space!
    [[-13, 0, 0, 10], [13, 0, 0, 10], [0, 0, 8, 13], [0, 0, -2, 11]].forEach(([u, v, z, r]) => {
      sphere(u, v - 3, z, r, C.c0);
      sphere(u, v + 2, z, r, C.W);
    });
    // Rising 3D isometric royal-blue upload arrow block!
    box(-4, 2, -12 + lift, 8, 8, 12, C.b1, C.b1, C.b0);
    const tip = proj(0, 6, 8 + lift);
    poly([tip, [tip[0] - 9, tip[1] + 9], [tip[0] + 9, tip[1] + 9]], C.b1);
    outline(C.K);
    if (lift > 12) sparkle(...proj(-12, 4, 20), 3, C.W, C.g);

    return flush();
  };
})();
return cloud_upload_arrow_iso;
},
function(){
const rolling_hedgehog_ball_iso = (() => {
  // 丸まって覗くハリネズミ  12fps
  const SC = 1.48;
  const PAL = {"K":"#1f1616","q0":"#36221a","q1":"#754e38","q2":"#e0c6a3","f":"#f2d8bc","p":"#e08990","W":"#ffffff"};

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

    const t = frame % 36, tw = Math.sin(t * Math.PI / 4) * 1.5;
    sphere(-2, -2, 0, 18.5, (x, y, u, v) => ((Math.round(Math.atan2(v, u) * 5) % 2 === 0) ? C.q2 : C.q1));
    sphere(12, 8, -2, 9.2, C.f);
    poly([proj(16, 10, -2), proj(24, 14, -2 + tw), proj(16, 12, -5)], C.f);
    px(...proj(24, 14, -2 + tw), C.K); px(...proj(14, 12, 1), C.K);
    outline(C.K);

    return flush();
  };
})();
return rolling_hedgehog_ball_iso;
},
function(){
const baked_fig_tartlet_iso = (() => {
  // 焼きいちじくの小さなタルト  12fps
  const SC = 1.15;
  const PAL = {"K":"#24151c","t0":"#8c521c","t1":"#e8a84a","c":"#fff5e0","f0":"#4a123b","f1":"#cf385e","f2":"#ff9ea8","g":"#49a64c","W":"#ffffff"};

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
    cyl(0, 0, -10, -1, 23, C.c, C.t1, C.t1, C.t0);
    [[-8, -2, 4], [8, -2, 4], [0, 6, 6]].forEach(([u, v, z]) => {
      sphere(u, v, z, 8.8, (x, y, ux, vy, d) => d > 0.72 ? C.f0 : d < 0.35 ? C.f2 : C.f1);
    });
    sphere(14, 8, 2, 4.2, C.g);
    outline(C.K);
    if (Math.sin(t * Math.PI / 12) > 0.35) sparkle(...proj(0, 6, 14), 3, C.W, C.t1);

    return flush();
  };
})();
return baked_fig_tartlet_iso;
},
function(){
const cupped_listening_ear_iso = (() => {
  // 音を聴く添え手と耳  12fps
  const SC = 1.14;
  const PAL = {"K":"#26181c","s0":"#a8674e","s1":"#e6a585","s2":"#ffdcc7","h":"#2d2438","w0":"#2ca2db","w1":"#c2f2ff","W":"#ffffff"};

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
    box(-18, -8, -14, 14, 14, 30, C.h, C.s1, C.h);
    sphere(-2, 0, 2, 11.2, (x, y, u, v, d) => d < 0.42 ? C.s0 : C.s1);
    const h0 = proj(10, 4, -10), h1 = proj(14, 2, 14);
    capsule(h0[0], h0[1], h1[0], h1[1], 5.2, C.s2);
    outline(C.K);
    const p = (t % 18) / 18;
    ring(...proj(12, 0, 2), 14 - p * 8, 12 - p * 7, 1.0, p > 0.5 ? C.W : C.w0, -0.6, 0.6);

    return flush();
  };
})();
return cupped_listening_ear_iso;
},
function(){
const digital_pill_timer_iso = (() => {
  // 飲み忘れ防止の電子薬箱  12fps
  const SC = 1.15;
  const PAL = {"K":"#181e2e","w0":"#b8c8de","W":"#ffffff","b0":"#1c659e","b1":"#52b8f5","r":"#eb5768","y":"#ffd242","g0":"#12783d","g1":"#42f078"};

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

    const t = frame % 36, on = t % 12 < 6;
    cyl(0, 0, -10, 2, 23, C.W, C.b1, C.b1, C.b0);
    const c = proj(0, 0, 2);
    ring(c[0], c[1], 19, 9.5, 1.2, C.b0);
    [[-10, -2, C.r], [10, -2, C.y], [0, 5, C.g1], [0, -5, C.r]].forEach(([u, v, col]) => sphere(u, v, 3, 3.0, col));
    cyl(0, 0, 2, 6, 7.2, on ? C.g1 : C.g0, C.b1, C.b0, C.b0);
    outline(C.K);
    if (on) sparkle(...proj(0, 0, 10), 2, C.W, C.g1);

    return flush();
  };
})();
return digital_pill_timer_iso;
},
function(){
const mini_waffle_ball_maker_iso = (() => {
  // 丸型ベビーカステラ焼き機  12fps
  const SC = 1.24;
  const PAL = {"K":"#26181c","r0":"#8a1e28","r1":"#eb494f","r2":"#ff968f","d":"#2d3145","c0":"#b87224","c1":"#ffd952","W":"#ffffff"};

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

    const t = frame % 48, lift = (0.25 + 0.75 * (0.5 - 0.5 * Math.cos((t / 48) * Math.PI * 2))) * 10;
    cyl(0, 0, -16, -5, 22, C.d, C.r2, C.r1, C.r0);
    [[-8, -2], [8, -2], [0, 7], [0, -7]].forEach(([u, v]) => sphere(u, v, -3, 4.8, (x, y, ux, vy) => vy < 0 ? C.c1 : C.c0));
    cyl(0, 0, 4 + lift, 10 + lift, 22, C.r2, C.r2, C.r1, C.r0);
    outline(C.K);
    if (lift > 4) { const p = (t % 24) / 24; ellipse(...proj(0, 0, 8 + p * 8), 2.5, 2.2, C.W); }

    return flush();
  };
})();
return mini_waffle_ball_maker_iso;
},
function(){
const wooden_ring_hook_toss_iso = (() => {
  // 輪を掛ける木製フック遊び  12fps
  const SC = 1.16;
  const PAL = {"K":"#1a1e2e","b0":"#163566","b1":"#2e75c9","b2":"#75bfff","m":"#f0c442","r":"#eb494f","s":"#f5ebdc","W":"#ffffff"};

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

    const t = frame % 48, sw = Math.sin(t * Math.PI / 24) * 10;
    box(-14, -8, -14, 28, 7, 34, C.b2, C.b1, C.b0);
    cyl(0, 2, 2, 6, 4.0, C.m, C.m, C.m, C.m);
    const rp = proj(sw, 6, -4 + Math.abs(sw) * 0.4);
    line(...proj(0, 2, 18), rp[0], rp[1] - 6, C.s, 1.0);
    ring(rp[0], rp[1], 7, 7, 2.0, C.r);
    outline(C.K);
    if (Math.abs(sw) < 2) sparkle(...proj(0, 6, 10), 3, C.W, C.m);

    return flush();
  };
})();
return wooden_ring_hook_toss_iso;
},
function(){
const folding_brass_magnifier_iso = (() => {
  // 折りたたみ真鍮の携帯ルーペ  12fps
  const SC = 1.18;
  const PAL = {"K":"#24181e","b0":"#78521c","b1":"#e0b043","b2":"#ffe582","g0":"#5e9bc4","g1":"#e8faff","W":"#ffffff"};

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

    const t = frame % 48, ang = Math.sin(t * Math.PI / 24) * 3;
    box(-20, -6, -6, 22, 12, 7, C.b2, C.b1, C.b0);
    cyl(12, 2 + ang * 0.4, -3, 3, 15, C.g1, C.b2, C.b1, C.b0);
    const lc = proj(12, 2 + ang * 0.4, 3); ellipse(lc[0], lc[1], 11.5, 5.8, C.g0);
    line(lc[0] - 5, lc[1] - 2, lc[0] + 5, lc[1] + 2, C.W, 1.4);
    outline(C.K);

    return flush();
  };
})();
return folding_brass_magnifier_iso;
},
function(){
const woven_tatami_stool_iso = (() => {
  // い草編みの丸座椅子スツール  12fps
  const SC = 1.15;
  const PAL = {"K":"#1c2418","g0":"#527329","g1":"#94bd4f","g2":"#d9f094","n0":"#162447","n1":"#2e54a6","W":"#fffce0"};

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
    cyl(0, 0, -10, -4, 24, C.n1, C.n1, C.n0, C.n0);
    cyl(0, 0, -4, 8, 24, C.g2, C.g2, C.g1, C.g0);
    cyl(0, 0, 8, 11, 24, C.g2, C.n1, C.n0, C.n0);
    const c = proj(0, 0, 11); ellipse(c[0], c[1], 21, 10.5, (x, y) => Math.abs(x - (18 + (t / 48) * 46)) < 3 ? C.W : ((x + y) % 4 === 0) ? C.g1 : C.g2);
    outline(C.K);

    return flush();
  };
})();
return woven_tatami_stool_iso;
}
]);
