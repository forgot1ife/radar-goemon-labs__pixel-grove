window.pixelBatch("6891-mono",[
function(){
const amethyst_spell_wand_mono = (() => {
  // 紫水晶を冠した白木の魔法杖　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function fillCapsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0;
    const dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const ln = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5;
      const row = y * size;
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5;
        let u = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (u < 0) u = 0;
        else if (u > 1) u = 1;
        const qx = x0 + dx * u;
        const qy = y0 + dy * u;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (ln * Math.max(0.1, r));
          buf[row + x] = fn(x, y, u, side, d / r);
        }
      }
    }
  }

  function fillPoly(pts, fn) {
    let minX = 999;
    let maxX = -999;
    let minY = 999;
    let maxY = -999;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(size - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(size - 5, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX);
    const h = Math.max(1, maxY - minY);
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5;
        let inside = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0];
          const yi = pts[a][1];
          const xj = pts[c][0];
          const yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) buf[row + x] = fn(x, y, (px - minX) / w, (py - minY) / h);
      }
    }
  }

  function drawLine(p0, p1, r, v) {
    const steps = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 2));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const px = Math.round(p0[0] + (p1[0] - p0[0]) * f);
      const py = Math.round(p0[1] + (p1[1] - p0[1]) * f);
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r * r + 0.25) setPx(px + ox, py + oy, v);
        }
      }
    }
  }

  function drawStar(cx, cy, r) {
    const xi = Math.round(cx);
    const yi = Math.round(cy);
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const ax = dx < 0 ? -dx : dx;
        const ay = dy < 0 ? -dy : dy;
        if (
          (ax <= 1 && ay <= r + 1) ||
          (ay <= 1 && ax <= r + 1) ||
          ax + ay <= Math.max(2, r - 1)
        ) {
          setPx(xi + dx, yi + dy, 2);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      setPx(xi + d, yi, 1);
      setPx(xi, yi + d, 1);
    }
    if (r >= 3) {
      setPx(xi - 1, yi - 1, 1);
      setPx(xi + 1, yi - 1, 1);
      setPx(xi - 1, yi + 1, 1);
      setPx(xi + 1, yi + 1, 1);
    }
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  const starSpecs = [
    [117, 29, 0, 7, -10],
    [93, 30, 9, -10, -11],
    [125, 48, 18, 6, -12],
    [105, 25, 27, -4, -8]
  ];

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.5;
    const shinePos = ((t + 10) % 36) / 36;

    const x0 = 33;
    const y0 = 123 + bob;
    const x1 = 90;
    const y1 = 66 + bob;

    // 1. Twisted pale birch/ash white-wood wand shaft
    const segs = 32;
    for (let s = 0; s <= segs; s++) {
      const f = s / segs;
      const sx = x0 + (x1 - x0) * f + Math.sin(f * Math.PI * 2.5) * 2.0;
      const sy = y0 + (y1 - y0) * f - Math.sin(f * Math.PI * 2.5) * 2.0;
      const rad = 5.4 + (1 - f) * 0.8 + (f > 0.85 ? (f - 0.85) * 24 : 0) + (f < 0.08 ? 3.8 : 0);
      const nx = x0 + (x1 - x0) * (f + 0.04);
      const ny = y0 + (y1 - y0) * (f + 0.04);
      fillCapsule(sx, sy, nx, ny, rad, (x, y, _u, side, dr) => {
        if (dr > 0.82) return 2;
        const twist = Math.sin(f * 26.0 + side * 2.4);
        const bt = bayer[y & 3][x & 3];
        if (twist < -0.82) return 2;
        let dens = 1.0 + (side + 0.45) * 3.0 + (twist < -0.3 ? 1.8 : -1.2);
        if (side < -0.38 && twist > -0.35) dens = 0.0;
        return bt < dens ? 2 : 1;
      });
    }

    // Golden wire collar clasp wrapping neck below crystal cradle
    fillCapsule(84, 71 + bob, 91, 64 + bob, 8.0, (x, y, _u, side, dr) => {
      if (dr > 0.80) return 2;
      const bt = bayer[y & 3][x & 3];
      return bt < (side < -0.25 ? 0.5 : (side < 0.35 ? 4.8 : 10.2)) ? 2 : 1;
    });
    fillCapsule(79, 76 + bob, 85, 70 + bob, 7.0, (x, y, _u, side, dr) => {
      if (dr > 0.78) return 2;
      return bayer[y & 3][x & 3] < (side < -0.2 ? 0.6 : 7.8) ? 2 : 1;
    });

    // 2. Back pale-wood curved prong embracing left edge of crystal
    fillPoly([
      [84, 62 + bob], [86, 47 + bob], [96, 36 + bob], [93, 48 + bob], [93, 63 + bob]
    ], (x, y, _u, v) => {
      const bt = bayer[y & 3][x & 3];
      return bt < (v < 0.45 ? 1.2 : 5.2) ? 2 : 1;
    });

    // 3. Large faceted glowing amethyst crystal cluster
    // Flanking left crystal shard
    fillPoly([[95, 54 + bob], [83, 39 + bob], [94, 34 + bob], [101, 47 + bob]], (x, y, u) => {
      const bt = bayer[y & 3][x & 3];
      return bt < (u < 0.48 ? 3.4 : 9.2) ? 2 : 1;
    });
    // Flanking right crystal shard
    fillPoly([[105, 60 + bob], [122, 53 + bob], [118, 64 + bob], [103, 67 + bob]], (x, y, u) => {
      const bt = bayer[y & 3][x & 3];
      return bt < (u < 0.52 ? 7.8 : 12.2) ? 2 : 1;
    });

    // Main hero hexagonal pointed amethyst facets
    const tip = [122, 31 + bob];
    const topL = [96, 35 + bob];
    const midL = [90, 51 + bob];
    const bot = [99, 66 + bob];
    const botR = [116, 61 + bob];
    const midR = [124, 43 + bob];
    const ridge1 = [105, 45 + bob];
    const ridge2 = [113, 53 + bob];

    fillPoly([tip, topL, ridge1], (x, y) => (bayer[y & 3][x & 3] < 1.0 ? 2 : 1));
    fillPoly([topL, midL, bot, ridge1], (x, y) => {
      const bt = bayer[y & 3][x & 3];
      return bt < 3.6 + (((x + y) & 3) === 0 ? 1.4 : 0) ? 2 : 1;
    });
    fillPoly([tip, ridge1, ridge2, midR], (x, y) => {
      if (((x - y) % 4 + 4) % 4 === 0) return 2;
      return bayer[y & 3][x & 3] < 6.0 ? 2 : 1;
    });
    fillPoly([ridge1, bot, botR, ridge2], (x, y) => {
      if (((x - y) & 3) === 0 || ((x + y) % 6 + 6) % 6 === 0) return 2;
      return bayer[y & 3][x & 3] < 9.8 ? 2 : 1;
    });
    fillPoly([ridge2, botR, midR], (x, y) => (bayer[y & 3][x & 3] < 12.8 ? 2 : 1));

    drawLine(tip, ridge1, 1, 1);
    drawLine(topL, ridge1, 1, 2);
    drawLine(ridge1, ridge2, 1, 2);
    drawLine(ridge1, bot, 1, 2);
    drawLine(ridge2, midR, 1, 2);
    drawLine(ridge2, botR, 1, 2);

    if (shinePos > 0.14 && shinePos < 0.72) {
      const gf = (shinePos - 0.14) / 0.58;
      const gx = Math.round(97 + gf * 19);
      const gy = Math.round(52 - gf * 16 + bob);
      drawLine([gx - 2, gy + 2], [gx + 2, gy - 2], 1, 1);
      setPx(gx + 3, gy - 1, 1);
    }
    drawLine([113, 40 + bob], [117, 36 + bob], 1, 1);

    // 4. Front curved pale-wood claw prong cradling lower-right crystal base
    fillPoly([
      [93, 71 + bob], [108, 71 + bob], [118, 62 + bob], [112, 58 + bob], [103, 64 + bob], [93, 62 + bob]
    ], (x, y, u, v) => {
      const bt = bayer[y & 3][x & 3];
      return bt < (u > 0.62 || v < 0.35 ? 1.0 : 4.8) ? 2 : 1;
    });

    // Tiny faceted pommel jewel embedded at bottom-left handle end
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4) {
          setPx(29 + dx, Math.round(127 + bob) + dy, (dx + dy < 0 && Math.abs(dx) + Math.abs(dy) < 3) ? 1 : 2);
        }
      }
    }

    // 5. Crisp bold woodcut outer ink outline
    applyOutline(14, 18, 138, 142);

    // 6. Floating black-halo white magic stars drifting upward from crystal apex
    for (let i = 0; i < starSpecs.length; i++) {
      const [ox, oy, off, ddx, ddy] = starSpecs[i];
      const a = (t + off) % 36;
      if (a < 24) {
        const p = a / 24;
        const sx = ox + ddx * p;
        const sy = oy + ddy * p + Math.sin(p * Math.PI * 2) * 2.5;
        if (sx >= 10 && sx <= 144 && sy >= 10 && sy <= 144) {
          if (a >= 5 && a <= 12) drawStar(sx, sy, 5);
          else if (a >= 2 && a <= 17) drawStar(sx, sy, 3);
          else drawStar(sx, sy, 2);
        }
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return amethyst_spell_wand_mono;
},
function(){
const ripe_fig_cut_half_mono = (() => {
  // 深紅の果肉が美しい割れイチジク　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function figNorm(lx, ly, sx, sy) {
    const y = ly / sy;
    if (y < -1.0 || y > 1.0) return 2.0;
    const bulb = Math.sin(((y + 1.0) * 0.5) * Math.PI);
    const pear = 0.24 + 0.80 * Math.pow((y + 1.0) * 0.5, 0.72) * Math.pow(bulb, 0.45);
    const hw = Math.max(0.08, pear) * sx;
    return Math.abs(lx) / hw;
  }

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function drawStar(cx, cy, r) {
    const xi = Math.round(cx);
    const yi = Math.round(cy);
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const ax = dx < 0 ? -dx : dx;
        const ay = dy < 0 ? -dy : dy;
        if (
          (ax <= 1 && ay <= r + 1) ||
          (ay <= 1 && ax <= r + 1) ||
          ax + ay <= Math.max(2, r - 1)
        ) {
          setPx(xi + dx, yi + dy, 2);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      setPx(xi + d, yi, 1);
      setPx(xi, yi + d, 1);
    }
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  // Pre-bake whole purple fig (static foreground-behind-left layer)
  const figLayer = new Uint8Array(size * size);
  {
    const wcx = 56;
    const wcy = 84;
    const wca = Math.cos(0.32);
    const wsa = Math.sin(0.32);
    for (let y = 32; y <= 134; y++) {
      const row = y * size;
      for (let x = 14; x <= 96; x++) {
        const dx = x + 0.5 - wcx;
        const dy = y + 0.5 - wcy;
        const lx = dx * wca + dy * wsa;
        const ly = -dx * wsa + dy * wca;
        const d = figNorm(lx, ly, 33.5, 44.0);
        if (d > 1.0) continue;
        if (d > 0.93) {
          figLayer[row + x] = 2;
          continue;
        }
        const v = (ly + 44) / 88;
        const rib = Math.sin((lx / 30) * 9.5);
        const bt = bayer[y & 3][x & 3];
        // Velvet dark-purple ribbed botanical fig engraving (balanced mid-tone so leaf & pith pop)
        let dens = 6.2 + (lx / 33) * 4.4 + (v - 0.35) * 3.8 + rib * 1.9;
        if (lx < -6 && ly < -2 && d < 0.85 && Math.hypot(lx + 15, ly + 10) < 10.5) {
          dens = 0.0; // crisp glossy cheek highlight
        } else if (v < 0.16 && lx < 6) {
          dens -= 3.2; // paler stem neck
        }
        if (rib > 0.68 && v > 0.25) dens += 2.2;
        figLayer[row + x] = bt < dens ? 2 : 1;
      }
    }
    // Woody stem anchored on whole fig apex
    for (let i = 0; i < 13; i++) {
      const sx = 43 - (i >> 2);
      const sy = 50 - i;
      figLayer[sy * size + sx] = 2;
      figLayer[sy * size + sx + 1] = 1;
      figLayer[sy * size + sx + 2] = 2;
      figLayer[sy * size + sx + 3] = 2;
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const leafSway = Math.sin(ph) * 0.14;
    const glint = (t + 6) % 36;

    // 1. Gently swaying wide 3-lobed botanical fig leaf behind upper-right
    const lpx = 68;
    const lpy = 52;
    const ca = Math.cos(-0.42 + leafSway);
    const sa = Math.sin(-0.42 + leafSway);
    for (let y = 10; y <= 104; y++) {
      const row = y * size;
      for (let x = 48; x <= 146; x++) {
        const dx = x + 0.5 - lpx;
        const dy = y + 0.5 - lpy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (lx < -4 || lx > 66) continue;
        const u = lx / 66;
        const lobe = Math.sin(u * Math.PI) * 29.0 * (0.72 + 0.36 * Math.abs(Math.sin(u * Math.PI * 2.5)));
        if (Math.abs(ly) > lobe) continue;
        const veinMain = Math.abs(ly) < 1.8;
        const veinSide = Math.abs(Math.abs(ly) - (lx - 8) * 0.54) < 1.5 && lx > 10 && lx < 52;
        const edge = Math.abs(ly) > lobe - 2.2;
        if (edge) {
          buf[row + x] = 2;
        } else if (veinMain || veinSide) {
          buf[row + x] = 1;
        } else {
          // Airy botanical parallel hatching across leaf blade
          const bt = bayer[y & 3][x & 3];
          let dens = 2.6 + (ly / 28) * 3.0 + u * 2.0;
          if (((Math.round(lx + Math.abs(ly) * 0.6)) & 3) === 0) dens += 2.2;
          buf[row + x] = bt < dens ? 2 : 1;
        }
      }
    }

    // 2. Blit pre-baked whole ripe purple fig
    for (let i = 0; i < figLayer.length; i++) {
      if (figLayer[i]) buf[i] = figLayer[i];
    }

    // 3. Hero foreground cut-half ripe fig showing vivid deep-crimson ruby pulp!
    const fcx = 94;
    const fcy = 91;
    const fca = Math.cos(-0.20);
    const fsa = Math.sin(-0.20);
    for (let y = 34; y <= 142; y++) {
      const row = y * size;
      for (let x = 48; x <= 142; x++) {
        const dx = x + 0.5 - fcx;
        const dy = y + 0.5 - fcy;
        const lx = dx * fca + dy * fsa;
        const ly = -dx * fsa + dy * fca;
        const d = figNorm(lx, ly, 38.5, 45.5);
        if (d > 1.0) continue;

        const bt = bayer[y & 3][x & 3];
        if (d > 0.87) {
          // Thick dark velvety outer peel rim
          const dens = lx < 0 && ly < 8 ? 8.2 : (lx < 8 ? 10.6 : 13.5);
          buf[row + x] = d > 0.96 ? 2 : (bt < dens ? 2 : 1);
        } else if (d > 0.69) {
          // Crisp creamy-white tender inner pith ring framing the ruby flesh!
          const border = d > 0.85 || d < 0.715;
          if (border) buf[row + x] = 2;
          else buf[row + x] = (lx > 8 && ly > 12 && bt < 2.4) ? 2 : 1;
        } else {
          // Juicy radiating ruby pulp with crisp white teardrop fig seeds!
          const cdx = lx / 23.0;
          const cdy = (ly - 6.0) / 27.0;
          const cr = Math.hypot(cdx, cdy);
          const ang = Math.atan2(cdy, cdx);

          if (cr < 0.14) {
            buf[row + x] = 2; // tiny dark central nectar pocket
          } else {
            // Sweeping glossy wet sheen highlight
            const sweep = (x + y) - (glint * 4.8 + 94);
            if (Math.abs(sweep) < 4.5 && d < 0.65 && cr > 0.22 && lx < 9) {
              buf[row + x] = 1;
              continue;
            }
            // Radiating crisp white fig seeds nestled inside ruby flesh
            const sAng = Math.abs(Math.sin(ang * 9.5));
            const sRad = Math.abs(Math.sin(cr * 10.5 + ang * 1.8));
            if (sAng > 0.84 && sRad > 0.70 && cr > 0.22 && cr < 0.88) {
              buf[row + x] = 1;
              continue;
            }
            // Balanced radial engraved woodcut pulp lines (never crushes to solid black)
            const strand = Math.sin(ang * 14.0);
            let dens = 6.0 + cr * 3.4 + cdy * 1.4;
            if (strand < -0.58) dens += 3.8;
            else if (strand > 0.62) dens -= 3.2;
            buf[row + x] = bt < dens ? 2 : 1;
          }
        }
      }
    }

    // Woody stem anchored on cut fig apex
    for (let i = 0; i < 13; i++) {
      const sx = 84 + (i >> 2);
      const sy = 50 - i;
      setPx(sx, sy, 2);
      setPx(sx + 1, sy, 1);
      setPx(sx + 2, sy, 1);
      setPx(sx + 3, sy, 2);
    }

    // Crisp bold woodcut outline
    applyOutline(10, 8, 148, 146);

    // Glossy specular sparkle droplets
    if (glint >= 4 && glint <= 12) {
      drawStar(78, 82, glint >= 6 && glint <= 9 ? 5 : 3);
    }
    if (t >= 20 && t <= 27) {
      drawStar(41, 61, 3);
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ripe_fig_cut_half_mono;
},
function(){
const forged_pruning_shears_mono = (() => {
  // 赤い柄の頑丈な園芸剪定ばさみ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rotPts(pts, cx, cy, ang) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    return pts.map(([x, y]) => [cx + x * ca - y * sa, cy + x * sa + y * ca]);
  }

  function rotPt(x, y, cx, cy, ang) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    return [cx + x * ca - y * sa, cy + x * sa + y * ca];
  }

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function drawLine(x0, y0, x1, y1, r, v) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const px = Math.round(x0 + (x1 - x0) * f);
      const py = Math.round(y0 + (y1 - y0) * f);
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r * r + 0.3) setPx(px + ox, py + oy, v);
        }
      }
    }
  }

  function fillDisc(cx, cy, r, fn) {
    const x0 = Math.max(4, Math.floor(cx - r - 1));
    const x1 = Math.min(size - 5, Math.ceil(cx + r + 1));
    const y0 = Math.max(4, Math.floor(cy - r - 1));
    const y1 = Math.min(size - 5, Math.ceil(cy + r + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y + 0.5 - cy) / r;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / r;
        if (u * u + v * v <= 1) buf[row + x] = fn(x, y, u, v);
      }
    }
  }

  function fillPoly(pts, fn) {
    let minX = 999;
    let maxX = -999;
    let minY = 999;
    let maxY = -999;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(size - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(size - 5, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX);
    const h = Math.max(1, maxY - minY);
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5;
        let inside = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0];
          const yi = pts[a][1];
          const xj = pts[c][0];
          const yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) buf[row + x] = fn(x, y, (px - minX) / w, (py - minY) / h);
      }
    }
  }

  function strokePoly(pts, r, v) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      drawLine(pts[j][0], pts[j][1], pts[i][0], pts[i][1], r, v);
    }
  }

  function drawStar(cx, cy, r) {
    const xi = Math.round(cx);
    const yi = Math.round(cy);
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const ax = dx < 0 ? -dx : dx;
        const ay = dy < 0 ? -dy : dy;
        if (
          (ax <= 1 && ay <= r + 1) ||
          (ay <= 1 && ax <= r + 1) ||
          ax + ay <= Math.max(2, r - 1)
        ) {
          setPx(xi + dx, yi + dy, 2);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      setPx(xi + d, yi, 1);
      setPx(xi, yi + d, 1);
    }
    if (r >= 4) {
      setPx(xi - 1, yi - 1, 1);
      setPx(xi + 1, yi - 1, 1);
      setPx(xi - 1, yi + 1, 1);
      setPx(xi + 1, yi + 1, 1);
    }
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    let open = 0.28;
    let snipFlash = false;
    let glintSweep = -1;

    if (t <= 4) open = 0.28 - (t / 4) * 0.22;
    else if (t === 5) { open = 0.0; snipFlash = true; }
    else if (t <= 10) open = ((t - 5) / 5) * 0.30;
    else if (t <= 14) open = 0.30 - ((t - 10) / 4) * 0.30;
    else if (t === 15) { open = 0.0; snipFlash = true; }
    else if (t <= 22) { open = ((t - 15) / 7) * 0.28; glintSweep = (t - 15) / 7; }
    else if (t <= 30) open = 0.28;
    else open = 0.28 + Math.sin(((t - 30) / 6) * Math.PI) * 0.04;

    const px = 80;
    const py = 76;
    const baseAng = -Math.PI * 0.26;
    const angA = baseAng - open * 0.85;
    const angB = baseAng + open * 0.85;

    // 1. Coiled steel volute spring flexing between handles
    const sA = rotPt(-27, 8, px, py, angA);
    const sB = rotPt(-27, -8, px, py, angB);
    const coils = 5;
    const sdx = sB[0] - sA[0];
    const sdy = sB[1] - sA[1];
    const sln = Math.max(1, Math.hypot(sdx, sdy));
    const nx = sdy / sln;
    const ny = -sdx / sln;
    for (let i = 0; i < coils; i++) {
      const f = i / (coils - 1);
      const sx = sA[0] + sdx * f;
      const sy = sA[1] + sdy * f;
      const off = i % 2 === 0 ? 5.2 : -5.2;
      drawLine(sx - nx * off, sy - ny * off, sx + nx * off, sy + ny * off, 2, 2);
      drawLine(sx - nx * (off * 0.85), sy - ny * (off * 0.85), sx + nx * (off * 0.85), sy + ny * (off * 0.85), 1, 1);
    }

    // 2. Lower curved anvil hook counter-blade (shaded engraved steel)
    const hookBlade = rotPts([
      [-9, 2.8], [16, 5.5], [36, 9.2], [50, 4.0], [45, -2.6], [31, -4.8], [11, -3.2], [-9, -3.2]
    ], px, py, angB);
    fillPoly(hookBlade, (x, y, u, v) => {
      const bt = bayer[y & 3][x & 3];
      let dens = 6.2 + v * 3.2 - u * 1.8;
      if (((x - y) & 3) === 0) dens += 2.0;
      return bt < dens ? 2 : 1;
    });
    strokePoly(hookBlade, 1, 2);

    // Lower forged dark-red grip handle
    const handleB = rotPts([
      [-7, -4.4], [-31, -13], [-54, -23.5], [-63, -18.5], [-58, -7.8], [-33, 0], [-7, 5.6]
    ], px, py, angB);
    fillPoly(handleB, (x, y, _u, v) => {
      const bt = bayer[y & 3][x & 3];
      if (v < 0.30) return bt < 1.2 ? 2 : 1; // crisp sunlit grip ridge
      let dens = 5.6 + v * 4.4;
      if (((x + y) & 3) === 0) dens += 2.2;
      return bt < dens ? 2 : 1;
    });
    strokePoly(handleB, 1, 2);

    // 3. Upper wide sharp bypass slicing blade (bright steel + gleaming bevel edge!)
    const sharpBlade = rotPts([
      [-9, -5.6], [11, -13.2], [33, -14.5], [56, -4.8], [45, 3.6], [22, 5.4], [0, 4.4], [-9, 2.8]
    ], px, py, angA);
    fillPoly(sharpBlade, (x, y, u, v) => {
      if (glintSweep >= 0) {
        const gTarget = 74 + glintSweep * 62;
        if (Math.abs((x - y * 0.4) - (gTarget - 31)) < 4.4) return 1;
      }
      if (v > 0.68) return 1; // bright razor cutting bevel
      const bt = bayer[y & 3][x & 3];
      let dens = 2.6 + (1 - v) * 3.0 + (u < 0.3 ? 1.8 : 0.0);
      if (v > 0.48 && v <= 0.68) dens = 8.0; // crisp bevel grind shadow line
      return bt < dens ? 2 : 1;
    });
    strokePoly(sharpBlade, 1, 2);

    // Upper red handle
    const handleA = rotPts([
      [-7, -5.5], [-31, 2.2], [-56, 13], [-62, 22], [-51, 25.5], [-27, 15], [-7, 6.6]
    ], px, py, angA);
    fillPoly(handleA, (x, y, _u, v) => {
      const bt = bayer[y & 3][x & 3];
      if (v < 0.30) return bt < 1.0 ? 2 : 1;
      let dens = 5.4 + v * 4.6;
      if (((x + y) & 3) === 0) dens += 2.2;
      return bt < dens ? 2 : 1;
    });
    strokePoly(handleA, 1, 2);

    // Handle bolster collar guards & brass locking latch
    const cA = rotPt(-13, 4.0, px, py, angA);
    const cB = rotPt(-13, -4.0, px, py, angB);
    fillDisc(cA[0], cA[1], 5.6, (x, y, u, v) => (Math.hypot(u, v) > 0.72 ? 2 : (bayer[y & 3][x & 3] < 4.2 ? 2 : 1)));
    fillDisc(cB[0], cB[1], 5.6, (x, y, u, v) => (Math.hypot(u, v) > 0.72 ? 2 : (bayer[y & 3][x & 3] < 8.5 ? 2 : 1)));
    const lPt = rotPt(-18, -1.2, px, py, baseAng);
    fillDisc(lPt[0], lPt[1], 4.2, (_x, _y, u, v) => (Math.hypot(u, v) > 0.65 || Math.hypot(u, v) < 0.3 ? 2 : 1));

    // 4. Proud central forged brass pivot bolt & nut
    fillDisc(px, py, 9.6, (x, y, u, v) => {
      const d2 = u * u + v * v;
      if (d2 > 0.76) return 2;
      if (d2 < 0.17) return 2;
      return bayer[y & 3][x & 3] < (3.0 + u * 5.2 + v * 5.0) ? 2 : 1;
    });
    setPx(px - 3, py - 3, 1);
    setPx(px - 2, py - 3, 1);

    // 5. Crisp bold woodcut outer ink outline
    applyOutline(10, 12, 146, 144);

    // 6. Sharp white cut-spark cross flash at blade tips
    const tipPt = rotPt(53, -4.0, px, py, baseAng);
    if (snipFlash) drawStar(tipPt[0], tipPt[1], 9);
    else if (glintSweep > 0.65) drawStar(tipPt[0] - 2, tipPt[1] - 2, 5);
    else if (t <= 1 || t === 25) drawStar(tipPt[0], tipPt[1], 3);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return forged_pruning_shears_mono;
},
function(){
const moss_stone_turtle_imp_mono = (() => {
  // 背中に苔山を乗せた小岩亀魔物　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function fillRect(x0, y0, w, h, v) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setPx(x, y, v);
    }
  }

  function fillEll(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y + 0.5 - cy) / ry;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx;
        if (u * u + v * v <= 1) buf[row + x] = fn(x, y, u, v);
      }
    }
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  const mossBlobs = [
    [-21, -21, 18.5, 13.5],
    [0, -30, 24.5, 16.0],
    [21, -19, 17.5, 12.0],
    [-9, -17, 15.0, 10.5],
    [11, -15, 14.2, 10.2]
  ];

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const stepA = Math.sin(ph);
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 3.0);
    const sway = Math.sin(ph - 0.8) * 6.5;
    const blink = t === 24 || t === 25;

    const cx = 71;
    const cy = 97 - bob;
    const bf1 = Math.round(stepA * 5.2);
    const bf2 = Math.round(-stepA * 5.2);

    // 1. Back stubby feet
    fillEll(cx - 26 - bf1, cy + 23 - Math.max(0, -stepA) * 2.5, 10.2, 9.0, (x, y, u, v) => (
      u * u + v * v > 0.72 ? 2 : (bayer[y & 3][x & 3] < 11.5 ? 2 : 1)
    ));
    fillEll(cx + 22 - bf2, cy + 23 - Math.max(0, stepA) * 2.5, 10.2, 9.0, (x, y, u, v) => (
      u * u + v * v > 0.72 ? 2 : (bayer[y & 3][x & 3] < 11.5 ? 2 : 1)
    ));

    // 2. Pointed rocky tail peeking left
    fillEll(cx - 46, cy + 15, 9.5, 5.4, (x, y, u, v) => (
      u * u + v * v > 0.65 ? 2 : (v < 0 ? 1 : (bayer[y & 3][x & 3] < 9.5 ? 2 : 1))
    ));

    // 3. Cute turtle head facing RIGHT with blinking warm eye
    const hx = cx + 48;
    const hy = cy + 6 + Math.round(Math.sin(ph * 2 + 0.5) * 1.5);
    fillEll(cx + 30, hy + 4, 12.0, 9.2, (x, y) => (bayer[y & 3][x & 3] < 8.5 ? 2 : 1));
    fillEll(hx, hy, 18.2, 15.0, (x, y, u, v) => {
      if (u * u + v * v > 0.80) return 2;
      const bt = bayer[y & 3][x & 3];
      const dens = 2.6 + u * 4.5 + v * 4.8;
      if (hash2(x >> 1, y >> 1) > 0.90 && u > -0.3) return 2;
      return bt < dens ? 2 : 1;
    });
    // Gentle smiling mouth line
    for (let dx = 4; dx <= 12; dx++) {
      setPx(hx + dx, hy + 7 - (dx > 10 ? 1 : 0), 2);
      setPx(hx + dx, hy + 8 - (dx > 10 ? 1 : 0), 2);
    }
    if (blink) {
      fillRect(hx + 2, hy - 3, 9, 3, 2);
    } else {
      fillEll(hx + 6, hy - 3, 5.0, 5.5, () => 2);
      setPx(hx + 4, hy - 6, 1);
      setPx(hx + 5, hy - 6, 1);
      setPx(hx + 4, hy - 5, 1);
      setPx(hx + 8, hy - 1, 1);
    }

    // 4. Rounded carved cobblestone carapace dome
    for (let y = cy - 37; y <= cy + 20; y++) {
      const row = y * size;
      for (let x = cx - 44; x <= cx + 42; x++) {
        const dx = (x - cx) / 42.5;
        const dy = (y - (cy + 4)) / 39.0;
        const r2 = dx * dx + dy * dy;
        if (dy > 0.42 || r2 > 1.0) continue;
        const cellA = Math.abs(Math.sin(dx * 5.2 + Math.floor((dy + 1) * 2.8) * 1.1));
        const cellB = Math.abs(Math.sin(dy * 5.4));
        const crack = (cellA < 0.08 || cellB < 0.09) && dy < 0.25 && dy > -0.7;
        const bt = bayer[y & 3][x & 3];
        if (r2 > 0.90 || crack || dy > 0.28) {
          buf[row + x] = 2;
        } else {
          let dens = 4.2 + dx * 4.5 + dy * 4.8;
          if (hash2(x, y) > 0.87) dens += 3.5;
          buf[row + x] = bt < dens ? 2 : 1;
        }
      }
    }
    // Thick chunky stone skirt rim lip
    fillRect(cx - 43, cy + 14, 86, 8, 2);
    fillRect(cx - 40, cy + 15, 80, 2, 1);
    fillRect(cx - 41, cy + 17, 82, 3, 2);
    for (let x = cx - 39; x < cx + 39; x += 2) setPx(x, cy + 18, 1);

    // 5. Lush bumpy moss mountain cap with stippled botanical tufts
    for (let m = 0; m < mossBlobs.length; m++) {
      const [ox, oy, rx, ry] = mossBlobs[m];
      fillEll(cx + ox, cy + oy, rx, ry, (x, y, u, v) => {
        const d2 = u * u + v * v;
        if (d2 > 0.78) return 2;
        const bt = bayer[y & 3][x & 3];
        // Curly engraved stippled moss crown texture
        const tuft = hash2(x >> 1, y >> 1) > 0.62 && (((x + y) & 1) === 0);
        let dens = 5.6 + u * 4.5 + v * 5.4;
        if (tuft) dens += 3.6;
        if (v < -0.35 && u < 0.2) dens -= 3.8;
        return bt < dens ? 2 : 1;
      });
    }
    // Tiny hanging moss drips clinging down stone shell rim
    fillRect(cx - 29, cy - 11, 5, 9, 2);
    setPx(cx - 27, cy - 10, 1);
    setPx(cx - 27, cy - 7, 1);
    fillRect(cx + 24, cy - 9, 5, 7, 2);
    setPx(cx + 26, cy - 8, 1);

    // 6. Slender swaying stem & single 5-petal white flower atop moss peak!
    const sx0 = cx;
    const sy0 = cy - 41;
    const fx = cx + sway;
    const fy = cy - 64;
    for (let s = 0; s <= 24; s++) {
      const f = s / 24;
      const bx = Math.round(sx0 + (fx - sx0) * f * f);
      const by = Math.round(sy0 + (fy - sy0) * f);
      setPx(bx - 1, by, 2);
      setPx(bx, by, 1);
      setPx(bx + 1, by, 1);
      setPx(bx + 2, by, 2);
    }
    // Small stem leaf sprouting halfway up
    fillEll(sx0 - 7 + sway * 0.3, sy0 - 11, 7.2, 3.6, (_x, _y, u, v) => (
      u * u + v * v > 0.56 ? 2 : (Math.abs(v) < 0.2 ? 1 : 2)
    ));
    // Crisp 5-petal pure paper-white flower
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI * 0.5 + sway * 0.08;
      const px = fx + Math.cos(a) * 8.2;
      const py = fy + Math.sin(a) * 7.8;
      fillEll(px, py, 6.2, 6.2, (_x, _y, u, v) => (u * u + v * v > 0.62 ? 2 : 1));
    }
    fillEll(fx, fy, 4.4, 4.4, (x, y, u, v) => (u * u + v * v > 0.55 ? 2 : ((x + y) & 1 ? 2 : 1)));

    // 7. Foreground stubby waddling feet with tiny pale stone toenails
    fillEll(cx - 20 + bf1, cy + 25 - Math.max(0, stepA) * 3.0, 11.8, 9.8, (x, y, u, v) => {
      if (u * u + v * v > 0.74) return 2;
      return bayer[y & 3][x & 3] < (3.4 + v * 5.2 + u * 2.8) ? 2 : 1;
    });
    fillEll(cx + 20 + bf2, cy + 25 - Math.max(0, -stepA) * 3.0, 11.8, 9.8, (x, y, u, v) => {
      if (u * u + v * v > 0.74) return 2;
      return bayer[y & 3][x & 3] < (3.4 + v * 5.2 + u * 2.8) ? 2 : 1;
    });
    fillRect(cx - 14 + bf1, cy + 28, 4, 4, 1);
    fillRect(cx + 25 + bf2, cy + 28, 4, 4, 1);

    // Bold woodcut outer outline
    applyOutline(14, 10, 146, 144);

    // Subtle floating pollen speck beside flower
    const pa = t % 18;
    if (pa < 12) {
      const ppy = Math.round(fy - 7 - pa * 0.8);
      const ppx = Math.round(fx + 14 + Math.sin(pa * 0.5) * 4.5);
      if (ppy >= 10 && ppx <= 142) {
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (Math.abs(ox) + Math.abs(oy) <= 2) setPx(ppx + ox, ppy + oy, ox === 0 && oy === 0 ? 1 : 2);
          }
        }
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return moss_stone_turtle_imp_mono;
},
function(){
const bookshop_owl_keeper_mono = (() => {
  // 丸眼鏡で本を抱える古書店主　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function fillRect(x0, y0, w, h, v) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setPx(x, y, v);
    }
  }

  function fillEll(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y + 0.5 - cy) / ry;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx;
        if (u * u + v * v <= 1) buf[row + x] = fn(x, y, u, v);
      }
    }
  }

  function fillPoly(pts, fn) {
    let minX = 999;
    let maxX = -999;
    let minY = 999;
    let maxY = -999;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(size - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(size - 5, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX);
    const h = Math.max(1, maxY - minY);
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5;
        let inside = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0];
          const yi = pts[a][1];
          const xj = pts[c][0];
          const yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) buf[row + x] = fn(x, y, (px - minX) / w, (py - minY) / h);
      }
    }
  }

  function strokeRing(gx, gy, r) {
    for (let a = 0; a < 48; a++) {
      const th = (a / 48) * Math.PI * 2;
      const rx = Math.round(gx + Math.cos(th) * r);
      const ry = Math.round(gy + Math.sin(th) * r);
      setPx(rx, ry, 2);
      setPx(rx + 1, ry, 2);
      setPx(rx, ry + 1, 2);
    }
  }

  function drawStar(cx, cy, r) {
    const xi = Math.round(cx);
    const yi = Math.round(cy);
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const ax = dx < 0 ? -dx : dx;
        const ay = dy < 0 ? -dy : dy;
        if (
          (ax <= 1 && ay <= r + 1) ||
          (ay <= 1 && ax <= r + 1) ||
          ax + ay <= Math.max(2, r - 1)
        ) {
          setPx(xi + dx, yi + dy, 2);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      setPx(xi + d, yi, 1);
      setPx(xi, yi + d, 1);
    }
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  const motes = [
    [-22, 0],
    [-4, 9],
    [15, 18],
    [28, 27],
    [-31, 14],
    [6, 5]
  ];

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const breath = Math.round(Math.sin(ph) * 1.8);
    const openAmt = 0.62 + 0.38 * Math.cos(ph);
    const blink = t === 18 || t === 19;

    const cx = 78;

    // 1. Dark trousers base silhouette at bottom
    for (let y = 116; y <= 138; y++) {
      for (let x = cx - 26; x <= cx + 26; x++) {
        const edge = y === 138 || x === cx - 26 || x === cx + 26 || (y >= 121 && Math.abs(x - cx) <= 2);
        setPx(x, y, edge ? 2 : (bayer[y & 3][x & 3] < (Math.abs(x - cx) > 16 ? 13.5 : 10.5) ? 2 : 1));
      }
    }

    // 2. Crisp bright paper-white shirt sleeves flanking torso
    fillEll(cx - 33, 91 + breath, 12.2, 23.0, (x, y, u, v) => (
      u * u + v * v > 0.78 ? 2 : (bayer[y & 3][x & 3] < (u > 0.1 ? 3.8 : 0.8) ? 2 : 1)
    ));
    fillEll(cx + 33, 91 + breath, 12.2, 23.0, (x, y, u, v) => (
      u * u + v * v > 0.78 ? 2 : (bayer[y & 3][x & 3] < (u > -0.2 ? 5.2 : 1.8) ? 2 : 1)
    ));

    // 3. Textured herringbone tweed vest torso!
    const vTop = 70 + breath;
    const vBot = 121;
    for (let y = vTop; y < vBot; y++) {
      const v = (y - vTop) / (vBot - vTop);
      const hw = Math.round(28 + (v < 0.3 ? v * 11 : 3.2));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const distC = Math.abs(x - cx);
        if (y < vTop + 21 && distC < (vTop + 21 - y) * 0.62) {
          // Bright cream shirt V-neck collar opening
          setPx(x, y, (distC < 2 && y > vTop + 6) ? 2 : 1);
          continue;
        }
        const herr = (((x + y) & 3) === 0) || ((((x - y) % 6 + 6) % 6 === 0) && ((y & 1) === 0));
        const edge = x === cx - hw || x === cx + hw || y === vBot - 1;
        if (edge) setPx(x, y, 2);
        else {
          const bt = bayer[y & 3][x & 3];
          let dens = 6.2 + ((x - cx) / hw) * 2.4 + (herr ? 3.8 : -2.0);
          setPx(x, y, bt < dens ? 2 : 1);
        }
      }
    }

    // Crisp shirt collar points + dark hatched bowtie
    fillPoly([[cx - 15, vTop], [cx - 2, vTop + 7], [cx - 8, vTop + 11]], () => 1);
    fillPoly([[cx + 15, vTop], [cx + 2, vTop + 7], [cx + 8, vTop + 11]], (x, y) => (bayer[y & 3][x & 3] < 2.5 ? 2 : 1));
    fillRect(cx - 8, vTop + 6, 16, 6, 2);
    fillRect(cx - 6, vTop + 7, 4, 3, 1);
    setPx(cx, vTop + 8, 1);
    fillRect(cx + 2, vTop + 8, 4, 2, 1);

    // Vest buttons & curved pocket watch chain
    for (let k = 0; k < 2; k++) {
      fillEll(cx, vTop + 20 + k * 7, 2.2, 2.2, () => 1);
      setPx(cx + 2, vTop + 21 + k * 7, 2);
    }
    for (let i = 0; i <= 14; i++) {
      setPx(cx + 4 + i, vTop + 32 + Math.round(Math.sin((i / 14) * Math.PI) * 4.5), 1);
      setPx(cx + 4 + i, vTop + 33 + Math.round(Math.sin((i / 14) * Math.PI) * 4.5), 2);
    }

    // 4. Kindly smiling head & swept vintage hair
    const hy = 44 + breath;
    fillRect(cx - 7, hy + 16, 14, 12, 2);
    fillRect(cx - 5, hy + 17, 10, 9, 1);
    // Hair volume back
    fillEll(cx, hy - 4, 25.0, 23.0, (x, y, u, v) => {
      const strand = Math.sin(u * 14 + v * 4) > 0.35;
      return bayer[y & 3][x & 3] < (9.2 + u * 3.0 + (strand ? 3.8 : -1.5)) ? 2 : 1;
    });
    // Ears
    fillEll(cx - 23, hy + 2, 5.0, 6.5, (_x, _y, u, v) => (u * u + v * v > 0.55 ? 2 : 1));
    fillEll(cx + 23, hy + 2, 5.0, 6.5, (x, y, u, v) => (u * u + v * v > 0.55 ? 2 : (bayer[y & 3][x & 3] < 4.8 ? 2 : 1)));
    // Oval kindly face (clean bright woodcut portrait face!)
    fillEll(cx, hy + 2, 21.0, 21.0, (x, y, u, v) => {
      if (u * u + v * v > 0.85) return 2;
      const bt = bayer[y & 3][x & 3];
      const dens = Math.max(0, (u * 0.4 + v * 0.5) * 3.6);
      return bt < dens ? 2 : 1;
    });
    // Soft swept hair fringe & sideburns
    fillEll(cx - 9, hy - 16, 15.8, 7.6, (x, y, u) => (
      bayer[y & 3][x & 3] < (6.2 + ((x + y) % 3 === 0 ? 4.0 : 0.0) + u * 2.0) ? 2 : 1
    ));
    fillEll(cx + 11, hy - 15, 12.2, 6.6, (x, y) => (
      bayer[y & 3][x & 3] < (9.2 + ((x - y) % 3 === 0 ? 3.6 : 0.0)) ? 2 : 1
    ));
    fillRect(cx - 20, hy - 7, 5, 9, 2);
    fillRect(cx + 17, hy - 7, 5, 9, 2);

    // Gentle brows, nose, warm smile
    fillRect(cx - 13, hy - 7, 9, 2, 2);
    fillRect(cx + 6, hy - 7, 9, 2, 2);
    setPx(cx, hy + 5, 2);
    setPx(cx + 1, hy + 6, 2);
    for (let dx = -5; dx <= 5; dx++) {
      setPx(cx + dx, hy + 13 + (Math.abs(dx) <= 3 ? 1 : 0), 2);
      setPx(cx + dx, hy + 14 + (Math.abs(dx) <= 3 ? 1 : 0), 2);
    }

    // Eyes (gentle blink once per loop)
    if (blink) {
      fillRect(cx - 11, hy + 1, 7, 2, 2);
      fillRect(cx + 6, hy + 1, 7, 2, 2);
    } else {
      fillRect(cx - 11, hy, 5, 5, 2);
      setPx(cx - 10, hy + 1, 1);
      fillRect(cx + 7, hy, 5, 5, 2);
      setPx(cx + 8, hy + 1, 1);
    }

    // Iconic large round spectacles with lens glint
    strokeRing(cx - 9, hy + 2, 8.0);
    strokeRing(cx + 9, hy + 2, 8.0);
    fillRect(cx - 2, hy + 1, 5, 2, 2);
    setPx(cx - 12, hy - 2, 1);
    setPx(cx - 13, hy - 1, 1);
    if (t % 18 < 6) {
      setPx(cx + 6, hy - 2, 1);
      setPx(cx + 5, hy - 1, 1);
    }

    // 5. Thick hardcover book opening smoothly in keeper's hands
    const spread = 18 + Math.round(openAmt * 24);
    const bkY = 102 + breath;
    const tilt = Math.round(openAmt * 5.5);

    // Left dark embossed leather cover & bright paper pages
    fillPoly([
      [cx - spread - 5, bkY - 7 - tilt], [cx, bkY + 2], [cx, bkY + 26], [cx - spread - 5, bkY + 17 - tilt]
    ], (x, y, _u, v) => (v < 0.14 || v > 0.86 ? 2 : (bayer[y & 3][x & 3] < 10.6 ? 2 : 1)));
    fillPoly([
      [cx - spread, bkY - 11 - tilt], [cx, bkY - 2], [cx, bkY + 15], [cx - spread, bkY + 6 - tilt]
    ], (x, y, u, v) => (v > 0.78 || u > 0.84 ? (bayer[y & 3][x & 3] < 4.5 ? 2 : 1) : 1));

    // Right leather cover & bright pages
    fillPoly([
      [cx, bkY + 2], [cx + spread + 5, bkY - 7 - tilt], [cx + spread + 5, bkY + 17 - tilt], [cx, bkY + 26]
    ], (x, y, _u, v) => (v < 0.14 || v > 0.86 ? 2 : (bayer[y & 3][x & 3] < 12.2 ? 2 : 1)));
    fillPoly([
      [cx, bkY - 2], [cx + spread, bkY - 11 - tilt], [cx + spread, bkY + 6 - tilt], [cx, bkY + 15]
    ], (x, y, u, v) => (v > 0.78 || u < 0.16 ? (bayer[y & 3][x & 3] < 5.5 ? 2 : 1) : 1));

    // Center spine clasp & delicate ink text lines on open white pages
    fillRect(cx - 2, bkY - 1, 4, 16, 2);
    fillRect(cx - 2, bkY + 15, 4, 10, 2);
    fillRect(cx - 1, bkY + 16, 2, 7, 1);
    for (let ln = 0; ln < 3; ln++) {
      const ly = bkY - 3 + ln * 4 - Math.round(tilt * 0.4);
      fillRect(cx - spread + 6, ly, Math.max(4, spread - 11), 1, 2);
      fillRect(cx + 5, ly, Math.max(4, spread - 11), 1, 2);
    }

    // Cradling hands gripping book edges
    fillEll(cx - spread - 3, bkY + 5, 6.8, 7.2, (_x, _y, u, v) => (u * u + v * v > 0.65 ? 2 : 1));
    fillEll(cx + spread + 3, bkY + 5, 6.8, 7.2, (x, y, u, v) => (u * u + v * v > 0.65 ? 2 : (bayer[y & 3][x & 3] < 3.6 ? 2 : 1)));

    // Crisp bold woodcut outline
    applyOutline(14, 12, 142, 144);

    // 6. Floating magical diamond light motes rising from open pages
    if (openAmt > 0.28) {
      for (let i = 0; i < motes.length; i++) {
        const [ox, off] = motes[i];
        const a = (t + off) % 36;
        if (a < 22) {
          const p = a / 22;
          const mx = cx + ox + Math.sin(p * Math.PI * 2 + off) * 5.2;
          const my = bkY - 9 - p * 52;
          if (my >= 13 && my <= 136) {
            if (a >= 4 && a <= 14) drawStar(mx, my, a >= 7 && a <= 11 ? 5 : 3);
            else drawStar(mx, my, 2);
          }
        }
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bookshop_owl_keeper_mono;
},
function(){
const check_circle_done_ui_mono = (() => {
  // 鮮やかな緑の完了チェック丸UI　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function fillCapsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0;
    const dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5;
      const row = y * size;
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5;
        let u = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (u < 0) u = 0;
        else if (u > 1) u = 1;
        const qx = x0 + dx * u;
        const qy = y0 + dy * u;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) buf[row + x] = fn(x, y, d / r);
      }
    }
  }

  function drawStar(cx, cy, r) {
    const xi = Math.round(cx);
    const yi = Math.round(cy);
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const ax = dx < 0 ? -dx : dx;
        const ay = dy < 0 ? -dy : dy;
        if (
          (ax <= 1 && ay <= r + 1) ||
          (ay <= 1 && ax <= r + 1) ||
          ax + ay <= Math.max(2, r - 1)
        ) {
          setPx(xi + dx, yi + dy, 2);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      setPx(xi + d, yi, 1);
      setPx(xi, yi + d, 1);
    }
  }

  const cx = 78;
  const cy = 78;
  const p0 = [54, 78];
  const p1 = [72, 97];
  const p2 = [104, 58];

  function drawCheck(prog, ox, oy, r, fn) {
    if (prog <= 0.02) return;
    const seg1 = Math.min(1, prog / 0.38);
    if (seg1 > 0) {
      const ax = p0[0] + (p1[0] - p0[0]) * seg1 + ox;
      const ay = p0[1] + (p1[1] - p0[1]) * seg1 + oy;
      fillCapsule(p0[0] + ox, p0[1] + oy, ax, ay, r, fn);
    }
    if (prog > 0.38) {
      const seg2 = Math.min(1, (prog - 0.38) / 0.62);
      const bx = p1[0] + (p2[0] - p1[0]) * seg2 + ox;
      const by = p1[1] + (p2[1] - p1[1]) * seg2 + oy;
      fillCapsule(p1[0] + ox, p1[1] + oy, bx, by, r, fn);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    let R = 46.5;
    let checkProg = 1.0;
    let rayT = -1;
    let sweep = -1;

    if (t <= 7) {
      rayT = 0.25 + (t / 7) * 0.75;
      R = 47.5 + Math.sin((t / 7) * Math.PI) * 1.8;
    } else if (t <= 14) {
      R = 46.5;
      sweep = (t - 7) / 7;
    } else if (t <= 18) {
      R = 46.5 - Math.sin(((t - 14) / 4) * Math.PI) * 3.0;
      checkProg = Math.max(0, 1 - (t - 14) / 4);
    } else if (t <= 30) {
      R = 45.8 + ((t - 18) / 12) * 1.4;
      checkProg = (t - 18) / 12;
    } else {
      const p = (t - 30) / 5;
      R = 47.2 + Math.sin(p * Math.PI) * 3.4;
      rayT = p * 0.25;
    }

    const outerInk = R + 3.2;
    const x0 = Math.max(5, Math.floor(cx - outerInk - 1));
    const x1 = Math.min(size - 6, Math.ceil(cx + outerInk + 1));
    const y0 = Math.max(5, Math.floor(cy - outerInk - 1));
    const y1 = Math.min(size - 6, Math.ceil(cy + outerInk + 1));

    // 1. Dimensional engraved emerald badge medallion
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      const dy = y + 0.5 - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 > outerInk * outerInk) continue;
        const dist = Math.sqrt(d2);
        const nr = dist / R;
        if (nr > 1.0) {
          buf[row + x] = 2;
          continue;
        }
        const nx = dx / R;
        const ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nr * nr));
        const light = -0.45 * nx - 0.55 * ny + 0.62 * nz;
        const bt = bayer[y & 3][x & 3];

        if (nr > 0.87) {
          // Raised outer beveled rim ring
          if (nr < 0.892) buf[row + x] = 2;
          else buf[row + x] = bt < (light > 0.2 ? 1.8 : (light > -0.2 ? 7.8 : 12.8)) ? 2 : 1;
        } else if (nr > 0.79) {
          // Crisp recessed inner groove ring
          buf[row + x] = bt < (ny < 0 ? 12.2 : 2.2) ? 2 : 1;
        } else {
          // Rich engraved emerald disc backing so white checkmark pops dramatically
          let dens = 10.6 - light * 6.0;
          if (((x + y) & 3) === 0 && light < 0.35) dens += 2.0;
          // Crisp curved glossy jelly highlight crescent
          if (nx < -0.14 && ny < -0.18 && nr > 0.44 && nr < 0.69 && Math.abs(nx * 0.9 + ny + 0.78) < 0.13) {
            buf[row + x] = 1;
            continue;
          }
          // Celebratory diagonal gloss sweep during hold frames
          if (sweep >= 0) {
            const band = (nx + ny) - (-1.4 + sweep * 2.8);
            if (Math.abs(band) < 0.13 && nr < 0.77) {
              buf[row + x] = 1;
              continue;
            }
          }
          buf[row + x] = bt < dens ? 2 : 1;
        }
      }
    }

    // 2. Crisp dark drop shadow + bold carved white checkmark ribbon
    drawCheck(checkProg, 0, 4.5, 9.2, () => 2);
    drawCheck(checkProg, 0, 0, 9.8, () => 2);
    drawCheck(checkProg, 0, 0, 7.6, (_x, _y, dr) => (dr > 0.82 ? 2 : 1));

    // 3. Cheerful radial completion rays bursting outward around medallion
    if (rayT >= 0 && rayT < 0.96) {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI * 0.125;
        const rStart = R + 5.5 + rayT * 6.8;
        const rLen = Math.max(3.0, (1 - rayT * 0.65) * (k % 2 === 0 ? 11.5 : 7.8));
        const rEnd = Math.min(64.0, rStart + rLen);
        const ax = cx + Math.cos(a) * rStart;
        const ay = cy + Math.sin(a) * rStart;
        const bx = cx + Math.cos(a) * rEnd;
        const by = cy + Math.sin(a) * rEnd;
        fillCapsule(ax, ay, bx, by, k % 2 === 0 ? 3.2 : 2.5, () => 2);
        fillCapsule(ax, ay, bx, by, k % 2 === 0 ? 1.5 : 1.1, () => 1);
      }
      if (rayT < 0.65) {
        drawStar(111, 49, rayT < 0.3 ? 5 : 3);
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return check_circle_done_ui_mono;
},
function(){
const sugar_glider_glide_mono = (() => {
  // 皮膜を広げて滑空するフクロモモンガ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function fillEll(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y + 0.5 - cy) / ry;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx;
        if (u * u + v * v <= 1) buf[row + x] = fn(x, y, u, v);
      }
    }
  }

  function fillCapsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0;
    const dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const ln = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5;
      const row = y * size;
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5;
        let u = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (u < 0) u = 0;
        else if (u > 1) u = 1;
        const qx = x0 + dx * u;
        const qy = y0 + dy * u;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (ln * Math.max(0.1, r));
          buf[row + x] = fn(x, y, u, side, d / r);
        }
      }
    }
  }

  function fillPoly(pts, fn) {
    let minX = 999;
    let maxX = -999;
    let minY = 999;
    let maxY = -999;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(size - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(size - 5, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX);
    const h = Math.max(1, maxY - minY);
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5;
        let inside = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0];
          const yi = pts[a][1];
          const xj = pts[c][0];
          const yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) buf[row + x] = fn(x, y, (px - minX) / w, (py - minY) / h);
      }
    }
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.sin(ph) * 4.2;
    const flutter = Math.sin(ph * 2) * 3.0;
    const tailWave = Math.sin(ph) * 8.2;
    const blink = t === 22 || t === 23;

    const cx = 84;
    const cy = 70 + bob;

    // 1. Long fluffy bushy tail trailing bottom-left with signature dark tip
    const segs = 20;
    for (let s = 0; s <= segs; s++) {
      const f = s / segs;
      const tx = cx - 20 - f * 44;
      const ty = cy + 14 + f * 30 + Math.sin(f * Math.PI * 1.4 + ph) * 8.0 + tailWave * f * 0.25;
      const rad = 7.0 + Math.sin(f * Math.PI) * 5.2 + (f > 0.72 ? (1 - f) * 5.5 : 0);
      fillCapsule(tx, ty, tx - 2.8, ty + 1.8, rad, (x, y, _u, side, dr) => {
        if (dr > 0.85) return 2;
        const bt = bayer[y & 3][x & 3];
        if (f > 0.74) return bt < (8.8 + side * 2.6 + (f - 0.74) * 8.0) ? 2 : 1; // tapered dark tail tip
        const fur = ((x + y) % 5 === 0) ? 2.0 : 0.0;
        let dens = 2.6 + (side + 0.35) * 4.2 + f * 2.2 + fur;
        if (side < -0.40) dens = 0.0;
        return bt < dens ? 2 : 1;
      });
    }

    // 2. Wide stretched patagium gliding membranes fanning between fore & hind limbs
    // Back/upper far membrane
    fillPoly([
      [cx + 13, cy - 26],
      [cx - 17, cy - 35 - flutter * 0.5],
      [cx - 39, cy - 2 + flutter * 0.7],
      [cx - 31, cy + 26 + flutter * 0.4],
      [cx + 4, cy + 20]
    ], (x, y, u, v) => {
      const bt = bayer[y & 3][x & 3];
      if (u < 0.14 || v < 0.12) return 2; // dark leading membrane trim
      const rib = Math.abs(Math.sin((u * 4 + v * 3) * 1.6)) < 0.12;
      let dens = 4.6 + u * 3.2 - (v > 0.78 ? 2.4 : 0.0) + (rib ? 2.2 : 0.0);
      return bt < dens ? 2 : 1;
    });

    // Near/lower wide gliding membrane under arm
    fillPoly([
      [cx + 39, cy - 11 + flutter * 0.5],
      [cx + 11, cy - 9],
      [cx - 4, cy + 26],
      [cx + 26, cy + 35 - flutter * 0.5],
      [cx + 37, cy + 13 + flutter * 0.3]
    ], (x, y, u, v) => {
      const bt = bayer[y & 3][x & 3];
      if (u > 0.85) return bt < 11.5 ? 2 : 1;
      let dens = 1.6 + u * 3.0 + (v > 0.8 ? 3.5 : 0.0);
      if (v > 0.2 && Math.abs((x - y * 0.8) % 11) < 1.2) dens += 2.0;
      return bt < dens ? 2 : 1;
    });

    // Tiny splayed paws at all 4 corners
    const paws = [
      [cx - 20, cy - 35 - flutter * 0.4],
      [cx + 41, cy - 11 + flutter * 0.4],
      [cx - 32, cy + 26 + flutter * 0.4],
      [cx + 28, cy + 35 - flutter * 0.4]
    ];
    for (let i = 0; i < paws.length; i++) {
      fillEll(paws[i][0], paws[i][1], 5.2, 4.0, (_x, _y, u, v) => (
        u * u + v * v > 0.58 ? 2 : (v < 0 ? 1 : 2)
      ));
    }

    // 3. Plump oval gliding torso with refined tapered signature dorsal stripe!
    fillCapsule(cx - 17, cy + 11, cx + 13, cy - 11, 18.8, (x, y, _u, side, dr) => {
      if (dr > 0.86) return 2;
      const bt = bayer[y & 3][x & 3];
      if (Math.abs(side + 0.18) < 0.105) return bt < 13.5 ? 2 : 1; // crisp slender dorsal stripe
      let dens = 1.6 + (side > 0.15 ? 0.0 : (0.15 - side) * 4.0);
      if (side > 0.55) dens = 3.6;
      return bt < dens ? 2 : 1;
    });

    // 4. Expressive adorable sugar glider head
    const hx = cx + 19;
    const hy = cy - 19;
    // Large rounded ears
    fillEll(hx - 15, hy - 17, 9.2, 11.4, (x, y, u, v) => (
      u * u + v * v > 0.78 ? 2 : (bayer[y & 3][x & 3] < 5.5 ? 2 : 1)
    ));
    fillEll(hx - 15, hy - 16, 4.8, 6.4, (x, y, u, v) => (u * u + v * v > 0.65 ? 2 : (bayer[y & 3][x & 3] < 2.5 ? 2 : 1)));
    fillEll(hx + 9, hy - 19, 9.2, 11.4, (x, y, u, v) => (
      u * u + v * v > 0.78 ? 2 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1)
    ));
    fillEll(hx + 9, hy - 18, 4.8, 6.4, (x, y, u, v) => (u * u + v * v > 0.65 ? 2 : (bayer[y & 3][x & 3] < 2.0 ? 2 : 1)));

    // Soft round face
    fillEll(hx, hy, 21.4, 18.2, (x, y, u, v) => {
      if (u * u + v * v > 0.85) return 2;
      if (Math.abs(u) < 0.15 && v < -0.05) return 2; // signature forehead stripe
      const bt = bayer[y & 3][x & 3];
      if (v > 0.22 && Math.abs(u) < 0.66) return bt < 0.6 ? 2 : 1; // clean white cheeks & muzzle
      return bt < (2.4 + u * 2.5 + v * 1.8) ? 2 : 1;
    });

    // Soft dark eye-mask rings
    fillEll(hx - 9, hy - 2, 7.2, 6.2, (x, y) => (bayer[y & 3][x & 3] < 10.5 ? 2 : 1));
    fillEll(hx + 9.5, hy - 1.5, 7.2, 6.2, (x, y) => (bayer[y & 3][x & 3] < 10.5 ? 2 : 1));

    // HUGE adorable glossy black eyes with twin white catchlights
    if (blink) {
      fillCapsule(hx - 14, hy + 2, hx - 5, hy + 2, 1.8, () => 2);
      fillCapsule(hx + 5, hy + 2, hx + 14, hy + 2, 1.8, () => 2);
    } else {
      fillEll(hx - 8, hy + 1, 6.2, 6.8, () => 2);
      setPx(Math.round(hx - 10), Math.round(hy - 2), 1);
      setPx(Math.round(hx - 9), Math.round(hy - 2), 1);
      setPx(Math.round(hx - 10), Math.round(hy - 1), 1);
      setPx(Math.round(hx - 5), Math.round(hy + 3), 1);

      fillEll(hx + 9, hy + 1, 6.2, 6.8, () => 2);
      setPx(Math.round(hx + 7), Math.round(hy - 2), 1);
      setPx(Math.round(hx + 8), Math.round(hy - 2), 1);
      setPx(Math.round(hx + 7), Math.round(hy - 1), 1);
      setPx(Math.round(hx + 12), Math.round(hy + 3), 1);
    }

    // Tiny button nose & gentle happy mouth
    fillEll(hx + 1, hy + 6.5, 3.2, 2.2, (_x, _y, u, v) => (u < 0 && v < 0 ? 1 : 2));
    setPx(Math.round(hx - 2), Math.round(hy + 9.8), 2);
    setPx(Math.round(hx - 1), Math.round(hy + 10.4), 2);
    setPx(Math.round(hx + 3), Math.round(hy + 10.4), 2);
    setPx(Math.round(hx + 4), Math.round(hy + 9.8), 2);

    // Bold woodcut outer ink outline
    applyOutline(10, 10, 146, 146);

    // Crisp wind-speed wisps gliding past from upper-right to lower-left
    const wA = (t % 18) / 18;
    const wB = ((t + 9) % 18) / 18;
    const wisps = [
      [138, 32, wA, 12],
      [118, 108, wB, 10]
    ];
    for (let k = 0; k < wisps.length; k++) {
      const [ox, oy, prog, len] = wisps[k];
      const sx = ox - prog * 38;
      const sy = oy + prog * 26;
      fillCapsule(sx, sy, sx - len, sy + len * 0.5, 2.4, () => 2);
      fillCapsule(sx, sy, sx - len, sy + len * 0.5, 1.0, () => 1);
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sugar_glider_glide_mono;
},
function(){
const flaky_almond_croissant_mono = (() => {
  // 粉砂糖舞うアーモンドクロワッサン　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function fillRotEll(cx, cy, rx, ry, rot, fn) {
    const mr = Math.max(rx, ry) + 2;
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);
    const x0 = Math.max(4, Math.floor(cx - mr));
    const x1 = Math.min(size - 5, Math.ceil(cx + mr));
    const y0 = Math.max(4, Math.floor(cy - mr));
    const y1 = Math.min(size - 5, Math.ceil(cy + mr));
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) buf[row + x] = fn(x, y, u, v);
      }
    }
  }

  function drawStar(cx, cy, r) {
    const xi = Math.round(cx);
    const yi = Math.round(cy);
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const ax = dx < 0 ? -dx : dx;
        const ay = dy < 0 ? -dy : dy;
        if (
          (ax <= 1 && ay <= r + 1) ||
          (ay <= 1 && ax <= r + 1) ||
          ax + ay <= Math.max(2, r - 1)
        ) {
          setPx(xi + dx, yi + dy, 2);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      setPx(xi + d, yi, 1);
      setPx(xi, yi + d, 1);
    }
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  const almonds = [
    [-2, -26, 9.2, 5.0, -0.3],
    [-20, -17, 8.0, 4.4, 0.45],
    [17, -20, 8.4, 4.6, -0.5],
    [2, -11, 8.8, 4.8, 0.2],
    [-33, -2, 7.2, 4.2, 0.6],
    [31, -4, 7.2, 4.2, -0.65],
    [-13, -2, 6.6, 4.0, -0.25],
    [13, 2, 6.6, 3.8, 0.4]
  ];

  const dustPatches = [
    [-13, -28], [-6, -31], [0, -29], [7, -26], [11, -22], [-24, -20], [-17, -22],
    [-4, -17], [9, -15], [20, -15], [26, -11], [-35, -4], [-26, -7], [35, -4],
    [-11, -9], [0, -7], [15, -4], [-2, -33], [13, -26], [-20, -11], [4, -22]
  ];

  const flakes = [
    [-35, 0], [-15, 7], [7, 14], [26, 21], [42, 28], [-2, 32]
  ];

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph) * 3.4);
    const squash = Math.sin(ph) > 0.4 ? 1.03 : 0.99;

    const cx = 78;
    const cy = 92 - bounce;

    // 7 overlapping flaky spiral puff segments arching into crescent croissant
    const segs = [
      [-48, 17, 13.5, 10.0, 0.72],
      [48, 17, 13.5, 10.0, -0.72],
      [-33, 7, 19.0, 16.0, 0.50],
      [33, 7, 19.0, 16.0, -0.50],
      [-16, -4, 22.4, 21.5, 0.24],
      [16, -4, 22.4, 21.5, -0.24],
      [0, -9, 25.8 * squash, 26.8, 0.0]
    ];

    for (let s = 0; s < segs.length; s++) {
      const [ox, oy, rx, ry, rot] = segs[s];
      fillRotEll(cx + ox, cy + oy, rx, ry, rot, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.87 && v > -0.15) return 2; // caramelized deep overlap crease
        if (d > 0.92) return 2;
        const bt = bayer[y & 3][x & 3];
        // Engraved laminated pastry layer lines curving smoothly across puff
        const flake = Math.sin(v * 9.5 + u * 2.0);
        let dens = 4.2 + u * 2.6 + v * 5.8 + (flake < -0.55 ? 3.8 : -0.8);
        if (v < -0.45 && u < 0.25) dens -= 3.2; // crisp sunlit golden top crown
        if (v > 0.45 && ((x + y) & 3) === 0) dens += 2.2;
        return bt < dens ? 2 : 1;
      });
    }

    // Crisp sunlit puff ridge highlights tucked next to dark seam lines
    const ridges = [
      [-22, -17, 22, 1],
      [22, -17, 22, -1],
      [-37, -2, 15, 1],
      [37, -2, 15, -1]
    ];
    for (let i = 0; i < ridges.length; i++) {
      const [ox, oy, h, flip] = ridges[i];
      for (let k = 0; k < h; k++) {
        const rx = cx + ox + flip * (k >> 2);
        const ry = cy + oy + k;
        setPx(rx, ry, 1);
        setPx(rx - flip, ry, 2);
        setPx(rx - flip * 2, ry, 2);
      }
    }

    // 8 toasted sliced almond petals resting cleanly along the crown
    for (let i = 0; i < almonds.length; i++) {
      const [ox, oy, rx, ry, rot] = almonds[i];
      fillRotEll(cx + ox, cy + oy, rx, ry, rot, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.72) return 2; // crisp toasted almond border
        return bayer[y & 3][x & 3] < (v > 0.2 ? 3.8 : 0.6) ? 2 : 1;
      });
    }

    // Pure-white dusted powdered sugar snow clusters on top crown
    for (let i = 0; i < dustPatches.length; i++) {
      const [dx, dy] = dustPatches[i];
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (Math.abs(ox) + Math.abs(oy) <= 1) setPx(cx + dx + ox, cy + dy + oy, 1);
        }
      }
    }

    // Bold woodcut outer outline
    applyOutline(10, 26, 146, 134);

    // Gently falling powdered sugar specks & bakery warmth glints above croissant
    for (let i = 0; i < flakes.length; i++) {
      const [ox, off] = flakes[i];
      const a = (t + off) % 36;
      if (a < 22) {
        const p = a / 22;
        const fx = Math.round(cx + ox + Math.sin(p * Math.PI * 2 + off) * 4.5);
        const fy = Math.round(28 + p * 32);
        if (a >= 6 && a <= 12 && (off % 14 === 0)) {
          drawStar(fx, fy, 3);
        } else {
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              setPx(fx + dx, fy + dy, dx === 0 && dy === 0 ? 1 : 2);
            }
          }
        }
      }
    }

    if (t < 10 || (t >= 18 && t < 26)) drawStar(cx - 26, cy - 28, 3);
    if (t >= 9 && t < 20) drawStar(cx + 30, cy - 24, 3);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flaky_almond_croissant_mono;
},
function(){
const crossed_fingers_luck_mono = (() => {
  // 幸運を祈るクロス指サイン　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);
  const grp = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function setPx(x, y, v, g) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    const i = y * size + x;
    buf[i] = v;
    if (g !== undefined) grp[i] = g;
  }

  function fillEll(cx, cy, rx, ry, g, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y + 0.5 - cy) / ry;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx;
        if (u * u + v * v <= 1) {
          buf[row + x] = fn(x, y, u, v);
          grp[row + x] = g;
        }
      }
    }
  }

  function fillCapsule(x0, y0, x1, y1, r, g, fn) {
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0;
    const dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const ln = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5;
      const row = y * size;
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5;
        let u = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (u < 0) u = 0;
        else if (u > 1) u = 1;
        const qx = x0 + dx * u;
        const qy = y0 + dy * u;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (ln * Math.max(0.1, r));
          buf[row + x] = fn(x, y, u, side, d / r);
          grp[row + x] = g;
        }
      }
    }
  }

  function drawCrease(gA, gB) {
    tmp.set(grp);
    for (let y = 10; y < size - 10; y++) {
      const row = y * size;
      for (let x = 10; x < size - 10; x++) {
        const i = row + x;
        if (tmp[i] !== gA) continue;
        if (
          tmp[i - 1] === gB || tmp[i + 1] === gB ||
          tmp[i - size] === gB || tmp[i + size] === gB ||
          tmp[i - 2] === gB || tmp[i + 2] === gB ||
          tmp[i - size * 2] === gB || tmp[i + size * 2] === gB
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  function drawStar(cx, cy, r) {
    const xi = Math.round(cx);
    const yi = Math.round(cy);
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const ax = dx < 0 ? -dx : dx;
        const ay = dy < 0 ? -dy : dy;
        if (
          (ax <= 1 && ay <= r + 1) ||
          (ay <= 1 && ax <= r + 1) ||
          ax + ay <= Math.max(2, r - 1)
        ) {
          setPx(xi + dx, yi + dy, 2);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      setPx(xi + d, yi, 1);
      setPx(xi, yi + d, 1);
    }
    if (r >= 4) {
      setPx(xi - 1, yi - 1, 1);
      setPx(xi + 1, yi - 1, 1);
      setPx(xi - 1, yi + 1, 1);
      setPx(xi + 1, yi + 1, 1);
    }
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  const starDefs = [
    [45, 36, 0, 6],
    [109, 32, 9, 4],
    [49, 60, 18, 4],
    [113, 56, 27, 6],
    [76, 22, 13, 4]
  ];

  return function(frame = 0) {
    buf.fill(0);
    grp.fill(0);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.4);
    const squeeze = Math.sin(ph * 2) * 1.1;

    const cx = 78;

    // 1. Dark tailored sleeve cuff grounding wrist at bottom
    fillCapsule(cx - 4, 110 + bob, cx - 4, 121 + bob, 16.5, 1, (x, y, _u, side, dr) => {
      if (dr > 0.86) return 2;
      const bt = bayer[y & 3][x & 3];
      const rib = (x & 3) === 0;
      let dens = 8.4 + side * 4.5 + (rib ? 3.5 : 0.0);
      return bt < dens ? 2 : 1;
    });
    fillEll(cx - 4, 108 + bob, 17.0, 4.8, 1, (_x, _y, u, v) => (u * u + v * v > 0.58 ? 2 : 1));

    // 2. Sculpted warm palm base
    fillEll(cx - 2, 89 + bob, 26.2, 23.0, 2, (x, y, u, v) => {
      if (u * u + v * v > 0.88) return 2;
      const bt = bayer[y & 3][x & 3];
      let dens = 1.6 + (u * 0.45 + v * 0.55) * 4.6;
      if (u > 0.25 && ((x + y) & 3) === 0) dens += 2.0;
      return bt < dens ? 2 : 1;
    });

    // 3. BACK finger: INDEX rising straight slightly right
    fillCapsule(cx + 2, 76 + bob, cx + 9 - squeeze, 34 + bob, 8.8, 3, (x, y, u, side, dr) => {
      if (dr > 0.82) return 2;
      if (u > 0.84 && side > -0.3 && side < 0.55) return 1; // nail glint
      const bt = bayer[y & 3][x & 3];
      return bt < (1.2 + (side + 0.45) * 4.2) ? 2 : 1;
    });
    setPx(cx + 1, 56 + bob, 2);
    setPx(cx + 3, 56 + bob, 2);
    setPx(cx + 5, 56 + bob, 2);

    // 4. FRONT finger: MIDDLE unmistakably crossing LEFT over index!
    fillCapsule(cx + 12, 74 + bob, cx + 3, 59 + bob, 8.8, 4, (x, y, _u, side, dr) => {
      if (dr > 0.82) return 2;
      return bayer[y & 3][x & 3] < (1.4 + (side + 0.4) * 4.4) ? 2 : 1;
    });
    fillCapsule(cx + 3, 59 + bob, cx - 9 + squeeze, 39 + bob, 8.4, 4, (x, y, u, side, dr) => {
      if (dr > 0.82) return 2;
      if (u > 0.82 && side > -0.3 && side < 0.55) return 1; // nail glint
      return bayer[y & 3][x & 3] < (0.8 + (side + 0.45) * 3.8) ? 2 : 1;
    });
    setPx(cx - 2, 50 + bob, 2);
    setPx(cx, 51 + bob, 2);

    // Bold separation shadow crease where middle crosses over index
    drawCrease(3, 4);

    // 5. Curled ring & pinky fingers tucked beside palm
    fillEll(cx + 16.5, 82 + bob, 8.8, 10.6, 5, (x, y, u, v) => (
      u * u + v * v > 0.78 ? 2 : (bayer[y & 3][x & 3] < (2.4 + u * 4.5 + v * 3.5) ? 2 : 1)
    ));
    fillEll(cx + 25.5, 89 + bob, 6.8, 8.8, 6, (x, y, u, v) => (
      u * u + v * v > 0.75 ? 2 : (bayer[y & 3][x & 3] < (4.2 + u * 4.5 + v * 3.5) ? 2 : 1)
    ));
    drawCrease(5, 6);
    drawCrease(2, 5);

    // 6. Thumb tucked snugly forward across lower palm
    fillCapsule(cx - 19, 89 + bob, cx + 4, 85 + bob, 9.4, 7, (x, y, u, side, dr) => {
      if (dr > 0.82) return 2;
      if (u > 0.78 && side < 0.1) return 1;
      return bayer[y & 3][x & 3] < (1.0 + (side + 0.45) * 4.6) ? 2 : 1;
    });
    drawCrease(2, 7);
    drawCrease(5, 7);

    // Bold woodcut outer outline
    applyOutline(28, 22, 128, 144);

    // 7. Twinkling lucky diamond stars orbiting around crossed fingertips
    for (let i = 0; i < starDefs.length; i++) {
      const [sx, sy, off, maxR] = starDefs[i];
      const a = (t + off) % 36;
      if (a < 22) {
        let r = 2;
        if (a >= 5 && a <= 11) r = maxR;
        else if (a >= 2 && a <= 16) r = Math.min(4, maxR);
        drawStar(sx, sy + Math.round(Math.sin(ph + off) * 2.2), r);
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return crossed_fingers_luck_mono;
},
function(){
const wooden_pill_organizer_mono = (() => {
  // 曜日ごとに分かれた木製ピルケース　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function fillRect(x0, y0, w, h, v) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setPx(x, y, v);
    }
  }

  function fillEll(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y + 0.5 - cy) / ry;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx;
        if (u * u + v * v <= 1) buf[row + x] = fn(x, y, u, v);
      }
    }
  }

  function drawStar(cx, cy, r) {
    const xi = Math.round(cx);
    const yi = Math.round(cy);
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const ax = dx < 0 ? -dx : dx;
        const ay = dy < 0 ? -dy : dy;
        if (
          (ax <= 1 && ay <= r + 1) ||
          (ay <= 1 && ax <= r + 1) ||
          ax + ay <= Math.max(2, r - 1)
        ) {
          setPx(xi + dx, yi + dy, 2);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      setPx(xi + d, yi, 1);
      setPx(xi, yi + d, 1);
    }
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  // Distinct engraved tonal densities for the 7 weekday pills (Sun..Sat)
  const pillDens = [9.8, 5.2, 1.8, 7.6, 4.4, 11.2, 0.4];

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const lidOpen = 24 + Math.round((0.5 + 0.5 * Math.cos(ph)) * 11.0);
    const sweep = ((t + 4) % 36) / 36;

    const x0 = 19;
    const x1 = 137;
    const trayTop = 74;
    const trayBot = 100;
    const frontBot = 125;

    // 1. Hinged rounded pale-wood LID angled gently OPEN along back seam
    const lidTopY = trayTop - lidOpen;
    for (let y = lidTopY; y <= trayTop; y++) {
      const v = (y - lidTopY) / Math.max(1, lidOpen);
      const inset = y === lidTopY ? 7 : (y === lidTopY + 1 ? 3 : 0);
      const slant = Math.round((1 - v) * 5.5);
      const row = y * size;
      for (let x = x0 + inset + slant; x < x1 - inset - slant; x++) {
        const border = y < lidTopY + 4 || x < x0 + inset + slant + 4 || x >= x1 - inset - slant - 4;
        const bt = bayer[y & 3][x & 3];
        if (y === trayTop || x === x0 + inset + slant || x === x1 - inset - slant - 1 || y === lidTopY) {
          buf[row + x] = 2;
        } else if (border) {
          buf[row + x] = y < lidTopY + 4 ? (bt < 1.5 ? 2 : 1) : (bt < 4.5 ? 2 : 1);
        } else if (y > trayTop - 5) {
          buf[row + x] = bt < 10.5 ? 2 : 1; // recessed shadow along hinge line
        } else {
          // Pale wood grain lines sweeping horizontally
          const grain = (y * 2 + Math.floor(Math.sin(x * 0.08) * 1.6)) % 7 === 0;
          buf[row + x] = bt < (2.2 + v * 2.8 + (grain ? 3.8 : 0.0)) ? 2 : 1;
        }
      }
    }

    // Two tiny brass hinges along back seam
    fillRect(x0 + 23, trayTop - 4, 10, 6, 2);
    fillRect(x0 + 25, trayTop - 3, 6, 2, 1);
    fillRect(x1 - 33, trayTop - 4, 10, 6, 2);
    fillRect(x1 - 31, trayTop - 3, 6, 2, 1);

    // 2. Pale-wood tray rim & 7 neat interior weekday compartments
    const innerW = x1 - x0 - 14;
    const slotW = innerW / 7;
    for (let y = trayTop; y < trayBot; y++) {
      const v = (y - trayTop) / (trayBot - trayTop);
      const rx0 = x0 + (y === trayTop ? 2 : 0);
      const rx1 = x1 - (y === trayTop ? 2 : 0);
      const row = y * size;
      for (let x = rx0; x < rx1; x++) {
        if (x === rx0 || x === rx1 - 1 || y === trayTop) {
          buf[row + x] = 2;
        } else if (x < x0 + 7 || x >= x1 - 7 || y < trayTop + 4 || y >= trayBot - 4) {
          const grain = (x + y * 5) % 19 === 0;
          buf[row + x] = y < trayTop + 4 ? 1 : (grain ? 2 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1));
        } else {
          const innerX = x - (x0 + 7);
          const local = innerX % slotW;
          if (local < 2.5 && innerX > 2) {
            buf[row + x] = local < 1.1 ? 1 : 2; // crisp birch compartment dividers
          } else {
            // Cozy shaded recessed compartment cavity
            const bt = bayer[y & 3][x & 3];
            buf[row + x] = bt < (v < 0.35 ? 12.6 : 9.4) ? 2 : 1;
          }
        }
      }
    }

    // 3. 7 alternating glossy round tablets & oval capsules resting neatly in slots
    for (let d = 0; d < 7; d++) {
      const cxSlot = x0 + 7 + (d + 0.5) * slotW + 0.5;
      const py = trayTop + 14.0 + (d % 2 === 0 ? -0.6 : 0.8);
      const baseD = pillDens[d];
      if (d % 2 === 1) {
        // Oval capsule tablet
        fillEll(cxSlot, py, 5.2, 6.6, (x, y, u, v) => {
          const r2 = u * u + v * v;
          if (r2 > 0.72) return 2;
          if (Math.abs(v) < 0.14) return 2; // classic two-tone capsule seam
          if (v < 0) return bayer[y & 3][x & 3] < (baseD * 0.4) ? 2 : 1;
          return bayer[y & 3][x & 3] < (baseD + u * 2.5) ? 2 : 1;
        });
      } else {
        // Classic round glossy tablet
        fillEll(cxSlot, py, 5.6, 5.6, (x, y, u, v) => {
          const r2 = u * u + v * v;
          if (r2 > 0.72) return 2;
          return bayer[y & 3][x & 3] < (baseD + u * 3.2 + v * 3.2) ? 2 : 1;
        });
      }
      setPx(Math.round(cxSlot - 2), Math.round(py - 2), 1);
      setPx(Math.round(cxSlot - 1), Math.round(py - 2), 1);
    }

    // 4. Rounded warm pale-wood front wall with weekday indicator pips & brass clasp
    for (let y = trayBot; y < frontBot; y++) {
      const v = (y - trayBot) / (frontBot - trayBot);
      const inset = y >= frontBot - 4 ? (y === frontBot - 1 ? 6 : 2) : 0;
      const row = y * size;
      for (let x = x0 + inset; x < x1 - inset; x++) {
        const edge = y === trayBot || y === frontBot - 1 || x === x0 + inset || x === x1 - inset - 1;
        if (edge) {
          buf[row + x] = 2;
        } else {
          const grain = ((x + Math.floor(y * 1.4)) % 15 === 0);
          const bt = bayer[y & 3][x & 3];
          let dens = 1.8 + v * 3.4 + (x > 100 ? 2.4 : 0.0) + (grain ? 3.0 : 0.0);
          if (y <= trayBot + 2) dens = 0.0;
          if (y >= frontBot - 6) dens += 4.2;
          buf[row + x] = bt < dens ? 2 : 1;
        }
      }
    }

    // 7 tiny weekday marker dots along front wooden lip
    for (let d = 0; d < 7; d++) {
      const cxSlot = Math.round(x0 + 7 + (d + 0.5) * slotW);
      fillEll(cxSlot, trayBot + 10, 2.5, 2.5, (_x, _y, u, v) => (
        u * u + v * v > 0.55 ? 2 : (d % 2 === 0 ? 1 : 2)
      ));
    }

    // Tiny central brass clasp tab
    fillRect(73, trayBot - 2, 10, 7, 2);
    fillRect(75, trayBot - 1, 6, 3, 1);
    setPx(79, trayBot + 3, 2);

    // 5. Crisp diagonal pure-white shine sweep across open case & pills
    if (sweep > 0.10 && sweep < 0.78) {
      const sxCenter = 12 + ((sweep - 0.10) / 0.68) * 132;
      for (let y = lidTopY + 2; y < frontBot - 2; y++) {
        const row = y * size;
        for (let x = x0 + 3; x < x1 - 3; x++) {
          if (buf[row + x] === 0) continue;
          const diag = (x + (y - 78) * 0.65) - sxCenter;
          if (Math.abs(diag) < 2.4) buf[row + x] = 1;
        }
      }
    }

    // Bold woodcut outer outline
    applyOutline(14, 30, 142, 132);

    // Clean hygienic diamond sparkles above lid
    if (t < 10 || (t >= 20 && t <= 28)) {
      drawStar(116, lidTopY + 2, t < 5 || (t >= 22 && t <= 26) ? 5 : 3);
    }
    if (t >= 6 && t <= 16) {
      drawStar(36, trayTop - 10, 3);
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_pill_organizer_mono;
}
]);
