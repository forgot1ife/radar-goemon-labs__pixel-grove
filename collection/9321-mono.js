window.pixelBatch("9321-mono",[
function(){
const dev_laptop_open_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function setPx(arr, x, y, c) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function fillPoly(arr, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (inPoly(x + 0.5, y + 0.5, pts)) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRoundRect(arr, x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1;
    const y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r + 0.25) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function strokeLine(arr, x0, y0, x1, y1, c, r = 0.6) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.15) setPx(arr, px + dx, py + dy, c);
        }
      }
    }
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
    if (r >= 4) {
      setPx(arr, x - 1, y - 1, 2);
      setPx(arr, x + 1, y - 1, 2);
      setPx(arr, x - 1, y + 1, 2);
      setPx(arr, x + 1, y + 1, 2);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    const r = thickness;
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -r; dy <= r && !hit; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function buildBase() {
    // Lid outer aluminum chassis
    fillRoundRect(base, 21, 20, 114, 71, 6, (x, y) => {
      if (y < 23) return 2;
      if (x < 24) return 2;
      if (x > 131) return bayer(x, y) < 0.45 ? 1 : 2;
      return bayer(x, y) < 0.25 ? 1 : 2;
    });

    // Dark bezel frame inside lid
    fillRoundRect(base, 24, 23, 108, 65, 4, (x, y) => {
      if (y === 24 && x > 28 && x < 128) return bayer(x, y) < 0.4 ? 2 : 1;
      return 1;
    });

    // Webcam lens dot on top bezel
    fillDisc(base, 78, 26, 2.1, 1);
    setPx(base, 77, 25, 2);
    setPx(base, 78, 26, 2);

    // Subtle metallic bottom chin strip below display
    fillRoundRect(base, 26, 84, 104, 3, 0, (x, y) => {
      return y === 85 ? (bayer(x, y) < 0.55 ? 2 : 1) : 1;
    });

    // Inner display panel background (dark engraved matrix look)
    fillRoundRect(base, 29, 30, 98, 52, 2, (x, y) => {
      if (y === 30 || x === 29) return 1;
      if (y < 36) return (x + y) % 5 === 0 ? 2 : 1;
      return (y % 4 === 0 && (x % 3 === 0)) ? 2 : 1;
    });

    // Top tiny UI header bar on screen (no text)
    fillRoundRect(base, 31, 32, 94, 5, 1, (x, y) => (x < 38 && y === 34 ? 2 : bayer(x, y) < 0.72 ? 1 : 2));
    fillDisc(base, 34, 34, 1.2, 2);
    fillDisc(base, 38, 34, 1.2, 2);
    fillDisc(base, 42, 34, 1.2, 2);
    fillRoundRect(base, 104, 33, 18, 3, 1, 2);

    // Chart area horizontal grid rules
    for (let gy = 43; gy <= 73; gy += 10) {
      for (let x = 35; x <= 86; x += 3) setPx(base, x, gy, 2);
    }
    // Chart baseline axis
    strokeLine(base, 34, 75, 88, 75, 2, 0.5);
    strokeLine(base, 34, 41, 34, 75, 2, 0.5);

    // Small metric lines under pie chart (no text)
    for (let r = 0; r < 2; r++) {
      const ly = 70 + r * 5;
      fillRoundRect(base, 95, ly, 4, 3, 0, 2);
      fillRoundRect(base, 102, ly + 1, 18 - r * 4, 2, 0, (x, y) => (x % 2 === 0 ? 2 : 1));
    }

    // Hinge bridge
    fillRoundRect(base, 27, 89, 102, 5, 1, (x, y) => {
      if (y === 91 && x > 36 && x < 120) return bayer(x, y) < 0.6 ? 2 : 1;
      return 1;
    });

    // Lower deck trapezoid (aluminum body in perspective)
    const deck = [[22, 92], [134, 92], [144, 126], [12, 126]];
    fillPoly(base, deck, (x, y) => {
      const t = (y - 92) / 34;
      const d = 0.08 + t * 0.14 + Math.abs(x - 78) / 320;
      if (y === 93 || y === 125) return 2;
      return bayer(x, y) < d ? 1 : 2;
    });

    // Recessed keyboard well
    const well = [[25, 95], [131, 95], [137, 114], [19, 114]];
    fillPoly(base, well, 1);

    // Front thick edge lip
    fillRoundRect(base, 12, 125, 132, 9, 3, (x, y) => {
      if (y === 126 && x > 15 && x < 141) return 2;
      if (y >= 132) return 1;
      const edge = (x < 24 || x > 132) ? 0.45 : 0.25;
      return bayer(x, y) < (y - 125) * 0.09 + edge ? 1 : 2;
    });
    // Thumb opening notch
    fillRoundRect(base, 66, 125, 24, 4, 1, 1);
    strokeLine(base, 68, 128, 88, 128, 2, 0.5);

    // Trackpad recess on lower deck
    const pad = [[60, 116], [96, 116], [98, 124], [58, 124]];
    fillPoly(base, pad, (x, y) => {
      if (y === 116 || y === 124) return 1;
      return bayer(x, y) < 0.06 ? 1 : 2;
    });
    strokeLine(base, 60, 116, 96, 116, 1, 0.5);
    strokeLine(base, 58, 124, 98, 124, 1, 0.5);
    strokeLine(base, 60, 116, 58, 124, 1, 0.5);
    strokeLine(base, 96, 116, 98, 124, 1, 0.5);

    // Side edge hatch shading
    strokeLine(base, 22, 92, 12, 125, 1, 0.9);
    strokeLine(base, 134, 92, 144, 125, 1, 0.9);
    strokeLine(base, 14, 123, 21, 96, 2, 0.5);

    // Crisp bottom drop-shadow ticks under laptop front lip
    for (let x = 20; x <= 136; x++) {
      if (bayer(x, 135) < 0.72) setPx(base, x, 135, 1);
      if (x > 26 && x < 130 && bayer(x, 136) < 0.4) setPx(base, x, 136, 1);
    }

    addOutline(base, 2);
  }

  // Key layout rows (perspective trapezoid)
  const keyRows = [
    { y: 97, h: 3, x0: 27, x1: 129, count: 12 },
    { y: 101, h: 3, x0: 25, x1: 131, count: 12 },
    { y: 105, h: 3, x0: 23, x1: 133, count: 11 },
    { y: 109, h: 3, x0: 21, x1: 135, keys: [[0, 0.14], [0.16, 0.25], [0.27, 0.73], [0.75, 0.85], [0.87, 1]] }
  ];

  const barBaseH = [16, 25, 19, 29, 22];
  const barPatterns = [
    () => 2,
    (x, y) => ((x + y) & 3) === 0 ? 1 : 2,
    (x, y) => (x & 1) === 0 ? 2 : 1,
    (x, y) => bayer(x, y) < 0.35 ? 1 : 2,
    (x, y) => ((x - y) & 3) === 0 ? 1 : 2
  ];

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Animated bar chart + ascending graph line on left half of screen
    const nodePts = [];
    for (let i = 0; i < 5; i++) {
      const bx = 38 + i * 10;
      const bw = 7;
      const h = Math.round(barBaseH[i] + Math.sin(phase + i * 1.1) * 3.5);
      const topY = 74 - h;
      const pat = barPatterns[i];
      for (let y = topY; y <= 73; y++) {
        for (let x = bx; x < bx + bw; x++) {
          const isEdge = x === bx || x === bx + bw - 1 || y === topY;
          setPx(buf, x, y, isEdge ? 2 : pat(x, y));
        }
      }
      nodePts.push([bx + 3, topY - 4]);
    }
    // Line graph with black-backed white connector
    for (let i = 0; i < nodePts.length - 1; i++) {
      strokeLine(buf, nodePts[i][0], nodePts[i][1], nodePts[i + 1][0], nodePts[i + 1][1], 1, 1.3);
    }
    for (let i = 0; i < nodePts.length - 1; i++) {
      strokeLine(buf, nodePts[i][0], nodePts[i][1], nodePts[i + 1][0], nodePts[i + 1][1], 2, 0.55);
    }
    const pulseIdx = Math.floor((f / 48) * 5) % 5;
    for (let i = 0; i < nodePts.length; i++) {
      const r = i === pulseIdx ? 2.6 : 1.7;
      fillDisc(buf, nodePts[i][0], nodePts[i][1], r + 0.9, 1);
      fillDisc(buf, nodePts[i][0], nodePts[i][1], r, 2);
    }

    // Animated rotating ring/donut chart on right side of screen
    const dcx = 107, dcy = 54;
    const rot = phase;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 135 && d2 >= 26) {
          let ang = Math.atan2(dy, dx) - rot * 0.25;
          ang = ((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          let c = 2;
          if (ang < 2.1) c = 2;
          else if (ang < 3.8) c = ((dx + dy) & 1) ? 2 : 1;
          else if (ang < 5.0) c = bayer(dcx + dx, dcy + dy) < 0.45 ? 2 : 1;
          else c = 1;
          if (d2 > 112 || d2 < 36) c = 2;
          setPx(buf, dcx + dx, dcy + dy, c);
        } else if (d2 < 26 && d2 >= 18) {
          setPx(buf, dcx + dx, dcy + dy, 1);
        }
      }
    }
    // Diagonal screen glare band sweeping slowly across display
    const sheenX = 12 + (f / 48) * 145;
    for (let y = 38; y <= 80; y++) {
      for (let x = 30; x <= 125; x++) {
        const dist = Math.abs((x + (y - 38) * 0.65) - sheenX);
        if (dist < 2.5 && buf[y * S + x] === 1 && ((x + y) & 1) === 0) {
          setPx(buf, x, y, 2);
        }
      }
    }

    // Animated glowing keys sweep across keyboard deck
    const waveX = 18 + ((f * 3) % 140);
    for (let r = 0; r < keyRows.length; r++) {
      const row = keyRows[r];
      const wSpan = row.x1 - row.x0;
      if (row.keys) {
        for (const [a, b] of row.keys) {
          const kx0 = Math.round(row.x0 + a * wSpan);
          const kx1 = Math.round(row.x0 + b * wSpan);
          const lit = Math.abs((kx0 + kx1) * 0.5 - waveX) < 13;
          fillRoundRect(buf, kx0, row.y, Math.max(2, kx1 - kx0), row.h, 0, (x, y) => {
            if (y === row.y + row.h - 1 && !lit) return bayer(x, y) < 0.45 ? 1 : 2;
            return 2;
          });
        }
      } else {
        const step = wSpan / row.count;
        for (let k = 0; k < row.count; k++) {
          const kx0 = Math.round(row.x0 + k * step + 1);
          const kx1 = Math.round(row.x0 + (k + 1) * step - 1);
          const mid = (kx0 + kx1) * 0.5;
          const lit = Math.abs(mid - waveX) < 14;
          fillRoundRect(buf, kx0, row.y, Math.max(2, kx1 - kx0), row.h, 0, (x, y) => {
            if (!lit && y === row.y + row.h - 1) return bayer(x, y) < 0.5 ? 1 : 2;
            if (!lit && ((r + k) % 4 === 0) && bayer(x, y) < 0.25) return 1;
            return 2;
          });
        }
      }
    }

    // Crisp sparkles on keyboard and corner of screen
    const s1 = f % 24;
    if (s1 < 10) {
      const rad = Math.round(Math.sin((s1 / 10) * Math.PI) * 5.5);
      sparkle(buf, 126, 26, rad);
    }
    const s2 = (f + 12) % 24;
    if (s2 < 10) {
      const rad = Math.round(Math.sin((s2 / 10) * Math.PI) * 4.5);
      sparkle(buf, 48 + Math.floor(f / 24) * 54, 103, rad);
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_laptop_open_mono;
},
function(){
const dev_smartphone_blue_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillRoundRect(arr, x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function strokeLine(arr, x0, y0, x1, y1, c, r = 0.6) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      fillDisc(arr, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, c);
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
    if (r >= 4) {
      setPx(arr, x - 1, y - 1, 2);
      setPx(arr, x + 1, y - 1, 2);
      setPx(arr, x - 1, y + 1, 2);
      setPx(arr, x + 1, y + 1, 2);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function drawIconGlyph(arr, idx, ix, iy) {
    const cx = ix + 8, cy = iy + 8;
    // Alternating monochrome tile tone so grid pops playfully
    const dark = (idx % 2 === 1);
    const tileFn = (x, y) => {
      if (x === ix || x === ix + 15 || y === iy || y === iy + 15) return 1;
      if (!dark) {
        return y > iy + 12 ? (bayer(x, y) < 0.35 ? 1 : 2) : 2;
      }
      return bayer(x, y) < (idx === 4 ? 0.55 : 0.72) ? 1 : 2;
    };
    fillRoundRect(arr, ix, iy, 16, 16, 4, tileFn);
    const fg = dark ? 2 : 1;
    if (dark) {
      // Crisp bright inner edge highlight on dark app icons
      strokeLine(arr, ix + 3, iy + 1, ix + 12, iy + 1, 2, 0.45);
    }

    if (idx === 0) {
      // Heart
      fillDisc(arr, cx - 2.2, cy - 1.5, 2.3, fg);
      fillDisc(arr, cx + 2.2, cy - 1.5, 2.3, fg);
      for (let k = 0; k <= 4; k++) strokeLine(arr, cx - 4 + k, cy + k, cx + 4 - k, cy + k, fg, 0.55);
    } else if (idx === 1) {
      // Cloud
      fillDisc(arr, cx - 2.6, cy + 1, 2.3, fg);
      fillDisc(arr, cx + 2.6, cy + 1, 2.3, fg);
      fillDisc(arr, cx, cy - 1.2, 2.8, fg);
      fillRoundRect(arr, cx - 3, cy + 1, 6, 3, 1, fg);
    } else if (idx === 2) {
      // Home
      strokeLine(arr, cx - 4, cy, cx, cy - 4, fg, 0.9);
      strokeLine(arr, cx + 4, cy, cx, cy - 4, fg, 0.9);
      fillRoundRect(arr, cx - 3, cy, 7, 5, 0, fg);
      fillRoundRect(arr, cx - 1, cy + 2, 3, 3, 0, dark ? 1 : 2);
    } else if (idx === 3) {
      // Music note
      fillDisc(arr, cx - 2, cy + 3, 2, fg);
      fillDisc(arr, cx + 2.5, cy + 2, 2, fg);
      strokeLine(arr, cx - 0.5, cy + 2.5, cx - 0.5, cy - 3.5, fg, 0.65);
      strokeLine(arr, cx + 4, cy + 1.5, cx + 4, cy - 4, fg, 0.65);
      strokeLine(arr, cx - 0.5, cy - 3.5, cx + 4, cy - 4, fg, 0.9);
    } else if (idx === 4) {
      // Camera lens
      fillRoundRect(arr, cx - 5, cy - 3, 11, 7, 2, fg);
      fillRoundRect(arr, cx - 2, cy - 4.5, 4, 2, 0, fg);
      fillDisc(arr, cx, cy + 0.5, 2.1, dark ? 1 : 2);
      setPx(arr, cx, cy + 0.5, fg);
    } else if (idx === 5) {
      // Envelope
      fillRoundRect(arr, cx - 5, cy - 3, 11, 7, 1, fg);
      strokeLine(arr, cx - 4, cy - 2, cx, cy + 1.2, dark ? 1 : 2, 0.5);
      strokeLine(arr, cx + 4, cy - 2, cx, cy + 1.2, dark ? 1 : 2, 0.5);
    } else if (idx === 6) {
      // Star
      for (let i = -4; i <= 4; i++) {
        setPx(arr, cx + i, cy, fg);
        setPx(arr, cx, cy + i, fg);
      }
      fillDisc(arr, cx, cy, 1.8, fg);
      strokeLine(arr, cx - 2.5, cy - 2.5, cx + 2.5, cy + 2.5, fg, 0.5);
      strokeLine(arr, cx + 2.5, cy - 2.5, cx - 2.5, cy + 2.5, fg, 0.5);
    } else if (idx === 7) {
      // Gear/sun
      fillDisc(arr, cx, cy, 2.8, fg);
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        setPx(arr, cx + Math.cos(ang) * 4.5, cy + Math.sin(ang) * 4.5, fg);
      }
      fillDisc(arr, cx, cy, 1.2, dark ? 1 : 2);
    } else if (idx === 8) {
      // Chat bubble
      fillRoundRect(arr, cx - 5, cy - 4, 10, 7, 2, fg);
      strokeLine(arr, cx - 2, cy + 2.5, cx - 4, cy + 5, fg, 0.65);
    } else if (idx === 9) {
      // Map pin
      fillDisc(arr, cx, cy - 1.5, 3, fg);
      strokeLine(arr, cx - 2, cy + 0.5, cx, cy + 4.5, fg, 0.8);
      strokeLine(arr, cx + 2, cy + 0.5, cx, cy + 4.5, fg, 0.8);
      fillDisc(arr, cx, cy - 1.5, 1.1, dark ? 1 : 2);
    } else if (idx === 10) {
      // Phone handset
      strokeLine(arr, cx - 3.5, cy - 3.5, cx - 2, cy + 1, fg, 1.15);
      strokeLine(arr, cx - 2, cy + 1, cx + 3, cy + 3.5, fg, 1.15);
    } else {
      // Compass diamond
      strokeLine(arr, cx, cy - 4, cx + 3, cy, fg, 0.7);
      strokeLine(arr, cx + 3, cy, cx, cy + 4, fg, 0.7);
      strokeLine(arr, cx, cy + 4, cx - 3, cy, fg, 0.7);
      strokeLine(arr, cx - 3, cy, cx, cy - 4, fg, 0.7);
      fillDisc(arr, cx, cy, 1.1, fg);
    }
  }

  function buildBase() {
    // 3D depth right & bottom thickness of blue metallic body
    fillRoundRect(base, 46, 17, 72, 125, 13, (x, y) => {
      if (y === 140) return 1;
      return bayer(x, y) < 0.78 ? 1 : 2;
    });

    // Side volume/power buttons on left & right rails
    fillRoundRect(base, 36, 42, 4, 11, 1, 1);
    fillRoundRect(base, 36, 57, 4, 16, 1, 1);
    fillRoundRect(base, 116, 49, 4, 18, 1, 1);

    // Main front chassis (blue frame rendered in engraved mid-dark Bayer halftone)
    fillRoundRect(base, 39, 14, 72, 124, 12, (x, y) => {
      if (x <= 41 || y <= 16) return 2;
      if (x >= 108) return bayer(x, y) < 0.75 ? 1 : 2;
      return bayer(x, y) < 0.56 ? 1 : 2;
    });

    // Beveled inner border
    fillRoundRect(base, 42, 17, 66, 118, 10, 1);

    // Bright glass display screen (subtle engraved light wash)
    fillRoundRect(base, 45, 20, 60, 112, 8, (x, y) => {
      if (y < 29) return bayer(x, y) < 0.14 ? 1 : 2;
      if (y > 106) return bayer(x, y) < 0.28 ? 1 : 2;
      const diag = (x - 45) * 0.002 + (y - 20) * 0.001;
      return bayer(x, y) < 0.08 + diag ? 1 : 2;
    });

    // Dynamic island / camera notch pill
    fillRoundRect(base, 63, 22, 24, 6, 3, 1);
    fillDisc(base, 81, 25, 1.3, 2);

    // Status bar tiny signal bars & battery pill (no text)
    for (let i = 0; i < 3; i++) fillRoundRect(base, 49 + i * 3, 26 - i, 2, 2 + i, 0, 1);
    fillRoundRect(base, 91, 23, 8, 4, 1, 1);
    fillRoundRect(base, 92, 24, 5, 2, 0, 2);
    setPx(base, 99, 25, 1);

    // 3x3 app icon grid
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        drawIconGlyph(base, r * 3 + c, 48 + c * 19, 36 + r * 20);
      }
    }

    // Bottom dock bar container
    fillRoundRect(base, 48, 101, 54, 24, 6, (x, y) => {
      if (x === 48 || x === 101 || y === 101 || y === 124) return 1;
      return bayer(x, y) < 0.34 ? 1 : 2;
    });
    // 3 dock icons
    drawIconGlyph(base, 9, 50, 105);
    drawIconGlyph(base, 10, 67, 105);
    drawIconGlyph(base, 11, 84, 105);

    // Home indicator swipe bar
    fillRoundRect(base, 63, 128, 24, 2, 1, 1);

    // Subtle ground contact shadow ticks under tilted phone
    for (let x = 49; x <= 112; x++) {
      if (bayer(x, 144) < 0.72) setPx(base, x, 144, 1);
      if (x > 55 && x < 106 && bayer(x, 145) < 0.38) setPx(base, x, 145, 1);
    }

    addOutline(base, 2);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Smooth diagonal specular glass reflection sliding down screen
    const sheenPos = 24 + (f / 48) * 145;
    for (let y = 31; y <= 98; y++) {
      for (let x = 46; x <= 103; x++) {
        const d = Math.abs((x - 45) * 0.9 + (y - 20) * 0.75 - sheenPos);
        if (d < 4.5 && buf[y * S + x] === 1 && ((x + y) & 1) === 0 && d > 1.2) {
          // Subtle glass streak on light areas
        }
        if (d < 3.0 && bayer(x, y) < 0.75) {
          if (y > 32 && y < 35) continue;
          if (x < 48 || x > 101) continue;
          if (buf[y * S + x] === 1 && d < 1.3) setPx(buf, x, y, 2);
        }
      }
    }

    // Active notification pulse beacon near top-right corner of phone bezel
    const pulse = f % 24;
    const nx = 104, ny = 24;
    if (pulse < 14) {
      const p = pulse / 14;
      const ringR = Math.round(3 + p * 8);
      for (let a = 0; a < 20; a++) {
        const ang = (a / 20) * Math.PI * 2;
        setPx(buf, nx + Math.cos(ang) * ringR, ny + Math.sin(ang) * ringR, 1);
      }
      if (pulse < 10) {
        const sr = Math.round(Math.sin((pulse / 10) * Math.PI) * 8);
        sparkle(buf, 114, 21, sr);
      }
    }

    // Inner bright notification LED dot
    fillDisc(buf, nx, ny, 3.2, 1);
    fillDisc(buf, nx, ny, pulse < 10 ? 2.1 : 1.1, 2);

    // Subtle secondary twinkle near bottom-left edge
    const s2 = (f + 22) % 48;
    if (s2 < 12) {
      const rad = Math.round(Math.sin((s2 / 12) * Math.PI) * 6);
      sparkle(buf, 31, 118, rad);
    }

    // Gentle floating notification ping badge dot hovering above right side
    const hoverY = 38 + Math.round(Math.sin(phase) * 2.5);
    fillDisc(buf, 126, hoverY, 4.5, 1);
    fillDisc(buf, 126, hoverY, 2.7, 2);
    setPx(buf, 126, hoverY, 1);
    setPx(buf, 126, hoverY - 1, 1);
    setPx(buf, 126, hoverY + 1, 1);

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_smartphone_blue_mono;
},
function(){
const dev_blue_headphones_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRotOval(arr, cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function drawBand(arr, dyShift) {
    const cx = 78, cy = 78 + dyShift;
    // Outer blue headband arch (sculpted metallic-blue Bayer tube)
    for (let y = 18; y <= 90; y++) {
      for (let x = 22; x <= 134; x++) {
        const dx = (x - cx) / 51;
        const dy = (y - cy) / 56;
        const r = Math.hypot(dx, dy);
        if (dy > 0.14) continue;
        if (r >= 0.77 && r <= 1.02) {
          // Cross-section shading across thickness of band
          const t = (r - 0.77) / 0.25;
          let dark = 0.48 - Math.sin(t * Math.PI) * 0.22;
          // Crisp glossy white ridge on top sunlit side
          if (t > 0.62 && t < 0.82 && dy < -0.25 && dx < 0.55) {
            setPx(arr, x, y, 2);
            continue;
          }
          // Underside shadow rim
          if (t < 0.16) {
            setPx(arr, x, y, 1);
            continue;
          }
          // Soft cushion pad bulge along top inner crown
          if (t < 0.28 && Math.abs(dx) < 0.56 && dy < -0.68) {
            setPx(arr, x, y, bayer(x, y) < 0.2 ? 1 : 2);
            continue;
          }
          // Subtle contour ink lines curving around blue shell
          if (Math.abs(dx) > 0.84 && dy > -0.15) dark += 0.22;
          if (dx > 0.35) dark += 0.12;
          setPx(arr, x, y, bayer(x, y) < clamp(dark, 0.08, 0.88) ? 1 : 2);
        }
      }
    }

    // Inner padded headband underside ridge
    for (let x = 50; x <= 106; x++) {
      const dx = (x - cx) / 46;
      const yIn = cy - Math.sqrt(Math.max(0, 1 - dx * dx)) * 42;
      fillDisc(arr, x, yIn + 2.5, 2.3, (px, py) => (py > yIn + 3 ? 1 : bayer(px, py) < 0.18 ? 1 : 2));
    }

    // Sliding steel adjustment stems & yoke collars
    for (const side of [-1, 1]) {
      const sx = cx + side * 49;
      for (let y = 78 + dyShift; y <= 98 + dyShift; y++) {
        for (let dx = -3; dx <= 3; dx++) {
          const px = sx + side * (y - (78 + dyShift)) * 0.05 + dx;
          let c = 2;
          if (dx === -3 || dx === 3) c = 1;
          else if (dx >= 1) c = bayer(px, y) < 0.45 ? 1 : 2;
          setPx(arr, px, y, c);
        }
      }
      // Collar hinge cap
      fillDisc(arr, sx, 81 + dyShift, 4.6, (px, py) => {
        const d = Math.hypot(px - sx, py - (81 + dyShift));
        if (d > 3.6) return 1;
        return px < sx + 1 && py < 81 + dyShift ? 2 : bayer(px, py) < 0.5 ? 1 : 2;
      });
    }
  }

  function drawCup(arr, side, dyShift) {
    const cx = 78 + side * 37;
    const cy = 109 + dyShift;
    const ang = side * -0.18;

    // Outer blue rounded earcup shell
    fillRotOval(arr, cx + side * 8, cy, 17, 25, ang, (x, y, u, v, d) => {
      // Bold seam line near outer edge
      if (d > 0.88) return 1;
      // Specular crescent on upper-outer curve
      if (u * side > 0.08 && u * side < 0.55 && v < -0.1 && v > -0.78) {
        return 2;
      }
      // Subtle engraved hatch & Bayer gradient for deep blue plastic finish
      const shade = 0.46 + (v * 0.28) + (u * side < 0 ? 0.16 : -0.05);
      if (v > 0.55 && bayer(x, y) < 0.8) return 1;
      if (((x - y) & 3) === 0 && v > 0.1) return 1;
      return bayer(x, y) < clamp(shade, 0.12, 0.88) ? 1 : 2;
    });

    // Small acoustic port dot on outer shell
    fillDisc(arr, cx + side * 14, cy + 4, 2.2, 1);
    setPx(arr, cx + side * 14, cy + 3, 2);

    // Puffy pleated white inner cushion facing inward
    fillRotOval(arr, cx - side * 4, cy + 1, 13, 23, ang, (x, y, u, v, d) => {
      if (d > 0.88) return 1;
      // Inner recessed ear cavity edge
      const cavity = ((u + side * 0.28) * (u + side * 0.28)) / 0.22 + (v * v) / 0.56;
      if (cavity < 0.65) {
        return bayer(x, y) < 0.78 ? 1 : 2;
      }
      // Delicate radial leather crease lines
      const theta = Math.atan2(v, u);
      if (Math.abs(Math.sin(theta * 5)) < 0.09 && d > 0.45 && d < 0.84) return 1;
      // Soft pillow shading
      const shade = 0.06 + (v > 0.25 ? (v - 0.25) * 0.48 : 0) + (d > 0.68 ? 0.14 : 0);
      return bayer(x, y) < shade ? 1 : 2;
    });
  }

  function drawSoundArc(arr, side, radius, thick, alphaDash) {
    const ox = 78 + side * 52;
    const oy = 109;
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const a = -0.62 + (i / steps) * 1.24;
      const ang = side === 1 ? a : Math.PI - a;
      const px = ox + Math.cos(ang) * radius;
      const py = oy + Math.sin(ang) * radius;
      if (px < 12 || px > S - 13 || py < 12 || py > S - 13) continue;
      if (alphaDash && (i % 4 === 2)) continue;
      fillDisc(arr, px, py, thick + 0.9, 1);
    }
    for (let i = 0; i <= steps; i++) {
      const a = -0.62 + (i / steps) * 1.24;
      const ang = side === 1 ? a : Math.PI - a;
      const px = ox + Math.cos(ang) * radius;
      const py = oy + Math.sin(ang) * radius;
      if (px < 12 || px > S - 13 || py < 12 || py > S - 13) continue;
      if (alphaDash && (i % 4 === 2)) continue;
      fillDisc(arr, px, py, thick - 0.15, 2);
    }
  }

  function drawNote(arr, cx, cy) {
    fillDisc(arr, cx, cy + 4, 2.8, 1);
    fillDisc(arr, cx, cy + 4, 1.3, 2);
    for (let y = cy - 4; y <= cy + 4; y++) {
      setPx(arr, cx + 2, y, 1);
      setPx(arr, cx + 3, y, 1);
    }
    for (let k = 0; k <= 4; k++) {
      setPx(arr, cx + 3 + k, cy - 4 + k * 0.5, 1);
      setPx(arr, cx + 3 + k, cy - 3 + k * 0.5, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const phase = (f / 36) * Math.PI * 2;
    buf.fill(0);

    // Subtle rhythmic music beat bounce
    const bounce = Math.round(Math.sin(phase * 2) * 2.0);
    drawBand(buf, bounce);
    drawCup(buf, -1, bounce);
    drawCup(buf, 1, bounce);

    // Crisp outline around full headphone body
    addOutline(buf, 2);

    // Traveling highlight glint gliding along top blue arch
    const gAng = -2.45 + (f / 36) * 1.8;
    for (let s = -0.18; s <= 0.18; s += 0.04) {
      const a = gAng + s;
      fillDisc(buf, 78 + Math.cos(a) * 45.5, 78 + bounce + Math.sin(a) * 50, 1.5, 2);
    }

    // Rhythmic pulsing sound-wave arcs radiating from left and right cups
    for (let w = 0; w < 2; w++) {
      const prog = ((f + w * 18) % 36) / 36;
      const rad = 5 + prog * 10;
      const thick = prog < 0.65 ? 1.4 : 0.85;
      const dashed = prog > 0.6;
      drawSoundArc(buf, -1, rad, thick, dashed);
      drawSoundArc(buf, 1, rad, thick, dashed);
    }

    // Playful tiny floating music notes tucked neatly inside 84% bounds
    const nOff = Math.sin(phase) * 3;
    drawNote(buf, 121, 56 + nOff);
    drawNote(buf, 31, 58 - nOff);

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_blue_headphones_mono;
},
function(){
const dev_portable_speaker_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function drawRingArc(arr, cx, cy, rx, ry, dashed) {
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const ang = -1.2 + (i / steps) * 2.4;
      if (dashed && (i % 5 === 2)) continue;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + Math.sin(ang) * ry;
      if (px > S - 5) continue;
      fillDisc(arr, px, py, 1.8, 1);
    }
    for (let i = 0; i <= steps; i++) {
      const ang = -1.2 + (i / steps) * 2.4;
      if (dashed && (i % 5 === 2)) continue;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + Math.sin(ang) * ry;
      if (px > S - 5) continue;
      fillDisc(arr, px, py, 0.85, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const phase = (f / 36) * Math.PI * 2;
    // Bass thump beat curve (two crisp thumps per 36-frame loop)
    const beatRaw = Math.sin(phase * 2);
    const thump = beatRaw > 0.65 ? (beatRaw - 0.65) / 0.35 : 0;
    const sx = Math.round(thump * 2);
    buf.fill(0);

    // Ground rubber feet peeking under barrel
    fillOval(buf, 40, 114, 9, 4, 1);
    fillOval(buf, 76, 121, 10, 4, 1);

    // Tiny woven carry strap loop tucked behind left end
    for (let a = 0; a < 30; a++) {
      const ang = Math.PI * 0.6 + (a / 30) * Math.PI * 0.9;
      fillDisc(buf, 19 + Math.cos(ang) * 7, 74 + Math.sin(ang) * 14, 1.9, (px, py) => (bayer(px, py) < 0.6 ? 1 : 2));
    }

    // Back cap dome of cylindrical barrel (left side)
    fillOval(buf, 36 - sx, 74, 21, 32, (x, y, u, v, d) => {
      if (v < -0.58 && u < 0.35) return 2;
      const shade = 0.38 + (v + 1) * 0.25 + (d > 0.82 ? 0.2 : 0);
      return bayer(x, y) < clamp(shade, 0.08, 0.92) ? 1 : 2;
    });

    // Cylindrical red woven-mesh barrel sweeping left -> right-front
    const xLeft = 36 - sx;
    const xRight = 93 + sx;
    for (let x = xLeft; x <= xRight; x++) {
      const t = (x - xLeft) / (xRight - xLeft);
      const cy = 74 + t * 8;
      const ry = 32 + t * 4;
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        const v = (y - cy) / ry;
        if (Math.abs(v) > 1.0) continue;

        // Curved woven fabric cross-hatch mesh pattern!
        const arcY = Math.asin(clamp(v, -1, 1)) * 22;
        const uCell = ((x + Math.round(arcY)) % 5 + 5) % 5;
        const vCell = ((x - Math.round(arcY)) % 5 + 5) % 5;
        const weave = (uCell === 0 || vCell === 0);

        // Specular white highlight band along upper-front cylinder curve
        if (v > -0.68 && v < -0.44 && t > 0.06 && t < 0.94) {
          setPx(buf, x, y, weave && bayer(x, y) < 0.35 ? 1 : 2);
          continue;
        }
        // Top rim rubberized control strip with tactile buttons
        if (v < -0.84 && t > 0.25 && t < 0.68) {
          setPx(buf, x, y, 1);
          continue;
        }
        // Base tonal ramp representing vibrant red cloth speaker body
        let shade = 0.34 + (v + 0.5) * 0.35;
        if (weave) shade += 0.19;
        if (v > 0.72) shade += 0.24;
        setPx(buf, x, y, bayer(x, y) < clamp(shade, 0.08, 0.94) ? 1 : 2);
      }
    }

    // Embossed top "+" and "-" button bumps on cylinder crest
    fillOval(buf, 54, 46, 5, 3, 2);
    setPx(buf, 54, 46, 1); setPx(buf, 53, 46, 1); setPx(buf, 55, 46, 1);
    setPx(buf, 54, 45, 1); setPx(buf, 54, 47, 1);
    fillOval(buf, 68, 48, 5, 3, 2);
    setPx(buf, 67, 48, 1); setPx(buf, 68, 48, 1); setPx(buf, 69, 48, 1);

    // Front right woofer rim & beveled collar ring
    const wcx = 93 + sx, wcy = 82;
    fillOval(buf, wcx, wcy, 22, 36, (x, y, u, v, d) => {
      if (d > 0.9) return 1;
      if (d > 0.74) {
        if (v < -0.25 && u > -0.3) return 2;
        return bayer(x, y) < 0.68 ? 1 : 2;
      }
      return 1;
    });

    // Recessed speaker cone & bass-pulsing inner dust dome
    const domePop = Math.round(thump * 2.5);
    fillOval(buf, wcx + 2, wcy, 15.5 + thump * 1.4, 27 + thump * 1.8, (x, y, u, v, d) => {
      if (d > 0.85) return 2;
      if (d > 0.68) {
        const ang = Math.atan2(v, u);
        return Math.abs(Math.sin(ang * 9)) < 0.2 ? 2 : 1;
      }
      return bayer(x, y) < 0.76 - (1 - d) * 0.22 ? 1 : 2;
    });
    // Center convex dust cap with glossy crescent highlight
    fillOval(buf, wcx + 4 + domePop * 0.5, wcy, 7.5 + thump, 13 + thump, (x, y, u, v, d) => {
      if (d > 0.84) return 2;
      if (u > 0.05 && v < -0.1 && v > -0.68) return 2;
      if (u < -0.25 && v > 0.15) return bayer(x, y) < 0.82 ? 1 : 2;
      return bayer(x, y) < 0.58 ? 1 : 2;
    });
    // Power LED pinhole dot on upper collar bezel
    fillDisc(buf, wcx - 5, wcy - 26, 2.2, 2);

    // Subtle ground cast shadow under speaker
    for (let x = 26; x <= 102; x++) {
      const yy = 123 + Math.round((x - 26) * 0.06);
      if (bayer(x, yy) < 0.65) setPx(buf, x, yy, 1);
      if (x > 34 && x < 92 && bayer(x, yy + 1) < 0.35) setPx(buf, x, yy + 1, 1);
    }

    addOutline(buf, 2);

    // Animated outward bass sound-wave rings bursting rightward
    for (let w = 0; w < 3; w++) {
      const prog = ((f + w * 12) % 36) / 36;
      const rx = 8 + prog * 31;
      const ry = 18 + prog * 38;
      if (wcx + 12 + rx < S - 4) {
        drawRingArc(buf, wcx + 10, wcy, rx, ry, prog > 0.55);
      }
    }

    // Crisp bass sparkle accents near upper-right edge
    const sp = f % 18;
    if (sp < 10) {
      sparkle(buf, 127, 37, Math.round(Math.sin((sp / 10) * Math.PI) * 6));
    }
    const sp2 = (f + 9) % 18;
    if (sp2 < 10) {
      sparkle(buf, 134, 114, Math.round(Math.sin((sp2 / 10) * Math.PI) * 4.5));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_portable_speaker_mono;
},
function(){
const dev_webcam_clip_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillRoundRect(arr, x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, Math.sqrt(d2) / (r || 1), dx, dy) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function buildBase() {
    // Monitor clip stand base with stepped hinged rear jaw
    fillRoundRect(base, 31, 121, 94, 15, 5, (x, y) => {
      if (y === 123 && x > 36 && x < 120) return 2;
      if (y >= 132) return 1;
      // Rubberized grip teeth along bottom inner lip
      if (y >= 130 && (x % 6 < 2)) return 2;
      return bayer(x, y) < 0.72 ? 1 : 2;
    });
    // Back angled hinge wedge
    fillRoundRect(base, 54, 106, 48, 17, 4, (x, y) => {
      if (y === 107) return 2;
      return bayer(x, y) < 0.8 ? 1 : 2;
    });

    // Articulated neck stem & silver ball-joint cylinder
    fillRoundRect(base, 64, 88, 28, 22, 4, (x, y) => {
      if (x >= 68 && x <= 74) return bayer(x, y) < 0.3 ? 1 : 2;
      return bayer(x, y) < 0.76 ? 1 : 2;
    });

    // Main horizontal pill camera housing (matte dark engraved casing)
    fillRoundRect(base, 21, 24, 114, 70, 32, (x, y) => {
      // Crisp top/left curved specular bevel highlight
      const u = (x - 78) / 57;
      const v = (y - 59) / 35;
      if (y >= 26 && y <= 30 && Math.abs(u) < 0.65) {
        return bayer(x, y) < 0.16 ? 1 : 2;
      }
      if (x >= 23 && x <= 26 && Math.abs(v) < 0.45) return 2;
      // Subtle matte woodcut horizontal burin lines + dense charcoal Bayer
      let d = 0.66 + (v * 0.22) + (u * 0.1);
      if (y % 4 === 0) d += 0.08;
      if (y > 82) d += 0.18;
      return bayer(x, y) < clamp(d, 0.25, 0.94) ? 1 : 2;
    });

    // Recessed glossy inner face-plate ring
    fillRoundRect(base, 31, 31, 94, 56, 26, (x, y) => {
      if (y === 32 && x > 44 && x < 112) return 2;
      if (y === 85 && x > 48 && x < 108) return bayer(x, y) < 0.5 ? 2 : 1;
      return bayer(x, y) < 0.85 ? 1 : 2;
    });

    // Dual microphone pinholes on left cheek
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        fillDisc(base, 39 + c * 6, 55 + r * 7, 1.4, 2);
        setPx(base, 39 + c * 6, 55 + r * 7, 1);
      }
    }

    // Outer stepped chrome/machined lens barrel ring
    const lcx = 76, lcy = 59;
    fillDisc(base, lcx, lcy, 27, (x, y, rn, dx, dy) => {
      if (rn > 0.92) return 1;
      // Knurled machined grooves around lens outer ring
      if (rn > 0.78) {
        const ang = Math.atan2(dy, dx);
        if (Math.abs(Math.sin(ang * 16)) < 0.25) return 1;
        return dx < 8 && dy < 8 ? 2 : bayer(x, y) < 0.55 ? 1 : 2;
      }
      if (rn > 0.69) return 1;
      // Inner silver bevel edge
      if (rn > 0.61) return (dx + dy < 0) ? 2 : bayer(x, y) < 0.6 ? 1 : 2;
      // Deep glass optic chamber
      return bayer(x, y) < 0.86 ? 1 : 2;
    });

    // Subtle concentric optical iris rings
    fillDisc(base, lcx, lcy, 11.5, (x, y, rn) => {
      if (rn > 0.86) return 2;
      return bayer(x, y) < 0.9 ? 1 : 2;
    });
    fillDisc(base, lcx, lcy, 6.2, (x, y, rn) => (rn > 0.72 ? 1 : 1));

    // Curved permanent glass glint on upper-left lens dome
    for (let i = -6; i <= 4; i++) {
      const a = -2.35 + i * 0.14;
      fillDisc(base, lcx + Math.cos(a) * 11, lcy + Math.sin(a) * 11, 2.0, 2);
    }
    fillDisc(base, lcx + 7, lcy + 7, 1.8, 2);

    // Subtle LED bezel recess upper-right
    fillDisc(base, 110, 48, 4.8, 1);
    fillDisc(base, 110, 48, 3.6, (x, y) => bayer(x, y) < 0.3 ? 1 : 2);

    // Subtle ground contact shadow ticks under clip base
    for (let x = 28; x <= 128; x++) {
      if (bayer(x, 139) < 0.7) setPx(base, x, 139, 1);
      if (x > 36 && x < 120 && bayer(x, 140) < 0.38) setPx(base, x, 140, 1);
    }

    addOutline(base, 2);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Diagonal curved specular glint sweeping cleanly across glass lens
    const lcx = 76, lcy = 59;
    const sheen = -20 + (f / 48) * 44;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        if (dx * dx + dy * dy <= 215) {
          const d = Math.abs(dx * 0.8 + dy * 0.6 - sheen);
          if (d < 2.1 && bayer(lcx + dx, lcy + dy) < 0.85) {
            setPx(buf, lcx + dx, lcy + dy, 2);
          }
        }
      }
    }

    // Center crisp glint dot pulsing gently inside pupil
    const irisGlow = 0.5 + 0.5 * Math.sin(phase);
    fillDisc(buf, lcx - 2, lcy - 2, irisGlow > 0.5 ? 2.4 : 1.7, 2);

    // Status LED smooth pulsing glow + radiating tick marks!
    const ledOn = Math.sin(phase * 2) > -0.2;
    fillDisc(buf, 110, 48, ledOn ? 3.2 : 1.8, 2);
    if (ledOn) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r0 = 5.5, r1 = 8.2;
        setPx(buf, 110 + Math.cos(a) * r0, 48 + Math.sin(a) * r0, 1);
        setPx(buf, 110 + Math.cos(a) * r1, 48 + Math.sin(a) * r1, 2);
        setPx(buf, 110 + Math.cos(a) * (r1 + 1), 48 + Math.sin(a) * (r1 + 1), 1);
      }
    } else {
      fillDisc(buf, 110, 48, 2.2, 1);
      setPx(buf, 110, 48, 2);
    }

    // Crisp sparkle star bursting on upper-left lens bevel
    const s = f % 24;
    if (s < 10) {
      sparkle(buf, 62, 43, Math.round(Math.sin((s / 10) * Math.PI) * 7));
    }
    const s2 = (f + 12) % 48;
    if (s2 < 10) {
      sparkle(buf, 121, 35, Math.round(Math.sin((s2 / 10) * Math.PI) * 5.5));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_webcam_clip_mono;
},
function(){
const dev_game_controller_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, Math.sqrt(d2) / (r || 1), dx, dy) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRoundRect(arr, x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRotOval(arr, cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function shellTone(x, y, sideWeight) {
    // Clean white ergonomic body with gentle woodcut shade on lower flanks
    let shade = 0.04;
    if (y > 82) shade += (y - 82) * 0.012;
    if (sideWeight > 0) shade += sideWeight * 0.24;
    return bayer(x, y) < clamp(shade, 0, 0.72) ? 1 : 2;
  }

  function buildBase() {
    // Shoulder bumper triggers (L / R) peeking above shell
    fillRotOval(base, 44, 41, 18, 8, -0.18, (x, y, u, v) => {
      if (v > 0.2) return 1;
      return bayer(x, y) < 0.72 ? 1 : 2;
    });
    fillRotOval(base, 112, 41, 18, 8, 0.18, (x, y, u, v) => {
      if (v > 0.2) return 1;
      return bayer(x, y) < 0.72 ? 1 : 2;
    });
    // Center cable connector bump
    fillRoundRect(base, 71, 36, 14, 6, 2, (x, y) => (y === 37 ? 2 : bayer(x, y) < 0.75 ? 1 : 2));

    // Left & right angled ergonomic handles
    fillRotOval(base, 31, 95, 19, 32, 0.29, (x, y, u, v, d) => {
      // Subtle textured grip patch along outer-bottom curve
      if (u < -0.25 && v > -0.1 && d > 0.3) {
        return ((x + y) & 1) === 0 ? 1 : bayer(x, y) < 0.38 ? 1 : 2;
      }
      return shellTone(x, y, v > 0.2 ? v : 0);
    });
    fillRotOval(base, 125, 95, 19, 32, -0.29, (x, y, u, v, d) => {
      if (u > 0.25 && v > -0.1 && d > 0.3) {
        return ((x - y) & 1) === 0 ? 1 : bayer(x, y) < 0.38 ? 1 : 2;
      }
      return shellTone(x, y, (v > 0.15 ? v : 0) + 0.35);
    });

    // Main twin circular face lobes & center bridge
    fillDisc(base, 46, 67, 27, (x, y, rn, dx, dy) => shellTone(x, y, dy > 10 ? (dy - 10) / 25 : 0));
    fillDisc(base, 110, 67, 27, (x, y, rn, dx, dy) => shellTone(x, y, (dy > 8 ? (dy - 8) / 25 : 0) + 0.18));
    fillRoundRect(base, 44, 42, 68, 49, 10, (x, y) => shellTone(x, y, y > 78 ? (y - 78) / 18 : 0));

    // Lower bridge dark ergonomic trim bezel
    fillRoundRect(base, 54, 83, 48, 12, 5, (x, y) => {
      if (y === 83) return 1;
      if (y >= 92) return 1;
      return bayer(x, y) < 0.72 ? 1 : 2;
    });
    // Crisp top bevel groove across bridge
    for (let x = 52; x <= 104; x++) setPx(base, x, 54, bayer(x, 54) < 0.38 ? 1 : 2);

    // D-pad recessed circular dish + bold dark cross on left lobe
    fillDisc(base, 46, 65, 13.5, (x, y, rn) => (rn > 0.85 ? 1 : bayer(x, y) < 0.22 ? 1 : 2));
    fillRoundRect(base, 36, 61, 21, 8, 2, (x, y) => {
      if (y === 62 && x > 38 && x < 54) return 2;
      return bayer(x, y) < 0.84 ? 1 : 2;
    });
    fillRoundRect(base, 42, 55, 8, 20, 2, (x, y) => {
      if (x === 43 && y > 57 && y < 72) return 2;
      return bayer(x, y) < 0.84 ? 1 : 2;
    });
    fillDisc(base, 46, 65, 2.2, (x, y, rn) => (rn > 0.65 ? 1 : 2));

    // Left & right menu micro buttons
    fillRoundRect(base, 65, 62, 5, 3, 1, 1);
    fillRoundRect(base, 86, 62, 5, 3, 1, 1);

    // Twin analog thumbsticks
    for (const [sx, sy] of [[63, 79], [93, 79]]) {
      fillDisc(base, sx, sy, 10.2, (x, y, rn) => (rn > 0.82 ? 1 : bayer(x, y) < 0.5 ? 1 : 2));
      fillDisc(base, sx, sy, 7.6, (x, y, rn, dx, dy) => {
        if (rn > 0.78) return 1;
        if (rn < 0.62) {
          // Concave thumb groove texture
          return bayer(x, y) < 0.74 - (dx < 0 && dy < 0 ? 0.2 : 0) ? 1 : 2;
        }
        return (dx + dy < -1) ? 2 : 1;
      });
    }

    // Diamond base ring outline under 4 face buttons
    fillOval(base, 110, 64, 15.5, 14.5, (x, y, u, v, d) => (d > 0.88 ? 1 : bayer(x, y) < 0.14 ? 1 : 2));

    // Center curved specular ridge on upper shell
    for (let x = 56; x <= 99; x++) setPx(base, x, 45, 2);

    addOutline(base, 2);
  }

  // 4 iconic diamond face buttons (distinct monochrome patterns!)
  const buttons = [
    { x: 110, y: 55, pat: (x, y) => 2 }, // top
    { x: 119, y: 64, pat: (x, y) => (y & 1) === 0 ? 2 : 1 }, // right
    { x: 110, y: 73, pat: (x, y) => bayer(x, y) < 0.55 ? 1 : 2 }, // bottom
    { x: 101, y: 64, pat: (x, y) => ((x + y) & 1) === 0 ? 2 : 1 } // left
  ];

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Center guide LED pulsing softly
    const centerOn = Math.sin(phase * 2) > 0;
    fillDisc(buf, 78, 53, 3.3, 1);
    fillDisc(buf, 78, 53, centerOn ? 2.1 : 1.0, 2);

    // Active button lights up sequentially around diamond
    const activeIdx = Math.floor(f / 12) % 4;
    const localT = (f % 12) / 12;

    for (let i = 0; i < 4; i++) {
      const b = buttons[i];
      const lit = i === activeIdx;
      const by = lit && localT < 0.35 ? b.y + 1 : b.y;
      fillDisc(buf, b.x, by, 4.9, 1);
      fillDisc(buf, b.x, by, 3.6, (x, y, rn, dx, dy) => {
        if (lit) {
          return rn > 0.72 && (dx + dy > 2) ? 1 : 2;
        }
        return b.pat(x, y);
      });
      if (!lit) setPx(buf, b.x - 1, by - 1, 2);

      // Halo burst rays around lit button
      if (lit && localT < 0.7) {
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + 0.3;
          const dist = 6.5 + localT * 3.5;
          setPx(buf, b.x + Math.cos(ang) * dist, by + Math.sin(ang) * dist, 1);
        }
      }
    }

    // Sparkle star floating above currently illuminated face button
    const ab = buttons[activeIdx];
    const sr = Math.round(Math.sin(localT * Math.PI) * 5.8);
    sparkle(buf, ab.x + 12, ab.y - 16, sr);

    // Subtle secondary twinkle on left side
    const s2 = (f + 24) % 48;
    if (s2 < 12) {
      sparkle(buf, 27, 41, Math.round(Math.sin((s2 / 12) * Math.PI) * 5));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_game_controller_mono;
},
function(){
const dev_mechanical_keyboard_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function fillPoly(arr, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (inPoly(x + 0.5, y + 0.5, pts)) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRoundRect(arr, x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function strokeLine(arr, x0, y0, x1, y1, c, r = 0.6) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      fillDisc(arr, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, c);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function buildBase() {
    // Coiled braided USB cable emerging from top-left rear corner
    strokeLine(base, 41, 49, 44, 37, 1, 2.5);
    strokeLine(base, 41, 48, 44, 37, 2, 0.9);
    // Coiled loops sweeping right-upward
    for (let i = 0; i < 6; i++) {
      const lx = 47 + i * 5;
      const ly = 33 - i * 1.6;
      strokeLine(base, lx - 2, ly + 5, lx + 2, ly - 5, 1, 2.8);
      strokeLine(base, lx - 2, ly + 4, lx + 2, ly - 5, 2, 1.1);
    }
    // Trailing cable tail vanishing behind top-right coil end
    strokeLine(base, 73, 25, 89, 25, 1, 2.2);
    strokeLine(base, 73, 24, 88, 24, 2, 0.7);

    // Main angled keyboard chassis top shell
    const topDeck = [[22, 46], [134, 46], [143, 108], [13, 108]];
    fillPoly(base, topDeck, (x, y) => {
      if (y === 47 || y === 48) return bayer(x, y) < 0.3 ? 1 : 2;
      if (x < 25 || x > 131) return bayer(x, y) < 0.72 ? 1 : 2;
      return bayer(x, y) < 0.88 ? 1 : 2;
    });

    // Dark recessed keyplate cavity
    const well = [[25, 50], [131, 50], [138, 104], [18, 104]];
    fillPoly(base, well, 1);

    // Front thick aluminum beveled lip with LED lightbar track
    fillRoundRect(base, 13, 107, 130, 19, 4, (x, y) => {
      if (y === 108 && x > 16 && x < 140) return 2;
      if (y >= 122) return 1;
      if (y >= 115 && y <= 119 && x >= 17 && x <= 139) return 1; // underglow bar slot
      return bayer(x, y) < 0.72 ? 1 : 2;
    });
    // Corner specular rivets on front bevel
    strokeLine(base, 15, 109, 15, 121, 2, 0.45);

    // Subtle ground cast shadow under front case
    for (let x = 20; x <= 136; x++) {
      if (bayer(x, 128) < 0.72) setPx(base, x, 128, 1);
      if (x > 26 && x < 130 && bayer(x, 129) < 0.4) setPx(base, x, 129, 1);
    }

    addOutline(base, 2);
  }

  const rows = [
    { y: 53, h: 9, x0: 27, x1: 129, cols: 12 },
    { y: 65, h: 9, x0: 25, x1: 131, cols: 12 },
    { y: 77, h: 9, x0: 23, x1: 133, cols: 11 },
    { y: 89, h: 11, x0: 21, x1: 135, spans: [[0, 0.13], [0.15, 0.27], [0.29, 0.71], [0.73, 0.85], [0.87, 1]] }
  ];

  function drawKeycap(arr, x0, x1, y, h, waveVal) {
    const w = Math.max(4, x1 - x0);
    // Underglow aura around bottom/sides of keycap driven by traveling wave!
    for (let py = y - 1; py <= y + h + 1; py++) {
      for (let px = x0 - 1; px <= x0 + w; px++) {
        if (px >= x0 && px < x0 + w && py >= y && py < y + h) continue;
        if (bayer(px, py) < waveVal * 0.92) setPx(arr, px, py, 2);
      }
    }
    // 3D sloped dark keycap body
    for (let py = y; py < y + h; py++) {
      const topHalf = py < y + h - 3;
      for (let px = x0; px < x0 + w; px++) {
        if (topHalf) {
          // Crisp keycap top bevel edge always legible across the light wave
          if (py === y) {
            setPx(arr, px, py, 2);
          } else if (px === x0 || px === x0 + w - 1) {
            setPx(arr, px, py, waveVal > 0.72 && py < y + 3 ? 2 : 1);
          } else {
            const litDot = waveVal > 0.45 && (py === y + 2) && px > x0 + 1 && px < x0 + w - 2;
            const sideEdge = (py === y + 1 && px === x0 + 1);
            setPx(arr, px, py, (litDot || sideEdge) ? 2 : bayer(px, py) < 0.8 - waveVal * 0.28 ? 1 : 2);
          }
        } else {
          // Steep lower skirt lit up underneath
          setPx(arr, px, py, py === y + h - 1 ? 1 : (bayer(px, py) < 0.15 + waveVal * 0.72 ? 2 : 1));
        }
      }
    }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Draw rows with smooth traveling light wave left -> right
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      const span = row.x1 - row.x0;
      if (row.spans) {
        for (const [a, b] of row.spans) {
          const x0 = Math.round(row.x0 + a * span);
          const x1 = Math.round(row.x0 + b * span);
          const cxNorm = ((x0 + x1) * 0.5 - 20) / 116;
          const wv = 0.5 + 0.5 * Math.sin(cxNorm * Math.PI * 2 - phase + r * 0.35);
          drawKeycap(buf, x0, x1, row.y, row.h, wv);
        }
      } else {
        const step = span / row.cols;
        for (let k = 0; k < row.cols; k++) {
          const x0 = Math.round(row.x0 + k * step + 1);
          const x1 = Math.round(row.x0 + (k + 1) * step - 1);
          const cxNorm = ((x0 + x1) * 0.5 - 20) / 116;
          const wv = 0.5 + 0.5 * Math.sin(cxNorm * Math.PI * 2 - phase + r * 0.35);
          drawKeycap(buf, x0, x1, row.y, row.h, wv);
        }
      }
    }

    // Traveling glowing front RGB strip bar
    for (let x = 18; x <= 138; x++) {
      const xn = (x - 18) / 120;
      const wv = 0.5 + 0.5 * Math.sin(xn * Math.PI * 2 - phase);
      for (let y = 115; y <= 119; y++) {
        const edge = (y === 115 || y === 119) ? 0.55 : 1.0;
        setPx(buf, x, y, bayer(x, y) < wv * edge ? 2 : 1);
      }
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_mechanical_keyboard_mono;
},
function(){
const dev_projector_mini_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function fillPoly(arr, pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (inPoly(x + 0.5, y + 0.5, pts)) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRoundRect(arr, x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function buildBase() {
    // Support adjustable feet beneath projector body
    fillRoundRect(base, 21, 108, 12, 8, 2, 1);
    fillRoundRect(base, 54, 111, 14, 9, 2, 1);

    // Top angled face of white boxy mini projector
    const topFace = [[12, 54], [48, 45], [79, 53], [44, 62]];
    fillPoly(base, topFace, (x, y) => {
      return bayer(x, y) < 0.06 ? 1 : 2;
    });

    // Subtle control pad circles on top surface
    fillOval(base, 36, 53, 5, 2.5, (x, y, u, v, d) => (d > 0.72 ? 1 : 2));
    fillOval(base, 52, 53, 2.5, 1.5, 1);
    fillOval(base, 59, 55, 2.5, 1.5, 1);

    // Left rear side face (white with cooling louver slats!)
    const sideFace = [[12, 54], [44, 62], [44, 111], [12, 101]];
    fillPoly(base, sideFace, (x, y) => {
      const shade = 0.08 + ((y - 54) / 56) * 0.22;
      return bayer(x, y) < shade ? 1 : 2;
    });
    // Vertical engraved ventilation grille slots along side face
    for (let i = 0; i < 4; i++) {
      const sx = 17 + i * 6;
      const sy = 69 + i * 1.4;
      fillRoundRect(base, sx, sy, 3, 25, 1, 1);
      setPx(base, sx + 2, sy + 1, 2);
    }

    // Right front lens face (clean shaded white face)
    const frontFace = [[44, 62], [79, 53], [79, 102], [44, 111]];
    fillPoly(base, frontFace, (x, y) => {
      const shade = 0.14 + ((y - 53) / 56) * 0.2;
      if (x === 45) return 2;
      return bayer(x, y) < shade ? 1 : 2;
    });

    // Corner ridge ink separator lines
    for (let y = 62; y <= 111; y++) setPx(base, 44, y, 1);
    for (let x = 12; x <= 44; x++) {
      setPx(base, x, 54 + Math.round(((x - 12) / 32) * 8), 1);
    }
    for (let x = 44; x <= 79; x++) {
      setPx(base, x, 62 - Math.round(((x - 44) / 35) * 9), 1);
    }

    // Protruding lens housing barrel (dark ringed bezel + glowing optic)
    fillOval(base, 65, 79, 13, 18, (x, y, u, v, d) => {
      if (d > 0.88) return 1;
      if (d > 0.65) {
        return v < -0.2 ? 2 : bayer(x, y) < 0.7 ? 1 : 2;
      }
      return 1;
    });
    fillOval(base, 68, 79, 8.5, 12.5, (x, y, u, v, d) => {
      if (d > 0.82) return 2;
      if (u > 0.05 && v < -0.1) return 2;
      return bayer(x, y) < 0.35 ? 1 : 2;
    });

    // Small ground contact shadow ticks
    for (let x = 18; x <= 76; x++) {
      if (bayer(x, 121) < 0.66) setPx(base, x, 121, 1);
    }

    addOutline(base, 2);
  }

  const motes = [
    [0.14, -0.35, 0], [0.28, 0.25, 9], [0.36, -0.62, 18], [0.49, 0.02, 24],
    [0.58, -0.24, 6], [0.64, 0.56, 15], [0.75, -0.45, 29], [0.83, 0.18, 3],
    [0.91, -0.12, 21], [0.42, 0.44, 12], [0.70, 0.08, 31], [0.88, 0.62, 10]
  ];

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const phase = (f / 36) * Math.PI * 2;
    buf.set(base);

    // Wide conical light beam flaring from lens (x=76, y=79) rightward to x=145
    const xStart = 76;
    const xEnd = 144;
    const pulse = 0.88 + 0.12 * Math.sin(phase);
    for (let x = xStart; x <= xEnd; x++) {
      const t = (x - xStart) / (xEnd - xStart);
      const halfH = 11 + t * 44;
      const yMin = Math.round(79 - halfH);
      const yMax = Math.round(79 + halfH);
      for (let y = yMin; y <= yMax; y++) {
        if (y < 14 || y > 142) continue;
        const v = Math.abs(y - 79) / halfH;
        // Delicate airy edge guide dots so cone reads as luminous beam
        const nearEdge = v > 0.96;
        if (nearEdge) {
          if (((x + f) % 6 === 0) || ((x + f) % 6 === 1)) setPx(buf, x, y, 1);
          else if ((x % 2) === 0) setPx(buf, x, y, 2);
          continue;
        }
        // Soft radial light rays drifting slightly inside cone
        const rayWave = 0.5 + 0.5 * Math.sin(v * 14 - phase * 0.5);
        const density = (1 - t * 0.62) * (1 - v * 0.55) * pulse;
        if (bayer(x, y) < density * 0.98 && rayWave > 0.22) {
          setPx(buf, x, y, ((x * 7 + y * 13) % 23 === 0 && t < 0.72) ? 1 : 2);
        }
      }
    }

    // Floating twinkling light motes drifting forward inside the cone
    for (const [bx, by, lag] of motes) {
      const drift = ((bx + (f / 36) * 0.24) % 0.92) + 0.08;
      const px = xStart + drift * (xEnd - xStart - 4);
      const halfH = 10 + drift * 40;
      const py = 79 + by * halfH + Math.sin(phase + lag) * 3;
      const big = ((f + lag) % 18) < 8;
      if (big) {
        fillDisc(buf, px, py, 2.3, 1);
        fillDisc(buf, px, py, 1.3, 2);
      } else {
        setPx(buf, px, py, 1);
        setPx(buf, px - 1, py, 2);
        setPx(buf, px + 1, py, 2);
      }
    }

    // Bright glowing white optic lens core pulse
    fillOval(buf, 70, 79, 5.2 + Math.sin(phase) * 0.5, 8.2 + Math.sin(phase) * 0.6, 2);
    setPx(buf, 69, 77, 1);
    setPx(buf, 70, 77, 1);

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_projector_mini_mono;
},
function(){
const street_bus_sign_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, Math.sqrt(d2) / (r || 1), dx, dy) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRoundRect(arr, x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function buildBase() {
    // Heavy cast-stone pedestal base
    fillOval(base, 78, 132, 31, 11, (x, y, u, v, d) => {
      if (d > 0.86) return 1;
      if (v < -0.45 && u < 0.4) return 2;
      const shade = 0.25 + (v + 1) * 0.28 + (u > 0.2 ? 0.16 : 0);
      return bayer(x, y) < clamp(shade, 0.08, 0.88) ? 1 : 2;
    });
    // Stepped base collar ring
    fillOval(base, 78, 126, 15, 6, (x, y, u, v, d) => (d > 0.78 ? 1 : v < -0.1 ? 2 : bayer(x, y) < 0.5 ? 1 : 2));

    // Straight cylindrical white metal pole
    for (let y = 66; y <= 125; y++) {
      for (let x = 72; x <= 84; x++) {
        if (x === 72 || x === 84) setPx(base, x, y, 1);
        else if (x <= 76) setPx(base, x, y, 2);
        else setPx(base, x, y, bayer(x, y) < (x - 75) * 0.09 ? 1 : 2);
      }
    }

    // Rectangular mid-pole timetable glass case frame
    fillRoundRect(base, 57, 83, 42, 32, 3, (x, y) => {
      if (x === 58 || y === 84) return 2;
      if (x >= 97 || y >= 113) return 1;
      return bayer(x, y) < 0.65 ? 1 : 2;
    });
    // Inner recessed white timetable backing sheet (abstract horizontal bars, zero text)
    fillRoundRect(base, 62, 88, 32, 22, 1, 2);
    // Header color band inside timetable
    fillRoundRect(base, 64, 90, 28, 4, 0, (x, y) => bayer(x, y) < 0.55 ? 1 : 2);
    // Schedule graphic bar lines
    for (let r = 0; r < 3; r++) {
      const ly = 96 + r * 4;
      fillRoundRect(base, 65, ly, 7, 2, 0, 1);
      for (let c = 0; c < 4; c++) {
        setPx(base, 75 + c * 4, ly, 1);
        setPx(base, 76 + c * 4, ly, 1);
        setPx(base, 75 + c * 4, ly + 1, 1);
      }
    }
    // Pole clamping collars above & below timetable
    fillRoundRect(base, 70, 79, 16, 4, 1, 1);
    fillRoundRect(base, 70, 115, 16, 4, 1, 1);

    // Top round mounting finial knob
    fillDisc(base, 78, 16, 3.2, (x, y, rn, dx, dy) => (dx < 0 && dy < 0 ? 2 : 1));

    // Iconic large round bus-stop enamel plate
    const scx = 78, scy = 44;
    fillDisc(base, scx, scy, 28.5, (x, y, rn, dx, dy) => {
      if (rn > 0.9) return 1;
      // Crisp outer white enamel ring border
      if (rn > 0.82) return 2;
      // Middle bright white center horizontal stripe band
      if (Math.abs(dy) <= 8) return 2;
      // Blue upper & lower half-moon fields in engraved halftone
      const shade = 0.52 + (dx > 0 ? 0.1 : -0.05) + (dy > 0 ? 0.08 : -0.08);
      if (y % 4 === 0 && dy < 0) return bayer(x, y) < shade + 0.1 ? 1 : 2;
      return bayer(x, y) < clamp(shade, 0.3, 0.84) ? 1 : 2;
    });

    // Cute miniature pictorial bus silhouette inside top blue band (no text!)
    fillRoundRect(base, 64, 24, 28, 10, 2, 1);
    fillRoundRect(base, 65, 25, 26, 8, 2, 2);
    fillRoundRect(base, 67, 27, 5, 3, 0, 1);
    fillRoundRect(base, 74, 27, 6, 3, 0, 1);
    fillRoundRect(base, 82, 27, 6, 3, 0, 1);
    fillDisc(base, 70, 34, 2.2, 1);
    setPx(base, 70, 34, 2);
    fillDisc(base, 86, 34, 2.2, 1);
    setPx(base, 86, 34, 2);

    // Crisp horizontal decorative rule stripes on white center band (no text!)
    fillRoundRect(base, 59, 41, 38, 2, 0, (x, y) => ((x % 6 === 0) ? 2 : 1));
    fillRoundRect(base, 63, 46, 30, 3, 0, (x, y) => (bayer(x, y) < 0.7 ? 1 : 2));

    // Tiny decorative diamond emblem in lower half-moon field
    for (let i = -3; i <= 3; i++) {
      for (let j = -3; j <= 3; j++) {
        if (Math.abs(i) + Math.abs(j) <= 3) setPx(base, scx + i, 59 + j, 2);
      }
    }
    setPx(base, scx, 59, 1);

    // Ground contact shadow ticks
    for (let x = 50; x <= 106; x++) {
      if (bayer(x, 144) < 0.68) setPx(base, x, 144, 1);
    }

    addOutline(base, 2);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    // Diagonal bright enamel specular band gliding smoothly across round sign
    const sPos = -48 + (f / 48) * 110;
    const scx = 78, scy = 44;
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        if (dx * dx + dy * dy <= 650) {
          const d = Math.abs(dx * 0.8 + dy * 0.6 - sPos);
          if (d < 3.6 && buf[(scy + dy) * S + (scx + dx)] === 1 && Math.abs(dy) > 9 && dy > -18) {
            if (bayer(scx + dx, scy + dy) < 0.75) setPx(buf, scx + dx, scy + dy, 2);
          }
        }
      }
    }

    // Subtle sheen gliding down timetable frame glass
    const tPos = -20 + ((f + 16) % 48) / 48 * 70;
    for (let y = 89; y <= 109; y++) {
      for (let x = 63; x <= 93; x++) {
        const d = Math.abs((x - 63) + (y - 89) * 0.8 - tPos);
        if (d < 1.8 && buf[y * S + x] === 1 && ((x + y) & 1) === 0) {
          setPx(buf, x, y, 2);
        }
      }
    }

    // Crisp sparkle star popping near top-right rim of sign plate
    const sp1 = f % 24;
    if (sp1 < 10) {
      sparkle(buf, 102, 24, Math.round(Math.sin((sp1 / 10) * Math.PI) * 7));
    }
    const sp2 = (f + 14) % 48;
    if (sp2 < 10) {
      sparkle(buf, 54, 82, Math.round(Math.sin((sp2 / 10) * Math.PI) * 5));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_bus_sign_mono;
},
function(){
const street_recycle_bin_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function setPx(arr, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) arr[yi * S + xi] = c;
  }

  function fillDisc(arr, cx, cy, r, fn) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r + 0.25) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = typeof fn === "function" ? fn(x, y, Math.sqrt(d2) / (r || 1), dx, dy) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillOval(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function fillRoundRect(arr, x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setPx(arr, x, y, c);
        }
      }
    }
  }

  function strokeLine(arr, x0, y0, x1, y1, c, r = 0.6) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      fillDisc(arr, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, c);
    }
  }

  function sparkle(arr, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(arr, x + i, y - 1, 1);
      setPx(arr, x + i, y + 1, 1);
      setPx(arr, x - 1, y + i, 1);
      setPx(arr, x + 1, y + i, 1);
    }
    setPx(arr, x - r - 2, y, 1);
    setPx(arr, x + r + 2, y, 1);
    setPx(arr, x, y - r - 2, 1);
    setPx(arr, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(arr, x + i, y, 2);
      setPx(arr, x, y + i, 2);
    }
  }

  function addOutline(arr, thickness = 2) {
    const tmp = new Uint8Array(arr);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (tmp[y * S + x]) continue;
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) arr[y * S + x] = 1;
      }
    }
  }

  function drawSingleBin(arr, x0, isGreen) {
    const cx = x0 + 27;
    // Lower crisp white clean body cabinet
    fillRoundRect(arr, x0 + 2, 66, 50, 56, 4, (x, y) => {
      if (x <= x0 + 5) return 2;
      if (x >= x0 + 49) return bayer(x, y) < 0.35 ? 1 : 2;
      if (y > 115) return bayer(x, y) < 0.25 ? 1 : 2;
      return bayer(x, y) < 0.08 ? 1 : 2;
    });

    // Recessed vertical panel molding crease
    strokeLine(arr, x0 + 7, 73, x0 + 7, 117, 1, 0.45);
    strokeLine(arr, x0 + 46, 73, x0 + 46, 117, 1, 0.45);

    // Rounded domed top hood (differentiated pattern for blue vs green!)
    fillRoundRect(arr, x0, 31, 54, 41, 16, (x, y) => {
      if (y >= 67) return 1;
      if (x <= x0 + 4 && y < 60) return 2;
      if (y <= 34 && x > x0 + 8 && x < x0 + 42) return 2;
      if (isGreen) {
        // Diagonal woodcut hatch representing green hood
        const diag = ((x + y) % 4 === 0);
        return diag || bayer(x, y) < (x > cx ? 0.58 : 0.36) ? 1 : 2;
      }
      // Crisp Bayer halftone representing blue hood
      return bayer(x, y) < (x > cx + 4 ? 0.72 : 0.52) ? 1 : 2;
    });

    // Lower collar band across hood base
    fillRoundRect(arr, x0, 65, 54, 4, 1, (x, y) => (y === 65 ? 2 : 1));

    // Circular throw-in opening with crisp bevel rim
    fillDisc(arr, cx, 50, 12.2, (x, y, rn, dx, dy) => {
      if (rn > 0.85) return (dx + dy < 4) ? 2 : 1;
      if (rn > 0.74) return 2;
      // Deep interior shadow hollow
      return bayer(x, y) < (dy > 2 ? 0.96 : 0.82) ? 1 : 2;
    });

    // Pictogram badge on lower white front (zero text!)
    if (!isGreen) {
      // Bottle silhouette icon
      fillRoundRect(arr, cx - 5, 86, 10, 18, 3, (x, y) => (bayer(x, y) < 0.72 ? 1 : 2));
      fillRoundRect(arr, cx - 2.5, 80, 5, 7, 1, 1);
      fillRoundRect(arr, cx - 3.5, 78, 7, 2, 0, 1);
      fillRoundRect(arr, cx - 4, 92, 8, 5, 0, 2);
    } else {
      // Clean recycling triangular loop ring pictogram
      fillDisc(arr, cx, 94, 9.5, (x, y, rn, dx, dy) => {
        if (rn < 0.62 || rn > 0.92) return 2;
        const a = Math.atan2(dy, dx);
        const mod = ((a + Math.PI) % (Math.PI * 2 / 3));
        return mod < 0.25 ? 2 : (bayer(x, y) < 0.78 ? 1 : 2);
      });
      setPx(arr, cx + 8, 92, 1);
      setPx(arr, cx - 7, 98, 1);
      setPx(arr, cx, 85, 1);
    }
  }

  function buildBase() {
    // Connecting dark frame plinth base supporting both bins
    fillRoundRect(base, 14, 120, 128, 15, 4, (x, y) => {
      if (y === 121 && x > 18 && x < 138) return 2;
      if (y >= 131) return 1;
      return bayer(x, y) < 0.78 ? 1 : 2;
    });
    // Corner rivets along floor plinth
    for (const rx of [22, 78, 134]) {
      fillDisc(base, rx, 127, 1.8, 2);
    }

    drawSingleBin(base, 20, false);
    drawSingleBin(base, 82, true);

    // Subtle ground contact shadow
    for (let x = 22; x <= 134; x++) {
      if (bayer(x, 137) < 0.68) setPx(base, x, 137, 1);
    }

    addOutline(base, 2);
  }

  function drawEcoSprout(arr, swayPx) {
    // Cute curved stem rising between the two bin hoods
    const basePts = [
      [78, 36],
      [78 + swayPx * 0.35, 29],
      [78 + swayPx * 0.75, 23],
      [78 + swayPx, 19]
    ];
    for (let i = 0; i < basePts.length - 1; i++) {
      strokeLine(arr, basePts[i][0], basePts[i][1], basePts[i + 1][0], basePts[i + 1][1], 1, 2.0);
      strokeLine(arr, basePts[i][0], basePts[i][1], basePts[i + 1][0], basePts[i + 1][1], 2, 0.7);
    }
    const tx = 78 + swayPx, ty = 19;
    // Left leaf
    fillOval(arr, tx - 8, ty + 2, 8.5, 4.5, (x, y, u, v, d) => {
      if (d > 0.78) return 1;
      if (Math.abs(v) < 0.16) return 1;
      return bayer(x, y) < (v > 0 ? 0.35 : 0.12) ? 1 : 2;
    });
    // Right leaf
    fillOval(arr, tx + 9, ty - 1, 9, 4.8, (x, y, u, v, d) => {
      if (d > 0.78) return 1;
      if (Math.abs(v) < 0.16) return 1;
      return bayer(x, y) < (v > 0 ? 0.38 : 0.1) ? 1 : 2;
    });
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Gentle swaying eco-leaf sprout between the bins
    const sway = Math.sin(phase) * 5.0;
    drawEcoSprout(buf, sway);

    // Crisp rim sparkle glinting around both throw-in holes
    const sp1 = f % 24;
    if (sp1 < 10) {
      sparkle(buf, 39, 40, Math.round(Math.sin((sp1 / 10) * Math.PI) * 5.5));
    }
    const sp2 = (f + 12) % 24;
    if (sp2 < 10) {
      sparkle(buf, 118, 41, Math.round(Math.sin((sp2 / 10) * Math.PI) * 5.5));
    }

    // Tiny floating sparkle dot drifting up gently near leaves
    const ly = 14 + Math.round(Math.sin(phase * 2) * 2);
    if (f % 48 < 34) {
      fillDisc(buf, 62 + Math.round(Math.cos(phase) * 2), ly, 1.8, 1);
      setPx(buf, 62 + Math.round(Math.cos(phase) * 2), ly, 2);
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_recycle_bin_mono;
}
]);
