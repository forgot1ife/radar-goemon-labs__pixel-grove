window.pixelBatch("6441-16bit",[
function(){
const clay_water_whistle_16bit = (() => {
  // 水を入れて鳴らす陶器鳥笛  12fps
  const S = 72;
  const PAL = {"K":"#1a201c","g0":"#184734","g1":"#2e8c5b","g2":"#62cc7e","g3":"#b8ffbc","t0":"#783c1c","t1":"#bd6832","t2":"#ed9e5c","b0":"#2e8bc0","b1":"#7ce2ff","W":"#ffffff"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const bob = Math.round(Math.sin(t * Math.PI / 18) * 1.5);

    // Adorable plump emerald-and-terracotta glazed ceramic water ocarina bird!
    ellipse(34, 42 + bob, 15.5, 11.5, (x, y, u, v) => {
      if (v > 0.35) return u < 0 ? C.t2 : C.t0;
      return pick([C.g0, C.g1, C.g2, C.g3], 0.65 - u * 0.25 - v * 0.32, x, y, 0.14);
    });
    // Raised tail mouthpiece on lower-left
    poly([[14, 41 + bob], [22, 36 + bob], [24, 45 + bob], [16, 48 + bob]], C.t1);
    // Cute ceramic bird head & beak opening right
    ellipse(43, 30 + bob, 7.6, 7.0, (x, y, u, v) => u + v < -0.2 ? C.g3 : C.g1);
    poly([[49, 27 + bob], [56, 26 + bob], [49, 32 + bob]], C.t2);
    px(45, 29 + bob, C.K);
    // Glossy ceramic highlight dot & decorative terracotta wing line
    ellipse(33, 41 + bob, 6.2, 3.6, C.g2);
    px(41, 27 + bob, C.W);

    outline(C.K);

    // Sparkling cyan musical note & water droplets floating upward from beak!
    const p = (t % 24) / 24;
    const nx = 56 + Math.sin(p * 6) * 2.5;
    const ny = 24 - p * 12;
    if (ny > 6 && p < 0.9) {
      ellipse(nx, ny, 2.2, 1.8, C.b1);
      line(nx + 2, ny, nx + 2, ny - 6, C.b1, 0);
      line(nx + 2, ny - 6, nx + 5, ny - 4, C.W, 0);
      rpx(nx - 4, ny + 4, C.b0);
    }

    return flush();
  };
})();
return clay_water_whistle_16bit;
},
function(){
const folded_gold_leaf_pack_16bit = (() => {
  // 和紙に挟む金箔の小束  12fps
  const S = 72;
  const PAL = {"K":"#241812","p0":"#361f18","p1":"#5e3828","p2":"#8a573d","g0":"#9e6210","g1":"#e0a21c","g2":"#ffd942","g3":"#fff59c","W":"#ffffff"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const sway = Math.sin(t * Math.PI / 24) * 2.0;
    const flash = ((t / 48) * 60) + 6;

    // Back dark espresso-brown washi protective paper sheet
    poly([[10, 44], [36, 26], [62, 44], [36, 61]], C.p0);

    // Fanned dazzling ultra-thin pure gold leaf sheet peeking prominently!
    poly([[15, 38 - sway * 0.5], [38, 12], [60, 32 + sway * 0.4], [36, 54]], (x, y) => {
      if (Math.abs(x + y - flash) < 2.8) return C.W;
      return pick([C.g0, C.g1, C.g2, C.g3], 0.65 - (y - 12) * 0.014 + (x - 36) * 0.01, x, y, 0.14);
    });
    // Crisp second slightly offset gold leaf edge showing stacked sheets
    poly([[13, 41], [37, 18], [57, 38], [34, 56]], (x, y) =>
      Math.abs(x - y - (flash - 36)) < 2.2 ? C.W : pick([C.g1, C.g2, C.g3], 0.72 - (y - 18) * 0.018, x, y, 0.12)
    );

    // Front folded dark-brown protective washi cover flap tucked over left side
    poly([[9, 45], [36, 61], [44, 50], [20, 35]], (x, y) => x < 24 ? C.p2 : C.p1);
    line(10, 45, 36, 61, C.p0, 0);

    outline(C.K);
    if (Math.sin(t * Math.PI / 12) > 0.35) sparkle(38, 14, 3, C.W, C.g3);

    return flush();
  };
})();
return folded_gold_leaf_pack_16bit;
},
function(){
const ceramic_garlic_grater_16bit = (() => {
  // 突起付きの陶器おろし小皿  12fps
  const S = 72;
  const PAL = {"K":"#1a2030","w0":"#a8b8cf","w1":"#dde8f5","W":"#ffffff","b0":"#193b78","b1":"#2e68bd","b2":"#75b5f0","y0":"#d4b85e","y1":"#fff0a6"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const sheen = ((t / 48) * 60) + 6;

    // Crisp white round ceramic grater saucer rimmed with blue wave motif!
    ellipse(36, 40, 24, 16, (x, y, u, v, d) => {
      if (d > 0.85) return v < 0 ? C.b1 : C.b0;
      if (d > 0.72) {
        const wave = Math.sin(Math.atan2(v, u) * 14) > 0;
        return wave ? C.b2 : C.b0;
      }
      if (Math.abs(x - sheen) < 2.2) return C.W;
      return v < -0.1 ? C.W : C.w1;
    });
    // Fine raised radial grating ceramic nub teeth across inner basin
    for (let y = 31; y <= 49; y += 3) {
      for (let x = 23; x <= 49; x += 3) {
        if (Math.hypot((x - 36) / 14, (y - 40) / 8.5) < 0.92) {
          px(x, y, C.w0);
          px(x, y - 1, C.W);
        }
      }
    }
    // Cute soft mound of freshly grated pale-yellow garlic/ginger sitting on nubs!
    ellipse(37, 39, 6.2, 4.2, (x, y, u, v) => v < 0 ? C.y1 : C.y0);

    outline(C.K);
    if (Math.sin(t * Math.PI / 12) > 0.45) sparkle(30, 34, 2, C.W, C.b2);

    return flush();
  };
})();
return ceramic_garlic_grater_16bit;
},
function(){
const petal_wind_ribbon_16bit = (() => {
  // 花びらを纏う風の帯  12fps
  const S = 72;
  const PAL = {"K":"#162924","e0":"#1f7861","e1":"#42bf93","e2":"#8ef5c8","e3":"#dcfff0","p0":"#d45e82","p1":"#ff9eb8","p2":"#ffe6ed","W":"#ffffff"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const wave = Math.sin(t * Math.PI / 18) * 3.5;

    // Sweeping emerald-mint wind ribbon streaming gracefully in dynamic S-curve!
    bez([13, 47 + wave], [28, 22 - wave], [59, 25 + wave * 0.5], (u) => 2.2 + Math.sin(u * Math.PI) * 3.2,
      (x, y, u, nd, dx, dy) => {
        if (dy < -0.3) return C.e3;
        return u < 0.3 ? C.e2 : u < 0.72 ? C.e1 : C.e0;
      }, 32);
    // Secondary crisp slender wind streak trailing lower right
    bez([21, 53 - wave * 0.5], [38, 43 + wave], [56, 37], 1.1, C.e2, 24);

    // Delicate pastel-pink cherry petals fluttering & spinning gracefully along breeze!
    for (let i = 0; i < 6; i++) {
      const ph = ((t + i * 6) % 36) / 36;
      const px0 = 15 + ph * 42;
      const py0 = 44 - Math.sin(ph * Math.PI * 1.6 + i) * 14 + ((i % 3) - 1) * 5;
      if (px0 > 10 && px0 < 62 && py0 > 10 && py0 < 60) {
        ellipse(px0, py0, 3.0, 2.0, (x, y, u, v) => v < 0 ? C.p2 : C.p1);
        rpx(px0 + 1, py0 + 1, C.p0);
      }
    }

    outline(C.K);
    if (t % 12 < 6) sparkle(44, 22, 2, C.W, C.e3);

    return flush();
  };
})();
return petal_wind_ribbon_16bit;
},
function(){
const harbor_pilot_launch_16bit = (() => {
  // 港の水先案内ボート  12fps
  const S = 72;
  const PAL = {"K":"#1a1e2e","o0":"#8a2b14","o1":"#d9531e","o2":"#ff8a36","o3":"#ffc478","w0":"#b8c8db","w1":"#f0f6fc","W":"#ffffff","b0":"#16458a","b1":"#358be0","b2":"#94dcff","d0":"#212636"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 24;
    const bob = Math.round(Math.sin(t * Math.PI / 6) * 1.8);

    // White angled wheelhouse cabin & blue tinted marine glass panes
    poly([[20, 36 + bob], [24, 24 + bob], [42, 24 + bob], [45, 36 + bob]], (x, y) =>
      x < 34 ? C.W : C.w0
    );
    poly([[33, 27 + bob], [41, 27 + bob], [43, 33 + bob], [33, 33 + bob]], C.b1);
    line(34, 28 + bob, 39, 28 + bob, C.b2, 0);
    // Tiny radar dome & mast atop cabin roof
    line(30, 24 + bob, 30, 16 + bob, C.d0, 0.9);
    rrect(27, 15 + bob, 6, 2.5, 0.8, C.o2);

    // Vibrant safety-orange sturdy harbor pilot boat hull slicing right!
    poly([[12, 36 + bob], [60, 34 + bob], [52, 48 + bob], [14, 48 + bob]], (x, y) => {
      if (y < 39 + bob) return C.o3;
      return y > 44 + bob ? C.o0 : C.o1;
    });
    // Dark rubber bumper rub-rail stripe
    line(13, 40 + bob, 58, 38 + bob, C.d0, 1.0);

    // Bright blue ocean waves & kicking white bow spray!
    for (let x = 10; x <= 62; x++) {
      const wy = 48 + Math.sin(x * 0.35 - t * 0.9) * 1.8;
      rpx(x, wy, (x + t) % 6 < 2 ? C.W : C.b1);
      rpx(x, wy + 1, C.b1);
      rpx(x, wy + 2, C.b0);
    }
    const sp = (t % 8) / 8;
    ellipse(56, 44 - sp * 5, 3.0, 2.2, C.W);

    outline(C.K);

    return flush();
  };
})();
return harbor_pilot_launch_16bit;
},
function(){
const critical_hit_star_badge_16bit = (() => {
  // 会心の一撃の星バッジ  12fps
  const S = 72;
  const PAL = {"K":"#26141a","r0":"#781420","r1":"#cc242e","r2":"#ff5247","g0":"#ffa214","g1":"#ffe047","W":"#ffffff"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 24;
    const pulse = 1 + Math.sin(t * Math.PI / 6) * 0.08;
    const cx = 36, cy = 36;

    // Dramatic fiery crimson eight-pointed starburst badge!
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rr = (i % 2 === 0 ? 25 : 12.5) * pulse;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    poly(pts, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / (25 * pulse);
      if (d < 0.36) return C.W;
      if (d < 0.56) return C.g1;
      return (x + y < 72) ? C.r2 : C.r1;
    });
    // Crisp blazing golden cross flash at heart
    sparkle(cx, cy, Math.round(9 * pulse), C.W, C.g1);
    outline(C.K);

    // Sharp micro sparks bursting cleanly outward around perimeter!
    for (let i = 0; i < 4; i++) {
      const ph = ((t + i * 6) % 24) / 24;
      const a = (i * Math.PI / 2) + Math.PI / 4;
      const sx = cx + Math.cos(a) * (19 + ph * 6);
      const sy = cy + Math.sin(a) * (19 + ph * 6);
      sparkle(sx, sy, ph < 0.5 ? 2 : 1, C.W, C.g0);
    }

    return flush();
  };
})();
return critical_hit_star_badge_16bit;
},
function(){
const brick_kiln_pottery_16bit = (() => {
  // 煙突のあるレンガ陶芸窯  12fps
  const S = 72;
  const PAL = {"K":"#241818","b0":"#5e2318","b1":"#9c4228","b2":"#d46c44","b3":"#f09e75","d0":"#1f222e","d1":"#3d4257","f0":"#ff7018","f1":"#ffd042","W":"#ffffff","s0":"#c7d2e0","s1":"#f0f5fc"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const flick = Math.sin(t * Math.PI / 4) * 0.5 + 0.5;

    // Tall brick kiln chimney rising on right back
    rrect(43, 17, 11, 28, 1.0, (x, y) => {
      if ((y % 4 === 0) || ((x + Math.floor(y / 4) * 3) % 6 === 0)) return C.b0;
      return x < 48 ? C.b2 : C.b1;
    });
    rrect(41, 16, 15, 3, 0.8, C.b0);

    // Cozy rounded arched red-brick dome pottery kiln body
    ellipse(31, 44, 20, 17, (x, y, u, v) => {
      if (y > 57) return 0;
      const mortar = ((y % 5 === 0) || ((x + Math.floor(y / 5) * 5) % 9 === 0));
      if (mortar) return C.b0;
      return pick([C.b0, C.b1, C.b2, C.b3], 0.62 - u * 0.3 - v * 0.2, x, y, 0.14);
    });
    // Heavy flat stone foundation floor
    rrect(11, 53, 48, 5, 1.0, C.d1);

    // Dark wrought-iron arched furnace door ajar showing pulsing golden fire!
    rrect(22, 38, 16, 16, 6.0, C.d0);
    rrect(25, 42, 10, 11, 3.0, (x, y, u, v) =>
      (v > 0.45 && u > 0.2 && u < 0.8) ? (flick > 0.5 ? C.W : C.f1) : C.f0
    );

    outline(C.K);

    // Soft puffy white smoke wisps drifting out of chimney!
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 18) % 36) / 36;
      const sx = 48 + p * 6;
      const sy = 15 - p * 10;
      if (sy > 4 && p < 0.88) ellipse(sx, sy, 3.2 - p * 0.8, 2.5, (x, y, u, v) => v < 0 ? C.s1 : C.s0);
    }

    return flush();
  };
})();
return brick_kiln_pottery_16bit;
},
function(){
const jade_talisman_bell_16bit = (() => {
  // 翡翠と鈴の護身チャーム  12fps
  const S = 72;
  const PAL = {"K":"#1a2020","r0":"#781922","r1":"#c42934","r2":"#f25050","j0":"#124a3a","j1":"#1e8c68","j2":"#4cd9a0","j3":"#b8ffdf","g0":"#9e6814","g1":"#e6ae2c","g2":"#fff08a","W":"#ffffff"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const sw = Math.sin(t * Math.PI / 18) * 0.12;
    const pivX = 36, pivY = 12;
    const P = (x, y) => rot(x, y, pivX, pivY, sw);

    // Hanging red silk braided cord loop & ornamental top bow knot!
    ring(pivX, pivY, 3.2, 3.2, 0.8, C.r1);
    line(...P(36, 15), ...P(36, 26), C.r1, 1.0);
    ellipse(...P(30, 21), 5.0, 2.6, C.r2);
    ellipse(...P(42, 21), 5.0, 2.6, C.r1);
    ellipse(...P(36, 21), 2.5, 2.5, C.r0);

    // Glowing carved deep-jade green spherical amulet bead
    const jb = P(36, 36);
    ellipse(jb[0], jb[1], 10.5, 10.5, (x, y, u, v, d) => {
      if (Math.hypot(u + 0.35, v + 0.35) < 0.25) return C.W;
      return pick([C.j0, C.j1, C.j2, C.j3], 0.65 - u * 0.25 - v * 0.32, x, y, 0.12);
    });
    // Little golden brass chime bell tucked right beside jade bead!
    const bell = P(46, 42);
    ellipse(bell[0], bell[1], 4.8, 4.8, (x, y, u, v) => u + v < -0.25 ? C.g2 : C.g1);
    px(...P(46, 44), C.K);

    // Crimson silk hanging tassel fluttering softly below jade bead
    line(...P(36, 47), ...P(36, 51), C.g1, 0.8);
    poly([P(33, 51), P(39, 51), P(41, 61), P(31, 61)], (x, y) => (x % 2 === 0) ? C.r2 : C.r0);

    outline(C.K);
    if (Math.sin(t * Math.PI / 9) > 0.4) sparkle(...P(22, 34), 3, C.W, C.j3);

    return flush();
  };
})();
return jade_talisman_bell_16bit;
},
function(){
const blue_morpho_chrysalis_16bit = (() => {
  // 宝石色の蝶のさなぎ  12fps
  const S = 72;
  const PAL = {"K":"#142024","w0":"#4a2b1c","w1":"#7d4c32","w2":"#a8704a","j0":"#124a4f","j1":"#1e8c82","j2":"#4cd9bd","j3":"#b8fff0","g0":"#9e6814","g1":"#f0c43e","g2":"#fff59c","W":"#ffffff"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const sw = Math.sin(t * Math.PI / 24) * 0.12;
    const glow = Math.sin(t * Math.PI / 12) * 0.5 + 0.5;
    const pivX = 36, pivY = 18;
    const P = (x, y) => rot(x, y, pivX, pivY, sw);

    // Slender dark-brown arched woodland twig stretching across top
    bez([12, 16], [36, 20], [60, 15], 2.2, (x, y, u, nd, dx, dy) => dy < 0 ? C.w2 : C.w0, 22);
    // Tiny hanging silk thread
    line(pivX, pivY, ...P(36, 24), C.g1, 0);

    // Gorgeous jewel-toned emerald-turquoise butterfly chrysalis pendant!
    poly([
      P(36, 22), P(44, 31), P(46, 44), P(38, 56), P(34, 56), P(26, 44), P(28, 31)
    ], (x, y) => {
      const lp = rot(x, y, pivX, pivY, -sw);
      // Gleaming metallic gold horizontal band across upper waist!
      if (Math.abs(lp[1] - 32) < 1.8) return C.g1;
      const lit = 0.65 - (lp[0] - 36) * 0.03 - (lp[1] - 36) * 0.015 + glow * 0.14;
      return pick([C.j0, C.j1, C.j2, C.j3], lit, x, y, 0.12);
    });
    // Tiny metallic gold gem dots along lower chrysalis rim
    px(...P(31, 43), C.g2); px(...P(41, 43), C.g2);
    line(...P(31, 35), ...P(30, 40), C.W, 0);

    outline(C.K);
    if (glow > 0.65) sparkle(...P(48, 36), 2, C.W, C.j3);

    return flush();
  };
})();
return blue_morpho_chrysalis_16bit;
},
function(){
const brass_plumb_bob_reel_16bit = (() => {
  // 真鍮の下げ振り糸巻き  12fps
  const S = 72;
  const PAL = {"K":"#21181e","r0":"#781922","r1":"#c42934","r2":"#f25050","r3":"#ff968f","b0":"#6e4714","b1":"#b88226","b2":"#f0bd43","b3":"#fff08c","s0":"#f5f7fa","W":"#ffffff"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(S * S);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S && c > 0) buf[yi * S + xi] = c;
  }
  function get(x, y) {
    const xi = x | 0, yi = y | 0;
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? buf[yi * S + xi] : 0;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function bayer(x, y) { return B4[(y & 3)][(x & 3)]; }
  function pick(ramp, v, x, y, amt) {
    const d = (bayer(x, y) / 16 - 0.5) * (amt || 0.25);
    const t = Math.max(0, Math.min(1, v + d));
    return ramp[Math.min(ramp.length - 1, Math.floor(t * ramp.length))];
  }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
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
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / r, s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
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
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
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
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.6) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, rim) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      px(xi + i, yi, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
      px(xi, yi + i, Math.abs(i) <= Math.max(0, r - 2) ? core : rim);
    }
    if (r >= 2) {
      px(xi - 1, yi - 1, rim); px(xi + 1, yi - 1, rim);
      px(xi - 1, yi + 1, rim); px(xi + 1, yi + 1, rim);
    }
    px(xi, yi, core);
  }
  function outline(col, cTop) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) mark[i] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mark[i]) buf[i] = cTop && buf[i + S] && !buf[i - S] ? cTop : col;
      }
    }
  }
  function outlineMask(col, skipSet) {
    const mark = new Uint8Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const n = [buf[i - 1], buf[i + 1], buf[i - S], buf[i + S]];
        for (let k = 0; k < 4; k++) {
          if (n[k] && (!skipSet || !skipSet.includes(n[k]))) { mark[i] = 1; break; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mark[i]) buf[i] = col;
  }
  function stamp(rows, ox, oy, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v ? pal32[v - 1] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const sw = Math.sin(t * Math.PI / 24) * 0.18;
    const pivX = 36, pivY = 25;
    const bobTip = rot(36, 58, pivX, pivY, sw);
    const bobTop = rot(36, 40, pivX, pivY, sw);

    // Taut vertical white plumb line cord swinging softly like a pendulum!
    line(pivX, pivY, bobTop[0], bobTop[1], C.s0, 0);

    // Heavy precision-turned conical golden-brass plumb bob weight!
    const bL = rot(27, 42, pivX, pivY, sw);
    const bR = rot(45, 42, pivX, pivY, sw);
    poly([bL, bobTop, bR, bobTip], (x, y) => {
      const lp = rot(x, y, pivX, pivY, -sw);
      const u = (lp[0] - 36) / 9;
      return pick([C.b0, C.b1, C.b2, C.b3], 0.62 - u * 0.45, x, y, 0.12);
    });
    // Brass top knurled string cap
    ellipse(...bobTop, 3.6, 2.2, C.b2);

    // Vibrant crimson-red circular builder's line reel anchored top-center
    ellipse(36, 20, 10.5, 10.5, (x, y, u, v, d) => {
      if (d < 0.35) return C.b1;
      return pick([C.r0, C.r1, C.r2, C.r3], 0.62 - u * 0.25 - v * 0.32, x, y, 0.12);
    });
    // Tiny crank knob protruding on right rim
    ellipse(44, 17, 2.8, 2.8, C.b2);
    ellipse(36, 20, 2.0, 2.0, C.b3);

    outline(C.K);
    if (Math.abs(sw) < 0.08) sparkle(bobTip[0] + 5, bobTip[1] - 4, 2, C.W, C.b3);

    return flush();
  };
})();
return brass_plumb_bob_reel_16bit;
}
]);
