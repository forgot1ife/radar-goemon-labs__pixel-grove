window.pixelBatch("8911-mono",[
function(){
const gui_boss_skull_mono = (() => {
  // 強敵ボスマーク 1-bit 12fps 36コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function drawAura(f) {
    const t = (f / 36) * Math.PI * 2;
    for (let y = 14; y <= 140; y++) {
      for (let x = 14; x <= 142; x++) {
        const dx = x - 78;
        const dy = y - 80;
        const d = Math.hypot(dx / 55, dy / 55);
        const ang = Math.atan2(dy, dx);
        const upBias = Math.max(0, -dy / 56);
        const lick =
          Math.sin(ang * 5 - t * 2) * 0.12 +
          Math.sin(ang * 3 + t) * 0.10 +
          Math.sin(y * 0.11 + t * 2) * 0.08;
        const radius = 0.94 + upBias * 0.15 + lick;
        if (d > radius) continue;
        const edge = radius - d;
        // Dark ominous purple aura: inked fringe with crackling halftone flame interior
        let v = 1;
        if (edge > 0.34) v = bayerAt(x, y) < 0.52 ? 2 : 1;
        else if (edge > 0.19) v = ((x + y) % 4 === 0) ? 2 : (bayerAt(x, y) < 0.24 ? 2 : 1);
        else if (edge > 0.08) v = bayerAt(x, y) < 0.1 ? 2 : 1;
        dot(scratch, x, y, v);
      }
    }

    // Rising aura flame sparks
    for (let i = 0; i < 6; i++) {
      const ph = (f + i * 6) % 36;
      const u = ph / 36;
      const side = i % 2 === 0 ? -1 : 1;
      const sx = Math.round(78 + side * (36 + (i % 3) * 8) + Math.sin(u * Math.PI * 2 + i) * 5.5);
      const sy = Math.round(112 - u * 84);
      if (sy >= 16 && sy <= 136) {
        dot(scratch, sx, sy, 2);
        dot(scratch, sx + 1, sy, 2);
        dot(scratch, sx, sy + 1, 2);
        if (u < 0.65) dot(scratch, sx, sy + 2, 1);
      }
    }
    flush(frameBuf, 3);
  }

  function drawHorns(bob) {
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 36; s++) {
        const t = s / 36;
        const cx = 78 + side * (26 + t * 32 - t * t * 7.5);
        const cy = 49 + bob - t * 25 - t * t * 4.5;
        const r = 9.8 * (1 - t * 0.72);
        const rib = Math.floor(s / 5) % 2 === 0;
        for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
          for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
            if (ox * ox + oy * oy > r * r) continue;
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            let lum = oy < -r * 0.25 ? 0.96 : (oy < r * 0.2 ? 0.66 : 0.34);
            if (oy > r * 0.55) lum = 0.12;
            if (rib && s < 27 && lum > 0.2 && lum < 0.9) lum -= 0.24;
            if (side > 0 && ox > r * 0.35) lum -= 0.22;
            dot(scratch, px, py, lum > bayerAt(px, py) * 0.92 ? 2 : 1);
          }
        }
      }
    }
    flush(frameBuf, 3);
  }

  function drawSkull(bob, f) {
    // Cranium, wide sculpted cheekbones & jaw
    for (let y = 52 + bob; y <= 116 + bob; y++) {
      for (let x = 40; x <= 116; x++) {
        const dx = (x - 78) / 36;
        const dy = (y - (76 + bob)) / 27;
        const cranium = dx * dx + dy * dy;
        const cheek = Math.hypot((x - 78) / 34, (y - (94 + bob)) / 13.5);
        const inJaw = y >= 98 + bob && y <= 116 + bob && Math.abs(x - 78) <= 23 - (y - (98 + bob)) * 0.25;
        if (cranium > 1.0 && cheek > 1.0 && !inJaw) continue;

        let lum = 0.96 - (dx * 0.26 + dy * 0.22);
        // Brow shadow cast by golden crown
        if (y <= 60 + bob) lum = Math.min(lum, 0.42);
        // Sculpted cheek hollows
        if (Math.abs(x - 78) > 18 && y >= 96 + bob && y <= 106 + bob) lum = Math.min(lum, 0.48);
        if (dx > 0.55) lum -= 0.22;
        const v = lum > 0.88 ? 2 : (bayerAt(x, y) < lum ? 2 : 1);
        dot(scratch, x, y, v);
      }
    }

    // Individual carved jaw teeth
    for (const tx of [60, 67, 74, 81, 88, 95]) {
      for (let y = 112 + bob; y <= 125 + bob; y++) {
        if (y >= 124 + bob && (tx === 60 || tx === 95)) continue;
        for (let ox = 0; ox < 5; ox++) {
          const px = tx + ox;
          const v = ox === 4 ? 1 : (y <= 115 + bob ? (bayerAt(px, y) < 0.72 ? 2 : 1) : 2);
          dot(scratch, px, y, v);
        }
      }
    }
    flush(frameBuf, 3);

    // Smile crease above teeth
    for (let x = 58; x <= 98; x++) {
      dot(frameBuf, x, 110 + bob, 1);
      dot(frameBuf, x, 111 + bob, 1);
    }

    // Slanted dark angry eye sockets
    for (const side of [-1, 1]) {
      const ecx = 78 + side * 16;
      const ecy = 85 + bob;
      for (let y = Math.round(ecy - 11); y <= Math.round(ecy + 11); y++) {
        for (let x = Math.round(ecx - 12); x <= Math.round(ecx + 12); x++) {
          const slant = (x - ecx) * (-side) * 0.42;
          const dx = (x - ecx) / 10.6;
          const dy = (y - (ecy + slant)) / 9.2;
          if (dx * dx + dy * dy <= 1.0) dot(frameBuf, x, y, 1);
        }
      }
    }

    // Triangular nasal cavity
    for (let y = 94 + bob; y <= 105 + bob; y++) {
      const hw = Math.round(((y - (94 + bob)) / 11) * 5.8);
      for (let x = 78 - hw; x <= 78 + hw; x++) {
        if (y >= 104 + bob && Math.abs(x - 78) < 1) continue;
        dot(frameBuf, x, y, 1);
      }
    }

    // Pulsing eerie glowing eyes inside dark sockets (crisp white core + pulsing horizontal flare)
    const flare = Math.sin((f * Math.PI * 2) / 36);
    const rEye = flare > 0.3 ? 5.6 : 4.2;
    for (const side of [-1, 1]) {
      const ecx = 78 + side * 16;
      const ecy = 85 + bob;
      for (let oy = -6; oy <= 6; oy++) {
        for (let ox = -6; ox <= 6; ox++) {
          const d = Math.hypot(ox, oy);
          if (d > rEye) continue;
          const v = d < rEye * 0.65 ? 2 : (bayerAt(Math.round(ecx + ox), Math.round(ecy + oy)) < 0.65 ? 2 : 1);
          dot(frameBuf, Math.round(ecx + ox), Math.round(ecy + oy), v);
        }
      }
      if (flare > 0.42) {
        for (let k = -9; k <= 9; k++) {
          dot(frameBuf, Math.round(ecx + k), Math.round(ecy), 2);
        }
        dot(frameBuf, Math.round(ecx), Math.round(ecy - 6), 2);
        dot(frameBuf, Math.round(ecx), Math.round(ecy + 6), 2);
      }
    }
  }

  function drawCrown(bob, f) {
    for (let y = 24 + bob; y <= 60 + bob; y++) {
      const ly = y - (24 + bob);
      for (let x = 44; x <= 112; x++) {
        const dx = x - 78;
        let topLimit = 20;
        if (Math.abs(dx) <= 9) topLimit = Math.abs(dx) * 1.4;
        else if (Math.abs(dx) <= 22) topLimit = 6.5 + Math.abs(Math.abs(dx) - 15.5) * 1.4;
        else topLimit = 8.8 + Math.max(0, 31 - Math.abs(dx)) * 1.1;
        if (Math.abs(dx) > 33 - (ly > 22 ? (ly - 22) * 0.35 : 0)) continue;
        if (ly < topLimit) continue;

        let lum = 0.84;
        if (ly >= 29) lum = dx > 9 ? 0.16 : 0.42;
        else if (ly >= 24) lum = dx < -9 ? 0.85 : (dx > 13 ? 0.35 : 0.64);
        else if (dx < -13) lum = 0.98;
        else if (dx > 17) lum = 0.32;
        else if (ly < topLimit + 3.2) lum = dx <= 4 ? 1.0 : 0.78;
        if (ly === 22 || ly === 23) lum = dx < 12 ? 1.0 : 0.56;
        if (ly >= 31) lum = 0.12;
        const h = ((x + y) % 5 === 0) && lum < 0.7 ? 0.16 : 0;
        dot(scratch, x, y, lum - h > bayerAt(x, y) * 0.9 ? 2 : 1);
      }
    }

    // Crown tip pearls
    for (const [tx, ty] of [[78, 24 + bob], [58, 29 + bob], [98, 29 + bob], [45, 33 + bob], [111, 33 + bob]]) {
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          if (ox * ox + oy * oy <= 9) {
            dot(scratch, tx + ox, ty + oy, (ox <= 0 && oy <= 0) ? 2 : 1);
          }
        }
      }
    }
    flush(frameBuf, 3);

    // Three embedded faceted gems on crown band
    const pulse = (f % 18) < 9;
    for (const gx of [62, 78, 94]) {
      const gy = 50 + bob;
      for (let oy = -4; oy <= 4; oy++) {
        for (let ox = -4; ox <= 4; ox++) {
          const d = Math.abs(ox) + Math.abs(oy);
          if (d > 4) continue;
          if (d >= 3) dot(frameBuf, gx + ox, gy + oy, 1);
          else dot(frameBuf, gx + ox, gy + oy, (pulse || (ox <= 0 && oy <= 0)) ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    frameBuf.fill(0);
    scratch.fill(0);

    const bob = Math.round(Math.sin((f * Math.PI * 2) / 36) * 2.4);
    drawAura(f);
    drawHorns(bob);
    drawSkull(bob, f);
    drawCrown(bob, f);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_boss_skull_mono;
},
function(){
const gui_treasure_radar_mono = (() => {
  // 宝の地図印 1-bit 12fps 36コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);
  const mapBase = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function bakeScroll() {
    // Antique unrolled parchment body
    for (let y = 30; y <= 125; y++) {
      const wave = Math.sin(y * 0.1) * 2.4;
      const xl = Math.round(28 + wave);
      const xr = Math.round(127 + wave * 0.8);
      for (let x = xl; x <= xr; x++) {
        if ((y === 58 && x === xl) || (y === 96 && x === xr)) continue;
        const u = (x - xl) / (xr - xl);
        const v = (y - 30) / 95;
        let lum = 0.98;
        if (v < 0.09 || v > 0.89 || u < 0.06 || u > 0.94) lum = 0.62;
        else if (u < 0.13 || u > 0.87 || v < 0.14 || v > 0.82) lum = 0.84;
        if (((x * 13 + y * 29) % 73) === 0 && lum > 0.4) lum -= 0.35;
        dot(scratch, x, y, lum > 0.92 ? 2 : (bayerAt(x, y) < lum ? 2 : 1));
      }
    }
    flush(mapBase, 3);

    // Subtle vintage wave lines in lower-left sea corner
    for (let y = 86; y <= 112; y++) {
      for (let x = 39; x <= 71; x++) {
        if ((x - 39) + (112 - y) * 1.2 < 31) {
          if ((y % 7 === 0 && x % 9 < 5) || (y % 7 === 3 && (x + 4) % 9 < 4)) {
            dot(mapBase, x, y, 1);
          }
        }
      }
    }

    // Engraved mountain peaks upper-left
    const peaks = [[51, 58], [62, 53], [73, 60]];
    for (const [px, py] of peaks) {
      for (let h = 0; h <= 8; h++) {
        dot(mapBase, px - h, py + h, 1);
        dot(mapBase, px + h, py + h, 1);
        dot(mapBase, px - h + 1, py + h, 1);
        for (let sx = 1; sx < h; sx++) {
          dot(mapBase, px + sx, py + h, bayerAt(px + sx, py + h) < 0.4 ? 2 : 1);
        }
      }
    }

    // Hand-drawn miniature trees
    for (const [tx, ty] of [[46, 76], [53, 74], [105, 93], [112, 98]]) {
      for (let oy = -4; oy <= 2; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          if (ox * ox + oy * oy <= 9) dot(mapBase, tx + ox, ty + oy, oy < -1 && ox < 1 ? 2 : 1);
        }
      }
      dot(mapBase, tx, ty + 3, 1);
      dot(mapBase, tx, ty + 4, 1);
    }

    // Compass rose in lower-right corner
    const rx = 109;
    const ry = 106;
    for (let k = -7; k <= 7; k++) {
      dot(mapBase, rx + k, ry, 1);
      dot(mapBase, rx, ry + k, 1);
    }
    for (let k = -3; k <= 3; k++) {
      dot(mapBase, rx + k, ry + k, 1);
      dot(mapBase, rx + k, ry - k, 1);
    }
    dot(mapBase, rx, ry, 2);

    // Top & bottom rolled scroll cylinders with wooden end caps
    for (const cy of [28, 128]) {
      for (let y = cy - 9; y <= cy + 9; y++) {
        const dy = y - cy;
        for (let x = 18; x <= 137; x++) {
          const isCap = x <= 26 || x >= 129;
          if (isCap) {
            if (Math.abs(dy) > 6 && (x <= 20 || x >= 135)) continue;
            const lum = dy < -2 ? 0.72 : (dy > 3 ? 0.14 : 0.40);
            dot(scratch, x, y, bayerAt(x, y) < lum ? 2 : 1);
          } else {
            const lum = dy <= -4 ? 1.0 : (dy <= 0 ? 0.88 : (dy <= 4 ? 0.56 : 0.18));
            dot(scratch, x, y, lum > 0.92 ? 2 : (bayerAt(x, y) < lum ? 2 : 1));
          }
        }
      }
      // Spiral roll edge cues
      for (const sx of [29, 126]) {
        dot(scratch, sx, cy, 1);
        dot(scratch, sx, cy - 2, 1);
        dot(scratch, sx + (sx < 78 ? 2 : -2), cy - 3, 1);
        dot(scratch, sx + (sx < 78 ? 2 : -2), cy + 1, 1);
      }
      flush(mapBase, 3);
    }
  }

  function drawRoute(f) {
    const pts = [
      [46, 102], [53, 96], [60, 91], [68, 91],
      [76, 95], [83, 91], [86, 82], [88, 73]
    ];
    const active = Math.floor((f / 36) * (pts.length + 4)) % (pts.length + 4);
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      const lit = i === active || i === active - 1;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.abs(ox) + Math.abs(oy) <= (lit ? 3 : 2)) {
            dot(frameBuf, x + ox, y + oy, lit && Math.abs(ox) + Math.abs(oy) <= 1 ? 2 : 1);
          }
        }
      }
    }
  }

  function drawRedX(f) {
    const cx = 92;
    const cy = 60;
    // Expanding target pulse ring around X mark
    const pulse = (f % 18) / 18;
    const hr = 16 + pulse * 15;
    if (pulse < 0.85) {
      const steps = 64;
      for (let i = 0; i < steps; i++) {
        if (pulse >= 0.4 && (i & 1) === 1) continue;
        const a = (i / steps) * Math.PI * 2;
        const rx = Math.round(cx + Math.cos(a) * hr);
        const ry = Math.round(cy + Math.sin(a) * hr * 0.92);
        dot(frameBuf, rx, ry - 1, 1);
        dot(frameBuf, rx, ry + 1, 1);
        dot(frameBuf, rx - 1, ry, 1);
        dot(frameBuf, rx + 1, ry, 1);
        dot(frameBuf, rx, ry, 2);
      }
    }

    // Thick 3D beveled inked X mark pulsing smoothly
    const throb = Math.sin((f * Math.PI * 2) / 18);
    const arm = throb > 0.4 ? 18.2 : 15.8;
    const thick = throb > 0.4 ? 5.6 : 4.8;

    for (let y = cy - 25; y <= cy + 25; y++) {
      for (let x = cx - 25; x <= cx + 25; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d1 = Math.abs(dx - dy) / Math.SQRT2;
        const d2 = Math.abs(dx + dy) / Math.SQRT2;
        const along1 = Math.abs(dx + dy) / Math.SQRT2;
        const along2 = Math.abs(dx - dy) / Math.SQRT2;
        const in1 = d1 <= thick && along1 <= arm;
        const in2 = d2 <= thick && along2 <= arm;
        if (!in1 && !in2) continue;

        let lum = 0.22;
        if (dx < 0 && dy < 0) lum = throb > 0.5 ? 0.92 : 0.48;
        else if (Math.hypot(dx, dy) < 4.5 && throb > 0.2) lum = 0.96;
        else if (dx > 5 || dy > 5) lum = 0.08;
        const h = ((x + y) % 3 === 0) ? 0.12 : 0;
        const v = lum - h > bayerAt(x, y) * 0.85 ? 2 : 1;
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);

    // Corner glint star on X peak
    if (throb > 0.35) {
      const r = throb > 0.78 ? 7 : 5;
      const sx = cx - 13;
      const sy = cy - 13;
      for (let k = -r; k <= r; k++) {
        dot(frameBuf, sx + k, sy - 1, 1);
        dot(frameBuf, sx + k, sy + 1, 1);
        dot(frameBuf, sx - 1, sy + k, 1);
        dot(frameBuf, sx + 1, sy + k, 1);
      }
      for (let k = -r; k <= r; k++) {
        dot(frameBuf, sx + k, sy, 2);
        dot(frameBuf, sx, sy + k, 2);
      }
    }
  }

  bakeScroll();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    frameBuf.set(mapBase);
    scratch.fill(0);

    drawRoute(f);
    drawRedX(f);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_treasure_radar_mono;
},
function(){
const gui_exp_orb_mono = (() => {
  // 経験値オーブ 1-bit 12fps 48コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function drawTail(cx, cy, f) {
    const t = (f / 48) * Math.PI * 2;
    const segs = 36;
    for (let s = segs; s >= 0; s--) {
      const u = s / segs;
      const tx = cx - u * 64;
      const ty = cy + u * 52 + Math.sin(u * 4.5 - t) * 10.5 * u;
      const rad = (1 - u * 0.84) * 21.5;
      if (rad < 1.8) continue;
      for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
        for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
          const d = Math.hypot(ox, oy);
          if (d > rad) continue;
          const norm = d / rad;
          const px = Math.round(tx + ox);
          const py = Math.round(ty + oy);
          if (u > 0.76 && ((px + py + s) & 1) === 0) continue;
          let lum = 0.92 - norm * 0.58 - u * 0.22;
          // Luminous energy ribbon core flowing all the way into tail tip
          if (norm < 0.42 && u < 0.72) lum = 1.0;
          dot(scratch, px, py, lum > bayerAt(px, py) * 0.88 ? 2 : 1);
        }
      }
    }
    flush(frameBuf, 3);

    // Trailing light sparks drifting behind the tail
    for (let i = 0; i < 8; i++) {
      const u = (f / 48 + i / 8) % 1;
      const sx = Math.round(cx - 20 - u * 54 + Math.cos(i * 2.1) * 8);
      const sy = Math.round(cy + 16 + u * 49 + Math.sin(u * 6 + i) * 9);
      if (sx < 10 || sx > DIM - 11 || sy < 10 || sy > DIM - 11) continue;
      const r = u < 0.45 ? 3 : 2;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (Math.abs(ox) + Math.abs(oy) <= r) {
            dot(frameBuf, sx + ox, sy + oy, Math.abs(ox) + Math.abs(oy) <= r - 1 ? 2 : 1);
          }
        }
      }
    }
  }

  function drawOrbitMotes(cx, cy, f, front) {
    for (let i = 0; i < 3; i++) {
      const a = (f / 48) * Math.PI * 2 + i * ((Math.PI * 2) / 3);
      const sa = Math.sin(a);
      if (front ? sa <= 0 : sa > 0) continue;
      const ox = Math.cos(a) * 45;
      const oy = sa * 17;
      const mx = Math.round(cx + ox * 0.92 - oy * 0.38);
      const my = Math.round(cy + ox * 0.38 + oy * 0.92);
      if (mx < 10 || mx > DIM - 11 || my < 10 || my > DIM - 11) continue;
      const r = (sa > 0.25 || i === 0) ? 5 : 3;
      for (let k = -r; k <= r; k++) {
        dot(frameBuf, mx + k, my - 1, 1);
        dot(frameBuf, mx + k, my + 1, 1);
        dot(frameBuf, mx - 1, my + k, 1);
        dot(frameBuf, mx + 1, my + k, 1);
      }
      for (let k = -r; k <= r; k++) {
        dot(frameBuf, mx + k, my, 2);
        dot(frameBuf, mx, my + k, 2);
      }
    }
  }

  function drawOrb(cx, cy, f) {
    const pulse = Math.sin((f * Math.PI * 2) / 24);
    const rx = 32.0 + pulse * 2.0;
    const ry = 32.0 - pulse * 1.6;

    for (let y = Math.round(cy - ry - 1); y <= Math.round(cy + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        const z = Math.sqrt(1 - d2);

        const light = -0.45 * dx - 0.55 * dy + 0.65 * z;
        let lum = 0.42 + light * 0.42;
        if (d > 0.85) {
          lum = (dx > 0.15 && dy > 0.15) ? 0.84 : 0.12;
        }
        // Luminous pulsing energy core
        if (d < 0.36 + pulse * 0.06) lum = 1.0;
        else if (d < 0.54 + pulse * 0.05) lum = Math.max(lum, 0.84);

        // Curved glossy glass specular highlights
        if (Math.hypot((dx + 0.38) / 0.28, (dy + 0.42) / 0.19) < 1.0) lum = 1.0;
        if (Math.hypot(dx + 0.12, dy + 0.62) < 0.10) lum = 1.0;
        if (Math.hypot(dx - 0.42, dy - 0.45) < 0.13) lum = 0.96;

        // Delicate hatched ring tint for glass thickness
        const h = d > 0.58 && d < 0.88 && ((x + y) % 5 === 0) ? 0.16 : 0;
        const v = lum > 0.92 ? 2 : (lum - h > bayerAt(x, y) * 0.9 ? 2 : 1);
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);

    const st = f % 24;
    if (st < 9) {
      const r = [0, 3, 5, 7, 8, 6, 4, 2, 0][st];
      const sx = Math.round(cx + 22);
      const sy = Math.round(cy - 22);
      for (let k = -r; k <= r; k++) {
        dot(frameBuf, sx + k, sy - 1, 1);
        dot(frameBuf, sx + k, sy + 1, 1);
        dot(frameBuf, sx - 1, sy + k, 1);
        dot(frameBuf, sx + 1, sy + k, 1);
      }
      for (let k = -r; k <= r; k++) {
        dot(frameBuf, sx + k, sy, 2);
        dot(frameBuf, sx, sy + k, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.fill(0);
    scratch.fill(0);

    const bob = Math.sin((f * Math.PI * 2) / 48) * 5.0;
    const cx = 96;
    const cy = 58 + bob;

    drawTail(cx, cy, f);
    drawOrbitMotes(cx, cy, f, false);
    drawOrb(cx, cy, f);
    drawOrbitMotes(cx, cy, f, true);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_exp_orb_mono;
},
function(){
const gui_level_star_mono = (() => {
  // ランク星メダル 1-bit 12fps 48コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);
  const ribbonBase = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function bakeRibbon() {
    // Classic folded dark satin V-ribbon with bright gold edge stripes
    for (let y = 16; y <= 62; y++) {
      const t = (y - 16) / 46;
      const lx = 39 + t * 32;
      const rx = 117 - t * 32;
      const hw = 14.2 - t * 2.0;
      for (const side of [-1, 1]) {
        const cx = side < 0 ? lx : rx;
        for (let u = -hw; u <= hw; u += 0.5) {
          const x = Math.round(cx + u);
          const isStripe = Math.abs(Math.abs(u) - (hw - 3.4)) < 1.5;
          if (isStripe) {
            dot(scratch, x, y, y < 44 ? 2 : (bayerAt(x, y) < 0.72 ? 2 : 1));
          } else {
            let lum = side < 0 ? 0.34 - Math.abs(u) * 0.012 : 0.22 - u * 0.01;
            if (y <= 21) lum += 0.14;
            if (y >= 54) lum -= 0.12;
            const h1 = ((x + y) % 4 === 0) ? 0.18 : 0;
            const h2 = ((x - y + 312) % 5 === 0) && side > 0 ? 0.15 : 0;
            dot(scratch, x, y, lum - h1 - h2 > bayerAt(x, y) * 0.9 ? 2 : 1);
          }
        }
      }
    }
    flush(ribbonBase, 3);

    // Ornate metal clasp bar at base of ribbon
    for (let y = 52; y <= 63; y++) {
      for (let x = 64; x <= 92; x++) {
        if ((y <= 53 || y >= 62) && (x <= 66 || x >= 90)) continue;
        const lum = y <= 54 ? 1.0 : (y <= 57 ? 0.8 : (y >= 60 ? 0.2 : 0.45));
        dot(scratch, x, y, lum > 0.9 ? 2 : (bayerAt(x, y) < lum ? 2 : 1));
      }
    }
    flush(ribbonBase, 3);
  }

  function drawStarMedal(tilt, f) {
    const px = 78;
    const py = 61;
    const scx = 78 + Math.sin(tilt) * 32;
    const scy = 95 + (1 - Math.cos(tilt)) * 7;
    const outerR = 47.0;
    const innerR = 20.5;
    const gleam = ((f % 48) / 48) * 156 - 42;
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);
    const step = (Math.PI * 2) / 5;
    const half = step / 2;

    for (let y = 44; y <= 145; y++) {
      for (let x = 24; x <= 132; x++) {
        const rx = (x - scx) * ca + (y - scy) * sa;
        const ry = -(x - scx) * sa + (y - scy) * ca;

        const ang = Math.atan2(ry, rx) + Math.PI / 2;
        const mod = ((ang % step) + step) % step;
        const theta = half - Math.abs(mod - half);
        const rEdge = (outerR * innerR * Math.sin(half)) /
          Math.max(0.01, innerR * Math.sin(half - theta) + outerR * Math.sin(theta));
        const d = Math.hypot(rx, ry);
        if (d > rEdge) continue;

        // Crisp 10-facet embossed star shading using woodcut directional tones
        const sector = Math.floor((((ang + Math.PI * 2) % (Math.PI * 2)) / half));
        const isLitHalf = sector % 2 === 0;
        let lum = 0.85;
        if (sector === 0 || sector === 8 || sector === 9) lum = isLitHalf ? 0.98 : 0.56;
        else if (sector === 1 || sector === 2) lum = isLitHalf ? 0.94 : 0.34;
        else if (sector === 3 || sector === 4) lum = isLitHalf ? 0.72 : 0.22;
        else if (sector === 5 || sector === 6) lum = isLitHalf ? 0.42 : 0.14;
        else lum = isLitHalf ? 1.0 : 0.48;

        // Specular bevel rim along perimeter
        if (rEdge - d < 3.4) {
          lum = (-rx * 0.5 - ry * 0.7) > 0 ? 1.0 : 0.16;
        }
        // Subtle sweeping bright sheen band
        const band = rx * 0.78 + ry * 0.62 + 40;
        if (Math.abs(band - gleam) < 7.0 && lum >= 0.16) lum = 1.0;

        const hatch = !isLitHalf && lum < 0.75 && ((x + y) % 5 === 0) ? 0.18 : 0;
        const v = lum > 0.92 ? 2 : (lum - hatch > bayerAt(x, y) * 0.9 ? 2 : 1);
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);

    // Jump ring connecting clasp to top star point
    const ringX = Math.round(px + (scx - px) * 0.16);
    dot(frameBuf, ringX, py + 2, 2);
    dot(frameBuf, ringX - 1, py + 2, 2);
    dot(frameBuf, ringX + 1, py + 2, 1);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let k = -r; k <= r; k++) {
      dot(scratch, cx + k, cy, 2);
      dot(scratch, cx, cy + k, 2);
    }
    const core = Math.floor(r * 0.3);
    for (let oy = -core; oy <= core; oy++) {
      for (let ox = -core; ox <= core; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= core) dot(scratch, cx + ox, cy + oy, 2);
      }
    }
    flush(frameBuf, 2);
  }

  bakeRibbon();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.set(ribbonBase);
    scratch.fill(0);

    const tilt = Math.sin((f * Math.PI * 2) / 48) * 0.11;
    drawStarMedal(tilt, f);

    const s1 = f % 24;
    if (s1 < 10) sparkle(118, 70, [0, 3, 5, 8, 9, 7, 5, 3, 1, 0][s1]);
    const s2 = (f + 12) % 24;
    if (s2 < 10) sparkle(36, 110, [0, 2, 5, 7, 8, 6, 4, 2, 1, 0][s2]);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_level_star_mono;
},
function(){
const gui_hp_heart_full_mono = (() => {
  // 満タンハート 1-bit 12fps 36コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  const heartMask = new Uint8Array(PIXELS);
  const hwLut = new Float32Array(201);
  for (let i = 0; i <= 200; i++) {
    const v = -0.1 + (i / 200) * 1.02;
    const t = (v + 0.1) / 1.02;
    hwLut[i] = 0.955 * Math.pow(1 - t, 0.88) + 0.08 * Math.sin(t * Math.PI);
  }

  function insideHeartFast(u, v) {
    const ax = u < 0 ? -u : u;
    if (v <= -0.1) {
      const dx = ax - 0.45;
      const dy = v + 0.34;
      return dx * dx + dy * dy <= 0.2704;
    }
    if (v <= 0.92) {
      const idx = Math.round(((v + 0.1) / 1.02) * 200);
      return ax <= hwLut[idx];
    }
    return false;
  }

  function drawHeart(scale, bobY, shineShift, beatBright) {
    const cx = 78;
    const cy = 80 + bobY;
    const invRx = 1 / (53.0 * scale);
    const invRy = 1 / (53.6 * scale);
    const x0 = Math.max(12, Math.floor(cx - 56 * scale));
    const x1 = Math.min(144, Math.ceil(cx + 56 * scale));
    const y0 = Math.max(12, Math.floor(cy - 50 * scale));
    const y1 = Math.min(144, Math.ceil(cy + 52 * scale));

    for (let y = y0; y <= y1; y++) {
      const row = y * DIM;
      const v = (y - cy) * invRy;
      for (let x = x0; x <= x1; x++) {
        heartMask[row + x] = insideHeartFast((x - cx) * invRx, v) ? 1 : 0;
      }
    }

    const rOff = Math.max(2, Math.round(4.0 * scale));
    const dOff = Math.max(4, Math.round(7.2 * scale));
    const rOffRow = rOff * DIM;
    const dOffRow = dOff * DIM;

    for (let y = y0; y <= y1; y++) {
      const row = y * DIM;
      const v = (y - cy) * invRy;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (!heartMask[idx]) continue;

        const u = (x - cx) * invRx;
        const edge = !heartMask[idx + rOff] || !heartMask[idx - rOff] ||
          !heartMask[idx + rOffRow] || !heartMask[idx - rOffRow];
        const deepRim = !heartMask[idx + dOff] || !heartMask[idx - dOff] ||
          !heartMask[idx + dOffRow] || !heartMask[idx - dOffRow];

        let lum = 0.60 - 0.28 * u - 0.30 * v;
        if (deepRim && (v > 0.20 || u > 0.42)) lum = 0.16;
        if (edge && (v > 0.32 || u > 0.54)) lum = 0.05;
        // Smooth continuous lower-left rim bounce highlight
        if (deepRim && !edge && u < -0.14 && v > 0.08 && v < 0.72) lum = 0.94;
        if (beatBright && lum > 0.22 && lum < 0.85) lum += 0.16;

        // Glossy curved jelly highlight spots
        const hx1 = (u + 0.44) / 0.24;
        const hy1 = (v + 0.38) / 0.16;
        if (hx1 * hx1 + hy1 * hy1 < 1.0) lum = 1.0;
        const hx2 = (u + 0.21) / 0.095;
        const hy2 = (v + 0.50) / 0.075;
        if (hx2 * hx2 + hy2 * hy2 < 1.0) lum = 1.0;
        const hx3 = (u - 0.44) / 0.135;
        const hy3 = (v + 0.38) / 0.095;
        if (hx3 * hx3 + hy3 * hy3 < 1.0) lum = beatBright ? 1.0 : 0.90;

        if (shineShift > -1.5 && shineShift < 1.5) {
          const band = u * 0.8 + v * 0.65 - shineShift;
          if (band > -0.10 && band < 0.10 && lum >= 0.22) lum = 1.0;
        }

        const c = lum > 0.92 ? 2 : (lum > bayerAt(x, y) * 0.94 ? 2 : 1);
        scratch[idx] = c;
      }
    }
    flush(frameBuf, 4);
    for (let y = y0; y <= y1; y++) {
      heartMask.fill(0, y * DIM + x0, y * DIM + x1 + 1);
    }
  }

  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let k = -r; k <= r; k++) {
      dot(scratch, cx + k, cy, 2);
      dot(scratch, cx, cy + k, 2);
    }
    const core = Math.floor(r * 0.32);
    for (let oy = -core; oy <= core; oy++) {
      for (let ox = -core; ox <= core; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= core) dot(scratch, cx + ox, cy + oy, 2);
      }
    }
    flush(frameBuf, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    frameBuf.fill(0);
    scratch.fill(0);

    const scales = [
      1.00, 1.02, 1.07, 1.11, 1.09, 1.04, 1.00, 0.98, 1.00,
      1.04, 1.07, 1.04, 1.00, 0.99, 0.99, 1.00, 1.00, 1.00,
      1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00,
      1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 0.99, 0.99
    ];
    const sc = scales[f];
    const bobY = Math.round(Math.sin((f * Math.PI * 2) / 36) * 2.5 - (sc - 1.0) * 14);
    const beatBright = f === 3 || f === 4 || f === 10;
    const shineShift = f >= 14 && f <= 30 ? -1.4 + ((f - 14) / 16) * 2.8 : -9;

    drawHeart(sc, bobY, shineShift, beatBright);

    if (f >= 2 && f <= 11) {
      spark(34, 34, [0, 3, 6, 8, 9, 7, 5, 4, 2, 0][f - 2]);
    }
    if (f >= 9 && f <= 18) {
      spark(122, 44, [0, 3, 5, 7, 8, 6, 4, 3, 1, 0][f - 9]);
    }

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_hp_heart_full_mono;
},
function(){
const gui_mp_mana_drop_mono = (() => {
  // 魔力しずく 1-bit 12fps 48コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function dropHalfW(t) {
    if (t <= 0 || t >= 1) return -1;
    return 47.0 * Math.pow(Math.sin(t * Math.PI), 0.72) * Math.pow(t, 0.56);
  }

  function drawDrop(bob, f) {
    const topY = 19 + bob;
    const botY = 132 + bob;
    const H = botY - topY;
    const tWave = (f / 48) * Math.PI * 2;

    for (let y = Math.round(topY); y <= Math.round(botY); y++) {
      const t = (y - topY) / H;
      const hw = dropHalfW(t);
      if (hw < 0) continue;
      const lean = Math.pow(1 - t, 2.2) * 3.2;
      const cx = 78 + lean;

      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / Math.max(1, hw);
        const edgeDist = Math.min(1 - Math.abs(u), Math.min(t, 1 - t) * 2.5);

        // Translucent gemstone teardrop shading with engraved diagonal hatching
        let lum = 0.54 - 0.30 * u - 0.30 * (t - 0.5);
        if (edgeDist < 0.14 && (u > 0.25 || t > 0.75)) lum = 0.10;
        else if (edgeDist < 0.10 && u < 0) lum = Math.max(lum, 0.84);

        // Undulating inner magical glow core
        const swirlY = 0.62 + Math.sin(u * 2.8 - tWave) * 0.08 + Math.cos(tWave) * 0.03;
        const swirlDist = Math.hypot(u * 0.9, (t - swirlY) * 2.3);
        if (swirlDist < 0.34) lum = 1.0;
        else if (swirlDist < 0.55) lum = Math.max(lum, 0.82);

        // Lower-right caustic refraction arc inside jewel base
        if (t > 0.70 && t < 0.90 && u > -0.25 && u < 0.65 && edgeDist < 0.32 && edgeDist > 0.08) {
          lum = Math.max(lum, Math.abs(u - 0.22) < 0.22 && t > 0.77 && t < 0.85 ? 1.0 : 0.82);
        }

        // Upper-left glossy curved specular spots
        if (Math.hypot((u + 0.42) / 0.24, (t - 0.56) / 0.17) < 1.0) lum = 1.0;
        if (Math.hypot((u + 0.28) / 0.14, (t - 0.34) / 0.07) < 1.0) lum = 1.0;
        if (Math.hypot((u + 0.12) / 0.10, (t - 0.22) / 0.05) < 1.0) lum = 0.96;

        // Rising inner magic bubbles
        for (let i = 0; i < 3; i++) {
          const bt = (f / 48 + i * 0.33) % 1;
          const bx = -0.35 + i * 0.32 + Math.sin(bt * Math.PI * 2 + i) * 0.1;
          const by = 0.84 - bt * 0.48;
          if (Math.hypot((u - bx) * 2.1, (t - by) * 4.5) < (i === 1 ? 0.2 : 0.16)) {
            lum = 1.0;
          }
        }

        const h = ((x + y) % 5 === 0) && lum < 0.72 && lum > 0.14 ? 0.16 : 0;
        const v = lum > 0.92 ? 2 : (lum - h > bayerAt(x, y) * 0.9 ? 2 : 1);
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);
  }

  function drawSpark(cx, cy, r) {
    if (r < 2) return;
    for (let k = -r; k <= r; k++) {
      dot(scratch, cx + k, cy, 2);
      dot(scratch, cx, cy + k, 2);
    }
    const core = Math.floor(r * 0.3);
    for (let oy = -core; oy <= core; oy++) {
      for (let ox = -core; ox <= core; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= core) dot(scratch, cx + ox, cy + oy, 2);
      }
    }
    flush(frameBuf, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.fill(0);
    scratch.fill(0);

    const bob = Math.sin((f * Math.PI * 2) / 48) * 5.4;
    drawDrop(bob, f);

    const s1 = f % 24;
    if (s1 < 10) drawSpark(122, Math.round(54 + bob * 0.5), [0, 3, 5, 8, 9, 7, 5, 3, 1, 0][s1]);
    const s2 = (f + 12) % 24;
    if (s2 < 10) drawSpark(34, Math.round(96 + bob * 0.4), [0, 3, 5, 7, 8, 6, 4, 2, 1, 0][s2]);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_mp_mana_drop_mono;
},
function(){
const fx_sparkle_gold_mono = (() => {
  // 金のきらめき 1-bit 12fps 36コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function drawFourStar(cx, cy, r, fat) {
    if (r < 3.0) return;
    const x0 = Math.floor(cx - r - 1);
    const x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1);
    const y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.abs(x - cx);
        const dy = Math.abs(y - cy);
        const p = Math.pow(dx / r, fat) + Math.pow(dy / r, fat);
        if (p > 1.0) continue;

        const d = Math.hypot(dx, dy) / r;
        const rawDx = x - cx;
        const rawDy = y - cy;
        // Faceted monochrome star shading (upper-left bright paper, lower-right engraved shade)
        let lum = 0.88;
        if (d < 0.24) {
          lum = 1.0;
        } else if (rawDx <= 0 && rawDy <= 0) {
          lum = 1.0;
        } else if (rawDx > 0 && rawDy > 0) {
          lum = d > 0.72 ? 0.24 : 0.48;
          if ((x + y) % 5 === 0) lum -= 0.16;
        } else {
          lum = d < 0.56 ? 0.86 : 0.58;
        }
        // Crisp center ray spine ink ridge on shaded side
        if ((dx < 0.9 && rawDy > 2) || (dy < 0.9 && rawDx > 2)) lum = 0.12;
        if ((dx < 1.2 && rawDy < -2) || (dy < 1.2 && rawDx < -2)) lum = 1.0;

        const v = lum > 0.9 ? 2 : (bayerAt(x, y) < lum ? 2 : 1);
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);
  }

  function drawMote(x, y, size) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (size >= 2) {
      for (let k = -3; k <= 3; k++) {
        dot(scratch, ix + k, iy, 2);
        dot(scratch, ix, iy + k, 2);
      }
      dot(scratch, ix - 1, iy - 1, 2);
      dot(scratch, ix + 1, iy - 1, 2);
      dot(scratch, ix - 1, iy + 1, 2);
      dot(scratch, ix + 1, iy + 1, 2);
      flush(frameBuf, 2);
    } else if (size >= 1) {
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          dot(scratch, ix + ox, iy + oy, 2);
        }
      }
      flush(frameBuf, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    frameBuf.fill(0);
    scratch.fill(0);

    const t = (f / 36) * Math.PI * 2;

    // Gentle expanding sparkle dust motes blooming outward
    const motes = [
      { ang: 0.4, r0: 28, span: 28, ph: 0 },
      { ang: 1.5, r0: 26, span: 27, ph: 6 },
      { ang: 2.6, r0: 28, span: 29, ph: 12 },
      { ang: 3.7, r0: 26, span: 27, ph: 18 },
      { ang: 4.8, r0: 28, span: 28, ph: 24 },
      { ang: 5.7, r0: 26, span: 27, ph: 30 }
    ];
    for (const m of motes) {
      const u = ((f + m.ph) % 36) / 36;
      const dist = m.r0 + u * m.span;
      const mx = 78 + Math.cos(m.ang) * dist;
      const my = 78 + Math.sin(m.ang) * dist;
      const sz = u < 0.16 ? 1 : (u < 0.68 ? 2 : (u < 0.92 ? 1 : 0));
      if (sz > 0) drawMote(mx, my, sz);
    }

    // Four alternating satellite 4-point stars framing the canvas generously
    const rSat1 = 22.0 + Math.sin(t + 1.2) * 6.0;
    const rSat2 = 20.5 + Math.sin(t + 3.8) * 5.8;
    const rSat3 = 17.5 + Math.sin(t + 5.2) * 5.0;
    const rSat4 = 16.5 + Math.sin(t + 2.4) * 4.8;

    drawFourStar(114, 41, rSat1, 0.52);
    drawFourStar(40, 111, rSat2, 0.52);
    drawFourStar(42, 42, rSat3, 0.54);
    drawFourStar(115, 113, rSat4, 0.54);

    // Grand central hero 4-point sparkle star pulsing smoothly
    const rMain = 39.0 + Math.sin(t * 2) * 6.0;
    drawFourStar(78, 78, rMain, 0.50);

    // Subtle crisp diamond glint ticks around center on peak bloom
    if (Math.sin(t * 2) > 0.25) {
      for (const [gx, gy] of [[61, 61], [95, 61], [61, 95], [95, 95]]) {
        dot(frameBuf, gx, gy - 1, 1);
        dot(frameBuf, gx, gy + 1, 1);
        dot(frameBuf, gx - 1, gy, 1);
        dot(frameBuf, gx + 1, gy, 1);
        dot(frameBuf, gx, gy, 2);
      }
    }

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_sparkle_gold_mono;
},
function(){
const fx_heal_hearts_mono = (() => {
  // 回復ハート波 1-bit 12fps 48コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function inHeart(u, v) {
    const ax = Math.abs(u);
    if (v <= -0.1) return Math.hypot(ax - 0.45, v + 0.34) <= 0.52;
    if (v <= 0.92) {
      const t = (v + 0.1) / 1.02;
      const hw = 0.955 * Math.pow(1 - t, 0.88) + 0.08 * Math.sin(t * Math.PI);
      return ax <= hw;
    }
    return false;
  }

  function drawHeart(cx, cy, r, isLightPink) {
    if (r < 5.0) return;
    const rx = r * 1.04;
    const ry = r;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (!inHeart(u, v)) continue;

        let lum = isLightPink ? 0.84 : 0.46;
        lum += (-0.28 * u - 0.34 * v);
        if (r >= 12 && Math.hypot((u + 0.42) / 0.24, (v + 0.32) / 0.2) < 1.0) lum = 1.0;
        else if (r < 12 && u < -0.15 && v < -0.15) lum = 1.0;
        if (r >= 16 && Math.hypot((u - 0.38) / 0.16, (v + 0.3) / 0.13) < 1.0) lum = 0.94;

        const h = !isLightPink && ((x + y) % 4 === 0) && lum < 0.72 ? 0.18 : 0;
        const c = lum > 0.92 ? 2 : (lum - h > bayerAt(x, y) * 0.9 ? 2 : 1);
        dot(scratch, x, y, c);
      }
    }
    flush(frameBuf, 3);
  }

  function drawSpark(cx, cy, r) {
    if (r < 2) return;
    for (let k = -r; k <= r; k++) {
      dot(scratch, cx + k, cy, 2);
      dot(scratch, cx, cy + k, 2);
    }
    const core = Math.floor(r * 0.3);
    for (let oy = -core; oy <= core; oy++) {
      for (let ox = -core; ox <= core; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= core) dot(scratch, cx + ox, cy + oy, 2);
      }
    }
    flush(frameBuf, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.fill(0);
    scratch.fill(0);

    // Rising gentle wave of 4 hearts (dark-hatched red & bright-stippled pink)
    const hearts = [
      { bx: 68, amp: 6.5, ph: 0, maxR: 28.0, isPink: false, yBot: 120, yTop: 34 },
      { bx: 106, amp: -5.5, ph: 12, maxR: 21.5, isPink: true, yBot: 122, yTop: 38 },
      { bx: 42, amp: 5.0, ph: 24, maxR: 19.5, isPink: true, yBot: 118, yTop: 35 },
      { bx: 88, amp: -4.5, ph: 36, maxR: 16.5, isPink: false, yBot: 124, yTop: 48 }
    ];

    const ordered = hearts.map((h) => {
      const u = ((f + h.ph) % 48) / 48;
      const env = Math.sin(u * Math.PI);
      const r = h.maxR * (0.40 + 0.60 * Math.pow(env, 0.55));
      const cy = h.yBot - u * (h.yBot - h.yTop);
      const cx = h.bx + Math.sin(u * Math.PI * 2 + h.ph) * h.amp;
      return { cx, cy, r, isPink: h.isPink };
    }).sort((a, b) => a.r - b.r);

    // Soft rising white healing motes framing edges
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 8) % 48) / 48;
      const sx = Math.round(28 + ((i * 41) % 98) + Math.sin(u * Math.PI * 2 + i) * 7);
      const sy = Math.round(132 - u * 104);
      if (u > 0.10 && u < 0.88) {
        if ((i & 1) === 0 && u > 0.25 && u < 0.72) {
          drawSpark(sx, sy, 5);
        } else {
          dot(scratch, sx, sy, 2);
          dot(scratch, sx + 1, sy, 2);
          dot(scratch, sx, sy + 1, 2);
          dot(scratch, sx + 1, sy + 1, 2);
          flush(frameBuf, 2);
        }
      }
    }

    // Subtle rising wave arc ribbon near bottom anchoring composition
    const waveU = (f % 24) / 24;
    const wy = Math.round(134 - waveU * 44);
    const wrx = 42 + waveU * 14;
    for (let i = 0; i < 32; i++) {
      if ((i & 1) === 1 || wy >= 132 || wy <= 88) continue;
      const a = 0.22 + (i / 31) * (Math.PI - 0.44);
      const wx = Math.round(78 + Math.cos(a) * wrx);
      const wy2 = Math.round(wy + Math.sin(a) * 9.5);
      dot(frameBuf, wx, wy2 - 1, 1);
      dot(frameBuf, wx, wy2 + 1, 1);
      dot(frameBuf, wx - 1, wy2, 1);
      dot(frameBuf, wx + 1, wy2, 1);
      dot(frameBuf, wx, wy2, 2);
    }

    for (const h of ordered) {
      drawHeart(h.cx, h.cy, h.r, h.isPink);
    }

    // Foreground hero sparkle
    const st = f % 24;
    if (st < 10) drawSpark(118, 58, [0, 3, 5, 7, 8, 6, 4, 2, 1, 0][st]);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_heal_hearts_mono;
},
function(){
const fx_poison_bubbles_mono = (() => {
  // 毒の泡 1-bit 12fps 48コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function drawBubble(cx, cy, r, toxicLight) {
    if (r < 5.0) return;
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = (x - cx) / r;
        const dy = (y - cy) / r;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;

        let v = 1;
        if (toxicLight) {
          // Bright toxic acid-lime bubble with dark inked rim & shadow pocket
          let lum = 0.86;
          if (d > 0.78) lum = 0.18;
          else if (dx > 0.25 && dy > 0.22) lum = 0.36;
          else if (dy > 0.32 && d > 0.56) lum = 0.72;
          else if (d < 0.45 && dy > 0.08) lum = 0.56;
          if (Math.hypot((dx + 0.42) / 0.28, (dy + 0.42) / 0.2) < 1.0) lum = 1.0;
          if (Math.hypot(dx + 0.14, dy + 0.62) < 0.13) lum = 1.0;
          v = lum > 0.92 ? 2 : (bayerAt(x, y) < lum ? 2 : 1);
        } else {
          // Deep ominous purple poison bubble with toxic reflected lower rim
          let lum = 0.32;
          if (d > 0.80) lum = 0.06;
          else if (dx > 0.30 && dy > 0.24) lum = 0.14;
          else if (dy > 0.32 && d > 0.52 && d < 0.78) lum = 0.82;
          else if (d < 0.62 && dx < 0.15 && dy < 0.1) lum = 0.52;
          if (Math.hypot((dx + 0.40) / 0.27, (dy + 0.42) / 0.19) < 1.0) lum = 1.0;
          if (Math.hypot(dx + 0.10, dy + 0.62) < 0.12) lum = 1.0;
          const h = ((x + y) % 4 === 0) && lum < 0.6 ? 0.14 : 0;
          v = lum > 0.92 ? 2 : (lum - h > bayerAt(x, y) * 0.9 ? 2 : 1);
        }
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);
  }

  function drawPop(cx, cy, r, toxicLight) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const sx = Math.round(cx + Math.cos(a) * r);
      const sy = Math.round(cy + Math.sin(a) * r);
      const rad = (i % 2 === 0) ? 2 : 1;
      for (let oy = -rad; oy <= rad; oy++) {
        for (let ox = -rad; ox <= rad; ox++) {
          if (Math.abs(ox) + Math.abs(oy) <= rad) {
            dot(scratch, sx + ox, sy + oy, toxicLight || (i % 2 === 0) ? 2 : 1);
          }
        }
      }
    }
    flush(frameBuf, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.fill(0);
    scratch.fill(0);

    // Bubbling dark poison puddle anchoring bottom cleanly
    const puddleWave = Math.sin((f * Math.PI * 2) / 24);
    for (let y = 114; y <= 136; y++) {
      for (let x = 22; x <= 134; x++) {
        const dx = (x - 78) / (52 + puddleWave * 2.0);
        const dy = (y - 125) / 10.2;
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        let lum = 0.14;
        if (d < 0.72) lum = 0.28;
        if (d < 0.45 && Math.sin(x * 0.18 + f * 0.2) > 0) lum = 0.62;
        if (d < 0.24 && y < 126) lum = 0.88;
        const h = ((x - y + 312) % 4 === 0) && lum < 0.5 ? 0.14 : 0;
        dot(scratch, x, y, lum - h > bayerAt(x, y) * 0.9 ? 2 : 1);
      }
    }
    flush(frameBuf, 3);

    // 6 staggered rising poison bubbles growing -> wobbling -> popping
    const specs = [
      { bx: 68, ph: 0, maxR: 27.5, rise: 80, lime: false },
      { bx: 108, ph: 10, maxR: 20.5, rise: 74, lime: true },
      { bx: 38, ph: 19, maxR: 18.5, rise: 70, lime: true },
      { bx: 92, ph: 28, maxR: 24.5, rise: 84, lime: false },
      { bx: 52, ph: 37, maxR: 15.8, rise: 64, lime: false },
      { bx: 118, ph: 43, maxR: 14.5, rise: 58, lime: true }
    ];

    for (const s of specs) {
      const u = ((f + s.ph) % 48) / 48;
      const cx = s.bx + Math.sin(u * Math.PI * 2 + s.ph) * 5.0;
      const cy = 120 - u * s.rise;
      if (u < 0.80) {
        const grow = Math.min(1, u / 0.28);
        const swell = u > 0.65 ? 1 + (u - 0.65) * 1.1 : 1;
        const r = Math.max(5.0, s.maxR * (0.3 + 0.7 * grow) * swell);
        drawBubble(cx, cy, r, s.lime);
      } else if (u < 0.94) {
        const popU = (u - 0.80) / 0.14;
        drawPop(cx, cy, s.maxR * (0.85 + popU * 0.45), s.lime);
      }
    }

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_poison_bubbles_mono;
},
function(){
const fx_sleep_zzz_mono = (() => {
  // 眠りの泡雲 1-bit 12fps 48コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function drawPuffCircle(cx, cy, r) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = (x - cx) / r;
        const dy = (y - cy) / r;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        // Fluffy snowy cloud puff with airy pale-blue stippled underside shadow
        let lum = 1.0;
        if (dy > 0.45 || dx > 0.56) lum = 0.56;
        else if (dy > 0.12 || dx > 0.30) lum = 0.84;
        const v = lum > 0.94 ? 2 : (bayerAt(x, y) < lum ? 2 : 1);
        dot(scratch, x, y, v);
      }
    }
  }

  function drawCloudPuff(cx, cy, scale, isCluster) {
    if (scale < 0.24) return;
    if (!isCluster) {
      drawPuffCircle(cx, cy, 11.2 * scale);
    } else {
      const rMain = 17.5 * scale;
      const rSide = 12.6 * scale;
      drawPuffCircle(cx - 12.0 * scale, cy + 3.2 * scale, rSide);
      drawPuffCircle(cx + 11.5 * scale, cy + 4.2 * scale, rSide * 0.92);
      drawPuffCircle(cx + 3.8 * scale, cy - 7.0 * scale, rSide * 0.85);
      drawPuffCircle(cx - 1.8 * scale, cy - 1.2 * scale, rMain);
      for (let x = Math.round(cx - 18.5 * scale); x <= Math.round(cx + 18.5 * scale); x++) {
        for (let y = Math.round(cy + 2.4 * scale); y <= Math.round(cy + 11.2 * scale); y++) {
          if (Math.hypot((x - cx) / (21.2 * scale), (y - (cy + 3.4 * scale)) / (9.6 * scale)) <= 1.0) {
            const lum = y > cy + 6.4 * scale ? 0.52 : 0.82;
            dot(scratch, x, y, bayerAt(x, y) < lum ? 2 : 1);
          }
        }
      }
    }
    flush(frameBuf, 3);
  }

  function drawCrescent(cx, cy, r, tilt) {
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const rx = (x - cx) * ca + (y - cy) * sa;
        const ry = -(x - cx) * sa + (y - cy) * ca;
        const d1 = Math.hypot(rx, ry);
        const d2 = Math.hypot(rx - r * 0.48, ry - r * 0.16);
        if (d1 > r || d2 < r * 0.84) continue;
        let lum = 0.94;
        if (ry > r * 0.35 || d2 < r * 0.96) lum = 0.58;
        else if (d1 > r * 0.82 && rx < 0) lum = 1.0;
        dot(scratch, x, y, lum > 0.92 ? 2 : (bayerAt(x, y) < lum ? 2 : 1));
      }
    }
    flush(frameBuf, 3);
  }

  function drawStar(cx, cy, r) {
    if (r < 2) return;
    for (let k = -r; k <= r; k++) {
      dot(scratch, cx + k, cy, 2);
      dot(scratch, cx, cy + k, 2);
    }
    const core = Math.floor(r * 0.3);
    for (let oy = -core; oy <= core; oy++) {
      for (let ox = -core; ox <= core; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= core) dot(scratch, cx + ox, cy + oy, 2);
      }
    }
    flush(frameBuf, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.fill(0);
    scratch.fill(0);

    const bob1 = Math.sin((f * Math.PI * 2) / 48) * 4.2;
    const bob2 = Math.cos((f * Math.PI * 2) / 48) * 3.8;

    // Cozy floating background clouds anchoring full 70-90% frame silhouette
    drawCloudPuff(39, 114 + bob1, 0.96, false);
    drawCloudPuff(106, 48 + bob2, 1.30, true);

    // Stream of fluffy drifting sleep cloud puffs rising diagonally lower-left to upper-right
    const stream = [
      { ph: 0, sx: 31, sy: 124, ex: 112, ey: 40, cluster: true, maxS: 1.24 },
      { ph: 16, sx: 29, sy: 122, ex: 110, ey: 38, cluster: false, maxS: 1.14 },
      { ph: 32, sx: 33, sy: 126, ex: 115, ey: 42, cluster: true, maxS: 1.10 }
    ];
    for (const p of stream) {
      const u = ((f + p.ph) % 48) / 48;
      const cx = p.sx + u * (p.ex - p.sx) + Math.sin(u * Math.PI * 2) * 4.2;
      const cy = p.sy + u * (p.ey - p.sy) - Math.sin(u * Math.PI) * 5.8;
      const grow = u < 0.72 ? (0.44 + u * 1.02) : Math.max(0, 1.17 - (u - 0.72) * 3.9);
      drawCloudPuff(cx, cy, grow * p.maxS, p.cluster && u > 0.34);
    }

    // Dainty sleepy crescent moon floating upper-left
    const mTilt = Math.sin((f * Math.PI * 2) / 48) * 0.16 - 0.15;
    drawCrescent(52, 46 + bob2 * 0.8, 18.8, mTilt);

    // Twinkling sleepy stars along the diagonal drift
    const t1 = f % 24;
    if (t1 < 10) drawStar(126, 78, [0, 3, 5, 7, 8, 6, 5, 3, 1, 0][t1]);
    const t2 = (f + 12) % 24;
    if (t2 < 10) drawStar(78, 30, [0, 3, 5, 7, 8, 6, 4, 2, 1, 0][t2]);
    const t3 = (f + 6) % 24;
    if (t3 < 9) drawStar(78, 120, [0, 2, 5, 6, 5, 3, 2, 1, 0][t3]);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_sleep_zzz_mono;
}
]);
