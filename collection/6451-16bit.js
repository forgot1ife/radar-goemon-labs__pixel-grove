window.pixelBatch("6451-16bit",[
function(){
const teapot_steam_cat_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const CLAY = [hex("#6d2119"), hex("#a43422"), hex("#d85630"), hex("#f68255")];
  const CREAM = [hex("#b6c6d9"), hex("#d8e4ef"), hex("#eef5fb"), hex("#ffffff")];
  const PINK = hex("#f7a4ae");
  const STEAM_OUT = hex("#9bb2c9");
  const GOLD = hex("#f4be55");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const pop = 0.5 + 0.5 * Math.sin(ph);
    const lift = Math.round(pop * 6);
    const earTwitch = (t % 16 === 2 || t % 16 === 3) ? 1 : 0;
    const blink = (t === 22 || t === 23);

    // Handle (left wooden-clay loop)
    qcurve(b, 18, 39, 5, 36, 15, 52, 5.5, (tt) => tt < 0.25 ? CLAY[3] : tt < 0.65 ? CLAY[2] : CLAY[1], 2, 28);
    qcurve(b, 18, 40, 8, 39, 16, 50, 2.2, (tt) => tt < 0.5 ? CLAY[1] : CLAY[0], 2, 22);
    // Spout (right curved pourer)
    poly(b, [[48,40],[62,31],[64,34],[54,48],[48,49]], (u, v) => v < 0.28 ? CLAY[3] : v < 0.68 ? CLAY[2] : CLAY[1], 3);
    ellipse(b, 63, 33, 2, 2.2, CLAY[0], 3);
    pset(b, 63, 32, hex("#421210"), 3);

    // Cute steam cat emerging from inside teapot opening
    const cy = 28 - Math.round(pop * 4);
    // Ears
    poly(b, [[25,cy-1],[22-earTwitch,cy-12-earTwitch],[31,cy-5]], (u, v) => v < 0.5 ? CREAM[3] : CREAM[2], 8);
    poly(b, [[25,cy-3],[24-earTwitch,cy-9-earTwitch],[29,cy-5]], PINK, 8);
    poly(b, [[43,cy-1],[47+earTwitch,cy-11+earTwitch],[37,cy-5]], (u, v) => v < 0.5 ? CREAM[3] : CREAM[2], 8);
    poly(b, [[42,cy-3],[44+earTwitch,cy-8+earTwitch],[39,cy-5]], PINK, 8);
    // Fluffy cat head & wispy body column
    ellipse(b, 34, cy + 8, 9, 8, (u, v) => cel(u, v, CREAM), 8);
    ellipse(b, 34, cy + 1, 11.5, 9.2, (u, v) => cel(u, v, CREAM), 8);
    ellipse(b, 24, cy + 4, 4, 3.5, CREAM[2], 8);
    ellipse(b, 44, cy + 4, 4, 3.5, CREAM[1], 8);
    // Face
    if (blink) {
      rect(b, 28, cy + 1, 3, 1, K, 8);
      rect(b, 37, cy + 1, 3, 1, K, 8);
    } else {
      ellipse(b, 29.5, cy + 1, 1.5, 2, K, 8); pset(b, 29, cy, CREAM[3], 8);
      ellipse(b, 38.5, cy + 1, 1.5, 2, K, 8); pset(b, 38, cy, CREAM[3], 8);
    }
    pset(b, 34, cy + 3, PINK, 8);
    pset(b, 32, cy + 4, K, 8); pset(b, 33, cy + 5, K, 8); pset(b, 35, cy + 5, K, 8); pset(b, 36, cy + 4, K, 8);
    ellipse(b, 26, cy + 4, 2, 1.1, PINK, 8);
    ellipse(b, 42, cy + 4, 2, 1.1, PINK, 8);
    // Cute tiny paws resting on rim
    disc(b, 27, 35, 3, (u, v) => cel(u, v, CREAM), 8);
    disc(b, 41, 35, 3, (u, v) => cel(u, v, CREAM), 8);

    // Floating little steam puffs
    const s1 = (t * 0.5) % 12;
    disc(b, 17 + Math.round(Math.sin(ph) * 2), 18 - Math.round(s1 * 0.6), 2.5 - s1 * 0.12, CREAM[3], 9);
    const s2 = ((t + 20) * 0.5) % 12;
    disc(b, 53 + Math.round(Math.cos(ph) * 2), 20 - Math.round(s2 * 0.6), 2.3 - s2 * 0.11, CREAM[2], 9);

    // Teapot base & plump round body
    ellipse(b, 35, 62, 12, 3, CLAY[0], 1);
    ellipse(b, 35, 48, 20, 14, (u, v) => cel(u * 0.9, v * 0.9, CLAY), 1);
    // Rim opening dark inside
    ellipse(b, 35, 36, 13, 3.8, CLAY[1], 1);
    ellipse(b, 35, 36, 10.5, 2.5, hex("#3d1412"), 1);
    // Decorative ceramic glaze shine & subtle gold band
    ellipse(b, 27, 45, 3.2, 4.5, hex("#ffaa80"), 1);
    pset(b, 25, 43, hex("#ffe3d0"), 1);
    for (let x = 19; x <= 51; x++) {
      const y = Math.round(52 + Math.sin((x - 19) / 32 * Math.PI) * 3);
      if (pget(b, x, y)) pset(b, x, y, GOLD, 1);
    }

    // Popped-up clay lid tilted slightly above cat
    const ly = 13 - Math.round(lift * 0.6);
    ellipse(b, 35 + Math.round(pop * 2), ly + 3, 12.5, 3.5, CLAY[1], 4);
    ellipse(b, 35 + Math.round(pop * 2), ly + 1.5, 11.5, 3.5, (u, v) => cel(u, v, CLAY), 4);
    disc(b, 35 + Math.round(pop * 2), ly - 2.5, 3.2, (u, v) => cel(u, v, CLAY), 4);
    pset(b, 34 + Math.round(pop * 2), ly - 4, hex("#ffc2a2"), 4);

    // Outline: soft steam outline for puffs/cat, warm dark plum for teapot
    crease(b, CLAY[0], 1, 2);
    crease(b, CLAY[0], 1, 3);
    outline(b, (x, y, nc) => {
      if (nc === CREAM[0] || nc === CREAM[1] || nc === CREAM[2] || nc === CREAM[3] || nc === PINK) return STEAM_OUT;
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return teapot_steam_cat_16bit;
},
function(){
const harbor_net_mender_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const SKIN = [hex("#b87556"), hex("#d89470"), hex("#f2ba96"), hex("#ffddc2")];
  const BLUE = [hex("#19345c"), hex("#24528b"), hex("#3878c0"), hex("#6ca8e8")];
  const NET = [hex("#1e4e3a"), hex("#2f7657"), hex("#4aa273"), hex("#7ecf98")];
  const WOOD = [hex("#522f1c"), hex("#7c492c"), hex("#ad6d41"), hex("#daa06b")];
  const HAIR = hex("#2f232c");
  const HAT = [hex("#8f2424"), hex("#c73832"), hex("#ec6052")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.2);
    const sewX = Math.round(Math.sin(ph) * 5);
    const sewY = Math.round(Math.cos(ph * 2) * 1.5);

    // Wooden pier crate / stool
    rrect(b, 12, 46, 22, 16, 2, (u, v) => v < 0.25 ? WOOD[3] : v < 0.7 ? WOOD[2] : WOOD[1], 1);
    rect(b, 13, 52, 20, 1, WOOD[0], 1);
    rect(b, 13, 57, 20, 1, WOOD[0], 1);

    // Boots & legs
    rrect(b, 18, 53, 12, 9, 2, hex("#2f3e52"), 2);
    rrect(b, 26, 56, 11, 7, 2, hex("#3c2c24"), 2);
    rect(b, 26, 61, 12, 2, hex("#251a18"), 2);

    // Torso (blue harbor jacket)
    rrect(b, 16, 28 + bob, 19, 22, 5, (u, v) => cel(u * 1.4 - 0.3, v * 1.3 - 0.5, BLUE), 3);
    // White inner collar & scarf
    poly(b, [[23,28+bob],[31,28+bob],[27,34+bob]], hex("#e8eff6"), 3);
    rect(b, 23, 35+bob, 2, 12, BLUE[0], 3);
    // Yellow brass buttons
    pset(b, 26, 37+bob, hex("#f7cb52"), 3);
    pset(b, 26, 42+bob, hex("#f7cb52"), 3);

    // Head & friendly fisherman face + red knit beanie
    disc(b, 26, 19 + bob, 8.5, (u, v) => cel(u, v, SKIN), 4);
    // Hair & beard stubble hint
    ellipse(b, 21, 18 + bob, 3, 5, HAIR, 4);
    // Knit beanie cap
    ellipse(b, 25, 13 + bob, 9.2, 5.5, (u, v) => v < 0 ? HAT[2] : u < 0.2 ? HAT[1] : HAT[0], 4);
    rrect(b, 16, 14 + bob, 18, 3.2, 1.5, (u, v) => v < 0.5 ? HAT[2] : HAT[0], 4);
    // Eyes & smile looking toward the net
    pset(b, 28, 19 + bob, K, 4); pset(b, 29, 19 + bob, K, 4);
    pset(b, 32, 19 + bob, K, 4);
    pset(b, 29, 23 + bob, hex("#8f4a3c"), 4); pset(b, 30, 23 + bob, hex("#8f4a3c"), 4); pset(b, 31, 22 + bob, hex("#8f4a3c"), 4);
    ellipse(b, 31, 21 + bob, 1.4, 0.9, hex("#ee8e80"), 4);

    // Big green fishing net draped over lap to right
    const nx0 = 26, ny0 = 40;
    const netLift = Math.round(Math.sin(ph) * 1.4);
    const pts = [[24,42],[44,37+netLift],[62,43+netLift],[59,61],[39,63],[22,57]];
    // Net shaded backing cords (deep emerald mesh)
    poly(b, pts, (_u, _v, px, py) => {
      const gx = (px + Math.round(Math.sin(py * 0.2 + ph) * 1.1)) % 6;
      const gy = (py + Math.round(Math.cos(px * 0.2) * 1.1)) % 6;
      if (Math.abs(gx - gy) < 1.35 || Math.abs((gx + gy) - 6) < 1.35) {
        return py < 46 ? NET[3] : py < 55 ? NET[2] : NET[1];
      }
      if (px % 6 === 0 && py % 6 === 0) return NET[0];
      return 0;
    }, 5);
    // Thick knotted rope border around net
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], c = pts[(i + 1) % pts.length];
      line(b, a[0], a[1], c[0], c[1], (tt) => tt < 0.5 ? NET[2] : NET[1], 2.2, 5);
    }
    // Cork floats along bottom edge
    disc(b, 34, 60, 2.2, WOOD[3], 5);
    disc(b, 48, 62, 2.2, WOOD[3], 5);
    disc(b, 58, 59, 2.2, WOOD[2], 5);

    // Left arm stabilizing net edge
    capsule(b, 20, 34 + bob, 29, 44 + netLift, 3.2, (t, s) => s < 0 ? BLUE[3] : BLUE[2], 6);
    disc(b, 30, 44 + netLift, 2.8, (u, v) => cel(u, v, SKIN), 6);

    // Right arm weaving wooden net needle (網針) through mesh
    const hx = 43 + sewX, hy = 35 + sewY + bob;
    capsule(b, 31, 33 + bob, hx - 2, hy + 1, 3.2, (t, s) => s < 0 ? BLUE[2] : BLUE[1], 7);
    // Wooden netting needle (shuttle)
    line(b, hx - 6, hy + 3, hx + 8, hy - 3, WOOD[3], 2.2, 8);
    line(b, hx - 6, hy + 4, hx + 8, hy - 2, WOOD[1], 1.1, 8);
    // Twine trailing into net knot
    qcurve(b, hx + 7, hy - 2, hx + 11, hy + 6, 48, 46 + netLift, 1, NET[3], 8, 16);
    // Hand holding needle
    disc(b, hx, hy, 3.0, (u, v) => cel(u, v, SKIN), 7);

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return harbor_net_mender_16bit;
},
function(){
const pin_note_toggle_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const RED = [hex("#7a1520"), hex("#c2252e"), hex("#ef4a47"), hex("#ff9b8e")];
  const STEEL = [hex("#4d5973"), hex("#7c8ba6"), hex("#b7c6dc"), hex("#eef5ff")];
  const AQUA = [hex("#1ea8d8"), hex("#54d8ff"), hex("#c9f7ff")];
  const PAPER = [hex("#bcc7da"), hex("#dde6f2"), hex("#f5f8fc"), hex("#ffffff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    let press = 0, ringP = -1;
    if (t < 10) press = t / 10;
    else if (t < 24) { press = 1; ringP = (t - 10) / 14; }
    else if (t < 32) press = 1 - (t - 24) / 8;
    else press = 0;
    const ease = press * press * (3 - 2 * press);

    rrect(b, 14, 46, 44, 17, 4, (u, v) => v < 0.25 ? PAPER[3] : v < 0.78 ? PAPER[2] : PAPER[0], 1);
    rect(b, 20, 52, 24, 2, hex("#b3bfd4"), 1);
    rect(b, 20, 57, 16, 2, hex("#cbd5e6"), 1);
    const tx = 36, ty = 50;
    ellipse(b, tx, ty, 3.2, 1.8, hex("#8e9db8"), 1);

    if (ringP >= 0 && ringP < 1) {
      const rx = 5 + ringP * 20;
      const ry = 2.6 + ringP * 8.0;
      const thick = ringP < 0.65 ? 2.2 : 1.2;
      const rc = ringP < 0.35 ? AQUA[2] : ringP < 0.7 ? AQUA[1] : AQUA[0];
      for (let a = 0; a < 96; a++) {
        const ang = a / 96 * Math.PI * 2;
        line(b, tx + Math.cos(ang) * rx, ty + Math.sin(ang) * ry, tx + Math.cos(ang) * rx, ty + Math.sin(ang) * ry, rc, thick, 9);
      }
      if (ringP < 0.45) {
        star(b, tx - 14, ty - 6, 2, AQUA[2], hex("#ffffff"), 9);
        star(b, tx + 15, ty - 5, 2, AQUA[1], hex("#ffffff"), 9);
      }
    }

    const ang = -0.32 * (1 - ease);
    const ox = tx + Math.round((1 - ease) * 8);
    const oy = ty - Math.round((1 - ease) * 7);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (lx, ly) => [ox + lx * ca - ly * sa, oy + lx * sa + ly * ca];

    const n0 = rot(0, 0), n1 = rot(0, -11);
    line(b, n0[0], n0[1], n1[0], n1[1], (tt) => tt < 0.2 ? STEEL[0] : STEEL[2], 2.2, 2);
    line(b, n0[0] + 0.5, n0[1], n1[0] + 0.5, n1[1], STEEL[3], 1, 2);

    const fC = rot(0, -12);
    ellipse(b, fC[0], fC[1], 10, 4.4, (u, v) => v < 0 ? RED[2] : RED[0], 3);
    for (let k = -13; k >= -22; k -= 1) {
      const p = rot(0, k);
      const w = 5.4 + (Math.abs(k + 17.5) / 4.5) * 2.1;
      ellipse(b, p[0], p[1], w, 2.7, (u, v) => u < -0.25 ? RED[3] : u < 0.35 ? RED[2] : RED[1], 3);
    }
    const hC = rot(0, -25);
    ellipse(b, hC[0], hC[1], 12, 8.2, (u, v) => cel(u, v, RED), 4);
    ellipse(b, hC[0] - 4.0, hC[1] - 3.0, 3.0, 1.9, hex("#ffd0c7"), 4);

    crease(b, RED[0], 3, 2);
    outline(b, (x, y, nc) => {
      if (nc === AQUA[0] || nc === AQUA[1] || nc === AQUA[2]) return hex("#197ca8");
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return pin_note_toggle_16bit;
},
function(){
const curious_meerkat_pup_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const FUR = [hex("#7a5136"), hex("#b37c52"), hex("#daa875"), hex("#f6d5a6")];
  const BELLY = [hex("#bfa17e"), hex("#e2caa6"), hex("#f8ebd2")];
  const DARK = [hex("#2d1e1d"), hex("#4f332c"), hex("#6f4938")];
  const GROUND = [hex("#8f6e4b"), hex("#c29b6c")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const look = t < 16 ? -1 : t < 24 ? 0 : t < 40 ? 1 : 0;
    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    const pawBob = Math.round(Math.sin(ph * 4) * 1.3);
    const blink = (t === 18 || t === 19);

    // Small sandy mound
    ellipse(b, 36, 62, 18, 4.5, (u, v) => v < 0 ? GROUND[1] : GROUND[0], 1);

    // Prop tail curving behind right
    qcurve(b, 40, 52, 52, 56, 56, 61, 4.5, (tt) => tt < 0.7 ? FUR[1] : DARK[1], 2, 20);
    qcurve(b, 40, 51, 52, 55, 55, 60, 2.0, FUR[2], 2, 18);

    // Upright hind legs
    ellipse(b, 29, 58, 4.5, 4.5, (u, v) => cel(u, v, FUR), 3);
    ellipse(b, 42, 58, 4.5, 4.5, (u, v) => cel(u, v, FUR), 3);
    ellipse(b, 27, 61, 5, 2.2, FUR[0], 3);
    ellipse(b, 44, 61, 5, 2.2, FUR[0], 3);

    // Plump standing torso with cute striped back shadow
    ellipse(b, 36, 42 + bob, 11.5, 16.5, (u, v) => cel(u, v, FUR), 4);
    // Warm cream belly patch
    ellipse(b, 36 + look * 1, 44 + bob, 7.6, 13.5, (u, v) => u < -0.2 ? BELLY[2] : v < 0.4 ? BELLY[1] : BELLY[0], 4);
    // Subtle dark back stripe hints
    rect(b, 25, 39 + bob, 3, 2, DARK[1], 4);
    rect(b, 25, 44 + bob, 3, 2, DARK[1], 4);
    rect(b, 44, 39 + bob, 3, 2, DARK[1], 4);
    rect(b, 44, 44 + bob, 3, 2, DARK[1], 4);

    // Tiny tucked front paws bobbing playfully
    const lpY = 39 + bob + pawBob;
    const rpY = 39 + bob - pawBob;
    capsule(b, 28, 36 + bob, 30, lpY + 2, 2.5, FUR[2], 5);
    ellipse(b, 30, lpY + 3, 2.6, 2, DARK[2], 5);
    capsule(b, 44, 36 + bob, 42, rpY + 2, 2.5, FUR[1], 5);
    ellipse(b, 42, rpY + 3, 2.6, 2, DARK[2], 5);

    // Head turning left / center / right (きょろきょろ)
    const hx = 36 + look * 2;
    const hy = 21 + bob;
    // Cute dark round ears on sides
    disc(b, hx - 9.5, hy - 2, 3.3, DARK[1], 6);
    disc(b, hx + 9.5, hy - 2, 3.3, DARK[1], 6);
    // Fluffy head crown
    ellipse(b, hx, hy, 10.5, 9.5, (u, v) => cel(u, v, FUR), 7);
    ellipse(b, hx + look, hy + 2.5, 8.2, 6, (u, v) => v < 0.3 ? BELLY[2] : BELLY[1], 7);
    // Signature meerkat dark eye patches!
    ellipse(b, hx - 4.2 + look, hy - 1, 3.8, 3.2, DARK[1], 7);
    ellipse(b, hx + 4.2 + look, hy - 1, 3.8, 3.2, DARK[1], 7);
    // Shiny curious eyes
    if (blink) {
      rect(b, hx - 6 + look, hy - 1, 3, 1, BELLY[2], 7);
      rect(b, hx + 3 + look, hy - 1, 3, 1, BELLY[2], 7);
    } else {
      disc(b, hx - 4.2 + look * 1.4, hy - 1, 1.8, K, 7);
      disc(b, hx + 4.2 + look * 1.4, hy - 1, 1.8, K, 7);
      pset(b, hx - 4.8 + look * 1.4, hy - 2, hex("#ffffff"), 7);
      pset(b, hx + 3.6 + look * 1.4, hy - 2, hex("#ffffff"), 7);
    }
    // Cute dark button nose & alert whisker lines
    ellipse(b, hx + look * 1.6, hy + 2.8, 2.2, 1.6, DARK[0], 7);
    pset(b, hx + look * 1.6 - 1, hy + 2.2, hex("#7d5f5b"), 7);
    pset(b, hx + look * 1.6, hy + 4.8, DARK[0], 7);

    // Subtle alert "!" sparkle when head switches
    if (t === 24 || t === 25 || t === 26 || t === 40 || t === 41) {
      star(b, hx + (look >= 0 ? 15 : -15), hy - 10, 2.5, hex("#ffcf4a"), hex("#fff7d1"), 9);
    }

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return curious_meerkat_pup_16bit;
},
function(){
const warm_melon_pan_butter_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const CRUST = [hex("#7c3d18"), hex("#b96728"), hex("#e39543"), hex("#fbd078")];
  const BREAD = [hex("#b6844e"), hex("#e2b97c"), hex("#f8e2b2"), hex("#fff5d8")];
  const BUTTER = [hex("#d99a1e"), hex("#f6c536"), hex("#ffe56b"), hex("#fff9b8")];
  const SUGAR = hex("#fff5dc");
  const STEAM = [hex("#dce8f5"), hex("#ffffff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const drip = Math.round((0.5 + 0.5 * Math.sin(ph)) * 3);

    // Warm animated steam curls rising from cut
    for (let i = 0; i < 3; i++) {
      const sp = (t / 48 + i * 0.33) % 1;
      const sx = 24 + i * 12 + Math.sin(sp * Math.PI * 2 + i) * 3;
      const sy = 25 - sp * 16;
      const sr = sp < 0.7 ? 2.4 - sp * 0.8 : 1.5 * (1 - (sp - 0.7) / 0.3);
      if (sr > 0.7) disc(b, sx, sy, sr, sp < 0.5 ? STEAM[1] : STEAM[0], 9);
    }

    // Bottom fluffy baked bread half
    ellipse(b, 36, 48, 25, 13.5, (u, v) => cel(u, v * 0.9, BREAD), 1);
    ellipse(b, 36, 44, 24, 9.5, (u, v) => v < 0 ? BREAD[3] : BREAD[2], 1);

    // Thick rich yellow melting butter slab peeking boldly between halves!
    poly(b, [[16,41],[55,37],[61,44],[26,49]], (u, v) => v < 0.28 ? BUTTER[3] : v < 0.65 ? BUTTER[2] : BUTTER[1], 2);
    poly(b, [[26,49],[61,44],[61,51],[26,56]], (u, v) => v < 0.35 ? BUTTER[1] : BUTTER[0], 2);
    // Melted butter drips slowly hanging off edge
    capsule(b, 34, 53, 34, 55 + drip, 2.2, BUTTER[2], 2);
    capsule(b, 47, 51, 47, 54 + (3 - drip), 1.9, BUTTER[1], 2);
    pset(b, 47, 54 + (3 - drip), BUTTER[3], 2);
    // Glossy edge shine on butter
    line(b, 26, 48, 59, 43, BUTTER[3], 1, 2);

    // Upper crispy cookie-crust dome tilted slightly open
    const domeY = 34;
    ellipse(b, 35, domeY, 24.5, 16.5, (u, v) => cel(u * 0.85, v * 0.95 - 0.1, CRUST), 3);
    // Classic diamond lattice grooves across melon pan dome
    for (let j = -14; j <= 10; j++) {
      for (let i = -22; i <= 22; i++) {
        const px = 35 + i, py = domeY + j;
        if (Math.hypot(i / 23.5, j / 15.2) > 0.94) continue;
        // Curved grid lines
        const u = i + j * 0.55 + (j * j) * 0.01;
        const v = -i * 0.65 + j + (i * i) * 0.008;
        const g1 = Math.abs(((u + 100) % 9) - 4.5);
        const g2 = Math.abs(((v + 100) % 9) - 4.5);
        if (g1 < 0.9 || g2 < 0.9) {
          pset(b, px, py, py < 28 ? CRUST[1] : CRUST[0], 3);
        } else if (g1 < 1.65 && py < 34) {
          pset(b, px, py, CRUST[3], 3);
        }
      }
    }
    // Twinkling sugar crystal specks
    const sx = [[23,27],[31,22],[41,24],[47,29],[28,33],[37,31],[19,35],[52,32]];
    for (let k = 0; k < sx.length; k++) {
      const bright = ((t + k * 6) % 24) < 8;
      pset(b, sx[k][0], sx[k][1], bright ? hex("#ffffff") : SUGAR, 3);
    }

    crease(b, CRUST[0], 3, 2);
    outline(b, (x, y, nc) => {
      if (nc === STEAM[0] || nc === STEAM[1]) return hex("#a2b7cf");
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return warm_melon_pan_butter_16bit;
},
function(){
const smiling_dimple_cheek_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const SKIN = [hex("#c9866d"), hex("#e9a98e"), hex("#fbd0b5"), hex("#ffecdc")];
  const HAIR = [hex("#45261e"), hex("#6b3c2c"), hex("#965b41")];
  const BLUSH = [hex("#e87b8b"), hex("#f7a4ae"), hex("#ffcad0")];
  const MOUTH = hex("#8a3438");
  const SPARK = [hex("#ffd86b"), hex("#ffffff")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const smile = 0.5 + 0.5 * Math.sin(ph);
    const puff = Math.round(smile * 2.5);

    disc(b, 56, 36, 6.2, (u, v) => cel(u, v, SKIN), 2);
    disc(b, 56, 36, 2.8, SKIN[0], 2);
    ellipse(b, 35, 39 - Math.round(puff * 0.4), 22.5, 20 + Math.round(puff * 0.4), (u, v) => cel(u * 0.85, v * 0.82, SKIN), 1);

    ellipse(b, 36, 21, 22, 10, (u, v) => v < -0.2 ? HAIR[2] : u > 0.3 ? HAIR[0] : HAIR[1], 3);
    poly(b, [[13,20],[22,18],[18,41],[12,35]], HAIR[1], 3);
    poly(b, [[50,18],[59,24],[58,34],[51,29]], HAIR[0], 3);
    poly(b, [[20,20],[32,19],[25,29]], HAIR[2], 3);
    poly(b, [[34,18],[49,21],[43,29]], HAIR[1], 3);

    ellipse(b, 23, 42 - puff, 5.8 + Math.round(smile), 3.6 + Math.round(smile * 0.4), (u, v) => {
      const r = Math.hypot(u, v);
      return r < 0.5 ? BLUSH[2] : r < 0.85 ? BLUSH[1] : BLUSH[0];
    }, 1);
    ellipse(b, 48, 42 - puff, 5.8 + Math.round(smile), 3.6 + Math.round(smile * 0.4), (u, v) => {
      const r = Math.hypot(u, v);
      return r < 0.5 ? BLUSH[2] : r < 0.85 ? BLUSH[1] : BLUSH[0];
    }, 1);
    line(b, 20, 44 - puff, 21, 41 - puff, BLUSH[0], 1, 1);
    line(b, 24, 44 - puff, 25, 41 - puff, BLUSH[0], 1, 1);
    line(b, 46, 44 - puff, 47, 41 - puff, BLUSH[0], 1, 1);
    line(b, 50, 44 - puff, 51, 41 - puff, BLUSH[0], 1, 1);

    qcurve(b, 22, 34 - Math.round(puff * 0.5), 27, 29 - puff, 32, 34 - Math.round(puff * 0.5), 2.0, K, 1, 18);
    qcurve(b, 40, 34 - Math.round(puff * 0.5), 45, 29 - puff, 50, 34 - Math.round(puff * 0.5), 2.0, K, 1, 18);
    pset(b, 36, 39 - Math.round(puff * 0.3), SKIN[0], 1);

    qcurve(b, 27, 48, 36, 53 - puff, 45, 46 - puff, 2.0, MOUTH, 1, 24);
    const dx = 46, dy = 44 - puff;
    qcurve(b, dx, dy - 2, dx + 2.5, dy, dx + 0.5, dy + 3, 1.6, MOUTH, 1, 12);
    pset(b, dx + 1, dy, hex("#c25a62"), 1);
    pset(b, dx - 1, dy - 1, SKIN[3], 1);

    if (smile > 0.42) {
      const sr = smile > 0.78 ? 3 : 2;
      star(b, 14, 48 - Math.round(smile * 2), sr, SPARK[0], SPARK[1], 9);
      star(b, 56, 20 - Math.round(smile * 2), sr - 1, BLUSH[2], SPARK[1], 9);
    }

    crease(b, SKIN[0], 1, 2);
    crease(b, HAIR[0], 3, 1);
    outline(b, (x, y, nc) => {
      if (nc === SPARK[0] || nc === SPARK[1] || nc === BLUSH[2]) return hex("#d4964c");
      return hex("#5a2b2b");
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return smiling_dimple_cheek_16bit;
},
function(){
const wooden_pill_counting_tray_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const TRAY = [hex("#194b7d"), hex("#2675b8"), hex("#47a2e2"), hex("#8ad0f8")];
  const PILL = [hex("#a9bad1"), hex("#d6e2ef"), hex("#eff5fb"), hex("#ffffff")];
  const SPOUT = [hex("#12365c"), hex("#1c588d")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const ph = t / 48;

    // 3D beveled blue triangular pill-counting tray with corner chute spout
    const outer = [[10,49],[39,12],[63,46],[58,56],[15,56]];
    poly(b, outer, (u, v) => v > 0.8 ? TRAY[0] : u < 0.4 ? TRAY[3] : TRAY[1], 1);
    // Spout chute extending upper-right tip
    poly(b, [[34,16],[43,10],[47,16],[39,23]], (u, v) => v < 0.45 ? TRAY[3] : TRAY[2], 1);
    poly(b, [[36,16],[42,12],[44,16],[38,21]], SPOUT[0], 1);
    // Inner recessed tray well
    const inner = [[16,49],[39,20],[56,46],[52,51],[20,51]];
    poly(b, inner, (u, v) => v < 0.35 ? TRAY[0] : TRAY[1], 1);
    // Clean inner floor lip highlight
    line(b, 17, 49, 55, 49, TRAY[3], 1, 1);
    line(b, 16, 49, 39, 20, TRAY[0], 1.5, 1);
    line(b, 39, 20, 56, 46, TRAY[2], 1, 1);
    // Bottom rim lip thickness
    line(b, 13, 53, 60, 53, TRAY[0], 2, 1);
    line(b, 13, 50, 60, 50, TRAY[2], 1, 1);

    // 7 glossy white round tablets: 4 neatly lined along chute channel, 3 rolling into place!
    const fixed = [[39,28],[37,33],[35,38],[33,43]];
    for (const [px, py] of fixed) {
      disc(b, px, py, 3.0, (u, v) => cel(u, v, PILL), 2);
      line(b, px - 1, py - 1, px + 1, py + 1, PILL[0], 1, 2); // score line
    }
    // Animated rolling pills moving across floor toward chute row
    for (let k = 0; k < 3; k++) {
      const p = (ph + k * 0.33) % 1;
      const e = p < 0.65 ? (p / 0.65) : 1;
      const sx = 50 - k * 4, sy = 44 - k * 2;
      const tx = 41 + k * 2, ty = 32 + k * 6;
      const x = sx + (tx - sx) * e + (p > 0.65 ? 0 : Math.sin(p * Math.PI * 3) * 1.2);
      const y = sy + (ty - sy) * e - Math.sin(e * Math.PI) * 2;
      disc(b, x, y, 3.0, (u, v) => cel(u, v, PILL), 2);
      // Rotating tablet score line
      const ang = p * Math.PI * 4;
      line(b, x - Math.cos(ang) * 1.4, y - Math.sin(ang) * 1.4, x + Math.cos(ang) * 1.4, y + Math.sin(ang) * 1.4, PILL[0], 1, 2);
    }

    // Subtle sparkle on tray corner
    if (t % 24 < 6) star(b, 53, 39, 2, hex("#c9f0ff"), hex("#ffffff"), 9);

    outline(b, (x, y, nc) => {
      if (nc === hex("#c9f0ff") || nc === hex("#ffffff")) return TRAY[2];
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_pill_counting_tray_16bit;
},
function(){
const electric_butter_churner_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const BODY = [hex("#6d8b8c"), hex("#a2c0be"), hex("#d8eae6"), hex("#f5fcf9")];
  const GLASS = [hex("#88aec7"), hex("#bdd8ea"), hex("#e6f4fc"), hex("#ffffff")];
  const CREAM = [hex("#d9c28c"), hex("#f2e3b6"), hex("#fbf4d8"), hex("#fffdf2")];
  const BUTTER = [hex("#d19518"), hex("#f3c233"), hex("#ffe26a"), hex("#fff8b0")];
  const METAL = [hex("#555f73"), hex("#8c97ab"), hex("#c7d1e0")];
  const RED = hex("#ee4a44");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const clump = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(ph));

    // Sturdy base housing unit
    rrect(b, 17, 46, 38, 17, 4, (u, v) => v < 0.25 ? BODY[3] : v < 0.72 ? BODY[2] : BODY[1], 1);
    rect(b, 18, 60, 36, 3, BODY[0], 1);
    // Cute control panel dial & glowing red power dot
    disc(b, 30, 54, 4.2, (u, v) => cel(u, v, METAL), 1);
    line(b, 30, 54, 30 + Math.cos(ph) * 2.5, 54 + Math.sin(ph) * 2.5, K, 1, 1);
    disc(b, 43, 54, 2.5, (t % 12 < 6) ? hex("#ff9e8e") : RED, 1);
    rect(b, 20, 62, 6, 2, hex("#3c4654"), 1);
    rect(b, 46, 62, 6, 2, hex("#3c4654"), 1);

    // Clear glass churn jar sitting on base
    rrect(b, 20, 17, 32, 31, 6, (u, v) => u < 0.14 ? GLASS[2] : u > 0.86 ? GLASS[0] : GLASS[1], 2);
    // Creamy milk liquid swirling inside
    const wave = Math.sin(ph * 2) * 2;
    for (let y = 26; y <= 46; y++) {
      for (let x = 22; x <= 49; x++) {
        const u = (x - 35.5) / 14;
        const surf = 29 + Math.sin(u * Math.PI + ph * 3) * 1.8 + wave * u * 0.4;
        if (y >= surf) {
          pset(b, x, y, y < surf + 2 ? CREAM[3] : y < 38 ? CREAM[2] : CREAM[1], 2);
        }
      }
    }
    // Central steel spinning shaft & twirling beater paddles
    const pw = Math.round(Math.abs(Math.cos(ph * 4)) * 9) + 1;
    rect(b, 35, 13, 2, 31, METAL[2], 2);
    rect(b, 36 - pw, 32, pw * 2, 2.5, METAL[1], 2);
    rect(b, 36 - pw, 39, pw * 2, 2.5, METAL[0], 2);

    // Golden butter granules coalescing & orbiting inside the milk!
    for (let k = 0; k < 6; k++) {
      const a = ph * 3 + k * Math.PI / 3;
      const rad = 8 - clump * 4;
      const gx = 36 + Math.cos(a) * rad;
      const gy = 36 + Math.sin(a) * 3.5 + (k % 2 ? -2 : 2);
      disc(b, gx, gy, 1.8 + clump * 1.5, (u, v) => cel(u, v, BUTTER), 2);
    }

    // Glass specular vertical streaks
    line(b, 23, 21, 23, 42, GLASS[3], 1.5, 2);
    line(b, 48, 22, 48, 40, GLASS[2], 1, 2);

    // Top motor lid & dome cap
    rrect(b, 18, 12, 36, 7, 3, (u, v) => v < 0.35 ? BODY[3] : v < 0.78 ? BODY[2] : BODY[0], 3);
    rrect(b, 29, 7, 14, 6, 3, (u, v) => cel(u * 1.4 - 0.3, v * 1.2 - 0.4, METAL), 3);

    crease(b, BODY[0], 1, 2);
    crease(b, METAL[0], 3, 2);
    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return electric_butter_churner_16bit;
},
function(){
const bamboo_dragonfly_launcher_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const WOOD = [hex("#59321b"), hex("#8c522c"), hex("#c27b42"), hex("#ebb06b")];
  const GREEN = [hex("#1a5e2f"), hex("#2e9143"), hex("#59c75a"), hex("#a6ef84")];
  const CORD = [hex("#b32b2d"), hex("#ec544a")];
  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const launch = Math.max(0, Math.sin(ph));
    const lift = Math.round(launch * 15);
    const spin = Math.cos(t * 1.7);
    const bladeW = Math.round(Math.abs(spin) * 21) + 4;
    const pull = Math.round((t < 10 ? t / 10 : Math.max(0, 1 - (t - 10) / 14)) * 10);

    // Pull cord & wooden ring knob on side
    line(b, 41, 46, 51 + pull, 49 + Math.round(pull * 0.2), CORD[0], 1.5, 1);
    disc(b, 53 + pull, 50 + Math.round(pull * 0.2), 3.6, (u, v) => cel(u, v, CORD.concat(hex("#ff9e8e"), hex("#fff0ea")).slice(0,4)), 2);
    disc(b, 53 + pull, 50 + Math.round(pull * 0.2), 1.4, hex("#ffffff"), 2);

    // Wooden cylindrical hand-held launcher barrel & grip
    rrect(b, 29, 38, 14, 24, 4, (u, v) => u < 0.25 ? WOOD[3] : u < 0.65 ? WOOD[2] : WOOD[1], 3);
    rect(b, 28, 39, 16, 4, WOOD[0], 3);
    rect(b, 29, 39, 14, 2, WOOD[3], 3);
    // Decorative grip grooves
    line(b, 31, 48, 41, 48, WOOD[0], 1, 3);
    line(b, 31, 53, 41, 53, WOOD[0], 1, 3);
    line(b, 31, 58, 41, 58, WOOD[0], 1, 3);

    // Top launcher gear spindle
    rect(b, 34, 33, 4, 6, WOOD[1], 3);

    // Bamboo dragonfly rotor lifting off into the air!
    const ry = 29 - lift;
    // Vertical bamboo shaft
    rect(b, 34.5, ry - 4, 3, 18, WOOD[3], 4);
    line(b, 36.5, ry - 4, 36.5, ry + 13, WOOD[1], 1, 4);

    // Spinning green bamboo propeller blades
    ellipse(b, 36, ry - 4, bladeW, 3.6, (u, v) => v < -0.15 ? GREEN[3] : u < 0 ? GREEN[2] : GREEN[1], 5);
    if (bladeW > 12) {
      // Motion wind arcs showing fast rotation!
      for (let a = -1; a <= 1; a += 2) {
        qcurve(b, 36 - bladeW - 2, ry - 4 + a * 3, 36, ry - 4 + a * 6, 36 + bladeW + 2, ry - 4 + a * 3, 1, hex("#c8f5cb"), 9, 16);
      }
    }
    // Center bright hub peg
    disc(b, 36, ry - 4, 2.8, (u, v) => cel(u, v, GREEN), 5);
    pset(b, 35, ry - 5, hex("#e8ffd6"), 5);

    // Subtle lift puff lines underneath hovering shaft
    if (lift > 4) {
      line(b, 31, 35, 31, 35 - Math.min(8, lift - 2), hex("#e6f2fa"), 1, 9);
      line(b, 41, 34, 41, 34 - Math.min(8, lift - 2), hex("#e6f2fa"), 1, 9);
    }

    outline(b, (x, y, nc) => {
      if (nc === hex("#c8f5cb") || nc === hex("#e6f2fa")) return hex("#78b594");
      return K;
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return bamboo_dragonfly_launcher_16bit;
},
function(){
const glass_dip_pen_rest_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz) // group id for selective internal outlines (0=empty)
    };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function pget(b, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return 0;
    return b.c[yi * b.sz + xi];
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function rrect(b, x, y, w, h, r, rampFn, grp = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.ceil(x + w), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (px - x) / Math.max(1, w);
          const v = (py - y) / Math.max(1, h);
          const col = typeof rampFn === 'function' ? rampFn(u, v, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function ellipse(b, cx, cy, rx, ry, rampFn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof rampFn === 'function' ? rampFn(u, v, Math.sqrt(r2)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, rampFn, grp = 1) { ellipse(b, cx, cy, r, r, rampFn, grp); }
  function line(b, x0, y0, x1, y1, col, w = 1, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const hr = (w - 1) * 0.5;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const px = x0 + dx * t, py = y0 + dy * t;
      if (w <= 1.05) {
        const cc = typeof col === 'function' ? col(t, px, py) : col;
        if (cc) pset(b, px, py, cc, grp);
      } else {
        for (let oy = -Math.ceil(hr); oy <= Math.ceil(hr); oy++) {
          for (let ox = -Math.ceil(hr); ox <= Math.ceil(hr); ox++) {
            if (Math.hypot(ox, oy) <= hr + 0.35) {
              const cc = typeof col === 'function' ? col(t, ox / Math.max(0.5, hr), oy / Math.max(0.5, hr)) : col;
              if (cc) pset(b, px + ox, py + oy, cc, grp);
            }
          }
        }
      }
    }
  }
  function capsule(b, x0, y0, x1, y1, r, rampFn, grp = 1) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / Math.max(0.1, Math.hypot(dx, dy) * r);
          const col = typeof rampFn === 'function' ? rampFn(t, side, d / Math.max(0.1, r)) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function poly(b, pts, rampFn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.floor(minX), x1 = Math.ceil(maxX);
    const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof rampFn === 'function' ? rampFn((px - minX) / w, (py - minY) / h, px, py) : rampFn;
          if (col) pset(b, i, j, col, grp);
        }
      }
    }
  }
  function qcurve(b, x0, y0, cx, cy, x1, y1, w, col, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      const cc = typeof col === 'function' ? col(t) : col;
      if (cc) {
        if (w <= 1.2) line(b, px, py, nx, ny, cc, w, grp);
        else capsule(b, px, py, nx, ny, w * 0.5, cc, grp);
      }
      px = nx; py = ny;
    }
  }
  function star(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(b, cx + d, cy, col, grp);
      pset(b, cx, cy + d, col, grp);
    }
    if (ri >= 2) {
      pset(b, cx - 1, cy - 1, col, grp);
      pset(b, cx + 1, cy - 1, col, grp);
      pset(b, cx - 1, cy + 1, col, grp);
      pset(b, cx + 1, cy + 1, col, grp);
    }
    if (coreCol) pset(b, cx, cy, coreCol, grp);
  }
  function stamp(b, rows, ox, oy, pal, grp = 1) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.' && pal[ch]) pset(b, ox + i, oy + j, pal[ch], grp);
      }
    }
  }
  // 4-step cel shader helper from spherical/pillow coords (u,v) in [-1,1]
  function cel(u, v, ramp) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    const l = -0.45 * u - 0.55 * v + 0.72 * nz;
    if (l > 0.78) return ramp[3];
    if (l > 0.42) return ramp[2];
    if (l > 0.08) return ramp[1];
    return ramp[0];
  }
  function cel3(u, v, ramp) {
    const l = -0.5 * u - 0.55 * v + 0.65;
    if (l > 0.78) return ramp[2];
    if (l > 0.36) return ramp[1];
    return ramp[0];
  }
  function outline(b, col, skipGrp = 0) {
    const sz = b.sz;
    const src = new Uint32Array(b.c);
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const n1 = src[i - 1] && sg[i - 1] !== skipGrp;
        const n2 = src[i + 1] && sg[i + 1] !== skipGrp;
        const n3 = src[i - sz] && sg[i - sz] !== skipGrp;
        const n4 = src[i + sz] && sg[i + sz] !== skipGrp;
        if (n1 || n2 || n3 || n4) {
          b.c[i] = typeof col === 'function' ? col(x, y, src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) : col;
          b.g[i] = 255;
        }
      }
    }
  }
  // Optional inner crease separating two distinct nonzero groups
  function crease(b, col, gA, gB) {
    const sz = b.sz;
    const sg = new Uint8Array(b.g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          b.c[i] = col;
        }
      }
    }
  }
  // Auto-tint outline based on neighboring pixel luminance so edges look like classic SNES selective ink
  function shadeOut(defaultK) {
    return (_x, _y, nc) => {
      if (!nc) return defaultK;
      const r = nc & 255, g = (nc >>> 8) & 255, bl = (nc >>> 16) & 255;
      const dr = Math.round(r * 0.24 + 28 * 0.76);
      const dg = Math.round(g * 0.20 + 18 * 0.80);
      const db = Math.round(bl * 0.26 + 34 * 0.74);
      return (0xff000000 | (db << 16) | (dg << 8) | dr) >>> 0;
    };
  }

  const b = mkBuf(sz);
  const K = hex("#251728");

  const GLASS = [hex("#235f87"), hex("#479cc4"), hex("#8ad7ef"), hex("#d2f5ff")];
  const CORE = hex("#f0fcff");
  const WHITE = hex("#ffffff");
  return function(frame = 0) {
    clearB(b);
    const t = frame % 48;
    const sheenX = 12 + (t / 48) * 50;

    // Thick clear aqua glass wave-shaped pen rest tilted slightly for 3D depth
    for (let x = 10; x <= 62; x++) {
      const u = (x - 10) / 52;
      // Twin-wave profile (3 smooth crests, 2 resting dips)
      const wave = -Math.cos(u * Math.PI * 4) * 5.2;
      const topY = 27 + wave - u * 4 + Math.sin(u * Math.PI) * -1.2;
      const botY = 47 + Math.sin(u * Math.PI) * 2.5 - u * 4 + wave * 0.25;
      const ends = Math.min(u, 1 - u);
      const pinch = ends < 0.09 ? (1 - ends / 0.09) * 5.5 : 0;
      const y0 = Math.round(topY + pinch);
      const y1 = Math.round(botY - pinch);
      for (let y = y0; y <= y1; y++) {
        const v = (y - y0) / Math.max(1, y1 - y0);
        // Refraction shading + deep aqua glass edge bottom
        let col = v < 0.2 ? GLASS[3] : v < 0.45 ? GLASS[2] : v < 0.78 ? GLASS[1] : GLASS[0];
        if (Math.abs(v - 0.56) < 0.12 && u > 0.12 && u < 0.88) col = GLASS[2];
        // Gliding specular highlight ribbon tracking wave contour
        const dSheen = Math.abs(x - sheenX + (v - 0.3) * 10);
        if (dSheen < 2.2) col = WHITE;
        else if (dSheen < 4.5 && v < 0.65) col = CORE;
        pset(b, x, y, col, 1);
      }
      // Crisp bright bevel edge running along upper ridge dips
      if (y0 + 1 < y1) pset(b, x, y0 + 1, Math.abs(x - sheenX) < 5 ? WHITE : GLASS[3], 1);
      if (y1 - 2 > y0) pset(b, x, y1 - 2, GLASS[2], 1);
    }

    // Crisp sparkling reflections glinting along crests
    const c1 = 23, c2 = 49;
    if (Math.abs(sheenX - c1) < 9) star(b, c1, 28, 3, GLASS[3], WHITE, 9);
    if (Math.abs(sheenX - 36) < 9) star(b, 36, 20, 3, GLASS[3], WHITE, 9);
    if (Math.abs(sheenX - c2) < 9) star(b, c2, 24, 3, GLASS[3], WHITE, 9);

    // Light floating contact glint beneath
    ellipse(b, 36, 54, 21, 2.2, GLASS[2], 9);

    outline(b, (x, y, nc) => {
      if (nc === WHITE || nc === CORE) return GLASS[1];
      if (nc === GLASS[2] && y >= 51) return GLASS[1];
      return hex("#1c3a54");
    });
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return glass_dip_pen_rest_16bit;
}
]);
