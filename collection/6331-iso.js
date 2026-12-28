window.pixelBatch("6331-iso",[
function(){
const matcha_warabi_cup_iso = (() => {
  // 黒蜜がけ抹茶わらび餅 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 10;
  const SCALE = 0.96;
  const PAL = {"K":"#1c1820","c0":"#4f3a30","c1":"#856552","c2":"#bf9b7e","c3":"#e6c9ad","m0":"#163820","m1":"#2b6332","m2":"#529c45","m3":"#88c962","m4":"#c8f09c","s0":"#2e1612","s1":"#5e2c1a","s2":"#9c5222","s3":"#ffdc9c","k0":"#b88228","k1":"#e6b856","p0":"#356b48"};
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
      const jig = Math.sin(t * Math.PI * 4) * 1.3;
      const cx = 36;
      // Bamboo toothpick pick leaning upper-right
      line(45, 31, 56, 12, 'k1', 1.8);
      line(46, 31, 57, 12, 'k0');
      // Small ceramic stoneware bowl
      for (let y = 40; y <= 62; y++) {
        const q = (y - 40) / 22;
        const hw = 24 * Math.sqrt(Math.max(0.28, 1 - q * q * 0.72));
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (y > 59) { pt(x, y, 'c0'); continue; }
          if (y < 44 && Math.abs(u) > 0.2) { pt(x, y, u < 0 ? 'c3' : 'c1'); continue; }
          const speck = h2(x >> 1, y >> 1) > 0.88 ? -0.2 : 0;
          pt(x, y, ramp(['c0', 'c1', 'c2', 'c3'], clamp(0.65 - u * 0.42 - q * 0.22 + speck, 0, 1), x, y, 0.12));
        }
      }
      // Three plump translucent matcha warabi-mochi cubes jiggling smoothly!
      const cube = (bx, by, w, h, ph) => {
        const jx = Math.sin(t * Math.PI * 4 + ph) * 1.0;
        const jy = jig * (ph ? 0.6 : 1.0);
        rbox(bx + jx, by + jy, w, h, 3.5, (x, y, u, v) => {
          // Golden kinako powder flecks
          if (h2(x, y) > 0.88 && v < 0.2) return 'k1';
          // Glossy dark kuromitsu brown syrup drizzling over top!
          if (v < -0.15 + Math.sin(u * 4 + ph) * 0.28) {
            return (u + v < -0.65) ? 's3' : (u > 0.35) ? 's0' : 's1';
          }
          return ramp(['m0', 'm1', 'm2', 'm3', 'm4'], clamp(0.68 - u * 0.25 - v * 0.35, 0, 1), x, y, 0.12);
        });
      };
      cube(cx - 10, 36, 9, 7.5, 0.8);
      cube(cx + 9, 36, 9, 7.5, 1.6);
      cube(cx, 27, 10.5, 8.2, 0);
      // Syrup gleam sparkle popping on top mochi
      if (Math.sin(t * Math.PI * 4) > 0.15) star(cx - 4, 23 + jig, 2, 's3', 'm4');
      // Subtle ceramic rim lip arc
      for (let i = -23; i <= 23; i++) {
        const u = i / 23;
        pt(cx + i, 40 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.5, u < 0 ? 'c3' : 'c1');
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
return matcha_warabi_cup_iso;
},
function(){
const arched_cat_stretch_iso = (() => {
  // 背中を伸ばす猫のシルエット体 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 7;
  const SCALE = 0.9;
  const PAL = {"K":"#141222","c0":"#232038","c1":"#3b375c","c2":"#5f5b85","c3":"#918eb8","r0":"#e03e52","r1":"#ff7d8a","e0":"#ffe45c"};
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
      const arch = Math.sin(t * Math.PI * 2) * 3.8;
      const cat = (c) => ramp(['c0', 'c1', 'c2'], c, 0, 0, 0);
      // Front paws stretched forward low on ground-left
      cap(12, 57, 25, 53, 2.8, 3.0, 'c1');
      disc(11, 56, 3.0, 'c2');
      // Lowered chest curving up into high arched spine
      for (let i = 0; i <= 36; i++) {
        const u = i / 36;
        const x = 23 + u * 27;
        const y = 50 - Math.sin(u * Math.PI) * (20 + arch) - u * 11;
        const r = 6.2 - Math.abs(u - 0.5) * 1.4;
        disc(x, y, r, (px2, py2, dx, dy) => dy < -2 ? 'c2' : dy > 2 ? 'c0' : 'c1');
      }
      // Head lowered playfully near paws with pointed ears & glowing amber eye
      oval(21, 47 + arch * 0.15, 7.2, 6.2, (x, y, u, v) => v < -0.3 ? 'c2' : 'c1');
      poly([[16, 42], [14, 34], [21, 41]], 'c1');
      poly([[22, 42], [25, 35], [27, 42]], 'c0');
      pt(17, 47, 'e0'); pt(18, 47, 'e0');
      // High hind legs anchored on right
      cap(50, 39 - arch * 0.25, 55, 57, 4.5, 2.6, 'c0');
      disc(53, 57, 2.9, 'c1');
      cap(47, 41 - arch * 0.25, 48, 57, 3.8, 2.4, 'c1');
      // Expressive sweeping S-curved tail curled high at right
      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const tx = 52 + Math.sin(u * Math.PI * 1.15) * 9;
        const ty = 37 - arch * 0.25 - u * 21;
        disc(tx, ty, 2.4 - u * 0.5, u > 0.6 ? 'c2' : 'c1');
      }
      // Bouncing crimson stretch-motion arcs hovering above the high arched back!
      const ry = 18 - arch * 0.8;
      for (const ox of [-9, 0, 9]) {
        line(36 + ox, ry - 4, 37 + ox * 0.7, ry + 1, Math.abs(ox) === 0 ? 'r0' : 'r1', 1.5);
      }
      // Subtle highlight curve down spine
      pt(35, 29 - arch * 0.7, 'c3'); pt(38, 28 - arch * 0.7, 'c3'); pt(41, 29 - arch * 0.7, 'c3');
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
return arched_cat_stretch_iso;
},
function(){
const sterile_forceps_jar_iso = (() => {
  // ピンセット立ての滅菌瓶 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 9;
  const SCALE = 0.8;
  const PAL = {"K":"#1b222e","g0":"#55708a","g1":"#94b8d4","g2":"#d2ebf7","g3":"#ffffff","l0":"#2d7aa6","l1":"#64b8de","l2":"#b8eeff","s0":"#49546e","s1":"#8697b5","s2":"#c9d7ec","s3":"#ffffff"};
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
      // Back jar rim lip
      oval(cx, 25, 16.5, 4.4, 'g1');
      // Two tall silver medical forceps standing crossed inside jar!
      const forceps = (ox, lean, topY) => {
        const bx = cx + ox * 0.3, by = 54;
        const tx = cx + ox + lean, ty = topY;
        line(bx - 1, by, tx - 3.5, ty, 's1', 1.8);
        line(bx + 1, by, tx + 3.5, ty, 's2', 1.8);
        // Finger ring loops atop forceps
        oval(tx - 4.2, ty - 2, 3.2, 3.6, (x, y, u, v) => Math.hypot(u, v) > 0.45 ? 's3' : 0);
        oval(tx + 4.2, ty - 2, 3.2, 3.6, (x, y, u, v) => Math.hypot(u, v) > 0.45 ? 's2' : 0);
      };
      forceps(-9, -4, 15);
      forceps(9, 4, 18);
      // Thick clear cylindrical glass sterilization jar
      for (let y = 25; y <= 61; y++) {
        const hw = 16.5;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          const wave = Math.sin(u * 2.8 + t * Math.PI * 2) * 1.4;
          if (y > 57) { pt(x, y, u < 0 ? 'g2' : 'g0'); continue; }
          if (Math.abs(u) > 0.85) { pt(x, y, u < 0 ? 'g3' : 'g0'); continue; }
          if (y >= 41 + wave) {
            // Subtle liquid tint preserving forceps silhouette beneath
            const sub = (Math.abs(x - (cx - 4)) < 1.5 || Math.abs(x - (cx + 4)) < 1.5) && y < 54;
            pt(x, y, sub ? 's0' : ramp(['l0', 'l1', 'l2'], clamp(0.65 - u * 0.35 - (y - 41) * 0.02, 0, 1), x, y, 0.1));
          } else {
            // Clear upper glass
            if (Math.abs(u + 0.55) < 0.12) pt(x, y, 'g3');
            else if (Math.abs(x - (cx - 7)) < 1.4 || Math.abs(x - (cx + 7)) < 1.4) pt(x, y, 's2');
            else if ((y & 1) === 0 && Math.abs(u) < 0.72) pt(x, y, 'g2');
          }
        }
      }
      // Bright meniscus line on liquid surface
      for (let i = -14; i <= 14; i++) {
        const u = i / 14;
        pt(cx + i, 41 + Math.sin(u * 2.8 + t * Math.PI * 2) * 1.4, 'l2');
      }
      // Front glass rim lip
      for (let i = -16; i <= 16; i++) {
        const u = i / 16;
        const ry = 25 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.4;
        pt(cx + i, ry, 'g3'); pt(cx + i, ry + 1, 'g1');
      }
      // Crisp specular highlight + sparkling metal glint at tips!
      line(cx - 12, 31, cx - 12, 54, 'g3', 1.4);
      const gl = Math.sin(t * Math.PI * 4);
      if (gl > 0.1) star(cx - 15, 11, 2, 's2', 's3');
      else star(cx + 15, 14, 2, 's2', 's3');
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
return sterile_forceps_jar_iso;
},
function(){
const electric_milk_frother_iso = (() => {
  // 卓上の電動ミルク泡立て器 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 6;
  const SCALE = 0.93;
  const PAL = {"K":"#1b1d28","s0":"#49526a","s1":"#8694b0","s2":"#cbd7ea","s3":"#ffffff","b0":"#164c7a","b1":"#2886c9","b2":"#6ec4ff","w":"#f7fcff"};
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
      const t = (frame % 24) / 24;
      const cx = 36;
      // Sturdy tabletop sleek silver base stand hint
      rbox(cx, 62, 11, 3.0, 1.5, (x, y, u, v) => v < 0 ? 's2' : 's0');
      // Ergonomic cylindrical silver handheld body
      rbox(cx, 25, 6.2, 13.5, 5.2, (x, y, u, v) => {
        if (v < -0.7) return 's3';
        return ramp(['s0', 's1', 's2', 's3'], clamp(0.62 - u * 0.52, 0, 1), x, y, 0.08);
      });
      // Power slide button pulsing blue when on
      rbox(cx, 20, 2.2, 4.0, 1.2, 'b1');
      pt(cx, 19, 'b2');
      // Slim metallic spinning shaft descending into whisk coil
      rect(cx - 1.3, 38, 2.6, 17, (x) => x < cx ? 's3' : 's0');
      // High-speed spinning spiral coil ring whisk at bottom
      const blur = Math.sin(t * Math.PI * 8);
      oval(cx, 54.5, 9.5 + Math.abs(blur) * 1.6, 3.8, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.45) return 0;
        const stripe = ((Math.round((u + blur) * 8)) & 1) === 0;
        return stripe ? 's3' : 's1';
      });
      // Swirling bright white milk foam bubbles dancing off whisk!
      for (let i = 0; i < 6; i++) {
        const u = (t + i / 6) % 1;
        const a = u * Math.PI * 2 + i;
        const rx = 10 + Math.sin(u * Math.PI) * 9;
        const bx = cx + Math.cos(a) * rx;
        const by = 54 + Math.sin(a * 0.5) * 4 - u * 8;
        disc(bx, by, 2.0 + (i % 2) * 1.1, 'w');
        if (i % 2 === 0) pt(bx + 1, by + 1, 'b2');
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
return electric_milk_frother_iso;
},
function(){
const wooden_jacobs_ladder_iso = (() => {
  // ぱたぱた返る板からくり iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 9;
  const SCALE = 0.8;
  const PAL = {"K":"#26181c","w0":"#5e321a","w1":"#945628","w2":"#c98444","w3":"#ecc07d","r0":"#6e1424","r1":"#c42936","r2":"#f25852"};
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
      // Cascading Jacob's ladder: 4 wooden blocks flipping cleanly top-to-bottom!
      for (let i = 0; i < 4; i++) {
        const phase = Math.max(0, Math.min(1, ((t + 0.14) % 1) * 4 - i));
        const flip = Math.cos(phase * Math.PI);
        const h = Math.max(2.6, Math.abs(flip) * 5.6);
        const xOff = Math.sin(phase * Math.PI) * (i % 2 === 0 ? 8.5 : -8.5) + (i % 2 === 0 ? -2.2 : 2.2);
        const by = 15 + i * 13.5;
        // Shadow edge below block
        rbox(cx + xOff, by + 2.5, 16, h, 1.8, 'w0');
        // Wood block main face showing alternating light/dark wood side on flip!
        const lit = flip >= 0;
        rbox(cx + xOff, by, 16, h, 1.8, (x, y, u, v) => {
          if (Math.abs(u) > 0.78 || v > 0.75) return 'w0';
          return lit ? ramp(['w1', 'w2', 'w3'], clamp(0.65 - u * 0.25 - v * 0.25, 0, 1), x, y, 0.12)
                     : ramp(['w0', 'w1', 'w2'], clamp(0.55 - u * 0.2, 0, 1), x, y, 0.12);
        });
        // Three bright crimson woven ribbon straps crossing face & linking next block
        if (i % 2 === 0) {
          rect(cx + xOff - 10, by - h, 3.2, h * 2 + 1.5, 'r1');
          rect(cx + xOff + 6.8, by - h, 3.2, h * 2 + 1.5, 'r2');
        } else {
          rect(cx + xOff - 1.6, by - h, 3.2, h * 2 + 1.5, 'r2');
        }
        // Vertical connecting ribbons to block below
        if (i < 3) {
          const nextP = Math.max(0, Math.min(1, t * 4 - (i + 1)));
          const nOff = Math.sin(nextP * Math.PI) * ((i + 1) % 2 === 0 ? 7.5 : -7.5);
          if (i % 2 === 0) {
            line(cx + xOff - 8.4, by + h, cx + nOff - 8.4, by + 13.5 - 4, 'r0', 2.4);
            line(cx + xOff + 8.4, by + h, cx + nOff + 8.4, by + 13.5 - 4, 'r1', 2.4);
          } else {
            line(cx + xOff, by + h, cx + nOff, by + 13.5 - 4, 'r1', 2.6);
          }
        }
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
return wooden_jacobs_ladder_iso;
},
function(){
const brass_wax_seal_stamp_iso = (() => {
  // 月紋章の真鍮シーリング印 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 8;
  const SCALE = 0.92;
  const PAL = {"K":"#24151b","w0":"#381917","w1":"#632920","w2":"#94432e","w3":"#c76c4a","w4":"#f0a67c","b0":"#6e4212","b1":"#b87d1c","b2":"#edbe3e","b3":"#fff2a0"};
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
      const tilt = Math.sin(t * Math.PI * 2) * 3.5;
      const cx = 36;
      // Tilted gleaming brass stamp head + engraved crescent moon emblem!
      const sy = 50;
      // Neck flare linking wooden handle to brass head
      cap(cx - tilt * 0.4, 34, cx + tilt * 0.3, 47, 5.5, 13, (x, y, s, d, rx) => ramp(['b0', 'b1', 'b2', 'b3'], clamp(0.62 - rx * 0.08, 0, 1), x, y, 0.1));
      // Thick cylindrical brass base disc
      oval(cx + tilt * 0.4, sy, 15.5, 9.2, (x, y, u, v) => {
        if (v < -0.1) return 'b2';
        return ramp(['b0', 'b1', 'b2'], clamp(0.65 - u * 0.3, 0, 1), x, y, 0.1);
      });
      // Visible tilted underside stamp face gleaming with engraved crescent moon!
      oval(cx + tilt * 0.5, sy + 2.5, 14.2, 8.2, (x, y, u, v) => {
        const dx = u - 0.12, dy = v;
        const inOuter = Math.hypot(u, v) < 0.62;
        const inCut = Math.hypot(dx - 0.22, dy + 0.05) < 0.52;
        if (inOuter && !inCut) return Math.sin(t * Math.PI * 4) > 0 ? 'b3' : 'b0';
        return ramp(['b0', 'b1', 'b2'], clamp(0.55 - u * 0.28 + v * 0.15, 0, 1), x, y, 0.08);
      });
      // Brass neck collar ring
      oval(cx - tilt * 0.4, 34, 6.2, 2.5, 'b2');
      // Rich turned dark mahogany wooden handle rising gracefully
      cap(cx - tilt * 0.5, 32, cx - tilt * 0.9, 17, 4.4, 8.8, (x, y, s, d, rx) => {
        return ramp(['w0', 'w1', 'w2', 'w3', 'w4'], clamp(0.62 - rx * 0.12, 0, 1), x, y, 0.1);
      });
      disc(cx - tilt * 0.9, 16, 8.6, (x, y, dx, dy) => ramp(['w0', 'w1', 'w2', 'w3', 'w4'], clamp(0.65 - (dx + dy) * 0.075, 0, 1), x, y, 0.12));
      // Glossy highlight dot on mahogany top & crescent sparkle
      rotOval(cx - tilt * 0.9 - 3, 12, 3.2, 1.5, -0.5, 'w4');
      star(cx + tilt * 0.5 - 5, sy + 3, Math.sin(t * Math.PI * 4) > 0 ? 3 : 2, 'b2', 'b3');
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
return brass_wax_seal_stamp_iso;
},
function(){
const rattan_magazine_basket_iso = (() => {
  // 籐編みの持ち手付き籠棚 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 11;
  const SCALE = 0.8;
  const PAL = {"K":"#261a18","r0":"#5e351c","r1":"#945a2b","r2":"#c98847","r3":"#ecc07d","m0":"#2d7ab8","m1":"#e04848","m2":"#f0c23a","m3":"#48a868","w":"#fffaf0"};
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
      const sw = Math.sin(t * Math.PI * 2) * 1.2;
      const cx = 36;
      // Arched curved rattan carry handle rising from basket center
      for (let i = -18; i <= 18; i++) {
        const u = i / 18;
        const hx = cx + u * 21;
        const hy = 31 - Math.sqrt(Math.max(0, 1 - u * u)) * 18;
        disc(hx, hy, 2.5, (px2, py2, dx, dy) => dy < -0.5 ? 'r3' : dy > 1 ? 'r0' : 'r1');
      }
      // Colorful magazines peeking upward from inside basket
      const mag = (mx, my, w, h, ang, col) => {
        const dx = Math.sin(ang + sw * 0.02) * h;
        const dy = Math.cos(ang) * h;
        poly([[mx - w, my], [mx + w, my], [mx + w + dx, my - dy], [mx - w + dx, my - dy]], col);
        line(mx - w * 0.3 + dx * 0.7, my - dy * 0.7, mx + w * 0.5 + dx * 0.7, my - dy * 0.7, 'w', 1.4);
      };
      mag(cx - 10, 44, 7.5, 22, -0.14, 'm0');
      mag(cx + 1, 44, 8, 25, 0.04, 'm1');
      mag(cx + 11, 44, 7, 19, 0.16, 'm2');
      mag(cx - 3, 44, 6.5, 21, -0.05, 'm3');
      // Curved woven honey-brown rattan basket front body
      for (let y = 37; y <= 61; y++) {
        const q = (y - 37) / 24;
        const hw = 25 - q * 5.2;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Crisp woven basket crosshatch texture
          const cellX = (x + ((y >> 2) & 1) * 3) % 6;
          const cellY = y % 4;
          const weave = (cellX < 4 && cellY < 3) ? 0.16 : -0.22;
          const rim = y < 41 ? 0.25 : y > 58 ? -0.25 : 0;
          pt(x, y, ramp(['r0', 'r1', 'r2', 'r3'], clamp(0.55 - u * 0.28 + weave + rim, 0, 1), x, y, 0.06));
        }
      }
      // Thick braided top rattan rim edge
      rbox(cx, 37, 25.5, 2.3, 1.5, (x, y, u, v) => v < 0 ? 'r3' : (Math.floor(x / 3) & 1) ? 'r1' : 'r2');
      // Glint sliding gently across rattan edge
      const gx = cx - 18 + t * 36;
      if (t < 0.85) pt(gx, 36, 'w');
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
return rattan_magazine_basket_iso;
},
function(){
const tuning_fork_resonance_iso = (() => {
  // 共鳴箱付き音叉の実験 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 9;
  const SCALE = 0.8;
  const PAL = {"K":"#231820","w0":"#5e321a","w1":"#94572c","w2":"#c9884a","w3":"#f0bd7a","s0":"#4a5570","s1":"#8697b5","s2":"#cfdcf2","s3":"#ffffff","c0":"#2e8cd9","c1":"#7ce2ff","c2":"#e8fcff"};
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
      const vib = Math.sin(t * Math.PI * 12) * 1.3;
      const cx = 36;
      // Warm wooden resonance box base with hollow opening on left front!
      rbox(cx, 53, 21, 9.5, 2.2, (x, y, u, v) => {
        if (v < -0.58) return 'w3';
        if (u > 0.65) return 'w0';
        return ramp(['w0', 'w1', 'w2'], clamp(0.55 - u * 0.25 - v * 0.22, 0, 1), x, y, 0.12);
      });
      // Dark resonant opening cavity on left face
      rbox(cx - 10, 54, 6.2, 5.2, 1.0, 'K');
      // Mounting socket collar on top of box
      rbox(cx + 2, 42, 4.2, 2.8, 1.0, 's0');
      // Upright silver tuning fork vibrating crisply!
      cap(cx + 2, 42, cx + 2, 33, 2.2, 2.2, 's1');
      // U-curve base
      for (let i = -8; i <= 8; i++) {
        const u = i / 8;
        disc(cx + 2 + u * 8.5, 33 - (1 - Math.sqrt(Math.max(0, 1 - u * u))) * 5, 2.0, 's2');
      }
      // Left & right steel tines vibrating in opposite phase!
      cap(cx - 6.5, 30, cx - 6.5 + vib, 12, 2.0, 2.0, (x, y, s, d, rx) => rx < 0 ? 's3' : 's1');
      cap(cx + 10.5, 30, cx + 10.5 - vib, 12, 2.0, 2.0, (x, y, s, d, rx) => rx < 0 ? 's3' : 's1');
      // Expanding cyan soundwave arcs radiating from fork & box opening!
      for (let i = 0; i < 2; i++) {
        const u = (t * 2 + i * 0.5) % 1;
        const rad = 5 + u * 16;
        for (let a = -0.6; a <= 0.6; a += 0.08) {
          pt(cx + 12 + Math.cos(a) * rad, 20 + Math.sin(a) * rad, u < 0.5 ? 'c1' : 'c0');
          pt(cx - 8 - Math.cos(a) * rad, 20 + Math.sin(a) * rad, u < 0.5 ? 'c1' : 'c0');
        }
        // Opening wave arcs drifting left
        for (let a = 2.6; a <= 3.7; a += 0.14) {
          pt(cx - 12 + Math.cos(a) * (4 + u * 10), 54 + Math.sin(a) * (4 + u * 10), 'c2');
        }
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
return tuning_fork_resonance_iso;
},
function(){
const field_cassette_deck_iso = (() => {
  // 肩掛けの小型録音機 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 11;
  const SCALE = 0.8;
  const PAL = {"K":"#161722","d0":"#242636","d1":"#3f4259","d2":"#636885","s0":"#6e7a94","s1":"#b2c0d6","s2":"#e8eff7","s3":"#ffffff","r0":"#8a1c28","r1":"#e63946","r2":"#ff8a80","b0":"#1c2a42","b1":"#355078","y":"#f5cb42","br":"#5e3824"};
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
      const cx = 36, cy = 41;
      // Shoulder strap arch hanging cleanly over top
      for (let i = -20; i <= 20; i++) {
        const u = i / 20;
        const sx = cx + u * 23;
        const sy = 25 - Math.sqrt(Math.max(0, 1 - u * u)) * 13;
        disc(sx, sy, 1.9, 'br');
      }
      // Rugged portable silver & black cassette recorder body
      rbox(cx, cy, 24, 17, 3.0, (x, y, u, v) => {
        if (v < -0.68) return 's2';
        if (v > 0.72) return 'd0';
        return Math.abs(u) > 0.85 || v < -0.35 ? 's1' : 'd1';
      });
      // Control buttons along upper silver bezel
      for (let i = 0; i < 4; i++) {
        rbox(18 + i * 6.5, 29, 2.5, 2.0, 0.5, i === 0 ? 'r1' : 'd0');
      }
      // VU recording meter pane with dancing red needle!
      rbox(50, 30, 6.2, 3.6, 0.8, 's3');
      const vu = Math.sin(t * Math.PI * 6) * 0.75;
      line(50, 33, 50 + Math.sin(vu) * 4.5, 28, 'r1');
      // Transparent cassette bay pane + twin spinning tape reels!
      rbox(cx - 2, 46, 15.5, 8.2, 1.4, 'b0');
      rbox(cx - 2, 46, 13.5, 6.2, 1.0, 'b1');
      const spin = t * Math.PI * 4;
      for (const rx of [cx - 9, cx + 5]) {
        disc(rx, 46, 4.4, 'K');
        disc(rx, 46, 3.1, 's2');
        for (let s = 0; s < 3; s++) {
          const a = spin + s * (Math.PI * 2 / 3);
          pt(rx + Math.cos(a) * 1.9, 46 + Math.sin(a) * 1.9, 'K');
        }
      }
      // Glowing red record LED blinking
      disc(52, 41, 1.8, Math.sin(t * Math.PI * 8) > -0.2 ? 'r1' : 'r0');
      // Speaker grille dots lower-right
      for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 3; gx++) pt(49 + gx * 2.5, 47 + gy * 2.5, 'K');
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
return field_cassette_deck_iso;
},
function(){
const retro_milk_box_iso = (() => {
  // 軒先の木製牛乳受け箱 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 12;
  const SCALE = 0.8;
  const PAL = {"K":"#26181e","w0":"#5e341c","w1":"#945b30","w2":"#c98e52","w3":"#ecc185","c0":"#b6bec9","c1":"#e6ebf2","c2":"#ffffff","b0":"#1f4f94","b1":"#428cd6","b2":"#a4d6ff","r0":"#d93e3e"};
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
      const open = Math.max(0, Math.sin(t * Math.PI * 2)) * 12;
      const cx = 36;
      // Slanted wooden roof lid over milk box
      poly([[11, 22], [36, 13], [61, 22], [61, 26], [11, 26]], (x, y) => y < 19 ? 'w3' : y < 23 ? 'w2' : 'w0');
      // Outer warm wooden box frame
      rbox(cx, 44, 21, 19, 2.0, (x, y, u, v) => {
        if (Math.abs(u) > 0.85 || Math.abs(v) > 0.85) return u > 0 ? 'w0' : 'w2';
        return 'K';
      });
      // Interior dark cavity revealing two gleaming white glass milk bottles!
      rbox(cx, 44, 17, 15, 1.0, 'w0');
      for (const bx of [cx - 7, cx + 6]) {
        rbox(bx, 49, 5.2, 8.8, 2.2, (x, y, u) => u < -0.3 ? 'c2' : u > 0.4 ? 'c0' : 'c1');
        rect(bx - 2.6, 36, 5.2, 6, 'c1');
        rect(bx - 3.2, 34.5, 6.4, 2.2, bx < cx ? 'r0' : 'b1');
      }
      // Swinging white painted front door hinging open leftward!
      const doorW = 34 - open;
      const rightEdge = 19 + doorW;
      poly([[19, 28], [rightEdge, 28 + open * 0.2], [rightEdge, 59 - open * 0.2], [19, 59]], (x, y) => {
        const u = (x - 19) / Math.max(1, doorW);
        if (u < 0.08 || u > 0.92) return 'c0';
        return u < 0.35 ? 'c2' : 'c1';
      });
      // Iconic cobalt-blue milk bottle emblem painted on door face
      if (doorW > 18) {
        const ex = 19 + doorW * 0.5;
        rbox(ex, 45, Math.min(5, doorW * 0.16), 7, 1.8, 'b1');
        rect(ex - 2, 36, 4, 4, 'b0');
        // Handle knob on right side of door
        disc(rightEdge - 3.5, 44, 2.0, 'w1');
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
return retro_milk_box_iso;
}
]);
