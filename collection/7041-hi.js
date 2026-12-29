window.pixelBatch("7041-hi",[
function(){
const striped_tiger_tail_hi = (() => {
  // 力強く揺れるトラの尻尾　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const bestDist = new Float32Array(N * N);
  const bestS = new Float32Array(N * N);
  const bestU = new Float32Array(N * N);
  const S = 38;
  const cxArr = new Float32Array(S + 1);
  const cyArr = new Float32Array(S + 1);
  const radArr = new Float32Array(S + 1);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.5) {
    const bv = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
    const i = clamp(Math.floor(v * ramp.length + (bv - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
  function hashInt(a, b) {
    let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Vivid rich tiger amber-orange fur, deep velvety black stripes, warm cream belly edge
  const furRamp = R("#401205", "#691f07", "#942e09", "#bd400c", "#de5712", "#f2731a", "#ff962e", "#ffb859");
  const creamRamp = R("#7d4f28", "#a8703b", "#cc9558", "#e6bc82", "#f5dab0");
  const stripeRamp = R("#0b080d", "#17121a", "#261e26", "#3b2e36", "#544044");
  const cutRamp = R("#612a18", "#944628", "#bf633b", "#de8a5b");
  const outCol = rgb("#1c0a07");

  const stripeCenters = [0.14, 0.28, 0.42, 0.56, 0.70, 0.82];

  // Track previous frame dirty bounding box for super-fast clearing (<1.2ms per frame!)
  let dMinX = 6, dMinY = 6, dMaxX = N - 7, dMaxY = N - 7;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const phase = (t / PERIOD) * Math.PI * 2;

    // Clear only previous dirty rectangle
    for (let y = dMinY; y <= dMaxY; y++) {
      const row = y * N;
      out.fill(0, row + dMinX, row + dMaxX + 1);
      occ.fill(0, row + dMinX, row + dMaxX + 1);
      bestDist.fill(9, row + dMinX, row + dMaxX + 1);
    }

    // Lush supple S-curve tiger tail: rooted at lower-left, sweeping right, curling gracefully back left at plush tip!
    for (let i = 0; i <= S; i++) {
      const s = i / S;
      const swayBase = Math.sin(phase) * (s * s) * 20;
      const waveTrail = Math.sin(phase - s * 2.8) * s * 10;
      const sShape = Math.sin(s * Math.PI * 1.9 - 0.35) * 32 * (0.45 + 0.55 * s);
      cxArr[i] = 78 + sShape + swayBase + waveTrail;
      cyArr[i] = 136 - s * 106 + Math.cos(phase + s * 2.1) * (s * 3.0);
      const rBase = 17.5 - 3.6 * s + Math.sin(s * Math.PI) * 2.2;
      radArr[i] = s > 0.90 ? rBase * Math.sqrt(Math.max(0.06, 1 - ((s - 0.90) / 0.10) ** 2)) : rBase;
    }

    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (let i = 0; i <= S; i++) {
      const s = i / S;
      const cx = cxArr[i], cy = cyArr[i];
      const rad = radArr[i];
      const ni = Math.min(S, i + 1), pi = Math.max(0, i - 1);
      const tx = cxArr[ni] - cxArr[pi], ty = cyArr[ni] - cyArr[pi];
      const tl = Math.sqrt(tx * tx + ty * ty) || 1;
      const nx = -ty / tl, ny = tx / tl;

      const rr = Math.ceil(rad + 1);
      const x0 = Math.max(8, Math.floor(cx - rr)), x1 = Math.min(N - 9, Math.ceil(cx + rr));
      const y0 = Math.max(8, Math.floor(cy - rr)), y1 = Math.min(N - 9, Math.ceil(cy + rr));
      if (x0 < minX) minX = x0; if (x1 > maxX) maxX = x1;
      if (y0 < minY) minY = y0; if (y1 > maxY) maxY = y1;
      const invR = 1 / Math.max(0.5, rad);
      const invR2 = invR * invR;
      for (let y = y0; y <= y1; y++) {
        const dy = y - cy;
        const dy2 = dy * dy;
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          const d2 = (dx * dx + dy2) * invR2;
          if (d2 <= 1.0) {
            const idx = row + x;
            if (d2 < bestDist[idx]) {
              bestDist[idx] = d2;
              bestS[idx] = s;
              bestU[idx] = (dx * nx + dy * ny) * invR;
              occ[idx] = 1;
            }
          }
        }
      }
    }

    minX = Math.max(7, minX - 2); minY = Math.max(7, minY - 2);
    maxX = Math.min(N - 8, maxX + 2); maxY = Math.min(N - 8, maxY + 2);
    dMinX = minX; dMinY = minY; dMaxX = maxX; dMaxY = maxY;

    const b0x = cxArr[0], b0y = cyArr[0];
    for (let y = minY; y <= maxY; y++) {
      const row = y * N;
      for (let x = minX; x <= maxX; x++) {
        const idx = row + x;
        if (!occ[idx]) {
          if (occ[idx - 1] || occ[idx + 1] || occ[idx - N] || occ[idx + N]) out[idx] = outCol;
          continue;
        }
        const s = bestS[idx];
        const u = clamp(bestU[idx], -1, 1);
        const nd2 = bestDist[idx];
        const z = Math.sqrt(Math.max(0, 1 - nd2));

        // Rich saturated cylindrical fur shading favoring upper-left warmth
        const lit = clamp(0.18 + 0.62 * z - 0.24 * u + 0.08 * s, 0.04, 0.96);
        // Fast directional fur strand bristle micro-texture
        const furTex = (hashInt((s * 90) | 0, (u * 14) | 0) - 0.5) * 0.16;

        // Bold jagged organic black tiger stripe rings wrapping tightly across fur!
        const warp = Math.sin(u * 5.2 + s * 14.0) * 0.022;
        let isStripe = false;
        for (let k = 0; k < 6; k++) {
          const sc = stripeCenters[k];
          const w = 0.040 + 0.012 * Math.cos(u * 2.5 + k * 1.3);
          if (Math.abs((s + warp) - sc) < w && u < 0.72) { isStripe = true; break; }
        }
        const isTip = s > 0.875 - Math.abs(u) * 0.02;
        const isBelly = !isTip && !isStripe && u > 0.56;

        if (s < 0.045 && nd2 < 0.64 && (x - b0x) * (x - b0x) + (y - b0y) * (y - b0y) < 256) {
          out[idx] = pick(cutRamp, clamp(0.45 + 0.35 * z - 0.18 * u, 0.1, 0.94), x, y, 0.45);
        } else if (isTip || isStripe) {
          out[idx] = pick(stripeRamp, clamp(lit * 0.72 + furTex * 0.5, 0.03, 0.88), x, y, 0.55);
        } else if (isBelly) {
          out[idx] = pick(creamRamp, clamp(lit * 0.82 + 0.14 + furTex * 0.4, 0.18, 0.96), x, y, 0.5);
        } else {
          out[idx] = pick(furRamp, clamp(lit + furTex, 0.08, 0.96), x, y, 0.55);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return striped_tiger_tail_hi;
},
function(){
const electric_pepper_grinder_hi = (() => {
  // 片手で挽く電動ペッパーミル　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const steelRamp = R("#293240", "#414e61", "#5e6e85", "#8193ab", "#a8b8cc", "#ccd9e6", "#e6eef5", "#ffffff");
  const blackRamp = R("#0d1017", "#181e29", "#252e3d", "#374459", "#4f607a", "#7186a6");
  const redBtnRamp = R("#4a0912", "#7d1221", "#b82132", "#e33f48", "#f77272", "#ffb8b3", "#fff0ed");
  const lampOnRamp = R("#ff7836", "#ffaa38", "#ffdf66", "#fffbe0");
  const lampOffRamp = R("#5e241b", "#8a3624", "#b84e2e");
  const chamberDark = R("#1a1312", "#2b1f1c", "#402d26", "#593e33");
  const cornBlack = R("#141010", "#261d1c", "#42332e", "#695249", "#94786b");
  const cornBrown = R("#382014", "#5c3520", "#854f30", "#b07046", "#d99d6e");
  const outCol = rgb("#0f121a");
  const glassHi = rgb("#eef7fc");
  const glassRim = rgb("#b8d4e6");

  const cx = 82, halfW = 24;

  function cylLight(u, x, y) {
    // Anisotropic brushed stainless steel cylindrical band highlight peaking left-of-center!
    const mainBand = Math.exp(-(((u + 0.36) * 2.5) ** 2)) * 0.72;
    const bounceBand = Math.exp(-(((u - 0.68) * 3.8) ** 2)) * 0.32;
    const ambient = 0.22 + (1 - Math.abs(u)) * 0.14;
    const brush = (hash2(0, y) - 0.5) * 0.05;
    return clamp(ambient + mainBand + bounceBand + brush, 0.04, 0.99);
  }

  function setPx(x, y, c) {
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    base[y * N + x] = c; occ[y * N + x] = 1;
  }

  // 1) Mill Body: Upper Brushed Steel Motor Housing (y=31..64)
  for (let y = 31; y <= 64; y++) {
    for (let x = cx - halfW; x <= cx + halfW; x++) {
      const u = (x - cx) / halfW;
      const isEdge = Math.abs(x - cx) === halfW || y === 31;
      if (isEdge) { setPx(x, y, outCol); continue; }
      const l = cylLight(u, x, y) - (y > 60 ? 0.14 : 0);
      setPx(x, y, pick(steelRamp, clamp(l, 0.06, 0.99), x, y, 0.45));
    }
  }

  // Slight black bevel collar cap rim between push button and stainless sleeve (y=26..32)
  for (let y = 26; y <= 32; y++) {
    const rad = y < 29 ? halfW - 1 : halfW;
    for (let x = cx - rad; x <= cx + rad; x++) {
      const u = (x - cx) / rad;
      const edge = Math.abs(x - cx) === rad || y === 26 || y === 32;
      setPx(x, y, edge ? outCol : pick(blackRamp, clamp(cylLight(u, x, y) * 0.85, 0.08, 0.96), x, y, 0.45));
    }
  }

  // Glossy Top Domed Ruby-Red Push Button (cx=82, y=15..27, rx=13)
  for (let y = 15; y <= 27; y++) {
    const v = (y - 25) / 10;
    const hw = Math.round(13.5 * Math.sqrt(Math.max(0, 1 - Math.min(1, v * v))));
    for (let x = cx - hw; x <= cx + hw; x++) {
      if (y === 15 || Math.abs(x - cx) === hw) { setPx(x, y, outCol); continue; }
      const u = (x - cx) / Math.max(1, hw);
      const z = Math.sqrt(Math.max(0, 1 - u * u * 0.7 - v * v * 0.7));
      const l = clamp(0.26 + 0.74 * Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z), 0.10, 0.99);
      setPx(x, y, pick(redBtnRamp, l, x, y, 0.45));
    }
  }
  // Crisp white specular highlight pill on red thumb button
  for (let x = cx - 6; x <= cx - 2; x++) { setPx(x, 19, redBtnRamp[6]); setPx(x, 20, redBtnRamp[5]); }

  // 2) Matte-Black Upper Grip Ring (y=64..70)
  for (let y = 64; y <= 70; y++) {
    for (let x = cx - halfW - 1; x <= cx + halfW + 1; x++) {
      const u = (x - cx) / (halfW + 1);
      const edge = Math.abs(x - cx) === halfW + 1 || y === 64 || y === 70;
      setPx(x, y, edge ? outCol : pick(blackRamp, clamp(cylLight(u, x, y) * 0.85, 0.08, 0.95), x, y, 0.45));
    }
  }

  // 3) Transparent Acrylic Peppercorn Chamber (y=71..98) packed with glossy peppercorns!
  for (let y = 71; y <= 98; y++) {
    for (let x = cx - halfW + 1; x <= cx + halfW - 1; x++) {
      if (Math.abs(x - cx) === halfW - 1) { setPx(x, y, outCol); continue; }
      const u = (x - cx) / (halfW - 1);
      const bgL = clamp(0.22 + (1 - Math.abs(u)) * 0.20, 0.06, 0.65);
      setPx(x, y, pick(chamberDark, bgL, x, y, 0.5));
    }
  }
  // Pack 48 glossy 3D round peppercorns (black, dark brown, tan Tellicherry blend)
  const corns = [];
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 8; col++) {
      const px = cx - 19 + col * 5.4 + (row & 1) * 2.4 + (hash2(col, row) - 0.5) * 2.2;
      const py = 74 + row * 4.4 + (hash2(row, col + 19) - 0.5) * 1.8;
      const r = 2.6 + hash2(col + 31, row) * 1.1;
      const tone = hash2(col + 7, row + 13) > 0.68 ? cornBrown : cornBlack;
      corns.push([px, py, r, tone]);
    }
  }
  for (const [px, py, r, ramp] of corns) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const rx = Math.round(px + dx), ry = Math.round(py + dy);
        if (rx <= cx - halfW + 1 || rx >= cx + halfW - 1 || ry < 71 || ry > 98) continue;
        const u = dx / r, v = dy / r, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = clamp(0.18 + 0.80 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), 0.04, 0.99);
        setPx(rx, ry, pick(ramp, l, rx, ry, 0.4));
      }
    }
  }
  // Crisp opaque acrylic glass specular vertical streaks over the peppercorn chamber!
  for (let y = 72; y <= 97; y++) {
    base[y * N + (cx - 13)] = glassHi;
    base[y * N + (cx - 12)] = glassHi;
    base[y * N + (cx - 10)] = glassRim;
    if (bayer(cx + 15, y) > 0.35) base[y * N + (cx + 15)] = glassRim;
    // Slight curved horizontal rim glints top/bottom
    if (y === 72 || y === 97) {
      for (let x = cx - 20; x <= cx + 20; x++) if (bayer(x, y) > 0.3) base[y * N + x] = glassRim;
    }
  }

  // 4) Matte-Black Lower Motor Base Skirt (y=99..121) + Bottom Steel Burr Bezel (y=121..126)
  for (let y = 99; y <= 121; y++) {
    const rad = halfW + (y > 113 ? 1 : 0);
    for (let x = cx - rad; x <= cx + rad; x++) {
      const u = (x - cx) / rad;
      const edge = Math.abs(x - cx) === rad || y === 99 || y === 121;
      setPx(x, y, edge ? outCol : pick(blackRamp, clamp(cylLight(u, x, y) * 0.88 - (y > 116 ? 0.14 : 0), 0.06, 0.94), x, y, 0.45));
    }
  }
  // Brushed stainless steel bottom bevel collar & burr mouth (ellipse bottom cap)
  for (let y = 121; y <= 128; y++) {
    const v = (y - 121) / 7;
    const hw = Math.round((halfW - 2) * (1 - v * 0.15));
    for (let x = cx - hw; x <= cx + hw; x++) {
      const u = (x - cx) / Math.max(1, hw);
      const edge = Math.abs(x - cx) === hw || y === 128;
      setPx(x, y, edge ? outCol : pick(steelRamp, clamp(cylLight(u, x, y) * 0.90 - v * 0.25, 0.06, 0.95), x, y, 0.45));
    }
  }

  // Crisp subtle vertical chrome accent ring below red button
  for (let y = 32; y <= 63; y++) {
    base[y * N + (cx - 10)] = steelRamp[7];
    base[y * N + (cx - 9)] = steelRamp[7];
  }

  // Falling crushed black peppercorn seeds definition
  const seeds = [];
  for (let i = 0; i < 16; i++) {
    seeds.push({
      off: (i * 3) % PERIOD,
      xOff: (hash2(i, 11) - 0.5) * 32,
      drift: (hash2(i, 29) - 0.5) * 14,
      r: hash2(i, 47) > 0.55 ? 2 : 1,
      col: hash2(i, 61) > 0.5 ? cornBlack[1] : cornBrown[2]
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);

    // Subtle button press depression rhythm when grinding active!
    const grinding = (t >= 4 && t <= 42);
    const lampRamp = grinding ? lampOnRamp : lampOffRamp;
    // Glowing indicator LED lamp pill centered on lower matte-black housing (y=112..116)
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 7, dy / 2.2);
        if (d <= 1.0) {
          out[(114 + dy) * N + (cx + dx)] = pick(lampRamp, clamp(1.0 - d * 0.65, 0.1, 0.99), cx + dx, 114 + dy, 0.35);
        }
      }
    }
    // Warm amber-gold worklight cone reflection right beneath bottom burr while grinding!
    if (grinding) {
      for (let y = 129; y <= 136; y++) {
        const hw = 10 + (y - 129) * 1.4;
        for (let x = cx - Math.round(hw); x <= cx + Math.round(hw); x++) {
          if (bayer(x, y) > 0.58 + (y - 129) * 0.05) {
            out[y * N + x] = lampOnRamp[2];
          }
        }
      }
    }

    // Crisp tumbling cracked black peppercorns falling continuously down to y=146!
    for (const s of seeds) {
      const p = ((t + s.off) % PERIOD) / PERIOD;
      const py = Math.round(128 + p * 18);
      const px = Math.round(cx + s.xOff * (0.45 + p * 0.72) + s.drift * p);
      if (py >= 129 && py <= 146 && px >= 40 && px <= 124) {
        out[py * N + px] = s.col;
        if (s.r >= 2) {
          out[py * N + px + 1] = cornBlack[0];
          out[(py + 1) * N + px] = cornBrown[1];
          out[(py - 1) * N + px] = cornBlack[3];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_pepper_grinder_hi;
},
function(){
const cranberry_rosemary_fizz_hi = (() => {
  // 赤い実とハーブのクランベリー炭酸　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const rubyRamp = R("#380614", "#5c0a21", "#851230", "#b01e40", "#d63150", "#f05469", "#ff8794", "#ffc2c7");
  const berryRamp = R("#30040f", "#5e091b", "#961229", "#c92238", "#ed4758", "#ff999e", "#ffe8e8");
  const iceRamp = R("#c97387", "#e8a0af", "#f7cad2", "#fce6ea", "#ffffff");
  const glassRamp = R("#5c748a", "#88a2ba", "#b5ccde", "#dcebf5", "#f2f8fc", "#ffffff");
  const herbRamp = R("#112e1a", "#1c4a28", "#2d6b39", "#468f4d", "#6bb369", "#9ed692", "#cff0be");
  const stemRamp = R("#382315", "#5c3b24", "#825737");
  const glassOut = rgb("#2c3c4f");
  const herbOut = rgb("#0d2415");

  const cx = 78;
  const topY = 44, liqY = 58, botY = 143, baseGlassY = 132;
  function glassHW(y) {
    const t = clamp((y - topY) / (botY - topY), 0, 1);
    return 33 - t * 6; // sleek tapered highball glass
  }

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    base[y * N + x] = c; occ[y * N + x] = 1;
  }

  // 1) Rear Rosemary Sprig extending gracefully above and into the ruby soda!
  function drawRosemary(bx0, by0, bx1, by1, isUpper) {
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const sx = bx0 + (bx1 - bx0) * f + Math.sin(f * Math.PI) * 3;
      const sy = by0 + (by1 - by0) * f;
      if (isUpper && sy > liqY + 2) continue;
      if (!isUpper && sy <= liqY - 2) continue;
      // Pairs of plump pine-green rosemary needles fanning along stem
      if (i % 5 === 0 && i > 2) {
        for (const side of [-1, 1]) {
          const ang = -1.15 + side * 0.72 + Math.sin(i * 0.7) * 0.1;
          const len = (11 - Math.abs(f - 0.5) * 6);
          for (let k = 0; k <= Math.ceil(len * 2); k++) {
            const kf = k / (len * 2);
            const nx = Math.round(sx + Math.cos(ang) * kf * len);
            const ny = Math.round(sy + Math.sin(ang) * kf * len);
            const w = kf < 0.75 ? 1.8 : 0.9;
            for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) {
              for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
                if (Math.hypot(dx, dy) <= w) {
                  const shade = clamp(0.35 + kf * 0.40 - dy * 0.15 - (isUpper ? 0 : 0.18), 0.08, 0.96);
                  setPx(nx + dx, ny + dy, pick(herbRamp, shade, nx + dx, ny + dy, 0.4));
                }
              }
            }
          }
        }
      }
      // Woody central rosemary stem
      setPx(sx, sy, pick(stemRamp, isUpper ? 0.55 : 0.25, sx, sy, 0.3));
      setPx(sx + 1, sy, herbOut);
    }
  }
  // Draw crisp upper rosemary frond first so rim overlaps naturally!
  drawRosemary(88, 66, 118, 18, true);

  // 2) Tall Crystal Glass Body + Deep Ruby Cranberry Soda + Thick Faceted Glass Base!
  for (let y = topY - 4; y <= botY; y++) {
    const hw = glassHW(y);
    const rx = Math.round(hw);
    // Curved upper glass lip ellipse
    if (y <= topY + 6) {
      for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
        const u = (x - cx) / (hw + 0.5), v = (y - topY) / 5.5;
        const d = Math.hypot(u, v);
        if (d > 0.90 && d <= 1.05) setPx(x, y, d > 0.99 ? glassOut : pick(glassRamp, 0.85 - v * 0.25, x, y, 0.3));
      }
      continue;
    }
    for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
      const dx = Math.abs(x - cx);
      const isOuter = dx >= rx - 0 || y === botY;
      const isGlassWall = dx >= rx - 3;
      if (isOuter) { setPx(x, y, glassOut); continue; }
      if (y >= baseGlassY) {
        // Heavy thick clear faceted crystal glass punt at base of highball
        const u = (x - cx) / hw;
        const vt = (y - baseGlassY) / (botY - baseGlassY);
        const l = clamp(0.68 - Math.abs(u) * 0.25 - vt * 0.22 + (u < -0.2 ? 0.20 : 0), 0.16, 0.99);
        setPx(x, y, vt < 0.16 ? rubyRamp[1] : pick(glassRamp, l, x, y, 0.5));
      } else if (isGlassWall) {
        const u = (x - cx) / hw;
        const l = clamp(0.75 + (u < 0 ? 0.18 : -0.18) - Math.abs(y - 80) * 0.002, 0.25, 0.99);
        setPx(x, y, pick(glassRamp, l, x, y, 0.4));
      } else if (y < liqY) {
        // Empty clear crystal headspace above ruby meniscus
        const u = (x - cx) / hw;
        if (Math.abs(u + 0.55) < 0.12 || Math.abs(u - 0.65) < 0.07) setPx(x, y, glassRamp[4]);
        else if (bayer(x, y) > 0.82 && u < 0) setPx(x, y, glassRamp[3]);
      } else {
        // Rich deep ruby-crimson soda gradient (deeper at bottom, sparkling bright ruby at top!)
        const u = (x - cx) / (hw - 3);
        const v = (y - liqY) / (baseGlassY - liqY);
        const l = clamp(0.74 - v * 0.48 - Math.abs(u) * 0.28 + (u < -0.15 ? 0.10 : 0), 0.08, 0.96);
        setPx(x, y, pick(rubyRamp, l, x, y, 0.6));
      }
    }
  }

  // Luminous bright ruby-pink elliptical meniscus rim right at top of liquid (y=liqY)
  for (let y = liqY - 4; y <= liqY + 4; y++) {
    const hw = glassHW(liqY) - 3.2;
    for (let x = cx - Math.ceil(hw); x <= cx + Math.ceil(hw); x++) {
      const u = (x - cx) / hw, v = (y - liqY) / 4.0;
      const d = Math.hypot(u, v);
      if (d <= 1.0) {
        const l = clamp(0.84 - d * 0.28 - u * 0.16 + v * 0.10, 0.35, 0.99);
        setPx(x, y, pick(rubyRamp, l, x, y, 0.45));
      }
    }
  }

  // 3) Crisp Faceted Tilted Ice Cubes bobbing inside the ruby soda
  function drawIce(icx, icy, sz, rot) {
    const c = Math.cos(rot), s = Math.sin(rot);
    for (let dy = -sz - 2; dy <= sz + 2; dy++) {
      for (let dx = -sz - 2; dx <= sz + 2; dx++) {
        const lx = dx * c - dy * s, ly = dx * s + dy * c;
        if (Math.abs(lx) > sz || Math.abs(ly) > sz) continue;
        const px = Math.round(icx + dx), py = Math.round(icy + dy);
        if (px <= cx - glassHW(py) + 3 || px >= cx + glassHW(py) - 3 || py < liqY + 2 || py >= baseGlassY - 1) continue;
        const corner = Math.max(Math.abs(lx), Math.abs(ly)) / sz;
        const l = corner > 0.80 ? clamp(0.88 - ly * 0.04, 0.42, 0.99) : clamp(0.45 - (lx + ly) * 0.04, 0.12, 0.92);
        base[py * N + px] = pick(iceRamp, l, px, py, 0.45);
      }
    }
  }
  drawIce(cx - 11, 74, 11, 0.28);
  drawIce(cx + 12, 82, 10, -0.35);
  drawIce(cx - 3, 102, 11, 0.15);

  // 4) Plump Glossy Submerged Cranberries with crisp round specular highlights
  const berries = [[cx + 11, 66, 6.2], [cx - 14, 92, 6.5], [cx + 12, 114, 6.8], [cx - 9, 121, 6.4]];
  for (const [bx, by, br] of berries) {
    for (let dy = -Math.ceil(br); dy <= Math.ceil(br); dy++) {
      for (let dx = -Math.ceil(br); dx <= Math.ceil(br); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        const u = dx / br, v = dy / br, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = clamp(0.22 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z), 0.06, 0.99);
        setPx(bx + dx, by + dy, d > br - 0.65 ? berryRamp[0] : pick(berryRamp, l, bx + dx, by + dy, 0.4));
      }
    }
    setPx(bx - 2, by - 2, berryRamp[6]);
  }

  // Redraw lower rosemary sprig subtly submerged inside liquid
  drawRosemary(88, 66, 74, 116, false);

  // 5) Crisp razor-sharp Opaque Specular Glass Reflection Strips on left & right walls!
  for (let y = topY + 6; y < baseGlassY; y++) {
    const hw = glassHW(y);
    const lx1 = Math.round(cx - hw + 6);
    const lx2 = Math.round(cx - hw + 10);
    const rx1 = Math.round(cx + hw - 7);
    base[y * N + lx1] = glassRamp[5];
    base[y * N + lx1 + 1] = glassRamp[4];
    if (y % 4 !== 0) base[y * N + lx2] = glassRamp[3];
    if (y > liqY && y % 2 === 0) base[y * N + rx1] = glassRamp[3];
  }

  // Clean outline around bottom of upper rosemary needles
  for (let y = 12; y <= liqY + 2; y++) {
    for (let x = 78; x <= 130; x++) {
      const i = y * N + x;
      if (!occ[i] && (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N])) {
        base[i] = herbOut;
      }
    }
  }

  // Effervescent fizz bubbles rising continuously upward
  const bubbles = [];
  for (let i = 0; i < 24; i++) {
    bubbles.push({
      x: cx + (hash2(i, 7) - 0.5) * 42,
      off: Math.floor(hash2(i, 19) * PERIOD),
      r: hash2(i, 31) > 0.65 ? 2 : 1,
      wob: hash2(i, 43) * Math.PI * 2
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);

    for (const b of bubbles) {
      const p = ((t + b.off) % PERIOD) / PERIOD;
      const by = Math.round((baseGlassY - 4) - p * (baseGlassY - liqY - 4));
      const bx = Math.round(b.x + Math.sin(p * Math.PI * 4 + b.wob) * 2.2);
      const hw = glassHW(by) - 5;
      if (Math.abs(bx - cx) > hw || by < liqY - 1 || by > baseGlassY - 2) continue;
      if (b.r >= 2) {
        out[by * N + bx] = glassRamp[5];
        out[by * N + bx + 1] = rubyRamp[7];
        out[(by + 1) * N + bx] = rubyRamp[7];
        out[(by + 1) * N + bx + 1] = rubyRamp[6];
      } else {
        out[by * N + bx] = glassRamp[5];
      }
    }

    // Crisp sparkling glint pulsing along top-left rim highlight
    const glintY = Math.round(62 + Math.sin((t / PERIOD) * Math.PI * 2) * 8);
    const gx = Math.round(cx - glassHW(glintY) + 6);
    for (let d = -4; d <= 4; d++) {
      out[(glintY + d) * N + gx] = glassRamp[5];
      if (Math.abs(d) <= 2) out[glintY * N + gx + d] = glassRamp[5];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cranberry_rosemary_fizz_hi;
},
function(){
const blue_agapanthus_globe_hi = (() => {
  // 水色の小花が球状に咲くアガパンサス　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const leafRamp = R("#0f2b1c", "#1a472c", "#2a693d", "#408f50", "#5fb567", "#8ad685", "#c2eda8");
  const stemRamp = R("#143622", "#225733", "#367d47", "#53a35d", "#7fc77c", "#b5e6a5");
  const petalRamp = R("#1e245c", "#323d8c", "#4d5ec2", "#6e84e3", "#94aef5", "#bcd1ff", "#e8f2ff", "#ffffff");
  const petalBack = R("#171c47", "#263070", "#3a4999", "#5568bf");
  const stamenCol = rgb("#fff09e");
  const outLeaf = rgb("#0b1f14");
  const outFloret = rgb("#171c47");

  // Pre-generate spherical umbel florets (Fibonacci sphere distribution -> gorgeous natural burst!)
  const florets = [];
  const count = 30;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const z = 1 - (i / (count - 1)) * 2;
    const radXY = Math.sqrt(Math.max(0, 1 - z * z));
    const theta = golden * i;
    const x = Math.cos(theta) * radXY;
    const y = Math.sin(theta) * radXY;
    const depth = z; // -1 back -> +1 front
    florets.push({
      ux: x * (22 + hash2(i, 3) * 11),
      uy: y * (21 + hash2(i, 7) * 10),
      ang: Math.atan2(y, x),
      depth,
      size: 6.2 + (depth > 0 ? 1.8 : 0.4) + hash2(i, 11) * 1.4,
      tw: hash2(i, 19) * Math.PI * 2
    });
  }
  florets.sort((a, b) => a.depth - b.depth);

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    out[y * N + x] = c; occ[y * N + x] = 1;
  }

  function drawStarFloret(cx, cy, rot, sz, depth) {
    // 6-petal lily-like agapanthus star trumpet floret
    const ramp = depth < -0.2 ? petalBack : petalRamp;
    const litBase = clamp(0.45 + depth * 0.35 - (cy - 48) * 0.008 - (cx - 82) * 0.006, 0.14, 0.96);
    for (let p = 0; p < 6; p++) {
      const a = rot + p * (Math.PI / 3);
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = -sa, ny = ca;
      for (let k = 1; k <= Math.ceil(sz); k++) {
        const f = k / sz;
        const w = (1 - Math.abs(f - 0.55) * 1.45) * 2.3 + 0.5;
        for (let ww = -Math.ceil(w); ww <= Math.ceil(w); ww++) {
          const px = cx + ca * k + nx * ww;
          const py = cy + sa * k + ny * ww;
          const l = clamp(litBase + f * 0.25 - Math.abs(ww) * 0.10, 0.08, 0.99);
          setPx(px, py, pick(ramp, l, px, py, 0.45));
        }
      }
    }
    // Deep indigo trumpet throat + golden-white pollen stamen tip
    setPx(cx, cy, depth < -0.2 ? petalBack[0] : stamenCol);
    setPx(cx + Math.round(Math.cos(rot)), cy + Math.round(Math.sin(rot)), stamenCol);
  }

  function drawBasalLeaf(x0, y0, cx, cy, x1, y1, maxW) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const omt = 1 - t;
      const x = omt * omt * x0 + 2 * omt * t * cx + t * t * x1;
      const y = omt * omt * y0 + 2 * omt * t * cy + t * t * y1;
      const w = maxW * Math.sin(Math.pow(t, 0.72) * Math.PI);
      const dx = 2 * omt * (cx - x0) + 2 * t * (x1 - cx);
      const dy = 2 * omt * (cy - y0) + 2 * t * (y1 - cy);
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      for (let ww = -Math.ceil(w); ww <= Math.ceil(w); ww++) {
        const u = ww / Math.max(1, w);
        const vein = Math.abs(u) < 0.16 ? 0.18 : 0;
        const l = clamp(0.45 + 0.35 * (1 - Math.abs(u)) + vein - t * 0.12 - (ny > 0 ? 0.12 : -0.10), 0.10, 0.96);
        setPx(x + nx * ww, y + ny * ww, pick(leafRamp, l, x + nx * ww, y + ny * ww, 0.5));
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.fill(0);
    occ.fill(0);
    const sway = Math.sin((t / PERIOD) * Math.PI * 2);

    // 1) Sturdy Graceful Stem arching subtly in summer breeze from (82, 142) to globe center
    const headX = 82 + sway * 7.5;
    const headY = 50 + Math.abs(sway) * 1.4;
    const steps = 95;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const sx = 82 + (headX - 82) * (f * f);
      const sy = 142 + (headY - 142) * f;
      const hw = 4.2 - f * 1.0;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        const l = clamp(0.28 + 0.65 * Math.cos((u + 0.35) * 1.25), 0.10, 0.96);
        setPx(sx + dx, sy, pick(stemRamp, l, sx + dx, sy, 0.45));
      }
    }

    // 2) Arching Strap-Like Glossy Basal Leaves fanning richly at bottom
    drawBasalLeaf(82, 141, 60, 108, 42 + sway * 2, 128, 6.2);
    drawBasalLeaf(82, 141, 104, 109, 122 + sway * 2, 127, 6.2);
    drawBasalLeaf(82, 142, 68, 118, 52 + sway * 1.5, 143, 5.8);
    drawBasalLeaf(82, 142, 96, 118, 113 + sway * 1.5, 143, 5.8);
    drawBasalLeaf(82, 142, 82, 115, 73 + sway * 1.2, 140, 4.6);

    // 3) Slender radial green pedicel stalks inside the flower umbel connecting stem top to florets!
    for (const f of florets) {
      const fx = headX + f.ux + sway * 1.2;
      const fy = headY + f.uy;
      const pSteps = 16;
      for (let k = 0; k <= pSteps; k++) {
        const q = k / pSteps;
        setPx(headX + (fx - headX) * q, headY + 4 + (fy - (headY + 4)) * q, f.depth < 0 ? stemRamp[1] : stemRamp[3]);
      }
    }

    // Crisp outline around leaves & stem first (natural botanical dark pine edge)
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (!occ[i] && y > 76 && (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N])) {
          out[i] = outLeaf;
        }
      }
    }

    // 4) Lush Bursting Spherical Umbel of Pale Periwinkle-Blue Star Florets!
    for (const f of florets) {
      const wobble = Math.sin((t / PERIOD) * Math.PI * 2 + f.tw) * 0.14;
      const fx = headX + f.ux + sway * 1.2 + Math.sin(f.tw + sway) * 0.9;
      const fy = headY + f.uy;
      drawStarFloret(fx, fy, f.ang + wobble, f.size, f.depth);
    }

    // Crisp selective deep indigo outline around upper flower globe
    for (let y = 7; y < 86; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (!out[i] && (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N])) {
          out[i] = outFloret;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_agapanthus_globe_hi;
},
function(){
const focus_zen_halo_ui_hi = (() => {
  // 集中モードを示す静かな同心円UI　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Deep lacquered oceanic teal Zen medallion palette (NO text!)
  const discRamp = R("#04171d", "#07262e", "#0c3a44", "#12515c", "#1a6c75", "#27888f", "#3ca8ab", "#62c7c7");
  const rimRamp = R("#04161c", "#0f3f4a", "#1e6e78", "#48a3a8", "#8bd4d6", "#d9f7f7");
  const orbRamp = R("#0f4d57", "#1e7c85", "#38abb0", "#65cfd0", "#9ee8e6", "#d4faf8", "#ffffff");
  const ringCore = rgb("#ffffff");
  const ringMid = rgb("#d9f9fa");
  const ringGlow = rgb("#82d8da");
  const outerOut = rgb("#021014");

  const cx = 82, cy = 82, R_DISC = 66;
  const distGrid = new Float32Array(N * N);

  // Precompute rich deep teal lacquered circular medallion with machined outer bevel
  for (let y = cy - R_DISC - 2; y <= cy + R_DISC + 2; y++) {
    for (let x = cx - R_DISC - 2; x <= cx + R_DISC + 2; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      const i = y * N + x;
      distGrid[i] = d;
      if (d > R_DISC + 1.0) continue;
      if (d > R_DISC - 0.1) { base[i] = outerOut; continue; }

      const u = dx / R_DISC, v = dy / R_DISC;
      if (d >= R_DISC - 4.2) {
        // Evenly crisp beveled polished slate-teal rim framing the quiet meditation dial
        const rt = (d - (R_DISC - 4.2)) / 4.1;
        const rimL = clamp(0.56 + 0.34 * (-0.48 * u - 0.52 * v) - Math.abs(rt - 0.42) * 0.42, 0.18, 0.99);
        base[i] = pick(rimRamp, rimL, x, y, 0.4);
      } else {
        // Deep concave ceramic-lacquer teal field subtle radial glow toward center
        const radial = 1 - clamp(d / (R_DISC - 4.2), 0, 1);
        const dir = (-0.26 * u - 0.30 * v) * 0.16;
        const l = clamp(0.18 + radial * 0.56 + dir, 0.04, 0.88);
        base[i] = pick(discRamp, l, x, y, 0.65);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);

    const breathe = Math.sin((t / PERIOD) * Math.PI * 2); // -1..+1 serene slow breath
    const orbR = 14.5 + breathe * 1.4;
    const ring1R = 32.0 + breathe * 4.5;
    const ring2R = 49.0 + Math.sin((t / PERIOD) * Math.PI * 2 - 0.55) * 5.2;

    for (let y = cy - R_DISC + 5; y <= cy + R_DISC - 5; y++) {
      for (let x = cx - R_DISC + 5; x <= cx + R_DISC - 5; x++) {
        const i = y * N + x;
        const d = distGrid[i];
        if (d >= R_DISC - 5.2) continue;

        // Soft ambient glow halo hugging the inner breathing orb
        if (d > orbR && d < orbR + 10) {
          const g = 1 - (d - orbR) / 10;
          if (bayer(x, y) < g * 0.72) out[i] = discRamp[6];
        }

        // Two serene thin luminous white concentric rings gently breathing!
        const dr1 = Math.abs(d - ring1R);
        const dr2 = Math.abs(d - ring2R);
        if (dr1 < 1.55) out[i] = ringCore;
        else if (dr1 < 2.45) out[i] = bayer(x, y) > 0.22 ? ringMid : ringGlow;
        else if (dr1 < 3.75 && bayer(x, y) > 0.56) out[i] = ringGlow;

        if (dr2 < 1.35) out[i] = ringCore;
        else if (dr2 < 2.25) out[i] = bayer(x, y) > 0.26 ? ringMid : ringGlow;
        else if (dr2 < 3.55 && bayer(x, y) > 0.60) out[i] = ringGlow;

        // Calm convex luminous central orb with glossy upper-left specular crescent!
        if (d <= orbR) {
          const u = (x - cx) / orbR, v = (y - cy) / orbR;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const lit = clamp(0.20 + 0.80 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z), 0.12, 0.99);
          out[i] = pick(orbRamp, lit, x, y, 0.45);
          // Crisp pearl-white specular crescent dot upper-left
          if (Math.hypot(u + 0.35, v + 0.35) < 0.25) out[i] = ringCore;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return focus_zen_halo_ui_hi;
},
function(){
const autumn_vineyard_arch_hi = (() => {
  // 黄金のぶどう棚が続く秋の道　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const inside = new Uint8Array(N * N);
  const leafMask = new Uint8Array(N * N);
  const pathMask = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.6) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const borderRamp = R("#1a0c0a", "#331811", "#4f2618", "#703820");
  const skyRamp = R("#e89a42", "#f5bc5e", "#fcda88", "#ffefc0", "#fffbe8");
  const hillRamp = R("#5e3c1f", "#8a5a26", "#bd8031", "#e0a542");
  const pathRamp = R("#4d2c19", "#754624", "#9e6331", "#c48440", "#e3a858", "#f7cc79", "#ffe8ab");
  const grassRamp = R("#262912", "#3f421a", "#5c5922", "#827329", "#a88f32");
  const woodRamp = R("#1e100c", "#331b12", "#4d2a1b", "#6b3c25", "#8a5233");
  const leafRed = R("#3d0d10", "#691716", "#99261b", "#c93f1e", "#e66424", "#f79134");
  const leafGold = R("#592b0c", "#8f4a12", "#c47119", "#e89c24", "#fac53a", "#ffea7a");
  const grapeRamp = R("#17092e", "#2b124d", "#471e75", "#68309e", "#8e4ec4", "#bd82e8", "#e8c7fa");
  const sunSpark = rgb("#fffce0");
  const sunGold = rgb("#ffe073");

  // Rounded-rect miniature diorama card (x,y in 16..147 -> 132x132, 80.5% occupancy, 16px margin!)
  const X0 = 16, Y0 = 16, X1 = 147, Y1 = 147, RC = 22;

  function sdRounded(x, y) {
    const hw = (X1 - X0) / 2, hh = (Y1 - Y0) / 2;
    const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2;
    const qx = Math.abs(x - cx) - (hw - RC);
    const qy = Math.abs(y - cy) - (hh - RC);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - RC;
  }

  for (let y = Y0 - 2; y <= Y1 + 2; y++) {
    for (let x = X0 - 2; x <= X1 + 2; x++) {
      const sd = sdRounded(x, y);
      const i = y * N + x;
      if (sd > 0.5) continue;
      if (sd > -4.5) {
        const bevel = clamp(0.45 - (x - 82) * 0.004 - (y - 82) * 0.005 + (sd > -1.4 ? -0.35 : 0.12), 0.04, 0.96);
        base[i] = pick(borderRamp, bevel, x, y, 0.4);
        continue;
      }
      inside[i] = 1;

      // Distant luminous golden autumn horizon sky & layered sunlit vineyard hillsides!
      if (y < 92) {
        const sunD = Math.hypot((x - 82) / 34, (y - 76) / 26);
        const skyV = clamp(0.95 - sunD * 0.56 + (y - 52) * 0.008, 0.08, 0.99);
        base[i] = pick(skyRamp, skyV, x, y, 0.55);
        // Far misty amber ridge silhouette
        const farRidge = 76 + Math.sin(x * 0.055 + 0.8) * 3.5 + Math.cos(x * 0.13) * 1.8;
        if (y >= farRidge) {
          base[i] = pick(skyRamp, clamp(0.28 + (y - farRidge) * 0.05, 0.08, 0.72), x, y, 0.45);
        }
        // Mid sunlit rolling golden vineyard hills with subtle row stripes
        const hillY = 82 + Math.sin(x * 0.068) * 4 + Math.cos(x * 0.14) * 2;
        if (y >= hillY) {
          const rowStrip = Math.sin((x - 82) * 0.55 + (y - hillY) * 0.25) * 0.08;
          const hv = clamp(0.32 + (y - hillY) * 0.045 - Math.abs(x - 82) * 0.008 + rowStrip, 0.10, 0.92);
          base[i] = pick(hillRamp, hv, x, y, 0.5);
        }
      } else {
        // Warm golden-ochre sandy gravel path curving gently toward bright horizon!
        const t = (y - 90) / 54;
        const center = 82 + Math.sin(t * 2.2) * 5;
        const halfPath = 13 + t * 28;
        if (Math.abs(x - center) <= halfPath) {
          pathMask[i] = 1;
          const grit = (hash2(x, y) - 0.5) * 0.16 + (snoise(x * 0.18, y * 0.18) - 0.5) * 0.18;
          // Sunlit glowing central corridor & soft cast foliage shadows toward edges
          const edgeAO = Math.pow(Math.abs(x - center) / halfPath, 2.0) * 0.44;
          const dapple = snoise(x * 0.12, y * 0.16) > 0.58 ? 0.16 : -0.10;
          const l = clamp(0.84 - t * 0.34 - edgeAO + dapple + grit, 0.10, 0.98);
          base[i] = pick(pathRamp, l, x, y, 0.6);
        } else {
          // Warm olive-autumn grassy verge bordering the gravel trail
          const g = (snoise(x * 0.25, y * 0.25) - 0.5) * 0.32;
          const l = clamp(0.45 - Math.abs(x - center) * 0.006 + g - t * 0.12, 0.08, 0.92);
          base[i] = pick(grassRamp, l, x, y, 0.6);
        }
      }
    }
  }

  // Timber Arch Trellis Posts & Cross Ribs curving overhead in perspective!
  function drawTrellisArch(cx, cy, rx, ry, thick, darkBias) {
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.018) {
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;
      for (let dy = -thick; dy <= thick; dy++) {
        for (let dx = -thick; dx <= thick; dx++) {
          const rxp = Math.round(px + dx), ryp = Math.round(py + dy);
          if (rxp < X0 + 4 || ryp < Y0 + 4 || rxp > X1 - 4 || ryp > Y1 - 4) continue;
          const idx = ryp * N + rxp;
          if (!inside[idx]) continue;
          const l = clamp(0.46 - dx * 0.12 - dy * 0.10 - darkBias, 0.08, 0.92);
          base[idx] = pick(woodRamp, l, rxp, ryp, 0.45);
        }
      }
    }
    // Side vertical posts down to path edge
    for (const side of [-1, 1]) {
      const px = Math.round(cx + side * rx);
      for (let y = Math.round(cy); y <= Math.round(cy + ry * 1.15); y++) {
        for (let dx = -thick; dx <= thick; dx++) {
          const rxp = px + dx;
          if (rxp < X0 + 4 || y < Y0 + 4 || rxp > X1 - 4 || y > Y1 - 4) continue;
          const idx = y * N + rxp;
          if (!inside[idx]) continue;
          base[idx] = pick(woodRamp, clamp(0.45 - dx * 0.14 - darkBias, 0.08, 0.88), rxp, y, 0.45);
        }
      }
    }
  }
  drawTrellisArch(82, 86, 31, 24, 2, 0.04); // mid-distant arch
  drawTrellisArch(82, 92, 46, 38, 3, 0.0);  // foreground grand vineyard arch!

  // Layered autumn grapevine leaves forming dense warm canopy framing the glowing archway!
  function drawLeafCluster(lx, ly, rad, isGold, shadeOffset) {
    const ramp = isGold ? leafGold : leafRed;
    for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
        // Scalloped maple/grapevine leaf edge wobble
        const ang = Math.atan2(dy, dx);
        const lobe = 1.0 + 0.18 * Math.sin(ang * 5 + lx * 0.3);
        const d = Math.hypot(dx, dy) / lobe;
        if (d > rad) continue;
        const px = Math.round(lx + dx), py = Math.round(ly + dy);
        if (px < X0 + 4 || py < Y0 + 4 || px > X1 - 4 || py > Y1 - 4) continue;
        const idx = py * N + px;
        if (!inside[idx]) continue;
        const edgeDark = d > rad * 0.82 ? -0.26 : 0;
        const vein = (Math.abs(dx) < 1 && dy > -rad * 0.5) ? 0.10 : 0;
        const sunFacing = clamp(0.55 - dy / (rad * 2.1) - dx / (rad * 2.6) + shadeOffset + edgeDark + vein, 0.06, 0.98);
        base[idx] = pick(ramp, sunFacing, px, py, 0.55);
        leafMask[idx] = 1;
      }
    }
  }

  // Paint canopy clusters wrapping left, top arch, and right walls while keeping central glowing vista clear!
  const canopy = [];
  for (let i = 0; i < 68; i++) {
    const ang = Math.PI * 0.86 + (i / 67) * Math.PI * 1.28; // bottom-left -> top -> bottom-right
    const dist = 36 + hash2(i, 5) * 34;
    const lx = 82 + Math.cos(ang) * dist * 1.06;
    const ly = 86 + Math.sin(ang) * dist * 0.96;
    if (Math.hypot((lx - 82) / 31, (ly - 86) / 29) < 1.05 && ly > 54) continue;
    canopy.push([lx, ly, 7 + hash2(i, 11) * 7.5, hash2(i, 17) > 0.48, (hash2(i, 23) - 0.5) * 0.24]);
  }
  // Extra lush corners top-left & top-right
  for (const [cx, cy, g] of [[28, 30, 0], [42, 26, 1], [122, 28, 1], [136, 36, 0], [26, 56, 1], [138, 60, 0], [28, 108, 0], [136, 106, 1], [34, 126, 1], [130, 126, 0]]) {
    canopy.push([cx, cy, 12, g === 1, -0.05]);
  }
  // Sort back-to-front by radius slightly for rich overlapping depth
  canopy.sort((a, b) => a[1] - b[1]);
  for (const [lx, ly, r, isGold, so] of canopy) drawLeafCluster(lx, ly, r, isGold, so);

  // Plump Royal-Purple Grape Clusters hanging down inside the sunlit arch!
  function drawGrapeBunch(gx, gy, scale) {
    const rows = [
      [-1.5, -0.5, 0.5, 1.5],
      [-1.0, 0, 1.0],
      [-0.5, 0.5],
      [0]
    ];
    for (let r = 0; r < rows.length; r++) {
      for (const c of rows[r]) {
        const bx = gx + c * 4.8 * scale;
        const by = gy + r * 4.2 * scale;
        const br = 3.4 * scale;
        for (let dy = -Math.ceil(br); dy <= Math.ceil(br); dy++) {
          for (let dx = -Math.ceil(br); dx <= Math.ceil(br); dx++) {
            const d = Math.hypot(dx, dy);
            if (d > br) continue;
            const px = Math.round(bx + dx), py = Math.round(by + dy);
            if (px < X0 + 4 || py < Y0 + 4 || px > X1 - 4 || py > Y1 - 4) continue;
            const idx = py * N + px;
            if (!inside[idx]) continue;
            const u = dx / br, v = dy / br, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
            const lit = clamp(0.22 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), 0.06, 0.99);
            base[idx] = d > br - 0.5 ? grapeRamp[0] : pick(grapeRamp, lit, px, py, 0.4);
          }
        }
        // Crisp lavender specular pearl on each grape
        const hx = Math.round(bx - 1), hy = Math.round(by - 1);
        if (inside[hy * N + hx]) base[hy * N + hx] = grapeRamp[6];
      }
    }
  }
  drawGrapeBunch(52, 54, 1.05);
  drawGrapeBunch(111, 56, 1.0);
  drawGrapeBunch(67, 46, 0.85);
  drawGrapeBunch(97, 48, 0.82);

  // Floating dappled sun-motes & leaf-gap twinkle points
  const motes = [];
  for (let i = 0; i < 14; i++) {
    motes.push({
      x: 42 + hash2(i, 9) * 80,
      y: 34 + hash2(i, 21) * 90,
      off: Math.floor(hash2(i, 37) * PERIOD),
      amp: 2.5 + hash2(i, 51) * 3.5
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);

    const pulse = Math.sin((t / PERIOD) * Math.PI * 2);

    // Shimmering dappled golden sun pools softly drifting across the gravel path!
    for (let y = 96; y <= 142; y += 1) {
      for (let x = 44; x <= 120; x += 1) {
        const i = y * N + x;
        if (!pathMask[i]) continue;
        const w = Math.sin(x * 0.14 + y * 0.08 + pulse * 0.9) * Math.cos(y * 0.18 - x * 0.06 - pulse * 0.7);
        if (w > 0.68 && bayer(x, y) > 0.45) out[i] = pathRamp[6];
      }
    }

    // Soft shimmering golden sun-gaps winking through the overhead autumn leaves!
    for (let k = 0; k < 6; k++) {
      const p = ((t + k * 8) % PERIOD) / PERIOD;
      const env = Math.sin(p * Math.PI);
      if (env < 0.25) continue;
      const sx = Math.round(48 + k * 14 + (k % 2 ? 4 : -4));
      const sy = Math.round(30 + (k % 3) * 9);
      const r = Math.round(env * 4.5);
      for (let d = -r; d <= r; d++) {
        if (sx + d > X0 + 4 && sx + d < X1 - 4 && inside[sy * N + sx + d]) out[sy * N + sx + d] = Math.abs(d) <= 1 ? sunSpark : sunGold;
        if (sy + d > Y0 + 4 && sy + d < Y1 - 4 && inside[(sy + d) * N + sx]) out[(sy + d) * N + sx] = Math.abs(d) <= 1 ? sunSpark : sunGold;
      }
    }

    // Gentle drifting sunlit dust motes floating through the glowing arch air
    for (const m of motes) {
      const p = ((t + m.off) % PERIOD) / PERIOD;
      const mx = Math.round(m.x + Math.sin(p * Math.PI * 2) * m.amp);
      const my = Math.round(m.y - Math.cos(p * Math.PI * 2) * 3.0);
      if (mx > X0 + 5 && mx < X1 - 5 && my > Y0 + 5 && my < Y1 - 5 && inside[my * N + mx]) {
        const bright = Math.sin(p * Math.PI);
        if (bright > 0.25) {
          out[my * N + mx] = bright > 0.68 ? sunSpark : sunGold;
          if (bright > 0.78) out[my * N + mx + 1] = sunGold;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return autumn_vineyard_arch_hi;
},
function(){
const leather_stitching_pony_hi = (() => {
  // 革を挟んで縫う木製レーシングポニー　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const oakRamp = R("#2e160d", "#4d2715", "#6e3a1d", "#945227", "#b86d34", "#d68c48", "#ebb068", "#f7d18f");
  const oakDark = R("#26120a", "#3d1e10", "#592d17", "#784020", "#99562b");
  const steelRamp = R("#262f3d", "#3f4c61", "#61728c", "#889cb8", "#b5c7de", "#e0ecf7", "#ffffff");
  const redKnobRamp = R("#400810", "#73111d", "#a81d2a", "#d6323a", "#f05e5c", "#ff9e96", "#ffe3df");
  const leatherRamp = R("#380a10", "#63121c", "#941c28", "#c22b36", "#e3494f", "#f77c79");
  const stitchCol = rgb("#fcf5e3");
  const woodOut = rgb("#210f09");
  const metalOut = rgb("#131821");
  const redOut = rgb("#2b050b");

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    base[y * N + x] = c; occ[y * N + x] = 1;
  }

  function polyOak(pts, ramp, isFrontLeft) {
    let minY = N, maxY = 0;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    const mask = new Uint8Array(N * N);
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const idx = y * N + x;
          mask[idx] = 1; occ[idx] = 1;
          const g = Math.sin(x * 0.55 + snoise(x * 0.12, y * 0.08) * 4.5) * 0.10;
          const lit = clamp((isFrontLeft ? 0.62 : 0.44) - (y - 40) * 0.002 + g + (82 - x) * 0.005, 0.10, 0.94);
          base[idx] = pick(ramp, lit, x, y, 0.55);
        }
      }
    }
    for (let y = Math.floor(minY) - 1; y <= Math.ceil(maxY) + 1; y++) {
      for (let x = 20; x <= 145; x++) {
        const idx = y * N + x;
        if (!mask[idx] && (mask[idx - 1] || mask[idx + 1] || mask[idx - N] || mask[idx + N])) setPx(x, y, woodOut);
      }
    }
  }

  // 1) Heavy Horizontal Oak Base Plinth (x=24..138, y=126..143)
  polyOak([[26, 126], [136, 126], [140, 134], [140, 142], [22, 142], [22, 134]], oakRamp, true);
  // Top beveled plank deck highlight strip
  for (let x = 26; x <= 136; x++) {
    setPx(x, 127, oakRamp[6]); setPx(x, 128, oakRamp[5]);
  }
  // Soft contact AO shadow cast beneath upright clamping jaws on plinth top
  for (let x = 50; x <= 114; x++) {
    base[128 * N + x] = oakDark[1];
    base[129 * N + x] = oakDark[2];
  }

  // 2) Twin Upright Tapered Oak Clamping Jaws angled inward gripping the crimson leather!
  // Rear/right jaw slightly darker oak
  polyOak([[82, 42], [96, 42], [106, 128], [86, 128]], oakDark, false);
  // Foreground/left jaw warmly lit oak with curved grain & inner grip bevel
  polyOak([[66, 42], [80, 42], [77, 128], [56, 128]], oakRamp, true);
  // Brass pivot hinge dowel & base screws on plinth
  for (const hx of [65, 97]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.2) setPx(hx + dx, 124 + dy, Math.hypot(dx, dy) > 1.5 ? woodOut : steelRamp[4]);
    }
  }

  // 3) Clamped Vivid Crimson Saddle Leather Piece peaking above jaws (x=71..91, y=20..45)
  for (let y = 20; y <= 46; y++) {
    for (let x = 70; x <= 92; x++) {
      if (y === 20 || x === 70 || x === 92) { setPx(x, y, redOut); continue; }
      const grit = (hash2(x, y) - 0.5) * 0.14;
      const edge = (x === 71 || x === 91 || y === 21) ? -0.18 : 0;
      const l = clamp(0.62 - (y - 20) * 0.012 - Math.abs(x - 81) * 0.025 + grit + edge, 0.10, 0.96);
      setPx(x, y, pick(leatherRamp, l, x, y, 0.55));
    }
  }
  // Crisp white cream saddle-stitch dashes running down the clamped leather!
  for (let y = 24; y <= 42; y += 5) {
    setPx(75, y, stitchCol); setPx(75, y + 1, stitchCol);
    setPx(87, y, stitchCol); setPx(87, y + 1, stitchCol);
  }
  // Soft folded top seam line
  for (let x = 72; x <= 90; x++) setPx(x, 22, leatherRamp[5]);

  // 4) Horizontal Threaded Brushed-Steel Tightening Bolt passing through both jaws (y=86..96, x=42..118)
  for (let y = 87; y <= 95; y++) {
    for (let x = 44; x <= 119; x++) {
      if (y === 87 || y === 95) { setPx(x, y, metalOut); continue; }
      const v = (y - 91) / 3.8;
      // Crisp diagonal screw thread ridges!
      const thread = Math.sin((x + v * 1.6) * 1.45) * 0.24;
      const cyl = Math.cos((v + 0.35) * 1.4);
      setPx(x, y, pick(steelRamp, clamp(0.32 + 0.58 * cyl + thread, 0.08, 0.99), x, y, 0.35));
    }
  }
  // Left brushed-steel washer & hex locking nut (x=42..53)
  for (let y = 82; y <= 100; y++) {
    for (let x = 51; x <= 55; x++) {
      setPx(x, y, (x === 51 || x === 55 || y === 82 || y === 100) ? metalOut : pick(steelRamp, 0.72 - (y - 82) * 0.03, x, y, 0.35));
    }
  }
  for (let y = 84; y <= 98; y++) {
    for (let x = 42; x <= 50; x++) {
      setPx(x, y, (x === 42 || x === 50 || y === 84 || y === 98) ? metalOut : pick(steelRamp, clamp(0.75 - Math.abs(y - 91) * 0.06, 0.20, 0.98), x, y, 0.35));
    }
  }

  // 5) Turned Glossy Crimson-Red Wooden Tightening Knob on Right (x=108..134, y=75..107)
  // Collar flange
  for (let y = 81; y <= 101; y++) {
    for (let x = 104; x <= 112; x++) {
      const e = x === 104 || x === 112 || y === 81 || y === 101;
      setPx(x, y, e ? metalOut : pick(steelRamp, 0.65 - (y - 81) * 0.03, x, y, 0.35));
    }
  }
  // Smooth symmetrical turned glossy red wooden tightening knob handle (NO weird side notch!)
  for (let y = 76; y <= 106; y++) {
    for (let x = 112; x <= 135; x++) {
      const u = (x - 123.5) / 11.2, v = (y - 91) / 14.8;
      const bulge = 1.0 + 0.08 * Math.sin((1 - Math.abs(v)) * Math.PI);
      const d = Math.hypot(u / bulge, v);
      if (d > 1.02) continue;
      if (d > 0.91) { setPx(x, y, redOut); continue; }
      const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, d * d)));
      const groove = Math.abs(u + 0.25) < 0.08 ? -0.14 : 0;
      const l = clamp(0.22 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z) + groove, 0.08, 0.99);
      setPx(x, y, pick(redKnobRamp, l, x, y, 0.45));
    }
  }
  // Crisp highlight pill on turned red knob
  for (let y = 81; y <= 87; y++) { setPx(119, y, redKnobRamp[6]); setPx(120, y, redKnobRamp[5]); }

  function putStar(buf, cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      if (cx + d >= 6 && cx + d < N - 6) buf[cy * N + cx + d] = rgb("#ffffff");
      if (cy + d >= 6 && cy + d < N - 6) buf[(cy + d) * N + cx] = rgb("#ffffff");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);

    // Smooth reciprocating silver sewing needle pulling thread gracefully through clamped leather!
    const pull = 0.5 - 0.5 * Math.cos((t / PERIOD) * Math.PI * 2); // 0..1..0
    const nx0 = 90;
    const ny0 = 33;
    const nLen = 8 + pull * 28;
    const nx1 = nx0 + nLen * 0.92;
    const ny1 = ny0 - nLen * 0.36;

    // Gentle trailing cream waxed saddle thread curving softly out of needle eye
    for (let k = 0; k <= 24; k++) {
      const f = k / 24;
      const tx = Math.round(nx0 - 1 + (nx1 - nx0 - 5) * f);
      const ty = Math.round(ny0 + (ny1 - ny0) * f + Math.sin(f * Math.PI) * (5 + pull * 4));
      if (tx >= 8 && ty >= 8 && tx < N - 8 && ty < N - 8) out[ty * N + tx] = stitchCol;
    }

    // Gleaming slender beveled steel needle shaft
    const steps = Math.max(1, Math.ceil(nLen * 1.5));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = Math.round(nx0 + (nx1 - nx0) * f);
      const y = Math.round(ny0 + (ny1 - ny0) * f);
      if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
      out[y * N + x] = f > 0.7 ? steelRamp[6] : steelRamp[5];
      out[(y + 1) * N + x] = steelRamp[1];
    }

    // Crisp star glint sparkling at needle tip when extended!
    if (pull > 0.55) {
      const r = 1 + (pull - 0.55) / 0.45 * 6.5;
      putStar(out, nx1, ny1, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leather_stitching_pony_hi;
},
function(){
const wooden_spice_mill_duo_hi = (() => {
  // 丸頭の白木と茶木の塩胡椒挽き　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Pale creamy honey-maple (Salt) & rich roasted walnut (Pepper)
  const mapleRamp = R("#4d331d", "#734e2c", "#9c6d40", "#bf8f5a", "#d9b17b", "#ebd09d", "#f7e5be", "#fff6dc");
  const walnutRamp = R("#1a0c07", "#2e160d", "#472315", "#66341f", "#874829", "#a86036", "#c77d4a", "#e0a06a");
  const chromeRamp = R("#2d3645", "#526278", "#889cb5", "#c2d4e6", "#eef6fc", "#ffffff");
  const brassRamp = R("#452708", "#7a4a12", "#bd7e20", "#ebb842", "#ffdf75", "#fff7bd");
  const outMaple = rgb("#331f10");
  const outWalnut = rgb("#140905");

  // Elegant lathe-turned hourglass body silhouette radius as a function of y (body: 60..143)
  function bodyRadius(y) {
    const t = clamp((y - 60) / 83, 0, 1);
    if (t < 0.08) return 18.5 + t * 25;
    if (t < 0.25) return 20.5 - Math.sin(((t - 0.08) / 0.17) * Math.PI) * 5.8; // sculpted cinched waist neck
    if (t < 0.85) return 19.5 + Math.sin(((t - 0.25) / 0.60) * Math.PI * 0.78) * 6.5; // plump belly curve
    if (t < 0.94) return 24.5 - ((t - 0.85) / 0.09) * 3.0; // narrow turned groove above foot
    return 24.8; // heavy solid turned base foot
  }

  function drawMillBody(cx, ramp, outC, seedOff) {
    for (let y = 59; y <= 143; y++) {
      const r = bodyRadius(y);
      const ir = Math.round(r);
      for (let x = cx - ir; x <= cx + ir; x++) {
        const ax = Math.abs(x - cx);
        if (ax === ir || y === 143 || y === 59) {
          base[y * N + x] = outC; continue;
        }
        const u = (x - cx) / Math.max(1, r);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // Subtle vertical lathe-turned ring grooves & rich organic vertical woodgrain bands!
        const latheRing = (y === 65 || y === 134 || y === 138) ? -0.22 : (y === 66 || y === 135 ? 0.10 : 0);
        const grain = Math.sin(u * 10 + snoise(u * 3 + seedOff, y * 0.05) * 4.2) * 0.09;
        const neckAO = y < 64 ? -(64 - y) * 0.045 : 0;
        const baseShade = y > 139 ? -0.14 : 0;
        const lit = clamp(0.18 + 0.74 * Math.max(0, -0.45 * u + 0.78 * z) + latheRing + grain + neckAO + baseShade, 0.04, 0.98);
        base[y * N + x] = pick(ramp, lit, x, y, 0.55);
      }
    }
    // Crisp dark turning collar separator seam between rotating spherical head and body
    const rimCol = seedOff === 0 ? chromeRamp : brassRamp;
    for (let x = cx - 18; x <= cx + 18; x++) {
      const u = (x - cx) / 18;
      base[58 * N + x] = outC;
      base[59 * N + x] = pick(rimCol, clamp(0.30 + 0.65 * Math.cos((u + 0.35) * 1.25), 0.1, 0.99), x, 59, 0.35);
      base[60 * N + x] = outC;
    }
  }

  drawMillBody(51, mapleRamp, outMaple, 0);
  drawMillBody(113, walnutRamp, outWalnut, 7.3);

  // Dynamic rotating spherical wooden heads + metallic finial screw nuts!
  function drawRotatingHead(buf, cx, ramp, finialRamp, outC, rotAngle, seedOff) {
    const cy = 42, R_HEAD = 20.5;
    for (let y = cy - Math.ceil(R_HEAD) - 1; y <= 58; y++) {
      for (let x = cx - Math.ceil(R_HEAD) - 1; x <= cx + Math.ceil(R_HEAD) + 1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx / R_HEAD, dy / (R_HEAD - 1.2));
        if (d > 1.04) continue;
        if (d > 0.96) { buf[y * N + x] = outC; continue; }
        const u = dx / R_HEAD, v = dy / (R_HEAD - 1.2);
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Wrap longitudinal angle theta smoothly with rotAngle so rich woodgrain ACTUALLY SPINS!
        const theta = Math.atan2(u, z) + rotAngle;
        const woodRing = Math.sin(theta * 5.0 + snoise(theta * 2.2 + seedOff, v * 3.5) * 3.2) * 0.13;
        const seamGrain = Math.sin((theta + v * 0.4) * 12) * 0.05;
        const baseLit = 0.20 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z);
        const rimBounce = (u > 0.52 && v > 0.15) ? 0.12 : 0;
        const l = clamp(baseLit + woodRing + seamGrain + rimBounce, 0.06, 0.99);
        buf[y * N + x] = pick(ramp, l, x, y, 0.5);
      }
    }
    // Gleaming metallic top finial cap nut (x=cx, y=16..23)
    for (let dy = -4; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 5, dy / 3.8);
        if (d > 1.04) continue;
        const py = 20 + dy, px = cx + dx;
        buf[py * N + px] = d > 0.85 ? outC : pick(finialRamp, clamp(0.68 - dx * 0.12 - dy * 0.14, 0.12, 0.99), px, py, 0.3);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);

    const rot = (t / PERIOD) * Math.PI * 2;
    // Left pale maple head spins smoothly clockwise; right dark walnut head spins in harmonious counter/sync!
    drawRotatingHead(out, 51, mapleRamp, chromeRamp, outMaple, rot, 0);
    drawRotatingHead(out, 113, walnutRamp, brassRamp, outWalnut, -rot, 4.1);

    // Subtle crisp twinkling gleam on metallic finial nuts
    if (t >= 8 && t <= 16) {
      const p = 1 - Math.abs(t - 12) / 4;
      const r = Math.round(1 + p * 4);
      for (let d = -r; d <= r; d++) {
        out[18 * N + 49 + d] = rgb("#ffffff");
        out[(18 + d) * N + 49] = rgb("#ffffff");
      }
    }
    if (t >= 32 && t <= 40) {
      const p = 1 - Math.abs(t - 36) / 4;
      const r = Math.round(1 + p * 4);
      for (let d = -r; d <= r; d++) {
        out[18 * N + 111 + d] = brassRamp[5];
        out[(18 + d) * N + 111] = brassRamp[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_spice_mill_duo_hi;
},
function(){
const rotary_dial_encoder_hi = (() => {
  // 大きな銀ノブの映像編集ダイヤル　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const bodyRamp = R("#0b0e14", "#151a24", "#212938", "#2f3a4f", "#41506b", "#596d8f", "#7a92b8");
  const aluRamp = R("#2d3645", "#485469", "#697991", "#8ea0b8", "#b3c3d6", "#d4e0ed", "#eef4fa", "#ffffff");
  const ledOff = R("#0d1c2e", "#16304d", "#224a73");
  const ledOn = R("#1a74d6", "#38a3ff", "#75ccff", "#c7edff", "#ffffff");
  const chassisOut = rgb("#080a0f");
  const metalOut = rgb("#1b212e");

  const cx = 82;

  // 1) Heavy Matte-Charcoal Sculpted Editing Console Base (elevated 3/4 view, x=17..147, y=28..143)
  // Rounded-chamfered lower thick body skirt
  for (let y = 32; y <= 143; y++) {
    for (let x = 16; x <= 148; x++) {
      const u = (x - cx) / 64, v = (y - 91) / 50;
      const d = Math.hypot(u, v * 0.96);
      // Lower slightly wider base footprint extruded downward
      const dTop = Math.hypot(u, (y - 78) / 46);
      if (d <= 1.01 && y >= 78) {
        if (d > 0.985) { base[y * N + x] = chassisOut; occ[y * N + x] = 1; continue; }
        const frontLit = clamp(0.14 + (1 - Math.abs(u)) * 0.22 - (y - 84) * 0.002 + (u < -0.2 ? 0.08 : 0), 0.06, 0.56);
        const grit = (hash2(x, y) - 0.5) * 0.06;
        base[y * N + x] = pick(bodyRamp, clamp(frontLit + grit, 0.06, 0.65), x, y, 0.55);
        occ[y * N + x] = 1;
      }
      if (dTop <= 1.02) {
        if (dTop > 0.985) { base[y * N + x] = chassisOut; occ[y * N + x] = 1; continue; }
        const bevel = dTop > 0.90 ? (-(u + (y - 78) / 46) * 0.28 + 0.14) : 0;
        const grit = (hash2(x, y) - 0.5) * 0.05;
        const deckL = clamp(0.46 - u * 0.14 - (y - 78) * 0.004 + bevel + grit, 0.12, 0.92);
        base[y * N + x] = pick(bodyRamp, deckL, x, y, 0.55);
        occ[y * N + x] = 1;
      }
    }
  }
  // Subtle recessed dark well cavity directly encircling the silver rotary dial!
  for (let y = 38; y <= 114; y++) {
    for (let x = 35; x <= 129; x++) {
      const d = Math.hypot((x - cx) / 44, (y - 73) / 31);
      if (d <= 1.0) base[y * N + x] = d > 0.93 ? bodyRamp[6] : bodyRamp[0];
    }
  }
  // Tiny subtle machined front USB/index seam notch centered on front lip
  for (let x = 70; x <= 94; x++) {
    base[134 * N + x] = bodyRamp[0];
    base[135 * N + x] = bodyRamp[3];
  }

  // Side LED scale pip coordinates arcing gracefully around the left deck cheek (matching 16bit motif!)
  const ledPos = [
    [29, 76], [32, 91], [41, 104], [54, 113], [69, 118]
  ];

  // Dynamic massive brushed silver-aluminum rotary jog dial with knurled ridges & spinning cyan index dot!
  function drawDial(buf, angle) {
    const kCy = 58, kRx = 39, kRy = 26, kSkirt = 24;

    // 1) Tall knurled vertical metallic side skirt (y=kCy..kCy+kSkirt)
    for (let y = kCy; y <= kCy + kSkirt + kRy; y++) {
      for (let x = cx - kRx - 1; x <= cx + kRx + 1; x++) {
        const u = (x - cx) / kRx;
        if (Math.abs(u) > 1.02) continue;
        const botY = kCy + kSkirt + Math.sqrt(Math.max(0, 1 - u * u)) * kRy;
        if (y > botY + 0.8) continue;
        if (Math.abs(u) > 0.975 || y > botY - 0.6) { buf[y * N + x] = metalOut; continue; }
        // Cylindrical angle around dial side so knurled ridges rotate crisply with the knob!
        const theta = Math.asin(clamp(u, -1, 1)) + angle;
        const knurl = Math.sin(theta * 30) * 0.16;
        // Studio metallic anisotropic reflection bands
        const mainBand = Math.exp(-(((u + 0.34) * 2.4) ** 2)) * 0.56;
        const bounce = Math.exp(-(((u - 0.64) * 3.4) ** 2)) * 0.28;
        const l = clamp(0.24 + mainBand + bounce + knurl - (y - kCy) * 0.004, 0.06, 0.99);
        buf[y * N + x] = pick(aluRamp, l, x, y, 0.45);
      }
    }

    // 2) Brushed Radial Anisotropic Top Face of Big Silver Jog Dial!
    for (let y = kCy - kRy - 1; y <= kCy + kRy + 1; y++) {
      for (let x = cx - kRx - 1; x <= cx + kRx + 1; x++) {
        const u = (x - cx) / kRx, v = (y - kCy) / kRy;
        const d = Math.hypot(u, v);
        if (d > 1.02) continue;
        if (d > 0.955) { buf[y * N + x] = metalOut; continue; }
        const a = Math.atan2(v, u);
        // Classic machined CD/anisotropic brushed aluminum bowtie specular sheen!
        const sheen = Math.pow(Math.cos((a - 0.68) * 2), 2) * 0.34 + 0.18 * Math.cos(a + 2.2);
        const grooves = Math.sin(d * 34) * 0.035;
        // Subtle chamfered outer lip highlight
        const bevel = d > 0.87 ? 0.16 : 0;
        // Recessed concave finger dimple dish in middle!
        let l = 0.56 + sheen + grooves + bevel;
        if (d < 0.60) {
          l = 0.48 - sheen * 0.45 + 0.26 * (u + v) * 0.6;
        }
        buf[y * N + x] = pick(aluRamp, clamp(l, 0.14, 0.99), x, y, 0.45);
      }
    }

    // 3) Glowing Cyan-Blue Recessed Indicator Marker Pip orbiting the silver dial face!
    const pipA = -Math.PI * 0.5 + angle;
    const px = cx + Math.cos(pipA) * 27;
    const py = kCy + Math.sin(pipA) * 18;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 4.8, dy / 3.6);
        if (d <= 1.0) {
          const rx = Math.round(px + dx), ry = Math.round(py + dy);
          buf[ry * N + rx] = d > 0.72 ? chassisOut : pick(ledOn, clamp(1.0 - d * 0.62, 0.2, 0.99), rx, ry, 0.3);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);

    // Smooth reciprocating rotary turn (-62°..+62°)
    const wave = Math.sin((t / PERIOD) * Math.PI * 2); // -1..+1
    const angle = wave * 1.12;
    drawDial(out, angle);

    // 5 Glowing Blue-Cyan Scale LEDs on the left cheek chasing the dial angle!
    const level = (wave + 1) * 0.5; // 0..1
    for (let k = 0; k < ledPos.length; k++) {
      const [lx, ly] = ledPos[k];
      const lit = level >= (k / (ledPos.length - 0.6));
      const ramp = lit ? ledOn : ledOff;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx / 4, dy / 3);
          if (d <= 1.0) {
            out[(ly + dy) * N + (lx + dx)] = d > 0.80 ? chassisOut : pick(ramp, clamp(1.0 - d * 0.55, 0.1, 0.99), lx + dx, ly + dy, 0.3);
          }
        }
      }
      if (lit) {
        // Soft subtle cyan glow scatter pixels hugging active LED
        if (bayer(lx - 5, ly) > 0.5) out[ly * N + lx - 5] = ledOn[1];
        if (bayer(lx + 5, ly) > 0.5) out[ly * N + lx + 5] = ledOn[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rotary_dial_encoder_hi;
},
function(){
const coral_branch_ring_holder_hi = (() => {
  // 赤い珊瑚枝の指輪ディスプレイ　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const dishRimMask = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const dishRamp = R("#51667a", "#788fa6", "#9fb4c7", "#c4d6e3", "#e1edf5", "#f2f8fc", "#ffffff");
  const coralRamp = R("#3d080a", "#661012", "#961b18", "#c42e22", "#e34a32", "#f5724e", "#ffa680", "#ffd4b8");
  const goldRamp = R("#4d2a06", "#87500f", "#c4841c", "#ebba38", "#ffdf6b", "#fff7bd");
  const gemRamp = R("#0b2e5e", "#165ba3", "#2d92e0", "#63c4fa", "#b8ebff", "#ffffff");
  const dishOut = rgb("#2e3e4f");
  const coralOut = rgb("#2e0607");
  const goldOut = rgb("#3b2005");

  const dCx = 82, dCy = 118, dRx = 58, dRy = 23;

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    base[y * N + x] = c; occ[y * N + x] = 1;
  }

  // 1) Glazed Glossy White Porcelain Circular Ring Dish (with subtle cool cast shadow!)
  for (let y = dCy - dRy - 2; y <= dCy + dRy + 9; y++) {
    for (let x = dCx - dRx - 2; x <= dCx + dRx + 2; x++) {
      // Lower curved glazed porcelain skirt
      const dLow = Math.hypot((x - dCx) / (dRx - 1), (y - (dCy + 6)) / dRy);
      if (y >= dCy + 2 && dLow <= 1.02) {
        if (dLow > 0.985) setPx(x, y, dishOut);
        else {
          const l = clamp(0.28 + 0.34 * (1 - dLow) - (x - dCx) / 140, 0.08, 0.72);
          setPx(x, y, pick(dishRamp, l, x, y, 0.5));
        }
      }
      // Concave glossy top porcelain dish bowl
      const u = (x - dCx) / dRx, v = (y - dCy) / dRy;
      const d = Math.hypot(u, v);
      if (d <= 1.02) {
        if (d > 0.98) { setPx(x, y, dishOut); continue; }
        if (d > 0.87) {
          // Polished curved rim lip
          const rt = (d - 0.87) / 0.11;
          const rimL = clamp(0.84 - Math.abs(rt - 0.40) * 0.45 - 0.16 * u - 0.18 * v, 0.32, 0.99);
          setPx(x, y, pick(dishRamp, rimL, x, y, 0.45));
          if (v > 0.3 && rt > 0.25 && rt < 0.75) dishRimMask[y * N + x] = 1;
        } else {
          // Concave cool-white well with soft cast shadow under coral trunk
          const sh = Math.hypot((x - 86) / 28, (y - 117) / 11) < 1.05 ? -0.34 : 0;
          const pinkBounce = Math.hypot((x - 82) / 26, (y - 112) / 10) < 0.85 ? 0.08 : 0;
          const l = clamp(0.80 - (0.87 - d) * 0.18 + 0.14 * v - 0.10 * u + sh + pinkBounce, 0.12, 0.99);
          setPx(x, y, pick(dishRamp, l, x, y, 0.5));
        }
      }
    }
  }

  // 2) Sculpted Vivid Vermilion-Scarlet Porous Coral Branch Tree (rising cleanly from center!)
  const branches = [
    // [x0, y0, cx, cy, x1, y1, r0, r1]
    [82, 117, 79, 86, 86, 52, 8.8, 5.2],      // sturdy central trunk
    [80, 91, 63, 79, 44, 66, 6.2, 4.0],       // left ring-holder arm!
    [59, 77, 51, 58, 43, 42, 4.4, 3.3],       // left upward fork
    [83, 83, 98, 72, 118, 58, 5.6, 3.6],      // right lower wide branch
    [102, 70, 110, 50, 121, 34, 4.2, 3.0],    // right tall tip
    [84, 62, 72, 42, 66, 20, 4.8, 3.3],       // tall upper-left crown branch
    [86, 56, 97, 39, 102, 22, 4.4, 3.0],      // tall upper-right crown branch
    [76, 48, 86, 33, 84, 17, 3.8, 2.8],       // highest central tip
    [66, 45, 58, 34, 57, 27, 3.0, 2.3],       // secondary left crown bud
    [96, 44, 107, 46, 114, 41, 2.8, 2.2]      // secondary right twig bud
  ];

  const cMask = new Uint8Array(N * N);
  const cDist = new Float32Array(N * N);
  cDist.fill(999);

  for (const [x0, y0, cx, cy, x1, y1, r0, r1] of branches) {
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, omt = 1 - t;
      const bx = omt * omt * x0 + 2 * omt * t * cx + t * t * x1;
      const by = omt * omt * y0 + 2 * omt * t * cy + t * t * y1;
      const r = r0 + (r1 - r0) * t + Math.sin(t * Math.PI * 3) * 0.4;
      const rr = Math.ceil(r + 1);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            const px = Math.round(bx + dx), py = Math.round(by + dy);
            if (px < 6 || py < 6 || px >= N - 6 || py >= N - 6) continue;
            const idx = py * N + px;
            const nd = d / r;
            if (nd < cDist[idx]) {
              cDist[idx] = nd;
              cMask[idx] = 1;
              const u = dx / r, v = dy / r, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
              // Subtle porous sea-coral micro-dimple texture!
              const pore = snoise(px * 0.45, py * 0.45) > 0.72 ? -0.18 : 0;
              const l = clamp(0.24 + 0.74 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z) + pore, 0.06, 0.99);
              base[idx] = pick(coralRamp, l, px, py, 0.55);
              occ[idx] = 1;
            }
          }
        }
      }
    }
  }
  // Crisp selective deep crimson-maroon outline hugging coral silhouette
  for (let y = 10; y < 125; y++) {
    for (let x = 28; x < 135; x++) {
      const idx = y * N + x;
      if (!cMask[idx] && (cMask[idx - 1] || cMask[idx + 1] || cMask[idx - N] || cMask[idx + N])) {
        base[idx] = coralOut; occ[idx] = 1;
      }
    }
  }
  // Soft flared porcelain-coral base attachment ring seated into dish
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx / 12, dy / 3.2);
      if (d <= 1.0 && dy >= 0) setPx(82 + dx, 117 + dy, d > 0.85 ? coralOut : coralRamp[2]);
    }
  }

  // 3) Prominent Solid 18k Gold Ring draped over left coral arm (cx=53, cy=78) + Sparkling Sky-Sapphire!
  const rCx = 53, rCy = 79;
  for (let dy = -11; dy <= 12; dy++) {
    for (let dx = -8; dx <= 8; dx++) {
      const d = Math.hypot(dx / 7.2, dy / 10.6);
      if (d >= 0.56 && d <= 1.15) {
        const px = rCx + dx, py = rCy + dy;
        const isEdge = d > 1.00 || d < 0.68;
        base[py * N + px] = isEdge ? goldOut : pick(goldRamp, clamp(0.68 - dy * 0.05 - dx * 0.07, 0.14, 0.99), px, py, 0.35);
      }
    }
  }
  // Prong-set faceted sky-blue sapphire / aquamarine gemstone crowning bottom-front of hanging ring!
  const gCx = 49, gCy = 88;
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const d = Math.abs(dx) * 0.92 + Math.abs(dy);
      if (d <= 6.5) {
        const px = gCx + dx, py = gCy + dy;
        if (d > 5.2) base[py * N + px] = goldOut;
        else {
          const facet = (dx < 0 && dy < 0) ? 0.98 : (dx > 0 && dy > 0 ? 0.24 : 0.64);
          base[py * N + px] = pick(gemRamp, facet, px, py, 0.35);
        }
      }
    }
  }
  base[(gCy - 2) * N + (gCx - 1)] = gemRamp[5];

  // Collect rim sheen coordinates
  const rimPts = [];
  for (let y = dCy; y <= dCy + dRy + 2; y++) {
    for (let x = dCx - dRx; x <= dCx + dRx; x++) {
      const i = y * N + x;
      if (dishRimMask[i]) rimPts.push(i, x);
    }
  }

  function putStar(buf, cx, cy, r, c1, c2) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const c = Math.abs(d) <= 1 ? c1 : c2;
      if (cx + d >= 6 && cx + d < N - 6) buf[cy * N + cx + d] = c;
      if (cy + d >= 6 && cy + d < N - 6) buf[(cy + d) * N + cx] = c;
    }
  }
  function pulse(t, s, pk, rl, e) {
    return Math.max(0, Math.min(1, (t - s) / (pk - s), (e - t) / (e - rl)));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);

    // Sweeping porcelain specular sheen gliding along front curved dish rim
    const sweepX = 24 + (t / PERIOD) * 116;
    for (let k = 0; k < rimPts.length; k += 2) {
      const idx = rimPts[k], x = rimPts[k + 1];
      if (Math.abs(x - sweepX) < 6) out[idx] = dishRamp[6];
    }

    // Twinkling diamond sparkles on sapphire gemstone & glazed white porcelain dish rim!
    const pGem = pulse(t, 4, 10, 14, 24);
    const pDish = pulse(t, 26, 32, 36, 44);
    if (pGem > 0.08) putStar(out, gCx - 1, gCy - 2, 1.5 + pGem * 6.5, gemRamp[5], gemRamp[4]);
    if (pDish > 0.08) putStar(out, 118, 128, 1.2 + pDish * 5.0, dishRamp[6], dishRamp[4]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_branch_ring_holder_hi;
}
]);
