window.pixelBatch("6951-mono",[
function(){
const porcelain_bell_wisp_mono = (() => {
  // 鈴を鳴らして浮く白磁の鈴おばけ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const px1 = cx + Math.cos(a) * rx, py1 = cy + Math.sin(a) * ry;
      line(px0, py0, px1, py1, c, w);
      px0 = px1; py0 = py1;
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const floatY = Math.sin(ph) * 6;
    const sway = Math.sin(ph * 2) * 0.14;
    const cx = 78 + Math.sin(ph * 2) * 3;
    const bellTop = 34 + floatY;

    buf.fill(0);

    // Subtle tiny floating drop shadow stipple far beneath
    oval(78, 137, 26, 4.5, (x, y) => {
      const d = Math.hypot((x - 78) / 26, (y - 137) / 4.5);
      return bayer(x, y) < (1 - d) * (0.42 - floatY * 0.015) ? K : 0;
    });

    // Billowing white cloth ghost tail dangling from inside the bell!
    const tailSwing = -Math.sin(ph * 2 - 0.5) * 14;
    part(() => {
      poly([
        [cx - 14, bellTop + 56],
        [cx + 14, bellTop + 56],
        [cx + 16 + tailSwing * 0.5, bellTop + 76],
        [cx + 5 + tailSwing, bellTop + 94],
        [cx - 5 + tailSwing * 0.85, bellTop + 82],
        [cx - 17 + tailSwing * 0.55, bellTop + 75]
      ], (x, y) => {
        const v = (y - (bellTop + 56)) / 38;
        const u = (x - cx) / 18;
        const d = (1 - v) * 0.18 + Math.max(0, u * 0.28);
        return bayer(x, y) < d ? K : W;
      });
    }, K, 2);

    // Inner dark bell skirt recess + swinging round brass clapper bead
    part(() => {
      oval(cx + sway * 16, bellTop + 59, 44, 11, (x, y) => {
        const d = Math.hypot((x - cx) / 44, (y - (bellTop + 59)) / 11);
        return bayer(x, y) < 0.72 + (1 - d) * 0.2 ? K : W;
      });
      // Clapper sphere peaking out the bottom edge
      oval(cx + sway * 38, bellTop + 63, 7, 6.5, (x, y) => x < cx + sway * 38 ? W : (bayer(x, y) < 0.5 ? K : W));
    }, K, 2);

    // Small brass hanging ring loop on top of the porcelain bell
    part(() => {
      oval(cx - sway * 24, bellTop - 9, 9.5, 9.5, (x, y) => {
        const u = (x - (cx - sway * 24)) / 9.5;
        return bayer(x, y) < (u > 0.2 ? 0.52 : 0.12) ? K : W;
      });
    }, K, 2);
    oval(cx - sway * 24, bellTop - 9, 4.2, 4.2, K);
    oval(cx - sway * 24, bellTop - 9, 2.5, 2.5, 0);

    // Main gleaming white porcelain bell body (with delicate blue floral engraving!)
    part(() => {
      for (let y = Math.round(bellTop); y <= Math.round(bellTop + 61); y++) {
        const v = (y - bellTop) / 61;
        // Classic graceful curved flared porcelain bell silhouette
        const hw = 14 + Math.pow(v, 0.85) * 32 + Math.pow(Math.max(0, v - 0.7), 2) * 85;
        const rowX = cx + (v - 0.35) * sway * 32;
        for (let x = Math.round(rowX - hw); x <= Math.round(rowX + hw); x++) {
          const u = (x - rowX) / hw;
          // Crisp bright porcelain left, soft airy Bayer halftone shading right
          let d = Math.max(0, (u + 0.12) * 0.42 + (v > 0.84 ? (v - 0.84) * 1.4 : 0));
          // Glossy white curved highlight band
          if (u > -0.62 && u < -0.25 && v > 0.12 && v < 0.78) d = 0.0;
          // Engraved lower gold/porcelain rim stripe
          if (v > 0.88 && v < 0.94) d = Math.max(d, 0.72);
          px(x, y, bayer(x, y) < d ? K : W);
        }
      }
      // Curved flared porcelain bell rim front lip
      oval(cx + sway * 18, bellTop + 59, 49, 8.5, (x, y) => {
        const u = (x - (cx + sway * 18)) / 49;
        return y > bellTop + 61 ? (bayer(x, y) < 0.65 ? K : W) : (bayer(x, y) < Math.max(0, (u + 0.2) * 0.38) ? K : W);
      });
    }, K, 3);

    // Subtle delicate floral petal clusters on the bell shoulders!
    for (const side of [-1, 1]) {
      const fx = cx + side * 26 + sway * 6;
      const fy = bellTop + 26;
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        px(fx + Math.cos(ang) * 4, fy + Math.sin(ang) * 4, K);
        px(fx + Math.cos(ang) * 3, fy + Math.sin(ang) * 3, K);
      }
      px(fx, fy, W);
      px(fx + side * 7, fy + 6, K);
      px(fx + side * 9, fy + 9, K);
    }

    // Sweet cute kawaii face right on the porcelain bell!
    const faceX = cx + sway * 12;
    const faceY = bellTop + 34;
    for (const s of [-1, 1]) {
      oval(faceX + s * 11, faceY, 4.2, 5.2, K);
      px(faceX + s * 11 - 1, faceY - 2, W);
      // Soft stippled rosy blush dots
      for (let bx = -4; bx <= 4; bx += 2) {
        px(faceX + s * 19 + bx, faceY + 6 + (bx % 2), K);
      }
    }
    // Sweet tiny smiling mouth
    arc(faceX, faceY + 3, 5, 3.5, 0.25, Math.PI - 0.25, K, 2);

    // Crisp musical chime ring bursts & golden note sparkles ("chirin!")
    const chimePhase = (t % 24) / 24;
    if (chimePhase < 0.72) {
      const rArc = 10 + chimePhase * 22;
      const fade = chimePhase > 0.45;
      for (const s of [-1, 1]) {
        const bx = cx + s * (50 + chimePhase * 6);
        const by = bellTop + 42 - chimePhase * 8;
        if (!fade || t % 2 === 0) {
          arc(bx, by, rArc * 0.4, rArc * 0.7, s > 0 ? -0.9 : Math.PI - 0.9, s > 0 ? 0.9 : Math.PI + 0.9, K, 2);
        }
      }
    }
    const sp1 = Math.max(0, Math.sin(ph * 2));
    if (sp1 > 0.35) star(cx - 52, bellTop + 18, 2 + sp1 * 6);
    const sp2 = Math.max(0, Math.sin(ph * 2 + 1.8));
    if (sp2 > 0.35) star(cx + 50, bellTop + 14, 2 + sp2 * 5.5);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcelain_bell_wisp_mono;
},
function(){
const fingernail_crescent_mono = (() => {
  // 白い半月が光る指先　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const px1 = cx + Math.cos(a) * rx, py1 = cy + Math.sin(a) * ry;
      line(px0, py0, px1, py1, c, w);
      px0 = px1; py0 = py1;
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Bake static fingertip skin contour & cuticle pocket!
  const base = new Uint32Array(N * N);
  const cx = 78;
  buf.fill(0);

  // Rounded close-up thumb silhouette
  part(() => {
    for (let y = 18; y <= 138; y++) {
      const v = (y - 18) / 120;
      let hw;
      if (v < 0.36) {
        const u = 1 - v / 0.36;
        hw = 38 * Math.sqrt(Math.max(0, 1 - u * u));
      } else {
        hw = 38 + Math.sin((v - 0.36) * Math.PI * 1.1) * 5;
      }
      // Subtle tapered flat base cut edge
      if (y > 132) hw -= (y - 132) * 1.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / Math.max(1, hw);
        // Clean warm skin woodcut shading: airy top-left, smooth Bayer wrap around sides
        let d = 0.22 + Math.pow(Math.abs(u + 0.08), 1.6) * 0.42 + (u > 0.25 ? 0.16 : 0);
        // Knuckle skin crease shading near bottom
        if (y > 96) {
          const kWave = Math.sin((y - 98) * 0.42 + Math.abs(u) * 1.2);
          if (y > 106 && y < 126 && Math.abs(u) < 0.72 && kWave > 0.85) d += 0.48;
        }
        // Darkened skin shadow framing nail side walls
        if (y > 28 && y < 96 && Math.abs(u) > 0.72) d += 0.18;
        // Bottom wrist cut soft shadow
        if (y > 128) d += 0.18;
        px(x, y, bayer(x, y) < Math.min(0.86, d) ? K : W);
      }
    }
  }, K, 3);

  // Subtle curved engraved thumb knuckle lines
  arc(cx, 118, 22, 5.5, Math.PI * 0.15, Math.PI * 0.85, K, 1);
  arc(cx, 125, 16, 4.0, Math.PI * 0.22, Math.PI * 0.78, K, 1);
  // Subtle crisp skin rim highlight left flank
  for (let y = 55; y <= 118; y++) {
    px(cx - 33, y, W);
    px(cx - 32, y, W);
  }

  // Dark recessed cuticle pocket line framing the base of the fingernail
  arc(cx, 74, 29, 20, Math.PI * 0.05, Math.PI * 0.95, K, 3);
  base.set(buf);

  function insideNail(x, y) {
    // Broad manicured rounded thumb nail shape
    const ny = (y - 59) / 31;
    if (ny < -1 || ny > 1) return false;
    const widthScale = ny < 0 ? Math.sqrt(Math.max(0, 1 - ny * ny)) : (0.98 - ny * 0.14);
    const nx = (x - cx) / (28.5 * Math.max(0.05, widthScale));
    return Math.abs(nx) <= 1.0 && ny <= 0.95;
  }

  function isNailBorder(x, y) {
    if (!insideNail(x, y)) return false;
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      if (!insideNail(x + dx, y + dy)) return true;
    }
    return false;
  }

  function star(sx, sy, r) {
    sx = Math.round(sx); sy = Math.round(sy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(sx + i, sy, W); px(sx, sy + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(sx - k, sy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Straight crisp gleaming white reflection band sweeping left -> right!
    const sweepX = cx - 44 + (t / 48) * 88;

    buf.set(base);
    cur = buf;

    for (let y = 26; y <= 92; y++) {
      for (let x = cx - 32; x <= cx + 32; x++) {
        if (!insideNail(x, y)) continue;
        if (isNailBorder(x, y)) {
          buf[y * N + x] = K;
          continue;
        }
        const u = (x - cx) / 28.5;
        const v = (y - 59) / 31;
        // Free manicured white tip edge along very top of fingernail
        const tipDist = Math.hypot(u, v + 0.08);
        const isFreeEdge = v < -0.68 || (v < -0.45 && tipDist > 0.88);
        // Signature crisp white half-moon lunula at base of nail!
        const lunulaDist = Math.hypot((x - cx) / 20, (y - 89) / 14.5);
        const isLunula = lunulaDist < 1.0 && y > 74;
        // Moving crisp vertical/slightly-tilted white luster ribbon!
        const sheenDist = Math.abs(x - (sweepX + (y - 59) * 0.08));
        const isSheen = sheenDist < 5.5 && v > -0.82 && v < 0.82;
        const isSheenThin = sheenDist >= 7.5 && sheenDist < 9.5 && v > -0.7 && v < 0.65;

        if (isFreeEdge) {
          buf[y * N + x] = W;
          if (Math.abs(v + 0.68) < 0.045) buf[y * N + x] = K;
        } else if (isLunula) {
          buf[y * N + x] = W;
          if (lunulaDist > 0.90 && lunulaDist < 1.0) buf[y * N + x] = bayer(x, y) < 0.55 ? K : W;
        } else if (isSheen || isSheenThin) {
          buf[y * N + x] = W;
        } else {
          // Delicate clean pink-nail halftone gradient (airy bright, slightly richer on right curve)
          let d = 0.16 + Math.max(0, (u + 0.15) * 0.24) + (u < -0.62 ? 0.14 : 0) + (Math.abs(u) > 0.84 ? 0.18 : 0);
          // Delicate cuticle shadow tint
          if (y > 83) d += 0.1;
          buf[y * N + x] = bayer(x, y) < Math.min(0.62, d) ? K : W;
        }
      }
    }

    // Crisp sparkle popping off the nail crown when gleam crosses center
    const sp = Math.max(0, 1 - Math.abs(sweepX - (cx - 4)) / 18);
    if (sp > 0.25) star(cx - 4, 42, 2 + sp * 7);

    // Subtle secondary rim glint on top edge
    if (Math.sin(ph) > 0.35) star(cx + 18, 52, 2 + Math.sin(ph) * 4);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fingernail_crescent_mono;
},
function(){
const clockwork_monocle_visor_mono = (() => {
  // 二重レンズが回る歯車片眼鏡　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawGear(gx, gy, rIn, rOut, teeth, angle, lightShade) {
    part(() => {
      const x0 = Math.floor(gx - rOut - 2), x1 = Math.ceil(gx + rOut + 2);
      const y0 = Math.floor(gy - rOut - 2), y1 = Math.ceil(gy + rOut + 2);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - gx, dy = y - gy;
          const dist = Math.hypot(dx, dy);
          if (dist > rOut) continue;
          const a = Math.atan2(dy, dx) - angle;
          const wave = Math.cos(a * teeth);
          const edgeR = wave > 0.15 ? rOut : rIn;
          if (dist <= edgeR) {
            if (dist < rIn * 0.42) continue; // inner axle hole
            const shade = (dy > 0 ? 0.25 : 0) + (dx > 0 ? 0.22 : 0) + (lightShade ? 0.0 : 0.12);
            const ring = Math.abs(dist - rIn * 0.72) < 1.2 ? 0.35 : 0;
            px(x, y, bayer(x, y) < Math.min(0.88, shade + ring) ? K : W);
          }
        }
      }
    }, K, 2);
    // Crisp hub pin outline
    oval(gx, gy, rIn * 0.24, rIn * 0.24, K);
    oval(gx - 0.5, gy - 0.5, Math.max(1, rIn * 0.1), Math.max(1, rIn * 0.1), W);
  }

  function drawLens(lx, ly, r, glintShift, isSecondary) {
    // Ornate riveted brass frame bezel
    part(() => {
      oval(lx, ly, r + 7, r + 7, (x, y) => {
        const u = (x - lx) / (r + 7), v = (y - ly) / (r + 7);
        const shade = Math.max(0, (u + v) * 0.38 + 0.18);
        return bayer(x, y) < Math.min(0.82, shade) ? K : W;
      });
    }, K, 3);
    // Brass bezel rivets
    const rivets = isSecondary ? 4 : 8;
    for (let i = 0; i < rivets; i++) {
      const a = (i / rivets) * Math.PI * 2 + 0.3;
      const rx = lx + Math.cos(a) * (r + 3.5);
      const ry = ly + Math.sin(a) * (r + 3.5);
      oval(rx, ry, 2, 2, K);
      px(rx - 0.5, ry - 0.5, W);
    }
    // Inner blue crystal magnifying glass lens
    oval(lx, ly, r, r, K);
    oval(lx, ly, r - 2, r - 2, (x, y) => {
      const u = (x - lx) / (r - 2);
      const v = (y - ly) / (r - 2);
      // Translucent optical blue halftone gradient + sharp sweeping white glass band!
      let d = 0.24 + Math.max(0, (u + v) * 0.26);
      const band = u + v * 0.55 - glintShift;
      if (Math.abs(band + 0.18) < 0.22 || Math.abs(band - 0.25) < 0.09) d = 0;
      if (Math.hypot(u, v) > 0.85) d += 0.25;
      return bayer(x, y) < Math.min(0.75, d) ? K : W;
    });
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const glint = Math.sin(ph) * 0.32;

    buf.fill(0);

    // Trailing brass beaded monocle chain on right side!
    const sway = Math.sin(ph) * 3.5;
    for (let i = 0; i <= 11; i++) {
      const u = i / 11;
      const chx = 109 + Math.sin(u * Math.PI * 0.9) * 18 + sway * u;
      const chy = 82 + u * 50;
      part(() => {
        oval(chx, chy, 3.2, 3.6, (x, y) => (y < chy ? W : (bayer(x, y) < 0.55 ? K : W)));
      }, K, 1);
    }

    // Meshing spinning brass gears! (Upper right big gear + lower left small gear)
    drawGear(114, 42, 14, 21, 9, ph, true);
    drawGear(34, 108, 12, 18, 8, -ph * (9 / 8), false);

    // Main central ornate brass monocle lens
    drawLens(74, 72, 31, glint, false);

    // Secondary swing-arm magnifying loupe mounted at bottom-left of main bezel
    const swingAng = ph * 0.0 + Math.sin(ph) * 0.1;
    const sx = 54 + Math.sin(swingAng) * 6;
    const sy = 96 + Math.cos(swingAng) * 2;
    // Small pivot hinge arm bracket linking loupe to rim
    part(() => {
      line(42, 74, sx - 12, sy - 6, (x, y) => bayer(x, y) < 0.38 ? K : W, 6);
    }, K, 2);
    drawLens(sx, sy, 13.5, -glint * 0.8, true);

    // Tiny sharp glint cross star on upper-left lens rim
    if (Math.sin(ph * 2) > 0.2) {
      const sx2 = 60, sy2 = 54;
      const sr = Math.round(3 + Math.sin(ph * 2) * 5);
      for (let i = -sr; i <= sr; i++) {
        buf[sy2 * N + (sx2 + i)] = W;
        buf[(sy2 + i) * N + sx2] = W;
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_monocle_visor_mono;
},
function(){
const mount_whistle_call_ui_mono = (() => {
  // 乗り物を呼び出す角笛ボタンUI　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const B4 = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).map(v => (v + 0.5) / 16);

  function bayer(x, y) { return B4[(y & 3) * 4 + (x & 3)]; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 10 && y >= 10 && x <= N - 11 && y <= N - 11) buf[y * N + x] = c;
  }
  function ovalFill(cx, cy, rx, ry, colFn) {
    const y0 = Math.max(10, Math.ceil(cy - ry - 0.5));
    const y1 = Math.min(N - 11, Math.floor(cy + ry + 0.5));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (v * v > 1) continue;
      const hw = rx * Math.sqrt(1 - v * v);
      const x0 = Math.max(10, Math.ceil(cx - hw));
      const x1 = Math.min(N - 11, Math.floor(cx + hw));
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const c = colFn(x, y, (x - cx) / rx, v);
        if (c) buf[row + x] = c;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = Math.max(0, (w - 1) * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ovalFill(x, y, r, r, () => c);
    }
  }
  function arcWave(cx, cy, r, a0, a1) {
    const n = Math.max(8, Math.ceil((a1 - a0) * r * 1.4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      ovalFill(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.5, 2.5, () => K);
    }
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      ovalFill(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.3, 1.3, () => W);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bounce = Math.sin(ph * 2) * 0.045;
    const rx = 55 * (1 + bounce);
    const ry = 55 * (1 - bounce * 0.7);
    const cx = 78;
    const cy = 79 + Math.sin(ph * 2) * 2.5;

    buf.fill(0);

    // Subtle UI button base drop shadow
    ovalFill(cx, 134, 41, 5.5, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      return bayer(x, y) < (1 - d) * 0.45 ? K : 0;
    });

    // Extruded brass bottom rim + thick outer outline (fast analytical ovals!)
    ovalFill(cx, cy + 4, rx + 3, ry + 3, () => K);
    ovalFill(cx, cy + 4, rx, ry, (x, y) => bayer(x, y) < 0.72 ? K : W);
    ovalFill(cx, cy, rx + 3, ry + 3, () => K);
    ovalFill(cx, cy, rx, ry, (x, y, u, v) => {
      const shade = Math.max(0, 0.24 + (u + v) * 0.32);
      return bayer(x, y) < (shade > 0.75 ? 0.75 : shade) ? K : W;
    });

    // 4 cardinal raised crest brass rivets
    for (let i = 0; i < 4; i++) {
      const a = i * 1.570796;
      const sx = cx + Math.cos(a) * (rx - 6);
      const sy = cy + Math.sin(a) * (ry - 6);
      ovalFill(sx, sy, 4.3, 4.3, () => K);
      ovalFill(sx - 0.5, sy - 0.5, 2.3, 2.3, () => W);
    }

    // Glossy green curved button dome center
    const ir = rx * 0.79, iry = ry * 0.79;
    ovalFill(cx, cy, ir + 2, iry + 2, () => K);
    ovalFill(cx, cy, ir, iry, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      let d = 0.56 + (u * 0.16 + v * 0.26) + (r > 0.8 ? (r - 0.8) * 1.4 : 0);
      if (Math.hypot(u + 0.3, v + 0.35) < 0.42 && r < 0.84) d = 0.04;
      return bayer(x, y) < (d > 0.92 ? 0.92 : d) ? K : W;
    });

    // Diagonal golden calling horn / whistle angled upward-right!
    const tilt = Math.sin(ph * 2) * 0.06;
    const x0 = cx - 28, y0 = cy + 16;
    const x1 = cx + 26, y1 = cy - 16 + tilt * 30;
    const steps = 42;
    // Pass 1: crisp black outer contour
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const hx = x0 + (x1 - x0) * s;
      const hy = y0 + (y1 - y0) * s + Math.sin(s * Math.PI) * 5;
      const hr = 4.5 + Math.pow(s, 1.8) * 10.5;
      ovalFill(hx, hy, hr + 3, hr + 3, () => K);
    }
    // Hanging tassel cord & outline
    line(cx - 2, cy + 8, cx - 5, cy + 28, K, 4.5);
    ovalFill(cx - 5, cy + 31, 6.8, 8.2, () => K);
    // Pass 2: gleaming brass horn body fill & collar bands
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const hx = x0 + (x1 - x0) * s;
      const hy = y0 + (y1 - y0) * s + Math.sin(s * Math.PI) * 5;
      const hr = 4.5 + Math.pow(s, 1.8) * 10.5;
      const isBand = (s > 0.22 && s < 0.28) || (s > 0.56 && s < 0.62);
      ovalFill(hx, hy, hr, hr, (x, y) => {
        if (isBand) return bayer(x, y) < 0.72 ? K : W;
        return (y - hy) > hr * 0.2 ? (bayer(x, y) < 0.55 ? K : W) : W;
      });
    }
    // Tassel highlight fill
    ovalFill(cx - 5, cy + 31, 4.2, 5.6, (x, y) => x > cx - 5 && bayer(x, y) < 0.65 ? K : W);

    // Flared dark inner bell bore opening at horn tip
    ovalFill(cx + 26, cy - 16 + tilt * 30, 5.5, 11.5, () => K);
    ovalFill(cx + 25, cy - 16 + tilt * 30, 2.5, 7.0, () => W);

    // Expanding luminous sonic call waves bursting out of the whistle tip!
    for (let k = 0; k < 2; k++) {
      const life = ((t / 24) + k * 0.5) % 1;
      if (life < 0.85) {
        arcWave(cx + 28 + life * 5, cy - 19 - life * 5, 11 + life * 22, -Math.PI * 0.55, Math.PI * 0.12);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mount_whistle_call_ui_mono;
},
function(){
const sonic_boom_ring_burst_mono = (() => {
  // 連続で広がる蒼白い衝撃音輪　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const B4 = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).map(v => (v + 0.5) / 16);

  // Precompute polar lookup table inside bounding circle so every frame is blazing fast!
  const MIN = 16, MAX = 140, SPAN = MAX - MIN + 1;
  const distLUT = new Float32Array(SPAN * SPAN);
  const angLUT = new Float32Array(SPAN * SPAN);
  const cos8LUT = new Float32Array(SPAN * SPAN);
  for (let dyI = 0; dyI < SPAN; dyI++) {
    const dy = (MIN + dyI) - 78;
    for (let dxI = 0; dxI < SPAN; dxI++) {
      const dx = (MIN + dxI) - 78;
      const idx = dyI * SPAN + dxI;
      const r = Math.hypot(dx, dy);
      distLUT[idx] = r;
      const a = Math.atan2(dy, dx);
      angLUT[idx] = a;
      cos8LUT[idx] = Math.cos(a * 8);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const prog = (t % 16) / 16;
    const cx = 78, cy = 78;

    const r0 = 9 + prog * 15, w0 = 5.5, d0 = 0.42;
    const r1 = 24 + prog * 15, w1 = 6.5, d1 = 0.55;
    const r2 = 39 + prog * 12, w2 = 5.2 - prog * 1.4, d2 = 0.72 * Math.max(0.25, 1 - prog * 0.45);
    const p3 = ph * 3;
    const p6 = Math.sin(ph * 6) * 1.5;

    buf.fill(0);

    for (let dyI = 0; dyI < SPAN; dyI++) {
      const y = MIN + dyI;
      const outRow = y * N;
      const lutRow = dyI * SPAN;
      const byRow = (y & 3) * 4;
      for (let dxI = 0; dxI < SPAN; dxI++) {
        const idx = lutRow + dxI;
        const r = distLUT[idx];
        if (r > 58) continue;
        const x = MIN + dxI;
        const ang = angLUT[idx];
        const bVal = B4[byRow + (x & 3)];

        const coreR = 10 + Math.sin(ang * 8 + ph) * 2.2 + p6;
        if (r <= coreR) {
          if (r > coreR - 2.0) buf[outRow + x] = K;
          else buf[outRow + x] = (r < 5.0 || bVal >= 0.25) ? W : K;
          continue;
        }

        const rayW = cos8LUT[idx];
        if (rayW > 0.935 && r > 11 + prog * 6 && r < 46 + prog * 9) {
          buf[outRow + x] = rayW > 0.972 ? W : K;
          continue;
        }

        // Check 3 concentric shock rings outer-to-inner
        let hit = false;
        const jag2 = Math.sin(ang * 12 + 4.2 - p3) * 1.9;
        const dist2 = Math.abs(r - (r2 + jag2));
        if (dist2 <= w2 + 2.2) {
          buf[outRow + x] = dist2 > w2 ? K : (dist2 < w2 * 0.42 || bVal >= d2 ? W : K);
          hit = true;
        }
        if (!hit) {
          const jag1 = Math.sin(ang * 12 + 2.1 - p3) * 1.5;
          const dist1 = Math.abs(r - (r1 + jag1));
          if (dist1 <= w1 + 2.2) {
            buf[outRow + x] = dist1 > w1 ? K : (dist1 < w1 * 0.42 || bVal >= d1 ? W : K);
            hit = true;
          }
        }
        if (!hit) {
          const jag0 = Math.sin(ang * 12 - p3) * 1.1;
          const dist0 = Math.abs(r - (r0 + jag0));
          if (dist0 <= w0 + 2.2) {
            buf[outRow + x] = dist0 > w0 ? K : (dist0 < w0 * 0.42 || bVal >= d0 ? W : K);
          }
        }
      }
    }

    // Crisp radial wind-spike arrowheads along 8 axes (inside 16..140!)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const dist = 42 + ((t * 0.9 + i * 5) % 12);
      const bx = cx + Math.cos(a) * dist, by = cy + Math.sin(a) * dist;
      const tx = cx + Math.cos(a) * (dist + 6.5), ty = cy + Math.sin(a) * (dist + 6.5);
      for (let s = 0; s <= 7; s++) {
        const u = s / 7;
        const xx = Math.round(bx + (tx - bx) * u);
        const yy = Math.round(by + (ty - by) * u);
        if (xx >= 15 && xx <= N - 16 && yy >= 15 && yy <= N - 16) {
          buf[yy * N + xx] = W;
          buf[(yy - 1) * N + xx] = K;
          buf[(yy + 1) * N + xx] = K;
          buf[yy * N + (xx - 1)] = K;
          buf[yy * N + (xx + 1)] = K;
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sonic_boom_ring_burst_mono;
},
function(){
const nine_tile_magic_square_mono = (() => {
  // 木枠の九マス色合わせパズル　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(gap, dx, dy, w = 1) { return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? K : W); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(0, r - i, i - (w - 1 - r));
        const dy = Math.max(0, r - j, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + 0.4) px(x + i, y + j, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Bake static warm wooden tray frame with mitered corners & brass pegs!
  const base = new Uint32Array(N * N);
  buf.fill(0);

  // Subtle base contact shadow
  rect(22, 134, 114, 5, (x, y) => bayer(x, y) < 0.45 ? K : 0);

  part(() => {
    // Thick extruded wood board frame
    rrect(19, 19, 118, 118, 9, (x, y) => {
      // Wood grain horizontal/vertical texture per border side
      const inVert = (x < 35 || x > 121);
      const grainLine = inVert ? ((x % 5 === 0) ? 0.35 : 0) : ((y % 5 === 0) ? 0.35 : 0);
      const shade = (y > 122 || x > 122) ? 0.48 : ((y < 32 || x < 32) ? 0.16 : 0.32);
      return bayer(x, y) < Math.min(0.85, shade + grainLine) ? K : W;
    });
  }, K, 3);

  // Crisp wood bevel highlight & corner miter lines
  line(26, 22, 130, 22, W, 2);
  line(22, 26, 22, 128, W, 2);
  line(21, 21, 33, 33, K, 2);
  line(135, 21, 123, 33, K, 2);
  line(21, 135, 33, 123, K, 2);
  line(135, 135, 123, 123, K, 2);

  // Brass corner pegs
  for (const [pxX, pxY] of [[28, 28], [128, 28], [28, 128], [128, 128]]) {
    oval(pxX, pxY, 3, 3, K);
    px(pxX - 1, pxY - 1, W);
  }

  // Recessed dark interior board well
  rect(33, 33, 90, 90, K);
  base.set(buf);

  // 4 distinct symmetrical magic-square color layouts cycling smoothly!
  // 0 = Gold/Yellow (bright white + star pip), 1 = Red (striped diagonal hatch + diamond), 2 = Blue (dense halftone + ring)
  const patterns = [
    [2, 1, 2, 1, 0, 1, 2, 1, 2], // Cross!
    [0, 2, 0, 2, 1, 2, 0, 2, 0], // Corner diamond X!
    [1, 0, 1, 0, 2, 0, 1, 0, 1], // Checkers!
    [2, 2, 2, 1, 0, 1, 2, 2, 2]  // Horizon stripe!
  ];

  function drawTile(cx, cy, halfW, halfH, kind) {
    if (halfW < 1.5) {
      rect(cx - 1, cy - halfH, 2, halfH * 2, K);
      return;
    }
    const x = Math.round(cx - halfW), y = Math.round(cy - halfH);
    const w = Math.max(2, Math.round(halfW * 2));
    const h = Math.max(2, Math.round(halfH * 2));

    // Tile base shadow outline
    rrect(x, y, w, h, 3, K);
    if (w < 6) return;
    // Inner face colored by crisp 1-bit engraving code!
    rrect(x + 2, y + 2, w - 4, h - 4, 2, (xx, yy) => {
      if (kind === 0) {
        // Gold tile: luminous bright white with soft lower bevel shade
        return yy > y + h - 5 ? (bayer(xx, yy) < 0.35 ? K : W) : W;
      }
      if (kind === 1) {
        // Red tile: crisp airy diagonal stripe engraving clearly distinct from blue halftone!
        return hatch(3, 1, 1, 1)(xx, yy);
      }
      // Blue tile: rich deep Bayer halftone
      return bayer(xx, yy) < 0.78 ? K : W;
    });
    // Crisp top-left white highlight bevel strip so every tile pops!
    line(x + 3, y + 2, x + w - 4, y + 2, W, 1);
    line(x + 2, y + 3, x + 2, y + h - 4, W, 1);

    // Distinct crisp centered geometric emblem per color (super readable!)
    if (w >= 16) {
      if (kind === 0) {
        rect(cx - 2, cy - 2, 4, 4, K);
        px(cx, cy, W);
      } else if (kind === 1) {
        oval(cx, cy, 4, 4, W);
        oval(cx, cy, 2, 2, K);
      } else {
        oval(cx, cy, 4, 4, W);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const stepIdx = Math.floor(t / 12);
    const local = (t % 12) / 12;
    const patA = patterns[stepIdx % patterns.length];
    const patB = patterns[(stepIdx + 1) % patterns.length];
    // Smooth rotating center flip transition!
    const flip = Math.cos(local * Math.PI);
    const showNext = local >= 0.5;
    const curPat = showNext ? patB : patA;

    buf.set(base);
    cur = buf;

    const tileCenters = [49, 78, 107];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const tx = tileCenters[c], ty = tileCenters[r];
        if (idx === 4) {
          // Center magic tile spins horizontally with crisp 3D width squish!
          const scaleX = Math.max(0.14, Math.abs(flip));
          drawTile(tx, ty, 12.5 * scaleX, 12.5, curPat[idx]);
        } else {
          // Outer tiles gently ripple outward during transition!
          const ripple = local > 0.3 && local < 0.7 ? Math.sin(((local - 0.3) / 0.4) * Math.PI) : 0;
          const sz = 12.5 - ripple * (idx % 2 === 0 ? 1.5 : 0.6);
          const lagShow = local >= 0.5 + ((r + c) % 2) * 0.08;
          drawTile(tx, ty, sz, sz, (lagShow ? patB : patA)[idx]);
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nine_tile_magic_square_mono;
},
function(){
const tuning_fork_neuro_mono = (() => {
  // 聴力検査用の医療音叉　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const px1 = cx + Math.cos(a) * rx, py1 = cy + Math.sin(a) * ry;
      line(px0, py0, px1, py1, c, w);
      px0 = px1; py0 = py1;
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Bake static stem, foot pedestal & lower U-arch!
  const base = new Uint32Array(N * N);
  const cx = 78;
  buf.fill(0);

  // Cylindrical surgical silver shader
  function silverTube(x, cxLocal, r) {
    const u = (x - cxLocal) / Math.max(1, r);
    if (u < -0.15 && u > -0.68) return W;
    return bayer(x, 0) < (0.14 + Math.max(0, u + 0.3) * 0.62) ? K : W;
  }

  part(() => {
    // Flared circular base foot pedestal
    oval(cx, 134, 15, 5.5, (x, y) => {
      const u = (x - cx) / 15;
      return bayer(x, y) < (0.18 + Math.max(0, u + 0.2) * 0.58) ? K : W;
    });
    // Knurled lower stem shaft
    rect(cx - 6, 98, 12, 36, (x, y) => {
      const u = (x - cx) / 6;
      const knurl = y > 116 && ((x + y) % 3 === 0) ? 0.28 : 0;
      const d = (u < -0.1 && u > -0.65 ? 0.0 : 0.22 + Math.max(0, u + 0.2) * 0.52) + knurl;
      return bayer(x, y) < Math.min(0.88, d) ? K : W;
    });
    // U-shaped yoke crotch bridge
    oval(cx, 99, 10, 6.5, (x, y) => {
      const u = (x - cx) / 10;
      return bayer(x, y) < 0.2 + Math.max(0, u + 0.25) * 0.5 ? K : W;
    });
  }, K, 3);
  base.set(buf);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Crisp high-frequency oscillation tapering smoothly like ringing silver!
    const amp = 2.6 * (0.45 + 0.55 * Math.abs(Math.cos(ph)));
    const vib = Math.sin(ph * 12) * amp;

    buf.set(base);
    cur = buf;

    // Vibrating ghost outline trails when deflection peaks
    if (Math.abs(vib) > 1.2) {
      for (const s of [-1, 1]) {
        const tx = cx + s * (26 + Math.abs(vib) + 4);
        line(tx, 26, tx, 78, K, 1);
      }
    }

    // Twin vibrating vertical U-prongs + clamped medical damper weights!
    part(() => {
      // Lower curved U-yoke sweeping seamlessly up into twin vertical prongs
      const steps = 60;
      for (let i = 0; i <= steps; i++) {
        const ang = Math.PI * (i / steps); // 0 right .. PI left
        const uX = Math.cos(ang);
        const ux = cx + uX * 23;
        const uy = 72 + Math.sin(ang) * 26;
        oval(ux, uy, 6.0, 6.0, (x, y) => {
          const u = (x - ux) / 6.0;
          return bayer(x, y) < (u < -0.1 && u > -0.65 ? 0.0 : 0.22 + Math.max(0, u + 0.25) * 0.55) ? K : W;
        });
      }
      // Left & right vertical vibrating prongs
      for (const s of [-1, 1]) {
        const baseProngX = cx + s * 23;
        for (let y = 20; y <= 73; y++) {
          const hFrac = Math.max(0, (73 - y) / 53);
          const dx = s * vib * Math.pow(hFrac, 1.5);
          const pxX = baseProngX + dx;
          rect(pxX - 5.5, y, 11, 2, (x, yy) => {
            const u = (x - pxX) / 5.5;
            if (u < -0.15 && u > -0.68) return W;
            return bayer(x, yy) < 0.2 + Math.max(0, u + 0.28) * 0.56 ? K : W;
          });
        }
        // Rydel-Seiffer cylindrical clamped damper weight near upper prong tip!
        const wx = baseProngX + s * vib * 0.72;
        rect(wx - 9.5, 30, 19, 21, (x, y) => {
          const u = (x - wx) / 9.5;
          // Crisp knurled grip collar rings
          const band = (y === 34 || y === 46) ? 0.45 : 0;
          const glint = (u < -0.2 && u > -0.65);
          if (glint && !band) return W;
          return bayer(x, y) < Math.min(0.86, 0.28 + Math.max(0, u + 0.25) * 0.52 + band) ? K : W;
        });
        // Tiny locking screw knob jutting outward from weight
        oval(wx + s * 11, 40, 3.0, 4.0, (x, y) => (y < 40 ? W : K));
      }
    }, K, 3);

    // Subtle crisp engraved triangle indicator marks on damper weights (zero text!)
    for (const s of [-1, 1]) {
      const wx = cx + s * (23 + vib * 0.72);
      rect(wx - 2, 39, 4, 4, K);
      px(wx, 40, W);
    }

    // Concentric clear sound vibration wave arcs pulsing left & right from both tips!
    for (let k = 0; k < 2; k++) {
      const life = ((t / 24) + k * 0.5) % 1;
      const dist = 13 + life * 17;
      const rArc = 9 + life * 13;
      const fade = life > 0.65;
      for (const s of [-1, 1]) {
        const ax = cx + s * (25 + dist);
        if (!fade || t % 2 === 0) {
          arc(ax, 40, rArc * 0.35, rArc * 0.85, s > 0 ? -1.0 : Math.PI - 1.0, s > 0 ? 1.0 : Math.PI + 1.0, K, 2);
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tuning_fork_neuro_mono;
},
function(){
const antique_hat_stand_mirror_mono = (() => {
  // 鏡付きのアンティーク帽子掛け　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(gap, dx, dy, w, dark) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w) ? dark : W;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > 151 || y > 151) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function curve(pts, c, w = 2) {
    for (let i = 1; i < pts.length; i++) {
      line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
    }
  }
  function part(target, draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), x1 = Math.min(151, bx1 + t);
    const y0 = Math.max(4, by0 - t), y1 = Math.min(151, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 4 || yy > 151) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= 4 && xx <= 151 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = Math.max(4, by0); y <= Math.min(151, by1); y++) {
      tmp.fill(0, y * N + Math.max(4, bx0), y * N + Math.min(151, bx1) + 1);
    }
  }
  function woodTube(x0, x1) {
    return (x, y) => {
      const u = (x - x0) / Math.max(1, x1 - x0);
      let d = 0.25 + u * 0.68;
      if (u < 0.22) d -= 0.18;
      if ((x % 4 === 0 && (y + x) % 7 < 4)) d += 0.2;
      if (u > 0.72 && ((x + y) & 3) === 0) d = 1;
      return bay(x, y) < d ? K : W;
    };
  }
  function brassCurve(x0, x1, y0, y1) {
    return (x, y) => {
      const u = (x - x0) / Math.max(1, x1 - x0);
      const v = (y - y0) / Math.max(1, y1 - y0);
      const d = 0.12 + 0.35 * Math.abs(u - 0.35) + 0.48 * Math.max(0, v - 0.18);
      return bay(x, y) < d ? K : W;
    };
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(main, () => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
      px(cx - 1, cy - 1, W); px(cx + 1, cy + 1, W);
    }, K, 1);
  }

  // Bake static antique wooden hat stand + oval mirror + four brass hooks
  cur = base;
  // Back center foot behind legs
  part(base, () => {
    curve([[78, 102], [78, 121], [78, 128]], woodTube(72, 84), 10);
    oval(78, 128, 7, 5, (x, y) => bay(x, y) < (y < 127 ? 0.3 : 0.75) ? K : W);
  }, K, 3);

  // Left and right graceful curved cabriole legs
  part(base, () => {
    curve([[73, 100], [61, 109], [48, 120], [39, 130], [43, 133]], woodTube(36, 75), 9);
    curve([[83, 100], [95, 109], [108, 120], [117, 130], [113, 133]], woodTube(80, 120), 9);
    oval(39, 132, 7, 5, (x, y) => bay(x, y) < (y < 131 ? 0.25 : 0.75) ? K : W);
    oval(117, 132, 7, 5, (x, y) => bay(x, y) < (y < 131 ? 0.25 : 0.75) ? K : W);
    // Decorative inner cross scroll collar
    curve([[56, 114], [78, 107], [100, 114]], (x, y) => bay(x, y) < (y < 110 ? 0.25 : 0.68) ? K : W, 4);
  }, K, 3);

  // Central turned wooden shaft & decorative rings
  part(base, () => {
    rect(72, 68, 12, 42, woodTube(72, 84));
    for (const [ry, rx, rh] of [[75, 11, 5], [86, 10, 4], [95, 12, 5.5], [104, 14, 6.5]]) {
      oval(78, ry, rx, rh, (x, y) => {
        const u = (x - 78) / rx, v = (y - ry) / rh;
        return bay(x, y) < (0.28 + 0.35 * u + 0.38 * v) ? K : W;
      });
    }
    // Lower pedestal finial drop
    oval(78, 113, 6, 6.5, (x, y) => bay(x, y) < ((x - 75) * 0.08 + (y - 108) * 0.06) ? K : W);
  }, K, 3);

  // Two lower symmetrical brass hat hooks (wide S-scroll arms)
  part(base, () => {
    curve([[72, 92], [58, 93], [44, 87], [38, 76], [42, 68]], brassCurve(36, 72, 68, 96), 6);
    curve([[84, 92], [98, 93], [112, 87], [118, 76], [114, 68]], brassCurve(84, 120, 68, 96), 6);
    oval(42, 68, 4, 4, (x, y) => (x < 42 && y < 68) ? W : bay(x, y) < 0.35 ? K : W);
    oval(114, 68, 4, 4, (x, y) => (x < 114 && y < 68) ? W : bay(x, y) < 0.35 ? K : W);
  }, K, 2);

  // Two upper side brass hooks framing the oval mirror
  part(base, () => {
    curve([[64, 70], [49, 68], [38, 60], [34, 48], [39, 42]], brassCurve(32, 64, 42, 72), 6);
    curve([[92, 70], [107, 68], [118, 60], [122, 48], [117, 42]], brassCurve(92, 124, 42, 72), 6);
    oval(39, 42, 4, 4, (x, y) => (x < 39 && y < 42) ? W : bay(x, y) < 0.32 ? K : W);
    oval(117, 42, 4, 4, (x, y) => (x < 117 && y < 42) ? W : bay(x, y) < 0.32 ? K : W);
  }, K, 2);

  // Outer carved oval wooden mirror frame
  part(base, () => {
    oval(78, 48, 25, 31, (x, y) => {
      const u = (x - 78) / 25, v = (y - 48) / 31;
      const dist = Math.hypot(u, v);
      let d = 0.42 + u * 0.32 + v * 0.25;
      if (dist > 0.88 && dist < 0.96 && u < 0.2) d = 0.08; // bright outer carved highlight
      if ((((x + y) % 5) === 0) && u > 0) d += 0.28;
      return bay(x, y) < d ? K : W;
    });
  }, K, 3);

  // Inner brass bezel ring
  part(base, () => {
    oval(78, 48, 19.5, 25.5, (x, y) => {
      const u = (x - 78) / 20, v = (y - 48) / 26;
      return bay(x, y) < (0.2 + 0.45 * Math.max(0, u + v * 0.5)) ? K : W;
    });
  }, K, 1);

  // Static top brass finial knob & neck collar
  part(base, () => {
    rect(73, 21, 10, 6, (x, y) => bay(x, y) < (x > 79 ? 0.65 : 0.2) ? K : W);
    oval(78, 19, 5.5, 5, (x, y) => {
      const u = (x - 78) / 5.5, v = (y - 19) / 5;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, -0.5 * u - 0.6 * v + 0.65 * z);
      return bay(x, y) < (0.85 - l * 0.92) ? K : W;
    });
    oval(78, 76, 8, 4, (x, y) => bay(x, y) < (y > 76 ? 0.62 : 0.18) ? K : W);
  }, K, 2);

  // Mirror glass mask pixels for dynamic sheen animation
  const mirrorCx = 78, mirrorCy = 48, mirrorRx = 17, mirrorRy = 23;
  const mirrorMask = [];
  for (let y = mirrorCy - 25; y <= mirrorCy + 25; y++) {
    for (let x = mirrorCx - 19; x <= mirrorCx + 19; x++) {
      const u = (x - mirrorCx) / mirrorRx, v = (y - mirrorCy) / mirrorRy;
      const d = u * u + v * v;
      if (d <= 1) {
        mirrorMask.push([x, y, u, v, d]);
        // crisp inner border
        if (d > 0.87) base[y * N + x] = K;
        else base[y * N + x] = W;
      }
    }
  }

  // Fine engraved wood grain highlight lines on frame
  for (const [hx, hy, lx, ly] of [[68, 79, 88, 79], [74, 83, 74, 108], [76, 118, 76, 128]]) {
    cur = base;
    line(hx, hy, lx, ly, W, 1);
  }
  // Hatch underside of arch base
  cur = base;
  for (let y = 122; y <= 132; y++) {
    for (let x = 44; x <= 112; x++) {
      if (base[y * N + x] === W && (x + y) % 5 === 0 && (x < 52 || x > 104)) {
        base[y * N + x] = K;
      }
    }
  }
  // Clean diagonal cross-hatch shadow on lower right cabriole curve
  const _ = hatch(4, 1, -1, 1, K);
  for (let y = 114; y <= 136; y++) {
    for (let x = 90; x <= 116; x++) {
      if (base[y * N + x] === W && x + (136 - y) > 125 && _(x, y) === K && bay(x, y) < 0.72) {
        base[y * N + x] = K;
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    main.set(base);

    // Sweeping soft diagonal reflection across the oval mirror glass
    const sweep = -46 + (t / 48) * 116;
    for (let i = 0; i < mirrorMask.length; i++) {
      const m = mirrorMask[i];
      const x = m[0], y = m[1], u = m[2], v = m[3], d = m[4];
      if (d > 0.86) continue;
      const diag = (x - mirrorCx) + (y - mirrorCy) * 0.72;
      const band1 = Math.abs(diag - sweep);
      const band2 = Math.abs(diag - (sweep - 14));
      let shade = 0.08 + Math.max(0, u * 0.25 + v * 0.28 + 0.08);
      // static gentle curved glass tint at bottom-right
      if (u + v > 0.35) shade += 0.24;
      // bright moving sheen bands cut cleanly through the subtle engraved tint
      if (band1 < 5.5) shade = 0.0;
      else if (band1 < 8.0) shade = 0.12;
      else if (band2 < 2.8) shade = 0.0;
      else if (d < 0.72 && Math.abs((x - mirrorCx) - (y - mirrorCy) * 0.75 + 8) < 2) shade = Math.min(shade, 0.04);
      // delicate diagonal mirror engraving line near bottom-right rim
      if (u + v > 0.8 && (x - y) % 5 === 0) shade = 0.75;
      main[y * N + x] = bay(x, y) < shade ? K : W;
    }

    // Crisp glints on brass hooks & finial knob (48-frame cycle)
    const glints = [
      [39, 42, 0, 6],
      [117, 42, 10, 6],
      [78, 22, 18, 5],
      [42, 68, 28, 6],
      [114, 68, 36, 6],
      [72, 33, 22, 5]
    ];
    for (const [gx, gy, lag, maxR] of glints) {
      const p = pulse((t - lag + 48) % 48, 0, 4, 6, 12);
      const r = Math.round(maxR * p);
      if (r >= 2) sparkle(gx, gy, r);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return antique_hat_stand_mirror_mono;
},
function(){
const roasted_corn_tea_cup_mono = (() => {
  // 香ばしいとうもろこし茶の湯呑み　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > 151 || y > 151) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(target, draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), x1 = Math.min(151, bx1 + t);
    const y0 = Math.max(4, by0 - t), y1 = Math.min(151, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 4 || yy > 151) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= 4 && xx <= 151 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = Math.max(4, by0); y <= Math.min(151, by1); y++) {
      tmp.fill(0, y * N + Math.max(4, bx0), y * N + Math.min(151, bx1) + 1);
    }
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(main, () => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.3));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Bake dark wooden saucer / coaster
  cur = base;
  part(base, () => {
    // Saucer bottom thickness
    oval(78, 125, 49, 17, (x, y) => {
      const u = (x - 78) / 49;
      return bay(x, y) < (0.72 + 0.2 * u) ? K : W;
    });
    // Saucer upper flat surface
    oval(78, 121, 49, 16, (x, y) => {
      const u = (x - 78) / 49, v = (y - 121) / 16;
      const dist = Math.hypot(u, v);
      if (dist > 0.88 && dist < 0.96 && v < 0.25) return W; // crisp top bevel rim
      // subtle dark wood ring & cast shadow under cup
      if (dist < 0.72) return bay(x, y) < 0.92 ? K : W;
      const d = 0.56 + u * 0.2 + (((x + y) % 5 === 0) ? 0.14 : 0);
      return bay(x, y) < d ? K : W;
    });
  }, K, 3);

  // Two tiny roasted corn kernels resting beside cup on saucer
  part(base, () => {
    oval(40, 122, 5, 3.5, (x, y) => (y < 121 && x < 41) ? W : bay(x, y) < 0.35 ? K : W);
    oval(115, 124, 5, 3.5, (x, y) => (y < 123 && x < 116) ? W : bay(x, y) < 0.42 ? K : W);
  }, K, 1);

  // Rustic wheel-thrown stoneware yunomi teacup body
  part(base, () => {
    for (let y = 63; y <= 122; y++) {
      const t = (y - 63) / 59; // 0 rim -> 1 foot
      const halfW = 36.5 - 6.5 * Math.pow(t, 1.5) + Math.sin(t * Math.PI * 1.15) * 4.5;
      const foot = t > 0.88 ? 4 : 0;
      const rib = Math.sin(y * 0.75) * 0.1;
      for (let x = Math.round(78 - halfW + foot); x <= Math.round(78 + halfW - foot); x++) {
        const u = (x - 78) / halfW; // -1 left -> +1 right
        let d = 0.18 + Math.max(0, (u + 0.52) * 0.58) + t * 0.14 + rib;
        // strong sunlit left side, crisp cross-hatch dark right curve
        if (u < -0.58 && u > -0.82 && t > 0.08 && t < 0.82) d = 0.04;
        if (u > 0.42 && ((x + y) % 4 === 0)) d += 0.22;
        if (u > 0.62 && ((x - y + 200) % 4 === 0)) d += 0.24;
        // rustic pottery horizontal wheel-throw grooves
        if (y % 6 === 0 && t > 0.12 && t < 0.86) d += 0.26;
        // natural ceramic glaze speckles
        if (hash(x >> 1, y >> 1) > 0.94 && u < 0.3) d = 0.95;
        if (t > 0.88) d = Math.max(d, 0.72); // foot ring shade
        px(x, y, bay(x, y) < d ? K : W);
      }
    }
    // Slight curved base rim line
    oval(78, 121, 27, 4, (x, y) => bay(x, y) < 0.85 ? K : W);
  }, K, 3);

  // Thick rustic lip rim of teacup
  part(base, () => {
    oval(78, 63, 37, 13, (x, y) => {
      const u = (x - 78) / 37, v = (y - 63) / 13;
      const dist = Math.hypot(u, v);
      if (dist < 0.86) return 0; // punch out tea interior separately
      return bay(x, y) < (0.14 + 0.42 * Math.max(0, u + 0.2) + (v > 0 ? 0.25 : 0)) ? K : W;
    });
  }, K, 2);

  // Inner dark lip band above liquid
  const teaCx = 78, teaCy = 63, teaRx = 31.5, teaRy = 9.5;
  const teaMask = [];
  for (let y = 51; y <= 75; y++) {
    for (let x = 44; x <= 112; x++) {
      const u = (x - teaCx) / teaRx, v = (y - teaCy) / teaRy;
      const dist = u * u + v * v;
      if (dist <= 1) {
        const inner = v < -0.52;
        if (inner) {
          base[y * N + x] = bay(x, y) < (0.48 + 0.3 * Math.abs(u)) ? K : W;
        } else {
          teaMask.push([x, y, u, v, Math.sqrt(dist)]);
          base[y * N + x] = W;
        }
      }
    }
  }
  // Crisp rim outline around liquid ellipse
  cur = base;
  for (let a = 0; a < 120; a++) {
    const th = (a / 120) * Math.PI * 2;
    const rx = teaCx + Math.cos(th) * (teaRx + 1.5);
    const ry = teaCy + Math.sin(th) * (teaRy + 1.2);
    px(rx, ry, K);
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    main.set(base);

    // Gently rippling translucent golden corn tea surface
    for (let i = 0; i < teaMask.length; i++) {
      const m = teaMask[i];
      const x = m[0], y = m[1], u = m[2], v = m[3], rad = m[4];
      const ring = Math.sin(rad * 14 - ph * 2);
      let d = 0.04 + Math.max(0, (v + 0.1) * 0.12);
      // delicate concentric engraved ripple crests
      if (ring > 0.72 && rad < 0.85) d = 0.55;
      else if (ring < -0.78 && rad > 0.25 && rad < 0.9) d = 0.0;
      // bright floating glint highlight on left side of tea
      const hl = Math.hypot((u + 0.35 + Math.sin(ph) * 0.05) * 1.1, v - 0.1);
      if (hl < 0.28) d = 0.0;
      main[y * N + x] = bay(x, y) < d ? K : W;
    }

    // Two graceful wispy white steam plumes curling steadily upward (14..55)
    for (let s = 0; s < 2; s++) {
      const baseX = s === 0 ? 64 : 90;
      const lag = s === 0 ? 0 : 1.7;
      part(main, () => {
        for (let step = 0; step <= 38; step++) {
          const k = step / 38; // 0 bottom -> 1 top tip
          const py = 54 - k * 40;
          const sway = Math.sin(k * 5.2 - ph * 1 + lag) * (4.5 + k * 4.5);
          const wx = baseX + sway;
          const rad = (1 - Math.abs(k - 0.45) * 1.45) * 3.4 + 0.8;
          const taper = Math.max(0.6, rad * (0.4 + 0.6 * Math.sin((k * 0.92 + 0.04) * Math.PI)));
          // crisp white plume body with subtle stipple tail near top
          oval(wx, py, taper, taper * 0.9, (x, y) => {
            if (k > 0.78) return bay(x, y) < (k - 0.7) ? K : W;
            return W;
          });
        }
      }, K, 1);
    }

    // Subtle tiny floating heat wisp between plumes
    const wispPhase = (t % 24) / 24;
    const wy = Math.round(49 - wispPhase * 26);
    const wx = Math.round(78 + Math.sin(wispPhase * Math.PI * 2) * 4);
    if (wispPhase > 0.08 && wispPhase < 0.9) {
      part(main, () => oval(wx, wy, 2.2, 2.8, W), K, 1);
    }

    // Two tiny saucer sparkle stars pulsing alternately
    const rL = Math.round(6 * pulse(t, 4, 9, 13, 20));
    const rR = Math.round(6 * pulse(t, 28, 33, 37, 44));
    if (rL >= 2) sparkle(37, 118, rL);
    if (rR >= 2) sparkle(119, 120, rR);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roasted_corn_tea_cup_mono;
},
function(){
const paper_mill_drying_barn_mono = (() => {
  // 和紙を干す板壁の紙漉き小屋　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > 151 || y > 151) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(target, draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), x1 = Math.min(151, bx1 + t);
    const y0 = Math.max(4, by0 - t), y1 = Math.min(151, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (!edge || t <= 0) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 4 || yy > 151) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= 4 && xx <= 151 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = Math.max(4, by0); y <= Math.min(151, by1); y++) {
      tmp.fill(0, y * N + Math.max(4, bx0), y * N + Math.min(151, bx1) + 1);
    }
  }

  // Ground courtyard base pad (earth + moss turf border)
  part(base, () => {
    oval(78, 126, 62, 16, (x, y) => {
      const u = (x - 78) / 62, v = (y - 126) / 16;
      if (v > 0.45) return bay(x, y) < 0.8 ? K : W;
      return bay(x, y) < (0.28 + u * 0.14 + (((x + y) % 5 === 0) ? 0.18 : 0)) ? K : W;
    });
  }, K, 3);

  // Rear shaded right side-wall of barn
  part(base, () => {
    poly([[82, 58], [126, 66], [126, 122], [82, 128]], (x, y) => {
      // horizontal & vertical dark plank hatching
      if ((y % 6 === 0) && y > 82) return K;
      if (x % 7 === 0) return K;
      return bay(x, y) < (y < 84 ? 0.52 : 0.72) ? K : W;
    });
    // upper plaster patch on right wall
    poly([[84, 58], [124, 66], [124, 88], [84, 84]], (x, y) => bay(x, y) < 0.25 ? K : W);
  }, K, 2);

  // Front gable wall (white plaster upper + dark vertical wood planks lower)
  part(base, () => {
    poly([[26, 64], [54, 34], [86, 64], [86, 128], [26, 124]], (x, y) => {
      if (y < 78) {
        // crisp bright white shikkui plaster wall with light edge shadow under eaves
        const eaveShadow = Math.abs((y - 34) - Math.abs(x - 56) * 0.98) < 6;
        return bay(x, y) < (eaveShadow ? 0.34 : 0.04) ? K : W;
      }
      // dark rustic vertical wood-plank siding
      if ((x - 26) % 6 === 0) return K;
      const shade = 0.56 + ((x - 26) / 60) * 0.18;
      if ((x + y) % 7 === 0) return K;
      return bay(x, y) < shade ? K : W;
    });
    // Horizontal waist timber beam
    rect(26, 76, 60, 5, (x, y) => y === 76 || y === 80 ? K : bay(x, y) < 0.4 ? K : W);
    // Corner vertical posts
    rect(26, 64, 5, 60, K);
    rect(82, 64, 5, 64, K);
    // Small dark lattice upper gable openings
    rect(49, 49, 14, 15, W);
    rect(48, 48, 16, 2, K); rect(48, 63, 16, 2, K);
    rect(48, 48, 2, 16, K); rect(62, 48, 2, 16, K);
    rect(55, 49, 2, 14, K); rect(49, 55, 14, 2, K);
    // Lower shoji/wooden framed sliding door
    rect(44, 88, 22, 36, (x, y) => {
      if (x === 44 || x === 65 || x === 54 || y === 88) return K;
      if (y < 104) return (x % 5 === 0 || y % 5 === 0) ? K : W;
      return bay(x, y) < 0.45 ? K : W;
    });
    // Stone foundation strip under front wall
    rect(25, 121, 63, 7, (x, y) => {
      if (x % 9 === 0 || y === 121) return K;
      return bay(x, y) < 0.35 ? K : W;
    });
  }, K, 2);

  // Steep Japanese tiled gable roof with crisp tile rows & ridge beam
  part(base, () => {
    // Right sunlit-to-shaded tiled slope
    poly([[55, 22], [96, 28], [137, 68], [89, 68]], (x, y) => {
      const k = (y - 22) / 46;
      const tileRow = ((y - 22) % 6 === 0);
      const tileCol = ((x - y * 0.45) % 8 + 8) % 8 < 1.2;
      if (tileRow || tileCol) return K;
      return bay(x, y) < (0.34 + k * 0.38) ? K : W;
    });
    // Left gable bargeboard fascia
    poly([[18, 68], [55, 22], [90, 68], [82, 70], [55, 32], [26, 70]], (x, y) => {
      return bay(x, y) < (y < 42 ? 0.55 : 0.78) ? K : W;
    });
    // Bright white engraved ridge beam cap
    poly([[51, 20], [97, 25], [99, 31], [52, 26]], (x, y) => {
      if (y === 20 || y === 21 || y === 30) return K;
      return bay(x, y) < (y < 25 ? 0.08 : 0.42) ? K : W;
    });
  }, K, 3);

  // Small wooden water soaking tub left of barn door
  part(base, () => {
    rect(23, 108, 17, 16, (x, y) => {
      if (y === 112 || y === 120) return K;
      if (x % 5 === 0) return K;
      return bay(x, y) < (x > 34 ? 0.6 : 0.25) ? K : W;
    });
    oval(31.5, 108, 8.5, 3.2, (x, y) => {
      const u = (x - 31.5) / 8.5, v = (y - 108) / 3.2;
      if (Math.hypot(u, v) > 0.8) return K;
      return bay(x, y) < 0.22 ? K : W;
    });
  }, K, 2);

  // Small tuft of grass on left edge of courtyard
  cur = base;
  part(base, () => {
    line(18, 128, 15, 118, K, 2);
    line(20, 128, 22, 119, K, 2);
    line(130, 126, 134, 117, K, 2);
  }, 0, 0);

  // Leaning wooden drying board frame behind washi paper
  part(base, () => {
    poly([[88, 128], [98, 79], [134, 83], [123, 132]], (x, y) => {
      if (x % 6 === 0) return K;
      return bay(x, y) < 0.72 ? K : W;
    });
    // Back wooden support prop leg
    line(125, 104, 134, 128, K, 4);
  }, K, 2);

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    main.set(base);

    // Animated white washi sheet fluttering gently on the leaning drying board
    const lift = Math.sin(ph) * 2.8 + Math.sin(ph * 2 + 0.6) * 1.1;
    const cornerX = 123 + lift * 1.15;
    const cornerY = 123 - Math.abs(lift) * 1.1;
    const topRightX = 130 + lift * 0.4;
    const topRightY = 86 - lift * 0.25;

    // Slight soft drop shadow under peeling right corner
    cur = main;
    poly([[121, 124], [128, 88], [cornerX + 1, cornerY + 2], [93, 126]], (x, y) => {
      return bay(x, y) < 0.8 ? K : W;
    });

    // Crisp bright white fluttering washi paper sheet
    part(main, () => {
      poly([[92, 123], [100, 82], [topRightX, topRightY], [cornerX, cornerY]], (x, y) => {
        const u = (x - 92) / 36, v = (y - 82) / 42;
        // bright snowy paper with subtle warm fold shading near bottom curling edge
        const curlShade = u > 0.7 && v > 0.65 ? (u - 0.7) * 0.85 + (v - 0.65) * 0.65 : 0;
        // subtle traveling wind sheen band across the drying sheet
        const band = Math.abs((u * 1.2 + v * 0.5) - ((t / 48) * 2.2 - 0.4));
        if (band < 0.16) return W;
        // delicate mulberry fiber flecks
        if ((x * 13 + y * 7) % 37 === 0 && curlShade === 0) return K;
        return bay(x, y) < (0.04 + curlShade) ? K : W;
      });
      // small fold crease highlight line near curling right tip
      line(cornerX - 5, cornerY - 4, topRightX - 3, topRightY + 18, (x, y) => bay(x, y) < 0.45 ? K : W, 1);
    }, K, 2);

    // Second faint small water ripple in soaking tub
    const rip = (t % 24) / 24;
    if (rip < 0.8) {
      cur = main;
      oval(31.5, 108, 2 + rip * 4.5, 0.8 + rip * 1.5, W);
    }

    // Subtle breeze streaks drifting past roof & washi board
    for (let i = 0; i < 2; i++) {
      const bt = (t + i * 24) % 48;
      if (bt > 2 && bt < 22) {
        const bp = (bt - 2) / 20;
        const bx = Math.round(138 - bp * 26);
        const by = Math.round(76 + i * 24 + Math.sin(bp * Math.PI * 2) * 3);
        part(main, () => line(bx, by, bx + 11, by, W, 1), K, 1);
      }
    }

    // Crisp sun glint on freshly dried white washi edge
    const sr = Math.round(6 * pulse(t, 12, 18, 22, 30));
    if (sr >= 2) {
      part(main, () => {
        for (let i = -sr; i <= sr; i++) { px(112 + i, 96, W); px(112, 96 + i, W); }
        rect(111, 95, 3, 3, W);
      }, K, 1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_mill_drying_barn_mono;
}
]);
