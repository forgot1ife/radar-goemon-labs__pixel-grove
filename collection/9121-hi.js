window.pixelBatch("9121-hi",[
function(){
const drink_mixed_juice_hi = (() => {
  // ミックスジュース 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function makeRamp(...list) { return list.map(hex); }
  function ditherPick(ramp, v, x, y, amt) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * ramp.length + b * amt);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const INK_G = hex("#20243d");
  const INK_F = hex("#451822");
  const INK_S = hex("#361520");
  const W = hex("#ffffff");
  const GL = makeRamp("#405278", "#5b729c", "#7c96bd", "#a1b9d9", "#c3d8ed", "#e2effa", "#f4faff", "#ffffff");
  const JU = makeRamp("#8f4616", "#b8641d", "#d98427", "#eba234", "#f7be4a", "#ffd566", "#ffe891", "#fff4bd", "#fffbe0");
  const FOAM = makeRamp("#c2a178", "#dbbe97", "#eed9b8", "#f7ead0", "#fff7e8", "#ffffff");
  const OR_RIND = makeRamp("#73220a", "#a3360e", "#d45517", "#f27c22", "#ffa43b", "#ffc864");
  const OR_PITH = makeRamp("#bfb49d", "#ded6c3", "#f2ece0", "#fffcf2");
  const OR_PULP = makeRamp("#8c2d0b", "#bf4914", "#e66f1f", "#ff9633", "#ffbb54", "#ffdb85");
  const CHERRY = makeRamp("#3d0414", "#6e0a21", "#a3142d", "#d4243e", "#f24455", "#ff707f", "#ffa8b2", "#ffdbe0");
  const STEM = makeRamp("#153b1e", "#26612b", "#418f38", "#6ec24f", "#9fe070");
  const STR_R = makeRamp("#691220", "#9e1c2e", "#d42e40", "#f55865", "#ff8d96");
  const STR_W = makeRamp("#99a0b8", "#c4cade", "#e3e8f2", "#f7f9ff", "#ffffff");
  const SPARK = hex("#fff49c");

  function setPx(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edgeCol, shadowCol, thick) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const t = thick || 1;
    const y0 = Math.max(3, by0 - t), y1 = Math.min(S - 4, by1 + t);
    const x0 = Math.max(3, bx0 - t), x1 = Math.min(S - 4, bx1 + t);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edgeCol) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (t >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) {
          const below = tmp[i - S] || tmp[i - S * 2];
          buf[i] = (below && shadowCol) ? shadowCol : edgeCol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function fillDisc(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      const v2 = v * v;
      if (v2 > 1.0) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v2 <= 1.0) {
          const col = fn(x, y, u, v);
          if (col) setPx(x, y, col);
        }
      }
    }
  }

  // Retro tulip-footed glass profile (native 164px coordinates)
  // Spans y = 41..149, centered at cx = 80
  const GX = 80;
  function bowlHalfW(y) {
    if (y < 52) return 38.0 - (52 - y) * 0.42;
    if (y < 86) return 38.0 + Math.sin((y - 52) / 34 * Math.PI) * 3.8;
    if (y < 114) {
      const t = (y - 86) / 28;
      return 38.0 - Math.pow(t, 1.55) * 20.5;
    }
    if (y < 126) {
      const t = (y - 114) / 12;
      return 17.5 - Math.pow(t, 1.1) * 9.0;
    }
    return 8.5;
  }

  // Pre-build static base (stem + glass base + back bowl outline base)
  const stemBase = new Uint32Array(S * S);
  (function buildStem() {
    buf.fill(0);
    // Footed glass pedestal and thick crystal base
    layer(() => {
      // Pedestal stem with ribbed collar ring at y=126
      for (let y = 119; y <= 140; y++) {
        let hw = 8.4 + Math.max(0, y - 131) * 0.95;
        if (y >= 124 && y <= 129) hw += Math.sin((y - 124) / 5 * Math.PI) * 2.4;
        for (let x = Math.round(GX - hw); x <= Math.round(GX + hw); x++) {
          const u = (x - GX) / hw;
          let lum = 0.56 - u * 0.34;
          if (u > -0.78 && u < -0.44) lum += 0.36;
          if (u > 0.42 && u < 0.66) lum += 0.22;
          if (y >= 124 && y <= 129) lum += (y === 125 || y === 126) ? 0.24 : -0.14;
          setPx(x, y, ditherPick(GL, lum, x, y, 0.55));
        }
      }
      // Curved broad glass foot disc
      fillDisc(GX, 143, 33.5, 9.5, (x, y, u, v) => {
        const d = u * u + v * v;
        if (v > 0.42) return ditherPick(GL, 0.26 + (1 - Math.abs(u)) * 0.24, x, y, 0.45);
        const rimGlow = Math.abs(d - 0.72) < 0.22;
        const lum = rimGlow ? 0.86 : 0.48 - u * 0.26 - v * 0.12;
        return ditherPick(GL, lum, x, y, 0.5);
      });
      // Foot glossy caustic highlights
      for (let x = GX - 26; x <= GX - 4; x++) {
        const u = (x - GX) / 33;
        const hy = Math.round(138 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.5);
        setPx(x, hy, W); setPx(x, hy + 1, GL[5]);
      }
      for (let x = GX - 22; x <= GX + 14; x++) {
        const u = (x - GX) / 33;
        const hy = Math.round(147 + (1 - u * u) * 1.4);
        if (Math.abs(u) < 0.65) { setPx(x, hy, GL[4]); if (Math.abs(u) < 0.35) setPx(x, hy - 1, GL[6]); }
      }
      for (let x = GX + 14; x <= GX + 26; x++) setPx(x, 142, GL[5]);
      // Soft dark groove separating foot underside
      for (let x = GX - 28; x <= GX + 28; x++) {
        const u = (x - GX) / 32;
        const gy = Math.round(144 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.5);
        if (Math.abs(u) < 0.88) setPx(x, gy, GL[1]);
      }
    }, hex("#293454"), INK_G, 2);
    stemBase.set(buf);
  })();

  // Pre-build static back straw sprite
  function drawStraw(bend) {
    layer(() => {
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = 86 + t * 14.5 + bend * t * t;
        const cy = 58 - t * 39;
        const hw = 4.6;
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.abs(dx) > hw) continue;
          const u = dx / hw;
          const stripePhase = ((i * 0.42 + dx * 0.25) % 8 + 8) % 8;
          const ramp = stripePhase < 4.0 ? STR_R : STR_W;
          let lum = 0.68 - u * 0.36;
          if (u > -0.62 && u < -0.25) lum += 0.26;
          setPx(Math.round(cx + dx), Math.round(cy), ditherPick(ramp, lum, Math.round(cx + dx), Math.round(cy), 0.45));
        }
      }
      // Hollow oval opening at straw tip
      const tx = 100.5 + bend, ty = 19;
      fillDisc(tx, ty, 5.0, 2.3, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.62) return v > 0 ? STR_W[3] : STR_R[3];
        return hex("#4f121e");
      });
    }, INK_S, INK_S, 2);
  }

  // Mandarin orange wheel perched on right rim with individual radial juice vesicles
  const orangeImg = new Uint32Array(S * S);
  const orangeBox = { x0: 82, y0: 14, x1: 146, y1: 78 };
  (function buildOrange() {
    buf.fill(0);
    const cx = 113, cy = 47;
    layer(() => {
      fillDisc(cx, cy, 24.5, 22.0, (x, y) => {
        const dx = x - cx, dy = y - cy;
        // Diagonal cut plane showing juicy half-slice facing viewer
        if (dx * -0.58 + dy * 0.82 > 5.5) return 0;
        const d = Math.hypot(dx / 24.5, dy / 22.0);
        if (d > 0.85) {
          // Dimpled mandarin citrus rind pores
          const pore = hash2(x >> 1, y >> 1) > 0.72 ? -0.14 : (hash2(x, y) > 0.82 ? 0.1 : 0);
          return ditherPick(OR_RIND, 0.76 - dx * 0.015 - dy * 0.015 + pore, x, y, 0.5);
        }
        if (d > 0.73) {
          const tex = (hash2(x, y) - 0.5) * 0.12;
          return ditherPick(OR_PITH, 0.76 - dy * 0.012 + tex, x, y, 0.45);
        }
        const ang = Math.atan2(dy, dx);
        const segCount = 8;
        const segWave = Math.sin(ang * segCount * 0.5);
        const spoke = Math.abs(segWave) < 0.15;
        if (d < 0.19 || spoke) return ditherPick(OR_PITH, 0.82 - d * 0.25, x, y, 0.3);
        // Individual radial juice sac vesicle texture!
        const sac = Math.sin(d * 28 + hash2(x >> 1, y >> 1) * 1.4) * 0.11 + Math.sin(ang * 24) * 0.07;
        let lum = 0.80 - d * 0.34 - dy * 0.012 + sac;
        if (d > 0.58 && d < 0.71) lum -= 0.12;
        if (d > 0.24 && d < 0.45 && dy < 0) lum += 0.12;
        return ditherPick(OR_PULP, lum, x, y, 0.65);
      });
      // Wet glistening pulp highlights
      setPx(cx - 8, cy - 8, W); setPx(cx - 7, cy - 8, W); setPx(cx - 8, cy - 7, OR_PULP[5]);
      setPx(cx + 4, cy - 10, W); setPx(cx + 5, cy - 9, OR_PULP[5]);
      setPx(cx - 12, cy - 1, W);
    }, hex("#5c210e"), hex("#3b120b"), 2);
    orangeImg.set(buf);
  })();

  function drawCherry(sw) {
    layer(() => {
      const cx = 54, cy = 44;
      // Graceful curved green stem with tiny sheen highlight
      for (let i = 0; i <= 34; i++) {
        const t = i / 34;
        const sx = cx + 2.5 - Math.sin(t * 2.2) * 7.5 - t * 3.8 + sw * 2.2 * t * t;
        const sy = cy - 9 - t * 20.5;
        const rad = t > 0.85 ? 2.4 : 1.7;
        fillDisc(sx, sy, rad, rad, (x, y, u, v) => {
          return ditherPick(STEM, 0.72 - u * 0.35 - v * 0.25, x, y, 0.3);
        });
      }
      // Small bright leaf-stem collar dimple on cherry crown
      fillDisc(cx + 1, cy - 9, 4.0, 2.0, () => hex("#59081b"));
      // Lush glossy maraschino cherry sphere
      fillDisc(cx, cy, 13.8, 12.6, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Studio-style rich glass cherry lighting + warm bounce bottom-right
        let l = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.56 * v + 0.69 * z);
        if (u > 0.15 && v > 0.25) l += 0.18 * (u * v * 1.4);
        // Syrupy soft dimple shadow at stem insertion
        if (u > -0.25 && u < 0.35 && v < -0.58) l -= 0.35;
        return ditherPick(CHERRY, l, x, y, 0.55);
      });
      // Crisp curved glass-reflection highlight sliding slightly
      const gx = cx - 5.5 + sw * 1.1;
      fillDisc(gx, cy - 4.5, 3.6, 2.2, () => W);
      fillDisc(gx + 3.2, cy - 7.0, 1.5, 1.2, () => CHERRY[7]);
      setPx(Math.round(cx + 6), Math.round(cy + 5), CHERRY[4]);
      setPx(Math.round(cx + 5), Math.round(cy + 6), CHERRY[5]);
      setPx(Math.round(cx + 7), Math.round(cy + 4), CHERRY[5]);
    }, INK_F, hex("#2b0712"), 2);
  }

  function sparkle(x, y, r, col) {
    if (r <= 0) return;
    x |= 0; y |= 0;
    setPx(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : W;
      setPx(x - k, y, c); setPx(x + k, y, c); setPx(x, y - k, c); setPx(x, y + k, c);
    }
    if (r >= 4) {
      setPx(x - 1, y - 1, W); setPx(x + 1, y - 1, W);
      setPx(x - 1, y + 1, W); setPx(x + 1, y + 1, W);
    }
  }

  function compositeOrange(dy) {
    for (let y = orangeBox.y0; y <= orangeBox.y1; y++) {
      const ty = y + dy;
      if (ty < 4 || ty >= S - 4) continue;
      const sr = y * S, dr = ty * S;
      for (let x = orangeBox.x0; x <= orangeBox.x1; x++) {
        const c = orangeImg[sr + x];
        if (c) buf[dr + x] = c;
      }
    }
  }

  function renderScene(f) {
    const ph = f / P * Math.PI * 2;
    const sw = Math.sin(ph);
    const wave2 = Math.sin(ph * 2);

    // 1. Striped straw behind glass rim
    drawStraw(sw * 1.8);

    // 2. Cached crystal stem & broad pedestal foot
    for (let y = 114; y <= 156; y++) {
      const r = y * S;
      for (let x = 42; x <= 118; x++) {
        if (stemBase[r + x]) buf[r + x] = stemBase[r + x];
      }
    }

    // 3. Main footed tulip glass bowl with rich creamy mixed juice & foam
    layer(() => {
      // Back outer glass wall fill
      for (let y = 41; y <= 122; y++) {
        const hw = bowlHalfW(y);
        for (let x = Math.round(GX - hw); x <= Math.round(GX + hw); x++) {
          const u = (x - GX) / hw;
          setPx(x, y, ditherPick(GL, 0.54 - u * 0.28, x, y, 0.45));
        }
      }
      // Hollow glass opening interior back wall
      fillDisc(GX, 42.5, 35.5, 9.2, (x, y, u, v) => {
        return ditherPick(GL, 0.40 + (v > 0 ? 0.30 : -0.10) - u * 0.16, x, y, 0.4);
      });

      // Creamy peach-banana-orange juice liquid body
      for (let y = 49; y <= 117; y++) {
        const hw = bowlHalfW(y) - 4.4;
        if (hw < 3.0) continue;
        for (let x = Math.round(GX - hw); x <= Math.round(GX + hw); x++) {
          const u = (x - GX) / hw;
          const surf = 53.5 + Math.sin(u * 2.9 + ph) * 2.6 + wave2 * 0.85;
          if (y < surf) continue;
          const depth = (y - surf) / 64;
          // Rich vertical gradient + fruit pulp flecks + curved side refraction
          const pulp = (hash2(x >> 1, y >> 1) - 0.5) * 0.08 + (hash2(x, y) > 0.96 ? 0.1 : 0);
          let lum = 0.88 - depth * 0.48 - u * 0.16 - u * u * 0.20 + pulp;
          if (u < -0.58 && u > -0.84 && depth > 0.06 && depth < 0.84) lum += 0.22;
          if (u > 0.64 && u < 0.86 && depth > 0.15 && depth < 0.72) lum += 0.12;
          // Warm caustic bounce right at thick glass bottom curve
          if (depth > 0.82 && Math.abs(u) < 0.52) lum += 0.14;
          setPx(x, y, ditherPick(JU, lum, x, y, 0.75));
        }
      }

      // Lush frothy whipped-milk foam head with tiny bubbles
      for (let y = 44; y <= 63; y++) {
        const hw = bowlHalfW(y) - 4.4;
        for (let x = Math.round(GX - hw); x <= Math.round(GX + hw); x++) {
          const u = (x - GX) / hw;
          const front = 54.0 + Math.sin(u * 2.9 + ph) * 2.6 + wave2 * 0.85;
          const back = 45.2 + u * u * 4.0;
          if (y >= back && y <= front + 4.0) {
            const pit = hash2(x >> 1, y >> 1) > 0.88 ? -0.22 : (hash2(x, y) > 0.9 ? 0.12 : 0);
            let lum = y < front - 0.2 ? 0.90 - Math.abs(u) * 0.22 : 0.46 + (1 - Math.abs(u)) * 0.34;
            if (y > front + 2.2) lum -= 0.18;
            setPx(x, y, ditherPick(FOAM, lum + pit, x, y, 0.6));
          }
        }
      }

      // Rising creamy pulp micro-bubbles inside juice
      const bubs = [
        [63, 96, 0, 2.5], [74, 88, 14, 1.8], [89, 102, 26, 2.3],
        [98, 82, 8, 1.6], [68, 76, 36, 1.9], [82, 74, 42, 1.5]
      ];
      for (const [bx0i, by0i, offset, r] of bubs) {
        const bt = (f + offset) % P;
        const by = by0i - (bt / P) * 24;
        const bx = bx0i + Math.sin(bt / P * Math.PI * 2) * 2.0;
        if (by > 60 && by < 110) {
          fillDisc(bx, by, r, r, (x, y, u, v) => {
            if (u < 0 && v < 0) return JU[8];
            if (u * u + v * v > 0.6 && v > 0) return JU[2];
            return JU[6];
          });
        }
      }

      // Thick optical glass side walls, crisp vertical reflection ribbons & base caustic
      for (let y = 45; y <= 118; y++) {
        const hw = bowlHalfW(y);
        const lx = Math.round(GX - hw + 2.4);
        const rx = Math.round(GX + hw - 2.4);
        setPx(lx, y, y < 94 ? GL[7] : GL[5]);
        setPx(lx + 1, y, GL[5]);
        if (y >= 54 && y <= 104 && y !== 80 && y !== 81) {
          setPx(lx + 5, y, W); setPx(lx + 6, y, W); setPx(lx + 7, y, GL[6]);
        }
        setPx(rx, y, GL[2]);
        setPx(rx - 1, y, GL[3]);
        if (y >= 60 && y <= 98) {
          setPx(rx - 5, y, GL[6]); setPx(rx - 6, y, GL[5]);
        }
      }
      // Curved crystal bottom floor lens highlight
      for (let x = GX - 20; x <= GX + 20; x++) {
        const u = (x - GX) / 20;
        const by = Math.round(115 + (1 - u * u) * 5.2);
        setPx(x, by, Math.abs(u) < 0.6 ? GL[6] : GL[3]);
        setPx(x, by + 1, Math.abs(u) < 0.45 ? W : GL[2]);
      }
      // Front glass rim lip curve
      for (let x = GX - 34; x <= GX + 34; x++) {
        const u = (x - GX) / 34.5;
        const yF = Math.round(48.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.8);
        setPx(x, yF, Math.abs(u) < 0.55 ? W : GL[5]);
        setPx(x, yF + 1, GL[6]);
      }
    }, hex("#273352"), INK_G, 2);

    // 4. Sliding cold condensation droplet on glass wall
    const dropT = (f % P) / P;
    const dropY = 66 + Math.round(dropT * 36);
    const dropX = 109 - (dropY > 92 ? Math.round((dropY - 92) * 0.45) : 0);
    if (dropY < 106) {
      fillDisc(dropX, dropY, 2.2, 3.0, (x, y, u, v) => {
        if (u < -0.1 && v < -0.1) return W;
        if (v > 0.35) return GL[1];
        return GL[5];
      });
      setPx(dropX, dropY - 3, GL[3]);
    }
    // Second tiny stationary bead droplet on left
    fillDisc(52, 82, 1.8, 2.2, (x, y, u, v) => v < 0 ? W : GL[3]);

    // 5. Mandarin orange slice (cached) with gentle sway
    compositeOrange(Math.round(sw * 1.1));

    // 6. Glossy maraschino cherry perched on left rim
    drawCherry(sw);

    // 7. Crisp twinkling retro soda-shop sparkles
    const s1 = (f + 6) % P;
    if (s1 < 12) sparkle(48, 30, [0, 2, 4, 5, 6, 5, 4, 3, 2, 1, 0, 0][s1], SPARK);
    const s2 = (f + 26) % P;
    if (s2 < 12) sparkle(130, 32, [0, 2, 3, 5, 6, 4, 3, 2, 1, 0, 0, 0][s2], SPARK);
    const s3 = (f + 16) % P;
    if (s3 < 10) sparkle(57, 78, [0, 1, 3, 4, 4, 3, 2, 1, 0, 0][s3], W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    renderScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_mixed_juice_hi;
},
function(){
const drink_melon_juice_hi = (() => {
  // メロンジュース 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...c) { return c.map(hex); }
  function dpick(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function n2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#182038");
  const INK_G = hex("#11382c");
  const SPARK = hex("#d8ffab");
  const GL = ramp("#385675", "#527899", "#729cb8", "#9bc2d9", "#c2e0f0", "#e3f4fc", "#f5fbff", "#ffffff");
  const MJ = ramp("#063322", "#0b5235", "#117845", "#1ca357", "#38c768", "#6be67e", "#9ef79e", "#ceffc4", "#efffdf");
  const FOAM = ramp("#7fd98b", "#a9eda9", "#ccffcb", "#e6ffe3", "#ffffff");
  const ICE = ramp("#3d8c82", "#62b5a9", "#91d9cc", "#bdf0e6", "#e0fcf6", "#ffffff");
  const MR = ramp("#153d22", "#246131", "#3a8541", "#5ba84e");
  const MNET = ramp("#8fa875", "#b6cf97", "#d9ebc2");
  const MP = ramp("#7fc460", "#a8de83", "#ccf2a8", "#edffd9");
  const MF = ramp("#186933", "#2b9644", "#4ec75c", "#7ee673", "#b2ff96", "#dcffc4");
  const STR = ramp("#0b3b22", "#146136", "#1e8c48", "#35bd5a", "#6ee37d", "#b5ffad");

  function dot(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function disc(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (v * v > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) dot(x, y, c);
        }
      }
    }
  }

  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = fn(x, y);
          if (c) dot(x, y, c);
        }
      }
    }
  }

  function drawIceCube(cx, cy, s, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pts = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([px, py]) => [cx + px * ca - py * sa, cy + px * sa + py * ca]);
    layer(() => {
      poly(pts, (x, y) => {
        const lx = (x - cx) * ca + (y - cy) * sa;
        const ly = -(x - cx) * sa + (y - cy) * ca;
        // Faceted crystalline ice highlight + inner trapped frost bubbles
        if (lx < -s + 2.8 || ly < -s + 2.8) return ICE[5];
        if (lx > s - 2.6 || ly > s - 2.6) return ICE[0];
        const inner = (lx > -s + 4.5 && lx < s - 4.5 && ly > -s + 4.5 && ly < s - 4.5);
        const frost = n2(x >> 1, y >> 1) > 0.88 ? 0.25 : 0;
        const lum = 0.56 - lx / (s * 2.1) - ly / (s * 2.0) + (inner ? -0.10 : 0.14) + frost;
        return dpick(ICE, lum, x, y, 0.5);
      });
      // Diagonal crystalline facet refraction streak
      for (let i = -s + 3; i < s - 3; i++) {
        const fx = cx + i * ca - (i * 0.4) * sa;
        const fy = cy + i * sa + (i * 0.4) * ca;
        dot(Math.round(fx), Math.round(fy), ICE[4]);
      }
    }, hex("#0f4f3c"), hex("#0b3a2e"), 1);
  }

  // Pre-build netted muskmelon wedge sprite
  const melonBuf = new Uint32Array(S * S);
  const melonBox = { x0: 76, y0: 14, x1: 152, y1: 92 };
  (function buildMelon() {
    buf.fill(0);
    const cx = 109, cy = 53;
    layer(() => {
      disc(cx, cy, 33.5, 31.0, (x, y) => {
        const dx = x - cx, dy = y - cy;
        if (dx * -0.80 + dy * -0.60 > 4.2) return 0;
        const d = Math.hypot(dx / 33.5, dy / 31.0);
        if (d > 0.83) {
          // Authentic Japanese crown-melon raised beige netting cross-hatch!
          const w1 = Math.sin((x + y * 0.9) * 0.62 + n2(x >> 2, y >> 2) * 1.4);
          const w2 = Math.sin((x - y * 0.95) * 0.58 + n2(y >> 2, x >> 2) * 1.4);
          if (Math.abs(w1) < 0.22 || Math.abs(w2) < 0.22) {
            return dpick(MNET, 0.78 - dy * 0.012, x, y, 0.4);
          }
          return dpick(MR, 0.62 - dy * 0.014 - dx * 0.008, x, y, 0.45);
        }
        if (d > 0.69) {
          const fiber = (n2(x, y) - 0.5) * 0.14;
          return dpick(MP, 0.74 - dy * 0.01 + fiber, x, y, 0.45);
        }
        // Juicy emerald flesh with subtle fibrous striations radiating outward
        const ang = Math.atan2(dy, dx);
        const striation = Math.sin(ang * 32) * 0.05 + (n2(x >> 1, y >> 1) - 0.5) * 0.08;
        const lum = 0.86 - d * 0.42 - dy * 0.008 + striation;
        return dpick(MF, lum, x, y, 0.65);
      });
      // Wet glowing cut-edge ridge
      for (let i = -22; i <= 22; i++) {
        const px = Math.round(cx - 3.6 - i * 0.59);
        const py = Math.round(cy + i * 0.80);
        if (Math.hypot((px - cx) / 33.5, (py - cy) / 31.0) < 0.72) {
          dot(px, py, MF[5]); dot(px + 1, py, W);
        }
      }
      disc(cx + 5, cy - 5, 2.2, 1.4, () => W);
    }, hex("#183625"), hex("#10241b"), 2);
    melonBuf.set(buf);
  })();

  function drawStraw(sw) {
    layer(() => {
      const sway = sw * 2.0;
      const pts = [];
      for (let i = 0; i <= 36; i++) {
        const u = i / 36;
        pts.push([71 - u * 12 + sway * 0.25, 62 - u * 40]);
      }
      for (let i = 1; i <= 24; i++) {
        const u = i / 24;
        pts.push([59 - u * 22 + sway * (0.3 + u * 0.9), 22 - u * 5.2]);
      }
      for (let i = 0; i < pts.length; i++) {
        const [px, py] = pts[i];
        const isBend = i >= 32 && i <= 40;
        const ridge = isBend && (i % 2 === 0);
        disc(px, py, 4.4, 4.2, (x, y, u, v) => {
          let lum = 0.66 - u * 0.34 - v * 0.22;
          if (u > -0.65 && u < -0.2) lum += 0.26;
          if (ridge) lum -= 0.30;
          return dpick(STR, lum, x, y, 0.35);
        });
      }
      const tip = pts[pts.length - 1];
      disc(tip[0], tip[1], 2.2, 3.8, () => hex("#062618"));
    }, hex("#0d241c"), hex("#0a1c16"), 2);
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x |= 0; y |= 0;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.5 ? col : W;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const GX = 74;
  function hwAt(y) {
    const t = Math.max(0, Math.min(1, (y - 42) / 104));
    return 37.5 - t * 6.8 + Math.sin(t * Math.PI) * 2.1;
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const sw = Math.sin(ph);

    drawStraw(sw);

    // Tall curved retro glass tumbler & rich emerald melon juice
    layer(() => {
      for (let y = 41; y <= 146; y++) {
        const hw = hwAt(y);
        for (let x = Math.round(GX - hw); x <= Math.round(GX + hw); x++) {
          const u = (x - GX) / hw;
          dot(x, y, dpick(GL, 0.54 - u * 0.28, x, y, 0.45));
        }
      }
      // Heavy crystal glass base with caustic bands
      for (let y = 132; y <= 146; y++) {
        const hw = hwAt(y);
        for (let x = Math.round(GX - hw); x <= Math.round(GX + hw); x++) {
          const u = (x - GX) / hw;
          const mid = y >= 137 && y <= 139 && Math.abs(u) < 0.72;
          const lum = 0.34 + (1 - Math.abs(u)) * 0.38 - (y - 132) * 0.025;
          dot(x, y, mid ? GL[7] : dpick(GL, lum, x, y, 0.45));
        }
      }
      disc(GX, 146, 30.2, 5.6, (x, y, u) => dpick(GL, 0.24 + (1 - Math.abs(u)) * 0.26, x, y, 0.4));
      // Hollow glass inner ellipse
      disc(GX, 42.5, 35.8, 7.6, (x, y, u, v) => dpick(GL, 0.40 + (v > 0 ? 0.30 : -0.06) - u * 0.14, x, y, 0.4));

      // Fresh emerald melon juice fill
      for (let y = 48; y <= 132; y++) {
        const hw = hwAt(y) - 4.6;
        for (let x = Math.round(GX - hw); x <= Math.round(GX + hw); x++) {
          const u = (x - GX) / hw;
          const waveY = 53.5 + Math.sin(u * 3.1 + ph) * 2.4;
          if (y < waveY) continue;
          const depth = (y - waveY) / 79;
          const speckle = (n2(x >> 1, y >> 1) - 0.5) * 0.08;
          let lum = 0.84 - depth * 0.48 - u * 0.15 - u * u * 0.20 + speckle;
          if (u < -0.52 && u > -0.82 && depth > 0.08 && depth < 0.86) lum += 0.22;
          if (depth > 0.85 && Math.abs(u) < 0.55) lum += 0.16;
          dot(x, y, dpick(MJ, lum, x, y, 0.72));
        }
      }

      // Frothy top meniscus glow
      for (let y = 46; y <= 60; y++) {
        const hw = hwAt(y) - 4.6;
        for (let x = Math.round(GX - hw); x <= Math.round(GX + hw); x++) {
          const u = (x - GX) / hw;
          const waveY = 53.5 + Math.sin(u * 3.1 + ph) * 2.4;
          const back = 47.0 + u * u * 3.0;
          if (y >= back && y <= waveY + 2.8) {
            const pit = n2(x, y) > 0.9 ? -0.2 : 0;
            dot(x, y, dpick(FOAM, 0.80 - Math.abs(u) * 0.28 + pit, x, y, 0.55));
          }
        }
      }

      // Rising fresh fizz bubbles
      const bubs = [[56, 122, 0, 2.2], [68, 118, 10, 1.8], [84, 126, 22, 2.5], [93, 114, 34, 1.7], [76, 108, 42, 1.5]];
      for (const [bx0i, by0i, off, r] of bubs) {
        const bt = (f + off) % P;
        const by = by0i - (bt / P) * 58;
        const bx = bx0i + Math.sin(bt * 0.28) * 2.2;
        if (by > 58 && by < 129) {
          disc(bx, by, r, r, (x, y, u, v) => (u < 0 && v < 0) ? W : (v > 0.4 ? MJ[2] : MJ[7]));
        }
      }
    }, hex("#1e2b45"), INK, 2);

    // Floating crystalline ice cubes
    drawIceCube(60, 68 + Math.round(Math.sin(ph) * 2.6), 10.6, -0.24 + Math.sin(ph) * 0.08);
    drawIceCube(86, 79 + Math.round(Math.cos(ph) * 2.4), 9.8, 0.30 + Math.cos(ph) * 0.08);
    drawIceCube(70, 96 + Math.round(Math.sin(ph + 1.6) * 2.0), 8.2, 0.14 + Math.sin(ph + 1.2) * 0.06);

    // Front crisp glass reflections & glistening condensation droplets
    target = buf;
    for (let y = 47; y <= 134; y++) {
      const hw = hwAt(y);
      const lx = Math.round(GX - hw + 2.4);
      const rx = Math.round(GX + hw - 2.4);
      dot(lx, y, y < 110 ? GL[7] : GL[5]);
      dot(lx + 1, y, GL[5]);
      if (y >= 54 && y <= 122) {
        dot(lx + 5, y, W); dot(lx + 6, y, W); dot(lx + 7, y, GL[6]);
      }
      dot(rx, y, GL[2]); dot(rx - 1, y, GL[3]);
      if (y >= 62 && y <= 114) { dot(rx - 5, y, GL[6]); dot(rx - 6, y, GL[5]); }
    }
    // Glass rim front lip
    for (let x = GX - 36; x <= GX + 36; x++) {
      const u = (x - GX) / 36.5;
      const yf = Math.round(47.2 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.6);
      dot(x, yf, Math.abs(u) < 0.55 ? W : GL[5]);
    }
    // Cold sliding condensation droplets
    const d1 = 68 + Math.round(((f % P) / P) * 42);
    disc(43, d1, 2.2, 3.0, (x, y, u, v) => v < 0 ? W : (v > 0.4 ? GL[1] : GL[4]));
    const d2 = 80 + Math.round((((f + 22) % P) / P) * 34);
    disc(101, d2, 1.9, 2.6, (x, y, u, v) => v < 0 ? W : (v > 0.4 ? GL[1] : GL[4]));

    // Cached muskmelon wedge perched on right rim with gentle sway
    const my = Math.round(Math.sin(ph) * 1.1);
    for (let y = melonBox.y0; y <= melonBox.y1; y++) {
      const ty = y + my;
      if (ty < 4 || ty >= S - 4) continue;
      const sr = y * S, dr = ty * S;
      for (let x = melonBox.x0; x <= melonBox.x1; x++) {
        const c = melonBuf[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    // Crisp cold sparkles
    const s1 = (f + 4) % P;
    if (s1 < 12) star(128, 30, [0, 2, 4, 5, 6, 5, 4, 3, 2, 1, 0, 0][s1], SPARK);
    const s2 = (f + 22) % P;
    if (s2 < 12) star(30, 56, [0, 2, 4, 6, 5, 4, 3, 2, 1, 0, 0, 0][s2], W);
    const s3 = (f + 36) % P;
    if (s3 < 10) star(117, 94, [0, 1, 3, 4, 3, 2, 1, 0, 0, 0][s3], SPARK);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_melon_juice_hi;
},
function(){
const drink_kiwi_smoothie_hi = (() => {
  // キウイスムージー 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dpick(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hh(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#201c2b");
  const SEED = hex("#1b1318");
  const SEED_H = hex("#614d56");
  const SPARK = hex("#dbffb8");
  const GL = rp("#445973", "#64809c", "#88a7bf", "#aec9db", "#cee4f2", "#e8f6ff", "#f6fcff", "#ffffff");
  const SM = rp("#183b10", "#285916", "#3d7a1c", "#58a124", "#7ac934", "#a3e653", "#c9f77e", "#e6ffb3");
  const SK = rp("#362013", "#543520", "#754c2e", "#996942", "#b8875a");
  const KR = rp("#2c5e14", "#47851c", "#6cb326", "#96dc42", "#c2f76a", "#e4ff9e");
  const KC = rp("#b4c493", "#d4e3b8", "#ebf7d9", "#f8fff0", "#ffffff");
  const STR_G = rp("#103827", "#1a5c40", "#288759", "#42b573", "#73db94");
  const STR_W = rp("#9eabaa", "#c4d1cf", "#e0ebe8", "#f4faf8", "#ffffff");
  const DROP = rp("#4b809c", "#7db8d1", "#bae5f5", "#ffffff");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (v * v > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  // Detailed kiwi cross-section with fuzzy skin, pale starburst core, radiating fibers & teardrop seeds
  function kiwiWheel(cx, cy, rx, ry, hasSkin) {
    const rOuter = hasSkin ? 1.0 : 1.0;
    ell(cx, cy, rx * rOuter, ry * rOuter, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (hasSkin && d > 0.84) {
        // Fuzzy brown kiwi hairs texture
        const fuzz = (hh(x, y) - 0.5) * 0.25 + (hh(x >> 1, y >> 1) - 0.5) * 0.14;
        return dpick(SK, 0.54 - v * 0.28 - u * 0.18 + fuzz, x, y, 0.5);
      }
      const sd = hasSkin ? d / 0.84 : d;
      if (sd < 0.26) {
        return dpick(KC, 0.78 - v * 0.24 - sd * 0.2, x, y, 0.35);
      }
      const ang = Math.atan2(v, u);
      const rays = Math.abs(Math.sin(ang * 7.5));
      if (sd < 0.58 && rays < 0.22) {
        return dpick(KC, 0.64 - (sd - 0.26) * 0.9, x, y, 0.3);
      }
      const fiber = Math.sin(ang * 26) * 0.06 + (hh(x >> 1, y >> 1) - 0.5) * 0.09;
      let lum = 0.82 - sd * 0.44 - v * 0.15 + fiber;
      if (sd > 0.88) lum -= 0.18;
      return dpick(KR, lum, x, y, 0.6);
    });
    // Ring of glossy teardrop black kiwi seeds with pale halos
    const seedCount = hasSkin ? 14 : 12;
    for (let i = 0; i < seedCount; i++) {
      const a = i / seedCount * Math.PI * 2 + 0.18;
      const sx = cx + Math.cos(a) * rx * (hasSkin ? 0.43 : 0.50);
      const sy = cy + Math.sin(a) * ry * (hasSkin ? 0.43 : 0.50);
      const sRad = hasSkin ? 1.55 : 1.35;
      ell(sx, sy, sRad, sRad * 0.95, (x, y, u, v) => {
        if (u < -0.15 && v < -0.15) return SEED_H;
        return SEED;
      });
    }
    ell(cx - rx * 0.22, cy - ry * 0.22, 1.8, 1.2, () => W);
  }

  const GX = 80;
  function gHalfW(y) {
    if (y < 58) return 36.2 + (y - 48) * 0.8;
    if (y < 112) return 40.4 + Math.sin((y - 58) / 54 * Math.PI) * 3.6;
    return 40.4 - Math.pow((y - 112) / 34, 1.5) * 11.8;
  }

  // Pre-build static bulbous smoothie glass + kiwi wheels pressed inside walls + floating kiwi rim slice
  const glassBuf = new Uint32Array(S * S);
  (function buildGlass() {
    buf.fill(0);
    layer(() => {
      for (let y = 50; y <= 146; y++) {
        const hw = gHalfW(y);
        for (let x = Math.round(GX - hw); x <= Math.round(GX + hw); x++) {
          const u = (x - GX) / hw;
          px(x, y, dpick(GL, 0.56 - u * 0.26, x, y, 0.4));
        }
      }
      // Heavy crystal base floor
      for (let y = 132; y <= 146; y++) {
        const hw = gHalfW(y);
        for (let x = Math.round(GX - hw); x <= Math.round(GX + hw); x++) {
          const u = (x - GX) / hw;
          const mid = y >= 137 && y <= 139 && Math.abs(u) < 0.72;
          px(x, y, mid ? GL[7] : dpick(GL, 0.34 + (1 - Math.abs(u)) * 0.35 - (y - 132) * 0.02, x, y, 0.4));
        }
      }
      ell(GX, 146, 28.5, 5.6, (x, y, u) => dpick(GL, 0.24 + (1 - Math.abs(u)) * 0.25, x, y, 0.38));

      // Blended thick green kiwi smoothie interior with velvety grain
      for (let y = 49; y <= 131; y++) {
        const hw = gHalfW(y) - 4.6;
        for (let x = Math.round(GX - hw); x <= Math.round(GX + hw); x++) {
          const u = (x - GX) / hw;
          const depth = (y - 49) / 82;
          const pulp = (hh(x >> 1, y >> 1) - 0.5) * 0.14 + (hh(x, y) - 0.5) * 0.08;
          let lum = 0.85 - depth * 0.48 - u * 0.13 - u * u * 0.22 + pulp;
          if (u < -0.5 && u > -0.78 && depth > 0.12 && depth < 0.86) lum += 0.20;
          px(x, y, dpick(SM, lum, x, y, 0.78));
        }
      }

      // Thick swirled frothy dome cap
      ell(GX, 52.5, 34.2, 11.2, (x, y, u, v) => {
        const swirl = Math.sin(u * 4.5 + v * 3.0) * 0.08;
        const grit = (hh(x >> 1, y >> 1) - 0.5) * 0.1;
        return dpick(SM, 0.86 - u * 0.20 - v * 0.26 + swirl + grit, x, y, 0.65);
      });
      // Creamy highlight ribbons swirled over smoothie mound
      for (let x = 55; x <= 102; x++) {
        const u = (x - GX) / 24;
        const ry = Math.round(48 + u * u * 4.2);
        px(x, ry, SM[7]); px(x, ry + 1, SM[6]);
      }

      // Two crisp kiwi cross-section wheels pressed tightly inside the glass
      kiwiWheel(62, 92, 18.2, 21.0, false);
      kiwiWheel(101, 113, 12.6, 14.8, false);

      // Suspended crunchy black kiwi seeds scattered inside blended smoothie
      const seeds = [
        [56, 65], [72, 60], [90, 68], [104, 75], [88, 86], [83, 104],
        [70, 118], [90, 125], [56, 114], [97, 56], [64, 54], [83, 52],
        [77, 74], [96, 94], [61, 124], [108, 92], [51, 82], [79, 127]
      ];
      for (let i = 0; i < seeds.length; i++) {
        const [sx, sy] = seeds[i];
        ell(sx, sy, 1.4, 1.7, () => SEED);
        if (i % 2 === 0) px(sx + 1, sy, SM[1]);
        px(sx - 1, sy - 1, SM[6]);
      }

      // Glossy glass vertical reflections & thick rim curve
      for (let y = 55; y <= 134; y++) {
        const hw = gHalfW(y);
        const lx = Math.round(GX - hw + 2.4);
        const rx = Math.round(GX + hw - 2.4);
        px(lx, y, GL[7]); px(lx + 1, y, GL[5]);
        if (y >= 62 && y <= 122 && y !== 89 && y !== 90) {
          px(lx + 5, y, W); px(lx + 6, y, W); px(lx + 7, y, GL[6]);
        }
        px(rx, y, GL[2]); px(rx - 1, y, GL[3]);
        if (y >= 68 && y <= 116) { px(rx - 5, y, GL[5]); }
      }
      for (let x = 47; x <= 113; x++) {
        const u = (x - GX) / 33.5;
        const yr = Math.round(56.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.0);
        px(x, yr, Math.abs(u) < 0.55 ? W : GL[5]);
        px(x, yr + 1, GL[6]);
      }
    }, hex("#292b3d"), INK, 2);
    glassBuf.set(buf);
  })();

  function drawStraw(wiggle) {
    layer(() => {
      const steps = 68;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = 85 + t * 24 + wiggle * t;
        const cy = 58 - t * 41;
        const stripe = ((i * 0.45) % 8) < 4.2;
        const ramp = stripe ? STR_G : STR_W;
        for (let dx = -5; dx <= 5; dx++) {
          const u = dx / 5;
          let lum = 0.68 - u * 0.36;
          if (u > -0.62 && u < -0.22) lum += 0.24;
          px(Math.round(cx + dx), Math.round(cy), dpick(ramp, lum, Math.round(cx + dx), Math.round(cy), 0.4));
        }
      }
      ell(109 + wiggle, 17, 5.4, 2.6, (x, y, u, v) => {
        if (u * u + v * v > 0.62) return v > 0 ? STR_W[3] : STR_G[3];
        return hex("#092418");
      });
    }, hex("#182124"), INK, 2);
  }

  // Cached fuzzy rim kiwi slice
  const rimKiwi = new Uint32Array(S * S);
  const rkBox = { x0: 20, y0: 22, x1: 76, y1: 78 };
  (function buildRimKiwi() {
    buf.fill(0);
    layer(() => {
      kiwiWheel(48, 50, 22.0, 21.0, true);
      // Extra tiny fuzzy edge hairs sticking off brown skin
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * Math.PI * 2;
        const hx = Math.round(48 + Math.cos(a) * 22.8);
        const hy = Math.round(50 + Math.sin(a) * 21.8);
        px(hx, hy, i % 2 === 0 ? SK[1] : SK[3]);
      }
    }, hex("#291a16"), hex("#1c1110"), 2);
    rimKiwi.set(buf);
  })();

  function star(x, y, r, col) {
    if (r <= 0) return;
    x |= 0; y |= 0;
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const sw = Math.sin(ph);

    // 1. Green-white striped straw swaying lightly
    drawStraw(sw * 2.8);

    // 2. Cached bulbous glass + smoothie + pressed kiwi slices
    for (let y = 40; y <= 155; y++) {
      const r = y * S;
      for (let x = 32; x <= 128; x++) {
        if (glassBuf[r + x]) buf[r + x] = glassBuf[r + x];
      }
    }

    // 3. Cold sliding outer condensation droplets
    target = buf;
    const drops = [[50, 72, 0, 2.3], [110, 86, 18, 2.4], [104, 66, 34, 1.9]];
    for (const [dx, dy0, off, r] of drops) {
      const dt = (f + off) % P;
      const dy = dy0 + (dt / P) * 44;
      if (dy < 126) {
        ell(dx, dy, r, r * 1.35, (x, y, u, v) => {
          if (u < 0 && v < -0.1) return DROP[3];
          if (v > 0.45) return DROP[0];
          return DROP[2];
        });
        px(dx, Math.round(dy - r * 1.4), DROP[1]);
      }
    }

    // 4. Cached fuzzy kiwi slice bobbing faintly on left rim
    const ky = Math.round(sw * 0.9);
    for (let y = rkBox.y0; y <= rkBox.y1; y++) {
      const ty = y + ky;
      if (ty < 4 || ty >= S - 4) continue;
      const sr = y * S, dr = ty * S;
      for (let x = rkBox.x0; x <= rkBox.x1; x++) {
        const c = rimKiwi[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    // 5. Crisp icy sparkles
    const s1 = (f + 8) % P;
    if (s1 < 12) star(29, 31, [0, 2, 4, 6, 5, 4, 3, 2, 1, 0, 0, 0][s1], SPARK);
    const s2 = (f + 28) % P;
    if (s2 < 12) star(128, 68, [0, 2, 4, 5, 6, 4, 3, 2, 1, 0, 0, 0][s2], W);
    const s3 = (f + 40) % P;
    if (s3 < 10) star(122, 108, [0, 1, 3, 4, 3, 2, 1, 0, 0, 0][s3], SPARK);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_kiwi_smoothie_hi;
},
function(){
const drink_hot_lemon_hi = (() => {
  // ホットレモン 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const mist = new Uint8Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dpick(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function nh(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#261b29");
  const GL = rp("#4f617d", "#7286a3", "#98aec9", "#bdd1e6", "#dce8f5", "#f0f7fc", "#ffffff");
  const HL = rp("#783a0b", "#a65912", "#cf7b19", "#eb9e26", "#f7bd3e", "#ffda63", "#ffed94", "#fff8c7");
  const LR = rp("#785208", "#a87910", "#d4a41c", "#f2cf33", "#fff078");
  const LP = rp("#bfb391", "#ded4b8", "#f2ebd6", "#fffdf2");
  const LF = rp("#a67c10", "#d1a31d", "#f0c832", "#ffe05c", "#fff08f", "#fff9c2");
  const M_CORE = hex("#f7f9ff");
  const M_SHD = hex("#d8e0f5");
  const M_OUT = hex("#8492b5");
  const SPARK = hex("#ffeb8f");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (v * v > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  // Pre-build clear glass C-handle
  const handleBuf = new Uint32Array(S * S);
  (function buildHandle() {
    buf.fill(0);
    layer(() => {
      for (let a = -1.36; a <= 1.36; a += 0.02) {
        const hx = 104 + Math.cos(a) * 27.5;
        const hy = 103 + Math.sin(a) * 24.5;
        ell(hx, hy, 6.2, 6.2, (x, y, u, v) => {
          const d = Math.hypot(u, v);
          if (d < 0.48) return a < -0.15 ? GL[6] : GL[4];
          return dpick(GL, 0.46 - Math.sin(a) * 0.25 - v * 0.14, x, y, 0.4);
        });
      }
      // Subtle specular arc along outer handle glass tube
      for (let a = -1.1; a <= 0.6; a += 0.04) {
        const hx = Math.round(104 + Math.cos(a) * 30.2);
        const hy = Math.round(103 + Math.sin(a) * 27.2);
        px(hx, hy, W);
      }
    }, hex("#342838"), INK, 2);
    handleBuf.set(buf);
  })();

  const MX = 70;
  function mugHW(y) {
    const t = Math.max(0, Math.min(1, (y - 62) / 84));
    return 40.2 - Math.pow(Math.max(0, t - 0.62) / 0.38, 2) * 9.8 + Math.sin(t * Math.PI) * 2.8;
  }

  // Soft billowing steam plume helper
  function steamPlume(baseX, baseY, height, f, seed) {
    for (let k = 0; k < height; k += 1.0) {
      const ph = ((k - f * 1.1 + seed * 13 + 120) % 38);
      if (ph >= 23) continue;
      const sx = baseX + Math.sin(k * 0.18 - f * Math.PI / 12 + seed) * 5.2;
      const sy = baseY - k;
      const r = (1.6 + 3.2 * Math.sin((ph + 1) / 25 * Math.PI)) * (k > height - 9 ? 0.72 : 1.0);
      const x0 = Math.floor(sx - r), x1 = Math.ceil(sx + r);
      const y0 = Math.floor(sy - r), y1 = Math.ceil(sy + r);
      for (let y = y0; y <= y1; y++) {
        if (y < 9 || y >= S - 6) continue;
        for (let x = x0; x <= x1; x++) {
          if (x < 8 || x >= S - 8) continue;
          if ((x - sx) * (x - sx) + (y - sy) * (y - sy) <= r * r) mist[y * S + x] = 1;
        }
      }
    }
  }

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const bob = Math.sin(ph) * 2.5;

    // 1. Cached thick glass C-handle
    for (let y = 70; y <= 138; y++) {
      const r = y * S;
      for (let x = 96; x <= 142; x++) {
        if (handleBuf[r + x]) buf[r + x] = handleBuf[r + x];
      }
    }

    // 2. Heat-resistant rounded glass mug body with honey-amber tea
    layer(() => {
      for (let y = 62; y <= 146; y++) {
        const hw = mugHW(y);
        for (let x = Math.round(MX - hw); x <= Math.round(MX + hw); x++) {
          const u = (x - MX) / hw;
          px(x, y, dpick(GL, 0.56 - u * 0.26, x, y, 0.4));
        }
      }
      // Heavy rounded crystal base floor
      for (let y = 132; y <= 146; y++) {
        const hw = mugHW(y);
        for (let x = Math.round(MX - hw); x <= Math.round(MX + hw); x++) {
          const u = (x - MX) / hw;
          const mid = y >= 137 && y <= 139 && Math.abs(u) < 0.72;
          px(x, y, mid ? GL[6] : dpick(GL, 0.36 + (1 - Math.abs(u)) * 0.32 - (y - 132) * 0.02, x, y, 0.4));
        }
      }
      ell(MX, 146, 30.2, 5.4, (x, y, u) => dpick(GL, 0.26 + (1 - Math.abs(u)) * 0.24, x, y, 0.38));

      // Warm translucent-look honey-gold hot lemon tea
      for (let y = 66; y <= 133; y++) {
        const hw = mugHW(y) - 4.8;
        for (let x = Math.round(MX - hw); x <= Math.round(MX + hw); x++) {
          const u = (x - MX) / hw;
          const surf = 73.5 + Math.sin(u * 2.8 + ph) * 2.2;
          if (y < surf) continue;
          const depth = (y - surf) / 60;
          // Rich honey amber pooling gently toward bottom of mug
          let lum = 0.88 - depth * 0.56 - u * 0.14 - u * u * 0.18 + (nh(x >> 1, y >> 1) - 0.5) * 0.04;
          if (u < -0.45 && u > -0.80 && depth > 0.08 && depth < 0.78) lum += 0.20;
          if (depth > 0.82 && Math.abs(u) < 0.58) lum += 0.18;
          px(x, y, dpick(HL, lum, x, y, 0.65));
        }
      }

      // Warm glowing upper liquid meniscus ellipse
      ell(MX, 73.0, 34.4, 9.8, (x, y, u, v) => {
        const ripple = Math.sin(u * 3.5 + ph) * 0.08;
        return dpick(HL, 0.90 - u * 0.16 - v * 0.16 + ripple, x, y, 0.5);
      });

      // Submerged secondary lemon wheel glimmering softly inside tea
      ell(79, 108 + bob * 0.5, 22.0, 11.2, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.82) return HL[3];
        if (d > 0.66) return HL[6];
        const spoke = Math.abs(Math.sin(Math.atan2(v, u) * 4)) < 0.14;
        if (d < 0.18 || spoke) return HL[6];
        return dpick(HL, 0.76 - d * 0.24, x, y, 0.4);
      });

      // Small drifting honey oil bubbles at top meniscus
      const bx = 90 + Math.sin(ph) * 2.8;
      ell(bx, 74, 2.2, 1.4, () => W);
      ell(47, 76, 1.8, 1.2, () => HL[7]);

      // Warm amber caustic line refracted along crystal floor
      for (let x = 48; x <= 92; x++) {
        px(x, 130, Math.abs(x - MX) < 14 ? HL[6] : HL[3]);
        px(x, 131, Math.abs(x - MX) < 10 ? HL[7] : HL[4]);
      }
    }, hex("#342838"), INK, 2);

    // 3. Hero floating fresh lemon wheel bobbing on surface
    const ly = 74.5 + bob;
    layer(() => {
      ell(68, ly, 25.5, 12.6, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.81) {
          const pore = nh(x >> 1, y >> 1) > 0.74 ? -0.14 : 0;
          return dpick(LR, 0.72 - v * 0.34 - u * 0.14 + pore, x, y, 0.4);
        }
        if (d > 0.65) return dpick(LP, 0.78 - v * 0.20, x, y, 0.35);
        if (d < 0.17) return LP[3];
        const ang = Math.atan2(v, u);
        if (Math.abs(Math.sin(ang * 4.5)) < 0.14) return LP[2];
        const sac = Math.sin(d * 24 + nh(x >> 1, y >> 1)) * 0.08;
        return dpick(LF, 0.86 - d * 0.30 - v * 0.18 + sac, x, y, 0.55);
      });
      // Wet lemon surface gleam
      ell(59, ly - 2.6, 3.2, 1.4, () => W);
      px(63, Math.round(ly - 1), LF[5]);
    }, hex("#754e0a"), hex("#543506"), 1);

    // 4. Crisp front glass rim & curved vertical highlight bands
    target = buf;
    ell(MX, 64.5, 38.2, 8.8, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d < 0.88) return 0;
      return v > 0 ? GL[6] : GL[3];
    });
    for (let y = 71; y <= 134; y++) {
      const hw = mugHW(y);
      const lx = Math.round(MX - hw + 2.5);
      const rx = Math.round(MX + hw - 2.5);
      px(lx, y, GL[6]); px(lx + 1, y, GL[5]);
      if (y >= 80 && y <= 122) { px(lx + 5, y, W); px(lx + 6, y, W); px(lx + 7, y, GL[5]); }
      px(rx, y, GL[2]); px(rx - 1, y, GL[3]);
      if (y >= 84 && y <= 118) { px(rx - 5, y, GL[5]); }
    }

    // 5. Gentle rising opaque steam wisps with lavender-blue underside shading
    mist.fill(0);
    steamPlume(51, 56, 31, f, 0);
    steamPlume(72, 54, 36, f, 1);
    steamPlume(91, 58, 28, f, 2);
    for (let y = 8; y < S - 6; y++) {
      const r = y * S;
      for (let x = 8; x < S - 8; x++) {
        const i = r + x;
        if (mist[i]) {
          buf[i] = (mist[i + 1] && mist[i + S]) ? M_CORE : M_SHD;
        } else if (!buf[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) {
          buf[i] = M_OUT;
        }
      }
    }

    // 6. Warm golden glint sparkle beside glass
    const st = (f + 14) % P;
    if (st < 12) {
      const r = [0, 2, 4, 5, 4, 3, 2, 1, 0, 0, 0, 0][st];
      if (r > 0) {
        px(30, 50, W);
        for (let k = 1; k <= r; k++) {
          const c = k > r * 0.5 ? SPARK : W;
          px(30 - k, 50, c); px(30 + k, 50, c); px(30, 50 - k, c); px(30, 50 + k, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_hot_lemon_hi;
},
function(){
const drink_double_espresso_hi = (() => {
  // ダブルエスプレッソ 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const mist = new Uint8Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dpick(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hs(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#261823");
  const PO = rp("#5c637d", "#7c849e", "#a2abbf", "#c8cfe0", "#e3e8f2", "#f2f5fa", "#fafcff", "#ffffff");
  const GOLD = rp("#6e4710", "#9e6d1c", "#c99630", "#ebb849", "#ffdb70", "#fff3b3");
  const CF = rp("#170807", "#29100b", "#421b12", "#5c2718");
  const CR = rp("#59250d", "#7d3814", "#a3501c", "#c76e2a", "#e69440", "#f7b960", "#ffda8f");
  const SIL = rp("#4b566b", "#717e96", "#9ba9bf", "#c7d4e6", "#ebf2fc", "#ffffff");
  const M_CORE = hex("#f7f1e8");
  const M_SHD = hex("#dbd0cc");
  const M_OUT = hex("#8a7d87");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (v * v > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, fn);
    }
  }

  // Pre-build static porcelain saucer + spoon + ear handle + demitasse body (crema animates separately!)
  const cupBase = new Uint32Array(S * S);
  (function buildCupBase() {
    buf.fill(0);
    // Porcelain saucer with golden rim trim & soft cast cup shadow
    layer(() => {
      // Saucer curved underside
      ell(81, 131, 61.5, 19.5, (x, y, u, v) => {
        return dpick(PO, 0.28 - u * 0.14 + (1 - Math.abs(u)) * 0.22 + (v > 0.35 ? -0.1 : 0), x, y, 0.45);
      });
      // Concave glazed porcelain top dish
      ell(81, 125.5, 59.5, 18.2, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.90) return dpick(GOLD, 0.68 - u * 0.32 - v * 0.18, x, y, 0.35);
        if (d > 0.85) return GOLD[0];
        if (d < 0.56) return dpick(PO, 0.42 - u * 0.18 - v * 0.12, x, y, 0.4);
        return dpick(PO, 0.86 - u * 0.22 - v * 0.16, x, y, 0.45);
      });
      // Cast shadow from demitasse cup onto saucer well
      ell(77, 126, 32.5, 10.2, () => PO[0]);
      ell(76, 125, 29.0, 8.8, () => hex("#4d536b"));
      // Glossy porcelain saucer front rim highlight
      for (let x = 38; x <= 118; x++) {
        const u = (x - 81) / 59.5;
        const y = Math.round(125.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 16.5);
        px(x, y, Math.abs(u) < 0.42 ? W : PO[6]);
        if (Math.abs(u) < 0.65) px(x, y - 1, PO[5]);
      }
    }, hex("#3d313d"), INK, 2);

    // Dainty miniature silver espresso spoon resting on saucer right
    layer(() => {
      seg(98, 126, 134, 114, 2.5, (x, y, u, v) => {
        return dpick(SIL, 0.64 - (y - 114) * 0.02 - v * 0.25, x, y, 0.35);
      });
      ell(98, 127.5, 9.2, 4.4, (x, y, u, v) => {
        return dpick(SIL, 0.72 - u * 0.30 - v * 0.22, x, y, 0.4);
      });
      // Spoon rim specular sheen
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        px(Math.round(101 + t * 32), Math.round(124 - t * 11), W);
      }
      ell(95, 126.5, 2.5, 1.2, () => W);
    }, hex("#2e3042"), INK, 1);

    // Delicate white demitasse ear handle with gold trim
    layer(() => {
      for (let a = -1.36; a <= 1.36; a += 0.025) {
        const hx = 104 + Math.cos(a) * 20.5;
        const hy = 94.5 + Math.sin(a) * 16.5;
        ell(hx, hy, 5.4, 5.4, (x, y, u, v) => {
          return dpick(PO, 0.60 - Math.sin(a) * 0.30 - Math.cos(a) * 0.12 - v * 0.15, x, y, 0.38);
        });
      }
      for (let a = -0.88; a <= 0.62; a += 0.04) {
        const hx = Math.round(104 + Math.cos(a) * 25.0);
        const hy = Math.round(94.5 + Math.sin(a) * 20.8);
        px(hx, hy, GOLD[4]); px(hx - 1, hy, GOLD[2]);
      }
    }, hex("#382b38"), INK, 2);

    // Classic stout white demitasse cup
    layer(() => {
      for (let y = 70; y <= 128; y++) {
        const t = (y - 70) / 58;
        const hw = 39.8 - Math.pow(t, 1.45) * 15.2;
        for (let x = Math.round(76 - hw); x <= Math.round(76 + hw); x++) {
          const u = (x - 76) / hw;
          let lum = 0.72 - u * 0.44 - t * 0.18;
          if (u < -0.38 && u > -0.74 && t < 0.76) lum += 0.28;
          if (u > 0.66 && t < 0.78) lum += 0.10;
          px(x, y, dpick(PO, lum, x, y, 0.6));
        }
      }
      // Subtle gilded foot ring
      ell(76, 127.8, 25.2, 5.8, (x, y, u) => dpick(GOLD, 0.56 - u * 0.34, x, y, 0.4));
      // Classic thin porcelain gold rim band
      for (let x = 37; x <= 115; x++) {
        const u = (x - 76) / 39.5;
        const yr = Math.round(70 + Math.sqrt(Math.max(0, 1 - u * u)) * 12.2);
        const l = 0.76 - u * 0.34;
        px(x, yr + 4, dpick(GOLD, l, x, yr + 4, 0.35));
        px(x, yr + 5, dpick(GOLD, l - 0.12, x, yr + 5, 0.35));
        px(x, yr + 6, GOLD[0]);
      }
      // Curved glossy porcelain reflection ribbon
      for (let y = 84; y <= 117; y++) {
        const ox = Math.round((y - 84) * 0.16);
        px(51 + ox, y, W); px(52 + ox, y, W); px(53 + ox, y, PO[5]);
        px(56 + ox, y, PO[4]);
      }
      // Recessed cup opening rim
      ell(76, 71.0, 39.0, 12.8, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.87) return v > 0 ? W : PO[3];
        return CF[0];
      });
    }, hex("#382b38"), INK, 2);
    cupBase.set(buf);
  })();

  function steamPlume(baseX, baseY, height, f, seed) {
    for (let k = 0; k < height; k += 1.0) {
      const ph = ((k - f * 1.15 + seed * 12 + 120) % 36);
      if (ph >= 21) continue;
      const sx = baseX + Math.sin(k * 0.2 - f * Math.PI / 12 + seed) * 5.6;
      const sy = baseY - k;
      const r = (1.5 + 3.1 * Math.sin((ph + 1) / 23 * Math.PI)) * (k > height - 8 ? 0.72 : 1.0);
      for (let y = Math.floor(sy - r); y <= Math.ceil(sy + r); y++) {
        if (y < 9 || y >= S - 6) continue;
        for (let x = Math.floor(sx - r); x <= Math.ceil(sx + r); x++) {
          if (x < 8 || x >= S - 8) continue;
          if ((x - sx) * (x - sx) + (y - sy) * (y - sy) <= r * r) mist[y * S + x] = 1;
        }
      }
    }
  }

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const gl = (f % P) / P;

    // 1. Copy cached porcelain cup, saucer, handle & spoon
    buf.set(cupBase);

    // 2. Animated velvety double-espresso liquid & tiger-striped golden crema
    target = buf;
    ell(76, 72.4, 33.4, 10.4, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      const swirl = Math.sin(u * 4.4 + v * 3.1 + ph) * 0.5 + Math.cos(d * 7.2 - ph) * 0.5;
      const grain = (hs(x >> 1, y >> 1) - 0.5) * 0.14;
      // Rich dark espresso core peeking through swirl
      if (d < 0.38 && swirl < 0.22) return dpick(CF, 0.52 + swirl + grain, x, y, 0.45);
      // Tiger-striped dark roasted flecks across thick hazelnut crema
      if (d < 0.84 && swirl < -0.52) return CF[3];
      if (d < 0.78 && hs(x, y) > 0.94 && swirl < 0.0) return CF[2];
      const lum = 0.62 + (d > 0.70 ? 0.22 : 0) + swirl * 0.26 - u * 0.10 - v * 0.10 + grain;
      return dpick(CR, lum, x, y, 0.55);
    });
    // Creamy micro-bubble crema highlights
    const cremas = [[54, 72, 1.5], [58, 69, 1.1], [67, 67, 1.4], [89, 77, 1.2], [97, 72, 1.6], [76, 78, 1.0]];
    for (const [cx, cy, r] of cremas) {
      ell(cx, cy, r, r * 0.75, (x, y, u, v) => v < 0 ? CR[6] : CR[2]);
    }
    const gxm = 60 + Math.sin(ph) * 14;
    px(Math.round(gxm), 74, hex("#ffe8b0"));
    px(Math.round(gxm + 1), 74, CR[6]);

    // 3. Delicate curling aromatic espresso steam wisps
    mist.fill(0);
    steamPlume(55, 60, 39, f, 0);
    steamPlume(76, 58, 45, f, 1);
    steamPlume(98, 60, 37, f, 2);
    for (let y = 8; y < S - 6; y++) {
      const r = y * S;
      for (let x = 8; x < S - 8; x++) {
        const i = r + x;
        if (mist[i]) {
          buf[i] = (mist[i + 1] && mist[i + S]) ? M_CORE : M_SHD;
        } else if (!buf[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) {
          buf[i] = M_OUT;
        }
      }
    }

    // 4. Shimmering glint on silver spoon handle & golden rim
    if (gl > 0.18 && gl < 0.44) {
      const k = Math.sin((gl - 0.18) / 0.26 * Math.PI);
      const rad = Math.round(k * 6);
      if (rad > 0) {
        const sx = 123, sy = 117;
        px(sx, sy, W);
        for (let i = 1; i <= rad; i++) {
          const c = i > rad * 0.55 ? hex("#fff4bd") : W;
          px(sx - i, sy, c); px(sx + i, sy, c); px(sx, sy - i, c); px(sx, sy + i, c);
        }
      }
    }
    const st2 = (f + 26) % P;
    if (st2 < 10) {
      const r = [0, 2, 3, 5, 4, 3, 2, 1, 0, 0][st2];
      if (r > 0) {
        px(39, 75, W);
        for (let i = 1; i <= r; i++) {
          const c = i > r * 0.55 ? hex("#fff2a8") : W;
          px(39 - i, 75, c); px(39 + i, 75, c); px(39, 75 - i, c); px(39, 75 + i, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_double_espresso_hi;
},
function(){
const ani_french_bulldog_hi = (() => {
  // フレンチブルドッグ 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function n2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#211626");
  const INK_L = hex("#3b2c40");
  const EYE = hex("#180f1c");
  const WH = rp("#78809c", "#969eb8", "#b6bdd1", "#d4d9e6", "#ebeef5", "#f7f8fc", "#fffdf9", "#ffffff");
  const BK = rp("#181726", "#252438", "#35344d", "#4a4866", "#646182", "#827fa3");
  const PK = rp("#9c495d", "#bd6579", "#db889a", "#f0aebc", "#ffd1da", "#ffe6eb");
  const TG = rp("#8a1c36", "#b82e4d", "#e04a68", "#f76d86", "#ff99ab", "#ffccd5");
  const NOSE = rp("#181421", "#2b283b", "#46435e", "#6a6887", "#9492b0");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    const R = Math.max(rx, ry) + 2;
    const x0 = Math.floor(cx - R), x1 = Math.ceil(cx + R);
    const y0 = Math.floor(cy - R), y1 = Math.ceil(cy + R);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function furTex(x, y, dirX, dirY) {
    const sx = Math.floor(x * 0.45 + y * dirX * 0.35);
    const sy = Math.floor(y * 0.65 + x * dirY * 0.2);
    return (n2(sx, sy) - 0.5) * 0.14 + (n2(x, y) - 0.5) * 0.05;
  }

  function sphere(cx, cy, rx, ry, ramp, d) {
    return (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const ft = furTex(x, y, 0.2, 0.3);
      const l = 0.20 + 0.80 * Math.max(0, -0.44 * u - 0.54 * v + 0.71 * z) + ft;
      return dp(ramp, l, x, y, d || 0.6);
    };
  }

  function paw(cx, cy, rx, ry, r) {
    ell(cx, cy, rx, ry, sphere(cx, cy, rx, ry, r, 0.45));
    // Soft toe creases & tiny pale claws
    for (const off of [-rx * 0.38, rx * 0.28]) {
      for (let k = 0; k < 5; k++) px(Math.round(cx + off), Math.round(cy + ry - 5 + k), INK_L);
    }
  }

  // Pre-build static body (tail + rear haunch + barrel torso + head base without ears/eyes/tongue)
  const bodyStatic = new Uint32Array(S * S);
  const headStatic = new Uint32Array(S * S);
  const hBox = { x0: 36, y0: 28, x1: 132, y1: 112 };

  (function buildParts() {
    buf.fill(0);
    // Tiny nub tail on back left
    layer(() => {
      ell(41, 117, 9.8, 8.6, (x, y, u, v) => dp(BK, 0.64 - v * 0.24 - u * 0.14 + furTex(x, y, 0.1, 0.2), x, y, 0.5));
    }, INK_L, INK, 2);

    // Rounded rear haunch with black pied saddle patch
    layer(() => {
      ell(56, 120, 22.8, 21.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z) + furTex(x, y, 0.2, 0.1);
        const dx = x - 46, dy = y - 115;
        const isBlack = dx * dx + dy * dy < 270;
        return dp(isBlack ? BK : WH, l, x, y, 0.65);
      });
      // Soft hind foot
      paw(51, 140, 13.0, 7.8, WH);
    }, INK_L, INK, 2);

    // Muscular chunky barrel torso with pied black patches & velvety white chest ruff
    layer(() => {
      ell(80, 113, 34.0, 27.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.20 + 0.80 * Math.max(0, -0.44 * u - 0.54 * v + 0.71 * z) + furTex(x, y, 0.3, 0.2);
        const p1 = Math.pow((x - 58) / 20.5, 2) + Math.pow((y - 103) / 17.0, 2) < 1;
        const p2 = Math.pow((x - 102) / 14.5, 2) + Math.pow((y - 106) / 16.5, 2) < 1;
        return dp(p1 || p2 ? BK : WH, l, x, y, 0.65);
      });
      // Plush white chest bib with short radiating fur strokes
      ell(84, 108, 17.5, 14.8, sphere(84, 108, 17.5, 14.8, WH, 0.55));
      for (let i = -3; i <= 3; i++) {
        const fx = 84 + i * 4.2, fy = 117 + Math.abs(i) * -0.8;
        px(Math.round(fx), Math.round(fy), WH[2]);
        px(Math.round(fx), Math.round(fy + 1), WH[1]);
        px(Math.round(fx + 1), Math.round(fy + 2), WH[0]);
      }
    }, INK_L, INK, 2);

    // Sturdy front legs & paws
    layer(() => {
      ell(73, 132, 10.6, 13.8, sphere(73, 132, 10.6, 13.8, WH, 0.55));
      paw(73, 143, 12.2, 7.6, WH);
    }, INK_L, INK, 2);
    layer(() => {
      ell(99, 132, 10.6, 13.8, sphere(99, 132, 10.6, 13.8, WH, 0.55));
      paw(99, 143, 12.2, 7.6, WH);
    }, INK_L, INK, 2);
    bodyStatic.set(buf);

    // Build broad charming pied head base (without blinking eyes & animated tongue)
    buf.fill(0);
    layer(() => {
      ell(82, 70, 37.5, 31.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        let l = 0.22 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.71 * z) + furTex(x, y, 0.15, 0.25);
        const lp = Math.pow((x - 59) / 21.0, 2) + Math.pow((y - 62) / 21.0, 2) < 1;
        const rp2 = Math.pow((x - 105.5) / 20.0, 2) + Math.pow((y - 63) / 19.6, 2) < 1;
        // Clean white forehead blaze stripe down center
        if (Math.abs(x - 83) < 8.4 && y < 70) return dp(WH, l, x, y, 0.55);
        return dp(lp || rp2 ? BK : WH, l, x, y, 0.62);
      });
      // Soft plush jowls / cheeks
      ell(63, 82, 14.8, 12.6, sphere(63, 82, 14.8, 12.6, WH, 0.5));
      ell(101, 82, 14.5, 12.6, sphere(101, 82, 14.5, 12.6, WH, 0.5));
      // Adorable forehead wrinkle folds with lit upper ridge
      for (let x = 75; x <= 90; x++) {
        const u = (x - 82.5) / 8;
        const y1 = Math.round(54 + (1 - u * u) * 2.2);
        const y2 = Math.round(49 + (1 - u * u) * 1.4);
        px(x, y1, WH[0]); px(x, y1 + 1, WH[1]); px(x, y1 - 1, WH[6]);
        if (Math.abs(u) < 0.78) { px(x, y2, WH[1]); px(x, y2 - 1, WH[6]); }
      }
      // Subtle rosy blush on cheeks
      ell(56, 80, 5.5, 3.0, (x, y, u, v) => (u * u + v * v < 0.7) ? PK[3] : PK[4]);
      ell(108, 80, 5.5, 3.0, (x, y, u, v) => (u * u + v * v < 0.7) ? PK[3] : PK[4]);

      // Plump squished muzzle cushion
      ell(83, 81.5, 15.8, 10.6, sphere(83, 81.5, 15.8, 10.6, WH, 0.48));
      // Pebbled wet black leather Frenchie nose
      ell(83, 76.2, 8.8, 5.8, (x, y, u, v) => {
        if (v > 0.22 && Math.abs(u) > 0.28 && Math.abs(u) < 0.72) return INK;
        const pebble = (n2(x, y) - 0.5) * 0.14;
        return dp(NOSE, 0.62 - v * 0.42 - u * 0.18 + pebble, x, y, 0.4);
      });
      ell(79.5, 73.6, 2.2, 1.3, () => W);
      px(84, 73, NOSE[4]);
      // Deep cute Frenchie mouth smile crease & philtrum
      for (let k = 0; k < 7; k++) px(83, 82 + k, INK);
      for (let x = 70; x <= 96; x++) {
        const u = (x - 83) / 13.0;
        const my = Math.round(88 - u * u * 3.6);
        px(x, my, INK); px(x, my + 1, INK);
      }
      // Tiny muzzle whisker dots
      for (const [wx, wy] of [[73, 81], [75, 84], [71, 84], [93, 81], [91, 84], [95, 84]]) {
        px(wx, wy, WH[1]);
      }
    }, INK_L, INK, 2);
    headStatic.set(buf);
  })();

  function drawBatEar(cx, cy, ang, side) {
    layer(() => {
      // Velvet black outer bat ear with subtle fine fur texture
      ell(cx, cy, 17.5, 22.2, (x, y, u, v) => {
        const l = 0.62 - v * 0.26 - u * side * 0.16 + furTex(x, y, 0.2 * side, 0.3);
        return dp(BK, l, x, y, 0.55);
      }, ang);
      // Warm soft pink inner ear bowl with fine translucent-look veins
      const ix = cx + side * 2.0, iy = cy + 2.5;
      ell(ix, iy, 10.4, 15.2, (x, y, u, v) => {
        const vein = Math.abs(Math.sin(u * 4.5 + v * 2.2)) < 0.09 ? -0.10 : 0;
        return dp(PK, 0.60 - v * 0.32 - Math.abs(u) * 0.16 + vein, x, y, 0.55);
      }, ang);
      // Soft wispy cream ear-base tufts
      for (let k = -1; k <= 1; k++) {
        const tx = Math.round(cx + side * (5 + k * 2));
        const ty = Math.round(cy + 14 + k * 2);
        px(tx, ty, WH[5]); px(tx - side, ty + 1, WH[4]); px(tx - side * 2, ty + 2, WH[3]);
      }
    }, INK_L, INK, 2);
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const hop = Math.round(Math.max(0, Math.sin(ph * 2)) * 4.5);
    const by = 4 - hop;
    const earL = (f >= 10 && f <= 16) ? -0.18 * Math.sin((f - 10) / 6 * Math.PI) : 0;
    const earR = (f >= 32 && f <= 38) ? 0.16 * Math.sin((f - 32) / 6 * Math.PI) : 0;
    const blink = f === 22 || f === 23 || f === 45;
    const pant = Math.sin(ph * 4) * 1.8;

    // 1. Cached body shifted vertically for cheerful bounce
    for (let y = 80; y < 156; y++) {
      const ty = y + by;
      if (ty < 4 || ty >= S - 4) continue;
      const sr = y * S, dr = ty * S;
      for (let x = 24; x < 130; x++) {
        const c = bodyStatic[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    // 2. Iconic huge upright BAT EARS (left & right twitch independently!)
    drawBatEar(53, 41 + by, -0.32 + earL, 1);
    drawBatEar(109, 41 + by, 0.32 + earR, -1);

    // 3. Cached broad pied head shifted with body bounce
    for (let y = hBox.y0; y <= hBox.y1; y++) {
      const ty = y + by;
      if (ty < 4 || ty >= S - 4) continue;
      const sr = y * S, dr = ty * S;
      for (let x = hBox.x0; x <= hBox.x1; x++) {
        const c = headStatic[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    // 4. Big glossy expressive dark eyes
    target = buf;
    for (const ex of [64, 102]) {
      const ey = 66 + by;
      if (blink) {
        for (let i = -7; i <= 7; i++) {
          const arch = Math.abs(i) >= 5 ? 1 : 0;
          px(ex + i, ey + arch, W);
          px(ex + i, ey + arch + 1, BK[4]);
        }
      } else {
        ell(ex, ey, 7.2, 7.8, (x, y, u, v) => {
          const d = Math.hypot(u, v);
          if (d > 0.85) return INK;
          if (v > 0.35 && d > 0.55) return hex("#523a4f");
          return EYE;
        });
        ell(ex - 2.6, ey - 2.6, 2.2, 2.2, () => W);
        px(ex + 2, ey + 3, hex("#82708f"));
        px(ex + 3, ey + 2, hex("#a896b3"));
      }
    }

    // 5. Cheerful panting pink tongue
    const tH = 8.4 + pant;
    layer(() => {
      ell(84, 91 + by + tH * 0.25, 7.0, tH * 0.85, (x, y, u, v) => {
        if (Math.abs(u) < 0.16 && v < 0.35) return TG[0];
        return dp(TG, 0.72 - u * 0.18 - v * 0.24, x, y, 0.45);
      });
      ell(82, 91 + by + 1, 2.0, 1.5, () => TG[5]);
    }, hex("#5c162b"), hex("#3b0c1c"), 1);

    // 6. Cute bouncy hop dust puffs when airborne
    if (hop >= 3) {
      target = buf;
      for (const [dx, dy] of [[44, 150], [49, 151], [112, 150], [117, 151]]) {
        ell(dx, dy, 3.0, 1.6, () => WH[4]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_french_bulldog_hi;
},
function(){
const ani_pomeranian_fluff_hi = (() => {
  // ポメラニアン 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hs(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#2b1922");
  const INK_W = hex("#59372e");
  const CR = rp("#7d4f34", "#a36d45", "#c79060", "#deb17e", "#edd0a1", "#f7e3bd", "#fff2d9", "#fffbf0", "#ffffff");
  const EAR_P = rp("#9c5259", "#c7747a", "#e69ca0", "#f7c6c8");
  const PK = rp("#962b42", "#c9445f", "#ed6b83", "#ff99ab", "#ffc7d1");
  const BLUSH = rp("#eb8f98", "#f7aeb2", "#ffd1d1");
  const EYE = hex("#1d1019");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (v * v > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  // Fluffy layered cloud-tuft lobe with radiating silky fur strokes
  function fluffPuff(cx, cy, rx, ry, lobes, amp, phase, ramp) {
    const R = Math.max(rx, ry) + amp + 3;
    const x0 = Math.floor(cx - R), x1 = Math.ceil(cx + R);
    const y0 = Math.floor(cy - R), y1 = Math.ceil(cy + R);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const ang = Math.atan2(dy, dx);
        const mod = 1 + Math.abs(Math.sin(ang * lobes * 0.5 + phase)) * (amp / rx);
        const u = dx / (rx * mod), v = dy / (ry * mod);
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        // Radiating double-coat silky fur strands!
        const strand = Math.sin(ang * lobes * 2.8 + d2 * 3.5) * 0.08 + (hs(Math.floor(x * 0.6), Math.floor(y * 0.6)) - 0.5) * 0.07;
        const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.56 * v + 0.71 * z) + strand;
        px(x, y, dp(ramp, l, x, y, 0.7));
      }
    }
  }

  // Short overlapping hair stroke detail pass inside cloud fluff
  function furStrands(cx, cy, rx, ry, count, lightCol, darkCol) {
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996;
      const rad = Math.sqrt((i + 0.5) / count) * 0.85;
      const sx = cx + Math.cos(a) * rad * rx;
      const sy = cy + Math.sin(a) * rad * ry;
      const dx = Math.cos(a) * 3.2;
      const dy = Math.sin(a) * 2.6 + 1.4;
      const lit = Math.cos(a) * 0.5 + Math.sin(a) * 0.8 < 0.1;
      const c = lit ? lightCol : darkCol;
      for (let k = 0; k < 4; k++) {
        px(Math.round(sx + dx * k / 3), Math.round(sy + dy * k / 3), c);
      }
    }
  }

  // Pre-build static fluffy body, tucked paws, ears, and head base
  const bodyBuf = new Uint32Array(S * S);
  const headBuf = new Uint32Array(S * S);

  (function buildStatic() {
    buf.fill(0);
    // Tiny tucked cream paws peeking below fluff skirt
    for (const [tx, ty, r] of [[65, 138, 10.2], [99, 138, 10.2], [48, 133, 8.8]]) {
      layer(() => {
        ell(tx, ty, r, r * 0.7, (x, y, u, v) => dp(CR, 0.68 - v * 0.25 - u * 0.12, x, y, 0.45));
        px(tx - 3, ty + 3, INK_W); px(tx + 2, ty + 3, INK_W);
      }, INK_W, INK, 2);
    }

    // Round marshmallow-fluff body + silky bright chest mane bib
    layer(() => {
      fluffPuff(82, 107, 40.0, 33.2, 14, 5.4, 0.2, CR);
      fluffPuff(87, 101, 25.5, 21.0, 9, 3.8, 0.5, CR.slice(3));
      furStrands(82, 108, 36, 29, 38, CR[7], CR[2]);
    }, INK_W, INK, 2);
    bodyBuf.set(buf);

    // Ears + Giant round fluffy Pom head base
    buf.fill(0);
    // Tiny perky triangular ears peeking out of crown fluff
    for (const side of [-1, 1]) {
      layer(() => {
        const ex = side < 0 ? 60 : 108;
        for (let j = 0; j < 26; j++) {
          const hw = (j + 2) * 0.52;
          for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
            const inner = j > 5 && Math.abs(i) < hw * 0.56;
            const px0 = Math.round(ex + i + side * j * 0.12);
            const py0 = Math.round(25 + j);
            const col = inner ? dp(EAR_P, 0.72 - j * 0.022, px0, py0, 0.45) : dp(CR, 0.56 - j * 0.012, px0, py0, 0.45);
            px(px0, py0, col);
          }
        }
        // Silky inner ear-tuft hair
        px(ex + side * -2, 42, CR[7]); px(ex + side * -1, 41, CR[6]); px(ex, 40, CR[7]);
      }, INK_W, INK, 2);
    }

    // Giant round marshmallow fluff head
    layer(() => {
      fluffPuff(87, 67, 40.0, 33.4, 14, 5.0, -0.1, CR);
      ell(89, 70, 27.0, 21.5, (x, y, u, v) => dp(CR, 0.80 - u * 0.14 - v * 0.18 + (hs(x >> 1, y >> 1) - 0.5) * 0.08, x, y, 0.55));
      furStrands(87, 67, 36, 30, 32, CR[8], CR[3]);
      // Rosy soft cheeks
      ell(65, 74, 6.8, 3.8, (x, y, u, v) => dp(BLUSH, 0.65 - (u * u + v * v) * 0.4, x, y, 0.35));
      ell(113, 74, 6.8, 3.8, (x, y, u, v) => dp(BLUSH, 0.65 - (u * u + v * v) * 0.4, x, y, 0.35));
      // Glossy button nose & joyful Pom smile
      ell(90, 72.5, 5.6, 4.0, (x, y, u, v) => (v > 0.25 && Math.abs(u) > 0.3 && Math.abs(u) < 0.72) ? INK : dp(rp("#1b131c", "#3b2c3d", "#6e5a70"), 0.6 - v * 0.35, x, y, 0.3));
      ell(88, 71, 1.5, 1.0, () => W);
      for (let k = 0; k < 5; k++) px(90, 76 + k, INK);
      for (let dx = -8; dx <= 8; dx++) {
        const y = Math.round(80 - Math.pow(Math.abs(dx) / 8, 2) * 3.0);
        px(90 + dx, y, INK); px(90 + dx, y + 1, INK);
      }
      // Crown fluff highlight tufts
      for (const [fx, fy] of [[80, 41], [86, 39], [93, 40]]) {
        ell(fx, fy, 2.2, 1.2, () => CR[8]);
      }
    }, INK_W, INK, 2);
    headBuf.set(buf);
  })();

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph * 2) * 3.0);
    const tailX = Math.round(Math.sin(ph * 2) * 9.5);
    const tailY = Math.round(Math.cos(ph * 2) * 4.2);
    const blink = f === 20 || f === 21 || f === 42;

    // 1. Extravagant fluffy plume tail waving vigorously behind back-left
    layer(() => {
      const tx = 44 + tailX, ty = 67 + bounce + tailY;
      fluffPuff(tx, ty, 24.5, 25.0, 10, 5.2, ph * 0.5, CR);
      fluffPuff(tx - 7, ty - 10, 12.6, 12.0, 6, 3.2, 0.3, CR.slice(2));
      fluffPuff(tx + 10, ty + 12, 14.0, 13.0, 7, 2.8, 1.1, CR);
      furStrands(tx, ty, 20, 20, 16, CR[8], CR[3]);
    }, INK_W, INK, 2);

    // 2. Cached fluffy body shifted with happy bounce
    for (let y = 66; y < 150; y++) {
      const ty = y + (y < 128 ? bounce : 0);
      if (ty < 4 || ty >= S - 4) continue;
      const sr = y * S, dr = ty * S;
      for (let x = 32; x < 138; x++) {
        const c = bodyBuf[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    // 3. Cached giant round marshmallow head & ears
    for (let y = 18; y < 110; y++) {
      const ty = y + bounce;
      if (ty < 4 || ty >= S - 4) continue;
      const sr = y * S, dr = ty * S;
      for (let x = 40; x < 138; x++) {
        const c = headBuf[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    // 4. Shiny button eyes (with blink) + bobbing happy pink tongue
    target = buf;
    for (const ex of [74, 106]) {
      const ey = 65 + bounce;
      if (blink) {
        for (let i = -6; i <= 6; i++) {
          const arch = Math.abs(i) >= 4 ? 1 : 0;
          px(ex + i, ey + arch, INK); px(ex + i, ey + arch + 1, INK);
        }
      } else {
        ell(ex, ey, 5.8, 6.2, () => EYE);
        ell(ex - 2.0, ey - 2.0, 1.9, 1.9, () => W);
        px(ex + 2, ey + 2, CR[4]);
      }
    }
    const ty = 83.5 + bounce + (Math.sin(ph * 4) > 0 ? 1.2 : 0);
    layer(() => {
      ell(90, ty, 4.8, 5.2, (x, y, u, v) => {
        if (Math.abs(u) < 0.16 && v < 0.3) return PK[0];
        return dp(PK, 0.72 - v * 0.22 - u * 0.18, x, y, 0.35);
      });
      px(89, Math.round(ty - 1), PK[4]);
    }, hex("#591829"), hex("#3b0c19"), 1);

    // 5. Crisp tail-wag sparkle puff at peak swing
    if (Math.abs(tailX) >= 8) {
      target = buf;
      const sx = 21, sy = 44 + bounce;
      px(sx, sy, W);
      for (let k = 1; k <= 4; k++) {
        const c = k > 2 ? CR[7] : W;
        px(sx - k, sy, c); px(sx + k, sy, c); px(sx, sy - k, c); px(sx, sy + k, c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_pomeranian_fluff_hi;
},
function(){
const ani_akita_dog_hi = (() => {
  // 秋田犬 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function n2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#26161d");
  const INK_W = hex("#4d251b");
  const RED = rp("#54200e", "#783215", "#9c471e", "#bf6028", "#db7c39", "#ee9b52", "#f7bb78", "#ffd8a6");
  const UJ = rp("#8a7e72", "#aba093", "#c7bdb0", "#ded6cb", "#efe9e0", "#f8f4ed", "#fffdf9", "#ffffff");
  const EAR_IN = rp("#542e29", "#78463e", "#9e6357", "#c48878");
  const EYE = hex("#1f1112");
  const NOSE = rp("#18131a", "#2e2836", "#4d4457", "#73697f");
  const COL = rp("#520e1a", "#7a1728", "#a62436", "#d43d48", "#f06269");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (v * v > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = fn(x, y);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function plush(x, y) {
    return (n2(Math.floor(x * 0.45), Math.floor(y * 0.65)) - 0.5) * 0.16 + (n2(x, y) - 0.5) * 0.06;
  }

  function sphere(cx, cy, rx, ry, r) {
    return (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dp(r, 0.22 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.71 * z) + plush(x, y), x, y, 0.65);
    };
  }

  function paw(cx, cy) {
    ell(cx, cy, 11.6, 7.2, sphere(cx, cy, 11.6, 7.2, UJ));
    for (const dx of [-4, 3]) {
      for (let k = 0; k < 5; k++) px(Math.round(cx + dx), Math.round(cy + 2 + k), INK_W);
    }
  }

  // Pre-build static seated torso + haunch + legs + crimson collar + head base
  const bodyBuf = new Uint32Array(S * S);
  const headBuf = new Uint32Array(S * S);

  (function buildStatic() {
    buf.fill(0);
    // Seated sturdy rear haunch
    layer(() => {
      ell(58, 118, 25.5, 25.0, sphere(58, 118, 25.5, 25.0, RED));
      ell(55, 132, 16.4, 10.6, sphere(55, 132, 16.4, 10.6, UJ));
      paw(51, 142);
    }, INK_W, INK, 2);

    // Broad muscular chest & snowy urajiro belly mane
    layer(() => {
      ell(82, 106, 32.8, 33.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.22 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.71 * z) + plush(x, y);
        const whiteFront = x > 70 && Math.abs(x - 93) < 21.5 - v * 5.2 && y > 77;
        return dp(whiteFront ? UJ : RED, l, x, y, 0.65);
      });
      // Soft overlapping snowy chest fluff tufts
      poly([[77, 82], [108, 82], [106, 111], [94, 125], [79, 113]], (x, y) => {
        const u = (x - 92) / 19, v = (y - 102) / 28;
        return dp(UJ, 0.78 - u * 0.22 - v * 0.24 + plush(x, y), x, y, 0.55);
      });
      for (let i = -3; i <= 3; i++) {
        const sx = 92 + i * 4.5, sy = 104 + Math.abs(i) * -2;
        px(Math.round(sx), Math.round(sy), UJ[2]);
        px(Math.round(sx + 1), Math.round(sy + 2), UJ[1]);
        px(Math.round(sx + 1), Math.round(sy + 4), UJ[0]);
      }
    }, INK_W, INK, 2);

    // Thick sturdy Akita front legs & white paws with organic tapered contour
    for (const [lx, rx, side] of [[75, 83.5, -1], [99, 107.5, 1]]) {
      layer(() => {
        const cxTop = lx + 8.5, cxBot = lx + 8.2 + side * 0.6;
        for (let y = 104; y <= 142; y++) {
          const t = (y - 104) / 38;
          const bulge = Math.sin(t * Math.PI) * 1.4 - t * 1.8;
          const hw = 8.4 + bulge;
          const cx = cxTop + (cxBot - cxTop) * t;
          const ramp = y > 123 ? UJ : RED;
          for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
            const u = (x - cx) / hw;
            const z = Math.sqrt(Math.max(0, 1 - u * u));
            const l = 0.28 + 0.60 * Math.max(0, -0.45 * u + 0.72 * z) - t * 0.08 + plush(x, y);
            px(x, y, dp(ramp, l, x, y, 0.52));
          }
        }
        ell(cxTop, 105, 8.6, 4.8, sphere(cxTop, 105, 8.6, 4.8, RED));
        paw(rx, 144);
      }, INK_W, INK, 2);
    }

    // Braided Japanese crimson fabric collar
    layer(() => {
      poly([[70, 77], [113, 77], [111, 86], [72, 86]], (x, y) => {
        const twist = Math.sin((x + y * 1.4) * 0.75) * 0.14;
        return dp(COL, 0.70 - (x - 70) * 0.012 + twist, x, y, 0.45);
      });
      // Small gleaming brass bell tag
      ell(94, 88, 4.6, 4.6, (x, y, u, v) => dp(rp("#7d5210", "#c28821", "#f0c243", "#fff0a6"), 0.72 - u * 0.3 - v * 0.3, x, y, 0.35));
      px(94, 89, hex("#3b2106")); px(93, 86, W);
    }, INK_W, INK, 2);
    bodyBuf.set(buf);

    // Noble Akita head + erect forward-angled triangle ears
    buf.fill(0);
    // Left & right thick triangular ears
    layer(() => {
      poly([[60, 53], [58, 22], [82, 36]], (x, y) => dp(RED, 0.72 - (y - 22) * 0.016 + plush(x, y), x, y, 0.5));
      poly([[64, 46], [63, 30], [75, 40]], (x, y) => dp(EAR_IN, 0.72 - (y - 30) * 0.02 + plush(x, y), x, y, 0.45));
    }, INK_W, INK, 2);
    layer(() => {
      poly([[101, 36], [120, 22], [125, 53]], (x, y) => dp(RED, 0.66 - (y - 22) * 0.016 + plush(x, y), x, y, 0.5));
      poly([[107, 40], [117, 30], [119, 46]], (x, y) => dp(EAR_IN, 0.68 - (y - 30) * 0.02 + plush(x, y), x, y, 0.45));
    }, INK_W, INK, 2);

    // Broad triangular Akita head with unmistakable urajiro cheek/muzzle mask
    layer(() => {
      ell(94, 60, 34.8, 28.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.52 * v + 0.72 * z) + plush(x, y);
        const isWhite = (y > 63 && Math.abs(x - 100) < 27.6) ||
          Math.pow((x - 82) / 15, 2) + Math.pow((y - 70) / 12.5, 2) < 1 ||
          Math.pow((x - 116) / 13.5, 2) + Math.pow((y - 70) / 12.5, 2) < 1;
        return dp(isWhite ? UJ : RED, l, x, y, 0.62);
      });
      // Cute cream "maro" eyebrow dots
      ell(85.5, 49.5, 4.4, 2.7, (x, y, u, v) => dp(UJ, 0.85 - v * 0.2, x, y, 0.3));
      ell(109.5, 49.5, 4.4, 2.7, (x, y, u, v) => dp(UJ, 0.85 - v * 0.2, x, y, 0.3));
      // Plush fluffy cheek ruffs
      ell(65, 70, 9.8, 8.6, sphere(65, 70, 9.8, 8.6, UJ));
      ell(123, 70, 8.8, 8.2, sphere(123, 70, 8.8, 8.2, UJ));
      // Strong dignified white muzzle & wet pebbled black nose
      ell(100, 70, 15.0, 11.0, sphere(100, 70, 15.0, 11.0, UJ));
      ell(102.5, 65, 7.6, 4.8, (x, y, u, v) => {
        if (v > 0.25 && Math.abs(u) > 0.3 && Math.abs(u) < 0.72) return INK;
        return dp(NOSE, 0.66 - v * 0.38 - u * 0.16 + (n2(x, y) - 0.5) * 0.12, x, y, 0.35);
      });
      ell(99, 63, 1.8, 1.0, () => W);
      // Calm gentle smile line
      for (let k = 0; k < 5; k++) px(101, 70 + k, INK);
      for (let dx = -9; dx <= 8; dx++) {
        const my = Math.round(75 - Math.pow(Math.abs(dx) / 9, 2) * 2.4);
        px(101 + dx, my, INK); px(101 + dx, my + 1, INK);
      }
    }, INK_W, INK, 2);
    headBuf.set(buf);
  })();

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const breath = Math.sin(ph) * 1.8;
    const tailSway = Math.sin(ph) * 6.8;
    const blink = f === 28 || f === 29;
    const hy = Math.round(breath * 0.85);

    // 1. Majestic curled thick Akita tail swaying over left flank
    layer(() => {
      for (let i = 0; i <= 48; i++) {
        const t = i / 48;
        const a = Math.PI * 0.74 + t * Math.PI * 1.48;
        const r = 20.5 - t * 5.0;
        const tx = 44.5 + Math.cos(a) * r + tailSway * t;
        const ty = 85.5 + Math.sin(a) * (r * 1.15) - t * 3.8;
        const thick = 13.0 - Math.pow(t - 0.45, 2) * 12.2;
        const isCream = Math.sin(a) > 0.25 || t > 0.70;
        ell(tx, ty, thick, thick * 0.92, (x, y, u, v) => {
          const lum = 0.72 - v * 0.24 - u * 0.14 + plush(x, y);
          return dp(isCream ? UJ : RED, lum, x, y, 0.58);
        });
      }
    }, INK_W, INK, 2);

    // 2. Cached noble seated body & legs
    for (let y = 70; y < 154; y++) {
      const r = y * S;
      for (let x = 28; x < 126; x++) {
        const c = bodyBuf[r + x];
        if (c) buf[r + x] = c;
      }
    }

    // 3. Cached head + erect ears shifted subtly with breathing
    for (let y = 18; y < 96; y++) {
      const ty = y + hy;
      if (ty < 4 || ty >= S - 4) continue;
      const sr = y * S, dr = ty * S;
      for (let x = 50; x < 138; x++) {
        const c = headBuf[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    // 4. Gentle dignified almond eyes (with calm blink)
    target = buf;
    for (const ex of [85, 111]) {
      const ey = 57 + hy;
      if (blink) {
        for (let i = -5; i <= 5; i++) {
          px(ex + i, ey + (Math.abs(i) > 3 ? 1 : 0), INK);
          px(ex + i, ey + (Math.abs(i) > 3 ? 1 : 0) + 1, INK);
        }
      } else {
        ell(ex, ey, 5.4, 4.6, (x, y, u, v) => {
          const d = Math.hypot(u, v);
          if (d > 0.85) return INK;
          if (v > 0.28 && d > 0.45) return RED[2];
          return EYE;
        });
        ell(ex - 2.0, ey - 1.6, 1.5, 1.5, () => W);
        px(ex + 2, ey + 1, RED[5]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_akita_dog_hi;
},
function(){
const ani_dalmatian_dog_hi = (() => {
  // ダルメシアン 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function nh(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#1e1a2b");
  const INK_S = hex("#36314a");
  const WH = rp("#6c7a99", "#8d9cb8", "#aebbd4", "#cdd6e8", "#e6ebf5", "#f5f8ff", "#ffffff");
  const SP = rp("#141321", "#201f33", "#32304a", "#4a4869", "#656285");
  const RED = rp("#590d1b", "#8a1626", "#bd2334", "#eb3c49", "#ff6b6b", "#ff9e96");
  const GLD = rp("#784f0e", "#a8771b", "#d9a22e", "#f5c84c", "#ffe27d", "#fff5bd");
  const EYE = hex("#1c1118");
  const EAR_IN = hex("#cf9fa7");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      const dy = y - cy;
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, fn);
    }
  }

  function coat(x, y, l, spots) {
    const sheen = (nh(x >> 1, y >> 1) - 0.5) * 0.06;
    for (const [sx, sy, rx, ry] of spots) {
      const dx = (x - sx) / rx, dy = (y - sy) / ry;
      if (dx * dx + dy * dy <= 1.0) return dp(SP, l * 0.85 + sheen, x, y, 0.35);
    }
    return dp(WH, l + sheen, x, y, 0.55);
  }

  function drawScene(f) {
    const ph = f / P * Math.PI * 2;
    const step = Math.sin(ph * 2);
    const by = Math.round(Math.abs(step) * -3.4);
    const tailWag = Math.sin(ph * 2) * 12.2;
    const blink = f === 20 || f === 21;
    const flLift = Math.round(Math.max(0, step) * 7.2);
    const brLift = Math.round(Math.max(0, -step) * 6.0);

    // 1. Long slender wagging Dalmatian tail curving joyfully up-left
    layer(() => {
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const tx = 44 - t * 15.6 + tailWag * t * t;
        const ty = 89 + by - Math.sin(t * 2.2) * 33.5 - t * 7.2;
        const r = 5.8 - t * 2.0;
        const isSpot = (i >= 5 && i <= 8) || (i >= 13 && i <= 17);
        ell(tx, ty, r, r, (x, y, u, v) => {
          return isSpot ? dp(SP, 0.55 - v * 0.25, x, y, 0.3) : dp(WH, 0.72 - t * 0.14 - v * 0.22, x, y, 0.45);
        });
      }
    }, INK_S, INK, 2);

    // 2. Far pair of athletic trotting legs
    layer(() => {
      const hy = 138 - Math.round(Math.max(0, step) * 4.8);
      const sp1 = [[49, 120, 5.2, 6.2]];
      seg(51, 106 + by, 46, hy, 6.2, (x, y) => coat(x, y, 0.42, sp1));
      ell(49, hy + 2, 8.0, 4.8, (x, y, u, v) => dp(WH, 0.46 - v * 0.2, x, y, 0.3));
    }, INK_S, INK, 2);
    layer(() => {
      const fy = 140 - Math.round(Math.max(0, -step) * 6.0);
      const sp2 = [[96, 125, 4.8, 5.2]];
      seg(94, 106 + by, 99, fy, 5.8, (x, y) => coat(x, y, 0.46, sp2));
      ell(102, fy + 2, 8.2, 4.8, (x, y, u, v) => dp(WH, 0.48 - v * 0.2, x, y, 0.3));
    }, INK_S, INK, 2);

    // 3. Sleek athletic white Dalmatian torso with glossy black polka spots
    const bodySpots = [
      [51, 92 + by, 7.2, 6.6], [67, 84 + by, 6.0, 5.5],
      [63, 101 + by, 4.8, 4.6], [82, 94 + by, 8.0, 6.2],
      [79, 80 + by, 4.8, 4.1], [96, 87 + by, 6.2, 5.8],
      [91, 103 + by, 4.4, 4.6], [56, 108 + by, 5.0, 4.3]
    ];
    layer(() => {
      ell(74, 95 + by, 35.0, 20.6, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.52 * v + 0.72 * z);
        return coat(x, y, l, bodySpots);
      }, -0.06);
      // Graceful arched muscular chest
      ell(96, 89 + by, 18.2, 20.4, (x, y, u, v) => {
        return coat(x, y, 0.78 - u * 0.24 - v * 0.22, [[99, 89 + by, 5.2, 4.8]]);
      });
    }, INK_S, INK, 2);

    // 4. Near hind leg & front leg in lively trotting stride
    layer(() => {
      const hy = 140 - brLift;
      const sp3 = [[58, 115 + by, 5.5, 5.2], [55, 132, 3.8, 4.2]];
      seg(58, 106 + by, 55, hy, 6.8, (x, y) => coat(x, y, 0.72 - (x - 51) * 0.02, sp3));
      ell(60, hy + 2, 8.6, 5.2, (x, y, u, v) => dp(WH, 0.74 - v * 0.22, x, y, 0.35));
      px(58, hy + 4, INK); px(63, hy + 4, INK);
    }, INK_S, INK, 2);
    layer(() => {
      const fy = 140 - flLift;
      const sp4 = [[101, 115 + by, 4.8, 5.0], [106, 130, 3.6, 3.6]];
      seg(99, 103 + by, 109 - flLift * 0.4, fy, 6.0, (x, y) => coat(x, y, 0.76 - (x - 99) * 0.02, sp4));
      ell(111 - flLift * 0.4, fy + 2, 8.4, 5.2, (x, y, u, v) => dp(WH, 0.78 - v * 0.22, x, y, 0.35));
      px(Math.round(109 - flLift * 0.4), fy + 4, INK); px(Math.round(114 - flLift * 0.4), fy + 4, INK);
    }, INK_S, INK, 2);

    // 5. Proud arched neck
    layer(() => {
      const sp5 = [[101, 67 + by, 5.0, 4.3]];
      seg(96, 82 + by, 106, 58 + by, 12.5, (x, y) => coat(x, y, 0.76 - (x - 96) * 0.02, sp5));
    }, INK_S, INK, 2);

    // 6. Stitched crimson-red leather collar & dangling shiny gold ID tag
    layer(() => {
      ell(101, 74 + by, 14.8, 6.0, (x, y, u, v) => {
        const stitch = Math.abs(v) < 0.2 && ((x % 5) < 2) ? 0.16 : 0;
        return dp(RED, 0.74 - u * 0.34 - v * 0.2 + stitch, x, y, 0.4);
      }, 0.25);
      const tagX = 110 + Math.round(step * 2.6), tagY = 84 + by;
      ell(tagX, tagY, 6.0, 6.2, (x, y, u, v) => dp(GLD, 0.80 - u * 0.3 - v * 0.3, x, y, 0.35));
      px(tagX - 1, tagY, GLD[0]); px(tagX, tagY, GLD[0]); px(tagX + 1, tagY, GLD[0]);
      if ((f % 24) < 8) ell(tagX - 2, tagY - 2, 1.5, 1.2, () => W);
    }, INK_S, INK, 2);

    // 7. Stylish Dalmatian head in noble 3/4 view facing right
    const hy = Math.round(by + step * 1.0);
    layer(() => {
      // Back floppy ear peeking
      ell(120, 48 + hy, 8.6, 14.0, (x, y, u, v) => dp(SP, 0.42 - v * 0.2, x, y, 0.35), -0.2);
      // Sleek cranium
      ell(111, 48 + hy, 19.6, 17.2, (x, y, u, v) => {
        return coat(x, y, 0.78 - u * 0.20 - v * 0.26, [[106, 41 + hy, 6.7, 5.7], [118, 36 + hy, 4.8, 4.3]]);
      });
      // Proud sculpted muzzle
      ell(130, 54.5 + hy, 13.8, 9.2, (x, y, u, v) => {
        return coat(x, y, 0.78 - v * 0.30 - u * 0.12, [[125, 55 + hy, 3.6, 3.1]]);
      });
      // Glossy pebbled black nose
      ell(142, 52 + hy, 5.2, 4.0, (x, y, u, v) => dp(SP, 0.45 - v * 0.35 - u * 0.15, x, y, 0.25));
      ell(140, 50 + hy, 1.5, 1.0, () => W);
      // Friendly mouth curve
      for (let x = 128; x <= 139; x++) {
        px(x, Math.round(60 + hy - (139 - x) * 0.16), INK);
      }
      // Expressive warm eye
      if (blink) {
        for (let i = -4; i <= 4; i++) { px(119 + i, 48 + hy, INK); px(119 + i, 49 + hy, INK); }
      } else {
        ell(119, 47 + hy, 4.8, 5.0, (x, y, u, v) => (v > 0.28 && Math.hypot(u, v) > 0.45) ? hex("#a67852") : EYE);
        ell(117.5, 45.5 + hy, 1.5, 1.5, () => W);
      }
      // Stylish foreground floppy velvet ear
      ell(97.5, 56.5 + hy, 10.6, 18.2, (x, y, u, v) => {
        const isBlack = y < 53 + hy || (y > 63 + hy && x < 99);
        return dp(isBlack ? SP : WH, 0.65 - v * 0.24 - u * 0.12, x, y, 0.45);
      }, 0.28 + step * 0.05);
      ell(96, 48 + hy, 2.0, 3.5, () => EAR_IN);
    }, INK_S, INK, 2);

    // Subtle trotting motion puff near lifting paw
    if (flLift >= 5) {
      target = buf;
      ell(124, 145, 3.2, 1.5, () => WH[4]);
      ell(129, 143, 2.0, 1.2, () => WH[3]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_dalmatian_dog_hi;
},
function(){
const ani_pug_dog_hi = (() => {
  // パグ犬 12fps・48コマ
  const S = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(...c) { return c.map(hex); }
  function dp(r, v, x, y, a) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(v * r.length + b * a);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function nh(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const W = hex("#ffffff");
  const INK = hex("#211621");
  const INK_W = hex("#452b22");
  const FN = rp("#5c381f", "#7d502f", "#a36e45", "#c79464", "#dfb484", "#efd0a3", "#f7e3c2", "#fff2db");
  const MK = rp("#171421", "#242033", "#36314a", "#4d4666", "#686085", "#8880a3");
  const TG = rp("#8f1f38", "#bd3552", "#e0526e", "#f77c94", "#ffadb9");
  const EYE = hex("#120d17");

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, edgeD, t) {
    target = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const th = t || 2;
    const y0 = Math.max(3, by0 - th), y1 = Math.min(S - 4, by1 + th);
    const x0 = Math.max(3, bx0 - th), x1 = Math.min(S - 4, bx1 + th);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
        else if (th >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
        if (hit) buf[i] = (edgeD && (tmp[i - S] || tmp[i - S * 2])) ? edgeD : edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      const dy = y - cy;
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) px(x, y, c);
        }
      }
    }
  }

  function coat(x, y) {
    return (nh(Math.floor(x * 0.45), Math.floor(y * 0.6)) - 0.5) * 0.12 + (nh(x, y) - 0.5) * 0.05;
  }

  function sphere(cx, cy, rx, ry, r) {
    return (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dp(r, 0.24 + 0.76 * Math.max(0, -0.42 * u - 0.55 * v + 0.71 * z) + coat(x, y), x, y, 0.6);
    };
  }

  function paw(cx, cy) {
    ell(cx, cy, 11.4, 7.2, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const toasted = v > 0.35;
      return dp(toasted ? MK : FN, 0.28 + 0.72 * Math.max(0, -0.4 * u - 0.5 * v + 0.7 * z), x, y, 0.5);
    });
    for (const dx of [-4, 3]) {
      for (let k = 0; k < 5; k++) px(Math.round(cx + dx), Math.round(cy + 2 + k), INK);
    }
  }

  // Pre-build static rear haunch + stout front legs
  const bodyBase = new Uint32Array(S * S);
  (function buildBase() {
    buf.fill(0);
    layer(() => {
      ell(56, 122, 23.5, 21.0, sphere(56, 122, 23.5, 21.0, FN));
      paw(51, 141);
    }, INK_W, INK, 2);
    layer(() => {
      ell(82, 115, 36.4, 27.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.44 * u - 0.55 * v + 0.70 * z) + coat(x, y);
        const dorsal = y < 106 && x < 68 && x > 42;
        return dp(FN, dorsal ? l - 0.20 : l, x, y, 0.62);
      });
      // Cute plump neck roll wrinkles with soft lit crest
      for (let x = 62; x <= 106; x++) {
        const dy = Math.round(Math.sin((x - 62) / 44 * Math.PI) * 3.4);
        px(x, 96 + dy, FN[0]); px(x, 97 + dy, FN[1]); px(x, 98 + dy, FN[6]); px(x, 99 + dy, FN[5]);
      }
      ell(89, 115, 18.2, 16.2, sphere(89, 115, 18.2, 16.2, FN.slice(2)));
    }, INK_W, INK, 2);
    layer(() => {
      ell(74, 134, 10.6, 12.8, sphere(74, 134, 10.6, 12.8, FN));
      paw(74, 143);
    }, INK_W, INK, 2);
    layer(() => {
      ell(103, 134, 10.6, 12.8, sphere(103, 134, 10.6, 12.8, FN));
      paw(103, 143);
    }, INK_W, INK, 2);
    bodyBase.set(buf);
  })();

  function render(f) {
    const ph = f / P * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.16;
    const pant = Math.sin(ph * 4) * 1.9;
    const tailWig = Math.sin(ph * 2) * 3.2;
    const blink = f === 24 || f === 25;

    // 1. Tightly curled cinnamon-roll pug tail peeking left
    layer(() => {
      const tx = 38 + tailWig * 0.45, ty = 103 + Math.sin(ph * 2) * 1.6;
      ell(tx, ty, 13.0, 13.0, (x, y, u, v) => {
        const d = Math.hypot(x - tx, y - ty);
        if (d > 5.0 && d < 8.2 && x < tx + 4 && y < ty + 4) return FN[0];
        return dp(FN, 0.72 - v * 0.30 - u * 0.14 + coat(x, y), x, y, 0.55);
      });
      ell(tx + 1, ty, 2.2, 2.0, () => FN[0]);
    }, INK_W, INK, 2);

    // 2. Cached plump wrinkly fawn body & paws
    buf.set(bodyBase);

    // 3. Velvety round-square pug head tilted around neck pivot (84, 81)
    const hcx = 84, hcy = 81;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    function rot(x, y) {
      const dx = x - hcx, dy = y - hcy;
      return [hcx + dx * ca - dy * sa, hcy + dx * sa + dy * ca];
    }

    layer(() => {
      const hc = rot(86, 62);
      ell(hc[0], hc[1], 38.0, 33.2, (x, y) => {
        const dx = x - hcx, dy = y - hcy;
        const lx = hcx + dx * ca + dy * sa;
        const ly = hcy - dx * sa + dy * ca;
        const u = (lx - 86) / 38.0, v = (ly - 62) / 33.2;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.24 + 0.76 * Math.max(0, -0.44 * u - 0.55 * v + 0.71 * z) + coat(lx, ly);
        const inMask = (Math.pow((lx - 87) / 27.4, 2) + Math.pow((ly - 72) / 20.5, 2) < 1) ||
          (Math.pow((lx - 68) / 10.6, 2) + Math.pow((ly - 61) / 10.0, 2) < 1) ||
          (Math.pow((lx - 106) / 10.6, 2) + Math.pow((ly - 61) / 10.0, 2) < 1);
        if (inMask) return dp(MK, l, x, y, 0.5);
        // Signature diamond forehead wrinkles with lit ridge
        if (Math.abs(ly - (44 + Math.abs(lx - 86) * 0.2)) < 1.5 && Math.abs(lx - 86) < 15.5) return FN[0];
        if (Math.abs(ly - (51 + Math.abs(lx - 86) * 0.15)) < 1.5 && Math.abs(lx - 86) < 12.0) return FN[0];
        if (Math.abs(ly - (41 + Math.abs(lx - 86) * 0.2)) < 1.1 && Math.abs(lx - 86) < 12.0) return FN[6];
        return dp(FN, l, x, y, 0.62);
      }, tilt);

      // Cute velvety folded small black button ears
      const le = rot(52, 51), re = rot(120, 51);
      ell(le[0], le[1], 12.5, 16.2, (x, y, u, v) => dp(MK, 0.55 - v * 0.28 + coat(x, y), x, y, 0.45), tilt + 0.45);
      ell(re[0], re[1], 12.5, 16.2, (x, y, u, v) => dp(MK, 0.52 - v * 0.28 + coat(x, y), x, y, 0.45), tilt - 0.45);

      // Huge soulful round glossy dark pug eyes
      const eyL = rot(67, 61), eyR = rot(106.5, 61);
      if (blink) {
        for (let i = -7; i <= 7; i++) {
          px(Math.round(eyL[0] + i), Math.round(eyL[1]), W); px(Math.round(eyL[0] + i), Math.round(eyL[1] + 1), MK[4]);
          px(Math.round(eyR[0] + i), Math.round(eyR[1]), W); px(Math.round(eyR[0] + i), Math.round(eyR[1] + 1), MK[4]);
        }
      } else {
        for (const [ex, ey] of [eyL, eyR]) {
          ell(ex, ey, 8.8, 9.0, (x, y, u, v) => (v > 0.35 && Math.hypot(u, v) > 0.58) ? hex("#54455c") : EYE);
          ell(ex - 3.2, ey - 3.2, 2.5, 2.5, () => W);
          px(Math.round(ex - 0.5), Math.round(ey - 4.5), W);
          px(Math.round(ex + 3.5), Math.round(ey + 3.5), MK[5]);
        }
      }

      // Adorable squishy wrinkled snout roll & tiny pebbled button nose
      const sn = rot(87, 73);
      ell(sn[0], sn[1], 17.8, 10.6, sphere(sn[0], sn[1], 17.8, 10.6, MK), tilt);
      const ns = rot(87, 68);
      ell(ns[0], ns[1], 7.4, 4.8, (x, y, u, v) => (v > 0.25 && Math.abs(u) > 0.3 && Math.abs(u) < 0.72) ? INK : dp(MK, 0.35 - v * 0.25, x, y, 0.25), tilt);
      ell(ns[0] - 2.4, ns[1] - 1.6, 1.8, 1.1, () => W);

      // Plump smile crease
      const mC = rot(87, 78.5);
      for (let i = -8; i <= 8; i++) {
        const my = Math.round(mC[1] - Math.abs(i) * -0.15 + (i === 0 ? -1.5 : 0));
        px(Math.round(mC[0] + i), my, INK); px(Math.round(mC[0] + i), my + 1, INK);
      }
    }, INK_W, INK, 2);

    // 4. Cute peeking pink tongue
    const tp = rot(92, 82 + pant * 0.6);
    layer(() => {
      ell(tp[0], tp[1], 5.2, 5.2 + pant * 0.7, (x, y, u, v) => dp(TG, 0.72 - v * 0.24 - u * 0.16, x, y, 0.35));
      px(Math.round(tp[0] - 1), Math.round(tp[1] - 1), TG[4]);
    }, hex("#591829"), hex("#380b18"), 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_pug_dog_hi;
}
]);
