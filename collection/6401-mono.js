window.pixelBatch("6401-mono",[
function(){
const mini_thermal_camera_mono = (() => {
  // 小型の赤外線サーモ機器  12fps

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
    poly([[56, 86], [82, 86], [71, 132], [45, 132]], (x, y) => ink((y % 11 < 2) ? 0.16 : 0.34, x, y, "cross"));
    rrect(78, 88, 11, 15, 3, (x, y) => ink(0.75, x, y, "hatch"));
    rrect(43, 121, 30, 11, 4, (x, y) => ink(y < 126 ? 0.85 : 0.55, x, y, "hatch"));
    rrect(28, 32, 80, 56, 10, (x, y, u, v) => v < 0.12 ? 1 : ink(0.80 - v * 0.25 - u * 0.15, x, y, "hatch"));
    rrect(106, 43, 22, 35, 5, (x, y, u, v) => ink(v < 0.2 ? 0.52 : 0.24, x, y, "cross"));
    ellipse(125, 61, 6, 13, 2);
    rrect(37, 41, 61, 41, 5, 2);
    for (let y = 45; y < 78; y++) {
      for (let x = 41; x < 94; x++) {
        const u = (x - 41) / 53, v = (y - 45) / 33;
        const bx = 0.50 + Math.sin(t * Math.PI / 24) * 0.16;
        const by = 0.48 + Math.cos(t * Math.PI / 12) * 0.12;
        const heat = Math.exp(-Math.pow((u - bx) * 1.1, 2) * 14 - Math.pow(v - by, 2) * 14);
        px(x, y, heat > 0.72 ? 1 : heat > 0.44 ? ink(0.72, x, y, "stipple") : heat > 0.24 ? ink(0.42, x, y, "hatch") : 2);
      }
    }
    line(67, 56, 67, 66, 1, 0.8); line(62, 61, 72, 61, 1, 0.8);
    outlineInk(3);

    return flush();
  };
})();
return mini_thermal_camera_mono;
},
function(){
const park_drinking_tap_mono = (() => {
  // 公園の小さな手洗い蛇口柱  12fps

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
    rrect(30, 26, 48, 104, 4, (x, y, u) => {
      if ((y - 26) % 17 < 2 || (x - 30) % 21 < 2) return 2;
      return ink(0.92 - u * 0.20, x, y, "stipple");
    });
    rrect(26, 19, 56, 11, 4, (x, y, u) => ink(0.55 - u * 0.28, x, y, "vert"));
    rrect(26, 102, 104, 30, 6, (x, y, u, v) => (v < 0.22) ? ink(0.50, x, y, "hatch") : (x % 17 < 2) ? 2 : ink(0.88, x, y, "stipple"));
    ellipse(99, 104, 28, 8, (x, y, u, v, d) => d > 0.8 ? 2 : ink(0.38, x, y, "cross"));
    capsule(74, 56, 108, 56, 6.0, (x, y, u, nd, dx, dy) => nd > 0.78 ? 2 : dy < -0.2 ? 1 : ink(0.62 - dy * 0.3, x, y, "vert"));
    capsule(108, 56, 112, 67, 5.2, (x, y, u, nd, dx) => nd > 0.78 ? 2 : dx < 0 ? 1 : ink(0.42, x, y, "vert"));
    const turn = Math.round(Math.sin(t * Math.PI / 18) * 3);
    rrect(89, 39, 7.5, 14, 2, 2);
    line(80, 41 + turn * 0.4, 102, 41 - turn * 0.4, 2, 2.4);
    for (let i = 0; i <= 32; i++) {
      const u = i / 32, wx = 112 + u * 4.5, wy = 69 + u * 35;
      rpx(wx + Math.sin(u * 12 - t * 0.9) * 1.4, wy, i % 2 === 0 ? 2 : 1);
      rpx(wx - 2, wy, 2);
    }
    const sp = (t % 12) / 12;
    ring(115, 104, 8 + sp * 15, 3 + sp * 3, 1.0, 2);
    outlineInk(3);

    return flush();
  };
})();
return park_drinking_tap_mono;
},
function(){
const sunlit_greenhouse_aisle_mono = (() => {
  // 陽だまりの温室ガラス通路  12fps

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
    const sway = Math.sin(t * Math.PI / 24) * 3.8;
    rrect(17, 17, 122, 122, 26, (x, y) => {
      const beam = (x - 30) * 0.8 + (y - 26) * -0.5;
      if ((beam > 12 && beam < 30) || (beam > 48 && beam < 62)) return 1;
      return ink(0.84 - (y > 90 ? 0.25 : 0), x, y, "hatch");
    });
    for (let r = 0; r < 3; r++) ring(78, 78 + r * 13, 54 - r * 9, 52 - r * 9, 2.0, 2, Math.PI, Math.PI * 2);
    line(78, 22, 78, 82, 2, 1.8);
    poly([[43, 134], [69, 91], [87, 91], [113, 134]], (x, y) => (y % 11 < 2 || Math.abs(x - 78) < 2) ? 2 : ink(0.76, x, y, "stipple"));
    [[35, 112, 15], [121, 112, 15], [50, 97, 11], [106, 97, 11]].forEach(([px0, py0, h]) => {
      poly([[px0 - h * 0.7, py0], [px0 + h * 0.7, py0], [px0 + h * 0.5, py0 + h], [px0 - h * 0.5, py0 + h]], (x, y) => ink(0.45, x, y, "cross"));
      for (let k = -2; k <= 2; k++) ellipse(px0 + k * 5.4 + sway, py0 - 8 - (2 - Math.abs(k)) * 5.4, 7.8, 6.0, (x, y, u, v, d) => d > 0.82 ? 2 : ink(0.72 - v * 0.25, x, y, "stipple"));
    });
    line(78, 22, 78 + sway * 0.4, 46, 2, 1.4);
    ellipse(78 + sway * 0.4, 50, 9.8, 6.0, (x, y) => ink(0.42, x, y, "cross"));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const cx = x < 43 ? 43 : x > 112 ? 112 : x;
      const cy = y < 43 ? 43 : y > 112 ? 112 : y;
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > 26 * 26) buf[y * S + x] = 0;
    }
    outlineInk(3);
    sparkle(56 + (t % 12), 54, 4);

    return flush();
  };
})();
return sunlit_greenhouse_aisle_mono;
},
function(){
const lava_stepping_stone_mono = (() => {
  // 溶岩に浮かぶ黒曜の足場  12fps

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
    const bob = Math.round(Math.sin(t * Math.PI / 18) * 5.5);
    const pulse = Math.sin(t * Math.PI / 9) * 0.5 + 0.5;
    ellipse(78, 110, 52, 20.5, (x, y, u, v, d) => {
      if (d > 0.90) return 2;
      const heat = 1 - d * 0.72 + Math.sin(u * 8 + t * 0.4) * 0.14;
      return ink(heat, x, y, "stipple");
    });
    poly([[30, 74 + bob], [126, 74 + bob], [112, 102 + bob], [91, 110 + bob], [61, 106 + bob], [39, 95 + bob]],
      (x, y) => (Math.abs(Math.sin((x + y * 0.4) * 0.13)) < 0.12 && y > 80 + bob) ? 1 : ink(0.24 - (x > 86 ? 0.08 : 0), x, y, "cross")
    );
    ellipse(78, 74 + bob, 47.5, 17.8, (x, y, u, v, d) => d > 0.92 ? 2 : (Math.hypot(u - 0.1, v) < 0.16 && pulse > 0.4) ? 1 : ink(0.45 - u * 0.25, x, y, "hatch"));
    line(48, 67 + bob, 72, 62 + bob, 1, 1.5);
    outlineInk(3);
    for (let i = 0; i < 6; i++) {
      const ph = ((t + i * 6) % 36) / 36;
      const sy2 = 95 - ph * 60;
      if (sy2 > 18 && ph < 0.9) sparkle(32 + ((i * 19) % 94), sy2, 3);
    }

    return flush();
  };
})();
return lava_stepping_stone_mono;
},
function(){
const knit_cable_legwarmer_mono = (() => {
  // 縄編み毛糸のレッグカバー  12fps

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
    const b1 = Math.round(Math.sin(t * Math.PI / 18) * 4.5);
    const b2 = Math.round(Math.sin(t * Math.PI / 18 + 1.0) * 4.5);
    function drawWarmer(cx, cy, tilt) {
      rrect(cx - 21, cy - 39, 42, 15, 5, (x, y) => ((x - cx) % 6 < 2) ? 2 : ink(0.86, x, y, "stipple"));
      for (let y = cy - 26; y <= cy + 30; y++) {
        const v = (y - (cy - 26)) / 56;
        const bulge = 21 + Math.sin(v * Math.PI) * 5.5 + v * 3;
        const xOff = Math.sin(v * Math.PI * 1.5) * tilt;
        for (let x = Math.floor(cx - bulge + xOff); x <= Math.ceil(cx + bulge + xOff); x++) {
          const u = (x - (cx + xOff)) / bulge;
          const cable = Math.sin((y - cy) * 0.34 + Math.abs(u) * 3.5);
          const seam = Math.abs(u) < 0.14 || Math.abs(Math.abs(u) - 0.56) < 0.1;
          px(x, y, ink(0.82 - u * 0.25 + (seam ? cable * 0.22 : -0.05), x, y, seam ? "hatch" : "stipple"));
        }
      }
      rrect(cx - 26, cy + 26, 52, 15, 5, (x, y) => ((x - cx) % 6 < 2) ? 2 : ink(0.76, x, y, "stipple"));
    }
    drawWarmer(54, 74 + b1, -2.5);
    drawWarmer(102, 80 + b2, 3.0);
    outlineInk(3);

    return flush();
  };
})();
return knit_cable_legwarmer_mono;
},
function(){
const peach_oolong_iced_tea_mono = (() => {
  // 白桃香る冷たい烏龍茶  12fps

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
    const bob = Math.sin(t * Math.PI / 24) * 4.2;
    for (let y = 37; y <= 128; y++) {
      const v = (y - 37) / 91, hw = 35.5 - v * 7.5;
      for (let x = Math.floor(76 - hw); x <= Math.ceil(76 + hw); x++) {
        const u = (x - 76) / hw;
        if (Math.abs(u) > 0.88) px(x, y, u < 0 ? 1 : 2);
        else if (y < 50) px(x, y, ink(0.92, x, y, "stipple"));
        else px(x, y, ink(0.68 - v * 0.38 - u * 0.18, x, y, "hatch"));
      }
    }
    [[60, 62 + bob * 0.6], [86, 73 - bob * 0.5], [71, 93 + bob * 0.4]].forEach(([ix, iy]) => {
      rrect(ix - 11, iy - 9, 22, 18, 3, (x, y, u, v) => (u < 0.18 || v < 0.18 || u > 0.82 || v > 0.82) ? 2 : 1);
    });
    ellipse(67, 106 + bob, 13.5, 7.8, (x, y, u, v, d) => d > 0.8 ? 2 : ink(0.90, x, y, "stipple"));
    ellipse(89, 56 - bob * 0.7, 12.5, 7.2, (x, y, u, v, d) => d > 0.8 ? 2 : ink(0.92, x, y, "stipple"));
    ellipse(106, 37, 16, 14, (x, y, u, v, d) => d > 0.78 ? 2 : ink(0.86 - v * 0.15, x, y, "stipple"));
    capsule(58, 54, 48, 22, 3.8, (x, y, u, nd, dx) => nd > 0.7 ? 2 : dx < 0 ? 1 : ink(0.55, x, y, "vert"));
    ellipse(76, 37, 36, 7.5, (x, y, u, v) => v < -0.2 ? 1 : 2);
    line(50, 54, 54, 117, 1, 2.0);
    outlineInk(3);
    if (Math.sin(t * Math.PI / 12) > 0.35) sparkle(106, 26, 5);

    return flush();
  };
})();
return peach_oolong_iced_tea_mono;
},
function(){
const tin_pop_boat_toy_mono = (() => {
  // ろうそく走りのブリキ船  12fps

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
    const bob = Math.round(Math.sin(t * Math.PI / 6) * 4.2);
    poly([[61, 74 + bob], [95, 74 + bob], [102, 91 + bob], [56, 91 + bob]], (x, y, ) => ink(0.92, x, y, "stipple"));
    rrect(67, 78 + bob, 13, 9, 2, (x, y) => ink(0.35, x, y, "hatch"));
    rrect(86, 78 + bob, 11, 9, 2, (x, y) => ink(0.35, x, y, "hatch"));
    rrect(78, 50 + bob, 11, 24, 2, (x, y, u) => ink(0.52 - u * 0.3, x, y, "vert"));
    rrect(76, 48 + bob, 15, 6, 2, 2);
    poly([[34, 91 + bob], [132, 86 + bob], [119, 110 + bob], [43, 110 + bob]], (x, y) =>
      y > 100 + bob ? ink(0.28, x, y, "cross") : y > 96 + bob ? 1 : ink(0.58, x, y, "hatch")
    );
    capsule(41, 100 + bob, 28, 102 + bob, 3.0, 2);
    for (let x = 30; x <= 130; x++) {
      const wy = 110 + Math.sin(x * 0.18 - t * 0.8) * 3.0;
      rpx(x, wy, (x + t) % 10 < 4 ? 1 : 2);
      rpx(x, wy + 2, 2); rpx(x, wy + 4, 2);
    }
    outlineInk(3);
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 8) % 24) / 24;
      if (p < 0.88) ellipse(28 - p * 8, 99 - p * 26, 4.8, 4.8, (x, y, u, v, d) => d > 0.65 ? 2 : 1);
    }

    return flush();
  };
})();
return tin_pop_boat_toy_mono;
},
function(){
const climbing_chalk_ball_mono = (() => {
  // 白いチョーク玉と網袋  12fps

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
    const bounce = Math.round(Math.abs(Math.sin(t * Math.PI / 18)) * 15);
    const cy = 89 - bounce;
    for (let i = 0; i < 8; i++) {
      const side = i % 2 === 0 ? -1 : 1, ph = ((t + i * 4) % 18) / 18;
      const r = (1 - ph * 0.65) * 9;
      if (r > 2.5) ellipse(78 + side * (34 + ph * 22), 95 - ph * 34 + (i % 3) * 6, r, r * 0.88, (x, y, u, v, d) => d > 0.7 ? 2 : 1);
    }
    ellipse(78, cy - 35, 9.8, 8.5, 1);
    rrect(71, cy - 32, 14, 7.5, 2.5, (x, y) => ink(0.32, x, y, "hatch"));
    bez([78, cy - 28], [95, cy - 39], [108, cy - 26], 2.2, 2, 14);
    bez([78, cy - 28], [60, cy - 41], [49, cy - 24], 2.2, 2, 14);
    ellipse(78, cy, 33.5, 31.5, (x, y, u, v, d) => {
      const mesh = ((x + y) % 11 === 0) || ((x - y + 200) % 11 === 0);
      if (mesh && d < 0.96) return 2;
      return ink(0.95 - v * 0.25 - u * 0.14, x, y, "stipple");
    });
    outlineInk(3);

    return flush();
  };
})();
return climbing_chalk_ball_mono;
},
function(){
const porcelain_crane_rest_mono = (() => {
  // 白磁の折り鶴かざり  12fps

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
    const sheenX = (t / 48) * 140 + 10;
    const bw = [[69, 78], [41, 37], [82, 60], [89, 82]];
    poly(bw, (x, y) => ink(y < 52 ? 0.65 : 0.88, x, y, "stipple")); edgeLine(bw, 2, 1.5);
    const tail = [[65, 91], [22, 104], [56, 106], [78, 95]];
    poly(tail, (x, y) => ink(x < 37 ? 0.60 : 0.80, x, y, "hatch")); edgeLine(tail, 2, 1.5);
    const bd = [[56, 95], [78, 71], [104, 91], [78, 112]];
    poly(bd, (x, y) => Math.abs(x - sheenX) < 6 ? 1 : ink(x + y < 168 ? 0.94 : 0.72, x, y, "stipple")); edgeLine(bd, 2, 1.6);
    const nk = [[95, 89], [117, 41], [123, 45], [104, 95]];
    poly(nk, 1); edgeLine(nk, 2, 1.5);
    const bk = [[117, 41], [134, 50], [119, 54]];
    poly(bk, (x, y) => ink(0.55, x, y, "hatch")); edgeLine(bk, 2, 1.3);
    const fw = [[65, 82], [48, 52], [99, 71], [91, 99]];
    poly(fw, (x, y) => Math.abs(x - sheenX) < 6 ? 1 : ink(y < 63 || x < 56 ? 0.68 : 0.92, x, y, "stipple")); edgeLine(fw, 2, 1.6);
    outlineInk(3);
    if (Math.sin(t * Math.PI / 12) > 0.35) sparkle(48, 48, 6);

    return flush();
  };
})();
return porcelain_crane_rest_mono;
},
function(){
const bamboo_slit_drum_mono = (() => {
  // 竹の切り込みスリット太鼓  12fps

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
    const hit = t < 5 ? 1 : t < 12 ? 0.5 : 0;
    capsule(38, 91, 114, 78, 24, (x, y, u, nd, dx, dy) => {
      if (nd > 0.92) return 2;
      if (Math.abs(u - 0.14) < 0.04 || Math.abs(u - 0.86) < 0.04) return 2;
      return ink(0.76 - dy * 0.42, x, y, "grain");
    });
    ellipse(116, 78, 10, 23, (x, y, u, v, d) => d < 0.65 ? 2 : ink(0.70, x, y, "stipple"));
    line(54, 71, 58, 91, 2, 2.2); line(93, 65, 97, 84, 2, 2.2); line(56, 80, 95, 74, 2, 2.5);
    rrect(48, 110, 17, 11, 2, 2); rrect(91, 104, 17, 11, 2, 2);
    const mAng = -0.35 + (hit > 0.6 ? 0.35 : hit > 0 ? 0.12 : -0.15);
    const head = rot(78, 56, 125, 39, mAng);
    capsule(125, 39, head[0], head[1], 3.5, 2);
    ellipse(head[0], head[1], 9, 8, (x, y, u, v, d) => d > 0.72 ? 2 : ink(0.84 - (u + v) * 0.3, x, y, "grain"));
    outlineInk(3);
    if (t < 18) {
      const p = t / 18;
      ring(76, 76, 22 + p * 22, 13 + p * 16, 1.3, 2, Math.PI * 1.1, Math.PI * 1.9);
    }

    return flush();
  };
})();
return bamboo_slit_drum_mono;
}
]);
