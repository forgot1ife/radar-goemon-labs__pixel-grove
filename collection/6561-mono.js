window.pixelBatch("6561-mono",[
function(){
const iced_matcha_lemonade_mono = (() => {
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
  const tones = {K:[1.00,0],G0:[0.44,2],G1:[0.08,2],G2:[0.00,2],W:[0.00,0],L0:[0.44,1],L1:[0.08,1],L2:[0.00,1],L3:[0.00,1],M0:[0.82,0],M1:[0.64,0],M2:[0.24,1],M3:[0.08,1],I:[0.00,2],S:[0.44,1]};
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
      // Angled coral drinking straw poking out top right
      line("V", 39, 28, 49, 10, 3);
      line("W", 38, 28, 48, 10, 1);
      // Fresh lemon slice perched on left glass rim
      disc("L1", 21, 23, 6.5);
      disc("W", 21, 23, 5.2);
      disc("L2", 21, 23, 4.2);
      for (let k = 0; k < 6; k++) line("W", 21, 23, 21 + Math.cos(k * Math.PI / 3) * 4, 23 + Math.sin(k * Math.PI / 3) * 4);
      // Tall cylindrical clear glass body
      for (let y = 23; y <= 60; y++) {
        const half = y > 56 ? 12 : 13;
        for (let x = 35 - half; x <= 35 + half; x++) {
          const u = (x - 35) / half;
          if (y >= 57) { dot(u < 0 ? "G2" : "G0", x, y); continue; }
          if (Math.abs(u) > 0.88) { dot(u < 0 ? "G2" : "G0", x, y); continue; }
          if (y < 29) { dot(u < -0.2 ? "G2" : "G1", x, y); continue; }
          // Beautiful two-layer matcha over golden lemonade gradient!
          const layer = y + Math.sin(u * 4 + ph) * 1.1;
          if (layer < 40) {
            dot(u < -0.4 ? "M2" : u < 0.45 ? "M1" : "M0", x, y);
          } else if (layer < 43) {
            dot(bayer[y & 3][x & 3] < 8 ? "M2" : "L2", x, y);
          } else {
            dot(u < -0.4 ? "L3" : u < 0.45 ? "L1" : "L0", x, y);
          }
        }
      }
      // Floating translucent ice cubes gently bobbing inside top matcha layer
      const bob = Math.sin(ph) * 0.9;
      rect("I", 27, 29 + bob, 7, 6); dot("W", 28, 30 + bob);
      rect("I", 36, 31 - bob, 7, 6); dot("W", 37, 32 - bob);
      // Fizzing bright bubbles rising continuously through lemonade -> matcha
      for (let i = 0; i < 6; i++) {
        const p = ((t + i * 4) % 24) / 24;
        const bx = 26 + i * 3.5 + Math.sin(ph + i * 1.5) * 1;
        const by = 55 - p * 26;
        dot(by > 41 ? "W" : "M3", bx, by);
      }
      // Rim ellipse & glossy vertical glass reflection
      for (let a = 0; a <= Math.PI * 2; a += 0.08) {
        dot(Math.sin(a) >= 0 ? "W" : "G1", 35 + Math.cos(a) * 13.5, 23 + Math.sin(a) * 3);
      }
      line("W", 25, 28, 25, 53);
      line("G2", 26, 30, 26, 51);
    engrave();
    return canvas;
  };
})();
return iced_matcha_lemonade_mono;
},
function(){
const windup_crawling_turtle_mono = (() => {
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
  const tones = {K:[1.00,0],G0:[0.82,0],G1:[0.64,0],G2:[0.24,1],G3:[0.08,1],Y0:[0.44,1],Y1:[0.08,1],Y2:[0.00,1],S0:[0.64,2],S1:[0.24,2],S2:[0.00,2],W:[0.00,0],E:[0.96,0]};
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
    const t = f % 16;
      const step = Math.round(Math.sin(t * Math.PI / 8) * 2.5);
      const bob = Math.abs(step) > 1 ? -1 : 0;
      // Rotating silver wind-up key on side/top rear of shell
      const kSpan = Math.max(1.5, Math.abs(Math.cos(t * Math.PI / 4)) * 5);
      rect("S0", 47, 30 + bob, 4, 2);
      oval("S1", 52, 26 + bob, kSpan, 3.5);
      oval("S2", 52, 26 + bob, Math.max(0.6, kSpan - 1.2), 2);
      oval("S1", 52, 35 + bob, kSpan, 3.5);
      // Four stubby legs crawling alternately
      oval("G0", 24 + step, 47, 4.5, 3); oval("G2", 24 + step, 46, 3, 1.8);
      oval("G0", 39 - step, 47, 4.5, 3); oval("G2", 39 - step, 46, 3, 1.8);
      oval("G1", 28 - step, 49, 4.5, 3); oval("G2", 28 - step, 48, 3, 1.8);
      oval("G1", 43 + step, 49, 4.5, 3); oval("G2", 43 + step, 48, 3, 1.8);
      // Cute rounded turtle head sticking out left
      oval("G1", 17, 39 + bob, 6.5, 5.5);
      oval("G2", 16, 38 + bob, 5, 4);
      disc("E", 15, 38 + bob, 1.4); dot("W", 14.5, 37.5 + bob);
      line("G0", 12, 41 + bob, 16, 41 + bob);
      // Rounded dome shell with bright yellow star pattern
      for (let y = 21; y <= 44; y++) {
        for (let x = 20; x <= 49; x++) {
          const rx = (x - 34.5) / 14.5, ry = (y - 43) / 21;
          if (rx * rx + ry * ry > 1) continue;
          let c = y < 29 ? "G3" : y < 37 ? "G2" : "G1";
          if (rx > 0.45) c = "G0";
          dot(c, x, y + bob);
        }
      }
      // Yellow star emblem painted atop green shell
      const sx = 34, sy = 31 + bob;
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * Math.PI * 2 / 5;
        line("Y1", sx, sy, sx + Math.cos(a) * 7, sy + Math.sin(a) * 5.5, 2);
      }
      disc("Y2", sx, sy, 2.8);
      // Cream-yellow shell belly rim
      rect("Y0", 20, 42 + bob, 29, 4);
      rect("Y1", 21, 42 + bob, 24, 2);
      // Gloss toy shine
      dot("W", 27, 26 + bob); dot("W", 28, 25 + bob);
    engrave();
    return canvas;
  };
})();
return windup_crawling_turtle_mono;
},
function(){
const archery_arm_guard_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 64;
  const SC = 2.437500;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,0],L0:[0.82,1],L1:[0.64,1],L2:[0.44,1],L3:[0.24,1],R0:[0.82,1],R1:[0.64,1],R2:[0.24,1],S0:[0.64,2],S1:[0.24,2],S2:[0.00,2],W:[0.00,0]};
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
      const sway = Math.round(Math.sin(ph) * 0.8);
      // Curved sturdy brown leather archery arm guard body
      poly("L0", [[19,8 + sway],[44,8 + sway],[48,54 + sway],[16,54 + sway]]);
      poly("L1", [[20,9 + sway],[43,9 + sway],[46,53 + sway],[18,53 + sway]]);
      poly("L2", [[20,9 + sway],[32,9 + sway],[31,53 + sway],[18,53 + sway]]);
      // Raised protective leather ridges and saddle stitch dots
      for (let y = 13; y <= 50; y += 5) {
        dot("L3", 22, y + sway); dot("L3", 41, y + sway);
      }
      line("L3", 24, 12 + sway, 22, 50 + sway);
      // Three bold red leather fastening straps across guard
      const straps = [16, 30, 44];
      const glintIdx = Math.floor(t / 8) % 3;
      straps.forEach((sy, i) => {
        const y = sy + sway;
        rect("R0", 14, y, 36, 6);
        rect("R1", 14, y, 34, 4);
        rect("R2", 15, y, 20, 2);
        // Silver metal buckle clasp glinting cleanly
        rect("S0", 38, y - 1, 8, 8);
        rect(i === glintIdx ? "W" : "S2", 39, y, 6, 6);
        rect("L0", 41, y + 1.5, 2, 3);
        line("S1", 39, y + 3, 44, y + 3);
        if (i === glintIdx && t % 8 < 4) {
          dot("W", 47, y - 2); dot("W", 49, y); dot("W", 47, y + 2);
        }
      });
    engrave();
    return canvas;
  };
})();
return archery_arm_guard_mono;
},
function(){
const stained_glass_leaf_mono = (() => {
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
  const tones = {K:[1.00,0],R0:[0.82,1],R1:[0.64,1],R2:[0.24,1],O0:[0.64,1],O1:[0.24,1],O2:[0.08,1],Y0:[0.24,1],Y1:[0.08,1],Y2:[0.00,1],W:[0.00,0],L:[0.82,0],S:[0.08,2]};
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
      const gleam = 14 + (t / 24) * 44;
      // Top silver hanging loop ring
      oval("V", 34.5, 10, 4, 4); oval("", 34.5, 10, 2, 2);
      line("V", 34.5, 13, 34.5, 19);
      // Stained glass autumn maple leaf silhouette with rich red/orange/yellow facets
      const lobes = [
        [[34.5,14],[28,28],[41,28]],
        [[14,27],[28,28],[26,41]],
        [[55,27],[41,28],[43,41]],
        [[16,44],[28,41],[34,53]],
        [[53,44],[41,41],[35,53]],
        [[26,28],[43,28],[42,42],[27,42]]
      ];
      lobes.forEach((pts, i) => {
        const base = i === 0 ? "R1" : i === 5 ? "Y1" : i < 3 ? "O1" : "R1";
        poly(base, pts);
      });
      // Lead-came divider veins & jewel-like bright inner glass facets
      for (let y = 14; y <= 53; y++) {
        for (let x = 14; x <= 55; x++) {
          const g = raw[y * V + x];
          if (!g) continue;
          const shine = Math.abs((x + y * 0.65) - gleam - 22) < 4;
          if (shine) {
            dot(g === "R1" ? "R2" : g === "O1" ? "O2" : "W", x, y);
          } else if (x > 39 && g === "R1") dot("R0", x, y);
          else if (y > 41 && g === "O1") dot("O0", x, y);
        }
      }
      // Crisp lead solder lines separating colored glass panes
      line("L", 34.5, 15, 34.5, 59, 2);
      line("L", 34.5, 36, 15, 28, 1);
      line("L", 34.5, 36, 54, 28, 1);
      line("L", 34.5, 42, 18, 43, 1);
      line("L", 34.5, 42, 51, 43, 1);
      line("L", 28, 28, 41, 28, 1);
      // Leaf glass specular sparkle moving along central vein
      const sy = Math.round(18 + (t / 24) * 32);
      if (raw[sy * V + 34]) {
        dot("W", 34, sy); dot("Y2", 33, sy); dot("Y2", 35, sy);
      }
    engrave();
    return canvas;
  };
})();
return stained_glass_leaf_mono;
},
function(){
const bamboo_jaw_harp_mono = (() => {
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
  const tones = {K:[1.00,0],B0:[0.64,0],B1:[0.44,1],B2:[0.24,1],B3:[0.08,1],C0:[0.44,1],C1:[0.24,1],W:[0.00,0],A1:[0.24,2],A2:[0.08,2]};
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
      const pull = t < 5 ? t * 1.4 : t < 12 ? Math.sin((t - 5) * 1.8) * 1.5 : 0;
      const vib = (t >= 3 && t < 16) ? Math.sin(t * 2.5) * (1 - (t - 3) / 14) * 2.2 : 0;
      // Expanding blue sound ripple rings when plucked
      if (t >= 3 && t < 17) {
        const r = 4 + (t - 3) * 1.4;
        for (let a = 0; a < Math.PI * 2; a += 0.25) {
          dot(t % 2 ? "A1" : "A2", 34 + Math.cos(a) * r, 32 + Math.sin(a) * r * 0.7);
        }
      }
      // Slender carved green bamboo frame (outer borders with natural node ridges)
      for (let x = 11; x <= 56; x++) {
        const edge = Math.abs(x - 33.5) / 22.5;
        const hw = Math.round(6 - edge * edge * 2.5);
        for (let y = 32 - hw; y <= 32 + hw; y++) {
          // Hollow slit inside center where bamboo reed vibrates
          if (x >= 18 && x <= 48 && Math.abs(y - 32) <= 2) continue;
          let c = y < 30 ? "B3" : y < 33 ? "B2" : y < 36 ? "B1" : "B0";
          if (x === 23 || x === 43) c = "B0";
          dot(c, x, y);
        }
      }
      // Thin vibrating central bamboo tongue reed
      for (let x = 18; x <= 46; x++) {
        const u = (x - 18) / 28;
        const ry = 32 + vib * Math.sin(u * Math.PI);
        dot(vib !== 0 ? "W" : "B3", x, ry);
        dot("B2", x, ry + 1);
      }
      // Pull cord tied to left base end & dangling wooden bead
      const kx = Math.round(11 - pull * 0.7);
      line("C0", 12, 32, kx - 1, 46);
      line("C1", 11, 32, kx - 2, 46);
      disc("C0", kx - 1, 47, 3);
      disc("C1", kx - 1.5, 46.5, 2);
      dot("W", kx - 2, 46);
    engrave();
    return canvas;
  };
})();
return bamboo_jaw_harp_mono;
},
function(){
const natural_indigo_skein_mono = (() => {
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
  const tones = {K:[1.00,2],I0:[0.96,2],I1:[0.82,2],I2:[0.64,2],I3:[0.24,2],I4:[0.08,2],W:[0.00,2],T:[0.00,1],t:[0.24,1]};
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
      const gleam = 10 + (t / 24) * 48;
      // Vertically braided twisted indigo cotton yarn skein (long folded hanks, not bowtie)
      const cx = 33.5;
      // Two overlapping twisted rope strands spiralling down length of skein
      for (let i = 0; i <= 56; i++) {
        const u = i / 56;
        const y = 10 + u * 47;
        const env = Math.sin(u * Math.PI);
        const w = 6.5 + env * 3.5;
        for (const strand of [0, 1]) {
          const ph = u * Math.PI * 3 + strand * Math.PI;
          const x = cx + Math.sin(ph) * w;
          const depth = Math.cos(ph);
          const colBase = u < 0.28 ? 0 : u < 0.56 ? 1 : u < 0.8 ? 2 : 3;
          const shadeIdx = Math.min(4, Math.max(0, colBase + (depth > 0.2 ? 1 : 0)));
          const c = ["I0","I1","I2","I3","I4"][shadeIdx];
          for (let dx = -4; dx <= 4; dx++) {
            const px = x + dx;
            let cc = c;
            if (Math.abs(y - gleam) < 3.5 && depth > 0 && dx < 1) cc = shadeIdx >= 3 ? "W" : "I4";
            else if (dx > 2 || depth < -0.3) cc = ["I0","I0","I1","I2","I3"][shadeIdx];
            disc(cc, px, y, 2.5);
          }
          // Fine individual cotton thread twist marks
          if (i % 4 === 0 && depth > -0.1) dot("I0", x, y);
          if (i % 4 === 2 && depth > 0.2) dot("I4", x - 1, y);
        }
      }
      // Top & bottom looped ends of the skein hank
      oval("I0", cx, 12, 8, 4.5); oval("I1", cx, 11, 6, 3); oval("", cx, 11, 3, 1.5);
      oval("I2", cx, 56, 8, 4.5); oval("I3", cx, 56, 6, 3); oval("", cx, 56, 3, 1.5);
      // Cream tie string wrapped neatly near upper third
      rect("t", cx - 9, 25, 18, 4);
      rect("T", cx - 8, 25, 14, 2);
      dot("W", cx - 5, 25);
    engrave();
    return canvas;
  };
})();
return natural_indigo_skein_mono;
},
function(){
const ceramic_tea_scoop_mono = (() => {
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
  const tones = {K:[1.00,0],W0:[0.24,2],W1:[0.08,2],W2:[0.00,0],Wh:[0.00,0],G0:[0.82,0],G1:[0.64,0],G2:[0.24,0],G3:[0.08,1]};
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
      const glint = (t / 24);
      // Angled glossy white porcelain tea scoop (handle lower-right, curved boat bowl upper-left)
      line("W0", 36, 40, 56, 54, 6);
      line("W1", 36, 39, 55, 53, 5);
      line("W2", 36, 38, 54, 52, 2);
      // Rounded scoop boat dish
      oval("W0", 29, 32, 16, 11);
      oval("W1", 28.5, 31, 15.5, 10);
      oval("W2", 26.5, 29, 13, 8);
      // Inner curved hollow shadow cradling tea leaves
      oval("W0", 28, 30, 12, 7.2);
      oval("W1", 27.5, 29.5, 11, 6.2);
      // Vibrant piled green loose tea leaves inside scoop bowl
      for (let i = 0; i < 18; i++) {
        const lx = 20 + h2(i, 1) * 16;
        const ly = 25 + h2(i, 2) * 8;
        if (Math.hypot((lx - 28) / 10, (ly - 29) / 5.5) > 0.95) continue;
        oval(i % 3 === 0 ? "G0" : i % 3 === 1 ? "G1" : "G2", lx, ly, 2.5, 1.5);
        if (i % 4 === 0) dot("G3", lx - 1, ly - 0.5);
      }
      // Subtle sparkling sheen running along porcelain scoop edge & handle
      const ga = Math.PI * 0.65 + glint * Math.PI * 1.1;
      const sx = 28.5 + Math.cos(ga) * 14.5;
      const sy = 31 + Math.sin(ga) * 9.5;
      dot("Wh", sx, sy);
      if (t % 12 < 6) {
        dot("Wh", sx - 1, sy); dot("Wh", sx + 1, sy);
        dot("Wh", sx, sy - 1); dot("Wh", sx, sy + 1);
      }
      line("Wh", 41, 41, 49, 47);
    engrave();
    return canvas;
  };
})();
return ceramic_tea_scoop_mono;
},
function(){
const aurora_veil_wave_mono = (() => {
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
  const tones = {K:[1.00,2],G0:[0.64,2],G1:[0.44,2],G2:[0.08,2],G3:[0.00,2],P0:[0.82,2],P1:[0.64,2],P2:[0.24,2],P3:[0.08,2],W:[0.00,0]};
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
      // Sweeping vertical ribbon curtain of jade-green to soft violet aurora waves
      for (let x = 10; x <= 61; x++) {
        const u = (x - 10) / 51;
        const baseWave = 38 + Math.sin(u * Math.PI * 2.1 + ph) * 8 + Math.cos(u * Math.PI * 3.5 - ph) * 3;
        const h = 16 + Math.sin(u * Math.PI) * 12;
        const shimmer = Math.sin(x * 0.6 + ph * 2);
        for (let dy = 0; dy <= h; dy++) {
          const y = Math.round(baseWave - dy);
          if (y < 9 || y > 61) continue;
          const v = dy / h;
          if (shimmer < -0.45 && v > 0.65 && bayer[y & 3][x & 3] < 8) continue;
          let c;
          if (v < 0.14) c = "G3";
          else if (v < 0.34) c = "G2";
          else if (v < 0.56) c = u > 0.65 ? "G1" : "G1";
          else if (v < 0.78) c = "P1";
          else c = "P2";
          if (bayer[y & 3][x & 3] < 4 && v > 0.48 && v < 0.62) c = "P1";
          if (v < 0.08 && shimmer > 0.25) c = "W";
          dot(c, x, y);
        }
      }
      // Subtle floating starlight particles drifting upward through veil
      for (let i = 0; i < 6; i++) {
        const p = ((t + i * 5.3) % 32) / 32;
        const sx = 15 + i * 8 + Math.sin(ph + i) * 3;
        const sy = 56 - p * 40;
        if (sy < 11) continue;
        if (p > 0.3 && p < 0.65) {
          dot("W", sx, sy); dot("P3", sx - 1, sy); dot("P3", sx + 1, sy);
        } else dot("G3", sx, sy);
      }
    engrave();
    return canvas;
  };
})();
return aurora_veil_wave_mono;
},
function(){
const compact_electric_tug_mono = (() => {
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
  const tones = {K:[1.00,0],Y0:[0.44,1],Y1:[0.24,1],Y2:[0.08,1],Y3:[0.00,1],B0:[0.82,2],B1:[0.44,2],B2:[0.24,2],W:[0.00,0],S0:[0.82,2],S1:[0.64,2],S2:[0.24,2],G:[0.08,2]};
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
    const t = f % 16;
      const bounce = (t % 4 < 2) ? 0 : -1;
      const spin = t % 8;
      // Low bright-yellow port electric tug vehicle chassis facing right
      rect("S0", 12, 44 + bounce, 47, 5);
      rect("S1", 12, 44 + bounce, 45, 2);
      // Flat rear flatbed deck + towing hitch hook left
      rect("Y0", 14, 34 + bounce, 18, 10);
      rect("Y1", 14, 34 + bounce, 17, 9);
      rect("Y2", 14, 34 + bounce, 17, 2);
      rect("S1", 9, 43 + bounce, 5, 3);
      // Compact rounded cab front right
      poly("Y0", [[32,25 + bounce],[48,25 + bounce],[55,34 + bounce],[55,44 + bounce],[32,44 + bounce]]);
      poly("Y1", [[32,26 + bounce],[47,26 + bounce],[54,34 + bounce],[54,43 + bounce],[32,43 + bounce]]);
      poly("Y2", [[33,26 + bounce],[47,26 + bounce],[50,31 + bounce],[33,31 + bounce]]);
      // Front clear windshield glass
      poly("B0", [[35,29 + bounce],[46,29 + bounce],[51,35 + bounce],[35,35 + bounce]]);
      poly("G", [[36,30 + bounce],[45,30 + bounce],[49,34 + bounce],[36,34 + bounce]]);
      line("W", 37, 30 + bounce, 39, 34 + bounce);
      // Spinning blue roof beacon warning light pulsing rays
      rect("S1", 39, 22 + bounce, 5, 3);
      oval("B1", 41.5, 19 + bounce, 3.5, 3);
      dot(spin < 4 ? "W" : "B2", 40.5 + (spin < 4 ? 0 : 2), 18 + bounce);
      if (spin < 3 || (spin >= 4 && spin < 7)) {
        dot("B2", 34, 17 + bounce); dot("W", 49, 17 + bounce);
        dot("B2", 41.5, 12 + bounce);
      }
      // Front headlight glow
      disc("Y3", 55, 39 + bounce, 2.2);
      dot("W", 56, 39 + bounce);
      // Two sturdy black tires with rotating hub spokes
      for (const wx of [22, 46]) {
        disc("S0", wx, 50, 6.5);
        disc("S1", wx, 50, 3.5);
        const a = t * Math.PI / 4;
        dot("S2", wx + Math.cos(a) * 2, 50 + Math.sin(a) * 2);
        dot("S2", wx - Math.cos(a) * 2, 50 - Math.sin(a) * 2);
      }
    engrave();
    return canvas;
  };
})();
return compact_electric_tug_mono;
},
function(){
const stealth_eye_meter_mono = (() => {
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
  const tones = {K:[1.00,2],S0:[0.64,2],S1:[0.24,2],S2:[0.08,2],S3:[0.00,0],W:[0.00,0],B0:[0.82,2],B1:[0.44,2],B2:[0.08,2],B3:[0.00,2]};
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
      // Eye slowly blinks closed into stealth state, emits soft blue ring, reopens smoothly
      const close = t < 8 ? 0 : t < 14 ? (t - 8) / 6 : t < 24 ? 1 : (31 - t) / 7;
      const openH = Math.max(1.5, 13 * (1 - close));
      // Expanding stealth blue mist halo ring when hidden (bounded neatly inside canvas)
      if (close > 0.7) {
        const r = 14 + ((t - 12) % 12) * 0.9;
        for (let a = 0; a < Math.PI * 2; a += 0.24) {
          dot(t % 2 ? "B2" : "B3", 33.5 + Math.cos(a) * r, 34 + Math.sin(a) * r);
        }
      }
      // Silver eye emblem silhouette almond shape
      for (let x = 11; x <= 56; x++) {
        const u = (x - 33.5) / 22.5;
        if (Math.abs(u) > 1) continue;
        const arch = (1 - u * u) * openH;
        const top = Math.round(34 - arch);
        const bot = Math.round(34 + arch);
        for (let y = top; y <= bot; y++) {
          const d = Math.hypot(x - 33.5, y - 34);
          if (close > 0.85) { dot("S2", x, y); dot("S0", x, y + 1); }
          else if (d < 8.5) dot(d < 4 ? "K" : d < 6.8 ? "B1" : "B2", x, y);
          else dot(y < 32 ? "S3" : "S2", x, y);
        }
        // Metallic curved eyelid rim
        dot("S0", x, top - 1); dot("S2", x, top);
        dot("S0", x, bot + 1);
        if (close > 0.6) {
          if (x % 6 === 0 && x > 18 && x < 50) line("S0", x, bot, x + (x < 34 ? -2 : 2), bot + 4);
        }
      }
      // Glossy pupil highlight when partially/fully open
      if (close < 0.75) {
        dot("W", 31, 31); dot("W", 32, 31); dot("B3", 31, 32);
      }
      // Gentle stealth diagonal slash wisps right & left
      if (close > 0.5) {
        line("B3", 12, 23, 18, 20);
        line("B3", 50, 46, 56, 43);
      }
    engrave();
    return canvas;
  };
})();
return stealth_eye_meter_mono;
}
]);
