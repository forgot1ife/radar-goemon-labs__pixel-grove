window.pixelBatch("6341-iso",[
function(){
const lantern_river_canal_iso = (() => {
  // 提灯ともる石橋の運河 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 12;
  const SCALE = 0.78;
  const PAL = {"K":"#141322","sk0":"#162044","sk1":"#263a70","sk2":"#485a94","st":"#fff2b0","s0":"#35384c","s1":"#5c6078","s2":"#8c90a8","r0":"#781422","r1":"#d92e36","r2":"#ff7048","g":"#ffe878","w0":"#101d3b","w1":"#1d386b","w2":"#39629c"};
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
      // Rounded scenic twilight vignette (inside [5,66])
      rbox(36, 36, 30, 29, 8, (x, y) => {
        if (y < 24) return ramp(['sk0', 'sk1'], clamp((y - 8) / 18, 0, 1), x, y, 0.25);
        if (y < 43) return ramp(['sk1', 'sk2'], clamp((y - 24) / 20, 0, 1), x, y, 0.25);
        return 'w0';
      });
      // Tiny glowing twilight moon & stars
      disc(52, 17, 4.2, 'st'); disc(54, 16, 3.6, 'sk0');
      pt(20, 15, 'st'); pt(34, 12, 'st'); pt(43, 21, 'st');
      // Sparkling twilight canal water with rippled glowing lantern reflections!
      for (let y = 44; y <= 63; y++) {
        for (let x = 7; x <= 64; x++) {
          if (!get(x, y)) continue;
          const rip = Math.sin(x * 0.35 + y * 0.7 - t * Math.PI * 4);
          let c = y > 56 ? 'w0' : 'w1';
          if (rip > 0.72) c = 'w2';
          // Shimmering red-gold vertical reflection streaks under lanterns
          for (const lx of [16, 36, 56]) {
            if (Math.abs(x - lx + Math.sin(y * 0.6 + t * Math.PI * 4) * 2.2) < 2.2) {
              c = ((y + Math.floor(t * 16)) & 1) ? 'r2' : 'g';
            }
          }
          pt(x, y, c);
        }
      }
      // Old arched stone bridge spanning canal
      for (let y = 30; y <= 46; y++) {
        for (let x = 7; x <= 64; x++) {
          const u = (x - 36) / 28;
          const topY = 39 - (1 - u * u) * 8;
          const archCut = Math.hypot((x - 36) / 14, (y - 46) / 11);
          if (y >= topY && archCut > 1) {
            const brick = ((x >> 2) + (y >> 1)) & 1;
            pt(x, y, y < topY + 2 ? 's2' : brick ? 's1' : 's0');
          }
        }
      }
      // Glowing crimson paper lanterns hanging along bridge & banks
      const lanterns = [[16, 29], [36, 24], [56, 29]];
      for (const [lx, ly] of lanterns) {
        const sw = Math.sin(t * Math.PI * 2 + lx) * 1.1;
        line(lx, ly - 5, lx + sw, ly - 2, 'K');
        // Warm glow ring
        disc(lx + sw, ly, 4.8, 'r0');
        oval(lx + sw, ly, 3.6, 4.2, 'r1');
        oval(lx + sw, ly, 2.0, 2.6, 'r2');
        pt(lx + sw, ly, 'g');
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
return lantern_river_canal_iso;
},
function(){
const mossy_rune_pillar_iso = (() => {
  // 苔むす光るルーン石柱 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 11;
  const SCALE = 0.8;
  const PAL = {"K":"#181e22","s0":"#353d4a","s1":"#596578","s2":"#8a98ab","s3":"#bcc9d9","m0":"#1f4222","m1":"#3b7530","m2":"#75b548","c0":"#1c5a8a","c1":"#3db2ff","c2":"#ccf4ff"};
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
      // Stepped mossy ancient stone plinth base
      rbox(cx, 60, 18, 4.2, 1.5, (x, y, u, v) => v < -0.3 ? 's2' : 's0');
      // Beveled square ancient stone obelisk pillar
      poly([[25, 16], [36, 10], [47, 16], [49, 57], [23, 57]], (x, y) => {
        const u = (x - cx) / 13;
        const crack = Math.abs(Math.sin(y * 0.25) * 4 + (x - cx)) < 0.8 && y > 35 && y < 48;
        if (crack) return 'K';
        return ramp(['s0', 's1', 's2', 's3'], clamp(0.62 - u * 0.35 - (y - 10) * 0.008, 0, 1), x, y, 0.14);
      });
      // Lush hanging green moss draped over crown & side crevices
      for (const [mx, my, mr] of [[28, 17, 5], [36, 12, 4.5], [44, 18, 4.2], [25, 42, 4], [46, 52, 4.5]]) {
        disc(mx, my, mr, (x, y, dx, dy) => dy < -1 ? 'm2' : dy > 2 ? 'm0' : 'm1');
      }
      // Three carved glowing blue magic runes lighting sequentially bottom -> top!
      const runes = [48, 37, 26];
      for (let i = 0; i < 3; i++) {
        const ry = runes[i];
        const phase = (t * 3 - i + 3) % 3;
        const lit = phase < 1.2;
        const c = lit ? (phase > 0.3 && phase < 0.8 ? 'c2' : 'c1') : 'c0';
        // Crisp geometric glyph
        poly([[cx, ry - 4], [cx + 4, ry], [cx, ry + 4], [cx - 4, ry]], c);
        if (i === 1) line(cx - 5, ry - 4, cx + 5, ry + 4, c);
        if (lit) pt(cx, ry, 'c2');
      }
      // Floating rune spark rising along side
      const sy = 56 - t * 44;
      star(cx + 15 * Math.sin(t * Math.PI * 2), sy, 2, 'c1', 'c2');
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
return mossy_rune_pillar_iso;
},
function(){
const embroidered_denim_vest_iso = (() => {
  // 花刺繍のデニムベスト iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 6;
  const SCALE = 0.8;
  const PAL = {"K":"#161b2e","d0":"#1c325e","d1":"#2f528f","d2":"#507dc2","d3":"#8eb6eb","y0":"#f5b828","y1":"#fff08a","g":"#54a64a","s0":"#98a6bd","s1":"#e8eff7","st":"#d99848"};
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
      const sw = Math.sin(t * Math.PI * 2) * 1.4;
      const cx = 36;
      // Sleeveless cropped indigo denim vest silhouette with V-neck
      for (let y = 11; y <= 60; y++) {
        const v = (y - 11) / 49;
        const hw = y < 31 ? 25.5 - Math.abs(y - 23) * 0.55 : 22.5 + v * 1.6 + sw * (v - 0.7);
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (y < 29 && Math.abs(x - cx) < 11.2 - (y - 11) * 0.56) continue;
          if (y > 57 + Math.sin(u * Math.PI * 2 + t * Math.PI * 2) * 1.6) continue;
          const seam = Math.abs(u) < 0.04 || Math.abs(Math.abs(u) - 0.65) < 0.04;
          const grain = h2(x, y >> 1) * 0.08;
          if (seam && ((y & 1) === 0)) pt(x, y, 'st');
          else pt(x, y, ramp(['d0', 'd1', 'd2', 'd3'], clamp(0.58 - u * 0.28 + grain, 0, 1), x, y, 0.1));
        }
      }
      poly([[cx - 12, 11], [cx - 15, 19], [cx - 4, 24]], 'd2');
      poly([[cx + 12, 11], [cx + 15, 19], [cx + 4, 24]], 'd1');
      for (const by of [31, 39, 47, 54]) {
        disc(cx, by, 2.2, (x, y, dx, dy) => dx + dy < 0 ? 's1' : 's0');
      }
      const flower = (fx, fy) => {
        for (let i = 0; i < 5; i++) {
          const a = i * (Math.PI * 2 / 5) + 0.3;
          disc(fx + Math.cos(a) * 3.1, fy + Math.sin(a) * 3.1, 1.7, 'y1');
        }
        disc(fx, fy, 1.3, 'y0');
        line(fx, fy + 3.5, fx - 2.5, fy + 7.5, 'g', 1.4);
      };
      flower(cx - 13, 45);
      flower(cx + 13, 41);
      flower(cx - 12, 29);
      if (Math.sin(t * Math.PI * 4) > 0.2) star(cx, 39, 2, 's0', 's1');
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
return embroidered_denim_vest_iso;
},
function(){
const hot_apple_cider_mug_iso = (() => {
  // シナモン香る林檎サイダー iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 10;
  const SCALE = 0.8;
  const PAL = {"K":"#26181c","m0":"#6e5246","m1":"#a88470","m2":"#d9beab","m3":"#f7ebe0","c0":"#782e12","c1":"#c45b1c","c2":"#f59c2e","c3":"#ffe078","a0":"#b8252b","a1":"#f0e2c0","b0":"#5e321a","b1":"#8c522a","s":"#fffcf5"};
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
      const cx = 33;
      // Sturdy ceramic mug ear handle on right
      oval(52, 43, 8.2, 9.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.55) return 0;
        return v < -0.2 ? 'm2' : 'm0';
      });
      // Warm speckled pottery mug cylinder
      rbox(cx, 44, 17, 17, 3.8, (x, y, u, v) => {
        if (v > 0.85) return 'm0';
        const speck = h2(x >> 1, y >> 1) > 0.88 ? -0.18 : 0;
        return ramp(['m0', 'm1', 'm2', 'm3'], clamp(0.66 - u * 0.42 - v * 0.14 + speck, 0, 1), x, y, 0.12);
      });
      // Glowing warm amber apple cider surface oval
      oval(cx, 29, 15.6, 5.2, (x, y, u, v) => ramp(['c0', 'c1', 'c2', 'c3'], clamp(0.62 - u * 0.35 - v * 0.25, 0, 1), x, y, 0.1));
      // Tilted cinnamon stick resting inside cider!
      cap(cx + 6, 29, cx + 16, 15, 2.2, 2.2, (x, y, s, d, rx) => rx < 0 ? 'b1' : 'b0');
      // Floating crimson-rimmed sliced apple disc bobbing gently
      const ay = 28 + Math.sin(t * Math.PI * 2) * 1.1;
      oval(cx - 5, ay, 7.5, 3.2, 'a0');
      oval(cx - 5, ay, 6.2, 2.3, 'a1');
      pt(cx - 6, ay, 'b0'); pt(cx - 4, ay, 'b0');
      // Rising sweet aromatic steam curls!
      for (let i = 0; i < 3; i++) {
        const u = (t + i / 3) % 1;
        const sy = 24 - u * 13;
        const sx = cx - 4 + (i - 1) * 7 + Math.sin(u * Math.PI * 2 + i) * 2.5;
        if (u < 0.86) disc(sx, sy, 2.6 - u * 1.2, 's');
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
return hot_apple_cider_mug_iso;
},
function(){
const wooden_acrobat_toy_iso = (() => {
  // 糸押し木製サーカス人形 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 8;
  const SCALE = 0.8;
  const PAL = {"K":"#26171e","w0":"#5e321a","w1":"#9c5e30","w2":"#d99e5e","w3":"#f7d8a8","r0":"#781422","r1":"#d92e36","r2":"#ff705c","y":"#ffe04d","b":"#3070b8"};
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
      // Press cycles smoothly: standing upright -> springs high into handstand!
      const flip = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
      const cx = 36;
      // Round wooden push-button base pedestal
      rbox(cx, 59, 13, 5.2, 3.0, (x, y, u, v) => v < -0.4 ? 'w3' : u > 0.35 ? 'w0' : 'w1');
      // Two tall parallel wooden support rods
      rbox(cx - 10, 39, 2.0, 17, 1.0, 'w2');
      rbox(cx + 10, 39, 2.0, 17, 1.0, 'w1');
      // Crossbar wire gripping acrobat's hands
      line(cx - 11, 25, cx + 11, 25, 'K', 1.8);
      // Acrobat figure rotating smoothly around crossbar axis (pivot y=25)!
      const pivY = 25;
      const bodyAng = flip * Math.PI;
      const tx = cx, ty = pivY + Math.cos(bodyAng) * 9.5;
      const hx = cx, hy = pivY + Math.cos(bodyAng) * -1.0;
      const lx = cx, ly = pivY + Math.cos(bodyAng) * 20;
      // Arms reaching out to crossbar posts
      line(cx - 10, pivY, cx, ty - Math.cos(bodyAng) * 3, 'r1', 3.4);
      line(cx + 10, pivY, cx, ty - Math.cos(bodyAng) * 3, 'r2', 3.4);
      // Legs kicking joyfully
      line(cx - 2.5, ty + Math.cos(bodyAng) * 2, cx - 5.5, ly, 'b', 3.6);
      line(cx + 2.5, ty + Math.cos(bodyAng) * 2, cx + 5.5, ly, 'b', 3.6);
      // Red circus tunic torso
      rbox(tx, ty, 5.2, 6.2, 2.5, (x, y, u, v) => u < -0.2 ? 'r2' : u > 0.4 ? 'r0' : 'r1');
      pt(tx, ty, 'y');
      // Cute painted wooden head + yellow cap tuft
      const headY = ty - Math.cos(bodyAng) * 9.2;
      disc(cx, headY, 5.2, (x, y, dx, dy) => dx + dy < -1 ? 'w3' : 'w2');
      disc(cx, headY - Math.cos(bodyAng) * 3.5, 3.2, 'y');
      pt(cx - 2, headY, 'K'); pt(cx + 2, headY, 'K');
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
return wooden_acrobat_toy_iso;
},
function(){
const kayak_double_paddle_iso = (() => {
  // 二枚羽のカヤックパドル iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 5;
  const SCALE = 0.8;
  const PAL = {"K":"#1a1e2e","s0":"#2d3042","s1":"#595f7a","s2":"#98a2bd","o0":"#8a2b12","o1":"#e0581c","o2":"#ff962e","y0":"#b88212","y1":"#f5cc2e","y2":"#fff69c","w0":"#2d8cd9","w1":"#7ce2ff","w2":"#ffffff"};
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
      const rock = Math.sin(t * Math.PI * 2) * 0.28;
      const ang = -0.68 + rock;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const cx = 36, cy = 36;
      // Sleek matte carbon paddle shaft
      cap(cx - ca * 19, cy - sa * 19, cx + ca * 19, cy + sa * 19, 1.9, 1.9, (x, y, s, d, rx, ry) => ry < 0 ? 's2' : 's0');
      // Vivid orange spoon blade at left end
      rotOval(cx - ca * 22, cy - sa * 22, 10.2, 5.4, ang, (x, y, u, v) => {
        if (Math.abs(v) < 0.14) return 'o0';
        return ramp(['o0', 'o1', 'o2'], clamp(0.65 - v * 0.4 - u * 0.25, 0, 1), x, y, 0.1);
      });
      // Vivid yellow spoon blade at right end
      rotOval(cx + ca * 22, cy + sa * 22, 10.2, 5.4, ang + 0.18, (x, y, u, v) => {
        if (Math.abs(v) < 0.14) return 'y0';
        return ramp(['y0', 'y1', 'y2'], clamp(0.68 - v * 0.4 - u * 0.22, 0, 1), x, y, 0.1);
      });
      // Splash water droplets kicking off the dipping blade!
      const side = Math.sin(t * Math.PI * 2) > 0 ? -1 : 1;
      const bx = cx + side * ca * 25, by = cy + side * sa * 25;
      for (let i = 0; i < 4; i++) {
        const u = ((t * 2) + i * 0.25) % 1;
        const dx = (i - 1.5) * 4.5;
        const dy = -Math.sin(u * Math.PI) * 7.5;
        disc(bx + dx, by + dy, 2.0 - u * 0.8, i & 1 ? 'w2' : 'w1');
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
return kayak_double_paddle_iso;
},
function(){
const ceramic_owl_planter_iso = (() => {
  // フクロウ形の陶器鉢飾り iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 10;
  const SCALE = 0.94;
  const PAL = {"K":"#1c202e","w0":"#9da9bf","w1":"#dee6f2","w2":"#ffffff","b0":"#1c4480","b1":"#3573bf","b2":"#75b4eb","y0":"#b87616","y1":"#f5c035","g0":"#1e542a","g1":"#3f8f45","g2":"#88d468","g3":"#d8ffb0"};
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
      const blink = (frame % 48) >= 34 && (frame % 48) <= 37;
      const cx = 36;
      // Lush green rosette succulent sprouting from top opening!
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI + 0.3 + i * (Math.PI - 0.6) / 6;
        const sw = Math.sin(t * Math.PI * 2 + i) * 0.04;
        rotOval(cx + Math.cos(a + sw) * 10, 22 + Math.sin(a) * 5.5, 8.2, 3.6, a + sw, (x, y, u, v) => v < -0.2 ? 'g3' : u < 0 ? 'g2' : 'g1');
      }
      oval(cx, 17, 5.2, 5.8, (x, y, u, v) => v < -0.2 ? 'g3' : 'g1');
      // Chubby round glazed white ceramic owl pot body
      oval(cx, 43, 18.5, 17.5, (x, y, u, v) => {
        // Cobalt painted scalloped feather pattern across lower belly
        if (v > 0.15) {
          const sx = ((x + ((y >> 2) & 1) * 4) % 8) - 4;
          const sy = (y % 5);
          if (Math.hypot(sx, sy) > 2.8 && Math.hypot(sx, sy) < 4.2) return u > 0.4 ? 'b0' : 'b1';
        }
        return ramp(['w0', 'w1', 'w2'], clamp(0.75 - u * 0.35 - v * 0.18, 0, 1), x, y, 0.08);
      });
      // Cute owl ear tufts
      poly([[cx - 17, 32], [cx - 21, 24], [cx - 10, 28]], 'b1');
      poly([[cx + 17, 32], [cx + 21, 24], [cx + 10, 28]], 'b0');
      // Big painted cobalt eye rings + sparkling blinking eyes
      for (const ex of [cx - 7.5, cx + 7.5]) {
        disc(ex, 36, 6.2, 'b1');
        disc(ex, 36, 4.4, 'w2');
        if (blink) line(ex - 2.5, 36, ex + 2.5, 36, 'K', 1.4);
        else { disc(ex, 36, 2.2, 'K'); pt(ex - 0.8, 35.2, 'w2'); }
      }
      // Little golden ceramic beak
      poly([[cx - 3.5, 39], [cx + 3.5, 39], [cx, 45]], (x, y) => x < cx ? 'y1' : 'y0');
      // Glint on forehead
      if (Math.sin(t * Math.PI * 4) > 0.2) star(cx - 12, 31, 2, 'b2', 'w2');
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
return ceramic_owl_planter_iso;
},
function(){
const wooden_clapper_blocks_iso = (() => {
  // 音程の違う二連ウッドブロック iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 9;
  const SCALE = 0.8;
  const PAL = {"K":"#26181c","w0":"#5e321a","w1":"#9c5c2e","w2":"#d99852","w3":"#f7d89c","s0":"#4a556e","s1":"#9aa8bf","c0":"#2e8cd9","c1":"#7ce2ff","c2":"#e8fcff"};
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
      const hitLeft = t < 0.5;
      const swing = hitLeft ? Math.sin(t * Math.PI * 2) : -Math.sin((t - 0.5) * Math.PI * 2);
      const cx = 36;
      // Sturdy mounting steel crossbar bracket
      rect(cx - 1, 44, 2.6, 16, 's0');
      rect(cx - 12, 57, 24, 3.2, 's1');
      line(21, 42, 51, 42, 's1', 2.4);
      // Larger low-pitch tubular wooden resonance block (left)
      rbox(22, 42, 11.5, 6.2, 3.0, (x, y, u, v) => {
        if (Math.abs(v) < 0.22 && u > -0.7 && u < 0.7) return 'K';
        return ramp(['w0', 'w1', 'w2', 'w3'], clamp(0.65 - v * 0.42 - u * 0.15, 0, 1), x, y, 0.1);
      });
      // Smaller high-pitch wooden block (right)
      rbox(50, 42, 9.2, 5.2, 2.6, (x, y, u, v) => {
        if (Math.abs(v) < 0.24 && u > -0.68 && u < 0.68) return 'K';
        return ramp(['w0', 'w1', 'w2', 'w3'], clamp(0.68 - v * 0.4 - u * 0.15, 0, 1), x, y, 0.1);
      });
      // Wooden striker mallet tapping left & right alternately!
      const mx = hitLeft ? 22 + Math.abs(1 - swing) * 9 : 50 - Math.abs(1 - swing) * 9;
      const my = hitLeft ? 34 - Math.sin(t * Math.PI * 2) * 14 : 34 - Math.sin((t - 0.5) * Math.PI * 2) * 14;
      line(cx, 12, mx, my, 'w2', 2.0);
      disc(mx, my, 4.2, (x, y, dx, dy) => dx + dy < -1 ? 'w3' : 'w0');
      // Blue popping sound ring bursting from struck block!
      const rx = hitLeft ? 22 : 50;
      const u = (t * 2) % 1;
      const ringR = 5 + u * 11;
      if (u < 0.85) {
        for (let a = 0; a < Math.PI * 2; a += 0.22) {
          pt(rx + Math.cos(a) * ringR, 38 + Math.sin(a) * (ringR * 0.65), u < 0.4 ? 'c2' : 'c1');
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
return wooden_clapper_blocks_iso;
},
function(){
const polished_tiger_eye_iso = (() => {
  // 縞模様の虎目石原石 iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 9;
  const SCALE = 0.92;
  const PAL = {"K":"#241514","b0":"#2e160d","b1":"#592c14","b2":"#9c521c","g0":"#c9821e","g1":"#f5b835","g2":"#ffe678","g3":"#fffbd0"};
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
      // Silky chatoyant golden sheen gliding horizontally across stone!
      const bandX = Math.sin(t * Math.PI * 2) * 0.55;
      const cx = 36, cy = 36;
      const pts = [[9, 34], [22, 13], [50, 15], [63, 35], [54, 57], [20, 59]];
      poly(pts, (x, y) => {
        const u = (x - cx) / 24, v = (y - cy) / 21;
        // Organic horizontal mineral banding stripes
        const stripe = Math.sin((v * 9.5) + Math.sin(u * 2.5) * 0.8);
        // Chatoyant glowing silky eye line moving horizontally
        const chat = Math.exp(-Math.pow((u - bandX) * 3.8, 2));
        const facet = Math.hypot(u, v) < 0.55 ? 0.14 : u > 0.35 && v > 0.25 ? -0.18 : 0;
        const val = clamp(0.4 + stripe * 0.24 + chat * 0.5 + facet, 0, 1);
        return ramp(['b0', 'b1', 'b2', 'g0', 'g1', 'g2', 'g3'], val, x, y, 0.1);
      });
      // Crisp bevel facet highlight edges
      line(24, 15, 29, 27, 'g2');
      line(29, 27, 48, 29, 'g3');
      line(29, 27, 22, 57, 'g0');
      star(cx + bandX * 16, 26, 2, 'g2', 'g3');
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
return polished_tiger_eye_iso;
},
function(){
const bamboo_soap_dish_iso = (() => {
  // すのこ型の竹製石けん置き iso (2:1 isometric 3D projection, 80px)
  const S = 80;
  const W = 72;
  const DEPTH = 10;
  const SCALE = 0.8;
  const PAL = {"K":"#241e1c","b0":"#6e5222","b1":"#a88438","b2":"#d9b85e","b3":"#f5e094","p0":"#b84f68","p1":"#eb8098","p2":"#ffb8c8","p3":"#fff0f4","s0":"#9cd6ff","s1":"#ffffff"};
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
      // Slatted bamboo soap dish tray (perspective oval-ish slab with slats)
      rbox(cx, 49, 25, 9.5, 4.2, (x, y, u, v) => {
        if (v > 0.65) return 'b0';
        const slat = (x + 2) % 7;
        if (slat < 2) return 'K';
        return ramp(['b0', 'b1', 'b2', 'b3'], clamp(0.68 - v * 0.35 - u * 0.15, 0, 1), x, y, 0.08);
      });
      // Horizontal side frame rails across bamboo slats
      rbox(cx, 42, 26, 2.2, 1.2, 'b2');
      rbox(cx, 56, 26, 2.2, 1.2, 'b0');
      // Plump pastel-pink rounded bar of soap resting smoothly atop slats
      rbox(cx, 39, 17, 8.8, 6.2, (x, y, u, v) => {
        if (v > 0.55) return 'p0';
        return ramp(['p0', 'p1', 'p2', 'p3'], clamp(0.68 - u * 0.25 - v * 0.38, 0, 1), x, y, 0.1);
      });
      // Glossy soap highlight band
      rotOval(cx - 6, 35, 5.2, 1.9, -0.15, 'p3');
      // Buoyant white & sky-tinted soap bubbles floating gently upward!
      const bubbles = [[20, 31, 4.2, 0], [49, 29, 5.2, 0.35], [35, 22, 3.6, 0.68], [28, 25, 2.6, 0.2]];
      for (const [bx, by, br, ph] of bubbles) {
        const u = (t + ph) % 1;
        const py = by - u * 11;
        const px = bx + Math.sin(u * Math.PI * 2 + ph * 6) * 2.4;
        if (u < 0.88) {
          disc(px, py, br, (x, y, dx, dy) => Math.hypot(dx, dy) > br - 1.0 ? 's0' : (dx + dy < -br * 0.3 ? 's1' : 'p3'));
          pt(px - br * 0.35, py - br * 0.35, 's1');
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
return bamboo_soap_dish_iso;
}
]);
