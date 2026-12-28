window.pixelBatch("6551-mono",[
function(){
const mini_popcorn_popper_mono = (() => {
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
  const tones = {K:[1.00,0],R0:[0.82,1],R1:[0.64,1],R2:[0.24,1],R3:[0.08,1],G0:[0.44,2],G1:[0.08,2],G2:[0.00,2],W:[0.00,0],P0:[0.08,1],P1:[0.00,1],P2:[0.00,0],Y:[0.08,1],S:[0.64,2],s:[0.24,2]};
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
      // Clear dome cover behind popping kernels
      for (let y = 13; y <= 38; y++) {
        for (let x = 18; x <= 51; x++) {
          const rx = (x - 34.5) / 16.5, ry = (y - 38) / 24;
          if (rx * rx + ry * ry <= 1) dot(rx < -0.3 ? "G2" : rx > 0.45 ? "G0" : "G1", x, y);
        }
      }
      // Bouncing white popcorn kernels inside dome
      const seeds = [[25,35,0],[31,32,5],[37,34,10],[43,35,14],[29,36,2],[39,36,7],[34,31,17]];
      seeds.forEach(([bx, by, lag], i) => {
        const p = ((t + lag) % 12) / 12;
        const hop = Math.sin(p * Math.PI) * (i % 2 ? 12 : 16);
        const py = by - hop;
        disc("P0", bx, py + 0.5, 2.8);
        disc("P1", bx - 0.5, py, 2.3);
        dot("P2", bx - 1, py - 1);
        dot("Y", bx + 0.5, py + 0.5);
      });
      // Translucent glass curved front specular sheen
      for (let a = Math.PI * 1.1; a <= Math.PI * 1.5; a += 0.08) {
        dot("W", 34.5 + Math.cos(a) * 13.5, 38 + Math.sin(a) * 20);
        dot("G2", 34.5 + Math.cos(a) * 12, 38 + Math.sin(a) * 18.5);
      }
      // Red top cap lid knob
      oval("R0", 34.5, 14, 7, 3);
      oval("R1", 34.5, 13.5, 6, 2.5);
      oval("R2", 33, 12.5, 3, 1.2);
      // Yellow front dispenser chute
      poly("R0", [[40,26],[53,31],[52,41],[40,38]]);
      poly("Y", [[41,28],[51,32],[51,39],[41,37]]);
      line("W", 42, 30, 49, 33);
      // Retro red rounded motor base body
      for (let y = 37; y <= 57; y++) {
        const q = (y - 37) / 20;
        const half = Math.round(16 + Math.sin(q * Math.PI * 0.65) * 3.5);
        for (let x = 34.5 - half; x <= 34.5 + half; x++) {
          const u = (x - 34.5) / half;
          let c = u < -0.4 ? "R2" : u < 0.35 ? "R1" : "R0";
          if (y < 40) c = u < 0.3 ? "R3" : "R1";
          if (y > 54) c = "R0";
          dot(c, x, y);
        }
      }
      // Chrome waist rim & dark rubber feet
      rect("s", 17, 37, 35, 2); rect("W", 18, 37, 15, 1);
      oval("V", 23, 58, 4, 2); oval("V", 46, 58, 4, 2);
      // Power switch plate & glowing indicator
      rect("V", 30, 45, 9, 6);
      rect(t % 10 < 5 ? "Y" : "R2", 32, 47, 5, 2);
    engrave();
    return canvas;
  };
})();
return mini_popcorn_popper_mono;
},
function(){
const wooden_clack_acrobat_mono = (() => {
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
  const tones = {K:[1.00,0],B0:[0.82,2],B1:[0.64,2],B2:[0.24,2],B3:[0.08,2],R0:[0.82,1],R1:[0.64,1],R2:[0.24,1],F1:[0.08,1],F2:[0.00,1],W:[0.00,1],G:[0.08,1]};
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
      const ph = (t / 24);
      // Two tall blue wooden ladder rails angled slightly in perspective
      rect("B0", 20, 10, 4, 50); rect("B1", 20, 10, 3, 50); rect("B2", 20, 10, 1, 50);
      rect("B0", 45, 10, 4, 50); rect("B1", 45, 10, 3, 50); rect("B2", 45, 10, 1, 50);
      // Five bright wooden rungs & bottom feet bar
      const rungs = [17, 26, 35, 44, 53];
      for (const ry of rungs) {
        rect("B0", 23, ry, 23, 3);
        rect("B2", 23, ry, 23, 2);
        rect("B3", 24, ry, 14, 1);
      }
      // Small yellow finial caps atop ladder rails
      disc("G", 22, 9, 2.2); disc("G", 47, 9, 2.2);
      // Red wooden tumbling acrobat figure flipping smoothly down rungs
      const seg = ph * 4;
      const stepIdx = Math.floor(seg);
      const u = seg - stepIdx;
      const ay = 16 + seg * 9 + Math.sin(u * Math.PI) * -4;
      const ax = 34.5 + (stepIdx % 2 === 0 ? Math.sin(u * Math.PI) * 3 : -Math.sin(u * Math.PI) * 3);
      const ang = u * Math.PI * 2;
      function rt(x, y) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        return [ax + x * ca - y * sa, ay + x * sa + y * ca];
      }
      // Acrobat limbs swinging out
      line("R0", ...rt(-5, 0), ...rt(-10, -5), 3);
      line("R2", ...rt(-5, 0), ...rt(-10, -5), 1);
      line("R0", ...rt(5, 0), ...rt(10, -5), 3);
      line("R2", ...rt(5, 0), ...rt(10, -5), 1);
      line("B0", ...rt(-3, 5), ...rt(-5, 11), 3);
      line("B0", ...rt(3, 5), ...rt(5, 11), 3);
      // Wooden red painted torso block
      poly("R1", [rt(-5,-4), rt(5,-4), rt(4,6), rt(-4,6)]);
      poly("R2", [rt(-5,-4), rt(1,-4), rt(0,5), rt(-4,5)]);
      dot("G", ...rt(0, 1));
      // Round smiling painted wooden head
      const [hx, hy] = rt(0, -8);
      disc("F1", hx, hy, 4.2); disc("F2", hx - 1, hy - 1, 2.4);
      dot("K", ...rt(-1.5, -8.5)); dot("K", ...rt(1.5, -8.5));
      dot("R0", ...rt(0, -6.5));
      // Crisp clack sparkle when passing each rung
      if (u < 0.25) {
        dot("W", 26, rungs[stepIdx] - 2);
        dot("G", 43, rungs[stepIdx] - 2);
      }
    engrave();
    return canvas;
  };
})();
return wooden_clack_acrobat_mono;
},
function(){
const leather_pen_loop_clip_mono = (() => {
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
  const tones = {K:[1.00,0],L0:[0.82,1],L1:[0.64,1],L2:[0.44,1],L3:[0.24,1],B0:[0.64,1],B1:[0.24,1],B2:[0.08,1],B3:[0.00,1],S0:[0.64,2],S1:[0.24,2],S2:[0.08,2],W:[0.00,0]};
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
      const sway = Math.sin(ph) * 0.08;
      // Top brass notebook clip clamp plate & hinged spring edge
      poly("B0", [[15,17],[46,17],[49,25],[13,25]]);
      poly("B1", [[16,18],[45,18],[48,24],[14,24]]);
      rect("B2", 16, 18, 28, 3);
      rect("B3", 17, 18, 15, 1);
      // Side clip rivets
      disc("B0", 20, 21, 1.5); dot("W", 19.5, 20.5);
      disc("B0", 42, 21, 1.5); dot("W", 41.5, 20.5);
      // Stitched brown leather backing patch hanging below clip
      rect("L0", 17, 25, 27, 22);
      rect("L1", 18, 25, 25, 20);
      rect("L2", 18, 25, 14, 18);
      // Saddle stitching dashes along leather perimeter
      for (let x = 20; x <= 40; x += 4) { dot("L3", x, 27); dot("L3", x, 43); }
      for (let y = 29; y <= 41; y += 4) { dot("L3", 20, y); dot("L3", 40, y); }
      // Slender silver ballpoint pen slipped inside leather loop swaying lightly
      const px = 46, py = 35;
      function rt(x, y) {
        const ca = Math.cos(sway), sa = Math.sin(sway);
        return [px + x * ca - y * sa, py + x * sa + y * ca];
      }
      // Back loop wrap behind pen
      oval("L0", 45, 35, 7, 6);
      // Silver pen barrel extending vertically above & below loop
      for (let s = -25; s <= 21; s++) {
        const hw = s > 15 ? 3 * (1 - (s - 15) / 7) : 3.2;
        if (hw < 0.5) continue;
        for (let w = -hw; w <= hw; w++) {
          let c = w < -1 ? "S2" : w < 1 ? "S1" : "S0";
          if (s > 16) c = "B1";
          if (s === -25 || s === -24) c = "B2";
          if (w < -1.5 && s % 3 !== 0 && s < 14) c = "W";
          dot(c, ...rt(w, s));
        }
      }
      // Pen pocket clip strip on side
      line("B2", ...rt(3.5, -22), ...rt(3.5, -7), 2);
      // Front brown leather strap loop hugging pen firmly
      for (let y = 30; y <= 40; y++) {
        for (let x = 39; x <= 51; x++) {
          dot(y < 33 ? "L3" : y < 38 ? "L2" : "L0", x, y);
        }
      }
      // Brass shine travelling across clip bar
      const gx = 17 + (t / 24) * 29;
      line("W", gx, 18, gx + 2, 23);
    engrave();
    return canvas;
  };
})();
return leather_pen_loop_clip_mono;
},
function(){
const wooden_shoe_rack_bench_mono = (() => {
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
  const tones = {K:[1.00,1],W0:[0.82,1],W1:[0.64,1],W2:[0.44,1],W3:[0.24,1],W4:[0.08,1],S:[0.82,1]};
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
      // Soft ground contact shadow
      poly("V", [[12,53],[58,53],[55,56],[15,56]]);
      // Back two wooden vertical legs
      rect("W0", 16, 28, 4, 24);
      rect("W0", 50, 28, 4, 24);
      // Upper slatted wooden shoe shelf (middle tier)
      for (let i = 0; i < 3; i++) {
        const y = 35 + i * 2;
        poly("W1", [[14 + i * 2, y], [54 - i * 2, y], [53 - i * 2, y + 2], [15 + i * 2, y + 2]]);
        line("W2", 15 + i * 2, y, 53 - i * 2, y);
      }
      // Lower slatted wooden shoe shelf (bottom tier)
      for (let i = 0; i < 3; i++) {
        const y = 45 + i * 2;
        poly("W1", [[14 + i * 2, y], [54 - i * 2, y], [53 - i * 2, y + 2], [15 + i * 2, y + 2]]);
        line("W3", 15 + i * 2, y, 53 - i * 2, y);
      }
      // Front thick wooden legs flanking shelves
      rect("W0", 12, 27, 5, 27); rect("W1", 12, 27, 3, 27); rect("W2", 12, 27, 1, 26);
      rect("W0", 53, 27, 5, 27); rect("W1", 53, 27, 3, 27); rect("W2", 53, 27, 1, 26);
      // Warm solid oak top bench seat slab (angled slightly for depth)
      poly("W3", [[9,22],[60,22],[58,29],[11,29]]);
      poly("W2", [[11,25],[58,25],[58,29],[11,29]]);
      // Top face with natural wood grain rings
      poly("W4", [[13,17],[56,17],[60,23],[9,23]]);
      for (let y = 18; y <= 22; y++) {
        const q = (y - 18) / 4;
        line("W3", 13 - q * 3, y, 56 + q * 3, y);
        if (y === 20) line("W2", 19, y, 42, y);
        if (y === 19) line("W2", 31, y, 51, y);
      }
      // Front thick bench edge bevel
      line("W0", 11, 29, 58, 29);
      line("W4", 10, 23, 59, 23);
      // Subtle gentle polish gleam sliding horizontally across oak bench top
      const gx = 12 + (t / 28) * 44;
      for (let y = 18; y <= 28; y++) {
        const tx = Math.round(gx + (y - 23) * 0.4);
        if (tx >= 11 && tx <= 57 && raw[y * V + tx]) dot("W4", tx, y);
      }
    engrave();
    return canvas;
  };
})();
return wooden_shoe_rack_bench_mono;
},
function(){
const electromagnet_nail_lift_mono = (() => {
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
  const tones = {K:[1.00,0],I0:[0.82,2],I1:[0.44,2],I2:[0.24,2],C0:[0.82,2],C1:[0.64,2],C2:[0.24,2],C3:[0.08,2],R:[0.44,1],Bk:[0.82,0],S0:[0.64,2],S1:[0.24,2],S2:[0.00,0],W:[0.00,0],Y:[0.08,1]};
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
  function nail(x, y, ang) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        function tr(px, py) { return [x + px * ca - py * sa, y + px * sa + py * ca]; }
        line("S0", ...tr(0, 0), ...tr(0, 10), 2);
        line("S2", ...tr(-0.5, 0), ...tr(-0.5, 9), 1);
        line("S1", ...tr(-2.5, 0), ...tr(2.5, 0), 2);
        dot("W", ...tr(-1, 0));
      }
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const on = t < 16;
      const lift = t < 4 ? t * 2.5 : t < 14 ? 10 : t < 18 ? (18 - t) * 2.5 : 0;
      // Red & black power wires extending from top of coil
      line("R", 29, 13, 18, 9, 2);
      line("Bk", 39, 13, 50, 9, 2);
      // Heavy iron core rod descending straight through electromagnet
      rect("I0", 29, 11, 11, 31);
      rect("I1", 30, 11, 6, 31);
      rect("I2", 31, 11, 2, 30);
      // Wound blue copper-enamel coil spool around core
      rect("I0", 20, 14, 29, 4); rect("I2", 21, 14, 15, 2);
      rect("I0", 20, 34, 29, 4); rect("I2", 21, 34, 15, 2);
      for (let y = 18; y <= 33; y += 3) {
        rect("C0", 21, y, 27, 3);
        rect("C1", 21, y, 24, 2);
        rect("C2", 22, y, 14, 1);
        if (on && (y + t) % 6 < 3) dot("C3", 25, y);
      }
      // Subtle cyan magnetic field arcs pulsing when energized
      if (on) {
        const pulse = (t % 8) < 4 ? 1 : 0;
        for (let a = 0.2; a <= Math.PI - 0.2; a += 0.25) {
          dot(pulse ? "C3" : "C2", 34.5 + Math.cos(a) * 14, 42 + Math.sin(a) * 6);
          if (pulse) dot("Y", 34.5 + Math.cos(a) * 19, 43 + Math.sin(a) * 8);
        }
      }
      // Three small silver nails snapping up to bottom iron pole & dropping back clearly
      const nLift = t < 5 ? 0 : t < 15 ? 9 : t < 19 ? (19 - t) * 2.2 : 0;
      const base = 51 - Math.round(nLift);
      nail(24, base + (nLift > 4 ? 1 : 2), nLift > 4 ? -0.35 : -0.5);
      nail(34.5, base, 0);
      nail(45, base + (nLift > 4 ? 1 : 2), nLift > 4 ? 0.35 : 0.5);
      // Impact spark ticks right as nails snap to magnet
      if (t >= 5 && t <= 9) {
        dot("W", 27, 42); dot("Y", 34, 43); dot("W", 42, 42);
      }
    engrave();
    return canvas;
  };
})();
return electromagnet_nail_lift_mono;
},
function(){
const pocket_voice_changer_mono = (() => {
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
  const tones = {K:[1.00,2],C0:[0.64,2],C1:[0.44,2],C2:[0.08,2],C3:[0.00,2],R0:[0.82,1],R1:[0.44,1],R2:[0.24,1],S0:[0.64,2],S1:[0.24,2],S2:[0.08,2],W:[0.00,0],Y:[0.08,1]};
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
      const activeBtn = Math.floor(t / 8) % 3;
      // Glowing sound waveform arcs radiating upward from microphone grille
      for (let w = 0; w < 2; w++) {
        const rad = 11 + ((t + w * 12) % 24) * 0.55;
        if (rad > 22) continue;
        for (let a = -0.9; a <= 0.9; a += 0.14) {
          const sx = 34 + Math.sin(a) * rad;
          const sy = 20 - Math.cos(a) * rad * 0.6;
          dot(w === 0 ? "Y" : "C3", sx, sy);
        }
      }
      // Pocket handheld cyan microphone body
      poly("C0", [[23,28],[45,28],[42,57],[26,57]]);
      poly("C1", [[23,28],[43,28],[40,56],[26,56]]);
      poly("C2", [[24,29],[32,29],[31,55],[26,55]]);
      // Rounded bottom speaker tail cap
      oval("C0", 34, 57, 8, 3);
      oval("C1", 33, 56, 7, 2.5);
      // Silver rounded microphone mesh grille head
      oval("S0", 34, 21, 11.5, 9.5);
      oval("S1", 33.5, 20.5, 10.5, 8.5);
      oval("S2", 31, 18, 6.5, 5);
      // Grille cross-mesh texture dots
      for (let y = 14; y <= 26; y += 3) {
        for (let x = 25; x <= 42; x += 3) {
          if (Math.hypot((x - 34) / 9, (y - 21) / 7) < 0.92) dot("S0", x, y);
        }
      }
      // Chrome collar ring
      rect("S2", 22, 27, 24, 3); rect("W", 23, 27, 10, 1);
      // Three round red voice-effect buttons lighting sequentially
      const bys = [35, 43, 51];
      bys.forEach((by, i) => {
        const lit = i === activeBtn;
        disc("R0", 34, by, 3.6);
        disc(lit ? "R2" : "R1", 34, by - 0.3, 2.8);
        if (lit) {
          dot("W", 33, by - 1);
          dot("Y", 28, by); dot("Y", 40, by);
        } else dot("R2", 33, by - 1);
      });
    engrave();
    return canvas;
  };
})();
return pocket_voice_changer_mono;
},
function(){
const park_birdhouse_post_mono = (() => {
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
  const tones = {K:[1.00,0],P0:[0.82,1],P1:[0.64,1],P2:[0.44,1],H0:[0.24,1],H1:[0.08,1],H2:[0.00,1],R0:[0.24,2],R1:[0.08,2],R2:[0.00,0],W:[0.00,0],Y0:[0.24,1],Y1:[0.08,1],Y2:[0.00,1],O:[0.24,1],G:[0.44,0],g:[0.24,1]};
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
      // Bird pops out cleanly from circular hole, looks around, retreats
      const peek = t < 6 ? t / 5 : t < 18 ? 1 : t < 24 ? (23 - t) / 5 : 0;
      // Wooden park post with base grass tuft
      rect("P0", 33, 38, 6, 24);
      rect("P1", 33, 38, 4, 24);
      rect("P2", 33, 38, 2, 23);
      oval("G", 36, 61, 10, 3);
      line("g", 28, 60, 26, 56); line("g", 44, 60, 46, 57);
      // Cream wooden birdhouse body
      rect("H0", 23, 22, 26, 17);
      rect("H1", 23, 22, 21, 17);
      rect("H2", 24, 23, 10, 15);
      // Horizontal siding lines
      for (let y = 26; y <= 37; y += 4) line("H0", 23, y, 48, y);
      // Small wooden base trim platform under box
      rect("P0", 21, 38, 30, 3); rect("P2", 22, 38, 28, 1);
      // Round doorway hole
      disc("K", 36, 30, 5.2);
      // Tiny yellow songbird peeking out of hole
      if (peek > 0.12) {
        const by = Math.round(32 - peek * 4.5);
        const turn = (t >= 10 && t < 14) ? 1 : -1;
        disc("Y0", 36, by + 1, 3.8);
        disc("Y1", 35.5, by, 3.5);
        dot("Y2", 34.5, by - 1.5);
        // Cute tiny eye & orange beak
        dot("K", 36 + turn * 1.5, by - 0.5);
        dot("O", 36 + turn * 3.8, by + 0.5);
      }
      // Small wooden perch peg below hole
      rect("P1", 34, 35, 4, 2);
      // Cute rounded white shingled dome roof
      oval("R0", 36, 22, 16, 12);
      oval("R1", 35.5, 21, 15, 11);
      oval("R2", 31, 17, 9, 5);
      rect("R0", 20, 21, 32, 3);
      rect("R2", 21, 21, 24, 1);
      dot("W", 28, 14);
      // Top finial knob on white roof
      disc("R0", 36, 9, 2.5); dot("W", 35.5, 8.5);
      // Musical chirp note drifting up when bird peeks happily
      if (t >= 9 && t <= 17) {
        const dy = t - 9;
        dot("O", 44 + Math.sin(dy) * 1.5, 22 - dy * 1.4);
        dot("Y1", 45 + Math.sin(dy) * 1.5, 21 - dy * 1.4);
      }
    engrave();
    return canvas;
  };
})();
return park_birdhouse_post_mono;
},
function(){
const sunset_pier_lanterns_mono = (() => {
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
  const tones = {K:[1.00,0],S0:[0.82,0],S1:[0.64,1],S2:[0.44,1],S3:[0.08,1],S4:[0.00,1],W:[0.00,1],O0:[0.96,0],O1:[0.82,0],O2:[0.44,1],O3:[0.08,1],P0:[0.96,0],P1:[0.82,1],P2:[0.64,1],L0:[0.24,1],L1:[0.00,1],F:[0.96,0]};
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
    const t = f % 30;
      const ph = t * Math.PI / 15;
      // Sunset sky gradient in rounded card
      for (let y = 7; y <= 38; y++) {
        for (let x = 7; x <= 64; x++) {
          if (!inCard(x, y)) continue;
          const v = (y - 7) / 31;
          let c = v < 0.25 ? "S0" : v < 0.5 ? "S1" : v < 0.78 ? "S2" : "S3";
          if (bayer[y & 3][x & 3] < 4 && Math.abs(v - 0.5) < 0.08) c = "S2";
          dot(c, x, y);
        }
      }
      // Setting warm sun resting on horizon
      disc("S4", 36, 36, 8); disc("W", 36, 36, 5);
      // Shimmering sunset sea below horizon
      for (let y = 39; y <= 64; y++) {
        for (let x = 7; x <= 64; x++) {
          if (!inCard(x, y)) continue;
          const v = (y - 39) / 25;
          let c = v < 0.35 ? "O2" : v < 0.7 ? "O1" : "O0";
          // Golden rippling sun path reflecting across water
          const half = 6 + v * 12;
          const wave = Math.sin(y * 0.8 + ph * 2) * 2.5;
          if (Math.abs(x - 36 + wave) < half * 0.65 && (y + Math.floor(t / 3)) % 3 === 0) c = v < 0.45 ? "L1" : "O3";
          dot(c, x, y);
        }
      }
      // Wooden pier planks receding toward sunset horizon
      poly("P0", [[14,64],[31,38],[41,38],[58,64]]);
      poly("P1", [[17,64],[32,39],[40,39],[55,64]]);
      for (let y = 41; y <= 62; y += 3) {
        const w = 4 + (y - 38) * 0.62;
        line("P2", 36 - w, y, 36 + w, y);
      }
      // Pier lantern posts & glowing warm lanterns on both sides
      const posts = [[21,54,4],[30,43,2.5],[51,54,4],[42,43,2.5]];
      posts.forEach(([px, py, r], i) => {
        const flicker = Math.sin(ph * 2 + i * 1.4) > -0.2;
        rect("P0", px - 1, py - 9, 2, 12);
        // Warm glow halo
        disc("L0", px, py - 10, r + (flicker ? 1.5 : 0.4));
        disc(flicker ? "W" : "L1", px, py - 10, Math.max(1, r - 1.5));
        // Lantern frame cap
        dot("P0", px, py - 13);
      });
      // Outer crisp inner rim
      for (let y = 7; y <= 64; y++) {
        for (let x = 7; x <= 64; x++) {
          if (inCard(x, y) && (!inCard(x - 1, y) || !inCard(x + 1, y) || !inCard(x, y - 1) || !inCard(x, y + 1))) {
            dot(y < 38 ? "S0" : "F", x, y);
          }
        }
      }
    engrave();
    return canvas;
  };
})();
return sunset_pier_lanterns_mono;
},
function(){
const stepped_basalt_ledge_mono = (() => {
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
  const tones = {K:[1.00,0],B0:[0.82,0],B1:[0.82,2],B2:[0.64,2],B3:[0.24,2],B4:[0.08,2],M0:[0.24,2],M1:[0.08,2],M2:[0.00,2]};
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
  function hexCol(cx, topY, botY, hw, shade) {
        const hh = Math.round(hw * 0.45);
        // Front 3 hexagonal prism vertical faces
        poly("B0", [[cx - hw, topY + hh], [cx - hw * 0.45, topY + hh * 2], [cx - hw * 0.45, botY], [cx - hw, botY - hh * 0.5]]);
        poly(shade ? "B1" : "B2", [[cx - hw * 0.45, topY + hh * 2], [cx + hw * 0.45, topY + hh * 2], [cx + hw * 0.45, botY], [cx - hw * 0.45, botY]]);
        poly("B0", [[cx + hw * 0.45, topY + hh * 2], [cx + hw, topY + hh], [cx + hw, botY - hh * 0.5], [cx + hw * 0.45, botY]]);
        // Sharp top hexagonal facet
        poly("B3", [
          [cx - hw, topY + hh], [cx - hw * 0.45, topY], [cx + hw * 0.45, topY],
          [cx + hw, topY + hh], [cx + hw * 0.45, topY + hh * 2], [cx - hw * 0.45, topY + hh * 2]
        ]);
        line("B4", cx - hw * 0.45, topY, cx + hw * 0.45, topY);
        line("B4", cx - hw, topY + hh, cx - hw * 0.45, topY);
        line("B2", cx - hw * 0.45, topY + hh * 2, cx - hw * 0.45, botY);
        line("B0", cx + hw * 0.45, topY + hh * 2, cx + hw * 0.45, botY);
      }
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 28;
      const ph = t * Math.PI / 14;
      // Back tall hexagonal basalt columns stepping upward left -> right
      hexCol(23, 21, 51, 8, false);
      hexCol(36, 15, 53, 9, true);
      hexCol(49, 25, 51, 8, false);
      // Drifting pale cyan mist layer threading between columns
      for (let x = 9; x <= 60; x++) {
        const my = Math.round(44 + Math.sin(x * 0.25 - ph * 1.5) * 2.2);
        if ((x + t) % 5 < 3) { dot("M0", x, my); dot("M1", x, my - 1); }
      }
      // Front stepped hexagonal basalt ledges
      hexCol(17, 36, 56, 7.5, true);
      hexCol(30, 30, 58, 8.5, false);
      hexCol(43, 34, 57, 8, true);
      hexCol(53, 41, 55, 6.5, false);
      // Foreground mist wisps drifting gently right
      for (let i = 0; i < 3; i++) {
        const mx = 10 + ((t * 2 + i * 18) % 48);
        const my = 49 + (i % 2) * 3;
        line("M1", mx, my, mx + 6, my);
        line("M2", mx + 2, my - 1, mx + 4, my - 1);
      }
    engrave();
    return canvas;
  };
})();
return stepped_basalt_ledge_mono;
},
function(){
const embroidered_velvet_vest_mono = (() => {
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
  const tones = {K:[1.00,2],N0:[0.96,2],N1:[0.82,2],N2:[0.64,2],N3:[0.44,2],G0:[0.44,1],G1:[0.24,1],G2:[0.00,1],W:[0.00,1],L:[0.82,2]};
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
      const sway = Math.sin(t * Math.PI / 12) * 1.2;
      // Rich deep-navy velvet vest body with pointed bottom hem
      const hem = Math.round(sway);
      poly("N0", [[21,13],[29,13],[35,28],[41,13],[49,13],[53,27],[48,36],[48 + hem,53],[35 + hem,60],[22 + hem,53],[22,36],[17,27]]);
      poly("N1", [[22,14],[28,14],[35,29],[42,14],[47,14],[51,27],[46,35],[46 + hem,52],[35 + hem,58],[24 + hem,52],[24,35],[19,27]]);
      // Soft velvet sheen along left torso
      poly("N2", [[22,14],[28,14],[34,30],[33,55],[24 + hem,51],[24,35],[19,27]]);
      // Center button seam & collar trim
      line("N0", 35, 29, 35 + hem, 59, 1);
      line("G1", 28, 13, 35, 29, 2);
      line("G1", 42, 13, 35, 29, 2);
      // Golden arabesque scroll embroidery on both front panels
      for (const side of [-1, 1]) {
        const bx = 35 + side * 8;
        dot("G1", bx, 35); dot("G2", bx + side, 34);
        line("G1", bx, 36, bx + side * 3, 40);
        line("G1", bx + side * 3, 40, bx, 45);
        dot("G2", bx + side * 4, 42);
        line("G1", bx + side * 2, 48 + hem * 0.5, bx - side * 2, 51 + hem * 0.5);
        // Side hem gold trim border
        line("G0", 35 + hem, 58, 35 + side * 12 + hem, 52);
      }
      // Four small gleaming gold buttons down front
      const btns = [33, 39, 45, 51];
      const glint = Math.floor(t / 6) % 4;
      btns.forEach((by, i) => {
        const bx = 35 + Math.round(hem * (i / 4));
        disc("G0", bx, by, 2);
        disc(i === glint ? "W" : "G2", bx - 0.3, by - 0.3, 1.2);
      });
      // Soft moving shoulder highlight
      line("N3", 23, 15, 27, 15);
    engrave();
    return canvas;
  };
})();
return embroidered_velvet_vest_mono;
}
]);
