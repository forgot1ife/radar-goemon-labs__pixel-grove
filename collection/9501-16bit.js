window.pixelBatch("9501-16bit",[
function(){
const ui_mic_voice_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const rgbCache = {};
  let g = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const K = 0xff2c161b;
  const hex = (s) => {
    let v = rgbCache[s];
    if (v !== undefined) return v;
    const n = parseInt(s.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (rgbCache[s] = v);
  };

  const BLUE = ["#1c3570", "#2958b3", "#4084e6", "#74beff", "#ccecff"].map(hex);
  const PULSE = ["#2762c7", "#3d95f5", "#6fd0ff", "#b5f0ff", "#ffffff"].map(hex);
  const SILV = ["#3d4e70", "#6980a8", "#9eb6d6", "#d8e7f7", "#ffffff"].map(hex);
  const DARK = ["#1a2440", "#2d3c63", "#475d8c"].map(hex);
  const WAVE1 = hex("#3692eb");
  const WAVE2 = hex("#6ed4ff");
  const WAVE3 = hex("#d6f6ff");
  const WHT = hex("#ffffff");
  const CYAN = hex("#45c3ff");
  const GLOW = hex("#9ef0ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function rrect(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const cx = i < r ? r - i : i >= w - r ? i - (w - r - 1) : 0;
        const cy = j < r ? r - j : j >= h - r ? j - (h - r - 1) : 0;
        if (cx * cx + cy * cy <= r * r + 0.5) {
          const pxX = x + i, pxY = y + j;
          px(pxX, pxY, typeof fn === "function" ? fn(pxX, pxY, i / (w - 1), j / (h - 1)) : fn);
        }
      }
    }
  }
  function cap(ax, ay, bx, by, r, fn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const minX = Math.floor(Math.min(ax, bx) - r - 1), maxX = Math.ceil(Math.max(ax, bx) + r + 1);
    const minY = Math.floor(Math.min(ay, by) - r - 1), maxY = Math.ceil(Math.max(ay, by) + r + 1);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - (ax + t * dx), ey = y - (ay + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          px(x, y, typeof fn === "function" ? fn(x, y, ex / (r || 1), ey / (r || 1), t) : fn);
        }
      }
    }
  }
  function arcThick(cx, cy, r, a0, a1, halfW, fn) {
    const steps = Math.max(12, Math.ceil(Math.abs(a1 - a0) * r * 2.5));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const a = a0 + (a1 - a0) * u;
      const mx = cx + Math.cos(a) * r, my = cy + Math.sin(a) * r;
      ell(mx, my, halfW, halfW, fn(u, a));
    }
  }
  function part(draw, edge = K) {
    g = tmp; x0 = y0 = N; x1 = y1 = 0;
    draw();
    g = main;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function drawWaveArc(cx, cy, radius, halfAngle, side, phase, bright) {
    const baseA = side < 0 ? Math.PI : 0;
    const hw = bright > 0.6 ? 1.5 : 1.25;
    part(() => {
      arcThick(cx, cy, radius, baseA - halfAngle, baseA + halfAngle, hw, (u) => {
        const mid = 1 - Math.abs(u * 2 - 1);
        if (bright > 0.65 && mid > 0.45) return WHT;
        if (mid > 0.3 + phase * 0.1) return bright > 0.35 ? WAVE3 : WAVE2;
        return bright > 0.3 ? WAVE2 : WAVE1;
      });
    }, K);
  }
  function sparkle(cx, cy, r, c1, c2) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c2 : c1;
        px(cx + i, cy, col);
        px(cx, cy + i, col);
      }
      px(cx, cy, WHT);
    }, K);
  }

  const render = (t) => {
    const ph = (t / 36) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const beat = Math.pow(pulse, 1.4);
    const bob = Math.round(Math.sin(ph) * 0.7);
    const cx = 34;

    // Soundwave arcs radiating left & right
    for (let k = 0; k < 2; k++) {
      const waveT = (t / 18 + k * 0.5) % 1;
      const rad = 14 + waveT * 13;
      const hAng = 0.58 + waveT * 0.16;
      const bright = Math.sin(waveT * Math.PI);
      if (bright > 0.18) {
        drawWaveArc(cx, 25 + bob, rad, hAng, -1, waveT, bright);
        drawWaveArc(cx, 25 + bob, rad, hAng, 1, waveT, bright);
      }
    }

    // Extra subtle outer echo pips when peak pulses
    if (beat > 0.7) {
      sparkle(9, 13, 1, GLOW, CYAN);
      sparkle(59, 13, 1, GLOW, CYAN);
    } else if (pulse < 0.25) {
      sparkle(11, 39, 1, WHT, WAVE2);
      sparkle(57, 39, 1, WHT, WAVE2);
    }

    // Base pedestal shadow lip & oval foot
    part(() => {
      ell(cx, 57, 15, 4.2, (x, y, u, v) => {
        if (v > 0.35) return BLUE[0];
        return tone(BLUE, 0.58 - u * 0.38 - v * 0.25);
      });
      ell(cx, 54.5, 13.5, 3.6, (x, y, u, v) => {
        const l = 0.74 - u * 0.42 - v * 0.42;
        if (u < -0.35 && v < -0.15) return BLUE[4];
        return tone(BLUE, l);
      });
      rect(cx - 8, 53, 6, 1, BLUE[4]);
      rect(cx - 6, 52, 4, 1, WHT);
    }, K);

    // Metallic collar ring on base
    part(() => {
      ell(cx, 52, 5.2, 2.2, (x, y, u, v) => tone(SILV, 0.7 - u * 0.45 - v * 0.25));
    }, K);

    // Vertical stem connecting cradle to base
    part(() => {
      rect(cx - 2, 44, 5, 8, (x) => {
        const u = (x - cx) / 2.2;
        return tone(SILV, 0.65 - u * 0.45);
      });
      rect(cx - 1, 45, 1, 6, WHT);
      rect(cx + 2, 45, 1, 6, DARK[0]);
    }, K);

    // U-shaped cradle yoke + side pivot knobs
    part(() => {
      arcThick(cx, 31 + bob, 12.2, 0.08, Math.PI - 0.08, 2.0, (u, a) => {
        const sx = Math.cos(a), sy = Math.sin(a);
        const l = 0.58 - sx * 0.35 - (sy - 0.5) * 0.25;
        return tone(SILV, l);
      });
      // Highlight streak on left side of U-yoke
      arcThick(cx, 31 + bob, 12.6, Math.PI * 0.68, Math.PI * 0.94, 0.6, () => SILV[4]);
      // Side joint mounts
      ell(cx - 12, 28 + bob, 2.8, 3.0, (x, y, u, v) => tone(BLUE, 0.65 - u * 0.4 - v * 0.35));
      ell(cx + 12, 28 + bob, 2.8, 3.0, (x, y, u, v) => tone(BLUE, 0.55 - u * 0.45 - v * 0.35));
      px(cx - 13, 27 + bob, WHT);
      px(cx + 11, 27 + bob, BLUE[4]);
    }, K);

    // Lower collar cap below mic body
    part(() => {
      rrect(cx - 7, 36 + bob, 15, 5, 2, (x, y, u, v) => {
        return tone(DARK, 0.65 - u * 0.5 - v * 0.25);
      });
      rect(cx - 5, 37 + bob, 11, 1, SILV[2]);
    }, K);

    // Main rounded blue microphone capsule
    const ramp = beat > 0.55 ? PULSE : BLUE;
    part(() => {
      rrect(cx - 9, 10 + bob, 19, 28, 9, (x, y, u, v) => {
        const horiz = (u - 0.5) * 2;
        const rim = Math.max(0, 1 - Math.abs(horiz) * 0.72);
        const topGlow = v < 0.52 ? (0.52 - v) * (0.45 + beat * 0.55) : 0;
        const sideLight = -horiz * 0.34;
        const l = 0.34 + rim * 0.28 + sideLight + topGlow - (v > 0.78 ? 0.22 : 0);
        return tone(v < 0.54 ? ramp : BLUE, l);
      });

      // Horizontal silver belt separating grille from solid lower body
      rect(cx - 9, 27 + bob, 19, 3, (x, y) => {
        const u = (x - cx) / 9;
        if (y === 29 + bob) return DARK[0];
        return tone(SILV, 0.68 - u * 0.42);
      });
      rect(cx - 8, 27 + bob, 6, 1, WHT);

      // Slotted horizontal grille bars on upper half
      const grilleYs = [15, 19, 23];
      for (const gy of grilleYs) {
        const y = gy + bob;
        const hw = gy === 15 ? 5 : 6;
        for (let dx = -hw; dx <= hw; dx++) {
          if (dx === -1 || dx === 1) continue;
          const col = dx < 0 ? DARK[1] : DARK[0];
          px(cx + dx, y, col);
          px(cx + dx, y + 1, dx < 1 ? SILV[2] : SILV[1]);
        }
        // Bright center divider sheen
        px(cx, y, beat > 0.5 ? WHT : SILV[3]);
      }

      // Glossy specular strip on upper-left dome
      rect(cx - 6, 14 + bob, 2, 10, SILV[4]);
      rect(cx - 5, 12 + bob, 3, 2, WHT);
      px(cx - 4, 11 + bob, WHT);
      px(cx - 5, 24 + bob, PULSE[3]);

      // Small glowing status LED on lower blue body
      const ledCol = beat > 0.45 ? GLOW : CYAN;
      rect(cx - 1, 32 + bob, 3, 2, DARK[0]);
      px(cx, 32 + bob, beat > 0.6 ? WHT : ledCol);
      px(cx + 1, 32 + bob, ledCol);
      // Lower body sheen
      rect(cx - 6, 31 + bob, 2, 5, BLUE[3]);
      px(cx - 6, 31 + bob, BLUE[4]);
      rect(cx + 6, 31 + bob, 2, 5, BLUE[0]);
    }, K);

    // Subtle upward highlight pulse dot at mic apex
    if (beat > 0.65) {
      part(() => {
        rect(cx - 1, 6 + bob, 3, 1, GLOW);
        px(cx, 5 + bob, WHT);
      }, K);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 36) + 36) % 36);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_mic_voice_16bit;
},
function(){
const ui_eye_preview_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const rgbCache = {};
  let g = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const K = 0xff2b161b;
  const hex = (s) => {
    let v = rgbCache[s];
    if (v !== undefined) return v;
    const n = parseInt(s.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (rgbCache[s] = v);
  };

  const LID = ["#192f66", "#2753ad", "#3e80e0", "#76bfff", "#ccf0ff"].map(hex);
  const SCL = ["#8ca4c9", "#bfd1eb", "#e8f1fc", "#ffffff"].map(hex);
  const IRIS = ["#0f2c66", "#1a58bf", "#2e96f2", "#69d4ff", "#c4f6ff"].map(hex);
  const PUPIL = hex("#121126");
  const WHT = hex("#ffffff");
  const GLOW = hex("#a6f2ff");
  const GOLD = hex("#ffe875");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    g = tmp; x0 = y0 = N; x1 = y1 = 0;
    draw();
    g = main;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function sparkle(cx, cy, r, core, tip) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? tip : core;
        px(cx + i, cy, col);
        px(cx, cy + i, col);
      }
      if (r >= 2) {
        px(cx - 1, cy - 1, core);
        px(cx + 1, cy - 1, core);
        px(cx - 1, cy + 1, core);
        px(cx + 1, cy + 1, core);
      }
      px(cx, cy, WHT);
    }, K);
  }

  // Upper & lower almond eyelid contour helpers
  const eyeHalfW = 24;
  function eyeTopY(u, open) {
    const curve = Math.pow(Math.max(0, 1 - u * u), 0.78);
    return 35 - curve * (2.5 + 15.5 * open);
  }
  function eyeBotY(u, open) {
    const curve = Math.pow(Math.max(0, 1 - u * u), 0.82);
    return 35 + curve * (1.2 + 13.8 * open);
  }

  const render = (t) => {
    // Crisp single blink between frames 16..26
    let open = 1;
    if (t >= 16 && t <= 20) open = [0.72, 0.35, 0.08, 0, 0][t - 16];
    else if (t >= 21 && t <= 25) open = [0.12, 0.45, 0.82, 1.08, 1.03][t - 21];

    const cx = 34, cy = 35;
    const gleamShift = Math.sin((t / 48) * Math.PI * 2);
    const pupX = cx + Math.round(gleamShift * 0.8);
    const pupY = cy;

    // Gentle brow crest above the eye for bold silhouette & vertical balance (keeps bbox >70%)
    const browLift = open > 1.0 ? -1 : open < 0.2 ? 2 : 0;
    part(() => {
      for (let x = 14; x <= 54; x++) {
        const u = (x - cx) / 20;
        const arch = 1 - u * u;
        if (arch < 0) continue;
        const by = Math.round(18 - arch * 5.2 + browLift);
        const h = Math.round(2 + arch * 1.4);
        for (let j = 0; j < h; j++) {
          const l = 0.76 - u * 0.3 - (j / h) * 0.35;
          px(x, by + j, tone(LID, l));
        }
        if (u < 0.35) px(x, by, LID[4]);
      }
    }, K);

    // Subtle sculpted blue lower contour accent under the eye
    part(() => {
      for (let x = 20; x <= 48; x++) {
        const u = (x - cx) / 14;
        const arch = 1 - u * u;
        if (arch < 0) continue;
        const by = Math.round(52 + arch * 2.5 - (open < 0.2 ? 2 : 0));
        px(x, by, LID[1]);
        px(x, by + 1, LID[0]);
        if (Math.abs(u) < 0.55) px(x, by, LID[2]);
      }
    }, K);

    // Main sculpted blue eye frame (outer almond rim + sclera + iris + pupil)
    part(() => {
      const topOuter = (u) => eyeTopY(u, open) - 4.4;
      const botOuter = (u) => eyeBotY(u, open) + 3.8;

      // Outer blue bevel frame
      for (let x = cx - eyeHalfW - 2; x <= cx + eyeHalfW + 2; x++) {
        const u = (x - cx) / (eyeHalfW + 2);
        if (Math.abs(u) > 1) continue;
        const ty = Math.round(topOuter(u));
        const by = Math.round(botOuter(u));
        for (let y = ty; y <= by; y++) {
          const v = (y - ty) / Math.max(1, by - ty);
          const l = 0.72 - u * 0.25 - v * 0.42;
          px(x, y, tone(LID, l));
        }
        if (u < 0.45 && Math.abs(u) < 0.92) px(x, ty + 1, LID[4]);
      }

      // Inner crisp outline separating lid from sclera
      for (let x = cx - eyeHalfW + 1; x <= cx + eyeHalfW - 1; x++) {
        const u = (x - cx) / (eyeHalfW - 1);
        const ty = Math.round(eyeTopY(u, open));
        const by = Math.round(eyeBotY(u, open));
        if (open <= 0.09) {
          // Shut blinking lash line
          px(x, 35, K);
          px(x, 36, LID[0]);
          if (Math.abs(u) < 0.4) px(x, 34, LID[4]);
          continue;
        }
        // Dark crisp inner crease
        px(x, ty - 1, K);
        px(x, by + 1, K);

        // Sclera fill with curved upper eyelid shadow
        for (let y = ty; y <= by; y++) {
          const v = (y - ty) / Math.max(1, by - ty);
          const distEdge = Math.min(v, 1 - v);
          if (v < 0.14 || Math.abs(u) > 0.86) px(x, y, SCL[0]);
          else if (v < 0.28 || Math.abs(u) > 0.74) px(x, y, SCL[1]);
          else if (distEdge < 0.18) px(x, y, SCL[1]);
          else px(x, y, v < 0.75 ? SCL[3] : SCL[2]);
        }
      }

      // Iris and pupil (clipped neatly inside open eyelids)
      if (open > 0.09) {
        const irx = 10.6, iry = 10.6;
        for (let y = Math.floor(pupY - iry); y <= Math.ceil(pupY + iry); y++) {
          for (let x = Math.floor(pupX - irx); x <= Math.ceil(pupX + irx); x++) {
            const iu = (x - cx) / (eyeHalfW - 1);
            if (Math.abs(iu) >= 0.98) continue;
            const ty = Math.round(eyeTopY(iu, open));
            const by = Math.round(eyeBotY(iu, open));
            if (y < ty || y > by) continue;
            const dx = (x - pupX) / irx, dy = (y - pupY) / iry;
            const d = dx * dx + dy * dy;
            if (d > 1) continue;
            if (d > 0.84) { px(x, y, K); continue; }
            if (d < 0.26) { px(x, y, PUPIL); continue; }
            // Radiant 16-bit iris shading: darker top shadow, glowing cyan lower crescent
            const lowerGlow = Math.max(0, dy * 0.85 - dx * 0.25);
            const ringL = (d > 0.68 ? 0.12 : 0.36) + lowerGlow * 0.62 + (Math.sin(Math.atan2(dy, dx) * 10) * 0.06);
            px(x, y, tone(IRIS, ringL));
          }
        }
        // Subtle blue bottom crescent highlight inside iris
        for (let dx = -5; dx <= 5; dx++) {
          const x = pupX + dx;
          const y = pupY + Math.round(Math.sqrt(Math.max(0, 62 - dx * dx)) - 1.5);
          const iu = (x - cx) / (eyeHalfW - 1);
          if (y >= Math.round(eyeTopY(iu, open)) && y <= Math.round(eyeBotY(iu, open))) {
            px(x, y, IRIS[4]);
          }
        }
        // Crisp glossy catchlights
        if (open > 0.32) {
          ell(pupX - 4, pupY - 4, 2.7, 2.4, WHT);
          rect(pupX - 5, pupY - 5, 3, 2, WHT);
        }
        if (open > 0.55) {
          rect(pupX + 3, pupY + 3, 2, 2, GLOW);
          px(pupX + 4, pupY + 3, WHT);
        }
        // Diagonal glint sweep right after reopening
        if (t >= 23 && t <= 31) {
          const s = (t - 23) / 8;
          const sx = Math.round(cx - 8 + s * 16);
          for (let k = -5; k <= 5; k++) {
            const gx = sx + k, gy = cy - k;
            const iu = (gx - cx) / (eyeHalfW - 1);
            if (Math.abs(iu) < 0.8 && gy >= eyeTopY(iu, open) && gy <= eyeBotY(iu, open)) {
              px(gx, gy, k % 2 === 0 ? WHT : GLOW);
            }
          }
        }
      }

      // Stylized left/right lash tips for charming 16-bit silhouette
      px(cx - eyeHalfW - 3, 34, LID[1]);
      px(cx + eyeHalfW + 3, 34, LID[1]);
      px(cx - eyeHalfW - 2, 33, LID[3]);
      px(cx + eyeHalfW + 2, 33, LID[2]);
    }, K);

    // Corner sparkles synced to blink reopen & ambient idle twinkle
    if (t >= 24 && t <= 32) {
      const r = [1, 2, 3, 4, 4, 3, 2, 1, 1][t - 24];
      sparkle(56, 17, r, WHT, GOLD);
      if (r >= 2) sparkle(12, 50, r - 1, GLOW, LID[3]);
    } else if (t >= 2 && t <= 9) {
      const r = [1, 1, 2, 2, 2, 1, 1, 1][t - 2];
      sparkle(13, 18, r, WHT, GLOW);
    } else {
      sparkle(55, 19, 1, GLOW, LID[3]);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_eye_preview_16bit;
},
function(){
const gui_sword_battle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const rgbCache = {};
  let g = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const K = 0xff261522;
  const hex = (s) => {
    let v = rgbCache[s];
    if (v !== undefined) return v;
    const n = parseInt(s.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (rgbCache[s] = v);
  };

  const STEEL_L = ["#7d94b8", "#b2c8e6", "#e4effc", "#ffffff"].map(hex);
  const STEEL_R = ["#3a4763", "#596c8f", "#8096bd"].map(hex);
  const GOLD = ["#733f10", "#b36c19", "#eba628", "#ffdf66", "#fff8c7"].map(hex);
  const GRIP_A = ["#541727", "#8f273c", "#c94456", "#ed7e88"].map(hex);
  const GRIP_B = ["#182e61", "#2850a6", "#457cde", "#82b7ff"].map(hex);
  const GEM_A = hex("#ff596e");
  const GEM_B = hex("#57c7ff");
  const WHT = hex("#ffffff");
  const YEL = hex("#ffe666");
  const ORG = hex("#ff962e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    g = tmp; x0 = y0 = N; x1 = y1 = 0;
    draw();
    g = main;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }

  // Draw a complete beveled 16-bit broadsword in local coords (u along blade, v across), rotated around (34, 34)
  function drawSword(angle, gripRamp, gemCol, slide, gleamU) {
    const cx = 34, cy = 34;
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const put = (u, v, c) => {
      const x = cx + (u + slide) * ca - v * sa;
      const y = cy + (u + slide) * sa + v * ca;
      px(x, y, c);
    };

    part(() => {
      // Pommel (u = -27..-22)
      for (let u = -27; u <= -21; u++) {
        for (let v = -4; v <= 4; v++) {
          const d = ((u + 24) / 3.1) ** 2 + (v / 3.4) ** 2;
          if (d <= 1) put(u, v, tone(GOLD, 0.72 - (u + 24) * 0.06 - v * 0.14));
        }
      }
      put(-24, 0, gemCol);
      put(-25, -1, WHT);

      // Cord-wrapped grip (u = -21..-11)
      for (let u = -21; u <= -11; u += 0.5) {
        const stripe = Math.floor(u + 21) % 3 === 0;
        for (let v = -2.2; v <= 2.2; v += 0.5) {
          const l = (stripe ? 0.25 : 0.65) - v * 0.15;
          put(u, v, tone(gripRamp, l));
        }
      }

      // Ornate winged gold crossguard (u = -11..-6, v = -9..9)
      for (let u = -11.5; u <= -6.2; u += 0.5) {
        const half = Math.abs(u + 8.8) < 1.2 ? 9.2 : 7.6;
        for (let v = -half; v <= half; v += 0.5) {
          const edge = Math.abs(v) > half - 1.4;
          const curve = (Math.abs(v) > 5.5) ? (Math.abs(v) - 5.5) * 0.45 : 0;
          const l = (edge ? 0.85 : 0.62) - v * 0.045 - (u + 9) * 0.08;
          put(u + curve, v, tone(GOLD, l));
        }
      }
      // Crossguard center jewel
      put(-9, -1, gemCol); put(-9, 0, gemCol); put(-8.5, -0.5, WHT);

      // Broad beveled diamond-section steel blade (u = -6..25)
      for (let u = -6; u <= 25.5; u += 0.4) {
        let halfW = 4.6 - Math.max(0, u + 6) * 0.015;
        if (u > 18) halfW = Math.max(0, halfW * (1 - (u - 18) / 7.8));
        const isGleam = gleamU !== null && Math.abs(u - gleamU) < 2.2;
        for (let v = -halfW; v <= halfW; v += 0.4) {
          if (Math.abs(v) < 0.55 && u < 17 && u > -4) {
            // Crisp dark central fuller ridge
            put(u, v, STEEL_R[0]);
            continue;
          }
          if (isGleam) {
            put(u, v, WHT);
            continue;
          }
          // Upper/left bevel bright, lower/right bevel shaded
          if (v < 0) {
            const l = 0.72 + (1 - Math.abs(v) / (halfW || 1)) * 0.1 + (u > 16 ? 0.18 : 0);
            put(u, v, Math.abs(v) > halfW - 0.9 ? STEEL_L[3] : tone(STEEL_L, l));
          } else {
            const l = 0.68 - (v / (halfW || 1)) * 0.52 + (u > 17 ? 0.25 : 0);
            put(u, v, tone(STEEL_R, l));
          }
        }
      }
    }, K);
  }

  function sparkle(cx, cy, r, c1, c2) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c2 : c1;
        px(cx + i, cy, col);
        px(cx, cy + i, col);
      }
      if (r >= 3) {
        px(cx - 1, cy - 1, YEL); px(cx + 1, cy - 1, YEL);
        px(cx - 1, cy + 1, YEL); px(cx + 1, cy + 1, YEL);
      }
      px(cx, cy, WHT);
    }, K);
  }

  const render = (t) => {
    // Windup -> Clash slam -> Recoil vibration -> Settle
    let spread = 0, shake = 0, clash = 0, gleam = null;
    if (t >= 4 && t < 10) {
      spread = ((t - 4) / 6) * 0.12;
    } else if (t >= 10 && t < 13) {
      spread = (1 - (t - 10) / 3) * 0.12;
    } else if (t >= 13 && t < 23) {
      const k = t - 13;
      clash = 1 - k / 10;
      shake = k < 4 ? (k % 2 ? 1.2 : -1.2) : 0;
    } else if (t >= 26 && t <= 34) {
      gleam = -6 + ((t - 26) / 8) * 32;
    }

    const baseAngA = -Math.PI * 0.25 - spread; // bottom-left to top-right
    const baseAngB = -Math.PI * 0.75 + spread; // bottom-right to top-left
    const slide = shake;

    // Back sword (blue hilt) then front sword (red hilt)
    drawSword(baseAngB, GRIP_B, GEM_B, slide, gleam);
    drawSword(baseAngA, GRIP_A, GEM_A, -slide, gleam !== null ? gleam - 3 : null);

    // Clash impact starburst and flying diamond sparks!
    if (clash > 0) {
      const cx = 34, cy = 34;
      const rMain = Math.round(5 + (1 - clash) * 5);
      part(() => {
        for (let i = -rMain; i <= rMain; i++) {
          const col = Math.abs(i) > rMain - 2 ? ORG : Math.abs(i) > rMain - 4 ? YEL : WHT;
          px(cx + i, cy, col);
          px(cx, cy + i, col);
        }
        const rd = Math.round(rMain * 0.65);
        for (let i = -rd; i <= rd; i++) {
          const col = Math.abs(i) === rd ? ORG : YEL;
          px(cx + i, cy + i, col);
          px(cx + i, cy - i, col);
        }
        ell(cx, cy, 2.5 + clash * 1.8, 2.5 + clash * 1.8, (x, y, u, v) => (u * u + v * v < 0.45 ? WHT : YEL));
      }, K);

      // Flying sparks outward along 6 crisp directions
      const dirs = [[-0.4, -1], [0.45, -1], [-1, -0.2], [1, -0.15], [-0.35, 1], [0.35, 1]];
      const dist = 8 + (1 - clash) * 18;
      for (let i = 0; i < dirs.length; i++) {
        const sx = cx + dirs[i][0] * dist;
        const sy = cy + dirs[i][1] * dist + (1 - clash) * 3;
        part(() => {
          px(sx, sy, clash > 0.45 ? WHT : YEL);
          if (clash > 0.35) px(sx + dirs[i][0], sy + dirs[i][1], ORG);
        }, K);
      }
    } else if (t >= 27 && t <= 33) {
      const r = [1, 2, 3, 2, 2, 1, 1][t - 27];
      sparkle(50, 18, r, WHT, YEL);
    } else if (t < 4) {
      sparkle(18, 17, 1, WHT, YEL);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 36) + 36) % 36);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_sword_battle_16bit;
},
function(){
const gui_shield_defense_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const rgbCache = {};
  let g = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const K = 0xff251520;
  const hex = (s) => {
    let v = rgbCache[s];
    if (v !== undefined) return v;
    const n = parseInt(s.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (rgbCache[s] = v);
  };

  const SILV = ["#3c4b69", "#697fa6", "#9eb6d9", "#d9e8fa", "#ffffff"].map(hex);
  const BLUE_L = ["#1d4396", "#2a62cc", "#4990ed", "#85c7ff"].map(hex);
  const BLUE_R = ["#0f214f", "#18377a", "#2655ad"].map(hex);
  const GOLD = ["#7a4512", "#bd791c", "#f2b838", "#ffe673"].map(hex);
  const AURA = hex("#6edcff");
  const AURA_HI = hex("#e3fbff");
  const WHT = hex("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    g = tmp; x0 = y0 = N; x1 = y1 = 0;
    draw();
    g = main;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }

  // Heraldic shield half-width as a function of normalized height v (0=top, 1=bottom tip)
  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.08) return 19 + (v / 0.08) * 3.2;
    if (v < 0.44) return 22.2 - (v - 0.08) * 2.5;
    const t = (v - 0.44) / 0.56;
    return 21.3 * Math.pow(1 - t, 0.72);
  }
  function shieldTopOff(u) {
    // Slight proud central crest peak and dipped outer corners
    return Math.abs(u) < 0.15 ? -1.5 : -1.5 + Math.pow(Math.abs(u), 1.4) * 3.5;
  }

  const render = (t) => {
    // Brace forward (1..2px pop) with guardian sheen sweeping across
    const brace = (t >= 4 && t <= 12) ? Math.round(Math.sin(((t - 4) / 8) * Math.PI) * 2) : 0;
    const cyTop = 9 - brace;
    const height = 50 + Math.round(brace * 0.5);
    const cx = 34;

    // Sweeping guardian light position
    const sheenOn = t >= 6 && t <= 26;
    const sheenPos = sheenOn ? -24 + ((t - 6) / 20) * 58 : -999;

    // Pulsing blue guardian arcs outside shield during brace/sheen
    if (t >= 7 && t <= 21) {
      const p = (t - 7) / 14;
      const spread = 2.8 + p * 3.8;
      part(() => {
        for (let i = 0; i <= 26; i++) {
          const v = 0.08 + (i / 26) * 0.72;
          const hw = shieldHW(v);
          const y = cyTop + v * height;
          const col = Math.abs(i - 13) < 6 ? AURA_HI : AURA;
          px(cx - hw - spread, y, col);
          px(cx + hw + spread, y, col);
        }
      }, K);
    }

    // Thick 3D shield rim & recessed blue enameled interior
    part(() => {
      for (let iy = -3; iy <= height + 1; iy++) {
        const v = iy / height;
        const hw = shieldHW(v);
        if (hw <= 0) continue;
        const ihw = Math.max(0, hw - 4.4);
        const y = cyTop + iy;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / Math.max(1, hw);
          const topBound = shieldTopOff(u);
          if (iy < topBound) continue;
          const adx = Math.abs(dx);
          const x = cx + dx;

          const inSheen = sheenOn && Math.abs((dx + iy * 0.55) - sheenPos) < 3.6;

          if (adx >= ihw || iy < topBound + 4.3 || v > 0.9) {
            // Outer beveled silver frame
            const isInnerStep = adx < ihw + 1.1 && iy >= topBound + 3.2 && v < 0.89;
            if (isInnerStep) {
              px(x, y, dx < 0 ? SILV[0] : K);
            } else {
              const l = 0.68 - u * 0.36 - v * 0.25 + (iy < topBound + 2.2 ? 0.24 : 0);
              px(x, y, inSheen ? WHT : tone(SILV, l));
            }
          } else {
            // Recessed deep royal blue heraldic field split along central ridge
            const ridgeShade = dx === 0 ? 1 : 0;
            const dFromCenter = Math.hypot(dx / 15, (v - 0.38) * 1.4);
            let col;
            if (inSheen) {
              col = Math.abs((dx + iy * 0.55) - sheenPos) < 1.5 ? AURA_HI : AURA;
            } else if (dx <= 0) {
              const l = 0.78 - dFromCenter * 0.42 + (ridgeShade ? 0.14 : 0);
              col = tone(BLUE_L, l);
            } else {
              const l = 0.72 - dFromCenter * 0.52;
              col = tone(BLUE_R, l);
            }
            px(x, y, col);
          }
        }
      }

      // Crisp inlaid silver/gold heraldic cross inside shield
      for (let dy = -11; dy <= 16; dy++) {
        const y = cyTop + 21 + dy;
        for (let dx = -2; dx <= 2; dx++) {
          const isEdge = Math.abs(dx) === 2;
          const isSheen = sheenOn && Math.abs((dx + (y - cyTop) * 0.55) - sheenPos) < 3.5;
          if (isSheen) { px(cx + dx, y, WHT); continue; }
          if (isEdge) px(cx + dx, y, dx < 0 ? SILV[4] : SILV[0]);
          else px(cx + dx, y, dx <= 0 ? SILV[3] : SILV[1]);
        }
      }
      for (let dx = -12; dx <= 12; dx++) {
        const y0c = cyTop + 19;
        for (let dy = 0; dy <= 4; dy++) {
          const isSheen = sheenOn && Math.abs((dx + (y0c + dy - cyTop) * 0.55) - sheenPos) < 3.5;
          if (isSheen) { px(cx + dx, y0c + dy, WHT); continue; }
          if (dy === 0) px(cx + dx, y0c + dy, SILV[4]);
          else if (dy === 4) px(cx + dx, y0c + dy, SILV[0]);
          else px(cx + dx, y0c + dy, dx <= 0 ? SILV[3] : SILV[1]);
        }
      }

      // Central golden boss medallion with azure core
      const bossY = cyTop + 21;
      ell(cx, bossY, 4.6, 4.6, (x, y, u, v) => tone(GOLD, 0.78 - u * 0.4 - v * 0.35));
      ell(cx, bossY, 2.5, 2.5, (x, y, u, v) => (u < -0.25 && v < -0.25 ? WHT : AURA));
      px(cx - 1, bossY - 1, WHT);

      // Frame corner rivets
      const rivets = [
        [cx - 18, cyTop + 4], [cx + 18, cyTop + 4],
        [cx - 19, cyTop + 19], [cx + 19, cyTop + 19],
        [cx - 14, cyTop + 34], [cx + 14, cyTop + 34],
        [cx, cyTop + 45]
      ];
      for (const [rx, ry] of rivets) {
        px(rx, ry, SILV[4]);
        px(rx + 1, ry, SILV[2]);
        px(rx, ry + 1, SILV[1]);
        px(rx + 1, ry + 1, SILV[0]);
      }
      // Upper-left bright bevel cap
      px(cx - 15, cyTop + 1, WHT);
      px(cx - 14, cyTop + 1, WHT);
    }, K);

    // Floating glint stars
    if (t >= 20 && t <= 27) {
      const r = [1, 2, 3, 3, 2, 2, 1, 1][t - 20];
      part(() => {
        for (let i = -r; i <= r; i++) {
          px(53 + i, 15, i === 0 ? WHT : AURA);
          px(53, 15 + i, i === 0 ? WHT : AURA);
        }
        px(53, 15, WHT);
      }, K);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 36) + 36) % 36);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_shield_defense_16bit;
},
function(){
const gui_boot_escape_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const rgbCache = {};
  let g = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const K = 0xff261522;
  const hex = (s) => {
    let v = rgbCache[s];
    if (v !== undefined) return v;
    const n = parseInt(s.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (rgbCache[s] = v);
  };

  const BOOT = ["#162c63", "#244ca3", "#387ae0", "#73baff", "#c9ebff"].map(hex);
  const CUFF = ["#1d3d85", "#3269c7", "#61a9ff", "#b8e4ff"].map(hex);
  const SOLE = ["#2a2236", "#4b3e59", "#78698a"].map(hex);
  const WING = ["#5d85bd", "#9ac4ed", "#d9efff", "#ffffff"].map(hex);
  const GOLD = ["#7a4512", "#bd791c", "#f2bc38", "#ffec80"].map(hex);
  const WIND = ["#8fd0ff", "#d4f2ff", "#ffffff"].map(hex);
  const WHT = hex("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 99, hi = -99;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, fn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const r = r0 + (r1 - r0) * t;
        const ex = x - (ax + t * dx), ey = y - (ay + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          px(x, y, typeof fn === "function" ? fn(x, y, ex / (r || 1), ey / (r || 1), t) : fn);
        }
      }
    }
  }
  function part(draw, edge = K) {
    g = tmp; x0 = y0 = N; x1 = y1 = 0;
    draw();
    g = main;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function tone(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }

  // Transform local point around boot pivot (38, 38)
  function xform(lx, ly, pivotX, pivotY, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return [pivotX + lx * ca - ly * sa, pivotY + lx * sa + ly * ca];
  }

  const render = (t) => {
    const ph = (t / 18) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.14 - 0.12;
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    const flap = Math.sin(ph + 0.5) * 2.2;
    const px0 = 38, py0 = 36 + bob;

    const pt = (lx, ly) => xform(lx, ly, px0, py0, tilt);

    // Three crisp tapered white speed lines trailing behind the boot!
    const lineDefs = [
      { y: 26, xEnd: 22, len: 12, phase: 0 },
      { y: 37, xEnd: 21, len: 12, phase: 0.33 },
      { y: 48, xEnd: 24, len: 11, phase: 0.66 }
    ];
    for (const ld of lineDefs) {
      const flow = ((t / 12 + ld.phase) % 1);
      const xRight = ld.xEnd - flow * 3;
      const len = ld.len - Math.sin(flow * Math.PI) * 2.5;
      part(() => {
        cap(xRight - len, ld.y + bob * 0.3, xRight, ld.y + bob * 0.3, 0.8, 1.9, (x, y, ex, ey, u) => {
          if (ey < -0.25 && u > 0.35) return WHT;
          return u > 0.45 ? WIND[2] : u > 0.2 ? WIND[1] : WIND[0];
        });
      }, K);
    }

    // Tiny dust puff behind the heel
    const dustT = (t % 12) / 12;
    const dxPuff = 25 - dustT * 8, dyPuff = 54 - dustT * 2;
    part(() => {
      ell(dxPuff, dyPuff, 2.4 - dustT * 0.7, 2.1 - dustT * 0.6, (x, y, u, v) => (v < 0 ? WHT : WIND[0]));
    }, K);

    // Layered white-blue feather wing behind ankle (back feathers first)
    part(() => {
      const feathers = [
        [[-22, -23 + flap * 1.4], [-3, -6], 3.8],
        [[-20, -14 + flap * 0.9], [-2, -3], 3.5],
        [[-16, -6 + flap * 0.4], [-1, 0], 3.1]
      ];
      for (let i = 0; i < feathers.length; i++) {
        const [a, b, r] = feathers[i];
        const pa = pt(a[0], a[1]), pb = pt(b[0], b[1]);
        cap(pa[0], pa[1], pb[0], pb[1], r - 0.9, r + 0.5, (x, y, ex, ey, u) => {
          const l = (ey < -0.15 ? 0.9 : 0.45) - i * 0.14 + u * 0.12;
          return tone(WING, l);
        });
      }
      // Subtle wing base ridge
      const w0 = pt(-18, -19 + flap * 1.1);
      const w1 = pt(-4, -5);
      cap(w0[0], w0[1], w1[0], w1[1], 1.1, 1.4, WHT);
    }, K);

    // Main chunky blue adventure boot
    part(() => {
      const shape = [
        pt(-11, -18), pt(5, -18),
        pt(6, -1), pt(16, 4), pt(22, 8), pt(21, 14),
        pt(-11, 14), pt(-14, 10), pt(-11, 2)
      ];
      poly(shape, (x, y) => {
        const relY = (y - (py0 - 18)) / 32;
        const relX = (x - (px0 - 14)) / 36;
        const l = 0.72 - relX * 0.18 - relY * 0.34;
        return tone(BOOT, l);
      });
      // Rounded toe bump highlight
      const toe = pt(15, 9);
      ell(toe[0], toe[1], 7.0, 5.2, (x, y, u, v) => {
        if (u < -0.1 && v < -0.35) return BOOT[4];
        return tone(BOOT, 0.65 - u * 0.25 - v * 0.45);
      });
      // Heel cup shading
      const heel = pt(-9, 8);
      ell(heel[0], heel[1], 4.8, 5.0, (x, y, u, v) => tone(BOOT, 0.58 - u * 0.28 - v * 0.38));

      // Glossy vamp specular stripe
      const s0 = pt(5, 3), s1 = pt(15, 6);
      cap(s0[0], s0[1], s1[0], s1[1], 1.2, 1.0, BOOT[4]);
      px(s0[0], s0[1] - 1, WHT);

      // White laces across instep
      for (const lv of [-6, -2, 2]) {
        const la = pt(2, lv), lb = pt(7, lv + 1.5);
        cap(la[0], la[1], lb[0], lb[1], 0.85, 0.85, WHT);
      }

      // Folded boot cuff at top
      const cuff = [pt(-13, -24), pt(8, -24), pt(7, -14), pt(-12, -14)];
      poly(cuff, (x, y) => {
        const ly = (y - (py0 - 24)) / 10;
        const lx = (x - (px0 - 13)) / 21;
        return tone(CUFF, 0.86 - lx * 0.3 - ly * 0.36);
      });
      // Cuff rim highlight
      const c0 = pt(-11, -22), c1 = pt(2, -22);
      cap(c0[0], c0[1], c1[0], c1[1], 0.7, 0.7, WHT);

      // Gold ankle buckle strap
      const b0 = pt(-11, -11), b1 = pt(6, -11);
      cap(b0[0], b0[1], b1[0], b1[1], 1.3, 1.3, (x, y, ex, ey) => (ey < 0 ? GOLD[2] : GOLD[0]));
      const bk = pt(-1, -11);
      ell(bk[0], bk[1], 2.2, 2.2, (x, y, u, v) => (u < 0 && v < 0 ? GOLD[3] : GOLD[2]));
      px(bk[0], bk[1], BOOT[0]);
    }, K);

    // Sturdy dark treaded sole & raised heel
    part(() => {
      const sA = pt(-13, 14), sB = pt(-4, 14);
      cap(sA[0], sA[1], sB[0], sB[1], 2.4, 2.2, (x, y, ex, ey) => (ey < -0.3 ? SOLE[2] : ey < 0.3 ? SOLE[1] : SOLE[0]));
      const sC = pt(1, 14), sD = pt(21, 13.5);
      cap(sC[0], sC[1], sD[0], sD[1], 1.9, 1.7, (x, y, ex, ey) => (ey < -0.3 ? SOLE[2] : ey < 0.3 ? SOLE[1] : SOLE[0]));
    }, K);
  };

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 36) + 36) % 36);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_boot_escape_16bit;
},
function(){
const gui_crown_victory_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function bayer(x, y) {
    return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function shine(s, from, to) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const d = x + (y - 34) * 0.5 - s;
        if (d > -2 && d < 1.5 && from.includes(cur[y * N + x])) cur[y * N + x] = to;
      }
    }
  }
  const GOLD = R(["#7a3a12", "#b4631a", "#e08f1e", "#f8b92e", "#ffdc4e", "#fff3a8"]);
  const RED = R(["#4e0c22", "#85142e", "#c02038", "#ea424c", "#ff8272", "#ffc8b8"]);
  const BLUE = R(["#1b2a70", "#2b52b8", "#4a90f0", "#a4dcff"]);
  const H1 = C("#ffd45a"), H2 = C("#ffeaa0"), EDGE = C("#6a3014");

  function art(t) {
    area(4, 5, 64, 65, (x, y) => {
      const dx = x - 34, dy = y - 35, r = Math.hypot(dx, dy);
      if (r > 29.4) return 0;
      if (r > 28) return bayer(x, y) < 0.5 ? H2 : 0;
      if (r > 26.3) return H1;
      const a = Math.atan2(dy, dx) / (Math.PI * 2) * 12 + t / 24;
      if (a - Math.floor(a) < 0.45 && r < 25) return bayer(x, y) < 0.8 - (r - 14) * 0.035 ? H1 : H2;
      return bayer(x, y) < 0.2 ? H2 : 0;
    });
    const y = Math.round(2 * Math.sin(t / 48 * Math.PI * 2));
    const at = list => list.map(p => [p[0], p[1] + y]);
    part(() => oval(34, 35 + y, 18, 10, ball(29, 31 + y, 22, 13, RED)));
    part(() => {
      poly(at([[15, 44], [12, 26], [20, 35], [23, 21], [29, 34], [34, 16], [39, 34], [45, 21], [48, 35], [56, 26], [53, 44]]),
        (x, v) => pick(GOLD, 0.86 - (x - 12) / 44 * 0.34 - Math.max(0, v - y - 34) / 40));
      for (const f of [[[13, 28], [20, 36], [19, 43]], [[23, 23], [29, 35], [26, 43]], [[34, 18], [39, 35], [35, 45]], [[45, 23], [48, 36], [46, 43]], [[55, 28], [53, 43], [50, 37]]]) poly(at(f), GOLD[2]);
      for (const e of [[20, 35, 23, 22], [29, 34, 34, 17], [39, 34, 45, 22], [15, 42, 12, 27]]) line(e[0], e[1] + y, e[2], e[3] + y, GOLD[5]);
    });
    for (const [bx, by] of [[12, 24], [23, 19], [34, 14], [45, 19], [56, 24]]) {
      part(() => oval(bx, by + y, 3, 3, ball(bx - 0.5, by - 0.5 + y, 4, 4, GOLD)));
      px(bx - 1, by - 1 + y, W);
    }
    const top = [], bot = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 5 - 1, k = 1 - u * u;
      top.push([34 + u * 20, 39 + 3 * k + y]);
      bot.push([34 + u * 19, 50 + 4 * k + y]);
    }
    part(() => {
      poly(top.concat(bot.reverse()), x => pick(GOLD, 0.92 - (x - 14) / 40 * 0.68));
      for (let x = 15; x <= 53; x++) {
        const u = (x - 34) / 20, k = 1 - u * u;
        const a = Math.round(39 + 3 * k) + y, b = Math.round(50 + 4 * k) + y;
        px(x, a + 1, x < 40 ? GOLD[5] : GOLD[4]);
        px(x, a + 2, GOLD[1]);
        px(x, b - 2, GOLD[1]);
        px(x, b - 1, x < 40 ? GOLD[4] : GOLD[2]);
      }
    });
    for (const sx of [20, 48]) {
      part(() => oval(sx, 47 + y, 2.6, 2.6, ball(sx - 0.5, 46 + y, 3.5, 3.5, BLUE)));
      px(sx - 1, 46 + y, W);
    }
    part(() => oval(34, 48 + y, 7, 6.5, ball(31, 45 + y, 9, 9, GOLD)));
    const gem = at([[31, 44], [37, 44], [39, 47], [39, 49], [36, 52], [32, 52], [29, 49], [29, 47]]);
    part(() => {
      poly(gem, RED[2]);
      poly(at([[29, 47], [31, 44], [33, 47], [32, 52], [29, 49]]), RED[3]);
      poly(at([[31, 44], [37, 44], [35, 46], [33, 46]]), RED[4]);
      poly(at([[37, 45], [39, 47], [39, 49], [36, 52], [35, 48]]), RED[1]);
      rect(31, 45 + y, 2, 2, W);
      px(36, 50 + y, RED[5]);
    }, RED[0]);
    if (t >= 18 && t < 34) shine(8 + (t - 18) * 3.6, [GOLD[1], GOLD[2], GOLD[3], GOLD[4]], GOLD[5]);
    const flash = (t + 44) % 48;
    if (flash < 10) spark(37, 45 + y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][flash], RED[5], RED[0]);
    const stars = [[10, 14, 0], [57, 12, 1.9], [9, 49, 3.6], [59, 47, 5], [49, 8, 2.8]];
    for (const [sx, sy, ph] of stars) spark(sx, sy, 1.4 + 1.8 * Math.sin(t / 24 * Math.PI * 2 + ph), GOLD[4], EDGE);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_crown_victory_16bit;
},
function(){
const gui_chest_reward_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function bayer(x, y) {
    return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  const GOLD = R(["#6e3410", "#a85a14", "#d8861c", "#f4b02a", "#ffd648", "#fff1a4"]);
  const RED = R(["#5a0c24", "#94162e", "#cc2438", "#f04c50", "#ff9080"]);
  const GLOW = R(["#ff9c32", "#ffc43e", "#ffe66d", "#fff6b8", "#ffffff"]);
  const RIM = C("#7a3c10");

  function art(t) {
    const u = t % 24;
    const h = u >= 3 && u < 13 ? Math.round(4 * Math.sin(Math.PI * (u - 3) / 10)) : 0;
    const sq = [1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 1][u] || 0;
    const x0 = 15 - sq, x1 = 53 + sq, by = 39 + sq - h, floor = 58 - h;
    const lb = by - 9 - (h > 1 ? 2 : 0) + sq;

    [-178, -155, -132, -108, -72, -48, -25, -2].forEach((deg, i) => {
      const a = deg * Math.PI / 180;
      const len = (deg === -108 || deg === -72 ? 32 : 29) + 1.2 * Math.sin(t / 12 * Math.PI * 2 + i * 2);
      area(4, 4, 64, 48, (x, y) => {
        const dx = x - 34, dy = y - (37 - h), r = Math.hypot(dx, dy);
        if (r < 10 || r > len) return 0;
        let d = Math.atan2(dy, dx) - a;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        const w = 0.05 + 0.08 * r / len;
        if (Math.abs(d) > w) return 0;
        if (r > len - 4 && bayer(x, y) < 0.45) return 0;
        return Math.abs(d) < w * 0.35 ? GLOW[2] : Math.abs(d) < w * 0.7 ? GLOW[1] : GLOW[0];
      });
    });

    part(() => poly([[x0 + 3, lb - 1], [x1 - 3, lb - 1], [x1 - 1, by + 2], [x0 + 1, by + 2]], (x, y) => {
      const d = Math.hypot((x - 34) / 3.2, y - by);
      return d < 3 ? GLOW[4] : d < 5 ? GLOW[3] : d < 7 ? GLOW[2] : d < 8.5 ? GLOW[1] : GLOW[0];
    }));
    for (const [cx, cy, gem] of [[20, 0, 0], [25, -1, 1], [43, -1, 2], [48, 0, 0]]) {
      part(() => oval(cx, by - 1 + cy, 3, 2.5, gem === 1 ? RED[3] : gem === 2 ? C("#4cc8ff") : GOLD[4]), RIM);
      px(cx - 1, by - 2 + cy, W);
    }

    part(() => {
      poly([[x0, by], [x1, by], [x1, floor - 2], [x1 - 2, floor], [x0 + 2, floor], [x0, floor - 2]],
        (x, y) => pick(GOLD, 0.72 - (x - x0) / 90 - (y - by) / 45));
      for (const [a, b] of [[x0 + 6, 29], [39, x1 - 6]]) {
        rect(a, by + 6, b - a + 1, floor - by - 9, (x, y) => (y - by < 11 ? GOLD[2] : GOLD[1]));
        line(a, by + 6, b, by + 6, GOLD[0]);
        line(a, by + 6, a, floor - 4, GOLD[0]);
        line(a, floor - 3, b, floor - 3, GOLD[4]);
        line(b + 1, by + 7, b + 1, floor - 3, GOLD[4]);
      }
      rect(x0, by, x1 - x0 + 1, 1, GOLD[5]);
      rect(x0, by + 1, x1 - x0 + 1, 2, GOLD[4]);
      rect(x0, by + 3, x1 - x0 + 1, 1, GOLD[0]);
      rect(x0, floor - 2, x1 - x0 + 1, 2, GOLD[2]);
      for (const c of [x0, x1 - 4]) {
        rect(c, by + 3, 5, floor - by - 4, x => (x - c < 2 ? GOLD[4] : x - c < 4 ? GOLD[3] : GOLD[1]));
        for (const ry of [by + 6, floor - 5]) { rect(c + 1, ry, 2, 2, GOLD[0]); px(c + 1, ry, W); }
      }
      rect(30, by, 9, floor - by + 1, x => (x === 30 || x === 38 ? RED[0] : x < 33 ? RED[3] : x < 36 ? RED[2] : RED[1]));
      rect(32, by + 1, 1, floor - by - 1, RED[4]);
    });

    part(() => {
      poly([[x0, lb], [x0, lb - 7], [x0 + 3, lb - 11], [x0 + 9, lb - 13], [x1 - 9, lb - 13], [x1 - 3, lb - 11], [x1, lb - 7], [x1, lb]], (x, y) => {
        const v = (lb - y) / 13;
        return pick(GOLD, 0.34 + v * 0.55 - (x - x0) / 150);
      });
      line(x0 + 9, lb - 12, x1 - 11, lb - 12, GOLD[5]);
      for (const c of [x0, x1 - 4]) rect(c, lb - 9, 5, 7, x => (x - c < 2 ? GOLD[4] : x - c < 4 ? GOLD[3] : GOLD[1]));
      rect(x0, lb - 3, x1 - x0 + 1, 1, GOLD[0]);
      rect(x0, lb - 2, x1 - x0 + 1, 1, GOLD[5]);
      rect(x0, lb - 1, x1 - x0 + 1, 2, GOLD[3]);
      rect(30, lb - 13, 9, 14, x => (x === 30 || x === 38 ? RED[0] : x < 33 ? RED[3] : x < 36 ? RED[2] : RED[1]));
      rect(32, lb - 12, 1, 12, RED[4]);
    });

    const ky = lb - 15;
    const flap = h > 1 ? 1 : 0;
    part(() => {
      poly([[33, ky], [27, ky - 5 - flap], [23, ky - 4 - flap], [23, ky], [26, ky + 2], [33, ky + 2]], (x, y) => (y < ky - 2 ? RED[3] : RED[2]));
      poly([[35, ky], [41, ky - 5 - flap], [45, ky - 4 - flap], [45, ky], [42, ky + 2], [35, ky + 2]], (x, y) => (y < ky - 2 ? RED[2] : RED[1]));
      line(25, ky - 3 - flap, 28, ky - 3 - flap, RED[4]);
      line(40, ky - 3 - flap, 43, ky - 3 - flap, RED[4]);
      line(27, ky - 1, 31, ky, RED[0]);
      line(41, ky - 1, 37, ky, RED[0]);
    });
    part(() => {
      oval(34, ky + 1, 3, 2.6, ball(33, ky, 5, 4, RED));
      px(33, ky, RED[4]);
    });

    for (let i = 0; i < 6; i++) {
      const p = (t + i * 8) % 24;
      const x = 34 + (i - 2.5) * 7 + Math.sin(p / 3 + i) * 2;
      const y = lb - 1 - p * (1.1 + (i % 3) * 0.2);
      if (p > 3 && p < 20) spark(x, Math.max(6, y), p < 8 ? 1 : p < 14 ? 2 : 1, GLOW[2], RIM);
    }
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_chest_reward_16bit;
},
function(){
const gui_key_unlock_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function bayer(x, y) {
    return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function shine(s, from, to) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const d = x + (y - 34) * 0.5 - s;
        if (d > -2 && d < 1.5 && from.includes(cur[y * N + x])) cur[y * N + x] = to;
      }
    }
  }
  const GOLD = R(["#6e3410", "#a85a14", "#d8861c", "#f4b02a", "#ffd648", "#fff1a4"]);
  const STEEL = R(["#8a5a20", "#c08c2a", "#ecc040", "#ffe27a", "#fffbe0"]);
  const GLOW = R(["#ffb020", "#ffe66d", "#fff8c8"]);
  const RIM = C("#7a3c10");

  function art(t) {
    const p = (t + 21) % 48;
    let lift = 0;
    if (p >= 10 && p < 14) lift = [4, 8, 10, 9][p - 10];
    else if (p >= 14 && p < 38) lift = p === 16 || p === 17 ? 9 : 8;
    else if (p >= 38 && p < 43) lift = [6, 5, 3, 2, 1][p - 38];
    const sx = p >= 4 && p < 10 ? (p % 2 ? 1 : -1) : 0;
    const open = lift >= 6;
    const hit = p === 10 ? 1 : p === 43 ? 1 : 0;

    if (open) {
      area(4, 8, 64, 62, (x, y) => {
        const dx = x - 34, dy = y - 38, r = Math.hypot(dx, dy);
        if (r < 17 || r > 29) return 0;
        const a = Math.atan2(dy, dx) / (Math.PI * 2) * 14 - t / 24;
        if (a - Math.floor(a) > 0.34) return 0;
        return bayer(x, y) < 1.9 - r / 17 ? GLOW[1] : bayer(x, y) < 0.6 ? GLOW[0] : 0;
      });
    }

    const cx = 34 + sx, cy = 27 - lift;
    const tone = l => pick(STEEL, l);
    part(() => {
      area(cx - 14, cy - 14, cx + 14, cy, (x, y) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d > 13.3 || d < 6.7) return 0;
        const n = (d - 10) / 3.4;
        return tone(0.45 + 0.55 * (-n * (0.6 * dx + 0.8 * dy) / d) + 0.25 * Math.sqrt(Math.max(0, 1 - n * n)) - 0.05);
      });
      for (const [a, end, k] of [[cx - 13, 37 - lift, -1], [cx + 7, 39, 1]]) {
        rect(a, cy, 7, end - cy + 1, x => {
          const n = (x - a - 3) / 3.4;
          return tone(0.45 - 0.5 * n + 0.25 * Math.sqrt(Math.max(0, 1 - n * n)));
        });
      }
      rect(cx - 13, 35 - lift, 7, 1, STEEL[0]);
    });
    if (open) rect(cx - 12, 37 - lift, 5, 1, STEEL[1]);

    const bx = sx, by = hit;
    const inside = (x, y, l, r, a, b, rad) => {
      const qx = Math.max(l + rad - x, 0, x - (r - rad)), qy = Math.max(a + rad - y, 0, y - (b - rad));
      return x >= l && x <= r && y >= a && y <= b && qx * qx + qy * qy <= rad * rad + 1;
    };
    part(() => {
      area(16 + bx, 34 + by, 52 + bx, 60 + by, (xx, yy) => {
        const x = xx - bx, y = yy - by;
        if (!inside(x, y, 16, 52, 34, 60, 7)) return 0;
        if (!inside(x, y, 19, 49, 37, 57, 5)) {
          if (y < 37 || (x < 19 && y < 54)) return x < 30 && y < 40 ? GOLD[5] : GOLD[4];
          if (y > 57 || x > 49) return GOLD[1];
          return GOLD[3];
        }
        if (!inside(x, y, 20, 48, 38, 56, 4)) return y < 40 || x < 21 ? GOLD[1] : GOLD[5];
        let l = 0.86 - (x - 20) / 75 - (y - 38) / 45;
        const s = x + y * 0.8;
        if (s > 60 && s < 64) l += 0.2;
        if (s > 66 && s < 68) l += 0.2;
        return pick(GOLD, l);
      });
    }, K, 2);
    for (const [rx, ry] of [[22, 39], [45, 39], [22, 53], [45, 53]]) {
      rect(rx + bx, ry + by, 2, 2, GOLD[0]);
      px(rx + bx, ry + by, W);
    }
    oval(34 + bx, 47 + by, 9, 9, (x, y) => (x + y < 34 + 47 + bx + by ? GOLD[5] : GOLD[1]));
    oval(34 + bx, 47 + by, 7.5, 7.5, ball(31 + bx, 44 + by, 11, 11, GOLD));
    part(() => {
      oval(34 + bx, 45 + by, 3.5, 3.5, K);
      poly([[33 + bx, 46 + by], [35 + bx, 46 + by], [37 + bx, 52 + by], [31 + bx, 52 + by]], K);
    }, RIM);
    if (open) {
      oval(34 + bx, 45 + by, 1.6, 1.6, GLOW[1]);
      rect(33 + bx, 47 + by, 3, 4, GLOW[0]);
      px(34 + bx, 45 + by, GLOW[2]);
    }

    if (p >= 10 && p < 32) {
      const q = (p - 10) / 22;
      const reach = 1 - (1 - q) * (1 - q);
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * Math.PI * 2 + 0.25;
        const far = i % 2 ? 0.75 : 1;
        const x = 34 + Math.cos(a) * (10 + 17 * reach) * far;
        const y = 33 + Math.sin(a) * (10 + 16 * reach) * far + q * q * 5;
        const s = Math.round((i % 2 ? 2 : 3) * (1 - q) + 0.4);
        spark(x, y, s, i % 3 ? GLOW[1] : GLOW[0], RIM);
      }
    }
    if (p >= 10 && p < 17) spark(24, 33, [4, 6, 7, 6, 4, 3, 2][p - 10], GLOW[1], RIM);
    if (open) {
      spark(10, 15, 1.5 + 1.6 * Math.sin(p * Math.PI / 6), GLOW[1], RIM);
      spark(57, 24, 1.5 + 1.6 * Math.sin(p * Math.PI / 6 + 2), GLOW[1], RIM);
      spark(56, 57, 1.2 + 1.4 * Math.sin(p * Math.PI / 6 + 4), GLOW[1], RIM);
    } else {
      const g = (t % 24) * 3;
      shine(14 + g, [GOLD[2], GOLD[3], GOLD[4]], GOLD[5]);
    }
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_key_unlock_16bit;
},
function(){
const gui_hourglass_timer_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ease(u) {
    const v = Math.max(0, Math.min(1, u));
    return v * v * (3 - 2 * v);
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  const RED = R(["#5a0c24", "#8e142c", "#c82436", "#ee4a48", "#ff8c78", "#ffc8b8"]);
  const GOLD = R(["#8a4a10", "#d8901c", "#ffcc3c", "#fff1a4"]);
  const GLASS = R(["#3e5c9c", "#5478b8", "#7098d4", "#98bcec", "#cfe6ff"]);
  const SAND = R(["#cdb894", "#ece0c4", "#fff8e6", "#ffffff"]);
  const RIM = C("#7a3c10");

  function art(t) {
    const p = (t + 14) % 48;
    const flip = p < 38 ? 0 : ease((p - 37) / 10);
    const prog = p < 38 ? p / 38 : 1;
    const angle = flip * Math.PI, ca = Math.cos(angle), sa = Math.sin(angle);
    const beat = t % 12 < 3 ? 1 : 0;
    const hTop = 15 * Math.pow(1 - prog, 0.65);
    const hBot = 15 * Math.pow(prog, 0.65);
    const slope = 1 - flip;
    const flowing = p > 0 && p < 36;

    const color = (u, v) => {
      const au = Math.abs(u), av = Math.abs(v);
      const hw = 17 + beat;
      if (av >= 18 && av <= 24.2) {
        if (au > hw || (au > hw - 2 && (av < 19.2 || av > 23))) return 0;
        if (av >= 20.6 && av < 21.8) return pick(GOLD, 0.95 - (u + hw) / (hw * 2.3));
        let l = 0.2 + 0.66 * Math.max(0, Math.cos((u / hw + 0.45) * 1.35));
        const up = v < 0 ? v < -23 : v < 19;
        if (up) l += 0.22;
        if (av < 19 && v < 0) l -= 0.25;
        return pick(RED, l);
      }
      if (av > 24.2) return 0;
      if (au >= 12.6 && au <= 16.2) {
        if (av > 9.5 && av < 12) return u < 0 ? GOLD[2] : GOLD[1];
        const n = (au - 14.4) * (u < 0 ? -1 : 1);
        return n < -0.6 ? RED[4] : n < 0.7 ? RED[2] : RED[1];
      }
      const k = ease((av - 0.5) / 11);
      let w = 2 + 9 * k;
      if (av > 14.5) w -= (av - 14.5) * 0.7;
      if (au > w) return 0;
      if (av < 1.3) return u < 0 ? GOLD[2] : GOLD[1];
      let sand = false;
      if (v < 0) {
        const dip = p > 1 && p < 37 ? 2.6 * Math.max(0, 1 - au / w) : 0;
        sand = hTop > 0.4 && v >= -hTop + dip - 0.5;
      } else {
        const surf = 17.5 - hBot + (au * 0.55 - 2) * slope;
        sand = hBot > 0.4 && v >= surf;
        if (!sand && flowing && au < 0.9 && ((Math.floor(v - t * 2) % 4) + 4) % 4 !== 0) return SAND[3];
        if (!sand && flowing && v > surf - 3 && au < 4 && ((Math.round(u * 3 + v + t * 5) % 7) + 7) % 7 === 0) return SAND[2];
      }
      if (au > w - 1.1) return u < 0 ? GLASS[4] : GLASS[2];
      if (sand) {
        if (au > w - 2.4) return u < 0 ? SAND[1] : SAND[0];
        const grain = ((Math.round(u) * 7 + Math.round(v) * 13) % 11 + 11) % 11;
        if (grain === 0) return SAND[0];
        return u < -w * 0.35 ? SAND[3] : u < w * 0.35 ? SAND[2] : SAND[1];
      }
      if (u > -w + 1.8 && u < -w + 3.4 && av > 4) return GLASS[4];
      if (u > w - 3.2 && u < w - 2.2 && av > 8) return GLASS[3];
      return u < 0 ? GLASS[2] : u < w * 0.5 ? GLASS[1] : GLASS[0];
    };

    part(() => area(2, 2, 68, 68, (x, y) => {
      const dx = x - 35, dy = y - 35;
      return color(dx * ca + dy * sa, dy * ca - dx * sa);
    }), K, 1);

    if (p < 38) {
      spark(10, 27, 2.6 * Math.sin(t / 24 * Math.PI * 2), GOLD[2], RIM);
      spark(60, 42, 2.6 * Math.sin(t / 24 * Math.PI * 2 + Math.PI), GOLD[2], RIM);
    } else {
      for (let i = 0; i < 2; i++) {
        for (let k = 0; k < 9; k++) {
          const a = angle + i * Math.PI - 0.35 - k * 0.09;
          px(35 + Math.cos(a) * 27, 35 + Math.sin(a) * 27, k < 4 ? GOLD[2] : GOLD[1]);
        }
      }
    }
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_hourglass_timer_16bit;
},
function(){
const gui_dice_random_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ease(u) {
    const v = Math.max(0, Math.min(1, u));
    return v * v * (3 - 2 * v);
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  const BONE = R(["#76769f", "#a3a6cc", "#c9cfe9", "#e8ecfb", "#ffffff"]);
  const GOLD = R(["#8a4a10", "#f0a020", "#ffd648", "#fff4b0"]);
  const NAVY = C("#241c44"), NAVY2 = C("#453a6c"), RED = C("#d8243c"), RED2 = C("#8e1030"), RED3 = C("#ff8478");
  const CYAN = C("#8ce4ff"), RIM = C("#2a3870");
  const PIPS = {
    1: [[0, 0]],
    2: [[-0.46, -0.46], [0.46, 0.46]],
    3: [[-0.48, -0.48], [0, 0], [0.48, 0.48]],
    4: [[-0.46, -0.46], [0.46, -0.46], [-0.46, 0.46], [0.46, 0.46]],
    5: [[-0.48, -0.48], [0.48, -0.48], [0, 0], [-0.48, 0.48], [0.48, 0.48]],
    6: [[-0.44, -0.52], [0.44, -0.52], [-0.44, 0], [0.44, 0], [-0.44, 0.52], [0.44, 0.52]]
  };
  const FACE = [[2, 5], [4, 3], [1, 6]];

  function art(t) {
    const spin = t >= 20 && t < 44 ? ease((t - 20) / 24) * Math.PI * 2 : 0;
    const cy = 34 + Math.round(1.6 * Math.sin(t / 24 * Math.PI * 2));
    const ay = 0.66 + spin, ax = -0.56, az = -0.2;
    const rot = v => {
      let [x, y, z] = v;
      [x, z] = [x * Math.cos(ay) + z * Math.sin(ay), z * Math.cos(ay) - x * Math.sin(ay)];
      [y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
      return [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az), z];
    };
    const E = [rot([1, 0, 0]), rot([0, 1, 0]), rot([0, 0, 1])];
    const glow = (t >= 6 && t < 18) || t >= 44;

    const orbit = [0, 1, 2].map(i => {
      const a = t / 48 * Math.PI * 2 + i * Math.PI * 2 / 3 + 0.4;
      return { x: 34 + Math.cos(a) * 26, y: 34 + Math.sin(a) * 11 - Math.cos(a) * 9, front: Math.sin(a) > 0, a };
    });
    const star = o => {
      for (let k = 3; k >= 1; k--) {
        const a = o.a - k * 0.13;
        px(34 + Math.cos(a) * 26, 34 + Math.sin(a) * 11 - Math.cos(a) * 9, k === 1 ? GOLD[2] : GOLD[1]);
      }
      spark(o.x, o.y, o.front ? 3 : 2, GOLD[2], GOLD[0]);
    };
    orbit.filter(o => !o.front).forEach(star);

    const H = 14, ROUND = 4.2, B = H - ROUND;
    const dx = -E[0][2], dy = -E[1][2], dz = -E[2][2];
    part(() => area(8, 8, 60, 60, (sx, sy) => {
      const vx = sx - 34, vy = sy - cy;
      if (vx * vx + vy * vy > 620) return 0;
      const ox = vx * E[0][0] + vy * E[0][1] + 40 * E[0][2];
      const oy = vx * E[1][0] + vy * E[1][1] + 40 * E[1][2];
      const oz = vx * E[2][0] + vy * E[2][1] + 40 * E[2][2];
      let s = 14;
      for (let i = 0; i < 32 && s < 66; i++) {
        const x = ox + dx * s, y = oy + dy * s, z = oz + dz * s;
        const qx = (x < 0 ? -x : x) - B, qy = (y < 0 ? -y : y) - B, qz = (z < 0 ? -z : z) - B;
        const mx = qx > 0 ? qx : 0, my = qy > 0 ? qy : 0, mz = qz > 0 ? qz : 0;
        const out = Math.sqrt(mx * mx + my * my + mz * mz);
        const dist = out + Math.min(Math.max(qx, qy, qz), 0) - ROUND;
        if (dist > 0.08) { s += dist; continue; }
        const p = [x, y, z], q = [qx, qy, qz];
        const n = q.map((c, k) => Math.max(c, 0) * Math.sign(p[k]) / (out || 1));
        let axis = 0;
        if (Math.abs(n[1]) > Math.abs(n[axis])) axis = 1;
        if (Math.abs(n[2]) > Math.abs(n[axis])) axis = 2;
        const nv = [0, 1, 2].map(k => n[0] * E[0][k] + n[1] * E[1][k] + n[2] * E[2][k]);
        const light = -0.42 * nv[0] - 0.7 * nv[1] + 0.58 * nv[2];
        if (Math.abs(n[axis]) > 0.86) {
          const value = FACE[axis][p[axis] > 0 ? 0 : 1];
          const a = p[axis === 0 ? 2 : 0] / H, b = p[axis === 1 ? 2 : 1] / H;
          const r = value === 1 ? 0.34 : 0.2;
          for (const [pa, pb] of PIPS[value]) {
            const da = a - pa, db = b - pb, m = Math.hypot(da, db);
            if (m < r) {
              if (glow) return m < r * 0.5 ? GOLD[3] : GOLD[1];
              const hi = da + db > r * 0.45;
              if (value === 1) return da + db < -r * 0.5 ? RED2 : hi ? RED3 : RED;
              return hi ? NAVY2 : NAVY;
            }
            if (glow && m < r + 0.09) return GOLD[2];
          }
        }
        return pick(BONE, 0.14 + light * 0.86);
      }
      return 0;
    }), K, 2);

    orbit.filter(o => o.front).forEach(star);
    if (glow) {
      const u = t >= 44 ? t - 44 : t - 6;
      const size = [1, 2, 3, 4, 4, 3, 3, 2, 2, 1, 1, 1][u];
      spark(16, 12, size, CYAN, RIM);
      spark(55, 53, size - 1, CYAN, RIM);
    }
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_dice_random_16bit;
}
]);
