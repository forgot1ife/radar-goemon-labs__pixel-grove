window.pixelBatch("7441-hi",[
function(){
const coral_bubble_heal_fx_hi = (() => {
  // 珊瑚色の優しい泡が昇る回復光 12fps・48コマ
  const DIM = 164;
  const LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = DIM;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let lx0 = DIM, ly0 = DIM, lx1 = 0, ly1 = 0;

  function pack(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }
  function ramp(arr) { return arr.map(pack); }

  const C = {
    edgeD: pack("#3d1828"),
    edgeM: pack("#692a3d"),
    edgeL: pack("#944556"),
    edgeW: pack("#a65a63"),
    white: pack("#fffefe"),
    cream: pack("#fff6df"),
    gold1: pack("#ffd79e"),
    gold0: pack("#f29d6d"),
    mintRef: pack("#e8faf2"),
    coral: ramp(["#9c3548", "#bd4858", "#d96168", "#ec7d78", "#f79c8d", "#ffbca9", "#ffd7c7", "#ffece2", "#fffefe"]),
    rose: ramp(["#ab3f5a", "#cb5972", "#e3788a", "#f59ba6", "#ffbec4", "#ffdce0", "#fff1f2", "#fffefe"]),
    peach: ramp(["#a84b3e", "#ca6451", "#e58268", "#f7a282", "#ffc0a2", "#ffdbc6", "#fff0e4", "#fffefe"])
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5 || !col) return;
    lyr[y * DIM + x] = col;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }

  function flushLayer(drawFn, darkCol, litCol, thickBottom) {
    lx0 = ly0 = DIM; lx1 = ly1 = 0;
    drawFn();
    if (lx1 < lx0) return;
    const pad = thickBottom ? 2 : 1;
    const x0 = Math.max(3, lx0 - pad);
    const y0 = Math.max(3, ly0 - 1);
    const x1 = Math.min(DIM - 4, lx1 + pad);
    const y1 = Math.min(DIM - 4, ly1 + pad);
    for (let y = y0; y <= y1; y++) {
      const row = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (lyr[idx]) { buf[idx] = lyr[idx]; continue; }
        const nU = lyr[idx - DIM], nD = lyr[idx + DIM];
        const nL = lyr[idx - 1], nR = lyr[idx + 1];
        if (nU || nD || nL || nR) {
          if (nU && !nD) buf[idx] = darkCol;
          else if (nD && !nU) buf[idx] = litCol;
          else if (nL && !nR) buf[idx] = darkCol;
          else buf[idx] = litCol;
        } else if (thickBottom && lyr[idx - DIM * 2] && !lyr[idx + DIM]) {
          buf[idx] = darkCol;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) lyr.fill(0, y * DIM + lx0, y * DIM + lx1 + 1);
  }

  function drawRibbonWave(t) {
    const ph = (t / LOOP) * Math.PI * 2;
    // Lower back gentle coral energy ribbon
    flushLayer(() => {
      for (let i = -56; i <= 56; i++) {
        const u = i / 56;
        const arch = Math.pow(Math.max(0, 1 - u * u), 0.72);
        const cy = 135 - Math.sin(u * 2.3 + ph) * 4.5 - arch * 14.0;
        const halfH = 3.2 + arch * 3.8;
        const y0 = Math.floor(cy - halfH);
        const y1 = Math.ceil(cy + halfH);
        for (let y = y0; y <= y1; y++) {
          const v = (y - cy) / halfH;
          if (Math.abs(v) > 1.0) continue;
          const sheen = 0.55 - v * 0.42 + arch * 0.22 + dither(82 + i, y) * 0.20;
          const idx = clamp(Math.floor(sheen * (C.coral.length - 1)), 0, C.coral.length - 1);
          plot(82 + i, y, C.coral[idx]);
        }
      }
      // Second inner delicate flowing wave beneath
      for (let i = -40; i <= 40; i++) {
        const u = i / 40;
        const arch = Math.max(0, 1 - u * u);
        const cy = 143 - arch * 7.5 + Math.cos(u * 2.8 - ph) * 2.6;
        const halfH = 1.6 + arch * 1.9;
        for (let y = Math.floor(cy - halfH); y <= Math.ceil(cy + halfH); y++) {
          const v = (y - cy) / halfH;
          const s = 0.62 - v * 0.45 + dither(82 + i, y) * 0.16;
          const idx = clamp(Math.floor(s * (C.peach.length - 1)), 0, C.peach.length - 1);
          plot(82 + i, y, C.peach[idx]);
        }
      }
    }, C.edgeD, C.edgeL, true);
  }

  function drawHealCross(cx, cy, pulse) {
    // Pulsing radial warm aura halo behind the healing cross
    const haloR = 28 + pulse * 5.0;
    flushLayer(() => {
      const y0 = Math.floor(cy - haloR - 1), y1 = Math.ceil(cy + haloR + 1);
      const x0 = Math.floor(cx - haloR - 1), x1 = Math.ceil(cx + haloR + 1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy) / haloR;
          if (d > 1.0) continue;
          // Subtle scalloped ray modulation
          const ang = Math.atan2(dy, dx);
          const ray = Math.cos(ang * 4) * 0.06;
          const v = d - ray + dither(x, y) * 0.14;
          if (v < 0.34) plot(x, y, C.white);
          else if (v < 0.56) plot(x, y, C.cream);
          else if (v < 0.72) plot(x, y, C.gold1);
          else if (v < 0.87) plot(x, y, C.coral[6]);
          else plot(x, y, C.coral[4]);
        }
      }
    }, C.edgeM, C.edgeW, false);

    // Sculpted chamfered central healing cross with layered bevel & luminous core
    const armLen = Math.round(22 + pulse * 3.2);
    const armW = pulse > 0.55 ? 9 : 8;
    flushLayer(() => {
      for (let dy = -armLen; dy <= armLen; dy++) {
        for (let dx = -armLen; dx <= armLen; dx++) {
          const ax = Math.abs(dx), ay = Math.abs(dy);
          // Signed rounded-cross silhouette with gentle concave center fillet
          const inV = ax <= armW && ay <= armLen;
          const inH = ay <= armW && ax <= armLen;
          const tipCut = (ax >= armW - 1 && ay >= armLen - 1 && (ax + ay >= armW + armLen - 1)) ||
                         (ay >= armW - 1 && ax >= armLen - 1 && (ax + ay >= armW + armLen - 1));
          const fillet = ax <= armW + 3 && ay <= armW + 3 && (ax - armW) + (ay - armW) <= 3.2;
          if ((!inV && !inH && !fillet) || tipCut) continue;

          // Compute distance to closest edge for smooth 3D jewel-like bevel
          let edgeD = 0;
          if (inV && !inH) edgeD = Math.min(armW - ax, armLen - ay);
          else if (inH && !inV) edgeD = Math.min(armW - ay, armLen - ax);
          else if (inV && inH) edgeD = Math.min(armLen - ax, armLen - ay, 6);
          else edgeD = 1.2;

          const rNorm = Math.hypot(dx, dy) / armLen;
          const lit = -dx / armLen * 0.25 - dy / armLen * 0.28 + dither(cx + dx, cy + dy) * 0.14;
          let col;
          if (edgeD <= 1.2 && (dx > 0 || dy > 0)) col = C.coral[2];
          else if (edgeD <= 1.2) col = C.coral[4];
          else if (edgeD <= 2.6 && lit < 0) col = C.coral[4];
          else if (rNorm < 0.34) col = C.white;
          else if (rNorm < 0.58) col = lit > 0.05 ? C.white : C.cream;
          else if (rNorm < 0.78) col = lit > -0.05 ? C.cream : C.gold1;
          else col = lit > 0 ? C.coral[6] : C.coral[5];
          plot(cx + dx, cy + dy, col);
        }
      }
      // Crisp bright inner core diamond glint
      for (let k = -4; k <= 4; k++) {
        const hw = 4 - Math.abs(k);
        for (let i = -hw; i <= hw; i++) plot(cx + i - 1, cy + k - 1, C.white);
      }
      // Upper-left specular gleam edge on top & left arm bevels
      for (let i = -armW + 2; i <= armW - 3; i++) plot(cx + i, cy - armLen + 2, C.white);
      for (let i = -armW + 2; i <= armW - 3; i++) plot(cx - armLen + 2, cy + i, C.white);
    }, C.edgeD, C.edgeM, false);
  }

  function drawBubble(cx, cy, r, style) {
    const pal = style === 0 ? C.coral : style === 1 ? C.rose : C.peach;
    const eDark = style === 1 ? C.edgeD : C.edgeM;
    const eLit = style === 2 ? C.edgeW : C.edgeL;
    flushLayer(() => {
      const rr = Math.ceil(r + 0.5);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          const u = dx / r, v = dy / r;
          const d2 = u * u + v * v;
          if (d2 > 1.0) continue;
          const d = Math.sqrt(d2);
          const dit = dither(Math.round(cx + dx), Math.round(cy + dy));
          let col;
          if (d > 0.80) {
            // Soap-bubble rim thickness: warm bottom-right, delicate bright upper-left
            if (u * 0.6 + v * 0.7 > 0.45) col = pal[2];
            else if (u * 0.6 + v * 0.7 < -0.55) col = pal[6];
            else if (u > 0.55 && v < -0.1) col = C.mintRef;
            else col = pal[3];
          } else {
            // Glossy translucent sphere interior illusion (pure opaque pixels)
            const key = -u * 0.55 - v * 0.60 + (1 - d) * 0.42 + dit * 0.16;
            const bounce = Math.max(0, (u * 0.55 + v * 0.62 - 0.15)) * (d > 0.35 ? 1 : 0);
            const val = clamp(key * 0.78 + bounce * 0.32 + 0.18, 0, 1);
            if (val > 0.88) col = C.white;
            else {
              const idx = clamp(Math.floor(val * (pal.length - 1)), 2, pal.length - 1);
              col = pal[idx];
            }
            // Subtle bottom-right pearlescent caustic arc
            if (d > 0.48 && d < 0.72 && u > 0.08 && v > 0.12) {
              col = bounce > 0.25 ? pal[pal.length - 2] : C.cream;
            }
          }
          plot(cx + dx, cy + dy, col);
        }
      }
      // Crisp curved upper-left glossy specular bean highlight
      if (r >= 9.5) {
        const hx = cx - r * 0.36, hy = cy - r * 0.38;
        for (let a = 0; a < 10; a++) {
          const ang = 3.55 + a * 0.11;
          const sx = cx + Math.cos(ang) * r * 0.55;
          const sy = cy + Math.sin(ang) * r * 0.55;
          plot(sx, sy, C.white);
          plot(sx + 1, sy, C.white);
          plot(sx, sy + 1, C.white);
        }
        plot(hx - 1, hy + 3, C.white);
        plot(hx, hy + 3, C.white);
        plot(cx + r * 0.36, cy + r * 0.34, C.white);
        plot(cx + r * 0.36 - 1, cy + r * 0.34, pal[pal.length - 2]);
      } else if (r >= 6.0) {
        const hx = cx - r * 0.34, hy = cy - r * 0.34;
        plot(hx, hy, C.white);
        plot(hx + 1, hy, C.white);
        plot(hx, hy + 1, C.white);
        plot(cx + r * 0.32, cy + r * 0.32, pal[pal.length - 2]);
      } else {
        plot(cx - 1, cy - 1, C.white);
      }
    }, eDark, eLit, false);
  }

  function drawSpark(cx, cy, r, tipCol) {
    r = Math.round(r);
    if (r < 2) return;
    flushLayer(() => {
      plot(cx, cy, C.white);
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? tipCol : C.white;
        plot(cx - k, cy, c);
        plot(cx + k, cy, c);
        plot(cx, cy - k, c);
        plot(cx, cy + k, c);
      }
      const core = Math.floor(r * 0.32);
      for (let dy = -core; dy <= core; dy++) {
        for (let dx = -core; dx <= core; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= core + 1) plot(cx + dx, cy + dy, C.white);
        }
      }
    }, C.edgeM, C.edgeW, false);
  }

  const BUBBLES = [
    { bx: 37, r: 13.5, off: 0.06, amp: 6.2, style: 0 },
    { bx: 124, r: 14.5, off: 0.24, amp: -6.8, style: 1 },
    { bx: 58, r: 10.8, off: 0.43, amp: 5.5, style: 2 },
    { bx: 106, r: 11.6, off: 0.62, amp: -5.0, style: 0 },
    { bx: 80, r: 10.2, off: 0.80, amp: 7.4, style: 1 },
    { bx: 33, r: 8.8, off: 0.54, amp: 4.4, style: 2 },
    { bx: 130, r: 9.2, off: 0.72, amp: -4.8, style: 0 },
    { bx: 52, r: 7.8, off: 0.16, amp: -3.8, style: 1 },
    { bx: 111, r: 8.2, off: 0.90, amp: 4.2, style: 2 },
    { bx: 88, r: 7.2, off: 0.35, amp: -5.8, style: 0 }
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (t / LOOP) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    buf.fill(0);

    // Orbiting tiny luminous healing pearls around center
    for (let i = 0; i < 6; i++) {
      const a = ph + i * (Math.PI / 3);
      const sx = 82 + Math.cos(a) * (41 + Math.sin(ph * 2 + i) * 3.6);
      const sy = 80 + Math.sin(a) * (34 + Math.cos(ph * 2 + i) * 3.4);
      flushLayer(() => {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 9.5) {
              plot(sx + dx, sy + dy, dx + dy < 0 ? C.white : (i % 2 ? C.coral[6] : C.gold1));
            }
          }
        }
      }, C.edgeM, C.edgeW, false);
    }

    drawRibbonWave(t);

    // Rear rising bubbles
    for (let i = 0; i < BUBBLES.length; i += 2) {
      const b = BUBBLES[i];
      const u = (t / LOOP + b.off) % 1;
      const y = 134 - u * 107;
      const x = b.bx + Math.sin(u * Math.PI * 2 + b.off * 9) * b.amp;
      const sc = u < 0.12 ? 0.55 + (u / 0.12) * 0.45 : u > 0.88 ? 1.0 - ((u - 0.88) / 0.12) * 0.45 : 1.0;
      drawBubble(x, y, Math.max(5.2, b.r * sc), b.style);
    }

    drawHealCross(82, 77 + Math.round(Math.sin(ph * 2) * 3), pulse);

    // Front rising bubbles
    for (let i = 1; i < BUBBLES.length; i += 2) {
      const b = BUBBLES[i];
      const u = (t / LOOP + b.off) % 1;
      const y = 134 - u * 107;
      const x = b.bx + Math.sin(u * Math.PI * 2 + b.off * 9) * b.amp;
      const sc = u < 0.12 ? 0.55 + (u / 0.12) * 0.45 : u > 0.88 ? 1.0 - ((u - 0.88) / 0.12) * 0.45 : 1.0;
      drawBubble(x, y, Math.max(5.2, b.r * sc), b.style);
    }

    // Crisp twinkling healing sparkles
    const sp1 = Math.max(0, Math.sin(ph * 2 + 0.4));
    const sp2 = Math.max(0, Math.sin(ph * 2 + 2.6));
    const sp3 = Math.max(0, Math.sin(ph * 2 + 4.4));
    if (sp1 > 0.22) drawSpark(45, 45, sp1 * 8.5, C.gold1);
    if (sp2 > 0.22) drawSpark(121, 43, sp2 * 8.0, C.coral[6]);
    if (sp3 > 0.22) drawSpark(116, 111, sp3 * 7.4, C.gold1);
    drawSpark(62, 30, 3 + Math.round(pulse * 3), C.coral[6]);
    drawSpark(104, 126, 3 + Math.round((1 - pulse) * 2.8), C.cream);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return coral_bubble_heal_fx_hi;
},
function(){
const aurora_ice_halo_sun_hi = (() => {
  // 光の輪と十字が輝く氷晶の太陽 12fps・48コマ
  const SZ = 164;
  const PERIOD = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SZ;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const pixels = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(SZ * SZ);
  const work = new Uint32Array(SZ * SZ);
  let xLo = SZ, yLo = SZ, xHi = 0, yHi = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = {
    edgeD: c32("#232447"),
    edgeM: c32("#3b4475"),
    edgeIce: c32("#4d6fa3"),
    edgeGold: c32("#8f5522"),
    W: c32("#fffefe"),
    sun: ["#b85b14", "#d97d1c", "#f2a422", "#ffc73b", "#ffdf6e", "#fff0a6", "#fffbe0"].map(c32),
    ice: ["#468cc9", "#6ab2e8", "#94d4f7", "#c4ecff", "#e8f9ff", "#fffefe"].map(c32),
    rainbow: ["#ffc294", "#ffdf85", "#fff0ad", "#a6f0ce", "#91d8fa", "#aebef7", "#deb3f7", "#ffb3c6"].map(c32),
    peach: c32("#ffc89e"),
    gold: c32("#ffe07d"),
    mint: c32("#b0f2d8"),
    lav: c32("#cfb5fa"),
    pink: c32("#ffb5c9")
  };

  const M4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (M4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function dot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > SZ - 5 || y > SZ - 5 || !col) return;
    work[y * SZ + x] = col;
    if (x < xLo) xLo = x;
    if (x > xHi) xHi = x;
    if (y < yLo) yLo = y;
    if (y > yHi) yHi = y;
  }

  function stamp(fn, darkEdge, litEdge) {
    xLo = yLo = SZ; xHi = yHi = 0;
    fn();
    if (xHi < xLo) return;
    const x0 = Math.max(3, xLo - 1), y0 = Math.max(3, yLo - 1);
    const x1 = Math.min(SZ - 4, xHi + 1), y1 = Math.min(SZ - 4, yHi + 1);
    for (let y = y0; y <= y1; y++) {
      const r = y * SZ;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (work[i]) { stage[i] = work[i]; continue; }
        if (work[i - 1] || work[i + 1] || work[i - SZ] || work[i + SZ]) {
          stage[i] = (work[i - SZ] || work[i - 1]) ? darkEdge : litEdge;
        }
      }
    }
    for (let y = yLo; y <= yHi; y++) work.fill(0, y * SZ + xLo, y * SZ + xHi + 1);
  }

  const CX = 82, CY = 82;

  function drawHalo(ph) {
    const rIn = 42.5, rOut = 56.5;
    stamp(() => {
      for (let y = CY - 58; y <= CY + 58; y++) {
        for (let x = CX - 58; x <= CX + 58; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r < rIn || r > rOut) continue;
          const band = (r - rIn) / (rOut - rIn);
          const ang = Math.atan2(dy, dx);
          // Delicate prismatic dispersion bands with slow shimmering ripple
          const shimmer = 0.5 + 0.5 * Math.sin(ang * 12 - ph * 2);
          const facet = Math.sin(ang * 24 + ph) > 0.72;
          let col;
          if (band < 0.14) {
            col = shimmer > 0.55 ? K.sun[5] : K.peach;
          } else if (band < 0.30) {
            col = (band + bay(x, y) * 0.08 < 0.21) ? K.peach : K.gold;
          } else if (band < 0.44) {
            col = (shimmer > 0.4 || facet) ? K.W : K.sun[6];
          } else if (band < 0.58) {
            const ht = ((ang + Math.PI) / (Math.PI * 2) * 3 + ph / (Math.PI * 2)) % 1;
            const ri = Math.floor((ht * K.rainbow.length + bay(x, y) * 0.65 + K.rainbow.length)) % K.rainbow.length;
            col = facet ? K.W : K.rainbow[ri];
          } else if (band < 0.76) {
            col = bay(x, y) > 0.05 ? K.ice[3] : K.mint;
          } else if (band < 0.90) {
            col = bay(x, y) > 0.0 ? K.ice[2] : K.lav;
          } else {
            col = shimmer > 0.6 ? K.ice[2] : K.ice[1];
          }
          // Subtle crisp outer/inner rim facets
          if (r < rIn + 1.3) col = K.sun[3];
          else if (r > rOut - 1.3) col = K.ice[0];
          dot(x, y, col);
        }
      }
    }, K.edgeD, K.edgeM);
  }

  function drawPillars(ph) {
    const ext = 65 + Math.round(Math.sin(ph * 2) * 2.5);
    stamp(() => {
      // Vertical crystalline light pillar
      for (let dy = -ext; dy <= ext; dy++) {
        const ad = Math.abs(dy);
        const taper = ad > ext - 14 ? Math.pow((ext - ad) / 14, 0.85) : 1.0;
        const flare = ad < 28 ? (28 - ad) / 28 * 3.8 : 0;
        const hw = (5.4 + flare + Math.sin(ph * 2) * 0.5) * taper;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const adx = Math.abs(dx);
          if (adx > hw) continue;
          const u = adx / (hw || 1);
          let col;
          if (u < 0.24 && ad < ext - 6) col = K.W;
          else if (u < 0.48 && ad < 38) col = K.sun[6];
          else if (u < 0.58) col = K.ice[4];
          else if (u < 0.80) col = ad > ext - 20 ? K.ice[2] : K.ice[3];
          else col = dx < 0 ? K.ice[1] : K.ice[0];
          if (ad < 26 && u > 0.48 && u < 0.78 && dx < 0) col = K.gold;
          dot(CX + dx, CY + dy, col);
        }
      }
      // Horizontal crystalline light pillar
      for (let dx = -ext; dx <= ext; dx++) {
        const ad = Math.abs(dx);
        const taper = ad > ext - 14 ? Math.pow((ext - ad) / 14, 0.85) : 1.0;
        const flare = ad < 28 ? (28 - ad) / 28 * 3.8 : 0;
        const hh = (5.4 + flare + Math.cos(ph * 2) * 0.5) * taper;
        for (let dy = -Math.ceil(hh); dy <= Math.ceil(hh); dy++) {
          const ady = Math.abs(dy);
          if (ady > hh) continue;
          const u = ady / (hh || 1);
          let col;
          if (u < 0.24 && ad < ext - 6) col = K.W;
          else if (u < 0.48 && ad < 38) col = K.sun[6];
          else if (u < 0.58) col = K.ice[4];
          else if (u < 0.80) col = ad > ext - 20 ? K.ice[2] : K.ice[3];
          else col = dy < 0 ? K.ice[1] : K.ice[0];
          if (ad < 26 && u > 0.48 && u < 0.78 && dy < 0) col = K.peach;
          dot(CX + dx, CY + dy, col);
        }
      }
      // Secondary diagonal diamond flare rays
      const diag = 31 + Math.round(Math.sin(ph * 2 + 1.0) * 2.5);
      for (let k = 1; k <= diag; k++) {
        const w = Math.max(0.6, (1 - k / diag) * 3.2);
        const c = k < 14 ? K.sun[5] : k < 22 ? K.sun[4] : K.ice[3];
        for (let p = -Math.ceil(w); p <= Math.ceil(w); p++) {
          if (Math.abs(p) > w) continue;
          const pc = Math.abs(p) < 0.9 && k < 20 ? K.W : c;
          dot(CX + k + p, CY + k, pc);
          dot(CX - k + p, CY + k, pc);
          dot(CX + k + p, CY - k, pc);
          dot(CX - k + p, CY - k, pc);
        }
      }
    }, K.edgeD, K.edgeIce);
  }

  function drawSunCore(ph) {
    const r = 23.0 + Math.sin(ph * 2) * 1.1;
    stamp(() => {
      const lim = Math.ceil(r + 1);
      for (let dy = -lim; dy <= lim; dy++) {
        for (let dx = -lim; dx <= lim; dx++) {
          const d = Math.hypot(dx, dy) / r;
          if (d > 1.0) continue;
          // Subtle solar granulation surface texture
          const gran = (noise(Math.floor((dx + 40) * 0.5), Math.floor((dy + 40) * 0.5)) - 0.5) * 0.08;
          const v = 1.0 - d + gran + bay(CX + dx, CY + dy) * 0.12 - (dx * 0.003 + dy * 0.003);
          const idx = Math.max(0, Math.min(K.sun.length - 1, Math.floor(v * K.sun.length)));
          let col = K.sun[idx];
          if (d < 0.28) col = K.W;
          else if (dx < -4 && dy < -4 && d > 0.38 && d < 0.72) col = K.sun[5];
          dot(CX + dx, CY + dy, col);
        }
      }
      // Subtle crisp rim sheen crescent
      for (let a = 3.2; a <= 4.7; a += 0.09) {
        dot(CX + Math.cos(a) * (r - 3.5), CY + Math.sin(a) * (r - 3.5), K.W);
      }
    }, K.edgeGold, K.edgeD);
  }

  function drawPrismNode(cx, cy, r, edgeCol, midCol) {
    r = Math.round(r);
    stamp(() => {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const md = Math.abs(dx) + Math.abs(dy);
          if (md > r) continue;
          if (md <= Math.max(1, Math.floor(r * 0.42))) dot(cx + dx, cy + dy, K.W);
          else if (md <= r - 2) dot(cx + dx, cy + dy, midCol);
          else dot(cx + dx, cy + dy, edgeCol);
        }
      }
    }, K.edgeD, K.edgeIce);
  }

  function drawHexCrystal(cx, cy, r, twPhase) {
    const s = 0.5 + 0.5 * Math.sin(twPhase);
    if (s < 0.16) {
      stamp(() => { dot(cx, cy, K.W); dot(cx + 1, cy, K.ice[3]); dot(cx, cy + 1, K.ice[3]); }, K.edgeIce, K.edgeIce);
      return;
    }
    const len = Math.max(2, Math.round(r * (0.55 + s * 0.65)));
    stamp(() => {
      dot(cx, cy, K.W);
      for (let k = 1; k <= len; k++) {
        const c = k >= len - 1 ? K.ice[2] : K.W;
        dot(cx - k, cy, c);
        dot(cx + k, cy, c);
        dot(cx, cy - k, c);
        dot(cx, cy + k, c);
        // Delicate diagonal hexagonal crystalline barbs
        if (len >= 5 && k <= Math.floor(len * 0.65)) {
          const d = Math.round(k * 0.72);
          dot(cx + d, cy + d, k < 3 ? K.W : K.ice[3]);
          dot(cx - d, cy + d, k < 3 ? K.W : K.ice[3]);
          dot(cx + d, cy - d, k < 3 ? K.W : K.ice[3]);
          dot(cx - d, cy - d, k < 3 ? K.W : K.ice[3]);
        }
      }
      if (len >= 6) {
        const p = Math.floor(len * 0.65);
        dot(cx - p, cy - 1, K.ice[3]); dot(cx - p, cy + 1, K.ice[3]);
        dot(cx + p, cy - 1, K.ice[3]); dot(cx + p, cy + 1, K.ice[3]);
        dot(cx - 1, cy - p, K.ice[3]); dot(cx + 1, cy - p, K.ice[3]);
        dot(cx - 1, cy + p, K.ice[3]); dot(cx + 1, cy + p, K.ice[3]);
      }
    }, K.edgeM, K.edgeIce);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (t / PERIOD) * Math.PI * 2;
    stage.fill(0);

    drawHalo(ph);
    drawPillars(ph);

    // 4 luminous sundog prism nodes where cross meets the ice halo
    const pr = 49.5;
    const nr = 7.6 + (0.5 + 0.5 * Math.sin(ph * 2)) * 2.1;
    drawPrismNode(CX, CY - pr, nr, K.ice[1], K.ice[4]);
    drawPrismNode(CX, CY + pr, nr, K.ice[1], K.ice[4]);
    drawPrismNode(CX - pr, CY, nr, K.pink, K.sun[5]);
    drawPrismNode(CX + pr, CY, nr, K.gold, K.sun[5]);

    // Slowly orbiting hexagonal ice crystal starlets along the rainbow ring
    for (let i = 0; i < 8; i++) {
      const a = ph + i * (Math.PI / 4) + Math.PI / 8;
      drawHexCrystal(CX + Math.cos(a) * 49.5, CY + Math.sin(a) * 49.5, i % 2 === 0 ? 7.8 : 5.4, ph * 3 + i * 1.4);
    }

    drawSunCore(ph);

    // Inner counter-rotating frost sparkles
    for (let i = 0; i < 4; i++) {
      const a = -ph + i * (Math.PI / 2) + Math.PI / 4;
      drawHexCrystal(CX + Math.cos(a) * 35.0, CY + Math.sin(a) * 35.0, 4.8, ph * 2 + i * 1.9);
    }

    pixels.set(stage);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return aurora_ice_halo_sun_hi;
},
function(){
const wooden_spring_caterpillar_hi = (() => {
  // ばね胴体が揺れる木製いもむし 12fps・24コマ
  const W = 164;
  const CYCLE = 24;
  const el = document.createElement("canvas");
  el.width = el.height = W;
  const ctx = el.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(W * W);
  const scratch = new Uint32Array(W * W);
  let x0 = W, y0 = W, x1 = 0, y1 = 0;

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(list) { return list.map(rgb); }

  const P = {
    ink: rgb("#24151e"),
    inkWarm: rgb("#421d20"),
    inkGreen: rgb("#163322"),
    white: rgb("#fffefe"),
    cheek: rgb("#ff99a8"),
    cheekHi: rgb("#ffc7d0"),
    red: rp(["#61121b", "#8a1e26", "#b83133", "#de4941", "#f76d5b", "#ff9b82", "#ffd0c2"]),
    yel: rp(["#7d4309", "#ab6612", "#d98f1a", "#f5b82e", "#ffd95e", "#ffec99", "#fff7d1"]),
    grn: rp(["#123b22", "#205e34", "#338547", "#52ad59", "#7fd16f", "#b2eb96", "#dcfad0"]),
    blu: rp(["#1a3566", "#2b5699", "#4680cf", "#75b1f0", "#b8dcff"]),
    wood: rp(["#3d2015", "#613522", "#8a5233", "#b5754a", "#d69c6c", "#ecc398"]),
    steel: rp(["#2d3547", "#48546e", "#6c7b99", "#98a9c4", "#c7d4e6", "#ebf2fa", "#fffefe"])
  };

  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > W - 5 || y > W - 5 || !c) return;
    scratch[y * W + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }

  function layer(fn, edgeCol = P.ink, thick = 1) {
    x0 = y0 = W; x1 = y1 = 0;
    fn();
    if (x1 < x0) return;
    const minX = Math.max(3, x0 - thick), minY = Math.max(3, y0 - 1);
    const maxX = Math.min(W - 4, x1 + thick), maxY = Math.min(W - 4, y1 + thick);
    for (let y = minY; y <= maxY; y++) {
      const row = y * W;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (scratch[i]) { scene[i] = scratch[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (scratch[i - 1] || scratch[i + 1] || scratch[i - W] || scratch[i + W] ||
              (k > 1 && y > 4 && scratch[i - W * k] && !scratch[i + W])) {
            scene[i] = edgeCol;
            break;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) scratch.fill(0, y * W + x0, y * W + x1 + 1);
  }

  function thickLine(ax, ay, bx, by, r, colFn) {
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(2, Math.ceil(len * 1.4));
    const lim = Math.ceil(r + 0.5);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = ax + (bx - ax) * u;
      const cy = ay + (by - ay) * u;
      for (let dy = -lim; dy <= lim; dy++) {
        for (let dx = -lim; dx <= lim; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            put(cx + dx, cy + dy, colFn(u, dx / (r || 1), dy / (r || 1)));
          }
        }
      }
    }
  }

  function paintedBall(cx, cy, r, ramp, edgeCol, grainTilt) {
    layer(() => {
      const lim = Math.ceil(r + 0.8);
      for (let dy = -lim; dy <= lim; dy++) {
        for (let dx = -lim; dx <= lim; dx++) {
          const u = dx / r, v = dy / r;
          const d2 = u * u + v * v;
          if (d2 > 1.0) continue;
          const z = Math.sqrt(1 - d2);
          // Subtle lathe-turned wooden grain arcs beneath glossy enamel paint
          const g = Math.sin((u * 1.8 + v * grainTilt) * 4.4 + Math.sin(u * 3.0) * 0.6) * 0.045;
          const key = -0.44 * u - 0.54 * v + 0.68 * z;
          const rimBounce = Math.max(0, v - 0.45) * (1 - z) * 0.45;
          const val = clamp(key * 0.82 + 0.14 + g + rimBounce + dth(Math.round(cx + dx), Math.round(cy + dy)) * 0.10, 0, 1);
          const idx = clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1);
          put(cx + dx, cy + dy, ramp[idx]);
        }
      }
      // Crisp glossy lacquered specular bean on upper-left curve
      if (r >= 9.0) {
        const sx = cx - r * 0.36, sy = cy - r * 0.38;
        const rx = Math.max(2.0, r * 0.19), ry = Math.max(1.2, r * 0.11);
        for (let dy = -Math.ceil(ry + 1); dy <= Math.ceil(ry + 1); dy++) {
          for (let dx = -Math.ceil(rx + 1); dx <= Math.ceil(rx + 1); dx++) {
            const au = (dx * 0.82 + dy * 0.57) / rx;
            const av = (-dx * 0.57 + dy * 0.82) / ry;
            if (au * au + av * av <= 1.0) put(sx + dx, sy + dy, P.white);
          }
        }
        put(sx + r * 0.22, sy - r * 0.08, ramp[ramp.length - 1]);
      } else {
        put(cx - r * 0.32, cy - r * 0.32, P.white);
        put(cx - r * 0.32 + 1, cy - r * 0.32, P.white);
      }
    }, edgeCol, r >= 12 ? 2 : 1);
  }

  function coilSpring(ax, ay, bx, by, turns, amp) {
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = turns * 42;
    const wireR = 2.05;
    layer(() => {
      // Pass 0: recessed shadowed rear coil loops
      // Pass 1: gleaming curved chrome front coil loops
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const a = u * turns * Math.PI * 2;
          const isFront = Math.cos(a) >= 0;
          if ((pass === 0 && isFront) || (pass === 1 && !isFront)) continue;
          const cx = ax + dx * u + nx * Math.sin(a) * amp;
          const cy = ay + dy * u + ny * Math.sin(a) * amp;
          const hl = Math.max(0, Math.cos(a));
          for (let oy = -2; oy <= 2; oy++) {
            for (let ox = -2; ox <= 2; ox++) {
              if (ox * ox + oy * oy > wireR * wireR) continue;
              let col;
              if (pass === 0) {
                col = oy < 0 ? P.steel[2] : P.steel[0];
              } else {
                const l = -0.35 * ox - 0.5 * oy + hl * 0.65;
                if (l > 0.72) col = P.white;
                else if (l > 0.35) col = P.steel[5];
                else if (l > -0.1) col = P.steel[4];
                else if (l > -0.45) col = P.steel[2];
                else col = P.steel[1];
              }
              put(cx + ox, cy + oy, col);
            }
          }
        }
      }
    }, P.ink, 1);
  }

  function turnedWheel(cx, cy, r, rot) {
    layer(() => {
      const lim = Math.ceil(r + 0.5);
      for (let dy = -lim; dy <= lim; dy++) {
        for (let dx = -lim; dx <= lim; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const u = dx / r, v = dy / r;
          const ang = Math.atan2(dy, dx) + rot;
          let col;
          if (d < 1.9) {
            col = dx + dy < 0 ? P.steel[5] : P.steel[2];
          } else if (d < r * 0.56) {
            const groove = Math.sin(ang * 2) > 0.85 ? -0.15 : 0;
            const l = -0.3 * u - 0.4 * v + 0.55 + groove;
            col = P.wood[clamp(Math.floor(l * P.wood.length), 1, 5)];
          } else if (d < r * 0.72) {
            col = P.wood[1];
          } else {
            const l = -0.4 * u - 0.5 * v + 0.52;
            col = P.wood[clamp(Math.floor(l * P.wood.length), 0, 5)];
          }
          put(cx + dx, cy + dy, col);
        }
      }
      put(cx - 1, cy - 1, P.white);
    }, P.ink, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % CYCLE) + CYCLE) % CYCLE;
    const ph = (t / CYCLE) * Math.PI * 2;
    scene.fill(0);

    // Lively stretching wave bounce matching 16bit orientation & silhouette
    const hx = 41 - Math.cos(ph) * 2.8;
    const hy = 79 + Math.sin(ph) * 10.2;

    const s1x = 73 - Math.cos(ph - 0.9) * 2.0;
    const s1y = 89 + Math.sin(ph - 1.2) * 11.4;

    const s2x = 102 + Math.cos(ph - 1.7) * 2.0;
    const s2y = 81 + Math.sin(ph - 2.3) * 11.4;

    const tx = 129 + Math.cos(ph - 2.2) * 2.8;
    const ty = 91 + Math.sin(ph - 3.2) * 9.5;

    // Tiny crisp bounce tick accents under lifted wheels
    if (Math.sin(ph) < -0.25) {
      layer(() => {
        thickLine(hx - 6, hy + 38, hx + 6, hy + 38, 1.3, () => P.yel[4]);
      }, P.wood[1], 1);
    }
    if (Math.sin(ph - 2.3) < -0.25) {
      layer(() => {
        thickLine(s2x - 5, s2y + 29, s2x + 5, s2y + 29, 1.2, () => P.grn[4]);
      }, P.wood[1], 1);
    }

    // Turned wooden antennae behind head
    const a1x = hx - 7.5 - Math.sin(ph) * 3.5;
    const a1y = hy - 33;
    const a2x = hx + 7.5 + Math.cos(ph) * 3.0;
    const a2y = hy - 31;
    layer(() => {
      thickLine(hx - 5, hy - 14, a1x, a1y, 1.9, (u, dx, dy) => P.wood[dx + dy < 0 ? 4 : 1]);
      thickLine(hx + 5, hy - 14, a2x, a2y, 1.9, (u, dx, dy) => P.wood[dx + dy < 0 ? 4 : 1]);
    }, P.ink, 1);
    paintedBall(a1x, a1y - 2, 5.8, P.yel, P.inkWarm, 2.0);
    paintedBall(a2x, a2y - 2, 5.4, P.yel, P.inkWarm, 2.0);

    // Blue turned tail knob tip on right
    paintedBall(tx + 12.5, ty - 2, 5.2, P.blu, P.ink, 2.5);

    // Gleaming metallic helical coil springs visibly spanning the gaps!
    coilSpring(hx + 14.5, hy + 2, s1x - 10.5, s1y + 1, 3, 7.0);
    coilSpring(s1x + 10.5, s1y + 1, s2x - 10.5, s2y + 1, 3, 7.0);
    coilSpring(s2x + 10.5, s2y + 1, tx - 9.0, ty + 1, 3, 6.4);

    // Body spheres back-to-front so springs clearly peek between joints
    paintedBall(tx, ty, 11.2, P.red, P.inkWarm, 3.0);
    paintedBall(s2x, s2y, 12.6, P.grn, P.inkGreen, 3.2);
    paintedBall(s1x, s1y, 13.4, P.yel, P.inkWarm, 2.8);
    paintedBall(hx, hy, 18.6, P.red, P.inkWarm, 2.6);

    // Cute smiling face painted cleanly on red wooden head
    layer(() => {
      const ex = Math.round(hx - 7.5), ey = Math.round(hy - 2.5);
      const blink = t === 11 || t === 12;
      if (blink) {
        thickLine(ex - 4, ey, ex, ey - 2.5, 1.1, () => P.ink);
        thickLine(ex, ey - 2.5, ex + 4, ey, 1.1, () => P.ink);
      } else {
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if ((dx / 3.2) ** 2 + (dy / 3.9) ** 2 <= 1.0) put(ex + dx, ey + dy, P.ink);
          }
        }
        put(ex - 1, ey - 2, P.white);
        put(ex, ey - 2, P.white);
        put(ex - 1, ey - 1, P.white);
        put(ex + 1, ey + 2, P.cheekHi);
      }
      // Rosy oval cheek
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if ((dx / 3.8) ** 2 + (dy / 2.2) ** 2 <= 1.0) {
            put(hx - 1 + dx, hy + 3 + dy, dx + dy < -1 ? P.cheekHi : P.cheek);
          }
        }
      }
      // Painted cheerful curved smile
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const sx = hx - 12.5 + u * 8.5;
        const sy = hy + 5.5 + Math.sin(u * Math.PI) * 3.2;
        put(sx, sy, P.ink);
        put(sx, sy + 1, P.ink);
      }
    }, P.inkWarm, 0);

    // Turned wooden wheel struts & wooden wheels underneath
    layer(() => {
      thickLine(hx, hy + 16, hx, hy + 25, 2.2, (u, dx) => P.wood[dx < 0 ? 4 : 1]);
      thickLine(s1x, s1y + 12, s1x, s1y + 20, 2.1, (u, dx) => P.wood[dx < 0 ? 4 : 1]);
      thickLine(tx, ty + 10, tx, ty + 18, 2.0, (u, dx) => P.wood[dx < 0 ? 4 : 1]);
    }, P.ink, 1);

    const wRot = ph * 2;
    turnedWheel(hx, hy + 27, 6.8, wRot);
    turnedWheel(s1x, s1y + 22, 6.1, wRot + 0.7);
    turnedWheel(tx, ty + 20, 5.8, wRot + 1.4);

    // Wooden pull-bead nose knob at front-left
    paintedBall(hx - 21.5, hy + 3, 4.4, P.yel, P.inkWarm, 2.0);
    // Tiny wood dowel connecting nose bead
    layer(() => {
      thickLine(hx - 18, hy + 2, hx - 19, hy + 2.5, 1.5, () => P.wood[2]);
    }, P.ink, 0);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return el;
  };
})();
return wooden_spring_caterpillar_hi;
},
function(){
const herb_poultice_cloth_hi = (() => {
  // 薬草を包んだ温湿布ボール 12fps・48コマ
  const DIM = 164;
  const LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = DIM;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(DIM * DIM);
  const frameBuf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  let tx0 = DIM, ty0 = DIM, tx1 = 0, ty1 = 0;

  function c(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(a) { return a.map(c); }

  const P = {
    edgeCloth: c("#2e2120"),
    edgeClothL: c("#594439"),
    edgeLeaf: c("#1d3b23"),
    edgeSteam: c("#7fa88e"),
    edgeSteamL: c("#a8cbb5"),
    linen: rp(["#6e5946", "#8c745c", "#aa9175", "#c7af91", "#dfd0b4", "#f0e4cd", "#fbf3e3"]),
    damp: rp(["#415c3a", "#587849", "#74965b", "#96b874", "#bdd692"]),
    twine: rp(["#452814", "#693f20", "#915d30", "#bd8649", "#e0b572", "#f5d89f"]),
    leaf: rp(["#1c4223", "#2b6131", "#418540", "#64ad54", "#91d16e", "#c8eb9d"]),
    steam: rp(["#9ccfb0", "#bce3ca", "#dbf2e2", "#f0fbf3", "#fffefe"])
  };

  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function plot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5 || !col) return;
    tmp[y * DIM + x] = col;
    if (x < tx0) tx0 = x;
    if (x > tx1) tx1 = x;
    if (y < ty0) ty0 = y;
    if (y > ty1) ty1 = y;
  }

  function commit(dest, fn, eDark, eLit) {
    tx0 = ty0 = DIM; tx1 = ty1 = 0;
    fn();
    if (tx1 < tx0) return;
    const minX = Math.max(3, tx0 - 1), minY = Math.max(3, ty0 - 1);
    const maxX = Math.min(DIM - 4, tx1 + 1), maxY = Math.min(DIM - 4, ty1 + 1);
    for (let y = minY; y <= maxY; y++) {
      const r = y * DIM;
      for (let x = minX; x <= maxX; x++) {
        const i = r + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) {
          dest[i] = (tmp[i - DIM] || tmp[i - 1]) ? eDark : eLit;
        }
      }
    }
    for (let y = ty0; y <= ty1; y++) tmp.fill(0, y * DIM + tx0, y * DIM + tx1 + 1);
  }

  function fillPoly(pts, fn) {
    let minY = DIM, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) plot(x, y, fn(x, y));
      }
    }
  }

  function weaveTex(x, y) {
    // Authentic crosshatch unbleached cotton linen weave with tiny organic slubs
    const warp = ((x % 3) === 0 ? 0.032 : -0.012);
    const weft = ((y % 3) === 0 ? 0.028 : -0.012);
    const over = (((Math.floor(x / 3) + Math.floor(y / 3)) & 1) === 0) ? 0.022 : -0.022;
    const fleck = hash(x, y) > 0.986 ? -0.18 : 0;
    return warp + weft + over + fleck;
  }

  function drawLeaf(dest, x0, y0, ang, len, wid) {
    commit(dest, () => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let s = 0; s <= len; s += 0.65) {
        const u = s / len;
        const w = Math.pow(Math.sin(u * Math.PI), 0.78) * wid;
        // Subtle gentle leaf edge serration
        const tooth = 1.0 + Math.sin(u * 26) * 0.06;
        const hw = w * tooth;
        for (let p = -Math.ceil(hw); p <= Math.ceil(hw); p += 0.75) {
          const px = x0 + ca * s - sa * p;
          const py = y0 + sa * s + ca * p;
          const v = p / (hw || 1);
          const vein = Math.abs(Math.sin((u * 6.5 - Math.abs(v) * 1.4) * Math.PI)) < 0.14;
          let idx;
          if (Math.abs(p) < 0.9) idx = u < 0.7 ? 5 : 4;
          else if (vein) idx = v < 0 ? 4 : 3;
          else if (v < -0.15) idx = u < 0.6 ? 4 : 3;
          else if (v > 0.6) idx = 1;
          else idx = 2;
          if (u > 0.85) idx = Math.max(0, idx - 1);
          plot(px, py, P.leaf[idx]);
        }
      }
    }, P.edgeLeaf, P.edgeLeaf);
  }

  // Pre-render the static linen poultice ball, pleated crown, neck & twine once
  function buildBase() {
    // Gathered pleated cloth crown handle
    commit(baseBuf, () => {
      fillPoly([[69, 60], [50, 31], [63, 36], [76, 22], [82, 34], [91, 24], [100, 33], [114, 36], [95, 60]], (x, y) => {
        const fold = Math.sin((x - 82) * 0.34 + (y - 34) * 0.09);
        const crease = Math.pow(Math.max(0, -fold), 2.5);
        const l = -0.32 * (x - 82) / 34 - 0.35 * (y - 45) / 22 + fold * 0.24 - crease * 0.26 + weaveTex(x, y);
        const idx = clamp(Math.floor((l * 0.75 + 0.56 + dth(x, y) * 0.14) * (P.linen.length - 1)), 0, P.linen.length - 1);
        return P.linen[idx];
      });
      // Deep gathering crease lines converging into the neck
      for (const tx of [60, 72, 83, 95, 104]) {
        for (let y = 34; y <= 59; y++) {
          const u = (y - 34) / 25;
          const x = tx + (82 - tx) * u * 0.65;
          plot(x, y, P.linen[1]);
          plot(x + 1, y, P.linen[2]);
        }
      }
    }, P.edgeCloth, P.edgeClothL);

    // Main plump cotton poultice sack body
    commit(baseBuf, () => {
      const cx = 82, cy = 102, rx = 44.5, ry = 36.5;
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const u = (x - cx) / rx;
          const v = (y - cy) / ry;
          const taper = v < 0 ? 1 + v * 0.17 : 1 - v * 0.04;
          const d2 = (u / taper) * (u / taper) + v * v;
          if (d2 > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - d2));
          // Organic cloth bunching tension pleats fanning from neck knot
          const ang = Math.atan2(y - 62, x - cx);
          const nearNeck = Math.max(0, 1.0 - (y - 62) / 52);
          const fold = Math.sin(ang * 13 + Math.sin(x * 0.08) * 0.4) * nearNeck * 0.19;
          const l = -0.44 * u - 0.50 * v + 0.68 * z + fold + weaveTex(x, y) + dth(x, y) * 0.09;

          // Damp sage-green herbal infusion seeping gently from lower compress
          const wetLine = 0.54 + Math.sin(x * 0.14) * 0.07 + Math.cos(x * 0.06) * 0.05;
          const wetDelta = v - wetLine;
          if (wetDelta + dth(x, y) * 0.12 > 0) {
            const wi = clamp(Math.floor((l * 0.68 + 0.34) * (P.damp.length - 1)), 0, P.damp.length - 1);
            plot(x, y, P.damp[wi]);
          } else {
            const li = clamp(Math.floor((l * 0.72 + 0.24) * (P.linen.length - 1)), 0, P.linen.length - 1);
            plot(x, y, P.linen[li]);
          }
        }
      }
      // Gathered cloth collar neck
      fillPoly([[64, 58], [100, 58], [105, 72], [59, 72]], (x, y) => {
        const u = (x - 82) / 23;
        const fold = Math.sin((x - 82) * 0.5) * 0.12;
        const l = -0.35 * u + 0.55 + fold + weaveTex(x, y);
        return P.linen[clamp(Math.floor(l * (P.linen.length - 1)), 1, 5)];
      });
    }, P.edgeCloth, P.edgeClothL);

    // Multi-strand twisted hemp twine coils wrapping the neck & trailing bow ends
    commit(baseBuf, () => {
      for (let w = 0; w < 3; w++) {
        const baseY = 59 + w * 4.4;
        for (let x = 61; x <= 103; x++) {
          const u = (x - 61) / 42;
          const curve = Math.sin(u * Math.PI) * 3.8;
          for (let h = -2; h <= 2; h++) {
            const strand = Math.sin((x * 0.85 + h * 1.1 + w * 2.1));
            const l = 0.58 - u * 0.50 - h * 0.12 + strand * 0.18 + dth(x, Math.round(baseY + curve + h)) * 0.12;
            const idx = clamp(Math.floor(l * (P.twine.length - 1)), 0, P.twine.length - 1);
            plot(x, baseY + curve + h, P.twine[idx]);
          }
        }
      }
      // Knotted twine bow tails draping naturally down right side
      for (let s = 0; s <= 24; s += 0.6) {
        const u = s / 24;
        const x1 = 99 + u * 11 + Math.sin(u * 4) * 1.2;
        const y1 = 68 + u * 23;
        for (let o = -1.6; o <= 1.6; o += 0.7) {
          plot(x1 + o, y1, P.twine[o < 0 ? 4 : 2]);
        }
        const x2 = 103 + u * 17;
        const y2 = 68 + u * 19 + Math.sin(u * 3) * 1.5;
        for (let o = -1.5; o <= 1.5; o += 0.7) {
          plot(x2 + o, y2, P.twine[o < 0 ? 4 : 1]);
        }
      }
      // Thick twisted center knot
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy <= 16) {
            const l = -0.35 * dx / 4 - 0.4 * dy / 4 + 0.58;
            plot(99 + dx, 66 + dy, P.twine[clamp(Math.floor(l * P.twine.length), 0, 5)]);
          }
        }
      }
    }, P.edgeCloth, P.edgeClothL);
  }

  function drawSteamWisp(baseX, baseY, height, phase, side, amp) {
    commit(frameBuf, () => {
      for (let k = 0; k < height; k++) {
        const u = k / height;
        const cycle = (u - phase + 10) % 1;
        const env = Math.sin(cycle * Math.PI * 2);
        if (env < -0.18) continue;
        const sway = Math.sin(u * 5.6 - phase * Math.PI * 2) * amp + side * (u * 12.0 - u * u * 9.0);
        const cx = baseX + sway;
        const cy = baseY - k;
        const thick = 1.2 + Math.sin(cycle * Math.PI) * (u > 0.14 && u < 0.86 ? 1.8 : 0.6);
        const hw = Math.ceil(thick);
        for (let dx = -hw; dx <= hw; dx++) {
          const ad = Math.abs(dx) / (thick || 1);
          if (ad > 1.0) continue;
          const val = (1 - ad) * 0.55 + u * 0.30 + dth(Math.round(cx + dx), Math.round(cy)) * 0.16;
          plot(cx + dx, cy, P.steam[clamp(Math.floor(val * P.steam.length), 0, P.steam.length - 1)]);
        }
      }
    }, P.edgeSteam, P.edgeSteamL);
  }

  buildBase();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = t / LOOP;
    const sway = Math.sin(ph * Math.PI * 2);
    frameBuf.fill(0);

    // Rising gentle back steam curls from sides
    drawSteamWisp(40, 134, 96, ph, -1, 5.2);
    drawSteamWisp(124, 134, 96, (ph + 0.5) % 1, 1, 5.2);

    // Copy precomputed cloth poultice base
    for (let i = 0; i < DIM * DIM; i++) {
      if (baseBuf[i]) frameBuf[i] = baseBuf[i];
    }

    // Swaying fresh herb leaves tucked beside the neck tie
    drawLeaf(frameBuf, 94, 56, -0.56 + sway * 0.045, 27, 8.6);
    drawLeaf(frameBuf, 70, 56, -2.56 - sway * 0.045, 25, 8.0);

    // Foreground warm green-white gentle steam curling from beneath compress
    drawSteamWisp(58, 142, 64, (ph + 0.25) % 1, -0.65, 4.2);
    drawSteamWisp(106, 142, 64, (ph + 0.72) % 1, 0.65, 4.2);

    // Tiny soft warm droplets rising underneath
    commit(frameBuf, () => {
      const o1 = Math.floor(ph * 22) % 14;
      const o2 = (Math.floor(ph * 22) + 7) % 14;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.5) {
            plot(72 + dx, 144 - o1 + dy, dx + dy < 0 ? P.steam[4] : P.steam[2]);
            plot(92 + dx, 144 - o2 + dy, dx + dy < 0 ? P.steam[3] : P.steam[1]);
          }
        }
      }
    }, P.edgeSteam, P.edgeSteamL);

    out.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return herb_poultice_cloth_hi;
},
function(){
const pocket_star_tracker_hi = (() => {
  // 星を追尾する小型赤道儀ユニット 12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function h32(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }
  function rp(a) { return a.map(h32); }

  const P = {
    ink: h32("#181321"),
    inkR: h32("#36101c"),
    inkD: h32("#23273b"),
    W: h32("#fffefe"),
    red: rp(["#4a0c1a", "#731426", "#9e1c30", "#c92c3b", "#e8484f", "#f7746e", "#ffafa3"]),
    blk: rp(["#161826", "#23273a", "#323850", "#454d6b", "#5d678a", "#7b87ad"]),
    sil: rp(["#4d576e", "#6d7994", "#929eb8", "#b8c4db", "#d8e2f2", "#f0f5fc", "#fffefe"]),
    wht: rp(["#7c879e", "#a1acc2", "#c4cedf", "#dee5f0", "#f0f4fa", "#fffefe"]),
    ledOn: h32("#6bf09d"),
    ledOff: h32("#267549"),
    gold: h32("#ffe075"),
    goldD: h32("#b07a21"),
    sky: h32("#87d3ff")
  };

  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function gr(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296 - 0.5;
  }

  function plot(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    lay[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }

  function commit(dst, fn, eD = P.ink, eL = P.inkD) {
    lx0 = ly0 = N; lx1 = ly1 = 0;
    fn();
    if (lx1 < lx0) return;
    const minX = Math.max(3, lx0 - 1), minY = Math.max(3, ly0 - 1);
    const maxX = Math.min(N - 4, lx1 + 1), maxY = Math.min(N - 4, ly1 + 1);
    for (let y = minY; y <= maxY; y++) {
      const r = y * N;
      for (let x = minX; x <= maxX; x++) {
        const i = r + x;
        if (lay[i]) { dst[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          dst[i] = (lay[i - N] || lay[i - 1]) ? eD : eL;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) lay.fill(0, y * N + lx0, y * N + lx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) {
      if (q[1] < y0) y0 = q[1];
      if (q[1] > y1) y1 = q[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) plot(x, y, fn(x, y));
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) plot(x, y, fn(u, v, x, y));
      }
    }
  }

  function hexBolt(cx, cy, r) {
    ell(cx, cy, r, r, (u, v) => {
      if (Math.abs(u) < 0.42 && Math.abs(v) < 0.42) return P.blk[0];
      return u + v < 0 ? P.sil[5] : P.sil[2];
    });
  }

  // Pre-render stationary anodized red/black tracker body, dovetail & degree dial
  function buildBody() {
    // Machined aluminum dovetail mounting foot
    commit(base, () => {
      poly([[35, 123], [114, 123], [119, 138], [31, 138]], (x, y) => {
        if (y <= 125) return P.sil[6];
        const brush = Math.sin(y * 1.4) * 0.04;
        const l = 0.72 - (y - 123) / 15 * 0.52 - (x - 35) / 84 * 0.14 + brush + dth(x, y) * 0.10;
        return P.sil[clamp(Math.floor(l * P.sil.length), 0, 5)];
      });
      // Beveled recessed tripod thread socket
      ell(74, 131, 6.2, 3.8, (u, v) => (Math.hypot(u, v) < 0.65 ? P.blk[0] : P.sil[0]));
    }, P.ink, P.inkD);

    // Anodized crimson-red rectangular body with chamfered edges & matte black faceplate
    commit(base, () => {
      // Top bevel face
      poly([[36, 53], [100, 53], [122, 70], [34, 70]], (x, y) => {
        const brush = gr(x >> 2, y) * 0.04;
        if (y <= 55) return P.red[6];
        const l = 0.78 - (x - 36) / 86 * 0.25 - (y - 53) / 17 * 0.12 + brush + dth(x, y) * 0.08;
        return P.red[clamp(Math.floor(l * P.red.length), 2, 6)];
      });
      // Main red front body shell
      poly([[34, 70], [111, 70], [111, 125], [34, 125]], (x, y) => {
        const brush = gr(x >> 3, y) * 0.035;
        if (y <= 72) return P.red[6];
        if (x <= 38) return P.red[5];
        if (x >= 107 || y >= 121) return P.red[1];
        const l = 0.55 - (x - 34) / 77 * 0.22 - (y - 70) / 55 * 0.15 + brush + dth(x, y) * 0.09;
        return P.red[clamp(Math.floor(l * P.red.length), 1, 5)];
      });
      // Matte black right side wall
      poly([[111, 70], [131, 65], [131, 119], [111, 125]], (x, y) => {
        const crinkle = gr(x, y) * 0.09;
        const l = 0.42 - (y - 65) / 60 * 0.30 + crinkle + dth(x, y) * 0.10;
        return P.blk[clamp(Math.floor(l * P.blk.length), 0, 3)];
      });
      // Recessed matte charcoal faceplate panel
      poly([[42, 77], [102, 77], [102, 118], [42, 118]], (x, y) => {
        if (y <= 79 || x <= 44) return P.blk[0];
        if (y >= 116 || x >= 100) return P.blk[3];
        const crinkle = gr(x, y) * 0.10;
        const l = 0.36 - (x - 42) / 60 * 0.14 + crinkle + dth(x, y) * 0.10;
        return P.blk[clamp(Math.floor(l * P.blk.length), 0, 3)];
      });
      // Corner silver hex bolts
      hexBolt(47, 82, 2.7);
      hexBolt(97, 82, 2.7);
      hexBolt(47, 113, 2.7);
      hexBolt(97, 113, 2.7);
      // Slide power switch on lower-right faceplate
      poly([[84, 102], [96, 102], [96, 109], [84, 109]], () => P.blk[0]);
      poly([[88, 103], [93, 103], [93, 108], [88, 108]], (x) => (x < 90 ? P.red[5] : P.red[2]));
      // Polar alignment peep aperture
      ell(51, 92, 5.8, 5.8, (u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.78) return P.sil[3];
        if (d < 0.48 && u + v < 0) return P.sky;
        return P.blk[0];
      });
      // Top machined red rim specular seam
      for (let x = 35; x <= 110; x++) plot(x, 70, P.red[6]);
      for (let y = 71; y <= 122; y++) plot(35, y, P.red[5]);
    }, P.inkR, P.ink);

    // Side circular knurled degree setting wheel & precision scale ticks
    commit(base, () => {
      // Subtle machined silver bezel separating side wheel from matte black housing
      ell(123, 94, 22.8, 28.0, (u, v) => (u < -0.15 ? P.sil[3] : P.sil[1]));
      ell(123, 94, 20.8, 25.8, (u, v) => {
        const ang = Math.atan2(v, u);
        const knurl = Math.sin(ang * 20);
        const l = 0.40 - u * 0.34 - v * 0.14 + knurl * 0.14;
        return P.blk[clamp(Math.floor(l * P.blk.length), 0, 5)];
      });
      // Silver degree ring with 24 sharp white radiating tick marks (no numbers!)
      ell(126.5, 94, 16.5, 21.2, (u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.71 && r < 0.98) {
          const ang = Math.atan2(v, u);
          const tick = Math.abs(Math.sin(ang * 12)) > 0.92;
          const major = Math.abs(Math.sin(ang * 6)) > 0.94;
          if (major && r > 0.70) return P.W;
          if (tick && r > 0.78) return P.W;
          const l = 0.45 - u * 0.28 - v * 0.15;
          return P.sil[clamp(Math.floor(l * P.sil.length), 0, 4)];
        }
        return v < -0.15 ? P.blk[2] : P.blk[0];
      });
      // Machined silver center cap
      ell(126.5, 94, 5.4, 6.8, (u, v) => P.sil[clamp(Math.floor((0.7 - u * 0.35 - v * 0.35) * P.sil.length), 1, 6)]);
      // Red index dot marker
      ell(120, 70, 2.2, 2.2, (u, v) => (u + v < 0 ? P.red[6] : P.red[3]));
    }, P.ink, P.inkD);

    // Stationary machined silver base collar on front face
    commit(base, () => {
      ell(75, 89, 25.4, 22.8, (u, v) => {
        const l = 0.56 - u * 0.25 - v * 0.42;
        return P.sil[clamp(Math.floor(l * P.sil.length), 0, 5)];
      });
      ell(75, 89, 22.5, 20.0, (u, v) => (v > 0.3 ? P.sil[1] : P.sil[3]));
    }, P.ink, P.inkD);
  }

  function drawStar(cx, cy, r, tipCol) {
    r = Math.round(r);
    if (r < 2) return;
    commit(buf, () => {
      plot(cx, cy, P.W);
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? tipCol : P.W;
        plot(cx - k, cy, c);
        plot(cx + k, cy, c);
        plot(cx, cy - k, c);
        plot(cx, cy + k, c);
      }
      const core = Math.floor(r * 0.3);
      for (let dy = -core; dy <= core; dy++) {
        for (let dx = -core; dx <= core; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= core + 1) plot(cx + dx, cy + dy, P.W);
        }
      }
    }, P.inkD, P.inkD);
  }

  buildBody();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (t / LOOP) * Math.PI * 2;
    buf.set(base);

    // Subtle twinkling guiding stars along tracking direction
    drawStar(31, 33, 4 + Math.round((0.5 + 0.5 * Math.sin(ph * 2)) * 3.5), P.gold);
    drawStar(58, 24, 3 + Math.round((0.5 + 0.5 * Math.cos(ph * 2 + 1.2)) * 2.8), P.sky);
    drawStar(128, 33, 3 + Math.round((0.5 + 0.5 * Math.sin(ph * 2 + 0.5)) * 2.4), P.gold);

    // Blinking green tracking power LED
    const ledOn = Math.sin(ph * 4) > -0.2;
    commit(buf, () => {
      ell(52, 105, 3.0, 2.8, (u, v) => {
        if (!ledOn) return P.ledOff;
        return Math.hypot(u + 0.2, v + 0.2) < 0.55 ? P.W : P.ledOn;
      });
    }, P.blk[0], P.blk[1]);

    // Smoothly rotating white cylindrical tracking flange & spindle
    const cx = 75, cy = 84;
    commit(buf, () => {
      ell(cx, cy, 22.2, 20.2, (u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.87) {
          const l = 0.55 - u * 0.32 - v * 0.35;
          return P.wht[clamp(Math.floor(l * P.wht.length), 0, 4)];
        }
        // Subtle radial lathe concentric sheen rotating with dial
        const ring = Math.sin(d * 20) * 0.035;
        const l = 0.72 - u * 0.24 - v * 0.26 + ring + dth(Math.round(cx + u * 22), Math.round(cy + v * 20)) * 0.06;
        return P.wht[clamp(Math.floor(l * P.wht.length), 2, 5)];
      });

      // Three crisp rotating index vanes (1 bold crimson index arm + 2 machined silver arms)
      for (let r = 5; r <= 19.6; r += 0.65) {
        const x1 = cx + Math.cos(ph) * r;
        const y1 = cy + Math.sin(ph) * r * 0.90;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (Math.abs(ox) + Math.abs(oy) <= 1) plot(x1 + ox, y1 + oy, oy > 0 ? P.red[1] : P.red[4]);
          }
        }
        for (const off of [Math.PI * 2 / 3, Math.PI * 4 / 3]) {
          const xr = cx + Math.cos(ph + off) * (r * 0.90);
          const yr = cy + Math.sin(ph + off) * (r * 0.80);
          plot(xr, yr, P.sil[1]);
          plot(xr, yr + 1, P.sil[0]);
        }
      }
      // Revolving brass alignment screw head on flange rim
      const bx = cx + Math.cos(ph) * 15.5;
      const by = cy + Math.sin(ph) * 13.8;
      ell(bx, by, 4.3, 4.0, (u, v) => {
        if (Math.abs(u) < 0.25 && Math.abs(v) < 0.25) return P.goldD;
        return u + v < -0.1 ? P.gold : P.goldD;
      });
      // Opposing dark counter-weight bolt
      const bx2 = cx + Math.cos(ph + Math.PI) * 15.0;
      const by2 = cy + Math.sin(ph + Math.PI) * 13.3;
      ell(bx2, by2, 3.6, 3.4, (u, v) => (u + v < 0 ? P.blk[3] : P.blk[1]));
    }, P.ink, P.inkD);

    // Protruding central white tracking shaft spindle (soft slate edge so it integrates smoothly with white flange)
    const tipX = cx + Math.cos(ph) * 3.4;
    const tipY = cy - 9.5 + Math.sin(ph) * 1.9;
    commit(buf, () => {
      poly([[cx - 9.6, cy - 2], [cx + 9.6, cy - 2], [tipX + 9.6, tipY], [tipX - 9.6, tipY]], (x) => {
        const u = (x - (cx + tipX) * 0.5) / 10;
        const l = 0.65 - u * 0.55;
        return P.wht[clamp(Math.floor(l * P.wht.length), 0, 5)];
      });
      ell(tipX, tipY, 10.0, 9.0, (u, v) => (u + v < -0.18 ? P.W : P.wht[4]));
      for (let r = 0; r <= 8.2; r += 0.55) {
        const px = tipX + Math.cos(ph) * r;
        const py = tipY + Math.sin(ph) * r * 0.88;
        plot(px, py, P.red[3]);
        plot(px + 1, py, P.red[4]);
      }
      ell(tipX, tipY, 2.1, 1.9, () => P.blk[1]);
    }, P.sil[0], P.sil[2]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pocket_star_tracker_hi;
},
function(){
const table_tennis_score_flip_hi = (() => {
  // めくる卓球の赤青得点フリップ（文字なし） 12fps・48コマ
  const DIM = 164;
  const PERIOD = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = DIM;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lay = new Uint32Array(DIM * DIM);
  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function p32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(a) { return a.map(p32); }

  const C = {
    ink: p32("#181321"),
    inkL: p32("#302c45"),
    W: p32("#fffefe"),
    fx: p32("#ffe375"),
    stand: rp(["#191b29", "#26283b", "#363952", "#4a4f6e", "#636a8f", "#838bb0"]),
    ring: rp(["#4d576e", "#76829c", "#a5b2c9", "#d4deed", "#f0f5fc", "#fffefe"]),
    paper: rp(["#8e98ad", "#b4bdd1", "#d4dced", "#eaeff8", "#f7f9fc"]),
    red: rp(["#5e111f", "#8a1b2b", "#ba2836", "#e04048", "#f56360", "#ff8e85"]),
    blu: rp(["#102454", "#1b3d85", "#285cbf", "#3b7fe6", "#66a8ff", "#9ec9ff"])
  };

  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function fiber(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296 - 0.5;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5 || !col) return;
    lay[y * DIM + x] = col;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function flush(fn, eD = C.ink, eL = C.inkL) {
    bx0 = by0 = DIM; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const minX = Math.max(3, bx0 - 1), minY = Math.max(3, by0 - 1);
    const maxX = Math.min(DIM - 4, bx1 + 1), maxY = Math.min(DIM - 4, by1 + 1);
    for (let y = minY; y <= maxY; y++) {
      const r = y * DIM;
      for (let x = minX; x <= maxX; x++) {
        const i = r + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - DIM] || lay[i + DIM]) {
          buf[i] = (lay[i - DIM] || lay[i - 1]) ? eD : eL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * DIM + bx0, y * DIM + bx1 + 1);
  }

  function quad(pts, fn) {
    let minY = DIM, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) plot(x, y, fn(x, y));
      }
    }
  }

  function drawRing(cx, cy) {
    flush(() => {
      for (let a = 0; a <= 40; a++) {
        const ang = -Math.PI * 0.86 + (a / 40) * Math.PI * 1.48;
        const x = cx + Math.cos(ang) * 3.5;
        const y = cy + Math.sin(ang) * 9.0;
        const l = 0.58 - Math.sin(ang) * 0.45 - Math.cos(ang) * 0.16;
        for (let ox = -1; ox <= 2; ox++) {
          const ll = l - (ox > 0 ? 0.18 : 0);
          plot(x + ox, y, C.ring[clamp(Math.floor(ll * C.ring.length), 0, 5)]);
        }
      }
    }, C.ink, C.inkL);
  }

  function drawCardFace(x0, x1, topY, botY, ramp, skewBottom) {
    const h = botY - topY || 1;
    // Layered white paper deck thickness below & on right edge
    quad([[x0, topY + 7], [x1 + 2, topY + 7], [x1 + skewBottom + 3, botY + 7], [x0 + skewBottom - 1, botY + 7]], (x, y) => {
      const sheet = ((y - Math.round(topY)) % 3 === 0) ? 0 : 1;
      return C.paper[sheet];
    });
    quad([[x0, topY + 4], [x1 + 1, topY + 4], [x1 + skewBottom + 1.5, botY + 4], [x0 + skewBottom - 0.5, botY + 4]], (x, y) => {
      return ((y - Math.round(topY)) % 2 === 0) ? C.paper[2] : C.paper[4];
    });

    // Front laminated colored score card (STRICTLY NO text or numerals!)
    quad([[x0, topY], [x1, topY], [x1 + skewBottom, botY], [x0 + skewBottom, botY]], (x, y) => {
      const u = (y - topY) / h;
      const sx = x0 + skewBottom * u;
      const ex = x1 + skewBottom * u;
      const fx = (x - sx) / ((ex - sx) || 1);
      if (u > 0.92) return C.paper[3];
      // Outer deep card margin trim
      if (fx < 0.085 || fx > 0.915 || u < 0.07 || u > 0.86) return ramp[0];
      // Crisp white inner rectangular frame line (minimalist sports scoreboard style)
      const inFrameV = Math.abs(fx - 0.14) < 0.036 || Math.abs(fx - 0.86) < 0.036;
      const inFrameH = Math.abs(u - 0.13) < 0.030 || Math.abs(u - 0.79) < 0.030;
      if ((inFrameV && u >= 0.105 && u <= 0.82) || (inFrameH && fx >= 0.105 && fx <= 0.895)) {
        return C.W;
      }
      // Laminated card fiber + glossy diagonal sheen ribbon
      const sheen = Math.abs((fx * 0.65 + u * 0.85) - 0.52) < 0.08 ? 0.16 : 0;
      const l = 0.66 - u * 0.42 - fx * 0.18 + sheen + fiber(x, y) * 0.08 + dth(x, y) * 0.10;
      return ramp[clamp(Math.floor(l * ramp.length), 1, ramp.length - 1)];
    });
    // Punched binding holes along top margin
    for (const hx of [x0 + 13, x1 - 13]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.5) plot(hx + dx, topY + 6 + dy, C.stand[0]);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);

    // Flip timing matches 16bit: lift -> swing forward over top -> crisp snap bounce!
    let flipAngle = 0;
    let joltY = 0;
    let showSnap = false;
    if (t >= 10 && t < 30) {
      const u = (t - 10) / 20;
      const eased = u < 0.35 ? Math.pow(u / 0.35, 2) * 0.28 : 0.28 + Math.pow((u - 0.35) / 0.65, 1.8) * 0.72;
      flipAngle = eased * Math.PI;
    } else if (t >= 30 && t < 35) {
      flipAngle = Math.PI;
      joltY = t === 30 ? 4 : t === 31 ? 2 : t === 32 ? -2 : 0;
      showSnap = t <= 33;
    }
    const dy = joltY;

    // Matte black powder-coated triangular A-frame tabletop stand (3/4 view)
    flush(() => {
      // Right rear angled support wing
      quad([[124, 58 + dy], [144, 134 + dy], [130, 137 + dy], [115, 68 + dy]], (x, y) => {
        const l = 0.44 - (x - 115) / 29 * 0.30 + fiber(x, y) * 0.08;
        return C.stand[clamp(Math.floor(l * C.stand.length), 0, 3)];
      });
      // Left strut bevel
      quad([[22, 58 + dy], [15, 135 + dy], [27, 135 + dy], [34, 58 + dy]], (x, y) => {
        const l = 0.34 - (y - 58) / 78 * 0.14 + fiber(x, y) * 0.08;
        return C.stand[clamp(Math.floor(l * C.stand.length), 0, 2)];
      });
      // Bottom base ledge tray bar
      quad([[15, 128 + dy], [140, 128 + dy], [144, 137 + dy], [17, 137 + dy]], (x, y) => {
        if (y <= 130 + dy) return C.stand[5];
        const l = 0.38 - (y - 128 - dy) / 9 * 0.32 + fiber(x, y) * 0.06;
        return C.stand[clamp(Math.floor(l * C.stand.length), 0, 3)];
      });
      // Slanted main backing board
      quad([[22, 55 + dy], [125, 55 + dy], [132, 128 + dy], [15, 128 + dy]], (x, y) => {
        if (y <= 57 + dy) return C.stand[5];
        if (x <= 26) return C.stand[3];
        const l = 0.38 - (y - 55 - dy) / 73 * 0.25 + fiber(x, y) * 0.07 + dth(x, y) * 0.08;
        return C.stand[clamp(Math.floor(l * C.stand.length), 0, 3)];
      });
      // Center divider strip with small brushed rivet dots
      quad([[70, 59 + dy], [77, 59 + dy], [79, 126 + dy], [72, 126 + dy]], () => C.stand[0]);
      plot(74, 92 + dy, C.ring[3]); plot(75, 92 + dy, C.ring[4]);
    }, C.ink, C.inkL);

    // Left stack: Red score cards
    flush(() => {
      drawCardFace(26, 68, 63 + dy, 118 + dy, C.red, 2.5);
    }, C.ink, C.inkL);

    // Right stack: Blue score cards
    flush(() => {
      drawCardFace(79, 121, 63 + dy, 118 + dy, C.blu, 3.6);
    }, C.ink, C.inkL);

    // Four polished silver binding rings across hinge spine
    drawRing(38, 55 + dy);
    drawRing(56, 55 + dy);
    drawRing(91, 55 + dy);
    drawRing(109, 55 + dy);

    // Animated flipping BLUE card swinging smoothly over the top rings forward & down!
    if (t >= 10 && t < 35) {
      const hingeY = 55 + dy;
      const co = Math.cos(flipAngle);
      const si = Math.sin(flipAngle);
      const cardH = 52 * Math.abs(co);
      const flare = si * 12.0;
      const lx = 79 - flare * 0.4;
      const rx = 121 + flare * 0.6;
      const tilt = flare * 0.35;

      if (cardH >= 4) {
        flush(() => {
          if (co > 0) {
            // Card back lifting upward above top spine
            const topY = hingeY - cardH;
            quad([[lx, topY], [rx, topY], [121, hingeY + 4], [79, hingeY + 4]], (x, y) => {
              const u = (y - topY) / (cardH + 4);
              if (u < 0.09 || x < lx + 4 || x > rx - 4) return C.paper[1];
              const l = 0.85 - u * 0.25 + fiber(x, y) * 0.08 + dth(x, y) * 0.08;
              return C.paper[clamp(Math.floor(l * C.paper.length), 1, 4)];
            });
          } else {
            // Front blue score card snapping briskly down forward
            const botY = hingeY + 7 + cardH;
            quad([[79, hingeY + 7], [121, hingeY + 7], [rx + 3.5 + tilt, botY], [lx + 3.5 + tilt, botY]], (x, y) => {
              const u = (y - hingeY - 7) / (cardH || 1);
              const sx = 79 + (lx + 3.5 + tilt - 79) * u;
              const ex = 121 + (rx + 3.5 + tilt - 121) * u;
              const fx = (x - sx) / ((ex - sx) || 1);
              if (u > 0.91) return C.paper[4];
              if (fx < 0.09 || fx > 0.91 || u < 0.07 || u > 0.85) return C.blu[0];
              const inV = Math.abs(fx - 0.15) < 0.038 || Math.abs(fx - 0.85) < 0.038;
              const inH = Math.abs(u - 0.14) < 0.034 || Math.abs(u - 0.79) < 0.034;
              if ((inV && u >= 0.11 && u <= 0.82) || (inH && fx >= 0.12 && fx <= 0.88)) return C.W;
              const l = 0.78 - u * 0.28 + fiber(x, y) * 0.06;
              return C.blu[clamp(Math.floor(l * C.blu.length), 2, 5)];
            });
          }
        }, C.ink, C.inkL);
      } else {
        flush(() => {
          quad([[lx, hingeY - 4], [rx + 4, hingeY - 4], [rx + 4, hingeY + 2], [lx, hingeY + 2]], () => C.W);
        }, C.ink, C.inkL);
      }
    }

    // Crisp golden action snap ticks when card slams down
    if (showSnap) {
      flush(() => {
        for (let k = 0; k < 7; k++) {
          plot(131 + k, 117 - k, k > 4 ? C.W : C.fx);
          plot(133 + k, 123 - k * 0.3, k > 4 ? C.W : C.fx);
          plot(75 - k, 114 - k * 0.7, k > 4 ? C.W : C.fx);
        }
      }, C.stand[0], C.stand[1]);
    }

    // Subtle crisp metallic gleam twinkling at top hinge
    const gl = 0.5 + 0.5 * Math.sin((t / PERIOD) * Math.PI * 2);
    if (gl > 0.58) {
      const r = Math.round(3 + (gl - 0.58) * 9);
      flush(() => {
        plot(91, 44 + dy, C.W);
        for (let k = 1; k <= r; k++) {
          const c = k >= r - 1 ? C.ring[4] : C.W;
          plot(91 - k, 44 + dy, c);
          plot(91 + k, 44 + dy, c);
          plot(91, 44 + dy - k, c);
          plot(91, 44 + dy + k, c);
        }
      }, C.stand[0], C.inkL);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return table_tennis_score_flip_hi;
},
function(){
const bamboo_outrigger_canoe_hi = (() => {
  // 横木浮きが付いたアウトリガー舟 12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lyr = new Uint32Array(N * N);
  let x0 = N, y0 = N, x1 = 0, y1 = 0;

  function h(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(a) { return a.map(h); }

  const P = {
    ink: h("#21141e"),
    inkRed: h("#4d131a"),
    inkSea: h("#113461"),
    cord: h("#361f12"),
    cordL: h("#5e3922"),
    W: h("#fffefe"),
    wood: rp(["#381a10", "#592b18", "#804324", "#a86136", "#cc824e", "#e8a872"]),
    bamboo: rp(["#594316", "#876b27", "#b5953e", "#d9bc5d", "#efe08f", "#faf2bd"]),
    sail: rp(["#5e0f18", "#8f1b24", "#bd2d2f", "#e34a3f", "#f7735e", "#ffa38c", "#ffcdc0"]),
    sea: rp(["#113769", "#185294", "#2476bd", "#429ee0", "#7ac6f2", "#bcebff", "#eefaff"])
  };

  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !col) return;
    lyr[y * N + x] = col;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }

  function flush(fn, eD = P.ink, eL = P.ink) {
    x0 = y0 = N; x1 = y1 = 0;
    fn();
    if (x1 < x0) return;
    const minX = Math.max(3, x0 - 1), minY = Math.max(3, y0 - 1);
    const maxX = Math.min(N - 4, x1 + 1), maxY = Math.min(N - 4, y1 + 1);
    for (let y = minY; y <= maxY; y++) {
      const r = y * N;
      for (let x = minX; x <= maxX; x++) {
        const i = r + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (lyr[i - 1] || lyr[i + 1] || lyr[i - N] || lyr[i + N]) {
          buf[i] = (lyr[i - N] || lyr[i - 1]) ? eD : eL;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lyr.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function seg(ax, ay, bx, by, r, colFn) {
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(2, Math.ceil(len * 1.4));
    const lim = Math.ceil(r + 0.5);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = ax + (bx - ax) * u;
      const cy = ay + (by - ay) * u;
      for (let dy = -lim; dy <= lim; dy++) {
        for (let dx = -lim; dx <= lim; dx++) {
          if (dx * dx + dy * dy <= r * r) plot(cx + dx, cy + dy, colFn(u, dx / (r || 1), dy / (r || 1), cx + dx, cy + dy));
        }
      }
    }
  }

  function poly(pts, fn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) plot(x, y, fn(x, y));
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (t / LOOP) * Math.PI * 2;
    const bob = Math.sin(ph) * 4.2;
    const billow = 7.2 + Math.sin(ph * 2) * 3.4;
    const by = bob;
    buf.fill(0);

    // Distant sculpted blue wave crest behind canoe
    flush(() => {
      for (let x = 24; x <= 138; x++) {
        const u = (x - 24) / 114;
        const env = Math.sin(u * Math.PI);
        const crest = 112 - env * 6.0 + Math.sin(u * 10 + ph * 2) * 3.2;
        for (let y = Math.floor(crest); y <= 126; y++) {
          const d = y - crest;
          plot(x, y, d < 2.5 ? P.sea[4] : d < 6.0 ? P.sea[2] : P.sea[1]);
        }
      }
    }, P.inkSea, P.inkSea);

    // Fine braided rigging stays behind sail
    flush(() => {
      seg(77, 27 + by, 34, 94 + by, 0.9, () => P.cord);
      seg(77, 27 + by, 130, 91 + by, 0.9, () => P.cord);
    }, P.ink, P.ink);

    // Slender turned mast & fluttering red pennant flag
    flush(() => {
      seg(77, 25 + by, 80, 106 + by, 2.5, (u, dx) => P.wood[dx < -0.2 ? 4 : dx > 0.3 ? 1 : 3]);
      for (let i = 0; i <= 19; i++) {
        const u = i / 19;
        const wy = 27 + by + Math.sin(ph * 3 + i * 0.42) * 2.8;
        const hw = (1 - u * 0.72) * 2.8;
        for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
          plot(75 - i, wy + dy, dy < 0 ? P.sail[4] : P.sail[2]);
        }
      }
    }, P.ink, P.inkRed);

    // Billowing crimson-red triangular lateen canvas sail!
    flush(() => {
      const yTop = Math.floor(29 + by);
      const yBot = Math.ceil(92 + by);
      for (let y = yTop; y <= yBot; y++) {
        const v = (y - yTop) / ((yBot - yTop) || 1);
        const xL = 79 - (1 - v) * 4.8 + Math.sin(v * Math.PI) * (-billow * 0.28);
        const xR = 79 + v * 50.5 + Math.sin(v * Math.PI) * (billow + 5.8);
        for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
          const u = (x - xL) / ((xR - xL) || 1);
          // Horizontal stitched canvas panel seams + woven sailcloth grain
          const seam = ((y - yTop) % 14) < 1.2;
          const weave = ((x & 1) ^ (y & 1)) ? 0.025 : -0.025;
          const belly = Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
          let val = 0.52 + belly * 0.38 - u * 0.35 - v * 0.14 + weave + dth(x, y) * 0.09;
          if (seam) val -= 0.34;
          if (u < 0.08) val += 0.12;
          if (u > 0.85 || v > 0.88) val -= 0.24;
          plot(x, y, P.sail[clamp(Math.floor(val * P.sail.length), 0, P.sail.length - 1)]);
        }
      }
      // Bottom curved bamboo sail boom spar
      seg(74, 92 + by, 130 + billow * 0.25, 92 + by, 1.9, (u, dx, dy) => P.bamboo[dy < 0 ? 4 : 1]);
    }, P.inkRed, P.ink);

    // Carved teak wooden canoe hull with ornamental upturned bow prow
    flush(() => {
      const hull = [
        [24, 94 + by], [36, 101 + by], [118, 101 + by], [138, 87 + by],
        [130, 104 + by], [115, 118 + by], [41, 118 + by], [27, 106 + by]
      ];
      poly(hull, (x, y) => {
        const rel = y - (101 + by);
        const grain = Math.sin(rel * 0.85 + Math.sin(x * 0.05) * 2.2) * 0.08;
        const l = 0.68 - rel / 19 * 0.52 - Math.abs(x - 66) / 72 * 0.14 + grain + dth(x, y) * 0.09;
        // Carved decorative bamboo-gold geometric band along hull side
        if (Math.abs(rel - 5.2) < 1.5 && x >= 38 && x <= 118) {
          return ((Math.floor(x / 6) & 1) === 0) ? P.bamboo[4] : P.sail[3];
        }
        return P.wood[clamp(Math.floor(l * P.wood.length), 0, 5)];
      });
      // Upturned carved bow finial ornament
      poly([[128, 97 + by], [140, 82 + by], [143, 87 + by], [133, 101 + by]], (x, y) => (y < 90 + by ? P.wood[5] : P.wood[3]));
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) plot(140 + dx, 84 + by + dy, P.sail[3]);
      }
      // Dark hollow dugout cockpit & wooden cross-seat thwarts
      poly([[43, 98 + by], [111, 98 + by], [108, 103 + by], [46, 103 + by]], () => P.wood[0]);
      for (const sx of [60, 94]) {
        poly([[sx, 99 + by], [sx + 5, 99 + by], [sx + 5, 103 + by], [sx, 103 + by]], () => P.wood[4]);
      }
    }, P.ink, P.ink);

    // Two arched bamboo outrigger arms (iako) with dark crossed cord lashings
    flush(() => {
      for (const [ax, bx] of [[58, 43], [98, 84]]) {
        seg(ax, 101 + by, bx, 126 + by, 2.7, (u, dx, dy) => {
          const node = Math.abs((u * 3) % 1 - 0.5) < 0.04;
          if (node) return P.bamboo[0];
          const l = 0.58 - dx * 0.35 - dy * 0.25;
          return P.bamboo[clamp(Math.floor(l * P.bamboo.length), 1, 5)];
        });
        // Lashed dark cord wrappings at hull & pontoon joints
        for (const [lx, ly] of [[ax - 2, 104 + by], [bx + 2, 122 + by]]) {
          for (let k = -3; k <= 3; k++) {
            plot(lx + k, ly - k * 0.35, P.cord);
            plot(lx + k, ly + 1 - k * 0.35, P.cordL);
          }
        }
      }
    }, P.ink, P.ink);

    // Foreground cylindrical bamboo outrigger float (ama)
    flush(() => {
      poly([[22, 123 + by], [99, 123 + by], [111, 126 + by], [99, 130 + by], [24, 130 + by]], (x, y) => {
        const v = (y - (123 + by)) / 7;
        const isNode = ((x - 24) % 21) < 2;
        if (isNode) return v < 0.4 ? P.bamboo[2] : P.bamboo[0];
        const l = 0.85 - v * 0.72 + dth(x, y) * 0.09;
        return P.bamboo[clamp(Math.floor(l * P.bamboo.length), 0, 5)];
      });
    }, P.ink, P.ink);

    // Rolling sculptural blue ocean wave ribbon in foreground + animated bow spray!
    flush(() => {
      for (let x = 19; x <= 143; x++) {
        const u = (x - 19) / 124;
        const env = Math.sin(u * Math.PI);
        const top = 128 - Math.sin(u * 13 + ph * 2.0) * 4.2 - env * 3.8;
        const bot = 138 + env * 5.2 + Math.cos(u * 9 - ph * 2.0) * 2.6;
        for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
          const dTop = y - top;
          const dBot = bot - y;
          let col;
          if (dTop < 2.2) col = (Math.sin(x * 0.32 + ph * 2) > 0.05) ? P.W : P.sea[5];
          else if (dTop < 5.0) col = P.sea[4];
          else if (dBot < 2.6) col = P.sea[0];
          else {
            const v = dTop / ((bot - top) || 1);
            const li = clamp(Math.floor((0.72 - v * 0.65 + dth(x, y) * 0.14) * P.sea.length), 0, 4);
            col = P.sea[li];
          }
          plot(x, y, col);
        }
      }
      // Crisp leaping bow & float sea-spray droplets
      for (let i = 0; i < 4; i++) {
        const cyc = ((t / 12) + i * 0.25) % 1;
        const sx = 131 + cyc * 11 - (i % 2) * 3;
        const sy = 118 - Math.sin(cyc * Math.PI) * (10 + i * 2);
        plot(sx, sy, cyc < 0.55 ? P.W : P.sea[5]);
        plot(sx + 1, sy, P.W);
        plot(sx, sy + 1, P.sea[4]);
      }
      const fCyc = ((t + 6) % 12) / 12;
      const fx = 109 + fCyc * 7;
      const fy = 121 - Math.sin(fCyc * Math.PI) * 7.5;
      plot(fx, fy, P.W);
      plot(fx + 1, fy, P.sea[5]);
    }, P.inkSea, P.ink);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return bamboo_outrigger_canoe_hi;
},
function(){
const hex_honeycomb_aluminum_hi = (() => {
  // 軽量な銀色のアルミハニカム材 12fps・48コマ
  const DIM = 164;
  const PERIOD = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = DIM;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const RAMP = [
    c32("#1e2436"), // 0 deep outline
    c32("#2a3247"), // 1 hollow floor shadow
    c32("#3b465e"), // 2 deep wall AO
    c32("#52607a"), // 3 dark foil
    c32("#6a7a96"), // 4 cool mid foil
    c32("#8797b3"), // 5 mid brushed aluminum
    c32("#a7b7cf"), // 6 bright foil
    c32("#c5d2e6"), // 7 machined rim
    c32("#e0e9f7"), // 8 bright specular silver
    c32("#f2f7ff"), // 9 razor gleam
    c32("#bae3ff"), // 10 sky-silver glint sweep
    c32("#fffefe")  // 11 pure white spark
  ];

  // Store static geometry into indexed buffer for instant zero-allocation sweeps!
  const occ = new Uint8Array(DIM * DIM);
  const baseIdx = new Uint8Array(DIM * DIM);
  const rimFlag = new Uint8Array(DIM * DIM);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function setPx(x, y, idx, isRim) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    const k = y * DIM + x;
    occ[k] = 1;
    baseIdx[k] = idx;
    rimFlag[k] = isRim ? 1 : 0;
  }

  function fillPoly(pts, fn) {
    let minY = DIM, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const res = fn(x, y);
          setPx(x, y, res[0], res[1]);
        }
      }
    }
  }

  function drawEdge(ax, ay, bx, by, idx, isRim) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.6));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      setPx(ax + (bx - ax) * u, ay + (by - ay) * u, idx, isRim);
    }
  }

  function hexPts(cx, cy, rx, ry) {
    const outPts = [];
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3);
      outPts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return outPts;
  }

  // Isometric precision aluminum honeycomb cluster matching 16bit orientation
  const RX = 21.2;
  const RY = 16.9;
  const DEPTH = 36;
  const CELLS = [];
  const colPitch = RX * 1.5;
  const rowPitch = RY * Math.sqrt(3);
  for (let c = -2; c <= 2; c++) {
    for (let r = -2; r <= 2; r++) {
      const q = c;
      const s = r - Math.floor((c - (c & 1)) / 2);
      const dist = (Math.abs(q) + Math.abs(s) + Math.abs(q + s)) / 2;
      if (dist <= 1.7 || (Math.abs(c) === 2 && (r === -1 || r === 0))) {
        const cx = 82 + c * colPitch;
        const cy = 66.5 + (r + (c & 1) * 0.5) * rowPitch;
        if (cx > 24 && cx < 140 && cy > 26 && cy < 108) {
          CELLS.push({ cx, cy });
        }
      }
    }
  }
  CELLS.sort((a, b) => a.cy - b.cy);

  function buildPanel() {
    // 1. Extruded outer 3D machined aluminum slab side walls
    for (const cell of CELLS) {
      const vt = hexPts(cell.cx, cell.cy, RX, RY);
      const vb = hexPts(cell.cx, cell.cy + DEPTH, RX, RY);
      fillPoly([vt[0], vt[1], vb[1], vb[0]], (x, y) => {
        const v = (y - cell.cy) / DEPTH;
        const brush = Math.sin(x * 1.5) * 0.25;
        return [clamp(Math.round(5.6 - v * 2.2 + brush + dth(x, y) * 0.6), 3, 6), false];
      });
      fillPoly([vt[1], vt[2], vb[2], vb[1]], (x, y) => {
        const v = (y - cell.cy) / DEPTH;
        const brush = Math.sin(x * 1.5) * 0.2;
        return [clamp(Math.round(4.6 - v * 2.1 + brush + dth(x, y) * 0.6), 2, 5), false];
      });
      fillPoly([vt[2], vt[3], vb[3], vb[2]], (x, y) => {
        const v = (y - cell.cy) / DEPTH;
        return [clamp(Math.round(3.3 - v * 2.0 + dth(x, y) * 0.5), 1, 4), false];
      });
      // Crisp vertical machined fold creases
      drawEdge(vt[1][0], vt[1][1], vb[1][0], vb[1][1], 7, true);
      drawEdge(vt[2][0], vt[2][1], vb[2][0], vb[2][1], 1, false);
      drawEdge(vb[0][0], vb[0][1], vb[1][0], vb[1][1], 2, false);
      drawEdge(vb[1][0], vb[1][1], vb[2][0], vb[2][1], 1, false);
    }

    // 2. Hollow hex cavities & razor-sharp machined aluminum rims
    for (const cell of CELLS) {
      const outer = hexPts(cell.cx, cell.cy, RX, RY);
      const inner = hexPts(cell.cx, cell.cy, RX - 3.6, RY - 3.0);
      const floor = hexPts(cell.cx, cell.cy + DEPTH * 0.72, RX - 3.6, RY - 3.0);

      // Shaded hollow bottom cell cavity
      fillPoly(inner, (x, y) => {
        const d = Math.hypot((x - cell.cx) / RX, (y - cell.cy) / RY);
        return [d > 0.6 ? 1 : 2, false];
      });
      // Interior brushed foil walls with realistic depth AO
      fillPoly([inner[3], inner[4], floor[4], floor[3]], (x, y) => {
        const v = (y - (cell.cy - RY)) / (RY * 2);
        const micro = Math.sin(x * 1.9) * 0.25;
        return [clamp(Math.round(6.2 - v * 2.5 + micro + dth(x, y) * 0.6), 3, 6), false];
      });
      fillPoly([inner[4], inner[5], floor[5], floor[4]], (x, y) => {
        const v = (y - (cell.cy - RY)) / (RY * 2);
        return [clamp(Math.round(4.4 - v * 2.1 + dth(x, y) * 0.5), 2, 5), false];
      });
      fillPoly([inner[5], inner[0], floor[0], floor[5]], (x, y) => {
        const v = (y - (cell.cy - RY)) / (RY * 2);
        return [clamp(Math.round(3.6 - v * 1.8 + dth(x, y) * 0.5), 1, 4), false];
      });
      drawEdge(inner[4][0], inner[4][1], inner[4][0], Math.min(cell.cy + RY - 2, floor[4][1]), 6, false);

      // Beveled top aluminum foil rim faces
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        const base = (i === 3 || i === 4) ? 8 : (i === 2 || i === 5) ? 7 : 6;
        fillPoly([outer[i], outer[j], inner[j], inner[i]], () => [base, true]);
      }
      // Razor edge specular ridge line
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        drawEdge(outer[i][0], outer[i][1], outer[j][0], outer[j][1], (i === 3 || i === 4) ? 9 : 7, true);
      }
    }
  }

  buildPanel();

  // Compute crisp 1px outer silhouette contour
  const isEdge = new Uint8Array(DIM * DIM);
  for (let y = 1; y < DIM - 1; y++) {
    const r = y * DIM;
    for (let x = 1; x < DIM - 1; x++) {
      const k = r + x;
      if (!occ[k] && (occ[k - 1] || occ[k + 1] || occ[k - DIM] || occ[k + DIM])) {
        isEdge[k] = 1;
      }
    }
  }

  // Gather active pixel indices once for ultra-fast animation blits
  const activePts = [];
  for (let y = 0; y < DIM; y++) {
    const r = y * DIM;
    for (let x = 0; x < DIM; x++) {
      const k = r + x;
      if (occ[k]) {
        activePts.push(k, x * 0.85 + y * 1.05, baseIdx[k], rimFlag[k]);
      }
    }
  }
  const edgePts = [];
  for (let k = 0; k < DIM * DIM; k++) {
    if (isEdge[k]) edgePts.push(k);
  }

  function drawSpark(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    const setS = (x, y, col) => {
      if (x >= 4 && y >= 4 && x <= DIM - 5 && y <= DIM - 5) out[y * DIM + x] = col;
    };
    const core = Math.floor(r * 0.3);
    for (let dy = -core; dy <= core; dy++) {
      for (let dx = -core; dx <= core; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= core + 1) setS(cx + dx, cy + dy, RAMP[11]);
      }
    }
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? RAMP[10] : RAMP[11];
      setS(cx - k, cy, c);
      setS(cx + k, cy, c);
      setS(cx, cy - k, c);
      setS(cx, cy + k, c);
    }
  }

  const SPOTS = [
    [51, 53, 11],
    [82, 43, 17],
    [106, 60, 25],
    [70, 87, 29],
    [111, 94, 34]
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.fill(0);

    // Draw dark metallic silhouette outline
    const outlineCol = RAMP[0];
    for (let i = 0; i < edgePts.length; i++) out[edgePts[i]] = outlineCol;

    // Fast diagonal metallic sheen sweep across precision honeycomb!
    const sweep = -48 + (t / PERIOD) * 338;
    for (let i = 0; i < activePts.length; i += 4) {
      const k = activePts[i];
      const diag = activePts[i + 1];
      const b = activePts[i + 2];
      const rim = activePts[i + 3];
      const d = Math.abs(diag - sweep);
      let col;
      if (d < 4.8 && (rim || b >= 4)) col = RAMP[11];
      else if (d < 10.5 && (rim || b >= 3)) col = RAMP[9];
      else if (d < 18.0 && b >= 2) col = rim ? RAMP[10] : RAMP[clamp(b + 2, 0, 9)];
      else col = RAMP[b];
      out[k] = col;
    }

    // Crisp metallic vertex glints flashing as sheen sweeps over edges
    for (const [sx, sy, peak] of SPOTS) {
      const dist = Math.abs(t - peak);
      const wrap = Math.min(dist, PERIOD - dist);
      if (wrap <= 4) drawSpark(sx, sy, 7 - wrap * 1.4);
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return hex_honeycomb_aluminum_hi;
},
function(){
const electric_bottle_sterilizer_hi = (() => {
  // 哺乳瓶を蒸すドーム型除菌家電 12fps・48コマ
  const N = 164;
  const CYCLE = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bgLayer = new Uint32Array(N * N);
  const fgLayer = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function c(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }
  function rp(a) { return a.map(c); }

  const P = {
    ink: c("#1d2638"),
    inkB: c("#32587d"),
    W: c("#fffefe"),
    body: rp(["#8291ab", "#a8b6cc", "#cbd6e6", "#e5ecf7", "#f5f8fc", "#fffefe"]),
    sky: rp(["#2d6896", "#448abf", "#6bb0de", "#9ed4f5", "#cceeff", "#ebf9ff"]),
    glass: rp(["#7ba5c7", "#a5cde8", "#cde8f7", "#e6f6ff"]),
    bottle: rp(["#87a2bd", "#aec6dc", "#d4e4f2", "#eff6fc", "#fffefe"]),
    nip: rp(["#a87448", "#c99261", "#e6b481", "#f7d6ac", "#ffedd4"]),
    cb: rp(["#3275a8", "#509cd1", "#85c7f0", "#bfe6fc"]),
    cp: rp(["#b3546c", "#d9738c", "#f29eb0", "#ffd1db"]),
    steam: rp(["#b9d4e8", "#dcecf7", "#f2f9fd", "#fffefe"]),
    ledOn: c("#63ebad"),
    ledOff: c("#237859")
  };

  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !col) return;
    tmp[y * N + x] = col;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }

  function flush(dest, fn, eD = P.ink, eL = P.inkB) {
    lx0 = ly0 = N; lx1 = ly1 = 0;
    fn();
    if (lx1 < lx0) return;
    const minX = Math.max(3, lx0 - 1), minY = Math.max(3, ly0 - 1);
    const maxX = Math.min(N - 4, lx1 + 1), maxY = Math.min(N - 4, ly1 + 1);
    for (let y = minY; y <= maxY; y++) {
      const r = y * N;
      for (let x = minX; x <= maxX; x++) {
        const i = r + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          dest[i] = (tmp[i - N] || tmp[i - 1]) ? eD : eL;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) tmp.fill(0, y * N + lx0, y * N + lx1 + 1);
  }

  function poly(pts, fn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) plot(x, y, fn(x, y));
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) plot(x, y, fn(u, v, x, y));
      }
    }
  }

  const DOME_CX = 82, DOME_CY = 99, DOME_RX = 44.5, DOME_RY = 66.0;

  function drawBottle(dest, cx, colRamp) {
    flush(dest, () => {
      // Clear glass bottle cylinder body
      poly([[cx - 12, 70], [cx + 12, 70], [cx + 12, 103], [cx - 12, 103]], (x, y) => {
        const u = (x - cx) / 12;
        // Delicate horizontal measurement tick lines (no numbers!)
        if ((y === 79 || y === 86 || y === 93) && Math.abs(x - cx) <= 4) return P.sky[1];
        if (u < -0.52) return P.W;
        if (u < -0.22) return P.bottle[3];
        if (u > 0.56) return P.bottle[0];
        return P.bottle[u < 0.15 ? 2 : 1];
      });
      // Rounded glass bottle shoulder
      poly([[cx - 12, 70], [cx - 8.4, 62.5], [cx + 8.4, 62.5], [cx + 12, 70]], (x) => {
        const u = (x - cx) / 12;
        return u < -0.15 ? P.W : u > 0.5 ? P.bottle[1] : P.bottle[2];
      });
      // Colored screw collar ring with subtle vertical grip grooves
      poly([[cx - 10, 55.5], [cx + 10, 55.5], [cx + 10, 63.5], [cx - 10, 63.5]], (x, y) => {
        const u = (x - cx) / 10;
        const rib = ((Math.round(x) % 3) === 0) ? -0.14 : 0;
        const l = 0.65 - u * 0.45 - (y - 55.5) / 8 * 0.15 + rib;
        return colRamp[clamp(Math.floor(l * colRamp.length), 0, 3)];
      });
      // Silicone nipple bulb & flanged base
      ell(cx, 49.5, 6.0, 7.2, (u, v) => {
        const l = 0.68 - u * 0.45 - v * 0.35;
        return P.nip[clamp(Math.floor(l * P.nip.length), 0, 4)];
      });
      poly([[cx - 7.8, 53], [cx + 7.8, 53], [cx + 8.5, 56.5], [cx - 8.5, 56.5]], (x) => {
        return x < cx ? P.nip[3] : P.nip[1];
      });
    }, P.ink, P.inkB);
  }

  function buildStaticLayers() {
    // Back layer: rubber feet + sky-blue interior chamber backdrop
    flush(bgLayer, () => {
      poly([[38, 135], [53, 135], [50, 142], [41, 142]], (x) => (x < 45 ? P.sky[1] : P.sky[0]));
      poly([[111, 135], [126, 135], [123, 142], [114, 142]], (x) => (x < 118 ? P.sky[1] : P.sky[0]));
    }, P.ink, P.ink);

    flush(bgLayer, () => {
      for (let y = 34; y <= 101; y++) {
        const v = (y - DOME_CY) / DOME_RY;
        if (v < -1 || v > 1) continue;
        const hw = DOME_RX * Math.sqrt(Math.max(0, 1 - v * v));
        for (let x = Math.ceil(DOME_CX - hw); x <= Math.floor(DOME_CX + hw); x++) {
          const edge = Math.abs(x - DOME_CX) > hw - 4.2 || y < 38;
          bgLayer[y * N + x] = 0; // handled by plot
          plot(x, y, edge ? P.glass[2] : P.glass[3]);
        }
      }
    }, P.inkB, P.inkB);

    // Foreground static layer: sky-blue top handle knob + rounded white heater base
    flush(fgLayer, () => {
      ell(82, 30.0, 11.6, 7.6, (u, v) => {
        const l = 0.72 - u * 0.36 - v * 0.50;
        return P.sky[clamp(Math.floor(l * P.sky.length), 0, 5)];
      });
      poly([[73.5, 34], [90.5, 34], [91.5, 38.5], [72.5, 38.5]], (x) => (x < 82 ? P.sky[3] : P.sky[1]));
    }, P.ink, P.inkB);

    flush(fgLayer, () => {
      // Sky-blue dome seat collar bezel
      poly([[34, 101], [130, 101], [132, 111], [32, 111]], (x, y) => {
        if (y <= 103) return P.sky[4];
        const l = 0.65 - (x - 32) / 100 * 0.38 - (y - 101) / 10 * 0.16;
        return P.sky[clamp(Math.floor(l * P.sky.length), 0, 4)];
      });
      // Smooth injection-molded white body shell
      poly([[32, 109], [132, 109], [127, 137], [37, 137]], (x, y) => {
        if (y <= 111) return P.W;
        const u = (x - 82) / 50;
        const v = (y - 109) / 28;
        const shine = (u > -0.78 && u < -0.45) ? 0.24 : 0;
        const l = 0.70 - u * 0.28 - v * 0.36 + shine + dth(x, y) * 0.08;
        return P.body[clamp(Math.floor(l * P.body.length), 0, 5)];
      });
      // Recessed pastel sky-blue control front band
      poly([[53, 116], [111, 116], [111, 130], [53, 130]], (x, y) => {
        if (y <= 118) return P.sky[4];
        if (y >= 128) return P.sky[0];
        const l = 0.62 - (x - 53) / 58 * 0.22;
        return P.sky[clamp(Math.floor(l * P.sky.length), 1, 4)];
      });
      // Tactile white center power button
      ell(82, 123, 7.2, 5.8, (u, v) => {
        if (Math.hypot(u, v) > 0.78) return P.body[1];
        return u + v < -0.15 ? P.W : P.body[3];
      });
      // Subtle twin steam vent indicator dots on right
      ell(100, 123, 2.0, 2.0, () => P.sky[0]);
      ell(105, 123, 2.0, 2.0, () => P.sky[0]);
    }, P.ink, P.inkB);
  }

  function drawSparkle(cx, cy, r, tipCol) {
    r = Math.round(r);
    if (r < 2) return;
    flush(frameBuf, () => {
      plot(cx, cy, P.W);
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? tipCol : P.W;
        plot(cx - k, cy, c);
        plot(cx + k, cy, c);
        plot(cx, cy - k, c);
        plot(cx, cy + k, c);
      }
      const core = Math.floor(r * 0.3);
      for (let dy = -core; dy <= core; dy++) {
        for (let dx = -core; dx <= core; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= core + 1) plot(cx + dx, cy + dy, P.W);
        }
      }
    }, P.inkB, P.sky[2]);
  }

  function drawSteamPuff(sx, sy, rr) {
    const lim = Math.ceil(rr);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const xx = Math.round(sx + dx);
        const yy = Math.round(sy + dy);
        if (yy >= 100 || yy <= 37) continue;
        const du = (xx - DOME_CX) / (DOME_RX - 3.6);
        const dv = (yy - DOME_CY) / (DOME_RY - 3.6);
        if (du * du + dv * dv > 0.96) continue;
        const d = Math.hypot(dx, dy) / rr;
        if (d <= 1.0) {
          const val = (1 - d) * 0.9 + dth(xx, yy) * 0.25;
          if (val > 0.56) frameBuf[yy * N + xx] = P.W;
          else if (val > 0.30) frameBuf[yy * N + xx] = P.steam[2];
          else if (d < 0.78) frameBuf[yy * N + xx] = P.steam[1];
        }
      }
    }
  }

  buildStaticLayers();

  // Precompute bottle layer separately so it composites crisply above back steam!
  const bottleLayer = new Uint32Array(N * N);
  drawBottle(bottleLayer, 66.5, P.cb);
  drawBottle(bottleLayer, 97.5, P.cp);

  const PUFFS = [
    { bx: 50, off: 0.05, r: 8.8 },
    { bx: 82, off: 0.25, r: 9.8 },
    { bx: 114, off: 0.48, r: 8.6 },
    { bx: 57, off: 0.65, r: 7.4 },
    { bx: 106, off: 0.82, r: 7.8 },
    { bx: 82, off: 0.90, r: 7.8 }
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % CYCLE) + CYCLE) % CYCLE;
    const ph = (t / CYCLE) * Math.PI * 2;
    frameBuf.set(bgLayer);

    // Rising gentle back steam clouds inside dome
    for (let i = 0; i < 6; i++) {
      const u = ((t / CYCLE) + i * 0.17) % 1;
      const sx = 58 + (i % 3) * 24 + Math.sin(u * Math.PI * 2 + i) * 7.2;
      const sy = 100 - u * 56;
      const r = 6.2 + Math.sin(u * Math.PI) * 5.2;
      drawSteamPuff(sx, sy, r);
    }

    // Crisp glass baby bottles standing inside dome
    for (let i = 0; i < N * N; i++) {
      if (bottleLayer[i]) frameBuf[i] = bottleLayer[i];
    }

    // Swirling foreground steam puffs concentrated near bottom heater & sides
    for (const p of PUFFS) {
      const u = ((t / CYCLE) + p.off) % 1;
      if (u > 0.88) continue;
      const sx = p.bx + Math.sin(u * Math.PI * 2 + p.off * 8) * 5.2;
      const sy = 100 - u * 42;
      const rr = p.r * (0.65 + Math.sin(u * Math.PI) * 0.45);
      // Clip lightly along center upper band so bottles stay clearly legible
      if (u < 0.42 || Math.abs(p.bx - 82) > 12) {
        drawSteamPuff(sx, sy, rr);
      } else {
        drawSteamPuff(sx, sy, rr * 0.65);
      }
    }

    // Transparent clear glass dome rim & curved sliding specular reflection
    flush(frameBuf, () => {
      poly([[36, 97], [128, 97], [128, 102], [36, 102]], (x) => (x < 78 ? P.W : P.glass[1]));
      const shift = Math.sin(ph) * 2.0;
      for (let y = 41; y <= 92; y++) {
        const v = (y - DOME_CY) / DOME_RY;
        const hw = DOME_RX * Math.sqrt(Math.max(0, 1 - v * v));
        const rx = DOME_CX - hw + 6.8 + shift;
        plot(rx, y, P.W);
        plot(rx + 1, y, P.W);
        if (y >= 48 && y <= 84) plot(rx + 2, y, P.glass[3]);
        plot(DOME_CX + hw - 4.8, y, P.glass[1]);
      }
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.018) {
        plot(DOME_CX + Math.cos(a) * DOME_RX, DOME_CY + Math.sin(a) * DOME_RY, P.sky[2]);
      }
    }, P.ink, P.inkB);

    // Composite static knob & white heater base
    for (let i = 0; i < N * N; i++) {
      if (fgLayer[i]) frameBuf[i] = fgLayer[i];
    }

    // Glowing status LED dot beside power button
    const ledOn = Math.sin(ph * 2) > -0.2;
    flush(frameBuf, () => {
      ell(64, 123, 2.8, 2.8, (u, v) => {
        if (!ledOn) return P.ledOff;
        return Math.hypot(u + 0.2, v + 0.2) < 0.55 ? P.W : P.ledOn;
      });
    }, P.inkB, P.inkB);

    // Cleanliness sparkles twinkling gently outside glass dome
    const s1 = Math.max(0, Math.sin(ph * 2));
    const s2 = Math.max(0, Math.sin(ph * 2 + 2.1));
    const s3 = Math.max(0, Math.sin(ph * 2 + 4.2));
    if (s1 > 0.2) drawSparkle(36, 53, 3 + Math.round(s1 * 5.2), P.sky[3]);
    if (s2 > 0.2) drawSparkle(128, 60, 3 + Math.round(s2 * 5.2), P.sky[4]);
    if (s3 > 0.2) drawSparkle(116, 29, 2 + Math.round(s3 * 4.4), P.sky[3]);

    out.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return electric_bottle_sterilizer_hi;
},
function(){
const plaza_drinking_spout_arc_hi = (() => {
  // 放物線の水が跳ねる広場の水盤 12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticStone = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const lyr = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function h(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }
  function rp(a) { return a.map(h); }

  const P = {
    ink: h("#201f30"),
    inkW: h("#113c6e"),
    inkM: h("#25528a"),
    W: h("#fffefe"),
    stone: rp(["#494a59", "#656575", "#858391", "#a8a3ac", "#cbc5c4", "#e6dfd7", "#f7f1e8"]),
    moss: rp(["#3c5e3a", "#58804f", "#7ca669"]),
    bronze: rp(["#332215", "#5c3f24", "#8a6337", "#bd8f51", "#e6c17e"]),
    water: rp(["#123f75", "#1c62ab", "#328cd1", "#61b6ed", "#a3e0fa", "#dbf7ff", "#fffefe"])
  };

  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function speck(x, y) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296 - 0.5;
  }

  function plot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !col) return;
    lyr[y * N + x] = col;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }

  function flush(dst, fn, eD = P.ink, eL = P.ink) {
    lx0 = ly0 = N; lx1 = ly1 = 0;
    fn();
    if (lx1 < lx0) return;
    const minX = Math.max(3, lx0 - 1), minY = Math.max(3, ly0 - 1);
    const maxX = Math.min(N - 4, lx1 + 1), maxY = Math.min(N - 4, ly1 + 1);
    for (let y = minY; y <= maxY; y++) {
      const r = y * N;
      for (let x = minX; x <= maxX; x++) {
        const i = r + x;
        if (lyr[i]) { dst[i] = lyr[i]; continue; }
        if (lyr[i - 1] || lyr[i + 1] || lyr[i - N] || lyr[i + N]) {
          dst[i] = (lyr[i - N] || lyr[i - 1]) ? eD : eL;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) lyr.fill(0, y * N + lx0, y * N + lx1 + 1);
  }

  function poly(pts, fn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) plot(x, y, fn(x, y));
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) plot(x, y, fn(u, v, x, y));
      }
    }
  }

  const CX = 82;

  function buildStone() {
    // Stepped octagonal pedestal plinth & fluted classical stone column
    flush(staticStone, () => {
      poly([[53, 130], [111, 130], [116, 140], [48, 140]], (x, y) => {
        if (y <= 132) return P.stone[5];
        const l = 0.56 - (x - 48) / 68 * 0.42 + speck(x, y) * 0.14 + dth(x, y) * 0.08;
        return P.stone[clamp(Math.floor(l * P.stone.length), 0, 5)];
      });
      poly([[60, 122], [104, 122], [109, 130], [55, 130]], (x, y) => {
        if (y <= 124) return P.stone[6];
        const l = 0.62 - (x - 55) / 54 * 0.40 + speck(x, y) * 0.12;
        return P.stone[clamp(Math.floor(l * P.stone.length), 1, 6)];
      });
      // Fluted support column
      poly([[67, 100], [97, 100], [101, 122], [63, 122]], (x, y) => {
        const flute = Math.sin((x - 67) * 0.62) * 0.14;
        const l = 0.62 - (x - 63) / 38 * 0.46 + flute + speck(x, y) * 0.12 + dth(x, y) * 0.08;
        return P.stone[clamp(Math.floor(l * P.stone.length), 0, 6)];
      });
      // Delicate aged moss tufts tucked at plinth crevices
      for (const [mx, my, r] of [[56, 131, 3.2], [60, 133, 2.2], [107, 132, 2.6]]) {
        ell(mx, my, r, r * 0.7, (u, v) => P.moss[v < 0 ? 2 : 0]);
      }
    }, P.ink, P.ink);

    // Sculpted circular limestone receiving bowl with gadrooned carved belly ribs
    flush(staticStone, () => {
      for (let y = 82; y <= 111; y++) {
        const v = (y - 82) / 29;
        const hw = 53 * Math.sqrt(Math.max(0.08, 1 - v * v * 0.85));
        for (let x = Math.ceil(CX - hw); x <= Math.floor(CX + hw); x++) {
          const u = (x - CX) / (hw || 1);
          const rib = Math.sin(u * 13) * 0.08 * (1 - v * 0.45);
          const l = 0.62 - 0.36 * u - 0.44 * v + rib + speck(x, y) * 0.11 + dth(x, y) * 0.08;
          plot(x, y, P.stone[clamp(Math.floor(l * P.stone.length), 0, 5)]);
        }
      }
      // Subtle weathered moss patch along bowl rim edge
      ell(42, 94, 4.2, 2.4, (u, v) => P.moss[v < 0 ? 2 : 1]);

      // Broad chamfered stone rim oval
      ell(CX, 81.0, 58.0, 22.2, (u, v, x, y) => {
        const d = Math.hypot(u, v);
        const l = 0.74 - 0.24 * u - 0.28 * v + (d > 0.90 ? -0.14 : 0) + speck(x, y) * 0.09 + dth(x, y) * 0.07;
        return P.stone[clamp(Math.floor(l * P.stone.length), 1, 6)];
      });
    }, P.ink, P.ink);

    // Carved stone spout post & aged bronze drinking nozzle on left rim
    flush(staticStone, () => {
      poly([[24, 55], [39, 55], [41, 80], [22, 80]], (x, y) => {
        if (y <= 57) return P.stone[6];
        const l = 0.68 - (x - 22) / 19 * 0.44 + speck(x, y) * 0.11;
        return P.stone[clamp(Math.floor(l * P.stone.length), 1, 6)];
      });
      ell(31.5, 54.0, 8.8, 6.0, (u, v, x, y) => {
        const l = 0.78 - u * 0.35 - v * 0.38 + speck(x, y) * 0.09;
        return P.stone[clamp(Math.floor(l * P.stone.length), 2, 6)];
      });
      // Aged bronze protruding nozzle angled cleanly upward-right
      poly([[34, 62], [49, 55], [52, 60], [37, 70]], (x, y) => {
        const l = 0.74 - (y - 55) / 15 * 0.62 - (x - 34) / 18 * 0.12;
        return P.bronze[clamp(Math.floor(l * P.bronze.length), 0, 4)];
      });
      ell(50, 57.5, 2.2, 2.8, (u, v) => (u + v < 0 ? P.bronze[4] : P.bronze[0]));
    }, P.ink, P.ink);
  }

  buildStone();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (t / LOOP) * Math.PI * 2;
    buf.set(staticStone);

    // Clear rippling blue water pool recessed inside limestone bowl
    const impX = 87, impY = 81.0;
    flush(buf, () => {
      ell(CX, 81.0, 47.4, 15.5, (u, v, x, y) => {
        if (v < -0.68) return P.water[0]; // shadowed inner rim lip
        const d = Math.hypot(x - impX, (y - impY) * 2.5);
        const ripple = Math.sin(d * 0.48 - ph * 4.0);
        if (d < 8.5) return ripple > 0.0 ? P.W : P.water[5];
        if (ripple > 0.66) return P.water[5];
        if (ripple > 0.28) return P.water[4];
        if (Math.hypot(u, v) > 0.86) return P.water[0];
        const caustic = Math.sin(x * 0.25 + y * 0.32 + ph * 2) > 0.75;
        return caustic ? P.water[3] : P.water[dth(x, y) > 0 ? 2 : 1];
      });
    }, P.stone[1], P.stone[0]);

    // Graceful high parabolic water arc from nozzle (49, 57) to impact center (87, 80.5)
    flush(buf, () => {
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = 49 + u * 38.0;
        const y = 57.5 + (80.5 - 57.5) * u - Math.sin(u * Math.PI) * 39.5;
        const r = 3.9 - Math.abs(u - 0.5) * 1.1;
        const lim = Math.ceil(r + 0.5);
        const pulse = Math.sin(u * 19 - ph * 5.0);
        for (let dy = -lim; dy <= lim; dy++) {
          for (let dx = -lim; dx <= lim; dx++) {
            if (Math.hypot(dx, dy) > r) continue;
            let col;
            if (dy < -1.0 || (pulse > 0.62 && dy < 0.8)) col = P.W;
            else if (pulse > 0.1) col = P.water[5];
            else if (dy > r * 0.45) col = P.water[1];
            else col = P.water[3];
            plot(x + dx, y + dy, col);
          }
        }
      }
      // Sparkling flying micro-droplets tracing alongside the arc
      for (let k = 0; k < 2; k++) {
        const du = ((t + k * 6) / 12) % 1;
        const dx = 54 + du * 32;
        const dy = 36 + k * 11 - Math.sin(du * Math.PI) * (9 + k * 2);
        plot(dx, dy, P.W);
        plot(dx + 1, dy, P.water[5]);
      }
    }, P.inkW, P.inkM);

    // Lively white splash crown & flying water droplets bursting at pool impact!
    flush(buf, () => {
      for (let k = 0; k < 9; k++) {
        const cyc = ((t / LOOP) * 4 + k / 9) % 1;
        if (cyc >= 0.86) continue;
        const ang = -Math.PI * 0.88 + (k / 8) * Math.PI * 0.76;
        const spd = 11.0 + (k % 3) * 5.4;
        const sx = impX + Math.cos(ang) * (cyc * spd * 1.6);
        const sy = impY + Math.sin(ang) * (cyc * spd) + cyc * cyc * 15.5;
        const col = cyc < 0.44 ? P.W : P.water[5];
        plot(sx, sy, col);
        plot(sx + 1, sy, col);
        if (cyc < 0.5) plot(sx, sy + 1, P.water[4]);
      }
      const fw = 7.8 + Math.sin(ph * 6) * 2.0;
      ell(impX, impY, fw, 4.4, (u, v) => (Math.hypot(u, v) < 0.65 ? P.W : P.water[5]));
    }, P.inkM, P.water[2]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return plaza_drinking_spout_arc_hi;
}
]);
