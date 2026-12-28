window.pixelBatch("6881-16bit",[
function(){
const wooden_peg_doll_knight_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const gBuf = new Uint8Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    const i = yi * S + xi;
    cBuf[i] = col;
    gBuf[i] = g;
  }

  function ellipse(cx, cy, rx, ry, fn, g) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const col = typeof fn === "function" ? fn(u, v) : fn;
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function capsule(x0, y0, x1, y1, r, fn, g) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const side = ((x - qx) * -dy + (y - qy) * dx) / (len * Math.max(0.4, r));
          const col = typeof fn === "function" ? fn(t, side) : fn;
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function addOutline(col) {
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        if (srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S]) {
          cBuf[i] = col;
          gBuf[i] = 255;
        }
      }
    }
  }

  const INK = hx("#2e1c1a");
  const WOOD = [hx("#a3754a"), hx("#cfa272"), hx("#ebd0a2"), hx("#fae9c8")];
  const BLADE = [hx("#8c6a43"), hx("#bd9868"), hx("#e3c591")];
  const STEEL = [hx("#48556b"), hx("#7688a3"), hx("#aebed4"), hx("#e8f0fa")];
  const RED = [hx("#6e1824"), hx("#b02835"), hx("#e34b4b"), hx("#ff9187")];
  const GOLD = [hx("#9c6d1b"), hx("#e0aa36"), hx("#ffe078")];
  const TUNIC = [hx("#274169"), hx("#3d659c"), hx("#6794cc")];
  const BELT = hx("#52311b");
  const CHEEK = hx("#f59a8e");
  const EYE = hx("#2b1c1c");
  const SWOOSH = [hx("#f7e8a6"), hx("#ffffff")];

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;

    // Energetic cute hop arc (~83% max occupancy across all frames)
    const hop = Math.max(0, Math.sin(ph));
    const lift = hop * 4.2;
    const crouch = (t >= 31 || t <= 3) ? 1 : 0;
    const cx = 34;
    const baseY = 60 - Math.round(lift) + crouch;

    // Springy sword swing angle (raised high on hop apex, swinging forward down!)
    const swing = -1.15 + Math.sin(ph - 0.5) * 0.95;
    const plumeBob = Math.sin(ph - 0.9) * 2.1;

    // 1. Turned wooden peg-doll body (smooth kokeshi bell silhouette)
    const bodyTop = baseY - 24;
    const bodyBot = baseY;
    for (let y = bodyTop; y <= bodyBot; y++) {
      const v = (y - bodyTop) / Math.max(1, bodyBot - bodyTop);
      const hw = 8.2 + Math.sin(v * Math.PI * 0.68) * 3.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let col;
        if (v < 0.24) {
          // Painted silver chainmail collar
          const dot = ((x + y) & 1) === 0;
          col = u < -0.3 ? STEEL[3] : u > 0.45 ? STEEL[0] : (dot ? STEEL[2] : STEEL[1]);
        } else if (v >= 0.44 && v <= 0.55) {
          // Painted brown leather belt with gold buckle
          col = Math.abs(x - cx) <= 2 ? GOLD[1] : BELT;
          if (x === cx && v > 0.47 && v < 0.53) col = GOLD[2];
        } else if (v < 0.80) {
          // Cozy painted knight blue tunic skirt with wood sheen
          col = u < -0.35 ? TUNIC[2] : u > 0.48 ? TUNIC[0] : TUNIC[1];
          // Decorative gold vertical hem trim stripe
          if (Math.abs(u) < 0.14 && v > 0.55) col = GOLD[1];
        } else {
          // Natural pale birch wooden turned base bottom
          col = u < -0.3 ? WOOD[3] : u > 0.48 ? WOOD[0] : WOOD[1];
          if (y === bodyBot) col = WOOD[0];
        }
        pset(x, y, col, 1);
      }
    }
    // Rounded wood peg bottom lip
    ellipse(cx, bodyBot, 10.6, 2.2, (u, v) => v > 0.3 ? WOOD[0] : (u < -0.2 ? WOOD[2] : WOOD[1]), 1);

    // 2. Plump oversized spherical wooden kokeshi head
    const hx0 = cx, hy0 = bodyTop - 9 + crouch;
    ellipse(hx0, hy0, 11.4, 11.0, (u, v) => {
      // Painted steel helmet dome covering upper half of round head
      const helmLine = -0.08 + Math.abs(u) * 0.14;
      if (v < helmLine) {
        const l = -0.45 * u - 0.52 * v;
        if (v > helmLine - 0.18) return STEEL[3]; // Crisp painted visor rim
        return l > 0.45 ? STEEL[3] : l > 0.05 ? STEEL[2] : l > -0.38 ? STEEL[1] : STEEL[0];
      }
      // Smooth warm birch wooden face
      const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.4 * u - 0.35 * v + 0.72 * nz;
      if (l > 0.85) return WOOD[3];
      if (l > 0.45) return WOOD[2];
      if (l > 0.12) return WOOD[1];
      return WOOD[0];
    }, 2);
    // Helmet noseguard tick & cute painted rivets
    pset(hx0, hy0 - 1, STEEL[3], 2);
    pset(hx0, hy0, STEEL[2], 2);
    pset(hx0 - 7, hy0 - 2, GOLD[1], 2);
    pset(hx0 + 7, hy0 - 2, GOLD[1], 2);

    // Sweet rosy cheeks & tiny kokeshi dot eyes
    ellipse(hx0 - 5.5, hy0 + 4.2, 2.1, 1.3, CHEEK, 2);
    ellipse(hx0 + 5.5, hy0 + 4.2, 2.1, 1.3, CHEEK, 2);
    ellipse(hx0 - 3.6, hy0 + 2.5, 1.1, 1.3, EYE, 2);
    ellipse(hx0 + 3.6, hy0 + 2.5, 1.1, 1.3, EYE, 2);
    // Cute tiny happy smile pixel
    pset(hx0 - 1, hy0 + 5.4, EYE, 2);
    pset(hx0, hy0 + 5.9, EYE, 2);
    pset(hx0 + 1, hy0 + 5.4, EYE, 2);

    // 3. Red horsehair crest plume waving joyfully on top of helmet
    ellipse(hx0, hy0 - 11.2, 3.0, 1.8, GOLD[1], 3);
    capsule(hx0, hy0 - 12.2, hx0 - 5 - plumeBob, hy0 - 15.5 + Math.abs(plumeBob) * 0.4, 2.8, (tt, side) => {
      if (side < -0.35) return RED[3];
      if (tt > 0.65) return RED[1];
      return RED[2];
    }, 3);
    capsule(hx0 - 4 - plumeBob, hy0 - 14.5, hx0 - 9 - plumeBob, hy0 - 11.5, 2.0, (_tt, side) => side < 0 ? RED[2] : RED[0], 3);

    // 4. Cute miniature wooden sword swinging energetically on the right!
    const shX = cx + 10;
    const shY = bodyTop + 10;
    const swX = shX + Math.cos(swing) * 14;
    const swY = shY + Math.sin(swing) * 14;
    // Wooden sword grip & handle
    capsule(shX, shY, shX + Math.cos(swing) * 4, shY + Math.sin(swing) * 4, 1.8, BLADE[0], 4);
    // Wide chunky wooden blade
    capsule(shX + Math.cos(swing) * 4.5, shY + Math.sin(swing) * 4.5, swX, swY, 2.2, (_tt, side) => {
      return side < -0.2 ? BLADE[2] : side > 0.35 ? BLADE[0] : BLADE[1];
    }, 4);
    // Crossguard perpendicular to blade
    const px = -Math.sin(swing) * 4.2;
    const py = Math.cos(swing) * 4.2;
    capsule(shX + Math.cos(swing) * 4.2 - px, shY + Math.sin(swing) * 4.2 - py, shX + Math.cos(swing) * 4.2 + px, shY + Math.sin(swing) * 4.2 + py, 1.4, GOLD[1], 4);

    // Crisp swoosh arc trail on the right side during fast sword swing (never crosses face!)
    if (t >= 8 && t <= 22) {
      const sa0 = Math.max(-1.05, swing - 0.65);
      const sa1 = Math.min(0.65, swing - 0.08);
      for (let i = 0; i <= 12; i++) {
        const a = sa0 + (sa1 - sa0) * (i / 12);
        const rx = shX + Math.cos(a) * 16.5;
        const ry = shY + Math.sin(a) * 16.5;
        if (rx > hx0 + 11) pset(rx, ry, i > 6 ? SWOOSH[1] : SWOOSH[0], 9);
      }
    }

    // 5. Little red heater shield with bright gold cross held on left side
    const sx = cx - 12;
    const sy = bodyTop + 12 - (hop > 0.4 ? 1 : 0);
    for (let dy = -6; dy <= 7; dy++) {
      const v = (dy + 6) / 13;
      const hw = v < 0.45 ? 6.2 : 6.2 * Math.max(0, 1 - Math.pow((v - 0.45) / 0.58, 1.6));
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const isEdge = Math.abs(dx) >= hw - 1.1 || dy === -6;
        const isCross = Math.abs(dx) <= 0.8 || Math.abs(dy + 0.5) <= 0.8;
        let col = RED[1];
        if (isEdge) col = GOLD[1];
        else if (isCross) col = GOLD[2];
        else if (dx < -1 && dy < 0) col = RED[3];
        else if (dx > 2 || dy > 2) col = RED[0];
        else col = RED[2];
        pset(sx + dx, sy + dy, col, 5);
      }
    }

    addOutline(INK);
    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_peg_doll_knight_16bit;
},
function(){
const stained_glass_butterfly_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const gBuf = new Uint8Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    const i = yi * S + xi;
    cBuf[i] = col;
    gBuf[i] = g;
  }

  function ellipse(cx, cy, rx, ry, fn, g) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const col = typeof fn === "function" ? fn(u, v) : fn;
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function leadLine(x0, y0, x1, y1, col, g) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      pset(x, y, col, g);
      pset(x + 0.5, y, col, g);
    }
  }

  function addOutline(colFn) {
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        const nc = srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S];
        if (nc) {
          cBuf[i] = colFn(nc);
          gBuf[i] = 255;
        }
      }
    }
  }

  const LEAD = hx("#1c202e");
  const BODY = [hx("#282d3d"), hx("#4e566e"), hx("#99a6bd")];
  const BRASS = [hx("#8c6b27"), hx("#e3bd56")];
  const GLASS = [
    hx("#1b46a6"), // deep royal cobalt
    hx("#2775d4"), // cerulean
    hx("#47bcf0"), // bright sky cyan
    hx("#91e6ff"), // luminous aqua
    hx("#e6fbff"), // ice glint
    hx("#5c5cd6")  // subtle violet-blue facet accent
  ];
  const SPARKS = [
    hx("#ff9ee3"), // pink
    hx("#ffe77a"), // gold
    hx("#8fffc8"), // mint
    hx("#8ae4ff"), // aqua
    hx("#cdb3ff"), // lavender
    hx("#ffffff")
  ];

  function drawWing(side, cx, cy, fold, glintPos, grp) {
    // Upper stained-glass forewing with bold black lead cames
    const tipX = cx + side * (25 - fold * 4.5);
    const tipY = cy - 11 + fold * 4.0;
    const fcx = cx + side * (13 - fold * 2.2);
    const fcy = cy - 4 + fold * 1.8;

    // Sample rounded-teardrop forewing region
    for (let dy = -16; dy <= 10; dy++) {
      for (let dx = 2; dx <= 28; dx++) {
        const x = cx + side * dx;
        const y = cy + dy;
        const nx = (dx - 13) / (14.5 - fold * 2.4);
        const ny = (dy + 4 - (dx - 10) * -0.24 + fold * 1.5) / 11.2;
        if (nx * nx + ny * ny <= 1.0) {
          // Determine stained-glass facet ID from lead-came radial chords
          const diag1 = (dx * 0.55 + dy);
          const diag2 = (dx - dy * 1.25);
          const onEdge = (nx * nx + ny * ny) > 0.86;
          const onLead = Math.abs(diag1 - 4.5) < 0.75 || Math.abs(diag1 - 11.5) < 0.75 || Math.abs(diag2 - 14.5) < 0.75 || onEdge;
          if (onLead) {
            pset(x, y, LEAD, grp);
          } else {
            // Sweeping translucent sunlight sheen across glass facets
            const sDist = Math.abs((dx * 0.7 - dy * 0.5) - glintPos);
            let col;
            if (sDist < 2.2) col = GLASS[4];
            else if (dx > 18) col = dy < -4 ? GLASS[0] : GLASS[5];
            else if (diag1 < 4.5) col = GLASS[3];
            else if (diag1 < 11.5) col = dx < 12 ? GLASS[2] : GLASS[1];
            else col = GLASS[0];
            if (sDist >= 2.2 && sDist < 4.2 && col !== GLASS[4]) col = GLASS[3];
            pset(x, y, col, grp);
          }
        }
      }
    }

    // Lower rounded stained-glass hindwing with scalloped lead border
    for (let dy = 3; dy <= 22; dy++) {
      for (let dx = 2; dx <= 20; dx++) {
        const x = cx + side * dx;
        const y = cy + dy;
        const nx = (dx - 9.5) / (9.8 - fold * 1.6);
        const ny = (dy - 12 - fold * 1.2) / 9.4;
        if (nx * nx + ny * ny <= 1.0) {
          const r = Math.hypot(nx, ny);
          const onLead = r > 0.84 || Math.abs(dx - 9.5) < 0.65 || Math.abs(dy - 12) < 0.65;
          if (onLead) {
            pset(x, y, LEAD, grp);
          } else {
            const sDist = Math.abs((dx * 0.8 + dy * 0.3) - glintPos * 0.9);
            let col;
            if (sDist < 1.9) col = GLASS[4];
            else if (dx < 9 && dy < 12) col = GLASS[2];
            else if (dx >= 9 && dy < 12) col = GLASS[1];
            else if (dx < 9) col = GLASS[3];
            else col = GLASS[5];
            pset(x, y, col, grp);
          }
        }
      }
    }

    // Bright glass bead sparkle on upper wing apex
    if (fold < 0.3) {
      pset(tipX - side * 5, tipY + 6, GLASS[4], grp);
      pset(fcx, fcy - 2, GLASS[4], grp);
    }
  }

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const flap = Math.sin(ph) * 0.5 + 0.5; // 0=spread wide, 1=gently raised/folded
    const glintPos = 3 + (t / 48) * 26;
    const cx = 36, cy = 34;

    // 1. Delicate brass hanging ring & ornament link at very top
    ellipse(cx, 12, 3.0, 3.0, (u, v) => Math.hypot(u, v) < 0.45 ? 0 : (v < 0 ? BRASS[1] : BRASS[0]), 1);
    leadLine(cx, 15, cx, 21, BRASS[1], 1);

    // 2. Symmetrical stained-glass butterfly wings tilting gracefully
    drawWing(-1, cx, cy, flap * 0.72, glintPos, 2);
    drawWing(1, cx, cy, flap * 0.72, glintPos, 3);

    // 3. Curled dark-iron filigree antennae
    leadLine(cx - 1, 23, cx - 7, 15, LEAD, 4);
    leadLine(cx + 1, 23, cx + 7, 15, LEAD, 4);
    pset(cx - 8, 16, BRASS[1], 4);
    pset(cx + 8, 16, BRASS[1], 4);

    // 4. Segmented leaded bronze-iron butterfly body
    ellipse(cx, 25, 2.8, 2.8, (u) => u < -0.2 ? BODY[2] : BODY[0], 5);
    ellipse(cx, 32, 3.1, 5.2, (u, v) => u < -0.3 ? BODY[2] : (v > 0.4 ? BODY[0] : BODY[1]), 5);
    ellipse(cx, 43, 2.2, 6.2, (u) => u < -0.3 ? BODY[2] : BODY[1], 5);
    // Tiny dark solder joints along thorax/abdomen
    for (let y = 29; y <= 46; y += 4) {
      pset(cx - 1, y, LEAD, 5); pset(cx, y, LEAD, 5); pset(cx + 1, y, LEAD, 5);
    }

    // 5. Iridescent rainbow light motes spilling softly off fluttering wings
    for (let i = 0; i < 6; i++) {
      const mp = (t / 48 + i * 0.17) % 1;
      const side = (i % 2 === 0) ? -1 : 1;
      const sx = cx + side * (11 + (i % 3) * 6 + Math.sin(mp * Math.PI * 2 + i) * 3);
      const sy = 40 + mp * 20;
      const col = SPARKS[(i + Math.floor(t / 12)) % 5];
      if (mp < 0.9) {
        pset(sx, sy, col, 9);
        if (mp > 0.25 && mp < 0.6) {
          pset(sx - 1, sy, SPARKS[5], 9);
          pset(sx + 1, sy, col, 9);
          pset(sx, sy - 1, col, 9);
          pset(sx, sy + 1, col, 9);
        }
      }
    }

    addOutline((nc) => {
      for (let i = 0; i < SPARKS.length; i++) if (nc === SPARKS[i]) return GLASS[1];
      return LEAD;
    });
    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_butterfly_16bit;
},
function(){
const leather_cricket_ball_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    cBuf[yi * S + xi] = col;
  }

  const INK = hx("#2e0912");
  const RED = [
    hx("#3d0914"),
    hx("#631020"),
    hx("#91182c"),
    hx("#bf2638"),
    hx("#e04a4f"),
    hx("#ff9a91")
  ];
  const SEAM_DARK = hx("#450c17");
  const SEAM_LINE = hx("#e8dfd1");
  const STITCH = hx("#fffdf5");
  const STITCH_SH = hx("#c7b8a3");
  const SPEC = hx("#fff0ee");
  const MOTION = hx("#ffd4cf");

  // Tilt spin axis ~26 degrees so diagonal 3D stitched seam rotates around equator
  const tilt = 0.45;
  const cosT = Math.cos(tilt), sinT = Math.sin(tilt);

  return function(frame = 0) {
    cBuf.fill(0);

    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    // Jaunty vertical bounce with subtle spin speed lines
    const hop = Math.abs(Math.sin(ph));
    const R = 24.5;
    const cx = 36;
    const cy = 38.5 - hop * 6.0;

    // Spin angle rotates the equatorial seam cleanly around the ball!
    const spin = ph * 2;
    const cosS = Math.cos(spin), sinS = Math.sin(spin);

    const x0 = Math.floor(cx - R - 1), x1 = Math.ceil(cx + R + 1);
    const y0 = Math.floor(cy - R - 1), y1 = Math.ceil(cy + R + 1);

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) continue;
        const u = (x - cx) / R;
        const v = (y - cy) / R;
        const r2 = u * u + v * v;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);

        // Rotate normal into ball's local spinning frame (first tilt, then spin around Y)
        const tx = u * cosT - v * sinT;
        const ty = u * sinT + v * cosT;
        const tz = nz;

        // Spin around axis slightly tilted from vertical
        const rx = tx * cosS + tz * sinS;
        const ry = ty;
        const rz = -tx * sinS + tz * cosS;

        // Distance from equator seam (great circle at rx = 0)
        // Gives a full dramatic rotating seam crossing front, side & back!
        const dSeam = Math.abs(rx);
        const lon = Math.atan2(ry, rz); // [-PI..PI]

        // Glossy lighting anchored to upper-left light source
        const diff = -0.45 * u - 0.50 * v + 0.74 * nz;
        const rim = Math.max(0, 1 - nz);
        const specSpot = Math.hypot(u + 0.36, v + 0.38);

        let col;
        if (dSeam < 0.032) {
          // Recessed dark center seam groove
          col = SEAM_DARK;
        } else if (dSeam < 0.135) {
          // Double parallel raised cream-white leather stitch rows!
          const rowOuter = Math.abs(dSeam - 0.092) < 0.026;
          const stitchDash = Math.sin(lon * 24) > -0.15;
          if (rowOuter && stitchDash) {
            col = diff > 0.05 ? STITCH : STITCH_SH;
          } else if (Math.abs(dSeam - 0.055) < 0.014) {
            col = diff > 0.2 ? SEAM_LINE : STITCH_SH;
          } else {
            // Crimson leather strip holding the stitched seam
            col = diff > 0.35 ? RED[3] : diff > -0.05 ? RED[2] : RED[1];
          }
        } else {
          // Polished crimson leather sphere ramp with faint micro-grain
          const grain = (((Math.round(rx * 18) * 7 + Math.round(ry * 18) * 13) & 7) === 0) ? 1 : 0;
          if (specSpot < 0.17) col = SPEC;
          else if (specSpot < 0.27) col = RED[5];
          else if (diff > 0.68) col = RED[4];
          else if (diff > 0.36) col = grain ? RED[2] : RED[3];
          else if (diff > 0.04) col = RED[2];
          else if (diff > -0.25) col = rim > 0.75 ? RED[0] : RED[1];
          else col = RED[0];
        }
        pset(x, y, col);
      }
    }

    // Crisp curved bounce arc accents underneath when airborne
    if (hop > 0.45) {
      for (let dx = -9; dx <= 9; dx += 2) {
        const y = Math.round(64 - Math.abs(dx) * 0.15);
        if (Math.abs(dx) > 2) pset(cx + dx, y, MOTION);
      }
    }

    // Selective dark crimson ink outline
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        if (srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S]) {
          cBuf[i] = INK;
        }
      }
    }

    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leather_cricket_ball_16bit;
},
function(){
const brass_pocket_trumpet_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const gBuf = new Uint8Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    const i = yi * S + xi;
    cBuf[i] = col;
    gBuf[i] = g;
  }

  function capsule(x0, y0, x1, y1, r, fn, g) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const side = ((x - qx) * -dy + (y - qy) * dx) / (len * Math.max(0.4, r));
          const col = typeof fn === "function" ? fn(t, side, d / Math.max(0.4, r)) : fn;
          pset(x, y, col, g);
        }
      }
    }
  }

  function ellipse(cx, cy, rx, ry, fn, g) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const col = typeof fn === "function" ? fn(u, v) : fn;
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function drawPipeLoop(cx, cy, rx, ry, thick, colFn, grp) {
    const steps = 64;
    for (let s = 0; s <= steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;
      ellipse(px, py, thick, thick, (_u, v) => colFn(a, v), grp);
    }
  }

  function drawNote(cx, cy, col, grp) {
    // Plump eighth note icon
    ellipse(cx, cy, 2.3, 1.7, col, grp);
    for (let dy = 0; dy <= 7; dy++) pset(cx + 2, cy - dy, col, grp);
    pset(cx + 3, cy - 6, col, grp);
    pset(cx + 4, cy - 5, col, grp);
    pset(cx + 4, cy - 4, col, grp);
    pset(cx + 1, cy - 1, hx("#ffffff"), grp);
  }

  function addOutline(colFn) {
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        const nc = srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S];
        if (nc) {
          cBuf[i] = colFn(nc);
          gBuf[i] = 255;
        }
      }
    }
  }

  const INK = hx("#331d0c");
  const NOTE_INK = hx("#26223b");
  const BRASS = [hx("#54320c"), hx("#855417"), hx("#bf8526"), hx("#ebb23c"), hx("#ffdf73"), hx("#fff7c2")];
  const BELL_IN = [hx("#291607"), hx("#52310e"), hx("#8a581c")];
  const PEARL = [hx("#c7d6e6"), hx("#f0f6fc"), hx("#ffffff")];
  const SILV = [hx("#7c8ba1"), hx("#ccd8e6")];
  const NOTES = [hx("#ff7aa8"), hx("#5cd6ff"), hx("#ffe066")];

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const sheenX = 12 + (t / 36) * 48;

    const brassBand = (_a, v) => {
      if (v < -0.5) return BRASS[5];
      if (v < -0.1) return BRASS[4];
      if (v < 0.35) return BRASS[2];
      return BRASS[0];
    };

    // 1. Compact coiled lower pocket-trumpet tubing loop behind valves
    drawPipeLoop(31, 44, 13.5, 9.5, 3.0, brassBand, 1);
    drawPipeLoop(34, 38, 12.0, 6.2, 2.7, brassBand, 1);

    // 2. Left leadpipe & cute tapered silver-brass mouthpiece
    capsule(9, 34, 23, 34, 2.2, (_tt, side) => side < -0.3 ? BRASS[5] : side > 0.35 ? BRASS[0] : BRASS[3], 2);
    capsule(7, 34, 12, 34, 3.2, (_tt, side) => side < -0.25 ? SILV[1] : SILV[0], 2);
    ellipse(7, 34, 1.6, 3.3, BELL_IN[0], 2);

    // 3. Flared golden brass bell sweeping boldly right & slightly upward
    for (let dx = 0; dx <= 21; dx++) {
      const u = dx / 21;
      const hw = 3.0 + Math.pow(u, 2.2) * 11.2;
      const x = 35 + dx;
      const cy = 34 - u * 4.5;
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const v = dy / Math.max(1, hw);
        const glint = Math.abs(x - sheenX) < 3.0 && v < 0.1;
        let col = BRASS[3];
        if (glint) col = BRASS[5];
        else if (v < -0.45) col = BRASS[4];
        else if (v < 0.1) col = BRASS[3];
        else if (v < 0.55) col = BRASS[2];
        else col = BRASS[1];
        if (dy > hw - 1.5) col = BRASS[0];
        pset(x, cy + dy, col, 3);
      }
    }
    // Deep warm inner bell throat facing slightly forward-right
    ellipse(56, 29.5, 4.4, 13.8, (u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.84) return BRASS[4];
      if (u < -0.25) return BELL_IN[0];
      if (u < 0.2) return BELL_IN[1];
      return BELL_IN[2];
    }, 4);
    // Bright crisp specular bell rim crescent
    for (let a = -1.2; a <= 1.2; a += 0.1) {
      pset(56 + Math.cos(a) * 4.2, 29.5 + Math.sin(a) * 13.4, a < 0 ? BRASS[5] : BRASS[3], 4);
    }

    // 4. Three chunky vertical piston valve casings with animated pearl buttons!
    for (let i = 0; i < 3; i++) {
      const vx = 25 + i * 6.5;
      const topY = 30;
      const botY = 49;
      // Alternating bouncy piston valve rhythm
      const pPhase = (t - i * 12 + 36) % 36;
      const press = pPhase < 10 ? Math.sin((pPhase / 10) * Math.PI) * 3.8 : 0;

      // Valve bottom cap
      ellipse(vx, botY + 1, 2.7, 1.5, BRASS[0], 5);
      // Valve cylinder barrel
      for (let y = topY; y <= botY; y++) {
        for (let dx = -2; dx <= 2; dx++) {
          let col = dx === -2 ? BRASS[4] : dx === -1 ? BRASS[5] : dx === 2 ? BRASS[0] : BRASS[2];
          if (y === topY || y === botY - 1) col = BRASS[1];
          pset(vx + dx, y, col, 5);
        }
      }
      // Animated thin silver piston stem
      const stemTop = Math.round(topY - 6 + press);
      for (let y = stemTop; y < topY; y++) {
        pset(vx, y, SILV[1], 6);
        pset(vx - 1, y, SILV[0], 6);
      }
      // Chunky pearl-white finger button cap
      ellipse(vx, stemTop, 2.8, 1.5, (_u, v) => v < 0 ? PEARL[2] : PEARL[0], 6);
    }

    // Bottom tiny spit-valve lever detail
    capsule(42, 46, 47, 49, 1.1, BRASS[1], 5);

    // 5. Joyful musical eighth notes floating up-right from the bell (~84% occ)
    for (let k = 0; k < 2; k++) {
      const np = ((t / 36) + k * 0.5) % 1;
      if (np < 0.85) {
        const nx = 54 + np * 5;
        const ny = 24 - np * 8.5 + Math.sin(np * Math.PI * 2 + ph) * 1.4;
        if (nx <= 62 && ny >= 11) {
          drawNote(nx, ny, NOTES[(k + Math.floor(t / 18)) % 3], 9);
        }
      }
    }

    addOutline((nc) => {
      if (nc === NOTES[0] || nc === NOTES[1] || nc === NOTES[2]) return NOTE_INK;
      return INK;
    });
    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_pocket_trumpet_16bit;
},
function(){
const polished_tiger_eye_gem_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    cBuf[yi * S + xi] = col;
  }

  function sparkle(cx, cy, r, col, core) {
    for (let d = -r; d <= r; d++) {
      pset(cx + d, cy, col);
      pset(cx, cy + d, col);
    }
    pset(cx, cy, core);
  }

  const INK = hx("#241108");
  const RAMP = [
    hx("#2e160a"), // deep espresso
    hx("#542810"), // roasted chestnut
    hx("#824417"), // warm bronze
    hx("#ba701e"), // amber ochre
    hx("#e8a631"), // bright honey gold
    hx("#ffdc6e"), // radiant sunlit gold
    hx("#fff7c7")  // silky cream glint
  ];
  const WHITE = hx("#ffffff");

  // Organic smooth tumbled cabochon pebble mask
  function inStone(x, y) {
    const u = (x - 36) / 26.5;
    const v = (y - 37) / 21.0;
    // Gently tilted cushion-oval silhouette with subtle flat-polished bottom curve
    const ru = u * 0.96 + v * 0.16;
    const rv = -u * 0.18 + v * 0.98;
    const squash = rv > 0.35 ? 1 + (rv - 0.35) * 0.45 : 1;
    const warp = Math.sin(u * 2.2) * 0.06 - Math.cos(v * 2.5) * 0.04;
    return (ru * ru + (rv * squash) * (rv * squash) + warp) <= 0.98;
  }

  return function(frame = 0) {
    cBuf.fill(0);

    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    // Sweeping golden chatoyant light band glides smoothly across curved stone
    const bandPos = Math.sin(ph) * 0.72;
    const bandPos2 = -0.75 + Math.cos(ph) * 0.45;

    for (let y = 11; y <= 62; y++) {
      for (let x = 7; x <= 64; x++) {
        if (!inStone(x, y)) continue;
        const u = (x - 36) / 26.5;
        const v = (y - 37) / 21.0;
        const r2 = Math.min(0.99, u * u * 0.92 + v * v * 0.95);
        const nz = Math.sqrt(1 - r2);

        // Silky tiger's-eye mineral fiber bands slanted diagonally
        const fCoord = v * 9.5 + u * 2.6 + Math.sin(u * 3.8 + v * 1.4) * 0.65;
        const strata = Math.sin(fCoord * 2.4) * 0.5 + 0.5;
        const fine = Math.sin(fCoord * 9.0 + u * 4.0) * 0.16;

        // Crisp focused moving cat's-eye golden chatoyant sheen band!
        const distBand = Math.abs((u * 0.85 - v * 0.42) - bandPos);
        const chatoyance = Math.exp(-distBand * distBand * 38.0);
        const distBand2 = Math.abs((u * 0.85 - v * 0.42) - bandPos2);
        const secondary = Math.exp(-distBand2 * distBand2 * 48.0) * 0.36;

        // Base spherical cabochon shading
        const lit = -0.35 * u - 0.42 * v + 0.62 * nz;
        // Crisp compact upper-left diagonal glossy polish streak (no ring-around-dot)
        const isGloss = (Math.abs((u + 0.34) * 0.72 + (v + 0.42) * 0.68) < 0.055 && u > -0.56 && u < -0.18 && v < -0.24);
        const isDot = Math.hypot(u + 0.48, v + 0.30) < 0.055;

        // Subtle warm bounce glow along lower-right edge
        const rimBounce = r2 > 0.78 && u + v > 0.48 ? 0.14 : 0;

        let val = lit * 0.40 + strata * 0.42 + fine + chatoyance * 0.68 + secondary + rimBounce;
        // Deep espresso-mahogany vs golden fiber contrast
        if (strata < 0.32 && chatoyance < 0.35) val -= 0.24;

        let idx;
        if (isDot) {
          cBuf[y * S + x] = WHITE;
          continue;
        } else if (isGloss) {
          idx = 6;
        } else if (val > 0.96) idx = 6;
        else if (val > 0.79) idx = 5;
        else if (val > 0.60) idx = 4;
        else if (val > 0.42) idx = 3;
        else if (val > 0.26) idx = 2;
        else if (val > 0.11) idx = 1;
        else idx = 0;

        cBuf[y * S + x] = RAMP[idx];
      }
    }

    // Crisp glints blinking when golden sheen sweeps across stone crown
    if (bandPos > -0.25 && bandPos < 0.25) {
      sparkle(25 + Math.round(bandPos * 10), 25, 2, RAMP[6], WHITE);
    }
    if (bandPos > 0.35) {
      sparkle(48, 30, 1, RAMP[5], WHITE);
    }
    if (bandPos < -0.35) {
      sparkle(18, 42, 1, RAMP[5], WHITE);
    }

    // Deep warm mahogany-plum outline
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        if (srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S]) {
          cBuf[i] = INK;
        }
      }
    }

    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return polished_tiger_eye_gem_16bit;
},
function(){
const woven_straw_whisk_broom_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s), sg: new Uint8Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function star(b, cx, cy, r, col, core, grp = 9) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(b, xi + d, yi, col, grp);
      pset(b, xi, yi + d, col, grp);
    }
    if (r >= 2) {
      pset(b, xi - 1, yi - 1, col, grp);
      pset(b, xi + 1, yi - 1, col, grp);
      pset(b, xi - 1, yi + 1, col, grp);
      pset(b, xi + 1, yi + 1, col, grp);
    }
    if (core) pset(b, xi, yi, core, grp);
  }
  function outline(b, colFn) {
    const s = b.sz;
    b.sc.set(b.c);
    b.sg.set(b.g);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        const nc = b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s];
        if (nc) {
          b.c[i] = colFn(nc);
          b.g[i] = 255;
        }
      }
    }
  }

  const b = mkBuf(sz);
  const K = hex("#2d181e");
  const STRAW = [hex("#5c3a16"), hex("#8c5e23"), hex("#bd8734"), hex("#dfb052"), hex("#f5d882"), hex("#fff0b8")];
  const RED = [hex("#57111e"), hex("#961c2e"), hex("#cf343c"), hex("#f26157"), hex("#ffa69b")];
  const SPARK = [hex("#d99838"), hex("#ffdc66"), hex("#fffbe0")];
  const SPARK_OUT = hex("#6e4312");
  const GOLD_K = hex("#593212");

  function outCol(nc) {
    if (nc === SPARK[0] || nc === SPARK[1] || nc === SPARK[2]) return SPARK_OUT;
    if (nc === STRAW[0] || nc === STRAW[1]) return K;
    return nc === RED[0] || nc === RED[1] ? hex("#300912") : GOLD_K;
  }

  return function(frame = 0) {
    clearB(b);
    const t = frame % 32;
    const ph = (t / 32) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.23;
    const vel = Math.cos(ph);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px = 36, py = 15;

    // Draw hanging crimson cord loop at top of handle
    for (let a = 0; a < 28; a++) {
      const th = (a / 28) * Math.PI * 2;
      const lx = Math.cos(th) * 3.6;
      const ly = -3.4 + Math.sin(th) * 2.8;
      const wx = px + lx * ca - ly * sa;
      const wy = py + lx * sa + ly * ca;
      const c = ly < -3.4 ? RED[3] : (lx < 0 ? RED[2] : RED[1]);
      pset(b, Math.round(wx), Math.round(wy), c, 1);
      pset(b, Math.round(wx + 0.6), Math.round(wy), c, 1);
    }

    // Iterate over pixel canvas transforming into broom local coords for crisp anti-hole raster
    for (let y = 10; y < sz - 8; y++) {
      for (let x = 6; x < sz - 6; x++) {
        const dx = x + 0.5 - px;
        const dy = y + 0.5 - py;
        let lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (ly < 0 || ly > 44.5) continue;

        // Subtle bristle flex lagging opposite the sweep motion
        if (ly > 16) {
          const flex = (ly - 16) / 28.5;
          lx -= vel * flex * flex * 3.6;
        }

        // Handle profile (ly: 0..17) vs flaring whisk fan (ly: 17..44.5)
        let hw;
        if (ly < 9) {
          hw = 4.3 + Math.sin((ly / 9) * Math.PI) * 0.7;
        } else if (ly < 17) {
          hw = 4.2 + (ly - 9) * 0.14;
        } else {
          const f = (ly - 17) / 27.5;
          hw = 5.3 + Math.pow(f, 0.88) * 15.2;
        }

        // Scalloped natural bristle tips along bottom edge
        let tipCut = 44.0;
        if (ly > 39.5) {
          const u = lx / Math.max(1, hw);
          const arch = (1 - u * u) * 1.3;
          const tufts = Math.sin(u * 26) * 0.85 + Math.cos(u * 43 + 1.2) * 0.5;
          tipCut = 42.8 + arch + tufts;
        }
        if (Math.abs(lx) > hw || ly > tipCut) continue;

        const u = lx / Math.max(1, hw);
        let col;
        let grp = 2;

        // Handle cap & red woven cord binding (ly: 0..17.5)
        if (ly < 2.6) {
          // Straw knob protruding cleanly above binding
          const strand = Math.sin(lx * 3.8);
          col = strand > 0.3 ? STRAW[4] : (u < -0.2 ? STRAW[3] : STRAW[2]);
          grp = 1;
        } else if (ly < 17.5) {
          // Braided crimson thread wrap with diamond criss-cross pattern
          const band = (ly - 2.6) % 3.0;
          const diagA = Math.abs(((lx + ly * 1.25 + 30) % 4.3) - 2.15);
          const diagB = Math.abs(((lx - ly * 1.25 + 30) % 4.3) - 2.15);
          const isWeave = diagA < 0.7 || diagB < 0.7;
          const shade = -u * 0.65 - (band < 1.0 ? 0.35 : -0.1);
          if (ly > 14.0 && ly < 15.9 && Math.abs(lx) < 3.6) {
            // Golden decorative center cinch ring
            col = u < -0.2 ? STRAW[5] : (u < 0.3 ? STRAW[3] : STRAW[1]);
          } else if (ly > 16.0 && ly < 17.5) {
            col = u < 0 ? RED[3] : RED[1];
          } else if (shade > 0.48) col = RED[4];
          else if (shade > 0.14) col = isWeave ? RED[3] : RED[2];
          else if (shade > -0.26) col = isWeave ? RED[2] : RED[1];
          else col = RED[0];
          // Tiny straw peaks peeking slightly through diamond gaps near bottom
          if (ly > 10.2 && ly < 13.5 && !isWeave && ((Math.floor(lx + 10) + Math.floor(ly)) % 3 === 0)) {
            col = u < 0 ? RED[1] : RED[0];
          }
          grp = 1;
        } else {
          // Woven straw whisk fan with two crisp red stitched binding rows
          const f = (ly - 17.5) / 27.0;
          const stitch1 = Math.abs(ly - (24.5 + u * u * 1.6));
          const stitch2 = Math.abs(ly - (31.5 + u * u * 2.3));
          const stitchOn = (stitch1 < 1.15 && Math.cos(u * 21) > -0.35) || (stitch2 < 1.1 && Math.cos(u * 27 + 0.7) > -0.3);
          if (stitchOn) {
            col = u < -0.25 ? RED[4] : (u < 0.3 ? RED[2] : RED[1]);
            grp = 3;
          } else {
            // Crisp radiating straw stalk fibers
            const stalkAngle = u * 17.5;
            const rib = Math.sin(stalkAngle * Math.PI);
            const fine = Math.sin(stalkAngle * Math.PI * 2.0 + ly * 0.18);
            const light = -u * 0.55 + (1 - f) * 0.25 + rib * 0.28 + fine * 0.1;
            const nearGap = stitch1 < 2.1 || stitch2 < 2.0;
            const tipDark = ly > tipCut - 2.3;
            if (tipDark && rib < -0.1) col = STRAW[0];
            else if (nearGap && rib < 0.15) col = STRAW[1];
            else if (light > 0.56) col = STRAW[5];
            else if (light > 0.30) col = STRAW[4];
            else if (light > 0.04) col = STRAW[3];
            else if (light > -0.22) col = STRAW[2];
            else if (light > -0.48) col = STRAW[1];
            else col = STRAW[0];

            // Subtle dark separations between main straw bundles
            if (Math.abs(Math.sin(stalkAngle * Math.PI * 0.5)) < 0.08 && f > 0.15) {
              col = u < 0.1 ? STRAW[1] : STRAW[0];
            }
          }
        }
        pset(b, x, y, col, grp);
      }
    }

    // Little stardust sparkles brushed away on both sides of the sweeping tips
    const dustDefs = [
      { s0: 0, side: 1, ox: 20, oy: 53 },
      { s0: 9, side: 1, ox: 26, oy: 50 },
      { s0: 16, side: -1, ox: 52, oy: 53 },
      { s0: 23, side: -1, ox: 46, oy: 49 },
      { s0: 4, side: -1, ox: 54, oy: 57 },
      { s0: 19, side: 1, ox: 18, oy: 49 }
    ];
    for (let i = 0; i < dustDefs.length; i++) {
      const d = dustDefs[i];
      const age = (t + d.s0) % 16;
      if (age < 11) {
        const life = age / 11;
        const sx = d.ox + d.side * life * -10;
        const sy = d.oy - Math.sin(life * Math.PI) * 5.5 - life * 2.5;
        if (age >= 2 && age <= 5) {
          star(b, sx, sy, 2, SPARK[1], SPARK[2], 9);
        } else if (age === 1 || age === 6 || age === 7) {
          star(b, sx, sy, 1, SPARK[1], SPARK[2], 9);
        } else {
          pset(b, Math.round(sx), Math.round(sy), age < 9 ? SPARK[1] : SPARK[0], 9);
        }
      }
    }

    outline(b, outCol);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woven_straw_whisk_broom_16bit;
},
function(){
const golden_shield_dome_fx_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function star(b, cx, cy, r, col, core, grp = 9) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(b, xi + d, yi, col, grp);
      pset(b, xi, yi + d, col, grp);
    }
    if (r >= 2) {
      pset(b, xi - 1, yi - 1, col, grp);
      pset(b, xi + 1, yi - 1, col, grp);
      pset(b, xi - 1, yi + 1, col, grp);
      pset(b, xi + 1, yi + 1, col, grp);
    }
    if (core) pset(b, xi, yi, core, grp);
  }
  function outline(b, col) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        if (b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s]) {
          b.c[i] = col;
          b.g[i] = 255;
        }
      }
    }
  }

  // Distance to closest edge of an axial pointy-top hexagonal lattice
  function hexEdgeDist(px, py, scale) {
    const q = (Math.sqrt(3) / 3 * px - py / 3) / scale;
    const r = (2 / 3 * py) / scale;
    const s = -q - r;
    let rq = Math.round(q), rr = Math.round(r), rs = Math.round(s);
    const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs;
    else if (dr > ds) rr = -rq - rs;
    const cx = scale * Math.sqrt(3) * (rq + rr * 0.5);
    const cy = scale * 1.5 * rr;
    const lx = Math.abs(px - cx), ly = Math.abs(py - cy);
    // Pointy-top hex boundary distances from center
    const dVert = scale * 0.8660254 - lx;
    const dDiag = scale * 0.8660254 - (lx * 0.5 + ly * 0.8660254);
    return Math.min(dVert, dDiag);
  }

  const b = mkBuf(sz);
  const K = hex("#4d2508");
  const GOLD = [hex("#7a3c0c"), hex("#b56410"), hex("#e39b1c"), hex("#fad03c"), hex("#fff085"), hex("#ffffe8")];

  const cx = 36, cy = 36, R = 23.2;

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    // Defense ripple wave sweeping cleanly upward from bottom to top (hero midpoint at f0)
    const wavePos = ((t + 16) % 36) / 36;
    const waveY = 1.25 - wavePos * 2.5;
    const pulseR = R + Math.sin(ph) * 0.7;

    for (let y = 6; y < sz - 6; y++) {
      for (let x = 6; x < sz - 6; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > pulseR + 0.6) continue;

        const nx = dx / pulseR;
        const ny = dy / pulseR;
        const nr = dist / pulseR;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nr * nr)));

        // Spherical UV distortion wraps the flat honeycomb grid around the sphere!
        const warp = 1 / (0.68 + 0.36 * nz);
        const ux = dx * warp;
        const uy = dy * warp;
        const hexD = hexEdgeDist(ux, uy, 8.2);
        const waveDelta = Math.abs(ny - waveY);
        const inWave = waveDelta < 0.28;
        const light = -0.45 * nx - 0.55 * ny + 0.68 * nz;

        // Crisp double outer spherical barrier ring
        if (nr >= 0.895) {
          let col;
          if (inWave && waveDelta < 0.14) col = GOLD[5];
          else if (nr > 0.945) col = light > 0.2 ? GOLD[4] : (light > -0.25 ? GOLD[2] : GOLD[1]);
          else col = light > 0.1 ? GOLD[5] : (light > -0.2 ? GOLD[3] : GOLD[2]);
          pset(b, x, y, col, 1);
          continue;
        }

        // Outer honeycomb bevel glow rim (opaque dithered micro-dots near edge)
        const rimDot = nr > 0.77 && ((x + y) % 2 === 0) && ((x * 3 + y) % 3 !== 0);
        // Hexagonal honeycomb strut lines!
        const lineW = inWave ? 1.85 : (nr > 0.62 ? 1.45 : 1.15);
        if (hexD < lineW) {
          let col;
          if (inWave) {
            col = waveDelta < 0.11 || hexD < 0.6 ? GOLD[5] : GOLD[4];
          } else if (hexD < 0.52 && light > 0.32) {
            col = GOLD[5];
          } else if (light > 0.55) {
            col = GOLD[4];
          } else if (light > 0.22) {
            col = GOLD[3];
          } else if (light > -0.15) {
            col = GOLD[2];
          } else {
            col = GOLD[1];
          }
          pset(b, x, y, col, 1);
        } else if (hexD < lineW + 1.0 && inWave) {
          // Secondary bright ripple echo flanking the energized honeycomb wires
          pset(b, x, y, GOLD[3], 2);
        } else if (inWave && waveDelta < 0.11 && ((x + y) % 2 === 0)) {
          // Crisp solid checker shimmer along advancing ripple arc
          pset(b, x, y, GOLD[4], 2);
        } else if (rimDot && hexD < 3.6) {
          pset(b, x, y, light > 0.1 ? GOLD[3] : GOLD[1], 2);
        } else if (nx < -0.28 && ny < -0.22 && nr > 0.60 && nr < 0.76 && Math.abs(nx + ny + 0.86) < 0.08) {
          // Glossy spherical specular crescent streak
          pset(b, x, y, GOLD[5], 2);
        }
      }
    }

    // Crisp hex vertex energy nodes that flash bright when the defense ripple passes
    for (let k = 0; k < 6; k++) {
      const a = ph + (k / 6) * Math.PI * 2;
      const sx = cx + Math.cos(a) * (pulseR + 2.2);
      const sy = cy + Math.sin(a) * (pulseR + 1.8);
      const big = (k + (t / 6 | 0)) % 3 === 0;
      if (big) star(b, sx, sy, 2, GOLD[4], GOLD[5], 9);
      else star(b, sx, sy, 1, GOLD[3], GOLD[5], 9);
    }

    // Interior floating bright energy motes rising with the ripple
    const motes = [
      { ox: -10, oy: 0.2 },
      { ox: 8, oy: 0.55 },
      { ox: -3, oy: 0.8 },
      { ox: 14, oy: 0.1 }
    ];
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const myP = (wavePos + m.oy) % 1;
      const my = cy + 17 - myP * 34;
      const mx = cx + m.ox + Math.sin(myP * Math.PI * 2 + i) * 2.2;
      if (Math.hypot(mx - cx, my - cy) < R - 4) {
        if (myP > 0.3 && myP < 0.7) star(b, mx, my, 1, GOLD[4], GOLD[5], 9);
        else pset(b, Math.round(mx), Math.round(my), GOLD[5], 9);
      }
    }

    outline(b, K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_shield_dome_fx_16bit;
},
function(){
const locked_chest_key_ui_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function disc(b, cx, cy, r, fn, grp = 1) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / r, v = (j + 0.5 - cy) / r;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(u, v) : fn;
          if (c) pset(b, i, j, c, grp);
        }
      }
    }
  }
  function star(b, cx, cy, r, col, core, grp = 9) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(b, xi + d, yi, col, grp);
      pset(b, xi, yi + d, col, grp);
    }
    if (r >= 2) {
      pset(b, xi - 1, yi - 1, col, grp);
      pset(b, xi + 1, yi - 1, col, grp);
      pset(b, xi - 1, yi + 1, col, grp);
      pset(b, xi + 1, yi + 1, col, grp);
    }
    if (core) pset(b, xi, yi, core, grp);
  }
  function outline(b, colFn) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        const nc = b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s];
        if (nc) {
          b.c[i] = colFn(nc);
          b.g[i] = 255;
        }
      }
    }
  }

  const b = mkBuf(sz);
  const K = hex("#26121b");
  const WOOD = [hex("#4a121b"), hex("#7a1d28"), hex("#b02d34"), hex("#d94c45"), hex("#f27968")];
  const GOLD = [hex("#5c330c"), hex("#995c10"), hex("#cf9019"), hex("#f2c43a"), hex("#ffea82"), hex("#ffffe8")];
  const KEY_DARK = hex("#1b0c14");
  const SPARK_OUT = hex("#6b3c0e");

  function outCol(nc) {
    if (nc === GOLD[5] || nc === GOLD[4]) return SPARK_OUT;
    return K;
  }

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    // Excited eager little shakes in two lively bursts + soft idle pulse
    let sx = 0, sy = 0;
    let glow = 0.72 + 0.28 * Math.sin((t / 36) * Math.PI * 2);
    if (t >= 3 && t <= 11) {
      sx = (t % 2 === 0 ? 1 : -1) * (t === 7 ? 2 : 1);
      sy = (t === 5 || t === 7 || t === 9) ? -1 : 0;
      glow = 1.0;
    } else if (t >= 21 && t <= 27) {
      sx = (t % 2 === 0 ? -1 : 1);
      sy = (t === 24) ? -1 : 0;
      glow = 0.96;
    } else if (t === 0 || t === 1 || t === 35) {
      glow = 1.0;
    }

    const x0 = 10 + sx;
    const x1 = 62 + sx;
    const w = x1 - x0;
    const lidTop = 15 + sy;
    const seamY = 35 + sy;
    const botY = 58 + sy;

    // 1. Arched domed red wooden lid
    for (let y = lidTop; y < seamY; y++) {
      const v = (y - lidTop) / (seamY - lidTop);
      const inset = Math.round(Math.pow(1 - v, 2.2) * 5.0);
      for (let x = x0 + inset; x < x1 - inset; x++) {
        const u = (x - x0) / w;
        const band = x < x0 + 6 || x >= x1 - 6 || y < lidTop + 3 || y >= seamY - 3;
        const centerBand = x >= 32 + sx && x < 40 + sx;
        if (band || centerBand) {
          // Gleaming curved gold strap shading
          const l = (1 - v) * 0.68 - (u - 0.35) * 0.35;
          let gc = l > 0.72 ? GOLD[5] : (l > 0.45 ? GOLD[4] : (l > 0.18 ? GOLD[3] : (l > -0.05 ? GOLD[2] : GOLD[1])));
          if (x === x0 + inset || x === x1 - inset - 1 || y === seamY - 1) gc = GOLD[0];
          if (y === lidTop + 1 && u > 0.15 && u < 0.8) gc = GOLD[5];
          pset(b, x, y, gc, 2);
        } else {
          // Crimson lacquered wood planks on domed lid
          const plank = Math.floor((y - lidTop) / 5);
          const seam = (y - lidTop) % 5 === 0 && y > lidTop + 2;
          const l = (1 - v) * 0.65 - (u - 0.35) * 0.32 + (plank === 1 ? 0.08 : 0);
          let wc = seam ? WOOD[0] : (l > 0.68 ? WOOD[4] : (l > 0.42 ? WOOD[3] : (l > 0.16 ? WOOD[2] : WOOD[1])));
          if ((x * 7 + plank * 13) % 19 === 0 && !seam) wc = WOOD[Math.max(0, l > 0.4 ? 2 : 0)];
          pset(b, x, y, wc, 1);
        }
      }
    }

    // 2. Front rectangular red wood chest body
    for (let y = seamY; y < botY; y++) {
      const v = (y - seamY) / (botY - seamY);
      for (let x = x0 + 1; x < x1 - 1; x++) {
        const u = (x - x0) / w;
        const rim = y < seamY + 3 || y >= botY - 4 || x < x0 + 6 || x >= x1 - 6;
        if (rim) {
          let gc;
          if (y === seamY) gc = GOLD[0];
          else if (y === seamY + 1) gc = u < 0.6 ? GOLD[4] : GOLD[3];
          else if (y >= botY - 2 || x === x0 + 1 || x === x1 - 2) gc = GOLD[0];
          else if (v < 0.55) gc = u < 0.45 ? GOLD[3] : GOLD[2];
          else gc = GOLD[1];
          pset(b, x, y, gc, 2);
        } else {
          // Wood plank body with recessed horizontal shadow below lid
          const plankSeam = (y - seamY) === 10 || (y - seamY) === 15;
          let wc;
          if (y === seamY + 3) wc = WOOD[0];
          else if (plankSeam) wc = WOOD[0];
          else if (v < 0.35 && u < 0.65) wc = WOOD[3];
          else if (v < 0.72) wc = WOOD[2];
          else wc = WOOD[1];
          if ((x * 5 + y * 2) % 23 === 0 && !plankSeam) wc = WOOD[1];
          pset(b, x, y, wc, 1);
        }
      }
    }

    // Decorative gold rivets along the metal corner bands
    const rxArr = [x0 + 3, x1 - 4];
    const ryArr = [lidTop + 8, lidTop + 15, seamY + 6, seamY + 12, botY - 7];
    for (const rx of rxArr) {
      for (const ry of ryArr) {
        pset(b, rx, ry, GOLD[5], 3);
        pset(b, rx + 1, ry, GOLD[2], 3);
        pset(b, rx, ry + 1, GOLD[0], 3);
        pset(b, rx + 1, ry + 1, GOLD[0], 3);
      }
    }

    // Small crisp gold side handles
    rect(b, x0 - 2, seamY + 6, 3, 7, GOLD[1], 2);
    pset(b, x0 - 2, seamY + 7, GOLD[4], 2);
    pset(b, x0 - 2, seamY + 8, GOLD[3], 2);
    rect(b, x1 - 1, seamY + 6, 3, 7, GOLD[1], 2);
    pset(b, x1, seamY + 7, GOLD[3], 2);

    // 3. Proud central golden escutcheon lock plate
    const lx = 36 + sx, ly = 36 + sy;
    disc(b, lx, ly - 1, 7.6, (u, v) => {
      const l = -0.45 * u - 0.55 * v + 0.55;
      if (u * u + v * v > 0.78) return GOLD[0];
      return l > 0.65 ? GOLD[5] : (l > 0.35 ? GOLD[4] : (l > 0.05 ? GOLD[3] : GOLD[2]));
    }, 4);
    for (let y = ly + 1; y <= ly + 9; y++) {
      for (let x = lx - 6; x <= lx + 6; x++) {
        const edge = x === lx - 6 || x === lx + 6 || y === ly + 9;
        if (edge) pset(b, x, y, GOLD[0], 4);
        else pset(b, x, y, x < lx ? GOLD[3] : GOLD[2], 4);
      }
    }
    // 4 tiny corner rivets on lock plate
    pset(b, lx - 4, ly + 7, GOLD[5], 4);
    pset(b, lx + 4, ly + 7, GOLD[0], 4);

    // Crisp dark KEYHOLE silhouette framed by a gleaming leaked golden halo!
    const holeGlow = glow > 0.9;
    disc(b, lx, ly, 3.0, holeGlow ? GOLD[5] : GOLD[4], 5);
    disc(b, lx, ly, 1.9, KEY_DARK, 5);
    rect(b, lx - 1, ly + 1, 2, 5, KEY_DARK, 5);
    pset(b, lx - 2, ly + 3, holeGlow ? GOLD[5] : GOLD[4], 5);
    pset(b, lx + 1, ly + 3, holeGlow ? GOLD[5] : GOLD[4], 5);
    if (holeGlow) pset(b, lx, ly, GOLD[5], 5);

    // 4. Expressive golden flash burst rays radiating outward around the keyhole!
    const flareLen = glow > 0.92 ? 12 : (glow > 0.75 ? 8 : 5);
    const burstPhase = t % 18;
    const drawRay = (dx, dy, len) => {
      for (let d = 5; d <= len; d++) {
        const px = Math.round(lx + dx * d);
        const py = Math.round(ly + dy * d);
        const rc = d < len * 0.65 ? GOLD[5] : GOLD[4];
        pset(b, px, py, rc, 9);
      }
    };
    if (burstPhase < 12) {
      const f = Math.sin((burstPhase / 12) * Math.PI);
      const rLen = Math.round(7 + f * (flareLen - 4));
      drawRay(1, 0, rLen);
      drawRay(-1, 0, rLen);
      drawRay(0, -1, Math.round(rLen * 0.92));
      drawRay(0, 1, Math.round(rLen * 0.92));
      if (f > 0.35) {
        drawRay(0.7, -0.7, Math.round(rLen * 0.8));
        drawRay(-0.7, -0.7, Math.round(rLen * 0.8));
        drawRay(0.7, 0.7, Math.round(rLen * 0.76));
        drawRay(-0.7, 0.7, Math.round(rLen * 0.76));
      }
    }

    // Floating twinkling golden sparkles rising around chest!
    const sp = [
      { x: 19, y: 11, o: 0 },
      { x: 54, y: 12, o: 9 },
      { x: 36, y: 9, o: 18 },
      { x: 58, y: 26, o: 27 }
    ];
    for (const s of sp) {
      const a = (t + s.o) % 18;
      if (a < 8) {
        star(b, s.x, s.y - (a >> 2), a >= 2 && a <= 5 ? 2 : 1, GOLD[4], GOLD[5], 9);
      }
    }

    outline(b, outCol);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return locked_chest_key_ui_16bit;
},
function(){
const wooden_river_ferry_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function line(b, x0, y0, x1, y1, col, grp = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      pset(b, Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), col, grp);
    }
  }
  function outline(b, colFn) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        const nc = b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s];
        if (nc) {
          b.c[i] = colFn(nc);
          b.g[i] = 255;
        }
      }
    }
  }

  const b = mkBuf(sz);
  const K = hex("#24151c");
  const WATER_K = hex("#112c4f");
  const WOOD = [hex("#3d2014"), hex("#69371d"), hex("#9c562c"), hex("#c77b42"), hex("#e6a86a")];
  const RED = [hex("#52101a"), hex("#8c1d28"), hex("#c73038"), hex("#ea544a"), hex("#ff8e7a")];
  const CREAM = [hex("#c9b8a0"), hex("#efe2ca"), hex("#fff8ea")];
  const WATER = [hex("#16497a"), hex("#2270b0"), hex("#45a6e0"), hex("#8cd9ff"), hex("#e6f8ff"), hex("#ffffff")];
  const GOLD = hex("#ffd45c");

  function outCol(nc) {
    if (nc === WATER[0] || nc === WATER[1] || nc === WATER[2] || nc === WATER[3] || nc === WATER[4] || nc === WATER[5]) {
      return WATER_K;
    }
    return K;
  }

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const by = 40 + bob;

    // 1. Rear wooden benches & rudder tiller seen through open ferry sides
    rect(b, 20, by - 5, 29, 3, WOOD[1], 1);
    rect(b, 22, by - 4, 25, 1, WOOD[3], 1);
    // Tiller pole at stern (left side)
    line(b, 14, by + 2, 20, by - 4, WOOD[2], 1);
    line(b, 14, by + 1, 19, by - 5, WOOD[4], 1);

    // 2. Vertical canopy wooden posts
    const postX = [22, 34, 46];
    for (const px of postX) {
      rect(b, px, by - 20, 2, 19, WOOD[1], 2);
      rect(b, px, by - 20, 1, 19, WOOD[3], 2);
    }

    // 3. Cute wooden deck safety railings along sides
    rect(b, 15, by - 7, 41, 2, WOOD[3], 2);
    rect(b, 15, by - 5, 41, 1, WOOD[0], 2);
    for (let rx = 17; rx <= 53; rx += 6) {
      rect(b, rx, by - 5, 2, 6, WOOD[2], 2);
      pset(b, rx, by - 5, WOOD[4], 2);
    }

    // Tiny glowing brass lantern hanging beneath bow eaves
    const lx = 50, ly = by - 14;
    pset(b, lx, ly - 2, WOOD[0], 3);
    rect(b, lx - 1, ly - 1, 3, 3, GOLD, 3);
    pset(b, lx, ly, hex("#fffce0"), 3);

    // 4. Striped cheerful red awning canopy roof!
    const roofY = by - 25;
    for (let y = roofY; y <= roofY + 9; y++) {
      const v = (y - roofY) / 9;
      const spread = Math.round(v * 3.5);
      for (let x = 20 - spread; x <= 48 + spread; x++) {
        // Scalloped bottom valance edge
        if (y >= roofY + 8) {
          const sc = (x - 16) % 6;
          if (sc === 0 || sc === 5) continue;
        }
        const stripe = Math.floor((x - 17) / 6) % 2 === 0;
        let col;
        if (y === roofY) col = RED[4];
        else if (y === roofY + 1) col = stripe ? RED[3] : CREAM[2];
        else if (y >= roofY + 7) col = stripe ? RED[0] : CREAM[0];
        else if (stripe) col = v < 0.55 ? RED[2] : RED[1];
        else col = v < 0.55 ? CREAM[1] : CREAM[0];
        pset(b, x, y, col, 3);
      }
    }
    // Roof crest ridge cap + tiny red bow pennant flag
    rect(b, 20, roofY - 1, 29, 2, RED[4], 3);
    rect(b, 21, roofY - 1, 27, 1, GOLD, 3);
    // Crisp horizontal triangular red pennant fluttering left from roof peak mast!
    rect(b, 20, roofY - 6, 1, 6, WOOD[2], 3);
    pset(b, 20, roofY - 7, GOLD, 3);
    for (let fx = 0; fx < 8; fx++) {
      const fy = roofY - 6 + Math.round(Math.sin(ph * 2 - fx * 0.7) * 0.6);
      const half = fx < 3 ? 2 : (fx < 6 ? 1 : 0);
      for (let h = 0; h <= half; h++) {
        pset(b, 19 - fx, fy + h, h === 0 ? RED[4] : RED[2], 3);
      }
    }

    // 5. Curved planked wooden river ferry hull (facing RIGHT!)
    for (let y = by; y <= by + 11; y++) {
      const v = (y - by) / 11;
      const leftIn = Math.round(v * v * 4.5);
      const rightIn = Math.round(Math.pow(v, 1.55) * 9.5);
      const xl = 11 + leftIn;
      const xr = 62 - rightIn;
      for (let x = xl; x <= xr; x++) {
        const u = (x - xl) / Math.max(1, xr - xl);
        const plank = (y - by) % 3 === 0;
        let col;
        if (y === by) {
          col = u > 0.7 ? WOOD[4] : WOOD[3];
        } else if (y === by + 1) {
          col = RED[2];
        } else if (plank && y > by + 2) {
          col = WOOD[0];
        } else if (v > 0.74) {
          col = WOOD[0];
        } else if (v > 0.45) {
          col = u > 0.55 ? WOOD[2] : WOOD[1];
        } else {
          col = u > 0.65 ? WOOD[3] : WOOD[2];
        }
        // Subtle nail rivets on planks
        if (!plank && (x % 11 === 2) && y > by + 2 && y < by + 9) col = WOOD[0];
        pset(b, x, y, col, 4);
      }
    }
    // Crisp curved bow nose highlight (right side)
    pset(b, 62, by - 1, WOOD[4], 4);
    pset(b, 61, by - 1, WOOD[3], 4);
    pset(b, 63, by - 1, GOLD, 4);

    // 6. Sculpted blue river water ribbon & lively white wake waves trailing stern (left!)
    const wyTop = by + 9;
    const wShift = (t / 36) * Math.PI * 2;
    for (let x = 7; x <= 64; x++) {
      const waveH = Math.sin(x * 0.34 - wShift * 2) * 1.3;
      const ySurf = Math.round(wyTop + waveH);
      const botWave = Math.round(wyTop + 7.2 + Math.sin(x * 0.28 + wShift) * 0.9);
      // Taper ends nicely so ribbon floats cleanly with no blocky edges
      const edgeTaper = Math.min(x - 7, 64 - x);
      const effBot = edgeTaper < 5 ? ySurf + Math.max(2, edgeTaper + 1) : botWave;
      for (let y = ySurf; y <= effBot; y++) {
        const d = y - ySurf;
        let col;
        if (x < 22 && d <= 2 && Math.sin(x * 0.6 + wShift * 3) > -0.25) {
          col = d === 0 ? WATER[5] : WATER[4];
        } else if (x >= 56 && d <= 1) {
          col = WATER[5];
        } else if (d === 0) {
          col = WATER[3];
        } else if (d <= 2) {
          col = ((x + Math.round(wShift * 4)) % 9 < 3 && d === 1) ? WATER[4] : WATER[2];
        } else if (d <= 4) {
          col = WATER[1];
        } else {
          col = WATER[0];
        }
        pset(b, x, y, col, 5);
      }
    }
    // Crisp hopping stern white wake foam puffs behind boat (left!)
    for (let k = 0; k < 3; k++) {
      const age = (t + k * 12) % 36;
      const fx = 16 - (age / 36) * 11;
      const fy = wyTop - 1 - Math.sin((age / 36) * Math.PI) * 2.5;
      if (fx >= 6 && age < 26) {
        pset(b, Math.round(fx), Math.round(fy), WATER[5], 9);
        if (age < 15) pset(b, Math.round(fx + 1), Math.round(fy), WATER[4], 9);
      }
    }

    outline(b, outCol);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_river_ferry_16bit;
},
function(){
const stone_millstone_well_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkBuf(s) {
    return { sz: s, c: new Uint32Array(s * s), g: new Uint8Array(s * s), sc: new Uint32Array(s * s) };
  }
  function clearB(b) { b.c.fill(0); b.g.fill(0); }
  function pset(b, x, y, col, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= b.sz || yi < 0 || yi >= b.sz) return;
    const i = yi * b.sz + xi;
    b.c[i] = col;
    b.g[i] = grp;
  }
  function rect(b, x, y, w, h, col, grp = 1) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pset(b, i, j, col, grp);
  }
  function lineW(b, x0, y0, x1, y1, w, col, grp = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const hr = Math.floor(w * 0.5);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t);
      for (let oy = -hr; oy <= hr; oy++) {
        for (let ox = -hr; ox <= hr; ox++) {
          if (Math.hypot(ox, oy) <= w * 0.5 + 0.15) pset(b, px + ox, py + oy, col, grp);
        }
      }
    }
  }
  function disc(b, cx, cy, r, fn, grp = 1) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / r, v = (j + 0.5 - cy) / r;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(u, v) : fn;
          if (c) pset(b, i, j, c, grp);
        }
      }
    }
  }
  function poly(b, pts, col, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) pset(b, i, j, col, grp);
      }
    }
  }
  function outline(b, col) {
    const s = b.sz;
    b.sc.set(b.c);
    for (let y = 1; y < s - 1; y++) {
      const row = y * s;
      for (let x = 1; x < s - 1; x++) {
        const i = row + x;
        if (b.sc[i]) continue;
        if (b.sc[i - 1] || b.sc[i + 1] || b.sc[i - s] || b.sc[i + s]) {
          b.c[i] = col();
          b.g[i] = 255;
        }
      }
    }
  }

  const b = mkBuf(sz);
  const K = hex("#241b28");
  const STONE = [hex("#34303e"), hex("#5b5466"), hex("#857d8f"), hex("#b0a8b8"), hex("#d8d2de")];
  const WOOD = [hex("#3d2113"), hex("#6a3d20"), hex("#9e6233"), hex("#c98a4f"), hex("#e8b67b")];
  const SILVER = [hex("#2d394a"), hex("#546880"), hex("#89a2ba"), hex("#c2d4e6"), hex("#f0f7ff")];
  const WATER = [hex("#1c5891"), hex("#3e96db"), hex("#96dcff"), hex("#effbff")];
  const MOSS = [hex("#2b5e2e"), hex("#599c42"), hex("#94d162")];
  const TAIL = [hex("#6b1b22"), hex("#b8353b"), hex("#e8665a")];

  return function(frame = 0) {
    clearB(b);
    const t = frame % 36;
    const spin = (t / 36) * Math.PI * 2;
    const pumpY = Math.round(Math.sin(spin) * 1.4);

    // Directional wooden/red rudder tail vane behind wind wheel hub (pointing right-back)
    poly(b, [[37, 20], [57, 13], [59, 22], [54, 25], [37, 24]], TAIL[1], 1);
    poly(b, [[39, 20], [56, 14], [56, 18], [39, 22]], TAIL[2], 1);
    lineW(b, 37, 22, 57, 20, 1.3, WOOD[0], 1);

    // 2. Central vertical silver pump pipe & reciprocating pump rod
    rect(b, 35, 22, 3, 28, SILVER[0], 2);
    rect(b, 36, 22 + pumpY, 1, 26, SILVER[3], 2);

    // 3. Sturdy timber A-frame tower lattice rising from stone base
    // Back struts
    lineW(b, 27, 47, 33, 25, 2.0, WOOD[0], 2);
    lineW(b, 45, 47, 39, 25, 2.0, WOOD[0], 2);
    // Cross X-bracing bars
    lineW(b, 28, 44, 42, 36, 1.2, WOOD[1], 2);
    lineW(b, 44, 44, 30, 36, 1.2, WOOD[1], 2);
    lineW(b, 31, 35, 40, 28, 1.1, WOOD[1], 2);
    lineW(b, 41, 35, 32, 28, 1.1, WOOD[1], 2);
    // Horizontal collar decks
    rect(b, 28, 35, 16, 2, WOOD[2], 2);
    rect(b, 28, 35, 16, 1, WOOD[3], 2);
    rect(b, 31, 24, 10, 3, WOOD[2], 2);
    rect(b, 31, 24, 10, 1, WOOD[4], 2);
    // Front main wooden legs
    lineW(b, 24, 49, 32, 25, 2.5, WOOD[2], 3);
    lineW(b, 24, 48, 32, 25, 1.0, WOOD[4], 3);
    lineW(b, 48, 49, 40, 25, 2.5, WOOD[1], 3);
    lineW(b, 47, 48, 39, 25, 1.0, WOOD[3], 3);

    // 4. Rounded cobblestone well base at bottom
    const baseCx = 36, baseTop = 48, baseBot = 62;
    // Water pool nestled inside upper rim
    for (let y = baseTop - 1; y <= baseTop + 3; y++) {
      for (let x = baseCx - 14; x <= baseCx + 14; x++) {
        const dx = (x - baseCx) / 14, dy = (y - (baseTop + 1)) / 3.2;
        if (dx * dx + dy * dy <= 1) {
          const rip = Math.sin((x - baseCx) * 0.7 - spin * 3) > 0.45;
          pset(b, x, y, rip ? WATER[2] : (dx < 0 ? WATER[1] : WATER[0]), 3);
        }
      }
    }
    // Staggered stone masonry front wall
    for (let y = baseTop + 2; y <= baseBot; y++) {
      const v = (y - (baseTop + 2)) / (baseBot - (baseTop + 2));
      const hw = 18 - Math.round(Math.pow(v - 0.5, 2) * 2.5);
      const row = Math.floor((y - baseTop) / 4);
      const mortH = (y - baseTop) % 4 === 0;
      for (let x = baseCx - hw; x <= baseCx + hw; x++) {
        const u = (x - baseCx) / hw;
        const mortV = ((x + (row % 2) * 4) % 8 === 0);
        if (mortH || mortV) {
          pset(b, x, y, STONE[0], 4);
        } else {
          const tileHash = ((Math.floor((x + (row % 2) * 4) / 8) * 7 + row * 11) % 3);
          const l = -u * 0.55 - v * 0.35 + (tileHash - 1) * 0.14;
          const sc = l > 0.32 ? STONE[4] : (l > 0.08 ? STONE[3] : (l > -0.22 ? STONE[2] : STONE[1]));
          pset(b, x, y, sc, 4);
        }
      }
    }
    // Thick bevelled top stone coping rim
    for (let x = baseCx - 19; x <= baseCx + 19; x++) {
      const u = (x - baseCx) / 19;
      if (Math.abs(u) < 0.72) continue;
      pset(b, x, baseTop, STONE[4], 4);
      pset(b, x, baseTop + 1, u < 0 ? STONE[3] : STONE[2], 4);
    }
    rect(b, baseCx - 19, baseTop + 2, 39, 1, STONE[0], 4);
    // Small moss tuft clinging to left edge of stone base
    pset(b, baseCx - 15, baseTop + 5, MOSS[2], 4);
    pset(b, baseCx - 14, baseTop + 5, MOSS[1], 4);
    pset(b, baseCx - 14, baseTop + 6, MOSS[0], 4);
    pset(b, baseCx - 16, baseTop + 6, MOSS[1], 4);
    pset(b, baseCx - 15, baseTop + 7, MOSS[0], 4);

    // Side wooden water spout & sparkling trickling water drops!
    rect(b, 48, baseTop + 3, 9, 3, WOOD[2], 4);
    rect(b, 48, baseTop + 3, 9, 1, WOOD[4], 4);
    rect(b, 48, baseTop + 5, 9, 1, WOOD[0], 4);
    const dropA = (t % 18) / 18;
    const dropB = ((t + 9) % 18) / 18;
    pset(b, 57, baseTop + 5, WATER[2], 5);
    pset(b, 57, baseTop + 6 + Math.round(dropA * 6), WATER[3], 5);
    pset(b, 58, baseTop + 6 + Math.round(dropB * 5), WATER[1], 5);

    // 5. Prominent spinning 12-blade silver wind wheel centered at (34, 21)!
    const wx = 34, wy = 21, wr = 14.2;
    const blades = 12;
    for (let k = 0; k < blades; k++) {
      const a = spin + (k / blades) * Math.PI * 2;
      const a2 = a + 0.34;
      const ix = wx + Math.cos(a) * 3.8;
      const iy = wy + Math.sin(a) * 3.8;
      const ox1 = wx + Math.cos(a - 0.06) * wr;
      const oy1 = wy + Math.sin(a - 0.06) * wr;
      const ox2 = wx + Math.cos(a2) * wr;
      const oy2 = wy + Math.sin(a2) * wr;
      const ix2 = wx + Math.cos(a2 - 0.08) * 4.2;
      const iy2 = wy + Math.sin(a2 - 0.08) * 4.2;
      const ny = Math.sin(a + 0.15);
      const nx = Math.cos(a + 0.15);
      const l = -0.5 * nx - 0.6 * ny;
      const bc = l > 0.45 ? SILVER[4] : (l > 0.05 ? SILVER[3] : (l > -0.35 ? SILVER[2] : SILVER[1]));
      poly(b, [[ix, iy], [ox1, oy1], [ox2, oy2], [ix2, iy2]], bc, 6);
      // Dark underside crease along leading edge of every vane
      lineW(b, ix, iy, ox1, oy1, 0.7, SILVER[0], 6);
    }
    // Outer & inner concentric silver reinforcement rings
    for (let s = 0; s < 64; s++) {
      const a = (s / 64) * Math.PI * 2;
      const rc = Math.sin(a) + Math.cos(a) < -0.3 ? SILVER[4] : SILVER[1];
      pset(b, Math.round(wx + Math.cos(a) * (wr - 0.3)), Math.round(wy + Math.sin(a) * (wr - 0.3)), rc, 6);
      pset(b, Math.round(wx + Math.cos(a) * 8.2), Math.round(wy + Math.sin(a) * 8.2), SILVER[0], 6);
    }
    // Gleaming central gear hub cap
    disc(b, wx, wy, 3.6, (u, v) => {
      const l = -0.45 * u - 0.55 * v;
      return l > 0.25 ? SILVER[4] : (l > -0.2 ? SILVER[2] : SILVER[0]);
    }, 7);

    outline(b, () => K);
    data.set(b.c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_millstone_well_16bit;
}
]);
