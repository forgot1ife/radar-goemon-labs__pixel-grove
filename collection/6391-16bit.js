window.pixelBatch("6391-16bit",[
function(){
const split_screen_toggle_16bit = (() => {
  // 画面分割の切替アイコン  12fps
  const S = 72;
  const PAL = {"K":"#161b2e","f0":"#1f2842","f1":"#35456b","f2":"#5c72a3","b0":"#174099","b1":"#2366de","b2":"#4692ff","c0":"#198ca8","c1":"#24c2e0","c2":"#78ecff","w0":"#cce6f5","W":"#ffffff"};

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
    const div = Math.round(36 + Math.sin(t * Math.PI / 24) * 14);

    // Outer sleek rounded bezel frame
    rrect(10, 15, 52, 42, 6.5, (x, y, u, v) => {
      if (v < 0.1) return C.f2;
      if (v > 0.9) return C.f0;
      return C.f1;
    });
    // Dark inner recess
    rrect(14, 19, 44, 34, 4.0, C.K);

    // Left royal blue panel expanding/contracting smoothly
    if (div - 16 > 2) {
      rrect(15, 20, div - 16, 32, 3.0, (x, y, u, v) => {
        if (v < 0.18) return C.b2;
        if (v > 0.85) return C.b0;
        return C.b1;
      });
      // Crisp tiny UI skeleton content lines inside blue panel
      if (div - 16 >= 12) {
        rrect(18, 25, Math.min(14, div - 23), 3, 1.0, C.W);
        rrect(18, 31, Math.min(10, div - 23), 2, 0.8, C.c2);
        rrect(18, 36, Math.min(12, div - 23), 2, 0.8, C.b2);
      }
    }

    // Right bright cyan panel expanding/contracting alternately
    if (57 - (div + 1) > 2) {
      rrect(div + 2, 20, 57 - (div + 2), 32, 3.0, (x, y, u, v) => {
        if (v < 0.18) return C.c2;
        if (v > 0.85) return C.c0;
        return C.c1;
      });
      // Crisp tiny UI graphic box inside cyan panel
      if (57 - (div + 2) >= 12) {
        const rx = div + 6;
        const rw = Math.min(14, 54 - rx);
        rrect(rx, 25, rw, 10, 1.5, C.W);
        rrect(rx, 38, Math.max(4, rw - 3), 2.5, 0.8, C.c0);
      }
    }

    // Crisp bright vertical divider slider bar & center pill grip handle
    rrect(div - 1, 18, 3, 36, 1.0, C.W);
    rrect(div - 3, 31, 7, 10, 3.0, (x, y) => x === div ? C.f1 : C.W);
    px(div - 2, 34, C.f2); px(div - 2, 37, C.f2);
    px(div + 2, 34, C.f2); px(div + 2, 37, C.f2);

    // Subtle arrow hints near top indicating slide motion
    const dir = Math.cos(t * Math.PI / 24);
    if (Math.abs(dir) > 0.25) {
      const ax = div + (dir > 0 ? 7 : -7);
      px(ax, 12, C.c2); px(ax + (dir > 0 ? -1 : 1), 11, C.W); px(ax + (dir > 0 ? -1 : 1), 13, C.W);
    }

    outline(C.K);

    return flush();
  };
})();
return split_screen_toggle_16bit;
},
function(){
const jumping_jerboa_mouse_16bit = (() => {
  // 長い尾で跳ねるトビネズミ  12fps
  const S = 72;
  const PAL = {"K":"#261a1c","f0":"#784e2e","f1":"#ad7a4a","f2":"#d9ac75","f3":"#f5dab0","c0":"#faf0e0","c1":"#ffffff","p0":"#c76e74","p1":"#f5a6ab","t0":"#2e242e"};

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
    const u = t / 36;
    // Crisp joyful arc hop
    const air = Math.max(0, Math.sin(u * Math.PI * 1.18));
    const lift = Math.round(air * 14);
    const squash = u > 0.80 ? 1 : 0;
    const by = 48 - lift + squash;
    const bx = 40;

    // Super long arched desert tail curving left & upward with black-and-white brush tuft
    const tw = Math.sin(t * Math.PI / 9) * 3.5;
    const tipX = 11 + tw * 0.4, tipY = 25 + lift * 0.35 + tw;
    bez([bx - 8, by + 1], [19, by + 8], [tipX, tipY], 1.2, (x, y, s) => s > 0.82 ? C.t0 : C.f1, 24);
    // Fluffy bicolore tuft tip
    ellipse(tipX, tipY, 3.8, 2.8, (x, y, ux) => ux < 0 ? C.c1 : C.t0);
    ellipse(tipX - 3, tipY - 1, 2.2, 1.8, C.c1);

    // Long powerful bent kangaroo-like hind leg (back leg then front leg)
    const ext = air > 0.25 ? air : 0;
    capsule(bx - 5, by + 1, bx - 10 + ext * 3, by + 7 + ext * 4, 2.6, C.f0);
    capsule(bx - 10 + ext * 3, by + 7 + ext * 4, bx - 1 + ext * 6, by + 9 + ext * 7, 1.5, C.p1);
    capsule(bx - 2, by + 2, bx - 6 + ext * 2, by + 8 + ext * 4, 2.8, C.f1);
    capsule(bx - 6 + ext * 2, by + 8 + ext * 4, bx + 4 + ext * 5, by + 10 + ext * 7, 1.6, C.f3);

    // Plump oval jerboa torso
    ellipse(bx, by, 9.8 + squash, 7.6 - squash, (x, y, ux, vy) => {
      if (vy > 0.38) return C.c0;
      return pick([C.f0, C.f1, C.f2, C.f3], 0.65 - ux * 0.25 - vy * 0.35, x, y, 0.16);
    });
    // Cute tiny tucked front paws
    ellipse(bx + 7, by + 2, 2.5, 1.8, C.p1);

    // Round cute head leaning slightly forward
    const hx = bx + 6, hy = by - 7;
    ellipse(hx, hy, 7.8, 6.8, (x, y, ux, vy) =>
      vy > 0.42 ? C.c0 : pick([C.f0, C.f1, C.f2, C.f3], 0.68 - ux * 0.2 - vy * 0.35, x, y, 0.15)
    );

    // Huge oversized round desert ears!
    ellipse(hx - 5, hy - 9, 4.6, 7.2, (x, y, ux, vy) =>
      Math.hypot(ux, vy) < 0.62 ? C.p1 : C.f2
    );
    ellipse(hx + 2, hy - 10, 4.4, 7.0, (x, y, ux, vy) =>
      Math.hypot(ux, vy) < 0.62 ? C.p1 : C.f3
    );

    // Big glossy expressive eye, cute pink nose, delicate whiskers
    ellipse(hx + 3.2, hy - 0.8, 2.1, 2.1, C.K);
    px(hx + 2.5, hy - 1.8, C.c1);
    px(hx + 7.5, hy + 1, C.p0);
    line(hx + 6, hy + 2, hx + 11, hy + 1, C.K, 0);
    line(hx + 6, hy + 3, hx + 11, hy + 4, C.K, 0);

    outline(C.K);

    return flush();
  };
})();
return jumping_jerboa_mouse_16bit;
},
function(){
const glazed_sweet_potato_16bit = (() => {
  // 飴がけ大学芋の小皿  12fps
  const S = 72;
  const PAL = {"K":"#26181c","d0":"#2e4a73","d1":"#6c8ab0","d2":"#c5d7e8","d3":"#f7fbff","p0":"#6e2810","p1":"#b85018","p2":"#eb881e","p3":"#ffc93b","p4":"#fff08a","s0":"#1c1824","W":"#ffffff"};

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
    const cx = 36;

    // Small round ceramic Japanese plate (indigo rim band)
    ellipse(cx, 48, 24.5, 11.2, (x, y, u, v, d) => {
      if (d > 0.88) return v < 0 ? C.d1 : C.d0;
      if (d > 0.78) return C.d0;
      return v < -0.2 ? C.d3 : C.d2;
    });
    ellipse(cx, 47, 18.0, 7.6, (x, y, u, v) => v < 0.2 ? C.d3 : C.d2);

    // Heaped golden wedge chunks of candied sweet potato (daigaku-imo) with crisp amber seams
    const chunks = [
      [[20, 44], [25, 34], [34, 37], [30, 47]],
      [[38, 36], [48, 33], [53, 43], [42, 47]],
      [[27, 45], [32, 34], [43, 35], [41, 47]],
      [[26, 35], [33, 24], [43, 28], [37, 37]],
      [[35, 34], [42, 26], [49, 32], [44, 38]]
    ];
    const sheenPos = ((t / 48) * 60) + 10;
    chunks.forEach((pts, idx) => {
      poly(pts, (x, y) => {
        const edge = Math.abs(x + y - sheenPos) < 1.9;
        if (edge) return C.W;
        const lit = 0.62 - (y - 26) * 0.015 + (idx >= 3 ? 0.18 : idx === 2 ? 0.08 : -0.05);
        return pick([C.p1, C.p2, C.p3, C.p4], lit, x, y, 0.10);
      });
      // Crisp dark-amber outline between chunks so wedges read individually
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        line(a[0], a[1], b[0], b[1], i === 0 ? C.p4 : C.p0, 0);
      }
    });

    // Crisp glossy caramel highlight ridges
    line(27, 37, 30, 32, C.W, 0);
    line(34, 28, 38, 29, C.p4, 0);
    line(43, 31, 46, 34, C.p4, 0);

    // Scattered black sesame seeds (kuro-goma)
    [[26, 40], [31, 36], [36, 31], [41, 30], [45, 38], [35, 41], [47, 41], [38, 42]].forEach(([sx, sy]) => {
      px(sx, sy, C.s0); px(sx + 1, sy, C.s0);
    });

    outline(C.K);

    // Gentle rising warm steam wisps above glazed pile
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24) % 48) / 48;
      const sx = 30 + k * 12 + Math.sin(p * Math.PI * 2 + k) * 2.5;
      const sy = 24 - p * 13;
      const rr = p < 0.35 ? 2.1 : 1.7;
      if (p < 0.88) ellipse(sx, sy, rr, rr * 1.1, C.W);
    }

    return flush();
  };
})();
return glazed_sweet_potato_16bit;
},
function(){
const flexing_calf_muscle_16bit = (() => {
  // 力強く伸びるふくらはぎ  12fps
  const S = 72;
  const PAL = {"K":"#26181c","s0":"#9c5c44","s1":"#c78365","s2":"#eba888","s3":"#ffd0b5","s4":"#ffebd9","k0":"#3c527a","k1":"#6481b5","k2":"#b0c9eb"};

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
    const flex = 0.5 - 0.5 * Math.cos((t / 36) * Math.PI * 2); // 0 relaxed, 1 strong tiptoe flex
    const lift = Math.round(flex * 7);
    const bulge = flex * 4.2;

    // Sporty short navy top sock cuff below knee
    rrect(25, 11, 17, 6, 1.5, (x, y, u) => u < 0.45 ? C.k2 : u < 0.8 ? C.k1 : C.k0);

    // Lower leg silhouette from knee down to Achilles tendon
    for (let y = 16; y <= 50 - Math.round(lift * 0.4); y++) {
      const v = (y - 16) / 34;
      // Sculpted calf gastrocnemius curve bulging on left/back when flexing!
      const calfCurve = Math.exp(-Math.pow((v - 0.30) / 0.24, 2)) * (6.8 + bulge);
      const backX = 27 - calfCurve;
      const shinX = 41 - v * 4.5;
      for (let x = Math.floor(backX); x <= Math.ceil(shinX); x++) {
        const u = (x - backX) / Math.max(1, shinX - backX);
        // Strong muscle definition shadow groove between calf heads when flexed
        const groove = flex > 0.3 && v > 0.14 && v < 0.52 && Math.abs(u - 0.36) < 0.06;
        if (groove) { px(x, y, C.s0); continue; }
        const lit = 0.62 - Math.abs(u - 0.55) * 0.6 + (v < 0.5 && flex > 0.4 && u < 0.32 ? 0.25 : 0);
        px(x, y, pick([C.s0, C.s1, C.s2, C.s3, C.s4], lit, x, y, 0.05));
      }
    }

    // Crisp Achilles tendon line descending cleanly to lifted heel
    const heelX = 27, heelY = 53 - lift;
    line(31, 41, heelX + 3, heelY - 1, C.s3, 0.7);
    line(29, 41, heelX + 1, heelY - 1, C.s0, 0);

    // Foot pivoting onto tiptoes as heel lifts high
    const footPts = [
      [heelX - 2, heelY],
      [34, 47 - Math.round(lift * 0.5)],
      [48, 56],
      [53, 59],
      [44, 60],
      [34, 57 - Math.round(lift * 0.3)],
      [heelX, heelY + 4]
    ];
    poly(footPts, (x, y) => (y < heelY + 3 ? C.s3 : x > 44 ? C.s2 : C.s1));
    // Cute rounded ankle bone knob highlight
    ellipse(34, 47 - Math.round(lift * 0.4), 2.5, 2.0, C.s4);

    // Energetic flex pulse arc lines behind calf at peak tension!
    outline(C.K);
    if (flex > 0.62) {
      ring(23, 27, 8 + Math.round(flex * 3), 10, 0.6, C.s4, Math.PI * 0.72, Math.PI * 1.28);
      line(11, 25, 14, 24, C.s4, 0);
      line(10, 31, 13, 31, C.s3, 0);
    }

    return flush();
  };
})();
return flexing_calf_muscle_16bit;
},
function(){
const pediatric_ear_bulb_16bit = (() => {
  // 小児科の赤い丸耳鏡ライト  12fps
  const S = 72;
  const PAL = {"K":"#211824","s0":"#505b73","s1":"#8b99b5","s2":"#cbd7eb","s3":"#ffffff","r0":"#7a1922","r1":"#c42b35","r2":"#f05456","r3":"#ff9691","d0":"#212230","d1":"#3d4157","l0":"#ffdf6b","l1":"#fff8c4"};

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
    const glow = 0.5 - 0.5 * Math.cos((t / 36) * Math.PI * 2);

    // Fluted metallic silver cylindrical handle (slightly angled left-lower)
    capsule(27, 58, 30, 31, 5.2, (x, y, u, nd, dx) => {
      const flute = Math.abs(Math.sin(dx * 5.0)) < 0.2;
      if (flute && u < 0.72) return C.s0;
      return dx < -0.25 ? C.s3 : dx < 0.35 ? C.s2 : C.s0;
    });
    // Bottom silver battery cap
    ellipse(27, 58, 5.5, 2.5, C.s0);
    // Neck collar ring & tiny red power button
    rrect(24, 30, 12, 4, 1.0, (x, y, u) => u < 0.5 ? C.s3 : C.s0);
    ellipse(31, 37, 2.2, 1.8, C.r2);

    // Bright crimson-red rounded otoscope lamp head housing
    ellipse(31, 22, 10.5, 9.5, (x, y, u, v, d) =>
      pick([C.r0, C.r1, C.r2, C.r3], 0.65 - u * 0.3 - v * 0.32, x, y, 0.16)
    );
    // Back magnifying glass lens rim
    ellipse(21, 22, 3.0, 6.2, (x, y, u, v) => u < 0 ? C.s2 : C.s0);

    // Dark tapered ear speculum funnel cone pointing right
    poly([[38, 15], [53, 20], [53, 26], [38, 29]], (x, y) => y < 22 ? C.d1 : C.d0);
    ellipse(53, 23, 1.8, 3.0, glow > 0.35 ? C.l1 : C.l0);

    outline(C.K);

    // Glowing warm-white ring light halo & rays beaming gently rightward
    if (glow > 0.2) {
      const rx = 3 + glow * 5;
      ring(56, 23, rx * 0.6, rx, 0.6, glow > 0.6 ? C.s3 : C.l1);
      line(59, 17, 63 + Math.round(glow * 3), 13, C.l1, 0);
      line(61, 23, 66 + Math.round(glow * 2), 23, C.s3, 0);
      line(59, 29, 63 + Math.round(glow * 3), 33, C.l1, 0);
    }

    return flush();
  };
})();
return pediatric_ear_bulb_16bit;
},
function(){
const countertop_egg_boiler_16bit = (() => {
  // 丸ドームの電気ゆで卵器  12fps
  const S = 72;
  const PAL = {"K":"#261a24","c0":"#b36b59","c1":"#eb9b83","c2":"#ffd0bf","w0":"#cfc8c0","w1":"#f0eae2","w2":"#ffffff","g0":"#6ea2bd","g1":"#a8dcf2","g2":"#e8faff","s0":"#5e6b82","s1":"#b8c8de","r0":"#ff6647"};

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

    // Warm cream & coral countertop rounded cooker base
    ellipse(36, 51, 24, 9.5, (x, y, u, v) => v > 0.35 ? C.c0 : C.c1);
    rrect(12, 42, 48, 12, 4.5, (x, y, u, v) => {
      if (v > 0.72) return C.c0;
      if (u < 0.25) return C.c2;
      return u < 0.75 ? C.c1 : C.c0;
    });
    // Bottom rim shadow & little rubber feet
    ellipse(21, 56, 3.2, 1.8, C.s0);
    ellipse(51, 56, 3.2, 1.8, C.s0);
    // Front shiny control dial / glowing LED dot
    ellipse(36, 49, 4.0, 3.0, C.s1);
    ellipse(36, 49, 2.0, 1.6, t % 12 < 8 ? C.r0 : C.w2);

    // Three upright crisp white eggs nestled cleanly inside tray with crisp shell seams
    [25, 36, 47].forEach((ex, idx) => {
      const wobble = t % 18 < 4 ? (idx === 1 ? -1 : 1) : 0;
      ellipse(ex, 36 + wobble, 6.2, 8.6, (x, y, u, v, d) =>
        d > 0.86 ? C.s0 : pick([C.w0, C.w1, C.w2], 0.72 - u * 0.25 - v * 0.25, x, y, 0.06)
      );
    });
    // Cream egg rack plate lip
    ellipse(36, 42, 22, 4.5, (x, y, u, v) => v < 0 ? C.w2 : C.w0);

    // Semi-transparent clear icy-blue dome lid arching over the eggs (only edge streaks + specular!)
    ring(36, 41, 21.8, 22.0, 1.3, (a) => Math.sin(a) > 0.1 ? 0 : (Math.cos(a) < -0.2 ? C.g2 : C.g0), Math.PI, Math.PI * 2);
    // Soft translucent glare sheen curves across dome
    ring(36, 41, 17.5, 17.5, 1.1, C.g2, Math.PI * 1.15, Math.PI * 1.42);
    ring(36, 41, 18.0, 18.0, 0.7, C.g1, Math.PI * 1.65, Math.PI * 1.82);

    // Top handle vent knob on apex of dome
    rrect(32, 16, 8, 4.5, 1.5, (x, y, u) => u < 0.5 ? C.c2 : C.c0);
    px(36, 17, C.K);

    outline(C.K);

    // Lively puffy white steam clouds jetting out of top vent!
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 12) % 36) / 36;
      const sx = 36 + Math.sin(p * Math.PI * 3 + k * 2) * (2.5 + p * 3.5);
      const sy = 15 - p * 11;
      const rr = p < 0.3 ? 2.4 : p < 0.7 ? 3.2 : 1.8;
      if (sy > 3 && p < 0.92) {
        ellipse(sx, sy, rr, rr * 0.9, (x, y, u, v) => u + v < 0.2 ? C.w2 : C.g2);
      }
    }

    return flush();
  };
})();
return countertop_egg_boiler_16bit;
},
function(){
const cup_and_ball_bilboquet_16bit = (() => {
  // 紐つき木製玉受けカップ  12fps
  const S = 72;
  const PAL = {"K":"#26181c","w0":"#6e3d21","w1":"#a86434","w2":"#d99552","w3":"#f7c986","r0":"#781922","r1":"#c42934","r2":"#f25050","r3":"#ff968f","s0":"#d9ceb8","s1":"#fff8e8","W":"#ffffff"};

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
    const p = t / 48;
    // Ball leaps high in arc then lands softly into wooden cup!
    let bx, by, cupTilt = 0;
    if (p < 0.58) {
      const q = p / 0.58;
      bx = 16 + q * 23;
      by = 41 - Math.sin(q * Math.PI) * 28;
    } else if (p < 0.78) {
      const q = (p - 0.58) / 0.20;
      bx = 39;
      by = 30 - Math.sin(q * Math.PI) * 4;
      cupTilt = Math.sin(q * Math.PI) * 0.14;
    } else {
      bx = 39;
      by = 30;
    }

    const cupCx = 39, cupCy = 46;
    const P = (x, y) => rot(x, y, cupCx, cupCy, cupTilt);

    // Draw swinging cream cord connecting stem base to red wooden ball
    const knot = P(39, 52);
    const midX = (knot[0] + bx) * 0.5 - 12 * (1 - Math.abs(bx - 39) / 23);
    const midY = Math.max(knot[1], by) + 9;
    bez(knot, [midX, midY], [bx, by], 0.9, (x, y, u) => u < 0.5 ? C.s1 : C.s0, 22);

    // Back turned-wood cup bowl
    ellipse(...P(39, 34), 13.5, 6.0, C.w0);

    // Glossy bright crimson wooden ball (nestled behind front rim if landed!)
    ellipse(bx, by, 7.6, 7.6, (x, y, u, v, d) => {
      if (Math.hypot(u + 0.34, v + 0.34) < 0.26) return C.W;
      return pick([C.r0, C.r1, C.r2, C.r3], 0.65 - u * 0.25 - v * 0.35, x, y, 0.18);
    });

    // Front wooden cup exterior shell
    for (let y = 34; y <= 46; y++) {
      const v = (y - 34) / 12;
      const rx = 13.5 - v * 6.5;
      for (let x = Math.floor(39 - rx); x <= Math.ceil(39 + rx); x++) {
        const u = (x - 39) / Math.max(1, rx);
        const pt = P(x, y);
        px(pt[0], pt[1], pick([C.w0, C.w1, C.w2, C.w3], 0.64 - u * 0.32 - v * 0.2, x, y, 0.16));
      }
    }
    // Turned wood stem handle descending down
    const s0 = P(39, 44), s1 = P(39, 60);
    capsule(s0[0], s0[1], s1[0], s1[1], 3.3, (x, y, u, nd, dx) => {
      const ringGroove = Math.abs(u - 0.38) < 0.08 || Math.abs(u - 0.72) < 0.08;
      if (ringGroove) return C.w0;
      return dx < -0.25 ? C.w3 : dx < 0.3 ? C.w2 : C.w0;
    });
    ellipse(...s1, 4.2, 2.4, C.w1);

    outline(C.K);

    // Cute impact sparkle when ball clacks neatly into cup!
    if (p >= 0.56 && p <= 0.72) {
      sparkle(29, 25, 3, C.W, C.w3);
      sparkle(50, 26, 2, C.W, C.r3);
    }

    return flush();
  };
})();
return cup_and_ball_bilboquet_16bit;
},
function(){
const brass_pencil_extender_16bit = (() => {
  // 真鍮の鉛筆延長ホルダー  12fps
  const S = 72;
  const PAL = {"K":"#24181e","b0":"#6e4716","b1":"#b57e26","b2":"#ebbd44","b3":"#fff08c","s0":"#4a566e","s1":"#8697b5","s2":"#cbd8ed","s3":"#ffffff","r0":"#781922","r1":"#c42934","r2":"#f04e54","r3":"#ff9691","w0":"#b38050","w1":"#f0c492","g0":"#21222e","g1":"#646982"};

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

    const t = frame % 40;
    const tilt = Math.sin(t * Math.PI / 20) * 0.08;
    const cx = 36, cy = 36;
    const P = (x, y) => rot(x, y, cx, cy, tilt);

    // Brass cylindrical extender barrel (upper-right diagonal)
    const b0 = P(31, 41), b1 = P(57, 15);
    capsule(b0[0], b0[1], b1[0], b1[1], 5.6, (x, y, u, nd, dx, dy) => {
      if (u > 0.14 && u < 0.34 && ((Math.round(x + y) % 3 === 0))) return C.b0;
      const lit = 0.56 - (dx + dy) * 0.45;
      return pick([C.b0, C.b1, C.b2, C.b3], lit, x, y, 0.16);
    });
    // Rounded brass end finial cap
    ellipse(...b1, 5.2, 5.2, (x, y, u, v) => u + v < -0.2 ? C.b3 : C.b1);

    // Brushed silver clamping ferrule ring & slide knob
    const f0 = P(26, 46), f1 = P(33, 39);
    capsule(f0[0], f0[1], f1[0], f1[1], 6.0, (x, y, u, nd, dx, dy) =>
      pick([C.s0, C.s1, C.s2, C.s3], 0.58 - (dx + dy) * 0.45, x, y, 0.14)
    );
    line(...P(28, 44), ...P(31, 41), C.s0, 0);

    // Short stubby red hexagonal pencil extending toward lower-left
    const p0 = P(19, 53), p1 = P(28, 44);
    capsule(p0[0], p0[1], p1[0], p1[1], 4.8, (x, y, u, nd, dx, dy) => {
      const f = dx + dy;
      return f < -0.35 ? C.r3 : f < 0.1 ? C.r2 : f < 0.5 ? C.r1 : C.r0;
    });

    // Sharpened warm wood cone
    const tip = P(11, 61);
    poly([tip, P(16, 49), P(23, 56)], (x, y) => (x + y < 71 ? C.w1 : C.w0));
    // Dark graphite pencil lead tip
    poly([tip, P(13, 55), P(17, 59)], (x, y) => (x + y < 72 ? C.g1 : C.g0));

    outline(C.K);

    // Gleaming white sparkles skating over graphite tip & brass barrel
    const gl = Math.sin(t * Math.PI / 10);
    if (gl > 0.25) {
      const sp = P(13, 59);
      sparkle(sp[0], sp[1], gl > 0.7 ? 3 : 2, C.s3, C.b3);
    }
    if (gl < -0.25) {
      const sb = P(46, 24);
      sparkle(sb[0], sb[1], 3, C.s3, C.b3);
    }

    return flush();
  };
})();
return brass_pencil_extender_16bit;
},
function(){
const nordic_stool_bench_16bit = (() => {
  // 北欧風の丸脚ウッドスツール  12fps
  const S = 72;
  const PAL = {"K":"#261b18","w0":"#784e2e","w1":"#b07b4a","w2":"#d9aa73","w3":"#f2cf9b","w4":"#fff0cc"};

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

    const t = frame % 40;
    const sway = Math.sin(t * Math.PI / 20) * 0.06;
    const cx = 36, cy = 42;
    const P = (x, y) => rot(x, y, cx, cy, sway);
    const sheenX = ((t / 40) * 60) + 8;

    // Back splayed tapered birch legs (drawn behind front legs)
    capsule(...P(24, 30), ...P(20, 56), 2.5, (x, y, u, nd, dx) => dx < 0 ? C.w2 : C.w0);
    capsule(...P(48, 30), ...P(52, 56), 2.5, (x, y, u, nd, dx) => dx < 0 ? C.w1 : C.w0);

    // Horizontal cross stretcher bars
    capsule(...P(22, 48), ...P(50, 48), 1.6, C.w0);
    capsule(...P(18, 52), ...P(54, 52), 1.6, C.w1);

    // Front splayed tapered birch legs
    capsule(...P(21, 31), ...P(14, 60), 3.1, (x, y, u, nd, dx) =>
      dx < -0.25 ? C.w4 : dx < 0.2 ? C.w2 : C.w0
    );
    capsule(...P(51, 31), ...P(58, 60), 3.1, (x, y, u, nd, dx) =>
      dx < -0.25 ? C.w3 : dx < 0.2 ? C.w1 : C.w0
    );

    // Thick rounded Nordic birch circular seat rim
    ellipse(...P(36, 27), 21.5, 9.2, (x, y, u, v) => v > 0.25 ? C.w0 : C.w1);
    ellipse(...P(36, 23), 21.5, 9.2, (x, y, u, v) => {
      if (Math.abs(x - sheenX) < 3.0) return C.w4;
      const grain = Math.sin((u * 3 + v * 7) * 2.2) * 0.14;
      return pick([C.w1, C.w2, C.w3, C.w4], 0.65 - v * 0.22 - u * 0.18 + grain, x, y, 0.16);
    });
    // Subtle dark front underside bevel band
    ring(...P(36, 26), 21.0, 9.0, 0.9, C.w0, 0.15, Math.PI - 0.15);

    outline(C.K);

    return flush();
  };
})();
return nordic_stool_bench_16bit;
},
function(){
const magnetic_compass_coil_16bit = (() => {
  // 電流計のコイルと方位針  12fps
  const S = 72;
  const PAL = {"K":"#211622","c0":"#5e2318","c1":"#a84023","c2":"#de6a33","c3":"#ffab66","b0":"#6e4e1c","b1":"#b88a34","b2":"#f0ca59","w0":"#cfd8e8","w1":"#f5f8fc","W":"#ffffff","r0":"#8a1e24","r1":"#e0343a","s0":"#4a556e","s1":"#8695b3","y0":"#7df4ff"};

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
    // Needle swings briskly 90 degrees when energized, then springs back cleanly
    const pulse = Math.max(0, Math.min(1, (t - 6) / 6, (34 - t) / 10));
    const needleAng = -Math.PI / 2 + pulse * (Math.PI / 2) + (pulse > 0.85 ? Math.sin(t * 1.9) * 0.08 : 0);
    const cx = 36, cy = 33;

    // Brass laboratory stand base & two binding terminal posts
    rrect(14, 54, 44, 7, 2.5, (x, y, u, v) => v < 0.3 ? C.b2 : u > 0.7 ? C.b0 : C.b1);
    rrect(18, 49, 5, 6, 1.0, C.c2);
    ellipse(20.5, 48.5, 3.0, 2.0, C.b2);
    rrect(49, 49, 5, 6, 1.0, C.c2);
    ellipse(51.5, 48.5, 3.0, 2.0, C.b2);

    // Outer thick circular ring of tightly wound gleaming copper wire coil
    ellipse(cx, cy, 22.5, 22.5, (x, y, u, v, d) => {
      if (d < 0.70) return 0;
      const wind = Math.sin(Math.atan2(v, u) * 28) * 0.25;
      const lit = 0.56 - u * 0.28 - v * 0.28 + wind;
      return pick([C.c0, C.c1, C.c2, C.c3], lit, x, y, 0.2);
    });
    // Left & right brass support struts holding coil
    rrect(17, 47, 4, 8, 0.5, C.b1);
    rrect(51, 47, 4, 8, 0.5, C.b1);

    // Inner compass dial housing
    ellipse(cx, cy, 15.2, 15.2, (x, y, u, v, d) => {
      if (d > 0.88) return C.s0;
      return u + v < -0.4 ? C.W : u + v < 0.4 ? C.w1 : C.w0;
    });
    // Crisp cardinal compass tick marks
    [[0, -12], [12, 0], [0, 12], [-12, 0]].forEach(([dx, dy]) => {
      line(cx + dx * 0.8, cy + dy * 0.8, cx + dx, cy + dy, C.s0, 0);
    });
    // Small red/cyan current-active indicator dots on terminals
    if (pulse > 0.15) {
      px(20, 48, C.y0); px(51, 48, C.y0);
    }

    // Crisp rotating red/white magnetic compass needle!
    const nTip = [cx + Math.cos(needleAng) * 11, cy + Math.sin(needleAng) * 11];
    const sTip = [cx - Math.cos(needleAng) * 11, cy - Math.sin(needleAng) * 11];
    const pL = [cx + Math.cos(needleAng + Math.PI / 2) * 2.8, cy + Math.sin(needleAng + Math.PI / 2) * 2.8];
    const pR = [cx + Math.cos(needleAng - Math.PI / 2) * 2.8, cy + Math.sin(needleAng - Math.PI / 2) * 2.8];
    poly([nTip, pL, pR], C.r1);
    poly([sTip, pL, pR], C.s1);
    line(nTip[0], nTip[1], cx, cy, C.r0, 0);
    ellipse(cx, cy, 2.0, 2.0, C.b2);

    outline(C.K);

    // Subtle electric cyan current sparks along coil when energized
    if (pulse > 0.4 && pulse < 0.96) {
      const sa = (t * 0.6);
      sparkle(cx + Math.cos(sa) * 22, cy + Math.sin(sa) * 22, 2, C.W, C.y0);
      sparkle(cx - Math.cos(sa) * 22, cy - Math.sin(sa) * 22, 2, C.W, C.y0);
    }

    return flush();
  };
})();
return magnetic_compass_coil_16bit;
}
]);
