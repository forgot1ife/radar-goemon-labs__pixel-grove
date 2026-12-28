window.pixelBatch("6421-mono",[
function(){
const street_calligrapher_mono = (() => {
  // 大筆を振るう路上の書家  12fps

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
    const sw = Math.sin(t * Math.PI / 18);
    poly([[35, 130], [43, 76], [86, 76], [93, 130]], (x, y) => ink(0.32, x, y, "cross"));
    line(54, 76, 65, 106, 1, 2.4); line(76, 76, 65, 106, 1, 2.4);
    ellipse(65, 52, 22, 21, (x, y, u, v, d) => d > 0.9 ? 2 : ink(0.88 - u * 0.15, x, y, "stipple"));
    ellipse(65, 40, 23, 12.5, (x, y, u, v) => v < 0.25 ? ink(0.18, x, y, "hatch") : 0);
    rrect(41, 43, 47, 6, 1.5, 1);
    ellipse(58, 56, 2.5, 2.5, 2); ellipse(74, 56, 2.5, 2.5, 2);
    const hx = 93 + sw * 7.5, hy = 93 - Math.abs(sw) * 5.5;
    capsule(58, 89, hx, hy, 7.8, (x, y, u) => u > 0.78 ? 1 : ink(0.36, x, y, "hatch"));
    capsule(hx - 22, hy - 30, hx + 9, hy + 11, 4.3, (x, y, u) => u % 0.3 < 0.08 ? 2 : 1);
    bez([hx + 9, hy + 11], [hx + 15, hy + 19], [106 + sw * 17, 115 - sw * 13], (u) => 9 * (1 - u * 0.75), 2, 18);
    outlineInk(3);
    bez([91, 126], [134, 91 - sw * 13], [121, 37], 3.4, 2, 22);
    bez([91, 126], [134, 91 - sw * 13], [121, 37], 1.4, 1, 22);
    sparkle(121, 37, t % 12 < 6 ? 7 : 4);

    return flush();
  };
})();
return street_calligrapher_mono;
},
function(){
const cloud_upload_arrow_mono = (() => {
  // 雲へ昇る送信矢印ボタン  12fps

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
    const u = t / 36, lift = Math.min(1, u / 0.72), ay = 108 - Math.round(lift * 32);
    ellipse(48, 89, 22.5, 20.5, (x, y, ux, vy) => ink(0.95 - (vy > 0.35 ? 0.25 : 0), x, y, "stipple"));
    ellipse(108, 89, 22.5, 20.5, (x, y, ux, vy) => ink(0.95 - (vy > 0.35 ? 0.25 : 0), x, y, "stipple"));
    ellipse(78, 65, 31.5, 29, 1);
    rrect(45, 76, 65, 34, 8, (x, y, ux, vy) => ink(vy > 0.72 ? 0.74 : 0.96, x, y, "stipple"));
    const ar = [[78, ay - 19], [100, ay + 2], [87, ay + 2], [87, ay + 24], [69, ay + 24], [69, ay + 2], [56, ay + 2]];
    poly(ar, (x, y) => ink(x < 78 ? 0.45 : 0.24, x, y, "cross"));
    edgeLine(ar, 2, 1.8);
    outlineInk(3);
    if (u >= 0.72) { sparkle(54, 37, 6); sparkle(104, 39, 5); }

    return flush();
  };
})();
return cloud_upload_arrow_mono;
},
function(){
const rolling_hedgehog_ball_mono = (() => {
  // 丸まって覗くハリネズミ  12fps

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
    const peek = Math.sin(t * Math.PI / 18) * 3.8, tw = Math.sin(t * Math.PI / 4) * 2.0;
    ellipse(74, 82, 42, 40, (x, y, u, v, d) => {
      const sp = Math.sin(Math.atan2(v, u) * 16 + Math.floor(d * 5) * 0.7);
      if (sp > 0.65 && d > 0.45) return 1;
      return ink(sp < -0.45 ? 0.16 : 0.38, x, y, "cross");
    });
    for (let i = 0; i < 16; i++) {
      const a = 0.7 + (i / 15) * Math.PI * 1.55;
      line(74 + Math.cos(a) * 39, 82 + Math.sin(a) * 37, 74 + Math.cos(a) * 50, 82 + Math.sin(a) * 45, 2, 2.5);
      if (i % 2 === 0) line(74 + Math.cos(a) * 40, 82 + Math.sin(a) * 38, 74 + Math.cos(a) * 48, 82 + Math.sin(a) * 43, 1, 0.9);
    }
    const fx = 102 + peek, fy = 86;
    ellipse(fx, fy, 20, 18, (x, y, u, v, d) => d > 0.88 ? 2 : ink(0.92 - v * 0.18, x, y, "stipple"));
    poly([[fx + 9, fy - 6], [fx + 26, fy + tw], [fx + 9, fy + 9]], 1);
    ellipse(fx + 26, fy + tw, 3.8, 3.4, 2);
    ellipse(fx + 4, fy - 3, 4.3, 4.3, 2); px(fx + 3, fy - 5, 1);
    outlineInk(3);

    return flush();
  };
})();
return rolling_hedgehog_ball_mono;
},
function(){
const baked_fig_tartlet_mono = (() => {
  // 焼きいちじくの小さなタルト  12fps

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
    const sheen = (t / 48) * 124 + 16;
    ellipse(78, 104, 55, 26, (x, y, u, v, d) => ink(0.68 - v * 0.3 + Math.sin(Math.atan2(v, u) * 18) * 0.14, x, y, "hatch"));
    ellipse(78, 91, 45, 19, 1);
    [[52, 78], [104, 78], [78, 56]].forEach(([fx, fy]) => {
      ellipse(fx, fy, 25.5, 23, (x, y, u, v, d) => {
        if (d > 0.72) return ink(0.24, x, y, "cross");
        if (Math.abs(x - sheen) < 4.5) return 1;
        if (d < 0.25) return 1;
        if ((x * 3 + y * 5) % 13 < 2 && d < 0.65) return 2;
        return ink(0.65 - d * 0.35, x, y, "stipple");
      });
    });
    ellipse(108, 95, 13, 7, (x, y, u, v, d) => d > 0.78 ? 2 : ink(0.65, x, y, "hatch"));
    outlineInk(3);
    if (Math.sin(t * Math.PI / 12) > 0.35) sparkle(74, 52, 6);

    return flush();
  };
})();
return baked_fig_tartlet_mono;
},
function(){
const cupped_listening_ear_mono = (() => {
  // 音を聴く添え手と耳  12fps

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
    ellipse(48, 78, 24, 43, (x, y) => ink(x < 52 ? 0.22 : 0.85, x, y, x < 52 ? "cross" : "stipple"));
    ellipse(67, 76, 20, 29, (x, y, u, v, d) => {
      if (d > 0.84) return 2;
      if (Math.hypot(u - 0.12, v + 0.05) < 0.42) return ink(0.32, x, y, "cross");
      return ink(0.88 - u * 0.2, x, y, "stipple");
    });
    ring(67, 76, 12.5, 20, 1.5, 1, Math.PI * 0.8, Math.PI * 1.65);
    bez([74, 117], [99, 112], [102, 78], 10.8, (x, y, u, nd, dx, dy) => nd > 0.84 ? 2 : ink(0.86 - (dx + dy) * 0.28, x, y, "stipple"), 24);
    capsule(99, 76, 95, 50, 7.8, (x, y, u, nd, dx) => nd > 0.8 ? 2 : ink(0.86 - dx * 0.3, x, y, "stipple"));
    outlineInk(3);
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 12) % 36) / 36;
      if (p < 0.9) ring(82, 76, 47 - p * 26, (47 - p * 26) * 0.85, 1.4, 2, -0.58, 0.58);
    }

    return flush();
  };
})();
return cupped_listening_ear_mono;
},
function(){
const digital_pill_timer_mono = (() => {
  // 飲み忘れ防止の電子薬箱  12fps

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
    const blink = (t % 12) < 6;
    ellipse(78, 86, 50, 45, (x, y) => ink(0.55, x, y, "vert"));
    ellipse(78, 78, 50, 45, (x, y, u, v, d) => {
      if (d > 0.86) return ink(0.45, x, y, "hatch");
      const a = Math.atan2(v, u);
      const rib = Math.abs(((a + Math.PI) % (Math.PI / 3)) - Math.PI / 6) > 0.46;
      if (d < 0.34) return 2;
      if (rib) return 2;
      if (d > 0.5 && d < 0.72) return ink(0.48 + ((Math.floor((a + Math.PI) / (Math.PI / 3)) % 2) * 0.25), x, y, "hatch");
      return ink(0.95, x, y, "stipple");
    });
    ellipse(78, 78, 18.6, 18.6, (x, y, u, v, d) => d > 0.8 ? 1 : 2);
    ellipse(78, 78, 13.4, 13.4, blink ? 1 : (x, y) => ink(0.32, x, y, "cross"));
    rrect(67, 26, 22, 10, 3, 2);
    outlineInk(3);
    if (blink) sparkle(78, 78, 5);

    return flush();
  };
})();
return digital_pill_timer_mono;
},
function(){
const mini_waffle_ball_maker_mono = (() => {
  // 丸型ベビーカステラ焼き機  12fps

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
    const open = 0.25 + 0.75 * (0.5 - 0.5 * Math.cos((t / 48) * Math.PI * 2));
    const lift = Math.round(open * 28);
    ellipse(78, 99, 55, 22.5, (x, y, u, v, d) => d > 0.86 ? 2 : ink(0.22, x, y, "cross"));
    [[50, 95], [78, 86], [106, 95], [65, 104], [91, 104]].forEach(([bx, by]) => {
      ellipse(bx, by, 12.5, 10, (x, y, u, v, d) => d > 0.85 ? 2 : ink(0.86 - (u + v) * 0.28, x, y, "stipple"));
    });
    rrect(22, 102, 112, 26, 10, (x, y, u, v) => v > 0.72 ? ink(0.24, x, y, "cross") : ink(0.56 - u * 0.24, x, y, "hatch"));
    rrect(69, 110, 17, 8, 2, 1);
    ellipse(78, 71 - lift, 55, 22.5, (x, y, u, v, d) => d > 0.90 ? 2 : ink(0.68 - v * 0.3 - u * 0.16, x, y, "hatch"));
    rrect(67, 84 - lift, 22, 8.5, 3, 2);
    rrect(63, 82 - Math.round(lift * 0.5), 30, 13, 2, 2);
    outlineInk(3);
    if (open > 0.3) {
      for (let k = 0; k < 2; k++) {
        const p = ((t + k * 24) % 48) / 48;
        if (p < 0.88) ellipse(61 + k * 34 + Math.sin(p * 6) * 5, 86 - p * 38, 5.5, 4.8, (x, y, u, v, d) => d > 0.65 ? 2 : 1);
      }
    }

    return flush();
  };
})();
return mini_waffle_ball_maker_mono;
},
function(){
const wooden_ring_hook_toss_mono = (() => {
  // 輪を掛ける木製フック遊び  12fps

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
    const sw = Math.sin(t * Math.PI / 24);
    const sh = [[39, 26], [117, 26], [117, 99], [78, 125], [39, 99]];
    poly(sh, (x, y) => (x % 15 < 2) ? 2 : ink(0.45, x, y, "grain"));
    edgeLine(sh, 2, 1.5);
    ellipse(78, 65, 11, 11, (x, y, u, v, d) => d > 0.7 ? 2 : 1);
    bez([78, 65], [78, 86], [78, 76], 4.8, 1, 14);
    const rx = 78 + sw * 37, ry = 99 - Math.abs(sw) * 17;
    line(78, 26, rx, ry - 15, 2, 1.2);
    ring(rx, ry, 16.5, 16.5, 4.2, 2);
    ring(rx, ry, 16.5, 16.5, 2.0, 1);
    outlineInk(3);
    if (Math.abs(sw) < 0.22) { sparkle(58, 63, 6); sparkle(99, 67, 5); }

    return flush();
  };
})();
return wooden_ring_hook_toss_mono;
},
function(){
const folding_brass_magnifier_mono = (() => {
  // 折りたたみ真鍮の携帯ルーペ  12fps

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
    const openAng = 0.72 + Math.sin(t * Math.PI / 24) * 0.45;
    const pivX = 52, pivY = 99;
    const lensC = rot(99, 74, pivX, pivY, -openAng * 0.35 + 0.35);
    ellipse(lensC[0], lensC[1], 36, 36, (x, y, u, v, d) => d < 0.80 ? 0 : ink(0.76 - (u + v) * 0.3, x, y, "hatch"));
    ellipse(lensC[0], lensC[1], 28, 28, (x, y, u, v) => Math.abs(u + v + Math.sin(t * Math.PI / 12) * 0.3) < 0.24 ? 1 : ink(0.88 - (u + v) * 0.14, x, y, "stipple"));
    const cs = rot(56, 99, pivX, pivY, 0.25);
    capsule(cs[0] - 24, cs[1] + 11, cs[0] + 22, cs[1] - 13, 20.5, (x, y, u, nd, dx, dy) => nd > 0.82 ? 2 : ink(0.70 - (dx + dy) * 0.28, x, y, "vert"));
    ellipse(pivX, pivY, 7.5, 7.5, 2); ellipse(pivX, pivY, 3.8, 3.8, 1);
    outlineInk(3);
    if (t % 16 < 8) sparkle(lensC[0] - 13, lensC[1] - 13, 6);

    return flush();
  };
})();
return folding_brass_magnifier_mono;
},
function(){
const woven_tatami_stool_mono = (() => {
  // い草編みの丸座椅子スツール  12fps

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
    const sheen = (t / 48) * 130 + 13;
    for (let y = 65; y <= 112; y++) {
      for (let x = 25; x <= 131; x++) {
        const u = (x - 78) / 53, botY = 95 + Math.sqrt(Math.max(0, 1 - u * u)) * 20.5;
        if (y > botY) continue;
        if (y > botY - 11) px(x, y, ((x + y) % 10 < 3) ? 1 : 2);
        else px(x, y, (y % 6 < 2) ? 2 : ink(0.76 - u * 0.22, x, y, "grain"));
      }
    }
    ellipse(78, 65, 53, 24, (x, y, u, v, d) => {
      if (d > 0.88) return ink(0.26, x, y, "cross");
      if (Math.abs(x - sheen) < 6) return 1;
      const weave = ((x + (y & 2) * 2) % 8 < 2) || (y % 6 < 2);
      return weave ? ink(0.58, x, y, "stipple") : 1;
    });
    ring(78, 65, 48, 21, 2.0, 2);
    outlineInk(3);

    return flush();
  };
})();
return woven_tatami_stool_mono;
}
]);
