window.pixelBatch("6431-iso",[
function(){
const glass_barometer_swan_iso = (() => {
  // 白鳥形の晴雨計ガラス管  12fps
  const SC = 1.48;
  const PAL = {"K":"#1a2033","g0":"#7aa6cc","g1":"#e6f7ff","W":"#ffffff","b0":"#144099","b1":"#42a3ff"};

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

    const t = frame % 48, lvl = Math.sin(t * Math.PI / 24) * 5;
    sphere(-2, 0, -4, 15.5, (x, y, u, v) => v > 0.1 ? C.b1 : C.g1);
    const p0 = proj(10, 0, 0), p1 = proj(16, 0, 12), p2 = proj(10, 0, 22);
    capsule(p0[0], p0[1], p1[0], p1[1], 3.4, C.b0);
    capsule(p1[0], p1[1], p2[0], p2[1], 3.4, (x, y) => y > p1[1] - lvl ? C.b1 : C.g1);
    ellipse(p2[0] - 2, p2[1], 3.5, 2.2, C.W);
    outline(C.K);

    return flush();
  };
})();
return glass_barometer_swan_iso;
},
function(){
const handheld_label_embosser_iso = (() => {
  // カチッと打つ手動ラベル機  12fps
  const SC = 1.16;
  const PAL = {"K":"#211820","r0":"#8a1e28","r1":"#eb494f","r2":"#ff968f","d0":"#1f2333","d1":"#566180","W":"#ffffff"};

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

    const t = frame % 36, len = 6 + Math.floor((t / 36) * 10);
    box(-6, -4, -14, 10, 8, 16, C.r2, C.r1, C.r0);
    box(-18, -8, 0, 34, 16, 12, C.r2, C.r1, C.r0);
    cyl(0, 0, 12, 18, 11.5, C.d1, C.d1, C.d0, C.d0);
    box(16, -2, 3, len, 4, 4, C.W, C.W, C.d1);
    outline(C.K);

    return flush();
  };
})();
return handheld_label_embosser_iso;
},
function(){
const wooden_trail_signpost_iso = (() => {
  // 山の分岐の道標ポール  12fps
  const SC = 1.32;
  const PAL = {"K":"#241a18","w0":"#6e4220","w1":"#bf8550","w2":"#f2ca94","g":"#49a642","b":"#4cb2f5","y":"#ffd242"};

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

    const t = frame % 36, hop = Math.abs(Math.sin(t * Math.PI / 9)) * 3;
    cyl(0, 0, -14, -10, 15, C.g, C.g, C.g, C.g);
    box(-3, -3, -10, 6, 6, 36, C.w2, C.w1, C.w0);
    box(-22, -2, 12, 24, 4, 7, C.w2, C.w1, C.w0);
    box(-2, -2, 2, 24, 4, 7, C.w2, C.w1, C.w0);
    sphere(14, 0, 12 + hop, 4.4, C.b); px(...proj(17, 2, 12 + hop), C.y);
    outline(C.K);

    return flush();
  };
})();
return wooden_trail_signpost_iso;
},
function(){
const starry_lighthouse_cliff_iso = (() => {
  // 星空と灯台の断崖夜景  12fps
  const SC = 0.9;
  const PAL = {"K":"#0f1224","n0":"#101836","n1":"#263d78","o0":"#142a59","o1":"#357bc4","c0":"#1c1824","c1":"#3d364a","r":"#e03838","W":"#ffffff","y":"#ffe873"};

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

    const t = frame % 48, sw = Math.sin(t * Math.PI / 24);
    box(-20, -18, -14, 40, 36, 7, C.o1, C.o0, C.o0);
    box(-20, -18, -7, 20, 20, 12, C.c1, C.c1, C.c0);
    cyl(-10, -8, 5, 13, 6.2, C.W, C.r, C.r, C.r);
    cyl(-10, -8, 13, 21, 5.4, C.r, C.W, C.W, C.c1);
    cyl(-10, -8, 21, 25, 5.0, C.y, C.y, C.y, C.y);
    if (sw > -0.3) poly([proj(-10, -8, 23), proj(18, 10 + sw * 10, 26), proj(18, -2 + sw * 10, 16)], C.y);
    outline(C.K);
    if (t % 12 < 6) sparkle(...proj(14, -14, 24), 2, C.W, C.y);

    return flush();
  };
})();
return starry_lighthouse_cliff_iso;
},
function(){
const glowing_mushroom_ledge_iso = (() => {
  // 発光キノコの地下足場  12fps
  const SC = 1.12;
  const PAL = {"K":"#141724","r0":"#1f2333","r1":"#424b6b","s":"#eef5fc","b0":"#1e78d9","b1":"#5ce0ff","W":"#ffffff"};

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

    const t = frame % 48, glow = Math.sin(t * Math.PI / 12) > 0;
    box(-20, -14, -14, 40, 28, 9, C.r1, C.r1, C.r0);
    [[-10, -2, 12, 9], [10, 4, 10, 8], [0, -4, 18, 13]].forEach(([u, v, h, r]) => {
      cyl(u, v, -5, -5 + h, 3.0, C.s, C.s, C.s, C.r1);
      dome(u, v, -5 + h, r, r * 0.6, (x, y, ux, vy) => glow && vy > 0.35 ? C.W : ux < 0 ? C.b1 : C.b0);
    });
    outline(C.K);
    const p = (t % 24) / 24;
    if (p < 0.85) sparkle(...proj(0, 0, 20 + p * 12), 2, C.W, C.b1);

    return flush();
  };
})();
return glowing_mushroom_ledge_iso;
},
function(){
const knitted_pom_earflap_hat_iso = (() => {
  // 耳当て付きぽんぽんニット帽  12fps
  const SC = 1.15;
  const PAL = {"K":"#24181c","r0":"#8a1e28","r1":"#e0393a","r2":"#ff8a80","W":"#ffffff","w0":"#d9d4cc"};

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

    const t = frame % 36, sw = Math.sin(t * Math.PI / 18) * 3;
    cyl(0, 0, -6, 1, 20, C.W, C.W, C.w0, C.w0);
    dome(0, 0, 1, 19, 17, (x, y, u, v) => Math.abs(v - 0.35) < 0.14 && (x % 5 < 2) ? C.W : u < 0 ? C.r2 : C.r0);
    sphere(0, 0, 21, 5.8, C.W);
    box(-21, -2, -14, 7, 6, 9, C.r2, C.W, C.r0);
    box(14, -2, -14, 7, 6, 9, C.r1, C.W, C.r0);
    px(...proj(-17 + sw * 0.3, 0, -16), C.W); px(...proj(17 + sw * 0.3, 0, -16), C.W);
    outline(C.K);

    return flush();
  };
})();
return knitted_pom_earflap_hat_iso;
},
function(){
const salted_caramel_cocoa_iso = (() => {
  // 塩キャラメル香るホットココア  12fps
  const SC = 1.18;
  const PAL = {"K":"#26181c","m0":"#5e3c2c","m1":"#9e6a4f","m2":"#deb092","c":"#331a12","W":"#ffffff","k":"#e69422"};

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
    const h0 = proj(14, 0, 6), h1 = proj(22, 0, -2), h2 = proj(14, 0, -10);
    capsule(h0[0], h0[1], h1[0], h1[1], 2.5, C.m1); capsule(h1[0], h1[1], h2[0], h2[1], 2.5, C.m0);
    cyl(0, 0, -14, 10, 15, C.c, C.m2, C.m1, C.m0);
    dome(0, 0, 10, 13, 12, (x, y, u, v) => Math.abs(Math.sin(u * 4 + v * 4)) < 0.25 ? C.k : C.W);
    outline(C.K);
    const p = (t % 24) / 24;
    if (p < 0.85) ellipse(...proj(0, 0, 24 + p * 10), 2.2, 2.0, C.W);

    return flush();
  };
})();
return salted_caramel_cocoa_iso;
},
function(){
const wooden_pecking_bird_iso = (() => {
  // 首を振る木彫りキツツキ玩具  12fps
  const SC = 1.34;
  const PAL = {"K":"#241818","w0":"#784a26","w1":"#d99e62","w2":"#fff0c4","r":"#e0343a","d":"#232838","W":"#ffffff"};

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

    const t = frame % 36, p = t / 36;
    const z = 18 - (p < 0.72 ? (p / 0.72) * 20 : (1 - (p - 0.72) / 0.28) * 20);
    cyl(0, 0, -14, -10, 14, C.w2, C.w2, C.w1, C.w0);
    cyl(0, 0, -10, 24, 3.0, C.r, C.w2, C.w1, C.w0);
    box(3, -3, z, 11, 6, 8, C.W, C.d, C.d);
    sphere(7, 0, z + 10, 4.4, C.r);
    outline(C.K);

    return flush();
  };
})();
return wooden_pecking_bird_iso;
},
function(){
const table_tennis_net_post_iso = (() => {
  // 卓球台のピンと張るネット  12fps
  const SC = 0.88;
  const PAL = {"K":"#162426","g0":"#16543d","g1":"#2d9c6e","g2":"#5cd4a0","b":"#2375e0","w":"#d0d8e8","W":"#ffffff"};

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

    const t = frame % 36, p = t / 36;
    const bv = -14 + (p < 0.5 ? p * 2 : (1 - p) * 2) * 28;
    const bz = 6 + Math.abs(Math.sin(p * Math.PI)) * 16;
    box(-18, -20, -10, 36, 40, 6, C.g1, C.g0, C.g0);
    // Taut crisp white diamond net stretching diagonally across isometric table center!
    box(-19, -1.5, -4, 3, 3, 14, C.b, C.b, C.b);
    box(16, -1.5, -4, 3, 3, 14, C.b, C.b, C.b);
    const n0 = proj(-17, 0, 10), n1 = proj(17, 0, 10), n2 = proj(17, 0, -4), n3 = proj(-17, 0, -4);
    poly([n0, n1, n2, n3], (x, y) => ((x + y) % 4 === 0 || (x - y + 60) % 4 === 0) ? C.W : 0);
    line(n0[0], n0[1], n1[0], n1[1], C.W, 1.5);
    sphere(0, bv, bz, 4.2, C.W);
    outline(C.K);

    return flush();
  };
})();
return table_tennis_net_post_iso;
},
function(){
const brass_star_mobile_iso = (() => {
  // 真鍮の星が揺れる天井飾り  12fps
  const SC = 1.4;
  const PAL = {"K":"#241a18","g0":"#a6741e","g1":"#ffe066","W":"#ffffff"};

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

    const t = frame % 48, sw = Math.sin(t * Math.PI / 24) * 3;
    cyl(0, 0, 22, 26, 2.8, C.g1, C.g1, C.g0, C.g0);
    line(...proj(-18, -4, 16 + sw), ...proj(18, 4, 16 - sw), C.g1, 1.5);
    [[-18, -4, 2 + sw], [18, 4, 4 - sw], [0, 0, 10], [-8, 10, -4 + sw], [10, -10, -2 - sw]].forEach(([u, v, z], i) => {
      line(...proj(u, v, 16), ...proj(u, v, z), C.g0, 0.9);
      sparkle(...proj(u, v, z), i < 2 ? 5 : 4, C.g1, C.g0);
    });
    outline(C.K);

    return flush();
  };
})();
return brass_star_mobile_iso;
}
]);
