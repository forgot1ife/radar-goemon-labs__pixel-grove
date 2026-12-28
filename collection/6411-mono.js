window.pixelBatch("6411-mono",[
function(){
const crushed_lapis_pigment_mono = (() => {
  // 瑠璃色のラピス顔料小鉢  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    ellipse(78, 102, 54, 23, (x, y, u, v, d) => d > 0.88 ? 2 : 1);
    ellipse(78, 117, 32, 7, 2);
    poly([[30, 95], [54, 63], [78, 41], [104, 65], [126, 95]], (x, y) => ink(0.52 - (x - 78) * 0.006 - (y - 41) * 0.004, x, y, "stipple"));
    ellipse(78, 95, 47, 13, (x, y, u, v) => ink(0.45 - u * 0.25 - v * 0.2, x, y, "stipple"));
    outlineInk(3);
    [[74, 52], [63, 69], [84, 67], [95, 82], [52, 84], [78, 84], [67, 97], [99, 95]].forEach(([fx, fy], idx) => {
      if ((t + idx * 7) % 24 < 6) sparkle(fx, fy, 4);
      else ellipse(fx, fy, 1.8, 1.8, 1);
    });

    return flush();
  };
})();
return crushed_lapis_pigment_mono;
},
function(){
const wooden_lint_brush_mono = (() => {
  // 豚毛の小さな洋服ほこり取り  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const sweep = Math.sin(t * Math.PI / 9) * 11;
    const cx = 78 + sweep;
    poly([[cx - 45, 74], [cx + 45, 74], [cx + 47, 112], [cx - 47, 112]], (x, y) =>
      ((Math.round(x - cx + 90) % 6) < 2) ? 2 : ink(y > 100 ? 0.65 : 0.34, x, y, "vert")
    );
    rrect(cx - 47, 50, 94, 28, 13, (x, y, u, v) => v < 0.24 ? 1 : ink(0.76 - v * 0.28 - u * 0.14, x, y, "grain"));
    line(cx - 34, 65, cx + 34, 65, 2, 1.1);
    outlineInk(3);
    for (let i = 0; i < 4; i++) {
      const ph = ((t + i * 9) % 24) / 24, dir = i % 2 === 0 ? -1 : 1;
      const lx = cx + dir * (39 + ph * 19), ly = 108 - ph * 30;
      if (lx > 12 && lx < 144 && ph < 0.85) sparkle(lx, ly, 3);
    }

    return flush();
  };
})();
return wooden_lint_brush_mono;
},
function(){
const golden_shield_pulse_mono = (() => {
  // 黄金結界の波動リング  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const cx = 78, cy = 78;
    function hex(r) {
      const pts = [];
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 - Math.PI / 6; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      return pts;
    }
    [0, 18].forEach(lag => {
      const p = ((t + lag) % 36) / 36;
      edgeLine(hex(30 + p * 30), 2, p < 0.5 ? 2.6 : 1.5);
    });
    const pulse = 1 + Math.sin(t * Math.PI / 9) * 0.08;
    const cp = hex(31 * pulse);
    poly(cp, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / (31 * pulse);
      return d < 0.45 ? 1 : ink(0.92 - d * 0.35, x, y, "hatch");
    });
    edgeLine(cp, 2, 2.2);
    edgeLine(hex(22 * pulse), 2, 1.3);
    sparkle(cx, cy, 9);

    return flush();
  };
})();
return golden_shield_pulse_mono;
},
function(){
const alpine_rail_handcar_mono = (() => {
  // てこ漕ぎの線路保線トロッコ  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 24;
    const rock = Math.sin(t * Math.PI / 12) * 0.34;
    const ang = (t / 24) * Math.PI * 2;
    [48, 108].forEach(wx => {
      ellipse(wx, 115, 16.5, 16.5, (x, y, u, v, d) => d > 0.72 ? 2 : 1);
      for (let k = 0; k < 4; k++) { const a = ang + k * Math.PI / 2; line(wx, 115, wx + Math.cos(a) * 11, 115 + Math.sin(a) * 11, 2, 1.5); }
      ellipse(wx, 115, 4.2, 4.2, 2);
    });
    rrect(26, 99, 104, 11, 2, (x, y) => ink(0.42, x, y, "hatch"));
    rrect(30, 91, 96, 10, 2, (x, y) => (x % 13 < 2) ? 2 : ink(0.75, x, y, "grain"));
    poly([[61, 91], [74, 52], [82, 52], [95, 91]], (x, y) => ink(x < 78 ? 0.56 : 0.30, x, y, "cross"));
    const lL = rot(37, 54, 78, 54, rock), lR = rot(119, 54, 78, 54, rock);
    capsule(lL[0], lL[1], lR[0], lR[1], 4.8, (x, y, u, nd, dx, dy) => nd > 0.75 ? 2 : dy < 0 ? 1 : ink(0.45, x, y, "vert"));
    capsule(lL[0], lL[1] - 9, lL[0], lL[1] + 9, 4.0, 2);
    capsule(lR[0], lR[1] - 9, lR[0], lR[1] + 9, 4.0, 2);
    line(78 + Math.sin(rock) * 17, 54 + Math.cos(rock) * 7, 78, 97, 2, 2.0);
    outlineInk(3);

    return flush();
  };
})();
return alpine_rail_handcar_mono;
},
function(){
const buff_timer_badge_mono = (() => {
  // 強化効果の残り時間枠  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const prog = t / 48;
    rrect(26, 26, 104, 104, 19, (x, y, u, v) => ink(0.28 + (u + v < 0.85 ? 0.14 : 0), x, y, "cross"));
    rrect(37, 37, 82, 82, 13, (x, y, u, v) => ink(0.42 - v * 0.15, x, y, "hatch"));
    const blade = [[78, 48], [89, 63], [86, 86], [70, 86], [67, 63]];
    poly(blade, (x, y) => x < 78 ? 1 : ink(0.82, x, y, "vert")); edgeLine(blade, 2, 1.8);
    rrect(58, 84, 39, 9, 2, 1);
    rrect(74, 93, 9, 13, 1.5, 1);
    ellipse(78, 108, 6, 4.5, 1);
    for (let i = 0; i < 160; i++) {
      const f = i / 160, a = -Math.PI / 2 + f * Math.PI * 2;
      const sc = 50 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)), 0.001);
      const px0 = 78 + Math.max(-48, Math.min(48, Math.cos(a) * sc));
      const py0 = 78 + Math.max(-48, Math.min(48, Math.sin(a) * sc));
      ellipse(px0, py0, f <= prog ? 3.5 : 1.5, f <= prog ? 3.5 : 1.5, f <= prog ? 1 : 2);
    }
    outlineInk(3);
    const ha = -Math.PI / 2 + prog * Math.PI * 2;
    const sc = 50 / Math.max(Math.abs(Math.cos(ha)), Math.abs(Math.sin(ha)), 0.001);
    sparkle(78 + Math.max(-48, Math.min(48, Math.cos(ha) * sc)), 78 + Math.max(-48, Math.min(48, Math.sin(ha) * sc)), 6);

    return flush();
  };
})();
return buff_timer_badge_mono;
},
function(){
const timber_apiary_hut_mono = (() => {
  // 巣箱の並ぶ養蜂の木の小屋  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    ellipse(78, 121, 52, 11, (x, y) => ink(0.55, x, y, "stipple"));
    rrect(32, 69, 91, 50, 3, (x, y) => ((x - 32) % 13 < 2) ? 2 : ink(0.66, x, y, "grain"));
    [48, 78, 108].forEach(bx => {
      rrect(bx - 12, 91, 24, 28, 2, (x, y, u, v) => Math.abs(v - 0.5) < 0.08 ? 2 : ink(0.84 - u * 0.16, x, y, "grain"));
      rrect(bx - 6.5, 108, 13, 4.5, 1, 2);
    });
    poly([[22, 74], [78, 37], [134, 74]], (x, y) => (y % 9 < 2 || (x + Math.floor(y / 9) * 7) % 15 < 2) ? 2 : ink(x < 78 ? 0.54 : 0.30, x, y, "cross"));
    outlineInk(3);
    for (let i = 0; i < 2; i++) {
      const a = (t / 36) * Math.PI * 2 + i * Math.PI;
      const bx = 78 + Math.cos(a) * (34 - i * 6), by = 32 + Math.sin(a * 2) * 8;
      ellipse(bx, by, 5.4, 3.8, (x, y, u) => Math.abs(u) < 0.25 ? 2 : 1);
      line(bx - 2, by - 4, bx - 4, by - 8, 2, 0.9); line(bx + 2, by - 4, bx + 4, by - 8, 2, 0.9);
    }

    return flush();
  };
})();
return timber_apiary_hut_mono;
},
function(){
const obsidian_dagger_sheath_mono = (() => {
  // 黒曜石の短剣と革鞘  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const draw = 0.5 - 0.5 * Math.cos((t / 48) * Math.PI * 2);
    const dx = draw * 17, dy = -draw * 17;
    const blade = [[54 + dx, 102 + dy], [91 + dx, 52 + dy], [99 + dx, 61 + dy], [71 + dx, 108 + dy]];
    poly(blade, (x, y) => Math.abs((y - (102 + dy)) + (x - (54 + dx))) < 3.6 ? 1 : ink(0.20, x, y, "cross"));
    edgeLine(blade, 2, 1.5);
    const sc = [[30, 126], [69, 74], [89, 89], [41, 132]];
    poly(sc, (x, y) => (((x + y) % 11 < 2) && Math.abs(x - y + 4) < 26) ? 1 : ink(0.45, x, y, "hatch"));
    edgeLine(sc, 2, 1.6);
    capsule(69, 74, 89, 89, 4.8, 1);
    capsule(84 + dx, 45 + dy, 106 + dx, 67 + dy, 5.4, 1);
    capsule(95 + dx, 56 + dy, 110 + dx, 41 + dy, 5.6, (x, y, u) => Math.round(u * 6) % 2 === 0 ? 2 : 1);
    ellipse(112 + dx, 39 + dy, 6.4, 6.4, 1);
    outlineInk(3);
    if (draw > 0.35 && t % 16 < 9) sparkle(87 + dx, 61 + dy, 6);

    return flush();
  };
})();
return obsidian_dagger_sheath_mono;
},
function(){
const sprouting_acorn_root_mono = (() => {
  // 芽と根が伸びるどんぐり  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const wiggle = Math.sin(t * Math.PI / 9) * 5.4;
    bez([78, 104], [69, 117], [82 + wiggle * 0.4, 130], (u) => 4.5 - u * 2.5, 1, 18);
    ellipse(78, 89, 25, 25, (x, y, u, v, d) => d > 0.90 ? 2 : ink(0.74 - u * 0.3 - v * 0.22, x, y, "hatch"));
    line(78, 71, 76, 91, 2, 1.6);
    ellipse(56, 80, 13.5, 22.5, (x, y) => ink(((x + y) % 8 < 2 || (x - y + 200) % 8 < 2) ? 0.14 : 0.42, x, y, "cross"));
    ellipse(99, 80, 11, 20.5, (x, y) => ink(((x + y) % 8 < 2) ? 0.14 : 0.36, x, y, "cross"));
    bez([78, 74], [78 + wiggle * 0.4, 52], [78 + wiggle * 0.7, 41], 3.8, 2, 16);
    const lx = 78 + wiggle * 0.7, ly = 41;
    ellipse(lx - 17, ly - 2, 17, 9.5, (x, y, u, v, d) => d > 0.85 ? 2 : ink(0.84 - v * 0.25, x, y, "hatch"));
    ellipse(lx + 17, ly - 4, 17, 9.5, (x, y, u, v, d) => d > 0.85 ? 2 : ink(0.80 - v * 0.25, x, y, "hatch"));
    line(lx - 28, ly - 2, lx - 6, ly, 2, 1.3); line(lx + 6, ly - 2, lx + 28, ly - 4, 2, 1.3);
    outlineInk(3);

    return flush();
  };
})();
return sprouting_acorn_root_mono;
},
function(){
const copper_watering_rose_mono = (() => {
  // 真鍮の細口シャワー注ぎ口  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 24;
    const bob = Math.sin(t * Math.PI / 12) * 2.5;
    capsule(32, 45 + bob, 69, 67 + bob, 8.6, (x, y, u, nd, dx, dy) => nd > 0.82 ? 2 : ink(0.76 - (dx + dy) * 0.35, x, y, "vert"));
    capsule(58, 61 + bob, 69, 67 + bob, 11.2, (x, y, u, nd) => nd > 0.8 ? 2 : ink(0.55, x, y, "hatch"));
    poly([[61, 65 + bob], [97, 45 + bob], [87, 95 + bob], [56, 78 + bob]], (x, y) => ink(0.72 - (y - 52) * 0.008, x, y, "vert"));
    ellipse(93, 71 + bob, 11, 26, (x, y, u, v, d) => (Math.round(y) % 8 < 2 && Math.round(x) % 6 < 2 && d < 0.72) ? 2 : ink(0.84 - u * 0.25, x, y, "stipple"));
    outlineInk(3);
    for (let row = 0; row < 5; row++) {
      for (let j = 0; j < 4; j++) {
        const p = (t * 0.15 + j * 0.25 + row * 0.11) % 1;
        const wx = 99 + p * 38, wy = 52 + row * 9.5 + bob + p * 34 + p * p * 17 + (row - 2) * p * 10;
        if (wx < 146 && wy < 144) ellipse(wx, wy, 1.8, 1.8, 2);
      }
    }

    return flush();
  };
})();
return copper_watering_rose_mono;
},
function(){
const lantern_moth_spirit_mono = (() => {
  // 灯り羽の大きな月蛾精霊  12fps

  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0 clear, 1 white (#fffffb), 2 black (#10101a)
  const tmp = new Uint8Array(S * S);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && v) buf[yi * S + xi] = v;
  }
  function rpx(x, y, v) { px(Math.round(x), Math.round(y), v); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Authentic woodcut shading returning 1 (paper white) or 2 (ink black).
  // light: 0 = deep black shadow, 1 = pure white highlight.
  function ink(light, x, y, mode) {
    const xi = x | 0, yi = y | 0;
    const d = clamp(1 - light, 0, 1); // darkness 0..1
    if (d <= 0.06) return 1;
    if (d >= 0.94) return 2;
    const bay = B4[yi & 3][xi & 3] / 16;
    if (mode === "solid") return d >= 0.5 ? 2 : 1;
    if (mode === "hatch") {
      if (d > 0.72) return ((xi + yi) % 3 === 0 && (xi - yi + 300) % 4 === 0) ? 1 : 2;
      if (d > 0.48) return (xi + yi) % 3 === 0 ? 2 : (d > 0.62 && (xi - yi + 300) % 6 === 0) ? 2 : 1;
      if (d > 0.22) return (xi + yi) % 4 === 0 ? 2 : 1;
      return bay < d * 0.5 ? 2 : 1;
    }
    if (mode === "rhatch") {
      const m = (xi - yi + 312);
      if (d > 0.72) return (m % 3 === 0 && (xi + yi) % 4 === 0) ? 1 : 2;
      if (d > 0.44) return m % 3 === 0 ? 2 : 1;
      if (d > 0.20) return m % 5 === 0 ? 2 : 1;
      return 1;
    }
    if (mode === "cross") {
      const a = (xi + yi) % 4 === 0;
      const b = (xi - yi + 312) % 4 === 0;
      if (d > 0.78) return (a || b || ((xi + yi) % 2 === 0)) ? 2 : 1;
      if (d > 0.52) return (a || b) ? 2 : 1;
      if (d > 0.26) return a ? 2 : 1;
      return bay < d * 0.45 ? 2 : 1;
    }
    if (mode === "grain") {
      const w = Math.floor(yi + Math.sin(xi * 0.11) * 1.8);
      if (d > 0.68) return (w % 3 === 0) ? 1 : 2;
      if (d > 0.38) return (w % 3 === 0) ? 2 : (bay < d * 0.35 ? 2 : 1);
      return (w % 5 === 0 && (xi & 1)) ? 2 : 1;
    }
    if (mode === "vert") {
      if (d > 0.72) return (xi % 3 === 0) ? 1 : 2;
      if (d > 0.42) return (xi % 3 === 0) ? 2 : (bay < d * 0.3 ? 2 : 1);
      if (d > 0.20) return (xi % 4 === 0 && yi % 2 === 0) ? 2 : 1;
      return 1;
    }
    if (mode === "stipple") {
      const h = hash2(xi >> 1, yi >> 1);
      const t = d * 1.1 + (h - 0.5) * 0.32;
      return bay < t ? 2 : 1;
    }
    return bay < d ? 2 : 1;
  }

  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, v, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, v);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, v);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const v = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (v) px(x, y, v);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const vv = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + vv * vv;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, vv, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(S - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(S - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1, minX = S, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(S - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(S - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 36;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  // Classic 1-bit diamond sparkle with crisp ink halo
  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(xi + i, yi - 1, 2); px(xi + i, yi + 1, 2);
      px(xi - 1, yi + i, 2); px(xi + 1, yi + i, 2);
    }
    px(xi - r - 1, yi, 2); px(xi + r + 1, yi, 2);
    px(xi, yi - r - 1, 2); px(xi, yi + r + 1, 2);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) px(xi + i, yi + j, 2);
    for (let i = -r + 1; i <= r - 1; i++) { px(xi + i, yi, 1); px(xi, yi + i, 1); }
    px(xi, yi, 1);
  }
  // Fast multi-pass 4-connected ink outline (reuses tmp buffer, zero GC, ~0.08ms!)
  function outlineInk(w) {
    const passes = Math.max(1, Math.min(3, w || 2));
    for (let p = 0; p < passes; p++) {
      tmp.set(buf);
      for (let y = 1; y < S - 1; y++) {
        const r = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = r + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = 2;
        }
      }
    }
  }
  // Extra clean inner ink contour separating silhouette parts
  function edgeLine(pts, v, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], v || 2, r === undefined ? 0.9 : r);
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const spread = 1 - Math.abs(Math.sin(t * Math.PI / 18)) * 0.22;
    const cy = 76 + Math.round(Math.sin(t * Math.PI / 18 - 0.5) * 5.5);
    [-1, 1].forEach(side => {
      const hx = 78 + side * 26 * spread;
      ellipse(hx, cy + 17, 20.5 * spread, 20, (x, y, u, v, d) => d > 0.9 ? 2 : ink(0.82 - v * 0.25, x, y, "stipple"));
      bez([78 + side * 24 * spread, cy + 32], [78 + side * 39 * spread, cy + 43], [78 + side * 24 * spread, cy + 54], 3.8, 2, 16);
      const fw = [[78, cy - 6], [78 + side * 54 * spread, cy - 32], [78 + side * 47 * spread, cy + 4], [78 + side * 15 * spread, cy + 11]];
      poly(fw, (x, y) => ink(0.86 - (y - cy) * 0.006, x, y, "stipple")); edgeLine(fw, 2, 1.8);
      ellipse(78 + side * 36 * spread, cy - 11, 7.8 * spread, 7.8, (x, y, u, v, d) => d > 0.7 ? 2 : 1);
      ellipse(hx, cy + 15, 5.0 * spread, 5.0, (x, y, u, v, d) => d > 0.65 ? 2 : 1);
    });
    ellipse(78, cy + 2, 11, 21, (x, y, u, v, d) => d > 0.85 ? 2 : 1);
    line(74, cy - 17, 63, cy - 32, 2, 1.4); line(82, cy - 17, 93, cy - 32, 2, 1.4);
    outlineInk(3);
    for (let i = 0; i < 6; i++) {
      const ph = ((t + i * 6) % 36) / 36;
      const sy = cy + 13 + ph * 38;
      if (sy < 140) sparkle(39 + ((i * 17) % 82), sy, 3);
    }

    return flush();
  };
})();
return lantern_moth_spirit_mono;
}
]);
