window.pixelBatch("9461-hi",[
function(){
const mon_mud_slime_hi = (() => {
  // 泥スライム 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#1f1215");
  const K_SOFT = col("#2d191a");
  const MUD = [
    col("#291714"), col("#3a211b"), col("#4d2c22"), col("#633b2b"),
    col("#7b4d35"), col("#946141"), col("#af7852"), col("#c99469"),
    col("#dfb187"), col("#f0cda9")
  ];
  const SPEC = col("#faead2");
  const MOSS = [col("#26331c"), col("#3a4e26"), col("#526e32"), col("#6f9142"), col("#91b559")];
  const PEB = [col("#261c1a"), col("#3f312c"), col("#5e4b42")];
  const EYE_DARK = col("#120b0e");
  const EYE_GLINT = col("#f7ebd6");
  const EYE_RIM = col("#9e6e4d");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // Precompute static noise tables at startup for fast per-frame rendering
  const N_BODY = new Float32Array(DIM * DIM);
  const N_MOSS = new Float32Array(DIM * DIM);
  const N_PORE = new Uint8Array(DIM * DIM);
  for (let y = 0; y < DIM; y++) {
    const row = y * DIM;
    for (let x = 0; x < DIM; x++) {
      const i = row + x;
      const n1 = (smoothNoise(x * 0.11, y * 0.11) - 0.5) * 0.14;
      const n2 = (smoothNoise(x * 0.28, y * 0.28) - 0.5) * 0.08;
      const sw = Math.sin(x * 0.09 + smoothNoise(x * 0.08, y * 0.08) * 3.8 + y * 0.05);
      N_BODY[i] = n1 + n2 + (sw > 0.80 && y > 62 ? -0.12 : 0);
      N_MOSS[i] = (smoothNoise(x * 0.45, y * 0.45) - 0.5) * 0.35;
      N_PORE[i] = hash(x, y) > 0.985 && y > 58 ? 1 : 0;
    }
  }
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function mudTone(val, x, y, spread = 0.55) {
    const i = Math.floor(val * MUD.length + (bayer(x, y) - 0.5) * spread);
    return MUD[i < 0 ? 0 : i >= MUD.length ? MUD.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = false;
        if (lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM]) hit = true;
        else if (thick > 1 && (lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2])) hit = true;
        if (hit) buf[i] = (y < 60 && edge === K_OUT) ? K_SOFT : edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    const xa = Math.floor(cx - rx - 1), xb = Math.ceil(cx + rx + 1);
    const ya = Math.floor(cy - ry - 1), yb = Math.ceil(cy + ry + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function drawMossCluster(cx, cy, scale) {
    const tufts = [
      [0, 0, 4.6, 3.0], [-4.2, 1.5, 3.5, 2.4], [4.5, 1.2, 3.8, 2.6],
      [-1.8, -2.5, 2.8, 2.2], [2.4, -2.1, 3.0, 2.1], [0.2, 2.4, 5.2, 2.0]
    ];
    for (let i = 0; i < tufts.length; i++) {
      const [ox, oy, rx, ry] = tufts[i];
      disc(cx + ox * scale, cy + oy * scale, rx * scale, ry * scale, (x, y, u, v) => {
        const l = -0.35 * u - 0.55 * v + 0.52 + N_MOSS[(y | 0) * DIM + (x | 0)];
        const k = Math.max(0, Math.min(4, Math.floor(l * 5)));
        return MOSS[k];
      });
    }
    for (let k = -3; k <= 3; k += 2) {
      put(cx + k * scale, cy - 3.6 * scale, MOSS[4]);
      put(cx + k * scale + 1, cy - 2.6 * scale, MOSS[3]);
    }
  }
  function drawMudBubble(cx, cy, baseR, phase, rising) {
    if (phase < 0 || phase >= 1) return;
    if (phase < 0.72) {
      const p = phase / 0.72;
      const rr = Math.max(2.6, baseR * (0.38 + 0.74 * Math.sin(p * Math.PI * 0.65)));
      const by = cy - p * rising;
      const bx = cx + Math.sin(p * 4) * 1.4;
      layer(() => {
        disc(bx, by, rr, rr * 0.90, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const lit = 0.24 + 0.78 * Math.max(0, -0.45 * u - 0.58 * v + 0.66 * z);
          if (u < -0.15 && v < -0.22 && u * u + v * v < 0.65) {
            if (Math.hypot(u + 0.34, v + 0.36) < 0.24) return SPEC;
            return MUD[9];
          }
          if (v > 0.55 && Math.abs(u) < 0.55) return MUD[6];
          return mudTone(lit - 0.08, x, y, 0.5);
        });
        if (rr >= 5.2) {
          disc(bx - rr * 0.34, by - rr * 0.34, rr * 0.24, rr * 0.16, SPEC);
          put(bx - rr * 0.52, by - rr * 0.06, MUD[9]);
        }
      }, K_OUT, 1);
    } else {
      const p = (phase - 0.72) / 0.28;
      const rad = baseR + 2 + p * 12;
      const by = cy - rising - p * 8;
      const drops = [0.15, 0.85, 1.55, 2.35, 3.05, 3.85, 4.65, 5.45];
      for (let i = 0; i < drops.length; i++) {
        const dx = bxClamp(cx + Math.cos(drops[i]) * rad);
        const dy = bxClamp(by + Math.sin(drops[i]) * rad * 0.66 + p * p * 5);
        const dr = p < 0.45 ? (i % 2 === 0 ? 2.4 : 1.7) : (i % 2 === 0 ? 1.5 : 1.0);
        if (dr >= 1.8) {
          layer(() => disc(dx, dy, dr, dr, (x, y, u, v) => (v < 0 ? MUD[8] : MUD[4])), K_OUT, 1);
        } else {
          put(dx, dy, i % 2 ? MUD[7] : MUD[8]);
          put(dx + 1, dy, MUD[5]);
        }
      }
    }
  }
  function bxClamp(v) { return Math.max(8, Math.min(DIM - 9, v)); }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const sq = Math.sin(a * 2);
    const wob = Math.sin(a * 2 + 0.7);
    const cx = 82;
    const groundY = 132;
    const rx = 57 + sq * 4.2;
    const ry = 46 - sq * 4.4;
    const cy = groundY - ry + 13;

    // Puddle mud base skirt
    layer(() => {
      for (let y = 113; y <= 148; y++) {
        for (let x = 14; x <= 149; x++) {
          const u = (x - cx) / (66 + sq * 3.0);
          const v = (y - 132) / 13.5;
          const rimW = 0.08 * Math.sin(x * 0.17 + a) + 0.05 * Math.cos(x * 0.31 - a * 2);
          if (u * u + v * v + rimW > 1.0) continue;
          const d = u * u + v * v;
          let val = 0.10 + (1 - d) * 0.22 + N_MOSS[y * DIM + x] * 0.35;
          if (y < 129 && Math.abs(x - cx) > 36 && x < cx) val += 0.28;
          if (y < 128 && x > 112 && Math.sin(x * 0.24) > 0.15) val += 0.20;
          if (d > 0.72 && y > 134) val -= 0.12;
          put(x, y, mudTone(val, x, y, 0.55));
        }
      }
      // Glossy mud puddle ripples
      for (let dx = -56; dx <= -40; dx++) {
        const y = 130 + Math.round(Math.sin(dx * 0.22) * 1.4);
        put(cx + dx, y, dx < -46 ? MUD[7] : MUD[5]);
      }
      for (let dx = 41; dx <= 54; dx++) {
        put(cx + dx, 131 + Math.round(Math.cos(dx * 0.24) * 1.2), MUD[5]);
      }
      // Side mud splatter puddles
      disc(25 + sq * 1.6, 136, 9.2, 4.6, (x, y, u, v) => mudTone(v < -0.25 ? 0.52 : 0.18, x, y));
      disc(23 + sq * 1.6, 134.5, 4.2, 1.8, MUD[7]);
      disc(138 - sq * 1.4, 135, 10.5, 5.1, (x, y, u, v) => mudTone(v < -0.25 ? 0.42 : 0.14, x, y));
      disc(136 - sq * 1.4, 133.5, 4.8, 1.9, MUD[6]);
      disc(145 - sq * 0.8, 141, 4.1, 2.3, (x, y, u, v) => mudTone(v < 0 ? 0.36 : 0.12, x, y));
    }, K_OUT, 2);

    // Main viscous mud slime dome
    layer(() => {
      const tipX = cx - 2 + Math.sin(a) * 5.0;
      const tipY = cy - ry + 9 - Math.cos(a * 2) * 2.6;
      for (let y = 26; y <= 138; y++) {
        for (let x = 16; x <= 148; x++) {
          const dy = (y - (groundY - ry * 0.42)) / ry;
          const taper = dy < 0 ? 0.98 + dy * 0.20 : 1.0 + dy * 0.30;
          const ripple = 0.048 * Math.sin(y * 0.14 - a * 2) + 0.036 * Math.sin(x * 0.11 + a);
          const u = (x - cx) / (rx * taper);
          const v = (y - cy) / ry;
          let inside = (v <= 0.68 && u * u + v * v + ripple <= 1.0);
          // Droopy muddy peak at top
          const tu = (x - tipX) / 21;
          const tv = (y - tipY) / 16.5;
          if (tu * tu + tv * tv * 1.15 <= 1.0) inside = true;
          // Smooth shoulder blend under peak
          const su = (x - (cx + (tipX - cx) * 0.5)) / 36;
          const sv = (y - (cy - ry + 20)) / 18;
          if (su * su + sv * sv <= 1.0) inside = true;
          // Heavy melting skirt base
          const bu = (x - cx) / (rx + 9.0 + sq * 2.4);
          const bv = (y - 125) / 13.0;
          if (y >= 110 && bu * bu + bv * bv <= 1.0) inside = true;
          if (!inside) continue;

          const rr = Math.min(0.98, u * u * 0.78 + v * v * 0.78);
          const z = Math.sqrt(Math.max(0.02, 1 - rr));
          const idx = y * DIM + x;
          let val = 0.18 + 0.74 * Math.max(0, -0.44 * u - 0.58 * v + 0.68 * z) + N_BODY[idx];
          if (y > 116) val -= (y - 116) * 0.024;
          if (v > 0.28 && u > 0.35) val += 0.11;
          if (N_PORE[idx]) val -= 0.18;
          put(x, y, mudTone(val, x, y, 0.52));
        }
      }

      // Glossy viscous wet highlight ribbons upper-left
      const hx = cx - 23 + Math.sin(a) * 2.0;
      const hy = cy - 22 - sq * 2.0;
      disc(hx, hy, 12.5, 6.2, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d < 0.32) return SPEC;
        if (d < 0.72) return MUD[9];
        return MUD[8];
      });
      disc(hx - 14, hy + 13, 5.4, 3.8, (x, y, u, v) => (u * u + v * v < 0.45 ? SPEC : MUD[8]));
      disc(hx - 11, hy + 24, 3.1, 2.4, MUD[8]);
      // Secondary faint curved wet sheen on crown right
      for (let k = 0; k < 14; k++) {
        const ang = -0.8 + k * 0.09;
        put(cx + Math.cos(ang) * 29, cy - 26 + Math.sin(ang) * 14, k < 10 ? MUD[7] : MUD[6]);
      }

      // Thick dripping oozing mud lobes down front face
      const drips = [
        [48, 94, 6.2, 20 + Math.sin(a * 2 + 0.5) * 3.2],
        [114, 92, 7.0, 23 + Math.cos(a * 2) * 3.6],
        [82, 111, 5.4, 14 + Math.sin(a * 2 + 2.2) * 2.5],
        [66, 108, 4.0, 10 + wob * 1.8]
      ];
      for (let i = 0; i < drips.length; i++) {
        const [dx, dy, dr, dh] = drips[i];
        for (let yy = 0; yy <= dh; yy++) {
          const p = yy / dh;
          const hw = p > 0.74 ? dr * (0.95 + Math.sin((p - 0.74) / 0.26 * Math.PI) * 0.16) : dr * (1 - p * 0.42);
          for (let xx = Math.floor(-hw); xx <= Math.ceil(hw); xx++) {
            const u = xx / (hw || 1);
            let val = 0.44 - u * 0.28 + (p > 0.7 ? 0.08 : 0);
            if (p < 0.12) val -= 0.16;
            if (u > 0.55) val = 0.08;
            put(dx + xx, dy + yy, mudTone(val, dx + xx, dy + yy, 0.35));
          }
        }
        for (let xx = -Math.floor(dr * 0.6); xx <= Math.floor(dr * 0.6); xx++) {
          put(dx + xx, dy + dh + 1, MUD[0]);
        }
        disc(dx - dr * 0.35, dy + dh - 4, 1.8, 2.2, i % 2 ? MUD[8] : MUD[9]);
      }

      // River pebbles & grit embedded in mud
      const pebbles = [
        [44, 118, 3.2, 2.2], [102, 114, 3.8, 2.4], [123, 105, 2.8, 2.0],
        [64, 54, 2.6, 1.8], [109, 86, 2.2, 1.6], [34, 104, 2.4, 1.7]
      ];
      for (let i = 0; i < pebbles.length; i++) {
        const [px0, py0, prx, pry] = pebbles[i];
        const oy = sq * (i % 2 ? 1.4 : -1.0);
        disc(px0, py0 + oy, prx, pry, (x, y, u, v) => (v < -0.25 ? PEB[2] : v > 0.35 ? PEB[0] : PEB[1]));
        put(px0 - prx * 0.5, py0 + oy - pry * 0.6, MUD[7]);
      }

      // Lush swamp moss patches clinging to mud body
      drawMossCluster(112, 65 - sq * 2.0, 1.5);
      drawMossCluster(39, 77 - sq * 1.4, 1.15);
      drawMossCluster(128, 92 - sq * 0.8, 0.78);

      // Soft lower rim bounce highlight
      for (let x = 36; x <= 59; x++) put(x, 124, MUD[6]);
      for (let x = 98; x <= 122; x++) put(x, 125, MUD[5]);
    }, K_OUT, 2);

    // Sleepy heavy-lidded half-closed eyes
    const eyeY = Math.round(85 - sq * 2.4);
    const blinking = (t >= 34 && t <= 36);
    const eyePositions = [[59, 1], [105, -1]];
    for (let i = 0; i < 2; i++) {
      const [ex, slope] = eyePositions[i];
      if (blinking) {
        for (let dx = -11; dx <= 11; dx++) {
          const arc = Math.round((dx * dx) * 0.018);
          put(ex + dx, eyeY + 4 + arc, K_OUT);
          put(ex + dx, eyeY + 5 + arc, K_OUT);
          put(ex + dx, eyeY + 6 + arc, MUD[2]);
        }
        for (let dx = -7; dx <= 7; dx++) put(ex + dx, eyeY + 2, MUD[6]);
      } else {
        // Dark glossy eye socket beneath heavy eyelid
        disc(ex, eyeY + 5, 8.8, 7.6, (x, y, u, v) => {
          if (y < eyeY + 1) return 0;
          if (v > 0.72) return MUD[1];
          return EYE_DARK;
        });
        // Eye outline
        for (let dx = -9; dx <= 9; dx++) {
          const yBot = eyeY + 5 + Math.round(Math.sqrt(Math.max(0, 81 - dx * dx)) * 0.82);
          put(ex + dx, yBot, K_OUT);
          put(ex + dx, yBot + 1, MUD[2]);
        }
        // Wet glossy catchlight & lower reflection
        disc(ex - 3.2, eyeY + 5.2, 2.7, 2.2, EYE_GLINT);
        put(ex - 5, eyeY + 7.2, EYE_GLINT);
        disc(ex + 2.8, eyeY + 8.5, 2.4, 1.3, EYE_RIM);
        // Heavy drooping mud eyelid
        for (let dx = -11; dx <= 11; dx++) {
          const slant = dx * slope * 0.14;
          const lidY = Math.round(eyeY + slant);
          put(ex + dx, lidY - 4, MUD[7]);
          put(ex + dx, lidY - 3, MUD[6]);
          put(ex + dx, lidY - 2, MUD[5]);
          put(ex + dx, lidY - 1, MUD[3]);
          put(ex + dx, lidY, K_OUT);
          put(ex + dx, lidY + 1, K_OUT);
        }
        // Soft tired bag under eye
        for (let dx = -7; dx <= 7; dx++) {
          const yy = eyeY + 14 + Math.round((dx * dx) * 0.025);
          put(ex + dx, yy, MUD[2]);
          put(ex + dx, yy + 1, MUD[4]);
        }
      }
    }

    // Drowsy wavy mouth with stretching mud drool strand
    const my = eyeY + 19;
    const yawn = Math.sin(a * 2 + 1.0) > 0.45;
    for (let dx = -13; dx <= 13; dx++) {
      const wave = Math.sin(dx * 0.35) * 1.8;
      const yy = Math.round(my + wave + (Math.abs(dx) > 10 ? 1.5 : 0));
      put(cx + dx, yy, K_OUT);
      put(cx + dx, yy + 1, K_OUT);
      if (yawn && Math.abs(dx) <= 6) {
        const depth = Math.round((1 - (dx / 7) * (dx / 7)) * 4.5);
        for (let k = 2; k <= depth + 2; k++) put(cx + dx, yy + k, k === depth + 2 ? K_OUT : MUD[0]);
      }
      if (Math.abs(dx) < 10) put(cx + dx, yy - 1, MUD[5]);
    }
    // Stretching mud drool bead at mouth corner
    const droolLen = 8 + Math.round(Math.sin(a * 2) * 3.5);
    for (let k = 0; k <= droolLen; k++) {
      const hw = k > droolLen - 3 ? 2.2 : 1.1;
      for (let dx = -Math.floor(hw); dx <= Math.ceil(hw); dx++) {
        put(cx + 12 + dx, my + 2 + k, dx < 0 ? MUD[7] : MUD[3]);
      }
    }
    put(cx + 12, my + 2 + droolLen + 1, K_OUT);
    put(cx + 11, my + droolLen - 1, SPEC);

    // Animated mud bubbles growing and popping cleanly around dome
    const b1 = ((t + 5) % 24) / 24;
    const b2 = ((t + 17) % 24) / 24;
    const b3 = ((t + 11) % 48) / 48;
    const b4 = ((t + 33) % 48) / 48;
    drawMudBubble(50, 48 - sq * 2.5, 10.5, b1, 10);
    drawMudBubble(110, 52 - sq * 2.5, 9.2, b2, 9);
    if (b3 < 0.72) drawMudBubble(34, 98 - sq * 1.4, 6.8, b3 / 0.72, 6);
    if (b4 < 0.72) drawMudBubble(129, 96 - sq * 1.4, 7.2, b4 / 0.72, 7);

    // Smaller perched shiny bubble near crown
    layer(() => {
      disc(95, 42 - sq * 3.0, 6.2, 5.4, (x, y, u, v) => {
        if (Math.hypot(u + 0.35, v + 0.35) < 0.28) return SPEC;
        return mudTone(0.28 - 0.35 * u - 0.45 * v, x, y, 0.35);
      });
    }, K_OUT, 1);
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mon_mud_slime_hi;
},
function(){
const mon_armor_ghost_hi = (() => {
  // さまよう甲冑 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_STEEL = col("#181326");
  const K_SOUL = col("#281042");
  const VOID = col("#0c0717");
  const STEEL = [
    col("#1c2440"), col("#263459"), col("#354978"), col("#476299"),
    col("#6080bf"), col("#80a2db"), col("#a7c4ed"), col("#d0e3fa"), col("#f2f7ff")
  ];
  const GOLD = [col("#4d2f14"), col("#7d4f1b"), col("#b37624"), col("#e3a830"), col("#ffda63"), col("#fff6bd")];
  const SOUL = [col("#311254"), col("#541f87"), col("#7a32bd"), col("#a454eb"), col("#cf91ff"), col("#f5dcff")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.42) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_STEEL, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let lo = DIM, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const x0 = pts[i][0], y0 = pts[i][1] - 0.01, x1 = pts[j][0], y1 = pts[j][1] - 0.01;
        if ((y0 > y) !== (y1 > y)) xs.push(x0 + (x1 - x0) * (y - y0) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function drawPlume(bx, by, len, w0, phase, dir) {
    for (let j = 0; j < len; j++) {
      const p = j / len;
      const hw = w0 * (1 - p * 0.72) * (0.86 + 0.14 * Math.sin(p * 7 - phase));
      const sx = bx + Math.sin(p * 4.8 - phase) * (2.0 + p * 6.0) * dir;
      const yy = by + j * dir;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const d = Math.abs(dx) / (hw || 1);
        let c = SOUL[1];
        if (p < 0.22 && d < 0.34) c = SOUL[5];
        else if (d < 0.38 && p < 0.65) c = SOUL[4];
        else if (d < 0.70 && p < 0.80) c = SOUL[3];
        else if (d < 0.88) c = SOUL[2];
        put(sx + dx, yy, c);
      }
    }
  }
  function rivet(x, y, lit) {
    put(x - 1, y, GOLD[2]); put(x, y, lit ? GOLD[5] : GOLD[4]); put(x + 1, y, GOLD[1]);
    put(x, y - 1, lit ? GOLD[5] : GOLD[3]); put(x, y + 1, GOLD[0]);
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(a) * 4.0);
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const swBob = Math.round(Math.sin(a - 0.55) * 3.4);
    const cx = 71;
    const top = 31 + bob;

    // Back ectoplasm aura plumes & trailing waist smoke
    layer(() => {
      for (let i = 0; i < 5; i++) {
        const tx = cx - 26 + i * 13;
        const th = 19 + (i % 2 ? 7 : 2) + Math.round(Math.sin(a * 2 + i * 1.1) * 4.2);
        drawPlume(tx, top + 90, th, 8.8 - Math.abs(i - 2) * 1.1, a * 2 + i * 1.3, 1);
      }
      drawPlume(cx - 26, top + 34, 22 + pulse * 6, 7.6, a * 2 + 0.4, -1);
      drawPlume(cx + 27, top + 34, 20 + pulse * 5, 7.2, a * 2 + 2.2, -1);
    }, K_SOUL, 1);

    // Floating spectral soul-wisps
    const wisps = [
      [25, 55 + Math.sin(a + 0.3) * 9, 5.4, 1],
      [138, 97 + Math.cos(a * 2) * 7, 4.6, -1],
      [28, 108 + Math.sin(a * 2 + 2.1) * 5, 4.2, 1],
      [96, 29 + Math.sin(a + 1.5) * 4, 3.2, -1]
    ];
    for (let i = 0; i < wisps.length; i++) {
      const [wx, wy, wr, dir] = wisps[i];
      layer(() => {
        disc(wx, wy, wr, wr * 1.12, (x, y, u, v) => {
          const d = u * u + v * v;
          if (d < 0.25) return SOUL[5];
          if (d < 0.58) return SOUL[4];
          return SOUL[2];
        });
        drawPlume(wx + dir * 1.5, wy - wr * 0.5, wr * 1.8, wr * 0.58, a * 2 + i, -1);
      }, K_SOUL, 1);
    }

    // Floating broadsword held on right side
    const sx = 127;
    const sy = top + 64 + swBob;
    const sheenY = sy - 10 - ((t * 3.1) % 68);
    layer(() => {
      // Double-edged broadsword blade
      poly([
        [sx - 5, sy - 10], [sx + 7, sy - 10],
        [sx + 13, sy - 60], [sx + 9, sy - 73], [sx + 2, sy - 60]
      ], (x, y) => {
        const mid = sx + 1.5 + (sy - 10 - y) * 0.095;
        const dx = x - mid;
        if (Math.abs(y - sheenY - dx * 0.4) < 3.4) return SOUL[5];
        if (Math.abs(dx) < 1.6 && y > sy - 58 && y < sy - 16) return dx < 0 ? STEEL[1] : STEEL[0];
        const grain = (hash(x, y) - 0.5) * 0.08;
        if (dx < 0) return pick(STEEL, 0.72 + Math.abs(dx) * 0.035 + (y < sy - 50 ? 0.14 : 0) + grain, x, y, 0.35);
        return pick(STEEL, 0.34 - Math.abs(dx) * 0.025 + grain, x, y, 0.35);
      });
      // Center forged fuller highlight rim
      seg(sx + 0, sy - 56, sx - 2, sy - 15, STEEL[8], 1);
      seg(sx + 6, sy - 56, sx + 4, sy - 15, STEEL[6], 1);
      // Rune notches near lower blade
      for (let k = 0; k < 4; k++) {
        const ry = sy - 20 - k * 8;
        put(sx + 1 + k * 0.8, ry, pulse > 0.5 ? SOUL[4] : SOUL[3]);
      }
      // Winged gilded crossguard
      poly([
        [sx - 15, sy - 10], [sx + 19, sy - 10],
        [sx + 22, sy - 3], [sx - 18, sy - 3]
      ], (x, y) => {
        const u = (x - sx) / 20;
        const v = (y - (sy - 6.5)) / 4;
        return pick(GOLD, 0.62 - v * 0.38 - u * 0.18, x, y, 0.35);
      });
      disc(sx + 2, sy - 6.5, 4.2, 3.6, (x, y, u, v) => (u * u + v * v < 0.3 ? SOUL[5] : SOUL[3]));
      // Leather corded grip & faceted crown pommel
      for (let y = sy - 3; y <= sy + 18; y++) {
        for (let x = sx - 3; x <= sx + 4; x++) {
          const wrap = ((y - sy) % 5 === 0);
          if (wrap) put(x, y, x < sx + 1 ? GOLD[4] : GOLD[1]);
          else put(x, y, x < sx ? SOUL[2] : x > sx + 2 ? SOUL[0] : SOUL[1]);
        }
      }
      disc(sx + 0.5, sy + 21, 6.2, 5.6, (x, y, u, v) => pick(GOLD, 0.58 - u * 0.35 - v * 0.4, x, y, 0.35));
      disc(sx + 0.5, sy + 21, 2.8, 2.6, (x, y, u, v) => (u < 0 && v < 0 ? SOUL[5] : SOUL[3]));
    }, K_STEEL, 2);

    // Floating right steel gauntlet gripping sword
    layer(() => {
      disc(sx + 2, sy + 3.5, 9.8, 8.6, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = 0.18 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
        if (Math.abs(v - 0.1) < 0.14 || Math.abs(v + 0.32) < 0.12) return STEEL[0];
        return pick(STEEL, lit, x, y, 0.4);
      });
      rivet(sx - 3, sy + 2, true);
      rivet(sx + 5, sy + 5, false);
      disc(sx - 2, sy - 1, 3.0, 2.2, STEEL[8]);
    }, K_STEEL, 2);

    // Hollow lower torso & skirt interior void with glowing violet core
    layer(() => {
      poly([
        [cx - 22, top + 77], [cx + 22, top + 77],
        [cx + 31, top + 102], [cx - 31, top + 102]
      ], (x, y) => {
        const dy = (y - (top + 77)) / 25;
        return dy > 0.65 && Math.abs(x - cx) < 18 ? SOUL[1] : VOID;
      });
      disc(cx, top + 92, 14.5, 6.2, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d < 0.35 && pulse > 0.45) return SOUL[4];
        return d < 0.72 ? SOUL[3] : SOUL[1];
      });
    }, K_STEEL, 2);

    // Articulated armored hip tassets
    const tassets = [
      [[cx - 25, top + 75], [cx - 7, top + 75], [cx - 10, top + 104], [cx - 32, top + 96]],
      [[cx + 7, top + 75], [cx + 25, top + 75], [cx + 32, top + 96], [cx + 10, top + 104]]
    ];
    for (let s = 0; s < 2; s++) {
      layer(() => {
        poly(tassets[s], (x, y) => {
          const ly = y - (top + 75);
          if (ly % 9 === 8) return STEEL[0];
          if (ly % 9 === 0) return s === 0 ? STEEL[7] : STEEL[5];
          const base = s === 0 ? 0.74 - ly * 0.01 : 0.42 - ly * 0.01;
          const nick = hash(x, y) > 0.992 ? -0.25 : 0;
          return pick(STEEL, base + nick - (x - cx) * 0.008, x, y, 0.38);
        });
        const rx = s === 0 ? cx - 17 : cx + 17;
        for (let k = 0; k < 3; k++) rivet(rx + (s === 0 ? -k : k), top + 82 + k * 9, s === 0);
        // Gold bottom hem
        seg(tassets[s][3][0] + 1, tassets[s][3][1] - 2, tassets[s][2][0] - 1, tassets[s][2][1] - 2, GOLD[3], 2);
      }, K_STEEL, 2);
    }

    // Hollow armored knight cuirass / chestplate
    layer(() => {
      // Dark hollow neck opening with glowing purple soul rim
      disc(cx, top + 36, 16.5, 9.8, VOID);
      disc(cx, top + 36, 9.5, 4.8, (x, y, u, v) => (pulse > 0.4 && u * u + v * v < 0.5 ? SOUL[4] : SOUL[2]));

      poly([
        [cx - 27, top + 39], [cx + 27, top + 39],
        [cx + 32, top + 61], [cx + 21, top + 80],
        [cx - 21, top + 80], [cx - 32, top + 61]
      ], (x, y) => {
        const dx = x - cx;
        const dy = y - (top + 39);
        const ridge = Math.abs(dx) < 2.2;
        if (ridge) return dx < 0 ? STEEL[8] : STEEL[1];
        const grain = (hash(x, y) - 0.5) * 0.06;
        let lit = (dx < 0 ? 0.72 + dx * 0.007 : 0.42 - dx * 0.011) - dy * 0.006 + grain;
        // Articulated waist plate bands
        if (dy > 31 && (dy === 33 || dy === 38)) return STEEL[0];
        if (dy === 32 && dx < 12) return STEEL[7];
        return pick(STEEL, lit, x, y, 0.36);
      });
      // Center vertical bevel gleam
      seg(cx - 2, top + 44, cx - 2, top + 71, STEEL[8], 2);
      seg(cx + 2, top + 44, cx + 2, top + 74, STEEL[0], 2);
      // Etched gilded gothic cross emblem
      for (let x = cx - 12; x <= cx + 12; x++) {
        put(x, top + 51, GOLD[3]); put(x, top + 52, GOLD[4]); put(x, top + 53, GOLD[1]);
      }
      for (let y = top + 45; y <= top + 66; y++) {
        put(cx - 1, y, GOLD[4]); put(cx, y, GOLD[3]); put(cx + 1, y, GOLD[1]);
      }
      put(cx - 12, top + 50, GOLD[4]); put(cx + 12, top + 50, GOLD[2]);
      put(cx - 12, top + 54, GOLD[2]); put(cx + 12, top + 54, GOLD[0]);
      // Heavy gilded waist belt & glowing amethyst buckle
      for (let y = top + 70; y <= top + 76; y++) {
        for (let x = cx - 22; x <= cx + 22; x++) {
          put(x, y, y === top + 70 ? GOLD[4] : y === top + 76 ? GOLD[0] : x < cx ? GOLD[3] : GOLD[2]);
        }
      }
      for (let y = top + 68; y <= top + 78; y++) {
        for (let x = cx - 6; x <= cx + 6; x++) {
          const edge = Math.abs(x - cx) >= 4 || y <= top + 69 || y >= top + 77;
          put(x, y, edge ? (x < cx ? GOLD[5] : GOLD[2]) : (pulse > 0.5 ? SOUL[4] : SOUL[3]));
        }
      }
      // Flanged collar rim
      poly([
        [cx - 21, top + 38], [cx + 21, top + 38],
        [cx + 16, top + 45], [cx - 16, top + 45]
      ], (x, y) => pick(STEEL, x < cx ? 0.72 : 0.36, x, y, 0.3));
      seg(cx - 19, top + 39, cx + 19, top + 39, STEEL[8], 1);
    }, K_STEEL, 2);

    // Floating left pauldron & ghostly sleeve flame + gauntlet
    layer(() => {
      disc(cx - 34, top + 46, 16.5, 13.8, (x, y, u, v) => {
        if (v > 0.62) return STEEL[0];
        if (Math.abs(v - 0.12) < 0.12) return STEEL[1];
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(STEEL, 0.24 + 0.78 * Math.max(0, -0.48 * u - 0.55 * v + 0.68 * z), x, y, 0.36);
      });
      disc(cx - 40, top + 38, 6.0, 3.8, STEEL[8]);
      for (let dx = -14; dx <= 14; dx++) {
        const yy = top + 53 + Math.round(Math.cos(dx * 0.1) * 2.5);
        put(cx - 34 + dx, yy, dx < 0 ? GOLD[4] : GOLD[2]);
        put(cx - 34 + dx, yy + 1, GOLD[1]);
      }
      rivet(cx - 34, top + 43, true);
    }, K_STEEL, 2);

    layer(() => {
      drawPlume(cx - 39, top + 65, 17 + pulse * 3, 6.0, a * 2 + 1.1, 1);
      disc(cx - 43, top + 74 + Math.sin(a + 1.2) * 3.0, 9.2, 9.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(STEEL, 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.5 * v + 0.68 * z), x, y, 0.36);
      });
      disc(cx - 47, top + 70 + Math.sin(a + 1.2) * 3.0, 3.2, 2.4, STEEL[8]);
      rivet(cx - 42, top + 78 + Math.sin(a + 1.2) * 3.0, false);
    }, K_STEEL, 2);

    // Floating right pauldron
    layer(() => {
      disc(cx + 34, top + 46, 15.8, 13.2, (x, y, u, v) => {
        if (v > 0.62) return STEEL[0];
        if (Math.abs(v - 0.12) < 0.12) return STEEL[0];
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(STEEL, 0.18 + 0.68 * Math.max(0, -0.38 * u - 0.48 * v + 0.66 * z), x, y, 0.36);
      });
      for (let dx = -13; dx <= 13; dx++) {
        const yy = top + 53 + Math.round(Math.cos(dx * 0.1) * 2.4);
        put(cx + 34 + dx, yy, dx < 0 ? GOLD[3] : GOLD[1]);
        put(cx + 34 + dx, yy + 1, GOLD[0]);
      }
      rivet(cx + 33, top + 43, false);
    }, K_STEEL, 2);

    // Hollow gothic Barbute knight helmet with blazing violet visor eyes
    layer(() => {
      // Spectral violet plume curling out of helmet crest
      for (let k = 0; k < 18; k++) {
        const p = k / 18;
        const fx = cx - 2 - p * 12 + Math.sin(a * 2 + p * 3.2) * 3.2;
        const fy = top + 2 - p * 17;
        const hw = Math.max(1.8, 7.2 * (1 - p * 0.65));
        disc(fx, fy, hw, hw * 0.72, (x, y, u, v) => (p < 0.5 && v < 0 ? SOUL[4] : p < 0.8 ? SOUL[3] : SOUL[2]));
      }
      // Helmet rounded steel dome
      disc(cx, top + 21, 23.0, 22.0, (x, y, u, v) => {
        if (Math.abs(u) < 0.11 && v < 0.05) return u < 0 ? STEEL[8] : STEEL[5];
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(STEEL, 0.22 + 0.82 * Math.max(0, -0.48 * u - 0.55 * v + 0.68 * z), x, y, 0.38);
      });
      // Chin & cheek guard plates
      poly([
        [cx - 22, top + 21], [cx + 22, top + 21],
        [cx + 18, top + 41], [cx - 18, top + 41]
      ], (x, y) => pick(STEEL, x < cx - 6 ? 0.68 : x > cx + 6 ? 0.28 : 0.48, x, y, 0.35));
      // Deep hollow T-shaped visor opening
      for (let y = top + 18; y <= top + 27; y++) {
        for (let x = cx - 16; x <= cx + 16; x++) put(x, y, VOID);
      }
      for (let y = top + 26; y <= top + 39; y++) {
        for (let x = cx - 5; x <= cx + 5; x++) put(x, y, VOID);
      }
      // Bright glowing violet spirit eyes deep inside dark slit
      const eCol = pulse > 0.65 ? SOUL[5] : pulse > 0.25 ? SOUL[4] : SOUL[3];
      for (const s of [-1, 1]) {
        disc(cx + s * 8.5, top + 22.5, 4.0, 2.4, eCol);
        disc(cx + s * 8.5, top + 22.0, 2.0, 1.3, SOUL[5]);
      }
      // Gilded brow band & center crest fin
      for (let dx = -21; dx <= 21; dx++) {
        const arch = Math.round((dx * dx) * 0.004);
        put(cx + dx, top + 15 + arch, Math.abs(dx) < 8 ? GOLD[5] : dx < 0 ? GOLD[4] : GOLD[2]);
        put(cx + dx, top + 16 + arch, GOLD[3]);
        put(cx + dx, top + 17 + arch, GOLD[1]);
      }
      for (let y = top - 3; y <= top + 15; y++) {
        put(cx - 2, y, GOLD[4]); put(cx - 1, y, GOLD[5]); put(cx, y, GOLD[3]); put(cx + 1, y, GOLD[1]);
      }
      // Crisp dome specular & cheek breathing holes
      disc(cx - 10.5, top + 8.5, 5.8, 3.8, STEEL[8]);
      put(cx - 4, top + 5, STEEL[8]);
      for (const s of [-1, 1]) {
        for (const [ox, oy] of [[11, 31], [14, 34], [9, 35]]) {
          put(cx + s * ox, top + oy, VOID);
          put(cx + s * ox + 1, top + oy, VOID);
        }
      }
    }, K_STEEL, 2);

    // Floating tiny ectoplasm ember sparks around armor
    for (let i = 0; i < 6; i++) {
      const ph = ((t + i * 8) % 48) / 48;
      const ex = cx + Math.sin(i * 2.1 + ph * Math.PI * 2) * (36 + (i % 3) * 14);
      const ey = 136 - ph * 102;
      if (ey < 12 || ex < 12 || ex > 152) continue;
      const r = ph < 0.2 || ph > 0.85 ? 1 : 2;
      put(ex, ey, SOUL[5]);
      if (r === 2) {
        put(ex - 1, ey, SOUL[4]); put(ex + 1, ey, SOUL[4]);
        put(ex, ey - 1, SOUL[4]); put(ex, ey + 1, SOUL[4]);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mon_armor_ghost_hi;
},
function(){
const mon_mini_yeti_hi = (() => {
  // 子雪男 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#212138");
  const K_ICE = col("#2d6194");
  const FUR = [
    col("#687ea8"), col("#7d94bd"), col("#96add4"), col("#b4c8e8"),
    col("#d1e0f5"), col("#e7effc"), col("#f5f8ff"), col("#ffffff")
  ];
  const SKIN = [col("#2b5c94"), col("#3d78b8"), col("#5c9ee0"), col("#85c3f5"), col("#b5e0ff"), col("#e0f4ff")];
  const HORN = [col("#5c4736"), col("#80654a"), col("#a88b68"), col("#cfba93"), col("#ece0c2"), col("#fff9e6")];
  const CHEEK = [col("#ff8fad"), col("#ffadc3")];
  const EYE = col("#141024");
  const MOUTH = col("#3b2647");
  const BREATH = [col("#b3daf7"), col("#dff2ff"), col("#f5fbff"), col("#ffffff")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const FUR_LUT = new Float32Array(DIM * DIM);
  const SKIN_LUT = new Float32Array(DIM * DIM);
  for (let y = 0; y < DIM; y++) {
    const row = y * DIM;
    for (let x = 0; x < DIM; x++) {
      const i = row + x;
      FUR_LUT[i] = (smoothNoise(x * 0.52 + y * 0.14, y * 0.22) - 0.5) * 0.24 + (smoothNoise(x * 0.16, y * 0.16) - 0.5) * 0.16;
      SKIN_LUT[i] = (smoothNoise(x * 0.25, y * 0.25) - 0.5) * 0.06;
    }
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.45) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function furShade(val, x, y) {
    const ix = x & 255, iy = y & 255;
    const tex = (ix < DIM && iy < DIM) ? FUR_LUT[iy * DIM + ix] : 0;
    return pick(FUR, val + tex, x, y, 0.5);
  }
  function drawArm(sx, sy, side, lift) {
    layer(() => {
      const ex = sx + side * 14;
      const ey = sy - 2 + lift;
      for (let i = 0; i <= 22; i++) {
        const p = i / 22;
        const ax = sx + (ex - sx) * p + side * Math.sin(p * Math.PI) * 3.8;
        const ay = sy + (ey - sy) * p;
        const rr = 10.6 + p * 3.4;
        disc(ax, ay, rr, rr * 0.92, (x, y, u, v) => furShade(0.72 - 0.3 * u - 0.45 * v, x, y));
      }
      // Shaggy scalloped wrist fur fringes
      for (let dx = -7; dx <= 7; dx += 4) {
        disc(ex + dx, ey + (lift < 0 ? 5.5 : 7.0), 3.4, 3.8, (x, y, u, v) => furShade(0.62 - 0.4 * v, x, y));
      }
      // Cute sky-blue yeti paw peeking at end
      const pawY = ey + (lift < 0 ? -8.5 : 8.5);
      disc(ex + side * 4.5, pawY, 7.6, 6.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(SKIN, 0.2 + 0.78 * Math.max(0, -0.35 * u - 0.55 * v + 0.7 * z), x, y, 0.38);
      });
      // Soft little toe notches
      put(ex + side * 4.5 - 3, pawY + (lift < 0 ? -2 : 2), SKIN[0]);
      put(ex + side * 4.5 + 3, pawY + (lift < 0 ? -2 : 2), SKIN[0]);
    }, K_OUT, 2);
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(a * 2)) * -5.8);
    const armWave = Math.round(Math.sin(a * 2) * 16.5);
    const cx = 77;
    const cy = 89 + bounce;

    // Stubby blue-padded feet alternating stomp
    const lFY = 132 + (Math.sin(a * 2) > 0 ? -2.5 : 0);
    const rFY = 132 + (Math.sin(a * 2) < 0 ? -2.5 : 0);
    layer(() => {
      for (const [fx, fy, s] of [[cx - 24, lFY, -1], [cx + 24, rFY, 1]]) {
        disc(fx, fy, 14.2, 9.8, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return pick(SKIN, 0.2 + 0.78 * Math.max(0, -0.35 * u - 0.52 * v + 0.68 * z), x, y, 0.4);
        });
        disc(fx - 3, fy - 3, 7.0, 4.0, SKIN[4]);
        // Little white toe claws
        for (const tx of [-7, 0, 7]) {
          disc(fx + tx, fy + 6, 2.2, 2.6, (x, y, u, v) => (v < 0 ? FUR[7] : FUR[3]));
        }
        // Cuff of ankle fur covering top of foot
        disc(fx, fy - 6, 12.2, 5.2, (x, y, u, v) => furShade(0.65 - 0.3 * v - 0.2 * u * s, x, y));
      }
    }, K_OUT, 2);

    // Energetically waving shaggy arms
    drawArm(cx - 40, cy + 4, -1, -armWave);
    drawArm(cx + 40, cy + 4, 1, armWave);

    // Curved ridged ivory mini horns
    for (const s of [-1, 1]) {
      layer(() => {
        for (let k = 0; k <= 24; k++) {
          const p = k / 24;
          const hx = cx + s * (23 + p * 15.5);
          const hy = cy - 35 - p * 22.0 + p * p * 5.2;
          const rr = 8.8 * (1 - p * 0.66) + 0.8;
          disc(hx, hy, rr, rr, (x, y, u, v) => {
            if (p < 0.72 && k % 5 === 0 && v > -0.1) return HORN[0];
            const lit = 0.52 - 0.36 * v - 0.32 * u * s;
            return pick(HORN, lit, x, y, 0.36);
          });
        }
      }, K_OUT, 2);
    }

    // Plump fluffy shaggy white fur body & head cloud
    layer(() => {
      disc(cx, cy + 4, 43.0, 44.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        let val = 0.24 + 0.78 * Math.max(0, -0.35 * u - 0.52 * v + 0.72 * z);
        if (y > cy + 28) val -= 0.16;
        return furShade(val, x, y);
      });
      // Outer sculpted fur clumps for silhouette fluffiness
      const tufts = [
        [0, -41, 14.5, 10.5], [-19, -37, 13.0, 9.8], [19, -37, 13.0, 9.8],
        [-36, -16, 12.0, 11.8], [36, -16, 12.0, 11.8],
        [-38, 15, 13.4, 12.5], [38, 15, 13.4, 12.5],
        [-23, 37, 12.4, 10.8], [23, 37, 12.4, 10.8], [0, 41, 13.8, 9.8]
      ];
      for (let i = 0; i < tufts.length; i++) {
        const [ox, oy, rx, ry] = tufts[i];
        disc(cx + ox, cy + oy, rx, ry, (x, y, u, v) => {
          const val = 0.68 - (ox / 45 + u * 0.28) * 0.32 - (oy / 45 + v * 0.3) * 0.44;
          return furShade(val, x, y);
        });
      }
      // Swaying cowlick crest tuft at crown
      const cwX = cx + Math.sin(a * 2) * 3.0;
      disc(cwX, cy - 51, 7.2, 8.2, (x, y, u, v) => furShade(0.84 - v * 0.28, x, y));
      // Belly layered fur scallop lines
      for (let row = 0; row < 2; row++) {
        const yy = cy + 19 + row * 12;
        for (let k = -18 + row * 5; k <= 18 - row * 5; k += 10) {
          for (let dx = -4; dx <= 4; dx++) {
            const arc = Math.round(Math.sqrt(Math.max(0, 16 - dx * dx)) * 0.65);
            put(cx + k + dx, yy + arc, FUR[1]);
            put(cx + k + dx, yy + arc - 1, FUR[3]);
          }
        }
      }
      // Fluffy cheek puffs flanking the face
      disc(cx - 25, cy - 7, 9.5, 7.2, (x, y, u, v) => furShade(0.88 - v * 0.2, x, y));
      disc(cx + 25, cy - 7, 9.5, 7.2, (x, y, u, v) => furShade(0.78 - v * 0.22, x, y));
    }, K_OUT, 2);

    // Cute sky-blue yeti face oval
    const fy = cy - 11;
    layer(() => {
      disc(cx, fy, 26.2, 20.6, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const val = 0.2 + 0.78 * Math.max(0, -0.38 * u - 0.54 * v + 0.70 * z);
        return pick(SKIN, val + SKIN_LUT[(y | 0) * DIM + (x | 0)], x, y, 0.42);
      });
      // Soft white fur bangs draping across top of forehead
      disc(cx - 12, fy - 18.5, 9.0, 5.8, (x, y, u, v) => furShade(0.88 - v * 0.22, x, y));
      disc(cx + 2, fy - 20.0, 9.8, 6.2, (x, y, u, v) => furShade(0.88 - v * 0.22, x, y));
      disc(cx + 15, fy - 17.5, 7.8, 5.2, (x, y, u, v) => furShade(0.82 - v * 0.22, x, y));
    }, K_OUT, 2);

    // Rosy dithered blush cheeks
    for (const s of [-1, 1]) {
      disc(cx + s * 17.5, fy + 4.8, 5.6, 3.2, (x, y, u, v) => {
        const q = u * u + v * v;
        if (q < 0.45) return CHEEK[0];
        return bayer(x, y) > (q - 0.45) * 1.8 ? CHEEK[1] : 0;
      });
    }

    // Expressive sparkling eyes with cute blink
    const blinking = (t >= 20 && t <= 22);
    for (const s of [-1, 1]) {
      const ex = cx + s * 10.6;
      const ey = fy - 3.2;
      if (blinking) {
        for (let dx = -5; dx <= 5; dx++) {
          const arc = Math.round((dx * dx) * 0.08);
          put(ex + dx, ey + arc, EYE);
          put(ex + dx, ey + arc + 1, EYE);
        }
      } else {
        disc(ex, ey, 5.2, 6.2, (x, y, u, v) => (v > 0.42 && Math.abs(u) < 0.65 ? SKIN[1] : EYE));
        disc(ex - 1.9, ey - 2.1, 2.0, 2.2, FUR[7]);
        put(ex + 2.0, ey + 2.5, SKIN[4]);
        put(ex + 1.2, ey + 3.0, SKIN[5]);
      }
    }

    // Mouth alternating between cute puffing 'o' and cheerful fanged grin
    const bp = ((t + 6) % 24) / 24;
    if (bp < 0.60) {
      disc(cx, fy + 9.2, 5.2, 4.8, (x, y, u, v) => (v > 0.25 && Math.abs(u) < 0.55 ? CHEEK[0] : MOUTH));
      disc(cx - 1.8, fy + 6.6, 1.4, 1.2, FUR[7]);
      disc(cx + 1.8, fy + 6.6, 1.4, 1.2, FUR[7]);
    } else {
      for (let dx = -8; dx <= 8; dx++) {
        const yy = Math.round(fy + 9.2 - (Math.abs(dx) > 6 ? 1.8 : 0) + (dx * dx) * 0.02);
        put(cx + dx, yy, MOUTH);
        put(cx + dx, yy + 1, MOUTH);
      }
      disc(cx - 4.8, fy + 11.8, 1.8, 2.2, FUR[7]);
      disc(cx + 4.8, fy + 11.8, 1.8, 2.2, FUR[7]);
    }

    // Billowing white frosty breath cloud drifting cheerfully rightward
    if (bp < 0.78) {
      const p = bp / 0.78;
      const bx = cx + 22 + p * 44;
      const by = fy + 4 - p * 14 + Math.sin(p * 5.2) * 3.0;
      const br = 4.6 + Math.sin(p * Math.PI) * 9.8;
      if (bx + br < DIM - 6 && br > 2.5) {
        layer(() => {
          disc(bx, by, br, br * 0.84, (x, y, u, v) => {
            const val = 0.72 - v * 0.36 - u * 0.14;
            return pick(BREATH, val, x, y, 0.45);
          });
          if (br > 7.5) {
            disc(bx - br * 0.58, by + br * 0.2, br * 0.56, br * 0.52, (x, y, u, v) => pick(BREATH, 0.78 - v * 0.3, x, y, 0.4));
            disc(bx + br * 0.42, by - br * 0.28, br * 0.45, br * 0.42, BREATH[3]);
          }
        }, K_ICE, 1);
        if (p > 0.2 && p < 0.72) {
          const sx0 = Math.min(DIM - 7, Math.round(bx + br + 5));
          const sy0 = Math.round(by - 5);
          put(sx0, sy0, BREATH[3]);
          put(sx0 + 1, sy0, SKIN[4]); put(sx0 - 1, sy0, SKIN[4]);
          put(sx0, sy0 - 1, SKIN[4]); put(sx0, sy0 + 1, SKIN[4]);
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mon_mini_yeti_hi;
},
function(){
const mon_star_slime_hi = (() => {
  // 星屑スライム 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#150e2e");
  const SKY = [
    col("#15143d"), col("#1f215c"), col("#2a327d"), col("#3849a6"),
    col("#4f68cc"), col("#6e8ef0"), col("#96b4ff"), col("#c4dbff"), col("#eff6ff")
  ];
  const NEB = [col("#2d1b63"), col("#472a8f"), col("#693db8"), col("#8f59d9")];
  const CAUS = [col("#2480ad"), col("#3cb0d9"), col("#7ce0fa"), col("#d6f9ff")];
  const GOLD = [col("#c98818"), col("#f5bd31"), col("#ffdf6b"), col("#fff8b8"), col("#fffff0")];
  const BLUSH = col("#ff96c4");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.5) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function twinkleStar(x, y, r, cCore, cRay, diag) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) { put(x, y, cCore); return; }
    put(x, y, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? cRay : cCore;
      put(x + k, y, c); put(x - k, y, c);
      put(x, y + k, c); put(x, y - k, c);
    }
    if (diag && r >= 3) {
      const d = Math.max(1, Math.floor(r * 0.48));
      for (let k = 1; k <= d; k++) {
        put(x + k, y + k, cRay); put(x - k, y + k, cRay);
        put(x + k, y - k, cRay); put(x - k, y - k, cRay);
      }
    }
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const ph = ((t % 24) / 24) * Math.PI * 2;
    const hop = Math.max(0, Math.sin(ph));
    const st = Math.sin(ph);
    const rx = 55 - st * 5.2;
    const ry = 46 + st * 5.8;
    const cx = 82;
    const baseY = 135 - Math.round(hop * 12.0);
    const cy = baseY - ry + 9;
    const tipShift = Math.sin(a * 2) * 4.5;

    // Soft faint floating shadow ground glint when hopping
    if (hop > 0.15) {
      const sw = 40 - hop * 10;
      for (let x = cx - Math.floor(sw); x <= cx + Math.floor(sw); x++) {
        if (bayer(x, 141) > 0.45) put(x, 141, SKY[2]);
        if (Math.abs(x - cx) < sw * 0.65 && bayer(x, 142) > 0.5) put(x, 142, SKY[1]);
      }
    }

    // Translucent cosmic night-sky slime body
    layer(() => {
      for (let y = 18; y <= 146; y++) {
        for (let x = 16; x <= 148; x++) {
          const v = (y - cy) / ry;
          const taper = v < 0 ? 0.96 + v * 0.24 : 1.0 + v * 0.22;
          const u = (x - cx) / (rx * taper);
          let inside = (v <= 0.76 && u * u + v * v <= 1.0);
          // Curled jelly droplet crown
          const tipY = cy - ry + 7;
          const tu = (x - (cx + tipShift)) / Math.max(5.5, 20.5 * (1 - Math.max(0, tipY - y) * 0.04));
          const tv = (y - tipY) / 20.5;
          if (y < cy - ry + 26 && tu * tu + tv * tv * 1.08 <= 1.0) inside = true;
          // Smooth shoulder blend under droplet
          const su = (x - (cx + tipShift * 0.5)) / 34;
          const sv = (y - (cy - ry + 21)) / 18;
          if (su * su + sv * sv <= 1.0) inside = true;
          // Plump jelly base cushion
          const bu = (x - cx) / (rx + 4.4);
          const bv = (y - (baseY - 10)) / 13.0;
          if (y >= baseY - 14 && bu * bu + bv * bv <= 1.0) inside = true;
          if (!inside) continue;

          const edgeD = u * u * 0.86 + v * v * 0.86;
          // Internal swirling violet nebula cloud
          const neb = noise((x - cx) * 0.055 + Math.cos(a) * 0.6, (y - cy) * 0.065 + Math.sin(a) * 0.6);
          const neb2 = Math.sin((x - cx) * 0.08 + (y - cy) * 0.1 + a) * 0.5 + 0.5;
          // Glowing caustic cyan bottom crescent
          if (y > baseY - 13 && edgeD > 0.22) {
            const cVal = (y - (baseY - 13)) / 13;
            put(x, y, pick(CAUS, 0.22 + cVal * 0.62 - Math.abs(u) * 0.22, x, y, 0.5));
            continue;
          }
          if (edgeD < 0.52 && y < cy + 12 && neb + neb2 * 0.35 > 0.62) {
            put(x, y, pick(NEB, (neb - 0.32) * 1.25, x, y, 0.55));
            continue;
          }
          // Deep indigo center rising into glowing translucent rim
          const lum = 0.14 + edgeD * 0.56 + (neb - 0.5) * 0.22 + (u < -0.3 && v < -0.2 ? 0.12 : 0);
          put(x, y, pick(SKY, lum, x, y, 0.55));
        }
      }

      // Luminous bottom translucent caustic rim ribbon
      for (let x = cx - 38; x <= cx + 38; x++) {
        const arc = Math.round(baseY - 5 - (x - cx) * (x - cx) * 0.0022);
        put(x, arc, Math.abs(x - cx) < 28 ? CAUS[3] : CAUS[2]);
        put(x, arc + 1, CAUS[1]);
      }

      // Tiny background stardust grains twinkling deep inside jelly
      for (let i = 0; i < 34; i++) {
        const sx = cx + (hash(i, 11) - 0.5) * 86;
        const sy = cy + (hash(17, i) - 0.5) * 68;
        if (((sx - cx) / (rx * 0.85)) ** 2 + ((sy - cy) / (ry * 0.82)) ** 2 > 0.82) continue;
        const tw = (t + i * 7) % 24;
        put(sx, sy, tw < 8 ? GOLD[4] : tw < 16 ? GOLD[2] : SKY[7]);
      }

      // Hero drifting golden stars twinkling inside the translucent body
      const stars = [
        [-27, -18, 0], [25, -19, 12], [-33, 10, 24],
        [31, 8, 36], [-9, -31, 8], [10, 21, 18], [3, -9, 30], [-21, 24, 40]
      ];
      for (let i = 0; i < stars.length; i++) {
        const [ox, oy, off] = stars[i];
        const sx = cx + ox + Math.sin(a + i * 1.1) * 3.8;
        const sy = cy + oy + Math.cos(a * 2 + i * 0.9) * 3.2;
        const tw = (t + off) % 24;
        const r = tw >= 3 && tw <= 6 ? 5 : tw >= 1 && tw <= 10 ? 3 : 1;
        twinkleStar(sx, sy, r, GOLD[4], r >= 5 ? GOLD[2] : GOLD[3], i % 2 === 0);
      }

      // Curved double-gloss jelly highlight ribbons upper-left
      const hx = cx - 23;
      const hy = cy - 19;
      disc(hx, hy, 12.2, 6.2, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d < 0.42) return SKY[8];
        return d < 0.78 ? SKY[7] : SKY[6];
      });
      disc(hx - 13.5, hy + 13.5, 4.8, 3.6, (x, y, u, v) => (u * u + v * v < 0.5 ? SKY[8] : SKY[7]));
      disc(cx + 28, cy - 8, 4.2, 6.5, (x, y, u, v) => (u * u + v * v < 0.45 ? SKY[7] : SKY[5]));
      // Delicate inner rim reflection near crown tip
      disc(cx + tipShift - 2, cy - ry + 11, 3.6, 2.2, SKY[8]);
    }, K_OUT, 2);

    // Sparkling cosmic eyes & cute 'w' smile
    const ey = Math.round(cy + 5);
    const blinking = (t >= 39 && t <= 41);
    for (const s of [-1, 1]) {
      const ex = cx + s * 18;
      if (blinking) {
        for (let dx = -6; dx <= 6; dx++) {
          const arc = Math.round((dx * dx) * 0.06);
          put(ex + dx, ey + arc, SKY[8]);
          put(ex + dx, ey + arc + 1, SKY[8]);
        }
      } else {
        disc(ex, ey, 5.8, 7.2, K_OUT);
        disc(ex, ey + 1.0, 4.0, 5.2, (x, y, u, v) => (v > 0.3 ? NEB[2] : SKY[1]));
        disc(ex - 1.8, ey - 2.4, 2.1, 2.3, SKY[8]);
        put(ex + 1.0, ey - 2.2, GOLD[3]);
        disc(ex + 1.8, ey + 2.8, 1.8, 1.3, CAUS[2]);
      }
      // Faint rosy blush ovals
      disc(cx + s * 29, ey + 6, 5.4, 2.6, (x, y, u, v) => (bayer(x, y) > (u * u + v * v) * 0.85 ? BLUSH : 0));
    }
    // Cute cat 'w' smile
    for (let dx = -6; dx <= 6; dx++) {
      const w = Math.abs(Math.abs(dx) - 3) * 0.9;
      put(cx + dx, ey + 9 - w, SKY[8]);
      put(cx + dx, ey + 10 - w, SKY[8]);
    }

    // Orbiting outer starlight motes & sparkles
    const ext = [
      [25, 48 - Math.sin(a) * 8, 0, true],
      [139, 51 - Math.cos(a) * 8, 12, true],
      [134, 106 - Math.sin(a * 2) * 5, 24, false],
      [27, 102 - Math.cos(a * 2) * 6, 36, false]
    ];
    for (let i = 0; i < ext.length; i++) {
      const [ox, oy, off, diag] = ext[i];
      const tw = (t + off) % 24;
      const r = tw < 5 ? 6 : tw < 12 ? 3 : 1;
      twinkleStar(ox, oy, r, GOLD[4], GOLD[2], diag);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mon_star_slime_hi;
},
function(){
const equip_gold_sword_hi = (() => {
  // 黄金の剣 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#2b1514");
  const GOLD = [
    col("#4f260c"), col("#753c11"), col("#9e5816"), col("#c4791b"),
    col("#e39d22"), col("#f7c234"), col("#ffe066"), col("#fff2a6"), col("#ffffeb")
  ];
  const RUBY = [col("#4a0819"), col("#80102b"), col("#bd1e3b"), col("#ed3e54"), col("#ff8291"), col("#ffe5e8")];
  const SAPH = [col("#143f63"), col("#226ea3"), col("#4db0e6"), col("#a8ebff"), col("#f2fcff")];
  const GRIP = [col("#33121b"), col("#541e29"), col("#7a2c38"), col("#a3434e")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.36) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function glintStar(x, y, r, cCore, cTip) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    put(x, y, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? cTip : cCore;
      put(x + k, y, c); put(x - k, y, c);
      put(x, y + k, c); put(x, y - k, c);
    }
    if (r >= 4) {
      for (let k = 1; k <= Math.floor(r * 0.45); k++) {
        put(x + k, y + k, cTip); put(x - k, y + k, cTip);
        put(x + k, y - k, cTip); put(x - k, y - k, cTip);
      }
    }
  }

  function renderFrame(t) {
    const ox = 29, oy = 135;
    const inv = 1 / Math.SQRT2;
    const ux = inv, uy = -inv;
    const vx = inv, vy = inv;
    const sheenPos = -8 + ((t % 36) / 36) * 165;
    const pulse = 0.5 + 0.5 * Math.sin((t / 48) * Math.PI * 4);

    // Double-edged forged golden blade
    layer(() => {
      for (let y = 10; y <= 130; y++) {
        for (let x = 28; x <= 152; x++) {
          const dx = x - ox, dy = y - oy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          if (s < 49 || s > 153) continue;
          let halfW = 13.0;
          if (s > 121) halfW = 13.0 * (1 - (s - 121) / 32.5);
          else if (s < 62) halfW = 13.0 + (62 - s) * 0.24;
          if (Math.abs(w) > halfW) continue;

          const ds = Math.abs(s - sheenPos + w * 0.58);
          if (ds < 5.0) {
            put(x, y, ds < 2.2 ? GOLD[8] : GOLD[7]);
            continue;
          }

          const brushed = (hash(Math.round(s * 0.35), Math.round(w)) - 0.5) * 0.06;
          let c;
          // Engraved central fuller channel
          if (Math.abs(w) < 3.0 && s > 58 && s < 115) {
            if (Math.abs(w) < 0.7 && (Math.floor(s) % 10 === 0 || Math.floor(s) % 10 === 1)) {
              c = GOLD[6];
            } else {
              c = w < 0 ? GOLD[2] : GOLD[0];
            }
          } else if (Math.abs(w) >= 3.0 && Math.abs(w) < 4.0 && s > 58 && s < 115) {
            c = w < 0 ? GOLD[8] : GOLD[4];
          } else if (w < 0) {
            const edge = Math.abs(w) / halfW;
            c = edge > 0.78 ? GOLD[8] : edge > 0.55 ? GOLD[7] : pick(GOLD, 0.72 + brushed, x, y, 0.35);
          } else {
            const edge = w / halfW;
            c = edge > 0.80 ? GOLD[0] : edge > 0.56 ? GOLD[2] : pick(GOLD, 0.44 + brushed, x, y, 0.35);
          }
          // Crisp razor central ridge near spear-point tip
          if (s >= 115 && Math.abs(w) < 1.2) c = GOLD[8];
          put(x, y, c);
        }
      }
    }, K_OUT, 2);

    // Ornate swept winged golden crossguard with sapphire inset
    layer(() => {
      for (let y = 58; y <= 142; y++) {
        for (let x = 18; x <= 106; x++) {
          const dx = x - ox, dy = y - oy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          const aw = Math.abs(w);
          if (aw > 34.5) continue;
          const sweep = aw * aw * 0.011;
          const wingNotch = aw > 16 && aw < 29 ? Math.sin((aw - 16) / 13 * Math.PI) * 1.4 : 0;
          const halfH = aw < 10.5 ? 8.8 - aw * 0.14 : Math.max(2.6, 7.2 - aw * 0.10 + wingNotch);
          const localS = s - (48.0 + sweep);
          if (Math.abs(localS) > halfH) continue;

          // Center faceted cerulean sapphire bezel
          const gemDist = Math.hypot(w / 5.4, (s - 48.8) / 4.8);
          if (gemDist < 1.0) {
            const table = Math.abs(w) < 2.6 && Math.abs(s - 48.8) < 2.2;
            if (table) put(x, y, w < -0.5 && localS < 0 ? SAPH[4] : SAPH[2]);
            else put(x, y, w + localS < 0 ? SAPH[3] : SAPH[0]);
            continue;
          }
          if (gemDist < 1.38) {
            put(x, y, localS < 0 ? GOLD[8] : GOLD[1]);
            continue;
          }
          // Wing scroll molding lines
          const ridge = Math.abs(localS) > halfH - 1.6;
          if (ridge) put(x, y, localS < 0 ? GOLD[8] : GOLD[0]);
          else if (aw > 26 && Math.abs(localS) < 1.2) put(x, y, GOLD[1]);
          else {
            const lit = 0.65 - (localS / halfH) * 0.38 - (w / 40) * 0.14;
            put(x, y, pick(GOLD, lit, x, y, 0.34));
          }
        }
      }
    }, K_OUT, 2);

    // Burgundy leather corded grip with diagonal gold wire bands
    layer(() => {
      for (let y = 86; y <= 145; y++) {
        for (let x = 20; x <= 82; x++) {
          const dx = x - ox, dy = y - oy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          if (s < 9 || s > 43.5 || Math.abs(w) > 6.6) continue;
          const u = w / 6.6;
          // Braided diagonal gold wire rings
          const braid = Math.abs(((s + w * 0.35) % 9.2) - 4.6) < 1.25;
          if (braid || s < 12.2 || s > 40.5) {
            put(x, y, pick(GOLD, 0.64 - u * 0.42, x, y, 0.3));
          } else {
            const stitch = ((Math.floor(s * 0.7) + Math.floor(w * 0.8)) & 1) ? 0.05 : -0.05;
            put(x, y, pick(GRIP, 0.58 - u * 0.46 + stitch, x, y, 0.32));
          }
        }
      }
    }, K_OUT, 2);

    // Sculpted crown pommel cradling a glowing faceted ruby
    layer(() => {
      for (let y = 112; y <= 154; y++) {
        for (let x = 10; x <= 52; x++) {
          const dx = x - ox, dy = y - oy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          const d = Math.hypot(dx, dy);
          // Fluted crown petal prongs at butt end
          const ang = Math.atan2(dy, dx);
          const flute = Math.sin(ang * 6) * 1.1;
          if (d <= 12.0 + flute || (s < -9 && s > -15 && Math.abs(w) < 4.5)) {
            if (d < 6.4) {
              const table = d < 3.0;
              if (table) put(x, y, pulse > 0.55 && dx < 0 ? RUBY[5] : RUBY[3]);
              else put(x, y, dx + dy < -1 ? RUBY[4] : dx + dy > 3 ? RUBY[0] : RUBY[2]);
            } else {
              const lit = 0.66 - (dx + dy) * 0.032 + flute * 0.08;
              put(x, y, pick(GOLD, lit, x, y, 0.35));
            }
          }
        }
      }
      put(ox - 2, oy - 2, RUBY[5]);
      put(ox - 3, oy - 1, RUBY[5]);
    }, K_OUT, 2);

    // Twinkling golden-white star flares gliding off blade & ruby
    const sparks = [
      [130, 35, 4, false],
      [104, 52, 16, false],
      [70, 81, 28, false],
      [25, 126, 10, true]
    ];
    for (let i = 0; i < sparks.length; i++) {
      const [sx, sy, off, ruby] = sparks[i];
      const ph = (t + off) % 24;
      const r = ph < 2 ? 2 : ph < 5 ? 7 : ph < 8 ? 4 : ph < 10 ? 2 : 0;
      if (r > 0) glintStar(sx, sy, r, GOLD[8], ruby ? RUBY[4] : GOLD[6]);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return equip_gold_sword_hi;
},
function(){
const equip_iron_spear_hi = (() => {
  // 鉄の長槍 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#1f1924");
  const K_RED = col("#360b16");
  const STEEL = [
    col("#263047"), col("#3a4869"), col("#52648c"), col("#6e84b0"),
    col("#91a8d1"), col("#bad0ed"), col("#dce8f7"), col("#f5f9ff")
  ];
  const WOOD = [
    col("#2e1b14"), col("#472a1c"), col("#633c26"), col("#855436"),
    col("#a87049"), col("#c99265"), col("#e0b284")
  ];
  const BRASS = [col("#5c3612"), col("#965f1c"), col("#cf8f28"), col("#f5c644"), col("#fff09e")];
  const SILK = [col("#450a18"), col("#6e1427"), col("#9e2236"), col("#cf3a48"), col("#f0625d"), col("#ffa194")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.36) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function glintStar(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    put(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? c2 : c1;
      put(x + k, y, c); put(x - k, y, c);
      put(x, y + k, c); put(x, y - k, c);
    }
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const ox = 23, oy = 141;
    const inv = 1 / Math.SQRT2;
    const ux = inv, uy = -inv;
    const vx = inv, vy = inv;

    // Lush swaying crimson silk tassel hanging from socket
    const tx0 = ox + ux * 102;
    const ty0 = oy + uy * 102;
    layer(() => {
      const strands = [
        [-6, 37, 4.0, 1.0, 0.72],
        [0, 44, 5.2, 0.0, 1.00],
        [6, 39, 4.4, -0.75, 1.24],
        [10, 32, 3.0, 1.7, 0.90]
      ];
      for (let k = 0; k < strands.length; k++) {
        const [offX, len, w0, ph, freq] = strands[k];
        for (let j = 0; j < len; j++) {
          const p = j / len;
          const sx = tx0 + 3 + offX + Math.sin(p * 4.4 - a * 2 + ph) * (2.5 + p * 11.5) * freq + p * 6.5;
          const sy = ty0 + 7 + j;
          const hw = w0 * (0.7 + p * 0.72);
          for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
            const u = dx / (hw || 1);
            // Individual hanging silk hair wisps separated near tips
            if (p > 0.62 && Math.sin((sx + dx) * 1.9 + k) < -0.52) continue;
            const sheen = Math.sin(p * 6.0 - a * 2 + ph) > 0.55 && u < 0.05 ? 0.22 : 0;
            const lit = 0.56 - u * 0.42 + sheen - (k === 3 ? 0.16 : 0);
            put(sx + dx, sy, pick(SILK, lit, sx + dx, sy, 0.4));
          }
        }
      }
      // Braided crimson collar knot
      disc(tx0 + 2.5, ty0 + 5.5, 7.6, 6.8, (x, y, u, v) => {
        const weave = Math.sin(x * 0.8 + y * 0.8) * 0.14;
        return pick(SILK, 0.58 - u * 0.32 - v * 0.38 + weave, x, y, 0.35);
      });
      // Gold band wrapping the knot waist
      for (let dx = -6; dx <= 6; dx++) {
        put(tx0 + 2.5 + dx, ty0 + 9, dx < 0 ? BRASS[4] : BRASS[2]);
        put(tx0 + 2.5 + dx, ty0 + 10, BRASS[1]);
      }
    }, K_RED, 2);

    // Long ash-wood shaft with flowing wood grain, brass rings, & steel butt-cap
    layer(() => {
      for (let y = 36; y <= 152; y++) {
        for (let x = 14; x <= 122; x++) {
          const dx = x - ox, dy = y - oy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          if (s < 0 || s > 113) continue;
          const hw = s < 13 ? 5.8 - (13 - s) * 0.16 : 5.0;
          if (Math.abs(w) > hw) continue;
          const u = w / hw;
          if (s < 13.5) {
            // Chamfered steel butt-cap ferrule
            if (s < 3.0 && Math.abs(w) > hw * 0.65) continue;
            const l = 0.62 - u * 0.44 + (Math.abs(s - 12.2) < 1.0 ? 0.15 : 0);
            put(x, y, pick(STEEL, l, x, y, 0.32));
          } else if (s < 17.5 || (s > 96.5 && s < 101.0) || (s > 58 && s < 61)) {
            // Engraved brass binding collars
            const groove = Math.abs(w) < 0.7 && s > 15 && s < 16.5;
            put(x, y, groove ? BRASS[0] : pick(BRASS, 0.64 - u * 0.44, x, y, 0.3));
          } else {
            // Authentic flowing wood-grain fibers & subtle knot
            const grain = noise(s * 0.08 + w * 0.32, w * 0.65);
            const fiber = Math.sin(s * 0.18 + w * 1.45 + grain * 4.2) * 0.14;
            const knot = Math.exp(-((s - 40) ** 2 / 18 + (w - 0.8) ** 2 / 4)) * 0.25;
            const lit = 0.56 - u * 0.42 + fiber - knot;
            put(x, y, pick(WOOD, lit, x, y, 0.42));
          }
        }
      }
    }, K_OUT, 2);

    // Forged steel socket with swept bronze-inlaid cross-lugs & broad leaf spearhead
    const sheenPos = 100 + ((t % 36) / 36) * 76;
    layer(() => {
      for (let y = 10; y <= 92; y++) {
        for (let x = 72; x <= 152; x++) {
          const dx = x - ox, dy = y - oy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          if (s < 101 || s > 168.5) continue;

          let hw = 0;
          if (s < 112.5) {
            if (s > 105 && s < 110.5) {
              hw = 18.2 - Math.abs(s - 107.8) * 5.2;
            } else {
              hw = 6.9 + (s < 105 ? (105 - s) * 0.12 : 0);
            }
          } else {
            const p = (s - 112.5) / (168.5 - 112.5);
            hw = 14.0 * Math.pow(Math.sin(Math.min(1, p * 0.88 + 0.12) * Math.PI), 0.72);
            if (p > 0.45) hw *= (1 - (p - 0.45) * 0.34);
          }
          if (Math.abs(w) > hw) continue;

          // Gold collar trim across lugs
          if (s >= 104.8 && s <= 110.6 && Math.abs(w) < 8.8) {
            const u = w / 8.8;
            put(x, y, pick(BRASS, 0.68 - u * 0.45, x, y, 0.3));
            continue;
          }
          // Twin forged steel rivets on socket
          if (Math.hypot(s - 103.0, w) < 1.9 || Math.hypot(s - 111.5, w) < 1.6) {
            put(x, y, w < 0 ? BRASS[4] : BRASS[1]);
            continue;
          }
          // Sliding gleaming sheen across forged leaf blade
          if (s > 111.8 && Math.abs(s - sheenPos + w * 0.48) < 4.5) {
            put(x, y, Math.abs(s - sheenPos + w * 0.48) < 2.2 ? STEEL[7] : STEEL[6]);
            continue;
          }

          const brushed = (hash(Math.round(s * 0.4), Math.round(w)) - 0.5) * 0.06;
          if (s < 112.5) {
            put(x, y, pick(STEEL, 0.58 - (w / (hw || 1)) * 0.46 + brushed, x, y, 0.34));
          } else {
            // Crisp central diamond spear ridge
            if (Math.abs(w) < 1.5) {
              put(x, y, w < 0 ? STEEL[7] : STEEL[1]);
            } else if (w < 0) {
              const e = Math.abs(w) / hw;
              put(x, y, e > 0.80 ? STEEL[7] : e > 0.56 ? STEEL[6] : pick(STEEL, 0.72 + brushed, x, y, 0.34));
            } else {
              const e = w / hw;
              put(x, y, e > 0.82 ? STEEL[0] : e > 0.56 ? STEEL[2] : pick(STEEL, 0.42 + brushed, x, y, 0.34));
            }
          }
        }
      }
    }, K_OUT, 2);

    // Crisp glints on razor spear tip and mid-blade
    const sp = t % 24;
    const sr = sp < 3 ? 2 : sp < 6 ? 7 : sp < 9 ? 4 : sp < 11 ? 2 : 0;
    if (sr > 0) glintStar(140, 24, sr, STEEL[7], STEEL[4]);
    const sp2 = (t + 12) % 24;
    if (sp2 < 6) glintStar(116, 52, sp2 < 3 ? 2 : 4, STEEL[7], STEEL[5]);
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return equip_iron_spear_hi;
},
function(){
const equip_crystal_wand_hi = (() => {
  // 水晶のワンド 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#1e1433");
  const WOOD = [col("#211536"), col("#362354"), col("#4d3473"), col("#6c4f99"), col("#8f71bd")];
  const SILV = [col("#3b4466"), col("#5a6894"), col("#7d8dbd"), col("#a7b5de"), col("#d2dcf7"), col("#ffffff")];
  const RAIN = [
    col("#ff70b3"), col("#ffaa66"), col("#ffeb75"),
    col("#70f5b5"), col("#59d6ff"), col("#9498ff"), col("#db85ff")
  ];
  const RAIN_D = [
    col("#a82c69"), col("#ba5820"), col("#b88e1c"),
    col("#269966"), col("#1c70ad"), col("#4543a1"), col("#7a33a6")
  ];
  const CORE = col("#fff7ff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.38) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function glintStar(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) { put(x, y, c1); return; }
    put(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? c2 : c1;
      put(x + k, y, c); put(x - k, y, c);
      put(x, y + k, c); put(x, y - k, c);
    }
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const ox = 27, oy = 137;
    const inv = 1 / Math.SQRT2;
    const ux = inv, uy = -inv;
    const vx = inv, vy = inv;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);

    // Dark-amethyst wood shaft with back silver spiral ribbon
    layer(() => {
      for (let s = 4; s <= 116; s += 0.5) {
        const p = s / 116;
        const hw = 6.2 - p * 1.2 + (s < 16 ? 2.2 * (1 - s / 16) : 0);
        const cx = ox + ux * s, cy = oy + uy * s;
        for (let w = -hw; w <= hw; w += 0.5) {
          const xx = Math.round(cx + vx * w), yy = Math.round(cy + vy * w);
          const sp = s * 0.26;
          if (Math.cos(sp) < -0.25 && Math.abs(w - Math.sin(sp) * (hw + 1.0)) < 2.2) {
            put(xx, yy, pick(SILV, 0.36 - (w / hw) * 0.25, xx, yy, 0.32));
          } else {
            const grain = (hash(Math.round(s * 0.25), Math.round(w * 1.3)) - 0.5) * 0.08;
            put(xx, yy, pick(WOOD, 0.58 - (w / hw) * 0.44 + grain, xx, yy, 0.38));
          }
        }
      }
      // Sculpted silver butt finial with opal bead
      disc(ox + ux * 5, oy + uy * 5, 9.2, 9.2, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.38) return pulse > 0.5 ? RAIN[4] : RAIN[5];
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        return pick(SILV, 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.58 * v + 0.68 * z), x, y, 0.35);
      });
      put(ox + ux * 5 - 1, oy + uy * 5 - 1, CORE);

      // Front silver spiral filigree coils crossing in front of shaft
      for (let s = 14; s <= 105; s += 0.45) {
        const ph = s * 0.26;
        if (Math.cos(ph) >= -0.2) {
          const w = Math.sin(ph) * 6.5;
          const cx = ox + ux * s + vx * w;
          const cy = oy + uy * s + vy * w;
          disc(cx, cy, 2.0, 2.0, (x, y, u, v) => pick(SILV, 0.72 - u * 0.3 - v * 0.35, x, y, 0.3));
        }
      }
      // Ornate flared silver lotus collar below crystal cradle
      for (let s = 107; s <= 114; s += 0.5) {
        const hw = 13.0 - (114 - s) * 0.65;
        for (let w = -hw; w <= hw; w += 0.5) {
          const cx = ox + ux * s + vx * w, cy = oy + uy * s + vy * w;
          const u = w / hw;
          put(cx, cy, pick(SILV, 0.68 - u * 0.42 + (s === 113 ? 0.14 : 0), cx, cy, 0.3));
        }
      }
    }, K_OUT, 2);

    // Back silver cradle claws arching behind crystal orb
    const orbX = ox + ux * 131;
    const orbY = oy + uy * 131;
    layer(() => {
      for (const sgn of [-1, 1]) {
        for (let k = 0; k <= 26; k++) {
          const p = k / 26;
          const s = 110 + p * 28;
          const w = sgn * (6.2 + Math.sin(p * Math.PI * 0.74) * 26.8);
          const cx = ox + ux * s + vx * w;
          const cy = oy + uy * s + vy * w;
          const r = 4.6 - p * 1.4;
          disc(cx, cy, r, r, (x, y, u, v) => pick(SILV, (sgn < 0 ? 0.76 : 0.46) - u * 0.25 - v * 0.25, x, y, 0.32));
        }
      }
    }, K_OUT, 2);

    // Transparent prismatic rainbow crystal orb with internal facets & pulsing core
    const orbR = 26.5;
    layer(() => {
      disc(orbX, orbY, orbR, orbR, (x, y, u, v) => {
        const d2 = u * u + v * v;
        const d = Math.sqrt(d2);
        const ang = Math.atan2(v, u) + a;
        const swirl = ((ang / (Math.PI * 2)) + d * 0.55 + 4) % 1;
        const idx = Math.floor(swirl * 7) % 7;
        const nx = (swirl * 7) - Math.floor(swirl * 7);

        // Luminous beating white-pastel heart
        if (d < 0.32 + pulse * 0.08) return d < 0.17 ? SILV[5] : CORE;
        // Faceted inner star-cut rays
        const spoke = Math.abs(Math.sin(ang * 4)) < 0.08 && d < 0.80 && d > 0.35;
        if (spoke) return SILV[5];
        // Thick glass outer rim reflection
        if (d > 0.82) return u + v < -0.1 ? SILV[4] : RAIN_D[idx];
        // Swirling prismatic pastel rainbow bands with smooth Bayer blend
        if (d < 0.62) {
          return nx > 0.78 && bayer(x, y) > 0.5 ? RAIN[(idx + 1) % 7] : RAIN[idx];
        }
        return (u + v < 0.15) ? RAIN[(idx + 1) % 7] : RAIN_D[idx];
      });
      // Glossy curved glass meniscus specular reflection upper-left
      disc(orbX - 10, orbY - 10, 7.6, 4.4, (x, y, u, v) => (u * u + v * v < 0.58 ? SILV[5] : SILV[4]));
      disc(orbX - 16.5, orbY - 2.5, 2.5, 3.8, SILV[5]);
      // Subtle lower-right caustic bounce highlight
      disc(orbX + 12.5, orbY + 12.0, 4.2, 2.4, (x, y, u, v) => (u * u + v * v < 0.45 ? SILV[5] : CORE));
    }, K_OUT, 2);

    // Front delicate silver claw tips clutching sides of orb + collar pearl
    layer(() => {
      for (const sgn of [-1, 1]) {
        for (let k = 0; k <= 16; k++) {
          const p = k / 16;
          const s = 109 + p * 19.5;
          const w = sgn * (4.8 + Math.sin(p * Math.PI * 0.65) * 23.0);
          const cx = ox + ux * s + vx * w;
          const cy = oy + uy * s + vy * w;
          disc(cx, cy, 2.8 - p * 0.8, 2.8 - p * 0.8, (x, y, u, v) => pick(SILV, sgn < 0 ? 0.84 - v * 0.2 : 0.44 - v * 0.2, x, y, 0.28));
        }
      }
      disc(ox + ux * 110, oy + uy * 110, 3.6, 3.6, (x, y, u, v) => (u < 0 && v < 0 ? SILV[5] : CORE));
    }, K_OUT, 2);

    // Orbiting iridescent rainbow star-motes around crystal orb
    for (let i = 0; i < 4; i++) {
      const ang = a + i * (Math.PI / 2);
      const mr = 35.0 + Math.sin(a * 2 + i) * 3.4;
      const mx = orbX + Math.cos(ang) * mr;
      const my = orbY + Math.sin(ang) * (mr * 0.88);
      if (mx < 10 || mx > DIM - 11 || my < 10 || my > DIM - 11) continue;
      const rCol = RAIN[(i * 2 + Math.floor(t / 6)) % 7];
      const tw = (t + i * 12) % 24;
      if (tw < 8) glintStar(mx, my, tw < 4 ? 5 : 3, SILV[5], rCol);
      else {
        disc(mx, my, 1.8, 1.8, rCol);
        put(mx, my, SILV[5]);
      }
    }
    const st = (t + 6) % 24;
    if (st < 6) glintStar(59, 98, st < 3 ? 2 : 5, SILV[5], SILV[4]);
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return equip_crystal_wand_hi;
},
function(){
const equip_tower_shield_iron_hi = (() => {
  // 鋼の大盾 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#191424");
  const STEEL = [
    col("#242c40"), col("#35415c"), col("#4a597a"), col("#637599"),
    col("#8196ba"), col("#a7bad9"), col("#cedcf0"), col("#f5f9ff")
  ];
  const BLUE = [col("#14223d"), col("#1f335c"), col("#2b487d"), col("#395fa1"), col("#4d79c2")];
  const GOLD = [col("#523012"), col("#85521b"), col("#bd7e24"), col("#e6ab30"), col("#ffdb69"), col("#fff6c2")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.36) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function halfWidthAt(y) {
    if (y < 19 || y > 142) return -1;
    if (y <= 27) return 42.0 + Math.sin(((y - 19) / 8) * (Math.PI * 0.5)) * 7.4;
    if (y <= 82) return 49.4 - (y - 27) * 0.08;
    const p = (y - 82) / 60;
    return 45.0 * Math.sqrt(Math.max(0, 1 - p * p * 0.96)) * (1 - p * 0.13);
  }
  function drawRivet(x, y, lit) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 10.5) continue;
        if (d2 > 6.5) put(x + dx, y + dy, K_OUT);
        else if (lit && dx < 1 && dy < 1) put(x + dx, y + dy, GOLD[5]);
        else put(x + dx, y + dy, dx + dy < -1 ? GOLD[4] : dx + dy > 2 ? GOLD[0] : GOLD[2]);
      }
    }
  }

  function renderFrame(t) {
    const cx = 79;
    const sheenPos = -24 + ((t % 42) / 42) * 212;

    // Thick forged 3D steel side & bottom rim
    layer(() => {
      for (let y = 21; y <= 145; y++) {
        const hw = halfWidthAt(y - 2);
        if (hw < 0) continue;
        const x1 = Math.round(cx + hw + 8.5);
        for (let x = Math.round(cx - hw + 5); x <= x1; x++) {
          const edgeV = (y > 95) ? 0.14 : 0.30;
          put(x, y, pick(STEEL, edgeV - (x - cx) * 0.002, x, y, 0.3));
        }
      }
    }, K_OUT, 2);

    // Main front forged steel plate face
    layer(() => {
      for (let y = 19; y <= 142; y++) {
        const hw = halfWidthAt(y);
        if (hw < 0) continue;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const dx = x - cx;
          const borderDist = Math.min(hw - Math.abs(dx), y - 19, 142 - y);
          const isRim = borderDist < 11.4 || (y > 112 && hw - Math.abs(dx) < 14.5);
          const isGroove = Math.abs(borderDist - 12.2) < 1.5;
          const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);
          const brushed = (hash(Math.round(x * 0.3), y) - 0.5) * 0.06;

          let c;
          if (isRim) {
            if (dx < -hw + 5.2 || y < 24.5) c = STEEL[6];
            else if (dx > hw - 5.5 || y > 132) c = STEEL[0];
            else c = pick(STEEL, 0.56 - (dx / hw) * 0.24 + brushed, x, y, 0.32);
            // Inner gold pinstripe hugging steel border
            if (Math.abs(borderDist - 10.6) < 0.9) c = dx < 0 ? GOLD[3] : GOLD[1];
          } else if (isGroove) {
            c = K_OUT;
          } else {
            const crossV = Math.abs(dx) < 8.4;
            const crossH = Math.abs(y - 70) < 8.4;
            if (crossV || crossH) {
              const ridge = crossV ? dx : (y - 70);
              if (Math.abs(ridge) > 6.8) c = STEEL[0];
              else if (Math.abs(ridge + 2) < 1.3) c = STEEL[7];
              else c = pick(STEEL, 0.54 - ridge * 0.04 + brushed, x, y, 0.32);
            } else {
              // Deep heraldic royal-steel enameled quarters with subtle damask grain
              const damask = ((Math.floor(x / 6) + Math.floor(y / 6)) & 1) ? 0.035 : -0.02;
              const l = 0.60 - dx * 0.009 - (y - 26) * 0.004 + damask + brushed;
              c = pick(BLUE, l, x, y, 0.38);
            }
          }

          // Authentic minor battle nicks & scratches
          if ((x === 53 && y === 47) || (x === 54 && y === 48) || (x === 55 && y === 49) ||
              (x === 103 && y === 93) || (x === 104 && y === 92) || (x === 105 && y === 91)) {
            c = STEEL[0];
          }
          if ((x === 53 && y === 46) || (x === 54 && y === 47) || (x === 103 && y === 92)) c = STEEL[6];

          // Sweeping diagonal sharp metallic sheen across whole shield
          if (!isGroove && sheen < 10.2) {
            if (sheen < 4.0) c = STEEL[7];
            else if (isRim || Math.abs(dx) < 8.4 || Math.abs(y - 70) < 8.4) c = STEEL[7];
            else c = STEEL[6];
          }
          put(x, y, c);
        }
      }

      // Top center crest peak crown
      for (let dy = -3; dy <= 0; dy++) {
        for (let dx = -6 + dy; dx <= 6 - dy; dx++) {
          put(cx + dx, 19 + dy, dx < 0 ? STEEL[7] : STEEL[4]);
        }
      }

      // Ornate central raised diamond gilded shield boss
      for (let dy = -16; dy <= 16; dy++) {
        for (let dx = -16; dx <= 16; dx++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d > 16.2) continue;
          const sheen = Math.abs(((cx + dx) * 0.72 + (70 + dy) * 0.68) - sheenPos);
          let c;
          if (d > 13.0) c = GOLD[0];
          else if (d > 9.0) c = pick(GOLD, 0.58 - (dx + dy) * 0.032, cx + dx, 70 + dy, 0.3);
          else {
            const lit = 0.62 - (dx + dy) * 0.048;
            c = pick(STEEL, lit, cx + dx, 70 + dy, 0.28);
            if (dx < -1 && dy < -1 && d < 6) c = STEEL[7];
          }
          if (sheen < 7.5 && d <= 12.2) c = STEEL[7];
          put(cx + dx, 70 + dy, c);
        }
      }
      put(cx - 2, 68, STEEL[7]);
      put(cx, 70, GOLD[4]);

      // 16 hammered gold border rivets catching the sweeping light
      const rivets = [
        [43, 25], [60, 24], [79, 24], [98, 24], [115, 25],
        [36, 42], [122, 42],
        [36, 62], [122, 62],
        [38, 82], [120, 82],
        [43, 101], [115, 101],
        [54, 118], [104, 118],
        [79, 134]
      ];
      for (let i = 0; i < rivets.length; i++) {
        const [rx, ry] = rivets[i];
        const lit = Math.abs((rx * 0.72 + ry * 0.68) - sheenPos) < 12;
        drawRivet(rx, ry, lit);
      }
    }, K_OUT, 2);
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return equip_tower_shield_iron_hi;
},
function(){
const equip_curved_scimitar_hi = (() => {
  // 砂漠の曲刀 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#241624");
  const STEEL = [
    col("#2d364d"), col("#435170"), col("#5e7094"), col("#7f94ba"),
    col("#a6bcdb"), col("#ceddf2"), col("#e6effa"), col("#ffffff")
  ];
  const GOLD = [col("#572e0e"), col("#8c4f17"), col("#c27f21"), col("#e6ae2c"), col("#ffd859"), col("#fff7c2")];
  const TURQ = [col("#13424a"), col("#217378"), col("#38a8a3"), col("#6ed9cc"), col("#c4fff5")];
  const CORD = [col("#4d1421"), col("#782130"), col("#a33542"), col("#c9535b")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.35) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function glintStar(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    put(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? c2 : c1;
      put(x + k, y, c); put(x - k, y, c);
      put(x, y + k, c); put(x, y - k, c);
    }
  }

  // Sweeping quadratic Bezier spine for crescent scimitar
  function spinePt(p) {
    const q = 1 - p;
    return [
      q * q * 58 + 2 * q * p * 130 + p * p * 105,
      q * q * 99 + 2 * q * p * 84 + p * p * 22
    ];
  }
  function spineTan(p) {
    const q = 1 - p;
    const dx = 2 * q * (130 - 58) + 2 * p * (105 - 130);
    const dy = 2 * q * (84 - 99) + 2 * p * (22 - 84);
    const L = Math.hypot(dx, dy) || 1;
    return [dx / L, dy / L];
  }

  function renderFrame(t) {
    const sheenP = -0.15 + ((t % 38) / 38) * 1.35;

    // Sweeping Damascus-patterned crescent silver blade
    layer(() => {
      for (let i = 0; i <= 360; i++) {
        const p = i / 360;
        const [bx, by] = spinePt(p);
        const [tx, ty] = spineTan(p);
        const nx = -ty, ny = tx;
        const belly = 6.2 + Math.sin(p * Math.PI * 0.85) * 16.5;
        const tipT = p > 0.78 ? (1 - (p - 0.78) / 0.22) : 1.0;
        const wOut = belly * (p > 0.78 ? Math.pow(tipT, 1.15) : 1.0);
        const wIn = -5.4 * (1 - p * 0.55) * tipT;

        for (let w = wIn; w <= wOut; w += 0.45) {
          const xx = Math.round(bx + nx * w);
          const yy = Math.round(by + ny * w);
          if (Math.abs(p - sheenP) < 0.055) {
            put(xx, yy, Math.abs(p - sheenP) < 0.024 ? STEEL[7] : STEEL[6]);
            continue;
          }
          // Deeply curved fuller groove along blade spine
          if (w > -1.7 && w < 1.6 && p > 0.08 && p < 0.67) {
            put(xx, yy, w < 0 ? STEEL[0] : STEEL[1]);
            continue;
          }
          // Forged Damascus steel ripple micro-texture
          const dam = Math.sin(p * 38 + Math.sin(w * 0.55) * 1.8) * 0.07;
          let c;
          if (w > wOut - 3.2) c = STEEL[7];
          else if (w > wOut - 6.8) c = pick(STEEL, 0.78 + dam, xx, yy, 0.3);
          else if (w > 2.6) c = pick(STEEL, 0.62 + dam, xx, yy, 0.35);
          else if (w > -1.6) c = pick(STEEL, 0.44 + dam, xx, yy, 0.35);
          else c = STEEL[1];
          if (w < wIn + 2.0) c = STEEL[0];
          put(xx, yy, c);
        }
      }
    }, K_OUT, 2);

    // Ornate curved golden S-guard with scroll quillons & turquoise cabochon
    layer(() => {
      for (let i = 0; i <= 95; i++) {
        const p = i / 95;
        const gx = 38 + p * 42 + Math.sin(p * Math.PI * 2) * 3.4;
        const gy = 79 + p * 42;
        const r = (i > 34 && i < 61) ? 7.0 : 5.2;
        disc(gx, gy, r, r, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return pick(GOLD, 0.24 + 0.78 * Math.max(0, -0.4 * u - 0.5 * v + 0.7 * z), x, y, 0.32);
        });
      }
      // Upper and lower curled leaf quillons
      disc(35, 76, 5.4, 5.2, (x, y, u, v) => pick(GOLD, 0.72 - u * 0.25 - v * 0.35, x, y, 0.3));
      disc(81, 123, 5.8, 4.9, (x, y, u, v) => pick(GOLD, 0.46 - u * 0.25 - v * 0.35, x, y, 0.3));
      // Turquoise centerpiece cabochon gem
      disc(59, 100, 6.0, 6.0, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.85) return TURQ[0];
        if (u < -0.18 && v < -0.2 && d < 0.58) return TURQ[4];
        return pick(TURQ, 0.62 - u * 0.3 - v * 0.35, x, y, 0.3);
      });
    }, K_OUT, 2);

    // Crimson silk corded grip with braided brass wire rings
    layer(() => {
      for (let i = 0; i <= 54; i++) {
        const p = i / 54;
        const hx = 56 - p * 25;
        const hy = 104 + p * 25;
        const isRing = (i % 13 === 0 || i === 53);
        disc(hx, hy, 6.0, 6.0, (x, y, u, v) => {
          if (isRing) return pick(GOLD, 0.65 - (u + v) * 0.38, x, y, 0.3);
          const cord = Math.sin(i * 1.4) * 0.1;
          return pick(CORD, 0.55 - (u + v) * 0.42 + cord, x, y, 0.34);
        });
      }
    }, K_OUT, 2);

    // Upturned golden falcon-beak crescent pommel with turquoise eye
    layer(() => {
      disc(29, 132, 8.8, 8.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(GOLD, 0.22 + 0.8 * Math.max(0, -0.45 * u - 0.5 * v + 0.7 * z), x, y, 0.34);
      });
      disc(22, 125, 5.4, 5.0, (x, y, u, v) => pick(GOLD, 0.72 - u * 0.25 - v * 0.35, x, y, 0.3));
      disc(29, 132, 2.2, 2.2, TURQ[3]);
    }, K_OUT, 2);

    // Timed sparkles on tip, turquoise gem, and curved belly edge
    if (sheenP > 0.86 && sheenP < 1.15) {
      glintStar(105, 22, sheenP < 1.02 ? 7 : 4, STEEL[7], STEEL[5]);
    }
    const jt = (t + 16) % 32;
    if (jt < 6) glintStar(56, 97, jt < 3 ? 2 : 5, STEEL[7], TURQ[3]);
    const mt = (t + 26) % 36;
    if (mt < 6) glintStar(129, 73, mt < 3 ? 5 : 3, STEEL[7], STEEL[4]);
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return equip_curved_scimitar_hi;
},
function(){
const equip_magic_book_thunder_hi = (() => {
  // 雷の魔導書 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#131024");
  const NAVY = [
    col("#14193b"), col("#1c2452"), col("#26326e"), col("#33448f"),
    col("#445ab0"), col("#5a73cc"), col("#7590e3")
  ];
  const PAGE = [col("#ab9068"), col("#cfb486"), col("#ebd4a4"), col("#fff0c7"), col("#fffef0")];
  const GOLD = [col("#5c350d"), col("#945a16"), col("#c98620"), col("#f0b82e"), col("#ffe25e"), col("#fffad1")];
  const BOLT = [col("#175da6"), col("#2690db"), col("#5ccfff"), col("#c4f6ff"), col("#ffffff")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.38) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function poly(pts, fn) {
    let lo = DIM, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const x0 = pts[i][0], y0 = pts[i][1] - 0.01, x1 = pts[j][0], y1 = pts[j][1] - 0.01;
        if ((y0 > y) !== (y1 > y)) xs.push(x0 + (x1 - x0) * (y - y0) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) put(x, y, c);
      else {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= (w > 2 ? 2 : 1)) put(x + dx, y + dy, c);
        }
      }
    }
  }
  function drawArc(pts, cCore, cHalo) {
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      seg(x0, y0, x1, y1, BOLT[0], 3);
    }
    for (let i = 1; i < pts.length; i++) {
      seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], cHalo, 2);
    }
    for (let i = 1; i < pts.length; i++) {
      seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], cCore, 1);
    }
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(a) * 4.4);
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const flutter = Math.round(Math.sin(a * 3) * 2.6);

    // Back leather cover peeking right & bottom
    layer(() => {
      poly([
        [51, 34 + bob], [125, 24 + bob],
        [140, 104 + bob], [68, 135 + bob]
      ], (x, y) => pick(NAVY, x > 120 ? 0.3 : 0.14, x, y, 0.35));
      // Back corner brass bracket
      poly([
        [112, 25 + bob], [127, 24 + bob], [130, 36 + bob], [115, 36 + bob]
      ], (x, y) => pick(GOLD, 0.35, x, y, 0.3));
    }, K_OUT, 2);

    // Stacked fanning parchment pages & gently fluttering glowing top page
    layer(() => {
      poly([
        [48, 34 + bob], [120, 26 + bob],
        [133, 101 + bob], [62, 125 + bob]
      ], (x, y) => {
        const stripe = ((x + y) % 5 === 0);
        if (y < 38 + bob || x > 125) return pulse > 0.45 ? PAGE[4] : PAGE[3];
        return stripe ? PAGE[0] : (x + y) % 5 === 1 ? PAGE[1] : PAGE[2];
      });
      // Luminous fluttering top parchment page peeking upward
      poly([
        [50, 34 + bob], [115, 26 + bob - flutter],
        [125, 38 + bob], [58, 46 + bob]
      ], (x, y) => pick(PAGE, x > 92 ? 0.92 : 0.72, x, y, 0.32));
      // Crisp fanned edge page lines
      for (let k = 0; k < 6; k++) {
        seg(58 + k * 12, 118 - k * 3.6 + bob, 119 + k * 1.8, 101 - k * 1.1 + bob, k % 2 ? PAGE[0] : PAGE[3], 1);
      }
      // Swaying silk golden bookmark ribbon below pages
      poly([
        [96, 117 + bob], [106, 115 + bob],
        [110 + flutter, 138 + bob], [101 + flutter, 132 + bob], [94 + flutter, 140 + bob]
      ], (x, y) => pick(GOLD, 0.56 - (x - 100) * 0.04, x, y, 0.32));
      seg(98, 119 + bob, 101 + flutter, 130 + bob, GOLD[5], 1);
    }, K_OUT, 2);

    // Thick rounded navy leather spine with raised gold cord ribs
    layer(() => {
      poly([
        [25, 51 + bob], [46, 34 + bob],
        [68, 132 + bob], [41, 136 + bob]
      ], (x, y) => {
        const u = (x - 25) / 36;
        const grain = (hash(x, y) - 0.5) * 0.08;
        return pick(NAVY, (u < 0.3 ? 0.25 : u < 0.65 ? 0.56 : 0.32) + grain, x, y, 0.4);
      });
      for (const ry of [58, 82, 106]) {
        seg(27, ry + bob, 49, ry - 7 + bob, GOLD[4], 2);
        seg(27, ry + 3 + bob, 49, ry - 4 + bob, GOLD[0], 2);
        seg(34, ry + bob, 41, ry - 2 + bob, GOLD[5], 1);
      }
    }, K_OUT, 2);

    // Front pebbled navy leather cover tilted in 3/4 view
    layer(() => {
      poly([
        [41, 34 + bob], [113, 27 + bob],
        [126, 99 + bob], [58, 126 + bob]
      ], (x, y) => {
        const diag = (x - 41) * 0.5 + (y - 34 - bob) * 0.55;
        const leather = (hash(x, y) - 0.5) * 0.09;
        let lit = 0.84 - diag * 0.0082 + leather;
        if (x < 48 || y < 39 + bob) lit += 0.16;
        if (x === 46 && y > 43 + bob && y < 116 + bob) return NAVY[6];
        return pick(NAVY, lit, x, y, 0.44);
      });

      // Embossed double gold filigree border frame
      const brd = [[50, 44 + bob], [105, 37 + bob], [116, 94 + bob], [63, 114 + bob]];
      for (let i = 0; i < 4; i++) {
        const [x0, y0] = brd[i], [x1, y1] = brd[(i + 1) % 4];
        seg(x0, y0, x1, y1, i < 2 ? GOLD[3] : GOLD[1], 2);
      }

      // Ornate gold corner clasps with tiny rivets
      const corners = [
        [[41, 34 + bob], [58, 32 + bob], [51, 48 + bob], [43, 50 + bob], 0.72],
        [[98, 28 + bob], [113, 27 + bob], [116, 43 + bob], [103, 41 + bob], 0.65],
        [[53, 110 + bob], [68, 108 + bob], [71, 122 + bob], [58, 126 + bob], 0.48],
        [[108, 86 + bob], [123, 84 + bob], [126, 99 + bob], [111, 103 + bob], 0.36]
      ];
      for (const [p0, p1, p2, p3, lit] of corners) {
        poly([p0, p1, p2, p3], (x, y) => pick(GOLD, lit - (y - p0[1]) * 0.015, x, y, 0.3));
        const rx = Math.round((p0[0] + p2[0]) * 0.5), ry = Math.round((p0[1] + p2[1]) * 0.5);
        put(rx, ry, GOLD[5]);
        put(rx + 1, ry + 1, GOLD[0]);
      }

      // Central circular arcane rune medallion behind lightning bolt
      const mx = 84, my = 75 + bob;
      for (let dy = -22; dy <= 22; dy++) {
        for (let dx = -22; dx <= 22; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 22 && d >= 16.5) {
            put(mx + dx, my + dy, pick(GOLD, 0.58 - (dx + dy) * 0.025, mx + dx, my + dy, 0.3));
          } else if (d < 16.5) {
            if (Math.abs(d - 13.5) < 0.9 && (Math.abs(dx) % 5 < 2 || Math.abs(dy) % 5 < 2)) {
              put(mx + dx, my + dy, pulse > 0.5 ? BOLT[3] : GOLD[3]);
            } else {
              put(mx + dx, my + dy, pulse > 0.55 && d < 9 ? BOLT[0] : NAVY[0]);
            }
          }
        }
      }

      // Bold golden-white lightning bolt crest pulsing brightly
      poly([
        [87, 48 + bob], [99, 48 + bob], [84, 72 + bob],
        [99, 72 + bob], [74, 104 + bob], [82, 80 + bob], [70, 80 + bob]
      ], (x, y) => {
        if (x < 79 || y < 55 + bob) return GOLD[5];
        return pulse > 0.65 ? GOLD[5] : pulse > 0.3 ? GOLD[4] : GOLD[3];
      });
      seg(90, 52 + bob, 80, 72 + bob, BOLT[4], 1);
      seg(92, 76 + bob, 79, 98 + bob, pulse > 0.5 ? BOLT[3] : GOLD[5], 1);

      // Ornate gold side clasp latch
      poly([
        [118, 63 + bob], [129, 60 + bob], [131, 72 + bob], [120, 75 + bob]
      ], (x, y) => pick(GOLD, y < 67 + bob ? 0.72 : 0.32, x, y, 0.3));
      put(124, 67 + bob, BOLT[3]);
    }, K_OUT, 2);

    // Crackling cyan-white electric sparks jumping around grimoire corners
    const phase = Math.floor(t / 4) % 12;
    const zaps = [
      [[[126, 38 + bob], [135, 31 + bob], [132, 22 + bob], [144, 17 + bob]], 0],
      [[[131, 74 + bob], [141, 79 + bob], [138, 90 + bob], [147, 94 + bob]], 3],
      [[[34, 36 + bob], [24, 29 + bob], [27, 19 + bob], [17, 14 + bob]], 6],
      [[[48, 125 + bob], [36, 132 + bob], [31, 143 + bob]], 9]
    ];
    for (let i = 0; i < zaps.length; i++) {
      const [pts, off] = zaps[i];
      const dt = (phase - off + 12) % 12;
      if (dt < 3) drawArc(pts, dt === 0 ? BOLT[4] : GOLD[4], BOLT[2]);
    }
    const motes = [
      [136, 53 + bob, 1], [19, 75 + bob, 5], [106, 126 + bob, 8], [77, 19 + bob, 10]
    ];
    for (const [mx, my, off] of motes) {
      const dt = (phase - off + 12) % 12;
      if (dt < 4) {
        put(mx + 2, my, NAVY[1]); put(mx - 2, my, NAVY[1]);
        put(mx, my + 2, NAVY[1]); put(mx, my - 2, NAVY[1]);
        put(mx + 1, my, BOLT[2]); put(mx - 1, my, BOLT[2]);
        put(mx, my + 1, BOLT[2]); put(mx, my - 1, BOLT[2]);
        put(mx, my, dt < 2 ? BOLT[4] : BOLT[3]);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return equip_magic_book_thunder_hi;
}
]);
