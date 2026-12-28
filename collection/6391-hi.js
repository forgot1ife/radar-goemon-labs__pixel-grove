window.pixelBatch("6391-hi",[
function(){
const split_screen_toggle_hi = (() => {
  // 画面分割の切替アイコン  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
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
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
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
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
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
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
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
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const F = mkRamp(["#141a2b","#2c3a5c","#5c72a3","#a6bce8"], 11);
  const B = mkRamp(["#0f2e75","#1d5cd1","#4f9eff","#bde0ff"], 11);
  const C = mkRamp(["#0f6178","#1db5d6","#72edff","#e0fcff"], 11);
  const W = hex("#ffffff");
  const oL = hex("#566c9e");
  const oM = hex("#28334f");
  const oD = hex("#111524");
  return function(frame = 0) {
    clear();

    const t = frame % 48, div = Math.round(82 + Math.sin(t * Math.PI / 24) * 32);
    rrect(23, 34, 118, 96, 15, (x, y, u, v) => shade(F, 0.68 - v * 0.42, x, y, "metal"));
    rrect(32, 43, 100, 78, 9, oD);
    if (div - 36 > 4) {
      rrect(34, 45, div - 36, 74, 7, (x, y, u, v) => shade(B, 0.72 - v * 0.38, x, y, "gloss"));
      if (div - 36 >= 28) { rrect(41, 57, Math.min(32, div - 52), 7, 2.5, W); rrect(41, 70, Math.min(24, div - 52), 5, 2, C[9]); }
    }
    if (130 - (div + 2) > 4) {
      rrect(div + 4, 45, 130 - (div + 4), 74, 7, (x, y, u, v) => shade(C, 0.72 - v * 0.38, x, y, "gloss"));
      if (130 - (div + 4) >= 28) { const rx = div + 14; rrect(rx, 57, Math.min(32, 123 - rx), 24, 3.5, W); }
    }
    rrect(div - 3, 41, 7, 82, 2.5, W);
    rrect(div - 7, 70, 15, 24, 6.5, W);
    line(div, 75, div, 89, F[4], 1.4);
    outlineSel(oL, oM, oD);

    return flush();
  };
})();
return split_screen_toggle_hi;
},
function(){
const jumping_jerboa_mouse_hi = (() => {
  // 長い尾で跳ねるトビネズミ  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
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
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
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
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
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
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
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
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const F = mkRamp(["#54331d","#9e6b3d","#dfb075","#fff0cf"], 11);
  const P = mkRamp(["#99454e","#f09ca3","#ffd4d8"], 11);
  const T = hex("#261e26");
  const W = hex("#ffffff");
  const oL = hex("#99704c");
  const oM = hex("#5c3f2b");
  const oD = hex("#24181a");
  return function(frame = 0) {
    clear();

    const t = frame % 36, air = Math.max(0, Math.sin((t / 36) * Math.PI * 1.18)), lift = Math.round(air * 32);
    const by = 109 - lift, bx = 91, tw = Math.sin(t * Math.PI / 9) * 8;
    const tipX = 25 + tw * 0.4, tipY = 57 + lift * 0.35 + tw;
    bez([bx - 18, by + 2], [43, by + 18], [tipX, tipY], 2.8, F[4], 24);
    ellipse(tipX, tipY, 8.6, 6.5, (x, y, u) => u < 0 ? W : T);
    capsule(bx - 11, by + 2, bx - 23 + air * 7, by + 16 + air * 9, 6.0, (x, y) => shade(F, 0.45, x, y, "fur"));
    capsule(bx - 23 + air * 7, by + 16 + air * 9, bx - 2 + air * 14, by + 20 + air * 16, 3.4, P[6]);
    ellipse(bx, by, 22, 17, (x, y, u, v) => v > 0.38 ? W : shade(F, 0.72 - u * 0.25 - v * 0.28, x, y, "fur"));
    const hx = bx + 14, hy = by - 16;
    ellipse(hx, hy, 18, 15.5, (x, y, u, v) => v > 0.42 ? W : shade(F, 0.74 - u * 0.2 - v * 0.28, x, y, "fur"));
    ellipse(hx - 11, hy - 20, 10.5, 16.5, (x, y, u, v) => Math.hypot(u, v) < 0.62 ? shade(P, 0.7, x, y, "gloss") : shade(F, 0.78, x, y, "fur"));
    ellipse(hx + 5, hy - 23, 10, 16, (x, y, u, v) => Math.hypot(u, v) < 0.62 ? shade(P, 0.75, x, y, "gloss") : shade(F, 0.85, x, y, "fur"));
    ellipse(hx + 7, hy - 2, 4.8, 4.8, T); px(hx + 5, hy - 4, W);
    line(hx + 14, hy + 4, hx + 25, hy + 2, T, 0.9); line(hx + 14, hy + 7, hx + 25, hy + 9, T, 0.9);
    outlineSel(oL, oM, oD);

    return flush();
  };
})();
return jumping_jerboa_mouse_hi;
},
function(){
const glazed_sweet_potato_hi = (() => {
  // 飴がけ大学芋の小皿  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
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
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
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
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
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
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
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
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const D = mkRamp(["#1b3159","#5e7da6","#c5d7eb","#ffffff"], 11);
  const P = mkRamp(["#4f190a","#a84214","#f29b24","#fff294"], 11);
  const S = hex("#1c1824");
  const oL = hex("#7a879e");
  const oM = hex("#3b4359");
  const oD = hex("#1e1620");
  return function(frame = 0) {
    clear();

    const t = frame % 48, sheen = (t / 48) * 144 + 18;
    ellipse(82, 111, 61, 27.5, (x, y, u, v, d) => d > 0.86 ? D[1] : d > 0.78 ? D[0] : shade(D, 0.88 - v * 0.14, x, y, "gloss"));
    ellipse(82, 108, 45, 18.5, D[10]);
    const chunks = [
      [[45, 100], [57, 77], [77, 84], [68, 107]], [[86, 82], [109, 75], [121, 98], [96, 107]],
      [[61, 102], [73, 77], [98, 80], [94, 107]], [[59, 80], [75, 55], [98, 63], [84, 84]], [[80, 77], [96, 59], [112, 73], [100, 86]]
    ];
    chunks.forEach((pts, idx) => {
      poly(pts, (x, y) => Math.abs(x + y - sheen) < 4.8 ? D[10] : shade(P, 0.74 - (y - 58) * 0.008 + (idx >= 3 ? 0.14 : -0.04), x, y, "gloss"));
      edgeLine(pts, P[1], 1.1);
    });
    [[59, 91], [70, 82], [82, 71], [93, 68], [102, 86], [80, 94]].forEach(([sx, sy]) => ellipse(sx, sy, 2.2, 1.5, S));
    outlineSel(oL, oM, oD);
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24) % 48) / 48;
      if (p < 0.88) ellipse(68 + k * 28 + Math.sin(p * Math.PI * 2 + k) * 6, 55 - p * 30, 4.8, 5.2, D[10]);
    }

    return flush();
  };
})();
return glazed_sweet_potato_hi;
},
function(){
const flexing_calf_muscle_hi = (() => {
  // 力強く伸びるふくらはぎ  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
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
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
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
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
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
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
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
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const S = mkRamp(["#6e3a28","#b87256","#eba888","#ffede0"], 11);
  const K = mkRamp(["#26385c","#5473a8","#bcd2f2"], 11);
  const oL = hex("#9e6854");
  const oM = hex("#663c30");
  const oD = hex("#2b1a18");
  return function(frame = 0) {
    clear();

    const t = frame % 36, flex = 0.5 - 0.5 * Math.cos((t / 36) * Math.PI * 2), lift = Math.round(flex * 17), bulge = flex * 10;
    rrect(55, 19, 42, 15, 3, (x, y, u) => shade(K, 0.72 - u * 0.42, x, y, "knit"));
    for (let y = 32; y <= 118 - Math.round(lift * 0.4); y++) {
      const v = (y - 32) / 86;
      const backX = 60 - Math.exp(-Math.pow((v - 0.30) / 0.24, 2)) * (16.5 + bulge);
      const shinX = 95 - v * 10;
      for (let x = Math.floor(backX); x <= Math.ceil(shinX); x++) {
        const u = (x - backX) / Math.max(1, shinX - backX);
        const groove = flex > 0.3 && v > 0.14 && v < 0.52 && Math.abs(u - 0.36) < 0.05;
        px(x, y, groove ? S[2] : shade(S, 0.74 - Math.abs(u - 0.55) * 0.55 + (v < 0.5 && flex > 0.4 && u < 0.32 ? 0.18 : 0), x, y, "gloss", 0.06));
      }
    }
    const heelX = 60, heelY = 124 - lift;
    poly([[heelX - 4, heelY], [78, 111 - Math.round(lift * 0.5)], [111, 134], [123, 140], [100, 142], [78, 135], [heelX, heelY + 9]], (x, y) => shade(S, 0.72 - (y - heelY) * 0.015, x, y, "gloss", 0.06));
    outlineSel(oL, oM, oD);
    if (flex > 0.62) ring(52, 61, 18 + flex * 7, 23, 1.4, S[10], Math.PI * 0.72, Math.PI * 1.28);

    return flush();
  };
})();
return flexing_calf_muscle_hi;
},
function(){
const pediatric_ear_bulb_hi = (() => {
  // 小児科の赤い丸耳鏡ライト  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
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
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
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
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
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
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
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
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const S = mkRamp(["#364057","#7b8aa8","#cad8ed","#ffffff"], 11);
  const R = mkRamp(["#4a0e16","#b82530","#f05056","#ffb0ab"], 11);
  const D = mkRamp(["#161826","#3d4159"], 11);
  const L = mkRamp(["#ffd95c","#fffbe0"], 11);
  const oL = hex("#9e444a");
  const oM = hex("#4f242c");
  const oD = hex("#1e1620");
  return function(frame = 0) {
    clear();

    const t = frame % 36, glow = 0.5 - 0.5 * Math.cos((t / 36) * Math.PI * 2);
    capsule(61, 132, 68, 70, 11.8, (x, y, u, nd, dx) =>
      (Math.abs(Math.sin(dx * 5)) < 0.22 && u < 0.72) ? S[2] : shade(S, 0.74 - dx * 0.42, x, y, "metal")
    );
    rrect(55, 68, 27, 9, 2, (x, y, u) => shade(S, 0.8 - u * 0.42, x, y, "metal"));
    ellipse(70, 50, 23.8, 21.6, (x, y, u, v) => shade(R, 0.72 - u * 0.28 - v * 0.34, x, y, "gloss"));
    ellipse(48, 50, 6.8, 14, D[0]);
    poly([[86, 34], [121, 45], [121, 59], [86, 65]], (x, y) => shade(D, y < 50 ? 0.85 : 0.25, x, y, "metal"));
    ellipse(121, 52, 4.2, 6.8, glow > 0.35 ? L[10] : L[2]);
    outlineSel(oL, oM, oD);
    if (glow > 0.2) {
      ring(128, 52, 6 + glow * 10, 10 + glow * 12, 1.4, S[10]);
      line(135, 39, 144 + glow * 6, 30, L[9], 1.3); line(139, 52, 150 + glow * 4, 52, S[10], 1.3); line(135, 65, 144 + glow * 6, 74, L[9], 1.3);
    }

    return flush();
  };
})();
return pediatric_ear_bulb_hi;
},
function(){
const countertop_egg_boiler_hi = (() => {
  // 丸ドームの電気ゆで卵器  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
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
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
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
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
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
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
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
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const C = mkRamp(["#753c30","#c77661","#f5ad95","#ffdfd1"], 11);
  const W = mkRamp(["#a8a29c","#ded9d2","#f7f4f0","#ffffff"], 11);
  const G = mkRamp(["#52829e","#9bd2eb","#e8faff"], 11);
  const S = hex("#4a556e");
  const R = hex("#ff5c47");
  const oL = hex("#9e685c");
  const oM = hex("#5c3c38");
  const oD = hex("#24181e");
  return function(frame = 0) {
    clear();

    const t = frame % 36;
    ellipse(82, 116, 54.5, 21.5, (x, y, u, v) => shade(C, 0.58 - v * 0.32, x, y, "gloss"));
    rrect(27, 96, 110, 27, 10.5, (x, y, u, v) => shade(C, 0.72 - u * 0.32 - v * 0.24, x, y, "gloss"));
    ellipse(82, 112, 9.0, 6.8, (x, y, u, v, d) => d > 0.65 ? S : R);
    [57, 82, 107].forEach((ex, idx) => {
      const wb = t % 18 < 4 ? (idx === 1 ? -2 : 2) : 0;
      ellipse(ex, 82 + wb, 14.2, 19.5, (x, y, u, v, d) => d > 0.88 ? S : shade(W, 0.88 - (u + v) * 0.28, x, y, "gloss"));
    });
    ellipse(82, 96, 50, 10, (x, y, u, v) => shade(W, 0.78 - v * 0.32, x, y, "gloss"));
    ring(82, 93, 49.5, 50, 2.5, G[2], Math.PI, Math.PI * 2);
    ring(82, 93, 40, 40, 2.0, G[10], Math.PI * 1.15, Math.PI * 1.45);
    rrect(73, 36, 18, 10.5, 3, (x, y, u) => shade(C, 0.72 - u * 0.38, x, y, "gloss"));
    outlineSel(oL, oM, oD);
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 12) % 36) / 36;
      if (p < 0.9) { const sx = 82 + Math.sin(p * Math.PI * 3 + k * 2) * (5 + p * 7), sy = 34 - p * 23; if (sy > 8) ellipse(sx, sy, 5.8, 5.2, W[10]); }
    }

    return flush();
  };
})();
return countertop_egg_boiler_hi;
},
function(){
const cup_and_ball_bilboquet_hi = (() => {
  // 紐つき木製玉受けカップ  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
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
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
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
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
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
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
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
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const W = mkRamp(["#3b1c0f","#8a4c25","#d9934c","#ffe0a3"], 11);
  const R = mkRamp(["#4a0e16","#b82530","#f55250","#ffb8b3"], 11);
  const S = hex("#f5ebdc");
  const E = hex("#ffffff");
  const oL = hex("#995c34");
  const oM = hex("#5c311c");
  const oD = hex("#241414");
  return function(frame = 0) {
    clear();

    const t = frame % 48, p = t / 48;
    let bx, by, tilt = 0;
    if (p < 0.58) { const q = p / 0.58; bx = 36 + q * 52; by = 93 - Math.sin(q * Math.PI) * 63; }
    else if (p < 0.78) { const q = (p - 0.58) / 0.20; bx = 89; by = 68 - Math.sin(q * Math.PI) * 9; tilt = Math.sin(q * Math.PI) * 0.14; }
    else { bx = 89; by = 68; }
    const K = 2.27, P = (x, y) => rot(x * K, y * K, 89, 104, tilt);
    bez(P(39, 52), [(P(39, 52)[0] + bx) * 0.5 - 26, Math.max(P(39, 52)[1], by) + 19], [bx, by], 2.1, S, 22);
    ellipse(...P(39, 34), 30.5, 13.5, W[1]);
    ellipse(bx, by, 17.5, 17.5, (x, y, u, v) => Math.hypot(u + 0.34, v + 0.34) < 0.24 ? E : shade(R, 0.72 - u * 0.28 - v * 0.36, x, y, "gloss"));
    for (let y = 77; y <= 104; y++) {
      const v = (y - 77) / 27, rx = 30.5 - v * 15;
      for (let x = Math.floor(89 - rx); x <= Math.ceil(89 + rx); x++) px(...rot(x, y, 89, 104, tilt).map(Math.round), shade(W, 0.74 - (x - 89) / rx * 0.35 - v * 0.14, x, y, "woody"));
    }
    capsule(...P(39, 44), ...P(39, 60), 7.6, (x, y, u, nd, dx) => shade(W, (Math.abs(u - 0.38) < 0.08 || Math.abs(u - 0.72) < 0.08) ? 0.24 : 0.74 - dx * 0.35, x, y, "woody"));
    outlineSel(oL, oM, oD);
    if (p >= 0.56 && p <= 0.72) { sparkle(66, 57, 7, E, W[9]); sparkle(114, 59, 5, E, R[9]); }

    return flush();
  };
})();
return cup_and_ball_bilboquet_hi;
},
function(){
const brass_pencil_extender_hi = (() => {
  // 真鍮の鉛筆延長ホルダー  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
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
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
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
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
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
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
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
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const B = mkRamp(["#3b240b","#9e6c1c","#e6b83e","#fff5a3"], 11);
  const S = mkRamp(["#364057","#7b8aa8","#cad8ed","#ffffff"], 11);
  const R = mkRamp(["#4a0e16","#b82530","#f05056","#ffada8"], 11);
  const W = mkRamp(["#8c5b32","#f0c492"], 11);
  const G = hex("#262836");
  const oL = hex("#9e752c");
  const oM = hex("#5c3f1c");
  const oD = hex("#24161a");
  return function(frame = 0) {
    clear();

    const t = frame % 40, tilt = Math.sin(t * Math.PI / 20) * 0.08, K = 2.27, P = (x, y) => rot(x * K, y * K, 82, 82, tilt);
    capsule(...P(31, 41), ...P(57, 15), 12.6, (x, y, u, nd, dx, dy) => (u > 0.14 && u < 0.34 && (x + y) % 6 < 2) ? B[2] : shade(B, 0.72 - (dx + dy) * 0.44, x, y, "metal"));
    capsule(...P(26, 46), ...P(33, 39), 13.6, (x, y, u, nd, dx, dy) => shade(S, 0.76 - (dx + dy) * 0.44, x, y, "metal"));
    capsule(...P(19, 53), ...P(28, 44), 11, (x, y, u, nd, dx, dy) => shade(R, 0.68 - (dx + dy) * 0.36, x, y, "gloss"));
    const tip = P(11, 61);
    poly([tip, P(16, 49), P(23, 56)], (x, y) => shade(W, 0.75 - (x + y - 142) * 0.015, x, y, "woody"));
    poly([tip, P(13, 55), P(17, 59)], G);
    outlineSel(oL, oM, oD);
    if (Math.sin(t * Math.PI / 10) > 0.25) sparkle(...P(13, 59), 6, S[10], B[9]);
    else sparkle(...P(46, 24), 6, S[10], B[9]);

    return flush();
  };
})();
return brass_pencil_extender_hi;
},
function(){
const nordic_stool_bench_hi = (() => {
  // 北欧風の丸脚ウッドスツール  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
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
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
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
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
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
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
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
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const W = mkRamp(["#4d2e1b","#9c6a3c","#d9a870","#fff0cf"], 11);
  const oL = hex("#9e754d");
  const oM = hex("#614128");
  const oD = hex("#291a14");
  return function(frame = 0) {
    clear();

    const t = frame % 40, sway = Math.sin(t * Math.PI / 20) * 0.06, K = 2.27, P = (x, y) => rot(x * K, y * K, 82, 95, sway);
    capsule(...P(24, 30), ...P(20, 56), 5.6, (x, y, u, nd, dx) => shade(W, 0.56 - dx * 0.34, x, y, "woody"));
    capsule(...P(48, 30), ...P(52, 56), 5.6, (x, y, u, nd, dx) => shade(W, 0.46 - dx * 0.34, x, y, "woody"));
    capsule(...P(22, 48), ...P(50, 48), 3.6, W[2]); capsule(...P(18, 52), ...P(54, 52), 3.6, W[4]);
    capsule(...P(21, 31), ...P(14, 60), 7.2, (x, y, u, nd, dx) => shade(W, 0.72 - dx * 0.34, x, y, "woody"));
    capsule(...P(51, 31), ...P(58, 60), 7.2, (x, y, u, nd, dx) => shade(W, 0.64 - dx * 0.34, x, y, "woody"));
    ellipse(...P(36, 27), 49, 21, (x, y) => shade(W, 0.38, x, y, "woody"));
    ellipse(...P(36, 23), 49, 21, (x, y, u, v) => Math.abs(x - ((t / 40) * 136 + 18)) < 6.5 ? W[10] : shade(W, 0.78 - v * 0.22 - u * 0.16, x, y, "woody"));
    outlineSel(oL, oM, oD);

    return flush();
  };
})();
return nordic_stool_bench_hi;
},
function(){
const magnetic_compass_coil_hi = (() => {
  // 電流計のコイルと方位針  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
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
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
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
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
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
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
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
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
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
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const C = mkRamp(["#3d130c","#99361c","#e67838","#ffc48a"], 11);
  const B = mkRamp(["#4a310e","#a87a24","#f0c854","#fff7ba"], 11);
  const W = mkRamp(["#b8c4d9","#f0f5fc","#ffffff"], 11);
  const R = hex("#e0343a");
  const S = hex("#6a7894");
  const Y = hex("#7df4ff");
  const oL = hex("#995c34");
  const oM = hex("#5c2c1c");
  const oD = hex("#24141c");
  return function(frame = 0) {
    clear();

    const t = frame % 48, pulse = Math.max(0, Math.min(1, (t - 6) / 6, (34 - t) / 10));
    const ang = -Math.PI / 2 + pulse * Math.PI / 2, cx = 82, cy = 75;
    rrect(32, 123, 100, 16, 5.5, (x, y, u, v) => shade(B, 0.72 - u * 0.3 - v * 0.25, x, y, "metal"));
    rrect(41, 112, 11, 13, 2, C[6]); rrect(112, 112, 11, 13, 2, C[6]);
    ellipse(cx, cy, 51, 51, (x, y, u, v, d) => {
      if (d < 0.70) return 0;
      const wind = Math.sin(Math.atan2(v, u) * 28) * 0.24;
      return shade(C, 0.65 - u * 0.28 - v * 0.28 + wind, x, y, "metal");
    });
    ellipse(cx, cy, 34.5, 34.5, (x, y, u, v, d) => d > 0.88 ? S : shade(W, 0.90 - (u + v) * 0.16, x, y, "gloss"));
    [[0, -27], [27, 0], [0, 27], [-27, 0]].forEach(([dx, dy]) => line(cx + dx * 0.8, cy + dy * 0.8, cx + dx, cy + dy, S, 1.5));
    const nT = [cx + Math.cos(ang) * 25, cy + Math.sin(ang) * 25], sT = [cx - Math.cos(ang) * 25, cy - Math.sin(ang) * 25];
    const pL = [cx + Math.cos(ang + Math.PI / 2) * 6.5, cy + Math.sin(ang + Math.PI / 2) * 6.5];
    const pR = [cx + Math.cos(ang - Math.PI / 2) * 6.5, cy + Math.sin(ang - Math.PI / 2) * 6.5];
    poly([nT, pL, pR], R); poly([sT, pL, pR], S);
    ellipse(cx, cy, 4.6, 4.6, B[8]);
    outlineSel(oL, oM, oD);
    if (pulse > 0.4 && pulse < 0.96) sparkle(cx + Math.cos(t * 0.6) * 51, cy + Math.sin(t * 0.6) * 51, 5, W[10], Y);

    return flush();
  };
})();
return magnetic_compass_coil_hi;
}
]);
