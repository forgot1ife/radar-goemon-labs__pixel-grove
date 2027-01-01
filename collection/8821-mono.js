window.pixelBatch("8821-mono",[
function(){
const drink_cold_brew_bottle_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(DIM * DIM);
  const staticBuf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const setPx = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) {
      buf[iy * DIM + ix] = v;
    }
  };
  const strokeSeg = (buf, x0, y0, x1, y1, v, r = 0) => {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (dx * i) / steps);
      const cy = Math.round(y0 + (dy * i) / steps);
      if (r <= 0) {
        setPx(buf, cx, cy, v);
      } else {
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r * r + 0.2) setPx(buf, cx + ox, cy + oy, v);
          }
        }
      }
    }
  };

  function bottleHalfWidth(y) {
    if (y < 14 || y > 140) return -1;
    if (y <= 34) return 15;
    if (y <= 40) return 14 + (y - 34) * 0.25;
    if (y <= 46) return 12.5;
    if (y <= 67) {
      const t = (y - 46) / 21;
      const s = t * t * (3 - 2 * t);
      return 12.5 + s * 22.5;
    }
    if (y <= 132) return 35;
    const t = (y - 132) / 8;
    return 35 - t * t * 6;
  }

  function buildStatic() {
    const cx = 78;
    // Outer silhouette & ink body
    for (let y = 12; y <= 143; y++) {
      const hw = bottleHalfWidth(y);
      if (hw < 0) continue;
      for (let x = Math.floor(cx - hw - 3); x <= Math.ceil(cx + hw + 3); x++) {
        const dx = Math.abs(x - cx);
        if (dx <= hw + 2.5) {
          staticBuf[y * DIM + x] = 1;
        }
      }
    }
    // Rounded corners for cap top and bottle bottom
    for (let y = 12; y <= 20; y++) {
      for (let x = cx - 18; x <= cx + 18; x++) {
        const dx = Math.abs(x - cx);
        const corner = Math.max(0, dx - 12);
        const dy = 18 - y;
        if (dy > 0 && corner * corner + dy * dy > 32) {
          staticBuf[y * DIM + x] = 0;
        }
      }
    }
    for (let y = 134; y <= 143; y++) {
      for (let x = cx - 39; x <= cx + 39; x++) {
        const dx = Math.abs(x - cx);
        if (dx > 28 && (dx - 28) * (dx - 28) + (y - 132) * (y - 132) > 96) {
          staticBuf[y * DIM + x] = 0;
        }
      }
    }

    // Cap details: vertical ribbed sheen
    for (let y = 16; y <= 33; y++) {
      for (let x = cx - 13; x <= cx + 13; x++) {
        const rel = x - cx;
        let v = 1;
        if (y === 16 && rel >= -10 && rel <= 9) v = 2;
        else if (y === 17 && rel >= -11 && rel <= 10) v = dither(x, y) < 0.72 ? 2 : 1;
        else if (y >= 19 && y <= 31) {
          if (rel === -10 || rel === -9) v = 2;
          else if (rel === -6 && (y & 1) === 0) v = 2;
          else if (rel === 6 && y % 3 === 0) v = 2;
          else if (rel % 4 === 0 && rel >= -5 && rel <= 9 && dither(x, y) < 0.25) v = 2;
          else if (rel === 11 && y >= 21 && y <= 30) v = dither(x, y) < 0.35 ? 2 : 1;
        }
        staticBuf[y * DIM + x] = v;
      }
    }
    // Cap bottom white rim highlight
    for (let x = cx - 13; x <= cx + 13; x++) {
      staticBuf[34 * DIM + x] = 1;
      staticBuf[35 * DIM + x] = (x >= cx - 11 && x <= cx + 8) ? 2 : 1;
    }
    // Neck collar ring & glass throat
    for (let y = 36; y <= 46; y++) {
      const hw = bottleHalfWidth(y);
      for (let x = Math.floor(cx - hw + 2); x <= Math.ceil(cx + hw - 2); x++) {
        const u = (x - cx) / hw;
        if (y >= 39 && y <= 41) {
          staticBuf[y * DIM + x] = u < 0.4 && u > -0.75 ? (dither(x, y) < 0.45 ? 2 : 1) : 1;
        } else if (u < -0.25 && u > -0.75) {
          staticBuf[y * DIM + x] = 2;
        } else if (u > 0.3 && u < 0.7) {
          staticBuf[y * DIM + x] = dither(x, y) < 0.48 ? 2 : 1;
        } else {
          staticBuf[y * DIM + x] = dither(x, y) < 0.22 ? 2 : 1;
        }
      }
    }

    // Glass shoulder (air space above cold brew liquid)
    for (let y = 47; y <= 65; y++) {
      const hw = bottleHalfWidth(y);
      const inner = hw - 3.2;
      for (let x = Math.floor(cx - inner); x <= Math.ceil(cx + inner); x++) {
        const u = (x - cx) / inner;
        let lum = 0.78 - 0.16 * u * u;
        if (u > 0.45) lum = 0.35 + (0.85 - u) * 0.5;
        if (u > -0.72 && u < -0.44) lum = 1.0;
        if (u > -0.35 && u < -0.25) lum = 0.18;
        if (u > 0.55 && u < 0.74) lum = 0.9;
        // Diagonal rim refraction near bottom of neck
        if (y >= 47 && y <= 51 && u > -0.55 && u < 0.5) lum = Math.min(lum, 0.28 + (y - 47) * 0.14);
        staticBuf[y * DIM + x] = dither(x, y) < clamp(lum, 0, 1) ? 2 : 1;
      }
    }
    // Glass neck highlight curve along left shoulder
    strokeSeg(staticBuf, 65, 48, 49, 64, 2, 1);
    strokeSeg(staticBuf, 65, 48, 49, 64, 1, 0);

    // Cold brew body interior (dark coffee below y=66 down to thick glass base y=126)
    for (let y = 66; y <= 126; y++) {
      const hw = bottleHalfWidth(y);
      const inner = hw - 3.2;
      for (let x = Math.floor(cx - inner); x <= Math.ceil(cx + inner); x++) {
        const u = (x - cx) / inner;
        // Very rich dark brew with subtle woodcut hatching sheen
        let lum = 0.05;
        if (y <= 78) lum += ((78 - y) / 12) * 0.14;
        if (u < -0.62 && u > -0.84) lum = 0.96; // crisp vertical glass highlight reflection
        else if (u < -0.52 && u >= -0.62) lum = 0.1;
        else if (u < -0.36 && u >= -0.47) lum = 0.52;
        else if (u > 0.64 && u < 0.80) lum = 0.72; // right rim bounce
        else if (u > 0.52 && u <= 0.64) lum = 0.12;
        else {
          // Subtle diagonal engraving ticks in the deep coffee
          const diag = ((x + y * 2) % 7 === 0);
          if (diag && u > -0.25 && u < 0.35 && y < 122) lum = 0.14;
        }
        // Thin white inner bevel near outer edge
        if (Math.abs(u) > 0.92) lum = 0.92;
        if (Math.abs(u) > 0.97) lum = 0.0;
        staticBuf[y * DIM + x] = dither(x, y) < clamp(lum, 0, 1) ? 2 : 1;
      }
    }

    // Thick clear glass base (y=127..138)
    for (let y = 127; y <= 138; y++) {
      const hw = bottleHalfWidth(y) - 3.2;
      const t = (y - 127) / 11;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        let lum = 0.92 - t * 0.25 - Math.abs(u) * 0.35;
        if (y === 127 || y === 128) lum = Math.abs(u) < 0.86 ? 0.98 : 0.15;
        if (y >= 131 && y <= 133 && u > -0.45 && u < 0.45) lum = 0.18;
        if (y === 134 && u > -0.7 && u < 0.65) lum = 0.96;
        if (y >= 136) lum = 0.08 + (Math.abs(u) < 0.5 ? 0.62 : 0.0);
        if (Math.abs(u) > 0.92) lum = 0.0;
        staticBuf[y * DIM + x] = dither(x, y) < clamp(lum, 0, 1) ? 2 : 1;
      }
    }

    // Crisp blank white wrap label (y=83..114, no text)
    for (let y = 83; y <= 114; y++) {
      const hw = 32;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw;
        let v = 2;
        if (y === 83 || y === 114 || x === cx - hw || x === cx + hw) {
          v = 1;
        } else if (y === 85 || y === 112) {
          v = dither(x, y) < 0.38 ? 2 : 1;
        } else if (u > 0.68) {
          // Cylindrical shadow wrap on right edge of paper label
          const sd = (u - 0.68) / 0.32;
          v = dither(x, y) < (0.85 - sd * 0.55) ? 2 : 1;
        } else if (u < -0.78) {
          v = dither(x, y) < 0.78 ? 2 : 1;
        }
        staticBuf[y * DIM + x] = v;
      }
    }
    // Minimal coffee bean emblem centered on the blank label
    for (let y = 92; y <= 105; y++) {
      for (let x = cx - 8; x <= cx + 8; x++) {
        const ex = (x - cx) / 5.4;
        const ey = (y - 98.5) / 6.3;
        if (ex * ex + ey * ey <= 1.0) {
          const seam = (x - cx) - Math.sin((y - 98.5) * 0.36) * 1.1;
          if (Math.abs(seam) < 0.9 && y > 93 && y < 104) {
            staticBuf[y * DIM + x] = 2;
          } else {
            const hl = (ex + 0.38) * (ex + 0.38) + (ey + 0.32) * (ey + 0.32);
            staticBuf[y * DIM + x] = (hl < 0.08) ? 2 : 1;
          }
        }
      }
    }
    // Outer ink contour enforcement around the bottle
    const copy = staticBuf.slice();
    for (let y = 1; y < DIM - 1; y++) {
      for (let x = 1; x < DIM - 1; x++) {
        const i = y * DIM + x;
        if (copy[i] !== 0) {
          if (!copy[i - 1] || !copy[i + 1] || !copy[i - DIM] || !copy[i + DIM] ||
              !copy[i - 2] || !copy[i + 2] || !copy[i - DIM * 2] || !copy[i + DIM * 2]) {
            staticBuf[i] = 1;
          }
        }
      }
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(layer, x0 + i, y0 - 1, 1);
      setPx(layer, x0 + i, y0 + 1, 1);
      setPx(layer, x0 - 1, y0 + i, 1);
      setPx(layer, x0 + 1, y0 + i, 1);
    }
    setPx(layer, x0 - r - 2, y0, 1);
    setPx(layer, x0 + r + 2, y0, 1);
    setPx(layer, x0, y0 - r - 2, 1);
    setPx(layer, x0, y0 + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(layer, x0 + i, y0, 2);
      setPx(layer, x0, y0 + i, 2);
    }
    if (r >= 3) {
      setPx(layer, x0 - 1, y0 - 1, 2);
      setPx(layer, x0 + 1, y0 - 1, 2);
      setPx(layer, x0 - 1, y0 + 1, 2);
      setPx(layer, x0 + 1, y0 + 1, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  buildStatic();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    layer.set(staticBuf);

    // Animated swaying cold brew liquid meniscus line (y ~ 66..71)
    const cx = 78;
    for (let x = cx - 31; x <= cx + 31; x++) {
      const u = (x - cx) / 31;
      const hw = bottleHalfWidth(66) - 3.5;
      if (Math.abs(x - cx) > hw) continue;
      const wave = Math.sin(ph + u * 2.4) * 1.8 + Math.sin(ph * 2 - u * 1.5) * 0.6;
      const my = Math.round(66.5 + wave);
      for (let y = 60; y <= 73; y++) {
        if (y < my - 2) {
          // Clear shoulder air band
          let lum = 0.80 - 0.14 * u * u;
          if (u > -0.72 && u < -0.44) lum = 1.0;
          else if (u > 0.55 && u < 0.74) lum = 0.9;
          else if (u > 0.45) lum = 0.42;
          layer[y * DIM + x] = dither(x, y) < lum ? 2 : 1;
        } else if (y === my - 2 || y === my - 1) {
          // Crisp glistening meniscus highlight rim
          layer[y * DIM + x] = (u > -0.68 && u < 0.62) ? 2 : 1;
        } else if (y === my) {
          layer[y * DIM + x] = 1;
        } else {
          // Dark rippling brew surface below meniscus
          let lum = 0.08 + (y === my + 1 && u > -0.4 && u < 0.15 ? 0.55 : 0);
          if (u < -0.62 && u > -0.84) lum = 0.96;
          else if (u > 0.64 && u < 0.80) lum = 0.72;
          layer[y * DIM + x] = dither(x, y) < lum ? 2 : 1;
        }
      }
    }

    // Subtle moving vertical sheen across the dark glass below the label
    const sheenU = -0.55 + Math.sin(ph) * 0.35;
    const sheenX = Math.round(cx + sheenU * 26);
    for (let y = 116; y <= 125; y++) {
      if (sheenX > 50 && sheenX < 104) {
        layer[y * DIM + sheenX] = 2;
        if (y > 117 && y < 124) layer[y * DIM + sheenX + 1] = dither(sheenX + 1, y) < 0.6 ? 2 : 1;
      }
    }

    // Sparkles on glass shoulder, rim, and bottle side
    const s1 = pulse(f, 2, 7, 11, 18);
    if (s1 > 0.15) drawStar(58, 56, Math.round(1 + s1 * 5));
    const s2 = pulse(f, 18, 23, 27, 34);
    if (s2 > 0.15) drawStar(101, 75, Math.round(1 + s2 * 4));
    const s3 = pulse(f, 32, 37, 41, 47);
    if (s3 > 0.15) drawStar(53, 121, Math.round(1 + s3 * 4));

    for (let i = 0; i < DIM * DIM; i++) {
      const v = layer[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_cold_brew_bottle_mono;
},
function(){
const drink_iced_tea_lemon_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function stroke(x0, y0, x1, y1, v, r = 0.8) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + ((x1 - x0) * i) / n;
      const py = y0 + ((y1 - y0) * i) / n;
      if (r <= 0.6) plot(px, py, v);
      else disc(px, py, r, v);
    }
  }

  function glassHW(y) {
    const t = clamp((y - 38) / 100, 0, 1);
    return 33 - t * 6.5;
  }

  function drawMintLeaf(ax, ay, angle, len, wid) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const minX = Math.floor(ax - len - 6), maxX = Math.ceil(ax + len + 6);
    const minY = Math.floor(ay - len - 6), maxY = Math.ceil(ay + len + 6);
    const tmp = [];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const rx = x - ax, ry = y - ay;
        const u = rx * ca + ry * sa;
        const v = -rx * sa + ry * ca;
        if (u < -1 || u > len + 2) continue;
        const t = clamp(u / len, 0, 1);
        const serrate = 1 + Math.sin(t * Math.PI * 6) * 0.14;
        const hw = Math.sin(t * Math.PI) * wid * serrate;
        if (Math.abs(v) <= hw + 2.2) {
          tmp.push([x, y, Math.abs(v) <= hw, t, v / (hw || 1)]);
        }
      }
    }
    for (const [x, y, inside, t, vn] of tmp) {
      if (!inside) { plot(x, y, 1); continue; }
      const vein = Math.abs(vn) < 0.1 || Math.abs((t * 4.5 - Math.abs(vn) * 1.15) % 1 - 0.5) < 0.08;
      let lum = 0.56 - t * 0.14 + (vn < 0 ? 0.18 : -0.14);
      if (vein && Math.abs(vn) < 0.72) lum = vn < 0 ? 0.94 : 0.12;
      if (Math.abs(vn) > 0.86) lum = 0.18;
      plot(x, y, dither(x, y) < clamp(lum, 0, 1) ? 2 : 1);
    }
  }

  function drawLemonSlice(cx, cy, R, rot) {
    for (let y = Math.floor(cy - R - 3); y <= Math.ceil(cy + R + 3); y++) {
      for (let x = Math.floor(cx - R - 3); x <= Math.ceil(cx + R + 3); x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > R + 2.4) continue;
        if (dist > R) { plot(x, y, 1); continue; }
        if (dist > R - 3.2) {
          // Outer textured rind
          const lum = 0.55 - (dx / R) * 0.25 - (dy / R) * 0.15;
          plot(x, y, dither(x, y) < clamp(lum, 0.2, 0.82) ? 2 : 1);
          continue;
        }
        if (dist > R - 5.6) {
          // Bright crisp pith ring
          plot(x, y, dist > R - 4.0 && dither(x, y) < 0.18 ? 1 : 2);
          continue;
        }
        // Wedge segments
        const ang = Math.atan2(dy, dx) + rot;
        const seg = (((ang + Math.PI) / (Math.PI / 4)) % 1 + 1) % 1;
        if (dist < 2.2 || seg < 0.11 || seg > 0.89) {
          plot(x, y, 2);
        } else {
          // Juicy pulp radiating stipple
          const pulp = 0.72 - (dist / R) * 0.22 - Math.abs(seg - 0.5) * 0.18;
          const glint = dist > R * 0.35 && dist < R * 0.65 && Math.abs(seg - 0.35) < 0.1;
          plot(x, y, (glint || dither(x, y) < pulp) ? 2 : 1);
        }
      }
    }
  }

  function drawIceCube(cx, cy, half, angle, clipTopY) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const pad = Math.ceil(half * 1.6) + 3;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      if (y < clipTopY) continue;
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const rx = (x - cx) * ca + (y - cy) * sa;
        const ry = -(x - cx) * sa + (y - cy) * ca;
        const qx = Math.abs(rx) - (half - 3);
        const qy = Math.abs(ry) - (half - 3);
        const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 3;
        if (sd > 1.8) continue;
        if (sd > 0) { plot(x, y, 1); continue; }
        // Crisp glassy ice facets
        let lum = 0.88;
        if (rx + ry < -half * 0.3) lum = 0.98;
        else if (ry > half * 0.38 || rx > half * 0.42) lum = 0.56;
        else if (Math.abs(rx - ry + 2) < 1.3) lum = 0.98;
        else if (Math.abs(rx + ry - 4) < 1.1) lum = 0.35;
        else lum = 0.78;
        plot(x, y, dither(x, y) < lum ? 2 : 1);
      }
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x0 + i, y0 - 1, 1); plot(x0 + i, y0 + 1, 1);
      plot(x0 - 1, y0 + i, 1); plot(x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(x0 + i, y0, 2); plot(x0, y0 + i, 2); }
    if (r >= 3) { plot(x0 - 1, y0 - 1, 2); plot(x0 + 1, y0 + 1, 2); }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const cx = 74;
    // Behind-glass foliage: lush mint leaves rising top-left
    drawMintLeaf(58, 41, -2.18 + Math.sin(ph) * 0.05, 31, 10.5);
    drawMintLeaf(66, 40, -1.45 - Math.sin(ph + 0.6) * 0.04, 27, 9.5);
    drawMintLeaf(74, 42, -0.78 + Math.sin(ph + 1.2) * 0.04, 22, 8.2);

    // Back lemon slice perched tilted higher on right rim so segments show clearly
    const lemY = 44 + Math.sin(ph + 0.8) * 1.4;
    drawLemonSlice(101, lemY, 21.5, Math.sin(ph) * 0.08 + 0.25);

    // Glass back rim ellipse
    for (let y = 34; y <= 46; y++) {
      for (let x = cx - 36; x <= cx + 36; x++) {
        const u = (x - cx) / 34;
        const v = (y - 40) / 5.2;
        const d = u * u + v * v;
        if (d <= 1.18 && d >= 0.65 && y <= 41) plot(x, y, 1);
        else if (d < 0.82 && d > 0.45 && y <= 41) plot(x, y, 2);
      }
    }

    // Tall tapered glass outer contour
    for (let y = 39; y <= 138; y++) {
      const hw = glassHW(y);
      for (let x = Math.floor(cx - hw - 2.6); x <= Math.ceil(cx + hw + 2.6); x++) {
        const dx = Math.abs(x - cx);
        if (dx > hw + 2.4) continue;
        if (dx >= hw - 1.2 || y >= 136) {
          plot(x, y, 1);
        } else if (y >= 127) {
          // Thick clear glass base
          const t = (y - 127) / 9;
          const u = (x - cx) / hw;
          let lum = 0.9 - t * 0.28 - Math.abs(u) * 0.28;
          if (y === 128 || y === 129) lum = 0.98;
          else if (y === 132 && u > -0.5 && u < 0.5) lum = 0.22;
          plot(x, y, dither(x, y) < clamp(lum, 0, 1) ? 2 : 1);
        } else {
          // Glass wall air above tea
          const u = (x - cx) / hw;
          const waveY = 50 + Math.sin(ph + u * 2.2) * 1.4;
          if (y < waveY) {
            let lum = 0.94;
            if (Math.abs(u) > 0.82) lum = 0.82;
            if (u > 0.5 && u < 0.72) lum = 0.62;
            plot(x, y, dither(x, y) < lum ? 2 : 1);
          } else {
            // Rich amber iced tea mid-tone with deeper bottom woodcut hatch
            const depth = (y - waveY) / 76;
            let lum = 0.60 - depth * 0.36;
            if (u > 0.2) lum -= (u - 0.2) * 0.2;
            if (u < -0.5) lum += 0.24;
            // Subtle horizontal liquid ripples
            if (((x + Math.floor(y * 1.7)) % 11 === 0) && depth > 0.15 && depth < 0.85) lum -= 0.12;
            if (y < waveY + 2) lum = 0.92;
            else if (y < waveY + 3.2) lum = 0.15;
            if (Math.abs(u) > 0.86) lum = 0.88;
            plot(x, y, dither(x, y) < clamp(lum, 0.12, 0.96) ? 2 : 1);
          }
        }
      }
    }

    // Floating faceted ice cubes bobbing inside amber tea
    const bob1 = Math.sin(ph) * 2.2;
    const bob2 = Math.sin(ph + 2.1) * 2.0;
    const bob3 = Math.sin(ph + 4.2) * 1.6;
    drawIceCube(60, 68 + bob1, 11.5, -0.22 + Math.sin(ph) * 0.06, 46);
    drawIceCube(84, 72 + bob2, 10.5, 0.26 - Math.sin(ph + 1) * 0.06, 46);
    drawIceCube(69, 97 + bob3, 12.0, 0.12 + Math.sin(ph + 2) * 0.05, 52);

    // Floating submerged mini lemon slice visible inside upper tea
    drawLemonSlice(82, 61 + bob2 * 0.5, 11.5, 0.65);

    // Front glass crisp reflection bars & dew drops
    stroke(cx - 24, 52, cx - 19, 122, 2, 1.3);
    stroke(cx - 21, 52, cx - 16, 122, 1, 0.5);
    stroke(cx - 18, 60, cx - 15, 116, 2, 0.7);
    // Right subtle specular tick
    stroke(cx + 22, 68, cx + 19, 110, 2, 0.9);

    // Crisp front glass rim highlight
    for (let x = cx - 32; x <= cx + 32; x++) {
      const u = (x - cx) / 33;
      const ry = Math.round(39 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.2);
      plot(x, ry, 1);
      plot(x, ry - 1, 2);
      plot(x, ry + 1, 1);
    }

    // Small glistening condensation beads on glass wall
    const drops = [[cx - 28, 86], [cx + 23, 98], [cx - 11, 113]];
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy] = drops[i];
      const slide = ((f + i * 16) % 48) * 0.18;
      disc(dx, dy + slide, 2.2, 1);
      disc(dx, dy + slide, 1.2, 2);
    }

    // Twinkling sparkle stars
    const s1 = pulse(f, 0, 5, 9, 16);
    if (s1 > 0.15) drawStar(112, 34, Math.round(1 + s1 * 4.5));
    const s2 = pulse(f, 16, 21, 25, 32);
    if (s2 > 0.15) drawStar(46, 57, Math.round(1 + s2 * 4));
    const s3 = pulse(f, 30, 35, 39, 46);
    if (s3 > 0.15) drawStar(91, 90, Math.round(1 + s3 * 3.5));

    // Clean thick outer glass silhouette reinforcement along sides
    for (let y = 40; y <= 137; y++) {
      const hw = glassHW(y);
      plot(cx - hw - 1.5, y, 1);
      plot(cx - hw - 0.5, y, 1);
      plot(cx + hw + 1.5, y, 1);
      plot(cx + hw + 0.5, y, 1);
    }
    for (let x = Math.round(cx - 27); x <= Math.round(cx + 27); x++) {
      plot(x, 137, 1); plot(x, 138, 1);
    }

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_tea_lemon_mono;
},
function(){
const drink_pink_lemonade_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function bowlHW(y) {
    if (y < 42 || y > 138) return -1;
    if (y <= 92) {
      const t = (y - 42) / 50;
      return 33 - t * 3.5;
    }
    if (y <= 110) {
      const t = (y - 92) / 18;
      return 29.5 - Math.pow(t, 1.35) * 18.5;
    }
    if (y <= 122) return 11;
    const t = (y - 122) / 16;
    return 11 + t * t * 18;
  }

  function drawLemonWheel(cx, cy, R, rot) {
    for (let y = Math.floor(cy - R - 3); y <= Math.ceil(cy + R + 3); y++) {
      for (let x = Math.floor(cx - R - 3); x <= Math.ceil(cx + R + 3); x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > R + 2.3) continue;
        if (dist > R) { plot(x, y, 1); continue; }
        if (dist > R - 3.0) {
          plot(x, y, dither(x, y) < 0.52 - (dy / R) * 0.2 ? 2 : 1);
          continue;
        }
        if (dist > R - 5.2) { plot(x, y, 2); continue; }
        const ang = Math.atan2(dy, dx) + rot;
        const seg = (((ang + Math.PI) / (Math.PI / 4)) % 1 + 1) % 1;
        if (dist < 2.2 || seg < 0.12 || seg > 0.88) plot(x, y, 2);
        else plot(x, y, dither(x, y) < 0.72 - (dist / R) * 0.24 ? 2 : 1);
      }
    }
  }

  function drawBerry(cx, cy, r) {
    // Rich dark raspberry/strawberry cluster with glossy white spots
    for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y++) {
      for (let x = Math.floor(cx - r - 2); x <= Math.ceil(cx + r + 2); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r + 1.8) continue;
        if (d > r) { plot(x, y, 1); continue; }
        const dimp = Math.sin(dx * 1.4) * Math.cos(dy * 1.4);
        const lum = (dx < -r * 0.2 && dy < -r * 0.2) ? 0.58 : (dimp > 0.55 ? 0.35 : 0.08);
        plot(x, y, dither(x, y) < lum ? 2 : 1);
      }
    }
    disc(cx - r * 0.35, cy - r * 0.35, Math.max(1.2, r * 0.28), 2);
  }

  function drawIce(cx, cy, sz, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(sz * 1.5) + 3;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const rx = (x - cx) * ca + (y - cy) * sa;
        const ry = -(x - cx) * sa + (y - cy) * ca;
        const qx = Math.abs(rx) - (sz - 2.5);
        const qy = Math.abs(ry) - (sz - 2.5);
        const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 2.5;
        if (sd > 1.8) continue;
        if (sd > 0) { plot(x, y, 1); continue; }
        let lum = 0.94;
        if (ry > sz * 0.35 || rx > sz * 0.4) lum = 0.65;
        else if (Math.abs(rx - ry) < 1.2) lum = 1.0;
        plot(x, y, dither(x, y) < lum ? 2 : 1);
      }
    }
  }

  function drawBubble(cx, cy, r) {
    disc(cx, cy, r + 1.1, 1);
    disc(cx, cy, r, 2);
    if (r >= 2.8) plot(cx - 1, cy - 1, 2);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x0 + i, y0 - 1, 1); plot(x0 + i, y0 + 1, 1);
      plot(x0 - 1, y0 + i, 1); plot(x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(x0 + i, y0, 2); plot(x0, y0 + i, 2); }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const bubbles = [
    { x: 56, phase: 0.0, r: 2.2, speed: 1 },
    { x: 65, phase: 0.32, r: 1.6, speed: 1 },
    { x: 74, phase: 0.58, r: 2.6, speed: 1 },
    { x: 84, phase: 0.14, r: 1.9, speed: 1 },
    { x: 92, phase: 0.72, r: 2.1, speed: 1 },
    { x: 62, phase: 0.85, r: 2.8, speed: 1 },
    { x: 80, phase: 0.44, r: 1.7, speed: 1 },
    { x: 70, phase: 0.21, r: 2.0, speed: 1 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const cx = 74;
    // Lemon slice resting behind top-right rim
    drawLemonWheel(103, 44 + Math.sin(ph) * 1.2, 20.5, -0.15 + Math.sin(ph) * 0.07);

    // Goblet silhouette & liquid shading
    for (let y = 40; y <= 139; y++) {
      const hw = bowlHW(y);
      if (hw < 0) continue;
      for (let x = Math.floor(cx - hw - 2.6); x <= Math.ceil(cx + hw + 2.6); x++) {
        const dx = Math.abs(x - cx);
        if (dx > hw + 2.4) continue;
        if (dx >= hw - 1.2 || y >= 136) {
          plot(x, y, 1);
        } else if (y <= 46) {
          // Rim mouth cavity
          const u = (x - cx) / hw;
          const lum = 0.88 - Math.abs(u) * 0.14;
          plot(x, y, dither(x, y) < lum ? 2 : 1);
        } else if (y <= 107) {
          // Airy pale pink lemonade gradient (delicate Bayer halftone deepening down)
          const u = (x - cx) / hw;
          const depth = (y - 47) / 60;
          let lum = 0.84 - depth * 0.42;
          if (u > 0.35) lum -= (u - 0.35) * 0.24;
          if (u < -0.52) lum += 0.16;
          if (y > 96) lum -= (y - 96) * 0.015;
          if (Math.abs(u) > 0.88) lum = 0.92;
          plot(x, y, dither(x, y) < clamp(lum, 0.22, 0.97) ? 2 : 1);
        } else if (y <= 122) {
          // Thick pedestal stem
          const u = (x - cx) / hw;
          let lum = 0.78 - u * 0.45;
          if (u < -0.35 && u > -0.65) lum = 0.98;
          if (y === 108 || y === 109) lum = 0.2;
          plot(x, y, dither(x, y) < clamp(lum, 0.1, 0.98) ? 2 : 1);
        } else {
          // Rounded goblet foot
          const u = (x - cx) / hw;
          const t = (y - 122) / 14;
          let lum = 0.88 - t * 0.34 - Math.abs(u) * 0.28;
          if (y === 128 || y === 129) lum = 0.96;
          if (y >= 133) lum = 0.15 + (Math.abs(u) < 0.6 ? 0.52 : 0);
          plot(x, y, dither(x, y) < clamp(lum, 0.08, 0.98) ? 2 : 1);
        }
      }
    }

    // Floating dark red berries tucked along liquid surface
    const by = Math.sin(ph) * 0.9;
    drawBerry(61, 47 + by, 6.2);
    drawBerry(72, 45 - by * 0.6, 7.0);
    drawBerry(84, 48 + by * 0.8, 5.8);
    drawBerry(66, 54 + by * 0.5, 4.8);
    drawBerry(78, 53 - by * 0.4, 5.2);

    // Clear faceted ice cubes nestled below berries
    drawIce(59, 69 + Math.sin(ph + 1) * 1.4, 10.5, -0.18);
    drawIce(83, 74 + Math.sin(ph + 3) * 1.4, 9.8, 0.22);

    // Animated fizzy bubbles rising and popping at surface
    for (const b of bubbles) {
      const prog = ((f / 48) * b.speed + b.phase) % 1;
      const y = 98 - prog * 51;
      const wobX = b.x + Math.sin(ph * 2 + b.phase * 12) * 2.1;
      if (prog < 0.92) {
        drawBubble(wobX, y, b.r * (0.75 + prog * 0.35));
      } else {
        // Tiny popping ring at surface
        const pr = 2 + (prog - 0.92) * 35;
        plot(wobX - pr, y - 2, 1); plot(wobX + pr, y - 2, 1);
        plot(wobX, y - pr, 2); plot(wobX, y - pr - 1, 1);
      }
    }

    // Crisp rim arcs on goblet mouth
    for (let x = cx - 32; x <= cx + 32; x++) {
      const u = (x - cx) / 33;
      const topY = Math.round(42 - Math.sqrt(Math.max(0, 1 - u * u)) * 4.2);
      const botY = Math.round(42 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.8);
      plot(x, topY, 1); plot(x, topY - 1, 1);
      plot(x, botY, 1); plot(x, botY - 1, 2);
    }

    // Crisp left vertical highlight on bowl
    for (let y = 52; y <= 94; y++) {
      const hw = bowlHW(y);
      plot(cx - hw + 7, y, 2);
      plot(cx - hw + 8, y, 2);
      plot(cx - hw + 9, y, 2);
      if (y > 58 && y < 88) plot(cx - hw + 10, y, 1);
    }

    // Foot bottom outline closure
    for (let x = cx - 29; x <= cx + 29; x++) {
      plot(x, 137, 1); plot(x, 138, 1);
    }
    // Outer vertical contour reinforcement
    for (let y = 42; y <= 137; y++) {
      const hw = bowlHW(y);
      plot(cx - hw - 1.5, y, 1); plot(cx - hw - 0.5, y, 1);
      plot(cx + hw + 1.5, y, 1); plot(cx + hw + 0.5, y, 1);
    }

    // Sparkling stars
    const s1 = pulse(f, 4, 9, 13, 20);
    if (s1 > 0.15) drawStar(117, 29, Math.round(1 + s1 * 4));
    const s2 = pulse(f, 22, 27, 31, 38);
    if (s2 > 0.15) drawStar(40, 62, Math.round(1 + s2 * 4));
    const s3 = pulse(f, 34, 39, 43, 47);
    if (s3 > 0.15) drawStar(92, 128, Math.round(1 + s3 * 3.5));

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_pink_lemonade_mono;
},
function(){
const drink_peach_juice_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function glassHW(y) {
    const t = clamp((y - 45) / 93, 0, 1);
    return 32 - t * 4.5;
  }

  function drawStraw(x0, y0, x1, y1, width, alphaMod) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const steps = Math.ceil(len) * 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = x0 + dx * t, sy = y0 + dy * t;
      for (let w = -width - 1.6; w <= width + 1.6; w += 0.5) {
        const px = sx + nx * w, py = sy + ny * w;
        if (Math.abs(w) > width) {
          if (alphaMod < 0.8) {
            if (dither(px, py) < 0.65) plot(px, py, 1);
          } else plot(px, py, 1);
        } else {
          const lum = w < -width * 0.15 ? 0.98 : (w > width * 0.4 ? 0.52 : 0.88);
          plot(px, py, dither(px, py) < lum * alphaMod + (1 - alphaMod) * 0.72 ? 2 : 1);
        }
      }
    }
  }

  function drawPeachWedge(cx, cy) {
    // Smooth plump peach wedge perched neatly over the right glass rim
    const minX = cx - 20, maxX = cx + 28;
    const minY = cy - 26, maxY = cy + 28;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const rx = x - (cx - 1);
        const ry = y - (cy + 2);
        const dOut = Math.hypot(rx / 23.5, ry / 24.5);
        // Clean angled wedge cut facing left-up with a soft rounded inner curve
        const cutDist = (-rx * 0.68 - ry * 0.73) - 10.5;
        const innerCleft = Math.hypot((x - (cx - 12)) / 15, (y - (cy + 14)) / 14);
        const inShape = dOut <= 1.0 && innerCleft >= 0.72 && (rx + ry > -15) && (cutDist < 0.0);
        const nearBorder = dOut <= 1.10 && innerCleft >= 0.62 && (rx + ry > -17.5) && (cutDist < 2.2);
        if (!nearBorder) continue;
        if (!inShape) { plot(x, y, 1); continue; }
        const skinBand = dOut > 0.82 && ry > -16;
        if (skinBand) {
          const blush = 0.22 + (ry < 0 ? 0.36 : 0.06);
          plot(x, y, dither(x, y) < blush ? 2 : 1);
        } else {
          let lum = 0.92 - dOut * 0.22;
          if (innerCleft < 0.95) lum -= 0.14;
          if (((x - y) % 6 === 0) && dOut > 0.62 && ry > -4) lum -= 0.15;
          if (Math.hypot(x - (cx + 7), y - (cy - 5)) < 5.5) lum = 0.99;
          plot(x, y, dither(x, y) < clamp(lum, 0.22, 1) ? 2 : 1);
        }
      }
    }
    // Gentle blush pit shadow at bottom-left notch
    for (let y = cy + 6; y <= cy + 16; y++) {
      for (let x = cx - 4; x <= cx + 6; x++) {
        const d = Math.hypot(x - (cx + 1), y - (cy + 11));
        if (d < 3.4 && dither(x, y) < 0.38) plot(x, y, 1);
      }
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x0 + i, y0 - 1, 1); plot(x0 + i, y0 + 1, 1);
      plot(x0 - 1, y0 + i, 1); plot(x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(x0 + i, y0, 2); plot(x0, y0 + i, 2); }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const cx = 71;
    // Crisp white angled straw rising cleanly out top-left
    drawStraw(48, 17, 68, 56, 4.4, 1.0);
    // Cap top oval of straw
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if ((dx * dx) / 25 + (dy * dy) / 7 <= 1) plot(48 + dx, 17 + dy, 1);
        if ((dx * dx) / 14 + (dy * dy) / 3.5 <= 1) plot(48 + dx, 17 + dy, 2);
      }
    }

    // Back rim line behind juice
    for (let x = cx - 33; x <= cx + 33; x++) {
      const u = (x - cx) / 33;
      const ry = Math.round(45 - Math.sqrt(Math.max(0, 1 - u * u)) * 4.5);
      plot(x, ry, 1); plot(x, ry - 1, 1);
    }

    // Tapered glass & velvety peach juice fill
    for (let y = 45; y <= 138; y++) {
      const hw = glassHW(y);
      for (let x = Math.floor(cx - hw - 2.6); x <= Math.ceil(cx + hw + 2.6); x++) {
        const dx = Math.abs(x - cx);
        if (dx > hw + 2.4) continue;
        if (dx >= hw - 1.2 || y >= 136) {
          plot(x, y, 1);
        } else if (y >= 126) {
          // Clear heavy glass bottom
          const u = (x - cx) / hw;
          const t = (y - 126) / 10;
          let lum = 0.90 - t * 0.28 - Math.abs(u) * 0.24;
          if (y === 127 || y === 128) lum = 0.98;
          if (y >= 131 && y <= 133 && Math.abs(u) < 0.55) lum = 0.22;
          plot(x, y, dither(x, y) < clamp(lum, 0, 1) ? 2 : 1);
        } else {
          const u = (x - cx) / hw;
          const surfY = 55 + Math.sin(ph + u * 2.5) * 1.4;
          if (y < surfY) {
            let lum = 0.95;
            if (Math.abs(u) > 0.85) lum = 0.80;
            plot(x, y, dither(x, y) < lum ? 2 : 1);
          } else {
            // Smooth velvety pale peach nectar tone (12–34% dot density)
            const depth = (y - surfY) / 70;
            let lum = 0.88 - depth * 0.24;
            if (u > 0.32) lum -= (u - 0.32) * 0.24;
            if (u < -0.5) lum = Math.min(0.98, lum + 0.14);
            // Soft swirling nectar sheen
            const swirl = Math.sin(y * 0.11 + u * 2.8 + ph * 0.5);
            if (swirl > 0.72 && depth > 0.18 && depth < 0.8) lum += 0.12;
            if (y < surfY + 2) lum = 0.98;
            else if (y < surfY + 3.2) lum = 0.32;
            plot(x, y, dither(x, y) < clamp(lum, 0.25, 0.98) ? 2 : 1);
          }
        }
      }
    }

    // Refracted submerged portion of white straw shifted slightly right
    drawStraw(70, 56, 84, 122, 4.1, 0.55);

    // Subtle crisp glass specular highlights
    for (let y = 52; y <= 122; y++) {
      const hw = glassHW(y);
      plot(cx - hw + 6, y, 2); plot(cx - hw + 7, y, 2); plot(cx - hw + 8, y, 2);
      if (y > 60 && y < 118) plot(cx - hw + 9, y, dither(cx, y) < 0.2 ? 1 : 2);
      if (y > 70 && y < 108) plot(cx + hw - 7, y, 2);
    }

    // Front glass rim lip
    for (let x = cx - 32; x <= cx + 32; x++) {
      const u = (x - cx) / 32;
      const ry = Math.round(45 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.5);
      plot(x, ry, 1); plot(x, ry - 1, 2); plot(x, ry + 1, 1);
    }

    // Plump peach wedge perched right on the glass rim
    drawPeachWedge(101, 53 + Math.sin(ph + 1.0) * 0.9);

    // Sliding glistening condensation droplets on exterior glass
    const beads = [
      { x: 54, base: 72, off: 0 },
      { x: 86, base: 88, off: 16 },
      { x: 63, base: 102, off: 32 },
      { x: 49, base: 94, off: 24 }
    ];
    for (const b of beads) {
      const t = ((f + b.off) % 48) / 48;
      const y = b.base + t * 14;
      if (y < 123) {
        disc(b.x, y, 2.5, 1);
        disc(b.x, y, 1.5, 2);
        plot(b.x - 1, y - 1, 2);
        plot(b.x, y + 3, 1);
      }
    }

    // Glass outer contour reinforcement
    for (let y = 45; y <= 137; y++) {
      const hw = glassHW(y);
      plot(cx - hw - 1.5, y, 1); plot(cx - hw - 0.5, y, 1);
      plot(cx + hw + 1.5, y, 1); plot(cx + hw + 0.5, y, 1);
    }
    for (let x = cx - 28; x <= cx + 28; x++) {
      plot(x, 137, 1); plot(x, 138, 1);
    }

    // Sparkles
    const s1 = pulse(f, 2, 7, 11, 18);
    if (s1 > 0.15) drawStar(117, 36, Math.round(1 + s1 * 4));
    const s2 = pulse(f, 20, 25, 29, 36);
    if (s2 > 0.15) drawStar(45, 79, Math.round(1 + s2 * 4));
    const s3 = pulse(f, 34, 39, 43, 47);
    if (s3 > 0.15) drawStar(92, 111, Math.round(1 + s3 * 3.5));

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_peach_juice_mono;
},
function(){
const drink_banana_shake_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function glassHW(y) {
    if (y < 52 || y > 139) return -1;
    if (y <= 60) return 30 - (y - 52) * 0.2;
    if (y <= 92) return 28.4 - (y - 60) * 0.14;
    if (y <= 112) {
      const t = (y - 92) / 20;
      return 23.9 - Math.pow(t, 1.3) * 12.9;
    }
    if (y <= 122) return 11;
    const t = (y - 122) / 17;
    return 11 + t * t * 18;
  }

  function drawStraw(x0, y0, x1, y1, width) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const steps = Math.ceil(len) * 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = x0 + dx * t, sy = y0 + dy * t;
      for (let w = -width - 1.8; w <= width + 1.8; w += 0.5) {
        const px = sx + nx * w, py = sy + ny * w;
        if (Math.abs(w) > width) plot(px, py, 1);
        else {
          // Cheerful barber-striped straw in crisp 1-bit
          const stripe = Math.floor((t * 11 + (w / width) * 0.35)) % 2 === 0;
          if (stripe) plot(px, py, w < -width * 0.2 ? 2 : (dither(px, py) < 0.72 ? 2 : 1));
          else plot(px, py, w < -width * 0.3 ? 2 : (dither(px, py) < 0.22 ? 2 : 1));
        }
      }
    }
    disc(x0, y0, width + 1.4, 1);
    disc(x0, y0, width - 0.5, 2);
  }

  function drawBananaSlice(cx, cy, r) {
    // Round angled banana slice with peel arc and seed ring
    for (let y = Math.floor(cy - r - 3); y <= Math.ceil(cy + r + 3); y++) {
      for (let x = Math.floor(cx - r - 3); x <= Math.ceil(cx + r + 3); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r + 2.2) continue;
        if (d > r) { plot(x, y, 1); continue; }
        // Outer slight shaded peel rim on bottom/right
        if (d > r - 2.3 && (dx > -2 || dy > -2)) {
          plot(x, y, dither(x, y) < 0.42 ? 2 : 1);
          continue;
        }
        // Soft creamy white banana flesh
        let lum = 0.96 - (d / r) * 0.10;
        // Classic 3-lobe tiny seed dot center
        const ang = Math.atan2(dy, dx);
        if (d < r * 0.24 && (Math.sin(ang * 3) > 0.2 || d < 1.3)) lum = 0.16;
        else if (d < r * 0.44 && Math.abs(Math.sin(ang * 3)) < 0.12) lum = 0.45;
        plot(x, y, dither(x, y) < lum ? 2 : 1);
      }
    }
  }

  function drawCreamLayer(cx, cy, rx, ry, squish) {
    const sx = rx * (1 + squish * 0.04);
    const sy = ry * (1 - squish * 0.05);
    for (let y = Math.floor(cy - sy - 3); y <= Math.ceil(cy + sy + 3); y++) {
      for (let x = Math.floor(cx - sx - 3); x <= Math.ceil(cx + sx + 3); x++) {
        const u = (x - cx) / sx;
        const v = (y - cy) / sy;
        const scallop = Math.cos(u * Math.PI * 2.5) * (v > 0 ? 0.11 : 0.05);
        const d = u * u + v * v + scallop;
        if (d > 1.24) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        // Snowy fluffy whipped cream shading (heavy on underside only)
        let lum = 0.99;
        if (v > 0.35) lum = 0.92 - (v - 0.35) * 0.85;
        if (u > 0.45) lum -= (u - 0.45) * 0.42;
        if (v < -0.35 && u < 0.2) lum = 1.0;
        plot(x, y, dither(x, y) < clamp(lum, 0.3, 1) ? 2 : 1);
      }
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x0 + i, y0 - 1, 1); plot(x0 + i, y0 + 1, 1);
      plot(x0 - 1, y0 + i, 1); plot(x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(x0 + i, y0, 2); plot(x0, y0 + i, 2); }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const jiggle = Math.sin(ph * 2);
    buf.fill(0);

    const cx = 75;

    // Angled bright striped straw poking out top-left
    drawStraw(48, 22, 66, 56, 4.1);

    // Pedestal fountain glass & thick creamy banana shake
    for (let y = 52; y <= 139; y++) {
      const hw = glassHW(y);
      if (hw < 0) continue;
      for (let x = Math.floor(cx - hw - 2.6); x <= Math.ceil(cx + hw + 2.6); x++) {
        const dx = Math.abs(x - cx);
        if (dx > hw + 2.4) continue;
        if (dx >= hw - 1.2 || y >= 136) {
          plot(x, y, 1);
        } else if (y <= 107) {
          // Creamy pale shake body (very gentle Bayer halftone, subtle curved volume)
          const u = (x - cx) / hw;
          const depth = (y - 52) / 55;
          let lum = 0.92 - depth * 0.22;
          if (u > 0.35) lum -= (u - 0.35) * 0.28;
          if (u < -0.5) lum = 0.98;
          if (y > 96) lum -= (y - 96) * 0.025;
          // Crisp cream glass bevel flutes
          if (Math.abs(u) < 0.72 && Math.abs(Math.abs(u) - 0.38) < 0.04 && y > 62 && y < 100) lum -= 0.14;
          plot(x, y, dither(x, y) < clamp(lum, 0.35, 0.99) ? 2 : 1);
        } else if (y <= 122) {
          // Pedestal glass stem
          const u = (x - cx) / hw;
          let lum = 0.80 - u * 0.45;
          if (u < -0.35 && u > -0.65) lum = 0.98;
          if (y === 108 || y === 109) lum = 0.22;
          plot(x, y, dither(x, y) < clamp(lum, 0.12, 0.98) ? 2 : 1);
        } else {
          // Wide flared glass foot
          const u = (x - cx) / hw;
          const t = (y - 122) / 14;
          let lum = 0.88 - t * 0.32 - Math.abs(u) * 0.26;
          if (y === 128 || y === 129) lum = 0.96;
          if (y >= 133) lum = 0.15 + (Math.abs(u) < 0.58 ? 0.54 : 0);
          plot(x, y, dither(x, y) < clamp(lum, 0.08, 0.98) ? 2 : 1);
        }
      }
    }

    // Crisp left reflection bar on glass body
    for (let y = 59; y <= 98; y++) {
      const hw = glassHW(y);
      plot(cx - hw + 6, y, 2); plot(cx - hw + 7, y, 2);
      if (y > 64 && y < 92) plot(cx - hw + 8, y, dither(cx, y) < 0.25 ? 1 : 2);
    }

    // Outer glass silhouette reinforcement
    for (let y = 53; y <= 137; y++) {
      const hw = glassHW(y);
      plot(cx - hw - 1.5, y, 1); plot(cx - hw - 0.5, y, 1);
      plot(cx + hw + 1.5, y, 1); plot(cx + hw + 0.5, y, 1);
    }
    for (let x = cx - 29; x <= cx + 29; x++) {
      plot(x, 137, 1); plot(x, 138, 1);
    }

    // Billowing multi-tier swirled whipped cream dome with subtle elastic jiggle
    drawCreamLayer(cx, 54, 30.5, 10.5, jiggle);
    drawCreamLayer(cx - 1, 44, 24.0, 9.8, -jiggle * 0.8);
    drawCreamLayer(cx + 1, 35, 17.0, 8.8, jiggle * 0.9);
    // Pointed cream swirl peak curving slightly right
    for (let y = 18; y <= 34; y++) {
      const t = (y - 18) / 16;
      const peakX = cx + 5 - t * 4 + jiggle * (1 - t) * 1.4;
      const hw = 1.6 + t * 10.5;
      for (let x = Math.floor(peakX - hw - 2.2); x <= Math.ceil(peakX + hw + 2.2); x++) {
        const dx = Math.abs(x - peakX);
        if (dx > hw + 2.0) continue;
        if (dx >= hw) plot(x, y, 1);
        else {
          const lum = x > peakX + hw * 0.35 ? 0.65 : 0.99;
          plot(x, y, dither(x, y) < lum ? 2 : 1);
        }
      }
    }
    disc(cx + 5 + jiggle * 1.4, 18, 1.3, 1);
    // Glossy highlight arc across cream swirl
    plot(cx - 12, 41, 1); plot(cx - 11, 41, 2); plot(cx - 10, 41, 2);

    // Cute round banana slice tucked cleanly on right edge of cream dome
    drawBananaSlice(99, 51 + jiggle * 0.5, 12.5);

    // Dew drops shimmering on glass wall
    const d1y = 75 + ((f % 48) / 48) * 12;
    disc(56, d1y, 2.2, 1); disc(56, d1y, 1.3, 2);
    const d2y = 78 + (((f + 24) % 48) / 48) * 10;
    disc(92, d2y, 2.0, 1); disc(92, d2y, 1.1, 2);

    // Sparkles
    const s1 = pulse(f, 0, 5, 9, 16);
    if (s1 > 0.15) drawStar(111, 26, Math.round(1 + s1 * 4));
    const s2 = pulse(f, 18, 23, 27, 34);
    if (s2 > 0.15) drawStar(41, 66, Math.round(1 + s2 * 4));
    const s3 = pulse(f, 32, 37, 41, 47);
    if (s3 > 0.15) drawStar(92, 118, Math.round(1 + s3 * 3.5));

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_banana_shake_mono;
},
function(){
const ani_black_cat_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const val = fn(x, y, u, v, d);
          if (val) plot(x, y, val);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, v) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, v);
    }
  }

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const s1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const s2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const s3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (s1 < 0) || (s2 < 0) || (s3 < 0);
    const hasPos = (s1 > 0) || (s2 > 0) || (s3 > 0);
    return !(hasNeg && hasPos);
  }

  // Glossy black fur shader with sculptural white rim highlights and fine sheen ticks
  function glossyBlack(x, y, u, v, d) {
    const lit = (-0.55 * u - 0.65 * v + 0.52 * Math.sqrt(Math.max(0, 1 - d)));
    // Soft glossy crescent sheen on upper-left curves
    if (lit > 0.78 && d < 0.78 && d > 0.28) return dither(x, y) < 0.62 ? 2 : 1;
    if (lit > 0.66 && ((x + y) % 4 === 0)) return 2;
    if (lit > 0.52 && dither(x, y) < 0.14) return 2;
    return 1;
  }

  function drawTail(sway) {
    // Graceful tall S-curved black tail rising up the left side
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const swayOff = sway * t * t * 9;
      const x = 60 - Math.sin(t * Math.PI * 0.92) * 34 - t * 6 + swayOff;
      const y = 123 - t * 68 + Math.sin(t * Math.PI) * 5;
      const r = 7.0 - t * 1.4;
      pts.push([x, y, r]);
    }
    // Outer ink silhouette pass
    for (const [x, y, r] of pts) disc(x, y, r + 1.5, 1);
    // Glossy inner fur sheen ridge down the lit side of tail
    for (let i = 2; i < pts.length - 1; i++) {
      const [x, y, r] = pts[i];
      ell(x - 1.5, y - 0.8, r * 0.52, r * 0.48, (px, py) =>
        dither(px, py) < (0.28 + (i / pts.length) * 0.18) ? 2 : 1
      );
      if (i % 2 === 0) plot(x - r * 0.45, y - 1, 2);
    }
    // Bright crisp sheen crescent near tail tip
    const [tx, ty] = pts[pts.length - 2];
    plot(tx - 2, ty - 1, 2); plot(tx - 1, ty - 2, 2);
  }

  function drawEar(baseX, baseY, tipX, tipY, side) {
    const lx = baseX - side * 14, ly = baseY + 6;
    const rx = baseX + side * 12, ry = baseY - 2;
    const minX = Math.floor(Math.min(lx, rx, tipX) - 3);
    const maxX = Math.ceil(Math.max(lx, rx, tipX) + 3);
    const minY = Math.floor(Math.min(ly, ry, tipY) - 3);
    const maxY = Math.ceil(Math.max(ly, ry, tipY) + 3);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (inTri(x, y, lx, ly, tipX, tipY, rx, ry)) {
          plot(x, y, 1);
        }
      }
    }
    // Softly shaded pale inner ear triangle for unmistakable clarity
    const ix1 = baseX - side * 7, iy1 = baseY + 3;
    const ix2 = tipX - side * 1.5, iy2 = tipY + 6;
    const ix3 = baseX + side * 5, iy3 = baseY;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (inTri(x, y, ix1, iy1, ix2, iy2, ix3, iy3)) {
          const lum = 0.52 + (baseY - y) * 0.015;
          plot(x, y, dither(x, y) < clamp(lum, 0.25, 0.72) ? 2 : 1);
        }
      }
    }
    // White rim sheen on left ear edge
    if (side === -1) seg(tipX - 1, tipY + 3, lx + 2, ly - 3, 0.5, 2);
  }

  function drawEye(cx, cy, blink) {
    if (blink) {
      // Serene curved ink blink lash highlighted in white so it pops on black coat
      for (let dx = -8; dx <= 8; dx++) {
        const dy = Math.round((dx * dx) / 16 - 2);
        plot(cx + dx, cy + dy, 2);
        plot(cx + dx, cy + dy + 1, 2);
      }
      return;
    }
    // Large luminous cat eye (golden-feel bright iris ring on jet-black fur!)
    ell(cx, cy, 8.2, 8.8, () => 2);
    // Crisp dark rim
    for (let y = cy - 9; y <= cy + 9; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const d = (x - cx) * (x - cx) / 72 + (y - cy) * (y - cy) / 82;
        if (d > 0.85 && d <= 1.15) plot(x, y, 1);
      }
    }
    // Delicate iris gradient shading along upper lid
    ell(cx, cy, 7.2, 7.6, (x, y, u, v) => {
      if (v < -0.25) return dither(x, y) < 0.72 ? 2 : 1;
      return dither(x, y) < 0.90 ? 2 : 1;
    });
    // Vertical rounded dark pupil
    ell(cx, cy, 3.3, 6.2, () => 1);
    // Gleaming double white catchlights
    disc(cx - 2.6, cy - 3.0, 2.1, 2);
    plot(cx + 2.2, cy + 2.8, 2);
    plot(cx + 1.8, cy + 2.4, 2);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x0 + i, y0 - 1, 1); plot(x0 + i, y0 + 1, 1);
      plot(x0 - 1, y0 + i, 1); plot(x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(x0 + i, y0, 2); plot(x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph);
    const breath = Math.round(Math.sin(ph * 2) * 0.8);
    const blink = (f >= 28 && f <= 30);
    buf.fill(0);

    const cx = 86;
    // Tall curving black tail behind body
    drawTail(sway);

    // Seated body & rounded haunches with sculptural sheen highlights
    ell(cx, 108 + breath, 29, 28, glossyBlack);
    // Left haunch bulge
    ell(cx - 20, 114, 15, 20, glossyBlack);
    // Right haunch bulge
    ell(cx + 20, 114, 15, 20, (x, y, u, v, d) => {
      if (u > 0.65 && v < 0.2 && ((x + y) % 5 === 0)) return 2;
      return 1;
    });
    // Crisp white sheen separating haunch from torso
    for (let y = 98; y <= 122; y++) {
      const x = Math.round(cx - 24 + Math.sin((y - 98) * 0.14) * 3);
      if (y % 2 === 0) plot(x, y, 2);
    }

    // Neatly tucked front legs and paws
    ell(cx - 10, 118, 9, 17, (x, y, u, v, d) => {
      if (u < -0.45 && v < 0.25 && ((x + y) % 3 === 0)) return 2;
      return 1;
    });
    ell(cx + 10, 118, 9, 17, (x, y, u, v, d) => {
      if (u < -0.52 && v < 0.2 && ((x + y) % 5 === 0)) return 2;
      return 1;
    });
    // Paws separated with clean white toe shine lines
    ell(cx - 10, 134, 9.5, 5.5, (x, y, u, v) => (v < -0.3 ? 2 : 1));
    ell(cx + 10, 134, 9.5, 5.5, (x, y, u, v) => (v < -0.3 ? 2 : 1));
    // Center leg separation groove in crisp white
    for (let y = 108; y <= 135; y++) {
      if (y % 2 === 0) plot(cx, y, 2);
    }
    // Toe dividers
    plot(cx - 12, 133, 1); plot(cx - 7, 133, 1);
    plot(cx + 7, 133, 1); plot(cx + 12, 133, 1);

    // Distinct bright stippled collar band around neck
    for (let y = 80 + breath; y <= 88 + breath; y++) {
      for (let x = cx - 22; x <= cx + 22; x++) {
        const u = (x - cx) / 22;
        const cyCurve = y - (80 + breath) - u * u * 3.5;
        if (cyCurve >= 0 && cyCurve <= 6.2) {
          if (cyCurve < 1.2 || cyCurve > 5.0) plot(x, y, 1);
          else plot(x, y, dither(x, y) < (0.72 - u * 0.25) ? 2 : 1);
        }
      }
    }
    // Shiny round bell hanging at center of collar
    disc(cx, 91 + breath, 6.2, 1);
    disc(cx, 91 + breath, 4.5, 2);
    ell(cx, 91 + breath, 4.2, 4.2, (x, y, u, v) =>
      v > 0.35 || u > 0.45 ? (dither(x, y) < 0.35 ? 2 : 1) : 2
    );
    disc(cx, 92.8 + breath, 1.4, 1);
    plot(cx - 2, 89.2 + breath, 2); plot(cx - 1, 89.2 + breath, 2);

    // Pointed alert ears
    drawEar(cx - 18, 39 + breath, cx - 29, 17 + breath, -1);
    drawEar(cx + 18, 39 + breath, cx + 29, 17 + breath, 1);

    // Plush rounded black cat head
    ell(cx, 58 + breath, 29, 25, glossyBlack);
    // Cheek fluff tufts left & right
    ell(cx - 26, 62 + breath, 8, 7, glossyBlack);
    ell(cx + 26, 62 + breath, 8, 7, () => 1);
    // Fine crown sheen strokes separating ears from brow
    seg(cx - 14, 37 + breath, cx - 2, 35 + breath, 0.7, 2);
    seg(cx - 16, 40 + breath, cx - 8, 38 + breath, 0.5, 2);

    // Big expressive luminous eyes
    drawEye(cx - 11.5, 57 + breath, blink);
    drawEye(cx + 11.5, 57 + breath, blink);

    // Tiny cute bright-edged nose & smile
    disc(cx, 66 + breath, 2.3, 2);
    plot(cx, 65 + breath, 1); plot(cx - 1, 66 + breath, 1); plot(cx + 1, 66 + breath, 1);
    // Delicate white smile curve on black muzzle
    for (let dx = -6; dx <= 6; dx++) {
      if (dx === 0) { plot(cx, 68 + breath, 2); plot(cx, 69 + breath, 2); continue; }
      const dy = dx * dx > 9 ? 1 : 2;
      plot(cx + dx, 68 + breath + dy, 2);
    }

    // Crisp projecting whiskers (white inside cheek halo, black outside!)
    for (const s of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        const y0 = 64 + breath + i * 4;
        const y1 = y0 + i * 2.5;
        seg(cx + s * 22, y0, cx + s * 39, y1, 0.5, 1);
        seg(cx + s * 22, y0, cx + s * 27, y0 + i * 0.6, 0.4, 2);
      }
    }

    // Subtle bell glint twinkle
    if (f >= 10 && f <= 16) drawStar(cx - 5, 86 + breath, f === 13 ? 4 : 2);
    if (f >= 36 && f <= 42) drawStar(cx + 28, 34 + breath, f === 39 ? 3 : 2);

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_black_cat_mono;
},
function(){
const ani_white_cat_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function outlinedEll(cx, cy, rx, ry, fillFn) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.2) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        plot(x, y, fillFn(x, y, u, v, d));
      }
    }
  }

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const s1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const s2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const s3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (s1 < 0) || (s2 < 0) || (s3 < 0);
    const hasPos = (s1 > 0) || (s2 > 0) || (s3 > 0);
    return !(hasNeg && hasPos);
  }

  function snowyFur(x, y, u, v, d) {
    // Crisp pure white coat with sparse woodcut edge shading only on shadow side
    if (v > 0.58 || (u > 0.55 && v > -0.1)) {
      const sh = clamp((v - 0.5) * 0.65 + Math.max(0, u - 0.5) * 0.45, 0, 0.42);
      return dither(x, y) < 1 - sh ? 2 : 1;
    }
    return 2;
  }

  function drawPlumeTail(sway) {
    const pts = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const swayOff = sway * t * t * 9;
      const x = 60 - Math.sin(t * Math.PI * 0.9) * 35 - t * 5 + swayOff;
      const y = 123 - t * 70 + Math.sin(t * Math.PI * 1.1) * 5;
      // Lush fluffy plume tapering nicely toward the tip
      const fluff = Math.sin(t * Math.PI * 5) * 1.0;
      const r = 7.4 + Math.sin(t * Math.PI * 0.92) * 3.8 + fluff * 0.5 - t * 1.5;
      pts.push([x, y, r]);
    }
    // Pass 1: black ink outer contour
    for (const [x, y, r] of pts) disc(x, y, r + 2.2, 1);
    // Pass 2: fluffy white plume interior with light bottom-side stippling
    for (let i = 0; i < pts.length; i++) {
      const [x, y, r] = pts[i];
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const shadow = (dx > r * 0.35 && dy > 0) ? 0.72 : 1.0;
            plot(x + dx, y + dy, dither(x + dx, y + dy) < shadow ? 2 : 1);
          }
        }
      }
    }
  }

  function drawEar(baseX, baseY, tipX, tipY, side) {
    const lx = baseX - side * 14, ly = baseY + 6;
    const rx = baseX + side * 12, ry = baseY - 2;
    const minX = Math.floor(Math.min(lx, rx, tipX) - 4);
    const maxX = Math.ceil(Math.max(lx, rx, tipX) + 4);
    const minY = Math.floor(Math.min(ly, ry, tipY) - 4);
    const maxY = Math.ceil(Math.max(ly, ry, tipY) + 4);
    // Outer ink triangle expanded via 3x3 dilation
    const mask = new Uint8Array((maxX - minX + 1) * (maxY - minY + 1));
    const W = maxX - minX + 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (inTri(x, y, lx, ly, tipX, tipY, rx, ry)) mask[(y - minY) * W + (x - minX)] = 1;
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const hit = mask[(y - minY) * W + (x - minX)];
        if (hit) { plot(x, y, 2); continue; }
        let edge = false;
        for (let oy = -2; oy <= 2 && !edge; oy++) {
          for (let ox = -2; ox <= 2 && !edge; ox++) {
            const nx = x + ox - minX, ny = y + oy - minY;
            if (nx >= 0 && ny >= 0 && nx < W && ny <= maxY - minY && ox * ox + oy * oy <= 5) {
              if (mask[ny * W + nx]) edge = true;
            }
          }
        }
        if (edge) plot(x, y, 1);
      }
    }
    // Softly shaded pale pink-feeling inner ear triangle
    const ix1 = baseX - side * 7, iy1 = baseY + 3;
    const ix2 = tipX - side * 1.4, iy2 = tipY + 6.5;
    const ix3 = baseX + side * 5, iy3 = baseY + 0.5;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (inTri(x, y, ix1, iy1, ix2, iy2, ix3, iy3)) {
          plot(x, y, dither(x, y) < 0.62 ? 2 : 1);
        }
      }
    }
  }

  function drawBlueEye(cx, cy, blink) {
    if (blink) {
      for (let dx = -7; dx <= 7; dx++) {
        const dy = Math.round((dx * dx) / 14 - 1);
        plot(cx + dx, cy + dy, 1); plot(cx + dx, cy + dy + 1, 1);
      }
      return;
    }
    // Crisp dark rimmed clear blue-feeling bright eye
    outlinedEll(cx, cy, 7.6, 8.2, (x, y, u, v, d) => {
      // Shaded sky-blue upper iris, bright airy lower iris
      if (d > 0.72) return 1;
      const irisLum = v < -0.15 ? 0.52 : 0.84;
      return dither(x, y) < irisLum ? 2 : 1;
    });
    // Round crisp dark pupil
    disc(cx, cy + 0.3, 4.1, 1);
    // Gleaming catchlights
    disc(cx - 2.3, cy - 2.7, 2.0, 2);
    plot(cx + 2.2, cy + 2.4, 2);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x0 + i, y0 - 1, 1); plot(x0 + i, y0 + 1, 1);
      plot(x0 - 1, y0 + i, 1); plot(x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(x0 + i, y0, 2); plot(x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph);
    const breath = Math.round(Math.sin(ph * 2) * 0.7);
    const earTwitch = (f >= 12 && f <= 18) ? Math.sin(((f - 12) / 6) * Math.PI) * 5.5 : 0;
    const blink = (f >= 33 && f <= 35);
    buf.fill(0);

    const cx = 86;
    drawPlumeTail(sway);

    // Body & soft haunches
    outlinedEll(cx, 108 + breath, 29, 28, snowyFur);
    outlinedEll(cx - 20, 114, 15, 20, snowyFur);
    outlinedEll(cx + 20, 114, 15, 20, (x, y, u, v) =>
      dither(x, y) < (u > 0.35 ? 0.68 : 0.94) ? 2 : 1
    );
    // Clean inner thigh seam hint
    for (let y = 104; y <= 128; y++) {
      const lx = Math.round(cx - 22 - Math.sin((y - 104) * 0.14) * 2);
      if (y % 2 === 0) plot(lx, y, 1);
    }

    // Fluffy scalloped chest ruff below chin
    for (let i = -2; i <= 2; i++) {
      const fx = cx + i * 7.5;
      const fy = 91 + breath + (2 - Math.abs(i)) * 2.5;
      disc(fx, fy, 7.6, 1);
    }
    for (let i = -2; i <= 2; i++) {
      const fx = cx + i * 7.5;
      const fy = 91 + breath + (2 - Math.abs(i)) * 2.5;
      disc(fx, fy, 5.6, 2);
      for (let dx = -5; dx <= 5; dx++) {
        for (let dy = 2; dy <= 5; dy++) {
          if (dx * dx + dy * dy < 28 && dither(fx + dx, fy + dy) < 0.25) plot(fx + dx, fy + dy, 1);
        }
      }
    }

    // Front legs & delicate snowy paws
    outlinedEll(cx - 10, 119, 8.8, 16, snowyFur);
    outlinedEll(cx + 10, 119, 8.8, 16, snowyFur);
    outlinedEll(cx - 10, 134, 9.5, 5.2, () => 2);
    outlinedEll(cx + 10, 134, 9.5, 5.2, () => 2);
    plot(cx - 12, 135, 1); plot(cx - 7, 135, 1);
    plot(cx + 7, 135, 1); plot(cx + 12, 135, 1);
    // Erase inner crease top so ruff merges naturally
    for (let y = 100; y <= 108; y++) {
      for (let x = cx - 14; x <= cx + 14; x++) {
        if (Math.abs(x - cx) > 1) plot(x, y, 2);
      }
    }

    // Alert fluffy ears (right ear twitches delicately!)
    drawEar(cx - 18, 39 + breath, cx - 29, 17 + breath, -1);
    drawEar(cx + 18, 39 + breath, cx + 29 + earTwitch, 17 + breath + earTwitch * 0.65, 1);

    // Elegant fluffy white head
    outlinedEll(cx, 58 + breath, 29, 24.5, snowyFur);
    // Soft cheek fluff tufts
    outlinedEll(cx - 26, 62 + breath, 7.5, 6.2, () => 2);
    outlinedEll(cx + 26, 62 + breath, 7.5, 6.2, (x, y, u) => (u > 0.3 && dither(x, y) < 0.32 ? 1 : 2));
    // Re-open cheek interior smoothly into face
    for (let y = 55 + breath; y <= 67 + breath; y++) {
      for (let x = cx - 26; x <= cx + 26; x++) {
        if (Math.abs(x - cx) > 20) plot(x, y, 2);
      }
    }
    // Delicate forehead fur tufts
    plot(cx - 4, 35 + breath, 1); plot(cx - 2, 34 + breath, 1);
    plot(cx + 3, 35 + breath, 1);

    // Clear expressive eyes
    drawBlueEye(cx - 11.5, 57 + breath, blink);
    drawBlueEye(cx + 11.5, 57 + breath, blink);

    // Tiny pink-feeling nose & gentle mouth
    disc(cx, 66 + breath, 2.1, 1);
    plot(cx, 65.5 + breath, 2);
    for (let dx = -5; dx <= 5; dx++) {
      const dy = dx === 0 ? 1 : (Math.abs(dx) < 3 ? 2 : 1);
      plot(cx + dx, 68 + breath + dy, 1);
    }
    plot(cx, 68 + breath, 1);

    // Subtle delicate blush stipples under eyes
    for (const s of [-1, 1]) {
      plot(cx + s * 19, 64 + breath, 1);
      plot(cx + s * 17, 65 + breath, 1);
    }

    // Crisp whisker lines
    for (const s of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        const y0 = 64 + breath + i * 4;
        for (let k = 0; k <= 16; k++) {
          plot(cx + s * (23 + k), y0 + i * (k * 0.16), 1);
        }
      }
    }

    // Gentle floating sparkle stars
    if (f >= 4 && f <= 12) drawStar(124, 33, Math.round(1 + Math.sin(((f - 4) / 8) * Math.PI) * 3.2));
    if (f >= 24 && f <= 32) drawStar(32, 42, Math.round(1 + Math.sin(((f - 24) / 8) * Math.PI) * 2.8));

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_white_cat_mono;
},
function(){
const ani_orange_tabby_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function seg(x0, y0, x1, y1, r, v) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, v);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) plot(x, y, fn(x, y, u, v, d));
      }
    }
  }

  function outlinedEll(cx, cy, rx, ry, fillFn) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.2) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        plot(x, y, fillFn(x, y, u, v, d));
      }
    }
  }

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const s1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const s2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const s3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (s1 < 0) || (s2 < 0) || (s3 < 0);
    const hasPos = (s1 > 0) || (s2 > 0) || (s3 > 0);
    return !(hasNeg && hasPos);
  }

  // Sunny warm mid-light tabby base coat (airy stippled orange-feeling tone)
  function tabbyFur(x, y, u, v) {
    let lum = 0.74 - Math.max(0, u) * 0.14 - Math.max(0, v) * 0.16;
    return dither(x, y) < clamp(lum, 0.36, 0.86) ? 2 : 1;
  }

  function drawRingedTail(sway) {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const swayOff = sway * t * t * 10;
      const x = 60 - Math.sin(t * Math.PI * 0.85) * 36 - t * 5 + swayOff;
      const y = 123 - t * 65 + Math.sin(t * Math.PI * 1.1) * 4;
      const r = 8.0 - t * 1.5;
      pts.push([x, y, r, t]);
    }
    for (const [x, y, r] of pts) disc(x, y, r + 2.1, 1);
    for (const [x, y, r, t] of pts) {
      const isStripe = Math.sin(t * Math.PI * 11.5) > 0.35;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const lum = isStripe ? 0.16 : 0.76 - (dx / r) * 0.12;
            plot(x + dx, y + dy, dither(x + dx, y + dy) < lum ? 2 : 1);
          }
        }
      }
    }
  }

  function drawEar(baseX, baseY, tipX, tipY, side) {
    const lx = baseX - side * 14, ly = baseY + 6;
    const rx = baseX + side * 12, ry = baseY - 2;
    const minX = Math.floor(Math.min(lx, rx, tipX) - 4);
    const maxX = Math.ceil(Math.max(lx, rx, tipX) + 4);
    const minY = Math.floor(Math.min(ly, ry, tipY) - 4);
    const maxY = Math.ceil(Math.max(ly, ry, tipY) + 4);
    const W = maxX - minX + 1;
    const mask = new Uint8Array(W * (maxY - minY + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (inTri(x, y, lx, ly, tipX, tipY, rx, ry)) mask[(y - minY) * W + (x - minX)] = 1;
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (mask[(y - minY) * W + (x - minX)]) {
          plot(x, y, dither(x, y) < 0.72 ? 2 : 1);
          continue;
        }
        let edge = false;
        for (let oy = -2; oy <= 2 && !edge; oy++) {
          for (let ox = -2; ox <= 2 && !edge; ox++) {
            const nx = x + ox - minX, ny = y + oy - minY;
            if (nx >= 0 && ny >= 0 && nx < W && ny <= maxY - minY && ox * ox + oy * oy <= 5 && mask[ny * W + nx]) edge = true;
          }
        }
        if (edge) plot(x, y, 1);
      }
    }
    // Inner shaded ear cup
    const ix1 = baseX - side * 7, iy1 = baseY + 3;
    const ix2 = tipX - side * 1.2, iy2 = tipY + 6.5;
    const ix3 = baseX + side * 5, iy3 = baseY + 0.5;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (inTri(x, y, ix1, iy1, ix2, iy2, ix3, iy3)) {
          plot(x, y, dither(x, y) < 0.42 ? 2 : 1);
        }
      }
    }
  }

  function drawEye(cx, cy, blink) {
    if (blink) {
      for (let dx = -7; dx <= 7; dx++) {
        const dy = Math.round((dx * dx) / 14 - 1);
        plot(cx + dx, cy + dy, 1); plot(cx + dx, cy + dy + 1, 1);
      }
      return;
    }
    outlinedEll(cx, cy, 7.6, 8.2, (x, y, u, v, d) => {
      if (d > 0.72) return 1;
      return dither(x, y) < (v < -0.15 ? 0.58 : 0.90) ? 2 : 1;
    });
    ell(cx, cy + 0.2, 3.6, 5.4, () => 1);
    disc(cx - 2.3, cy - 2.8, 2.0, 2);
    plot(cx + 2.1, cy + 2.6, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph);
    const breath = Math.round(Math.sin(ph * 2) * 0.8);
    const wTwitch = Math.sin(ph * 3) * 1.8;
    const blink = (f >= 24 && f <= 26);
    buf.fill(0);

    const cx = 86;
    drawRingedTail(sway);

    // Plump rounded tabby body & tiger flank stripes
    outlinedEll(cx, 108 + breath, 31, 28, (x, y, u, v) => {
      const band = Math.sin((y - 90) * 0.52 + Math.abs(u) * 1.4);
      if (band > 0.62 && Math.abs(u) > 0.35) return 1;
      return tabbyFur(x, y, u, v);
    });
    outlinedEll(cx - 21, 114, 15.5, 20, (x, y, u, v) => {
      if (Math.sin((y - 98) * 0.55) > 0.55 && u < 0.2) return 1;
      return tabbyFur(x, y, u, v);
    });
    outlinedEll(cx + 21, 114, 15.5, 20, (x, y, u, v) => {
      if (Math.sin((y - 98) * 0.55) > 0.55 && u > -0.2) return 1;
      return tabbyFur(x, y, u, v);
    });

    // Crisp snowy white chest bib
    outlinedEll(cx, 97 + breath, 15.5, 13.5, (x, y, u, v) => (v > 0.65 && dither(x, y) < 0.25 ? 1 : 2));

    // Front striped legs + cute snowy paws
    for (const side of [-1, 1]) {
      outlinedEll(cx + side * 10.5, 119, 9.2, 16, (x, y, u, v) => {
        if (y > 110 && y < 126 && Math.sin((y - 110) * 0.85) > 0.52) return 1;
        return tabbyFur(x, y, u, v);
      });
      outlinedEll(cx + side * 10.5, 134, 9.8, 5.5, () => 2);
      plot(cx + side * 10.5 - 2, 135, 1); plot(cx + side * 10.5 + 2, 135, 1);
    }

    // Ears
    drawEar(cx - 18, 39 + breath, cx - 29, 18 + breath, -1);
    drawEar(cx + 18, 39 + breath, cx + 29, 18 + breath, 1);

    // Chubby round tabby head
    outlinedEll(cx, 59 + breath, 30.5, 25, tabbyFur);
    // Bold iconic dark forehead M-stripe marking!
    seg(cx - 6, 36 + breath, cx - 4, 47 + breath, 1.5, 1);
    seg(cx, 35 + breath, cx, 46 + breath, 1.6, 1);
    seg(cx + 6, 36 + breath, cx + 4, 47 + breath, 1.5, 1);
    // Side tabby cheek stripes
    for (const s of [-1, 1]) {
      seg(cx + s * 22, 55 + breath, cx + s * 29, 53 + breath, 1.1, 1);
      seg(cx + s * 21, 61 + breath, cx + s * 29, 60 + breath, 1.1, 1);
      seg(cx + s * 19, 67 + breath, cx + s * 27, 68 + breath, 1.0, 1);
    }

    // Crisp snowy white muzzle & chin oval
    outlinedEll(cx, 69 + breath, 13.5, 8.2, () => 2);
    // Re-open top edge softly under eyes so muzzle blends smoothly
    for (let x = cx - 10; x <= cx + 10; x++) plot(x, 61 + breath, dither(x, 61) < 0.72 ? 2 : 1);

    // Expressive round eyes
    drawEye(cx - 11.5, 57 + breath, blink);
    drawEye(cx + 11.5, 57 + breath, blink);

    // Cute nose & happy w-smile
    disc(cx, 66.5 + breath, 2.2, 1);
    plot(cx - 0.5, 65.8 + breath, 2);
    for (let dx = -5; dx <= 5; dx++) {
      const dy = dx === 0 ? 1 : (Math.abs(dx) < 3 ? 2 : 1);
      plot(cx + dx, 68.5 + breath + dy, 1);
    }
    plot(cx, 68.5 + breath, 1);

    // Twitching long crisp whiskers
    for (const s of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        const y0 = 65 + breath + i * 3.8;
        const y1 = y0 + i * 2.2 + wTwitch * (i === 0 ? 0.5 : 1);
        seg(cx + s * 20, y0, cx + s * 39, y1, 0.55, 1);
      }
    }

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_orange_tabby_mono;
},
function(){
const ani_tuxedo_cat_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const val = fn(x, y, u, v, d);
          if (val) plot(x, y, val);
        }
      }
    }
  }

  function outlinedEll(cx, cy, rx, ry, fillFn) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.2) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        plot(x, y, fillFn(x, y, u, v, d));
      }
    }
  }

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const s1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const s2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const s3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (s1 < 0) || (s2 < 0) || (s3 < 0);
    const hasPos = (s1 > 0) || (s2 > 0) || (s3 > 0);
    return !(hasNeg && hasPos);
  }

  // Silky dark charcoal-black tuxedo coat with sculptural sheen ticks
  function darkCoat(x, y, u, v, d) {
    const lit = -0.5 * u - 0.65 * v + 0.45 * Math.sqrt(Math.max(0, 1 - d));
    if (lit > 0.72 && ((x + y) % 4 === 0)) return 2;
    if (lit > 0.56 && dither(x, y) < 0.12) return 2;
    return 1;
  }

  function drawTail(sway) {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const swayOff = sway * t * t * 10;
      const x = 60 - Math.sin(t * Math.PI * 0.9) * 36 - t * 5 + swayOff;
      const y = 123 - t * 66 + Math.sin(t * Math.PI * 1.1) * 4;
      const r = 7.2 - t * 1.1;
      pts.push([x, y, r, t]);
    }
    for (const [x, y, r] of pts) disc(x, y, r + 1.8, 1);
    for (const [x, y, r, t] of pts) {
      if (t > 0.79) {
        disc(x, y, r - 0.2, 2);
      } else {
        ell(x - 1.2, y - 0.8, r * 0.48, r * 0.45, (px, py) => (dither(px, py) < 0.22 ? 2 : 1));
      }
    }
  }

  // Render entire head onto a tilted local buffer around pivot (cx, 84)
  function drawTiltedHead(cx, pivotY, tiltAng, blink) {
    const ca = Math.cos(-tiltAng), sa = Math.sin(-tiltAng);
    const invRx = 1 / 29, invRy = 1 / 24.5;
    const invEx = 1 / 7.8, invEy = 1 / 8.4;
    const invPx = 1 / 3.8, invPy = 1 / 5.8;
    const hw = 43, hh = 72;
    for (let sy = pivotY - hh; sy <= pivotY + 12; sy++) {
      const ry = sy - pivotY;
      for (let sx = cx - hw; sx <= cx + hw; sx++) {
        const rx = sx - cx;
        const hx = rx * ca - ry * sa;
        const hy = rx * sa + ry * ca + 26;
        if (hx < -42 || hx > 42 || hy < -44 || hy > 28) continue;

        let col = 0;
        const ahx = hx < 0 ? -hx : hx;
        const hu = hx * invRx, hv = hy * invRy;
        const hd = hu * hu + hv * hv;

        if (hy < -10 && ahx > 7 && ahx < 34) {
          const inE = inTri(ahx, hy, 32, -13, 29, -41, 8, -19);
          if (inE) {
            col = inTri(ahx, hy, 25, -15, 26, -33, 13, -19)
              ? (dither(sx, sy) < 0.52 ? 2 : 1)
              : 1;
          }
        }
        if (hd <= 1.0) {
          // Clean symmetrical inverted-V (ハチワレ) white blaze splitting black mask
          const blazeHalf = hy < -9 ? -1 : Math.min(22, (hy + 9) * 1.08);
          const inBlaze = ahx <= blazeHalf;
          if (inBlaze) {
            col = 2;
          } else {
            const lit = -0.5 * hu - 0.65 * hv + 0.45 * Math.sqrt(1 - hd);
            col = (lit > 0.72 && ((sx + sy) & 3) === 0) ? 2 : 1;
          }
          if (hd > 0.87 && (!inBlaze || hy > 16 || ahx > 21)) col = 1;
        } else if (hd <= 1.15 && col === 0) {
          col = 1;
        } else if (col === 0 && ahx > 20 && ahx < 35 && hy > -1 && hy < 13) {
          const cu = (ahx - 27) / 6.5, cv = (hy - 6) / 5.5;
          const cd = cu * cu + cv * cv;
          if (cd <= 1.0) col = 2;
          else if (cd <= 1.35) col = 1;
        }

        if (hy > -10 && hy < 12 && ahx > 3 && ahx < 21) {
          const ex = ahx - 11.5, ey = hy - 1;
          const edx = ex * invEx, edy = ey * invEy;
          const ed = edx * edx + edy * edy;
          if (blink) {
            if (Math.abs(ex) < 7 && Math.abs(ey - ((ex * ex) / 16 - 1.5)) < 1.2) col = 2;
          } else if (ed <= 1.0) {
            if (ed > 0.78) col = 1;
            else {
              const pdx = ex * invPx, pdy = ey * invPy;
              if (pdx * pdx + pdy * pdy <= 1.0) col = 1;
              else col = dither(sx, sy) < (ey < -1 ? 0.64 : 0.94) ? 2 : 1;
              const c1x = (hx < 0 ? ex + 2.3 : ex - 2.3), c1y = ey + 2.8;
              if (c1x * c1x + c1y * c1y < 4.2) col = 2;
            }
          }
        }

        if (hy > 6 && hy < 14 && ahx < 7) {
          const dyN = hy - 8.5;
          if (hx * hx + dyN * dyN <= 4.4) col = 1;
          else if (ahx <= 5.5 && Math.abs(hy - (10.5 + (ahx < 3 && ahx > 0.4 ? 1.5 : 0.5))) < 0.95) col = 1;
          else if (ahx < 0.8 && hy >= 9 && hy <= 11.5) col = 1;
        }

        if (ahx >= 21 && ahx <= 39 && hy > -1 && hy < 17) {
          const off = (ahx - 21) * 0.14;
          if (Math.abs(hy - (3.2 - off)) < 0.72 ||
              Math.abs(hy - 7.0) < 0.72 ||
              Math.abs(hy - (10.8 + off)) < 0.72) col = 1;
        }

        if (col) plot(sx, sy, col);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph);
    const tilt = Math.sin(ph) * 0.11; // Gentle head tilt!
    const breath = Math.round(Math.sin(ph * 2) * 0.6);
    const blink = (f >= 30 && f <= 32);
    buf.fill(0);

    const cx = 86;
    drawTail(sway);

    // Seated sleek tuxedo body
    ell(cx, 108 + breath, 29, 28, darkCoat);
    ell(cx - 20, 114, 15, 20, darkCoat);
    ell(cx + 20, 114, 15, 20, () => 1);
    // White inner chest bib triangle
    for (let y = 84 + breath; y <= 122; y++) {
      const t = (y - (84 + breath)) / 38;
      const hw = 14 - t * 6.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        plot(x, y, 2);
      }
    }
    // Crisp white thigh sheen divider on left
    for (let y = 100; y <= 124; y++) {
      if (y % 2 === 0) plot(Math.round(cx - 23 + Math.sin((y - 100) * 0.14) * 2), y, 2);
    }

    // Front legs neatly aligned together with iconic crisp WHITE SOCKS!
    for (const side of [-1, 1]) {
      ell(cx + side * 9.5, 118, 8.6, 17, (x, y, u, v, d) => {
        if (y >= 122) return 2; // Crisp snowy white socks!
        return darkCoat(x, y, u, v, d);
      });
      outlinedEll(cx + side * 9.5, 134, 9.2, 5.4, () => 2);
      // Black ankle sock cuff outline
      plot(cx + side * 9.5 - 2, 135, 1); plot(cx + side * 9.5 + 2, 135, 1);
    }
    // Center leg separation line down between matching socks
    for (let y = 114; y <= 135; y++) plot(cx, y, 1);

    // Gently tilting tuxedo head
    drawTiltedHead(cx, 84 + breath, tilt, blink);

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_tuxedo_cat_mono;
},
function(){
const ani_corgi_dog_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function outlinedEll(cx, cy, rx, ry, fillFn) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.18) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        plot(x, y, fillFn(x, y, u, v, d));
      }
    }
  }

  function fawnCoat(x, y, u, v) {
    const lum = 0.72 - Math.max(0, v) * 0.20 - Math.max(0, u) * 0.08;
    return dither(x, y) < clamp(lum, 0.38, 0.85) ? 2 : 1;
  }

  function drawEar(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const pad = Math.ceil(Math.max(rx, ry)) + 5;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = (x - cx) * ca + (y - cy) * sa;
        const dy = -(x - cx) * sa + (y - cy) * ca;
        // Broad rounded fox-like Welsh Corgi ear profile
        const t = clamp((dy + ry) / (ry * 2), 0, 1);
        const w = rx * (0.38 + Math.pow(t, 0.75) * 0.68);
        const q = (dx / w) * (dx / w) + (dy / ry) * (dy / ry);
        if (q > 1.24) continue;
        if (q > 1.0) { plot(x, y, 1); continue; }
        // Light soft concave inner ear cup
        if (q < 0.58 && dy > -ry * 0.62 && dy < ry * 0.72) {
          plot(x, y, dither(x, y) < 0.88 - t * 0.22 ? 2 : 1);
        } else {
          plot(x, y, fawnCoat(x, y, dx / rx, dy / ry));
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 2.2);
    const tailWag = Math.sin(ph * 4) * 5.2;
    const earBob = Math.sin(ph * 2) * 0.08;
    const blink = (f >= 32 && f <= 34);
    buf.fill(0);

    // Cute stubby bobbed corgi tail wagging energetically on left
    const tx = 27 + tailWag * 0.55;
    const ty = 80 - Math.abs(tailWag) * 0.75 - bounce;
    outlinedEll(tx, ty, 7.6, 6.2, (x, y, u, v) => (u < -0.2 ? 2 : fawnCoat(x, y, u, v)));

    // Short back left leg (behind)
    outlinedEll(46, 118, 8.2, 13, (x, y, u, v) => (v > 0.2 ? 2 : dither(x, y) < 0.58 ? 2 : 1));
    outlinedEll(49, 130, 8.6, 4.6, () => 2);

    // Short front left leg (behind)
    outlinedEll(88, 118, 8.0, 13, (x, y, u, v) => (v > 0.2 ? 2 : dither(x, y) < 0.62 ? 2 : 1));
    outlinedEll(91, 130, 8.6, 4.6, () => 2);

    // Plump bread-loaf corgi torso facing right
    outlinedEll(67, 94 - bounce, 39, 25, (x, y, u, v) => {
      // Iconic white belly & chest collar!
      if (v > 0.36 || u > 0.52) return v > 0.72 && dither(x, y) < 0.25 ? 1 : 2;
      // Fawn saddle coat across back and plump loaf rump
      return fawnCoat(x, y, u, v);
    });
    // Rounded fluffy bread-loaf butt curve line
    for (let y = 80 - bounce; y <= 106 - bounce; y++) {
      const lx = Math.round(35 + Math.sin((y - 80) * 0.12) * 3);
      if (y % 2 === 0 && dither(lx, y) < 0.4) plot(lx, y, 1);
    }

    // Short front & back near legs with white socks
    outlinedEll(54, 118, 9.2, 14, (x, y, u, v) => (y > 113 ? 2 : fawnCoat(x, y, u, v)));
    outlinedEll(57, 131, 9.6, 4.8, () => 2);
    plot(59, 132, 1); plot(62, 132, 1);

    outlinedEll(96, 118, 8.6, 14, (x, y, u, v) => (y > 106 ? 2 : fawnCoat(x, y, u, v)));
    outlinedEll(99, 131, 9.2, 4.8, () => 2);
    plot(101, 132, 1); plot(104, 132, 1);

    // Fluffy big white chest ruff
    outlinedEll(103, 94 - bounce, 14, 16, (x, y, u, v) => (v > 0.65 && dither(x, y) < 0.25 ? 1 : 2));

    // Broad iconic upright fox-like Corgi ears tilted outward!
    drawEar(84 - earBob * 6, 33 - bounce, 13.5, 16.5, -0.46 + earBob);
    drawEar(117 + earBob * 6, 35 - bounce, 12.8, 15.8, 0.48 - earBob);

    // Happy round corgi head
    outlinedEll(103, 62 - bounce, 24.5, 22, (x, y, u, v) => {
      // Bright white cheek / muzzle & central blaze
      if (v > 0.16 || (Math.abs(u - 0.15) < 0.19 && v > -0.82)) return 2;
      return fawnCoat(x, y, u, v);
    });
    // Fluffy side cheek tuft
    outlinedEll(83, 68 - bounce, 7.8, 7.0, () => 2);
    for (let y = 63 - bounce; y <= 73 - bounce; y++) {
      for (let x = 85; x <= 93; x++) plot(x, y, 2);
    }

    // Broad smiling white snout/muzzle projecting right
    outlinedEll(124, 67 - bounce, 12.5, 9.2, (x, y, u, v) => (v > 0.62 && dither(x, y) < 0.22 ? 1 : 2));
    // Re-open seam connecting snout to face
    for (let y = 61 - bounce; y <= 74 - bounce; y++) {
      for (let x = 113; x <= 122; x++) plot(x, y, 2);
    }

    // Shiny cute button nose
    disc(132.5, 62.5 - bounce, 4.1, 1);
    plot(131.5, 61.2 - bounce, 2); plot(132.2, 61.2 - bounce, 2);

    // Joyful smiling open mouth & bobbing little tongue!
    const tOut = Math.round(Math.sin(ph * 2) * 1.2);
    for (let x = 118; x <= 130; x++) {
      const dx = x - 124;
      const my = Math.round(70.5 - bounce - dx * dx * 0.05 + (dx > 2 ? -1 : 0));
      plot(x, my, 1); plot(x, my + 1, 1);
    }
    // Cute shaded happy tongue hanging slightly down
    outlinedEll(125, 75.5 - bounce + tOut * 0.6, 3.8, 4.8, (x, y, u, v) => {
      if (Math.abs(u) < 0.14 && v < 0.4) return 1;
      return dither(x, y) < 0.56 ? 2 : 1;
    });

    // Cheerful dark expressive eye(s)
    if (blink) {
      for (let dx = -4; dx <= 4; dx++) {
        plot(112 + dx, 56 - bounce + Math.round((dx * dx) / 8), 1);
        plot(95 + dx, 57 - bounce + Math.round((dx * dx) / 8), 1);
      }
    } else {
      disc(114, 56 - bounce, 4.2, 1);
      disc(112.7, 54.6 - bounce, 1.4, 2);
      disc(97, 57 - bounce, 3.5, 1);
      disc(95.9, 55.8 - bounce, 1.2, 2);
    }
    // Cute blush cheek stipple
    plot(105, 65 - bounce, 1); plot(107, 65.5 - bounce, 1);

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_corgi_dog_mono;
}
]);
