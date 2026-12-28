window.pixelBatch("6861-mono",[
function(){
const blue_morning_glory_vine_mono = (() => {
  // 朝日に開く青い朝顔のつる花　12fps・36コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const buf = new Uint8Array(sz * sz);

  function pset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= sz - 5 || yi < 5 || yi >= sz - 5) return;
    buf[yi * sz + xi] = v;
  }

  function disc(cx, cy, r, v) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        if (dx * dx + dy * dy <= r2) pset(x, y, v);
      }
    }
  }

  function stroke(x0, y0, x1, y1, w, vFn) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w, typeof vFn === "function" ? vFn(t) : vFn);
    }
  }

  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r - 1; d <= r + 1; d++) {
      pset(xi + d, yi, 2);
      pset(xi, yi + d, 2);
    }
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= 2) pset(xi + ox, yi + oy, 2);
      }
    }
    for (let d = -r + 1; d <= r - 1; d++) {
      pset(xi + d, yi, 1);
      pset(xi, yi + d, 1);
    }
    pset(xi, yi, 1);
  }

  function drawHeartLeaf(lx, ly, ang, scale) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(29 * scale);
    for (let oy = -rr; oy <= rr; oy++) {
      for (let ox = -rr; ox <= rr; ox++) {
        const u = (ox * ca + oy * sa) / scale;
        const v = (-ox * sa + oy * ca) / scale;
        const vn = (v + 7.5) / 28.5;
        if (vn < -0.25 || vn > 1.05) continue;
        const halfW = vn < 0.15
          ? 17.2 * Math.sqrt(Math.max(0, 1 - Math.pow((vn - 0.15) / 0.42, 2)))
          : 19.0 * Math.pow(Math.max(0, 1 - (vn - 0.15) / 0.9), 0.72);
        const notch = vn < 0.08 ? Math.max(0, (0.08 - vn) * 44) : 0;
        const au = Math.abs(u);
        if (au <= halfW && au >= notch * 0.45) {
          const xi = Math.round(lx + ox), yi = Math.round(ly + oy);
          const edge = au > halfW - 1.6 || (notch > 0 && au < notch * 0.45 + 1.5);
          const vein = au < 1.2 || (Math.abs(au - (vn - 0.05) * 14.5) < 1.15 && vn > 0.14 && vn < 0.74);
          const bVal = bayer[((yi & 3) << 2) | (xi & 3)];
          const lit = -0.35 * (ox / rr) - 0.55 * (oy / rr) + (1 - au / (halfW + 1)) * 0.22;
          let px = 1;
          if (edge) {
            px = 2;
          } else if (vein) {
            px = 1;
          } else {
            // Lighter botanical engraved leaf hatching so the hero flower pops dramatically
            const shade = (0.48 - lit) * 7.8;
            const hatch = ((Math.round(au + vn * 8) % 5) === 0);
            px = (bVal < shade || (hatch && lit < 0.18)) ? 2 : 1;
          }
          pset(xi, yi, px);
        }
      }
    }
  }

  function drawTrumpetFlower(fx, fy, outerR, rot, ripple) {
    const x0 = Math.floor(fx - outerR - 5), x1 = Math.ceil(fx + outerR + 5);
    const y0 = Math.floor(fy - outerR - 5), y1 = Math.ceil(fy + outerR + 5);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - fx;
        const dy = y + 0.5 - fy;
        const r = Math.hypot(dx, dy);
        if (r > outerR * 1.06) continue;
        const a = Math.atan2(dy, dx) - rot;
        const lobe = Math.cos(a * 5);
        const maxR = outerR * (0.91 + 0.09 * lobe + 0.025 * Math.sin(a * 5 + ripple));
        if (r > maxR) continue;
        const rn = r / maxR;
        const bVal = bayer[((y & 3) << 2) | (x & 3)];

        // Bold crisp 5-point paper-white morning glory star over deeply-shaded radial petals!
        const ray = Math.pow(Math.max(0, lobe * 0.5 + 0.5), 4.0);
        const inStar = rn < 0.28 || (ray > 0.30 && rn < 0.83 + ray * 0.10);
        const ribEdge = Math.abs(ray - 0.30) < 0.05 && rn > 0.24 && rn < 0.82;
        let px = 1;

        if (rn > 0.945) {
          px = 2; // crisp scalloped petal rim
        } else if (rn > 0.885) {
          px = 1; // crisp luminous white petal edge highlight
        } else if (rn < 0.14) {
          px = (rn > 0.08 && ((x + y) & 1) === 0) ? 2 : 1; // bright throat center
        } else if (rn < 0.20) {
          px = 2; // throat ring accent
        } else if (inStar) {
          px = ribEdge ? 2 : 1;
        } else {
          // Deep woodcut royal-blue petals with fine radial engraving lines
          const light = -0.35 * (dx / outerR) - 0.45 * (dy / outerR);
          const radialLine = Math.abs(Math.sin(a * 20)) < 0.18 && rn > 0.28 && rn < 0.88;
          const density = rn < 0.38 ? 13.0 : (9.0 - light * 4.2);
          px = (radialLine || bVal < density) ? 2 : 1;
        }
        pset(x, y, px);
      }
    }
    // Tiny stamen stipple dots
    disc(fx, fy, 1.8, 1);
    pset(fx - 2, fy + 2, 2);
    pset(fx + 2, fy - 2, 2);
  }

  function flushWithOutline() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v === 2) {
          data[i] = BLACK;
        } else if (v === 1) {
          data[i] = WHITE;
        } else {
          let hit = false;
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          else if (x > 2 && buf[i - 2]) hit = true;
          else if (y > 2 && buf[i - sz * 2]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    const sway = Math.sin(ph) * 3.4;
    const sway2 = Math.sin(ph - 0.8) * 4.0;

    // Graceful curling main vine stem
    for (let s = 1; s <= 76; s++) {
      const t = s / 76;
      const nx = 24 + t * 104 + Math.sin(t * Math.PI * 2.1) * 11.4 + sway * t * 0.8;
      const ny = 128 - t * 104 + Math.cos(t * Math.PI * 1.8) * 8.4 + sway2 * t * 0.3;
      const r = t < 0.3 ? 3.8 : t < 0.75 ? 3.1 : 2.3;
      disc(nx, ny, r, 2);
      if (s % 2 === 0) disc(nx - 0.8, ny - 0.8, Math.max(0.8, r - 1.7), 1);
    }

    // Swirled top-right tendril coil
    for (let s = 0; s <= 44; s++) {
      const t = s / 44;
      const a = t * Math.PI * 2.8;
      const rad = 12.2 * (1 - t * 0.68);
      const tx = 120 + sway * 1.0 + Math.cos(a) * rad;
      const ty = 32 + sway2 * 0.5 + Math.sin(a) * rad;
      disc(tx, ty, 1.8, (s & 3) === 0 ? 1 : 2);
    }

    // Supporting engraved heart-shaped leaves
    drawHeartLeaf(42 + sway * 0.3, 100 + sway2 * 0.2, 2.35 + sway * 0.02, 1.05);
    drawHeartLeaf(109 + sway * 0.4, 105 + sway2 * 0.25, -2.05 + sway * 0.025, 0.98);
    drawHeartLeaf(49 + sway * 0.65, 46 + sway2 * 0.3, 1.35 + sway * 0.03, 0.85);

    // Spiral unopened morning glory bud at lower-left
    const bx = 30 + sway * 0.45, by = 71 + sway2 * 0.4;
    stroke(40, 82, bx, by, 2.0, 2);
    for (let s = 0; s <= 22; s++) {
      const t = s / 22;
      const rx = bx - t * 9.8, ry = by - t * 14.5;
      const w = (1 - Math.abs(t - 0.45) * 1.55) * 6.4;
      if (w > 1.0) disc(rx, ry, w, (s & 2) === 0 && t > 0.35 ? 1 : 2);
    }

    // Companion blossom tucked upper-right
    const sFx = 112 + sway * 0.82, sFy = 52 + sway2 * 0.45;
    stroke(100, 64, sFx, sFy, 2.2, 2);
    drawTrumpetFlower(sFx, sFy, 21.5, -0.35 + sway * 0.03, ph + 1.2);

    // Hero foreground 5-lobed morning glory blossom
    const hFx = 80 + sway * 0.9, hFy = 66 + sway2 * 0.48;
    drawTrumpetFlower(hFx, hFy, 36.2, -Math.PI * 0.5 + sway * 0.032, ph);

    // Glistening morning dewdrops
    const d1x = Math.round(111 + sway * 0.4), d1y = Math.round(102 + sway2 * 0.25);
    disc(d1x, d1y, 4.0, 2);
    disc(d1x - 0.5, d1y - 0.5, 2.4, 1);
    pset(d1x + 1, d1y + 1, 2);

    const d2x = Math.round(hFx - 20), d2y = Math.round(hFy + 18);
    disc(d2x, d2y, 3.6, 2);
    disc(d2x - 0.4, d2y - 0.5, 2.0, 1);

    const gl1 = Math.sin(ph);
    const gl2 = Math.sin(ph + 2.8);
    if (gl1 > 0.52) sparkle(d1x - 2, d1y - 2, gl1 > 0.84 ? 6 : 4);
    if (gl2 > 0.52) sparkle(d2x, d2y - 2, gl2 > 0.84 ? 6 : 4);

    flushWithOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_morning_glory_vine_mono;
},
function(){
const wooden_carpenter_mallet_mono = (() => {
  // 堅木で作られた大工の木槌道具　12fps・24コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const buf = new Uint8Array(sz * sz);

  function pset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= sz - 5 || yi < 5 || yi >= sz - 5) return;
    buf[yi * sz + xi] = v;
  }

  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r - 1; d <= r + 1; d++) {
      pset(xi + d, yi, 2);
      pset(xi, yi + d, 2);
    }
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= 2) pset(xi + ox, yi + oy, 2);
      }
    }
    for (let d = -r + 1; d <= r - 1; d++) {
      pset(xi + d, yi, 1);
      pset(xi, yi + d, 1);
    }
    pset(xi, yi, 1);
  }

  function drawMallet(pivX, pivY, ang, sheenPos, impact) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 10; y < sz - 10; y++) {
      const dy = y + 0.5 - pivY;
      const row = y * sz;
      for (let x = 10; x < sz - 10; x++) {
        const dx = x + 0.5 - pivX;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (v < -58 || v > 56 || Math.abs(u) > 46) continue;

        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        let px = 0;

        // Tapered ash wood handle (lighter crisp white engraving so it separates sharply from hardwood head!)
        if (v >= -57.0 && v <= 53.0) {
          const vt = (v + 57.0) / 110.0;
          const hw = v < -47.5 ? 9.6 : 7.2 + Math.sin(vt * Math.PI * 0.72) * 2.5;
          const buttTrim = v > 47.0 ? (v - 47.0) * 1.4 : 0;
          if (Math.abs(u) <= hw - buttTrim) {
            const un = u / hw;
            if (v < -49.0) {
              // Dark mortise wedge exposed at top of mallet head
              px = Math.abs(u) < 2.6 ? 2 : (Math.abs(u) < 5.0 ? (bVal < 9 ? 2 : 1) : 1);
            } else {
              const grain = Math.abs(Math.sin(u * 0.85 + Math.sin(v * 0.10) * 1.1)) < 0.16;
              const neckShade = (v > -10.5 && v < -4.5);
              const density = Math.max(0, (un + 0.25) * 8.2);
              if (neckShade) px = 2;
              else if (un < -0.58) px = 1;
              else if (un > 0.72) px = 2;
              else px = (grain && un > -0.3) || bVal < density ? 2 : 1;
            }
          }
        }

        // Heavy chamfered hardwood carpenter mallet head (u=-42..+42, v=-51..-9.5)
        if (v >= -51.0 && v <= -9.5) {
          const vc = v + 30.25; // -20.75..+20.75
          const halfLen = 42.2 - (vc + 20.75) * 0.36;
          const cham = Math.abs(u) - (halfLen - 5.8) + Math.abs(vc) - 15.2;
          if (Math.abs(u) <= halfLen && Math.abs(vc) <= 20.75 && cham <= 2.6) {
            const topBevel = vc < -14.2;
            const botBevel = vc > 13.8;
            const leftFace = u < -halfLen + 11.4;
            const rightFace = u > halfLen - 11.8;
            const seam = Math.abs(Math.abs(u) - (halfLen - 11.5)) < 1.15;
            const edgeRim = Math.abs(vc - (-14.2)) < 0.9 || Math.abs(vc - 13.8) < 0.9;
            const distSheen = Math.abs(u + vc * 0.65 - sheenPos);

            if (seam || edgeRim) {
              px = 2;
            } else if (leftFace) {
              // Angled left striking end-grain face: concentric tree rings!
              const er = Math.hypot((u + halfLen - 5.2) * 0.85, vc * 0.82);
              const ring = (Math.round(er * 0.42) & 1) === 0;
              px = (ring && vc < 11) ? 1 : (bVal < (vc > 6 ? 11 : 6) ? 2 : 1);
            } else if (rightFace) {
              // Deep shadowed right striking end-grain face: tight cross-hatch rings
              const er = Math.hypot((u - halfLen + 5.2) * 0.85, vc * 0.82);
              const ring = (Math.round(er * 0.42) & 1) === 0;
              px = (ring && vc < -4) ? 1 : (bVal < 13 ? 2 : 1);
            } else if (topBevel) {
              // Crisp sunlit upper chamfer bevel
              px = (u < 14 || distSheen < 5.0) ? 1 : (bVal < 5 ? 2 : 1);
            } else if (botBevel) {
              // Deep underside bevel shadow
              px = (bVal < (u < -12 ? 12 : 15)) ? 2 : 1;
            } else {
              // Main hardwood face with bold flowing wood grain lines
              const wave = Math.sin(vc * 0.44 + Math.sin(u * 0.08) * 1.6);
              const grainLine = Math.abs(wave) > 0.78;
              let density = 6.2 + (u / halfLen) * 3.0 + (vc > 4 ? 2.5 : 0);
              if (distSheen < 4.8) density -= 5.2;
              px = (grainLine && distSheen >= 4.8) || bVal < density ? 2 : 1;
            }

            if (leftFace && impact > 0.5 && Math.abs(vc) < 5) px = 1;
          }
        }

        if (px) buf[row + x] = px;
      }
    }
  }

  function flushWithOutline() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v === 2) {
          data[i] = BLACK;
        } else if (v === 1) {
          data[i] = WHITE;
        } else {
          let hit = false;
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          else if (x > 2 && buf[i - 2]) hit = true;
          else if (y > 2 && buf[i - sz * 2]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const f = ((frame % 24) + 24) % 24;
    let angDeg;
    let impact = 0;
    if (f < 6) {
      angDeg = 28 + Math.sin((f / 6) * Math.PI * 0.5) * 14;
    } else if (f < 11) {
      const t = (f - 6) / 5;
      angDeg = 42 - t * t * 50;
    } else if (f < 14) {
      const t = (f - 11) / 3;
      angDeg = -8 + Math.sin(t * Math.PI) * 5;
      impact = 1 - t;
    } else {
      const t = (f - 14) / 10;
      const ease = 1 - Math.pow(1 - t, 2);
      angDeg = -8 + ease * 36;
    }

    const ang = (angDeg * Math.PI) / 180;
    const sheen = -40 + (f / 24) * 84;
    drawMallet(76, 86, ang, sheen, impact);

    // Crisp tap impact sparkles & wood-tap ticks near left striking face
    if (f >= 11 && f <= 15) {
      const k = f - 11;
      const ix = 29 - k * 3.0;
      const iy = 74 + k * 1.8;
      sparkle(ix, iy - 10, k <= 2 ? 6 : 4);
      pset(ix - 6, iy + 5, 1); pset(ix - 7, iy + 5, 2);
      pset(ix - 2, iy + 11, 1); pset(ix - 3, iy + 12, 2);
      if (k <= 2) {
        pset(ix + 2, iy - 21, 1);
        pset(ix - 8, iy - 2, 1);
      }
    }

    flushWithOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_carpenter_mallet_mono;
},
function(){
const acorn_lantern_wisp_mono = (() => {
  // どんぐり灯籠を提げる森火魔物　12fps・36コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const buf = new Uint8Array(sz * sz);

  function pset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6) return;
    buf[yi * sz + xi] = v;
  }

  function disc(cx, cy, r, fn) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof fn === "function" ? fn(dx / r, dy / r, d / r, x, y) : fn);
      }
    }
  }

  function flushWithOutline() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v === 2) {
          data[i] = BLACK;
        } else if (v === 1) {
          data[i] = WHITE;
        } else {
          let hit = false;
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          else if (x > 2 && buf[i - 2]) hit = true;
          else if (y > 2 && buf[i - sz * 2]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    const bob = Math.sin(ph) * 6.0;
    const flicker = Math.sin(ph * 3) * 1.6 + Math.cos(ph * 2) * 0.8;

    const cx = 77.5;
    const wy = 62.0 + bob * 0.85;

    // Curling ghostly flame tail rising softly above head
    for (let s = 0; s <= 40; s++) {
      const t = s / 40;
      const fx = cx - t * 13.0 + Math.sin(t * 5.2 - ph * 2) * (4.0 + t * 5.2);
      const fy = wy - 12.0 - t * 26.5;
      const fr = (1 - t) * 15.8 + 1.8;
      disc(fx, fy, fr, (u, v, d, x, y) => {
        if (d > 0.86) return u > 0.25 ? 2 : 1;
        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        const edgeShade = d > 0.62 && u > 0.0 ? 5.5 : 0.8;
        return bVal < edgeShade ? 2 : 1;
      });
    }

    // Chubby bright spectral forest spirit head/torso (luminous paper-white with crisp shading rim)
    disc(cx, wy, 26.8, (u, v, d, x, y) => {
      if (v > 0.50 && Math.abs(u) < 0.72) return 1; // lantern up-glow!
      const bVal = bayer[((y & 3) << 2) | (x & 3)];
      const rimShade = (u > 0.42 && v < 0.35) ? 5.2 : (d > 0.82 && u > 0.0) ? 7.5 : 0.0;
      return bVal < rimShade ? 2 : 1;
    });

    // Cute wispy flame ear tufts
    disc(cx - 24.5, wy - 3.2, 7.0, (_u, v, d) => d > 0.78 ? 2 : v > 0.5 ? 2 : 1);
    disc(cx + 24.5, wy - 3.2, 7.0, (_u, v, d) => d > 0.78 ? 2 : v > 0.5 ? 2 : 1);

    // Expressive adorable face (blinks happily at end of loop)
    const blink = (f >= 32 && f <= 34);
    for (const side of [-1, 1]) {
      const ex = cx + side * 9.8;
      const ey = wy + 1.2;
      if (blink) {
        for (let i = -4; i <= 4; i++) {
          pset(ex + i, ey, 2);
          pset(ex + i, ey + 1, 2);
        }
      } else {
        disc(ex, ey, 4.0, 2);
        disc(ex - 1.2, ey - 1.4, 1.3, 1);
      }
      // Delicate stippled cheek glow dashes
      pset(ex + side * 5.2, ey + 5.2, 2);
      pset(ex + side * 3.2, ey + 5.2, 2);
      pset(ex + side * 4.2, ey + 6.4, 2);
    }
    // Sweet cheerful smile clearly above acorn lantern!
    for (let i = -3; i <= 3; i++) {
      const sy = wy + 8.5 - (i * i) * 0.22;
      pset(cx + i, sy, 2);
      pset(cx + i, sy + 1, 2);
    }

    // --- Chestnut Acorn Lantern suspended snugly below spirit ---
    const lx = cx;
    const ly = 110.5 + bob * 0.85;

    // Short twin vertical side suspension cords tucked cleanly behind hands (no frown arch!)
    for (let y = Math.round(ly - 24); y <= Math.round(ly - 17); y++) {
      pset(lx - 13, y, 2); pset(lx - 12, y, 2);
      pset(lx + 12, y, 2); pset(lx + 13, y, 2);
    }

    // Tapered acorn lower shell with rich wood-grain engraved curving shade
    for (let oy = -13; oy <= 27; oy++) {
      const t = (oy + 13) / 40;
      const hw = t < 0.78
        ? 25.0 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.25) / 0.78, 2) * 0.62))
        : 20.2 * Math.max(0.08, (1 - t) / 0.22);
      for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
        const nx = ox / Math.max(1, hw);
        const xi = Math.round(lx + ox), yi = Math.round(ly + oy);
        const bVal = bayer[((yi & 3) << 2) | (xi & 3)];
        const border = Math.abs(ox) > hw - 1.6 || oy >= 25;
        const rimGlow = Math.abs(ox) < 12.2 && oy > -7 && oy < 11 && (Math.abs(ox) >= 9.6 || oy === -6 || oy === 9);
        const woodGrain = ((Math.round((nx * 9 + Math.sin(t * 4) * 1.2)) & 3) === 0);
        let px = 1;
        if (border) {
          px = 2;
        } else if (rimGlow) {
          px = 1; // bright warm rim around carved lantern cutout!
        } else {
          const density = nx < -0.52 ? 4.2 : nx < -0.10 ? 8.0 : nx < 0.38 ? 11.5 : 14.5;
          px = (bVal < density || (woodGrain && nx > -0.35)) ? 2 : 1;
        }
        pset(xi, yi, px);
      }
    }

    // Carved lantern chamber glowing with lively white flickering fire inside dark alcove!
    for (let oy = -6; oy <= 10; oy++) {
      const hw = oy <= -4 || oy >= 8 ? 9.4 : 11.8;
      for (let ox = -Math.floor(hw); ox <= Math.floor(hw); ox++) {
        const dx = ox + flicker * 0.65;
        const dy = oy - 1.5;
        const dist = Math.hypot(dx * 0.85, dy * 1.1);
        const border = Math.abs(ox) >= hw - 1.0 || oy === -6 || oy === 10;
        let px = 2;
        if (!border) {
          if (dist < 6.4 + flicker * 0.5) px = 1;
          else if (dist < 8.6 + flicker * 0.4) px = (bayer[(((Math.round(ly + oy)) & 3) << 2) | ((Math.round(lx + ox)) & 3)] < 5) ? 2 : 1;
        }
        pset(lx + ox, ly + oy, px);
      }
    }
    // Thin carved vertical wooden lattice bar across middle of lantern flame
    for (let oy = -6; oy <= 10; oy++) {
      pset(lx, ly + oy, 2);
    }
    // Tiny glowing side slits on shell
    for (const side of [-1, 1]) {
      for (let oy = 1; oy <= 7; oy++) {
        pset(lx + side * 15.5, ly + oy, 1);
        pset(lx + side * 16.5, ly + oy, 2);
      }
    }

    // Deep iconic woodcut diamond cross-hatched acorn cap lid!
    for (let oy = -24; oy <= -9; oy++) {
      const t = (oy + 24) / 15;
      const hw = 28.5 * Math.sqrt(Math.max(0.08, 1 - Math.pow(1 - t, 2) * 0.85));
      for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
        const xi = Math.round(lx + ox), yi = Math.round(ly + oy);
        const nx = ox / Math.max(1, hw);
        const diag1 = ((Math.round(ox + oy) % 6) === 0) || ((Math.round(ox + oy) % 6) === 1);
        const diag2 = ((Math.round(ox - oy) % 6) === 0);
        const border = oy <= -23 || oy >= -10 || Math.abs(ox) >= hw - 1.5;
        let px = 1;
        if (border) px = 2;
        else if (diag1 || diag2 || (nx > 0.35 && ((ox + oy) & 1) === 0)) px = 2;
        pset(xi, yi, px);
      }
    }

    // Cute tiny white spirit hands hugging sides of acorn cap
    disc(cx - 22.5, ly - 11.5, 6.4, (_u, v, d) => d > 0.78 ? 2 : v > 0.55 ? 2 : 1);
    disc(cx + 22.5, ly - 11.5, 6.4, (_u, v, d) => d > 0.78 ? 2 : v > 0.55 ? 2 : 1);

    // Floating crisp black-outlined white ember motes
    const motes = [
      { x: 34, off: 0.0, amp: 4.8 },
      { x: 118, off: 0.33, amp: -4.4 },
      { x: 46, off: 0.67, amp: 3.4 },
      { x: 110, off: 0.82, amp: -3.6 }
    ];
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const p = ((f / 36) + m.off) % 1;
      const mx = m.x + Math.sin(p * Math.PI * 2) * m.amp;
      const my = 122 - p * 96;
      if (p > 0.08 && p < 0.92) {
        const r = (p > 0.2 && p < 0.62) ? 2.6 : 1.8;
        disc(mx, my, r + 1.0, 2);
        disc(mx, my, r - 0.3, 1);
      }
    }

    flushWithOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return acorn_lantern_wisp_mono;
},
function(){
const barista_latte_pourer_mono = (() => {
  // ラテアートを描く笑顔のバリスタ　12fps・36コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const buf = new Uint8Array(sz * sz);

  function pset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= sz - 5 || yi < 5 || yi >= sz - 5) return;
    buf[yi * sz + xi] = v;
  }

  function rect(x, y, w, h, v) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) pset(x + i, y + j, v);
  }

  function disc(cx, cy, r, fn) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof fn === "function" ? fn(dx / r, dy / r, d / r, x, y) : fn);
      }
    }
  }

  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) pset(x, y, typeof fn === "function" ? fn(u, v, Math.sqrt(d), x, y) : fn);
      }
    }
  }

  function flushWithOutline() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v === 2) {
          data[i] = BLACK;
        } else if (v === 1) {
          data[i] = WHITE;
        } else {
          let hit = false;
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          else if (x > 2 && buf[i - 2]) hit = true;
          else if (y > 2 && buf[i - sz * 2]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const f = ((frame % 36) + 36) % 36;
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.8);
    const tilt = Math.sin(ph) * 0.08;

    const bx = 50;
    const by = bob;

    // Legs / slate trousers + dark shoes
    for (let y = 117; y <= 135; y++) {
      for (let x = bx - 15; x <= bx - 2; x++) {
        pset(x, y, bayer[((y & 3) << 2) | (x & 3)] < (x < bx - 11 ? 8 : 13) ? 2 : 1);
      }
      for (let x = bx + 2; x <= bx + 15; x++) {
        pset(x, y, bayer[((y & 3) << 2) | (x & 3)] < (x < bx + 8 ? 11 : 15) ? 2 : 1);
      }
    }
    rect(bx - 17, 134, 17, 6, 2);
    rect(bx + 2, 134, 17, 6, 2);
    rect(bx - 15, 135, 6, 1, 1);
    rect(bx + 4, 135, 6, 1, 1);

    // Crisp cream rolled-sleeve shirt torso
    for (let y = 66 + by; y <= 120; y++) {
      const hw = 22 + (y > 92 ? 2 : 0);
      for (let x = bx - hw; x <= bx + hw; x++) {
        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        pset(x, y, (x > bx + 8 && bVal < 5) ? 2 : 1);
      }
    }
    // Shirt collar V-neck
    rect(bx - 9, 64 + by, 18, 6, 1);
    rect(bx - 9, 64 + by, 2, 6, 2);
    rect(bx + 7, 64 + by, 2, 6, 2);

    // Crisp engraved canvas cafe apron (midtone so trousers below stay darker and clearly distinct!)
    rect(bx - 13, 66 + by, 5, 14, 2);
    rect(bx + 8, 66 + by, 5, 14, 2);
    for (let y = 75 + by; y <= 122; y++) {
      const hw = y < 92 + by ? 13 : 20;
      for (let x = bx - hw; x <= bx + hw; x++) {
        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        const border = x === bx - hw || x === bx + hw || y === 75 + by || y === 122;
        const hem = y === 120 || y === 121;
        const waist = y === 90 + by || y === 91 + by;
        const pocketRim = y >= 98 && y <= 112 && (x === bx - 11 || x === bx + 10 || y === 98 || y === 112);
        const stitch = (y === 100 && x >= bx - 9 && x <= bx + 8 && (x & 3) < 2);
        const shade = x < bx - hw + 5 ? 4.5 : x < bx + 4 ? 7.8 : 11.2;
        const px = (border || waist || pocketRim || stitch) ? 2 : (hem ? 1 : (bVal < shade ? 2 : 1));
        pset(x, y, px);
      }
    }
    // Bright apron brass rivets & tucked white cafe towel
    disc(bx - 10, 78 + by, 1.8, 1);
    disc(bx + 10, 78 + by, 1.8, 1);
    for (let y = 92 + by; y <= 110 + by; y++) {
      for (let x = bx - 22; x <= bx - 16; x++) {
        pset(x, y, (x === bx - 22 || x === bx - 16 || y === 110 + by) ? 2 : 1);
      }
    }

    // Smiling barista head
    const hx = bx, hy = 44 + by;
    // Back dark hair volume with white engraved shine strands
    ellipse(hx - 2, hy - 2, 24.5, 23.2, (u, v, _d, x, y) => {
      const strand = Math.abs(Math.sin(u * 8 + v * 3)) < 0.14 && v < 0.2;
      return strand ? 1 : (bayer[((y & 3) << 2) | (x & 3)] < (v < -0.35 ? 11 : 15) ? 2 : 1);
    });
    // Warm smiling paper-white face
    ellipse(hx + 3.2, hy + 2.6, 19.2, 18.0, (u, v, d, x, y) => {
      if (d > 0.90) return 2;
      const shade = (u > 0.55 || v > 0.62) ? 3.5 : 0;
      return bayer[((y & 3) << 2) | (x & 3)] < shade ? 2 : 1;
    });
    // Swept bangs & dark cafe visor cap
    ellipse(hx, hy - 11.5, 21.0, 11.2, (u, v, _d, x, y) => {
      return (v < -0.35 && u < 0.05 && ((x + y) & 3) === 0) ? 1 : 2;
    });
    rect(hx - 11, hy - 22, 26, 9, 2);
    rect(hx - 8, hy - 20, 14, 3, 1); // bright cap crown highlight
    rect(hx + 11, hy - 16, 17, 4, 2); // visor brim
    rect(hx + 12, hy - 16, 13, 1, 1);

    // Expressive happy crescent eyes
    const ey = hy + 2;
    for (const ex of [hx - 2, hx + 13]) {
      pset(ex - 2, ey + 2, 2); pset(ex - 1, ey, 2); pset(ex, ey, 2);
      pset(ex + 1, ey, 2); pset(ex + 2, ey + 2, 2);
      pset(ex - 1, ey + 1, 2); pset(ex + 1, ey + 1, 2);
    }
    // Delicate rosy cheek stipples
    for (const cx2 of [hx - 6, hx + 15]) {
      pset(cx2, ey + 6, 2); pset(cx2 + 2, ey + 6, 2); pset(cx2 + 1, ey + 8, 2);
    }
    // Big cheerful smile
    pset(hx + 4, ey + 9, 2); pset(hx + 5, ey + 10, 2); pset(hx + 6, ey + 10, 2);
    pset(hx + 7, ey + 10, 2); pset(hx + 8, ey + 9, 2);

    // Left arm reaching forward holding white ceramic mug (clean two-pass rounded sleeve)
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      disc(bx + 20 + u * 20, 81 + by + u * 2, 5.8, 2);
    }
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      disc(bx + 20 + u * 20, 81 + by + u * 2, 4.1, 1);
    }
    for (let s = 0; s <= 10; s++) {
      const u = s / 10;
      disc(bx + 36 + u * 10, 83 + by + u * 1, 4.3, 2);
    }
    for (let s = 0; s <= 10; s++) {
      const u = s / 10;
      disc(bx + 36 + u * 10, 83 + by + u * 1, 2.9, 1);
    }

    const mx = 104, my = 101;
    disc(mx - 17, my + 4, 6.2, (_u, v, d) => d > 0.78 ? 2 : v > 0.55 ? 2 : 1);

    // Chunky white ceramic mug + saucer
    for (let a = -65; a <= 65; a += 6) {
      const ar = (a * Math.PI) / 180;
      disc(mx + 14.5 + Math.cos(ar) * 9.8, my + 2.2 + Math.sin(ar) * 9.8, 3.0, (_u, _v, d) => d > 0.65 ? 2 : (a < 15 ? 1 : 2));
    }
    for (let y = my - 11; y <= my + 17; y++) {
      for (let x = mx - 15; x <= mx + 15; x++) {
        const nx = (x - mx) / 15;
        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        const border = Math.abs(nx) > 0.90 || y === my + 17;
        const d = nx < -0.15 ? 0 : nx < 0.35 ? 1.8 : nx < 0.7 ? 4.8 : 8.5;
        pset(x, y, (border || bVal < d) ? 2 : 1);
      }
    }
    // Mug saucer
    ellipse(mx, my + 20.5, 23.0, 5.8, (_u, v, d, x, y) => {
      if (d > 0.85) return 2;
      return v < -0.15 ? 1 : (bayer[((y & 3) << 2) | (x & 3)] < 10 ? 2 : 1);
    });
    // Dark espresso pool with blooming white latte-art heart!
    ellipse(mx, my - 11.2, 14.2, 6.2, (_u, _v, d) => d > 0.86 ? 1 : 2);
    const pulse = 0.78 + 0.22 * Math.sin(ph);
    ellipse(mx, my - 10.6, 8.6 * pulse, 3.3 * pulse, 1);
    disc(mx - 2.6 * pulse, my - 12.2, 2.7 * pulse, 1);
    disc(mx + 2.6 * pulse, my - 12.2, 2.7 * pulse, 1);

    // Right arm raised holding tilted stainless steel frothing pitcher (clean two-pass rounded sleeve)
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      disc(bx + 18 + u * 30, 72 + by - u * 10, 5.4, 2);
    }
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      disc(bx + 18 + u * 30, 72 + by - u * 10, 3.8, 1);
    }

    const px = 115.5, py = 60.5 + by * 0.6;
    const pAng = -0.62 + tilt;
    const ca = Math.cos(pAng), sa = Math.sin(pAng);
    for (let s = 0; s <= 22; s++) {
      const a = -1.2 + (s / 22) * 2.4;
      const lx = 12.8 + Math.cos(a) * 8.4;
      const ly = Math.sin(a) * 9.2;
      disc(px + lx * ca - ly * sa, py + lx * sa + ly * ca, 2.5, (_u, _v, d) => d > 0.65 ? 2 : 1);
    }
    for (let oy = -20; oy <= 20; oy++) {
      for (let ox = -24; ox <= 18; ox++) {
        const lx = ox * ca + oy * sa;
        const ly = -ox * sa + oy * ca;
        const inBody = Math.abs(lx) <= 12.8 && Math.abs(ly) <= 13.5;
        const inSpout = lx >= -20.8 && lx < -11.5 && ly >= -13.5 && ly <= -4.4 + (lx + 20.8) * 0.35;
        if (inBody || inSpout) {
          const bVal = bayer[(((Math.round(py + oy)) & 3) << 2) | ((Math.round(px + ox)) & 3)];
          let v = 1;
          if (Math.abs(ly) > 12.0 || (inBody && Math.abs(lx) > 11.4)) v = 2;
          else if (ly < -1.0 || (Math.abs(lx + 3.2) < 2.6 && !inSpout)) v = 1;
          else v = bVal < (ly < 6.5 ? 3.8 : 9.5) ? 2 : 1;
          pset(px + ox, py + oy, v);
        }
      }
    }
    disc(px + 14.0, py - 4.2, 5.4, (_u, v, d) => d > 0.78 ? 2 : v > 0.55 ? 2 : 1);

    // Streaming white milk pouring from spout into mug with crisp ink edge
    const spX = 98.5, spY = 60.5 + by * 0.5;
    for (let y = Math.floor(spY); y <= my - 11; y++) {
      const u = (y - spY) / Math.max(1, my - 11 - spY);
      const sx = spX + Math.sin(u * 1.6) * 2.6 + u * 4.5;
      pset(sx - 2, y, 2);
      pset(sx - 1, y, 1);
      pset(sx, y, 1);
      pset(sx + 1, y, 1);
      pset(sx + 2, y, 2);
      if (((Math.round(y * 0.6 - f * 1.4)) & 3) === 0) pset(sx + 3, y, 2);
    }
    // Splash droplets near mug foam
    if ((f & 3) < 2) disc(mx - 4.5, my - 15.5, 1.8, 1);
    else disc(mx + 4.5, my - 15.5, 1.8, 1);

    // Aromatic curling black-outlined white steam puffs rising above mug
    for (let i = 0; i < 3; i++) {
      const st = (t + i / 3) % 1;
      const sx = mx + 11 + Math.sin(st * Math.PI * 2 + i) * 6.0;
      const sy = my - 22 - st * 38;
      if (sy < 24) continue;
      const r = st < 0.4 ? 3.5 : st < 0.75 ? 2.8 : 1.9;
      disc(sx, sy, r + 1.0, 2);
      disc(sx, sy, Math.max(0.8, r - 0.2), 1);
    }

    flushWithOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barista_latte_pourer_mono;
},
function(){
const chat_bubble_typing_ui_mono = (() => {
  // 三点が弾む入力中チャット吹き出し　12fps・36コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const buf = new Uint8Array(sz * sz);

  function pset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= sz - 5 || yi < 5 || yi >= sz - 5) return;
    buf[yi * sz + xi] = v;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) pset(x, y, typeof fn === "function" ? fn(u, v, Math.sqrt(d), x, y) : fn);
      }
    }
  }

  function flushWithOutline() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v === 2) {
          data[i] = BLACK;
        } else if (v === 1) {
          data[i] = WHITE;
        } else {
          let hit = false;
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          else if (x > 2 && buf[i - 2]) hit = true;
          else if (y > 2 && buf[i - sz * 2]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const f = ((frame % 36) + 36) % 36;
    const t = f / 36;
    const breathe = Math.round(Math.sin(t * Math.PI * 2) * 1.6);

    // Bold engraved pill-shaped speech bubble (x=16..139, y=28..110) + tail to y=132
    const bx = 16, by = 28 + breathe, bw = 124, bh = 82, r = 29;
    const cx = bx + bw * 0.5, cy = by + bh * 0.5;
    const hw = bw * 0.5 - r, hh = bh * 0.5 - r;

    for (let y = by - 1; y <= by + bh + 1; y++) {
      for (let x = bx - 1; x <= bx + bw + 1; x++) {
        const dx = Math.max(Math.abs(x + 0.5 - cx) - hw, 0);
        const dy = Math.max(Math.abs(y + 0.5 - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const vn = (y - by) / bh;
          const un = (x - bx) / bw;
          const bVal = bayer[((y & 3) << 2) | (x & 3)];
          let px = 1;
          if (d > r - 2.6) {
            px = 2; // crisp inner engraved border rim
          } else if (vn < 0.08 && un > 0.14 && un < 0.86) {
            px = 1; // bright top bevel highlight
          } else if (vn >= 0.12 && vn <= 0.23 && un >= 0.12 && un <= 0.56 && d < r - 4.5) {
            px = 1; // glossy curved pill reflection arc!
          } else if (vn > 0.88) {
            px = 2; // tactile deep underside lip
          } else {
            // Balanced mid-dark Bayer tone so the 3 white bouncing dots POP crisply!
            const density = 7.0 + vn * 6.8 + (d > r - 5.2 && un > 0.72 ? 3.5 : 0);
            px = bVal < density ? 2 : 1;
          }
          pset(x, y, px);
        }
      }
    }

    // Curved bottom-left speech tail matching bubble shade
    for (let y = by + bh - 8; y <= by + bh + 22; y++) {
      const ty = (y - (by + bh - 8)) / 30;
      const xLeft = 38 - ty * 15.0 + ty * ty * 4.4;
      const xRight = 68 - ty * 38.5 + ty * ty * 5.6;
      for (let x = Math.floor(xLeft); x <= Math.ceil(xRight); x++) {
        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        const border = x <= xLeft + 2.2 || x >= xRight - 2.2 || y >= by + bh + 20;
        const px = border ? 2 : (bVal < (9.5 + ty * 5.5) ? 2 : 1);
        pset(x, y, px);
      }
    }

    // Subtle gliding white highlight streak across upper rim
    const glX = 36 + ((t * 1.4) % 1) * 84;
    if (glX >= 32 && glX <= 118) {
      for (let i = 0; i < 7; i++) pset(glX + i, by + 5, 1);
      for (let i = 1; i < 6; i++) pset(glX + i, by + 6, 1);
    }

    // Three plump paper-white bouncing dots hopping left -> middle -> right!
    const baseY = cy + 5.0;
    const dotXs = [48.0, 78.0, 108.0];
    for (let i = 0; i < 3; i++) {
      const local = ((f - i * 11 + 36) % 36) / 14;
      let jump = 0;
      let sq = 0;
      if (local >= 0 && local <= 1) {
        jump = Math.sin(local * Math.PI) * 17.5;
        if (local < 0.14 || local > 0.86) sq = 1.6;
        else sq = -1.1 * Math.sin(local * Math.PI);
      }

      const dx = dotXs[i];
      const dy = baseY - jump;
      const rx = 10.2 + sq;
      const ry = 10.2 - sq;

      // Grounded shadow oval resting inside bubble to dramatize hop height
      ellipse(dx, baseY + 10.0, Math.max(4.5, 9.0 - jump * 0.25), 3.0, 2);

      // Crisp black-outlined bright white typing dot with subtle lower crescent shade
      ellipse(dx, dy, rx + 2.0, ry + 2.0, 2);
      ellipse(dx, dy, rx, ry, (u, v, _d, x, y) => {
        if (v > 0.62 && u > -0.4) return bayer[((y & 3) << 2) | (x & 3)] < 7.5 ? 2 : 1;
        return 1;
      });
    }

    flushWithOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chat_bubble_typing_ui_mono;
},
function(){
const chinchilla_dust_roll_mono = (() => {
  // もふもふ灰色の丸いチンチラ　12fps・24コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const buf = new Uint8Array(sz * sz);

  function pset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= sz - 5 || yi < 5 || yi >= sz - 5) return;
    buf[yi * sz + xi] = v;
  }

  function disc(cx, cy, r, fn) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof fn === "function" ? fn(dx / r, dy / r, d / r, x, y) : fn);
      }
    }
  }

  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) pset(x, y, typeof fn === "function" ? fn(u, v, Math.sqrt(d), x, y) : fn);
      }
    }
  }

  function flushWithOutline() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v === 2) {
          data[i] = BLACK;
        } else if (v === 1) {
          data[i] = WHITE;
        } else {
          let hit = false;
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          else if (x > 2 && buf[i - 2]) hit = true;
          else if (y > 2 && buf[i - sz * 2]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const f = ((frame % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    const tremble = Math.sin(ph * 4) * 2.0 + Math.sin(ph) * 1.8;
    const bounce = Math.abs(Math.sin(ph * 2)) * 3.0;
    const tailSwish = Math.sin(ph * 2) * 4.8;
    const earTwitch = Math.sin(ph * 2 + 0.6) * 2.4;

    const cx = 69.5 + tremble;
    const cy = 88.0 - bounce;

    // Big fluffy curling plumed tail rising behind right side
    for (let s = 0; s <= 32; s++) {
      const t = s / 32;
      const tx = 91 + t * 30.5 + Math.sin(t * 2.2) * 5.2 + tailSwish * t * 0.9;
      const ty = 115 - t * 50.5 - Math.sin(t * 1.5) * 8.6 + Math.abs(tailSwish) * 0.5;
      const tr = 10.2 + Math.sin(t * Math.PI) * 8.4 + (t > 0.72 ? -3.0 * (t - 0.72) / 0.28 : 0);
      disc(tx, ty, tr, (u, v, d, x, y) => {
        if (d > 0.88) return 2;
        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        const streak = (((Math.round((u + v) * 3.5 + s * 0.5)) % 5) === 0);
        const shade = (0.44 - (-0.42 * u - 0.48 * v + (1 - d) * 0.24)) * 9.5;
        return (bVal < shade || (streak && u > 0.05)) ? 2 : 1;
      });
    }

    // Big velvety round ears behind head
    for (const side of [-1, 1]) {
      const ex = cx + side * 26.8;
      const ey = cy - 38.5 + (side === -1 ? earTwitch : -earTwitch * 0.6);
      ellipse(ex, ey, 19.0, 21.5, (u, v, d, x, y) => {
        if (d > 0.88) return 2;
        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        const shade = (v < -0.2 && u * side < 0.2) ? 4.5 : (v > 0.35 ? 11.5 : 8.5);
        return bVal < shade ? 2 : 1;
      });
      // Soft luminous inner ear hollow
      ellipse(ex + side * 1.2, ey + 1.8, 11.4, 13.6, (u, v, d, x, y) => {
        if (d > 0.88) return 2;
        const shade = (u * side < -0.22) ? 4.5 : 0.8;
        return bayer[((y & 3) << 2) | (x & 3)] < shade ? 2 : 1;
      });
    }

    // Cute tiny hind feet peeking beneath belly
    ellipse(cx - 18.8, 130.0, 11.0, 6.2, (_u, v, d) => (d > 0.78 || v > 0.4) ? 2 : 1);
    ellipse(cx + 18.8, 130.0, 11.0, 6.2, (_u, v, d) => (d > 0.78 || v > 0.4) ? 2 : 1);

    // Chubby round pear-shaped silky gray body with balanced fur halftone
    ellipse(cx, cy + 16.5, 38.0, 30.2, (u, v, d, x, y) => {
      if (d > 0.93) return 2;
      const bVal = bayer[((y & 3) << 2) | (x & 3)];
      const shade = (0.52 - (-0.36 * u - 0.46 * v + (1 - d) * 0.28)) * 8.6;
      return bVal < shade ? 2 : 1;
    });

    // Plush pure paper-white oval belly
    ellipse(cx, cy + 23.0, 23.8, 19.2, (u, v, d, x, y) => {
      const shade = (v > 0.56 || u > 0.65) ? 3.5 : 0;
      if (d > 0.90 && v > 0.2) return 2;
      return bayer[((y & 3) << 2) | (x & 3)] < shade ? 2 : 1;
    });

    // Fluffy round head overlapping torso smoothly
    ellipse(cx, cy - 13.0, 34.8, 28.0, (u, v, d, x, y) => {
      if (d > 0.92 && v < 0.7) return 2;
      const bVal = bayer[((y & 3) << 2) | (x & 3)];
      const shade = (0.50 - (-0.36 * u - 0.50 * v + (1 - d) * 0.30)) * 9.8;
      return bVal < shade ? 2 : 1;
    });
    // Forehead fur tuft
    ellipse(cx - 2.0, cy - 39.0, 8.8, 4.8, (_u, v, d) => (d > 0.78 && v < 0.3) ? 2 : 1);

    // Pale fluffy muzzle cheeks
    ellipse(cx - 8.8, cy - 4.4, 11.4, 8.2, 1);
    ellipse(cx + 8.8, cy - 4.4, 11.4, 8.2, 1);

    // Big glossy adorable black eyes with crisp twin catchlights
    for (const side of [-1, 1]) {
      const ex = cx + side * 15.8;
      const ey = cy - 15.0;
      disc(ex, ey, 6.8, 2);
      disc(ex - 2.2, ey - 2.2, 2.0, 1);
      pset(ex + 2.2, ey + 2.2, 1);
      // Cute cheek stipple ticks
      pset(ex + side * 7.2, ey + 6.0, 2);
      pset(ex + side * 5.2, ey + 6.0, 2);
      pset(ex + side * 6.2, ey + 7.5, 2);
    }

    // Tiny button nose & sweet w-mouth
    disc(cx, cy - 5.2, 3.2, (_u, v, d) => d > 0.65 ? 2 : (v < -0.15 ? 1 : 2));
    pset(cx - 2, cy - 1.0, 2); pset(cx - 1, cy - 1.0, 2);
    pset(cx, cy - 2.0, 2);
    pset(cx + 1, cy - 1.0, 2); pset(cx + 2, cy - 1.0, 2);

    // Fluttering whiskers
    const wk = Math.round(Math.sin(ph * 4) * 1.4);
    for (let i = 0; i < 10; i++) {
      const yOff = i > 5 ? 2 : 0;
      pset(cx - 23 - i, cy - 5.5 + yOff + wk, 2);
      pset(cx - 23 - i, cy - 1.0 + yOff - wk, 2);
      pset(cx + 23 + i, cy - 5.5 + yOff + wk, 2);
      pset(cx + 23 + i, cy - 1.0 + yOff - wk, 2);
    }

    // Tiny fluffy arms & adorable clasped hands at chest center
    const pawBob = Math.sin(ph * 4) * 2.4;
    ellipse(cx - 13.6, cy + 10.6 + pawBob * 0.5, 10.2, 7.0, (_u, v, d, x, y) => {
      if (d > 0.84) return 2;
      return bayer[((y & 3) << 2) | (x & 3)] < (v < 0 ? 3.0 : 8.5) ? 2 : 1;
    });
    ellipse(cx + 13.6, cy + 10.6 + pawBob * 0.5, 10.2, 7.0, (_u, v, d, x, y) => {
      if (d > 0.84) return 2;
      return bayer[((y & 3) << 2) | (x & 3)] < (v < 0 ? 3.0 : 8.5) ? 2 : 1;
    });
    disc(cx - 4.6, cy + 11.4 + pawBob, 5.0, (_u, _v, d) => d > 0.72 ? 2 : 1);
    disc(cx + 4.6, cy + 11.4 + pawBob, 5.0, (_u, _v, d) => d > 0.72 ? 2 : 1);
    for (let oy = -3; oy <= 3; oy++) pset(cx, cy + 11 + pawBob + oy, 2);

    // Joyful wiggle motion ticks
    if ((f % 6) < 3) {
      for (let i = 0; i < 4; i++) {
        pset(cx - 42 - i, cy - 24 + i, 2); pset(cx - 41 - i, cy - 24 + i, 1);
        pset(cx + 40 + i, cy - 48 + i, 2); pset(cx + 41 + i, cy - 48 + i, 1);
      }
    } else {
      for (let i = 0; i < 4; i++) {
        pset(cx - 40 - i, cy - 33, 2);
        pset(cx + 42 + i, cy - 37, 2);
      }
    }

    flushWithOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinchilla_dust_roll_mono;
},
function(){
const glazed_mitarashi_bowl_mono = (() => {
  // とろり餡かけの焼きみたらし団子　12fps・36コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const buf = new Uint8Array(sz * sz);

  function pset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= sz - 5 || yi < 5 || yi >= sz - 5) return;
    buf[yi * sz + xi] = v;
  }

  function disc(cx, cy, r, fn) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof fn === "function" ? fn(dx / r, dy / r, d / r, x, y) : fn);
      }
    }
  }

  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) pset(x, y, typeof fn === "function" ? fn(u, v, Math.sqrt(d), x, y) : fn);
      }
    }
  }

  function drawDangoBall(dx, dy, r, sheenShift, charBias) {
    disc(dx, dy, r, (u, v, d, x, y) => {
      if (d > 0.90) return 2; // crisp spherical ink rim
      const bVal = bayer[((y & 3) << 2) | (x & 3)];

      // Base plump toasted mochi belly (crisp white top-left, gentle lower shade)
      const light = -0.35 * u - 0.55 * v + (1 - d) * 0.42;
      let px = bVal < (0.36 - light) * 9.5 ? 2 : 1;

      // Savory grill char kiss-marks on side
      const cDist = Math.hypot(u - charBias, v - 0.14);
      if (cDist < 0.34) px = (cDist < 0.19 || ((x + y) & 1) === 0) ? 2 : 1;

      // Thick glossy engraved mitarashi glaze cap flowing over top & dripping!
      const drip = Math.sin(u * 6.5 + charBias * 4) * 0.16 + Math.cos(u * 3.1) * 0.08;
      if (v < 0.08 + drip) {
        const dripEdge = Math.abs(v - (0.08 + drip)) < 0.11;
        if (dripEdge) px = 2;
        else px = bVal < 9.2 ? 2 : 1;
      }

      // Bold moving wet syrupy white specular highlight arc!
      const su = u + 0.30 - sheenShift * 0.20;
      const sv = v + 0.40;
      if (Math.hypot(su * 0.85, sv * 1.30) < 0.36) {
        px = 1;
      }
      return px;
    });
  }

  function flushWithOutline() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v === 2) {
          data[i] = BLACK;
        } else if (v === 1) {
          data[i] = WHITE;
        } else {
          let hit = false;
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          else if (x > 2 && buf[i - 2]) hit = true;
          else if (y > 2 && buf[i - sz * 2]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const f = ((frame % 36) + 36) % 36;
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const sh = Math.sin(ph);

    const cx = 77.5;

    // Foot ring
    ellipse(cx, 130.5, 29.5, 8.8, (_u, v, d) => (d > 0.85 || v > 0.2) ? 2 : 1);

    // Rounded stoneware ceramic bowl body with wheel-thrown grooves & speckles
    for (let y = 78; y <= 129; y++) {
      const vt = (y - 78) / 51;
      const hw = 60.0 * Math.sqrt(Math.max(0.18, 1 - Math.pow(vt, 1.85) * 0.72));
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x + 0.5 - cx) / hw;
        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        const border = Math.abs(nx) > 0.94;
        const groove = (y === 89 || y === 103 || y === 116);
        const speck = ((x * 13 + y * 19) & 63) === 0;
        let density = nx < -0.58 ? 4.8 : nx < -0.15 ? 8.8 : nx < 0.45 ? 12.2 : 15.0;
        if (groove) density -= 4.5;
        let px = (border || bVal < density) ? 2 : 1;
        if (speck && !border) px = 1;
        if (y === 90 && nx < 0.12) px = 1;
        pset(x, y, px);
      }
    }

    // Thick cream-rimmed opening ellipse
    ellipse(cx, 79.0, 60.0, 22.0, (_u, _v, d) => d > 0.89 ? 1 : 2);

    // Glossy pooled amber mitarashi sauce inside bowl
    ellipse(cx, 81.0, 52.5, 17.8, (u, v, d, x, y) => {
      if (d > 0.90) return 2;
      const wave = Math.sin(u * 5.0 + ph) * 0.18 + Math.cos(v * 6.0 - ph) * 0.14;
      const bVal = bayer[((y & 3) << 2) | (x & 3)];
      return bVal < (10.5 + wave * 6.5) ? 2 : 1;
    });
    // Animated bright wet sauce glint line
    const glX = Math.round(cx - 22 + Math.sin(ph) * 11);
    for (let i = 0; i < 9; i++) pset(glX + i, 89, 1);

    // Plump glazed dango nestled inside bowl sauce
    drawDangoBall(54, 74, 18.0, sh, -0.35);
    drawDangoBall(101, 72, 17.5, -sh * 0.8, 0.32);
    drawDangoBall(77.5, 79.5, 18.8, sh * 0.6, 0.12);

    // Diagonal bamboo skewer resting across bowl
    for (let s = 0; s <= 104; s++) {
      const u = s / 104;
      const sx = 19 + u * 107;
      const sy = 87.5 - u * 40.5;
      pset(sx, sy - 1, 2);
      pset(sx, sy, 1);
      pset(sx, sy + 1, 1);
      pset(sx, sy + 2, 2);
    }

    // Hero trio of skewered mitarashi dango balls
    drawDangoBall(62.5, 64.5, 18.5, sh, 0.25);
    drawDangoBall(88.5, 54.5, 18.0, sh * 0.85, -0.30);
    drawDangoBall(114.0, 45.8, 17.0, sh * 0.7, 0.18);

    // Bamboo tip sticking slightly upper-right
    for (let s = 0; s <= 9; s++) {
      const sx = 127 + s, sy = 40.2 - s * 0.4;
      pset(sx, sy - 1, 2);
      pset(sx, sy, 1);
      pset(sx, sy + 1, 2);
    }

    // Slow syrupy glaze drip hanging off front dango
    const dripLen = 4.5 + Math.sin(ph) * 3.0;
    for (let oy = 0; oy <= Math.ceil(dripLen); oy++) {
      pset(77, 92 + oy, 2);
      pset(78, 92 + oy, 2);
      pset(79, 92 + oy, 2);
    }
    disc(78, 92 + dripLen + 1, 2.2, (_u, _v, d) => d > 0.65 ? 2 : 1);

    // Front bowl lip curve cleanly holding the inner pool
    for (let x = 29; x <= 126; x++) {
      const dx = (x - cx) / 60.0;
      const arcY = 79.0 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 22.0;
      if (Math.abs(dx) < 0.92) {
        const yi = Math.round(arcY);
        pset(x, yi - 1, 2);
        pset(x, yi, 1);
        pset(x, yi + 1, 1);
        pset(x, yi + 2, 2);
      }
    }

    // Three curling black-outlined white steam wisps rising lazily
    for (let i = 0; i < 3; i++) {
      const st = (t + i / 3) % 1;
      const baseX = i === 0 ? 48 : i === 1 ? 77 : 108;
      const sx = baseX + Math.sin(st * Math.PI * 2 + i * 1.3) * 6.5;
      const sy = 43 - st * 25;
      if (sy < 18) continue;
      const r = st < 0.35 ? 4.0 : st < 0.7 ? 3.1 : 2.1;
      disc(sx, sy, r + 1.1, 2);
      disc(sx, sy, Math.max(0.8, r - 0.1), 1);
    }

    flushWithOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glazed_mitarashi_bowl_mono;
},
function(){
const peace_sign_v_hand_mono = (() => {
  // 元気いっぱいのピースサイン手元　12fps・24コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const buf = new Uint8Array(sz * sz);
  const grp = new Uint8Array(sz * sz);

  function pset(x, y, v, g = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= sz - 5 || yi < 5 || yi >= sz - 5) return;
    const i = yi * sz + xi;
    buf[i] = v;
    grp[i] = g;
  }

  function rotPt(x, y, cx, cy, ca, sa) {
    const dx = x - cx, dy = y - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }

  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r - 1; d <= r + 1; d++) {
      pset(xi + d, yi, 2, 9);
      pset(xi, yi + d, 2, 9);
    }
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= 2) pset(xi + ox, yi + oy, 2, 9);
      }
    }
    for (let d = -r + 1; d <= r - 1; d++) {
      pset(xi + d, yi, 1, 9);
      pset(xi, yi + d, 1, 9);
    }
    pset(xi, yi, 1, 9);
  }

  function capsule(x0, y0, x1, y1, r, g = 1, nailTip = false) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const bVal = bayer[((y & 3) << 2) | (x & 3)];
          const side = ((px - qx) * 0.72 + (py - qy) * 0.48) / Math.max(0.5, r);
          let v = 1;
          if (d > r - 1.5) v = 2;
          else if (nailTip && t > 0.85 && d < r * 0.68) v = (d > r * 0.54) ? 2 : 1;
          else if (Math.abs(t - 0.52) < 0.04 && Math.abs(side) < 0.48) v = 2;
          else if (side > 0.35) v = bVal < (side > 0.65 ? 9.5 : 4.2) ? 2 : 1;
          pset(x, y, v, g);
        }
      }
    }
  }

  function ellipse(cx, cy, rx, ry, g, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) pset(x, y, fn(u, v, Math.sqrt(d), x, y), g);
      }
    }
  }

  function flushWithOutlineAndCreases() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v) {
          // Crisp dark crease where curled fingers/thumb overlap palm
          if (grp[i] === 4 && (grp[i - 1] === 3 || grp[i + 1] === 3 || grp[i + sz] === 3)) {
            data[i] = BLACK;
          } else if (grp[i] === 5 && (grp[i + sz] === 3 || grp[i - sz] === 3 || grp[i + 1] === 4)) {
            data[i] = BLACK;
          } else {
            data[i] = v === 2 ? BLACK : WHITE;
          }
        } else {
          let hit = false;
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          else if (x > 2 && buf[i - 2]) hit = true;
          else if (y > 2 && buf[i - sz * 2]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    grp.fill(0);
    const f = ((frame % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.16;
    const bounce = Math.abs(Math.sin(ph)) * 3.0;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = 77.5, pivY = 128.0 - bounce;

    const P = (x, y) => rotPt(x, y + 6.5 - bounce, pivX, pivY, ca, sa);

    // Striped sporty wrist cuff grounding hand (bold dark engraved stripes vs crisp white band!)
    for (let y = 112; y <= 134; y++) {
      for (let x = 56; x <= 99; x++) {
        const [rx, ry] = P(x, y);
        const stripe = y >= 119 && y <= 123;
        const nx = (x - 77.5) / 21.5;
        const bVal = bayer[((Math.round(ry) & 3) << 2) | (Math.round(rx) & 3)];
        let v = 1;
        if (y === 112 || y === 134 || x === 56 || x === 99) v = 2;
        else if (stripe) v = nx > 0.35 && bVal < 5 ? 2 : 1;
        else v = bVal < (nx < -0.35 ? 8.5 : nx < 0.2 ? 12.0 : 15.0) ? 2 : 1;
        pset(rx, ry, v, 2);
      }
    }

    // Wrist cylinder entering cuff
    const w0 = P(77.5, 93.0), w1 = P(77.5, 112.0);
    capsule(w0[0], w0[1], w1[0], w1[1], 18.0, 1, false);

    // Index & Middle fingers raised tall in cheerful V!
    const idxBase = P(65.0, 72.0), idxTip = P(49.5, 29.0);
    const midBase = P(84.0, 70.5), midTip = P(96.8, 27.0);
    capsule(idxBase[0], idxBase[1], idxTip[0], idxTip[1], 9.8, 2, true);
    capsule(midBase[0], midBase[1], midTip[0], midTip[1], 9.8, 2, true);

    // Crisp crease between V fingers
    const vMid = P(74.5, 69.0);
    pset(vMid[0], vMid[1], 2, 2);
    pset(vMid[0], vMid[1] + 2, 2, 2);

    // Plump friendly palm cushion
    const pc = P(77.5, 87.0);
    ellipse(pc[0], pc[1], 25.5, 22.4, 3, (u, v, d, x, y) => {
      if (d > 0.90) return 2;
      const shade = (u * 0.45 + v * 0.55) > 0.25 ? (u * 0.45 + v * 0.55) * 9.5 : 0;
      return bayer[((y & 3) << 2) | (x & 3)] < shade ? 2 : 1;
    });

    // Curled Ring & Pinky fingers
    const r0 = P(96.0, 78.5), r1 = P(89.5, 93.0);
    const k0 = P(105.5, 85.0), k1 = P(101.0, 98.2);
    capsule(r0[0], r0[1], r1[0], r1[1], 8.4, 4, false);
    capsule(k0[0], k0[1], k1[0], k1[1], 7.4, 4, false);

    // Thumb tucked diagonally across curled ring finger
    const th0 = P(55.0, 92.8), th1 = P(81.0, 83.2);
    capsule(th0[0], th0[1], th1[0], th1[1], 9.2, 5, false);

    // Popping cheerful black-halo star sparkles around V hand
    const bursts = [
      { x: 25, y: 40, off: 0 },
      { x: 125, y: 38, off: 8 },
      { x: 72, y: 26, off: 16 },
      { x: 130, y: 76, off: 4 },
      { x: 23, y: 76, off: 12 }
    ];
    for (const sp of bursts) {
      const age = (f - sp.off + 24) % 24;
      if (age < 10) {
        const lift = age * 1.0;
        const r = age < 3 ? 4 : age < 6 ? 7 : 4;
        sparkle(sp.x, sp.y - lift, r);
      }
    }

    flushWithOutlineAndCreases();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return peace_sign_v_hand_mono;
},
function(){
const glass_eye_wash_cup_mono = (() => {
  // 澄んだ水色のガラス洗眼カップ　12fps・36コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const buf = new Uint8Array(sz * sz);

  function pset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= sz - 5 || yi < 5 || yi >= sz - 5) return;
    buf[yi * sz + xi] = v;
  }

  function sparkle(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r - 1; d <= r + 1; d++) {
      pset(xi + d, yi, 2);
      pset(xi, yi + d, 2);
    }
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= 2) pset(xi + ox, yi + oy, 2);
      }
    }
    for (let d = -r + 1; d <= r - 1; d++) {
      pset(xi + d, yi, 1);
      pset(xi, yi + d, 1);
    }
    pset(xi, yi, 1);
  }

  function flushWithOutline() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v === 2) {
          data[i] = BLACK;
        } else if (v === 1) {
          data[i] = WHITE;
        } else {
          let hit = false;
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          else if (x > 2 && buf[i - 2]) hit = true;
          else if (y > 2 && buf[i - sz * 2]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    const slosh = Math.sin(ph);
    const ripple = Math.cos(ph * 2);

    const cx = 77.5;

    // Scalloped fluted pedestal base foot (y=114..136)
    for (let y = 114; y <= 136; y++) {
      const vt = (y - 114) / 22;
      const hw = vt < 0.72 ? 15.0 + vt * 36.2 : 41.2 - (vt - 0.72) * 11.0;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x + 0.5 - cx) / hw;
        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        const flute = ((Math.round((nx + 1) * 5) & 1) === 0);
        const rim = vt > 0.85 || Math.abs(nx) > 0.94;
        let px = 1;
        if (rim) px = 2;
        else if (y === 120 && nx > -0.72 && nx < -0.15) px = 1;
        else {
          let shade = nx < -0.52 ? 3.5 : nx < -0.12 ? 6.5 : nx < 0.45 ? 9.5 : 13.0;
          if (flute) shade -= 3.2;
          px = bVal < shade ? 2 : 1;
        }
        pset(x, y, px);
      }
    }

    // Slender fluted waist stem with central collar ring (y=86..116)
    for (let y = 86; y <= 116; y++) {
      const vt = (y - 86) / 30;
      const hw = 10.2 + Math.pow(Math.abs(vt - 0.48) * 2, 1.6) * 5.8;
      const ring = (y >= 99 && y <= 103);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x + 0.5 - cx) / hw;
        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        let px = 1;
        if (Math.abs(nx) > 0.86 || y === 99 || y === 103) px = 2;
        else if (nx > -0.68 && nx < -0.40) px = 1; // crisp glass specular ribbon
        else if (ring) px = nx < 0.12 ? 1 : (bVal < 11 ? 2 : 1);
        else px = bVal < (nx < 0 ? 4.5 : nx < 0.45 ? 8.8 : 13.0) ? 2 : 1;
        pset(x, y, px);
      }
    }

    // Flared saddle-rimmed apothecary glass eye-wash cup bowl (y=19..90)
    for (let y = 19; y <= 90; y++) {
      const vt = (y - 19) / 71;
      const hw = vt < 0.35
        ? 50.0 - (0.35 - vt) * 8.4
        : 50.0 * Math.pow(Math.max(0.18, Math.cos(((vt - 0.35) / 0.65) * Math.PI * 0.44)), 1.35);

      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x + 0.5 - cx) / hw;
        const absN = Math.abs(nx);
        const bVal = bayer[((y & 3) << 2) | (x & 3)];

        // Graceful saddle top edge curve dipping at center, flaring up left & right!
        const rimTopY = 38.0 - Math.pow(absN, 1.85) * 17.2;
        const rimBotY = 42.6 + Math.sqrt(Math.max(0, 1 - absN * absN * 0.96)) * 14.2;
        if (y < rimTopY) continue;

        const inMouth = y < rimBotY - 3.2 && absN < 0.89;
        if (inMouth) {
          const waterLine = 38.6 + nx * slosh * 5.2 + Math.sin(nx * 5 + ph) * 1.2 + ripple * 0.7;
          if (y < waterLine) {
            // Shaded inner back curve behind sparkling water
            const shade = absN > 0.65 ? 10.5 : nx < 0 ? 5.5 : 8.5;
            pset(x, y, bVal < shade ? 2 : 1);
          } else {
            const depth = y - waterLine;
            if (depth < 2.8) pset(x, y, 1); // crisp white meniscus crest!
            else if (depth < 4.2) pset(x, y, 2); // crisp line accent beneath crest
            else pset(x, y, bVal < (nx < 0.15 ? 2.0 : 4.5) ? 2 : 1);
          }
          continue;
        }

        // Translucent engraved cobalt bowl exterior
        let px = 1;
        if (absN > 0.94 || Math.abs(y - rimTopY) < 1.5 || Math.abs(y - rimBotY) < 1.3) {
          px = 2;
        } else if (Math.abs(y - rimTopY) < 3.8 || Math.abs(y - rimBotY) < 3.4) {
          px = 1; // thick glass edge highlight rounding
        } else if (nx < -0.50 && nx > -0.74) {
          px = 1; // bold vertical glass sheen stripe!
        } else if (nx > 0.54 && nx < 0.68) {
          px = ((y & 1) === 0) ? 1 : 2; // subtle right glass bounce
        } else if (y > 54 && y < 71 && absN < 0.68) {
          // Visible internal sloshing water line seen through translucent glass!
          const wWave = 51.0 + nx * slosh * 4.5 + Math.sin(nx * 4.5 + ph) * 1.1;
          if (Math.abs(y - wWave) < 1.6) px = 1;
          else if (Math.abs(y - (wWave + 2.0)) < 1.0) px = 2;
          else px = bVal < (nx < 0 ? 4.2 : 8.2) ? 2 : 1;
        } else {
          const shade = nx < -0.15 ? 5.2 : nx < 0.30 ? 8.8 : nx < 0.72 ? 12.2 : 14.5;
          px = bVal < shade ? 2 : 1;
        }
        pset(x, y, px);
      }
    }

    // Crisp black-halo sparkle highlights on glass rim & water
    const s1 = Math.sin(ph);
    const s2 = Math.sin(ph + 2.3);
    if (s1 > 0.35) sparkle(36, 26, s1 > 0.78 ? 7 : 5);
    if (s2 > 0.35) sparkle(104, 46, s2 > 0.78 ? 6 : 4);
    if (Math.sin(ph + 4.4) > 0.62) sparkle(62, 66, 4);

    flushWithOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_eye_wash_cup_mono;
},
function(){
const mini_air_purifier_cyl_mono = (() => {
  // きれいな風を送る小型空気清浄機　12fps・36コマ
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const buf = new Uint8Array(sz * sz);

  function pset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= sz - 5 || yi < 5 || yi >= sz - 5) return;
    buf[yi * sz + xi] = v;
  }

  function disc(cx, cy, r, v) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        if (dx * dx + dy * dy <= r2) pset(x, y, v);
      }
    }
  }

  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) pset(x, y, fn(u, v, Math.sqrt(d), x, y));
      }
    }
  }

  function flushWithOutline() {
    for (let y = 0; y < sz; y++) {
      const row = y * sz;
      for (let x = 0; x < sz; x++) {
        const i = row + x;
        const v = buf[i];
        if (v === 2) {
          data[i] = BLACK;
        } else if (v === 1) {
          data[i] = WHITE;
        } else {
          let hit = false;
          if (x > 1 && buf[i - 1]) hit = true;
          else if (x < sz - 2 && buf[i + 1]) hit = true;
          else if (y > 1 && buf[i - sz]) hit = true;
          else if (y < sz - 2 && buf[i + sz]) hit = true;
          else if (x > 2 && buf[i - 2]) hit = true;
          else if (y > 2 && buf[i - sz * 2]) hit = true;
          data[i] = hit ? BLACK : 0;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const f = ((frame % 36) + 36) % 36;
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    const cx = 77.5;
    const topY = 62.0;
    const botY = 127.0;
    const rx = 36.2;
    const ry = 11.8;

    // Tiny rubber feet beneath cylinder
    for (let oy = 0; oy < 4; oy++) {
      for (let ox = 0; ox < 7; ox++) {
        pset(cx - 24 + ox, 134 + oy, 2);
        pset(cx + 18 + ox, 134 + oy, 2);
      }
    }

    // Minimalist satin-white cylindrical body with 360° perforated air intake grille
    for (let y = Math.floor(topY); y <= Math.ceil(botY + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx;
        if (Math.abs(nx) > 1.0) continue;
        const maxBottom = botY + Math.sqrt(Math.max(0, 1 - nx * nx)) * ry;
        if (y > maxBottom) continue;

        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        const border = Math.abs(nx) > 0.94 || y > maxBottom - 2.0;
        const seamY = 90.0 + Math.sqrt(Math.max(0, 1 - nx * nx)) * ry * 0.85;
        let px = 1;

        if (border || Math.abs(y - seamY) < 1.2) {
          px = 2;
        } else {
          // Crisp bright cylindrical white sheen left-center, smooth Bayer halftone shadow right
          const shade = nx < -0.58 ? 3.5 : nx < -0.10 ? 0.0 : nx < 0.25 ? 2.0 : nx < 0.65 ? 6.5 : 11.0;
          px = bVal < shade ? 2 : 1;

          // Precision circular-dot 360° intake perforations across lower housing
          if (y > seamY + 4.0 && y < maxBottom - 5.5 && Math.abs(nx) < 0.86) {
            const gx = (x + 1) % 6;
            const gy = (y - Math.round(seamY)) % 6;
            if ((gx === 0 || gx === 1) && (gy === 0 || gy === 1)) {
              px = 2;
            }
          }

          // Little power indicator button on upper front panel
          const pDist = Math.hypot((x - cx) * 0.9, y - 81.5);
          if (pDist < 4.5 && pDist > 2.8) px = 2;
          else if (pDist <= 2.8) px = glow > 0.45 ? 1 : 2;
        }
        pset(x, y, px);
      }
    }

    // Angled top surface with recessed dark grille slats & breathing LED ring
    ellipse(cx, topY, rx, ry, (u, v, d, x, y) => {
      if (d > 0.93) return 2;
      if (d > 0.85) return v < 0 ? 1 : 2; // crisp top bevel rim
      if (d > 0.65) {
        // Breathing LED ring!
        const bVal = bayer[((y & 3) << 2) | (x & 3)];
        const dRing = glow > 0.6 ? 0.0 : glow > 0.28 ? 3.8 : 7.5;
        return bVal < dRing ? 2 : 1;
      }
      // Recessed dark circular vent grille with concentric ribs
      const rib = Math.abs(d - 0.36) < 0.08 || Math.abs(u) < 0.07 || Math.abs(v) < 0.09;
      return rib ? 1 : 2;
    });

    // Subtle cool-air intake breeze ticks entering left & right lower grilles
    for (const side of [-1, 1]) {
      const p = (t * 2 + (side === 1 ? 0.5 : 0)) % 1;
      const bx = cx + side * (50 - p * 12);
      const by = 107 + Math.sin(ph + side) * 4.5;
      if (p > 0.1 && p < 0.9) {
        for (let k = -4; k <= 4; k++) pset(bx + k, by, Math.abs(k) > 2 ? 2 : 1);
      }
    }

    // Three graceful curling black-outlined pure-white purified air streams rising upward!
    const streams = [
      { ox: -16.5, off: 0.0, amp: 6.2 },
      { ox: 0.0, off: 0.33, amp: -6.5 },
      { ox: 16.5, off: 0.66, amp: 5.5 }
    ];
    for (let i = 0; i < streams.length; i++) {
      const st = streams[i];
      for (let s = 0; s < 26; s++) {
        const seg = s / 25;
        const ay = topY - 4.5 - seg * 40.5;
        const ax = cx + st.ox * (0.7 + seg * 0.65) + Math.sin(seg * Math.PI * 2.2 - ph + i * 1.6) * st.amp;
        if (ay < 15) continue;
        const w = Math.sin(seg * Math.PI) * 3.4 + 1.2;
        disc(ax, ay, w + 1.0, 2);
      }
      for (let s = 0; s < 26; s++) {
        const seg = s / 25;
        const ay = topY - 4.5 - seg * 40.5;
        const ax = cx + st.ox * (0.7 + seg * 0.65) + Math.sin(seg * Math.PI * 2.2 - ph + i * 1.6) * st.amp;
        if (ay < 15) continue;
        const w = Math.sin(seg * Math.PI) * 3.4 + 1.2;
        disc(ax, ay, Math.max(0.7, w - 0.15), 1);
      }
    }

    // Crisp floating clean-air diamond motes above streams
    const motes = [
      { x: 48, off: 0.10 },
      { x: 77, off: 0.45 },
      { x: 105, off: 0.78 }
    ];
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const p = (t + m.off) % 1;
      const mx = Math.round(m.x + Math.sin(p * Math.PI * 2 + i) * 4.8);
      const my = Math.round(48 - p * 30);
      if (p > 0.12 && p < 0.88 && my > 16) {
        if (p > 0.28 && p < 0.64) {
          for (let d = -4; d <= 4; d++) { pset(mx + d, my, 2); pset(mx, my + d, 2); }
          for (let d = -2; d <= 2; d++) { pset(mx + d, my, 1); pset(mx, my + d, 1); }
        } else {
          disc(mx, my, 2.0, 2);
          pset(mx, my, 1);
        }
      }
    }

    flushWithOutline();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_air_purifier_cyl_mono;
}
]);
