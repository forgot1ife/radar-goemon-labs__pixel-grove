window.pixelBatch("6431-mono",[
function(){
const glass_barometer_swan_mono = (() => {
  // 白鳥形の晴雨計ガラス管  12fps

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
    const lvl = 0.28 + 0.52 * (0.5 - 0.5 * Math.cos((t / 48) * Math.PI * 2));
    const spoutY = 84 - lvl * 37;
    ellipse(71, 102, 38, 25, (x, y, u, v, d) => {
      if (d > 0.86) return 2;
      if (y > 99 + (lvl - 0.5) * 9) return ink(0.36 - u * 0.2, x, y, "cross");
      return ink(0.95, x, y, "stipple");
    });
    poly([[30, 95], [43, 82], [56, 95]], 1);
    ellipse(71, 125, 28, 5.5, 2);
    bez([97, 97], [123, 69], [95, 32], 8.2, (x, y, u, nd) => {
      if (nd > 0.74) return 2;
      if (y >= spoutY) return ink(0.38, x, y, "hatch");
      return 1;
    }, 30);
    ellipse(93, 32, 8.2, 5.6, 1); line(86, 32, 80, 37, 2, 1.8);
    ring(71, 102, 30, 18, 1.6, 1, Math.PI * 1.15, Math.PI * 1.55);
    outlineInk(3);

    return flush();
  };
})();
return glass_barometer_swan_mono;
},
function(){
const handheld_label_embosser_mono = (() => {
  // カチッと打つ手動ラベル機  12fps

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
    const click = (t % 12 < 3) ? 2 : 0;
    const tapeLen = 13 + Math.floor((t / 36) * 21);
    rrect(95, 74, tapeLen, 13, 1.5, (x, y) => (y === 80 && x % 6 < 2) ? 2 : 1);
    poly([[56, 82], [84, 82], [67, 128], [41, 128]], (x, y) => ink(x < 56 ? 0.56 : 0.30, x, y, "hatch"));
    poly([[76, 84], [95, 89], [80 + click * 2, 123], [65, 121]], 2);
    rrect(26, 56, 82, 37, 10, (x, y, u, v) => v < 0.2 ? 1 : ink(0.58 - v * 0.25, x, y, "hatch"));
    ellipse(67, 52, 29, 25, (x, y, u, v, d) => {
      if (d < 0.35) return 1;
      const tick = Math.abs(Math.sin((Math.atan2(v, u) + (t / 36) * Math.PI * 2) * 6)) > 0.88;
      if (tick && d > 0.65) return 1;
      return ink(0.24, x, y, "cross");
    });
    ellipse(67, 52, 5.4, 5.4, 1);
    outlineInk(3);
    if (click) sparkle(67, 24, 5);

    return flush();
  };
})();
return handheld_label_embosser_mono;
},
function(){
const wooden_trail_signpost_mono = (() => {
  // 山の分岐の道標ポール  12fps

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
    const hop = Math.round(Math.abs(Math.sin(t * Math.PI / 9)) * -5.4);
    const wag = Math.round(Math.sin(t * Math.PI / 6) * 4.2);
    ellipse(76, 123, 35, 9.5, (x, y) => ink(0.55, x, y, "stipple"));
    rrect(67, 30, 17, 95, 3, (x, y, u) => ink(0.68 - u * 0.28, x, y, "grain"));
    const b1 = [[26, 56], [43, 43], [97, 43], [97, 67], [43, 67]];
    poly(b1, (x, y) => ink(0.84 - (y - 43) * 0.008, x, y, "grain")); edgeLine(b1, 2, 1.5);
    const b2 = [[56, 76], [110, 76], [128, 86], [110, 99], [56, 99]];
    poly(b2, (x, y) => ink(0.76 - (y - 76) * 0.008, x, y, "grain")); edgeLine(b2, 2, 1.5);
    const bx = 104, by = 63 + hop;
    ellipse(bx, by, 10.4, 9.0, (x, y, u, v, d) => d > 0.85 ? 2 : ink(0.68 - v * 0.25, x, y, "stipple"));
    poly([[bx + 6, by - 2], [bx + 19, by - 8 + wag], [bx + 13, by + 4 + wag]], 2);
    line(bx - 9, by - 2, bx - 15, by, 2, 1.6);
    outlineInk(3);

    return flush();
  };
})();
return wooden_trail_signpost_mono;
},
function(){
const starry_lighthouse_cliff_mono = (() => {
  // 星空と灯台の断崖夜景  12fps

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
    const sweep = Math.sin(t * Math.PI / 24);
    rrect(17, 17, 122, 122, 26, (x, y, u, v) => ink(0.18 + v * 0.14, x, y, "hatch"));
    rrect(17, 104, 122, 35, 8, (x, y) => ((y % 8 < 2) && ((x + Math.floor(t / 2)) % 19 < 8)) ? 1 : ink(0.28, x, y, "grain"));
    poly([[17, 104], [17, 139], [78, 139], [67, 106], [54, 89], [32, 89]], 2);
    if (sweep > -0.3) {
      poly([[52, 45], [125, 50 + sweep * 30 - 17], [125, 50 + sweep * 30 + 17], [52, 52]], 1);
    }
    poly([[39, 89], [43, 50], [58, 50], [63, 89]], (x, y) => (Math.floor((y - 50) / 11) % 2 === 0) ? ink(0.32, x, y, "cross") : 1);
    rrect(41, 41, 19, 10, 2, 1); poly([[39, 41], [51, 30], [63, 41]], 2);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const cx = x < 43 ? 43 : x > 112 ? 112 : x;
      const cy = y < 43 ? 43 : y > 112 ? 112 : y;
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > 26 * 26) buf[y * S + x] = 0;
    }
    outlineInk(3);
    [[91, 35], [112, 48], [76, 30], [119, 74]].forEach(([sx, sy], idx) => {
      if ((t + idx * 8) % 24 < 12) sparkle(sx, sy, 4);
    });

    return flush();
  };
})();
return starry_lighthouse_cliff_mono;
},
function(){
const glowing_mushroom_ledge_mono = (() => {
  // 発光キノコの地下足場  12fps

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
    const glow = 0.5 - 0.5 * Math.cos((t / 48) * Math.PI * 2);
    poly([[26, 99], [130, 99], [117, 123], [91, 130], [56, 125], [35, 115]], (x, y) => ink(0.28, x, y, "cross"));
    ellipse(78, 99, 52, 11, (x, y) => ink(0.45, x, y, "hatch"));
    [[54, 97, 28, 20.5], [102, 97, 24, 17.8], [78, 97, 41, 29]].forEach(([sx, sy, h, w], idx) => {
      capsule(sx, sy, sx, sy - h + 8, idx === 2 ? 7 : 5, 1);
      ellipse(sx, sy - h + 6, w, w * 0.58, (x, y, u, v, d) => v > 0.35 ? 0 : ink(0.86 + glow * 0.14 - d * 0.45, x, y, "stipple"));
    });
    outlineInk(3);
    for (let i = 0; i < 6; i++) {
      const ph = ((t + i * 8) % 48) / 48, sy = 65 - ph * 41;
      if (sy > 16 && ph < 0.9) sparkle(41 + ((i * 19) % 74), sy, 3);
    }

    return flush();
  };
})();
return glowing_mushroom_ledge_mono;
},
function(){
const knitted_pom_earflap_hat_mono = (() => {
  // 耳当て付きぽんぽんニット帽  12fps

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
    const sw = Math.sin(t * Math.PI / 18) * 5.4;
    bez([43, 95], [39 + sw * 0.5, 110], [41 + sw, 121], 3.2, (x, y, u) => u % 0.25 < 0.12 ? 2 : 1, 14);
    ellipse(41 + sw, 125, 6.5, 6, 1);
    bez([112, 95], [117 + sw * 0.5, 110], [115 + sw, 121], 3.2, (x, y, u) => u % 0.25 < 0.12 ? 2 : 1, 14);
    ellipse(115 + sw, 125, 6.5, 6, 1);
    ellipse(45, 89, 13.5, 18, (x, y, u, v) => v > 0.3 ? 1 : ink(0.45, x, y, "cross"));
    ellipse(110, 89, 13.5, 18, (x, y, u, v) => v > 0.3 ? 1 : ink(0.32, x, y, "cross"));
    ellipse(78, 71, 46.5, 36, (x, y, u, v) => {
      if (v > 0.35) return 0;
      if (Math.abs(v + 0.12) < 0.2 && ((Math.abs(x - 78) % 17 < 6) || ((x + y) % 11 < 3))) return 1;
      return ink(0.48 - u * 0.2 - v * 0.18, x, y, "hatch");
    });
    rrect(30, 74, 95, 15, 6.5, (x, y) => (x % 6 < 2) ? 2 : 1);
    ellipse(78 + sw * 0.6, 32, 14.5, 13.8, (x, y, u, v, d) => d > 0.85 ? 2 : ink(0.95 - d * 0.18, x, y, "stipple"));
    outlineInk(3);

    return flush();
  };
})();
return knitted_pom_earflap_hat_mono;
},
function(){
const salted_caramel_cocoa_mono = (() => {
  // 塩キャラメル香るホットココア  12fps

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
    bez([104, 78], [132, 78], [104, 112], 7.0, (x, y, u, nd) => nd > 0.72 ? 2 : ink(0.55, x, y, "hatch"), 22);
    rrect(35, 65, 74, 60, 11, (x, y, u, v) => v > 0.85 ? ink(0.24, x, y, "cross") : ink(0.62 - u * 0.34, x, y, "hatch"));
    ellipse(71, 67, 34.5, 11, (x, y, u, v) => Math.hypot(u, v) < 0.85 ? ink(0.18, x, y, "cross") : 1);
    ellipse(71, 61, 29, 13.5, (x, y, u, v, d) => d > 0.9 ? 2 : 1);
    ellipse(71, 50, 21, 11, (x, y, u, v, d) => d > 0.9 ? 2 : 1);
    ellipse(69, 39, 11.8, 9, 1);
    bez([54, 63], [67, 48], [84, 61], 2.5, 2, 16);
    bez([63, 48], [76, 37], [91, 52], 2.4, 2, 14);
    outlineInk(3);
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24) % 48) / 48;
      if (p < 0.88) ellipse(52 + k * 39 + Math.sin(p * Math.PI * 2 + k) * 5, 43 - p * 26, 4.8, 4.4, (x, y, u, v, d) => d > 0.65 ? 2 : 1);
    }

    return flush();
  };
})();
return salted_caramel_cocoa_mono;
},
function(){
const wooden_pecking_bird_mono = (() => {
  // 首を振る木彫りキツツキ玩具  12fps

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
    const p = t / 36, drop = p < 0.72 ? (p / 0.72) * 52 : (1 - (p - 0.72) / 0.28) * 52;
    const peck = Math.abs(Math.sin(t * Math.PI / 2)) * 0.16;
    const by = 48 + Math.round(drop);
    ellipse(78, 125, 32, 9, (x, y) => ink(0.60, x, y, "grain"));
    rrect(72, 24, 11, 102, 2, (x, y, u) => ink(0.84 - u * 0.35, x, y, "grain"));
    ellipse(78, 24, 8, 5, 2);
    line(71, by + 6, 84, by + 2, 2, 2.0); line(71, by + 15, 84, by + 11, 2, 2.0);
    const P = (x, y) => rot(x, y, 78, by + 9, -peck);
    poly([P(99, by + 11), P(119, by + 28), P(106, by + 26)], 2);
    ellipse(...P(95, by + 6), 13.5, 11, (x, y, u, v) => v < 0 ? 1 : ink(0.28, x, y, "cross"));
    ellipse(...P(93, by - 9), 10, 9.5, (x, y) => ink(0.45, x, y, "hatch"));
    poly([P(84, by - 11), P(69, by - 6), P(84, by - 2)], 1);
    outlineInk(3);

    return flush();
  };
})();
return wooden_pecking_bird_mono;
},
function(){
const table_tennis_net_post_mono = (() => {
  // 卓球台のピンと張るネット  12fps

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
    const p = t / 36, arc = Math.abs(Math.sin(p * Math.PI));
    const bx = Math.round(35 + (p < 0.5 ? p * 2 : (1 - p) * 2) * 86);
    const by = Math.round(89 - arc * 56);
    rrect(22, 95, 112, 17, 3, (x, y, u, v) => v < 0.25 ? 1 : ink(0.55 - v * 0.25, x, y, "hatch"));
    rrect(30, 52, 11, 63, 2, (x, y) => ink(0.32, x, y, "vert"));
    rrect(115, 52, 11, 63, 2, (x, y) => ink(0.32, x, y, "vert"));
    rrect(39, 54, 78, 9, 2, 1);
    for (let y = 63; y <= 93; y++) for (let x = 41; x <= 115; x++) {
      if (((x + y) % 8 === 0) || ((x - y + 200) % 8 === 0)) px(x, y, 2);
    }
    ellipse(bx, by, 10, 10, (x, y, u, v, d) => d > 0.8 ? 2 : 1);
    outlineInk(3);

    return flush();
  };
})();
return table_tennis_net_post_mono;
},
function(){
const brass_star_mobile_mono = (() => {
  // 真鍮の星が揺れる天井飾り  12fps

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
    const tilt = Math.sin(t * Math.PI / 24) * 0.14;
    function star(cx, cy, r, ang) {
      const pts = [];
      for (let i = 0; i < 10; i++) { const a = ang + (i / 10) * Math.PI * 2 - Math.PI / 2; const rr = i % 2 === 0 ? r : r * 0.45; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
      poly(pts, (x, y) => (x + y < cx + cy) ? 1 : ink(0.65, x, y, "hatch"));
      edgeLine(pts, 2, 1.3);
    }
    ring(78, 26, 6, 6, 1.5, 2); line(78, 32, 78, 48, 2, 1.4);
    const l1 = rot(41, 48, 78, 48, tilt), r1 = rot(115, 48, 78, 48, tilt);
    line(l1[0], l1[1], r1[0], r1[1], 2, 2.0);
    const l2 = rot(54, 82, r1[0], r1[1], -tilt * 1.1), r2 = rot(115, 82, r1[0], r1[1], -tilt * 1.1);
    line(r1[0], r1[1], (l2[0] + r2[0]) / 2, (l2[1] + r2[1]) / 2, 2, 1.2);
    line(l2[0], l2[1], r2[0], r2[1], 2, 1.6);
    line(l1[0], l1[1], l1[0], l1[1] + 32, 2, 1.2); star(l1[0], l1[1] + 41, 16.5, tilt);
    line(l2[0], l2[1], l2[0], l2[1] + 26, 2, 1.2); star(l2[0], l2[1] + 32, 11.2, -tilt);
    line(r2[0], r2[1], r2[0], r2[1] + 35, 2, 1.2); star(r2[0], r2[1] + 41, 13.5, tilt * 0.8);
    star(78, 63, 9.5, -tilt * 0.6); star(102, 56, 7.0, tilt);
    outlineInk(2);
    if (Math.sin(t * Math.PI / 12) > 0.4) sparkle(l1[0] - 8, l1[1] + 30, 5);

    return flush();
  };
})();
return brass_star_mobile_mono;
}
]);
