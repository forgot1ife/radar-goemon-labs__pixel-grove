window.pixelBatch("9381-16bit",[
function(){
const play_hanafuda_card_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const cardBuf = new Uint32Array(42 * 56);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#1d1421"),
    BK1: rgb("#140f19"),
    BK2: rgb("#282133"),
    BK3: rgb("#423850"),
    BK4: rgb("#635772"),
    EDGE1: rgb("#8f7e72"),
    EDGE2: rgb("#cbb8a0"),
    EDGE3: rgb("#efe2cc"),
    SKY0: rgb("#e6cfaf"),
    SKY1: rgb("#f4e4c7"),
    SKY2: rgb("#fbf1dc"),
    SKY3: rgb("#fffaf0"),
    SUN0: rgb("#991124"),
    SUN1: rgb("#cc1d2f"),
    SUN2: rgb("#f03b39"),
    SUN3: rgb("#ff724f"),
    SUN4: rgb("#ffb580"),
    HALO1: rgb("#f7be95"),
    HALO2: rgb("#fce0be"),
    TRK0: rgb("#2e1818"),
    TRK1: rgb("#522b20"),
    TRK2: rgb("#7d452c"),
    TRK3: rgb("#a8653c"),
    TRK4: rgb("#cc8958"),
    PN0: rgb("#103025"),
    PN1: rgb("#1a5236"),
    PN2: rgb("#2c7b43"),
    PN3: rgb("#4ca64e"),
    PN4: rgb("#86cc5e"),
    PN5: rgb("#bce381"),
    CRW0: rgb("#b8c2d4"),
    CRW1: rgb("#dfe6f2"),
    CRW2: rgb("#ffffff"),
    CRB0: rgb("#181524"),
    CRB1: rgb("#38344c"),
    CRB2: rgb("#686580"),
    BEAK0: rgb("#b07426"),
    BEAK1: rgb("#e6ae3c"),
    BEAK2: rgb("#ffe07d"),
    GLD: rgb("#ffe780"),
    GLD2: rgb("#fff8d6"),
    SHN: rgb("#ffffff")
  };

  // Pre-render upright 35x48 hanafuda face onto local buffer
  const CW = 35, CH = 48;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function cpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < CW && y < CH) cardBuf[y * CW + x] = col;
  }

  function cdisc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) cpx(x, y, fn(x, y, Math.sqrt(dx * dx + dy * dy) / r));
      }
    }
  }

  function cline(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) cpx(x, y, col);
      else {
        for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) cpx(x + dx, y + dy, col);
      }
    }
  }

  function pineFan(cx, cy, r, a0, a1, nSpikes) {
    // Layered dark base under fan
    for (let i = 0; i < nSpikes; i++) {
      const a = a0 + (a1 - a0) * (i / Math.max(1, nSpikes - 1));
      const ex = cx + Math.cos(a) * (r - 1);
      const ey = cy + Math.sin(a) * (r - 1);
      cline(cx, cy + 1, ex, ey + 1, C.PN0, 2);
    }
    for (let i = 0; i < nSpikes; i++) {
      const a = a0 + (a1 - a0) * (i / Math.max(1, nSpikes - 1));
      const rr = r + ((i % 2) ? 1 : -0.5);
      const ex = cx + Math.cos(a) * rr;
      const ey = cy + Math.sin(a) * rr;
      cline(cx, cy, ex, ey, i % 3 === 0 ? C.PN1 : C.PN2, 1);
      // Mid bright highlight toward upper spikes
      const mx = cx + Math.cos(a) * (rr * 0.65);
      const my = cy + Math.sin(a) * (rr * 0.65);
      const up = Math.sin(a) < -0.15;
      cline(cx + Math.cos(a) * 2, cy + Math.sin(a) * 2, mx, my, up ? C.PN4 : C.PN3, 1);
      if (up) cpx(mx + Math.cos(a), my + Math.sin(a), C.PN5);
    }
    // Base hub wrap
    cdisc(cx, cy, 1.5, () => C.TRK1);
  }

  function drawCrane() {
    // Red-crowned crane soaring upper-right to center-left (inside 38x52)
    // Back wing sweeping up-left
    const bwing = [
      [15, 22], [11, 18], [9, 14], [12, 14], [15, 16], [19, 19], [20, 22]
    ];
    for (let y = 13; y <= 24; y++) {
      for (let x = 8; x <= 22; x++) {
        let inside = false;
        for (let i = 0, j = bwing.length - 1; i < bwing.length; j = i++) {
          const xi = bwing[i][0], yi = bwing[i][1] - 0.01;
          const xj = bwing[j][0], yj = bwing[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) cpx(x, y, x < 12 ? C.CRB0 : y < 17 ? C.CRW2 : C.CRW1);
      }
    }
    // Trailing black legs
    cline(26, 26, 33, 31, C.CRB0, 1);
    cline(25, 27, 32, 33, C.CRB1, 1);
    // Body outline shadow & white body
    const bodyPts = [
      "18,22,W", "19,21,W", "20,21,W", "21,21,W", "22,22,W", "23,22,W", "24,23,W", "25,24,W",
      "17,23,1", "18,23,2", "19,22,2", "20,22,2", "21,22,2", "22,23,2", "23,23,2", "24,24,1", "25,25,1",
      "19,23,1", "20,23,1", "21,23,0", "22,24,0", "23,24,0", "24,25,0"
    ];
    // Draw crane cleanly with 1px crafted pixels
    const crRows = {
      x: 11, y: 15, rows: [
        "KKK.......................",
        "KBBK......................",
        ".KWWK.....................",
        ".KWWWK........KKK.........",
        "..KWWWK......KKWWK..KK....",
        "..KBBBBK....KWWWWWKKBBK...",
        "...KBBBBKKKKWWWWWWKWWWRK..",
        "KK..KWWWWWWWWWWWWWWKWWWKY.",
        "KBBK.KWWWWWWwWWWWWWWKWWKYY",
        ".KBBKKWWWWWwwwWWWWWWKBBK..",
        "..KBBKWWWWWWwWWWWWWWKBBK..",
        "...KBBBBWWWWWwwwwWWKBBBK..",
        "....KBBBBBBwwwwwwwKKBBBK..",
        ".....KBBBBBBwwwwwKKK.KK...",
        "......KKKKKBBBBKKK.K..K...",
        "...........KKKK.....K..K..",
        ".....................K..K."
      ]
    };
    const crMap = {
      K: C.CRB0, B: C.CRB1, W: C.CRW2, w: C.CRW0, R: C.SUN2, Y: C.BEAK1
    };
    // Crisp handcrafted soaring red-crowned crane (compact & iconic)
    const sprite = [
      "KK..................",
      "KBBK................",
      ".KWWK...............",
      "..KWWK......KK......",
      "..KWWWK....KWWK.....",
      "..KBBWWK..KWWWWK....",
      "...KBBWWKKWWWWWKK...",
      "...KBBWWWWWWWWWKBK..",
      "....KWWWWWWWWWWKBRK.",
      "....KWWwWWWWWWWKWWKY",
      ".....KwwWWWWWWKWWKYY",
      "......KKwwWWWWKBBK..",
      ".......KBBBWWKBBBK..",
      ".......KBBBBK..K.K..",
      "........KKKK....K.K."
    ];
    // Flip horizontally so crane heads toward upper-right over pine tree? No, let's fly right-to-left or left-to-right!
    // Put crane gracefully soaring right above right-mid facing the sun!
    const crX = 12, crY = 14;
    // Wait: let's build crane facing LEFT towards the red sun (classic Matsu ni Tsuru balance)
    const tsuru = [
      "..............KKK....",
      ".............KWWBK...",
      "............KWWBBBK..",
      "....KK.....KWWWWBBK..",
      "...KWWK...KWWWWWWBK..",
      "..KWWWWK.KWWWWWWBBK..",
      ".KWWWWWWKWWWWWWBBBK..",
      ".KRBWWWWWWWWWWWBBK...",
      "YKBBWWWWWWWWWWBBK....",
      ".KWWKWWWWWWWWwKK.....",
      "..KK.KWWwwWWwWK......",
      "......KKwwWWWWK......",
      ".......KBBKWWBK......",
      "........KK.KBBBK.KK..",
      "............KKKKK..K."
    ];
    for (let j = 0; j < tsuru.length; j++) {
      for (let i = 0; i < tsuru[j].length; i++) {
        const ch = tsuru[j][i];
        if (ch === ".") continue;
        let col = crMap[ch];
        if (ch === "R") col = C.SUN2;
        if (ch === "Y") col = C.BEAK2;
        if (ch === "K") col = C.CRB0;
        if (ch === "B") col = C.CRB1;
        if (ch === "W") col = j < 6 ? C.CRW2 : C.CRW1;
        if (ch === "w") col = C.CRW0;
        cpx(crX + i, crY + j, col);
      }
    }
    // Red crown dot & eye highlight
    cpx(crX + 1, crY + 7, C.SUN3);
    cpx(crX + 3, crY + 8, C.CRB0);
    cpx(crX, crY + 8, C.BEAK1);
    cpx(crX + 19, crY + 14, C.CRB0);
    cpx(crX + 20, crY + 15, C.CRB1);
    cpx(crX + 17, crY + 14, C.CRB0);
    cpx(crX + 18, crY + 15, C.CRB1);
    // Avoid unused warning
    void bodyPts; void crRows; void sprite;
  }

  function buildFace(pulseIdx, shinePos) {
    // 1. Thick outer black folded paper frame (hanafuda border)
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const inCorner = (x === 0 || x === CW - 1) && (y === 0 || y === CH - 1);
        if (inCorner) { cardBuf[y * CW + x] = 0; continue; }
        const border = x < 3 || x >= CW - 3 || y < 3 || y >= CH - 3;
        if (border) {
          let col = C.BK2;
          if (x === 0 || y === 0) col = C.BK1;
          else if (x === CW - 1 || y === CH - 1) col = C.BK1;
          else if (y === 1 && x < CW - 2) col = C.BK4;
          else if (x === 1 && y < CH - 2) col = C.BK3;
          else if (x === CW - 2 || y === CH - 2) col = C.BK1;
          cardBuf[y * CW + x] = col;
        } else {
          // Cream washi sky background with subtle top-left warm gradient
          const g = (y / CH) * 0.65 + (x / CW) * 0.35;
          const d = bayer(x, y);
          cardBuf[y * CW + x] = g + (d - 0.5) * 0.25 < 0.28 ? C.SKY3 : g + (d - 0.5) * 0.25 < 0.65 ? C.SKY2 : g < 0.85 ? C.SKY1 : C.SKY0;
        }
      }
    }

    // 2. Warm glowing halo behind the red sun (clipped inside inner card x:3..34, y:3..48)
    const sunX = 12, sunY = 13;
    const haloR = 11 + pulseIdx * 1.4;
    for (let y = 3; y < CH - 3; y++) {
      for (let x = 3; x < CW - 3; x++) {
        const d = Math.hypot(x - sunX, y - sunY);
        if (d < haloR && d >= 7.5) {
          const t = (d - 7.5) / (haloR - 7.5);
          if (t + bayer(x, y) * 0.4 < 0.68) cardBuf[y * CW + x] = t < 0.45 ? C.HALO1 : C.HALO2;
        }
      }
    }

    // 3. Vibrant Red Sun disk (upper-left classic placement)
    const sunR = 7.4 + pulseIdx * 0.25;
    for (let y = 3; y < CH - 3; y++) {
      for (let x = 3; x < CW - 3; x++) {
        const dx = x - sunX, dy = y - sunY;
        const d2 = dx * dx + dy * dy;
        if (d2 <= sunR * sunR) {
          const nx = dx / sunR, ny = dy / sunR;
          const l = -0.45 * nx - 0.55 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const v = l + (bayer(x, y) - 0.5) * 0.14 + pulseIdx * 0.08;
          let col = C.SUN1;
          if (v > 0.86) col = C.SUN4;
          else if (v > 0.68) col = C.SUN3;
          else if (v > 0.45) col = C.SUN2;
          else if (v < 0.22) col = C.SUN0;
          cardBuf[y * CW + x] = col;
        }
      }
    }

    // 4. Inner red-gold hairline sun shimmer arc
    if (pulseIdx > 0) {
      cpx(sunX - 3, sunY - 3, C.GLD2);
      cpx(sunX - 2, sunY - 4, C.GLD);
      cpx(sunX - 4, sunY - 2, C.GLD);
    }

    // Rolling dark-earth ground mound along the bottom (classic hanafuda hill)
    for (let y = 36; y < CH - 3; y++) {
      for (let x = 3; x < CW - 3; x++) {
        const edge = 40 - Math.round(3.0 * Math.sin((x - 2) * 0.13) + 2.2 * Math.cos((x - 9) * 0.16));
        if (y >= edge) {
          const dy = y - edge;
          cardBuf[y * CW + x] = dy === 0 ? C.PN1 : dy < 2 ? C.PN0 : C.BK1;
        }
      }
    }

    // 6. Gnarled dark pine trunk & branches rising from lower-left across bottom
    cline(5, 44, 9, 37, C.TRK1, 4);
    cline(8, 39, 15, 33, C.TRK1, 3);
    cline(14, 34, 24, 31, C.TRK1, 2);
    cline(9, 40, 17, 39, C.TRK0, 3);
    cline(15, 39, 25, 37, C.TRK1, 2);
    // Warm bark highlights + knots
    cline(6, 42, 9, 37, C.TRK3, 1);
    cline(9, 37, 14, 33, C.TRK3, 1);
    cline(15, 33, 23, 31, C.TRK2, 1);
    cline(7, 41, 8, 39, C.TRK4, 1);
    cpx(12, 36, C.TRK0); cpx(13, 36, C.TRK4);
    cpx(18, 34, C.TRK0); cpx(20, 38, C.TRK2);
    // Secondary branch reaching right edge
    cline(23, 31, 29, 29, C.TRK1, 2);
    cline(23, 30, 28, 28, C.TRK2, 1);
    // Lower trunk shadow
    cline(10, 44, 12, 38, C.TRK0, 2);

    // 7. Radiating green pine needle fans (matsu!)
    pineFan(8, 33, 7.0, Math.PI * 0.95, Math.PI * 2.02, 11);
    pineFan(16, 29, 7.5, Math.PI * 0.98, Math.PI * 2.04, 12);
    pineFan(26, 28, 6.5, Math.PI * 0.95, Math.PI * 2.05, 11);
    pineFan(14, 39, 6.5, Math.PI * 1.0, Math.PI * 1.98, 10);
    pineFan(24, 37, 7.5, Math.PI * 1.02, Math.PI * 2.0, 12);
    pineFan(30, 34, 5.8, Math.PI * 1.02, Math.PI * 1.65, 8);
    pineFan(6, 40, 5.2, Math.PI * 1.25, Math.PI * 2.02, 8);

    // 8. Re-clamp crisp 3px black outer card border over overflowing pine needles
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        if ((x === 0 || x === CW - 1) && (y === 0 || y === CH - 1)) continue;
        if (x < 3 || x >= CW - 3 || y < 3 || y >= CH - 3) {
          let col = C.BK2;
          if (x === 0 || y === 0 || x === CW - 1 || y === CH - 1) col = C.BK1;
          else if (y === 1 && x < CW - 2) col = C.BK4;
          else if (x === 1 && y < CH - 2) col = C.BK3;
          else if (x === CW - 2 || y === CH - 2) col = C.BK1;
          cardBuf[y * CW + x] = col;
        }
      }
    }

    // 9. Soaring red-crowned crane silhouette with crisp plumage
    drawCrane();

    // 10. Diagonal soft glossy sheen moving slowly across the card face
    if (shinePos > -14 && shinePos < 54) {
      for (let y = 3; y < CH - 3; y++) {
        for (let x = 3; x < CW - 3; x++) {
          const d = Math.abs((x + y * 0.55) - shinePos);
          if (d < 2.2) {
            const cur = cardBuf[y * CW + x];
            if (cur === C.SKY1 || cur === C.SKY2 || cur === C.HALO2) cardBuf[y * CW + x] = C.SKY3;
            else if (cur === C.SUN2 && d < 1.2) cardBuf[y * CW + x] = C.SUN3;
            else if (cur === C.PN2 && d < 1.1) cardBuf[y * CW + x] = C.PN3;
          }
        }
      }
    }

    // Inner bevel crisp rim line inside black border
    for (let x = 3; x < CW - 3; x++) {
      if (cardBuf[3 * CW + x] === C.SKY3 || cardBuf[3 * CW + x] === C.SKY2) cardBuf[3 * CW + x] = C.SKY0;
    }
    for (let y = 3; y < CH - 3; y++) {
      if (cardBuf[y * CW + 3] === C.SKY3 || cardBuf[y * CW + 3] === C.SKY2) cardBuf[y * CW + 3] = C.SKY0;
    }
  }

  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.GLD : C.GLD2;
      if (x + i >= 2 && x + i < N - 2) {
        layer[y * N + (x + i)] = col;
      }
      if (y + i >= 2 && y + i < N - 2) {
        layer[(y + i) * N + x] = col;
      }
    }
    layer[y * N + x] = C.SHN;
  }

  function outlineAndComposite(src, dst, edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = edgeCol;
        }
      }
    }
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const angle = Math.sin(ph) * 0.08 - 0.04;
    const bobY = Math.round(Math.sin(ph * 2) * 1.0);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const shinePos = ((t % 48) / 48) * 90 - 20;

    buildFace(pulse, shinePos);

    const cx = 33.0, cy = 34.0 + bobY;
    const ca = Math.cos(angle), sa = Math.sin(angle);

    // Draw chunky laminated cardboard side edge (offset behind/right-bottom by +3px X, +2px Y)
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = (x - 3) - cx, dy = (y - 3) - cy;
        const u = Math.round(dx * ca + dy * sa + CW * 0.5);
        const v = Math.round(-dx * sa + dy * ca + CH * 0.5);
        if (u >= 0 && u < CW && v >= 0 && v < CH && cardBuf[v * CW + u]) {
          const isBack = (u === CW - 1 || v === CH - 1 || u >= CW - 2 || v >= CH - 2);
          layer[y * N + x] = isBack ? C.EDGE1 : C.BK1;
        }
      }
    }
    // Mid-thickness layer (+2px X, +2px Y) showing crisp washi cream paper core
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = (x - 2) - cx, dy = (y - 2) - cy;
        const u = Math.round(dx * ca + dy * sa + CW * 0.5);
        const v = Math.round(-dx * sa + dy * ca + CH * 0.5);
        if (u >= 0 && u < CW && v >= 0 && v < CH && cardBuf[v * CW + u]) {
          layer[y * N + x] = y > cy + 16 ? C.EDGE2 : C.EDGE3;
        }
      }
    }
    // Subtle dark crease between paper core and back black fold (+1px)
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = (x - 1) - cx, dy = (y - 1) - cy;
        const u = Math.round(dx * ca + dy * sa + CW * 0.5);
        const v = Math.round(-dx * sa + dy * ca + CH * 0.5);
        if (u >= 0 && u < CW && v >= 0 && v < CH && cardBuf[v * CW + u]) {
          layer[y * N + x] = C.BK2;
        }
      }
    }

    // Front rotated hanafuda card face
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - cx, dy = y - cy;
        const u = Math.round(dx * ca + dy * sa + CW * 0.5);
        const v = Math.round(-dx * sa + dy * ca + CH * 0.5);
        if (u >= 0 && u < CW && v >= 0 && v < CH) {
          const col = cardBuf[v * CW + u];
          if (col) layer[y * N + x] = col;
        }
      }
    }

    // Crisp outer dark chromatic outline
    outlineAndComposite(layer, main, C.K);

    // Subtle animated floating sparkles around the warm sun corner
    const sLayer = new Uint32Array(N * N);
    const r1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 4) % 48) / 6)];
    const r2 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(((t + 26) % 48) / 6)];
    layer.fill(0);
    if (r1 > 0) star(12, 13 + bobY, r1);
    if (r2 > 0) star(54, 18 - bobY, r2);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) sLayer[i] = layer[i];
      }
    }
    outlineAndComposite(sLayer, main, C.K);
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_hanafuda_card_16bit;
},
function(){
const play_karuta_cards_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const cardBack = new Uint32Array(32 * 44);
  const cardFront = new Uint32Array(32 * 44);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#1d1a26"),
    GR0: rgb("#123629"),
    GR1: rgb("#1e593d"),
    GR2: rgb("#308550"),
    GR3: rgb("#55b368"),
    GR4: rgb("#8fdb8d"),
    PPR0: rgb("#c9d2cf"),
    PPR1: rgb("#e6ece7"),
    PPR2: rgb("#f6f8f2"),
    PPR3: rgb("#fffdf9"),
    SHD: rgb("#93a89b"),
    EDG1: rgb("#9eaea5"),
    EDG2: rgb("#d5ded8"),
    PCH0: rgb("#b83558"),
    PCH1: rgb("#e85d7c"),
    PCH2: rgb("#ff94a8"),
    PCH3: rgb("#ffc7cf"),
    PCH4: rgb("#fff0ec"),
    LF0: rgb("#1a5233"),
    LF1: rgb("#358a48"),
    LF2: rgb("#6cc45c"),
    LF3: rgb("#b0ea82"),
    TWG0: rgb("#42221c"),
    TWG1: rgb("#703e2c"),
    TWG2: rgb("#9c6240"),
    BRD0: rgb("#3b5222"),
    BRD1: rgb("#658a34"),
    BRD2: rgb("#95bf4b"),
    BRD3: rgb("#c8e37d"),
    BLY1: rgb("#f2edd5"),
    BLY2: rgb("#fffce8"),
    BK0: rgb("#a6671c"),
    BK1: rgb("#e8a832"),
    BK2: rgb("#ffe070"),
    BLM0: rgb("#d14f7c"),
    BLM1: rgb("#ff94b8"),
    BLM2: rgb("#ffd9e6"),
    GLD: rgb("#ffe56e"),
    WHT: rgb("#ffffff")
  };

  const CW = 32, CH = 44;

  function pxTo(buf, x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < CW && y < CH) buf[y * CW + x] = col;
  }

  function discTo(buf, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) pxTo(buf, x, y, fn(x, y, u, v));
      }
    }
  }

  function lineTo(buf, x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      pxTo(buf, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
    }
  }

  function initCardFrame(buf) {
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const corner = (x === 0 || x === CW - 1) && (y === 0 || y === CH - 1);
        if (corner) { buf[y * CW + x] = 0; continue; }
        const border = x < 3 || x >= CW - 3 || y < 3 || y >= CH - 3;
        if (border) {
          let col = C.GR2;
          if (x === 0 || y === 0 || x === CW - 1 || y === CH - 1) col = C.GR0;
          else if (y === 1 && x < CW - 2) col = C.GR4;
          else if (x === 1 && y < CH - 2) col = C.GR3;
          else if (x === CW - 2 || y === CH - 2) col = C.GR1;
          else if (x === 2 || y === 2) col = C.GR1;
          // Corner miter accent
          if ((x === y || x + y === CW - 1 || (CH - 1 - y) === x || (CH - 1 - y) === (CW - 1 - x)) && (x === 2 || x === CW - 3)) col = C.GR0;
          buf[y * CW + x] = col;
        } else {
          // Soft cream-white karuta paper face with gentle diagonal light
          const g = (x / CW) * 0.4 + (y / CH) * 0.6;
          buf[y * CW + x] = g < 0.3 ? C.PPR3 : g < 0.72 ? C.PPR2 : C.PPR1;
          if (x === 3 || y === 3) buf[y * CW + x] = C.PPR0;
          if (x === 4 && y > 4 && y < CH - 4) buf[y * CW + x] = C.PPR3;
        }
      }
    }
    // Delicate pale gold inner hairline accent border
    for (let x = 5; x < CW - 5; x++) {
      buf[5 * CW + x] = C.PPR0;
      buf[(CH - 6) * CW + x] = C.PPR0;
    }
    for (let y = 5; y < CH - 5; y++) {
      buf[y * CW + 5] = C.PPR0;
      buf[y * CW + (CW - 6)] = C.PPR0;
    }
  }

  // Back card: cute pink peach (桃) with twin leaves
  function buildPeachCard() {
    initCardFrame(cardBack);
    // Decorative subtle soft-pink cloud bars (no text!)
    lineTo(cardBack, 7, 10, 15, 10, C.PCH3);
    lineTo(cardBack, 18, 34, 24, 34, C.PCH3);
    // Two bright green peach leaves sweeping behind
    discTo(cardBack, 12, 16, 4.5, 2.2, (x, y, u, v) => v < -0.2 ? C.LF2 : C.LF1);
    discTo(cardBack, 20, 15, 4.8, 2.4, (x, y, u, v) => v < -0.2 ? C.LF3 : C.LF1);
    lineTo(cardBack, 8, 16, 15, 16, C.LF0);
    lineTo(cardBack, 16, 15, 24, 15, C.LF0);
    // Brown stem
    lineTo(cardBack, 16, 13, 16, 17, C.TWG1);
    pxTo(cardBack, 15, 13, C.TWG2);
    // Plump peach body with cleft dip at bottom/top
    discTo(cardBack, 16, 23, 7.6, 7.0, (x, y, u, v) => {
      const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      if (l > 0.85) return C.PCH4;
      if (l > 0.62) return C.PCH3;
      if (l > 0.35) return C.PCH2;
      if (l > 0.08) return C.PCH1;
      return C.PCH0;
    });
    // Tapered cute peach tip at top center
    pxTo(cardBack, 15, 16, C.PCH3); pxTo(cardBack, 16, 16, C.PCH2); pxTo(cardBack, 17, 16, C.PCH1);
    // Subtle dark outer outline around peach for crisp sticker-like readability
    for (let y = 14; y < 31; y++) {
      for (let x = 7; x < 25; x++) {
        const i = y * CW + x;
        if (cardBack[i] === C.PCH0 || cardBack[i] === C.PCH1 || cardBack[i] === C.PCH2 || cardBack[i] === C.PCH3 || cardBack[i] === C.PCH4) continue;
        if (cardBack[i] === C.LF0 || cardBack[i] === C.LF1 || cardBack[i] === C.LF2 || cardBack[i] === C.LF3) continue;
        const n4 = [cardBack[i - 1], cardBack[i + 1], cardBack[i - CW], cardBack[i + CW]];
        if (n4.some(v => v === C.PCH0 || v === C.PCH1 || v === C.PCH2)) cardBack[i] = C.PCH0;
      }
    }
    // Peach crease line
    lineTo(cardBack, 15, 19, 14, 24, C.PCH1);
    lineTo(cardBack, 14, 24, 16, 28, C.PCH0);
    // Cute glossy highlight dot
    pxTo(cardBack, 12, 20, C.PCH4); pxTo(cardBack, 13, 19, C.PCH4);
    pxTo(cardBack, 12, 21, C.PCH3);
  }

  // Front card: cute chubby songbird (ウグイス) perched on plum twig + flower
  function buildBirdCard() {
    initCardFrame(cardFront);
    // Soft green & sky paper decorative lines (no text!)
    lineTo(cardFront, 7, 11, 16, 11, C.PPR0);
    lineTo(cardFront, 18, 11, 23, 11, C.GR4);
    // Little plum twig curving diagonally across bottom
    lineTo(cardFront, 6, 32, 16, 29, C.TWG1);
    lineTo(cardFront, 16, 29, 25, 25, C.TWG1);
    lineTo(cardFront, 6, 33, 16, 30, C.TWG0);
    lineTo(cardFront, 16, 30, 25, 26, C.TWG0);
    pxTo(cardFront, 12, 30, C.TWG2); pxTo(cardFront, 20, 26, C.TWG2);
    // Cute pink plum blossom at right end of twig
    for (const [bx, by] of [[21, 22], [23, 24], [21, 26], [19, 24]]) {
      discTo(cardFront, bx, by, 1.5, 1.5, () => C.BLM1);
    }
    pxTo(cardFront, 21, 24, C.BK2);
    pxTo(cardFront, 21, 21, C.BLM2);
    // Little pale bud
    pxTo(cardFront, 9, 29, C.BLM0); pxTo(cardFront, 9, 28, C.BLM1);
    // Cute chubby green bush warbler perched center-left facing right
    // Tail feathers pointing left-down
    lineTo(cardFront, 8, 25, 12, 23, C.BRD0);
    lineTo(cardFront, 7, 24, 12, 22, C.BRD1);
    lineTo(cardFront, 8, 23, 11, 22, C.BRD2);
    // Feet gripping twig
    pxTo(cardFront, 14, 28, C.BK0); pxTo(cardFront, 14, 29, C.BK1);
    pxTo(cardFront, 17, 27, C.BK0); pxTo(cardFront, 17, 28, C.BK1);
    // Plump oval body
    discTo(cardFront, 15, 22, 5.2, 4.6, (x, y, u, v) => {
      if (v > 0.25 && u > -0.25) return v > 0.55 ? C.BLY1 : C.BLY2;
      const l = -0.4 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return l > 0.72 ? C.BRD3 : l > 0.45 ? C.BRD2 : l > 0.2 ? C.BRD1 : C.BRD0;
    });
    // Cute round head slightly up-right
    discTo(cardFront, 18, 17, 4.0, 3.6, (x, y, u, v) => {
      const l = -0.4 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return l > 0.72 ? C.BRD3 : l > 0.42 ? C.BRD2 : l > 0.15 ? C.BRD1 : C.BRD0;
    });
    // Wing feather curve
    discTo(cardFront, 13.5, 22.5, 3.0, 1.8, (x, y, u, v) => v < 0 ? C.BRD2 : C.BRD0);
    // Cute cream cheek patch + dark eye + white glint + rosy blush
    pxTo(cardFront, 19, 17, C.BLY2);
    pxTo(cardFront, 18, 18, C.BLY2);
    pxTo(cardFront, 19, 16, C.K); pxTo(cardFront, 20, 16, C.K);
    pxTo(cardFront, 19, 15, C.WHT);
    pxTo(cardFront, 18, 19, C.PCH2);
    // Little golden beak pointing right
    pxTo(cardFront, 22, 16, C.BK1);
    pxTo(cardFront, 23, 17, C.BK2);
    pxTo(cardFront, 22, 17, C.BK0);
    // Outline around bird silhouette for readability
    const isBird = (v) => v === C.BRD0 || v === C.BRD1 || v === C.BRD2 || v === C.BRD3 || v === C.BLY1 || v === C.BLY2 || v === C.BK1 || v === C.BK2;
    const copy = cardFront.slice();
    for (let y = 12; y < 29; y++) {
      for (let x = 6; x < 26; x++) {
        const i = y * CW + x;
        if (isBird(copy[i]) || copy[i] === C.K || copy[i] === C.WHT || copy[i] === C.PCH2) continue;
        if (copy[i] === C.BLM0 || copy[i] === C.BLM1 || copy[i] === C.BLM2 || copy[i] === C.TWG0 || copy[i] === C.TWG1) continue;
        if (isBird(copy[i - 1]) || isBird(copy[i + 1]) || isBird(copy[i - CW]) || isBird(copy[i + CW])) {
          cardFront[i] = C.BRD0;
        }
      }
    }
    // Musical twinkle dot near beak
    pxTo(cardFront, 25, 13, C.GLD);
    pxTo(cardFront, 25, 14, C.BK2);
  }

  buildPeachCard();
  buildBirdCard();

  function blitRotatedCard(buf, cx, cy, angle, depth, castShadowToLayer) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    // Optional cast shadow on underlying pixels
    if (castShadowToLayer) {
      for (let y = 3; y < N - 3; y++) {
        for (let x = 3; x < N - 3; x++) {
          const dx = (x - castShadowToLayer.ox) - cx;
          const dy = (y - castShadowToLayer.oy) - cy;
          const u = Math.round(dx * ca + dy * sa + CW * 0.5);
          const v = Math.round(-dx * sa + dy * ca + CH * 0.5);
          if (u >= 0 && u < CW && v >= 0 && v < CH && buf[v * CW + u]) {
            const i = y * N + x;
            if (main[i] === C.PPR2 || main[i] === C.PPR3 || main[i] === C.PPR1) main[i] = C.PPR0;
            else if (main[i] === C.GR2 || main[i] === C.GR3 || main[i] === C.GR4) main[i] = C.GR0;
          }
        }
      }
    }
    // Cardboard edge thickness
    layer.fill(0);
    for (let d = depth; d >= 1; d--) {
      const col = d === depth ? C.EDG1 : C.EDG2;
      for (let y = 3; y < N - 3; y++) {
        for (let x = 3; x < N - 3; x++) {
          const dx = (x - d) - cx;
          const dy = (y - d) - cy;
          const u = Math.round(dx * ca + dy * sa + CW * 0.5);
          const v = Math.round(-dx * sa + dy * ca + CH * 0.5);
          if (u >= 0 && u < CW && v >= 0 && v < CH && buf[v * CW + u]) {
            layer[y * N + x] = col;
          }
        }
      }
    }
    // Card face
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - cx, dy = y - cy;
        const u = Math.round(dx * ca + dy * sa + CW * 0.5);
        const v = Math.round(-dx * sa + dy * ca + CH * 0.5);
        if (u >= 0 && u < CW && v >= 0 && v < CH) {
          const c = buf[v * CW + u];
          if (c) layer[y * N + x] = c;
        }
      }
    }
    // Outline and composite onto main
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = C.K;
        }
      }
    }
  }

  function accentLine(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      if (x >= 2 && x < N - 2 && y >= 2 && y < N - 2) layer[y * N + x] = col;
    }
  }

  function draw(t) {
    main.fill(0);

    // Back card (peach) rests steadily left-up with subtle sympathetic wiggle
    const backTilt = -0.15 + Math.sin(t / FRAMES * Math.PI * 2) * 0.015;
    blitRotatedCard(cardBack, 25, 29, backTilt, 2, null);

    // Front card (songbird) snaps/bounces briskly upward!
    let hop = 0, tiltAdd = 0, popAccent = 0;
    if (t >= 8 && t < 24) {
      const u = (t - 8) / 16;
      if (u < 0.16) {
        hop = (u / 0.16) * 1.8;
        tiltAdd = -0.04;
      } else if (u < 0.52) {
        const s = (u - 0.16) / 0.36;
        hop = 1.8 - Math.sin(s * Math.PI * 0.5) * 7.5;
        tiltAdd = 0.08 * Math.sin(s * Math.PI);
        popAccent = s > 0.18 && s < 0.85 ? 1 : 0;
      } else {
        const s = (u - 0.52) / 0.48;
        hop = -5.7 + s * 5.7 - Math.sin(s * Math.PI * 2) * 1.2 * (1 - s);
        tiltAdd = 0.03 * (1 - s);
      }
    } else if (t >= 30 && t < 40) {
      const u = (t - 30) / 10;
      hop = -Math.sin(u * Math.PI) * 2.5;
      tiltAdd = Math.sin(u * Math.PI) * 0.025;
    }

    const shOff = Math.max(1, Math.round(3 - hop * 0.45));
    blitRotatedCard(cardFront, 41, 35 + hop, 0.13 + tiltAdd, 2, { ox: shOff, oy: shOff + 2 });

    // Little crisp pop motion ticks & sparkle around front card when it jumps!
    if (popAccent) {
      layer.fill(0);
      accentLine(54, 12, 57, 9, C.GLD);
      accentLine(56, 17, 59, 16, C.WHT);
      accentLine(49, 10, 50, 7, C.GLD);
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, 0], [1, 0], [0, -1], [0, 1]]) {
        layer[(12 + dy) * N + (31 + dx)] = (Math.abs(dx) === 2 || Math.abs(dy) === 2) ? C.GLD : C.WHT;
      }
      layer[12 * N + 31] = C.WHT;
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (layer[i]) { main[i] = layer[i]; continue; }
          if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = C.K;
        }
      }
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_karuta_cards_16bit;
},
function(){
const play_claw_machine_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#1e1a2c"),
    ST0: rgb("#2d3952"),
    ST1: rgb("#52668a"),
    ST2: rgb("#879ec0"),
    ST3: rgb("#c2d4ea"),
    ST4: rgb("#eef6ff"),
    WHT: rgb("#ffffff"),
    DK0: rgb("#1f2333"),
    DK1: rgb("#3b4157"),
    DK2: rgb("#606a82"),
    RUB0: rgb("#2b1c2d"),
    RUB1: rgb("#5e364f"),
    LED0: rgb("#b85d14"),
    LED1: rgb("#ffad2b"),
    LED2: rgb("#fff09e"),
    PK0: rgb("#7d1f4b"),
    PK1: rgb("#bd336e"),
    PK2: rgb("#ea5c99"),
    PK3: rgb("#ff94c2"),
    PK4: rgb("#ffd1e5"),
    CL0: rgb("#a8c0db"),
    CL1: rgb("#d6e6f7"),
    CL2: rgb("#f0f7ff"),
    TOY1: rgb("#ffcf52"),
    TOY2: rgb("#ffea9e"),
    STR: rgb("#ffe875"),
    SEAM: rgb("#f0edf2")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d2) : fn);
      }
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
      }
    }
  }

  function capsuleSeg(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const xMin = Math.floor(Math.min(x0, x1) - r);
    const xMax = Math.ceil(Math.max(x0, x1) + r);
    const yMin = Math.floor(Math.min(y0, y1) - r);
    const yMax = Math.ceil(Math.max(y0, y1) + r);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          const l = (-0.55 * ex - 0.72 * ey) / Math.max(0.5, r);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 1) * 0.5 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }

  function flushLayer(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.STR : C.WHT);
      px(cx, cy + i, Math.abs(i) === r ? C.STR : C.WHT);
    }
    px(cx, cy, C.WHT);
  }

  function drawProng(ox, oy, side, spread, grip, back) {
    // Articulated upper arm + elbow joint + curved lower jaw + rubber tip
    const ramp = back ? [C.ST0, C.ST0, C.ST1, C.ST2] : [C.ST0, C.ST1, C.ST2, C.ST3, C.ST4];
    const ex = ox + side * (12 + spread * 5);
    const ey = oy + 10 - spread * 2;
    const kx = ox + side * (15 + spread * 4);
    const ky = oy + 20 + grip * 1.5;
    const tx = ox + side * (7.5 + spread * 4);
    const ty = oy + 27 + grip;

    capsuleSeg(ox, oy, ex, ey, back ? 1.8 : 2.3, ramp);
    capsuleSeg(ex, ey, kx, ky, back ? 1.7 : 2.2, ramp);
    capsuleSeg(kx, ky, tx, ty, back ? 1.6 : 2.0, ramp);

    // Joint bolt rivets
    ell(ex, ey, back ? 1.6 : 2.1, back ? 1.6 : 2.1, (x, y, u, v) => v < 0 ? C.DK2 : C.DK0);
    px(ex - (back ? 0 : 1), ey - 1, C.ST3);
    ell(kx, ky, back ? 1.4 : 1.9, back ? 1.4 : 1.9, (x, y, u, v) => v < 0 ? C.DK2 : C.DK0);
    // Rubber grip pad clutching the capsule
    ell(tx, ty, 2.3, 1.8, (x, y, u, v) => v < 0 ? C.RUB1 : C.RUB0);
  }

  function drawCapsule(cx, cy, sqX, sqY, glintShift) {
    const rx = 11.2 * sqX, ry = 10.6 * sqY;
    // Translucent frosted upper dome + toy silhouette inside
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d2));
        if (v < 0.04) {
          // Frosted clear top dome with bright curved glass highlights
          let col = l > 0.8 ? C.CL2 : l > 0.45 ? C.CL1 : C.CL0;
          // Subtle inner prize star/sphere glimpsed through dome
          if (Math.hypot(u - 0.05, v + 0.25) < 0.45) {
            col = l > 0.55 ? C.TOY2 : C.TOY1;
          }
          // Soft pink bounce reflection near bottom seam of dome
          if (v > -0.18 && l < 0.72) col = C.PK4;
          // Curved bright glossy arc highlight
          if (Math.hypot(u + 0.35 - glintShift * 0.08, v + 0.42) < 0.22 && u < 0.05) col = C.WHT;
          if (Math.abs(Math.hypot(u, v) - 0.72) < 0.09 && u < -0.2 && v < -0.2) col = C.WHT;
          px(x, y, col);
        } else if (v >= 0.04 && v < 0.16) {
          // Crisp plastic locking rim band
          px(x, y, l > 0.4 ? C.WHT : C.SEAM);
        } else {
          // Glossy vibrant pink lower shell
          let col = C.PK0;
          if (l > 0.84) col = C.PK4;
          else if (l > 0.60) col = C.PK3;
          else if (l > 0.34) col = C.PK2;
          else if (l > 0.12) col = C.PK1;
          px(x, y, col);
        }
      }
    }
    // Crisp lower rim specular dots
    px(cx - 5, cy + 5, C.PK4);
    px(cx - 6, cy + 4, C.PK3);
    px(cx + 6, cy + 2, C.PK3);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    // Vertical bobbing & gentle swinging as crane lifts & rocks the pink capsule
    const bob = Math.sin(ph) * 3.8;
    const sway = Math.round(Math.sin(ph * 0.5) * 0); // Use smooth periodic 1-cycle sway!
    const swing = Math.sin(ph + 0.8) * 2.2;
    const cx = 34 + swing;
    const hubY = 23 + bob;
    // Claws slightly squeeze & hold capsule snugly
    const squeeze = 0.5 + 0.5 * Math.sin(ph - 0.7);
    const spread = (1 - squeeze) * 0.25;
    const capY = hubY + 23.5 - squeeze * 0.8;
    const sqX = 1 + squeeze * 0.03;
    const sqY = 1 - squeeze * 0.03;

    // 1. Rear middle prong behind capsule (for unmistakable 3-prong depth!)
    // Draw rear stem slightly left-center
    capsuleSeg(cx, hubY + 2, cx - 1, hubY + 13, 1.8, [C.ST0, C.ST1, C.ST2]);
    ell(cx - 1, hubY + 13, 1.7, 1.7, C.DK0);
    capsuleSeg(cx - 1, hubY + 13, cx - 0.5, hubY + 21, 1.6, [C.ST0, C.ST1]);
    flushLayer(C.K);

    // 2. Top pulley anchor ring & hanging steel cable (never touches y=0!)
    // Anchor block starts safely at y=4
    rect(30, 5, 9, 4, (x, y, i) => i < 2 ? C.DK2 : i > 6 ? C.DK0 : C.DK1);
    rect(31, 6, 7, 1, C.ST3);
    // Steel braided cable swaying slightly to hub
    const segN = Math.max(1, Math.round(hubY - 12));
    for (let i = 0; i <= segN; i++) {
      const u = i / segN;
      const kx = 34 + swing * (u * u);
      const ky = 9 + i;
      px(kx - 1, ky, C.ST0);
      px(kx, ky, (i % 3 === 0) ? C.ST4 : C.ST2);
      px(kx + 1, ky, C.ST1);
    }
    flushLayer(C.K);

    // 3. Cute pink prize capsule held securely
    drawCapsule(cx, capY, sqX, sqY, Math.sin(ph));
    flushLayer(C.K);

    // 4. Left & right gleaming silver front prongs gripping the capsule sides
    drawProng(cx - 5, hubY + 5, -1, spread, 0, false);
    drawProng(cx + 5, hubY + 5, 1, spread, 0, false);
    flushLayer(C.K);

    // 5. Cylindrical chrome crane motor housing & amber indicator LED
    // Upper sleeve
    rect(cx - 5, hubY - 9, 10, 6, (x, y, i) => i < 2 ? C.ST1 : i < 4 ? C.ST4 : i < 7 ? C.ST3 : i < 9 ? C.ST1 : C.ST0);
    // Dark collar ring
    rect(cx - 7, hubY - 3, 14, 2, (x, y, i) => i < 3 ? C.DK2 : i > 10 ? C.DK0 : C.DK1);
    // Main round bevelled hub drum
    rect(cx - 9, hubY - 1, 18, 9, (x, y, i, j) => {
      if (j === 0 || j === 8) return C.ST0;
      if (i < 2) return C.ST1;
      if (i < 5) return C.ST4;
      if (i < 10) return C.ST3;
      if (i < 14) return C.ST2;
      if (i < 16) return C.ST1;
      return C.ST0;
    });
    // Rounded corners
    px(cx - 9, hubY - 1, 0); px(cx + 8, hubY - 1, 0);
    px(cx - 9, hubY + 7, 0); px(cx + 8, hubY + 7, 0);
    // Side bolt pivot caps
    ell(cx - 5, hubY + 4, 1.8, 1.8, C.DK1);
    px(cx - 5, hubY + 3, C.ST3);
    ell(cx + 5, hubY + 4, 1.8, 1.8, C.DK1);
    px(cx + 5, hubY + 3, C.ST3);
    // Center glowing amber LED
    const ledOn = Math.sin(ph * 2) > 0;
    ell(cx, hubY + 3, 1.5, 1.5, ledOn ? C.LED2 : C.LED1);
    px(cx, hubY + 3, ledOn ? C.WHT : C.LED2);
    flushLayer(C.K);

    // 6. Sparkles around capsule grip when squeezed tight
    const sp1 = Math.max(0, Math.round(squeeze * 3 - 0.3));
    if (sp1 > 0) {
      drawStar(cx + 15, capY - 7, sp1);
      if (sp1 >= 2) drawStar(cx - 16, capY - 3, sp1 - 1);
      flushLayer(C.K);
    }
    void sway;
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_claw_machine_16bit;
},
function(){
const play_arcade_button_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#1a1524"),
    BZ0: rgb("#1b1a29"),
    BZ1: rgb("#2d2f45"),
    BZ2: rgb("#484c6b"),
    BZ3: rgb("#6d7599"),
    BZ4: rgb("#9ca6c7"),
    TH0: rgb("#29202e"),
    TH1: rgb("#4a3a4a"),
    TH2: rgb("#705c6c"),
    GLD0: rgb("#8f621e"),
    GLD1: rgb("#cc952e"),
    RD0: rgb("#5c091e"),
    RD1: rgb("#8f1024"),
    RD2: rgb("#c41c2c"),
    RD3: rgb("#ed3437"),
    RD4: rgb("#ff6954"),
    RD5: rgb("#ffaa80"),
    RD6: rgb("#ffebd1"),
    GLOW1: rgb("#ff853d"),
    GLOW2: rgb("#ffc663"),
    GLOW3: rgb("#fff5c2"),
    WHT: rgb("#ffffff"),
    CAV: rgb("#140d1a")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function ellRing(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.GLOW2 : C.GLOW3);
      px(cx, cy + i, Math.abs(i) === r ? C.GLOW2 : C.GLOW3);
    }
    px(cx, cy, C.WHT);
  }

  function drawArcTick(cx, cy, r, ang, len, col) {
    for (let k = 0; k < len; k++) {
      px(cx + Math.cos(ang) * (r + k), cy + Math.sin(ang) * (r + k) * 0.72, col);
    }
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    // Arcade press curve: rests high -> brisk push down -> bright flash hold -> spring rebound!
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
      if (press < -0.16) press = -0.16;
      glow = Math.max(0, 1 - u * 1.3);
    } else {
      // Gentle idle LED breathing shimmer
      glow = 0.08 + 0.08 * Math.sin((t / FRAMES) * Math.PI * 2);
    }

    const cx = 34;
    const baseY = 44;

    // 1. Underside mounting barrel collar (visible below dark bezel flange for 3D solidity!)
    for (let y = baseY + 2; y <= baseY + 12; y++) {
      const prog = (y - (baseY + 2)) / 10;
      const rx = 20 - prog * 1.8;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx;
        const v = (y - (baseY + 2)) / 10;
        const d = u * u + v * v;
        if (Math.abs(u) <= 1 && (y < baseY + 6 || Math.hypot(u, (y - (baseY + 5)) / 7.5) <= 1.02)) {
          let col = C.TH1;
          if (y === baseY + 5 || y === baseY + 9) col = C.TH0;
          else if (u < -0.55) col = C.TH2;
          else if (u > 0.52) col = C.TH0;
          // Little metallic connector lug gleam peeking out right/bottom
          if (y > baseY + 8 && Math.abs(u) < 0.25) col = C.GLD1;
          else if (y > baseY + 9 && Math.abs(u) < 0.25) col = C.GLD0;
          px(x, y, col);
          void d;
        }
      }
    }
    flush(C.K);

    // 2. Chunky glossy black outer bezel ring (Sanwa snap-in collar)
    // Outer wall thickness (y=36..48)
    for (let y = baseY - 12; y <= baseY + 8; y++) {
      for (let x = cx - 26; x <= cx + 26; x++) {
        const u = (x - cx) / 26;
        const vLow = (y - baseY) / 14.2;
        if (y >= baseY - 5 && u * u + vLow * vLow <= 1) {
          let col = C.BZ1;
          if (u < -0.62) col = C.BZ3;
          else if (u < -0.25) col = C.BZ2;
          else if (u > 0.55) col = C.BZ0;
          if (y === baseY + 5 && u < -0.1) col = C.BZ2;
          if (u * u + vLow * vLow > 0.87) col = C.BZ0;
          px(x, y, col);
        }
      }
    }
    // Top flat lip of bezel ring
    ellRing(cx, baseY - 6, 26, 14.2, (x, y, u, v, d2) => {
      if (d2 > 0.90) return C.BZ0;
      const l = -0.55 * u - 0.65 * v;
      // Subtle red rim bounce glow when button lights up!
      if (glow > 0.45 && d2 < 0.64 && d2 > 0.48) return glow > 0.7 ? C.RD4 : C.RD2;
      if (l > 0.45) return C.BZ4;
      if (l > 0.12) return C.BZ3;
      if (l > -0.28) return C.BZ2;
      return C.BZ1;
    });
    // Dark circular recessed socket well inside the bezel
    ellRing(cx, baseY - 5.5, 19.6, 10.6, (x, y, u, v) => {
      return v < 0 ? C.CAV : C.BZ0;
    });
    flush(C.K);

    // 3. Red plunger cylinder body & domed glossy top cap!
    const btnY = baseY - 14 + Math.round(press * 7.0);
    const botY = baseY - 5;

    // Glowing bottom rim ring inside socket when pressed
    if (glow > 0.4) {
      ellRing(cx, baseY - 5.2, 19.0, 10.0, (x, y, u, v, d2) => {
        if (d2 > 0.78 && d2 < 0.98) return glow > 0.7 ? C.GLOW2 : C.RD4;
        return 0;
      });
    }

    // Side wall of red plunger cylinder
    for (let y = btnY; y <= botY + 3; y++) {
      for (let x = cx - 18; x <= cx + 18; x++) {
        const u = (x - cx) / 18;
        const vBot = (y - botY) / 9.2;
        if (y >= btnY && (y <= botY || u * u + vBot * vBot <= 1)) {
          let col = C.RD2;
          if (u < -0.68) col = C.RD1;
          else if (u < -0.35) col = C.RD4;
          else if (u < 0.15) col = C.RD3;
          else if (u < 0.58) col = C.RD2;
          else col = C.RD0;
          if (glow > 0.5) {
            if (col === C.RD3) col = C.RD4;
            else if (col === C.RD2) col = C.RD3;
            else if (col === C.RD4) col = C.RD5;
          }
          // Vertical plastic sheen streak left side
          if (u > -0.58 && u < -0.38) col = glow > 0.5 ? C.GLOW3 : C.RD5;
          if (y === botY && Math.abs(u) < 0.95) col = glow > 0.5 ? C.GLOW1 : C.RD1;
          px(x, y, col);
        }
      }
    }

    // Top convex red dome face
    ellRing(cx, btnY, 18.2, 9.8, (x, y, u, v, d2) => {
      const z = Math.sqrt(Math.max(0, 1 - d2));
      const l = -0.42 * u - 0.52 * v + 0.74 * z + glow * 0.28;
      let col = C.RD1;
      if (l > 1.05) col = C.GLOW3;
      else if (l > 0.88) col = C.RD6;
      else if (l > 0.70) col = C.RD5;
      else if (l > 0.50) col = C.RD4;
      else if (l > 0.30) col = C.RD3;
      else if (l > 0.12) col = C.RD2;
      // Subtle classic inner concave rim groove ring
      if (d2 > 0.66 && d2 < 0.77) {
        col = l > 0.55 ? C.RD3 : C.RD1;
      }
      // Curved top-left mirror gloss crescent!
      if (Math.abs(Math.hypot(u * 0.95, v * 1.1) - 0.56) < 0.12 && u < 0.1 && v < 0.05) {
        col = glow > 0.5 ? C.WHT : C.RD6;
      }
      return col;
    });
    // Crisp specular highlight spark dot
    px(cx - 8, btnY - 4, C.WHT);
    px(cx - 7, btnY - 4, C.WHT);
    px(cx - 8, btnY - 3, C.RD6);
    flush(C.K);

    // 4. Crisp outer bezel rim flash & comic press glow rays when pushed!
    if (glow > 0.45) {
      const len = glow > 0.78 ? 5 : 3;
      const col = glow > 0.78 ? C.GLOW3 : C.GLOW2;
      drawArcTick(cx, btnY - 1, 21, -Math.PI * 0.82, len, col);
      drawArcTick(cx, btnY - 1, 21, -Math.PI * 0.50, len + 1, col);
      drawArcTick(cx, btnY - 1, 21, -Math.PI * 0.18, len, col);
      drawArcTick(cx, btnY + 1, 23, -Math.PI * 0.94, len - 1, C.GLOW1);
      drawArcTick(cx, btnY + 1, 23, -Math.PI * 0.06, len - 1, C.GLOW1);
      drawStar(cx + 19, btnY - 10, glow > 0.75 ? 3 : 2);
      drawStar(cx - 21, btnY - 9, glow > 0.75 ? 2 : 1);
      flush(C.K);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_arcade_button_16bit;
},
function(){
const med_medical_chart_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#171b2b"),
    BL0: rgb("#0f2852"),
    BL1: rgb("#1b4585"),
    BL2: rgb("#2c6bc0"),
    BL3: rgb("#559ae6"),
    BL4: rgb("#93caf7"),
    ST0: rgb("#37445c"),
    ST1: rgb("#667a9c"),
    ST2: rgb("#9fb2cf"),
    ST3: rgb("#d5e2f2"),
    WHT: rgb("#ffffff"),
    PP0: rgb("#aebccf"),
    PP1: rgb("#d4deeb"),
    PP2: rgb("#edf2f7"),
    PP3: rgb("#fafcff"),
    LN1: rgb("#9eb2c9"),
    LN2: rgb("#7d94b0"),
    ECG: rgb("#3085bf"),
    RD0: rgb("#6e1022"),
    RD1: rgb("#ad1830"),
    RD2: rgb("#e03140"),
    RD3: rgb("#ff6e6e"),
    RD4: rgb("#ffc2b8"),
    GR0: rgb("#0e3829"),
    GR1: rgb("#1b6344"),
    GR2: rgb("#309961"),
    GR3: rgb("#62c982"),
    GR4: rgb("#b0f0bc"),
    GLD: rgb("#ffe875"),
    GLD2: rgb("#fff7cc")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) px(x, y, typeof fn === "function" ? fn(x, y, x - x0, y - y0) : fn);
      }
    }
  }

  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.GLD : C.GLD2);
      px(cx, cy + i, Math.abs(i) === r ? C.GLD : C.GLD2);
    }
    px(cx, cy, C.WHT);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const curl = 2.0 + Math.sin(ph) * 2.5;
    const shine = ((t % 48) / 48) * 38 - 10;

    // 1. Chunky blue plastic clipboard backing (rounded corners + right/bottom 3D lip)
    rrect(13, 12, 38, 49, 4, (x, y, i, j) => {
      if (i > 34 || j > 45) return C.BL0;
      return C.BL1;
    });
    rrect(11, 10, 38, 49, 4, (x, y, i, j) => {
      if (i === 0 || j === 0) return C.BL4;
      if (i === 1 || j === 1) return C.BL3;
      if (i >= 36 || j >= 47) return C.BL0;
      const g = (i / 38) * 0.4 + (j / 49) * 0.6;
      return g < 0.35 ? C.BL3 : g < 0.72 ? C.BL2 : C.BL1;
    });
    // Cast shadow onto board under sheets
    rrect(16, 15, 31, 41, 1, C.BL0);
    flush(C.K);

    // 2. Stacked medical sheets (under-sheet slightly peeking left/bottom)
    rrect(14, 15, 30, 40, 0, (x, y, i, j) => (j > 37 || i > 27) ? C.PP0 : C.PP1);
    flush(C.K);

    // Main top medical sheet with animated curled bottom-right corner!
    const px0 = 15, py0 = 14, pw = 30, phh = 40;
    const curlSz = Math.round(5 + curl * 1.4);
    for (let y = py0; y < py0 + phh; y++) {
      for (let x = px0; x < px0 + pw; x++) {
        const i = x - px0, j = y - py0;
        const fromBR = (pw - 1 - i) + (phh - 1 - j);
        if (fromBR < curlSz) continue; // Cut away curled corner revealing sheet shadow beneath!
        let col = (i / pw) * 0.35 + (j / phh) * 0.65 < 0.4 ? C.WHT : C.PP3;
        if (j < 2) col = C.PP1; // Clip shadow
        if (i === 0) col = C.WHT;
        if (i === pw - 1 || j === phh - 1) col = C.PP1;
        // Soft shadow right next to curled fold crease
        if (fromBR < curlSz + 2) col = C.PP0;
        else if (fromBR < curlSz + 3) col = C.PP1;
        px(x, y, col);
      }
    }
    // Draw the folded-up paper triangle corner flap!
    const bx = px0 + pw - 1, by = py0 + phh - 1;
    for (let dy = 0; dy <= curlSz; dy++) {
      for (let dx = 0; dx <= curlSz; dx++) {
        if (dx + dy <= curlSz) {
          const fx = bx - curlSz + dx;
          const fy = by - curlSz + dy;
          if (dx + dy < curlSz) {
            px(fx, fy, (dx + dy) < 2 ? C.PP2 : C.PP1);
          } else {
            px(fx, fy, C.PP0);
          }
        }
      }
    }
    // Subtle corner lift pixel highlight
    px(bx - curlSz + 1, by - 1, C.WHT);

    // 3. Raised glossy RED CROSS medical symbol (centered upper-mid)
    const cx = 30, cy = 24;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) <= 2 || Math.abs(dy) <= 2) {
          const isEdge = Math.abs(dx) === 5 || Math.abs(dy) === 5 || (Math.abs(dx) === 2 && Math.abs(dy) >= 2) || (Math.abs(dy) === 2 && Math.abs(dx) >= 2);
          const diag = dx + dy;
          let col = C.RD2;
          if (dx < 0 && dy < 0) col = C.RD3;
          if (dx === -1 && dy === -4) col = C.RD4;
          if (dy === 5 || dx === 5 || (dx === 2 && dy > 2) || (dy === 2 && dx > 2)) col = C.RD0;
          else if (dx + dy > 4) col = C.RD1;
          // Animated glowing shine band sweeping diagonally over cross
          if (Math.abs(diag - (shine - 14)) < 1.8) col = C.RD4;
          else if (Math.abs(diag - (shine - 14)) < 2.8) col = C.RD3;
          px(cx + dx, cy + dy, col);
          void isEdge;
        }
      }
    }
    // Subtle dark chromatic rim around cross for crisp relief
    px(cx - 2, cy - 6, C.RD0); px(cx - 1, cy - 6, C.RD0); px(cx, cy - 6, C.RD0); px(cx + 1, cy - 6, C.RD0); px(cx + 2, cy - 6, C.RD0);
    px(cx - 6, cy - 2, C.RD0); px(cx - 6, cy - 1, C.RD0); px(cx - 6, cy, C.RD0); px(cx - 6, cy + 1, C.RD0); px(cx - 6, cy + 2, C.RD0);

    // 4. Clean non-text medical chart markings (check boxes, ruled lines, heartbeat zigzag!)
    // Small ECG heartbeat line graph box
    for (let x = 18; x <= 41; x++) px(x, 34, C.PP1);
    seg(18, 35, 22, 35, C.ECG);
    seg(22, 35, 24, 32, C.ECG);
    seg(24, 32, 26, 38, C.ECG);
    seg(26, 38, 28, 33, C.ECG);
    seg(28, 33, 30, 35, C.ECG);
    seg(30, 35, 41, 35, C.ECG);
    // Tiny ruled lines & check boxes (NO text/letters!)
    for (const ry of [41, 45, 49]) {
      // Check box outline
      px(18, ry, C.LN2); px(19, ry, C.LN2); px(20, ry, C.LN2);
      px(18, ry + 1, C.LN2); px(20, ry + 1, C.LN2);
      px(18, ry + 2, C.LN2); px(19, ry + 2, C.LN2); px(20, ry + 2, C.LN2);
      if (ry === 41) { px(19, ry + 1, C.GR2); px(20, ry, C.GR2); px(21, ry - 1, C.GR3); }
      if (ry === 45) { px(19, ry + 1, C.GR2); }
      // Horizontal data bars
      const wEnd = ry === 49 ? 33 : 41;
      for (let x = 23; x <= wEnd; x++) px(x, ry + 1, C.LN1);
      if (ry === 41) for (let x = 23; x <= 32; x++) px(x, ry + 1, C.LN2);
    }
    flush(C.K);

    // 5. Metallic chrome spring clip at top center
    // Arch handle
    rrect(24, 5, 12, 6, 3, (x, y, i, j) => j < 2 ? C.ST3 : j < 4 ? C.ST2 : C.ST0);
    // Inner cutout
    rrect(27, 7, 6, 2, 1, C.K);
    // Main wide clamping bar
    rrect(19, 9, 22, 8, 2, (x, y, i, j) => {
      if (j === 0) return C.WHT;
      if (j === 1 || j === 2) return C.ST3;
      if (j === 3 || j === 4) return C.ST2;
      if (j === 5 || j === 6) return C.ST1;
      return C.ST0;
    });
    // Left/right metallic rivets
    px(22, 13, C.ST0); px(22, 12, C.ST3);
    px(37, 13, C.ST0); px(37, 12, C.ST3);
    // Bottom clamping jaw lip sheen
    for (let x = 21; x <= 38; x++) px(x, 16, C.ST0);
    flush(C.K);

    // 6. Sleek green medical pen clipped diagonally/vertically along right edge!
    const pxPen = 49;
    // Slight pen gleam position
    const penGleam = Math.round(((t % 48) / 48) * 32) + 18;
    // Pen top clicker button
    rrect(pxPen, 16, 5, 4, 1, (x, y, i) => i < 2 ? C.ST3 : i < 4 ? C.ST2 : C.ST0);
    // Pen body barrel
    for (let y = 20; y <= 46; y++) {
      for (let i = 0; i < 6; i++) {
        let col = i === 0 ? C.GR3 : i === 1 ? C.GR4 : i === 2 ? C.GR3 : i === 3 ? C.GR2 : i === 4 ? C.GR1 : C.GR0;
        if (Math.abs(y - penGleam) <= 1 && i <= 2) col = C.WHT;
        // White grip ring stripes
        if (y === 41 || y === 43) col = i < 3 ? C.WHT : C.PP1;
        px(pxPen - 1 + i, y, col);
      }
    }
    // Chrome pocket clip overlapping pen & blue board edge
    rrect(pxPen - 3, 21, 3, 14, 1, (x, y, i) => i === 0 ? C.ST3 : i === 1 ? C.ST2 : C.ST0);
    px(pxPen - 3, 35, C.ST3);
    // Conical silver tip at bottom
    px(pxPen, 47, C.ST3); px(pxPen + 1, 47, C.ST2); px(pxPen + 2, 47, C.ST1); px(pxPen + 3, 47, C.ST0);
    px(pxPen + 1, 48, C.ST3); px(pxPen + 2, 48, C.ST0);
    px(pxPen + 1, 49, C.GR0); px(pxPen + 2, 49, C.GR0);
    flush(C.K);

    // 7. Sparkling red-cross healing star glint
    const spR = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 6) % 48) / 6)];
    if (spR > 0) {
      drawStar(36, 18, spR);
      flush(C.K);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_medical_chart_16bit;
},
function(){
const med_eye_drops_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#162133"),
    GL0: rgb("#3b73a8"),
    GL1: rgb("#6cb2e6"),
    GL2: rgb("#a6dcf7"),
    GL3: rgb("#d8f3ff"),
    WHT: rgb("#ffffff"),
    LQ0: rgb("#165b9c"),
    LQ1: rgb("#2a8cd9"),
    LQ2: rgb("#55bff2"),
    LQ3: rgb("#9ee6ff"),
    LQ4: rgb("#e0f9ff"),
    CP0: rgb("#12396e"),
    CP1: rgb("#1f60ad"),
    CP2: rgb("#3c90e6"),
    CP3: rgb("#7cc0fc"),
    CP4: rgb("#c4e6ff"),
    NZ0: rgb("#6486ad"),
    NZ1: rgb("#a8c8e8"),
    NZ2: rgb("#e0f0ff"),
    LBL0: rgb("#d1e0ed"),
    LBL1: rgb("#f0f7fc"),
    CR0: rgb("#237acc"),
    CR1: rgb("#4ea8f0"),
    SPK: rgb("#fff5bd")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.GL2 : C.WHT);
      px(cx, cy + i, Math.abs(i) === r ? C.GL2 : C.WHT);
    }
    px(cx, cy, C.WHT);
  }

  // Tilted square rounded eye drops bottle local coordinates:
  // u along axis (-18 base .. +18 nozzle), v perpendicular (-11 .. +11)
  function drawBottle(cx, cy, ang, liquidWave) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - cx, dy = y - cy;
        // u goes from bottom (-18) to nozzle tip (+23), v goes -13..+13
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;

        // 1. Main rounded square translucent bottle body: u in [-17..9], v in [-12.5..12.5]
        let inBody = false;
        if (u >= -17 && u <= 9 && Math.abs(v) <= 12.6) {
          const rx = Math.max(0, Math.abs(u + 4) - 8.2);
          const ry = Math.max(0, Math.abs(v) - 7.8);
          if (Math.hypot(rx, ry) <= 4.8) inBody = true;
        }

        // 2. Shoulder collar ring: u in [9..13]
        const inNeck = u >= 9 && u <= 13.4 && Math.abs(v) <= 5.6;
        // 3. Tapered dropper nozzle tip: u in [13.4..21.5]
        const nzHalf = 4.2 - ((u - 13.4) / 8.1) * 2.4;
        const inNozzle = u > 13.4 && u <= 21.5 && Math.abs(v) <= nzHalf;

        if (inBody) {
          const edgeU = Math.max(0, Math.abs(u + 4) - 8.2);
          const edgeV = Math.max(0, Math.abs(v) - 7.8);
          const border = Math.hypot(edgeU, edgeV) > 3.2;

          // World-horizontal liquid level (liquid settles downward toward bottom-right corner!)
          const liqLevel = (y - cy) + Math.sin((x - cx) * 0.25 + liquidWave) * 0.8 + 1.5;
          const isLiquid = liqLevel > -2.5 && (u < 6.5 || v > -3);
          const isMeniscus = Math.abs(liqLevel + 2.5) < 1.1;

          // Clean white decorative label stripe along center-mid of square body (no text)
          const onLabel = u > -10 && u < 1.5 && Math.abs(v) < 9.2 && Math.abs(v) > -9.2 && v < 4.5 && v > -8.5;

          let col;
          if (border) {
            col = (v < -4 && u > -12) ? C.WHT : (v < 0 ? C.GL3 : (u < -8 || v > 6) ? C.GL0 : C.GL1);
          } else if (onLabel && Math.abs(u + 4.2) < 4.8 && v < 1.5) {
            // Crisp translucent label band with tiny blue drop emblem
            const lu = u + 4.2, lv = v + 3.2;
            const inDrop = (Math.abs(lu) < 2.2 && lv > -2 && lv < 2.2 && Math.hypot(lu, lv - 0.5) < 1.8);
            const inTip = (lu > -1.2 && lu < 1.2 && lv <= -0.5 && lv > -2.8 && Math.abs(lu) < (lv + 3) * 0.55);
            if (inDrop || inTip) col = lv < -0.5 ? C.CR1 : C.CR0;
            else col = (u < -7 || v > 0.2) ? C.LBL0 : C.LBL1;
          } else if (isMeniscus && u < 6.5) {
            col = C.LQ4;
          } else if (isLiquid) {
            const depth = Math.max(0, Math.min(1, (liqLevel + 2.5) / 16));
            col = depth < 0.22 ? C.LQ3 : depth < 0.55 ? C.LQ2 : depth < 0.85 ? C.LQ1 : C.LQ0;
            // Subtle inner bubble glint
            if (Math.hypot(u + 2, v - 5) < 1.6) col = C.LQ3;
            if (Math.hypot(u + 2.4, v - 4.4) < 0.8) col = C.WHT;
          } else {
            col = v < -3 ? C.GL3 : C.GL2;
          }
          // Bright curved glass specular streak along upper wall
          if (v < -7.2 && v > -10.5 && u > -13 && u < 5) col = C.WHT;
          else if (v < -5.8 && v > -7.2 && u > -12 && u < 4 && !onLabel) col = C.GL3;
          // Crisp cool rim along lower-left wall
          if (u < -14 && v > -5 && v < 8) col = C.GL0;
          px(x, y, col);
        } else if (inNeck) {
          let col = v < -2 ? C.NZ2 : v < 2 ? C.NZ1 : C.NZ0;
          if (Math.abs(u - 11.2) < 0.7) col = C.NZ0;
          if (v < -3.5) col = C.WHT;
          px(x, y, col);
        } else if (inNozzle) {
          let col = v < -0.6 ? C.NZ2 : v < 0.8 ? C.NZ1 : C.NZ0;
          if (u > 19.5) col = C.LQ3;
          if (v < -1.1 && u < 18.5) col = C.WHT;
          px(x, y, col);
        }
      }
    }
    flush(C.K);
  }

  // Cute detached translucent ribbed blue screw cap sitting bottom-left
  function drawCap(cx, cy) {
    // Bottom flare ring
    ell(cx, cy + 5, 7.6, 3.0, (x, y, u, v) => v > 0.3 ? C.CP0 : u < -0.3 ? C.CP3 : C.CP1);
    // Cylindrical body with subtle vertical grip ridges
    for (let y = cy - 6; y <= cy + 5; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        const u = (x - cx) / 7;
        const ridge = (Math.abs(x - cx) % 3 === 0);
        let col = C.CP2;
        if (u < -0.6) col = C.CP1;
        else if (u < -0.15) col = ridge ? C.CP4 : C.CP3;
        else if (u < 0.35) col = ridge ? C.CP3 : C.CP2;
        else col = ridge ? C.CP1 : C.CP0;
        if (y === cy + 4) col = C.CP0;
        px(x, y, col);
      }
    }
    // Hollow recessed top opening (proving cap is OFF!)
    ell(cx, cy - 6, 7.0, 2.8, (x, y, u, v) => {
      if (Math.hypot(u, v) < 0.68) return v < 0 ? C.K : C.CP0;
      return -0.5 * u - 0.5 * v > 0.2 ? C.CP4 : C.CP2;
    });
    flush(C.K);
  }

  function drawDrop(cx, cy, stretch) {
    const ry = 4.6 * stretch;
    const rx = 3.4 / Math.sqrt(stretch);
    // Teardrop silhouette (tapered tip at top, plump round belly at bottom)
    for (let y = Math.floor(cy - ry * 1.35); y <= Math.ceil(cy + ry); y++) {
      const v = (y - cy) / ry;
      let halfW = 0;
      if (v >= 0 && v <= 1) {
        halfW = rx * Math.sqrt(Math.max(0, 1 - v * v));
      } else if (v < 0 && v >= -1.35) {
        const t = 1 + v / 1.35; // 0 at top tip, 1 at equator
        halfW = rx * Math.pow(t, 0.85);
      } else continue;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const u = halfW > 0.1 ? (x - cx) / halfW : 0;
        const l = -0.45 * u - 0.35 * v + 0.55;
        let col = C.LQ1;
        if (l > 0.92) col = C.WHT;
        else if (l > 0.72) col = C.LQ4;
        else if (l > 0.45) col = C.LQ3;
        else if (l > 0.20) col = C.LQ2;
        else col = C.LQ0;
        // Crisp bright bounce light near bottom right rim
        if (v > 0.55 && u > 0.1 && u < 0.65) col = C.LQ4;
        px(x, y, col);
      }
    }
    px(cx - 1, cy + 0.5, C.WHT);
    px(cx - 1, cy - 0.5, C.WHT);
    flush(C.K);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const tilt = 0.74 + Math.sin(ph) * 0.04;
    const bobY = Math.sin(ph) * 1.1;

    // 1. Detached blue cap resting lower-left
    drawCap(16, 54);

    // 2. Square translucent light-blue eye drops bottle tilted pouring down-right
    drawBottle(29, 25 + bobY, tilt, ph * 2);

    // 3. Animated crystal drop forming at nozzle tip (approx x=44.5, y=39.5) and falling cleanly!
    const nzX = 29 + Math.cos(tilt) * 21.5;
    const nzY = 25 + bobY + Math.sin(tilt) * 21.5;

    const cycle = t % 24;
    if (cycle < 10) {
      // Drop swells hanging off the tip
      const g = cycle / 10;
      const r = 1.6 + g * 2.1;
      ell(nzX + 0.5, nzY + r * 0.9, r * 0.85, r * 1.05, (x, y, u, v) => {
        const l = -0.45 * u - 0.45 * v + 0.5;
        return l > 0.78 ? C.WHT : l > 0.48 ? C.LQ4 : l > 0.2 ? C.LQ2 : C.LQ1;
      });
      flush(C.K);
    } else if (cycle < 20) {
      // Drop detaches & accelerates smoothly downward!
      const u = (cycle - 10) / 10;
      const dy = u * u * 16.5;
      const stretch = 1.0 + Math.sin(u * Math.PI) * 0.35;
      drawDrop(nzX + 0.5, nzY + 4 + dy, stretch);
      // Tiny residual bead clinging to tip
      if (cycle > 13) {
        ell(nzX + 0.5, nzY + 1.2, 1.3, 1.3, C.LQ3);
        flush(C.K);
      }
    } else {
      // Delicate splash sparkle ripple ring when drop lands!
      const u = (cycle - 20) / 4;
      const ringR = 2 + u * 6;
      const iy = nzY + 19;
      for (const side of [-1, 1]) {
        px(nzX + side * ringR, iy, u < 0.5 ? C.WHT : C.LQ3);
        px(nzX + side * (ringR - 2), iy - (1 - u) * 3, C.LQ4);
      }
      if (u < 0.55) drawStar(nzX + 0.5, iy - 1, 2);
      flush(C.K);
    }

    // 4. Crisp ambient clean sparkles near bottle & drop
    const sp1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 4) % 48) / 6)];
    const sp2 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(((t + 26) % 48) / 6)];
    if (sp1 > 0) { drawStar(15, 16, sp1); flush(C.K); }
    if (sp2 > 0) { drawStar(56, 36, sp2); flush(C.K); }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_eye_drops_16bit;
},
function(){
const med_cotton_swab_jar_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#1f2838"),
    GL0: rgb("#5f83a3"),
    GL1: rgb("#8fb6d4"),
    GL2: rgb("#bedbf0"),
    GL3: rgb("#dff2fc"),
    WHT: rgb("#ffffff"),
    CW0: rgb("#bdc9d6"),
    CW1: rgb("#dbe4ed"),
    CW2: rgb("#f2f6fa"),
    CW3: rgb("#ffffff"),
    ST0: rgb("#b8ad9c"),
    ST1: rgb("#dcd2c0"),
    ST2: rgb("#f2ece0"),
    AQ0: rgb("#4298b8"),
    AQ1: rgb("#7cc8e0"),
    AQ2: rgb("#c0eef7"),
    SPK: rgb("#fff7c2"),
    SPK2: rgb("#ffe06e")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function seg(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          const l = (-0.6 * ex - 0.6 * ey) / Math.max(0.5, r);
          const idx = l > 0.3 ? 2 : l > -0.25 ? 1 : 0;
          px(x, y, ramp[idx]);
        }
      }
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.SPK : C.WHT);
      px(cx, cy + i, Math.abs(i) === r ? C.SPK : C.WHT);
    }
    px(cx, cy, C.WHT);
  }

  function drawSwabHead(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - 6); y <= Math.ceil(cy + 6); y++) {
      for (let x = Math.floor(cx - 6); x <= Math.ceil(cx + 6); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          const l = -0.45 * (dx / 4) - 0.55 * (dy / 4) + 0.68 * z;
          px(x, y, l > 0.72 ? C.CW3 : l > 0.42 ? C.CW2 : l > 0.16 ? C.CW1 : C.CW0);
        }
      }
    }
  }

  function drawCottonSwab(x0, y0, x1, y1) {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    seg(x0, y0, x1, y1, 1.0, [C.ST0, C.ST1, C.ST2]);
    drawSwabHead(x1, y1, 3.0, 2.1, ang);
  }

  // Deterministic packed interior cotton tip positions (dome inside clear jar opening)
  const packedTips = [
    [-12, 0], [-8, -1], [-4, -1.5], [0, -2], [4, -1.5], [8, -1], [12, 0],
    [-10, 2.5], [-6, 2], [-2, 1.5], [2, 1.5], [6, 2], [10, 2.5],
    [-13, 4], [-9, 4.5], [-5, 4.5], [-1, 4.5], [3, 4.5], [7, 4.5], [11, 4.5], [13.5, 4]
  ];

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const cx = 34;
    const jarTop = 27;
    const jarBot = 56;
    const rx = 18.5, ry = 6.2;

    // 1. Back half of transparent jar interior rim + pale sky inner wall
    ell(cx, jarTop, rx, ry, (x, y, u, v) => v < 0 ? C.GL1 : C.GL2);
    ell(cx, jarTop + 0.5, rx - 1.6, ry - 1.4, (x, y, u, v) => v < 0 ? C.GL0 : C.GL1);
    flush(C.K);

    // 2. Hero peeking cotton swabs standing upright above the rim!
    // Left-leaning swab
    drawCottonSwab(cx - 8, jarTop + 10, cx - 12, 15);
    flush(C.K);
    // Slightly right swab
    drawCottonSwab(cx + 6, jarTop + 10, cx + 10, 14);
    flush(C.K);
    // Center-left tall swab
    drawCottonSwab(cx - 2, jarTop + 11, cx - 3, 12);
    flush(C.K);

    // Top-most featured swab gently swaying & shining cleanly!
    const sway = Math.sin(ph) * 2.2;
    const lift = Math.sin(ph * 2) * 0.9;
    drawCottonSwab(cx + 2, jarTop + 11, cx + 5 + sway, 8.5 + lift);
    flush(C.K);

    // 3. Packed cylindrical body of cotton swabs visible inside the transparent case!
    // Rear packed cotton tips crowning the jar mouth
    for (const [ox, oy] of packedTips) {
      drawSwabHead(cx + ox, jarTop + oy, 2.5, 2.0, -Math.PI * 0.5);
    }
    flush(C.K);

    // Tightly packed vertical paper stems filling the lower clear barrel
    for (let y = jarTop + 3; y <= jarBot; y++) {
      const botCurv = Math.max(0, y - (jarBot - 5));
      for (let x = cx - 17; x <= cx + 17; x++) {
        const u = (x - cx) / 17.5;
        if (Math.abs(u) > 1) continue;
        // Curved bottom ellipse check
        const baseCheck = (y - jarBot) / ry;
        if (y > jarBot - 1 && u * u + baseCheck * baseCheck > 1) continue;
        const stripe = ((x - cx + 20) % 3);
        let col = stripe === 0 ? C.ST2 : stripe === 1 ? C.ST1 : C.ST0;
        // Slightly cooler shadow near left/right curved jar walls
        if (u < -0.72 || u > 0.65) col = stripe === 0 ? C.CW1 : C.GL1;
        // Subtle lower white cotton heads band visible at the bottom of the jar!
        if (y > jarBot - 6 + botCurv * 0.1 && Math.abs(u) < 0.94) {
          const tipCell = ((x - cx + 18) % 4);
          col = tipCell === 0 ? C.CW3 : tipCell < 3 ? C.CW2 : C.CW0;
          if (y > jarBot - 1) col = C.CW0;
        }
        px(x, y, col);
      }
    }

    // 4. Overlay transparent curved acrylic jar walls, glossy streaks & subtle aqua rim bands!
    for (let y = jarTop; y <= jarBot + 4; y++) {
      for (let x = cx - 19; x <= cx + 19; x++) {
        const u = (x - cx) / 18.8;
        if (Math.abs(u) > 1.02) continue;
        const topRim = (y - jarTop) / ry;
        const botRim = (y - jarBot) / ry;
        const inFrontWall = (y >= jarTop && y <= jarBot) || (y > jarBot && u * u + botRim * botRim <= 1.0);
        if (!inFrontWall) continue;
        // Leave most middle translucent; draw crisp acrylic borders, tint & wide vertical sheen!
        const isTopRim = (topRim >= 0 && topRim <= 1.05 && Math.hypot(u, topRim) >= 0.84 && Math.hypot(u, topRim) <= 1.04);
        const isBotBase = (y >= jarBot - 2 && u * u + botRim * botRim <= 1.02 && Math.hypot(u, botRim) >= 0.72);
        if (isTopRim) {
          px(x, y, u < -0.2 ? C.WHT : u < 0.5 ? C.AQ2 : C.AQ1);
        } else if (isBotBase) {
          px(x, y, botRim > 0.4 ? C.GL0 : u < -0.15 ? C.GL3 : C.GL1);
        } else if (Math.abs(u) > 0.86) {
          px(x, y, u < 0 ? C.GL3 : C.GL0);
        } else if (u > -0.68 && u < -0.44 && y > jarTop + 4 && y < jarBot - 2) {
          // Crisp bright vertical acrylic reflection ribbon
          px(x, y, u < -0.58 ? C.WHT : C.GL3);
        } else if (u > 0.42 && u < 0.52 && y > jarTop + 6 && y < jarBot - 4) {
          px(x, y, C.GL3);
        } else if (y > jarBot - 4 && y < jarBot + 2 && u > -0.82 && u < 0.82) {
          // Subtle pale aqua refractive base glow band
          if (Math.hypot(u, botRim) < 0.75) px(x, y, u < 0 ? C.AQ2 : C.AQ1);
        }
      }
    }

    // Crisp front lip highlight curve under jar mouth
    for (let x = cx - 16; x <= cx + 16; x++) {
      const u = (x - cx) / 18.5;
      const yLip = Math.round(jarTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry);
      px(x, yLip - 1, u < 0.2 ? C.WHT : C.AQ2);
      px(x, yLip, C.AQ0);
    }

    // Tiny decorative pale-aqua cleanliness ribbon band around lower-middle of jar
    for (let x = cx - 17; x <= cx + 17; x++) {
      const u = (x - cx) / 18.5;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 2.2);
      px(x, 42 + dy, u < -0.25 ? C.AQ2 : u < 0.4 ? C.AQ1 : C.AQ0);
      px(x, 43 + dy, u < -0.15 ? C.WHT : C.AQ1);
    }
    flush(C.K);

    // 5. Crisp clean sparkle next to the gently swaying hero top swab!
    const sp1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 2) % 48) / 6)];
    const sp2 = [0, 0, 1, 2, 2, 1, 0, 0][Math.floor(((t + 24) % 48) / 6)];
    if (sp1 > 0) { drawStar(cx + 12 + sway * 0.5, 9 + lift, sp1); flush(C.K); }
    if (sp2 > 0) { drawStar(15, 21, sp2); flush(C.K); }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_cotton_swab_jar_16bit;
},
function(){
const med_hand_sanitizer_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#162433"),
    GL0: rgb("#387c9e"),
    GL1: rgb("#6cb7d9"),
    GL2: rgb("#a8def2"),
    GL3: rgb("#d8f5ff"),
    WHT: rgb("#ffffff"),
    GEL0: rgb("#1f809c"),
    GEL1: rgb("#3db2cc"),
    GEL2: rgb("#78d9eb"),
    GEL3: rgb("#c2f5ff"),
    PM0: rgb("#89a1b5"),
    PM1: rgb("#bed0de"),
    PM2: rgb("#e4eff5"),
    PM3: rgb("#f7fbff"),
    CL0: rgb("#1d5f78"),
    CL1: rgb("#3086a3"),
    CL2: rgb("#5dbad1"),
    LB0: rgb("#cfe0eb"),
    LB1: rgb("#f0f7fa"),
    CR0: rgb("#208c7e"),
    CR1: rgb("#42bf9f"),
    SPK: rgb("#fff4b3")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) px(x, y, typeof fn === "function" ? fn(x, y, x - x0, y - y0) : fn);
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.SPK : C.WHT);
      px(cx, cy + i, Math.abs(i) === r ? C.SPK : C.WHT);
    }
    px(cx, cy, C.WHT);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    // Crisp gentle pump press cycle: press down around t=10..20, rebound smoothly
    let press = 0;
    if (t >= 8 && t < 15) {
      const u = (t - 8) / 7;
      press = u * u * 3.5;
    } else if (t >= 15 && t < 24) {
      press = 3.5;
    } else if (t >= 24 && t < 34) {
      const u = (t - 24) / 10;
      press = 3.5 * (1 - u);
    }
    const pOff = Math.round(press);

    const bx = 13, bw = 30, cx = bx + bw * 0.5;

    // 1. Translucent rounded aqua bottle body + gel fill + internal dip tube
    // Rounded shoulders y=24..59
    rrect(bx, 24, bw, 36, 7, (x, y, i, j) => {
      const u = (i - bw * 0.5) / (bw * 0.5);
      // Slight inner ripple wave on gel surface
      const waveY = 31 + Math.sin(u * 3 + ph * 2) * 0.8 + (press > 1 ? 0.5 : 0);
      const isGlassWall = i < 2 || i >= bw - 2 || j < 2 || j >= 34;

      if (isGlassWall) {
        if (i < 2) return j < 24 ? C.GL3 : C.GL2;
        if (i >= bw - 2) return C.GL0;
        if (j >= 34) return u < -0.1 ? C.GL2 : C.GL0;
        return C.GL3;
      }

      // Faint vertical internal pump dip tube running straight down center
      const onTube = Math.abs(x - cx) <= 1.1 && y >= 26 && y <= 57;

      // Clean white blank label band across mid body with simple teal cross emblem (NO text)
      const onLabel = y >= 37 && y <= 51 && i >= 3 && i <= bw - 4;
      if (onLabel) {
        const lx = x - cx, ly = y - 44;
        // Cute shield/rounded diamond emblem behind cross
        if (Math.abs(lx) <= 1 && Math.abs(ly) <= 4 || Math.abs(ly) <= 1 && Math.abs(lx) <= 4) {
          return (lx < 0 && ly < 0) ? C.CR1 : C.CR0;
        }
        if (Math.abs(lx) <= 5 && Math.abs(ly) <= 5 && Math.abs(lx) + Math.abs(ly) <= 7) {
          return C.GL3;
        }
        if (y === 37 || y === 51) return C.GL2;
        return i < 8 ? C.WHT : i > bw - 9 ? C.LB0 : C.LB1;
      }

      // Above liquid level: frosty clear upper air space
      if (y < waveY) {
        if (i >= 4 && i <= 6) return C.WHT;
        return u < 0 ? C.GL3 : C.GL2;
      }
      // Liquid meniscus bright surface edge
      if (Math.abs(y - waveY) < 1.2) return C.WHT;

      // Inside aqua gel fill
      let col = u < -0.3 ? C.GEL2 : u < 0.35 ? C.GEL1 : C.GEL0;
      if (onTube) col = x < cx ? C.WHT : C.GL3;
      // Floating crisp gel air bubbles!
      if (Math.hypot(x - (cx - 7), y - 54) < 1.5 || Math.hypot(x - (cx + 8), y - 35) < 1.3) col = C.GEL3;
      if (Math.hypot(x - (cx - 7.4), y - 53.5) < 0.7) col = C.WHT;
      // Bright curved vertical specular reflection band on left glass wall
      if (i >= 4 && i <= 6) col = i === 4 ? C.WHT : C.GL3;
      if (i === bw - 4 && y > 32 && y < 56) col = C.GEL3;
      return col;
    });
    // Extra thick crisp glass base highlight band
    for (let x = bx + 6; x <= bx + bw - 7; x++) {
      px(x, 57, x < cx ? C.GL3 : C.GL1);
    }
    flush(C.K);

    // 2. Ribbed teal/white screw collar neck
    rrect(cx - 6, 18, 12, 7, 1, (x, y, i, j) => {
      if (j === 6) return C.CL0;
      const rib = (i % 2 === 0);
      if (i < 4) return rib ? C.WHT : C.CL2;
      if (i < 8) return rib ? C.CL2 : C.CL1;
      return C.CL0;
    });
    // Inner translucent neck base ring
    rrect(cx - 8, 22, 16, 3, 1, (x, y, i) => i < 5 ? C.GL3 : i < 11 ? C.GL1 : C.GL0);
    flush(C.K);

    // 3. Sliding white pump shaft + curved dispensing spout nozzle pointing right!
    // Vertical stem sliding into collar
    rrect(cx - 2.5, 11 + pOff, 5, 9 - pOff, 0, (x, y, i) => i < 2 ? C.PM3 : i < 4 ? C.PM1 : C.PM0);
    // Pump head dome + long sleek curved right nozzle arm
    rrect(cx - 5, 7 + pOff, 11, 5, 2, (x, y, i, j) => j === 0 ? C.WHT : j < 3 ? C.PM3 : j < 4 ? C.PM1 : C.PM0);
    // Sweeping horizontal dispensing spout arm to x=49
    for (let x = cx + 4; x <= 49; x++) {
      const droop = x > 43 ? Math.round((x - 43) * 0.55) : 0;
      const yTop = 8 + pOff + droop;
      px(x, yTop, C.WHT);
      px(x, yTop + 1, C.PM3);
      px(x, yTop + 2, C.PM2);
      px(x, yTop + 3, x > 46 ? C.PM0 : C.PM1);
    }
    // Crisp spout tip opening dot
    px(49, 14 + pOff, C.PM0);
    flush(C.K);

    // 4. Sparkling crystal sanitizer droplet emerging & dropping from nozzle tip!
    const tipX = 48.5;
    const tipY = 16 + pOff;
    if (t >= 12 && t < 38) {
      if (t < 20) {
        const g = (t - 12) / 8;
        ell(tipX, tipY + 1 + g * 2, 1.4 + g * 1.4, 1.6 + g * 1.8, (x, y, u, v) => -u - v > 0.3 ? C.WHT : C.GEL3);
      } else {
        const u = (t - 20) / 18;
        const dy = 3 + u * u * 23;
        const rx = 2.6, ry = 3.2 + Math.sin(u * Math.PI) * 0.8;
        ell(tipX, tipY + dy, rx, ry, (x, y, ux, vy) => {
          const l = -0.45 * ux - 0.5 * vy + 0.5;
          return l > 0.72 ? C.WHT : l > 0.42 ? C.GEL3 : l > 0.16 ? C.GEL2 : C.GEL1;
        });
        px(tipX, tipY + dy - ry, C.GEL3);
      }
      flush(C.K);
    }

    // 5. Crisp hygienic sparkles around the nozzle & drop!
    const sp1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 36) % 48) / 6)];
    const sp2 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(((t + 20) % 48) / 6)];
    if (sp1 > 0) { drawStar(55, 21, sp1); flush(C.K); }
    if (sp2 > 0) { drawStar(46, 36, sp2); flush(C.K); }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_hand_sanitizer_16bit;
},
function(){
const med_ointment_tube_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#16261f"),
    WH0: rgb("#aebfc2"),
    WH1: rgb("#d5e2e3"),
    WH2: rgb("#eff6f5"),
    WHT: rgb("#ffffff"),
    GR0: rgb("#0f3d2b"),
    GR1: rgb("#1b6645"),
    GR2: rgb("#2d965e"),
    GR3: rgb("#58c47a"),
    GR4: rgb("#9ce8a8"),
    MT0: rgb("#637487"),
    MT1: rgb("#94a7bd"),
    MT2: rgb("#c6d6e6"),
    MT3: rgb("#edf4fa"),
    CR0: rgb("#cdd9de"),
    CR1: rgb("#e6eff2"),
    CR2: rgb("#f7fbfc"),
    SPK: rgb("#fff4b3")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? C.SPK : C.WHT);
      px(cx, cy + i, Math.abs(i) === r ? C.SPK : C.WHT);
    }
    px(cx, cy, C.WHT);
  }

  function drawTube(cx, cy, ang, shine, squeeze) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - cx, dy = y - cy;
        // u along tube axis: -24 (flat crimped tail) .. +20 (threaded nozzle tip)
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;

        // Slight squeeze waist pinch when animating
        const pinch = Math.exp(-Math.pow((u + 6) / 6, 2)) * squeeze * 1.1;
        // Half-width tapers smoothly from flat tail (11.5) down to cylinder shoulder (8.5)
        let halfW = 0;
        let zone = 0;
        if (u >= -24 && u < -19.5) {
          halfW = 11.4;
          zone = 1; // crimped flat metal tail
        } else if (u >= -19.5 && u <= 11.5) {
          const t = (u + 19.5) / 31.0;
          halfW = 11.2 - t * 2.4 - pinch;
          zone = 2; // main white & green tube body
        } else if (u > 11.5 && u <= 15.8) {
          const t = (u - 11.5) / 4.3;
          halfW = 8.4 - t * 4.9;
          zone = 3; // tapered metallic shoulder
        } else if (u > 15.8 && u <= 20.5) {
          halfW = 3.2;
          zone = 4; // threaded silver nozzle neck
        }

        if (!zone || Math.abs(v) > halfW) continue;
        const vn = v / Math.max(0.5, halfW); // -1 (top-left lit side) .. +1 (bottom-right shadow side)

        if (zone === 1) {
          // Flat crimped foil seal with vertical ridge grooves
          const ridge = (Math.floor((v + 12) * 0.9) % 2 === 0);
          let col = vn < -0.4 ? C.MT3 : vn < 0.25 ? C.MT2 : C.MT1;
          if (ridge) col = vn < -0.2 ? C.WHT : C.MT0;
          if (u < -22.5) col = C.MT0;
          px(x, y, col);
        } else if (zone === 2) {
          // Main white & green laminate ointment tube (NO text!)
          const isGreenBand = (u > -18.5 && u < -13.2) || (u > 6.8 && u < 10.6);
          const isStripeThin = Math.abs(u + 11.8) < 0.7 || Math.abs(u - 5.2) < 0.7;
          // Crisp green medical cross emblem centered near u=-3.2, v=0
          const cu = u + 3.2, cv = v;
          const isCross = (Math.abs(cu) <= 1.7 && Math.abs(cv) <= 4.6) || (Math.abs(cv) <= 1.7 && Math.abs(cu) <= 4.6);

          let col;
          if (isCross) {
            col = vn < -0.35 ? C.GR3 : vn < 0.25 ? C.GR2 : C.GR1;
            if (Math.abs((cu + cv) - shine) < 1.8) col = C.GR4;
          } else if (isGreenBand || isStripeThin) {
            col = vn < -0.58 ? C.GR3 : vn < -0.15 ? C.GR2 : vn < 0.45 ? C.GR1 : C.GR0;
            if (vn > -0.68 && vn < -0.42) col = C.GR4;
          } else {
            col = vn < -0.65 ? C.WH2 : vn < -0.2 ? C.WHT : vn < 0.3 ? C.WH2 : vn < 0.72 ? C.WH1 : C.WH0;
            if (vn > -0.62 && vn < -0.38) col = C.WHT;
          }
          // Subtle metallic foil crease highlight near tail
          if (u > -19.5 && u < -18.5) col = vn < 0 ? C.GR1 : C.GR0;
          px(x, y, col);
        } else if (zone === 3) {
          let col = vn < -0.45 ? C.MT3 : vn < 0.1 ? C.MT2 : vn < 0.6 ? C.MT1 : C.MT0;
          if (vn > -0.6 && vn < -0.3) col = C.WHT;
          px(x, y, col);
        } else {
          // Threaded silver nozzle neck
          const thread = (Math.floor(u * 1.4) % 2 === 0);
          let col = thread ? C.MT0 : (vn < -0.2 ? C.MT3 : C.MT1);
          px(x, y, col);
        }
      }
    }
    flush(C.K);
  }

  function drawCreamSwirl(cx, cy, swell) {
    // Glossy curly swirl of white ointment cream emerging from nozzle tip!
    const s = 1 + swell * 0.16;
    ell(cx + 1.5, cy + 1.0, 4.4 * s, 3.6 * s, (x, y, u, v) => {
      const l = -0.45 * u - 0.55 * v + 0.6;
      return l > 0.72 ? C.WHT : l > 0.38 ? C.CR2 : l > 0.1 ? C.CR1 : C.CR0;
    });
    ell(cx + 4.8 * s, cy + 2.5 * s, 3.0 * s, 2.5 * s, (x, y, u, v) => {
      const l = -0.45 * u - 0.55 * v + 0.6;
      return l > 0.7 ? C.WHT : l > 0.35 ? C.CR2 : C.CR0;
    });
    // Cute flicked swirl tip pointing gently down-right
    px(cx + 7.5 * s, cy + 3.2 * s, C.CR2);
    px(cx + 8.3 * s, cy + 3.9 * s, C.WHT);
    px(cx + 7.5 * s, cy + 4.2 * s, C.CR0);
    // Swirl crease accent
    px(cx + 2, cy + 1, C.CR0);
    px(cx + 3, cy + 2, C.CR1);
    flush(C.K);
  }

  // Detached ribbed white screw cap sitting lower-left
  function drawCap(cx, cy) {
    for (let y = cy - 4; y <= cy + 6; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        const u = (x - cx) / 6;
        const rib = (Math.abs(x - cx) % 2 === 0);
        let col = u < -0.5 ? C.WH1 : u < 0.0 ? (rib ? C.WHT : C.WH2) : u < 0.55 ? (rib ? C.WH2 : C.WH1) : C.WH0;
        if (y === cy + 6) col = C.WH0;
        px(x, y, col);
      }
    }
    ell(cx, cy - 4, 6.2, 2.4, (x, y, u, v) => Math.hypot(u, v) < 0.65 ? C.K : (v < 0 ? C.WHT : C.WH1));
    ell(cx, cy + 6, 6.4, 2.2, (x, y, u, v) => v > 0.2 ? C.WH0 : u < 0 ? C.WH2 : C.WH1);
    flush(C.K);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const squeeze = 0.5 + 0.5 * Math.sin(ph);
    const tilt = 0.68 + Math.sin(ph) * 0.04;
    const shine = ((t % 48) / 48) * 16 - 8;

    // 1. Detached white ribbed cap resting bottom-left
    drawCap(16, 51);

    // 2. White & green ointment tube angled upper-left to lower-right
    const cx = 30, cy = 28;
    drawTube(cx, cy, tilt, shine, squeeze);

    // 3. Soft glossy white cream dollop emerging from nozzle tip
    const tipX = cx + Math.cos(tilt) * 21.0;
    const tipY = cy + Math.sin(tilt) * 21.0;
    drawCreamSwirl(tipX, tipY, squeeze);

    // 4. Clean sparkle near the glowing green medical cross & cream tip
    const sp1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 4) % 48) / 6)];
    const sp2 = [0, 0, 1, 2, 2, 1, 0, 0][Math.floor(((t + 26) % 48) / 6)];
    if (sp1 > 0) { drawStar(41, 18, sp1); flush(C.K); }
    if (sp2 > 0) { drawStar(56, 39, sp2); flush(C.K); }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_ointment_tube_16bit;
},
function(){
const med_wheelchair_blue_16bit = (() => {
  const N = 68;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#171c2b"),
    BL0: rgb("#0e2e5c"),
    BL1: rgb("#1a4e94"),
    BL2: rgb("#2d75cc"),
    BL3: rgb("#5ea6ed"),
    BL4: rgb("#a6d6fa"),
    ST0: rgb("#39465c"),
    ST1: rgb("#6c7e9c"),
    ST2: rgb("#a7bad4"),
    ST3: rgb("#dce8f5"),
    WHT: rgb("#ffffff"),
    TR0: rgb("#1d1e2b"),
    TR1: rgb("#33364a"),
    TR2: rgb("#525873"),
    DK0: rgb("#242433"),
    DK1: rgb("#3e4054"),
    DK2: rgb("#626680")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) layer[y * N + x] = c;
  }

  function capsule(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          const l = (-0.5 * ex - 0.7 * ey) / Math.max(0.5, r);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 1) * 0.5 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }

  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }

  function segThin(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function flush(edgeCol) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawWheel(cx, cy, R, rimR, angle, glintAng, nSpokes, thick) {
    // Rotating spokes behind chrome rim
    for (let s = 0; s < nSpokes; s++) {
      const a = angle + (s / nSpokes) * Math.PI * 2;
      const sx = cx + Math.cos(a) * (rimR - 1);
      const sy = cy + Math.sin(a) * (rimR - 1);
      const isLit = Math.sin(a - glintAng) > 0.35;
      segThin(cx, cy, sx, sy, isLit ? C.ST3 : C.ST1);
    }
    // Outer chunky rubber tire + bright chrome handrim ring
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const a = Math.atan2(dy, dx);
        if (d >= R - thick) {
          // Tire rubber bevel
          const l = -0.45 * (dx / R) - 0.55 * (dy / R);
          let col = l > 0.25 ? C.TR2 : l > -0.25 ? C.TR1 : C.TR0;
          if (d > R - 0.9 && l < 0.0) col = C.TR0;
          px(x, y, col);
        } else if (d >= rimR - 1.2 && d < rimR + 1.0) {
          // Gleaming chrome inner rim + moving specular sheen!
          const gDiff = Math.abs(Math.sin((a - glintAng) * 0.5));
          let col = gDiff < 0.22 ? C.WHT : gDiff < 0.5 ? C.ST3 : (-dy > 0 ? C.ST2 : C.ST0);
          px(x, y, col);
        }
      }
    }
    // Center chrome axle hubcap
    ell(cx, cy, thick > 2 ? 3.2 : 2.1, thick > 2 ? 3.2 : 2.1, (x, y, u, v) => -u - v > 0.2 ? C.ST3 : C.ST1);
    px(cx - 1, cy - 1, C.WHT);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const rot = ph; // Smooth full revolution of rear wheel!
    const bob = Math.sin(ph * 2) * 0.5;
    const fy = Math.round(bob);

    const ST = [C.ST0, C.ST1, C.ST2, C.ST3];
    const DK = [C.DK0, C.DK1, C.DK2];

    // 1. Far-side rear push handle & blue fabric depth shadow (behind main frame)
    capsule(14, 15 + fy, 20, 15 + fy, 1.5, DK);
    capsule(20, 15 + fy, 25, 36 + fy, 1.3, [C.ST0, C.ST1]);
    // Far-side lower cross-brace peeking behind
    capsule(28, 39 + fy, 42, 48 + fy, 1.3, [C.ST0, C.ST1]);
    flush(C.K);

    // 2. Royal blue fabric padded backrest & seat sling!
    // Backrest angled slightly back with rich bright blue cloth folds & cushion bevel
    poly([
      [18, 16 + fy],
      [27, 16 + fy],
      [30, 35 + fy],
      [20, 35 + fy]
    ], (x, y) => {
      const f = (y - (16 + fy));
      if (x < 21) return C.BL4;
      if (x < 24) return C.BL3;
      if (f === 6 || f === 12) return C.BL0;
      if (f === 5 || f === 11) return C.BL3;
      if (x > 27) return C.BL0;
      return f < 9 ? C.BL2 : C.BL1;
    });
    // Seat cushion extending forward
    poly([
      [21, 32 + fy],
      [44, 32 + fy],
      [46, 39 + fy],
      [23, 39 + fy]
    ], (x, y) => {
      const ly = y - (32 + fy);
      if (ly === 0) return C.BL4;
      if (ly === 1 || ly === 2) return C.BL3;
      if (ly >= 5) return C.BL0;
      return x < 36 ? C.BL2 : C.BL1;
    });
    // Front hanging blue leg strap panel
    poly([[40, 38 + fy], [46, 38 + fy], [48, 47 + fy], [42, 47 + fy]], (x, y) => x < 44 ? C.BL3 : C.BL1);
    flush(C.K);

    // 3. Silver tubular metal main frame, push handle, armrest & angled footrest!
    // Rear vertical push bar + curved top handle
    capsule(18, 12 + fy, 24, 42 + fy, 1.7, ST);
    capsule(10, 12 + fy, 18, 12 + fy, 1.9, DK);
    // Horizontal seat rail & lower frame tube
    capsule(24, 38 + fy, 43, 38 + fy, 1.6, ST);
    capsule(24, 48 + fy, 47, 48 + fy, 1.5, ST);
    // Diagonal front leg hanger down to footrest
    capsule(42, 38 + fy, 50, 52 + fy, 1.5, ST);
    // Flat footrest plate pointing forward right
    capsule(49, 53 + fy, 58, 53 + fy, 1.7, DK);
    px(51, 52 + fy, C.ST3); px(55, 52 + fy, C.ST3);
    // Diagonal folding silver support strut inside frame
    capsule(25, 48 + fy, 41, 39 + fy, 1.4, ST);
    // Armrest upright posts & padded dark armrest bar
    capsule(39, 30 + fy, 39, 38 + fy, 1.4, ST);
    capsule(23, 29 + fy, 40, 29 + fy, 2.0, DK);
    // Front caster fork arm
    capsule(46, 47 + fy, 49, 54 + fy, 1.4, ST);
    flush(C.K);

    // 4. Small front spinning caster wheel
    drawWheel(49, 54, 6.2, 4.0, rot * 2.2, ph, 5, 1.9);
    flush(C.K);

    // 5. Iconic LARGE rear spoked wheel with sweeping metallic handrim glint!
    drawWheel(24, 44, 15.8, 11.4, rot, ph, 8, 3.0);
    flush(C.K);

    // Subtle crisp metallic wheel highlight ring dot
    const gx = Math.round(24 + Math.cos(ph - 0.8) * 10.6);
    const gy = Math.round(44 + Math.sin(ph - 0.8) * 10.6);
    layer[gy * N + gx] = C.WHT;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        if (layer[y * N + x]) main[y * N + x] = layer[y * N + x];
      }
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_wheelchair_blue_16bit;
}
]);
