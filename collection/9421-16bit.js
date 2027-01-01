window.pixelBatch("9421-16bit",[
function(){
const drink_berry_lassi_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);

  const P = {
    K: "#251728",
    G0: "#587094", G1: "#8aa8cc", G2: "#bed6ee", G3: "#e4f2ff", G4: "#ffffff",
    R0: "#630d24", R1: "#961634", R2: "#cc2348", R3: "#ee4866", R4: "#ff7a92", R5: "#ffb8c8",
    Y0: "#a8aebf", Y1: "#cfd6e4", Y2: "#eaedf5", Y3: "#f9f9fc", Y4: "#fffefb",
    SW: "#f28aa4", SP: "#ffd4de",
    M0: "#194a28", M1: "#297a3a", M2: "#48ae4c", M3: "#82d868", M4: "#c0f296",
    ST0: "#a82448", ST1: "#e64870", ST2: "#ff9eb4", ST3: "#fff7fa",
    D0: "#4c6f96", D1: "#98ccf0", D2: "#e8f8ff",
    B0: "#ffd86b", B1: "#fff8c4"
  };
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf;
  let mnX = S, mnY = S, mxX = 0, mxY = 0;

  function dot(x, y, col) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !col) return;
    cur[iy * S + ix] = col;
    if (ix < mnX) mnX = ix;
    if (ix > mxX) mxX = ix;
    if (iy < mnY) mnY = iy;
    if (iy > mxY) mxY = iy;
  }

  function commit(edge) {
    cur = buf;
    if (mxX < mnX) return;
    for (let y = mnY - 1; y <= mxY + 1; y++) {
      for (let x = mnX - 1; x <= mxX + 1; x++) {
        const i = y * S + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) {
          buf[i] = edge;
        }
      }
    }
    for (let y = mnY; y <= mxY; y++) lay.fill(0, y * S + mnX, y * S + mxX + 1);
  }

  function beginPart() {
    cur = lay; mnX = mnY = S; mxX = mxY = 0;
  }

  function glassHalfW(y) {
    if (y < 18 || y > 61) return 0;
    const t = (y - 18) / 43;
    const flare = t < 0.25 ? (0.25 - t) * 4 : 0;
    return 14.5 - t * 4.2 + flare * flare * 2.2;
  }

  function drawStraw(sway) {
    beginPart();
    const x0 = 37, y0 = 24, x1 = 48 + sway, y1 = 6;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    for (let s = 0; s <= Math.ceil(len * 2); s++) {
      const t = s / (len * 2);
      const px = x0 + dx * t, py = y0 + dy * t;
      for (let w = -2.2; w <= 2.2; w += 0.5) {
        const gx = Math.round(px + nx * w), gy = Math.round(py + ny * w);
        const stripe = ((t * 11 + w * 0.45) % 2 + 2) % 2;
        let col;
        if (stripe < 1) {
          col = w < -0.7 ? C.ST2 : w > 0.9 ? C.ST0 : C.ST1;
        } else {
          col = w < -0.6 ? C.G4 : w > 0.8 ? C.Y1 : C.ST3;
        }
        dot(gx, gy, col);
      }
    }
    commit(C.K);
    // straw opening oval
    for (let dy2 = -1; dy2 <= 1; dy2++) {
      for (let dx2 = -2; dx2 <= 2; dx2++) {
        if (dx2 * dx2 / 4 + dy2 * dy2 <= 1.1) dot(Math.round(x1) + dx2, Math.round(y1) + dy2, C.ST0);
      }
    }
    dot(Math.round(x1), Math.round(y1), C.K);
  }

  function drawGlass(f) {
    const ph = (f / 48) * Math.PI * 2;
    const shimmer = (f / 48) * 62 - 14;
    beginPart();
    // outer glass body shape
    for (let y = 18; y <= 60; y++) {
      const hw = glassHalfW(y);
      const rimDrop = y < 22 ? 0 : 0;
      const xl = Math.round(33 - hw), xr = Math.round(33 + hw);
      for (let x = xl; x <= xr; x++) {
        const u = (x - 33) / hw; // -1..1
        // glass wall rim and thick base
        if (y >= 55) {
          const baseDepth = y - 55;
          let col = C.G1;
          if (Math.abs(u) > 0.72) col = C.G0;
          else if (baseDepth === 0) col = C.R0;
          else if (baseDepth === 1 && Math.abs(u) < 0.7) col = u < 0 ? C.R2 : C.R1;
          else if (baseDepth === 2 && Math.abs(u) < 0.55) col = C.G2;
          else if (baseDepth >= 3 && u > -0.65 && u < -0.1) col = C.G3;
          else if (baseDepth >= 4) col = C.G0;
          dot(x, y + rimDrop, col);
          continue;
        }
        // side wall
        if (x <= xl + 1 || x >= xr - 1) {
          let col = x <= xl + 1 ? (x === xl ? C.G2 : C.G3) : (x === xr ? C.G0 : C.G1);
          if (y === 20 || y === 21) col = C.G4;
          dot(x, y, col);
          continue;
        }
        // top opening above liquid
        const topSurf = 24.5 + Math.sin(u * Math.PI * 1.1 + ph) * 0.6;
        if (y < topSurf) {
          const ell = ((x - 33) / (hw - 0.5)) ** 2 + ((y - 18.5) / 2.8) ** 2;
          if (ell <= 1.2) {
            dot(x, y, y < 19.5 ? C.G1 : C.G2);
          } else {
            dot(x, y, Math.abs(u) > 0.7 ? C.G2 : C.G1);
          }
          continue;
        }
        // layered liquid!
        const wave1 = Math.sin(u * 2.8 + ph) * 1.6 + Math.cos(u * 5.2 - ph) * 0.6;
        const swirl = 40.5 + wave1 - Math.abs(u) * 2.4 + (u < -0.35 ? -2.2 : 0);
        const marble = swirl - 2.3 + Math.sin(u * 6.0 + ph * 2) * 1.2;
        const distShim = Math.abs((x + y * 0.55) - (shimmer + 28));
        const glint = distShim < 2.1;

        let col;
        if (y >= swirl) {
          // strawberry sauce base
          const d = (y - swirl) / (55 - swirl + 0.1);
          if (u > 0.55) col = d > 0.55 ? C.R0 : C.R1;
          else if (u < -0.45 && d < 0.72) col = C.R3;
          else if (d < 0.18) col = C.R4;
          else if (d > 0.78) col = C.R1;
          else col = C.R2;
          // strawberry seeds
          const sx = (x * 7 + y * 13) % 29;
          if (sx === 0 && d > 0.12 && d < 0.85 && Math.abs(u) < 0.8) col = C.R5;
          if (sx === 11 && d > 0.2 && d < 0.75 && u < 0.4) col = C.R0;
          if (glint && u < 0.5) col = col === C.R4 ? C.R5 : C.R4;
        } else if (y >= marble) {
          // pink marble swirl band
          col = (x + y) % 3 === 0 ? C.SP : C.SW;
          if (u > 0.55) col = C.R3;
          if (glint) col = C.Y4;
        } else {
          // creamy white yogurt drink
          const topBand = y - topSurf;
          if (topBand < 1.6) col = C.Y4;
          else if (u > 0.55) col = C.Y0;
          else if (u > 0.25) col = C.Y1;
          else if (u < -0.3) col = C.Y3;
          else col = C.Y2;
          // pink ribbon wisp inside yogurt
          const wisp = Math.abs(y - (32 + Math.sin(u * 4.5 + 0.9) * 2.4));
          if (wisp < 0.85 && u > -0.6 && u < 0.3) col = C.SP;
          if (glint && u < 0.55) col = C.Y4;
        }

        // vertical glass specular bar
        if (x >= xl + 3 && x <= xl + 4 && y >= 22 && y <= 53) {
          col = y % 7 === 0 ? col : C.G4;
        }
        if (x === xr - 3 && y >= 24 && y <= 51 && y % 2 === 0) {
          col = C.G3;
        }
        dot(x, y, col);
      }
    }
    // glass rim ellipse on top
    for (let a = 0; a < 90; a++) {
      const ang = (a / 90) * Math.PI * 2;
      const rx = 33 + Math.cos(ang) * 16.5;
      const ry = 18.2 + Math.sin(ang) * 2.9;
      dot(Math.round(rx), Math.round(ry), Math.sin(ang) > 0 ? C.G4 : C.G2);
    }
    commit(C.K);
    // crisp rim highlight inner curve
    for (let x = 21; x <= 44; x++) {
      const u = (x - 33) / 13;
      const y = Math.round(20.5 + (1 - u * u) * 0.8);
      if (x < 39) dot(x, y, C.G4);
    }
    // creamy dome foam on top
    for (let y = 17; y <= 24; y++) {
      for (let x = 22; x <= 44; x++) {
        const dx = (x - 33) / 11.5, dy = (y - 21.8) / 3.1;
        if (dx * dx + dy * dy <= 1.0 && buf[y * S + x]) {
          let col = dy < -0.35 ? C.Y4 : dx > 0.45 ? C.Y1 : C.Y3;
          if (Math.abs(dx + 0.15) < 0.25 && dy > -0.25 && dy < 0.35) col = C.SP;
          dot(x, y, col);
        }
      }
    }
  }

  function drawBerrySlice(x0, y0) {
    // tiny ruby strawberry perched on right rim
    beginPart();
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const w = 4.6 * (1 - (dy + 5) / 16);
        if (dx * dx / Math.max(1, w * w) + dy * dy / 34 <= 1.0) {
          let col = dx + dy > 2.5 ? C.R0 : dx + dy < -2.2 ? C.R4 : dx < -1 ? C.R3 : C.R2;
          if ((dx === -2 && dy === -2) || (dx === 1 && dy === -1) || (dx === 0 && dy === 2) || (dx === -2 && dy === 1)) {
            col = C.B0;
          }
          if (dx === -3 && dy === -3) col = C.R5;
          dot(x0 + dx, y0 + dy, col);
        }
      }
    }
    // mini calyx
    for (let dx = -3; dx <= 3; dx++) {
      dot(x0 + dx, y0 - 5 + Math.abs(dx % 2), dx < 0 ? C.M2 : C.M1);
    }
    dot(x0, y0 - 6, C.M3);
    commit(C.K);
  }

  function drawMintSprig(x0, y0, sway) {
    // two veined mint leaves perched on top-left rim
    const drawLeaf = (ox, oy, ang, len, wid) => {
      beginPart();
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let t = 0; t <= len; t += 0.5) {
        const u = t / len;
        const hw = Math.sin(u * Math.PI) * wid * (1 - u * 0.25);
        for (let s = -hw; s <= hw; s += 0.5) {
          const lx = Math.round(ox + ca * t - sa * s);
          const ly = Math.round(oy + sa * t + ca * s);
          let col;
          if (Math.abs(s) < 0.55) col = u < 0.7 ? C.M3 : C.M2;
          else if (s < 0) col = u < 0.55 ? C.M3 : C.M2;
          else col = Math.abs(s) > hw * 0.65 ? C.M0 : C.M1;
          if (u > 0.15 && u < 0.45 && s < -0.6 && s > -hw * 0.65) col = C.M4;
          if (Math.abs((t * 0.9 - Math.abs(s) * 1.1) % 3) < 0.35 && Math.abs(s) > 0.8) col = C.M0;
          dot(lx, ly, col);
        }
      }
      commit(C.K);
    };
    drawLeaf(x0, y0, -2.55 + sway * 0.04, 12, 4.2);
    drawLeaf(x0 + 1, y0 + 1, -1.7 + sway * 0.05, 10, 3.8);
    // tiny stem
    for (let k = 0; k < 4; k++) dot(x0 + (k > 1 ? 1 : 0), y0 + k, C.M1);
  }

  function drawDroplets(f) {
    const drops = [
      { x: 24, y: 29, r: 2 },
      { x: 42, y: 34, r: 1 },
      { x: 26, y: 45, r: 2 },
      { x: 39, y: 49, r: 1 },
      { x: 31, y: 36, r: 1 }
    ];
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      const slide = i === 0 ? Math.floor(((f + 4) % 48) / 16) : (i === 2 ? Math.floor((f % 48) / 24) : 0);
      const x = d.x, y = d.y + slide;
      const pulse = (f + i * 9) % 24 < 6;
      if (d.r === 2) {
        dot(x, y + 2, C.D0); dot(x + 1, y + 2, C.D0);
        dot(x, y, C.D1); dot(x + 1, y, C.D1);
        dot(x, y + 1, C.D1); dot(x + 1, y + 1, C.D0);
        dot(x, y, pulse ? C.G4 : C.D2);
      } else {
        dot(x, y + 1, C.D0);
        dot(x, y, pulse ? C.G4 : C.D2);
      }
    }
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    dot(x, y, C.G4);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? C.B1 : C.G4;
      dot(x - k, y, col); dot(x + k, y, col);
      dot(x, y - k, col); dot(x, y + k, col);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    buf.fill(0);
    const sway = Math.sin((f / 48) * Math.PI * 2);
    drawStraw(sway * 0.7);
    drawGlass(f);
    drawBerrySlice(46, 19);
    drawMintSprig(26, 19, sway);
    drawDroplets(f);

    const sp1 = [0, 1, 2, 2, 1, 0][(f % 48) < 6 ? f : 5];
    const sp2 = [0, 1, 2, 3, 2, 1, 0][((f + 22) % 48) < 7 ? (f + 22) % 48 : 6];
    sparkle(16, 26, sp1);
    sparkle(49, 41, sp2);

    out.set(buf);
    cx.putImageData(img, 0, 0);
    return cv;
  };
})();
return drink_berry_lassi_16bit;
},
function(){
const drink_spinach_smoothie_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    G0: "#4c6a7a", G1: "#7ea8ba", G2: "#b4dce8", G3: "#dcf5ff", G4: "#ffffff",
    V0: "#14381e", V1: "#215c2a", V2: "#358435", V3: "#56ae42", V4: "#82d458", V5: "#b4ec86",
    F0: "#9ed678", F1: "#d0f2a8", F2: "#eefce0",
    KW0: "#4f321e", KW1: "#7e5430", KW2: "#3f7a24", KW3: "#72b830", KW4: "#aee052", KW5: "#f0f5c8", KW6: "#1d2814",
    ST0: "#145434", ST1: "#268a4c", ST2: "#5ac86e", ST3: "#e8fff0",
    I0: "#7ec8d6", I1: "#b8eef4", I2: "#e8ffff",
    DR0: "#3c7684", DR1: "#8ee4f0", DR2: "#f4ffff",
    SP: "#fff8a8"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = base, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function px(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function begin() { cur = tmp; x0 = y0 = S; x1 = y1 = 0; }
  function end(edge) {
    cur = base;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function halfWidth(y) {
    if (y < 20 || y > 60) return 0;
    const t = (y - 20) / 40;
    // plump curved tumbler profile
    return 15.2 + Math.sin(t * Math.PI) * 1.4 - t * 2.8;
  }

  function drawStraw(f) {
    begin();
    const sway = Math.sin(f * Math.PI / 24) * 0.5;
    const ax = 39, ay = 24, bx = 50 + sway, by = 7;
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    for (let s = 0; s <= Math.ceil(len * 2); s++) {
      const t = s / (len * 2);
      for (let w = -2.3; w <= 2.3; w += 0.5) {
        const gx = Math.round(ax + dx * t + nx * w);
        const gy = Math.round(ay + dy * t + ny * w);
        const band = ((t * 9 + w * 0.4) % 2 + 2) % 2;
        const col = band < 1
          ? (w < -0.6 ? C.ST2 : w > 0.9 ? C.ST0 : C.ST1)
          : (w < -0.5 ? C.G4 : w > 0.8 ? C.G2 : C.ST3);
        px(gx, gy, col);
      }
    }
    end(C.K);
    for (let d = -2; d <= 2; d++) px(Math.round(bx) + d, Math.round(by), C.ST0);
    px(Math.round(bx), Math.round(by), C.K);
  }

  function drawKiwiSlice(cx, cy) {
    begin();
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const r = Math.hypot(dx * 1.05, dy * 0.98);
        if (r > 8.6) continue;
        let col;
        if (r > 7.2) {
          col = dx + dy > 2 ? C.KW0 : C.KW1;
        } else if (r > 2.6) {
          const ang = Math.atan2(dy, dx);
          const spoke = Math.abs(Math.sin(ang * 7)) > 0.86;
          if (r > 5.7) col = dx + dy > 2.5 ? C.KW2 : C.KW3;
          else if (r > 3.6 && spoke) col = C.KW4;
          else col = dx + dy < -1.5 ? C.KW4 : C.KW3;
          // dark seed ring
          if (r >= 3.3 && r <= 4.7 && Math.abs(Math.sin(ang * 5.5)) > 0.91) col = C.KW6;
        } else {
          col = r < 1.3 ? C.G4 : C.KW5;
        }
        if (dx === -4 && dy === -4 && r < 6.5) col = C.G4;
        px(cx + dx, cy + dy, col);
      }
    }
    end(C.K);
  }

  function drawIceCube(cx, cy, tilt) {
    begin();
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let j = -5; j <= 5; j++) {
      for (let i = -5; i <= 5; i++) {
        if (Math.abs(i) > 4.2 || Math.abs(j) > 4.2) continue;
        if (Math.abs(i) + Math.abs(j) > 7.6) continue;
        const x = Math.round(cx + i * ca - j * sa);
        const y = Math.round(cy + i * sa + j * ca);
        let col = C.I1;
        if (i < -1 && j < -1) col = C.I2;
        else if (i > 1.5 || j > 1.5) col = C.I0;
        else if (i === -3 || j === -3) col = C.G4;
        if (i === -2 && j === -2) col = C.G4;
        px(x, y, col);
      }
    }
    end(C.V0);
  }

  function drawSmoothieGlass(f) {
    const ph = (f / 48) * Math.PI * 2;
    const sweep = (f / 48) * 56 - 12;
    begin();
    for (let y = 20; y <= 60; y++) {
      const hw = halfWidth(y);
      const xl = Math.round(35 - hw), xr = Math.round(35 + hw);
      for (let x = xl; x <= xr; x++) {
        const u = (x - 35) / hw;
        // thick glass base
        if (y >= 54) {
          const bd = y - 54;
          let col = C.G1;
          if (Math.abs(u) > 0.72) col = C.G0;
          else if (bd === 0) col = C.V0;
          else if (bd === 1) col = u < 0 ? C.V2 : C.V1;
          else if (bd === 2) col = C.G2;
          else if (bd >= 3 && u > -0.6 && u < -0.05) col = C.G3;
          else if (bd >= 4) col = C.G0;
          px(x, y, col);
          continue;
        }
        // outer walls
        if (x <= xl + 1 || x >= xr - 1) {
          let col = x <= xl + 1 ? (x === xl ? C.G2 : C.G3) : (x === xr ? C.G0 : C.G1);
          if (y <= 22) col = C.G4;
          px(x, y, col);
          continue;
        }
        // smoothie fill height + gentle creamy dome
        const wave = Math.sin(u * 3.1 + ph) * 1.1;
        const surf = 26.5 + wave;
        if (y < surf) {
          // light frothy foam edge
          if (y >= surf - 2.3 && Math.abs(u) < 0.92) {
            px(x, y, y < surf - 1.2 ? C.F2 : C.F1);
          } else {
            px(x, y, Math.abs(u) > 0.72 ? C.G2 : C.G1);
          }
          continue;
        }
        // vibrant deep spinach smoothie
        const d = (y - surf) / (54 - surf);
        const shade = u * 0.55 + d * 0.55;
        let col;
        if (y < surf + 2.2) col = u > 0.45 ? C.V3 : C.F0;
        else if (shade < -0.22) col = C.V4;
        else if (shade < 0.16) col = C.V3;
        else if (shade < 0.56) col = C.V2;
        else if (shade < 0.85) col = C.V1;
        else col = C.V0;

        // organic dark spinach leaf micro-flecks & bright pearlescent specks
        const h = (x * 19 + y * 31) % 41;
        if (h === 0 && d > 0.08 && d < 0.92) col = C.V0;
        if (h === 7 && u < 0.35 && d > 0.1 && d < 0.8) col = C.V5;
        if (h === 13 && Math.abs(u) < 0.75 && d > 0.15) col = C.V1;

        // diagonal sheen sweep
        if (Math.abs((x + y * 0.45) - (sweep + 30)) < 2.2 && u < 0.55) {
          col = col === C.V4 ? C.V5 : col === C.V3 ? C.V4 : C.V3;
        }
        // glass vertical specular highlight
        if (x >= xl + 3 && x <= xl + 4 && y >= 24 && y <= 52) {
          col = y % 6 === 0 ? col : C.G4;
        }
        if (x === xr - 3 && y >= 27 && y <= 50 && y % 2 === 0) col = C.G3;
        px(x, y, col);
      }
    }
    // rim ellipse
    for (let a = 0; a < 90; a++) {
      const ang = (a / 90) * Math.PI * 2;
      const rx = 35 + Math.cos(ang) * 15.8;
      const ry = 20.5 + Math.sin(ang) * 2.8;
      px(Math.round(rx), Math.round(ry), Math.sin(ang) > 0 ? C.G4 : C.G2);
    }
    end(C.K);

    // velvety domed smoothie swirl peeking above rim
    for (let y = 19; y <= 27; y++) {
      for (let x = 23; x <= 47; x++) {
        const dx = (x - 35) / 11.5, dy = (y - 25.5) / 5.4;
        if (dx * dx + dy * dy <= 1.0 && base[y * S + x]) {
          let col = dy < -0.55 ? C.V5 : dy < -0.15 ? C.V4 : dx > 0.4 ? C.V2 : C.V3;
          if ((x * 13 + y * 17) % 29 === 0) col = C.V1;
          px(x, y, col);
        }
      }
    }
  }

  function drawDroplets(f) {
    const spots = [
      [25, 33, 2], [44, 36, 1], [28, 46, 2], [41, 48, 1], [34, 39, 1], [23, 42, 1]
    ];
    for (let i = 0; i < spots.length; i++) {
      const [sx, sy, sz] = spots[i];
      const slide = i === 0 ? Math.floor((f % 48) / 24) : 0;
      const blink = (f + i * 7) % 24 < 5;
      if (sz === 2) {
        px(sx, sy + slide + 2, C.DR0); px(sx + 1, sy + slide + 2, C.DR0);
        px(sx, sy + slide, blink ? C.G4 : C.DR2); px(sx + 1, sy + slide, C.DR1);
        px(sx, sy + slide + 1, C.DR1); px(sx + 1, sy + slide + 1, C.DR0);
      } else {
        px(sx, sy + slide + 1, C.DR0);
        px(sx, sy + slide, blink ? C.G4 : C.DR2);
      }
    }
  }

  function star(x, y, r) {
    if (r < 1) return;
    px(x, y, C.G4);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? C.SP : C.G4;
      px(x - k, y, col); px(x + k, y, col);
      px(x, y - k, col); px(x, y + k, col);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    base.fill(0);
    drawStraw(f);
    drawSmoothieGlass(f);
    // bobbing ice cubes nestled in top surface
    const b1 = Math.round(Math.sin(ph) * 1.3);
    const b2 = Math.round(Math.cos(ph) * 1.2);
    drawIceCube(31, 27 + b1, -0.25 + Math.sin(ph) * 0.06);
    drawIceCube(40, 29 + b2, 0.28 + Math.cos(ph) * 0.06);
    drawKiwiSlice(21, 20);
    drawDroplets(f);
    const s1 = f < 7 ? [0, 1, 2, 3, 2, 1, 0][f] : 0;
    const s2 = ((f + 24) % 48) < 6 ? [0, 1, 2, 2, 1, 0][(f + 24) % 48] : 0;
    star(51, 28, s1);
    star(15, 42, s2);
    dst.set(base);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return drink_spinach_smoothie_16bit;
},
function(){
const drink_veggie_juice_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const grid = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    G0: "#546888", G1: "#8aa4c2", G2: "#c2daf0", G3: "#e6f4ff", G4: "#ffffff",
    J0: "#78240c", J1: "#b84014", J2: "#e8681c", J3: "#ff922e", J4: "#ffc256", J5: "#ffe896",
    FM0: "#ffbc6a", FM1: "#ffe0a4", FM2: "#fff6dc",
    CT0: "#9c3210", CT1: "#df5818", CT2: "#ff8628", CT3: "#ffba64",
    LF0: "#1a5226", LF1: "#308834", LF2: "#60c248", LF3: "#9ee86e",
    ST0: "#a82e18", ST1: "#eb582c", ST2: "#ff9e70", ST3: "#fff7f0",
    DR0: "#4c6c92", DR1: "#9cd4f2", DR2: "#f0fcff",
    GL: "#fff49e"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = grid, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function layer(fn, edge = C.K) {
    cur = work; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = grid;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (work[i]) { grid[i] = work[i]; continue; }
        if (edge && (work[i - 1] || work[i + 1] || work[i - S] || work[i + S])) grid[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) work.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function glassHW(y) {
    if (y < 21 || y > 60) return 0;
    const t = (y - 21) / 39;
    // slightly flared diner juice glass
    return 14.8 - t * 4.4 + (t > 0.72 ? (t - 0.72) * 3.5 : 0);
  }

  function drawStraw(f) {
    layer(() => {
      const sway = Math.sin(f * Math.PI / 24) * 0.45;
      const p0x = 39, p0y = 25, p1x = 43, p1y = 14, p2x = 53 + sway, p2y = 11;
      const seg = (ax, ay, bx, by, tOff) => {
        const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
        const nx = -dy / len, ny = dx / len;
        for (let s = 0; s <= Math.ceil(len * 2); s++) {
          const t = s / (len * 2);
          for (let w = -2.1; w <= 2.1; w += 0.5) {
            const gx = Math.round(ax + dx * t + nx * w);
            const gy = Math.round(ay + dy * t + ny * w);
            const band = (((t + tOff) * 7.5 + w * 0.35) % 2 + 2) % 2;
            const col = band < 1
              ? (w < -0.6 ? C.ST2 : w > 0.8 ? C.ST0 : C.ST1)
              : (w < -0.5 ? C.G4 : w > 0.8 ? C.FM1 : C.ST3);
            put(gx, gy, col);
          }
        }
      };
      seg(p0x, p0y, p1x, p1y, 0);
      seg(p1x, p1y, p2x, p2y, 1.3);
      // bend joint ridges
      for (let d = -2; d <= 2; d++) put(p1x + d, p1y, C.ST0);
    });
  }

  function drawCarrotGarnish(f) {
    const sway = Math.sin(f * Math.PI / 24);
    // feathery green carrot leaves
    layer(() => {
      const frond = (ang, len) => {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let t = 0; t <= len; t += 0.5) {
          const u = t / len;
          const w = Math.sin(u * Math.PI) * 2.4;
          for (let s = -w; s <= w; s += 0.5) {
            const col = s < -0.4 ? C.LF2 : s > 0.7 ? C.LF0 : C.LF1;
            put(Math.round(23 + ca * t - sa * s), Math.round(18 + sa * t + ca * s), u > 0.75 && s < 0 ? C.LF3 : col);
          }
        }
      };
      frond(-2.45 + sway * 0.06, 11);
      frond(-1.8 + sway * 0.05, 13);
      frond(-1.2 + sway * 0.07, 9);
    });
    // tapered bright orange mini carrot perched on rim
    layer(() => {
      const ang = 2.08; // pointing down-left toward rim
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let t = 0; t <= 16; t += 0.5) {
        const u = t / 16;
        const hw = (1 - u * 0.72) * 3.8 * (u < 0.14 ? 0.65 + u * 2.5 : 1);
        for (let s = -hw; s <= hw; s += 0.5) {
          const lx = Math.round(24 + ca * t - sa * s);
          const ly = Math.round(17 + sa * t + ca * s);
          let col = s < -hw * 0.45 ? C.CT3 : s < 0.5 ? C.CT2 : s > hw * 0.55 ? C.CT0 : C.CT1;
          // carrot horizontal ridge grooves
          if (Math.abs((t % 4.0) - 2.0) < 0.35 && s > -1 && s < hw * 0.85) col = C.CT0;
          put(lx, ly, col);
        }
      }
    });
  }

  function drawGlass(f) {
    const ph = (f / 48) * Math.PI * 2;
    const waveOffset = (f / 48) * 60;
    layer(() => {
      for (let y = 21; y <= 60; y++) {
        const hw = glassHW(y);
        const xl = Math.round(34 - hw), xr = Math.round(34 + hw);
        for (let x = xl; x <= xr; x++) {
          const u = (x - 34) / hw;
          // thick molded base
          if (y >= 54) {
            const bd = y - 54;
            let col = C.G1;
            if (Math.abs(u) > 0.7) col = C.G0;
            else if (bd === 0) col = C.J0;
            else if (bd === 1) col = u < 0 ? C.J2 : C.J1;
            else if (bd === 2) col = C.J3;
            else if (bd === 3) col = C.G2;
            else if (bd === 4 && u < 0) col = C.G3;
            else if (bd >= 5) col = C.G0;
            put(x, y, col);
            continue;
          }
          // outer glass walls
          if (x <= xl + 1 || x >= xr - 1) {
            let col = x <= xl + 1 ? (x === xl ? C.G2 : C.G3) : (x === xr ? C.G0 : C.G1);
            if (y <= 23) col = C.G4;
            put(x, y, col);
            continue;
          }
          const surf = 26.2 + Math.sin(u * 3.4 + ph) * 1.45;
          if (y < surf) {
            if (y >= surf - 2.3) {
              put(x, y, y < surf - 1.1 ? C.FM2 : C.FM1);
            } else {
              put(x, y, Math.abs(u) > 0.72 ? C.G2 : C.G1);
            }
            continue;
          }
          // juicy bright orange veggie mix
          const d = (y - surf) / (54 - surf);
          const lit = -u * 0.45 - d * 0.42 + Math.sin(u * 4 + ph + d * 3) * 0.14;
          let col;
          if (y < surf + 2.0) col = u > 0.4 ? C.J4 : C.FM0;
          else if (lit > 0.28) col = C.J5;
          else if (lit > 0.05) col = C.J4;
          else if (lit > -0.22) col = C.J3;
          else if (lit > -0.52) col = C.J2;
          else if (lit > -0.78) col = C.J1;
          else col = C.J0;

          // pulp micro flecks
          const seed = (x * 23 + y * 11) % 37;
          if (seed === 0 && d > 0.1 && d < 0.9) col = C.J5;
          if (seed === 13 && d > 0.15 && d < 0.85) col = C.J1;

          // warm moving light ribbon
          const sw = Math.sin(((x + y * 0.6) - waveOffset) * 0.15);
          if (sw > 0.82 && u < 0.45) col = col === C.J4 ? C.J5 : C.J4;

          // crisp glass specular bars
          if (x >= xl + 3 && x <= xl + 4 && y >= 24 && y <= 52) {
            col = y % 7 === 0 ? col : C.G4;
          }
          if (x === xr - 3 && y >= 27 && y <= 50 && y % 2 === 0) col = C.G3;
          put(x, y, col);
        }
      }
      // top rim ellipse
      for (let a = 0; a < 90; a++) {
        const ang = (a / 90) * Math.PI * 2;
        put(Math.round(34 + Math.cos(ang) * 15.2), Math.round(21.5 + Math.sin(ang) * 2.7), Math.sin(ang) > 0 ? C.G4 : C.G2);
      }
    });
  }

  function drawDroplets(f) {
    const drops = [[26, 32, 2], [41, 35, 1], [29, 44, 2], [38, 49, 1], [25, 48, 1], [43, 41, 1]];
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy, sz] = drops[i];
      const slide = i === 2 ? Math.floor((f % 48) / 24) : 0;
      const glint = (f + i * 8) % 24 < 6;
      if (sz === 2) {
        put(dx, dy + slide + 2, C.DR0); put(dx + 1, dy + slide + 2, C.DR0);
        put(dx, dy + slide, glint ? C.G4 : C.DR2); put(dx + 1, dy + slide, C.DR1);
        put(dx, dy + slide + 1, C.DR1); put(dx + 1, dy + slide + 1, C.DR0);
      } else {
        put(dx, dy + slide + 1, C.DR0);
        put(dx, dy + slide, glint ? C.G4 : C.DR2);
      }
    }
  }

  function sparkle(x, y, r) {
    if (r < 1) return;
    put(x, y, C.G4);
    for (let k = 1; k <= r; k++) {
      put(x - k, y, k === r ? C.GL : C.G4);
      put(x + k, y, k === r ? C.GL : C.G4);
      put(x, y - k, k === r ? C.GL : C.G4);
      put(x, y + k, k === r ? C.GL : C.G4);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    grid.fill(0);
    drawStraw(f);
    drawGlass(f);
    drawCarrotGarnish(f);
    drawDroplets(f);
    const s1 = f < 7 ? [0, 1, 2, 3, 2, 1, 0][f] : 0;
    const s2 = ((f + 24) % 48) < 6 ? [0, 1, 2, 2, 1, 0][(f + 24) % 48] : 0;
    sparkle(50, 31, s1);
    sparkle(16, 44, s2);
    dst.set(grid);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return drink_veggie_juice_16bit;
},
function(){
const drink_sparkling_water_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    CP0: "#24486c", CP1: "#3c7ab0", CP2: "#6ab4e2", CP3: "#b2e2ff", CP4: "#ffffff",
    W0: "#225a82", W1: "#3886b4", W2: "#66b8e0", W3: "#9cdcf5", W4: "#d0f2ff", W5: "#f4fdff",
    B0: "#58b0d8", B1: "#b2ecff", B2: "#ffffff",
    G0: "#487498", G1: "#8cc2de", G2: "#def6ff",
    LB0: "#2a6e98", LB1: "#5aa8d2", LB2: "#bce8fa",
    SP: "#e0faff"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function bottleHW(y) {
    if (y < 11 || y > 62) return 0;
    if (y <= 17) return 4.6;
    if (y <= 26) {
      const t = (y - 17) / 9;
      return 4.6 + Math.pow(t, 0.72) * 7.4;
    }
    if (y <= 55) {
      // slim contoured sparkling bottle waist
      const t = (y - 26) / 29;
      return 12.0 - Math.sin(t * Math.PI) * 1.15;
    }
    const t = (y - 55) / 7;
    return 12.0 - t * t * 3.0;
  }

  // Deterministic bubble stream definitions (no text, pure clear fizz)
  const bubbles = [
    { u: -0.52, spd: 2, ph: 0, sz: 2 },
    { u: -0.22, spd: 1, ph: 9, sz: 1 },
    { u: 0.14,  spd: 2, ph: 17, sz: 2 },
    { u: 0.45,  spd: 1, ph: 4, sz: 1 },
    { u: -0.35, spd: 1, ph: 24, sz: 1 },
    { u: 0.02,  spd: 2, ph: 33, sz: 1 },
    { u: 0.30,  spd: 2, ph: 21, sz: 2 },
    { u: -0.10, spd: 1, ph: 39, sz: 1 },
    { u: -0.60, spd: 1, ph: 14, sz: 1 },
    { u: 0.56,  spd: 2, ph: 30, sz: 1 },
    { u: -0.05, spd: 2, ph: 6, sz: 2 },
    { u: 0.24,  spd: 1, ph: 43, sz: 1 },
    { u: -0.44, spd: 2, ph: 37, sz: 1 },
    { u: 0.38,  spd: 1, ph: 28, sz: 1 }
  ];

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sheen = ((f / 48) * 58 - 10);
    buf.fill(0);

    // slim vertical bottle slightly leaning? Upright classic sleek bottle centered at x=34 (height 56px = 82% occupancy!)
    part(() => {
      for (let y = 11; y <= 61; y++) {
        const hw = bottleHW(y);
        const xl = Math.round(34 - hw), xr = Math.round(34 + hw);
        for (let x = xl; x <= xr; x++) {
          const u = (x - 34) / hw;
          // knurled metallic blue-silver cap
          if (y <= 10) continue;
          if (y <= 16) {
            let col = u < -0.35 ? C.CP3 : u < 0.2 ? C.CP2 : u < 0.65 ? C.CP1 : C.CP0;
            if (x % 2 === 0 && y >= 12 && y <= 15) col = u < 0 ? C.CP4 : C.CP0;
            if (y === 11 && u < 0.4) col = C.CP4;
            if (y === 16) col = C.CP0;
            dot(x, y, col);
            continue;
          }
          // cap collar ring
          if (y === 17 || y === 18) {
            dot(x, y, y === 17 ? C.CP1 : C.CP3);
            if (u > 0.45) dot(x, y, C.CP0);
            continue;
          }
          // bottle bottom molded petals
          if (y >= 56) {
            const bd = y - 56;
            let col = C.W2;
            if (Math.abs(u) > 0.72) col = C.W0;
            else if (Math.abs(u) < 0.22 || (Math.abs(u) > 0.45 && Math.abs(u) < 0.62)) {
              col = bd < 3 ? C.W4 : C.W1;
            } else {
              col = bd < 2 ? C.W1 : C.W0;
            }
            if (bd === 5) col = C.W0;
            if (bd === 1 && u > -0.6 && u < -0.15) col = C.W5;
            dot(x, y, col);
            continue;
          }
          // air pocket above water meniscus
          const meniscus = 22.2 + Math.sin(u * 4 + ph) * 0.7;
          if (y < meniscus) {
            dot(x, y, u < -0.45 ? C.G2 : u > 0.55 ? C.G0 : C.G1);
            continue;
          }
          // translucent pale sky-blue water
          const d = (y - meniscus) / (56 - meniscus);
          let col;
          if (y < meniscus + 1.8) col = C.W5;
          else if (u > 0.65) col = C.W0;
          else if (u > 0.32) col = C.W1;
          else if (u < -0.45) col = d > 0.8 ? C.W2 : C.W4;
          else col = d > 0.7 ? C.W2 : C.W3;

          // minimal abstract wave accent ribbon (zero text!)
          if (y >= 36 && y <= 43) {
            const wy = y - 39.5;
            const wave = Math.sin(u * 3.8 + 0.5) * 1.1;
            if (Math.abs(wy - wave) < 0.85) col = C.W5;
            else if (Math.abs(wy - wave) < 2.2) col = u > 0.55 ? C.LB0 : C.LB2;
            else if (y === 36 || y === 43) col = u > 0.5 ? C.LB0 : C.LB1;
          }

          // moving vertical shimmer highlight
          if (Math.abs((y + x * 0.4) - (sheen + 16)) < 2.0 && u < 0.5) {
            col = col === C.W4 ? C.W5 : col === C.W3 ? C.W4 : col;
          }
          // molded glass reflection ribs
          if (x >= xl + 2 && x <= xl + 3 && y >= 21 && y <= 55) col = C.W5;
          if (x === xl + 5 && y >= 25 && y <= 51 && y % 3 !== 0) col = C.W4;
          if (x === xr - 2 && y >= 23 && y <= 54 && y % 2 === 0) col = C.W4;
          dot(x, y, col);
        }
      }
      // molded glass lip highlight at top of cap
      for (let x = 30; x <= 38; x++) dot(x, 10, x < 35 ? C.CP3 : C.CP1);
    });

    // Draw lively rising bubbles inside water column (y=55 -> y=23)
    const hSpan = 32;
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const prog = ((f * b.spd * 2 + b.ph * 1.6) % 96) / 96; // 0..1 repeating cleanly across 48f
      const by = Math.round(54 - prog * hSpan);
      const hw = bottleHW(by) - 2.5;
      const wobble = Math.sin(prog * Math.PI * 4 + i * 1.7) * 1.2;
      const bx = Math.round(34 + b.u * hw + wobble);
      if (by < 23 || by > 54) continue;
      if (b.sz === 2) {
        dot(bx, by, C.B2); dot(bx + 1, by, C.B1);
        dot(bx, by + 1, C.B1); dot(bx + 1, by + 1, C.B0);
      } else {
        dot(bx, by, (f + i) % 4 === 0 ? C.B2 : C.B1);
      }
    }

    // Crisp fizz sparkle crown right at meniscus
    for (let k = 0; k < 5; k++) {
      const fx = 28 + k * 3 + ((f + k * 3) % 2);
      const pop = (f + k * 9) % 12 < 4 ? -1 : 0;
      dot(fx, 22 + pop, C.B2);
    }

    // Subtle condensation beads outside left & right walls
    dot(22, 33, C.G2); dot(22, 34, C.W1);
    dot(45, 47, C.G2); dot(45, 48, C.W1);

    // Sparkling cool glints flanking the slim bottle so silhouette sparkles
    const spA = f < 7 ? [0, 1, 2, 3, 2, 1, 0][f] : 0;
    const spB = ((f + 24) % 48) < 7 ? [0, 1, 2, 3, 2, 1, 0][(f + 24) % 48] : 0;
    const spC = ((f + 12) % 48) < 6 ? [0, 1, 2, 2, 1, 0][(f + 12) % 48] : 0;
    const drawGlint = (gx, gy, r) => {
      if (r <= 0) return;
      dot(gx, gy, C.CP4);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? C.W3 : C.CP4;
        dot(gx - k, gy, col); dot(gx + k, gy, col);
        dot(gx, gy - k, col); dot(gx, gy + k, col);
      }
    };
    drawGlint(16, 28, spA);
    drawGlint(52, 40, spB);
    drawGlint(18, 49, spC);

    // Tiny floating cool aura drops on shoulders
    const drY = Math.round(Math.sin(ph) * 1.5);
    dot(20, 21 + drY, C.B2); dot(20, 22 + drY, C.W2);
    dot(48, 24 - drY, C.B2); dot(48, 25 - drY, C.W2);

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return drink_sparkling_water_16bit;
},
function(){
const drink_apple_cider_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    G0: "#586882", G1: "#90aac4", G2: "#c8e0f2", G3: "#eaf6ff", G4: "#ffffff",
    A0: "#59220a", A1: "#8f3810", A2: "#c45c16", A3: "#e88a24", A4: "#ffbc44", A5: "#ffe488",
    FM0: "#ffda78", FM1: "#fff2bd", FM2: "#fffdf0",
    AP0: "#6e101c", AP1: "#b8202c", AP2: "#e84248", AP3: "#ff9288",
    FL0: "#d6c8a8", FL1: "#f2ead4", FL2: "#fffdf6", SD: "#522a16",
    I0: "#9ebcd0", I1: "#d4eef8", I2: "#f5fcff",
    B0: "#ffd870", B1: "#fff4b8", B2: "#ffffff"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = lay; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function ciderHW(y) {
    if (y < 22 || y > 60) return 0;
    const t = (y - 22) / 38;
    // sturdy tapered faceted tumbler glass
    return 18.2 - t * 4.4;
  }

  const fizz = [
    { u: -0.68, spd: 2, ph: 2, sz: 1 },
    { u: -0.45, spd: 1, ph: 11, sz: 2 },
    { u: -0.18, spd: 2, ph: 20, sz: 1 },
    { u: 0.08,  spd: 2, ph: 7, sz: 2 },
    { u: 0.32,  spd: 1, ph: 31, sz: 1 },
    { u: 0.58,  spd: 2, ph: 15, sz: 1 },
    { u: -0.58, spd: 1, ph: 38, sz: 1 },
    { u: -0.30, spd: 2, ph: 27, sz: 2 },
    { u: 0.22,  spd: 2, ph: 41, sz: 1 },
    { u: 0.48,  spd: 1, ph: 6, sz: 2 },
    { u: -0.04, spd: 1, ph: 18, sz: 1 },
    { u: 0.66,  spd: 2, ph: 35, sz: 1 }
  ];

  function drawAppleSlice(cx, cy, ang) {
    part(() => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let j = -11; j <= 5; j++) {
        for (let i = -12; i <= 12; i++) {
          const r = Math.hypot(i / 1.08, (j + 1) / 0.92);
          if (r > 11.2 || j > 2.8) continue;
          const x = Math.round(cx + i * ca - j * sa);
          const y = Math.round(cy + i * sa + j * ca);
          let col;
          if (r > 9.0) {
            col = i > 5 ? C.AP0 : i < -5 ? C.AP3 : j < -6 ? C.AP2 : C.AP1;
          } else {
            col = j > 0.5 ? C.FL0 : i < -2 ? C.FL2 : C.FL1;
            if ((Math.abs(i) === 2 || Math.abs(i) === 3) && (j === -3 || j === -4)) col = C.SD;
          }
          dot(x, y, col);
        }
      }
    });
  }

  function drawIce(cx, cy, tilt, sz) {
    part(() => {
      const ca = Math.cos(tilt), sa = Math.sin(tilt);
      const r = sz || 4.2;
      for (let j = -Math.ceil(r); j <= Math.ceil(r); j++) {
        for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) {
          if (Math.abs(i) + Math.abs(j) > r * 1.55) continue;
          const x = Math.round(cx + i * ca - j * sa);
          const y = Math.round(cy + i * sa + j * ca);
          let col = C.I1;
          if (i < -0.5 && j < -0.5) col = C.I2;
          else if (i > 1.2 || j > 1.2) col = C.I0;
          if (i === -Math.floor(r - 1) && j <= 1) col = C.G4;
          if (j === -Math.floor(r - 1) && i <= 1) col = C.G4;
          dot(x, y, col);
        }
      }
    }, C.A1);
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // Back apple slices perched crisply out of top rim!
    const bob1 = Math.sin(ph) * 1.1;
    const bob2 = Math.cos(ph) * 1.0;
    drawAppleSlice(43, 19 + bob1, 0.55);
    drawAppleSlice(25, 22 + bob2, -0.58);

    // Faceted glass body + rich amber cider + foam collar
    part(() => {
      const shim = (f / 48) * 60 - 10;
      for (let y = 22; y <= 60; y++) {
        const hw = ciderHW(y);
        const xl = Math.round(34 - hw), xr = Math.round(34 + hw);
        for (let x = xl; x <= xr; x++) {
          const u = (x - 34) / hw;
          // thick amber-lit glass bottom
          if (y >= 54) {
            const bd = y - 54;
            let col = C.G1;
            if (Math.abs(u) > 0.72) col = C.G0;
            else if (bd === 0) col = C.A0;
            else if (bd === 1) col = u < 0 ? C.A3 : C.A1;
            else if (bd === 2) col = C.A4;
            else if (bd === 3) col = C.G2;
            else if (bd === 4 && u < 0) col = C.G3;
            else if (bd >= 5) col = C.G0;
            dot(x, y, col);
            continue;
          }
          // glass walls
          if (x <= xl + 1 || x >= xr - 1) {
            let col = x <= xl + 1 ? (x === xl ? C.G2 : C.G3) : (x === xr ? C.G0 : C.G1);
            if (y <= 24) col = C.G4;
            dot(x, y, col);
            continue;
          }
          const surf = 27.6 + Math.sin(u * 4.2 + ph) * 1.0;
          if (y < surf) {
            // fizzy golden foam crest
            if (y >= surf - 3.2) {
              const bump = ((x * 5 + (f >> 2)) % 3 === 0) ? 1 : 0;
              dot(x, y, y < surf - 2.0 - bump * 0.5 ? C.FM2 : y < surf - 1.0 ? C.FM1 : C.FM0);
            } else {
              dot(x, y, Math.abs(u) > 0.76 ? C.G2 : C.G1);
            }
            continue;
          }
          // amber cider with subtle vertical glass facet bands
          const d = (y - surf) / (54 - surf);
          const facet = Math.abs((u * 3) % 1) < 0.16 ? 0.12 : 0;
          const lum = -u * 0.42 - d * 0.46 + facet;
          let col;
          if (lum > 0.25) col = C.A5;
          else if (lum > 0.04) col = C.A4;
          else if (lum > -0.22) col = C.A3;
          else if (lum > -0.52) col = C.A2;
          else if (lum > -0.78) col = C.A1;
          else col = C.A0;

          if (Math.abs((x + y * 0.5) - (shim + 26)) < 2.1 && u < 0.55) {
            col = col === C.A4 ? C.A5 : col === C.A3 ? C.A4 : col;
          }
          if (x >= xl + 3 && x <= xl + 4 && y >= 25 && y <= 52) col = y % 7 === 0 ? col : C.G4;
          if (x === xr - 3 && y >= 28 && y <= 50 && y % 2 === 0) col = C.G3;
          dot(x, y, col);
        }
      }
      for (let a = 0; a < 96; a++) {
        const ang = (a / 96) * Math.PI * 2;
        dot(Math.round(34 + Math.cos(ang) * 18.4), Math.round(22.5 + Math.sin(ang) * 2.8), Math.sin(ang) > 0 ? C.G4 : C.G2);
      }
    });

    // Two staggered asymmetric crisp ice cubes floating inside the cider
    drawIce(27, 29 + bob2, -0.32, 3.8);
    drawIce(40, 35 + bob1, 0.42, 3.5);

    // Lively chains of fizzy cider bubbles rising from bottom to rim!
    for (let i = 0; i < fizz.length; i++) {
      const b = fizz[i];
      const prog = ((f * b.spd * 2 + b.ph * 1.6) % 96) / 96;
      const by = Math.round(52 - prog * 25);
      const hw = ciderHW(by) - 3;
      const bx = Math.round(34 + b.u * hw + Math.sin(prog * Math.PI * 4 + i) * 1.1);
      if (by < 27 || by > 52) continue;
      if (b.sz === 2) {
        dot(bx, by, C.B2); dot(bx + 1, by, C.B1);
        dot(bx, by + 1, C.B1); dot(bx + 1, by + 1, C.B0);
      } else {
        dot(bx, by, (f + i) % 3 === 0 ? C.B2 : C.B1);
      }
    }

    // Popping carbonation droplets leaping above the rim!
    for (let p = 0; p < 5; p++) {
      const age = (f + p * 9) % 16;
      if (age >= 10) continue;
      const px0 = 24 + p * 5 + (p % 2 ? 1 : -1);
      const py0 = Math.round(22 - age * 1.15 + age * age * 0.08);
      dot(px0, py0, age < 4 ? C.B2 : C.B1);
      if (age === 1 || age === 2) {
        dot(px0 - 1, py0, C.B1); dot(px0 + 1, py0, C.B1);
      }
    }

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return drink_apple_cider_16bit;
},
function(){
const ani_beagle_dog_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    W0: "#9ca2b8", W1: "#c8cedf", W2: "#ebeff7", W3: "#fffefd",
    T0: "#6a3418", T1: "#9c5224", T2: "#ce7836", T3: "#eba65a", T4: "#ffd28e",
    B0: "#1e1a26", B1: "#333042", B2: "#4d4b64",
    N0: "#18141e", N1: "#3d3b4c",
    PK: "#ee788a", PKD: "#b44258",
    CL0: "#821c2c", CL1: "#cc303c", CL2: "#ff666a", GD: "#ffd454", GDD: "#c48c20"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function ell(cx, cy, rx, ry, colFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, colFn(u, v, x, y));
      }
    }
  }

  function capsule(ax, ay, bx, by, r0, r1, colFn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, colFn(t, ex / (r || 1), ey / (r || 1)));
      }
    }
  }

  function drawTail(ang) {
    part(() => {
      const bx = 45, by = 45;
      for (let s = 0; s <= 18; s++) {
        const t = s / 18;
        const curve = Math.sin(t * 1.45) * 3.5;
        const tx = bx + Math.sin(ang) * s * 0.72 + t * 5 + curve * 0.35;
        const ty = by - Math.cos(ang * 0.65) * s * 0.92;
        const r = 3.2 - t * 0.8 + (t > 0.65 ? 0.35 : 0);
        ell(tx, ty, r, r, (u, v) => {
          // iconic white tail tip!
          if (t > 0.42) return u + v > 0.5 ? C.W0 : u < -0.25 && v < -0.1 ? C.W3 : C.W2;
          return u + v > 0.45 ? C.B0 : t < 0.25 ? C.B2 : C.B1;
        });
      }
    });
  }

  function drawBody(breath) {
    // back far leg
    part(() => {
      ell(40, 52, 6.2, 6.8, (u, v) => v > 0.3 ? C.T0 : C.T1);
      ell(38, 56, 4.2, 2.5, (u, v) => v > 0.2 ? C.W0 : C.W1);
    });
    // torso with classic beagle black saddle + tan edges + white chest/belly
    part(() => {
      capsule(27, 41 + breath, 41, 47, 9.6, 10.2, (t, ex, ey) => {
        // black saddle across upper back & middle flank
        if (t > 0.24 && t < 0.95 && ey < 0.42) {
          if (ey < -0.5 && t < 0.7) return C.B2;
          return ey > 0.15 ? C.B0 : C.B1;
        }
        // white fluffy chest front
        if (t < 0.42 && ey > -0.28) {
          return ey > 0.55 ? C.W0 : ex < -0.25 ? C.W3 : C.W2;
        }
        // chestnut-tan border patch
        if (ey > 0.48) return C.T0;
        return ey < -0.2 ? C.T3 : C.T2;
      });
      // plush chest fluff contour
      ell(25, 43 + breath, 5.8, 7.2, (u, v) => {
        if (u > 0.55 || v > 0.55) return C.W1;
        if (u < -0.25 && v < 0.2) return C.W3;
        return C.W2;
      });
    });
    // seated haunch + white hind paw
    part(() => {
      ell(42, 49, 7.2, 8.2, (u, v) => {
        if (v < -0.15 && u > -0.5) return u > 0.35 ? C.B0 : C.B1;
        if (v > 0.5) return C.T0;
        return u < -0.2 ? C.T3 : C.T2;
      });
      ell(38, 57.5, 4.8, 2.7, (u, v) => v > 0.35 ? C.W0 : u < -0.2 ? C.W3 : C.W2);
      px(35, 58, C.W0); px(37, 58, C.W0);
    });
    // front legs (tan upper, crisp white socks & paws)
    part(() => {
      capsule(28, 45, 29, 57, 3.2, 3.0, (t, ex) => t > 0.58 ? (ex > 0.35 ? C.W0 : C.W2) : (ex > 0.35 ? C.T0 : C.T1));
      ell(27.5, 57.8, 3.6, 2.2, (u, v) => v > 0.3 ? C.W0 : C.W1);
    });
    part(() => {
      capsule(22, 44, 21.5, 57, 3.4, 3.1, (t, ex) => t > 0.55 ? (ex > 0.3 ? C.W1 : ex < -0.35 ? C.W3 : C.W2) : (ex > 0.3 ? C.T1 : C.T2));
      ell(20.5, 58.2, 4.2, 2.5, (u, v) => v > 0.35 ? C.W0 : u < -0.2 ? C.W3 : C.W2);
      px(18, 59, C.W0); px(20, 59, C.W0);
    });
    // smart red collar with gold tag!
    part(() => {
      for (let i = -8; i <= 8; i++) {
        const y = 34 + breath + Math.round((i * i) / 42);
        const x = 25.5 + i;
        px(x, y, i < -2 ? C.CL2 : i > 3 ? C.CL0 : C.CL1);
        px(x, y + 1, i > 2 ? C.CL0 : C.CL1);
      }
      ell(20, 38 + breath, 2.0, 2.1, (u, v) => u + v < -0.3 ? C.GD : u + v > 0.5 ? C.GDD : C.GD);
      px(19, 37 + breath, C.W3);
    }, C.K);
  }

  function drawBackEar(bounce) {
    part(() => {
      capsule(16, 17 + bounce, 12.5, 31 + bounce * 1.3, 4.2, 4.6, (t, ex) => ex > 0.3 ? C.T0 : C.T1);
    });
  }

  function drawHead(bob, sniff, blink) {
    const hy = 22 + bob;
    // round domed tricolor beagle head
    part(() => {
      ell(25, hy, 11.4, 10.6, (u, v) => {
        // classic white blaze up forehead between eyes
        if (Math.abs(u + 0.25) < 0.17 - Math.max(0, v) * 0.05 && v < 0.35) return v < -0.4 ? C.W3 : C.W2;
        // black upper crown mask
        if (v < -0.32 && u > -0.15) return C.B1;
        // tan cheek & brow coat
        if (v > 0.65) return C.T0;
        if (u + v < -0.38) return C.T3;
        return u > 0.4 ? C.T1 : C.T2;
      });
      // plush rounded white muzzle projecting left!
      ell(13.5, hy + 4 + sniff * 0.6, 6.8, 5.1, (u, v) => {
        if (v > 0.52) return C.W0;
        if (v < -0.25 && u < 0.25) return C.W3;
        return C.W2;
      });
      // happy pink tongue peek!
      if (sniff >= 0) {
        ell(13, hy + 8.1, 2.2, 1.8, (u, v) => v > 0.35 ? C.PKD : C.PK);
      }
      // cute smile crease
      for (let k = 0; k < 7; k++) {
        px(10 + k, hy + 6.7 + (k > 3 ? 0 : k > 1 ? 1 : 0), C.K);
      }
      // shiny sniffing black button nose!
      ell(9.2, hy + 2.2 + sniff, 2.6, 2.1, (u, v) => u < -0.1 && v < -0.1 ? C.N1 : C.N0);
      px(8, hy + 1 + sniff, C.W3);
      // cute warm expressive brow dot
      px(19, hy - 3, C.T4); px(20, hy - 3, C.T4);
      // big dark glossy puppy eye
      if (blink) {
        for (let dx = 0; dx < 4; dx++) px(17 + dx, hy + (dx === 0 || dx === 3 ? 1 : 0), C.K);
      } else {
        ell(18.8, hy - 0.1, 2.4, 2.6, () => C.N0);
        px(18, hy - 1, C.W3);
        px(19, hy - 1, C.W2);
        px(19, hy + 1, C.T2);
      }
    });
  }

  function drawFrontEar(bounce) {
    // signature LONG velvety drooping beagle ear!
    part(() => {
      capsule(29, 17 + bounce, 34, 34 + bounce * 1.4, 4.6, 6.2, (t, ex, ey) => {
        if (ex > 0.42 || t > 0.85) return C.T0;
        if (ex < -0.28 && t > 0.15 && t < 0.78) return C.T3;
        return t > 0.5 ? C.T1 : C.T2;
      });
      // soft ear fold line
      for (let s = 0; s < 10; s++) {
        px(30 + Math.round(s * 0.25), 21 + bounce + s, C.T1);
      }
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // energetic wagging tail! (4 rapid cycles per 48f loop)
    const wag = Math.sin(ph * 4) * 0.62;
    const breath = Math.round(Math.sin(ph * 2) * 0.6);
    const bob = Math.sin(ph * 2 - 0.4) * 0.75;
    const bounce = Math.sin(ph * 2 - 0.9) * 1.1;
    // cute sniffing nose pulse bursts
    const sniff = ((f >= 6 && f < 14) || (f >= 28 && f < 36)) ? ((f % 4 < 2) ? -1 : 0) : 0;
    const blink = f === 21 || f === 22;

    drawTail(wag);
    drawBackEar(bounce);
    drawBody(breath);
    drawHead(bob, sniff, blink);
    drawFrontEar(bounce);

    // joyful tiny sniff puff / motion lines near tail & nose
    if (sniff === -1) {
      px(5, 22 + Math.round(bob), C.W3);
      px(4, 24 + Math.round(bob), C.W2);
    }
    if (Math.abs(wag) > 0.48) {
      const mx = wag > 0 ? 59 : 41;
      px(mx, 28, C.W2); px(mx + (wag > 0 ? 1 : -1), 30, C.W1);
    }

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_beagle_dog_16bit;
},
function(){
const ani_american_shorthair_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    S0: "#545d72", S1: "#7f8aa0", S2: "#b0bacd", S3: "#d8dfec", S4: "#f7f9fc",
    ST0: "#1e1b29", ST1: "#333146",
    P0: "#c86c82", P1: "#f09fb2", P2: "#ffd4df",
    E0: "#286634", E1: "#52ad48", E2: "#9ee25e", E3: "#e8ff9c",
    W: "#ffffff", WH: "#dfe5f0"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }
  function tri(p0, p1, p2, fn) {
    const minY = Math.floor(Math.min(p0[1], p1[1], p2[1]));
    const maxY = Math.ceil(Math.max(p0[1], p1[1], p2[1]));
    const minX = Math.floor(Math.min(p0[0], p1[0], p2[0]));
    const maxX = Math.ceil(Math.max(p0[0], p1[0], p2[0]));
    const s = (ax, ay, bx, by, cx, cy) => (ax - cx) * (by - cy) - (bx - cx) * (ay - cy);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d1 = s(x, y, p0[0], p0[1], p1[0], p1[1]);
        const d2 = s(x, y, p1[0], p1[1], p2[0], p2[1]);
        const d3 = s(x, y, p2[0], p2[1], p0[0], p0[1]);
        const neg = (d1 < 0) || (d2 < 0) || (d3 < 0);
        const pos = (d1 > 0) || (d2 > 0) || (d3 > 0);
        if (!(neg && pos)) dot(x, y, fn(x, y));
      }
    }
  }

  function drawTail(ph) {
    part(() => {
      // gracefully curving long ringed tabby tail wrapping right & upward
      const sway = Math.sin(ph) * 4.2;
      for (let s = 0; s <= 34; s++) {
        const t = s / 34;
        const tx = 40 + Math.sin(t * 2.15) * 14.5 + t * t * sway;
        const ty = 55 - t * 24 - Math.sin(t * Math.PI * 0.9) * 5 + Math.cos(ph) * t * 2.4;
        const r = 3.6 - t * 0.7;
        const ring = Math.floor(s / 4.2) % 2 === 0;
        ell(tx, ty, r, r, (u, v) => {
          if (t > 0.88 || ring) return v > 0.35 ? C.ST0 : C.ST1;
          if (v > 0.4) return C.S0;
          if (u < -0.25 && v < -0.2) return C.S3;
          return C.S2;
        });
      }
    });
  }

  function drawBody(breath) {
    // plump seated silver tabby body with classic bullseye/marble swirl!
    part(() => {
      ell(33, 47 + breath * 0.5, 13.8, 12.2, (u, v, x, y) => {
        // snowy soft fluffy chest bib in front-left
        if (u < -0.05 && v < 0.25 && Math.hypot((u + 0.35) * 1.1, v + 0.15) < 0.62) {
          return u < -0.45 && v < -0.15 ? C.S4 : C.S3;
        }
        // iconic bold black American Shorthair marble swirl ("bullseye") on side!
        const su = u - 0.32, sv = v - 0.12;
        const sr = Math.hypot(su * 1.15, sv * 1.0);
        if ((sr > 0.22 && sr < 0.39) || (sr > 0.56 && sr < 0.74) || (sr < 0.11)) {
          return v > 0.3 ? C.ST0 : C.ST1;
        }
        // neck collar dark stripe bands
        if (v < -0.58 && (Math.abs(u + 0.2) < 0.35 || Math.abs(u - 0.25) < 0.22)) {
          return C.ST1;
        }
        if (u > 0.58 || v > 0.65) return C.S0;
        if (u + v < -0.55) return C.S3;
        return u > 0.18 ? C.S1 : C.S2;
      });
    });
    // neat tucked front paws side by side
    for (const px0 of [23, 32]) {
      part(() => {
        ell(px0, 57.5, 4.4, 3.0, (u, v) => v > 0.38 ? C.S0 : u < -0.2 && v < 0 ? C.S4 : C.S3);
        // subtle tabby toe stripe lines
        dot(px0 - 1, 58, C.S1);
        dot(px0 + 1, 58, C.S1);
      });
    }
  }

  function drawHead(bob, earFlick, blink) {
    const hy = 25 + bob;
    // crisp triangular ears with pink insides
    part(() => {
      tri([19, hy - 8], [16, hy - 18], [26, hy - 12], (x, y) => {
        if (x > 19 && x < 24 && y > hy - 14 && y < hy - 9) return y > hy - 11 ? C.P1 : C.P2;
        return x < 18 ? C.ST1 : C.S1;
      });
      // left ear pink inner fur
      tri([19, hy - 10], [18, hy - 14.5], [23, hy - 11], () => C.P1);
      dot(20, hy - 11, C.P2);
    });
    part(() => {
      tri([36, hy - 12], [44 - earFlick, hy - 18 + earFlick], [43, hy - 7], (x, y) => {
        if (x > 37 && x < 42 && y > hy - 14 && y < hy - 9) return C.P0;
        return x > 41 ? C.ST0 : C.S0;
      });
      tri([37.5, hy - 11], [41.5 - earFlick, hy - 14.5 + earFlick], [41.5, hy - 9.5], () => C.P0);
    });
    // round plump silver tabby head!
    part(() => {
      ell(30.5, hy, 14.2, 12.2, (u, v) => {
        // lower muzzle / chin bright silver-white
        if (v > 0.25 && Math.abs(u + 0.05) < 0.42) return v > 0.65 ? C.S3 : C.S4;
        // crisp classic black forehead "M" tabby marking!
        const ax = Math.abs(u + 0.05);
        if (v < -0.25 && v > -0.82) {
          if (Math.abs(ax - 0.14) < 0.07 || Math.abs(ax - 0.34) < 0.07) return C.ST1;
        }
        // horizontal cheek tabby stripes tapered cleanly inside cheek curve
        if (Math.abs(u + 0.05) > 0.56 && Math.abs(u + 0.05) < 0.88 && (Math.abs(v - 0.08) < 0.07 || Math.abs(v - 0.36) < 0.07)) {
          return C.ST0;
        }
        if (u > 0.6 || v > 0.72) return C.S0;
        if (u + v < -0.45) return C.S3;
        return u > 0.15 ? C.S1 : C.S2;
      });

      // big luminous round emerald-green eyes!
      const drawEye = (ex, ey) => {
        if (blink) {
          for (let dx = -3; dx <= 3; dx++) dot(ex + dx, ey + (Math.abs(dx) === 3 ? 0 : 1), C.ST0);
          dot(ex - 4, ey, C.ST0); dot(ex + 4, ey, C.ST0);
          return;
        }
        ell(ex, ey, 3.6, 3.6, (u, v) => {
          if (u * u + v * v > 0.85) return C.ST0;
          if (v < -0.35) return C.E0;
          if (v > 0.35) return C.E2;
          return C.E1;
        });
        // crisp vertical slit pupil & shiny catchlights
        for (let dy = -2; dy <= 2; dy++) dot(ex, ey + dy, C.ST0);
        dot(ex - 1, ey - 1, C.ST0); dot(ex + 1, ey - 1, C.ST0);
        dot(ex - 1, ey, C.ST0);
        dot(ex - 1, ey - 1, C.W);
        dot(ex - 2, ey - 1, C.W);
        dot(ex + 1, ey + 2, C.E3);
      };
      drawEye(24, hy + 0.5);
      drawEye(35.5, hy + 0.5);

      // cute rosy triangular pink nose + classic 'w' mouth
      dot(29, hy + 4, C.P1); dot(30, hy + 4, C.P1);
      dot(29, hy + 5, C.P0); dot(30, hy + 5, C.P2);
      dot(29, hy + 6, C.ST0); dot(30, hy + 6, C.ST0);
      dot(27, hy + 7, C.ST0); dot(28, hy + 7, C.ST0);
      dot(31, hy + 7, C.ST0); dot(32, hy + 7, C.ST0);
      dot(26, hy + 6, C.ST1); dot(33, hy + 6, C.ST1);
    });

    // delicate crisp whiskers sticking outside cheeks!
    for (const [dir, bx] of [[-1, 18], [1, 42]]) {
      for (let k = 0; k < 6; k++) {
        dot(bx + dir * k, hy + 4 - (k > 3 ? 1 : 0), k < 4 ? C.S1 : C.S0);
        dot(bx + dir * k, hy + 7 + (k > 3 ? 1 : 0), k < 4 ? C.S1 : C.S0);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const breath = Math.sin(ph * 2);
    const bob = Math.sin(ph * 2 - 0.3) * 0.65;
    const earFlick = (f >= 32 && f <= 35) ? 2 : 0;
    const blink = f === 16 || f === 17 || f === 18;

    drawTail(ph);
    drawBody(breath);
    drawHead(bob, earFlick, blink);

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_american_shorthair_16bit;
},
function(){
const ani_munchkin_cat_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    C0: "#8f6242", C1: "#bd8d64", C2: "#e0b88e", C3: "#f5dcb8", C4: "#fff6e6",
    W0: "#cbb9a2", W1: "#ede2d2", W2: "#fffdf8",
    P0: "#c8687a", P1: "#f099aa", P2: "#ffd2dc",
    E0: "#241820", E1: "#583420", E2: "#a86c34",
    W: "#ffffff", SP: "#ffe66d"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }
  function ear(ax, ay, bx, by, cx, cy, flip) {
    const minY = Math.floor(Math.min(ay, by, cy));
    const maxY = Math.ceil(Math.max(ay, by, cy));
    const minX = Math.floor(Math.min(ax, bx, cx));
    const maxX = Math.ceil(Math.max(ax, bx, cx));
    const cr = (px, py, qx, qy, rx, ry) => (px - rx) * (qy - ry) - (qx - rx) * (py - ry);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d1 = cr(x, y, ax, ay, bx, by);
        const d2 = cr(x, y, bx, by, cx, cy);
        const d3 = cr(x, y, cx, cy, ax, ay);
        if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) {
          const t = (y - by) / ((ay + cy) * 0.5 - by || 1);
          dot(x, y, t < 0.25 ? C.C1 : flip ? C.C1 : C.C2);
        }
      }
    }
    const mx = (ax + bx + cx) / 3, my = (ay + by + cy) / 3;
    ell(mx, my + 0.8, 2.1, 2.8, (u, v) => v > 0.2 ? C.P1 : C.P2);
  }

  function drawTail(ph) {
    part(() => {
      const sway = Math.sin(ph * 2) * 3.5;
      for (let s = 0; s <= 26; s++) {
        const t = s / 26;
        const tx = 41 + t * 11 + t * t * sway;
        const ty = 52 - Math.sin(t * 2.2) * 14 - t * 6;
        const r = 3.2 + Math.sin(t * Math.PI) * 1.4;
        ell(tx, ty, r, r, (u, v) => {
          if (t > 0.78) return v > 0.3 ? C.W0 : C.W2;
          if (v > 0.45) return C.C0;
          if (u < -0.2 && v < -0.2) return C.C3;
          return C.C2;
        });
      }
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const bob = Math.sin(ph * 2) * 1.1;
    const wiggle = Math.sin(ph * 2) * 1.2;
    const pawL = Math.round(Math.sin(ph * 4) * 2.4);
    const pawR = Math.round(-Math.sin(ph * 4) * 2.4);
    const blink = f === 19 || f === 20;

    drawTail(ph);

    // cute stubby upright hind legs
    part(() => {
      ell(27, 56.5, 4.2, 3.0, (u, v) => v > 0.3 ? C.W0 : u < -0.2 ? C.W2 : C.W1);
      ell(38, 56.5, 4.2, 3.0, (u, v) => v > 0.3 ? C.W0 : u < -0.2 ? C.W2 : C.W1);
    });

    // adorable upright standing pear-shaped fluffy cream body!
    part(() => {
      ell(32.5 + wiggle * 0.4, 43.5 + bob, 11.4, 13.8, (u, v) => {
        // fluffy snowy belly oval
        if (Math.hypot((u + 0.05) * 1.35, (v - 0.1) * 0.95) < 0.72) {
          return v > 0.55 ? C.W0 : u < -0.25 ? C.W2 : C.W1;
        }
        if (u > 0.55 || v > 0.65) return C.C0;
        if (u + v < -0.5) return C.C3;
        return u > 0.2 ? C.C1 : C.C2;
      });
    });

    // signature super-short stubby front paws doing cute "pyoko-pyoko" bounce!
    part(() => {
      ell(25 + wiggle * 0.5, 39.5 + bob + pawL, 3.3, 4.1, (u, v) => {
        if (v > 0.4) return C.W0;
        if (u < -0.2 && v < 0) return C.W2;
        return C.W1;
      });
      // adorable tiny pink toe beans!
      dot(25 + wiggle * 0.5, 38 + bob + pawL, C.P1);
      dot(24 + wiggle * 0.5, 37 + bob + pawL, C.P2);
    });
    part(() => {
      ell(40 + wiggle * 0.5, 39.5 + bob + pawR, 3.3, 4.1, (u, v) => {
        if (v > 0.4) return C.W0;
        if (u < -0.2 && v < 0) return C.W2;
        return C.W1;
      });
      dot(40 + wiggle * 0.5, 38 + bob + pawR, C.P1);
      dot(41 + wiggle * 0.5, 37 + bob + pawR, C.P2);
    });

    // fluffy round cream head + cute cheek tufts!
    const hx = 32.5 + wiggle * 0.7, hy = 23.5 + bob * 1.15;
    part(() => {
      ear(hx - 11, hy - 5, hx - 12.5, hy - 14.5, hx - 3.5, hy - 10, false);
      ear(hx + 3.5, hy - 10, hx + 12.5, hy - 14.5, hx + 11, hy - 5, true);
    });
    part(() => {
      ell(hx, hy, 12.8, 10.6, (u, v) => {
        if (v > 0.3 && Math.abs(u) < 0.46) return v > 0.65 ? C.W0 : C.W2;
        // soft warm apricot-cream forehead blush
        if (v < -0.35 && Math.abs(u) < 0.55) return C.C3;
        if (u > 0.58 || v > 0.68) return C.C0;
        if (u + v < -0.45) return C.C4;
        return u > 0.15 ? C.C1 : C.C2;
      });
      // cute cheek fluff puffs
      ell(hx - 11.2, hy + 2.5, 2.8, 2.2, () => C.C3);
      ell(hx + 11.2, hy + 2.5, 2.8, 2.2, () => C.C1);

      // rosy cheek ovals
      ell(hx - 7.2, hy + 3.2, 2.2, 1.3, () => C.P2);
      ell(hx + 7.2, hy + 3.2, 2.2, 1.3, () => C.P1);

      // huge round sparkling munchkin eyes!
      const drawEye = (ex, ey) => {
        if (blink) {
          for (let dx = -2; dx <= 2; dx++) dot(ex + dx, ey + (Math.abs(dx) === 2 ? 0 : 1), C.K);
          return;
        }
        ell(ex, ey, 3.0, 3.2, (u, v) => {
          if (Math.hypot(u, v) > 0.78) return C.E0;
          if (Math.hypot(u, v + 0.08) < 0.56) return C.E0;
          if (v > 0.32) return C.E2;
          return C.E1;
        });
        dot(ex - 1, ey - 1, C.W);
        dot(ex, ey - 1, C.W);
        dot(ex - 1, ey, C.W);
        dot(ex + 1, ey + 1, C.C4);
      };
      drawEye(hx - 5.2, hy + 0.2);
      drawEye(hx + 5.2, hy + 0.2);

      // tiny pink triangle nose & sweet mouth
      dot(hx - 0.5, hy + 3.6, C.P1);
      dot(hx + 0.5, hy + 3.6, C.P0);
      dot(hx, hy + 4.8, C.K);
      dot(hx - 2, hy + 5.6, C.K); dot(hx - 1, hy + 5.6, C.K);
      dot(hx + 1, hy + 5.6, C.K); dot(hx + 2, hy + 5.6, C.K);
    });

    // cute tiny sparkles when bouncing high!
    const sp = f < 7 ? [0, 1, 2, 2, 1, 0, 0][f] : 0;
    if (sp > 0) {
      const sx = 14, sy = 22;
      dot(sx, sy, C.SP);
      for (let k = 1; k <= sp; k++) {
        dot(sx - k, sy, C.W); dot(sx + k, sy, C.W);
        dot(sx, sy - k, C.W); dot(sx, sy + k, C.W);
      }
    }

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_munchkin_cat_16bit;
},
function(){
const ani_golden_hamster_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    G0: "#6e3810", G1: "#a85c1c", G2: "#de8a2c", G3: "#f7b84e", G4: "#ffde8a",
    W0: "#b8a898", W1: "#e2d6c4", W2: "#fffaf0",
    P0: "#b85c6e", P1: "#e88fa0", P2: "#ffcbd4",
    E0: "#1c1420", E1: "#423446",
    SD0: "#241e26", SD1: "#4c4654", SD2: "#dad6cc", SD3: "#f5f3ea",
    W: "#ffffff"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // lively nibbling cycle (6 rapid munches per 48f loop!)
    const nibble = Math.sin(ph * 6) * 1.1;
    const cheekPuff = Math.sin(ph * 6 - 0.8) * 1.1;
    const noseTwitch = (f % 8 < 3) ? -1 : 0;
    const earWiggle = Math.sin(ph * 2) * 0.9;
    const blink = f === 26 || f === 27;

    // tiny round fluffy tail bump behind
    part(() => {
      ell(50, 50, 3.6, 3.2, (u, v) => v > 0.35 ? C.W0 : C.W2);
    });

    // cute pink hind feet tucked under plump body
    part(() => {
      ell(23, 56.5, 4.6, 2.7, (u, v) => v > 0.3 ? C.P0 : C.P1);
      ell(40, 56.5, 4.8, 2.8, (u, v) => v > 0.3 ? C.P0 : C.P1);
      dot(21, 57, C.P2); dot(38, 57, C.P2);
    });

    // plump pear-round golden hamster body!
    part(() => {
      ell(34, 41, 18.0, 16.5, (u, v) => {
        // creamy snowy belly & lower chest patch!
        if (u < 0.25 && v > -0.15 && Math.hypot((u + 0.3) * 1.05, (v - 0.25) * 0.95) < 0.78) {
          return v > 0.65 ? C.W0 : u < -0.45 ? C.W2 : C.W1;
        }
        // golden back/flank coat
        if (u > 0.58 || v > 0.68) return C.G0;
        if (u + v < -0.52) return C.G4;
        if (u + v < -0.1) return C.G3;
        return u > 0.15 ? C.G1 : C.G2;
      });
    });

    // round cute pink-lined hamster ears!
    part(() => {
      ell(22.5, 16.5 + earWiggle, 4.6, 4.8, (u, v) => v > 0.3 ? C.G1 : C.G2);
      ell(22.5, 17 + earWiggle, 2.7, 3.0, (u, v) => v > 0.2 ? C.P0 : C.P1);
      dot(21.5, 15.5 + earWiggle, C.P2);
    });
    part(() => {
      ell(41.5, 17.5 - earWiggle, 4.8, 5.0, (u, v) => v > 0.3 ? C.G0 : C.G1);
      ell(41.5, 18 - earWiggle, 2.8, 3.0, (u, v) => v > 0.2 ? C.P0 : C.P1);
      dot(40.5, 16.5 - earWiggle, C.P2);
    });

    // chubby stuffed-cheek golden hamster head!
    part(() => {
      ell(31.5, 29, 16.5 + cheekPuff * 0.6, 13.0, (u, v) => {
        // creamy white puffy cheeks & muzzle mask!
        const dL = Math.hypot((u + 0.52) * 1.1, (v - 0.25) * 1.1);
        const dR = Math.hypot((u - 0.28) * 1.1, (v - 0.3) * 1.1);
        if (dL < 0.55 || dR < 0.52 || (v > 0.1 && Math.abs(u + 0.15) < 0.38)) {
          return v > 0.7 ? C.W0 : u < -0.35 && v < 0.35 ? C.W2 : C.W1;
        }
        // warm golden-honey cap & ear band
        if (u > 0.58 || v > 0.68) return C.G0;
        if (u + v < -0.58) return C.G4;
        if (u + v < -0.15) return C.G3;
        return u > 0.15 ? C.G1 : C.G2;
      });
      // plush cheek puff accent blush
      ell(20 - cheekPuff * 0.4, 33, 2.7, 1.8, () => C.P2);
      ell(38 + cheekPuff * 0.4, 33.5, 2.7, 1.8, () => C.P1);

      // glossy dark bead eyes with bright white glint!
      const drawEye = (ex, ey) => {
        if (blink) {
          for (let dx = -2; dx <= 2; dx++) dot(ex + dx, ey + 1, C.K);
          return;
        }
        ell(ex, ey, 2.4, 2.6, (u, v) => u < -0.2 && v < -0.2 ? C.E1 : C.E0);
        dot(ex - 1, ey - 1, C.W);
        dot(ex + 1, ey + 1, C.G3);
      };
      drawEye(23.5, 26);
      drawEye(35.0, 26.5);

      // cute twitching pink nose!
      ell(28.5, 30.5 + noseTwitch * 0.6, 2.0, 1.5, (u, v) => v < 0 ? C.P2 : C.P1);
      // tiny smiling mouth nibbling
      dot(27.5, 32.8, C.K); dot(29.5, 32.8, C.K);
    });

    // detailed striped SUNFLOWER SEED held up to mouth!
    const sy = 38 + nibble;
    part(() => {
      for (let j = -5.5; j <= 5.5; j += 0.5) {
        const u = (j + 5.5) / 11; // 0 = pointed top, 1 = rounded bottom
        const hw = Math.sin(Math.pow(u, 0.72) * Math.PI) * 3.8 + 0.4;
        for (let i = -hw; i <= hw; i += 0.5) {
          // crisp lengthwise charcoal & cream sunflower stripes!
          const stripe = Math.abs(Math.round(i)) % 2 === 0;
          let col = stripe ? (i < -0.5 ? C.SD3 : C.SD2) : (i > 1 ? C.SD0 : C.SD1);
          if (Math.abs(j) > 4.2 && j < 0) col = C.SD3;
          dot(28.5 + i, sy + j, col);
        }
      }
    });

    // cute tiny pink hamster hands grasping both sides of the seed!
    part(() => {
      ell(24.0, sy + 1.0, 2.5, 2.2, (u, v) => v > 0.35 ? C.P0 : C.P2);
      ell(33.2, sy + 1.0, 2.5, 2.2, (u, v) => v > 0.35 ? C.P0 : C.P1);
    });

    // tiny cute nibble crumb particles!
    const cr = f % 12;
    if (cr < 6) {
      dot(26 - Math.floor(cr / 2), 34 + cr, C.SD2);
      dot(32 + Math.floor(cr / 3), 35 + cr, C.G4);
    }

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_golden_hamster_16bit;
},
function(){
const ani_netherland_dwarf_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    W0: "#8d96b0", W1: "#b8c0d6", W2: "#dce2ee", W3: "#f2f5fa", W4: "#ffffff",
    P0: "#be687e", P1: "#eb9eb0", P2: "#ffd4de",
    R0: "#5e0e22", R1: "#a81e36", R2: "#e84056", R3: "#ff929c",
    WH: "#767e98"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    buf.fill(0);

    // lively little bunny hop with squash & stretch! (stays safely inside y=5..62)
    let hopY = 0, sqX = 1, sqY = 1, earLag = 0;
    if (f >= 10 && f < 14) {
      // anticipation crouch
      const t = (f - 10) / 4;
      hopY = t * 1.5; sqX = 1 + t * 0.06; sqY = 1 - t * 0.06; earLag = -0.8 * t;
    } else if (f >= 14 && f < 28) {
      // joyful springy hop arc!
      const t = (f - 14) / 14;
      const arc = Math.sin(t * Math.PI);
      hopY = -arc * 6.5; sqX = 1 - arc * 0.05; sqY = 1 + arc * 0.05; earLag = (t - 0.35) * 2.2;
    } else if (f >= 28 && f < 34) {
      // soft cushiony landing bounce
      const t = (f - 28) / 6;
      const damp = Math.sin(t * Math.PI);
      hopY = damp * 1.2; sqX = 1 + damp * 0.06; sqY = 1 - damp * 0.06; earLag = damp * 1.4;
    }
    const whiskerTwitch = Math.sin((f / 48) * Math.PI * 8) > 0.65 ? -1 : 0;
    const blink = f === 40 || f === 41;

    // soft faint ground contact shadow while on floor/air? Keep tiny shadow disc underneath!
    const shScale = Math.max(0.55, 1 + hopY / 16);
    for (let x = -13 * shScale; x <= 13 * shScale; x++) {
      dot(33 + x, 60, C.W0);
      if (Math.abs(x) < 9 * shScale) dot(33 + x, 61, C.W1);
    }

    const baseCY = 46 + hopY;

    // signature fluffy round cotton-ball tail!
    part(() => {
      ell(48.5, baseCY + 2.5, 5.2, 5.0, (u, v) => {
        if (v > 0.45 || u > 0.55) return C.W0;
        if (u + v < -0.3) return C.W4;
        return C.W3;
      });
      // scalloped fluff bumps on tail
      ell(50, baseCY + 0.5, 2.2, 2.0, () => C.W4);
      ell(47.5, baseCY - 0.5, 2.2, 2.0, () => C.W3);
    });

    // cozy rounded hind haunch & tucked foot
    part(() => {
      ell(40, baseCY + 5.2 * sqY, 7.6, 5.8, (u, v) => v > 0.45 ? C.W0 : u < -0.2 ? C.W3 : C.W2);
      ell(37.5, baseCY + 9.8 * sqY, 5.4, 2.6, (u, v) => v > 0.35 ? C.W0 : u < -0.2 ? C.W3 : C.W2);
    });

    // compact ultra-fluffy snowy bunny body!
    part(() => {
      ell(34, baseCY, 13.0 * sqX, 11.2 * sqY, (u, v) => {
        if (u > 0.6 || v > 0.65) return C.W0;
        if (u + v > 0.55) return C.W1;
        if (u + v < -0.35) return C.W4;
        return v > 0.1 ? C.W2 : C.W3;
      });
    });

    // dainty front paws tucked neatly forward
    part(() => {
      ell(24.5, baseCY + 8.8 * sqY, 3.4, 2.5, (u, v) => v > 0.35 ? C.W0 : C.W3);
      ell(29.0, baseCY + 9.6 * sqY, 3.5, 2.6, (u, v) => v > 0.35 ? C.W0 : C.W4);
    });

    // short signature Netherland Dwarf upright rounded ears!
    const hx = 25.5, hy = 31 + hopY * 1.05;
    part(() => {
      // far ear (slightly behind)
      ell(hx - 2.5 + earLag * 0.6, hy - 14.2 * sqY, 3.5, 6.8, (u, v) => u > 0.4 ? C.W1 : C.W2);
      ell(hx - 2.5 + earLag * 0.6, hy - 13.8 * sqY, 1.8, 4.4, (u, v) => v > 0.1 ? C.P0 : C.P1);
    });
    part(() => {
      // near ear (plump cute rounded tip)
      ell(hx + 4.8 + earLag * 0.8, hy - 13.8 * sqY, 3.8, 7.2, (u, v) => u > 0.45 ? C.W1 : u < -0.25 ? C.W4 : C.W3);
      ell(hx + 4.4 + earLag * 0.8, hy - 13.2 * sqY, 2.0, 4.7, (u, v) => v > 0.2 ? C.P1 : C.P2);
    });

    // oversized adorable chubby bunny head & cheeks!
    part(() => {
      ell(hx, hy, 12.6 * sqX, 11.2 * sqY, (u, v) => {
        if (u > 0.6 || v > 0.65) return C.W0;
        if (u + v > 0.55) return C.W1;
        if (u + v < -0.3) return C.W4;
        return C.W3;
      });
      // soft puffy lower cheek bump
      ell(hx - 6.8, hy + 4.0, 4.8, 4.0, (u, v) => v > 0.5 ? C.W1 : C.W4);
      // delicate rosy cheek blush
      ell(hx - 1.5, hy + 3.6, 2.4, 1.5, () => C.P2);

      // jewel-like RUBY RED bunny eye!
      if (blink) {
        for (let dx = -2; dx <= 2; dx++) dot(hx - 3.6 + dx, hy + 0.5, C.K);
      } else {
        ell(hx - 3.8, hy + 0.1, 2.9, 3.1, (u, v) => {
          if (Math.hypot(u, v) > 0.85) return C.R0;
          if (v < -0.3) return C.R1;
          if (v > 0.35) return C.R3;
          return C.R2;
        });
        dot(hx - 4.8, hy - 1.0, C.W4);
        dot(hx - 3.8, hy - 1.0, C.W4);
        dot(hx - 2.8, hy + 1.4, C.P2);
      }

      // cute tiny pink Y-nose!
      dot(hx - 10.5, hy + 2.2, C.P1);
      dot(hx - 9.5, hy + 2.2, C.P0);
      dot(hx - 9.8, hy + 3.2, C.P0);
      dot(hx - 10.6, hy + 4.0, C.K);
      dot(hx - 9.0, hy + 4.2, C.K);
    });

    // crisp LONG delicate twitching bunny whiskers!
    const wy = hy + 3;
    for (let k = 0; k < 7; k++) {
      dot(hx - 10 - k, wy - Math.floor(k / 3) + whiskerTwitch, k < 5 ? C.K : C.WH);
      dot(hx - 10 - k, wy + 2 + Math.floor(k / 3) + (whiskerTwitch ? 1 : 0), k < 5 ? C.K : C.WH);
    }

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_netherland_dwarf_16bit;
}
]);
