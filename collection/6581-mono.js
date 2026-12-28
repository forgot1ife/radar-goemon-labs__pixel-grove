window.pixelBatch("6581-mono",[
function(){
const glass_dropper_vial_mono = (() => {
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
  const tones = {K:[1.00,0],B0:[0.96,1],B1:[0.82,1],B2:[0.44,1],B3:[0.24,1],R0:[0.82,0],R1:[0.64,2],R2:[0.44,2],G0:[0.24,2],G1:[0.08,2],G2:[0.00,2],W:[0.00,0],L0:[0.08,0],L1:[0.00,0],D:[0.82,2]};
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
      const p = t / 24;
      // Amber glass medicine vial bottom-left
      rect("B0", 14, 34, 24, 25);
      rect("B1", 15, 34, 20, 24);
      rect("B2", 16, 35, 9, 22);
      oval("B1", 26, 34, 12, 4);
      rect("B0", 20, 24, 12, 8); rect("B2", 21, 24, 5, 7);
      // White measurement label on vial with crisp tick lines
      rect("L1", 16, 42, 19, 12);
      for (let y = 44; y <= 52; y += 3) line("D", 18, y, y % 2 === 0 ? 25 : 22, y);
      // Black rubber dropper bulb & angled glass pipette right
      oval("R0", 48, 17, 6, 7);
      oval("R1", 47.5, 16.5, 5, 6);
      dot("R2", 46, 14);
      rect("R0", 44, 23, 8, 3);
      // Glass dropper pipette tube descending angled-down
      poly("G0", [[45,26],[51,26],[49,42],[47,42]]);
      poly("G1", [[46,26],[50,26],[48.5,41],[47.5,41]]);
      line("W", 46, 28, 47, 39);
      // Clear droplet swelling at pipette tip and falling cleanly
      if (p < 0.55) {
        const r = 1.5 + (p / 0.55) * 2.5;
        oval("G1", 48, 43 + r, r * 0.85, r);
        dot("W", 47, 42 + r);
      } else {
        const q = (p - 0.55) / 0.45;
        const dy = 45 + q * q * 16;
        if (dy < 60) {
          oval("G2", 48, dy, 2.5, 3.2);
          dot("W", 47, dy - 1);
        }
      }
      // Subtle specular streak on amber vial
      line("B3", 17, 36, 17, 55);
      dot("W", 17, 37);
    engrave();
    return canvas;
  };
})();
return glass_dropper_vial_mono;
},
function(){
const countertop_herb_grower_mono = (() => {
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
  const tones = {K:[1.00,0],W0:[0.24,2],W1:[0.08,2],W2:[0.00,0],Wh:[0.00,0],L0:[0.00,1],L1:[0.00,2],G0:[0.82,0],G1:[0.64,0],G2:[0.24,1],G3:[0.08,1],S:[0.82,1],B:[0.44,2]};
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
      const sway = Math.sin(ph) * 1.4;
      // Soft glowing LED light cone projected down onto basil herbs
      for (let y = 19; y <= 46; y++) {
        const q = (y - 19) / 27;
        for (let x = Math.round(22 - q * 7); x <= Math.round(48 + q * 7); x++) {
          if (bayer[y & 3][x & 3] < (1 - q) * 8 + 1) dot(y < 29 ? "Wh" : "L0", x, y);
        }
      }
      // Tall white LED arm rising from rear edge of pot
      rect("W0", 48, 15, 4, 34);
      rect("W2", 48, 15, 2, 34);
      // Slim overhead LED light hood
      rect("W0", 16, 12, 36, 6);
      rect("W2", 17, 12, 34, 4);
      rect("Wh", 19, 17, 29, 2);
      // Fresh bright green basil leaves swaying gently under LED glow
      const leaves = [[26,38,-0.5],[34,34,0],[42,38,0.5],[30,43,-0.8],[39,43,0.8]];
      leaves.forEach(([lx, ly, tilt], i) => {
        const dx = sway * (i < 3 ? 1 : 0.4);
        line("G0", 34, 47, lx + dx, ly, 2);
        oval("G1", lx + dx, ly, 6, 4);
        oval("G2", lx + dx - 1, ly - 1, 4, 2.5);
        dot("G3", lx + dx - 2, ly - 1);
      });
      // Compact white countertop hydroponic planter basin
      poly("W0", [[15,46],[53,46],[49,59],[19,59]]);
      poly("W1", [[16,46],[48,46],[45,58],[20,58]]);
      poly("W2", [[16,46],[32,46],[31,58],[20,58]]);
      rect("V", 18, 45, 32, 3);
      // Blue water-level gauge slit
      rect("B", 28, 52, 12, 3);
      dot("Wh", 30 + (t % 8), 53);
    engrave();
    return canvas;
  };
})();
return countertop_herb_grower_mono;
},
function(){
const wooden_spin_dreidel_mono = (() => {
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
  const tones = {K:[1.00,2],B0:[0.82,2],B1:[0.64,2],B2:[0.24,2],W0:[0.44,1],W1:[0.24,1],W2:[0.08,1],G1:[0.08,1],G2:[0.00,1],Wh:[0.00,0]};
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
      const ph = (t / 24) * Math.PI * 2;
      const wob = Math.sin(ph) * (t < 16 ? 0.08 : 0.22);
      const cx = 33.5, cy = 36;
      function rt(x, y) {
        const ca = Math.cos(wob), sa = Math.sin(wob);
        return [cx + x * ca - y * sa, cy + x * sa + y * ca];
      }
      // Subtle floor motion ring lines during fast spin
      if (t < 18) {
        for (let a = 0; a < Math.PI * 2; a += 0.45) {
          dot(t % 2 ? "B2" : "Wh", cx + Math.cos(a) * 16, 54 + Math.sin(a) * 3);
        }
      }
      // Turned top wooden stem handle
      for (let y = -23; y <= -13; y++) {
        for (let x = -3; x <= 3; x++) dot(x < 0 ? "W2" : "W0", ...rt(x, y));
      }
      // Pointed conical spinning tip base
      for (let y = 11; y <= 22; y++) {
        const hw = Math.max(0.5, (22 - y) * 1.15);
        for (let x = -hw; x <= hw; x++) dot(x < -2 ? "W2" : x > 2 ? "W0" : "W1", ...rt(x, y));
      }
      // Spinning blue & gold four-sided dreidel body
      const spinPhase = (t * 0.45) % 2;
      const splitX = Math.sin(spinPhase * Math.PI) * 11;
      for (let y = -13; y <= 11; y++) {
        for (let x = -13; x <= 13; x++) {
          let c = x < splitX ? (x < -4 ? "B2" : "B1") : "B0";
          if (y === -13 || y === 11) c = "G1";
          // Carved gold diamond rune motif shifting smoothly around face
          if (Math.abs(x - splitX * 0.4) + Math.abs(y + 1) < 5) c = "G2";
          if (Math.abs(x - splitX * 0.4) + Math.abs(y + 1) < 2) c = "B1";
          dot(c, ...rt(x, y));
        }
      }
      // Crisp wooden seam shine
      line("Wh", ...rt(-10, -10), ...rt(-10, 8));
    engrave();
    return canvas;
  };
})();
return wooden_spin_dreidel_mono;
},
function(){
const brass_ruler_compass_mono = (() => {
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
  const tones = {K:[1.00,0],G0:[0.64,1],G1:[0.44,1],G2:[0.08,1],G3:[0.00,1],W:[0.00,0],S0:[0.64,2],S1:[0.24,2],S2:[0.00,2]};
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
      const gleam = 12 + (t / 24) * 44;
      const slide = Math.round(Math.sin(t * Math.PI / 12) * 3);
      // Long horizontal golden brass beam ruler bar
      rect("G0", 10, 26, 48, 8);
      rect("G1", 10, 26, 48, 6);
      rect("G2", 10, 26, 48, 3);
      // Fine ruler tick engravings & travelling specular sheen
      for (let x = 13; x <= 55; x += 3) {
        line("G0", x, 26, x, (x % 6 === 0) ? 31 : 29);
      }
      line("W", gleam, 26, gleam + 3, 33);
      // Left fixed brass carriage & silver needle point
      rect("G0", 15, 22, 8, 16); rect("G2", 16, 22, 5, 14);
      dot("G3", 19, 20);
      poly("S0", [[17,38],[21,38],[19,53]]);
      line("W", 18, 38, 19, 51);
      // Right sliding brass carriage & compass scribing needle
      const rx = 43 + slide;
      rect("G0", rx, 22, 9, 16); rect("G2", rx + 1, 22, 5, 14);
      disc("G1", rx + 4, 19, 2.5); dot("W", rx + 3.5, 18.5);
      poly("S0", [[rx + 2, 38],[rx + 6, 38],[rx + 4, 53]]);
      line("W", rx + 3, 38, rx + 4, 51);
      // Delicate dashed arc preview drawn underneath compass needle tips
      for (let a = 0.2; a <= Math.PI - 0.2; a += 0.25) {
        if (Math.sin(a * 4) > 0) dot("S1", 19 + Math.cos(a * 0.4) * (rx - 15), 54 - Math.sin(a * 0.4) * 3);
      }
    engrave();
    return canvas;
  };
})();
return brass_ruler_compass_mono;
},
function(){
const folded_screen_lamp_mono = (() => {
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
  const tones = {K:[1.00,0],W0:[0.24,1],W1:[0.08,1],W2:[0.00,1],W3:[0.00,1],O0:[0.44,1],O1:[0.24,1],O2:[0.08,1],M0:[0.82,1],M1:[0.64,1]};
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
    const t = f % 28;
      const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 14);
      // Warm breathing ambient light specks around pleated paper lamp
      if (glow > 0.55) {
        dot("O2", 16, 26); dot("W3", 53, 32); dot("O2", 14, 39);
      }
      // Wooden tripod legs beneath floor lamp
      line("M0", 25, 51, 21, 59, 3);
      line("M1", 25, 51, 21, 59, 1);
      line("M0", 44, 51, 48, 59, 3);
      line("M0", 34.5, 52, 34.5, 58, 2);
      // Tall origami pleated washi-paper vertical cylinder shade
      for (let y = 13; y <= 51; y++) {
        const pleat = Math.abs((y % 6) - 3) / 3;
        const hw = 11 + pleat * 3.5;
        const core = 1 - Math.abs((y - 31) / 21);
        for (let x = 34.5 - hw; x <= 34.5 + hw; x++) {
          const u = Math.abs(x - 34.5) / hw;
          let c;
          if (core > 0.45 && u < 0.55 + glow * 0.25) c = (glow > 0.65 && pleat < 0.5) ? "W3" : "O2";
          else if (pleat < 0.35) c = core > 0.25 ? "W2" : "W1";
          else if (pleat > 0.7) c = "W0";
          else c = glow > 0.5 ? "O1" : "W1";
          if (y % 6 === 0) c = "O0";
          dot(c, x, y);
        }
      }
      // Top & bottom thin dark wood rings
      rect("M0", 22, 12, 25, 2);
      rect("M0", 21, 50, 27, 3);
    engrave();
    return canvas;
  };
})();
return folded_screen_lamp_mono;
},
function(){
const water_wheel_dynamo_mono = (() => {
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
  const tones = {K:[1.00,2],B0:[0.64,2],B1:[0.44,2],B2:[0.08,2],W:[0.00,0],W0:[0.82,1],W1:[0.44,1],S0:[0.64,2],S1:[0.24,2],Y0:[0.24,1],Y1:[0.08,1],Y2:[0.00,1],R:[0.44,1]};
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
      const a0 = (t / 20) * Math.PI * 2;
      const lit = Math.sin(t * Math.PI / 5) > -0.35;
      // Falling blue water stream turning waterwheel left
      for (let y = 10; y <= 50; y++) {
        const sx = 17 + (y > 30 ? (y - 30) * 0.3 : 0);
        for (let dx = -2; dx <= 2; dx++) {
          dot(((y - t * 2) % 6 + 6) % 6 < 2 ? "W" : dx < 0 ? "B2" : "B1", sx + dx, y);
        }
      }
      // Transparent-cyan spinning paddle water wheel
      for (let k = 0; k < 6; k++) {
        const a = a0 + k * Math.PI / 3;
        line("B0", 29, 36, 29 + Math.cos(a) * 14, 36 + Math.sin(a) * 14, 2);
        oval("B2", 29 + Math.cos(a) * 14, 36 + Math.sin(a) * 14, 3, 2);
      }
      disc("S0", 29, 36, 5); disc("S1", 29, 36, 3);
      // Connecting dynamo wire to small glowing bulb right
      line("R", 34, 37, 49, 46, 2);
      // Small wooden stand holding glowing lightbulb
      rect("W0", 46, 46, 11, 10);
      rect("W1", 47, 46, 9, 8);
      rect("S1", 49, 39, 5, 7);
      // Glowing yellow glass lightbulb pulsing with wheel speed
      disc(lit ? "Y2" : "S1", 51.5, 32, lit ? 9 : 6.5);
      disc(lit ? "Y1" : "S0", 51.5, 32, 6);
      if (lit) {
        dot("W", 49.5, 29.5);
        dot("Y2", 42, 24); dot("Y2", 60, 26); dot("Y2", 51, 20);
      }
    engrave();
    return canvas;
  };
})();
return water_wheel_dynamo_mono;
},
function(){
const handheld_barcode_wand_mono = (() => {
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
  const tones = {K:[1.00,0],W0:[0.24,2],W1:[0.08,2],W2:[0.00,0],Wh:[0.00,0],B0:[0.82,2],B1:[0.44,2],B2:[0.24,2],R0:[0.82,1],R1:[0.44,1],R2:[0.08,1]};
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
      const pulse = (t % 10) < 6;
      // Thin bright red laser beam sweeping cleanly out from scanner slit left
      if (pulse) {
        const dy = Math.sin(t * 0.8) * 1.8;
        line("R0", 7, 23 + dy, 25, 23, 3);
        line("R1", 7, 23 + dy, 25, 23, 2);
        line("R2", 7, 23 + dy, 25, 23, 1);
        dot("Wh", 7, 23 + dy);
      }
      // Ergonomic grip handle slanted down-right
      poly("W0", [[38,29],[48,29],[57,57],[46,58]]);
      poly("W1", [[39,29],[47,29],[55,56],[46,57]]);
      poly("W2", [[39,29],[43,29],[50,56],[46,56]]);
      // Blue trigger switch button on inner grip
      rect("B1", 41, 35, 5, 8); dot("B2", 42, 36);
      // Rounded scanner head horizontal body
      poly("W0", [[23,14],[54,14],[57,29],[24,31]]);
      poly("W1", [[23,15],[53,15],[55,28],[24,30]]);
      poly("W2", [[24,15],[52,15],[53,21],[24,21]]);
      // Blue status LED stripe atop head
      rect("B0", 38, 17, 11, 3);
      rect(pulse ? "B2" : "B1", 39, 17, 9, 2);
      // Dark front emitter slit glowing bright red
      rect("K", 22, 18, 4, 10);
      rect(pulse ? "R1" : "R0", 23, 20, 2, 6);
    engrave();
    return canvas;
  };
})();
return handheld_barcode_wand_mono;
},
function(){
const town_weather_vane_post_mono = (() => {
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
  const tones = {K:[1.00,0],S0:[0.82,2],S1:[0.44,2],S2:[0.24,2],B0:[0.82,2],B1:[0.44,2],B2:[0.24,2],B3:[0.00,2],G1:[0.08,1],W:[0.00,0]};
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
    const t = f % 28;
      const flip = Math.sin(t * Math.PI / 14);
      const dir = flip >= 0 ? 1 : -1;
      const scaleX = Math.max(0.4, Math.abs(flip));
      // Decorative iron street pole
      rect("S0", 33, 22, 4, 37);
      rect("S1", 33, 22, 2, 37);
      disc("S0", 35, 59, 6); disc("S2", 34, 58, 3);
      disc("S1", 35, 34, 4);
      // Crossed N/E/V/W compass cardinal directional arms
      line("S0", 17, 30, 53, 30, 2);
      line("S2", 18, 29, 52, 29, 1);
      line("S0", 22, 36, 48, 24, 2);
      dot(t % 14 < 7 ? "G1" : "W", 17, 30);
      dot(t % 14 >= 7 ? "G1" : "W", 53, 30);
      // Blue metal songbird weather vane pivoting smoothly left <-> right
      const cx = 35, by = 18;
      oval("B0", cx, by, 7 * scaleX + 2, 4.5);
      oval("B1", cx, by - 0.5, 6.5 * scaleX + 1.5, 4);
      oval("B2", cx - dir * 1, by - 1.5, 4 * scaleX, 2);
      // Bird tail fin & head/beak facing wind direction
      poly("B0", [[cx - dir * (6 * scaleX + 1), by], [cx - dir * (13 * scaleX + 2), by - 5], [cx - dir * (12 * scaleX + 1), by + 3]]);
      disc("B1", cx + dir * (6 * scaleX + 1), by - 4, 3.5);
      dot("W", cx + dir * (6 * scaleX + 1.5), by - 4.5);
      poly("G1", [[cx + dir * (8 * scaleX + 2), by - 4], [cx + dir * (13 * scaleX + 3), by - 3], [cx + dir * (8 * scaleX + 2), by - 2]]);
      // Top shaft rod
      line("G1", 35, 22, 35, 26, 2);
    engrave();
    return canvas;
  };
})();
return town_weather_vane_post_mono;
},
function(){
const spring_canal_willows_mono = (() => {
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
  const tones = {K:[1.00,0],S0:[0.24,2],S1:[0.08,2],S2:[0.00,2],W0:[0.64,2],W1:[0.44,2],W2:[0.08,2],W:[0.00,0],L0:[0.64,0],L1:[0.44,1],L2:[0.08,1],L3:[0.00,1],St0:[0.64,0],St1:[0.24,0],St2:[0.08,0],F:[0.82,0]};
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
  function inCard(x, y) {
        const dx = Math.max(0, Math.abs(x - 35.5) - 21);
        const dy = Math.max(0, Math.abs(y - 35.5) - 21);
        return dx * dx + dy * dy <= 49;
      }
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 32;
      const ph = t * Math.PI / 16;
      // Bright spring sky backdrop
      for (let y = 7; y <= 37; y++) {
        for (let x = 7; x <= 64; x++) {
          if (!inCard(x, y)) continue;
          dot(y < 19 ? "S0" : y < 29 ? "S1" : "S2", x, y);
        }
      }
      // Stone canal embankments left and right
      poly("St1", [[7,34],[26,34],[18,64],[7,64]]);
      poly("St1", [[46,34],[64,34],[64,64],[54,64]]);
      for (let y = 37; y <= 61; y += 5) {
        line("St0", 7, y, 22, y); line("St0", 50, y, 64, y);
      }
      line("St2", 7, 34, 26, 34); line("St2", 46, 34, 64, 34);
      // Blue canal water sparkling in sunlight
      for (let y = 35; y <= 64; y++) {
        for (let x = 14; x <= 58; x++) {
          if (!inCard(x, y) || raw[y * V + x]) continue;
          const glint = Math.sin(x * 0.4 + y * 0.5 - ph * 2) > 0.72;
          dot(glint ? "W" : y < 46 ? "W2" : y < 56 ? "W1" : "W0", x, y);
        }
      }
      // Tiny green spring leaves floating downstream on canal
      for (let i = 0; i < 3; i++) {
        const p = ((t + i * 11) % 32) / 32;
        const lx = 31 + i * 5 + Math.sin(p * 6) * 2;
        const ly = 36 + p * 26;
        if (inCard(lx, ly)) oval("L2", lx, ly, 2, 1);
      }
      // Swaying pale-green weeping willow tendrils drooping over water
      for (let i = 0; i < 9; i++) {
        const bx = 9 + i * 3.1;
        const len = 18 + (i % 3) * 6;
        for (let s = 0; s <= len; s++) {
          const sway = Math.sin(ph - bx * 0.2) * (s / len) * 3.5;
          dot(s < 8 ? "L3" : s % 3 === 0 ? "L1" : "L2", bx + sway, 9 + s);
        }
      }
      for (let i = 0; i < 6; i++) {
        const bx = 46 + i * 3.2;
        const len = 16 + (i % 2) * 7;
        for (let s = 0; s <= len; s++) {
          const sway = Math.sin(ph - bx * 0.2) * (s / len) * 3.5;
          dot(s < 8 ? "L3" : s % 3 === 0 ? "L1" : "L2", bx + sway, 9 + s);
        }
      }
      // Rounded vignette rim border
      for (let y = 7; y <= 64; y++) {
        for (let x = 7; x <= 64; x++) {
          if (inCard(x, y) && (!inCard(x - 1, y) || !inCard(x + 1, y) || !inCard(x, y - 1) || !inCard(x, y + 1))) {
            dot(y < 36 ? "L1" : "F", x, y);
          }
        }
      }
    engrave();
    return canvas;
  };
})();
return spring_canal_willows_mono;
},
function(){
const honeycomb_crystal_pad_mono = (() => {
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
  const tones = {K:[1.00,1],A0:[0.82,1],A1:[0.44,1],A2:[0.24,1],A3:[0.08,1],A4:[0.00,1],W:[0.00,0]};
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
  function cell(cx, topY, botY, hw, glow) {
        const hh = Math.round(hw * 0.48);
        poly("A0", [[cx - hw, topY + hh], [cx - hw * 0.45, topY + hh * 2], [cx - hw * 0.45, botY], [cx - hw, botY - hh * 0.4]]);
        poly("A1", [[cx - hw * 0.45, topY + hh * 2], [cx + hw * 0.45, topY + hh * 2], [cx + hw * 0.45, botY], [cx - hw * 0.45, botY]]);
        poly("A0", [[cx + hw * 0.45, topY + hh * 2], [cx + hw, topY + hh], [cx + hw, botY - hh * 0.4], [cx + hw * 0.45, botY]]);
        const topC = glow ? "W" : "A3";
        poly(topC, [
          [cx - hw, topY + hh], [cx - hw * 0.45, topY], [cx + hw * 0.45, topY],
          [cx + hw, topY + hh], [cx + hw * 0.45, topY + hh * 2], [cx - hw * 0.45, topY + hh * 2]
        ]);
        line("A4", cx - hw * 0.45, topY, cx + hw * 0.45, topY);
        line("A2", cx - hw * 0.45, topY + hh * 2, cx - hw * 0.45, botY);
      }
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const wave = Math.floor(t / 4) % 6;
      const cells = [
        [24, 24, 52, 8.5], [37, 20, 54, 9.5], [49, 25, 51, 8],
        [17, 34, 56, 7.5], [30, 31, 58, 9], [43, 33, 57, 8.5]
      ];
      cells.forEach(([cx, ty, by, hw], i) => {
        cell(cx, ty, by, hw, i === wave);
      });
    engrave();
    return canvas;
  };
})();
return honeycomb_crystal_pad_mono;
}
]);
