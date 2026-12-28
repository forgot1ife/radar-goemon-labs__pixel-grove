window.pixelBatch("6401-16bit",[
function(){
const mini_thermal_camera_16bit = (() => {
  // 小型の赤外線サーモ機器  12fps
  const S = 72;
  const PAL = {"K":"#1f1822","y0":"#a36814","y1":"#e0a21d","y2":"#ffd242","y3":"#fff08a","d0":"#1f2330","d1":"#353c4f","d2":"#56617d","b0":"#1d44a8","b1":"#2e8bc0","o0":"#e03c28","o1":"#ff8a1f","o2":"#ffea54","W":"#ffffff"};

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
    // Lower rugged rubberized pistol grip
    poly([[26, 40], [38, 40], [33, 61], [21, 61]], (x, y) => {
      if (x < 27) return C.d1;
      return (y % 5 === 0 && x > 28) ? C.d0 : C.d1;
    });
    // Trigger button tucked on grip front
    rrect(36, 41, 5, 7, 1.5, C.y1);
    // Yellow grip bumper heel
    rrect(20, 56, 14, 5, 1.8, (x, y) => y < 58 ? C.y2 : C.y0);

    // Main sturdy yellow upper thermal camera housing
    rrect(13, 15, 37, 26, 4.5, (x, y, u, v) => {
      if (v < 0.14) return C.y3;
      if (v > 0.85) return C.y0;
      return u < 0.1 ? C.y3 : u > 0.88 ? C.y0 : C.y2;
    });
    // Front black optical sensor lens barrel sticking out right
    rrect(49, 20, 10, 16, 2.5, (x, y, u, v) => v < 0.2 ? C.d2 : v > 0.8 ? C.d0 : C.d1);
    ellipse(58, 28, 2.8, 6.2, (x, y, u, v) => Math.hypot(u, v) < 0.45 ? C.b1 : C.d0);
    px(57, 25, C.W);

    // Recessed dark bezel & live glowing thermal map display screen!
    rrect(17, 19, 28, 19, 2.5, C.d0);
    const sx0 = 19, sy0 = 21, sw = 24, sh = 15;
    for (let y = sy0; y < sy0 + sh; y++) {
      for (let x = sx0; x < sx0 + sw; x++) {
        const u = (x - sx0) / sw, v = (y - sy0) / sh;
        const bx = 0.50 + Math.sin(t * Math.PI / 24) * 0.16;
        const by = 0.48 + Math.cos(t * Math.PI / 12) * 0.12;
        const d1 = Math.hypot((u - bx) * 1.1, v - by);
        const d2 = Math.hypot(u - 0.25, v - 0.65);
        const heat = Math.exp(-d1 * d1 * 14) + Math.exp(-d2 * d2 * 18) * 0.65;
        if (heat > 0.82) px(x, y, C.o2);
        else if (heat > 0.56) px(x, y, C.o1);
        else if (heat > 0.34) px(x, y, C.o0);
        else if (heat > 0.18) px(x, y, C.b1);
        else px(x, y, C.b0);
      }
    }
    // Crosshair target dot on screen center
    px(31, 28, C.W); px(29, 28, C.W); px(33, 28, C.W); px(31, 26, C.W); px(31, 30, C.W);
    // Tiny top control buttons & green LED
    ellipse(22, 14.5, 2.4, 1.5, C.d1);
    px(44, 17, t % 12 < 6 ? C.o2 : C.o0);

    outline(C.K);

    return flush();
  };
})();
return mini_thermal_camera_16bit;
},
function(){
const park_drinking_tap_16bit = (() => {
  // 公園の小さな手洗い蛇口柱  12fps
  const S = 72;
  const PAL = {"K":"#1d1c2b","t0":"#7f93ad","t1":"#b8cde0","t2":"#e6f2fa","t3":"#ffffff","b0":"#1f4e8c","b1":"#3583c9","b2":"#75c4ed","m0":"#6e4a18","m1":"#ba882e","m2":"#f2ca5a","m3":"#fff2a6","w0":"#2ca2db","w1":"#7ce2ff","w2":"#e6fcff"};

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
    // White-tiled park fountain pillar column
    rrect(14, 12, 22, 48, 2.0, (x, y, u, v) => {
      if ((y - 12) % 8 === 0 || (x - 14) % 10 === 0) return C.t0;
      if (u < 0.25) return C.t3;
      if (u > 0.78) return C.t1;
      return C.t2;
    });
    // Rounded blue-ceramic cap top of pillar
    rrect(12, 9, 26, 5, 2.0, (x, y, u) => u < 0.35 ? C.b2 : u < 0.75 ? C.b1 : C.b0);

    // Lower tiled catch basin tray projecting right
    rrect(12, 47, 48, 14, 3.0, (x, y, u, v) => {
      if (v < 0.24) return C.b2;
      if (v > 0.78) return C.t0;
      return (x % 8 === 0) ? C.t0 : C.t2;
    });
    ellipse(46, 48, 13.0, 3.8, (x, y, u, v) => Math.hypot(u, v) < 0.78 ? C.w0 : C.t3);

    // Brass curved faucet spout & cross turn handle
    capsule(34, 26, 50, 26, 2.8, (x, y, u, nd, dx, dy) => dy < -0.2 ? C.m3 : dy > 0.35 ? C.m0 : C.m1);
    capsule(50, 26, 52, 31, 2.4, (x, y, u, nd, dx) => dx < 0 ? C.m2 : C.m0);
    // Cute faucet cross knob slightly turning
    const turn = Math.round(Math.sin(t * Math.PI / 18) * 1.5);
    rrect(41, 18, 3.5, 6.5, 0.8, C.m2);
    line(37, 19 + turn * 0.4, 47, 19 - turn * 0.4, C.m3, 1.1);

    // Sparkling translucent cyan water arc flowing continuously down into basin!
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const wx = 52 + u * 2.2;
      const wy = 32 + u * 16;
      const ripple = Math.sin(u * 10 - t * 0.9) * 0.7;
      rpx(wx + ripple, wy, u % 0.2 < 0.1 ? C.w2 : C.w1);
      rpx(wx - 1 + ripple * 0.5, wy, C.w0);
    }
    // Bouncing bright water splash droplets & basin ripples
    const sp = (t % 12) / 12;
    ring(53, 48, 4 + sp * 7, 1.5 + sp * 1.2, 0.5, C.w2);
    for (let k = -1; k <= 1; k += 2) {
      const dx = k * (2 + sp * 7);
      const dy = -Math.sin(sp * Math.PI) * 7;
      rpx(53 + dx, 47 + dy, C.w2);
    }

    outline(C.K);

    return flush();
  };
})();
return park_drinking_tap_16bit;
},
function(){
const sunlit_greenhouse_aisle_16bit = (() => {
  // 陽だまりの温室ガラス通路  12fps
  const S = 72;
  const PAL = {"K":"#1c2426","s0":"#9bd8ed","s1":"#d8f6ff","s2":"#fffce0","W":"#ffffff","i0":"#2d3b40","i1":"#4d666e","i2":"#89a8ad","g0":"#1b472d","g1":"#2e7840","g2":"#5cb354","g3":"#a8e673","p0":"#8a3e28","p1":"#c4633f","p2":"#e88e5e","f0":"#8c694a","f1":"#c49d74","f2":"#ebd0a7"};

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
    const sway = Math.sin(t * Math.PI / 24) * 1.8;

    // Rounded arched glasshouse scenic frame
    rrect(8, 8, 56, 56, 12.0, C.s0);
    // Warm sunlight sky inside upper dome with diagonal sunbeams!
    for (let y = 10; y < 50; y++) {
      for (let x = 10; x < 62; x++) {
        if ((x - 36) * (x - 36) / (26 * 26) + (y - 36) * (y - 36) / (26 * 26) > 1.25 && y < 22) continue;
        const beam = ((x - 14) * 0.8 + (y - 12) * -0.5);
        const litBeam = (beam > 6 && beam < 14) || (beam > 22 && beam < 28);
        px(x, y, litBeam ? C.s2 : y < 24 ? C.s1 : C.s0);
      }
    }
    // Arched dark iron conservatory ribs curving overhead
    for (let r = 0; r < 3; r++) {
      ring(36, 36 + r * 6, 25 - r * 4, 24 - r * 4, 0.9, C.i1, Math.PI, Math.PI * 2);
    }
    line(36, 10, 36, 38, C.i0, 0.8);
    line(18, 16, 28, 42, C.i0, 0.6);
    line(54, 16, 44, 42, C.i0, 0.6);

    // Warm sunlit terracotta stone walkway receding to center horizon
    poly([[20, 62], [32, 42], [40, 42], [52, 62]], (x, y) => {
      const tile = (y % 5 === 0) || (Math.abs(x - 36) < 0.8 && y > 48);
      if (tile) return C.f0;
      const sun = (x > 26 && x < 44 && y > 46);
      return sun ? C.f2 : C.f1;
    });

    // Lush potted plants lining both sides of aisle
    [[16, 52, 1], [56, 52, -1], [23, 45, 1], [49, 45, -1]].forEach(([px0, py0, side], idx) => {
      const h = idx < 2 ? 7 : 5;
      poly([[px0 - h * 0.7, py0], [px0 + h * 0.7, py0], [px0 + h * 0.5, py0 + h], [px0 - h * 0.5, py0 + h]],
        (x, y) => x < px0 ? C.p2 : C.p0);
      for (let k = -2; k <= 2; k++) {
        const lx = px0 + k * 2.5 + sway * 0.6;
        const ly = py0 - 4 - (2 - Math.abs(k)) * 2.5;
        ellipse(lx, ly, 3.6, 2.8, (x, y, u, v) => v < 0 ? C.g3 : k < 0 ? C.g2 : C.g1);
      }
    });
    // Hanging fern basket from upper glass arch
    line(36, 10, 36 + sway * 0.4, 21, C.i0, 0);
    ellipse(36 + sway * 0.4, 23, 4.5, 2.8, C.p1);
    for (let k = -2; k <= 2; k++) {
      bez([36 + sway * 0.4, 23], [36 + k * 4 + sway, 26], [36 + k * 6 + sway * 1.2, 31], 1.1,
        k % 2 === 0 ? C.g2 : C.g3, 10);
    }

    // Floating sunlit pollen dust motes drifting lazily
    for (let i = 0; i < 6; i++) {
      const ph = ((t + i * 8) % 48) / 48;
      const dx = 18 + (i * 7) % 34 + Math.sin(ph * Math.PI * 2 + i) * 3;
      const dy = 18 + ((i * 9 + ph * 20) % 32);
      rpx(dx, dy, i % 2 === 0 ? C.W : C.s2);
    }

    // Clip cleanly inside rounded-square glasshouse scenic vignette
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const cx = x < 20 ? 20 : x > 51 ? 51 : x;
        const cy = y < 20 ? 20 : y > 51 ? 51 : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > 12 * 12) buf[y * S + x] = 0;
      }
    }
    outline(C.K);

    return flush();
  };
})();
return sunlit_greenhouse_aisle_16bit;
},
function(){
const lava_stepping_stone_16bit = (() => {
  // 溶岩に浮かぶ黒曜の足場  12fps
  const S = 72;
  const PAL = {"K":"#1a111a","o0":"#1f1c2e","o1":"#35314d","o2":"#5a567a","o3":"#9591b8","l0":"#781214","l1":"#c42b16","l2":"#f56e18","l3":"#ffc93b","l4":"#fff59c"};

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
    const bob = Math.round(Math.sin(t * Math.PI / 18) * 2.5);
    const pulse = Math.sin(t * Math.PI / 9) * 0.5 + 0.5;

    // Bubbling glowing molten lava pool hugging rock base
    ellipse(36, 51, 24, 9.5, (x, y, u, v, d) => {
      const wave = Math.sin(u * 8 + t * 0.4) * 0.14;
      const heat = 1 - d * 0.85 + wave + pulse * 0.12;
      return pick([C.l0, C.l1, C.l2, C.l3, C.l4], heat, x, y, 0.22);
    });

    // Jagged floating obsidian stepping platform bobbing gently above lava
    const sy = bob;
    poly([[14, 34 + sy], [58, 34 + sy], [52, 47 + sy], [42, 51 + sy], [28, 49 + sy], [18, 44 + sy]], (x, y) => {
      const crack = Math.abs(Math.sin((x + y * 0.4) * 0.28)) < 0.12 && y > 37 + sy;
      if (crack) return pulse > 0.5 ? C.l3 : C.l2;
      return x > 40 ? C.o0 : y > 43 + sy ? C.o0 : C.o1;
    });
    // Flat glassy dark-obsidian top stepping face with purple-grey highlight sheen
    ellipse(36, 34 + sy, 22, 8.2, (x, y, u, v) => {
      const crk = Math.hypot(u - 0.1, v + 0.05) < 0.16 && pulse > 0.4;
      if (crk) return C.l2;
      if (u < -0.25 && v < -0.1) return C.o3;
      return u < 0.35 ? C.o2 : C.o1;
    });
    line(22, 31 + sy, 33, 29 + sy, C.o3, 0);

    outline(C.K);

    // Rising glowing orange sparks drifting up from lava rim
    for (let i = 0; i < 6; i++) {
      const ph = ((t + i * 6) % 36) / 36;
      const sx = 15 + ((i * 9) % 44) + Math.sin(ph * Math.PI * 2 + i) * 2.5;
      const sy2 = 44 - ph * 28;
      if (sy2 > 8 && ph < 0.9) {
        rpx(sx, sy2, ph < 0.35 ? C.l4 : ph < 0.65 ? C.l3 : C.l2);
        if (i % 2 === 0 && ph < 0.4) rpx(sx, sy2 - 1, C.l4);
      }
    }

    return flush();
  };
})();
return lava_stepping_stone_16bit;
},
function(){
const knit_cable_legwarmer_16bit = (() => {
  // 縄編み毛糸のレッグカバー  12fps
  const S = 72;
  const PAL = {"K":"#261e1c","c0":"#8c745c","c1":"#bfa689","c2":"#e3d0b3","c3":"#f7ebd4","c4":"#fffaf0"};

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
    const bounce = Math.round(Math.sin(t * Math.PI / 18) * 2.0);
    const bounce2 = Math.round(Math.sin(t * Math.PI / 18 + 1.0) * 2.0);

    function drawWarmer(cx, cy, tilt) {
      // Top ribbed knit cuff
      rrect(cx - 10, cy - 18, 20, 7, 2.5, (x, y, u, v) => {
        const rib = (x - cx) % 3 === 0;
        if (rib) return C.c0;
        return u < -0.2 ? C.c3 : u > 0.6 ? C.c1 : C.c2;
      });
      // Soft sculpted plush tube with vertical cable-knit braids!
      for (let y = cy - 12; y <= cy + 14; y++) {
        const v = (y - (cy - 12)) / 26;
        const bulge = 10 + Math.sin(v * Math.PI) * 2.5 + v * 1.5;
        const xOff = Math.sin(v * Math.PI * 1.5) * tilt;
        for (let x = Math.floor(cx - bulge + xOff); x <= Math.ceil(cx + bulge + xOff); x++) {
          const u = (x - (cx + xOff)) / bulge;
          const cable = Math.sin((y - cy) * 0.72 + Math.abs(u) * 3.5);
          const seam = Math.abs(u) < 0.14 || Math.abs(Math.abs(u) - 0.56) < 0.1;
          let val = 0.56 - u * 0.28 + (seam ? cable * 0.26 : -0.06);
          if (Math.abs(u + 0.35) < 0.08 && Math.abs(cable) > 0.75) val -= 0.28;
          px(x, y, pick([C.c0, C.c1, C.c2, C.c3, C.c4], val, x, y, 0.16));
        }
      }
      // Bottom ribbed knit cuff
      rrect(cx - 12, cy + 12, 24, 7, 2.5, (x, y, u) =>
        ((x - cx) % 3 === 0) ? C.c0 : (u < 0.3 ? C.c2 : C.c1)
      );
    }

    drawWarmer(25, 34 + bounce, -1.2);
    drawWarmer(47, 37 + bounce2, 1.4);
    outline(C.K);

    return flush();
  };
})();
return knit_cable_legwarmer_16bit;
},
function(){
const peach_oolong_iced_tea_16bit = (() => {
  // 白桃香る冷たい烏龍茶  12fps
  const S = 72;
  const PAL = {"K":"#241a20","g0":"#6e8c9e","g1":"#b8dce8","g2":"#f0fcff","W":"#ffffff","t0":"#5e2812","t1":"#9c4c18","t2":"#d97c24","t3":"#f7b24a","p0":"#d4707c","p1":"#f5a6ad","p2":"#ffdce0","i0":"#c7ecff","i1":"#f0fbff"};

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
    const bob = Math.sin(t * Math.PI / 24) * 2.0;

    // Tall tapered clear glass filled with amber oolong tea
    for (let y = 17; y <= 59; y++) {
      const v = (y - 17) / 42;
      const hw = 16.5 - v * 3.5;
      for (let x = Math.floor(35 - hw); x <= Math.ceil(35 + hw); x++) {
        const u = (x - 35) / hw;
        if (Math.abs(u) > 0.88) px(x, y, u < 0 ? C.g2 : C.g0);
        else if (y < 23) px(x, y, C.g1);
        else {
          const lit = 0.62 - v * 0.42 - u * 0.25;
          px(x, y, pick([C.t0, C.t1, C.t2, C.t3], lit, x, y, 0.14));
        }
      }
    }
    // Floating translucent ice cubes bobbing near surface
    [[28, 29 + bob * 0.6], [40, 34 - bob * 0.5], [33, 43 + bob * 0.4]].forEach(([ix, iy]) => {
      rrect(ix - 5, iy - 4, 10, 8, 1.5, (x, y, u, v) =>
        (u < 0.25 || v < 0.25) ? C.W : (u > 0.78 || v > 0.78) ? C.g0 : C.i0
      );
    });
    // Soft pale-pink white peach wedges drifting inside amber tea
    ellipse(31, 49 + bob, 6.2, 3.6, (x, y, u, v) => v < 0 ? C.p2 : u > 0.3 ? C.p0 : C.p1);
    ellipse(41, 26 - bob * 0.7, 5.8, 3.4, (x, y, u, v) => v < 0 ? C.p2 : C.p1);

    // Cute fresh peach slice resting on upper-right glass rim!
    ellipse(49, 17, 7.5, 6.5, (x, y, u, v, d) =>
      d > 0.78 ? C.p0 : (v < 0 ? C.p2 : C.p1)
    );
    // Tiny angled straw
    capsule(27, 25, 22, 10, 1.8, (x, y, u, nd, dx) => dx < 0 ? C.p2 : C.p0);

    // Crisp rim, glass base & vertical specular streak
    ellipse(35, 17, 16.8, 3.5, (x, y, u, v) => v < -0.2 ? C.g2 : C.g0);
    ellipse(35, 59, 13.0, 2.8, C.g1);
    line(23, 25, 25, 54, C.W, 0.7);

    // Sparkling condensation water droplets on glass exterior
    const gl = Math.sin(t * Math.PI / 12);
    [[45, 38], [43, 47], [24, 34]].forEach(([dx, dy], idx) => {
      px(dx, dy, idx === Math.floor(t / 16) ? C.W : C.i1);
      px(dx, dy + 1, C.g0);
    });

    outline(C.K);
    if (gl > 0.4) sparkle(49, 12, 2, C.W, C.p2);

    return flush();
  };
})();
return peach_oolong_iced_tea_16bit;
},
function(){
const tin_pop_boat_toy_16bit = (() => {
  // ろうそく走りのブリキ船  12fps
  const S = 72;
  const PAL = {"K":"#211820","r0":"#7a1922","r1":"#c42934","r2":"#f25050","r3":"#ff968f","w0":"#b8c4d4","w1":"#f0f5fa","W":"#ffffff","b0":"#1f4e8c","b1":"#4aa8e0","b2":"#a6edff","m0":"#6e4e18","m1":"#d9aa43"};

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
    const bob = Math.round(Math.sin(t * Math.PI / 6) * 2.0);
    const tilt = Math.sin(t * Math.PI / 6 - 0.8) * 0.05;
    const cx = 37, cy = 40 + bob;
    const P = (x, y) => rot(x, y, cx, cy, tilt);

    // Cute retro white & blue rounded tinplate cabin roof on deck
    poly([P(28, 34), P(44, 34), P(47, 42), P(26, 42)], (x, y) => y < 38 + bob ? C.w1 : C.w0);
    rrect(31, 36 + bob, 6, 4, 1.0, C.b1);
    rrect(40, 36 + bob, 5, 4, 1.0, C.b1);
    // Tiny tin chimney stack puffing subtle warm heat shimmer
    rrect(36, 23 + bob, 5, 11, 1.0, (x, y, u) => u < 0.4 ? C.r3 : C.r1);
    rrect(35, 22 + bob, 7, 3, 0.8, C.m1);

    // Pointed red-and-white striped tinplate hull
    poly([P(16, 42), P(61, 40), P(55, 51), P(20, 51)], (x, y) => {
      if (y > 46 + bob) return C.r0;
      if (y > 44 + bob) return C.w1;
      return x > 48 ? C.r2 : C.r1;
    });
    line(...P(18, 42), ...P(60, 40), C.r3, 0);

    // Twin brass exhaust pop-pop tubes sticking off stern (left side)
    capsule(...P(19, 46), ...P(13, 47), 1.4, C.m1);

    // Lively blue water wave crest hugging keel
    for (let x = 14; x <= 60; x++) {
      const wy = 51 + Math.sin(x * 0.4 - t * 0.8) * 1.4;
      rpx(x, wy, (x + t) % 5 === 0 ? C.W : C.b1);
      rpx(x, wy + 1, C.b0);
    }

    outline(C.K);

    // Popping white exhaust bubbles trailing briskly behind stern!
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 8) % 24) / 24;
      const bx = 13 - p * 4;
      const by = 46 - p * 12 + Math.sin(p * 6) * 2;
      const rr = p < 0.4 ? 2.4 : 1.7;
      if (p < 0.88) {
        ellipse(bx, by, rr, rr, (x, y, u, v) => u + v < 0 ? C.W : C.b2);
      }
    }

    return flush();
  };
})();
return tin_pop_boat_toy_16bit;
},
function(){
const climbing_chalk_ball_16bit = (() => {
  // 白いチョーク玉と網袋  12fps
  const S = 72;
  const PAL = {"K":"#262129","w0":"#a8b0bf","w1":"#d9dfe8","w2":"#f5f7fa","W":"#ffffff","b0":"#1f4482","b1":"#3b82d4","b2":"#7dc9ff"};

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
    const bounce = Math.round(Math.abs(Math.sin(t * Math.PI / 18)) * 7);
    const sq = bounce === 0 ? 1.5 : 0;
    const cy = 41 - bounce;

    // Fine chalk powder clouds billowing symmetrically whenever ball bounces low!
    const puffPhase = (t % 18) / 18;
    for (let i = 0; i < 8; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const ph = ((t + i * 4) % 18) / 18;
      const px0 = 36 + side * (16 + ph * 10);
      const py0 = 44 - ph * 16 + (i % 3) * 3;
      const r = (1 - ph * 0.65) * 4.2;
      if (r > 1.2) {
        ellipse(px0, py0, r, r * 0.88, (x, y, u, v) => u + v < 0.2 ? C.W : C.w1);
      }
    }

    // Blue drawstring cord knot & gathered mesh top lip
    ellipse(36, cy - 16, 4.5, 4.0, C.w1);
    bez([36, cy - 13], [44, cy - 18], [50, cy - 12], 1.1, C.b1, 12);
    bez([36, cy - 13], [28, cy - 19], [23, cy - 11], 1.1, C.b1, 12);
    rrect(33, cy - 15, 6, 3.5, 1.2, C.b2);

    // Plump round white chalk ball wrapped in crisp cross-hatch mesh net!
    ellipse(36, cy, 15.5 + sq, 14.5 - sq, (x, y, u, v, d) => {
      const mesh1 = ((x + y) % 5 === 0);
      const mesh2 = ((x - y + 80) % 5 === 0);
      if ((mesh1 || mesh2) && d < 0.96) return v > 0.3 ? C.w0 : C.w1;
      return pick([C.w0, C.w1, C.w2, C.W], 0.72 - u * 0.25 - v * 0.32, x, y, 0.08);
    });

    outline(C.K);

    // Crisp floating chalk specks
    if (puffPhase > 0.1 && puffPhase < 0.75) {
      rpx(18 - puffPhase * 4, 30, C.W);
      rpx(54 + puffPhase * 4, 28, C.W);
    }

    return flush();
  };
})();
return climbing_chalk_ball_16bit;
},
function(){
const porcelain_crane_rest_16bit = (() => {
  // 白磁の折り鶴かざり  12fps
  const S = 72;
  const PAL = {"K":"#232838","w0":"#a9b8cf","w1":"#d8e3f0","w2":"#f2f7fc","W":"#ffffff","b0":"#4a7ea8","b1":"#86c1e6","b2":"#c7ecff"};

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
    const sheenX = ((t / 48) * 66) + 4;

    // Back wing sweeping gracefully upward-left
    poly([[32, 36], [19, 17], [38, 28], [41, 38]], (x, y) => {
      if (y < 24) return C.b1;
      if (Math.abs(x - sheenX) < 3) return C.W;
      return C.w1;
    });
    // Graceful slender folded crane tail pointing lower-left
    poly([[30, 42], [10, 48], [26, 49], [36, 44]], (x, y) => x < 17 ? C.b1 : C.w0);

    // Sculpted faceted glossy white porcelain diamond body
    poly([[26, 44], [36, 33], [48, 42], [36, 52]], (x, y) => {
      if (Math.abs(x - sheenX) < 3.2) return C.W;
      return (x + y < 78) ? C.w2 : C.w0;
    });
    // Raised elegant porcelain neck & sharp tucked beak on right
    poly([[44, 41], [54, 19], [57, 21], [48, 44]], (x, y) => x < 51 ? C.w2 : C.w0);
    poly([[54, 19], [62, 23], [55, 25]], (x, y) => y < 22 ? C.b2 : C.b0);

    // Foreground folded wing sweeping broadly across side with celadon-blue rim glaze!
    poly([[30, 38], [22, 24], [46, 33], [42, 46]], (x, y) => {
      if (Math.abs(x - sheenX) < 2.8) return C.W;
      if (y < 29 || x < 26) return C.b2;
      if (y > 41) return C.w0;
      return C.w2;
    });
    // Soft celadon crease highlight lines
    line(24, 26, 42, 34, C.b0, 0);
    line(30, 38, 46, 33, C.W, 0);

    outline(C.K);

    // Crisp traveling glaze sparkle along wing edge
    const sp = Math.sin(t * Math.PI / 12);
    if (sp > 0.35) sparkle(22, 22, sp > 0.7 ? 3 : 2, C.W, C.b2);
    if (sp < -0.35) sparkle(55, 19, 2, C.W, C.b2);

    return flush();
  };
})();
return porcelain_crane_rest_16bit;
},
function(){
const bamboo_slit_drum_16bit = (() => {
  // 竹の切り込みスリット太鼓  12fps
  const S = 72;
  const PAL = {"K":"#1a241c","b0":"#1f472c","b1":"#357840","b2":"#5cb354","b3":"#9ee073","b4":"#d9ffab","w0":"#6e4220","w1":"#b8763a","w2":"#ebb56c","c0":"#5cf280","W":"#ffffff"};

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
    const hit = t < 5 ? 1 : t < 12 ? 0.5 : 0;

    // Thick green bamboo cylinder body angled horizontally with carved H-slit!
    capsule(15, 42, 55, 36, 11.5, (x, y, u, nd, dx, dy) => {
      // Bamboo node ring ridge near each end
      if (Math.abs(u - 0.14) < 0.04 || Math.abs(u - 0.86) < 0.04) return C.b0;
      const lit = 0.58 - dy * 0.48 + (Math.sin(u * 12) * 0.05);
      return pick([C.b0, C.b1, C.b2, C.b3, C.b4], lit, x, y, 0.14);
    });
    // Bamboo hollow end cap on right
    ellipse(56, 36, 5.2, 11.0, (x, y, u, v, d) => d < 0.65 ? C.b0 : C.b2);
    // Crisp carved H-shaped slit sound opening across top face!
    line(25, 33, 27, 42, C.K, 0.9);
    line(43, 30, 45, 39, C.K, 0.9);
    line(26, 37, 44, 34, C.K, 1.0);

    // Small resting bamboo notch base feet
    rrect(22, 51, 8, 5, 1.2, C.w0);
    rrect(42, 48, 8, 5, 1.2, C.w0);

    // Wooden mallet hovering & tapping briskly down onto slit center!
    const mAng = -0.35 + (hit > 0.6 ? 0.35 : hit > 0 ? 0.12 : -0.15);
    const piv = [58, 18];
    const head = rot(36, 26, piv[0], piv[1], mAng);
    capsule(piv[0], piv[1], head[0], head[1], 1.6, C.w1);
    ellipse(head[0], head[1], 4.2, 3.8, (x, y, u, v) => u + v < -0.2 ? C.w2 : C.w0);

    outline(C.K);

    // Vibrant spring-green sound ripple rings pulsing outward on strike!
    if (t < 18) {
      const p = t / 18;
      ring(35, 35, 10 + p * 11, 6 + p * 8, 0.7, p < 0.45 ? C.W : C.c0, Math.PI * 1.1, Math.PI * 1.9);
      ring(35, 35, 10 + p * 11, 6 + p * 8, 0.6, C.b3, Math.PI * 0.15, Math.PI * 0.85);
    }

    return flush();
  };
})();
return bamboo_slit_drum_16bit;
}
]);
