window.pixelBatch("6311-iso",[
function(){
const crystal_stepping_tile_iso = (() => {
  // 水晶の浮遊踏み石 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 10;
  const SCALE = 0.9;
  const PAL = {"K":"#1b2640","c0":"#1f4f80","c1":"#3585b8","c2":"#68c2e8","c3":"#a8e8ff","c4":"#f0fdff","g0":"#496fe0","g1":"#9ce0ff"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const front = new Uint32Array(W * W);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= W - 1) return;
    const v = col(c); if (v) front[yi * W + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= W) return 0;
    return front[yi * W + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c); if (!v) return;
    for (let j = y0; j < y1; j++) if (j >= 1 && j < W - 1)
      for (let i = x0; i < x1; i++) if (i >= 1 && i < W - 1) front[j * W + i] = v;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang), br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++)
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx, v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++)
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t, d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
  }
  function poly(pts, c) {
    let minX = W, minY = W, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++)
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++)
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) { pt(ri + i, rj, c); pt(ri, rj + i, c); }
    if (cCore) pt(ri, rj, cCore);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function tint(abgr, multR, multG, multB, add) {
    const r = clamp(Math.round((abgr & 255) * multR + add), 18, 255);
    const g = clamp(Math.round(((abgr >> 8) & 255) * multG + add * 0.92), 14, 255);
    const b = clamp(Math.round(((abgr >> 16) & 255) * multB + add * 0.72), 26, 255);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  const INK = 0xff261b29; // #291b26 crisp dark iso plum outline
  function outline() {
    // True 2:1 isometric projection:
    // Project front-left wall plane with slope dy = +0.40 * dx, and extrude receding 3D volume
    // along the true 2:1 isometric depth axis (+1, -0.5) with sunlit Top, mid Left, cool-dark Right faces!
    const tmp = new Uint32Array(S * S);
    const kind = new Uint8Array(S * S); // 1=front-left, 2=side-right(dark), 3=top(bright), 4=edge-seam
    const sxScale = SCALE;
    const syScale = SCALE;
    const shearY = 0.42; // classic ~2:1 iso left face angle
    const offX = S * 0.5 - (W * 0.5) * sxScale - DEPTH * 0.45;
    const offY = S * 0.5 - (W * 0.5) * syScale + DEPTH * 0.25;
    // Step 1: Extrude back-to-front along (+dx, -dx/2)
    for (let k = DEPTH; k >= 1; k--) {
      const ex = k;
      const ey = -Math.round(k * 0.5);
      const isBackRim = k === DEPTH;
      for (let y = 1; y < W - 1; y++) {
        const row = y * W;
        for (let x = 1; x < W - 1; x++) {
          const v = front[row + x];
          if (!v) continue;
          const ox = Math.round(offX + x * sxScale + ex);
          const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale + ey);
          if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
          const idx = oy * S + ox;
          // Distinguish upward-facing TOP surface vs receding RIGHT-side shadow wall!
          const exposedTop = !front[(y - 1) * W + x];
          const exposedRight = !front[row + x + 1];
          if (exposedTop) {
            tmp[idx] = tint(v, 1.12, 1.10, 1.02, 26 + (isBackRim ? -10 : 0));
            kind[idx] = 3;
          } else if (exposedRight) {
            tmp[idx] = tint(v, 0.56, 0.52, 0.68, -4);
            kind[idx] = 2;
          } else if (isBackRim) {
            tmp[idx] = tint(v, 0.64, 0.60, 0.74, -2);
            kind[idx] = 2;
          }
        }
      }
    }
    // Step 2: Paint crisp front-left isometric wall plane!
    for (let y = 1; y < W - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const v = front[row + x];
        if (!v) continue;
        const ox = Math.round(offX + x * sxScale);
        const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale);
        if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
        const idx = oy * S + ox;
        // Subtle crisp corner bevel line separating front-left face from sunlit top & shaded right
        const topEdge = !front[(y - 1) * W + x];
        const rightEdge = !front[row + x + 1];
        if (topEdge) {
          tmp[idx] = tint(v, 1.08, 1.06, 1.02, 16);
          kind[idx] = 1;
        } else if (rightEdge) {
          tmp[idx] = tint(v, 0.78, 0.74, 0.86, 0);
          kind[idx] = 4;
        } else {
          tmp[idx] = v;
          kind[idx] = 1;
        }
      }
    }
    // Step 3: Fill tiny 1px rounding gaps caused by shear resampling without blurring
    const fill = tmp.slice();
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (fill[i]) continue;
        const l = fill[i - 1], r = fill[i + 1], u = fill[i - S], d = fill[i + S];
        if ((l && r) || (u && d)) {
          tmp[i] = l || u || r || d;
        }
      }
    }
    // Step 4: Copy pixels + crisp 1px dark plum outer silhouette outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) px[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) px[i] = INK;
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const bob = Math.sin(t * Math.PI * 2) * 3.5;
      const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
      const cx = 36, cy = 32 + bob;
      // Ground shadow/glow shimmer hovering underneath
      oval(cx, 62, 12 - bob * 0.7, 2.6, (x, y, u) => Math.abs(u) < 0.55 ? 'c2' : 'c1');
      // Lower jagged crystal underside hanging down
      const lowPts = [
        [cx - 24, cy + 1], [cx - 10, cy + 11], [cx + 12, cy + 10], [cx + 24, cy + 1],
        [cx + 16, cy + 19], [cx + 2, cy + 25], [cx - 14, cy + 18]
      ];
      poly(lowPts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        if (dx < -10) return 'c1';
        if (dx > 8) return 'c0';
        return dy > 16 ? 'c0' : ramp(['c0', 'c1', 'c2'], clamp(0.65 - dx * 0.02 - dy * 0.015, 0, 1), x, y, 0.14);
      });
      // Center vertical facet seam & pulsing inner light veins
      line(cx - 10, cy + 11, cx - 14, cy + 18, 'c2');
      line(cx + 12, cy + 10, cx + 16, cy + 19, 'c0');
      line(cx - 2, cy + 11, cx + 2, cy + 24, pulse > 0.4 ? 'c3' : 'c1');
      // Hexagonal flat crystal stepping top face
      const topPts = [
        [cx - 24, cy + 1], [cx - 12, cy - 11], [cx + 12, cy - 11],
        [cx + 24, cy + 1], [cx + 11, cy + 11], [cx - 11, cy + 11]
      ];
      poly(topPts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const vein = Math.abs(Math.abs(dx * 0.6) - Math.abs(dy * 1.1));
        if (vein < 1.3 && pulse > 0.25) return 'c4';
        if (Math.abs(dx) < 11 && dy > -8 && dy < -5) return 'c4';
        return ramp(['c1', 'c2', 'c3', 'c4'], clamp(0.68 - dy * 0.032 - dx * 0.012, 0, 1), x, y, 0.1);
      });
      // Inner bevel hexagon frame
      const inTop = [
        [cx - 17, cy + 1], [cx - 9, cy - 7], [cx + 9, cy - 7],
        [cx + 17, cy + 1], [cx + 8, cy + 7], [cx - 8, cy + 7]
      ];
      for (let i = 0; i < 6; i++) {
        const a = inTop[i], b = inTop[(i + 1) % 6];
        line(a[0], a[1], b[0], b[1], i < 2 ? 'c4' : 'c3');
      }
      // Core diamond rune pulsing inside top
      poly([[cx, cy - 4], [cx + 5, cy], [cx, cy + 4], [cx - 5, cy]], pulse > 0.55 ? 'c4' : 'g1');
      // Floating crystal motes drifting upward
      for (let i = 0; i < 4; i++) {
        const u = (t + i * 0.25) % 1;
        const mx = cx + (i % 2 === 0 ? -1 : 1) * (15 + (i >> 1) * 8);
        const my = 48 - u * 34;
        if (u < 0.85) star(mx, my, u > 0.3 && u < 0.6 ? 2 : 1, 'c3', 'c4');
      }
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    front.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return crystal_stepping_tile_iso;
},
function(){
const pleated_tartan_cape_iso = (() => {
  // 格子柄のショートケープ iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 6;
  const SCALE = 0.92;
  const PAL = {"K":"#1d1620","f0":"#0d3024","f1":"#185239","f2":"#2a784e","r0":"#6e1424","r1":"#b82534","r2":"#e64949","g0":"#9e6c1c","g1":"#f0c64e","g2":"#fff6b8"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const front = new Uint32Array(W * W);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= W - 1) return;
    const v = col(c); if (v) front[yi * W + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= W) return 0;
    return front[yi * W + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c); if (!v) return;
    for (let j = y0; j < y1; j++) if (j >= 1 && j < W - 1)
      for (let i = x0; i < x1; i++) if (i >= 1 && i < W - 1) front[j * W + i] = v;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang), br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++)
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx, v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++)
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t, d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
  }
  function poly(pts, c) {
    let minX = W, minY = W, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++)
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++)
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) { pt(ri + i, rj, c); pt(ri, rj + i, c); }
    if (cCore) pt(ri, rj, cCore);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function tint(abgr, multR, multG, multB, add) {
    const r = clamp(Math.round((abgr & 255) * multR + add), 18, 255);
    const g = clamp(Math.round(((abgr >> 8) & 255) * multG + add * 0.92), 14, 255);
    const b = clamp(Math.round(((abgr >> 16) & 255) * multB + add * 0.72), 26, 255);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  const INK = 0xff261b29; // #291b26 crisp dark iso plum outline
  function outline() {
    // True 2:1 isometric projection:
    // Project front-left wall plane with slope dy = +0.40 * dx, and extrude receding 3D volume
    // along the true 2:1 isometric depth axis (+1, -0.5) with sunlit Top, mid Left, cool-dark Right faces!
    const tmp = new Uint32Array(S * S);
    const kind = new Uint8Array(S * S); // 1=front-left, 2=side-right(dark), 3=top(bright), 4=edge-seam
    const sxScale = SCALE;
    const syScale = SCALE;
    const shearY = 0.42; // classic ~2:1 iso left face angle
    const offX = S * 0.5 - (W * 0.5) * sxScale - DEPTH * 0.45;
    const offY = S * 0.5 - (W * 0.5) * syScale + DEPTH * 0.25;
    // Step 1: Extrude back-to-front along (+dx, -dx/2)
    for (let k = DEPTH; k >= 1; k--) {
      const ex = k;
      const ey = -Math.round(k * 0.5);
      const isBackRim = k === DEPTH;
      for (let y = 1; y < W - 1; y++) {
        const row = y * W;
        for (let x = 1; x < W - 1; x++) {
          const v = front[row + x];
          if (!v) continue;
          const ox = Math.round(offX + x * sxScale + ex);
          const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale + ey);
          if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
          const idx = oy * S + ox;
          // Distinguish upward-facing TOP surface vs receding RIGHT-side shadow wall!
          const exposedTop = !front[(y - 1) * W + x];
          const exposedRight = !front[row + x + 1];
          if (exposedTop) {
            tmp[idx] = tint(v, 1.12, 1.10, 1.02, 26 + (isBackRim ? -10 : 0));
            kind[idx] = 3;
          } else if (exposedRight) {
            tmp[idx] = tint(v, 0.56, 0.52, 0.68, -4);
            kind[idx] = 2;
          } else if (isBackRim) {
            tmp[idx] = tint(v, 0.64, 0.60, 0.74, -2);
            kind[idx] = 2;
          }
        }
      }
    }
    // Step 2: Paint crisp front-left isometric wall plane!
    for (let y = 1; y < W - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const v = front[row + x];
        if (!v) continue;
        const ox = Math.round(offX + x * sxScale);
        const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale);
        if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
        const idx = oy * S + ox;
        // Subtle crisp corner bevel line separating front-left face from sunlit top & shaded right
        const topEdge = !front[(y - 1) * W + x];
        const rightEdge = !front[row + x + 1];
        if (topEdge) {
          tmp[idx] = tint(v, 1.08, 1.06, 1.02, 16);
          kind[idx] = 1;
        } else if (rightEdge) {
          tmp[idx] = tint(v, 0.78, 0.74, 0.86, 0);
          kind[idx] = 4;
        } else {
          tmp[idx] = v;
          kind[idx] = 1;
        }
      }
    }
    // Step 3: Fill tiny 1px rounding gaps caused by shear resampling without blurring
    const fill = tmp.slice();
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (fill[i]) continue;
        const l = fill[i - 1], r = fill[i + 1], u = fill[i - S], d = fill[i + S];
        if ((l && r) || (u && d)) {
          tmp[i] = l || u || r || d;
        }
      }
    }
    // Step 4: Copy pixels + crisp 1px dark plum outer silhouette outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) px[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) px[i] = INK;
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const cx = 36;
      // Billowing pleated tartan capelet
      for (let y = 19; y <= 54; y++) {
        const v = (y - 19) / 35;
        const halfW = 10.5 + Math.pow(v, 0.82) * 16.5;
        const wave = Math.sin(v * 3.5 - t * Math.PI * 2) * v * 1.8;
        for (let x = Math.floor(cx - halfW + wave); x <= Math.ceil(cx + halfW + wave); x++) {
          const u = (x - (cx + wave)) / halfW;
          const hemWave = Math.sin(u * Math.PI * 3 + t * Math.PI * 2) * 2.0 * v;
          if (y > 51.5 + hemWave) continue;
          const pleat = Math.sin(u * Math.PI * 4.5);
          const shade = 0.5 + pleat * 0.25 - Math.max(0, u - 0.3) * 0.25;
          const pxU = Math.floor(((u * (1 + v * 0.35)) + 2) * 13);
          const pyV = Math.floor(((v + 0.1) * 12));
          const isRedX = (pxU % 7) === 0 || (pxU % 7) === 1;
          const isRedY = (pyV % 6) === 0;
          const isGoldX = (pxU % 7) === 4;
          const isGoldY = (pyV % 6) === 3;
          let c;
          if (isGoldX && isGoldY) c = 'g2';
          else if (isGoldX || isGoldY) c = shade > 0.45 ? 'g1' : 'g0';
          else if (isRedX && isRedY) c = 'r2';
          else if (isRedX || isRedY) c = shade > 0.55 ? 'r2' : shade > 0.3 ? 'r1' : 'r0';
          else c = shade > 0.62 ? 'f2' : shade > 0.32 ? 'f1' : 'f0';
          if (y > 49 + hemWave) c = shade > 0.45 ? 'g1' : 'g0';
          pt(x, y, c);
        }
      }
      oval(cx, 19, 10.5, 4.4, (x, y, u, v) => v < 0 ? 'K' : 'r0');
      rbox(cx, 18, 11.5, 3.6, 2.0, (x, y, u, v) => v < -0.4 ? 'f2' : Math.abs(u) > 0.7 ? 'f0' : 'f1');
      line(cx, 22, cx + Math.sin(t * Math.PI * 2) * 1.2, 50, 'K', 1.4);
      disc(cx - 5, 23, 3.0, (x, y, dx, dy) => dx + dy < -0.8 ? 'g2' : 'g0');
      disc(cx + 5, 23, 3.0, (x, y, dx, dy) => dx + dy < -0.8 ? 'g2' : 'g0');
      for (let i = -5; i <= 5; i++) {
        const u = i / 5;
        pt(cx + i, 26.2 - u * u * 2.5, 'g2');
        pt(cx + i, 27.2 - u * u * 2.5, 'g0');
      }
      if (Math.sin(t * Math.PI * 4) > 0.4) star(cx - 5, 22, 2, 'g1', 'g2');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    front.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pleated_tartan_cape_iso;
},
function(){
const iced_hojicha_latte_iso = (() => {
  // 二層の冷たいほうじ茶ラテ iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 10;
  const SCALE = 0.92;
  const PAL = {"K":"#261b22","g0":"#5e738c","g1":"#9bb6cf","g2":"#d8ebf7","g3":"#f7fcff","m0":"#c7b8a8","m1":"#e8dccd","m2":"#fffcf5","t0":"#4f2616","t1":"#804122","t2":"#b36634","t3":"#d69054","i0":"#8cc2e0","i1":"#d2f0ff","i2":"#ffffff","st":"#634332"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const front = new Uint32Array(W * W);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= W - 1) return;
    const v = col(c); if (v) front[yi * W + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= W) return 0;
    return front[yi * W + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c); if (!v) return;
    for (let j = y0; j < y1; j++) if (j >= 1 && j < W - 1)
      for (let i = x0; i < x1; i++) if (i >= 1 && i < W - 1) front[j * W + i] = v;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang), br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++)
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx, v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++)
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t, d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
  }
  function poly(pts, c) {
    let minX = W, minY = W, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++)
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++)
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) { pt(ri + i, rj, c); pt(ri, rj + i, c); }
    if (cCore) pt(ri, rj, cCore);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function tint(abgr, multR, multG, multB, add) {
    const r = clamp(Math.round((abgr & 255) * multR + add), 18, 255);
    const g = clamp(Math.round(((abgr >> 8) & 255) * multG + add * 0.92), 14, 255);
    const b = clamp(Math.round(((abgr >> 16) & 255) * multB + add * 0.72), 26, 255);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  const INK = 0xff261b29; // #291b26 crisp dark iso plum outline
  function outline() {
    // True 2:1 isometric projection:
    // Project front-left wall plane with slope dy = +0.40 * dx, and extrude receding 3D volume
    // along the true 2:1 isometric depth axis (+1, -0.5) with sunlit Top, mid Left, cool-dark Right faces!
    const tmp = new Uint32Array(S * S);
    const kind = new Uint8Array(S * S); // 1=front-left, 2=side-right(dark), 3=top(bright), 4=edge-seam
    const sxScale = SCALE;
    const syScale = SCALE;
    const shearY = 0.42; // classic ~2:1 iso left face angle
    const offX = S * 0.5 - (W * 0.5) * sxScale - DEPTH * 0.45;
    const offY = S * 0.5 - (W * 0.5) * syScale + DEPTH * 0.25;
    // Step 1: Extrude back-to-front along (+dx, -dx/2)
    for (let k = DEPTH; k >= 1; k--) {
      const ex = k;
      const ey = -Math.round(k * 0.5);
      const isBackRim = k === DEPTH;
      for (let y = 1; y < W - 1; y++) {
        const row = y * W;
        for (let x = 1; x < W - 1; x++) {
          const v = front[row + x];
          if (!v) continue;
          const ox = Math.round(offX + x * sxScale + ex);
          const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale + ey);
          if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
          const idx = oy * S + ox;
          // Distinguish upward-facing TOP surface vs receding RIGHT-side shadow wall!
          const exposedTop = !front[(y - 1) * W + x];
          const exposedRight = !front[row + x + 1];
          if (exposedTop) {
            tmp[idx] = tint(v, 1.12, 1.10, 1.02, 26 + (isBackRim ? -10 : 0));
            kind[idx] = 3;
          } else if (exposedRight) {
            tmp[idx] = tint(v, 0.56, 0.52, 0.68, -4);
            kind[idx] = 2;
          } else if (isBackRim) {
            tmp[idx] = tint(v, 0.64, 0.60, 0.74, -2);
            kind[idx] = 2;
          }
        }
      }
    }
    // Step 2: Paint crisp front-left isometric wall plane!
    for (let y = 1; y < W - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const v = front[row + x];
        if (!v) continue;
        const ox = Math.round(offX + x * sxScale);
        const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale);
        if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
        const idx = oy * S + ox;
        // Subtle crisp corner bevel line separating front-left face from sunlit top & shaded right
        const topEdge = !front[(y - 1) * W + x];
        const rightEdge = !front[row + x + 1];
        if (topEdge) {
          tmp[idx] = tint(v, 1.08, 1.06, 1.02, 16);
          kind[idx] = 1;
        } else if (rightEdge) {
          tmp[idx] = tint(v, 0.78, 0.74, 0.86, 0);
          kind[idx] = 4;
        } else {
          tmp[idx] = v;
          kind[idx] = 1;
        }
      }
    }
    // Step 3: Fill tiny 1px rounding gaps caused by shear resampling without blurring
    const fill = tmp.slice();
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (fill[i]) continue;
        const l = fill[i - 1], r = fill[i + 1], u = fill[i - S], d = fill[i + S];
        if ((l && r) || (u && d)) {
          tmp[i] = l || u || r || d;
        }
      }
    }
    // Step 4: Copy pixels + crisp 1px dark plum outer silhouette outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) px[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) px[i] = INK;
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const cx = 36, topY = 20, botY = 62;
      // Glass straw tilted diagonally up-right
      cap(39, 32, 50, 9, 2.2, 2.2, (x, y, s, d, dx) => dx < -0.4 ? 'g3' : dx > 0.8 ? 'st' : 'g1');
      // Tapered clear glass tumbler
      for (let y = topY; y <= botY; y++) {
        const q = (y - topY) / (botY - topY);
        const hw = 16.5 - q * 3.0;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Thick clear glass base
          if (y > botY - 4) {
            pt(x, y, u < -0.3 ? 'g3' : u > 0.6 ? 'g0' : 'g1');
            continue;
          }
          // Outer glass walls
          if (Math.abs(u) > 0.88) {
            pt(x, y, u < 0 ? 'g3' : 'g0');
            continue;
          }
          const wave = Math.sin(u * Math.PI * 1.4 + t * Math.PI * 2) * 1.4;
          const seam = 42 + wave;
          const surf = 26 + Math.sin(u * 2.5 - t * Math.PI * 2) * 1.0;
          if (y < surf) {
            pt(x, y, u < -0.5 ? 'g3' : u > 0.6 ? 'g0' : 'g2');
          } else if (y < seam - 1.5) {
            // Top roasted brown hojicha tea layer
            pt(x, y, ramp(['t0', 't1', 't2', 't3'], clamp(0.65 - u * 0.35 - (y - surf) * 0.02, 0, 1), x, y, 0.14));
          } else if (y < seam + 2.2) {
            // Marbled swirl transition
            const mix = (y - (seam - 1.5)) / 3.7;
            pt(x, y, bayer(x, y) < mix ? 'm1' : 't2');
          } else {
            // Creamy white milk bottom layer
            pt(x, y, ramp(['m0', 'm1', 'm2'], clamp(0.75 - u * 0.35 - (y - seam) * 0.012, 0, 1), x, y, 0.08));
          }
        }
      }
      // Bobbing translucent ice cubes inside tea top
      const bob1 = Math.sin(t * Math.PI * 2) * 1.6;
      const bob2 = Math.sin(t * Math.PI * 2 + 2.1) * 1.4;
      rotOval(cx - 5, 31 + bob1, 5.2, 4.4, -0.25 + bob1 * 0.04, (x, y, u, v) => (u + v < -0.4) ? 'i2' : (u + v > 0.5) ? 'i0' : 'i1');
      rotOval(cx + 5, 34 + bob2, 4.6, 4.0, 0.3, (x, y, u, v) => (u + v < -0.4) ? 'i2' : 'i0');
      // Elliptical glass mouth rim
      oval(cx, topY, 17, 4.2, (x, y, u, v) => Math.abs(v) > 0.55 ? (v > 0 ? 'g3' : 'g1') : 'g2');
      // Subtle specular reflection streaks down glass
      line(23, 28, 25, 56, 'g3', 1.5);
      line(47, 29, 45, 55, 'g2');
      // Condensation droplets on outside of chilled glass
      const dropY = Math.round(((t * 1.5) % 1) * 12);
      disc(21, 38 + dropY, 1.3, 'g3');
      disc(49, 45, 1.4, 'g2');
      pt(49, 44, 'g3');
      star(22, 34, 2, 'g2', 'i2');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    front.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return iced_hojicha_latte_iso;
},
function(){
const clockwork_tin_whale_iso = (() => {
  // ぜんまい仕掛けのブリキ鯨 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 9;
  const SCALE = 0.91;
  const PAL = {"K":"#1b1d2e","b0":"#163b7a","b1":"#2864b8","b2":"#4e9be6","b3":"#99d5ff","b4":"#e8f7ff","c0":"#b8a894","c1":"#e6d9c4","c2":"#fffcf2","r0":"#781828","r1":"#cc2936","r2":"#ff6e62"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const front = new Uint32Array(W * W);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= W - 1) return;
    const v = col(c); if (v) front[yi * W + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= W) return 0;
    return front[yi * W + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c); if (!v) return;
    for (let j = y0; j < y1; j++) if (j >= 1 && j < W - 1)
      for (let i = x0; i < x1; i++) if (i >= 1 && i < W - 1) front[j * W + i] = v;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang), br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++)
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx, v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++)
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t, d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
  }
  function poly(pts, c) {
    let minX = W, minY = W, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++)
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++)
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) { pt(ri + i, rj, c); pt(ri, rj + i, c); }
    if (cCore) pt(ri, rj, cCore);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function tint(abgr, multR, multG, multB, add) {
    const r = clamp(Math.round((abgr & 255) * multR + add), 18, 255);
    const g = clamp(Math.round(((abgr >> 8) & 255) * multG + add * 0.92), 14, 255);
    const b = clamp(Math.round(((abgr >> 16) & 255) * multB + add * 0.72), 26, 255);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  const INK = 0xff261b29; // #291b26 crisp dark iso plum outline
  function outline() {
    // True 2:1 isometric projection:
    // Project front-left wall plane with slope dy = +0.40 * dx, and extrude receding 3D volume
    // along the true 2:1 isometric depth axis (+1, -0.5) with sunlit Top, mid Left, cool-dark Right faces!
    const tmp = new Uint32Array(S * S);
    const kind = new Uint8Array(S * S); // 1=front-left, 2=side-right(dark), 3=top(bright), 4=edge-seam
    const sxScale = SCALE;
    const syScale = SCALE;
    const shearY = 0.42; // classic ~2:1 iso left face angle
    const offX = S * 0.5 - (W * 0.5) * sxScale - DEPTH * 0.45;
    const offY = S * 0.5 - (W * 0.5) * syScale + DEPTH * 0.25;
    // Step 1: Extrude back-to-front along (+dx, -dx/2)
    for (let k = DEPTH; k >= 1; k--) {
      const ex = k;
      const ey = -Math.round(k * 0.5);
      const isBackRim = k === DEPTH;
      for (let y = 1; y < W - 1; y++) {
        const row = y * W;
        for (let x = 1; x < W - 1; x++) {
          const v = front[row + x];
          if (!v) continue;
          const ox = Math.round(offX + x * sxScale + ex);
          const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale + ey);
          if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
          const idx = oy * S + ox;
          // Distinguish upward-facing TOP surface vs receding RIGHT-side shadow wall!
          const exposedTop = !front[(y - 1) * W + x];
          const exposedRight = !front[row + x + 1];
          if (exposedTop) {
            tmp[idx] = tint(v, 1.12, 1.10, 1.02, 26 + (isBackRim ? -10 : 0));
            kind[idx] = 3;
          } else if (exposedRight) {
            tmp[idx] = tint(v, 0.56, 0.52, 0.68, -4);
            kind[idx] = 2;
          } else if (isBackRim) {
            tmp[idx] = tint(v, 0.64, 0.60, 0.74, -2);
            kind[idx] = 2;
          }
        }
      }
    }
    // Step 2: Paint crisp front-left isometric wall plane!
    for (let y = 1; y < W - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const v = front[row + x];
        if (!v) continue;
        const ox = Math.round(offX + x * sxScale);
        const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale);
        if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
        const idx = oy * S + ox;
        // Subtle crisp corner bevel line separating front-left face from sunlit top & shaded right
        const topEdge = !front[(y - 1) * W + x];
        const rightEdge = !front[row + x + 1];
        if (topEdge) {
          tmp[idx] = tint(v, 1.08, 1.06, 1.02, 16);
          kind[idx] = 1;
        } else if (rightEdge) {
          tmp[idx] = tint(v, 0.78, 0.74, 0.86, 0);
          kind[idx] = 4;
        } else {
          tmp[idx] = v;
          kind[idx] = 1;
        }
      }
    }
    // Step 3: Fill tiny 1px rounding gaps caused by shear resampling without blurring
    const fill = tmp.slice();
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (fill[i]) continue;
        const l = fill[i - 1], r = fill[i + 1], u = fill[i - S], d = fill[i + S];
        if ((l && r) || (u && d)) {
          tmp[i] = l || u || r || d;
        }
      }
    }
    // Step 4: Copy pixels + crisp 1px dark plum outer silhouette outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) px[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) px[i] = INK;
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 36) / 36;
      const tailFlap = Math.sin(t * Math.PI * 4) * 5.2;
      const bob = Math.sin(t * Math.PI * 4) * 1.0;
      const cx = 31, cy = 41 + bob;
      // Red wind-up key spinning atop back
      const spin = Math.cos(t * Math.PI * 2);
      const loopW = Math.max(1.2, Math.abs(spin) * 6.2);
      rect(cx + 1, cy - 23, 3.2, 8, 'r0');
      oval(cx + 2.6 - loopW, cy - 25, loopW, 4.2, 'r1');
      oval(cx + 2.6 + loopW, cy - 25, loopW, 4.2, 'r2');
      // Key cutouts when facing viewer
      if (loopW > 3) {
        oval(cx + 2.6 - loopW, cy - 25, loopW - 2.1, 1.8, 'K');
        oval(cx + 2.6 + loopW, cy - 25, loopW - 2.1, 1.8, 'K');
      }
      disc(cx + 2.6, cy - 25, 2.2, 'r2');
      // Articulated flapping tail fluke at right
      const tx = 55, ty = 37 + bob + tailFlap;
      cap(43, cy + 1, tx, ty, 6.5, 2.5, (x, y, s, d, dx, dy) => ramp(['b0', 'b1', 'b2', 'b3'], clamp(0.62 - dy * 0.1, 0, 1), x, y, 0.1));
      poly([[tx - 1, ty], [tx + 8, ty - 11], [tx + 10, ty - 5], [tx + 4, ty + 1], [tx + 9, ty + 9], [tx + 5, ty + 10]], (x, y) => {
        return y < ty - 2 ? 'b3' : y > ty + 3 ? 'b0' : 'b2';
      });
      // Rounded retro tin whale body
      oval(cx, cy, 19.5, 14.5, (x, y, u, v) => {
        // Painted ribbed cream belly
        if (v > 0.25 - u * 0.22) {
          const rib = ((x + Math.round(y * 0.2)) % 4 === 0) ? -0.18 : 0;
          return ramp(['c0', 'c1', 'c2'], clamp(0.68 - v * 0.45 + rib, 0, 1), x, y, 0.1);
        }
        // Tin seam line & rivets across middle
        if (Math.abs(u - 0.15) < 0.06) return 'b0';
        return ramp(['b0', 'b1', 'b2', 'b3', 'b4'], clamp(0.62 - v * 0.65 - u * 0.18, 0, 1), x, y, 0.12);
      });
      // Tin rivet dots
      for (const ry of [cy - 10, cy - 4, cy + 2]) pt(cx + 3, ry, 'b4');
      // Cheerful big painted eye & smile
      disc(cx - 10, cy - 2, 3.6, 'K');
      disc(cx - 10, cy - 2, 2.5, 'c2');
      disc(cx - 11, cy - 2, 1.4, 'K');
      pt(cx - 11.5, cy - 3, 'b4');
      line(cx - 17, cy + 4, cx - 10, cy + 6, 'b0');
      // Tiny stubby side flipper
      rotOval(cx + 2, cy + 7, 5.2, 2.8, 0.35 + Math.sin(t * Math.PI * 4) * 0.15, (x, y, u, v) => v < 0 ? 'b3' : 'b0');
      // Glossy enamel highlight arc
      oval(cx - 4, cy - 9, 6, 2.1, 'b4');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    front.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clockwork_tin_whale_iso;
},
function(){
const archery_quiver_stand_iso = (() => {
  // 競技アーチェリーの矢立て iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 8;
  const SCALE = 0.8;
  const PAL = {"K":"#1b1826","b0":"#163578","b1":"#2462bf","b2":"#4e9be6","b3":"#9cd6ff","w0":"#9ba8be","w1":"#dde6f2","w2":"#ffffff","g0":"#9c6818","g1":"#e0ab2d","g2":"#ffe478","r0":"#c92e36","y0":"#f5cc2c","t0":"#20b090","o0":"#f07828","s0":"#4a4152"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const front = new Uint32Array(W * W);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= W - 1) return;
    const v = col(c); if (v) front[yi * W + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= W) return 0;
    return front[yi * W + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c); if (!v) return;
    for (let j = y0; j < y1; j++) if (j >= 1 && j < W - 1)
      for (let i = x0; i < x1; i++) if (i >= 1 && i < W - 1) front[j * W + i] = v;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang), br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++)
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx, v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++)
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t, d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
  }
  function poly(pts, c) {
    let minX = W, minY = W, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++)
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++)
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) { pt(ri + i, rj, c); pt(ri, rj + i, c); }
    if (cCore) pt(ri, rj, cCore);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function tint(abgr, multR, multG, multB, add) {
    const r = clamp(Math.round((abgr & 255) * multR + add), 18, 255);
    const g = clamp(Math.round(((abgr >> 8) & 255) * multG + add * 0.92), 14, 255);
    const b = clamp(Math.round(((abgr >> 16) & 255) * multB + add * 0.72), 26, 255);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  const INK = 0xff261b29; // #291b26 crisp dark iso plum outline
  function outline() {
    // True 2:1 isometric projection:
    // Project front-left wall plane with slope dy = +0.40 * dx, and extrude receding 3D volume
    // along the true 2:1 isometric depth axis (+1, -0.5) with sunlit Top, mid Left, cool-dark Right faces!
    const tmp = new Uint32Array(S * S);
    const kind = new Uint8Array(S * S); // 1=front-left, 2=side-right(dark), 3=top(bright), 4=edge-seam
    const sxScale = SCALE;
    const syScale = SCALE;
    const shearY = 0.42; // classic ~2:1 iso left face angle
    const offX = S * 0.5 - (W * 0.5) * sxScale - DEPTH * 0.45;
    const offY = S * 0.5 - (W * 0.5) * syScale + DEPTH * 0.25;
    // Step 1: Extrude back-to-front along (+dx, -dx/2)
    for (let k = DEPTH; k >= 1; k--) {
      const ex = k;
      const ey = -Math.round(k * 0.5);
      const isBackRim = k === DEPTH;
      for (let y = 1; y < W - 1; y++) {
        const row = y * W;
        for (let x = 1; x < W - 1; x++) {
          const v = front[row + x];
          if (!v) continue;
          const ox = Math.round(offX + x * sxScale + ex);
          const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale + ey);
          if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
          const idx = oy * S + ox;
          // Distinguish upward-facing TOP surface vs receding RIGHT-side shadow wall!
          const exposedTop = !front[(y - 1) * W + x];
          const exposedRight = !front[row + x + 1];
          if (exposedTop) {
            tmp[idx] = tint(v, 1.12, 1.10, 1.02, 26 + (isBackRim ? -10 : 0));
            kind[idx] = 3;
          } else if (exposedRight) {
            tmp[idx] = tint(v, 0.56, 0.52, 0.68, -4);
            kind[idx] = 2;
          } else if (isBackRim) {
            tmp[idx] = tint(v, 0.64, 0.60, 0.74, -2);
            kind[idx] = 2;
          }
        }
      }
    }
    // Step 2: Paint crisp front-left isometric wall plane!
    for (let y = 1; y < W - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const v = front[row + x];
        if (!v) continue;
        const ox = Math.round(offX + x * sxScale);
        const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale);
        if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
        const idx = oy * S + ox;
        // Subtle crisp corner bevel line separating front-left face from sunlit top & shaded right
        const topEdge = !front[(y - 1) * W + x];
        const rightEdge = !front[row + x + 1];
        if (topEdge) {
          tmp[idx] = tint(v, 1.08, 1.06, 1.02, 16);
          kind[idx] = 1;
        } else if (rightEdge) {
          tmp[idx] = tint(v, 0.78, 0.74, 0.86, 0);
          kind[idx] = 4;
        } else {
          tmp[idx] = v;
          kind[idx] = 1;
        }
      }
    }
    // Step 3: Fill tiny 1px rounding gaps caused by shear resampling without blurring
    const fill = tmp.slice();
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (fill[i]) continue;
        const l = fill[i - 1], r = fill[i + 1], u = fill[i - S], d = fill[i + S];
        if ((l && r) || (u && d)) {
          tmp[i] = l || u || r || d;
        }
      }
    }
    // Step 4: Copy pixels + crisp 1px dark plum outer silhouette outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) px[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) px[i] = INK;
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const sway = Math.sin(t * Math.PI * 2);
      // 5 colorful fletched arrows poking up from slanted quiver!
      const arrows = [
        { ox: -9, ang: -0.22, f: 'r0', len: 24 },
        { ox: -4, ang: -0.10, f: 'y0', len: 28 },
        { ox: 1, ang: 0.02, f: 't0', len: 26 },
        { ox: 6, ang: 0.14, f: 'o0', len: 29 },
        { ox: 10, ang: 0.24, f: 'w2', len: 23 }
      ];
      for (let i = 0; i < arrows.length; i++) {
        const ar = arrows[i];
        const a = ar.ang + sway * 0.03 * (i % 2 ? 1 : -1);
        const bx = 34 + ar.ox, by = 32;
        const tx = bx + Math.sin(a) * ar.len, ty = by - Math.cos(a) * ar.len;
        // Carbon shaft
        line(bx, by, tx, ty, 's0', 1.4);
        // Colorful feathered fletching vanes
        const mx = bx + Math.sin(a) * (ar.len - 8), my = by - Math.cos(a) * (ar.len - 8);
        const nx = Math.cos(a), ny = Math.sin(a);
        poly([[mx, my], [tx - Math.sin(a) * 1.5, ty + Math.cos(a) * 1.5], [tx - nx * 4, ty - ny * 4], [mx - nx * 3.5, my - ny * 3.5]], ar.f);
        poly([[mx, my], [tx - Math.sin(a) * 1.5, ty + Math.cos(a) * 1.5], [tx + nx * 4, ty + ny * 4], [mx + nx * 3.5, my + ny * 3.5]], i % 2 ? 'w2' : ar.f);
        // Gleaming gold arrowhead nock tip
        disc(tx, ty, 1.8, 'g2');
        pt(tx, ty, 'w2');
      }
      // Subtle sport tripod rear leg
      cap(33, 52, 19, 63, 1.8, 1.5, 's0');
      cap(41, 52, 54, 63, 1.8, 1.5, 's0');
      // Blue & white competition quiver cylinder slanted gently
      const qPts = [[22, 29], [46, 29], [42, 62], [26, 62]];
      poly(qPts, (x, y) => {
        const u = (x - 34) / 11;
        // Vivid sporty white diagonal stripe band
        const stripe = Math.abs((y - 42) - (x - 34) * 0.35) < 4.5;
        if (stripe) return u > 0.35 ? 'w0' : u < -0.25 ? 'w2' : 'w1';
        return ramp(['b0', 'b1', 'b2', 'b3'], clamp(0.62 - u * 0.45, 0, 1), x, y, 0.1);
      });
      // Outer zipper pocket on front
      rbox(34, 52, 5.8, 6.2, 1.8, (x, y, u, v) => v < -0.6 ? 'b3' : u > 0.4 ? 'b0' : 'b1');
      // Oval mouth rim of quiver
      oval(34, 29, 13, 4.2, (x, y, u, v) => Math.abs(v) > 0.55 ? 'w1' : 'b0');
      // Gold glint twinkling near arrow tips
      if (Math.sin(t * Math.PI * 4) > 0.2) star(41, 10, 2, 'g1', 'g2');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    front.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return archery_quiver_stand_iso;
},
function(){
const amber_glass_suncatcher_iso = (() => {
  // 琥珀ガラスの窓飾り iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 5;
  const SCALE = 0.92;
  const PAL = {"K":"#26171d","g0":"#784812","g1":"#c48320","g2":"#f5c242","g3":"#fff3a8","a0":"#702a0c","a1":"#b84b14","a2":"#e87e1e","a3":"#ffb838","a4":"#fff08a"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const front = new Uint32Array(W * W);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= W - 1) return;
    const v = col(c); if (v) front[yi * W + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= W) return 0;
    return front[yi * W + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c); if (!v) return;
    for (let j = y0; j < y1; j++) if (j >= 1 && j < W - 1)
      for (let i = x0; i < x1; i++) if (i >= 1 && i < W - 1) front[j * W + i] = v;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang), br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++)
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx, v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++)
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t, d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
  }
  function poly(pts, c) {
    let minX = W, minY = W, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++)
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++)
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) { pt(ri + i, rj, c); pt(ri, rj + i, c); }
    if (cCore) pt(ri, rj, cCore);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function tint(abgr, multR, multG, multB, add) {
    const r = clamp(Math.round((abgr & 255) * multR + add), 18, 255);
    const g = clamp(Math.round(((abgr >> 8) & 255) * multG + add * 0.92), 14, 255);
    const b = clamp(Math.round(((abgr >> 16) & 255) * multB + add * 0.72), 26, 255);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  const INK = 0xff261b29; // #291b26 crisp dark iso plum outline
  function outline() {
    // True 2:1 isometric projection:
    // Project front-left wall plane with slope dy = +0.40 * dx, and extrude receding 3D volume
    // along the true 2:1 isometric depth axis (+1, -0.5) with sunlit Top, mid Left, cool-dark Right faces!
    const tmp = new Uint32Array(S * S);
    const kind = new Uint8Array(S * S); // 1=front-left, 2=side-right(dark), 3=top(bright), 4=edge-seam
    const sxScale = SCALE;
    const syScale = SCALE;
    const shearY = 0.42; // classic ~2:1 iso left face angle
    const offX = S * 0.5 - (W * 0.5) * sxScale - DEPTH * 0.45;
    const offY = S * 0.5 - (W * 0.5) * syScale + DEPTH * 0.25;
    // Step 1: Extrude back-to-front along (+dx, -dx/2)
    for (let k = DEPTH; k >= 1; k--) {
      const ex = k;
      const ey = -Math.round(k * 0.5);
      const isBackRim = k === DEPTH;
      for (let y = 1; y < W - 1; y++) {
        const row = y * W;
        for (let x = 1; x < W - 1; x++) {
          const v = front[row + x];
          if (!v) continue;
          const ox = Math.round(offX + x * sxScale + ex);
          const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale + ey);
          if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
          const idx = oy * S + ox;
          // Distinguish upward-facing TOP surface vs receding RIGHT-side shadow wall!
          const exposedTop = !front[(y - 1) * W + x];
          const exposedRight = !front[row + x + 1];
          if (exposedTop) {
            tmp[idx] = tint(v, 1.12, 1.10, 1.02, 26 + (isBackRim ? -10 : 0));
            kind[idx] = 3;
          } else if (exposedRight) {
            tmp[idx] = tint(v, 0.56, 0.52, 0.68, -4);
            kind[idx] = 2;
          } else if (isBackRim) {
            tmp[idx] = tint(v, 0.64, 0.60, 0.74, -2);
            kind[idx] = 2;
          }
        }
      }
    }
    // Step 2: Paint crisp front-left isometric wall plane!
    for (let y = 1; y < W - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const v = front[row + x];
        if (!v) continue;
        const ox = Math.round(offX + x * sxScale);
        const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale);
        if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
        const idx = oy * S + ox;
        // Subtle crisp corner bevel line separating front-left face from sunlit top & shaded right
        const topEdge = !front[(y - 1) * W + x];
        const rightEdge = !front[row + x + 1];
        if (topEdge) {
          tmp[idx] = tint(v, 1.08, 1.06, 1.02, 16);
          kind[idx] = 1;
        } else if (rightEdge) {
          tmp[idx] = tint(v, 0.78, 0.74, 0.86, 0);
          kind[idx] = 4;
        } else {
          tmp[idx] = v;
          kind[idx] = 1;
        }
      }
    }
    // Step 3: Fill tiny 1px rounding gaps caused by shear resampling without blurring
    const fill = tmp.slice();
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (fill[i]) continue;
        const l = fill[i - 1], r = fill[i + 1], u = fill[i - S], d = fill[i + S];
        if ((l && r) || (u && d)) {
          tmp[i] = l || u || r || d;
        }
      }
    }
    // Step 4: Copy pixels + crisp 1px dark plum outer silhouette outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) px[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) px[i] = INK;
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const turn = Math.cos(t * Math.PI * 2);
      const rx = Math.max(4, Math.abs(turn) * 18);
      const cx = 36, cy = 32;
      // Top hanging gold ring & chain
      oval(cx, 10, 3.2, 3.2, (x, y, u, v) => Math.hypot(u, v) > 0.5 ? 'g2' : 0);
      line(cx, 12, cx, 15, 'g2', 1.4);
      // Outer circular gold filigree hoop rotating gently
      oval(cx, cy, rx + 2, 18.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.85) return 0;
        return u + v < 0 ? 'g3' : 'g1';
      });
      // Multi-faceted honey-amber cut glass diamond core inside hoop
      const coreW = Math.max(3, rx * 0.72);
      poly([[cx, cy - 13], [cx + coreW, cy], [cx, cy + 13], [cx - coreW, cy]], (x, y) => {
        const dx = (x - cx) / coreW, dy = (y - cy) / 13;
        if (dx < 0 && dy < 0) return 'a4';
        if (dx > 0 && dy < 0) return 'a3';
        if (dx < 0 && dy >= 0) return 'a2';
        return 'a1';
      });
      // Facet inner diamond glint lines
      line(cx - coreW, cy, cx + coreW, cy, 'g2');
      line(cx, cy - 13, cx, cy + 13, 'g2');
      poly([[cx, cy - 6], [cx + coreW * 0.45, cy], [cx, cy + 6], [cx - coreW * 0.45, cy]], (x, y) => x < cx ? 'a4' : 'a3');
      // 3 hanging amber teardrop crystals below hoop
      const drops = [[-11, 56, 3.2], [0, 62, 4.4], [11, 56, 3.2]];
      for (const [ox, dy, dr] of drops) {
        const px = cx + ox * Math.max(0.3, Math.abs(turn));
        line(px, cy + 16, px, dy - dr, 'g2');
        oval(px, dy, dr * 0.82, dr * 1.35, (x, y, u, v) => (u + v < -0.25) ? 'a4' : (u > 0.3) ? 'a0' : 'a2');
      }
      // Bursting warm gold light motes twinkling around suncatcher
      for (let i = 0; i < 4; i++) {
        const a = t * Math.PI * 2 + i * Math.PI / 2;
        const r = 21 + Math.sin(t * Math.PI * 4 + i) * 3;
        const sx = cx + Math.cos(a) * r, sy = cy + Math.sin(a) * (r * 0.85);
        star(sx, sy, (i + Math.floor(t * 8)) % 2 === 0 ? 2 : 1, 'g2', 'a4');
      }
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    front.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return amber_glass_suncatcher_iso;
},
function(){
const ceramic_ocarina_bird_iso = (() => {
  // 小鳥形の陶器オカリナ iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 9;
  const SCALE = 0.9;
  const PAL = {"K":"#1c2030","s0":"#1f4f85","s1":"#3583c4","s2":"#6bb8eb","s3":"#b2e4ff","s4":"#f2fcff","c0":"#c7b8a8","c1":"#ece4d6","c2":"#fffcf5","y0":"#b8761c","y1":"#f5be3e","y2":"#fff08a","n0":"#ff70a6","n1":"#ffe066"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const front = new Uint32Array(W * W);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= W - 1) return;
    const v = col(c); if (v) front[yi * W + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= W) return 0;
    return front[yi * W + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c); if (!v) return;
    for (let j = y0; j < y1; j++) if (j >= 1 && j < W - 1)
      for (let i = x0; i < x1; i++) if (i >= 1 && i < W - 1) front[j * W + i] = v;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang), br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++)
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx, v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++)
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t, d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
  }
  function poly(pts, c) {
    let minX = W, minY = W, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++)
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++)
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) { pt(ri + i, rj, c); pt(ri, rj + i, c); }
    if (cCore) pt(ri, rj, cCore);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function tint(abgr, multR, multG, multB, add) {
    const r = clamp(Math.round((abgr & 255) * multR + add), 18, 255);
    const g = clamp(Math.round(((abgr >> 8) & 255) * multG + add * 0.92), 14, 255);
    const b = clamp(Math.round(((abgr >> 16) & 255) * multB + add * 0.72), 26, 255);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  const INK = 0xff261b29; // #291b26 crisp dark iso plum outline
  function outline() {
    // True 2:1 isometric projection:
    // Project front-left wall plane with slope dy = +0.40 * dx, and extrude receding 3D volume
    // along the true 2:1 isometric depth axis (+1, -0.5) with sunlit Top, mid Left, cool-dark Right faces!
    const tmp = new Uint32Array(S * S);
    const kind = new Uint8Array(S * S); // 1=front-left, 2=side-right(dark), 3=top(bright), 4=edge-seam
    const sxScale = SCALE;
    const syScale = SCALE;
    const shearY = 0.42; // classic ~2:1 iso left face angle
    const offX = S * 0.5 - (W * 0.5) * sxScale - DEPTH * 0.45;
    const offY = S * 0.5 - (W * 0.5) * syScale + DEPTH * 0.25;
    // Step 1: Extrude back-to-front along (+dx, -dx/2)
    for (let k = DEPTH; k >= 1; k--) {
      const ex = k;
      const ey = -Math.round(k * 0.5);
      const isBackRim = k === DEPTH;
      for (let y = 1; y < W - 1; y++) {
        const row = y * W;
        for (let x = 1; x < W - 1; x++) {
          const v = front[row + x];
          if (!v) continue;
          const ox = Math.round(offX + x * sxScale + ex);
          const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale + ey);
          if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
          const idx = oy * S + ox;
          // Distinguish upward-facing TOP surface vs receding RIGHT-side shadow wall!
          const exposedTop = !front[(y - 1) * W + x];
          const exposedRight = !front[row + x + 1];
          if (exposedTop) {
            tmp[idx] = tint(v, 1.12, 1.10, 1.02, 26 + (isBackRim ? -10 : 0));
            kind[idx] = 3;
          } else if (exposedRight) {
            tmp[idx] = tint(v, 0.56, 0.52, 0.68, -4);
            kind[idx] = 2;
          } else if (isBackRim) {
            tmp[idx] = tint(v, 0.64, 0.60, 0.74, -2);
            kind[idx] = 2;
          }
        }
      }
    }
    // Step 2: Paint crisp front-left isometric wall plane!
    for (let y = 1; y < W - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const v = front[row + x];
        if (!v) continue;
        const ox = Math.round(offX + x * sxScale);
        const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale);
        if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
        const idx = oy * S + ox;
        // Subtle crisp corner bevel line separating front-left face from sunlit top & shaded right
        const topEdge = !front[(y - 1) * W + x];
        const rightEdge = !front[row + x + 1];
        if (topEdge) {
          tmp[idx] = tint(v, 1.08, 1.06, 1.02, 16);
          kind[idx] = 1;
        } else if (rightEdge) {
          tmp[idx] = tint(v, 0.78, 0.74, 0.86, 0);
          kind[idx] = 4;
        } else {
          tmp[idx] = v;
          kind[idx] = 1;
        }
      }
    }
    // Step 3: Fill tiny 1px rounding gaps caused by shear resampling without blurring
    const fill = tmp.slice();
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (fill[i]) continue;
        const l = fill[i - 1], r = fill[i + 1], u = fill[i - S], d = fill[i + S];
        if ((l && r) || (u && d)) {
          tmp[i] = l || u || r || d;
        }
      }
    }
    // Step 4: Copy pixels + crisp 1px dark plum outer silhouette outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) px[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) px[i] = INK;
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const bob = Math.sin(t * Math.PI * 2) * 1.8;
      const cx = 36, cy = 41 + bob;
      // Curved ceramic bird tail mouthpiece (left-up)
      poly([[22, cy - 3], [9, cy - 13], [14, cy - 17], [28, cy - 9]], (x, y) => y < cy - 11 ? 's3' : 's1');
      // Round chubby glossy sky-blue bird body
      oval(cx, cy, 19, 14.5, (x, y, u, v) => {
        // Creamy glazed underside belly
        if (v > 0.35 - u * 0.15) return ramp(['c0', 'c1', 'c2'], clamp(0.65 - v * 0.35 - u * 0.2, 0, 1), x, y, 0.08);
        return ramp(['s0', 's1', 's2', 's3', 's4'], clamp(0.58 - v * 0.55 - u * 0.22, 0, 1), x, y, 0.1);
      });
      // Cute rounded bird head puff on right
      disc(cx + 12, cy - 10, 9.5, (x, y, dx, dy) => ramp(['s0', 's1', 's2', 's3', 's4'], clamp(0.62 - dy * 0.055 - dx * 0.03, 0, 1), x, y, 0.1));
      // Cute ceramic beak pointing right
      poly([[cx + 20, cy - 11], [cx + 28, cy - 8], [cx + 20, cy - 5]], (x, y) => y < cy - 8 ? 'y2' : 'y0');
      // Painted dark bead eye + specular dot
      disc(cx + 15, cy - 12, 2.0, 'K'); pt(cx + 14.5, cy - 12.8, 's4');
      // Tucked sculpted wing bulge
      rotOval(cx - 2, cy - 1, 9.5, 5.6, -0.18, (x, y, u, v) => v < -0.4 ? 's3' : v > 0.5 ? 's0' : 's2');
      // Finger holes along the bird's flank
      for (const [hx, hy, hr] of [[cx - 9, cy - 1, 1.9], [cx - 4, cy + 4, 2.1], [cx + 2, cy + 5, 2.0], [cx + 8, cy + 2, 1.8]]) {
        disc(hx, hy, hr, 'K');
        pt(hx, hy + hr, 's3');
      }
      // Glossy glaze highlight arcs
      rotOval(cx + 8, cy - 15, 3.6, 1.6, -0.4, 's4');
      rotOval(cx - 10, cy - 7, 4.5, 1.8, -0.25, 's4');
      // Floating musical notes & sound sparkles rising upward
      const drawNote = (nx, ny, c) => {
        oval(nx, ny, 2.5, 1.9, c);
        rect(nx + 1.5, ny - 7, 1.5, 7, c);
        rect(nx + 1.5, ny - 7, 4.5, 1.8, c);
      };
      for (let i = 0; i < 2; i++) {
        const u = (t + i * 0.5) % 1;
        const ny = 24 - u * 15;
        const nx = 26 + i * 16 + Math.sin(u * Math.PI * 2) * 3;
        if (u < 0.85) drawNote(nx, ny, i === 0 ? 'n0' : 'n1');
      }
      star(22 + Math.sin(t * Math.PI * 4) * 2, 14, 1, 's3', 's4');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    front.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ceramic_ocarina_bird_iso;
},
function(){
const raw_indigo_leaves_iso = (() => {
  // 摘みたての藍の生葉束 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 6;
  const SCALE = 0.98;
  const PAL = {"K":"#171f26","l0":"#0f3640","l1":"#1b5a63","l2":"#2d8585","l3":"#5bb8a8","l4":"#9ee6cd","r0":"#6e4522","r1":"#a8703b","r2":"#ddb06f","d0":"#162f6e","d1":"#2864c4","d2":"#6ec4ff","d3":"#e8f8ff"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const front = new Uint32Array(W * W);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= W - 1) return;
    const v = col(c); if (v) front[yi * W + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= W) return 0;
    return front[yi * W + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c); if (!v) return;
    for (let j = y0; j < y1; j++) if (j >= 1 && j < W - 1)
      for (let i = x0; i < x1; i++) if (i >= 1 && i < W - 1) front[j * W + i] = v;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang), br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++)
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx, v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++)
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t, d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
  }
  function poly(pts, c) {
    let minX = W, minY = W, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++)
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++)
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) { pt(ri + i, rj, c); pt(ri, rj + i, c); }
    if (cCore) pt(ri, rj, cCore);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function tint(abgr, multR, multG, multB, add) {
    const r = clamp(Math.round((abgr & 255) * multR + add), 18, 255);
    const g = clamp(Math.round(((abgr >> 8) & 255) * multG + add * 0.92), 14, 255);
    const b = clamp(Math.round(((abgr >> 16) & 255) * multB + add * 0.72), 26, 255);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  const INK = 0xff261b29; // #291b26 crisp dark iso plum outline
  function outline() {
    // True 2:1 isometric projection:
    // Project front-left wall plane with slope dy = +0.40 * dx, and extrude receding 3D volume
    // along the true 2:1 isometric depth axis (+1, -0.5) with sunlit Top, mid Left, cool-dark Right faces!
    const tmp = new Uint32Array(S * S);
    const kind = new Uint8Array(S * S); // 1=front-left, 2=side-right(dark), 3=top(bright), 4=edge-seam
    const sxScale = SCALE;
    const syScale = SCALE;
    const shearY = 0.42; // classic ~2:1 iso left face angle
    const offX = S * 0.5 - (W * 0.5) * sxScale - DEPTH * 0.45;
    const offY = S * 0.5 - (W * 0.5) * syScale + DEPTH * 0.25;
    // Step 1: Extrude back-to-front along (+dx, -dx/2)
    for (let k = DEPTH; k >= 1; k--) {
      const ex = k;
      const ey = -Math.round(k * 0.5);
      const isBackRim = k === DEPTH;
      for (let y = 1; y < W - 1; y++) {
        const row = y * W;
        for (let x = 1; x < W - 1; x++) {
          const v = front[row + x];
          if (!v) continue;
          const ox = Math.round(offX + x * sxScale + ex);
          const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale + ey);
          if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
          const idx = oy * S + ox;
          // Distinguish upward-facing TOP surface vs receding RIGHT-side shadow wall!
          const exposedTop = !front[(y - 1) * W + x];
          const exposedRight = !front[row + x + 1];
          if (exposedTop) {
            tmp[idx] = tint(v, 1.12, 1.10, 1.02, 26 + (isBackRim ? -10 : 0));
            kind[idx] = 3;
          } else if (exposedRight) {
            tmp[idx] = tint(v, 0.56, 0.52, 0.68, -4);
            kind[idx] = 2;
          } else if (isBackRim) {
            tmp[idx] = tint(v, 0.64, 0.60, 0.74, -2);
            kind[idx] = 2;
          }
        }
      }
    }
    // Step 2: Paint crisp front-left isometric wall plane!
    for (let y = 1; y < W - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const v = front[row + x];
        if (!v) continue;
        const ox = Math.round(offX + x * sxScale);
        const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale);
        if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
        const idx = oy * S + ox;
        // Subtle crisp corner bevel line separating front-left face from sunlit top & shaded right
        const topEdge = !front[(y - 1) * W + x];
        const rightEdge = !front[row + x + 1];
        if (topEdge) {
          tmp[idx] = tint(v, 1.08, 1.06, 1.02, 16);
          kind[idx] = 1;
        } else if (rightEdge) {
          tmp[idx] = tint(v, 0.78, 0.74, 0.86, 0);
          kind[idx] = 4;
        } else {
          tmp[idx] = v;
          kind[idx] = 1;
        }
      }
    }
    // Step 3: Fill tiny 1px rounding gaps caused by shear resampling without blurring
    const fill = tmp.slice();
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (fill[i]) continue;
        const l = fill[i - 1], r = fill[i + 1], u = fill[i - S], d = fill[i + S];
        if ((l && r) || (u && d)) {
          tmp[i] = l || u || r || d;
        }
      }
    }
    // Step 4: Copy pixels + crisp 1px dark plum outer silhouette outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) px[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) px[i] = INK;
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const sway = Math.sin(t * Math.PI * 2) * 1.4;
      const cx = 36;
      // Bundle of fresh deep blue-green indigo leaves fanning upward
      const leaf = (bx, by, ang, len, wid, bright) => {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const br = len + 2;
        for (let y = Math.floor(by - br); y <= Math.ceil(by + br); y++) {
          for (let x = Math.floor(bx - br); x <= Math.ceil(bx + br); x++) {
            const dx = x - bx, dy = y - by;
            const along = (dx * ca + dy * sa) / len;
            const across = (-dx * sa + dy * ca) / wid;
            if (along < 0 || along > 1) continue;
            const profile = Math.sin(along * Math.PI) * (1 - along * 0.2);
            if (Math.abs(across) > profile) continue;
            if (Math.abs(across) < 0.08) { pt(x, y, 'l4'); continue; }
            const v = 0.55 + bright * 0.18 - Math.abs(across) * 0.35 + (across < 0 ? 0.15 : -0.15);
            pt(x, y, ramp(['l0', 'l1', 'l2', 'l3', 'l4'], clamp(v, 0, 1), x, y, 0.14));
          }
        }
      };
      // Stems gathered at bottom-right
      cap(cx - 2, 42, cx - 10 + sway, 62, 1.8, 1.2, 'l0');
      cap(cx, 42, cx + sway, 63, 1.8, 1.2, 'l1');
      cap(cx + 2, 42, cx + 10 + sway, 60, 1.8, 1.2, 'l0');
      // Layered bouquet of 7 pointed ovate indigo leaves
      leaf(cx - 4, 44, -2.3 + sway * 0.03, 28, 8.5, -0.4);
      leaf(cx + 4, 44, -0.8 + sway * 0.03, 28, 8.5, -0.3);
      leaf(cx - 2, 44, -1.9 + sway * 0.02, 31, 9.5, 0.1);
      leaf(cx + 2, 44, -1.2 + sway * 0.02, 32, 9.5, 0.2);
      leaf(cx, 45, -1.55 + sway * 0.02, 34, 10.5, 0.5);
      // Coiled warm hemp twine tie wrapping stems tightly
      for (let i = -2; i <= 2; i++) {
        line(cx - 7, 45 + i * 1.8, cx + 7, 45 + i * 1.8, i & 1 ? 'r0' : 'r2', 1.8);
      }
      // Hanging deep indigo dewdrop forming on lowest left leaf tip & dripping
      const dropPhase = (t * 1.2) % 1;
      const tipX = 16, tipY = 30;
      if (dropPhase < 0.55) {
        const sc = 0.6 + (dropPhase / 0.55) * 1.8;
        oval(tipX, tipY + sc, sc * 0.9, sc * 1.3, (x, y, u, v) => (u + v < -0.3) ? 'd3' : 'd1');
      } else {
        const f = (dropPhase - 0.55) / 0.45;
        const dy = tipY + 2 + f * f * 33;
        if (dy < 64) {
          oval(tipX, dy, 2.0, 2.8, (x, y, u, v) => v < -0.2 ? 'd3' : 'd1');
          pt(tipX - 1, dy - 1, 'd3');
        }
      }
      // Tiny sparkle on top leaf
      if (Math.sin(t * Math.PI * 4) > 0.3) star(36, 17, 2, 'l3', 'd3');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    front.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return raw_indigo_leaves_iso;
},
function(){
const copper_tea_canister_iso = (() => {
  // 鎚目模様の銅製茶筒 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 11;
  const SCALE = 0.8;
  const PAL = {"K":"#26141a","c0":"#54221b","c1":"#8f3d28","c2":"#c9653c","c3":"#ee9b68","c4":"#ffdfc0","b0":"#8a5d20","b1":"#d9a43c","b2":"#ffe484","t0":"#1f4f28","t1":"#3b823c","t2":"#82c75a","s0":"#d8f5d0","s1":"#f5fff2"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const front = new Uint32Array(W * W);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= W - 1) return;
    const v = col(c); if (v) front[yi * W + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= W) return 0;
    return front[yi * W + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c); if (!v) return;
    for (let j = y0; j < y1; j++) if (j >= 1 && j < W - 1)
      for (let i = x0; i < x1; i++) if (i >= 1 && i < W - 1) front[j * W + i] = v;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang), br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++)
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx, v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++)
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t, d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
  }
  function poly(pts, c) {
    let minX = W, minY = W, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++)
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++)
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) { pt(ri + i, rj, c); pt(ri, rj + i, c); }
    if (cCore) pt(ri, rj, cCore);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function tint(abgr, multR, multG, multB, add) {
    const r = clamp(Math.round((abgr & 255) * multR + add), 18, 255);
    const g = clamp(Math.round(((abgr >> 8) & 255) * multG + add * 0.92), 14, 255);
    const b = clamp(Math.round(((abgr >> 16) & 255) * multB + add * 0.72), 26, 255);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  const INK = 0xff261b29; // #291b26 crisp dark iso plum outline
  function outline() {
    // True 2:1 isometric projection:
    // Project front-left wall plane with slope dy = +0.40 * dx, and extrude receding 3D volume
    // along the true 2:1 isometric depth axis (+1, -0.5) with sunlit Top, mid Left, cool-dark Right faces!
    const tmp = new Uint32Array(S * S);
    const kind = new Uint8Array(S * S); // 1=front-left, 2=side-right(dark), 3=top(bright), 4=edge-seam
    const sxScale = SCALE;
    const syScale = SCALE;
    const shearY = 0.42; // classic ~2:1 iso left face angle
    const offX = S * 0.5 - (W * 0.5) * sxScale - DEPTH * 0.45;
    const offY = S * 0.5 - (W * 0.5) * syScale + DEPTH * 0.25;
    // Step 1: Extrude back-to-front along (+dx, -dx/2)
    for (let k = DEPTH; k >= 1; k--) {
      const ex = k;
      const ey = -Math.round(k * 0.5);
      const isBackRim = k === DEPTH;
      for (let y = 1; y < W - 1; y++) {
        const row = y * W;
        for (let x = 1; x < W - 1; x++) {
          const v = front[row + x];
          if (!v) continue;
          const ox = Math.round(offX + x * sxScale + ex);
          const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale + ey);
          if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
          const idx = oy * S + ox;
          // Distinguish upward-facing TOP surface vs receding RIGHT-side shadow wall!
          const exposedTop = !front[(y - 1) * W + x];
          const exposedRight = !front[row + x + 1];
          if (exposedTop) {
            tmp[idx] = tint(v, 1.12, 1.10, 1.02, 26 + (isBackRim ? -10 : 0));
            kind[idx] = 3;
          } else if (exposedRight) {
            tmp[idx] = tint(v, 0.56, 0.52, 0.68, -4);
            kind[idx] = 2;
          } else if (isBackRim) {
            tmp[idx] = tint(v, 0.64, 0.60, 0.74, -2);
            kind[idx] = 2;
          }
        }
      }
    }
    // Step 2: Paint crisp front-left isometric wall plane!
    for (let y = 1; y < W - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const v = front[row + x];
        if (!v) continue;
        const ox = Math.round(offX + x * sxScale);
        const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale);
        if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
        const idx = oy * S + ox;
        // Subtle crisp corner bevel line separating front-left face from sunlit top & shaded right
        const topEdge = !front[(y - 1) * W + x];
        const rightEdge = !front[row + x + 1];
        if (topEdge) {
          tmp[idx] = tint(v, 1.08, 1.06, 1.02, 16);
          kind[idx] = 1;
        } else if (rightEdge) {
          tmp[idx] = tint(v, 0.78, 0.74, 0.86, 0);
          kind[idx] = 4;
        } else {
          tmp[idx] = v;
          kind[idx] = 1;
        }
      }
    }
    // Step 3: Fill tiny 1px rounding gaps caused by shear resampling without blurring
    const fill = tmp.slice();
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (fill[i]) continue;
        const l = fill[i - 1], r = fill[i + 1], u = fill[i - S], d = fill[i + S];
        if ((l && r) || (u && d)) {
          tmp[i] = l || u || r || d;
        }
      }
    }
    // Step 4: Copy pixels + crisp 1px dark plum outer silhouette outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) px[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) px[i] = INK;
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 60) / 60;
      const lift = Math.max(0, Math.sin(t * Math.PI * 2)) * 13;
      const cx = 36;
      // Cylindrical reddish-copper tea canister body with hammered dimples!
      rbox(cx, 46, 15.5, 16, 2.5, (x, y, u, v) => {
        if (v > 0.85) return 'c0';
        const gx = Math.floor(x / 5), gy = Math.floor(y / 5);
        const cx2 = (gx + 0.5) * 5, cy2 = (gy + 0.5) * 5;
        const dimp = (Math.hypot(x - cx2, y - cy2) < 2.2) ? (h2(gx, gy) - 0.4) * 0.25 : 0;
        const sheen = Math.exp(-Math.pow((u + 0.38) * 3.8, 2)) * 0.42;
        return ramp(['c0', 'c1', 'c2', 'c3', 'c4'], clamp(0.45 - u * 0.35 + sheen + dimp, 0, 1), x, y, 0.08);
      });
      // Bottom rolled lip shadow
      oval(cx, 61, 15.5, 3.6, (x, y, u, v) => v > 0.2 ? 'c0' : 'c2');
      // Brass inner collar rim revealed as lid lifts!
      rbox(cx, 28, 13.5, 4.5, 1.5, (x, y, u) => u < -0.3 ? 'b2' : u > 0.4 ? 'b0' : 'b1');
      // Lush green tea leaves heaped inside open top
      oval(cx, 25, 12.2, 3.4, (x, y, u) => ((x + y) & 1) ? 't1' : u < 0 ? 't2' : 't0');
      // Fragrant curling pale-green tea steam drifting up when open
      if (lift > 2.5) {
        for (let i = 0; i < 3; i++) {
          const u = ((t * 2) + i / 3) % 1;
          const sy = 25 - u * 11;
          const sx = cx + (i - 1) * 6 + Math.sin(u * Math.PI * 2 + i) * 2.5;
          disc(sx, sy, 2.2 - u * 0.8, i & 1 ? 's1' : 's0');
        }
      }
      // Removable hammered copper dome lid rising gracefully
      const ly = 21 - lift;
      rbox(cx, ly + 3, 16, 4.2, 1.6, (x, y, u) => {
        const sheen = Math.exp(-Math.pow((u + 0.38) * 3.8, 2)) * 0.4;
        return ramp(['c0', 'c1', 'c2', 'c3', 'c4'], clamp(0.48 - u * 0.35 + sheen, 0, 1), x, y, 0.08);
      });
      oval(cx, ly - 1, 16, 4.2, (x, y, u, v) => v < -0.2 ? 'c4' : ramp(['c1', 'c2', 'c3'], clamp(0.65 - u * 0.4, 0, 1), x, y, 0.1));
      // Small brass top finial knob on lid
      oval(cx, ly - 4, 3.8, 2.1, (x, y, u, v) => v < 0 ? 'b2' : 'b0');
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    front.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return copper_tea_canister_iso;
},
function(){
const prism_star_burst_iso = (() => {
  // 七色星の炸裂エフェクト iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 5;
  const SCALE = 0.8;
  const PAL = {"K":"#201830","w":"#ffffff","y":"#ffe44d","r":"#ff425e","b":"#3399ff","c":"#48f0f0","m":"#e85cff","g":"#5cff78"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const front = new Uint32Array(W * W);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function col(c) { return typeof c === "number" ? c : P[c] || 0; }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= W - 1) return;
    const v = col(c); if (v) front[yi * W + xi] = v;
  }
  function get(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= W) return 0;
    return front[yi * W + xi];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const v = col(c); if (!v) return;
    for (let j = y0; j < y1; j++) if (j >= 1 && j < W - 1)
      for (let i = x0; i < x1; i++) if (i >= 1 && i < W - 1) front[j * W + i] = v;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) pt(x, y, typeof c === "function" ? c(x, y, dx, dy) : c);
      }
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang), br = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - br); y <= Math.ceil(cy + br); y++)
      for (let x = Math.floor(cx - br); x <= Math.ceil(cx + br); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / rx, v = (dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c, th) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    const r = th ? th * 0.5 : 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + dx * t, y = y0 + dy * t;
      if (r > 0.6) disc(x, y, r, typeof c === "function" ? c(x, y, t) : c);
      else pt(x, y, typeof c === "function" ? c(x, y, t) : c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, rm = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++)
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t, d = Math.hypot(x - cx, y - cy);
        if (d <= r) pt(x, y, typeof c === "function" ? c(x, y, t, d / (r || 1), x - cx, y - cy) : c);
      }
  }
  function poly(pts, c) {
    let minX = W, minY = W, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++)
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) pt(x, y, typeof c === "function" ? c(x, y) : c);
      }
  }
  function rbox(cx, cy, hw, hh, r, c) {
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++)
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
        if (qx * qx + qy * qy <= r * r) pt(x, y, typeof c === "function" ? c(x, y, (x - cx) / hw, (y - cy) / hh) : c);
      }
  }
  function star(cx, cy, r, c, cCore) {
    const ri = Math.round(cx), rj = Math.round(cy), rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) { pt(ri + i, rj, c); pt(ri, rj + i, c); }
    if (cCore) pt(ri, rj, cCore);
  }
  function ramp(arr, v, x, y, amt) {
    const d = amt ? (bayer(x, y) - 0.5) * amt : 0;
    return arr[clamp(Math.floor(v * (arr.length - 1) + 0.5 + d), 0, arr.length - 1)];
  }
  function tint(abgr, multR, multG, multB, add) {
    const r = clamp(Math.round((abgr & 255) * multR + add), 18, 255);
    const g = clamp(Math.round(((abgr >> 8) & 255) * multG + add * 0.92), 14, 255);
    const b = clamp(Math.round(((abgr >> 16) & 255) * multB + add * 0.72), 26, 255);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  const INK = 0xff261b29; // #291b26 crisp dark iso plum outline
  function outline() {
    // True 2:1 isometric projection:
    // Project front-left wall plane with slope dy = +0.40 * dx, and extrude receding 3D volume
    // along the true 2:1 isometric depth axis (+1, -0.5) with sunlit Top, mid Left, cool-dark Right faces!
    const tmp = new Uint32Array(S * S);
    const kind = new Uint8Array(S * S); // 1=front-left, 2=side-right(dark), 3=top(bright), 4=edge-seam
    const sxScale = SCALE;
    const syScale = SCALE;
    const shearY = 0.42; // classic ~2:1 iso left face angle
    const offX = S * 0.5 - (W * 0.5) * sxScale - DEPTH * 0.45;
    const offY = S * 0.5 - (W * 0.5) * syScale + DEPTH * 0.25;
    // Step 1: Extrude back-to-front along (+dx, -dx/2)
    for (let k = DEPTH; k >= 1; k--) {
      const ex = k;
      const ey = -Math.round(k * 0.5);
      const isBackRim = k === DEPTH;
      for (let y = 1; y < W - 1; y++) {
        const row = y * W;
        for (let x = 1; x < W - 1; x++) {
          const v = front[row + x];
          if (!v) continue;
          const ox = Math.round(offX + x * sxScale + ex);
          const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale + ey);
          if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
          const idx = oy * S + ox;
          // Distinguish upward-facing TOP surface vs receding RIGHT-side shadow wall!
          const exposedTop = !front[(y - 1) * W + x];
          const exposedRight = !front[row + x + 1];
          if (exposedTop) {
            tmp[idx] = tint(v, 1.12, 1.10, 1.02, 26 + (isBackRim ? -10 : 0));
            kind[idx] = 3;
          } else if (exposedRight) {
            tmp[idx] = tint(v, 0.56, 0.52, 0.68, -4);
            kind[idx] = 2;
          } else if (isBackRim) {
            tmp[idx] = tint(v, 0.64, 0.60, 0.74, -2);
            kind[idx] = 2;
          }
        }
      }
    }
    // Step 2: Paint crisp front-left isometric wall plane!
    for (let y = 1; y < W - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const v = front[row + x];
        if (!v) continue;
        const ox = Math.round(offX + x * sxScale);
        const oy = Math.round(offY + y * syScale + (x - W * 0.5) * shearY * sxScale);
        if (ox < 2 || oy < 2 || ox >= S - 2 || oy >= S - 2) continue;
        const idx = oy * S + ox;
        // Subtle crisp corner bevel line separating front-left face from sunlit top & shaded right
        const topEdge = !front[(y - 1) * W + x];
        const rightEdge = !front[row + x + 1];
        if (topEdge) {
          tmp[idx] = tint(v, 1.08, 1.06, 1.02, 16);
          kind[idx] = 1;
        } else if (rightEdge) {
          tmp[idx] = tint(v, 0.78, 0.74, 0.86, 0);
          kind[idx] = 4;
        } else {
          tmp[idx] = v;
          kind[idx] = 1;
        }
      }
    }
    // Step 3: Fill tiny 1px rounding gaps caused by shear resampling without blurring
    const fill = tmp.slice();
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (fill[i]) continue;
        const l = fill[i - 1], r = fill[i + 1], u = fill[i - S], d = fill[i + S];
        if ((l && r) || (u && d)) {
          tmp[i] = l || u || r || d;
        }
      }
    }
    // Step 4: Copy pixels + crisp 1px dark plum outer silhouette outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) px[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) px[i] = INK;
      }
    }
  }
  const drawFrame = function(frame) {
      const t = (frame % 36) / 36;
      // Expanding briskly then converging back crisply (starts vivid & big on frame 0!)
      const e = 0.5 + 0.5 * Math.cos(t * Math.PI * 2);
      const rMain = 14 + e * 15;
      const cx = 36, cy = 36;
      const cols = ['r', 'y', 'g', 'c', 'b', 'm'];
      // 6 outer vibrant prismatic sharp star spikes
      for (let i = 0; i < 6; i++) {
        const a = t * Math.PI * 0.66 + i * (Math.PI / 3);
        const len = rMain * (i % 2 === 0 ? 1.0 : 0.78);
        const tx = cx + Math.cos(a) * len, ty = cy + Math.sin(a) * len;
        const nx = -Math.sin(a), ny = Math.cos(a);
        const bw = 4.2 + e * 1.4;
        poly([[cx + nx * bw, cy + ny * bw], [tx, ty], [cx - nx * bw, cy - ny * bw]], cols[i]);
        // Inner bright highlight ridge along spike
        line(cx, cy, cx + Math.cos(a) * len * 0.7, cy + Math.sin(a) * len * 0.7, 'w', 1.4);
      }
      // Blazing white core star flash
      for (let i = 0; i < 8; i++) {
        const a = -t * Math.PI + i * (Math.PI / 4);
        const l = (i % 2 === 0 ? 11 : 6) + e * 4;
        const nx = -Math.sin(a) * 2.5, ny = Math.cos(a) * 2.5;
        poly([[cx + nx, cy + ny], [cx + Math.cos(a) * l, cy + Math.sin(a) * l], [cx - nx, cy - ny]], 'w');
      }
      disc(cx, cy, 4.5 + e * 2.5, 'w');
      // Flying prism diamond shards around perimeter
      for (let i = 0; i < 8; i++) {
        const a = t * 1.8 + i * (Math.PI / 4) + 0.3;
        const dr = 11 + e * 19;
        const sx = cx + Math.cos(a) * dr, sy = cy + Math.sin(a) * dr;
        const s = 1.6 + (i % 2) * 1.1;
        poly([[sx, sy - s], [sx + s, sy], [sx, sy + s], [sx - s, sy]], cols[(i + 2) % 6]);
        pt(sx, sy, 'w');
      }
      outline('K');
    };
  return function(frame = 0) {
    px.fill(0);
    front.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return prism_star_burst_iso;
}
]);
