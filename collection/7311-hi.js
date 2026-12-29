window.pixelBatch("7311-hi",[
function(){
const portable_leather_amp_hi = (() => {
  // 革張りのレトロな小型箱型アンプ　12fps・38コマ
  const N = 164;
  const PERIOD = 38;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBody = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes
  const LEATH = R("#2d150f", "#4b2316", "#6d351d", "#914a25", "#b56433", "#d4844c", "#eaa86f");
  const PIPE = R("#7a5c3a", "#b08c5c", "#dec28e", "#f7e7c0");
  const BRASS = R("#38230c", "#633f14", "#94631e", "#c78d2c", "#ebb846", "#ffdf78", "#fff5be");
  const PANEL = R("#141219", "#241e22", "#382c2b", "#4e3e36", "#6e5645");
  const MESH = R("#24180c", "#4d3415", "#7d5821", "#ad7f32", "#d8aa49", "#f7d46c");
  const CONE = R("#0b0a10", "#17141f", "#272230", "#3b3545", "#564e61");
  const NOTE = R("#6e3e0c", "#ba7719", "#f0b932", "#ffdf68", "#fff7be");
  const LED = R("#4d1709", "#9e330e", "#e6661c", "#ffa93a", "#ffea8f");
  const EDGE_D = rgb("#1b0e0d");
  const EDGE_N = rgb("#47260b");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Cabinet bounds (centered nicely with top leather strap handle)
  const L = 24, R_ = 140, T = 50, B = 135;

  (function bakeBody() {
    // 1. Rubber feet
    for (const fx of [38, 126]) {
      for (let y = 134; y <= 143; y++) {
        for (let x = fx - 9; x <= fx + 9; x++) {
          if (y === 143 && (x === fx - 9 || x === fx + 9)) continue;
          const lit = 0.25 + (fx + 4 - x) * 0.03 - (y - 134) * 0.04;
          putTmp(x, y, pick(CONE, lit, x, y, 0.35));
        }
      }
    }
    flushTo(staticBody, EDGE_D, 2);

    // 2. Curved stitched leather top carry handle + brass end brackets
    for (let x = 44; x <= 120; x++) {
      const s = (x - 82) / 38;
      const archY = 36 + s * s * 14;
      const thick = 5.5 - s * s * 1.4;
      for (let y = Math.round(archY - thick); y <= Math.round(archY + thick); y++) {
        const v = (y - archY) / thick;
        const grain = (snoise(x * 0.45, y * 0.45) - 0.5) * 0.14;
        const stitch = Math.abs(v) > 0.55 && Math.abs(v) < 0.78 && (x % 5 === 0) ? 0.35 : 0;
        const lit = 0.48 - v * 0.38 - Math.abs(s) * 0.16 + grain + stitch;
        putTmp(x, y, stitch > 0 ? PIPE[2] : pick(LEATH, lit, x, y, 0.45));
      }
    }
    // Brass bracket caps anchoring handle
    for (const bx of [41, 123]) {
      for (let y = 44; y <= 52; y++) {
        for (let x = bx - 6; x <= bx + 6; x++) {
          const lit = 0.58 - (y - 44) * 0.05 - (x - bx) * 0.04;
          putTmp(x, y, pick(BRASS, lit, x, y, 0.35));
        }
      }
    }
    flushTo(staticBody, EDGE_D, 2);

    // 3. Stitched cognac leather cabinet with slight top perspective bevel & corner guards
    for (let y = T; y <= B; y++) {
      for (let x = L; x <= R_; x++) {
        // Rounded corners (radius 7)
        const cx = clamp(x, L + 7, R_ - 7), cy = clamp(y, T + 7, B - 7);
        if (Math.hypot(x - cx, y - cy) > 7.2) continue;
        // Pebbled leather grain texture
        const pep = snoise(x * 0.58, y * 0.58) * 0.18 + (hash(x, y) - 0.5) * 0.07;
        let l = 0.62 - (y - T) / (B - T) * 0.38 - (x - L) / (R_ - L) * 0.18 + pep;
        if (y < T + 8) l += 0.18; // sunlit top leather face
        if (y > B - 6) l -= 0.16;
        // Subtle leather saddle-stitching running inside border
        const onStitchLine = (Math.abs(x - (L + 5)) < 1 || Math.abs(x - (R_ - 5)) < 1 || Math.abs(y - (T + 5)) < 1 || Math.abs(y - (B - 5)) < 1);
        const stitchDot = onStitchLine && ((x + y) % 5 < 2);
        if (stitchDot) {
          putTmp(x, y, PIPE[2]);
          continue;
        }
        putTmp(x, y, pick(LEATH, l, x, y, 0.55));
      }
    }
    flushTo(staticBody, EDGE_D, 2);

    // 4. Stitched cream piping border surrounding front face
    for (let y = T + 8; y <= B - 7; y++) {
      for (let x = L + 8; x <= R_ - 8; x++) {
        const isEdge = x === L + 8 || x === L + 9 || x === R_ - 8 || x === R_ - 9 || y === T + 8 || y === T + 9 || y === B - 7 || y === B - 8;
        if (isEdge) {
          const lit = 0.72 - (y - T) / (B - T) * 0.32 - (x - L) / (R_ - L) * 0.18;
          staticBody[y * N + x] = pick(PIPE, lit, x, y, 0.35);
        }
      }
    }

    // 5. Recessed control panel bay (y = 60..81)
    for (let y = 60; y <= 81; y++) {
      for (let x = L + 10; x <= R_ - 10; x++) {
        const brush = (hash(Math.floor(x / 2), y) - 0.5) * 0.06;
        let l = 0.42 - (y - 60) / 21 * 0.22 + brush;
        if (y === 60 || y === 61) l -= 0.18; // recessed overhang shadow
        if (y === 81) l += 0.20;
        staticBody[y * N + x] = pick(PANEL, l, x, y, 0.35);
      }
    }
    // 3 Vintage knurled brass control knobs (left, center, right) + white pointer ticks
    const knobXs = [56, 82, 108];
    for (let k = 0; k < 3; k++) {
      const kx = knobXs[k], ky = 71;
      for (let y = ky - 8; y <= ky + 8; y++) {
        for (let x = kx - 8; x <= kx + 8; x++) {
          const dx = x - kx, dy = y - ky;
          const r = Math.hypot(dx, dy);
          if (r > 7.6) continue;
          const ang = Math.atan2(dy, dx);
          if (r > 5.4) {
            const knurl = Math.sin(ang * 14) * 0.14;
            staticBody[y * N + x] = pick(BRASS, 0.44 - dx * 0.05 - dy * 0.05 + knurl, x, y, 0.35);
          } else {
            staticBody[y * N + x] = pick(BRASS, 0.68 - dx * 0.06 - dy * 0.07, x, y, 0.3);
          }
        }
      }
      // Indicator notch
      const nAng = k === 0 ? -2.2 : k === 1 ? -1.4 : -0.8;
      for (let r = 1; r <= 5; r++) {
        staticBody[Math.round(ky + Math.sin(nAng) * r) * N + Math.round(kx + Math.cos(nAng) * r)] = BRASS[6];
      }
    }
    // Small brass input jack on far left of panel
    for (let y = 68; y <= 74; y++) {
      for (let x = 36; x <= 42; x++) {
        const d = Math.hypot(x - 39, y - 71);
        if (d <= 2.9) staticBody[y * N + x] = d < 1.2 ? CONE[0] : pick(BRASS, 0.72 - (x - 39) * 0.1, x, y, 0.25);
      }
    }
    // Tiny retro brass nameplate badge on bottom-right corner of grill frame
    for (let y = 121; y <= 125; y++) {
      for (let x = 111; x <= 128; x++) {
        staticBody[y * N + x] = pick(BRASS, 0.68 - (y - 121) * 0.08, x, y, 0.3);
      }
    }
    // Brass corner rivets/bumpers on leather cabinet corners
    for (const [rx, ry] of [[L + 4, T + 4], [R_ - 4, T + 4], [L + 4, B - 4], [R_ - 4, B - 4]]) {
      for (let y = ry - 2; y <= ry + 2; y++) {
        for (let x = rx - 2; x <= rx + 2; x++) {
          if (Math.hypot(x - rx, y - ry) <= 2.1) staticBody[y * N + x] = pick(BRASS, 0.72 - (x - rx) * 0.12 - (y - ry) * 0.12, x, y, 0.25);
        }
      }
    }
  })();

  function drawNote(nx, ny) {
    // Crisp golden eighth-note silhouette
    const ox = Math.round(nx), oy = Math.round(ny);
    // Oval note head
    for (let y = oy - 4; y <= oy + 4; y++) {
      for (let x = ox - 6; x <= ox + 4; x++) {
        const dx = (x - (ox - 1)) / 4.8, dy = (y - oy) / 3.4;
        const rot = dx * 0.85 + dy * 0.45;
        const perp = -dx * 0.45 + dy * 0.85;
        if (rot * rot + perp * perp <= 1.0) {
          putTmp(x, y, pick(NOTE, 0.72 - rot * 0.2 - perp * 0.25, x, y, 0.3));
        }
      }
    }
    // Stem & fluttering flag
    for (let y = oy - 16; y <= oy; y++) {
      putTmp(ox + 3, y, NOTE[3]);
      putTmp(ox + 4, y, NOTE[2]);
    }
    for (let i = 0; i <= 7; i++) {
      const fx = ox + 4 + i * 0.9;
      const fy = oy - 16 + i * 1.15;
      putTmp(fx, fy, NOTE[3]);
      putTmp(fx, fy + 1, NOTE[2]);
      putTmp(fx, fy + 2, NOTE[1]);
    }
    flushTo(buf, EDGE_N, 1);
  }

  function renderFrame(t) {
    buf.set(staticBody);
    const p = t / PERIOD;
    // Rhythmic snappy double-beat pulse (0 -> 0.5 -> 1.0)
    const beat = Math.pow(Math.max(0, Math.sin(p * Math.PI * 2)), 2.2) * 0.65 +
                 Math.pow(Math.max(0, Math.sin(p * Math.PI * 4 + 0.35)), 4.0) * 0.55;
    const thump = clamp(beat, 0, 1);

    // Glowing warm amber jewel power LED on upper right
    const ledX = 125, ledY = 71;
    for (let y = ledY - 4; y <= ledY + 4; y++) {
      for (let x = ledX - 4; x <= ledX + 4; x++) {
        const d = Math.hypot(x - ledX, y - ledY);
        if (d <= 3.6) {
          const glow = clamp(0.45 + thump * 0.45 - d * 0.14, 0, 1);
          buf[y * N + x] = pick(LED, glow, x, y, 0.3);
        }
      }
    }

    // Speaker grille bay (x = 34..130, y = 84..125) with pulsing woofer cone behind woven diamond brass wire!
    const gL = 34, gR = 130, gT = 84, gB = 125;
    const coneCX = 82, coneCY = 104.5;
    const coneR = 18.5 + thump * 3.8;
    const dustR = 7.2 + thump * 1.9;

    for (let y = gT; y <= gB; y++) {
      for (let x = gL; x <= gR; x++) {
        // Keep brass nameplate badge uncovered
        if (x >= 111 && x <= 128 && y >= 121 && y <= 125) continue;
        // Speaker cone shading behind wire grille
        const dx = x - coneCX, dy = y - coneCY;
        const r = Math.hypot(dx, dy);
        let bgCol;
        if (r < dustR) {
          // Central curved dust cap bouncing outward
          const u = dx / dustR, v = dy / dustR;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          bgCol = pick(CONE, 0.18 + 0.56 * Math.max(0, -u * 0.4 - v * 0.5 + z * 0.8) + thump * 0.14, x, y, 0.35);
        } else if (r < coneR) {
          // Ribbed speaker cone diaphragm
          const rib = Math.sin(r * 1.15) * 0.08;
          const shade = 0.25 + (1 - r / coneR) * 0.28 - (dx / coneR) * 0.12 - (dy / coneR) * 0.15 + rib;
          bgCol = pick(CONE, shade, x, y, 0.4);
        } else if (r < coneR + 4.5) {
          // Dark surround ring
          bgCol = CONE[0];
        } else {
          // Deep dark speaker cloth cavity
          bgCol = CONE[0];
        }

        // Crisp woven diamond brass wire grille pattern over the speaker cavity!
        const dA = Math.abs(((x + y) % 8) - 4);
        const dB = Math.abs(((x - y + 320) % 8) - 4);
        const onWire = (dA <= 1 || dB <= 1);
        const onCross = (dA <= 1 && dB <= 1);
        if (onWire) {
          const lit = 0.52 - (y - gT) / (gB - gT) * 0.26 - (x - gL) / (gR - gL) * 0.14 +
                      (onCross ? 0.22 : 0) + (r < coneR ? thump * 0.18 : 0);
          // Subtle inner recess shadow right along top/left edges of grill bay
          const recess = (y < gT + 2 || x < gL + 2) ? -0.22 : 0;
          buf[y * N + x] = pick(MESH, lit + recess, x, y, 0.35);
        } else {
          buf[y * N + x] = bgCol;
        }
      }
    }

    // Playful golden music eighth-note bouncing from upper-left & sound bead popping upper-right!
    const noteBob = Math.sin(p * Math.PI * 2) * 5.0;
    const noteX = 24 + Math.cos(p * Math.PI * 2) * 2.5;
    const noteY = 39 + noteBob;
    drawNote(noteX, noteY);

    // Floating warm cream/gold sound pulse bubble rising on upper-right
    const popK = (p + 0.15) % 1;
    const orbX = 136 + Math.sin(popK * Math.PI * 2) * 3;
    const orbY = 36 - Math.sin(popK * Math.PI) * 14;
    const orbR = 3.2 + thump * 1.8;
    for (let y = Math.round(orbY - orbR - 1); y <= Math.round(orbY + orbR + 1); y++) {
      for (let x = Math.round(orbX - orbR - 1); x <= Math.round(orbX + orbR + 1); x++) {
        const d = Math.hypot(x - orbX, y - orbY);
        if (d <= orbR) {
          putTmp(x, y, pick(NOTE, 0.92 - d / orbR * 0.45, x, y, 0.25));
        }
      }
    }
    flushTo(buf, EDGE_N, 1);

    // Subtle crisp tiny kinetic sound arcs flashing beside speaker face on bass thump!
    if (thump > 0.65) {
      const lx = 16, rx = 148;
      for (let a = -4; a <= 4; a++) {
        const off = Math.round(a * a * 0.15);
        const y = 104 + a * 2;
        buf[y * N + lx + off] = BRASS[5];
        buf[y * N + rx - off] = BRASS[5];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_leather_amp_hi;
},
function(){
const ink_swatch_brush_card_hi = (() => {
  // インクの色見本を描く塗り札　12fps・30コマ
  const N = 164;
  const PERIOD = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticCard = new Uint32Array(N * N);
  const inkMask = new Uint8Array(N * N);
  const inkKind = new Uint8Array(N * N); // 1=teal, 2=gold, 3=small dash
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes: warm cotton cardstock, rich pooled teal ink, shimmering metallic gold ink
  const PAPER = R("#949eb0", "#b6bfd1", "#d4dbe8", "#e8edf5", "#f5f7fc", "#ffffff");
  const EDGE_P = R("#6a7387", "#848ea3");
  const TEAL = R("#0b3b4c", "#116170", "#178b91", "#26b3ad", "#4ed6c8", "#8ef2e2", "#d4fff5");
  const GOLD = R("#5e360c", "#8f5614", "#bd7e1d", "#e3a92d", "#ffcf4d", "#ffea8f", "#fffbe0");
  const RULE = rgb("#a9b4c7");
  const EDGE_D = rgb("#1e2336");
  const RING_G = R("#4d3210", "#875a1c", "#c99230", "#f2c65e");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Slight charming tilt matching 16bit reference (-8 deg counter-clockwise)
  const ANG = -0.14;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);
  const cx = 82, cy = 83;
  function toLocal(x, y) {
    const dx = x - cx, dy = y - cy;
    return [dx * CA + dy * SA, -dx * SA + dy * CA];
  }

  // Pre-bake thick textured cotton swatch card with punched brass eyelet hole & layered wet ink wash!
  (function bakeCard() {
    const hw = 45, hh = 61, cr = 9;
    // Subtle thick 3D cardstock drop rim bottom-right
    for (let y = 14; y <= 152; y++) {
      for (let x = 22; x <= 144; x++) {
        const [u, v] = toLocal(x - 3, y - 4);
        const ax = Math.max(Math.abs(u) - (hw - cr), 0);
        const ay = Math.max(Math.abs(v) - (hh - cr), 0);
        if (Math.hypot(ax, ay) > cr) continue;
        // Skip hole area
        if (Math.hypot(u, v + 48) < 5.5) continue;
        putTmp(x, y, pick(PAPER, 0.25 - (u + v) * 0.002, x, y, 0.35));
      }
    }
    flushTo(staticCard, EDGE_D, 2);

    // Main front textured cotton paper face
    for (let y = 14; y <= 150; y++) {
      for (let x = 22; x <= 142; x++) {
        const [u, v] = toLocal(x, y);
        const ax = Math.max(Math.abs(u) - (hw - cr), 0);
        const ay = Math.max(Math.abs(v) - (hh - cr), 0);
        const sd = Math.hypot(ax, ay) - cr;
        if (sd > 0) continue;

        // Punched grommet hole at top center (u=0, v=-48)
        const hDist = Math.hypot(u, v + 48);
        if (hDist < 4.8) continue;

        // Cotton rag paper tooth fiber texture
        const tooth = (snoise(u * 0.55, v * 0.55) - 0.5) * 0.08 + (snoise(u * 1.4, v * 0.4) - 0.5) * 0.04;
        let pl = 0.88 - (v + hh) / (hh * 2) * 0.22 - (u + hw) / (hw * 2) * 0.14 + tooth;
        // Subtle bevel highlight near top-left edge
        if (sd > -2.5 && (u < 0 || v < 0)) pl += 0.10;
        let col = pick(PAPER, pl, x, y, 0.45);

        // Antique thin brass grommet rim around punched eyelet
        if (hDist < 7.2) {
          col = pick(RING_G, 0.65 - (u) * 0.06 - (v + 48) * 0.08, x, y, 0.3);
        }

        // Ruled minimalist swatch label lines near bottom
        if (v > 34 && v < 36.2 && u > -31 && u < 16) col = RULE;
        if (v > 42 && v < 44.2 && u > -31 && u < 30) col = RULE;
        // Tiny turquoise color sample dash bottom right
        if (v > 32.5 && v < 36.8 && u > 19 && u < 32) {
          col = pick(TEAL, 0.56 - (u - 25) * 0.03, x, y, 0.3);
          inkMask[y * N + x] = 1;
          inkKind[y * N + x] = 3;
        }

        // Organic broad wet brush strokes!
        // Lower warm metallic gold swatch stroke (diagonally sweeping bottom-left to right)
        const warpG = snoise(u * 0.13 + 2.4, v * 0.16 - 1.2) * 9.5 + Math.sin(u * 0.24) * 2.2;
        const gY = v - 6 + u * 0.18 + warpG * 0.38;
        const gDist = Math.hypot((u + 2) / 29, gY / 15) + (snoise(u * 0.28, v * 0.28) - 0.5) * 0.22;
        const inGold = gDist < 1.0 && Math.abs(u + 1) < 31;

        // Upper vibrant shimmering teal/turquoise swatch overlapping gold!
        const warpT = snoise(u * 0.14 - 3.1, v * 0.15 + 0.8) * 9.0 + Math.cos(u * 0.20) * 2.5;
        const tY = v + 10 + u * 0.22 + warpT * 0.42;
        const tDist = Math.hypot((u + 2) / 31, tY / 14.5) + (snoise(u * 0.3 + 5.2, v * 0.26) - 0.5) * 0.20;
        const inTeal = tDist < 1.0 && Math.abs(u + 1) < 33;

        // Add organic dry-brush bristle streak speckles around edges
        const bristle = Math.sin((u * 0.18 + v * 0.72) * 1.45) * 0.11;

        if (inGold) {
          // Metallic gold pigment pooling along wet rim + rich fine shimmer flecks!
          const pool = gDist > 0.78 ? -0.22 * ((gDist - 0.78) / 0.22) : 0;
          const glintFleck = hash(x * 3, y * 5) > 0.90 ? 0.26 : 0;
          const gl = 0.58 - (u * 0.008) - (v * 0.006) + bristle + pool + tooth * 0.8 + glintFleck;
          col = pick(GOLD, gl, x, y, 0.5);
          inkMask[y * N + x] = 1;
          inkKind[y * N + x] = 2;
        }
        if (inTeal) {
          // Wet translucent teal wash; where overlapping gold, blends subtly into deep emerald-teal!
          const pool = tDist > 0.78 ? -0.26 * ((tDist - 0.78) / 0.22) : 0;
          const gran = (snoise(u * 0.42 + 1.1, v * 0.42) - 0.5) * 0.22;
          const overlap = inGold ? -0.14 : 0;
          const tl = 0.56 - (u * 0.007) - (tY * 0.015) + bristle + pool + gran + overlap;
          col = pick(TEAL, tl, x, y, 0.55);
          inkMask[y * N + x] = 1;
          inkKind[y * N + x] = 1;
        }

        // Tiny stray paint droplet flicks beside wash
        if (!inTeal && !inGold) {
          if (Math.hypot(u - 30, v + 19) < 2.1 || Math.hypot(u + 30, v - 14) < 1.8) {
            col = pick(TEAL, 0.52, x, y, 0.2);
            inkMask[y * N + x] = 1;
            inkKind[y * N + x] = 1;
          }
          if (Math.hypot(u - 25, v - 22) < 1.8) {
            col = pick(GOLD, 0.65, x, y, 0.2);
            inkMask[y * N + x] = 1;
            inkKind[y * N + x] = 2;
          }
        }

        putTmp(x, y, col);
      }
    }
    flushTo(staticCard, EDGE_D, 2);
  })();

  function renderFrame(t) {
    buf.set(staticCard);
    const p = t / PERIOD;
    // Diagonal shimmering glossy sheen sweeps across the wet teal & gold inks!
    const sweepPos = -48 + p * 108;
    for (let y = 30; y <= 140; y++) {
      for (let x = 30; x <= 140; x++) {
        const i = y * N + x;
        if (!inkMask[i]) continue;
        const [u, v] = toLocal(x, y);
        const diag = u * 0.72 - v * 0.68;
        const dMain = Math.abs(diag - sweepPos);
        const dSub = Math.abs(diag - (sweepPos - 14));
        const kind = inkKind[i];

        if (dMain < 5.5) {
          const k = 1 - dMain / 5.5;
          if (kind === 2) {
            buf[i] = k > 0.52 ? GOLD[6] : GOLD[5];
          } else {
            buf[i] = k > 0.58 ? TEAL[6] : TEAL[5];
          }
        } else if (dSub < 2.2) {
          buf[i] = kind === 2 ? GOLD[5] : TEAL[4];
        } else if (kind === 2) {
          // Subtle twinkling micro-mica shimmer specks inside metallic gold pigment!
          const seed = (x * 13 + y * 29) & 63;
          if (seed === 7 || seed === 23 || seed === 41) {
            const tw = Math.sin((p + seed / 64) * Math.PI * 2);
            if (tw > 0.55) buf[i] = GOLD[6];
          }
        }
      }
    }

    // Crisp traveling sparkle star perched atop the diagonal highlight peak
    const starU = clamp(sweepPos * 0.75, -24, 24);
    const starV = -4 + starU * 0.14;
    const sx = Math.round(cx + starU * CA - starV * SA);
    const sy = Math.round(cy + starU * SA + starV * CA);
    const spPulse = Math.sin(p * Math.PI);
    if (spPulse > 0.35 && inkMask[sy * N + sx]) {
      const rad = Math.round(1 + (spPulse - 0.35) * 6.5);
      for (let k = -rad; k <= rad; k++) {
        if (sx + k > 4 && sx + k < N - 5) buf[sy * N + sx + k] = GOLD[6];
        if (sy + k > 4 && sy + k < N - 5) buf[(sy + k) * N + sx] = GOLD[6];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ink_swatch_brush_card_hi;
},
function(){
const beach_flag_warning_pole_hi = (() => {
  // 海辺の遊泳注意を知らせる旗柱　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBase = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes
  const SAND = R("#4d2e1b", "#754829", "#9e6739", "#c48b53", "#e0b072", "#f2cf94", "#ffebbd");
  const POLE = R("#5e6d85", "#8695ad", "#b4c1d4", "#d8e2ee", "#eef4fa", "#ffffff");
  const GOLD = R("#54310c", "#8c5616", "#c48224", "#edb438", "#ffdc6b", "#fff6bd");
  const RED = R("#4d0d1d", "#7e1629", "#b32435", "#de3f45", "#f5675a", "#ff9b87");
  const YEL = R("#61360a", "#995c10", "#cf8819", "#f0b629", "#ffd84d", "#ffef94");
  const SHELL = R("#a6787e", "#d4a4aa", "#f5d4d6", "#fff2f2");
  const EDGE_D = rgb("#1f161b");
  const EDGE_S = rgb("#331d12");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  const poleX = 48;

  // Bake enameled white flag pole + golden finial knob + sculpted coastal sand mound with pebbles/shells
  (function bakeBase() {
    // 1. White sectional aluminum flagpole
    for (let y = 31; y <= 130; y++) {
      const joint = (y === 65 || y === 98 || y === 120);
      for (let x = poleX - 5; x <= poleX + 5; x++) {
        const nx = (x - poleX) / 5.0;
        const z = Math.sqrt(Math.max(0, 1 - nx * nx));
        let l = 0.25 + 0.72 * Math.max(0, -nx * 0.52 + z * 0.85);
        if (joint) l -= 0.28;
        putTmp(x, y, pick(POLE, l, x, y, 0.35));
      }
    }
    // Small brass flag grommet collars at top & bottom of hoist
    for (const gy of [41, 88]) {
      for (let y = gy - 2; y <= gy + 2; y++) {
        for (let x = poleX - 6; x <= poleX + 7; x++) {
          putTmp(x, y, pick(GOLD, 0.65 - (x - poleX) * 0.05 - (y - gy) * 0.08, x, y, 0.3));
        }
      }
    }
    // Golden spherical finial ball + base ring at top of pole
    for (let y = 18; y <= 34; y++) {
      for (let x = poleX - 9; x <= poleX + 9; x++) {
        const dx = (x - poleX) / 7.8, dy = (y - 25.5) / 7.8;
        const d = Math.hypot(dx, dy);
        if (d <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          const spec = Math.pow(Math.max(0, -dx * 0.5 - dy * 0.6 + z * 0.62), 10) * 0.45;
          putTmp(x, y, pick(GOLD, 0.26 + 0.62 * Math.max(0, -dx * 0.5 - dy * 0.6 + z * 0.75) + spec, x, y, 0.35));
        }
      }
    }
    flushTo(staticBase, EDGE_D, 2);

    // 2. Sculpted sandy beach mound anchoring the pole
    const mCX = 62, mBase = 142;
    for (let y = 114; y <= mBase; y++) {
      for (let x = 18; x <= 108; x++) {
        const u = (x - mCX) / 44;
        if (Math.abs(u) > 1.0) continue;
        const hillY = 123 + u * u * 18 + Math.sin(u * 4.5 + 0.6) * 2.2;
        if (y < hillY) continue;
        const v = (y - hillY) / Math.max(1, mBase - hillY);
        const grain = (hash(x, y) - 0.5) * 0.16 + (snoise(x * 0.22, y * 0.35) - 0.5) * 0.2;
        // Contact shadow cast by the pole & subtle beach mound contouring
        const poleShadow = Math.abs(x - (poleX + 3)) < 8 && y < 130 ? -0.22 * (1 - Math.abs(x - (poleX + 3)) / 8) : 0;
        let l = 0.78 - v * 0.46 - u * 0.16 + grain + poleShadow;
        if (y - hillY < 3.0) l += 0.14;
        if (y > mBase - 3) l -= 0.16;
        // Sparkle sand grain flecks
        if (hash(x * 7, y * 11) > 0.94 && v < 0.6) l += 0.22;
        putTmp(x, y, pick(SAND, l, x, y, 0.55));
      }
    }
    // Cute tiny coral pink scallop shell & white pebbles nestled on sand slope
    for (let y = 131; y <= 138; y++) {
      for (let x = 76; x <= 86; x++) {
        const dx = (x - 81) / 4.5, dy = (y - 135) / 3.2;
        if (Math.hypot(dx, dy) <= 1.0) {
          const rib = Math.sin(Math.atan2(dy, dx) * 9) * 0.14;
          putTmp(x, y, pick(SHELL, 0.65 - dy * 0.25 - dx * 0.15 + rib, x, y, 0.3));
        }
      }
    }
    for (const [px, py, pr] of [[31, 134, 2.5], [91, 137, 2.1], [63, 131, 1.8]]) {
      for (let y = Math.round(py - pr); y <= Math.round(py + pr); y++) {
        for (let x = Math.round(px - pr); x <= Math.round(px + pr); x++) {
          const d = Math.hypot(x - px, y - py);
          if (d <= pr) putTmp(x, y, pick(SHELL, 0.6 - d * 0.18, x, y, 0.25));
        }
      }
    }
    flushTo(staticBase, EDGE_S, 2);
  })();

  function renderFlag(t) {
    buf.set(staticBase);
    const p = t / PERIOD;
    const phase = p * Math.PI * 2;
    const fLen = 92;
    const hoistX = poleX + 5;
    const topY0 = 38, botY0 = 90;
    const hoistH = botY0 - topY0;

    // Fluttering red-over-yellow triangular warning pennant waving smoothly rightwards!
    for (let dx = 0; dx <= fLen; dx++) {
      const s = dx / fLen; // 0 at pole .. 1 at pennant tip
      const env = Math.pow(s, 0.85);
      // Multi-harmonic breeze ripple wave propagating from pole to tip
      const waveY = Math.sin(s * 6.4 - phase) * (1.2 + env * 11.5) +
                    Math.sin(s * 11.8 - phase * 2 + 0.8) * (env * 2.8);
      const slope = Math.cos(s * 6.4 - phase) * (0.28 + env * 0.82);

      // Triangular taper toward sharp pennant tip (slightly curving down gently)
      const tipDrop = s * 10;
      const curTop = topY0 + tipDrop * 0.65 + s * (hoistH * 0.44) + waveY;
      const curBot = botY0 + tipDrop * 0.12 - s * (hoistH * 0.48) + waveY;
      const yMin = Math.round(Math.min(curTop, curBot));
      const yMax = Math.round(Math.max(curTop, curBot));
      const h = Math.max(1.2, curBot - curTop);

      for (let y = yMin; y <= yMax; y++) {
        const v = (y - curTop) / h; // 0 top .. 1 bottom
        // Diagonal two-color beach warning split (red upper, yellow lower)
        const isRed = v < 0.50 + Math.sin(s * 5.2 - phase) * 0.025;
        // Fabric wave fold shading derived from wave slope!
        const fabricShade = 0.56 + slope * 0.30 * env - (v - 0.35) * 0.18;
        // Subtle woven canvas texture
        const weave = ((dx + y) & 1) ? 0.025 : -0.025;
        // Reinforced hem border stitch along outer triangle edge
        const nearHem = (y - yMin <= 1 || yMax - y <= 1);
        const l = clamp(fabricShade + weave + (nearHem ? -0.10 : 0), 0.1, 1.0);
        const ramp = isRed ? RED : YEL;
        putTmp(hoistX + dx, y, pick(ramp, l, hoistX + dx, y, 0.48));
      }
    }
    flushTo(buf, EDGE_D, 2);

    // Subtle crisp cord lashes wrapping pole to flag hoist
    for (const ly of [41, 64, 88]) {
      buf[ly * N + poleX + 4] = POLE[4];
      buf[ly * N + poleX + 5] = POLE[3];
    }

    // Gentle sunlit sand wind-motes drifting past the waving flag!
    for (let i = 0; i < 3; i++) {
      const kp = (p + i * 0.33) % 1;
      const mx = Math.round(62 + kp * 74);
      const my = Math.round(108 + Math.sin(kp * Math.PI * 3 + i) * 7 - i * 4);
      if (mx > 6 && mx < N - 6 && my > 6 && my < N - 6 && !buf[my * N + mx]) {
        buf[my * N + mx] = SAND[5];
        if (kp > 0.25 && kp < 0.75) buf[my * N + mx - 1] = SAND[4];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFlag(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beach_flag_warning_pole_hi;
},
function(){
const calzone_folded_pizza_hi = (() => {
  // こんがり半月型のカルツォーネ　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticPastry = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes: wood-fired golden crust, blistered dark oven char, bubbly tomato marinara, melted mozzarella, fresh basil, warm steam
  const CRUST = R("#4d1c0c", "#7a3111", "#a64c16", "#cf6e1d", "#ea922c", "#f9b84a", "#ffdc7a", "#fff1b8");
  const TOM = R("#420c14", "#78151d", "#b52624", "#e34632", "#ff724d");
  const CHEESE = R("#ba8e3a", "#e6c66a", "#faea9c", "#fff9dc");
  const BASIL = R("#1a4d22", "#317a34", "#5aa847", "#8cd465");
  const STEAM = R("#b8c0d4", "#d6dce8", "#edf1f8", "#ffffff");
  const EDGE_D = rgb("#33140b");
  const EDGE_S = rgb("#9ba4ba");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Vent positions across plump puffed calzone belly
  const vents = [
    { x: 58, y: 103, r: 6.2 },
    { x: 82, y: 97, r: 6.8 },
    { x: 106, y: 103, r: 6.2 }
  ];

  // Bake puffed blistered calzone + braided rope crust rim + subtle flour dusting
  (function bakeCalzone() {
    const cx = 82, cy = 123;
    // 1. Hand-braided rope-crimped golden-brown crust arch wrapping the upper rim
    const numPleats = 17;
    for (let i = 0; i <= numPleats; i++) {
      const ang = Math.PI + (i / numPleats) * Math.PI;
      const rx = 56.5, ry = 48.0;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + Math.sin(ang) * ry;
      const tilt = ang + 0.55;
      const ca = Math.cos(tilt), sa = Math.sin(tilt);
      for (let y = Math.round(py - 12); y <= Math.round(py + 12); y++) {
        for (let x = Math.round(px - 12); x <= Math.round(px + 12); x++) {
          const dx = x - px, dy = y - py;
          const u = (dx * ca + dy * sa) / 7.8;
          const v = (-dx * sa + dy * ca) / 10.6;
          const d = Math.hypot(u, v);
          if (d > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          const charPatch = snoise(x * 0.22, y * 0.22);
          const burn = charPatch > 0.72 ? -0.24 : 0;
          const l = 0.28 + 0.62 * Math.max(0, -u * 0.48 - v * 0.52 + z * 0.76) + burn + (py > 110 ? -0.14 : 0);
          putTmp(x, y, pick(CRUST, l, x, y, 0.5));
        }
      }
    }
    flushTo(staticPastry, EDGE_D, 2);

    // 2. Plump dome-baked half-moon belly overlapping inner crust edge
    for (let y = 78; y <= 137; y++) {
      for (let x = 30; x <= 134; x++) {
        const dx = (x - cx) / 51.5;
        const dy = (y - cy) / 42.5;
        const dDome = Math.hypot(dx, dy);
        // Bottom soft curved folded base (slightly rounded flat resting edge)
        const baseY = 128 + (1 - dx * dx) * 7.5;
        if (dDome > 1.0 || y > baseY) continue;

        const z = Math.sqrt(Math.max(0, 1 - dDome * dDome));
        // Wood-fired dough blisters & toasted golden-brown oven mottling!
        const n1 = snoise(x * 0.14, y * 0.14);
        const n2 = snoise(x * 0.34 + 3.2, y * 0.34 - 1.7);
        const blister = n1 * 0.65 + n2 * 0.35;
        const sear = blister > 0.66 ? -(blister - 0.66) * 1.15 : 0;
        const flour = n2 > 0.80 && dy < -0.15 ? 0.16 : 0;

        let l = 0.30 + 0.60 * Math.max(0, -dx * 0.42 - dy * 0.62 + z * 0.72) + sear + flour;
        if (y > baseY - 6) l -= 0.16 * ((y - (baseY - 6)) / 6);
        if (dDome > 0.86) l -= 0.14;
        // Subtle crisp toasted dimple blisters
        if (hash(x * 3, y * 5) > 0.985 && blister > 0.55) l -= 0.25;
        putTmp(x, y, pick(CRUST, l, x, y, 0.52));
      }
    }
    flushTo(staticPastry, EDGE_D, 2);

    // 3. Tiny scattered fresh oregano / basil flecks across the golden crust!
    const herbs = [[69, 90], [95, 89], [77, 114], [100, 115], [52, 112], [87, 108]];
    for (const [hx, hy] of herbs) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) {
            staticPastry[(hy + dy) * N + (hx + dx)] = pick(BASIL, 0.45 + (dx < 0 ? 0.25 : 0), hx + dx, hy + dy, 0.3);
          }
        }
      }
    }

    // 4. Deep slit vents showing toasted edge crust inside
    for (const v of vents) {
      for (let y = Math.round(v.y - v.r - 1); y <= Math.round(v.y + v.r + 1); y++) {
        for (let x = Math.round(v.x - v.r - 1); x <= Math.round(v.x + v.r + 1); x++) {
          const d = Math.hypot((x - v.x) / v.r, (y - v.y) / (v.r * 0.72));
          if (d <= 1.15 && d > 0.92) staticPastry[y * N + x] = CRUST[1];
          else if (d <= 0.92) staticPastry[y * N + x] = TOM[0];
        }
      }
    }
  })();

  function renderFrame(t) {
    buf.set(staticPastry);
    const p = t / PERIOD;
    const wave = Math.sin(p * Math.PI * 2);

    // Bubbling hot tomato marinara, melted mozzarella & basil inside the 3 air vents!
    for (let i = 0; i < vents.length; i++) {
      const v = vents[i];
      const bub = Math.sin((p + i * 0.33) * Math.PI * 2);
      for (let y = Math.round(v.y - v.r); y <= Math.round(v.y + v.r); y++) {
        for (let x = Math.round(v.x - v.r); x <= Math.round(v.x + v.r); x++) {
          const dx = (x - v.x) / v.r, dy = (y - v.y) / (v.r * 0.70);
          if (Math.hypot(dx, dy) > 0.94) continue;
          const isCheese = Math.hypot(dx - 0.18, dy + 0.12) < 0.42 + bub * 0.08;
          if (isCheese) {
            buf[y * N + x] = pick(CHEESE, 0.72 - dy * 0.25, x, y, 0.35);
          } else {
            const hl = Math.hypot(dx + 0.22, dy + 0.20) < 0.28 ? 0.30 : 0;
            buf[y * N + x] = pick(TOM, 0.56 - dy * 0.24 + bub * 0.12 + hl, x, y, 0.35);
          }
        }
      }
    }

    // 3 Curling ribbons of crisp Bayer-dithered warm translucent-style white steam rising smoothly!
    const plumes = [
      { bx: 58, by: 91, ph: 0.0, h: 64 },
      { bx: 82, by: 84, ph: 0.36, h: 68 },
      { bx: 106, by: 91, ph: 0.71, h: 62 }
    ];
    for (const pl of plumes) {
      for (let k = 0; k < 2; k++) {
        const life = (p + pl.ph + k * 0.5) % 1;
        // Rise upward and dissolve smoothly near top (stay strictly below y=8)
        const alphaFade = Math.sin(life * Math.PI);
        if (alphaFade < 0.18) continue;
        const pyBase = pl.by - life * pl.h;
        for (let seg = 0; seg <= 14; seg++) {
          const s = seg / 14;
          const sy = pyBase + (0.5 - s) * 26;
          if (sy < 12 || sy > pl.by + 2) continue;
          const sx = pl.bx + Math.sin(s * 4.4 + life * 6.5 + pl.ph * 5) * (4.2 + life * 5.0);
          const rad = (2.6 + Math.sin(s * Math.PI) * 3.8) * (0.65 + alphaFade * 0.55);
          for (let y = Math.round(sy - rad); y <= Math.round(sy + rad); y++) {
            for (let x = Math.round(sx - rad); x <= Math.round(sx + rad); x++) {
              if (x < 6 || x > N - 7 || y < 10 || y > N - 7) continue;
              const d = Math.hypot(x - sx, y - sy) / rad;
              if (d > 1.0) continue;
              // Crisp ordered Bayer dithering creates soft translucent steam while keeping alpha strictly 255!
              const density = alphaFade * (1 - d * 0.85) * 0.92;
              if (bayer(x, y) < density) {
                const l = 0.45 + 0.55 * (1 - d * 0.5) - (x - sx) * 0.08;
                buf[y * N + x] = pick(STEAM, l, x, y, 0.35);
              }
            }
          }
        }
      }
    }

    // Subtle warm crust oil sheen pulse around upper-left dome
    if (wave > 0.35) {
      buf[94 * N + 66] = CRUST[7];
      buf[94 * N + 67] = CRUST[7];
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calzone_folded_pizza_hi;
},
function(){
const rooftop_pigeon_loft_wood_hi = (() => {
  // 格子窓が並ぶ木造の屋上鳩舎　12fps・43コマ
  const N = 164;
  const PERIOD = 43;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticLoft = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes: crisp painted white wood clapboard, sky-blue painted trim & pitched shingled roof, warm cedar slats, dark coop interior
  const WHITE = R("#7a8ea8", "#a2b4ca", "#c8d5e5", "#e2ebf4", "#f2f6fb", "#ffffff");
  const SKY = R("#1a385e", "#265387", "#3673b0", "#4d95d4", "#72b7ed", "#a3d6f7", "#d4efff");
  const DARK = R("#111726", "#1d2638", "#2d3950", "#42506b");
  const WOOD = R("#38231a", "#5c3b29", "#82553a", "#a87450", "#cc966b");
  const FEATH = R("#9eb0c7", "#c4d2e3", "#e2ebf5", "#f5f9fc", "#ffffff");
  const EDGE_D = rgb("#162136");
  const EDGE_F = rgb("#647996");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function fillQuad(pts, fn) {
    let minY = N, maxY = 0;
    for (const q of pts) { minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); }
    for (let y = Math.max(5, Math.round(minY)); y <= Math.min(N - 6, Math.round(maxY)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          putTmp(x, y, fn(x, y));
        }
      }
    }
  }

  // Bake charming 3/4 view painted wooden rooftop pigeon loft
  (function bakeLoft() {
    // 1. Rooftop timber mounting plinth & dark stilt legs
    fillQuad([[33, 134], [108, 134], [132, 128], [132, 136], [108, 143], [33, 143]], (x, y) => {
      const side = x > 108 ? -0.20 : 0.08;
      return pick(DARK, 0.56 - (y - 128) * 0.03 + side, x, y, 0.35);
    });
    // Vertical stout painted support legs
    for (const [lx, lw, sh] of [[42, 7, 0.14], [94, 7, 0.04], [116, 7, -0.22]]) {
      for (let y = 117; y <= 137; y++) {
        for (let x = lx; x <= lx + lw; x++) {
          const grain = (snoise(x * 0.4, y * 0.15) - 0.5) * 0.1;
          putTmp(x, y, pick(SKY, 0.52 + sh - (x - lx) / lw * 0.18 + grain, x, y, 0.4));
        }
      }
    }
    flushTo(staticLoft, EDGE_D, 2);

    // 2. Main wooden coop box (crisp white clapboard front wall + shaded sky-blue side wall)
    // Right shaded side wall (3/4 oblique perspective)
    fillQuad([[104, 62], [126, 56], [126, 114], [104, 124]], (x, y) => {
      const plank = ((y - Math.round((x - 104) * -0.25)) % 9 === 0) ? -0.22 : 0;
      const grain = (snoise(x * 0.25, y * 0.4) - 0.5) * 0.08;
      return pick(SKY, 0.36 - (y - 56) / 70 * 0.18 + plank + grain, x, y, 0.45);
    });
    // Tiny ventilation slot on right side wall
    for (let y = 84; y <= 98; y++) {
      for (let x = 111; x <= 119; x++) {
        const sl = (y % 4 === 0) ? 0.5 : 0.08;
        putTmp(x, y, sl > 0.2 ? SKY[2] : DARK[0]);
      }
    }

    // Crisp painted white clapboard front wall with pitched gable triangle
    fillQuad([[39, 62], [71, 31], [104, 62], [104, 124], [39, 124]], (x, y) => {
      const plank = (y % 9 === 0) ? -0.18 : (y % 9 === 1 ? 0.08 : 0);
      const grain = (snoise(x * 0.22, y * 0.55) - 0.5) * 0.06;
      const eaveSh = (y < 68 && Math.abs(x - 71) > (y - 31) * 0.72) ? -0.22 : 0;
      const corniceSh = (y >= 62 && y <= 67) ? -0.16 : 0;
      return pick(WHITE, 0.80 - (y - 31) / 96 * 0.26 - (x - 39) / 70 * 0.12 + plank + grain + eaveSh + corniceSh, x, y, 0.42);
    });

    // Painted sky-blue vertical corner trim boards & horizontal tier dividers
    for (const tx of [39, 100]) {
      for (let y = 62; y <= 124; y++) {
        for (let x = tx; x <= tx + 4; x++) {
          putTmp(x, y, pick(SKY, 0.58 - (x - tx) * 0.05 - (y - 62) * 0.003, x, y, 0.35));
        }
      }
    }
    // Decorative horizontal painted blue floor band dividing tiers
    for (const by of [62, 93, 120]) {
      for (let y = by; y <= by + 3; y++) {
        for (let x = 39; x <= 104; x++) {
          putTmp(x, y, pick(SKY, y === by ? 0.68 : 0.40, x, y, 0.35));
        }
      }
    }
    flushTo(staticLoft, EDGE_D, 2);

    // 3. Cute sky-blue pitched shingled roof overhanging both sides!
    // Right sunlit shingled roof slope
    fillQuad([[71, 20], [99, 20], [134, 57], [108, 61]], (x, y) => {
      const row = (y - 20) % 7;
      const shOffset = Math.floor((y - 20) / 7) % 2 * 5;
      const shingle = (row === 0) ? -0.28 : ((x + shOffset) % 10 === 0 ? -0.16 : 0);
      const tex = (snoise(x * 0.3, y * 0.3) - 0.5) * 0.08;
      return pick(SKY, 0.68 - (y - 20) / 44 * 0.24 - (x - 71) / 68 * 0.14 + shingle + tex, x, y, 0.45);
    });
    // Left gable bargeboard fascia trim
    fillQuad([[30, 58], [71, 20], [74, 24], [34, 62]], (x, y) => {
      return pick(WHITE, 0.88 - (y - 20) / 50 * 0.22, x, y, 0.35);
    });
    // Right front gable fascia trim
    fillQuad([[71, 20], [112, 58], [108, 62], [69, 24]], (x, y) => {
      return pick(SKY, 0.52 - (y - 20) / 50 * 0.18, x, y, 0.35);
    });
    // Small painted wooden roof ridge finial knob!
    for (let y = 16; y <= 23; y++) {
      for (let x = 69; x <= 74; x++) {
        if (Math.hypot(x - 71.5, y - 19.5) <= 2.6) putTmp(x, y, pick(WHITE, 0.85 - (x - 70) * 0.1, x, y, 0.25));
      }
    }
    flushTo(staticLoft, EDGE_D, 2);

    // 4. Cute dark circular attic pigeon entry hole near gable peak + landing dowel perch
    const gx = 71, gy = 48;
    for (let y = gy - 7; y <= gy + 7; y++) {
      for (let x = gx - 7; x <= gx + 7; x++) {
        const d = Math.hypot(x - gx, y - gy);
        if (d <= 6.2) staticLoft[y * N + x] = d > 4.6 ? SKY[2] : DARK[0];
      }
    }
    // Round wooden dowel perch projecting under gable hole
    for (let y = 55; y <= 58; y++) {
      for (let x = 65; x <= 77; x++) {
        staticLoft[y * N + x] = pick(WOOD, y === 55 ? 0.78 : 0.36, x, y, 0.3);
      }
    }

    // 5. Two tiers of recessed lattice openings (2 bays per floor!)
    const bays = [
      { x0: 47, x1: 68, y0: 71, y1: 86 },
      { x0: 75, x1: 96, y0: 71, y1: 86 },
      { x0: 47, x1: 68, y0: 100, y1: 115 },
      { x0: 75, x1: 96, y0: 100, y1: 115 }
    ];
    for (const b of bays) {
      // Dark coop interior backing
      for (let y = b.y0; y <= b.y1; y++) {
        for (let x = b.x0; x <= b.x1; x++) {
          staticLoft[y * N + x] = pick(DARK, 0.12 + (y - b.y0) * 0.015, x, y, 0.25);
        }
      }
      // Crisp sky-blue outer frame molding
      for (let x = b.x0 - 2; x <= b.x1 + 2; x++) {
        staticLoft[(b.y0 - 2) * N + x] = SKY[3];
        staticLoft[(b.y0 - 1) * N + x] = SKY[4];
      }
      for (let y = b.y0 - 1; y <= b.y1 + 1; y++) {
        staticLoft[y * N + b.x0 - 1] = SKY[3];
        staticLoft[y * N + b.x1 + 1] = SKY[2];
      }
      // Delicate vertical & horizontal lattice dowel bars
      for (let x = b.x0 + 5; x < b.x1; x += 5) {
        for (let y = b.y0; y <= b.y1; y++) staticLoft[y * N + x] = WHITE[3];
      }
      for (let x = b.x0; x <= b.x1; x++) {
        staticLoft[(b.y0 + 7) * N + x] = WHITE[4];
      }
      // Warm unpainted cedar perch ledge jutting out beneath each bay!
      for (let y = b.y1 + 1; y <= b.y1 + 4; y++) {
        for (let x = b.x0 - 3; x <= b.x1 + 3; x++) {
          staticLoft[y * N + x] = pick(WOOD, y === b.y1 + 1 ? 0.80 : (y === b.y1 + 2 ? 0.56 : 0.30), x, y, 0.3);
        }
      }
    }
  })();

  function renderFeather(fx, fy, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const u = dx * ca + dy * sa; // along feather length -9..+9
        const v = -dx * sa + dy * ca; // across feather vane
        if (u < -8.5 || u > 8.5) continue;
        // Soft curved teardrop pigeon feather outline
        const s = (u + 8.5) / 17.0;
        const w = Math.sin(Math.pow(s, 0.72) * Math.PI) * 4.8;
        if (Math.abs(v) > w) continue;
        const onQuill = Math.abs(v - Math.sin(s * 3) * 0.4) < 0.55;
        const barb = Math.abs(((u + Math.abs(v) * 0.8) % 2.5)) < 0.4 ? -0.14 : 0;
        let l = onQuill ? 0.96 : 0.72 + (1 - Math.abs(v) / Math.max(1, w)) * 0.24 - v * 0.05 + barb;
        putTmp(fx + dx, fy + dy, pick(FEATH, l, fx + dx, fy + dy, 0.3));
      }
    }
    flushTo(buf, EDGE_F, 1);
  }

  function renderFrame(t) {
    buf.set(staticLoft);
    const p = t / PERIOD;
    // Soft white pigeon feather gently fluttering down across the lattice front onto the lower perch ledge!
    // Loops cleanly by lifting gently from upper-right gable edge and fading softly when landing on perch
    const fall = p;
    const fx = 58 + Math.sin(fall * Math.PI * 2.0 + 0.6) * 20 + fall * 24;
    const fy = 68 + Math.pow(fall, 0.85) * 46;
    const tilt = Math.sin(fall * Math.PI * 2.0 + 0.8) * 0.55 - 0.14;
    renderFeather(fx, fy, tilt);

    // Subtle sunlit sheen gleam drifting softly along blue roof eaves
    const glint = Math.round(76 + p * 30);
    if (glint < 104) {
      const gy = Math.round(25 + (glint - 76) * 0.9);
      if (buf[gy * N + glint]) {
        buf[gy * N + glint] = SKY[6];
        buf[gy * N + glint + 1] = SKY[6];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rooftop_pigeon_loft_wood_hi;
},
function(){
const museum_fossil_preparator_hi = (() => {
  // 小さな筆で化石を払う古生物学者　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticScene = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes
  const ROCK = R("#222430", "#35394a", "#4e5369", "#6a7188", "#8a92a8", "#b0b8cc");
  const AMMO = R("#4d2a0d", "#7a4614", "#ad6a1c", "#d9942a", "#f5be45", "#ffe078", "#fff6c2");
  const HAT = R("#382115", "#5e3823", "#855233", "#ad7148", "#cf9264");
  const HAIR = R("#2d1812", "#4c281c", "#703e28", "#965839");
  const SKIN = R("#bd6c5e", "#de8d78", "#f2b096", "#ffd0b8", "#ffe7d6");
  const VEST = R("#4c422c", "#756542", "#9e8b5c", "#c4b07b", "#dfd09e", "#f2e7c2");
  const SHIRT = R("#9eb0be", "#c7d4df", "#e6eef4", "#f8fbfe");
  const PANTS = R("#202a1d", "#364631", "#4f6647", "#6f8a62");
  const BOOT = R("#291712", "#4a2a1e", "#70422e", "#996042");
  const WOOD = R("#4d2612", "#824520", "#b86b35", "#e09454");
  const DUST = R("#9b8c74", "#c7b89c", "#e6dbc2", "#f7f1e0");
  const GLASS = R("#5e482b", "#997848", "#d4b06a");
  const EDGE_D = rgb("#1e151d");
  const CHEEK = rgb("#f58a94");
  const EYE = rgb("#1f1622");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = Math.hypot(dx, dy);
        if (d <= 1.0) putTmp(x, y, fn(x, y, dx, dy, d));
      }
    }
  }
  function capsule(ax, ay, bx, by, r, fn) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r - 1); y <= Math.ceil(Math.max(ay, by) + r + 1); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r - 1); x <= Math.ceil(Math.max(ax, bx) + r + 1); x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1);
        const qx = ax + dx * t, qy = ay + dy * t;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) putTmp(x, y, fn(x, y, (x - qx) / r, (y - qy) / r, d / r, t));
      }
    }
  }

  // Fossil center on limestone block
  const fCX = 109, fCY = 104;

  // Bake static paleontologist body (kneeling facing right) + layered limestone matrix with sculpted golden coiled ammonite!
  (function bakeScene() {
    // 1. Chunky layered grey-slate limestone rock matrix block (x = 74..145, y = 76..137)
    for (let y = 75; y <= 138; y++) {
      for (let x = 72; x <= 145; x++) {
        const nx = (x - 109) / 36, ny = (y - 109) / 29;
        const rockShape = Math.hypot(nx * (ny > 0 ? 0.94 : 1.05), ny);
        const jag = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.22;
        if (rockShape + jag > 1.0 || y > 134) continue;
        // Sedimentary limestone strata bands
        const strata = Math.sin(y * 0.36 + snoise(x * 0.08, y * 0.08) * 3.0) * 0.14;
        const grit = (snoise(x * 0.45, y * 0.45) - 0.5) * 0.14;
        let l = 0.54 - ny * 0.28 - nx * 0.20 + strata + grit;
        if (y > 125) l -= 0.20;
        if (rockShape + jag > 0.86) l -= 0.12;
        putTmp(x, y, pick(ROCK, l, x, y, 0.55));
      }
    }
    flushTo(staticScene, EDGE_D, 2);

    // 2. Sculpted golden-amber coiled ammonite spiral embedded cleanly on front face of limestone!
    const maxR = 23.5;
    for (let y = Math.round(fCY - maxR - 2); y <= Math.round(fCY + maxR + 2); y++) {
      for (let x = Math.round(fCX - maxR - 2); x <= Math.round(fCX + maxR + 2); x++) {
        const dx = x - fCX, dy = y - fCY;
        const r = Math.hypot(dx, dy);
        if (r > maxR) continue;
        const ang = Math.atan2(dy, dx);
        // Sculpted logarithmic spiral whorl coordinate
        const spiral = (r / 7.2 - (ang + Math.PI) / (Math.PI * 2));
        const whorlFrac = spiral - Math.floor(spiral);
        const seamDist = Math.min(whorlFrac, 1 - whorlFrac);
        // Radial curved ammonite growth ribs!
        const rib = Math.sin(ang * 14 + r * 0.22) * 0.18;
        const tubeBump = Math.sin(whorlFrac * Math.PI);
        const z = Math.sqrt(Math.max(0, 1 - Math.pow(r / maxR, 2)));
        let l = 0.24 + tubeBump * 0.48 + rib + Math.max(0, -dx * 0.015 - dy * 0.018 + z * 0.28);
        if (seamDist < 0.12 && r > 3.5 && r < maxR - 1.5) l = 0.08 + seamDist * 1.6;
        if (r < 3.0) l = 0.14;
        if (r > maxR - 2.0) l -= 0.22;
        putTmp(x, y, pick(AMMO, l, x, y, 0.45));
      }
    }
    flushTo(staticScene, EDGE_D, 1);

    // 3. Kneeling paleontology boots & olive trousers (left side, facing right)
    // Back boot heel
    capsule(32, 128, 44, 130, 6.2, (x, y, u, v, d) => pick(BOOT, 0.42 - v * 0.28 - u * 0.15, x, y, 0.4));
    // Kneeling back olive leg + front bent knee
    capsule(38, 124, 52, 108, 9.2, (x, y, u, v) => pick(PANTS, 0.45 - v * 0.22 - u * 0.18, x, y, 0.45));
    capsule(50, 108, 52, 129, 8.6, (x, y, u, v) => pick(PANTS, 0.56 - u * 0.24 - v * 0.15, x, y, 0.45));
    // Front sturdy brown leather boot planted cleanly on ground
    capsule(49, 130, 66, 130, 6.5, (x, y, u, v) => pick(BOOT, 0.58 - v * 0.34 - u * 0.18, x, y, 0.45));
    flushTo(staticScene, EDGE_D, 2);

    // 4. Khaki/beige multi-pocket explorer vest over cream rolled-sleeve shirt
    capsule(49, 82, 52, 108, 13.5, (x, y, u, v) => {
      const shirtStripe = (y < 86 && u > 0.15);
      const pocket = (u > -0.25 && u < 0.6 && y > 93 && y < 103);
      const l = 0.58 - u * 0.22 - v * 0.14 + (pocket ? -0.10 : 0);
      return shirtStripe ? pick(SHIRT, 0.72 - u * 0.18, x, y, 0.35) : pick(VEST, l, x, y, 0.48);
    });
    // Leather belt buckle + pocket button flap detail
    for (let x = 38; x <= 64; x++) {
      for (let y = 105; y <= 108; y++) staticScene[y * N + x] = pick(BOOT, 0.55 - (y - 105) * 0.12, x, y, 0.3);
    }
    flushTo(staticScene, EDGE_D, 2);

    // 5. Cute chibi round head facing right (3/4 view) + glasses + rosy cheek
    oval(52, 58, 22, 20.5, (x, y, u, v, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d * d));
      return pick(SKIN, 0.34 + 0.62 * Math.max(0, -u * 0.35 - v * 0.45 + z * 0.8), x, y, 0.42);
    });
    // Fluffy chestnut hair back & side swept bangs framing face
    for (let y = 38; y <= 66; y++) {
      for (let x = 26; x <= 56; x++) {
        const dx = (x - 42) / 17.5, dy = (y - 51) / 16.5;
        if (dx * dx + dy * dy <= 1.0 && (x < 45 || y < 48)) {
          const strand = Math.sin(x * 0.55 + y * 0.25) * 0.12;
          putTmp(x, y, pick(HAIR, 0.46 - dy * 0.24 - dx * 0.14 + strand, x, y, 0.45));
        }
      }
    }
    // Cute round side-swept ear on left
    oval(37, 61, 4.5, 5.2, (x, y, u, v) => pick(SKIN, 0.52 - u * 0.2 - v * 0.2, x, y, 0.3));
    flushTo(staticScene, EDGE_D, 2);

    // Cute warm rosy cheek + eye + gold-rimmed round explorer glasses!
    for (let y = 63; y <= 67; y++) {
      for (let x = 48; x <= 56; x++) {
        if (Math.hypot((x - 52) / 4.2, (y - 65) / 2.6) <= 1.0) staticScene[y * N + x] = CHEEK;
      }
    }
    // Eyes looking right toward fossil
    for (const [ex, ey] of [[57, 59], [68, 59]]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx / 2.2, dy / 3.0) <= 1.0) staticScene[(ey + dy) * N + (ex + dx)] = EYE;
        }
      }
      staticScene[(ey - 1) * N + (ex + 1)] = SHIRT[3]; // eye catchlight
      // Round thin brass glasses rim
      for (let a = 0; a < 24; a++) {
        const ang = a / 24 * Math.PI * 2;
        const gx = Math.round(ex + Math.cos(ang) * 5.2);
        const gy = Math.round(ey + Math.sin(ang) * 5.2);
        staticScene[gy * N + gx] = GLASS[1];
      }
    }
    for (let x = 62; x <= 63; x++) staticScene[59 * N + x] = GLASS[1];
    // Happy gentle focused smile
    staticScene[68 * N + 62] = SKIN[0];
    staticScene[68 * N + 63] = SKIN[0];
    staticScene[67 * N + 64] = SKIN[0];

    // 6. Brown explorer cap / safari pith hat with warm stitched brim!
    // Crown dome
    for (let y = 26; y <= 48; y++) {
      for (let x = 25; x <= 74; x++) {
        const dx = (x - 49) / 24, dy = (y - 44) / 17.5;
        if (dx * dx + dy * dy <= 1.0 && y < 46) {
          const tex = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.14;
          const seam = Math.abs(dx) < 0.08 ? -0.14 : 0;
          putTmp(x, y, pick(HAT, 0.56 - dx * 0.22 - dy * 0.28 + tex + seam, x, y, 0.45));
        }
      }
    }
    // Wide tilted forward explorer brim
    capsule(27, 45, 79, 46, 5.2, (x, y, u, v) => pick(HAT, 0.58 - v * 0.32 - (x - 52) * 0.005, x, y, 0.4));
    // Khaki hatband ribbon
    for (let x = 29; x <= 70; x++) {
      for (let y = 40; y <= 43; y++) {
        putTmp(x, y, pick(VEST, 0.56 - (x - 29) * 0.008 - (y - 40) * 0.08, x, y, 0.35));
      }
    }
    flushTo(staticScene, EDGE_D, 2);
  })();

  function renderFrame(t) {
    buf.set(staticScene);
    const p = t / PERIOD;
    // Gentle brisk sweeping motion across the ammonite spiral fossil!
    const sweep = Math.sin(p * Math.PI * 4);
    const lift = Math.cos(p * Math.PI * 4) * 1.8;

    // Animated rolled sleeve arm & hand holding delicate precision brush
    const handX = 76 + sweep * 4.5;
    const handY = 91 + lift * 1.2;
    // Back upper arm + rolled cream cuff
    capsule(50, 82, handX - 6, handY - 2, 6.2, (x, y, u, v) => {
      return x < 62 ? pick(SHIRT, 0.72 - v * 0.22, x, y, 0.35) : pick(SKIN, 0.62 - v * 0.24, x, y, 0.35);
    });
    // Small hand gripping brush handle
    oval(handX, handY, 5.0, 4.4, (x, y, u, v) => pick(SKIN, 0.65 - v * 0.25 - u * 0.15, x, y, 0.3));
    flushTo(buf, EDGE_D, 2);

    // Precision wooden-handled bristle brush reaching right onto the golden ammonite!
    const tipX = 104 + sweep * 9.0;
    const tipY = 98 + lift * 2.5;
    capsule(handX - 4, handY - 2, tipX - 5, tipY - 2, 2.2, (x, y, u, v) => pick(WOOD, 0.62 - v * 0.32, x, y, 0.3));
    // Silver ferrule collar
    capsule(tipX - 6, tipY - 2, tipX - 2, tipY - 1, 2.4, (x, y, u, v) => pick(SHIRT, 0.78 - v * 0.35, x, y, 0.25));
    // Soft fanned brush bristles sweeping dust off the ammonite
    capsule(tipX - 2, tipY - 1, tipX + 4, tipY + 2, 2.8, (x, y, u, v) => pick(DUST, 0.72 - v * 0.25, x, y, 0.35));
    flushTo(buf, EDGE_D, 1);

    // Crisp floating sandstone dust puffs & shimmering gold fossil flecks rising right from bristle tip!
    for (let i = 0; i < 6; i++) {
      const life = (p * 2 + i * 0.17) % 1;
      const sx = tipX + 3 + Math.sin(i * 2.3 + life * 4) * (3 + life * 9);
      const sy = tipY - 3 - life * 28 - (i % 2) * 5;
      const rad = (1.6 + Math.sin(life * Math.PI) * 2.4);
      const isGold = i % 3 === 0;
      for (let y = Math.round(sy - rad); y <= Math.round(sy + rad); y++) {
        for (let x = Math.round(sx - rad); x <= Math.round(sx + rad); x++) {
          if (x < 6 || x > N - 7 || y < 6 || y > N - 7) continue;
          const d = Math.hypot(x - sx, y - sy) / rad;
          if (d <= 1.0 && bayer(x, y) < (1 - life * 0.55) * (1 - d * 0.5)) {
            buf[y * N + x] = isGold ? AMMO[6] : pick(DUST, 0.65 + (1 - d) * 0.3, x, y, 0.3);
          }
        }
      }
    }

    // Subtle gentle golden glint twinkling on the freshly dusted ammonite center
    const gl = Math.sin(p * Math.PI * 2);
    if (gl > 0.45) {
      const rx = 113, ry = 96;
      const rad = Math.round(1 + (gl - 0.45) * 6.5);
      for (let k = -rad; k <= rad; k++) {
        if (rx + k > 5 && rx + k < N - 6) buf[ry * N + rx + k] = AMMO[6];
        if (ry + k > 5 && ry + k < N - 6) buf[(ry + k) * N + rx] = AMMO[6];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return museum_fossil_preparator_hi;
},
function(){
const deer_cloven_hoof_hi = (() => {
  // 力強く踏み締めるシカの蹄　12fps・31コマ
  const N = 164;
  const PERIOD = 31;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticGround = new Uint32Array(N * N);
  const legSprite = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes: silky fawn deer coat, creamy ankle highlight, glossy dark espresso cloven keratin hoof, mossy forest floor
  const FAWN = R("#472617", "#6b3b22", "#945734", "#ba774a", "#d99b6a", "#efc091", "#fae0bc");
  const CREAM = R("#8f7861", "#b89f85", "#dbc6ae", "#f2e5d2", "#fff8eb");
  const HOOF = R("#140f16", "#271d26", "#3f2e38", "#5e464d", "#856768", "#b0908c", "#d6beb6");
  const GRASS = R("#152e1c", "#224d27", "#347330", "#4f9c3d", "#74c24d", "#a4e06c");
  const SOIL = R("#261712", "#3d261a", "#593924", "#784f31");
  const SPARK = R("#e8a845", "#ffcf66", "#ffea9c", "#ffffff");
  const EDGE_D = rgb("#1c1218");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function fillPoly(pts, fn) {
    let minY = N, maxY = 0;
    for (const q of pts) { minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); }
    for (let y = Math.max(5, Math.round(minY)); y <= Math.min(N - 6, Math.round(maxY)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          putTmp(x, y, fn(x, y));
        }
      }
    }
  }

  // Bake forest soil mound with mossy grass blades
  (function bakeGround() {
    for (let y = 124; y <= 143; y++) {
      for (let x = 26; x <= 130; x++) {
        const u = (x - 78) / 51;
        if (Math.abs(u) > 1.0) continue;
        const topY = 128 + u * u * 11 + Math.sin(u * 5.0) * 1.4;
        if (y < topY) continue;
        const v = (y - topY) / Math.max(1, 143 - topY);
        const grit = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.16;
        if (v < 0.45) {
          putTmp(x, y, pick(GRASS, 0.72 - v * 0.55 - Math.abs(u) * 0.18 + grit, x, y, 0.48));
        } else {
          putTmp(x, y, pick(SOIL, 0.65 - v * 0.45 + grit, x, y, 0.45));
        }
      }
    }
    const blades = [
      [35, 130, -8, -14], [42, 129, -4, -17], [48, 128, -2, -10],
      [99, 129, 4, -12], [107, 130, 8, -16], [116, 131, 10, -13]
    ];
    for (const [bx, by, dx, dy] of blades) {
      for (let i = 0; i <= 14; i++) {
        const s = i / 14;
        const x = bx + dx * Math.pow(s, 1.35);
        const y = by + dy * s;
        const w = (1 - s) * 2.4 + 0.5;
        for (let ox = Math.round(-w); ox <= Math.round(w); ox++) {
          putTmp(x + ox, y, pick(GRASS, 0.46 + s * 0.44 - ox * 0.1, x + ox, y, 0.3));
        }
      }
    }
    flushTo(staticGround, EDGE_D, 2);
  })();

  // Pre-bake sculpted slender fawn leg & unmistakably split glossy CLOVEN DEER HOOF!
  (function bakeLegSprite() {
    // 1. Graceful tapered fawn lower leg sloping from upper-right to pastern
    for (let i = 0; i <= 88; i++) {
      const s = i / 88; // 0 top .. 1 coronet above hoof
      const lx = 113 - s * 41 - Math.sin(s * Math.PI * 0.9) * 4.5;
      const ly = 24 + s * 78;
      // Slender cannon narrowing gracefully, slight fetlock swell at s=0.72, smooth taper into coronet
      const fetlock = Math.exp(-Math.pow((s - 0.72) / 0.11, 2)) * 3.8;
      const rad = 10.6 - s * 2.0 + fetlock;
      for (let y = Math.round(ly - rad); y <= Math.round(ly + rad); y++) {
        for (let x = Math.round(lx - rad); x <= Math.round(lx + rad); x++) {
          const dx = (x - lx) / rad, dy = (y - ly) / rad;
          const d = Math.hypot(dx, dy);
          if (d > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          const fur = (snoise(x * 0.65 - y * 0.18, y * 0.25 + x * 0.18) - 0.5) * 0.16;
          // Smooth creamy light edge fading into soft coronet rim
          const isCream = (dx < -0.45 && s > 0.35) || s > 0.92;
          const lit = 0.26 + 0.64 * Math.max(0, -dx * 0.62 - dy * 0.25 + z * 0.72) + fur;
          putTmp(x, y, isCream ? pick(CREAM, lit, x, y, 0.42) : pick(FAWN, lit, x, y, 0.48));
        }
      }
    }
    // Crisp pointed rear deer dewclaw nub behind fetlock!
    fillPoly([[92, 83], [105, 76], [103, 84], [91, 91]], (x, y) => {
      const tip = x > 98;
      return pick(tip ? HOOF : FAWN, tip ? 0.55 - (y - 78) * 0.05 : 0.48 - (y - 84) * 0.05, x, y, 0.35);
    });
    flushTo(legSprite, EDGE_D, 2);

    // 2. Sculpted glossy dark espresso CLOVEN HOOF with deep unmistakable V-cleft notch between front & rear toes!
    // Rear toe (sloped back-right smaller hoof claw)
    fillPoly([[76, 102], [93, 104], [92, 129], [77, 130]], (x, y) => {
      const u = (x - 76) / 17, v = (y - 102) / 28;
      const spec = Math.exp(-Math.pow((u - 0.36) / 0.18, 2)) * 0.28;
      const ridge = Math.sin(v * 18) * 0.08;
      return pick(HOOF, 0.20 + Math.sin(u * Math.PI) * 0.36 - v * 0.14 + ridge + spec, x, y, 0.4);
    });
    // Crisp V-shaped shadow notch gap left intentionally open between toes at bottom (x=66..76, y=118..130)!
    // Front toe (proud forward-angled larger curved hoof claw!)
    fillPoly([[53, 101], [74, 101], [67, 130], [42, 129]], (x, y) => {
      const v = (y - 101) / 29;
      const lx = 53 - v * 11, rx = 74 - v * 7;
      const u = (x - lx) / Math.max(1, rx - lx);
      const spec = Math.exp(-Math.pow((u - 0.32) / 0.14, 2)) * (v > 0.12 && v < 0.85 ? 0.42 : 0.18);
      const ridge = Math.sin(v * 17) * 0.09;
      return pick(HOOF, 0.22 + Math.sin(u * Math.PI) * 0.44 - v * 0.14 + ridge + spec, x, y, 0.42);
    });
    // Subtle organic angled fur seam overlapping top of coronet (NOT a flat boxy collar!)
    for (let x = 51; x <= 93; x++) {
      const s = (x - 51) / 42;
      const seamY = 100 + s * 3.5 + Math.sin(s * 16) * 2.0;
      for (let y = Math.round(seamY - 5); y <= Math.round(seamY + 2); y++) {
        const v = (y - (seamY - 5)) / 7;
        putTmp(x, y, pick(s < 0.42 ? CREAM : FAWN, 0.68 - v * 0.25 - s * 0.15, x, y, 0.38));
      }
    }
    flushTo(legSprite, EDGE_D, 2);

    // Ensure unmistakable dark crisp vertical cloven split groove directly between front & rear claws
    for (let y = 106; y <= 129; y++) {
      const gx = Math.round(74 - (y - 106) * 0.14);
      legSprite[y * N + gx] = EDGE_D;
      if (y > 117) {
        legSprite[y * N + gx - 1] = 0; // clean crisp negative-space split notch!
      }
      if (y > 122) {
        legSprite[y * N + gx - 2] = 0;
        legSprite[y * N + gx] = 0;
      }
    }
  })();

  function renderFrame(t) {
    buf.set(staticGround);
    const p = t / PERIOD;
    // Expressive rhythmic double-tap stomp ("kotsun, kotsun!") with continuous gentle poise breathe!
    let liftY = 0, tilt = 0, impact1 = 0, impact2 = 0;
    if (t < 7) {
      const k = Math.sin(t / 7 * Math.PI);
      liftY = -k * 11.0;
      tilt = k * 0.10;
    } else if (t < 11) {
      impact1 = 1 - (t - 7) / 4;
    } else if (t < 18) {
      const k = Math.sin((t - 11) / 7 * Math.PI);
      liftY = -k * 9.0;
      tilt = k * 0.08;
    } else if (t < 24) {
      impact2 = 1 - (t - 18) / 6;
    } else {
      // Subtle graceful poise shift so animation never freezes completely!
      tilt = Math.sin((t - 24) / 7 * Math.PI) * 0.035;
      liftY = -Math.sin((t - 24) / 7 * Math.PI) * 1.4;
    }
    const impact = Math.max(impact1, impact2);

    // Fast rotated blit of pre-baked leg sprite (<0.3ms!)
    const pivX = 72, pivY = 122;
    const ca = Math.cos(-tilt), sa = Math.sin(-tilt);
    const dstMinX = 34, dstMaxX = 132, dstMinY = 10, dstMaxY = 136;
    for (let dy = dstMinY; dy <= dstMaxY; dy++) {
      const yRel = dy - (pivY + liftY);
      for (let dx = dstMinX; dx <= dstMaxX; dx++) {
        const xRel = dx - pivX;
        const sx = Math.round(pivX + xRel * ca - yRel * sa);
        const sy = Math.round(pivY + xRel * sa + yRel * ca);
        if (sx >= 28 && sx < 138 && sy >= 10 && sy < 140) {
          const c = legSprite[sy * N + sx];
          if (c) buf[dy * N + dx] = c;
        }
      }
    }

    // Crisp golden-white kinetic light sparks & ground ripple ticks bursting on both hoof taps!
    if (impact > 0.04) {
      const k = 1 - impact;
      const burstPts = [
        [37 - k * 14, 126 - Math.sin(k * Math.PI) * 15],
        [44 - k * 8, 121 - Math.sin(k * Math.PI) * 21],
        [98 + k * 13, 125 - Math.sin(k * Math.PI) * 14],
        [92 + k * 9, 122 - Math.sin(k * Math.PI) * 18]
      ];
      for (const [bx, by] of burstPts) {
        const rx = Math.round(bx), ry = Math.round(by);
        const rad = Math.max(1, Math.round(impact * 4.0));
        for (let i = -rad; i <= rad; i++) {
          if (rx + i > 5 && rx + i < N - 6) buf[ry * N + rx + i] = SPARK[3];
          if (ry + i > 5 && ry + i < N - 6) buf[(ry + i) * N + rx] = SPARK[2];
        }
      }
      const off = Math.round(k * 10);
      for (let d = 0; d < 6; d++) {
        if (35 - off - d > 6) buf[130 * N + (35 - off - d)] = SPARK[1];
        if (97 + off + d < N - 7) buf[130 * N + (97 + off + d)] = SPARK[1];
      }
    }

    // Subtle floating dust glint on settle frames
    const mx = Math.round(92 + Math.sin(p * Math.PI * 2) * 8);
    const my = Math.round(115 - Math.cos(p * Math.PI * 2) * 6);
    if (!buf[my * N + mx] && p > 0.3) buf[my * N + mx] = SPARK[2];
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deer_cloven_hoof_hi;
},
function(){
const smart_plant_grow_lamp_hi = (() => {
  // 輪っか灯の卓上植物育成ライト　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticPot = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes: terracotta clay pot, rich dark potting soil, vibrant leafy sprout, brushed steel telescoping pole, white LED halo ring + pink-white horticultural glow!
  const CLAY = R("#4d2018", "#783424", "#a64c32", "#cf6a46", "#ea8c63", "#f7b38e");
  const SOIL = R("#1a1110", "#2e1e18", "#472f22", "#63432e");
  const LEAF = R("#123b22", "#1e6331", "#339140", "#56bd4f", "#84e065", "#c2f79c");
  const POLE = R("#424b5e", "#6c778c", "#98a4b8", "#c5d0de", "#e6edf5", "#ffffff");
  const HALO = R("#b598a8", "#d9bccb", "#f2dbe6", "#ffeef5", "#ffffff");
  const PINK = R("#f09cc0", "#f7b8d4", "#ffd6e8", "#fff0f7", "#ffffff");
  const EDGE_D = rgb("#2b151a");
  const EDGE_P = rgb("#323a4d");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  const potCX = 78;

  // Bake brushed telescoping pole + terracotta pot + rich dark soil bed
  (function bakeStatic() {
    // 1. Sleek vertical aluminum telescoping pole anchored behind right side of pot
    for (let y = 39; y <= 104; y++) {
      const joint = (y === 68 || y === 89);
      const pw = y > 68 ? 3.8 : 2.8;
      for (let x = Math.round(111 - pw); x <= Math.round(111 + pw); x++) {
        const nx = (x - 111) / pw;
        const z = Math.sqrt(Math.max(0, 1 - nx * nx));
        let l = 0.25 + 0.72 * Math.max(0, -nx * 0.55 + z * 0.82);
        if (joint) l -= 0.30;
        putTmp(x, y, pick(POLE, l, x, y, 0.35));
      }
    }
    // Sleek pot-rim mounting clamp collar hugging terracotta lip at x=109..114
    for (let y = 92; y <= 105; y++) {
      for (let x = 107; x <= 114; x++) {
        putTmp(x, y, pick(POLE, 0.62 - (x - 107) * 0.06 - (y - 92) * 0.02, x, y, 0.3));
      }
    }
    flushTo(staticPot, EDGE_P, 1);

    // 2. Terracotta clay pot lower tapered body (y = 104..143)
    for (let y = 104; y <= 143; y++) {
      const s = (y - 104) / 39;
      const hw = 27.5 - s * 9.5;
      for (let x = Math.round(potCX - hw); x <= Math.round(potCX + hw); x++) {
        if (y > 138) {
          const dy = (y - 138) / 5.5, dx = (x - potCX) / hw;
          if (dx * dx + dy * dy > 1.0) continue;
        }
        const nx = (x - potCX) / hw;
        const z = Math.sqrt(Math.max(0, 1 - nx * nx));
        const clayGrain = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.14 + (hash(x, y) - 0.5) * 0.06;
        // Soft warm pink-white bounce illumination glowing on upper face from grow halo!
        const underRim = (y < 110) ? -0.18 * (1 - (y - 104) / 6) : 0;
        let l = 0.24 + 0.62 * Math.max(0, -nx * 0.52 + z * 0.78) + clayGrain + underRim;
        if (nx > 0.75) l += 0.12;
        putTmp(x, y, pick(CLAY, l, x, y, 0.5));
      }
    }
    // Thick rounded terracotta lip collar (y = 94..107)
    for (let y = 94; y <= 107; y++) {
      const hw = 31.8;
      for (let x = Math.round(potCX - hw); x <= Math.round(potCX + hw); x++) {
        const dy = (y - 100.5) / 6.5;
        const dx = (x - potCX) / hw;
        if (y > 103 && dx * dx + Math.pow((y - 103) / 4.2, 2) > 1.0) continue;
        if (y < 97 && dx * dx + Math.pow((y - 97) / 3.2, 2) > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - dx * dx));
        const clayGrain = (snoise(x * 0.38, y * 0.38) - 0.5) * 0.1;
        let l = 0.34 + 0.58 * Math.max(0, -dx * 0.52 + z * 0.78) + clayGrain;
        if (Math.abs(dy) < 0.25 && dx < 0.2) l += 0.10;
        putTmp(x, y, pick(CLAY, l, x, y, 0.45));
      }
    }
    flushTo(staticPot, EDGE_D, 2);

    // 3. Textured dark organic potting soil oval inside pot rim
    for (let y = 89; y <= 101; y++) {
      for (let x = 50; x <= 106; x++) {
        const dx = (x - potCX) / 27.5, dy = (y - 95) / 5.4;
        if (dx * dx + dy * dy <= 1.0) {
          const clump = (snoise(x * 0.45, y * 0.6) - 0.5) * 0.32 + (hash(x, y) - 0.5) * 0.14;
          staticPot[y * N + x] = pick(SOIL, 0.45 - Math.hypot(dx, dy) * 0.22 + clump, x, y, 0.45);
        }
      }
    }
  })();

  function renderFrame(t) {
    buf.set(staticPot);
    const p = t / PERIOD;
    const glow = 0.5 + 0.5 * Math.sin(p * Math.PI * 2);
    const sway = Math.sin(p * Math.PI * 2) * 3.0;

    // 1. Soft Bayer-dithered pink-white horticultural spectrum cone shining behind the leaves!
    const ringCX = 78, ringCY = 37;
    for (let y = 44; y <= 96; y++) {
      const s = (y - 44) / 52;
      const halfW = 28 + s * 14;
      for (let x = Math.round(ringCX - halfW); x <= Math.round(ringCX + halfW); x++) {
        const u = Math.abs(x - ringCX) / halfW;
        if (u > 1.0 || buf[y * N + x]) continue;
        // Soft fading beam density keeping alpha strictly 0 or 255!
        const density = (1 - s * 0.56) * (1 - u * u * 0.92) * (0.42 + glow * 0.22);
        if (bayer(x, y) < density) {
          buf[y * N + x] = pick(PINK, 0.58 + glow * 0.30 - s * 0.24, x, y, 0.35);
        }
      }
    }

    // 2. Cute plump twin green cotyledon sprouts gently swaying under the glowing halo!
    const stemBaseX = potCX, stemBaseY = 95;
    const stemTopX = potCX + sway * 0.55, stemTopY = 74;
    for (let i = 0; i <= 24; i++) {
      const s = i / 24;
      const sx = stemBaseX + (stemTopX - stemBaseX) * s * s;
      const sy = stemBaseY + (stemTopY - stemBaseY) * s;
      const r = 3.2 - s * 0.7;
      for (let y = Math.round(sy - r); y <= Math.round(sy + r); y++) {
        for (let x = Math.round(sx - r); x <= Math.round(sx + r); x++) {
          if (Math.hypot(x - sx, y - sy) <= r) {
            putTmp(x, y, pick(LEAF, 0.42 + (sx - x) * 0.12 + s * 0.18, x, y, 0.35));
          }
        }
      }
    }
    // Left & right plump teardrop baby leaves with soft pink-white rim light on top edges!
    for (const side of [-1, 1]) {
      const lTilt = side * (0.48 - sway * 0.02);
      const ca = Math.cos(lTilt), sa = Math.sin(lTilt);
      const lx = stemTopX + side * 14.5;
      const ly = stemTopY - 4.5 + side * sway * 0.35;
      for (let y = Math.round(ly - 15); y <= Math.round(ly + 15); y++) {
        for (let x = Math.round(lx - 18); x <= Math.round(lx + 18); x++) {
          const dx = x - lx, dy = y - ly;
          const u = (dx * ca + dy * sa) / 16.0;
          const v = (-dx * sa + dy * ca) / 9.2;
          const d = Math.hypot(u, v * (u * side > 0 ? 1.15 : 0.92));
          if (d > 1.0) continue;
          const vein = Math.abs(v) < 0.14 && Math.abs(u) < 0.75 ? -0.18 : 0;
          let l = 0.44 + (1 - d * 0.65) * 0.40 - v * 0.25 + vein + glow * 0.08;
          // Delicate pink-white grow lamp rim highlight kissing upper leaf edges
          if (v < -0.58 && glow > 0.35) {
            putTmp(x, y, PINK[2]);
          } else {
            putTmp(x, y, pick(LEAF, l, x, y, 0.42));
          }
        }
      }
    }
    flushTo(buf, EDGE_D, 2);

    // 3. Sleek angled white/silver circular LED halo ring lamp mounted on pole!
    const outerRX = 39.5, outerRY = 15.2;
    const innerRX = 25.0, innerRY = 8.4;
    for (let y = Math.round(ringCY - outerRY - 2); y <= Math.round(ringCY + outerRY + 7); y++) {
      for (let x = Math.round(ringCX - outerRX - 2); x <= Math.round(ringCX + outerRX + 2); x++) {
        // Underside glowing pink-white LED diffuser thickness
        const dxU = (x - ringCX) / outerRX, dyU = (y - (ringCY + 4.5)) / outerRY;
        const dxI = (x - ringCX) / innerRX, dyI = (y - (ringCY + 4.5)) / innerRY;
        if (dxU * dxU + dyU * dyU <= 1.0 && dxI * dxI + dyI * dyI >= 1.0 && y >= ringCY) {
          putTmp(x, y, pick(PINK, 0.55 + glow * 0.42 - dyU * 0.15, x, y, 0.35));
        }
        // Crisp sleek white/silver top torus shell
        const dxO = (x - ringCX) / outerRX, dyO = (y - ringCY) / outerRY;
        const dxN = (x - ringCX) / innerRX, dyN = (y - ringCY) / innerRY;
        if (dxO * dxO + dyO * dyO <= 1.0 && dxN * dxN + dyN * dyN >= 1.0) {
          const lit = 0.72 - dyO * 0.25 - dxO * 0.16 + (glow * 0.12);
          putTmp(x, y, pick(HALO, lit, x, y, 0.35));
        }
      }
    }
    // Small pole bracket joint attaching right side of LED ring cleanly to aluminum rod
    for (let y = ringCY - 2; y <= ringCY + 4; y++) {
      for (let x = 109; x <= 116; x++) {
        putTmp(x, y, pick(POLE, 0.65 - (y - ringCY) * 0.08, x, y, 0.25));
      }
    }
    flushTo(buf, EDGE_P, 2);

    // 4. Tiny shimmering pink-white spectrum motes drifting softly down toward sprouts!
    for (let i = 0; i < 5; i++) {
      const life = (p + i * 0.2) % 1;
      const mx = Math.round(ringCX - 22 + ((i * 17) % 44) + Math.sin(life * Math.PI * 2 + i) * 4);
      const my = Math.round(49 + life * 38);
      if (mx > 6 && mx < N - 7 && my > 6 && my < N - 7 && !buf[my * N + mx]) {
        buf[my * N + mx] = PINK[3];
        if (i % 2 === 0 && life < 0.7) buf[my * N + mx + 1] = PINK[2];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_plant_grow_lamp_hi;
},
function(){
const hot_chestnut_latte_cup_hi = (() => {
  // 栗クリーム絞りのマロンラテ　12fps・40コマ
  const N = 164;
  const PERIOD = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticMug = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes: cozy speckled stoneware mug, cream glaze band, silky Mont Blanc marron cream, candied golden chestnut cubes, warm steam
  const MUG = R("#2d1714", "#4b271f", "#6e3d2d", "#91553c", "#b57250", "#d4936b", "#ebb991");
  const BAND = R("#876d5b", "#b3967f", "#dac2aa", "#f2e3d0", "#fff7eb");
  const CREAM = R("#543829", "#7c5740", "#a67b5b", "#cca17d", "#e8c4a0", "#f7dfc4", "#fff4e6");
  const CHEST = R("#421d0c", "#733714", "#a85a1f", "#d68532", "#f2b44e", "#ffdc85");
  const COFFEE = R("#1a0c0a", "#2e1610", "#452318");
  const STEAM = R("#b8c0d4", "#d9dfeb", "#f0f4fa", "#ffffff");
  const EDGE_D = rgb("#211214");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  const cx = 75;

  // Bake cozy speckled ceramic mug + chunky handle + piped Mont Blanc chestnut cream swirl + candied chestnut cubes!
  (function bakeMug() {
    // 1. Thick curved stoneware mug handle on right
    for (let i = 0; i <= 110; i++) {
      const s = i / 110;
      const ang = -Math.PI * 0.45 + s * Math.PI * 0.96;
      const hx = 109 + Math.cos(ang) * 20.5;
      const hy = 110 + Math.sin(ang) * 19.5;
      const rad = 6.8 - Math.abs(s - 0.5) * 1.4;
      for (let y = Math.round(hy - rad - 1); y <= Math.round(hy + rad + 1); y++) {
        for (let x = Math.round(hx - rad - 1); x <= Math.round(hx + rad + 1); x++) {
          const dx = (x - hx) / rad, dy = (y - hy) / rad;
          const d = Math.hypot(dx, dy);
          if (d > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          const spk = hash(x, y) > 0.955 ? -0.18 : 0;
          putTmp(x, y, pick(MUG, 0.24 + 0.62 * Math.max(0, -dx * 0.45 - dy * 0.5 + z * 0.72) + spk, x, y, 0.42));
        }
      }
    }
    flushTo(staticMug, EDGE_D, 2);

    // 2. Hand-thrown ceramic mug body (y = 85..142) with warm pale cream band
    for (let y = 85; y <= 142; y++) {
      const s = (y - 85) / 57;
      // Cozy subtly bellied ceramic mug silhouette tapering cleanly to rounded foot
      const hw = 37.5 - Math.pow(s, 2.2) * 8.0 + Math.sin(s * Math.PI * 0.75) * 2.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        if (y > 135) {
          const dy = (y - 135) / 7.5, dx = (x - cx) / hw;
          if (dx * dx + dy * dy > 1.0) continue;
        }
        const nx = (x - cx) / hw;
        const z = Math.sqrt(Math.max(0, 1 - nx * nx));
        const wheel = Math.sin(y * 0.48) * 0.035;
        const spk = hash(x, y) > 0.958 ? -0.18 : 0;
        const spec = Math.exp(-Math.pow((nx + 0.45) / 0.14, 2)) * 0.28;
        let l = 0.20 + 0.62 * Math.max(0, -nx * 0.55 + z * 0.74) + wheel + spk + spec;
        if (nx > 0.74) l += 0.15;
        if (y > 128) l -= 0.14 * ((y - 128) / 14);

        const inBand = y >= 109 && y <= 116;
        // Subtle dipped cream glaze wave along band
        if (inBand) {
          const centerDot = Math.abs(nx) < 0.18 && y >= 111 && y <= 114;
          putTmp(x, y, centerDot ? pick(MUG, l, x, y, 0.35) : pick(BAND, l + 0.06, x, y, 0.45));
        } else {
          putTmp(x, y, pick(MUG, l, x, y, 0.5));
        }
      }
    }
    flushTo(staticMug, EDGE_D, 2);

    // 3. Rich espresso latte interior rim surface peeking cleanly around cream mound
    for (let y = 78; y <= 92; y++) {
      for (let x = 40; x <= 110; x++) {
        const dx = (x - cx) / 34.5, dy = (y - 85) / 6.5;
        if (dx * dx + dy * dy <= 1.0) {
          staticMug[y * N + x] = pick(COFFEE, 0.25 + (1 - Math.hypot(dx, dy)) * 0.5, x, y, 0.3);
        }
      }
    }

    // 4. Sculpted towering swirl cone of silky chestnut Mont Blanc marron cream! (4 layered piped tiers)
    const tiers = [
      { y: 82, rx: 32.5, ry: 11.5 },
      { y: 71, rx: 25.5, ry: 10.5 },
      { y: 60, rx: 18.2, ry: 9.2 },
      { y: 50, rx: 10.5, ry: 8.0 }
    ];
    for (let i = 0; i < tiers.length; i++) {
      const tr = tiers[i];
      for (let y = Math.round(tr.y - tr.ry - 2); y <= Math.round(tr.y + tr.ry + 2); y++) {
        for (let x = Math.round(cx - tr.rx - 2); x <= Math.round(cx + tr.rx + 2); x++) {
          const dx = (x - cx) / tr.rx, dy = (y - tr.y) / tr.ry;
          const d = Math.hypot(dx, dy);
          if (d > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          // Distinct diagonal piped star-tip cream ridges swirling across every tier!
          const ridge = Math.sin((dx * 6.5 - dy * 3.8 + i * 1.1) * 1.25) * 0.14;
          let l = 0.28 + 0.62 * Math.max(0, -dx * 0.45 - dy * 0.52 + z * 0.72) + ridge;
          if (dy > 0.55) l -= 0.18; // overlapping fold crease shadow
          putTmp(x, y, pick(CREAM, l, x, y, 0.48));
        }
      }
    }
    // Delicate curled whipped tip peak curving slightly right at top!
    for (let i = 0; i <= 14; i++) {
      const s = i / 14;
      const px = cx + s * 4.5, py = 47 - s * 10;
      const r = 5.4 * (1 - s * 0.72);
      for (let y = Math.round(py - r); y <= Math.round(py + r); y++) {
        for (let x = Math.round(px - r); x <= Math.round(px + r); x++) {
          const d = Math.hypot(x - px, y - py) / r;
          if (d <= 1.0) putTmp(x, y, pick(CREAM, 0.76 - d * 0.25 - (x - px) * 0.08, x, y, 0.3));
        }
      }
    }
    flushTo(staticMug, EDGE_D, 2);

    // 5. Glossy candied golden-brown chestnut cubes studded generously into the swirled cream!
    const cubes = [
      [54, 79, 4.4], [74, 81, 4.8], [96, 77, 4.3],
      [62, 66, 4.2], [87, 67, 4.6], [76, 54, 4.0]
    ];
    for (const [bx, by, br] of cubes) {
      for (let y = Math.round(by - br); y <= Math.round(by + br); y++) {
        for (let x = Math.round(bx - br); x <= Math.round(bx + br); x++) {
          const dx = (x - bx) / br, dy = (y - by) / (br * 0.85);
          if (Math.max(Math.abs(dx), Math.abs(dy)) > 0.92 || Math.hypot(dx, dy) > 1.15) continue;
          const glint = (dx < -0.15 && dy < -0.15) ? 0.32 : 0;
          putTmp(x, y, pick(CHEST, 0.56 - dx * 0.26 - dy * 0.30 + glint, x, y, 0.32));
        }
      }
    }
    flushTo(staticMug, EDGE_D, 1);

    // Fine cinnamon/chestnut crumb speckles dusted around peak
    for (const [sx, sy] of [[68, 72], [81, 61], [67, 56], [92, 72], [58, 74]]) {
      staticMug[sy * N + sx] = CHEST[1];
    }
  })();

  function renderFrame(t) {
    buf.set(staticMug);
    const p = t / PERIOD;

    // Gentle curling warm white steam ribbon drifting gracefully up from the chestnut cream peak!
    const strands = [
      { bx: 74, ph: 0.0, h: 35 },
      { bx: 86, ph: 0.45, h: 31 }
    ];
    for (const st of strands) {
      for (let k = 0; k < 2; k++) {
        const life = (p + st.ph + k * 0.5) % 1;
        const fade = Math.sin(life * Math.PI);
        if (fade < 0.18) continue;
        const pyBase = 37 - life * st.h;
        for (let s = 0; s <= 12; s++) {
          const f = s / 12;
          const sy = pyBase + (0.5 - f) * 16;
          if (sy < 11 || sy > 39) continue;
          const sx = st.bx + Math.sin(f * 4.4 + life * 6.5 + st.ph * 5) * (3.6 + life * 4.2);
          const rad = (2.4 + Math.sin(f * Math.PI) * 3.0) * (0.7 + fade * 0.45);
          for (let y = Math.round(sy - rad); y <= Math.round(sy + rad); y++) {
            for (let x = Math.round(sx - rad); x <= Math.round(sx + rad); x++) {
              if (x < 6 || x > N - 7 || y < 10 || y > N - 7) continue;
              const d = Math.hypot(x - sx, y - sy) / rad;
              if (d <= 1.0 && bayer(x, y) < fade * (1 - d * 0.72) * 0.96) {
                buf[y * N + x] = pick(STEAM, d > 0.68 ? 0.25 : 0.62 + (1 - d) * 0.38, x, y, 0.3);
              }
            }
          }
        }
      }
    }

    // Subtle warm syrup glint shimmering across candied chestnut cubes!
    const cubes = [[54, 79], [74, 81], [96, 77], [62, 66], [87, 67], [76, 54]];
    const idx = Math.floor(p * cubes.length);
    const [gx, gy] = cubes[idx];
    buf[(gy - 2) * N + (gx - 2)] = CHEST[5];
    buf[(gy - 2) * N + (gx - 1)] = STEAM[3];
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_chestnut_latte_cup_hi;
},
function(){
const purple_allium_sphere_hi = (() => {
  // 紫のまんまる花火花アリウム　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const headBuf = new Uint32Array(104 * 104); // Precomputed lush spherical umbel blossom sprite!
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Palettes: lush emerald ribbed stem & curling lance leaves, rich indigo-violet-magenta-lavender spherical floret burst!
  const STEM = R("#143b24", "#216136", "#358f48", "#55ba5c", "#84de76", "#bdf5a2");
  const FLOR = R("#221038", "#3d1b5c", "#5e2a82", "#833ea8", "#a85ec9", "#c985e3", "#e5b5f5", "#f8e4ff");
  const ANTHER = rgb("#fff0b8");
  const EDGE_P = rgb("#1f0f33");
  const EDGE_G = rgb("#112b1b");

  // Pre-bake dense intricate spherical firework head of 110 tiny 6-petal star allium florets!
  (function bakeAlliumHead() {
    const HS = 104, HC = 52, HR = 39;
    // 1. Deep indigo-purple inner umbel sphere backing (prevents hollow gaps!)
    for (let y = HC - HR + 2; y <= HC + HR - 2; y++) {
      for (let x = HC - HR + 2; x <= HC + HR - 2; x++) {
        const dx = (x - HC) / (HR - 2.5), dy = (y - HC) / (HR - 2.5);
        const d = Math.hypot(dx, dy);
        if (d <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          const l = 0.08 + 0.36 * Math.max(0, -dx * 0.45 - dy * 0.52 + z * 0.72);
          headBuf[y * HS + x] = pick(FLOR, l, x, y, 0.45);
        }
      }
    }

    // 2. Golden-angle Fibonacci lattice places ~115 star-shaped miniature florets evenly across the sphere!
    const count = 115;
    const florets = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const z = 1 - (i / (count - 1)) * 2;
      const radXY = Math.sqrt(Math.max(0, 1 - z * z));
      const theta = golden * i;
      const nx = Math.cos(theta) * radXY;
      const ny = Math.sin(theta) * radXY;
      // Only plot visible hemisphere + outer silhouette burst ring!
      if (z < -0.18) continue;
      florets.push({
        x: HC + nx * (HR * (0.94 + hash(i, 3) * 0.14)),
        y: HC + ny * (HR * (0.94 + hash(i, 7) * 0.14)),
        nx, ny, z,
        rot: hash(i, 11) * Math.PI * 2,
        size: 4.5 + z * 1.4 + hash(i, 17) * 1.1
      });
    }
    // Sort back-to-front so front florets overlap naturally with crisp firework depth!
    florets.sort((a, b) => a.z - b.z);

    for (const f of florets) {
      const fx = f.x, fy = f.y, sz = f.size;
      // Spherical diffuse + rim bounce light!
      const lit = 0.18 + 0.68 * Math.max(0, -f.nx * 0.50 - f.ny * 0.56 + f.z * 0.68);
      // Draw delicate radiating stalk + 6 tiny star petals
      for (let p = 0; p < 6; p++) {
        const ang = f.rot + p * Math.PI / 3;
        for (let r = 0; r <= sz; r += 0.6) {
          const px = Math.round(fx + Math.cos(ang) * r);
          const py = Math.round(fy + Math.sin(ang) * r);
          if (px < 3 || py < 3 || px >= HS - 3 || py >= HS - 3) continue;
          const pLit = lit + (r / sz) * 0.24 + (p < 3 ? 0.06 : -0.05);
          headBuf[py * HS + px] = pick(FLOR, pLit, px, py, 0.35);
          // Slight lush petal fullness at midpoint
          if (r > 1.2 && r < sz * 0.72) {
            const ox = Math.round(-Math.sin(ang) * 0.9);
            const oy = Math.round(Math.cos(ang) * 0.9);
            if (px + ox >= 3 && px + ox < HS - 3 && py + oy >= 3 && py + oy < HS - 3) {
              headBuf[(py + oy) * HS + (px + ox)] = pick(FLOR, pLit - 0.08, px + ox, py + oy, 0.3);
            }
          }
        }
      }
      // Bright yellow-cream pollen anther heart inside sunlit florets
      const cx = Math.round(fx), cy = Math.round(fy);
      headBuf[cy * HS + cx] = lit > 0.45 ? ANTHER : FLOR[6];
    }

    // 3. Soft selective dark indigo outline around outer silhouette of flower burst
    const copy = new Uint32Array(headBuf);
    for (let y = 1; y < HS - 1; y++) {
      for (let x = 1; x < HS - 1; x++) {
        const i = y * HS + x;
        if (copy[i]) continue;
        if (copy[i - 1] || copy[i + 1] || copy[i - HS] || copy[i + HS]) {
          headBuf[i] = EDGE_P;
        }
      }
    }
  })();

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function renderFrame(t) {
    const p = t / PERIOD;
    // Springy graceful left-right botanical breeze sway ("poyon!")
    const sway = Math.sin(p * Math.PI * 2);
    const topShift = sway * 11.5;
    const baseCX = 82, baseY = 143;

    // 1. Two graceful arched fleshy green lance leaves framing base of stem!
    for (const side of [-1, 1]) {
      const leafSway = sway * 1.4;
      for (let i = 0; i <= 36; i++) {
        const s = i / 36;
        const lx = baseCX + side * (s * 28) + leafSway * s;
        const ly = 136 - Math.sin(s * Math.PI * 0.85) * 16.5 + Math.pow(s, 2.2) * 8;
        const w = Math.sin(Math.pow(s, 0.72) * Math.PI) * 5.2 + 0.6;
        for (let y = Math.round(ly - w); y <= Math.round(ly + w); y++) {
          const v = (y - ly) / Math.max(0.8, w);
          const l = 0.56 - v * 0.34 - (side > 0 ? 0.12 : -0.06) + Math.abs(s - 0.3) * -0.08;
          putTmp(lx, y, pick(STEM, l, lx, y, 0.38));
        }
      }
    }

    // 2. Straight slender ribbed green botanical stem flexing smoothly in springy curve!
    for (let y = 70; y <= baseY; y++) {
      const s = 1 - (y - 70) / (baseY - 70); // 0 bottom .. 1 top inside head
      const sx = baseCX + topShift * Math.pow(s, 1.45);
      const rad = 3.8 - s * 0.7;
      for (let x = Math.round(sx - rad); x <= Math.round(sx + rad); x++) {
        const nx = (x - sx) / rad;
        const z = Math.sqrt(Math.max(0, 1 - nx * nx));
        const shadowUnderHead = s > 0.68 ? -0.25 * ((s - 0.68) / 0.32) : 0;
        const l = 0.28 + 0.66 * Math.max(0, -nx * 0.55 + z * 0.82) + shadowUnderHead;
        putTmp(x, y, pick(STEM, l, x, y, 0.35));
      }
    }
    flush(EDGE_G, 2);

    // 3. Blit pre-baked dense spherical fireworks purple allium head rotating slightly with sway!
    const HS = 104, HC = 52;
    const headX = Math.round(baseCX + topShift);
    const headY = Math.round(59 + Math.abs(sway) * 1.8);
    const tilt = sway * 0.14;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let dy = -49; dy <= 49; dy++) {
      for (let dx = -49; dx <= 49; dx++) {
        const sx = Math.round(HC + dx * ca + dy * sa);
        const sy = Math.round(HC - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= HS || sy >= HS) continue;
        const col = headBuf[sy * HS + sx];
        if (!col) continue;
        const tx = headX + dx, ty = headY + dy;
        if (tx >= 4 && tx <= N - 5 && ty >= 4 && ty <= N - 5) {
          buf[ty * N + tx] = col;
        }
      }
    }

    // Tiny subtle pollen sparkle drifting off sunlit side of blossom!
    const spK = p;
    const sx = Math.round(headX + 26 + Math.sin(spK * Math.PI * 2) * 5);
    const sy = Math.round(headY - 22 - Math.cos(spK * Math.PI * 2) * 4);
    if (sx > 6 && sx < N - 7 && sy > 6 && sy < N - 7 && Math.sin(spK * Math.PI * 4) > 0.2) {
      buf[sy * N + sx] = ANTHER;
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return purple_allium_sphere_hi;
}
]);
