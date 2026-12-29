window.pixelBatch("7291-hi",[
function(){
const kiwi_mint_agua_glass_hi = (() => {
  // 緑の種が可愛いキウイミント水　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const liqBuf = new Uint32Array(N * N);
  const liqMask = new Uint8Array(N * N);
  const staticGlass = new Uint32Array(N * N);
  const staticOcc = new Uint8Array(N * N);
  const staticLiq = new Uint32Array(N * N);
  const staticLiqMask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.65) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function blendHex(a, b, k) {
    const t = clamp(k, 0, 1);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    const r = (ar + (br - ar) * t) | 0;
    const g = (ag + (bg - ag) * t) | 0;
    const bl = (ab + (bb - ab) * t) | 0;
    return (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
  }

  const outGlassD = hex("#13252c");
  const outGlassM = hex("#264c58");
  const outGlassL = hex("#457882");
  const outLeaf = hex("#143422");

  const rGlass = R("#214a56", "#397282", "#5ea4b0", "#8ecfd4", "#bfe9eb", "#dff7f7", "#ffffff");
  const rLiq = R("#1a4d1a", "#266e1d", "#3c9420", "#61bc26", "#8edb2f", "#b6ec44", "#d6f768", "#ecfd9d");
  const rKiwiFlesh = R("#1b5218", "#2d7b1e", "#4da624", "#78cc2b", "#a4e646", "#ccf56d");
  const rKiwiCore = R("#8ab85b", "#bdda85", "#e2f0b3", "#f6fad9");
  const rKiwiSkin = R("#3d2717", "#634022", "#87592d");
  const rMint = R("#143d29", "#1d5d33", "#2b8038", "#47a841", "#70c954", "#a3e272", "#d0f5a0");
  const rIce = R("#6aa6b8", "#8ec8d6", "#b6e4ec", "#d9f4f8", "#f3fdfe", "#ffffff");
  const seedDark = hex("#161f16");
  const seedHi = hex("#4f6148");
  const white = hex("#ffffff");
  const paleMint = hex("#eaffde");

  // Glass geometry helpers (centered slightly left so mint sprig balances composition)
  const cx = 77;
  const yTop = 38;
  const yBot = 140;
  function halfW(y) {
    const t = clamp((y - yTop) / (yBot - yTop), 0, 1);
    return 35 - 7.5 * t;
  }
  function drawKiwiSlice(scx, scy, rx, ry, rot, target, tag) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const invRx = 1 / rx, invRy = 1 / ry;
    const y0 = Math.max(4, Math.floor(scy - Math.max(rx, ry) - 2));
    const y1 = Math.min(N - 5, Math.ceil(scy + Math.max(rx, ry) + 2));
    const x0 = Math.max(4, Math.floor(scx - Math.max(rx, ry) - 2));
    const x1 = Math.min(N - 5, Math.ceil(scx + Math.max(rx, ry) + 2));
    for (let y = y0; y <= y1; y++) {
      const dy = y - scy;
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = x - scx;
        const ux = (dx * ca + dy * sa) * invRx;
        const uy = (-dx * sa + dy * ca) * invRy;
        const d2 = ux * ux + uy * uy;
        if (d2 > 1.06) continue;
        const d = Math.sqrt(d2);
        const idx = row + x;
        const ang = Math.atan2(uy, ux);
        const rc = 0.5 + 0.5 * Math.cos(ang * 14);
        const rays = rc * rc * rc;
        let col;
        if (d > 0.93) {
          col = pick(rKiwiSkin, 0.35 + 0.5 * (1 - uy * 0.5) - ux * 0.25, x, y, 0.5);
        } else if (d < 0.28 + 0.08 * rays) {
          const coreL = clamp(0.88 - d * 1.1 + 0.14 * rays - uy * 0.12, 0, 1);
          col = pick(rKiwiCore, coreL, x, y, 0.45);
        } else {
          const f = clamp(0.58 + (1 - d) * 0.26 + rays * 0.18 - ux * 0.14 - uy * 0.18, 0, 1);
          col = pick(rKiwiFlesh, f, x, y, 0.55);
          if (rays > 0.86 && d < 0.78) col = blendHex(col, rKiwiCore[2], 0.45);
        }
        target[idx] = col;
        if (tag) tag[idx] = 2;
      }
    }
    // Draw crisp ring of glossy seeds
    const seedCount = 14;
    for (let s = 0; s < seedCount; s++) {
      const a = (s / seedCount) * Math.PI * 2 + rot * 0.2;
      const sr = 0.48 + (s % 2) * 0.05;
      const lx = Math.cos(a) * rx * sr;
      const ly = Math.sin(a) * ry * sr;
      const sx = scx + lx * ca - ly * sa;
      const sy = scy + lx * sa + ly * ca;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > 1) continue;
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          if (px > 3 && px < N - 4 && py > 3 && py < N - 4) {
            const idx = py * N + px;
            if (target[idx]) target[idx] = (dx === 0 && dy === -1) ? seedHi : seedDark;
          }
        }
      }
    }
  }

  function drawIceCube(icx, icy, sz, ang, target) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const invS = 1 / sz;
    const pad = Math.ceil(sz * 1.38) + 1;
    const y0 = Math.max(4, Math.floor(icy - pad));
    const y1 = Math.min(N - 5, Math.ceil(icy + pad));
    const x0 = Math.max(4, Math.floor(icx - pad));
    const x1 = Math.min(N - 5, Math.ceil(icx + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - icy;
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = x - icx;
        const ux = (dx * ca + dy * sa) * invS;
        const uy = (-dx * sa + dy * ca) * invS;
        const qx = Math.max(Math.abs(ux) - 0.68, 0);
        const qy = Math.max(Math.abs(uy) - 0.68, 0);
        const sdf2 = qx * qx + qy * qy;
        if (sdf2 > 0.0784) continue;
        const sdf = Math.sqrt(sdf2) - 0.28;
        const idx = row + x;
        const edge = clamp(-sdf * 4.5, 0, 1);
        let l = 0.55 - ux * 0.25 - uy * 0.35;
        if (ux + uy < -0.58 && ux + uy > -1.05) l += 0.38;
        if (edge < 0.28) l += 0.24;
        if (uy > 0.55 && edge < 0.4) l -= 0.28;
        const iceCol = pick(rIce, l, x, y, 0.5);
        target[idx] = target[idx] ? (l > 0.72 || edge < 0.26 ? iceCol : blendHex(target[idx], iceCol, 0.52)) : iceCol;
      }
    }
  }

  function drawMintLeaf(mx, my, len, wid, ang, sway, target, tag) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const invL = 1 / len;
    const pad = Math.ceil(len * 1.15) + 3;
    const y0 = Math.max(4, Math.floor(my - pad)), y1 = Math.min(N - 5, Math.ceil(my + pad));
    const x0 = Math.max(4, Math.floor(mx - pad)), x1 = Math.min(N - 5, Math.ceil(mx + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - my;
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = x - mx;
        const lx = dx * ca + dy * sa;
        const t = lx * invL;
        if (t < -0.05 || t > 1.04) continue;
        const tc = t < 0 ? 0 : t > 1 ? 1 : t;
        const ly = -dx * sa + dy * ca - Math.sin(tc * Math.PI) * sway;
        const ser = 1 + 0.14 * Math.sin(t * 31.416);
        const half = wid * Math.sin(Math.sqrt(tc) * 0.65 * Math.PI + tc * 0.35 * Math.PI) * ser;
        if (Math.abs(ly) > half) continue;
        const idx = row + x;
        const nSide = ly / (half + 0.01);
        const vein = Math.abs(ly) < 1.1 ? -0.22 : (Math.sin((t * 6.5 - Math.abs(nSide) * 2.2) * Math.PI) > 0.86 ? 0.14 : 0);
        const l = clamp(0.45 + t * 0.32 - nSide * 0.26 + vein, 0, 1);
        target[idx] = pick(rMint, l, x, y, 0.55);
        tag[idx] = 3;
      }
    }
  }

  // Seed list suspended inside liquid
  const seeds = [];
  for (let i = 0; i < 16; i++) {
    seeds.push({
      ox: (hash2(i, 7) - 0.5) * 44,
      oy: 64 + hash2(i, 19) * 60,
      ph: hash2(i, 31) * Math.PI * 2,
      sp: 1 + (i % 2)
    });
  }
  const bubbles = [];
  for (let i = 0; i < 14; i++) {
    bubbles.push({
      ox: (hash2(i + 40, 3) - 0.5) * 48,
      base: hash2(i + 40, 11),
      r: i % 4 === 0 ? 2 : 1
    });
  }

  // Precompute static rear glass wall and base liquid gradient once at init
  for (let y = yTop - 6; y <= yBot + 4; y++) {
    const hw = halfW(y);
    const tY = (y - yTop) / (yBot - yTop);
    for (let x = Math.floor(cx - hw - 3); x <= Math.ceil(cx + hw + 3); x++) {
      const dx = x - cx;
      if (y < yTop) {
        if (Math.hypot(dx / (hw + 2), (y - yTop) / 7.5) > 1) continue;
      } else if (y > yBot - 6) {
        if (Math.hypot(dx / (hw + 0.8), (y - (yBot - 6)) / 9.5) > 1) continue;
      } else if (Math.abs(dx) > hw + 1) continue;
      const idx = y * N + x;
      const nx = dx / (hw + 0.5);
      let gL = 0.65 - nx * 0.25 + (tY > 0.85 ? -0.18 : 0);
      if (y < yTop + 6) {
        const innerEll = Math.hypot(dx / (hw - 2.5), (y - yTop) / 5.2);
        gL = innerEll < 1 ? 0.80 - nx * 0.16 : 0.92 - Math.abs(nx) * 0.28;
      }
      staticGlass[idx] = pick(rGlass, clamp(gL, 0, 1), x, y, 0.45);
      staticOcc[idx] = 1;
    }
  }
  for (let y = 50; y <= yBot - 11; y++) {
    const hw = halfW(y) - 3.6;
    const tY = clamp((y - 50) / (yBot - 11 - 50), 0, 1);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      if (y > yBot - 19 && Math.hypot(dx / hw, (y - (yBot - 19)) / 7.5) > 1) continue;
      const nx = dx / hw;
      const depth = clamp(0.92 - tY * 0.72 - Math.abs(nx) * 0.18 + (nx < -0.35 ? 0.12 : 0), 0, 1);
      const idx = y * N + x;
      staticLiq[idx] = pick(rLiq, depth, x, y, 0.6);
      staticLiqMask[idx] = 1;
    }
  }

  function render(t) {
    buf.set(staticGlass.subarray(30 * N, 146 * N), 30 * N);
    occ.set(staticOcc.subarray(30 * N, 146 * N), 30 * N);
    buf.fill(0, 12 * N, 30 * N);
    occ.fill(0, 12 * N, 30 * N);
    const p = t / 48;
    const ang = p * Math.PI * 2;
    const bob1 = Math.sin(ang) * 2.2;
    const bob2 = Math.cos(ang) * 1.8;
    const leafSway = Math.sin(ang + 0.7) * 2.4;

    // 1. Rear mint sprig leaves
    drawMintLeaf(cx + 12, 41, 28, 12, -1.25 + leafSway * 0.025, leafSway * 0.5, buf, occ);
    drawMintLeaf(cx + 18, 42, 30, 13, -0.52 + leafSway * 0.03, leafSway * 0.7, buf, occ);

    // 2. Vibrant liquid volume with gentle wavy meniscus surface (copy tight rows only!)
    const liqY = 50;
    const copyStart = (liqY - 4) * N, copyEnd = (yBot - 10) * N;
    liqBuf.set(staticLiq.subarray(copyStart, copyEnd), copyStart);
    liqMask.set(staticLiqMask.subarray(copyStart, copyEnd), copyStart);
    const hwTop = halfW(liqY) - 3.6;
    for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
      const dx = x - cx;
      const wave = Math.sin(dx * 0.11 + ang) * 1.4;
      const topSurf = liqY + wave + Math.sqrt(Math.max(0, 1 - (dx / hwTop) * (dx / hwTop))) * 2.5 - 2.5;
      if (topSurf < liqY) {
        const nx = dx / hwTop;
        const colTop = pick(rLiq, clamp(0.92 - Math.abs(nx) * 0.18 + (nx < -0.35 ? 0.12 : 0), 0, 1), x, Math.floor(topSurf), 0.5);
        for (let y = Math.floor(topSurf); y < liqY; y++) {
          const idx = y * N + x;
          liqBuf[idx] = colTop;
          liqMask[idx] = 1;
        }
      } else {
        for (let y = liqY; y < Math.ceil(topSurf); y++) {
          liqMask[y * N + x] = 0;
        }
      }
    }

    // 4. Floating kiwi slices & ice cubes inside liquid mask
    drawKiwiSlice(cx + 12, 76 + bob2 * 0.8, 17, 15, 0.35 + Math.sin(ang) * 0.04, liqBuf, null);
    drawIceCube(cx + 11, 86 + bob1, 12.5, 0.22 + Math.sin(ang + 1) * 0.06, liqBuf);
    drawIceCube(cx - 10, 68 + bob2, 11.5, -0.30 + Math.cos(ang) * 0.05, liqBuf);
    drawKiwiSlice(cx - 7, 108 + bob1 * 0.65, 20, 18, -0.18 + Math.cos(ang) * 0.03, liqBuf, null);
    drawIceCube(cx + 14, 113 + bob2 * 0.5, 9.5, 0.48, liqBuf);

    // Floating extra seeds
    for (const s of seeds) {
      const sx = Math.round(cx + s.ox + Math.sin(ang * s.sp + s.ph) * 2.2);
      const sy = Math.round(s.oy + Math.cos(ang * s.sp + s.ph) * 3.0);
      for (let dy = 0; dy <= 1; dy++) {
        for (let dx = 0; dx <= 1; dx++) {
          const idx = (sy + dy) * N + (sx + dx);
          if (liqMask[idx]) liqBuf[idx] = (dx === 0 && dy === 0) ? seedHi : seedDark;
        }
      }
    }

    // Rising fizz bubbles
    for (const b of bubbles) {
      const frac = (b.base + p) % 1;
      const by = Math.round(yBot - 22 - frac * 70);
      const bx = Math.round(cx + b.ox + Math.sin(frac * Math.PI * 4 + b.base * 12) * 2.4);
      const idx = by * N + bx;
      if (liqMask[idx]) {
        liqBuf[idx] = paleMint;
        if (b.r === 2) {
          if (liqMask[idx + 1]) liqBuf[idx + 1] = white;
          if (liqMask[idx + N]) liqBuf[idx + N] = rLiq[6];
        }
      }
    }

    // Composite masked liquid over rear glass (tight rect only!)
    for (let y = liqY - 5; y <= yBot - 11; y++) {
      const row = y * N;
      for (let x = 40; x <= 116; x++) {
        const idx = row + x;
        if (liqMask[idx]) buf[idx] = liqBuf[idx];
      }
    }

    // Top bright liquid meniscus ellipse highlight
    for (let x = Math.floor(cx - halfW(liqY) + 5); x <= Math.ceil(cx + halfW(liqY) - 5); x++) {
      const dx = x - cx;
      const hw = halfW(liqY) - 4;
      const wave = Math.sin(dx * 0.11 + ang) * 1.4;
      const my = Math.round(liqY + wave + Math.sqrt(Math.max(0, 1 - (dx / hw) * (dx / hw))) * 2.5 - 2.5);
      const idx = my * N + x;
      if (liqMask[idx]) {
        buf[idx] = rLiq[7];
        if (liqMask[idx - N]) buf[idx - N] = paleMint;
      }
    }

    // 5. Foreground crisp mint leaf draping slightly over glass rim
    drawMintLeaf(cx + 15, 44, 24, 10, 0.25 + leafSway * 0.025, leafSway * 0.6, buf, occ);

    // 6. Glass refraction base pedestal + curved side highlights + traveling glint
    for (let y = yBot - 15; y <= yBot + 4; y++) {
      const hw = halfW(y);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const dx = x - cx;
        const dB = Math.hypot(dx / (hw + 0.5), (y - (yBot - 6)) / 9.2);
        if (y > yBot - 6 && dB > 1) continue;
        if (y <= yBot - 6 && Math.abs(dx) > hw) continue;
        const idx = y * N + x;
        if (y >= yBot - 12) {
          const nx = dx / hw;
          const gl = clamp(0.42 + (y < yBot - 6 ? 0.34 : 0.08) + (Math.abs(nx) > 0.62 ? 0.25 : 0) - (y > yBot - 2 ? 0.22 : 0), 0, 1);
          buf[idx] = blendHex(buf[idx] || rGlass[2], pick(rGlass, gl, x, y, 0.45), 0.72);
          occ[idx] = 1;
        }
      }
    }
    // Elliptical glass mouth rim front arc
    for (let a = 0; a <= 180; a++) {
      const rad = (a / 180) * Math.PI;
      const hw = halfW(yTop) + 0.8;
      const rx = Math.round(cx + Math.cos(rad) * hw);
      const ry = Math.round(yTop + Math.sin(rad) * 6.4);
      const idx = ry * N + rx;
      buf[idx] = white;
      if (occ[idx - N]) buf[idx - N] = rGlass[5];
      occ[idx] = 1;
    }
    // Glass side vertical bevel sheen & traveling diagonal reflection
    const glintPos = ((p * 1.4) % 1.4) - 0.2;
    for (let y = yTop + 4; y <= yBot - 9; y++) {
      const hw = halfW(y);
      const tY = (y - yTop) / (yBot - yTop);
      const lx = Math.round(cx - hw + 6.5);
      const lx2 = Math.round(cx - hw + 11);
      const rx = Math.round(cx + hw - 5.5);
      for (let w = 0; w < 3; w++) {
        const iL = y * N + lx + w;
        if (occ[iL]) buf[iL] = w === 1 ? white : rGlass[5];
      }
      if (occ[y * N + lx2] && (y % 5 !== 0)) buf[y * N + lx2] = blendHex(buf[y * N + lx2], white, 0.55);
      if (occ[y * N + rx]) buf[y * N + rx] = rGlass[4];
      // Sweeping diagonal glint across glass surface
      const diag = Math.abs(tY - glintPos);
      if (diag < 0.065) {
        const gx = Math.round(cx - hw * 0.4 + (tY - 0.5) * 26);
        for (let k = -2; k <= 2; k++) {
          const gi = y * N + gx + k;
          if (occ[gi]) buf[gi] = blendHex(buf[gi], white, 0.72 * (1 - diag / 0.065));
        }
      }
    }

    // Little sparkle cross near upper-right glass rim
    const sp = Math.max(0, Math.sin(ang * 2 - 0.8));
    if (sp > 0.35) {
      const sx = cx + 24, sy = 56;
      const sr = Math.round(sp * 5.5);
      for (let k = -sr; k <= sr; k++) {
        buf[sy * N + sx + k] = white;
        buf[(sy + k) * N + sx] = white;
        occ[sy * N + sx + k] = 4;
        occ[(sy + k) * N + sx] = 4;
      }
    }

    // 7. Selective crisp outline (tight bbox around glass + sprig)
    out.fill(0, 0, 12 * N);
    out.fill(0, 149 * N);
    for (let y = 12; y <= 148; y++) {
      const row = y * N;
      out.fill(0, row, row + 34);
      out.fill(0, row + 129, row + N);
      for (let x = 34; x <= 128; x++) {
        const i = row + x;
        if (buf[i]) {
          out[i] = buf[i];
          continue;
        }
        const n1 = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        const n2 = buf[i - 2] || buf[i + 2] || buf[i - 2 * N] || buf[i + 2 * N];
        if (n1 || (n2 && y > 82)) {
          const tg = occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N] || occ[i + 2 * N];
          if (tg === 4) { out[i] = rGlass[2]; continue; }
          if (tg === 3) out[i] = outLeaf;
          else if (y > 118) out[i] = outGlassD;
          else if (y < 42) out[i] = outGlassL;
          else out[i] = outGlassM;
        } else {
          out[i] = 0;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kiwi_mint_agua_glass_hi;
},
function(){
const electric_bean_roaster_hi = (() => {
  // 卓上の小型電動コーヒー焙煎機　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.6) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function blendHex(a, b, k) {
    const t = clamp(k, 0, 1);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t) | 0) | (((ag + (bg - ag) * t) | 0) << 8) | (((ab + (bb - ab) * t) | 0) << 16)) >>> 0;
  }

  const outD = hex("#18131d");
  const outM = hex("#2e2438");
  const outBrass = hex("#3d1c10");

  const rBody = R("#1a1826", "#252438", "#353752", "#4c5273", "#6a7396", "#919bbd", "#b9c3dc");
  const rDeck = R("#2d324a", "#434c6b", "#647294", "#8a9ab8", "#b2c2d9", "#d8e3f0");
  const rCopper = R("#451e12", "#6e2e14", "#9c4717", "#c9661c", "#e88b26", "#ffb247", "#ffd87f", "#fff2ba");
  const rHeat = R("#8f1e0e", "#c93f10", "#f26c16", "#ff9e24", "#ffd55c", "#fff5a8");
  const rBean = R("#26120b", "#3d1e12", "#5c2e19", "#7d4121", "#a35b2c", "#c97a3e");
  const rGlass = R("#28394f", "#456482", "#6c93b0", "#9cc2d9", "#cce5f2", "#eef9ff", "#ffffff");
  const rSmoke = R("#8e8d9c", "#b0aebc", "#cfced9", "#e8e7ee", "#faf9fc");

  // Coffee beans orbiting inside tilted drum
  const beans = [];
  for (let i = 0; i < 22; i++) {
    beans.push({
      u: (hash2(i, 5) - 0.5) * 44,
      ph: hash2(i, 17) * Math.PI * 2,
      rad: 5 + hash2(i, 29) * 14,
      ang0: hash2(i, 41) * Math.PI,
      sp: i % 3 === 0 ? 2 : 1
    });
  }

  // Drum coordinate frame: centered at (80, 74), tilted -34 deg (bottom-left to top-right)
  const dcx = 80, dcy = 74;
  const tilt = -0.58;
  const ca = Math.cos(tilt), sa = Math.sin(tilt);
  const drumLen = 35; // half-length along axis u
  const drumRad = 22.5; // radius perpendicular v

  function drawBean(bx, by, rot, shadeOffset, target) {
    const cb = Math.cos(rot), sb = Math.sin(rot);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const px = Math.round(bx + dx), py = Math.round(by + dy);
        if (px < 4 || px > N - 5 || py < 4 || py > N - 5) continue;
        const ux = (dx * cb + dy * sb) / 4.4;
        const uy = (-dx * sb + dy * cb) / 3.2;
        const d = Math.hypot(ux, uy);
        if (d > 1) continue;
        const cleft = Math.abs(uy - Math.sin(ux * 2.1) * 0.25) < 0.20 && Math.abs(ux) < 0.72;
        const l = cleft ? 0.08 : clamp(0.55 - ux * 0.28 - uy * 0.35 + shadeOffset, 0, 1);
        target[py * N + px] = pick(rBean, l, px, py, 0.35);
      }
    }
  }

  function renderStaticBase(base, baseTag) {
    // Base housing (solid desktop unit with sloped brushed silver top deck)
    for (let y = 96; y <= 146; y++) {
      for (let x = 22; x <= 142; x++) {
        // Trapezoidal footprint + rounded feet
        if (y >= 140) {
          const inLeftFoot = x >= 28 && x <= 44;
          const inRightFoot = x >= 118 && x <= 136;
          if (!inLeftFoot && !inRightFoot) continue;
          base[y * N + x] = y > 143 ? rBody[0] : rBody[1];
          baseTag[y * N + x] = 1;
          continue;
        }
        const tY = (y - 96) / 44;
        const xL = y < 114 ? 26 + (114 - y) * 0.6 : 24;
        const xR = y < 114 ? 136 - (114 - y) * 0.35 : 139;
        if (x < xL || x > xR) continue;
        const idx = y * N + x;
        if (y < 114) {
          // Brushed metallic upper deck
          const slope = 0.65 - (x - 80) * 0.004 - (y - 102) * 0.02;
          const streak = (hash2(0, y) - 0.5) * 0.14;
          base[idx] = pick(rDeck, slope + streak, x, y, 0.45);
          baseTag[idx] = 1;
        } else {
          // Dark slate front panel with rounded corners
          if (y > 136 && (x < 28 || x > 135)) continue;
          const bevel = y < 118 ? 0.25 : y > 134 ? -0.25 : 0;
          const panelL = 0.32 - (y - 114) * 0.008 - Math.abs(x - 76) * 0.0018 + bevel;
          base[idx] = pick(rBody, panelL, x, y, 0.5);
          baseTag[idx] = 1;
        }
      }
    }
    // Recessed chaff tray drawer slot on left-front
    for (let y = 123; y <= 135; y++) {
      for (let x = 35; x <= 96; x++) {
        const idx = y * N + x;
        if (y === 123 || y === 135 || x === 35 || x === 96) base[idx] = rBody[0];
        else if (y === 127 || y === 128) base[idx] = rDeck[x < 78 ? 4 : 2];
        else base[idx] = rBody[1];
      }
    }
    // Rear cradle support posts
    for (let y = 84; y <= 106; y++) {
      for (let x = 36; x <= 48; x++) {
        base[y * N + x] = pick(rDeck, 0.52 - (x - 36) * 0.03, x, y, 0.4);
        baseTag[y * N + x] = 1;
      }
      for (let x = 114; x <= 126; x++) {
        base[y * N + x] = pick(rDeck, 0.42 - (x - 114) * 0.03, x, y, 0.4);
        baseTag[y * N + x] = 1;
      }
    }
    // Brass dial rim around knob at (114, 127)
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.2) continue;
        const idx = (127 + dy) * N + (114 + dx);
        if (d > 6.2) base[idx] = pick(rBody, 0.16 - dy * 0.05, 114 + dx, 127 + dy, 0.3);
        else base[idx] = pick(rCopper, 0.62 - dx * 0.05 - dy * 0.06, 114 + dx, 127 + dy, 0.4);
      }
    }
  }

  const staticBuf = new Uint32Array(N * N);
  const staticTag = new Uint8Array(N * N);
  renderStaticBase(staticBuf, staticTag);

  function render(t) {
    buf.set(staticBuf);
    tag.set(staticTag);
    const p = t / 48;
    const ang = p * Math.PI * 2;
    const heatPulse = 0.5 + 0.5 * Math.sin(ang * 2);

    // Heating bed warm glow strip directly under drum on top deck
    for (let y = 98; y <= 112; y++) {
      for (let x = 50; x <= 108; x++) {
        const dx = (x - 79) / 28, dy = (y - 105) / 6.5;
        const d = Math.hypot(dx, dy);
        if (d > 1) continue;
        const hl = clamp((1 - d) * (0.72 + 0.25 * heatPulse) + (y < 103 ? 0.1 : 0), 0, 1);
        buf[y * N + x] = pick(rHeat, hl, x, y, 0.55);
      }
    }
    // Small glowing power LED beside dial
    const ledOn = Math.sin(ang * 2) > -0.35;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        buf[(120 + dy) * N + (101 + dx)] = ledOn ? rHeat[4] : rHeat[1];
      }
    }

    // Dial indicator notch gently pulsing
    buf[124 * N + 114] = rCopper[7];
    buf[125 * N + 115] = rCopper[7];

    // Chimney exhaust spout extending upper-right from drum cap
    for (let s = 0; s <= 24; s++) {
      const cx = 109 + s * 0.48;
      const cy = 44 - s * 0.85;
      const hw = 7.5 - s * 0.1;
      for (let k = -hw; k <= hw; k++) {
        const px = Math.round(cx + k * 0.88);
        const py = Math.round(cy + k * 0.48);
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        const l = clamp(0.66 - (k / hw) * 0.34 + (s > 18 ? 0.15 : 0), 0, 1);
        buf[py * N + px] = pick(rDeck, l, px, py, 0.45);
        tag[py * N + px] = 1;
      }
    }

    // Gentle curling wisps of aromatic coffee smoke rising from chimney
    for (let i = 0; i < 6; i++) {
      const frac = (p + i / 6) % 1;
      const sy = 22 - frac * 14;
      const sx = 122 + Math.sin(frac * Math.PI * 2 + ang + i) * 5.5 + frac * 7;
      const sr = 2.6 + Math.sin(frac * Math.PI) * 3.8;
      if (sr < 1.2) continue;
      for (let dy = -Math.ceil(sr); dy <= Math.ceil(sr); dy++) {
        for (let dx = -Math.ceil(sr); dx <= Math.ceil(sr); dx++) {
          const d = Math.hypot(dx, dy) / sr;
          if (d > 1) continue;
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
          const l = clamp(0.95 - d * 0.45 - frac * 0.38 - dy * 0.08, 0, 1);
          buf[py * N + px] = pick(rSmoke, l, px, py, 0.55);
          tag[py * N + px] = 3;
        }
      }
    }

    // Tilted cylindrical glass drum interior (warm amber bounce + glass tint)
    const drumMask = new Uint8Array(N * N);
    const drumBuf = new Uint32Array(N * N);
    for (let y = 30; y <= 116; y++) {
      for (let x = 32; x <= 130; x++) {
        const dx = x - dcx, dy = y - dcy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > drumLen || Math.abs(v) > drumRad) continue;
        const nv = v / drumRad;
        const idx = y * N + x;
        drumMask[idx] = 1;
        // Bottom half catches warm orange glow from heater below
        const heatBounce = clamp((nv + 0.15) * 0.85, 0, 1) * (0.65 + 0.25 * heatPulse);
        const coolGlass = pick(rGlass, clamp(0.45 - nv * 0.38 + (Math.abs(nv) > 0.78 ? 0.22 : 0), 0, 1), x, y, 0.5);
        drumBuf[idx] = heatBounce > 0.18 ? blendHex(coolGlass, pick(rHeat, clamp(0.28 + heatBounce * 0.65, 0, 1), x, y, 0.5), heatBounce * 0.75) : coolGlass;
        tag[idx] = 2;
      }
    }

    // Rotating diagonal stainless-steel tumbling vanes behind beans
    for (let vIdx = 0; vIdx < 3; vIdx++) {
      const va = ang * 2 + (vIdx * Math.PI * 2) / 3;
      const vOff = Math.sin(va) * (drumRad - 4);
      const isFront = Math.cos(va) > 0;
      if (isFront) continue;
      for (let u = -drumLen + 7; u <= drumLen - 7; u += 1) {
        const px = Math.round(dcx + u * ca - vOff * sa);
        const py = Math.round(dcy + u * sa + vOff * ca);
        const idx = py * N + px;
        if (drumMask[idx]) drumBuf[idx] = rDeck[2];
        if (drumMask[idx + N]) drumBuf[idx + N] = rDeck[1];
      }
    }

    // Tumbling glossy roasted coffee beans inside drum
    for (const b of beans) {
      const ba = ang * b.sp + b.ph;
      const v = Math.sin(ba) * b.rad + (Math.cos(ba) > 0 ? 5.5 : 3.2);
      const hop = Math.abs(Math.sin(ba * 2)) * 2.8;
      const bx = dcx + b.u * ca - (v + hop) * sa;
      const by = dcy + b.u * sa + (v + hop) * ca;
      drawBean(bx, by, b.ang0 + ba * 0.7, Math.cos(ba) * 0.18, drumBuf);
    }

    // Composite glass drum interior + copper/brass rounded end caps + glass glare
    for (let y = 30; y <= 116; y++) {
      for (let x = 32; x <= 130; x++) {
        const idx = y * N + x;
        if (!drumMask[idx]) continue;
        const dx = x - dcx, dy = y - dcy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const nv = v / drumRad;
        // Copper-brass rim bands & rounded end caps
        if (u < -drumLen + 9 || u > drumLen - 9) {
          const capSide = u > 0 ? 1 : -1;
          const rimL = clamp(0.62 - nv * 0.42 + (Math.abs(u) > drumLen - 3 ? -0.18 : 0.12) + capSide * 0.06, 0, 1);
          buf[idx] = pick(rCopper, rimL, x, y, 0.5);
          // Brass rivet dots
          if (Math.abs(Math.abs(u) - (drumLen - 4.5)) < 1.2 && Math.abs(Math.abs(nv) - 0.58) < 0.09) {
            buf[idx] = rCopper[7];
          }
          tag[idx] = 2;
        } else {
          let c = drumBuf[idx];
          // Thick crisp upper curved glass highlight streak
          if (nv > -0.78 && nv < -0.46) {
            c = blendHex(c, rGlass[6], nv > -0.66 && nv < -0.54 ? 0.85 : 0.42);
          }
          // Secondary slender lower glint
          if (nv > 0.62 && nv < 0.74 && Math.abs(u) < 20) {
            c = blendHex(c, rHeat[5], 0.35);
          }
          buf[idx] = c;
        }
      }
    }

    // End-cap domed outer ovals so drum ends feel 3D cylinder caps
    for (const sgn of [-1, 1]) {
      const ecx = dcx + sgn * drumLen * ca;
      const ecy = dcy + sgn * drumLen * sa;
      for (let y = Math.floor(ecy - 26); y <= Math.ceil(ecy + 26); y++) {
        for (let x = Math.floor(ecx - 26); x <= Math.ceil(ecx + 26); x++) {
          const dx = x - ecx, dy = y - ecy;
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          const d = Math.hypot(u / 9.5, v / (drumRad + 1.2));
          if (d > 1) continue;
          const idx = y * N + x;
          const l = clamp(0.60 - (v / drumRad) * 0.45 - d * 0.14 + (sgn > 0 ? 0.1 : -0.05), 0, 1);
          buf[idx] = pick(rCopper, l, x, y, 0.5);
          tag[idx] = 2;
        }
      }
    }

    // Selective colored outline
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) {
          out[i] = buf[i];
          continue;
        }
        const n1 = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        const n2 = buf[i - 2] || buf[i + 2] || buf[i - 2 * N] || buf[i + 2 * N];
        if (n1 || (n2 && y > 100 && (tag[i - 2] === 1 || tag[i + 2] === 1 || tag[i - 2 * N] === 1))) {
          const tg = tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N];
          if (tg === 3) out[i] = hex("#9d9cad");
          else if (tg === 2) out[i] = outBrass;
          else out[i] = y > 125 ? outD : outM;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_bean_roaster_hi;
},
function(){
const clover_meadow_windmill_hi = (() => {
  // 白い雲とシロツメクサの大草原　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.7) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  // Rounded landscape vignette bounds (>=15px transparent margin all sides!)
  const X0 = 15, X1 = 149, Y0 = 15, Y1 = 149, RAD = 26;
  const rFrame = R("#111a2c", "#1d2d4a", "#304a70");
  const rSky = R("#1d5cb8", "#2d76d4", "#4793e8", "#6bb3f5", "#94cdfa", "#bfe3fc", "#dff2ff", "#f3fbff");
  const rCloud = R("#7a9ec9", "#9ab9de", "#bad1ed", "#d8e7f7", "#eff6fc", "#ffffff");
  const rHillFar = R("#387d52", "#4b995e", "#63b366", "#81cb6c");
  const rHillMid = R("#2f7036", "#42913e", "#5ab342", "#78cf48", "#9ae359");
  const rMeadow = R("#1b5226", "#276e2b", "#398c2f", "#52ad36", "#74cb3e", "#9ce34f", "#c4f26b");
  const rRoof = R("#61171f", "#8f2127", "#bd352f", "#e05543", "#f78368");
  const rWall = R("#736b78", "#9c949e", "#c9c3c4", "#e8e3dd", "#fffaf2");
  const rSail = R("#663b22", "#8f552e", "#ba7740");
  const rCloth = R("#d4ccb8", "#ebe5d5", "#fffcf2");
  const rClover = R("#b8c9d6", "#dce8ef", "#f5fbff", "#ffffff");
  const rGold = hex("#fff199");

  function insideRounded(x, y, pad = 0) {
    const lx0 = X0 + pad, lx1 = X1 - pad, ly0 = Y0 + pad, ly1 = Y1 - pad;
    const r = Math.max(0, RAD - pad);
    if (x < lx0 || x > lx1 || y < ly0 || y > ly1) return false;
    const cx = clamp(x, lx0 + r, lx1 - r);
    const cy = clamp(y, ly0 + r, ly1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  // Towering cumulus cloud puffs
  const puffs = [
    [40, 62, 16, 13], [56, 52, 20, 17], [76, 46, 22, 19],
    [98, 56, 17, 14], [116, 62, 14, 11], [62, 65, 22, 13],
    [88, 66, 20, 12], [28, 68, 12, 9], [134, 42, 11, 8], [122, 46, 9, 7]
  ];

  // Layered white clover flower clusters across meadow
  const clovers = [];
  for (let i = 0; i < 64; i++) {
    const fx = 20 + hash2(i, 13) * 124;
    const hillTop = 84 + Math.sin(fx * 0.045 - 0.6) * 11 + (fx < 85 ? -4 : 5);
    const fy = hillTop + 10 + Math.pow(hash2(i, 29), 0.72) * (144 - hillTop - 12);
    if (!insideRounded(fx, fy, 6)) continue;
    const sz = fy > 122 ? 2.8 + hash2(i, 43) * 1.4 : fy > 106 ? 2.0 + hash2(i, 43) * 1.0 : 1.3 + hash2(i, 43) * 0.8;
    clovers.push({ x: fx, y: fy, sz, ph: hash2(i, 59) * Math.PI * 2 });
  }
  clovers.sort((a, b) => a.y - b.y);

  // Precompute static sky, distant clouds mask, hills & frame
  const staticBg = new Uint32Array(N * N);
  const maskIn = new Uint8Array(N * N);
  const hillLine = new Int16Array(N);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideRounded(x, y, 0)) continue;
      const idx = y * N + x;
      if (!insideRounded(x, y, 3.5)) {
        staticBg[idx] = y < 58 ? rFrame[2] : (y > 122 ? rFrame[0] : rFrame[1]);
        continue;
      }
      maskIn[idx] = 1;
      const sy = (y - Y0) / 80;
      staticBg[idx] = pick(rSky, sy, x, y, 0.75);
      // Subtle top inner rim highlight
      if (!insideRounded(x, y, 5) && y < 60) {
        staticBg[idx] = pick(rSky, sy + 0.16, x, y, 0.4);
      }
    }
  }

  for (let x = X0; x <= X1; x++) {
    const farY = Math.round(77 + Math.sin(x * 0.036 + 0.4) * 8);
    const midY = Math.round(84 + Math.sin(x * 0.044 - 0.75) * 10 + (x > 92 ? -4 : 2));
    hillLine[x] = midY;
    for (let y = farY; y <= Y1; y++) {
      const idx = y * N + x;
      if (!maskIn[idx]) continue;
      if (y < midY) {
        const d = (y - farY) / 14;
        staticBg[idx] = pick(rHillFar, clamp(0.85 - d * 0.55 + snoise(x * 0.12, y * 0.12) * 0.15, 0, 1), x, y, 0.55);
      } else if (y < midY + 14) {
        const d = (y - midY) / 18;
        staticBg[idx] = pick(rHillMid, clamp(0.9 - d * 0.55 + snoise(x * 0.14, y * 0.14) * 0.22, 0, 1), x, y, 0.65);
      } else {
        const d = (y - midY) / (Y1 - midY + 1);
        const tex = snoise(x * 0.16, y * 0.22);
        const tuft = (hash2(x, y) > 0.88 ? -0.14 : 0) + (tex - 0.5) * 0.28;
        staticBg[idx] = pick(rMeadow, clamp(0.86 - d * 0.58 + tuft, 0, 1), x, y, 0.7);
      }
    }
  }

  function render(t) {
    out.set(staticBg);
    const p = t / 48;
    const ang = p * Math.PI * 2;
    const cloudDrift = Math.sin(ang) * 3.5;

    // Drifting painterly cumulus cloud bank
    for (const [cx0, cy0, rx, ry] of puffs) {
      const cx = cx0 + cloudDrift * (ry > 12 ? 0.8 : 1.3);
      for (let y = Math.floor(cy0 - ry); y <= Math.ceil(cy0 + ry); y++) {
        if (y < Y0 + 4 || y > 86) continue;
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const idx = y * N + x;
          if (!maskIn[idx] || y >= hillLine[x] - 4) continue;
          const dx = (x - cx) / rx, dy = (y - cy0) / ry;
          const d = Math.hypot(dx, dy);
          if (d > 1) continue;
          const n = snoise(x * 0.14, y * 0.14) * 0.18;
          const lit = clamp(0.86 - dy * 0.48 - dx * 0.16 - d * 0.22 + n, 0, 1);
          out[idx] = pick(rCloud, lit, x, y, 0.65);
        }
      }
    }

    // Windmill perched on right hill crest (116, 75)
    const wx = 117, wy = 78;
    // Tower body (tapered cylinder)
    for (let y = wy - 19; y <= wy + 4; y++) {
      const tY = (y - (wy - 19)) / 23;
      const hw = 4.6 + tY * 2.8;
      for (let x = Math.floor(wx - hw); x <= Math.ceil(wx + hw); x++) {
        const idx = y * N + x;
        if (!maskIn[idx]) continue;
        const nx = (x - wx) / hw;
        out[idx] = pick(rWall, clamp(0.76 - nx * 0.42 - tY * 0.08, 0, 1), x, y, 0.45);
      }
    }
    // Tiny arched doorway
    for (let y = wy - 2; y <= wy + 3; y++) {
      for (let x = wx - 1; x <= wx + 1; x++) out[y * N + x] = rSail[0];
    }
    // Conical crimson-terracotta roof
    for (let y = wy - 27; y <= wy - 18; y++) {
      const tY = (y - (wy - 27)) / 9;
      const hw = 0.8 + tY * 6.8;
      for (let x = Math.floor(wx - hw); x <= Math.ceil(wx + hw); x++) {
        const idx = y * N + x;
        const nx = (x - wx) / hw;
        out[idx] = pick(rRoof, clamp(0.72 - nx * 0.48 + (tY > 0.82 ? -0.18 : 0), 0, 1), x, y, 0.45);
      }
    }
    // Spinning 4 wooden lattice windmill sails (clean 90° symmetry per 48 frames)
    const hubX = wx, hubY = wy - 16;
    for (let s = 0; s < 4; s++) {
      const sa = ang + (s * Math.PI) / 2;
      const cs = Math.cos(sa), sn = Math.sin(sa);
      for (let d = 2; d <= 18; d += 0.7) {
        const bx = Math.round(hubX + d * cs);
        const by = Math.round(hubY + d * sn);
        if (bx > X0 + 4 && bx < X1 - 4 && by > Y0 + 4 && by < Y1 - 4) {
          out[by * N + bx] = rSail[1];
        }
        if (d >= 6) {
          for (let w = 1; w <= 3.5; w += 0.8) {
            const cx = Math.round(hubX + d * cs - w * sn);
            const cy = Math.round(hubY + d * sn + w * cs);
            const idx = cy * N + cx;
            if (maskIn[idx]) out[idx] = ((Math.floor(d) % 3 === 0) ? rSail[2] : rCloth[w > 2.2 ? 0 : 2]);
          }
        }
      }
    }
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        out[(hubY + dy) * N + (hubX + dx)] = (dx === 0 && dy === 0) ? rGold : rSail[0];
      }
    }

    // Traveling wind brightness band sweeping left -> right across meadow
    const windPos = (p * 1.35) % 1.35 - 0.15;
    for (let y = 78; y <= Y1 - 4; y++) {
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (y < hillLine[x]) continue;
        const nx = (x - X0) / (X1 - X0);
        const wave = Math.max(0, 1 - Math.abs(nx - windPos - (y - 90) * 0.002) * 5.2);
        if (wave > 0.35 && ((x + y) & 1) === 0 && hash2(x, y) > 0.72) {
          const idx = y * N + x;
          if (maskIn[idx]) out[idx] = rMeadow[6];
        }
      }
    }

    // Swaying delicate 3-lobed white clover blossoms flowing with the wind wave!
    for (const c of clovers) {
      const nx = (c.x - X0) / (X1 - X0);
      const sway = Math.sin(ang - nx * 4.5 + c.ph * 0.3) * (1.2 + c.sz * 0.75);
      const fx = Math.round(c.x + sway);
      const fy = Math.round(c.y);
      const r = Math.max(1, Math.round(c.sz * 0.72));
      // Delicate dark-emerald stem & tiny side clover leaf
      if (fy + r + 1 < Y1 - 4 && maskIn[(fy + r + 1) * N + Math.round(c.x)]) {
        out[(fy + r) * N + Math.round(c.x + sway * 0.4)] = rMeadow[1];
        if (r >= 2 && maskIn[(fy + r) * N + Math.round(c.x) - 1]) out[(fy + r) * N + Math.round(c.x) - 1] = rMeadow[2];
        if (r >= 2 && maskIn[(fy + r) * N + Math.round(c.x) + 1]) out[(fy + r) * N + Math.round(c.x) + 1] = rMeadow[2];
      }
      // 3-lobed white clover flower head (delicate sunlit petals over soft blue-tinted base)
      const lobes = r >= 2 ? [[-r * 0.65, 0], [r * 0.65, 0], [0, -r * 0.75]] : [[0, 0]];
      for (const [lx, ly] of lobes) {
        const lr = Math.max(1, r * 0.72);
        const cxL = Math.round(fx + lx), cyL = Math.round(fy + ly);
        for (let dy = -Math.ceil(lr); dy <= Math.ceil(lr); dy++) {
          for (let dx = -Math.ceil(lr); dx <= Math.ceil(lr); dx++) {
            if (Math.hypot(dx, dy) > lr + 0.15) continue;
            const idx = (cyL + dy) * N + (cxL + dx);
            if (!maskIn[idx]) continue;
            out[idx] = dy < 0 || ly < 0 ? rClover[3] : (dy === 0 ? rClover[2] : rClover[0]);
          }
        }
      }
      // Soft tiny cream stamen highlight on larger foreground blooms
      if (r >= 2 && maskIn[fy * N + fx]) out[fy * N + fx] = rClover[3];
    }

    // A couple tiny drifting white dandelion/pollen specks across the breezy sky
    for (let i = 0; i < 4; i++) {
      const fp = (p + i * 0.25) % 1;
      const sx = Math.round(28 + fp * 112);
      const sy = Math.round(92 - i * 8 + Math.sin(fp * Math.PI * 3 + i) * 6);
      const idx = sy * N + sx;
      if (maskIn[idx]) out[idx] = rClover[3];
    }
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clover_meadow_windmill_hi;
},
function(){
const whale_baleen_comb_hi = (() => {
  // 櫛のように並ぶクジラのひげ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.6) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  const outNavy = hex("#0f172b");
  const outWarm = hex("#33221c");
  const rGum = R("#142038", "#1e3054", "#2b4573", "#3e5f94", "#587eb5", "#7da3d4", "#a9c7ea");
  const rBaleenFront = R("#473026", "#6b4c3a", "#947156", "#ba9a7a", "#d9c2a0", "#efe0c2", "#faf2df", "#fffdf5");
  const rBaleenBack = R("#261918", "#3d2924", "#5c4134", "#7d5e4a", "#a38469");
  const rWater = R("#7ec9de", "#bae8f5", "#e8fbff");

  // Front comb bristle geometry (29 graceful tapered keratin blades)
  const plates = [];
  for (let i = 0; i < 29; i++) {
    const u = (i / 28) * 2 - 1; // -1..1
    const baseX = 82 + u * 54;
    const archTop = 64 + u * u * 16;
    const len = 56 - Math.pow(Math.abs(u), 1.7) * 28 + (hash2(i, 7) - 0.5) * 3;
    const thick = 3.2 - Math.abs(u) * 0.7;
    const lean = u * 0.14;
    plates.push({ u, baseX, archTop, len, thick, lean, ph: i * 0.34 });
  }
  // Recessed darker inner row behind the front blades for lush depth
  const backPlates = [];
  for (let i = 0; i < 26; i++) {
    const u = (i / 25) * 2 - 1;
    backPlates.push({
      u,
      baseX: 84 + u * 50,
      archTop: 68 + u * u * 15,
      len: 50 - Math.pow(Math.abs(u), 1.6) * 24,
      ph: i * 0.38 + 0.9
    });
  }

  function render(t) {
    buf.fill(0);
    tag.fill(0);
    const p = t / 48;
    const ang = p * Math.PI * 2;

    // 1. Dark inner mouth cavity shadow arch behind baleen
    for (let y = 52; y <= 110; y++) {
      for (let x = 22; x <= 142; x++) {
        const u = (x - 82) / 59;
        if (Math.abs(u) > 1) continue;
        const arch = 54 + u * u * 24;
        const bot = 96 + (1 - u * u) * 10;
        if (y >= arch && y <= bot) {
          buf[y * N + x] = rBaleenBack[0];
          tag[y * N + x] = 2;
        }
      }
    }

    // 2. Back recessed baleen row waving slightly out of phase
    for (const bp of backPlates) {
      for (let s = 0; s <= bp.len; s += 0.8) {
        const f = s / bp.len;
        const wave = Math.sin(ang - bp.ph - f * 2.2) * (f * f * 6.5);
        const bx = bp.baseX + wave + bp.u * s * 0.08;
        const by = bp.archTop + s;
        const hw = Math.max(0.8, 2.2 * (1 - f * 0.6));
        for (let k = -hw; k <= hw; k++) {
          const px = Math.round(bx + k);
          const py = Math.round(by);
          if (px < 4 || px > N - 5 || py < 4 || py > N - 5) continue;
          buf[py * N + px] = pick(rBaleenBack, clamp(0.32 + f * 0.38 - Math.abs(k / hw) * 0.25, 0, 1), px, py, 0.45);
          tag[py * N + px] = 2;
        }
      }
    }

    // 3. Front creamy ivory keratin baleen plates with fine horizontal striations & feathered tips
    for (const pl of plates) {
      for (let s = 0; s <= pl.len; s += 0.7) {
        const f = s / pl.len;
        const wave = Math.sin(ang - pl.ph - f * 2.4) * (f * f * 8.2);
        const bx = pl.baseX + wave + pl.lean * s;
        const by = pl.archTop + s;
        const hw = Math.max(0.7, pl.thick * 0.55 * (1 - Math.pow(f, 1.35) * 0.68));
        // Horizontal keratin growth banding
        const band = 0.07 * Math.sin(s * 0.95);
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (Math.abs(dx) > hw + 0.15) continue;
          const px = Math.round(bx + dx);
          const py = Math.round(by);
          if (px < 4 || px > N - 5 || py < 4 || py > N - 5) continue;
          const nx = dx / (hw + 0.1);
          const light = clamp(0.56 + f * 0.32 - pl.u * 0.14 - nx * 0.26 + band - (f < 0.12 ? 0.38 * (1 - f / 0.12) : 0), 0, 1);
          buf[py * N + px] = pick(rBaleenFront, light, px, py, 0.5);
          tag[py * N + px] = 2;
        }
        // Subtle feathery fiber wisps fanning near lower edge
        if (f > 0.72 && ((Math.floor(s) % 3) === 0)) {
          const fx = Math.round(bx + hw + 1.1 + Math.sin(ang + pl.ph + s) * 0.6);
          const fy = Math.round(by + 1);
          if (fx > 3 && fx < N - 4 && fy > 3 && fy < N - 4 && !buf[fy * N + fx]) {
            buf[fy * N + fx] = rBaleenFront[5];
            tag[fy * N + fx] = 2;
          }
        }
      }
    }

    // 4. Curved deep marine-navy upper whale gum / lip arch overlapping roots!
    for (let y = 26; y <= 98; y++) {
      for (let x = 18; x <= 146; x++) {
        const u = (x - 82) / 62;
        if (Math.abs(u) > 1) continue;
        // Rounded dome top + gentle smiling underside lip curve
        const dome = Math.sqrt(Math.max(0, 1 - u * u));
        const topY = 74 - dome * 44;
        const botY = 66 + (u * u) * 20;
        if (y < topY || y > botY) continue;
        const idx = y * N + x;
        const v = (y - topY) / (botY - topY + 0.01);
        // Smooth moist specular whale-skin shading
        let l = 0.78 - v * 0.58 - u * 0.16;
        if (v > 0.14 && v < 0.28 && u < 0.55) l += 0.22; // sleek glossy upper ridge highlight
        if (v > 0.85) l -= 0.24; // shaded underside lip crease
        // Subtle organic skin pores/flecks
        if (hash2(x >> 1, y >> 1) > 0.94 && v > 0.3 && v < 0.8) l += 0.12;
        buf[idx] = pick(rGum, clamp(l, 0, 1), x, y, 0.55);
        tag[idx] = 1;
      }
    }

    // Gentle drifting current micro-bubbles passing beneath baleen tips
    for (let i = 0; i < 6; i++) {
      const fp = (p + i / 6) % 1;
      const bx = Math.round(28 + fp * 108);
      const by = Math.round(112 + (i % 3) * 8 + Math.sin(fp * Math.PI * 3 + i) * 4);
      if (bx > 8 && bx < N - 8 && by > 8 && by < N - 8) {
        buf[by * N + bx] = rWater[2];
        buf[by * N + bx + 1] = rWater[1];
        tag[by * N + bx] = 3;
        tag[by * N + bx + 1] = 3;
      }
    }

    // Selective crisp colored outlines
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) {
          out[i] = buf[i];
          continue;
        }
        const n1 = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        const n2 = buf[i - 2] || buf[i + 2] || buf[i - 2 * N] || buf[i + 2 * N];
        if (n1 || (n2 && y > 68 && tag[i - 2 * N] === 1)) {
          const tg = tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N];
          if (tg === 3) out[i] = rWater[0];
          else if (tg === 2) out[i] = outWarm;
          else out[i] = outNavy;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whale_baleen_comb_hi;
},
function(){
const brass_hourglass_locket_hi = (() => {
  // 砂が落ちる極小砂時計チャーム　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.55) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function blendHex(a, b, k) {
    const t = clamp(k, 0, 1);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t) | 0) | (((ag + (bg - ag) * t) | 0) << 8) | (((ab + (bb - ab) * t) | 0) << 16)) >>> 0;
  }

  const outD = hex("#261510");
  const outM = hex("#4a2915");
  const outL = hex("#7a4a1e");
  const rBrass = R("#3d1f0e", "#633514", "#91531a", "#bf7821", "#e3a12f", "#f7c94a", "#ffe47a", "#fff6c2");
  const rGlass = R("#3d5a73", "#5f85a3", "#8bb3cc", "#b9d7e8", "#e1f2fa", "#ffffff");
  const rSand = R("#7a440d", "#a66414", "#d1891f", "#f0b42c", "#ffd654", "#ffec94", "#fffad4");
  const white = hex("#ffffff");

  const cx = 82;
  const yMid = 87;

  // Bulb half-width profile for classic blown glass hourglass
  function bulbW(y) {
    const d = Math.abs(y - yMid);
    if (d > 38) return 0;
    const t = d / 38;
    // Pinched narrow neck -> round plump bulb -> slight neck taper at cap
    return 3.4 + 21.8 * Math.pow(Math.sin(clamp((t - 0.04) * 1.15, 0, 1) * Math.PI * 0.72), 0.9);
  }

  function render(t) {
    buf.fill(0);
    tag.fill(0);
    const p = t / 48;
    const ang = p * Math.PI * 2;
    const shimmer = ((p * 1.5) % 1.5) - 0.25;

    // 1. Top hanging locket bail loop + ornamental base finial knob
    for (let y = 16; y <= 36; y++) {
      for (let x = cx - 14; x <= cx + 14; x++) {
        const d = Math.hypot((x - cx) / 11, (y - 26) / 9);
        if (d < 0.56 || d > 1) continue;
        const l = clamp(0.68 - (x - cx) * 0.03 - (y - 26) * 0.04, 0, 1);
        buf[y * N + x] = pick(rBrass, l, x, y, 0.45);
        tag[y * N + x] = 1;
      }
    }
    // Ornamental base finial pendant bead
    for (let y = 136; y <= 148; y++) {
      for (let x = cx - 10; x <= cx + 10; x++) {
        const d = Math.hypot((x - cx) / 8.5, (y - 141) / 6);
        if (d > 1) continue;
        buf[y * N + x] = pick(rBrass, clamp(0.68 - (x - cx) * 0.04 - (y - 141) * 0.06, 0, 1), x, y, 0.45);
        tag[y * N + x] = 1;
      }
    }

    // 2. Blown glass double-bulb + golden sand inside!
    const topLevel = yMid - 20 + Math.sin(ang) * 1.6;
    const botLevel = yMid + 20 + Math.sin(ang) * 1.6;

    for (let y = yMid - 36; y <= yMid + 36; y++) {
      const hw = bulbW(y);
      const isTop = y < yMid;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / hw;
        const idx = y * N + x;
        // Base blown-glass tint with crisp bright edge fresnel
        let gl = clamp(0.46 - nx * 0.26 + Math.pow(Math.abs(nx), 2.4) * 0.42 + (Math.abs(y - yMid) < 4 ? 0.14 : 0), 0, 1);
        buf[idx] = pick(rGlass, gl, x, y, 0.5);
        tag[idx] = 2;

        // Top bulb golden sand cone (draining dimple toward center)
        if (isTop && Math.abs(dx) < hw - 2.2) {
          const dip = Math.max(0, 1 - Math.abs(dx) / (hw * 0.72)) * 6.5;
          if (y >= topLevel + dip && y <= yMid - 1) {
            const sl = clamp(0.65 - nx * 0.28 - (y - topLevel) * 0.018 + (hash2(x, y) - 0.5) * 0.18, 0, 1);
            buf[idx] = pick(rSand, sl, x, y, 0.4);
          }
        }
        // Bottom bulb rising golden sand pile
        if (!isTop && Math.abs(dx) < hw - 2.2) {
          const mound = Math.cos(clamp(dx / (hw - 1), -1, 1) * Math.PI * 0.5) * 14.5;
          const surfY = (yMid + 35) - mound - 10;
          if (y >= surfY) {
            const isCrest = y < surfY + 2.5;
            const sl = clamp((isCrest ? 0.85 : 0.62) - nx * 0.30 - (y - surfY) * 0.02 + (hash2(x, y) - 0.5) * 0.22, 0, 1);
            buf[idx] = pick(rSand, sl, x, y, 0.45);
          }
        }
      }
    }

    // Continuous shimmering falling golden sand stream through neck!
    for (let y = yMid - 9; y <= yMid + 24; y++) {
      const sp = (y + t * 2) % 4 === 0 ? 1 : 0;
      const sx = cx + (sp && y > yMid + 6 ? ((y & 1) ? 1 : -1) : 0);
      buf[y * N + sx] = (y + t) % 3 === 0 ? rSand[6] : rSand[4];
      if (y > yMid - 4 && y < yMid + 5) {
        buf[y * N + cx] = rSand[5];
      }
    }

    // Glass curved specular arc glints on left & right shoulders
    for (let y = yMid - 31; y <= yMid + 31; y++) {
      const hw = bulbW(y);
      if (hw < 10) continue;
      const lx = Math.round(cx - hw + 5.2);
      const rx = Math.round(cx + hw - 4.5);
      buf[y * N + lx] = white;
      buf[y * N + lx + 1] = rGlass[4];
      if (Math.abs(y - yMid) > 10 && (y % 2 === 0)) {
        buf[y * N + rx] = rGlass[5];
      }
    }

    // 3. Turned slender antique brass side pillars (left & right)
    for (const sgn of [-1, 1]) {
      const px0 = cx + sgn * 31;
      for (let y = 46; y <= 128; y++) {
        const dMid = Math.abs(y - yMid);
        // Turned lathe profile: flared caps + central round ring bead
        const bead = dMid < 6 ? Math.sqrt(Math.max(0, 1 - (dMid / 6) ** 2)) * 2.4 : 0;
        const flare = Math.max(0, (dMid - 33) * 0.28);
        const hw = 3.2 + bead + flare;
        for (let x = Math.floor(px0 - hw); x <= Math.ceil(px0 + hw); x++) {
          const nx = (x - px0) / hw;
          let bl = clamp(0.68 - nx * 0.56 - (sgn > 0 ? 0.1 : -0.05) + (dMid < 6 ? 0.12 : 0), 0, 1);
          if (Math.abs((y - 46) / 82 - shimmer) < 0.08) bl = clamp(bl + 0.35, 0, 1);
          buf[y * N + x] = pick(rBrass, bl, x, y, 0.45);
          tag[y * N + x] = 1;
        }
      }
    }

    // 4. Stepped sculpted top & bottom circular brass end-caps
    const drawCap = (yStart, yEnd, flip) => {
      for (let y = yStart; y <= yEnd; y++) {
        const tY = flip ? (yEnd - y) / (yEnd - yStart) : (y - yStart) / (yEnd - yStart);
        let hw = 36;
        if (tY < 0.22) hw = 25 + tY * 42;
        else if (tY < 0.65) hw = 38 + Math.sin(tY * Math.PI) * 3.5;
        else hw = 35;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const nx = (x - cx) / hw;
          const stepShadow = (tY > 0.20 && tY < 0.27) || (tY > 0.62 && tY < 0.70) ? -0.22 : 0;
          const band = Math.abs(nx + 0.25) < 0.16 ? 0.24 : 0;
          let l = clamp(0.64 - nx * 0.38 + (flip ? -0.14 : 0.08) + stepShadow + band, 0, 1);
          if (Math.abs((nx + 1) * 0.5 - shimmer) < 0.11) l = clamp(l + 0.28, 0, 1);
          buf[y * N + x] = pick(rBrass, l, x, y, 0.45);
          tag[y * N + x] = 1;
        }
      }
    };
    drawCap(33, 50, false);
    drawCap(124, 139, true);

    // Ornate center waist brass collar band
    for (let y = yMid - 2; y <= yMid + 2; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        const nx = (x - cx) / 7;
        buf[y * N + x] = pick(rBrass, clamp(0.68 - nx * 0.45 - Math.abs(y - yMid) * 0.1, 0, 1), x, y, 0.4);
        tag[y * N + x] = 1;
      }
    }

    // Occasional bright diamond glint star on upper-left brass rim
    const sp = Math.max(0, Math.sin(ang * 2 + 0.4));
    if (sp > 0.35) {
      const sx = cx - 28, sy = 40;
      const sr = Math.round(sp * 6.5);
      for (let k = -sr; k <= sr; k++) {
        buf[sy * N + sx + k] = white;
        buf[(sy + k) * N + sx] = white;
        tag[sy * N + sx + k] = 3;
        tag[(sy + k) * N + sx] = 3;
      }
    }

    // Selective crisp colored outlines
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) {
          out[i] = buf[i];
          continue;
        }
        const n1 = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        const n2 = buf[i - 2] || buf[i + 2] || buf[i - 2 * N] || buf[i + 2 * N];
        if (n1 || (n2 && y > 118)) {
          const tg = tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N];
          if (tg === 3) out[i] = rBrass[5];
          else if (tg === 2) out[i] = hex("#2d455c");
          else out[i] = y > 118 ? outD : (y < 42 ? outL : outM);
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_hourglass_locket_hi;
},
function(){
const corduroy_pinafore_dress_hi = (() => {
  // 前ポケットの茶色ジャンスカ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.55) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  const outD = hex("#26130e");
  const outM = hex("#452315");
  const rCord = R("#2d170f", "#4c2616", "#733c1e", "#9b582a", "#bf783a", "#dc9c55", "#efc178", "#fae0a8");
  const rInner = R("#1f100c", "#331a13", "#4d281b");
  const rWood = R("#381c11", "#61321c", "#8f4e2b", "#ba7142", "#de9962", "#f2c18a");
  const stitch = hex("#edd29a");
  const threadD = hex("#29140e");

  function drawButton(bx, by, rad) {
    for (let dy = -rad - 1; dy <= rad + 1; dy++) {
      for (let dx = -rad - 1; dx <= rad + 1; dx++) {
        const d = Math.hypot(dx, dy);
        const px = Math.round(bx + dx), py = Math.round(by + dy);
        const idx = py * N + px;
        if (d > rad + 1) continue;
        if (d > rad) {
          buf[idx] = rCord[0];
          continue;
        }
        const rim = d > rad - 1.7 ? 0.14 : -0.05;
        const l = clamp(0.62 - (dx / rad) * 0.34 - (dy / rad) * 0.34 + rim, 0, 1);
        buf[idx] = pick(rWood, l, px, py, 0.45);
        // 4-hole cross stitch
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) buf[idx] = threadD;
        else if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && (dx === 0 || dy === 0)) buf[idx] = stitch;
      }
    }
  }

  function render(t) {
    buf.fill(0);
    tag.fill(0);
    const p = t / 48;
    const ang = p * Math.PI * 2;
    const breeze = Math.sin(ang);
    const ripplePh = ang;

    // 1. Rear inside neckline lining behind shoulder straps
    for (let y = 26; y <= 50; y++) {
      const swayTop = breeze * (1 - (y - 26) / 24) * 2.2;
      for (let x = 58; x <= 106; x++) {
        const dx = x - (82 + swayTop);
        const arch = 28 + (dx * dx) * 0.015;
        if (y >= arch && Math.abs(dx) < 20) {
          const l = 0.25 + (y - arch) * 0.02;
          buf[y * N + x] = pick(rInner, l, x, y, 0.4);
          tag[y * N + x] = 1;
        }
      }
    }

    // 2. Shoulder straps (curving slightly up with gentle sway & rounded tops)
    for (const sgn of [-1, 1]) {
      for (let y = 18; y <= 52; y++) {
        const tS = (y - 18) / 34;
        const sway = breeze * (1 - tS) * 2.6;
        const scx = 82 + sgn * (19 + tS * 3) + sway;
        const hw = 7.4 - (y < 23 ? (23 - y) * 0.65 : 0);
        for (let x = Math.floor(scx - hw); x <= Math.ceil(scx + hw); x++) {
          const nx = (x - scx) / hw;
          // Vertical corduroy ribs running straight down strap
          const rib = Math.sin((x - scx) * 1.65) * 0.14;
          const l = clamp(0.56 - nx * 0.24 - sgn * 0.06 + rib + (tS < 0.15 ? 0.12 : 0), 0, 1);
          buf[y * N + x] = pick(rCord, l, x, y, 0.45);
          tag[y * N + x] = 1;
        }
      }
    }

    // 3. Upper front bib + Waistband + Flared A-line Corduroy Skirt
    for (let y = 44; y <= 144; y++) {
      let hw;
      let zone = 0; // 0=bib, 1=waist, 2=skirt
      if (y < 76) {
        const tB = (y - 44) / 32;
        hw = 27 + tB * 5;
        zone = 0;
      } else if (y < 88) {
        const tW = (y - 76) / 12;
        hw = 31 + tW * 3;
        zone = 1;
      } else {
        const tK = (y - 88) / 56;
        hw = 34 + Math.pow(tK, 1.08) * 26;
        zone = 2;
      }

      // Gentle hem wind ripple & subtle sway
      const tAll = (y - 44) / 100;
      const swayX = breeze * tAll * 3.4;
      const center = 82 + swayX;

      for (let x = Math.floor(center - hw - 1); x <= Math.ceil(center + hw + 1); x++) {
        const dx = x - center;
        const nx = dx / hw;
        if (Math.abs(nx) > 1.01) continue;

        // Wavy scalloped lower hem silhouette on skirt
        if (y > 134) {
          const pleatWave = Math.cos(nx * Math.PI * 3.5 + ripplePh) * 2.8;
          if (y > 140 + pleatWave) continue;
        }

        const idx = y * N + x;
        // Authentic flared vertical corduroy wale ridges!
        const waleCoord = zone === 2 ? (dx / (1 + ((y - 88) / 56) * 0.42)) : dx;
        const wale = Math.sin(waleCoord * 1.45) * 0.16;
        // Soft skirt pleated shading
        const pleat = zone === 2 ? Math.cos(nx * Math.PI * 3.5 + ripplePh) * 0.18 : 0;
        const fuzz = (hash2(x, y) - 0.5) * 0.08;
        let l = 0.58 - nx * 0.22 + wale + pleat + fuzz;

        if (zone === 0) {
          // Slight scoop dip top seam
          if (y < 46 + (1 - nx * nx) * 2) continue;
          if (y === 47 || y === 48) l += 0.12;
        } else if (zone === 1) {
          // Waistband recessed seam lines
          if (y === 76 || y === 87) l -= 0.30;
          else l += 0.08;
        } else {
          // Skirt dark shadow right under waistband
          if (y < 93) l -= 0.24 * (1 - (y - 88) / 5);
          // Bottom thick folded hem band
          const hemDist = (140 + Math.cos(nx * Math.PI * 3.5 + ripplePh) * 2.8) - y;
          if (hemDist < 6 && hemDist > 4) l -= 0.22;
        }

        buf[idx] = pick(rCord, clamp(l, 0, 1), x, y, 0.55);
        tag[idx] = 1;

        // Crisp subtle top-stitching dashes
        if ((zone === 1 && (y === 79 || y === 84)) && (Math.abs(x) % 5 < 3)) {
          buf[idx] = stitch;
        }
        if (zone === 2) {
          const hemDist = (140 + Math.cos(nx * Math.PI * 3.5 + ripplePh) * 2.8) - y;
          if (Math.abs(hemDist - 5.5) < 0.7 && (Math.abs(x) % 5 < 2)) buf[idx] = stitch;
        }
      }
    }

    // 4. Two plump front corduroy patch pockets on hips with rounded corners & flaps!
    for (const sgn of [-1, 1]) {
      const pcx = 82 + sgn * 19 + breeze * 1.3;
      const py0 = 92, py1 = 119;
      for (let y = py0; y <= py1 + 2; y++) {
        for (let x = Math.floor(pcx - 13); x <= Math.ceil(pcx + 13); x++) {
          const dx = x - pcx;
          const dyBottom = y - (py1 - 6);
          const inBottom = dyBottom <= 0 || Math.hypot(dx / 12.5, dyBottom / 7) <= 1;
          if (Math.abs(dx) > 12.5 || !inBottom) continue;
          const idx = y * N + x;
          // Drop shadow under pocket onto skirt
          if (y > py1 - 1 || (Math.abs(dx) > 11 && y > py0 + 3)) {
            if (buf[idx]) buf[idx] = pick(rCord, 0.14, x, y, 0.35);
            continue;
          }
          const isFlap = y < py0 + 6;
          const wale = Math.sin(dx * 1.55) * 0.14;
          let pl = 0.62 - (dx / 12.5) * 0.24 + (isFlap ? 0.12 : -0.02) + wale;
          if (y === py0 + 6) pl = 0.18; // flap shadow line
          if (y === py0 + 1 || y === py0 + 5) {
            if (Math.abs(x) % 4 < 2) { buf[idx] = stitch; continue; }
          }
          // Pocket outer seam outline for crisp layering
          const isEdge = Math.abs(dx) > 11.4 || (dyBottom > 0 && Math.hypot(dx / 12.5, dyBottom / 7) > 0.87);
          buf[idx] = isEdge ? rCord[0] : pick(rCord, clamp(pl, 0, 1), x, y, 0.5);
        }
      }
      // Small wooden pocket button on each flap!
      drawButton(pcx, py0 + 3.5, 3);
    }

    // 5. Large chunky round wooden buttons securing shoulder straps to front bib
    for (const sgn of [-1, 1]) {
      const bx = 82 + sgn * 22 + breeze * 0.4;
      drawButton(bx, 54, 6);
    }

    // Center stitched placket seam line inside skirt for extra craft detail
    for (let y = 89; y <= 137; y++) {
      const swayX = breeze * ((y - 44) / 100) * 2.4;
      const sx = Math.round(82 + swayX);
      if (buf[y * N + sx]) buf[y * N + sx] = rCord[1];
      if (y % 5 < 2 && buf[y * N + sx + 2]) buf[y * N + sx + 2] = stitch;
    }

    // Selective warm cocoa outline
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) {
          out[i] = buf[i];
          continue;
        }
        const n1 = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        const n2 = buf[i - 2] || buf[i + 2] || buf[i - 2 * N] || buf[i + 2 * N];
        if (n1 || (n2 && y > 105)) {
          out[i] = y > 110 ? outD : outM;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return corduroy_pinafore_dress_hi;
},
function(){
const celtic_harp_lap_hi = (() => {
  // 膝に乗る小ぶりなケルトの竪琴　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.55) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  const outD = hex("#2e111a");
  const outM = hex("#571e2b");
  const rCherry = R("#471723", "#6e2531", "#963943", "#be5458", "#de7773", "#f29e94", "#fcc5ba", "#ffe6de");
  const rGold = R("#5c360f", "#915b15", "#c98b24", "#f0be3c", "#ffe06b", "#fff5b8");
  const rSilver = R("#626d82", "#8d9ab0", "#bcc8db", "#e4ebf5", "#ffffff");
  const rCavity = R("#1f0c14", "#33141f");

  // Helper: draw thick smooth cubic Bezier / polyline wooden tube with wood grain
  function strokeWood(pts, radFn, shadeFn) {
    const steps = 140;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const idxF = s * (pts.length - 1);
      const j = Math.min(pts.length - 2, Math.floor(idxF));
      const f = idxF - j;
      const cx = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f;
      const cy = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f;
      const rad = radFn(s);
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad + 0.15) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (px < 4 || px > N - 5 || py < 4 || py > N - 5) continue;
          const grain = Math.sin((cx * 0.18 + cy * 0.28 + d * 0.8)) * 0.08 + (hash2(px, py) - 0.5) * 0.04;
          const nx = dx / (rad + 0.01), ny = dy / (rad + 0.01);
          const l = clamp(shadeFn(s, nx, ny, d / rad) + grain, 0, 1);
          buf[py * N + px] = pick(rCherry, l, px, py, 0.5);
          tag[py * N + px] = 1;
        }
      }
    }
  }

  // Curves defining classic Irish/Celtic lap harp silhouette (matching 16bit facing right!)
  function bez(p0, p1, p2, p3, n = 28) {
    const arr = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      arr.push([
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
      ]);
    }
    return arr;
  }

  const pillarPts = bez([39, 28], [22, 62], [28, 108], [60, 136]);
  const neckPts = bez([38, 28], [66, 18], [96, 56], [130, 38]);
  const boxPts = bez([58, 136], [96, 134], [122, 92], [130, 42]);

  // 10 strings from harmonic neck down into the sloped soundbox
  const strings = [];
  for (let i = 0; i < 10; i++) {
    const u = (i + 0.5) / 10;
    const xTop = 48 + u * 64;
    // Sample neck curve y roughly matching xTop
    const yTop = 36 + Math.sin(u * Math.PI * 0.95) * 18 - (u > 0.7 ? (u - 0.7) * 28 : 0);
    const xBot = 58 + u * 60;
    const yBot = 122 - Math.pow(u, 1.1) * 58;
    strings.push({
      i, x0: xTop, y0: yTop, x1: xBot, y1: yBot,
      gold: i % 2 === 0
    });
  }

  function renderFrameStatic(baseBuf, baseTag) {
    buf.fill(0);
    tag.fill(0);
    // 1. Harmonic curved top neck
    strokeWood(neckPts, s => 7.5 + Math.sin(s * Math.PI) * 1.4, (s, nx, ny, r) => 0.68 - ny * 0.48 - nx * 0.16 - r * 0.12);
    // 2. Curved left foreground pillar
    strokeWood(pillarPts, s => 8.5 + Math.sin(s * Math.PI) * 2.2, (s, nx, ny, r) => 0.66 - nx * 0.44 - ny * 0.22 - r * 0.10);
    // Decorative brass bands on pillar
    for (const [bx, by] of [[31, 64], [38, 102]]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const px = bx + dx, py = by + dy;
          if (buf[py * N + px] && Math.abs(dx) < 9.5) {
            buf[py * N + px] = pick(rGold, 0.72 - dx * 0.04 - dy * 0.08, px, py, 0.4);
          }
        }
      }
    }
    // 3. Thick glossy diagonal rosewood soundbox
    strokeWood(boxPts, s => 13.5 - s * 4.5, (s, nx, ny, r) => 0.64 - nx * 0.36 - ny * 0.28 - (r > 0.78 ? 0.18 : 0));

    // Recessed brass-rimmed sound holes along diagonal soundbox
    const holes = [[72, 127, 4.2], [89, 114, 3.8], [104, 96, 3.3], [116, 75, 2.7]];
    for (const [hx, hy, hr] of holes) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          const px = Math.round(hx + dx), py = Math.round(hy + dy);
          if (d <= hr - 0.9) buf[py * N + px] = rCavity[d < hr * 0.5 ? 0 : 1];
          else if (d <= hr + 0.9) buf[py * N + px] = pick(rGold, 0.68 - dx * 0.08 - dy * 0.08, px, py, 0.35);
        }
      }
    }
    // Rounded ornate cherry-wood & brass crest finial knobs on joints
    for (const [kx, ky, kr] of [[39, 25, 8.5], [130, 39, 7.2], [58, 136, 9.2]]) {
      for (let dy = -11; dy <= 11; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          const d = Math.hypot(dx, dy) / kr;
          if (d > 1) continue;
          const px = kx + dx, py = ky + dy;
          const isGold = kx === 58 ? d > 0.76 : d > 0.70;
          buf[py * N + px] = pick(isGold ? rGold : rCherry, clamp(0.68 - (dx / kr) * 0.35 - (dy / kr) * 0.38, 0, 1), px, py, 0.45);
          tag[py * N + px] = 1;
        }
      }
    }
    // Brass tuning pins row along upper harmonic neck
    for (const s of strings) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) > 1.8) continue;
          const px = Math.round(s.x0 + dx), py = Math.round(s.y0 - 4 + dy);
          buf[py * N + px] = pick(rGold, 0.74 - dx * 0.14 - dy * 0.14, px, py, 0.35);
        }
      }
    }

    baseBuf.set(buf);
    baseTag.set(tag);
  }

  const staticBuf = new Uint32Array(N * N);
  const staticTag = new Uint8Array(N * N);
  renderFrameStatic(staticBuf, staticTag);

  function render(t) {
    buf.set(staticBuf);
    tag.set(staticTag);
    const p = t / 36;
    const waveHead = p * 12.5; // sweeps left -> right across 10 strings

    // Draw the 10 vibrating gold & silver harp strings!
    for (const s of strings) {
      const dist = (waveHead - s.i + 12.5) % 12.5;
      const active = dist < 4.5 ? Math.exp(-dist * 0.75) : 0;
      const vibAmp = active * 2.8 * Math.sin(t * 2.3 + s.i);
      const len = Math.ceil(Math.hypot(s.x1 - s.x0, s.y1 - s.y0));
      const ramp = s.gold ? rGold : rSilver;
      for (let k = 0; k <= len; k++) {
        const f = k / len;
        const off = Math.sin(f * Math.PI) * vibAmp;
        const sx = Math.round(s.x0 + (s.x1 - s.x0) * f + off);
        const sy = Math.round(s.y0 + (s.y1 - s.y0) * f);
        if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
        // Traveling vertical shimmer spark down active string
        const sparkPos = clamp(dist / 2.2, 0, 1);
        const spark = active > 0.2 && Math.abs(f - sparkPos) < 0.12;
        buf[sy * N + sx] = spark ? rSilver[4] : ramp[active > 0.45 ? 4 : 3];
        tag[sy * N + sx] = 2;
        if (active > 0.35 && Math.sin(f * Math.PI) > 0.55) {
          buf[sy * N + sx + 1] = ramp[2];
          tag[sy * N + sx + 1] = 2;
        }
      }
      // Bright musical star glint at pluck peak
      if (active > 0.68) {
        const gx = Math.round((s.x0 + s.x1) * 0.5 + vibAmp);
        const gy = Math.round((s.y0 + s.y1) * 0.5);
        for (let r = -3; r <= 3; r++) {
          buf[gy * N + gx + r] = rSilver[4];
          buf[(gy + r) * N + gx] = rSilver[4];
          tag[gy * N + gx + r] = 3;
          tag[(gy + r) * N + gx] = 3;
        }
      }
    }

    // Selective crisp colored outlines
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) {
          out[i] = buf[i];
          continue;
        }
        const n1 = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        const n2 = buf[i - 2] || buf[i + 2] || buf[i - 2 * N] || buf[i + 2 * N];
        if (n1 || (n2 && y > 105 && (tag[i - 2 * N] === 1 || tag[i - 2] === 1))) {
          const tg = tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N];
          if (tg === 3) continue; // crisp glowing star without thick dark outline
          if (tg === 2) { out[i] = hex("#36202b"); continue; }
          out[i] = y > 95 ? outD : outM;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 36) + 36) % 36);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return celtic_harp_lap_hi;
},
function(){
const brass_fireplace_screen_hi = (() => {
  // 三つ折りの真鍮メッシュ暖炉衝立　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.55) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function blendHex(a, b, k) {
    const t = clamp(k, 0, 1);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t) | 0) | (((ag + (bg - ag) * t) | 0) << 8) | (((ab + (bb - ab) * t) | 0) << 16)) >>> 0;
  }

  const outD = hex("#1f110d");
  const outM = hex("#472614");
  const rBrass = R("#3d1f0e", "#633513", "#945518", "#c27a1f", "#e6a32e", "#f7cc4d", "#ffe782", "#fff7c7");
  const rFire = R("#1a0c0e", "#3d120f", "#6e1c10", "#a83311", "#db5a14", "#f78b1b", "#ffc233", "#ffea78", "#fffbe0");
  const meshDark = hex("#1c1317");
  const meshWarm = hex("#38231e");

  // Three folding screen panel definitions
  function topArch(panel, u) {
    // u in [-1..1] across panel width
    if (panel === 0) return 44 - (1 - u * u) * 14; // tall center arch
    return 48 + Math.abs(panel === -1 ? 1 - u : 1 + u) * 3.5; // slight perspective slant wings
  }
  function renderPanel(x0, x1, panel, yBot, ang, sparks) {
    const cx = (x0 + x1) * 0.5;
    const hw = (x1 - x0) * 0.5;
    const border = 5.5;
    for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const u = (x - cx) / hw;
      const yTop = topArch(panel, u);
      const isVerticalEdge = Math.abs(x - x0) < border || Math.abs(x - x1) < border;
      for (let y = Math.floor(yTop); y <= yBot; y++) {
        const idx = y * N + x;
        const isHorizEdge = y < yTop + border || y > yBot - border;
        // Center horizontal crossbars for classic Victorian filigree feel
        const isMidBar = panel === 0 && (Math.abs(y - 118) < 2.2 || Math.abs(y - 62) < 2);
        const isSideBar = panel !== 0 && Math.abs(y - 116) < 2;
        if (isVerticalEdge || isHorizEdge || isMidBar || isSideBar) {
          // Sculpted antique brass bevel + warm orange fire bounce from inside!
          const bevel = (Math.abs(x - (x0 + border * 0.5)) < 1.5 || Math.abs(y - (yTop + border * 0.5)) < 1.5) ? 0.22 : -0.08;
          const fireDist = 1 - Math.min(1, Math.hypot((x - 82) / 62, (y - 122) / 72));
          const flicker = 0.08 * Math.sin(ang * 2 + y * 0.12);
          let bl = clamp(0.56 - (x - 82) * 0.004 - (y - 78) * 0.004 + bevel + fireDist * 0.24 + flicker, 0, 1);
          buf[idx] = pick(rBrass, bl, x, y, 0.45);
          tag[idx] = 1;
        } else {
          // Fine dark iron wire cross-hatch mesh letting warm orange fireplace flames glow through!
          const dx = x - 82;
          const dy = 132 - y;
          const fWave1 = Math.sin(dx * 0.14 + ang * 2) * 7 + Math.sin(dx * 0.27 - ang * 3) * 4;
          const fWave2 = Math.cos(dy * 0.08 - ang * 2) * 0.14;
          const heat = clamp(1.08 - Math.hypot(dx / 46, (dy - 14 - fWave1) / 86) + fWave2 + (dy < 36 ? 0.16 : 0), 0, 1);
          const fireCol = pick(rFire, heat, x, y, 0.7);
          const gx = ((x + 1) % 4) === 0;
          const gy = ((y + 1) % 4) === 0;
          if (gx || gy) {
            buf[idx] = heat > 0.58 ? blendHex(meshWarm, fireCol, 0.34) : meshDark;
          } else {
            buf[idx] = fireCol;
          }
          tag[idx] = 2;
        }
      }
    }
    // Draw rising warm ember sparks behind mesh
    for (const sp of sparks) {
      if (sp.x > x0 + border && sp.x < x1 - border && sp.y > topArch(panel, (sp.x - cx) / hw) + border && sp.y < yBot - border) {
        const ix = Math.round(sp.x), iy = Math.round(sp.y);
        buf[iy * N + ix] = rFire[8];
      }
    }
  }

  function render(t) {
    buf.fill(0);
    tag.fill(0);
    const p = t / 48;
    const ang = p * Math.PI * 2;

    // Animated ember sparks drifting gently behind wire mesh
    const sparks = [];
    for (let i = 0; i < 10; i++) {
      const fp = (p + i * 0.1) % 1;
      sparks.push({
        x: 82 + Math.sin(fp * Math.PI * 4 + i * 1.9) * (20 + (i % 3) * 14),
        y: 128 - fp * 76
      });
    }

    // Three folding panels: left angled wing, tall arched center, right angled wing
    renderPanel(22, 52, -1, 134, ang, sparks);
    renderPanel(112, 142, 1, 134, ang, sparks);
    renderPanel(49, 115, 0, 138, ang, sparks);

    // Ornate center top finial dome orb & pedestal collar
    for (let y = 18; y <= 34; y++) {
      for (let x = 74; x <= 90; x++) {
        const d = Math.hypot((x - 82) / 7.5, (y - 25) / 7.5);
        if (d > 1) continue;
        buf[y * N + x] = pick(rBrass, clamp(0.76 - (x - 82) * 0.05 - (y - 25) * 0.06, 0, 1), x, y, 0.45);
        tag[y * N + x] = 1;
      }
    }
    // Base collar & decorative shoulder scrolls flanking finial
    for (let y = 29; y <= 35; y++) {
      for (let x = 72; x <= 92; x++) {
        const d = Math.abs(x - 82);
        if (d > 8 + (y - 29)) continue;
        buf[y * N + x] = pick(rBrass, clamp(0.66 - (x - 82) * 0.04, 0, 1), x, y, 0.4);
        tag[y * N + x] = 1;
      }
    }
    // Decorative brass hinge barrels joining the folding panels
    for (const hx of [50, 114]) {
      for (const hy of [64, 96, 126]) {
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            buf[(hy + dy) * N + (hx + dx)] = pick(rBrass, clamp(0.72 - dx * 0.14 - Math.abs(dy) * 0.05, 0, 1), hx + dx, hy + dy, 0.35);
            tag[(hy + dy) * N + (hx + dx)] = 1;
          }
        }
      }
    }
    // Sculpted brass feet anchoring panels solidly
    for (const [fx, fy] of [[28, 138], [46, 141], [62, 142], [102, 142], [118, 141], [136, 138]]) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (Math.hypot(dx / 6, dy / 4) > 1) continue;
          buf[(fy + dy) * N + (fx + dx)] = pick(rBrass, clamp(0.55 - dy * 0.09 - dx * 0.04, 0, 1), fx + dx, fy + dy, 0.4);
          tag[(fy + dy) * N + (fx + dx)] = 1;
        }
      }
    }

    // Selective crisp colored outlines
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) {
          out[i] = buf[i];
          continue;
        }
        const n1 = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        const n2 = buf[i - 2] || buf[i + 2] || buf[i - 2 * N] || buf[i + 2 * N];
        if (n1 || (n2 && y > 118)) {
          out[i] = y > 102 ? outD : outM;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_fireplace_screen_hi;
},
function(){
const cobbled_courtyard_drain_hi = (() => {
  // 雨水が集まる石畳の中央排水枡　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint32Array(N * N);
  const insideMask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.55) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function blendHex(a, b, k) {
    const t = clamp(k, 0, 1);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t) | 0) | (((ag + (bg - ag) * t) | 0) << 8) | (((ab + (bb - ab) * t) | 0) << 16)) >>> 0;
  }

  const outD = hex("#0f1221");
  const mortar = hex("#181b2e");
  const rStone = R("#222538", "#323752", "#464d6e", "#5e688c", "#7b86ab", "#9ba7c9", "#c2cee8");
  const rIron = R("#0e1017", "#1b202e", "#2d354a", "#45516b", "#647394");
  const rWater = R("#4d7ca3", "#7db2d9", "#b3dcf5", "#e8f8ff");

  // Precompute concentric cobbled courtyard mosaic around central iron grate!
  const cx = 82, cy = 82;
  const maxR = 64;
  const grateR = 16;
  const rings = [
    { r0: 19, r1: 31, n: 10, ph: 0.1 },
    { r0: 33, r1: 47, n: 16, ph: 0.35 },
    { r0: 49, r1: 63, n: 22, ph: 0.2 }
  ];

  // Store slight radial/angle jitter per paver so stones look genuinely hand-laid
  const stoneHue = [];
  for (let ri = 0; ri < rings.length; ri++) {
    const arr = [];
    for (let k = 0; k < rings[ri].n; k++) {
      arr.push(hash2(ri * 37 + k, 13));
    }
    stoneHue.push(arr);
  }

  for (let y = 12; y <= 152; y++) {
    for (let x = 12; x <= 152; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR + 0.5) continue;
      const idx = y * N + x;
      insideMask[idx] = 1;
      // Outer crisp dark stone curb edge
      if (dist > maxR - 2) {
        staticBuf[idx] = outD;
        continue;
      }
      // Central cast-iron circular drain grate with parallel slats
      if (dist <= grateR + 2.5) {
        if (dist > grateR) {
          staticBuf[idx] = pick(rIron, 0.55 - (dx + dy) * 0.015, x, y, 0.35);
        } else {
          const isBar = (Math.abs((y - cy) % 5) <= 1) || Math.abs(dx) < 1.5;
          if (isBar) {
            const hl = clamp(0.62 - ((y - cy) % 5) * 0.12 - dx * 0.02, 0, 1);
            staticBuf[idx] = pick(rIron, hl, x, y, 0.3);
          } else {
            staticBuf[idx] = rIron[0];
          }
        }
        continue;
      }

      // Concentric cobble rings with rounded bevels & glossy wet sky reflection
      let hit = false;
      const ang = Math.atan2(dy, dx) + Math.PI; // 0..2pi
      for (let ri = 0; ri < rings.length; ri++) {
        const rg = rings[ri];
        if (dist < rg.r0 || dist > rg.r1) continue;
        const step = (Math.PI * 2) / rg.n;
        const shifted = (ang + rg.ph) % (Math.PI * 2);
        const k = Math.floor(shifted / step);
        const localA = (shifted - (k + 0.5) * step) / (step * 0.5); // -1..1
        const localR = ((dist - rg.r0) / (rg.r1 - rg.r0)) * 2 - 1; // -1..1
        // Rounded paver SDF gap
        const qx = Math.max(Math.abs(localA) - 0.58, 0);
        const qy = Math.max(Math.abs(localR) - 0.58, 0);
        const sdf = Math.hypot(qx, qy) - 0.28;
        if (sdf > 0) break; // dark wet mortar groove
        hit = true;
        const edgeDark = clamp(-sdf * 3.8, 0, 1);
        const shadeVar = (stoneHue[ri][k] - 0.5) * 0.24;
        const topBias = -localR * 0.18 - localA * 0.12;
        const speck = (hash2(x, y) - 0.5) * 0.14;
        const wetGlint = (dx < 10 && dy < 10 && localR < -0.15 && edgeDark > 0.45) ? 0.22 : 0;
        const val = clamp(0.46 + shadeVar + topBias + speck + wetGlint - (1 - edgeDark) * 0.25, 0, 1);
        staticBuf[idx] = pick(rStone, val, x, y, 0.55);
        break;
      }
      if (!hit) {
        staticBuf[idx] = mortar;
      }
    }
  }

  // Raindrop ripple events distributed organically across stone basin
  const drops = [
    { x: 54, y: 50, ph: 0.05 },
    { x: 108, y: 60, ph: 0.28 },
    { x: 82, y: 82, ph: 0.52 },
    { x: 60, y: 112, ph: 0.72 },
    { x: 104, y: 108, ph: 0.90 }
  ];

  function render(t) {
    out.set(staticBuf);
    const p = t / 48;

    // Wet water glints sliding gently inward along radial grooves into drain!
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.25;
      const fp = (p + k * 0.125) % 1;
      const r = 60 - fp * 44;
      const wx = Math.round(cx + Math.cos(a) * r);
      const wy = Math.round(cy + Math.sin(a) * r);
      const idx = wy * N + wx;
      if (insideMask[idx]) {
        out[idx] = rWater[2];
        if (insideMask[idx + 1]) out[idx + 1] = rWater[1];
      }
    }

    // Expanding raindrop ripples on wet cobblestones & central drain grate
    for (const d of drops) {
      const age = (p + d.ph) % 1;
      if (age > 0.58) continue;
      const prog = age / 0.58;
      const rad = 2 + prog * 17;
      const fade = 1 - prog;
      const steps = Math.ceil(rad * 7);
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        const px = Math.round(d.x + Math.cos(a) * rad);
        const py = Math.round(d.y + Math.sin(a) * rad);
        if (px < 4 || px > N - 5 || py < 4 || py > N - 5) continue;
        const idx = py * N + px;
        if (!insideMask[idx]) continue;
        out[idx] = blendHex(out[idx], fade > 0.5 ? rWater[3] : rWater[1], fade * 0.65);
      }
      // Crisp bright splash center droplet right on impact (diamond cross)
      if (age < 0.08) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (Math.abs(dx) + Math.abs(dy) > 1) continue;
            const idx = (d.y + dy) * N + (d.x + dx);
            if (insideMask[idx]) out[idx] = rWater[3];
          }
        }
      }
    }

    // Subtle rain streak falling toward soon-to-hit droplet
    for (const d of drops) {
      const age = (p + d.ph) % 1;
      if (age > 0.90) {
        const rem = (1 - age) / 0.10;
        const ry = Math.round(d.y - rem * 28);
        for (let k = 0; k < 5; k++) {
          const py = ry - k;
          if (py > 4 && py < N - 5) out[py * N + d.x] = k < 2 ? rWater[3] : rWater[1];
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cobbled_courtyard_drain_hi;
},
function(){
const steam_gear_puff_fx_hi = (() => {
  // 蒸気が噴き出す歯車加速光　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.55) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  const outSteam = hex("#4e5a7a");
  const outGold = hex("#42230f");
  const rGold = R("#5c2d10", "#8c4a14", "#bd701c", "#e39b29", "#f7c445", "#ffe170", "#fff5b8");
  const rCloud = R("#7a8eb5", "#9fb3d4", "#c4d3e8", "#e1eaf5", "#f4f8fc", "#ffffff");
  const sparkCol = hex("#fff5a8");
  const sparkEdge = hex("#d98b1e");

  const cx = 82, cy = 82;

  // Radial puff emitters popping around the spinning golden gear! (expanded for ~80% occupancy!)
  const puffs = [
    { ang: -2.45, ph: 0.05, dist0: 25, dist1: 48, rMax: 23 },
    { ang: -1.45, ph: 0.35, dist0: 27, dist1: 49, rMax: 22 },
    { ang: -0.35, ph: 0.62, dist0: 27, dist1: 50, rMax: 23 },
    { ang: 0.55, ph: 0.22, dist0: 26, dist1: 48, rMax: 21 },
    { ang: 1.55, ph: 0.48, dist0: 25, dist1: 49, rMax: 24 },
    { ang: 2.55, ph: 0.78, dist0: 26, dist1: 50, rMax: 23 },
    { ang: 3.10, ph: 0.16, dist0: 27, dist1: 51, rMax: 20 },
    { ang: 0.08, ph: 0.42, dist0: 27, dist1: 50, rMax: 21 }
  ];

  function drawCloudBall(px0, py0, r, shadeBias) {
    if (r < 2) return;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy) / r;
        if (d > 1) continue;
        const px = Math.round(px0 + dx), py = Math.round(py0 + dy);
        if (px < 4 || px > N - 5 || py < 4 || py > N - 5) continue;
        const idx = py * N + px;
        const lit = clamp(0.84 - (dx / r) * 0.24 - (dy / r) * 0.44 - d * 0.16 + shadeBias, 0, 1);
        buf[idx] = pick(rCloud, lit, px, py, 0.55);
        tag[idx] = 2;
      }
    }
  }

  function render(t) {
    buf.fill(0);
    tag.fill(0);
    const p = t / 24;
    const rot = p * Math.PI * 0.5; // 8-tooth gear: 45° symmetry = seamless 1-tooth spin!

    // 1. Rear billowing steam clouds (slightly behind gear)
    for (let i = 0; i < puffs.length; i += 2) {
      const pf = puffs[i];
      const age = (p + pf.ph) % 1;
      const dist = pf.dist0 + age * (pf.dist1 - pf.dist0);
      const rad = pf.rMax * Math.sin(age * Math.PI);
      const bx = cx + Math.cos(pf.ang) * dist;
      const by = cy + Math.sin(pf.ang) * dist;
      drawCloudBall(bx, by, rad, -0.06);
      drawCloudBall(bx + Math.cos(pf.ang + 0.8) * rad * 0.42, by + Math.sin(pf.ang + 0.8) * rad * 0.42, rad * 0.68, -0.02);
    }

    // 2. Crisp bright spinning 8-tooth golden brass gear centered at (82, 82)
    for (let y = cy - 42; y <= cy + 42; y++) {
      for (let x = cx - 42; x <= cx + 42; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1521 || d2 < 90) continue;
        const d = Math.sqrt(d2);
        const a = Math.atan2(dy, dx) - rot;
        const toothWave = Math.cos(a * 8);
        const outerR = toothWave > 0.25 ? 38 : (toothWave > -0.15 ? 30 + (toothWave + 0.15) * 20 : 29.5);
        if (d > outerR) continue;
        const idx = y * N + x;
        const bevel = (d > outerR - 3.5 || Math.abs(d - 22) < 2.2 || d < 13) ? 0.16 : -0.05;
        const rimGroove = d > 15.5 && d < 20.5 ? -0.28 : 0;
        const l = clamp(0.66 - (dx / 38) * 0.34 - (dy / 38) * 0.36 + bevel + rimGroove, 0, 1);
        buf[idx] = pick(rGold, l, x, y, 0.45);
        tag[idx] = 1;
      }
    }

    // 3. Foreground billowing puffy steam bursts popping out in front of teeth!
    for (let i = 1; i < puffs.length; i += 2) {
      const pf = puffs[i];
      const age = (p + pf.ph) % 1;
      const dist = pf.dist0 + age * (pf.dist1 - pf.dist0);
      const rad = pf.rMax * Math.sin(age * Math.PI);
      const bx = cx + Math.cos(pf.ang) * dist;
      const by = cy + Math.sin(pf.ang) * dist;
      drawCloudBall(bx, by, rad, 0.04);
      drawCloudBall(bx + Math.cos(pf.ang - 0.75) * rad * 0.45, by + Math.sin(pf.ang - 0.75) * rad * 0.45, rad * 0.65, 0.08);
    }

    // 4. Crisp acceleration sparkle crosses flicking radially off teeth
    for (let s = 0; s < 4; s++) {
      const age = (p + s * 0.25) % 1;
      if (age > 0.65) continue;
      const a = -1.9 + s * 1.6 + age * 0.4;
      const rad = 34 + age * 18;
      const sx = Math.round(cx + Math.cos(a) * rad);
      const sy = Math.round(cy + Math.sin(a) * rad);
      const sr = Math.round(Math.sin((age / 0.65) * Math.PI) * 5.2);
      for (let k = -sr; k <= sr; k++) {
        buf[sy * N + sx + k] = sparkCol;
        buf[(sy + k) * N + sx] = sparkCol;
        tag[sy * N + sx + k] = 3;
        tag[(sy + k) * N + sx] = 3;
      }
    }

    // Selective crisp colored outlines
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) {
          out[i] = buf[i];
          continue;
        }
        const n1 = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n1) {
          const tg = tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N];
          out[i] = tg === 3 ? sparkEdge : (tg === 2 ? outSteam : outGold);
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 24) + 24) % 24);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steam_gear_puff_fx_hi;
}
]);
