window.pixelBatch("6371-iso",[
function(){
const solar_garden_bollard_iso = (() => {
  // 太陽光充電の低い庭灯柱 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 8;
  const SCALE = 0.92;
  const PAL = {"K":"#14151e","d0":"#202230","d1":"#3d4157","d2":"#6a708c","b0":"#163d8a","b1":"#3585e0","b2":"#a4dfff","o0":"#c95c14","o1":"#ff9c2e","o2":"#ffe878","o3":"#fffce0"};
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
      const glow = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
      const cx = 36;
      // Soft radiating warm orange light halo around garden bollard
      if (glow > 0.2) oval(cx, 35, 16 + glow * 8, 9 + glow * 3.5, 'o0');
      // Black pedestal stake & shaft
      rbox(cx, 62, 11, 2.8, 1.2, 'd0');
      rbox(cx, 48, 5.2, 13, 1.0, (x, y, u) => u < -0.2 ? 'd2' : u > 0.4 ? 'K' : 'd1');
      // Glowing transparent warm orange lantern pane!
      rbox(cx, 31, 6.2, 7.2, 1.5, (x, y, u, v) => glow > 0.55 && Math.hypot(u, v) < 0.6 ? 'o3' : glow > 0.25 ? 'o2' : 'o1');
      // Thin dark cage bars across lamp pane
      line(cx - 5, 24, cx - 5, 38, 'K');
      line(cx + 5, 24, cx + 5, 38, 'K');
      // Angled black solar cap holding shining blue solar panel!
      oval(cx, 19, 13, 6.2, 'd0');
      oval(cx, 17.5, 10.5, 4.2, (x, y, u, v) => {
        if ((Math.round(u * 6) & 1) === 0 && Math.abs(v) < 0.8) return 'b2';
        return u + v < 0 ? 'b1' : 'b0';
      });
      if (glow > 0.4) star(cx - 4, 15, 2, 'b2', 'o3');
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
return solar_garden_bollard_iso;
},
function(){
const autumn_mountain_ropeway_iso = (() => {
  // 紅葉の谷を渡るゴンドラ iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 12;
  const SCALE = 0.78;
  const PAL = {"K":"#1f161a","sk0":"#5e96cc","sk1":"#9ed0eb","sk2":"#e8f5fa","m0":"#6e231c","m1":"#b83e22","m2":"#e67824","m3":"#f5be35","r0":"#781422","r1":"#d92e36","r2":"#ff705c","gl":"#b8eeff","c":"#2d2938"};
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
      // Scenic autumn sky rounded frame
      rbox(36, 36, 30, 29, 8, (x, y) => y < 25 ? 'sk0' : y < 38 ? 'sk1' : 'sk2');
      // Layered vibrant crimson & gold autumn foliage valley hills!
      for (let y = 32; y <= 63; y++) {
        for (let x = 7; x <= 64; x++) {
          if (!get(x, y)) continue;
          const h1 = 36 + Math.sin(x * 0.14) * 5;
          const h2 = 46 + Math.sin(x * 0.18 + 2) * 5;
          if (y > h2) pt(x, y, h2 > 47 ? 'm0' : (((x + y) >> 2) & 1) ? 'm1' : 'm2');
          else if (y > h1) pt(x, y, (((x >> 2) + (y >> 1)) & 1) ? 'm2' : 'm3');
        }
      }
      // Diagonal steel cable crossing gorge
      line(7, 25, 64, 15, 'c', 1.6);
      // Little red gondola cabin gliding steadily across cable!
      const gx = 16 + t * 38;
      const gy = 23 - t * 6.5;
      line(gx, gy, gx, gy + 8, 'c', 1.4);
      rbox(gx, gy + 13, 6.2, 5.2, 2.0, (x, y, u, v) => v < 0 ? 'gl' : u < 0 ? 'r2' : 'r1');
      // Drifting crimson maple leaves fluttering in valley breeze!
      for (let i = 0; i < 4; i++) {
        const u = (t + i * 0.25) % 1;
        const lx = 18 + i * 11 + Math.sin(u * Math.PI * 2 + i) * 4;
        const ly = 34 + u * 24;
        disc(lx, ly, 1.8, i & 1 ? 'm3' : 'r2');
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
return autumn_mountain_ropeway_iso;
},
function(){
const ice_crystal_bridge_iso = (() => {
  // 透き通る氷結晶の細橋 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 10;
  const SCALE = 0.8;
  const PAL = {"K":"#162038","c0":"#16458a","c1":"#2d82d9","c2":"#6ec4ff","c3":"#c8f2ff","c4":"#ffffff"};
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
      // Graceful arched crystal ice footbridge spanning left to right
      for (let x = 9; x <= 62; x++) {
        const u = (x - 35.5) / 26.5;
        const topY = 38 - (1 - u * u) * 10;
        const th = 4.5 + u * u * 6.5;
        for (let y = Math.floor(topY); y <= Math.ceil(topY + th); y++) {
          const facet = Math.sin(x * 0.55 + y * 0.35);
          if (y === Math.floor(topY)) pt(x, y, 'c4');
          else pt(x, y, facet > 0.45 ? 'c3' : facet > -0.2 ? 'c2' : 'c1');
        }
        // Hanging sharp crystalline icicles beneath bridge arch
        if (Math.abs(x - 35.5) > 5 && x % 7 === 0) {
          const len = 5 + ((x * 3) % 8);
          poly([[x - 2, topY + th], [x + 2, topY + th], [x, topY + th + len]], 'c2');
          line(x - 1, topY + th, x, topY + th + len, 'c4');
        }
      }
      // Sparkling cold frost particles drifting across ice bridge!
      for (let i = 0; i < 6; i++) {
        const u = (t + i / 6) % 1;
        const sx = 10 + u * 52;
        const uu = (sx - 35.5) / 26.5;
        const sy = 33 - (1 - uu * uu) * 10 + Math.sin(u * Math.PI * 4 + i) * 3;
        star(sx, sy, i % 2 === 0 ? 2 : 1, 'c3', 'c4');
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
return ice_crystal_bridge_iso;
},
function(){
const quilted_puffer_mittens_iso = (() => {
  // 中綿入りのぷっくり手袋 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 7;
  const SCALE = 0.8;
  const PAL = {"K":"#24141b","r0":"#781422","r1":"#c92936","r2":"#f25852","r3":"#ff968a","w0":"#b8b0b8","w1":"#ebe4eb","w2":"#ffffff"};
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
      const sw = Math.sin(t * Math.PI * 2) * 0.08;
      // Pair of plump quilted crimson puffer mittens linked by a little white cord!
      line(19, 11, 53, 11, 'w2', 1.8);
      const mitten = (mx, my, side, rot) => {
        rotOval(mx, my + 19, 10.2, 5.2, rot, (x, y, u, v) => {
          const fuzz = (((x + y) & 1) ? 0.1 : -0.1);
          return ramp(['w0', 'w1', 'w2'], clamp(0.75 - v * 0.4 + fuzz, 0, 1), x, y, 0.08);
        });
        rotOval(mx, my, 12.2, 17.0, rot, (x, y, u, v) => {
          const quilt = Math.abs(Math.sin(v * Math.PI * 2.2)) < 0.14 || Math.abs(u) < 0.07;
          if (quilt) return 'r0';
          return ramp(['r0', 'r1', 'r2', 'r3'], clamp(0.68 - u * 0.25 - v * 0.35, 0, 1), x, y, 0.1);
        });
        rotOval(mx + side * 11.0, my + 4.0, 5.6, 8.2, rot + side * 0.55, (x, y, u, v) => v < -0.2 ? 'r3' : 'r1');
      };
      mitten(21, 36, 1, -0.18 + sw);
      mitten(51, 38, -1, 0.18 - sw);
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
return quilted_puffer_mittens_iso;
},
function(){
const iced_yuzu_honey_tea_iso = (() => {
  // 輪切りゆずの蜂蜜アイス茶 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 10;
  const SCALE = 0.92;
  const PAL = {"K":"#241a18","g0":"#5e738c","g1":"#9bb6cf","g2":"#d8ebf7","g3":"#ffffff","t0":"#9e5c14","t1":"#e0a21c","t2":"#ffdc42","t3":"#fff6a6","y0":"#b87612","y1":"#f7d828","y2":"#fffce0"};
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
      // Clear straw peeking out upper-right
      cap(39, 32, 49, 9, 2.2, 2.2, (x, y, s, d, rx) => rx < 0 ? 'g3' : 'g1');
      // Tapered clear glass tumbler filled with golden honey-yuzu iced tea!
      for (let y = topY; y <= botY; y++) {
        const q = (y - topY) / (botY - topY);
        const hw = 16.5 - q * 3.0;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (y > botY - 4) { pt(x, y, u < 0 ? 'g3' : 'g0'); continue; }
          if (Math.abs(u) > 0.88) { pt(x, y, u < 0 ? 'g3' : 'g0'); continue; }
          const surf = 26 + Math.sin(u * 2.5 - t * Math.PI * 2) * 1.0;
          if (y < surf) { pt(x, y, u < -0.45 ? 'g3' : 'g2'); continue; }
          pt(x, y, ramp(['t0', 't1', 't2', 't3'], clamp(0.65 - u * 0.32 - (y - surf) * 0.015, 0, 1), x, y, 0.1));
        }
      }
      // Bright yellow floating yuzu citrus slice wheel with pale segments!
      const bob = Math.sin(t * Math.PI * 2) * 1.6;
      oval(cx - 2, 34 + bob, 9.2, 7.2, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.82) return 'y1';
        if (r > 0.7) return 'y2';
        const a = Math.atan2(v, u);
        if (Math.abs(Math.sin(a * 4)) < 0.12) return 'y2';
        return 't2';
      });
      // Translucent floating ice cube & sparkling rising fizz bubbles!
      rotOval(cx + 6, 46 - bob, 4.5, 4.0, 0.3, (x, y, u, v) => (u + v < -0.4) ? 'g3' : 'g2');
      for (let i = 0; i < 4; i++) {
        const u = (t + i * 0.25) % 1;
        disc(cx - 9 + i * 6, 56 - u * 26, 1.3, 't3');
      }
      // Glass mouth rim + specular streak
      oval(cx, topY, 17, 4.2, (x, y, u, v) => Math.abs(v) > 0.55 ? (v > 0 ? 'g3' : 'g1') : 'g2');
      line(23, 28, 25, 56, 'g3', 1.5);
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
return iced_yuzu_honey_tea_iso;
},
function(){
const balsa_glider_plane_iso = (() => {
  // 軽木のゴム飛ばし飛行機  12fps
  const SC = 1;
  const PAL = {"K":"#251728","w0":"#a97445","w1":"#d9ac73","w2":"#fff1d2","r0":"#8d2428","r1":"#d93832","r2":"#ff7d66","y":"#ffe073","b":"#f0cf7b","s":"#ffffff","g":"#b8edff"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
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
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 24, z = Math.sin(t * Math.PI / 12) * 3.5;
    // Far wing (upper back)
    box(-6, -24, 4 + z, 11, 20, 2, C.w2, C.w1, C.w0);
    box(-2, -23, 5 + z, 4, 18, 1.5, C.r1, C.r0, C.r0);
    // Tail stabilizer + fin
    box(-22, -10, 4 + z, 6, 20, 1.8, C.w2, C.w1, C.w0);
    box(-22, -1.5, 5 + z, 6, 3, 10, C.r2, C.r1, C.r0);
    // Balsa fuselage stick + twisted yellow rubber band
    box(-22, -2, 2 + z, 44, 4, 4, C.w2, C.w1, C.w0);
    line(...proj(-18, 1.5, 1 + z), ...proj(18, 1.5, 1 + z), C.y, 1.0);
    // Near swept wing
    box(-6, 3, 4 + z, 12, 22, 2, C.w2, C.w1, C.w0);
    box(-2, 4, 5 + z, 4.5, 20, 1.5, C.r2, C.r1, C.r0);
    // Nose block & spinning isometric propeller
    box(21, -2.5, 1.5 + z, 4, 5, 5, C.r2, C.r1, C.r0);
    const pC = proj(27, 0, 4 + z), sp = (t / 24) * Math.PI * 8;
    for (let k = 0; k < 2; k++) {
      const a = sp + k * Math.PI;
      capsule(pC[0], pC[1], pC[0] + Math.sin(a) * 4, pC[1] + Math.cos(a) * 11, 1.4, C.b);
    }
    ellipse(pC[0], pC[1], 1.8, 1.8, C.s);
    outline(C.K);

    return flush();
  };
})();
return balsa_glider_plane_iso;
},
function(){
const fencing_scoring_box_iso = (() => {
  // フェンシングの得点ランプ器  12fps
  const SC = 1;
  const PAL = {"K":"#1e1824","d0":"#1f2333","d1":"#353d54","d2":"#566180","m0":"#64728f","m1":"#cad8ed","r0":"#6e161c","r1":"#d93632","r2":"#ff8a7a","g0":"#0f4729","g1":"#23bf5e","g2":"#a8ffad","W":"#ffffff","y":"#ffe066"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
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
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36, hit = ((t + 10) % 36) >= 6 && ((t + 10) % 36) <= 26;
    // Feet
    box(-18, 10, -14, 7, 6, 4, C.m1, C.m0, C.d0);
    box(11, 10, -14, 7, 6, 4, C.m1, C.m0, C.d0);
    // Main isometric scoring console casing
    box(-21, -12, -10, 42, 24, 22, C.d2, C.d1, C.d0, C.m0);
    // Top mini amber indicator box
    box(-5, -5, 12, 10, 8, 4, C.m1, C.y, C.d0);
    // Left red lamp housing on isometric front (+v) face
    const lC = proj(-10, 12, 1), rC = proj(10, 12, 1);
    ellipse(lC[0], lC[1], 7.5, 8.2, C.m1);
    ellipse(lC[0], lC[1], 5.6, 6.2, (x, y, u, v) => u + v < -0.25 ? C.r2 : u + v < 0.35 ? C.r1 : C.r0);
    // Right green lamp housing (flashes brightly!)
    ellipse(rC[0], rC[1], 7.5, 8.2, C.m1);
    ellipse(rC[0], rC[1], 5.6, 6.2, (x, y, u, v, d) => hit ? (d < 0.45 ? C.W : C.g2) : (u + v < -0.2 ? C.g1 : C.g0));
    outline(C.K);
    if (hit) { sparkle(rC[0] + 6, rC[1] - 12, 4, C.W, C.g2); sparkle(rC[0] + 13, rC[1] - 2, 3, C.W, C.y); }

    return flush();
  };
})();
return fencing_scoring_box_iso;
},
function(){
const stained_glass_moon_charm_iso = (() => {
  // 三日月のステンド飾り  12fps
  const SC = 1.18;
  const PAL = {"K":"#1a1526","b0":"#162d75","b1":"#2368cc","b2":"#5eb8ff","b3":"#c2f0ff","i0":"#35268a","i1":"#6e5cd9","g0":"#9e6b20","g1":"#ffe066","W":"#ffffff"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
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
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48, sw = Math.sin(t * Math.PI / 24) * 3.0;
    // Hanging brass chain at top
    cyl(0, 0, 26, 30, 3.2, C.g1, C.g1, C.g0, C.g0);
    line(...proj(0, 0, 26), ...proj(sw * 0.4, 0, 18), C.g1, 1.0);
    // Extruded 3D isometric crescent moon (visible thickness & stained-glass facets!)
    for (let z = -12; z <= 18; z++) {
      const zp = z / 15;
      if (Math.abs(zp) > 1.05) continue;
      for (let u = -18; u <= 18; u++) {
        const d1 = Math.hypot(u + 2, z - 3), d2 = Math.hypot(u - 6, z - 6);
        if (d1 <= 17 && d2 >= 12.2) {
          const seg = Math.floor((Math.atan2(z - 3, u + 2) + Math.PI) / 0.72);
          const lead = Math.abs(((Math.atan2(z - 3, u + 2) + Math.PI) % 0.72) - 0.36) > 0.31;
          const col = lead ? C.K : (seg % 3 === 0 ? C.b2 : seg % 3 === 1 ? C.i1 : C.b1);
          // Back extruded thickness (dark blue bevel)
          rpx(...proj(u + sw, -3, z), C.b0);
          rpx(...proj(u + sw, -1, z), C.b0);
          rpx(...proj(u + sw, 1, z), col);
        }
      }
    }
    // Dangling golden star charm inside hollow
    const st = proj(6 + sw, 1, 2);
    sparkle(st[0], st[1], 4, C.g1, C.g0); px(st[0], st[1], C.W);
    outline(C.K);
    if (Math.sin(t * Math.PI / 12) > 0.3) sparkle(...proj(-12 + sw, 2, 11), 3, C.W, C.b3);

    return flush();
  };
})();
return stained_glass_moon_charm_iso;
},
function(){
const wooden_rain_wheel_iso = (() => {
  // 砂が鳴る回転木製ドラム  12fps
  const SC = 1;
  const PAL = {"K":"#261820","w0":"#5e311d","w1":"#9c5630","w2":"#e09e62","g0":"#648ca8","g1":"#d9f5ff","s0":"#d1a34b","s1":"#ffe078","c0":"#35a6db","c1":"#b8f2ff","m":"#f0ca59"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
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
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48, ang = (t / 48) * Math.PI * 2;
    // Wooden drum lying cleanly on 2:1 isometric plane!
    cyl(0, 0, -9, 5, 22, C.w2, C.w2, C.w1, C.w0);
    // Recessed glass top showing rotating wood spokes & falling beads
    const tc = proj(0, 0, 5.5);
    ellipse(tc[0], tc[1], 17.5, 8.8, (x, y, u, v) => (u + v < -0.5) ? C.g1 : C.g0);
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI / 2;
      line(tc[0], tc[1], tc[0] + Math.cos(a) * 16, tc[1] + Math.sin(a) * 8, C.w1, 1.3);
    }
    ellipse(tc[0], tc[1], 4, 2, C.w2);
    for (let i = 0; i < 12; i++) {
      const a = ang * 1.4 + i * 0.55, r = 5 + ((i * 3 + t) % 10);
      rpx(tc[0] + Math.cos(a) * r, tc[1] + Math.sin(a) * r * 0.45, i % 2 === 0 ? C.s1 : C.c1);
    }
    outline(C.K);
    const p1 = (t % 24) / 24;
    if (p1 < 0.85) ring(tc[0], tc[1], 23 + p1 * 7, 11.5 + p1 * 3.5, 0.7, C.c0, 0, Math.PI * 2);

    return flush();
  };
})();
return wooden_rain_wheel_iso;
},
function(){
const braided_hemp_cord_iso = (() => {
  // 撚り合わせた太い麻紐巻き  12fps
  const SC = 1;
  const PAL = {"K":"#261b18","h0":"#5e4028","h1":"#9c7244","h2":"#dbb884","h3":"#f5e2c1"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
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
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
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
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 40, sw = Math.sin(t * Math.PI / 20) * 3.0;
    for (let layer = 0; layer < 3; layer++) {
      const z = -9 + layer * 8.5, rx = 20 - layer * 1.2, ry = 10 - layer * 0.6;
      const c = proj(0, 0, z);
      for (let i = 0; i <= 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        if (Math.sin(a) < -0.15 && layer < 2) continue;
        const tw = Math.sin(a * 14 + layer * 1.8);
        ellipse(c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry, 4.8, 4.2, (x, y, u, v) =>
          v > 0.35 ? C.h0 : tw > 0.3 ? C.h3 : tw > -0.3 ? C.h2 : C.h1
        );
      }
    }
    const cTop = proj(0, 0, 8); ellipse(cTop[0], cTop[1], 11, 5.5, C.h0);
    // Unraveling loose tail curving right on ground plane
    const t0 = proj(16, 12, -9), t1 = proj(24 + sw * 0.5, 22, -9);
    capsule(t0[0], t0[1], t1[0], t1[1], 3.2, (x, y, u, nd, dx, dy) => dy < 0 ? C.h3 : C.h1);
    outline(C.K);

    return flush();
  };
})();
return braided_hemp_cord_iso;
}
]);
