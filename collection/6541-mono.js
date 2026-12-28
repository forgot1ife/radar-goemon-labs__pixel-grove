window.pixelBatch("6541-mono",[
function(){
const silver_compass_amulet_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 70;
  const SC = 2.228571;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,0],S0:[0.64,2],S1:[0.24,2],S2:[0.08,2],S3:[0.00,0],W:[0.00,0],N0:[0.96,2],N1:[0.82,2],N2:[0.64,2],B1:[0.44,2],B2:[0.08,2],G1:[0.08,1],G0:[0.44,1]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 32;
      const ph = t * Math.PI / 16;
      // Top bail pendant ring
      oval("S0", 34.5, 11, 5, 5);
      oval("S2", 34.5, 10.5, 4, 4);
      oval("S0", 34.5, 11, 2, 2);
      // Remove hole inside bail ring
      oval("", 34.5, 11, 1.8, 1.8);
      rect("S1", 32, 15, 5, 4);
      rect("S3", 32, 15, 2, 4);
      // Ornate circular silver bezel frame
      disc("S0", 34.5, 38, 21.5);
      disc("S1", 34.5, 37.5, 20.5);
      for (let a = 0; a <= Math.PI * 2; a += 0.04) {
        const rx = 34.5 + Math.cos(a) * 19.5;
        const ry = 38 + Math.sin(a) * 19.5;
        dot(Math.cos(a) + Math.sin(a) < -0.2 ? "S3" : "S0", rx, ry);
      }
      // Small cardinal silver spikes around bezel
      const sp = [[34.5,16],[56.5,38],[34.5,60],[12.5,38]];
      for (const [sx, sy] of sp) disc("S2", sx, sy, 2);
      // Deep navy compass dial face
      disc("N0", 34.5, 38, 16);
      disc("N1", 34.5, 38, 14.5);
      // Eight-point silver compass rose etched on dial
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        const r = k % 2 === 0 ? 12.5 : 8.5;
        line(k % 2 === 0 ? "S2" : "N2", 34.5, 38, 34.5 + Math.cos(a) * r, 38 + Math.sin(a) * r);
      }
      // Rotating blue compass needle settling smoothly toward north
      const wobble = t < 20 ? Math.sin(t * 0.55) * (1 - t / 20) * 1.4 : 0;
      const na = -Math.PI / 2 + wobble;
      const nx = Math.cos(na), ny = Math.sin(na);
      const px = -ny, py = nx;
      poly("B2", [[34.5 + nx * 13, 38 + ny * 13], [34.5 + px * 3, 38 + py * 3], [34.5 - px * 3, 38 - py * 3]]);
      poly("S2", [[34.5 - nx * 11, 38 - ny * 11], [34.5 + px * 2.5, 38 + py * 2.5], [34.5 - px * 2.5, 38 - py * 2.5]]);
      line("W", 34.5, 38, 34.5 + nx * 12, 38 + ny * 12);
      // Golden center rivet jewel
      disc("G0", 34.5, 38, 3); disc("G1", 34, 37.5, 2); dot("W", 33.5, 37);
      // Sparkling starlight twinkle near north edge & bezel
      const tw = (t % 16);
      if (tw < 6) {
        const sx = tw < 3 ? 23 : 46, sy = tw < 3 ? 26 : 31;
        const r = tw % 3 === 1 ? 3 : 2;
        line("W", sx - r, sy, sx + r, sy);
        line("W", sx, sy - r, sx, sy + r);
        dot("B2", sx, sy);
      }
    engrave();
    return canvas;
  };
})();
return silver_compass_amulet_mono;
},
function(){
const opening_pine_cone_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 68;
  const SC = 2.294118;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,0],B0:[0.96,1],B1:[0.82,1],B2:[0.64,1],B3:[0.44,1],B4:[0.24,1],S:[0.08,1],s:[0.24,1],G:[0.64,1]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 36;
      const open = 0.5 - 0.5 * Math.cos(t * Math.PI / 18);
      // Tiny pine stem stub at top
      rect("B0", 32, 9, 5, 5);
      rect("B2", 32, 9, 3, 4);
      dot("G", 30, 12); dot("G", 38, 12);
      // Inner core dark spine revealed slightly as scales flare open
      oval("B0", 34.5, 36, 9, 17);
      // Layered woody pine cone scales opening outward gently
      const tiers = [
        { y: 15, n: 3, w: 6.5, h: 4.5, spread: 4.5 },
        { y: 21, n: 4, w: 7.5, h: 5.5, spread: 7.5 },
        { y: 29, n: 5, w: 8.5, h: 6.2, spread: 10.5 },
        { y: 38, n: 5, w: 8.5, h: 6.2, spread: 10.0 },
        { y: 46, n: 4, w: 7.5, h: 5.5, spread: 7.0 },
        { y: 52, n: 3, w: 6.2, h: 4.5, spread: 4.0 }
      ];
      for (let ti = 0; ti < tiers.length; ti++) {
        const tr = tiers[ti];
        for (let i = 0; i < tr.n; i++) {
          const u = tr.n === 1 ? 0 : (i / (tr.n - 1)) * 2 - 1;
          const sx = 34.5 + u * (tr.spread + open * 3.8 * (ti >= 1 && ti <= 4 ? 1 : 0.4));
          const sy = tr.y + Math.abs(u) * open * 1.4;
          // Pale golden seed peeking gently from inner gap when open
          if (open > 0.35 && ti >= 1 && ti <= 3 && Math.abs(u) > 0.25) {
            oval("V", sx - Math.sign(u) * 2.5, sy - 3.5, 1.8, 2.2);
            dot("s", sx - Math.sign(u) * 2, sy - 3);
          }
          // Scale body diamond-rounded woody petal
          poly("B0", [[sx - tr.w * 0.5, sy - tr.h * 0.4], [sx, sy + tr.h * 0.9], [sx + tr.w * 0.5, sy - tr.h * 0.4], [sx, sy - tr.h * 0.7]]);
          poly(u < 0.1 ? "B2" : "B1", [[sx - tr.w * 0.42, sy - tr.h * 0.35], [sx, sy + tr.h * 0.72], [sx + tr.w * 0.42, sy - tr.h * 0.35], [sx, sy - tr.h * 0.55]]);
          // Warm highlight rim along rounded woody tip
          line(u < 0.2 ? "B4" : "B3", sx - tr.w * 0.32, sy + tr.h * 0.25, sx, sy + tr.h * 0.65);
          line("B3", sx, sy + tr.h * 0.65, sx + tr.w * 0.26, sy + tr.h * 0.28);
        }
      }
      // Subtle floating golden pollen mote when fully open
      if (open > 0.65) {
        const dy = Math.round((open - 0.65) * 14);
        dot("V", 16, 31 - dy); dot("V", 53, 35 - dy);
      }
    engrave();
    return canvas;
  };
})();
return opening_pine_cone_mono;
},
function(){
const wooden_butter_paddle_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 68;
  const SC = 2.294118;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,1],W0:[0.64,1],W1:[0.44,1],W2:[0.24,1],W3:[0.08,1],W4:[0.00,1],Wh:[0.00,1]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function paddle(cx, cy, ang, gleamPos) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        function tr(x, y) { return [cx + x * ca - y * sa, cy + x * sa + y * ca]; }
        // Tapered wooden handle (y: 12..30)
        for (let y = 11; y <= 27; y++) {
          const hw = 2.8 + (y > 23 ? (y - 23) * 0.3 : 0);
          for (let x = -hw; x <= hw; x++) {
            const c = x < -1 ? "W3" : x < 1.2 ? "W2" : "W1";
            dot(c, ...tr(x, y));
          }
        }
        // Rounded handle knob end with hanging hole
        const [kx, ky] = tr(0, 27);
        disc("W1", kx, ky, 3.6);
        dot("W3", ...tr(-1, 26));
        dot("K", ...tr(0, 26));
        // Wide grooved butter paddle blade (y: -24..11)
        for (let y = -23; y <= 11; y++) {
          const hw = y < -18 ? 6.5 + (y + 23) * 0.6 : y > 5 ? 9.5 - (y - 5) * 1.05 : 9.5;
          for (let x = -hw; x <= hw; x++) {
            const groove = Math.sin((x + 9) * 1.55);
            let c = groove > 0.3 ? "W3" : groove < -0.35 ? "W0" : "W2";
            if (x > hw - 1.5 || y === 11) c = "W0";
            else if (y === -23) c = "W4";
            // Sliding gentle sheen highlight sweeping across ridges
            const dist = Math.abs(y - gleamPos + x * 0.35);
            if (dist < 2.2 && groove > 0) c = dist < 1.0 ? "Wh" : "W4";
            dot(c, ...tr(x, y));
          }
        }
      }
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const ph = t * Math.PI / 12;
      const rock = Math.sin(ph) * 0.08;
      const gleam = -26 + (t / 24) * 44;
      // Back paddle angled right
      paddle(41, 35, 0.32 + rock, gleam - 4);
      // Front paddle angled left overlapping cleanly
      paddle(27, 36, -0.28 + rock, gleam);
    engrave();
    return canvas;
  };
})();
return wooden_butter_paddle_mono;
},
function(){
const moss_shell_hermit_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 70;
  const SC = 2.228571;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,0],M0:[0.82,0],M1:[0.44,0],M2:[0.24,1],M3:[0.08,1],S0:[0.64,1],S1:[0.44,1],S2:[0.24,1],R0:[0.82,1],R1:[0.44,1],R2:[0.24,1],R3:[0.08,1],W:[0.00,0],E:[0.96,0]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 20;
      const ph = t * Math.PI / 10;
      const step = Math.round(Math.sin(ph) * 1.6);
      const bob = Math.abs(Math.sin(ph)) > 0.5 ? -1 : 0;
      // Ground walking legs poking beneath mossy shell
      for (let i = 0; i < 3; i++) {
        const lx = 23 + i * 7;
        const move = (i % 2 === 0 ? step : -step);
        line("R0", lx, 47 + bob, lx + move * 2 - 2, 55, 3);
        line("R1", lx, 47 + bob, lx + move * 2 - 2, 54, 1);
      }
      // Back spiral moss-covered conch shell
      const sx = 41, sy = 34 + bob;
      for (let y = -18; y <= 16; y++) {
        for (let x = -18; x <= 17; x++) {
          const rx = x / 17.5, ry = y / 16.5;
          if (rx * rx + ry * ry > 1) continue;
          const ang = Math.atan2(y, x);
          const rad = Math.hypot(x, y);
          const swirl = Math.sin(rad * 0.72 - ang * 1.4);
          let c = swirl < -0.55 ? "S0" : swirl < 0 ? "S1" : "S2";
          // Lush green moss cap carpeting upper half of shell
          if (y < 2 + Math.sin(x * 0.45) * 4) {
            c = y < -8 ? "M2" : y < -2 ? "M1" : "M0";
            if (x < -4 && y < -6) c = "M3";
          }
          dot(c, sx + x, sy + y);
        }
      }
      // Cute tiny moss sprout swaying atop shell
      line("M0", sx + 1, sy - 16, sx + 1 + step, sy - 21);
      oval("M2", sx - 2 + step, sy - 21, 3, 1.8);
      oval("M3", sx + 4 + step, sy - 20, 2.5, 1.5);
      // Shell mouth rim
      oval("S0", 26, 40 + bob, 5, 10);
      oval("S2", 25, 40 + bob, 3, 8);
      // Cute bright red hermit head peeking left
      oval("R0", 24, 42 + bob, 7, 6);
      oval("R1", 23, 41 + bob, 6, 5);
      oval("R2", 21, 39 + bob, 3, 2);
      // Two tall eye stalks & glossy dark round eyes
      line("R1", 20, 38 + bob, 17, 30 + bob, 2);
      line("R1", 25, 37 + bob, 24, 29 + bob, 2);
      disc("W", 17, 29 + bob, 3.2); disc("E", 16.5, 29 + bob, 1.8); dot("W", 16, 28 + bob);
      disc("W", 24, 28 + bob, 3.2); disc("E", 23.5, 28 + bob, 1.8); dot("W", 23, 27 + bob);
      // Asymmetric red front claws snipping gently
      const snip = t < 6 ? 1 : 0;
      oval("R0", 14, 47 + bob - snip, 6, 5);
      oval("R1", 13, 46 + bob - snip, 5, 4);
      oval("R2", 12, 44 + bob - snip, 3, 2);
      line("K", 9, 47 + bob, 13, 47 + bob - snip);
      dot("R3", 11, 44 + bob - snip);
      // Smaller right claw
      oval("R1", 21, 51 + bob + snip, 4, 3);
      dot("R2", 20, 50 + bob + snip);
    engrave();
    return canvas;
  };
})();
return moss_shell_hermit_mono;
},
function(){
const glassblower_artisan_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 72;
  const SC = 2.166667;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,0],H0:[0.82,1],H1:[0.64,1],F0:[0.24,1],F1:[0.08,1],F2:[0.00,1],G0:[0.82,2],G1:[0.44,2],G2:[0.08,2],W:[0.00,0],A0:[0.82,2],A1:[0.64,2],A2:[0.24,2],P0:[0.64,0],P1:[0.24,2],P2:[0.08,2],M0:[0.82,1],M1:[0.44,1],M2:[0.24,1],M3:[0.08,1],M4:[0.00,1]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const ph = t * Math.PI / 12;
      const inflate = 1.6 * (0.5 + 0.5 * Math.sin(ph));
      // Artisan torso & heavy leather/slate apron
      poly("A0", [[14,60],[16,38],[34,38],[37,60]]);
      poly("A1", [[16,59],[18,40],[31,40],[33,59]]);
      line("A2", 19, 42, 20, 56);
      // Head & dark messy hair
      oval("F0", 24, 26, 9, 10);
      oval("F1", 23.5, 25, 8, 9);
      oval("F2", 21, 23, 4, 4);
      oval("H0", 24, 19, 10, 6);
      oval("H1", 23, 18, 8, 4.5);
      // Protective brass-rimmed goggles resting over eyes
      oval("G0", 21, 25, 4, 3); oval("G2", 21, 25, 2.5, 1.8); dot("W", 20, 24);
      oval("G0", 29, 25, 4, 3); oval("G2", 29, 25, 2.5, 1.8); dot("W", 28, 24);
      line("G0", 13, 24, 17, 25, 2);
      // Cheek glow catching hot glass firelight
      dot("M2", 31, 28); dot("M3", 30, 29);
      // Arms holding long steel blowpipe angled toward right-down
      line("A1", 23, 41, 31, 45, 5);
      disc("F1", 31, 45, 2.5);
      line("A1", 28, 39, 39, 42, 4);
      disc("F1", 39, 42, 2.5);
      // Long blowpipe steel rod rotating smoothly
      line("P0", 27, 31, 52, 42, 3);
      line(t % 4 < 2 ? "P2" : "P1", 27, 30, 52, 41, 1);
      // Mouth blowing at pipe tip
      oval("M0", 30, 31, 2, 1.5);
      // Glowing molten red-orange-yellow glass gather inflating & pulsing
      const gx = 54, gy = 43;
      const r = 6.2 + inflate;
      oval("M0", gx, gy, r + 1.5, r);
      oval("M1", gx, gy, r, r - 0.8);
      oval("M2", gx - 1, gy - 1, r * 0.78, (r - 1) * 0.78);
      oval("M3", gx - 1.5, gy - 1.5, r * 0.5, (r - 1) * 0.5);
      oval("M4", gx - 2, gy - 2, r * 0.25, r * 0.22);
      // Molten glass warm specular sheen
      dot("W", gx - r * 0.45, gy - r * 0.4);
      // Rising heat embers around molten bulb
      for (let i = 0; i < 4; i++) {
        const p = ((t + i * 6) % 24) / 24;
        const ex = gx - 4 + i * 3.5 + Math.sin(ph + i) * 2;
        const ey = gy - r - p * 16;
        if (ey > 12) dot(p < 0.4 ? "M4" : p < 0.75 ? "M3" : "M1", ex, ey);
      }
    engrave();
    return canvas;
  };
})();
return glassblower_artisan_mono;
},
function(){
const notification_mute_bell_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 68;
  const SC = 2.294118;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,2],S0:[0.64,2],S1:[0.24,2],S2:[0.08,2],S3:[0.00,0],W:[0.00,0],R0:[0.82,1],R1:[0.44,1],R2:[0.24,1]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 36;
      // Single subtle shiver right after slash strikes, then rests quietly
      const sh = (t >= 10 && t < 18) ? Math.round(Math.sin((t - 10) * 1.9) * 2.2) : 0;
      const bx = 33.5 + sh;
      // Top loop ring
      oval("S0", bx, 13, 4.5, 4);
      oval("S2", bx, 12.5, 3, 2.8);
      oval("", bx, 13, 1.5, 1.5);
      // Clapper sphere hanging under bell rim
      disc("S0", bx + Math.round(sh * 0.5), 54, 5);
      disc("S2", bx - 1 + Math.round(sh * 0.5), 53, 3.5);
      dot("W", bx - 2 + Math.round(sh * 0.5), 52);
      // Silver bell dome body
      for (let y = 16; y <= 50; y++) {
        const q = (y - 16) / 34;
        const half = q < 0.72 ? 6 + Math.pow(q / 0.72, 1.45) * 12 : 18 + (q - 0.72) * 26;
        for (let x = bx - half; x <= bx + half; x++) {
          const u = (x - bx) / half;
          let c = u < -0.45 ? "S3" : u < 0.2 ? "S2" : u < 0.65 ? "S1" : "S0";
          if (y >= 46) c = u < 0.3 ? "S2" : "S0";
          if (y >= 49) c = "S0";
          dot(c, x, y);
        }
      }
      // Bell curved specular highlight
      line("W", bx - 9, 25, bx - 11, 41, 2);
      dot("W", bx - 6, 20);
      // Red diagonal mute slash crossing bell cleanly (visible at frame 0, sweeps & shivers on loop)
      const prog = t < 24 ? 1 : t < 28 ? (t - 23) / 5 : 1;
      const ex = 14 + prog * 39;
      const ey = 14 + prog * 39;
      // Crisp white backing rim so slash stays hyper-legible over silver
      line("W", 14, 14, ex, ey, 7);
      line("R0", 14, 14, ex, ey, 5);
      line("R1", 14, 14, ex, ey, 3);
      line("R2", 14, 14, ex - 1, ey - 1, 1);
    engrave();
    return canvas;
  };
})();
return notification_mute_bell_mono;
},
function(){
const floating_sea_angel_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 70;
  const SC = 2.228571;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,2],C0:[0.44,2],C1:[0.08,2],C2:[0.00,2],W:[0.00,0],O0:[0.44,1],O1:[0.24,1],O2:[0.08,1],P:[0.08,1]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 20;
      const ph = t * Math.PI / 10;
      const bob = Math.sin(ph) * 3;
      const flap = Math.sin(ph) * 0.65;
      const cx = 34.5, cy = 35 + bob;
      // Translucent pale blue sea-angel wings flapping gracefully left & right
      for (const side of [-1, 1]) {
        const wy = cy - 4 + Math.sin(ph) * 6;
        poly("C1", [
          [cx + side * 6, cy - 8],
          [cx + side * 24, wy - 5],
          [cx + side * 22, wy + 5],
          [cx + side * 7, cy + 2]
        ]);
        poly("C2", [
          [cx + side * 7, cy - 6],
          [cx + side * 21, wy - 3],
          [cx + side * 19, wy + 2],
          [cx + side * 8, cy]
        ]);
        // Cute coral-tipped wing edge
        dot("O1", cx + side * 22, wy);
        dot("W", cx + side * 16, wy - 1 + flap);
      }
      // Graceful tapered translucent teardrop lower body
      for (let y = -12; y <= 24; y++) {
        const q = (y + 12) / 36;
        const hw = q < 0.35 ? 7 + q * 8 : 9.8 * Math.pow(1 - (q - 0.35) / 0.65, 1.15);
        if (hw < 0.6) continue;
        for (let x = -hw; x <= hw; x++) {
          const u = x / hw;
          dot(Math.abs(u) > 0.72 ? "C0" : u < 0 ? "C2" : "C1", cx + x, cy + y);
        }
      }
      // Glowing warm orange inner heart organ visible inside translucent shell
      oval("O0", cx, cy - 1, 5, 7);
      oval("O1", cx - 0.5, cy - 1.5, 4, 5.5);
      oval("O2", cx - 1, cy - 3, 2, 2.5);
      dot("W", cx - 1.5, cy - 3.5);
      // Translucent head & cute two little horn antennae
      oval("C1", cx, cy - 13, 8, 6.5);
      oval("C2", cx - 1, cy - 14, 6, 4.5);
      poly("O1", [[cx - 6, cy - 17], [cx - 8, cy - 23], [cx - 2, cy - 18]]);
      poly("O1", [[cx + 6, cy - 17], [cx + 8, cy - 23], [cx + 2, cy - 18]]);
      dot("O2", cx - 6, cy - 20); dot("O2", cx + 6, cy - 20);
      // Soft tiny dark eyes and rosy glow
      dot("K", cx - 3, cy - 13); dot("K", cx + 3, cy - 13);
      dot("P", cx - 5, cy - 11); dot("P", cx + 5, cy - 11);
      // White specular highlight rim on left flank
      line("W", cx - 6, cy - 5, cx - 5, cy + 7);
      // Tiny rising water glow bubbles
      for (let i = 0; i < 3; i++) {
        const p = ((t + i * 7) % 20) / 20;
        dot(p < 0.5 ? "W" : "C2", cx - 14 + i * 14, 54 - p * 26);
      }
    engrave();
    return canvas;
  };
})();
return floating_sea_angel_mono;
},
function(){
const roasted_chestnut_bag_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 70;
  const SC = 2.228571;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,0],P0:[0.64,1],P1:[0.44,1],P2:[0.24,1],P3:[0.08,1],R0:[0.64,1],R1:[0.44,1],C0:[0.96,1],C1:[0.82,1],C2:[0.64,1],C3:[0.44,1],W:[0.00,1],Y1:[0.08,1],Y2:[0.00,1],U:[0.00,0],u:[0.08,0]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function chestnut(cx, cy, r) {
        oval("C0", cx, cy, r, r - 0.5);
        oval("C1", cx - 0.5, cy - 0.5, r - 1, r - 1.5);
        oval("C2", cx - 1, cy - 1.2, r * 0.65, r * 0.55);
        // Glossy top sheen on roasted shell
        dot("C3", cx - r * 0.4, cy - r * 0.35);
        dot("W", cx - r * 0.5, cy - r * 0.45);
        // Split roasted crack revealing warm golden-yellow flesh
        line("C0", cx - 1, cy - 1, cx + 3, cy + 2, 2);
        line("Y1", cx, cy - 1, cx + 2.5, cy + 1.5);
        dot("Y2", cx + 1, cy);
      }
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 30;
      const ph = t * Math.PI / 15;
      // Warm soft white steam rising smoothly from roasted chestnuts
      for (let i = 0; i < 3; i++) {
        const bx = 26 + i * 8;
        const p = ((t + i * 10) % 30) / 30;
        const y0 = 26 - p * 18;
        for (let s = 0; s < 7; s++) {
          const sx = bx + Math.sin(ph + i * 2 + s * 0.6) * 2.5;
          const sy = y0 + s;
          if (sy < 7 || sy > 26) continue;
          dot(s < 4 ? "W" : "U", sx, sy);
        }
      }
      // Back interior shadow of brown triangular kraft paper bag
      poly("P0", [[15,30],[54,30],[45,60],[24,60]]);
      // Three glossy split roasted chestnuts peeking out warmly
      chestnut(26, 29, 6.5);
      chestnut(42, 30, 6.2);
      chestnut(34, 26, 7.2);
      // Front folded kraft paper cone bag with red band
      poly("P1", [[14,34],[23,36],[34,34],[46,36],[55,34],[45,61],[24,61]]);
      poly("P2", [[14,34],[23,36],[34,34],[34,61],[24,61]]);
      // Folded scalloped rim lip
      line("P3", 15, 34, 24, 36, 2);
      line("P3", 24, 36, 35, 34, 2);
      line("P2", 35, 34, 46, 36, 2);
      line("P1", 46, 36, 54, 34, 2);
      // Printed red chestnut-shop band across bag
      poly("R0", [[19,45],[50,45],[48,51],[21,51]]);
      poly("R1", [[19,45],[35,45],[35,51],[21,51]]);
      // Paper crinkle vertical shadow folds
      line("P0", 29, 36, 31, 59);
      line("P0", 42, 36, 40, 59);
      // Small oval emblem on red label
      oval("Y2", 34.5, 48, 3, 2);
    engrave();
    return canvas;
  };
})();
return roasted_chestnut_bag_mono;
},
function(){
const cupped_blowing_lips_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 70;
  const SC = 2.228571;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,1],L0:[0.82,1],L1:[0.64,1],L2:[0.24,1],L3:[0.08,1],W:[0.00,0],M:[0.96,1],B0:[0.08,2],B1:[0.00,2],B2:[0.00,0]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const ph = t * Math.PI / 12;
      const puff = Math.sin(ph) * 1.2;
      // Sculpted plump pursed red lips facing right (clear Cupid's bow & corner fold, not two circles)
      const lx = 21 - Math.round(puff * 0.5), ly = 36;
      // Soft profile cheek ridge backing corner
      poly("L0", [[lx - 13, ly], [lx - 6, ly - 10], [lx + 4, ly - 8], [lx + 9, ly - 3], [lx + 9, ly + 3], [lx + 4, ly + 9], [lx - 6, ly + 10]]);
      // Upper lip with Cupid's bow contour curving forward to blowing spout
      poly("L1", [[lx - 12, ly], [lx - 6, ly - 9], [lx + 2, ly - 7], [lx + 9, ly - 2], [lx + 5, ly], [lx - 12, ly]]);
      poly("L2", [[lx - 8, ly - 3], [lx - 4, ly - 8], [lx + 2, ly - 6], [lx + 7, ly - 2], [lx - 5, ly - 1]]);
      line("L3", lx - 5, ly - 7, lx + 2, ly - 5, 1);
      dot("W", lx - 2, ly - 6);
      // Lower fuller rounded lip
      poly("L1", [[lx - 12, ly + 1], [lx + 5, ly + 1], [lx + 9, ly + 3], [lx + 3, ly + 9], [lx - 6, ly + 10], [lx - 12, ly + 1]]);
      poly("L2", [[lx - 7, ly + 2], [lx + 6, ly + 3], [lx + 2, ly + 7], [lx - 5, ly + 7]]);
      oval("L3", lx - 1, ly + 5, 4, 1.8);
      dot("W", lx - 1, ly + 5);
      // Inner lip crease line & pursed dark mouth hole
      line("K", lx - 12, ly, lx + 6, ly, 1);
      oval("K", lx + 8, ly, 3, 4);
      oval("M", lx + 7.5, ly, 2, 2.8);
      // Soft swirling white breath cloud & curling ribbon puffs travelling right
      const baseP = t / 24;
      for (let s = 0; s < 24; s++) {
        const u = s / 23;
        const p = (u + baseP) % 1;
        const bx = 30 + u * 27;
        const by = 36 + Math.sin(u * Math.PI * 2.5 - ph * 2) * (1.5 + u * 6.5);
        const r = Math.max(0.6, 2.2 * Math.sin(p * Math.PI));
        if (bx > 58) continue;
        if (u < 0.72) disc(u < 0.35 ? "B2" : "B1", bx, by, r * 0.75);
        else dot("B0", bx, by);
      }
      // Secondary spiral curl puff rising softly at end of breath stream
      const swirlX = 48 + (t % 12) * 0.8;
      const swirlY = 26 - (t % 12) * 0.3;
      if (t % 12 < 10) {
        for (let a = 0; a < Math.PI * 1.9; a += 0.25) {
          const sr = 2.0 + a * 0.9;
          dot(a < 3 ? "B2" : "B1", swirlX + Math.cos(a) * sr, swirlY + Math.sin(a) * sr);
        }
      }
      const s2x = 45 + ((t + 6) % 12) * 0.9;
      const s2y = 46 + ((t + 6) % 12) * 0.2;
      if ((t + 6) % 12 < 9) {
        for (let a = 0; a < Math.PI * 1.6; a += 0.3) {
          const sr = 1.6 + a * 0.75;
          dot("B1", s2x + Math.cos(a) * sr, s2y - Math.sin(a) * sr);
        }
      }
    engrave();
    return canvas;
  };
})();
return cupped_blowing_lips_mono;
},
function(){
const portable_uv_wand_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 70;
  const SC = 2.228571;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,2],W0:[0.08,2],W1:[0.00,2],W2:[0.00,0],Wh:[0.00,0],B0:[0.82,2],B1:[0.44,2],B2:[0.24,2],V0:[0.64,2],V1:[0.44,2],V2:[0.08,2],V3:[0.00,0]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const ph = t * Math.PI / 12;
      // Glowing blue-violet UV sanitation beam projected downward from wand tip
      const sweep = Math.sin(ph) * 2.5;
      for (let y = 30; y <= 58; y++) {
        const q = (y - 30) / 28;
        const xL = 18 - q * 7 + sweep * q;
        const xR = 39 + q * 8 + sweep * q;
        for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
          const u = (x - xL) / (xR - xL);
          const d = Math.abs(u - 0.5) * 2;
          // Crisp Bayer halftone scanlight beam with horizontal scan wave
          const scan = Math.abs(y - (32 + ((t * 2.2) % 26))) < 2.2;
          if (scan && d < 0.9) dot("Wh", x, y);
          else if (bayer[y & 3][x & 3] < (1 - d * 0.75) * (12 - q * 6)) {
            dot(q < 0.35 ? "V3" : d < 0.45 ? "V2" : "V1", x, y);
          }
        }
      }
      // Rising clean sparkle motes inside light band
      for (let i = 0; i < 4; i++) {
        const p = ((t + i * 6) % 24) / 24;
        const sx = 20 + i * 7 + Math.sin(ph + i) * 2;
        const sy = 55 - p * 22;
        if (p < 0.65) {
          dot("V3", sx - 1, sy); dot("V3", sx + 1, sy);
          dot("V3", sx, sy - 1); dot("V3", sx, sy + 1);
          dot("Wh", sx, sy);
        }
      }
      // Slim white & blue folding UV sanitizing wand held horizontally angled
      poly("W1", [[12,21],[56,14],[58,24],[14,31]]);
      poly("W2", [[12,21],[56,14],[57,19],[13,26]]);
      // Blue folding hinge & grip body right half
      poly("B1", [[40,16],[56,14],[58,24],[42,26]]);
      poly("B2", [[40,16],[56,14],[56,18],[41,20]]);
      line("B0", 40, 16, 42, 26, 2);
      // Power switch indicator button pulsing light blue
      disc("B0", 49, 20, 2.5);
      disc(t % 12 < 6 ? "Wh" : "B2", 49, 20, 1.3);
      // Glowing violet emitter slit strip underneath left tip
      line("V0", 16, 30, 38, 26, 3);
      line("V2", 16, 30, 38, 26, 2);
      line("Wh", 18, 29, 36, 26, 1);
      // Wrist strap eyelet right edge
      oval("W0", 60, 19, 2, 3);
    engrave();
    return canvas;
  };
})();
return portable_uv_wand_mono;
}
]);
