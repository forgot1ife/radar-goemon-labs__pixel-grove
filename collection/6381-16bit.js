window.pixelBatch("6381-16bit",[
function(){
const enamel_coffee_pot_16bit = (() => {
  // 青いホーローの細口ポット  12fps
  const S = 72;
  const PAL = {"K":"#1a1829","n0":"#102042","n1":"#1c3a75","n2":"#2c5fb0","n3":"#4f91e0","n4":"#9cd2ff","m0":"#5b667d","m1":"#9aa8bf","m2":"#dce6f5","r0":"#1a1d24","s0":"#c7dce8","s1":"#f0faff","W":"#ffffff"};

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

    // Arched rear handle (left side)
    bez([25, 30], [7, 29], [16, 49], 2.9, (x, y, u, nd, dx, dy) =>
      nd > 0.65 ? C.n0 : dx + dy < -0.2 ? C.n3 : C.n1
    , 24);
    bez([25, 30], [9, 31], [17, 48], 0.9, C.n2, 18);

    // Slender gooseneck pouring spout (right side)
    bez([44, 48], [55, 44], [58, 28], (u) => 3.5 - u * 1.4, (x, y, u, nd, dx, dy) =>
      dx + dy < -0.2 ? C.n3 : dx + dy > 0.4 ? C.n0 : C.n2
    , 28);
    // Flared pouring lip at tip
    ellipse(59.5, 27.5, 2.8, 1.8, (x, y, u, v) => v < 0 ? C.n4 : C.n0);

    // Main tapered enamel pot body
    for (let y = 26; y <= 58; y++) {
      const v = (y - 26) / 32;
      const hw = 11.5 + v * 6.5;
      const curve = Math.sin(v * Math.PI) * 1.8;
      const rx = hw + curve;
      for (let x = Math.floor(33 - rx); x <= Math.ceil(33 + rx); x++) {
        const u = (x - 33) / rx;
        if (Math.abs(u) > 1) continue;
        if (v > 0.92) px(x, y, C.n0);
        else if (u < -0.45 && u > -0.68 && v > 0.08 && v < 0.88) px(x, y, v < 0.35 ? C.W : C.n4);
        else if (u < -0.15) px(x, y, C.n3);
        else if (u < 0.38) px(x, y, C.n2);
        else if (u < 0.72) px(x, y, C.n1);
        else px(x, y, C.n0);
      }
    }
    // Lower rolled enamel foot rim
    ellipse(33, 58, 18.2, 2.5, (x, y, u, v) => v < 0 ? C.n1 : C.n0);
    line(18, 57, 48, 57, C.r0, 0);

    // Top dark rolled enamel rim band
    ellipse(33, 27, 13.5, 3.2, (x, y, u, v) => v < -0.2 ? C.m1 : C.r0);

    // Domed navy lid
    ellipse(33, 25, 11.8, 5.2, (x, y, u, v) => {
      if (v > 0.35) return 0;
      if (u < -0.2 && v < 0.0) return C.n4;
      return u < 0.25 ? C.n3 : u < 0.6 ? C.n2 : C.n0;
    });

    // Shiny round metal lid knob with glinting sparkle
    ellipse(33, 18.5, 3.3, 2.9, (x, y, u, v) => u + v < -0.35 ? C.W : u + v < 0.25 ? C.m2 : C.m0);
    px(33, 21, C.m0);

    outline(C.K);

    // Crisp glint on metal knob (cycles gently)
    const gl = Math.sin(t * Math.PI / 12);
    if (gl > 0.45) sparkle(31, 17, gl > 0.8 ? 3 : 2, C.W, C.n4);

    // Delicate white steam wisps drifting smoothly upward from spout tip
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24) % 48) / 48;
      const sx = 60 + Math.sin(p * Math.PI * 2 + k) * 2.5 - p * 2;
      const sy = 24 - p * 14;
      const rr = p < 0.25 ? 2.0 : p < 0.7 ? 2.8 - p : 1.4;
      if (p < 0.90) {
        ellipse(sx, sy, rr, rr * 0.9, (x, y, u, v) => u + v < 0 ? C.W : C.s0);
      }
    }

    return flush();
  };
})();
return enamel_coffee_pot_16bit;
},
function(){
const electric_spark_chain_16bit = (() => {
  // 連なる蒼い電撃の弧  12fps
  const S = 72;
  const PAL = {"K":"#14172b","b0":"#19358a","b1":"#2366e0","b2":"#3db8ff","b3":"#9aeaff","W":"#ffffff"};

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
    const p1 = [21, 45], p2 = [51, 27];

    // Pulsing energy node glow rings
    const g1 = 1 + Math.sin(t * Math.PI / 6) * 0.14;
    ellipse(p1[0], p1[1], 7.8 * g1, 7.8 * g1, (x, y, u, v, d) =>
      d < 0.35 ? C.W : d < 0.62 ? C.b3 : d < 0.84 ? C.b2 : C.b1
    );
    ellipse(p2[0], p2[1], 7.8 * (2 - g1), 7.8 * (2 - g1), (x, y, u, v, d) =>
      d < 0.35 ? C.W : d < 0.62 ? C.b3 : d < 0.84 ? C.b2 : C.b1
    );

    // Build deterministic jagged lightning chain between the two nodes
    function bolt(a, b, seed, w, colOuter, colInner) {
      const segs = 6;
      let lx = a[0], ly = a[1];
      for (let i = 1; i <= segs; i++) {
        const u = i / segs;
        let nx = a[0] + (b[0] - a[0]) * u;
        let ny = a[1] + (b[1] - a[1]) * u;
        if (i < segs) {
          const j1 = Math.sin(i * 3.7 + seed * 1.9 + t * 1.35) * 6.5;
          const j2 = Math.cos(i * 2.9 + seed * 2.3 + t * 1.65) * 6.0;
          nx += j1 * 0.45;
          ny += j2;
        }
        line(lx, ly, nx, ny, colOuter, w);
        if (colInner) line(lx, ly, nx, ny, colInner, Math.max(0, w - 1));
        lx = nx; ly = ny;
      }
    }

    // Thick blue aura bolt + crisp electric cyan secondary arc + pure white core
    bolt(p1, p2, 1, 2.2, C.b1, 0);
    bolt(p1, p2, 4, 1.0, C.b2, 0);
    bolt(p1, p2, 1, 1.0, C.b3, C.W);
    const mid = [36 + Math.sin(t * 1.1) * 3, 36 + Math.cos(t * 1.5) * 3];
    bolt(mid, [42 + Math.sin(t) * 4, 49], 7, 0.7, C.b2, C.W);
    bolt(mid, [29 + Math.cos(t) * 4, 21], 11, 0.6, C.b3, 0);

    // Bright node cores stamped crisp on top
    sparkle(p1[0], p1[1], 4, C.W, C.b3);
    sparkle(p2[0], p2[1], 4, C.W, C.b3);

    outline(C.K);

    // Popping crackling spark particles snapping outward (un-outlined so arc stays bright & crisp)
    for (let i = 0; i < 6; i++) {
      const ph = ((t * 2 + i * 5) % 16) / 16;
      const base = i % 2 === 0 ? p1 : p2;
      const a = (i * 1.15) + Math.floor(t / 3) * 0.6;
      const dist = 6 + ph * 6.5;
      const sx = base[0] + Math.cos(a) * dist;
      const sy = base[1] + Math.sin(a) * dist;
      if (sx > 8 && sx < 64 && sy > 8 && sy < 64 && ph < 0.85) {
        sparkle(sx, sy, ph < 0.35 ? 2 : 1, C.W, C.b2);
      }
    }

    return flush();
  };
})();
return electric_spark_chain_16bit;
},
function(){
const wooden_ore_cart_lamp_16bit = (() => {
  // ランタン付き鉱山トロッコ  12fps
  const S = 72;
  const PAL = {"K":"#21181e","w0":"#4a291a","w1":"#754228","w2":"#a8643a","w3":"#d18e58","i0":"#2d3140","i1":"#4c546b","i2":"#7a86a3","i3":"#b9c6de","g0":"#9e6214","g1":"#e09d1f","g2":"#ffd447","g3":"#fff59c","l0":"#ff962e","W":"#ffffff"};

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
    const bump = [0, 0, 1, 0, -1, 0, 0, 1, 0, -1, 0, 0][t % 12];
    const cy = bump;

    // Heaped gleaming golden ore rocks overflowing inside cart with crisp seams
    const ores = [
      [25, 29 + cy, 6.2, 5.2], [35, 24 + cy, 7.2, 6.2], [44, 29 + cy, 5.8, 4.8],
      [19, 32 + cy, 4.8, 4.0], [31, 32 + cy, 6.5, 4.8], [40, 31 + cy, 5.2, 4.2]
    ];
    ores.forEach(([ox, oy, rx, ry], idx) => {
      poly([[ox - rx, oy + 2], [ox - rx * 0.4, oy - ry], [ox + rx * 0.5, oy - ry * 0.7], [ox + rx, oy + 2]], (x, y) => {
        const lit = (ox - x) * 0.08 + (oy - y) * 0.14 + (idx % 2) * 0.1;
        return pick([C.g0, C.g1, C.g2, C.g3], 0.52 + lit, x, y, 0.12);
      });
      line(ox - rx * 0.4, oy - ry, ox + rx * 0.5, oy - ry * 0.7, C.g3, 0);
      line(ox - rx, oy + 2, ox - rx * 0.4, oy - ry, C.g0, 0);
    });

    // Slatted wooden trapezoidal mining cart tub
    const tub = [[11, 32 + cy], [52, 32 + cy], [48, 52 + cy], [15, 52 + cy]];
    poly(tub, (x, y) => {
      const plank = (y - cy) % 5 === 0;
      if (plank) return C.w0;
      const u = (x - 11) / 41;
      const lit = 0.62 - u * 0.28 - ((y - 32 - cy) / 20) * 0.22;
      return pick([C.w0, C.w1, C.w2, C.w3], lit, x, y, 0.22);
    });
    // Heavy dark iron corner straps & rim lip
    rrect(10, 31 + cy, 44, 3, 0.8, (x, y, u) => u < 0.5 ? C.i2 : C.i1);
    rrect(15, 34 + cy, 3, 18, 0.3, C.i1);
    rrect(44, 34 + cy, 3, 18, 0.3, C.i1);
    rrect(29, 34 + cy, 3, 18, 0.3, C.i0);
    // Iron rivets
    for (let ry = 36; ry <= 48; ry += 6) {
      px(16, ry + cy, C.i3); px(45, ry + cy, C.i3); px(30, ry + cy, C.i2);
    }

    // Iron undercarriage rail beam
    rrect(14, 51 + cy, 36, 4, 0.8, (x, y) => y < 53 + cy ? C.i2 : C.i0);

    // Front brass lantern bracket sticking out right
    line(50, 35 + cy, 58, 35 + cy, C.i1, 0.8);
    line(58, 35 + cy, 58, 40 + cy, C.i2, 0.6);
    const lGlow = Math.sin(t * Math.PI / 6) * 0.5 + 0.5;
    const ly = 45 + cy + (t % 12 < 6 ? 0 : 1);
    // Lantern roof & base
    poly([[54, ly - 5], [58, ly - 8], [62, ly - 5]], C.g0);
    rrect(55, ly + 4, 6, 2.5, 0.4, C.g0);
    // Warm glowing glass cylinder
    rrect(55, ly - 4, 6, 8, 1.0, (x, y, u, v) =>
      (u > 0.2 && u < 0.8 && v > 0.2 && v < 0.8) ? (lGlow > 0.5 ? C.W : C.g3) : C.l0
    );

    // Two rotating iron spoked wheels below cart
    const ang = (t / 24) * Math.PI * 2;
    [22, 41].forEach(wx => {
      const wy = 55;
      ellipse(wx, wy, 7.2, 7.2, (x, y, u, v, d) => d > 0.7 ? (u + v < 0 ? C.i2 : C.i0) : C.i0);
      ellipse(wx, wy, 4.8, 4.8, C.i1);
      for (let k = 0; k < 4; k++) {
        const a = ang + k * (Math.PI / 2);
        line(wx, wy, wx + Math.cos(a) * 5.2, wy + Math.sin(a) * 5.2, C.i3, 0);
      }
      ellipse(wx, wy, 2.0, 2.0, C.i3);
    });

    outline(C.K);

    // Crisp glints on gold ore & lantern flicker spark
    if (t % 16 < 8) sparkle(35, 21 + cy, 3, C.W, C.g3);
    if (lGlow > 0.7) sparkle(58, ly - 1, 2, C.W, C.g3);

    return flush();
  };
})();
return wooden_ore_cart_lamp_16bit;
},
function(){
const shield_charge_orb_16bit = (() => {
  // 青い盾エネルギー玉  12fps
  const S = 72;
  const PAL = {"K":"#181929","s0":"#49536b","s1":"#7e8da8","s2":"#bccbe0","s3":"#f2f7ff","g0":"#0b1838","g1":"#163366","b0":"#1240a8","b1":"#1c77eb","b2":"#42bfff","b3":"#9ee8ff","W":"#ffffff"};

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
    const fill = 0.22 + 0.68 * (0.5 + 0.5 * Math.sin((t / 48) * Math.PI * 2 + 0.6));
    const cx = 36, cy = 36;

    // Ornate silver bezel outer ring with side notches
    ellipse(cx, cy, 24.5, 24.5, (x, y, u, v, d) => {
      if (d < 0.79) return C.g0;
      const lit = 0.52 - u * 0.35 - v * 0.35;
      return pick([C.s0, C.s1, C.s2, C.s3], lit, x, y, 0.2);
    });
    // Silver mounting cardinal clasps / rivets
    [[36, 13], [36, 59], [13, 36], [59, 36]].forEach(([rx, ry]) => {
      ellipse(rx, ry, 3.6, 3.6, (x, y, u, v) => u + v < -0.25 ? C.s3 : u + v < 0.35 ? C.s1 : C.s0);
      px(rx, ry, C.s3);
    });

    // Dark recessed interior glass + rising wavy blue energy liquid
    const orbR = 18.8;
    const waterY = cy + orbR - fill * (orbR * 2);
    ellipse(cx, cy, orbR, orbR, (x, y, u, v, d) => {
      const wave = Math.sin((x - cx) * 0.28 + t * 0.38) * 2.2;
      const surface = waterY + wave;
      if (y < surface) {
        return d < 0.85 ? (u < -0.25 && v < -0.2 ? C.g1 : C.g0) : C.g0;
      }
      const depth = (y - surface) / (orbR * 2);
      if (y - surface < 2.2) return C.b3;
      const swirl = Math.sin((x + y * 0.5) * 0.3 - t * 0.25) * 0.14;
      const lit = 0.8 - depth * 0.65 + swirl;
      return pick([C.b0, C.b1, C.b2, C.b3], lit, x, y, 0.22);
    });

    // Rising tiny energy bubbles inside liquid
    for (let i = 0; i < 6; i++) {
      const bx = cx + Math.sin(i * 2.3 + t * 0.12) * 11;
      const by = cy + 16 - ((t * 1.1 + i * 7) % 30);
      if (by > waterY + 2 && Math.hypot(bx - cx, by - cy) < orbR - 2) {
        rpx(bx, by, C.W);
      }
    }

    // Crisp glowing white shield emblem emerging when charge nears peak
    if (fill > 0.55) {
      const showBig = fill > 0.78;
      const shPts = showBig
        ? [[36, 25], [46, 28], [45, 39], [36, 48], [27, 39], [26, 28]]
        : [[36, 28], [43, 30], [42, 38], [36, 44], [30, 38], [29, 30]];
      poly(shPts, (x, y) => {
        if (x === 36) return C.W;
        return x < 36 ? C.W : C.b3;
      });
      if (showBig) {
        poly([[36, 29], [42, 31], [41, 38], [36, 44], [31, 38], [30, 31]], (x, y) => x < 36 ? C.b2 : C.b1);
        line(36, 28, 36, 44, C.W, 0);
        line(30, 35, 42, 35, C.W, 0);
      }
    }

    // Crisp upper-left glass specular crescent
    ring(cx, cy, 15, 15, 0.7, C.W, Math.PI * 1.12, Math.PI * 1.42);
    px(23, 27, C.b3);

    outline(C.K);

    // Sparkles at full charge peak
    if (fill > 0.80) {
      sparkle(22, 18, 3, C.W, C.b3);
      sparkle(51, 20, 2, C.W, C.b2);
    }

    return flush();
  };
})();
return shield_charge_orb_16bit;
},
function(){
const brass_dome_observatory_16bit = (() => {
  // 真鍮ドームの小さな天文小屋  12fps
  const S = 72;
  const PAL = {"K":"#211924","s0":"#5e5a63","s1":"#8b8791","s2":"#bab6bf","s3":"#e8e4ec","b0":"#4a3a22","b1":"#7d6338","b2":"#b8944f","b3":"#e8cb76","b4":"#fff0ad","v0":"#2d574c","v1":"#498574","v2":"#75b5a2","d0":"#4a291a","d1":"#7d4a2e","y0":"#f5be41","y1":"#fff4a8","W":"#ffffff"};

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
    const pan = Math.round(Math.sin(t * Math.PI / 24) * 2.5);

    // Sturdy stone circular base foundation
    rrect(15, 53, 42, 7, 2.0, (x, y, u, v) => v < 0.3 ? C.s2 : u > 0.65 ? C.s0 : C.s1);
    // Stone cottage cylindrical wall with masonry blocks
    rrect(18, 32, 36, 23, 1.5, (x, y, u, v) => {
      const row = Math.floor((y - 32) / 5);
      const brickEdge = ((y - 32) % 5 === 0) || ((x + row * 4) % 9 === 0);
      if (brickEdge) return C.s0;
      const lit = 0.62 - u * 0.35 + ((row + Math.floor(x / 9)) % 2 === 0 ? 0.08 : -0.05);
      return pick([C.s0, C.s1, C.s2, C.s3], lit, x, y, 0.14);
    });
    // Arched cozy wooden door & warm glowing brass knob
    rrect(31, 41, 10, 14, 4.5, (x, y, u) => (u > 0.45 && u < 0.55) ? C.d0 : u < 0.4 ? C.d1 : C.d0);
    px(38, 48, C.b3);
    // Warm lit tiny side wall slits
    rrect(22, 39, 4, 6, 1.5, (x, y) => y < 42 ? C.y1 : C.y0);
    rrect(46, 39, 4, 6, 1.5, (x, y) => y < 42 ? C.y1 : C.y0);

    // Brass-bronze cornice ring below dome
    rrect(15, 29, 42, 5, 1.5, (x, y, u, v) => v < 0.35 ? C.b3 : u > 0.7 ? C.b0 : C.b2);

    // Rotating hemispherical antique brass/verdigris observatory dome
    for (let y = 11; y <= 29; y++) {
      const v = (29 - y) / 18;
      const rx = 20 * Math.sqrt(Math.max(0, 1 - v * v * 0.96));
      for (let x = Math.floor(36 - rx); x <= Math.ceil(36 + rx); x++) {
        const u = (x - 36) / Math.max(1, rx);
        // Subtle meridian panel ribs moving slightly with dome rotation
        const rib = Math.abs(Math.sin((u + pan * 0.05) * Math.PI * 2.2)) < 0.12;
        if (rib) { px(x, y, C.b0); continue; }
        // Subtle verdigris patina patches near top rim
        const lit = 0.65 - u * 0.38 + v * 0.25;
        if (v > 0.52 && (x + y) % 5 === 0) px(x, y, C.v1);
        else px(x, y, pick([C.b0, C.b1, C.b2, C.b3, C.b4], lit, x, y, 0.2));
      }
    }
    // Dark recessed dome shutter slit (rotates subtly left/right!)
    const slX = 39 + pan;
    rrect(slX - 3, 12, 7, 17, 2.5, (x, y) => C.K);
    // Tiny gleaming brass telescope barrel peeking upward out of slit
    capsule(slX, 20, slX + 6 + Math.sign(pan) * 1, 13, 2.2, (x, y, u, nd, dx, dy) =>
      dx + dy < -0.2 ? C.b4 : dx + dy > 0.4 ? C.b0 : C.b2
    );
    ellipse(slX + 6 + Math.sign(pan) * 1, 13, 2.2, 1.8, C.v2);

    // Little round finial spire on top left of dome
    line(36, 11, 36, 8, C.b3, 0);
    px(36, 7, C.b4);

    outline(C.K);

    // Twinkling little starlight dots above observatory dome
    const tw = Math.sin(t * Math.PI / 12);
    sparkle(20, 14, tw > 0.4 ? 3 : 1, C.W, C.b4);
    sparkle(56, 17, tw < -0.2 ? 3 : 1, C.W, C.y1);
    if (t % 24 < 12) px(28, 7, C.y1);
    if (t % 18 > 8) px(52, 8, C.W);

    return flush();
  };
})();
return brass_dome_observatory_16bit;
},
function(){
const feather_throwing_dart_16bit = (() => {
  // 羽根飾りの軽量投げ矢  12fps
  const S = 72;
  const PAL = {"K":"#211624","s0":"#4a5670","s1":"#8695b3","s2":"#cbd7eb","s3":"#ffffff","b0":"#6e4a18","b1":"#bf8b2e","b2":"#f5ce5b","r0":"#6e1923","r1":"#b52432","r2":"#eb494f","r3":"#ff8a80","c0":"#ccefff"};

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
    const wob = Math.sin(t * Math.PI / 6) * 0.03;
    const spinPhase = (t / 24) * Math.PI * 2;
    const cx = 36, cy = 36;
    const P = (x, y) => rot(x, y, cx, cy, wob);

    // Dynamic diagonal orientation: sharp silver tip lower-left, 3 red feathers upper-right
    // Feather vane width breathes sinusoidally to convey axial spinning!
    const f1w = 6.2 * Math.abs(Math.cos(spinPhase)) + 2.0;
    const f2w = 6.2 * Math.abs(Math.cos(spinPhase + 2.09)) + 2.0;
    const f3w = 6.2 * Math.abs(Math.cos(spinPhase + 4.19)) + 2.0;

    // Back feather vane
    poly([P(41, 29), P(53 - f2w * 0.3, 14 - f2w * 0.3), P(61, 13), P(48, 28)], (x, y) =>
      (x + y) % 4 === 0 ? C.r0 : C.r1
    );
    // Upper-left feather vane
    poly([P(39, 27), P(46 - f1w, 17 - f1w * 0.7), P(54 - f1w * 0.5, 11 - f1w * 0.3), P(47, 22)], (x, y) =>
      (x + y < 65) ? C.r3 : C.r2
    );
    // Lower-right feather vane
    poly([P(43, 33), P(54 + f3w * 0.4, 29 + f3w * 0.5), P(62 + f3w * 0.2, 20 + f3w * 0.3), P(50, 26)], (x, y) =>
      (y < 29) ? C.r2 : C.r0
    );

    // Slender golden-brass shaft connecting tip to fletching
    const sh0 = P(24, 48), sh1 = P(56, 16);
    capsule(sh0[0], sh0[1], sh1[0], sh1[1], 2.0, (x, y, u, nd, dx, dy) =>
      dx + dy < -0.25 ? C.b2 : dx + dy > 0.35 ? C.b0 : C.b1
    );
    // Dark grip knurl rings near barrel
    [0.24, 0.36, 0.48].forEach(u => {
      const rx = sh0[0] + (sh1[0] - sh0[0]) * u;
      const ry = sh0[1] + (sh1[1] - sh0[1]) * u;
      line(rx - 2, ry - 2, rx + 2, ry + 2, C.K, 0);
    });
    // Silver collar ferrule
    const cPos = P(25, 47);
    capsule(cPos[0] - 2, cPos[1] + 2, cPos[0] + 2, cPos[1] - 2, 2.4, (x, y, u, nd, dx, dy) =>
      dx + dy < 0 ? C.s3 : C.s0
    );

    // Razor-sharp faceted silver spearhead tip (lower-left)
    const tip = P(12, 60), sL = P(19, 46), sR = P(26, 53);
    poly([tip, sL, P(24, 48)], C.s3);
    poly([tip, P(24, 48), sR], C.s1);
    line(tip[0], tip[1], P(24, 48)[0], P(24, 48)[1], C.s3, 0);

    // Tiny white feather shaft quill stripe
    line(...P(44, 28), ...P(57, 15), C.r3, 0);

    outline(C.K);

    // Crisp white speed/motion lines streaking along flight axis
    const shift = (t * 2) % 12;
    line(22 + shift, 19 - shift * 0.5, 31 + shift, 10 - shift * 0.5, C.s3, 0);
    line(36 + shift * 0.6, 54 - shift * 0.6, 47 + shift * 0.6, 43 - shift * 0.6, C.c0, 0);
    if (t % 8 < 4) sparkle(15, 57, 3, C.s3, C.c0);

    return flush();
  };
})();
return feather_throwing_dart_16bit;
},
function(){
const glowing_firefly_moss_16bit = (() => {
  // 夜に光る苔の丸い石  12fps
  const S = 72;
  const PAL = {"K":"#141722","r0":"#1f2333","r1":"#31374d","r2":"#4d5573","r3":"#737d9e","m0":"#18472e","m1":"#2b7a3d","m2":"#5cb844","m3":"#a6ed55","m4":"#e2ff99","g0":"#ffa91c","g1":"#ffe663","W":"#fffee0"};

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

    // Smooth dark rounded river stone resting gently
    ellipse(36, 44, 22, 16, (x, y, u, v, d) => {
      if (v > 0.72) return C.r0;
      const lit = 0.55 - u * 0.25 - v * 0.45;
      return pick([C.r0, C.r1, C.r2, C.r3], lit, x, y, 0.22);
    });
    // Subtle dark-stone bevel contour marks
    line(20, 49, 28, 52, C.r0, 0);
    ellipse(47, 46, 3.2, 2.0, C.r2);

    // Lush velvet lime-green moss cap draped organically across top & side
    const tufts = [
      [36, 31, 14, 7.5], [24, 34, 9, 6.5], [47, 34, 9.5, 6.2],
      [19, 39, 5.5, 5.2], [53, 39, 5.2, 4.8], [30, 38, 7.5, 4.8],
      [41, 38, 7.0, 5.0]
    ];
    tufts.forEach(([tx, ty, rx, ry], idx) => {
      ellipse(tx, ty, rx, ry, (x, y, u, v, d) => {
        const pulse = Math.sin(t * Math.PI / 24 + idx * 0.9) * 0.08;
        const lit = 0.62 - v * 0.42 - u * 0.14 + pulse;
        if (d > 0.85 && v > 0.2) return C.m0;
        return pick([C.m0, C.m1, C.m2, C.m3, C.m4], lit, x, y, 0.28);
      });
    });
    // Cute tiny glowing moss buds / spore stalks
    [[26, 28], [35, 25], [44, 29], [39, 34], [22, 35]].forEach(([bx, by], idx) => {
      const glow = Math.sin(t * Math.PI / 16 + idx * 1.4);
      line(bx, by + 2, bx, by, C.m1, 0);
      px(bx, by - 1, glow > 0.35 ? C.W : glow > -0.2 ? C.g1 : C.m4);
    });

    outline(C.K);

    // Softly rising golden firefly light motes
    for (let i = 0; i < 6; i++) {
      const ph = ((t + i * 8) % 48) / 48;
      const fx = 18 + ((i * 11) % 38) + Math.sin(ph * Math.PI * 2 + i) * 3.5;
      const fy = 30 - ph * 19;
      if (fy > 7) {
        const bright = Math.sin(ph * Math.PI);
        if (bright > 0.72) sparkle(fx, fy, 2, C.W, C.g1);
        else if (bright > 0.35) {
          rpx(fx, fy, C.g1); rpx(fx + 1, fy, C.g0);
        } else rpx(fx, fy, C.g0);
      }
    }

    return flush();
  };
})();
return glowing_firefly_moss_16bit;
},
function(){
const brass_pipe_cutter_16bit = (() => {
  // 金属管を切る真鍮カッター  12fps
  const S = 72;
  const PAL = {"K":"#24181f","b0":"#5e3f18","b1":"#9e7028","b2":"#d9ab43","b3":"#ffe17a","r0":"#6e1922","r1":"#b82834","r2":"#eb494f","r3":"#ff8a82","s0":"#4a566e","s1":"#8697b5","s2":"#cad8ed","s3":"#ffffff","c0":"#783420","c1":"#c76138","c2":"#f29563"};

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
    const rock = Math.sin(t * Math.PI / 18) * 0.16;
    const cx = 36, cy = 36;
    const P = (x, y) => rot(x, y, cx, cy, rock);

    // Small copper pipe stub held inside cutter jaw (prominently protruding so silhouette reads!)
    const p0 = P(31, 10), p1 = P(31, 31);
    capsule(p0[0], p0[1], p1[0], p1[1], 4.4, (x, y, u, nd, dx) =>
      dx < -0.35 ? C.c2 : dx < 0.3 ? C.c1 : C.c0
    );
    ellipse(...p0, 4.4, 1.9, C.K);
    ellipse(...p0, 2.8, 1.1, C.c0);

    // Heavy C-shaped golden-brass cutter body
    const cPts = [
      P(15, 16), P(48, 16), P(50, 25), P(40, 25), P(40, 22),
      P(25, 22), P(25, 36), P(48, 36), P(50, 44), P(15, 44)
    ];
    poly(cPts, (x, y) => {
      const lp = rot(x, y, cx, cy, -rock);
      const lit = 0.65 - (lp[1] - 16) * 0.014 - (lp[0] - 15) * 0.008;
      return pick([C.b0, C.b1, C.b2, C.b3], lit, x, y, 0.14);
    });
    // Left jaw roller wheels
    const r1 = P(24, 25), r2 = P(24, 33);
    ellipse(r1[0], r1[1], 3.1, 3.1, C.s2);
    ellipse(r2[0], r2[1], 3.1, 3.1, C.s1);

    // Steel cutting wheel blade biting into pipe right side
    const wh = P(39, 29);
    ellipse(wh[0], wh[1], 5.8, 5.8, (x, y, u, v, d) =>
      d > 0.70 ? (u + v < 0 ? C.s3 : C.s0) : (u + v < 0 ? C.s2 : C.s1)
    );
    ellipse(wh[0], wh[1], 1.8, 1.8, C.b1);

    // Threaded steel screw spindle descending down
    const sp0 = P(39, 41), sp1 = P(39, 55);
    capsule(sp0[0], sp0[1], sp1[0], sp1[1], 2.9, (x, y, u, nd, dx) => {
      const lp = rot(x, y, cx, cy, -rock);
      return Math.round(lp[1]) % 3 === 0 ? C.s0 : dx < 0 ? C.s3 : C.s1;
    });

    // Chunky crimson-red ergonomic handle knob at bottom
    const h0 = P(24, 57), h1 = P(54, 57);
    capsule(h0[0], h0[1], h1[0], h1[1], 5.0, (x, y, u, nd, dx, dy) =>
      dy < -0.35 ? C.r3 : dy < 0.2 ? C.r2 : dy < 0.65 ? C.r1 : C.r0
    );
    ellipse(h0[0], h0[1], 2.3, 3.5, C.b2);
    ellipse(h1[0], h1[1], 2.3, 3.5, C.b1);

    outline(C.K);

    // Sharp white glint racing across cutting wheel edge
    const gA = (t / 36) * Math.PI * 2;
    const gx = wh[0] + Math.cos(gA) * 5.2, gy = wh[1] + Math.sin(gA) * 5.2;
    if (t % 12 < 7) sparkle(gx, gy, 3, C.s3, C.b3);

    return flush();
  };
})();
return brass_pipe_cutter_16bit;
},
function(){
const paper_lantern_fox_16bit = (() => {
  // 提灯をかぶる子狐妖怪  12fps
  const S = 72;
  const PAL = {"K":"#261829","w0":"#a89fa8","w1":"#d9d3d9","w2":"#f5f1f0","w3":"#ffffff","r0":"#8a2224","r1":"#cc3b31","r2":"#ff7059","p0":"#f59c9c","l0":"#a65c1f","l1":"#e6982e","l2":"#ffd45e","l3":"#fff6c2","b0":"#352e45","b1":"#655c80","c0":"#72d8ff"};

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
    const sway = Math.sin(t * Math.PI / 24) * 2.5;
    const glow = Math.sin(t * Math.PI / 12) * 0.5 + 0.5;
    const blink = (t === 22 || t === 23);

    // Fluffy curling white kitsune tail waving gently behind on left
    bez([29, 51], [11 + sway, 46], [16 + sway * 1.4, 29], (u) => 5.5 + Math.sin(u * Math.PI) * 3.2,
      (x, y, u, nd, dx, dy) => {
        if (u > 0.72) return nd < 0.5 ? C.c0 : C.w3;
        return dx + dy < -0.2 ? C.w3 : dx + dy > 0.35 ? C.w0 : C.w2;
      }, 28);

    // Cute plump seated little white fox body
    ellipse(38, 49, 13.5, 11.5, (x, y, u, v) =>
      pick([C.w0, C.w1, C.w2, C.w3], 0.68 - u * 0.25 - v * 0.35, x, y, 0.16)
    );
    // Tiny front paws tucked neatly forward
    ellipse(34, 58, 3.8, 2.8, C.w2);
    ellipse(43, 58, 3.8, 2.8, C.w1);
    // Red ribbon collar & cute small brass charm
    capsule(30, 44, 46, 44, 1.8, C.r1);
    ellipse(38, 46, 2.0, 2.0, C.l2);

    // Cute rounded kitsune head
    ellipse(38, 37, 11.5, 9.5, (x, y, u, v) =>
      pick([C.w0, C.w1, C.w2, C.w3], 0.72 - u * 0.18 - v * 0.28, x, y, 0.12)
    );
    // Pointed white fox ears peeking out to the left & right below lantern
    poly([[26, 33], [22, 22], [32, 29]], (x, y) => x < 26 ? C.w2 : C.p0);
    poly([[49, 33], [54, 22], [44, 29]], (x, y) => x > 50 ? C.w1 : C.p0);
    line(22, 22, 24, 25, C.r0, 0);
    line(54, 22, 52, 25, C.r0, 0);

    // Face features: bright dark eyes, tiny nose, rosy cheeks
    if (blink) {
      line(32, 37, 35, 37, C.K, 0);
      line(41, 37, 44, 37, C.K, 0);
    } else {
      ellipse(34, 36.5, 1.7, 2.0, C.K); px(33, 36, C.w3);
      ellipse(42, 36.5, 1.7, 2.0, C.K); px(41, 36, C.w3);
    }
    px(38, 39, C.K);
    ellipse(30, 39, 2.0, 1.2, C.p0);
    ellipse(46, 39, 2.0, 1.2, C.p0);

    // Round glowing white paper lantern perched playfully atop head (gently tilts!)
    const lx = 38 + Math.round(sway * 0.3), ly = 20;
    ellipse(lx, ly, 12.2, 9.6, (x, y, u, v, d) => {
      const rib = Math.abs(Math.sin(v * Math.PI * 3.0)) > 0.90;
      if (rib) return C.w0;
      const dist = Math.hypot(u, v + 0.05);
      if (dist < (glow > 0.5 ? 0.52 : 0.38)) return C.l3;
      if (dist < 0.72) return C.l2;
      if (dist < 0.88) return C.w3;
      return C.w1;
    });
    // Lantern dark wooden top & bottom caps + tiny top bail loop
    rrect(lx - 6, ly - 10, 12, 3, 0.8, C.b0);
    rrect(lx - 6, ly + 8, 12, 3, 0.8, C.b0);
    ring(lx, ly - 11.5, 2.5, 2.0, 0.6, C.b1, Math.PI, Math.PI * 2);

    outline(C.K);

    // Subtle warm ember/spirit spark orbiting near lantern
    if (glow > 0.55) {
      sparkle(lx - 15, ly - 3, 2, C.l3, C.l1);
      rpx(lx + 15, ly + 1, C.l2);
    }

    return flush();
  };
})();
return paper_lantern_fox_16bit;
},
function(){
const street_origami_artist_16bit = (() => {
  // 折り紙を折る街角の職人  12fps
  const S = 72;
  const PAL = {"K":"#231724","s0":"#b87654","s1":"#e0a27a","s2":"#ffd0ad","h0":"#231c2e","h1":"#423654","i0":"#17274d","i1":"#26468a","i2":"#3f70c7","r0":"#821c22","r1":"#cf3438","r2":"#ff695e","r3":"#ffb3a8","w0":"#d9d4ce","w1":"#ffffff"};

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
    const hover = Math.sin(t * Math.PI / 12) * 2.5;
    const fold = Math.sin(t * Math.PI / 24);
    const cx = 33;

    // Indigo happi coat torso (facing slightly right toward origami)
    poly([[20, 60], [23, 36], [43, 36], [46, 60]], (x, y) => {
      const u = (x - 20) / 26;
      return u < 0.25 ? C.i2 : u < 0.72 ? C.i1 : C.i0;
    });
    // Crisp white happi lapels & red collar trim
    line(27, 36, 33, 52, C.w1, 1.4);
    line(39, 36, 33, 52, C.w1, 1.4);
    rrect(21, 51, 24, 3.5, 0.5, C.r1);

    // Chibi artisan head
    ellipse(cx, 25, 11.2, 10.2, (x, y, u, v) =>
      u + v < -0.3 ? C.s2 : u + v < 0.4 ? C.s1 : C.s0
    );
    // Short neat dark hair & white hachimaki headband knotted at back
    ellipse(cx, 19.5, 11.8, 6.2, (x, y, u, v) => v < 0.2 ? (u < 0 ? C.h1 : C.h0) : 0);
    rrect(21, 21, 24, 3.0, 0.8, C.w1);
    line(21, 22, 15, 25, C.w0, 0.8);
    line(21, 23, 14, 28, C.w1, 0.6);
    // Expressive eyes & warm smile
    ellipse(30, 27, 1.4, 1.7, C.K);
    ellipse(37, 27, 1.4, 1.7, C.K);
    px(30, 26, C.w1); px(37, 26, C.w1);
    line(32, 31, 35, 31, C.r0, 0);

    // Extended forearms in happi sleeves reaching forward-right
    capsule(24, 42, 42, 46 - fold * 1.5, 3.8, (x, y, u, nd, dx, dy) =>
      u > 0.75 ? C.s2 : dy < 0 ? C.i2 : C.i0
    );
    // Cute rounded palms cradling origami work
    ellipse(47, 46, 5.2, 3.2, (x, y, u, v) => v < 0 ? C.s2 : C.s0);

    // Bright red origami paper crane hovering & flapping delicately above palms!
    const crX = 50, crY = 34 + hover;
    const flap = Math.sin(t * Math.PI / 6) * 5.5;
    // Back wing
    poly([[crX - 2, crY], [crX - 8, crY - 6 - flap * 0.5], [crX + 1, crY - 3]], C.r0);
    // Central crisp diamond body
    poly([[crX - 6, crY + 2], [crX, crY - 2], [crX + 6, crY + 2], [crX, crY + 6]], (x, y) =>
      x < crX ? C.r2 : C.r1
    );
    // Raised slender neck & folded beak
    line(crX + 4, crY + 1, crX + 9, crY - 7, C.r2, 1.0);
    line(crX + 9, crY - 7, crX + 12, crY - 5, C.r3, 0.5);
    // Sharp tail tip
    line(crX - 5, crY + 2, crX - 11, crY - 4, C.r1, 0.9);
    // Front foreground wing flapping
    poly([[crX - 3, crY + 1], [crX - 6, crY - 8 + flap], [crX + 3, crY - 1]], (x, y) =>
      y < crY - 2 ? C.r3 : C.r2
    );

    outline(C.K);

    // Crisp little sparkle next to finished crane
    if (Math.sin(t * Math.PI / 12) > 0.3) sparkle(57, 23, 3, C.w1, C.r3);

    return flush();
  };
})();
return street_origami_artist_16bit;
}
]);
