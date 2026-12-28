window.pixelBatch("6531-16bit",[
function(){
const tin_drummer_bear_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#221824",B0:"#6e3b24",B1:"#9f5a36",B2:"#cf8250",B3:"#ebaf7a",R0:"#8c1e24",R1:"#cc2f33",R2:"#f25f52",U0:"#1e3d6b",U1:"#3162a3",U2:"#5b92d6",G0:"#a8781f",G1:"#f0c143",G2:"#fff09c",W:"#faf7f0",S:"#b3bcc9",D:"#667285"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 16;
      const hitL = t < 8 ? (t < 2 ? 1 : t < 4 ? 0 : 0.4) : 0;
      const hitR = t >= 8 ? (t < 10 ? 1 : t < 12 ? 0 : 0.4) : 0;
      const bob = (t === 1 || t === 9) ? 1 : 0;
      // Wind-up brass key protruding from left side
      rect("G0", 14, 37 + bob, 6, 2);
      oval("G1", 13, 34 + bob, 3, 3.5);
      oval("G1", 13, 41 + bob, 3, 3.5);
      dot("G2", 12, 33 + bob); dot("G2", 12, 40 + bob);
      // Tin legs & shiny metal shoes
      rect("U0", 27, 50, 7, 9); rect("U1", 28, 50, 4, 8);
      rect("U0", 38, 50, 7, 9); rect("U1", 39, 50, 4, 8);
      oval("R0", 29, 60, 5, 3); oval("R1", 29, 59, 4, 2); dot("W", 27, 58);
      oval("R0", 43, 60, 5, 3); oval("R1", 43, 59, 4, 2); dot("W", 41, 58);
      // Torso with red tin vest & brass buttons
      oval("R0", 36, 40 + bob, 13, 12);
      oval("R1", 35, 39 + bob, 11, 11);
      oval("R2", 31, 35 + bob, 5, 5);
      dot("G1", 36, 35 + bob); dot("G1", 36, 39 + bob);
      // Round bear ears
      disc("B0", 24, 15 + bob, 5); disc("B2", 24, 15 + bob, 3.5); disc("B3", 24, 16 + bob, 2);
      disc("B0", 48, 15 + bob, 5); disc("B2", 48, 15 + bob, 3.5); disc("B3", 48, 16 + bob, 2);
      // Retro bear head
      oval("B0", 36, 23 + bob, 13, 11);
      oval("B1", 36, 22 + bob, 12, 10);
      oval("B2", 34, 20 + bob, 9, 7);
      // Snout, nose, rosy tin cheeks, eyes
      oval("B3", 36, 26 + bob, 6, 4.5);
      oval("K", 36, 24 + bob, 2.5, 1.5); dot("W", 35, 24 + bob);
      line("K", 36, 26 + bob, 36, 28 + bob);
      line("K", 34, 28 + bob, 38, 28 + bob);
      disc("K", 30, 21 + bob, 1.5); dot("W", 29, 20 + bob);
      disc("K", 42, 21 + bob, 1.5); dot("W", 41, 20 + bob);
      oval("R2", 26, 24 + bob, 2, 1.3); oval("R2", 46, 24 + bob, 2, 1.3);
      // Rivet detail on tin forehead
      dot("S", 36, 15 + bob); dot("W", 35, 15 + bob);
      // Chest red & white striped parade drum
      for (let y = 40; y <= 51; y++) {
        for (let x = 25; x <= 47; x++) {
          const d = (x - 25) % 6;
          let c = d < 3 ? (x > 40 ? "R0" : "R1") : (x > 40 ? "S" : "W");
          if (y === 40 || y === 51) c = "G1";
          if (y === 41 || y === 50) c = "G0";
          // Zigzag cords
          if ((x - 25 + y) % 8 === 0) c = "G2";
          dot(c, x, y);
        }
      }
      oval("G1", 36, 40, 11.5, 3.5);
      oval("W", 36, 39.5, 9.5, 2.5);
      oval("S", 36, 39.5, 7, 1.6);
      // Left arm & drumstick
      const ly = Math.round(31 + hitL * 8);
      line("R1", 24, 34 + bob, 19, ly, 4);
      line("B2", 19, ly, 21, ly);
      line("G0", 19, ly, 31, Math.round(32 + hitL * 7), 2);
      disc("W", 31, Math.round(32 + hitL * 7), 2);
      // Right arm & drumstick
      const ry = Math.round(31 + hitR * 8);
      line("R0", 48, 34 + bob, 53, ry, 4);
      line("B1", 53, ry, 51, ry);
      line("G0", 53, ry, 41, Math.round(32 + hitR * 7), 2);
      disc("W", 41, Math.round(32 + hitR * 7), 2);
      // Crisp beat impact sparkles
      if (t === 1 || t === 2) {
        dot("G2", 31, 35); dot("W", 29, 34); dot("G1", 33, 33);
      }
      if (t === 9 || t === 10) {
        dot("G2", 41, 35); dot("W", 43, 34); dot("G1", 39, 33);
      }
    
    flush("K");
    return canvas;
  };
})();
return tin_drummer_bear_16bit;
},
function(){
const bouldering_crash_pad_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 70;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#1d2030",B0:"#183f7a",B1:"#2868c7",B2:"#4d94f0",B3:"#99c9ff",O0:"#9e3d14",O1:"#e0621e",O2:"#ff8f3d",O3:"#ffc78a",S:"#384052",s:"#68728a",G:"#cfd6e0",W:"#ffffff",C:"#e8edf5"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const bounce = t < 8 ? Math.sin(t * Math.PI / 8) * 3.5 : Math.sin((t - 8) * Math.PI / 16) * 0.8;
      const dip = Math.round(bounce);
      // Soft contact shadow underneath crash pad
      poly("S", [[12,48],[35,58],[58,47],[55,50],[35,60],[15,51]]);
      // Left blue half front vertical slab thickness
      for (let x = 11; x <= 34; x++) {
        const u = (x - 11) / 23;
        const top = Math.round(34 + u * 11 + dip * u);
        const bot = Math.round(45 + u * 11);
        for (let y = top; y <= bot; y++) {
          dot(y === top ? "B2" : y < bot - 2 ? "B1" : "B0", x, y);
        }
      }
      // Right orange half front vertical slab thickness
      for (let x = 35; x <= 58; x++) {
        const u = (x - 35) / 23;
        const top = Math.round(45 - u * 11 + dip * (1 - u));
        const bot = Math.round(56 - u * 11);
        for (let y = top; y <= bot; y++) {
          dot(y === top ? "O2" : y < bot - 2 ? "O1" : "O0", x, y);
        }
      }
      // Top cushioned surface (split left blue / right orange with press dip at center fold)
      for (let x = 11; x <= 58; x++) {
        for (let y = 17; y <= 48; y++) {
          // Diamond skewed crash pad top
          const p = (x - 34.5) / 24;
          const q = (y - 31.5) / 13.5;
          if (Math.abs(p) + Math.abs(q) > 1.02) continue;
          const midDist = Math.abs(x - 34.5);
          const py = Math.round(y + dip * Math.max(0, 1 - midDist / 14));
          if (x < 34) {
            let c = "B2";
            if (p + q < -0.5) c = "B3";
            else if (midDist < 4) c = "B1";
            if (Math.hypot(x - 24, y - 30) < 4) c = bayer[y & 3][x & 3] < 6 ? "B3" : "B2";
            dot(c, x, py);
          } else if (x > 35) {
            let c = "O2";
            if (p - q < -0.2 && y < 29) c = "O3";
            else if (midDist < 4) c = "O1";
            if (Math.hypot(x - 45, y - 32) < 4) c = bayer[y & 3][x & 3] < 6 ? "O3" : "O2";
            dot(c, x, py);
          } else {
            dot("S", x, py);
          }
        }
      }
      // Center seam crease & black closure buckle straps on front
      line("S", 34, 45 + dip, 34, 56);
      line("s", 35, 45 + dip, 35, 56);
      for (const sx of [24, 45]) {
        const sy = sx < 35 ? Math.round(41 + dip * 0.5) : Math.round(42 + dip * 0.5);
        rect("S", sx - 2, sy, 5, 9);
        rect("G", sx - 1, sy + 3, 3, 2);
        dot("W", sx - 1, sy + 3);
      }
      // Carry handle strap on left front edge
      rect("S", 14, 40, 2, 5);
      rect("S", 19, 43, 2, 5);
      line("s", 14, 44, 20, 47);
      // White chalk puff clouds bursting softly when pressed
      const chalks = [[29,26,-0.7,-1],[35,24,0,-1.3],[41,27,0.8,-0.9],[33,29,-0.3,-0.8],[38,25,0.4,-1.1]];
      if (t >= 1 && t <= 16) {
        const a = (t - 1) / 15;
        chalks.forEach(([cx, cy, vx, vy], i) => {
          const px = cx + vx * a * 11;
          const py = cy + vy * a * 11 + a * a * 4;
          if (a < 0.5) disc("W", px, py, i === 1 ? 2 : 1.4);
          else if (a < 0.85) dot("C", px, py);
        });
      }
      // Small white chalk dusting smudge left on landing center
      for (let i = -3; i <= 3; i++) {
        if (bayer[3][i + 4] < 8) dot("C", 34 + i, 31 + dip);
      }
    
    flush("K");
    return canvas;
  };
})();
return bouldering_crash_pad_16bit;
},
function(){
const woven_straw_star_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 70;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#382319",S0:"#9c6c25",S1:"#cf9a38",S2:"#f0c85d",S3:"#ffeb99",W:"#fffbe0",R0:"#8f1f24",R1:"#d63532",R2:"#ff6d5c"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 32;
      const ang = Math.sin(t * Math.PI / 16) * 0.22;
      const cx = 34.5, cy = 35;
      function rot(x, y) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        return [cx + x * ca - y * sa, cy + x * sa + y * ca];
      }
      // Eight-point woven Nordic straw star rays (4 main + 4 diagonal)
      const rays = [
        [0, -25, 1], [25, 0, 1], [0, 25, 1], [-25, 0, 1],
        [19, -19, 0], [19, 19, 0], [-19, 19, 0], [-19, -19, 0]
      ];
      // Back hanging red thread loop
      const [lx, ly] = rot(0, -29);
      line("R1", cx, cy - 22, lx, ly);
      oval("R0", lx, ly + 2, 2.5, 3);
      // Draw diagonal rays behind main rays
      for (const [rx, ry, main] of rays) {
        if (main) continue;
        const len = Math.hypot(rx, ry);
        const nx = -ry / len, ny = rx / len;
        const p0 = rot(nx * 3.5, ny * 3.5);
        const p1 = rot(rx, ry);
        const p2 = rot(-nx * 3.5, -ny * 3.5);
        poly("S1", [p0, p1, p2]);
        poly("S0", [rot(0,0), p1, p2]);
        line("S2", ...rot(0, 0), ...rot(rx * 0.85, ry * 0.85));
        // Red thread tie near tip
        const ta = rot(rx * 0.68 + nx * 2, ry * 0.68 + ny * 2);
        const tb = rot(rx * 0.68 - nx * 2, ry * 0.68 - ny * 2);
        line("R1", ta[0], ta[1], tb[0], tb[1], 2);
      }
      // Woven outer diamond ring of golden straw strips
      for (let i = 0; i < 4; i++) {
        const a0 = i * Math.PI / 2, a1 = (i + 1) * Math.PI / 2;
        const p0 = rot(Math.cos(a0) * 14, Math.sin(a0) * 14);
        const p1 = rot(Math.cos(a1) * 14, Math.sin(a1) * 14);
        line("S0", p0[0], p0[1], p1[0], p1[1], 4);
        line("S2", p0[0], p0[1], p1[0], p1[1], 2);
      }
      // Main 4 tall straw rays on top
      for (const [rx, ry, main] of rays) {
        if (!main) continue;
        const len = Math.hypot(rx, ry);
        const nx = -ry / len, ny = rx / len;
        const p0 = rot(nx * 4.5, ny * 4.5);
        const p1 = rot(rx, ry);
        const p2 = rot(-nx * 4.5, -ny * 4.5);
        poly("S2", [p0, p1, p2]);
        poly("S1", [rot(0,0), p1, p2]);
        line("S3", ...rot(0, 0), ...rot(rx * 0.9, ry * 0.9));
        if (rx < 0 || ry < 0) dot("W", ...rot(rx * 0.55, ry * 0.55));
        // Red thread wrapping bands
        const t1a = rot(rx * 0.62 + nx * 2.5, ry * 0.62 + ny * 2.5);
        const t1b = rot(rx * 0.62 - nx * 2.5, ry * 0.62 - ny * 2.5);
        line("R1", t1a[0], t1a[1], t1b[0], t1b[1], 2);
        dot("R2", t1a[0], t1a[1]);
      }
      // Woven red-tied center rosette
      oval("S0", cx, cy, 8, 8);
      oval("S2", cx, cy, 7, 7);
      oval("S3", cx - 1, cy - 1, 4, 4);
      line("R0", ...rot(-5, -5), ...rot(5, 5), 2);
      line("R1", ...rot(5, -5), ...rot(-5, 5), 2);
      disc("R1", cx, cy, 2.5);
      dot("R2", cx - 1, cy - 1);
      // Warm rotating highlight twinkle on straw tips
      const spIdx = Math.floor(t / 4) % 8;
      const [sx, sy] = rot(rays[spIdx][0] * 0.85, rays[spIdx][1] * 0.85);
      dot("W", sx, sy); dot("S3", sx - 1, sy); dot("S3", sx + 1, sy);
    
    flush("K");
    return canvas;
  };
})();
return woven_straw_star_16bit;
},
function(){
const ceramic_udu_shaker_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 68;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#2b1817",C0:"#5e281d",C1:"#91412a",C2:"#bd5e3c",C3:"#df865e",C4:"#f2ba96",P:"#f2e1c4",p:"#cbb08c",H:"#241313",O1:"#ff952e",O2:"#ffc74d",W:"#fff6d1"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 20;
      const rock = Math.sin(t * Math.PI / 10) * 0.22;
      const cx = 33.5, cy = 38;
      function rt(x, y) {
        const ca = Math.cos(rock), sa = Math.sin(rock);
        return [cx + x * ca - y * sa, cy + x * sa + y * ca];
      }
      // Round terracotta udu body
      for (let y = -19; y <= 18; y++) {
        for (let x = -19; x <= 19; x++) {
          const r = Math.hypot(x / 18, y / 17);
          if (r > 1) continue;
          const [px, py] = rt(x, y);
          let c;
          const light = -x * 0.04 - y * 0.04;
          if (light > 0.55) c = "C4";
          else if (light > 0.15) c = "C3";
          else if (light > -0.25) c = "C2";
          else if (light > -0.65) c = "C1";
          else c = "C0";
          // Painted white cream geometric band & chevron motifs around belly
          if (y >= 1 && y <= 8 && Math.abs(x) < 17) {
            if (y === 1 || y === 8) c = light > -0.2 ? "P" : "p";
            else if (Math.abs((x + 24) % 8 - 4) === Math.abs(y - 4.5) || Math.abs((x + 24) % 8 - 4) === 0 && y === 4) {
              c = light > -0.2 ? "P" : "p";
            }
          }
          // Dotted lower ring
          if (y === 11 && Math.abs(x) % 4 === 0 && Math.abs(x) < 14) c = "p";
          dot(c, px, py);
        }
      }
      // Flared ceramic top neck & opening
      for (let y = -25; y <= -16; y++) {
        const w = y < -22 ? 8 : 6;
        for (let x = -w; x <= w; x++) {
          const [px, py] = rt(x, y);
          dot(x < -2 ? "C3" : x < 3 ? "C2" : "C0", px, py);
        }
      }
      const [mx, my] = rt(0, -25);
      oval("C0", mx, my, 8, 2.6);
      oval("H", mx, my, 5.5, 1.4);
      // Side round finger port hole on right face
      const [hx, hy] = rt(9, -6);
      oval("C0", hx, hy, 4.5, 5);
      oval("H", hx + 0.5, hy, 3.2, 3.6);
      // Gloss highlight near shoulder
      const [gx, gy] = rt(-9, -9);
      oval("C4", gx, gy, 3, 2); dot("W", gx - 1, gy - 1);
      // Playful orange sound beads/notes popping gently left and right on shake beats
      const phaseL = (t + 4) % 20;
      const phaseR = (t + 14) % 20;
      if (phaseL < 9) {
        const a = phaseL / 8;
        disc("O1", 13 - a * 5, 29 - a * 9, a < 0.4 ? 2 : 1.3);
        dot("W", 12 - a * 5, 28 - a * 9);
        dot("O2", 16 - a * 4, 38 - a * 6);
      }
      if (phaseR < 9) {
        const a = phaseR / 8;
        disc("O1", 52 + a * 5, 28 - a * 8, a < 0.4 ? 2 : 1.3);
        dot("W", 51 + a * 5, 27 - a * 8);
        dot("O2", 49 + a * 4, 37 - a * 6);
      }
    
    flush("K");
    return canvas;
  };
})();
return ceramic_udu_shaker_16bit;
},
function(){
const bundled_cinnamon_bark_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 68;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#291514",B0:"#4c1f16",B1:"#7a331d",B2:"#a84b26",B3:"#d16e3a",B4:"#e89d68",T0:"#7a5a32",T1:"#b88f4c",T2:"#e0bf78",A1:"#ffcf54",A2:"#fff099",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
      function barkStick(x0, y0, x1, y1, r) {
        const dx = x1 - x0, dy = y1 - y0;
        const len = Math.hypot(dx, dy);
        const nx = -dy / len, ny = dx / len;
        for (let s = 0; s <= len; s++) {
          const p = s / len;
          const sx = x0 + dx * p, sy = y0 + dy * p;
          for (let w = -r; w <= r; w++) {
            const c = w < -r * 0.35 ? "B3" : w < r * 0.2 ? "B2" : w < r * 0.65 ? "B1" : "B0";
            dot(c, sx + nx * w, sy + ny * w);
          }
          // Subtle lengthwise bark grain line
          if (s % 5 < 3) dot("B1", sx + nx * 0.5, sy + ny * 0.5);
          if (s % 7 === 0) dot("B4", sx - nx * (r * 0.5), sy - ny * (r * 0.5));
        }
        // Curled cinnamon roll spiral end visible at lower-left tip
        oval("B3", x0, y0, r, r + 0.5);
        oval("B0", x0 + 0.5, y0, r * 0.65, r * 0.65);
        dot("B2", x0, y0); dot("B4", x0 - 1, y0 - 1);
      }
    
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 30;
      const ph = t * Math.PI / 15;
      // Bundle of 4 diagonally stacked curled cinnamon bark sticks
      barkStick(14, 42, 46, 17, 4);
      barkStick(20, 50, 53, 25, 4);
      barkStick(17, 47, 50, 22, 4.2);
      barkStick(23, 39, 49, 19, 3.6);
      // Twine hemp cord wrapped tightly twice across middle
      for (let k = -1; k <= 1; k += 2) {
        const tx = 34 + k * 2, ty = 32 + k * 1;
        line("T0", tx - 7, ty - 9, tx + 8, ty + 8, 2);
        line("T1", tx - 7, ty - 9, tx + 7, ty + 7, 1);
        dot("T2", tx - 4, ty - 6);
      }
      // Tied twine bow & trailing tails swaying subtly
      const sway = Math.sin(ph) * 1.6;
      oval("T0", 30, 39, 4, 3); oval("T2", 29, 38, 2.5, 1.5);
      oval("T0", 40, 33, 4, 3); oval("T2", 39, 32, 2.5, 1.5);
      disc("T1", 35, 36, 2); dot("T2", 34, 35);
      line("T1", 35, 38, 30 + sway, 49, 1);
      line("T1", 36, 38, 41 + sway * 1.2, 48, 1);
      // Rising pale-golden aromatic scent sparkles
      for (let i = 0; i < 4; i++) {
        const p = ((t + i * 7.5) % 30) / 30;
        const ax = 21 + i * 9 + Math.sin(ph + i * 1.8) * 3;
        const ay = 34 - p * 22;
        if (ay < 8) continue;
        if (p > 0.25 && p < 0.72) {
          dot("A1", ax - 1, ay); dot("A1", ax + 1, ay);
          dot("A1", ax, ay - 1); dot("A1", ax, ay + 1);
          dot("W", ax, ay);
        } else dot("A2", ax, ay);
      }
    
    flush("K");
    return canvas;
  };
})();
return bundled_cinnamon_bark_16bit;
},
function(){
const enamel_soap_bucket_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 70;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#1d2436",E0:"#9eb0c9",E1:"#cedbeb",E2:"#eef4fa",W:"#ffffff",R0:"#1b488f",R1:"#2b72cc",R2:"#5aa3f2",M0:"#4e5a70",M1:"#8898b2",M2:"#cdd8e8",H0:"#7d4d2a",H1:"#ba7d48",H2:"#e3b079",B0:"#3694db",B1:"#72c8ff",B2:"#c2efff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const ph = t * Math.PI / 12;
      // Arched steel handle wire rising above bucket with wooden grip
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.05) {
        const hx = 34.5 + Math.cos(a) * 19;
        const hy = 29 + Math.sin(a) * 18;
        dot(hy < 16 ? "M2" : "M1", hx, hy);
        dot("M0", hx, hy + 1);
      }
      // Wooden center grip
      rect("H0", 29, 10, 12, 4);
      rect("H1", 29, 10, 12, 3);
      rect("H2", 30, 10, 9, 1);
      // Tapered white enamel bucket exterior
      for (let y = 29; y <= 59; y++) {
        const q = (y - 29) / 30;
        const half = Math.round(18 - q * 4.5);
        for (let x = 34.5 - half; x <= 34.5 + half; x++) {
          const u = (x - 34.5) / half;
          let c = u < -0.45 ? "W" : u < 0.25 ? "E2" : u < 0.72 ? "E1" : "E0";
          if (y === 57 || y === 58) c = u < 0 ? "R1" : "R0";
          if (y === 59) c = "R0";
          // Embossed slight horizontal ridge line near middle
          if (y === 41) c = u < 0 ? "E1" : "E0";
          if (y === 42) c = u < 0.3 ? "W" : "E2";
          dot(c, x, y);
        }
      }
      // Bottom rounded shadow arc
      oval("R0", 34.5, 59, 13.5, 2.5);
      // Side handle pivot ears
      disc("M0", 16, 29, 2.5); dot("M2", 16, 28);
      disc("M0", 53, 29, 2.5); dot("M2", 53, 28);
      // Top opening water surface & blue enamel rim
      oval("R0", 34.5, 29, 19.5, 7);
      oval("R1", 34.5, 28.5, 19, 6.2);
      oval("B0", 34.5, 29, 16.5, 4.8);
      // Rippling clear soapy water inside
      for (let y = 25; y <= 33; y++) {
        for (let x = 19; x <= 50; x++) {
          const u = (x - 34.5) / 16.2, v = (y - 29) / 4.6;
          if (u * u + v * v > 1) continue;
          const rip = Math.sin(Math.hypot(u * 6, v * 3) - ph * 1.5);
          dot(rip > 0.45 ? "B2" : rip > -0.2 ? "B1" : "B0", x, y);
        }
      }
      // Front crisp blue rolled rim lip
      for (let a = 0; a <= Math.PI; a += 0.04) {
        const rx = 34.5 + Math.cos(a) * 19;
        const ry = 29 + Math.sin(a) * 6.5;
        dot(Math.cos(a) < 0 ? "R2" : "R1", rx, ry);
        dot("R0", rx, ry + 1);
      }
      // Soap bubbles floating and bobbing above water
      const bubbles = [[26,24,3.5,0],[35,23,4.2,1.6],[42,25,3,3.1],[30,27,2.4,4.2]];
      bubbles.forEach(([bx, by, r, off]) => {
        const dy = Math.sin(ph + off) * 1.8;
        disc("B1", bx, by + dy, r);
        disc("B2", bx - 0.5, by + dy - 0.5, r * 0.72);
        dot("W", bx - r * 0.4, by + dy - r * 0.4);
      });
      // Sparkle glint on bubble & clean rim
      if (t % 12 < 5) {
        const sx = 38, sy = 19 + (t % 5);
        dot("W", sx, sy); dot("B2", sx - 1, sy); dot("B2", sx + 1, sy);
        dot("B2", sx, sy - 1); dot("B2", sx, sy + 1);
      }
      // Bucket front specular glint
      line("W", 21, 37, 23, 52);
    
    flush("K");
    return canvas;
  };
})();
return enamel_soap_bucket_16bit;
},
function(){
const moon_crescent_wave_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#132347",C0:"#19489e",C1:"#2580de",C2:"#5cc5ff",C3:"#a8ebff",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 18;
      const ph = t * Math.PI / 9;
      const shift = Math.round(Math.sin(ph) * 2.5);
      // Outer sharp glowing cyan crescent slash moving right
      for (let y = 10; y <= 61; y++) {
        for (let x = 14; x <= 61; x++) {
          const dOut = Math.hypot(x - (25 + shift), y - 35.5);
          const dIn = Math.hypot(x - (16 + shift), y - 35.5);
          const inCres = dOut <= 28 && dIn >= 21 && x >= 24 + shift;
          if (!inCres) continue;
          const thick = dOut > 25.5 ? 3 : dIn < 23 ? 0 : dOut > 22 ? 2 : 1;
          const c = thick === 3 ? "W" : thick === 2 ? "C3" : thick === 1 ? "C2" : "C1";
          dot(c, x, y);
        }
      }
      // Secondary sharp core arc layered slightly left
      for (let a = -1.1; a <= 1.1; a += 0.03) {
        const cx = 25 + shift + Math.cos(a) * 26.5;
        const cy = 35.5 + Math.sin(a) * 26.5;
        dot("W", cx, cy);
        dot("C3", cx - 2, cy);
        dot("C1", cx - 5, cy);
      }
      // Dynamic trailing speed arcs sweeping behind crescent
      for (let i = 0; i < 4; i++) {
        const sy = 21 + i * 9;
        const lx = 10 + ((t * 2 + i * 5) % 12);
        const len = 10 + (i % 2) * 5;
        line(i % 2 ? "C2" : "C3", lx, sy, lx + len, sy + (sy < 35 ? 2 : -2));
        dot("W", lx + len, sy + (sy < 35 ? 2 : -2));
      }
      // Sparkling blue light particles shedding from trailing edge
      for (let i = 0; i < 7; i++) {
        const p = ((t + i * 2.6) % 18) / 18;
        const px = 38 + shift - p * 27 - (i % 2) * 2;
        const py = 16 + i * 6.5 + Math.sin(ph + i) * 2;
        if (px < 8) continue;
        if (p < 0.35) {
          dot("C3", px - 1, py); dot("C3", px + 1, py);
          dot("C3", px, py - 1); dot("C3", px, py + 1);
          dot("W", px, py);
        } else if (p < 0.7) disc("C2", px, py, 1);
        else dot("C1", px, py);
      }
    
    flush("K");
    return canvas;
  };
})();
return moon_crescent_wave_16bit;
},
function(){
const mountain_cable_basket_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#1f1c2e",S0:"#4b5369",S1:"#7a859e",S2:"#b8c4db",Y0:"#b87616",Y1:"#ebb024",Y2:"#ffdc5e",Y3:"#fff3a8",W0:"#664026",W1:"#9e693f",W2:"#cf9462",C:"#d8f0ff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const ph = t * Math.PI / 12;
      const sway = Math.sin(ph) * 0.10;
      const slide = Math.round(Math.sin(ph) * 1.5);
      // Heavy diagonal mountain steel cable running top-left to upper-right
      line("S0", 8, 22, 63, 12, 3);
      line("S2", 8, 21, 63, 11, 1);
      // Pulley carriage wheel riding on steel cable
      const px = 35 + slide, py = 17;
      disc("S0", px, py, 4.5); disc("S2", px, py, 2.5); dot("K", px, py);
      disc("S0", px - 6, py + 1, 2.5); disc("S1", px - 6, py + 1, 1.2);
      disc("S0", px + 6, py - 1, 2.5); disc("S1", px + 6, py - 1, 1.2);
      // Swinging pivot transform centered on pulley
      function rt(x, y) {
        const ca = Math.cos(sway), sa = Math.sin(sway);
        return [px + x * ca - y * sa, py + x * sa + y * ca];
      }
      // Curved hanger arm descending to open basket
      line("S0", ...rt(0, 3), ...rt(0, 14), 3);
      line("S2", ...rt(-1, 3), ...rt(-1, 14), 1);
      line("S0", ...rt(-11, 16), ...rt(11, 16), 2);
      line("S0", ...rt(-11, 16), ...rt(-11, 22), 2);
      line("S0", ...rt(11, 16), ...rt(11, 22), 2);
      // Back side of yellow iron basket cage (bars)
      line("Y0", ...rt(-13, 21), ...rt(13, 21), 2);
      for (const bx of [-10, -5, 0, 5, 10]) {
        line("Y0", ...rt(bx, 21), ...rt(bx, 34), 1);
      }
      // Wooden slatted bench seat inside open basket
      poly("W1", [rt(-13, 30), rt(13, 30), rt(14, 34), rt(-14, 34)]);
      line("W2", ...rt(-12, 31), ...rt(12, 31));
      // Solid yellow painted lower basket tub
      poly("Y1", [rt(-14, 33), rt(14, 33), rt(12, 43), rt(-12, 43)]);
      poly("Y0", [rt(4, 33), rt(14, 33), rt(12, 43), rt(4, 43)]);
      poly("Y2", [rt(-14, 33), rt(-2, 33), rt(-3, 42), rt(-12, 42)]);
      // Front protective safety bar & side posts
      line("Y2", ...rt(-14, 24), ...rt(14, 24), 2);
      line("Y1", ...rt(-14, 24), ...rt(-14, 34), 2);
      line("Y0", ...rt(14, 24), ...rt(14, 34), 2);
      line("Y3", ...rt(-13, 23), ...rt(8, 23));
      // Bottom bumper rail & painted badge stripe
      line("Y0", ...rt(-11, 43), ...rt(11, 43), 2);
      line("S0", ...rt(-13, 37), ...rt(13, 37));
      dot("Y3", ...rt(-9, 35)); dot("Y3", ...rt(-8, 35));
      // Subtle alpine breeze lines drifting past
      for (let i = 0; i < 3; i++) {
        const wx = 58 - ((t * 3 + i * 11) % 44);
        const wy = 28 + i * 10;
        if (wx > 10 && wx < 58 && Math.abs(wx - px) > 15) line("C", wx, wy, wx + 4, wy);
      }
    
    flush("K");
    return canvas;
  };
})();
return mountain_cable_basket_16bit;
},
function(){
const poison_vial_warning_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 66;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#1f1329",F0:"#4a2b61",F1:"#784d96",F2:"#b085cc",F3:"#e0c4f2",P0:"#3b1154",P1:"#6d1f9c",P2:"#a63be0",P3:"#d97dff",W:"#fff2ff",G1:"#99e858",G2:"#dfff9e",D:"#241133"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const ph = t * Math.PI / 12;
      // Round status-badge frame emblem
      disc("F0", 32.5, 32.5, 25.5);
      disc("F1", 32.5, 32.5, 23.5);
      // Inner rim bevel glow
      for (let a = 0; a <= Math.PI * 2; a += 0.04) {
        const rx = 32.5 + Math.cos(a) * 23;
        const ry = 32.5 + Math.sin(a) * 23;
        dot(Math.sin(a) + Math.cos(a) < -0.2 ? "F3" : "F0", rx, ry);
      }
      disc("D", 32.5, 32.5, 19.5);
      // Subtle radial toxic glow rings in dark center
      for (let y = 14; y <= 51; y++) {
        for (let x = 14; x <= 51; x++) {
          const d = Math.hypot(x - 32.5, y - 34);
          if (d < 18 && bayer[y & 3][x & 3] < 4) dot("P0", x, y);
        }
      }
      // Large bold purple poison drop pulsing subtly
      const pul = Math.sin(ph) * 0.8;
      for (let y = 15; y <= 49; y++) {
        for (let x = 18; x <= 47; x++) {
          const q = (y - 16) / 33;
          if (q < 0 || q > 1) continue;
          const r = (q < 0.62 ? Math.pow(q / 0.62, 1.35) * 12.5 : Math.sqrt(Math.max(0, 1 - Math.pow((q - 0.62) / 0.38, 2))) * 12.5) + pul;
          const dx = Math.abs(x - 32.5);
          if (dx > r) continue;
          let c = dx > r - 1.5 ? "P0" : (x < 30 && y > 26 && y < 41) ? "P3" : (x > 36 || y > 43) ? "P1" : "P2";
          dot(c, x, y);
        }
      }
      // Crisp white specular teardrop shine
      oval("W", 27, 36, 2.2, 3.8);
      dot("W", 26, 32);
      // Tiny toxic bubbling spheres popping up smoothly around drop
      const bubs = [
        [24, 44, 0, 3.2], [41, 41, 8, 3.6], [34, 24, 16, 2.8]
      ];
      bubs.forEach(([bx, baseY, lag, maxR]) => {
        const p = ((t + lag) % 24) / 24;
        const by = baseY - p * 18;
        if (p < 0.72) {
          const r = maxR * (0.5 + p * 0.7);
          disc("P2", bx, by, r);
          disc("G1", bx, by, Math.max(1, r - 1.1));
          dot("W", bx - r * 0.35, by - r * 0.35);
        } else if (p < 0.88) {
          // Burst ring!
          dot("G2", bx - 3, by); dot("G2", bx + 3, by);
          dot("G2", bx, by - 3); dot("G2", bx, by + 3);
        }
      });
    
    flush("K");
    return canvas;
  };
})();
return poison_vial_warning_16bit;
},
function(){
const wooden_ferry_pier_hut_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#1d2133",W0:"#38789e",W1:"#5ca5c9",W2:"#8fd0eb",W3:"#c5ecfa",R0:"#1b2c59",R1:"#2b498c",R2:"#456fb8",R3:"#739de0",P0:"#593822",P1:"#8f5d38",P2:"#bd8656",D:"#262d47",F0:"#a6242a",F1:"#e8463e",F2:"#ff8478",Y:"#ffd85c",Wh:"#f7f9fc",S:"#aeb9cc"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const ph = t * Math.PI / 12;
      // Wooden pier deck base pilings
      for (const px of [15, 35, 55]) {
        rect("P0", px - 2, 54, 4, 8);
        rect("P1", px - 2, 54, 2, 8);
      }
      rect("P0", 11, 51, 50, 4);
      rect("P1", 11, 51, 50, 3);
      rect("P2", 12, 51, 48, 1);
      // Light blue clapboard wooden hut body
      rect("W0", 17, 29, 38, 22);
      rect("W1", 17, 29, 32, 22);
      for (let y = 30; y <= 50; y++) {
        if (y % 4 === 0) line("W0", 17, y, 54, y);
        else if (y % 4 === 1) line("W2", 17, y, 48, y);
      }
      // Corner white wood trims
      rect("Wh", 16, 29, 3, 22);
      rect("Wh", 52, 29, 3, 22);
      // Ticket booth opening & warm interior light
      rect("D", 23, 35, 16, 10);
      rect("Y", 25, 37, 12, 6);
      // Tiny booth awning stripes & ticket shelf
      for (let x = 22; x <= 39; x++) dot((x % 4 < 2) ? "F1" : "Wh", x, 34);
      rect("P1", 21, 45, 20, 2); rect("P2", 21, 45, 20, 1);
      // Side doorway right
      rect("P0", 43, 35, 7, 16);
      rect("P1", 44, 36, 5, 15);
      dot("Y", 48, 43);
      // Small round red/white lifebuoy hanging under eaves swaying softly
      const lsw = Math.round(Math.sin(ph) * 1.2);
      const bx = 46 + lsw, by = 32;
      oval("Wh", bx, by, 4, 4);
      oval("F1", bx - 2.5, by, 1.5, 1.5); oval("F1", bx + 2.5, by, 1.5, 1.5);
      oval("F1", bx, by - 2.5, 1.5, 1.5); oval("F1", bx, by + 2.5, 1.5, 1.5);
      oval("W0", bx, by, 1.5, 1.5);
      // Dark blue shingled pitched roof
      poly("R0", [[11,30],[36,16],[60,30]]);
      poly("R1", [[12,29],[36,17],[56,29]]);
      for (let y = 19; y <= 29; y += 3) {
        const w = (y - 16) * 1.75;
        line("R2", 36 - w, y, 36 + w * 0.5, y);
      }
      line("R3", 14, 28, 36, 17);
      // Flagpole on roof ridge with fluttering red pennant flag
      line("S", 36, 7, 36, 17, 2);
      dot("Y", 36, 7);
      for (let s = 0; s < 14; s++) {
        const fw = Math.round((1 - s / 16) * 4);
        const wy = Math.round(Math.sin(ph * 2 - s * 0.5) * 1.4);
        for (let dy = -fw; dy <= fw; dy++) {
          dot(dy < 0 ? "F2" : dy === 0 ? "F1" : "F0", 37 + s, 10 + wy + dy);
        }
      }
    
    flush("K");
    return canvas;
  };
})();
return wooden_ferry_pier_hut_16bit;
}
]);
