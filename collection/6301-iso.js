window.pixelBatch("6301-iso",[
function(){
const braided_side_tail_iso = (() => {
  // 肩に垂れる横三つ編み iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 5;
  const SCALE = 0.8;
  const PAL = {"K":"#251728","h0":"#4a2623","h1":"#6c392b","h2":"#945238","h3":"#be734c","h4":"#e29f6e","h5":"#f8cc9c","r0":"#6e192b","r1":"#b22936","r2":"#e24646","r3":"#ff7d6b","s0":"#5a3a4a","s1":"#9c6e68","s2":"#cfa088","s3":"#f2ccb0"};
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
      const a = (frame % 36) / 36 * Math.PI * 2;
      const sw = Math.sin(a);
      const sw2 = Math.sin(a - 0.8);
      // Small crown shoulder hair tuft top-left
      const hR = ['h0', 'h1', 'h2', 'h3', 'h4'];
      const segs = 6;
      let tieX = 0, tieY = 0;
      // Smooth upper hair crown connecting smoothly into first braid segment
      oval(21, 20, 12, 10, (x, y, u, v) => {
        if (v < -0.55) return 'h2';
        return ramp(hR, clamp(0.65 - v * 0.4 - u * 0.25, 0, 1), x, y, 0.16);
      });
      cap(14, 14, 26, 20, 7.2, 7.0, (x, y, t, d, dx, dy) => {
        const s = 0.68 - dy * 0.08 + Math.sin(x * 0.45 + y * 0.3) * 0.07;
        return ramp(hR, clamp(s, 0, 1), x, y, 0.14);
      });
      cap(20, 11, 30, 18, 5.2, 5.5, (x, y, t, d, dx, dy) => {
        return ramp(['h1', 'h2', 'h3', 'h4', 'h5'], clamp(0.62 - dy * 0.09, 0, 1), x, y, 0.1);
      });
      for (let i = 0; i < segs; i++) {
        const t = i / (segs - 1);
        const flex = t * t;
        const bx = 24 + i * 3.8 + sw * 2.8 * flex;
        const by = 22 + i * 4.8 - Math.sin(t * Math.PI) * 1.0 + Math.abs(sw) * 0.4 * flex;
        const sc = 0.92 - t * 0.26;
        const side = i % 2 === 0 ? -1 : 1;
        // Back overlapping plait strand
        rotOval(bx - side * 3.6 * sc, by - 1.1 * sc, 6.0 * sc, 4.2 * sc, side * 0.62, (x, y, u, v) => {
          const ridge = 1 - Math.abs(v) * 0.85;
          const sheen = (u < 0.1 && v < 0.0) ? 0.22 : 0;
          if (Math.abs(v) > 0.80) return 'h0';
          return ramp(hR, clamp(0.32 + ridge * 0.48 + sheen, 0, 1), x, y, 0.16);
        });
        // Front plump woven strand
        rotOval(bx + side * 3.0 * sc, by + 0.5 * sc, 6.2 * sc, 4.4 * sc, -side * 0.58, (x, y, u, v) => {
          const ridge = 1 - Math.abs(v) * 0.82;
          const hl = (u < -0.1 && v < 0.15) ? 0.26 : 0;
          const strand = Math.sin(v * 6) * 0.07;
          if (Math.abs(v) > 0.82) return 'h0';
          return ramp(['h0', 'h1', 'h2', 'h3', 'h4', 'h5'], clamp(0.34 + ridge * 0.45 + hl + strand, 0, 1), x, y, 0.14);
        });
        // Crisp dark V-plait weave shadow
        line(bx - side * 1.6 * sc, by - 0.6 * sc, bx + side * 1.4 * sc, by + 2.0 * sc, 'h0');
        if (i === segs - 1) { tieX = bx + 1.5; tieY = by + 2.8; }
      }
      // Swaying feathered hair tip below ribbon
      const tipX = tieX + 3.5 + sw2 * 3.8;
      const tipY = tieY + 10.5;
      cap(tieX, tieY, tipX - 1.5, tipY, 4.4, 1.1, (x, y, t, d, dx, dy) => {
        return ramp(hR, clamp(0.75 - d * 0.55 - t * 0.18 + (dx < 0 ? 0.15 : -0.1), 0, 1), x, y, 0.15);
      });
      cap(tieX + 1.5, tieY - 1, tipX + 3.2, tipY - 3, 2.8, 0.8, (x, y, t, d) => {
        return ramp(['h1', 'h2', 'h3', 'h4'], clamp(0.7 - d * 0.55, 0, 1), x, y, 0.1);
      });
      // Red ribbon bow tied near the bottom
      const rb = sw * 1.2;
      // Tails hanging down
      cap(tieX - 1, tieY + 1, tieX - 8 + sw2 * 2.5, tieY + 11, 1.8, 1.3, (x, y, t) => t > 0.7 ? 'r1' : 'r2');
      cap(tieX + 1, tieY + 1, tieX + 5 + sw2 * 3.2, tieY + 13, 1.8, 1.3, (x, y, t) => t > 0.6 ? 'r0' : 'r1');
      // Left and right ribbon loops
      rotOval(tieX - 5.8, tieY - 1.2 - rb * 0.3, 5.2, 3.3, -0.35 + sw * 0.08, (x, y, u, v) => {
        if (Math.hypot(u - 0.1, v) < 0.25) return 'r0';
        return ramp(['r0', 'r1', 'r2', 'r3'], clamp(0.65 - v * 0.45 - u * 0.15, 0, 1), x, y, 0.15);
      });
      rotOval(tieX + 5.8, tieY - 0.2 + rb * 0.3, 5.2, 3.3, 0.35 + sw * 0.08, (x, y, u, v) => {
        if (Math.hypot(u + 0.1, v) < 0.25) return 'r0';
        return ramp(['r0', 'r1', 'r2', 'r3'], clamp(0.55 - v * 0.45 - u * 0.15, 0, 1), x, y, 0.15);
      });
      // Ribbon center knot
      rbox(tieX, tieY - 0.3, 2.7, 2.4, 1.2, (x, y, u, v) => v < -0.2 ? 'r3' : u > 0.4 ? 'r0' : 'r2');
      // Crisp shine specks on hair crown
      pt(17, 13, 'h5'); pt(18, 13, 'h5'); pt(19, 14, 'h4');
      pt(24, 14, 'h5'); pt(25, 15, 'h5');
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
return braided_side_tail_iso;
},
function(){
const reflex_pinwheel_iso = (() => {
  // 神経検査の歯車ピン輪 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 4;
  const SCALE = 0.9;
  const PAL = {"K":"#1f1928","s0":"#3c455c","s1":"#657594","s2":"#98abca","s3":"#d0e0f2","s4":"#f7fcff","g0":"#49526c","g1":"#7c88a6","g2":"#bcc9e0"};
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
      const a = (frame % 24) / 24 * Math.PI * 2;
      const wcx = 49, wcy = 22;
      // Handle diagonal from bottom-left to fork
      const hx0 = 11, hy0 = 60, hx1 = 42, hy1 = 29;
      // Knurled grip end-cap
      disc(hx0 - 1, hy0 + 1, 3.6, (x, y, dx, dy) => dx + dy < -1 ? 's4' : dx + dy > 1.5 ? 's0' : 's2');
      // Handle shaft with metallic cylinder shading + knurling bands
      cap(hx0, hy0, hx1, hy1, 2.6, 2.2, (x, y, t, d, dx, dy) => {
        const perp = (dx + dy) * 0.707;
        const knurl = (t < 0.48 && ((Math.round((x - y) * 0.8)) & 1) === 0) ? -0.18 : 0;
        const shine = t > 0.55 && Math.abs(((t * 10 - frame * 0.4) % 4) - 2) < 0.35 ? 0.25 : 0;
        return ramp(['s0', 's1', 's2', 's3', 's4'], clamp(0.62 - perp * 0.34 + knurl + shine, 0, 1), x, y, 0.08);
      });
      // Fork prongs cradling wheel
      cap(41, 30, 44, 24, 1.5, 1.1, 's1');
      cap(41, 30, 49, 28, 1.5, 1.1, 's0');
      // Rotating spiked Wartenberg wheel (12 sharp spikes)
      const spikes = 12;
      const rIn = 8.8, rOut = 17.5;
      for (let i = 0; i < spikes; i++) {
        const th = a + i * (Math.PI * 2 / spikes);
        const cx0 = wcx + Math.cos(th) * (rIn - 1);
        const cy0 = wcy + Math.sin(th) * (rIn - 1);
        const px0 = wcx + Math.cos(th - 0.14) * rIn;
        const py0 = wcy + Math.sin(th - 0.14) * rIn;
        const px1 = wcx + Math.cos(th + 0.14) * rIn;
        const py1 = wcy + Math.sin(th + 0.14) * rIn;
        const tx = wcx + Math.cos(th) * rOut;
        const ty = wcy + Math.sin(th) * rOut;
        const lit = 0.5 + 0.45 * Math.cos(th + 2.3);
        const c = lit > 0.72 ? 's4' : lit > 0.42 ? 's3' : lit > 0.2 ? 's2' : 's1';
        poly([[px0, py0], [tx, ty], [px1, py1]], c);
        line(cx0, cy0, tx, ty, lit > 0.5 ? 's4' : 's2');
      }
      // Metallic ring body
      disc(wcx, wcy, rIn + 0.6, (x, y, dx, dy) => {
        const r = Math.hypot(dx, dy);
        if (r < 4.5) return 0;
        const glint = Math.cos(Math.atan2(dy, dx) + 2.35 - a * 0.5);
        return ramp(['s0', 's1', 's2', 's3', 's4'], clamp(0.48 + glint * 0.38, 0, 1), x, y, 0.12);
      });
      // Open inner cutout around axle
      disc(wcx, wcy, 4.7, (x, y, dx, dy) => Math.hypot(dx, dy) < 2.3 ? 's3' : 's0');
      // Foreground fork bar + pivot screw
      cap(41, 30, 49, 22, 1.9, 1.6, (x, y, t, d, dx, dy) => dx + dy < -0.2 ? 's3' : 's1');
      disc(wcx, wcy, 2.5, (x, y, dx, dy) => dx + dy < -0.5 ? 's4' : 's0');
      pt(wcx - 1, wcy - 1, 's4');
      // Travelling glint sparkle on wheel rim
      const ga = -1.2 + Math.sin(a) * 0.8;
      star(wcx + Math.cos(ga) * 14, wcy + Math.sin(ga) * 14, 2, 's3', 's4');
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
return reflex_pinwheel_iso;
},
function(){
const mini_rice_steamer_iso = (() => {
  // 二段の電気蒸し器 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 11;
  const SCALE = 0.8;
  const PAL = {"K":"#231c2b","b0":"#7f8ca4","b1":"#bcc7d6","b2":"#e4eaf0","b3":"#ffffff","g0":"#496f94","g1":"#7faed0","g2":"#b6dcf2","g3":"#e8f7ff","l0":"#166e3a","l1":"#28c460","l2":"#a4ffbe","f0":"#d48d3f","f1":"#f5cb7f","f2":"#fff2cc","v0":"#43964a","v1":"#86d658"};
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
      // Electric cream-white base
      rbox(cx, 57, 20, 7.5, 4, (x, y, u, v) => {
        if (v > 0.6) return 'b0';
        if (v < -0.65) return 'b3';
        if (u > 0.52) return 'b0';
        return ramp(['b1', 'b2', 'b3'], clamp(0.65 - u * 0.35 - v * 0.2, 0, 1), x, y, 0.1);
      });
      // Rubber feet
      rect(cx - 16, 63, 5, 3, 'K'); rect(cx + 11, 63, 5, 3, 'K');
      // Dial knob + pulsing green power LED
      disc(cx - 5, 57, 3.2, (x, y, dx, dy) => dy < 0 ? 'b2' : 'b0');
      rect(cx - 6, 56, 2, 2, 'K');
      const ledOn = Math.sin(t * Math.PI * 6) > -0.2;
      disc(cx + 7, 57, 2.6, ledOn ? 'l1' : 'l0');
      if (ledOn) { pt(cx + 6, 56, 'l2'); pt(cx + 7, 56, 'l2'); }
      // Two stacked transparent steaming tiers
      const drawTier = (ty, isTop) => {
        // Side handles
        rbox(cx - 21.5, ty, 3, 2.5, 1.2, (x, y, u, v) => v < 0 ? 'b2' : 'b0');
        rbox(cx + 21.5, ty, 3, 2.5, 1.2, (x, y, u, v) => v < 0 ? 'b2' : 'b0');
        // Clear container wall
        rbox(cx, ty, 19, 8.5, 2.5, (x, y, u, v) => {
          if (Math.abs(u) > 0.85) return u < 0 ? 'g3' : 'g0';
          if (v > 0.72) return 'g0';
          // Warm buns (top) or greens/dumplings (bottom) dimly visible inside
          if (!isTop) {
            if (Math.hypot(u + 0.35, v - 0.18) < 0.38) return 'v0';
            if (Math.hypot(u - 0.25, v - 0.22) < 0.35) return 'v1';
          } else {
            if (Math.hypot(u + 0.32, v - 0.2) < 0.36) return 'f1';
            if (Math.hypot(u - 0.28, v - 0.18) < 0.36) return 'f0';
          }
          return ramp(['g1', 'g2', 'g3'], clamp(0.55 - u * 0.25 - v * 0.15, 0, 1), x, y, 0.1);
        });
        // Swirling translucent-feel white steam puffs inside (opaque stepped shapes!)
        const p1 = Math.sin((t + (isTop ? 0.3 : 0)) * Math.PI * 2) * 3;
        disc(cx - 6 + p1, ty - 1, 4.2, 'g3');
        disc(cx + 5 - p1, ty - 2, 3.8, 'b3');
        // Specular streak
        rect(cx - 14, ty - 5, 2, 9, 'b3');
        rect(cx + 12, ty - 4, 1, 7, 'g3');
        // Bottom tray divider lip
        rect(cx - 20, ty + 6, 40, 2.5, (x, y) => x < cx + 5 ? 'b2' : 'b0');
      };
      drawTier(42, false);
      drawTier(26, true);
      // Domed clear glass lid
      oval(cx, 19, 19, 9.5, (x, y, u, v) => {
        if (v > 0.15) return 'b2';
        if (u < -0.25 && v < -0.2) return 'b3';
        return ramp(['g0', 'g1', 'g2', 'g3'], clamp(0.75 - u * 0.35 + v * 0.2, 0, 1), x, y, 0.12);
      });
      // Top handle knob
      rbox(cx, 10, 5.5, 2.4, 1.5, (x, y, u, v) => v < 0 ? 'b3' : 'b0');
      // Sparkling condensation droplets sliding down lid
      const dy1 = Math.round(((t * 2) % 1) * 4);
      const dy2 = Math.round(((t * 2 + 0.5) % 1) * 4);
      disc(cx - 9, 14 + dy1, 1.1, 'b3');
      disc(cx + 8, 13 + dy2, 1.1, 'g3');
      // Rising steam curls from lid vent
      for (let i = 0; i < 3; i++) {
        const u = (t + i / 3) % 1;
        const sy = 10 - u * 6;
        const sx = cx + (i - 1) * 6 + Math.sin(u * Math.PI * 2 + i) * 2;
        if (u < 0.85) disc(sx, sy, 2.5 - u * 1.4, u < 0.5 ? 'b3' : 'g3');
      }
      // Clear droplet sparkle
      if (Math.sin(t * Math.PI * 4) > 0.3) star(cx - 10, 14 + dy1, 2, 'g3', 'b3');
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
return mini_rice_steamer_iso;
},
function(){
const wooden_marbles_run_iso = (() => {
  // 木製ビー玉からくり坂 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 9;
  const SCALE = 0.74;
  const PAL = {"K":"#26181f","w0":"#5e321e","w1":"#8c512a","w2":"#ba7840","w3":"#dea161","w4":"#f6cb8e","b0":"#163d8a","b1":"#2872d6","b2":"#66b8ff","b3":"#e4f8ff","g0":"#8a5618","g1":"#d99a26","g2":"#ffdc5c","g3":"#fff9be","p0":"#52404d","p1":"#857080"};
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
      // Back wooden support posts (left & right + base)
      rbox(14, 38, 3.2, 26, 1.2, (x, y, u) => u > 0.3 ? 'w0' : u < -0.3 ? 'w2' : 'w1');
      rbox(56, 38, 3.2, 26, 1.2, (x, y, u) => u > 0.3 ? 'w0' : u < -0.3 ? 'w2' : 'w1');
      rbox(36, 63, 27, 3.2, 1.5, (x, y, u, v) => v > 0.3 ? 'w0' : v < -0.4 ? 'w3' : 'w2');
      // 3 zig-zag sloped grooved rails
      const rail = (x0, y0, x1, y1) => {
        cap(x0, y0 + 2, x1, y1 + 2, 2.8, 2.8, 'w0');
        cap(x0, y0, x1, y1, 2.8, 2.8, (x, y, s, d, dx, dy) => dy < -0.8 ? 'w4' : dy < 0.8 ? 'w2' : 'w1');
        line(x0, y0 - 1, x1, y1 - 1, 'w3');
      };
      rail(10, 14, 54, 24);
      rail(58, 32, 14, 42);
      rail(12, 49, 51, 57);
      // Little brass bell hanging from right post at bottom exit
      const hit = t > 0.72 && t < 0.92;
      const bsw = hit ? Math.sin((t - 0.72) * Math.PI * 16) * (0.92 - t) * 20 : 0;
      const bellX = 56 + bsw, bellY = 53;
      line(56, 46, bellX, bellY - 3, 'p1');
      oval(bellX, bellY, 4.6, 5, (x, y, u, v) => v > 0.5 ? 'g0' : ramp(['g0', 'g1', 'g2', 'g3'], clamp(0.65 - u * 0.45 - v * 0.25, 0, 1), x, y, 0.1));
      rect(bellX - 5, bellY + 2, 10, 2, 'g0');
      disc(bellX + bsw * 0.3, bellY + 4.5, 1.5, 'g3');
      // Blue glass marble rolling smoothly along zig-zag track
      let mx = 0, my = 0;
      if (t < 0.25) {
        const u = t / 0.25;
        mx = 12 + u * 42; my = 10.5 + u * 10;
      } else if (t < 0.32) {
        const u = (t - 0.25) / 0.07;
        mx = 54 + u * 3; my = 20.5 + u * u * 8.5;
      } else if (t < 0.56) {
        const u = (t - 0.32) / 0.24;
        mx = 57 - u * 42; my = 28.5 + u * 10;
      } else if (t < 0.62) {
        const u = (t - 0.56) / 0.06;
        mx = 15 - u * 2; my = 38.5 + u * u * 7;
      } else if (t < 0.80) {
        const u = (t - 0.62) / 0.18;
        mx = 13 + u * 37; my = 45.5 + u * 7.8;
      } else {
        const u = (t - 0.80) / 0.20;
        mx = 50 - u * 3; my = 53.3 - Math.sin(u * Math.PI) * 5 + u * 5.2;
      }
      disc(mx, my, 4.1, (x, y, dx, dy) => {
        const u = dx / 4.1, v = dy / 4.1;
        if (Math.hypot(u + 0.35, v + 0.35) < 0.36) return 'b3';
        return ramp(['b0', 'b1', 'b2', 'b3'], clamp(0.45 - u * 0.35 - v * 0.38, 0, 1), x, y, 0.08);
      });
      // Golden chime sparkle burst when marble hits bell
      if (hit) {
        const r = Math.round(4 - Math.abs(t - 0.80) * 28);
        if (r >= 1) {
          star(bellX - 6, bellY - 6, r, 'g2', 'g3');
          star(bellX + 6, bellY - 3, Math.max(1, r - 1), 'g2', 'g3');
          star(bellX + 2, bellY - 9, 1, 'g3', 'g3');
        }
      }
      // Wood grain dashes
      pt(24, 17, 'w0'); pt(38, 20, 'w0'); pt(30, 38, 'w0'); pt(44, 55, 'w0');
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
return wooden_marbles_run_iso;
},
function(){
const brass_ruler_bookmark_iso = (() => {
  // 真鍮の定規しおり iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 5;
  const SCALE = 0.94;
  const PAL = {"K":"#261a1e","g0":"#6e4512","g1":"#a86f1c","g2":"#dda232","g3":"#f7d265","g4":"#fff5b8","r0":"#6a1428","r1":"#a82236","r2":"#de3e44","r3":"#ff8070"};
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
      const ang = -0.68;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const cx = 36, cy = 37;
      const L = 28, W = 7.5;
      // Red silk tassel dangling from top eyelet
      const ex = cx - sa * (L - 3.5), ey = cy - ca * (L - 3.5);
      // Wait: ruler rotated by ang: axis along (ca, sa) from bottom-left to top-right
      const axX = cx + Math.cos(-0.85) * 28, axY = cy + Math.sin(-0.85) * 28;
      const bxX = cx - Math.cos(-0.85) * 28, bxY = cy - Math.sin(-0.85) * 28;
      const dirX = Math.cos(-0.85), dirY = Math.sin(-0.85);
      const nX = -dirY, nY = dirX;
      // Brass ruler body polygon
      const pts = [
        [bxX - nX * W, bxY - nY * W],
        [axX - nX * W, axY - nY * W],
        [axX + nX * W, axY + nY * W],
        [bxX + nX * W, bxY + nY * W]
      ];
      const sheenPos = (t * 2.2 - 0.6) * 2 - 0.5;
      poly(pts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const along = (dx * dirX + dy * dirY) / L;
        const across = (dx * nX + dy * nY) / W;
        const band = Math.abs(along - sheenPos);
        if (across > 0.72) return 'g0';
        if (across < -0.75) return 'g4';
        // Fine millimeter & centimeter tick marks along upper-left edge
        const mm = (along + 1) * 14;
        const f = mm - Math.floor(mm);
        if (f < 0.28 && Math.abs(along) < 0.84) {
          const isMajor = Math.floor(mm) % 5 === 0;
          if (across < (isMajor ? -0.05 : -0.35)) return 'g0';
        }
        let v = 0.58 - across * 0.28 - along * 0.12;
        if (band < 0.16) v += 0.36;
        else if (band < 0.28) v += 0.14;
        return ramp(['g0', 'g1', 'g2', 'g3', 'g4'], clamp(v, 0, 1), x, y, 0.12);
      });
      // Rounded top tip + eyelet ring hole
      const eyeX = axX - dirX * 4, eyeY = axY - dirY * 4;
      disc(eyeX, eyeY, 2.3, 'K');
      // Swaying crimson silk cord & tassel flowing rightward & down
      const sw = Math.sin(t * Math.PI * 2);
      const sw2 = Math.sin(t * Math.PI * 2 - 1.1);
      const kX = eyeX + 6 + sw * 1.4, kY = eyeY + 8;
      line(eyeX + 1, eyeY, kX, kY, 'r2', 2);
      line(eyeX + 1, eyeY - 1, kX - 0.5, kY - 1, 'r3');
      // Decorative knot bead
      disc(kX, kY, 2.6, (x, y, dx, dy) => dy < 0 ? 'r3' : 'r0');
      // Flowing tassel fan (5 crisp strands)
      for (let i = -2; i <= 2; i++) {
        const tx = kX + i * 2.2 + sw2 * 3.6 + i * 0.5;
        const ty = kY + 14 - Math.abs(i) * 0.6;
        cap(kX + i * 0.7, kY + 2, tx, ty, 1.3, 0.8, i < 0 ? 'r3' : i === 0 ? 'r2' : i === 1 ? 'r1' : 'r0');
      }
      // Subtle specular twinkle gliding along blade
      const gx = cx + dirX * clamp(sheenPos, -0.7, 0.7) * L - nX * 3;
      const gy = cy + dirY * clamp(sheenPos, -0.7, 0.7) * L - nY * 3;
      if (Math.abs(sheenPos) < 0.78) star(gx, gy, 2, 'g3', 'g4');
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
return brass_ruler_bookmark_iso;
},
function(){
const bentwood_coat_stand_iso = (() => {
  // 曲げ木のコート掛け柱 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 7;
  const SCALE = 0.8;
  const PAL = {"K":"#1f141c","w0":"#381e1a","w1":"#592e22","w2":"#82462d","w3":"#b0693e","w4":"#dfa16a","w5":"#fae0b2"};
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
      const sw = Math.sin(t * Math.PI * 2);
      const cx = 36;
      const wR = ['w0', 'w1', 'w2', 'w3', 'w4'];
      // Sweeping bentwood tripod legs
      const leg = (dir, back) => {
        for (let i = 0; i <= 24; i++) {
          const u = i / 24;
          const x = cx + dir * (2 + Math.pow(u, 0.85) * (back ? 11 : 17));
          const y = 41 + u * u * (back ? 16 : 19) + (back ? 0 : 1);
          const r = 2.4 - u * 0.4;
          disc(x, y, r, (px2, py2, dx, dy) => {
            const sheen = clamp(0.65 - (dx * 0.25 + dy * 0.35) - (back ? 0.25 : 0), 0, 1);
            return ramp(wR, sheen, px2, py2, 0.12);
          });
        }
        const fx = cx + dir * (back ? 13 : 19), fy = back ? 57 : 61;
        disc(fx, fy, 2.1, back ? 'w0' : 'w1');
      };
      // Center-back leg
      leg(0.32, true);
      // Curved bentwood lower hoop brace
      for (let i = -14; i <= 14; i++) {
        const u = i / 14;
        const x = cx + u * 11;
        const y = 52 - Math.cos(u * Math.PI * 0.5) * 3;
        disc(x, y, 1.3, u < 0 ? 'w2' : 'w1');
      }
      // Tall turned central walnut pole
      const sheenY = 55 - ((t * 1.4) % 1) * 44;
      rbox(cx, 35, 2.8, 20, 1.4, (x, y, u) => {
        const gl = Math.abs(y - sheenY) < 4 ? 0.18 : 0;
        return ramp(['w0', 'w1', 'w2', 'w3', 'w4', 'w5'], clamp(0.55 - u * 0.48 + gl, 0, 1), x, y, 0.1);
      });
      // Turned decorative ring collars
      for (const ry of [18, 26, 41, 49]) {
        rbox(cx, ry, 3.8, 1.4, 1.0, (x, y, u, v) => v < 0 ? 'w4' : u > 0.2 ? 'w0' : 'w2');
      }
      // Front legs
      leg(-1, false);
      leg(1, false);
      // Four graceful upward-curving bentwood coat hooks radiating at top
      const hook = (dir, yOff, reach, bounce) => {
        const by = 22 + yOff;
        for (let i = 0; i <= 24; i++) {
          const u = i / 24;
          const x = cx + dir * (2 + u * reach);
          const y = by - Math.sin(u * Math.PI * 0.85) * (8 + bounce * 0.6) - u * 3.5;
          disc(x, y, 1.7 - u * 0.25, (px2, py2, dx, dy) => dy < -0.3 ? 'w4' : dx * dir > 0 ? 'w1' : 'w2');
        }
        const kx = cx + dir * (2 + reach), ky = by - Math.sin(0.85 * Math.PI) * (8 + bounce * 0.6) - 3.5;
        disc(kx, ky, 2.3, (px2, py2, dx, dy) => dx + dy < -0.8 ? 'w5' : dy > 1 ? 'w0' : 'w3');
      };
      hook(-1, 5, 13, sw * 0.8);
      hook(1, 5, 13, -sw * 0.8);
      hook(-1, -1, 17, -sw * 0.9);
      hook(1, -1, 17, sw * 0.9);
      // Top finial knob
      disc(cx, 12, 3.2, (x, y, dx, dy) => dx + dy < -1.1 ? 'w5' : dy > 1 ? 'w0' : 'w2');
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
return bentwood_coat_stand_iso;
},
function(){
const galvanometer_dial_iso = (() => {
  // 検流計の揺れる針盤 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 9;
  const SCALE = 0.8;
  const PAL = {"K":"#231821","b0":"#5e3c16","b1":"#9c6a22","b2":"#d9a438","b3":"#f7d46c","b4":"#fff6c2","f0":"#b8a98e","f1":"#dfd3bc","f2":"#f5efe0","f3":"#fffdf7","r0":"#781822","r1":"#d93232","r2":"#ff7b6b","d0":"#2d2530","d1":"#524658","gl":"#c2e8ff"};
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
      // Needle twitches smoothly left & right around zero
      const needleAng = -Math.PI / 2 + Math.sin(t * Math.PI * 2) * 0.58 + Math.sin(t * Math.PI * 6) * 0.16;
      const cx = 36, cy = 33;
      // Dark sturdy instrument pedestal base & brass binding posts
      rbox(cx, 59, 21, 5.5, 2.2, (x, y, u, v) => v < -0.5 ? 'd1' : v > 0.5 ? 'K' : u > 0.4 ? 'K' : 'd0');
      // Left & right brass screw terminals
      for (const tx of [20, 52]) {
        rbox(tx, 52, 3.2, 4.0, 1.2, (x, y, u) => u < -0.2 ? 'b3' : u > 0.3 ? 'b0' : 'b2');
        disc(tx, 48, 3.2, (x, y, dx, dy) => dy < -0.5 ? 'b4' : 'b1');
      }
      // Neck collar linking dial to base
      rbox(cx, 51, 8, 5, 1.5, (x, y, u) => u < 0 ? 'b2' : 'b0');
      // Thick circular brass outer bezel
      disc(cx, cy, 24.5, (x, y, dx, dy) => {
        const ang = Math.atan2(dy, dx);
        const lit = 0.52 - 0.44 * Math.cos(ang - 0.9);
        return ramp(['b0', 'b1', 'b2', 'b3', 'b4'], clamp(lit, 0, 1), x, y, 0.12);
      });
      // Recessed inner bezel ring shadow
      disc(cx, cy, 20.6, (x, y, dx, dy) => dx + dy < -2 ? 'b0' : 'b2');
      // Ivory meter dial face
      disc(cx, cy, 19.2, (x, y, dx, dy) => {
        if (Math.hypot(dx, dy) > 17.5 && dy < -2) return 'f0';
        return ramp(['f1', 'f2', 'f3'], clamp(0.75 - dy * 0.015 - dx * 0.01, 0, 1), x, y, 0.08);
      });
      // Arched scale line + crisp dark ticks (- 0 +)
      const pcy = cy + 9;
      for (let i = -8; i <= 8; i++) {
        const a = -Math.PI / 2 + i * 0.115;
        const r0 = 21, r1 = (i === 0 || Math.abs(i) === 4 || Math.abs(i) === 8) ? 25 : 23.2;
        line(cx + Math.cos(a) * r0, pcy + Math.sin(a) * r0, cx + Math.cos(a) * r1, pcy + Math.sin(a) * r1, i === 0 ? 'r1' : 'd0');
      }
      // Minus and Plus tiny marks on dial
      rect(23, 34, 4, 1.5, 'd0');
      rect(45, 34, 4, 1.5, 'd0'); rect(46.2, 32.5, 1.5, 4.2, 'd0');
      // Crisp needle shadow + crimson needle
      const nx = cx + Math.cos(needleAng) * 23, ny = pcy + Math.sin(needleAng) * 23;
      line(cx + 1, pcy + 1, nx + 1, ny + 1, 'f0');
      line(cx, pcy, nx, ny, 'r1', 1.6);
      pt(nx, ny, 'r2');
      // Center pivot brass cap
      disc(cx, pcy, 3.6, (x, y, dx, dy) => dx + dy < -1 ? 'b4' : dy > 1 ? 'b0' : 'b2');
      // Curved glass sheen across upper-left dial face
      line(23, 25, 30, 18, 'f3', 2);
      line(26, 28, 34, 20, 'gl');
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
return galvanometer_dial_iso;
},
function(){
const pocket_synthesizer_iso = (() => {
  // 小型ポケットシンセ機器 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 9;
  const SCALE = 0.8;
  const PAL = {"K":"#14111c","c0":"#232030","c1":"#3a364c","c2":"#56516e","c3":"#7a7694","w0":"#b6c0d4","w1":"#e6edf5","w2":"#ffffff","r0":"#781828","r1":"#d92e3e","r2":"#ff736b","l0":"#0f4c3a","l1":"#28e090","l2":"#b8ffda","a0":"#ffaa28"};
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
      const cx = 36, cy = 36;
      // Sleek matte-black pocket synth body with raised top edge bevel
      rbox(cx, cy + 2, 30, 19, 4, 'c0');
      rbox(cx, cy - 1, 30, 18, 4, (x, y, u, v) => {
        if (v < -0.82) return 'c3';
        if (v > 0.85) return 'K';
        return ramp(['c0', 'c1', 'c2'], clamp(0.45 - v * 0.35 - u * 0.15, 0, 1), x, y, 0.08);
      });
      // Three chunky red rotary knobs top-left (indicators spin!)
      for (let i = 0; i < 3; i++) {
        const kx = 16 + i * 9, ky = 26;
        disc(kx, ky + 1, 3.8, 'K');
        disc(kx, ky, 3.6, (x, y, dx, dy) => dy < -1 ? 'r2' : dy > 1.2 ? 'r0' : 'r1');
        const ka = t * Math.PI * 2 * (i === 1 ? -1 : 1) + i * 1.4;
        line(kx, ky, kx + Math.cos(ka) * 2.5, ky + Math.sin(ka) * 2.5, 'w2');
      }
      // Small recessed glowing waveform display lamp panel (top-right)
      rbox(50, 26, 10.5, 6.2, 1.5, 'K');
      rbox(50, 26, 9.2, 5, 1.0, 'l0');
      // Animated rhythmic LED wave bars
      for (let b = 0; b < 7; b++) {
        const h = Math.round(1.5 + Math.abs(Math.sin(t * Math.PI * 6 + b * 0.9)) * 6.5);
        const bx = 42 + b * 2.5;
        rect(bx, 29 - h, 1.6, h, h > 6 ? 'l2' : 'l1');
      }
      // Blinking amber tempo dot
      disc(60, 20, 1.4, Math.sin(t * Math.PI * 8) > 0 ? 'a0' : 'r0');
      // Mini speaker grille dots on top bar
      for (let gy = 0; gy < 2; gy++) for (let gx = 0; gx < 6; gx++) {
        pt(12 + gx * 2, 19 + gy * 2, 'K');
      }
      // Recessed keyboard bed
      rbox(cx, 44, 27, 8.2, 1.5, 'K');
      // 11 white keys (one depresses rhythmically!)
      const activeKey = Math.floor(t * 11) % 11;
      for (let k = 0; k < 11; k++) {
        const kx = 11 + k * 4.6;
        const pressed = k === activeKey;
        rect(kx, 37 + (pressed ? 1 : 0), 3.8, 14 - (pressed ? 1 : 0), pressed ? 'l2' : 'w1');
        rect(kx, 37 + (pressed ? 1 : 0), 3.8, 2, 'w2');
        rect(kx, 49, 3.8, 2, 'w0');
      }
      // Black sharp keys
      for (const bk of [0, 1, 3, 4, 5, 7, 8]) {
        const bx = 13.7 + bk * 4.6;
        rect(bx, 37, 2.8, 8.2, 'c0');
        rect(bx + 0.5, 37.5, 1.2, 6, 'c2');
      }
      // Subtle top corner specular highlight
      line(10, 19, 20, 19, 'c3');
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
return pocket_synthesizer_iso;
},
function(){
const water_level_bell_iso = (() => {
  // 水位警報の回転灯柱 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 7;
  const SCALE = 0.8;
  const PAL = {"K":"#1f1822","y0":"#9e6c12","y1":"#e0a91c","y2":"#ffdc42","y3":"#fff6a6","d0":"#2d2938","d1":"#524e64","s0":"#5e6a82","s1":"#9aa8bf","s2":"#dde6f2","r0":"#6e101c","r1":"#cc1f2c","r2":"#ff4f42","r3":"#ffa685","r4":"#fff3d6","w0":"#2463a6","w1":"#55ace6","w2":"#c7f2ff"};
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
      const cx = 36;
      // Riverbank stone plinth base + subtle animated water ripple at bottom edge
      rbox(cx, 61, 16, 4.5, 1.8, (x, y, u, v) => v < -0.3 ? 's2' : v > 0.4 ? 'd0' : 's1');
      for (let i = -24; i <= 24; i++) {
        const wave = Math.sin((i * 0.25) + t * Math.PI * 4) * 1.1;
        pt(cx + i, 65 + wave, Math.abs(i) > 17 ? 'w1' : 'w0');
        if (Math.sin(i * 0.4 - t * Math.PI * 4) > 0.65) pt(cx + i, 64 + wave, 'w2');
      }
      // Yellow-black hazard diagonal striped warning pole
      rbox(cx, 41, 4.2, 18.5, 1, (x, y, u) => {
        const band = ((x + y) >> 2) & 1;
        if (band === 0) return u > 0.25 ? 'K' : 'd0';
        return u < -0.3 ? 'y3' : u > 0.35 ? 'y0' : 'y2';
      });
      // Control box & tiny brass alarm bell on side of pole
      rbox(cx - 8, 43, 4.2, 6, 1.2, (x, y, u, v) => v < -0.6 ? 's2' : u > 0.2 ? 's0' : 's1');
      pt(cx - 8, 40, Math.sin(t * Math.PI * 8) > 0 ? 'r2' : 'r0');
      disc(cx + 8, 39, 3.6, (x, y, dx, dy) => dx + dy < -1 ? 'y3' : 'y0');
      // Beacon mounting collar
      rbox(cx, 26, 6.8, 2.5, 1.2, (x, y, u, v) => v < 0 ? 's2' : 'd0');
      // Rotating red alarm beacon dome on top
      const sweep = Math.sin(t * Math.PI * 2);
      const flare = Math.pow(Math.max(0, Math.cos(t * Math.PI * 4)), 2);
      rbox(cx, 18, 6.8, 6.5, 4.5, (x, y, u, v) => {
        const rotU = u - sweep * 0.55;
        if (Math.abs(rotU) < 0.35 && v > -0.65 && v < 0.65) return flare > 0.5 ? 'r4' : 'r3';
        if (v < -0.7) return 'r3';
        return ramp(['r0', 'r1', 'r2'], clamp(0.62 - Math.abs(u) * 0.35, 0, 1), x, y, 0.12);
      });
      // Crisp bright spinning flash rays radiating left & right
      const rayLen = Math.round(7 + flare * 9);
      const dirA = sweep >= 0 ? 1 : -1;
      const drawBeam = (dir, len, bright) => {
        for (let d = 9; d <= 9 + len; d++) {
          const half = Math.max(0, Math.floor((d - 7) * 0.38));
          for (let j = -half; j <= half; j++) {
            const p = (d - 9) / len;
            if (p > 0.72 && ((d + j) & 1)) continue;
            pt(cx + dir * d, 18 + j, bright && Math.abs(j) <= 1 ? 'r4' : p < 0.45 ? 'r3' : 'r2');
          }
        }
      };
      drawBeam(dirA, rayLen, flare > 0.2);
      drawBeam(-dirA, Math.max(4, rayLen - 5), false);
      // Small crown sparkle on top of beacon
      if (flare > 0.3) star(cx, 9, 2, 'r3', 'r4');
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
return water_level_bell_iso;
},
function(){
const misty_bamboo_bridge_iso = (() => {
  // 朝霧の竹橋と渓流 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 11;
  const SCALE = 0.78;
  const PAL = {"K":"#1f2828","sk0":"#7aaab0","sk1":"#a8cdd0","sk2":"#d4eaeb","sk3":"#f2fcfc","b0":"#1e4228","b1":"#356d38","b2":"#5ca34e","b3":"#95cf6c","b4":"#cbe896","w0":"#4e2f1e","w1":"#7d4d2c","w2":"#b37945","w3":"#dea66b","r0":"#1c537d","r1":"#2d7fb2","r2":"#63b7db","r3":"#c8f0f7"};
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
      const sw = Math.sin(t * Math.PI * 2);
      // Soft rounded-square scenic vignette (1px..70px clear, stays inside [5,66] = 86% occ)
      rbox(36, 36, 30, 29, 8, (x, y, u, v) => {
        if (y < 22) return 'sk3';
        if (y < 34) return ramp(['sk2', 'sk3'], clamp((34 - y) / 14, 0, 1), x, y, 0.3);
        if (y < 46) return ramp(['sk1', 'sk2'], clamp((46 - y) / 12, 0, 1), x, y, 0.28);
        return 'r0';
      });
      // Distant misty bamboo silhouettes
      for (const [bx, w] of [[14, 1.5], [24, 1.2], [44, 1.3], [55, 1.6]]) {
        rect(bx, 12, w, 34, 'sk1');
        for (let ny = 18; ny < 42; ny += 8) pt(bx, ny, 'sk2');
      }
      // Sparkling mountain stream across bottom
      for (let y = 44; y <= 63; y++) {
        for (let x = 7; x <= 64; x++) {
          if (!get(x, y)) continue;
          const rip = Math.sin(x * 0.22 - t * Math.PI * 4 + y * 0.45);
          if (rip > 0.72) pt(x, y, 'r3');
          else if (rip > 0.2) pt(x, y, 'r2');
          else pt(x, y, y > 55 ? 'r0' : 'r1');
        }
      }
      // Small mossy river boulders left & right
      oval(13, 47, 7, 5, (x, y, u, v) => v < -0.3 ? 'b1' : 'K');
      oval(59, 48, 8, 5, (x, y, u, v) => v < -0.3 ? 'b1' : 'K');
      // Foreground tall segmented green bamboo stalks
      const stalk = (x0, w, shade) => {
        for (let y = 9; y <= 46; y++) {
          const drift = Math.sin((y - 46) / 37) * sw * 0.9;
          const rx = x0 + drift;
          const isNode = (y % 9) === 0;
          for (let dx = 0; dx < w; dx++) {
            pt(rx + dx, y, isNode ? 'b0' : dx === 0 ? shade[2] : dx === w - 1 ? shade[0] : shade[1]);
          }
          if (isNode) pt(rx - 1, y, 'b0');
        }
      };
      stalk(10, 4, ['b0', 'b2', 'b3']);
      stalk(18, 3, ['b0', 'b1', 'b2']);
      stalk(52, 3, ['b0', 'b1', 'b2']);
      stalk(59, 4, ['b0', 'b2', 'b3']);
      // Gently swaying bamboo leaf clusters
      const leaf = (lx, ly, ang, c) => {
        rotOval(lx + sw * 1.1, ly, 6.2, 1.8, ang + sw * 0.08, c);
      };
      leaf(16, 15, -0.35, 'b3'); leaf(22, 19, 0.25, 'b2'); leaf(14, 24, 0.5, 'b1');
      leaf(50, 14, 0.35, 'b3'); leaf(45, 20, -0.3, 'b2'); leaf(54, 25, -0.45, 'b1');
      // Arched warm wooden/bamboo footbridge spanning from left bank to right bank
      for (let x = 10; x <= 61; x++) {
        const u = (x - 35.5) / 25.5;
        const by = 45 - (1 - u * u) * 9.5;
        const plank = (x % 3 === 0);
        rect(x, by, 1.3, 3.8, plank ? 'w0' : 'w2');
        pt(x, by, 'w3');
        if ((x - 13) % 9 === 0) line(x, by, x, by - 7.5, 'w1', 1.4);
        pt(x, by - 7.5, 'b3');
        pt(x, by - 6.5, 'b1');
      }
      // Drifting translucent-feel pale mist bands
      const mx = Math.sin(t * Math.PI * 2) * 5;
      oval(28 + mx, 34, 14, 2.5, 'sk3');
      oval(44 - mx, 39, 12, 2.2, 'sk2');
      // Soft dark border keeping frame clean & inside 1px margin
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
return misty_bamboo_bridge_iso;
}
]);
