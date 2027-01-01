window.pixelBatch("9191-16bit",[
function(){
const ui_trash_restore_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    M0: "#283042", M1: "#47536b", M2: "#7383a1", M3: "#a4b4cf", M4: "#d4e0f2", M5: "#f5f9ff",
    G0: "#0d3d24", G1: "#19703c", G2: "#28a852", G3: "#54db6e", G4: "#9ef593", G5: "#e6ffd9",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.18) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const M_RAMP = [U.M0, U.M1, U.M2, U.M3, U.M4, U.M5];
  const G_RAMP = [U.G0, U.G1, U.G2, U.G3, U.G4, U.G5];

  function drawScene(f) {
    const ph = f / 48 * Math.PI * 2;
    const cx = 34;

    // 1. Dark interior opening of the metallic grey trash bin
    addLayer((t) => {
      for (let y = 24; y <= 33; y++) {
        for (let x = cx - 17; x <= cx + 17; x++) {
          const d = ((x - cx) / 16.5) ** 2 + ((y - 28.5) / 4.2) ** 2;
          if (d <= 1) px(t, x, y, y < 27 ? U.M0 : U.M1);
        }
      }
    }, U.K, 1);

    // 2. Chunky glossy emerald-green counter-clockwise restore arrow emerging cleanly from bin
    const spinOffset = Math.sin(ph) * 0.16;
    const rise = Math.round(Math.sin(ph) * 1.2);
    const acx = 35, acy = 24 - rise;
    const aRad = 12.2;
    const startAng = 0.42 + spinOffset;
    const endAng = -Math.PI * 0.92 + spinOffset;
    const sweepPos = (f % 24) / 24;

    addLayer((t) => {
      const steps = 120;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = startAng + (endAng - startAng) * u;
        const pxC = acx + Math.cos(a) * aRad;
        const pyC = acy + Math.sin(a) * aRad;
        if (pyC > 30.5 && pxC > 34) continue;
        const hw = 3.2 - (1 - u) * 0.5;
        for (let dr = -hw; dr <= hw; dr += 0.45) {
          const xx = pxC + Math.cos(a) * dr;
          const yy = pyC + Math.sin(a) * dr;
          let l = 0.52 + (dr > 0.3 ? 0.2 : dr < -1.0 ? -0.18 : 0) - (yy - acy) * 0.015;
          if (Math.abs(u - sweepPos) < 0.14) l += 0.3;
          px(t, xx, yy, pick(G_RAMP, l, xx, yy, 0.14));
        }
      }
      // Crisp bold triangular arrowhead pointing clearly downward-left
      const tipX = acx + Math.cos(endAng) * aRad;
      const tipY = acy + Math.sin(endAng) * aRad;
      // Tangent pointing counter-clockwise (down-left)
      const headAng = endAng - Math.PI * 0.5;
      const fx = Math.cos(headAng), fy = Math.sin(headAng);
      const rx = -fy, ry = fx;
      for (let s = -4; s <= 7; s++) {
        const half = Math.max(0, (7 - s) * 0.72);
        for (let w = -half; w <= half; w += 0.45) {
          const xx = tipX + fx * s + rx * w;
          const yy = tipY + fy * s + ry * w;
          let l = 0.58 - (s / 9) * 0.1 + (w < -1 ? 0.18 : w > 2 ? -0.16 : 0);
          if (Math.abs(1 - sweepPos) < 0.24) l += 0.24;
          px(t, xx, yy, pick(G_RAMP, l, xx, yy, 0.14));
        }
      }
    }, U.K, 1);

    // 3. Grey tapered metallic trash bin body (front lip overlaps arrow tail inside mouth!)
    addLayer((t) => {
      // Front half of thick rounded rim collar
      for (let y = 26; y <= 33; y++) {
        for (let x = cx - 19; x <= cx + 19; x++) {
          const dx = x - cx, dy = y - 28.5;
          const rOut = (dx / 19) ** 2 + (dy / 4.8) ** 2;
          if (rOut > 1 || dy < 0.2) continue;
          const u = dx / 19;
          let l = 0.68 - u * 0.28 - dy * 0.04;
          if (dy < 1.8) l += 0.16;
          px(t, x, y, pick(M_RAMP, l, x, y, 0.18));
        }
      }
      // Bin body tapering smoothly from top rim (y=31) to flat rounded bottom (y=58)
      const yTop = 31, yBot = 57;
      for (let y = yTop; y <= yBot; y++) {
        const ty = (y - yTop) / (yBot - yTop);
        const hw = 17.2 - ty * 4.2;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / hw;
          // Rounded bottom edge
          if (y > yBot - 3 && Math.abs(dx) > hw - 1.5) continue;
          let l = 0.56 - u * 0.34 - ty * 0.16;
          // Classic 3 recessed vertical trash-bin ribs!
          const ribCenters = [-6.5 * (1 - ty * 0.18), 0, 6.5 * (1 - ty * 0.18)];
          for (const rc of ribCenters) {
            const rd = dx - rc;
            if (y >= 36 && y <= 52) {
              if (Math.abs(rd) < 1.6) l -= 0.26;
              else if (rd >= 1.6 && rd < 2.8) l += 0.18;
            }
          }
          // Under-rim cast shadow
          if (y < yTop + 2.5) l -= 0.18;
          // Bottom rim bevel
          if (y >= yBot - 1) l -= 0.2;
          px(t, cx + dx, y, pick(M_RAMP, l, cx + dx, y, 0.2));
        }
      }
      // Front thick metallic lip rim edges on left/right
      for (let dx = -17; dx <= 17; dx++) {
        px(t, cx + dx, 31, dx < 2 ? U.M4 : U.M2);
      }
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Sparkles beside the green restore arrow
    const s1 = (f - 5 + 48) % 48;
    if (s1 < 9) star(19, 13, [0, 1, 2, 3, 3, 2, 1, 0, 0][s1], U.G4);
    const s2 = (f - 26 + 48) % 48;
    if (s2 < 8) star(48, 12, [0, 1, 2, 2, 1, 1, 0, 0][s2], U.G4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_trash_restore_16bit;
},
function(){
const ui_download_done_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    B0: "#122f66", B1: "#1c4e9e", B2: "#2f7ad6", B3: "#5cb2ff", B4: "#a8e0ff", B5: "#e6f7ff",
    G0: "#0d4026", G1: "#19703c", G2: "#28a852", G3: "#52db6c", G4: "#9cf593", G5: "#e8ffdb",
    Y: "#fff29e", W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.18) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function roundBox(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(0, x0 + r - x, x - (x1 - r));
    const dy = Math.max(0, y0 + r - y, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }
  function seg(t, x0, y0, x1, y1, r, col) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let dy = -r; dy <= r; dy += 0.5) {
        for (let dx = -r; dx <= r; dx += 0.5) {
          if (dx * dx + dy * dy <= r * r) px(t, x + dx, y + dy, col);
        }
      }
    }
  }

  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4, U.B5];
  const G_RAMP = [U.G0, U.G1, U.G2, U.G3, U.G4, U.G5];

  function drawScene(f) {
    const t = f % 24;
    // Lively completion pop bounce every 2 seconds
    const pop = t < 10 ? Math.sin(t / 10 * Math.PI) : 0;
    const badgeScale = 1 + pop * 0.1;
    const badgeDrop = Math.round(pop * -3.5);

    // 1. Chunky royal-blue rounded download inbox tray at bottom
    addLayer((tBuf) => {
      // Inner recessed tray walls (dark blue trough behind green badge)
      for (let y = 39; y <= 50; y++) {
        for (let x = 13; x <= 55; x++) {
          px(tBuf, x, y, y < 44 ? U.B0 : U.B1);
        }
      }
      // U-shaped outer tray sides + rounded base
      for (let y = 37; y <= 58; y++) {
        for (let x = 9; x <= 59; x++) {
          if (!roundBox(x, y, 9, 37, 59, 58, 4)) continue;
          const inHollow = y >= 37 && y <= 46 && x >= 17 && x <= 51;
          if (inHollow) continue;
          const u = (x - 9) / 50;
          const v = (y - 37) / 21;
          let l = 0.68 - u * 0.24 - v * 0.28;
          // Top arm highlights
          if (y <= 39 && (x < 17 || x > 51)) l = 0.9 - u * 0.15;
          // Front tray lip bevel highlight
          if (y === 47 && x >= 17 && x <= 51) l = 0.92 - u * 0.2;
          if (y >= 55) l -= 0.2;
          // Subtle blue light bounce beneath green checkmark badge
          if (Math.abs(x - 34) < 12 && y >= 47 && y <= 51 && pop > 0.2) l += 0.16;
          px(tBuf, x, y, pick(B_RAMP, l, x, y, 0.18));
        }
      }
    }, U.K, 1);

    // 2. Vibrant emerald-green glossy completion circle badge + thick white checkmark!
    const bcx = 34, bcy = 27 + badgeDrop;
    const br = 15.8 * badgeScale;
    addLayer((tBuf) => {
      for (let y = Math.floor(bcy - br - 1); y <= Math.ceil(bcy + br + 1); y++) {
        for (let x = Math.floor(bcx - br - 1); x <= Math.ceil(bcx + br + 1); x++) {
          const dx = x - bcx, dy = y - bcy;
          const d = Math.hypot(dx, dy);
          if (d > br) continue;
          const u = dx / br, v = dy / br;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          let l = 0.22 - 0.28 * u - 0.32 * v + 0.42 * z;
          if (d > br - 2.0 && (u > 0.12 || v > 0.12)) l -= 0.22;
          // Crisp glossy outer arc on green rim only so the white checkmark pops brightly
          if (d > br - 3.6 && d < br - 1.8 && u < -0.22 && v < -0.22) l = 0.78;
          const sweep = f < 22 ? Math.abs((dx + dy) - (f * 2.2 - 22)) : 99;
          if (sweep < 2.2) l = Math.min(0.76, l + 0.18);
          if (pop > 0.45) l += 0.08;
          px(tBuf, x, y, pick(G_RAMP, Math.min(0.76, l), x, y, 0.16));
        }
      }

      // Crisp dark-emerald outline shadow behind white checkmark for unmistakable depth
      const s = badgeScale;
      seg(tBuf, bcx - 7 * s, bcy + 1.5 * s + 1.3, bcx - 2 * s, bcy + 6.5 * s + 1.3, 3.0 * s, U.G0);
      seg(tBuf, bcx - 2 * s, bcy + 6.5 * s + 1.3, bcx + 8 * s, bcy - 4.8 * s + 1.3, 3.0 * s, U.G0);
      // Bright chunky white checkmark
      seg(tBuf, bcx - 7 * s, bcy + 0.8 * s, bcx - 2 * s, bcy + 5.8 * s, 2.3 * s, U.W);
      seg(tBuf, bcx - 2 * s, bcy + 5.8 * s, bcx + 8 * s, bcy - 5.5 * s, 2.3 * s, U.W);
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Joyful sparkling stars popping around the checkmark circle!
    const s1 = (f - 3 + 48) % 48;
    if (s1 < 10) star(14, 15, [0, 1, 2, 4, 3, 2, 1, 1, 0, 0][s1], U.G4);
    const s2 = (f - 7 + 48) % 48;
    if (s2 < 10) star(54, 14, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][s2], U.Y);
    const s3 = (f - 28 + 48) % 48;
    if (s3 < 9) star(55, 29, [0, 1, 2, 3, 2, 1, 0, 0, 0][s3], U.B4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_download_done_16bit;
},
function(){
const ui_upload_progress_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    B0: "#143873", B1: "#1f5cb0", B2: "#3489e0", B3: "#68c2ff", B4: "#b5e6ff", B5: "#ebfbff",
    W0: "#c2dbf5", W1: "#e6f3ff", W2: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.18) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }

  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4, U.B5];

  function inCloud(x, y, by) {
    // Plump classic rounded 16bit blue cloud made of 4 overlapping spheres + flat-ish base
    const p1 = ((x - 32) / 14.5) ** 2 + ((y - (26 + by)) / 13.5) ** 2 <= 1;
    const p2 = ((x - 19) / 10.2) ** 2 + ((y - (35 + by)) / 10.0) ** 2 <= 1;
    const p3 = ((x - 47) / 10.5) ** 2 + ((y - (34 + by)) / 10.5) ** 2 <= 1;
    const p4 = ((x - 42) / 9.2) ** 2 + ((y - (25 + by)) / 8.8) ** 2 <= 1;
    const base = x >= 17 && x <= 49 && y >= 32 + by && y <= 45 + by;
    return p1 || p2 || p3 || p4 || base;
  }

  function drawScene(f) {
    const ph = f / 48 * Math.PI * 2;
    const cloudBob = Math.round(Math.sin(ph) * 1.1);

    // 1. Plump royal-sky-blue cloud silhouette with rich puff highlights
    addLayer((t) => {
      for (let y = 10; y <= 49; y++) {
        for (let x = 7; x <= 61; x++) {
          if (!inCloud(x, y, cloudBob)) continue;
          const v = (y - (13 + cloudBob)) / 32;
          const u = (x - 34) / 26;
          // Puff-specific top specular arcs
          let l = 0.72 - v * 0.42 - u * 0.14;
          const dTop = Math.hypot(x - 28, y - (21 + cloudBob));
          const dLeft = Math.hypot(x - 16, y - (32 + cloudBob));
          if (dTop < 9.5 && y < 23 + cloudBob) l = 0.96;
          if (dLeft < 6.0 && y < 32 + cloudBob) l = 0.9;
          // Soft bottom cloud underside shadow
          if (y >= 40 + cloudBob) l -= 0.22;
          if (y >= 43 + cloudBob) l -= 0.14;
          // Gentle bright wave moving upward inside the cloud as data uploads!
          const bandY = 47 - ((f % 24) / 24) * 36;
          if (Math.abs(y - bandY) < 2.2) l = Math.min(1, l + 0.16);
          px(t, x, y, pick(B_RAMP, l, x, y, 0.2));
        }
      }
      // Subtle lower-left & top crisp highlight clusters
      px(t, 26, 17 + cloudBob, U.B5); px(t, 27, 17 + cloudBob, U.B5);
      px(t, 25, 18 + cloudBob, U.B5); px(t, 14, 30 + cloudBob, U.B4);
    }, U.K, 1);

    // 2. Smoothly ascending chunky white upward arrow rising repeatedly into cloud center!
    const drawArrow = (cyOff, isGhost = false) => {
      const tipY = 23 + cloudBob + cyOff;
      addLayer((t) => {
        // Triangular broad arrowhead
        for (let dy = 0; dy <= 10; dy++) {
          const hw = dy * 0.92;
          for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
            const yy = tipY + dy;
            if (yy > 56 || yy < 13) continue;
            if (isGhost && ((Math.round(yy) + dx) % 2 === 0)) continue;
            const col = dy < 3 ? U.W2 : dx > 3 ? U.W0 : (dy > 8 ? U.W1 : U.W2);
            px(t, 34 + dx, yy, col);
          }
        }
        // Thick vertical arrow shaft
        for (let dy = 10; dy <= 22; dy++) {
          const yy = tipY + dy;
          if (yy > 56 || yy < 13) continue;
          for (let dx = -4; dx <= 4; dx++) {
            if (isGhost && ((Math.round(yy) + dx) % 2 === 0)) continue;
            const col = dx < 2 ? U.W2 : dx < 4 ? U.W1 : U.W0;
            px(t, 34 + dx, yy, col);
          }
        }
      }, isGhost ? 0 : U.B0, isGhost ? 0 : 1);
    };

    // Seamless 24-frame loop: arrow glides smoothly upward from y=+15 up to y=-4
    const p1 = (f % 24) / 24;
    const p2 = ((f + 12) % 24) / 24;
    // Lower trailing echo arrow pips rising below cloud
    const pipY1 = Math.round(56 - p1 * 18);
    const pipY2 = Math.round(56 - p2 * 18);
    addLayer((t) => {
      for (const py of [pipY1, pipY2]) {
        if (py > 44 && py < 56) {
          for (let dx = -2; dx <= 2; dx++) {
            px(t, 34 + dx, py, U.B4);
            px(t, 34 + dx, py + 1, U.B3);
          }
        }
      }
      // Subtle twin progress dots beneath cloud
      if (f % 24 < 16) {
        px(t, 22, 50, U.B3); px(t, 23, 50, U.B4);
      }
      if ((f + 8) % 24 < 16) {
        px(t, 45, 50, U.B3); px(t, 46, 50, U.B4);
      }
    }, U.K, 1);

    // Main rising arrow inside cloud
    const arrowY = Math.round(13 - p1 * 14);
    drawArrow(arrowY, false);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_upload_progress_16bit;
},
function(){
const ui_link_copy_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    P0: "#637696", P1: "#9eb1cc", P2: "#d2def0", P3: "#ebf2fc", P4: "#ffffff",
    B0: "#143773", B1: "#1f5eb0", B2: "#3489de", B3: "#6ec4ff", B4: "#c2ebff",
    M0: "#28334a", M1: "#4a5c7d", M2: "#7a93bd", M3: "#b2c8eb", M4: "#edf5ff",
    Y: "#fff2a3", W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.16) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function roundBox(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(0, x0 + r - x, x - (x1 - r));
    const dy = Math.max(0, y0 + r - y, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const P_RAMP = [U.P0, U.P1, U.P2, U.P3, U.P4];
  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4];
  const M_RAMP = [U.M0, U.M1, U.M2, U.M3, U.M4];

  function drawScene(f) {
    const t = f % 24;
    // Crisp copy-pop elastic lift on front sheet!
    const pop = t < 9 ? Math.sin(t / 9 * Math.PI) : 0;
    const fx = Math.round(pop * 2), fy = Math.round(pop * -2);

    // 1. Rear pale-slate document sheet (upper-left)
    addLayer((tBuf) => {
      for (let y = 9; y <= 46; y++) {
        for (let x = 9; x <= 39; x++) {
          if (!roundBox(x, y, 9, 9, 39, 46, 3)) continue;
          let l = 0.72 - ((x - 9) / 30) * 0.16 - ((y - 9) / 37) * 0.18;
          if (y <= 11) l += 0.16;
          px(tBuf, x, y, pick(P_RAMP, l, x, y, 0.16));
        }
      }
      // Subtle rear lines hinting at copied content
      for (let x = 14; x <= 29; x++) px(tBuf, x, 16, U.P0);
      for (let x = 14; x <= 25; x++) px(tBuf, x, 21, U.P1);
    }, U.K, 1);

    // 2. Front crisp white document sheet popping slightly up-right
    addLayer((tBuf) => {
      const x0 = 17 + fx, y0 = 16 + fy, x1 = 47 + fx, y1 = 53 + fy;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!roundBox(x, y, x0, y0, x1, y1, 3)) continue;
          let l = 0.94 - ((x - x0) / 30) * 0.12 - ((y - y0) / 37) * 0.18;
          if (y <= y0 + 1) l = 1.0;
          if (y >= y1 - 2) l -= 0.18;
          px(tBuf, x, y, pick(P_RAMP, l, x, y, 0.14));
        }
      }
      // Blue accent header stripe & clean layout bars on front sheet
      for (let y = y0 + 5; y <= y0 + 9; y++) {
        for (let x = x0 + 5; x <= x1 - 7; x++) {
          px(tBuf, x, y, y === y0 + 5 ? U.B3 : U.B2);
        }
      }
      for (const [ry, w] of [[14, 18], [19, 14], [24, 16]]) {
        for (let dy = 0; dy < 2; dy++) {
          for (let x = x0 + 5; x <= x0 + 5 + w; x++) {
            px(tBuf, x, y0 + ry + dy, dy === 0 ? U.P1 : U.P0);
          }
        }
      }
    }, U.K, 1);

    // 3. Interlocking diagonal steel-blue chain link icon overlapping lower-right!
    const drawLink = (lcx, lcy, ramp, glintPos) => {
      const inv = Math.SQRT1_2;
      addLayer((tBuf) => {
        for (let y = lcy - 14; y <= lcy + 14; y++) {
          for (let x = lcx - 14; x <= lcx + 14; x++) {
            const dx = x - lcx, dy = y - lcy;
            // Rotate -45 degrees
            const u = (dx - dy) * inv;
            const v = (dx + dy) * inv;
            // Slightly bolder outer ring & cleaner inner slot for instant readability
            const qx = Math.max(0, Math.abs(u) - 4.5);
            const dist = Math.hypot(qx, v);
            if (dist > 6.3 || dist < 3.0) continue;
            let l = 0.58 - (v / 6.3) * 0.28 - (u / 10) * 0.16;
            if (dist > 3.9 && dist < 5.3 && v < 0) l += 0.22;
            const g = Math.abs((u + v) - glintPos);
            if (g < 2.1) l = 1.0;
            px(tBuf, x, y, pick(ramp, l, x, y, 0.14));
          }
        }
      }, U.K, 1);
    };

    const gPos = (f < 26) ? (-14 + f * 1.4) : 99;
    // Two cleanly interlocking chain links (steel-blue & polished sky-silver)
    drawLink(49, 39, B_RAMP, gPos);
    drawLink(41, 47, M_RAMP, gPos - 5);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Sparkles gleaming on chain links!
    const s1 = (f - 10 + 48) % 48;
    if (s1 < 9) star(54, 33, [0, 1, 2, 3, 3, 2, 1, 0, 0][s1], U.B4);
    const s2 = (f - 28 + 48) % 48;
    if (s2 < 8) star(36, 51, [0, 1, 2, 2, 1, 1, 0, 0][s2], U.Y);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_link_copy_16bit;
},
function(){
const ui_filter_clear_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    B0: "#123269", B1: "#1c54a8", B2: "#3082de", B3: "#63bfff", B4: "#b5e6ff", B5: "#ebf9ff",
    R0: "#540f22", R1: "#941c2c", R2: "#cf2e3c", R3: "#f55858", R4: "#ff9b8f", R5: "#ffded9",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.18) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function seg(t, x0, y0, x1, y1, r, col) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let dy = -r; dy <= r; dy += 0.5) {
        for (let dx = -r; dx <= r; dx += 0.5) {
          if (dx * dx + dy * dy <= r * r) px(t, x + dx, y + dy, col);
        }
      }
    }
  }

  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4, U.B5];
  const R_RAMP = [U.R0, U.R1, U.R2, U.R3, U.R4, U.R5];

  function drawScene(f) {
    const ph = f / 48 * Math.PI * 2;
    // Gentle tilt/wobble on funnel + rhythmic pulse on red X clear badge
    const tilt = Math.sin(ph) * 0.085;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const badgeScale = 0.96 + pulse * 0.12;
    const fcx = 30, fcy = 31;

    // 1. Chunky glossy royal-blue funnel tilted gently
    addLayer((tBuf) => {
      for (let y = 7; y <= 60; y++) {
        for (let x = 6; x <= 57; x++) {
          // Rotate inverse back to funnel local coordinates
          const rx = x - fcx, ry = y - fcy;
          const lx = rx * cosT + ry * sinT + fcx;
          const ly = -rx * sinT + ry * cosT + fcy;

          // Upper wide oval rim bowl + tapered cone body + angled bottom spout
          if (ly < 11 || ly > 56) continue;
          let halfW = 0;
          if (ly <= 18) {
            halfW = 20.5;
          } else if (ly <= 39) {
            const tt = (ly - 18) / 21;
            halfW = 20.5 * (1 - tt) + 4.8 * tt;
          } else {
            // Slanted spout bottom tip
            if (ly > 51 + (lx - (fcx - 4.8)) * 0.55) continue;
            halfW = 4.8;
          }
          const dx = lx - fcx;
          if (Math.abs(dx) > halfW) continue;
          // Round upper rim corners
          if (ly < 14 && Math.abs(dx) > 18.0 && (ly - 14) ** 2 + (Math.abs(dx) - 18.0) ** 2 > 9) continue;

          // Inner recessed dark oval mouth at top of funnel
          const inMouth = ly >= 11 && ly <= 16.5 && ((dx / 18.0) ** 2 + ((ly - 13.8) / 2.6) ** 2 <= 1);
          if (inMouth) {
            const l = 0.16 + ((ly - 11.2) / 5.5) * 0.14;
            px(tBuf, x, y, pick(B_RAMP, l, x, y, 0.15));
            continue;
          }

          const u = dx / (halfW || 1);
          let l = 0.56 - u * 0.36;
          // Front bevel rim bar across top lip
          if (ly >= 16.5 && ly <= 18.5) l += 0.22;
          // Glossy left reflection stripe running down the tapered cone
          if (u > -0.68 && u < -0.36 && ly > 18 && ly < 48) l = 0.9;
          // Crisp darker groove beneath top lip
          if (ly > 18.5 && ly < 20.5) l -= 0.16;
          // Spout bevel
          if (ly > 39 && u > 0.45) l -= 0.22;
          px(tBuf, x, y, pick(B_RAMP, l, x, y, 0.2));
        }
      }
    }, U.K, 1);

    // 2. Vibrant crimson-red circular clear badge with thick white `X` mark pulsing!
    const bcx = 48, bcy = 46;
    const br = 10.6 * badgeScale;
    addLayer((tBuf) => {
      for (let y = Math.floor(bcy - br - 1); y <= Math.ceil(bcy + br + 1); y++) {
        for (let x = Math.floor(bcx - br - 1); x <= Math.ceil(bcx + br + 1); x++) {
          const dx = x - bcx, dy = y - bcy;
          const d = Math.hypot(dx, dy);
          if (d > br) continue;
          const u = dx / br, v = dy / br;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          let l = 0.24 - 0.3 * u - 0.32 * v + 0.42 * z + pulse * 0.1;
          if (d > br - 1.6 && (u > 0.12 || v > 0.12)) l -= 0.22;
          if (d > br - 3.0 && d < br - 1.4 && u < -0.22 && v < -0.22) l = 0.78;
          px(tBuf, x, y, pick(R_RAMP, Math.min(0.76, l), x, y, 0.16));
        }
      }
      const arm = 4.2 * badgeScale;
      // Crisp dark ruby shadow behind X for clean contrast
      seg(tBuf, bcx - arm, bcy - arm + 1.2, bcx + arm, bcy + arm + 1.2, 2.0, U.R0);
      seg(tBuf, bcx + arm, bcy - arm + 1.2, bcx - arm, bcy + arm + 1.2, 2.0, U.R0);
      // Thick crisp white X mark
      seg(tBuf, bcx - arm, bcy - arm, bcx + arm, bcy + arm, 1.4, U.W);
      seg(tBuf, bcx + arm, bcy - arm, bcx - arm, bcy + arm, 1.4, U.W);
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_filter_clear_16bit;
},
function(){
const ui_calendar_add_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    R0: "#540f22", R1: "#8f1c2b", R2: "#cc2d3b", R3: "#f25555", R4: "#ff998c",
    P0: "#6e809e", P1: "#a6b7cf", P2: "#d8e3f2", P3: "#eef4fc", P4: "#ffffff",
    B0: "#5998de", B1: "#a6d2fa",
    M0: "#313b52", M1: "#647594", M2: "#adc0db", M3: "#f2f8ff",
    G0: "#0d4026", G1: "#19703d", G2: "#28a852", G3: "#54db6e", G4: "#a2f595", G5: "#e6ffd9",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.16) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function roundBox(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(0, x0 + r - x, x - (x1 - r));
    const dy = Math.max(0, y0 + r - y, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const R_RAMP = [U.R0, U.R1, U.R2, U.R3, U.R4];
  const P_RAMP = [U.P0, U.P1, U.P2, U.P3, U.P4];
  const M_RAMP = [U.M0, U.M1, U.M2, U.M3];
  const G_RAMP = [U.G0, U.G1, U.G2, U.G3, U.G4, U.G5];

  function drawScene(f) {
    const t = f % 24;
    const pop = t < 9 ? Math.sin(t / 9 * Math.PI) : 0;
    const badgeScale = 1 + pop * 0.14;
    const badgeLift = Math.round(pop * -2.2);

    // 1. Chunky white rounded desk calendar body with red header bar
    const x0 = 10, x1 = 51, y0 = 14, y1 = 55;
    addLayer((tBuf) => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!roundBox(x, y, x0, y0, x1, y1, 4)) continue;
          const u = (x - x0) / (x1 - x0);
          if (y <= y0 + 11) {
            // Coral-red glossy top header band
            const v = (y - y0) / 11;
            let l = 0.78 - v * 0.34 - u * 0.16;
            if (y <= y0 + 2) l = 0.94 - u * 0.18;
            if (y === y0 + 11) l -= 0.2;
            px(tBuf, x, y, pick(R_RAMP, l, x, y, 0.16));
          } else {
            // Clean white date card surface
            const v = (y - (y0 + 11)) / (y1 - (y0 + 11));
            let l = 0.94 - u * 0.12 - v * 0.2;
            if (y <= y0 + 14) l -= 0.14; // Cast shadow beneath red header
            if (y >= y1 - 3) l -= 0.2;   // Thick bottom card lip
            px(tBuf, x, y, pick(P_RAMP, l, x, y, 0.14));
          }
        }
      }

      // Clean decorative date grid squares (zero text/numbers!)
      const activeIdx = Math.floor(f / 12) % 4;
      const gx0 = x0 + 5, gy0 = y0 + 17;
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
          const sx = gx0 + col * 8, sy = gy0 + row * 7;
          const isLit = (row === 1 && col === activeIdx);
          for (let dy = 0; dy < 5; dy++) {
            for (let dx = 0; dx < 6; dx++) {
              if ((dx === 0 || dx === 5) && (dy === 0 || dy === 4)) continue;
              let c = dy === 0 ? U.P2 : U.P1;
              if (row === 0 && col === 0) c = dy < 2 ? U.R3 : U.R2;
              else if (isLit) c = dy < 2 ? U.B1 : U.B0;
              px(tBuf, sx + dx, sy + dy, c);
            }
          }
        }
      }
    }, U.K, 1);

    // 2. Two shiny metallic spiral binder rings at top of calendar
    for (const rcx of [20, 41]) {
      addLayer((tBuf) => {
        // Dark binder hole recess on red header
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 5) px(tBuf, rcx + dx, 19 + dy, U.R0);
          }
        }
        // Thick silver vertical binder loop
        for (let y = 9; y <= 19; y++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (y === 9 && Math.abs(dx) === 2) continue;
            let l = 0.72 - dx * 0.16 - (y - 9) * 0.03;
            if (y <= 11 && dx <= 0) l = 0.96;
            px(tBuf, rcx + dx, y, pick(M_RAMP, l, rcx + dx, y, 0.12));
          }
        }
      }, U.K, 1);
    }

    // 3. Glossy emerald-green round `+` add badge bouncing at bottom-right
    const bcx = 49, bcy = 48 + badgeLift;
    const br = 10.6 * badgeScale;
    addLayer((tBuf) => {
      for (let y = Math.floor(bcy - br - 1); y <= Math.ceil(bcy + br + 1); y++) {
        for (let x = Math.floor(bcx - br - 1); x <= Math.ceil(bcx + br + 1); x++) {
          const dx = x - bcx, dy = y - bcy;
          const d = Math.hypot(dx, dy);
          if (d > br) continue;
          const u = dx / br, v = dy / br;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          let l = 0.22 - 0.3 * u - 0.32 * v + 0.42 * z;
          if (d > br - 1.6 && (u > 0.1 || v > 0.1)) l -= 0.22;
          if (d > br - 3.0 && d < br - 1.3 && u < -0.22 && v < -0.22) l = 0.76;
          if (pop > 0.45) l += 0.08;
          px(tBuf, x, y, pick(G_RAMP, Math.min(0.76, l), x, y, 0.16));
        }
      }
      const arm = Math.round(5.0 * badgeScale);
      for (let dy = -arm - 1; dy <= arm + 1; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dy) <= arm || Math.abs(dx) <= 2) px(tBuf, bcx + dx, bcy + dy + 1, U.G0);
        }
      }
      for (let dx = -arm - 1; dx <= arm + 1; dx++) {
        for (let dy = -3; dy <= 3; dy++) {
          if (Math.abs(dx) <= arm || Math.abs(dy) <= 2) px(tBuf, bcx + dx, bcy + dy + 1, U.G0);
        }
      }
      for (let dy = -arm; dy <= arm; dy++) {
        for (let dx = -2; dx <= 2; dx++) px(tBuf, bcx + dx, bcy + dy, U.W);
      }
      for (let dx = -arm; dx <= arm; dx++) {
        for (let dy = -2; dy <= 2; dy++) px(tBuf, bcx + dx, bcy + dy, U.W);
      }
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Crisp sparkle near bouncing badge
    const s1 = (f - 4 + 48) % 48;
    if (s1 < 9) star(56, 36, [0, 1, 2, 3, 2, 1, 1, 0, 0][s1], U.G4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_calendar_add_16bit;
},
function(){
const ui_user_add_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    B0: "#123269", B1: "#1c54a8", B2: "#3082de", B3: "#63bfff", B4: "#b5e6ff", B5: "#ebf9ff",
    G0: "#0d4026", G1: "#19703d", G2: "#28a852", G3: "#54db6e", G4: "#a2f595", G5: "#e6ffd9",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.18) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4, U.B5];
  const G_RAMP = [U.G0, U.G1, U.G2, U.G3, U.G4, U.G5];

  function drawScene(f) {
    const ph = f / 48 * Math.PI * 2;
    const t = f % 24;
    const pop = t < 9 ? Math.sin(t / 9 * Math.PI) : 0;
    const plusLift = Math.round(pop * -3.0);
    const bodyBob = Math.round(Math.sin(ph) * 0.8);

    // 1. Chunky glossy royal-blue user shoulders/torso dome
    const ucx = 27;
    addLayer((tBuf) => {
      const syTop = 36 + bodyBob, syBot = 57 + bodyBob;
      for (let y = syTop; y <= syBot; y++) {
        for (let x = ucx - 19; x <= ucx + 19; x++) {
          const dx = x - ucx, dy = y - (syBot - 4);
          // Broad rounded dome torso with clean flat-rounded bottom edge
          const rx = 18.2, ry = 17.2;
          const inDome = (dy <= 0) ? ((dx / rx) ** 2 + (dy / ry) ** 2 <= 1) : (Math.abs(dx) <= rx - (dy > 2 ? 2.2 : 0.6));
          if (!inDome) continue;
          const u = dx / rx;
          const v = (y - syTop) / (syBot - syTop);
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + ((y - syBot) / ry) ** 2 * 0.5)));
          let l = 0.25 - u * 0.36 - v * 0.28 + z * 0.52;
          // Crisp bright sky-blue highlight crescent on left shoulder
          if (u > -0.78 && u < -0.25 && v > 0.14 && v < 0.45) l = 0.88;
          // Subtle neck cast shadow right beneath head
          if (y < syTop + 5 && Math.abs(dx) < 8) l -= 0.26;
          if (y >= syBot - 2) l -= 0.2;
          px(tBuf, x, y, pick(B_RAMP, l, x, y, 0.2));
        }
      }
    }, U.K, 1);

    // 2. Large glossy spherical user head
    addLayer((tBuf) => {
      const hcx = ucx, hcy = 22 + bodyBob, hr = 11.4;
      for (let y = Math.floor(hcy - hr - 1); y <= Math.ceil(hcy + hr + 1); y++) {
        for (let x = Math.floor(hcx - hr - 1); x <= Math.ceil(hcx + hr + 1); x++) {
          const dx = x - hcx, dy = y - hcy;
          const d = Math.hypot(dx, dy);
          if (d > hr) continue;
          const u = dx / hr, v = dy / hr;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          let l = 0.26 - 0.38 * u - 0.42 * v + 0.56 * z;
          // Specular highlight arc top-left
          if (d > hr - 4.0 && d < hr - 1.8 && u < -0.15 && v < -0.15) l = 0.94;
          if (u > -0.6 && u < -0.35 && v > -0.58 && v < -0.32) l = 0.98;
          px(tBuf, x, y, pick(B_RAMP, l, x, y, 0.18));
        }
      }
    }, U.K, 1);

    // 3. Bold chunky standalone emerald-green `+` symbol bouncing on right!
    const pcx = 51, pcy = 33 + plusLift;
    const arm = 9.0, halfT = 3.2;
    const sweep = (f < 22) ? Math.abs((f * 1.4 - 14)) : 99;
    addLayer((tBuf) => {
      for (let y = pcy - arm; y <= pcy + arm; y++) {
        for (let x = pcx - arm; x <= pcx + arm; x++) {
          const dx = x - pcx, dy = y - pcy;
          const inV = Math.abs(dx) <= halfT && Math.abs(dy) <= arm;
          const inH = Math.abs(dy) <= halfT && Math.abs(dx) <= arm;
          if (!inV && !inH) continue;
          // Slightly rounded tips on the plus arms
          if (Math.abs(dx) > arm - 1 && Math.abs(dy) > halfT - 0.8) continue;
          if (Math.abs(dy) > arm - 1 && Math.abs(dx) > halfT - 0.8) continue;

          let l = 0.64 - (dy / arm) * 0.24 - (dx / arm) * 0.2;
          // Glossy top-left bevel along top faces
          if (dy <= -arm + 1.5 || (Math.abs(dx) > halfT && dy <= -halfT + 1.2)) l = 0.94;
          if (dy >= arm - 1.5 || (Math.abs(dx) > halfT && dy >= halfT - 1.2)) l -= 0.22;
          if (pop > 0.3 || Math.abs((dx + dy) - (sweep - 6)) < 3.0) l = Math.min(1, l + 0.24);
          px(tBuf, x, y, pick(G_RAMP, l, x, y, 0.16));
        }
      }
      px(tBuf, pcx - 2, pcy - arm + 1, U.W);
      px(tBuf, pcx - arm + 1, pcy - 2, U.W);
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Crisp sparkles celebrating adding a friend!
    const s1 = (f - 4 + 48) % 48;
    if (s1 < 9) star(57, 20, [0, 1, 2, 3, 2, 1, 1, 0, 0][s1], U.G4);
    const s2 = (f - 28 + 48) % 48;
    if (s2 < 8) star(43, 18, [0, 1, 2, 2, 1, 1, 0, 0][s2], U.B4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_user_add_16bit;
},
function(){
const ui_user_group_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    B0: "#123269", B1: "#1c54a8", B2: "#3082de", B3: "#63bfff", B4: "#b5e6ff", B5: "#ebf9ff",
    C0: "#144d6e", C1: "#1f789e", C2: "#36a8cc", C3: "#68d8f0", C4: "#b5f2ff", C5: "#edfcff",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.18) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4, U.B5];
  const C_RAMP = [U.C0, U.C1, U.C2, U.C3, U.C4, U.C5];

  function drawMember(cx, headY, headR, bodyTop, bodyBot, bodyRX, ramp, glow) {
    // Shoulders dome
    addLayer((tBuf) => {
      for (let y = bodyTop; y <= bodyBot; y++) {
        for (let x = cx - Math.ceil(bodyRX) - 1; x <= cx + Math.ceil(bodyRX) + 1; x++) {
          const dx = x - cx, dy = y - (bodyBot - 3);
          const ry = bodyBot - bodyTop - 2.5;
          const inDome = dy <= 0 ? ((dx / bodyRX) ** 2 + (dy / ry) ** 2 <= 1) : (Math.abs(dx) <= bodyRX - (dy > 1 ? 1.8 : 0.4));
          if (!inDome) continue;
          const u = dx / bodyRX;
          const v = (y - bodyTop) / (bodyBot - bodyTop);
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + ((y - bodyBot) / ry) ** 2 * 0.45)));
          let l = 0.25 - u * 0.34 - v * 0.24 + z * 0.5 + glow * 0.24;
          if (u > -0.76 && u < -0.25 && v > 0.14 && v < 0.44) l = Math.min(1, 0.86 + glow * 0.12);
          if (y < bodyTop + 4 && Math.abs(dx) < headR * 0.72) l -= 0.24;
          if (y >= bodyBot - 1) l -= 0.18;
          px(tBuf, x, y, pick(ramp, l, x, y, 0.18));
        }
      }
    }, U.K, 1);

    // Spherical glossy head
    addLayer((tBuf) => {
      for (let y = Math.floor(headY - headR - 1); y <= Math.ceil(headY + headR + 1); y++) {
        for (let x = Math.floor(cx - headR - 1); x <= Math.ceil(cx + headR + 1); x++) {
          const dx = x - cx, dy = y - headY;
          const d = Math.hypot(dx, dy);
          if (d > headR) continue;
          const u = dx / headR, v = dy / headR;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          let l = 0.26 - 0.38 * u - 0.42 * v + 0.54 * z + glow * 0.24;
          if (d > headR - 3.3 && d < headR - 1.5 && u < -0.15 && v < -0.15) l = 0.94;
          if (u > -0.58 && u < -0.3 && v > -0.55 && v < -0.28) l = 1.0;
          px(tBuf, x, y, pick(ramp, l, x, y, 0.16));
        }
      }
    }, U.K, 1);
  }

  function drawScene(f) {
    // Left -> Center -> Right wave shimmer & cheerful tiny bob!
    const pulseAt = (centerF) => {
      const d = Math.min(Math.abs(f - centerF), 48 - Math.abs(f - centerF));
      return d < 9 ? Math.cos(d / 9 * Math.PI * 0.5) : 0;
    };
    const gL = pulseAt(8);
    const gC = pulseAt(22);
    const gR = pulseAt(36);

    const bL = Math.round(gL * -1.8);
    const bC = Math.round(gC * -2.2);
    const bR = Math.round(gR * -1.8);

    // Background flanking team members in light sky-cyan blue
    drawMember(18, 28 + bL, 7.6, 38 + bL, 53 + bL, 10.6, C_RAMP, gL);
    drawMember(50, 28 + bR, 7.6, 38 + bR, 53 + bR, 10.6, C_RAMP, gR);

    // Foreground larger center leader silhouette in rich royal blue
    drawMember(34, 22 + bC, 9.8, 34 + bC, 56 + bC, 14.5, B_RAMP, gC);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Sequential sparkles traveling left -> center -> right above the three heads!
    const sL = (f - 4 + 48) % 48;
    if (sL < 8) star(16, 17, [0, 1, 2, 3, 2, 1, 0, 0][sL], U.C4);
    const sC = (f - 18 + 48) % 48;
    if (sC < 9) star(34, 10, [0, 1, 2, 3, 3, 2, 1, 0, 0][sC], U.B4);
    const sR = (f - 32 + 48) % 48;
    if (sR < 8) star(52, 17, [0, 1, 2, 3, 2, 1, 0, 0][sR], U.C4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_user_group_16bit;
},
function(){
const ui_volume_high_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    N0: "#141c38", N1: "#23335e", N2: "#3a528a", N3: "#607eb8", N4: "#9bb6e6", N5: "#e0edff",
    B0: "#163d7a", B1: "#2265b8", B2: "#3898eb", B3: "#6eccff", B4: "#b8edff", B5: "#f0fcff",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.18) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function roundBox(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(0, x0 + r - x, x - (x1 - r));
    const dy = Math.max(0, y0 + r - y, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }

  const N_RAMP = [U.N0, U.N1, U.N2, U.N3, U.N4, U.N5];
  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4, U.B5];

  function drawScene(f) {
    // Inner -> Middle -> Outer sequential wave pulse (24-frame lively cycle)
    const t = f % 24;
    const kick = (t >= 2 && t <= 6) ? 1 : 0;

    // 1. Chunky deep-navy 16bit speaker cabinet + flared horn cone
    addLayer((tBuf) => {
      const bx0 = 8 - kick, bx1 = 19 - kick, by0 = 24, by1 = 44;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          if (!roundBox(x, y, bx0, by0, bx1, by1, 3)) continue;
          const v = (y - by0) / (by1 - by0);
          const u = (x - bx0) / (bx1 - bx0);
          let l = 0.68 - v * 0.42 - u * 0.14;
          if (y <= by0 + 2) l = 0.88;
          if (y >= by1 - 2) l -= 0.18;
          px(tBuf, x, y, pick(N_RAMP, l, x, y, 0.18));
        }
      }
      // Flared speaker cone horn (x: 19..33) expanding from y=24..44 to y=13..55
      const cx0 = 18, cx1 = 33 + kick;
      for (let x = cx0; x <= cx1; x++) {
        const u = (x - cx0) / (cx1 - cx0);
        const top = 24 - u * 11;
        const bot = 44 + u * 11;
        for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
          const v = (y - top) / (bot - top || 1);
          let l = 0.72 - v * 0.46 - u * 0.08;
          // Crisp glossy upper bevel slope along flared horn
          if (y <= top + 2.5) l = 0.94 - u * 0.1;
          // Dark lower bevel
          if (y >= bot - 2.5) l -= 0.22;
          // Inner vertical metallic front rim lip
          if (x >= cx1 - 2) l = v < 0.4 ? 0.88 : v < 0.75 ? 0.56 : 0.28;
          // Slight subtle pulse glow when sound bursts
          if (kick && x >= cx1 - 3) l += 0.12;
          px(tBuf, x, y, pick(N_RAMP, l, x, y, 0.18));
        }
      }
    }, U.K, 1);

    // 2. Three bold blue-cyan sound-wave arcs lighting up from inner -> outer!
    const waves = [
      { r: 8.5, halfAng: 0.88, thick: 2.3, peak: 4 },
      { r: 16.0, halfAng: 0.96, thick: 2.4, peak: 10 },
      { r: 23.5, halfAng: 1.0, thick: 2.5, peak: 16 }
    ];
    const acx = 34, acy = 34;

    for (const w of waves) {
      const distT = Math.min(Math.abs(t - w.peak), 24 - Math.abs(t - w.peak));
      const lit = distT < 6 ? Math.cos(distT / 6 * Math.PI * 0.5) : 0;
      const push = Math.round(lit * 1.1);
      addLayer((tBuf) => {
        const steps = Math.max(24, Math.ceil(w.r * w.halfAng * 5));
        for (let i = 0; i <= steps; i++) {
          const a = -w.halfAng + (i / steps) * (w.halfAng * 2);
          const xC = acx + push + Math.cos(a) * w.r;
          const yC = acy + Math.sin(a) * w.r;
          for (let dr = -w.thick; dr <= w.thick; dr += 0.5) {
            // Rounded end caps
            const capT = Math.min(i, steps - i);
            const eff = capT < 3 ? (capT / 3) * w.thick : w.thick;
            if (Math.abs(dr) > eff) continue;
            const xx = xC + Math.cos(a) * dr;
            const yy = yC + Math.sin(a) * dr;
            let l = 0.44 + lit * 0.44 + (a < 0 ? 0.14 : -0.14) - (dr < 0 ? 0.06 : -0.12);
            px(tBuf, xx, yy, pick(B_RAMP, l, xx, yy, 0.16));
          }
        }
      }, U.K, 1);
    }

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_volume_high_16bit;
},
function(){
const ui_volume_low_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    N0: "#141c38", N1: "#23335e", N2: "#3a528a", N3: "#607eb8", N4: "#9bb6e6", N5: "#e0edff",
    B0: "#163d7a", B1: "#2265b8", B2: "#3898eb", B3: "#6eccff", B4: "#b8edff", B5: "#f0fcff",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.18) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function roundBox(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(0, x0 + r - x, x - (x1 - r));
    const dy = Math.max(0, y0 + r - y, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }

  const N_RAMP = [U.N0, U.N1, U.N2, U.N3, U.N4, U.N5];
  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4, U.B5];

  function drawScene(f) {
    const ph = f / 48 * Math.PI * 2;
    // Calm, gentle breathing pulse for low volume
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const waveShift = Math.round(pulse * 1.4);

    // 1. Generously scaled deep-navy speaker icon centered for balanced 75% occupancy
    addLayer((tBuf) => {
      const bx0 = 11, bx1 = 24, by0 = 23, by1 = 45;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          if (!roundBox(x, y, bx0, by0, bx1, by1, 3)) continue;
          const v = (y - by0) / (by1 - by0);
          const u = (x - bx0) / (bx1 - bx0);
          let l = 0.68 - v * 0.42 - u * 0.14;
          if (y <= by0 + 2) l = 0.88;
          if (y >= by1 - 2) l -= 0.18;
          px(tBuf, x, y, pick(N_RAMP, l, x, y, 0.18));
        }
      }
      // Flared speaker horn extending smoothly from y=23..45 to y=11..57
      const cx0 = 23, cx1 = 41;
      for (let x = cx0; x <= cx1; x++) {
        const u = (x - cx0) / (cx1 - cx0);
        const top = 23 - u * 12;
        const bot = 45 + u * 12;
        for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
          const v = (y - top) / (bot - top || 1);
          let l = 0.72 - v * 0.46 - u * 0.08;
          if (y <= top + 2.5) l = 0.94 - u * 0.1;
          if (y >= bot - 2.5) l -= 0.22;
          if (x >= cx1 - 2) l = v < 0.4 ? 0.86 : v < 0.75 ? 0.56 : 0.28;
          px(tBuf, x, y, pick(N_RAMP, l, x, y, 0.18));
        }
      }
    }, U.K, 1);

    // 2. Single modest small blue sound-wave arc pulsing gently beside speaker mouth
    addLayer((tBuf) => {
      const acx = 42 + waveShift, acy = 34;
      const r = 10.5 + pulse * 0.9;
      const halfAng = 0.76 + pulse * 0.06;
      const thick = 2.4;
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const a = -halfAng + (i / steps) * (halfAng * 2);
        const xC = acx + Math.cos(a) * r;
        const yC = acy + Math.sin(a) * r;
        for (let dr = -thick; dr <= thick; dr += 0.5) {
          const capT = Math.min(i, steps - i);
          const eff = capT < 4 ? (capT / 4) * thick : thick;
          if (Math.abs(dr) > eff) continue;
          const xx = xC + Math.cos(a) * dr;
          const yy = yC + Math.sin(a) * dr;
          let l = 0.48 + pulse * 0.36 + (a < 0 ? 0.12 : -0.14) - (dr < 0 ? 0.06 : -0.12);
          px(tBuf, xx, yy, pick(B_RAMP, l, xx, yy, 0.16));
        }
      }
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_volume_low_16bit;
}
]);
