window.pixelBatch("8821-16bit",[
function(){
const drink_cold_brew_bottle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const CAP = [hex("#181524"), hex("#2c283e"), hex("#474160"), hex("#6f6a8c"), hex("#9d98ba")];
  const GLASS = [hex("#556380"), hex("#8aa0bf"), hex("#c7dbf0"), hex("#eaf6ff")];
  const COFFEE = [hex("#170a0b"), hex("#2b1210"), hex("#472017"), hex("#6d341c"), hex("#9b5226"), hex("#c97938")];
  const LABEL = [hex("#bdb4aa"), hex("#dad3c9"), hex("#f0ebe3"), hex("#fffdf9")];
  const BEAN = [hex("#2e1612"), hex("#542a1a"), hex("#7c4324")];
  const SPARK = [hex("#a6d8ff"), hex("#eaf7ff"), W];

  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function halfWidth(y) {
    if (y < 14) return 0;
    if (y < 21) return 6.2;
    if (y < 30) {
      const t = (y - 21) / 9;
      const s = t * t * (3 - 2 * t);
      return 6.2 + s * 6.8;
    }
    if (y <= 57) return 13.0;
    if (y <= 60) {
      const t = (y - 57) / 3;
      return 13.0 - t * 2.2;
    }
    return 0;
  }
  function outline(src, dst, edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) dst[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, col) {
    if (r <= 0) return;
    put(cx, cy, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      put(cx - k, cy, c); put(cx + k, cy, c);
      put(cx, cy - k, c); put(cx, cy + k, c);
    }
  }

  function render(f) {
    buf.fill(0); lay.fill(0);
    const cx = 34;
    const phase = f * Math.PI * 2 / 48;
    const tilt = Math.sin(phase) * 1.45;
    const bob = Math.sin(phase * 2) * 0.4;
    const liquidBase = 24.5 + bob;
    const glintY = ((f * 1.6) % 58) + 8;

    target = lay;
    // Bottle silhouette (glass body)
    for (let y = 14; y <= 60; y++) {
      const hw = halfWidth(y);
      if (hw <= 0) continue;
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / hw;
        const rimDist = 1 - Math.abs(u);
        let c = GLASS[1];
        if (u < -0.58) c = GLASS[2];
        if (u > 0.65) c = GLASS[0];
        if (y >= 56) {
          c = u < -0.2 ? GLASS[3] : (u < 0.35 ? GLASS[2] : GLASS[0]);
          if (y === 56 && Math.abs(u) < 0.85) c = GLASS[2];
          if (y === 58 && u > -0.65 && u < 0.25) c = GLASS[3];
        } else if (rimDist < 0.16) {
          c = u < 0 ? GLASS[2] : GLASS[0];
        }
        put(x, y, c);
      }
    }

    // Coffee liquid interior
    for (let y = 20; y <= 55; y++) {
      const hw = halfWidth(y) - 1.5;
      if (hw <= 1) continue;
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / hw;
        const surfY = liquidBase + tilt * u + Math.sin(u * 3.1 + phase * 2) * 0.45;
        if (y < surfY) {
          if (y > surfY - 1.2 && Math.abs(u) < 0.88) put(x, y, GLASS[3]);
          continue;
        }
        const depth = (y - surfY) / 31;
        let idx = 2;
        if (u < -0.55) idx = 4;
        else if (u < -0.25) idx = 3;
        else if (u > 0.55) idx = 0;
        else if (u > 0.25) idx = 1;
        if (depth < 0.08) idx = Math.min(5, idx + 2);
        else if (depth > 0.82 && Math.abs(u) < 0.6) idx = Math.min(4, idx + 1);
        else if (depth > 0.45 && idx > 0 && u > -0.15) idx--;
        // Subtle warm backlit amber core on left-bottom
        if (y >= 49 && y <= 54 && u > -0.68 && u < 0.15) idx = Math.max(idx, u < -0.15 ? 4 : 3);
        // Bottom curved meniscus shadow
        if (y === 55 && Math.abs(u) < 0.8) idx = Math.max(idx, 3);
        if (y >= 53 && y <= 54 && u > -0.35 && u < 0.15) idx = 5;
        // Thin diagonal specular glint
        if (y >= 26 && y <= 53 && u < -0.45 && u > -0.78) {
          if (y < 52 && Math.abs(y - glintY) < 4) idx = -1;
        }
        put(x, y, idx === -1 ? W : COFFEE[idx]);
      }
    }

    // Crisp liquid surface oval highlight
    const surfHW = halfWidth(Math.round(liquidBase)) - 1.7;
    if (surfHW > 2) {
      for (let x = Math.round(cx - surfHW); x <= Math.round(cx + surfHW); x++) {
        const u = (x - cx) / surfHW;
        const sy = Math.round(liquidBase + tilt * u);
        put(x, sy, u < -0.1 ? COFFEE[5] : COFFEE[3]);
        if (Math.abs(u + 0.35) < 0.35) put(x, sy - 1, GLASS[3]);
      }
    }

    // Glass wall highlights
    for (let y = 21; y <= 56; y++) {
      const hw = halfWidth(y);
      const lx = Math.round(cx - hw + 2.2);
      const rx = Math.round(cx + hw - 2.0);
      if (y <= 35 || y >= 48) {
        put(lx, y, y < 34 && Math.abs(y - glintY) < 5 ? W : GLASS[3]);
        put(lx + 1, y, GLASS[2]);
      }
      if (y >= 30 && y <= 54) put(rx, y, GLASS[1]);
    }
    // Thick shoulder glass sheen
    put(cx - 8, 25, W); put(cx - 9, 26, W); put(cx - 10, 27, GLASS[3]);
    put(cx - 10, 28, GLASS[3]); put(cx - 10, 29, GLASS[2]);
    // Sweeping diagonal glass gleam across upper bottle
    for (let y = 24; y <= 34; y++) {
      const gx = Math.round(cx - 8 + (y - glintY) * 0.45);
      if (Math.abs(y - glintY) < 3 && Math.abs(gx - cx) < halfWidth(y) - 2) put(gx, y, W);
    }

    // Simple minimalist white wrap-around label (no text!)
    const ly0 = 36, ly1 = 48;
    for (let y = ly0; y <= ly1; y++) {
      const hw = Math.round(halfWidth(y));
      for (let x = cx - hw + 1; x <= cx + hw - 1; x++) {
        const u = (x - cx) / hw;
        let c = LABEL[2];
        if (u < -0.5) c = LABEL[3];
        else if (u > 0.52) c = LABEL[0];
        else if (u > 0.25) c = LABEL[1];
        if (y === ly0 || y === ly1) c = LABEL[0];
        put(x, y, c);
      }
      // Label side border ink lines
      put(cx - hw, y, K);
      put(cx + hw, y, K);
    }
    // Subtle minimalist rule lines on label
    for (let x = cx - 9; x <= cx + 9; x++) {
      put(x, ly0 + 2, x > cx + 4 ? LABEL[0] : hex("#9e948a"));
      put(x, ly1 - 2, x > cx + 4 ? LABEL[0] : hex("#9e948a"));
    }
    // Tiny coffee-bean emblem in label center
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          put(cx + dx, 42 + dy, dx + dy < 0 ? BEAN[2] : (dx > 0 ? BEAN[0] : BEAN[1]));
        }
      }
    }
    put(cx - 1, 41, LABEL[2]); put(cx, 42, BEAN[0]); put(cx + 1, 43, BEAN[0]);
    put(cx - 2, 42, BEAN[2]);

    // Animated sheen sweep on label
    const labSweep = Math.round(-12 + ((f * 1.1) % 32));
    for (let y = ly0 + 1; y <= ly1 - 1; y++) {
      const sx = cx + labSweep - Math.floor((y - ly0) * 0.45);
      if (sx >= cx - 11 && sx <= cx + 11 && Math.abs(sx - cx) > 3) {
        if (lay[y * N + sx] === LABEL[2]) put(sx, y, LABEL[3]);
      }
    }

    // Neck glass lip ring
    for (let x = cx - 7; x <= cx + 7; x++) {
      const u = (x - cx) / 7;
      put(x, 16, u < 0 ? GLASS[3] : GLASS[1]);
      put(x, 17, u < -0.2 ? GLASS[2] : GLASS[0]);
      put(x, 18, K);
    }

    // Matte-black ribbed cap
    for (let y = 7; y <= 16; y++) {
      const hw = y === 7 ? 5.5 : (y === 16 ? 7.2 : 6.7);
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / hw;
        let idx = 1;
        if (u < -0.45) idx = 3;
        else if (u < -0.15) idx = 2;
        else if (u > 0.55) idx = 0;
        if (y === 7) idx = u < 0.2 ? 4 : 2;
        else if (y === 8) idx = u < -0.1 ? 3 : 1;
        else if (y === 15) idx = 0;
        else if (y >= 9 && y <= 14 && (x - cx) % 2 === 0 && u > -0.6 && u < 0.7) {
          idx = Math.max(0, idx - 1);
        }
        put(x, y, CAP[idx]);
      }
    }
    // Crisp specular dot on cap
    box(cx - 5, 8, 2, 1, CAP[4]);
    box(cx - 5, 9, 1, 4, CAP[3]);

    // Dark outline around entire bottle
    outline(lay, buf, K);

    // Extra crisp top cap seal line & bottom shadow base reflection
    target = buf;
    put(cx - 10, 61, K); put(cx + 10, 61, K);
    // Twinkling glass sparkles
    const sp1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.max(0, (f - 4) % 48) < 8 ? (f - 4) % 48 : 7];
    const sp2 = [0, 1, 2, 2, 1, 0, 0, 0][Math.max(0, (f - 28) % 48) < 8 ? (f - 28) % 48 : 7];
    sparkle(17, 29, sp1, SPARK[0]);
    sparkle(51, 22, sp2, SPARK[1]);
    sparkle(50, 52, [0, 1, 2, 1, 0][f % 48 < 5 ? f % 48 : 4], SPARK[0]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 48) + 48) % 48);
  };
})();
return drink_cold_brew_bottle_16bit;
},
function(){
const drink_iced_tea_lemon_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const TEA = [hex("#591c0c"), hex("#8c3012"), hex("#c44f12"), hex("#e87f1c"), hex("#ffb438"), hex("#ffe27a")];
  const GLASS = [hex("#6d84a3"), hex("#a4bed9"), hex("#d8ecff"), hex("#f2fbff")];
  const ICE = [hex("#a9d2eb"), hex("#d6effc"), hex("#f0f9ff"), W];
  const ICE_SUB = [hex("#c98a36"), hex("#e6b355"), hex("#ffd87c"), hex("#fff2bd")];
  const RIND = [hex("#b36e0a"), hex("#e09c12"), hex("#f7ca28")];
  const PITH = [hex("#dfd3b0"), hex("#f5ebd0"), hex("#fffdf2")];
  const PULP = [hex("#d99814"), hex("#f5c62a"), hex("#ffe866"), hex("#fff7b3")];
  const MINT = [hex("#164028"), hex("#266b3c"), hex("#48a354"), hex("#85d66f"), hex("#c6f2a0")];

  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function disk(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function rrect(cx, cy, hw, hh, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.hypot(hw, hh) + 1);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const lx = (x - cx) * ca + (y - cy) * sa;
        const ly = -(x - cx) * sa + (y - cy) * ca;
        if (Math.abs(lx) <= hw && Math.abs(ly) <= hh) {
          if (Math.abs(lx) > hw - 0.9 && Math.abs(ly) > hh - 0.9) continue;
          const c = fn(lx / hw, ly / hh, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function outline(src, dst, edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) dst[i] = edge;
      }
    }
  }
  function leaf(x0, y0, x1, y1, width, flip) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    for (let y = Math.floor(cy - L); y <= Math.ceil(cy + L); y++) {
      for (let x = Math.floor(cx - L); x <= Math.ceil(cx + L); x++) {
        const t = ((x - x0) * ux + (y - y0) * uy) / L;
        if (t < 0 || t > 1) continue;
        const s = ((x - x0) * nx + (y - y0) * ny);
        const w = width * Math.sin(t * Math.PI) * (0.72 + 0.28 * Math.sin(t * Math.PI * 0.8));
        if (Math.abs(s) <= w) {
          const edge = Math.abs(s) > w - 1;
          const side = flip ? -s : s;
          let c = MINT[2];
          if (Math.abs(s) < 0.65) c = t > 0.3 ? MINT[4] : MINT[1];
          else if (edge) c = side > 0 ? MINT[0] : MINT[3];
          else if (side < 0) c = t > 0.55 ? MINT[4] : MINT[3];
          else c = t < 0.25 ? MINT[0] : MINT[1];
          put(x, y, c);
        }
      }
    }
  }
  function lemonSlice(cx, cy, r, rot) {
    disk(cx, cy, r, r, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d > 0.86) return v < -0.25 ? RIND[2] : (v > 0.4 ? RIND[0] : RIND[1]);
      if (d > 0.72) return v < 0 ? PITH[2] : PITH[0];
      const ang = Math.atan2(v, u) + rot;
      const seg = ((ang * 4 / Math.PI) % 1 + 1) % 1;
      if (d < 0.14 || seg < 0.11 || seg > 0.89) return PITH[1];
      if (d > 0.35 && d < 0.6 && seg > 0.25 && seg < 0.75 && v < 0.15) return PULP[3];
      return v < -0.1 ? PULP[2] : (v > 0.45 ? PULP[0] : PULP[1]);
    });
  }
  function iceCube(cx, cy, hw, hh, ang, subY, inTea) {
    const tmp = new Uint32Array(N * N);
    const prev = target;
    target = tmp;
    rrect(cx, cy, hw, hh, ang, (u, v, x, y) => {
      const pal = y >= subY && inTea ? ICE_SUB : ICE;
      if (Math.abs(u) > 0.78 || Math.abs(v) > 0.78) {
        return (u < -0.5 || v < -0.5) ? pal[3] : pal[0];
      }
      if (u + v < -0.35) return pal[3];
      if (u + v < 0.2) return pal[2];
      return pal[1];
    });
    target = prev;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) { put(x, y, tmp[i]); continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          put(x, y, y >= subY && inTea ? hex("#8a4718") : hex("#5f83a8"));
        }
      }
    }
  }
  function glassHW(y) {
    const t = Math.max(0, Math.min(1, (y - 16) / 44));
    return 14.5 - t * 3.2;
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    put(cx, cy, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      put(cx - k, cy, c); put(cx + k, cy, c);
      put(cx, cy - k, c); put(cx, cy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    buf.fill(0); lay.fill(0);
    const gx = 31;
    const bob1 = Math.sin(ph) * 1.1;
    const bob2 = Math.sin(ph + 2.1) * 1.0;
    const bob3 = Math.sin(ph + 4.2) * 0.9;
    const surfY = 23 + Math.sin(ph) * 0.5;

    // Back lemon rim garnish (behind glass front lip)
    target = lay;
    lemonSlice(42, 17.5 + bob1 * 0.35, 10.2, 0.25 + Math.sin(ph) * 0.04);

    // Mint leaves sticking proudly out top-left
    leaf(25, 18, 12, 9 + bob2 * 0.3, 4.2, false);
    leaf(27, 17, 21, 6 + bob3 * 0.3, 3.8, true);
    leaf(28, 19, 34, 10 + bob1 * 0.25, 3.0, false);

    // Glass back wall & thick bottom rim
    for (let y = 16; y <= 60; y++) {
      const hw = glassHW(y);
      const x0 = Math.round(gx - hw), x1 = Math.round(gx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - gx) / hw;
        if (y >= 55) {
          let c = u < -0.35 ? GLASS[3] : (u < 0.25 ? GLASS[2] : GLASS[0]);
          if (y === 55) c = u < 0 ? GLASS[3] : GLASS[1];
          if (y === 57 && Math.abs(u) < 0.68) c = GLASS[3];
          if (y === 59) c = GLASS[0];
          put(x, y, c);
        } else {
          put(x, y, Math.abs(u) > 0.85 ? (u < 0 ? GLASS[2] : GLASS[0]) : GLASS[1]);
        }
      }
    }

    // Amber tea liquid fill
    for (let y = 20; y <= 54; y++) {
      const hw = glassHW(y) - 1.6;
      const x0 = Math.round(gx - hw), x1 = Math.round(gx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - gx) / hw;
        const wave = Math.sin(u * 2.8 + ph * 2) * 0.5 + Math.cos(ph) * u * 0.7;
        if (y < surfY + wave) continue;
        const d = (y - (surfY + wave)) / 31;
        let idx = 3;
        if (d > 0.82) idx = Math.abs(u) < 0.5 ? 2 : 0;
        else if (d > 0.55) idx = u < -0.2 ? 3 : (u > 0.45 ? 1 : 2);
        else if (d < 0.14) idx = 5;
        else if (u < -0.45) idx = 4;
        else if (u > 0.55) idx = 1;
        // Caustic honey shimmer moving gently inside tea
        const caustic = Math.sin(x * 0.45 + y * 0.25 - ph * 2) * Math.cos(y * 0.35 + ph);
        if (d > 0.2 && d < 0.8 && caustic > 0.62) idx = Math.min(5, idx + 1);
        if (y >= 52 && Math.abs(u) < 0.72) idx = Math.min(5, idx + 1);
        put(x, y, TEA[idx]);
      }
    }

    // Floating ice cubes tilted inside amber tea
    iceCube(25.5, 29.5 + bob1, 5.2, 4.8, -0.24 + Math.sin(ph) * 0.05, surfY + 1, true);
    iceCube(34.5, 36.5 + bob2, 4.9, 4.5, 0.32 + Math.cos(ph) * 0.05, surfY + 1, true);
    iceCube(27.5, 44.5 + bob3, 4.7, 4.4, 0.14 + Math.sin(ph + 1) * 0.04, surfY + 1, true);

    // Floating submerged lemon half inside glass
    const tmpLem = new Uint32Array(N * N);
    const prevT = target;
    target = tmpLem;
    lemonSlice(37, 25.5 + bob2 * 0.6, 7.6, -0.35);
    target = prevT;
    for (let y = 21; y <= 36; y++) {
      const hw = glassHW(y) - 1.8;
      for (let x = Math.round(gx - hw); x <= Math.round(gx + hw); x++) {
        const c = tmpLem[y * N + x];
        if (c) put(x, y, y > 26 && c === PITH[1] ? hex("#f0cf84") : c);
      }
    }

    // Glass front surface shimmer, rim ellipse & side specular streak
    const rimHW = glassHW(16);
    for (let x = Math.round(gx - rimHW); x <= Math.round(gx + rimHW); x++) {
      const u = (x - gx) / rimHW;
      const ry = Math.round(16 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.1);
      put(x, ry, u < 0.1 ? W : GLASS[2]);
      put(x, ry + 1, u < -0.2 ? GLASS[2] : GLASS[0]);
      if (Math.abs(u) < 0.92 && yInside(16)) {
        const backY = Math.round(16 - Math.sqrt(Math.max(0, 1 - u * u)) * 1.4);
        if (backY > 14) put(x, backY, GLASS[2]);
      }
    }
    // Crisp tea meniscus line
    const mHW = glassHW(Math.round(surfY)) - 1.6;
    for (let x = Math.round(gx - mHW); x <= Math.round(gx + mHW); x++) {
      const u = (x - gx) / mHW;
      const my = Math.round(surfY + Math.sin(u * 2.8 + ph * 2) * 0.5 + Math.cos(ph) * u * 0.7);
      put(x, my, u < -0.15 ? W : TEA[5]);
    }
    // Vertical specular glass streak on left
    for (let y = 20; y <= 54; y++) {
      const hw = glassHW(y);
      const sx = Math.round(gx - hw + 2.3);
      if (y % 14 !== 0 && y < 52) {
        put(sx, y, W);
        put(sx + 1, y, GLASS[3]);
      }
      put(Math.round(gx + hw - 2), y, GLASS[2]);
    }
    // Tiny condensation droplets on outside glass
    const drops = [[21, 31], [23, 40], [39, 35], [38, 46], [22, 49]];
    drops.forEach(([dx, dy], i) => {
      put(dx, dy, GLASS[3]);
      put(dx, dy + 1, ((f + i * 9) % 24 < 6) ? W : GLASS[2]);
    });

    // Dark outer outline
    outline(lay, buf, K);

    // Twinkling amber/glass sparkles
    target = buf;
    const t1 = (f + 4) % 48, t2 = (f + 26) % 48;
    star(15, 25, t1 < 7 ? [0, 1, 2, 3, 2, 1, 0][t1] : 0, hex("#ffe57f"));
    star(49, 28, t2 < 7 ? [0, 1, 2, 2, 1, 0, 0][t2] : 0, hex("#ccebff"));
    star(35, 48, ((f + 14) % 24 < 5) ? [0, 1, 2, 1, 0][(f + 14) % 24] : 0, hex("#fff2a8"));

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  function yInside(v) { return v > 2 && v < N - 3; }
})();
return drink_iced_tea_lemon_16bit;
},
function(){
const drink_pink_lemonade_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const LEMO = [hex("#9e1f4d"), hex("#cc3668"), hex("#ed5c87"), hex("#ff88ab"), hex("#ffb5cb"), hex("#ffe0ea")];
  const GLASS = [hex("#7482a3"), hex("#aebed9"), hex("#dfebff"), hex("#f5faff")];
  const ICE = [hex("#b8d7f0"), hex("#ddf0ff"), hex("#f5fbff"), W];
  const RIND = [hex("#b56c0d"), hex("#e3a114"), hex("#ffd133")];
  const PITH = [hex("#e3d7bc"), hex("#f7efe0"), hex("#fffdf5")];
  const PULP = [hex("#d99a16"), hex("#f7ca2c"), hex("#ffea6e"), hex("#fff8bd")];
  const BERRY = [hex("#590b24"), hex("#961438"), hex("#d4244b"), hex("#f7596f"), hex("#ffb5c2")];
  const FOAM = [hex("#ff9ec0"), hex("#ffd4e4"), hex("#fff5f9"), W];

  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function circle(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = fn(u, v, Math.sqrt(d), x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function rrect(cx, cy, hw, hh, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.hypot(hw, hh) + 1);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const lx = (x - cx) * ca + (y - cy) * sa;
        const ly = -(x - cx) * sa + (y - cy) * ca;
        if (Math.abs(lx) <= hw && Math.abs(ly) <= hh) {
          if (Math.abs(lx) > hw - 0.85 && Math.abs(ly) > hh - 0.85) continue;
          put(x, y, fn(lx / hw, ly / hh));
        }
      }
    }
  }
  function outline(src, dst, edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) dst[i] = edge;
      }
    }
  }
  function lemonWheel(cx, cy, r, rot) {
    circle(cx, cy, r, (u, v, d) => {
      if (d > 0.85) return v < -0.2 ? RIND[2] : (v > 0.35 ? RIND[0] : RIND[1]);
      if (d > 0.71) return v < 0 ? PITH[2] : PITH[0];
      const a = Math.atan2(v, u) + rot;
      const s = ((a * 4 / Math.PI) % 1 + 1) % 1;
      if (d < 0.14 || s < 0.12 || s > 0.88) return PITH[1];
      if (d > 0.32 && d < 0.58 && s > 0.25 && s < 0.75 && v < 0.15) return PULP[3];
      return v < -0.1 ? PULP[2] : (v > 0.45 ? PULP[0] : PULP[1]);
    });
  }
  function berry(cx, cy, r) {
    const tmp = new Uint32Array(N * N);
    const prev = target;
    target = tmp;
    circle(cx, cy, r, (u, v, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d * d));
      const l = -0.45 * u - 0.55 * v + 0.7 * z;
      if (u < -0.2 && v < -0.2 && d < 0.65) return BERRY[4];
      if (l > 0.7) return BERRY[3];
      if (l > 0.35) return BERRY[2];
      if (l > 0.08) return BERRY[1];
      return BERRY[0];
    });
    // Tiny raspberry dimple specks
    put(cx, cy, BERRY[1]); put(cx + 1, cy + 1, BERRY[0]);
    put(cx - 1, cy - 1, W);
    target = prev;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) put(x, y, tmp[i]);
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) put(x, y, BERRY[0]);
      }
    }
  }
  function glassHW(y) {
    if (y < 18) return 0;
    if (y < 51) {
      const t = (y - 18) / 33;
      return 14.5 + Math.sin(t * Math.PI * 0.8) * 1.4 - t * 2.8;
    }
    if (y < 56) {
      const t = (y - 51) / 5;
      return 13.0 - Math.sin(t * Math.PI * 0.5) * 6.5;
    }
    if (y <= 60) {
      const t = (y - 56) / 4;
      return 6.5 + t * 5.2;
    }
    return 0;
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    put(cx, cy, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      put(cx - k, cy, c); put(cx + k, cy, c);
      put(cx, cy - k, c); put(cx, cy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    buf.fill(0); lay.fill(0);
    const gx = 32;
    const surfY = 24 + Math.sin(ph) * 0.45;
    const bob1 = Math.sin(ph) * 0.9;
    const bob2 = Math.sin(ph + 2.4) * 0.85;

    target = lay;
    // Lemon wheel perched proudly on right rim
    lemonWheel(44, 18.5 + bob1 * 0.35, 9.6, 0.4 + Math.sin(ph) * 0.04);

    // Glass goblet silhouette & thick rounded base
    for (let y = 18; y <= 60; y++) {
      const hw = glassHW(y);
      if (hw <= 0) continue;
      for (let x = Math.round(gx - hw); x <= Math.round(gx + hw); x++) {
        const u = (x - gx) / hw;
        let c = GLASS[1];
        if (y >= 55) {
          c = u < -0.2 ? GLASS[3] : (u < 0.35 ? GLASS[2] : GLASS[0]);
          if (y === 59 && Math.abs(u) < 0.8) c = GLASS[0];
          if (y === 57 && u < 0.25) c = GLASS[3];
        } else if (Math.abs(u) > 0.86) {
          c = u < 0 ? GLASS[2] : GLASS[0];
        }
        put(x, y, c);
      }
    }

    // Pastel-to-ruby pink lemonade liquid fill
    for (let y = 21; y <= 52; y++) {
      const hw = glassHW(y) - 1.5;
      if (hw <= 1) continue;
      for (let x = Math.round(gx - hw); x <= Math.round(gx + hw); x++) {
        const u = (x - gx) / hw;
        const w = Math.sin(u * 3.0 + ph * 2) * 0.5;
        if (y < surfY + w) continue;
        const d = (y - (surfY + w)) / 28;
        let idx = 3;
        if (d < 0.14) idx = 5;
        else if (d < 0.42) idx = u < -0.3 ? 5 : (u > 0.55 ? 2 : 4);
        else if (d < 0.72) idx = u < -0.35 ? 4 : (u > 0.45 ? 1 : 3);
        else idx = u < -0.25 ? 2 : (u > 0.35 ? 0 : 1);
        if (y >= 49 && Math.abs(u) < 0.65) idx = Math.min(5, idx + 1);
        put(x, y, LEMO[idx]);
      }
    }

    // Floating ice cubes
    const ice1 = new Uint32Array(N * N);
    const prevT = target;
    target = ice1;
    rrect(25.5, 31 + bob1, 4.6, 4.3, -0.22 + Math.sin(ph) * 0.04, (u, v) =>
      u + v < -0.3 ? ICE[3] : (Math.abs(u) > 0.78 || Math.abs(v) > 0.78 ? ICE[0] : (v > 0.3 ? hex("#ffcfd8") : ICE[2]))
    );
    rrect(36, 37.5 + bob2, 4.5, 4.1, 0.28 + Math.cos(ph) * 0.04, (u, v) =>
      u + v < -0.3 ? ICE[3] : (Math.abs(u) > 0.78 || Math.abs(v) > 0.78 ? hex("#f2a2bc") : hex("#ffdbe6"))
    );
    target = prevT;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (ice1[i]) put(x, y, ice1[i]);
        else if (ice1[i - 1] || ice1[i + 1] || ice1[i - N] || ice1[i + N]) put(x, y, hex("#d4668c"));
      }
    }

    // Plump red floating berries on top of the surface
    berry(25, 22 + bob2 * 0.6, 3.6);
    berry(31, 20.5 + bob1 * 0.6, 3.9);
    berry(36.5, 23 + bob2 * 0.5, 3.2);

    // Rising fizzy carbonation bubbles + popping foam dots
    const seeds = [
      [23, 0, 1.0, 0.8], [27, 8, 1.4, 1.0], [31, 16, 0.9, 1.1], [35, 22, 1.2, 0.9],
      [39, 30, 1.0, 1.0], [29, 36, 1.5, 1.2], [33, 42, 0.8, 0.9], [25, 14, 1.1, 1.0],
      [38, 4, 1.0, 1.1], [22, 26, 0.8, 0.8], [34, 28, 1.2, 0.95], [28, 44, 0.9, 1.05]
    ];
    for (const [bx0, off, rad, spd] of seeds) {
      const cyc = ((f * spd + off) % 32) / 32;
      const by = 50 - cyc * (50 - (surfY + 0.5));
      const bx = Math.round(bx0 + Math.sin(cyc * Math.PI * 3 + off) * 1.1);
      if (Math.abs(bx - gx) < glassHW(by) - 2.6) {
        if (cyc > 0.88) {
          // Tiny popping bubble burst at surface
          put(bx - 1, by - 1, W); put(bx + 1, by - 1, FOAM[2]);
          put(bx, by - 2, FOAM[1]);
        } else if (rad > 1.25) {
          put(bx, by, W); put(bx + 1, by, FOAM[2]);
          put(bx, by + 1, FOAM[2]); put(bx + 1, by + 1, FOAM[0]);
        } else {
          put(bx, by, cyc > 0.55 ? W : FOAM[2]);
        }
      }
    }

    // Crisp rim meniscus and left vertical glass sheen
    const rHW = glassHW(18);
    for (let x = Math.round(gx - rHW); x <= Math.round(gx + rHW); x++) {
      const u = (x - gx) / rHW;
      const ry = Math.round(18 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.0);
      put(x, ry, u < 0.2 ? W : GLASS[2]);
      put(x, ry + 1, u < -0.1 ? GLASS[2] : GLASS[0]);
    }
    const mHW = glassHW(Math.round(surfY)) - 1.5;
    for (let x = Math.round(gx - mHW); x <= Math.round(gx + mHW); x++) {
      const u = (x - gx) / mHW;
      const my = Math.round(surfY + Math.sin(u * 3.0 + ph * 2) * 0.5);
      put(x, my, (x + Math.floor(f / 3)) % 5 === 0 ? W : FOAM[2]);
    }
    for (let y = 21; y <= 50; y++) {
      const hw = glassHW(y);
      const sx = Math.round(gx - hw + 2.2);
      if (y % 11 !== 0) { put(sx, y, W); put(sx + 1, y, GLASS[3]); }
      put(Math.round(gx + hw - 2.0), y, GLASS[2]);
    }

    outline(lay, buf, K);

    // Sparkles
    target = buf;
    const s1 = (f + 2) % 48, s2 = (f + 24) % 48;
    star(16, 17, s1 < 7 ? [0, 1, 2, 3, 2, 1, 0][s1] : 0, hex("#ffd6e7"));
    star(49, 32, s2 < 7 ? [0, 1, 2, 2, 1, 0, 0][s2] : 0, hex("#fff0a8"));
    star(19, 44, (f % 24 < 5) ? [0, 1, 2, 1, 0][f % 24] : 0, hex("#d4f0ff"));

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_pink_lemonade_16bit;
},
function(){
const drink_peach_juice_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const PEACH = [hex("#bd5a5c"), hex("#db7c76"), hex("#f2a499"), hex("#ffc4b8"), hex("#ffe0d6"), hex("#fff4f0")];
  const SKIN = [hex("#8f2438"), hex("#c73c4e"), hex("#eb636e"), hex("#ff969b")];
  const FLESH = [hex("#d9a296"), hex("#f2cbbd"), hex("#ffe8dc"), hex("#fff7f2")];
  const GLASS = [hex("#7a869e"), hex("#b3bed4"), hex("#e1ebfa"), hex("#f5f9ff")];
  const STRAW = [hex("#9eabc4"), hex("#cbd5e6"), hex("#edf2fa"), W];
  const STRAW_SUB = [hex("#dba8a4"), hex("#f0ccc7"), hex("#fceae6")];

  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function thickLine(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L;
    for (let i = 0; i <= n; i++) {
      const bx = x0 + dx * i / n, by = y0 + dy * i / n;
      for (let s = -r; s <= r; s += 0.5) {
        const px = bx + nx * s, py = by + ny * s;
        put(px, py, fn(s / r, i / n, py));
      }
    }
  }
  function outline(src, dst, edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) dst[i] = edge;
      }
    }
  }
  function peachWedge(cx, cy, r, bob) {
    const tmp = new Uint32Array(N * N);
    const prev = target;
    target = tmp;
    const oy = cy + bob;
    // Plump classic slice/wedge of fresh white peach perched on the right glass rim
    for (let y = Math.floor(oy - r - 2); y <= Math.ceil(oy + r + 2); y++) {
      for (let x = Math.floor(cx - r - 2); x <= Math.ceil(cx + r + 2); x++) {
        const u = (x - cx) / r, v = (y - oy) / r;
        const d = Math.hypot(u * 0.94, v * 0.98);
        // Plumper, rounder slice geometry curving over the rim
        const cutLine = u * 0.72 + v * 0.68;
        if (d <= 1.0 && cutLine >= -0.35 && u > -0.78 && v < 0.88) {
          let c = FLESH[2];
          if (d > 0.80) c = v < -0.1 ? SKIN[3] : (v > 0.35 ? SKIN[0] : (u > 0.55 ? SKIN[1] : SKIN[2]));
          else if (d > 0.62) c = v < 0.15 ? hex("#ffbbb8") : hex("#e88488");
          else if (cutLine < -0.14) c = FLESH[1];
          else if (u < 0.15 && v < 0.15) c = FLESH[3];
          else if (v > 0.42) c = FLESH[0];
          // Soft rosy pit cavity tint along inner cut edge
          if (Math.hypot(u + 0.16, v + 0.18) < 0.32 && cutLine >= -0.35) {
            c = Math.hypot(u + 0.16, v + 0.18) < 0.18 ? hex("#d96672") : hex("#f5a6aa");
          }
          put(x, y, c);
        }
      }
    }
    // Glossy juicy highlight arc along curved cream white-peach flesh
    put(cx + 2, oy - 6, W); put(cx + 3, oy - 5, W); put(cx + 4, oy - 3, W);
    put(cx + 4, oy - 2, FLESH[3]);
    target = prev;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) put(x, y, tmp[i]);
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) put(x, y, K);
      }
    }
  }
  function glassHW(y) {
    const t = Math.max(0, Math.min(1, (y - 22) / 38));
    return 14.2 - t * 2.5 + Math.sin(t * Math.PI) * 0.7;
  }
  function droplet(x, y, glint) {
    put(x, y - 1, GLASS[2]);
    put(x - 1, y, GLASS[2]); put(x, y, glint ? W : GLASS[3]); put(x + 1, y, GLASS[0]);
    put(x, y + 1, GLASS[0]);
    put(x - 1, y + 1, GLASS[1]);
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    put(cx, cy, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      put(cx - k, cy, c); put(cx + k, cy, c);
      put(cx, cy - k, c); put(cx, cy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    buf.fill(0); lay.fill(0);
    const gx = 32;
    const surfY = 27.5 + Math.sin(ph) * 0.45;
    const sway = Math.cos(ph) * 0.85;

    target = lay;
    // White straw sticking up-left out of the glass
    const strawTmp = new Uint32Array(N * N);
    target = strawTmp;
    thickLine(18, 8, 29, 28, 2.2, (s) => {
      if (s < -0.35) return STRAW[3];
      if (s < 0.25) return STRAW[2];
      if (s < 0.65) return STRAW[1];
      return STRAW[0];
    });
    // Straw oval opening tip
    for (let dx = -2; dx <= 2; dx++) {
      put(18 + dx, 8, dx === 0 ? STRAW[0] : STRAW[2]);
    }
    target = lay;
    for (let i = 0; i < N * N; i++) if (strawTmp[i]) lay[i] = strawTmp[i];

    // Glass body
    for (let y = 22; y <= 60; y++) {
      const hw = glassHW(y);
      for (let x = Math.round(gx - hw); x <= Math.round(gx + hw); x++) {
        const u = (x - gx) / hw;
        if (y >= 55) {
          let c = u < -0.25 ? GLASS[3] : (u < 0.35 ? GLASS[2] : GLASS[0]);
          if (y === 55) c = u < 0 ? W : GLASS[2];
          if (y === 57 && Math.abs(u) < 0.7) c = GLASS[3];
          if (y === 59) c = GLASS[0];
          put(x, y, c);
        } else {
          put(x, y, Math.abs(u) > 0.85 ? (u < 0 ? GLASS[2] : GLASS[0]) : GLASS[1]);
        }
      }
    }

    // Thick velvety white-peach juice interior
    for (let y = 24; y <= 54; y++) {
      const hw = glassHW(y) - 1.5;
      for (let x = Math.round(gx - hw); x <= Math.round(gx + hw); x++) {
        const u = (x - gx) / hw;
        const w = Math.sin(u * 2.5 + ph * 2) * 0.5 + sway * u;
        if (y < surfY + w) continue;
        const d = (y - (surfY + w)) / 27;
        let idx = 3;
        // Creamy pale top fading to rosy peach bottom
        if (d < 0.14) idx = 5;
        else if (d < 0.38) idx = u < -0.35 ? 5 : (u > 0.55 ? 2 : 4);
        else if (d < 0.68) idx = u < -0.35 ? 4 : (u > 0.45 ? 1 : 3);
        else idx = u < -0.2 ? 3 : (u > 0.35 ? 0 : 2);
        // Subtle velvety swirling band gliding across nectar
        const band = Math.sin(d * 6.5 - ph * 2 + u * 1.4);
        if (band > 0.72 && d > 0.15 && d < 0.85) idx = Math.min(5, idx + 1);
        if (y >= 52 && Math.abs(u) < 0.65) idx = Math.min(5, idx + 1);
        put(x, y, PEACH[idx]);
      }
    }

    // Softly visible submerged white straw inside the juice
    thickLine(29, 28, 37, 50, 1.9, (s) => s < -0.1 ? STRAW_SUB[2] : (s < 0.45 ? STRAW_SUB[1] : STRAW_SUB[0]));

    // Creamy surface meniscus ellipse
    const mHW = glassHW(Math.round(surfY)) - 1.4;
    for (let x = Math.round(gx - mHW); x <= Math.round(gx + mHW); x++) {
      const u = (x - gx) / mHW;
      const my = Math.round(surfY + Math.sin(u * 2.5 + ph * 2) * 0.5 + sway * u);
      put(x, my, u < 0.25 ? W : PEACH[4]);
      put(x, my + 1, PEACH[3]);
    }

    // Glass rim ellipse & left vertical shine bar
    const rHW = glassHW(22);
    for (let x = Math.round(gx - rHW); x <= Math.round(gx + rHW); x++) {
      const u = (x - gx) / rHW;
      const ry = Math.round(22 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.1);
      put(x, ry, u < 0.25 ? W : GLASS[2]);
      put(x, ry + 1, u < -0.1 ? GLASS[2] : GLASS[0]);
      const by = Math.round(22 - Math.sqrt(Math.max(0, 1 - u * u)) * 1.4);
      if (Math.abs(u) < 0.9 && by < 22) put(x, by, GLASS[2]);
    }
    for (let y = 25; y <= 54; y++) {
      const hw = glassHW(y);
      const sx = Math.round(gx - hw + 2.3);
      if (y % 12 !== 0 && y < 52) { put(sx, y, W); put(sx + 1, y, GLASS[3]); }
      put(Math.round(gx + hw - 2.0), y, GLASS[2]);
    }

    // Outer dark ink outline around glass & straw
    outline(lay, buf, K);

    // Peach wedge slice perched cleanly over right glass rim
    target = buf;
    peachWedge(43.5, 22, 10.0, Math.sin(ph) * 0.3);

    // Glistening condensation droplets on glass exterior
    const drs = [[22, 34], [25, 44], [41, 37], [38, 48], [21, 51]];
    drs.forEach(([dx, dy], i) => {
      const isLit = ((f + i * 10) % 24) < 5;
      droplet(dx, dy, isLit);
    });

    // Subtle sparkles
    const t1 = (f + 6) % 48, t2 = (f + 28) % 48;
    star(15, 31, t1 < 7 ? [0, 1, 2, 3, 2, 1, 0][t1] : 0, hex("#ffd8cc"));
    star(50, 29, t2 < 7 ? [0, 1, 2, 2, 1, 0, 0][t2] : 0, hex("#fff4d6"));
    star(25, 20, (f % 24 < 5) ? [0, 1, 2, 1, 0][f % 24] : 0, hex("#ffe8e0"));

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_peach_juice_16bit;
},
function(){
const drink_banana_shake_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const SHAKE = [hex("#ad8b4c"), hex("#d4b468"), hex("#edd287"), hex("#faf0bd"), hex("#fffbe0")];
  const CREAM = [hex("#9ba4bf"), hex("#c7cee0"), hex("#ebdfca"), hex("#fff9eb"), W];
  const BAN = [hex("#b58435"), hex("#d9b459"), hex("#f2db8c"), hex("#fff4bd"), hex("#fffce0")];
  const SEED = hex("#7a4d22");
  const GLASS = [hex("#7a84a1"), hex("#b5bfd6"), hex("#e1ebfa"), hex("#f7fbff")];
  const STRAW = [hex("#b57609"), hex("#e3a812"), hex("#ffd93b"), hex("#fff49e")];

  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = fn(u, v, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function thickLine(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L;
    for (let i = 0; i <= n; i++) {
      const t = i / n, bx = x0 + dx * t, by = y0 + dy * t;
      for (let s = -r; s <= r; s += 0.5) put(bx + nx * s, by + ny * s, fn(s / r, t));
    }
  }
  function outline(src, dst, edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) dst[i] = edge;
      }
    }
  }
  function glassHW(y) {
    if (y < 29) return 0;
    if (y < 49) {
      const t = (y - 29) / 20;
      return 14.0 - Math.sin(t * Math.PI * 0.55) * 4.5 + Math.cos(t * Math.PI) * 0.8;
    }
    if (y < 54) {
      const t = (y - 49) / 5;
      return 9.5 - t * 4.5;
    }
    if (y < 57) return 5.0;
    if (y <= 60) return 5.0 + (y - 57) * 2.5;
    return 0;
  }
  function bananaSlice(cx, cy, r, bob) {
    const tmp = new Uint32Array(N * N);
    const prev = target;
    target = tmp;
    const oy = cy + bob;
    ell(cx, oy, r, r * 0.92, (u, v) => {
      const d = Math.hypot(u, v);
      if (d > 0.84) return v < -0.1 ? BAN[2] : BAN[0];
      if (d < 0.25) return BAN[1];
      if (u + v < -0.15) return BAN[4];
      return v > 0.35 ? BAN[1] : BAN[3];
    });
    // Tiny radiating banana seed specks in the center
    put(cx - 1, oy - 1, SEED); put(cx + 1, oy, SEED);
    put(cx, oy + 1, SEED); put(cx + 1, oy - 1, SEED);
    put(cx - 2, oy - 3, W); put(cx - 1, oy - 3, W);
    target = prev;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) put(x, y, tmp[i]);
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) put(x, y, K);
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    put(cx, cy, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      put(cx - k, cy, c); put(cx + k, cy, c);
      put(cx, cy - k, c); put(cx, cy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const jig = Math.sin(ph * 2) * 0.65;
    const tipX = Math.sin(ph) * 0.9;
    buf.fill(0); lay.fill(0);
    const gx = 33;

    target = lay;
    // Cheerful yellow straw angled up-left behind whipped cream
    thickLine(18, 7, 29, 25, 2.2, (s, t) => {
      const stripe = ((t * 9 + s * 0.5) % 1 + 1) % 1;
      if (stripe > 0.72) return s < 0.2 ? STRAW[3] : STRAW[1];
      return s < -0.35 ? STRAW[3] : (s < 0.25 ? STRAW[2] : (s < 0.68 ? STRAW[1] : STRAW[0]));
    });
    for (let dx = -2; dx <= 2; dx++) put(18 + dx, 7, dx === 0 ? STRAW[0] : STRAW[3]);

    // Footed tulip glass silhouette
    for (let y = 29; y <= 60; y++) {
      const hw = glassHW(y);
      if (hw <= 0) continue;
      for (let x = Math.round(gx - hw); x <= Math.round(gx + hw); x++) {
        const u = (x - gx) / hw;
        let c = GLASS[1];
        if (y >= 50) {
          c = u < -0.25 ? GLASS[3] : (u < 0.35 ? GLASS[2] : GLASS[0]);
          if (y === 55 && Math.abs(u) < 0.7) c = GLASS[3];
          if (y === 59 && Math.abs(u) < 0.85) c = GLASS[0];
        } else if (Math.abs(u) > 0.86) {
          c = u < 0 ? GLASS[2] : GLASS[0];
        }
        put(x, y, c);
      }
    }

    // Thick creamy golden banana shake inside the glass
    for (let y = 30; y <= 49; y++) {
      const hw = glassHW(y) - 1.5;
      if (hw <= 1) continue;
      for (let x = Math.round(gx - hw); x <= Math.round(gx + hw); x++) {
        const u = (x - gx) / hw;
        const d = (y - 30) / 19;
        let idx = 3;
        if (u < -0.5) idx = 4;
        else if (u > 0.55) idx = 1;
        else if (d > 0.78) idx = u > 0.1 ? 0 : 1;
        else if (d > 0.52) idx = u < -0.2 ? 3 : 2;
        // Creamy swirled marbling inside shake
        const sw = Math.sin(u * 4.2 + d * 4.5 + ph);
        if (sw > 0.65 && idx < 4) idx++;
        if (sw < -0.7 && idx > 0) idx--;
        put(x, y, SHAKE[idx]);
      }
    }

    // Left glass vertical highlight bar & condensation droplets
    for (let y = 31; y <= 49; y++) {
      const hw = glassHW(y);
      const sx = Math.round(gx - hw + 2.2);
      if (y % 9 !== 0) { put(sx, y, W); put(sx + 1, y, GLASS[3]); }
      put(Math.round(gx + hw - 2.0), y, GLASS[2]);
    }

    // Lush multi-tiered piped whipped cream swirl piled high above rim!
    const creamShade = (u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u * 0.7 - v * v * 0.7));
      const l = -0.45 * u - 0.55 * v + 0.7 * z;
      if (l > 0.76) return CREAM[4];
      if (l > 0.45) return CREAM[3];
      if (l > 0.12) return CREAM[2];
      if (l > -0.15) return CREAM[1];
      return CREAM[0];
    };
    // Tier 1 (wide fluffy base resting on glass rim)
    ell(gx, 28.5 + jig * 0.2, 14.5, 5.8, creamShade);
    // Scalloped cream piping ridges along Tier 1
    for (let k = -2; k <= 2; k++) {
      ell(gx + k * 4.8, 29.2 + jig * 0.2, 3.6, 3.6, creamShade);
    }
    // Tier 2 (mid swirl)
    ell(gx + tipX * 0.35, 22.8 + jig * 0.45, 11.2, 5.2, creamShade);
    for (let k = -1; k <= 1; k++) {
      ell(gx + k * 4.5 + tipX * 0.35, 23.2 + jig * 0.45, 3.5, 3.2, creamShade);
    }
    // Tier 3 (upper swirl)
    ell(gx - 0.5 + tipX * 0.7, 17.6 + jig * 0.7, 7.6, 4.4, creamShade);
    // Pointed soft curved cream peak tip
    ell(gx - 0.5 + tipX, 13.8 + jig, 4.2, 3.4, creamShade);
    put(gx - 1 + Math.round(tipX), 11 + Math.round(jig), CREAM[4]);
    put(gx + Math.round(tipX), 11 + Math.round(jig), CREAM[3]);
    put(gx + Math.round(tipX), 12 + Math.round(jig), CREAM[3]);

    // Animated glossy whip sheen sliding across cream tiers
    const gloss = Math.sin(ph) * 4;
    put(gx - 4 + Math.round(gloss), 17 + Math.round(jig * 0.7), W);
    put(gx - 5 + Math.round(gloss), 22 + Math.round(jig * 0.45), W);
    put(gx - 6 + Math.round(gloss), 27 + Math.round(jig * 0.2), W);

    // Outer crisp dark ink outline
    outline(lay, buf, K);

    // Cute banana slice tucked into right side of whipped cream!
    target = buf;
    bananaSlice(43, 21.5, 6.2, jig * 0.45);

    // Glossy droplets on glass body
    const drs = [[24, 37], [41, 35], [27, 45], [39, 44]];
    drs.forEach(([dx, dy], i) => {
      put(dx, dy, GLASS[3]);
      put(dx, dy + 1, ((f + i * 11) % 24 < 6) ? W : GLASS[2]);
    });

    // Sparkles
    const s1 = (f + 4) % 48, s2 = (f + 26) % 48;
    star(17, 24, s1 < 7 ? [0, 1, 2, 3, 2, 1, 0][s1] : 0, hex("#fff1a8"));
    star(50, 14, s2 < 7 ? [0, 1, 2, 2, 1, 0, 0][s2] : 0, hex("#fff6cc"));
    star(46, 40, (f % 24 < 5) ? [0, 1, 2, 1, 0][f % 24] : 0, hex("#dff0ff"));

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_banana_shake_16bit;
},
function(){
const ani_black_cat_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#140d1c");
  const W = hex("#ffffff");
  const FUR = [hex("#1f1a30"), hex("#2e2845"), hex("#443d63"), hex("#5e5585"), hex("#7f76a8")];
  const EAR_IN = [hex("#4d2a47"), hex("#7a4468"), hex("#a8648a")];
  const GOLD = [hex("#7a4308"), hex("#bf7712"), hex("#f2b824"), hex("#ffe45c"), hex("#fff6b0")];
  const COLLAR = [hex("#661124"), hex("#b02032"), hex("#e6454c"), hex("#ff8278")];
  const BELL = [hex("#8c5612"), hex("#d99c1e"), hex("#ffe052"), hex("#fff8c2")];
  const NOSE = hex("#8a5473");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "number" ? fn : fn(u, v, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function tri(a, b, c, fn) {
    const minY = Math.floor(Math.min(a[1], b[1], c[1]));
    const maxY = Math.ceil(Math.max(a[1], b[1], c[1]));
    const minX = Math.floor(Math.min(a[0], b[0], c[0]));
    const maxX = Math.ceil(Math.max(a[0], b[0], c[0]));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.1) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
        const w2 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) {
          put(x, y, typeof fn === "number" ? fn : fn(w1, w2, w3, x, y));
        }
      }
    }
  }
  function furShade(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
    const l = -0.42 * u - 0.52 * v + 0.72 * z;
    if (l > 0.82) return FUR[4];
    if (l > 0.52) return FUR[3];
    if (l > 0.24) return FUR[2];
    if (l > -0.05) return FUR[1];
    return FUR[0];
  }
  function commitPart(fn, edge = K) {
    lay.fill(0);
    target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }
  function drawTail(sway) {
    commitPart(() => {
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        // Graceful S-curved feline tail with soft curled tip!
        const cx = 29 - Math.sin(t * 2.1) * 14.5 + Math.sin(Math.max(0, t - 0.6) * 6.5) * 4.2 + sway * Math.pow(t, 1.3);
        const cy = 55 - t * 35 + Math.cos(t * 4.2) * 1.4;
        const r = 3.8 - t * 0.65 + Math.sin(t * Math.PI) * 0.7;
        ell(cx, cy, r, r, (u, v) => {
          const l = -0.5 * u - 0.6 * v + 0.5;
          if (l > 0.75 && t > 0.2 && t < 0.88) return FUR[3];
          if (l > 0.35) return FUR[2];
          if (l > 0.05) return FUR[1];
          return FUR[0];
        });
      }
    });
  }
  function drawEye(cx, cy, blink) {
    if (blink === 2) {
      for (let dx = -3; dx <= 3; dx++) put(cx + dx, cy + (Math.abs(dx) >= 2 ? 0 : 1), K);
      put(cx - 2, cy + 2, FUR[3]); put(cx, cy + 2, FUR[3]); put(cx + 2, cy + 2, FUR[3]);
      return;
    }
    const ry = blink === 1 ? 2.1 : 3.8;
    const rx = 3.8;
    ell(cx, cy, rx + 0.8, ry + 0.8, K);
    ell(cx, cy, rx, ry, (u, v) => {
      if (v > 0.38) return GOLD[4];
      if (v > 0.05) return GOLD[3];
      if (v > -0.45) return GOLD[2];
      return GOLD[1];
    });
    // Vertical cat pupil
    const pw = blink === 1 ? 0.9 : 1.3;
    const ph = blink === 1 ? 1.5 : 3.0;
    ell(cx + 0.2, cy, pw, ph, K);
    if (blink === 0) {
      put(cx - 1.5, cy - 1.5, W); put(cx - 0.5, cy - 1.5, W);
      put(cx - 1.5, cy - 0.5, W);
      put(cx + 1.5, cy + 1.5, GOLD[4]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 4.4;
    const breath = Math.sin(ph * 2) > 0.3 ? -1 : 0;
    const earTwitch = (f >= 8 && f <= 11) ? 1 : (f === 12 ? 2 : 0);
    const blink = (f === 28 || f === 32) ? 1 : (f >= 29 && f <= 31 ? 2 : 0);

    buf.fill(0);
    target = buf;

    // 1. Long graceful sweeping black tail behind body
    drawTail(sway);

    // 2. Back haunch / curved seated torso
    commitPart(() => {
      // Rounded haunch on left-bottom
      ell(33, 50, 12.5, 11.5, furShade);
      // Tapered graceful chest & back
      ell(38, 43 + breath * 0.4, 10.5, 13.5, furShade);
      // Velvet sheen arc on upper haunch
      ell(27, 46, 3.2, 4.8, (u, v) => Math.hypot(u, v) < 0.7 ? FUR[4] : FUR[3]);
    });

    // 3. Cute tucked front legs & rounded paws
    commitPart(() => {
      // Rear-left hind paw peeking out
      ell(25, 58.5, 4.6, 2.8, furShade);
      // Left front leg
      ell(36, 51, 3.5, 8.2, furShade);
      ell(36, 59, 3.8, 2.5, furShade);
      put(34, 60, K); put(37, 60, K);
      // Right front leg
      ell(45, 51, 3.5, 8.2, furShade);
      ell(46, 59, 3.9, 2.5, furShade);
      put(44, 60, K); put(47, 60, K);
      // Velvet highlight along front shins
      put(35, 48, FUR[3]); put(35, 49, FUR[3]); put(35, 50, FUR[3]);
      put(44, 48, FUR[3]); put(44, 49, FUR[3]); put(44, 50, FUR[3]);
    });

    // 4. Red collar + glossy golden bell
    commitPart(() => {
      for (let x = 29; x <= 48; x++) {
        const u = (x - 38.5) / 9.5;
        const cy = 34.5 + (1 - u * u) * 3.8 + breath * 0.5;
        const c = u < -0.35 ? COLLAR[3] : (u > 0.45 ? COLLAR[0] : (u > 0.1 ? COLLAR[1] : COLLAR[2]));
        put(x, cy - 1, c);
        put(x, cy, c);
        put(x, cy + 1, u > 0.2 ? COLLAR[0] : COLLAR[1]);
      }
      // Subtle collar stitch sheen
      put(33, 35 + breath * 0.5, COLLAR[3]); put(34, 36 + breath * 0.5, COLLAR[3]);
      // Little gold bell hanging right below center
      const bx = 42, by = 40.5 + breath * 0.5;
      ell(bx, by, 3.1, 3.1, (u, v) => {
        if (v > 0.35 && Math.abs(u) < 0.7) return BELL[0];
        if (u < -0.2 && v < -0.1) return BELL[3];
        if (u + v < 0.2) return BELL[2];
        return BELL[1];
      });
      put(bx, by + 1, K); put(bx - 1, by - 1, W);
    });

    // 5. Head & pointed ears
    commitPart(() => {
      const hy = 23 + breath * 0.5;
      // Left ear (back-left, tall & sharp)
      tri([26 - earTwitch, 8 + earTwitch], [25, 22 + breath * 0.5], [35, 16 + breath * 0.5], (w1, w2, w3) =>
        w1 > 0.45 ? FUR[3] : (w2 > 0.4 ? FUR[1] : FUR[2])
      );
      tri([28 - earTwitch, 12 + earTwitch], [27.5, 20 + breath * 0.5], [33, 17 + breath * 0.5], (w1, w2, w3) =>
        w1 > 0.45 ? EAR_IN[2] : (w3 > 0.4 ? EAR_IN[1] : EAR_IN[0])
      );
      // Right ear (front-right, tall & perky)
      tri([49, 9 + breath * 0.5], [40, 16 + breath * 0.5], [52, 22 + breath * 0.5], (w1, w2, w3) =>
        w1 > 0.45 ? FUR[2] : (w3 > 0.5 ? FUR[0] : FUR[1])
      );
      tri([48, 12.5 + breath * 0.5], [42.5, 17 + breath * 0.5], [49.5, 20.5 + breath * 0.5], (w1, w2, w3) =>
        w1 > 0.45 ? EAR_IN[2] : EAR_IN[1]
      );
      // Plush cheek-rounded head
      ell(39, hy, 13.5, 11.2, furShade);
      // Adorable side cheek tufts
      ell(26, hy + 2.5, 3.0, 2.2, FUR[2]);
      ell(52, hy + 2.5, 2.8, 2.2, FUR[1]);
      // Soft glossy forehead sheen
      ell(34, hy - 6, 4.2, 2.0, FUR[4]);
      put(32, hy - 7, FUR[4]); put(33, hy - 7, FUR[4]);
    });

    // 6. Luminous golden eyes, nose, cute smile & whiskers
    target = buf;
    const hy = 23 + breath * 0.5;
    drawEye(35, hy + 0.5, blink);
    drawEye(46, hy + 0.5, blink);

    // Dainty nose & sweet curved cat mouth
    put(41.5, hy + 4, NOSE); put(42.5, hy + 4, NOSE);
    put(42, hy + 5, K);
    put(40, hy + 6, K); put(41, hy + 6, K);
    put(43, hy + 6, K); put(44, hy + 6, K);
    put(39, hy + 5, K); put(45, hy + 5, K);

    // Crisp subtle sheen whiskers
    for (let k = 0; k < 5; k++) {
      put(28 - k, hy + 4 - (k > 2 ? 1 : 0), FUR[4]);
      put(27 - k, hy + 6 + (k > 2 ? 1 : 0), FUR[3]);
      put(51 + k, hy + 4 - (k > 2 ? 1 : 0), FUR[3]);
      put(51 + k, hy + 6 + (k > 2 ? 1 : 0), FUR[2]);
    }
    // Twinkle on golden bell
    if (f >= 14 && f <= 17) {
      put(42, 39 + breath * 0.5, W); put(41, 39 + breath * 0.5, BELL[3]);
      put(43, 39 + breath * 0.5, BELL[3]);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_black_cat_16bit;
},
function(){
const ani_white_cat_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const FUR = [hex("#979bc2"), hex("#bcc2de"), hex("#dce1f2"), hex("#f2f4fc"), W];
  const PINK = [hex("#c46883"), hex("#eb99b0"), hex("#ffc9d8")];
  const BLUE = [hex("#1a3e85"), hex("#2e73cc"), hex("#5cb2f2"), hex("#a8deff"), hex("#e6f7ff")];
  const BLUSH = hex("#ffccd9");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v));
      }
    }
  }
  function tri(a, b, c, fn) {
    const minY = Math.floor(Math.min(a[1], b[1], c[1]));
    const maxY = Math.ceil(Math.max(a[1], b[1], c[1]));
    const minX = Math.floor(Math.min(a[0], b[0], c[0]));
    const maxX = Math.ceil(Math.max(a[0], b[0], c[0]));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.1) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
        const w2 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) put(x, y, fn(w1, w2, w3));
      }
    }
  }
  function fluffShade(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
    const l = -0.42 * u - 0.52 * v + 0.72 * z;
    if (l > 0.72) return FUR[4];
    if (l > 0.44) return FUR[3];
    if (l > 0.16) return FUR[2];
    if (l > -0.1) return FUR[1];
    return FUR[0];
  }
  function layer(fn, edge = K) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }
  function drawEye(cx, cy, blink) {
    if (blink === 2) {
      for (let dx = -3; dx <= 3; dx++) put(cx + dx, cy + (Math.abs(dx) >= 2 ? 0 : 1), K);
      return;
    }
    const ry = blink === 1 ? 2.0 : 3.7;
    ell(cx, cy, 4.3, ry + 0.7, K);
    ell(cx, cy, 3.6, ry, (u, v) => {
      if (v > 0.35) return BLUE[4];
      if (v > 0.05) return BLUE[3];
      if (v > -0.4) return BLUE[2];
      return BLUE[1];
    });
    ell(cx + 0.1, cy, 1.35, blink === 1 ? 1.4 : 2.6, BLUE[0]);
    put(cx, cy, K); put(cx, cy - 1, K);
    if (blink === 0) {
      put(cx - 1.5, cy - 1.5, W); put(cx - 0.5, cy - 1.5, W);
      put(cx - 1.5, cy - 0.5, W);
      put(cx + 1.5, cy + 1.5, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 4.2;
    const breath = Math.sin(ph * 2) > 0.25 ? -1 : 0;
    const twitch = (f >= 12 && f <= 14) ? 2 : (f === 15 ? 1 : 0);
    const blink = (f === 32 || f === 36) ? 1 : (f >= 33 && f <= 35 ? 2 : 0);

    buf.fill(0);

    // 1. Fluffy billowing white tail curling gracefully in an S-arc on the left
    layer(() => {
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = 27 - Math.sin(t * 2.0) * 13.5 + Math.sin(Math.max(0, t - 0.58) * 6.2) * 3.8 + sway * Math.pow(t, 1.25);
        const cy = 54 - t * 33;
        const r = 4.6 + Math.sin(t * Math.PI) * 1.8 - t * 0.6;
        ell(cx, cy, r, r, fluffShade);
      }
      // Extra fluffy cloud tufts at gracefully curled tip
      const tipX = 27 - Math.sin(2.0) * 13.5 + Math.sin(0.42 * 6.2) * 3.8 + sway;
      ell(tipX + 2, 20, 3.6, 3.2, FUR[4]);
      ell(tipX - 2, 23, 3.2, 2.8, FUR[3]);
    });

    // 2. Plump fluffy seated body & haunch
    layer(() => {
      ell(33, 49, 13.5, 11.8, fluffShade);
      ell(39, 43 + breath * 0.4, 11.2, 13.2, fluffShade);
      // Graceful fluffy white chest mane puffs
      ell(41, 37 + breath * 0.5, 8.2, 6.2, fluffShade);
      ell(38, 39 + breath * 0.5, 4.5, 4.2, FUR[4]);
      ell(44, 39 + breath * 0.5, 4.5, 4.2, FUR[3]);
      ell(41, 41 + breath * 0.5, 3.8, 3.5, FUR[4]);
    });

    // 3. Dainty tucked front paws
    layer(() => {
      ell(25, 58.2, 4.8, 2.9, fluffShade);
      ell(36, 51.5, 3.8, 7.6, fluffShade);
      ell(36, 59, 4.0, 2.6, fluffShade);
      put(34, 60, hex("#8b90b8")); put(37, 60, hex("#8b90b8"));
      ell(45, 51.5, 3.8, 7.6, fluffShade);
      ell(46, 59, 4.0, 2.6, fluffShade);
      put(44, 60, hex("#8b90b8")); put(47, 60, hex("#8b90b8"));
    });

    // 4. Head, fluffy cheek ruffs & pink ears (right ear twitches!)
    layer(() => {
      const hy = 23 + breath * 0.5;
      // Left ear
      tri([26, 8 + breath * 0.5], [24.5, 22 + breath * 0.5], [35, 16 + breath * 0.5], (w1, w2, w3) =>
        w1 > 0.45 ? FUR[4] : (w2 > 0.4 ? FUR[2] : FUR[3])
      );
      tri([28, 12 + breath * 0.5], [27.5, 20 + breath * 0.5], [33, 17 + breath * 0.5], (w1, w2, w3) =>
        w1 > 0.5 ? PINK[2] : (w3 > 0.45 ? PINK[0] : PINK[1])
      );
      // Right ear (twitches gently!)
      tri([49.5 + twitch * 0.9, 8.5 + twitch + breath * 0.5], [40, 16 + breath * 0.5], [52.5, 22 + breath * 0.5], (w1, w2, w3) =>
        w1 > 0.45 ? FUR[3] : (w3 > 0.45 ? FUR[1] : FUR[2])
      );
      tri([48.5 + twitch * 0.7, 12.2 + twitch + breath * 0.5], [42.5, 17 + breath * 0.5], [49.8, 20.5 + breath * 0.5], (w1, w2, w3) =>
        w1 > 0.5 ? PINK[2] : PINK[1]
      );
      // Fluffy oval head with plush side cheeks
      ell(39, hy, 14.0, 11.4, fluffShade);
      ell(25.8, hy + 2.5, 3.6, 2.8, fluffShade);
      ell(52.2, hy + 2.5, 3.4, 2.8, fluffShade);
      // Soft little forehead tuft
      ell(38, hy - 10.5, 2.5, 1.8, FUR[4]);
      ell(41, hy - 10.2, 2.2, 1.5, FUR[3]);
    });

    // 5. Eyes, pink blush, pink nose & smile
    target = buf;
    const hy = 23 + breath * 0.5;
    // Soft rosy cheek blush
    ell(30.5, hy + 4, 2.3, 1.2, BLUSH);
    ell(49.5, hy + 4, 2.3, 1.2, BLUSH);

    drawEye(35, hy + 0.5, blink);
    drawEye(46, hy + 0.5, blink);

    put(41, hy + 4, PINK[1]); put(42, hy + 4, PINK[1]);
    put(41.5, hy + 5, PINK[0]);
    put(39.5, hy + 6, K); put(40.5, hy + 6, K);
    put(42.5, hy + 6, K); put(43.5, hy + 6, K);
    put(38.5, hy + 5, K); put(44.5, hy + 5, K);

    // Delicate whiskers
    for (let k = 0; k < 4; k++) {
      put(28 - k, hy + 4 - (k > 1 ? 1 : 0), FUR[0]);
      put(27 - k, hy + 6 + (k > 2 ? 1 : 0), FUR[1]);
      put(51 + k, hy + 4 - (k > 1 ? 1 : 0), FUR[0]);
      put(51 + k, hy + 6 + (k > 2 ? 1 : 0), FUR[1]);
    }
    // Delicate sparkle near graceful ear
    const sp = (f + 4) % 48;
    if (sp < 6) {
      const r = [0, 1, 2, 2, 1, 0][sp];
      put(56, 13, W);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? hex("#cce8ff") : W;
        put(56 - k, 13, c); put(56 + k, 13, c); put(56, 13 - k, c); put(56, 13 + k, c);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_white_cat_16bit;
},
function(){
const ani_orange_tabby_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const ORG = [hex("#9e3810"), hex("#cc5a16"), hex("#f08526"), hex("#ffb44c"), hex("#ffdc8f")];
  const STR = [hex("#4d1c0c"), hex("#782f12")];
  const CRM = [hex("#c9a985"), hex("#ebd3b5"), hex("#fff6e3")];
  const PINK = [hex("#bf5e72"), hex("#f094a3"), hex("#ffd1d9")];
  const EYE = [hex("#405914"), hex("#7fa326"), hex("#c7d94a"), hex("#fff2a8")];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function tri(a, b, c, fn) {
    const minY = Math.floor(Math.min(a[1], b[1], c[1]));
    const maxY = Math.ceil(Math.max(a[1], b[1], c[1]));
    const minX = Math.floor(Math.min(a[0], b[0], c[0]));
    const maxX = Math.ceil(Math.max(a[0], b[0], c[0]));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.1) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
        const w2 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) put(x, y, fn(w1, w2, w3));
      }
    }
  }
  function furShade(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
    const l = -0.4 * u - 0.5 * v + 0.72 * z;
    if (l > 0.78) return ORG[4];
    if (l > 0.5) return ORG[3];
    if (l > 0.22) return ORG[2];
    if (l > -0.05) return ORG[1];
    return ORG[0];
  }
  function creamShade(u, v) {
    const l = -0.35 * u - 0.55 * v + 0.5;
    return l > 0.65 ? CRM[2] : (l > 0.15 ? CRM[1] : CRM[0]);
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }
  function drawEye(cx, cy, blink) {
    if (blink === 2) {
      for (let dx = -3; dx <= 3; dx++) put(cx + dx, cy + (Math.abs(dx) >= 2 ? 0 : 1), K);
      return;
    }
    const ry = blink === 1 ? 2.0 : 3.5;
    ell(cx, cy, 4.1, ry + 0.7, K);
    ell(cx, cy, 3.4, ry, (u, v) => {
      if (v > 0.35) return EYE[3];
      if (v > -0.05) return EYE[2];
      if (v > -0.45) return EYE[1];
      return EYE[0];
    });
    ell(cx + 0.1, cy, 1.3, blink === 1 ? 1.4 : 2.6, K);
    if (blink === 0) {
      put(cx - 1.3, cy - 1.3, W); put(cx - 0.3, cy - 1.3, W);
      put(cx + 1.3, cy + 1.4, EYE[3]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 4.8;
    const bob = Math.sin(ph * 2) > 0.25 ? -1 : 0;
    const wt = (f % 16 === 3 || f % 16 === 4) ? -1 : 0;
    const blink = (f === 30 || f === 34) ? 1 : (f >= 31 && f <= 33 ? 2 : 0);

    buf.fill(0);

    // 1. Plump ringed orange tabby tail curving gracefully behind body
    layer(() => {
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = 26 - Math.sin(t * 2.05) * 13.5 + Math.sin(Math.max(0, t - 0.56) * 5.8) * 3.8 + sway * Math.pow(t, 1.25);
        const cy = 54 - t * 31;
        const r = 4.1 + Math.sin(t * Math.PI) * 1.1;
        const isStripe = Math.sin(t * 21) > 0.42;
        ell(cx, cy, r, r, (u, v) => {
          if (isStripe && t > 0.12 && t < 0.92) return -u - v > 0.2 ? STR[1] : STR[0];
          return furShade(u, v);
        });
      }
    });

    // 2. Plump round chubby torso + cream belly + tabby back stripes
    layer(() => {
      ell(35, 49, 14.8, 12.2, (u, v, x, y) => {
        // Bold dark brown stripes curving down left back/flank
        if (x < 33 && Math.abs((y - 42) % 6 - 2) < 1.2 && v > -0.6 && v < 0.65) return u < -0.5 ? STR[0] : STR[1];
        return furShade(u, v);
      });
      ell(39, 44 + bob * 0.4, 12.5, 11.8, (u, v, x, y) => {
        if (x < 34 && Math.abs((y - 38) % 5 - 1.8) < 1.1 && v < 0.5) return STR[1];
        return furShade(u, v);
      });
      // Cozy cream chest & round belly bib
      ell(41, 47 + bob * 0.3, 8.2, 9.8, creamShade);
    });

    // 3. Stubby cream-tipped paws tucked nicely in front
    layer(() => {
      ell(25, 58.2, 4.8, 2.9, furShade);
      ell(35, 52.2, 4.0, 7.2, (u, v, x, y) => y >= 56.5 ? creamShade(u, v) : furShade(u, v));
      ell(35, 59, 4.2, 2.6, creamShade);
      put(33, 60, STR[0]); put(36, 60, STR[0]);
      ell(46, 52.2, 4.0, 7.2, (u, v, x, y) => y >= 56.5 ? creamShade(u, v) : furShade(u, v));
      ell(47, 59, 4.2, 2.6, creamShade);
      put(45, 60, STR[0]); put(48, 60, STR[0]);
    });

    // 4. Cute round chubby tabby head + forehead "M" + cheek stripes
    layer(() => {
      const hy = 25 + bob * 0.5;
      // Left ear
      tri([26, 9 + bob * 0.5], [24.5, 22 + bob * 0.5], [35, 17 + bob * 0.5], (w1, w2, w3) =>
        w1 > 0.48 ? ORG[3] : (w2 > 0.45 ? STR[1] : ORG[2])
      );
      tri([28, 12.8 + bob * 0.5], [27.5, 20.5 + bob * 0.5], [33, 17.5 + bob * 0.5], (w1) => w1 > 0.5 ? PINK[2] : PINK[1]);
      // Right ear
      tri([50, 9.5 + bob * 0.5], [40, 17 + bob * 0.5], [53, 22 + bob * 0.5], (w1, w2, w3) =>
        w1 > 0.48 ? ORG[2] : (w3 > 0.45 ? STR[1] : ORG[1])
      );
      tri([48.5, 13 + bob * 0.5], [42.5, 17.5 + bob * 0.5], [50, 20.5 + bob * 0.5], (w1) => w1 > 0.5 ? PINK[2] : PINK[1]);

      // Plump rounded head
      ell(39, hy, 15.0, 12.0, furShade);
      // Side cheek puffs
      ell(25, hy + 3, 3.3, 2.6, ORG[2]);
      ell(53, hy + 3, 3.2, 2.6, ORG[1]);

      // Classic cream muzzle pillows
      ell(40.5, hy + 5.5, 7.6, 5.2, creamShade);

      // Bold dark tabby "M" stripes on forehead
      const fy = hy - 9;
      for (let k = 0; k < 5; k++) {
        put(39.5, fy + k, STR[k < 2 ? 0 : 1]);
        put(36.5 - (k > 2 ? 1 : 0), fy + k + 1, STR[k < 2 ? 0 : 1]);
        put(42.5 + (k > 2 ? 1 : 0), fy + k + 1, STR[k < 2 ? 0 : 1]);
      }
      // Cute horizontal cheek tiger stripes
      for (let k = 0; k < 4; k++) {
        put(26 + k, hy + 1, STR[0]);
        put(25 + k, hy + 4, STR[1]);
        put(52 - k, hy + 1, STR[0]);
        put(53 - k, hy + 4, STR[1]);
      }
    });

    // 5. Eyes, pink nose, smile & twitching whiskers
    target = buf;
    const hy = 25 + bob * 0.5;
    drawEye(34.5, hy + 0.5, blink);
    drawEye(46.5, hy + 0.5, blink);

    // Pink triangle nose + cheerful w-mouth
    put(40, hy + 4, PINK[1]); put(41, hy + 4, PINK[1]);
    put(40.5, hy + 5, PINK[0]);
    put(38, hy + 6, K); put(39, hy + 6.8, K);
    put(42, hy + 6.8, K); put(43, hy + 6, K);
    put(37.5, hy + 5.5, K); put(43.5, hy + 5.5, K);

    // Animated whiskers that twitch playfully!
    for (let k = 0; k < 5; k++) {
      put(26 - k, hy + 4 + (k >= 3 ? wt : 0), K);
      put(25 - k, hy + 6 + (k >= 2 ? 1 : 0), K);
      put(53 + k, hy + 4 + (k >= 3 ? wt : 0), K);
      put(53 + k, hy + 6 + (k >= 2 ? 1 : 0), K);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_orange_tabby_16bit;
},
function(){
const ani_tuxedo_cat_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#181122");
  const W = hex("#ffffff");
  const BLK = [hex("#1e1a2e"), hex("#2e2947"), hex("#443d63"), hex("#5e5682"), hex("#7e75a6")];
  const WHT = [hex("#a6adc7"), hex("#cbd1e6"), hex("#e6e9f5"), W];
  const PINK = [hex("#c4647d"), hex("#f095ad"), hex("#ffd1dc")];
  const EYE = [hex("#1c5934"), hex("#369e4f"), hex("#73d66d"), hex("#d8ffb5")];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function tri(a, b, c, fn) {
    const minY = Math.floor(Math.min(a[1], b[1], c[1]));
    const maxY = Math.ceil(Math.max(a[1], b[1], c[1]));
    const minX = Math.floor(Math.min(a[0], b[0], c[0]));
    const maxX = Math.ceil(Math.max(a[0], b[0], c[0]));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.1) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
        const w2 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) put(x, y, fn(w1, w2, w3));
      }
    }
  }
  function blkShade(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
    const l = -0.42 * u - 0.52 * v + 0.72 * z;
    if (l > 0.82) return BLK[4];
    if (l > 0.5) return BLK[3];
    if (l > 0.22) return BLK[2];
    if (l > -0.05) return BLK[1];
    return BLK[0];
  }
  function whtShade(u, v) {
    const l = -0.35 * u - 0.55 * v + 0.55;
    if (l > 0.65) return WHT[3];
    if (l > 0.3) return WHT[2];
    if (l > -0.05) return WHT[1];
    return WHT[0];
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }
  function drawEye(cx, cy, blink) {
    if (blink === 2) {
      for (let dx = -3; dx <= 3; dx++) put(cx + dx, cy + (Math.abs(dx) >= 2 ? 0 : 1), K);
      return;
    }
    const ry = blink === 1 ? 2.0 : 3.6;
    ell(cx, cy, 4.1, ry + 0.7, K);
    ell(cx, cy, 3.4, ry, (u, v) => {
      if (v > 0.35) return EYE[3];
      if (v > -0.05) return EYE[2];
      if (v > -0.45) return EYE[1];
      return EYE[0];
    });
    ell(cx, cy, 1.3, blink === 1 ? 1.4 : 2.6, K);
    if (blink === 0) {
      put(cx - 1.3, cy - 1.3, W); put(cx - 0.3, cy - 1.3, W);
      put(cx + 1.4, cy + 1.4, EYE[3]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph * 2) * 4.0;
    const tilt = Math.sin(ph) * 0.11;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const blink = (f === 26 || f === 30) ? 1 : (f >= 27 && f <= 29 ? 2 : 0);

    buf.fill(0);

    // 1. Sleek black tail with charming white tip curving gracefully on left
    layer(() => {
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = 26 - Math.sin(t * 2.1) * 12.5 + Math.sin(Math.max(0, t - 0.6) * 6.4) * 3.6 + sway * Math.pow(t, 1.25);
        const cy = 54 - t * 32;
        const r = 3.5 + Math.sin(t * Math.PI) * 0.8;
        const isTip = t > 0.82;
        ell(cx, cy, r, r, (u, v) => isTip ? whtShade(u, v) : blkShade(u, v));
      }
    });

    // 2. Seated tuxedo body + crisp white tuxedo chest bib
    layer(() => {
      ell(36, 48.5, 13.8, 12.2, blkShade);
      ell(36, 42.5, 11.2, 11.5, blkShade);
      // Crisp white tuxedo shirtfront bib
      ell(36.5, 45.5, 6.2, 10.5, whtShade);
      // Soft shoulder sheen
      ell(27, 43, 2.2, 4.0, BLK[3]);
    });

    // 3. Neat symmetrical white-socked front paws lined cleanly together!
    layer(() => {
      // Rear toes peek gently left
      ell(25.5, 58.2, 4.4, 2.8, (u, v, x, y) => x < 24.5 ? whtShade(u, v) : blkShade(u, v));
      // Left front leg (black upper, crisp white sock lower)
      ell(32.5, 51.5, 3.6, 7.6, (u, v, x, y) => y >= 54.5 ? whtShade(u, v) : blkShade(u, v));
      ell(32.5, 59, 3.8, 2.6, whtShade);
      put(30.5, 60, hex("#8f96b8")); put(33.5, 60, hex("#8f96b8"));
      // Right front leg (aligned neatly beside left paw)
      ell(40.5, 51.5, 3.6, 7.6, (u, v, x, y) => y >= 54.5 ? whtShade(u, v) : blkShade(u, v));
      ell(40.5, 59, 3.8, 2.6, whtShade);
      put(38.5, 60, hex("#8f96b8")); put(41.5, 60, hex("#8f96b8"));
    });

    // 4. Head with classic inverted-V "Hachiware" blaze — tilted cutely!
    const pivotX = 36.5, pivotY = 31;
    function rotPut(lx, ly, c) {
      const rx = pivotX + (lx - pivotX) * ca - (ly - pivotY) * sa;
      const ry = pivotY + (lx - pivotX) * sa + (ly - pivotY) * ca;
      put(rx, ry, c);
    }
    const hlay = new Uint32Array(N * N);
    lay.fill(0); target = lay;
    // Draw unrotated head into lay first, then rotate crisply into hlay
    const hy = 23.5;
    tri([23.5, 8.5], [22.5, 22], [32.5, 16.5], (w1) => w1 > 0.45 ? BLK[3] : BLK[1]);
    tri([25.5, 12], [25, 20], [30.5, 17], (w1) => w1 > 0.5 ? PINK[2] : PINK[1]);
    tri([49.5, 8.5], [40.5, 16.5], [50.5, 22], (w1) => w1 > 0.45 ? BLK[2] : BLK[0]);
    tri([47.5, 12], [42.5, 17], [48, 20], (w1) => w1 > 0.5 ? PINK[2] : PINK[1]);

    // Rounded head with iconic inverted-V black/white split!
    ell(36.5, hy, 14.2, 11.4, (u, v, x, y) => {
      const dx = Math.abs(x - 36.5);
      // Inverted-V parting line starting above brow center (36.5, hy - 5.5) flaring out across cheeks
      const splitY = (hy - 5.5) + dx * 0.92;
      if (y >= splitY && y <= hy + 11.5) return whtShade(u, v);
      return blkShade(u, v);
    });
    // Fluffy side cheek puffs
    ell(23, hy + 2.8, 3.0, 2.4, whtShade);
    ell(50, hy + 2.8, 3.0, 2.4, whtShade);
    // Crisp forehead sheen
    ell(31, hy - 6, 3.5, 1.8, BLK[4]);

    // Transfer rotated head pixels (inverse-map so zero holes!)
    for (let y = 4; y <= 39; y++) {
      for (let x = 16; x <= 57; x++) {
        const sx = Math.round(pivotX + (x - pivotX) * ca + (y - pivotY) * sa);
        const sy = Math.round(pivotY - (x - pivotX) * sa + (y - pivotY) * ca);
        if (sx >= 2 && sy >= 2 && sx < N - 2 && sy < N - 2) {
          const c = lay[sy * N + sx];
          if (c) hlay[y * N + x] = c;
        }
      }
    }
    // Outline rotated head onto buf
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (hlay[i]) continue;
        if (hlay[i - 1] || hlay[i + 1] || hlay[i - N] || hlay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (hlay[i]) buf[i] = hlay[i];

    // 5. Eyes, nose, mouth & whiskers following the same cute head tilt!
    target = buf;
    const tx = (lx, ly) => [pivotX + (lx - pivotX) * ca - (ly - pivotY) * sa, pivotY + (lx - pivotX) * sa + (ly - pivotY) * ca];
    const [ex1, ey1] = tx(31, hy + 0.5);
    const [ex2, ey2] = tx(42, hy + 0.5);
    drawEye(ex1, ey1, blink);
    drawEye(ex2, ey2, blink);

    rotPut(36, hy + 4.2, PINK[1]); rotPut(37, hy + 4.2, PINK[1]);
    rotPut(36.5, hy + 5.2, PINK[0]);
    rotPut(34, hy + 6.2, K); rotPut(35, hy + 6.8, K);
    rotPut(38, hy + 6.8, K); rotPut(39, hy + 6.2, K);
    rotPut(33.2, hy + 5.4, K); rotPut(39.8, hy + 5.4, K);

    // Subtle whiskers
    for (let k = 0; k < 4; k++) {
      rotPut(23 - k, hy + 4, K);
      rotPut(22 - k, hy + 6.5, K);
      rotPut(50 + k, hy + 4, K);
      rotPut(51 + k, hy + 6.5, K);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_tuxedo_cat_16bit;
},
function(){
const ani_corgi_dog_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const TAN = [hex("#7d3814"), hex("#b55e1e"), hex("#e38b34"), hex("#ffbc5e"), hex("#ffdfa3")];
  const WHT = [hex("#b8b2bd"), hex("#dfd9e0"), hex("#f5f1f0"), W];
  const PINK = [hex("#ba455c"), hex("#eb7389"), hex("#ffb5c2")];
  const EAR_IN = [hex("#b86b7a"), hex("#eba0aa"), hex("#ffd1d6")];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function tanShade(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
    const l = -0.4 * u - 0.52 * v + 0.72 * z;
    if (l > 0.78) return TAN[4];
    if (l > 0.48) return TAN[3];
    if (l > 0.2) return TAN[2];
    if (l > -0.06) return TAN[1];
    return TAN[0];
  }
  function whtShade(u, v) {
    const l = -0.35 * u - 0.55 * v + 0.52;
    if (l > 0.65) return WHT[3];
    if (l > 0.3) return WHT[2];
    if (l > -0.05) return WHT[1];
    return WHT[0];
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.sin(ph * 2) > 0.35 ? -1 : 0;
    const wag = Math.sin(ph * 4) * 3.8;
    const earB = Math.sin(ph * 2 + 0.5) * 1.4;
    const pant = Math.sin(ph * 2) > 0 ? 1 : 0;

    buf.fill(0);

    // 1. Plump cute little stubby corgi bobtail wagging briskly ("puripuri")!
    layer(() => {
      const tx = 13 + wag * 0.5;
      const ty = 40 + wag * 0.25 + bob * 0.5;
      ell(tx, ty, 4.6, 4.2, (u, v) => v > 0.35 ? whtShade(u, v) : tanShade(u, v));
      ell(tx - 1.2, ty - 1.2, 2.2, 2.0, TAN[4]);
    });

    // 2. Classic chunky "shokupan" toasted-bread rump & barrel body!
    layer(() => {
      // Short sturdy back-far leg peeking behind
      ell(20, 56.5, 4.0, 5.2, whtShade);
      ell(20, 60.5, 4.4, 2.4, whtShade);
      // Plump fluffy rounded corgi rump on left
      ell(22, 46 + bob * 0.4, 12.2, 10.6, (u, v, x, y) => {
        if (y > 51 && x < 26) return whtShade(u, v);
        if (x < 14 && v > 0.1) return whtShade(u, v);
        return tanShade(u, v);
      });
      // Main rounded chunky sausage torso
      ell(33, 46 + bob * 0.4, 15.0, 10.2, (u, v, x, y) => {
        if (y > 49.5 + Math.sin(x * 0.2) * 0.8) return whtShade(u, v);
        return tanShade(u, v);
      });
      // Plush fluffy white chest cloud!
      ell(45, 44.5 + bob * 0.5, 8.8, 9.2, whtShade);
      // Warm toasted-bread highlight across back
      ell(26, 39 + bob * 0.4, 7.5, 2.4, TAN[4]);
    });

    // 3. Cute stubby short corgi legs & white paws
    layer(() => {
      // Back-near short leg
      ell(24, 55.5, 4.5, 5.8, (u, v, x, y) => y >= 54 ? whtShade(u, v) : tanShade(u, v));
      ell(25.5, 60.5, 4.8, 2.5, whtShade);
      put(24, 61.5, hex("#7d6c75")); put(27, 61.5, hex("#7d6c75"));
      // Front-left short leg
      ell(38, 55.5, 3.8, 5.6, whtShade);
      ell(39.5, 60.5, 4.2, 2.5, whtShade);
      put(38, 61.5, hex("#7d6c75")); put(41, 61.5, hex("#7d6c75"));
      // Front-right short leg
      ell(47, 55.2, 3.8, 5.6, whtShade);
      ell(48.5, 60.2, 4.2, 2.5, whtShade);
      put(47, 61.2, hex("#7d6c75")); put(50, 61.2, hex("#7d6c75"));
    });

    // 4. Giant iconic upright fox-like corgi ears + smiling head!
    layer(() => {
      const hy = 27.5 + bob;
      // Left big rounded ear
      ell(35.5 - earB * 0.4, 15.5 + bob + earB * 0.5, 5.8, 9.8, (u, v) => {
        if (Math.hypot(u - 0.1, v - 0.08) < 0.62) return v > 0.25 ? EAR_IN[0] : (u < 0 ? EAR_IN[2] : EAR_IN[1]);
        return tanShade(u, v);
      });
      // Right big rounded ear
      ell(53.5 + earB * 0.4, 16 + bob - earB * 0.4, 5.8, 9.6, (u, v) => {
        if (Math.hypot(u + 0.1, v - 0.08) < 0.62) return v > 0.25 ? EAR_IN[0] : (u < 0 ? EAR_IN[2] : EAR_IN[1]);
        return tanShade(u, v);
      });
      // Broad cheerful cheeks & forehead
      ell(45.5, hy, 13.6, 11.2, (u, v, x, y) => {
        // Classic white corgi blaze running between eyes down to cheeks
        const blazeW = y < hy - 1 ? 2.2 : 6.2 + (y - (hy - 1)) * 0.9;
        if (Math.abs(x - 48.5) < blazeW && y >= hy - 8.5) return whtShade(u, v);
        return tanShade(u, v);
      });
      // Cute plump muzzle snout pointing happily right
      ell(53.5, hy + 4.2, 6.4, 4.8, whtShade);
      // Warm soft tan cheek fluff
      ell(33.5, hy + 3, 3.2, 2.8, TAN[2]);
      ell(36, hy - 7, 3.4, 2.0, TAN[4]);
    });

    // 5. Sparkling dark eyes, tiny eyebrows, shiny black nose & joyful pink tongue!
    target = buf;
    const hy = 27.5 + bob;
    // Cute tiny pale tan eyebrow dots
    ell(42.5, hy - 4.5, 1.5, 1.1, TAN[4]);
    ell(52.0, hy - 4.5, 1.5, 1.1, TAN[4]);

    // Expressive glossy dark eyes
    const drawDogEye = (ex, ey) => {
      ell(ex, ey, 2.7, 2.8, K);
      put(ex - 1, ey - 1, W); put(ex, ey - 1, W);
      put(ex + 1, ey + 1, hex("#7d5c6b"));
    };
    drawDogEye(42.5, hy - 0.5);
    drawDogEye(53.0, hy - 0.5);

    // Shiny black button nose
    ell(55.5, hy + 2.5, 2.6, 1.9, K);
    put(54.5, hy + 1.8, hex("#8e87a8")); put(55.5, hy + 1.8, W);

    // Big happy corgi smile with rosy panting pink tongue!
    put(50.5, hy + 6.5, K); put(51.5, hy + 7.2, K);
    put(52.5, hy + 7.5, K); put(56.5, hy + 7.2, K); put(57.5, hy + 6.2, K);
    ell(54.2, hy + 8.5 + pant * 0.5, 2.6, 2.4 + pant * 0.4, (u, v) =>
      v > 0.35 ? PINK[0] : (u < 0 ? PINK[2] : PINK[1])
    );
    // Crisp mouth crease above tongue
    put(53, hy + 6.8, K); put(54, hy + 6.8, K); put(55, hy + 6.8, K);
    put(54, hy + 7.6, PINK[0]);

    // Subtle rump cheer sparkle/motion puffs when tail wags fast
    if (f % 12 < 4) {
      put(7, 36 + bob, WHT[2]); put(6, 38 + bob, WHT[1]);
    } else if (f % 12 < 8) {
      put(8, 34 + bob, WHT[2]); put(6, 35 + bob, WHT[1]);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_corgi_dog_16bit;
}
]);
