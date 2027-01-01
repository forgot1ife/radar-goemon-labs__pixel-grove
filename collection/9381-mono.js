window.pixelBatch("9381-mono",[
function(){
const play_hanafuda_card_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N); // 0=empty, 1=ink, 2=paper
  const temp = new Uint8Array(N);
  const face = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Card native upright buffer (84 x 116 px — rich native 1-bit resolution)
  const CW = 84;
  const CH = 116;
  const card = new Uint8Array(CW * CH);

  function cpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < CW && yi >= 0 && yi < CH) card[yi * CW + xi] = v;
  }
  function cline(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps;
      const y = y0 + (y1 - y0) * i / steps;
      if (w <= 1) {
        cpx(x, y, v);
      } else {
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r + 0.35) cpx(x + dx, y + dy, v);
          }
        }
      }
    }
  }
  function cdisc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) {
          cpx(x, y, fn(x, y, dx / r, dy / r));
        }
      }
    }
  }
  function cpoly(pts, fn) {
    let minY = CH, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(0, Math.floor(minY)); y <= Math.min(CH - 1, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1] - 0.01;
        const xj = pts[j][0], yj = pts[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) {
          xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k]));
        const xb = Math.min(CW - 1, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          cpx(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function pineFan(cx, cy, r, a0, a1, spikes) {
    // Dark ink under-fan backing so needles stand out crisply
    for (let i = 0; i < spikes; i++) {
      const a = a0 + (a1 - a0) * (i / Math.max(1, spikes - 1));
      const len = r + ((i % 2) ? 1.5 : -0.8);
      cline(cx, cy + 2, cx + Math.cos(a) * len, cy + 2 + Math.sin(a) * len, 1, 2.2);
    }
    // Crisp radiating pine needle strokes (black ink stems + crisp white upper highlights)
    for (let i = 0; i < spikes; i++) {
      const a = a0 + (a1 - a0) * (i / Math.max(1, spikes - 1));
      const len = r + ((i % 2) ? 2.2 : -0.4);
      const ex = cx + Math.cos(a) * len;
      const ey = cy + Math.sin(a) * len;
      cline(cx, cy, ex, ey, 1, 1.4);
      const up = Math.sin(a) < -0.18;
      if (up && i % 2 === 0) {
        const nx = -Math.sin(a) * 1.1;
        const ny = Math.cos(a) * 1.1;
        cline(cx + nx + Math.cos(a) * 3, cy + ny + Math.sin(a) * 3,
              ex + nx * 0.6 - Math.cos(a) * 1.5, ey + ny * 0.6 - Math.sin(a) * 1.5, 2, 1);
      }
    }
    // Subtle dark hub knot
    cdisc(cx, cy + 1, 2.2, () => 1);
  }

  function drawCrane() {
    // Graceful soaring red-crowned crane (Matsu ni Tsuru) facing left toward the sun
    const backWing = [
      [42, 46], [35, 36], [33, 27], [40, 29], [48, 36], [53, 45]
    ];
    const farWing = [
      [51, 44], [58, 31], [65, 22], [70, 24], [69, 34], [63, 46], [56, 51]
    ];
    const body = [
      [35, 48], [41, 44], [52, 44], [62, 47], [68, 53], [65, 58], [56, 57], [44, 54], [36, 52]
    ];
    const neckHead = [
      [25, 47], [30, 44], [37, 45], [39, 50], [34, 52], [27, 51], [24, 49]
    ];

    // Black ink silhouette halo pass for maximum readability over sky & sun halo
    const drawShapeHalo = (pts, col) => {
      cpoly(pts, col);
    };
    const expandPoly = (pts, dx, dy) => pts.map(p => [p[0] + dx, p[1] + dy]);
    const offsets = [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]];

    for (const [ox, oy] of offsets) {
      drawShapeHalo(expandPoly(backWing, ox, oy), 1);
      drawShapeHalo(expandPoly(farWing, ox, oy), 1);
      drawShapeHalo(expandPoly(body, ox, oy), 1);
      drawShapeHalo(expandPoly(neckHead, ox, oy), 1);
    }

    // Trailing black legs
    cline(62, 54, 74, 61, 1, 2);
    cline(60, 56, 72, 64, 1, 2);

    // Inner white plumage with woodcut dark primary wingtips & feather hatching
    cpoly(backWing, (x, y) => {
      if (y < 33 && x < 39) return 1;
      if ((x - y) % 5 === 0 && x < 42 && y > 35) return 1;
      return 2;
    });
    cpoly(farWing, (x, y) => {
      if (x > 64 && y < 38) return 1;
      if (y > 41 && x > 59 && bayer(x, y) < 0.45) return 1;
      return 2;
    });
    // Feather line separations on sweeping wing
    cline(59, 30, 64, 38, 1, 1);
    cline(55, 34, 61, 43, 1, 1);
    cline(51, 39, 57, 47, 1, 1);
    cline(37, 32, 42, 40, 1, 1);

    // Body white plumage with gentle belly shadow dithering
    cpoly(body, (x, y) => {
      if (x > 61 && y > 49) return 1; // iconic black tail feathers
      if (y > 53 && bayer(x, y) < 0.35) return 1;
      return 2;
    });
    // Subtle neck & head details (white face, iconic dark throat band, crisp red crown dot rendered as stippled ink oval)
    cpoly(neckHead, (x, y) => {
      if (x >= 29 && x <= 34 && y >= 49) return 1;
      return 2;
    });
    // Red crown dot on head top
    cdisc(28, 46, 2.0, (x, y) => ((x + y) & 1) ? 1 : 2);
    cpx(28, 45, 1); cpx(29, 45, 1);
    // Crisp eye & pointed beak
    cpx(27, 48, 1);
    cline(24, 48, 19, 49, 1, 1.5);
    cline(24, 49, 20, 49, 2, 1);
    // Feather curve along breast
    cline(41, 49, 52, 52, 1, 1);
  }

  const baseCard = new Uint8Array(CW * CH);
  const fgMask = new Uint8Array(CW * CH);
  const sunPixels = [];

  function initStaticLayers() {
    // 1. Thick outer folded black card frame & cream washi sky
    card.fill(0);
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const corner = (x < 2 || x >= CW - 2) && (y < 2 || y >= CH - 2) &&
          ((x === 0 || x === CW - 1) || (y === 0 || y === CH - 1));
        if (corner) { card[y * CW + x] = 0; continue; }

        const border = x < 7 || x >= CW - 7 || y < 7 || y >= CH - 7;
        if (border) {
          let v = 1;
          if ((y === 2 && x >= 3 && x < CW - 4) || (x === 2 && y >= 3 && y < CH - 4)) v = 2;
          else if ((y === 6 && x >= 6 && x < CW - 6) || (x === 6 && y >= 6 && y < CH - 6)) v = 2;
          else if ((y === CH - 7 && x >= 6 && x < CW - 6) || (x === CW - 7 && y >= 6 && y < CH - 6)) v = 2;
          else if ((x < 5 && y > 4 && y < CH - 5) && ((x + y) % 5 === 0) && bayer(x, y) < 0.35) v = 2;
          card[y * CW + x] = v;
        } else {
          const grad = (y / CH) * 0.5 + (x / CW) * 0.3;
          let v = 2;
          if (grad > 0.58 && bayer(x, y) < 0.08) v = 1;
          if (hash2(x >> 1, y) > 0.96 && y < 64 && x > 38) v = 1;
          card[y * CW + x] = v;
        }
      }
    }
    baseCard.set(card);

    // 2. Foreground layers (hills, pine trunk & needles, re-stamped border, crane)
    card.fill(0);
    for (let y = 84; y < CH - 7; y++) {
      for (let x = 7; x < CW - 7; x++) {
        const crest = 93 - Math.round(6.5 * Math.sin((x - 6) * 0.065) + 4.5 * Math.cos((x - 24) * 0.09));
        if (y >= crest) {
          const dy = y - crest;
          if (dy <= 1) card[y * CW + x] = 1;
          else if (dy <= 3 && ((x + y) % 3 !== 0)) card[y * CW + x] = 2;
          else card[y * CW + x] = ((x - y * 2) % 4 === 0 || bayer(x, y) < 0.72) ? 1 : 2;
        }
      }
    }

    cline(12, 106, 20, 87, 1, 9);
    cline(19, 90, 34, 76, 1, 7);
    cline(33, 77, 56, 70, 1, 5);
    cline(55, 70, 72, 65, 1, 3.5);
    cline(20, 92, 42, 89, 1, 6);
    cline(41, 89, 64, 84, 1, 4.5);
    cline(13, 102, 20, 87, 2, 2.2);
    cline(21, 87, 34, 75, 2, 2);
    cline(35, 75, 55, 69, 2, 1.5);
    cline(23, 91, 39, 88, 2, 1.4);
    cdisc(28, 84, 2.2, () => 2);
    cpx(28, 84, 1);

    pineFan(18, 79, 16, Math.PI * 0.96, Math.PI * 2.02, 17);
    pineFan(36, 70, 18, Math.PI * 0.95, Math.PI * 2.05, 19);
    pineFan(59, 67, 15.5, Math.PI * 0.94, Math.PI * 2.05, 17);
    pineFan(32, 91, 16, Math.PI * 1.0, Math.PI * 2.0, 16);
    pineFan(55, 86, 17, Math.PI * 0.98, Math.PI * 2.0, 17);
    pineFan(71, 79, 13, Math.PI * 1.02, Math.PI * 1.72, 12);
    pineFan(15, 95, 12, Math.PI * 1.25, Math.PI * 2.02, 11);

    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const corner = (x < 2 || x >= CW - 2) && (y < 2 || y >= CH - 2) &&
          ((x === 0 || x === CW - 1) || (y === 0 || y === CH - 1));
        if (corner) { fgMask[y * CW + x] = 1; card[y * CW + x] = 0; continue; }
        if (x < 7 || x >= CW - 7 || y < 7 || y >= CH - 7) {
          let v = 1;
          if ((y === 2 && x >= 3 && x < CW - 4) || (x === 2 && y >= 3 && y < CH - 4)) v = 2;
          else if ((y === 6 && x >= 6 && x < CW - 6) || (x === 6 && y >= 6 && y < CH - 6)) v = 2;
          else if ((y === CH - 7 && x >= 6 && x < CW - 6) || (x === CW - 7 && y >= 6 && y < CH - 6)) v = 2;
          card[y * CW + x] = v;
        }
      }
    }

    drawCrane();

    for (let i = 0; i < CW * CH; i++) {
      if (card[i]) {
        fgMask[i] = 1;
        baseCard[i] = card[i];
      }
    }

    // 3. Precompute visible sun & pulsing halo pixels (only those behind foreground)
    const sunX = 29, sunY = 31;
    for (let y = 7; y < 62; y++) {
      for (let x = 7; x < 60; x++) {
        const idx = y * CW + x;
        if (fgMask[idx]) continue;
        const dx = x - sunX, dy = y - sunY;
        const d2 = dx * dx + dy * dy;
        const d = Math.sqrt(d2);
        if (d < 30.2) {
          sunPixels.push({
            idx, dx, dy, d2, d,
            ang16: Math.atan2(dy, dx) * 16,
            bv: bayer(x, y)
          });
        }
      }
    }
  }
  initStaticLayers();

  function buildCard(pulseVal, shinePos) {
    card.set(baseCard);

    const haloR = 25 + pulseVal * 5;
    const haloSpan = haloR - 16.5;
    const sunR = 16.5 + pulseVal * 0.8;
    const sunR2 = sunR * sunR;
    const phOff = pulseVal * 0.5;
    const pDark = 0.72 - pulseVal * 0.08;

    for (let i = 0; i < sunPixels.length; i++) {
      const p = sunPixels[i];
      if (p.d >= 16.5 && p.d < haloR) {
        const ray = Math.sin(p.ang16 + phOff);
        const t = (p.d - 16.5) / haloSpan;
        if (ray > 0.35 && t < 0.78 && p.bv < (0.48 - t * 0.45)) {
          card[p.idx] = 1;
        }
      }
      if (p.d2 <= sunR2) {
        const d = p.d / sunR;
        if (d > 0.91) { card[p.idx] = 1; continue; }
        const nx = p.dx / sunR, ny = p.dy / sunR;
        const lit = -0.45 * nx - 0.55 * ny + 0.65 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let dark = pDark - lit * 0.55;
        if (d > 0.74 && lit < 0.35) dark += 0.16;
        let v = p.bv < dark ? 1 : 2;
        if (Math.hypot(nx + 0.38, ny + 0.38) < 0.30 && d < 0.75) v = 2;
        card[p.idx] = v;
      }
    }

    // Diagonal glossy sheen band (scan only affected x range per row)
    if (shinePos > -30 && shinePos < 160) {
      for (let y = 7; y < CH - 7; y++) {
        const xc = shinePos - y * 0.6;
        const xa = Math.max(7, Math.floor(xc - 4.5));
        const xb = Math.min(CW - 8, Math.ceil(xc + 4.5));
        const row = y * CW;
        for (let x = xa; x <= xb; x++) {
          const d = Math.abs(x - xc);
          if (d < 2.3 && card[row + x] === 1 && bayer(x, y) < 0.72) {
            card[row + x] = 2;
          }
        }
      }
    }
  }

  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    const put = (x, y, v) => {
      if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) grid[y * S + x] = v;
    };
    for (let i = -r - 2; i <= r + 2; i++) {
      put(cx + i, cy - 1, 1); put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1); put(cx + 1, cy + i, 1);
    }
    put(cx - r - 2, cy, 1); put(cx + r + 2, cy, 1);
    put(cx, cy - r - 2, 1); put(cx, cy + r + 2, 1);
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        if (Math.abs(i) + Math.abs(j) <= 3) put(cx + i, cy + j, 1);
      }
    }
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, 2); put(cx, cy + i, 2);
    }
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        if (Math.abs(i) + Math.abs(j) <= 1) put(cx + i, cy + j, 2);
      }
    }
  }

  function blitCard(t) {
    grid.fill(0);
    temp.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const angle = Math.sin(ph) * 0.085 - 0.035;
    const bobY = Math.round(Math.sin(ph * 2) * 2.5);
    const pulseVal = 0.5 + 0.5 * Math.sin(ph * 2);
    const shinePos = ((t / FRAMES) * 195) - 35;

    buildCard(pulseVal, shinePos);

    const cx = 75.0;
    const cy = 78.0 + bobY;
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const hw = Math.ceil((CW * Math.abs(ca) + CH * Math.abs(sa)) * 0.5) + 2;
    const hh = Math.ceil((CW * Math.abs(sa) + CH * Math.abs(ca)) * 0.5) + 2;
    const fx0 = Math.max(6, Math.floor(cx - hw));
    const fx1 = Math.min(S - 7, Math.ceil(cx + hw));
    const fy0 = Math.max(6, Math.floor(cy - hh));
    const fy1 = Math.min(S - 7, Math.ceil(cy + hh));
    const tx0 = Math.max(4, fx0 - 2);
    const tx1 = Math.min(S - 5, fx1 + 10);
    const ty0 = Math.max(4, fy0 - 2);
    const ty1 = Math.min(S - 5, fy1 + 8);
    const hCW = CW * 0.5 + 0.5;
    const hCH = CH * 0.5 + 0.5;

    // Single inverse-rotation pass over bounding box
    for (let y = fy0; y <= fy1; y++) {
      const dy = y - cy;
      let uf = (fx0 - cx) * ca + dy * sa + hCW;
      let vf = -(fx0 - cx) * sa + dy * ca + hCH;
      const row = y * S;
      for (let x = fx0; x <= fx1; x++) {
        if (uf >= 0 && uf < CW && vf >= 0 && vf < CH) {
          const val = card[(vf | 0) * CW + (uf | 0)];
          if (val) {
            const idx = row + x;
            face[idx] = val;
            temp[idx] = val;
          }
        }
        uf += ca;
        vf -= sa;
      }
    }

    // Cardboard layers from front to back: (+2,+2), (+5,+4), (+8,+6)
    const maxX2 = S - 8, maxY2 = S - 8;
    for (let y = fy0; y <= fy1 && y < maxY2; y++) {
      const row = y * S, drow = (y + 2) * S;
      for (let x = fx0; x <= fx1 && x < maxX2; x++) {
        if (face[row + x] && !temp[drow + x + 2]) temp[drow + x + 2] = 1;
      }
    }
    const maxX5 = S - 11, maxY4 = S - 10;
    const shadeY = cy + 28;
    for (let y = fy0; y <= fy1 && y < maxY4; y++) {
      const ty = y + 4;
      const shaded = ty > shadeY;
      const row = y * S, drow = ty * S;
      for (let x = fx0; x <= fx1 && x < maxX5; x++) {
        if (face[row + x]) {
          const tx = x + 5;
          const tidx = drow + tx;
          if (!temp[tidx]) temp[tidx] = (shaded && (tx + ty) % 3 === 0) ? 1 : 2;
        }
      }
    }
    const maxX8 = S - 14, maxY6 = S - 12;
    for (let y = fy0; y <= fy1 && y < maxY6; y++) {
      const row = y * S, drow = (y + 6) * S;
      for (let x = fx0; x <= fx1 && x < maxX8; x++) {
        if (face[row + x] && !temp[drow + x + 8]) temp[drow + x + 8] = 1;
      }
    }

    // Crisp 2px outer black ink outline within dirty bounding box
    for (let y = ty0; y <= ty1; y++) {
      const row = y * S;
      for (let x = tx0; x <= tx1; x++) {
        const idx = row + x;
        if (temp[idx]) { grid[idx] = temp[idx]; continue; }
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S] ||
            temp[idx - 2] || temp[idx + 2] || temp[idx - 2 * S] || temp[idx + 2 * S]) {
          grid[idx] = 1;
        }
      }
    }

    for (let y = fy0; y <= ty1; y++) {
      const row = y * S;
      temp.fill(0, row + tx0, row + tx1 + 1);
      if (y <= fy1) face.fill(0, row + fx0, row + fx1 + 1);
    }

    // Twinkling warm sparkles around the sun corner & right edge
    const r1 = [0, 3, 5, 7, 5, 3, 0, 0][Math.floor(((t + 4) % FRAMES) / 6)];
    const r2 = [0, 0, 2, 4, 6, 4, 2, 0][Math.floor(((t + 26) % FRAMES) / 6)];
    if (r1) star(27, 29 + bobY, r1);
    if (r2) star(128, 42 - bobY, r2);
  }

  return function(frame = 0) {
    blitCard(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_hanafuda_card_mono;
},
function(){
const play_karuta_cards_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const temp = new Uint8Array(N);
  const face = new Uint8Array(N);
  const edgePts = new Int32Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  // Native 74 x 102 px karuta cards (zero text!)
  const CW = 74;
  const CH = 102;
  const peachCard = new Uint8Array(CW * CH);
  const birdCard = new Uint8Array(CW * CH);

  function pset(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < CW && yi >= 0 && yi < CH) buf[yi * CW + xi] = v;
  }
  function ellTo(buf, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pset(buf, x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function lineTo(buf, x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps;
      const y = y0 + (y1 - y0) * i / steps;
      if (w <= 1) pset(buf, x, y, v);
      else {
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r + 0.35) pset(buf, x + dx, y + dy, v);
          }
        }
      }
    }
  }

  function buildFrame(buf) {
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const corner = (x < 2 || x >= CW - 2) && (y < 2 || y >= CH - 2) &&
          ((x === 0 || x === CW - 1) || (y === 0 || y === CH - 1));
        if (corner) { buf[y * CW + x] = 0; continue; }

        const border = x < 7 || x >= CW - 7 || y < 7 || y >= CH - 7;
        if (border) {
          // Classic green karuta border translated into diagonal hatched dark 1-bit frame + white bevel
          if (x === 0 || y === 0 || x === CW - 1 || y === CH - 1) buf[y * CW + x] = 1;
          else if ((y === 2 && x >= 2 && x < CW - 3) || (x === 2 && y >= 2 && y < CH - 3)) buf[y * CW + x] = 2;
          else if (x === 6 || y === 6 || x === CW - 7 || y === CH - 7) buf[y * CW + x] = 1;
          else {
            const band = ((x + y) % 3 === 0) ? 2 : 1;
            const cornerMiter = (x < 6 && y < 6) || (x >= CW - 6 && y < 6) ||
                                (x < 6 && y >= CH - 6) || (x >= CW - 6 && y >= CH - 6);
            buf[y * CW + x] = cornerMiter ? ((x + y) % 2 ? 1 : 2) : band;
          }
        } else {
          // Crisp white washi card face with inner hairline ornamental rectangle
          let v = 2;
          const onHairline = ((x === 11 || x === CW - 12) && y >= 11 && y <= CH - 12) ||
                             ((y === 11 || y === CH - 12) && x >= 11 && x <= CW - 12);
          if (onHairline) v = ((x + y) % 2 === 0) ? 1 : 2;
          // Soft edge shadow inside border
          if ((x === 7 || y === 7) && bayer(x, y) < 0.55) v = 1;
          buf[y * CW + x] = v;
        }
      }
    }
  }

  function buildPeachCard() {
    buildFrame(peachCard);
    // Decorative cloud ink bars (NO text!)
    lineTo(peachCard, 16, 21, 35, 21, 1, 2);
    lineTo(peachCard, 18, 25, 29, 25, 1, 1);
    lineTo(peachCard, 41, 81, 56, 81, 1, 2);

    // Twin veined peach leaves behind
    ellTo(peachCard, 27, 36, 11, 5.5, (x, y, u, v) => {
      if (Math.hypot(u, v) > 0.82) return 1;
      return v < -0.15 ? (bayer(x, y) < 0.25 ? 1 : 2) : (bayer(x, y) < 0.65 ? 1 : 2);
    });
    ellTo(peachCard, 47, 34, 11.5, 5.8, (x, y, u, v) => {
      if (Math.hypot(u, v) > 0.82) return 1;
      return v < -0.15 ? (bayer(x, y) < 0.25 ? 1 : 2) : (bayer(x, y) < 0.62 ? 1 : 2);
    });
    lineTo(peachCard, 17, 36, 35, 36, 1, 1.5);
    lineTo(peachCard, 39, 34, 57, 34, 1, 1.5);

    // Stem
    lineTo(peachCard, 37, 29, 37, 39, 1, 3);
    lineTo(peachCard, 36, 30, 36, 37, 2, 1);

    // Plump peach body with crisp ink rim & Bayer spherical shading
    ellTo(peachCard, 37, 53, 18, 16.5, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.89) return 1;
      const lit = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      // Glossy top-left oval highlight
      if (Math.hypot(u + 0.36, v + 0.34) < 0.22) return 2;
      return bayer(x, y) < (0.68 - lit * 0.68) ? 1 : 2;
    });
    // Tapered cute peach peak at top
    lineTo(peachCard, 32, 38, 37, 34, 1, 2);
    lineTo(peachCard, 42, 38, 37, 34, 1, 2);
    ellTo(peachCard, 37, 39, 4.5, 3, (x, y, u, v) => v < 0 ? 2 : 1);
    // Iconic central cleft crease
    lineTo(peachCard, 35, 43, 33, 55, 1, 2);
    lineTo(peachCard, 33, 55, 37, 65, 1, 2);
    lineTo(peachCard, 36, 44, 34, 54, 2, 1.2);
  }

  function buildBirdCard() {
    buildFrame(birdCard);
    // Decorative sky bar lines (no text)
    lineTo(birdCard, 16, 22, 37, 22, 1, 1.5);
    lineTo(birdCard, 41, 22, 54, 22, 1, 2.2);

    // Sweeping plum branch twig diagonally across bottom
    lineTo(birdCard, 14, 75, 39, 67, 1, 4.2);
    lineTo(birdCard, 39, 67, 60, 56, 1, 3.8);
    lineTo(birdCard, 15, 74, 38, 66, 2, 1);
    lineTo(birdCard, 40, 66, 58, 55, 2, 1);

    // Cute 5-petal plum blossom + bud
    const bCx = 50, bCy = 55;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      ellTo(birdCard, bCx + Math.cos(a) * 4.8, bCy + Math.sin(a) * 4.8, 3.2, 3.2, 1);
    }
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      ellTo(birdCard, bCx + Math.cos(a) * 4.8, bCy + Math.sin(a) * 4.8, 2.2, 2.2, 2);
    }
    ellTo(birdCard, bCx, bCy, 2.0, 2.0, 1);
    pset(birdCard, bCx, bCy, 2);
    // Tiny bud
    ellTo(birdCard, 21, 65, 3.0, 3.0, 1);
    ellTo(birdCard, 21, 65, 1.8, 1.8, 2);

    // Chubby bush warbler (uguisu) perched facing right
    // Tail sweeping down-left
    lineTo(birdCard, 16, 56, 30, 50, 1, 5.5);
    lineTo(birdCard, 18, 54, 29, 49, 2, 1.5);
    // Little gripping feet
    lineTo(birdCard, 32, 61, 32, 68, 1, 2);
    lineTo(birdCard, 39, 59, 39, 65, 1, 2);

    // Body black outline + plump belly/shaded back
    ellTo(birdCard, 34, 51, 13.5, 11.5, 1);
    ellTo(birdCard, 41, 39, 10.5, 9.5, 1);
    // Inner belly/body shading
    ellTo(birdCard, 34, 51, 11.8, 9.8, (x, y, u, v) => {
      if (v > 0.15 && u > -0.35) return 2; // bright cream breast
      const lit = -0.35 * u - 0.65 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return bayer(x, y) < (0.72 - lit * 0.65) ? 1 : 2;
    });
    // Head shading
    ellTo(birdCard, 41, 39, 8.8, 7.8, (x, y, u, v) => {
      if (u > 0.1 && v > -0.15) return 2;
      const lit = -0.35 * u - 0.65 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return bayer(x, y) < (0.70 - lit * 0.65) ? 1 : 2;
    });
    // Wing feather curve
    ellTo(birdCard, 31, 52, 7.2, 4.2, (x, y, u, v) => {
      if (v > 0.55) return 1;
      if ((x + y * 2) % 4 === 0 && v > -0.1) return 1;
      return bayer(x, y) < 0.42 ? 1 : 2;
    });
    lineTo(birdCard, 25, 51, 37, 51, 1, 1);
    // Eye with bright glint & cute pointed beak
    ellTo(birdCard, 44, 37, 2.2, 2.2, 1);
    pset(birdCard, 43, 36, 2);
    // Little blush stipple
    pset(birdCard, 41, 42, 1); pset(birdCard, 43, 42, 1);
    // Pointed beak
    lineTo(birdCard, 49, 37, 55, 39, 1, 3.2);
    lineTo(birdCard, 50, 38, 54, 39, 2, 1);
    // Tiny musical twinkle diamond near beak
    lineTo(birdCard, 56, 30, 60, 30, 1, 1);
    lineTo(birdCard, 58, 28, 58, 32, 1, 1);
  }

  buildPeachCard();
  buildBirdCard();

  function blitCard(buf, cx, cy, angle, depth, castShadow) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const hw = Math.ceil((CW * Math.abs(ca) + CH * Math.abs(sa)) * 0.5) + 2;
    const hh = Math.ceil((CW * Math.abs(sa) + CH * Math.abs(ca)) * 0.5) + 2;
    const fx0 = Math.max(6, Math.floor(cx - hw));
    const fx1 = Math.min(S - 7, Math.ceil(cx + hw));
    const fy0 = Math.max(6, Math.floor(cy - hh));
    const fy1 = Math.min(S - 7, Math.ceil(cy + hh));
    const tx0 = Math.max(4, fx0 - 2);
    const tx1 = Math.min(S - 5, fx1 + depth + 2);
    const ty0 = Math.max(4, fy0 - 2);
    const ty1 = Math.min(S - 5, fy1 + depth + 2);
    const hCW = CW * 0.5 + 0.5;
    const hCH = CH * 0.5 + 0.5;
    const shOx = castShadow ? castShadow.ox : 0;
    const shOy = castShadow ? castShadow.oy : 0;
    const hasSh = !!castShadow;

    // Single inverse-rotation pass over card bounding box
    for (let y = fy0; y <= fy1; y++) {
      const dy = y - cy;
      let uf = (fx0 - cx) * ca + dy * sa + hCW;
      let vf = -(fx0 - cx) * sa + dy * ca + hCH;
      const row = y * S;
      for (let x = fx0; x <= fx1; x++) {
        if (uf >= 0 && uf < CW && vf >= 0 && vf < CH) {
          const val = buf[(vf | 0) * CW + (uf | 0)];
          if (val) {
            const idx = row + x;
            face[idx] = val;
            temp[idx] = val;
            if (hasSh) {
              const sx = x + shOx, sy = y + shOy;
              if (sx >= 6 && sx < S - 6 && sy >= 6 && sy < S - 6) {
                const sIdx = sy * S + sx;
                if (grid[sIdx] === 2 && ((BM[((sy & 3) << 2) | (sx & 3)] + 0.5) / 16) < 0.48) {
                  grid[sIdx] = 1;
                }
              }
            }
          }
        }
        uf += ca;
        vf -= sa;
      }
    }

    // Collect right-bottom edge pixels for exact cardboard edge extrusion
    let ec = 0;
    for (let y = fy0; y <= fy1; y++) {
      const row = y * S;
      for (let x = fx0; x <= fx1; x++) {
        const idx = row + x;
        if (face[idx] && !face[idx + S + 1]) edgePts[ec++] = idx;
      }
    }
    for (let d = 1; d <= depth; d++) {
      const isBack = d === depth;
      const maxX = S - 6 - d;
      const maxY = S - 6 - d;
      for (let k = 0; k < ec; k++) {
        const idx = edgePts[k];
        const y = (idx / S) | 0;
        const x = idx - y * S;
        if (x < maxX && y < maxY) {
          const tx = x + d, ty = y + d;
          const tidx = ty * S + tx;
          if (!temp[tidx]) temp[tidx] = isBack ? 1 : ((tx + ty) % 3 === 0 ? 1 : 2);
        }
      }
    }

    // Crisp 2px outer black ink outline within dirty bounding box
    for (let y = ty0; y <= ty1; y++) {
      const row = y * S;
      for (let x = tx0; x <= tx1; x++) {
        const idx = row + x;
        if (temp[idx]) { grid[idx] = temp[idx]; continue; }
        if (temp[idx - 1] || temp[idx + 1] || temp[idx - S] || temp[idx + S] ||
            temp[idx - 2] || temp[idx + 2] || temp[idx - 2 * S] || temp[idx + 2 * S]) {
          grid[idx] = 1;
        }
      }
    }

    // Clear only dirty rows of temp & face
    for (let y = fy0; y <= ty1; y++) {
      const row = y * S;
      temp.fill(0, row + tx0, row + tx1 + 1);
      if (y <= fy1) face.fill(0, row + fx0, row + fx1 + 1);
    }
  }

  function haloLine(x0, y0, x1, y1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const put = (x, y, v) => {
      x = Math.round(x); y = Math.round(y);
      if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) grid[y * S + x] = v;
    };
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) put(x + dx, y + dy, 1);
      }
    }
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
      put(x, y, 2); put(x + 1, y, 2); put(x, y + 1, 2);
    }
  }

  function drawStar(cx, cy, r) {
    const put = (x, y, v) => {
      x = Math.round(x); y = Math.round(y);
      if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) grid[y * S + x] = v;
    };
    for (let i = -r - 2; i <= r + 2; i++) {
      put(cx + i, cy - 1, 1); put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1); put(cx + 1, cy + i, 1);
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      if (Math.abs(i) + Math.abs(j) <= 2) put(cx + i, cy + j, 1);
    }
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, 2); put(cx, cy + i, 2);
    }
  }

  function render(t) {
    grid.fill(0);

    // Back peach card rests left-up with gentle wiggle
    const backTilt = -0.15 + Math.sin((t / FRAMES) * Math.PI * 2) * 0.018;
    blitCard(peachCard, 59, 69, backTilt, 5, null);

    // Foreground songbird card pops briskly upward & bounces back down!
    let hop = 0, tiltAdd = 0, pop = 0;
    if (t >= 8 && t < 24) {
      const u = (t - 8) / 16;
      if (u < 0.16) {
        hop = (u / 0.16) * 3;
        tiltAdd = -0.04;
      } else if (u < 0.52) {
        const s = (u - 0.16) / 0.36;
        hop = 3 - Math.sin(s * Math.PI * 0.5) * 14;
        tiltAdd = 0.09 * Math.sin(s * Math.PI);
        pop = s > 0.14 && s < 0.88 ? 1 : 0;
      } else {
        const s = (u - 0.52) / 0.48;
        hop = -11 + s * 11 - Math.sin(s * Math.PI * 2) * 2.5 * (1 - s);
        tiltAdd = 0.03 * (1 - s);
      }
    } else if (t >= 30 && t < 40) {
      const u = (t - 30) / 10;
      hop = -Math.sin(u * Math.PI) * 5;
      tiltAdd = Math.sin(u * Math.PI) * 0.03;
    }

    const shOff = Math.max(2, Math.round(7 - hop * 0.38));
    blitCard(birdCard, 93, 81 + hop, 0.13 + tiltAdd, 5, { ox: shOff, oy: shOff + 4 });

    if (pop) {
      haloLine(125, 29, 134, 21);
      haloLine(130, 41, 140, 38);
      haloLine(112, 23, 115, 14);
      drawStar(72, 27, 5);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_karuta_cards_mono;
},
function(){
const play_claw_machine_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v, d2) : fn);
      }
    }
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        lpx(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          const lit = (-0.52 * ex - 0.72 * ey) / Math.max(0.5, r);
          lpx(x, y, fn(x, y, lit, t));
        }
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }

  function metalTone(x, y, lit, darkRear) {
    if (darkRear) {
      return ((x + y) % 3 === 0 && lit > 0.25) ? 2 : 1;
    }
    if (lit > 0.42) return 2;
    if (lit < -0.36) return 1;
    return bayer(x, y) < (0.48 - lit * 0.55) ? 1 : 2;
  }

  function drawProng(ox, oy, side, spread) {
    const ex = ox + side * (28 + spread * 12);
    const ey = oy + 22 - spread * 5;
    const kx = ox + side * (35 + spread * 9);
    const ky = oy + 46;
    const tx = ox + side * (17 + spread * 9);
    const ty = oy + 62;

    capsule(ox, oy, ex, ey, 5.2, (x, y, lit) => metalTone(x, y, lit, false));
    capsule(ex, ey, kx, ky, 4.9, (x, y, lit) => metalTone(x, y, lit, false));
    capsule(kx, ky, tx, ty, 4.5, (x, y, lit) => metalTone(x, y, lit, false));

    // Mechanical elbow bolts
    ell(ex, ey, 4.8, 4.8, (x, y, u, v, d2) => d2 > 0.6 ? 1 : (v < -0.2 && u < 0.1 ? 2 : 1));
    lpx(ex - 1, ey - 1, 2); lpx(ex, ey - 1, 2);
    ell(kx, ky, 4.3, 4.3, (x, y, u, v, d2) => d2 > 0.6 ? 1 : (v < -0.2 && u < 0.1 ? 2 : 1));
    lpx(kx - 1, ky - 1, 2);

    // Cross-hatched dark rubber grip pad hugging capsule
    ell(tx, ty, 5.4, 4.2, (x, y, u, v) => {
      if (v < -0.45 && (x + y) % 2 === 0) return 2;
      return 1;
    });
  }

  function drawCapsule(cx, cy, sqX, sqY, glintShift) {
    const rx = 26 * sqX;
    const ry = 24.5 * sqY;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const lit = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d2));

        if (v < 0.03) {
          // Frosted transparent upper glass dome showing inner prize star silhouette
          let col = 2;
          if (Math.hypot(u - 0.04, v + 0.25) < 0.42) {
            col = bayer(x, y) < 0.34 ? 1 : 2;
          } else if (lit < 0.35 && bayer(x, y) < 0.25) {
            col = 1;
          } else if (d2 > 0.78 && (x + y) % 2 === 0) {
            col = 1;
          }
          // Crisp glossy crescent reflection arc
          const arcDist = Math.abs(Math.hypot(u + 0.1, v + 0.08) - 0.68);
          if (arcDist < 0.11 && u < -0.15 && v < -0.15) col = 2;
          if (Math.hypot(u + 0.38 - glintShift * 0.08, v + 0.42) < 0.18) col = 2;
          lpx(x, y, col);
        } else if (v < 0.16) {
          // Crisp white plastic locking rim seam
          lpx(x, y, v < 0.06 || v > 0.13 ? 1 : 2);
        } else {
          // Glossy rich dark-toned lower shell (pink capsule translated to high-contrast woodcut dithering)
          let col = bayer(x, y) < (0.88 - lit * 0.72) ? 1 : 2;
          // Crisp white bottom rim specular oval
          if (Math.hypot(u + 0.44, v - 0.48) < 0.16) col = 2;
          if (Math.hypot(u + 0.52, v - 0.32) < 0.08) col = 2;
          lpx(x, y, col);
        }
      }
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2);
      lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const bob = Math.sin(ph) * 8.5;
    const swing = Math.sin(ph + 0.8) * 5;
    const cx = 78 + swing;
    const hubY = 53 + bob;
    const squeeze = 0.5 + 0.5 * Math.sin(ph - 0.7);
    const spread = (1 - squeeze) * 0.25;
    const capY = hubY + 54 - squeeze * 2;
    const sqX = 1 + squeeze * 0.03;
    const sqY = 1 - squeeze * 0.03;

    // 1. Rear middle prong (cross-hatched darker ink for unmistakable 3-claw depth!)
    capsule(cx, hubY + 6, cx - 2, hubY + 30, 4.2, (x, y, lit) => metalTone(x, y, lit, true));
    ell(cx - 2, hubY + 30, 3.8, 3.8, 1);
    capsule(cx - 2, hubY + 30, cx - 1, hubY + 48, 3.8, (x, y, lit) => metalTone(x, y, lit, true));
    flush(2);

    // 2. Top pulley anchor block (stays safely inside canvas margin) & braided steel cable
    rect(68, 11, 21, 9, (x, y, i, j) => {
      if (j === 0 || j === 8) return 1;
      if (j === 2 && i >= 2 && i <= 18) return 2;
      return (i % 3 === 0) ? 2 : 1;
    });
    const segN = Math.max(2, Math.round(hubY - 29));
    for (let i = 0; i <= segN; i++) {
      const u = i / segN;
      const kx = 78 + swing * (u * u);
      const ky = 20 + i;
      lpx(kx - 2, ky, 1);
      lpx(kx - 1, ky, (i % 4 === 0) ? 1 : 2);
      lpx(kx, ky, (i % 4 === 2) ? 1 : 2);
      lpx(kx + 1, ky, 1);
      lpx(kx + 2, ky, 1);
    }
    flush(2);

    // 3. Cute prize capsule
    drawCapsule(cx, capY, sqX, sqY, Math.sin(ph));
    flush(2);

    // 4. Foreground left & right gleaming silver claws
    drawProng(cx - 12, hubY + 12, -1, spread);
    drawProng(cx + 12, hubY + 12, 1, spread);
    flush(2);

    // 5. Cylindrical chrome motor housing & pulsing indicator LED
    rect(cx - 12, hubY - 21, 24, 14, (x, y, i, j) => {
      if (j === 0 || j === 13) return 1;
      if (i >= 5 && i <= 10) return 2;
      if (i >= 18) return 1;
      return bayer(x, y) < (i < 5 ? 0.5 : 0.45) ? 1 : 2;
    });
    rect(cx - 16, hubY - 7, 32, 5, (x, y, i, j) => {
      if (j === 0 || j === 4) return 1;
      return (i >= 4 && i <= 11) ? 2 : ((x + y) % 2 ? 1 : 2);
    });
    rect(cx - 21, hubY - 2, 42, 20, (x, y, i, j) => {
      if ((i < 2 || i > 39) && (j < 2 || j > 17)) return 0;
      if (j === 0 || j === 19 || j === 1) return 1;
      if (i >= 5 && i <= 12) return 2; // vertical mirror highlight
      if (i >= 32) return 1;
      return bayer(x, y) < (i < 5 ? 0.55 : i < 24 ? 0.25 : 0.65) ? 1 : 2;
    });
    // Side bolt pivot rivets
    ell(cx - 12, hubY + 8, 4.2, 4.2, 1);
    lpx(cx - 13, hubY + 7, 2); lpx(cx - 12, hubY + 7, 2);
    ell(cx + 12, hubY + 8, 4.2, 4.2, 1);
    lpx(cx + 11, hubY + 7, 2); lpx(cx + 12, hubY + 7, 2);
    // Pulsing center LED jewel
    const ledBright = Math.sin(ph * 2) > 0;
    ell(cx, hubY + 8, 4.0, 4.0, 1);
    ell(cx, hubY + 8, ledBright ? 2.6 : 1.7, ledBright ? 2.6 : 1.7, 2);
    flush(2);

    // 6. Crisp sparkles around grip when squeezing
    const sp = Math.max(0, Math.round(squeeze * 6 - 0.5));
    if (sp >= 2) {
      drawStar(cx + 35, capY - 17, sp);
      if (sp >= 4) drawStar(cx - 37, capY - 9, sp - 2);
      flush(2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_claw_machine_mono;
},
function(){
const play_arcade_button_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const val = fn(x, y, u, v, d2);
          if (val) lpx(x, y, val);
        }
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function rayTick(cx, cy, r, ang, len, w = 3) {
    for (let k = 0; k < len; k++) {
      const px = cx + Math.cos(ang) * (r + k);
      const py = cy + Math.sin(ang) * (r + k) * 0.72;
      for (let dy = -1; dy <= w - 2; dy++) for (let dx = -1; dx <= w - 2; dx++) lpx(px + dx, py + dy, 2);
    }
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);

    // Brisk arcade push curve: high rest -> snappy press -> glowing hold -> spring rebound
    let press = 0;
    let glow = 0;
    if (t >= 12 && t < 18) {
      const u = (t - 12) / 6;
      press = u * u;
      glow = u;
    } else if (t >= 18 && t < 28) {
      press = 1.0;
      glow = 0.8 + 0.2 * Math.sin((t - 18) * 1.1);
    } else if (t >= 28 && t < 38) {
      const u = (t - 28) / 10;
      press = (1 - u) * Math.cos(u * Math.PI * 1.3);
      if (press < -0.15) press = -0.15;
      glow = Math.max(0, 1 - u * 1.3);
    } else {
      glow = 0.08 + 0.08 * Math.sin((t / FRAMES) * Math.PI * 2);
    }

    const cx = 78;
    const baseY = 100;

    // 1. Underside threaded mounting barrel with horizontal ridge lines + bright lug connector
    for (let y = baseY + 4; y <= baseY + 29; y++) {
      const prog = (y - (baseY + 4)) / 25;
      const rx = 46 - prog * 4.5;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) <= 1 && (y < baseY + 14 || Math.hypot(u, (y - (baseY + 12)) / 18) <= 1.02)) {
          let v = 1;
          if (y === baseY + 12 || y === baseY + 20) v = 1;
          else if (Math.abs(u) < 0.24 && y > baseY + 19) v = 2; // bright connector lug gleam
          else if (u < -0.35 && (y % 4 !== 0)) v = (u < -0.58 ? 2 : (bayer(x, y) < 0.45 ? 1 : 2));
          else if (u >= -0.35 && u < 0.2 && ((x + y) % 3 === 0)) v = 2;
          lpx(x, y, v);
        }
      }
    }
    flush(2);

    // 2. Chunky glossy black outer bezel collar (Sanwa snap-in ring)
    for (let y = baseY - 26; y <= baseY + 19; y++) {
      for (let x = cx - 60; x <= cx + 60; x++) {
        const u = (x - cx) / 60;
        const vLow = (y - baseY) / 33;
        if (y >= baseY - 11 && u * u + vLow * vLow <= 1) {
          let v = 1;
          // Crisp curved white specular sheen bands across left bevel wall
          if (u > -0.82 && u < -0.46 && vLow > 0.2 && vLow < 0.85) {
            v = (u > -0.74 && u < -0.54) ? 2 : (bayer(x, y) < 0.4 ? 1 : 2);
          } else if (Math.abs(u * u + vLow * vLow - 0.85) < 0.06 && vLow > 0.45 && u < 0.2) {
            v = 2;
          } else if (u > -0.25 && u < 0.35 && ((x + y) % 4 === 0)) {
            v = 2;
          }
          lpx(x, y, v);
        }
      }
    }
    // Top flat lip of bezel ring
    ell(cx, baseY - 14, 60, 32.5, (x, y, u, v, d2) => {
      if (d2 > 0.90) return 1;
      if (glow > 0.45 && d2 > 0.49 && d2 < 0.65) {
        return glow > 0.7 ? 2 : ((x + y) % 2 ? 2 : 1);
      }
      const lit = -0.52 * u - 0.64 * v;
      if (lit > 0.56) return 2;
      if (lit > 0.16) return bayer(x, y) < 0.38 ? 1 : 2;
      if (lit > -0.30) return bayer(x, y) < 0.78 ? 1 : 2;
      return 1;
    });
    // Deep recessed black socket well
    ell(cx, baseY - 12.5, 45, 24.5, (x, y, u, v) => (v > 0.4 && (x + y) % 4 === 0) ? 2 : 1);
    flush(2);

    // 3. Red plunger cylinder & convex domed glossy cap
    const btnY = baseY - 32 + Math.round(press * 16);
    const botY = baseY - 12;

    if (glow > 0.45) {
      ell(cx, baseY - 12, 43.5, 23, (x, y, u, v, d2) => (d2 > 0.78 && d2 < 0.97) ? 2 : 0);
    }

    // Side wall of plunger cylinder
    for (let y = btnY; y <= botY + 7; y++) {
      for (let x = cx - 41; x <= cx + 41; x++) {
        const u = (x - cx) / 41;
        const vBot = (y - botY) / 21;
        if (y >= btnY && (y <= botY || u * u + vBot * vBot <= 1)) {
          let v = 1;
          if (u > -0.60 && u < -0.38) v = 2; // vertical glossy plastic reflection band
          else if (u >= -0.38 && u < 0.18) v = bayer(x, y) < (glow > 0.5 ? 0.25 : 0.48) ? 1 : 2;
          else if (u >= 0.18 && u < 0.55) v = bayer(x, y) < (glow > 0.5 ? 0.55 : 0.78) ? 1 : 2;
          else v = 1;
          if (y === botY && glow > 0.5 && Math.abs(u) < 0.92) v = 2;
          lpx(x, y, v);
        }
      }
    }

    // Top convex red dome face (rich Bayer-dithered tonal shading -> lights bright crisp white on press!)
    ell(cx, btnY, 42, 22.5, (x, y, u, v, d2) => {
      const z = Math.sqrt(Math.max(0, 1 - d2));
      const lit = -0.42 * u - 0.52 * v + 0.74 * z + glow * 0.42;
      let val = bayer(x, y) < (0.86 - lit * 0.78) ? 1 : 2;

      // Classic subtle recessed concave inner ring groove
      if (d2 > 0.65 && d2 < 0.76) {
        val = lit > 0.78 ? 2 : 1;
      }
      // Bold curved top-left mirror gloss crescent
      const arcR = Math.hypot(u * 0.94, v * 1.08);
      if (Math.abs(arcR - 0.55) < 0.13 && u < 0.12 && v < 0.08) {
        val = 2;
      }
      return val;
    });
    // Crisp specular spark dot cluster
    lpx(cx - 19, btnY - 9, 2); lpx(cx - 18, btnY - 9, 2); lpx(cx - 17, btnY - 9, 2);
    lpx(cx - 19, btnY - 8, 2); lpx(cx - 18, btnY - 8, 2);
    flush(2);

    // 4. Press glow flash rays & twinkling stars around the pushed button
    if (glow > 0.45) {
      const len = glow > 0.78 ? 13 : 8;
      rayTick(cx, btnY - 2, 48, -Math.PI * 0.82, len, 3);
      rayTick(cx, btnY - 2, 48, -Math.PI * 0.50, len + 2, 3);
      rayTick(cx, btnY - 2, 48, -Math.PI * 0.18, len, 3);
      rayTick(cx, btnY + 3, 52, -Math.PI * 0.94, len - 2, 3);
      rayTick(cx, btnY + 3, 52, -Math.PI * 0.06, len - 2, 3);
      drawStar(cx + 46, btnY - 22, glow > 0.75 ? 7 : 5);
      drawStar(cx - 48, btnY - 18, glow > 0.75 ? 5 : 3);
      flush(2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_arcade_button_mono;
},
function(){
const med_medical_chart_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) lpx(x, y, typeof fn === "function" ? fn(x, y, x - x0, y - y0) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps;
      const y = y0 + (y1 - y0) * i / steps;
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) lpx(x + dx, y + dy, v);
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const curl = 5 + Math.sin(ph) * 6;
    const shine = ((t % FRAMES) / FRAMES) * 90 - 24;

    // 1. Thick blue plastic clipboard backing translated into rich diagonal cross-hatched board
    rrect(30, 27, 88, 114, 9, (x, y, i, j) => (i > 80 || j > 106) ? 1 : ((x + y) % 3 === 0 ? 2 : 1));
    rrect(25, 22, 88, 114, 9, (x, y, i, j) => {
      if (i <= 2 || j <= 2) return 2; // bright bevel rim
      if (i >= 84 || j >= 110) return 1;
      const g = (i / 88) * 0.35 + (j / 114) * 0.65;
      return bayer(x, y) < (0.48 + g * 0.25) ? 1 : 2;
    });
    // Cast shadow onto board under sheets
    rrect(37, 34, 71, 95, 2, 1);
    flush(2);

    // 2. Stacked examination paper sheets (NO text!)
    rrect(32, 34, 69, 93, 0, (x, y, i, j) => (j > 88 || i > 64) ? 1 : ((x + y) % 2 === 0 ? 1 : 2));
    flush(2);

    // Main top sheet with animated curled bottom-right corner
    const px0 = 35, py0 = 32, pw = 69, phh = 92;
    const curlSz = Math.round(12 + curl * 1.4);
    for (let y = py0; y < py0 + phh; y++) {
      for (let x = px0; x < px0 + pw; x++) {
        const i = x - px0, j = y - py0;
        const fromBR = (pw - 1 - i) + (phh - 1 - j);
        if (fromBR < curlSz) continue;
        let v = 2;
        if (j < 5 && bayer(x, y) < 0.35) v = 1; // clip shadow
        if (i === pw - 1 || j === phh - 1) v = 1;
        if (fromBR < curlSz + 5 && bayer(x, y) < 0.55) v = 1;
        lpx(x, y, v);
      }
    }
    // Folded corner flap triangle
    const bx = px0 + pw - 1, by = py0 + phh - 1;
    for (let dy = 0; dy <= curlSz; dy++) {
      for (let dx = 0; dx <= curlSz; dx++) {
        if (dx + dy <= curlSz) {
          const fx = bx - curlSz + dx;
          const fy = by - curlSz + dy;
          if (dx + dy === curlSz || dx === 0 || dy === 0) lpx(fx, fy, 1);
          else lpx(fx, fy, bayer(fx, fy) < (0.28 + (dx + dy) / curlSz * 0.25) ? 1 : 2);
        }
      }
    }

    // 3. Raised glossy medical cross emblem (centered upper-mid)
    const cx = 69, cy = 56;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if (Math.abs(dx) <= 5 || Math.abs(dy) <= 5) {
          const rim = Math.abs(dx) === 12 || Math.abs(dy) === 12 ||
            (Math.abs(dx) === 5 && Math.abs(dy) >= 5) ||
            (Math.abs(dy) === 5 && Math.abs(dx) >= 5);
          if (rim) { lpx(cx + dx, cy + dy, 1); continue; }
          const diag = dx + dy;
          let v = bayer(cx + dx, cy + dy) < (dx + dy > 4 ? 0.78 : 0.62) ? 1 : 2;
          // Crisp sweeping diagonal highlight gleam
          if (Math.abs(diag - (shine - 32)) < 4) v = 2;
          // Top-left crisp highlight edge
          if ((dx === -4 && dy < 0) || (dy === -4 && dx < 0)) v = 2;
          lpx(cx + dx, cy + dy, v);
        }
      }
    }

    // 4. Clean non-text medical chart markings: ECG zigzag & 3 check boxes with bars
    for (let x = 42; x <= 95; x++) if (x % 2 === 0) lpx(x, 78, 1);
    seg(42, 81, 51, 81, 1, 2);
    seg(51, 81, 56, 73, 1, 2);
    seg(56, 73, 60, 88, 1, 2);
    seg(60, 88, 65, 76, 1, 2);
    seg(65, 76, 69, 81, 1, 2);
    seg(69, 81, 95, 81, 1, 2);

    for (const ry of [94, 104, 114]) {
      rrect(42, ry, 7, 7, 0, (x, y, i, j) => (i === 0 || j === 0 || i === 6 || j === 6) ? 1 : 2);
      if (ry === 94) {
        seg(44, ry + 3, 46, ry + 5, 1, 2);
        seg(46, ry + 5, 50, ry - 1, 1, 2);
      } else if (ry === 104) {
        lpx(45, ry + 3, 1); lpx(46, ry + 3, 1);
      }
      const wEnd = ry === 114 ? 76 : 95;
      seg(53, ry + 3, wEnd, ry + 3, 1, 2);
      if (ry === 94) seg(53, ry + 3, 74, ry + 3, 1, 3);
    }
    flush(2);

    // 5. Metallic chrome spring clip at top center
    rrect(55, 11, 28, 15, 6, (x, y, i, j) => {
      if (j < 4) return 2;
      if (j > 10) return 1;
      return (i % 2 === 0) ? 2 : 1;
    });
    rrect(62, 16, 14, 5, 2, 1);
    rrect(44, 21, 50, 18, 4, (x, y, i, j) => {
      if (j <= 2 || j === 4) return 2; // bright brushed chrome highlight band
      if (j >= 15) return 1;
      return bayer(x, y) < (j < 8 ? 0.25 : 0.62) ? 1 : 2;
    });
    // Left/right metallic rivets
    lpx(50, 30, 1); lpx(51, 30, 1); lpx(50, 29, 2);
    lpx(86, 30, 1); lpx(87, 30, 1); lpx(86, 29, 2);
    flush(2);

    // 6. Clipped medical pen along right edge with animated gleaming band
    const penX = 113;
    const gleamY = Math.round(((t % FRAMES) / FRAMES) * 74) + 42;
    rrect(penX, 36, 12, 9, 2, (x, y, i) => i >= 2 && i <= 5 ? 2 : (i >= 9 ? 1 : ((x + y) % 2 ? 1 : 2)));
    for (let y = 45; y <= 106; y++) {
      for (let i = 0; i < 14; i++) {
        let v = 1;
        if (i >= 2 && i <= 5) v = 2;
        else if (i >= 6 && i <= 9) v = bayer(penX - 1 + i, y) < 0.45 ? 1 : 2;
        else v = 1;
        if (Math.abs(y - gleamY) <= 2 && i <= 7) v = 2;
        // White grip ring stripes near bottom
        if ((y >= 93 && y <= 95) || (y >= 98 && y <= 100)) v = i < 10 ? 2 : 1;
        lpx(penX - 1 + i, y, v);
      }
    }
    // Chrome pocket clip overlapping board edge
    rrect(penX - 7, 47, 7, 32, 2, (x, y, i) => i <= 2 ? 2 : (i >= 5 ? 1 : ((x + y) % 2 ? 1 : 2)));
    // Conical silver tip
    for (let j = 0; j < 10; j++) {
      const half = Math.max(1, 5 - Math.floor(j * 0.5));
      for (let dx = -half; dx <= half; dx++) {
        lpx(penX + 5 + dx, 107 + j, dx < 0 ? 2 : (dx === 0 && j < 6 ? 2 : 1));
      }
    }
    flush(2);

    // 7. Sparkling star beside medical cross
    const spR = [0, 3, 5, 7, 5, 3, 0, 0][Math.floor(((t + 6) % FRAMES) / 6)];
    if (spR) {
      drawStar(84, 42, spR);
      flush(2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_medical_chart_mono;
},
function(){
const med_eye_drops_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function renderBottle(t, ph) {
    const tilt = 0.72 + Math.sin(ph) * 0.035;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivotX = 68, pivotY = 58;
    const slosh = Math.sin(ph * 2) * 3.2;

    // Transform local bottle coordinates (u along width, v along axis: negative=back bottom, positive=nozzle tip)
    for (let y = 12; y <= 122; y++) {
      for (let x = 18; x <= 128; x++) {
        const dx = x - pivotX, dy = y - pivotY;
        const v = dx * ca + dy * sa;
        const u = -dx * sa + dy * ca;

        // Faceted square rounded body: v in [-34..22], u in [-25..25]
        if (v >= -34 && v <= 22 && Math.abs(u) <= 26) {
          const corner = Math.max(0, Math.abs(u) - 18) ** 2 +
                         Math.max(0, Math.max(-26 - v, v - 14)) ** 2;
          if (corner > 64) continue;
          const isRim = Math.abs(u) > 23.5 || v < -31.5 || v > 19.5 || corner > 46;
          if (isRim) { lpx(x, y, 1); continue; }

          // Clear translucent glass + sloshing liquid level (diagonal relative to world Y)
          const liquidLine = 46 + slosh + (x - pivotX) * 0.14;
          const inLiquid = y > liquidLine;
          let col = 2;

          if (inLiquid) {
            // Subtle cool translucent liquid Bayer tinting + deep bottom meniscus rim
            const depth = Math.min(1, (y - liquidLine) / 38);
            col = bayer(x, y) < (0.20 + depth * 0.34) ? 1 : 2;
            // Bright meniscus crest line
            if (y - liquidLine < 2.5) col = 2;
          } else {
            // Clear upper glass chamber with airy stipple rim
            if (Math.abs(u) > 19 && bayer(x, y) < 0.22) col = 1;
          }

          // Iconic curved crystal white specular highlight band along upper side wall
          if (u > -21 && u < -12 && v > -26 && v < 16) col = 2;
          // Facet seam bevel
          if (Math.abs(Math.abs(u) - 18) < 1.2 && v > -26 && v < 15 && bayer(x, y) < 0.45) col = 1;

          // Subtle non-text teardrop emblem centered on label facet
          const lu = u, lv = v + 6;
          if (Math.abs(lu) <= 10 && Math.abs(lv) <= 11) {
            const distDrop = Math.hypot(lu / 7, (lv - 1) / 8);
            const tip = lv < 0 && Math.abs(lu) < (lv + 9) * 0.72;
            if (distDrop < 1 || tip) {
              col = distDrop > 0.75 && !tip ? 1 : (lu < -2 && lv < 2 ? 2 : (bayer(x, y) < 0.65 ? 1 : 2));
            }
          }

          // Tiny rising bubbles inside liquid
          const b1y = 66 - ((t * 0.5) % 20);
          if (Math.hypot(x - 62, y - b1y) < 3.0) col = Math.hypot(x - 62, y - b1y) > 1.8 ? 1 : 2;

          lpx(x, y, col);
          continue;
        }

        // Stepped collar ring: v in (22..31], u in [-13..13]
        if (v > 22 && v <= 31 && Math.abs(u) <= 13) {
          if (Math.abs(u) > 11 || v > 29.5 || (v > 25 && v < 26.5)) lpx(x, y, 1);
          else lpx(x, y, u < -4 ? 2 : (bayer(x, y) < 0.5 ? 1 : 2));
          continue;
        }

        // Threaded neck: v in (31..40], u in [-9..9]
        if (v > 31 && v <= 40 && Math.abs(u) <= 9) {
          if (Math.abs(u) > 7.5 || Math.floor(v) % 3 === 0) lpx(x, y, 1);
          else lpx(x, y, u < -2 ? 2 : 1);
          continue;
        }

        // Tapered translucent dropper cone tip: v in (40..57]
        if (v > 40 && v <= 57) {
          const half = 8.5 - ((v - 40) / 17) * 5.8;
          if (Math.abs(u) <= half) {
            if (Math.abs(u) > half - 1.5 || v > 55.5) lpx(x, y, 1);
            else lpx(x, y, u < -0.5 ? 2 : (bayer(x, y) < 0.35 ? 1 : 2));
          }
        }
      }
    }
    flush(2);
  }

  function renderCap() {
    // Ribbed cylindrical blue screw cap standing upright at bottom-left
    const cx = 42, topY = 98, h = 36, rx = 18;
    for (let y = topY; y <= topY + h; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const u = (x - cx) / rx;
        const vBot = (y - (topY + h - 6)) / 8;
        if (y > topY + h - 6 && u * u + vBot * vBot > 1) continue;
        // Knurled vertical ridges (alternating crisp ink/paper flutes!)
        const stripe = Math.floor((x - (cx - rx)) / 3.5);
        let col = (stripe % 2 === 0) ? 1 : 2;
        if (u < -0.45 && stripe % 2 === 0 && bayer(x, y) < 0.55) col = 2;
        if (u > 0.42) col = 1;
        if (y < topY + 6 || y > topY + h - 3) col = 1;
        if (Math.abs(x - cx) >= rx - 1.5) col = 1;
        lpx(x, y, col);
      }
    }
    // Glossy top oval bevel rim of screw cap
    ell(cx, topY + 3, rx, 7, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.85) return 1;
      if (Math.hypot(u + 0.35, v + 0.25) < 0.35) return 2;
      return bayer(x, y) < (0.62 - (-0.4 * u - 0.5 * v) * 0.45) ? 1 : 2;
    });
    flush(2);
  }

  function renderDrop(t) {
    // Crystalline tear drop forms at nozzle tip (~110, 96), swells, pinches off, falls downward!
    const cycle = t % 48;
    const tipX = 111, tipY = 98;
    if (cycle < 18) {
      const grow = cycle / 18;
      const r = 2.5 + grow * 6.5;
      const dy = grow * 4;
      ell(tipX, tipY + dy + r * 0.4, r * 0.88, r * 1.15, (x, y, u, v) => {
        if (Math.hypot(u, v) > 0.82) return 1;
        if (u < -0.15 && v < 0.2) return 2;
        return bayer(x, y) < 0.32 ? 1 : 2;
      });
      flush(2);
    } else if (cycle < 38) {
      const u = (cycle - 18) / 20;
      const y = tipY + 9 + u * u * 34;
      const rx = 6.2;
      const ry = 8.4;
      // Plump falling teardrop shape
      for (let py = Math.floor(y - ry - 5); py <= Math.ceil(y + ry); py++) {
        for (let px = Math.floor(tipX - rx); px <= Math.ceil(tipX + rx); px++) {
          const dx = (px - tipX) / rx;
          const dy = (py - y) / ry;
          const pinched = dy < 0 ? Math.abs(dx) <= Math.max(0, 1 + dy * 0.72) && dy > -1.35 : (dx * dx + dy * dy <= 1);
          if (!pinched) continue;
          let col = 2;
          if (Math.hypot(dx, dy) > 0.82 || (dy < 0 && Math.abs(dx) > Math.max(0, 0.8 + dy * 0.65))) col = 1;
          else if (dx > 0.25 && dy > 0.15 && bayer(px, py) < 0.52) col = 1;
          else if (dx < -0.25 && dy < 0.35) col = 2;
          lpx(px, py, col);
        }
      }
      // Subtle falling motion tail line
      for (let k = 12; k <= 19; k += 3) lpx(tipX, y - k, 1);
      flush(2);
    } else {
      // Hygienic sparkle burst where drop vanishes!
      const s = Math.sin(((cycle - 38) / 10) * Math.PI);
      const r = Math.round(s * 8);
      if (r >= 2) {
        drawStar(tipX, 134, r);
        flush(2);
      }
    }
    // Companion clean twinkling diamond star to right of nozzle
    const r2 = [0, 3, 5, 8, 6, 3, 0, 0][Math.floor(((t + 16) % FRAMES) / 6)];
    if (r2) {
      drawStar(132, 91, r2);
      flush(2);
    }
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);
    const ph = (t / FRAMES) * Math.PI * 2;
    renderBottle(t, ph);
    renderCap();
    renderDrop(t);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_eye_drops_mono;
},
function(){
const med_cotton_swab_jar_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, v, w = 2) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r + 0.35) lpx(x + dx, y + dy, v);
        }
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function cottonBud(cx, cy, rx, ry) {
    ell(cx, cy, rx + 1.4, ry + 1.4, 1);
    ell(cx, cy, rx, ry, (x, y, u, v) => {
      // Fluffy clean white tip with subtle curved underside stipple
      if (v > 0.35 && u > -0.3 && bayer(x, y) < 0.38) return 1;
      return 2;
    });
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);
    const ph = (t / FRAMES) * Math.PI * 2;
    const cx = 78;
    const jarTop = 64, jarBot = 132, jarRx = 42;

    // 1. Rear jar opening rim ellipse
    ell(cx, jarTop, jarRx, 11.5, (x, y, u, v) => {
      if (Math.hypot(u, v) > 0.88) return 1;
      return bayer(x, y) < 0.52 ? 1 : 2;
    });
    flush(2);

    // 2. Taller protruding cotton swabs fanned gracefully above the jar rim (animated gentle sway!)
    const tallSwabs = [
      { bx: 58, tx: 50, ty: 38, lag: 0.4, sway: 2.2 },
      { bx: 69, tx: 66, ty: 24, lag: 0.0, sway: 3.4 },
      { bx: 80, tx: 81, ty: 29, lag: 1.4, sway: 2.8 },
      { bx: 91, tx: 97, ty: 25, lag: 2.2, sway: 3.0 },
      { bx: 100, tx: 109, ty: 40, lag: 3.1, sway: 2.0 }
    ];
    for (const sw of tallSwabs) {
      const dx = Math.sin(ph + sw.lag) * sw.sway;
      const sx = sw.tx + dx;
      seg(sw.bx, jarTop + 2, sx, sw.ty + 6, 2, 3.8);
      // Thin dark side edge on stem for crisp definition
      seg(sw.bx + 2, jarTop + 2, sx + 2, sw.ty + 6, 1, 1);
      cottonBud(sx, sw.ty, 5.2, 6.8);
    }
    flush(2);

    // 3. Packed mound of fluffy cotton tips peeking snugly inside the rim opening
    const backRow = [[48, 59], [58, 56], [69, 55], [79, 54], [90, 56], [100, 57], [109, 60]];
    for (const [bx, by] of backRow) cottonBud(bx, by, 5.0, 6.0);
    const midRow = [[46, 65], [56, 63], [66, 62], [77, 61], [87, 62], [97, 63], [108, 65]];
    for (const [bx, by] of midRow) cottonBud(bx, by, 5.0, 6.0);
    const lowRow = [[52, 69], [63, 68], [74, 68], [85, 68], [96, 69], [105, 70]];
    for (const [bx, by] of lowRow) cottonBud(bx, by, 4.8, 5.4);
    flush(2);

    // 4. Translucent acrylic jar body: tightly packed vertical swab stems + clear glass reflections!
    const sheenX = ((t % FRAMES) / FRAMES) * 86 - 43;
    for (let y = jarTop + 5; y <= jarBot; y++) {
      for (let x = cx - jarRx; x <= cx + jarRx; x++) {
        const u = (x - cx) / jarRx;
        // Bottom curved silhouette with stylish arched cutout foot rim at center
        const botCurve = jarBot - 4 * (1 - Math.abs(u) * 0.4);
        const inFootArch = y > jarBot - 11 && Math.abs(u) < 0.48 &&
                           Math.hypot(u / 0.48, (y - jarBot + 2) / 10) < 1;
        if (inFootArch) continue;
        if (y > botCurve + 3 && Math.abs(u) < 0.92) continue;

        let v = 2;
        const rimEdge = Math.abs(u) > 0.93 || y <= jarTop + 8;
        if (rimEdge) {
          v = 1;
        } else if (y > jarBot - 15) {
          // Clear heavy acrylic bottom base band with curved Bayer shading
          const arcDist = Math.abs(y - (jarBot - 13));
          if (arcDist < 2) v = 1;
          else if (u < -0.58 || u > 0.58) v = bayer(x, y) < 0.38 ? 1 : 2;
          else v = bayer(x, y) < 0.56 ? 1 : 2;
          if (u > -0.68 && u < -0.50) v = 2; // bright acrylic edge reflection
        } else if (y >= jarTop + 18 && y <= jarTop + 21) {
          // Horizontal clear decorative ridge band around jar neck
          v = y === jarTop + 19 ? 2 : 1;
        } else {
          // Packed vertical cotton swab sticks faintly glimpsed through translucent plastic
          const stemSlot = ((x - (cx - jarRx)) % 6);
          if (stemSlot === 0) v = 1;
          else if (stemSlot === 5 && bayer(x, y) < 0.35) v = 1;
          else v = 2;

          // Curved cylinder shading along right side & bottom of jar
          if (u > 0.48 && bayer(x, y) < ((u - 0.45) * 0.95)) v = 1;
          if (u < -0.78 && bayer(x, y) < 0.45) v = 1;

          // Bold glossy vertical acrylic reflection stripes
          if (u > -0.72 && u < -0.52) v = 2;
          if (u > 0.25 && u < 0.34 && y % 3 !== 0) v = 2;

          // Subtle animated vertical glint drifting across jar wall
          if (Math.abs((x - cx) - sheenX) < 3 && u > -0.5 && u < 0.6) v = 2;
        }
        lpx(x, y, v);
      }
    }
    // Lower rim lip contour line under the cotton bud mound
    for (let x = cx - jarRx + 2; x <= cx + jarRx - 2; x++) {
      const u = (x - cx) / jarRx;
      const ly = Math.round(jarTop + 6 + Math.sqrt(Math.max(0, 1 - u * u)) * 6);
      lpx(x, ly, 1); lpx(x, ly + 1, 2);
    }
    flush(2);

    // 5. Hygienic diamond sparkles around upper fluffy tips
    const r1 = [0, 3, 5, 7, 5, 3, 0, 0][Math.floor(((t + 4) % FRAMES) / 6)];
    const r2 = [0, 0, 2, 4, 6, 4, 2, 0][Math.floor(((t + 28) % FRAMES) / 6)];
    if (r1) { drawStar(34, 48, r1); flush(2); }
    if (r2) { drawStar(124, 34, r2); flush(2); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_cotton_swab_jar_mono;
},
function(){
const med_hand_sanitizer_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) lpx(x, y, typeof fn === "function" ? fn(x, y, x - x0, y - y0) : fn);
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);
    const ph = (t / FRAMES) * Math.PI * 2;
    const cx = 71;

    // Pump press curve: idle -> crisp press down -> release spring back
    let press = 0;
    if (t >= 6 && t < 16) press = Math.sin(((t - 6) / 10) * Math.PI * 0.5);
    else if (t >= 16 && t < 26) press = 1 - ((t - 16) / 10);
    const pumpDrop = Math.round(press * 8);

    // 1. Sculpted rounded square-shouldered clear sanitizer bottle
    const bx = cx - 34, by = 52, bw = 68, bh = 86;
    const liquidLevel = by + 16 + Math.sin(ph) * 1.5;

    rrect(bx, by, bw, bh, 16, (x, y, i, j) => {
      const u = (i / bw) * 2 - 1;
      const inLiquid = y >= liquidLevel + Math.sin(u * 3 + ph * 2) * 1.8;
      let col = 2;

      if (inLiquid) {
        // Cool light-blue translucent sanitizer tint via delicate Bayer gradient
        const depth = Math.min(1, (y - liquidLevel) / (bh - 16));
        const side = Math.abs(u) > 0.55 ? 0.22 : 0;
        col = bayer(x, y) < (0.14 + depth * 0.28 + side) ? 1 : 2;
        if (Math.abs(y - liquidLevel) < 2.2) col = 2; // crisp top meniscus edge
      } else {
        if (Math.abs(u) > 0.65 && bayer(x, y) < 0.25) col = 1;
      }

      // Vertical thick glass wall highlight strips
      if (i >= 7 && i <= 13 && j >= 10 && j <= bh - 12) col = 2;
      if (i >= bw - 10 && i <= bw - 7 && j >= 16 && j <= bh - 16 && j % 2 === 0) col = 2;
      // Heavy translucent bottom glass base
      if (j >= bh - 11) {
        col = (i >= 10 && i <= 22 && j < bh - 5) ? 2 : (bayer(x, y) < 0.62 ? 1 : 2);
      }
      // Curved shoulder highlight rim
      if (j <= 5 && i >= 14 && i <= bw - 18) col = 2;
      return col;
    });

    // Subtle rising micro gel bubbles inside clear liquid
    const bubbles = [
      [cx - 21, 118, 0],
      [cx + 18, 124, 16],
      [cx - 10, 128, 30]
    ];
    for (const [ubx, baseY, lag] of bubbles) {
      const cyB = baseY - ((t + lag) % 48) * 1.05;
      if (cyB > liquidLevel + 6 && cyB < by + bh - 14) {
        ell(ubx, cyB, 3.0, 3.0, (x, y, u, v) => Math.hypot(u, v) > 0.55 ? 1 : 2);
      }
    }

    // 2. Clean framed front medical label panel (NO text!)
    rrect(cx - 21, by + 26, 42, 42, 5, (x, y, i, j) => {
      if (i === 0 || j === 0 || i === 41 || j === 41) return 1;
      if (j <= 5 || j >= 37) return bayer(x, y) < 0.25 ? 1 : 2;
      return 2;
    });
    // Bold crisp medical cross inside label panel
    const crossY = by + 44;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (Math.abs(dx) <= 4 || Math.abs(dy) <= 4) {
          const edge = Math.abs(dx) === 10 || Math.abs(dy) === 10 ||
            (Math.abs(dx) === 4 && Math.abs(dy) >= 4) ||
            (Math.abs(dy) === 4 && Math.abs(dx) >= 4);
          lpx(cx + dx, crossY + dy, edge ? 1 : (dx < 0 && dy < 0 ? 2 : (bayer(cx + dx, crossY + dy) < 0.72 ? 1 : 2)));
        }
      }
    }
    // Minimal non-text horizontal accent lines below cross
    for (let x = cx - 13; x <= cx + 13; x++) { lpx(x, by + 60, 1); lpx(x, by + 61, 1); }
    for (let x = cx - 8; x <= cx + 8; x++) lpx(x, by + 64, 1);
    flush(2);

    // 3. Ribbed screw collar neck ring
    rrect(cx - 14, by - 11, 28, 12, 2, (x, y, i, j) => {
      if (j === 0 || j === 11) return 1;
      if (i % 4 === 0) return 1;
      return i < 10 ? 2 : (bayer(x, y) < 0.45 ? 1 : 2);
    });
    flush(2);

    // 4. Vertical plunger stem & curved dispensing pump nozzle (moves downward on press!)
    const headY = 20 + pumpDrop;
    // Plunger shaft
    rrect(cx - 6, headY + 11, 12, Math.max(4, by - 10 - (headY + 11)), 0, (x, y, i) => {
      return i >= 2 && i <= 5 ? 2 : (i >= 9 ? 1 : ((x + y) % 2 ? 1 : 2));
    });
    // Rounded pump cap head
    rrect(cx - 15, headY, 32, 13, 5, (x, y, i, j) => {
      if (j <= 2) return 2;
      if (j >= 10) return 1;
      return bayer(x, y) < (j * 0.06) ? 1 : 2;
    });
    // Curved duck-bill nozzle reaching right
    for (let x = cx + 12; x <= cx + 45; x++) {
      const u = (x - (cx + 12)) / 33;
      const top = headY + 2 + u * u * 13;
      const thick = 9 - u * 4;
      for (let y = Math.floor(top); y <= Math.ceil(top + thick); y++) {
        const v = (y - top) / thick;
        if (v < 0.28) lpx(x, y, 2);
        else if (v > 0.78) lpx(x, y, 1);
        else lpx(x, y, bayer(x, y) < 0.35 ? 1 : 2);
      }
    }
    flush(2);

    // 5. Dispensed crystal gel drop falling from nozzle tip (~114, 48) + sparkles
    const tipX = cx + 43;
    const tipY = headY + 21;
    if (t >= 12 && t < 38) {
      const u = (t - 12) / 26;
      const dy = tipY + u * u * 54;
      if (dy < 130) {
        const rx = 5.2, ry = 7.4;
        for (let py = Math.floor(dy - ry - 4); py <= Math.ceil(dy + ry); py++) {
          for (let px = Math.floor(tipX - rx); px <= Math.ceil(tipX + rx); px++) {
            const dx = (px - tipX) / rx;
            const ddy = (py - dy) / ry;
            const inDrop = ddy < 0 ? Math.abs(dx) <= Math.max(0, 1 + ddy * 0.72) && ddy > -1.35 : (dx * dx + ddy * ddy <= 1);
            if (!inDrop) continue;
            if (Math.hypot(dx, ddy) > 0.8) lpx(px, py, 1);
            else if (dx < -0.2) lpx(px, py, 2);
            else lpx(px, py, bayer(px, py) < 0.32 ? 1 : 2);
          }
        }
        flush(2);
      }
    }

    // Hygienic sparkle stars near bottle & drop
    const r1 = [0, 3, 5, 8, 6, 3, 0, 0][Math.floor(((t + 2) % FRAMES) / 6)];
    const r2 = [0, 0, 2, 4, 6, 4, 2, 0][Math.floor(((t + 22) % FRAMES) / 6)];
    if (r1) { drawStar(122, 86, r1); flush(2); }
    if (r2) { drawStar(29, 54, r2); flush(2); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_hand_sanitizer_mono;
},
function(){
const med_ointment_tube_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function renderTube(t, ph) {
    const angle = 0.72 + Math.sin(ph) * 0.04;
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const pivotX = 69, pivotY = 63;
    const gleamPos = ((t / FRAMES) * 110) - 46;

    for (let y = 10; y <= 130; y++) {
      for (let x = 14; x <= 136; x++) {
        const dx = x - pivotX, dy = y - pivotY;
        const v = dx * ca + dy * sa; // axis: -46 (tail) .. +55 (nozzle)
        const u = -dx * sa + dy * ca; // across tube width

        // Flat stamped crimp tail at upper-left: v in [-48..-38], slightly wider flared edge
        if (v >= -48 && v < -38) {
          const half = 24;
          if (Math.abs(u) <= half) {
            const ridge = (Math.floor(u + half) % 4 === 0) || (Math.floor(v + 48) === 4);
            lpx(x, y, ridge ? 1 : (u < -8 ? 2 : (bayer(x, y) < 0.3 ? 1 : 2)));
          }
          continue;
        }

        // Main gently tapering tube barrel: v in [-38..28]
        if (v >= -38 && v <= 28) {
          const prog = (v + 38) / 66;
          const half = 23.5 - prog * 4.5;
          if (Math.abs(u) <= half) {
            const nu = u / half;
            const cylLit = Math.cos((nu + 0.35) * 1.35);

            // Dark green medical shoulder band near crimped tail (v in [-33..-18])
            const inTailBand = v >= -32 && v <= -18;
            // Thin accent stripes near shoulder (v in [20..24])
            const inTipBand = v >= 19 && v <= 23;

            let col = 2;
            if (inTailBand) {
              col = bayer(x, y) < (0.86 - cylLit * 0.45) ? 1 : 2;
              if (nu > -0.62 && nu < -0.32 && (Math.abs(v - gleamPos) > 10)) col = 2;
            } else if (inTipBand) {
              col = bayer(x, y) < (0.75 - cylLit * 0.4) ? 1 : 2;
            } else {
              // Crisp white tube body with smooth shaded curved belly
              col = bayer(x, y) < Math.max(0, 0.56 - cylLit * 0.72) ? 1 : 2;
              if (nu > -0.66 && nu < -0.22) col = 2; // glossy top ridge
            }

            // Bold clean medical cross emblem centered on white barrel (v in [-9..11], NO text!)
            const cv = v - 1;
            const cu = u;
            if (Math.abs(cv) <= 9.5 && Math.abs(cu) <= 9.5 && (Math.abs(cv) <= 3.6 || Math.abs(cu) <= 3.6)) {
              const rim = Math.abs(cv) > 8.3 || Math.abs(cu) > 8.3 ||
                (Math.abs(cv) > 2.6 && Math.abs(cu) > 2.6);
              col = rim ? 1 : (Math.abs(v - gleamPos) < 5 ? 2 : (bayer(x, y) < 0.74 ? 1 : 2));
            }

            // Crisp seam edge darkening
            if (Math.abs(u) > half - 1.5 || v < -36.5) col = 1;
            lpx(x, y, col);
          }
          continue;
        }

        // Conical metallic shoulder: v in (28..39]
        if (v > 28 && v <= 39) {
          const half = 19 - ((v - 28) / 11) * 11.5;
          if (Math.abs(u) <= half) {
            lpx(x, y, Math.abs(u) > half - 1.5 ? 1 : (u < -1 ? 2 : (bayer(x, y) < 0.5 ? 1 : 2)));
          }
          continue;
        }

        // Threaded nozzle tip: v in (39..49]
        if (v > 39 && v <= 49) {
          const half = 6.8;
          if (Math.abs(u) <= half) {
            if (Math.abs(u) > half - 1.2 || Math.floor(v) % 3 === 0) lpx(x, y, 1);
            else lpx(x, y, u < 0 ? 2 : 1);
          }
        }
      }
    }
    flush(2);

    // Plump soft white cream swirl oozing cleanly from nozzle tip!
    const squeeze = 0.5 + 0.5 * Math.sin(ph * 2);
    const tipX = pivotX + 51 * ca;
    const tipY = pivotY + 51 * sa;
    const rMain = 7.5 + squeeze * 2.2;
    ell(tipX + 4, tipY + 5, rMain * 1.15, rMain * 0.9, (x, y, u, v) => {
      if (v > 0.55 && bayer(x, y) < 0.4) return 1;
      return 2;
    });
    ell(tipX + 12 + squeeze * 2, tipY + 10 + squeeze, rMain * 0.72, rMain * 0.58, (x, y, u, v) => {
      if (v > 0.45 && bayer(x, y) < 0.35) return 1;
      return 2;
    });
    ell(tipX + 18 + squeeze * 3, tipY + 11, 3.6, 3.0, 2);
    flush(2);
  }

  function renderCap() {
    // Standing white ribbed ointment cap at bottom-left
    const cx = 42, topY = 98, h = 34, rx = 16;
    for (let y = topY; y <= topY + h; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const u = (x - cx) / rx;
        const vBot = (y - (topY + h - 6)) / 7.5;
        if (y > topY + h - 6 && u * u + vBot * vBot > 1) continue;
        // Ribbed white cap stripes
        const stripe = Math.floor((x - (cx - rx)) / 3.5);
        let col = 2;
        if (u > 0.35 && bayer(x, y) < 0.55) col = 1;
        else if (stripe % 2 === 0 && u > -0.3) col = 1;
        if (y > topY + h - 3 || Math.abs(x - cx) >= rx - 1.5) col = 1;
        lpx(x, y, col);
      }
    }
    // Recessed open top oval rim of cap
    ell(cx, topY + 2, rx, 6.2, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.85) return 1;
      if (r < 0.55) return bayer(x, y) < 0.65 ? 1 : 2;
      return 2;
    });
    flush(2);
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);
    const ph = (t / FRAMES) * Math.PI * 2;
    renderTube(t, ph);
    renderCap();

    // Sparkling stars around cream tip & medical cross
    const r1 = [0, 3, 5, 7, 5, 3, 0, 0][Math.floor(((t + 6) % FRAMES) / 6)];
    const r2 = [0, 0, 2, 4, 6, 4, 2, 0][Math.floor(((t + 26) % FRAMES) / 6)];
    if (r1) { drawStar(124, 108, r1); flush(2); }
    if (r2) { drawStar(92, 42, r2); flush(2); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_ointment_tube_mono;
},
function(){
const med_wheelchair_blue_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function tube(x0, y0, x1, y1, r, dark) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          if (dark) {
            lpx(x, y, ((x + y) % 3 === 0 && ey < 0) ? 2 : 1);
          } else {
            const lit = (-0.5 * ex - 0.7 * ey) / Math.max(0.5, r);
            lpx(x, y, lit > 0.25 ? 2 : (lit < -0.45 ? 1 : (bayer(x, y) < 0.45 ? 1 : 2)));
          }
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(5, Math.floor(minY)); y <= Math.min(S - 6, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1] - 0.01;
        const xj = pts[j][0], yj = pts[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          lpx(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }

  function drawWheel(cx, cy, rOuter, rTire, rRim, numSpokes, spin, sheenAng) {
    // 1. Rotating slender metallic spokes
    for (let i = 0; i < numSpokes; i++) {
      const a = spin + (i / numSpokes) * Math.PI * 2;
      const sx = cx + Math.cos(a) * rRim;
      const sy = cy + Math.sin(a) * rRim;
      tube(cx, cy, sx, sy, 1.35, false);
    }

    // 2. Dark treaded rubber tire ring + crisp white inner rim + gleaming silver push hand-rim
    for (let y = Math.floor(cy - rOuter - 1); y <= Math.ceil(cy + rOuter + 1); y++) {
      for (let x = Math.floor(cx - rOuter - 1); x <= Math.ceil(cx + rOuter + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > rOuter || d < rRim - 2.2) continue;
        const a = Math.atan2(dy, dx);
        const da = Math.abs(Math.sin((a - sheenAng) * 0.5));
        if (d > rTire) {
          // Outer rubber tire tread with periodic subtle highlights
          lpx(x, y, (da < 0.16 && d < rOuter - 1.5 && d > rTire + 1.5) ? 2 : 1);
        } else if (d > rRim) {
          // Gleaming chrome inner wheel rim & hand-rim ring
          lpx(x, y, (da < 0.25 || dy < -rRim * 0.45) ? 2 : (bayer(x, y) < 0.48 ? 1 : 2));
        } else {
          lpx(x, y, 1);
        }
      }
    }
    // Hand-rim inner steel ring offset slightly inside
    const rHand = rTire - 5.5;
    if (rHand > 12) {
      for (let k = 0; k < 120; k++) {
        const a = (k / 120) * Math.PI * 2;
        const da = Math.abs(Math.sin((a - sheenAng) * 0.5));
        lpx(cx + Math.cos(a) * rHand, cy + Math.sin(a) * rHand, da < 0.3 ? 2 : 1);
      }
    }
    // Axle hub cap
    ell(cx, cy, rOuter > 20 ? 7.5 : 4.2, rOuter > 20 ? 7.5 : 4.2, (x, y, u, v) => {
      if (Math.hypot(u, v) > 0.72) return 1;
      return (u < 0 && v < 0) ? 2 : (bayer(x, y) < 0.5 ? 1 : 2);
    });
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);
    const ph = (t / FRAMES) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.0);
    const spinRear = (t / FRAMES) * Math.PI * 2 * (12 / 12) / 3; // seamless modulo 30deg spokes!
    const spinFront = (t / FRAMES) * Math.PI * 2;
    const sheenAng = ph;

    // 1. Rear-side distant frame strut & push handle silhouette (subtle depth)
    tube(44, 34 + bob, 60, 88 + bob, 3.0, true);
    tube(44, 34 + bob, 31, 32 + bob, 3.8, true);
    flush(2);

    // 2. Upholstered classic blue backrest & seat cushion (translated to crisp Bayer-dithered dark fabric with tufted seams)
    poly([[46, 39 + bob], [59, 41 + bob], [66, 77 + bob], [53, 77 + bob]], (x, y) => {
      // Horizontal tufted seam lines
      if ((y - bob) === 52 || (y - bob) === 64) return 1;
      if (x < 52) return bayer(x, y) < 0.38 ? 1 : 2;
      return bayer(x, y) < 0.72 ? 1 : 2;
    });
    // Seat cushion & fabric side panel
    poly([[52, 74 + bob], [98, 74 + bob], [105, 86 + bob], [52, 86 + bob]], (x, y) => {
      if ((y - bob) <= 77) return bayer(x, y) < 0.3 ? 1 : 2;
      if ((x + y) % 4 === 0 && (y - bob) > 79) return 2;
      return bayer(x, y) < 0.68 ? 1 : 2;
    });
    flush(2);

    // 3. Tubular chrome wheelchair frame + front footrest strut + armrest
    // Push handle & backrest post
    tube(25, 31 + bob, 42, 31 + bob, 4.4, true); // dark rubber push grip
    tube(42, 31 + bob, 54, 88 + bob, 3.4, false);
    // Horizontal seat rail & front vertical leg tube
    tube(54, 88 + bob, 102, 88 + bob, 3.4, false);
    tube(102, 88 + bob, 118, 122 + bob, 3.2, false);
    // Diagonal X-brace cross frame
    tube(58, 92 + bob, 98, 108 + bob, 2.8, false);
    tube(58, 108 + bob, 96, 89 + bob, 2.8, false);
    // Footrest plate reaching right
    tube(114, 122 + bob, 134, 125 + bob, 3.5, true);
    // Curved armrest tube + dark padded armrest top
    tube(51, 61 + bob, 88, 61 + bob, 3.8, true);
    tube(88, 61 + bob, 92, 86 + bob, 2.8, false);
    // Caster fork bracket
    tube(103, 92 + bob, 109, 119 + bob, 2.6, false);
    flush(2);

    // 4. Small front caster wheel spinning smoothly
    drawWheel(109, 122, 13.5, 9.2, 7.2, 5, spinFront, sheenAng);
    flush(2);

    // 5. Prominent large spoked rear wheel (focal centerpiece!)
    drawWheel(56, 98, 36.5, 29.5, 25.5, 12, spinRear, sheenAng);
    flush(2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_wheelchair_blue_mono;
}
]);
