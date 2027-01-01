window.pixelBatch("8861-hi",[
function(){
const mon_ghost_lantern_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.22) {
    const f = l * (ramp.length - 1) + bayer(x, y) * d;
    return ramp[clamp(Math.round(f), 0, ramp.length - 1)];
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_PAPER = ["#6e617c", "#8f819c", "#b3a5bc", "#cfc2d1", "#e5dac8", "#f3ead6", "#fbf4e4", "#fffcf2"].map(hex);
  const R_RIB = ["#5e506b", "#7e6e85", "#9e8e9d", "#bfb0b4", "#dad0c6"].map(hex);
  const R_WOOD = ["#261316", "#3d1e1d", "#5c2e24", "#7e422c", "#a35b38", "#c87b4a", "#e4a26a"].map(hex);
  const R_GOLD = ["#522c12", "#7d4616", "#ad6c1d", "#d9982b", "#f4c245", "#ffe47a", "#fff6bd"].map(hex);
  const R_MOUTH = ["#1a0511", "#2e0819", "#4a0f25", "#6a1831", "#8c243d"].map(hex);
  const R_EMBER = ["#8a2414", "#cc4c1a", "#f58a24", "#ffc84a", "#fff09e"].map(hex);
  const R_TONGUE = ["#5c0920", "#8c1229", "#b91e34", "#dc3444", "#f2585c", "#ff8785", "#ffb8b3", "#ffe1db"].map(hex);
  const R_IRIS = ["#3d140a", "#6e290f", "#a84a14", "#dc7a1e", "#f7ae31", "#ffdb6b"].map(hex);
  const R_TASSEL = ["#4f0b1f", "#7d142a", "#ad1f36", "#d63848", "#f26368", "#ff9692"].map(hex);
  const C_OUT_P = hex("#36253b");
  const C_OUT_PT = hex("#594461");
  const C_OUT_W = hex("#26131b");
  const C_OUT_R = hex("#3b0a18");
  const C_CHEEK = hex("#f79aa0");
  const C_CHEEK_HI = hex("#ffc2c2");
  const C_CHEEK_DK = hex("#e07c8a");
  const C_WH = hex("#ffffff");
  const C_EYE_K = hex("#180d1f");

  function setP(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function flush(edgeFn, shadowStrength = 0) {
    if (bx1 < bx0) return;
    const x0 = bx0 > 4 ? bx0 - 2 : 3;
    const x1 = bx1 < DIM - 5 ? bx1 + 2 : DIM - 4;
    const y0 = by0 > 4 ? by0 - 2 : 3;
    const y1 = by1 < DIM - 5 ? by1 + 2 : DIM - 4;
    for (let y = y0; y <= y1; y++) {
      const r = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
        } else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) {
          buf[i] = edgeFn(x, y, i);
        } else if (shadowStrength && (tmp[i - DIM * 2] || tmp[i - DIM * 2 - 1] || tmp[i - DIM - 2])) {
          const c = buf[i];
          if (c) {
            const cr = c & 255, cg = (c >> 8) & 255, cb = (c >> 16) & 255;
            buf[i] = (0xff000000 | ((cb * shadowStrength) | 0) << 16 | ((cg * shadowStrength) | 0) << 8 | ((cr * shadowStrength) | 0)) >>> 0;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * DIM + bx0, y * DIM + bx1 + 1);
    bx0 = by0 = DIM; bx1 = by1 = 0;
  }

  function drawBail(cx, topY, tilt) {
    const rx = 20, ry = 10.5;
    for (let a = 0; a <= 44; a++) {
      const ang = Math.PI + (a / 44) * Math.PI;
      const bx = cx + Math.cos(ang) * rx + tilt * (1 - Math.abs(Math.cos(ang)));
      const by = topY + Math.sin(ang) * ry;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy > 5) continue;
          const lum = clamp(0.55 - dy * 0.22 - (ang - Math.PI * 1.4) * 0.2, 0, 1);
          setP(bx + dx, by + dy, pick(R_GOLD, lum, bx + dx, by + dy));
        }
      }
    }
    // Decorative top suspension ring
    const kx = cx + tilt * 0.9, ky = topY - ry - 2;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 >= 2.5 && d2 <= 16) {
          const lum = clamp(0.55 - dx * 0.08 - dy * 0.14, 0, 1);
          setP(kx + dx, ky + dy, pick(R_GOLD, lum, kx + dx, ky + dy));
        }
      }
    }
    flush(() => C_OUT_W);
  }

  function drawCap(cx, cy, hwTop, hwBot, h, isTop) {
    for (let j = 0; j < h; j++) {
      const t = j / (h - 1);
      const bulge = Math.sin(t * Math.PI) * 3.0;
      const hw = hwTop + (hwBot - hwTop) * t + bulge;
      const y = cy + j;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85));
        let lum = 0.28 + 0.52 * z - 0.32 * u;
        lum += (noise(x * 0.18, y * 0.9) - 0.5) * 0.16;
        if (isTop && j <= 2) lum += 0.22;
        if (j === h - 1 || (!isTop && j === 0)) lum -= 0.18;
        if (j >= h - 4 && isTop && Math.abs(u) < 0.92) {
          // Gold lacquer collar rim
          const gl = clamp(0.32 + 0.58 * z - 0.28 * u + (j === h - 3 ? 0.18 : -0.1), 0, 1);
          setP(x, y, pick(R_GOLD, gl, x, y));
        } else if (!isTop && j <= 3 && Math.abs(u) < 0.92) {
          const gl = clamp(0.32 + 0.58 * z - 0.28 * u + (j === 1 ? 0.16 : -0.1), 0, 1);
          setP(x, y, pick(R_GOLD, gl, x, y));
        } else {
          // Small carved vertical ridge lines in lacquered wood
          if (Math.abs((x - cx) % 9) < 1 && j > 1 && j < h - 3) lum -= 0.12;
          setP(x, y, pick(R_WOOD, clamp(lum, 0, 1), x, y));
        }
      }
    }
    flush((x, y) => (y < cy + 3 ? hex("#4d2c2e") : C_OUT_W), 0.72);
  }

  function drawTassel(cx, cy, swing) {
    // Silk knot collar
    for (let dy = 0; dy <= 5; dy++) {
      const hw = dy < 2 ? 4.5 : dy < 4 ? 6.2 : 5.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        const l = clamp(0.5 - 0.35 * u - (dy - 2) * 0.12, 0, 1);
        setP(cx + dx, cy + dy, pick(dy >= 2 && dy <= 3 ? R_GOLD : R_TASSEL, l, cx + dx, cy + dy));
      }
    }
    // Swaying silk tassel strands
    const len = 18;
    for (let j = 5; j <= len; j++) {
      const t = (j - 5) / (len - 5);
      const sx = cx + swing * t * t;
      const hw = 4.6 + t * 4.4;
      for (let x = Math.floor(sx - hw); x <= Math.ceil(sx + hw); x++) {
        const u = (x - sx) / hw;
        const strand = Math.sin(u * 14 + t * 1.5);
        if (t > 0.72 && strand < -0.35) continue;
        if (t > 0.88 && (Math.round(x) & 1) === 0 && Math.abs(u) < 0.7) continue;
        const lum = clamp(0.55 - 0.3 * u + strand * 0.14 - t * 0.12, 0, 1);
        setP(x, cy + j, pick(R_TASSEL, lum, x, cy + j));
      }
    }
    flush(() => C_OUT_R);
  }

  // Pre-render static lantern paper body, cheeks & lacquered caps once at init for fast blitting
  const bodyW = 108, bodyH = 88, bodyOffX = 28, bodyOffY = 35;
  const bodyBuf = new Uint32Array(bodyW * bodyH);
  const capTopBuf = new Uint32Array(66 * 20), capBotBuf = new Uint32Array(64 * 20);
  const capOffX = 49;
  (() => {
    // Static paper body with bamboo ribs & rosy cheeks centered at (82, 79)
    const cx = 82, cy = 79, rx = 49.5, ry = 40.5;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y - cy) / ry;
      const ribBulge = Math.pow(Math.abs(Math.sin(v * Math.PI * 3.0)), 0.35) * 1.65;
      const w = rx * Math.sqrt(Math.max(0, 1 - v * v)) + ribBulge;
      const ribDist = Math.abs(v * 6 - Math.round(v * 6));
      const isRib = ribDist < 0.11 && Math.abs(v) < 0.88;
      const isRibShadow = ribDist >= 0.11 && ribDist < 0.24 && v * 6 > Math.round(v * 6) && Math.abs(v) < 0.88;
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const u = (x - cx) / (w || 1);
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.88 - v * v * 0.88));
        let lum = 0.24 + 0.62 * z - 0.24 * u - 0.28 * v;
        const glowDist = Math.hypot(u * 0.9, (v - 0.08) * 1.15);
        lum += Math.max(0, 0.55 - glowDist) * 0.34;
        lum += (noise(x * 0.28, y * 0.42) - 0.5) * 0.085 + (noise(x * 0.85, y * 0.12) - 0.5) * 0.04;
        const seam = Math.min(Math.abs(u), Math.abs(Math.abs(u) - 0.54), Math.abs(Math.abs(u) - 0.86));
        if (seam < 0.018 && Math.abs(v) < 0.92) lum -= 0.09;
        let col;
        if (isRib) col = pick(R_RIB, clamp(lum - 0.08, 0, 1), x, y, 0.24);
        else {
          if (isRibShadow) lum -= 0.14;
          col = pick(R_PAPER, clamp(lum, 0, 1), x, y, 0.22);
          if (glowDist < 0.46 && lum > 0.45 && hash(x, y) > 0.6) col = hex("#fff5dc");
        }
        tmp[y * DIM + x] = col;
      }
    }
    for (const side of [-1, 1]) {
      const chx = cx + side * 29, chy = cy - 6;
      for (let dy = -6; dy <= 6; dy++) for (let dx = -9; dx <= 9; dx++) {
        const q = Math.hypot(dx / 9, dy / 6);
        if (q > 1) continue;
        const x = Math.round(chx + dx), y = Math.round(chy + dy);
        if (q < 0.48) tmp[y * DIM + x] = dx < -1 && dy < 0 ? C_CHEEK_HI : C_CHEEK;
        else if (bayer(x, y) + 0.5 > (q - 0.48) * 1.95) tmp[y * DIM + x] = q > 0.78 ? C_CHEEK_DK : C_CHEEK;
      }
    }
    for (let ly = 0; ly < bodyH; ly++) {
      const y = ly + bodyOffY;
      for (let lx = 0; lx < bodyW; lx++) {
        const x = lx + bodyOffX, i = y * DIM + x;
        if (tmp[i]) bodyBuf[ly * bodyW + lx] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) {
          bodyBuf[ly * bodyW + lx] = y < cy - 20 ? C_OUT_PT : C_OUT_P;
        }
      }
    }
    tmp.fill(0);

    // Pre-render top & bottom lacquered caps
    const bakeCap = (dst, hwTop, hwBot, h, isTop) => {
      const cx0 = 33, cy0 = 3;
      for (let j = 0; j < h; j++) {
        const t = j / (h - 1), hw = hwTop + (hwBot - hwTop) * t + Math.sin(t * Math.PI) * 3.0;
        for (let x = Math.floor(cx0 - hw); x <= Math.ceil(cx0 + hw); x++) {
          const u = (x - cx0) / hw, z = Math.sqrt(Math.max(0, 1 - u * u * 0.85));
          let lum = 0.28 + 0.52 * z - 0.32 * u + (noise(x * 0.18, (cy0 + j) * 0.9) - 0.5) * 0.16;
          if (isTop && j <= 2) lum += 0.22;
          if (j === h - 1 || (!isTop && j === 0)) lum -= 0.18;
          let col;
          if ((isTop && j >= h - 4 && Math.abs(u) < 0.92) || (!isTop && j <= 3 && Math.abs(u) < 0.92)) {
            col = pick(R_GOLD, clamp(0.32 + 0.58 * z - 0.28 * u + ((isTop ? j === h - 3 : j === 1) ? 0.16 : -0.1), 0, 1), x, j);
          } else {
            if (Math.abs((x - cx0) % 9) < 1 && j > 1 && j < h - 3) lum -= 0.12;
            col = pick(R_WOOD, clamp(lum, 0, 1), x, j);
          }
          tmp[(cy0 + j) * 66 + x] = col;
        }
      }
      for (let y = 1; y < 19; y++) for (let x = 1; x < 65; x++) {
        const i = y * 66 + x;
        if (tmp[i]) dst[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - 66] || tmp[i + 66]) dst[i] = y < 6 ? hex("#4d2c2e") : C_OUT_W;
      }
      tmp.fill(0, 0, 66 * 20);
    };
    bakeCap(capTopBuf, 25, 29, 13, true);
    bakeCap(capBotBuf, 27, 22, 13, false);
  })();

  function blitBuf(src, w, h, ox, oy) {
    for (let ly = 0; ly < h; ly++) {
      const ty = oy + ly;
      if (ty < 4 || ty >= DIM - 4) continue;
      const sr = ly * w, dr = ty * DIM;
      for (let lx = 0; lx < w; lx++) {
        const c = src[sr + lx];
        if (c) buf[dr + ox + lx] = c;
      }
    }
  }

  function drawLanternBody(cx, cy, open, tonguePh, blink, glance, glow) {
    const ox = Math.round(cx) - 82 + bodyOffX;
    const oy = Math.round(cy) - 79 + bodyOffY;
    blitBuf(bodyBuf, bodyW, bodyH, ox, oy);

    // Torn grinning mouth cavity across center of lantern
    const mw = 39;
    const mcy = cy + 9;
    for (let dx = -mw; dx <= mw; dx++) {
      const u = dx / mw;
      const k = Math.max(0, 1 - u * u);
      const smile = u * u * 5.2 - 3.0;
      const jTop = (Math.sin(dx * 0.65) * 1.6 + (hash(dx, 11) - 0.5) * 1.8) * k;
      const jBot = (Math.cos(dx * 0.55) * 1.6 + (hash(dx, 23) - 0.5) * 1.8) * k;
      const ty = mcy + smile - k * (10.5 + open * 3.4) + jTop;
      const by = mcy + smile + k * (12.8 + open * 4.4) + jBot;
      const yTop = Math.round(ty), yBot = Math.round(by);

      // Torn white curled washi paper edge rims
      if (Math.abs(u) < 0.96) {
        setP(cx + dx, yTop - 2, pick(R_PAPER, 0.42, cx + dx, yTop - 2));
        setP(cx + dx, yTop - 1, hex("#fffcf2"));
        setP(cx + dx, yBot + 1, hex("#e8decb"));
        setP(cx + dx, yBot + 2, pick(R_PAPER, 0.35, cx + dx, yBot + 2));
      }
      for (let y = yTop; y <= yBot; y++) {
        const depth = (y - ty) / Math.max(1, by - ty);
        const mx = cx + dx;
        let col = pick(R_MOUTH, clamp(depth * 0.45 + (1 - Math.abs(u)) * 0.2, 0, 1), mx, y, 0.25);
        // Subtle warm flickering candle flame peeking deep inside mouth
        const fDist = Math.hypot((dx + 10) / 8.5, (y - (mcy - 1 + Math.sin(tonguePh) * 0.8)) / 7.5);
        if (fDist < 1.15 && y > yTop + 1 && y < yBot - 1) {
          const eLum = clamp(1.05 - fDist * 0.88 + glow * 0.22, 0, 1);
          col = pick(R_EMBER, eLum, mx, y, 0.2);
        }
        // Subtle secondary inner candle reflection right side
        const fDist2 = Math.hypot((dx - 16) / 6, (y - (mcy + 1)) / 5);
        if (fDist2 < 0.95 && y > yTop + 2) {
          col = pick(R_EMBER, clamp(0.6 - fDist2 * 0.55 + glow * 0.15, 0, 1), mx, y, 0.25);
        }
        if (y === yTop || y === yBot) col = C_OUT_R;
        setP(mx, y, col);
      }
    }

    // Large glossy expressive cyclops eye above mouth
    const ex = cx;
    const ey = cy - 17;
    const erx = 15.2;
    const ery = blink ? 2.6 : 14.8;
    if (blink) {
      for (let dx = -14; dx <= 14; dx++) {
        const arc = Math.pow(dx / 14, 2) * -3.8;
        for (let t = -1; t <= 2; t++) {
          setP(ex + dx, ey + arc + t, C_EYE_K);
        }
      }
      for (let dx = -11; dx <= 11; dx++) {
        const arc = Math.pow(dx / 11, 2) * -2.2;
        setP(ex + dx, ey + arc - 4, R_PAPER[2]);
      }
    } else {
      // Soft eyelid shadow crease
      for (let dx = -13; dx <= 13; dx++) {
        const yc = ey - ery - 4 + (dx * dx) / 36;
        setP(ex + dx, yc, R_PAPER[1]);
        setP(ex + dx, yc + 1, R_PAPER[2]);
      }
      for (let dy = -17; dy <= 17; dy++) {
        for (let dx = -17; dx <= 17; dx++) {
          const dOut = (dx * dx) / ((erx + 1.8) * (erx + 1.8)) + (dy * dy) / ((ery + 1.8) * (ery + 1.8));
          const dIn = (dx * dx) / (erx * erx) + (dy * dy) / (ery * ery);
          if (dOut <= 1 && dIn > 1) {
            setP(ex + dx, ey + dy, dy < 0 ? C_EYE_K : C_OUT_P);
          } else if (dIn <= 1) {
            const l = clamp(0.95 - (dy + 14) / 30 * 0.25 - (dx * dx) / 600, 0, 1);
            let col = pick(R_PAPER, l, ex + dx, ey + dy, 0.14);
            if (dy < -9) col = R_PAPER[5];
            const px = dx - glance * 2.5, py = dy - 1.2;
            const id = Math.hypot(px, py);
            if (id <= 9.2) {
              const ang = Math.atan2(py, px);
              const striation = Math.sin(ang * 14) * 0.12;
              const il = clamp(0.28 + (py + 9) / 18 * 0.65 + striation, 0, 1);
              col = id > 8.1 ? R_IRIS[0] : pick(R_IRIS, il, ex + dx, ey + dy, 0.22);
            }
            if (id <= 5.2) col = C_EYE_K;
            setP(ex + dx, ey + dy, col);
          }
        }
      }
      // Glossy dual catchlights
      for (let dy = -7; dy <= -2; dy++) {
        for (let dx = -7; dx <= -2; dx++) {
          if (dx * dx + dy * dy <= 28 && (dx + 4.5) ** 2 + (dy + 4.5) ** 2 <= 9.5) {
            setP(ex + glance * 2.5 + dx, ey + dy, C_WH);
          }
        }
      }
      for (let dy = 2; dy <= 5; dy++) {
        for (let dx = 3; dx <= 6; dx++) {
          if ((dx - 4.5) ** 2 + (dy - 3.5) ** 2 <= 3.2) setP(ex + glance * 2.5 + dx, ey + dy, C_WH);
        }
      }
    }

    flush((x, y) => (y < cy - 20 ? C_OUT_PT : C_OUT_P));

    // Expressive waving wet crimson tongue curling out of mouth
    const tLen = 34 + open * 3.5;
    const sway1 = Math.sin(tonguePh) * 9.5;
    const sway2 = Math.cos(tonguePh * 2) * 2.8;
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const tx = cx + 2.0 + t * 12.5 + Math.sin(t * Math.PI) * (sway1 * 0.58) + t * t * sway1;
      const ty = mcy + 1.5 + t * tLen + Math.sin(t * 2.6) * sway2 * 0.45;
      const hw = (1 - Math.pow(t - 0.16, 2) * 0.7) * 10.6;
      if (hw < 1.5) continue;
      const ri = Math.ceil(hw), hw2 = hw * hw;
      const dxBase = Math.round(tx), dyBase = Math.round(ty);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > hw2) continue;
          const u = dx / hw;
          const z = Math.sqrt(1 - d2 / hw2);
          let l = 0.25 + 0.58 * z - 0.26 * u - t * 0.12;
          if (Math.abs(u - 0.04) < 0.22 && t > 0.08 && t < 0.76) l -= 0.28 * (1 - Math.abs(u - 0.04) / 0.22);
          if (u > -0.62 && u < -0.22 && t > 0.2 && t < 0.74 && dy <= 0.5) l += 0.34;
          if (t < 0.14) l -= (0.14 - t) * 2.4;
          const px = dxBase + dx, py = dyBase + dy;
          if (px < 4 || py < 4 || px > DIM - 5 || py > DIM - 5) continue;
          const idx = py * DIM + px;
          const bd = ((B4[(py & 3) * 4 + (px & 3)] + 0.5) / 16 - 0.5) * 0.2;
          tmp[idx] = R_TONGUE[clamp(Math.round(clamp(l, 0, 1) * 7 + bd), 0, 7)];
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
    flush(() => C_OUT_R, 0.78);
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.65 ? hex("#ffe9a6") : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); bx0 = by0 = DIM; bx1 = by1 = 0;

    const bob = Math.round(Math.sin(ph) * 4.0);
    const sway = Math.round(Math.cos(ph) * 2.5);
    const open = 0.5 + 0.5 * Math.sin(ph * 2 - 0.35);
    const tonguePh = ph * 2 + 0.35;
    const blink = f === 21 || f === 22 || f === 45;
    const glance = f >= 9 && f <= 19 ? 1 : f >= 31 && f <= 41 ? -1 : 0;
    const glow = 0.5 + 0.5 * Math.sin(ph * 3);

    const cx = 82 + sway;
    const cy = 79 + bob;

    drawBail(cx, cy - 49, Math.sin(ph) * 4.0);
    drawTassel(cx, cy + 50, -Math.sin(ph - 0.6) * 8.5);
    drawLanternBody(cx, cy, open, tonguePh, blink, glance, glow);
    blitBuf(capTopBuf, 66, 20, cx - 33, cy - 52);
    blitBuf(capBotBuf, 66, 20, cx - 33, cy + 34);

    // Floating spirit wisp sparkles
    const s1 = (f + 4) % 48;
    if (s1 < 12) sparkle(cx - 56, cy - 28 + Math.sin(ph * 2) * 4, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1, 1, 0][s1]);
    const s2 = (f + 28) % 48;
    if (s2 < 10) sparkle(cx + 56, cy + 20 + Math.cos(ph * 2) * 4, [1, 2, 4, 5, 4, 3, 2, 1, 1, 0][s2]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_ghost_lantern_hi;
},
function(){
const mon_crystal_crab_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.22) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_SHELL = ["#12203b", "#1a3560", "#234e85", "#326dad", "#4890cf", "#69b3e8", "#9bd6f7", "#d4f2ff"].map(hex);
  const R_BELLY = ["#243447", "#3f5870", "#64829c", "#95b2c7", "#c9dfe8"].map(hex);
  const R_AMETH = ["#240e3d", "#3c1a66", "#582891", "#783ec0", "#9c5ee0", "#c287f7", "#e3bfff", "#f9edff"].map(hex);
  const C_OUT = hex("#161029");
  const C_OUT_P = hex("#26123d");
  const C_OUT_S = hex("#14223d");
  const C_WH = hex("#ffffff");
  const C_CYAN = hex("#6ef0e1");
  const C_CYAN_HI = hex("#ccfff8");
  const C_EYE_GOLD = hex("#ffd85c");
  const C_EYE_K = hex("#140d1e");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edgeColor, shadowMul = 0) {
    if (bx1 < bx0) return;
    const x0 = bx0 > 4 ? bx0 - 2 : 3;
    const x1 = bx1 < DIM - 5 ? bx1 + 2 : DIM - 4;
    const y0 = by0 > 4 ? by0 - 2 : 3;
    const y1 = by1 < DIM - 5 ? by1 + 2 : DIM - 4;
    for (let y = y0; y <= y1; y++) {
      const r = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edgeColor;
        else if (shadowMul && (tmp[i - DIM * 2] || tmp[i - DIM * 2 - 2])) {
          const c = buf[i];
          if (c) {
            const cr = c & 255, cg = (c >> 8) & 255, cb = (c >> 16) & 255;
            buf[i] = (0xff000000 | ((cb * shadowMul) | 0) << 16 | ((cg * shadowMul) | 0) << 8 | ((cr * shadowMul) | 0)) >>> 0;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * DIM + bx0, y * DIM + bx1 + 1);
    bx0 = by0 = DIM; bx1 = by1 = 0;
  }

  function capsule(x0, y0, x1, y1, r0, r1, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.55));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      const r = r0 + (r1 - r0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r * r) continue;
          const z = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const l = clamp(0.18 + 0.62 * z - 0.35 * (dx / r) - 0.42 * (dy / r), 0, 1);
          setP(cx + dx, cy + dy, pick(ramp, l, cx + dx, cy + dy, 0.2));
        }
      }
    }
  }

  function drawCrystal(bx, by, tx, ty, w, sheen) {
    const vx = tx - bx, vy = ty - by;
    const len = Math.hypot(vx, vy) || 1;
    const nx = -vy / len, ny = vx / len;
    const maxJ = Math.ceil(len), maxW = Math.ceil(w + 2);

    for (let j = -2; j <= maxJ; j++) {
      const t = j / len;
      const hw = t < 0.68 ? w * (0.76 + t * 0.34) : w * Math.max(0, 1 - (t - 0.68) / 0.32);
      if (hw <= 0.2) continue;
      for (let s = -maxW; s <= maxW; s += 0.85) {
        if (Math.abs(s) > hw) continue;
        const u = s / hw;
        const px = bx + vx * t + nx * s;
        const py = by + vy * t + ny * s;
        // Sharp faceted amethyst planes + internal glow refraction
        let lum;
        if (t > 0.68) {
          // Pointed pyramidal cap facets
          const ct = (t - 0.68) / 0.32;
          if (u < -0.25) lum = 0.88 - ct * 0.08;
          else if (u < 0.22) lum = 0.66 + ct * 0.14;
          else lum = 0.28 + ct * 0.1;
        } else {
          if (u < -0.32) lum = 0.72 + t * 0.2;
          else if (u < 0.18) lum = 0.5 + t * 0.18;
          else if (u < 0.62) lum = 0.28 + t * 0.12;
          else lum = 0.12 + t * 0.08;
        }
        // Subtle diagonal internal crystal striations
        const vein = Math.sin((t * 14 - u * 4.2));
        if (vein > 0.84) lum += 0.14;
        if (t < 0.12) lum -= (0.12 - t) * 2.2;
        // Crisp specular ridge lines between facets
        if (Math.abs(u + 0.3) < 0.09 && t < 0.74) lum = 0.96;
        if (Math.abs(u - 0.18) < 0.06 && t < 0.72) lum = 0.22;
        // Animated prismatic light band sweep
        const band = Math.abs(t - sheen + u * 0.2);
        let col;
        if (band < 0.055 && u < 0.25) col = C_WH;
        else if (band < 0.12 && u < 0.45) col = R_AMETH[7];
        else col = pick(R_AMETH, clamp(lum, 0, 1), px, py, 0.15);
        setP(px, py, col);
      }
    }
    flush(C_OUT_P);
  }

  // Pre-render static crystal cluster, socket & carapace dome once at init for fast frame blitting
  const shellBase = new Uint32Array(DIM * DIM);
  const crystPixels = []; // [{idx, t, u, col}]
  (() => {
    const cx = 82, cy = 104;
    const crystSpecs = [
      [cx - 28, cy - 12, cx - 54, cy - 54, 11.5, 0],
      [cx + 26, cy - 12, cx + 52, cy - 57, 11.0, 1],
      [cx - 12, cy - 16, cx - 26, cy - 72, 13.5, 2],
      [cx + 12, cy - 16, cx + 25, cy - 69, 12.8, 0],
      [cx - 2, cy - 14, cx - 3, cy - 86, 16.5, 2],
      [cx - 19, cy - 11, cx - 34, cy - 35, 6.2, 1],
      [cx + 20, cy - 11, cx + 35, cy - 32, 6.0, 2]
    ];
    for (const [bx, by, tx, ty, w, shGroup] of crystSpecs) {
      const vx = tx - bx, vy = ty - by, len = Math.hypot(vx, vy) || 1;
      const nx = -vy / len, ny = vx / len;
      const maxJ = Math.ceil(len), maxW = Math.ceil(w + 2);
      const localMap = new Map();
      for (let j = -2; j <= maxJ; j++) {
        const t = j / len;
        const hw = t < 0.68 ? w * (0.76 + t * 0.34) : w * Math.max(0, 1 - (t - 0.68) / 0.32);
        if (hw <= 0.2) continue;
        for (let s = -maxW; s <= maxW; s += 0.72) {
          if (Math.abs(s) > hw) continue;
          const u = s / hw;
          const px = Math.round(bx + vx * t + nx * s), py = Math.round(by + vy * t + ny * s);
          if (px < 4 || py < 4 || px > DIM - 5 || py > DIM - 5) continue;
          let lum;
          if (t > 0.68) {
            const ct = (t - 0.68) / 0.32;
            lum = u < -0.25 ? 0.88 - ct * 0.08 : u < 0.22 ? 0.66 + ct * 0.14 : 0.28 + ct * 0.1;
          } else {
            lum = u < -0.32 ? 0.72 + t * 0.2 : u < 0.18 ? 0.5 + t * 0.18 : u < 0.62 ? 0.28 + t * 0.12 : 0.12 + t * 0.08;
          }
          if (Math.sin(t * 14 - u * 4.2) > 0.84) lum += 0.14;
          if (t < 0.12) lum -= (0.12 - t) * 2.2;
          if (Math.abs(u + 0.3) < 0.09 && t < 0.74) lum = 0.96;
          if (Math.abs(u - 0.18) < 0.06 && t < 0.72) lum = 0.22;
          const i = py * DIM + px;
          const col = pick(R_AMETH, clamp(lum, 0, 1), px, py, 0.15);
          setP(px, py, col);
          if (u < 0.45) localMap.set(i, { i, t, u, shGroup, col });
        }
      }
      for (const rec of localMap.values()) crystPixels.push(rec);
      flush(C_OUT_P);
    }
    // Crystal socket ridge
    for (let dy = -9; dy <= 7; dy++) for (let dx = -36; dx <= 36; dx++) {
      if ((dx * dx) / 1296 + (dy * dy) / 72 <= 1) {
        setP(cx + dx, cy - 15 + dy, pick(dy < 0 ? R_AMETH : R_SHELL, clamp(0.35 - dy * 0.04 - dx * 0.008, 0, 1), cx + dx, cy - 15 + dy));
      }
    }
    flush(C_OUT);
    // Domed blue chitinous carapace
    const rx = 43.5, ry = 25.0;
    for (let dy = -26; dy <= 26; dy++) for (let dx = -45; dx <= 45; dx++) {
      const u = dx / rx, v = dy / ry, d2 = u * u + v * v;
      if (d2 > 1) continue;
      const z = Math.sqrt(1 - d2);
      let l = 0.2 + 0.62 * z - 0.3 * u - 0.4 * v + (noise((cx + dx) * 0.2, (cy + dy) * 0.2) - 0.5) * 0.1;
      const seam1 = Math.abs(v + 0.22 - u * u * 0.28), seam2 = Math.abs(Math.abs(u) - 0.52 + v * 0.18);
      if (seam1 < 0.08) l -= 0.18;
      else if (seam1 < 0.15 && v < -0.22 + u * u * 0.28) l += 0.1;
      if (seam2 < 0.06 && v < 0.4) l -= 0.12;
      if (v < -0.45 && Math.abs(u) < 0.72) l -= 0.18;
      let col;
      if (v > 0.44 && Math.abs(u) < 0.58) {
        let bl = 0.45 - u * 0.28 - (v - 0.44) * 0.85;
        if (Math.abs(v - 0.66) < 0.06) bl -= 0.2;
        col = pick(R_BELLY, clamp(bl, 0, 1), cx + dx, cy + dy, 0.22);
      } else col = pick(R_SHELL, clamp(l, 0, 1), cx + dx, cy + dy, 0.22);
      setP(cx + dx, cy + dy, col);
    }
    for (const sx of [-20, 20]) for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
      const q = Math.hypot(dx / 4, dy / 3);
      if (q <= 1) setP(cx + sx + dx, cy + 4 + dy, q < 0.45 ? C_CYAN_HI : C_CYAN);
    }
    for (const sx of [-29, 28]) {
      setP(cx + sx, cy - 10, R_AMETH[6]); setP(cx + sx + 1, cy - 10, R_AMETH[4]);
      setP(cx + sx, cy - 9, R_AMETH[4]); setP(cx + sx + 1, cy - 9, R_AMETH[2]);
    }
    for (let dx = -10; dx <= 10; dx++) {
      const my = Math.round(cy + 13 - Math.abs(dx) * 0.15);
      setP(cx + dx, my, R_SHELL[0]); setP(cx + dx, my + 1, R_SHELL[1]);
    }
    for (const fx of [-5, 5]) {
      setP(cx + fx, cy + 14, R_BELLY[4]); setP(cx + fx + 1, cy + 14, R_BELLY[3]); setP(cx + fx, cy + 15, C_WH);
    }
    flush(C_OUT_S, 0.72);
    shellBase.set(buf);
    buf.fill(0);
  })();

  function drawClaw(cx, cy, side, snap) {
    // Jointed arm segment
    capsule(cx - side * 17, cy + 12, cx - side * 2, cy + 2, 7.2, 10.0, R_SHELL);
    // Main bulbous crab claw palm
    const rx = 17.5, ry = 14.8;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const u = dx / rx, v = dy / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        let l = 0.22 + 0.62 * z - 0.34 * u - 0.42 * v;
        l += (noise((cx + dx) * 0.25, (cy + dy) * 0.25) - 0.5) * 0.09;
        // Chitin ridge across palm
        if (Math.abs(v + 0.1 - u * side * 0.2) < 0.12 && Math.abs(u) < 0.78) l -= 0.12;
        setP(cx + dx, cy + dy, pick(R_SHELL, clamp(l, 0, 1), cx + dx, cy + dy, 0.22));
      }
    }
    // Lower fixed jaw curving up-inward
    const lAng = snap * 0.15;
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const jx = cx + side * (-4.5 - t * 6.5) - Math.sin(t * 2.2) * side * 4.8;
      const jy = cy - 9.5 - t * 11.5 - t * lAng * 2;
      const r = 6.5 * (1 - t * 0.62);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const l = clamp(0.45 - 0.35 * (dx / r) - 0.45 * (dy / r) + t * 0.18, 0, 1);
          setP(jx + dx, jy + dy, pick(R_SHELL, l, jx + dx, jy + dy, 0.18));
        }
      }
    }
    // Upper snapping jaw
    const open = snap * 10.5;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const jx = cx + side * (6.2 - t * 10.5) + Math.sin(t * 2.35) * side * (4.2 + open * 0.35);
      const jy = cy - 10.5 - t * 13.8 + (1 - t) * open * 0.25;
      const r = 7.4 * (1 - t * 0.62);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const l = clamp(0.48 - 0.38 * (dx / r) - 0.48 * (dy / r) + t * 0.16, 0, 1);
          let col = pick(R_SHELL, l, jx + dx, jy + dy, 0.18);
          if (dx * side < -1 && dy < -1 && t > 0.2 && t < 0.72) col = R_SHELL[7];
          setP(jx + dx, jy + dy, col);
        }
      }
    }
    // Crisp tooth bumps inside pincer
    setP(cx + side * 1.5, cy - 19, R_BELLY[4]);
    setP(cx + side * 2.2, cy - 19, R_BELLY[4]);
    setP(cx + side * 1.5, cy - 20, C_WH);
    flush(C_OUT_S, 0.72);
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_AMETH[5] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); bx0 = by0 = DIM; bx1 = by1 = 0;

    const bob = Math.round(Math.sin(ph * 2) * 2.6);
    const snapCycle = Math.pow(Math.max(0, Math.sin(ph * 4 - 0.5)), 4) * 0.9 + Math.pow(Math.max(0, Math.sin(ph * 2 + 1.2)), 8) * 0.5;
    const snap = Math.min(1, snapCycle);
    const cx = 82;
    const cy = 104 + bob;

    // 3 pairs of articulated armored walking legs
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const step = Math.sin(ph * 2 + i * 2.0 + (side > 0 ? Math.PI : 0)) * 4.2;
        const sx = cx + side * (29 + i * 3.8);
        const sy = cy + 6 + i * 7.2;
        const kx = sx + side * (20 - i * 1.2);
        const ky = sy - 3 + i * 4.2 + step * 0.55;
        const fx = kx + side * (13 - i * 1.6);
        const fy = Math.min(144, ky + 16 + (i === 1 ? 3 : 0) - step * 0.5);
        capsule(sx, sy, kx, ky, 5.4, 4.4, R_SHELL);
        capsule(kx, ky, fx, fy, 4.4, 2.2, R_SHELL);
        // Tiny joint ring highlight
        setP(kx - side, ky - 1, R_SHELL[6]);
        flush(C_OUT_S);
      }
    }

    // Stamp pre-rendered crystal cluster + carapace shifted by bob
    const offD = bob * DIM;
    for (let y = 14; y < 134; y++) {
      const ty = y + bob;
      if (ty < 4 || ty >= DIM - 4) continue;
      const sr = y * DIM, dr = ty * DIM;
      for (let x = 22; x < 142; x++) {
        const c = shellBase[sr + x];
        if (c) buf[dr + x] = c;
      }
    }
    // Animated diagonal prismatic crystal sheen sweep
    const shs = [
      (((f + 16) % 24) / 24) * 1.4 - 0.2,
      (((f + 8) % 24) / 24) * 1.4 - 0.2,
      ((f % 24) / 24) * 1.4 - 0.2
    ];
    for (let k = 0; k < crystPixels.length; k++) {
      const p = crystPixels[k];
      const band = Math.abs(p.t - shs[p.shGroup] + p.u * 0.2);
      if (band < 0.055 && p.u < 0.25) buf[p.i + offD] = C_WH;
      else if (band < 0.12) buf[p.i + offD] = R_AMETH[7];
    }

    // Stalked glossy eyes
    const blink = f === 30 || f === 31;
    for (const side of [-1, 1]) {
      const ex = cx + side * 16;
      const ey = cy - 23;
      capsule(ex, ey + 13, ex + side * 1.5, ey + 2, 4.8, 5.5, R_SHELL);
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          if (dx * dx + dy * dy > 48) continue;
          if (blink) {
            setP(ex + dx, ey + dy, Math.abs(dy) <= 1 ? C_EYE_K : pick(R_SHELL, 0.45 - dy * 0.05, ex + dx, ey + dy));
          } else {
            let col = C_EYE_K;
            if (dy > 2.5 && dx > -3 && dx < 4 && Math.hypot(dx - 0.5, dy - 3) < 3.6) col = C_EYE_GOLD;
            if (dx >= -4 && dx <= -1 && dy >= -4 && dy <= -1 && (dx + 2.5) ** 2 + (dy + 2.5) ** 2 <= 4.2) col = C_WH;
            setP(ex + dx, ey + dy, col);
          }
        }
      }
      flush(C_OUT);
    }

    // Lively front snapping claws
    const clawBob = Math.round(snap * -5.2);
    drawClaw(cx - 46, cy + 5 + clawBob, -1, snap);
    drawClaw(cx + 46, cy + 3 + clawBob, 1, snap);

    // Crisp crystal sparkles
    const t1 = (f + 4) % 48, t2 = (f + 20) % 48, t3 = (f + 35) % 48;
    const szMap = [1, 3, 5, 7, 5, 3, 2, 1];
    if (t1 < 8) sparkle(cx - 4, cy - 82 + bob, szMap[t1]);
    if (t2 < 8) sparkle(cx + 35, cy - 48 + bob, Math.max(1, szMap[t2] - 2));
    if (t3 < 8) sparkle(cx - 39, cy - 42 + bob, Math.max(1, szMap[t3] - 2));

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_crystal_crab_hi;
},
function(){
const mon_cloud_spirit_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  const zbuf = new Float32Array(DIM * DIM);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.24) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_CLOUD = ["#6e8ab8", "#8ca8d4", "#aec5e8", "#cbdbf2", "#e1ecfa", "#f2f7ff", "#ffffff"].map(hex);
  const R_DROP = ["#1c4d94", "#2872c4", "#45a2eb", "#82d0ff", "#c7f2ff", "#ffffff"].map(hex);
  const C_OUT = hex("#324773");
  const C_OUT_SOFT = hex("#5b7ab0");
  const C_EYE = hex("#1f284a");
  const C_EYE_SKY = hex("#8cd6ff");
  const C_BLUSH_0 = hex("#f09cb3");
  const C_BLUSH_1 = hex("#ffb5c8");
  const C_BLUSH_HI = hex("#ffdae3");
  const C_WH = hex("#ffffff");

  const PUFFS = [
    [82, 39, 17],
    [66, 44, 15],
    [98, 46, 14.5],
    [82, 60, 29],
    [52, 64, 24],
    [112, 64, 23.5],
    [39, 80, 18.5],
    [125, 80, 18],
    [60, 88, 23],
    [82, 92, 25.5],
    [104, 88, 22.5],
    [48, 93, 15.5],
    [116, 93, 15],
    [71, 74, 20],
    [93, 74, 20]
  ];

  // Pre-render static cloud silhouette & outline once for blazing-fast blitting
  const cloudW = 128, cloudH = 112;
  const cloudOffX = 18, cloudOffY = 14;
  const cloudBuf = new Uint32Array(cloudW * cloudH);
  (() => {
    const cTmp = new Uint32Array(DIM * DIM);
    const cz = new Float32Array(DIM * DIM);
    for (const [cx, cy, r] of PUFFS) {
      const y0 = Math.max(4, Math.floor(cy - r)), y1 = Math.min(DIM - 5, Math.ceil(cy + r));
      const x0 = Math.max(4, Math.floor(cx - r)), x1 = Math.min(DIM - 5, Math.ceil(cx + r));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const u = (x - cx) / r, v = (y - cy) / r;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          const idx = y * DIM + x;
          const depth = z * r + r * 0.14;
          if (depth > cz[idx]) {
            cz[idx] = depth;
            const gy = (y - 74) / 42, gx = (x - 82) / 56;
            const wisp = (noise(x * 0.12, y * 0.12) - 0.5) * 0.12 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.06;
            let l = 0.42 + 0.42 * z - 0.22 * u - 0.28 * v - gy * 0.32 - gx * 0.08 + wisp;
            if (gy > 0.35 && v > 0.1) l -= 0.14;
            cTmp[idx] = pick(R_CLOUD, clamp(l, 0, 1), x, y, 0.26);
          }
        }
      }
    }
    // Curly fluff tuft on top crown
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const fx = 84 + Math.sin(t * Math.PI * 1.1) * 5.2;
      const fy = 28 - Math.sin(t * Math.PI) * 5.8;
      const r = 3.2 * (1 - t * 0.55);
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= r * r) {
          cTmp[Math.round(fy + dy) * DIM + Math.round(fx + dx)] = dy < 0 ? C_WH : R_CLOUD[5];
        }
      }
    }
    for (let y = 5; y < DIM - 5; y++) {
      const r = y * DIM;
      for (let x = 5; x < DIM - 5; x++) {
        const i = r + x;
        if (!cTmp[i]) continue;
        if (!cTmp[i - DIM] && cTmp[i + DIM]) cTmp[i] = C_WH;
        else if (!cTmp[i - DIM * 2] && cTmp[i + DIM] && y < 78) cTmp[i] = R_CLOUD[5];
        else if (!cTmp[i + DIM] && cTmp[i - DIM]) cTmp[i] = R_CLOUD[0];
      }
    }
    for (let ly = 0; ly < cloudH; ly++) {
      const y = ly + cloudOffY;
      for (let lx = 0; lx < cloudW; lx++) {
        const x = lx + cloudOffX;
        const i = y * DIM + x;
        if (cTmp[i]) cloudBuf[ly * cloudW + lx] = cTmp[i];
        else if (cTmp[i - 1] || cTmp[i + 1] || cTmp[i - DIM] || cTmp[i + DIM]) {
          cloudBuf[ly * cloudW + lx] = (y < 60 && !cTmp[i - DIM]) ? C_OUT_SOFT : C_OUT;
        }
      }
    }
  })();

  function blitCloud(dx, dy) {
    const ox = Math.round(dx) + cloudOffX, oy = Math.round(dy) + cloudOffY;
    for (let ly = 0; ly < cloudH; ly++) {
      const ty = oy + ly;
      if (ty < 4 || ty >= DIM - 4) continue;
      const srcRow = ly * cloudW, dstRow = ty * DIM;
      for (let lx = 0; lx < cloudW; lx++) {
        const c = cloudBuf[srcRow + lx];
        if (c) buf[dstRow + ox + lx] = c;
      }
    }
  }

  function drawArm(cx, cy, r) {
    const x0 = Math.max(5, Math.floor(cx - r)), x1 = Math.min(DIM - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r)), y1 = Math.min(DIM - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const l = clamp(0.32 + 0.56 * z - 0.25 * u - 0.34 * v, 0, 1);
        tmp[y * DIM + x] = pick(R_CLOUD, l, x, y, 0.24);
      }
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      const r0 = y * DIM;
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = r0 + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) {
          buf[i] = y < cy - 3 ? C_OUT_SOFT : C_OUT;
        }
      }
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) tmp.fill(0, y * DIM + x0 - 1, y * DIM + x1 + 2);
  }

  function drawDrop(cx, cy, sc) {
    if (sc <= 0.16) return;
    const h = 14.5 * sc, w = 9.0 * sc;
    const x0 = Math.max(5, Math.floor(cx - w - 1)), x1 = Math.min(DIM - 6, Math.ceil(cx + w + 1));
    const y0 = Math.max(5, Math.floor(cy - h - 1)), y1 = Math.min(DIM - 6, Math.ceil(cy + w + 2));
    for (let dy = -Math.ceil(h); dy <= Math.ceil(w + 1); dy++) {
      const t = (dy + h) / (h + w);
      if (t < 0 || t > 1) continue;
      const rw = t < 0.65 ? Math.pow(t / 0.65, 1.32) * w : w * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.65) / 0.35, 2)));
      for (let dx = -Math.ceil(rw); dx <= Math.ceil(rw); dx++) {
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (px < 5 || py < 5 || px > DIM - 6 || py > DIM - 6) continue;
        const u = dx / (rw || 1);
        const edge = Math.abs(u) > 0.78 || t > 0.9;
        let l = 0.56 - 0.28 * u + (t > 0.68 ? 0.14 : -0.08);
        if (u > 0.4 && t > 0.4 && t < 0.85) l -= 0.25;
        if (edge && u > 0.1) l = 0.08;
        let col = pick(R_DROP, clamp(l, 0, 1), px, py, 0.2);
        if (sc > 0.5 && u > -0.62 && u < -0.18 && t > 0.52 && t < 0.78) col = C_WH;
        if (sc > 0.6 && u > 0.05 && u < 0.42 && t > 0.76 && t < 0.9) col = R_DROP[4];
        tmp[py * DIM + px] = col;
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r0 = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = C_OUT;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * DIM + x0, y * DIM + x1 + 1);
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_DROP[3] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); tmp.fill(0);

    const bob = Math.sin(ph) * 6.0;
    const sway = Math.cos(ph) * 2.0;
    const cx = 82 + sway;
    const cy = 70 + bob;

    blitCloud(sway, bob);

    // Waving soft little hands
    const wL = Math.sin(ph * 2) * 5.2;
    const wR = Math.sin(ph * 2 + Math.PI * 0.85) * 5.2;
    drawArm(cx - 50, cy + 12 + wL, 10.5);
    drawArm(cx + 50, cy + 12 + wR, 10.5);

    // Sweet gentle face
    const blink = f === 19 || f === 20 || f === 42;
    const eyeY = Math.round(cy + 2);
    for (const side of [-1, 1]) {
      const ex = Math.round(cx + side * 20.5);
      if (blink) {
        for (let dx = -6; dx <= 6; dx++) {
          const arc = Math.round((dx * dx) / 14 * -0.9);
          for (let t = 0; t <= 2; t++) buf[(eyeY + arc + t) * DIM + ex + dx] = C_EYE;
        }
      } else {
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const q = (dx * dx) / 28 + (dy * dy) / 38;
            if (q > 1) continue;
            buf[(eyeY + dy) * DIM + ex + dx] = C_EYE;
          }
        }
        // Bright primary + sky secondary catchlights
        for (let dy = -4; dy <= -2; dy++) for (let dx = -3; dx <= -1; dx++) buf[(eyeY + dy) * DIM + ex + dx] = C_WH;
        buf[(eyeY + 3) * DIM + ex + 2] = C_EYE_SKY;
        buf[(eyeY + 3) * DIM + ex + 1] = C_EYE_SKY;
        buf[(eyeY + 2) * DIM + ex + 2] = C_EYE_SKY;
      }
      // Rosy stippled cheeks
      const chx = Math.round(cx + side * 30), chy = eyeY + 10;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const q = Math.hypot(dx / 7, dy / 4);
          if (q > 1) continue;
          const x = chx + dx, y = chy + dy;
          if (q < 0.45) buf[y * DIM + x] = dx < -1 && dy < 0 ? C_BLUSH_HI : C_BLUSH_1;
          else if (bayer(x, y) + 0.5 > (q - 0.45) * 1.9) buf[y * DIM + x] = q > 0.78 ? C_BLUSH_0 : C_BLUSH_1;
        }
      }
    }

    // Gentle small smile
    const my = eyeY + 12, mx = Math.round(cx);
    for (let dx = -8; dx <= 8; dx++) {
      const sy = Math.round(my - (dx * dx) / 24);
      buf[sy * DIM + mx + dx] = C_EYE;
      buf[(sy + 1) * DIM + mx + dx] = C_EYE;
    }

    // Smoothly looping shimmering teardrops below cloud
    const drops = [
      { off: 0, dx: -18, end: 36 },
      { off: 16, dx: 4, end: 39 },
      { off: 32, dx: 23, end: 34 }
    ];
    for (const ds of drops) {
      const t = ((f + ds.off) % 48) / 48;
      if (t < 0.74) {
        const u = t / 0.74;
        const sc = u < 0.25 ? 0.35 + u * 2.6 : u > 0.82 ? (1 - u) * 5.4 : 1.0;
        const dy = u < 0.25 ? 0 : Math.pow((u - 0.25) / 0.75, 1.5) * ds.end;
        drawDrop(cx + ds.dx, cy + 38 + dy, Math.min(1.05, sc));
        if (u > 0.44 && u < 0.76) {
          sparkle(cx + ds.dx - 2, cy + 36 + dy, u > 0.54 && u < 0.66 ? 5 : 3);
        }
      }
    }

    // Airy floating sky sparkles
    const sp1 = (f + 10) % 48;
    if (sp1 < 10) sparkle(cx + 52, cy - 28, [1, 2, 4, 5, 5, 4, 3, 2, 1, 0][sp1]);
    const sp2 = (f + 32) % 48;
    if (sp2 < 9) sparkle(cx - 52, cy - 22, [1, 2, 4, 4, 3, 2, 1, 1, 0][sp2]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_cloud_spirit_hi;
},
function(){
const mon_clockwork_knight_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.2) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }

  const R_STEEL = ["#1e2536", "#2f3c54", "#455878", "#61789c", "#829bbe", "#a8c0de", "#d4e4f7", "#ffffff"].map(hex);
  const R_BRASS = ["#3b1d0c", "#663614", "#96581c", "#c28024", "#e6ab39", "#fbd25f", "#fff09e", "#ffffde"].map(hex);
  const R_RED = ["#470c1b", "#75172a", "#a82436", "#d63c46", "#f56767", "#ff9d94"].map(hex);
  const C_OUT = hex("#1b1321");
  const C_OUT_B = hex("#30180e");
  const C_VISOR = hex("#120e1c");
  const C_EYE_0 = hex("#28b8e0");
  const C_EYE_1 = hex("#6ef0ff");
  const C_EYE_2 = hex("#e6ffff");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge = C_OUT, shadowMul = 0) {
    if (bx1 < bx0) return;
    const x0 = bx0 > 4 ? bx0 - 2 : 3;
    const x1 = bx1 < DIM - 5 ? bx1 + 2 : DIM - 4;
    const y0 = by0 > 4 ? by0 - 2 : 3;
    const y1 = by1 < DIM - 5 ? by1 + 2 : DIM - 4;
    for (let y = y0; y <= y1; y++) {
      const r = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
        else if (shadowMul && (tmp[i - DIM * 2] || tmp[i - DIM * 2 - 2])) {
          const c = buf[i];
          if (c) {
            const cr = c & 255, cg = (c >> 8) & 255, cb = (c >> 16) & 255;
            buf[i] = (0xff000000 | ((cb * shadowMul) | 0) << 16 | ((cg * shadowMul) | 0) << 8 | ((cr * shadowMul) | 0)) >>> 0;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * DIM + bx0, y * DIM + bx1 + 1);
    bx0 = by0 = DIM; bx1 = by1 = 0;
  }

  function ellipsoid(cx, cy, rx, ry, ramp, brushed = false) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx, v = dy / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        let l = 0.16 + 0.64 * z - 0.34 * u - 0.42 * v;
        // Cool bounce rim highlight on lower-right curve
        if (u > 0.35 && v > 0.25 && d2 > 0.68) l += 0.14;
        if (brushed) {
          l += (hash(Math.round(cy + dy), Math.round((cx + dx) / 6)) - 0.5) * 0.06;
        }
        setP(cx + dx, cy + dy, pick(ramp, clamp(l, 0, 1), cx + dx, cy + dy, 0.2));
      }
    }
  }

  function capsule(x0, y0, x1, y1, r, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.45));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      ellipsoid(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, ramp, true);
    }
  }

  function drawWindupKey(bx, by, spin) {
    // Rotating shaft + collar
    for (let dx = 0; dx <= 28; dx++) {
      for (let dy = -5; dy <= 5; dy++) {
        const l = clamp(0.55 - dy * 0.11 + (Math.abs(dx - 6) < 2 ? 0.1 : 0), 0, 1);
        setP(bx + dx, by + dy, pick(R_BRASS, l, bx + dx, by + dy));
      }
    }
    // Ornamental collar ring
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = 3; dx <= 8; dx++) {
        const l = clamp(0.45 - dy * 0.06 + (dx === 5 ? 0.2 : -0.05), 0, 1);
        setP(bx + dx, by + dy, pick(R_BRASS, l, bx + dx, by + dy));
      }
    }
    // 3D rotating filigree twin bow loops
    const squash = Math.cos(spin);
    const absS = Math.abs(squash);
    const kcx = bx + 33;
    if (absS < 0.22) {
      for (let dy = -29; dy <= 29; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const l = clamp(0.52 - dx * 0.14 - Math.abs(dy) * 0.008, 0, 1);
          setP(kcx + dx, by + dy, pick(R_BRASS, l, kcx + dx, by + dy));
        }
      }
    } else {
      const spread = Math.max(4.5, absS * 18.5);
      const ry = Math.max(6.2, 14.5 * Math.max(0.46, absS));
      const rx = 13.0;
      for (const sgn of [-1, 1]) {
        const lcy = by + sgn * spread;
        for (let dy = -Math.ceil(ry + 3); dy <= Math.ceil(ry + 3); dy++) {
          for (let dx = -Math.ceil(rx + 3); dx <= Math.ceil(rx + 3); dx++) {
            const dOut = (dx * dx) / ((rx + 2.4) * (rx + 2.4)) + (dy * dy) / ((ry + 2.4) * (ry + 2.4));
            const dIn = (dx * dx) / ((rx - 4.8) * (rx - 4.8)) + (dy * dy) / ((ry - 4.8) * (ry - 4.8));
            if (dOut <= 1 && dIn >= 1) {
              const rad = Math.sqrt(dOut);
              const l = clamp(0.48 - 0.36 * (dx / rx) - 0.42 * (dy / ry) + Math.sin(clamp((rad - 0.5) * 2, 0, 1) * Math.PI) * 0.25, 0, 1);
              setP(kcx + dx, lcy + dy, pick(R_BRASS, l, kcx + dx, lcy + dy));
            }
          }
        }
      }
      ellipsoid(kcx - 1.5, by, 7.2, 7.2, R_BRASS, false);
      setP(kcx - 3, by - 2, C_WH); setP(kcx - 2, by - 2, R_BRASS[6]);
    }
    flush(C_OUT_B);
  }

  function rivet(x, y) {
    setP(x, y, R_BRASS[6]); setP(x + 1, y, R_BRASS[3]);
    setP(x, y + 1, R_BRASS[3]); setP(x + 1, y + 1, R_BRASS[0]);
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_BRASS[5] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); bx0 = by0 = DIM; bx1 = by1 = 0;

    const step = Math.sin(ph * 2);
    const bounce = Math.round(Math.abs(step) * -5.2);
    const cx = 69;
    const cy = 86 + bounce;
    const legA = step * 9.0;
    const legB = -step * 9.0;

    // Rotating golden wind-up key behind back
    drawWindupKey(cx + 21, cy + 6, ph * 2);

    // Back leg + brass sabaton
    capsule(cx + 10 + legB * 0.4, cy + 28, cx + 14 + legB, cy + 48, 8.8, R_STEEL);
    ellipsoid(cx + 9 + legB, cy + 50, 12.5, 7.6, R_BRASS, true);
    flush(C_OUT);

    // Back arm behind buckler
    capsule(cx - 20, cy + 5, cx - 31 + legA * 0.4, cy + 19, 7.6, R_STEEL);
    ellipsoid(cx - 33 + legA * 0.4, cy + 22, 8.6, 7.8, R_BRASS);
    flush(C_OUT);

    // Compact riveted buckler peeking left
    const shx = cx - 36 + legB * 0.25, shy = cy + 14 + Math.round(step * 2.0);
    ellipsoid(shx, shy, 13.0, 19.5, R_BRASS, true);
    ellipsoid(shx - 1, shy, 8.8, 14.2, R_STEEL, true);
    ellipsoid(shx - 1.5, shy, 3.2, 3.6, R_BRASS);
    rivet(shx - 2, shy - 11); rivet(shx - 2, shy + 10);
    flush(C_OUT, 0.72);

    // Front marching leg + brass sabaton
    capsule(cx - 10 + legA * 0.4, cy + 28, cx - 8 + legA, cy + 48, 9.5, R_STEEL);
    ellipsoid(cx - 14 + legA, cy + 50, 13.5, 8.2, R_BRASS, true);
    flush(C_OUT);

    // Rounded barrel-shaped steel armor torso
    ellipsoid(cx, cy + 13, 27.5, 25.0, R_STEEL, true);
    // Brass chest collar band + waist belt
    for (let dx = -25; dx <= 25; dx++) {
      const u = dx / 25;
      const arcTop = -1 - u * u * -3.0;
      const arcBot = 26 - u * u * 3.4;
      for (let j = -2; j <= 2; j++) {
        const l = clamp(0.55 - 0.35 * u - j * 0.14, 0, 1);
        setP(cx + dx, cy + arcTop + j, pick(R_BRASS, l, cx + dx, cy + arcTop + j));
        setP(cx + dx, cy + arcBot + j, pick(R_BRASS, l - 0.05, cx + dx, cy + arcBot + j));
      }
    }
    // Diagonal chest harness band + center brass crest medallion
    for (let dx = -20; dx <= 20; dx++) {
      const dy = Math.round(13 + dx * 0.55);
      for (let w = -2; w <= 2; w++) {
        setP(cx + dx, cy + dy + w, pick(R_BRASS, clamp(0.5 - dx * 0.015 - w * 0.16, 0, 1), cx + dx, cy + dy + w));
      }
    }
    ellipsoid(cx - 6, cy + 12, 7.6, 7.6, R_BRASS);
    ellipsoid(cx - 6.5, cy + 11.5, 3.6, 3.6, R_RED);
    rivet(cx - 18, cy + 4); rivet(cx + 15, cy + 4); rivet(cx - 5, cy + 25);
    flush(C_OUT, 0.72);

    // Flowing crimson crest plume behind helmet
    const plSway = Math.sin(ph * 2 - 0.7) * 4.0;
    ellipsoid(cx + 6 + plSway * 0.25, cy - 55, 11.5, 8.8, R_RED);
    ellipsoid(cx + 18 + plSway * 0.65, cy - 50, 10.5, 8.0, R_RED);
    ellipsoid(cx + 28 + plSway, cy - 41, 7.8, 6.8, R_RED);
    flush(C_OUT);

    // Oversized adorable chibi steel helmet
    ellipsoid(cx - 2, cy - 23, 30.5, 27.5, R_STEEL, true);
    // Brass crown ridge running front-to-back
    for (let i = -18; i <= 18; i++) {
      const ang = i * 0.075 - 0.22;
      const hx = cx - 2 + Math.sin(ang) * 23;
      const hy = cy - 25 - Math.cos(ang) * 23;
      for (let w = -2.5; w <= 2.5; w += 0.8) {
        const l = clamp(0.65 - (i + 18) / 36 * 0.42 - w * 0.08, 0, 1);
        setP(hx + w, hy + Math.abs(w) * 0.3, pick(R_BRASS, l, hx, hy));
        setP(hx + w, hy + 2, pick(R_BRASS, clamp(l - 0.22, 0, 1), hx, hy + 2));
      }
    }
    // Helmet lower brass rim trim
    for (let dx = -29; dx <= 27; dx++) {
      const arc = (dx * dx) / 172;
      for (let j = -1; j <= 3; j++) {
        const l = clamp(0.55 - (dx / 29) * 0.38 - j * 0.14, 0, 1);
        setP(cx + dx, cy - 4 + arc + j, pick(R_BRASS, l, cx + dx, cy - 4 + arc + j));
      }
    }
    // Deep recessed visor slit
    for (let dy = -8; dy <= 5; dy++) {
      for (let dx = -24; dx <= 6; dx++) {
        if ((Math.abs(dx + 9) > 13.5 && Math.abs(dy + 1.5) > 5)) continue;
        setP(cx + dx, cy - 19 + dy, dy === -8 ? R_STEEL[1] : C_VISOR);
      }
    }
    // Glowing cyan automaton eyes inside visor
    const blink = f === 22 || f === 23;
    for (const ex of [-19, -4]) {
      if (blink) {
        for (let dx = 0; dx < 5; dx++) setP(cx + ex + dx, cy - 19, C_EYE_1);
      } else {
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = 0; dx < 5; dx++) {
            if ((dx === 0 || dx === 4) && (dy === -2 || dy === 3)) continue;
            let col = C_EYE_1;
            if (dy <= -1 && dx >= 1 && dx <= 3) col = C_EYE_2;
            else if (dy === 3 || dx === 4) col = C_EYE_0;
            setP(cx + ex + dx, cy - 19 + dy, col);
          }
        }
      }
    }
    // Cheekplate brass rivets & crisp helmet dome specular sheen
    rivet(cx + 15, cy - 16);
    for (let k = 0; k < 10; k++) {
      const sx = cx - 22 + k * 0.9, sy = cy - 34 - Math.sin(k * 0.25) * 6;
      setP(sx, sy, C_WH); setP(sx + 1, sy, R_STEEL[6]); setP(sx, sy + 1, R_STEEL[6]);
    }
    flush(C_OUT, 0.72);

    // Front swinging shoulder pauldron & marching gauntlet
    const armSwing = -step * 7.2;
    ellipsoid(cx + 17, cy + 4, 14.0, 12.2, R_STEEL, true);
    for (let dx = -11; dx <= 11; dx++) {
      const arc = (dx * dx) / 70;
      setP(cx + 17 + dx, cy + 11 - arc, pick(R_BRASS, clamp(0.5 - dx * 0.03, 0, 1), cx + 17 + dx, cy + 11));
      setP(cx + 17 + dx, cy + 12 - arc, R_BRASS[1]);
    }
    rivet(cx + 12, cy + 3);
    capsule(cx + 19, cy + 10, cx + 20 + armSwing, cy + 27, 7.6, R_STEEL);
    ellipsoid(cx + 20 + armSwing, cy + 30, 9.2, 8.2, R_BRASS, true);
    flush(C_OUT, 0.72);

    // Metallic sparkle on rotating wind-up key
    const sp = (f + 6) % 24;
    if (sp < 8) sparkle(cx + 54, cy - 19, [1, 2, 4, 5, 4, 3, 1, 0][sp]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_clockwork_knight_hi;
},
function(){
const equip_bronze_sword_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.2) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }

  const R_BRONZE = ["#381512", "#592316", "#82381c", "#ad5326", "#d47638", "#ed9e54", "#f9c97a", "#fff0be", "#ffffff"].map(hex);
  const R_BRASS = ["#2e1912", "#4f2d1a", "#784822", "#a66c2f", "#cf9a44", "#f0cb6c", "#fff0a8"].map(hex);
  const R_GRIP = ["#24110e", "#3d1e16", "#5c3020", "#82492f", "#ab6842", "#d48f63"].map(hex);
  const C_OUT = hex("#241114");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge = C_OUT) {
    if (bx1 < bx0) return;
    const x0 = bx0 > 4 ? bx0 - 1 : 3;
    const x1 = bx1 < DIM - 5 ? bx1 + 1 : DIM - 4;
    const y0 = by0 > 4 ? by0 - 1 : 3;
    const y1 = by1 < DIM - 5 ? by1 + 1 : DIM - 4;
    for (let y = y0; y <= y1; y++) {
      const r = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * DIM + bx0, y * DIM + bx1 + 1);
    bx0 = by0 = DIM; bx1 = by1 = 0;
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_BRONZE[6] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); bx0 = by0 = DIM; bx1 = by1 = 0;

    const bobX = Math.round(Math.cos(ph) * 1.4);
    const bobY = Math.round(Math.sin(ph) * 3.6);
    const cx = 82 + bobX, cy = 82 + bobY;
    const ux = 0.70710678, uy = -0.70710678;
    const nx = -0.70710678, ny = -0.70710678;
    const sheenPos = f < 30 ? -24 + (f / 30) * 116 : -60;

    // 1. Ornate bronze pommel with embossed center medallion
    const px0 = cx + ux * -62, py0 = cy + uy * -62;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 136) continue;
        const d = Math.sqrt(d2);
        const z = Math.sqrt(Math.max(0, 1 - d2 / 136));
        let l = 0.22 + 0.56 * z - 0.36 * (dx / 12) - 0.44 * (dy / 12);
        if (d < 6.4) l = d < 4.5 ? 0.55 - 0.08 * dx - 0.1 * dy : 0.15;
        setP(px0 + dx, py0 + dy, pick(d < 5.0 ? R_BRONZE : R_BRASS, clamp(l, 0, 1), px0 + dx, py0 + dy));
      }
    }
    flush();

    // 2. Waisted leather-wrapped grip with diagonal cord bindings
    for (let s = -54; s <= -22; s += 0.68) {
      const t = (s + 54) / 32;
      const hw = 7.6 + Math.sin(t * Math.PI) * 1.1;
      for (let w = -hw; w <= hw; w += 0.68) {
        const u = w / hw;
        const wrap = Math.sin((s + w * 0.45) * 0.68);
        let l = 0.34 + 0.36 * Math.sqrt(Math.max(0, 1 - u * u)) + 0.22 * u;
        if (wrap < -0.58) l -= 0.28;
        else if (wrap > 0.62) l += 0.12;
        l += (hash(Math.round(s * 2), Math.round(w * 2)) - 0.5) * 0.07;
        setP(cx + ux * s + nx * w, cy + uy * s + ny * w, pick(R_GRIP, clamp(l, 0, 1), cx + s, cy + w));
      }
    }
    // Center bronze grip ring spacer
    for (let s = -40; s <= -36; s += 0.5) {
      for (let w = -9.2; w <= 9.2; w += 0.5) {
        const u = w / 9.2;
        setP(cx + ux * s + nx * w, cy + uy * s + ny * w, pick(R_BRASS, clamp(0.45 + 0.42 * u, 0, 1), s, w));
      }
    }
    flush();

    // 3. Broad warm bronze blade with bevels, fuller, etching & moving sheen
    for (let s = -18; s <= 83; s += 0.66) {
      const t = (s + 18) / 101;
      let hw;
      if (t < 0.68) hw = 13.4 - t * 1.4;
      else hw = 12.45 * (1 - (t - 0.68) / 0.32);
      if (hw < 0.6) continue;
      for (let w = -hw; w <= hw; w += 0.66) {
        const v = w / hw; // +1 = upper-left sunlit edge, -1 = lower-right shadow edge
        let l;
        if (Math.abs(v) > 0.72) {
          l = v > 0 ? 0.88 - (1 - v) * 0.45 : 0.18 + (1 + v) * 0.25;
        } else if (v >= 0) {
          l = 0.5 + v * 0.34;
        } else {
          l = 0.38 + v * 0.26;
        }
        // Dark central fuller channel with sharp inner specular lip
        if (t < 0.68 && Math.abs(v) < 0.18) {
          l = Math.abs(v) < 0.1 ? 0.14 : (v > 0 ? 0.28 : 0.72);
        }
        // Subtle fine hammered/brushed metallurgy texture along blade length
        l += (hash(Math.round(w * 0.8), Math.round(s * 0.25)) - 0.5) * 0.032;
        // Shadow tuck near crossguard ricasso
        if (s < -11) l -= ((-11 - s) / 7) * 0.3;
        // Razor bevel highlight along upper edge
        if (t >= 0.68 && Math.abs(v) < 0.09) l = v >= 0 ? 0.92 : 0.22;
        // Smooth white sheen gliding diagonally along blade edge
        const dS = Math.abs(s - sheenPos - w * 0.62);
        if (dS < 6.0 && v > -0.25) l += (1 - dS / 6.0) * 0.42;
        if (dS < 2.8 && v > 0.15) l = 1.0;

        setP(cx + ux * s + nx * w, cy + uy * s + ny * w, pick(R_BRONZE, clamp(l, 0, 1), s, w, 0.16));
      }
    }
    flush();

    // 4. Sculpted flared bronze crossguard with end quillon finials & boss
    for (let w = -27.5; w <= 27.5; w += 0.68) {
      const aw = Math.abs(w);
      const halfT = aw > 21.5 ? 6.8 : aw < 7.5 ? 7.6 : 5.4;
      const curve = (w * w) / 115;
      for (let ds = -halfT; ds <= halfT; ds += 0.68) {
        const s = -19.2 + ds + curve;
        let l = 0.44 + (ds / halfT) * 0.32 + (w / 27.5) * 0.28;
        if (Math.abs(ds) < 1.2 && aw > 6 && aw < 21) l -= 0.18;
        // Raised central diamond medallion boss
        if (aw < 6.0 && Math.abs(ds) < 4.5) {
          l = 0.42 + (1 - (aw + Math.abs(ds)) / 10.5) * 0.52 + (w > 0 ? 0.1 : -0.1);
        }
        setP(cx + ux * s + nx * w, cy + uy * s + ny * w, pick(R_BRASS, clamp(l, 0, 1), s, w));
      }
    }
    // End finial rivets
    for (const sgn of [-1, 1]) {
      const fx = cx + ux * -12.6 + nx * (24.5 * sgn);
      const fy = cy + uy * -12.6 + ny * (24.5 * sgn);
      setP(fx, fy, sgn > 0 ? R_BRONZE[7] : R_BRONZE[5]);
      setP(fx + 1, fy, R_BRASS[4]);
    }
    flush();

    // 5. Crisp gleaming star-flash at blade tip
    if (f >= 23 && f < 34) {
      const sz = [1, 3, 5, 7, 9, 7, 5, 4, 2, 1, 0][f - 23];
      sparkle(cx + ux * 74, cy + uy * 74, sz);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_bronze_sword_hi;
},
function(){
const equip_steel_dagger_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.18) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }

  const R_STEEL = ["#1a2233", "#2d3b54", "#455878", "#657c9e", "#8ca4c4", "#b8cde6", "#e0edfc", "#ffffff"].map(hex);
  const R_GRIP = ["#151221", "#241f36", "#38324f", "#504a6b", "#6e688a", "#938db0"].map(hex);
  const R_SILVER = ["#3d465c", "#5e6a82", "#8795ad", "#b4c2d6", "#dee9f7", "#ffffff"].map(hex);
  const C_OUT = hex("#161321");
  const C_CYAN = hex("#a8eeff");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge = C_OUT) {
    if (bx1 < bx0) return;
    const x0 = bx0 > 4 ? bx0 - 1 : 3;
    const x1 = bx1 < DIM - 5 ? bx1 + 1 : DIM - 4;
    const y0 = by0 > 4 ? by0 - 1 : 3;
    const y1 = by1 < DIM - 5 ? by1 + 1 : DIM - 4;
    for (let y = y0; y <= y1; y++) {
      const r = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * DIM + bx0, y * DIM + bx1 + 1);
    bx0 = by0 = DIM; bx1 = by1 = 0;
  }

  function star(cx, cy, r, diag) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.65 ? C_CYAN : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
    if (diag) {
      const dr = Math.max(2, Math.floor(r * 0.55));
      for (let k = 1; k <= dr; k++) {
        const c = k === dr ? R_STEEL[5] : C_WH;
        put(ix - k, iy - k, c); put(ix + k, iy - k, c); put(ix - k, iy + k, c); put(ix + k, iy + k, c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); bx0 = by0 = DIM; bx1 = by1 = 0;

    const bob = Math.round(Math.sin(ph) * 3.4);
    const cx = 82, cy = 82 + bob;
    const ux = 0.70710678, uy = -0.70710678;
    const nx = -0.70710678, ny = -0.70710678;
    const sheen = f >= 16 && f < 34 ? -16 + ((f - 16) / 18) * 96 : -60;

    // 1. Round polished steel pommel orb
    const pmx = cx + ux * -66, pmy = cy + uy * -66;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 158) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2 / 158));
        let l = 0.14 + 0.64 * z - 0.34 * (dx / 13) - 0.44 * (dy / 13);
        if (dx > 3 && dy > 3 && d2 > 96) l += 0.14;
        setP(pmx + dx, pmy + dy, pick(R_STEEL, clamp(l, 0, 1), pmx + dx, pmy + dy, 0.16));
      }
    }
    flush();

    // 2. Ribbed black leather grip with silver wire collars
    for (let s = -55; s <= -22; s += 0.68) {
      const ridge = Math.sin((s + 55) * 0.78);
      const hw = 9.2 + (ridge > 0.35 ? 0.85 : 0);
      for (let w = -hw; w <= hw; w += 0.68) {
        const u = w / hw;
        let l = 0.3 + 0.38 * Math.sqrt(Math.max(0, 1 - u * u)) + 0.25 * u;
        if (ridge < -0.52) l -= 0.26;
        l += (hash(Math.round(s * 2), Math.round(w * 2)) - 0.5) * 0.08;
        setP(cx + ux * s + nx * w, cy + uy * s + ny * w, pick(R_GRIP, clamp(l, 0, 1), s, w));
      }
    }
    for (const bs of [-52, -39, -25]) {
      for (let ds = -1.6; ds <= 1.6; ds += 0.5) {
        for (let w = -10.2; w <= 10.2; w += 0.5) {
          const u = w / 10.2;
          const l = clamp(0.45 + 0.44 * u - Math.abs(ds) * 0.08, 0, 1);
          setP(cx + ux * (bs + ds) + nx * w, cy + uy * (bs + ds) + ny * w, pick(R_SILVER, l, bs + ds, w));
        }
      }
    }
    flush();

    // 3. Sharp double-edged diamond-section steel blade
    for (let s = -18; s <= 81; s += 0.66) {
      const t = (s + 18) / 99;
      const hw = t < 0.12 ? 16.5 - t * 4.5 : 15.96 * Math.pow(1 - (t - 0.12) / 0.88, 0.85);
      if (hw < 0.6) continue;
      for (let w = -hw; w <= hw; w += 0.66) {
        const v = w / hw;
        // Crisp diamond facet contrast separating bright upper bevel and cool slate lower bevel
        let l;
        if (v >= 0) {
          l = 0.58 + v * 0.36;
          if (v > 0.78) l = 0.94;
        } else {
          l = 0.34 + v * 0.24;
          if (v < -0.78) l = 0.12;
        }
        // Subtle brushed forged pattern along bevels
        const grain = Math.sin(s * 0.22 - Math.abs(v) * 6.5) * 0.035;
        l += grain;
        // Crisp center ridge divider line
        if (Math.abs(v) < 0.065 && t < 0.84) l = v >= 0 ? 0.98 : 0.08;
        // Dark ricasso recess near guard
        if (s < -13) l -= ((-13 - s) / 5) * 0.25;
        // Traveling sharp mirror sheen
        const dS = Math.abs(s - sheen - w * 0.7);
        if (dS < 5.6) l += (1 - dS / 5.6) * (v >= 0 ? 0.45 : 0.35);
        if (dS < 2.2 && v > -0.22) l = 1.0;

        setP(cx + ux * s + nx * w, cy + uy * s + ny * w, pick(R_STEEL, clamp(l, 0, 1), s, w, 0.14));
      }
    }
    flush();

    // 4. Forward-swept sculpted steel crossguard
    for (let w = -28.5; w <= 28.5; w += 0.68) {
      const aw = Math.abs(w);
      const halfT = aw > 22 ? 6.0 : aw < 7.5 ? 7.4 : 5.0;
      const sweep = (w * w) / 68;
      for (let ds = -halfT; ds <= halfT; ds += 0.68) {
        const s = -19.2 + ds + sweep;
        let l = 0.4 + (ds / halfT) * 0.32 + (w / 28.5) * 0.28;
        if (aw < 6.0 && Math.abs(ds) < 4.2) l = 0.45 + (1 - aw / 6.0) * 0.36 + (ds > 0 ? 0.14 : -0.1);
        setP(cx + ux * s + nx * w, cy + uy * s + ny * w, pick(R_STEEL, clamp(l, 0, 1), s, w));
      }
    }
    flush();

    // 5. Crisp gleaming flash-stars on blade tip & upper bevel edge
    const tk = f % 24;
    if (tk < 11) {
      const sz = [1, 3, 6, 10, 12, 9, 6, 4, 2, 1, 0][tk];
      star(cx + ux * 74, cy + uy * 74, sz, sz >= 7);
    }
    const tk2 = (f + 12) % 48;
    if (tk2 < 8) {
      star(cx + ux * 24 + nx * 11, cy + uy * 24 + ny * 11, [1, 2, 4, 5, 4, 2, 1, 0][tk2], false);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_steel_dagger_hi;
},
function(){
const equip_oak_staff_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.22) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_OAK = ["#24120c", "#3b1f13", "#59301b", "#7a4425", "#9c5c32", "#bd7946", "#d99d66", "#ecc291"].map(hex);
  const R_IRON = ["#1e2533", "#323e52", "#4c5c75", "#6e819c", "#9ab0c9", "#d4e2f5"].map(hex);
  const R_STRAP = ["#211411", "#3d251b", "#5e3a28", "#855638", "#b07b52"].map(hex);
  const R_LEAF = ["#183615", "#295922", "#42852e", "#68b03e", "#98d95b", "#ccf288"].map(hex);
  const R_GEM = ["#0b1c54", "#12348c", "#1b56c4", "#2e84eb", "#5eb8ff", "#a6e4ff", "#def7ff", "#ffffff"].map(hex);
  const C_OUT_W = hex("#211216");
  const C_OUT_G = hex("#101b42");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge = C_OUT_W, shadowMul = 0) {
    if (bx1 < bx0) return;
    const x0 = bx0 > 4 ? bx0 - 2 : 3;
    const x1 = bx1 < DIM - 5 ? bx1 + 2 : DIM - 4;
    const y0 = by0 > 4 ? by0 - 2 : 3;
    const y1 = by1 < DIM - 5 ? by1 + 2 : DIM - 4;
    for (let y = y0; y <= y1; y++) {
      const r = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
        else if (shadowMul && (tmp[i - DIM * 2] || tmp[i - DIM * 2 - 2])) {
          const c = buf[i];
          if (c) {
            const cr = c & 255, cg = (c >> 8) & 255, cb = (c >> 16) & 255;
            buf[i] = (0xff000000 | ((cb * shadowMul) | 0) << 16 | ((cg * shadowMul) | 0) << 8 | ((cr * shadowMul) | 0)) >>> 0;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * DIM + bx0, y * DIM + bx1 + 1);
    bx0 = by0 = DIM; bx1 = by1 = 0;
  }

  function woodTube(x0, y0, x1, y1, r0, r1, ramp, bark) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const steps = Math.max(4, Math.ceil(len * 0.95));
    const nx = -dy / len, ny = dx / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      const r = r0 + (r1 - r0) * t;
      for (let s = -Math.ceil(r); s <= Math.ceil(r); s += 0.72) {
        const u = s / r;
        if (Math.abs(u) > 1) continue;
        const z = Math.sqrt(1 - u * u);
        let l = 0.16 + 0.62 * z - 0.38 * u;
        if (bark) {
          const g = Math.sin(t * 26 + u * 4.4 + noise(cx * 0.12, cy * 0.12) * 3.5);
          if (g < -0.52) l -= 0.2;
          else if (g > 0.68) l += 0.12;
          l += (noise(cx * 0.35, cy * 0.35) - 0.5) * 0.12;
        }
        setP(cx + nx * s, cy + ny * s, pick(ramp, clamp(l, 0, 1), cx + nx * s, cy + ny * s, 0.22));
      }
    }
  }

  function drawOrb(cx, cy, r, pulse) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2) / r;
        const u = dx / r, v = dy / r;
        const ang = Math.atan2(v, u);
        const facet = Math.sin(ang * 3 + 0.45) * 0.11 + Math.cos(ang * 6) * 0.04;
        let core = 1 - d + pulse * 0.26 + facet;
        if (u > 0.4 && v > 0.32 && d > 0.62) core -= 0.26;
        // Internal crisp luminous caustic bounce on lower-right
        if (u > 0.05 && u < 0.52 && v > 0.2 && v < 0.62 && d > 0.48 && d < 0.78) core += 0.28;
        let col = pick(R_GEM, clamp(core, 0, 1), cx + dx, cy + dy, 0.16);
        // Glossy crescent specular reflection upper-left
        if (Math.hypot(u + 0.38, v + 0.38) < 0.22) col = C_WH;
        else if (Math.hypot(u + 0.12, v + 0.56) < 0.11) col = R_GEM[6];
        setP(cx + dx, cy + dy, col);
      }
    }
    flush(C_OUT_G);
  }

  function mote(cx, cy, r, bright) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    put(ix, iy, bright ? C_WH : R_GEM[5]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? R_GEM[4] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); bx0 = by0 = DIM; bx1 = by1 = 0;

    const bob = Math.round(Math.sin(ph) * 3.0);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    const bx = 26, by = 138 + bob;
    const mx = 100, my = 66 + bob;

    // 1. Iron bottom ferrule cap
    woodTube(bx - 2, by + 2, bx + 11, by - 11, 7.6, 8.6, R_IRON, false);
    flush();

    // 2. Gnarled oak staff shaft with organic bark curvature & wood knot
    woodTube(bx + 8, by - 8, 63, 102 + bob, 8.0, 7.2, R_OAK, true);
    woodTube(63, 102 + bob, 93, 72 + bob, 7.2, 8.6, R_OAK, true);
    // Knot bump on mid-shaft
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 29) {
          const ring = Math.sin(Math.hypot(dx, dy) * 1.4);
          setP(65 + dx, 95 + bob + dy, pick(R_OAK, clamp(0.45 - dx * 0.06 - dy * 0.06 + ring * 0.12, 0, 1), dx, dy));
        }
      }
    }
    // Back cradling wooden fork arm
    woodTube(mx - 9, my + 4, mx + 5, my - 30, 8.0, 5.4, R_OAK, true);
    woodTube(mx + 5, my - 30, mx + 29, my - 33, 5.4, 3.6, R_OAK, true);
    flush();

    // 3. Cute veined oak leaf sprouting from shaft knot
    const lx = 57, ly = 89 + bob;
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const fx = lx - t * 17, fy = ly - t * 12 - Math.sin(t * Math.PI) * 3.8;
      const w = Math.sin(t * Math.PI) * 6.5;
      for (let s = -Math.ceil(w); s <= Math.ceil(w); s += 0.5) {
        let l = s > 0 ? 0.62 - t * 0.12 : 0.25 + t * 0.18;
        if (Math.abs(s) < 0.7) l = 0.78;
        else if (Math.abs(Math.sin(t * 14 + Math.abs(s) * 0.4)) < 0.2) l -= 0.15;
        setP(fx + s * 0.5, fy - s * 0.82, pick(R_LEAF, clamp(l, 0, 1), fx, fy));
      }
    }
    flush(hex("#182e14"));

    // 4. Stitched leather wrap right under cradle fork
    woodTube(mx - 14, my + 14, mx - 5, my + 5, 9.8, 9.8, R_STRAP, false);
    for (let k = -3; k <= 3; k++) {
      const sx = mx - 9.5 + k * 1.4, sy = my + 9.5 - k * 1.4;
      setP(sx - 3, sy - 3, R_STRAP[4]);
      setP(sx + 3, sy + 3, R_STRAP[0]);
    }
    flush();

    // 5. Luminous blue faceted arcane stone nestled inside fork
    const gx = mx + 18, gy = my - 18;
    drawOrb(gx, gy, 18.5, pulse);

    // 6. Front curved oak claw prong cradling lower right of stone
    woodTube(mx - 2, my + 7, mx + 22, my + 7, 7.0, 5.8, R_OAK, true);
    woodTube(mx + 22, my + 7, mx + 36, my - 10, 5.8, 3.8, R_OAK, true);
    flush(C_OUT_W, 0.72);

    // Crisp pixel halo dots around pulsing gem
    if (pulse > 0.32) {
      for (let a = 0; a < 10; a++) {
        const ang = (a / 10) * Math.PI * 2 + ph;
        const r = 24.5 + pulse * 3.8;
        const px = Math.round(gx + Math.cos(ang) * r), py = Math.round(gy + Math.sin(ang) * r);
        if (px > 4 && py > 4 && px < DIM - 5 && py < DIM - 5 && !buf[py * DIM + px]) {
          buf[py * DIM + px] = pulse > 0.68 ? R_GEM[5] : R_GEM[4];
        }
      }
    }

    // Drifting luminous magic motes
    const motes = [
      { off: 0, dx: -24, dy: -14, rise: 24 },
      { off: 16, dx: 22, dy: 9, rise: 28 },
      { off: 32, dx: 5, dy: -26, rise: 18 }
    ];
    for (const m of motes) {
      const t = ((f + m.off) % 48) / 48;
      if (t < 0.85) {
        const u = t / 0.85;
        const x = gx + m.dx + Math.sin(u * Math.PI * 2) * 4.5;
        const y = gy + m.dy - u * m.rise;
        if (y > 8 && x > 8 && x < DIM - 8) mote(x, y, u > 0.22 && u < 0.62 ? 3 : 1, u > 0.3 && u < 0.55);
      }
    }

    // Crisp periodic sparkle on crystal upper-left facet
    const sp = (f + 4) % 24;
    if (sp < 8) mote(gx - 7, gy - 7, [1, 2, 4, 5, 4, 2, 1, 0][sp], true);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_oak_staff_hi;
},
function(){
const equip_round_shield_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.2) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_IRON = ["#1a2233", "#2b374f", "#42526e", "#5e7191", "#8297b5", "#acc0db", "#dbe7f7", "#ffffff"].map(hex);
  const R_OAK = ["#29130f", "#452216", "#66341e", "#8a4a27", "#ad6334", "#ce8248", "#e8a86b", "#f7cc94"].map(hex);
  const R_BRASS = ["#3b200d", "#663a17", "#995c21", "#c9852f", "#edb44a", "#ffe082"].map(hex);
  const C_OUT = hex("#1d141f");
  const C_SEAM = hex("#30150e");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
  }
  function flush(edge = C_OUT) {
    for (let y = 3; y < DIM - 3; y++) {
      const r = y * DIM;
      for (let x = 3; x < DIM - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_IRON[5] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  const baseBuf = new Uint32Array(DIM * DIM);
  const rivetPos = [];
  (() => {
    const cx = 79, cy = 82, rx = 56, ry = 60, rimX = 44.5, rimY = 48.0;
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const u = dx / rx, v = dy / ry;
        if (u * u + v * v <= 1) {
          setP(cx + 8 + dx, cy + 5.5 + dy, pick(R_IRON, u + v > 0.25 ? 0.14 : 0.34, dx, dy));
        }
      }
    }
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const u = dx / rx, v = dy / ry;
        const dOut = u * u + v * v;
        if (dOut > 1) continue;
        const iu = dx / rimX, iv = dy / rimY;
        const dIn = iu * iu + iv * iv;
        if (dIn >= 1) {
          const bandT = (Math.sqrt(dOut) - 0.79) / 0.21;
          const z = Math.sqrt(Math.max(0, 1 - (bandT * 2 - 1) ** 2));
          let l = 0.18 + 0.45 * z - 0.32 * u - 0.38 * v;
          l += (noise(dx * 0.32, dy * 0.32) - 0.5) * 0.12;
          if (dIn < 1.12 && u + v > 0.28) l += 0.28;
          if (dIn < 1.12 && u + v < -0.28) l -= 0.22;
          setP(cx + dx, cy + dy, pick(R_IRON, clamp(l, 0, 1), dx, dy, 0.2));
        } else {
          const plankW = 18.0, pxOff = dx + 45.0;
          const pIdx = Math.floor(pxOff / plankW);
          const local = pxOff - pIdx * plankW;
          const isSeam = local < 1.8 || local > plankW - 0.6;
          const bevel = local < 3.6 ? -0.1 : local > plankW - 2.6 ? 0.1 : 0;
          const z = Math.sqrt(Math.max(0, 1 - dIn * 0.42));
          let l = 0.22 + 0.48 * z - 0.26 * u - 0.28 * v + bevel;
          l += ((pIdx % 3) - 1) * 0.06;
          const gWave = Math.sin(dx * 0.58 + Math.sin(dy * 0.11 + pIdx * 2.2) * 2.4 + noise(dx * 0.15, dy * 0.08) * 3.0);
          if (gWave < -0.58) l -= 0.14;
          else if (gWave > 0.68) l += 0.1;
          const knotD1 = Math.hypot((dx + 25) * 1.1, (dy - 14) * 0.6);
          const knotD2 = Math.hypot((dx - 26) * 1.1, (dy + 19) * 0.65);
          if (knotD1 < 5.5) l -= Math.cos(knotD1 * 1.1) * 0.14;
          if (knotD2 < 5.0) l -= Math.cos(knotD2 * 1.1) * 0.13;
          if (dIn > 0.78 && u + v < 0.28) l -= (dIn - 0.78) * 1.25;
          let col = isSeam && Math.abs(dx) < 38 ? C_SEAM : pick(R_OAK, clamp(l, 0, 1), dx, dy, 0.22);
          if (Math.abs(dy) <= 3.5 && Math.abs(dx) > 20 && Math.abs(dx) < 44) {
            const sl = clamp(0.46 - (dx / 44) * 0.24 - (dy / 3.5) * 0.25, 0, 1);
            col = Math.abs(dy) >= 3 ? C_OUT : pick(R_IRON, sl, dx, dy, 0.18);
          }
          setP(cx + dx, cy + dy, col);
        }
      }
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.39;
      const rvx = cx + Math.cos(a) * 50.2, rvy = cy + Math.sin(a) * 53.8;
      rivetPos.push([rvx, rvy]);
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 14.5) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2 / 14.5));
        setP(rvx + dx, rvy + dy, pick(R_IRON, clamp(0.18 + 0.68 * z - 0.36 * (dx / 4) - 0.42 * (dy / 4), 0, 1), rvx + dx, rvy + dy, 0.16));
      }
    }
    for (let dy = -22; dy <= 22; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 462) continue;
        if (d2 > 290) {
          let col = pick(R_BRASS, clamp(0.45 - 0.36 * (dx / 21) - 0.42 * (dy / 21), 0, 1), dx, dy, 0.18);
          if (d2 < 324) col = R_BRASS[0];
          setP(cx + dx, cy + dy, col);
        } else {
          const z = Math.sqrt(Math.max(0, 1 - d2 / 290));
          let l = 0.15 + 0.68 * z - 0.38 * (dx / 17) - 0.46 * (dy / 17);
          if (dx > 5 && dy > 5 && d2 > 180) l += 0.18;
          setP(cx + dx, cy + dy, pick(R_IRON, clamp(l, 0, 1), dx, dy, 0.16));
        }
      }
    }
    for (const [bx, by] of [[-13, -13], [13, -13], [-13, 13], [13, 13]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.2) setP(cx + bx + dx, cy + by + dy, dx < 0 && dy < 0 ? R_BRASS[5] : dx > 0 && dy > 0 ? R_BRASS[0] : R_BRASS[3]);
      }
    }
    flush();
    baseBuf.set(buf);
  })();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const bob = Math.round(Math.sin(ph * 2) * 3.6);
    const shift = Math.round(Math.cos(ph) * 2.2);
    for (let y = 16; y < 150; y++) {
      const ty = y + bob;
      if (ty < 4 || ty >= DIM - 4) continue;
      const sr = y * DIM, dr = ty * DIM;
      for (let x = 18; x < 148; x++) {
        const c = baseBuf[sr + x];
        if (c) buf[dr + x + shift] = c;
      }
    }

    const rIdx = Math.floor(f / 6) % rivetPos.length;
    const sub = f % 6;
    if (sub < 5) sparkle(rivetPos[rIdx][0] + shift, rivetPos[rIdx][1] + bob, [1, 4, 6, 3, 1][sub]);
    const bossT = (f + 16) % 24;
    if (bossT < 8) sparkle(74 + shift, 77 + bob, [1, 3, 5, 7, 5, 3, 1, 0][bossT]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_round_shield_hi;
},
function(){
const equip_iron_axe_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.2) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_WOOD = ["#26120d", "#422115", "#66341e", "#8c4e2a", "#b56d3b", "#d69458", "#efc089"].map(hex);
  const R_LEATHER = ["#1f1112", "#38201d", "#57342b", "#784b3a", "#9c6b52"].map(hex);
  const R_IRON = ["#1b2230", "#2d384d", "#43526b", "#5f718f", "#8396b5", "#adc0db", "#dae6f7", "#ffffff"].map(hex);
  const C_OUT = hex("#1b131c");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge = C_OUT) {
    if (bx1 < bx0) return;
    const x0 = bx0 > 4 ? bx0 - 1 : 3;
    const x1 = bx1 < DIM - 5 ? bx1 + 1 : DIM - 4;
    const y0 = by0 > 4 ? by0 - 1 : 3;
    const y1 = by1 < DIM - 5 ? by1 + 1 : DIM - 4;
    for (let y = y0; y <= y1; y++) {
      const r = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * DIM + bx0, y * DIM + bx1 + 1);
    bx0 = by0 = DIM; bx1 = by1 = 0;
  }
  function rot(x, y, cx, cy, ca, sa) {
    const dx = x - cx, dy = y - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_IRON[5] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); bx0 = by0 = DIM; bx1 = by1 = 0;

    const pivotX = 58, pivotY = 106;
    const baseAng = -0.68 + Math.sin(ph) * 0.055;
    const ca = Math.cos(baseAng), sa = Math.sin(baseAng);
    const bob = Math.round(Math.sin(ph * 2) * 2.4);
    const sheenT = f < 28 ? (f / 28) * 1.4 - 0.2 : -1;

    // 1. Curved hickory wood handle with stitched leather grip & iron butt cap
    for (let s = -48; s <= 68; s += 0.72) {
      const curve = Math.sin(((s + 48) / 116) * Math.PI * 1.1) * 4.4 - (s < -28 ? (-28 - s) * 0.16 : 0);
      const hw = s < -31 ? 7.8 : s > 44 ? 8.2 : 6.8;
      for (let w = -hw; w <= hw; w += 0.72) {
        const u = w / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let l = 0.18 + 0.56 * z - 0.34 * u;
        let col;
        if (s <= -43.5) {
          col = pick(R_IRON, clamp(l + 0.05, 0, 1), s, w);
        } else if (s > -36 && s < -7) {
          const wrap = Math.sin((s + 36) * 0.72 + w * 0.2);
          if (wrap < -0.5) l -= 0.25;
          else if (wrap > 0.65) l += 0.12;
          l += (hash(Math.round(s * 2), Math.round(w * 2)) - 0.5) * 0.08;
          col = pick(R_LEATHER, clamp(l, 0, 1), s, w);
        } else {
          const grain = Math.sin(s * 0.32 + u * 2.8 + noise(s * 0.1, w * 0.2) * 2.5);
          if (grain < -0.58) l -= 0.18;
          else if (grain > 0.7) l += 0.1;
          col = pick(R_WOOD, clamp(l, 0, 1), s, w, 0.22);
        }
        const [rx, ry] = rot(pivotX + s, pivotY + curve + w, pivotX, pivotY, ca, sa);
        setP(rx, ry + bob, col);
      }
    }
    flush();

    // 2. Heavy bearded forged iron axe head + socket collar + rear hammer poll
    for (let s = 26; s <= 64; s += 0.7) {
      for (let w = -27; w <= 56; w += 0.7) {
        const inSocket = s >= 36.5 && s <= 55.5 && w >= -14.5 && w <= 11.5;
        const inButt = s >= 39.0 && s <= 53.0 && w >= -23.0 && w < -14.5;
        let inBlade = false, edgeDist = 0;
        if (w >= 5.0 && w <= 56.5) {
          const t = (w - 5.0) / 51.5;
          const sLo = 36.5 - Math.pow(t, 1.32) * 32.5 + (t > 0.72 ? (t - 0.72) * 6.0 : 0);
          const sHi = 54.5 + Math.pow(t, 1.2) * 18.8;
          const sMid = 45.5 - t * 6.2;
          const arcSpan = (sHi - sLo) * 0.5;
          const arcCurve = Math.abs(s - sMid) / (arcSpan || 1);
          const maxW = 56.2 - arcCurve * arcCurve * 11.8;
          if (s >= sLo && s <= sHi && w <= maxW) {
            inBlade = true;
            edgeDist = (maxW - w) / 14.0;
          }
        }
        if (!inSocket && !inButt && !inBlade) continue;

        let l = 0.42;
        if (inSocket && !inBlade) {
          const u = (s - 36.5) / 19.0;
          l = 0.22 + u * 0.46 + (w < -8 ? -0.14 : 0);
          l += (noise(s * 0.45, w * 0.45) - 0.5) * 0.1;
        } else if (inButt) {
          l = s > 47 ? 0.36 : 0.2;
          if (w < -19) l -= 0.14;
        } else if (inBlade) {
          if (edgeDist < 0.18) l = 0.94;
          else if (edgeDist < 0.42) l = 0.76 - (edgeDist - 0.18) * 0.6;
          else if (edgeDist < 0.68) l = 0.56 - (edgeDist - 0.42) * 0.5;
          else {
            l = 0.28 + ((s - 20) / 48) * 0.34;
            const nCheek = noise(s * 0.24, w * 0.24);
            if (nCheek > 0.72 && edgeDist > 0.85) l -= 0.14;
            else if (nCheek < 0.26 && edgeDist > 0.85) l += 0.08;
            l += (hash(Math.round(s), Math.round(w)) - 0.5) * 0.05;
          }
          // Animated metallic gleam sweeping across honed steel crescent
          if (edgeDist < 0.58 && sheenT >= 0) {
            const pNorm = (s - 10) / 56;
            const dS = Math.abs(pNorm - sheenT);
            if (dS < 0.15) l += (1 - dS / 0.15) * 0.42;
            if (dS < 0.06) l = 1.0;
          }
        }
        const [rx, ry] = rot(pivotX + s, pivotY + w, pivotX, pivotY, ca, sa);
        setP(rx, ry + bob, pick(R_IRON, clamp(l, 0, 1), s, w, 0.16));
      }
    }
    // Iron wedge rivets pinning head to hickory shaft
    for (const rs of [42, 49.5]) {
      const [rx, ry] = rot(pivotX + rs, pivotY - 2.4, pivotX, pivotY, ca, sa);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        setP(rx + dx, ry + bob + dy, dx <= 0 && dy <= 0 ? R_IRON[6] : R_IRON[2]);
      }
    }
    flush();

    // 3. Crisp gleam flash along blade edge
    const sp = (f + 10) % 24;
    if (sp < 8) {
      const [sx, sy] = rot(pivotX + 30, pivotY + 44, pivotX, pivotY, ca, sa);
      sparkle(sx, sy + bob, [1, 2, 5, 7, 5, 3, 1, 0][sp]);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_iron_axe_hi;
},
function(){
const equip_hunting_bow_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.2) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }

  const R_WOOD = ["#26120c", "#422114", "#6b381e", "#94542a", "#bd753c", "#df9e5d", "#f5c88c"].map(hex);
  const R_GRIP = ["#1a2218", "#2d3d26", "#455c35", "#64804a", "#8ba868"].map(hex);
  const R_HORN = ["#3d3026", "#665240", "#967f64", "#c9b597", "#f0e3ca"].map(hex);
  const R_STRING = ["#6b6257", "#a89d8b", "#ded5c3", "#fffaf0"].map(hex);
  const R_SHAFT = ["#3d2616", "#6e4729", "#a37042", "#d6a46b"].map(hex);
  const R_FEATH = ["#52101a", "#851c27", "#bd2f38", "#e8544f", "#ff8d7a"].map(hex);
  const R_IRON = ["#1e2636", "#35425c", "#586a88", "#889cb8", "#bfd0e6", "#ebf3fc", "#ffffff"].map(hex);
  const C_OUT = hex("#1f1419");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
  }
  function flush(edge = C_OUT) {
    for (let y = 3; y < DIM - 3; y++) {
      const r = y * DIM;
      for (let x = 3; x < DIM - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }
  function drawLine(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      for (let dy = -w; dy <= w; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.2) setP(x + dx, y + dy, col);
      }
    }
  }
  function woodBlob(cx, cy, r, ramp, wrapStripe) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const z = Math.sqrt(1 - d2 / (r * r));
        let l = 0.22 + 0.56 * z - 0.34 * (dx / r) - 0.38 * (dy / r);
        if (wrapStripe) l -= 0.24;
        setP(cx + dx, cy + dy, pick(ramp, clamp(l, 0, 1), cx + dx, cy + dy, 0.2));
      }
    }
  }
  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_IRON[4] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); tmp.fill(0);

    let pull = 0;
    if (f < 22) pull = Math.sin((f / 22) * Math.PI * 0.5);
    else if (f < 32) pull = 1.0;
    else if (f < 36) pull = 1.0 - (f - 32) / 4;
    const flex = pull * 7.2;

    const ux = 0.70710678, uy = -0.70710678;
    const nx = -0.70710678, ny = -0.70710678;
    const cx = 82, cy = 82;

    const tipDist = 69.5 - flex * 1.4;
    const tipBack = -17.5 - flex * 2.5;
    const t1x = cx + ux * tipBack + nx * tipDist, t1y = cy + uy * tipBack + ny * tipDist;
    const t2x = cx + ux * tipBack - nx * tipDist, t2y = cy + uy * tipBack - ny * tipDist;

    const nockS = -17.5 - pull * 24.0;
    const nkX = cx + ux * nockS, nkY = cy + uy * nockS;

    // 1. Braided taut linen bowstring
    drawLine(t1x, t1y, nkX, nkY, R_STRING[1], 1);
    drawLine(t1x + nx * -0.7, t1y + ny * -0.7, nkX + nx * -0.7, nkY + ny * -0.7, R_STRING[3], 0);
    drawLine(t2x, t2y, nkX, nkY, R_STRING[0], 1);
    drawLine(t2x + nx * 0.7, t2y + ny * 0.7, nkX + nx * 0.7, nkY + ny * 0.7, R_STRING[2], 0);
    flush();

    // 2. Graceful recurve wooden bow stave + green suede grip + horn tips
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * 2 - 1;
      const at = Math.abs(t);
      const arc = 1 - Math.pow(at, 1.85);
      const recurve = at > 0.72 ? Math.pow((at - 0.72) / 0.28, 2) * 8.2 : 0;
      const forward = tipBack + arc * (38.0 + flex * 0.85) + recurve;
      const lateral = t * tipDist;
      const bx = cx + ux * forward + nx * lateral;
      const by = cy + uy * forward + ny * lateral;
      const isGrip = at < 0.21;
      const isTip = at > 0.9;
      const r = isGrip ? 9.0 : isTip ? 5.6 : 7.6 - at * 2.2;
      woodBlob(bx, by, r, isTip ? R_HORN : isGrip ? R_GRIP : R_WOOD, isGrip && i % 9 === 0);
    }
    // Horn string-nock collars
    for (const sgn of [-1, 1]) {
      const hx = cx + ux * (tipBack + 3.5) + nx * (sgn * (tipDist - 4.8));
      const hy = cy + uy * (tipBack + 3.5) + ny * (sgn * (tipDist - 4.8));
      woodBlob(hx, hy, 4.4, R_HORN, false);
    }
    flush();

    // 3. Fletched wooden arrow nocked across string pointing top-right
    const aTail = nockS - 11.0;
    const aTip = nockS + 90.0;
    // Striped red & cream feathered fletching with angled barbs
    for (let s = aTail; s <= aTail + 24.5; s += 0.5) {
      const ft = (s - aTail) / 24.5;
      const fw = Math.sin(Math.min(1, ft * 1.15) * Math.PI) * 10.6 + 2.6;
      for (const side of [-1, 1]) {
        for (let w = 2.0; w <= fw; w += 0.55) {
          const barb = Math.sin((s - w * 0.65) * 1.25);
          const stripe = ft > 0.36 && ft < 0.56;
          let col;
          if (stripe) {
            col = pick(R_STRING, clamp(side > 0 ? 0.85 : 0.45 + barb * 0.12, 0, 1), s, w);
          } else {
            let l = side > 0 ? 0.62 - (w / fw) * 0.18 : 0.28 + (1 - w / fw) * 0.16;
            if (barb < -0.58) l -= 0.16;
            col = pick(R_FEATH, clamp(l, 0, 1), s, w);
          }
          setP(cx + ux * s + nx * (w * side), cy + uy * s + ny * (w * side), col);
        }
      }
    }
    // Grained wooden arrow shaft
    for (let s = aTail; s <= aTip - 14.0; s += 0.5) {
      const g = (hash(Math.round(s * 0.5), 7) - 0.5) * 0.1;
      for (let w = -2.2; w <= 2.2; w += 0.55) {
        const l = clamp(0.55 + (w / 2.2) * 0.32 + g, 0, 1);
        setP(cx + ux * s + nx * w, cy + uy * s + ny * w, pick(R_SHAFT, l, s, w));
      }
    }
    // Sharp barbed faceted steel arrowhead
    for (let s = aTip - 22.0; s <= aTip; s += 0.42) {
      const ht = (s - (aTip - 22.0)) / 22.0;
      const hw = ht < 0.26 ? 4.2 + ht * 35.0 : (1 - (ht - 0.26) / 0.74) * 13.3;
      for (let w = -hw; w <= hw; w += 0.42) {
        const v = w / (hw || 1);
        let l = v >= 0 ? 0.65 + v * 0.32 : 0.32 + v * 0.24;
        if (Math.abs(v) < 0.08) l = v >= 0 ? 0.96 : 0.14;
        setP(cx + ux * s + nx * w, cy + uy * s + ny * w, pick(R_IRON, clamp(l, 0, 1), s, w, 0.14));
      }
    }
    flush();

    // 4. Crisp arrowhead gleam at full draw peak
    if (f >= 20 && f <= 32) {
      const sz = [1, 3, 6, 9, 11, 9, 7, 5, 4, 3, 2, 1, 0][f - 20];
      sparkle(cx + ux * (aTip - 2.5), cy + uy * (aTip - 2.5), sz);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_hunting_bow_hi;
}
]);
